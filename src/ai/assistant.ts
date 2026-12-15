// Shared AI assistant backend for the Node gateway and the Cloudflare Worker.
// Talks to the JarvisAI Responses API (stream-only) with a server-held key.

export type AiMode = 'chat' | 'analyze' | 'explain' | 'translate';

export interface AiRuntimeConfig {
  key: string;
  baseUrl: string;
  model: string;
}

export interface AiMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface QuoteLike {
  v?: number;
  ts?: string;
  ts_epoch?: number;
  src?: string;
  unit?: string;
  delayed?: boolean;
}

interface NewsLike {
  t?: string;
  title?: string;
  src?: string;
  url?: string;
  summary?: string;
}

export interface HubLike {
  instruments?: Record<string, { id?: string; unit?: string; label?: string; [key: string]: unknown }>;
  snapshot?: () => Record<string, Record<string, QuoteLike>>;
  store?: {
    history?: (id: string, days?: number) => Array<[string, number, string]>;
    news?: (limit?: number) => NewsLike[];
  };
}

export const AI_DEFAULT_BASE = 'https://jarvisai.to/v1';
export const AI_DEFAULT_MODEL = 'gpt-6-astra';

const SRC_ORDER = [
  'BBG',
  'GATEWAY',
  'METALCHARTS',
  'WESTMETALL',
  'SHFE',
  'ECB',
  'TREASURY',
  'TGJU',
  'CNBC',
  'NAVASAN',
  'SINA',
  'NYFED',
  'FRED',
  'YAHOO',
  'EXCHANGERATE_API',
  'HTTP',
  'MANUAL',
];

const KEY_IDS = [
  'LME_3M',
  'LME_CASH',
  'LME_STOCK',
  'LME_CANCEL',
  'SHFE_AL',
  'SHFE_AO',
  'SMM_AO',
  'CN_SPOT',
  'AO_FOB_CN',
  'WA_FOB',
  'BAUX_CIF',
  'LME_15M',
  'LME_DEC27',
  'USDCNY',
  'EURUSD',
  'DXY',
  'US_10Y',
  'US_FFR',
  'IRR_FREE',
  'IRR_CEX',
  'BRENT',
  'BDI',
  'AO_BASIS',
  'AO_WARRANT',
  'SHFE_STOCK',
  'CN_AO_STOCK',
];

export function resolveAiConfig(env: Record<string, string | undefined> | null | undefined): AiRuntimeConfig | null {
  const e = env || {};
  const key = String(e.ALX_AI_KEY || e.ALX_JARVIS_KEY || e.ALX_AI_API_KEY || '').trim();
  if (!key) return null;
  const baseUrl = String(e.ALX_AI_BASE_URL || AI_DEFAULT_BASE)
    .trim()
    .replace(/\/+$/, '');
  const model = String(e.ALX_AI_MODEL || AI_DEFAULT_MODEL).trim();
  return { key, baseUrl: baseUrl || AI_DEFAULT_BASE, model: model || AI_DEFAULT_MODEL };
}

export function aiStatus(env: Record<string, string | undefined> | null | undefined): {
  configured: boolean;
  model: string;
} {
  const cfg = resolveAiConfig(env);
  return { configured: Boolean(cfg), model: cfg ? cfg.model : AI_DEFAULT_MODEL };
}

