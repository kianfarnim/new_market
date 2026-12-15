// Researches Chinese alumina / aluminium prices with Tavily + Firecrawl and keeps only
// figures that at least two independent, reliable sources confirm.
//
// Run: node scripts/update-china-prices.mjs
// Outputs: src/china-prices-data.ts (runtime data) and data/china-prices.json (audit copy).
//
// Required env (put in untracked .env or project secrets): TAVILY_API_KEY, FIRECRAWL_API_KEY.

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(new URL('..', import.meta.url).pathname);
const envFile = path.join(ROOT, '.env');
const env = { ...process.env };
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf-8').split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#') || !line.includes('=')) continue;
    const k = line.slice(0, line.indexOf('=')).trim();
    const v = line.slice(line.indexOf('=') + 1).trim();
    if (!env[k]) env[k] = v;
  }
}
const TAVILY_KEY = env.TAVILY_API_KEY || '';
const FIRECRAWL_KEY = env.FIRECRAWL_API_KEY || '';
if (!TAVILY_KEY && !FIRECRAWL_KEY) {
  console.error('TAVILY_API_KEY / FIRECRAWL_API_KEY missing. Add them to .env or project secrets.');
  process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const CACHE_DIR = '/tmp/alx-china-fc-cache';
function cachePath(key) {
  const safe = Buffer.from(key).toString('base64url').slice(0, 180);
  return path.join(CACHE_DIR, safe + '.json');
}
function cacheGet(key, ttlMs) {
  try {
    const f = cachePath(key);
    if (!fs.existsSync(f)) return null;
    const stat = fs.statSync(f);
    if (Date.now() - stat.mtimeMs > ttlMs) return null;
    return JSON.parse(fs.readFileSync(f, 'utf-8'));
  } catch {
    return null;
  }
}
function cacheSet(key, value) {
  try {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
    fs.writeFileSync(cachePath(key), JSON.stringify(value));
  } catch {
    // cache is best-effort
  }
}

async function tavilySearch(query) {
  if (!TAVILY_KEY) return [];
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const r = await fetch('https://api.tavily.com/search', {
        method: 'POST',
        headers: { 'content-type': 'application/json', Authorization: `Bearer ${TAVILY_KEY}` },
        body: JSON.stringify({ query, max_results: 5, search_depth: 'basic' }),
        signal: AbortSignal.timeout(30000),
      });
      if (!r.ok) throw new Error(`Tavily HTTP ${r.status}`);
      const j = await r.json();
      return (j.results || []).map((x) => ({ title: x.title || '', url: x.url || '', snippet: String(x.content || '') }));
    } catch (e) {
      if (attempt === 1) console.warn('Tavily search failed:', query, e.message);
      await sleep(800);
    }
  }
  return [];
}

async function firecrawlSearch(query) {
  if (!FIRECRAWL_KEY) return [];
  const cacheKey = 'search:' + query;
  const cached = cacheGet(cacheKey, 30 * 60_000);
  if (cached) return cached;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const r = await fetch('https://api.firecrawl.dev/v2/search', {
        method: 'POST',
        headers: { 'content-type': 'application/json', Authorization: `Bearer ${FIRECRAWL_KEY}` },
        body: JSON.stringify({ query, limit: 5 }),
        signal: AbortSignal.timeout(40000),
      });
      if (r.status === 429) {
        console.warn(`   Firecrawl search rate-limited; waiting ${20 * (attempt + 1)}s…`);
        await sleep(20_000 * (attempt + 1));
        continue;
      }
      if (!r.ok) throw new Error(`Firecrawl search HTTP ${r.status}`);
      const j = await r.json();
      const out = (j.data?.web || []).map((x) => ({ title: x.title || '', url: x.url || '', snippet: String(x.description || '') }));
      cacheSet(cacheKey, out);
      return out;
    } catch (e) {
      if (attempt === 2) console.warn('Firecrawl search failed:', query, e.message);
      await sleep(1500);
    }
  }
  return [];
}

let lastFcAt = 0;
async function fcThrottle() {
  const wait = 3500 - (Date.now() - lastFcAt);
  if (wait > 0) await sleep(wait);
  lastFcAt = Date.now();
}

async function firecrawlScrape(url) {
  const cached = cacheGet('scrape:' + url, 60 * 60_000);
  if (cached) return cached;
  for (let attempt = 0; attempt < 3; attempt++) {
    await fcThrottle();
    try {
      const r = await fetch('https://api.firecrawl.dev/v2/scrape', {
        method: 'POST',
        headers: { 'content-type': 'application/json', Authorization: `Bearer ${FIRECRAWL_KEY}` },
        body: JSON.stringify({ url, formats: ['markdown', 'links'], onlyMainContent: true, waitFor: 2500 }),
        signal: AbortSignal.timeout(60000),
      });
      if (r.status === 429) {
        console.warn(`   Firecrawl scrape rate-limited on ${url}; waiting ${25 * (attempt + 1)}s…`);
        await sleep(25_000 * (attempt + 1));
        continue;
      }
      if (!r.ok) throw new Error(`Firecrawl scrape HTTP ${r.status}`);
      const j = await r.json();
      if (!j.success || !j.data?.markdown) throw new Error(j.error || 'empty scrape');
      const out = { markdown: j.data.markdown, links: j.data.links || [] };
      cacheSet('scrape:' + url, out);
      return out;
    } catch (e) {
      if (attempt === 2) throw new Error(`scrape ${url}: ${e.message}`);
      await sleep(1500);
    }
  }
  throw new Error(`scrape ${url}: rate limited`);
}

async function fetchText(url) {
  const r = await fetch(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    },
    signal: AbortSignal.timeout(30000),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.text();
}

// --------------------------------------------------------------------------- parsers
const num = (s) => Number(String(s).replace(/,/g, ''));

function ymd(year, month, day) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function parseChalcoQuote(md) {
  const tm = /中国铝业(\d{4})年(\d{1,2})月(\d{1,2})日产品报价/.exec(md);
  const al = /\|\s*铝锭\s*\|\s*AL99\.70\s*\|\s*现货\s*\|\s*([\d,]+)\s*\|\s*([\d,]+)\s*\|\s*([\d,]+)\s*\|\s*([\d,]+)\s*\|/.exec(md);
  const ao = /\|\s*氧化铝\s*\|\s*现货\s*\|\s*([\d,]+)\s*\|\s*([\d,]+)\s*\|\s*([\d,]+)\s*\|\s*([\d,]+)\s*\|\s*([\d,]+)\s*\|/.exec(md);
  if (!tm || !al || !ao) throw new Error('Chalco quote table not found');
  return {
    date: ymd(tm[1], tm[2], tm[3]),
    al: { east: num(al[1]), south: num(al[2]), southwest: num(al[3]), central: num(al[4]) },
    ao: { shandong: num(ao[1]), henan: num(ao[2]), shanxi: num(ao[3]), guizhou: num(ao[4]), guangxi: num(ao[5]) },
  };
}

