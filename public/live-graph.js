(() => {
  'use strict';

  const CAUSAL_EDGES = [
    // Raw materials & freight -> China / LME
    { s: 'BAUX_FOB', t: 'BAUX_CIF', sign: '+', w: 0.85, desc: 'افزایش قیمت فوب گینه هزینهٔ تحویل CIF چین را بالا می‌برد' },
    { s: 'GUINEA_SHIP', t: 'BAUX_CIF', sign: '-', w: 0.65, desc: 'اختلال یا افت حمل گینه عرضه را تنگ و قیمت CIF را بالا می‌برد' },
    { s: 'BDI', t: 'AUS_FRT', sign: '+', w: 0.78, desc: 'رشد شاخص بالتیک کرایهٔ فله‌بر استرالیا–چین را افزایش می‌دهد' },
    { s: 'BDI', t: 'BAUX_CIF', sign: '+', w: 0.55, desc: 'افزایش کرایه دریایی به قیمت CIF بوکسیت منتقل می‌شود' },
    { s: 'BRENT', t: 'BDI', sign: '+', w: 0.55, desc: 'هزینهٔ سوخت بانکر روی نرخ کرایه کشتیرانی اثر دارد' },
    { s: 'BAUX_CIF', t: 'SMM_AO', sign: '+', w: 0.72, desc: 'بهای تمام‌شدهٔ بوکسیت وارداتی کف قیمتی آلومینا در چین است' },
    { s: 'WA_FOB', t: 'AUS_FRT', sign: '?', w: 0.25, desc: 'بازار صادراتی آلومینای غرب استرالیا و هزینهٔ حمل هم‌مسیر می‌شوند' },
    { s: 'WA_FOB', t: 'AO_EXPWIN', sign: '+', w: 0.75, desc: 'رشد آلومینای غرب استرالیا پنجرهٔ صادرات چین را بازتر می‌کند' },
    { s: 'AUS_FRT', t: 'AO_EXPWIN', sign: '+', w: 0.45, desc: 'کرایهٔ دریایی استرالیا–چین وارد معادلهٔ آربیتراژ آلومینا می‌شود' },
    { s: 'SHFE_AO', t: 'SMM_AO', sign: '+', w: 0.82, desc: 'آتی آلومینای شانگهای و اسپات SMM همگرا حرکت می‌کنند' },
    { s: 'AO_WARRANT', t: 'SHFE_AO', sign: '-', w: 0.65, desc: 'کاهش وارانت ثبت‌شدهٔ آلومینا ریسک کمبود و فشار صعودی می‌سازد' },
    { s: 'SMM_AO', t: 'SHFE_AL', sign: '+', w: 0.62, desc: 'آلومینا حدود ۳۵٪ هزینهٔ ذوب آلومینیوم را تشکیل می‌دهد' },
    { s: 'ANODE_TENDER', t: 'SHFE_AL', sign: '+', w: 0.45, desc: 'افزایش نرخ تندر آند پخته هزینهٔ ذوب چین را بالا می‌برد' },

    // Macro & Carbon -> LME / SHFE
    { s: 'DXY', t: 'LME_3M', sign: '-', w: 0.72, desc: 'تقویت شاخص دلار بر کالاهای دلاری LME فشار نزولی می‌آورد' },
    { s: 'EURUSD', t: 'DXY', sign: '-', w: 0.85, desc: 'یورو بزرگ‌ترین وزن سبد شاخص دلار DXY را دارد' },
    { s: 'UST10', t: 'DXY', sign: '+', w: 0.55, desc: 'افزایش بازده اوراق ۱۰ساله آمریکا معمولاً دلار را تقویت می‌کند' },
    { s: 'BRENT', t: 'LME_3M', sign: '+', w: 0.52, desc: 'رشد انرژی هزینهٔ تولید ذوب و انتظارات تورمی کالاها را بالا می‌برد' },
    { s: 'EUA', t: 'LME_3M', sign: '+', w: 0.48, desc: 'رشد قیمت کربن اروپا (CBAM/ETS) هزینهٔ آلومینیوم سبز را افزایش می‌دهد' },
    { s: 'EUA', t: 'ROT_DP', sign: '+', w: 0.55, desc: 'هزینهٔ کربن CBAM بر پریمیوم تحویل اروپا اثر مستقیم دارد' },
    { s: 'USDCNY', t: 'SHFE_USD', sign: '-', w: 0.75, desc: 'تضعیف یوان ارزش دلاری قیمت SHFE را کاهش می‌دهد' },

    // LME internal & arbitrage
    { s: 'LME_STOCK', t: 'LME_3M', sign: '-', w: 0.62, desc: 'افت موجودی کل انبارهای LME سیگنال تنگی عرضه و حمایت قیمتی است' },
    { s: 'LME_CANCEL', t: 'CANCEL_PCT', sign: '+', w: 0.85, desc: 'رشد وارانت ابطال‌شده سهم خروج بار از انبار را بالا می‌برد' },
    { s: 'LME_STOCK', t: 'SPREAD_C3', sign: '-', w: 0.65, desc: 'موجودی پایین احتمال بک‌واردیشن (Cash−3M مثبت) را افزایش می‌دهد' },
    { s: 'LME_CASH', t: 'SPREAD_C3', sign: '+', w: 0.9, desc: 'نرخ نقدی بخش مثبت اسپرد Cash−3M است' },
    { s: 'LME_3M', t: 'SPREAD_C3', sign: '-', w: 0.9, desc: 'قیمت سه‌ماهه مخرج مقایسهٔ اسپرد نقدی است' },
    { s: 'LME_3M', t: 'IMPORT_ARB', sign: '-', w: 0.85, desc: 'رشد LME در برابر SHFE پنجرهٔ واردات چین را می‌بندد' },
    { s: 'SHFE_AL', t: 'SHFE_USD', sign: '+', w: 0.92, desc: 'تبدیل قیمت آلومینیوم شانگهای پس از کسر VAT به دلار' },
    { s: 'SHFE_USD', t: 'IMPORT_ARB', sign: '+', w: 0.9, desc: 'اختلاف SHFE دلاری با LME پنجرهٔ واردات چین را تعیین می‌کند' },
    { s: 'SHFE_STOCK', t: 'SHFE_AL', sign: '-', w: 0.6, desc: 'کاهش موجودی شمش در انبارهای SHFE از قیمت شانگهای حمایت می‌کند' },

    // Physical Premiums & Producers
    { s: 'LME_3M', t: 'MWP', sign: '+', w: 0.42, desc: 'تحرک تقاضای فیزیکی و تعرفه‌های آمریکا پریمیوم میدوست را تکان می‌دهد' },
    { s: 'LME_3M', t: 'ROT_DP', sign: '+', w: 0.45, desc: 'روند قیمت LME و جریان محموله بر پریمیوم روتردام اثر دارد' },
    { s: 'LME_3M', t: 'MJP', sign: '+', w: 0.45, desc: 'پریمیوم فصلی ژاپن بازتاب تعادل عرضه آسیا و اسپرد LME است' },
    { s: 'LME_3M', t: 'EQ_AA', sign: '+', w: 0.78, desc: 'درآمد آلکوآ همبستگی بالایی با قیمت آلومینیوم و آلومینا دارد' },
    { s: 'LME_3M', t: 'EQ_CENX', sign: '+', w: 0.8, desc: 'حاشیهٔ سود Century Aluminum به‌شدت اهرمی نسبت به LME و MWP است' },
    { s: 'MWP', t: 'EQ_CENX', sign: '+', w: 0.62, desc: 'رشد پریمیوم میدوست آمریکا مستقیم سودآوری CENX را افزایش می‌دهد' },
    { s: 'LME_3M', t: 'EQ_NHY', sign: '+', w: 0.75, desc: 'Norsk Hydro از قیمت LME و پریمیوم اروپا منتفع می‌شود' },
    { s: 'LME_3M', t: 'EQ_RUSAL', sign: '+', w: 0.7, desc: 'سهم روسال تابع قیمت LME و هزینهٔ آلومیناست' },
    { s: 'SHFE_AL', t: 'EQ_CHALCO', sign: '+', w: 0.76, desc: 'چالکو بزرگ‌ترین تولیدکنندهٔ آلومینا و آلومینیوم چین است' },
    { s: 'SHFE_AL', t: 'EQ_HONGQ', sign: '+', w: 0.78, desc: 'سهم China Hongqiao با قیمت SHFE و نرخ زغال‌سنگ/آلومینا نوسان می‌کند' },
    { s: 'WA_FOB', t: 'EQ_S32', sign: '+', w: 0.68, desc: 'South32 بهره‌بردار بزرگ بوکسیت و آلومینا در استرالیاست' },

    // Iran Market Transmission
    { s: 'LME_3M', t: 'IME_AL', sign: '+', w: 0.78, desc: 'قیمت پایهٔ جهانی شمش LME مرجع کشف نرخ در بورس کالای ایران است' },
    { s: 'IRR_FREE', t: 'IME_AL', sign: '+', w: 0.74, desc: 'انتظارات نرخ ارز آزاد بر تقاضا و قیمت رقابت بورس کالا اثر دارد' },
    { s: 'IRR_CEX', t: 'IME_AL', sign: '+', w: 0.65, desc: 'نرخ حواله مرکز مبادله مبنای قیمت پایهٔ عرضه‌هاست' },
    { s: 'IRR_FREE', t: 'FX_GAP', sign: '+', w: 0.88, desc: 'افزایش دلار آزاد شکاف با نرخ مبادله را بزرگ‌تر می‌کند' },
    { s: 'IRR_CEX', t: 'FX_GAP', sign: '-', w: 0.88, desc: 'رشد نرخ مرکز مبادله شکاف ارزی را کاهش می‌دهد' },
    { s: 'IME_AL', t: 'IME_IMPLIED', sign: '+', w: 0.9, desc: 'نسبت نرخ ریالی بورس کالا به LME دلار ضمنی شمش را می‌سازد' },
    { s: 'LME_3M', t: 'IME_IMPLIED', sign: '-', w: 0.85, desc: 'رشد LME در برابر نرخ ثابت بورس کالا دلار ضمنی را پایین می‌آورد' },

    // Actor links (structural role)
    { s: 'ACT_MACRO', t: 'DXY', sign: '+', w: 0.5 },
    { s: 'ACT_MACRO', t: 'UST10', sign: '+', w: 0.5 },
    { s: 'ACT_MACRO', t: 'BRENT', sign: '+', w: 0.5 },
    { s: 'ACT_MACRO', t: 'EUA', sign: '+', w: 0.5 },
    { s: 'ACT_SUPPLY', t: 'BAUX_FOB', sign: '+', w: 0.5 },
    { s: 'ACT_SUPPLY', t: 'WA_FOB', sign: '+', w: 0.5 },
    { s: 'ACT_SUPPLY', t: 'BDI', sign: '+', w: 0.5 },
    { s: 'ACT_SHFE', t: 'SHFE_AL', sign: '+', w: 0.6 },
    { s: 'ACT_SHFE', t: 'SHFE_AO', sign: '+', w: 0.6 },
    { s: 'ACT_SHFE', t: 'AO_WARRANT', sign: '+', w: 0.5 },
    { s: 'ACT_LME', t: 'LME_3M', sign: '+', w: 0.6 },
    { s: 'ACT_LME', t: 'LME_CASH', sign: '+', w: 0.6 },
    { s: 'ACT_LME', t: 'LME_STOCK', sign: '+', w: 0.6 },
    { s: 'ACT_WEST', t: 'EQ_AA', sign: '+', w: 0.5 },
    { s: 'ACT_WEST', t: 'EQ_CENX', sign: '+', w: 0.5 },
    { s: 'ACT_WEST', t: 'EQ_NHY', sign: '+', w: 0.5 },
    { s: 'ACT_WEST', t: 'EQ_S32', sign: '+', w: 0.5 },
    { s: 'ACT_CN', t: 'EQ_CHALCO', sign: '+', w: 0.5 },
    { s: 'ACT_CN', t: 'EQ_HONGQ', sign: '+', w: 0.5 },
    { s: 'ACT_CN', t: 'EQ_RUSAL', sign: '+', w: 0.5 },
    { s: 'ACT_IRAN', t: 'IRR_FREE', sign: '+', w: 0.5 },
    { s: 'ACT_IRAN', t: 'IRR_CEX', sign: '+', w: 0.5 },
    { s: 'ACT_IRAN', t: 'IME_AL', sign: '+', w: 0.5 },
  ];

  const ACTORS = [
    { id: 'ACT_MACRO', label: 'اقتصاد کلان، انرژی و کربن', short: 'MACRO/FED', group: 'MAC', members: ['DXY', 'UST10', 'BRENT', 'EUA', 'EURUSD'], desc: 'سیاست پولی فدرال رزرو/ECB، انرژی برنت و بازار کربن اروپا' },
    { id: 'ACT_SUPPLY', label: 'زنجیره بوکسیت و آلومینا', short: 'GUINEA/AUS', group: 'RAW', members: ['BAUX_FOB', 'BAUX_CIF', 'WA_FOB', 'BDI'], desc: 'تأمین‌کنندگان گینه و غرب استرالیا و لجستیک دریایی' },
    { id: 'ACT_SHFE', label: 'بورس شانگهای و چین', short: 'SHFE/CHN', group: 'CHN', members: ['SHFE_AL', 'SHFE_AO', 'AO_WARRANT', 'USDCNY'], desc: 'بورس آتی شانگهای (SHFE)، آلومینای چین و جریان واردات' },
    { id: 'ACT_LME', label: 'بورس فلزات لندن', short: 'LME HUB', group: 'LME', members: ['LME_3M', 'LME_CASH', 'LME_STOCK'], desc: 'مرجع قیمت‌گذاری جهانی شمش آلومینیوم و موجودی انبارها' },
    { id: 'ACT_WEST', label: 'تولیدکنندگان غربی', short: 'AA/CENX/NHY', group: 'EQT', members: ['EQ_AA', 'EQ_CENX', 'EQ_NHY', 'EQ_S32'], desc: 'Alcoa، Century Aluminum، Norsk Hydro و South32' },
    { id: 'ACT_CN', label: 'تولیدکنندگان شرق و چین', short: 'CHALCO/RUSAL', group: 'EQT', members: ['EQ_CHALCO', 'EQ_HONGQ', 'EQ_RUSAL'], desc: 'Chalco، China Hongqiao و Rusal' },
    { id: 'ACT_IRAN', label: 'بازار ایران و بورس کالا', short: 'IRAN/IME', group: 'IRN', members: ['IRR_FREE', 'IRR_CEX', 'IME_AL'], desc: 'بازار ارز آزاد، مرکز مبادله و بورس کالای ایران' },
  ];

  const GROUP_BOXES = [
    { id: 'GRP_RAW', g: 'RAW', label: 'مواد اولیه و حمل' },
    { id: 'GRP_MAC', g: 'MAC', label: 'کلان، انرژی و ارز' },
    { id: 'GRP_CHN', g: 'CHN', label: 'چین و SHFE' },
    { id: 'GRP_LME', g: 'LME', label: 'بورس فلزات لندن (LME)' },
    { id: 'GRP_PRM', g: 'PRM', label: 'پریمیوم فیزیکی' },
    { id: 'GRP_IRN', g: 'IRN', label: 'بازار ایران' },
    { id: 'GRP_EQT', g: 'EQT', label: 'سهام تولیدکنندگان' },
    { id: 'GRP_EVT', g: 'EVT', label: 'اخبار و رویدادهای زنده' },
  ];

  const GROUP_TO_BOX = { RAW: 'GRP_RAW', MAC: 'GRP_MAC', CHN: 'GRP_CHN', LME: 'GRP_LME', PRM: 'GRP_PRM', IRN: 'GRP_IRN', EQT: 'GRP_EQT', DRV: 'GRP_LME' };

  const NEWS_RULES = [
    { re: /\blme\b|london metal|warehouse|warrant|لندن/i, targets: ['LME_3M', 'LME_CASH', 'LME_STOCK', 'ACT_LME'] },
    { re: /shfe|shanghai|china|chinese|چین|شانگهای/i, targets: ['SHFE_AL', 'SHFE_AO', 'IMPORT_ARB', 'ACT_SHFE'] },
    { re: /alumina|bauxite|guinea|آلومینا|بوکسیت|گینه/i, targets: ['SHFE_AO', 'AO_WARRANT', 'BAUX_CIF', 'WA_FOB', 'ACT_SUPPLY'] },
    { re: /baltic|freight|shipping|vessel|red sea|hormuz|حمل|کشتی|بالتیک/i, targets: ['BDI', 'AUS_FRT', 'ACT_SUPPLY'] },
    { re: /alcoa|century|hydro|rusal|chalco|hongqiao|south32/i, targets: ['EQ_AA', 'EQ_CENX', 'EQ_NHY', 'EQ_RUSAL', 'EQ_CHALCO', 'ACT_WEST', 'ACT_CN'] },
    { re: /tariff|sanction|232|cbam|carbon|ets|eu\b|اروپا|تعرفه|تحریم|کربن/i, targets: ['MWP', 'ROT_DP', 'EUA', 'ACT_MACRO'] },
    { re: /dollar|fed|rate|treasury|oil|brent|energy|power|smelter|برق|نفت|دلار/i, targets: ['DXY', 'BRENT', 'UST10', 'LME_3M', 'ACT_MACRO'] },
    { re: /iran|ایران|\bime\b|بورس کالا|تومان|ریال/i, targets: ['IME_AL', 'IRR_FREE', 'IRR_CEX', 'ACT_IRAN'] },
  ];

  const BULL_RE = /surge|rally|jump|rise|tight|shortage|deficit|cut|outage|strike|sanction|tariff|disrupt|record|strong|افزایش|رشد|کمبود|توقف|تحریم/i;
  const BEAR_RE = /drop|fall|slump|decline|surplus|glut|weak|slowdown|inventory build|overflow|کاهش|افت|مازاد|رکود/i;

  const state = {
    cy: null,
    selectedId: null,
    shockPct: 0,
    shockTimer: 0,
    updateTimer: 0,
    corrCache: null,
    corrKey: '',
    pulsing: new Set(),
    lastSeenTs: {},
    lastVals: {},
    seenNewsKeys: new Set(),
    pendingCascades: [],
    flowParticles: [],
    flowRipples: [],
    flowLogs: [],
    flowRaf: 0,
    ambientTimer: 0,
    ambientCursor: 0,
    initialBurstDone: false,
    cfg: {
      layout: 'chain',
      corrWin: 90,
      corrMin: 0.55,
      newsMax: 12,
      showNews: true,
      showActors: true,
      showAlerts: true,
      showDerived: true,
      showCausal: true,
      showCorr: true,
      onlyLive: false,
      groups: true,
      autoFlow: true,
      flowSpeed: 1,
    },
  };

  const el = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function getUI() {
    return window.ALX_UI || null;
  }

  function themePal() {
    const dark = document.documentElement.dataset.theme === 'dark';
    return dark
      ? {
          bg: '#111d19',
          surface: '#192923',
          boxBg: '#16251f',
          boxBorder: '#355046',
          nodeBg: '#1f322b',
          nodeBorder: '#47685b',
          text: '#e8f2ea',
          muted: '#a4bdb0',
          accent: '#39c095',
          up: '#31d088',
          dn: '#f06e62',
          amb: '#f2b84b',
          corrPos: '#35b980',
          corrNeg: '#e36e5c',
          news: '#57a6ff',
          actor: '#b38ef5',
          alert: '#ff5d5d',
          snap: '#5e7068',
        }
      : {
          bg: '#f5f7f0',
          surface: '#fffef9',
          boxBg: '#edf2e6',
          boxBorder: '#c2d1c1',
          nodeBg: '#ffffff',
          nodeBorder: '#adc0ae',
          text: '#1c3b32',
          muted: '#536d61',
          accent: '#155f4e',
          up: '#1b935b',
          dn: '#c23f36',
          amb: '#b56e08',
          corrPos: '#1b935b',
          corrNeg: '#c23f36',
          news: '#1b6fc2',
          actor: '#6d44b8',
          alert: '#c8342d',
          snap: '#94a39b',
        };
  }

  function calcTrend(ui, id) {
    const s = ui.S.series(id);
    if (!s || s.length < 2) return { pct1d: NaN, pct5d: NaN, z: NaN, series: s || [] };
    const last = s[s.length - 1][1];
    const prev = s[s.length - 2][1];
    const pct1d = prev ? ((last - prev) / Math.abs(prev)) * 100 : NaN;
    const p5 = s.length >= 6 ? s[s.length - 6][1] : s[0][1];
    const pct5d = p5 ? ((last - p5) / Math.abs(p5)) * 100 : NaN;
    const win = s.slice(-30).map((x) => x[1]).filter(Number.isFinite);
    let z = NaN;
    if (win.length >= 8) {
      const mean = win.reduce((a, b) => a + b, 0) / win.length;
      const sd = Math.sqrt(win.reduce((a, b) => a + (b - mean) ** 2, 0) / win.length);
      if (sd > 1e-9) z = (last - mean) / sd;
    }
    return { pct1d, pct5d, z, series: s };
  }

  function computeLiveCorrelations(ui, winDays, minAbsR) {
    const ids = ui.A.CATALOG.map((x) => x.id).filter((id) => ui.S.series(id).length >= 12);
    const cacheKey = `${winDays}|${ids.map((id) => `${id}:${ui.S.series(id).length}`).join(',')}`;
    if (state.corrKey === cacheKey && state.corrCache) {
      return state.corrCache.filter((c) => Math.abs(c.r) >= minAbsR);
    }
    const cutoff = new Date(Date.now() - winDays * 86400e3).toISOString().slice(0, 10);
    const dailyMaps = {};
    for (const id of ids) {
      const dMap = {};
      const entries = Object.entries((ui.S.q[id] || {}).daily || {})
        .filter(([d]) => d >= cutoff)
        .sort((a, b) => a[0].localeCompare(b[0]));
      for (let i = 1; i < entries.length; i++) {
        const v0 = entries[i - 1][1]?.v;
        const v1 = entries[i][1]?.v;
        if (Number.isFinite(v0) && Number.isFinite(v1) && Math.abs(v0) > 1e-9) {
          dMap[entries[i][0]] = (v1 - v0) / Math.abs(v0);
        }
      }
      dailyMaps[id] = dMap;
    }

    const res = [];
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const a = ids[i];
        const b = ids[j];
        const ma = dailyMaps[a];
        const mb = dailyMaps[b];
        const xs = [];
        const ys = [];
        for (const d of Object.keys(ma)) {
          if (d in mb) {
            xs.push(ma[d]);
            ys.push(mb[d]);
          }
        }
        const n = xs.length;
        if (n < 12) continue;
        const mx = xs.reduce((p, q) => p + q, 0) / n;
        const my = ys.reduce((p, q) => p + q, 0) / n;
        let num = 0;
        let dx = 0;
        let dy = 0;
        for (let k = 0; k < n; k++) {
          const u = xs[k] - mx;
          const v = ys[k] - my;
          num += u * v;
          dx += u * u;
          dy += v * v;
        }
        const den = Math.sqrt(dx * dy);
        if (den <= 1e-12) continue;
        const r = Math.max(-1, Math.min(1, num / den));
        if (Math.abs(r) >= 0.35) {
          res.push({ a, b, r, n });
        }
      }
    }
    res.sort((x, y) => Math.abs(y.r) - Math.abs(x.r));
    state.corrKey = cacheKey;
    state.corrCache = res;
    return res.filter((c) => Math.abs(c.r) >= minAbsR);
  }

  function classifyNews(item) {
    const txt = `${item.title || ''} ${item.sum || item.summary || ''}`;
    const targets = new Set();
    for (const rule of NEWS_RULES) {
      if (rule.re.test(txt)) {
        rule.targets.forEach((t) => targets.add(t));
      }
    }
    if (targets.size === 0) targets.add('LME_3M');
    const bull = BULL_RE.test(txt);
    const bear = BEAR_RE.test(txt);
    const sent = bull && !bear ? 'bull' : bear && !bull ? 'bear' : 'neutral';
    return { targets: [...targets].slice(0, 4), sent };
  }

  function fmtVal(ui, m, v) {
    if (!Number.isFinite(v)) return '—';
    const dp = m?.dp ?? 2;
    return v.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
  }

  function buildElements() {
    const ui = getUI();
    if (!ui) return { nodes: [], edges: [], stats: {} };

    const nodes = [];
    const edges = [];
    const includedIds = new Set();
    const useGroups = state.cfg.groups && state.cfg.layout === 'chain';

    if (useGroups) {
      for (const gb of GROUP_BOXES) {
        if (gb.id === 'GRP_EVT' && !state.cfg.showNews && !state.cfg.showAlerts) continue;
        nodes.push({
          group: 'nodes',
          data: { id: gb.id, label: gb.label, kind: 'groupbox', grp: gb.g },
        });
      }
    }

    // 1. Instruments + Derived
    const allInsts = state.cfg.showDerived ? ui.A.ALL : ui.A.CATALOG;
    let liveCount = 0;
    for (const m of allInsts) {
      const st = ui.S.status(m.id);
      const isLive = ['LIVE', 'EOD', 'DLY', 'MAN', 'LAST'].includes(st.code);
      if (isLive) liveCount++;
      if (state.cfg.onlyLive && !isLive) continue;

      const val = ui.S.value(m.id);
      const tr = calcTrend(ui, m.id);
      const b = (ui.S.q[m.id] || {}).best;
      const src = b ? ui.A.srcBase(b.src) : '—';
      const pctTxt = Number.isFinite(tr.pct1d) ? `${tr.pct1d >= 0 ? '+' : ''}${tr.pct1d.toFixed(1)}%` : '';
      const dir = !Number.isFinite(tr.pct1d) ? 'flat' : tr.pct1d > 0.05 ? 'up' : tr.pct1d < -0.05 ? 'dn' : 'flat';
      const isDerived = ui.A.isDerived(m.id);
      const valStr = Number.isFinite(val) ? `${fmtVal(ui, m, val)}` : '—';

      const prevSeen = state.lastSeenTs[m.id];
      const prevVal = state.lastVals[m.id];
      const isFreshTick = b && prevSeen && b.ts > prevSeen;
      const valMoved =
        Number.isFinite(prevVal) &&
        Number.isFinite(val) &&
        Math.abs(prevVal) > 1e-9 &&
        Math.abs((val - prevVal) / prevVal) >= 0.00015;
      if (b) state.lastSeenTs[m.id] = b.ts;
      if (Number.isFinite(val)) state.lastVals[m.id] = val;
      if (isFreshTick || valMoved) {
        state.pulsing.add(m.id);
        const movePct =
          Number.isFinite(prevVal) && Math.abs(prevVal) > 1e-9 ? ((val - prevVal) / Math.abs(prevVal)) * 100 : tr.pct1d;
        const sign = Number.isFinite(movePct) && movePct < 0 ? -1 : 1;
        state.pendingCascades.push({
          rootId: m.id,
          sign,
          kind: 'price',
          label: `تغییر لحظه‌ای ${m.short}${Number.isFinite(movePct) ? ` (${movePct >= 0 ? '+' : ''}${movePct.toFixed(2)}%)` : ''}`,
        });
      }

      includedIds.add(m.id);
      nodes.push({
        group: 'nodes',
        data: {
          id: m.id,
          parent: useGroups ? GROUP_TO_BOX[m.g] : undefined,
          label: `${m.short}\n${valStr}${pctTxt ? ' (' + pctTxt + ')' : ''}`,
          short: m.short,
          titleFa: m.label,
          unit: m.unit,
          val,
          pct1d: tr.pct1d,
          pct5d: tr.pct5d,
          z: tr.z,
          dir,
          stCode: st.code,
          stLabel: st.label,
          src,
          isLive,
          kind: isDerived ? 'derived' : 'inst',
          grp: m.g,
          pulse: state.pulsing.has(m.id) ? 1 : 0,
        },
      });
    }

    // 2. Actors
    let actorCount = 0;
    if (state.cfg.showActors) {
      for (const act of ACTORS) {
        const pcts = act.members.map((id) => calcTrend(ui, id).pct1d).filter(Number.isFinite);
        const avgPct = pcts.length ? pcts.reduce((a, b) => a + b, 0) / pcts.length : NaN;
        const dir = !Number.isFinite(avgPct) ? 'flat' : avgPct > 0.05 ? 'up' : avgPct < -0.05 ? 'dn' : 'flat';
        includedIds.add(act.id);
        actorCount++;
        nodes.push({
          group: 'nodes',
          data: {
            id: act.id,
            parent: useGroups ? GROUP_TO_BOX[act.group] : undefined,
            label: `${act.short}\n${Number.isFinite(avgPct) ? (avgPct >= 0 ? '+' : '') + avgPct.toFixed(1) + '%' : 'بازیگر'}`,
            short: act.short,
            titleFa: act.label,
            desc: act.desc,
            members: act.members,
            pct1d: avgPct,
            dir,
            kind: 'actor',
            grp: act.group,
          },
        });
      }
    }

    // 3. Active Alerts / Anomalies
    let alertCount = 0;
    if (state.cfg.showAlerts) {
      const regEvals = ui.evalReg ? ui.evalReg() : [];
      const activeReg = regEvals.filter((x) => x.ev && (x.ev.level === 'red' || x.ev.level === 'yellow'));
      activeReg.slice(0, 8).forEach((x, idx) => {
        if (!includedIds.has(x.rule.inst)) return;
        const aid = `ALR_${x.rule.reg || idx}_${x.rule.inst}`;
        includedIds.add(aid);
        alertCount++;
        nodes.push({
          group: 'nodes',
          data: {
            id: aid,
            parent: useGroups ? 'GRP_EVT' : undefined,
            label: `⚠ ${x.rule.reg || 'ALERT'}\n${ui.M[x.rule.inst]?.short || x.rule.inst}`,
            titleFa: `هشدار ${x.rule.reg || ''}: ${ui.M[x.rule.inst]?.label || x.rule.inst}`,
            desc: x.ev.text || '',
            sev: x.ev.level,
            targetInst: x.rule.inst,
            kind: 'alert',
            grp: 'EVT',
          },
        });
        edges.push({
          group: 'edges',
          data: {
            id: `E_${aid}_${x.rule.inst}`,
            source: aid,
            target: x.rule.inst,
            kind: 'alert',
            sign: x.ev.level === 'red' ? '-' : '?',
            w: 0.7,
            desc: x.ev.text || 'هشدار رجیستر فعال',
          },
        });
      });

      // Source divergence anomalies
      for (const m of ui.A.CATALOG) {
        const rec = ui.S.q[m.id];
        if (rec && rec.div && rec.div.length && includedIds.has(m.id)) {
          const aid = `DIV_${m.id}`;
          includedIds.add(aid);
          alertCount++;
          nodes.push({
            group: 'nodes',
            data: {
              id: aid,
              parent: useGroups ? 'GRP_EVT' : undefined,
              label: `DIV\n${m.short}`,
              titleFa: `اختلاف منابع روی ${m.label}`,
              desc: rec.div.map((d) => `${d.src}: ${d.diffPct?.toFixed(2) || ''}%`).join(' | '),
              sev: 'yellow',
              targetInst: m.id,
              kind: 'alert',
              grp: 'EVT',
            },
          });
          edges.push({
            group: 'edges',
            data: { id: `E_${aid}_${m.id}`, source: aid, target: m.id, kind: 'alert', sign: '?', w: 0.5, desc: 'واگرایی بین منابع زنده' },
          });
        }
      }
    }

    // 4. Live RSS News Nodes
    let newsCount = 0;
    if (state.cfg.showNews && state.cfg.newsMax > 0) {
      const items = (ui.getNews ? ui.getNews() : []).slice(0, state.cfg.newsMax);
      items.forEach((n, idx) => {
        const cls = classifyNews(n);
        const validTargets = cls.targets.filter((t) => includedIds.has(t));
        if (validTargets.length === 0) return;
        const nid = `NEWS_${idx}`;
        const newsKey = String(n.url || n.title || nid);
        const isBrandNewNews = state.seenNewsKeys.size > 0 && !state.seenNewsKeys.has(newsKey);
        state.seenNewsKeys.add(newsKey);
        const shortT = String(n.title || '').replace(/\s+/g, ' ').slice(0, 26) + (String(n.title || '').length > 26 ? '…' : '');
        includedIds.add(nid);
        newsCount++;
        if (isBrandNewNews) {
          state.pendingCascades.push({
            rootId: nid,
            sign: cls.sent === 'bear' ? -1 : cls.sent === 'bull' ? 1 : 0,
            kind: 'news',
            label: `خبر فوری (${n.src || 'RSS'}): ${shortT}`,
          });
        }
        nodes.push({
          group: 'nodes',
          data: {
            id: nid,
            parent: useGroups ? 'GRP_EVT' : undefined,
            label: `📰 ${shortT}`,
            titleFa: n.title || '',
            src: n.src || 'RSS',
            url: n.url || '',
            ts: n.t,
            sent: cls.sent,
            targets: validTargets,
            kind: 'news',
            grp: 'EVT',
          },
        });
        validTargets.forEach((tid) => {
          edges.push({
            group: 'edges',
            data: {
              id: `E_${nid}_${tid}`,
              source: nid,
              target: tid,
              kind: 'news',
              sign: cls.sent === 'bull' ? '+' : cls.sent === 'bear' ? '-' : '?',
              w: 0.45,
              desc: `خبر (${n.src || 'RSS'}): ${n.title || ''}`,
            },
          });
        });
      });
    }

    // 5. Causal Value-Chain Edges
    let causalCount = 0;
    if (state.cfg.showCausal) {
      CAUSAL_EDGES.forEach((ce, idx) => {
        if (!includedIds.has(ce.s) || !includedIds.has(ce.t)) return;
        causalCount++;
        edges.push({
          group: 'edges',
          data: {
            id: `C_${idx}_${ce.s}_${ce.t}`,
            source: ce.s,
            target: ce.t,
            kind: 'causal',
            sign: ce.sign,
            w: ce.w,
            desc: ce.desc,
          },
        });
      });
    }

    // 6. Live Rolling Correlation Edges
    let corrCount = 0;
    if (state.cfg.showCorr) {
      const corrs = computeLiveCorrelations(ui, state.cfg.corrWin, state.cfg.corrMin);
      corrs.slice(0, 48).forEach((c) => {
        if (!includedIds.has(c.a) || !includedIds.has(c.b)) return;
        corrCount++;
        edges.push({
          group: 'edges',
          data: {
            id: `R_${c.a}_${c.b}`,
            source: c.a,
            target: c.b,
            kind: 'corr',
            sign: c.r >= 0 ? '+' : '-',
            r: c.r,
            n: c.n,
            w: Math.abs(c.r),
            desc: `همبستگی آماری ${state.cfg.corrWin} روزه: r = ${c.r.toFixed(2)} (${c.n} روز مشترک)`,
          },
        });
      });
    }

    return {
      nodes,
      edges,
      stats: { totalNodes: nodes.length, liveCount, actorCount, newsCount, alertCount, causalCount, corrCount },
    };
  }

  function chainPositions(nodes) {
    const colOrder = { RAW: 0, MAC: 0, CHN: 1, LME: 2, DRV: 2, PRM: 3, IRN: 4, EQT: 4, EVT: 5 };
    const buckets = [[], [], [], [], [], []];
    for (const n of nodes) {
      if (n.data.kind === 'groupbox') continue;
      let col = colOrder[n.data.grp] ?? 2;
      if (n.data.kind === 'actor') col = Math.min(4, col);
      buckets[col].push(n.data.id);
    }
    const pos = {};
    const colX = [-560, -310, -40, 230, 490, 760];
    buckets.forEach((arr, ci) => {
      const gapY = 74;
      const startY = -((arr.length - 1) * gapY) / 2;
      arr.forEach((id, ri) => {
        pos[id] = { x: colX[ci], y: startY + ri * gapY };
      });
    });
    return pos;
  }

  function styleSheet(p) {
    return [
      {
        selector: 'node[kind="groupbox"]',
        style: {
          'background-color': p.boxBg,
          'background-opacity': 0.55,
          'border-color': p.boxBorder,
          'border-width': 1.5,
          'border-style': 'dashed',
          label: 'data(label)',
          color: p.muted,
          'font-size': 11,
          'font-weight': 'bold',
          'font-family': 'Vazirmatn, Tahoma, sans-serif',
          'text-valign': 'top',
          'text-halign': 'center',
          'text-margin-y': -6,
          padding: 18,
          shape: 'round-rectangle',
        },
      },
      {
        selector: 'node[kind="inst"], node[kind="derived"]',
        style: {
          shape: 'round-rectangle',
          width: 118,
          height: 44,
          'background-color': p.nodeBg,
          'border-width': 2,
          'border-color': (ele) => {
            if (ele.data('pulse')) return p.accent;
            if (!ele.data('isLive')) return p.snap;
            return ele.data('dir') === 'up' ? p.up : ele.data('dir') === 'dn' ? p.dn : p.nodeBorder;
          },
          'border-style': (ele) => (ele.data('kind') === 'derived' ? 'dashed' : 'solid'),
          label: 'data(label)',
          color: p.text,
          'font-size': 10.5,
          'font-weight': 600,
          'font-family': '"JetBrains Mono", Vazirmatn, monospace',
          'text-wrap': 'wrap',
          'text-valign': 'center',
          'text-halign': 'center',
          opacity: (ele) => (ele.data('isLive') ? 1 : 0.72),
        },
      },
      {
        selector: 'node[kind="actor"]',
        style: {
          shape: 'hexagon',
          width: 120,
          height: 56,
          'background-color': p.surface,
          'border-width': 2.5,
          'border-color': p.actor,
          label: 'data(label)',
          color: p.text,
          'font-size': 10,
          'font-weight': 700,
          'font-family': '"JetBrains Mono", Vazirmatn, sans-serif',
          'text-wrap': 'wrap',
          'text-valign': 'center',
          'text-halign': 'center',
        },
      },
      {
        selector: 'node[kind="news"]',
        style: {
          shape: 'tag',
          width: 152,
          height: 36,
          'background-color': p.surface,
          'border-width': 1.8,
          'border-color': (ele) => (ele.data('sent') === 'bull' ? p.up : ele.data('sent') === 'bear' ? p.dn : p.news),
          label: 'data(label)',
          color: p.text,
          'font-size': 9.5,
          'font-family': 'Vazirmatn, Tahoma, sans-serif',
          'text-wrap': 'wrap',
          'text-max-width': 138,
          'text-valign': 'center',
          'text-halign': 'center',
        },
      },
      {
        selector: 'node[kind="alert"]',
        style: {
          shape: 'diamond',
          width: 96,
          height: 52,
          'background-color': p.surface,
          'border-width': 2.5,
          'border-color': (ele) => (ele.data('sev') === 'red' ? p.alert : p.amb),
          label: 'data(label)',
          color: p.text,
          'font-size': 9.5,
          'font-weight': 700,
          'font-family': '"JetBrains Mono", Vazirmatn, sans-serif',
          'text-wrap': 'wrap',
          'text-valign': 'center',
          'text-halign': 'center',
        },
      },
      {
        selector: 'edge[kind="causal"]',
        style: {
          width: (ele) => 1.4 + (ele.data('w') || 0.5) * 2.2,
          'line-color': (ele) => (ele.data('sign') === '+' ? p.up : ele.data('sign') === '-' ? p.dn : p.muted),
          'target-arrow-color': (ele) => (ele.data('sign') === '+' ? p.up : ele.data('sign') === '-' ? p.dn : p.muted),
          'target-arrow-shape': 'triangle',
          'curve-style': 'bezier',
          opacity: 0.72,
        },
      },
      {
        selector: 'edge[kind="corr"]',
        style: {
          width: (ele) => 1.2 + (ele.data('w') || 0.5) * 3.5,
          'line-color': (ele) => (ele.data('sign') === '+' ? p.corrPos : p.corrNeg),
          'line-style': 'dotted',
          'curve-style': 'unbundled-bezier',
          'control-point-distances': 22,
          opacity: 0.65,
        },
      },
      {
        selector: 'edge[kind="news"]',
        style: {
          width: 1.5,
          'line-color': p.news,
          'target-arrow-color': p.news,
          'target-arrow-shape': 'vee',
          'line-style': 'dashed',
          'curve-style': 'bezier',
          opacity: 0.68,
        },
      },
      {
        selector: 'edge[kind="alert"]',
        style: {
          width: 2.2,
          'line-color': p.alert,
          'target-arrow-color': p.alert,
          'target-arrow-shape': 'triangle',
          'line-style': 'dashed',
          'curve-style': 'bezier',
          opacity: 0.9,
        },
      },
      {
        selector: '.dim',
        style: { opacity: 0.14 },
      },
      {
        selector: '.hl',
        style: { opacity: 1, 'z-index': 20 },
      },
      {
        selector: 'node.selected-main',
        style: { 'border-width': 4, 'border-color': p.accent, 'z-index': 30 },
      },
      {
        selector: 'node.shock-up',
        style: { 'border-width': 4, 'border-color': p.up, 'background-color': p.boxBg },
      },
      {
        selector: 'node.shock-dn',
        style: { 'border-width': 4, 'border-color': p.dn, 'background-color': p.boxBg },
      },
      {
        selector: 'edge.shock-edge',
        style: { width: 4, opacity: 1, 'z-index': 25 },
      },
      {
        selector: 'node.wave-up',
        style: { 'border-width': 3.5, 'border-color': p.up, 'z-index': 28 },
      },
      {
        selector: 'node.wave-dn',
        style: { 'border-width': 3.5, 'border-color': p.dn, 'z-index': 28 },
      },
      {
        selector: 'node.wave-news',
        style: { 'border-width': 3.5, 'border-color': p.news, 'z-index': 28 },
      },
      {
        selector: 'edge.wave-edge',
        style: { width: 3.4, opacity: 0.96, 'z-index': 22 },
      },
    ];
  }

  function applyLayout(cy, mode, rawNodes) {
    if (!cy) return;
    if (mode === 'chain') {
      const pos = chainPositions(rawNodes);
      cy.layout({ name: 'preset', positions: (node) => pos[node.id()], fit: true, padding: 28, animate: true, animationDuration: 280 }).run();
    } else if (mode === 'cose') {
      cy.layout({ name: 'cose', fit: true, padding: 28, animate: false, nodeRepulsion: 11000, idealEdgeLength: 115, gravity: 0.45 }).run();
    } else if (mode === 'concentric') {
      cy.layout({
        name: 'concentric',
        fit: true,
        padding: 28,
        concentric: (node) => (node.id() === state.selectedId ? 100 : node.degree()),
        levelWidth: () => 2,
      }).run();
    } else if (mode === 'breadthfirst') {
      cy.layout({ name: 'breadthfirst', directed: true, fit: true, padding: 28, spacingFactor: 1.25 }).run();
    }
  }

  function sparkSvg(series, upColor, dnColor) {
    if (!series || series.length < 2) return '';
    const pts = series.slice(-45).map((p) => p[1]).filter(Number.isFinite);
    if (pts.length < 2) return '';
    const mn = Math.min(...pts);
    const mx = Math.max(...pts);
    const span = mx - mn || 1;
    const W = 230;
    const Hh = 54;
    const coords = pts.map((v, i) => `${((i / (pts.length - 1)) * W).toFixed(1)},${(Hh - 5 - ((v - mn) / span) * (Hh - 10)).toFixed(1)}`).join(' ');
    const stroke = pts[pts.length - 1] >= pts[0] ? upColor : dnColor;
    return `<svg viewBox="0 0 ${W} ${Hh}" style="width:100%;height:54px;display:block"><polyline fill="none" stroke="${stroke}" stroke-width="2" points="${coords}"/></svg>`;
  }

  function propagateShock(cy, rootId, shockPct) {
    cy.nodes().removeClass('shock-up shock-dn');
    cy.edges().removeClass('shock-edge');
    if (!rootId || !shockPct || Math.abs(shockPct) < 0.1) return [];

    const impacts = new Map([[rootId, shockPct]]);
    const queue = [{ id: rootId, hop: 0 }];
    const visitedEdges = new Set();

    while (queue.length > 0) {
      const { id, hop } = queue.shift();
      if (hop >= 3) continue;
      const curVal = impacts.get(id) || 0;
      const node = cy.getElementById(id);
      if (!node || node.empty()) continue;

      node.connectedEdges().forEach((edge) => {
        const eid = edge.id();
        const ek = edge.data('kind');
        if (ek !== 'causal' && ek !== 'corr') return;
        const src = edge.source().id();
        const dst = edge.target().id();
        const other = src === id ? dst : ek === 'corr' ? src : null;
        if (!other) return;
        const sign = edge.data('sign') === '-' ? -1 : edge.data('sign') === '+' ? 1 : 0;
        if (sign === 0) return;

        const weight = Math.min(0.95, Math.max(0.25, edge.data('w') || 0.5));
        const nextVal = curVal * sign * weight * 0.72;
        if (Math.abs(nextVal) < 0.25) return;

        visitedEdges.add(eid);
        const prev = impacts.get(other);
        if (prev === undefined || Math.abs(nextVal) > Math.abs(prev)) {
          impacts.set(other, nextVal);
          queue.push({ id: other, hop: hop + 1 });
        }
      });
    }

    const list = [];
    for (const [nid, imp] of impacts.entries()) {
      const ele = cy.getElementById(nid);
      if (ele.empty() || ele.data('kind') === 'groupbox') continue;
      ele.addClass(imp >= 0 ? 'shock-up' : 'shock-dn');
      if (nid !== rootId) list.push({ id: nid, label: ele.data('short') || ele.data('titleFa') || nid, imp });
    }
    for (const eid of visitedEdges) {
      cy.getElementById(eid).addClass('shock-edge');
    }
    list.sort((a, b) => Math.abs(b.imp) - Math.abs(a.imp));
    if (state.cfg.autoFlow) {
      triggerCascade(
        rootId,
        shockPct >= 0 ? 1 : -1,
        'shock',
        `تصمیم/شوک ${shockPct >= 0 ? '+' : ''}${shockPct}% روی ${cy.getElementById(rootId).data('short') || rootId}`,
      );
    }
    return list.slice(0, 10);
  }

  function polarityColor(pal, kind, sign) {
    if (kind === 'alert') return pal.amb;
    if (kind === 'news' && sign === 0) return pal.news;
    return sign >= 0 ? pal.up : pal.dn;
  }

  function updateFlowHud() {
    const hud = el('lgFlowHud');
    if (!hud) return;
    if (!state.cfg.autoFlow || state.flowLogs.length === 0) {
      hud.hidden = true;
      return;
    }
    hud.hidden = false;
    hud.innerHTML = state.flowLogs
      .slice(0, 3)
      .map(
        (item) =>
          `<div class="lg-flow-hud-item"><i class="lg-flow-dot" style="background:${esc(item.color)}"></i><span>${esc(item.text)}</span></div>`,
      )
      .join('');
  }

  function syncFlowCanvasSize() {
    const canvas = el('lgFlowCanvas');
    const host = el('lgCanvas');
    if (!canvas || !host) return null;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = host.clientWidth || 0;
    const h = host.clientHeight || 0;
    if (w <= 0 || h <= 0) return null;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function evalEdgePoint(edge, t, reversed) {
    const s = edge.renderedSourceEndpoint();
    const e = edge.renderedTargetEndpoint();
    if (!s || !e || !Number.isFinite(s.x) || !Number.isFinite(e.x)) return null;
    const p0 = reversed ? e : s;
    const p1 = reversed ? s : e;
    const ctrls = typeof edge.renderedControlPoints === 'function' ? edge.renderedControlPoints() : null;
    if (ctrls && ctrls.length > 0 && Number.isFinite(ctrls[0].x)) {
      const c = ctrls[0];
      const u = 1 - t;
      return {
        x: u * u * p0.x + 2 * u * t * c.x + t * t * p1.x,
        y: u * u * p0.y + 2 * u * t * c.y + t * t * p1.y,
      };
    }
    return {
      x: p0.x + (p1.x - p0.x) * t,
      y: p0.y + (p1.y - p0.y) * t,
    };
  }

  function flashWaveNode(nodeId, kind, sign) {
    const cy = state.cy;
    if (!cy) return;
    const node = cy.getElementById(nodeId);
    if (!node || node.empty() || node.data('kind') === 'groupbox') return;
    const cls = kind === 'news' && sign === 0 ? 'wave-news' : sign >= 0 ? 'wave-up' : 'wave-dn';
    node.removeClass('wave-up wave-dn wave-news').addClass(cls);
    setTimeout(() => {
      if (state.cy && !node.removed()) node.removeClass(cls);
    }, 900);
  }

  function flashWaveEdge(edgeId) {
    const cy = state.cy;
    if (!cy) return;
    const edge = cy.getElementById(edgeId);
    if (!edge || edge.empty()) return;
    edge.addClass('wave-edge');
    setTimeout(() => {
      if (state.cy && !edge.removed()) edge.removeClass('wave-edge');
    }, 750);
  }

  function startFlowLoop() {
    if (state.flowRaf) return;
    const step = () => {
      state.flowRaf = 0;
      const pane = el('livegraph');
      if (!pane || pane.hidden || !state.cy || !state.cfg.autoFlow) {
        const res = syncFlowCanvasSize();
        if (res) res.ctx.clearRect(0, 0, res.w, res.h);
        return;
      }

      const surf = syncFlowCanvasSize();
      if (surf) {
        const { ctx, w, h } = surf;
        ctx.clearRect(0, 0, w, h);
        const now = performance.now();

        // Draw expanding node impact ripples
        const nextRipples = [];
        for (const rp of state.flowRipples) {
          const age = now - rp.startMs;
          if (age < 0) {
            nextRipples.push(rp);
            continue;
          }
          if (age >= rp.durationMs) continue;
          const node = state.cy.getElementById(rp.nodeId);
          if (!node || node.empty()) continue;
          const pos = node.renderedPosition();
          const prog = age / rp.durationMs;
          const radius = 18 + prog * (rp.maxR || 44);
          const alpha = (1 - prog) * 0.72;

          ctx.save();
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
          ctx.strokeStyle = rp.color;
          ctx.globalAlpha = alpha;
          ctx.lineWidth = 2.4 * (1 - prog * 0.6);
          ctx.stroke();
          ctx.restore();
          nextRipples.push(rp);
        }
        state.flowRipples = nextRipples;

        // Draw traveling glowing impact pulses along edges
        const nextParticles = [];
        for (const pt of state.flowParticles) {
          const age = now - pt.startMs;
          if (age < 0) {
            nextParticles.push(pt);
            continue;
          }
          const prog = age / pt.durationMs;
          const edge = state.cy.getElementById(pt.edgeId);
          if (!edge || edge.empty()) continue;

          if (prog >= 1) {
            if (!pt.arrived) {
              pt.arrived = true;
              flashWaveNode(pt.targetNodeId, pt.kind, pt.sign);
              state.flowRipples.push({
                nodeId: pt.targetNodeId,
                startMs: now,
                durationMs: 650,
                color: pt.color,
                maxR: 46,
              });
            }
            continue;
          }

          if (!pt.edgeLit) {
            pt.edgeLit = true;
            flashWaveEdge(pt.edgeId);
          }

          // Smooth comet trail (5 trailing dots + bright head)
          const trailSteps = 5;
          for (let i = trailSteps; i >= 0; i--) {
            const tt = Math.max(0, prog - i * 0.045);
            const pos = evalEdgePoint(edge, tt, pt.reversed);
            if (!pos) continue;
            const frac = 1 - i / (trailSteps + 1);
            const r = (i === 0 ? 5.2 : 2.2 + frac * 2.4) * (0.85 + pt.strength * 0.25);

            ctx.save();
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
            ctx.fillStyle = pt.color;
            ctx.globalAlpha = i === 0 ? 0.96 : frac * 0.48;
            if (i === 0) {
              ctx.shadowColor = pt.color;
              ctx.shadowBlur = 12;
            }
            ctx.fill();
            ctx.restore();
          }

          nextParticles.push(pt);
        }
        state.flowParticles = nextParticles;
      }

      if (state.flowParticles.length > 0 || state.flowRipples.length > 0) {
        state.flowRaf = requestAnimationFrame(step);
      }
    };
    state.flowRaf = requestAnimationFrame(step);
  }

  function triggerCascade(rootId, initialSign = 1, originKind = 'price', reasonLabel = '') {
    const cy = state.cy;
    if (!cy || !state.cfg.autoFlow) return;
    const rootEle = cy.getElementById(rootId);
    if (!rootEle || rootEle.empty() || rootEle.data('kind') === 'groupbox') return;

    const pal = themePal();
    const speed = Math.max(0.4, Number(state.cfg.flowSpeed) || 1);
    const hopMs = 460 / speed;
    const now = performance.now();

    const visitedNodes = new Map([[rootId, { hop: 0, sign: initialSign }]]);
    const queue = [{ id: rootId, hop: 0, sign: initialSign }];
    const reachedLabels = [];
    const seenEdges = new Set();

    const rootColor = polarityColor(pal, originKind, initialSign);
    flashWaveNode(rootId, originKind, initialSign);
    state.flowRipples.push({
      nodeId: rootId,
      startMs: now,
      durationMs: 700,
      color: rootColor,
      maxR: 52,
    });

    let packetCount = 0;
    while (queue.length > 0 && packetCount < 42) {
      const cur = queue.shift();
      if (cur.hop >= 3) continue;
      const curEle = cy.getElementById(cur.id);
      if (!curEle || curEle.empty()) continue;

      curEle.connectedEdges().forEach((edge) => {
        if (packetCount >= 42) return;
        const eid = edge.id();
        if (seenEdges.has(eid)) return;
        const ek = edge.data('kind');
        const src = edge.source().id();
        const dst = edge.target().id();

        let nextId = null;
        let reversed = false;
        if (src === cur.id) {
          nextId = dst;
        } else if (ek === 'corr' && Math.abs(edge.data('r') || 0) >= 0.62) {
          nextId = src;
          reversed = true;
        } else {
          return;
        }

        const nextEle = cy.getElementById(nextId);
        if (!nextEle || nextEle.empty() || nextEle.data('kind') === 'groupbox') return;
        if (ek === 'corr' && Math.abs(edge.data('r') || 0) < 0.6) return;

        seenEdges.add(eid);
        const esign = edge.data('sign');
        const nextSign =
          esign === '-' ? (cur.sign === 0 ? -1 : -cur.sign) : esign === '+' ? (cur.sign === 0 ? 1 : cur.sign) : cur.sign;

        const pktColor = polarityColor(pal, ek === 'news' || ek === 'alert' ? ek : originKind, nextSign);
        const startAt = now + cur.hop * hopMs;
        state.flowParticles.push({
          edgeId: eid,
          reversed,
          startMs: startAt,
          durationMs: hopMs * 0.95,
          color: pktColor,
          kind: ek === 'news' ? 'news' : originKind,
          sign: nextSign,
          strength: Math.min(1, Math.max(0.35, edge.data('w') || 0.6)),
          targetNodeId: nextId,
          arrived: false,
          edgeLit: false,
        });
        packetCount++;

        if (!visitedNodes.has(nextId)) {
          visitedNodes.set(nextId, { hop: cur.hop + 1, sign: nextSign });
          queue.push({ id: nextId, hop: cur.hop + 1, sign: nextSign });
          if (reachedLabels.length < 4) {
            reachedLabels.push(nextEle.data('short') || nextId);
          }
        }
      });
    }

    if (packetCount > 0) {
      const rootShort = rootEle.data('short') || rootEle.data('titleFa')?.slice(0, 24) || rootId;
      const prefix = reasonLabel || rootShort;
      const chainText = reachedLabels.length ? `${prefix} ⇐ ${reachedLabels.join(' ⇐ ')}` : prefix;
      state.flowLogs.unshift({ text: chainText, color: rootColor, ts: Date.now() });
      if (state.flowLogs.length > 4) state.flowLogs.length = 4;
      updateFlowHud();
      startFlowLoop();
    }
  }

  function triggerLiveShowcaseWave() {
    const cy = state.cy;
    if (!cy || !state.cfg.autoFlow) return;
    if (state.selectedId && !cy.getElementById(state.selectedId).empty()) {
      const selEle = cy.getElementById(state.selectedId);
      const sd = selEle.data();
      const sgn = sd.sent === 'bear' || sd.dir === 'dn' ? -1 : sd.sent === 'neutral' ? 0 : 1;
      triggerCascade(state.selectedId, sgn, sd.kind === 'news' ? 'news' : sd.kind === 'alert' ? 'alert' : 'price');
      return;
    }

    const candidates = [];
    cy.nodes().forEach((n) => {
      const k = n.data('kind');
      if (k === 'news') {
        const sent = n.data('sent');
        candidates.push({
          id: n.id(),
          kind: 'news',
          sign: sent === 'bear' ? -1 : sent === 'bull' ? 1 : 0,
          label: `خبر زنده: ${String(n.data('titleFa') || '').slice(0, 30)}`,
        });
      } else if (k === 'alert') {
        candidates.push({
          id: n.id(),
          kind: 'alert',
          sign: n.data('sev') === 'red' ? -1 : 1,
          label: `هشدار فعال: ${n.data('titleFa') || n.id()}`,
        });
      } else if (k === 'inst' && n.data('isLive') && Number.isFinite(n.data('pct1d')) && Math.abs(n.data('pct1d')) >= 0.08) {
        candidates.push({
          id: n.id(),
          kind: 'price',
          sign: n.data('pct1d') >= 0 ? 1 : -1,
          label: `حرکت زنده ${n.data('short')} (${n.data('pct1d') >= 0 ? '+' : ''}${n.data('pct1d').toFixed(2)}%)`,
        });
      }
    });

    if (candidates.length === 0) {
      if (!cy.getElementById('LME_3M').empty()) {
        triggerCascade('LME_3M', 1, 'price', 'جریان زنده LME 3M');
      }
      return;
    }

    const pick = candidates[state.ambientCursor % candidates.length];
    state.ambientCursor = (state.ambientCursor + 1) % candidates.length;
    triggerCascade(pick.id, pick.sign, pick.kind, pick.label);
  }

  function renderInspector(nodeId) {
    const box = el('lgInspect');
    const ui = getUI();
    if (!box || !ui) return;

    const cy = state.cy;
    if (!nodeId || !cy || cy.getElementById(nodeId).empty() || cy.getElementById(nodeId).data('kind') === 'groupbox') {
      box.innerHTML = `<div class="t-empty">روی هر گره (شاخص، بازیگر، خبر یا هشدار) کلیک کنید تا جریان اثر، همبستگی زنده، اخبار مرتبط و شبیه‌ساز شوک را ببینید.</div>`;
      return;
    }

    const ele = cy.getElementById(nodeId);
    const d = ele.data();
    const pal = themePal();

    // Neighbor summary
    const neighbors = [];
    ele.connectedEdges().forEach((e) => {
      const ed = e.data();
      const other = e.source().id() === nodeId ? e.target() : e.source();
      if (other.data('kind') === 'groupbox') return;
      const dir = e.source().id() === nodeId ? '← اثر بر' : '→ اثر از';
      neighbors.push({
        id: other.id(),
        name: other.data('short') || other.data('titleFa') || other.id(),
        kind: ed.kind,
        sign: ed.sign,
        r: ed.r,
        desc: ed.desc,
        dir,
      });
    });

    const shockImpacts = state.shockPct ? propagateShock(cy, nodeId, state.shockPct) : [];
    const shockHtml = `
      <div style="margin-top:10px;padding:8px;border:1px solid var(--line);border-radius:4px;background:var(--panel2)">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
          <b>شبیه‌ساز انتشار شوک (What-If)</b>
          <span class="num" style="font-weight:700;color:${state.shockPct >= 0 ? 'var(--up)' : 'var(--dn)'}">${state.shockPct >= 0 ? '+' : ''}${state.shockPct}%</span>
        </div>
        <div style="display:flex;gap:6px;align-items:center;margin-top:6px">
          <input id="lgShockRange" type="range" min="-15" max="15" step="1" value="${state.shockPct}" style="flex:1">
          <button type="button" data-lgshock="10">+۱۰٪</button>
          <button type="button" data-lgshock="-10">-۱۰٪</button>
          <button type="button" data-lgshock="0">پاک</button>
        </div>
        ${
          shockImpacts.length
            ? `<div style="margin-top:6px;font-size:11.5px">${shockImpacts
                .map(
                  (x) =>
                    `<div style="display:flex;justify-content:space-between;padding:2px 0;border-bottom:1px dashed var(--line)"><span class="sym" data-lgnode="${esc(x.id)}">${esc(x.label)}</span><span class="num" style="color:${x.imp >= 0 ? 'var(--up)' : 'var(--dn)'}">${x.imp >= 0 ? '+' : ''}${x.imp.toFixed(1)}%</span></div>`,
                )
                .join('')}</div>`
            : '<small style="color:var(--muted)">اسلایدر را تکان دهید تا اثر موجی بر کل شبکه محاسبه شود.</small>'
        }
      </div>`;

    if (d.kind === 'inst' || d.kind === 'derived') {
      const m = ui.M[nodeId];
      const tr = calcTrend(ui, nodeId);
      const b = (ui.S.q[nodeId] || {}).best;
      const relNews = (ui.getNews ? ui.getNews() : []).filter((n) => classifyNews(n).targets.includes(nodeId)).slice(0, 4);
      box.innerHTML = `
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
            <b style="font-size:13.5px">${esc(m.label)}</b>
            <span class="st st-${esc(d.stCode)}">${esc(d.stLabel)}</span>
          </div>
          <div class="num" style="font-size:20px;font-weight:700;margin:4px 0">${esc(fmtVal(ui, m, d.val))} <small style="font-size:11px;color:var(--muted)">${esc(m.unit)}</small></div>
          <div style="display:flex;gap:10px;font-size:11.5px;color:var(--muted);flex-wrap:wrap">
            <span>روزانه: <b class="num" style="color:${(tr.pct1d || 0) >= 0 ? 'var(--up)' : 'var(--dn)'}">${Number.isFinite(tr.pct1d) ? (tr.pct1d >= 0 ? '+' : '') + tr.pct1d.toFixed(2) + '%' : '—'}</b></span>
            <span>۵روزه: <b class="num">${Number.isFinite(tr.pct5d) ? (tr.pct5d >= 0 ? '+' : '') + tr.pct5d.toFixed(2) + '%' : '—'}</b></span>
            <span>Z: <b class="num">${Number.isFinite(tr.z) ? tr.z.toFixed(2) : '—'}</b></span>
            <span>منبع: <b class="num">${esc(d.src)}</b></span>
          </div>
          ${b?.bid != null && b?.ask != null ? `<div class="num" style="font-size:11px;color:var(--muted);margin-top:3px">Bid ${fmtVal(ui, m, b.bid)} / Ask ${fmtVal(ui, m, b.ask)}</div>` : ''}
          <div style="margin-top:6px;border:1px solid var(--line);border-radius:4px;padding:4px;background:var(--panel2)">${sparkSvg(tr.series, pal.up, pal.dn) || '<small style="color:var(--muted)">تاریخچهٔ کافی برای نمودار کوچک موجود نیست.</small>'}</div>
          <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
            <button type="button" class="primary" data-lgopen="${esc(nodeId)}">نمودار GP</button>
            <button type="button" data-lgdes="${esc(nodeId)}">جزئیات و منشأ DES</button>
            <button type="button" data-lgwave="${esc(nodeId)}">▶ پخش موج اثر</button>
          </div>
          ${shockHtml}
          <h4 style="margin:10px 0 4px;font-size:12px">روابط متصل (${neighbors.length})</h4>
          <div class="t-scroll short">${neighbors
            .map(
              (nb) =>
                `<div style="padding:4px 0;border-bottom:1px solid var(--line);font-size:11.5px"><div style="display:flex;justify-content:space-between"><span class="sym" data-lgnode="${esc(nb.id)}"><b>${esc(nb.name)}</b></span><span class="num">${esc(nb.dir)} ${nb.kind === 'corr' ? `r=${nb.r.toFixed(2)}` : nb.sign || ''}</span></div><small style="color:var(--muted)">${esc(nb.desc || '')}</small></div>`,
            )
            .join('')}</div>
          ${
            relNews.length
              ? `<h4 style="margin:10px 0 4px;font-size:12px">اخبار زنده مرتبط</h4>${relNews
                  .map((n) => `<div style="font-size:11px;padding:3px 0;border-bottom:1px dashed var(--line)"><a href="${esc(n.url || '#')}" target="_blank" rel="noopener noreferrer">${esc(n.title)}</a> <small style="color:var(--muted)">(${esc(n.src)})</small></div>`)
                  .join('')}`
              : ''
          }
        </div>`;
    } else if (d.kind === 'news') {
      box.innerHTML = `
        <div>
          <span class="t-badge">${esc(d.src)}</span>
          <h4 style="margin:6px 0;font-size:13px;line-height:1.6">${esc(d.titleFa)}</h4>
          <small style="color:var(--muted)">${d.ts ? new Date(d.ts).toLocaleString('en-GB') : ''}</small>
          <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">
            <button type="button" class="primary" data-lgwave="${esc(nodeId)}">▶ پخش موج خبر در شبکه</button>
            ${d.url ? `<a href="${esc(d.url)}" target="_blank" rel="noopener noreferrer" style="align-self:center;font-size:12px">باز کردن متن کامل خبر ↗</a>` : ''}
          </div>
          <h4 style="margin:10px 0 4px;font-size:12px">گره‌های متأثر (${neighbors.length})</h4>
          ${neighbors.map((nb) => `<div style="padding:3px 0;border-bottom:1px solid var(--line);font-size:11.5px"><span class="sym" data-lgnode="${esc(nb.id)}">${esc(nb.name)}</span></div>`).join('')}
        </div>`;
    } else if (d.kind === 'actor') {
      box.innerHTML = `
        <div>
          <span class="t-badge">بازیگر بازار</span>
          <h4 style="margin:6px 0;font-size:14px">${esc(d.titleFa)}</h4>
          <p style="font-size:12px;color:var(--muted)">${esc(d.desc || '')}</p>
          <button type="button" class="primary" data-lgwave="${esc(nodeId)}" style="margin-bottom:6px">▶ پخش موج تصمیم بازیگر</button>
          ${shockHtml}
          <h4 style="margin:10px 0 4px;font-size:12px">متغیرهای زیرمجموعه و متصل</h4>
          ${neighbors.map((nb) => `<div style="padding:3px 0;border-bottom:1px solid var(--line);font-size:11.5px"><span class="sym" data-lgnode="${esc(nb.id)}">${esc(nb.name)}</span></div>`).join('')}
        </div>`;
    } else if (d.kind === 'alert') {
      box.innerHTML = `
        <div>
          <span class="st st-${d.sev === 'red' ? 'STALE' : 'MIS'}">${d.sev === 'red' ? 'هشدار قرمز' : 'هشدار زرد'}</span>
          <h4 style="margin:6px 0;font-size:13px">${esc(d.titleFa)}</h4>
          <p style="font-size:12px">${esc(d.desc || '')}</p>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="primary" data-lgwave="${esc(nodeId)}">▶ پخش موج هشدار</button>
            ${d.targetInst ? `<button type="button" data-lgnode="${esc(d.targetInst)}">رفتن به نماد مرتبط</button>` : ''}
          </div>
        </div>`;
    }

    const rng = el('lgShockRange');
    if (rng) {
      rng.oninput = () => {
        state.shockPct = Number(rng.value);
        renderInspector(nodeId);
      };
    }
  }

  function highlightNode(nodeId) {
    const cy = state.cy;
    if (!cy) return;
    cy.elements().removeClass('dim hl selected-main');
    state.selectedId = nodeId;
    if (!nodeId) {
      propagateShock(cy, null, 0);
      renderInspector(null);
      return;
    }
    const ele = cy.getElementById(nodeId);
    if (ele.empty() || ele.data('kind') === 'groupbox') return;

    const hood = ele.closedNeighborhood();
    cy.elements().not(hood).not('node[kind="groupbox"]').addClass('dim');
    hood.addClass('hl');
    ele.addClass('selected-main');
    renderInspector(nodeId);
  }

  function syncToolbar() {
    if (el('lgLayout')) el('lgLayout').value = state.cfg.layout;
    if (el('lgCorrWin')) el('lgCorrWin').value = String(state.cfg.corrWin);
    if (el('lgCorrMin')) el('lgCorrMin').value = String(state.cfg.corrMin);
    if (el('lgCorrVal')) el('lgCorrVal').textContent = state.cfg.corrMin.toFixed(2);
    if (el('lgNewsMax')) el('lgNewsMax').value = String(state.cfg.newsMax);
    if (el('lgShowNews')) el('lgShowNews').checked = state.cfg.showNews;
    if (el('lgShowActors')) el('lgShowActors').checked = state.cfg.showActors;
    if (el('lgShowAlerts')) el('lgShowAlerts').checked = state.cfg.showAlerts;
    if (el('lgShowDerived')) el('lgShowDerived').checked = state.cfg.showDerived;
    if (el('lgShowCausal')) el('lgShowCausal').checked = state.cfg.showCausal;
    if (el('lgShowCorr')) el('lgShowCorr').checked = state.cfg.showCorr;
    if (el('lgOnlyLive')) el('lgOnlyLive').checked = state.cfg.onlyLive;
    if (el('lgAutoFlow')) el('lgAutoFlow').checked = state.cfg.autoFlow;
    if (el('lgFlowSpeed')) el('lgFlowSpeed').value = String(state.cfg.flowSpeed);
  }

  function renderGraph(forceLayout = true) {
    const container = el('lgCanvas');
    const ui = getUI();
    if (!container || !ui || typeof window.cytoscape !== 'function') return;

    const pal = themePal();
    container.style.background = pal.bg;
    const { nodes, edges, stats } = buildElements();

    const badge = el('lgStats');
    if (badge) {
      badge.textContent = `زنده: ${stats.liveCount} · بازیگر: ${stats.actorCount} · خبر: ${stats.newsCount} · هشدار: ${stats.alertCount} · یال علّی: ${stats.causalCount} · همبستگی: ${stats.corrCount}`;
    }

    if (!state.cy) {
      state.cy = window.cytoscape({
        container,
        elements: [...nodes, ...edges],
        style: styleSheet(pal),
        minZoom: 0.18,
        maxZoom: 3.2,
        wheelSensitivity: 0.25,
      });

      state.cy.on('tap', 'node', (evt) => {
        if (evt.target.data('kind') === 'groupbox') return;
        state.shockPct = 0;
        highlightNode(evt.target.id());
      });
      state.cy.on('tap', (evt) => {
        if (evt.target === state.cy) {
          state.shockPct = 0;
          highlightNode(null);
        }
      });
      state.cy.on('dbltap', 'node', (evt) => {
        const d = evt.target.data();
        if (d.kind === 'inst' || d.kind === 'derived') {
          ui.openInst(d.id);
        } else if (d.kind === 'news' && d.url) {
          window.open(d.url, '_blank', 'noopener,noreferrer');
        }
      });

      applyLayout(state.cy, state.cfg.layout, nodes);
    } else {
      const prevZoom = state.cy.zoom();
      const prevPan = state.cy.pan();
      state.cy.batch(() => {
        state.cy.elements().remove();
        state.cy.add([...nodes, ...edges]);
        state.cy.style(styleSheet(pal));
      });
      if (forceLayout) {
        applyLayout(state.cy, state.cfg.layout, nodes);
      } else {
        const pos = chainPositions(nodes);
        state.cy.nodes().forEach((n) => {
          if (pos[n.id()]) n.position(pos[n.id()]);
        });
        state.cy.zoom(prevZoom);
        state.cy.pan(prevPan);
      }
      if (state.selectedId && !state.cy.getElementById(state.selectedId).empty()) {
        highlightNode(state.selectedId);
      }
    }

    clearTimeout(state.shockTimer);
    if (state.pulsing.size > 0) {
      state.shockTimer = setTimeout(() => {
        state.pulsing.clear();
        if (state.cy) {
          state.cy.nodes().data('pulse', 0);
          state.cy.style(styleSheet(themePal()));
        }
      }, 1500);
    }

    if (state.cfg.autoFlow) {
      const pending = state.pendingCascades.splice(0, 4);
      if (pending.length > 0) {
        pending.forEach((p, idx) => {
          setTimeout(() => triggerCascade(p.rootId, p.sign, p.kind, p.label), idx * 280);
        });
      } else if (!state.initialBurstDone) {
        state.initialBurstDone = true;
        setTimeout(() => triggerLiveShowcaseWave(), 360);
      }
      if (!state.ambientTimer) {
        state.ambientTimer = setInterval(() => {
          if (!el('livegraph') || el('livegraph').hidden || !state.cfg.autoFlow) return;
          if (state.flowParticles.length === 0) {
            triggerLiveShowcaseWave();
          }
        }, 4200);
      }
    }
  }

  function wireControls() {
    const pane = el('livegraph');
    if (!pane || pane.dataset.lgWired) return;
    pane.dataset.lgWired = '1';
    syncToolbar();

    const rerender = (reLayout = true) => {
      if (el('livegraph') && !el('livegraph').hidden) renderGraph(reLayout);
    };

    el('lgLayout').onchange = (e) => {
      state.cfg.layout = e.target.value;
      rerender(true);
    };
    el('lgCorrWin').onchange = (e) => {
      state.cfg.corrWin = Number(e.target.value) || 90;
      state.corrKey = '';
      rerender(false);
    };
    el('lgCorrMin').oninput = (e) => {
      state.cfg.corrMin = Number(e.target.value);
      if (el('lgCorrVal')) el('lgCorrVal').textContent = state.cfg.corrMin.toFixed(2);
      rerender(false);
    };
    el('lgNewsMax').onchange = (e) => {
      state.cfg.newsMax = Number(e.target.value);
      rerender(true);
    };
    ['lgShowNews', 'lgShowActors', 'lgShowAlerts', 'lgShowDerived', 'lgShowCausal', 'lgShowCorr', 'lgOnlyLive'].forEach((id) => {
      const cb = el(id);
      if (!cb) return;
      const mapKey = {
        lgShowNews: 'showNews',
        lgShowActors: 'showActors',
        lgShowAlerts: 'showAlerts',
        lgShowDerived: 'showDerived',
        lgShowCausal: 'showCausal',
        lgShowCorr: 'showCorr',
        lgOnlyLive: 'onlyLive',
      }[id];
      cb.onchange = () => {
        state.cfg[mapKey] = cb.checked;
        rerender(true);
      };
    });

    el('lgFit').onclick = () => {
      if (state.cy) state.cy.fit(undefined, 28);
    };
    el('lgReset').onclick = () => {
      state.shockPct = 0;
      state.flowParticles = [];
      state.flowRipples = [];
      state.flowLogs = [];
      updateFlowHud();
      highlightNode(null);
      rerender(true);
    };
    if (el('lgAutoFlow')) {
      el('lgAutoFlow').onchange = (e) => {
        state.cfg.autoFlow = e.target.checked;
        if (!state.cfg.autoFlow) {
          state.flowParticles = [];
          state.flowRipples = [];
          updateFlowHud();
          const res = syncFlowCanvasSize();
          if (res) res.ctx.clearRect(0, 0, res.w, res.h);
        } else {
          triggerLiveShowcaseWave();
        }
      };
    }
    if (el('lgFlowSpeed')) {
      el('lgFlowSpeed').onchange = (e) => {
        state.cfg.flowSpeed = Number(e.target.value) || 1;
      };
    }
    if (el('lgTriggerPulse')) {
      el('lgTriggerPulse').onclick = () => {
        if (!state.cfg.autoFlow) {
          state.cfg.autoFlow = true;
          if (el('lgAutoFlow')) el('lgAutoFlow').checked = true;
        }
        triggerLiveShowcaseWave();
      };
    }
    el('lgSearch').oninput = (e) => {
      const q = e.target.value.trim().toLowerCase();
      if (!state.cy || !q) return;
      const match = state.cy.nodes().filter((n) => {
        if (n.data('kind') === 'groupbox') return false;
        const hay = `${n.id()} ${n.data('short') || ''} ${n.data('titleFa') || ''}`.toLowerCase();
        return hay.includes(q);
      });
      if (match.length > 0) {
        const target = match[0];
        highlightNode(target.id());
        state.cy.animate({ center: { eles: target }, zoom: 1.15 }, { duration: 250 });
      }
    };

    window.addEventListener('alx-metalcharts-tick', (ev) => {
      if (!el('livegraph') || el('livegraph').hidden || !state.cy || !state.cfg.autoFlow) return;
      const d = ev.detail || {};
      const v = Number(d.v);
      const prev = state.lastVals.LME_3M;
      const sign = Number.isFinite(prev) && Number.isFinite(v) && v < prev ? -1 : 1;
      triggerCascade('LME_3M', sign, 'price', `تیک زنده MetalCharts ALI ($${Number.isFinite(v) ? v.toFixed(2) : '—'})`);
    });

    pane.addEventListener('click', (e) => {
      const nodeBtn = e.target.closest('[data-lgnode]');
      if (nodeBtn && state.cy) {
        const nid = nodeBtn.dataset.lgnode;
        const ele = state.cy.getElementById(nid);
        if (!ele.empty()) {
          state.shockPct = 0;
          highlightNode(nid);
          state.cy.animate({ center: { eles: ele }, zoom: Math.max(state.cy.zoom(), 1.05) }, { duration: 250 });
        }
        return;
      }
      const waveBtn = e.target.closest('[data-lgwave]');
      if (waveBtn && state.cy) {
        const nid = waveBtn.dataset.lgwave;
        const ele = state.cy.getElementById(nid);
        if (!ele.empty()) {
          if (!state.cfg.autoFlow) {
            state.cfg.autoFlow = true;
            if (el('lgAutoFlow')) el('lgAutoFlow').checked = true;
          }
          const d = ele.data();
          const sgn = d.sent === 'bear' || d.dir === 'dn' ? -1 : d.sent === 'neutral' ? 0 : 1;
          triggerCascade(nid, sgn, d.kind === 'news' ? 'news' : d.kind === 'alert' ? 'alert' : 'price');
        }
        return;
      }
      const openBtn = e.target.closest('[data-lgopen]');
      if (openBtn && getUI()) {
        getUI().selectInst(openBtn.dataset.lgopen, 'GP');
        return;
      }
      const desBtn = e.target.closest('[data-lgdes]');
      if (desBtn && getUI()) {
        getUI().openInst(desBtn.dataset.lgdes);
        return;
      }
      const shockBtn = e.target.closest('[data-lgshock]');
      if (shockBtn && state.selectedId) {
        state.shockPct = Number(shockBtn.dataset.lgshock);
        renderInspector(state.selectedId);
      }
    });
  }

  window.ALX_LIVEGRAPH = {
    render() {
      wireControls();
      renderGraph(!state.cy);
      if (state.cy) {
        requestAnimationFrame(() => {
          state.cy.resize();
          if (!state.selectedId) state.cy.fit(undefined, 28);
          if (state.cfg.autoFlow && state.flowParticles.length === 0) {
            triggerLiveShowcaseWave();
          }
        });
      }
    },
    onUpdate() {
      if (!el('livegraph') || el('livegraph').hidden) return;
      clearTimeout(state.updateTimer);
      state.updateTimer = setTimeout(() => {
        renderGraph(state.cfg.layout !== 'chain');
      }, 1200);
    },
    onTheme() {
      if (state.cy) state.cy.style(styleSheet(themePal()));
    },
  };
})();
