import fs from 'node:fs';
import path from 'node:path';
import type { AdapterLike, AdapterStatus, GatewayConfig, Hub, NewsInput, QuoteInput } from './hub.ts';
import { utcnow } from './hub.ts';

const UA = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  Accept: 'application/json, text/xml, application/xml, text/html, */*',
};

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function decodeHtml(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

export abstract class Adapter implements AdapterLike {
  abstract name: string;
  abstract src: string;
  protected hub: Hub;
  protected cfg: Record<string, unknown>;
  enabled: boolean;
  state: string;
  msg: string;
  count = 0;
  last: string | null = null;
  protected stopFlag = false;

  constructor(hub: Hub, cfg: Record<string, unknown> = {}) {
    this.hub = hub;
    this.cfg = cfg || {};
    this.enabled = Boolean(this.cfg.enabled);
    this.state = this.enabled ? 'idle' : 'off';
    this.msg = this.enabled ? '' : 'disabled in config';
  }

  status(): AdapterStatus {
    return { state: this.state, msg: this.msg, count: this.count, last: this.last };
  }

  ok(msg = ''): void {
    this.state = 'ok';
    this.msg = msg;
    this.last = new Date().toISOString();
  }

  err(msg: string): void {
    this.state = 'err';
    this.msg = msg;
    console.warn(`[${this.name}] ${msg}`);
  }

  async emit(q: QuoteInput): Promise<{ ok: boolean; reason?: string }> {
    const res = await this.hub.publish({ ...q, src: q.src ?? this.src });
    if (res.ok) this.count += 1;
    return res;
  }

  stop(): void {
    this.stopFlag = true;
  }

  secret(key: string, env: string): string {
    return String(this.cfg[key] || process.env[env] || '');
  }

  abstract run(): Promise<void>;
}

export async function supervise(a: Adapter): Promise<void> {
  let delay = 5;
  while (!a['stopFlag']) {
    try {
      await a.run();
      return;
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      a.err(`crashed: ${msg}; restart in ${delay}s`);
      await sleep(delay * 1000);
      delay = Math.min(300, delay * 2);
    }
  }
}

// ============================================================================ Bloomberg (BLPAPI)
export class BloombergAdapter extends Adapter {
  name = 'bloomberg';
  src = 'BBG';

  async run(): Promise<void> {
    this.state = 'off';
    this.msg = 'blpapi unavailable in Node.js web runtime (desktop Terminal required)';
  }
}

// ============================================================================ Westmetall (public LME cash/3M/stock table)
const MONTHS: Record<string, string> = {
  january: '01',
  february: '02',
  march: '03',
  april: '04',
  may: '05',
  june: '06',
  july: '07',
  august: '08',
  september: '09',
  october: '10',
  november: '11',
  december: '12',
};

export class WestmetallAdapter extends Adapter {
  name = 'westmetall';
  src = 'WESTMETALL';
  static readonly URL = 'https://www.westmetall.com/en/markdaten.php?action=table&field=LME_Al_cash';

  static parse(text: string): Array<[string, number, number, number]> {
    const map = new Map<string, [string, number, number, number]>();
    const rowRe = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
    const cellRe = /<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi;
    let trMatch: RegExpExecArray | null;
    while ((trMatch = rowRe.exec(text)) !== null) {
      const cells: string[] = [];
      let cellMatch: RegExpExecArray | null;
      cellRe.lastIndex = 0;
      while ((cellMatch = cellRe.exec(trMatch[1])) !== null) {
        cells.push(decodeHtml(cellMatch[1].replace(/<[^>]+>/g, '')).trim());
      }
      if (cells.length < 4) continue;
      const dateStr = cells[0].replace(/\s+/g, ' ');
      const m = /^(\d{1,2})\.\s*([A-Za-z]+)\s+(\d{4})$/.exec(dateStr);
      if (!m) continue;
      const mon = MONTHS[m[2].toLowerCase()];
      if (!mon) continue;
      const d = `${m[3]}-${mon}-${m[1].padStart(2, '0')}`;
      const vals = cells.slice(1, 4).map((x) => Number(x.replace(/,/g, '')));
      if (vals.some((v) => !Number.isFinite(v))) continue;
      map.set(d, [d, vals[0], vals[1], vals[2]]);
    }
    return Array.from(map.values()).sort((a, b) => a[0].localeCompare(b[0]));
  }

  async run(): Promise<void> {
    const every = Math.max(900, Number(this.cfg.interval_seconds ?? 1800));
    let first = true;
    while (!this.stopFlag) {
      try {
        const url = String(this.cfg.url || WestmetallAdapter.URL);
        const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(30000) });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const text = await r.text();
        const rows = WestmetallAdapter.parse(text);
        if (rows.length === 0) {
          throw new Error('no rows parsed — page layout may have changed');
        }
        if (first) {
          await this.hub.publishHistory('LME_CASH', 'WESTMETALL', rows.map((x) => [x[0], x[1]]));
          await this.hub.publishHistory('LME_3M', 'WESTMETALL', rows.map((x) => [x[0], x[2]]));
          await this.hub.publishHistory('LME_STOCK', 'WESTMETALL', rows.map((x) => [x[0], x[3]]));
          first = false;
        }
        const [d, cash, m3, stk] = rows[rows.length - 1];
        for (const [iid, v] of [
          ['LME_CASH', cash],
          ['LME_3M', m3],
          ['LME_STOCK', stk],
        ] as const) {
          await this.emit({
            id: iid,
            v,
            ts: d,
            cad: 'd',
            note: 'Westmetall table (LME cash-settlement / 3-month / stock)',
          });
        }
        this.ok(`${rows.length} rows · last ${d}`);
      } catch (e) {
        this.err(e instanceof Error ? e.message : String(e));
      }
      await sleep(every * 1000);
    }
  }
}

// ============================================================================ ECB via Frankfurter
export class FrankfurterAdapter extends Adapter {
  name = 'ecb';
  src = 'ECB';
  static readonly BASE = 'https://api.frankfurter.dev/v1';

  async run(): Promise<void> {
    const every = Math.max(60, Number(this.cfg.interval_seconds ?? 1800));
    let first = true;
    while (!this.stopFlag) {
      try {
        const r = await fetch(`${FrankfurterAdapter.BASE}/latest?from=USD&to=CNY,EUR`, {
          headers: UA,
          signal: AbortSignal.timeout(20000),
        });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const j = (await r.json()) as { date: string; rates: { CNY?: number; EUR?: number } };
        if (j.rates?.CNY) {
          await this.emit({ id: 'USDCNY', v: j.rates.CNY, ts: j.date, cad: 'd', note: 'ECB reference rate' });
        }
        if (j.rates?.EUR) {
          await this.emit({ id: 'EURUSD', v: 1 / j.rates.EUR, ts: j.date, cad: 'd', note: 'ECB reference rate' });
        }
        if (first) {
          const histDays = Number(this.cfg.history_days ?? 400);
          const start = new Date(Date.now() - histDays * 86400000).toISOString().slice(0, 10);
          const hr = await fetch(`${FrankfurterAdapter.BASE}/${start}..?from=USD&to=CNY,EUR`, {
            headers: UA,
            signal: AbortSignal.timeout(20000),
          });
          if (hr.ok) {
            const h = (await hr.json()) as { rates?: Record<string, { CNY?: number; EUR?: number }> };
            const rates = h.rates || {};
            const entries = Object.entries(rates).sort((a, b) => a[0].localeCompare(b[0]));
            await this.hub.publishHistory(
              'USDCNY',
              'ECB',
              entries.filter(([, o]) => typeof o.CNY === 'number').map(([d, o]) => [d, o.CNY as number]),
            );
            await this.hub.publishHistory(
              'EURUSD',
              'ECB',
              entries.filter(([, o]) => typeof o.EUR === 'number').map(([d, o]) => [d, 1 / (o.EUR as number)]),
            );
          }
          first = false;
        }
        this.ok('reference date ' + j.date);
      } catch (e) {
        this.err(e instanceof Error ? e.message : String(e));
      }
      await sleep(every * 1000);
    }
  }
}