/** Extract assistant text (and any error) from a Responses API SSE transcript. */
export function parseResponsesSse(raw: string): { text: string; error: string } {
  let text = '';
  let doneText = '';
  let error = '';
  for (const block of String(raw || '').split(/\r?\n\r?\n/)) {
    const data = block
      .split(/\r?\n/)
      .filter((line) => line.startsWith('data:'))
      .map((line) => line.slice(5).trim())
      .join('\n');
    if (!data || data === '[DONE]') continue;
    let ev: Record<string, unknown>;
    try {
      ev = JSON.parse(data) as Record<string, unknown>;
    } catch {
      continue;
    }
    const type = String(ev.type || '');
    if (type === 'response.output_text.delta' && typeof ev.delta === 'string') {
      text += ev.delta;
    } else if (type === 'response.output_text.done' && typeof ev.text === 'string') {
      doneText += ev.text;
    } else if (type === 'response.failed' || type === 'error') {
      const resp = ev.response as { error?: { message?: string } } | undefined;
      const err = ev.error as { message?: string } | undefined;
      error = String(resp?.error?.message || err?.message || ev.message || 'AI request failed');
    } else if (type === 'response.completed' && !text && !doneText) {
      const resp = ev.response as { output?: Array<{ content?: Array<{ text?: string }> }> } | undefined;
      for (const item of resp?.output || []) {
        for (const part of item.content || []) {
          if (typeof part.text === 'string') doneText += part.text;
        }
      }
    }
  }
  return { text: (text || doneText).trim(), error };
}

