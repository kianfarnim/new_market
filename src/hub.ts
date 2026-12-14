import type { WebSocket } from 'ws';

export const VERSION = '2.0.0';
export const DAY = 86400;

export const SRC_PRIORITY: Record<string, number> = {
  BBG: 1,
  GATEWAY: 2,
  WESTMETALL: 3,
  METALCHARTS: 3,
  SHFE: 3,
  ECB: 4,
  TREASURY: 4,
  TGJU: 4,
  CNBC: 4,
  NAVASAN: 4,
  CSV: 4,
  SINA: 3,
  NYFED: 4,
  FRED: 4,
  YAHOO: 5,
  HTTP: 5,
  EXCHANGERATE_API: 5,
  MANUAL: 6,
  SIM: 8,
};

export interface InstrumentConfig {
  id: string;
  unit?: string;
  freq?: string;
  jump?: number;
  bbg?: string;
  bbg_mode?: string;
  verified?: boolean;
  [key: string]: unknown;
}

export interface QuoteInput {
  id?: unknown;
  v?: unknown;
  ts?: unknown;
  src?: string;
  bid?: number;
  ask?: number;
  high?: number;
  low?: number;
  open?: number;
  prev?: number;
  cad?: string;
  note?: string;
  delayed?: boolean;
  force?: boolean;
  flags?: string[];
}

export interface QuoteItem {
  type: 'quote';
  id: string;
  v: number;
  ts: string;
  ts_epoch: number;
  src: string;
  bid?: number;
  ask?: number;
  high?: number;
  low?: number;
  open?: number;
  prev?: number;
  cad?: string;
  note?: string;
  delayed?: boolean;
  flags: string[];
}

export interface NewsInput {
  t?: unknown;
  t_epoch?: number;
  title?: string;
  src?: string;
  url?: string;
  summary?: string;
}

export interface NewsItem {
  t: string;
  title: string;
  src: string;
  url: string;
  summary: string;
}

export interface AdapterStatus {
  state: string;
  msg: string;
  count: number;
  last: string | null;
}

export interface AdapterLike {
  enabled: boolean;
  status(): AdapterStatus;
  stop(): void;
  run(): Promise<void>;
}

export interface AlertRule {
  id?: string;
  op?: string;
  x?: number | string;
  msg?: string;
}

export interface GatewayConfig {
  log_level?: string;
  server?: {
    host?: string;
    port?: number;
    token?: string;
    flush_ms?: number;
    cors_origins?: string[];
  };
  storage?: {
    sqlite?: string;
    tick_retention_days?: number;
  };
  quality?: {
    max_future_seconds?: number;
    default_jump_pct?: number;
  };
  adapters?: Record<string, Record<string, unknown>>;
  alerts?: {
    cooldown_minutes?: number;
    webhooks?: string[];
    telegram?: { bot_token?: string; chat_id?: string };
    rules?: AlertRule[];
  };
  instruments?: InstrumentConfig[];
  env?: Record<string, string>;
}

export function utcnow(): number {
  return Date.now() / 1000;
}

export function toEpoch(ts: unknown): number | null {
  if (ts === null || ts === undefined) return utcnow();
  if (typeof ts === 'number') {
    if (!Number.isFinite(ts)) return null;
    return ts > 1e12 ? ts / 1000 : ts;
  }
  const s = String(ts).trim();
  if (!s) return null;
  if (/^\d+(?:\.\d+)?$/.test(s)) {
    const n = Number(s);
    return n > 1e12 ? n / 1000 : n;
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const ms = Date.parse(`${s}T16:00:00Z`);
    if (!Number.isFinite(ms)) return null;
    return Math.min(ms / 1000, utcnow());
  }
  const ms = Date.parse(s);
  return Number.isFinite(ms) ? ms / 1000 : null;
}

export function iso(t: number): string {
  return new Date(t * 1000).toISOString();
}

export function dayKey(t: number): string {
  return new Date(t * 1000).toISOString().slice(0, 10);
}

export function srcBase(s: unknown): string {
  return String(s ?? '').split(':')[0].toUpperCase();
}

interface StoredTick {
  id: string;
  src: string;
  ts: number;
  v: number;
  bid?: number;
  ask?: number;
  flags: string[];
}

interface StoredNews extends NewsItem {
  t_epoch: number;
}

export class Store {
  private ticks: StoredTick[] = [];
  private dailyMap = new Map<string, Map<string, Map<string, number>>>();
  private newsMap = new Map<string, StoredNews>();
  /** optional persistence hook (src/storage/sqlite.ts); called for every daily value written */
  onDaily?: (iid: string, date: string, src: string, v: number) => void;