// ============================================================================ Navasan (Iranian rial rates)
export class NavasanAdapter extends Adapter {
  name = 'navasan';
  src = 'NAVASAN';

  async run(): Promise<void> {
    const key = this.secret('api_key', 'ALX_NAVASAN_KEY');
    if (!key) {
      this.state = 'off';
      this.msg = 'api_key missing (config or ALX_NAVASAN_KEY)';
      return;
    }
    const mapping = (this.cfg.map as Record<string, string>) || { usd_sell: 'IRR_FREE' };
    const every = Math.max(3600, Number(this.cfg.interval_seconds ?? 21600));
    const scale = Number(this.cfg.scale ?? 1);
    while (!this.stopFlag) {
      try {
        const baseUrl = String(this.cfg.url || 'http://api.navasan.tech/latest/');
        const u = new URL(baseUrl);
        u.searchParams.set('api_key', key);
        const r = await fetch(u.toString(), { headers: UA, signal: AbortSignal.timeout(20000) });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const j = (await r.json()) as Record<string, { value?: string | number; timestamp?: number | string }>;
        let n = 0;
        for (const [k, iid] of Object.entries(mapping)) {
          const o = j[k];
          if (o && o.value !== undefined && o.value !== null && o.value !== '') {
            const val = Number(String(o.value).replace(/,/g, '')) * scale;
            await this.emit({
              id: iid,
              v: val,
              ts: o.timestamp || utcnow(),
              cad: 'd',
              note: `navasan:${k}`,
            });
            n++;
          }
        }
        this.ok(`${n} rates`);
      } catch (e) {
        this.err(e instanceof Error ? e.message : String(e));
      }
      await sleep(every * 1000);
    }
  }
}

// ============================================================================ Yahoo Finance (keyless, delayed; with 1y daily history backfill)
export class YahooAdapter extends Adapter {
  name = 'yahoo';
  src = 'YAHOO';

  async run(): Promise<void> {
    const symbols = (this.cfg.symbols as Record<string, string>) || {};
    const entries = Object.entries(symbols);
    if (entries.length === 0) {
      this.state = 'off';
      this.msg = 'no symbols configured';
      return;
    }
    const scales = (this.cfg.scale as Record<string, number>) || {};
    const every = Math.max(60, Number(this.cfg.interval_seconds ?? 180));
    let first = true;

    while (!this.stopFlag) {
      try {
        let n = 0;
        const range = first ? '1y' : '5d';
        const interval = first ? '1d' : '5m';
        for (const [iid, sym] of entries) {
          try {
            const scale = Number(scales[iid] ?? 1);
            const r = await fetch(
              `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=${range}&interval=${interval}`,
              { headers: UA, signal: AbortSignal.timeout(15000) },
            );
            if (!r.ok) continue;
            const j = (await r.json()) as {
              chart?: {
                result?: Array<{
                  timestamp?: number[];
                  meta?: {
                    regularMarketPrice?: number;
                    regularMarketTime?: number;
                    chartPreviousClose?: number;
                    regularMarketDayHigh?: number;
                    regularMarketDayLow?: number;
                  };
                  indicators?: {
                    quote?: Array<{
                      open?: Array<number | null>;
                      high?: Array<number | null>;
                      low?: Array<number | null>;
                      close?: Array<number | null>;
                    }>;
                  };
                }>;
              };
            };
            const res = j.chart?.result?.[0];
            const meta = res?.meta;
            if (first && Array.isArray(res?.timestamp)) {
              const closes = res.indicators?.quote?.[0]?.close || [];
              const pts: Array<[string, number]> = [];
              for (let i = 0; i < res.timestamp.length; i++) {
                const c = closes[i];
                if (typeof c === 'number' && Number.isFinite(c)) {
                  const d = new Date(res.timestamp[i] * 1000).toISOString().slice(0, 10);
                  pts.push([d, Number((c * scale).toFixed(4))]);
                }
              }
              if (pts.length > 0) {
                await this.hub.publishHistory(iid, 'YAHOO', pts);
              }
            }
            if (meta && typeof meta.regularMarketPrice === 'number') {
              const q0 = res?.indicators?.quote?.[0];
              const opens = (q0?.open || []).filter(
                (x): x is number => typeof x === 'number' && Number.isFinite(x),
              );
              const lastOpen = opens.length > 0 ? opens[opens.length - 1] : undefined;
              const cad = this.hub.instruments[iid]?.freq === 'd' ? 'd' : 'rt';
              await this.emit({
                id: iid,
                v: Number((meta.regularMarketPrice * scale).toFixed(4)),
                ts: meta.regularMarketTime ?? utcnow(),
                open: lastOpen !== undefined ? Number((lastOpen * scale).toFixed(4)) : undefined,
                high:
                  typeof meta.regularMarketDayHigh === 'number'
                    ? Number((meta.regularMarketDayHigh * scale).toFixed(4))
                    : undefined,
                low:
                  typeof meta.regularMarketDayLow === 'number'
                    ? Number((meta.regularMarketDayLow * scale).toFixed(4))
                    : undefined,
                prev:
                  typeof meta.chartPreviousClose === 'number'
                    ? Number((meta.chartPreviousClose * scale).toFixed(4))
                    : undefined,
                delayed: true,
                cad,
                note: `Yahoo Finance (${sym})`,
              });
              n++;
            }
          } catch {
            // skip symbol error
          }
        }
        first = false;
        if (n > 0) {
          this.ok(`${n}/${entries.length} symbols (delayed)`);
        } else {
          this.err(`0/${entries.length} symbols updated`);
        }
      } catch (e) {
        this.err(e instanceof Error ? e.message : String(e));
      }
      await sleep(every * 1000);
    }
  }
}

// ============================================================================ SHFE / China Metals (Sina Futures + Eastmoney Warrants, keyless)
export class ShfePublicAdapter extends Adapter {
  name = 'shfe';
  src = 'SHFE';

  private async fetchKLine(sym: string): Promise<Array<[string, number]>> {
    const r = await fetch(
      `https://stock2.finance.sina.com.cn/futures/api/jsonp.php/var%20_${sym}=/InnerFuturesNewService.getDailyKLine?symbol=${encodeURIComponent(sym)}`,
      { headers: { ...UA, Referer: 'https://finance.sina.com.cn' }, signal: AbortSignal.timeout(15000) },
    );
    if (!r.ok) return [];
    const txt = await r.text();
    const start = txt.indexOf('[');
    const end = txt.lastIndexOf(']');
    if (start < 0 || end <= start) return [];
    const arr = JSON.parse(txt.slice(start, end + 1)) as Array<{ d?: string; c?: string | number }>;
    const pts: Array<[string, number]> = [];
    for (const row of arr.slice(-400)) {
      const v = Number(row.c);
      if (row.d && /^\d{4}-\d{2}-\d{2}/.test(row.d) && Number.isFinite(v) && v > 0) {
        pts.push([row.d.slice(0, 10), v]);
      }
    }
    return pts;
  }