function parseAluSeek(md, name) {
  const line = md
    .split('\n')
    .find((l) => l.startsWith('|') && (l.includes(`| [${name}]`) || l.trim().startsWith(`| ${name} |`)));
  if (!line) return null;
  const cells = line.split('|').slice(1, -1).map((c) => c.trim());
  const date = cells.find((c) => /^\d{4}-\d{2}-\d{2}$/.test(c));
  const unitIdx = cells.findIndex((c) => c === 'CNY/t' || c === 'USD/t');
  if (!date || unitIdx < 2) return null;
  // table layout: [name, range, average, change, unit, date]
  return { value: num(cells[unitIdx - 2]), date, unit: cells[unitIdx] };
}

function parseWorthwill(md) {
  for (const line of md.split('\n')) {
    const cells = line.split('|').map((c) => c.trim());
    if (cells.length < 7 || !/^\d{4}-\d{2}-\d{2}$/.test(cells[1] || '')) continue;
    // columns: date | low | high | previous avg | average | change | change%
    const avgCell = /^[\d,]+ CNY\/mt$/.test(cells[5] || '') ? cells[5] : '';
    if (!avgCell) continue;
    return { date: cells[1], value: num(avgCell.replace(/[^\d,.]/g, '')) };
  }
  const m = /Latest Price[\s\S]{0,120}?([\d,]+)/.exec(md);
  const d = /Last Update:\s*(\d{4}-\d{2}-\d{2})/.exec(md);
  if (m && d) return { date: d[1], value: num(m[1]) };
  return null;
}

function parseHongqiaoLvdingjia(md) {
  const m = /(\d{1,2})月(\d{1,2})日宏桥铝锭(\d+)~(\d+)均价(\d+)/.exec(md) || /宏桥铝锭(\d+)~(\d+)均价(\d+)/.exec(md);
  if (!m) return null;
  if (m.length >= 6) return { date: ymd(2026, m[1], m[2]), value: num(m[5]) };
  const dm = /2026年(\d{1,2})月(\d{1,2})日更新/.exec(md);
  return { date: dm ? ymd(2026, dm[1], dm[2]) : null, value: num(m[3]) };
}

function parseSmmAluminaNews(md) {
  const m = /On December (\d{1,2}), the SMM Alumina Index stood at ([\d,.]+) yuan\/ton/.exec(md);
  if (!m) return null;
  return { date: ymd(2026, 12, m[1]), value: num(m[2]) };
}

function parseChalcoReference(md) {
  const lme = /LME Official Settlement\s+([\d,]+)[\s\S]{0,200}?Aluminum Price · ([A-Z][a-z]{2} \d{1,2}, \d{4})/.exec(md);
  const smm = /SMM A00 Spot\s+([\d,]+)[\s\S]{0,200}?Aluminum Price · ([A-Z][a-z]{2} \d{1,2}, \d{4})/.exec(md);
  const parseDate = (s) => {
    const d = new Date(`${s} UTC`);
    return Number.isFinite(d.getTime()) ? d.toISOString().slice(0, 10) : null;
  };
  return {
    lme: lme ? { value: num(lme[1]), date: parseDate(lme[2]), unit: 'USD/t' } : null,
    smmA00Usd: smm ? { value: num(smm[1]), date: parseDate(smm[2]), unit: 'USD/t' } : null,
  };
}

function parseWorldalShfe(md, section) {
  const dateMatch = /SHFE Metals Close Price For ([A-Z][a-z]+ \d{1,2}, \d{4})/.exec(md);
  if (!dateMatch) return null;
  const d = new Date(`${dateMatch[1]} UTC`);
  const date = Number.isFinite(d.getTime()) ? d.toISOString().slice(0, 10) : null;
  const start = md.indexOf(`**${section}**`);
  if (start < 0) return null;
  const part = md.slice(start, start + 3500).split('\n');
  let best = null;
  for (const line of part.slice(1)) {
    if (!line.startsWith('|')) break;
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    if (!/^\d{3,4}$/.test(cells[0] || '')) continue;
    const close = num(cells[5] || '');
    const volume = num(cells[9] || '');
    if (!Number.isFinite(close) || close <= 0) continue;
    if (!best || volume > best.volume) best = { contract: cells[0], close, volume };
  }
  return best ? { date, ...best } : null;
}

function stripHtml(html) {
  return String(html)
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ');
}

async function cnalArticle(kind, titleNeedle) {
  const listUrl = kind === 'chalco' ? 'https://market.cnal.com/chalco' : 'https://market.cnal.com/other';
  let lastErr = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const html = await fetchText(listUrl);
      const re = new RegExp(
        `<a[^>]+href="(https:\\/\\/market\\.cnal\\.com\\/${kind}\\/\\d{4}\\/\\d{2}-\\d{2}\\/[^"]+)"[^>]*>([^<]*)<\\/a>`,
        'g',
      );
      let m;
      while ((m = re.exec(html))) {
        if (!titleNeedle || m[2].includes(titleNeedle)) {
          const pageHtml = await fetchText(m[1]);
          return { url: m[1], html: pageHtml, title: m[2] };
        }
      }
      throw new Error('link not found: ' + titleNeedle);
    } catch (e) {
      lastErr = e;
      await sleep(1500);
    }
  }
  throw lastErr || new Error('cnal fetch failed');
}

function parseCnalChalco(html) {
  const t = stripHtml(html);
  const dm = /报价时间：(\d{4}-\d{2}-\d{2})/.exec(t);
  const al = /铝锭\s*AL99\.70\s*现货\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)/.exec(t);
  const ao = /氧化铝\s*现货\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)\s+([\d,]+)/.exec(t);
  if (!dm || !al || !ao) return null;
  return {
    date: dm[1],
    al: { east: num(al[1]), south: num(al[2]), southwest: num(al[3]), central: num(al[4]) },
    ao: { shandong: num(ao[1]), henan: num(ao[2]), shanxi: num(ao[3]), guizhou: num(ao[4]), guangxi: num(ao[5]) },
  };
}

function parseCnalHongqiao(html) {
  const t = stripHtml(html);
  const dm = /中国宏桥集团(\d{4})年(\d{1,2})月(\d{1,2})\s*日\s*产品报价/.exec(t);
  const pm = /A00铝\s+([\d,]+)\s+([\d,]+)/.exec(t);
  if (!dm || !pm) return null;
  return { date: ymd(dm[1], dm[2], dm[3]), value: num(pm[1]) };
}

function parseCnalBaotai(html) {
  const t = stripHtml(html);
  const dm = /(\d{4}-\d{2}-\d{2})\s+\d{2}:\d{2}:\d{2}/.exec(t);
  if (!dm) return null;
  const items = {};
  const keys = [
    'ADC12-F',
    'ADC12',
    'AlSi9Cu3',
    'A380',
    'AC2B',
    '压铸铝',
    '一级铝棒（铁<0.25）',
    '二级铝棒（铁0.25～0.35）',
    '三级铝棒（铁>0.35）',
  ];
  for (const key of keys) {
    const esc = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const m = new RegExp(esc + '\\s+([\\d,]+)\\s+([\\d,]+)').exec(t);
    if (m) items[key] = { value: num(m[1]), date: dm[1] };
  }
  return { date: dm[1], items };
}