  tick(q: QuoteItem): void {
    this.ticks.push({
      id: q.id,
      src: q.src,
      ts: q.ts_epoch,
      v: q.v,
      bid: q.bid,
      ask: q.ask,
      flags: q.flags,
    });
    if (this.ticks.length > 50000) {
      this.ticks.splice(0, this.ticks.length - 50000);
    }
    this.daily(q.id, dayKey(q.ts_epoch), q.src, q.v);
  }

  daily(iid: string, date: string, src: string, v: number): void {
    let byDate = this.dailyMap.get(iid);
    if (!byDate) {
      byDate = new Map();
      this.dailyMap.set(iid, byDate);
    }
    let bySrc = byDate.get(date);
    if (!bySrc) {
      bySrc = new Map();
      byDate.set(date, bySrc);
    }
    bySrc.set(src, v);
    if (this.onDaily) this.onDaily(iid, date, src, v);
  }

  commit(): void {
    // In-memory store; kept for API parity
  }

  history(iid: string, days = 400): Array<[string, number, string]> {
    const byDate = this.dailyMap.get(iid);
    if (!byDate) return [];
    const cut = dayKey(utcnow() - days * DAY);
    const out: Array<[string, number, string]> = [];
    const dates = Array.from(byDate.keys()).filter((d) => d >= cut).sort();
    for (const d of dates) {
      const bySrc = byDate.get(d);
      if (!bySrc) continue;
      let bestP = Infinity;
      let bestV = 0;
      let bestS = '';
      for (const [s, v] of bySrc.entries()) {
        const p = SRC_PRIORITY[srcBase(s)] ?? 7;
        if (p < bestP) {
          bestP = p;
          bestV = v;
          bestS = s;
        }
      }
      if (bestP < Infinity) {
        out.push([d, bestV, bestS]);
      }
    }
    return out;
  }

  idsWithHistory(): string[] {
    return Array.from(this.dailyMap.keys());
  }

  addNews(n: NewsInput): boolean {
    const key = n.url || n.title || '';
    if (!key || this.newsMap.has(key)) return false;
    const tEpoch = typeof n.t_epoch === 'number' ? n.t_epoch : utcnow();
    this.newsMap.set(key, {
      t_epoch: tEpoch,
      t: iso(tEpoch),
      title: n.title || '',
      src: n.src || '',
      url: n.url || '',
      summary: n.summary || '',
    });
    return true;
  }

  news(limit = 150): NewsItem[] {
    return Array.from(this.newsMap.values())
      .sort((a, b) => b.t_epoch - a.t_epoch)
      .slice(0, limit)
      .map(({ t, title, src, url, summary }) => ({ t, title, src, url, summary }));
  }

  prune(tickDays: number): void {
    const cutoff = utcnow() - tickDays * DAY;
    this.ticks = this.ticks.filter((t) => t.ts >= cutoff);
  }
}

export class AlertEngine {
  private hub: Hub;
  private rules: AlertRule[];
  private webhooks: string[];
  private telegram: { bot_token?: string; chat_id?: string };
  private cool: number;
  private last = new Map<number, number>();
  private prev = new Map<string, number>();

  constructor(hub: Hub, cfg: GatewayConfig['alerts'] = {}) {
    this.hub = hub;
    this.rules = cfg?.rules || [];
    this.webhooks = cfg?.webhooks || [];
    this.telegram = cfg?.telegram || {};
    this.cool = Number(cfg?.cooldown_minutes ?? 30) * 60;
  }

  async check(iid: string, v: number, src: string): Promise<void> {
    if (srcBase(src) === 'SIM') return;
    const p = this.prev.get(iid);
    this.prev.set(iid, v);
    for (let i = 0; i < this.rules.length; i++) {
      const r = this.rules[i];
      if (r.id !== iid) continue;
      const op = r.op;
      const x = Number(r.x);
      if (!Number.isFinite(x)) continue;
      const hit =
        (op === '>' && v > x) ||
        (op === '<' && v < x) ||
        (op === 'xa' && p !== undefined && p <= x && x < v) ||
        (op === 'xb' && p !== undefined && p >= x && x > v);
      if (hit && utcnow() - (this.last.get(i) ?? 0) > this.cool) {
        this.last.set(i, utcnow());
        await this.notify(`ALX ${iid} ${op} ${x}: ${v} (${src}) ${r.msg || ''}`);
      }
    }
  }