export async function callJarvis(
  cfg: AiRuntimeConfig,
  opts: {
    instructions?: string;
    input: string | Array<{ role: string; content: string }>;
    maxOutputTokens?: number;
    timeoutMs?: number;
  },
): Promise<string> {
  const body: Record<string, unknown> = {
    model: cfg.model,
    input: opts.input,
    stream: true,
  };
  if (opts.instructions) body.instructions = opts.instructions;
  if (opts.maxOutputTokens) body.max_output_tokens = opts.maxOutputTokens;

  const res = await fetch(`${cfg.baseUrl}/responses`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.key}`,
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(opts.timeoutMs ?? 120000),
  });

  const raw = await res.text();
  if (!res.ok) {
    let detail = raw.slice(0, 300);
    try {
      const j = JSON.parse(raw) as { error?: { message?: string }; message?: string };
      detail = j.error?.message || j.message || detail;
    } catch {
      /* keep raw text */
    }
    throw new Error(`AI upstream HTTP ${res.status}${detail ? ': ' + detail : ''}`);
  }

  const parsed = parseResponsesSse(raw);
  if (parsed.error) throw new Error(parsed.error);
  if (!parsed.text) throw new Error('AI پاسخ متنی برنگرداند.');
  return parsed.text;
}

function pickQuote(per: Record<string, QuoteLike>): QuoteLike | null {
  for (const s of SRC_ORDER) {
    const q = per[s];
    if (q && Number.isFinite(Number(q.v))) return q;
  }
  for (const q of Object.values(per)) {
    if (q && Number.isFinite(Number(q.v))) return q;
  }
  return null;
}

function movePct(pts: Array<[string, number, string]>, days: number): number | null {
  if (pts.length < 2) return null;
  const last = pts[pts.length - 1][1];
  const lastDate = Date.parse(pts[pts.length - 1][0] + 'T00:00:00Z');
  if (!Number.isFinite(last) || !Number.isFinite(lastDate)) return null;
  const target = new Date(lastDate - days * 86400_000).toISOString().slice(0, 10);
  let base: number | null = null;
  for (const p of pts) {
    if (p[0] <= target) base = p[1];
  }
  if (base === null || !(base > 0)) return null;
  return Number((((last - base) / base) * 100).toFixed(2));
}

/** Build a compact text snapshot of the live terminal data for the model context. */
export function buildMarketContext(hub: HubLike, nowMs: number = Date.now()): string {
  const lines: string[] = [];
  const stamp = new Date(nowMs).toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
  lines.push(`=== داده‌های زندهٔ ترمینال آلومینیوم (ساخته‌شده در ${stamp}) ===`);

  const snap = typeof hub.snapshot === 'function' ? hub.snapshot() : {};
  const insts = hub.instruments || {};
  const allIds = Array.from(new Set([...KEY_IDS, ...Object.keys(insts), ...Object.keys(snap)]));
  const rows: string[] = [];

  for (const id of allIds) {
    const per = snap[id];
    const q = per ? pickQuote(per) : null;
    const pts = hub.store?.history ? hub.store.history(id, 120) : [];
    if (!q && pts.length === 0) continue;
    const meta = insts[id] || {};
    const unit = String(meta.unit || '').trim();
    const latest = q && Number.isFinite(Number(q.v)) ? Number(q.v) : pts.length ? pts[pts.length - 1][1] : null;
    if (latest === null || !Number.isFinite(latest)) continue;
    const src = q?.src || (pts.length ? pts[pts.length - 1][2] : '') || '';
    const ts = q?.ts ? String(q.ts).slice(0, 16).replace('T', ' ') : pts.length ? pts[pts.length - 1][0] : '';
    const m7 = movePct(pts, 7);
    const m30 = movePct(pts, 30);
    const parts = [`${id}${unit ? ' (' + unit + ')' : ''}: ${latest}`];
    if (src) parts.push(`منبع ${src}`);
    if (ts) parts.push(`زمان ${ts}`);
    if (m7 !== null) parts.push(`۷ روزه ${m7 > 0 ? '+' : ''}${m7}٪`);
    if (m30 !== null) parts.push(`۳۰ روزه ${m30 > 0 ? '+' : ''}${m30}٪`);
    if (q?.delayed) parts.push('تأخیری');
    rows.push('- ' + parts.join(' | '));
  }
  lines.push('--- نرخ‌ها و سری‌های کلیدی ---');
  lines.push(rows.length ? rows.slice(0, 60).join('\n') : '(هنوز داده‌ای منتشر نشده است)');

  const news = hub.store?.news ? hub.store.news(24) : [];
  lines.push('--- آخرین خبرها ---');
  if (news.length) {
    for (const n of news) {
      const t = n.t ? String(n.t).slice(0, 10) : '';
      const title = String(n.title || '').trim().slice(0, 220);
      const sum = String(n.summary || '').replace(/\s+/g, ' ').trim().slice(0, 220);
      if (!title) continue;
      lines.push(`- [${t}]${n.src ? ' (' + n.src + ')' : ''} ${title}${sum ? ' — ' + sum : ''}`);
    }
  } else {
    lines.push('(خبری در دسترس نیست)');
  }

  const out = lines.join('\n');
  return out.length > 15000 ? out.slice(0, 15000) + '\n…(بریده شد)' : out;
}

const DOMAIN_PROMPT = `تو دستیار هوشمند «ترمینال آلومینیوم» هستی: تحلیلگر ارشد بازار آلومینیوم، آلومینا، بوکسیت، انرژی، حمل‌ونقل، نرخ ارز ایران و زنجیرهٔ تولید شمش؛ با تسلط بر LME، SHFE، بازار داخلی ایران، هزینه‌ها، حاشیهٔ ذوب، پریمیوم‌ها، موجودی‌ها، تعرفه‌ها و ریسک‌های ژئوپلیتیک.
قواعد پاسخ:
- همیشه فارسی روان، دقیق و حرفه‌ای بنویس، مگر کاربر زبان دیگری بخواهد.
- به داده‌های زمینه‌ای که در ادامه می‌آید تکیه کن و عددها را دقیق نقل کن. اگر داده‌ای موجود نیست صریح بگو و هر حدس را با برچسب «برآورد» جدا کن.
- تحلیل ساختارمند بده: خلاصهٔ وضعیت، محرک‌های اصلی، ریسک‌ها و سناریوها، و نکته‌های عملی برای معامله‌گر/تحلیلگر.
- کوتاه و کاربردی بنویس. فهرست‌ها را با خط جدید و «-» بنویس. از Markdown سنگین استفاده نکن.`;

const MODE_PROMPT: Record<Exclude<AiMode, 'translate'>, string> = {
  chat: 'حالت: گفتگو و دستیار تخصصی. به پرسش کاربر با توجه به داده‌های زندهٔ ترمینال پاسخ بده.',
  analyze:
    'حالت: تحلیل داده. داده‌های زندهٔ ترمینال را تحلیل کن: روند قیمت‌ها و تغییرهای ۷ و ۳۰ روزه، وضعیت آلومینا و بوکسیت، موجودی‌ها، نرخ ارز، ارتباط با خبرها و محرک‌ها، ریسک‌ها و سناریوهای پیش رو. اگر کاربر موضوع خاصی خواست روی همان تمرکز کن.',
  explain:
    'حالت: توضیح یکپارچه. قیمت‌ها، تغییرها، وضعیت منابع و خبرها را در یک روایت منسجم و به‌هم‌پیوسته توضیح بده؛ تصویر کلی بازار، دلیل حرکت‌ها، پیوند داده‌ها با خبرها و ریسک‌های مهم را در یک متن واحد ارائه کن.',
};

const TRANSLATE_PROMPT = `تو یک مترجم خبرهٔ بازار آلومینیوم هستی. متن خبر زیر را به فارسی روان، دقیق و حرفه‌ای ترجمه کن.
راهنماها:
- نام شرکت‌ها، نمادها و اصطلاحات تخصصی را در صورت رایج بودن حفظ کن (LME، SHFE، CBAM، آلومینا، بوکسیت، وارانت، پریمیوم، بک‌واردیشن/کانتانگو).
- همهٔ عددها، تاریخ‌ها و واحدها را دقیق نگه دار.
- فقط خود ترجمهٔ فارسی را بنویس؛ هیچ توضیح اضافه یا مقدمه‌ای نیاور.
- اگر متن ورودی از قبل فارسی است، همان را با ویرایش زبانی روان‌تر بازنویسی کن.`;

export interface AiRequestResult {
  status: number;
  data: Record<string, unknown>;
}

/** Shared handler for POST /api/ai/chat (Node and Worker). */
export async function handleAiRequest(
  hub: HubLike,
  env: Record<string, string | undefined> | null | undefined,
  body: unknown,
): Promise<AiRequestResult> {
  const cfg = resolveAiConfig(env);
  if (!cfg) {
    return {
      status: 503,
      data: { ok: false, error: 'کلید سرویس هوش مصنوعی تنظیم نشده است (ALX_AI_KEY).' },
    };
  }

  const b = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const modeRaw = String(b.mode || 'chat');
  const mode: AiMode = ['chat', 'analyze', 'explain', 'translate'].includes(modeRaw) ? (modeRaw as AiMode) : 'chat';

  try {
    if (mode === 'translate') {
      const text = String(b.text || '').trim().slice(0, 6000);
      if (!text) return { status: 422, data: { ok: false, error: 'متنی برای ترجمه وارد نشده است.' } };
      const translated = await callJarvis(cfg, {
        instructions: TRANSLATE_PROMPT,
        input: text,
        maxOutputTokens: 1600,
      });
      return { status: 200, data: { ok: true, mode, model: cfg.model, text: translated } };
    }

    const rawMessages = Array.isArray(b.messages) ? b.messages.slice(-12) : [];
    const messages: AiMessage[] = [];
    for (const m of rawMessages) {
      if (!m || typeof m !== 'object') continue;
      const mm = m as Record<string, unknown>;
      const content = String(mm.content || '').trim().slice(0, 4000);
      if (!content) continue;
      messages.push({ role: mm.role === 'assistant' ? 'assistant' : 'user', content });
    }
    if (!messages.length) {
      return { status: 422, data: { ok: false, error: 'پیامی برای ارسال وجود ندارد.' } };
    }

    const context = buildMarketContext(hub);
    const instructions = `${DOMAIN_PROMPT}\n\n${MODE_PROMPT[mode]}\n\n${context}`;
    const answer = await callJarvis(cfg, {
      instructions,
      input: messages,
      maxOutputTokens: mode === 'chat' ? 1800 : 2400,
    });
    return { status: 200, data: { ok: true, mode, model: cfg.model, text: answer } };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return { status: 502, data: { ok: false, error: msg.slice(0, 500) } };
  }
}
