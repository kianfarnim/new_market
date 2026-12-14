// Phase 5 + 7 — evidence pack, rule-based Persian report, and the post-generation validator.
// The renderer may only print numbers that exist in the evidence pack (or ×100 of them for percentages);
// the validator re-checks every Latin-digit number in the text and rejects the report on any mismatch.
// No LLM is used (decision: rule-based narration only), so no licensed data leaves the machine (P10).

import type { AnalysisState } from './engine.ts';
import type { Quantiles, SignalResult, Traced } from './types.ts';

export interface EvidencePack {
  meta: { version: string; generatedAt: string; asOf: string };
  config: Record<string, unknown>;
  derived: { freshCounts: Record<string, number>; nInstruments: number };
  state: AnalysisState;
}

export const buildEvidence = (s: AnalysisState, cfg: Record<string, unknown> = {}): EvidencePack => {
  const freshCounts: Record<string, number> = {};
  s.dataHealth.forEach((d) => { freshCounts[d.fresh] = (freshCounts[d.fresh] || 0) + 1; });
  const { scenario_sigma_bands, horizons, windows, confidence_cuts } = cfg as Record<string, unknown>;
  return { meta: { version: s.version, generatedAt: s.generatedAt, asOf: s.asOf }, config: { scenario_sigma_bands, horizons, windows, confidence_cuts }, derived: { freshCounts, nInstruments: s.dataHealth.length }, state: s };
};

const FRESH_FA: Record<string, string> = { LIVE: 'زنده', EOD: 'پایان روز', LAST: 'آخرین معامله', DLY: 'تأخیری', MAN: 'دستی', STALE: 'کهنه', SNAP: 'برش فایل', SIM: 'شبیه‌ساز', MIS: 'ناهم‌تاریخ', NA: 'بدون داده' };
const LBL = { fact: '[واقعیت داده]', inference: '[استنباط تحلیلی]', assumption: '[فرض/پارامتر]', external: '[دانش بیرونی — نیاز به تأیید]' } as const;

export function fmt(v: number | null | undefined, d = 1): string {
  if (typeof v !== 'number' || !Number.isFinite(v)) return '—';
  return v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
}
const dp = (unit: string, v: number) => (/%|ratio/.test(unit) ? (Math.abs(v) < 10 ? 2 : 1) : /CNY|USD|t$|^t$|IRT/.test(unit) && Math.abs(v) >= 100 ? 0 : Math.abs(v) < 10 ? 3 : 1);
export const tag = (t: Traced) => `⟦${t.id} · ${t.ts.slice(0, 10)} · ${t.src} · ${t.fresh}⟧`;
export const tv = (t: Traced | null | undefined, d?: number) => (t ? `${fmt(t.v, d ?? dp(t.unit, t.v))} ${t.unit} ${tag(t)}` : 'شواهد کافی نیست');
const warn = (t: Traced | null | undefined) => (!t ? '' : t.fresh === 'STALE' || t.fresh === 'SNAP' || t.fresh === 'MIS' ? ` ⚠️ ${FRESH_FA[t.fresh]}` : t.div ? ' ⚠️ اختلاف منابع (DIV)' : '');
const q = (x: Quantiles | null | undefined, d = 0) => (x ? `${fmt(x.p10, d)} / ${fmt(x.p50, d)} / ${fmt(x.p90, d)}` : '—');