  private async fetchWarrants(first: boolean): Promise<number> {
    const pageSize = first ? 120 : 5;
    const url =
      'https://datacenter-web.eastmoney.com/api/data/v1/get' +
      `?reportName=RPT_FUTU_STOCKDATA&columns=SECURITY_CODE,TRADE_DATE,ON_WARRANT_NUM&filter=(SECURITY_CODE%20in%20(%22AO%22))&pageNumber=1&pageSize=${pageSize}&sortColumns=TRADE_DATE&sortTypes=-1`;
    const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(15000) });
    if (!r.ok) return 0;
    const j = (await r.json()) as {
      result?: { data?: Array<{ SECURITY_CODE?: string; TRADE_DATE?: string; ON_WARRANT_NUM?: number }> };
    };
    const rows = (j.result?.data || []).filter(
      (d) => d.SECURITY_CODE === 'AO' && typeof d.ON_WARRANT_NUM === 'number' && d.TRADE_DATE,
    );
    if (rows.length === 0) return 0;
    const ordered = [...rows].sort((a, b) => String(a.TRADE_DATE).localeCompare(String(b.TRADE_DATE)));
    if (first) {
      await this.hub.publishHistory(
        'AO_WARRANT',
        'SHFE',
        ordered.map((x) => [String(x.TRADE_DATE).slice(0, 10), x.ON_WARRANT_NUM as number]),
      );
    }
    const latest = ordered[ordered.length - 1];
    const res = await this.emit({
      id: 'AO_WARRANT',
      v: latest.ON_WARRANT_NUM as number,
      ts: String(latest.TRADE_DATE).slice(0, 10),
      cad: 'd',
      note: 'SHFE Alumina On-Warrant Inventory (Eastmoney)',
    });
    return res.ok ? 1 : 0;
  }

  async run(): Promise<void> {
    const every = Math.max(30, Number(this.cfg.interval_seconds ?? 60));
    let first = true;

    while (!this.stopFlag) {
      try {
        let updated = 0;
        if (first) {
          const [alHist, aoHist] = await Promise.all([
            this.fetchKLine('AL0').catch(() => []),
            this.fetchKLine('AO0').catch(() => []),
          ]);
          if (alHist.length > 0) await this.hub.publishHistory('SHFE_AL', 'SHFE', alHist);
          if (aoHist.length > 0) await this.hub.publishHistory('SHFE_AO', 'SHFE', aoHist);
        }

        const r = await fetch('https://hq.sinajs.cn/list=nf_AL0,nf_AO0', {
          headers: { ...UA, Referer: 'https://finance.sina.com.cn' },
          signal: AbortSignal.timeout(15000),
        });
        if (!r.ok) throw new Error(`Sina HTTP ${r.status}`);
        const text = await r.text();
        const map: Record<string, string> = { nf_AL0: 'SHFE_AL', nf_AO0: 'SHFE_AO' };
        for (const line of text.split(/\r?\n/)) {
          const m = /hq_str_(nf_\w+)="([^"]*)"/.exec(line);
          if (!m || !map[m[1]]) continue;
          const iid = map[m[1]];
          const f = m[2].split(',');
          const last = Number(f[8]);
          if (!Number.isFinite(last) || last <= 0) continue;

          let tsEpoch = utcnow();
          const hhmmss = (f[1] || '').trim();
          const dStr = (f[17] || '').trim();
          if (/^\d{6}$/.test(hhmmss) && /^\d{4}-\d{2}-\d{2}$/.test(dStr)) {
            const isoCst = `${dStr}T${hhmmss.slice(0, 2)}:${hhmmss.slice(2, 4)}:${hhmmss.slice(4, 6)}+08:00`;
            const ms = Date.parse(isoCst);
            if (Number.isFinite(ms)) {
              tsEpoch = Math.min(ms / 1000, utcnow());
            }
          }

          const numOrUndef = (s: string | undefined) => {
            const n = Number(s);
            return Number.isFinite(n) && n > 0 ? n : undefined;
          };

          const res = await this.emit({
            id: iid,
            v: last,
            ts: tsEpoch,
            open: numOrUndef(f[2]),
            high: numOrUndef(f[3]),
            low: numOrUndef(f[4]),
            bid: numOrUndef(f[6]),
            ask: numOrUndef(f[7]),
            prev: numOrUndef(f[10]),
            cad: 'rt',
            note: `Sina SHFE ${m[1].replace('nf_', '')}`,
          });
          if (res.ok) updated++;
        }

        updated += await this.fetchWarrants(first).catch(() => 0);
        first = false;
        this.ok(`${updated} SHFE series updated`);
      } catch (e) {
        this.err(e instanceof Error ? e.message : String(e));
      }
      await sleep(every * 1000);
    }
  }
}

// ============================================================================ US Treasury Daily Yield Curve (UST10, keyless)
export class TreasuryAdapter extends Adapter {
  name = 'treasury';
  src = 'TREASURY';

  async run(): Promise<void> {
    const every = Math.max(900, Number(this.cfg.interval_seconds ?? 3600));
    let first = true;

    while (!this.stopFlag) {
      try {
        const yr = new Date().getUTCFullYear();
        const url = `https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rates.csv/${yr}/all?type=daily_treasury_yield_curve&field_tdr_date_value=${yr}&page&_format=csv`;
        const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20000) });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const csv = await r.text();
        const rows = parseCsvRows(csv);
        if (rows.length < 2) throw new Error('empty Treasury CSV');
        const head = rows[0].map((h) => h.trim());
        const dIdx = head.indexOf('Date');
        const y10Idx = head.indexOf('10 Yr');
        if (dIdx < 0 || y10Idx < 0) throw new Error('unexpected Treasury CSV columns');

        const pts: Array<[string, number]> = [];
        for (const row of rows.slice(1)) {
          const dm = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec((row[dIdx] || '').trim());
          const val = Number((row[y10Idx] || '').trim());
          if (dm && Number.isFinite(val)) {
            pts.push([`${dm[3]}-${dm[1]}-${dm[2]}`, val]);
          }
        }
        pts.sort((a, b) => a[0].localeCompare(b[0]));
        if (pts.length === 0) throw new Error('no 10Y points parsed');

        if (first) {
          await this.hub.publishHistory('UST10', 'TREASURY', pts);
          first = false;
        }
        const [d, v] = pts[pts.length - 1];
        await this.emit({
          id: 'UST10',
          v,
          ts: d,
          cad: 'd',
          note: 'US Dept. of Treasury Daily Yield Curve (10 Yr)',
        });
        this.ok(`${pts.length} rows · last ${d} (${v}%)`);
      } catch (e) {
        this.err(e instanceof Error ? e.message : String(e));
      }
      await sleep(every * 1000);
    }
  }
}

// ============================================================================ Effective Fed Funds Rate (NY Fed EFFR → FRED DFF fallback, keyless)
// Ported from the Worker (sites/gateway.ts pullFedRate) so the Node gateway also feeds US_FFR (Insight Engine: carry & finance cost).
export class FedRateAdapter extends Adapter {
  name = 'fedrate';
  src = 'NYFED';

  static parseNyFed(j: { refRates?: Array<{ effectiveDate?: string; percentRate?: number }> }): Array<[string, number]> {
    const pts: Array<[string, number]> = [];
    for (const r of j.refRates || []) {
      if (r.effectiveDate && typeof r.percentRate === 'number' && Number.isFinite(r.percentRate)) pts.push([r.effectiveDate.slice(0, 10), r.percentRate]);
    }
    return pts.sort((a, b) => a[0].localeCompare(b[0]));
  }

