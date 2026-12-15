// Builds the deployable Worker + static assets for the terminal.
//   node sites/build.mjs        (run `bun run build` first so public/recharts-metalcharts.js exists)
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { load } from 'js-yaml';

const ROOT = new URL('..', import.meta.url).pathname;

// 1. Embed the gateway config (instrument catalog + adapter settings) as JSON.
const cfg = load(readFileSync(`${ROOT}config.yaml`, 'utf-8'));
writeFileSync(`${ROOT}sites/config.json`, JSON.stringify(cfg, null, 2));

// 2. Bundle the Worker.
const stubNodeBuiltins = {
  name: 'stub-node-builtins',
  setup(b) {
    b.onResolve({ filter: /^node:(fs|path|url|os|util|module|crypto)$/ }, () => ({
      path: 'stub',
      namespace: 'node-stub',
    }));
    b.onLoad({ filter: /.*/, namespace: 'node-stub' }, () => ({
      contents: 'export default {}; export const sep = "/";',
      loader: 'js',
    }));
  },
};

await build({
  entryPoints: [`${ROOT}sites/app.ts`],
  outfile: `${ROOT}sites/worker.js`,
  bundle: true,
  format: 'esm',
  target: 'es2022',
  platform: 'neutral',
  mainFields: ['module', 'main'],
  inject: [`${ROOT}sites/inject.ts`],
  plugins: [stubNodeBuiltins],
  logLevel: 'info',
});

// 3. Static assets, with the dashboard patched to poll REST when no WebSocket gateway exists.
mkdirSync(`${ROOT}sites/public/vendor`, { recursive: true });

const REST_FALLBACK = `
  // ---------- REST fallback for deployments without a WebSocket gateway (Worker/static host)
  const REST = {timer: 0, booted: false, busy: false, active: false};
  async function restPull(full) {
    if (REST.busy) return; REST.busy = true;
    try {
      const r = await fetch(full ? '/api/bootstrap' : '/api/snapshot', {cache: 'no-store'});
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json();
      if (full && j.history) {
        for (const [id, pts] of Object.entries(j.history)) {
          if (!M[id] || A.isDerived(id) || !Array.isArray(pts) || !pts.length) continue;
          S.seedDaily(id, pts.map(p => [String(p[0]).slice(0, 10), +p[1]]), 'GATEWAY');
          dirty.add(id); kick();
        }
      }
      for (const q of (j.quotes || [])) gwQuote(q);
      const news = (j.news && (j.news.items || j.news)) || j.items;
      if (Array.isArray(news) && news.length) mergeNews(news);
      if (j.adapters) gwStatus(j.adapters);
      if (!REST.active) { REST.active = true; GW.manualClose = true; clearTimeout(GW.timer); GW.timer = 0; }
      REST.booted = true;
      setConn('GW', 'ok', 'داده از REST: ' + (full ? '/api/bootstrap' : '/api/snapshot'));
      renderStats(); scheduleHeavy();
    } catch (e) {
      setConn('GW', 'err', 'دریافت داده ناموفق: ' + e.message);
    } finally { REST.busy = false; }
  }
  function restStart() {
    if (REST.timer) return;
    void restPull(!REST.booted);
    REST.timer = setInterval(() => { void restPull(false); }, 60000);
  }
  function restStop() { if (REST.timer) { clearInterval(REST.timer); REST.timer = 0; } }
`;

