// sites/shims.ts
var processEnv = {};
var process = { env: processEnv };
function applyEnv(env) {
  if (!env || typeof env !== "object") return;
  for (const [k, v] of Object.entries(env)) {
    if (typeof v === "string") processEnv[k] = v;
  }
}

// sites/config.json
var config_default = {
  log_level: "INFO",
  server: {
    host: "127.0.0.1",
    port: 8765,
    token: "",
    flush_ms: 250,
    cors_origins: [
      "*"
    ]
  },
  storage: {
    sqlite: "alx.db",
    tick_retention_days: 30
  },
  quality: {
    max_future_seconds: 600,
    default_jump_pct: 8
  },
  adapters: {
    bloomberg: {
      enabled: true,
      host: "localhost",
      port: 8194,
      ref_poll_seconds: 300,
      history_days: 400,
      curve: true,
      curve_months: 27
    },
    westmetall: {
      enabled: true,
      interval_seconds: 1800
    },
    metalcharts: {
      enabled: true,
      api_key: "",
      interval_seconds: 360,
      url: "https://api.metalcharts.org/v1/prices",
      map: {
        ALI: "LME_3M"
      }
    },
    shfe: {
      enabled: true,
      interval_seconds: 60
    },
    ecb: {
      enabled: true,
      interval_seconds: 1800,
      history_days: 400
    },
    treasury: {
      enabled: true,
      interval_seconds: 3600
    },
    bdi: {
      enabled: true,
      interval_seconds: 1800
    },
    tgju: {
      enabled: true,
      interval_seconds: 600,
      scale: 0.1,
      map: {
        price_dollar_rl: "IRR_FREE",
        ice_transfer_usd_sell: "IRR_CEX"
      }
    },
    navasan: {
      enabled: false,
      api_key: "",
      interval_seconds: 21600,
      url: "http://api.navasan.tech/latest/",
      map: {
        usd_sell: "IRR_FREE"
      }
    },
    yahoo: {
      enabled: true,
      interval_seconds: 180,
      scale: {
        MWP: 100
      },
      symbols: {
        DXY: "DX-Y.NYB",
        BRENT: "BZ=F",
        EURUSD: "EURUSD=X",
        USDCNY: "CNY=X",
        UST10: "^TNX",
        MWP: "AUP=F",
        EUA: "CO2.L",
        EQ_AA: "AA",
        EQ_CENX: "CENX",
        EQ_NHY: "NHY.OL",
        EQ_RUSAL: "0486.HK",
        EQ_CHALCO: "2600.HK",
        EQ_HONGQ: "1378.HK",
        EQ_S32: "S32.AX"
      }
    },
    http: {
      enabled: false,
      endpoints: []
    },
    csv: {
      enabled: true,
      folder: "drop",
      scan_seconds: 10
    },
    rss: {
      enabled: true,
      interval_seconds: 600,
      include_keywords: [
        "alumin",
        "bauxite",
        "LME",
        "SHFE",
        "smelter",
        "Baltic",
        "\u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645",
        "\u0622\u0644\u0648\u0645\u06CC\u0646\u0627",
        "\u0628\u0648\u06A9\u0633\u06CC\u062A"
      ],
      feeds: [
        {
          name: "Google News \xB7 LME aluminium",
          url: "https://news.google.com/rss/search?q=LME+aluminium&hl=en-US&gl=US&ceid=US:en"
        },
        {
          name: "Google News \xB7 alumina China",
          url: "https://news.google.com/rss/search?q=alumina+China+price&hl=en-US&gl=US&ceid=US:en"
        },
        {
          name: "Google News \xB7 bauxite & freight",
          url: "https://news.google.com/rss/search?q=bauxite+OR+alumina+OR+%22Baltic+Dry%22&hl=en-US&gl=US&ceid=US:en"
        },
        {
          name: "Google News \xB7 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645",
          url: "https://news.google.com/rss/search?q=%D8%A2%D9%84%D9%88%D9%85%DB%8C%D9%86%DB%8C%D9%88%D9%85&hl=fa&gl=IR&ceid=IR:fa"
        },
        {
          name: "Mining.com",
          url: "https://www.mining.com/feed/"
        }
      ]
    },
    simulator: {
      enabled: false
    }
  },
  alerts: {
    cooldown_minutes: 30,
    webhooks: [],
    telegram: {},
    rules: [
      {
        id: "LME_3M",
        op: "<",
        x: 2750,
        msg: "SL-26 \u0632\u0631\u062F"
      },
      {
        id: "LME_STOCK",
        op: "<",
        x: 2e5,
        msg: "SL-09 \u062A\u0646\u06AF\u06CC \u0634\u062F\u06CC\u062F"
      }
    ]
  },
  instruments: [
    {
      id: "LME_3M",
      unit: "USD/t",
      freq: "rt",
      jump: 6,
      bbg: "LMAHDS03 Comdty",
      bbg_mode: "sub",
      verified: true
    },
    {
      id: "LME_CASH",
      unit: "USD/t",
      freq: "rt",
      jump: 8,
      bbg: "LMAHDY Comdty",
      bbg_mode: "sub",
      verified: true
    },
    {
      id: "LME_15M",
      unit: "USD/t",
      freq: "rt",
      jump: 6,
      bbg: "LMAHDS15 Comdty",
      bbg_mode: "sub",
      verified: true
    },
    {
      id: "LME_DEC27",
      unit: "USD/t",
      freq: "rt",
      jump: 6,
      bbg: "LAZ27 Comdty",
      bbg_mode: "sub",
      verified: true
    },
    {
      id: "LME_STOCK",
      unit: "t",
      freq: "d",
      jump: 15,
      bbg: "NLSCA Index",
      bbg_mode: "ref",
      verified: false
    },
    {
      id: "LME_CANCEL",
      unit: "t",
      freq: "d",
      jump: 60,
      bbg: "NLFCA Index",
      bbg_mode: "ref",
      verified: false
    },
    {
      id: "SHFE_AL",
      unit: "CNY/t",
      freq: "rt",
      jump: 6,
      bbg: "AA1 Comdty",
      bbg_mode: "sub",
      verified: false
    },
    {
      id: "SHFE_AO",
      unit: "CNY/t",
      freq: "rt",
      jump: 8,
      bbg: "AOA1 Comdty",
      bbg_mode: "sub",
      verified: false
    },
    {
      id: "CN_SPOT",
      unit: "CNY/t",
      freq: "d",
      jump: 6
    },
    {
      id: "SMM_AO",
      unit: "CNY/t",
      freq: "d",
      jump: 8
    },
    {
      id: "AO_BASIS",
      unit: "CNY/t",
      freq: "d",
      jump: 400
    },
    {
      id: "AO_WARRANT",
      unit: "t",
      freq: "d",
      jump: 40
    },
    {
      id: "CN_AO_STOCK",
      unit: "Mt",
      freq: "w",
      jump: 20
    },
    {
      id: "SHFE_STOCK",
      unit: "t",
      freq: "w",
      jump: 40
    },
    {
      id: "CN_PREM",
      unit: "CNY/t",
      freq: "d",
      jump: 300
    },
    {
      id: "WA_FOB",
      unit: "USD/t",
      freq: "d",
      jump: 10
    },
    {
      id: "AUS_FRT",
      unit: "USD/t",
      freq: "w",
      jump: 30
    },
    {
      id: "BAUX_CIF",
      unit: "USD/t",
      freq: "w",
      jump: 15
    },
    {
      id: "BAUX_FOB",
      unit: "USD/dmt",
      freq: "w",
      jump: 15
    },
    {
      id: "GUINEA_SHIP",
      unit: "Mt/w",
      freq: "w",
      jump: 50
    },
    {
      id: "ANODE_TENDER",
      unit: "CNY/t",
      freq: "m",
      jump: 20
    },
    {
      id: "BDI",
      unit: "pt",
      freq: "d",
      jump: 25,
      bbg: "BDIY Index",
      bbg_mode: "ref",
      verified: false
    },
    {
      id: "ROT_DP",
      unit: "USD/t",
      freq: "w",
      jump: 25
    },
    {
      id: "ROT_DUP",
      unit: "USD/t",
      freq: "w",
      jump: 25
    },
    {
      id: "MWP",
      unit: "USc/lb",
      freq: "d",
      jump: 15
    },
    {
      id: "MJP",
      unit: "USD/t",
      freq: "q",
      jump: 40
    },
    {
      id: "USDCNY",
      unit: "CNY",
      freq: "rt",
      jump: 3,
      bbg: "USDCNY Curncy",
      bbg_mode: "sub",
      verified: false
    },
    {
      id: "DXY",
      unit: "idx",
      freq: "rt",
      jump: 3,
      bbg: "DXY Curncy",
      bbg_mode: "sub",
      verified: false
    },
    {
      id: "EURUSD",
      unit: "USD",
      freq: "rt",
      jump: 3,
      bbg: "EURUSD Curncy",
      bbg_mode: "sub",
      verified: false
    },
    {
      id: "BRENT",
      unit: "USD/bbl",
      freq: "rt",
      jump: 10,
      bbg: "CO1 Comdty",
      bbg_mode: "sub",
      verified: false
    },
    {
      id: "UST10",
      unit: "%",
      freq: "rt",
      jump: 15,
      bbg: "USGG10YR Index",
      bbg_mode: "sub",
      verified: false
    },
    {
      id: "US_FFR",
      unit: "%",
      freq: "d",
      jump: 20
    },
    {
      id: "EUA",
      unit: "EUR/t",
      freq: "rt",
      jump: 12,
      bbg: "MO1 Comdty",
      bbg_mode: "sub",
      verified: false
    },
    {
      id: "IRR_FREE",
      unit: "IRT",
      freq: "d",
      jump: 12
    },
    {
      id: "IRR_CEX",
      unit: "IRT",
      freq: "d",
      jump: 12
    },
    {
      id: "IME_AL",
      unit: "IRT/kg",
      freq: "w",
      jump: 15
    },
    {
      id: "EQ_AA",
      unit: "USD",
      freq: "rt",
      jump: 20,
      bbg: "AA US Equity",
      bbg_mode: "sub",
      verified: false
    },
    {
      id: "EQ_CENX",
      unit: "USD",
      freq: "rt",
      jump: 25,
      bbg: "CENX US Equity",
      bbg_mode: "sub",
      verified: false
    },
    {
      id: "EQ_NHY",
      unit: "NOK",
      freq: "rt",
      jump: 20,
      bbg: "NHY NO Equity",
      bbg_mode: "sub",
      verified: false
    },
    {
      id: "EQ_RUSAL",
      unit: "HKD",
      freq: "rt",
      jump: 25,
      bbg: "486 HK Equity",
      bbg_mode: "sub",
      verified: false
    },
    {
      id: "EQ_CHALCO",
      unit: "HKD",
      freq: "rt",
      jump: 25,
      bbg: "2600 HK Equity",
      bbg_mode: "sub",
      verified: false
    },
    {
      id: "EQ_HONGQ",
      unit: "HKD",
      freq: "rt",
      jump: 25,
      bbg: "1378 HK Equity",
      bbg_mode: "sub",
      verified: false
    },
    {
      id: "EQ_S32",
      unit: "AUD",
      freq: "rt",
      jump: 25,
      bbg: "S32 AU Equity",
      bbg_mode: "sub",
      verified: false
    }
  ]
};