  static parseFred(csv: string): Array<[string, number]> {
    const pts: Array<[string, number]> = [];
    for (const line of csv.replace(/^\uFEFF/, '').split(/\r?\n/).slice(1)) {
      const [d, v] = line.split(',');
      const n = Number((v || '').trim());
      if (/^\d{4}-\d{2}-\d{2}$/.test((d || '').trim()) && Number.isFinite(n)) pts.push([(d || '').trim(), n]);
    }
    return pts.sort((a, b) => a[0].localeCompare(b[0]));
  }

  async run(): Promise<void> {
    const every = Math.max(3600, Number(this.cfg.interval_seconds ?? 21600));
    const n = Math.max(30, Number(this.cfg.history_days ?? 400));
    while (!this.stopFlag) {
      try {
        let pts: Array<[string, number]> = [];
        let src = 'NYFED';
        try {
          const r = await fetch(`https://markets.newyorkfed.org/api/rates/unsecured/effr/last/${Math.min(n, 1000)}.json`, { headers: UA, signal: AbortSignal.timeout(20000) });
          if (!r.ok) throw new Error(`NY Fed HTTP ${r.status}`);
          pts = FedRateAdapter.parseNyFed(await r.json());
          if (!pts.length) throw new Error('no EFFR rows');
        } catch (e) {
          src = 'FRED';
          const start = new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
          const r = await fetch(`https://fred.stlouisfed.org/graph/fredgraph.csv?id=DFF&cosd=${start}`, { headers: UA, signal: AbortSignal.timeout(20000) });
          if (!r.ok) throw new Error(`${e instanceof Error ? e.message : String(e)}; FRED HTTP ${r.status}`);
          pts = FedRateAdapter.parseFred(await r.text());
          if (!pts.length) throw new Error('no EFFR/DFF rows');
        }
        await this.hub.publishHistory('US_FFR', src, pts);
        const [d, v] = pts[pts.length - 1];
        await this.emit({ id: 'US_FFR', v, ts: d, cad: 'd', src, note: src === 'NYFED' ? 'NY Fed EFFR' : 'FRED DFF' });
        this.ok(`${src} ${v}% (${d}) · ${pts.length} rows`);
      } catch (e) {
        this.err(e instanceof Error ? e.message : String(e));
      }
      await sleep(every * 1000);
    }
  }
}

// ============================================================================ Baltic Dry Index (CNBC Quote Cache, keyless)
export class BdiAdapter extends Adapter {
  name = 'bdi';
  src = 'CNBC';

  async run(): Promise<void> {
    const every = Math.max(300, Number(this.cfg.interval_seconds ?? 1800));
    while (!this.stopFlag) {
      try {
        const url =
          'https://quote.cnbc.com/quote-html-webservice/restQuote/symbolType/symbol?symbols=.BADI&requestMethod=itv&noform=1&partnerId=2&fund=1&exthrs=1&output=json&events=1';
        const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(15000) });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const j = (await r.json()) as {
          FormattedQuoteResult?: {
            FormattedQuote?: Array<{
              last?: string;
              last_time?: string;
              open?: string;
              high?: string;
              low?: string;
              previous_day_closing?: string;
            }>;
          };
        };
        const q = j.FormattedQuoteResult?.FormattedQuote?.[0];
        const parseNum = (s?: string) => {
          if (!s) return undefined;
          const n = Number(s.replace(/,/g, ''));
          return Number.isFinite(n) ? n : undefined;
        };
        const last = parseNum(q?.last);
        if (last === undefined) throw new Error('missing .BADI last price');
        const ts = q?.last_time && /^\d{4}-\d{2}-\d{2}/.test(q.last_time) ? q.last_time.slice(0, 10) : utcnow();
        await this.emit({
          id: 'BDI',
          v: last,
          ts,
          open: parseNum(q?.open),
          high: parseNum(q?.high),
          low: parseNum(q?.low),
          prev: parseNum(q?.previous_day_closing),
          cad: 'd',
          note: 'Baltic Exchange Dry Index (CNBC .BADI)',
        });
        this.ok(`BDI ${last} · ${ts}`);
      } catch (e) {
        this.err(e instanceof Error ? e.message : String(e));
      }
      await sleep(every * 1000);
    }
  }
}

// ============================================================================ TGJU Iranian FX Rates (IRR_FREE & IRR_CEX, keyless)
export class TgjuAdapter extends Adapter {
  name = 'tgju';
  src = 'TGJU';

  private async fetchHistory(slug: string, scale: number): Promise<Array<[string, number]>> {
    const url = `https://api.tgju.org/v1/market/indicator/summary-table-data/${encodeURIComponent(slug)}?lang=fa&length=120`;
    const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(15000) });
    if (!r.ok) return [];
    const j = (await r.json()) as { data?: string[][] };
    const pts: Array<[string, number]> = [];
    for (const row of j.data || []) {
      const rawClose = row[3] ?? row[0];
      const rawDate = row[6] || '';
      const v = Number(String(rawClose || '').replace(/,/g, '')) * scale;
      const d = rawDate.replace(/\//g, '-').slice(0, 10);
      if (/^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(v) && v > 0) {
        pts.push([d, Math.round(v)]);
      }
    }
    return pts.sort((a, b) => a[0].localeCompare(b[0]));
  }

  async run(): Promise<void> {
    const mapping = (this.cfg.map as Record<string, string>) || {
      price_dollar_rl: 'IRR_FREE',
      ice_transfer_usd_sell: 'IRR_CEX',
    };
    const scale = Number(this.cfg.scale ?? 0.1);
    const every = Math.max(120, Number(this.cfg.interval_seconds ?? 600));
    let first = true;

    while (!this.stopFlag) {
      try {
        if (first) {
          for (const [slug, iid] of Object.entries(mapping)) {
            const pts = await this.fetchHistory(slug, scale).catch(() => []);
            if (pts.length > 0) {
              await this.hub.publishHistory(iid, 'TGJU', pts);
            }
          }
          first = false;
        }
        const r = await fetch('https://call1.tgju.org/ajax.json', {
          headers: UA,
          signal: AbortSignal.timeout(15000),
        });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const j = (await r.json()) as {
          current?: Record<string, { p?: string | number; ts?: string }>;
        };
        const cur = j.current || {};
        let n = 0;
        for (const [slug, iid] of Object.entries(mapping)) {
          const entry = cur[slug];
          if (!entry || entry.p === undefined) continue;
          const v = Number(String(entry.p).replace(/,/g, '')) * scale;
          if (!Number.isFinite(v) || v <= 0) continue;
          let tsVal: string | number = utcnow();
          if (entry.ts && /^\d{4}-\d{2}-\d{2}/.test(entry.ts)) {
            const dPart = entry.ts.slice(0, 10);
            const tPart = entry.ts.slice(11, 19);
            if (/^\d{2}:\d{2}:\d{2}$/.test(tPart) && tPart !== '00:00:00') {
              const ms = Date.parse(`${dPart}T${tPart}+03:30`);
              tsVal = Number.isFinite(ms) ? Math.min(ms / 1000, utcnow()) : dPart;
            } else {
              tsVal = dPart;
            }
          }
          const res = await this.emit({
            id: iid,
            v: Math.round(v),
            ts: tsVal,
            cad: 'd',
            note: `TGJU ${slug}`,
          });
          if (res.ok) n++;
        }
        this.ok(`${n} rates (IRT)`);
      } catch (e) {
        this.err(e instanceof Error ? e.message : String(e));
      }
      await sleep(every * 1000);
    }
  }
}