  async notify(text: string): Promise<void> {
    this.hub.note('info', 'alert: ' + text);
    await this.hub.broadcast({ type: 'status', adapters: this.hub.status(), alert: text });
    try {
      for (const url of this.webhooks) {
        await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text }),
          signal: AbortSignal.timeout(10000),
        });
      }
      if (this.telegram.bot_token && this.telegram.chat_id) {
        await fetch(`https://api.telegram.org/bot${this.telegram.bot_token}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: this.telegram.chat_id, text }),
          signal: AbortSignal.timeout(10000),
        });
      }
    } catch (e) {
      this.hub.note('err', `alert notify failed: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
}

export class Hub {
  cfg: GatewayConfig;
  instruments: Record<string, InstrumentConfig> = {};
  store: Store;
  latest = new Map<string, Map<string, QuoteItem>>();
  pending = new Map<string, { v: number; ts: number }>();
  clients = new Set<WebSocket>();
  adapters: Record<string, AdapterLike> = {};
  curve: Record<string, unknown> | null = null;
  outQ = new Map<string, QuoteItem>();
  events: Array<{ t: string; level: string; id: string; msg: string }> = [];
  started = utcnow();
  alerts: AlertEngine;
  maxFuture: number;
  defaultJump: number;
  private pumpTimer: NodeJS.Timeout | null = null;
  private tickCount = 0;

  constructor(cfg: GatewayConfig) {
    this.cfg = cfg;
    for (const inst of cfg.instruments || []) {
      this.instruments[inst.id] = inst;
    }
    this.store = new Store();
    this.alerts = new AlertEngine(this, cfg.alerts || {});
    const q = cfg.quality || {};
    this.maxFuture = Number(q.max_future_seconds ?? 600);
    this.defaultJump = Number(q.default_jump_pct ?? 8);
  }

  note(level: string, msg: string, iid = ''): void {
    this.events.unshift({ t: iso(utcnow()), level, id: iid, msg });
    if (this.events.length > 300) {
      this.events.length = 300;
    }
    const prefix = iid ? `[${iid}] ` : '';
    if (level === 'warn') console.warn(`WARN ${prefix}${msg}`);
    else if (level === 'err') console.error(`ERR  ${prefix}${msg}`);
    else console.info(`INFO ${prefix}${msg}`);
  }

  async publish(q: QuoteInput): Promise<{ ok: boolean; reason?: string }> {
    const iid = typeof q.id === 'string' ? q.id : String(q.id ?? '');
    if (!iid || !(iid in this.instruments)) {
      this.note('warn', 'unknown instrument id', String(q.id ?? ''));
      return { ok: false, reason: 'unknown-id' };
    }
    const v = typeof q.v === 'number' ? q.v : typeof q.v === 'string' && q.v.trim() !== '' ? Number(q.v) : NaN;
    if (!Number.isFinite(v)) {
      return { ok: false, reason: 'nan' };
    }
    const t = toEpoch(q.ts);
    if (t === null) {
      return { ok: false, reason: 'bad-ts' };
    }
    if (t > utcnow() + this.maxFuture) {
      this.note('err', 'future timestamp rejected', iid);
      return { ok: false, reason: 'future' };
    }
    const src = q.src || 'GATEWAY';
    let per = this.latest.get(iid);
    if (!per) {
      per = new Map();
      this.latest.set(iid, per);
    }
    const prev = per.get(src);
    if (prev && t < prev.ts_epoch - 1) {
      return { ok: false, reason: 'out-of-order' };
    }
    const jump = Number(this.instruments[iid].jump ?? this.defaultJump);
    const key = `${iid}|${src}`;
    if (prev && !q.force && srcBase(src) !== 'SIM') {
      const base = Math.abs(prev.v) || 1.0;
      const jp = (Math.abs(v - prev.v) / base) * 100;
      const pend = this.pending.get(key);
      if (jp > jump && !(pend && (Math.abs(pend.v - v) / base) * 100 < jump / 3)) {
        this.pending.set(key, { v, ts: t });
        this.note('warn', `jump ${jp.toFixed(1)}% quarantined from ${src}; next consistent tick confirms`, iid);
        return { ok: false, reason: 'quarantine' };
      }
    }
    this.pending.delete(key);

    const item: QuoteItem = {
      type: 'quote',
      id: iid,
      v,
      ts: iso(t),
      ts_epoch: t,
      src,
      flags: Array.isArray(q.flags) ? [...q.flags] : [],
    };
    if (q.bid !== undefined && q.bid !== null) item.bid = q.bid;
    if (q.ask !== undefined && q.ask !== null) item.ask = q.ask;
    if (q.high !== undefined && q.high !== null) item.high = q.high;
    if (q.low !== undefined && q.low !== null) item.low = q.low;
    if (q.open !== undefined && q.open !== null) item.open = q.open;
    if (q.prev !== undefined && q.prev !== null) item.prev = q.prev;
    if (q.cad !== undefined && q.cad !== null) item.cad = q.cad;
    if (q.note !== undefined && q.note !== null) item.note = q.note;
    if (q.delayed) item.delayed = true;

    per.set(src, item);
    if (srcBase(src) !== 'SIM') {
      this.store.tick(item);
    }
    this.outQ.set(key, item);
    await this.alerts.check(iid, v, src);
    return { ok: true };
  }

  async publishHistory(iid: string, src: string, points: Array<[string, number | string]>): Promise<void> {
    if (!(iid in this.instruments)) return;
    for (const [d, val] of points) {
      const fv = Number(val);
      if (Number.isFinite(fv)) {
        this.store.daily(iid, String(d).slice(0, 10), src, fv);
      }
    }
    this.store.commit();
    await this.broadcast({
      type: 'history',
      id: iid,
      src,
      points: this.store.history(iid).map((p) => [p[0], p[1]]),
    });
  }

  async publishCurve(curve: Record<string, unknown>): Promise<void> {
    this.curve = curve;
    await this.broadcast(curve);
  }

  async publishNews(items: NewsInput[]): Promise<void> {
    const fresh: NewsItem[] = [];
    for (const n of items) {
      const tEpoch = toEpoch(n.t) ?? utcnow();
      if (this.store.addNews({ ...n, t_epoch: tEpoch })) {
        fresh.push({
          t: iso(tEpoch),
          title: n.title || '',
          src: n.src || '',
          url: n.url || '',
          summary: n.summary || '',
        });
      }
    }
    this.store.commit();
    if (fresh.length > 0) {
      await this.broadcast({ type: 'news', items: fresh });
    }
  }

  status(): Record<string, AdapterStatus> {
    const out: Record<string, AdapterStatus> = {};
    for (const [k, a] of Object.entries(this.adapters)) {
      out[k] = a.status();
    }
    return out;
  }

  async broadcast(msg: unknown): Promise<void> {
    if (this.clients.size === 0) return;
    const data = JSON.stringify(msg);
    for (const ws of Array.from(this.clients)) {
      try {
        if (ws.readyState === 1) {
          ws.send(data);
        } else if (ws.readyState > 1) {
          this.clients.delete(ws);
        }
      } catch {
        this.clients.delete(ws);
      }
    }
  }

  startPump(): void {
    const everyMs = Math.max(50, Number(this.cfg.server?.flush_ms ?? 250));
    const everySec = everyMs / 1000;
    const statusEvery = Math.max(1, Math.floor(10 / everySec));
    const pruneEvery = Math.max(1, Math.floor(3600 / everySec));
    this.pumpTimer = setInterval(() => {
      if (this.outQ.size > 0) {
        const batch = Array.from(this.outQ.values()).map((q) => {
          const { ts_epoch: _omit, ...rest } = q;
          return rest;
        });
        this.outQ.clear();
        void this.broadcast({ type: 'batch', quotes: batch });
      }
      this.tickCount++;
      if (this.tickCount % statusEvery === 0) {
        this.store.commit();
        void this.broadcast({ type: 'status', adapters: this.status() });
      }
      if (this.tickCount % pruneEvery === 0) {
        this.store.prune(Number(this.cfg.storage?.tick_retention_days ?? 30));
      }
    }, everyMs);
  }

  stopPump(): void {
    if (this.pumpTimer) {
      clearInterval(this.pumpTimer);
      this.pumpTimer = null;
    }
  }

  async welcome(ws: WebSocket): Promise<void> {
    ws.send(
      JSON.stringify({
        type: 'hello',
        version: VERSION,
        server_time: iso(utcnow()),
        adapters: this.status(),
      }),
    );
    const quotes: Array<Omit<QuoteItem, 'ts_epoch'>> = [];
    for (const per of this.latest.values()) {
      for (const q of per.values()) {
        const { ts_epoch: _omit, ...rest } = q;
        quotes.push(rest);
      }
    }
    if (quotes.length > 0) {
      ws.send(JSON.stringify({ type: 'batch', quotes }));
    }
    for (const iid of this.store.idsWithHistory()) {
      const pts = this.store.history(iid);
      if (pts.length > 0) {
        ws.send(
          JSON.stringify({
            type: 'history',
            id: iid,
            src: 'GATEWAY',
            points: pts.map((p) => [p[0], p[1]]),
          }),
        );
      }
    }
    if (this.curve) {
      ws.send(JSON.stringify(this.curve));
    }
    const news = this.store.news(100);
    if (news.length > 0) {
      ws.send(JSON.stringify({ type: 'news', items: news }));
    }
  }

  snapshot(): Record<string, Record<string, Omit<QuoteItem, 'ts_epoch'>>> {
    const out: Record<string, Record<string, Omit<QuoteItem, 'ts_epoch'>>> = {};
    for (const [iid, per] of this.latest.entries()) {
      const perObj: Record<string, Omit<QuoteItem, 'ts_epoch'>> = {};
      for (const [s, q] of per.entries()) {
        const { ts_epoch: _omit, ...rest } = q;
        perObj[s] = rest;
      }
      out[iid] = perObj;
    }
    return out;
  }
}