// src/hub.ts
var VERSION = "2.0.0";
var DAY = 86400;
var SRC_PRIORITY = {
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
  YAHOO: 5,
  HTTP: 5,
  MANUAL: 6,
  SIM: 8
};
function utcnow() {
  return Date.now() / 1e3;
}
function toEpoch(ts) {
  if (ts === null || ts === void 0) return utcnow();
  if (typeof ts === "number") {
    if (!Number.isFinite(ts)) return null;
    return ts > 1e12 ? ts / 1e3 : ts;
  }
  const s = String(ts).trim();
  if (!s) return null;
  if (/^\d+(?:\.\d+)?$/.test(s)) {
    const n = Number(s);
    return n > 1e12 ? n / 1e3 : n;
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const ms2 = Date.parse(`${s}T16:00:00Z`);
    if (!Number.isFinite(ms2)) return null;
    return Math.min(ms2 / 1e3, utcnow());
  }
  const ms = Date.parse(s);
  return Number.isFinite(ms) ? ms / 1e3 : null;
}
function iso(t) {
  return new Date(t * 1e3).toISOString();
}
function dayKey(t) {
  return new Date(t * 1e3).toISOString().slice(0, 10);
}
function srcBase(s) {
  return String(s ?? "").split(":")[0].toUpperCase();
}
var Store = class {
  ticks = [];
  dailyMap = /* @__PURE__ */ new Map();
  newsMap = /* @__PURE__ */ new Map();
  tick(q) {
    this.ticks.push({
      id: q.id,
      src: q.src,
      ts: q.ts_epoch,
      v: q.v,
      bid: q.bid,
      ask: q.ask,
      flags: q.flags
    });
    if (this.ticks.length > 5e4) {
      this.ticks.splice(0, this.ticks.length - 5e4);
    }
    this.daily(q.id, dayKey(q.ts_epoch), q.src, q.v);
  }
  daily(iid, date, src, v) {
    let byDate = this.dailyMap.get(iid);
    if (!byDate) {
      byDate = /* @__PURE__ */ new Map();
      this.dailyMap.set(iid, byDate);
    }
    let bySrc = byDate.get(date);
    if (!bySrc) {
      bySrc = /* @__PURE__ */ new Map();
      byDate.set(date, bySrc);
    }
    bySrc.set(src, v);
  }
  commit() {
  }
  history(iid, days = 400) {
    const byDate = this.dailyMap.get(iid);
    if (!byDate) return [];
    const cut = dayKey(utcnow() - days * DAY);
    const out = [];
    const dates = Array.from(byDate.keys()).filter((d) => d >= cut).sort();
    for (const d of dates) {
      const bySrc = byDate.get(d);
      if (!bySrc) continue;
      let bestP = Infinity;
      let bestV = 0;
      let bestS = "";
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
  idsWithHistory() {
    return Array.from(this.dailyMap.keys());
  }
  addNews(n) {
    const key = n.url || n.title || "";
    if (!key || this.newsMap.has(key)) return false;
    const tEpoch = typeof n.t_epoch === "number" ? n.t_epoch : utcnow();
    this.newsMap.set(key, {
      t_epoch: tEpoch,
      t: iso(tEpoch),
      title: n.title || "",
      src: n.src || "",
      url: n.url || "",
      summary: n.summary || ""
    });
    return true;
  }
  news(limit = 150) {
    return Array.from(this.newsMap.values()).sort((a, b) => b.t_epoch - a.t_epoch).slice(0, limit).map(({ t, title, src, url, summary }) => ({ t, title, src, url, summary }));
  }
  prune(tickDays) {
    const cutoff = utcnow() - tickDays * DAY;
    this.ticks = this.ticks.filter((t) => t.ts >= cutoff);
  }
};
var AlertEngine = class {
  hub;
  rules;
  webhooks;
  telegram;
  cool;
  last = /* @__PURE__ */ new Map();
  prev = /* @__PURE__ */ new Map();
  constructor(hub, cfg2 = {}) {
    this.hub = hub;
    this.rules = cfg2?.rules || [];
    this.webhooks = cfg2?.webhooks || [];
    this.telegram = cfg2?.telegram || {};
    this.cool = Number(cfg2?.cooldown_minutes ?? 30) * 60;
  }
  async check(iid, v, src) {
    if (srcBase(src) === "SIM") return;
    const p = this.prev.get(iid);
    this.prev.set(iid, v);
    for (let i = 0; i < this.rules.length; i++) {
      const r = this.rules[i];
      if (r.id !== iid) continue;
      const op = r.op;
      const x = Number(r.x);
      if (!Number.isFinite(x)) continue;
      const hit = op === ">" && v > x || op === "<" && v < x || op === "xa" && p !== void 0 && p <= x && x < v || op === "xb" && p !== void 0 && p >= x && x > v;
      if (hit && utcnow() - (this.last.get(i) ?? 0) > this.cool) {
        this.last.set(i, utcnow());
        await this.notify(`ALX ${iid} ${op} ${x}: ${v} (${src}) ${r.msg || ""}`);
      }
    }
  }
  async notify(text) {
    this.hub.note("info", "alert: " + text);
    await this.hub.broadcast({ type: "status", adapters: this.hub.status(), alert: text });
    try {
      for (const url of this.webhooks) {
        await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
          signal: AbortSignal.timeout(1e4)
        });
      }
      if (this.telegram.bot_token && this.telegram.chat_id) {
        await fetch(`https://api.telegram.org/bot${this.telegram.bot_token}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: this.telegram.chat_id, text }),
          signal: AbortSignal.timeout(1e4)
        });
      }
    } catch (e) {
      this.hub.note("err", `alert notify failed: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
};
var Hub = class {
  cfg;
  instruments = {};
  store;
  latest = /* @__PURE__ */ new Map();
  pending = /* @__PURE__ */ new Map();
  clients = /* @__PURE__ */ new Set();
  adapters = {};
  curve = null;
  outQ = /* @__PURE__ */ new Map();
  events = [];
  started = utcnow();
  alerts;
  maxFuture;
  defaultJump;
  pumpTimer = null;
  tickCount = 0;
  constructor(cfg2) {
    this.cfg = cfg2;
    for (const inst of cfg2.instruments || []) {
      this.instruments[inst.id] = inst;
    }
    this.store = new Store();
    this.alerts = new AlertEngine(this, cfg2.alerts || {});
    const q = cfg2.quality || {};
    this.maxFuture = Number(q.max_future_seconds ?? 600);
    this.defaultJump = Number(q.default_jump_pct ?? 8);
  }
  note(level, msg, iid = "") {
    this.events.unshift({ t: iso(utcnow()), level, id: iid, msg });
    if (this.events.length > 300) {
      this.events.length = 300;
    }
    const prefix = iid ? `[${iid}] ` : "";
    if (level === "warn") console.warn(`WARN ${prefix}${msg}`);
    else if (level === "err") console.error(`ERR  ${prefix}${msg}`);
    else console.info(`INFO ${prefix}${msg}`);
  }
  async publish(q) {
    const iid = typeof q.id === "string" ? q.id : String(q.id ?? "");
    if (!iid || !(iid in this.instruments)) {
      this.note("warn", "unknown instrument id", String(q.id ?? ""));
      return { ok: false, reason: "unknown-id" };
    }
    const v = typeof q.v === "number" ? q.v : typeof q.v === "string" && q.v.trim() !== "" ? Number(q.v) : NaN;
    if (!Number.isFinite(v)) {
      return { ok: false, reason: "nan" };
    }
    const t = toEpoch(q.ts);
    if (t === null) {
      return { ok: false, reason: "bad-ts" };
    }
    if (t > utcnow() + this.maxFuture) {
      this.note("err", "future timestamp rejected", iid);
      return { ok: false, reason: "future" };
    }
    const src = q.src || "GATEWAY";
    let per = this.latest.get(iid);
    if (!per) {
      per = /* @__PURE__ */ new Map();
      this.latest.set(iid, per);
    }
    const prev = per.get(src);
    if (prev && t < prev.ts_epoch - 1) {
      return { ok: false, reason: "out-of-order" };
    }
    const jump = Number(this.instruments[iid].jump ?? this.defaultJump);
    const key = `${iid}|${src}`;
    if (prev && !q.force && srcBase(src) !== "SIM") {
      const base = Math.abs(prev.v) || 1;
      const jp = Math.abs(v - prev.v) / base * 100;
      const pend = this.pending.get(key);
      if (jp > jump && !(pend && Math.abs(pend.v - v) / base * 100 < jump / 3)) {
        this.pending.set(key, { v, ts: t });
        this.note("warn", `jump ${jp.toFixed(1)}% quarantined from ${src}; next consistent tick confirms`, iid);
        return { ok: false, reason: "quarantine" };
      }
    }
    this.pending.delete(key);
    const item = {
      type: "quote",
      id: iid,
      v,
      ts: iso(t),
      ts_epoch: t,
      src,
      flags: Array.isArray(q.flags) ? [...q.flags] : []
    };
    if (q.bid !== void 0 && q.bid !== null) item.bid = q.bid;
    if (q.ask !== void 0 && q.ask !== null) item.ask = q.ask;
    if (q.high !== void 0 && q.high !== null) item.high = q.high;
    if (q.low !== void 0 && q.low !== null) item.low = q.low;
    if (q.open !== void 0 && q.open !== null) item.open = q.open;
    if (q.prev !== void 0 && q.prev !== null) item.prev = q.prev;
    if (q.cad !== void 0 && q.cad !== null) item.cad = q.cad;
    if (q.note !== void 0 && q.note !== null) item.note = q.note;
    if (q.delayed) item.delayed = true;
    per.set(src, item);
    if (srcBase(src) !== "SIM") {
      this.store.tick(item);
    }
    this.outQ.set(key, item);
    await this.alerts.check(iid, v, src);
    return { ok: true };
  }
  async publishHistory(iid, src, points) {
    if (!(iid in this.instruments)) return;
    for (const [d, val] of points) {
      const fv = Number(val);
      if (Number.isFinite(fv)) {
        this.store.daily(iid, String(d).slice(0, 10), src, fv);
      }
    }
    this.store.commit();
    await this.broadcast({
      type: "history",
      id: iid,
      src,
      points: this.store.history(iid).map((p) => [p[0], p[1]])
    });
  }
  async publishCurve(curve) {
    this.curve = curve;
    await this.broadcast(curve);
  }
  async publishNews(items) {
    const fresh = [];
    for (const n of items) {
      const tEpoch = toEpoch(n.t) ?? utcnow();
      if (this.store.addNews({ ...n, t_epoch: tEpoch })) {
        fresh.push({
          t: iso(tEpoch),
          title: n.title || "",
          src: n.src || "",
          url: n.url || "",
          summary: n.summary || ""
        });
      }
    }
    this.store.commit();
    if (fresh.length > 0) {
      await this.broadcast({ type: "news", items: fresh });
    }
  }
  status() {
    const out = {};
    for (const [k, a] of Object.entries(this.adapters)) {
      out[k] = a.status();
    }
    return out;
  }
  async broadcast(msg) {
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
  startPump() {
    const everyMs = Math.max(50, Number(this.cfg.server?.flush_ms ?? 250));
    const everySec = everyMs / 1e3;
    const statusEvery = Math.max(1, Math.floor(10 / everySec));
    const pruneEvery = Math.max(1, Math.floor(3600 / everySec));
    this.pumpTimer = setInterval(() => {
      if (this.outQ.size > 0) {
        const batch = Array.from(this.outQ.values()).map((q) => {
          const { ts_epoch: _omit, ...rest } = q;
          return rest;
        });
        this.outQ.clear();
        void this.broadcast({ type: "batch", quotes: batch });
      }
      this.tickCount++;
      if (this.tickCount % statusEvery === 0) {
        this.store.commit();
        void this.broadcast({ type: "status", adapters: this.status() });
      }
      if (this.tickCount % pruneEvery === 0) {
        this.store.prune(Number(this.cfg.storage?.tick_retention_days ?? 30));
      }
    }, everyMs);
  }
  stopPump() {
    if (this.pumpTimer) {
      clearInterval(this.pumpTimer);
      this.pumpTimer = null;
    }
  }
  async welcome(ws) {
    ws.send(
      JSON.stringify({
        type: "hello",
        version: VERSION,
        server_time: iso(utcnow()),
        adapters: this.status()
      })
    );
    const quotes = [];
    for (const per of this.latest.values()) {
      for (const q of per.values()) {
        const { ts_epoch: _omit, ...rest } = q;
        quotes.push(rest);
      }
    }
    if (quotes.length > 0) {
      ws.send(JSON.stringify({ type: "batch", quotes }));
    }
    for (const iid of this.store.idsWithHistory()) {
      const pts = this.store.history(iid);
      if (pts.length > 0) {
        ws.send(
          JSON.stringify({
            type: "history",
            id: iid,
            src: "GATEWAY",
            points: pts.map((p) => [p[0], p[1]])
          })
        );
      }
    }
    if (this.curve) {
      ws.send(JSON.stringify(this.curve));
    }
    const news = this.store.news(100);
    if (news.length > 0) {
      ws.send(JSON.stringify({ type: "news", items: news }));
    }
  }
  snapshot() {
    const out = {};
    for (const [iid, per] of this.latest.entries()) {
      const perObj = {};
      for (const [s, q] of per.entries()) {
        const { ts_epoch: _omit, ...rest } = q;
        perObj[s] = rest;
      }
      out[iid] = perObj;
    }
    return out;
  }
};

// src/adapters.ts
var UA = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  Accept: "application/json, text/xml, application/xml, text/html, */*"
};
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
function decodeHtml(str) {
  return str.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, " ").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n))).replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
}
var Adapter = class {
  hub;
  cfg;
  enabled;
  state;
  msg;
  count = 0;
  last = null;
  stopFlag = false;
  constructor(hub, cfg2 = {}) {
    this.hub = hub;
    this.cfg = cfg2 || {};
    this.enabled = Boolean(this.cfg.enabled);
    this.state = this.enabled ? "idle" : "off";
    this.msg = this.enabled ? "" : "disabled in config";
  }
  status() {
    return { state: this.state, msg: this.msg, count: this.count, last: this.last };
  }
  ok(msg = "") {
    this.state = "ok";
    this.msg = msg;
    this.last = (/* @__PURE__ */ new Date()).toISOString();
  }
  err(msg) {
    this.state = "err";
    this.msg = msg;
    console.warn(`[${this.name}] ${msg}`);
  }
  async emit(q) {
    const res = await this.hub.publish({ ...q, src: q.src ?? this.src });
    if (res.ok) this.count += 1;
    return res;
  }
  stop() {
    this.stopFlag = true;
  }
  secret(key, env) {
    return String(this.cfg[key] || process.env[env] || "");
  }
};
var MONTHS = {
  january: "01",
  february: "02",
  march: "03",
  april: "04",
  may: "05",
  june: "06",
  july: "07",
  august: "08",
  september: "09",
  october: "10",
  november: "11",
  december: "12"
};
var WestmetallAdapter = class _WestmetallAdapter extends Adapter {
  name = "westmetall";
  src = "WESTMETALL";
  static URL = "https://www.westmetall.com/en/markdaten.php?action=table&field=LME_Al_cash";
  static parse(text) {
    const map = /* @__PURE__ */ new Map();
    const rowRe = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
    const cellRe = /<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi;
    let trMatch;
    while ((trMatch = rowRe.exec(text)) !== null) {
      const cells = [];
      let cellMatch;
      cellRe.lastIndex = 0;
      while ((cellMatch = cellRe.exec(trMatch[1])) !== null) {
        cells.push(decodeHtml(cellMatch[1].replace(/<[^>]+>/g, "")).trim());
      }
      if (cells.length < 4) continue;
      const dateStr = cells[0].replace(/\s+/g, " ");
      const m = /^(\d{1,2})\.\s*([A-Za-z]+)\s+(\d{4})$/.exec(dateStr);
      if (!m) continue;
      const mon = MONTHS[m[2].toLowerCase()];
      if (!mon) continue;
      const d = `${m[3]}-${mon}-${m[1].padStart(2, "0")}`;
      const vals = cells.slice(1, 4).map((x) => Number(x.replace(/,/g, "")));
      if (vals.some((v) => !Number.isFinite(v))) continue;
      map.set(d, [d, vals[0], vals[1], vals[2]]);
    }
    return Array.from(map.values()).sort((a, b) => a[0].localeCompare(b[0]));
  }
  async run() {
    const every = Math.max(900, Number(this.cfg.interval_seconds ?? 1800));
    let first = true;
    while (!this.stopFlag) {
      try {
        const url = String(this.cfg.url || _WestmetallAdapter.URL);
        const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(3e4) });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const text = await r.text();
        const rows = _WestmetallAdapter.parse(text);
        if (rows.length === 0) {
          throw new Error("no rows parsed \u2014 page layout may have changed");
        }
        if (first) {
          await this.hub.publishHistory("LME_CASH", "WESTMETALL", rows.map((x) => [x[0], x[1]]));
          await this.hub.publishHistory("LME_3M", "WESTMETALL", rows.map((x) => [x[0], x[2]]));
          await this.hub.publishHistory("LME_STOCK", "WESTMETALL", rows.map((x) => [x[0], x[3]]));
          first = false;
        }
        const [d, cash, m3, stk] = rows[rows.length - 1];
        for (const [iid, v] of [
          ["LME_CASH", cash],
          ["LME_3M", m3],
          ["LME_STOCK", stk]
        ]) {
          await this.emit({
            id: iid,
            v,
            ts: d,
            cad: "d",
            note: "Westmetall table (LME cash-settlement / 3-month / stock)"
          });
        }
        this.ok(`${rows.length} rows \xB7 last ${d}`);
      } catch (e) {
        this.err(e instanceof Error ? e.message : String(e));
      }
      await sleep(every * 1e3);
    }
  }
};
function xmlTag(block, tag) {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, "i");
  const m = re.exec(block);
  return m ? decodeHtml(m[1]).replace(/<[^>]+>/g, "").trim() : "";
}
var RssAdapter = class _RssAdapter extends Adapter {
  name = "rss";
  src = "RSS";
  static parse(text, src) {
    const out = [];
    const itemRe = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
    let m;
    while ((m = itemRe.exec(text)) !== null) {
      const block = m[1];
      const pub = xmlTag(block, "pubDate");
      const parsed = pub ? Date.parse(pub) : NaN;
      const t = Number.isFinite(parsed) ? new Date(parsed).toISOString() : (/* @__PURE__ */ new Date()).toISOString();
      const title = xmlTag(block, "title");
      if (!title) continue;
      out.push({
        t,
        title,
        url: xmlTag(block, "link"),
        src: xmlTag(block, "source") || src,
        summary: xmlTag(block, "description").slice(0, 400)
      });
    }
    const entryRe = /<entry\b[^>]*>([\s\S]*?)<\/entry>/gi;
    while ((m = entryRe.exec(text)) !== null) {
      const block = m[1];
      const linkMatch = /<link\b[^>]*\bhref=["']([^"']+)["'][^>]*\/?>/i.exec(block);
      const title = xmlTag(block, "title");
      if (!title) continue;
      out.push({
        t: xmlTag(block, "updated") || (/* @__PURE__ */ new Date()).toISOString(),
        title,
        url: linkMatch ? decodeHtml(linkMatch[1]) : xmlTag(block, "link"),
        src,
        summary: xmlTag(block, "summary").slice(0, 400)
      });
    }
    return out;
  }
  async run() {
    const feeds = this.cfg.feeds || [];
    const include = (this.cfg.include_keywords || []).map((k) => k.toLowerCase());
    const every = Math.max(300, Number(this.cfg.interval_seconds ?? 600));
    while (!this.stopFlag) {
      let total = 0;
      for (const f of feeds) {
        try {
          const r = await fetch(f.url, { headers: UA, signal: AbortSignal.timeout(2e4) });
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          const text = await r.text();
          let items = _RssAdapter.parse(text, f.name || "rss");
          if (include.length > 0) {
            items = items.filter(
              (n) => include.some((k) => `${n.title || ""} ${n.summary || ""}`.toLowerCase().includes(k))
            );
          }
          await this.hub.publishNews(items);
          total += items.length;
        } catch (e) {
          this.hub.note("warn", `rss ${f.name || f.url}: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
      this.count += total;
      this.ok(`${feeds.length} feeds \xB7 ${total} items scanned`);
      await sleep(every * 1e3);
    }
  }
};
var MetalChartsAdapter = class extends Adapter {
  name = "metalcharts";
  src = "METALCHARTS";
  ticks = [];
  latestQuote = null;
  lastFetchMs = 0;
  inFlight = null;
  getApiKey() {
    return this.secret("api_key", "ALX_METALCHARTS_KEY").trim();
  }
  recordPoint(pt) {
    const prev = this.ticks[this.ticks.length - 1];
    if (!prev || pt.tsMs > prev.tsMs || pt.price !== prev.price || pt.bid !== prev.bid || pt.ask !== prev.ask) {
      this.ticks.push(pt);
    }
    const cutoffMs = Date.now() - 7 * 864e5;
    while (this.ticks.length > 1 && this.ticks[0].tsMs < cutoffMs) {
      this.ticks.shift();
    }
    if (this.ticks.length > 2e3) {
      this.ticks.splice(0, this.ticks.length - 2e3);
    }
  }
  async fetchPrices() {
    if (this.inFlight) return this.inFlight;
    const key = this.getApiKey();
    if (!key) {
      this.state = "off";
      this.msg = "api_key missing (config or ALX_METALCHARTS_KEY)";
      return;
    }
    const url = String(this.cfg.url || "https://api.metalcharts.org/v1/prices");
    const mapping = this.cfg.map || { ALI: "LME_3M" };
    this.inFlight = (async () => {
      try {
        const r = await fetch(url, {
          headers: { ...UA, Authorization: `Bearer ${key}` },
          signal: AbortSignal.timeout(15e3)
        });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const j = await r.json();
        const data = j.data || {};
        const rem = r.headers.get("x-ratelimit-month-remaining") || void 0;
        let n = 0;
        let lastSummary = "";
        this.lastFetchMs = Date.now();
        for (const [sym, iid] of Object.entries(mapping)) {
          const q = data[sym];
          if (!q || typeof q.price !== "number" || !Number.isFinite(q.price)) continue;
          const prev = typeof q.change24h === "number" && Number.isFinite(q.change24h) ? Number((q.price - q.change24h).toFixed(4)) : void 0;
          const quoteTs = q.timestamp || j.timestamp || (/* @__PURE__ */ new Date()).toISOString();
          const tsMs = Date.parse(quoteTs) || Date.now();
          if (sym === "ALI" || iid === "LME_3M") {
            const priceVal = Number(q.price.toFixed(4));
            const bidVal = typeof q.bid === "number" ? Number(q.bid.toFixed(4)) : void 0;
            const askVal = typeof q.ask === "number" ? Number(q.ask.toFixed(4)) : void 0;
            this.latestQuote = {
              symbol: q.symbol || sym,
              price: priceVal,
              change24h: typeof q.change24h === "number" ? Number(q.change24h.toFixed(4)) : void 0,
              changePercent24h: typeof q.changePercent24h === "number" ? Number(q.changePercent24h.toFixed(4)) : void 0,
              high24h: typeof q.high24h === "number" ? Number(q.high24h.toFixed(4)) : void 0,
              low24h: typeof q.low24h === "number" ? Number(q.low24h.toFixed(4)) : void 0,
              open24h: typeof q.open24h === "number" ? Number(q.open24h.toFixed(4)) : prev,
              bid: bidVal,
              ask: askVal,
              exchange: q.exchange || "LME",
              currency: q.currency || "USD",
              unit: q.unit || "mt",
              stale: Boolean(q.stale),
              timestamp: quoteTs,
              fetchedAt: (/* @__PURE__ */ new Date()).toISOString(),
              rateLimitRemaining: rem
            };
            this.recordPoint({
              ts: quoteTs,
              tsMs,
              price: priceVal,
              bid: bidVal,
              ask: askVal
            });
          }
          const res = await this.emit({
            id: iid,
            v: Number(q.price.toFixed(4)),
            ts: quoteTs,
            bid: typeof q.bid === "number" ? Number(q.bid.toFixed(4)) : void 0,
            ask: typeof q.ask === "number" ? Number(q.ask.toFixed(4)) : void 0,
            high: typeof q.high24h === "number" ? Number(q.high24h.toFixed(4)) : void 0,
            low: typeof q.low24h === "number" ? Number(q.low24h.toFixed(4)) : void 0,
            open: typeof q.open24h === "number" ? Number(q.open24h.toFixed(4)) : prev,
            prev,
            cad: "rt",
            note: `MetalCharts (${sym} \xB7 ${q.exchange || "LME"} ${q.unit || "mt"})`
          });
          if (res.ok) {
            n++;
            lastSummary = `${sym}\u2192${iid} ${q.price.toFixed(2)}`;
          }
        }
        this.ok(`${lastSummary || `${n} quotes`}${rem ? ` \xB7 ${rem} left/mo` : ""}`);
      } catch (e) {
        this.err(e instanceof Error ? e.message : String(e));
      } finally {
        this.inFlight = null;
      }
    })();
    return this.inFlight;
  }
  async getAluminiumData(refresh2 = false) {
    const configured = Boolean(this.getApiKey());
    const ageMs = Date.now() - this.lastFetchMs;
    if (configured && (!this.latestQuote && ageMs > 5e3 || refresh2 && ageMs > 15e3)) {
      await this.fetchPrices();
    }
    return {
      configured,
      state: this.state,
      msg: this.msg,
      latest: this.latestQuote,
      ticks: [...this.ticks]
    };
  }
  async run() {
    if (!this.getApiKey()) {
      this.state = "off";
      this.msg = "api_key missing (config or ALX_METALCHARTS_KEY)";
      return;
    }
    const every = Math.max(60, Number(this.cfg.interval_seconds ?? 360));
    while (!this.stopFlag) {
      await this.fetchPrices();
      await sleep(every * 1e3);
    }
  }
};
var ExchangeRateApiAdapter = class extends Adapter {
  name = "exchangerate";
  src = "EXCHANGERATE_API";
  snapshot = null;
  lastFetchMs = 0;
  inFlight = null;
  async fetchLatest() {
    if (this.inFlight) return this.inFlight;
    this.inFlight = (async () => {
      try {
        const url = String(this.cfg.url || "https://open.er-api.com/v6/latest/USD");
        const r = await fetch(url, {
          headers: UA,
          signal: AbortSignal.timeout(15e3)
        });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const j = await r.json();
        if (j.result !== "success" || !j.rates) {
          throw new Error("unexpected ExchangeRate-API response");
        }
        const snap = {
          baseCode: j.base_code || "USD",
          timeLastUpdateUtc: j.time_last_update_utc || (/* @__PURE__ */ new Date()).toUTCString(),
          timeNextUpdateUtc: j.time_next_update_utc || "",
          fetchedAt: (/* @__PURE__ */ new Date()).toISOString(),
          rates: j.rates
        };
        this.snapshot = snap;
        this.lastFetchMs = Date.now();
        const irr = snap.rates.IRR;
        const cny = snap.rates.CNY;
        this.ok(
          `USD/IRR ${typeof irr === "number" ? Math.round(irr).toLocaleString("en-US") : "\u2014"} \xB7 CNY ${typeof cny === "number" ? cny.toFixed(4) : "\u2014"}`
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
  async getRates(refresh2 = false) {
    const ageMs = Date.now() - this.lastFetchMs;
    if (!this.snapshot || refresh2 && ageMs > 15e3 || ageMs > 3e5) {
      await this.fetchLatest();
    }
    return {
      state: this.state,
      msg: this.msg,
      data: this.snapshot
    };
  }
  async run() {
    const every = Math.max(300, Number(this.cfg.interval_seconds ?? 1800));
    while (!this.stopFlag) {
      await this.fetchLatest();
      await sleep(every * 1e3);
    }
  }
};
function sanitizeHttpUrl(raw) {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}
var FinancialNewsAdapter = class extends Adapter {
  name = "financialnews";
  src = "FIN_NEWS";
  lastFetchMs = 0;
  lastFetchAt = null;
  fetchedCount = 0;
  activeProviders = [];
  inFlight = null;
  getNewsApiKey() {
    return this.secret("api_key", "ALX_NEWSAPI_KEY");
  }
  async fetchNewsApi(apiKey) {
    const u = new URL("https://newsapi.org/v2/everything");
    u.searchParams.set("q", 'aluminium OR aluminum OR "LME" OR alumina OR bauxite');
    u.searchParams.set("language", "en");
    u.searchParams.set("sortBy", "publishedAt");
    u.searchParams.set("pageSize", "25");
    const r = await fetch(u.toString(), {
      headers: { ...UA, "X-Api-Key": apiKey },
      signal: AbortSignal.timeout(12e3)
    });
    if (!r.ok) throw new Error(`NewsAPI HTTP ${r.status}`);
    const j = await r.json();
    if (j.status !== "ok" || !Array.isArray(j.articles)) return [];
    const out = [];
    for (const a of j.articles) {
      const title = String(a.title || "").trim();
      const url = sanitizeHttpUrl(a.url);
      if (!title || title === "[Removed]" || !url) continue;
      out.push({
        title,
        url,
        src: `NewsAPI \xB7 ${String(a.source?.name || "Wire").slice(0, 40)}`,
        ts: a.publishedAt || (/* @__PURE__ */ new Date()).toISOString(),
        summary: String(a.description || title).slice(0, 320)
      });
    }
    return out;
  }
  async fetchYahooFinanceNews() {
    const queries = ["Alcoa", "AA", "CENX", "metals"];
    const dedup = /* @__PURE__ */ new Map();
    const results = await Promise.allSettled(
      queries.map(async (q) => {
        const u = new URL("https://query1.finance.yahoo.com/v1/finance/search");
        u.searchParams.set("q", q);
        u.searchParams.set("quotesCount", "0");
        u.searchParams.set("newsCount", "8");
        const r = await fetch(u.toString(), {
          headers: UA,
          signal: AbortSignal.timeout(1e4)
        });
        if (!r.ok) return [];
        const j = await r.json();
        return j.news || [];
      })
    );
    for (const res of results) {
      if (res.status !== "fulfilled") continue;
      for (const item of res.value) {
        const title = String(item.title || "").trim();
        const url = sanitizeHttpUrl(item.link);
        if (!title || !url || dedup.has(url)) continue;
        const ts = typeof item.providerPublishTime === "number" && Number.isFinite(item.providerPublishTime) ? item.providerPublishTime : utcnow();
        dedup.set(url, {
          title,
          url,
          src: `Yahoo \xB7 ${String(item.publisher || "Finance").slice(0, 36)}`,
          ts,
          summary: title.slice(0, 300)
        });
      }
    }
    return Array.from(dedup.values());
  }
  async pullNow(force = false) {
    const newsApiKey = this.getNewsApiKey();
    const ageMs = Date.now() - this.lastFetchMs;
    if (!force && this.lastFetchMs > 0 && ageMs < 12e4) {
      return {
        newsApiConfigured: Boolean(newsApiKey),
        providers: this.activeProviders.length ? [...this.activeProviders] : ["RSS"],
        lastFetchAt: this.lastFetchAt,
        fetchedCount: this.fetchedCount
      };
    }
    if (this.inFlight) return this.inFlight;
    this.inFlight = (async () => {
      const providers = [];
      const collected = [];
      try {
        if (newsApiKey) {
          try {
            const naItems = await this.fetchNewsApi(newsApiKey);
            if (naItems.length > 0) {
              collected.push(...naItems);
              providers.push("NewsAPI.org");
            }
          } catch (e) {
            this.err(`NewsAPI fallback: ${e instanceof Error ? e.message : String(e)}`);
          }
        }
        const yfItems = await this.fetchYahooFinanceNews().catch(() => []);
        if (yfItems.length > 0) {
          collected.push(...yfItems);
          providers.push("Yahoo Finance News");
        }
        providers.push("Google News / Mining.com RSS");
        if (collected.length > 0) {
          await this.hub.publishNews(collected);
        }
        this.lastFetchMs = Date.now();
        this.lastFetchAt = (/* @__PURE__ */ new Date()).toISOString();
        this.fetchedCount = collected.length;
        this.activeProviders = providers;
        this.ok(`${collected.length} items \xB7 ${providers.join(" + ")}`);
      } catch (e) {
        this.err(e instanceof Error ? e.message : String(e));
      } finally {
        this.inFlight = null;
      }
      return {
        newsApiConfigured: Boolean(newsApiKey),
        providers: this.activeProviders.length ? [...this.activeProviders] : ["Google News / Mining.com RSS"],
        lastFetchAt: this.lastFetchAt,
        fetchedCount: this.fetchedCount
      };
    })();
    return this.inFlight;
  }
  async run() {
    const every = Math.max(180, Number(this.cfg.interval_seconds ?? 300));
    while (!this.stopFlag) {
      await this.pullNow(true);
      await sleep(every * 1e3);
    }
  }
};

// sites/gateway.ts
var UA2 = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  Accept: "application/json, text/xml, application/xml, text/html, */*"
};
var cfg = config_default;
var YAHOO_BATCH = 6;
var RSS_BATCH = 2;
var state = {};
var sourceState = (name) => state[name] ||= { last: 0, state: "idle", msg: "", count: 0 };
var hubRef = null;
var exchRef = null;
var newsRef = null;
var mcRef = null;
function getHub() {
  if (!hubRef) {
    hubRef = new Hub(cfg);
  }
  return hubRef;
}
function getExchangeRate() {
  if (!exchRef) exchRef = new ExchangeRateApiAdapter(getHub(), cfg.adapters?.exchangerate || { enabled: true });
  return exchRef;
}
function getFinancialNews() {
  if (!newsRef) newsRef = new FinancialNewsAdapter(getHub(), cfg.adapters?.financialnews || { enabled: true });
  return newsRef;
}
function getMetalCharts() {
  if (!mcRef) mcRef = new MetalChartsAdapter(getHub(), cfg.adapters?.metalcharts || {});
  return mcRef;
}
function mark(name, status, msg, count = 0) {
  const s = sourceState(name);
  s.last = Date.now();
  s.state = status;
  s.msg = msg;
  s.count = count;
}
async function guarded(name, ttlMs, fn) {
  const s = sourceState(name);
  if (s.inFlight) return s.inFlight;
  if (Date.now() - s.last < ttlMs) return;
  s.inFlight = fn().catch((e) => {
    s.last = Date.now();
    s.state = "err";
    s.msg = e instanceof Error ? e.message : String(e);
  }).finally(() => {
    s.inFlight = null;
  });
  return s.inFlight;
}
var WESTMETALL_URL = "https://www.westmetall.com/en/markdaten.php?action=table&field=LME_Al_cash";
async function pullWestmetall() {
  const hub = getHub();
  const r = await fetch(WESTMETALL_URL, { headers: UA2, signal: AbortSignal.timeout(2e4) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const rows = WestmetallAdapter.parse(await r.text());
  if (rows.length === 0) throw new Error("no rows parsed \u2014 page layout may have changed");
  await hub.publishHistory("LME_CASH", "WESTMETALL", rows.map((x) => [x[0], x[1]]));
  await hub.publishHistory("LME_3M", "WESTMETALL", rows.map((x) => [x[0], x[2]]));
  await hub.publishHistory("LME_STOCK", "WESTMETALL", rows.map((x) => [x[0], x[3]]));
  const [d, cash, m3, stk] = rows[rows.length - 1];
  for (const [iid, v] of [
    ["LME_CASH", cash],
    ["LME_3M", m3],
    ["LME_STOCK", stk]
  ]) {
    await hub.publish({ id: iid, v, ts: d, cad: "d", src: "WESTMETALL", note: "Westmetall table" });
  }
  mark("westmetall", "ok", `${rows.length} rows \xB7 last ${d}`, rows.length);
}
var FRANKFURTER = "https://api.frankfurter.dev/v1";
async function pullFrankfurter() {
  const hub = getHub();
  const s = sourceState("ecb");
  const r = await fetch(`${FRANKFURTER}/latest?from=USD&to=CNY,EUR`, {
    headers: UA2,
    signal: AbortSignal.timeout(15e3)
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = await r.json();
  if (j.rates?.CNY) {
    await hub.publish({ id: "USDCNY", v: j.rates.CNY, ts: j.date, cad: "d", src: "ECB", note: "ECB reference rate" });
  }
  if (j.rates?.EUR) {
    await hub.publish({ id: "EURUSD", v: 1 / j.rates.EUR, ts: j.date, cad: "d", src: "ECB", note: "ECB reference rate" });
  }
  if (!s.histDone) {
    const start = new Date(Date.now() - 400 * 864e5).toISOString().slice(0, 10);
    const hr = await fetch(`${FRANKFURTER}/${start}..?from=USD&to=CNY,EUR`, {
      headers: UA2,
      signal: AbortSignal.timeout(2e4)
    });
    if (hr.ok) {
      const h = await hr.json();
      const entries = Object.entries(h.rates || {}).sort((a, b) => a[0].localeCompare(b[0]));
      await hub.publishHistory(
        "USDCNY",
        "ECB",
        entries.filter(([, o]) => typeof o.CNY === "number").map(([d, o]) => [d, o.CNY])
      );
      await hub.publishHistory(
        "EURUSD",
        "ECB",
        entries.filter(([, o]) => typeof o.EUR === "number").map(([d, o]) => [d, 1 / o.EUR])
      );
      s.histDone = true;
    }
  }
  mark("ecb", "ok", `ECB reference ${j.date}`, 2);
}
async function pullYahoo() {
  const hub = getHub();
  const acfg = cfg.adapters?.yahoo || {};
  const symbols = acfg.symbols || {};
  const scales = acfg.scale || {};
  const entries = Object.entries(symbols);
  if (entries.length === 0) {
    mark("yahoo", "off", "no symbols configured");
    return;
  }
  const s = sourceState("yahoo");
  const first = !s.histDone;
  const start = (s.cursor ?? 0) % entries.length;
  const batch = [...entries.slice(start, start + YAHOO_BATCH), ...entries.slice(0, Math.max(0, start + YAHOO_BATCH - entries.length))];
  s.cursor = (start + batch.length) % entries.length;
  let n = 0;
  for (const [iid, sym] of batch) {
    try {
      const scale = Number(scales[iid] ?? 1);
      const r = await fetch(
        `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=${first ? "1y" : "5d"}&interval=${first ? "1d" : "5m"}`,
        { headers: UA2, signal: AbortSignal.timeout(12e3) }
      );
      if (!r.ok) continue;
      const j = await r.json();
      const res = j.chart?.result?.[0];
      const meta = res?.meta;
      if (first && Array.isArray(res?.timestamp)) {
        const closes = res.indicators?.quote?.[0]?.close || [];
        const pts = [];
        for (let i = 0; i < res.timestamp.length; i++) {
          const c = closes[i];
          if (typeof c === "number" && Number.isFinite(c)) {
            pts.push([new Date(res.timestamp[i] * 1e3).toISOString().slice(0, 10), Number((c * scale).toFixed(4))]);
          }
        }
        if (pts.length > 0) await hub.publishHistory(iid, "YAHOO", pts);
        s.histCount = (s.histCount ?? 0) + 1;
      }
      if (meta && typeof meta.regularMarketPrice === "number") {
        const opens = (res?.indicators?.quote?.[0]?.open || []).filter((x) => typeof x === "number");
        const lastOpen = opens.length > 0 ? opens[opens.length - 1] : void 0;
        await hub.publish({
          id: iid,
          v: Number((meta.regularMarketPrice * scale).toFixed(4)),
          ts: meta.regularMarketTime ?? utcnow(),
          open: lastOpen !== void 0 ? Number((lastOpen * scale).toFixed(4)) : void 0,
          high: typeof meta.regularMarketDayHigh === "number" ? Number((meta.regularMarketDayHigh * scale).toFixed(4)) : void 0,
          low: typeof meta.regularMarketDayLow === "number" ? Number((meta.regularMarketDayLow * scale).toFixed(4)) : void 0,
          prev: typeof meta.chartPreviousClose === "number" ? Number((meta.chartPreviousClose * scale).toFixed(4)) : void 0,
          delayed: true,
          cad: hub.instruments[iid]?.freq === "d" ? "d" : "rt",
          src: "YAHOO",
          note: `Yahoo Finance (${sym})`
        });
        n++;
      }
    } catch {
    }
  }
  if ((s.histCount ?? 0) >= entries.length) s.histDone = true;
  mark("yahoo", n > 0 ? "ok" : "err", `${n}/${batch.length} symbols (delayed, batch ${start + 1}-${start + batch.length}/${entries.length})`, n);
}
var SHFE_HEADERS = { ...UA2, Referer: "https://finance.sina.com.cn" };
async function shfeKLine(sym) {
  const r = await fetch(
    `https://stock2.finance.sina.com.cn/futures/api/jsonp.php/var%20_${sym}=/InnerFuturesNewService.getDailyKLine?symbol=${encodeURIComponent(sym)}`,
    { headers: SHFE_HEADERS, signal: AbortSignal.timeout(12e3) }
  );
  if (!r.ok) return [];
  const txt = await r.text();
  const start = txt.indexOf("[");
  const end = txt.lastIndexOf("]");
  if (start < 0 || end <= start) return [];
  const arr = JSON.parse(txt.slice(start, end + 1));
  const pts = [];
  for (const row of arr.slice(-400)) {
    const v = Number(row.c);
    if (row.d && /^\d{4}-\d{2}-\d{2}/.test(row.d) && Number.isFinite(v) && v > 0) pts.push([row.d.slice(0, 10), v]);
  }
  return pts;
}
async function shfeWarrant(code, iid, first, label) {
  const hub = getHub();
  const pageSize = first ? 120 : 5;
  const url = `https://datacenter-web.eastmoney.com/api/data/v1/get?reportName=RPT_FUTU_STOCKDATA&columns=SECURITY_CODE,TRADE_DATE,ON_WARRANT_NUM&filter=(SECURITY_CODE%20in%20(%22${code}%22))&pageNumber=1&pageSize=${pageSize}&sortColumns=TRADE_DATE&sortTypes=-1`;
  const wr = await fetch(url, { headers: UA2, signal: AbortSignal.timeout(12e3) });
  if (!wr.ok) return 0;
  const wj = await wr.json();
  const rows = (wj.result?.data || []).filter(
    (x) => x.SECURITY_CODE === code && typeof x.ON_WARRANT_NUM === "number" && x.TRADE_DATE
  );
  if (rows.length === 0) return 0;
  const ordered = [...rows].sort((a, b) => String(a.TRADE_DATE).localeCompare(String(b.TRADE_DATE)));
  if (first) {
    await hub.publishHistory(
      iid,
      "SHFE",
      ordered.map((x) => [String(x.TRADE_DATE).slice(0, 10), x.ON_WARRANT_NUM])
    );
  }
  const latest = ordered[ordered.length - 1];
  const res = await hub.publish({
    id: iid,
    v: latest.ON_WARRANT_NUM,
    ts: String(latest.TRADE_DATE).slice(0, 10),
    cad: "d",
    src: "SHFE",
    note: label
  });
  return res.ok ? 1 : 0;
}
async function pullShfe() {
  const hub = getHub();
  const s = sourceState("shfe");
  const first = !s.histDone;
  let updated = 0;
  {
    const [alHist, aoHist] = await Promise.all([shfeKLine("AL0").catch(() => []), shfeKLine("AO0").catch(() => [])]);
    if (alHist.length > 0) await hub.publishHistory("SHFE_AL", "SHFE", alHist);
    if (aoHist.length > 0) await hub.publishHistory("SHFE_AO", "SHFE", aoHist);
  }
  const r = await fetch("https://hq.sinajs.cn/list=nf_AL0,nf_AO0", { headers: SHFE_HEADERS, signal: AbortSignal.timeout(12e3) });
  if (!r.ok) throw new Error(`Sina HTTP ${r.status}`);
  const text = await r.text();
  const map = { nf_AL0: "SHFE_AL", nf_AO0: "SHFE_AO" };
  const numOrUndef = (v) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : void 0;
  };
  for (const line of text.split(/\r?\n/)) {
    const m = /hq_str_(nf_\w+)="([^"]*)"/.exec(line);
    if (!m || !map[m[1]]) continue;
    const iid = map[m[1]];
    const f = m[2].split(",");
    const last = Number(f[8]);
    if (!Number.isFinite(last) || last <= 0) continue;
    let tsEpoch = utcnow();
    const hhmmss = (f[1] || "").trim();
    const dStr = (f[17] || "").trim();
    if (/^\d{6}$/.test(hhmmss) && /^\d{4}-\d{2}-\d{2}$/.test(dStr)) {
      const ms = Date.parse(`${dStr}T${hhmmss.slice(0, 2)}:${hhmmss.slice(2, 4)}:${hhmmss.slice(4, 6)}+08:00`);
      if (Number.isFinite(ms)) tsEpoch = Math.min(ms / 1e3, utcnow());
    }
    await hub.publish({
      id: iid,
      v: last,
      ts: tsEpoch,
      open: numOrUndef(f[2]),
      high: numOrUndef(f[3]),
      low: numOrUndef(f[4]),
      bid: numOrUndef(f[6]),
      ask: numOrUndef(f[7]),
      prev: numOrUndef(f[10]),
      cad: "rt",
      src: "SHFE",
      note: `Sina SHFE ${m[1].replace("nf_", "")}`
    });
    updated++;
  }
  updated += await shfeWarrant("AO", "AO_WARRANT", true, "SHFE Alumina On-Warrant Inventory (Eastmoney)").catch(() => 0);
  updated += await shfeWarrant("AL", "SHFE_STOCK", true, "SHFE Aluminium On-Warrant Inventory (Eastmoney)").catch(() => 0);
  s.histDone = true;
  mark("shfe", "ok", `${updated} SHFE series updated`, updated);
}
async function pullSinaLme() {
  const hub = getHub();
  const r = await fetch("https://hq.sinajs.cn/list=hf_AHD", { headers: SHFE_HEADERS, signal: AbortSignal.timeout(12e3) });
  if (!r.ok) throw new Error(`Sina HTTP ${r.status}`);
  const m = /hq_str_hf_AHD="([^"]*)"/.exec(await r.text());
  if (!m || !m[1]) throw new Error("empty hf_AHD payload");
  const f = m[1].split(",");
  const numOr = (i) => {
    const v = Number(f[i]);
    return Number.isFinite(v) && v > 0 ? v : void 0;
  };
  const last = numOr(0);
  if (last === void 0) throw new Error("missing LME aluminium last price");
  const dStr = (f[12] || "").trim();
  const tStr = (f[6] || "").trim();
  let ts = utcnow();
  if (/^\d{4}-\d{2}-\d{2}$/.test(dStr) && /^\d{2}:\d{2}:\d{2}$/.test(tStr)) {
    const ms = Date.parse(`${dStr}T${tStr}+08:00`);
    if (Number.isFinite(ms)) ts = Math.min(ms / 1e3, utcnow());
  }
  await hub.publish({
    id: "LME_3M",
    v: last,
    ts,
    bid: numOr(2),
    ask: numOr(3),
    high: numOr(4),
    low: numOr(5),
    open: numOr(8),
    prev: numOr(7),
    cad: "rt",
    delayed: true,
    src: "SINA",
    note: "Sina LME aluminium (hf_AHD, ~15-min delayed)"
  });
  mark("sina_lme", "ok", `LME Al ${last} \xB7 ${dStr} ${tStr}`, 1);
}
function splitCsvLine(line) {
  const out = [];
  let cur = "";
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (q && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else q = !q;
    } else if (ch === "," && !q) {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  out.push(cur);
  return out;
}
async function pullTreasury() {
  const hub = getHub();
  const s = sourceState("treasury");
  const yr = (/* @__PURE__ */ new Date()).getUTCFullYear();
  const url = `https://home.treasury.gov/resource-center/data-chart-center/interest-rates/daily-treasury-rates.csv/${yr}/all?type=daily_treasury_yield_curve&field_tdr_date_value=${yr}&page&_format=csv`;
  const r = await fetch(url, { headers: UA2, signal: AbortSignal.timeout(2e4) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const lines = (await r.text()).replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) throw new Error("empty Treasury CSV");
  const head = splitCsvLine(lines[0]).map((h) => h.trim().replace(/^"|"$/g, ""));
  const dIdx = head.indexOf("Date");
  const y10Idx = head.indexOf("10 Yr");
  if (dIdx < 0 || y10Idx < 0) throw new Error("unexpected Treasury CSV columns");
  const pts = [];
  for (const line of lines.slice(1)) {
    const row = splitCsvLine(line);
    const dm = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec((row[dIdx] || "").trim());
    const v2 = Number((row[y10Idx] || "").trim());
    if (dm && Number.isFinite(v2)) pts.push([`${dm[3]}-${dm[1]}-${dm[2]}`, v2]);
  }
  if (pts.length === 0) throw new Error("no 10Y points parsed");
  pts.sort((a, b) => a[0].localeCompare(b[0]));
  await hub.publishHistory("UST10", "TREASURY", pts);
  s.histDone = true;
  const [d, v] = pts[pts.length - 1];
  await hub.publish({
    id: "UST10",
    v,
    ts: d,
    cad: "d",
    src: "TREASURY",
    note: "US Treasury daily yield curve (10 Yr)"
  });
  mark("treasury", "ok", `${pts.length} rows \xB7 10Y ${v}% (${d})`, pts.length);
}
async function pullFedRate() {
  const hub = getHub();
  const s = sourceState("fedrate");
  const start = new Date(Date.now() - 400 * 864e5).toISOString().slice(0, 10);
  const end = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  try {
    const nr = await fetch(
      `https://markets.newyorkfed.org/api/rates/unsecured/effr/search.json?startDate=${start}&endDate=${end}`,
      { headers: UA2, signal: AbortSignal.timeout(15e3) }
    );
    if (!nr.ok) throw new Error(`NYSE HTTP ${nr.status}`);
    const nj = await nr.json();
    const pts = [];
    let target = "";
    for (const r of nj.refRates || []) {
      if (!r.effectiveDate || typeof r.percentRate !== "number") continue;
      pts.push([r.effectiveDate.slice(0, 10), r.percentRate]);
      if (r.effectiveDate.slice(0, 10) >= end.slice(0, 8) && !target && typeof r.targetRateFrom === "number") {
        target = `${r.targetRateFrom}\u2013${r.targetRateTo}`;
      }
    }
    if (pts.length === 0) throw new Error("no EFFR rows");
    pts.sort((a, b) => a[0].localeCompare(b[0]));
    await hub.publishHistory("US_FFR", "NYFED", pts);
    s.histDone = true;
    const [d, v] = pts[pts.length - 1];
    await hub.publish({
      id: "US_FFR",
      v,
      ts: d,
      cad: "d",
      src: "NYFED",
      note: `NY Fed EFFR${target ? ` (target ${target}%)` : ""}`
    });
    mark("fedrate", "ok", `EFFR ${v}% (${d})${target ? ` \xB7 target ${target}%` : ""}`, pts.length);
    return;
  } catch (e) {
    mark("fedrate", "err", `NY Fed failed: ${e instanceof Error ? e.message : String(e)} \u2014 trying FRED`);
  }
  await pullFred();
}
async function pullFred() {
  const hub = getHub();
  const s = sourceState("fedrate");
  const start = new Date(Date.now() - 400 * 864e5).toISOString().slice(0, 10);
  const r = await fetch(`https://fred.stlouisfed.org/graph/fredgraph.csv?id=DFF&cosd=${start}`, {
    headers: UA2,
    signal: AbortSignal.timeout(2e4)
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const lines = (await r.text()).replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) throw new Error("empty FRED CSV");
  const pts = [];
  for (const line of lines.slice(1)) {
    const [d2, v2] = line.split(",");
    const n = Number((v2 || "").trim());
    if (/^\d{4}-\d{2}-\d{2}$/.test((d2 || "").trim()) && Number.isFinite(n)) pts.push([(d2 || "").trim(), n]);
  }
  if (pts.length === 0) throw new Error("no DFF rows parsed");
  pts.sort((a, b) => a[0].localeCompare(b[0]));
  await hub.publishHistory("US_FFR", "FRED", pts);
  s.histDone = true;
  const [d, v] = pts[pts.length - 1];
  await hub.publish({ id: "US_FFR", v, ts: d, cad: "d", src: "FRED", note: "FRED DFF (effective federal funds rate)" });
  mark("fedrate", "ok", `FRED DFF ${v}% (${d})`, pts.length);
}
async function pullBdi() {
  const hub = getHub();
  const url = "https://quote.cnbc.com/quote-html-webservice/restQuote/symbolType/symbol?symbols=.BADI&requestMethod=itv&noform=1&partnerId=2&fund=1&exthrs=1&output=json&events=1";
  const r = await fetch(url, { headers: UA2, signal: AbortSignal.timeout(15e3) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = await r.json();
  const q = j.FormattedQuoteResult?.FormattedQuote?.[0];
  const n = (s) => {
    if (!s) return void 0;
    const v = Number(s.replace(/,/g, ""));
    return Number.isFinite(v) ? v : void 0;
  };
  const last = n(q?.last);
  if (last === void 0) throw new Error("missing .BADI last");
  const ts = q?.last_time && /^\d{4}-\d{2}-\d{2}/.test(q.last_time) ? q.last_time.slice(0, 10) : utcnow();
  await hub.publish({
    id: "BDI",
    v: last,
    ts,
    open: n(q?.open),
    high: n(q?.high),
    low: n(q?.low),
    prev: n(q?.previous_day_closing),
    cad: "d",
    src: "CNBC",
    note: "Baltic Dry Index (CNBC .BADI)"
  });
  mark("cnbc", "ok", `BDI ${last} \xB7 ${ts}`, 1);
}
var TGJU_MAP = { price_dollar_rl: "IRR_FREE", ice_transfer_usd_sell: "IRR_CEX" };
var TGJU_SCALE = 0.1;
async function pullTgju() {
  const hub = getHub();
  const s = sourceState("tgju");
  if (!s.histDone) {
    for (const [slug, iid] of Object.entries(TGJU_MAP)) {
      try {
        const hr = await fetch(
          `https://api.tgju.org/v1/market/indicator/summary-table-data/${encodeURIComponent(slug)}?lang=fa&length=120`,
          { headers: UA2, signal: AbortSignal.timeout(12e3) }
        );
        if (!hr.ok) continue;
        const hj = await hr.json();
        const pts = [];
        for (const row of hj.data || []) {
          const rawClose = row[3] ?? row[0];
          const v = Number(String(rawClose || "").replace(/,/g, "")) * TGJU_SCALE;
          const d = String(row[6] || "").replace(/\//g, "-").slice(0, 10);
          if (/^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(v) && v > 0) pts.push([d, Math.round(v)]);
        }
        if (pts.length > 0) await hub.publishHistory(iid, "TGJU", pts.sort((a, b) => a[0].localeCompare(b[0])));
      } catch {
      }
    }
    s.histDone = true;
  }
  const r = await fetch("https://call1.tgju.org/ajax.json", { headers: UA2, signal: AbortSignal.timeout(12e3) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = await r.json();
  const cur = j.current || {};
  let n = 0;
  for (const [slug, iid] of Object.entries(TGJU_MAP)) {
    const entry = cur[slug];
    if (!entry || entry.p === void 0) continue;
    const v = Number(String(entry.p).replace(/,/g, "")) * TGJU_SCALE;
    if (!Number.isFinite(v) || v <= 0) continue;
    let tsVal = utcnow();
    if (entry.ts && /^\d{4}-\d{2}-\d{2}/.test(entry.ts)) {
      const dPart = entry.ts.slice(0, 10);
      const tPart = entry.ts.slice(11, 19);
      if (/^\d{2}:\d{2}:\d{2}$/.test(tPart) && tPart !== "00:00:00") {
        const ms = Date.parse(`${dPart}T${tPart}+03:30`);
        tsVal = Number.isFinite(ms) ? Math.min(ms / 1e3, utcnow()) : dPart;
      } else {
        tsVal = dPart;
      }
    }
    await hub.publish({ id: iid, v: Math.round(v), ts: tsVal, cad: "d", src: "TGJU", note: `TGJU ${slug}` });
    n++;
  }
  mark("tgju", "ok", `${n} rates (IRT)`, n);
}
async function pullRss() {
  const hub = getHub();
  const acfg = cfg.adapters?.rss || {};
  const feeds = acfg.feeds || [];
  const include = (acfg.include_keywords || []).map((k) => k.toLowerCase());
  const s = sourceState("rss");
  const start = feeds.length ? (s.cursor ?? 0) % feeds.length : 0;
  let total = 0;
  let okFeeds = 0;
  let tried = 0;
  while (feeds.length && tried < Math.min(feeds.length, RSS_BATCH + 3) && okFeeds < RSS_BATCH) {
    const f = feeds[(start + tried) % feeds.length];
    tried++;
    try {
      const r = await fetch(f.url, { headers: UA2, signal: AbortSignal.timeout(15e3) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      let items = RssAdapter.parse(await r.text(), f.name || "rss");
      if (include.length > 0) {
        items = items.filter((n) => include.some((k) => `${n.title || ""} ${n.summary || ""}`.toLowerCase().includes(k)));
      }
      if (items.length > 0) {
        await hub.publishNews(items);
        total += items.length;
        okFeeds++;
      }
    } catch {
    }
  }
  if (feeds.length) s.cursor = (start + tried) % feeds.length;
  mark("rss", total > 0 ? "ok" : "err", `${okFeeds}/${tried} feeds tried \xB7 ${total} items`, total);
}
async function pullNews() {
  const fn = getFinancialNews();
  const meta = await fn.pullNow(true);
  mark("financialnews", meta.fetchedCount > 0 ? "ok" : "err", `${meta.fetchedCount} items \xB7 ${meta.providers.join(" + ")}`, meta.fetchedCount);
}
async function pullExchangeRate() {
  const er = getExchangeRate();
  const res = await er.getRates(true);
  mark("exchangerate", res.state === "ok" ? "ok" : res.state === "err" ? "err" : "off", res.msg || "", 0);
}
async function pullMetalCharts() {
  const mc = getMetalCharts();
  await mc.fetchPrices();
  const st = mc.status();
  mark("metalcharts", st.state === "ok" ? "ok" : st.state === "err" ? "err" : "off", st.msg, st.count);
}
var SOURCES = [
  { name: "westmetall", ttl: 15 * 6e4, pull: pullWestmetall },
  { name: "sina_lme", ttl: 6e4, pull: pullSinaLme },
  { name: "shfe", ttl: 2 * 6e4, pull: pullShfe },
  { name: "tgju", ttl: 10 * 6e4, pull: pullTgju },
  { name: "treasury", ttl: 30 * 6e4, pull: pullTreasury },
  { name: "fedrate", ttl: 30 * 6e4, pull: pullFedRate },
  { name: "cnbc", ttl: 30 * 6e4, pull: pullBdi },
  { name: "ecb", ttl: 30 * 6e4, pull: pullFrankfurter },
  { name: "yahoo", ttl: 3 * 6e4, pull: pullYahoo },
  { name: "rss", ttl: 10 * 6e4, pull: pullRss },
  { name: "financialnews", ttl: 10 * 6e4, pull: pullNews },
  { name: "exchangerate", ttl: 10 * 6e4, pull: pullExchangeRate },
  { name: "metalcharts", ttl: 6 * 6e4, pull: pullMetalCharts }
];
var CACHE_URL = "https://alx.internal/state-v1";
var BUDGET = 16;
var dbReady = false;
function d1(env) {
  return env?.DB ?? null;
}
var COST = {
  westmetall: 1,
  sina_lme: 1,
  shfe: 6,
  treasury: 1,
  fedrate: 1,
  cnbc: 1,
  ecb: 3,
  yahoo: YAHOO_BATCH + 1,
  tgju: 4,
  rss: RSS_BATCH + 3,
  financialnews: 4,
  exchangerate: 1,
  metalcharts: 1
};
var fetchBudget = BUDGET;
var origFetch = typeof globalThis.fetch === "function" ? globalThis.fetch.bind(globalThis) : null;
var fetchPatched = false;
function patchFetchCounter() {
  if (fetchPatched || !origFetch) return;
  fetchPatched = true;
  globalThis.fetch = ((input, init) => {
    if (fetchBudget <= 0) return Promise.reject(new Error("subrequest budget exhausted for this invocation"));
    fetchBudget -= 1;
    return origFetch(input, init);
  });
}
function edgeCache() {
  const c = globalThis.caches?.default;
  return c ?? null;
}
var cacheDiag = { supported: false, d1: "none", reads: 0, hits: 0, writes: 0, lastWriteOk: false, err: "" };
async function readCache() {
  try {
    const c = edgeCache();
    cacheDiag.supported = Boolean(c);
    if (!c) return null;
    cacheDiag.reads += 1;
    const r = await c.match(CACHE_URL);
    if (!r) return null;
    const doc = await r.json();
    cacheDiag.hits += 1;
    return doc;
  } catch (e) {
    cacheDiag.err = e instanceof Error ? e.message : String(e);
    return null;
  }
}
async function readState(env) {
  const db = d1(env);
  cacheDiag.d1 = db ? cacheDiag.d1 : "none";
  if (db) {
    try {
      if (!dbReady) {
        await db.prepare("CREATE TABLE IF NOT EXISTS alx_state (k TEXT PRIMARY KEY, v TEXT NOT NULL, ts INTEGER NOT NULL)").run();
        dbReady = true;
      }
      cacheDiag.reads += 1;
      const row = await db.prepare("SELECT v FROM alx_state WHERE k = ?").bind("v1").first();
      if (row?.v) {
        cacheDiag.hits += 1;
        cacheDiag.d1 = "hit";
        return JSON.parse(row.v);
      }
      cacheDiag.d1 = "miss";
      return null;
    } catch (e) {
      cacheDiag.d1 = "error";
      cacheDiag.err = `d1 read: ${e instanceof Error ? e.message : String(e)}`;
    }
  }
  return readCache();
}
async function writeState(env, doc) {
  const db = d1(env);
  if (db) {
    try {
      if (!dbReady) {
        await db.prepare("CREATE TABLE IF NOT EXISTS alx_state (k TEXT PRIMARY KEY, v TEXT NOT NULL, ts INTEGER NOT NULL)").run();
        dbReady = true;
      }
      await db.prepare("INSERT INTO alx_state (k, v, ts) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, ts = excluded.ts").bind("v1", JSON.stringify(doc), Date.now()).run();
      cacheDiag.writes += 1;
      cacheDiag.lastWriteOk = true;
      cacheDiag.d1 = "write-ok";
      return;
    } catch (e) {
      cacheDiag.d1 = "write-error";
      cacheDiag.err = `d1 write: ${e instanceof Error ? e.message : String(e)}`;
    }
  }
  await writeCache(doc);
}
async function writeCache(doc) {
  const c = edgeCache();
  cacheDiag.supported = Boolean(c);
  if (!c) return;
  try {
    await c.put(
      CACHE_URL,
      new Response(JSON.stringify(doc), {
        headers: { "content-type": "application/json", "cache-control": "max-age=86400" }
      })
    );
    cacheDiag.writes += 1;
    cacheDiag.lastWriteOk = true;
  } catch (e) {
    cacheDiag.lastWriteOk = false;
    cacheDiag.err = e instanceof Error ? e.message : String(e);
  }
}
function serializeState() {
  const hub = getHub();
  const quotes = [];
  for (const per of Object.values(hub.snapshot())) {
    for (const q of Object.values(per)) quotes.push(q);
  }
  const history = {};
  for (const id of hub.store.idsWithHistory()) {
    const pts = hub.store.history(id, 400);
    if (pts.length === 0) continue;
    history[id] = { src: pts[pts.length - 1][2] || "GATEWAY", points: pts.map((p) => [p[0], p[1]]) };
  }
  const sources = {};
  for (const s of SOURCES) {
    const st = sourceState(s.name);
    sources[s.name] = {
      last: st.last,
      cursor: st.cursor,
      histDone: st.histDone,
      histCount: st.histCount,
      state: st.state,
      msg: st.msg,
      count: st.count
    };
  }
  return { savedAt: Date.now(), sources, quotes, history, news: hub.store.news(200) };
}
async function hydrateState(doc) {
  const hub = getHub();
  for (const [name, s] of Object.entries(doc.sources || {})) {
    const st = sourceState(name);
    st.last = s.last || 0;
    st.cursor = s.cursor;
    st.histDone = s.histDone;
    st.histCount = s.histCount;
    if (s.state === "ok" || s.state === "err" || s.state === "off") st.state = s.state;
    if (s.msg) st.msg = s.msg;
    if (s.count) st.count = s.count;
  }
  for (const id of Object.keys(doc.history || {})) {
    const h = doc.history[id];
    if (!h || !Array.isArray(h.points) || h.points.length === 0) continue;
    await hub.publishHistory(id, h.src || "GATEWAY", h.points.map((p) => [String(p[0]), Number(p[1])]));
  }
  for (const q of doc.quotes || []) {
    await hub.publish({ ...q, force: true });
  }
  if (Array.isArray(doc.news) && doc.news.length > 0) {
    await hub.publishNews(doc.news);
  }
}
async function refresh(env, opts = {}) {
  applyEnv(env);
  patchFetchCounter();
  fetchBudget = BUDGET;
  const doc = await readState(env);
  if (doc) await hydrateState(doc);
  const now = Date.now();
  const due = SOURCES.filter((s) => opts.force || now - sourceState(s.name).last > s.ttl).sort(
    (a, b) => sourceState(a.name).last - sourceState(b.name).last
  );
  const picked = [];
  let spent = 0;
  for (const s of due) {
    const cost = COST[s.name] ?? 2;
    if (spent + cost > BUDGET - 2) continue;
    spent += cost;
    picked.push(s);
  }
  await Promise.allSettled(picked.map((s) => guarded(s.name, opts.force ? 0 : s.ttl, s.pull)));
  try {
    await writeState(env, serializeState());
  } catch {
  }
}
function statusMap() {
  const out = {};
  const describe = (name) => {
    const s = sourceState(name);
    return {
      state: s.state === "idle" ? "ok" : s.state,
      msg: s.msg,
      count: s.count,
      last: s.last ? new Date(s.last).toISOString() : null
    };
  };
  out.bloomberg = {
    state: "off",
    msg: "blpapi requires a desktop Bloomberg Terminal (not available on this host)",
    count: 0,
    last: null
  };
  for (const s of SOURCES) out[s.name] = describe(s.name);
  const mc = getMetalCharts().status();
  out.metalcharts = { state: mc.state === "idle" ? "off" : mc.state, msg: mc.msg, count: mc.count, last: mc.last };
  out.financialnews = describe("financialnews");
  return out;
}
function snapshotQuotes() {
  const hub = getHub();
  const snap = hub.snapshot();
  const out = [];
  for (const per of Object.values(snap)) {
    for (const q of Object.values(per)) out.push(q);
  }
  return out;
}
function allHistory(days = 400) {
  const hub = getHub();
  const out = {};
  for (const iid of hub.store.idsWithHistory()) {
    const pts = hub.store.history(iid, days);
    if (pts.length > 0) out[iid] = pts.map((p) => [p[0], p[1]]);
  }
  return out;
}

// src/utils/sentiment.ts
var POSITIVE_LEXICON = [
  { term: "surge", weight: 2.3, re: /\bsurg(e|es|ed|ing)\b/i },
  { term: "soar", weight: 2.3, re: /\bsoar(s|ed|ing)?\b/i },
  { term: "record high", weight: 2.4, re: /\brecord\s+high\b/i },
  { term: "rally", weight: 2, re: /\brall(y|ies|ied|ying)\b/i },
  { term: "shortage", weight: 2.1, re: /\bshortage(s)?\b/i },
  { term: "deficit", weight: 2, re: /\bdeficit(s)?\b/i },
  { term: "outage", weight: 1.9, re: /\boutage(s)?\b/i },
  { term: "disrupt", weight: 1.7, re: /\bdisrupt(ion|ions|ed|ing|s)?\b/i },
  { term: "strike", weight: 1.6, re: /\bstrike(s|d|ing)?\b/i },
  { term: "tight", weight: 1.6, re: /\btight(en|ening|ness|er)?\b/i },
  { term: "sanction", weight: 1.6, re: /\bsanction(s|ed|ing)?\b/i },
  { term: "tariff", weight: 1.4, re: /\btariff(s)?\b/i },
  { term: "jump", weight: 1.7, re: /\bjump(s|ed|ing)?\b/i },
  { term: "spike", weight: 1.7, re: /\bspike(s|d|ing)?\b/i },
  { term: "rebound", weight: 1.5, re: /\brebound(s|ed|ing)?\b/i },
  { term: "boost", weight: 1.5, re: /\bboost(s|ed|ing)?\b/i },
  { term: "bullish", weight: 2.1, re: /\bbullish\b/i },
  { term: "optimism", weight: 1.8, re: /\boptimis(m|tic)\b/i },
  { term: "upside", weight: 1.5, re: /\bupside\b/i },
  { term: "undervalued", weight: 1.4, re: /\bundervalued\b/i },
  { term: "strong", weight: 1.3, re: /\bstrong(er|est|ly)?\b/i },
  { term: "rise", weight: 1.3, re: /\bris(e|es|en|ing)|rose\b/i },
  { term: "gain", weight: 1.3, re: /\bgain(s|ed|ing)?\b/i },
  { term: "climb", weight: 1.4, re: /\bclimb(s|ed|ing)?\b/i },
  { term: "expand", weight: 1.2, re: /\bexpand(s|ed|ing)?|expansion\b/i },
  { term: "demand", weight: 1, re: /\b(rising|higher|strong|growing|robust)\s+demand\b/i },
  { term: "beat", weight: 1.4, re: /\bbeat(s|ing)?\b/i },
  { term: "upgrade", weight: 1.5, re: /\bupgrade(s|d|ing)?\b/i },
  { term: "cut", weight: 1.2, re: /\b(output|supply|production|capacity|rate)\s+cut(s)?\b/i },
  { term: "record", weight: 1.2, re: /\brecord\b/i },
  { term: "\u0627\u0641\u0632\u0627\u06CC\u0634", weight: 1.5, re: /افزایش/ },
  { term: "\u0631\u0634\u062F", weight: 1.5, re: /رشد/ },
  { term: "\u062C\u0647\u0634", weight: 2.2, re: /جهش/ },
  { term: "\u06A9\u0645\u0628\u0648\u062F", weight: 2, re: /کمبود/ },
  { term: "\u062A\u0648\u0642\u0641", weight: 1.7, re: /توقف/ },
  { term: "\u062A\u062D\u0631\u06CC\u0645", weight: 1.6, re: /تحریم/ },
  { term: "\u0635\u0639\u0648\u062F\u06CC", weight: 1.9, re: /صعودی/ }
];
var NEGATIVE_LEXICON = [
  { term: "plunge", weight: -2.4, re: /\bplung(e|es|ed|ing)\b/i },
  { term: "crash", weight: -2.5, re: /\bcrash(es|ed|ing)?\b/i },
  { term: "collapse", weight: -2.4, re: /\bcollaps(e|es|ed|ing)\b/i },
  { term: "slump", weight: -2, re: /\bslump(s|ed|ing)?\b/i },
  { term: "tumble", weight: -2, re: /\btumbl(e|es|ed|ing)\b/i },
  { term: "selloff", weight: -2.1, re: /\bsell-?off(s)?\b/i },
  { term: "surplus", weight: -2, re: /\bsurplus(es)?\b/i },
  { term: "oversupply", weight: -2.1, re: /\boversuppl(y|ied)\b/i },
  { term: "glut", weight: -2, re: /\bglut(s)?\b/i },
  { term: "overflow", weight: -1.8, re: /\boverflow(s|ed|ing)?\b/i },
  { term: "inventory build", weight: -1.8, re: /\binventory\s+build\b/i },
  { term: "bearish", weight: -2.1, re: /\bbearish\b/i },
  { term: "pessimism", weight: -1.8, re: /\bpessimis(m|tic)\b/i },
  { term: "recession", weight: -2, re: /\brecession(ary)?\b/i },
  { term: "slowdown", weight: -1.7, re: /\bslowdown(s)?|slowing\b/i },
  { term: "drop", weight: -1.5, re: /\bdrop(s|ped|ping)?\b/i },
  { term: "fall", weight: -1.4, re: /\bfall(s|ing|en)?|fell\b/i },
  { term: "decline", weight: -1.5, re: /\bdeclin(e|es|ed|ing)\b/i },
  { term: "sink", weight: -1.6, re: /\bsink(s|ing)?|sank\b/i },
  { term: "retreat", weight: -1.3, re: /\bretreat(s|ed|ing)?\b/i },
  { term: "weak", weight: -1.4, re: /\bweak(er|est|en|ening|ness)?\b/i },
  { term: "headwind", weight: -1.5, re: /\bheadwind(s)?\b/i },
  { term: "pressure", weight: -1.2, re: /\b(downward\s+)?pressure(s|d)?\b/i },
  { term: "downside", weight: -1.5, re: /\bdownside\b/i },
  { term: "overvalued", weight: -1.4, re: /\bovervalued\b/i },
  { term: "downgrade", weight: -1.6, re: /\bdowngrade(s|d|ing)?\b/i },
  { term: "loss", weight: -1.3, re: /\bloss(es)?\b/i },
  { term: "warning", weight: -1.3, re: /\bwarn(s|ed|ing)?\b/i },
  { term: "risk", weight: -0.7, re: /\b(downside|supply|recession)\s+risk(s)?\b/i },
  { term: "\u06A9\u0627\u0647\u0634", weight: -1.5, re: /کاهش/ },
  { term: "\u0627\u0641\u062A", weight: -1.6, re: /افت/ },
  { term: "\u0645\u0627\u0632\u0627\u062F", weight: -2, re: /مازاد/ },
  { term: "\u0631\u06A9\u0648\u062F", weight: -2.1, re: /رکود/ },
  { term: "\u0633\u0642\u0648\u0637", weight: -2.4, re: /سقوط/ },
  { term: "\u0646\u0632\u0648\u0644\u06CC", weight: -1.9, re: /نزولی/ }
];
var NEGATION_RE = /\b(not|no|never|without|fails?\s+to|easing|avoids?|unlikely|halts?)\b|بدون|عدم/i;
var INTENSIFIER_RE = /\b(sharp(ly)?|major|severe(ly)?|massive(ly)?|steep(ly)?|strong(ly)?|dramatic(ally)?|rapid(ly)?)\b|شدید|چشمگیر|ناگهانی/i;
var DOMAIN_BOOST_RE = /\b(lme|alumin(i)?um|alumina|bauxite|smelter|shfe|cbam|alcoa|century aluminum|rusal)\b|آلومینیوم|آلومینا|بوکسیت|لندن/i;
function scoreHeadlineSentiment(title, summary = "") {
  const cleanTitle = String(title || "").trim();
  const cleanSummary = String(summary || "").trim();
  if (!cleanTitle && !cleanSummary) {
    return { score: 0, index: 0, label: "neutral", confidence: 0, matchedTerms: [] };
  }
  let raw = 0;
  let absWeight = 0;
  const matched = [];
  const scanText = (text, multiplier) => {
    if (!text) return;
    const allEntries = [...POSITIVE_LEXICON, ...NEGATIVE_LEXICON];
    for (const entry of allEntries) {
      const m = entry.re.exec(text);
      if (!m) continue;
      const start = Math.max(0, m.index - 28);
      const preceding = text.slice(start, m.index);
      const negated = NEGATION_RE.test(preceding);
      const intensified = INTENSIFIER_RE.test(preceding);
      const factor = (negated ? -0.75 : 1) * (intensified ? 1.35 : 1) * multiplier;
      const contribution = entry.weight * factor;
      raw += contribution;
      absWeight += Math.abs(contribution);
      const tag = `${negated ? "\xAC" : ""}${entry.term}`;
      if (!matched.includes(tag) && matched.length < 6) {
        matched.push(tag);
      }
    }
  };
  scanText(cleanTitle, 1);
  if (cleanSummary && cleanSummary.toLowerCase() !== cleanTitle.toLowerCase()) {
    scanText(cleanSummary, 0.35);
  }
  if (DOMAIN_BOOST_RE.test(cleanTitle) && Math.abs(raw) > 0) {
    raw *= 1.12;
  }
  const normalized = Math.tanh(raw / 2.6);
  const score = Number(normalized.toFixed(4));
  const index = Math.round(score * 100);
  const label = score >= 0.14 ? "bull" : score <= -0.14 ? "bear" : "neutral";
  const confidence = Number(Math.min(1, absWeight / 4.2).toFixed(2));
  return { score, index, label, confidence, matchedTerms: matched };
}
function computeRollingSentiment(items, windowSize = 20) {
  const sorted = [...items].sort((a, b) => b.tsMs - a.tsMs);
  const scores = sorted.map(
    (it) => typeof it.sentimentScore === "number" && Number.isFinite(it.sentimentScore) ? it.sentimentScore : scoreHeadlineSentiment(it.title).score
  );
  const curSlice = scores.slice(0, Math.max(1, windowSize));
  const prevSlice = scores.slice(windowSize, windowSize * 2);
  let weightedSum = 0;
  let weightTotal = 0;
  for (let i = 0; i < curSlice.length; i++) {
    const w = 1 - i / Math.max(curSlice.length, 1) * 0.45;
    weightedSum += curSlice[i] * w;
    weightTotal += w;
  }
  const rollingScore = weightTotal > 0 ? Number((weightedSum / weightTotal).toFixed(4)) : 0;
  const rollingIndex = Math.round(rollingScore * 100);
  let prevScore = null;
  if (prevSlice.length >= 3) {
    prevScore = Number((prevSlice.reduce((s, v) => s + v, 0) / prevSlice.length).toFixed(4));
  }
  const deltaIndex = prevScore !== null ? Math.round((rollingScore - prevScore) * 100) : null;
  let bullCount = 0;
  let bearCount = 0;
  let neutralCount = 0;
  for (const s of curSlice) {
    if (s >= 0.14) bullCount++;
    else if (s <= -0.14) bearCount++;
    else neutralCount++;
  }
  let regime = "neutral";
  let regimeLabelEn = "Neutral";
  let regimeLabelFa = "\u062E\u0646\u062B\u06CC / \u0645\u062A\u0639\u0627\u062F\u0644";
  if (rollingIndex >= 42) {
    regime = "extreme_optimism";
    regimeLabelEn = "Strong Optimism";
    regimeLabelFa = "\u062E\u0648\u0634\u200C\u0628\u06CC\u0646\u06CC \u0642\u0648\u06CC";
  } else if (rollingIndex >= 14) {
    regime = "optimism";
    regimeLabelEn = "Optimistic";
    regimeLabelFa = "\u062E\u0648\u0634\u200C\u0628\u06CC\u0646 (\u0635\u0639\u0648\u062F\u06CC)";
  } else if (rollingIndex <= -42) {
    regime = "extreme_pessimism";
    regimeLabelEn = "Strong Pessimism";
    regimeLabelFa = "\u0628\u062F\u0628\u06CC\u0646\u06CC \u0634\u062F\u06CC\u062F";
  } else if (rollingIndex <= -14) {
    regime = "pessimism";
    regimeLabelEn = "Pessimistic";
    regimeLabelFa = "\u0628\u062F\u0628\u06CC\u0646 (\u0646\u0632\u0648\u0644\u06CC)";
  }
  const byDate = /* @__PURE__ */ new Map();
  sorted.forEach((it, idx) => {
    const d = it.date.slice(0, 10);
    const arr = byDate.get(d) || [];
    arr.push(scores[idx]);
    byDate.set(d, arr);
  });
  const dailyTrend = Array.from(byDate.entries()).sort((a, b) => a[0].localeCompare(b[0])).slice(-14).map(([date, arr]) => ({
    date,
    avgScore: Number((arr.reduce((s, v) => s + v, 0) / arr.length).toFixed(3)),
    count: arr.length
  }));
  return {
    rollingScore,
    rollingIndex,
    prevScore,
    deltaIndex,
    sampleSize: curSlice.length,
    bullCount,
    bearCount,
    neutralCount,
    regime,
    regimeLabelEn,
    regimeLabelFa,
    dailyTrend
  };
}

// sites/app.ts
var CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "*"
};
function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...CORS }
  });
}
function b64url(s) {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function csvCell(val) {
  if (val === void 0 || val === null || val === "") return "";
  const s = String(val);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
function num(v, fallback) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}
async function metalchartsPayload(refreshFlag) {
  const hub = getHub();
  const mc = getMetalCharts();
  const payload = await mc.getAluminiumData(refreshFlag);
  const dailyHistory = hub.store.history("LME_3M", 90).map(([date, price, src]) => ({ date, price, src }));
  return { ...payload, dailyHistory };
}
var HIGH_IMPACT_RE = /\b(lme|tariff|sanction|smelter|outage|bauxite|alumina|shfe|fed|interest rate|cbam|china|guinea|alcoa|century aluminum|rusal|inventory|warrant|shortage|deficit)\b|آلومینیوم|آلومینا|بوکسیت|تعرفه|تحریم|لندن|شانگهای/i;
function classifyCategory(txt) {
  if (/\b(tariff|sanction|cbam|policy|ban|tax|export|duty|eu|regulation)\b|تعرفه|تحریم/i.test(txt)) return "policy";
  if (/\b(smelter|outage|strike|bauxite|alumina|guinea|supply|production|warrant|inventory|warehouse|freight|baltic)\b|بوکسیت|آلومینا|تولید|انبار/i.test(txt))
    return "supply";
  if (/\b(fed|dollar|dxy|rate|inflation|oil|brent|energy|power|china|gdp|economy)\b|دلار|نفت|انرژی|چین/i.test(txt)) return "macro";
  if (/\b(alcoa|century|hydro|rusal|chalco|hongqiao|rio|south32|earnings|stock)\b/i.test(txt)) return "company";
  return "market";
}
function safeUrl(raw) {
  if (typeof raw !== "string") return "";
  try {
    const u = new URL(raw.trim());
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : "";
  } catch {
    return "";
  }
}
async function newsEvents(query) {
  const hub = getHub();
  const days = Math.min(180, Math.max(1, Math.round(num(query.get("days") ?? 30, 30))));
  const limit = Math.min(100, Math.max(1, Math.round(num(query.get("limit") ?? 40, 40))));
  const refreshFlag = query.get("refresh") === "1" || query.get("refresh") === "true";
  const rawSent = String(query.get("sentiment") || "all").toLowerCase();
  const sentimentFilter = rawSent === "bull" || rawSent === "bear" || rawSent === "neutral" ? rawSent : "all";
  const fnAdapter = getFinancialNews();
  const meta = fnAdapter instanceof FinancialNewsAdapter ? await fnAdapter.pullNow(refreshFlag) : { newsApiConfigured: false, providers: ["RSS"], lastFetchAt: null, fetchedCount: 0 };
  const rawItems = hub.store.news(260);
  const cutoffMs = Date.now() - days * 864e5;
  const histRows = hub.store.history("LME_3M", Math.max(days + 15, 60));
  const datePrices = /* @__PURE__ */ new Map();
  const orderedDates = [];
  for (const [d, p] of histRows) {
    if (Number.isFinite(p) && p > 0) {
      datePrices.set(d, p);
      orderedDates.push(d);
    }
  }
  const mcAdapter = getMetalCharts();
  const mcLatest = mcAdapter instanceof MetalChartsAdapter ? (await mcAdapter.getAluminiumData(false)).latest : null;
  if (mcLatest && Number.isFinite(mcLatest.price)) {
    const ld = mcLatest.timestamp.slice(0, 10);
    if (!datePrices.has(ld)) orderedDates.push(ld);
    datePrices.set(ld, mcLatest.price);
  }
  orderedDates.sort();
  const events = [];
  const seen = /* @__PURE__ */ new Set();
  for (const item of rawItems) {
    const title = String(item.title || "").trim();
    if (!title) continue;
    const ms = Date.parse(String(item.t || ""));
    if (!Number.isFinite(ms) || ms < cutoffMs) continue;
    const url = safeUrl(item.url);
    const dedupeKey = url || `${title.toLowerCase().slice(0, 80)}|${Math.floor(ms / 36e5)}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    const summaryTxt = String(item.summary || "");
    const fullTxt = `${title} ${summaryTxt}`;
    const scored = scoreHeadlineSentiment(title, summaryTxt);
    const sentiment = scored.label;
    if (sentimentFilter !== "all" && sentiment !== sentimentFilter) continue;
    const isHigh = HIGH_IMPACT_RE.test(fullTxt) && Math.abs(scored.score) >= 0.28;
    const isMed = HIGH_IMPACT_RE.test(fullTxt) || Math.abs(scored.score) >= 0.14;
    const impact = isHigh ? "high" : isMed ? "medium" : "low";
    const date = new Date(ms).toISOString().slice(0, 10);
    let matchIdx = -1;
    for (let i = orderedDates.length - 1; i >= 0; i--) {
      if (orderedDates[i] <= date) {
        matchIdx = i;
        break;
      }
    }
    const priceOnDate = matchIdx >= 0 ? datePrices.get(orderedDates[matchIdx]) ?? null : null;
    const prevPrice = matchIdx >= 1 ? datePrices.get(orderedDates[matchIdx - 1]) ?? null : null;
    const priceDeltaPct = priceOnDate !== null && prevPrice !== null && prevPrice > 0 ? Number(((priceOnDate - prevPrice) / prevPrice * 100).toFixed(2)) : null;
    events.push({
      id: `${ms}-${b64url(title.slice(0, 48)).slice(0, 12)}`,
      title,
      src: String(item.src || "RSS").slice(0, 48),
      url,
      publishedAt: new Date(ms).toISOString(),
      date,
      tsMs: ms,
      sentiment,
      sentimentScore: scored.score,
      sentimentIndex: scored.index,
      matchedTerms: scored.matchedTerms,
      impact,
      category: classifyCategory(fullTxt),
      priceOnDate,
      priceDeltaPct
    });
  }
  events.sort((a, b) => b.tsMs - a.tsMs);
  const sliced = events.slice(0, limit);
  const rollingSentiment = computeRollingSentiment(events, 20);
  const summary = {
    total: events.length,
    bull: events.filter((e) => e.sentiment === "bull").length,
    bear: events.filter((e) => e.sentiment === "bear").length,
    neutral: events.filter((e) => e.sentiment === "neutral").length,
    highImpact: events.filter((e) => e.impact === "high").length,
    avgScore: rollingSentiment.rollingScore
  };
  return {
    days,
    fetchedAt: (/* @__PURE__ */ new Date()).toISOString(),
    meta,
    summary,
    rollingSentiment,
    events: sliced
  };
}
async function fxCorrelation(query) {
  const hub = getHub();
  const rawPair = String(query.get("pair") || "IRR_FREE").toUpperCase();
  const allowedPairs = ["IRR_FREE", "IRR_CEX", "USDCNY", "EURUSD", "DXY"];
  const pair = allowedPairs.includes(rawPair) ? rawPair : "IRR_FREE";
  const days = Math.min(365, Math.max(7, Math.round(num(query.get("days") ?? 30, 30))));
  const refreshFlag = query.get("refresh") === "1" || query.get("refresh") === "true";
  const erAdapter = getExchangeRate();
  const mcAdapter = getMetalCharts();
  const [erRes, mcData] = await Promise.all([
    erAdapter instanceof ExchangeRateApiAdapter ? erAdapter.getRates(refreshFlag) : Promise.resolve({ state: "off", msg: "unavailable", data: null }),
    mcAdapter instanceof MetalChartsAdapter ? mcAdapter.getAluminiumData(false) : Promise.resolve(null)
  ]);
  const erRates = erRes.data?.rates || {};
  const snap = hub.snapshot();
  const todayDate = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const aluMap = /* @__PURE__ */ new Map();
  for (const [d, p, src] of hub.store.history("LME_3M", days + 7)) {
    if (Number.isFinite(p) && p > 0) aluMap.set(d, { price: p, src });
  }
  if (mcData?.latest && Number.isFinite(mcData.latest.price)) {
    const liveDate = mcData.latest.timestamp.slice(0, 10) || todayDate;
    aluMap.set(liveDate, { price: mcData.latest.price, src: "METALCHARTS (Live)" });
  }
  const isIrrPair = pair === "IRR_FREE" || pair === "IRR_CEX";
  const fxScale = isIrrPair ? 10 : 1;
  const fxMap = /* @__PURE__ */ new Map();
  for (const [d, v, src] of hub.store.history(pair, days + 7)) {
    if (Number.isFinite(v) && v > 0) fxMap.set(d, { rate: v * fxScale, src });
  }
  if (pair === "IRR_FREE" && snap.IRR_FREE?.TGJU && Number.isFinite(snap.IRR_FREE.TGJU.v)) {
    const liveD = snap.IRR_FREE.TGJU.ts.slice(0, 10) || todayDate;
    fxMap.set(liveD, { rate: snap.IRR_FREE.TGJU.v * 10, src: "TGJU (Live IRT\xD710)" });
  } else if (pair === "IRR_CEX") {
    if (snap.IRR_CEX?.TGJU && Number.isFinite(snap.IRR_CEX.TGJU.v)) {
      const liveD = snap.IRR_CEX.TGJU.ts.slice(0, 10) || todayDate;
      fxMap.set(liveD, { rate: snap.IRR_CEX.TGJU.v * 10, src: "TGJU CEX (IRT\xD710)" });
    }
    if (typeof erRates.IRR === "number" && Number.isFinite(erRates.IRR) && !fxMap.has(todayDate)) {
      fxMap.set(todayDate, { rate: Math.round(erRates.IRR), src: "EXCHANGERATE_API" });
    }
  } else if (pair === "USDCNY") {
    const yahooCny = snap.USDCNY?.YAHOO?.v;
    const ecbCny = snap.USDCNY?.ECB?.v;
    const erCny = erRates.CNY;
    if (typeof yahooCny === "number" && Number.isFinite(yahooCny)) fxMap.set(todayDate, { rate: yahooCny, src: "YAHOO" });
    else if (typeof ecbCny === "number" && Number.isFinite(ecbCny)) fxMap.set(todayDate, { rate: ecbCny, src: "ECB" });
    else if (typeof erCny === "number" && Number.isFinite(erCny)) fxMap.set(todayDate, { rate: erCny, src: "EXCHANGERATE_API" });
  } else if (pair === "EURUSD") {
    const yahooEur = snap.EURUSD?.YAHOO?.v;
    const ecbEur = snap.EURUSD?.ECB?.v;
    const erEurInv = typeof erRates.EUR === "number" && erRates.EUR > 0 ? 1 / erRates.EUR : void 0;
    if (typeof yahooEur === "number" && Number.isFinite(yahooEur)) fxMap.set(todayDate, { rate: yahooEur, src: "YAHOO" });
    else if (typeof ecbEur === "number" && Number.isFinite(ecbEur)) fxMap.set(todayDate, { rate: ecbEur, src: "ECB" });
    else if (typeof erEurInv === "number" && Number.isFinite(erEurInv))
      fxMap.set(todayDate, { rate: erEurInv, src: "EXCHANGERATE_API" });
  } else if (pair === "DXY" && snap.DXY?.YAHOO && Number.isFinite(snap.DXY.YAHOO.v)) {
    fxMap.set(todayDate, { rate: snap.DXY.YAHOO.v, src: "YAHOO" });
  }
  const cutoffDate = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10);
  const allDates = Array.from(/* @__PURE__ */ new Set([...aluMap.keys(), ...fxMap.keys()])).sort();
  let lastAlu = null;
  let lastFx = null;
  const aligned = [];
  for (const d of allDates) {
    const a = aluMap.get(d);
    const f = fxMap.get(d);
    if (a) lastAlu = a;
    if (f) lastFx = f;
    if (d < cutoffDate) continue;
    if (lastAlu && lastFx) {
      aligned.push({
        date: d,
        aluminiumPrice: Number(lastAlu.price.toFixed(4)),
        fxRate: Number(lastFx.rate.toFixed(isIrrPair ? 0 : 4)),
        aluminiumSrc: a ? a.src : `${lastAlu.src} (Carry)`,
        fxSrc: f ? f.src : `${lastFx.src} (Carry)`,
        impliedIrrPerKg: isIrrPair ? Math.round(lastAlu.price * lastFx.rate / 1e3) : null
      });
    }
  }
  const pearson = (xs2, ys2) => {
    if (xs2.length < 3 || xs2.length !== ys2.length) return null;
    const n = xs2.length;
    const mx = xs2.reduce((s, v) => s + v, 0) / n;
    const my = ys2.reduce((s, v) => s + v, 0) / n;
    let numerator = 0;
    let dx2 = 0;
    let dy2 = 0;
    for (let i = 0; i < n; i++) {
      const dx = xs2[i] - mx;
      const dy = ys2[i] - my;
      numerator += dx * dy;
      dx2 += dx * dx;
      dy2 += dy * dy;
    }
    const den = Math.sqrt(dx2 * dy2);
    if (!Number.isFinite(den) || den === 0) return null;
    return Number((numerator / den).toFixed(4));
  };
  const xs = aligned.map((p) => p.aluminiumPrice);
  const ys = aligned.map((p) => p.fxRate);
  const levelCorrelation = pearson(xs, ys);
  const rx = [];
  const ry = [];
  for (let i = 1; i < aligned.length; i++) {
    const prevA = aligned[i - 1].aluminiumPrice;
    const prevF = aligned[i - 1].fxRate;
    if (prevA > 0 && prevF > 0) {
      rx.push((aligned[i].aluminiumPrice - prevA) / prevA);
      ry.push((aligned[i].fxRate - prevF) / prevF);
    }
  }
  const returnsCorrelation = pearson(rx, ry);
  const aluStart = aligned[0]?.aluminiumPrice;
  const aluEnd = aligned[aligned.length - 1]?.aluminiumPrice;
  const fxStart = aligned[0]?.fxRate;
  const fxEnd = aligned[aligned.length - 1]?.fxRate;
  const bestPick = (id, pref) => {
    const m = snap[id];
    if (!m) return null;
    for (const s of pref) {
      if (m[s] && Number.isFinite(m[s].v)) return { v: m[s].v, ts: m[s].ts, src: s };
    }
    const firstKey = Object.keys(m)[0];
    return firstKey && m[firstKey] ? { v: m[firstKey].v, ts: m[firstKey].ts, src: firstKey } : null;
  };
  const tgjuFree = bestPick("IRR_FREE", ["TGJU", "NAVASAN"]);
  const tgjuCex = bestPick("IRR_CEX", ["TGJU"]);
  const cnyBest = bestPick("USDCNY", ["YAHOO", "ECB"]);
  const eurBest = bestPick("EURUSD", ["YAHOO", "ECB"]);
  const dxyBest = bestPick("DXY", ["YAHOO"]);
  return {
    pair,
    days,
    isIrrPair,
    pointsCount: aligned.length,
    series: aligned,
    metrics: {
      pearsonLevel: levelCorrelation,
      pearsonReturns: returnsCorrelation,
      aluminiumChangePct: aluStart && aluEnd ? Number(((aluEnd - aluStart) / aluStart * 100).toFixed(2)) : null,
      fxChangePct: fxStart && fxEnd ? Number(((fxEnd - fxStart) / fxStart * 100).toFixed(2)) : null,
      latestAluminium: aluEnd ?? mcData?.latest?.price ?? null,
      latestFx: fxEnd ?? null,
      impliedIrrPerKg: isIrrPair && aluEnd && fxEnd ? Math.round(aluEnd * fxEnd / 1e3) : null
    },
    secondarySource: {
      provider: "ExchangeRate-API Open Access (open.er-api.com) + TGJU + ECB",
      state: erRes.state,
      lastUpdateUtc: erRes.data?.timeLastUpdateUtc || null,
      nextUpdateUtc: erRes.data?.timeNextUpdateUtc || null,
      fetchedAt: erRes.data?.fetchedAt || null,
      rates: {
        usdIrrGlobal: typeof erRates.IRR === "number" ? Math.round(erRates.IRR) : null,
        usdIrrFree: tgjuFree ? Math.round(tgjuFree.v * 10) : null,
        usdTomanFree: tgjuFree ? Math.round(tgjuFree.v) : null,
        usdIrrCex: tgjuCex ? Math.round(tgjuCex.v * 10) : null,
        usdCny: cnyBest?.v ?? (typeof erRates.CNY === "number" ? erRates.CNY : null),
        eurUsd: eurBest?.v ?? (typeof erRates.EUR === "number" && erRates.EUR > 0 ? Number((1 / erRates.EUR).toFixed(4)) : null),
        usdAed: typeof erRates.AED === "number" ? erRates.AED : null,
        dxy: dxyBest?.v ?? null
      }
    }
  };
}
var FOCUS_DEFS = [
  { key: "us_rate", label: "\u0646\u0631\u062E \u0628\u0647\u0631\u0647\u0654 \u0622\u0645\u0631\u06CC\u06A9\u0627", sub: "FRED DFF \xB7 \u0646\u0631\u062E \u0645\u0624\u062B\u0631 \u0641\u062F\u0631\u0627\u0644 \u0631\u0632\u0631\u0648", unit: "%", ids: ["US_FFR"] },
  { key: "ust10", label: "\u0628\u0627\u0632\u062F\u0647 \u0627\u0648\u0631\u0627\u0642 \u06F1\u06F0\u0633\u0627\u0644\u0647\u0654 \u0622\u0645\u0631\u06CC\u06A9\u0627", sub: "US Treasury \xB7 10 Yr", unit: "%", ids: ["UST10"] },
  { key: "shfe_ao", label: "\u0641\u06CC\u0648\u0686\u0631\u0632 \u0622\u0644\u0648\u0645\u06CC\u0646\u0627\u06CC \u0634\u0627\u0646\u06AF\u0647\u0627\u06CC", sub: "SHFE AO \xB7 Sina", unit: "CNY/t", ids: ["SHFE_AO"] },
  {
    key: "shfe_ao_offer",
    label: "\u0642\u06CC\u0645\u062A \u0639\u0631\u0636\u0647 \u0648 \u062D\u062C\u0645 \u0639\u0631\u0636\u0647\u0654 \u0631\u0648\u0632 \u0622\u0644\u0648\u0645\u06CC\u0646\u0627 (\u0634\u0627\u0646\u06AF\u0647\u0627\u06CC)",
    sub: "SHFE AO \u0639\u0631\u0636\u0647/\u062A\u0642\u0627\u0636\u0627 + \u0648\u0627\u0631\u0627\u0646\u062A \u0631\u0648\u0632\u0627\u0646\u0647",
    unit: "CNY/t",
    ids: ["SHFE_AO"],
    extraIds: ["AO_WARRANT"],
    extraLabel: "\u062D\u062C\u0645 \u0639\u0631\u0636\u0647\u0654 \u0631\u0648\u0632 (\u0648\u0627\u0631\u0627\u0646\u062A)",
    extraUnit: "t"
  },
  { key: "lme_3m", label: "\u0641\u06CC\u0648\u0686\u0631\u0632 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 \u0644\u0646\u062F\u0646 (\u06F3\u0645\u0627\u0647\u0647)", sub: "LME 3M \xB7 Sina / Westmetall", unit: "USD/t", ids: ["LME_3M"] },
  { key: "lme_cash", label: "\u0642\u06CC\u0645\u062A \u0631\u0648\u0632 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 \u0644\u0646\u062F\u0646 (\u0646\u0642\u062F\u06CC)", sub: "LME cash \xB7 Westmetall", unit: "USD/t", ids: ["LME_CASH"] },
  { key: "lme_stock", label: "\u062D\u062C\u0645 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 \u0639\u0631\u0636\u0647\u200C\u0634\u062F\u0647\u0654 \u0631\u0648\u0632 (LME)", sub: "LME \u062B\u0628\u062A\u200C\u0634\u062F\u0647 \u062F\u0631 \u0627\u0646\u0628\u0627\u0631", unit: "t", ids: ["LME_STOCK"] },
  { key: "smm_ao", label: "\u0622\u0644\u0648\u0645\u06CC\u0646\u0627 \u2014 SMM", sub: "SMM", unit: "CNY/t", ids: [], unavailable: "SMM \u0628\u062F\u0648\u0646 \u0627\u0634\u062A\u0631\u0627\u06A9 \u0633\u0627\u0632\u0645\u0627\u0646\u06CC \u0648 \u06A9\u0644\u06CC\u062F API \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u062F\u0647\u062F" },
  { key: "smm_al", label: "\u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 \u2014 SMM", sub: "SMM", unit: "CNY/t", ids: [], unavailable: "SMM \u0628\u062F\u0648\u0646 \u0627\u0634\u062A\u0631\u0627\u06A9 \u0633\u0627\u0632\u0645\u0627\u0646\u06CC \u0648 \u06A9\u0644\u06CC\u062F API \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u062F\u0647\u062F" },
  { key: "mysteel_ao", label: "\u0622\u0644\u0648\u0645\u06CC\u0646\u0627 \u2014 Mysteel", sub: "Mysteel", unit: "CNY/t", ids: [], unavailable: "Mysteel \u0627\u0634\u062A\u0631\u0627\u06A9 \u067E\u0648\u0644\u06CC \u062F\u0627\u0631\u062F \u0648 \u0646\u0633\u062E\u0647\u0654 \u0631\u0627\u06CC\u06AF\u0627\u0646 \u0648 \u0628\u062F\u0648\u0646 \u06A9\u0644\u06CC\u062F \u0646\u062F\u0627\u0631\u062F" },
  { key: "mysteel_al", label: "\u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 \u2014 Mysteel", sub: "Mysteel", unit: "CNY/t", ids: [], unavailable: "Mysteel \u0627\u0634\u062A\u0631\u0627\u06A9 \u067E\u0648\u0644\u06CC \u062F\u0627\u0631\u062F \u0648 \u0646\u0633\u062E\u0647\u0654 \u0631\u0627\u06CC\u06AF\u0627\u0646 \u0648 \u0628\u062F\u0648\u0646 \u06A9\u0644\u06CC\u062F \u0646\u062F\u0627\u0631\u062F" },
  { key: "alibaba_ao", label: "\u0622\u0644\u0648\u0645\u06CC\u0646\u0627 \u2014 Alibaba", sub: "1688 / Alibaba", unit: "CNY/t", ids: [], unavailable: "Alibaba/1688 \u067E\u0634\u062A \u0648\u0631\u0648\u062F \u0648 \u0636\u062F\u200C\u0631\u0628\u0627\u062A \u0627\u0633\u062A \u0648 \u0642\u06CC\u0645\u062A \u0634\u0627\u062E\u0635 \u0645\u0646\u062A\u0634\u0631 \u0646\u0645\u06CC\u200C\u06A9\u0646\u062F" },
  { key: "alibaba_al", label: "\u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 \u2014 Alibaba", sub: "1688 / Alibaba", unit: "CNY/t", ids: [], unavailable: "Alibaba/1688 \u067E\u0634\u062A \u0648\u0631\u0648\u062F \u0648 \u0636\u062F\u200C\u0631\u0628\u0627\u062A \u0627\u0633\u062A \u0648 \u0642\u06CC\u0645\u062A \u0634\u0627\u062E\u0635 \u0645\u0646\u062A\u0634\u0631 \u0646\u0645\u06CC\u200C\u06A9\u0646\u062F" }
];
function bestQuote(snap, id) {
  const per = snap[id];
  if (!per) return null;
  let best = null;
  for (const [src, q] of Object.entries(per || {})) {
    const v = Number(q.v);
    if (!Number.isFinite(v)) continue;
    const rawTs = String(q.ts ?? "");
    const ms = Number(q.ts_epoch) * 1e3 || Date.parse(rawTs) || 0;
    if (!best || ms > best.t) {
      best = {
        v,
        src,
        ts: rawTs,
        t: ms,
        bid: typeof q.bid === "number" ? q.bid : void 0,
        ask: typeof q.ask === "number" ? q.ask : void 0,
        note: typeof q.note === "string" ? q.note : void 0,
        delayed: Boolean(q.delayed)
      };
    }
  }
  return best;
}
function focusPayload() {
  const hub = getHub();
  const snap = hub.snapshot();
  const dayAgo = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
  const t7 = dayAgo(7);
  const t30 = dayAgo(30);
  const changeOf = (pts, target) => {
    if (pts.length < 2) return { pct: null, delta: null };
    const last = pts[pts.length - 1][1];
    let base = pts[0][1];
    for (const p of pts) {
      if (p[0] <= target) base = p[1];
    }
    if (!(base > 0)) return { pct: null, delta: null };
    return {
      pct: Number(((last - base) / base * 100).toFixed(2)),
      delta: Number((last - base).toFixed(3))
    };
  };
  const seriesOf = (ids) => {
    for (const id of ids) {
      const pts = hub.store.history(id, 40);
      if (pts.length > 0) return { id, pts };
    }
    return { id: ids[0] ?? "", pts: [] };
  };
  const rows = FOCUS_DEFS.map((def) => {
    if (def.ids.length === 0) {
      return {
        key: def.key,
        label: def.label,
        sub: def.sub,
        unit: def.unit,
        status: "off",
        note: def.unavailable ?? "\u0645\u0646\u0628\u0639 \u0645\u062A\u0635\u0644 \u0646\u06CC\u0633\u062A",
        latest: null,
        src: null,
        asOf: null,
        series7: [],
        series30: [],
        change7: null,
        change30: null,
        delta7: null,
        delta30: null,
        points: 0
      };
    }
    const { id, pts } = seriesOf(def.ids);
    const q = bestQuote(snap, id);
    const lastPoint = pts.length > 0 ? pts[pts.length - 1] : null;
    const latest = q?.v ?? (lastPoint ? lastPoint[1] : null);
    const asOf = q?.ts ?? (lastPoint ? lastPoint[0] : null);
    const c7 = changeOf(pts, t7);
    const c30 = changeOf(pts, t30);
    let extra = null;
    if (def.extraIds && def.extraIds.length > 0) {
      const ex = seriesOf(def.extraIds);
      const exq = bestQuote(snap, ex.id);
      const exLast = ex.pts.length > 0 ? ex.pts[ex.pts.length - 1] : null;
      const e7 = changeOf(ex.pts, t7);
      const e30 = changeOf(ex.pts, t30);
      extra = {
        label: def.extraLabel ?? "",
        unit: def.extraUnit ?? "",
        id: ex.id,
        latest: exq?.v ?? (exLast ? exLast[1] : null),
        src: exq?.src ?? (exLast ? exLast[2] : null),
        asOf: exq?.ts ?? (exLast ? exLast[0] : null),
        change7: e7.pct,
        change30: e30.pct,
        delta7: e7.delta,
        delta30: e30.delta,
        series30: ex.pts.map((p) => [p[0], p[1]])
      };
    }
    return {
      key: def.key,
      label: def.label,
      sub: def.sub,
      unit: def.unit,
      id,
      status: latest === null ? "off" : "ok",
      note: latest === null ? "\u062F\u0627\u062F\u0647\u0654 \u0627\u06CC\u0646 \u0645\u0646\u0628\u0639 \u062F\u0631 \u06F3\u06F0 \u0631\u0648\u0632 \u06AF\u0630\u0634\u062A\u0647 \u062B\u0628\u062A \u0646\u0634\u062F\u0647 \u0627\u0633\u062A" : "",
      latest,
      src: q?.src ?? (lastPoint ? lastPoint[2] : null),
      asOf,
      delayed: q?.delayed ?? false,
      bid: q?.bid ?? null,
      ask: q?.ask ?? null,
      series7: pts.filter((p) => p[0] >= t7).map((p) => [p[0], p[1]]),
      series30: pts.map((p) => [p[0], p[1]]),
      change7: c7.pct,
      change30: c30.pct,
      delta7: c7.delta,
      delta30: c30.delta,
      points: pts.length,
      extra
    };
  });
  const ranking = rows.filter((r) => r.status === "ok" && r.change30 !== null).sort((a, b) => Math.abs(b.change30) - Math.abs(a.change30)).map((r) => ({ key: r.key, label: r.label, unit: r.unit, change7: r.change7, change30: r.change30 }));
  return {
    generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
    window: { from: t30, to: dayAgo(0) },
    rows,
    ranking,
    sources: statusMap()
  };
}
function exportCsv(idsParam) {
  const hub = getHub();
  const wanted = (idsParam ? idsParam.split(",") : Object.keys(hub.instruments)).filter((i) => i in hub.instruments);
  const hist = {};
  const dateSet = /* @__PURE__ */ new Set();
  for (const i of wanted) {
    const m = /* @__PURE__ */ new Map();
    for (const p of hub.store.history(i, 3650)) {
      m.set(p[0], p[1]);
      dateSet.add(p[0]);
    }
    hist[i] = m;
  }
  const dates = Array.from(dateSet).sort();
  const lines = [["date", ...wanted].map(csvCell).join(",")];
  for (const d of dates) {
    lines.push([d, ...wanted.map((i) => hist[i].get(d) ?? "")].map(csvCell).join(","));
  }
  return lines.join("\n") + "\n";
}
var app_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS });
    }
    if (pathname === "/ws") {
      return new Response("This deployment has no WebSocket gateway; the dashboard polls /api/snapshot.", {
        status: 426,
        headers: { "content-type": "text/plain; charset=utf-8", ...CORS }
      });
    }
    if (pathname.startsWith("/api/")) {
      const route = pathname.slice(5);
      try {
        if (route === "bootstrap") {
          await refresh(env, { force: true });
          const hub = getHub();
          return json({
            version: VERSION,
            serverTime: (/* @__PURE__ */ new Date()).toISOString(),
            uptime_s: Math.round(utcnow() - hub.started),
            adapters: statusMap(),
            quotes: snapshotQuotes(),
            history: allHistory(400),
            news: { items: hub.store.news(120) }
          });
        }
        if (route === "health") {
          await refresh(env);
          const hub = getHub();
          return json({
            ok: true,
            version: VERSION,
            mode: "worker-static",
            uptime_s: Math.round(utcnow() - hub.started),
            clients: 0,
            cache: cacheDiag,
            adapters: statusMap(),
            events: hub.events.slice(0, 20)
          });
        }
        if (route === "catalog") {
          return json({ instruments: Object.values(getHub().instruments) });
        }
        if (route === "snapshot") {
          await refresh(env);
          return json(getHub().snapshot());
        }
        if (route === "history") {
          await refresh(env);
          const hub = getHub();
          const id = String(url.searchParams.get("id") || "");
          const days = num(url.searchParams.get("days") ?? 400, 400);
          if (!(id in hub.instruments)) return json({ detail: "unknown id" }, 404);
          return json({ id, points: hub.store.history(id, days) });
        }
        if (route === "news") {
          await refresh(env);
          const limit = Math.min(300, Math.max(1, Math.round(num(url.searchParams.get("limit") ?? 100, 100))));
          return json({ items: getHub().store.news(limit) });
        }
        if (route === "news/events") {
          await refresh(env);
          return json(await newsEvents(url.searchParams));
        }
        if (route === "metalcharts/aluminium") {
          await refresh(env);
          const refreshFlag = url.searchParams.get("refresh") === "1" || url.searchParams.get("refresh") === "true";
          return json(await metalchartsPayload(refreshFlag));
        }
        if (route === "focus") {
          await refresh(env);
          return json(focusPayload());
        }
        if (route === "fx/correlation") {
          await refresh(env);
          return json(await fxCorrelation(url.searchParams));
        }
        if (route === "export.csv") {
          await refresh(env);
          return new Response(exportCsv(String(url.searchParams.get("ids") || "")), {
            headers: { "content-type": "text/csv; charset=utf-8", "cache-control": "no-store", ...CORS }
          });
        }
        if (route === "manual" && request.method === "POST") {
          const token = env.ALX_GATEWAY_TOKEN || "";
          if (token && request.headers.get("x-alx-token") !== token) {
            return json({ detail: "invalid token" }, 401);
          }
          const body = await request.json().catch(() => ({}));
          const result = await getHub().publish({
            id: body.id,
            v: body.v,
            ts: body.ts,
            src: "MANUAL",
            note: typeof body.note === "string" ? body.note : "",
            force: true
          });
          return json(result, result.ok ? 200 : 422);
        }
        return json({ detail: "not found" }, 404);
      } catch (e) {
        return json({ detail: e instanceof Error ? e.message : String(e) }, 500);
      }
    }
    const res = await env.ASSETS.fetch(request);
    if (res.status === 404 && (request.method === "GET" || request.method === "HEAD")) {
      const last = pathname.split("/").pop() || "";
      if (!last.includes(".")) {
        return env.ASSETS.fetch(new Request(new URL("/", url).toString(), request));
      }
    }
    return res;
  }
};
export {
  app_default as default
};