// ---------- focused market panel for the terminal page (only the requested instruments)
const FOCUS_CSS = `<style id="alx-focus-css">
#alxF{margin:12px 0 16px;border:1px solid rgba(127,131,140,.35);border-radius:14px;background:rgba(127,131,140,.08);color:inherit;overflow:hidden}
#alxF .fh{display:flex;justify-content:space-between;gap:12px;align-items:center;padding:10px 14px;border-bottom:1px solid rgba(127,131,140,.28);flex-wrap:wrap}
#alxF .fh b{font-size:13px;letter-spacing:.02em}
#alxF .fh small{display:block;color:rgba(140,146,156,.95);font-size:11px;margin-top:3px}
#alxF .fa{display:flex;gap:8px;align-items:center;font-size:11px;color:rgba(140,146,156,.95)}
#alxF button{cursor:pointer;border:1px solid rgba(127,131,140,.4);background:rgba(127,131,140,.12);color:inherit;border-radius:8px;padding:4px 10px;font:inherit}
#alxF .rank{display:flex;flex-wrap:wrap;gap:8px;padding:10px 14px;border-bottom:1px solid rgba(127,131,140,.28)}
#alxF .rk{display:flex;flex-direction:column;gap:4px;min-width:140px;font-size:11px;border:1px solid rgba(127,131,140,.3);border-radius:10px;padding:6px 8px}
#alxF .rk .bar{height:4px;border-radius:3px;background:rgba(127,131,140,.25)}
#alxF .rk .bar>i{display:block;height:100%;border-radius:3px;background:#0f8a5f}
#alxF .rk .bar>i.dn{background:#c0392b}
#alxF .tw{overflow-x:auto}
#alxF table{width:100%;border-collapse:collapse;font-size:12px;color:inherit}
#alxF th,#alxF td{padding:7px 10px;border-bottom:1px solid rgba(127,131,140,.25);text-align:right;vertical-align:middle;white-space:nowrap}
#alxF th{font-size:11px;color:rgba(140,146,156,.95);font-weight:600}
#alxF td.v{font-variant-numeric:tabular-nums;font-weight:700;font-size:13px;color:inherit}
#alxF td .u{font-size:10px;color:rgba(140,146,156,.95);margin-inline-start:4px;font-weight:400}
#alxF td .sr{display:block;font-size:10px;color:rgba(140,146,156,.95);font-weight:400}
#alxF td.d{font-variant-numeric:tabular-nums}
#alxF tr.sub td{background:rgba(127,131,140,.1);font-size:11px}
#alxF .up{color:#2ecc8f}#alxF .dn{color:#ff6b5e}#alxF .fl{color:rgba(140,146,156,.95)}
#alxF tr.off td{opacity:.6}
#alxF .foot{padding:8px 14px;font-size:11px;color:rgba(140,146,156,.95);line-height:1.7}
#alxF svg{display:block}
#alxF .big{cursor:pointer;border:0;background:none;color:#8f97a3;font:inherit;font-size:10.5px;padding:2px 0 0;margin-inline-start:8px;text-decoration:underline;text-underline-offset:2px}
#alxF .big:hover{color:#c9d1dc}
#alxF td.sp{cursor:pointer}#alxF td.sp:hover{background:rgba(127,131,140,.14)}
#alxBig{position:fixed;inset:0;z-index:90;background:rgba(6,8,12,.74);display:flex;align-items:center;justify-content:center;padding:16px}
#alxBig[hidden]{display:none}
#alxBig .bx{width:min(1060px,100%);max-height:calc(100vh - 32px);overflow:auto;border:1px solid rgba(127,131,140,.45);border-radius:16px;background:#0f1216;color:#e9ecf1;box-shadow:0 24px 64px rgba(0,0,0,.55);padding:14px 16px 16px}
#alxBig .bh{display:flex;gap:12px;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;border-bottom:1px solid rgba(127,131,140,.3);padding-bottom:10px;margin-bottom:12px}
#alxBig .bh b{font-size:14px;line-height:1.5}
#alxBig .bh small{display:block;color:#9aa0aa;font-size:11px;margin-top:4px}
#alxBig .bf{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:11px;color:#9aa0aa}
#alxBig select,#alxBig button{cursor:pointer;border:1px solid rgba(127,131,140,.5);background:rgba(127,131,140,.16);color:#e9ecf1;border-radius:8px;padding:5px 9px;font:inherit;font-size:11px;max-width:260px}
#alxBig option{background:#0f1216;color:#e9ecf1}
#alxBig .bc{background:rgba(127,131,140,.06);border:1px solid rgba(127,131,140,.22);border-radius:12px;padding:6px 4px}
#alxBig .bc svg{display:block;width:100%}
#alxBig .bl{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;font-size:12px}
#alxBig .lg{border:1px solid rgba(127,131,140,.35);border-radius:10px;padding:6px 9px;min-width:180px;flex:1 1 180px}
#alxBig .lg i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-inline-end:6px}
#alxBig .lg small{display:block;color:#9aa0aa;font-size:10.5px;margin-top:3px;line-height:1.6}
#alxBig .note{color:#9aa0aa;font-size:10.5px;margin-top:8px;line-height:1.8}
#alxBig .up{color:#2ecc8f}#alxBig .dn{color:#ff6b5e}
@media(max-width:820px){#alxF th.c7,#alxF th.c30,#alxF td.s7,#alxF td.s30{display:none}#alxBig .bx{padding:10px}#alxBig .bh small{font-size:10px}}
</style>`;