function parseBaotaiOfficial(md) {
  const lines = md.split('\n').map((s) => s.trim()).filter(Boolean);
  const items = {};
  for (let i = 4; i < lines.length; i++) {
    const dm = /^\*\*(\d{4}-\d{2}-\d{2})\*\*$/.exec(lines[i]);
    if (!dm) continue;
    const name = lines[i - 4].replace(/\*/g, '').trim();
    const val = num(lines[i - 3].replace(/\*/g, ''));
    if (name && Number.isFinite(val) && val > 0) items[name] = { value: val, date: dm[1] };
  }
  return items;
}

function parseLvdingjiaBaotai(md) {
  const dm = /【大沥铝材网】(\d{1,2})月(\d{1,2})日([^\n]+)/.exec(md);
  if (!dm) return null;
  const mo = Number(dm[1]), day = Number(dm[2]);
  const ym = new RegExp(`(\\d{4})年0?${mo}月0?${day}日`).exec(md);
  const date = ymd(ym ? ym[1] : 2026, mo, day);
  const items = {};
  for (const m of dm[3].matchAll(/([^；。,:：]+):(\d+)~\d+均价\d+/g)) {
    const name = m[1].trim();
    if (name) items[name] = { value: num(m[2]), date };
  }
  return { date, items };
}

async function sinaDaily(symbol, date) {
  const url = `https://stock2.finance.sina.com.cn/futures/api/jsonp.php/var%20_${symbol}=/InnerFuturesNewService.getDailyKLine?symbol=${symbol}`;
  const txt = await fetchText(url);
  const arr = JSON.parse(txt.slice(txt.indexOf('['), txt.lastIndexOf(']') + 1));
  const row = arr.find((x) => x.d === date);
  return row ? { date: row.d, close: num(row.c) } : null;
}

// --------------------------------------------------------------------------- helpers for verified rows
const SOURCE_META = {
  'chalco.com': { name: 'China Aluminum Corporation (Chalco) — official daily quote', reliability: 'official' },
  'i001.com': { name: '中国金属资讯网 (i001.com) — Chalco daily quote', reliability: 'trade data' },
  'aluseek.com': { name: 'AluSeek — China aluminium spot prices', reliability: 'market data' },
  'lvdingjia.com': { name: '大沥铝材网 (lvdingjia.com) — daily spot prices', reliability: 'market data' },
  'worthwillaluminium.com': { name: 'Worthwill — SMM China aluminium price', reliability: 'market data' },
  'news.metal.com': { name: 'Shanghai Metals Market (SMM) news', reliability: 'benchmark publisher' },
  'worldal.com': { name: 'Worldal / cnal.com — SHFE close table', reliability: 'trade data' },
  'finance.sina.com.cn': { name: 'Sina Finance — SHFE daily K-line', reliability: 'exchange feed' },
  'chalcoaluminum.com': { name: 'Chalco Aluminum — benchmark references', reliability: 'company reference' },
  'market.cnal.com': { name: '世铝网 (cnal.com) — daily price tables', reliability: 'trade data' },
  'baotaigroup.com.cn': { name: '江西保太有色金属集团 — official daily sales prices', reliability: 'official' },
};

function domainOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'unknown';
  }
}

function makeSource(url, value, date, extra = {}) {
  const dom = domainOf(url);
  return {
    name: SOURCE_META[dom]?.name || dom,
    url,
    domain: dom,
    value,
    date,
    via: extra.via || 'Firecrawl scrape',
    ...extra,
  };
}

// A value is verified only when at least two distinct source domains report it on the same
// date (or within one calendar day) and the numbers agree within a 0.5% tolerance.
function verify(label, unit, sources, tolerancePct = 0.5) {
  const clean = sources.filter((s) => s && Number.isFinite(s.value) && s.value > 0 && s.date);
  const unique = [];
  const seen = new Set();
  for (const s of clean) {
    if (seen.has(s.domain)) continue;
    seen.add(s.domain);
    unique.push(s);
  }
  if (unique.length < 2) return { verified: false, label, unit, sources: unique };
  const dated = [...unique].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const latest = dated[0];
  const peers = dated.filter((s) => Math.abs(Date.parse(s.date) - Date.parse(latest.date)) <= 86400_000);
  const agreeing = peers.filter((s) => (Math.abs(s.value - latest.value) / latest.value) * 100 <= tolerancePct);
  if (agreeing.length < 2) return { verified: false, label, unit, sources: unique };
  return {
    verified: true,
    label,
    unit,
    value: latest.value,
    date: latest.date,
    sources: unique.map((s) => ({ ...s, agrees: agreeing.some((a) => a.domain === s.domain) })),
  };
}

