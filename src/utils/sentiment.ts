export type SentimentLabel = 'bull' | 'bear' | 'neutral';

export interface SentimentScoreResult {
  /** Continuous normalized score in [-1, +1] */
  score: number;
  /** Scaled score in [-100, +100] */
  index: number;
  /** Discrete polarity bucket */
  label: SentimentLabel;
  /** Confidence in [0, 1] based on matched signal strength */
  confidence: number;
  /** Keywords that contributed to the score */
  matchedTerms: string[];
}

interface LexiconEntry {
  term: string;
  weight: number;
  re: RegExp;
}

const POSITIVE_LEXICON: LexiconEntry[] = [
  { term: 'surge', weight: 2.3, re: /\bsurg(e|es|ed|ing)\b/i },
  { term: 'soar', weight: 2.3, re: /\bsoar(s|ed|ing)?\b/i },
  { term: 'record high', weight: 2.4, re: /\brecord\s+high\b/i },
  { term: 'rally', weight: 2.0, re: /\brall(y|ies|ied|ying)\b/i },
  { term: 'shortage', weight: 2.1, re: /\bshortage(s)?\b/i },
  { term: 'deficit', weight: 2.0, re: /\bdeficit(s)?\b/i },
  { term: 'outage', weight: 1.9, re: /\boutage(s)?\b/i },
  { term: 'disrupt', weight: 1.7, re: /\bdisrupt(ion|ions|ed|ing|s)?\b/i },
  { term: 'strike', weight: 1.6, re: /\bstrike(s|d|ing)?\b/i },
  { term: 'tight', weight: 1.6, re: /\btight(en|ening|ness|er)?\b/i },
  { term: 'sanction', weight: 1.6, re: /\bsanction(s|ed|ing)?\b/i },
  { term: 'tariff', weight: 1.4, re: /\btariff(s)?\b/i },
  { term: 'jump', weight: 1.7, re: /\bjump(s|ed|ing)?\b/i },
  { term: 'spike', weight: 1.7, re: /\bspike(s|d|ing)?\b/i },
  { term: 'rebound', weight: 1.5, re: /\brebound(s|ed|ing)?\b/i },
  { term: 'boost', weight: 1.5, re: /\bboost(s|ed|ing)?\b/i },
  { term: 'bullish', weight: 2.1, re: /\bbullish\b/i },
  { term: 'optimism', weight: 1.8, re: /\boptimis(m|tic)\b/i },
  { term: 'upside', weight: 1.5, re: /\bupside\b/i },
  { term: 'undervalued', weight: 1.4, re: /\bundervalued\b/i },
  { term: 'strong', weight: 1.3, re: /\bstrong(er|est|ly)?\b/i },
  { term: 'rise', weight: 1.3, re: /\bris(e|es|en|ing)|rose\b/i },
  { term: 'gain', weight: 1.3, re: /\bgain(s|ed|ing)?\b/i },
  { term: 'climb', weight: 1.4, re: /\bclimb(s|ed|ing)?\b/i },
  { term: 'expand', weight: 1.2, re: /\bexpand(s|ed|ing)?|expansion\b/i },
  { term: 'demand', weight: 1.0, re: /\b(rising|higher|strong|growing|robust)\s+demand\b/i },
  { term: 'beat', weight: 1.4, re: /\bbeat(s|ing)?\b/i },
  { term: 'upgrade', weight: 1.5, re: /\bupgrade(s|d|ing)?\b/i },
  { term: 'cut', weight: 1.2, re: /\b(output|supply|production|capacity|rate)\s+cut(s)?\b/i },
  { term: 'record', weight: 1.2, re: /\brecord\b/i },
  { term: 'افزایش', weight: 1.5, re: /افزایش/ },
  { term: 'رشد', weight: 1.5, re: /رشد/ },
  { term: 'جهش', weight: 2.2, re: /جهش/ },
  { term: 'کمبود', weight: 2.0, re: /کمبود/ },
  { term: 'توقف', weight: 1.7, re: /توقف/ },
  { term: 'تحریم', weight: 1.6, re: /تحریم/ },
  { term: 'صعودی', weight: 1.9, re: /صعودی/ },
];