export function renderMarkdown(p: EvidencePack): string {
  const s = p.state;
  const S = (id: string) => s.signals.find((x) => x.id === id);
  const B = (id: string) => s.base[id]?.value ?? null;
  const st = (id: string) => s.base[id]?.stats ?? null;
  const reg = (seg: string) => s.regimes.find((r) => r.segment === seg);
  const L: string[] = [];
  const push = (...x: string[]) => L.push(...x);
  const sell = s.trader.sellRef;
  const f = (id: string, h: number) => s.forecasts.find((x) => x.id === id && x.h === h);
  const conf = f(sell, 21)?.confidence;

  push(`# گزارش تحلیل و چشم‌انداز آلومینا/آلومینیوم — ALX Insight Engine`, '',
    `> تاریخ مبنا: \`${s.asOf.slice(0, 16)}Z\` · نسخهٔ موتور ${s.version} · روایت قاعده‌محور (بدون مدل زبانی) · قالب برچسب عدد: ⟦شناسه · تاریخ · منبع · تازگی⟧`, '',
    `> این گزارش تحلیل احتمالاتی است، نه توصیهٔ معاملاتی قطعی. هر پیش‌بینی با بازهٔ P10/P50/P90 و شرط ابطال آمده است.`, '');

  // 1 ---------------------------------------------------------------- executive summary
  push('## ۱. خلاصهٔ مدیریتی', '');
  const lme = reg('ساختار LME'); const ao = reg('آلومینای چین'); const arb = reg('آربیتراژ واردات چین'); const mac = reg('کلان');
  const c3 = S('X_C3');
  if (c3?.value) push(`- ${LBL.fact} ${LBL.inference} ساختار LME **${lme?.label ?? '—'}** است: اسپرد Cash−3M برابر ${tv(c3.value)}${c3.stats?.pct1y !== null && c3.stats ? `، صدک یک‌ساله ${fmt(c3.stats.pct1y, 0)}` : ''}.${warn(c3.value)}`);
  const f1 = f(sell, 21); const f3 = f('LME_3M', 21);
  if (f1) push(`- ${LBL.inference} ${sell} یک ماه آینده (۲۱ روز معاملاتی): P10/P50/P90 = ${q(f1)} USD/t از spot ${fmt(f1.spot, 1)}؛ احتمال بالاتر بودن ${fmt(f1.probUp * 100, 0)}٪؛ اعتماد **${f1.confidence.level}**.`);
  if (f3) push(`- ${LBL.inference} LME_3M یک ماه آینده: ${q(f3)} USD/t (اعتماد ${f3.confidence.level}).`);
  if (s.trader.ok) push(`- ${LBL.inference} اسپرد تبدیل ناخالص (فروش ${sell} QP ${s.trader.qp.sell}، خرید ${s.trader.buyRef}): **${fmt(s.trader.grossSpread, 0)} USD/t آلومینیوم**${s.trader.partial.length ? ' — جزئی (برخی هزینه‌ها نامعلوم)' : ''}.`);
  if (ao) push(`- ${LBL.inference} آلومینای چین در رژیم **${ao.label}** (${ao.evidence.slice(0, 2).join('؛ ')}).`);
  if (arb) push(`- ${LBL.inference} پنجرهٔ واردات آلومینیوم چین: **${arb.label}** (${arb.evidence.join('؛ ')}).`);
  const topCat = Object.entries(s.eventCounts).sort((a, b) => b[1] - a[1])[0];
  if (topCat) push(`- ${LBL.external} پرتکرارترین دستهٔ خبری ۳۰ روز اخیر: «${topCat[0]}» (${topCat[1]} تیتر).`);
  push('', `**دیدگاه یک‌ماهه (جهت ${sell}):** ${s.votes.net > 0.15 ? 'متمایل به صعود' : s.votes.net < -0.15 ? 'متمایل به نزول' : 'خنثی/نامعین'} (امتیاز خالص ${fmt(s.votes.net, 2)}${s.votes.conflict ? '؛ **تعارض سیگنال‌ها وجود دارد** — بخش ۴' : ''}). **اعتماد:** ${conf ? `${conf.level} (${fmt(conf.score, 2)}) — ${conf.reasons.join('؛ ') || 'بدون هشدار'}` : '—'}.`, '');
  push(`**پیامد برای معامله‌گر:** ${s.trader.ok && lme?.label === 'تنگ' ? 'تنگی نزدیک LME قیمت QP فروش را فعلاً بالا نگه داشته، اما بک‌وارِیشن یعنی بازار انتظار افت Cash به سمت 3M را دارد؛ هر روز تأخیر در قفل کردن قیمت فروش، در معرض همین همگرایی است.' : 'شواهد برای دیدگاه جهت‌دار قوی کافی نیست؛ اندازهٔ موقعیت باز را محدود نگه دارید و شرط‌های ابطال بخش ۷ را پایش کنید.'}`, '');

  // 2 ---------------------------------------------------------------- data health
  push('## ۲. سلامت داده', '');
  const cnt: Record<string, number> = {};
  s.dataHealth.forEach((d) => { cnt[d.fresh] = (cnt[d.fresh] || 0) + 1; });
  push(`${LBL.fact} وضعیت ${s.dataHealth.length} شاخص کاتالوگ: ${Object.entries(cnt).map(([k, v]) => `${FRESH_FA[k] || k} (${k}): ${v}`).join(' · ')}. شاخص‌های دارای DIV: ${s.dataHealth.filter((d) => d.div).map((d) => d.id).join('، ') || 'هیچ'}.`, '');
  push('| شاخص | تازگی | وزن | تاریخ | منبع | تاریخچه (روز) |', '|---|---|---:|---|---|---:|');
  for (const d of s.dataHealth) push(`| ${d.id} | ${d.fresh}${d.div ? ' · DIV' : ''} | ${fmt(d.w, 2)} | ${d.ts ? d.ts.slice(0, 10) : '—'} | ${d.src ?? '—'} | ${d.histN} |`);
  const gaps = s.dataHealth.filter((d) => d.fresh === 'NA' || d.fresh === 'SNAP').map((d) => d.id);
  push('', `**شکاف‌ها:** ${gaps.join('، ') || '—'}. سیگنال‌های محاسبه‌نشده به‌دلیل کمبود داده/پارامتر: ${s.signals.filter((x) => !x.value).map((x) => `${x.id} (${x.missing.map((m) => m.id).join('+')})`).join('، ') || '—'}.`, '');
  push('**پیامد برای معامله‌گر:** هر عددی که برچسب SNAP/STALE/MIS دارد فقط برای جهت‌یابی است؛ پیش از تصمیم خرید آلومینا، قیمت SMM و FOB روز را از منبع مجاز تأیید کنید.', '');

  // 3 ---------------------------------------------------------------- current state by segment
  push('## ۳. وضعیت کنونی به تفکیک بخش', '');
  const segs: Array<[string, string[], string[]]> = [
    ['LME', ['LME_CASH', 'LME_3M', 'LME_15M', 'LME_DEC27', 'LME_STOCK', 'LME_CANCEL'], ['X_C3', 'X_3M_15M', 'X_DEC27_3M', 'X_CWR', 'X_CARRY_FIN', 'X_CONTANGO_VS_CARRY']],
    ['چین', ['SHFE_AL', 'SHFE_AO', 'SMM_AO', 'AO_WARRANT', 'CN_AO_STOCK', 'SHFE_STOCK', 'CN_PREM'], ['X_SHFE_LME', 'X_IMP_ARB', 'X_IMP_ARB_UB', 'X_AO_BASIS']],
    ['آلومینا و مواد اولیه', ['WA_FOB', 'AUS_FRT', 'BAUX_CIF', 'BAUX_FOB', 'GUINEA_SHIP', 'ANODE_TENDER', 'BDI'], ['X_AO_CFR', 'X_AO_IMP_PARITY', 'X_AO_IMP_GAP', 'X_AO_EXP_PARITY', 'X_AO_EXP_GAP', 'X_AO_AL_RATIO', 'X_AO_AL_RATIO_SHFE', 'X_SMELT_AO_SHARE', 'X_REFINE_BAUX_CNY']],
    ['پریمیوم‌ها و انرژی', ['ROT_DP', 'ROT_DUP', 'MWP', 'MJP', 'BRENT', 'EUA'], ['X_ROT_DUTY', 'X_MWP_USD', 'X_EUA_USD']],
    ['کلان', ['DXY', 'USDCNY', 'EURUSD', 'UST10', 'US_FFR'], []],
    ['سهام', ['EQ_AA', 'EQ_CENX', 'EQ_NHY', 'EQ_RUSAL', 'EQ_CHALCO', 'EQ_HONGQ', 'EQ_S32'], []],
    ['ایران', ['IRR_FREE', 'IRR_CEX', 'IME_AL'], ['X_FX_GAP', 'X_IME_USD', 'X_IME_PREM']],
  ];
  for (const [name, ids, sigs] of segs) {
    push(`### ${name}`, '', '| شاخص | مقدار | Δ1روز | Δ5روز | Δ21روز | z60 | صدک ۱ساله | رژیم | برچسب |', '|---|---|---:|---:|---:|---:|---:|---|---|');
    for (const id of ids) {
      const v = B(id); const x = st(id);
      push(`| ${id} | ${v ? `${fmt(v.v, dp(v.unit, v.v))} ${v.unit} ⟦${v.ts.slice(0, 10)} · ${v.src} · ${v.fresh}⟧${warn(v)}` : 'بدون داده'} | ${fmt(x?.d1, 2)} | ${fmt(x?.d5, 2)} | ${fmt(x?.d21, 2)} | ${fmt(x?.z60, 2)} | ${fmt(x?.pct1y, 0)} | ${x?.regime ?? '—'}${x?.breakFlag ? ' ⚠️شکست' : ''} | ${v ? (v.fresh === 'SNAP' ? LBL.external : LBL.fact) : '—'} |`);
    }
    for (const id of sigs) {
      const r = S(id); if (!r) continue;
      push(`| ${id} | ${r.value ? `${tv(r.value)}${warn(r.value)}` : `شواهد کافی نیست (${r.missing.map((m) => m.id).join('، ')})`} | ${fmt(r.stats?.d1, 2)} | ${fmt(r.stats?.d5, 2)} | ${fmt(r.stats?.d21, 2)} | ${fmt(r.stats?.z60, 2)} | ${fmt(r.stats?.pct1y, 0)} | ${r.stats?.regime ?? '—'} | ${LBL.inference} |`);
    }
    push('', `> فرمول‌ها: ${sigs.map((id) => { const r = S(id); return r ? `\`${id} = ${r.formula}\`` : ''; }).filter(Boolean).join(' · ') || '—'}`, '');
    const interp = sigs.map((id) => S(id)).filter((r): r is SignalResult => !!r?.value).map((r) => `${r.label}: ${r.interp}`);
    if (interp.length) push(`${LBL.inference} ${interp.join(' · ')}`, '');
  }
  push(`**رژیم‌ها:** ${s.regimes.map((r) => `${r.segment} = **${r.label}** (اعتماد ${r.confidence})`).join(' · ')}`, '');
  push(`**پیامد برای معامله‌گر:** ${arb?.label === 'پنجره بسته' ? 'با بسته بودن پنجرهٔ واردات چین، فلز چینی به سمت صادرات/محصولات نیم‌ساخته فشار می‌آورد و پشتوانهٔ تقاضای چین برای LME ضعیف است.' : 'وضعیت آربیتراژ قطعی نیست؛ پریمیوم یانگشان را وارد سامانه کنید.'} ${ao?.label === 'مازاد' ? 'آلومینای چین در فاز مازاد است: زمان‌بندی خرید آلومینا به نفع خریدار است، به شرط پایش وارانت‌ها.' : ''}`, '');

  // 4 ---------------------------------------------------------------- causal chains & attribution
  push('## ۴. زنجیره‌های علّی و سهم عوامل', '');
  push('| یال (پیشینی) | علامت | وضعیت تجربی | بهترین تأخیر (روز) | r | p (بونفرونی) | p گرنجر | r جزئی (کنترل DXY) | n |', '|---|---|---|---:|---:|---:|---:|---:|---:|');
  for (const t of s.graph.tests) push(`| ${t.from} → ${t.to} | ${t.sign} | ${({ confirmed: 'تأیید تجربی (پیش‌نگر)', contemporaneous: 'هم‌زمان (جهت نامشخص)', contradicted: 'خلاف انتظار', unconfirmed: 'فرضیهٔ تأییدنشده', insufficient: 'فرضیهٔ تأییدنشده — داده ناکافی', identity: 'تعریفی' } as Record<string, string>)[t.status]} | ${t.bestLag ?? '—'} | ${fmt(t.rBest, 2)} | ${fmt(t.pBest, 3)} | ${fmt(t.grangerP, 3)} | ${fmt(t.partialR, 2)} | ${t.n} |`);
  push('', `> ${LBL.inference} «هم‌زمان» یعنی هم‌حرکتی معنادار در همان روز؛ جهت علیت از داده شناسایی نمی‌شود. «تأیید تجربی» فقط وقتی است که علامت درست باشد و متغیر مبدأ در آزمون گرنجر پیش‌نگر باشد.`, '');
  for (const a of s.attribution) {
    if (!a.r2 && a.r2 !== 0) { push(`- سهم عوامل ${a.target}: ${a.note}`); continue; }
    push(`**سهم عوامل در تغییر ${a.target}** (رگرسیون ${a.window}روزه ${a.start}→${a.end}، R²=${fmt(a.r2, 2)}، واحد: ${a.units === 'log-return' ? 'بازده لگاریتمی ×۱۰۰ (٪)' : 'تفاضل'}):`, '',
      '| عامل | β | خطای معیار | سهم ۵روزه | سهم ۲۱روزه |', '|---|---:|---:|---:|---:|');
    const sc = a.units === 'log-return' ? 100 : 1;
    for (const x of a.factors) push(`| ${x.id} | ${fmt(x.beta, 3)} | ${fmt(x.se, 3)} | ${fmt(x.contrib5 * sc, 2)} | ${fmt(x.contrib21 * sc, 2)} |`);
    push(`| **واقعی** | | | ${fmt((a.actual5 ?? NaN) * sc, 2)} | ${fmt((a.actual21 ?? NaN) * sc, 2)} |`, `| **باقیماندهٔ تبیین‌نشده** | | | ${fmt((a.resid5 ?? NaN) * sc, 2)} | ${fmt((a.resid21 ?? NaN) * sc, 2)} |`, '', `> ${a.note}`, '');
  }
  push('**لایهٔ رویداد (۳۰ روز اخیر):**', '');
  for (const e of s.events.slice(0, 12)) {
    const an = e.anomalies.slice(0, 3).map((x) => `${x.id} ${x.date} z=${fmt(x.z, 1)}`).join('، ');
    push(`- ${LBL.external} ${e.date} · ${e.src}: «${e.title}» → دسته: ${e.categories.join('، ')} → گره‌ها: ${e.nodes.slice(0, 4).join('، ')}${an ? ` → ناهنجاری هم‌زمان: ${an}` : ''}${e.explainsResidual.length ? ` → توضیح‌دهندهٔ باقیماندهٔ ${e.explainsResidual.join('، ')}` : ''}`);
  }
  push('', '**تعارض سیگنال‌ها (قاعدهٔ صریح):** ' + s.votes.rule, '', '| منبع | جهت | وزن | دلیل |', '|---|---:|---:|---|');
  for (const v of s.votes.votes) push(`| ${v.source} | ${v.dir > 0 ? '+' : v.dir < 0 ? '−' : '0'} | ${fmt(v.weight, 2)} | ${v.why} |`);
  push('', `**قالب روایت علّی:** ${chain(s)}`, '');
  const a0 = s.attribution.find((a) => a.target === 'LME_3M');
  const top = a0 && a0.factors.length ? [...a0.factors].sort((x, y) => Math.abs(y.contrib21) - Math.abs(x.contrib21))[0] : null;
  const dxyF = a0?.factors.find((x) => x.id === 'DXY');
  push(`**پیامد برای معامله‌گر:** ${a0 && a0.r2 !== null && top ? `بیشترین سهم آماری در حرکت ۲۱روزهٔ LME_3M از ${top.id} است و سهم دلار ${dxyF && Math.abs(dxyF.contrib21) < Math.abs(top.contrib21) / 3 ? 'ناچیز است؛ پوشش با ابزار ارزی/دلاری ریسک قیمت فلز را کم نمی‌کند' : 'قابل‌توجه است'}. حرکت اخیر عمدتاً «ویژهٔ آلومینیوم» (هم‌حرکت با شانگهای و ساختار بازار LME) است.` : 'شواهد کافی برای تجزیهٔ سهم عوامل نیست.'}`, '');

  // 5 ---------------------------------------------------------------- trader margin
  push('## ۵. حاشیهٔ معامله‌گر و حساسیت‌ها', '');
  const t = s.trader;
  if (!t.ok) push(`شواهد کافی نیست: ${t.missing.map((m) => `${m.id} (${m.reason})`).join('، ')}`, '');
  else {
    push(`${LBL.inference} فرمول: \`spread = QP(${t.sellRef}, ${t.qp.sell}) − α × [FOB(${t.buyModel?.desc ?? t.buyRef}) + حمل آلومینا] − تولینگ − لجستیک − مالی − پوشش\``, '',
      '| جزء | مقدار (USD/t آلومینیوم) | منبع |', '|---|---:|---|',
      `| قیمت فروش برآوردی QP | ${fmt(t.sellPrice, 1)} | ${t.inputs[0] ? tag(t.inputs[0]) : ''} ${t.qp.sell === 'M+1_avg' ? '(درون‌یابی Cash→3M تا میانهٔ ماه بعد)' : ''} |`,
      `| α (تن آلومینا/تن) | ${fmt(t.alpha, 2)} | ${LBL.assumption} config |`,
      `| قیمت خرید آلومینا FOB چین (USD/t آلومینا؛ مدل: ${t.buyModel?.mode ?? '—'}) | ${fmt(t.aluminaUsd, 1)} | ${t.inputs[1] ? tag(t.inputs[1]) : ''} ${t.inputs[2] ? tag(t.inputs[2]) : ''} |`,
      `| آلومینای تحویلی | ${fmt(t.aluminaDelivered, 1)} | |`,
      `| **اسپرد ناخالص** | **${fmt(t.grossSpread, 1)}** | ${LBL.inference} |`);
    for (const [k, v] of Object.entries(t.costs)) push(`| هزینهٔ ${k} | ${v === null ? 'نامعلوم' : fmt(v, 1)} | ${LBL.assumption} |`);
    push(`| **اسپرد خالص (با هزینه‌های معلوم)** | **${fmt(t.netSpread, 1)}** | |`, '');
    if (t.partial.length) push(`> ⚠️ ${t.partial.join(' · ')}`, '');
    if (t.greeks) push('**حساسیت‌ها (USD/t آلومینیوم):**', '', '| شوک | اثر بر اسپرد |', '|---|---:|',
      `| LME +۱٪ | ${fmt(t.greeks.lme1pct, 1)} |`, `| آلومینا +۱٪ | ${fmt(t.greeks.ao1pct, 1)} |`, `| USDCNY +۱٪ (یوان ضعیف‌تر) | ${fmt(t.greeks.usdcny1pct, 1)} |`, ...(t.greeks.lme1pctNet !== null ? [`| LME +۱٪ (خالص، با خرید گره‌خورده به LME) | ${fmt(t.greeks.lme1pctNet, 1)} |`] : []), `| کرایهٔ آلومینا +۱۰ USD/t | ${fmt(t.greeks.freight10, 1)} |`, '');
    if (t.risk) push('**ریسک‌ها:**', '', `- ریسک پایه: همبستگی ۶۰روزهٔ بازده ${t.sellRef} و ${t.buyRef}(USD) = ${fmt(t.risk.corr60, 2)}؛ نوسان سالانه ${fmt(t.risk.volSellAnn, 1)}٪ در برابر ${fmt(t.risk.volBuyAnn, 1)}٪. ${LBL.fact}`,
      `- ریسک ناهمزمانی QP (یک ماه فاصله بین قیمت‌گذاری خرید و فروش): انحراف معیار تغییر ۲۱روزهٔ ${t.sellRef} = ${fmt(t.risk.qpMismatchUsd, 0)} USD/t. ${LBL.inference}`,
      `- ریسک ارز: انحراف معیار تغییر ۲۱روزهٔ α×آلومینا(USD) ناشی از USDCNY = ${fmt(t.risk.fxRiskUsd, 1)} USD/t. ${LBL.inference}`,
      `- نوسان اسپرد ناخالص (تغییر ۲۱روزه): ${fmt(t.risk.spreadVol21, 0)} USD/t. ریسک کرایه: دادهٔ تاریخی AUS_FRT کافی نیست → فقط حساسیت بالا.`, '');
    for (const dcp of s.traderDecomp) if (dcp) push(`- تجزیهٔ دقیق تغییر اسپرد ${dcp.from}→${dcp.to}: سهم LME ${fmt(dcp.dLme, 0)}، سهم قیمت آلومینا ${fmt(dcp.dAoPrice, 0)}، سهم ارز ${fmt(dcp.dFx, 0)}، جمع ${fmt(dcp.total, 0)} USD/t.`);
    if (s.traderForecast.length) { push('', '| افق | اسپرد ناخالص P10 / P50 / P90 (USD/t) |', '|---|---|'); for (const x of s.traderForecast) push(`| ${x.label} | ${q(x.margin)} |`); }
    push('');
  }
  push(`**پیامد برای معامله‌گر:** ${t.ok && t.greeks ? `هر ۱٪ حرکت LME حدود ${fmt(t.greeks.lme1pct, 0)} دلار و هر ۱٪ حرکت آلومینا حدود ${fmt(-t.greeks.ao1pct, 0)} دلار بر اسپرد هر تن اثر دارد؛ ریسک غالب سمت فروش (LME) است و پوشش فروش LME اولویت ریسکی بالاتری از پوشش آلومینا دارد.` : 'بدون ورودی‌های قرارداد، حاشیه قابل محاسبه نیست.'}`, '');

  // 6 ---------------------------------------------------------------- outlook
  push('## ۶. چشم‌انداز (P10 / P50 / P90)', '', '| شاخص | افق | spot | P10 | P50 | P90 | P(بالاتر) | لایه‌ها (وزن) | اعتماد |', '|---|---|---:|---:|---:|---:|---:|---|---|');
  for (const x of s.forecasts) {
    const lay = Object.entries(x.layers).filter(([, v]) => v).map(([k, v]) => `${k} ${fmt((v as { weight: number }).weight * 100, 0)}٪`).join('، ');
    const d = x.spot > 100 ? 0 : x.spot > 10 ? 2 : 4;
    push(`| ${x.id} | ${x.horizon} | ${fmt(x.spot, d)} | ${fmt(x.p10, d)} | ${fmt(x.p50, d)} | ${fmt(x.p90, d)} | ${fmt(x.probUp * 100, 0)}٪ | ${lay} | ${x.confidence.level} |`);
  }
  push('', `> ${LBL.inference} مرکز توزیع = ترکیب وزنی لایه‌ها (وزن پیشین × مهارت بک‌تست)؛ پهنا = GARCH(۱،۱) + واگرایی لایه‌ها. لایهٔ منحنی فقط درون‌یابی می‌کند و برای افق‌های فراتر از منحنی موجود حذف می‌شود.`, '');
  push('**سابقهٔ عملکرد (بک‌تست پیش‌رونده، نقطه‌در‌زمان):**', '', '| شاخص | افق | n | MAPE مدل | MAPE گام تصادفی | مهارت | درستی جهت | پوشش ۸۰٪ | Brier |', '|---|---:|---:|---:|---:|---:|---:|---:|---:|');
  for (const b of s.backtests) for (const r of b.horizons) push(`| ${b.id} | ${r.h} | ${r.n} | ${fmt(r.mape, 2)} | ${fmt(r.mapeRW, 2)} | ${fmt(r.skill, 2)} | ${fmt(r.dirHit, 0)} | ${fmt(r.coverage80, 0)} | ${fmt(r.brier, 3)} |`);
  push('', `پیش‌بینی‌های زندهٔ نمره‌گرفته: ${s.trackRecord.length ? s.trackRecord.map((r) => `${r.target_id} h=${r.h}: n=${r.n}، MAPE ${fmt(r.mape, 2)}٪، پوشش ${fmt(r.coverage, 0)}٪`).join(' · ') : 'هنوز هیچ پیش‌بینی‌ای به سررسید نرسیده است'}.`, '');
  push(`**پیامد برای معامله‌گر:** بازهٔ P10–P90 را به‌عنوان «محدودهٔ برنامه‌ریزی» برای قیمت QP به کار ببرید؛ ${s.backtests.some((b) => b.horizons.some((r) => (r.skill ?? 0) > 0.05)) ? 'مدل در برخی افق‌ها مهارت مثبت نسبت به گام تصادفی داشته است.' : 'مدل در بک‌تست برتری معناداری بر گام تصادفی نداشته؛ مرکز توزیع را نزدیک قیمت فعلی/منحنی فرض کنید و روی پهنای بازه تمرکز کنید.'}`, '');

  // 7 ---------------------------------------------------------------- scenarios
  push('## ۷. سناریوها', '');
  if (!s.scenarios) push('شواهد کافی نیست.', '');
  else {
    const sc = s.scenarios;
    push(`${LBL.inference} افق ${sc.h} روز معاملاتی؛ باندها بر حسب σ بلندمدت (${fmt(sc.lrSigma * 100, 1)}٪)؛ احتمال‌ها از شبیه‌سازی مونت‌کارلوی هم‌بستهٔ ${sc.target}، آلومینا و USDCNY.`, '',
      '| سناریو | احتمال | سازوکار | محرک‌های قابل‌مشاهده | شرط ابطال | بازهٔ ' + sc.target + ' | بازهٔ آلومینا (CNY/t) | بازهٔ اسپرد ناخالص |', '|---|---:|---|---|---|---|---|---|');
    const cur = (id: string) => s.base[id]?.value?.v ?? s.signals.find((y) => y.id === id)?.value?.v;
    const met = (r: { id: string; op: string; x: number }) => { const v = cur(r.id); if (typeof v !== 'number') return ''; const ok = r.op === '>' || r.op === 'xa' ? v > r.x : v < r.x; return ok ? ' ✅برقرار' : ' ⬜برقرار نیست'; };
    for (const x of sc.items) {
      const ao = Object.entries(x.ranges).find(([k]) => k !== sc.target && k !== 'MARGIN')?.[1];
      push(`| ${x.name} | ${fmt(x.probability * 100, 1)}٪ | ${x.mechanism} | ${x.triggers.map((r) => `${r.id} ${r.op} ${fmt(r.x, 1)}${met(r)}`).join('؛ ') || '—'} | ${x.invalidation.map((r) => `${r.id} ${r.op} ${fmt(r.x, 1)}`).join('؛ ') || '—'} | ${q(x.ranges[sc.target])} | ${q(ao)} | ${q(x.ranges.MARGIN)} |`);
    }
    push('', '> شرط‌های ابطال به‌صورت خودکار قاعدهٔ هشدار سرور (webhook/تلگرام) ثبت می‌شوند. سازوکارها روایت قاعده‌محورند (استنباط) و احتمال‌ها از توزیع شرطی مدل.', '');
  }
  push('**پیامد برای معامله‌گر:** سناریوی دارای بیشترین احتمال را برای بودجه و دو سناریوی مجاور را برای آزمون تنش اسپرد به کار ببرید؛ عبور از هر شرط ابطال یعنی بازنگری فوری نسبت پوشش.', '');

  // 8 ---------------------------------------------------------------- risks & watchlist
  push('## ۸. ریسک‌ها و فهرست پایش', '', '| شاخص | شرط | آستانه | دلیل/منشأ آستانه | اقدام پیشنهادی (گزینه) |', '|---|---|---:|---|---|');
  for (const r of s.rules) push(`| ${r.id} | ${r.op} | ${fmt(r.x, 2)} | ${r.why} | ${actionFor(r.id, r.op)} |`);
  push('', '**پیامد برای معامله‌گر:** این فهرست همان قواعد هشدار خودکار است؛ واکنش به هر هشدار باید از پیش در سیاست ریسک تعریف شده باشد.', '');

  // 9 ---------------------------------------------------------------- operational options
  push('## ۹. ملاحظات عملیاتی (تحلیل گزینه‌ها، نه توصیهٔ قطعی)', '');
  const fAO = f(t.buyRef, 21);
  push(`- **زمان‌بندی خرید آلومینا:** ${fAO ? `توزیع یک‌ماههٔ ${t.buyRef}: ${q(fAO)} (spot ${fmt(fAO.spot, 0)}). ` : ''}گزینهٔ الف: خرید تدریجی (میانگین‌گیری) برای کاهش ریسک زمان‌بندی؛ گزینهٔ ب: خرید یکجا اگر رژیم «مازاد» تأیید و وارانت‌ها رو به افزایش باشند؛ گزینهٔ ج: تعویق تا روشن شدن مسیر مبنا.`,
    `- **نسبت پوشش LME:** با QP ${t.qp.sell} و حساسیت ${t.greeks ? fmt(t.greeks.lme1pct, 0) : '—'} USD/t به ازای ۱٪، گزینه‌ها: پوشش کامل محمولهٔ قیمت‌گذاری‌شده (حذف ریسک جهت، پذیرش ریسک پایه)، پوشش جزئی متناسب با اعتماد (${conf?.level ?? '—'})، یا پوشش پلکانی در طول QP. در بک‌وارِیشن، فروش آتی 3M پایین‌تر از Cash است — هزینهٔ پوشش در فرض‌ها لحاظ شود.`,
    `- **مدیریت QP:** ناهمزمانی خرید (QP ${t.qp.buy}) و فروش (QP ${t.qp.sell}) ریسکی برابر حدود ${t.risk ? fmt(t.risk.qpMismatchUsd, 0) : '—'} USD/t (یک انحراف معیار ۲۱روزه) ایجاد می‌کند؛ گزینه: هم‌ترازی QPها در قرارداد یا پوشش میانگین ماهانهٔ LME (TAPO/میانگین).`,
    `- **ارز:** حساسیت USDCNY ${t.greeks ? fmt(t.greeks.usdcny1pct, 1) : '—'} USD/t به ازای ۱٪؛ گزینه: پوشش CNH فوروارد برای مبلغ یوانی خرید آلومینا در فاصلهٔ قرارداد تا پرداخت.`, '');
  push('**پیامد برای معامله‌گر:** انتخاب بین گزینه‌ها تابع سیاست ریسک، سرمایهٔ در گردش و شرایط قرارداد شماست؛ موتور فقط توزیع پیامدها را نشان می‌دهد.', '');

  // 10 --------------------------------------------------------------- limitations
  push('## ۱۰. محدودیت‌ها، فرض‌ها و منابع', '');
  const unv = s.params.filter((x) => !x.verified_at);
  push(`- ${LBL.assumption} پارامترهای تأییدنشده (verified_at خالی): ${unv.map((x) => `${x.key}=${x.v === null ? 'تعریف‌نشده' : fmt(x.v, 4)}`).join('، ') || '—'}.`,
    '- همبستگی و آزمون گرنجر علیت را اثبات نمی‌کنند؛ گراف پیشینی فرضیه است تا وقتی داده آن را تأیید کند (P8).',
    '- تعطیلات بورس‌ها مدل نشده؛ جلسهٔ شب SHFE به روز معاملاتی بعد نسبت داده می‌شود. LME از جدول عمومی Westmetall (قیمت رسمی روز) است.',
    '- لایهٔ منحنی بدون LME_15M/LME_DEC27 زنده فقط تا افق ۳ ماه برای Cash فعال است. بک‌تست بر داده‌ای است که امروز در دسترس است (بدون بازنگری‌های تاریخی منبع).',
    ...s.licenseNotes.map((x) => `- مجوز: ${x}`),
    `- منابع داده: ${[...new Set(s.dataHealth.map((d) => d.src).filter(Boolean))].join('، ')}.`, '');
  push('**پیامد برای معامله‌گر:** پیش از اتکا به خروجی‌های بخش ۵ تا ۷، پارامترهای قرارداد (تولینگ، لجستیک، تأمین مالی) و ضرایب فنی را در config تأیید و تاریخ‌گذاری کنید.', '');
  return L.join('\n');
}