// ============================================================================ Generic HTTP/JSON
export function jsonPath(o: unknown, pathExpr: string): unknown {
  let cur: unknown = o;
  for (const k of pathExpr.split('.')) {
    if (cur === null || cur === undefined) return undefined;
    if (Array.isArray(cur) && /^-?\d+$/.test(k)) {
      const idx = Number(k);
      cur = cur[idx < 0 ? cur.length + idx : idx];
    } else if (typeof cur === 'object') {
      cur = (cur as Record<string, unknown>)[k];
    } else {
      return undefined;
    }
  }
  return cur;
}

interface HttpEndpoint {
  name: string;
  url: string;
  interval_seconds?: number;
  headers?: Record<string, string>;
  map?: Array<{ id: string; path: string; ts_path?: string; scale?: number; cad?: string }>;
}

export class HttpJsonAdapter extends Adapter {
  name = 'http';
  src = 'HTTP';

  async run(): Promise<void> {
    const eps = (this.cfg.endpoints as HttpEndpoint[]) || [];
    if (eps.length === 0) {
      this.state = 'off';
      this.msg = 'no endpoints';
      return;
    }
    const nxt: Record<string, number> = {};
    for (const e of eps) nxt[e.name] = 0;

    while (!this.stopFlag) {
      const now = utcnow();
      for (const e of eps) {
        if (now < nxt[e.name]) continue;
        nxt[e.name] = now + Math.max(30, Number(e.interval_seconds ?? 300));
        try {
          let url = e.url;
          for (const [k, v] of Object.entries(process.env)) {
            if (k.startsWith('ALX_') && v) {
              url = url.replaceAll(`{${k.slice(4).toLowerCase()}}`, encodeURIComponent(v));
            }
          }
          const r = await fetch(url, {
            headers: { ...UA, ...(e.headers || {}) },
            signal: AbortSignal.timeout(20000),
          });
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          const j = await r.json();
          let n = 0;
          for (const m of e.map || []) {
            const v = jsonPath(j, m.path);
            if (v !== undefined && v !== null) {
              const ts = m.ts_path ? jsonPath(j, m.ts_path) : utcnow();
              await this.emit({
                id: m.id,
                v: Number(v) * Number(m.scale ?? 1),
                ts,
                src: 'HTTP:' + e.name,
                cad: m.cad || 'd',
              });
              n++;
            }
          }
          this.ok(`${e.name}: ${n} values`);
        } catch (ex) {
          this.err(`${e.name}: ${ex instanceof Error ? ex.message : String(ex)}`);
        }
      }
      await sleep(5000);
    }
  }
}

// ============================================================================ CSV drop folder
function parseCsvRows(raw: string): string[][] {
  const clean = raw.replace(/^\uFEFF/, '');
  const lines = clean.split(/\r?\n/).filter((l) => l.trim().length > 0);
  return lines.map((line) => {
    const out: string[] = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        out.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur);
    return out;
  });
}

export class CsvDropAdapter extends Adapter {
  name = 'csv';
  src = 'CSV';

  async run(): Promise<void> {
    const folder = String(this.cfg.folder || 'drop');
    fs.mkdirSync(folder, { recursive: true });
    const seen = new Map<string, number>();
    const scanSec = Math.max(1, Number(this.cfg.scan_seconds ?? 10));

    while (!this.stopFlag) {
      try {
        const entries = fs.readdirSync(folder).sort();
        for (const file of entries) {
          if (!file.toLowerCase().endsWith('.csv')) continue;
          const full = path.join(folder, file);
          const stat = fs.statSync(full);
          if (!stat.isFile()) continue;
          if (seen.get(full) === stat.mtimeMs) continue;
          seen.set(full, stat.mtimeMs);
          const raw = fs.readFileSync(full, 'utf-8');
          const rows = parseCsvRows(raw);
          const n = await this.ingest(rows, file);
          this.ok(`${file}: ${n} values`);
        }
        if (this.state === 'idle') {
          this.ok(`watching ${path.resolve(folder)}`);
        }
      } catch (e) {
        this.err(e instanceof Error ? e.message : String(e));
      }
      await sleep(scanSec * 1000);
    }
  }

  private async ingest(rows: string[][], name: string): Promise<number> {
    if (rows.length === 0) return 0;
    const head = rows[0].map((h) => h.trim());
    let n = 0;
    if (head[0] === 'id' && head[1] === 'value') {
      for (const r of rows.slice(1)) {
        const d: Record<string, string> = {};
        head.forEach((h, idx) => {
          d[h] = r[idx] ?? '';
        });
        if (await this.q(d.id, d.value, d.ts || utcnow(), d.note || name)) {
          n++;
        }
      }
      return n;
    }
    if (head[0] !== 'date') {
      throw new Error(`${name}: first column must be 'date' or header must be id,value,ts,note`);
    }
    const ids = head.slice(1).filter((i) => i in this.hub.instruments);
    for (const iid of ids) {
      const j = head.indexOf(iid);
      const pts: Array<[string, string]> = [];
      for (const r of rows.slice(1)) {
        if (r.length > j && r[j] !== '' && r[j] !== undefined && /^\d{4}-\d{2}-\d{2}/.test(r[0])) {
          pts.push([r[0].slice(0, 10), r[j]]);
        }
      }
      if (pts.length > 0) {
        await this.hub.publishHistory(iid, 'CSV', pts);
        await this.q(iid, pts[pts.length - 1][1], pts[pts.length - 1][0], name);
        n += pts.length;
      }
    }
    return n;
  }

  private async q(iid: string | undefined, v: string | undefined, ts: string | number, note: string): Promise<boolean> {
    if (!iid || v === undefined || v === '') return false;
    const fv = Number(v);
    if (!Number.isFinite(fv)) return false;
    const res = await this.emit({ id: iid, v: fv, ts, cad: 'd', note, force: true });
    return Boolean(res.ok);
  }
}

// ============================================================================ RSS / Atom news
interface RssFeedConfig {
  name?: string;
  url: string;
}

function xmlTag(block: string, tag: string): string {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i');
  const m = re.exec(block);
  return m ? decodeHtml(m[1]).replace(/<[^>]+>/g, '').trim() : '';
}

const RSS_HEADERS = {
  'User-Agent': UA['User-Agent'],
  Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*',
};

// Fetch one feed and parse it. Network errors and 5xx/429 responses are retried (3 tries); other 4xx are not.
export async function fetchRssFeed(feed: RssFeedConfig, include: string[]): Promise<NewsInput[]> {
  let lastErr: unknown = new Error('feed fetch failed');
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      if (attempt > 0) await sleep(1000 * 2 ** (attempt - 1));
      const r = await fetch(feed.url, { headers: RSS_HEADERS, signal: AbortSignal.timeout(20000) });
      if (!r.ok) {
        const e = new Error(`HTTP ${r.status}`) as Error & { noRetry?: boolean };
        if (r.status >= 400 && r.status < 500 && r.status !== 429) e.noRetry = true;
        throw e;
      }
      let items = RssAdapter.parse(await r.text(), feed.name || 'rss');
      if (include.length > 0) {
        items = items.filter((n) =>
          include.some((k) => `${n.title || ''} ${n.summary || ''}`.toLowerCase().includes(k)),
        );
      }
      return items;
    } catch (e) {
      lastErr = e;
      if ((e as { noRetry?: boolean }).noRetry) break;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}

export class RssAdapter extends Adapter {
  name = 'rss';
  src = 'RSS';