const FOCUS_HTML = `${FOCUS_CSS}
<div id="alxF">
  <div class="fh">
    <div><b>TERMINAL ⟩ مانیتور درخواستی بازار</b><small id="alxFs">نرخ بهره و بازده آمریکا · آلومینا و آلومینیوم شانگهای · آلومینیوم لندن · SMM / Mysteel / Alibaba</small></div>
    <div class="fa"><label><input type="checkbox" id="alxAll"> نمایش همهٔ پنل‌ها</label><span id="alxUpd">—</span><button id="alxR" type="button">به‌روزرسانی</button></div>
  </div>
  <div class="rank" id="alxRank"></div>
  <div class="tw"><table><thead><tr><th>شاخص</th><th>آخرین مقدار</th><th class="c7">۷ روزه</th><th class="c30">۳۰ روزه</th><th class="c7">روند ۷ روز</th><th class="c30">روند ۳۰ روز</th></tr></thead><tbody id="alxTb"><tr><td colspan="6" class="fl">در حال دریافت…</td></tr></tbody></table></div>
  <div class="foot" id="alxFnote">هر ردیف: آخرین مقدار، تغییر ۷ روزه و ۳۰ روزه، و نمودار روند همان بازه. برای دیدن نمودار بزرگ ۳۰ روزه روی «نمای بزرگ» یا خود نمودار بزنید.</div>
</div>
<div id="alxBig" hidden>
  <div class="bx" role="dialog" aria-modal="true" aria-labelledby="alxBigT">
    <div class="bh">
      <div><b id="alxBigT">نمای بزرگ شاخص</b><small>نمودار بزرگ بازهٔ انتخابی، با امکان مقایسهٔ یک شاخص دوم روی همان نمودار.</small></div>
      <div class="bf">
        <label>بازه <select id="alxWin"><option value="30">۳۰ روزه (یک‌ماهه)</option><option value="7">۷ روزه</option></select></label>
        <label>مقایسه با <select id="alxCmp"><option value="">— بدون مقایسه —</option></select></label>
        <button id="alxBigX" type="button">بستن</button>
      </div>
    </div>
    <div class="bc" id="alxBigC"></div>
    <div class="bl" id="alxBigL"></div>
    <div class="note" id="alxBigN"></div>
  </div>
</div>`;