function chain(s: AnalysisState): string {
  const ev = s.events.find((e) => e.categories.some((c) => /ساختار|LME/.test(c)));
  const c3 = s.signals.find((x) => x.id === 'X_C3')?.value;
  if (!ev || !c3) return 'شواهد کافی نیست';
  return `${ev.date} «${ev.title}» [دانش بیرونی — نیاز به تأیید] ← سازوکار: کمبود فلز قابل‌تحویل در انبارهای LME و مداخلهٔ بورس [استنباط تحلیلی] ← شاخص: X_C3 = ${fmt(c3.v, 1)} USD/t ⟦${c3.ts.slice(0, 10)} · CALC · ${c3.fresh}⟧ [واقعیت داده] ← اثر بر بازار: Cash بالاتر از 3M، پریمیوم فیزیکی و قیمت QP نزدیک بالا ← پیامد برای معامله‌گر: فروش با QP نزدیک‌تر سودمندتر است اما ریسک بازگشت بک‌وارِیشن بالاست`;
}

function actionFor(id: string, op: string): string {
  if (/LME|X_C3/.test(id)) return op === 'xb' || op === '<' ? 'بازبینی نسبت پوشش فروش؛ بررسی جلو انداختن قیمت‌گذاری' : 'بازبینی سناریو؛ بررسی تعویق قیمت‌گذاری فروش';
  if (/IMP_ARB/.test(id)) return 'بازبینی دیدگاه تقاضای چین و پریمیوم آسیا';
  if (/CWR/.test(id)) return 'پایش احتمال تشدید بک‌وارِیشن';
  if (/TRADER/.test(id)) return 'توقف قراردادهای جدید تا بازبینی حاشیه';
  return 'بازبینی';
}