const NEGATIVE_LEXICON: LexiconEntry[] = [
  { term: 'plunge', weight: -2.4, re: /\bplung(e|es|ed|ing)\b/i },
  { term: 'crash', weight: -2.5, re: /\bcrash(es|ed|ing)?\b/i },
  { term: 'collapse', weight: -2.4, re: /\bcollaps(e|es|ed|ing)\b/i },
  { term: 'slump', weight: -2.0, re: /\bslump(s|ed|ing)?\b/i },
  { term: 'tumble', weight: -2.0, re: /\btumbl(e|es|ed|ing)\b/i },
  { term: 'selloff', weight: -2.1, re: /\bsell-?off(s)?\b/i },
  { term: 'surplus', weight: -2.0, re: /\bsurplus(es)?\b/i },
  { term: 'oversupply', weight: -2.1, re: /\boversuppl(y|ied)\b/i },
  { term: 'glut', weight: -2.0, re: /\bglut(s)?\b/i },
  { term: 'overflow', weight: -1.8, re: /\boverflow(s|ed|ing)?\b/i },
  { term: 'inventory build', weight: -1.8, re: /\binventory\s+build\b/i },
  { term: 'bearish', weight: -2.1, re: /\bbearish\b/i },
  { term: 'pessimism', weight: -1.8, re: /\bpessimis(m|tic)\b/i },
  { term: 'recession', weight: -2.0, re: /\brecession(ary)?\b/i },
  { term: 'slowdown', weight: -1.7, re: /\bslowdown(s)?|slowing\b/i },
  { term: 'drop', weight: -1.5, re: /\bdrop(s|ped|ping)?\b/i },
  { term: 'fall', weight: -1.4, re: /\bfall(s|ing|en)?|fell\b/i },
  { term: 'decline', weight: -1.5, re: /\bdeclin(e|es|ed|ing)\b/i },
  { term: 'sink', weight: -1.6, re: /\bsink(s|ing)?|sank\b/i },
  { term: 'retreat', weight: -1.3, re: /\bretreat(s|ed|ing)?\b/i },
  { term: 'weak', weight: -1.4, re: /\bweak(er|est|en|ening|ness)?\b/i },
  { term: 'headwind', weight: -1.5, re: /\bheadwind(s)?\b/i },
  { term: 'pressure', weight: -1.2, re: /\b(downward\s+)?pressure(s|d)?\b/i },
  { term: 'downside', weight: -1.5, re: /\bdownside\b/i },
  { term: 'overvalued', weight: -1.4, re: /\bovervalued\b/i },
  { term: 'downgrade', weight: -1.6, re: /\bdowngrade(s|d|ing)?\b/i },
  { term: 'loss', weight: -1.3, re: /\bloss(es)?\b/i },
  { term: 'warning', weight: -1.3, re: /\bwarn(s|ed|ing)?\b/i },
  { term: 'risk', weight: -0.7, re: /\b(downside|supply|recession)\s+risk(s)?\b/i },
  { term: 'کاهش', weight: -1.5, re: /کاهش/ },
  { term: 'افت', weight: -1.6, re: /افت/ },
  { term: 'مازاد', weight: -2.0, re: /مازاد/ },
  { term: 'رکود', weight: -2.1, re: /رکود/ },
  { term: 'سقوط', weight: -2.4, re: /سقوط/ },
  { term: 'نزولی', weight: -1.9, re: /نزولی/ },
];

const NEGATION_RE = /\b(not|no|never|without|fails?\s+to|easing|avoids?|unlikely|halts?)\b|بدون|عدم/i;
const INTENSIFIER_RE = /\b(sharp(ly)?|major|severe(ly)?|massive(ly)?|steep(ly)?|strong(ly)?|dramatic(ally)?|rapid(ly)?)\b|شدید|چشمگیر|ناگهانی/i;
const DOMAIN_BOOST_RE = /\b(lme|alumin(i)?um|alumina|bauxite|smelter|shfe|cbam|alcoa|century aluminum|rusal)\b|آلومینیوم|آلومینا|بوکسیت|لندن/i;

/**
 * Deterministic lexicon-based sentiment scoring algorithm for commodity / aluminium headlines.
 * Handles negation windows, intensifiers, and domain catalysts, returning a normalized score in [-1, +1].
 */