const FOCUS_JS = `
  // ---------- focused market panel (terminal page)
  const ALXF = {timer: 0, busy: false, data: null, sel: null};
  const ALX_COLORS = ['#39b6ff', '#f5a524'];
  function alxFmt(n) {
    if (n === null || n === undefined || !isFinite(n)) return '—';
    const a = Math.abs(n);
    const d = a >= 1000 ? 0 : a >= 100 ? 1 : a >= 1 ? 2 : 3;
    return Number(n).toLocaleString('en-US', {minimumFractionDigits: d, maximumFractionDigits: d});
  }
  function alxSpark(points, color) {
    const w = 118, h = 26, pad = 2;
    if (!points || points.length < 2) return '<span class="fl" style="font-size:10px">داده کم</span>';
    const vs = points.map(p => +p[1]);
    const mn = Math.min(...vs), mx = Math.max(...vs), sp = mx - mn || 1;
    const step = (w - pad * 2) / (points.length - 1);
    const pts = vs.map((v, i) => [pad + i * step, h - pad - ((v - mn) / sp) * (h - pad * 2)]);
    const line = pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
    const area = pad + ',' + (h - pad) + ' ' + line + ' ' + pts[pts.length - 1][0].toFixed(1) + ',' + (h - pad);
    return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' +
      '<polygon points="' + area + '" fill="' + color + '" opacity="0.12"></polygon>' +
      '<polyline points="' + line + '" fill="none" stroke="' + color + '" stroke-width="1.4"></polyline></svg>';
  }
  function alxPct(row, win) {
    const pct = win === 7 ? row.change7 : row.change30;
    const del = win === 7 ? row.delta7 : row.delta30;
    if (pct === null || pct === undefined) return '<span class="fl">—</span>';
    const cls = (row.unit === '%' ? del : pct) > 0 ? 'up' : (row.unit === '%' ? del : pct) < 0 ? 'dn' : 'fl';
    const txt = row.unit === '%' ? (del > 0 ? '+' : '') + Number(del).toFixed(3) + ' ص' : (pct > 0 ? '+' : '') + pct + '٪';
    return '<span class="' + cls + '">' + txt + '</span>';
  }
  function alxRender(j) {
    ALXF.data = j;
    const tb = document.getElementById('alxTb'), rank = document.getElementById('alxRank');
    if (!tb || !rank) return;
    const rows = j.rows || [];
    let html = '';
    for (const r of rows) {
      const c7 = (r.change7 || 0) >= 0 ? '#0f8a5f' : '#c0392b';
      const c30 = (r.change30 || 0) >= 0 ? '#0f8a5f' : '#c0392b';
      if (r.status !== 'ok') {
        html += '<tr class="off"><td>' + r.label + '<span class="sr">' + r.sub + '</span></td>' +
          '<td colspan="5" class="fl">' + r.note + '</td></tr>';
        continue;
      }
      const bidask = (r.bid && r.ask) ? '<span class="sr">خرید ' + alxFmt(r.bid) + ' / فروش ' + alxFmt(r.ask) + '</span>' : '';
      html += '<tr><td>' + r.label + '<span class="sr">' + r.sub + '</span>' +
        '<button class="big" type="button" data-k="' + r.key + '" title="نمودار بزرگ ۳۰ روزه">نمای بزرگ ↗</button></td>' +
        '<td class="v">' + alxFmt(r.latest) + '<span class="u">' + r.unit + '</span>' + bidask +
        '<span class="sr">' + (r.src || '') + (r.asOf ? ' · ' + String(r.asOf).slice(0, 16).replace('T', ' ') : '') + '</span></td>' +
        '<td class="d s7">' + alxPct(r, 7) + '</td>' +
        '<td class="d s30">' + alxPct(r, 30) + '</td>' +
        '<td class="s7 sp" data-k="' + r.key + '">' + alxSpark(r.series7, c7) + '</td>' +
        '<td class="s30 sp" data-k="' + r.key + '">' + alxSpark(r.series30, c30) + '</td></tr>';
      if (r.extra && r.extra.latest !== null) {
        html += '<tr class="sub"><td>↳ ' + r.extra.label + '</td>' +
          '<td class="v">' + alxFmt(r.extra.latest) + '<span class="u">' + r.extra.unit + '</span>' +
          '<span class="sr">' + (r.extra.src || '') + '</span></td>' +
          '<td class="d s7">' + alxPct({unit: r.extra.unit, change7: r.extra.change7, delta7: r.extra.delta7}, 7) + '</td>' +
          '<td class="d s30">' + alxPct({unit: r.extra.unit, change30: r.extra.change30, delta30: r.extra.delta30}, 30) + '</td>' +
          '<td class="s7"></td><td class="s30">' + alxSpark(r.extra.series30, '#6b7280') + '</td></tr>';
      }
    }
    tb.innerHTML = html;
    const rk = (j.ranking || []).slice(0, 8);
    const max = rk.reduce((m, x) => Math.max(m, Math.abs(x.change30 || 0)), 1);
    rank.innerHTML = rk.map(x => {
      const v = x.change30 || 0;
      const w = Math.max(4, Math.round((Math.abs(v) / max) * 100));
      return '<div class="rk"><b>' + x.label + '</b><span class="' + (v >= 0 ? 'up' : 'dn') + '">۳۰ روزه: ' +
        (v > 0 ? '+' : '') + v + '٪</span><span class="bar"><i class="' + (v < 0 ? 'dn' : '') + '" style="width:' + w + '%"></i></span></div>';
    }).join('') || '<span class="fl" style="font-size:11px">داده کافی برای مقایسهٔ روند نیست.</span>';
    const u = document.getElementById('alxUpd');
    if (u) u.textContent = 'به‌روزرسانی: ' + new Date().toLocaleTimeString('en-GB');
    const n = document.getElementById('alxFnote');
    if (n) n.innerHTML = 'بازهٔ مقایسه: ' + j.window.from + ' تا ' + j.window.to + ' · ' + rows.filter(r => r.status === 'ok').length + ' ردیف متصل از ' + rows.length + ' ردیف درخواستی · منبع‌های بدون دسترسی رایگان با برچسب خاکستری نشان داده می‌شوند.';
    if (ALXF.sel) alxBigRender();
  }
  // ---------- large 30-day view + two-indicator comparison
  function alxRows() { return (ALXF.data && ALXF.data.rows) ? ALXF.data.rows : []; }
  function alxFind(k) { return alxRows().filter(r => r.key === k)[0] || null; }
  function alxSeriesOf(r, win) {
    if (!r || r.status !== 'ok') return [];
    return (win === 7 ? (r.series7 || []) : (r.series30 || [])).map(p => [String(p[0]), +p[1]]);
  }
  function alxChart(list, opts) {
    const W = 900, H = opts.h || 320, L = 60, R = 70, T = 16, B = 30;
    const norm = !!opts.norm;
    const prepped = list.map(s => {
      const pts = (s.pts || []).filter(p => isFinite(+p[1]));
      const base = pts.length ? +pts[0][1] : 0;
      return {
        label: s.label, unit: s.unit, color: s.color, pts: pts, base: base,
        vals: pts.map(p => norm ? (base ? ((+p[1] / base) - 1) * 100 : 0) : +p[1]),
        rawLast: pts.length ? +pts[pts.length - 1][1] : null,
      };
    }).filter(s => s.pts.length > 1);
    if (prepped.length === 0) return '<div class="note" style="padding:10px 12px">دادهٔ کافی برای نمودار در این بازه نیست.</div>';
    let t0 = Infinity, t1 = -Infinity;
    const all = [];
    for (const s of prepped) {
      for (let i = 0; i < s.pts.length; i++) {
        const t = Date.parse(s.pts[i][0]);
        if (isFinite(t)) { if (t < t0) t0 = t; if (t > t1) t1 = t; }
        all.push(s.vals[i]);
      }
    }
    if (!isFinite(t0) || !isFinite(t1) || !(t1 > t0)) { t0 = Date.now() - 86400000; t1 = Date.now(); }
    let mn = Math.min.apply(null, all), mx = Math.max.apply(null, all);
    if (!isFinite(mn) || !isFinite(mx)) { mn = 0; mx = 1; }
    if (mx === mn) { mx += 1; mn -= 1; }
    const padY = (mx - mn) * 0.12;
    mn -= padY; mx += padY;
    const X = t => L + ((t - t0) / (t1 - t0)) * (W - L - R);
    const Y = v => T + (1 - (v - mn) / (mx - mn)) * (H - T - B);
    const g = [];
    for (let i = 0; i <= 4; i++) {
      const v = mn + (mx - mn) * (i / 4), y = Y(v);
      g.push('<line x1="' + L + '" y1="' + y.toFixed(1) + '" x2="' + (W - R) + '" y2="' + y.toFixed(1) + '" stroke="rgba(127,131,140,.26)" stroke-width="1"></line>');
      g.push('<text x="' + (L - 8) + '" y="' + (y + 3.5).toFixed(1) + '" text-anchor="end" font-size="10" fill="#9aa0aa">' + (norm ? (v > 0 ? '+' : '') + v.toFixed(1) + '٪' : alxFmt(v)) + '</text>');
    }
    if (norm && mn < 0 && mx > 0) {
      g.push('<line x1="' + L + '" y1="' + Y(0).toFixed(1) + '" x2="' + (W - R) + '" y2="' + Y(0).toFixed(1) + '" stroke="rgba(127,131,140,.65)" stroke-width="1" stroke-dasharray="4 4"></line>');
    }
    for (let i = 0; i <= 3; i++) {
      const t = t0 + (t1 - t0) * (i / 3), x = X(t);
      const d = new Date(t).toISOString().slice(5, 10).split('-').join('/');
      g.push('<text x="' + x.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="' + (i === 0 ? 'start' : i === 3 ? 'end' : 'middle') + '" font-size="10" fill="#9aa0aa">' + d + '</text>');
    }
    for (const s of prepped) {
      const xy = s.pts.map((p, i) => [X(Date.parse(p[0])), Y(s.vals[i])]).filter(q => isFinite(q[0]) && isFinite(q[1]));
      if (xy.length < 2) continue;
      const line = xy.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ');
      if (prepped.length === 1) {
        g.push('<polygon points="' + L + ',' + Y(mn).toFixed(1) + ' ' + line + ' ' + xy[xy.length - 1][0].toFixed(1) + ',' + Y(mn).toFixed(1) + '" fill="' + s.color + '" opacity="0.10"></polygon>');
      }
      g.push('<polyline points="' + line + '" fill="none" stroke="' + s.color + '" stroke-width="2" stroke-linejoin="round"></polyline>');
      const end = xy[xy.length - 1], lastV = s.vals[s.vals.length - 1];
      g.push('<circle cx="' + end[0].toFixed(1) + '" cy="' + end[1].toFixed(1) + '" r="3.2" fill="' + s.color + '"></circle>');
      g.push('<text x="' + (end[0] + 7).toFixed(1) + '" y="' + (end[1] + 3.6).toFixed(1) + '" font-size="10.5" fill="' + s.color + '">' + (norm ? (lastV > 0 ? '+' : '') + lastV.toFixed(1) + '٪' : alxFmt(s.rawLast)) + '</text>');
    }
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' + (opts.title || 'نمودار') + '">' + g.join('') + '</svg>';
  }
  function alxBigRender() {
    const c = document.getElementById('alxBigC'), l = document.getElementById('alxBigL'), t = document.getElementById('alxBigT'), n = document.getElementById('alxBigN');
    if (!c || !ALXF.sel) return;
    const a = alxFind(ALXF.sel.key);
    if (!a) { c.innerHTML = '<div class="note" style="padding:10px 12px">این شاخص دیگر در داده‌ها نیست.</div>'; return; }
    const win = ALXF.sel.win === 7 ? 7 : 30;
    const list = [{label: a.label, unit: a.unit, color: ALX_COLORS[0], pts: alxSeriesOf(a, win)}];
    let b = null;
    if (ALXF.sel.cmp) { b = alxFind(ALXF.sel.cmp); if (b && b.key === a.key) b = null; }
    if (b) list.push({label: b.label, unit: b.unit, color: ALX_COLORS[1], pts: alxSeriesOf(b, win)});
    const cmp = list.length > 1;
    if (t) t.textContent = a.label + (cmp ? ' ⟩ مقایسه با ' + b.label : '');
    c.innerHTML = alxChart(list, {norm: cmp, title: a.label, h: 330});
    const pctOf = r => win === 7 ? r.change7 : r.change30;
    l.innerHTML = list.map((s, i) => {
      const r = i === 0 ? a : b;
      const v = pctOf(r || {});
      const dv = win === 7 ? (r ? r.delta7 : null) : (r ? r.delta30 : null);
      const pv = s.unit === '%' ? dv : v;
      const cls = (pv === null || pv === undefined) ? '' : (pv >= 0 ? 'up' : 'dn');
      const show = (pv === null || pv === undefined) ? '—' : (pv > 0 ? '+' : '') + (s.unit === '%' ? Number(pv).toFixed(3) + ' ص' : pv + '٪');
      return '<div class="lg"><i style="background:' + s.color + '"></i><b>' + s.label + '</b>' +
        '<small>' + s.pts.length + ' نقطه · آخرین ' + alxFmt(r ? r.latest : null) + ' ' + s.unit + '</small>' +
        '<small>تغییر ' + win + ' روزه: <span class="' + cls + '">' + show + '</span></small>' +
        '<small>' + ((r && r.src) || '—') + '</small></div>';
    }).join('');
    if (n) n.innerHTML = cmp
      ? 'دو شاخص واحدهای مختلف دارند، پس هر سری به درصد تغییر از آغاز بازه تبدیل شده است تا روی یک نمودار دیده شود. خط‌چین، نقطهٔ صفر است.'
      : 'محور افقی تاریخ و محور عمودی مقدار همان شاخص است. با انتخاب «مقایسه با» می‌توانید شاخص دومی را روی همین نمودار بیاورید.';
  }
  function alxCloseBig() {
    const m = document.getElementById('alxBig');
    if (m) m.hidden = true;
    ALXF.sel = null;
    document.removeEventListener('keydown', alxKey);
  }
  function alxKey(e) { if (e.key === 'Escape') alxCloseBig(); }
  function alxOpenBig(key) {
    const m = document.getElementById('alxBig');
    if (!m) return;
    const a = alxFind(key);
    if (!a || a.status !== 'ok') return;
    ALXF.sel = {key: key, cmp: '', win: 30};
    const cs = document.getElementById('alxCmp');
    if (cs) {
      cs.innerHTML = '<option value="">— بدون مقایسه —</option>' + alxRows()
        .filter(r => r.status === 'ok' && r.key !== key)
        .map(r => '<option value="' + r.key + '">' + r.label + '</option>').join('');
      cs.value = '';
    }
    const w = document.getElementById('alxWin');
    if (w) w.value = '30';
    m.hidden = false;
    alxBigRender();
    document.addEventListener('keydown', alxKey);
  }
  async function alxPull() {
    if (ALXF.busy) return;
    ALXF.busy = true;
    try {
      const r = await fetch('/api/focus', {cache: 'no-store'});
      if (!r.ok) throw new Error('HTTP ' + r.status);
      alxRender(await r.json());
    } catch (e) {
      const tb = document.getElementById('alxTb');
      if (tb) tb.innerHTML = '<tr><td colspan="6" class="fl">دریافت داده ناموفق: ' + e.message + '</td></tr>';
    } finally { ALXF.busy = false; }
  }
  function alxPanels(show) {
    const live = document.getElementById('live');
    if (!live) return;
    for (const el of Array.from(live.children)) {
      if (el.id === 'alxF' || el.id === 'alxBig') continue;
      el.style.display = show ? '' : 'none';
    }
    const tape = document.getElementById('tape');
    if (tape) tape.style.display = show ? '' : 'none';
    if (show) window.dispatchEvent(new Event('resize'));
  }
  function alxStart() {
    const all = document.getElementById('alxAll');
    if (all) { all.checked = false; all.addEventListener('change', () => alxPanels(all.checked)); }
    const btn = document.getElementById('alxR');
    if (btn) btn.addEventListener('click', () => { void alxPull(); });
    const tb = document.getElementById('alxTb');
    if (tb) tb.addEventListener('click', ev => {
      const el = ev.target.closest('[data-k]');
      if (el) alxOpenBig(el.getAttribute('data-k'));
    });
    const m = document.getElementById('alxBig');
    if (m) {
      m.addEventListener('click', ev => { if (ev.target === m) alxCloseBig(); });
      const bx = document.getElementById('alxBigX');
      if (bx) bx.addEventListener('click', alxCloseBig);
      const w = document.getElementById('alxWin');
      if (w) w.addEventListener('change', () => { if (ALXF.sel) { ALXF.sel.win = w.value === '7' ? 7 : 30; alxBigRender(); } });
      const cs = document.getElementById('alxCmp');
      if (cs) cs.addEventListener('change', () => { if (ALXF.sel) { ALXF.sel.cmp = cs.value; alxBigRender(); } });
    }
    alxPanels(false);
    void alxPull();
    ALXF.timer = setInterval(() => { void alxPull(); }, 60000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', alxStart); else alxStart();
`;