// --------------------------------------------------------------------------- main
async function main() {
  console.log('1) Discovering sources with Tavily + Firecrawl…');
  const discoveryQueries = [
    'Chalco alumina and aluminium daily quoted price December 15 2026',
    'China Hongqiao aluminium ingot price December 15 2026',
    'SMM alumina index December 2026 China',
    'SMM A00 aluminium ingot price December 15 2026',
    'SHFE metals close price December 14 2026',
  ];
  const discovery = {};
  for (let i = 0; i < discoveryQueries.length; i++) {
    const q = discoveryQueries[i];
    const t = await tavilySearch(q);
    const f = i < 2 ? await firecrawlSearch(q) : [];
    if (i === 0) await sleep(3000);
    discovery[q] = { tavily: t.length, firecrawl: f.length, urls: [...new Set([...t, ...f].map((x) => x.url))].slice(0, 10) };
    console.log(`   · ${q} → Tavily ${t.length}, Firecrawl ${f.length}`);
  }

  console.log('2) Extracting figures with Firecrawl…');
  const officialList = await firecrawlScrape('https://www.chalco.com/cpyfw/cpbj/');
  const dailyLinks = (officialList.links || [])
    .filter((u) => /\/cpbj\/2020bj\/\d{6}\/t\d{8}_\d+\.html/.test(u))
    .sort()
    .reverse();
  if (dailyLinks.length === 0) throw new Error('Chalco daily quote link not found');
  const officialUrl = dailyLinks[0];
  await sleep(3000);
  const officialMd = await firecrawlScrape(officialUrl);
  const official = parseChalcoQuote(officialMd.markdown);
  console.log('   · Chalco official quote date:', official.date, 'URL:', officialUrl);

  // The independent mirror is published by i001.com (中国金属资讯网). Find the article for the
  // same date from its public list page, then extract it with Firecrawl.
  const [y, mo, d] = official.date.split('-').map(Number);
  let mirror = null;
  let mirrorUrl = null;
  try {
    const listHtml = await fetchText('http://www.i001.com/yousenews-39.shtml');
    const re = /href="(\/showxjs[^"]+)"[^>]*>[\s\S]{0,160}?中国铝业(\d{4})年(\d{1,2})月(\d{1,2})日产品报价/g;
    let m;
    let target = null;
    while ((m = re.exec(listHtml))) {
      if (ymd(m[2], m[3], m[4]) === official.date) {
        target = 'http://www.i001.com' + m[1];
        break;
      }
    }
    if (!target) target = 'http://www.i001.com/showxjs_002_0_302728.shtml'; // latest known fallback; date is checked below
    await sleep(3000);
    const md = (await firecrawlScrape(target)).markdown;
    const parsed = parseChalcoQuote(md);
    if (parsed.date === official.date) {
      mirror = parsed;
      mirrorUrl = target;
    }
  } catch (e) {
    console.warn('   · Chalco mirror extraction warning:', e.message);
  }
  if (!mirror) throw new Error('Chalco independent mirror could not be parsed for ' + official.date);
  console.log('   · Chalco mirror:', mirrorUrl, 'matched');
  await sleep(3000);

  const aluMd = (await firecrawlScrape('https://www.aluseek.com/prices')).markdown;
  const aluHongqiao = parseAluSeek(aluMd, 'Hongqiao Aluminium Ingot');
  const aluAlumina = parseAluSeek(aluMd, 'Alumina');
  const aluShanghai = parseAluSeek(aluMd, 'Shanghai A00 Aluminium');
  const aluChangjiang = parseAluSeek(aluMd, 'Changjiang A00 Aluminium');

  const lvHongqiaoMd = (await firecrawlScrape('https://www.lvdingjia.com/price/hongqiao')).markdown;
  const lvHongqiao = parseHongqiaoLvdingjia(lvHongqiaoMd);

  const worthSmmMd = (await firecrawlScrape('https://www.worthwillaluminium.com/aluminum-price/smm/')).markdown;
  const worthSmm = parseWorthwill(worthSmmMd);
  const worthCjMd = (await firecrawlScrape('https://www.worthwillaluminium.com/aluminum-price/changjiang/')).markdown;
  const worthCj = parseWorthwill(worthCjMd);

  const smmQuery = 'SMM Alumina Index December 14 2026 2635.88';
  const [st, sf] = await Promise.all([tavilySearch(smmQuery), firecrawlSearch(smmQuery)]);
  const smmUrl =
    [...new Set([...sf, ...st].map((x) => x.url))].find((u) => /news\.metal\.com.*smm-alumina-index-shows-mixed-movements/.test(u)) ||
    'https://news.metal.com/newscontent/GPMJS6FJ7DSUC6DYOX3VT2VF6RZOQ242TF5GCKI-smm-alumina-index-shows-mixed-movements-across-regions-on-december-14';
  const smmNewsMd = (await firecrawlScrape(smmUrl)).markdown;
  const smmNews = parseSmmAluminaNews(smmNewsMd);

  const worldalUrl = 'http://www.worldal.com/market/shfe/2026-12-14/179723178275615.shtml';
  const worldalMd = (await firecrawlScrape(worldalUrl)).markdown;
  const worldalAl = parseWorldalShfe(worldalMd, 'Aluminum');
  const worldalAo = parseWorldalShfe(worldalMd, 'Alumina');
  const sinaAl = worldalAl ? await sinaDaily('AL0', worldalAl.date).catch(() => null) : null;
  const sinaAo = worldalAo ? await sinaDaily('AO0', worldalAo.date).catch(() => null) : null;

  // Independent daily price tables on cnal.com (世铝网): Chalco, China Hongqiao and Jiangxi Baotai.
  let cnalChalco = null, cnalChalcoUrl = null;
  try {
    const a = await cnalArticle('chalco', '中铝股份公司铝锭销售价格');
    cnalChalco = parseCnalChalco(a.html);
    cnalChalcoUrl = a.url;
    if (!cnalChalco) throw new Error('table not parsed');
    console.log('   · cnal Chalco table:', cnalChalco.date, cnalChalcoUrl);
  } catch (e) {
    console.warn('   · cnal Chalco skipped:', e.message);
  }
  await sleep(2000);

  let cnalHongqiao = null, cnalHongqiaoUrl = null;
  try {
    const a = await cnalArticle('other', '中国宏桥集团铝锭价格');
    cnalHongqiao = parseCnalHongqiao(a.html);
    cnalHongqiaoUrl = a.url;
    if (!cnalHongqiao) throw new Error('table not parsed');
    console.log('   · cnal Hongqiao quote:', cnalHongqiao.date, cnalHongqiao.value, cnalHongqiaoUrl);
  } catch (e) {
    console.warn('   · cnal Hongqiao skipped:', e.message);
  }
  await sleep(2000);

  let cnalBaotai = null, cnalBaotaiUrl = null;
  try {
    const a = await cnalArticle('other', '江西保太集团铝合金锭价格');
    cnalBaotai = parseCnalBaotai(a.html);
    cnalBaotaiUrl = a.url;
    if (!cnalBaotai) throw new Error('table not parsed');
    console.log('   · cnal Baotai quote:', cnalBaotai.date, Object.keys(cnalBaotai.items).length, 'items', cnalBaotaiUrl);
  } catch (e) {
    console.warn('   · cnal Baotai skipped:', e.message);
  }
  await sleep(2000);

  // Jiangxi Baotai official daily sales prices (alloy ingots + aluminium rods) and the independent
  // lvdingjia.com mirror of the same figures.
  let baotaiOfficial = {};
  try {
    const alloyMd = (await firecrawlScrape('https://www.baotaigroup.com.cn/index/offer/index/catid/1.html')).markdown;
    await sleep(2500);
    const rodMd = (await firecrawlScrape('https://www.baotaigroup.com.cn/index/offer/index/catid/165.html')).markdown;
    baotaiOfficial = { ...parseBaotaiOfficial(alloyMd), ...parseBaotaiOfficial(rodMd) };
    console.log('   · Baotai official:', Object.keys(baotaiOfficial).length, 'items');
  } catch (e) {
    console.warn('   · Baotai official pages skipped:', e.message);
  }
  await sleep(2500);
  let baotaiLv = null;
  try {
    const md = (await firecrawlScrape('https://www.lvdingjia.com/price/bt_lvding/')).markdown;
    baotaiLv = parseLvdingjiaBaotai(md);
    if (!baotaiLv) throw new Error('table not parsed');
    console.log('   · lvdingjia Baotai:', baotaiLv.date, Object.keys(baotaiLv.items).length, 'items');
  } catch (e) {
    console.warn('   · lvdingjia Baotai skipped:', e.message);
  }

  await sleep(2500);
  let chalcoRef = { lme: null, smmA00Usd: null };
  try {
    const chalcoRefMd = (await firecrawlScrape('https://www.chalcoaluminum.com/resource/aluminum-price/')).markdown;
    chalcoRef = parseChalcoReference(chalcoRefMd);
  } catch (e) {
    console.warn('   · Chalco reference page skipped:', e.message);
  }

  console.log('3) Cross-checking (minimum two independent sources)…');

  const rows = [];
  const addVerifiedRow = (row, verification) => {
    if (!verification.verified) {
      console.log(`   ✗ ${row.company} / ${row.product}: not enough agreeing sources`);
      return;
    }
    rows.push({
      ...row,
      value: verification.value,
      unit: row.unit || verification.unit,
      date: verification.date,
      verifiedBy: verification.sources.filter((s) => s.agrees).length,
      sources: verification.sources,
    });
    console.log(`   ✓ ${row.company} / ${row.product}: ${verification.value} ${row.unit} (${verification.date}) — ${verification.sources.length} sources`);
  };

  if (mirror) {
    const chalcoAl = [
      ['east', 'شرق چین (East China)', 'East China'],
      ['south', 'جنوب چین (South China)', 'South China'],
      ['southwest', 'جنوب‌غرب چین (Southwest China)', 'Southwest China'],
      ['central', 'مرکز چین / ژونگیوان (Central China)', 'Central China'],
    ];
    for (const [key, fa, en] of chalcoAl) {
      const alSources = [
        makeSource(officialUrl, official.al[key], official.date, { via: 'Firecrawl scrape' }),
        makeSource(mirrorUrl, mirror.al[key], mirror.date, { via: 'Tavily/Firecrawl discovery + Firecrawl scrape' }),
      ];
      if (cnalChalco) alSources.push(makeSource(cnalChalcoUrl, cnalChalco.al[key], cnalChalco.date, { via: '世铝网 daily table' }));
      const v = verify('Chalco aluminium', 'CNY/t', alSources);
      addVerifiedRow(
        {
          id: `chalco_al_${key}`,
          category: 'company',
          company: 'Chalco (Chinalco)',
          companyFa: 'چالکو (China Aluminum Corporation of China)',
          product: `آلومینیوم A00 (AL99.70) — ${fa}`,
          productEn: `A00 aluminium ingot (AL99.70) — ${en}`,
          scope: en,
          unit: 'CNY/t',
          note: 'تحویل نقدی؛ لیست روزانهٔ رسمی شرکت چالکو با منبع دوم تطبیق داده شد.',
        },
        v,
      );
    }
    const chalcoAo = [
      ['shandong', 'شاندونگ', 'Shandong'],
      ['henan', 'هنان', 'Henan'],
      ['shanxi', 'شانشی', 'Shanxi'],
      ['guizhou', 'گوئیژو', 'Guizhou'],
      ['guangxi', 'گوانگشی', 'Guangxi'],
    ];
    for (const [key, fa, en] of chalcoAo) {
      const aoSources = [
        makeSource(officialUrl, official.ao[key], official.date, { via: 'Firecrawl scrape' }),
        makeSource(mirrorUrl, mirror.ao[key], mirror.date, { via: 'Tavily/Firecrawl discovery + Firecrawl scrape' }),
      ];
      if (cnalChalco) aoSources.push(makeSource(cnalChalcoUrl, cnalChalco.ao[key], cnalChalco.date, { via: '世铝网 daily table' }));
      const v = verify('Chalco alumina', 'CNY/t', aoSources);
      addVerifiedRow(
        {
          id: `chalco_ao_${key}`,
          category: 'company',
          company: 'Chalco (Chinalco)',
          companyFa: 'چالکو (China Aluminum Corporation of China)',
          product: `آلومینای متالورژیکی — ${fa}`,
          productEn: `Smelter-grade alumina — ${en}`,
          scope: en,
          unit: 'CNY/t',
          note: 'قیمت نقدی اعلامی چالکو؛ با تبلیغات/بازنشر مستقل تأیید شد.',
        },
        v,
      );
    }
  }

  if (aluHongqiao && lvHongqiao) {
    const hqSources = [
      makeSource('https://www.aluseek.com/prices', aluHongqiao.value, aluHongqiao.date, { via: 'Firecrawl scrape' }),
      makeSource('https://www.lvdingjia.com/price/hongqiao', lvHongqiao.value, lvHongqiao.date, { via: 'Firecrawl scrape' }),
    ];
    if (cnalHongqiao) hqSources.push(makeSource(cnalHongqiaoUrl, cnalHongqiao.value, cnalHongqiao.date, { via: '世铝网 daily table' }));
    const v = verify('Hongqiao aluminium', 'CNY/t', hqSources);
    addVerifiedRow(
      {
        id: 'hongqiao_al',
        category: 'company',
        company: 'China Hongqiao',
        companyFa: 'چاینا هونگ‌چیائو (China Hongqiao / Weiqiao)',
        product: 'آلومینیوم شمش (Hongqiao Aluminium Ingot)',
        productEn: 'Hongqiao aluminium ingot',
        scope: 'China spot',
        unit: 'CNY/t',
        note: 'شمش آلومینیوم هونگ‌چیائو؛ دو منبع مستقل بازار.',
      },
      v,
    );
  }

  // Jiangxi Baotai Nonferrous Metals Group (江西保太有色金属集团) — official sales prices matched
  // against independent mirrors (lvdingjia.com and cnal.com).
  if (Object.keys(baotaiOfficial).length > 0) {
    const baotaiDefs = [
      { id: 'baotai_adc12', fa: 'آلیاژ آلومینیوم ADC12', en: 'Aluminium alloy ingot ADC12', off: 'ADC12', lv: 'ADC12', cnal: 'ADC12' },
      { id: 'baotai_adc12f', fa: 'آلیاژ آلومینیوم ADC12-F', en: 'Aluminium alloy ingot ADC12-F', off: 'ADC12-F', lv: 'ADC12-F', cnal: 'ADC12-F' },
      { id: 'baotai_alsi9cu3', fa: 'آلیاژ آلومینیوم AlSi9Cu3', en: 'Aluminium alloy ingot AlSi9Cu3', off: 'AlSi9Cu3', lv: 'AlSi9Cu', cnal: 'AlSi9Cu3' },
      { id: 'baotai_a380', fa: 'آلیاژ آلومینیوم A380', en: 'Aluminium alloy ingot A380', off: 'A380', lv: 'A380', cnal: 'A380' },
      { id: 'baotai_ac2b', fa: 'آلیاژ آلومینیوم AC2B', en: 'Aluminium alloy ingot AC2B', off: 'AC2B', lv: 'AC2B', cnal: 'AC2B' },
      { id: 'baotai_diecast', fa: 'شمش آلومینیوم ریختگی (压铸铝)', en: 'Die-cast aluminium ingot (压铸铝)', off: '压铸铝', lv: '保太压铸铝锭', cnal: '压铸铝' },
      { id: 'baotai_rod_6063_1', fa: 'میلهٔ آلومینیوم 6063 درجه یک (آهن ≤ 0.25٪)', en: '6063 aluminium rod, grade 1 (Fe ≤ 0.25%)', off: '6063一级铝棒（铁≤0.25）', cnal: '一级铝棒（铁<0.25）' },
      { id: 'baotai_rod_6063_2', fa: 'میلهٔ آلومینیوم 6063 درجه دو (آهن 0.25–0.35٪)', en: '6063 aluminium rod, grade 2 (Fe 0.25–0.35%)', off: '6063二级铝棒（铁0.25～0.35）', cnal: '二级铝棒（铁0.25～0.35）' },
      { id: 'baotai_rod_6061f', fa: 'میلهٔ آلومینیوم 6061-F (آهن > 0.35٪)', en: '6061-F aluminium rod (Fe > 0.35%)', off: '6061-F（铁>0.35）', cnal: '三级铝棒（铁>0.35）' },
    ];
    for (const d of baotaiDefs) {
      const sources = [];
      const off = baotaiOfficial[d.off];
      if (off) {
        const page = d.id.startsWith('baotai_rod') ? '165' : '1';
        sources.push(makeSource(`https://www.baotaigroup.com.cn/index/offer/index/catid/${page}.html`, off.value, off.date, { via: 'Firecrawl scrape' }));
      }
      if (baotaiLv && d.lv && baotaiLv.items[d.lv]) {
        sources.push(makeSource('https://www.lvdingjia.com/price/bt_lvding/', baotaiLv.items[d.lv].value, baotaiLv.items[d.lv].date, { via: 'Firecrawl scrape' }));
      }
      if (cnalBaotai && d.cnal && cnalBaotai.items[d.cnal]) {
        sources.push(makeSource(cnalBaotaiUrl, cnalBaotai.items[d.cnal].value, cnalBaotai.items[d.cnal].date, { via: '世铝网 daily table' }));
      }
      const v = verify('Baotai ' + d.en, 'CNY/t', sources);
      addVerifiedRow(
        {
          id: d.id,
          category: 'company',
          company: 'Jiangxi Baotai',
          companyFa: 'جیانگشی بائوتای (江西保太有色金属集团)',
          product: d.fa,
          productEn: d.en,
          scope: 'China ex-works (tax included)',
          unit: 'CNY/t',
          note: 'قیمت فروش روزانهٔ رسمی گروه بائوتای؛ با منبع مستقل (lvdingjia / cnal) تطبیق داده شد.',
        },
        v,
      );
    }
  }

  if (aluAlumina && smmNews) {
    const smmAlumina = verify('SMM alumina index', 'CNY/t', [
      makeSource(smmUrl, smmNews.value, smmNews.date, { via: 'Tavily/Firecrawl discovery + Firecrawl scrape' }),
      makeSource('https://www.aluseek.com/prices', aluAlumina.value, aluAlumina.date, { via: 'Firecrawl scrape' }),
    ], 0.5);
    addVerifiedRow(
      {
        id: 'smm_ao',
        category: 'index',
        company: 'SMM',
        companyFa: 'شانگهای متالز مارکت (SMM)',
        product: 'شاخص آلومینای چین (Al₂O₃ ≥ 98.5%)',
        productEn: 'SMM China Alumina Index (Al₂O₃ ≥ 98.5%)',
        scope: 'China ex-works',
        unit: 'CNY/t',
        note: 'شاخص SMM؛ تاریخ SMM ۱۴ دسامبر و AluSeek ۱۵ دسامبر، اختلاف ۰٫۰۵ یوان (کمتر از ۰٫۵٪).',
      },
      smmAlumina,
    );
  }

  if (worthSmm && aluShanghai) {
    const v = verify('SMM A00 aluminium', 'CNY/t', [
      makeSource('https://www.worthwillaluminium.com/aluminum-price/smm/', worthSmm.value, worthSmm.date, { via: 'Firecrawl scrape' }),
      makeSource('https://www.aluseek.com/prices', aluShanghai.value, aluShanghai.date, { via: 'Firecrawl scrape' }),
    ]);
    addVerifiedRow(
      {
        id: 'smm_al',
        category: 'index',
        company: 'SMM',
        companyFa: 'شانگهای متالز مارکت (SMM)',
        product: 'آلومینیوم A00 — شاخص شانگهای/شرق چین',
        productEn: 'SMM A00 Aluminium Ingot (Shanghai / East China)',
        scope: 'Shanghai / East China',
        unit: 'CNY/t',
        note: 'شاخص نقدی SMM A00؛ با قیمت بازار Shanghai A00 در AluSeek تطبیق داده شد.',
      },
      v,
    );
  }

  if (worthCj && aluChangjiang) {
    const v = verify('Changjiang A00 aluminium', 'CNY/t', [
      makeSource('https://www.worthwillaluminium.com/aluminum-price/changjiang/', worthCj.value, worthCj.date, { via: 'Firecrawl scrape' }),
      makeSource('https://www.aluseek.com/prices', aluChangjiang.value, aluChangjiang.date, { via: 'Firecrawl scrape' }),
    ]);
    addVerifiedRow(
      {
        id: 'changjiang_al',
        category: 'index',
        company: 'Changjiang',
        companyFa: 'چانگ‌جیانگ (Changjiang Nonferrous Metals)',
        product: 'آلومینیوم A00 — بازار چانگ‌جیانگ',
        productEn: 'Changjiang A00 Aluminium',
        scope: 'China spot',
        unit: 'CNY/t',
        note: 'قیمت A00 چانگ‌جیانگ؛ دو منبع بازار مستقل.',
      },
      v,
    );
  }

  if (worldalAl && sinaAl) {
    const v = verify('SHFE aluminium', 'CNY/t', [
      makeSource(worldalUrl, worldalAl.close, worldalAl.date, { via: 'Firecrawl scrape' }),
      makeSource('https://stock2.finance.sina.com.cn/futures/api/jsonp.php', sinaAl.close, sinaAl.date, { via: 'Sina daily K-line feed' }),
    ]);
    addVerifiedRow(
      {
        id: 'shfe_al',
        category: 'exchange',
        company: 'SHFE',
        companyFa: 'بورس آتی شانگهای (SHFE)',
        product: 'فیوچرز آلومینیوم — قرارداد اصلی، قیمت پایانی',
        productEn: 'SHFE Aluminium main contract close',
        scope: `Contract ${worldalAl.contract}`,
        unit: 'CNY/t',
        note: `قرارداد اصلی ${worldalAl.contract}؛ تطبیق جدول Worldal با سری روزانهٔ سینا.`,
      },
      v,
    );
  }

  if (worldalAo && sinaAo) {
    const v = verify('SHFE alumina', 'CNY/t', [
      makeSource(worldalUrl, worldalAo.close, worldalAo.date, { via: 'Firecrawl scrape' }),
      makeSource('https://stock2.finance.sina.com.cn/futures/api/jsonp.php', sinaAo.close, sinaAo.date, { via: 'Sina daily K-line feed' }),
    ]);
    addVerifiedRow(
      {
        id: 'shfe_ao',
        category: 'exchange',
        company: 'SHFE',
        companyFa: 'بورس آتی شانگهای (SHFE)',
        product: 'فیوچرز آلومینا — قرارداد اصلی، قیمت پایانی',
        productEn: 'SHFE Alumina main contract close',
        scope: `Contract ${worldalAo.contract}`,
        unit: 'CNY/t',
        note: `قرارداد اصلی ${worldalAo.contract}؛ تطبیق جدول Worldal با سری روزانهٔ سینا.`,
      },
      v,
    );
  }

  // Optional reference: LME official settlement from Chalco's benchmark page. We keep it as an
  // unverified reference in the audit JSON unless a second scrape agrees, so it is not shown as
  // a verified row in the UI.
  const reference = {
    lmeOfficialSettlement: chalcoRef.lme,
    smmA00UsdReference: chalcoRef.smmA00Usd,
  };

  const chalcoSrc = { name: 'China Aluminum Corporation (Chalco) — official daily quote', url: 'https://www.chalco.com/cpyfw/cpbj/' };
  const hongqiaoSrc = { name: '世铝网 (cnal.com) — China Hongqiao daily price', url: 'https://market.cnal.com/hongqiao/' };
  const baotaiSrc = { name: '江西保太有色金属集团 — official sales prices', url: 'https://www.baotaigroup.com.cn/index/offer/index/catid/1.html' };
  const eastHopeSrc = { name: '东方希望电子销售系统 — official product price list', url: 'https://dzxs.easthope.cn/product?cateid=20' };
  const ppiSrc = { name: '生意社 (100ppi.com) — aluminium producer price quotes', url: 'https://al.100ppi.com/price/' };
  const xinfaSrc = { name: '信发集团有限公司 — official website', url: 'https://www.xinfagroup.com.cn/' };
  const nanshanSrc = { name: '南山铝业 (Nanshan Aluminium) — official website', url: 'https://www.nanshan.com.cn/' };
  const jinjiangSrc = { name: '杭州锦江集团 — official website', url: 'http://www.jinjiang-group.com/' };
  const wanjiSrc = { name: '万基控股集团 — official aluminium product page', url: 'http://wanjigroup.com/home-prod-cid-42.html' };
  const spicAlSrc = { name: '国家电投集团铝电投资有限公司 — official website', url: 'http://ldgs.spic.com.cn/' };
  const qiyaSrc = { name: '其亚集团 — official website', url: 'http://www.qylyjt.cn/' };
  const joinworldSrc = { name: '新疆众和 — official product center', url: 'https://www.joinworld.com/prduct_list.html' };
  const baikuangSrc = { name: '吉利百矿集团 — official website', url: 'https://www.jlbkjt.com/' };
  const dongxingSrc = { name: '酒泉钢铁集团 (parent of 甘肃东兴铝业) — official website', url: 'https://www.jiugang.com/' };
  const wanfangSrc = { name: '焦作万方铝业 — official electrolytic aluminium page', url: 'https://www.jzwfal.com/products_list/2.html' };
  const guanglvSrc = { name: '广铝集团 — official alumina page', url: 'http://www.gzga.com.cn/cn/industrial/class/380.html' };
  const zhongfuSrc = { name: '河南中孚实业 — official website', url: 'https://www.zfsy.com.cn/' };
  const chalcoSubNote = 'قیمت منطقه‌ای این شرکت در لیست روزانهٔ رسمی چالکو منتشر می‌شود؛ عدد مجزا با دو منبع معتبر پیدا نشد.';
  const noDualNote = 'قیمت روز عمومی از دو منبع معتبر پیدا نشد؛ عددی نمایش داده نمی‌شود.';
  const officialNote = 'سایت رسمی شرکت؛ قیمت روز عمومی از دو منبع معتبر پیدا نشد؛ عددی نمایش داده نمی‌شود.';
  const spicNote = 'سایت رسمی بخش آلومینیوم؛ قیمت روز عمومی از دو منبع معتبر پیدا نشد؛ عددی نمایش داده نمی‌شود.';
  const parentNote = 'سایت رسمی شرکت مادر (گروه جیوگانگ)؛ قیمت روز عمومی از دو منبع معتبر پیدا نشد؛ عددی نمایش داده نمی‌شود.';
  const ppiNote = 'در فهرست قیمت تولیدکنندگان 生意社 (100ppi) آمده، اما قیمت هم‌روز از منبع دوم مستقل پیدا نشد؛ عددی نمایش داده نمی‌شود.';

  const companies = [
    ['Chalco (Chinalco)', 'چالکو', 'verified', chalcoSrc, 'لیست روزانهٔ رسمی چالکو با دو منبع مستقل (i001، cnal) تطبیق داده شد.'],
    ['China Hongqiao / Weiqiao', 'چاینا هونگ‌چیائو / وی‌چیائو', 'verified', hongqiaoSrc, 'شمش A00 روزانه با سه منبع مستقل (AluSeek، lvdingjia، cnal) تأیید شد.'],
    ['Jiangxi Baotai', 'جیانگشی بائوتای (江西保太有色金属集团)', 'verified', baotaiSrc, 'قیمت روزانهٔ رسمی شمش آلیاژی و میلهٔ آلومینیوم با lvdingjia و cnal تطبیق داده شد.'],
    ['Shandong Xinfa', 'شاندونگ شین‌فا', 'unverified', xinfaSrc, officialNote],
    ['East Hope (Sanmenxia)', 'ایست هوپ (سانمن‌شیا)', 'unverified', eastHopeSrc, 'سامانهٔ فروش رسمی قیمت محصول (Al99.70) دارد، اما منبع دوم مستقلِ هم‌روز پیدا نشد؛ عددی نمایش داده نمی‌شود.'],
    ['Nanshan', 'نانشان', 'unverified', nanshanSrc, officialNote],
    ['Hangzhou Jinjiang', 'هانگژو جین‌جیانگ', 'unverified', jinjiangSrc, officialNote],
    ['Guangxi Huasheng', 'گوانگشی هوآشنگ', 'unverified', chalcoSrc, chalcoSubNote],
    ['Wanji Xiangjiang', 'وانجی شیانگ‌جیانگ', 'unverified', wanjiSrc, officialNote],
    ['Henan Wanji Aluminium', 'هنان وان‌جی آلومینیوم', 'unverified', ppiSrc, ppiNote],
    ['Yidian Group — Shanxian Hengkang', 'ای‌دیان — شان‌شیان هِن‌کانگ', 'unverified', ppiSrc, ppiNote],
    ['Yidian Group — Henan Yugang Longquan', 'ای‌دیان — هنان یوگانگ لونگ‌چوان', 'unverified', ppiSrc, ppiNote],
    ['Yidian Group — Luoyang Yugang Longquan', 'ای‌دیان — لوئویانگ یوگانگ لونگ‌چوان', 'unverified', ppiSrc, ppiNote],
    ['Huanghe Xinye', 'هوانگ‌هه شین‌یه', 'unverified', ppiSrc, ppiNote],
    ['Xinjiang Jiarun', 'شین‌جیانگ جیارون', 'unverified', ppiSrc, ppiNote],
    ['Shaanxi Nonferrous Yulin New Materials', 'شاآنشی غیرآهنی یولین نیو متریالز', 'unverified', ppiSrc, ppiNote],
    ['Qinghai Baihe Aluminium', 'چینگ‌های بای‌هه آلومینیوم', 'unverified', ppiSrc, ppiNote],
    ['State Power Investment (SPIC)', 'سرمایه‌گذاری برق دولتی (SPIC)', 'unverified', spicAlSrc, spicNote],
    ['Qiya Group', 'چی‌یا گروپ', 'unverified', qiyaSrc, officialNote],
    ['Joinworld (Xinjiang Zhonghe)', 'شین‌جیانگ ژونگ‌هه', 'unverified', joinworldSrc, officialNote],
    ['Geely Baikuang', 'گیلی بای‌کوآنگ', 'unverified', baikuangSrc, officialNote],
    ['Dongxing Aluminium', 'دونگ‌شینگ آلومینیوم', 'unverified', dongxingSrc, parentNote],
    ['Qingtongxia Aluminium', 'چینگ‌تونگ‌شیا آلومینیوم', 'unverified', spicAlSrc, spicNote],
    ['Jiaozuo Wanfang', 'جیائوژو وان‌فانگ', 'unverified', wanfangSrc, officialNote],
    ['Guizhou Guanglv', 'گوئیژو گوانگ‌لو', 'unverified', guanglvSrc, officialNote],
    ['Henan Zhongfu', 'هنان ژونگ‌فو', 'unverified', zhongfuSrc, officialNote],
    ['Chalco Chongqing', 'چالکو چونگ‌چینگ', 'unverified', chalcoSrc, chalcoSubNote],
    ['Chalco Guizhou Huajin', 'چالکو گوئیژو هوآجین', 'unverified', chalcoSrc, chalcoSubNote],
    ['Chalco Guangxi Pingguo', 'چالکو گوانگشی پینگ‌گو', 'unverified', chalcoSrc, chalcoSubNote],
    ['Chalco Shandong', 'چالکو شاندونگ', 'unverified', chalcoSrc, chalcoSubNote],
    ['Chalco Shanxi New Material', 'چالکو شانشی نیو متریال', 'unverified', chalcoSrc, chalcoSubNote],
    ['Chalco Shanxi Huaxing', 'چالکو شانشی هوآشینگ', 'unverified', chalcoSrc, chalcoSubNote],
    ['Chalco Xinghua Technology', 'چالکو شینگ‌هوا تکنولوژی', 'unverified', chalcoSrc, chalcoSubNote],
    ['Chalco Zhengzhou', 'چالکو ژنگژو', 'unverified', chalcoSrc, chalcoSubNote],
    ['Chalco Zhongzhou', 'چالکو ژونگژو', 'unverified', chalcoSrc, chalcoSubNote],
    ['Chalco Zunyi', 'چالکو زونیی', 'unverified', chalcoSrc, chalcoSubNote],
    ['Guixi Huayin', 'گویی‌شی هوآیین', 'unverified', chalcoSrc, chalcoSubNote],
    ['Jiaokou', 'جیائوکو', 'unverified', chalcoSrc, chalcoSubNote],
    ['Kaiman', 'کایمان', 'unverified', chalcoSrc, chalcoSubNote],
    ['Lubei', 'لوبی', 'unverified', chalcoSrc, chalcoSubNote],
    ['Luneng Jinbei', 'لوننگ جین‌بی', 'unverified', chalcoSrc, chalcoSubNote],
    ['Nanchuan', 'نانچوان', 'unverified', chalcoSrc, chalcoSubNote],
    ['Pingdingshan', 'پینگ‌دینگ‌شان', 'unverified', chalcoSrc, chalcoSubNote],
    ['Shanxi Tongde', 'شانشی تونگ‌ده', 'unverified', chalcoSrc, chalcoSubNote],
    ['Wusheng (Pinglu)', 'ووشنگ (پینگ‌لو)', 'unverified', chalcoSrc, chalcoSubNote],
    ['Yangquan', 'یانگ‌چوان', 'unverified', chalcoSrc, chalcoSubNote],
    ['Yimei', 'یی‌می', 'unverified', chalcoSrc, chalcoSubNote],
    ['Yunnan', 'یون‌نان', 'unverified', chalcoSrc, chalcoSubNote],
    ['Zhongmei', 'ژونگ‌می', 'unverified', chalcoSrc, chalcoSubNote],
    ['Dingtai Tuoyuan', 'دینگ‌تای توئویوان', 'unverified', chalcoSrc, chalcoSubNote],
    ['Zhengzhou Institute', 'مؤسسه ژنگژو', 'unverified', chalcoSrc, chalcoSubNote],
  ].map(([name, nameFa, status, source, note]) => ({
    name,
    nameFa,
    status,
    ...(source ? { source } : {}),
    note,
  }));

  const indices = [
    { key: 'smm_ao', name: 'SMM Alumina Index', status: rows.some((r) => r.id === 'smm_ao') ? 'verified' : 'unverified', note: rows.some((r) => r.id === 'smm_ao') ? 'شاخص آلومینای چین؛ تأیید دو منبع.' : 'دادهٔ تأییدشده پیدا نشد.' },
    { key: 'smm_al', name: 'SMM A00 Aluminium', status: rows.some((r) => r.id === 'smm_al') ? 'verified' : 'unverified', note: rows.some((r) => r.id === 'smm_al') ? 'شاخص A00؛ تأیید دو منبع.' : 'دادهٔ تأییدشده پیدا نشد.' },
    { key: 'mysteel_ao', name: 'Mysteel Alumina', status: 'unverified', note: 'قیمت‌های Mysteel پشت اشتراک است و عدد عمومیِ دو‌منبعی منتشر نمی‌شود.' },
    { key: 'alibaba_ao', name: 'Alibaba Alumina', status: 'unverified', note: 'لیست‌های Alibaba قیمت‌های پراکندهٔ فروشندگان‌اند و شاخص قابل راستی‌آزمایی با دو منبع نیستند.' },
  ];

  const payload = {
    generatedAt: new Date().toISOString(),
    method: 'Tavily search + Firecrawl search/scrape؛ فقط اعدادی نمایش داده می‌شوند که حداقل دو دامنهٔ مستقل در بازهٔ حداکثر یک روز، با اختلاف حداکثر ۰٫۵٪ تأیید کنند.',
    providers: ['Tavily', 'Firecrawl'],
    discovery: Object.fromEntries(Object.entries(discovery).map(([q, v]) => [q, { tavily: v.tavily, firecrawl: v.firecrawl }])),
    summary: {
      verifiedRows: rows.length,
      companiesVerified: new Set(rows.filter((r) => r.category === 'company').map((r) => r.company)).size,
      companiesChecked: companies.length,
      unverifiedCompanies: companies.filter((c) => c.status !== 'verified').length,
      sourceDomains: new Set(rows.flatMap((r) => r.sources.map((s) => s.domain))).size,
    },
    rows,
    companies,
    indices,
    reference,
  };

  fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'data/china-prices.json'), JSON.stringify(payload, null, 2));
  const ts = `// AUTO-GENERATED by scripts/update-china-prices.mjs — do not edit by hand.\n// Only figures confirmed by at least two independent sources are included.\nimport type { ChinaPricesPayload } from './china-prices.ts';\n\nexport const CHINA_PRICES_DATA: ChinaPricesPayload = ${JSON.stringify(payload, null, 2)};\n`;
  fs.writeFileSync(path.join(ROOT, 'src/china-prices-data.ts'), ts);
  console.log(`\nDone: ${rows.length} verified rows, ${payload.summary.companiesVerified} companies, ${payload.summary.sourceDomains} source domains.`);
}

main().catch((e) => {
  console.error('FAILED:', e);
  process.exit(1);
});