  static parse(text: string, src: string): NewsInput[] {
    const out: NewsInput[] = [];
    const itemRe = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
    let m: RegExpExecArray | null;
    while ((m = itemRe.exec(text)) !== null) {
      const block = m[1];
      const pub = xmlTag(block, 'pubDate');
      const parsed = pub ? Date.parse(pub) : NaN;
      const t = Number.isFinite(parsed) ? new Date(parsed).toISOString() : new Date().toISOString();
      const title = xmlTag(block, 'title');
      if (!title) continue;
      out.push({
        t,
        title,
        url: xmlTag(block, 'link'),
        src: xmlTag(block, 'source') || src,
        summary: xmlTag(block, 'description').slice(0, 400),
      });
    }
    const entryRe = /<entry\b[^>]*>([\s\S]*?)<\/entry>/gi;
    while ((m = entryRe.exec(text)) !== null) {
      const block = m[1];
      const linkMatch = /<link\b[^>]*\bhref=["']([^"']+)["'][^>]*\/?>/i.exec(block);
      const title = xmlTag(block, 'title');
      if (!title) continue;
      out.push({
        t: xmlTag(block, 'updated') || new Date().toISOString(),
        title,
        url: linkMatch ? decodeHtml(linkMatch[1]) : xmlTag(block, 'link'),
        src,
        summary: xmlTag(block, 'summary').slice(0, 400),
      });
    }
    return out;
  }