// ---------------------------------------------------------------------- validator (Phase 5)
export function collectNumbers(o: unknown, out: number[] = []): number[] {
  if (typeof o === 'number' && Number.isFinite(o)) out.push(o);
  else if (Array.isArray(o)) for (const x of o) collectNumbers(x, out);
  else if (o && typeof o === 'object') for (const v of Object.values(o)) collectNumbers(v, out);
  return out;
}

export function validateReport(text: string, pack: EvidencePack): { ok: boolean; unmatched: string[]; checked: number } {
  const nums = collectNumbers(pack);
  const pool = [...nums, ...nums.map((x) => x * 100), ...nums.map((x) => -x), ...nums.map((x) => -x * 100)];
  pool.sort((a, b) => a - b);
  const clean = text.replace(/⟦[^⟧]*⟧/g, ' ').replace(/`[^`]*`/g, ' ').replace(/\d{4}-\d{2}-\d{2}(T[\d:.]+Z?)?/g, ' ').replace(/https?:\/\/\S+/g, ' ').replace(/«[^»]*»/g, ' ');
  const re = /(?<![A-Za-z_\d.])[-−]?\d[\d,]*(?:\.\d+)?(?![\dA-Za-z_])/g;
  const unmatched: string[] = [];
  let checked = 0;
  for (const m of clean.match(re) || []) {
    const raw = m.replace('−', '-');
    const v = Number(raw.replace(/,/g, ''));
    if (!Number.isFinite(v)) continue;
    checked++;
    const dec = (raw.split('.')[1] || '').length;
    const tol = 0.5 * 10 ** -dec + 1e-9;
    let lo = 0; let hi = pool.length - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (pool[mid] < v - tol) lo = mid + 1; else hi = mid; }
    if (!(Math.abs(pool[lo] - v) <= tol)) unmatched.push(m);
  }
  return { ok: unmatched.length === 0, unmatched, checked };
}

export function renderHtml(md: string): string {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const inline = (s: string) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
  const out: string[] = [];
  const lines = md.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (/^\|/.test(l)) {
      const rows: string[] = [];
      while (i < lines.length && /^\|/.test(lines[i])) { if (!/^\|[-:| ]+\|$/.test(lines[i])) rows.push(lines[i]); i++; }
      i--;
      out.push('<table>' + rows.map((r, k) => `<tr>${r.slice(1, -1).split('|').map((c) => `<${k ? 'td' : 'th'}>${inline(c.trim())}</${k ? 'td' : 'th'}>`).join('')}</tr>`).join('') + '</table>');
    } else if (/^### /.test(l)) out.push(`<h3>${inline(l.slice(4))}</h3>`);
    else if (/^## /.test(l)) out.push(`<h2>${inline(l.slice(3))}</h2>`);
    else if (/^# /.test(l)) out.push(`<h1>${inline(l.slice(2))}</h1>`);
    else if (/^> /.test(l)) out.push(`<blockquote>${inline(l.slice(2))}</blockquote>`);
    else if (/^- /.test(l)) out.push(`<li>${inline(l.slice(2))}</li>`);
    else if (l.trim()) out.push(`<p>${inline(l)}</p>`);
  }
  return `<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><title>ALX Insight</title><style>body{font-family:Vazirmatn,Tahoma,sans-serif;max-width:1100px;margin:auto;padding:16px;line-height:1.8}table{border-collapse:collapse;margin:8px 0;font-size:13px}td,th{border:1px solid #bbb;padding:3px 6px}th{background:#eee}blockquote{color:#555;border-right:3px solid #999;margin:6px 0;padding-right:8px}code{direction:ltr;unicode-bidi:embed}</style><body>${out.join('\n')}</body></html>`;
}