export function scoreHeadlineSentiment(title: string, summary = ''): SentimentScoreResult {
  const cleanTitle = String(title || '').trim();
  const cleanSummary = String(summary || '').trim();
  if (!cleanTitle && !cleanSummary) {
    return { score: 0, index: 0, label: 'neutral', confidence: 0, matchedTerms: [] };
  }

  let raw = 0;
  let absWeight = 0;
  const matched: string[] = [];

  const scanText = (text: string, multiplier: number) => {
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
      const tag = `${negated ? '¬' : ''}${entry.term}`;
      if (!matched.includes(tag) && matched.length < 6) {
        matched.push(tag);
      }
    }
  };

  // Headlines carry higher signal than body summaries
  scanText(cleanTitle, 1.0);
  if (cleanSummary && cleanSummary.toLowerCase() !== cleanTitle.toLowerCase()) {
    scanText(cleanSummary, 0.35);
  }

  if (DOMAIN_BOOST_RE.test(cleanTitle) && Math.abs(raw) > 0) {
    raw *= 1.12;
  }

  const normalized = Math.tanh(raw / 2.6);
  const score = Number(normalized.toFixed(4));
  const index = Math.round(score * 100);
  const label: SentimentLabel =
    score >= 0.14 ? 'bull' : score <= -0.14 ? 'bear' : 'neutral';
  const confidence = Number(Math.min(1, absWeight / 4.2).toFixed(2));

  return { score, index, label, confidence, matchedTerms: matched };
}

export interface RollingSentimentStats {
  /** Rolling mean score in [-1, +1] */
  rollingScore: number;
  /** Scaled rolling index in [-100, +100] */
  rollingIndex: number;
  /** Previous window mean in [-1, +1], if available */
  prevScore: number | null;
  /** Delta vs previous window in index points */
  deltaIndex: number | null;
  /** Sample count used */
  sampleSize: number;
  bullCount: number;
  bearCount: number;
  neutralCount: number;
  regime: 'extreme_pessimism' | 'pessimism' | 'neutral' | 'optimism' | 'extreme_optimism';
  regimeLabelEn: string;
  regimeLabelFa: string;
  /** Daily rolling averages for sparkline visualization */
  dailyTrend: Array<{ date: string; avgScore: number; count: number }>;
}

export function computeRollingSentiment(
  items: ReadonlyArray<{ title: string; date: string; tsMs: number; sentimentScore?: number }>,
  windowSize = 20,
): RollingSentimentStats {
  const sorted = [...items].sort((a, b) => b.tsMs - a.tsMs);
  const scores = sorted.map((it) =>
    typeof it.sentimentScore === 'number' && Number.isFinite(it.sentimentScore)
      ? it.sentimentScore
      : scoreHeadlineSentiment(it.title).score,
  );

  const curSlice = scores.slice(0, Math.max(1, windowSize));
  const prevSlice = scores.slice(windowSize, windowSize * 2);

  // Recency-weighted rolling average (newer headlines get slightly higher weight)
  let weightedSum = 0;
  let weightTotal = 0;
  for (let i = 0; i < curSlice.length; i++) {
    const w = 1 - (i / Math.max(curSlice.length, 1)) * 0.45;
    weightedSum += curSlice[i] * w;
    weightTotal += w;
  }
  const rollingScore = weightTotal > 0 ? Number((weightedSum / weightTotal).toFixed(4)) : 0;
  const rollingIndex = Math.round(rollingScore * 100);

  let prevScore: number | null = null;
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

  let regime: RollingSentimentStats['regime'] = 'neutral';
  let regimeLabelEn = 'Neutral';
  let regimeLabelFa = 'خنثی / متعادل';
  if (rollingIndex >= 42) {
    regime = 'extreme_optimism';
    regimeLabelEn = 'Strong Optimism';
    regimeLabelFa = 'خوش‌بینی قوی';
  } else if (rollingIndex >= 14) {
    regime = 'optimism';
    regimeLabelEn = 'Optimistic';
    regimeLabelFa = 'خوش‌بین (صعودی)';
  } else if (rollingIndex <= -42) {
    regime = 'extreme_pessimism';
    regimeLabelEn = 'Strong Pessimism';
    regimeLabelFa = 'بدبینی شدید';
  } else if (rollingIndex <= -14) {
    regime = 'pessimism';
    regimeLabelEn = 'Pessimistic';
    regimeLabelFa = 'بدبین (نزولی)';
  }

  // Group by date ascending for compact trend bars
  const byDate = new Map<string, number[]>();
  sorted.forEach((it, idx) => {
    const d = it.date.slice(0, 10);
    const arr = byDate.get(d) || [];
    arr.push(scores[idx]);
    byDate.set(d, arr);
  });
  const dailyTrend = Array.from(byDate.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-14)
    .map(([date, arr]) => ({
      date,
      avgScore: Number((arr.reduce((s, v) => s + v, 0) / arr.length).toFixed(3)),
      count: arr.length,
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
    dailyTrend,
  };
}