  async run(): Promise<void> {
    const feeds = (this.cfg.feeds as RssFeedConfig[]) || [];
    const include = ((this.cfg.include_keywords as string[]) || []).map((k) => k.toLowerCase());
    const every = Math.max(300, Number(this.cfg.interval_seconds ?? 600));

    while (!this.stopFlag) {
      let total = 0;
      const failed: string[] = [];
      for (const f of feeds) {
        try {
          const items = await fetchRssFeed(f, include);
          await this.hub.publishNews(items);
          total += items.length;
        } catch (e) {
          const label = f.name || f.url;
          failed.push(label);
          this.hub.note('warn', `rss ${label}: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
      this.count += total;
      const okFeeds = feeds.length - failed.length;
      if (feeds.length > 0 && okFeeds === 0) {
        this.err(`all ${feeds.length} feeds failed: ${failed.join(', ')}`);
      } else {
        this.ok(
          `${okFeeds}/${feeds.length} feeds · ${total} items scanned` +
            (failed.length ? ` · retry failed in 60s: ${failed.join(', ')}` : ''),
        );
      }
      // Retry failed feeds soon instead of waiting the full interval.
      await sleep((failed.length ? Math.min(every, 60) : every) * 1000);
    }
  }
}

// ============================================================================ Simulator (testing only)
export class SimulatorAdapter extends Adapter {
  name = 'simulator';
  src = 'SIM';

  async run(): Promise<void> {
    const base: Record<string, number> = {
      ...((this.cfg.base as Record<string, number>) || {
        LME_3M: 2810,
        LME_CASH: 2910,
        SHFE_AL: 21100,
        USDCNY: 7.07,
        DXY: 98.5,
      }),
    };
    this.ok('random walk — NOT market data');
    const intervalMs = Math.max(100, Number(this.cfg.interval_seconds ?? 1) * 1000);
    while (!this.stopFlag) {
      for (const iid of Object.keys(base)) {
        base[iid] *= 1 + (Math.random() * 0.0016 - 0.0008);
        await this.emit({
          id: iid,
          v: Number(base[iid].toFixed(4)),
          ts: utcnow(),
          cad: 'rt',
        });
      }
      await sleep(intervalMs);
    }
  }
}

// ============================================================================ MetalCharts API (LME Aluminium & Base Metals, Bearer token)
interface MetalChartsQuote {
  symbol?: string;
  price?: number;
  change24h?: number;
  changePercent24h?: number;
  high24h?: number;
  low24h?: number;
  open24h?: number;
  bid?: number;
  ask?: number;
  exchange?: string;
  marketType?: string;
  currency?: string;
  unit?: string;
  stale?: boolean;
  timestamp?: string;
}

export interface MetalChartsTickPoint {
  ts: string;
  tsMs: number;
  price: number;
  bid?: number;
  ask?: number;
}

export interface MetalChartsLatest {
  symbol: string;
  price: number;
  change24h?: number;
  changePercent24h?: number;
  high24h?: number;
  low24h?: number;
  open24h?: number;
  bid?: number;
  ask?: number;
  exchange: string;
  currency: string;
  unit: string;
  stale: boolean;
  timestamp: string;
  fetchedAt: string;
  rateLimitRemaining?: string;
}

export class MetalChartsAdapter extends Adapter {
  name = 'metalcharts';
  src = 'METALCHARTS';
  private ticks: MetalChartsTickPoint[] = [];
  private latestQuote: MetalChartsLatest | null = null;
  private lastFetchMs = 0;
  private inFlight: Promise<void> | null = null;

  private getApiKey(): string {
    return this.secret('api_key', 'ALX_METALCHARTS_KEY').trim();
  }

  private recordPoint(pt: MetalChartsTickPoint): void {
    const prev = this.ticks[this.ticks.length - 1];
    if (!prev || pt.tsMs > prev.tsMs || pt.price !== prev.price || pt.bid !== prev.bid || pt.ask !== prev.ask) {
      this.ticks.push(pt);
    }
    const cutoffMs = Date.now() - 7 * 86400_000;
    while (this.ticks.length > 1 && this.ticks[0].tsMs < cutoffMs) {
      this.ticks.shift();
    }
    if (this.ticks.length > 2000) {
      this.ticks.splice(0, this.ticks.length - 2000);
    }
  }

  async fetchPrices(): Promise<void> {
    if (this.inFlight) return this.inFlight;
    const key = this.getApiKey();
    if (!key) {
      this.state = 'off';
      this.msg = 'api_key missing (config or ALX_METALCHARTS_KEY)';
      return;
    }

    const url = String(this.cfg.url || 'https://api.metalcharts.org/v1/prices');
    const mapping = (this.cfg.map as Record<string, string>) || { ALI: 'LME_3M' };

    this.inFlight = (async () => {
      try {
        const r = await fetch(url, {
          headers: { ...UA, Authorization: `Bearer ${key}` },
          signal: AbortSignal.timeout(15000),
        });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const j = (await r.json()) as {
          success?: boolean;
          data?: Record<string, MetalChartsQuote>;
          timestamp?: string;
        };
        const data = j.data || {};
        const rem = r.headers.get('x-ratelimit-month-remaining') || undefined;
        let n = 0;
        let lastSummary = '';
        this.lastFetchMs = Date.now();

        for (const [sym, iid] of Object.entries(mapping)) {
          const q = data[sym];
          if (!q || typeof q.price !== 'number' || !Number.isFinite(q.price)) continue;
          const prev =
            typeof q.change24h === 'number' && Number.isFinite(q.change24h)
              ? Number((q.price - q.change24h).toFixed(4))
              : undefined;
          const quoteTs = q.timestamp || j.timestamp || new Date().toISOString();
          const tsMs = Date.parse(quoteTs) || Date.now();

          if (sym === 'ALI' || iid === 'LME_3M') {
            const priceVal = Number(q.price.toFixed(4));
            const bidVal = typeof q.bid === 'number' ? Number(q.bid.toFixed(4)) : undefined;
            const askVal = typeof q.ask === 'number' ? Number(q.ask.toFixed(4)) : undefined;
            this.latestQuote = {
              symbol: q.symbol || sym,
              price: priceVal,
              change24h: typeof q.change24h === 'number' ? Number(q.change24h.toFixed(4)) : undefined,
              changePercent24h:
                typeof q.changePercent24h === 'number' ? Number(q.changePercent24h.toFixed(4)) : undefined,
              high24h: typeof q.high24h === 'number' ? Number(q.high24h.toFixed(4)) : undefined,
              low24h: typeof q.low24h === 'number' ? Number(q.low24h.toFixed(4)) : undefined,
              open24h: typeof q.open24h === 'number' ? Number(q.open24h.toFixed(4)) : prev,
              bid: bidVal,
              ask: askVal,
              exchange: q.exchange || 'LME',
              currency: q.currency || 'USD',
              unit: q.unit || 'mt',
              stale: Boolean(q.stale),
              timestamp: quoteTs,
              fetchedAt: new Date().toISOString(),
              rateLimitRemaining: rem,
            };
            this.recordPoint({
              ts: quoteTs,
              tsMs,
              price: priceVal,
              bid: bidVal,
              ask: askVal,
            });
          }

          const res = await this.emit({
            id: iid,
            v: Number(q.price.toFixed(4)),
            ts: quoteTs,
            bid: typeof q.bid === 'number' ? Number(q.bid.toFixed(4)) : undefined,
            ask: typeof q.ask === 'number' ? Number(q.ask.toFixed(4)) : undefined,
            high: typeof q.high24h === 'number' ? Number(q.high24h.toFixed(4)) : undefined,
            low: typeof q.low24h === 'number' ? Number(q.low24h.toFixed(4)) : undefined,
            open: typeof q.open24h === 'number' ? Number(q.open24h.toFixed(4)) : prev,
            prev,
            cad: 'rt',
            note: `MetalCharts (${sym} · ${q.exchange || 'LME'} ${q.unit || 'mt'})`,
          });
          if (res.ok) {
            n++;
            lastSummary = `${sym}→${iid} ${q.price.toFixed(2)}`;
          }
        }
        this.ok(`${lastSummary || `${n} quotes`}${rem ? ` · ${rem} left/mo` : ''}`);
      } catch (e) {
        this.err(e instanceof Error ? e.message : String(e));
      } finally {
        this.inFlight = null;
      }
    })();

    return this.inFlight;
  }

  async getAluminiumData(refresh = false): Promise<{
    configured: boolean;
    state: string;
    msg: string;
    latest: MetalChartsLatest | null;
    ticks: MetalChartsTickPoint[];
  }> {
    const configured = Boolean(this.getApiKey());
    const ageMs = Date.now() - this.lastFetchMs;
    if (configured && ((!this.latestQuote && ageMs > 5000) || (refresh && ageMs > 15000))) {
      await this.fetchPrices();
    }
    return {
      configured,
      state: this.state,
      msg: this.msg,
      latest: this.latestQuote,
      ticks: [...this.ticks],
    };
  }

  async run(): Promise<void> {
    if (!this.getApiKey()) {
      this.state = 'off';
      this.msg = 'api_key missing (config or ALX_METALCHARTS_KEY)';
      return;
    }
    const every = Math.max(60, Number(this.cfg.interval_seconds ?? 360));
    while (!this.stopFlag) {
      await this.fetchPrices();
      await sleep(every * 1000);
    }
  }
}

export interface ExchangeRateSnapshot {
  baseCode: string;
  timeLastUpdateUtc: string;
  timeNextUpdateUtc: string;
  fetchedAt: string;
  rates: Record<string, number>;
}

// ============================================================================ ExchangeRate-API Open Access (keyless global secondary FX rates: USD/IRR, CNY, EUR, AED)
export class ExchangeRateApiAdapter extends Adapter {
  name = 'exchangerate';
  src = 'EXCHANGERATE_API';
  private snapshot: ExchangeRateSnapshot | null = null;
  private lastFetchMs = 0;
  private inFlight: Promise<ExchangeRateSnapshot | null> | null = null;

  async fetchLatest(): Promise<ExchangeRateSnapshot | null> {
    if (this.inFlight) return this.inFlight;
    this.inFlight = (async () => {
      try {
        const url = String(this.cfg.url || 'https://open.er-api.com/v6/latest/USD');
        const r = await fetch(url, {
          headers: UA,
          signal: AbortSignal.timeout(15000),
        });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const j = (await r.json()) as {
          result?: string;
          base_code?: string;
          time_last_update_utc?: string;
          time_next_update_utc?: string;
          rates?: Record<string, number>;
        };
        if (j.result !== 'success' || !j.rates) {
          throw new Error('unexpected ExchangeRate-API response');
        }
        const snap: ExchangeRateSnapshot = {
          baseCode: j.base_code || 'USD',
          timeLastUpdateUtc: j.time_last_update_utc || new Date().toUTCString(),
          timeNextUpdateUtc: j.time_next_update_utc || '',
          fetchedAt: new Date().toISOString(),
          rates: j.rates,
        };
        this.snapshot = snap;
        this.lastFetchMs = Date.now();
        const irr = snap.rates.IRR;
        const cny = snap.rates.CNY;
        this.ok(
          `USD/IRR ${typeof irr === 'number' ? Math.round(irr).toLocaleString('en-US') : '—'} · CNY ${typeof cny === 'number' ? cny.toFixed(4) : '—'}`,
        );
        return snap;
      } catch (e) {
        this.err(e instanceof Error ? e.message : String(e));
        return this.snapshot;
      } finally {
        this.inFlight = null;
      }
    })();
    return this.inFlight;
  }

  async getRates(refresh = false): Promise<{
    state: string;
    msg: string;
    data: ExchangeRateSnapshot | null;
  }> {
    const ageMs = Date.now() - this.lastFetchMs;
    if (!this.snapshot || (refresh && ageMs > 15_000) || ageMs > 300_000) {
      await this.fetchLatest();
    }
    return {
      state: this.state,
      msg: this.msg,
      data: this.snapshot,
    };
  }

  async run(): Promise<void> {
    const every = Math.max(300, Number(this.cfg.interval_seconds ?? 1800));
    while (!this.stopFlag) {
      await this.fetchLatest();
      await sleep(every * 1000);
    }
  }
}

export interface FinancialNewsMeta {
  newsApiConfigured: boolean;
  providers: string[];
  lastFetchAt: string | null;
  fetchedCount: number;
}

function sanitizeHttpUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

// ============================================================================ Financial News Adapter (NewsAPI.org optional + keyless Yahoo Finance News Search)
export class FinancialNewsAdapter extends Adapter {
  name = 'financialnews';
  src = 'FIN_NEWS';
  private lastFetchMs = 0;
  private lastFetchAt: string | null = null;
  private fetchedCount = 0;
  private activeProviders: string[] = [];
  private inFlight: Promise<FinancialNewsMeta> | null = null;
  private rssFeeds: RssFeedConfig[] = [];
  private rssInclude: string[] = [];

  constructor(hub: Hub, cfg: Record<string, unknown> = {}) {
    super(hub, cfg);
    if (Array.isArray(cfg.feeds)) this.rssFeeds = cfg.feeds as RssFeedConfig[];
    if (Array.isArray(cfg.include_keywords)) this.rssInclude = (cfg.include_keywords as string[]).map((k) => k.toLowerCase());
  }

  private getNewsApiKey(): string {
    return this.secret('api_key', 'ALX_NEWSAPI_KEY');
  }

  private async fetchNewsApi(apiKey: string): Promise<Array<{ title: string; url: string; src: string; ts: number | string; summary: string }>> {
    const u = new URL('https://newsapi.org/v2/everything');
    u.searchParams.set('q', 'aluminium OR aluminum OR "LME" OR alumina OR bauxite');
    u.searchParams.set('language', 'en');
    u.searchParams.set('sortBy', 'publishedAt');
    u.searchParams.set('pageSize', '25');

    const r = await fetch(u.toString(), {
      headers: { ...UA, 'X-Api-Key': apiKey },
      signal: AbortSignal.timeout(12000),
    });
    if (!r.ok) throw new Error(`NewsAPI HTTP ${r.status}`);
    const j = (await r.json()) as {
      status?: string;
      articles?: Array<{
        title?: string;
        url?: string;
        publishedAt?: string;
        description?: string;
        source?: { name?: string };
      }>;
    };
    if (j.status !== 'ok' || !Array.isArray(j.articles)) return [];
    const out: Array<{ title: string; url: string; src: string; ts: number | string; summary: string }> = [];
    for (const a of j.articles) {
      const title = String(a.title || '').trim();
      const url = sanitizeHttpUrl(a.url);
      if (!title || title === '[Removed]' || !url) continue;
      out.push({
        title,
        url,
        src: `NewsAPI · ${String(a.source?.name || 'Wire').slice(0, 40)}`,
        ts: a.publishedAt || new Date().toISOString(),
        summary: String(a.description || title).slice(0, 320),
      });
    }
    return out;
  }

  private async fetchYahooFinanceNews(): Promise<Array<{ title: string; url: string; src: string; ts: number | string; summary: string }>> {
    const queries = ['Alcoa', 'AA', 'CENX', 'metals'];
    const dedup = new Map<string, { title: string; url: string; src: string; ts: number | string; summary: string }>();
    const results = await Promise.allSettled(
      queries.map(async (q) => {
        const u = new URL('https://query1.finance.yahoo.com/v1/finance/search');
        u.searchParams.set('q', q);
        u.searchParams.set('quotesCount', '0');
        u.searchParams.set('newsCount', '8');
        const r = await fetch(u.toString(), {
          headers: UA,
          signal: AbortSignal.timeout(10000),
        });
        if (!r.ok) return [];
        const j = (await r.json()) as {
          news?: Array<{
            title?: string;
            link?: string;
            publisher?: string;
            providerPublishTime?: number;
          }>;
        };
        return j.news || [];
      }),
    );
    for (const res of results) {
      if (res.status !== 'fulfilled') continue;
      for (const item of res.value) {
        const title = String(item.title || '').trim();
        const url = sanitizeHttpUrl(item.link);
        if (!title || !url || dedup.has(url)) continue;
        const ts =
          typeof item.providerPublishTime === 'number' && Number.isFinite(item.providerPublishTime)
            ? item.providerPublishTime
            : utcnow();
        dedup.set(url, {
          title,
          url,
          src: `Yahoo · ${String(item.publisher || 'Finance').slice(0, 36)}`,
          ts,
          summary: title.slice(0, 300),
        });
      }
    }
    return Array.from(dedup.values());
  }

  async pullNow(force = false): Promise<FinancialNewsMeta> {
    const newsApiKey = this.getNewsApiKey();
    const ageMs = Date.now() - this.lastFetchMs;
    if (!force && this.lastFetchMs > 0 && ageMs < 120_000) {
      return {
        newsApiConfigured: Boolean(newsApiKey),
        providers: this.activeProviders.length ? [...this.activeProviders] : ['RSS'],
        lastFetchAt: this.lastFetchAt,
        fetchedCount: this.fetchedCount,
      };
    }
    if (this.inFlight) return this.inFlight;
    this.inFlight = (async () => {
      const providers: string[] = [];
      const collected: Array<{ title: string; url: string; src: string; ts: number | string; summary: string }> = [];
      try {
        if (newsApiKey) {
          try {
            const naItems = await this.fetchNewsApi(newsApiKey);
            if (naItems.length > 0) {
              collected.push(...naItems);
              providers.push('NewsAPI.org');
            }
          } catch (e) {
            this.err(`NewsAPI fallback: ${e instanceof Error ? e.message : String(e)}`);
          }
        }
        const [yfItems, rssResults] = await Promise.all([
          this.fetchYahooFinanceNews().catch(() => []),
          Promise.allSettled(this.rssFeeds.map((f) => fetchRssFeed(f, this.rssInclude))),
        ]);
        if (yfItems.length > 0) {
          collected.push(...yfItems);
          providers.push('Yahoo Finance News');
        }
        let rssCount = 0;
        rssResults.forEach((res, i) => {
          if (res.status === 'fulfilled') {
            for (const n of res.value) {
              collected.push({ title: n.title || '', url: n.url || '', src: n.src || 'RSS', ts: typeof n.t === 'string' || typeof n.t === 'number' ? n.t : new Date().toISOString(), summary: n.summary || '' });
            }
            rssCount += res.value.length;
          } else {
            const label = this.rssFeeds[i]?.name || this.rssFeeds[i]?.url || 'rss';
            this.hub.note('warn', `rss ${label}: ${res.reason instanceof Error ? res.reason.message : String(res.reason)}`);
          }
        });
        if (rssCount > 0) providers.push('Google News / Mining.com RSS');

        if (collected.length > 0) {
          await this.hub.publishNews(collected);
        }
        this.lastFetchMs = Date.now();
        this.lastFetchAt = new Date().toISOString();
        this.fetchedCount = collected.length;
        this.activeProviders = providers;
        this.ok(`${collected.length} items · ${providers.join(' + ')}`);
      } catch (e) {
        this.err(e instanceof Error ? e.message : String(e));
      } finally {
        this.inFlight = null;
      }
      return {
        newsApiConfigured: Boolean(newsApiKey),
        providers: this.activeProviders.length ? [...this.activeProviders] : ['RSS'],
        lastFetchAt: this.lastFetchAt,
        fetchedCount: this.fetchedCount,
      };
    })();
    return this.inFlight;
  }

  async run(): Promise<void> {
    const every = Math.max(180, Number(this.cfg.interval_seconds ?? 300));
    while (!this.stopFlag) {
      await this.pullNow(true);
      await sleep(every * 1000);
    }
  }
}

export function buildAdapters(hub: Hub, cfg: GatewayConfig): Record<string, Adapter> {
  const acfg = cfg.adapters || {};
  return {
    bloomberg: new BloombergAdapter(hub, acfg.bloomberg),
    westmetall: new WestmetallAdapter(hub, acfg.westmetall),
    metalcharts: new MetalChartsAdapter(hub, acfg.metalcharts),
    shfe: new ShfePublicAdapter(hub, acfg.shfe),
    ecb: new FrankfurterAdapter(hub, acfg.ecb),
    treasury: new TreasuryAdapter(hub, acfg.treasury),
    bdi: new BdiAdapter(hub, acfg.bdi),
    fedrate: new FedRateAdapter(hub, acfg.fedrate || { enabled: true }),
    tgju: new TgjuAdapter(hub, acfg.tgju),
    exchangerate: new ExchangeRateApiAdapter(hub, acfg.exchangerate || { enabled: true }),
    financialnews: new FinancialNewsAdapter(hub, {
      ...(acfg.financialnews || { enabled: true }),
      enabled: acfg.financialnews?.enabled ?? true,
      feeds: acfg.rss?.feeds || [],
      include_keywords: acfg.rss?.include_keywords || [],
    }),
    navasan: new NavasanAdapter(hub, acfg.navasan),
    yahoo: new YahooAdapter(hub, acfg.yahoo),
    http: new HttpJsonAdapter(hub, acfg.http),
    csv: new CsvDropAdapter(hub, acfg.csv),
    rss: new RssAdapter(hub, acfg.rss),
    simulator: new SimulatorAdapter(hub, acfg.simulator),
  };
}