function patchDashboard(html) {
  if (html.includes('REST fallback for deployments')) return html;
  const anchors = [
    '  function gwStatus(ad) {',
    "ws.onopen = () => { GW.tries = 0;",
    "ws.onclose = () => { setConn('GW', GW.manualClose ? 'off' : 'err',",
  ];
  for (const a of anchors) {
    if (!html.includes(a)) throw new Error(`dashboard patch anchor missing: ${a}`);
  }
  const liveAnchor = '<section id="live" class="pane" hidden>';
  if (!html.includes(liveAnchor)) throw new Error('dashboard patch anchor missing: live pane');
  if (!html.includes('id="alxF"')) {
    html = html.replace(liveAnchor, `${liveAnchor}\n${FOCUS_HTML}`);
    html = html.replace('  function gwStatus(ad) {', `${FOCUS_JS}\n${REST_FALLBACK}\n  function gwStatus(ad) {`);
  } else {
    html = html.replace('  function gwStatus(ad) {', `${REST_FALLBACK}\n  function gwStatus(ad) {`);
  }
  html = html.replace('ws.onopen = () => { GW.tries = 0;', 'ws.onopen = () => { restStop(); GW.tries = 0;');
  html = html.replace(
    "ws.onclose = () => { setConn('GW', GW.manualClose ? 'off' : 'err',",
    "ws.onclose = () => { restStart(); setConn('GW', GW.manualClose ? 'off' : 'err',",
  );
  return html;
}

const dashboard = patchDashboard(readFileSync(`${ROOT}Aluminium-Terminal-Live-FA.html`, 'utf-8'));
writeFileSync(`${ROOT}sites/public/index.html`, dashboard);
writeFileSync(`${ROOT}sites/public/Aluminium-Terminal-Live-FA.html`, dashboard);
copyFileSync(`${ROOT}public/live-graph.js`, `${ROOT}sites/public/live-graph.js`);
copyFileSync(`${ROOT}node_modules/cytoscape/dist/cytoscape.min.js`, `${ROOT}sites/public/vendor/cytoscape.min.js`);

const recharts = `${ROOT}public/recharts-metalcharts.js`;
if (!existsSync(recharts)) {
  throw new Error('public/recharts-metalcharts.js missing — run `bun run build` first');
}
copyFileSync(recharts, `${ROOT}sites/public/recharts-metalcharts.js`);

console.log('built sites/worker.js, sites/config.json and sites/public');
