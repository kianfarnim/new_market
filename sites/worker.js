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
      enabled: false,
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
    fedrate: {
      enabled: true,
      interval_seconds: 21600,
      history_days: 400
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
    },
    {
      id: "YANGSHAN_PREM",
      unit: "USD/t",
      freq: "w",
      jump: 40
    },
    {
      id: "CN_POWER",
      unit: "CNY/kWh",
      freq: "m",
      jump: 25
    },
    {
      id: "CAUSTIC_SODA",
      unit: "CNY/t",
      freq: "w",
      jump: 20
    },
    {
      id: "CN_AL_SOCIAL",
      unit: "kt",
      freq: "w",
      jump: 25
    },
    {
      id: "CN_AO_CAP",
      unit: "Mt/y",
      freq: "m",
      jump: 10
    },
    {
      id: "CN_AO_RUN",
      unit: "Mt/y",
      freq: "m",
      jump: 10
    },
    {
      id: "CN_AL_RUN",
      unit: "Mt/y",
      freq: "m",
      jump: 10
    },
    {
      id: "USDCNY_FIX",
      unit: "CNY",
      freq: "d",
      jump: 3
    },
    {
      id: "LME_IV_3M",
      unit: "%",
      freq: "d",
      jump: 40
    },
    {
      id: "AO_FOB_CN",
      unit: "USD/t",
      freq: "d",
      jump: 10
    },
    {
      id: "COTR_MM_NET",
      unit: "lots",
      freq: "w",
      jump: 200
    }
  ],
  analysis: {
    enabled: true,
    recompute_seconds: 60,
    windows: {
      z_short: 60,
      z_long: 250,
      pct_days: 250,
      vol: 20,
      corr: 90,
      attribution: 120,
      granger_maxlag: 5,
      min_obs: 60,
      break_short: 20,
      break_long: 120,
      break_vol_ratio: 2
    },
    quality_weights: {
      LIVE: 1,
      EOD: 1,
      LAST: 1,
      MAN: 0.8,
      DLY: 0.7,
      SNAP: 0.4,
      STALE: 0.3,
      MIS: 0.2,
      SIM: 0,
      NA: 0,
      DIV_FACTOR: 0.7
    },
    freshness_days: {
      rt: 35e-4,
      d: 4,
      w: 10,
      m: 40,
      q: 100
    },
    div_tolerance_pct: {
      rt: 0.6,
      d: 1.5
    },
    derived_tolerance_days: {
      default: 1
    },
    publication_lag_days: {},
    params: {
      cn_vat: {
        v: 0.13,
        unit: "frac",
        verified_at: null,
        note: "VAT \u0686\u06CC\u0646 \u2014 \u0641\u0642\u0637 \u0628\u0631\u0627\u06CC \u062A\u0628\u062F\u06CC\u0644 \u0642\u06CC\u0645\u062A\u200C\u0647\u0627\u06CC \u06CC\u0648\u0627\u0646\u06CC (\u062C\u0627\u0646\u0634\u06CC\u0646 SHFE_AO\u060C \u0622\u0631\u0628\u06CC\u062A\u0631\u0627\u0698)\u061B \u0631\u0648\u06CC FOB \u062F\u0644\u0627\u0631\u06CC \u0627\u0639\u0645\u0627\u0644 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F \u2014 [\u062F\u0627\u0646\u0634 \u0628\u06CC\u0631\u0648\u0646\u06CC \u2014 \u0646\u06CC\u0627\u0632 \u0628\u0647 \u062A\u0623\u06CC\u06CC\u062F]"
      },
      cn_tariff_al_import: {
        v: null,
        unit: "frac",
        verified_at: null,
        note: "\u062A\u0639\u0631\u0641\u0647\u0654 \u0648\u0627\u0631\u062F\u0627\u062A \u0634\u0645\u0634 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 \u0686\u06CC\u0646 (\u0627\u062E\u062A\u06CC\u0627\u0631\u06CC\u061B \u062A\u0639\u0631\u06CC\u0641\u200C\u0646\u0634\u062F\u0647 = \u06F0 \u0648 \u0646\u062A\u06CC\u062C\u0647 \u062C\u0632\u0626\u06CC)"
      },
      cn_tariff_ao_import: {
        v: null,
        unit: "frac",
        verified_at: null,
        note: "\u062A\u0639\u0631\u0641\u0647\u0654 \u0648\u0627\u0631\u062F\u0627\u062A \u0622\u0644\u0648\u0645\u06CC\u0646\u0627"
      },
      cn_port_cost_al_cny_t: {
        v: null,
        unit: "CNY/t",
        verified_at: null,
        note: "\u0647\u0632\u06CC\u0646\u0647\u0654 \u0628\u0646\u062F\u0631/\u062A\u0631\u062E\u06CC\u0635 \u0634\u0645\u0634"
      },
      cn_port_cost_ao_cny_t: {
        v: null,
        unit: "CNY/t",
        verified_at: null,
        note: "\u0647\u0632\u06CC\u0646\u0647\u0654 \u0628\u0646\u062F\u0631/\u062A\u0631\u062E\u06CC\u0635 \u0622\u0644\u0648\u0645\u06CC\u0646\u0627"
      },
      al_import_freight_usd_t: {
        v: null,
        unit: "USD/t",
        verified_at: null,
        note: "\u062D\u0645\u0644 \u0634\u0645\u0634 \u0628\u0647 \u0686\u06CC\u0646 (\u062F\u0631 \u0645\u062D\u0627\u0633\u0628\u0647\u0654 \u0622\u0631\u0628\u06CC\u062A\u0631\u0627\u0698)"
      },
      carry_days: {
        v: 91,
        unit: "day",
        verified_at: null,
        note: "\u0642\u0631\u0627\u0631\u062F\u0627\u062F 3M \u2248 \u06F9\u06F1 \u0631\u0648\u0632 \u062A\u0642\u0648\u06CC\u0645\u06CC (\u0642\u0631\u0627\u0631\u062F\u0627\u062F \u0628\u0627\u0632\u0627\u0631)"
      },
      lme_storage_usd_t_day: {
        v: null,
        unit: "USD/t/d",
        verified_at: null,
        note: "\u0627\u062C\u0627\u0631\u0647\u0654 \u0627\u0646\u0628\u0627\u0631 LME (\u0627\u062E\u062A\u06CC\u0627\u0631\u06CC)"
      },
      smelt_ao_t_per_t: {
        v: 1.92,
        unit: "t/t",
        verified_at: null,
        note: "\u03B1: \u062A\u0646 \u0622\u0644\u0648\u0645\u06CC\u0646\u0627 \u0628\u0647 \u0627\u0632\u0627\u06CC \u0647\u0631 \u062A\u0646 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645"
      },
      smelt_kwh_per_t: {
        v: 13500,
        unit: "kWh/t",
        verified_at: null,
        note: "\u03B2: \u0645\u0635\u0631\u0641 \u0628\u0631\u0642 \u0648\u06CC\u0698\u0647"
      },
      smelt_anode_t_per_t: {
        v: 0.45,
        unit: "t/t",
        verified_at: null,
        note: "\u03B3: \u0645\u0635\u0631\u0641 \u0622\u0646\u062F \u062E\u0627\u0644\u0635"
      },
      smelt_other_cny_t: {
        v: null,
        unit: "CNY/t",
        verified_at: null,
        note: "\u0633\u0627\u06CC\u0631 \u0647\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u06CC \u0646\u0642\u062F\u06CC \u0630\u0648\u0628 (\u06A9\u0627\u0631\u060C \u0646\u06AF\u0647\u062F\u0627\u0631\u06CC\u060C \u0641\u0644\u0648\u0631\u0627\u06CC\u062F\u2026)"
      },
      cn_power_cny_kwh: {
        v: null,
        unit: "CNY/kWh",
        verified_at: null,
        note: "\u062F\u0631 \u0635\u0648\u0631\u062A \u0646\u0628\u0648\u062F \u0633\u0631\u06CC CN_POWER"
      },
      refine_baux_t_per_t: {
        v: 2.75,
        unit: "t/t",
        verified_at: null,
        note: "\u03B4: \u0628\u0648\u06A9\u0633\u06CC\u062A \u0628\u0647 \u0627\u0632\u0627\u06CC \u0647\u0631 \u062A\u0646 \u0622\u0644\u0648\u0645\u06CC\u0646\u0627 (\u0628\u0627\u0632\u0647\u0654 \u06F2\u066B\u06F5\u2013\u06F3)"
      },
      refine_caustic_t_per_t: {
        v: null,
        unit: "t/t",
        verified_at: null,
        note: "\u0645\u0635\u0631\u0641 \u0633\u0648\u062F \u0633\u0648\u0632\u0622\u0648\u0631 (\u067E\u0627\u06CC\u0647\u0654 \u06F1\u06F0\u06F0\u066A)"
      },
      refine_energy_cny_t: {
        v: null,
        unit: "CNY/t",
        verified_at: null,
        note: "\u0627\u0646\u0631\u0698\u06CC \u067E\u0627\u0644\u0627\u06CC\u0634"
      },
      refine_other_cny_t: {
        v: null,
        unit: "CNY/t",
        verified_at: null
      },
      cn_smelter_cap_mt: {
        v: 45,
        unit: "Mt/y",
        verified_at: null,
        note: "\u0633\u0642\u0641 \u0638\u0631\u0641\u06CC\u062A \u0630\u0648\u0628 \u0686\u06CC\u0646 \u2014 [\u062F\u0627\u0646\u0634 \u0628\u06CC\u0631\u0648\u0646\u06CC \u2014 \u0646\u06CC\u0627\u0632 \u0628\u0647 \u062A\u0623\u06CC\u06CC\u062F]"
      }
    },
    trader: {
      sell_ref: "LME_CASH",
      sell_qp: "M+1_avg",
      buy_fob: {
        mode: "series",
        fixed_usd_t: null,
        formula: {
          ref: null,
          mult: null,
          add_usd_t: null
        }
      },
      buy_ref: "AO_FOB_CN",
      buy_ref_fallback: "SHFE_AO",
      buy_qp: "M_avg",
      tolling_fee_usd_t: null,
      logistics_usd_t_al: null,
      alumina_freight_usd_t: null,
      finance_rate: {
        mode: "floating",
        fixed_pct: null
      },
      finance_days: null,
      finance_spread_pct: null,
      hedge_cost_usd_t: null,
      volume_t: null
    },
    horizons: [
      {
        h: 5,
        label: "\u06F1 \u0647\u0641\u062A\u0647"
      },
      {
        h: 21,
        label: "\u06F1 \u0645\u0627\u0647"
      },
      {
        h: 63,
        label: "\u06F3 \u0645\u0627\u0647"
      },
      {
        h: 126,
        label: "\u06F6 \u0645\u0627\u0647"
      },
      {
        h: 252,
        label: "\u06F1\u06F2 \u0645\u0627\u0647"
      }
    ],
    forecast_targets: [
      "LME_CASH",
      "LME_3M",
      "SHFE_AL",
      "SHFE_AO",
      "USDCNY",
      "X_C3"
    ],
    fundamental_drivers: {
      LME_CASH: "LME_STOCK",
      LME_3M: "LME_STOCK",
      SHFE_AO: "AO_WARRANT",
      SHFE_AL: "SHFE_STOCK"
    },
    monte_carlo: {
      paths: 4e3,
      seed: 20261214
    },
    ensemble_prior: {
      curve: 0.3,
      stat: 0.5,
      fundamental: 0.2
    },
    confidence_weights: {
      quality: 0.35,
      agreement: 0.2,
      regime: 0.2,
      skill: 0.25
    },
    confidence_cuts: {
      high: 0.7,
      medium: 0.45
    },
    backtest: {
      min_train: 120,
      step: 5,
      horizons: [
        5,
        21,
        63
      ],
      max_origins: 80
    },
    scenario_sigma_bands: {
      inner: 1,
      outer: 2
    },
    attribution_factors: {
      LME_3M: [
        "DXY",
        "BRENT",
        "SHFE_AL",
        "EQ_AA"
      ],
      SHFE_AO: [
        "SHFE_AL",
        "AO_WARRANT",
        "USDCNY"
      ],
      X_C3: [
        "LME_STOCK",
        "LME_3M"
      ]
    },
    alerts: {
      enabled: true,
      cooldown_minutes: 120
    },
    worker: {
      monte_carlo_paths: 1500,
      backtest_max_origins: 30,
      forecast_targets: [
        "LME_CASH",
        "LME_3M",
        "SHFE_AO"
      ]
    },
    causal_prior: [
      {
        from: "GUINEA_SHIP",
        to: "BAUX_CIF",
        sign: "-",
        lag_days: 10,
        mechanism: "\u0627\u0641\u062A \u062D\u0645\u0644 \u06AF\u06CC\u0646\u0647 \u2192 \u062A\u0646\u06AF\u06CC \u0628\u0648\u06A9\u0633\u06CC\u062A \u062F\u0631\u06CC\u0627\u06CC\u06CC"
      },
      {
        from: "BAUX_CIF",
        to: "SMM_AO",
        sign: "+",
        lag_days: 10,
        mechanism: "\u0647\u0632\u06CC\u0646\u0647\u0654 \u0628\u0648\u06A9\u0633\u06CC\u062A \u2192 \u0647\u0632\u06CC\u0646\u0647\u0654 \u067E\u0627\u0644\u0627\u06CC\u0634 \u2192 \u0642\u06CC\u0645\u062A \u0622\u0644\u0648\u0645\u06CC\u0646\u0627"
      },
      {
        from: "SHFE_AO",
        to: "SHFE_AL",
        sign: "+",
        lag_days: 5,
        mechanism: "\u0622\u0644\u0648\u0645\u06CC\u0646\u0627 \u2248 \u06CC\u06A9\u200C\u0633\u0648\u0645 \u0647\u0632\u06CC\u0646\u0647\u0654 \u0630\u0648\u0628 \u2192 \u062D\u0627\u0634\u06CC\u0647\u0654 \u0630\u0648\u0628 \u2192 \u0639\u0631\u0636\u0647"
      },
      {
        from: "SHFE_AL",
        to: "LME_3M",
        sign: "+",
        lag_days: 1,
        mechanism: "\u062C\u0644\u0633\u0647\u0654 \u0622\u0633\u06CC\u0627 \u067E\u06CC\u0634 \u0627\u0632 \u0644\u0646\u062F\u0646 \u0628\u0633\u062A\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F"
      },
      {
        from: "DXY",
        to: "LME_3M",
        sign: "-",
        lag_days: 1,
        mechanism: "\u062F\u0644\u0627\u0631 \u0642\u0648\u06CC \u2192 \u06A9\u0627\u0644\u0627\u0647\u0627\u06CC \u062F\u0644\u0627\u0631\u06CC \u0627\u0631\u0632\u0627\u0646\u200C\u062A\u0631 \u0628\u0631\u0627\u06CC \u062E\u0631\u06CC\u062F\u0627\u0631 \u063A\u06CC\u0631\u0622\u0645\u0631\u06CC\u06A9\u0627\u06CC\u06CC"
      },
      {
        from: "USDCNY",
        to: "X_SHFE_LME",
        sign: "?",
        lag_days: 1,
        mechanism: "\u06CC\u0648\u0627\u0646 \u0636\u0639\u06CC\u0641 \u2192 SHFE/LME \u0648 \u067E\u0646\u062C\u0631\u0647\u0654 \u0622\u0631\u0628\u06CC\u062A\u0631\u0627\u0698"
      },
      {
        from: "USDCNY",
        to: "X_IMP_ARB_UB",
        sign: "-",
        lag_days: 1,
        mechanism: "\u06CC\u0648\u0627\u0646 \u0636\u0639\u06CC\u0641 \u2192 \u0648\u0627\u0631\u062F\u0627\u062A \u06AF\u0631\u0627\u0646\u200C\u062A\u0631"
      },
      {
        from: "BRENT",
        to: "LME_3M",
        sign: "+",
        lag_days: 2,
        mechanism: "\u0627\u0646\u0631\u0698\u06CC \u2192 \u0647\u0632\u06CC\u0646\u0647\u0654 \u0630\u0648\u0628\u200C\u06AF\u0631\u0627\u0646 \u063A\u06CC\u0631\u0686\u06CC\u0646\u06CC \u2192 \u06A9\u0641 \u0642\u06CC\u0645\u062A"
      },
      {
        from: "EUA",
        to: "LME_3M",
        sign: "+",
        lag_days: 2,
        mechanism: "\u06A9\u0631\u0628\u0646 \u0627\u0631\u0648\u067E\u0627 \u2192 \u0647\u0632\u06CC\u0646\u0647\u0654 \u0630\u0648\u0628 \u0627\u0631\u0648\u067E\u0627"
      },
      {
        from: "LME_STOCK",
        to: "X_C3",
        sign: "-",
        lag_days: 3,
        mechanism: "\u0627\u0641\u062A \u0645\u0648\u062C\u0648\u062F\u06CC \u2192 \u062A\u0646\u06AF\u06CC \u0646\u0632\u062F\u06CC\u06A9 \u2192 \u0628\u06A9\u200C\u0648\u0627\u0631\u0650\u06CC\u0634\u0646"
      },
      {
        from: "X_CWR",
        to: "X_C3",
        sign: "+",
        lag_days: 3,
        mechanism: "\u0627\u0628\u0637\u0627\u0644 \u0648\u0627\u0631\u0627\u0646\u062A \u2192 \u062E\u0631\u0648\u062C \u0628\u0627\u0631 \u2192 \u062A\u0646\u06AF\u06CC Cash"
      },
      {
        from: "AO_WARRANT",
        to: "X_AO_BASIS",
        sign: "-",
        lag_days: 3,
        mechanism: "\u0627\u0641\u062A \u0648\u0627\u0631\u0627\u0646\u062A \u0622\u0644\u0648\u0645\u06CC\u0646\u0627 \u2192 \u062A\u0646\u06AF\u06CC \u0641\u06CC\u0632\u06CC\u06A9\u06CC \u2192 \u0645\u0628\u0646\u0627\u06CC \u0645\u062B\u0628\u062A"
      },
      {
        from: "AO_WARRANT",
        to: "SHFE_AO",
        sign: "-",
        lag_days: 3,
        mechanism: "\u0645\u0648\u062C\u0648\u062F\u06CC \u0642\u0627\u0628\u0644\u200C\u062A\u062D\u0648\u06CC\u0644 \u06A9\u0645\u062A\u0631 \u2192 \u0641\u0634\u0627\u0631 \u0635\u0639\u0648\u062F\u06CC \u0628\u0631 \u0622\u062A\u06CC"
      },
      {
        from: "LME_3M",
        to: "EQ_AA",
        sign: "+",
        lag_days: 1,
        mechanism: "\u0642\u06CC\u0645\u062A \u0641\u0644\u0632 \u2192 \u062F\u0631\u0622\u0645\u062F \u062A\u0648\u0644\u06CC\u062F\u06A9\u0646\u0646\u062F\u0647"
      },
      {
        from: "EQ_AA",
        to: "LME_3M",
        sign: "+",
        lag_days: 2,
        mechanism: "\u0622\u0632\u0645\u0648\u0646 \u067E\u06CC\u0634\u200C\u0646\u06AF\u0631\u06CC \u0633\u0647\u0627\u0645 \u0646\u0633\u0628\u062A \u0628\u0647 \u06A9\u0627\u0644\u0627"
      },
      {
        from: "EQ_CHALCO",
        to: "SHFE_AO",
        sign: "+",
        lag_days: 2,
        mechanism: "\u0633\u0647\u0627\u0645 Chalco \u067E\u06CC\u0634\u200C\u0646\u06AF\u0631 \u0622\u0644\u0648\u0645\u06CC\u0646\u0627\u061F"
      },
      {
        from: "EQ_HONGQ",
        to: "SHFE_AL",
        sign: "+",
        lag_days: 2,
        mechanism: "\u0633\u0647\u0627\u0645 Hongqiao \u067E\u06CC\u0634\u200C\u0646\u06AF\u0631 \u062D\u0627\u0634\u06CC\u0647\u0654 \u0630\u0648\u0628\u061F"
      },
      {
        from: "LME_CASH",
        to: "X_C3",
        sign: "+",
        kind: "identity",
        mechanism: "\u062A\u0639\u0631\u06CC\u0641\u06CC"
      }
    ],
    news_taxonomy: [
      {
        id: "lme_structure",
        label: "\u0633\u0627\u062E\u062A\u0627\u0631 \u0628\u0627\u0632\u0627\u0631 LME/\u0627\u0633\u06A9\u0648\u0626\u06CC\u0632",
        re: "squeez|backwardation|intervention|lending|warrant|LME stock|inventor|warehouse|spread cap|\u0628\u06A9\u200C\u0648\u0627\u0631\u062F\u06CC\u0634\u0646|\u0627\u0646\u0628\u0627\u0631",
        nodes: [
          "X_C3",
          "LME_CASH",
          "LME_STOCK",
          "X_CWR"
        ]
      },
      {
        id: "bauxite",
        label: "\u0639\u0631\u0636\u0647\u0654 \u0628\u0648\u06A9\u0633\u06CC\u062A/\u06AF\u06CC\u0646\u0647",
        re: "bauxite|guinea|\u0628\u0648\u06A9\u0633\u06CC\u062A|\u06AF\u06CC\u0646\u0647",
        nodes: [
          "BAUX_CIF",
          "GUINEA_SHIP",
          "SHFE_AO"
        ]
      },
      {
        id: "cn_policy",
        label: "\u0633\u06CC\u0627\u0633\u062A \u0686\u06CC\u0646",
        re: "capacity cap|ceiling|energy (curb|control)|safety inspection|NDRC|MIIT|China (policy|government)|export (tax|rebate)|\u0633\u0642\u0641 \u0638\u0631\u0641\u06CC\u062A",
        nodes: [
          "SHFE_AL",
          "SHFE_AO",
          "X_IMP_ARB_UB"
        ]
      },
      {
        id: "capacity",
        label: "\u0638\u0631\u0641\u06CC\u062A \u062C\u062F\u06CC\u062F/\u062A\u0639\u0637\u06CC\u0644\u06CC \u067E\u0627\u0644\u0627\u06CC\u0634 \u0648 \u0630\u0648\u0628",
        re: "refinery|smelter|restart|curtail|shut|new (line|capacity)|commission|Tsingshan|Huafon|Indonesia|brand",
        nodes: [
          "SHFE_AO",
          "SHFE_AL",
          "LME_3M"
        ]
      },
      {
        id: "sanctions",
        label: "\u062A\u062D\u0631\u06CC\u0645 \u0648 \u062A\u0639\u0631\u0641\u0647",
        re: "sanction|tariff|232|CBAM|Rusal|Russian metal|duty|\u062A\u062D\u0631\u06CC\u0645|\u062A\u0639\u0631\u0641\u0647",
        nodes: [
          "LME_3M",
          "MWP",
          "ROT_DUP",
          "EQ_RUSAL"
        ]
      },
      {
        id: "macro",
        label: "\u062A\u0642\u0627\u0636\u0627 \u0648 \u06A9\u0644\u0627\u0646",
        re: "\\bFed\\b|rate (hike|cut)|dollar|demand|PMI|GDP|stimulus|inflation|hawkish|dovish",
        nodes: [
          "DXY",
          "LME_3M",
          "UST10"
        ]
      },
      {
        id: "logistics",
        label: "\u0644\u062C\u0633\u062A\u06CC\u06A9 \u0648 \u062D\u0645\u0644",
        re: "freight|shipping|vessel|Baltic|\\bports?\\b|Red Sea|Hormuz|\u06A9\u0631\u0627\u06CC\u0647|\u062D\u0645\u0644",
        nodes: [
          "BDI",
          "AUS_FRT"
        ]
      },
      {
        id: "alumina",
        label: "\u0628\u0627\u0632\u0627\u0631 \u0622\u0644\u0648\u0645\u06CC\u0646\u0627",
        re: "alumina|\u0622\u0644\u0648\u0645\u06CC\u0646\u0627",
        nodes: [
          "SHFE_AO",
          "AO_WARRANT",
          "WA_FOB"
        ]
      },
      {
        id: "premiums",
        label: "\u067E\u0631\u06CC\u0645\u06CC\u0648\u0645\u200C\u0647\u0627\u06CC \u0641\u06CC\u0632\u06CC\u06A9\u06CC",
        re: "premium|Midwest|Rotterdam|MJP|Japan",
        nodes: [
          "MWP",
          "ROT_DP",
          "MJP"
        ]
      }
    ]
  }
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
  SINA: 3,
  NYFED: 4,
  FRED: 4,
  YAHOO: 5,
  HTTP: 5,
  EXCHANGERATE_API: 5,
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
  /** optional persistence hook (src/storage/sqlite.ts); called for every daily value written */
  onDaily;
  tick(q2) {
    this.ticks.push({
      id: q2.id,
      src: q2.src,
      ts: q2.ts_epoch,
      v: q2.v,
      bid: q2.bid,
      ask: q2.ask,
      flags: q2.flags
    });
    if (this.ticks.length > 5e4) {
      this.ticks.splice(0, this.ticks.length - 5e4);
    }
    this.daily(q2.id, dayKey(q2.ts_epoch), q2.src, q2.v);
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
    if (this.onDaily) this.onDaily(iid, date, src, v);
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
    const q2 = cfg2.quality || {};
    this.maxFuture = Number(q2.max_future_seconds ?? 600);
    this.defaultJump = Number(q2.default_jump_pct ?? 8);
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
  async publish(q2) {
    const iid = typeof q2.id === "string" ? q2.id : String(q2.id ?? "");
    if (!iid || !(iid in this.instruments)) {
      this.note("warn", "unknown instrument id", String(q2.id ?? ""));
      return { ok: false, reason: "unknown-id" };
    }
    const v = typeof q2.v === "number" ? q2.v : typeof q2.v === "string" && q2.v.trim() !== "" ? Number(q2.v) : NaN;
    if (!Number.isFinite(v)) {
      return { ok: false, reason: "nan" };
    }
    const t = toEpoch(q2.ts);
    if (t === null) {
      return { ok: false, reason: "bad-ts" };
    }
    if (t > utcnow() + this.maxFuture) {
      this.note("err", "future timestamp rejected", iid);
      return { ok: false, reason: "future" };
    }
    const src = q2.src || "GATEWAY";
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
    if (prev && !q2.force && srcBase(src) !== "SIM") {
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
      flags: Array.isArray(q2.flags) ? [...q2.flags] : []
    };
    if (q2.bid !== void 0 && q2.bid !== null) item.bid = q2.bid;
    if (q2.ask !== void 0 && q2.ask !== null) item.ask = q2.ask;
    if (q2.high !== void 0 && q2.high !== null) item.high = q2.high;
    if (q2.low !== void 0 && q2.low !== null) item.low = q2.low;
    if (q2.open !== void 0 && q2.open !== null) item.open = q2.open;
    if (q2.prev !== void 0 && q2.prev !== null) item.prev = q2.prev;
    if (q2.cad !== void 0 && q2.cad !== null) item.cad = q2.cad;
    if (q2.note !== void 0 && q2.note !== null) item.note = q2.note;
    if (q2.delayed) item.delayed = true;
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
        const batch = Array.from(this.outQ.values()).map((q2) => {
          const { ts_epoch: _omit, ...rest } = q2;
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
      for (const q2 of per.values()) {
        const { ts_epoch: _omit, ...rest } = q2;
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
      for (const [s, q2] of per.entries()) {
        const { ts_epoch: _omit, ...rest } = q2;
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
  async emit(q2) {
    const res = await this.hub.publish({ ...q2, src: q2.src ?? this.src });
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
function xmlTag(block, tag2) {
  const re = new RegExp(`<${tag2}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag2}>`, "i");
  const m = re.exec(block);
  return m ? decodeHtml(m[1]).replace(/<[^>]+>/g, "").trim() : "";
}
var RSS_HEADERS = {
  "User-Agent": UA["User-Agent"],
  Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml, */*"
};
async function fetchRssFeed(feed, include) {
  let lastErr = new Error("feed fetch failed");
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      if (attempt > 0) await sleep(1e3 * 2 ** (attempt - 1));
      const r = await fetch(feed.url, { headers: RSS_HEADERS, signal: AbortSignal.timeout(2e4) });
      if (!r.ok) {
        const e = new Error(`HTTP ${r.status}`);
        if (r.status >= 400 && r.status < 500 && r.status !== 429) e.noRetry = true;
        throw e;
      }
      let items = RssAdapter.parse(await r.text(), feed.name || "rss");
      if (include.length > 0) {
        items = items.filter(
          (n) => include.some((k) => `${n.title || ""} ${n.summary || ""}`.toLowerCase().includes(k))
        );
      }
      return items;
    } catch (e) {
      lastErr = e;
      if (e.noRetry) break;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}
var RssAdapter = class extends Adapter {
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
      const failed = [];
      for (const f of feeds) {
        try {
          const items = await fetchRssFeed(f, include);
          await this.hub.publishNews(items);
          total += items.length;
        } catch (e) {
          const label = f.name || f.url;
          failed.push(label);
          this.hub.note("warn", `rss ${label}: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
      this.count += total;
      const okFeeds = feeds.length - failed.length;
      if (feeds.length > 0 && okFeeds === 0) {
        this.err(`all ${feeds.length} feeds failed: ${failed.join(", ")}`);
      } else {
        this.ok(
          `${okFeeds}/${feeds.length} feeds \xB7 ${total} items scanned` + (failed.length ? ` \xB7 retry failed in 60s: ${failed.join(", ")}` : "")
        );
      }
      await sleep((failed.length ? Math.min(every, 60) : every) * 1e3);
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
          const q2 = data[sym];
          if (!q2 || typeof q2.price !== "number" || !Number.isFinite(q2.price)) continue;
          const prev = typeof q2.change24h === "number" && Number.isFinite(q2.change24h) ? Number((q2.price - q2.change24h).toFixed(4)) : void 0;
          const quoteTs = q2.timestamp || j.timestamp || (/* @__PURE__ */ new Date()).toISOString();
          const tsMs = Date.parse(quoteTs) || Date.now();
          if (sym === "ALI" || iid === "LME_3M") {
            const priceVal = Number(q2.price.toFixed(4));
            const bidVal = typeof q2.bid === "number" ? Number(q2.bid.toFixed(4)) : void 0;
            const askVal = typeof q2.ask === "number" ? Number(q2.ask.toFixed(4)) : void 0;
            this.latestQuote = {
              symbol: q2.symbol || sym,
              price: priceVal,
              change24h: typeof q2.change24h === "number" ? Number(q2.change24h.toFixed(4)) : void 0,
              changePercent24h: typeof q2.changePercent24h === "number" ? Number(q2.changePercent24h.toFixed(4)) : void 0,
              high24h: typeof q2.high24h === "number" ? Number(q2.high24h.toFixed(4)) : void 0,
              low24h: typeof q2.low24h === "number" ? Number(q2.low24h.toFixed(4)) : void 0,
              open24h: typeof q2.open24h === "number" ? Number(q2.open24h.toFixed(4)) : prev,
              bid: bidVal,
              ask: askVal,
              exchange: q2.exchange || "LME",
              currency: q2.currency || "USD",
              unit: q2.unit || "mt",
              stale: Boolean(q2.stale),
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
            v: Number(q2.price.toFixed(4)),
            ts: quoteTs,
            bid: typeof q2.bid === "number" ? Number(q2.bid.toFixed(4)) : void 0,
            ask: typeof q2.ask === "number" ? Number(q2.ask.toFixed(4)) : void 0,
            high: typeof q2.high24h === "number" ? Number(q2.high24h.toFixed(4)) : void 0,
            low: typeof q2.low24h === "number" ? Number(q2.low24h.toFixed(4)) : void 0,
            open: typeof q2.open24h === "number" ? Number(q2.open24h.toFixed(4)) : prev,
            prev,
            cad: "rt",
            note: `MetalCharts (${sym} \xB7 ${q2.exchange || "LME"} ${q2.unit || "mt"})`
          });
          if (res.ok) {
            n++;
            lastSummary = `${sym}\u2192${iid} ${q2.price.toFixed(2)}`;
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
  rssFeeds = [];
  rssInclude = [];
  constructor(hub, cfg2 = {}) {
    super(hub, cfg2);
    if (Array.isArray(cfg2.feeds)) this.rssFeeds = cfg2.feeds;
    if (Array.isArray(cfg2.include_keywords)) this.rssInclude = cfg2.include_keywords.map((k) => k.toLowerCase());
  }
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
      queries.map(async (q2) => {
        const u = new URL("https://query1.finance.yahoo.com/v1/finance/search");
        u.searchParams.set("q", q2);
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
        const [yfItems, rssResults] = await Promise.all([
          this.fetchYahooFinanceNews().catch(() => []),
          Promise.allSettled(this.rssFeeds.map((f) => fetchRssFeed(f, this.rssInclude)))
        ]);
        if (yfItems.length > 0) {
          collected.push(...yfItems);
          providers.push("Yahoo Finance News");
        }
        let rssCount = 0;
        rssResults.forEach((res, i) => {
          if (res.status === "fulfilled") {
            for (const n of res.value) {
              collected.push({ title: n.title || "", url: n.url || "", src: n.src || "RSS", ts: typeof n.t === "string" || typeof n.t === "number" ? n.t : (/* @__PURE__ */ new Date()).toISOString(), summary: n.summary || "" });
            }
            rssCount += res.value.length;
          } else {
            const label = this.rssFeeds[i]?.name || this.rssFeeds[i]?.url || "rss";
            this.hub.note("warn", `rss ${label}: ${res.reason instanceof Error ? res.reason.message : String(res.reason)}`);
          }
        });
        if (rssCount > 0) providers.push("Google News / Mining.com RSS");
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
        providers: this.activeProviders.length ? [...this.activeProviders] : ["RSS"],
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
  if (!newsRef) {
    newsRef = new FinancialNewsAdapter(getHub(), {
      ...cfg.adapters?.financialnews || { enabled: true },
      enabled: cfg.adapters?.financialnews?.enabled ?? true,
      feeds: cfg.adapters?.rss?.feeds || [],
      include_keywords: cfg.adapters?.rss?.include_keywords || []
    });
  }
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
  let q2 = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (q2 && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else q2 = !q2;
    } else if (ch === "," && !q2) {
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
  const q2 = j.FormattedQuoteResult?.FormattedQuote?.[0];
  const n = (s) => {
    if (!s) return void 0;
    const v = Number(s.replace(/,/g, ""));
    return Number.isFinite(v) ? v : void 0;
  };
  const last = n(q2?.last);
  if (last === void 0) throw new Error("missing .BADI last");
  const ts = q2?.last_time && /^\d{4}-\d{2}-\d{2}/.test(q2.last_time) ? q2.last_time.slice(0, 10) : utcnow();
  await hub.publish({
    id: "BDI",
    v: last,
    ts,
    open: n(q2?.open),
    high: n(q2?.high),
    low: n(q2?.low),
    prev: n(q2?.previous_day_closing),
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
  const failed = [];
  while (feeds.length && tried < Math.min(feeds.length, RSS_BATCH + 3) && okFeeds < RSS_BATCH) {
    const f = feeds[(start + tried) % feeds.length];
    tried++;
    try {
      const items = await fetchRssFeed(f, include);
      if (items.length > 0) {
        await hub.publishNews(items);
        total += items.length;
        okFeeds++;
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      failed.push(`${f.name || f.url} (${msg})`);
      if (msg.includes("subrequest budget exhausted")) {
        tried -= 1;
        break;
      }
    }
  }
  if (feeds.length) s.cursor = (start + tried) % feeds.length;
  mark(
    "rss",
    okFeeds > 0 ? "ok" : "err",
    `${okFeeds}/${tried} feeds ok \xB7 ${total} items` + (failed.length ? ` \xB7 failed: ${failed.join("; ")}` : ""),
    total
  );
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
  // News comes before the bulk quote feeds: its sentiment needs the RSS feeds on a cold start.
  { name: "financialnews", ttl: 10 * 6e4, pull: pullNews },
  { name: "yahoo", ttl: 3 * 6e4, pull: pullYahoo },
  { name: "rss", ttl: 10 * 6e4, pull: pullRss },
  { name: "exchangerate", ttl: 10 * 6e4, pull: pullExchangeRate },
  { name: "metalcharts", ttl: 6 * 6e4, pull: pullMetalCharts }
];
var CACHE_URL = "https://alx.internal/state-v1";
var BUDGET = 18;
var POST_REFRESH_ALLOWANCE = 10;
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
  // 4 Yahoo queries + 5 Google News / Mining.com feeds (financialnews fetches RSS itself).
  financialnews: 9,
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
    for (const q2 of Object.values(per)) quotes.push(q2);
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
  for (const q2 of doc.quotes || []) {
    await hub.publish({ ...q2, force: true });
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
  try {
    await Promise.allSettled(picked.map((s) => guarded(s.name, opts.force ? 0 : s.ttl, s.pull)));
    try {
      await writeState(env, serializeState());
    } catch {
    }
  } finally {
    fetchBudget = POST_REFRESH_ALLOWANCE;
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
    for (const q2 of Object.values(per)) out.push(q2);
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
      const tag2 = `${negated ? "\xAC" : ""}${entry.term}`;
      if (!matched.includes(tag2) && matched.length < 6) {
        matched.push(tag2);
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
  const confidence2 = Number(Math.min(1, absWeight / 4.2).toFixed(2));
  return { score, index, label, confidence: confidence2, matchedTerms: matched };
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

// src/analysis/config.ts
var Params = class {
  constructor(cfg2) {
    this.cfg = cfg2;
  }
  cfg;
  get(key) {
    const p = this.cfg.params?.[key];
    if (!p) return { key, v: null, unit: "", verified_at: null, note: "not defined in config.yaml \u2192 analysis.params" };
    return {
      key,
      v: typeof p.v === "number" && Number.isFinite(p.v) ? p.v : null,
      unit: p.unit || "",
      verified_at: p.verified_at ?? null,
      note: p.note,
      src: p.src
    };
  }
  /** list of params that are used but unverified (verified_at null) */
  unverified(keys) {
    return keys.map((k) => this.get(k)).filter((p) => !p.verified_at);
  }
  all() {
    return Object.keys(this.cfg.params || {}).map((k) => this.get(k));
  }
};
function requireAnalysisConfig(raw) {
  if (!raw || typeof raw !== "object") return null;
  const c = raw;
  if (!c.windows || !c.quality_weights || !c.horizons) return null;
  return c;
}

// src/analysis/quality.ts
var DAY_MS = 864e5;
var SRC_PRIORITY2 = {
  BBG: 1,
  GATEWAY: 2,
  WESTMETALL: 3,
  METALCHARTS: 3,
  SHFE: 3,
  SINA: 3,
  ECB: 4,
  TREASURY: 4,
  NYFED: 4,
  FRED: 4,
  TGJU: 4,
  CNBC: 4,
  NAVASAN: 4,
  CSV: 4,
  YAHOO: 5,
  HTTP: 5,
  EXCHANGERATE_API: 5,
  MANUAL: 6,
  STORED: 7,
  SIM: 8,
  SNAPSHOT: 9
};
var srcBase2 = (s) => String(s || "").split(":")[0].toUpperCase();
var prio = (s) => SRC_PRIORITY2[srcBase2(s)] ?? 7;
var LB_PER_T = 2204.62262;
var uscLbToUsdT = (x) => x * LB_PER_T / 100;
function classify(q2, meta, nowMs, cfg2, marketOpen) {
  const s = srcBase2(q2.src);
  if (s === "SIM") return "SIM";
  if (s === "SNAPSHOT") return "SNAP";
  const tsMs = Date.parse(q2.ts);
  if (!Number.isFinite(tsMs)) return "NA";
  const cad = q2.cad || meta?.freq || "d";
  const freshDays = cfg2.freshness_days[cad] ?? cfg2.freshness_days[meta?.freq || "d"] ?? 4;
  const age = nowMs - tsMs;
  if (age > freshDays * DAY_MS) {
    if (cad === "rt" && marketOpen !== true && age <= 4 * DAY_MS) return "LAST";
    return "STALE";
  }
  if (q2.delayed || (q2.flags || []).includes("DLY")) return "DLY";
  if (s === "MANUAL") return "MAN";
  return cad === "rt" ? "LIVE" : "EOD";
}
function weightOf(f, cfg2, div = false) {
  const w = cfg2.quality_weights[f] ?? 0;
  return div ? w * (cfg2.quality_weights.DIV_FACTOR ?? 0.7) : w;
}
function bestQuote(id, quotes, meta, nowMs, cfg2) {
  const usable = quotes.filter((q2) => srcBase2(q2.src) !== "SIM" && Number.isFinite(q2.v));
  if (!usable.length) return null;
  const graded = usable.map((q2) => ({ q: q2, f: classify(q2, meta, nowMs, cfg2) }));
  const fresh = graded.filter((g) => ["LIVE", "EOD", "DLY", "MAN", "LAST"].includes(g.f));
  const pool = fresh.length ? fresh : graded;
  pool.sort(
    (a, b) => fresh.length ? prio(a.q.src) - prio(b.q.src) || Date.parse(b.q.ts) - Date.parse(a.q.ts) : Date.parse(b.q.ts) - Date.parse(a.q.ts) || prio(a.q.src) - prio(b.q.src)
  );
  const best = pool[0];
  const tol = meta?.freq === "rt" ? cfg2.div_tolerance_pct.rt : cfg2.div_tolerance_pct.d;
  const bt = Date.parse(best.q.ts);
  const div = graded.filter((g) => g !== best && srcBase2(g.q.src) !== "SNAPSHOT" && Math.abs(Date.parse(g.q.ts) - bt) <= DAY_MS).filter((g) => Math.abs(g.q.v - best.q.v) / Math.max(1e-9, Math.abs(best.q.v)) * 100 > tol).map((g) => ({ src: g.q.src, v: g.q.v, ts: g.q.ts }));
  return {
    id,
    v: best.q.v,
    unit: String(meta?.unit || ""),
    ts: best.q.ts,
    src: best.q.src,
    fresh: best.f,
    w: weightOf(best.f, cfg2, div.length > 0),
    label: best.f === "SNAP" ? "external" : "fact",
    div: div.length ? div : void 0,
    note: best.q.note
  };
}
function worstFreshness(fs) {
  const order = ["NA", "SIM", "MIS", "SNAP", "STALE", "LAST", "DLY", "MAN", "EOD", "LIVE"];
  return fs.reduce((w, f) => order.indexOf(f) < order.indexOf(w) ? f : w, "LIVE");
}
function ymd(d) {
  return d.toISOString().slice(0, 10);
}
function nextWeekday(dateStr) {
  const d = /* @__PURE__ */ new Date(`${dateStr}T00:00:00Z`);
  do
    d.setUTCDate(d.getUTCDate() + 1);
  while (d.getUTCDay() === 0 || d.getUTCDay() === 6);
  return ymd(d);
}
function tradeDate(exchange, tsIso) {
  const ms = Date.parse(tsIso);
  if (!Number.isFinite(ms)) return tsIso.slice(0, 10);
  if (exchange === "SHFE") {
    const cst = new Date(ms + 8 * 36e5);
    const h = cst.getUTCHours();
    const day = ymd(cst);
    if (h >= 21) return nextWeekday(day);
    const dow = cst.getUTCDay();
    if (h < 3 && (dow === 6 || dow === 0)) return nextWeekday(day);
    if (dow === 6 || dow === 0) return nextWeekday(day);
    return day;
  }
  return new Date(ms).toISOString().slice(0, 10);
}
var exchangeOf = (id) => id.startsWith("SHFE_") || id === "AO_WARRANT" ? "SHFE" : id.startsWith("LME_") ? "LME" : "OTHER";
function asOf(series, d, maxLagDays) {
  let lo = 0;
  let hi = series.length - 1;
  let ans = -1;
  while (lo <= hi) {
    const mid = lo + hi >> 1;
    if (series[mid].date <= d) {
      ans = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  if (ans < 0) return null;
  const p = series[ans];
  const lag = (Date.parse(`${d}T00:00:00Z`) - Date.parse(`${p.date}T00:00:00Z`)) / DAY_MS;
  return lag <= maxLagDays ? p : null;
}
function alignOn(anchor, others) {
  const out = [];
  for (const p of anchor) {
    const vals = [p.v];
    let ok = true;
    for (const o of others) {
      const q2 = o.tol === 0 ? exact(o.s, p.date) : asOf(o.s, p.date, o.tol);
      if (!q2) {
        ok = false;
        break;
      }
      vals.push(q2.v);
    }
    if (ok) out.push({ date: p.date, vals });
  }
  return out;
}
function exact(s, d) {
  const p = asOf(s, d, 0);
  return p && p.date === d ? p : null;
}
function pointInTime(series, asOfDate, pubLagDays = 0) {
  const cut = /* @__PURE__ */ new Date(`${asOfDate}T00:00:00Z`);
  cut.setUTCDate(cut.getUTCDate() - pubLagDays);
  const c = ymd(cut);
  return series.filter((p) => p.date <= c);
}

// src/analysis/data-access.ts
var DataAccess = class {
  constructor(ds, cfg2, asOfDate = null) {
    this.ds = ds;
    this.cfg = cfg2;
    this.asOfDate = asOfDate;
  }
  ds;
  cfg;
  asOfDate;
  histCache = /* @__PURE__ */ new Map();
  nowMs() {
    if (this.asOfDate) return Date.parse(`${this.asOfDate}T23:59:00Z`);
    if (this.cfg.now_override) return Date.parse(this.cfg.now_override);
    return this.ds.now();
  }
  meta(id) {
    return this.ds.instruments()[id];
  }
  /** Daily history keyed by trading date; SIM never enters; PIT-filtered in backtests. */
  hist(id, days = 1200) {
    const key = `${id}|${days}`;
    const c = this.histCache.get(key);
    if (c) return c;
    let s = this.ds.history(id, days).filter((p) => Number.isFinite(p.v) && !String(p.src).toUpperCase().startsWith("SIM")).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
    if (this.asOfDate) s = pointInTime(s, this.asOfDate, this.cfg.publication_lag_days?.[id] ?? 0);
    this.histCache.set(key, s);
    return s;
  }
  /** Latest graded value. In backtest mode the last PIT history point is used. */
  val(id) {
    const meta = this.meta(id);
    if (this.asOfDate) {
      const h = this.hist(id);
      const p = h[h.length - 1];
      if (!p) return null;
      return { id, v: p.v, unit: String(meta?.unit || ""), ts: `${p.date}T16:00:00Z`, src: p.src, fresh: "EOD", w: this.cfg.quality_weights.EOD ?? 1, label: "fact" };
    }
    const t = bestQuote(id, this.ds.latest(id), meta, this.nowMs(), this.cfg);
    if (!t) {
      const h = this.hist(id);
      const p = h[h.length - 1];
      if (!p) return null;
      const q2 = { id, v: p.v, ts: `${p.date}T16:00:00Z`, src: p.src, cad: "d" };
      return bestQuote(id, [q2], meta, this.nowMs(), this.cfg);
    }
    return t;
  }
  tradeDateOf(t) {
    return tradeDate(exchangeOf(t.id), t.ts);
  }
};

// src/analysis/stats.ts
var isNum = (x) => typeof x === "number" && Number.isFinite(x);
function mean(a) {
  return a.length ? a.reduce((s, v) => s + v, 0) / a.length : NaN;
}
function std(a, ddof = 1) {
  if (a.length <= ddof) return NaN;
  const m = mean(a);
  return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - ddof));
}
function logReturns(a) {
  const out = [];
  for (let i = 1; i < a.length; i++) out.push(a[i] > 0 && a[i - 1] > 0 ? Math.log(a[i] / a[i - 1]) : NaN);
  return out;
}
function diffs(a) {
  const out = [];
  for (let i = 1; i < a.length; i++) out.push(a[i] - a[i - 1]);
  return out;
}
function zLast(a, n) {
  if (a.length < n || n < 3) return null;
  const w = a.slice(-n);
  const s = std(w);
  return s > 0 ? (w[w.length - 1] - mean(w)) / s : null;
}
function percentileRank(arr, x) {
  if (!arr.length) return null;
  let below = 0;
  let eq = 0;
  for (const v of arr) {
    if (v < x) below++;
    else if (v === x) eq++;
  }
  return (below + 0.5 * eq) / arr.length * 100;
}
function quantile(arr, p) {
  if (!arr.length) return NaN;
  const s = [...arr].sort((a, b) => a - b);
  const idx = (s.length - 1) * p;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  return s[lo] + (s[hi] - s[lo]) * (idx - lo);
}
function realizedVol(rets, n = 20, periods = 252) {
  const w = rets.slice(-n).filter(isNum);
  if (w.length < Math.min(n, 10)) return null;
  return std(w) * Math.sqrt(periods);
}
function pearson(x, y) {
  const n = Math.min(x.length, y.length);
  if (n < 5) return null;
  const mx = mean(x.slice(0, n));
  const my = mean(y.slice(0, n));
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    const dx = x[i] - mx;
    const dy = y[i] - my;
    sxy += dx * dy;
    sxx += dx * dx;
    syy += dy * dy;
  }
  const d = Math.sqrt(sxx * syy);
  return d > 0 ? sxy / d : null;
}
function solve(A, b) {
  const n = b.length;
  const M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-12) return null;
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = M[r][c] / M[c][c];
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  return M.map((r, i) => r[n] / r[i]);
}
function invert(A) {
  const n = A.length;
  const cols = [];
  for (let j = 0; j < n; j++) {
    const e = Array.from({ length: n }, (_, i) => i === j ? 1 : 0);
    const c = solve(A, e);
    if (!c) return null;
    cols.push(c);
  }
  return Array.from({ length: n }, (_, i) => cols.map((c) => c[i]));
}
function ols(X, y) {
  const n = y.length;
  if (!n || X.length !== n) return null;
  const Z = X.map((r) => [1, ...r]);
  const k = Z[0].length;
  if (n <= k) return null;
  const XtX = Array.from({ length: k }, () => new Array(k).fill(0));
  const Xty = new Array(k).fill(0);
  for (let i = 0; i < n; i++) {
    for (let a = 0; a < k; a++) {
      Xty[a] += Z[i][a] * y[i];
      for (let b = 0; b < k; b++) XtX[a][b] += Z[i][a] * Z[i][b];
    }
  }
  const beta = solve(XtX, Xty);
  if (!beta) return null;
  const resid = y.map((v, i) => v - Z[i].reduce((s, z, j) => s + z * beta[j], 0));
  const rss = resid.reduce((s, r) => s + r * r, 0);
  const my = mean(y);
  const tss = y.reduce((s, v) => s + (v - my) ** 2, 0);
  const s2 = rss / (n - k);
  const inv = invert(XtX);
  const se = inv ? inv.map((r, i) => Math.sqrt(Math.max(0, r[i] * s2))) : new Array(k).fill(NaN);
  return { beta, se, resid, r2: tss > 0 ? 1 - rss / tss : 0, n, k, rss };
}
function lgamma(x) {
  const g = 7;
  const c = [
    0.9999999999998099,
    676.5203681218851,
    -1259.1392167224028,
    771.3234287776531,
    -176.6150291621406,
    12.507343278686905,
    -0.13857109526572012,
    9984369578019572e-21,
    15056327351493116e-23
  ];
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x);
  x -= 1;
  let a = c[0];
  const t = x + g + 0.5;
  for (let i = 1; i < g + 2; i++) a += c[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}
function betacf(a, b, x) {
  const MAXIT = 200;
  const EPS = 3e-12;
  let qab = a + b;
  let qap = a + 1;
  let qam = a - 1;
  let c = 1;
  let d = 1 - qab * x / qap;
  if (Math.abs(d) < 1e-30) d = 1e-30;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= MAXIT; m++) {
    const m2 = 2 * m;
    let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < 1e-30) d = 1e-30;
    c = 1 + aa / c;
    if (Math.abs(c) < 1e-30) c = 1e-30;
    d = 1 / d;
    h *= d * c;
    aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < 1e-30) d = 1e-30;
    c = 1 + aa / c;
    if (Math.abs(c) < 1e-30) c = 1e-30;
    d = 1 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  void qab;
  void qap;
  void qam;
  return h;
}
function ibeta(x, a, b) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
}
function fSurvival(f, d12, d2) {
  if (!(f > 0)) return 1;
  return ibeta(d2 / (d2 + d12 * f), d2 / 2, d12 / 2);
}
function corrPValue(r, n) {
  if (n < 4 || Math.abs(r) >= 1) return Math.abs(r) >= 1 ? 0 : 1;
  const t2 = r * r * (n - 2) / (1 - r * r);
  return fSurvival(t2, 1, n - 2);
}
function normInv(p) {
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const pl = 0.02425;
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  if (p < pl) {
    const q4 = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q4 + c[1]) * q4 + c[2]) * q4 + c[3]) * q4 + c[4]) * q4 + c[5]) / ((((d[0] * q4 + d[1]) * q4 + d[2]) * q4 + d[3]) * q4 + 1);
  }
  if (p > 1 - pl) {
    const q4 = Math.sqrt(-2 * Math.log(1 - p));
    return -(((((c[0] * q4 + c[1]) * q4 + c[2]) * q4 + c[3]) * q4 + c[4]) * q4 + c[5]) / ((((d[0] * q4 + d[1]) * q4 + d[2]) * q4 + d[3]) * q4 + 1);
  }
  const q2 = p - 0.5;
  const r = q2 * q2;
  return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q2 / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}
function normCdf(x) {
  const t = 1 / (1 + 0.3275911 * Math.abs(x) / Math.SQRT2);
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(x * x) / 2);
  return x >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
}
function crossCorr(x, y, maxLag) {
  const out = [];
  for (let lag = 0; lag <= maxLag; lag++) {
    const xs = x.slice(0, x.length - lag);
    const ys = y.slice(lag);
    out.push({ lag, r: pearson(xs, ys), n: xs.length });
  }
  return out;
}
function granger(x, y, p) {
  const n = Math.min(x.length, y.length);
  if (n < 3 * p + 20) return null;
  const Xr = [];
  const Xu = [];
  const Y = [];
  for (let t = p; t < n; t++) {
    const ylags = Array.from({ length: p }, (_, i) => y[t - 1 - i]);
    const xlags = Array.from({ length: p }, (_, i) => x[t - 1 - i]);
    Xr.push(ylags);
    Xu.push([...ylags, ...xlags]);
    Y.push(y[t]);
  }
  const r = ols(Xr, Y);
  const u = ols(Xu, Y);
  if (!r || !u || u.rss <= 0) return null;
  const d2 = Y.length - (2 * p + 1);
  const F = (r.rss - u.rss) / p / (u.rss / d2);
  return { F, pValue: fSurvival(F, p, d2), n: Y.length };
}
function partialCorr(x, y, Z) {
  if (!Z.length) return pearson(x, y);
  const rx = ols(Z, x);
  const ry = ols(Z, y);
  if (!rx || !ry) return null;
  return pearson(rx.resid, ry.resid);
}
function holtDamped(a, h, phi = 0.9) {
  if (a.length < 20) return null;
  let best = null;
  for (const alpha of [0.1, 0.2, 0.3, 0.5, 0.7, 0.9]) {
    for (const beta of [0.01, 0.05, 0.1, 0.2]) {
      let l = a[0];
      let b = a[1] - a[0];
      let sse = 0;
      for (let t = 1; t < a.length; t++) {
        const f = l + phi * b;
        sse += (a[t] - f) ** 2;
        const nl = alpha * a[t] + (1 - alpha) * (l + phi * b);
        b = beta * (nl - l) + (1 - beta) * phi * b;
        l = nl;
      }
      let damp = 0;
      for (let i = 1; i <= h; i++) damp += phi ** i;
      const fc = l + damp * b;
      if (!best || sse < best.sse) best = { forecast: fc, alpha, beta, sse };
    }
  }
  return best;
}
function garch11(rets) {
  const r = rets.filter(isNum);
  if (r.length < 120) return null;
  const m = mean(r);
  const e = r.map((v) => v - m);
  const uv = e.reduce((s, v) => s + v * v, 0) / e.length;
  let best = null;
  for (let alpha = 0.02; alpha <= 0.3001; alpha += 0.02) {
    for (let beta = 0.5; beta <= 0.98; beta += 0.02) {
      if (alpha + beta >= 0.995) continue;
      const omega = uv * (1 - alpha - beta);
      let s2 = uv;
      let ll = 0;
      for (const x of e) {
        ll += -0.5 * (Math.log(2 * Math.PI * s2) + x * x / s2);
        s2 = omega + alpha * x * x + beta * s2;
      }
      if (!best || ll > best.ll) best = { omega, alpha, beta, sigma2Last: s2, ll };
    }
  }
  return best;
}
function garchTermVariance(g, h) {
  const p = g.alpha + g.beta;
  const lr = g.omega / (1 - p);
  let total = 0;
  for (let k = 1; k <= h; k++) total += lr + p ** (k - 1) * (g.sigma2Last - lr);
  return total;
}
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = a + 1831565813 >>> 0;
    let t = a;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function gaussian(rng) {
  let u = 0;
  while (u === 0) u = rng();
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
function cholesky(S) {
  const n = S.length;
  const L = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j <= i; j++) {
      let s = S[i][j];
      for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
      if (i === j) {
        if (s <= 1e-14) return null;
        L[i][i] = Math.sqrt(s);
      } else L[i][j] = s / L[j][j];
    }
  }
  return L;
}
function trendT(y) {
  if (y.length < 10) return null;
  const X = y.map((_, i) => [i]);
  const o = ols(X, y);
  if (!o || !(o.se[1] > 0)) return null;
  return o.beta[1] / o.se[1];
}

// src/analysis/signals.ts
var sgn = (v, pos, neg, zero = "\u0646\u0632\u062F\u06CC\u06A9 \u0635\u0641\u0631") => v > 0 ? pos : v < 0 ? neg : zero;
var pctTxt = (st) => st && isNum(st.pct1y) ? ` (\u0635\u062F\u06A9 \u06CC\u06A9\u200C\u0633\u0627\u0644\u0647 ${st.pct1y.toFixed(0)})` : "";
var SIGNALS = [
  // ---------------- A. LME structure & tightness
  {
    id: "X_C3",
    group: "A",
    label: "\u0627\u0633\u067E\u0631\u062F Cash\u22123M",
    unit: "USD/t",
    formula: "LME_CASH \u2212 LME_3M",
    inputs: [{ id: "LME_CASH" }, { id: "LME_3M", tol: 0 }],
    f: ([c, m]) => c - m,
    interp: (v, st) => sgn(v, "\u0628\u06A9\u200C\u0648\u0627\u0631\u0650\u06CC\u0634\u0646: \u062A\u0646\u06AF\u06CC \u0639\u0631\u0636\u0647\u0654 \u0646\u0632\u062F\u06CC\u06A9", "\u06A9\u0627\u0646\u062A\u0627\u0646\u06AF\u0648: \u0639\u0631\u0636\u0647\u0654 \u0646\u0632\u062F\u06CC\u06A9 \u06A9\u0627\u0641\u06CC") + pctTxt(st)
  },
  {
    id: "X_3M_15M",
    group: "A",
    label: "\u0634\u06CC\u0628 3M\u221215M",
    unit: "USD/t",
    formula: "LME_3M \u2212 LME_15M",
    inputs: [{ id: "LME_3M" }, { id: "LME_15M", tol: 0 }],
    f: ([a, b]) => a - b,
    interp: (v) => sgn(v, "\u0645\u0646\u062D\u0646\u06CC \u0645\u06CC\u0627\u0646\u06CC \u0646\u0632\u0648\u0644\u06CC (\u0628\u06A9\u200C\u0648\u0627\u0631\u0650\u06CC\u0634\u0646)", "\u0645\u0646\u062D\u0646\u06CC \u0645\u06CC\u0627\u0646\u06CC \u0635\u0639\u0648\u062F\u06CC (\u06A9\u0627\u0646\u062A\u0627\u0646\u06AF\u0648)")
  },
  {
    id: "X_DEC27_3M",
    group: "A",
    label: "\u0634\u06CC\u0628 DEC27\u22123M",
    unit: "USD/t",
    formula: "LME_DEC27 \u2212 LME_3M",
    inputs: [{ id: "LME_DEC27" }, { id: "LME_3M", tol: 0 }],
    f: ([a, b]) => a - b,
    interp: (v) => sgn(v, "\u0628\u0627\u0632\u0627\u0631 \u0642\u06CC\u0645\u062A \u0628\u0644\u0646\u062F\u0645\u062F\u062A \u0628\u0627\u0644\u0627\u062A\u0631 \u0627\u0646\u062A\u0638\u0627\u0631 \u062F\u0627\u0631\u062F (\u06A9\u0627\u0646\u062A\u0627\u0646\u06AF\u0648)", "\u0628\u0627\u0632\u0627\u0631 \u0642\u06CC\u0645\u062A \u0628\u0644\u0646\u062F\u0645\u062F\u062A \u067E\u0627\u06CC\u06CC\u0646\u200C\u062A\u0631 \u0627\u0646\u062A\u0638\u0627\u0631 \u062F\u0627\u0631\u062F")
  },
  {
    id: "X_CARRY_FIN",
    group: "A",
    label: "\u0647\u0632\u06CC\u0646\u0647\u0654 \u062A\u0623\u0645\u06CC\u0646 \u0645\u0627\u0644\u06CC \u062D\u0645\u0644 \u06F3\u0645\u0627\u0647\u0647",
    unit: "USD/t",
    formula: "LME_CASH \xD7 US_FFR/100 \xD7 carry_days/360 (+ storage \xD7 carry_days)",
    inputs: [{ id: "LME_CASH" }, { id: "US_FFR", tol: 5 }],
    params: ["carry_days"],
    optionalParams: ["lme_storage_usd_t_day"],
    f: ([c, r], p) => c * r / 100 * (p.carry_days / 360) + p.lme_storage_usd_t_day * p.carry_days,
    interp: () => "\u0633\u0642\u0641 \u0646\u0638\u0631\u06CC \u06A9\u0627\u0646\u062A\u0627\u0646\u06AF\u0648\u061B \u06A9\u0627\u0646\u062A\u0627\u0646\u06AF\u0648\u06CC \u0646\u0632\u062F\u06CC\u06A9 \u0628\u0647 \u0627\u06CC\u0646 \u0645\u0642\u062F\u0627\u0631 \u06CC\u0639\u0646\u06CC \u0645\u0627\u0632\u0627\u062F"
  },
  {
    id: "X_CONTANGO_VS_CARRY",
    group: "A",
    label: "\u06A9\u0627\u0646\u062A\u0627\u0646\u06AF\u0648 \xF7 \u062D\u0645\u0644 \u06A9\u0627\u0645\u0644",
    unit: "%",
    formula: "(LME_3M \u2212 LME_CASH) / X_CARRY_FIN \xD7 100",
    inputs: [{ id: "X_C3" }, { id: "X_CARRY_FIN", tol: 5 }],
    f: ([c3, carry]) => carry > 0 ? -c3 / carry * 100 : NaN,
    interp: (v) => v >= 80 ? "\u0646\u0632\u062F\u06CC\u06A9 \u062D\u0645\u0644 \u06A9\u0627\u0645\u0644 \u2192 \u0645\u0627\u0632\u0627\u062F" : v <= 0 ? "\u0628\u06A9\u200C\u0648\u0627\u0631\u0650\u06CC\u0634\u0646 \u2192 \u062A\u0646\u06AF\u06CC" : "\u06A9\u0627\u0646\u062A\u0627\u0646\u06AF\u0648\u06CC \u062C\u0632\u0626\u06CC \u2192 \u062A\u0639\u0627\u062F\u0644"
  },
  {
    id: "X_CWR",
    group: "A",
    label: "\u0646\u0633\u0628\u062A \u0648\u0627\u0631\u0627\u0646\u062A \u0627\u0628\u0637\u0627\u0644\u200C\u0634\u062F\u0647 (CWR)",
    unit: "%",
    formula: "LME_CANCEL / LME_STOCK \xD7 100",
    inputs: [{ id: "LME_CANCEL" }, { id: "LME_STOCK", tol: 0 }],
    f: ([c, s]) => s > 0 ? c / s * 100 : NaN,
    interp: (v, st) => `${v >= 40 ? "\u062E\u0631\u0648\u062C \u0633\u0646\u06AF\u06CC\u0646 \u0628\u0627\u0631 \u0627\u0632 \u0627\u0646\u0628\u0627\u0631" : "\u062E\u0631\u0648\u062C \u0645\u0639\u0645\u0648\u0644"}${pctTxt(st)}`
  },
  {
    id: "X_VIS_STOCK",
    group: "A",
    label: "\u0645\u0648\u062C\u0648\u062F\u06CC \u0642\u0627\u0628\u0644\u200C\u0645\u0634\u0627\u0647\u062F\u0647 LME+SHFE",
    unit: "t",
    formula: "LME_STOCK + SHFE_STOCK",
    inputs: [{ id: "LME_STOCK" }, { id: "SHFE_STOCK", tol: 7 }],
    f: ([a, b]) => a + b,
    interp: (v, st) => `\u067E\u0648\u0634\u0634 \u0645\u0648\u062C\u0648\u062F\u06CC \u062C\u0647\u0627\u0646\u06CC \u0642\u0627\u0628\u0644\u200C\u0645\u0634\u0627\u0647\u062F\u0647${pctTxt(st)}`
  },
  // ---------------- B. Shanghai vs London
  {
    id: "X_SHFE_LME",
    group: "B",
    label: "\u0646\u0633\u0628\u062A SHFE/LME",
    unit: "ratio",
    formula: "SHFE_AL / (LME_3M \xD7 USDCNY)",
    inputs: [{ id: "SHFE_AL" }, { id: "LME_3M", tol: 3 }, { id: "USDCNY", tol: 3 }],
    f: ([s, l, fx]) => s / (l * fx),
    interp: (v, st) => `\u0647\u0631 \u062F\u0644\u0627\u0631 LME \u0645\u0639\u0627\u062F\u0644 ${v.toFixed(3)} \u062F\u0644\u0627\u0631 SHFE \u0628\u0627 \u0645\u0627\u0644\u06CC\u0627\u062A${pctTxt(st)}`
  },
  {
    id: "X_IMP_ARB",
    group: "B",
    label: "\u067E\u0646\u062C\u0631\u0647\u0654 \u0622\u0631\u0628\u06CC\u062A\u0631\u0627\u0698 \u0648\u0627\u0631\u062F\u0627\u062A \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645",
    unit: "CNY/t",
    formula: "SHFE_AL \u2212 [(LME_CASH + YANGSHAN_PREM + al_import_freight) \xD7 USDCNY \xD7 (1+VAT) \xD7 (1+tariff) + port]",
    inputs: [{ id: "SHFE_AL" }, { id: "LME_CASH", tol: 3 }, { id: "YANGSHAN_PREM", tol: 10 }, { id: "USDCNY", tol: 3 }],
    params: ["cn_vat"],
    optionalParams: ["al_import_freight_usd_t", "cn_tariff_al_import", "cn_port_cost_al_cny_t"],
    f: ([s, l, ys, fx], p) => s - ((l + ys + p.al_import_freight_usd_t) * fx * (1 + p.cn_vat) * (1 + p.cn_tariff_al_import) + p.cn_port_cost_al_cny_t),
    interp: (v) => sgn(v, "\u067E\u0646\u062C\u0631\u0647\u0654 \u0648\u0627\u0631\u062F\u0627\u062A \u0628\u0627\u0632: \u0641\u0644\u0632 \u0628\u0647 \u0686\u06CC\u0646 \u06A9\u0634\u06CC\u062F\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F (\u062D\u0645\u0627\u06CC\u062A \u0627\u0632 LME)", "\u067E\u0646\u062C\u0631\u0647\u0654 \u0648\u0627\u0631\u062F\u0627\u062A \u0628\u0633\u062A\u0647")
  },
  {
    id: "X_IMP_ARB_UB",
    group: "B",
    label: "\u0622\u0631\u0628\u06CC\u062A\u0631\u0627\u0698 \u0648\u0627\u0631\u062F\u0627\u062A (\u06A9\u0631\u0627\u0646 \u0628\u0627\u0644\u0627\u060C \u0628\u062F\u0648\u0646 \u067E\u0631\u06CC\u0645\u06CC\u0648\u0645/\u062D\u0645\u0644/\u0628\u0646\u062F\u0631)",
    unit: "CNY/t",
    formula: "SHFE_AL \u2212 LME_CASH \xD7 USDCNY \xD7 (1+VAT) \xD7 (1+tariff)",
    inputs: [{ id: "SHFE_AL" }, { id: "LME_CASH", tol: 3 }, { id: "USDCNY", tol: 3 }],
    params: ["cn_vat"],
    optionalParams: ["cn_tariff_al_import"],
    f: ([s, l, fx], p) => s - l * fx * (1 + p.cn_vat) * (1 + p.cn_tariff_al_import),
    interp: (v) => v < 0 ? "\u062D\u062A\u06CC \u0628\u062F\u0648\u0646 \u067E\u0631\u06CC\u0645\u06CC\u0648\u0645 \u0648 \u062D\u0645\u0644\u060C \u0648\u0627\u0631\u062F\u0627\u062A \u0632\u06CC\u0627\u0646\u200C\u062F\u0647 \u0627\u0633\u062A \u2192 \u067E\u0646\u062C\u0631\u0647 \u0642\u0637\u0639\u0627\u064B \u0628\u0633\u062A\u0647" : "\u06A9\u0631\u0627\u0646 \u0628\u0627\u0644\u0627 \u0645\u062B\u0628\u062A\u061B \u0628\u0627\u0632 \u0628\u0648\u062F\u0646 \u0648\u0627\u0642\u0639\u06CC \u0628\u0647 \u067E\u0631\u06CC\u0645\u06CC\u0648\u0645 \u06CC\u0627\u0646\u06AF\u0634\u0627\u0646 \u0628\u0633\u062A\u06AF\u06CC \u062F\u0627\u0631\u062F"
  },
  // ---------------- C. Alumina (trader core)
  {
    id: "X_AO_BASIS",
    group: "C",
    label: "\u0645\u0628\u0646\u0627\u06CC \u0622\u0644\u0648\u0645\u06CC\u0646\u0627 (\u0645\u062D\u0627\u0633\u0628\u0627\u062A\u06CC)",
    unit: "CNY/t",
    formula: "SMM_AO \u2212 SHFE_AO",
    inputs: [{ id: "SMM_AO" }, { id: "SHFE_AO", tol: 1 }],
    f: ([a, b]) => a - b,
    interp: (v) => sgn(v, "\u0627\u0633\u067E\u0627\u062A \u0628\u0627\u0644\u0627\u062A\u0631 \u0627\u0632 \u0622\u062A\u06CC: \u062A\u0646\u06AF\u06CC \u0641\u06CC\u0632\u06CC\u06A9\u06CC", "\u0622\u062A\u06CC \u0628\u0627\u0644\u0627\u062A\u0631 \u0627\u0632 \u0627\u0633\u067E\u0627\u062A: \u0641\u0631\u0627\u0648\u0627\u0646\u06CC \u0641\u06CC\u0632\u06CC\u06A9\u06CC")
  },
  {
    id: "X_AO_CFR",
    group: "C",
    label: "\u0622\u0644\u0648\u0645\u06CC\u0646\u0627\u06CC \u0648\u0627\u0631\u062F\u0627\u062A\u06CC CFR \u0686\u06CC\u0646",
    unit: "USD/t",
    formula: "WA_FOB + AUS_FRT",
    inputs: [{ id: "WA_FOB" }, { id: "AUS_FRT", tol: 7 }],
    f: ([a, b]) => a + b,
    interp: () => "\u0647\u0632\u06CC\u0646\u0647\u0654 \u062A\u062D\u0648\u06CC\u0644 \u0622\u0644\u0648\u0645\u06CC\u0646\u0627\u06CC \u0627\u0633\u062A\u0631\u0627\u0644\u06CC\u0627 \u062F\u0631 \u0628\u0646\u062F\u0631 \u0686\u06CC\u0646"
  },
  {
    id: "X_AO_IMP_PARITY",
    group: "C",
    label: "\u0628\u0631\u0627\u0628\u0631\u06CC \u0648\u0627\u0631\u062F\u0627\u062A \u0622\u0644\u0648\u0645\u06CC\u0646\u0627",
    unit: "CNY/t",
    formula: "X_AO_CFR \xD7 USDCNY \xD7 (1+VAT) \xD7 (1+tariff_ao) + port_ao",
    inputs: [{ id: "X_AO_CFR" }, { id: "USDCNY", tol: 3 }],
    params: ["cn_vat"],
    optionalParams: ["cn_tariff_ao_import", "cn_port_cost_ao_cny_t"],
    f: ([cfr, fx], p) => cfr * fx * (1 + p.cn_vat) * (1 + p.cn_tariff_ao_import) + p.cn_port_cost_ao_cny_t,
    interp: () => "\u0642\u06CC\u0645\u062A \u0645\u0639\u0627\u062F\u0644 \u062F\u0627\u062E\u0644\u06CC \u0622\u0644\u0648\u0645\u06CC\u0646\u0627\u06CC \u0648\u0627\u0631\u062F\u0627\u062A\u06CC"
  },
  {
    id: "X_AO_IMP_GAP",
    group: "C",
    label: "SMM_AO \u0645\u0646\u0647\u0627\u06CC \u0628\u0631\u0627\u0628\u0631\u06CC \u0648\u0627\u0631\u062F\u0627\u062A",
    unit: "CNY/t",
    formula: "SMM_AO \u2212 X_AO_IMP_PARITY",
    inputs: [{ id: "SMM_AO" }, { id: "X_AO_IMP_PARITY", tol: 7 }],
    f: ([a, b]) => a - b,
    interp: (v) => sgn(v, "\u0642\u06CC\u0645\u062A \u062F\u0627\u062E\u0644\u06CC \u0628\u0627\u0644\u0627\u062A\u0631 \u0627\u0632 \u0648\u0627\u0631\u062F\u0627\u062A: \u067E\u0646\u062C\u0631\u0647\u0654 \u0648\u0627\u0631\u062F\u0627\u062A \u0622\u0644\u0648\u0645\u06CC\u0646\u0627 \u0628\u0627\u0632 (\u0641\u0634\u0627\u0631 \u0646\u0632\u0648\u0644\u06CC \u0628\u0631 \u0686\u06CC\u0646)", "\u0648\u0627\u0631\u062F\u0627\u062A \u06AF\u0631\u0627\u0646\u200C\u062A\u0631 \u0627\u0632 \u062F\u0627\u062E\u0644: \u0628\u0627\u0632\u0627\u0631 \u062F\u0627\u062E\u0644\u06CC \u062E\u0648\u062F\u06A9\u0641\u0627/\u0627\u0631\u0632\u0627\u0646")
  },
  {
    id: "X_AO_EXP_PARITY",
    group: "C",
    label: "\u0628\u0631\u0627\u0628\u0631\u06CC \u0635\u0627\u062F\u0631\u0627\u062A \u0622\u0644\u0648\u0645\u06CC\u0646\u0627\u06CC \u0686\u06CC\u0646 (USD)",
    unit: "USD/t",
    formula: "SMM_AO / (1+VAT) / USDCNY",
    inputs: [{ id: "SMM_AO" }, { id: "USDCNY", tol: 3 }],
    params: ["cn_vat"],
    f: ([a, fx], p) => a / (1 + p.cn_vat) / fx,
    interp: () => "\u0642\u06CC\u0645\u062A \u062F\u0644\u0627\u0631\u06CC \u0622\u0644\u0648\u0645\u06CC\u0646\u0627\u06CC \u0686\u06CC\u0646 \u0628\u062F\u0648\u0646 VAT"
  },
  {
    id: "X_AO_EXP_GAP",
    group: "C",
    label: "\u0622\u0644\u0648\u0645\u06CC\u0646\u0627\u06CC \u0686\u06CC\u0646 \u0645\u0646\u0647\u0627\u06CC FOB \u0627\u0633\u062A\u0631\u0627\u0644\u06CC\u0627",
    unit: "USD/t",
    formula: "X_AO_EXP_PARITY \u2212 WA_FOB",
    inputs: [{ id: "X_AO_EXP_PARITY" }, { id: "WA_FOB", tol: 7 }],
    f: ([a, b]) => a - b,
    interp: (v) => sgn(v, "\u0622\u0644\u0648\u0645\u06CC\u0646\u0627\u06CC \u0686\u06CC\u0646 \u062F\u0631 \u0628\u0627\u0632\u0627\u0631 \u062C\u0647\u0627\u0646\u06CC \u06AF\u0631\u0627\u0646 \u0627\u0633\u062A", "\u0622\u0644\u0648\u0645\u06CC\u0646\u0627\u06CC \u0686\u06CC\u0646 \u062F\u0631 \u0628\u0627\u0632\u0627\u0631 \u062C\u0647\u0627\u0646\u06CC \u0627\u0631\u0632\u0627\u0646 \u0627\u0633\u062A (\u0645\u0632\u06CC\u062A \u062E\u0631\u06CC\u062F \u0627\u0632 \u0686\u06CC\u0646)")
  },
  {
    id: "X_AO_AL_RATIO",
    group: "C",
    label: "\u0646\u0633\u0628\u062A \u0622\u0644\u0648\u0645\u06CC\u0646\u0627 \u0628\u0647 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 (SMM)",
    unit: "%",
    formula: "SMM_AO / SHFE_AL \xD7 100",
    inputs: [{ id: "SMM_AO" }, { id: "SHFE_AL", tol: 1 }],
    f: ([a, b]) => b > 0 ? a / b * 100 : NaN,
    interp: (v, st) => `\u0633\u0647\u0645 \u0622\u0644\u0648\u0645\u06CC\u0646\u0627 \u0627\u0632 \u0642\u06CC\u0645\u062A \u0641\u0644\u0632${pctTxt(st)}`
  },
  {
    id: "X_AO_AL_RATIO_SHFE",
    group: "C",
    label: "\u0646\u0633\u0628\u062A \u0622\u0644\u0648\u0645\u06CC\u0646\u0627 \u0628\u0647 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 (SHFE)",
    unit: "%",
    formula: "SHFE_AO / SHFE_AL \xD7 100",
    inputs: [{ id: "SHFE_AO" }, { id: "SHFE_AL", tol: 0 }],
    f: ([a, b]) => b > 0 ? a / b * 100 : NaN,
    interp: (v, st) => `\u0647\u0645\u200C\u062A\u0627\u0631\u06CC\u062E \u0627\u0632 \u062F\u0648 \u0642\u0631\u0627\u0631\u062F\u0627\u062F SHFE${pctTxt(st)}`
  },
  // ---------------- D. Cost curve & margins
  {
    id: "X_SMELT_AO_SHARE",
    group: "D",
    label: "\u0633\u0647\u0645 \u0622\u0644\u0648\u0645\u06CC\u0646\u0627 \u0627\u0632 \u0642\u06CC\u0645\u062A \u0634\u0645\u0634 (\u03B1\xB7SHFE_AO/SHFE_AL)",
    unit: "%",
    formula: "\u03B1 \xD7 SHFE_AO / SHFE_AL \xD7 100",
    inputs: [{ id: "SHFE_AO" }, { id: "SHFE_AL", tol: 0 }],
    params: ["smelt_ao_t_per_t"],
    f: ([a, b], p) => p.smelt_ao_t_per_t * a / b * 100,
    interp: (v, st) => `\u0647\u0631\u0686\u0647 \u06A9\u0645\u062A\u0631\u060C \u062D\u0627\u0634\u06CC\u0647\u0654 \u0630\u0648\u0628\u200C\u06AF\u0631 \u0686\u06CC\u0646\u06CC \u0628\u0627\u0632\u062A\u0631${pctTxt(st)}`
  },
  {
    id: "X_SMELT_COST_CN",
    group: "D",
    label: "\u0647\u0632\u06CC\u0646\u0647\u0654 \u0646\u0642\u062F\u06CC \u0630\u0648\u0628 \u0686\u06CC\u0646",
    unit: "CNY/t",
    formula: "\u03B1\xB7SMM_AO + \u03B2\xB7CN_POWER + \u03B3\xB7ANODE_TENDER + other",
    inputs: [{ id: "SMM_AO" }, { id: "CN_POWER", tol: 45 }, { id: "ANODE_TENDER", tol: 45 }],
    params: ["smelt_ao_t_per_t", "smelt_kwh_per_t", "smelt_anode_t_per_t", "smelt_other_cny_t"],
    f: ([ao, pw, an], p) => p.smelt_ao_t_per_t * ao + p.smelt_kwh_per_t * pw + p.smelt_anode_t_per_t * an + p.smelt_other_cny_t,
    interp: () => "\u0647\u0632\u06CC\u0646\u0647\u0654 \u0646\u0642\u062F\u06CC \u062A\u062E\u0645\u06CC\u0646\u06CC (\u0636\u0631\u0627\u06CC\u0628 \u0627\u0632 config)"
  },
  {
    id: "X_SMELT_MARGIN_CN",
    group: "D",
    label: "\u062D\u0627\u0634\u06CC\u0647\u0654 \u0630\u0648\u0628\u200C\u06AF\u0631 \u0686\u06CC\u0646",
    unit: "CNY/t",
    formula: "SHFE_AL \u2212 X_SMELT_COST_CN",
    inputs: [{ id: "SHFE_AL" }, { id: "X_SMELT_COST_CN", tol: 7 }],
    f: ([a, b]) => a - b,
    interp: (v) => sgn(v, "\u0630\u0648\u0628 \u0633\u0648\u062F\u062F\u0647", "\u0630\u0648\u0628 \u0632\u06CC\u0627\u0646\u200C\u062F\u0647 \u2192 \u0631\u06CC\u0633\u06A9 \u06A9\u0627\u0647\u0634 \u062A\u0648\u0644\u06CC\u062F")
  },
  {
    id: "X_REFINE_BAUX_CNY",
    group: "D",
    label: "\u062C\u0632\u0621 \u0628\u0648\u06A9\u0633\u06CC\u062A \u062F\u0631 \u0647\u0632\u06CC\u0646\u0647\u0654 \u067E\u0627\u0644\u0627\u06CC\u0634",
    unit: "CNY/t",
    formula: "\u03B4 \xD7 BAUX_CIF \xD7 USDCNY",
    inputs: [{ id: "BAUX_CIF" }, { id: "USDCNY", tol: 7 }],
    params: ["refine_baux_t_per_t"],
    f: ([b, fx], p) => p.refine_baux_t_per_t * b * fx,
    interp: () => "\u0641\u0642\u0637 \u0628\u0648\u06A9\u0633\u06CC\u062A\u061B \u0633\u0648\u062F \u0633\u0648\u0632\u0622\u0648\u0631 \u0648 \u0627\u0646\u0631\u0698\u06CC \u062C\u062F\u0627 \u0644\u0627\u0632\u0645 \u0627\u0633\u062A"
  },
  {
    id: "X_REFINE_MARGIN_CN",
    group: "D",
    label: "\u062D\u0627\u0634\u06CC\u0647\u0654 \u067E\u0627\u0644\u0627\u06CC\u0634\u06AF\u0627\u0647 \u0686\u06CC\u0646",
    unit: "CNY/t",
    formula: "SMM_AO \u2212 (X_REFINE_BAUX_CNY + caustic + energy + other)",
    inputs: [{ id: "SMM_AO" }, { id: "X_REFINE_BAUX_CNY", tol: 10 }, { id: "CAUSTIC_SODA", tol: 10 }],
    params: ["refine_caustic_t_per_t", "refine_energy_cny_t", "refine_other_cny_t"],
    f: ([ao, bx, cs], p) => ao - (bx + p.refine_caustic_t_per_t * cs + p.refine_energy_cny_t + p.refine_other_cny_t),
    interp: (v) => sgn(v, "\u067E\u0627\u0644\u0627\u06CC\u0634 \u0633\u0648\u062F\u062F\u0647", "\u067E\u0627\u0644\u0627\u06CC\u0634 \u0632\u06CC\u0627\u0646\u200C\u062F\u0647 \u2192 \u06A9\u0641 \u0642\u06CC\u0645\u062A \u0622\u0644\u0648\u0645\u06CC\u0646\u0627")
  },
  // ---------------- F. physical premiums & energy
  {
    id: "X_ROT_DUTY",
    group: "F",
    label: "\u0627\u062B\u0631 \u0639\u0648\u0627\u0631\u0636 \u0631\u0648\u062A\u0631\u062F\u0627\u0645 (DUP\u2212DP)",
    unit: "USD/t",
    formula: "ROT_DUP \u2212 ROT_DP",
    inputs: [{ id: "ROT_DUP" }, { id: "ROT_DP", tol: 10 }],
    f: ([a, b]) => a - b,
    interp: (v) => sgn(v, "\u0641\u0644\u0632 \u06AF\u0645\u0631\u06A9\u200C\u0646\u0634\u062F\u0647 \u06AF\u0631\u0627\u0646\u200C\u062A\u0631 \u0627\u0632 \u06AF\u0645\u0631\u06A9\u200C\u0634\u062F\u0647 (\u063A\u06CC\u0631\u0639\u0627\u062F\u06CC)", "\u062A\u0641\u0627\u0648\u062A \u0646\u0627\u0634\u06CC \u0627\u0632 \u0639\u0648\u0627\u0631\u0636/\u062A\u0639\u0631\u0641\u0647")
  },
  {
    id: "X_MWP_USD",
    group: "F",
    label: "\u067E\u0631\u06CC\u0645\u06CC\u0648\u0645 \u0645\u06CC\u062F\u0648\u0633\u062A \u0628\u0647 \u062F\u0644\u0627\u0631/\u062A\u0646",
    unit: "USD/t",
    formula: "MWP \xD7 22.0462",
    inputs: [{ id: "MWP" }],
    f: ([m]) => uscLbToUsdT(m),
    interp: (v, st) => `\u062A\u0646\u06AF\u06CC \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0622\u0645\u0631\u06CC\u06A9\u0627${pctTxt(st)}`
  },
  {
    id: "X_EUA_USD",
    group: "F",
    label: "\u06A9\u0631\u0628\u0646 \u0627\u0631\u0648\u067E\u0627 \u0628\u0647 \u062F\u0644\u0627\u0631",
    unit: "USD/t CO2",
    formula: "EUA \xD7 EURUSD",
    inputs: [{ id: "EUA" }, { id: "EURUSD", tol: 3 }],
    f: ([e, fx]) => e * fx,
    interp: (v, st) => `\u0641\u0634\u0627\u0631 \u0647\u0632\u06CC\u0646\u0647 \u0628\u0631 \u0630\u0648\u0628\u200C\u06AF\u0631\u0627\u0646 \u0627\u0631\u0648\u067E\u0627\u06CC\u06CC${pctTxt(st)}`
  },
  // ---------------- H. Iran parity
  {
    id: "X_IME_USD",
    group: "H",
    label: "\u0634\u0645\u0634 \u0628\u0648\u0631\u0633 \u06A9\u0627\u0644\u0627 \u0628\u0647 \u062F\u0644\u0627\u0631 (\u0646\u0631\u062E \u0645\u0631\u06A9\u0632 \u0645\u0628\u0627\u062F\u0644\u0647)",
    unit: "USD/t",
    formula: "IME_AL \xD7 1000 / IRR_CEX (\u0647\u0631 \u062F\u0648 \u062A\u0648\u0645\u0627\u0646)",
    inputs: [{ id: "IME_AL" }, { id: "IRR_CEX", tol: 7 }],
    f: ([i, fx]) => i * 1e3 / fx,
    interp: () => "\u0628\u0631\u0627\u0628\u0631\u06CC \u062F\u0644\u0627\u0631\u06CC \u0639\u0631\u0636\u0647\u0654 \u0628\u0648\u0631\u0633 \u06A9\u0627\u0644\u0627"
  },
  {
    id: "X_IME_PREM",
    group: "H",
    label: "\u067E\u0631\u06CC\u0645\u06CC\u0648\u0645/\u062A\u062E\u0641\u06CC\u0641 \u0628\u0648\u0631\u0633 \u06A9\u0627\u0644\u0627 \u0646\u0633\u0628\u062A \u0628\u0647 LME Cash",
    unit: "USD/t",
    formula: "X_IME_USD \u2212 LME_CASH",
    inputs: [{ id: "X_IME_USD" }, { id: "LME_CASH", tol: 7 }],
    f: ([a, b]) => a - b,
    interp: (v) => sgn(v, "\u0628\u0648\u0631\u0633 \u06A9\u0627\u0644\u0627 \u0628\u0627 \u067E\u0631\u06CC\u0645\u06CC\u0648\u0645 \u0645\u0639\u0627\u0645\u0644\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F", "\u0628\u0648\u0631\u0633 \u06A9\u0627\u0644\u0627 \u0628\u0627 \u062A\u062E\u0641\u06CC\u0641 \u0645\u0639\u0627\u0645\u0644\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F")
  },
  {
    id: "X_FX_GAP",
    group: "H",
    label: "\u0634\u06A9\u0627\u0641 \u062F\u0644\u0627\u0631 \u0622\u0632\u0627\u062F/\u0645\u0631\u06A9\u0632 \u0645\u0628\u0627\u062F\u0644\u0647",
    unit: "%",
    formula: "(IRR_FREE / IRR_CEX \u2212 1) \xD7 100",
    inputs: [{ id: "IRR_FREE" }, { id: "IRR_CEX", tol: 2 }],
    f: ([a, b]) => (a / b - 1) * 100,
    interp: (v, st) => `\u0631\u06CC\u0633\u06A9 \u0627\u0631\u0632\u06CC \u062F\u0627\u062E\u0644\u06CC${pctTxt(st)}`
  }
];
function seriesStats(h, cfg2) {
  if (!h.length) return null;
  const v = h.map((p) => p[1]);
  const last = v[v.length - 1];
  const W = cfg2.windows;
  const positive = v.every((x) => x > 0);
  const chg = (k) => v.length > k ? positive ? (last / v[v.length - 1 - k] - 1) * 100 : last - v[v.length - 1 - k] : null;
  const rets = positive ? logReturns(v) : diffs(v);
  const vol = positive ? realizedVol(rets, W.vol) : (() => {
    const w = rets.slice(-W.vol);
    return w.length >= 10 ? std(w) * Math.sqrt(252) : null;
  })();
  const yr = v.slice(-W.pct_days);
  const pct = yr.length >= 60 ? percentileRank(yr, last) : null;
  let regime = "insufficient";
  let breakFlag = false;
  if (v.length >= 60) {
    const t = trendT(positive ? v.slice(-60).map(Math.log) : v.slice(-60));
    const vols = [];
    for (let i = W.vol; i <= rets.length; i += 5) {
      const w = rets.slice(i - W.vol, i).filter(isNum);
      if (w.length >= 10) vols.push(std(w));
    }
    const curV = std(rets.slice(-W.vol).filter(isNum));
    const vp = vols.length >= 10 ? percentileRank(vols, curV) : null;
    if (vp !== null && vp >= 85) regime = "high-vol";
    else if (t !== null && t > 2.5) regime = "trend-up";
    else if (t !== null && t < -2.5) regime = "trend-down";
    else regime = "range";
    const sv = std(rets.slice(-W.break_short).filter(isNum));
    const lv = std(rets.slice(-W.break_long, -W.break_short).filter(isNum));
    breakFlag = isNum(sv) && isNum(lv) && lv > 0 && sv / lv >= W.break_vol_ratio;
  }
  const hi = Math.max(...yr.slice(0, -1));
  const lo = Math.min(...yr.slice(0, -1));
  const levelBreak = yr.length >= 60 ? last > hi ? "above-1y-high" : last < lo ? "below-1y-low" : null : null;
  return {
    n: v.length,
    last,
    d1: chg(1),
    d5: chg(5),
    d21: chg(21),
    z60: zLast(v, W.z_short),
    z250: zLast(v, W.z_long),
    pct1y: pct,
    vol20: vol,
    regime,
    breakFlag,
    levelBreak
  };
}
var SignalEngine = class {
  constructor(da, cfg2) {
    this.da = da;
    this.cfg = cfg2;
    this.params = new Params(cfg2);
  }
  da;
  cfg;
  params;
  results = /* @__PURE__ */ new Map();
  series(id) {
    const s = this.results.get(id);
    if (s) return s.history.map(([date, v]) => ({ date, v, src: "CALC" }));
    return this.da.hist(id);
  }
  latest(id) {
    const s = this.results.get(id);
    if (s) return s.value;
    return this.da.val(id);
  }
  run(defs = SIGNALS) {
    for (const d of defs) this.results.set(d.id, this.evalOne(d));
    return this.results;
  }
  evalOne(d) {
    const missing = [];
    const p = {};
    const usedParams = [];
    for (const k of d.params || []) {
      const pv = this.params.get(k);
      if (pv.v === null) missing.push({ id: k, reason: "\u067E\u0627\u0631\u0627\u0645\u062A\u0631 \u0644\u0627\u0632\u0645 \u062F\u0631 config \u062A\u0639\u0631\u06CC\u0641/\u062A\u0623\u06CC\u06CC\u062F \u0646\u0634\u062F\u0647" });
      else {
        p[k] = pv.v;
        usedParams.push(k);
      }
    }
    const partial = [];
    for (const k of d.optionalParams || []) {
      const pv = this.params.get(k);
      if (pv.v === null) {
        p[k] = 0;
        partial.push(k);
      } else {
        p[k] = pv.v;
        usedParams.push(k);
      }
    }
    const latest = d.inputs.map((i) => this.latest(i.id));
    latest.forEach((t, k) => {
      if (!t) missing.push({ id: d.inputs[k].id, reason: "\u062F\u0627\u062F\u0647 \u0646\u062F\u0627\u0631\u062F" });
    });
    const base = { id: d.id, group: d.group, label: d.label, unit: d.unit, formula: d.formula, value: null, missing, history: [], stats: null, interp: "" };
    if (missing.length) return base;
    const anchor = this.series(d.inputs[0].id);
    const rows = alignOn(anchor, d.inputs.slice(1).map((i) => ({ s: this.series(i.id), tol: i.tol ?? 0 })));
    const hist = [];
    for (const r of rows) {
      const x = d.f(r.vals, p);
      if (Number.isFinite(x)) hist.push([r.date, x]);
    }
    base.history = hist;
    const inputs = latest;
    const tsMs = inputs.map((t) => Date.parse(t.ts));
    let value;
    let ts;
    let fresh = worstFreshness(inputs.map((t) => t.fresh));
    const maxTol = Math.max(1, ...d.inputs.map((i) => i.tol ?? 0));
    const gapDays = (Math.max(...tsMs) - Math.min(...tsMs)) / 864e5;
    let alignNote = "";
    if (hist.length) {
      const [hd, hv] = hist[hist.length - 1];
      value = hv;
      ts = `${hd}T16:00:00Z`;
      const newest = new Date(Math.max(...tsMs)).toISOString().slice(0, 10);
      if (newest > hd) alignNote = `\u0648\u0631\u0648\u062F\u06CC \u062C\u062F\u06CC\u062F\u062A\u0631 (${newest}) \u0647\u0646\u0648\u0632 \u0647\u0645\u200C\u062A\u0627\u0631\u06CC\u062E \u0646\u062F\u0627\u0631\u062F`;
      const ageDays = (this.da.nowMs() - Date.parse(ts)) / 864e5;
      if (ageDays > (this.cfg.freshness_days.d ?? 4) && !["SNAP", "SIM"].includes(fresh)) fresh = "STALE";
    } else {
      value = d.f(inputs.map((t) => t.v), p);
      ts = new Date(Math.min(...tsMs)).toISOString();
      if (gapDays > maxTol + 0.5) fresh = "MIS";
    }
    if (!Number.isFinite(value)) {
      missing.push({ id: d.id, reason: "\u0646\u062A\u06CC\u062C\u0647\u0654 \u0646\u0627\u0645\u0639\u062A\u0628\u0631 (\u062A\u0642\u0633\u06CC\u0645 \u0628\u0631 \u0635\u0641\u0631 \u06CC\u0627 NaN)" });
      return base;
    }
    for (const k of partial) missing.push({ id: k, reason: "\u067E\u0627\u0631\u0627\u0645\u062A\u0631 \u0627\u062E\u062A\u06CC\u0627\u0631\u06CC \u062A\u0639\u0631\u06CC\u0641 \u0646\u0634\u062F\u0647\u061B \u0635\u0641\u0631 \u0641\u0631\u0636 \u0634\u062F \u2192 \u0646\u062A\u06CC\u062C\u0647 \xAB\u062C\u0632\u0626\u06CC\xBB \u0627\u0633\u062A" });
    const w = Math.min(...inputs.map((t) => t.w)) * (fresh === "MIS" ? this.cfg.quality_weights.MIS ?? 0.2 : 1);
    const st = seriesStats(hist, this.cfg);
    base.value = {
      id: d.id,
      v: value,
      unit: d.unit,
      ts,
      src: "CALC",
      fresh,
      w,
      label: "inference",
      formula: d.formula,
      inputs,
      note: [usedParams.length ? `params: ${usedParams.join(", ")}` : "", partial.length ? `partial: ${partial.join(", ")}` : "", alignNote].filter(Boolean).join(" \xB7 ") || void 0
    };
    base.stats = st;
    base.interp = d.interp(value, st);
    return base;
  }
};

// src/analysis/regimes.ts
function stOf(da, cfg2, id) {
  const h = da.hist(id).map((p) => [p.date, p.v]);
  return seriesStats(h, cfg2);
}
var f1 = (x, d = 1) => typeof x === "number" && Number.isFinite(x) ? x.toFixed(d) : "\u2014";
function computeRegimes(da, cfg2, sig) {
  const out = [];
  {
    const ev = [];
    let s = 0;
    let n = 0;
    const c3 = sig.get("X_C3");
    if (c3?.value) {
      n++;
      ev.push(`X_C3=${f1(c3.value.v)} USD/t (${c3.value.ts.slice(0, 10)}), \u0635\u062F\u06A9 \u06CC\u06A9\u200C\u0633\u0627\u0644\u0647 ${f1(c3.stats?.pct1y, 0)}`);
      s += c3.value.v > 0 ? 1 : -1;
      if ((c3.stats?.pct1y ?? 50) >= 80) s += 1;
      if ((c3.stats?.pct1y ?? 50) <= 20) s -= 1;
    }
    const cvc = sig.get("X_CONTANGO_VS_CARRY");
    if (cvc?.value) {
      n++;
      ev.push(`\u06A9\u0627\u0646\u062A\u0627\u0646\u06AF\u0648/\u062D\u0645\u0644=${f1(cvc.value.v)}%`);
      if (cvc.value.v >= 80) s -= 2;
    }
    const cwr = sig.get("X_CWR");
    if (cwr?.value && cwr.value.fresh !== "MIS") {
      n++;
      ev.push(`CWR=${f1(cwr.value.v)}%`);
      if ((cwr.stats?.pct1y ?? 50) >= 80) s += 0.5;
    }
    const stk = stOf(da, cfg2, "LME_STOCK");
    if (stk && stk.d21 !== null) {
      n++;
      ev.push(`LME_STOCK \u039421\u0631\u0648\u0632=${f1(stk.d21)}%`);
      s += stk.d21 < 0 ? 0.5 : -0.5;
    }
    out.push({ segment: "\u0633\u0627\u062E\u062A\u0627\u0631 LME", label: n === 0 ? "\u0646\u0627\u0645\u0639\u06CC\u0646" : s >= 1.5 ? "\u062A\u0646\u06AF" : s <= -1 ? "\u0645\u0627\u0632\u0627\u062F" : "\u0645\u062A\u0639\u0627\u062F\u0644", score: s, evidence: ev, confidence: n >= 3 ? "\u0628\u0627\u0644\u0627" : n === 2 ? "\u0645\u062A\u0648\u0633\u0637" : "\u067E\u0627\u06CC\u06CC\u0646" });
  }
  {
    const ev = [];
    let s = 0;
    let n = 0;
    const ao = stOf(da, cfg2, "SHFE_AO");
    if (ao && ao.z60 !== null) {
      n++;
      ev.push(`SHFE_AO z60=${f1(ao.z60, 2)}\u060C \u039421=${f1(ao.d21)}%`);
      s += ao.z60 > 1 ? 1 : ao.z60 < -1 ? -1 : 0;
    }
    const w = stOf(da, cfg2, "AO_WARRANT");
    if (w && w.d21 !== null) {
      n++;
      ev.push(`AO_WARRANT \u039421=${f1(w.d21)}%`);
      s += w.d21 < 0 ? 0.5 : -0.5;
    }
    const b = sig.get("X_AO_BASIS");
    if (b?.value && b.value.fresh !== "MIS") {
      n++;
      ev.push(`\u0645\u0628\u0646\u0627=${f1(b.value.v)} CNY/t`);
      s += b.value.v > 0 ? 0.5 : -0.5;
    }
    const cs = stOf(da, cfg2, "CN_AO_STOCK");
    if (cs && cs.d21 !== null) {
      n++;
      ev.push(`CN_AO_STOCK \u039421=${f1(cs.d21)}%`);
      s += cs.d21 < 0 ? 0.5 : -0.5;
    }
    const r = sig.get("X_AO_AL_RATIO_SHFE");
    if (r?.stats?.pct1y !== null && r?.stats?.pct1y !== void 0) ev.push(`AO/AL (SHFE) \u0635\u062F\u06A9 ${f1(r.stats.pct1y, 0)}`);
    out.push({ segment: "\u0622\u0644\u0648\u0645\u06CC\u0646\u0627\u06CC \u0686\u06CC\u0646", label: n === 0 ? "\u0646\u0627\u0645\u0639\u06CC\u0646" : s >= 1 ? "\u06A9\u0645\u0628\u0648\u062F" : s <= -1 ? "\u0645\u0627\u0632\u0627\u062F" : "\u062A\u0639\u0627\u062F\u0644", score: s, evidence: ev, confidence: n >= 3 ? "\u0628\u0627\u0644\u0627" : n === 2 ? "\u0645\u062A\u0648\u0633\u0637" : "\u067E\u0627\u06CC\u06CC\u0646" });
  }
  {
    const full = sig.get("X_IMP_ARB");
    const ub = sig.get("X_IMP_ARB_UB");
    if (full?.value) {
      out.push({ segment: "\u0622\u0631\u0628\u06CC\u062A\u0631\u0627\u0698 \u0648\u0627\u0631\u062F\u0627\u062A \u0686\u06CC\u0646", label: full.value.v > 0 ? "\u067E\u0646\u062C\u0631\u0647 \u0628\u0627\u0632" : "\u067E\u0646\u062C\u0631\u0647 \u0628\u0633\u062A\u0647", score: full.value.v, evidence: [`X_IMP_ARB=${f1(full.value.v, 0)} CNY/t`], confidence: "\u0645\u062A\u0648\u0633\u0637" });
    } else if (ub?.value) {
      const closed = ub.value.v < 0;
      out.push({
        segment: "\u0622\u0631\u0628\u06CC\u062A\u0631\u0627\u0698 \u0648\u0627\u0631\u062F\u0627\u062A \u0686\u06CC\u0646",
        label: closed ? "\u067E\u0646\u062C\u0631\u0647 \u0628\u0633\u062A\u0647" : "\u0646\u0627\u0645\u0639\u06CC\u0646 (\u067E\u0631\u06CC\u0645\u06CC\u0648\u0645 \u06CC\u0627\u0646\u06AF\u0634\u0627\u0646 \u0644\u0627\u0632\u0645 \u0627\u0633\u062A)",
        score: ub.value.v,
        evidence: [`\u06A9\u0631\u0627\u0646 \u0628\u0627\u0644\u0627 X_IMP_ARB_UB=${f1(ub.value.v, 0)} CNY/t (${ub.value.ts.slice(0, 10)})`],
        confidence: closed ? "\u0628\u0627\u0644\u0627" : "\u067E\u0627\u06CC\u06CC\u0646"
      });
    } else out.push({ segment: "\u0622\u0631\u0628\u06CC\u062A\u0631\u0627\u0698 \u0648\u0627\u0631\u062F\u0627\u062A \u0686\u06CC\u0646", label: "\u0646\u0627\u0645\u0639\u06CC\u0646", score: 0, evidence: ["\u062F\u0627\u062F\u0647 \u06A9\u0627\u0641\u06CC \u0646\u06CC\u0633\u062A"], confidence: "\u067E\u0627\u06CC\u06CC\u0646" });
  }
  {
    const ev = [];
    let s = 0;
    let n = 0;
    const dxy = stOf(da, cfg2, "DXY");
    if (dxy && dxy.z60 !== null) {
      n++;
      ev.push(`DXY z60=${f1(dxy.z60, 2)}\u060C \u039421=${f1(dxy.d21)}%`);
      s -= dxy.z60 > 1 ? 1 : dxy.z60 < -1 ? -1 : 0;
    }
    const br = stOf(da, cfg2, "BRENT");
    if (br && br.d21 !== null) {
      n++;
      ev.push(`BRENT \u039421=${f1(br.d21)}%`);
    }
    const eq = stOf(da, cfg2, "EQ_AA");
    if (eq && eq.d21 !== null) {
      n++;
      ev.push(`EQ_AA \u039421=${f1(eq.d21)}%`);
      s += eq.d21 > 0 ? 0.5 : -0.5;
    }
    const ust = stOf(da, cfg2, "UST10");
    if (ust && ust.d21 !== null) {
      n++;
      ev.push(`UST10 \u039421=${f1(ust.d21, 2)}`);
      s -= ust.d21 > 0 ? 0.5 : -0.5;
    }
    out.push({ segment: "\u06A9\u0644\u0627\u0646", label: n === 0 ? "\u0646\u0627\u0645\u0639\u06CC\u0646" : s >= 0.5 ? "risk-on" : s <= -0.5 ? "risk-off" : "\u062E\u0646\u062B\u06CC", score: s, evidence: ev, confidence: n >= 3 ? "\u0645\u062A\u0648\u0633\u0637" : "\u067E\u0627\u06CC\u06CC\u0646" });
  }
  return out;
}

// src/analysis/causal-graph.ts
var EDGE_STATUS_FA = {
  confirmed: "\u062A\u0623\u06CC\u06CC\u062F \u062A\u062C\u0631\u0628\u06CC (\u067E\u06CC\u0634\u200C\u0646\u06AF\u0631)",
  contemporaneous: "\u0647\u0645\u200C\u062D\u0631\u06A9\u062A\u06CC \u0647\u0645\u200C\u0632\u0645\u0627\u0646 (\u062C\u0647\u062A \u0646\u0627\u0645\u0634\u062E\u0635)",
  contradicted: "\u062E\u0644\u0627\u0641 \u0627\u0646\u062A\u0638\u0627\u0631",
  unconfirmed: "\u0641\u0631\u0636\u06CC\u0647\u0654 \u062A\u0623\u06CC\u06CC\u062F\u0646\u0634\u062F\u0647",
  insufficient: "\u0641\u0631\u0636\u06CC\u0647\u0654 \u062A\u0623\u06CC\u06CC\u062F\u0646\u0634\u062F\u0647 (\u062F\u0627\u062F\u0647\u0654 \u0646\u0627\u06A9\u0627\u0641\u06CC)",
  identity: "\u0631\u0627\u0628\u0637\u0647\u0654 \u062A\u0639\u0631\u06CC\u0641\u06CC"
};
function alignedChanges(a, b, window) {
  const mb = new Map(b.map((p) => [p.date, p.v]));
  const rows = a.filter((p) => mb.has(p.date)).map((p) => [p.date, p.v, mb.get(p.date)]);
  const w = rows.slice(-(window + 1));
  const ax = w.map((r) => r[1]);
  const by = w.map((r) => r[2]);
  const tx = (s) => s.every((v) => v > 0) ? logReturns(s) : diffs(s);
  return { x: tx(ax), y: tx(by), dates: w.slice(1).map((r) => r[0]) };
}
function seriesFor(id, da, sig) {
  const s = sig.get(id);
  if (s) return s.history.map(([date, v]) => ({ date, v, src: "CALC" }));
  return da.hist(id);
}
function testEdge(e, da, cfg2, sig) {
  const base = { ...e, status: "insufficient", n: 0, bestLag: null, rBest: null, pBest: null, r0: null, grangerP: null, partialR: null };
  if (e.kind === "identity") return { ...base, status: "identity" };
  const W = cfg2.windows;
  const win = Math.max(W.corr * 2, 250);
  const { x, y, dates } = alignedChanges(seriesFor(e.from, da, sig), seriesFor(e.to, da, sig), win);
  const ok = x.map((_, i) => isNum(x[i]) && isNum(y[i]));
  const xs = x.filter((_, i) => ok[i]);
  const ys = y.filter((_, i) => ok[i]);
  base.n = xs.length;
  if (xs.length < W.min_obs || !(std(xs) > 0) || !(std(ys) > 0)) return base;
  base.windowStart = dates[0];
  base.windowEnd = dates[dates.length - 1];
  const maxLag = Math.max(1, e.lag_days ?? W.granger_maxlag);
  const cc = crossCorr(xs, ys, Math.min(maxLag, W.granger_maxlag));
  base.r0 = cc[0].r;
  let best = cc[0];
  for (const c of cc) if (c.r !== null && (best.r === null || Math.abs(c.r) > Math.abs(best.r))) best = c;
  base.bestLag = best.lag;
  base.rBest = best.r;
  base.pBest = best.r !== null ? Math.min(1, corrPValue(best.r, best.n) * cc.length) : null;
  const g = granger(xs, ys, Math.min(maxLag, W.granger_maxlag));
  base.grangerP = g ? g.pValue : null;
  if (e.from !== "DXY" && e.to !== "DXY") {
    const dx = alignedChanges(seriesFor(e.from, da, sig), da.hist("DXY"), win);
    const dy = alignedChanges(seriesFor(e.to, da, sig), da.hist("DXY"), win);
    const mdx = new Map(dx.dates.map((d, i) => [d, dx.y[i]]));
    const md = new Map(dy.dates.map((d, i) => [d, dy.y[i]]));
    const rows = dates.map((d, i) => [x[i], y[i], mdx.get(d) ?? md.get(d)]).filter((r) => isNum(r[0]) && isNum(r[1]) && isNum(r[2]));
    if (rows.length >= W.min_obs) base.partialR = partialCorr(rows.map((r) => r[0]), rows.map((r) => r[1]), rows.map((r) => [r[2]]));
  }
  const expected = e.sign === "+" ? 1 : e.sign === "-" ? -1 : 0;
  const sig5 = base.pBest !== null && base.pBest < 0.05;
  const signOk = expected === 0 || best.r !== null && Math.sign(best.r) === expected;
  if (sig5 && !signOk) base.status = "contradicted";
  else if (sig5 && signOk && best.lag > 0 && base.grangerP !== null && base.grangerP < 0.05) base.status = "confirmed";
  else if (sig5 && signOk) base.status = "contemporaneous";
  else base.status = "unconfirmed";
  return base;
}
function buildGraph(da, cfg2, sig) {
  const tests = cfg2.causal_prior.map((e) => testEdge(e, da, cfg2, sig));
  const nodes = /* @__PURE__ */ new Set();
  tests.forEach((t) => {
    nodes.add(t.from);
    nodes.add(t.to);
  });
  const elements = [
    ...[...nodes].map((id) => ({ data: { id, label: id } })),
    ...tests.map((t, i) => ({
      data: {
        id: `ce${i}`,
        source: t.from,
        target: t.to,
        sign: t.sign,
        status: t.status,
        statusFa: EDGE_STATUS_FA[t.status],
        lag: t.bestLag,
        r: t.rBest,
        p: t.pBest,
        granger: t.grangerP,
        mech: t.mechanism,
        n: t.n
      }
    }))
  ];
  return { tests, elements };
}
function attribute(target, factors, da, cfg2, sig) {
  const W = cfg2.windows.attribution;
  const ts = seriesFor(target, da, sig);
  const fs = factors.map((f) => ({ id: f, s: seriesFor(f, da, sig) })).filter((f) => f.s.length > W / 2);
  const empty = { target, window: W, n: 0, r2: null, factors: [], actual5: null, actual21: null, resid5: null, resid21: null, units: "log-return", residDays: [], note: "\u062F\u0627\u062F\u0647\u0654 \u06A9\u0627\u0641\u06CC \u0628\u0631\u0627\u06CC \u0631\u06AF\u0631\u0633\u06CC\u0648\u0646 \u0646\u06CC\u0633\u062A" };
  if (ts.length < W / 2 || !fs.length) return empty;
  let dates = new Set(ts.map((p) => p.date));
  for (const f of fs) {
    const d = new Set(f.s.map((p) => p.date));
    dates = new Set([...dates].filter((x) => d.has(x)));
  }
  const dl = [...dates].sort().slice(-(W + 1));
  if (dl.length < 40) return empty;
  const pick = (s) => {
    const m = new Map(s.map((p) => [p.date, p.v]));
    return dl.map((d) => m.get(d));
  };
  const tx = (v) => v.every((x) => x > 0) ? logReturns(v) : diffs(v);
  const y = tx(pick(ts));
  const X = fs.map((f) => tx(pick(f.s)));
  const rows = y.map((_, i) => [y[i], ...X.map((c) => c[i])]).filter((r) => r.every(isNum));
  const o = ols(rows.map((r) => r.slice(1)), rows.map((r) => r[0]));
  if (!o) return empty;
  const sum = (a, k) => a.slice(-k).reduce((s, v) => s + v, 0);
  const sdR = std(o.resid);
  const out = {
    target,
    window: W,
    n: o.n,
    r2: o.r2,
    factors: fs.map((f, i) => ({ id: f.id, beta: o.beta[i + 1], se: o.se[i + 1], contrib5: o.beta[i + 1] * sum(X[i], 5), contrib21: o.beta[i + 1] * sum(X[i], 21) })),
    actual5: sum(y, 5),
    actual21: sum(y, 21),
    resid5: null,
    resid21: null,
    units: ts.every((p) => p.v > 0) ? "log-return" : "diff",
    start: dl[0],
    end: dl[dl.length - 1],
    residDays: o.resid.map((r, i) => ({ date: dl[i + 1], resid: r, z: sdR > 0 ? r / sdR : 0 })).filter((d) => Math.abs(d.z) >= 2).slice(-10),
    note: "\u0633\u0647\u0645 \u0622\u0645\u0627\u0631\u06CC (\u0631\u06AF\u0631\u0633\u06CC\u0648\u0646 \u063A\u0644\u062A\u0627\u0646 \u0631\u0648\u06CC \u062A\u063A\u06CC\u06CC\u0631\u0627\u062A \u0631\u0648\u0632\u0627\u0646\u0647)\u060C \u0646\u0647 \u0627\u062B\u0628\u0627\u062A \u0639\u0644\u0651\u06CC\u061B \u0639\u0631\u0636 \u0627\u0632 \u0645\u0628\u062F\u0623 \u062C\u0632\u0648 \u0628\u0627\u0642\u06CC\u0645\u0627\u0646\u062F\u0647 \u0627\u0633\u062A"
  };
  const fit5 = out.factors.reduce((s, f) => s + f.contrib5, 0);
  const fit21 = out.factors.reduce((s, f) => s + f.contrib21, 0);
  out.resid5 = out.actual5 - fit5;
  out.resid21 = out.actual21 - fit21;
  return out;
}

// src/analysis/news-tagger.ts
function anomalies(id, da, sig, win = 60) {
  const s = seriesFor(id, da, sig);
  if (s.length < win + 2) return [];
  const v = s.map((p) => p.v);
  const r = v.every((x) => x > 0) ? logReturns(v) : diffs(v);
  const out = [];
  for (let i = win; i < r.length; i++) {
    const w = r.slice(i - win, i).filter(isNum);
    const sd = std(w);
    if (sd > 0 && isNum(r[i]) && Math.abs(r[i] / sd) >= 2) out.push({ id, date: s[i + 1].date, z: r[i] / sd, change: r[i] });
  }
  return out;
}
var addDays = (d, k) => {
  const x = /* @__PURE__ */ new Date(`${d}T00:00:00Z`);
  x.setUTCDate(x.getUTCDate() + k);
  return x.toISOString().slice(0, 10);
};
function tagNews(items, cfg2, da, sig, attrs, days = 30) {
  const tax = cfg2.news_taxonomy.map((t) => ({ ...t, rx: new RegExp(t.re, "i") }));
  const cutoff = new Date(da.nowMs() - days * 864e5).toISOString().slice(0, 10);
  const anomCache = /* @__PURE__ */ new Map();
  const getAnom = (id) => {
    if (!anomCache.has(id)) anomCache.set(id, anomalies(id, da, sig));
    return anomCache.get(id) || [];
  };
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const n of items) {
    const ms = Date.parse(n.t);
    if (!Number.isFinite(ms)) continue;
    const date = new Date(ms).toISOString().slice(0, 10);
    if (date < cutoff) continue;
    const key = n.title.toLowerCase().slice(0, 70);
    if (seen.has(key)) continue;
    seen.add(key);
    const txt = `${n.title} ${n.summary || ""}`;
    const cats = tax.filter((t) => t.rx.test(txt));
    if (!cats.length) continue;
    const nodes = [...new Set(cats.flatMap((c) => c.nodes))];
    const anoms = nodes.flatMap((id) => getAnom(id).filter((a) => a.date >= addDays(date, -1) && a.date <= addDays(date, 3)));
    const explains = attrs.filter((a) => nodes.includes(a.target) && a.residDays.some((r) => r.date >= addDays(date, -1) && r.date <= addDays(date, 2))).map((a) => a.target);
    out.push({ date, title: n.title, src: n.src, url: n.url, categories: cats.map((c) => c.label), nodes, anomalies: anoms, explainsResidual: explains, label: "external" });
  }
  return out.sort((a, b) => a.date < b.date ? 1 : -1);
}
function categoryCounts(ev) {
  const c = {};
  for (const e of ev) for (const k of e.categories) c[k] = (c[k] || 0) + 1;
  return c;
}

// src/analysis/forecast/layers.ts
var modeOf = (v) => v.length && v.every((x) => x > 0) ? "log" : "level";
function curveLayer(id, h, da) {
  if (id !== "LME_CASH" && id !== "LME_3M") return null;
  const pts = [[0, "LME_CASH"], [63, "LME_3M"], [315, "LME_15M"]];
  const dec = da.val("LME_DEC27");
  const now = da.nowMs();
  if (dec) {
    const prompt = Date.UTC(2027, 11, 15);
    const td = Math.round((prompt - now) / 864e5 * (252 / 365));
    if (td > 0) pts.push([td, "LME_DEC27"]);
  }
  const vals = pts.map(([t, k]) => ({ t, q: da.val(k) })).filter((p) => p.q && p.q.fresh !== "SNAP" && p.q.fresh !== "STALE");
  if (vals.length < 2) return null;
  const d0 = vals[0].q.ts.slice(0, 10);
  if (vals.some((v) => Math.abs(Date.parse(v.q.ts.slice(0, 10)) - Date.parse(d0)) > 3 * 864e5)) return null;
  vals.sort((a2, b2) => a2.t - b2.t);
  const tenor = id === "LME_CASH" ? h : h + 63;
  if (tenor < vals[0].t || tenor > vals[vals.length - 1].t) return null;
  let i = 0;
  while (i < vals.length - 2 && vals[i + 1].t < tenor) i++;
  const a = vals[i];
  const b = vals[i + 1];
  const wgt = (tenor - a.t) / (b.t - a.t);
  const fwd = Math.exp(Math.log(a.q.v) * (1 - wgt) + Math.log(b.q.v) * wgt);
  return { name: "curve", center: Math.log(fwd), sigma: null, note: `\u0641\u0648\u0631\u0648\u0627\u0631\u062F \u062F\u0631\u0648\u0646\u200C\u06CC\u0627\u0628\u06CC\u200C\u0634\u062F\u0647 \u062F\u0631 \u062A\u0646\u0648\u0631 ${tenor} \u0631\u0648\u0632 \u0645\u0639\u0627\u0645\u0644\u0627\u062A\u06CC (${a.q.id}\u2192${b.q.id}\u060C ${d0}); \u0627\u0646\u062A\u0638\u0627\u0631 \u0631\u06CC\u0633\u06A9\u200C\u062E\u0646\u062B\u06CC \u0628\u0627\u0632\u0627\u0631\u060C \u0646\u0647 \u067E\u06CC\u0634\u200C\u0628\u06CC\u0646\u06CC` };
}
function statLayer(values, h) {
  if (values.length < 40) return null;
  const mode = modeOf(values);
  const x = mode === "log" ? values.map(Math.log) : values;
  const hw = holtDamped(x.slice(-250), h, 0.85);
  const r = mode === "log" ? logReturns(values) : diffs(values);
  const g = r.length >= 120 ? garch11(r.slice(-500)) : null;
  let sigma;
  let vnote;
  if (g) {
    sigma = Math.sqrt(garchTermVariance(g, h));
    vnote = `GARCH(1,1) \u03B1=${g.alpha.toFixed(2)} \u03B2=${g.beta.toFixed(2)}`;
  } else {
    const s = std(r.slice(-60).filter(isNum));
    sigma = s * Math.sqrt(h);
    vnote = "\u0646\u0648\u0633\u0627\u0646 \u0648\u0627\u0642\u0639\u06CC \u06F6\u06F0\u0631\u0648\u0632\u0647";
  }
  const last = x[x.length - 1];
  const center = hw ? last + 0.5 * (hw.forecast - last) : last;
  return { name: "stat", center, sigma, note: `Holt \u0645\u06CC\u0631\u0627\u0634\u0648\u0646\u062F\u0647 (\u06A9\u0648\u0686\u06A9\u200C\u0634\u062F\u0647 \u06F5\u06F0\u066A \u0628\u0647 \u0633\u0645\u062A \u06AF\u0627\u0645 \u062A\u0635\u0627\u062F\u0641\u06CC) + ${vnote}` };
}
function fundamentalLayer(target, driver, h, driverId) {
  if (!driver || driver.length < 80 || target.length < 80) return null;
  const md = new Map(driver.map((p) => [p.date, p.v]));
  const rows = target.filter((p) => md.has(p.date)).map((p) => ({ d: p.date, y: p.v, x: md.get(p.date) }));
  if (rows.length < 60 + h) return null;
  const mode = modeOf(rows.map((r) => r.y));
  const feat = [];
  const fwd = [];
  for (let t = 21; t < rows.length - h; t++) {
    const xchg = rows[t - 21].x > 0 ? Math.log(rows[t].x / rows[t - 21].x) : NaN;
    const ychg = mode === "log" ? Math.log(rows[t + h].y / rows[t].y) : rows[t + h].y - rows[t].y;
    if (isNum(xchg) && isNum(ychg)) {
      feat.push(xchg);
      fwd.push(ychg);
    }
  }
  if (feat.length < 40) return null;
  const o = ols(feat.map((f) => [f]), fwd);
  if (!o) return null;
  const tstat = o.beta[1] / (o.se[1] || Infinity);
  if (!(Math.abs(tstat) > 3)) return null;
  const n = rows.length - 1;
  const xNow = rows[n - 21].x > 0 ? Math.log(rows[n].x / rows[n - 21].x) : NaN;
  if (!isNum(xNow)) return null;
  const last = mode === "log" ? Math.log(rows[n].y) : rows[n].y;
  return { name: "fundamental", center: last + o.beta[0] + o.beta[1] * xNow, sigma: null, note: `\u0631\u06AF\u0631\u0633\u06CC\u0648\u0646 \u062A\u063A\u06CC\u06CC\u0631 ${h}\u0631\u0648\u0632\u0647 \u0631\u0648\u06CC \u062A\u063A\u06CC\u06CC\u0631 \u06F2\u06F1\u0631\u0648\u0632\u0647\u0654 ${driverId} (\u03B2=${o.beta[1].toFixed(3)}, t\u2248${tstat.toFixed(1)}\u060C \u0645\u0634\u0627\u0647\u062F\u0627\u062A \u0647\u0645\u200C\u067E\u0648\u0634\u0627\u0646)` };
}
function fundamentalDriver(cfg2, id) {
  const m = cfg2.fundamental_drivers;
  return m?.[id] ?? null;
}

// src/analysis/forecast/ensemble.ts
function ensemble(id, series, h, da, cfg2, skill = {}) {
  const v = series.map((p) => p.v);
  const st = statLayer(v, h);
  if (!st || !isNum(st.sigma)) return null;
  const mode = modeOf(v);
  const layers = [st];
  const cv = mode === "log" ? curveLayer(id, h, da) : null;
  if (cv) layers.push(cv);
  const drvId = fundamentalDriver(cfg2, id);
  const fu = drvId ? fundamentalLayer(series, da.hist(drvId), h, drvId) : null;
  if (fu) layers.push(fu);
  const prior = cfg2.ensemble_prior;
  const ws = layers.map((l) => (prior[l.name] ?? 0) * (skill[l.name] ?? 1));
  const W = ws.reduce((s, w) => s + w, 0) || 1;
  const center = layers.reduce((s, l, i) => s + ws[i] / W * l.center, 0);
  const disp = Math.sqrt(layers.reduce((s, l, i) => s + ws[i] / W * (l.center - center) ** 2, 0));
  const sigma = Math.sqrt(st.sigma ** 2 + disp ** 2);
  const out = { mode, spot: v[v.length - 1], center, sigma, layers: {}, disagreement: st.sigma > 0 ? disp / st.sigma : 0 };
  for (const name of ["curve", "stat", "fundamental"]) {
    const i = layers.findIndex((l) => l.name === name);
    out.layers[name] = i >= 0 ? { center: layers[i].center, sigma: layers[i].sigma ?? NaN, weight: ws[i] / W, note: layers[i].note } : null;
  }
  return out;
}
function quantilesOf(e, p = [0.1, 0.5, 0.9]) {
  return p.map((q2) => {
    const z = normInv(q2);
    return e.mode === "log" ? Math.exp(e.center + z * e.sigma) : e.center + z * e.sigma;
  });
}
function monteCarlo(assets, steps, cfg2, window = 250) {
  const k = assets.length;
  let dates = new Set(assets[0].series.map((p) => p.date));
  for (const a of assets.slice(1)) {
    const d = new Set(a.series.map((p) => p.date));
    dates = new Set([...dates].filter((x) => d.has(x)));
  }
  const dl = [...dates].sort().slice(-(window + 1));
  if (dl.length < 60) return null;
  const R = assets.map((a) => {
    const m = new Map(a.series.map((p) => [p.date, p.v]));
    const v = dl.map((d) => m.get(d));
    return v.every((x) => x > 0) ? logReturns(v) : diffs(v);
  });
  const modes = assets.map((a) => modeOf(a.series.map((p) => p.v)));
  const sd = R.map((r) => std(r.filter(isNum)));
  const C = Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_2, j) => {
    const xi = R[i];
    const xj = R[j];
    const mi = mean(xi);
    const mj = mean(xj);
    let s = 0;
    for (let t = 0; t < xi.length; t++) s += (xi[t] - mi) * (xj[t] - mj);
    return s / (xi.length - 1) / (sd[i] * sd[j]);
  }));
  const L = cholesky(C) || cholesky(C.map((r, i) => r.map((c, j) => i === j ? c : c * 0.98)));
  if (!L) return null;
  const spot = assets.map((a) => a.series[a.series.length - 1].v);
  const muStep = assets.map((a, i) => a.target ? (a.target.center - (modes[i] === "log" ? Math.log(spot[i]) : spot[i])) / steps : 0);
  const sdStep = assets.map((a, i) => a.target ? a.target.sigma / Math.sqrt(steps) : sd[i]);
  const N = cfg2.monte_carlo.paths;
  const rng = mulberry32(cfg2.monte_carlo.seed);
  const paths = assets.map(() => Array.from({ length: N }, () => new Float64Array(steps)));
  for (let p = 0; p < N; p++) {
    const cur = spot.map((s, i) => modes[i] === "log" ? Math.log(s) : s);
    for (let t = 0; t < steps; t++) {
      const z = Array.from({ length: k }, () => gaussian(rng));
      for (let i = 0; i < k; i++) {
        let e = 0;
        for (let j = 0; j <= i; j++) e += L[i][j] * z[j];
        cur[i] += muStep[i] + sdStep[i] * e;
        paths[i][p][t] = modes[i] === "log" ? Math.exp(cur[i]) : cur[i];
      }
    }
  }
  return {
    ids: assets.map((a) => a.id),
    steps,
    corr: C,
    n: dl.length - 1,
    terminal: (i, step) => paths[i].map((pa) => pa[Math.min(steps, step) - 1]),
    avgOver: (i, a, b) => paths[i].map((pa) => {
      let s = 0;
      let c = 0;
      for (let t = Math.max(1, a); t <= Math.min(steps, b); t++) {
        s += pa[t - 1];
        c++;
      }
      return c ? s / c : NaN;
    })
  };
}
var q3 = (a) => ({ p10: quantile(a, 0.1), p50: quantile(a, 0.5), p90: quantile(a, 0.9) });

// src/analysis/backtest.ts
function bandProbs(center, sigma, last, lrSigma, mode) {
  const x0 = mode === "log" ? Math.log(last) : last;
  const lo = x0 - lrSigma;
  const hi = x0 + lrSigma;
  const pLo = normCdf((lo - center) / sigma);
  const pHi = 1 - normCdf((hi - center) / sigma);
  return [pLo, 1 - pLo - pHi, pHi];
}
function backtest(id, series, cfg2, driver = null, driverId = "") {
  const B = cfg2.backtest;
  const res = { id, horizons: [], layersTested: driver ? ["stat", "fundamental"] : ["stat"], note: "\u0644\u0627\u06CC\u0647\u0654 \u0645\u0646\u062D\u0646\u06CC \u0642\u0627\u0628\u0644 \u0628\u06A9\u200C\u062A\u0633\u062A \u0646\u06CC\u0633\u062A (\u062A\u0627\u0631\u06CC\u062E\u0686\u0647\u0654 \u0645\u0646\u062D\u0646\u06CC \u0630\u062E\u06CC\u0631\u0647 \u0646\u0634\u062F\u0647)" };
  const n = series.length;
  for (const h of B.horizons) {
    const errs = [];
    const errsRW = [];
    let hit = 0;
    let dirN = 0;
    let cov = 0;
    let brier = 0;
    let cnt = 0;
    const origins = [];
    for (let t = B.min_train; t < n - h; t += B.step) origins.push(t);
    const use = origins.slice(-B.max_origins);
    for (const t of use) {
      const past = series.slice(0, t + 1);
      const v = past.map((p) => p.v);
      const st = statLayer(v, h);
      if (!st || !isNum(st.sigma)) continue;
      let center = st.center;
      if (driver) {
        const dPast = driver.filter((p) => p.date <= past[past.length - 1].date);
        const fu = fundamentalLayer(past, dPast, h, driverId);
        if (fu) {
          const wS = cfg2.ensemble_prior.stat ?? 1;
          const wF = cfg2.ensemble_prior.fundamental ?? 0;
          center = (wS * st.center + wF * fu.center) / (wS + wF);
        }
      }
      const mode = modeOf(v);
      const last = v[v.length - 1];
      const realized = series[t + h].v;
      const p50 = mode === "log" ? Math.exp(center) : center;
      const z = normInv(0.9);
      const lo = mode === "log" ? Math.exp(center - z * st.sigma) : center - z * st.sigma;
      const hi = mode === "log" ? Math.exp(center + z * st.sigma) : center + z * st.sigma;
      if (mode === "log") {
        errs.push(Math.abs(p50 / realized - 1));
        errsRW.push(Math.abs(last / realized - 1));
      } else {
        const sc = Math.abs(last) || 1;
        errs.push(Math.abs(p50 - realized) / sc);
        errsRW.push(Math.abs(last - realized) / sc);
      }
      const dm = Math.sign(p50 - last);
      const dr = Math.sign(realized - last);
      if (dm !== 0 && dr !== 0) {
        dirN++;
        if (dm === dr) hit++;
      }
      if (realized >= lo && realized <= hi) cov++;
      const r = mode === "log" ? logReturns(v) : diffs(v);
      const lr = std(r.slice(-250).filter(isNum)) * Math.sqrt(h);
      const probs = bandProbs(center, st.sigma, last, lr, mode);
      const xr = mode === "log" ? Math.log(realized) : realized;
      const x0 = mode === "log" ? Math.log(last) : last;
      const outcome = xr < x0 - lr ? 0 : xr > x0 + lr ? 2 : 1;
      brier += probs.reduce((s, p, i) => s + (p - (i === outcome ? 1 : 0)) ** 2, 0);
      cnt++;
    }
    const m = (a) => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
    const mape = m(errs);
    const mapeRW = m(errsRW);
    res.horizons.push({
      h,
      n: cnt,
      mape: mape !== null ? mape * 100 : null,
      mapeRW: mapeRW !== null ? mapeRW * 100 : null,
      skill: mape !== null && mapeRW ? 1 - mape / mapeRW : null,
      dirHit: dirN ? hit / dirN * 100 : null,
      coverage80: cnt ? cov / cnt * 100 : null,
      brier: cnt ? brier / cnt : null,
      firstOrigin: use.length ? series[use[0]].date : void 0,
      lastOrigin: use.length ? series[use[use.length - 1]].date : void 0
    });
  }
  return res;
}
function skillWeight(bt, h) {
  const row = bt?.horizons.reduce((best, r) => !best || Math.abs(r.h - h) < Math.abs(best.h - h) ? r : best, null);
  if (!row || row.skill === null || row.n < 10) return 1;
  return Math.min(1.5, Math.max(0.25, 1 + row.skill));
}

// src/analysis/scenarios.ts
var pctl = (h, p) => h.length >= 60 ? quantile(h.slice(-250).map((x) => x[1]), p) : NaN;
function buildScenarios(mc, h, lmeId, lmeSeries, sig, cfg2, marginOf) {
  const li = mc.ids.indexOf(lmeId);
  const ai = mc.ids.length > 1 ? 1 : -1;
  const fi = mc.ids.indexOf("USDCNY");
  if (li < 0) return null;
  const r = logReturns(lmeSeries.map((p) => p.v)).slice(-250).filter(isNum);
  if (r.length < 60) return null;
  const lr = std(r) * Math.sqrt(h);
  const spot = lmeSeries[lmeSeries.length - 1].v;
  const L = mc.terminal(li, h);
  const A = ai >= 0 ? mc.terminal(ai, h) : null;
  const F = fi >= 0 ? mc.terminal(fi, h) : null;
  const { inner, outer } = cfg2.scenario_sigma_bands;
  const defs = [
    ["tail-down", "\u062F\u064F\u0645 \u0646\u0632\u0648\u0644\u06CC", -Infinity, -outer],
    ["bear", "\u0646\u0632\u0648\u0644\u06CC", -outer, -inner],
    ["base", "\u067E\u0627\u06CC\u0647", -inner, inner],
    ["bull", "\u0635\u0639\u0648\u062F\u06CC", inner, outer],
    ["tail-up", "\u062F\u064F\u0645 \u0635\u0639\u0648\u062F\u06CC", outer, Infinity]
  ];
  const c3 = sig.get("X_C3");
  const c3p50 = c3 ? pctl(c3.history, 0.5) : NaN;
  const c3p80 = c3 ? pctl(c3.history, 0.8) : NaN;
  const c3max = c3 && c3.history.length ? Math.max(...c3.history.slice(-250).map((x) => x[1])) : NaN;
  const up1 = spot * Math.exp(inner * lr);
  const dn1 = spot * Math.exp(-inner * lr);
  const up2 = spot * Math.exp(outer * lr);
  const dn2 = spot * Math.exp(-outer * lr);
  const sp = `spot ${lmeId}=${spot.toFixed(1)} \u0648 \u03C3 \u0628\u0644\u0646\u062F\u0645\u062F\u062A ${h}\u0631\u0648\u0632\u0647=${(lr * 100).toFixed(1)}\u066A`;
  const meta = {
    "tail-down": {
      mech: "\u0641\u0631\u0648\u067E\u0627\u0634\u06CC \u0633\u0631\u06CC\u0639 \u0627\u0633\u06A9\u0648\u0626\u06CC\u0632 + \u0634\u0648\u06A9 \u062A\u0642\u0627\u0636\u0627/\u062F\u0644\u0627\u0631: \u062A\u062D\u0648\u06CC\u0644 \u0628\u0631\u0646\u062F\u0647\u0627\u06CC \u062C\u062F\u06CC\u062F \u0648 \u0622\u0632\u0627\u062F\u0633\u0627\u0632\u06CC \u0645\u0648\u062C\u0648\u062F\u06CC\u060C \u0647\u0645\u0631\u0627\u0647 \u0628\u0627 \u062A\u0642\u0648\u06CC\u062A \u062F\u0644\u0627\u0631",
      trig: isNum(c3p50) ? [{ id: "X_C3", op: "<", x: 0, why: "\u0628\u06A9\u200C\u0648\u0627\u0631\u0650\u06CC\u0634\u0646 \u0628\u0647 \u06A9\u0627\u0646\u062A\u0627\u0646\u06AF\u0648 \u0628\u0631\u06AF\u0631\u062F\u062F" }, { id: lmeId, op: "xb", x: dn2, why: `\u2212${outer}\u03C3 \u0627\u0632 ${sp}` }] : [],
      inv: [{ id: lmeId, op: "xa", x: dn1, why: `\u0628\u0627\u0632\u06AF\u0634\u062A \u0628\u0647 \u0628\u0627\u0644\u0627\u06CC \u2212${inner}\u03C3` }]
    },
    bear: {
      mech: "\u0622\u0631\u0627\u0645\u200C\u0634\u062F\u0646 \u0627\u0633\u06A9\u0648\u0626\u06CC\u0632 LME (\u0645\u062F\u0627\u062E\u0644\u0647\u0654 \u0628\u0648\u0631\u0633\u060C \u0648\u0631\u0648\u062F \u0641\u0644\u0632 \u062C\u062F\u06CC\u062F \u0628\u0647 \u0627\u0646\u0628\u0627\u0631) \u2192 \u0627\u0641\u062A \u0628\u06A9\u200C\u0648\u0627\u0631\u0650\u06CC\u0634\u0646 \u0648 \u0641\u0634\u0627\u0631 \u0646\u0632\u0648\u0644\u06CC \u0628\u0631 Cash",
      trig: isNum(c3p50) ? [{ id: "X_C3", op: "<", x: c3p50, why: `\u0632\u06CC\u0631 \u0645\u06CC\u0627\u0646\u0647\u0654 \u06CC\u06A9\u200C\u0633\u0627\u0644\u0647\u0654 X_C3 (${c3p50.toFixed(1)})` }] : [],
      inv: [{ id: lmeId, op: "xa", x: up1, why: `\u0639\u0628\u0648\u0631 \u0628\u0647 \u0628\u0627\u0644\u0627\u06CC +${inner}\u03C3 \u0627\u0632 ${sp}` }]
    },
    base: {
      mech: "\u0646\u0648\u0633\u0627\u0646 \u062F\u0631 \u0645\u062D\u062F\u0648\u062F\u0647: \u062A\u0646\u06AF\u06CC \u0646\u0632\u062F\u06CC\u06A9 \u0627\u062F\u0627\u0645\u0647 \u062F\u0627\u0631\u062F \u0627\u0645\u0627 \u0628\u0627 \u0645\u062F\u0627\u062E\u0644\u0627\u062A LME \u0648 \u0628\u0627\u0632\u06CC\u0627\u0628\u06CC \u0639\u0631\u0636\u0647 \u0645\u0647\u0627\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F",
      trig: [],
      inv: [{ id: lmeId, op: "xa", x: up1, why: `\u062E\u0631\u0648\u062C \u0627\u0632 \u0628\u0627\u0646\u062F \xB1${inner}\u03C3 (${sp})` }, { id: lmeId, op: "xb", x: dn1, why: `\u062E\u0631\u0648\u062C \u0627\u0632 \u0628\u0627\u0646\u062F \xB1${inner}\u03C3 (${sp})` }]
    },
    bull: {
      mech: "\u0627\u062F\u0627\u0645\u0647\u0654 \u062A\u0646\u06AF\u06CC \u0641\u06CC\u0632\u06CC\u06A9\u06CC: \u0645\u0648\u062C\u0648\u062F\u06CC LME \u0646\u0632\u0648\u0644\u06CC\u060C \u0627\u0628\u0637\u0627\u0644 \u0648\u0627\u0631\u0627\u0646\u062A \u0628\u0627\u0644\u0627 \u0648 \u0628\u06A9\u200C\u0648\u0627\u0631\u0650\u06CC\u0634\u0646 \u067E\u0627\u06CC\u062F\u0627\u0631 \u2192 \u0627\u0646\u062A\u0642\u0627\u0644 \u062A\u0646\u06AF\u06CC \u0628\u0647 3M",
      trig: isNum(c3p80) ? [{ id: "X_C3", op: ">", x: c3p80, why: `\u0628\u0627\u0644\u0627\u06CC \u0635\u062F\u06A9 \u06F8\u06F0 \u06CC\u06A9\u200C\u0633\u0627\u0644\u0647\u0654 X_C3 (${c3p80.toFixed(1)})` }] : [],
      inv: isNum(c3p50) ? [{ id: "X_C3", op: "xb", x: c3p50, why: `\u0639\u0628\u0648\u0631 X_C3 \u0628\u0647 \u0632\u06CC\u0631 \u0645\u06CC\u0627\u0646\u0647\u0654 \u06CC\u06A9\u200C\u0633\u0627\u0644\u0647 (${c3p50.toFixed(1)})` }] : []
    },
    "tail-up": {
      mech: "\u0627\u0633\u06A9\u0648\u0626\u06CC\u0632 \u0628\u06CC\u200C\u0646\u0638\u0645: \u0628\u06A9\u200C\u0648\u0627\u0631\u0650\u06CC\u0634\u0646 \u0641\u0631\u0627\u062A\u0631 \u0627\u0632 \u0628\u06CC\u0634\u06CC\u0646\u0647\u0654 \u06CC\u06A9\u200C\u0633\u0627\u0644\u0647 \u0648 \u0627\u062E\u062A\u0644\u0627\u0644 \u0639\u0631\u0636\u0647 (\u062A\u062D\u0631\u06CC\u0645/\u062E\u0627\u0645\u0648\u0634\u06CC)",
      trig: isNum(c3max) ? [{ id: "X_C3", op: ">", x: c3max, why: `\u0641\u0631\u0627\u062A\u0631 \u0627\u0632 \u0628\u06CC\u0634\u06CC\u0646\u0647\u0654 \u06CC\u06A9\u200C\u0633\u0627\u0644\u0647\u0654 X_C3 (${c3max.toFixed(1)})` }, { id: lmeId, op: "xa", x: up2, why: `+${outer}\u03C3` }] : [],
      inv: [{ id: lmeId, op: "xb", x: up1, why: `\u0628\u0627\u0632\u06AF\u0634\u062A \u0628\u0647 \u0632\u06CC\u0631 +${inner}\u03C3` }]
    }
  };
  const scen = defs.map(([key, name, lo, hi]) => {
    const idx = [];
    L.forEach((v, i) => {
      const x = Math.log(v / spot) / lr;
      if (x >= lo && x < hi) idx.push(i);
    });
    const pick = (arr) => arr && idx.length >= 30 ? q3(idx.map((i) => arr[i])) : null;
    const margins = A && F ? idx.map((i) => marginOf(L[i], A[i], F[i])) : null;
    return {
      key,
      name,
      band: [lo, hi],
      probability: idx.length / L.length,
      ranges: { [lmeId]: pick(L), [ai >= 0 ? mc.ids[ai] : "AO"]: pick(A), MARGIN: margins && margins.length >= 30 ? q3(margins) : null },
      mechanism: meta[key].mech,
      triggers: meta[key].trig,
      invalidation: meta[key].inv
    };
  });
  return { lrSigma: lr, scenarios: scen };
}
function evalRule(r, v, prev) {
  if (r.op === ">") return v > r.x;
  if (r.op === "<") return v < r.x;
  if (r.op === "xa") return prev !== void 0 && prev <= r.x && v > r.x;
  return prev !== void 0 && prev >= r.x && v < r.x;
}
function confidence(cfg2, inp) {
  const w = cfg2.confidence_weights;
  const reasons = [];
  const depth = Math.min(1, inp.nObs / 500);
  const quality = Math.max(0, Math.min(1, inp.quality)) * depth;
  if (inp.quality < 0.8) reasons.push(`\u06A9\u06CC\u0641\u06CC\u062A \u062F\u0627\u062F\u0647\u0654 \u0648\u0631\u0648\u062F\u06CC ${(inp.quality * 100).toFixed(0)}\u066A`);
  const agreement = inp.nLayers <= 1 ? 0.5 : Math.max(0, 1 - Math.min(1, inp.disagreement));
  if (inp.nLayers <= 1) reasons.push("\u0641\u0642\u0637 \u06CC\u06A9 \u0644\u0627\u06CC\u0647\u0654 \u0645\u062F\u0644 (\u0628\u062F\u0648\u0646 \u0627\u0639\u062A\u0628\u0627\u0631\u0633\u0646\u062C\u06CC \u0645\u062A\u0642\u0627\u0628\u0644)");
  else if (agreement < 0.7) reasons.push("\u0648\u0627\u06AF\u0631\u0627\u06CC\u06CC \u0628\u06CC\u0646 \u0644\u0627\u06CC\u0647\u200C\u0647\u0627\u06CC \u0645\u062F\u0644");
  let regime = inp.regimeStable ? 1 : 0.5;
  if (inp.breakFlag) {
    regime *= 0.5;
    reasons.push("\u0646\u0634\u0627\u0646\u0647\u0654 \u0634\u06A9\u0633\u062A \u0633\u0627\u062E\u062A\u0627\u0631\u06CC/\u062C\u0647\u0634 \u0646\u0648\u0633\u0627\u0646 (P8)");
  }
  if (!inp.regimeStable) reasons.push("\u062A\u063A\u06CC\u06CC\u0631 \u0631\u0698\u06CC\u0645 \u0627\u062E\u06CC\u0631");
  const skill = inp.skill === null ? 0.3 : Math.max(0, Math.min(1, 0.4 + 3 * inp.skill));
  if (inp.skill === null) reasons.push("\u0633\u0627\u0628\u0642\u0647\u0654 \u0628\u06A9\u200C\u062A\u0633\u062A \u06A9\u0627\u0641\u06CC \u0646\u06CC\u0633\u062A");
  else if (inp.skill <= 0) reasons.push("\u0645\u062F\u0644 \u062F\u0631 \u0628\u06A9\u200C\u062A\u0633\u062A \u0627\u0632 \u06AF\u0627\u0645 \u062A\u0635\u0627\u062F\u0641\u06CC \u0628\u0647\u062A\u0631 \u0646\u0628\u0648\u062F\u0647 \u0627\u0633\u062A");
  if (inp.nObs < 250) reasons.push(`\u062A\u0627\u0631\u06CC\u062E\u0686\u0647\u0654 \u06A9\u0648\u062A\u0627\u0647 (${inp.nObs} \u0631\u0648\u0632)`);
  const score = w.quality * quality + w.agreement * agreement + w.regime * regime + w.skill * skill;
  let level = score >= cfg2.confidence_cuts.high ? "\u0628\u0627\u0644\u0627" : score >= cfg2.confidence_cuts.medium ? "\u0645\u062A\u0648\u0633\u0637" : "\u067E\u0627\u06CC\u06CC\u0646";
  if (level === "\u0628\u0627\u0644\u0627" && (inp.skill === null || inp.skill <= 0.05 || inp.nLayers <= 1)) {
    level = "\u0645\u062A\u0648\u0633\u0637";
    reasons.push("\u0633\u0637\u062D \xAB\u0628\u0627\u0644\u0627\xBB \u0645\u0634\u0631\u0648\u0637 \u0628\u0647 \u0645\u0647\u0627\u0631\u062A \u0627\u062B\u0628\u0627\u062A\u200C\u0634\u062F\u0647 \u0648 \u062F\u0633\u062A\u200C\u06A9\u0645 \u062F\u0648 \u0644\u0627\u06CC\u0647 \u0627\u0633\u062A");
  }
  return { score, level, parts: { quality, agreement, regime, skill }, reasons };
}

// src/analysis/trader.ts
var aoUsdFin = (ao, frt) => ao + (frt ?? 0);
function buyPriceUsd(m, ref, fx, vat) {
  if (m.mode === "fixed") return m.fixed;
  const base = m.toUsd === "cny_exvat" ? ref / (1 + vat) / fx : ref;
  return m.mult * base + m.add;
}
function resolveBuy(da, cfg2, sig, missing, partial) {
  const T = cfg2.trader;
  const fob = T.buy_fob || {};
  const mode = fob.mode || "series";
  const valOf = (id) => id.startsWith("X_") ? sig().get(id)?.value ?? null : da.val(id);
  if (mode === "fixed") {
    const v = fob.fixed_usd_t;
    if (!isNum(v)) {
      missing.push({ id: "trader.buy_fob.fixed_usd_t", reason: "\u0642\u06CC\u0645\u062A FOB \u062B\u0627\u0628\u062A \u0642\u0631\u0627\u0631\u062F\u0627\u062F \u062A\u0639\u0631\u06CC\u0641 \u0646\u0634\u062F\u0647" });
      return { model: null, buy: null };
    }
    return {
      model: { mode: "fixed", ref: null, refIsSignal: false, toUsd: "none", mult: 1, add: 0, fixed: v, desc: "FOB \u062B\u0627\u0628\u062A \u0642\u0631\u0627\u0631\u062F\u0627\u062F (USD/t)" },
      buy: { id: "AO_FOB_FIXED", v, unit: "USD/t", ts: new Date(da.nowMs()).toISOString(), src: "CONFIG", fresh: "MAN", w: cfg2.quality_weights.MAN ?? 0.8, label: "assumption" }
    };
  }
  if (mode === "formula") {
    const f = fob.formula || {};
    if (!f.ref || !isNum(f.mult)) {
      missing.push({ id: "trader.buy_fob.formula", reason: "\u0645\u0631\u062C\u0639 (ref) \u0648 \u0636\u0631\u06CC\u0628 (mult) \u0641\u0631\u0645\u0648\u0644 \u06A9\u0627\u0631\u06AF\u0632\u0627\u0631 \u062A\u0639\u0631\u06CC\u0641 \u0646\u0634\u062F\u0647" });
      return { model: null, buy: null };
    }
    const r = valOf(f.ref);
    if (!r) {
      missing.push({ id: f.ref, reason: "\u0645\u0631\u062C\u0639 \u0641\u0631\u0645\u0648\u0644 \u062F\u0627\u062F\u0647 \u0646\u062F\u0627\u0631\u062F" });
      return { model: null, buy: null };
    }
    if (!/USD/.test(r.unit)) {
      missing.push({ id: f.ref, reason: "\u0645\u0631\u062C\u0639 \u0641\u0631\u0645\u0648\u0644 \u0628\u0627\u06CC\u062F \u062F\u0644\u0627\u0631\u06CC \u0628\u0627\u0634\u062F" });
      return { model: null, buy: null };
    }
    const add = isNum(f.add_usd_t) ? f.add_usd_t : 0;
    if (!isNum(f.add_usd_t)) partial.push("\u062C\u0632\u0621 \u062B\u0627\u0628\u062A \u0641\u0631\u0645\u0648\u0644 \u06A9\u0627\u0631\u06AF\u0632\u0627\u0631 (add_usd_t) \u062A\u0639\u0631\u06CC\u0641 \u0646\u0634\u062F\u0647\u061B \u0635\u0641\u0631 \u0641\u0631\u0636 \u0634\u062F");
    return { model: { mode: "formula", ref: f.ref, refIsSignal: f.ref.startsWith("X_"), toUsd: "none", mult: f.mult, add, fixed: null, desc: `mult \xD7 ${f.ref} + add` }, buy: r };
  }
  let ref = T.buy_ref;
  let buy = da.val(ref);
  let proxy = false;
  const minW = (cfg2.quality_weights.EOD ?? 1) * 0.6;
  if ((!buy || buy.w < minW) && T.buy_ref_fallback) {
    const fb = da.val(T.buy_ref_fallback);
    if (fb && (!buy || fb.w > buy.w)) {
      buy = fb;
      ref = T.buy_ref_fallback;
      proxy = true;
    }
  }
  if (!buy) {
    missing.push({ id: T.buy_ref, reason: "\u062F\u0627\u062F\u0647 \u0646\u062F\u0627\u0631\u062F" });
    return { model: null, buy: null };
  }
  const usd = /USD/.test(buy.unit);
  if (proxy) partial.push(`${T.buy_ref} \u062F\u0627\u062F\u0647 \u06CC\u0627 \u06A9\u06CC\u0641\u06CC\u062A \u06A9\u0627\u0641\u06CC \u0646\u062F\u0627\u0634\u062A\u061B ${ref} \u0628\u0647\u0639\u0646\u0648\u0627\u0646 \u062C\u0627\u0646\u0634\u06CC\u0646 (proxy) \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u0634\u062F \u2014 \u0631\u06CC\u0633\u06A9 \u0645\u0628\u0646\u0627${usd ? "" : "\u061B [\u0641\u0631\u0636] \u0628\u0631\u0627\u0628\u0631\u06CC \u0635\u0627\u062F\u0631\u0627\u062A\u06CC = \u0642\u06CC\u0645\u062A \u062F\u0627\u062E\u0644\u06CC \xF7 (\u06F1+VAT) \xF7 USDCNY"}`);
  return { model: { mode: proxy ? "proxy" : "series", ref, refIsSignal: false, toUsd: usd ? "none" : "cny_exvat", mult: 1, add: 0, fixed: null, desc: usd ? `${ref} (USD/t)` : `${ref} / (1+VAT) / USDCNY` }, buy };
}
function traderMargin(da, cfg2, overrides = {}) {
  const T = cfg2.trader;
  const P = new Params(cfg2);
  const missing = [];
  const partial = [];
  const num2 = (k, v) => isNum(overrides[k]) ? overrides[k] : v ?? null;
  const alpha = num2("alpha", P.get("smelt_ao_t_per_t").v);
  const vat = num2("vat", P.get("cn_vat").v);
  let sigs = null;
  const sig = () => sigs ||= new SignalEngine(da, cfg2).run(SIGNALS);
  const sell = da.val(T.sell_ref);
  if (!sell) missing.push({ id: T.sell_ref, reason: "\u062F\u0627\u062F\u0647 \u0646\u062F\u0627\u0631\u062F" });
  if (alpha === null) missing.push({ id: "smelt_ao_t_per_t", reason: "\u067E\u0627\u0631\u0627\u0645\u062A\u0631 \u0644\u0627\u0632\u0645" });
  const { model, buy } = resolveBuy(da, cfg2, sig, missing, partial);
  const needFx = model?.toUsd === "cny_exvat";
  const fx = da.val("USDCNY");
  if (needFx && !fx) missing.push({ id: "USDCNY", reason: "\u062F\u0627\u062F\u0647 \u0646\u062F\u0627\u0631\u062F" });
  if (needFx && vat === null) missing.push({ id: "cn_vat", reason: "\u067E\u0627\u0631\u0627\u0645\u062A\u0631 \u0644\u0627\u0632\u0645 (\u0641\u0642\u0637 \u0628\u0631\u0627\u06CC \u062A\u0628\u062F\u06CC\u0644 \u0642\u06CC\u0645\u062A \u06CC\u0648\u0627\u0646\u06CC)" });
  const res = {
    ok: false,
    missing,
    partial,
    sellRef: T.sell_ref,
    buyRef: model ? model.mode === "fixed" ? "AO_FOB_FIXED" : model.ref : T.buy_ref,
    buyModel: model,
    qp: { sell: T.sell_qp, buy: T.buy_qp },
    alpha,
    sellPrice: null,
    aluminaUsd: null,
    aluminaDelivered: null,
    grossSpread: null,
    costs: {},
    netSpread: null,
    greeks: null,
    risk: null,
    inputs: [sell, buy, needFx ? fx : null].filter(Boolean),
    history: [],
    decomp: [],
    financeRatePct: null
  };
  if (missing.length || !sell || !model || !buy || alpha === null) return res;
  const V = vat ?? 0;
  const FX = fx?.v ?? NaN;
  const c3 = da.val("LME_3M");
  let sellPrice = isNum(overrides.sell) ? overrides.sell : sell.v;
  if (!isNum(overrides.sell) && T.sell_qp === "M+1_avg" && c3 && Math.abs(Date.parse(c3.ts) - Date.parse(sell.ts)) < 3 * 864e5) {
    const now = new Date(da.nowMs());
    const mid = Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 15);
    const w = Math.min(1, Math.max(0, (mid - now.getTime()) / 864e5 * (252 / 365)) / 63);
    sellPrice = Math.exp(Math.log(sell.v) * (1 - w) + Math.log(c3.v) * w);
  }
  const aoUsd = isNum(overrides.ao_usd) ? overrides.ao_usd : buyPriceUsd(model, buy.v, FX, V);
  const frt = num2("alumina_freight_usd_t", T.alumina_freight_usd_t);
  if (frt === null) partial.push("alumina_freight_usd_t \u062A\u0639\u0631\u06CC\u0641 \u0646\u0634\u062F\u0647 (\u06F0 \u0641\u0631\u0636 \u0634\u062F)");
  const delivered = aoUsd + (frt ?? 0);
  const gross = sellPrice - alpha * delivered;
  const finDays = num2("finance_days", T.finance_days);
  const finSpread = num2("finance_spread_pct", T.finance_spread_pct);
  const fixedRate = num2("finance_rate_pct", T.finance_rate?.fixed_pct);
  let rate = null;
  if (T.finance_rate?.mode === "fixed" || isNum(overrides.finance_rate_pct)) {
    rate = fixedRate;
    if (rate === null) partial.push("\u0646\u0631\u062E \u062B\u0627\u0628\u062A \u062A\u0623\u0645\u06CC\u0646 \u0645\u0627\u0644\u06CC (finance_rate.fixed_pct) \u062A\u0639\u0631\u06CC\u0641 \u0646\u0634\u062F\u0647");
  } else {
    const ffr = da.val("US_FFR");
    if (ffr) {
      rate = ffr.v + (finSpread ?? 0);
      res.inputs.push(ffr);
      if (finSpread === null) partial.push("\u062D\u0627\u0634\u06CC\u0647\u0654 \u0628\u0627\u0646\u06A9 (finance_spread_pct) \u062A\u0639\u0631\u06CC\u0641 \u0646\u0634\u062F\u0647\u061B \u0646\u0631\u062E = EFFR");
    } else partial.push("US_FFR \u062F\u0627\u062F\u0647 \u0646\u062F\u0627\u0631\u062F\u061B \u0647\u0632\u06CC\u0646\u0647\u0654 \u0645\u0627\u0644\u06CC \u0634\u0646\u0627\u0648\u0631 \u0642\u0627\u0628\u0644 \u0645\u062D\u0627\u0633\u0628\u0647 \u0646\u06CC\u0633\u062A");
  }
  const finance = rate !== null && finDays !== null ? alpha * aoUsdFin(aoUsd, frt) * (rate / 100) * (finDays / 360) : null;
  res.financeRatePct = rate;
  const costs = {
    tolling: num2("tolling_fee_usd_t", T.tolling_fee_usd_t),
    logistics: num2("logistics_usd_t_al", T.logistics_usd_t_al),
    finance,
    hedge: num2("hedge_cost_usd_t", T.hedge_cost_usd_t)
  };
  for (const [k, v] of Object.entries(costs)) if (v === null) partial.push(`\u0647\u0632\u06CC\u0646\u0647\u0654 ${k} \u0646\u0627\u0645\u0639\u0644\u0648\u0645 (\u0627\u0632 \u0633\u0648\u062F \u062E\u0627\u0644\u0635 \u06A9\u0633\u0631 \u0646\u0634\u062F)`);
  const net = gross - Object.values(costs).reduce((s, v) => s + (v ?? 0), 0);
  const lmeLinked = model.mode === "formula" && !!model.ref && model.ref.startsWith("LME_");
  Object.assign(res, {
    ok: true,
    sellPrice,
    aluminaUsd: aoUsd,
    aluminaDelivered: delivered,
    grossSpread: gross,
    costs,
    netSpread: net,
    greeks: {
      lme1pct: 0.01 * sellPrice,
      lme1pctNet: lmeLinked ? 0.01 * sellPrice - alpha * 0.01 * (aoUsd - model.add) : null,
      ao1pct: -alpha * 0.01 * aoUsd,
      usdcny1pct: needFx ? alpha * (aoUsd - model.add) * (1 - 1 / 1.01) : 0,
      freight10: -alpha * 10
    }
  });
  const needRef = model.mode !== "fixed";
  const refHist = !needRef ? [] : model.refIsSignal ? sig().get(model.ref)?.history.map(([date, v]) => ({ date, v })) ?? [] : da.hist(model.ref);
  const mb = new Map(refHist.map((p) => [p.date, p.v]));
  const mf = new Map(da.hist("USDCNY").map((p) => [p.date, p.v]));
  const rows = [];
  for (const p of da.hist(T.sell_ref)) {
    const r = needRef ? mb.get(p.date) : NaN;
    const f = mf.get(p.date) ?? NaN;
    if (needRef && !isNum(r)) continue;
    if (needFx && !isNum(f)) continue;
    rows.push([p.date, p.v, r, f]);
  }
  const price = (r, f) => buyPriceUsd(model, r, f, V);
  res.history = rows.map((r) => [r[0], r[1] - alpha * (price(r[2], r[3]) + (frt ?? 0))]);
  if (rows.length >= 60) {
    const w = rows.slice(-61);
    const rs = logReturns(w.map((r) => r[1]));
    const rb = logReturns(w.map((r) => price(r[2], r[3])));
    const all = rows.slice(-250);
    const chg21 = (a) => {
      const o = [];
      for (let i = 21; i < a.length; i++) o.push(a[i] - a[i - 21]);
      return o;
    };
    const fxPath = needFx ? all.map((r) => alpha * price(buy.v, r[3])) : [];
    res.risk = {
      corr60: model.mode === "fixed" ? null : pearson(rs, rb),
      volSellAnn: std(rs) * Math.sqrt(252) * 100,
      volBuyAnn: std(rb) * Math.sqrt(252) * 100,
      qpMismatchUsd: std(chg21(all.map((r) => r[1]))),
      fxRiskUsd: needFx ? fxPath.length > 30 ? std(chg21(fxPath)) : null : 0,
      spreadVol21: std(chg21(res.history.slice(-250).map((r) => r[1])))
    };
  }
  for (const days of [5, 21]) {
    if (rows.length <= days) continue;
    const A = rows[rows.length - 1 - days];
    const Z = rows[rows.length - 1];
    const dLme = Z[1] - A[1];
    const dAoPrice = -alpha * (price(Z[2], A[3]) - price(A[2], A[3]));
    const dFx = needFx ? -alpha * (price(Z[2], Z[3]) - price(Z[2], A[3])) : 0;
    res.decomp.push({ days, from: A[0], to: Z[0], buyRef: res.buyRef, dLme, dAoPrice, dFx, total: dLme + dAoPrice + dFx });
  }
  return res;
}

// src/analysis/engine.ts
var ENGINE_VERSION = "1.0.0";
var MemoryForecastStore = class {
  rows = [];
  save(f) {
    this.rows.push({ ...f, rowid: this.rows.length + 1 });
  }
  exists(o, t, h) {
    return this.rows.some((r) => r.origin === o && r.target_id === t && r.h === h);
  }
  pending(asOf2) {
    return this.rows.filter((r) => r.realized === void 0 && r.target_date <= asOf2);
  }
  score(id, v, d) {
    const r = this.rows.find((x) => x.rowid === id);
    if (r) {
      r.realized = v;
      r.realized_date = d;
    }
  }
  summary() {
    return summarize(this.rows.filter((r) => r.realized !== void 0));
  }
};
function summarize(rows) {
  const g = /* @__PURE__ */ new Map();
  for (const r of rows) {
    const k = `${r.target_id}|${r.h}`;
    g.set(k, [...g.get(k) || [], r]);
  }
  return [...g.entries()].map(([k, a]) => {
    const [target_id, h] = k.split("|");
    const dir = a.filter((r) => Math.sign(r.p50 - r.spot) !== 0 && Math.sign(r.realized - r.spot) !== 0);
    const br = a.filter((r) => r.probs && r.lr_sigma);
    return {
      target_id,
      h: Number(h),
      n: a.length,
      mape: a.reduce((s, r) => s + Math.abs(r.p50 / r.realized - 1), 0) / a.length * 100,
      dirHit: dir.length ? dir.filter((r) => Math.sign(r.p50 - r.spot) === Math.sign(r.realized - r.spot)).length / dir.length * 100 : NaN,
      coverage: a.filter((r) => r.realized >= r.p10 && r.realized <= r.p90).length / a.length * 100,
      brier: br.length ? br.reduce((s, r) => {
        const x = Math.log(r.realized / r.spot);
        const o = x < -r.lr_sigma ? 0 : x > r.lr_sigma ? 2 : 1;
        return s + r.probs.reduce((t, p, i) => t + (p - (i === o ? 1 : 0)) ** 2, 0);
      }, 0) / br.length : null
    };
  });
}
function addTradingDays(d, n) {
  const x = /* @__PURE__ */ new Date(`${d}T00:00:00Z`);
  let k = 0;
  while (k < n) {
    x.setUTCDate(x.getUTCDate() + 1);
    if (x.getUTCDay() !== 0 && x.getUTCDay() !== 6) k++;
  }
  return x.toISOString().slice(0, 10);
}
var LICENSED = /^(BBG|SMM|PLATTS|FASTMARKETS|CSV)/i;
var InsightEngine = class {
  constructor(ds, cfg2, store = new MemoryForecastStore(), notify) {
    this.ds = ds;
    this.cfg = cfg2;
    this.store = store;
    this.notify = notify;
  }
  ds;
  cfg;
  store;
  notify;
  cache = null;
  btCache = /* @__PURE__ */ new Map();
  prevVals = /* @__PURE__ */ new Map();
  lastRegimes = /* @__PURE__ */ new Map();
  regimeChangedAt = /* @__PURE__ */ new Map();
  fired = /* @__PURE__ */ new Map();
  dataKey() {
    const ids = Object.keys(this.ds.instruments());
    return ids.map((id) => {
      const q2 = this.ds.latest(id);
      return `${id}:${q2.map((x) => `${x.src}@${x.ts}=${x.v}`).join(",")}`;
    }).join("|") + `|n${this.ds.news(300).length}`;
  }
  state(force = false) {
    const key = this.dataKey();
    const minAge = (this.cfg.recompute_seconds ?? 60) * 1e3;
    if (!force && this.cache && this.cache.key === key && Date.now() - this.cache.at < minAge * 10) return this.cache.state;
    if (!force && this.cache && Date.now() - this.cache.at < minAge) return this.cache.state;
    const st = this.compute();
    this.cache = { key, at: Date.now(), state: st };
    return st;
  }
  compute() {
    const cfg2 = this.cfg;
    const da = new DataAccess(this.ds, cfg2);
    const now = da.nowMs();
    const asOf2 = new Date(now).toISOString().slice(0, 10);
    const inst = this.ds.instruments();
    const base = {};
    const dataHealth = [];
    const licenseNotes = /* @__PURE__ */ new Set();
    for (const id of Object.keys(inst)) {
      const v = da.val(id);
      const h = da.hist(id);
      base[id] = { value: v, stats: seriesStats(h.map((p) => [p.date, p.v]), cfg2) };
      dataHealth.push({ id, unit: String(inst[id].unit || ""), fresh: v ? v.fresh : "NA", w: v ? v.w : 0, ts: v ? v.ts : null, src: v ? v.src : null, div: !!v?.div, histN: h.length, note: v?.note });
      if (v && LICENSED.test(v.src)) licenseNotes.add(`${id} \u0627\u0632 \u0645\u0646\u0628\u0639 ${v.src} \u0627\u0633\u062A\u061B \u0641\u0642\u0637 \u0631\u0648\u06CC \u0647\u0645\u06CC\u0646 \u0645\u0627\u0634\u06CC\u0646 \u0642\u0627\u0628\u0644 \u0627\u0633\u062A\u0641\u0627\u062F\u0647 (P10)`);
    }
    const se = new SignalEngine(da, cfg2);
    const sig = se.run(SIGNALS);
    const regimes = computeRegimes(da, cfg2, sig);
    for (const r of regimes) {
      const prev = this.lastRegimes.get(r.segment);
      if (prev !== void 0 && prev !== r.label) this.regimeChangedAt.set(r.segment, now);
      this.lastRegimes.set(r.segment, r.label);
    }
    const graph = buildGraph(da, cfg2, sig);
    const attribution = Object.entries(cfg2.attribution_factors).map(([t, fs]) => attribute(t, fs, da, cfg2, sig));
    const events = tagNews(this.ds.news(300), cfg2, da, sig, attribution);
    const forecasts = [];
    const ens = {};
    const backtests = [];
    for (const id of cfg2.forecast_targets) {
      const s = sig.get(id) ? sig.get(id).history.map(([date, v2]) => ({ date, v: v2, src: "CALC" })) : da.hist(id);
      const v = da.val(id) ?? sig.get(id)?.value ?? null;
      if (s.length < 60 || !v) continue;
      const lastDate = s[s.length - 1].date;
      const drvId = fundamentalDriver(cfg2, id);
      const btKey = `${id}|${lastDate}|${s.length}`;
      let bt = this.btCache.get(btKey);
      if (!bt) {
        bt = backtest(id, s, cfg2, drvId ? da.hist(drvId) : null, drvId || "");
        this.btCache.set(btKey, bt);
      }
      backtests.push(bt);
      ens[id] = {};
      const stats = seriesStats(s.map((p) => [p.date, p.v]), cfg2);
      for (const hz of cfg2.horizons) {
        const skill = { stat: skillWeight(bt, hz.h), fundamental: skillWeight(bt, hz.h) };
        const e = ensemble(id, s, hz.h, da, cfg2, skill);
        ens[id][hz.h] = e;
        if (!e) continue;
        const [p10, p50, p90] = quantilesOf(e);
        const btRow = bt.horizons.reduce((b, r) => !b || Math.abs(r.h - hz.h) < Math.abs(b.h - hz.h) ? r : b, null);
        const regStable = !regimes.some((r) => (this.regimeChangedAt.get(r.segment) ?? 0) > now - 10 * 864e5);
        const conf = confidence(cfg2, { quality: v.w, disagreement: e.disagreement, regimeStable: regStable, breakFlag: !!stats?.breakFlag, skill: btRow && btRow.n >= 10 ? btRow.skill : null, nObs: s.length, nLayers: Object.values(e.layers).filter(Boolean).length });
        const probUp = e.mode === "log" ? 1 - normCdfSafe((Math.log(e.spot) - e.center) / e.sigma) : 1 - normCdfSafe((e.spot - e.center) / e.sigma);
        forecasts.push({ id, unit: v.unit, h: hz.h, horizon: hz.label, origin: lastDate, spot: e.spot, p10, p50, p90, layers: e.layers, confidence: conf, probUp });
        if (!this.store.exists(lastDate, id, hz.h)) {
          this.store.save({ made_at: (/* @__PURE__ */ new Date()).toISOString(), origin: lastDate, target_id: id, h: hz.h, target_date: addTradingDays(lastDate, hz.h), p10, p50, p90, spot: e.spot });
        }
      }
    }
    for (const f of this.store.pending(asOf2)) {
      const s = sig.get(f.target_id) ? sig.get(f.target_id).history.map(([date, v]) => ({ date, v })) : da.hist(f.target_id);
      const real = s.filter((p) => p.date <= f.target_date).pop();
      if (real && real.date >= addTradingDays(f.target_date, -2)) this.store.score(f.rowid, real.v, real.date);
    }
    const P = new Params(cfg2);
    const alpha = P.get("smelt_ao_t_per_t").v;
    const vat = P.get("cn_vat").v;
    const trader = traderMargin(da, cfg2);
    const sellId = cfg2.trader.sell_ref;
    const hS = 63;
    let scenarios = null;
    const traderForecast = [];
    const bm = trader.buyModel;
    const refSell = !!bm && bm.mode !== "fixed" && bm.ref === sellId;
    const aoId = bm && bm.mode !== "fixed" && bm.ref && !refSell ? bm.ref : "SHFE_AO";
    const aoSeries = bm?.refIsSignal && aoId === bm.ref ? sig.get(aoId)?.history.map(([date, v]) => ({ date, v, src: "CALC" })) ?? [] : da.hist(aoId);
    const mcAssets = [
      { id: sellId, series: da.hist(sellId), target: ens[sellId]?.[hS] ?? null },
      { id: aoId, series: aoSeries, target: ens[aoId]?.[hS] ?? null },
      { id: "USDCNY", series: da.hist("USDCNY"), target: ens.USDCNY?.[hS] ?? null }
    ];
    if (mcAssets.every((a) => a.series.length >= 60) && alpha !== null && bm && (bm.toUsd === "none" || vat !== null)) {
      const mc = monteCarlo(mcAssets, hS, cfg2);
      if (mc) {
        const frt = cfg2.trader.alumina_freight_usd_t ?? 0;
        const marginOf = (l, ao, fx) => l - alpha * (buyPriceUsd(bm, refSell ? l : ao, fx, vat ?? 0) + frt);
        const sc = buildScenarios(mc, hS, sellId, da.hist(sellId), sig, cfg2, marginOf);
        if (sc) {
          scenarios = { target: sellId, h: hS, lrSigma: sc.lrSigma, items: sc.scenarios };
          const sl = da.hist(sellId);
          const last = sl[sl.length - 1];
          const probs = [
            sc.scenarios.filter((x) => x.band[1] <= -cfg2.scenario_sigma_bands.inner).reduce((s, x) => s + x.probability, 0),
            sc.scenarios.find((x) => x.key === "base")?.probability ?? 0,
            sc.scenarios.filter((x) => x.band[0] >= cfg2.scenario_sigma_bands.inner).reduce((s, x) => s + x.probability, 0)
          ];
          const tq = q3(mc.terminal(0, hS));
          if (!this.store.exists(last.date, `SCEN:${sellId}`, hS)) this.store.save({ made_at: (/* @__PURE__ */ new Date()).toISOString(), origin: last.date, target_id: `SCEN:${sellId}`, h: hS, target_date: addTradingDays(last.date, hS), ...tq, spot: last.v, probs, lr_sigma: sc.lrSigma });
        }
        for (const hz of cfg2.horizons.filter((x) => x.h <= hS)) {
          const L = mc.terminal(0, hz.h);
          const A = mc.terminal(1, hz.h);
          const F = mc.terminal(2, hz.h);
          traderForecast.push({ h: hz.h, label: hz.label, margin: q3(L.map((l, i) => marginOf(l, A[i], F[i]))) });
        }
      }
    }
    const traderDecomp = [5, 21].map((d) => trader.decomp.find((x) => x.days === d) ?? null);
    const votes = [];
    const edgeW = (from, to) => {
      const t = graph.tests.find((e) => e.from === from && e.to === to);
      return t ? { confirmed: 1, contemporaneous: 0.6, contradicted: 0, unconfirmed: 0.3, insufficient: 0.2, identity: 1 }[t.status] : 0.2;
    };
    const lme = regimes.find((r) => r.segment === "\u0633\u0627\u062E\u062A\u0627\u0631 LME");
    if (lme && lme.label !== "\u0646\u0627\u0645\u0639\u06CC\u0646") votes.push({ source: "\u0631\u0698\u06CC\u0645 \u0633\u0627\u062E\u062A\u0627\u0631 LME", dir: lme.label === "\u062A\u0646\u06AF" ? 1 : lme.label === "\u0645\u0627\u0632\u0627\u062F" ? -1 : 0, weight: lme.confidence === "\u0628\u0627\u0644\u0627" ? 1 : lme.confidence === "\u0645\u062A\u0648\u0633\u0637" ? 0.6 : 0.3, why: lme.evidence.join("\u061B ") });
    const f21 = forecasts.find((f) => f.id === sellId && f.h === 21);
    if (f21) votes.push({ source: "\u0622\u0646\u0633\u0627\u0645\u0628\u0644 \u0622\u0645\u0627\u0631\u06CC/\u0628\u0646\u06CC\u0627\u062F\u06CC", dir: Math.sign(f21.p50 - f21.spot), weight: f21.confidence.score, why: `P50(1M)=${f21.p50.toFixed(1)} \u062F\u0631 \u0628\u0631\u0627\u0628\u0631 spot=${f21.spot.toFixed(1)}` });
    const c3 = sig.get("X_C3")?.value;
    if (c3) votes.push({ source: "\u0645\u0646\u062D\u0646\u06CC (\u0628\u06A9\u200C\u0648\u0627\u0631\u0650\u06CC\u0634\u0646 \u2192 \u0647\u0645\u06AF\u0631\u0627\u06CC\u06CC Cash \u0628\u0647 3M)", dir: -Math.sign(c3.v), weight: 0.6 * c3.w, why: `X_C3=${c3.v.toFixed(1)} USD/t` });
    const dxy = base.DXY?.stats;
    if (dxy && dxy.d21 !== null) votes.push({ source: "\u062F\u0644\u0627\u0631 (DXY\u2192LME)", dir: -Math.sign(dxy.d21), weight: 0.5 * edgeW("DXY", "LME_3M"), why: `DXY \u039421=${dxy.d21.toFixed(2)}%` });
    const net = votes.reduce((s, v) => s + v.dir * v.weight, 0);
    const conflict = votes.some((v) => v.dir > 0 && v.weight > 0.2) && votes.some((v) => v.dir < 0 && v.weight > 0.2);
    const rules = [];
    for (const s of scenarios?.items || []) for (const r of s.invalidation) rules.push({ ...r, source: `\u0627\u0628\u0637\u0627\u0644 \u0633\u0646\u0627\u0631\u06CC\u0648\u06CC ${s.name}` });
    for (const id of ["X_IMP_ARB", "X_IMP_ARB_UB"]) if (sig.get(id)?.value) {
      rules.push({ id, op: "xa", x: 0, why: "\u0628\u0627\u0632 \u0634\u062F\u0646 \u067E\u0646\u062C\u0631\u0647\u0654 \u0648\u0627\u0631\u062F\u0627\u062A", source: "\u0622\u0633\u062A\u0627\u0646\u0647\u0654 \u06A9\u0644\u06CC\u062F\u06CC" });
      rules.push({ id, op: "xb", x: 0, why: "\u0628\u0633\u062A\u0647 \u0634\u062F\u0646 \u067E\u0646\u062C\u0631\u0647\u0654 \u0648\u0627\u0631\u062F\u0627\u062A", source: "\u0622\u0633\u062A\u0627\u0646\u0647\u0654 \u06A9\u0644\u06CC\u062F\u06CC" });
    }
    const cwr = sig.get("X_CWR");
    if (cwr?.value && cwr.history.length >= 60) {
      const p80 = [...cwr.history.slice(-250).map((x) => x[1])].sort((a, b) => a - b)[Math.floor(0.8 * Math.min(250, cwr.history.length))];
      rules.push({ id: "X_CWR", op: "xa", x: p80, why: `\u0635\u062F\u06A9 \u06F8\u06F0 \u06CC\u06A9\u200C\u0633\u0627\u0644\u0647 CWR (${p80.toFixed(1)}\u066A)`, source: "\u0622\u0633\u062A\u0627\u0646\u0647\u0654 \u06A9\u0644\u06CC\u062F\u06CC" });
    }
    if (trader.ok) {
      rules.push({ id: "TRADER_GROSS", op: "xb", x: 0, why: "\u0645\u0646\u0641\u06CC \u0634\u062F\u0646 \u0627\u0633\u067E\u0631\u062F \u062A\u0628\u062F\u06CC\u0644 \u0646\u0627\u062E\u0627\u0644\u0635", source: "\u062D\u0627\u0634\u06CC\u0647\u0654 \u0645\u0639\u0627\u0645\u0644\u0647\u200C\u06AF\u0631" });
    }
    {
      const seen = /* @__PURE__ */ new Set();
      for (let i = rules.length - 1; i >= 0; i--) {
        const k = `${rules[i].id}|${rules[i].op}|${rules[i].x.toFixed(4)}`;
        if (seen.has(k)) rules.splice(i, 1);
        else seen.add(k);
      }
    }
    void this.checkAlerts(rules, { ...Object.fromEntries([...sig.values()].filter((s) => s.value).map((s) => [s.id, s.value.v])), ...Object.fromEntries(Object.entries(base).filter(([, b]) => b.value).map(([k, b]) => [k, b.value.v])), TRADER_GROSS: trader.grossSpread ?? NaN });
    return {
      version: ENGINE_VERSION,
      generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
      asOf: new Date(now).toISOString(),
      dataHealth,
      base,
      signals: [...sig.values()],
      regimes,
      graph,
      attribution,
      events,
      eventCounts: categoryCounts(events),
      forecasts,
      scenarios,
      trader,
      traderForecast,
      traderDecomp,
      backtests,
      trackRecord: this.store.summary(),
      votes: { target: sellId, votes, net, conflict, rule: "\u062C\u0645\u0639 \u0648\u0632\u0646\u06CC \u062C\u0647\u062A\u200C\u0647\u0627\u061B \u0648\u0632\u0646 = \u06A9\u06CC\u0641\u06CC\u062A \u062F\u0627\u062F\u0647 \xD7 \u062A\u0623\u06CC\u06CC\u062F \u062A\u062C\u0631\u0628\u06CC \xD7 \u0645\u0647\u0627\u0631\u062A \u062A\u0627\u0631\u06CC\u062E\u06CC. \u062F\u0631 \u0635\u0648\u0631\u062A \u0648\u062C\u0648\u062F \u0631\u0623\u06CC \u0645\u062E\u0627\u0644\u0641 \u0628\u0627 \u0648\u0632\u0646 > \u06F0\u066B\u06F2\u060C \u062A\u0639\u0627\u0631\u0636 \u0627\u0639\u0644\u0627\u0645 \u0645\u06CC\u200C\u0634\u0648\u062F" },
      rules,
      params: P.all(),
      licenseNotes: [...licenseNotes]
    };
  }
  async checkAlerts(rules, vals) {
    if (!this.cfg.alerts?.enabled || !this.notify) {
      for (const [k, v] of Object.entries(vals)) this.prevVals.set(k, v);
      return;
    }
    const cool = (this.cfg.alerts.cooldown_minutes ?? 60) * 6e4;
    for (const r of rules) {
      const v = vals[r.id];
      if (!isNum(v)) continue;
      const prev = this.prevVals.get(r.id);
      const key = `${r.id}|${r.op}|${r.x.toFixed(4)}`;
      if (evalRule(r, v, prev) && Date.now() - (this.fired.get(key) ?? 0) > cool && prev !== void 0) {
        this.fired.set(key, Date.now());
        await this.notify(`ALX Insight \xB7 ${r.source}: ${r.id} ${r.op} ${r.x.toFixed(2)} (\u0627\u06A9\u0646\u0648\u0646 ${v.toFixed(2)}) \u2014 ${r.why}`);
      }
    }
    for (const [k, v] of Object.entries(vals)) this.prevVals.set(k, v);
  }
};
function normCdfSafe(x) {
  if (!Number.isFinite(x)) return x > 0 ? 1 : 0;
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const d = 0.3989423 * Math.exp(-x * x / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return x > 0 ? 1 - p : p;
}

// src/analysis/report.ts
var buildEvidence = (s, cfg2 = {}) => {
  const freshCounts = {};
  s.dataHealth.forEach((d) => {
    freshCounts[d.fresh] = (freshCounts[d.fresh] || 0) + 1;
  });
  const { scenario_sigma_bands, horizons, windows, confidence_cuts } = cfg2;
  return { meta: { version: s.version, generatedAt: s.generatedAt, asOf: s.asOf }, config: { scenario_sigma_bands, horizons, windows, confidence_cuts }, derived: { freshCounts, nInstruments: s.dataHealth.length }, state: s };
};
var FRESH_FA = { LIVE: "\u0632\u0646\u062F\u0647", EOD: "\u067E\u0627\u06CC\u0627\u0646 \u0631\u0648\u0632", LAST: "\u0622\u062E\u0631\u06CC\u0646 \u0645\u0639\u0627\u0645\u0644\u0647", DLY: "\u062A\u0623\u062E\u06CC\u0631\u06CC", MAN: "\u062F\u0633\u062A\u06CC", STALE: "\u06A9\u0647\u0646\u0647", SNAP: "\u0628\u0631\u0634 \u0641\u0627\u06CC\u0644", SIM: "\u0634\u0628\u06CC\u0647\u200C\u0633\u0627\u0632", MIS: "\u0646\u0627\u0647\u0645\u200C\u062A\u0627\u0631\u06CC\u062E", NA: "\u0628\u062F\u0648\u0646 \u062F\u0627\u062F\u0647" };
var LBL = { fact: "[\u0648\u0627\u0642\u0639\u06CC\u062A \u062F\u0627\u062F\u0647]", inference: "[\u0627\u0633\u062A\u0646\u0628\u0627\u0637 \u062A\u062D\u0644\u06CC\u0644\u06CC]", assumption: "[\u0641\u0631\u0636/\u067E\u0627\u0631\u0627\u0645\u062A\u0631]", external: "[\u062F\u0627\u0646\u0634 \u0628\u06CC\u0631\u0648\u0646\u06CC \u2014 \u0646\u06CC\u0627\u0632 \u0628\u0647 \u062A\u0623\u06CC\u06CC\u062F]" };
function fmt(v, d = 1) {
  if (typeof v !== "number" || !Number.isFinite(v)) return "\u2014";
  return v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
}
var dp = (unit, v) => /%|ratio/.test(unit) ? Math.abs(v) < 10 ? 2 : 1 : /CNY|USD|t$|^t$|IRT/.test(unit) && Math.abs(v) >= 100 ? 0 : Math.abs(v) < 10 ? 3 : 1;
var tag = (t) => `\u27E6${t.id} \xB7 ${t.ts.slice(0, 10)} \xB7 ${t.src} \xB7 ${t.fresh}\u27E7`;
var tv = (t, d) => t ? `${fmt(t.v, d ?? dp(t.unit, t.v))} ${t.unit} ${tag(t)}` : "\u0634\u0648\u0627\u0647\u062F \u06A9\u0627\u0641\u06CC \u0646\u06CC\u0633\u062A";
var warn = (t) => !t ? "" : t.fresh === "STALE" || t.fresh === "SNAP" || t.fresh === "MIS" ? ` \u26A0\uFE0F ${FRESH_FA[t.fresh]}` : t.div ? " \u26A0\uFE0F \u0627\u062E\u062A\u0644\u0627\u0641 \u0645\u0646\u0627\u0628\u0639 (DIV)" : "";
var q = (x, d = 0) => x ? `${fmt(x.p10, d)} / ${fmt(x.p50, d)} / ${fmt(x.p90, d)}` : "\u2014";
function renderMarkdown(p) {
  const s = p.state;
  const S = (id) => s.signals.find((x) => x.id === id);
  const B = (id) => s.base[id]?.value ?? null;
  const st = (id) => s.base[id]?.stats ?? null;
  const reg = (seg) => s.regimes.find((r) => r.segment === seg);
  const L = [];
  const push = (...x) => L.push(...x);
  const sell = s.trader.sellRef;
  const f = (id, h) => s.forecasts.find((x) => x.id === id && x.h === h);
  const conf = f(sell, 21)?.confidence;
  push(
    `# \u06AF\u0632\u0627\u0631\u0634 \u062A\u062D\u0644\u06CC\u0644 \u0648 \u0686\u0634\u0645\u200C\u0627\u0646\u062F\u0627\u0632 \u0622\u0644\u0648\u0645\u06CC\u0646\u0627/\u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 \u2014 ALX Insight Engine`,
    "",
    `> \u062A\u0627\u0631\u06CC\u062E \u0645\u0628\u0646\u0627: \`${s.asOf.slice(0, 16)}Z\` \xB7 \u0646\u0633\u062E\u0647\u0654 \u0645\u0648\u062A\u0648\u0631 ${s.version} \xB7 \u0631\u0648\u0627\u06CC\u062A \u0642\u0627\u0639\u062F\u0647\u200C\u0645\u062D\u0648\u0631 (\u0628\u062F\u0648\u0646 \u0645\u062F\u0644 \u0632\u0628\u0627\u0646\u06CC) \xB7 \u0642\u0627\u0644\u0628 \u0628\u0631\u0686\u0633\u0628 \u0639\u062F\u062F: \u27E6\u0634\u0646\u0627\u0633\u0647 \xB7 \u062A\u0627\u0631\u06CC\u062E \xB7 \u0645\u0646\u0628\u0639 \xB7 \u062A\u0627\u0632\u06AF\u06CC\u27E7`,
    "",
    `> \u0627\u06CC\u0646 \u06AF\u0632\u0627\u0631\u0634 \u062A\u062D\u0644\u06CC\u0644 \u0627\u062D\u062A\u0645\u0627\u0644\u0627\u062A\u06CC \u0627\u0633\u062A\u060C \u0646\u0647 \u062A\u0648\u0635\u06CC\u0647\u0654 \u0645\u0639\u0627\u0645\u0644\u0627\u062A\u06CC \u0642\u0637\u0639\u06CC. \u0647\u0631 \u067E\u06CC\u0634\u200C\u0628\u06CC\u0646\u06CC \u0628\u0627 \u0628\u0627\u0632\u0647\u0654 P10/P50/P90 \u0648 \u0634\u0631\u0637 \u0627\u0628\u0637\u0627\u0644 \u0622\u0645\u062F\u0647 \u0627\u0633\u062A.`,
    ""
  );
  push("## \u06F1. \u062E\u0644\u0627\u0635\u0647\u0654 \u0645\u062F\u06CC\u0631\u06CC\u062A\u06CC", "");
  const lme = reg("\u0633\u0627\u062E\u062A\u0627\u0631 LME");
  const ao = reg("\u0622\u0644\u0648\u0645\u06CC\u0646\u0627\u06CC \u0686\u06CC\u0646");
  const arb = reg("\u0622\u0631\u0628\u06CC\u062A\u0631\u0627\u0698 \u0648\u0627\u0631\u062F\u0627\u062A \u0686\u06CC\u0646");
  const mac = reg("\u06A9\u0644\u0627\u0646");
  const c3 = S("X_C3");
  if (c3?.value) push(`- ${LBL.fact} ${LBL.inference} \u0633\u0627\u062E\u062A\u0627\u0631 LME **${lme?.label ?? "\u2014"}** \u0627\u0633\u062A: \u0627\u0633\u067E\u0631\u062F Cash\u22123M \u0628\u0631\u0627\u0628\u0631 ${tv(c3.value)}${c3.stats?.pct1y !== null && c3.stats ? `\u060C \u0635\u062F\u06A9 \u06CC\u06A9\u200C\u0633\u0627\u0644\u0647 ${fmt(c3.stats.pct1y, 0)}` : ""}.${warn(c3.value)}`);
  const f12 = f(sell, 21);
  const f3 = f("LME_3M", 21);
  if (f12) push(`- ${LBL.inference} ${sell} \u06CC\u06A9 \u0645\u0627\u0647 \u0622\u06CC\u0646\u062F\u0647 (\u06F2\u06F1 \u0631\u0648\u0632 \u0645\u0639\u0627\u0645\u0644\u0627\u062A\u06CC): P10/P50/P90 = ${q(f12)} USD/t \u0627\u0632 spot ${fmt(f12.spot, 1)}\u061B \u0627\u062D\u062A\u0645\u0627\u0644 \u0628\u0627\u0644\u0627\u062A\u0631 \u0628\u0648\u062F\u0646 ${fmt(f12.probUp * 100, 0)}\u066A\u061B \u0627\u0639\u062A\u0645\u0627\u062F **${f12.confidence.level}**.`);
  if (f3) push(`- ${LBL.inference} LME_3M \u06CC\u06A9 \u0645\u0627\u0647 \u0622\u06CC\u0646\u062F\u0647: ${q(f3)} USD/t (\u0627\u0639\u062A\u0645\u0627\u062F ${f3.confidence.level}).`);
  if (s.trader.ok) push(`- ${LBL.inference} \u0627\u0633\u067E\u0631\u062F \u062A\u0628\u062F\u06CC\u0644 \u0646\u0627\u062E\u0627\u0644\u0635 (\u0641\u0631\u0648\u0634 ${sell} QP ${s.trader.qp.sell}\u060C \u062E\u0631\u06CC\u062F ${s.trader.buyRef}): **${fmt(s.trader.grossSpread, 0)} USD/t \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645**${s.trader.partial.length ? " \u2014 \u062C\u0632\u0626\u06CC (\u0628\u0631\u062E\u06CC \u0647\u0632\u06CC\u0646\u0647\u200C\u0647\u0627 \u0646\u0627\u0645\u0639\u0644\u0648\u0645)" : ""}.`);
  if (ao) push(`- ${LBL.inference} \u0622\u0644\u0648\u0645\u06CC\u0646\u0627\u06CC \u0686\u06CC\u0646 \u062F\u0631 \u0631\u0698\u06CC\u0645 **${ao.label}** (${ao.evidence.slice(0, 2).join("\u061B ")}).`);
  if (arb) push(`- ${LBL.inference} \u067E\u0646\u062C\u0631\u0647\u0654 \u0648\u0627\u0631\u062F\u0627\u062A \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 \u0686\u06CC\u0646: **${arb.label}** (${arb.evidence.join("\u061B ")}).`);
  const topCat = Object.entries(s.eventCounts).sort((a, b) => b[1] - a[1])[0];
  if (topCat) push(`- ${LBL.external} \u067E\u0631\u062A\u06A9\u0631\u0627\u0631\u062A\u0631\u06CC\u0646 \u062F\u0633\u062A\u0647\u0654 \u062E\u0628\u0631\u06CC \u06F3\u06F0 \u0631\u0648\u0632 \u0627\u062E\u06CC\u0631: \xAB${topCat[0]}\xBB (${topCat[1]} \u062A\u06CC\u062A\u0631).`);
  push("", `**\u062F\u06CC\u062F\u06AF\u0627\u0647 \u06CC\u06A9\u200C\u0645\u0627\u0647\u0647 (\u062C\u0647\u062A ${sell}):** ${s.votes.net > 0.15 ? "\u0645\u062A\u0645\u0627\u06CC\u0644 \u0628\u0647 \u0635\u0639\u0648\u062F" : s.votes.net < -0.15 ? "\u0645\u062A\u0645\u0627\u06CC\u0644 \u0628\u0647 \u0646\u0632\u0648\u0644" : "\u062E\u0646\u062B\u06CC/\u0646\u0627\u0645\u0639\u06CC\u0646"} (\u0627\u0645\u062A\u06CC\u0627\u0632 \u062E\u0627\u0644\u0635 ${fmt(s.votes.net, 2)}${s.votes.conflict ? "\u061B **\u062A\u0639\u0627\u0631\u0636 \u0633\u06CC\u06AF\u0646\u0627\u0644\u200C\u0647\u0627 \u0648\u062C\u0648\u062F \u062F\u0627\u0631\u062F** \u2014 \u0628\u062E\u0634 \u06F4" : ""}). **\u0627\u0639\u062A\u0645\u0627\u062F:** ${conf ? `${conf.level} (${fmt(conf.score, 2)}) \u2014 ${conf.reasons.join("\u061B ") || "\u0628\u062F\u0648\u0646 \u0647\u0634\u062F\u0627\u0631"}` : "\u2014"}.`, "");
  push(`**\u067E\u06CC\u0627\u0645\u062F \u0628\u0631\u0627\u06CC \u0645\u0639\u0627\u0645\u0644\u0647\u200C\u06AF\u0631:** ${s.trader.ok && lme?.label === "\u062A\u0646\u06AF" ? "\u062A\u0646\u06AF\u06CC \u0646\u0632\u062F\u06CC\u06A9 LME \u0642\u06CC\u0645\u062A QP \u0641\u0631\u0648\u0634 \u0631\u0627 \u0641\u0639\u0644\u0627\u064B \u0628\u0627\u0644\u0627 \u0646\u06AF\u0647 \u062F\u0627\u0634\u062A\u0647\u060C \u0627\u0645\u0627 \u0628\u06A9\u200C\u0648\u0627\u0631\u0650\u06CC\u0634\u0646 \u06CC\u0639\u0646\u06CC \u0628\u0627\u0632\u0627\u0631 \u0627\u0646\u062A\u0638\u0627\u0631 \u0627\u0641\u062A Cash \u0628\u0647 \u0633\u0645\u062A 3M \u0631\u0627 \u062F\u0627\u0631\u062F\u061B \u0647\u0631 \u0631\u0648\u0632 \u062A\u0623\u062E\u06CC\u0631 \u062F\u0631 \u0642\u0641\u0644 \u06A9\u0631\u062F\u0646 \u0642\u06CC\u0645\u062A \u0641\u0631\u0648\u0634\u060C \u062F\u0631 \u0645\u0639\u0631\u0636 \u0647\u0645\u06CC\u0646 \u0647\u0645\u06AF\u0631\u0627\u06CC\u06CC \u0627\u0633\u062A." : "\u0634\u0648\u0627\u0647\u062F \u0628\u0631\u0627\u06CC \u062F\u06CC\u062F\u06AF\u0627\u0647 \u062C\u0647\u062A\u200C\u062F\u0627\u0631 \u0642\u0648\u06CC \u06A9\u0627\u0641\u06CC \u0646\u06CC\u0633\u062A\u061B \u0627\u0646\u062F\u0627\u0632\u0647\u0654 \u0645\u0648\u0642\u0639\u06CC\u062A \u0628\u0627\u0632 \u0631\u0627 \u0645\u062D\u062F\u0648\u062F \u0646\u06AF\u0647 \u062F\u0627\u0631\u06CC\u062F \u0648 \u0634\u0631\u0637\u200C\u0647\u0627\u06CC \u0627\u0628\u0637\u0627\u0644 \u0628\u062E\u0634 \u06F7 \u0631\u0627 \u067E\u0627\u06CC\u0634 \u06A9\u0646\u06CC\u062F."}`, "");
  push("## \u06F2. \u0633\u0644\u0627\u0645\u062A \u062F\u0627\u062F\u0647", "");
  const cnt = {};
  s.dataHealth.forEach((d) => {
    cnt[d.fresh] = (cnt[d.fresh] || 0) + 1;
  });
  push(`${LBL.fact} \u0648\u0636\u0639\u06CC\u062A ${s.dataHealth.length} \u0634\u0627\u062E\u0635 \u06A9\u0627\u062A\u0627\u0644\u0648\u06AF: ${Object.entries(cnt).map(([k, v]) => `${FRESH_FA[k] || k} (${k}): ${v}`).join(" \xB7 ")}. \u0634\u0627\u062E\u0635\u200C\u0647\u0627\u06CC \u062F\u0627\u0631\u0627\u06CC DIV: ${s.dataHealth.filter((d) => d.div).map((d) => d.id).join("\u060C ") || "\u0647\u06CC\u0686"}.`, "");
  push("| \u0634\u0627\u062E\u0635 | \u062A\u0627\u0632\u06AF\u06CC | \u0648\u0632\u0646 | \u062A\u0627\u0631\u06CC\u062E | \u0645\u0646\u0628\u0639 | \u062A\u0627\u0631\u06CC\u062E\u0686\u0647 (\u0631\u0648\u0632) |", "|---|---|---:|---|---|---:|");
  for (const d of s.dataHealth) push(`| ${d.id} | ${d.fresh}${d.div ? " \xB7 DIV" : ""} | ${fmt(d.w, 2)} | ${d.ts ? d.ts.slice(0, 10) : "\u2014"} | ${d.src ?? "\u2014"} | ${d.histN} |`);
  const gaps = s.dataHealth.filter((d) => d.fresh === "NA" || d.fresh === "SNAP").map((d) => d.id);
  push("", `**\u0634\u06A9\u0627\u0641\u200C\u0647\u0627:** ${gaps.join("\u060C ") || "\u2014"}. \u0633\u06CC\u06AF\u0646\u0627\u0644\u200C\u0647\u0627\u06CC \u0645\u062D\u0627\u0633\u0628\u0647\u200C\u0646\u0634\u062F\u0647 \u0628\u0647\u200C\u062F\u0644\u06CC\u0644 \u06A9\u0645\u0628\u0648\u062F \u062F\u0627\u062F\u0647/\u067E\u0627\u0631\u0627\u0645\u062A\u0631: ${s.signals.filter((x) => !x.value).map((x) => `${x.id} (${x.missing.map((m) => m.id).join("+")})`).join("\u060C ") || "\u2014"}.`, "");
  push("**\u067E\u06CC\u0627\u0645\u062F \u0628\u0631\u0627\u06CC \u0645\u0639\u0627\u0645\u0644\u0647\u200C\u06AF\u0631:** \u0647\u0631 \u0639\u062F\u062F\u06CC \u06A9\u0647 \u0628\u0631\u0686\u0633\u0628 SNAP/STALE/MIS \u062F\u0627\u0631\u062F \u0641\u0642\u0637 \u0628\u0631\u0627\u06CC \u062C\u0647\u062A\u200C\u06CC\u0627\u0628\u06CC \u0627\u0633\u062A\u061B \u067E\u06CC\u0634 \u0627\u0632 \u062A\u0635\u0645\u06CC\u0645 \u062E\u0631\u06CC\u062F \u0622\u0644\u0648\u0645\u06CC\u0646\u0627\u060C \u0642\u06CC\u0645\u062A SMM \u0648 FOB \u0631\u0648\u0632 \u0631\u0627 \u0627\u0632 \u0645\u0646\u0628\u0639 \u0645\u062C\u0627\u0632 \u062A\u0623\u06CC\u06CC\u062F \u06A9\u0646\u06CC\u062F.", "");
  push("## \u06F3. \u0648\u0636\u0639\u06CC\u062A \u06A9\u0646\u0648\u0646\u06CC \u0628\u0647 \u062A\u0641\u06A9\u06CC\u06A9 \u0628\u062E\u0634", "");
  const segs = [
    ["LME", ["LME_CASH", "LME_3M", "LME_15M", "LME_DEC27", "LME_STOCK", "LME_CANCEL"], ["X_C3", "X_3M_15M", "X_DEC27_3M", "X_CWR", "X_CARRY_FIN", "X_CONTANGO_VS_CARRY"]],
    ["\u0686\u06CC\u0646", ["SHFE_AL", "SHFE_AO", "SMM_AO", "AO_WARRANT", "CN_AO_STOCK", "SHFE_STOCK", "CN_PREM"], ["X_SHFE_LME", "X_IMP_ARB", "X_IMP_ARB_UB", "X_AO_BASIS"]],
    ["\u0622\u0644\u0648\u0645\u06CC\u0646\u0627 \u0648 \u0645\u0648\u0627\u062F \u0627\u0648\u0644\u06CC\u0647", ["WA_FOB", "AUS_FRT", "BAUX_CIF", "BAUX_FOB", "GUINEA_SHIP", "ANODE_TENDER", "BDI"], ["X_AO_CFR", "X_AO_IMP_PARITY", "X_AO_IMP_GAP", "X_AO_EXP_PARITY", "X_AO_EXP_GAP", "X_AO_AL_RATIO", "X_AO_AL_RATIO_SHFE", "X_SMELT_AO_SHARE", "X_REFINE_BAUX_CNY"]],
    ["\u067E\u0631\u06CC\u0645\u06CC\u0648\u0645\u200C\u0647\u0627 \u0648 \u0627\u0646\u0631\u0698\u06CC", ["ROT_DP", "ROT_DUP", "MWP", "MJP", "BRENT", "EUA"], ["X_ROT_DUTY", "X_MWP_USD", "X_EUA_USD"]],
    ["\u06A9\u0644\u0627\u0646", ["DXY", "USDCNY", "EURUSD", "UST10", "US_FFR"], []],
    ["\u0633\u0647\u0627\u0645", ["EQ_AA", "EQ_CENX", "EQ_NHY", "EQ_RUSAL", "EQ_CHALCO", "EQ_HONGQ", "EQ_S32"], []],
    ["\u0627\u06CC\u0631\u0627\u0646", ["IRR_FREE", "IRR_CEX", "IME_AL"], ["X_FX_GAP", "X_IME_USD", "X_IME_PREM"]]
  ];
  for (const [name, ids, sigs] of segs) {
    push(`### ${name}`, "", "| \u0634\u0627\u062E\u0635 | \u0645\u0642\u062F\u0627\u0631 | \u03941\u0631\u0648\u0632 | \u03945\u0631\u0648\u0632 | \u039421\u0631\u0648\u0632 | z60 | \u0635\u062F\u06A9 \u06F1\u0633\u0627\u0644\u0647 | \u0631\u0698\u06CC\u0645 | \u0628\u0631\u0686\u0633\u0628 |", "|---|---|---:|---:|---:|---:|---:|---|---|");
    for (const id of ids) {
      const v = B(id);
      const x = st(id);
      push(`| ${id} | ${v ? `${fmt(v.v, dp(v.unit, v.v))} ${v.unit} \u27E6${v.ts.slice(0, 10)} \xB7 ${v.src} \xB7 ${v.fresh}\u27E7${warn(v)}` : "\u0628\u062F\u0648\u0646 \u062F\u0627\u062F\u0647"} | ${fmt(x?.d1, 2)} | ${fmt(x?.d5, 2)} | ${fmt(x?.d21, 2)} | ${fmt(x?.z60, 2)} | ${fmt(x?.pct1y, 0)} | ${x?.regime ?? "\u2014"}${x?.breakFlag ? " \u26A0\uFE0F\u0634\u06A9\u0633\u062A" : ""} | ${v ? v.fresh === "SNAP" ? LBL.external : LBL.fact : "\u2014"} |`);
    }
    for (const id of sigs) {
      const r = S(id);
      if (!r) continue;
      push(`| ${id} | ${r.value ? `${tv(r.value)}${warn(r.value)}` : `\u0634\u0648\u0627\u0647\u062F \u06A9\u0627\u0641\u06CC \u0646\u06CC\u0633\u062A (${r.missing.map((m) => m.id).join("\u060C ")})`} | ${fmt(r.stats?.d1, 2)} | ${fmt(r.stats?.d5, 2)} | ${fmt(r.stats?.d21, 2)} | ${fmt(r.stats?.z60, 2)} | ${fmt(r.stats?.pct1y, 0)} | ${r.stats?.regime ?? "\u2014"} | ${LBL.inference} |`);
    }
    push("", `> \u0641\u0631\u0645\u0648\u0644\u200C\u0647\u0627: ${sigs.map((id) => {
      const r = S(id);
      return r ? `\`${id} = ${r.formula}\`` : "";
    }).filter(Boolean).join(" \xB7 ") || "\u2014"}`, "");
    const interp = sigs.map((id) => S(id)).filter((r) => !!r?.value).map((r) => `${r.label}: ${r.interp}`);
    if (interp.length) push(`${LBL.inference} ${interp.join(" \xB7 ")}`, "");
  }
  push(`**\u0631\u0698\u06CC\u0645\u200C\u0647\u0627:** ${s.regimes.map((r) => `${r.segment} = **${r.label}** (\u0627\u0639\u062A\u0645\u0627\u062F ${r.confidence})`).join(" \xB7 ")}`, "");
  push(`**\u067E\u06CC\u0627\u0645\u062F \u0628\u0631\u0627\u06CC \u0645\u0639\u0627\u0645\u0644\u0647\u200C\u06AF\u0631:** ${arb?.label === "\u067E\u0646\u062C\u0631\u0647 \u0628\u0633\u062A\u0647" ? "\u0628\u0627 \u0628\u0633\u062A\u0647 \u0628\u0648\u062F\u0646 \u067E\u0646\u062C\u0631\u0647\u0654 \u0648\u0627\u0631\u062F\u0627\u062A \u0686\u06CC\u0646\u060C \u0641\u0644\u0632 \u0686\u06CC\u0646\u06CC \u0628\u0647 \u0633\u0645\u062A \u0635\u0627\u062F\u0631\u0627\u062A/\u0645\u062D\u0635\u0648\u0644\u0627\u062A \u0646\u06CC\u0645\u200C\u0633\u0627\u062E\u062A\u0647 \u0641\u0634\u0627\u0631 \u0645\u06CC\u200C\u0622\u0648\u0631\u062F \u0648 \u067E\u0634\u062A\u0648\u0627\u0646\u0647\u0654 \u062A\u0642\u0627\u0636\u0627\u06CC \u0686\u06CC\u0646 \u0628\u0631\u0627\u06CC LME \u0636\u0639\u06CC\u0641 \u0627\u0633\u062A." : "\u0648\u0636\u0639\u06CC\u062A \u0622\u0631\u0628\u06CC\u062A\u0631\u0627\u0698 \u0642\u0637\u0639\u06CC \u0646\u06CC\u0633\u062A\u061B \u067E\u0631\u06CC\u0645\u06CC\u0648\u0645 \u06CC\u0627\u0646\u06AF\u0634\u0627\u0646 \u0631\u0627 \u0648\u0627\u0631\u062F \u0633\u0627\u0645\u0627\u0646\u0647 \u06A9\u0646\u06CC\u062F."} ${ao?.label === "\u0645\u0627\u0632\u0627\u062F" ? "\u0622\u0644\u0648\u0645\u06CC\u0646\u0627\u06CC \u0686\u06CC\u0646 \u062F\u0631 \u0641\u0627\u0632 \u0645\u0627\u0632\u0627\u062F \u0627\u0633\u062A: \u0632\u0645\u0627\u0646\u200C\u0628\u0646\u062F\u06CC \u062E\u0631\u06CC\u062F \u0622\u0644\u0648\u0645\u06CC\u0646\u0627 \u0628\u0647 \u0646\u0641\u0639 \u062E\u0631\u06CC\u062F\u0627\u0631 \u0627\u0633\u062A\u060C \u0628\u0647 \u0634\u0631\u0637 \u067E\u0627\u06CC\u0634 \u0648\u0627\u0631\u0627\u0646\u062A\u200C\u0647\u0627." : ""}`, "");
  push("## \u06F4. \u0632\u0646\u062C\u06CC\u0631\u0647\u200C\u0647\u0627\u06CC \u0639\u0644\u0651\u06CC \u0648 \u0633\u0647\u0645 \u0639\u0648\u0627\u0645\u0644", "");
  push("| \u06CC\u0627\u0644 (\u067E\u06CC\u0634\u06CC\u0646\u06CC) | \u0639\u0644\u0627\u0645\u062A | \u0648\u0636\u0639\u06CC\u062A \u062A\u062C\u0631\u0628\u06CC | \u0628\u0647\u062A\u0631\u06CC\u0646 \u062A\u0623\u062E\u06CC\u0631 (\u0631\u0648\u0632) | r | p (\u0628\u0648\u0646\u0641\u0631\u0648\u0646\u06CC) | p \u06AF\u0631\u0646\u062C\u0631 | r \u062C\u0632\u0626\u06CC (\u06A9\u0646\u062A\u0631\u0644 DXY) | n |", "|---|---|---|---:|---:|---:|---:|---:|---:|");
  for (const t2 of s.graph.tests) push(`| ${t2.from} \u2192 ${t2.to} | ${t2.sign} | ${{ confirmed: "\u062A\u0623\u06CC\u06CC\u062F \u062A\u062C\u0631\u0628\u06CC (\u067E\u06CC\u0634\u200C\u0646\u06AF\u0631)", contemporaneous: "\u0647\u0645\u200C\u0632\u0645\u0627\u0646 (\u062C\u0647\u062A \u0646\u0627\u0645\u0634\u062E\u0635)", contradicted: "\u062E\u0644\u0627\u0641 \u0627\u0646\u062A\u0638\u0627\u0631", unconfirmed: "\u0641\u0631\u0636\u06CC\u0647\u0654 \u062A\u0623\u06CC\u06CC\u062F\u0646\u0634\u062F\u0647", insufficient: "\u0641\u0631\u0636\u06CC\u0647\u0654 \u062A\u0623\u06CC\u06CC\u062F\u0646\u0634\u062F\u0647 \u2014 \u062F\u0627\u062F\u0647 \u0646\u0627\u06A9\u0627\u0641\u06CC", identity: "\u062A\u0639\u0631\u06CC\u0641\u06CC" }[t2.status]} | ${t2.bestLag ?? "\u2014"} | ${fmt(t2.rBest, 2)} | ${fmt(t2.pBest, 3)} | ${fmt(t2.grangerP, 3)} | ${fmt(t2.partialR, 2)} | ${t2.n} |`);
  push("", `> ${LBL.inference} \xAB\u0647\u0645\u200C\u0632\u0645\u0627\u0646\xBB \u06CC\u0639\u0646\u06CC \u0647\u0645\u200C\u062D\u0631\u06A9\u062A\u06CC \u0645\u0639\u0646\u0627\u062F\u0627\u0631 \u062F\u0631 \u0647\u0645\u0627\u0646 \u0631\u0648\u0632\u061B \u062C\u0647\u062A \u0639\u0644\u06CC\u062A \u0627\u0632 \u062F\u0627\u062F\u0647 \u0634\u0646\u0627\u0633\u0627\u06CC\u06CC \u0646\u0645\u06CC\u200C\u0634\u0648\u062F. \xAB\u062A\u0623\u06CC\u06CC\u062F \u062A\u062C\u0631\u0628\u06CC\xBB \u0641\u0642\u0637 \u0648\u0642\u062A\u06CC \u0627\u0633\u062A \u06A9\u0647 \u0639\u0644\u0627\u0645\u062A \u062F\u0631\u0633\u062A \u0628\u0627\u0634\u062F \u0648 \u0645\u062A\u063A\u06CC\u0631 \u0645\u0628\u062F\u0623 \u062F\u0631 \u0622\u0632\u0645\u0648\u0646 \u06AF\u0631\u0646\u062C\u0631 \u067E\u06CC\u0634\u200C\u0646\u06AF\u0631 \u0628\u0627\u0634\u062F.`, "");
  for (const a of s.attribution) {
    if (!a.r2 && a.r2 !== 0) {
      push(`- \u0633\u0647\u0645 \u0639\u0648\u0627\u0645\u0644 ${a.target}: ${a.note}`);
      continue;
    }
    push(
      `**\u0633\u0647\u0645 \u0639\u0648\u0627\u0645\u0644 \u062F\u0631 \u062A\u063A\u06CC\u06CC\u0631 ${a.target}** (\u0631\u06AF\u0631\u0633\u06CC\u0648\u0646 ${a.window}\u0631\u0648\u0632\u0647 ${a.start}\u2192${a.end}\u060C R\xB2=${fmt(a.r2, 2)}\u060C \u0648\u0627\u062D\u062F: ${a.units === "log-return" ? "\u0628\u0627\u0632\u062F\u0647 \u0644\u06AF\u0627\u0631\u06CC\u062A\u0645\u06CC \xD7\u06F1\u06F0\u06F0 (\u066A)" : "\u062A\u0641\u0627\u0636\u0644"}):`,
      "",
      "| \u0639\u0627\u0645\u0644 | \u03B2 | \u062E\u0637\u0627\u06CC \u0645\u0639\u06CC\u0627\u0631 | \u0633\u0647\u0645 \u06F5\u0631\u0648\u0632\u0647 | \u0633\u0647\u0645 \u06F2\u06F1\u0631\u0648\u0632\u0647 |",
      "|---|---:|---:|---:|---:|"
    );
    const sc = a.units === "log-return" ? 100 : 1;
    for (const x of a.factors) push(`| ${x.id} | ${fmt(x.beta, 3)} | ${fmt(x.se, 3)} | ${fmt(x.contrib5 * sc, 2)} | ${fmt(x.contrib21 * sc, 2)} |`);
    push(`| **\u0648\u0627\u0642\u0639\u06CC** | | | ${fmt((a.actual5 ?? NaN) * sc, 2)} | ${fmt((a.actual21 ?? NaN) * sc, 2)} |`, `| **\u0628\u0627\u0642\u06CC\u0645\u0627\u0646\u062F\u0647\u0654 \u062A\u0628\u06CC\u06CC\u0646\u200C\u0646\u0634\u062F\u0647** | | | ${fmt((a.resid5 ?? NaN) * sc, 2)} | ${fmt((a.resid21 ?? NaN) * sc, 2)} |`, "", `> ${a.note}`, "");
  }
  push("**\u0644\u0627\u06CC\u0647\u0654 \u0631\u0648\u06CC\u062F\u0627\u062F (\u06F3\u06F0 \u0631\u0648\u0632 \u0627\u062E\u06CC\u0631):**", "");
  for (const e of s.events.slice(0, 12)) {
    const an = e.anomalies.slice(0, 3).map((x) => `${x.id} ${x.date} z=${fmt(x.z, 1)}`).join("\u060C ");
    push(`- ${LBL.external} ${e.date} \xB7 ${e.src}: \xAB${e.title}\xBB \u2192 \u062F\u0633\u062A\u0647: ${e.categories.join("\u060C ")} \u2192 \u06AF\u0631\u0647\u200C\u0647\u0627: ${e.nodes.slice(0, 4).join("\u060C ")}${an ? ` \u2192 \u0646\u0627\u0647\u0646\u062C\u0627\u0631\u06CC \u0647\u0645\u200C\u0632\u0645\u0627\u0646: ${an}` : ""}${e.explainsResidual.length ? ` \u2192 \u062A\u0648\u0636\u06CC\u062D\u200C\u062F\u0647\u0646\u062F\u0647\u0654 \u0628\u0627\u0642\u06CC\u0645\u0627\u0646\u062F\u0647\u0654 ${e.explainsResidual.join("\u060C ")}` : ""}`);
  }
  push("", "**\u062A\u0639\u0627\u0631\u0636 \u0633\u06CC\u06AF\u0646\u0627\u0644\u200C\u0647\u0627 (\u0642\u0627\u0639\u062F\u0647\u0654 \u0635\u0631\u06CC\u062D):** " + s.votes.rule, "", "| \u0645\u0646\u0628\u0639 | \u062C\u0647\u062A | \u0648\u0632\u0646 | \u062F\u0644\u06CC\u0644 |", "|---|---:|---:|---|");
  for (const v of s.votes.votes) push(`| ${v.source} | ${v.dir > 0 ? "+" : v.dir < 0 ? "\u2212" : "0"} | ${fmt(v.weight, 2)} | ${v.why} |`);
  push("", `**\u0642\u0627\u0644\u0628 \u0631\u0648\u0627\u06CC\u062A \u0639\u0644\u0651\u06CC:** ${chain(s)}`, "");
  const a0 = s.attribution.find((a) => a.target === "LME_3M");
  const top = a0 && a0.factors.length ? [...a0.factors].sort((x, y) => Math.abs(y.contrib21) - Math.abs(x.contrib21))[0] : null;
  const dxyF = a0?.factors.find((x) => x.id === "DXY");
  push(`**\u067E\u06CC\u0627\u0645\u062F \u0628\u0631\u0627\u06CC \u0645\u0639\u0627\u0645\u0644\u0647\u200C\u06AF\u0631:** ${a0 && a0.r2 !== null && top ? `\u0628\u06CC\u0634\u062A\u0631\u06CC\u0646 \u0633\u0647\u0645 \u0622\u0645\u0627\u0631\u06CC \u062F\u0631 \u062D\u0631\u06A9\u062A \u06F2\u06F1\u0631\u0648\u0632\u0647\u0654 LME_3M \u0627\u0632 ${top.id} \u0627\u0633\u062A \u0648 \u0633\u0647\u0645 \u062F\u0644\u0627\u0631 ${dxyF && Math.abs(dxyF.contrib21) < Math.abs(top.contrib21) / 3 ? "\u0646\u0627\u0686\u06CC\u0632 \u0627\u0633\u062A\u061B \u067E\u0648\u0634\u0634 \u0628\u0627 \u0627\u0628\u0632\u0627\u0631 \u0627\u0631\u0632\u06CC/\u062F\u0644\u0627\u0631\u06CC \u0631\u06CC\u0633\u06A9 \u0642\u06CC\u0645\u062A \u0641\u0644\u0632 \u0631\u0627 \u06A9\u0645 \u0646\u0645\u06CC\u200C\u06A9\u0646\u062F" : "\u0642\u0627\u0628\u0644\u200C\u062A\u0648\u062C\u0647 \u0627\u0633\u062A"}. \u062D\u0631\u06A9\u062A \u0627\u062E\u06CC\u0631 \u0639\u0645\u062F\u062A\u0627\u064B \xAB\u0648\u06CC\u0698\u0647\u0654 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645\xBB (\u0647\u0645\u200C\u062D\u0631\u06A9\u062A \u0628\u0627 \u0634\u0627\u0646\u06AF\u0647\u0627\u06CC \u0648 \u0633\u0627\u062E\u062A\u0627\u0631 \u0628\u0627\u0632\u0627\u0631 LME) \u0627\u0633\u062A.` : "\u0634\u0648\u0627\u0647\u062F \u06A9\u0627\u0641\u06CC \u0628\u0631\u0627\u06CC \u062A\u062C\u0632\u06CC\u0647\u0654 \u0633\u0647\u0645 \u0639\u0648\u0627\u0645\u0644 \u0646\u06CC\u0633\u062A."}`, "");
  push("## \u06F5. \u062D\u0627\u0634\u06CC\u0647\u0654 \u0645\u0639\u0627\u0645\u0644\u0647\u200C\u06AF\u0631 \u0648 \u062D\u0633\u0627\u0633\u06CC\u062A\u200C\u0647\u0627", "");
  const t = s.trader;
  if (!t.ok) push(`\u0634\u0648\u0627\u0647\u062F \u06A9\u0627\u0641\u06CC \u0646\u06CC\u0633\u062A: ${t.missing.map((m) => `${m.id} (${m.reason})`).join("\u060C ")}`, "");
  else {
    push(
      `${LBL.inference} \u0641\u0631\u0645\u0648\u0644: \`spread = QP(${t.sellRef}, ${t.qp.sell}) \u2212 \u03B1 \xD7 [FOB(${t.buyModel?.desc ?? t.buyRef}) + \u062D\u0645\u0644 \u0622\u0644\u0648\u0645\u06CC\u0646\u0627] \u2212 \u062A\u0648\u0644\u06CC\u0646\u06AF \u2212 \u0644\u062C\u0633\u062A\u06CC\u06A9 \u2212 \u0645\u0627\u0644\u06CC \u2212 \u067E\u0648\u0634\u0634\``,
      "",
      "| \u062C\u0632\u0621 | \u0645\u0642\u062F\u0627\u0631 (USD/t \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645) | \u0645\u0646\u0628\u0639 |",
      "|---|---:|---|",
      `| \u0642\u06CC\u0645\u062A \u0641\u0631\u0648\u0634 \u0628\u0631\u0622\u0648\u0631\u062F\u06CC QP | ${fmt(t.sellPrice, 1)} | ${t.inputs[0] ? tag(t.inputs[0]) : ""} ${t.qp.sell === "M+1_avg" ? "(\u062F\u0631\u0648\u0646\u200C\u06CC\u0627\u0628\u06CC Cash\u21923M \u062A\u0627 \u0645\u06CC\u0627\u0646\u0647\u0654 \u0645\u0627\u0647 \u0628\u0639\u062F)" : ""} |`,
      `| \u03B1 (\u062A\u0646 \u0622\u0644\u0648\u0645\u06CC\u0646\u0627/\u062A\u0646) | ${fmt(t.alpha, 2)} | ${LBL.assumption} config |`,
      `| \u0642\u06CC\u0645\u062A \u062E\u0631\u06CC\u062F \u0622\u0644\u0648\u0645\u06CC\u0646\u0627 FOB \u0686\u06CC\u0646 (USD/t \u0622\u0644\u0648\u0645\u06CC\u0646\u0627\u061B \u0645\u062F\u0644: ${t.buyModel?.mode ?? "\u2014"}) | ${fmt(t.aluminaUsd, 1)} | ${t.inputs[1] ? tag(t.inputs[1]) : ""} ${t.inputs[2] ? tag(t.inputs[2]) : ""} |`,
      `| \u0622\u0644\u0648\u0645\u06CC\u0646\u0627\u06CC \u062A\u062D\u0648\u06CC\u0644\u06CC | ${fmt(t.aluminaDelivered, 1)} | |`,
      `| **\u0627\u0633\u067E\u0631\u062F \u0646\u0627\u062E\u0627\u0644\u0635** | **${fmt(t.grossSpread, 1)}** | ${LBL.inference} |`
    );
    for (const [k, v] of Object.entries(t.costs)) push(`| \u0647\u0632\u06CC\u0646\u0647\u0654 ${k} | ${v === null ? "\u0646\u0627\u0645\u0639\u0644\u0648\u0645" : fmt(v, 1)} | ${LBL.assumption} |`);
    push(`| **\u0627\u0633\u067E\u0631\u062F \u062E\u0627\u0644\u0635 (\u0628\u0627 \u0647\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u06CC \u0645\u0639\u0644\u0648\u0645)** | **${fmt(t.netSpread, 1)}** | |`, "");
    if (t.partial.length) push(`> \u26A0\uFE0F ${t.partial.join(" \xB7 ")}`, "");
    if (t.greeks) push(
      "**\u062D\u0633\u0627\u0633\u06CC\u062A\u200C\u0647\u0627 (USD/t \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645):**",
      "",
      "| \u0634\u0648\u06A9 | \u0627\u062B\u0631 \u0628\u0631 \u0627\u0633\u067E\u0631\u062F |",
      "|---|---:|",
      `| LME +\u06F1\u066A | ${fmt(t.greeks.lme1pct, 1)} |`,
      `| \u0622\u0644\u0648\u0645\u06CC\u0646\u0627 +\u06F1\u066A | ${fmt(t.greeks.ao1pct, 1)} |`,
      `| USDCNY +\u06F1\u066A (\u06CC\u0648\u0627\u0646 \u0636\u0639\u06CC\u0641\u200C\u062A\u0631) | ${fmt(t.greeks.usdcny1pct, 1)} |`,
      ...t.greeks.lme1pctNet !== null ? [`| LME +\u06F1\u066A (\u062E\u0627\u0644\u0635\u060C \u0628\u0627 \u062E\u0631\u06CC\u062F \u06AF\u0631\u0647\u200C\u062E\u0648\u0631\u062F\u0647 \u0628\u0647 LME) | ${fmt(t.greeks.lme1pctNet, 1)} |`] : [],
      `| \u06A9\u0631\u0627\u06CC\u0647\u0654 \u0622\u0644\u0648\u0645\u06CC\u0646\u0627 +\u06F1\u06F0 USD/t | ${fmt(t.greeks.freight10, 1)} |`,
      ""
    );
    if (t.risk) push(
      "**\u0631\u06CC\u0633\u06A9\u200C\u0647\u0627:**",
      "",
      `- \u0631\u06CC\u0633\u06A9 \u067E\u0627\u06CC\u0647: \u0647\u0645\u0628\u0633\u062A\u06AF\u06CC \u06F6\u06F0\u0631\u0648\u0632\u0647\u0654 \u0628\u0627\u0632\u062F\u0647 ${t.sellRef} \u0648 ${t.buyRef}(USD) = ${fmt(t.risk.corr60, 2)}\u061B \u0646\u0648\u0633\u0627\u0646 \u0633\u0627\u0644\u0627\u0646\u0647 ${fmt(t.risk.volSellAnn, 1)}\u066A \u062F\u0631 \u0628\u0631\u0627\u0628\u0631 ${fmt(t.risk.volBuyAnn, 1)}\u066A. ${LBL.fact}`,
      `- \u0631\u06CC\u0633\u06A9 \u0646\u0627\u0647\u0645\u0632\u0645\u0627\u0646\u06CC QP (\u06CC\u06A9 \u0645\u0627\u0647 \u0641\u0627\u0635\u0644\u0647 \u0628\u06CC\u0646 \u0642\u06CC\u0645\u062A\u200C\u06AF\u0630\u0627\u0631\u06CC \u062E\u0631\u06CC\u062F \u0648 \u0641\u0631\u0648\u0634): \u0627\u0646\u062D\u0631\u0627\u0641 \u0645\u0639\u06CC\u0627\u0631 \u062A\u063A\u06CC\u06CC\u0631 \u06F2\u06F1\u0631\u0648\u0632\u0647\u0654 ${t.sellRef} = ${fmt(t.risk.qpMismatchUsd, 0)} USD/t. ${LBL.inference}`,
      `- \u0631\u06CC\u0633\u06A9 \u0627\u0631\u0632: \u0627\u0646\u062D\u0631\u0627\u0641 \u0645\u0639\u06CC\u0627\u0631 \u062A\u063A\u06CC\u06CC\u0631 \u06F2\u06F1\u0631\u0648\u0632\u0647\u0654 \u03B1\xD7\u0622\u0644\u0648\u0645\u06CC\u0646\u0627(USD) \u0646\u0627\u0634\u06CC \u0627\u0632 USDCNY = ${fmt(t.risk.fxRiskUsd, 1)} USD/t. ${LBL.inference}`,
      `- \u0646\u0648\u0633\u0627\u0646 \u0627\u0633\u067E\u0631\u062F \u0646\u0627\u062E\u0627\u0644\u0635 (\u062A\u063A\u06CC\u06CC\u0631 \u06F2\u06F1\u0631\u0648\u0632\u0647): ${fmt(t.risk.spreadVol21, 0)} USD/t. \u0631\u06CC\u0633\u06A9 \u06A9\u0631\u0627\u06CC\u0647: \u062F\u0627\u062F\u0647\u0654 \u062A\u0627\u0631\u06CC\u062E\u06CC AUS_FRT \u06A9\u0627\u0641\u06CC \u0646\u06CC\u0633\u062A \u2192 \u0641\u0642\u0637 \u062D\u0633\u0627\u0633\u06CC\u062A \u0628\u0627\u0644\u0627.`,
      ""
    );
    for (const dcp of s.traderDecomp) if (dcp) push(`- \u062A\u062C\u0632\u06CC\u0647\u0654 \u062F\u0642\u06CC\u0642 \u062A\u063A\u06CC\u06CC\u0631 \u0627\u0633\u067E\u0631\u062F ${dcp.from}\u2192${dcp.to}: \u0633\u0647\u0645 LME ${fmt(dcp.dLme, 0)}\u060C \u0633\u0647\u0645 \u0642\u06CC\u0645\u062A \u0622\u0644\u0648\u0645\u06CC\u0646\u0627 ${fmt(dcp.dAoPrice, 0)}\u060C \u0633\u0647\u0645 \u0627\u0631\u0632 ${fmt(dcp.dFx, 0)}\u060C \u062C\u0645\u0639 ${fmt(dcp.total, 0)} USD/t.`);
    if (s.traderForecast.length) {
      push("", "| \u0627\u0641\u0642 | \u0627\u0633\u067E\u0631\u062F \u0646\u0627\u062E\u0627\u0644\u0635 P10 / P50 / P90 (USD/t) |", "|---|---|");
      for (const x of s.traderForecast) push(`| ${x.label} | ${q(x.margin)} |`);
    }
    push("");
  }
  push(`**\u067E\u06CC\u0627\u0645\u062F \u0628\u0631\u0627\u06CC \u0645\u0639\u0627\u0645\u0644\u0647\u200C\u06AF\u0631:** ${t.ok && t.greeks ? `\u0647\u0631 \u06F1\u066A \u062D\u0631\u06A9\u062A LME \u062D\u062F\u0648\u062F ${fmt(t.greeks.lme1pct, 0)} \u062F\u0644\u0627\u0631 \u0648 \u0647\u0631 \u06F1\u066A \u062D\u0631\u06A9\u062A \u0622\u0644\u0648\u0645\u06CC\u0646\u0627 \u062D\u062F\u0648\u062F ${fmt(-t.greeks.ao1pct, 0)} \u062F\u0644\u0627\u0631 \u0628\u0631 \u0627\u0633\u067E\u0631\u062F \u0647\u0631 \u062A\u0646 \u0627\u062B\u0631 \u062F\u0627\u0631\u062F\u061B \u0631\u06CC\u0633\u06A9 \u063A\u0627\u0644\u0628 \u0633\u0645\u062A \u0641\u0631\u0648\u0634 (LME) \u0627\u0633\u062A \u0648 \u067E\u0648\u0634\u0634 \u0641\u0631\u0648\u0634 LME \u0627\u0648\u0644\u0648\u06CC\u062A \u0631\u06CC\u0633\u06A9\u06CC \u0628\u0627\u0644\u0627\u062A\u0631\u06CC \u0627\u0632 \u067E\u0648\u0634\u0634 \u0622\u0644\u0648\u0645\u06CC\u0646\u0627 \u062F\u0627\u0631\u062F.` : "\u0628\u062F\u0648\u0646 \u0648\u0631\u0648\u062F\u06CC\u200C\u0647\u0627\u06CC \u0642\u0631\u0627\u0631\u062F\u0627\u062F\u060C \u062D\u0627\u0634\u06CC\u0647 \u0642\u0627\u0628\u0644 \u0645\u062D\u0627\u0633\u0628\u0647 \u0646\u06CC\u0633\u062A."}`, "");
  push("## \u06F6. \u0686\u0634\u0645\u200C\u0627\u0646\u062F\u0627\u0632 (P10 / P50 / P90)", "", "| \u0634\u0627\u062E\u0635 | \u0627\u0641\u0642 | spot | P10 | P50 | P90 | P(\u0628\u0627\u0644\u0627\u062A\u0631) | \u0644\u0627\u06CC\u0647\u200C\u0647\u0627 (\u0648\u0632\u0646) | \u0627\u0639\u062A\u0645\u0627\u062F |", "|---|---|---:|---:|---:|---:|---:|---|---|");
  for (const x of s.forecasts) {
    const lay = Object.entries(x.layers).filter(([, v]) => v).map(([k, v]) => `${k} ${fmt(v.weight * 100, 0)}\u066A`).join("\u060C ");
    const d = x.spot > 100 ? 0 : x.spot > 10 ? 2 : 4;
    push(`| ${x.id} | ${x.horizon} | ${fmt(x.spot, d)} | ${fmt(x.p10, d)} | ${fmt(x.p50, d)} | ${fmt(x.p90, d)} | ${fmt(x.probUp * 100, 0)}\u066A | ${lay} | ${x.confidence.level} |`);
  }
  push("", `> ${LBL.inference} \u0645\u0631\u06A9\u0632 \u062A\u0648\u0632\u06CC\u0639 = \u062A\u0631\u06A9\u06CC\u0628 \u0648\u0632\u0646\u06CC \u0644\u0627\u06CC\u0647\u200C\u0647\u0627 (\u0648\u0632\u0646 \u067E\u06CC\u0634\u06CC\u0646 \xD7 \u0645\u0647\u0627\u0631\u062A \u0628\u06A9\u200C\u062A\u0633\u062A)\u061B \u067E\u0647\u0646\u0627 = GARCH(\u06F1\u060C\u06F1) + \u0648\u0627\u06AF\u0631\u0627\u06CC\u06CC \u0644\u0627\u06CC\u0647\u200C\u0647\u0627. \u0644\u0627\u06CC\u0647\u0654 \u0645\u0646\u062D\u0646\u06CC \u0641\u0642\u0637 \u062F\u0631\u0648\u0646\u200C\u06CC\u0627\u0628\u06CC \u0645\u06CC\u200C\u06A9\u0646\u062F \u0648 \u0628\u0631\u0627\u06CC \u0627\u0641\u0642\u200C\u0647\u0627\u06CC \u0641\u0631\u0627\u062A\u0631 \u0627\u0632 \u0645\u0646\u062D\u0646\u06CC \u0645\u0648\u062C\u0648\u062F \u062D\u0630\u0641 \u0645\u06CC\u200C\u0634\u0648\u062F.`, "");
  push("**\u0633\u0627\u0628\u0642\u0647\u0654 \u0639\u0645\u0644\u06A9\u0631\u062F (\u0628\u06A9\u200C\u062A\u0633\u062A \u067E\u06CC\u0634\u200C\u0631\u0648\u0646\u062F\u0647\u060C \u0646\u0642\u0637\u0647\u200C\u062F\u0631\u200C\u0632\u0645\u0627\u0646):**", "", "| \u0634\u0627\u062E\u0635 | \u0627\u0641\u0642 | n | MAPE \u0645\u062F\u0644 | MAPE \u06AF\u0627\u0645 \u062A\u0635\u0627\u062F\u0641\u06CC | \u0645\u0647\u0627\u0631\u062A | \u062F\u0631\u0633\u062A\u06CC \u062C\u0647\u062A | \u067E\u0648\u0634\u0634 \u06F8\u06F0\u066A | Brier |", "|---|---:|---:|---:|---:|---:|---:|---:|---:|");
  for (const b of s.backtests) for (const r of b.horizons) push(`| ${b.id} | ${r.h} | ${r.n} | ${fmt(r.mape, 2)} | ${fmt(r.mapeRW, 2)} | ${fmt(r.skill, 2)} | ${fmt(r.dirHit, 0)} | ${fmt(r.coverage80, 0)} | ${fmt(r.brier, 3)} |`);
  push("", `\u067E\u06CC\u0634\u200C\u0628\u06CC\u0646\u06CC\u200C\u0647\u0627\u06CC \u0632\u0646\u062F\u0647\u0654 \u0646\u0645\u0631\u0647\u200C\u06AF\u0631\u0641\u062A\u0647: ${s.trackRecord.length ? s.trackRecord.map((r) => `${r.target_id} h=${r.h}: n=${r.n}\u060C MAPE ${fmt(r.mape, 2)}\u066A\u060C \u067E\u0648\u0634\u0634 ${fmt(r.coverage, 0)}\u066A`).join(" \xB7 ") : "\u0647\u0646\u0648\u0632 \u0647\u06CC\u0686 \u067E\u06CC\u0634\u200C\u0628\u06CC\u0646\u06CC\u200C\u0627\u06CC \u0628\u0647 \u0633\u0631\u0631\u0633\u06CC\u062F \u0646\u0631\u0633\u06CC\u062F\u0647 \u0627\u0633\u062A"}.`, "");
  push(`**\u067E\u06CC\u0627\u0645\u062F \u0628\u0631\u0627\u06CC \u0645\u0639\u0627\u0645\u0644\u0647\u200C\u06AF\u0631:** \u0628\u0627\u0632\u0647\u0654 P10\u2013P90 \u0631\u0627 \u0628\u0647\u200C\u0639\u0646\u0648\u0627\u0646 \xAB\u0645\u062D\u062F\u0648\u062F\u0647\u0654 \u0628\u0631\u0646\u0627\u0645\u0647\u200C\u0631\u06CC\u0632\u06CC\xBB \u0628\u0631\u0627\u06CC \u0642\u06CC\u0645\u062A QP \u0628\u0647 \u06A9\u0627\u0631 \u0628\u0628\u0631\u06CC\u062F\u061B ${s.backtests.some((b) => b.horizons.some((r) => (r.skill ?? 0) > 0.05)) ? "\u0645\u062F\u0644 \u062F\u0631 \u0628\u0631\u062E\u06CC \u0627\u0641\u0642\u200C\u0647\u0627 \u0645\u0647\u0627\u0631\u062A \u0645\u062B\u0628\u062A \u0646\u0633\u0628\u062A \u0628\u0647 \u06AF\u0627\u0645 \u062A\u0635\u0627\u062F\u0641\u06CC \u062F\u0627\u0634\u062A\u0647 \u0627\u0633\u062A." : "\u0645\u062F\u0644 \u062F\u0631 \u0628\u06A9\u200C\u062A\u0633\u062A \u0628\u0631\u062A\u0631\u06CC \u0645\u0639\u0646\u0627\u062F\u0627\u0631\u06CC \u0628\u0631 \u06AF\u0627\u0645 \u062A\u0635\u0627\u062F\u0641\u06CC \u0646\u062F\u0627\u0634\u062A\u0647\u061B \u0645\u0631\u06A9\u0632 \u062A\u0648\u0632\u06CC\u0639 \u0631\u0627 \u0646\u0632\u062F\u06CC\u06A9 \u0642\u06CC\u0645\u062A \u0641\u0639\u0644\u06CC/\u0645\u0646\u062D\u0646\u06CC \u0641\u0631\u0636 \u06A9\u0646\u06CC\u062F \u0648 \u0631\u0648\u06CC \u067E\u0647\u0646\u0627\u06CC \u0628\u0627\u0632\u0647 \u062A\u0645\u0631\u06A9\u0632 \u06A9\u0646\u06CC\u062F."}`, "");
  push("## \u06F7. \u0633\u0646\u0627\u0631\u06CC\u0648\u0647\u0627", "");
  if (!s.scenarios) push("\u0634\u0648\u0627\u0647\u062F \u06A9\u0627\u0641\u06CC \u0646\u06CC\u0633\u062A.", "");
  else {
    const sc = s.scenarios;
    push(
      `${LBL.inference} \u0627\u0641\u0642 ${sc.h} \u0631\u0648\u0632 \u0645\u0639\u0627\u0645\u0644\u0627\u062A\u06CC\u061B \u0628\u0627\u0646\u062F\u0647\u0627 \u0628\u0631 \u062D\u0633\u0628 \u03C3 \u0628\u0644\u0646\u062F\u0645\u062F\u062A (${fmt(sc.lrSigma * 100, 1)}\u066A)\u061B \u0627\u062D\u062A\u0645\u0627\u0644\u200C\u0647\u0627 \u0627\u0632 \u0634\u0628\u06CC\u0647\u200C\u0633\u0627\u0632\u06CC \u0645\u0648\u0646\u062A\u200C\u06A9\u0627\u0631\u0644\u0648\u06CC \u0647\u0645\u200C\u0628\u0633\u062A\u0647\u0654 ${sc.target}\u060C \u0622\u0644\u0648\u0645\u06CC\u0646\u0627 \u0648 USDCNY.`,
      "",
      "| \u0633\u0646\u0627\u0631\u06CC\u0648 | \u0627\u062D\u062A\u0645\u0627\u0644 | \u0633\u0627\u0632\u0648\u06A9\u0627\u0631 | \u0645\u062D\u0631\u06A9\u200C\u0647\u0627\u06CC \u0642\u0627\u0628\u0644\u200C\u0645\u0634\u0627\u0647\u062F\u0647 | \u0634\u0631\u0637 \u0627\u0628\u0637\u0627\u0644 | \u0628\u0627\u0632\u0647\u0654 " + sc.target + " | \u0628\u0627\u0632\u0647\u0654 \u0622\u0644\u0648\u0645\u06CC\u0646\u0627 (CNY/t) | \u0628\u0627\u0632\u0647\u0654 \u0627\u0633\u067E\u0631\u062F \u0646\u0627\u062E\u0627\u0644\u0635 |",
      "|---|---:|---|---|---|---|---|---|"
    );
    const cur = (id) => s.base[id]?.value?.v ?? s.signals.find((y) => y.id === id)?.value?.v;
    const met = (r) => {
      const v = cur(r.id);
      if (typeof v !== "number") return "";
      const ok = r.op === ">" || r.op === "xa" ? v > r.x : v < r.x;
      return ok ? " \u2705\u0628\u0631\u0642\u0631\u0627\u0631" : " \u2B1C\u0628\u0631\u0642\u0631\u0627\u0631 \u0646\u06CC\u0633\u062A";
    };
    for (const x of sc.items) {
      const ao2 = Object.entries(x.ranges).find(([k]) => k !== sc.target && k !== "MARGIN")?.[1];
      push(`| ${x.name} | ${fmt(x.probability * 100, 1)}\u066A | ${x.mechanism} | ${x.triggers.map((r) => `${r.id} ${r.op} ${fmt(r.x, 1)}${met(r)}`).join("\u061B ") || "\u2014"} | ${x.invalidation.map((r) => `${r.id} ${r.op} ${fmt(r.x, 1)}`).join("\u061B ") || "\u2014"} | ${q(x.ranges[sc.target])} | ${q(ao2)} | ${q(x.ranges.MARGIN)} |`);
    }
    push("", "> \u0634\u0631\u0637\u200C\u0647\u0627\u06CC \u0627\u0628\u0637\u0627\u0644 \u0628\u0647\u200C\u0635\u0648\u0631\u062A \u062E\u0648\u062F\u06A9\u0627\u0631 \u0642\u0627\u0639\u062F\u0647\u0654 \u0647\u0634\u062F\u0627\u0631 \u0633\u0631\u0648\u0631 (webhook/\u062A\u0644\u06AF\u0631\u0627\u0645) \u062B\u0628\u062A \u0645\u06CC\u200C\u0634\u0648\u0646\u062F. \u0633\u0627\u0632\u0648\u06A9\u0627\u0631\u0647\u0627 \u0631\u0648\u0627\u06CC\u062A \u0642\u0627\u0639\u062F\u0647\u200C\u0645\u062D\u0648\u0631\u0646\u062F (\u0627\u0633\u062A\u0646\u0628\u0627\u0637) \u0648 \u0627\u062D\u062A\u0645\u0627\u0644\u200C\u0647\u0627 \u0627\u0632 \u062A\u0648\u0632\u06CC\u0639 \u0634\u0631\u0637\u06CC \u0645\u062F\u0644.", "");
  }
  push("**\u067E\u06CC\u0627\u0645\u062F \u0628\u0631\u0627\u06CC \u0645\u0639\u0627\u0645\u0644\u0647\u200C\u06AF\u0631:** \u0633\u0646\u0627\u0631\u06CC\u0648\u06CC \u062F\u0627\u0631\u0627\u06CC \u0628\u06CC\u0634\u062A\u0631\u06CC\u0646 \u0627\u062D\u062A\u0645\u0627\u0644 \u0631\u0627 \u0628\u0631\u0627\u06CC \u0628\u0648\u062F\u062C\u0647 \u0648 \u062F\u0648 \u0633\u0646\u0627\u0631\u06CC\u0648\u06CC \u0645\u062C\u0627\u0648\u0631 \u0631\u0627 \u0628\u0631\u0627\u06CC \u0622\u0632\u0645\u0648\u0646 \u062A\u0646\u0634 \u0627\u0633\u067E\u0631\u062F \u0628\u0647 \u06A9\u0627\u0631 \u0628\u0628\u0631\u06CC\u062F\u061B \u0639\u0628\u0648\u0631 \u0627\u0632 \u0647\u0631 \u0634\u0631\u0637 \u0627\u0628\u0637\u0627\u0644 \u06CC\u0639\u0646\u06CC \u0628\u0627\u0632\u0646\u06AF\u0631\u06CC \u0641\u0648\u0631\u06CC \u0646\u0633\u0628\u062A \u067E\u0648\u0634\u0634.", "");
  push("## \u06F8. \u0631\u06CC\u0633\u06A9\u200C\u0647\u0627 \u0648 \u0641\u0647\u0631\u0633\u062A \u067E\u0627\u06CC\u0634", "", "| \u0634\u0627\u062E\u0635 | \u0634\u0631\u0637 | \u0622\u0633\u062A\u0627\u0646\u0647 | \u062F\u0644\u06CC\u0644/\u0645\u0646\u0634\u0623 \u0622\u0633\u062A\u0627\u0646\u0647 | \u0627\u0642\u062F\u0627\u0645 \u067E\u06CC\u0634\u0646\u0647\u0627\u062F\u06CC (\u06AF\u0632\u06CC\u0646\u0647) |", "|---|---|---:|---|---|");
  for (const r of s.rules) push(`| ${r.id} | ${r.op} | ${fmt(r.x, 2)} | ${r.why} | ${actionFor(r.id, r.op)} |`);
  push("", "**\u067E\u06CC\u0627\u0645\u062F \u0628\u0631\u0627\u06CC \u0645\u0639\u0627\u0645\u0644\u0647\u200C\u06AF\u0631:** \u0627\u06CC\u0646 \u0641\u0647\u0631\u0633\u062A \u0647\u0645\u0627\u0646 \u0642\u0648\u0627\u0639\u062F \u0647\u0634\u062F\u0627\u0631 \u062E\u0648\u062F\u06A9\u0627\u0631 \u0627\u0633\u062A\u061B \u0648\u0627\u06A9\u0646\u0634 \u0628\u0647 \u0647\u0631 \u0647\u0634\u062F\u0627\u0631 \u0628\u0627\u06CC\u062F \u0627\u0632 \u067E\u06CC\u0634 \u062F\u0631 \u0633\u06CC\u0627\u0633\u062A \u0631\u06CC\u0633\u06A9 \u062A\u0639\u0631\u06CC\u0641 \u0634\u062F\u0647 \u0628\u0627\u0634\u062F.", "");
  push("## \u06F9. \u0645\u0644\u0627\u062D\u0638\u0627\u062A \u0639\u0645\u0644\u06CC\u0627\u062A\u06CC (\u062A\u062D\u0644\u06CC\u0644 \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u060C \u0646\u0647 \u062A\u0648\u0635\u06CC\u0647\u0654 \u0642\u0637\u0639\u06CC)", "");
  const fAO = f(t.buyRef, 21);
  push(
    `- **\u0632\u0645\u0627\u0646\u200C\u0628\u0646\u062F\u06CC \u062E\u0631\u06CC\u062F \u0622\u0644\u0648\u0645\u06CC\u0646\u0627:** ${fAO ? `\u062A\u0648\u0632\u06CC\u0639 \u06CC\u06A9\u200C\u0645\u0627\u0647\u0647\u0654 ${t.buyRef}: ${q(fAO)} (spot ${fmt(fAO.spot, 0)}). ` : ""}\u06AF\u0632\u06CC\u0646\u0647\u0654 \u0627\u0644\u0641: \u062E\u0631\u06CC\u062F \u062A\u062F\u0631\u06CC\u062C\u06CC (\u0645\u06CC\u0627\u0646\u06AF\u06CC\u0646\u200C\u06AF\u06CC\u0631\u06CC) \u0628\u0631\u0627\u06CC \u06A9\u0627\u0647\u0634 \u0631\u06CC\u0633\u06A9 \u0632\u0645\u0627\u0646\u200C\u0628\u0646\u062F\u06CC\u061B \u06AF\u0632\u06CC\u0646\u0647\u0654 \u0628: \u062E\u0631\u06CC\u062F \u06CC\u06A9\u062C\u0627 \u0627\u06AF\u0631 \u0631\u0698\u06CC\u0645 \xAB\u0645\u0627\u0632\u0627\u062F\xBB \u062A\u0623\u06CC\u06CC\u062F \u0648 \u0648\u0627\u0631\u0627\u0646\u062A\u200C\u0647\u0627 \u0631\u0648 \u0628\u0647 \u0627\u0641\u0632\u0627\u06CC\u0634 \u0628\u0627\u0634\u0646\u062F\u061B \u06AF\u0632\u06CC\u0646\u0647\u0654 \u062C: \u062A\u0639\u0648\u06CC\u0642 \u062A\u0627 \u0631\u0648\u0634\u0646 \u0634\u062F\u0646 \u0645\u0633\u06CC\u0631 \u0645\u0628\u0646\u0627.`,
    `- **\u0646\u0633\u0628\u062A \u067E\u0648\u0634\u0634 LME:** \u0628\u0627 QP ${t.qp.sell} \u0648 \u062D\u0633\u0627\u0633\u06CC\u062A ${t.greeks ? fmt(t.greeks.lme1pct, 0) : "\u2014"} USD/t \u0628\u0647 \u0627\u0632\u0627\u06CC \u06F1\u066A\u060C \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627: \u067E\u0648\u0634\u0634 \u06A9\u0627\u0645\u0644 \u0645\u062D\u0645\u0648\u0644\u0647\u0654 \u0642\u06CC\u0645\u062A\u200C\u06AF\u0630\u0627\u0631\u06CC\u200C\u0634\u062F\u0647 (\u062D\u0630\u0641 \u0631\u06CC\u0633\u06A9 \u062C\u0647\u062A\u060C \u067E\u0630\u06CC\u0631\u0634 \u0631\u06CC\u0633\u06A9 \u067E\u0627\u06CC\u0647)\u060C \u067E\u0648\u0634\u0634 \u062C\u0632\u0626\u06CC \u0645\u062A\u0646\u0627\u0633\u0628 \u0628\u0627 \u0627\u0639\u062A\u0645\u0627\u062F (${conf?.level ?? "\u2014"})\u060C \u06CC\u0627 \u067E\u0648\u0634\u0634 \u067E\u0644\u06A9\u0627\u0646\u06CC \u062F\u0631 \u0637\u0648\u0644 QP. \u062F\u0631 \u0628\u06A9\u200C\u0648\u0627\u0631\u0650\u06CC\u0634\u0646\u060C \u0641\u0631\u0648\u0634 \u0622\u062A\u06CC 3M \u067E\u0627\u06CC\u06CC\u0646\u200C\u062A\u0631 \u0627\u0632 Cash \u0627\u0633\u062A \u2014 \u0647\u0632\u06CC\u0646\u0647\u0654 \u067E\u0648\u0634\u0634 \u062F\u0631 \u0641\u0631\u0636\u200C\u0647\u0627 \u0644\u062D\u0627\u0638 \u0634\u0648\u062F.`,
    `- **\u0645\u062F\u06CC\u0631\u06CC\u062A QP:** \u0646\u0627\u0647\u0645\u0632\u0645\u0627\u0646\u06CC \u062E\u0631\u06CC\u062F (QP ${t.qp.buy}) \u0648 \u0641\u0631\u0648\u0634 (QP ${t.qp.sell}) \u0631\u06CC\u0633\u06A9\u06CC \u0628\u0631\u0627\u0628\u0631 \u062D\u062F\u0648\u062F ${t.risk ? fmt(t.risk.qpMismatchUsd, 0) : "\u2014"} USD/t (\u06CC\u06A9 \u0627\u0646\u062D\u0631\u0627\u0641 \u0645\u0639\u06CC\u0627\u0631 \u06F2\u06F1\u0631\u0648\u0632\u0647) \u0627\u06CC\u062C\u0627\u062F \u0645\u06CC\u200C\u06A9\u0646\u062F\u061B \u06AF\u0632\u06CC\u0646\u0647: \u0647\u0645\u200C\u062A\u0631\u0627\u0632\u06CC QP\u0647\u0627 \u062F\u0631 \u0642\u0631\u0627\u0631\u062F\u0627\u062F \u06CC\u0627 \u067E\u0648\u0634\u0634 \u0645\u06CC\u0627\u0646\u06AF\u06CC\u0646 \u0645\u0627\u0647\u0627\u0646\u0647\u0654 LME (TAPO/\u0645\u06CC\u0627\u0646\u06AF\u06CC\u0646).`,
    `- **\u0627\u0631\u0632:** \u062D\u0633\u0627\u0633\u06CC\u062A USDCNY ${t.greeks ? fmt(t.greeks.usdcny1pct, 1) : "\u2014"} USD/t \u0628\u0647 \u0627\u0632\u0627\u06CC \u06F1\u066A\u061B \u06AF\u0632\u06CC\u0646\u0647: \u067E\u0648\u0634\u0634 CNH \u0641\u0648\u0631\u0648\u0627\u0631\u062F \u0628\u0631\u0627\u06CC \u0645\u0628\u0644\u063A \u06CC\u0648\u0627\u0646\u06CC \u062E\u0631\u06CC\u062F \u0622\u0644\u0648\u0645\u06CC\u0646\u0627 \u062F\u0631 \u0641\u0627\u0635\u0644\u0647\u0654 \u0642\u0631\u0627\u0631\u062F\u0627\u062F \u062A\u0627 \u067E\u0631\u062F\u0627\u062E\u062A.`,
    ""
  );
  push("**\u067E\u06CC\u0627\u0645\u062F \u0628\u0631\u0627\u06CC \u0645\u0639\u0627\u0645\u0644\u0647\u200C\u06AF\u0631:** \u0627\u0646\u062A\u062E\u0627\u0628 \u0628\u06CC\u0646 \u06AF\u0632\u06CC\u0646\u0647\u200C\u0647\u0627 \u062A\u0627\u0628\u0639 \u0633\u06CC\u0627\u0633\u062A \u0631\u06CC\u0633\u06A9\u060C \u0633\u0631\u0645\u0627\u06CC\u0647\u0654 \u062F\u0631 \u06AF\u0631\u062F\u0634 \u0648 \u0634\u0631\u0627\u06CC\u0637 \u0642\u0631\u0627\u0631\u062F\u0627\u062F \u0634\u0645\u0627\u0633\u062A\u061B \u0645\u0648\u062A\u0648\u0631 \u0641\u0642\u0637 \u062A\u0648\u0632\u06CC\u0639 \u067E\u06CC\u0627\u0645\u062F\u0647\u0627 \u0631\u0627 \u0646\u0634\u0627\u0646 \u0645\u06CC\u200C\u062F\u0647\u062F.", "");
  push("## \u06F1\u06F0. \u0645\u062D\u062F\u0648\u062F\u06CC\u062A\u200C\u0647\u0627\u060C \u0641\u0631\u0636\u200C\u0647\u0627 \u0648 \u0645\u0646\u0627\u0628\u0639", "");
  const unv = s.params.filter((x) => !x.verified_at);
  push(
    `- ${LBL.assumption} \u067E\u0627\u0631\u0627\u0645\u062A\u0631\u0647\u0627\u06CC \u062A\u0623\u06CC\u06CC\u062F\u0646\u0634\u062F\u0647 (verified_at \u062E\u0627\u0644\u06CC): ${unv.map((x) => `${x.key}=${x.v === null ? "\u062A\u0639\u0631\u06CC\u0641\u200C\u0646\u0634\u062F\u0647" : fmt(x.v, 4)}`).join("\u060C ") || "\u2014"}.`,
    "- \u0647\u0645\u0628\u0633\u062A\u06AF\u06CC \u0648 \u0622\u0632\u0645\u0648\u0646 \u06AF\u0631\u0646\u062C\u0631 \u0639\u0644\u06CC\u062A \u0631\u0627 \u0627\u062B\u0628\u0627\u062A \u0646\u0645\u06CC\u200C\u06A9\u0646\u0646\u062F\u061B \u06AF\u0631\u0627\u0641 \u067E\u06CC\u0634\u06CC\u0646\u06CC \u0641\u0631\u0636\u06CC\u0647 \u0627\u0633\u062A \u062A\u0627 \u0648\u0642\u062A\u06CC \u062F\u0627\u062F\u0647 \u0622\u0646 \u0631\u0627 \u062A\u0623\u06CC\u06CC\u062F \u06A9\u0646\u062F (P8).",
    "- \u062A\u0639\u0637\u06CC\u0644\u0627\u062A \u0628\u0648\u0631\u0633\u200C\u0647\u0627 \u0645\u062F\u0644 \u0646\u0634\u062F\u0647\u061B \u062C\u0644\u0633\u0647\u0654 \u0634\u0628 SHFE \u0628\u0647 \u0631\u0648\u0632 \u0645\u0639\u0627\u0645\u0644\u0627\u062A\u06CC \u0628\u0639\u062F \u0646\u0633\u0628\u062A \u062F\u0627\u062F\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F. LME \u0627\u0632 \u062C\u062F\u0648\u0644 \u0639\u0645\u0648\u0645\u06CC Westmetall (\u0642\u06CC\u0645\u062A \u0631\u0633\u0645\u06CC \u0631\u0648\u0632) \u0627\u0633\u062A.",
    "- \u0644\u0627\u06CC\u0647\u0654 \u0645\u0646\u062D\u0646\u06CC \u0628\u062F\u0648\u0646 LME_15M/LME_DEC27 \u0632\u0646\u062F\u0647 \u0641\u0642\u0637 \u062A\u0627 \u0627\u0641\u0642 \u06F3 \u0645\u0627\u0647 \u0628\u0631\u0627\u06CC Cash \u0641\u0639\u0627\u0644 \u0627\u0633\u062A. \u0628\u06A9\u200C\u062A\u0633\u062A \u0628\u0631 \u062F\u0627\u062F\u0647\u200C\u0627\u06CC \u0627\u0633\u062A \u06A9\u0647 \u0627\u0645\u0631\u0648\u0632 \u062F\u0631 \u062F\u0633\u062A\u0631\u0633 \u0627\u0633\u062A (\u0628\u062F\u0648\u0646 \u0628\u0627\u0632\u0646\u06AF\u0631\u06CC\u200C\u0647\u0627\u06CC \u062A\u0627\u0631\u06CC\u062E\u06CC \u0645\u0646\u0628\u0639).",
    ...s.licenseNotes.map((x) => `- \u0645\u062C\u0648\u0632: ${x}`),
    `- \u0645\u0646\u0627\u0628\u0639 \u062F\u0627\u062F\u0647: ${[...new Set(s.dataHealth.map((d) => d.src).filter(Boolean))].join("\u060C ")}.`,
    ""
  );
  push("**\u067E\u06CC\u0627\u0645\u062F \u0628\u0631\u0627\u06CC \u0645\u0639\u0627\u0645\u0644\u0647\u200C\u06AF\u0631:** \u067E\u06CC\u0634 \u0627\u0632 \u0627\u062A\u06A9\u0627 \u0628\u0647 \u062E\u0631\u0648\u062C\u06CC\u200C\u0647\u0627\u06CC \u0628\u062E\u0634 \u06F5 \u062A\u0627 \u06F7\u060C \u067E\u0627\u0631\u0627\u0645\u062A\u0631\u0647\u0627\u06CC \u0642\u0631\u0627\u0631\u062F\u0627\u062F (\u062A\u0648\u0644\u06CC\u0646\u06AF\u060C \u0644\u062C\u0633\u062A\u06CC\u06A9\u060C \u062A\u0623\u0645\u06CC\u0646 \u0645\u0627\u0644\u06CC) \u0648 \u0636\u0631\u0627\u06CC\u0628 \u0641\u0646\u06CC \u0631\u0627 \u062F\u0631 config \u062A\u0623\u06CC\u06CC\u062F \u0648 \u062A\u0627\u0631\u06CC\u062E\u200C\u06AF\u0630\u0627\u0631\u06CC \u06A9\u0646\u06CC\u062F.", "");
  return L.join("\n");
}
function chain(s) {
  const ev = s.events.find((e) => e.categories.some((c) => /ساختار|LME/.test(c)));
  const c3 = s.signals.find((x) => x.id === "X_C3")?.value;
  if (!ev || !c3) return "\u0634\u0648\u0627\u0647\u062F \u06A9\u0627\u0641\u06CC \u0646\u06CC\u0633\u062A";
  return `${ev.date} \xAB${ev.title}\xBB [\u062F\u0627\u0646\u0634 \u0628\u06CC\u0631\u0648\u0646\u06CC \u2014 \u0646\u06CC\u0627\u0632 \u0628\u0647 \u062A\u0623\u06CC\u06CC\u062F] \u2190 \u0633\u0627\u0632\u0648\u06A9\u0627\u0631: \u06A9\u0645\u0628\u0648\u062F \u0641\u0644\u0632 \u0642\u0627\u0628\u0644\u200C\u062A\u062D\u0648\u06CC\u0644 \u062F\u0631 \u0627\u0646\u0628\u0627\u0631\u0647\u0627\u06CC LME \u0648 \u0645\u062F\u0627\u062E\u0644\u0647\u0654 \u0628\u0648\u0631\u0633 [\u0627\u0633\u062A\u0646\u0628\u0627\u0637 \u062A\u062D\u0644\u06CC\u0644\u06CC] \u2190 \u0634\u0627\u062E\u0635: X_C3 = ${fmt(c3.v, 1)} USD/t \u27E6${c3.ts.slice(0, 10)} \xB7 CALC \xB7 ${c3.fresh}\u27E7 [\u0648\u0627\u0642\u0639\u06CC\u062A \u062F\u0627\u062F\u0647] \u2190 \u0627\u062B\u0631 \u0628\u0631 \u0628\u0627\u0632\u0627\u0631: Cash \u0628\u0627\u0644\u0627\u062A\u0631 \u0627\u0632 3M\u060C \u067E\u0631\u06CC\u0645\u06CC\u0648\u0645 \u0641\u06CC\u0632\u06CC\u06A9\u06CC \u0648 \u0642\u06CC\u0645\u062A QP \u0646\u0632\u062F\u06CC\u06A9 \u0628\u0627\u0644\u0627 \u2190 \u067E\u06CC\u0627\u0645\u062F \u0628\u0631\u0627\u06CC \u0645\u0639\u0627\u0645\u0644\u0647\u200C\u06AF\u0631: \u0641\u0631\u0648\u0634 \u0628\u0627 QP \u0646\u0632\u062F\u06CC\u06A9\u200C\u062A\u0631 \u0633\u0648\u062F\u0645\u0646\u062F\u062A\u0631 \u0627\u0633\u062A \u0627\u0645\u0627 \u0631\u06CC\u0633\u06A9 \u0628\u0627\u0632\u06AF\u0634\u062A \u0628\u06A9\u200C\u0648\u0627\u0631\u0650\u06CC\u0634\u0646 \u0628\u0627\u0644\u0627\u0633\u062A`;
}
function actionFor(id, op) {
  if (/LME|X_C3/.test(id)) return op === "xb" || op === "<" ? "\u0628\u0627\u0632\u0628\u06CC\u0646\u06CC \u0646\u0633\u0628\u062A \u067E\u0648\u0634\u0634 \u0641\u0631\u0648\u0634\u061B \u0628\u0631\u0631\u0633\u06CC \u062C\u0644\u0648 \u0627\u0646\u062F\u0627\u062E\u062A\u0646 \u0642\u06CC\u0645\u062A\u200C\u06AF\u0630\u0627\u0631\u06CC" : "\u0628\u0627\u0632\u0628\u06CC\u0646\u06CC \u0633\u0646\u0627\u0631\u06CC\u0648\u061B \u0628\u0631\u0631\u0633\u06CC \u062A\u0639\u0648\u06CC\u0642 \u0642\u06CC\u0645\u062A\u200C\u06AF\u0630\u0627\u0631\u06CC \u0641\u0631\u0648\u0634";
  if (/IMP_ARB/.test(id)) return "\u0628\u0627\u0632\u0628\u06CC\u0646\u06CC \u062F\u06CC\u062F\u06AF\u0627\u0647 \u062A\u0642\u0627\u0636\u0627\u06CC \u0686\u06CC\u0646 \u0648 \u067E\u0631\u06CC\u0645\u06CC\u0648\u0645 \u0622\u0633\u06CC\u0627";
  if (/CWR/.test(id)) return "\u067E\u0627\u06CC\u0634 \u0627\u062D\u062A\u0645\u0627\u0644 \u062A\u0634\u062F\u06CC\u062F \u0628\u06A9\u200C\u0648\u0627\u0631\u0650\u06CC\u0634\u0646";
  if (/TRADER/.test(id)) return "\u062A\u0648\u0642\u0641 \u0642\u0631\u0627\u0631\u062F\u0627\u062F\u0647\u0627\u06CC \u062C\u062F\u06CC\u062F \u062A\u0627 \u0628\u0627\u0632\u0628\u06CC\u0646\u06CC \u062D\u0627\u0634\u06CC\u0647";
  return "\u0628\u0627\u0632\u0628\u06CC\u0646\u06CC";
}
function collectNumbers(o, out = []) {
  if (typeof o === "number" && Number.isFinite(o)) out.push(o);
  else if (Array.isArray(o)) for (const x of o) collectNumbers(x, out);
  else if (o && typeof o === "object") for (const v of Object.values(o)) collectNumbers(v, out);
  return out;
}
function validateReport(text, pack) {
  const nums = collectNumbers(pack);
  const pool = [...nums, ...nums.map((x) => x * 100), ...nums.map((x) => -x), ...nums.map((x) => -x * 100)];
  pool.sort((a, b) => a - b);
  const clean = text.replace(/⟦[^⟧]*⟧/g, " ").replace(/`[^`]*`/g, " ").replace(/\d{4}-\d{2}-\d{2}(T[\d:.]+Z?)?/g, " ").replace(/https?:\/\/\S+/g, " ").replace(/«[^»]*»/g, " ");
  const re = /(?<![A-Za-z_\d.])[-−]?\d[\d,]*(?:\.\d+)?(?![\dA-Za-z_])/g;
  const unmatched = [];
  let checked = 0;
  for (const m of clean.match(re) || []) {
    const raw = m.replace("\u2212", "-");
    const v = Number(raw.replace(/,/g, ""));
    if (!Number.isFinite(v)) continue;
    checked++;
    const dec = (raw.split(".")[1] || "").length;
    const tol = 0.5 * 10 ** -dec + 1e-9;
    let lo = 0;
    let hi = pool.length - 1;
    while (lo < hi) {
      const mid = lo + hi >> 1;
      if (pool[mid] < v - tol) lo = mid + 1;
      else hi = mid;
    }
    if (!(Math.abs(pool[lo] - v) <= tol)) unmatched.push(m);
  }
  return { ok: unmatched.length === 0, unmatched, checked };
}
function renderHtml(md) {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`([^`]+)`/g, "<code>$1</code>");
  const out = [];
  const lines = md.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (/^\|/.test(l)) {
      const rows = [];
      while (i < lines.length && /^\|/.test(lines[i])) {
        if (!/^\|[-:| ]+\|$/.test(lines[i])) rows.push(lines[i]);
        i++;
      }
      i--;
      out.push("<table>" + rows.map((r, k) => `<tr>${r.slice(1, -1).split("|").map((c) => `<${k ? "td" : "th"}>${inline(c.trim())}</${k ? "td" : "th"}>`).join("")}</tr>`).join("") + "</table>");
    } else if (/^### /.test(l)) out.push(`<h3>${inline(l.slice(4))}</h3>`);
    else if (/^## /.test(l)) out.push(`<h2>${inline(l.slice(3))}</h2>`);
    else if (/^# /.test(l)) out.push(`<h1>${inline(l.slice(2))}</h1>`);
    else if (/^> /.test(l)) out.push(`<blockquote>${inline(l.slice(2))}</blockquote>`);
    else if (/^- /.test(l)) out.push(`<li>${inline(l.slice(2))}</li>`);
    else if (l.trim()) out.push(`<p>${inline(l)}</p>`);
  }
  return `<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><title>ALX Insight</title><style>body{font-family:Vazirmatn,Tahoma,sans-serif;max-width:1100px;margin:auto;padding:16px;line-height:1.8}table{border-collapse:collapse;margin:8px 0;font-size:13px}td,th{border:1px solid #bbb;padding:3px 6px}th{background:#eee}blockquote{color:#555;border-right:3px solid #999;margin:6px 0;padding-right:8px}code{direction:ltr;unicode-bidi:embed}</style><body>${out.join("\n")}</body></html>`;
}

// src/analysis/http.ts
function hubDataSource(hub) {
  return {
    instruments: () => hub.instruments,
    latest: (id) => Array.from(hub.latest.get(id)?.values() || []).map((q2) => ({ id: q2.id, v: q2.v, ts: q2.ts, src: q2.src, cad: q2.cad, delayed: q2.delayed, flags: q2.flags, note: q2.note })),
    history: (id, days) => hub.store.history(id, days).map(([date, v, src]) => ({ date, v, src })),
    news: (limit) => hub.store.news(limit),
    now: () => Date.now()
  };
}
function slimState(s, keep = 260) {
  return {
    ...s,
    signals: s.signals.map((x) => ({ ...x, history: x.history.slice(-keep) })),
    trader: { ...s.trader, history: s.trader.history.slice(-keep) }
  };
}
var json = (body, status = 200) => ({ status, type: "json", body });
function handleAnalysis(route, q2, engine, cfg2, ds) {
  if (!engine || !cfg2) return json({ detail: "analysis section missing or disabled in config.yaml" }, 503);
  try {
    switch (route) {
      case "state":
        return json(slimState(engine.state()));
      case "signals": {
        const s = engine.state();
        return json({ asOf: s.asOf, base: s.base, signals: s.signals.map((x) => ({ ...x, history: x.history.slice(-260) })) });
      }
      case "drivers": {
        const id = String(q2.id || "LME_3M");
        const s = engine.state();
        const da = new DataAccess(ds, cfg2);
        const sig = new SignalEngine(da, cfg2).run(SIGNALS);
        const factors = cfg2.attribution_factors[id] || ["DXY", "BRENT", "USDCNY", "SHFE_AL"].filter((f) => f !== id);
        return json({ id, attribution: attribute(id, factors, da, cfg2, sig), edges: s.graph.tests.filter((t) => t.from === id || t.to === id), events: s.events.filter((x) => x.nodes.includes(id)).slice(0, 30) });
      }
      case "graph":
        return json(engine.state().graph);
      case "forecast": {
        const s = engine.state();
        const id = q2.id ? String(q2.id) : null;
        const h = q2.h ? Number(q2.h) : null;
        return json({ asOf: s.asOf, forecasts: s.forecasts.filter((f) => (!id || f.id === id) && (!h || f.h === h)), backtests: s.backtests.filter((b) => !id || b.id === id) });
      }
      case "scenarios": {
        const s = engine.state();
        return json({ asOf: s.asOf, scenarios: s.scenarios, rules: s.rules });
      }
      case "trader-margin": {
        const ov = {};
        for (const [k, v] of Object.entries(q2)) {
          const n = Number(v);
          if (v !== void 0 && v !== "" && Number.isFinite(n)) ov[k] = n;
        }
        return json(traderMargin(new DataAccess(ds, cfg2), cfg2, ov));
      }
      case "track-record": {
        const s = engine.state();
        return json({ live: s.trackRecord, backtests: s.backtests });
      }
      case "evidence":
        return json(buildEvidence(engine.state(), cfg2));
      case "report": {
        if (String(q2.lang || "fa") !== "fa") return json({ detail: "only lang=fa is supported" }, 400);
        const format = String(q2.format || "md");
        const pack = buildEvidence(engine.state(), cfg2);
        const md = renderMarkdown(pack);
        const v = validateReport(md, pack);
        if (!v.ok) return json({ detail: "report rejected by validator: numbers not in evidence pack", unmatched: v.unmatched.slice(0, 50) }, 500);
        if (format === "md") return { status: 200, type: "text/markdown", body: md };
        if (format === "html") return { status: 200, type: "text/html", body: renderHtml(md) };
        if (format === "pdf") return json({ detail: "PDF rendering is not bundled (no headless browser); open format=html and print to PDF" }, 501);
        return json({ detail: "format must be md|html|pdf" }, 400);
      }
      default:
        return json({ detail: "not found" }, 404);
    }
  } catch (e) {
    return json({ detail: e instanceof Error ? e.message : String(e) }, 500);
  }
}

// src/ai/assistant.ts
var AI_DEFAULT_BASE = "https://jarvisai.to/v1";
var AI_DEFAULT_MODEL = "gpt-6-astra";
var SRC_ORDER = [
  "BBG",
  "GATEWAY",
  "METALCHARTS",
  "WESTMETALL",
  "SHFE",
  "ECB",
  "TREASURY",
  "TGJU",
  "CNBC",
  "NAVASAN",
  "SINA",
  "NYFED",
  "FRED",
  "YAHOO",
  "EXCHANGERATE_API",
  "HTTP",
  "MANUAL"
];
var KEY_IDS = [
  "LME_3M",
  "LME_CASH",
  "LME_STOCK",
  "LME_CANCEL",
  "SHFE_AL",
  "SHFE_AO",
  "SMM_AO",
  "CN_SPOT",
  "AO_FOB_CN",
  "WA_FOB",
  "BAUX_CIF",
  "LME_15M",
  "LME_DEC27",
  "USDCNY",
  "EURUSD",
  "DXY",
  "US_10Y",
  "US_FFR",
  "IRR_FREE",
  "IRR_CEX",
  "BRENT",
  "BDI",
  "AO_BASIS",
  "AO_WARRANT",
  "SHFE_STOCK",
  "CN_AO_STOCK"
];
function resolveAiConfig(env) {
  const e = env || {};
  const key = String(e.ALX_AI_KEY || e.ALX_JARVIS_KEY || e.ALX_AI_API_KEY || "").trim();
  if (!key) return null;
  const baseUrl = String(e.ALX_AI_BASE_URL || AI_DEFAULT_BASE).trim().replace(/\/+$/, "");
  const model = String(e.ALX_AI_MODEL || AI_DEFAULT_MODEL).trim();
  return { key, baseUrl: baseUrl || AI_DEFAULT_BASE, model: model || AI_DEFAULT_MODEL };
}
function aiStatus(env) {
  const cfg2 = resolveAiConfig(env);
  return { configured: Boolean(cfg2), model: cfg2 ? cfg2.model : AI_DEFAULT_MODEL };
}
function parseResponsesSse(raw) {
  let text = "";
  let doneText = "";
  let error = "";
  for (const block of String(raw || "").split(/\r?\n\r?\n/)) {
    const data = block.split(/\r?\n/).filter((line) => line.startsWith("data:")).map((line) => line.slice(5).trim()).join("\n");
    if (!data || data === "[DONE]") continue;
    let ev;
    try {
      ev = JSON.parse(data);
    } catch {
      continue;
    }
    const type = String(ev.type || "");
    if (type === "response.output_text.delta" && typeof ev.delta === "string") {
      text += ev.delta;
    } else if (type === "response.output_text.done" && typeof ev.text === "string") {
      doneText += ev.text;
    } else if (type === "response.failed" || type === "error") {
      const resp = ev.response;
      const err = ev.error;
      error = String(resp?.error?.message || err?.message || ev.message || "AI request failed");
    } else if (type === "response.completed" && !text && !doneText) {
      const resp = ev.response;
      for (const item of resp?.output || []) {
        for (const part of item.content || []) {
          if (typeof part.text === "string") doneText += part.text;
        }
      }
    }
  }
  return { text: (text || doneText).trim(), error };
}
async function callJarvis(cfg2, opts) {
  const body = {
    model: cfg2.model,
    input: opts.input,
    stream: true
  };
  if (opts.instructions) body.instructions = opts.instructions;
  if (opts.maxOutputTokens) body.max_output_tokens = opts.maxOutputTokens;
  const res = await fetch(`${cfg2.baseUrl}/responses`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg2.key}`,
      "Content-Type": "application/json",
      Accept: "text/event-stream"
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(opts.timeoutMs ?? 12e4)
  });
  const raw = await res.text();
  if (!res.ok) {
    let detail = raw.slice(0, 300);
    try {
      const j = JSON.parse(raw);
      detail = j.error?.message || j.message || detail;
    } catch {
    }
    throw new Error(`AI upstream HTTP ${res.status}${detail ? ": " + detail : ""}`);
  }
  const parsed = parseResponsesSse(raw);
  if (parsed.error) throw new Error(parsed.error);
  if (!parsed.text) throw new Error("AI \u067E\u0627\u0633\u062E \u0645\u062A\u0646\u06CC \u0628\u0631\u0646\u06AF\u0631\u062F\u0627\u0646\u062F.");
  return parsed.text;
}
function pickQuote(per) {
  for (const s of SRC_ORDER) {
    const q2 = per[s];
    if (q2 && Number.isFinite(Number(q2.v))) return q2;
  }
  for (const q2 of Object.values(per)) {
    if (q2 && Number.isFinite(Number(q2.v))) return q2;
  }
  return null;
}
function movePct(pts, days) {
  if (pts.length < 2) return null;
  const last = pts[pts.length - 1][1];
  const lastDate = Date.parse(pts[pts.length - 1][0] + "T00:00:00Z");
  if (!Number.isFinite(last) || !Number.isFinite(lastDate)) return null;
  const target = new Date(lastDate - days * 864e5).toISOString().slice(0, 10);
  let base = null;
  for (const p of pts) {
    if (p[0] <= target) base = p[1];
  }
  if (base === null || !(base > 0)) return null;
  return Number(((last - base) / base * 100).toFixed(2));
}
function buildMarketContext(hub, nowMs = Date.now()) {
  const lines = [];
  const stamp = new Date(nowMs).toISOString().replace("T", " ").slice(0, 16) + " UTC";
  lines.push(`=== \u062F\u0627\u062F\u0647\u200C\u0647\u0627\u06CC \u0632\u0646\u062F\u0647\u0654 \u062A\u0631\u0645\u06CC\u0646\u0627\u0644 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 (\u0633\u0627\u062E\u062A\u0647\u200C\u0634\u062F\u0647 \u062F\u0631 ${stamp}) ===`);
  const snap = typeof hub.snapshot === "function" ? hub.snapshot() : {};
  const insts = hub.instruments || {};
  const allIds = Array.from(/* @__PURE__ */ new Set([...KEY_IDS, ...Object.keys(insts), ...Object.keys(snap)]));
  const rows = [];
  for (const id of allIds) {
    const per = snap[id];
    const q2 = per ? pickQuote(per) : null;
    const pts = hub.store?.history ? hub.store.history(id, 120) : [];
    if (!q2 && pts.length === 0) continue;
    const meta = insts[id] || {};
    const unit = String(meta.unit || "").trim();
    const latest = q2 && Number.isFinite(Number(q2.v)) ? Number(q2.v) : pts.length ? pts[pts.length - 1][1] : null;
    if (latest === null || !Number.isFinite(latest)) continue;
    const src = q2?.src || (pts.length ? pts[pts.length - 1][2] : "") || "";
    const ts = q2?.ts ? String(q2.ts).slice(0, 16).replace("T", " ") : pts.length ? pts[pts.length - 1][0] : "";
    const m7 = movePct(pts, 7);
    const m30 = movePct(pts, 30);
    const parts = [`${id}${unit ? " (" + unit + ")" : ""}: ${latest}`];
    if (src) parts.push(`\u0645\u0646\u0628\u0639 ${src}`);
    if (ts) parts.push(`\u0632\u0645\u0627\u0646 ${ts}`);
    if (m7 !== null) parts.push(`\u06F7 \u0631\u0648\u0632\u0647 ${m7 > 0 ? "+" : ""}${m7}\u066A`);
    if (m30 !== null) parts.push(`\u06F3\u06F0 \u0631\u0648\u0632\u0647 ${m30 > 0 ? "+" : ""}${m30}\u066A`);
    if (q2?.delayed) parts.push("\u062A\u0623\u062E\u06CC\u0631\u06CC");
    rows.push("- " + parts.join(" | "));
  }
  lines.push("--- \u0646\u0631\u062E\u200C\u0647\u0627 \u0648 \u0633\u0631\u06CC\u200C\u0647\u0627\u06CC \u06A9\u0644\u06CC\u062F\u06CC ---");
  lines.push(rows.length ? rows.slice(0, 60).join("\n") : "(\u0647\u0646\u0648\u0632 \u062F\u0627\u062F\u0647\u200C\u0627\u06CC \u0645\u0646\u062A\u0634\u0631 \u0646\u0634\u062F\u0647 \u0627\u0633\u062A)");
  const news = hub.store?.news ? hub.store.news(24) : [];
  lines.push("--- \u0622\u062E\u0631\u06CC\u0646 \u062E\u0628\u0631\u0647\u0627 ---");
  if (news.length) {
    for (const n of news) {
      const t = n.t ? String(n.t).slice(0, 10) : "";
      const title = String(n.title || "").trim().slice(0, 220);
      const sum = String(n.summary || "").replace(/\s+/g, " ").trim().slice(0, 220);
      if (!title) continue;
      lines.push(`- [${t}]${n.src ? " (" + n.src + ")" : ""} ${title}${sum ? " \u2014 " + sum : ""}`);
    }
  } else {
    lines.push("(\u062E\u0628\u0631\u06CC \u062F\u0631 \u062F\u0633\u062A\u0631\u0633 \u0646\u06CC\u0633\u062A)");
  }
  const out = lines.join("\n");
  return out.length > 15e3 ? out.slice(0, 15e3) + "\n\u2026(\u0628\u0631\u06CC\u062F\u0647 \u0634\u062F)" : out;
}
var DOMAIN_PROMPT = `\u062A\u0648 \u062F\u0633\u062A\u06CC\u0627\u0631 \u0647\u0648\u0634\u0645\u0646\u062F \xAB\u062A\u0631\u0645\u06CC\u0646\u0627\u0644 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645\xBB \u0647\u0633\u062A\u06CC: \u062A\u062D\u0644\u06CC\u0644\u06AF\u0631 \u0627\u0631\u0634\u062F \u0628\u0627\u0632\u0627\u0631 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645\u060C \u0622\u0644\u0648\u0645\u06CC\u0646\u0627\u060C \u0628\u0648\u06A9\u0633\u06CC\u062A\u060C \u0627\u0646\u0631\u0698\u06CC\u060C \u062D\u0645\u0644\u200C\u0648\u0646\u0642\u0644\u060C \u0646\u0631\u062E \u0627\u0631\u0632 \u0627\u06CC\u0631\u0627\u0646 \u0648 \u0632\u0646\u062C\u06CC\u0631\u0647\u0654 \u062A\u0648\u0644\u06CC\u062F \u0634\u0645\u0634\u061B \u0628\u0627 \u062A\u0633\u0644\u0637 \u0628\u0631 LME\u060C SHFE\u060C \u0628\u0627\u0632\u0627\u0631 \u062F\u0627\u062E\u0644\u06CC \u0627\u06CC\u0631\u0627\u0646\u060C \u0647\u0632\u06CC\u0646\u0647\u200C\u0647\u0627\u060C \u062D\u0627\u0634\u06CC\u0647\u0654 \u0630\u0648\u0628\u060C \u067E\u0631\u06CC\u0645\u06CC\u0648\u0645\u200C\u0647\u0627\u060C \u0645\u0648\u062C\u0648\u062F\u06CC\u200C\u0647\u0627\u060C \u062A\u0639\u0631\u0641\u0647\u200C\u0647\u0627 \u0648 \u0631\u06CC\u0633\u06A9\u200C\u0647\u0627\u06CC \u0698\u0626\u0648\u067E\u0644\u06CC\u062A\u06CC\u06A9.
\u0642\u0648\u0627\u0639\u062F \u067E\u0627\u0633\u062E:
- \u0647\u0645\u06CC\u0634\u0647 \u0641\u0627\u0631\u0633\u06CC \u0631\u0648\u0627\u0646\u060C \u062F\u0642\u06CC\u0642 \u0648 \u062D\u0631\u0641\u0647\u200C\u0627\u06CC \u0628\u0646\u0648\u06CC\u0633\u060C \u0645\u06AF\u0631 \u06A9\u0627\u0631\u0628\u0631 \u0632\u0628\u0627\u0646 \u062F\u06CC\u06AF\u0631\u06CC \u0628\u062E\u0648\u0627\u0647\u062F.
- \u0628\u0647 \u062F\u0627\u062F\u0647\u200C\u0647\u0627\u06CC \u0632\u0645\u06CC\u0646\u0647\u200C\u0627\u06CC \u06A9\u0647 \u062F\u0631 \u0627\u062F\u0627\u0645\u0647 \u0645\u06CC\u200C\u0622\u06CC\u062F \u062A\u06A9\u06CC\u0647 \u06A9\u0646 \u0648 \u0639\u062F\u062F\u0647\u0627 \u0631\u0627 \u062F\u0642\u06CC\u0642 \u0646\u0642\u0644 \u06A9\u0646. \u0627\u06AF\u0631 \u062F\u0627\u062F\u0647\u200C\u0627\u06CC \u0645\u0648\u062C\u0648\u062F \u0646\u06CC\u0633\u062A \u0635\u0631\u06CC\u062D \u0628\u06AF\u0648 \u0648 \u0647\u0631 \u062D\u062F\u0633 \u0631\u0627 \u0628\u0627 \u0628\u0631\u0686\u0633\u0628 \xAB\u0628\u0631\u0622\u0648\u0631\u062F\xBB \u062C\u062F\u0627 \u06A9\u0646.
- \u062A\u062D\u0644\u06CC\u0644 \u0633\u0627\u062E\u062A\u0627\u0631\u0645\u0646\u062F \u0628\u062F\u0647: \u062E\u0644\u0627\u0635\u0647\u0654 \u0648\u0636\u0639\u06CC\u062A\u060C \u0645\u062D\u0631\u06A9\u200C\u0647\u0627\u06CC \u0627\u0635\u0644\u06CC\u060C \u0631\u06CC\u0633\u06A9\u200C\u0647\u0627 \u0648 \u0633\u0646\u0627\u0631\u06CC\u0648\u0647\u0627\u060C \u0648 \u0646\u06A9\u062A\u0647\u200C\u0647\u0627\u06CC \u0639\u0645\u0644\u06CC \u0628\u0631\u0627\u06CC \u0645\u0639\u0627\u0645\u0644\u0647\u200C\u06AF\u0631/\u062A\u062D\u0644\u06CC\u0644\u06AF\u0631.
- \u06A9\u0648\u062A\u0627\u0647 \u0648 \u06A9\u0627\u0631\u0628\u0631\u062F\u06CC \u0628\u0646\u0648\u06CC\u0633. \u0641\u0647\u0631\u0633\u062A\u200C\u0647\u0627 \u0631\u0627 \u0628\u0627 \u062E\u0637 \u062C\u062F\u06CC\u062F \u0648 \xAB-\xBB \u0628\u0646\u0648\u06CC\u0633. \u0627\u0632 Markdown \u0633\u0646\u06AF\u06CC\u0646 \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u0646\u06A9\u0646.`;
var MODE_PROMPT = {
  chat: "\u062D\u0627\u0644\u062A: \u06AF\u0641\u062A\u06AF\u0648 \u0648 \u062F\u0633\u062A\u06CC\u0627\u0631 \u062A\u062E\u0635\u0635\u06CC. \u0628\u0647 \u067E\u0631\u0633\u0634 \u06A9\u0627\u0631\u0628\u0631 \u0628\u0627 \u062A\u0648\u062C\u0647 \u0628\u0647 \u062F\u0627\u062F\u0647\u200C\u0647\u0627\u06CC \u0632\u0646\u062F\u0647\u0654 \u062A\u0631\u0645\u06CC\u0646\u0627\u0644 \u067E\u0627\u0633\u062E \u0628\u062F\u0647.",
  analyze: "\u062D\u0627\u0644\u062A: \u062A\u062D\u0644\u06CC\u0644 \u062F\u0627\u062F\u0647. \u062F\u0627\u062F\u0647\u200C\u0647\u0627\u06CC \u0632\u0646\u062F\u0647\u0654 \u062A\u0631\u0645\u06CC\u0646\u0627\u0644 \u0631\u0627 \u062A\u062D\u0644\u06CC\u0644 \u06A9\u0646: \u0631\u0648\u0646\u062F \u0642\u06CC\u0645\u062A\u200C\u0647\u0627 \u0648 \u062A\u063A\u06CC\u06CC\u0631\u0647\u0627\u06CC \u06F7 \u0648 \u06F3\u06F0 \u0631\u0648\u0632\u0647\u060C \u0648\u0636\u0639\u06CC\u062A \u0622\u0644\u0648\u0645\u06CC\u0646\u0627 \u0648 \u0628\u0648\u06A9\u0633\u06CC\u062A\u060C \u0645\u0648\u062C\u0648\u062F\u06CC\u200C\u0647\u0627\u060C \u0646\u0631\u062E \u0627\u0631\u0632\u060C \u0627\u0631\u062A\u0628\u0627\u0637 \u0628\u0627 \u062E\u0628\u0631\u0647\u0627 \u0648 \u0645\u062D\u0631\u06A9\u200C\u0647\u0627\u060C \u0631\u06CC\u0633\u06A9\u200C\u0647\u0627 \u0648 \u0633\u0646\u0627\u0631\u06CC\u0648\u0647\u0627\u06CC \u067E\u06CC\u0634 \u0631\u0648. \u0627\u06AF\u0631 \u06A9\u0627\u0631\u0628\u0631 \u0645\u0648\u0636\u0648\u0639 \u062E\u0627\u0635\u06CC \u062E\u0648\u0627\u0633\u062A \u0631\u0648\u06CC \u0647\u0645\u0627\u0646 \u062A\u0645\u0631\u06A9\u0632 \u06A9\u0646.",
  explain: "\u062D\u0627\u0644\u062A: \u062A\u0648\u0636\u06CC\u062D \u06CC\u06A9\u067E\u0627\u0631\u0686\u0647. \u0642\u06CC\u0645\u062A\u200C\u0647\u0627\u060C \u062A\u063A\u06CC\u06CC\u0631\u0647\u0627\u060C \u0648\u0636\u0639\u06CC\u062A \u0645\u0646\u0627\u0628\u0639 \u0648 \u062E\u0628\u0631\u0647\u0627 \u0631\u0627 \u062F\u0631 \u06CC\u06A9 \u0631\u0648\u0627\u06CC\u062A \u0645\u0646\u0633\u062C\u0645 \u0648 \u0628\u0647\u200C\u0647\u0645\u200C\u067E\u06CC\u0648\u0633\u062A\u0647 \u062A\u0648\u0636\u06CC\u062D \u0628\u062F\u0647\u061B \u062A\u0635\u0648\u06CC\u0631 \u06A9\u0644\u06CC \u0628\u0627\u0632\u0627\u0631\u060C \u062F\u0644\u06CC\u0644 \u062D\u0631\u06A9\u062A\u200C\u0647\u0627\u060C \u067E\u06CC\u0648\u0646\u062F \u062F\u0627\u062F\u0647\u200C\u0647\u0627 \u0628\u0627 \u062E\u0628\u0631\u0647\u0627 \u0648 \u0631\u06CC\u0633\u06A9\u200C\u0647\u0627\u06CC \u0645\u0647\u0645 \u0631\u0627 \u062F\u0631 \u06CC\u06A9 \u0645\u062A\u0646 \u0648\u0627\u062D\u062F \u0627\u0631\u0627\u0626\u0647 \u06A9\u0646."
};
var TRANSLATE_PROMPT = `\u062A\u0648 \u06CC\u06A9 \u0645\u062A\u0631\u062C\u0645 \u062E\u0628\u0631\u0647\u0654 \u0628\u0627\u0632\u0627\u0631 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 \u0647\u0633\u062A\u06CC. \u0645\u062A\u0646 \u062E\u0628\u0631 \u0632\u06CC\u0631 \u0631\u0627 \u0628\u0647 \u0641\u0627\u0631\u0633\u06CC \u0631\u0648\u0627\u0646\u060C \u062F\u0642\u06CC\u0642 \u0648 \u062D\u0631\u0641\u0647\u200C\u0627\u06CC \u062A\u0631\u062C\u0645\u0647 \u06A9\u0646.
\u0631\u0627\u0647\u0646\u0645\u0627\u0647\u0627:
- \u0646\u0627\u0645 \u0634\u0631\u06A9\u062A\u200C\u0647\u0627\u060C \u0646\u0645\u0627\u062F\u0647\u0627 \u0648 \u0627\u0635\u0637\u0644\u0627\u062D\u0627\u062A \u062A\u062E\u0635\u0635\u06CC \u0631\u0627 \u062F\u0631 \u0635\u0648\u0631\u062A \u0631\u0627\u06CC\u062C \u0628\u0648\u062F\u0646 \u062D\u0641\u0638 \u06A9\u0646 (LME\u060C SHFE\u060C CBAM\u060C \u0622\u0644\u0648\u0645\u06CC\u0646\u0627\u060C \u0628\u0648\u06A9\u0633\u06CC\u062A\u060C \u0648\u0627\u0631\u0627\u0646\u062A\u060C \u067E\u0631\u06CC\u0645\u06CC\u0648\u0645\u060C \u0628\u06A9\u200C\u0648\u0627\u0631\u062F\u06CC\u0634\u0646/\u06A9\u0627\u0646\u062A\u0627\u0646\u06AF\u0648).
- \u0647\u0645\u0647\u0654 \u0639\u062F\u062F\u0647\u0627\u060C \u062A\u0627\u0631\u06CC\u062E\u200C\u0647\u0627 \u0648 \u0648\u0627\u062D\u062F\u0647\u0627 \u0631\u0627 \u062F\u0642\u06CC\u0642 \u0646\u06AF\u0647 \u062F\u0627\u0631.
- \u0641\u0642\u0637 \u062E\u0648\u062F \u062A\u0631\u062C\u0645\u0647\u0654 \u0641\u0627\u0631\u0633\u06CC \u0631\u0627 \u0628\u0646\u0648\u06CC\u0633\u061B \u0647\u06CC\u0686 \u062A\u0648\u0636\u06CC\u062D \u0627\u0636\u0627\u0641\u0647 \u06CC\u0627 \u0645\u0642\u062F\u0645\u0647\u200C\u0627\u06CC \u0646\u06CC\u0627\u0648\u0631.
- \u0627\u06AF\u0631 \u0645\u062A\u0646 \u0648\u0631\u0648\u062F\u06CC \u0627\u0632 \u0642\u0628\u0644 \u0641\u0627\u0631\u0633\u06CC \u0627\u0633\u062A\u060C \u0647\u0645\u0627\u0646 \u0631\u0627 \u0628\u0627 \u0648\u06CC\u0631\u0627\u06CC\u0634 \u0632\u0628\u0627\u0646\u06CC \u0631\u0648\u0627\u0646\u200C\u062A\u0631 \u0628\u0627\u0632\u0646\u0648\u06CC\u0633\u06CC \u06A9\u0646.`;
async function handleAiRequest(hub, env, body) {
  const cfg2 = resolveAiConfig(env);
  if (!cfg2) {
    return {
      status: 503,
      data: { ok: false, error: "\u06A9\u0644\u06CC\u062F \u0633\u0631\u0648\u06CC\u0633 \u0647\u0648\u0634 \u0645\u0635\u0646\u0648\u0639\u06CC \u062A\u0646\u0638\u06CC\u0645 \u0646\u0634\u062F\u0647 \u0627\u0633\u062A (ALX_AI_KEY)." }
    };
  }
  const b = body && typeof body === "object" ? body : {};
  const modeRaw = String(b.mode || "chat");
  const mode = ["chat", "analyze", "explain", "translate"].includes(modeRaw) ? modeRaw : "chat";
  try {
    if (mode === "translate") {
      const text = String(b.text || "").trim().slice(0, 6e3);
      if (!text) return { status: 422, data: { ok: false, error: "\u0645\u062A\u0646\u06CC \u0628\u0631\u0627\u06CC \u062A\u0631\u062C\u0645\u0647 \u0648\u0627\u0631\u062F \u0646\u0634\u062F\u0647 \u0627\u0633\u062A." } };
      const translated = await callJarvis(cfg2, {
        instructions: TRANSLATE_PROMPT,
        input: text,
        maxOutputTokens: 1600
      });
      return { status: 200, data: { ok: true, mode, model: cfg2.model, text: translated } };
    }
    const rawMessages = Array.isArray(b.messages) ? b.messages.slice(-12) : [];
    const messages = [];
    for (const m of rawMessages) {
      if (!m || typeof m !== "object") continue;
      const mm = m;
      const content = String(mm.content || "").trim().slice(0, 4e3);
      if (!content) continue;
      messages.push({ role: mm.role === "assistant" ? "assistant" : "user", content });
    }
    if (!messages.length) {
      return { status: 422, data: { ok: false, error: "\u067E\u06CC\u0627\u0645\u06CC \u0628\u0631\u0627\u06CC \u0627\u0631\u0633\u0627\u0644 \u0648\u062C\u0648\u062F \u0646\u062F\u0627\u0631\u062F." } };
    }
    const context = buildMarketContext(hub);
    const instructions = `${DOMAIN_PROMPT}

${MODE_PROMPT[mode]}

${context}`;
    const answer = await callJarvis(cfg2, {
      instructions,
      input: messages,
      maxOutputTokens: mode === "chat" ? 1800 : 2400
    });
    return { status: 200, data: { ok: true, mode, model: cfg2.model, text: answer } };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return { status: 502, data: { ok: false, error: msg.slice(0, 500) } };
  }
}

// src/china-prices-data.ts
var CHINA_PRICES_DATA = {
  "generatedAt": "2026-12-15T12:00:03.223Z",
  "method": "Tavily search + Firecrawl search/scrape\u061B \u0641\u0642\u0637 \u0627\u0639\u062F\u0627\u062F\u06CC \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0645\u06CC\u200C\u0634\u0648\u0646\u062F \u06A9\u0647 \u062D\u062F\u0627\u0642\u0644 \u062F\u0648 \u062F\u0627\u0645\u0646\u0647\u0654 \u0645\u0633\u062A\u0642\u0644 \u062F\u0631 \u0628\u0627\u0632\u0647\u0654 \u062D\u062F\u0627\u06A9\u062B\u0631 \u06CC\u06A9 \u0631\u0648\u0632\u060C \u0628\u0627 \u0627\u062E\u062A\u0644\u0627\u0641 \u062D\u062F\u0627\u06A9\u062B\u0631 \u06F0\u066B\u06F5\u066A \u062A\u0623\u06CC\u06CC\u062F \u06A9\u0646\u0646\u062F.",
  "providers": [
    "Tavily",
    "Firecrawl"
  ],
  "discovery": {
    "Chalco alumina and aluminium daily quoted price December 15 2026": {
      "tavily": 5,
      "firecrawl": 5
    },
    "China Hongqiao aluminium ingot price December 15 2026": {
      "tavily": 5,
      "firecrawl": 5
    },
    "SMM alumina index December 2026 China": {
      "tavily": 5,
      "firecrawl": 0
    },
    "SMM A00 aluminium ingot price December 15 2026": {
      "tavily": 5,
      "firecrawl": 0
    },
    "SHFE metals close price December 14 2026": {
      "tavily": 5,
      "firecrawl": 0
    }
  },
  "summary": {
    "verifiedRows": 24,
    "companiesVerified": 3,
    "companiesChecked": 51,
    "unverifiedCompanies": 48,
    "sourceDomains": 10
  },
  "rows": [
    {
      "id": "chalco_al_east",
      "category": "company",
      "company": "Chalco (Chinalco)",
      "companyFa": "\u0686\u0627\u0644\u06A9\u0648 (China Aluminum Corporation of China)",
      "product": "\u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 A00 (AL99.70) \u2014 \u0634\u0631\u0642 \u0686\u06CC\u0646 (East China)",
      "productEn": "A00 aluminium ingot (AL99.70) \u2014 East China",
      "scope": "East China",
      "unit": "CNY/t",
      "note": "\u062A\u062D\u0648\u06CC\u0644 \u0646\u0642\u062F\u06CC\u061B \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0634\u0631\u06A9\u062A \u0686\u0627\u0644\u06A9\u0648 \u0628\u0627 \u0645\u0646\u0628\u0639 \u062F\u0648\u0645 \u062A\u0637\u0628\u06CC\u0642 \u062F\u0627\u062F\u0647 \u0634\u062F.",
      "value": 19950,
      "date": "2026-12-15",
      "verifiedBy": 3,
      "sources": [
        {
          "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
          "url": "https://www.chalco.com/cpyfw/cpbj/2020bj/202612/t20261215_183679.html",
          "domain": "chalco.com",
          "value": 19950,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E2D\u56FD\u91D1\u5C5E\u8D44\u8BAF\u7F51 (i001.com) \u2014 Chalco daily quote",
          "url": "http://www.i001.com/showxjs_002_0_302728.shtml",
          "domain": "i001.com",
          "value": 19950,
          "date": "2026-12-15",
          "via": "Tavily/Firecrawl discovery + Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E16\u94DD\u7F51 (cnal.com) \u2014 daily price tables",
          "url": "https://market.cnal.com/chalco/2026/12-15/1797315874673835.shtml",
          "domain": "market.cnal.com",
          "value": 19950,
          "date": "2026-12-15",
          "via": "\u4E16\u94DD\u7F51 daily table",
          "agrees": true
        }
      ]
    },
    {
      "id": "chalco_al_south",
      "category": "company",
      "company": "Chalco (Chinalco)",
      "companyFa": "\u0686\u0627\u0644\u06A9\u0648 (China Aluminum Corporation of China)",
      "product": "\u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 A00 (AL99.70) \u2014 \u062C\u0646\u0648\u0628 \u0686\u06CC\u0646 (South China)",
      "productEn": "A00 aluminium ingot (AL99.70) \u2014 South China",
      "scope": "South China",
      "unit": "CNY/t",
      "note": "\u062A\u062D\u0648\u06CC\u0644 \u0646\u0642\u062F\u06CC\u061B \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0634\u0631\u06A9\u062A \u0686\u0627\u0644\u06A9\u0648 \u0628\u0627 \u0645\u0646\u0628\u0639 \u062F\u0648\u0645 \u062A\u0637\u0628\u06CC\u0642 \u062F\u0627\u062F\u0647 \u0634\u062F.",
      "value": 19920,
      "date": "2026-12-15",
      "verifiedBy": 3,
      "sources": [
        {
          "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
          "url": "https://www.chalco.com/cpyfw/cpbj/2020bj/202612/t20261215_183679.html",
          "domain": "chalco.com",
          "value": 19920,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E2D\u56FD\u91D1\u5C5E\u8D44\u8BAF\u7F51 (i001.com) \u2014 Chalco daily quote",
          "url": "http://www.i001.com/showxjs_002_0_302728.shtml",
          "domain": "i001.com",
          "value": 19920,
          "date": "2026-12-15",
          "via": "Tavily/Firecrawl discovery + Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E16\u94DD\u7F51 (cnal.com) \u2014 daily price tables",
          "url": "https://market.cnal.com/chalco/2026/12-15/1797315874673835.shtml",
          "domain": "market.cnal.com",
          "value": 19920,
          "date": "2026-12-15",
          "via": "\u4E16\u94DD\u7F51 daily table",
          "agrees": true
        }
      ]
    },
    {
      "id": "chalco_al_southwest",
      "category": "company",
      "company": "Chalco (Chinalco)",
      "companyFa": "\u0686\u0627\u0644\u06A9\u0648 (China Aluminum Corporation of China)",
      "product": "\u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 A00 (AL99.70) \u2014 \u062C\u0646\u0648\u0628\u200C\u063A\u0631\u0628 \u0686\u06CC\u0646 (Southwest China)",
      "productEn": "A00 aluminium ingot (AL99.70) \u2014 Southwest China",
      "scope": "Southwest China",
      "unit": "CNY/t",
      "note": "\u062A\u062D\u0648\u06CC\u0644 \u0646\u0642\u062F\u06CC\u061B \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0634\u0631\u06A9\u062A \u0686\u0627\u0644\u06A9\u0648 \u0628\u0627 \u0645\u0646\u0628\u0639 \u062F\u0648\u0645 \u062A\u0637\u0628\u06CC\u0642 \u062F\u0627\u062F\u0647 \u0634\u062F.",
      "value": 19920,
      "date": "2026-12-15",
      "verifiedBy": 3,
      "sources": [
        {
          "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
          "url": "https://www.chalco.com/cpyfw/cpbj/2020bj/202612/t20261215_183679.html",
          "domain": "chalco.com",
          "value": 19920,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E2D\u56FD\u91D1\u5C5E\u8D44\u8BAF\u7F51 (i001.com) \u2014 Chalco daily quote",
          "url": "http://www.i001.com/showxjs_002_0_302728.shtml",
          "domain": "i001.com",
          "value": 19920,
          "date": "2026-12-15",
          "via": "Tavily/Firecrawl discovery + Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E16\u94DD\u7F51 (cnal.com) \u2014 daily price tables",
          "url": "https://market.cnal.com/chalco/2026/12-15/1797315874673835.shtml",
          "domain": "market.cnal.com",
          "value": 19920,
          "date": "2026-12-15",
          "via": "\u4E16\u94DD\u7F51 daily table",
          "agrees": true
        }
      ]
    },
    {
      "id": "chalco_al_central",
      "category": "company",
      "company": "Chalco (Chinalco)",
      "companyFa": "\u0686\u0627\u0644\u06A9\u0648 (China Aluminum Corporation of China)",
      "product": "\u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 A00 (AL99.70) \u2014 \u0645\u0631\u06A9\u0632 \u0686\u06CC\u0646 / \u0698\u0648\u0646\u06AF\u06CC\u0648\u0627\u0646 (Central China)",
      "productEn": "A00 aluminium ingot (AL99.70) \u2014 Central China",
      "scope": "Central China",
      "unit": "CNY/t",
      "note": "\u062A\u062D\u0648\u06CC\u0644 \u0646\u0642\u062F\u06CC\u061B \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0634\u0631\u06A9\u062A \u0686\u0627\u0644\u06A9\u0648 \u0628\u0627 \u0645\u0646\u0628\u0639 \u062F\u0648\u0645 \u062A\u0637\u0628\u06CC\u0642 \u062F\u0627\u062F\u0647 \u0634\u062F.",
      "value": 19880,
      "date": "2026-12-15",
      "verifiedBy": 3,
      "sources": [
        {
          "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
          "url": "https://www.chalco.com/cpyfw/cpbj/2020bj/202612/t20261215_183679.html",
          "domain": "chalco.com",
          "value": 19880,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E2D\u56FD\u91D1\u5C5E\u8D44\u8BAF\u7F51 (i001.com) \u2014 Chalco daily quote",
          "url": "http://www.i001.com/showxjs_002_0_302728.shtml",
          "domain": "i001.com",
          "value": 19880,
          "date": "2026-12-15",
          "via": "Tavily/Firecrawl discovery + Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E16\u94DD\u7F51 (cnal.com) \u2014 daily price tables",
          "url": "https://market.cnal.com/chalco/2026/12-15/1797315874673835.shtml",
          "domain": "market.cnal.com",
          "value": 19880,
          "date": "2026-12-15",
          "via": "\u4E16\u94DD\u7F51 daily table",
          "agrees": true
        }
      ]
    },
    {
      "id": "chalco_ao_shandong",
      "category": "company",
      "company": "Chalco (Chinalco)",
      "companyFa": "\u0686\u0627\u0644\u06A9\u0648 (China Aluminum Corporation of China)",
      "product": "\u0622\u0644\u0648\u0645\u06CC\u0646\u0627\u06CC \u0645\u062A\u0627\u0644\u0648\u0631\u0698\u06CC\u06A9\u06CC \u2014 \u0634\u0627\u0646\u062F\u0648\u0646\u06AF",
      "productEn": "Smelter-grade alumina \u2014 Shandong",
      "scope": "Shandong",
      "unit": "CNY/t",
      "note": "\u0642\u06CC\u0645\u062A \u0646\u0642\u062F\u06CC \u0627\u0639\u0644\u0627\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648\u061B \u0628\u0627 \u062A\u0628\u0644\u06CC\u063A\u0627\u062A/\u0628\u0627\u0632\u0646\u0634\u0631 \u0645\u0633\u062A\u0642\u0644 \u062A\u0623\u06CC\u06CC\u062F \u0634\u062F.",
      "value": 2675,
      "date": "2026-12-15",
      "verifiedBy": 3,
      "sources": [
        {
          "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
          "url": "https://www.chalco.com/cpyfw/cpbj/2020bj/202612/t20261215_183679.html",
          "domain": "chalco.com",
          "value": 2675,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E2D\u56FD\u91D1\u5C5E\u8D44\u8BAF\u7F51 (i001.com) \u2014 Chalco daily quote",
          "url": "http://www.i001.com/showxjs_002_0_302728.shtml",
          "domain": "i001.com",
          "value": 2675,
          "date": "2026-12-15",
          "via": "Tavily/Firecrawl discovery + Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E16\u94DD\u7F51 (cnal.com) \u2014 daily price tables",
          "url": "https://market.cnal.com/chalco/2026/12-15/1797315874673835.shtml",
          "domain": "market.cnal.com",
          "value": 2675,
          "date": "2026-12-15",
          "via": "\u4E16\u94DD\u7F51 daily table",
          "agrees": true
        }
      ]
    },
    {
      "id": "chalco_ao_henan",
      "category": "company",
      "company": "Chalco (Chinalco)",
      "companyFa": "\u0686\u0627\u0644\u06A9\u0648 (China Aluminum Corporation of China)",
      "product": "\u0622\u0644\u0648\u0645\u06CC\u0646\u0627\u06CC \u0645\u062A\u0627\u0644\u0648\u0631\u0698\u06CC\u06A9\u06CC \u2014 \u0647\u0646\u0627\u0646",
      "productEn": "Smelter-grade alumina \u2014 Henan",
      "scope": "Henan",
      "unit": "CNY/t",
      "note": "\u0642\u06CC\u0645\u062A \u0646\u0642\u062F\u06CC \u0627\u0639\u0644\u0627\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648\u061B \u0628\u0627 \u062A\u0628\u0644\u06CC\u063A\u0627\u062A/\u0628\u0627\u0632\u0646\u0634\u0631 \u0645\u0633\u062A\u0642\u0644 \u062A\u0623\u06CC\u06CC\u062F \u0634\u062F.",
      "value": 2705,
      "date": "2026-12-15",
      "verifiedBy": 3,
      "sources": [
        {
          "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
          "url": "https://www.chalco.com/cpyfw/cpbj/2020bj/202612/t20261215_183679.html",
          "domain": "chalco.com",
          "value": 2705,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E2D\u56FD\u91D1\u5C5E\u8D44\u8BAF\u7F51 (i001.com) \u2014 Chalco daily quote",
          "url": "http://www.i001.com/showxjs_002_0_302728.shtml",
          "domain": "i001.com",
          "value": 2705,
          "date": "2026-12-15",
          "via": "Tavily/Firecrawl discovery + Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E16\u94DD\u7F51 (cnal.com) \u2014 daily price tables",
          "url": "https://market.cnal.com/chalco/2026/12-15/1797315874673835.shtml",
          "domain": "market.cnal.com",
          "value": 2705,
          "date": "2026-12-15",
          "via": "\u4E16\u94DD\u7F51 daily table",
          "agrees": true
        }
      ]
    },
    {
      "id": "chalco_ao_shanxi",
      "category": "company",
      "company": "Chalco (Chinalco)",
      "companyFa": "\u0686\u0627\u0644\u06A9\u0648 (China Aluminum Corporation of China)",
      "product": "\u0622\u0644\u0648\u0645\u06CC\u0646\u0627\u06CC \u0645\u062A\u0627\u0644\u0648\u0631\u0698\u06CC\u06A9\u06CC \u2014 \u0634\u0627\u0646\u0634\u06CC",
      "productEn": "Smelter-grade alumina \u2014 Shanxi",
      "scope": "Shanxi",
      "unit": "CNY/t",
      "note": "\u0642\u06CC\u0645\u062A \u0646\u0642\u062F\u06CC \u0627\u0639\u0644\u0627\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648\u061B \u0628\u0627 \u062A\u0628\u0644\u06CC\u063A\u0627\u062A/\u0628\u0627\u0632\u0646\u0634\u0631 \u0645\u0633\u062A\u0642\u0644 \u062A\u0623\u06CC\u06CC\u062F \u0634\u062F.",
      "value": 2705,
      "date": "2026-12-15",
      "verifiedBy": 3,
      "sources": [
        {
          "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
          "url": "https://www.chalco.com/cpyfw/cpbj/2020bj/202612/t20261215_183679.html",
          "domain": "chalco.com",
          "value": 2705,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E2D\u56FD\u91D1\u5C5E\u8D44\u8BAF\u7F51 (i001.com) \u2014 Chalco daily quote",
          "url": "http://www.i001.com/showxjs_002_0_302728.shtml",
          "domain": "i001.com",
          "value": 2705,
          "date": "2026-12-15",
          "via": "Tavily/Firecrawl discovery + Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E16\u94DD\u7F51 (cnal.com) \u2014 daily price tables",
          "url": "https://market.cnal.com/chalco/2026/12-15/1797315874673835.shtml",
          "domain": "market.cnal.com",
          "value": 2705,
          "date": "2026-12-15",
          "via": "\u4E16\u94DD\u7F51 daily table",
          "agrees": true
        }
      ]
    },
    {
      "id": "chalco_ao_guizhou",
      "category": "company",
      "company": "Chalco (Chinalco)",
      "companyFa": "\u0686\u0627\u0644\u06A9\u0648 (China Aluminum Corporation of China)",
      "product": "\u0622\u0644\u0648\u0645\u06CC\u0646\u0627\u06CC \u0645\u062A\u0627\u0644\u0648\u0631\u0698\u06CC\u06A9\u06CC \u2014 \u06AF\u0648\u0626\u06CC\u0698\u0648",
      "productEn": "Smelter-grade alumina \u2014 Guizhou",
      "scope": "Guizhou",
      "unit": "CNY/t",
      "note": "\u0642\u06CC\u0645\u062A \u0646\u0642\u062F\u06CC \u0627\u0639\u0644\u0627\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648\u061B \u0628\u0627 \u062A\u0628\u0644\u06CC\u063A\u0627\u062A/\u0628\u0627\u0632\u0646\u0634\u0631 \u0645\u0633\u062A\u0642\u0644 \u062A\u0623\u06CC\u06CC\u062F \u0634\u062F.",
      "value": 2715,
      "date": "2026-12-15",
      "verifiedBy": 3,
      "sources": [
        {
          "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
          "url": "https://www.chalco.com/cpyfw/cpbj/2020bj/202612/t20261215_183679.html",
          "domain": "chalco.com",
          "value": 2715,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E2D\u56FD\u91D1\u5C5E\u8D44\u8BAF\u7F51 (i001.com) \u2014 Chalco daily quote",
          "url": "http://www.i001.com/showxjs_002_0_302728.shtml",
          "domain": "i001.com",
          "value": 2715,
          "date": "2026-12-15",
          "via": "Tavily/Firecrawl discovery + Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E16\u94DD\u7F51 (cnal.com) \u2014 daily price tables",
          "url": "https://market.cnal.com/chalco/2026/12-15/1797315874673835.shtml",
          "domain": "market.cnal.com",
          "value": 2715,
          "date": "2026-12-15",
          "via": "\u4E16\u94DD\u7F51 daily table",
          "agrees": true
        }
      ]
    },
    {
      "id": "chalco_ao_guangxi",
      "category": "company",
      "company": "Chalco (Chinalco)",
      "companyFa": "\u0686\u0627\u0644\u06A9\u0648 (China Aluminum Corporation of China)",
      "product": "\u0622\u0644\u0648\u0645\u06CC\u0646\u0627\u06CC \u0645\u062A\u0627\u0644\u0648\u0631\u0698\u06CC\u06A9\u06CC \u2014 \u06AF\u0648\u0627\u0646\u06AF\u0634\u06CC",
      "productEn": "Smelter-grade alumina \u2014 Guangxi",
      "scope": "Guangxi",
      "unit": "CNY/t",
      "note": "\u0642\u06CC\u0645\u062A \u0646\u0642\u062F\u06CC \u0627\u0639\u0644\u0627\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648\u061B \u0628\u0627 \u062A\u0628\u0644\u06CC\u063A\u0627\u062A/\u0628\u0627\u0632\u0646\u0634\u0631 \u0645\u0633\u062A\u0642\u0644 \u062A\u0623\u06CC\u06CC\u062F \u0634\u062F.",
      "value": 2630,
      "date": "2026-12-15",
      "verifiedBy": 3,
      "sources": [
        {
          "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
          "url": "https://www.chalco.com/cpyfw/cpbj/2020bj/202612/t20261215_183679.html",
          "domain": "chalco.com",
          "value": 2630,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E2D\u56FD\u91D1\u5C5E\u8D44\u8BAF\u7F51 (i001.com) \u2014 Chalco daily quote",
          "url": "http://www.i001.com/showxjs_002_0_302728.shtml",
          "domain": "i001.com",
          "value": 2630,
          "date": "2026-12-15",
          "via": "Tavily/Firecrawl discovery + Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E16\u94DD\u7F51 (cnal.com) \u2014 daily price tables",
          "url": "https://market.cnal.com/chalco/2026/12-15/1797315874673835.shtml",
          "domain": "market.cnal.com",
          "value": 2630,
          "date": "2026-12-15",
          "via": "\u4E16\u94DD\u7F51 daily table",
          "agrees": true
        }
      ]
    },
    {
      "id": "hongqiao_al",
      "category": "company",
      "company": "China Hongqiao",
      "companyFa": "\u0686\u0627\u06CC\u0646\u0627 \u0647\u0648\u0646\u06AF\u200C\u0686\u06CC\u0627\u0626\u0648 (China Hongqiao / Weiqiao)",
      "product": "\u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 \u0634\u0645\u0634 (Hongqiao Aluminium Ingot)",
      "productEn": "Hongqiao aluminium ingot",
      "scope": "China spot",
      "unit": "CNY/t",
      "note": "\u0634\u0645\u0634 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 \u0647\u0648\u0646\u06AF\u200C\u0686\u06CC\u0627\u0626\u0648\u061B \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0633\u062A\u0642\u0644 \u0628\u0627\u0632\u0627\u0631.",
      "value": 20130,
      "date": "2026-12-15",
      "verifiedBy": 3,
      "sources": [
        {
          "name": "AluSeek \u2014 China aluminium spot prices",
          "url": "https://www.aluseek.com/prices",
          "domain": "aluseek.com",
          "value": 20130,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u5927\u6CA5\u94DD\u6750\u7F51 (lvdingjia.com) \u2014 daily spot prices",
          "url": "https://www.lvdingjia.com/price/hongqiao",
          "domain": "lvdingjia.com",
          "value": 20130,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E16\u94DD\u7F51 (cnal.com) \u2014 daily price tables",
          "url": "https://market.cnal.com/other/2026/12-15/1797304714673827.shtml",
          "domain": "market.cnal.com",
          "value": 20130,
          "date": "2026-12-15",
          "via": "\u4E16\u94DD\u7F51 daily table",
          "agrees": true
        }
      ]
    },
    {
      "id": "baotai_adc12",
      "category": "company",
      "company": "Jiangxi Baotai",
      "companyFa": "\u062C\u06CC\u0627\u0646\u06AF\u0634\u06CC \u0628\u0627\u0626\u0648\u062A\u0627\u06CC (\u6C5F\u897F\u4FDD\u592A\u6709\u8272\u91D1\u5C5E\u96C6\u56E2)",
      "product": "\u0622\u0644\u06CC\u0627\u0698 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 ADC12",
      "productEn": "Aluminium alloy ingot ADC12",
      "scope": "China ex-works (tax included)",
      "unit": "CNY/t",
      "note": "\u0642\u06CC\u0645\u062A \u0641\u0631\u0648\u0634 \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u06AF\u0631\u0648\u0647 \u0628\u0627\u0626\u0648\u062A\u0627\u06CC\u061B \u0628\u0627 \u0645\u0646\u0628\u0639 \u0645\u0633\u062A\u0642\u0644 (lvdingjia / cnal) \u062A\u0637\u0628\u06CC\u0642 \u062F\u0627\u062F\u0647 \u0634\u062F.",
      "value": 20700,
      "date": "2026-12-15",
      "verifiedBy": 3,
      "sources": [
        {
          "name": "\u6C5F\u897F\u4FDD\u592A\u6709\u8272\u91D1\u5C5E\u96C6\u56E2 \u2014 official daily sales prices",
          "url": "https://www.baotaigroup.com.cn/index/offer/index/catid/1.html",
          "domain": "baotaigroup.com.cn",
          "value": 20700,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u5927\u6CA5\u94DD\u6750\u7F51 (lvdingjia.com) \u2014 daily spot prices",
          "url": "https://www.lvdingjia.com/price/bt_lvding/",
          "domain": "lvdingjia.com",
          "value": 20700,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E16\u94DD\u7F51 (cnal.com) \u2014 daily price tables",
          "url": "https://market.cnal.com/other/2026/12-14/1797229777673764.shtml",
          "domain": "market.cnal.com",
          "value": 20600,
          "date": "2026-12-14",
          "via": "\u4E16\u94DD\u7F51 daily table",
          "agrees": true
        }
      ]
    },
    {
      "id": "baotai_adc12f",
      "category": "company",
      "company": "Jiangxi Baotai",
      "companyFa": "\u062C\u06CC\u0627\u0646\u06AF\u0634\u06CC \u0628\u0627\u0626\u0648\u062A\u0627\u06CC (\u6C5F\u897F\u4FDD\u592A\u6709\u8272\u91D1\u5C5E\u96C6\u56E2)",
      "product": "\u0622\u0644\u06CC\u0627\u0698 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 ADC12-F",
      "productEn": "Aluminium alloy ingot ADC12-F",
      "scope": "China ex-works (tax included)",
      "unit": "CNY/t",
      "note": "\u0642\u06CC\u0645\u062A \u0641\u0631\u0648\u0634 \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u06AF\u0631\u0648\u0647 \u0628\u0627\u0626\u0648\u062A\u0627\u06CC\u061B \u0628\u0627 \u0645\u0646\u0628\u0639 \u0645\u0633\u062A\u0642\u0644 (lvdingjia / cnal) \u062A\u0637\u0628\u06CC\u0642 \u062F\u0627\u062F\u0647 \u0634\u062F.",
      "value": 20200,
      "date": "2026-12-15",
      "verifiedBy": 3,
      "sources": [
        {
          "name": "\u6C5F\u897F\u4FDD\u592A\u6709\u8272\u91D1\u5C5E\u96C6\u56E2 \u2014 official daily sales prices",
          "url": "https://www.baotaigroup.com.cn/index/offer/index/catid/1.html",
          "domain": "baotaigroup.com.cn",
          "value": 20200,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u5927\u6CA5\u94DD\u6750\u7F51 (lvdingjia.com) \u2014 daily spot prices",
          "url": "https://www.lvdingjia.com/price/bt_lvding/",
          "domain": "lvdingjia.com",
          "value": 20200,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E16\u94DD\u7F51 (cnal.com) \u2014 daily price tables",
          "url": "https://market.cnal.com/other/2026/12-14/1797229777673764.shtml",
          "domain": "market.cnal.com",
          "value": 20100,
          "date": "2026-12-14",
          "via": "\u4E16\u94DD\u7F51 daily table",
          "agrees": true
        }
      ]
    },
    {
      "id": "baotai_alsi9cu3",
      "category": "company",
      "company": "Jiangxi Baotai",
      "companyFa": "\u062C\u06CC\u0627\u0646\u06AF\u0634\u06CC \u0628\u0627\u0626\u0648\u062A\u0627\u06CC (\u6C5F\u897F\u4FDD\u592A\u6709\u8272\u91D1\u5C5E\u96C6\u56E2)",
      "product": "\u0622\u0644\u06CC\u0627\u0698 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 AlSi9Cu3",
      "productEn": "Aluminium alloy ingot AlSi9Cu3",
      "scope": "China ex-works (tax included)",
      "unit": "CNY/t",
      "note": "\u0642\u06CC\u0645\u062A \u0641\u0631\u0648\u0634 \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u06AF\u0631\u0648\u0647 \u0628\u0627\u0626\u0648\u062A\u0627\u06CC\u061B \u0628\u0627 \u0645\u0646\u0628\u0639 \u0645\u0633\u062A\u0642\u0644 (lvdingjia / cnal) \u062A\u0637\u0628\u06CC\u0642 \u062F\u0627\u062F\u0647 \u0634\u062F.",
      "value": 21600,
      "date": "2026-12-15",
      "verifiedBy": 3,
      "sources": [
        {
          "name": "\u6C5F\u897F\u4FDD\u592A\u6709\u8272\u91D1\u5C5E\u96C6\u56E2 \u2014 official daily sales prices",
          "url": "https://www.baotaigroup.com.cn/index/offer/index/catid/1.html",
          "domain": "baotaigroup.com.cn",
          "value": 21600,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u5927\u6CA5\u94DD\u6750\u7F51 (lvdingjia.com) \u2014 daily spot prices",
          "url": "https://www.lvdingjia.com/price/bt_lvding/",
          "domain": "lvdingjia.com",
          "value": 21600,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E16\u94DD\u7F51 (cnal.com) \u2014 daily price tables",
          "url": "https://market.cnal.com/other/2026/12-14/1797229777673764.shtml",
          "domain": "market.cnal.com",
          "value": 21500,
          "date": "2026-12-14",
          "via": "\u4E16\u94DD\u7F51 daily table",
          "agrees": true
        }
      ]
    },
    {
      "id": "baotai_a380",
      "category": "company",
      "company": "Jiangxi Baotai",
      "companyFa": "\u062C\u06CC\u0627\u0646\u06AF\u0634\u06CC \u0628\u0627\u0626\u0648\u062A\u0627\u06CC (\u6C5F\u897F\u4FDD\u592A\u6709\u8272\u91D1\u5C5E\u96C6\u56E2)",
      "product": "\u0622\u0644\u06CC\u0627\u0698 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 A380",
      "productEn": "Aluminium alloy ingot A380",
      "scope": "China ex-works (tax included)",
      "unit": "CNY/t",
      "note": "\u0642\u06CC\u0645\u062A \u0641\u0631\u0648\u0634 \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u06AF\u0631\u0648\u0647 \u0628\u0627\u0626\u0648\u062A\u0627\u06CC\u061B \u0628\u0627 \u0645\u0646\u0628\u0639 \u0645\u0633\u062A\u0642\u0644 (lvdingjia / cnal) \u062A\u0637\u0628\u06CC\u0642 \u062F\u0627\u062F\u0647 \u0634\u062F.",
      "value": 22300,
      "date": "2026-12-15",
      "verifiedBy": 3,
      "sources": [
        {
          "name": "\u6C5F\u897F\u4FDD\u592A\u6709\u8272\u91D1\u5C5E\u96C6\u56E2 \u2014 official daily sales prices",
          "url": "https://www.baotaigroup.com.cn/index/offer/index/catid/1.html",
          "domain": "baotaigroup.com.cn",
          "value": 22300,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u5927\u6CA5\u94DD\u6750\u7F51 (lvdingjia.com) \u2014 daily spot prices",
          "url": "https://www.lvdingjia.com/price/bt_lvding/",
          "domain": "lvdingjia.com",
          "value": 22300,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E16\u94DD\u7F51 (cnal.com) \u2014 daily price tables",
          "url": "https://market.cnal.com/other/2026/12-14/1797229777673764.shtml",
          "domain": "market.cnal.com",
          "value": 22200,
          "date": "2026-12-14",
          "via": "\u4E16\u94DD\u7F51 daily table",
          "agrees": true
        }
      ]
    },
    {
      "id": "baotai_ac2b",
      "category": "company",
      "company": "Jiangxi Baotai",
      "companyFa": "\u062C\u06CC\u0627\u0646\u06AF\u0634\u06CC \u0628\u0627\u0626\u0648\u062A\u0627\u06CC (\u6C5F\u897F\u4FDD\u592A\u6709\u8272\u91D1\u5C5E\u96C6\u56E2)",
      "product": "\u0622\u0644\u06CC\u0627\u0698 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 AC2B",
      "productEn": "Aluminium alloy ingot AC2B",
      "scope": "China ex-works (tax included)",
      "unit": "CNY/t",
      "note": "\u0642\u06CC\u0645\u062A \u0641\u0631\u0648\u0634 \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u06AF\u0631\u0648\u0647 \u0628\u0627\u0626\u0648\u062A\u0627\u06CC\u061B \u0628\u0627 \u0645\u0646\u0628\u0639 \u0645\u0633\u062A\u0642\u0644 (lvdingjia / cnal) \u062A\u0637\u0628\u06CC\u0642 \u062F\u0627\u062F\u0647 \u0634\u062F.",
      "value": 21800,
      "date": "2026-12-15",
      "verifiedBy": 3,
      "sources": [
        {
          "name": "\u6C5F\u897F\u4FDD\u592A\u6709\u8272\u91D1\u5C5E\u96C6\u56E2 \u2014 official daily sales prices",
          "url": "https://www.baotaigroup.com.cn/index/offer/index/catid/1.html",
          "domain": "baotaigroup.com.cn",
          "value": 21800,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u5927\u6CA5\u94DD\u6750\u7F51 (lvdingjia.com) \u2014 daily spot prices",
          "url": "https://www.lvdingjia.com/price/bt_lvding/",
          "domain": "lvdingjia.com",
          "value": 21800,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E16\u94DD\u7F51 (cnal.com) \u2014 daily price tables",
          "url": "https://market.cnal.com/other/2026/12-14/1797229777673764.shtml",
          "domain": "market.cnal.com",
          "value": 21700,
          "date": "2026-12-14",
          "via": "\u4E16\u94DD\u7F51 daily table",
          "agrees": true
        }
      ]
    },
    {
      "id": "baotai_diecast",
      "category": "company",
      "company": "Jiangxi Baotai",
      "companyFa": "\u062C\u06CC\u0627\u0646\u06AF\u0634\u06CC \u0628\u0627\u0626\u0648\u062A\u0627\u06CC (\u6C5F\u897F\u4FDD\u592A\u6709\u8272\u91D1\u5C5E\u96C6\u56E2)",
      "product": "\u0634\u0645\u0634 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 \u0631\u06CC\u062E\u062A\u06AF\u06CC (\u538B\u94F8\u94DD)",
      "productEn": "Die-cast aluminium ingot (\u538B\u94F8\u94DD)",
      "scope": "China ex-works (tax included)",
      "unit": "CNY/t",
      "note": "\u0642\u06CC\u0645\u062A \u0641\u0631\u0648\u0634 \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u06AF\u0631\u0648\u0647 \u0628\u0627\u0626\u0648\u062A\u0627\u06CC\u061B \u0628\u0627 \u0645\u0646\u0628\u0639 \u0645\u0633\u062A\u0642\u0644 (lvdingjia / cnal) \u062A\u0637\u0628\u06CC\u0642 \u062F\u0627\u062F\u0647 \u0634\u062F.",
      "value": 19700,
      "date": "2026-12-15",
      "verifiedBy": 2,
      "sources": [
        {
          "name": "\u6C5F\u897F\u4FDD\u592A\u6709\u8272\u91D1\u5C5E\u96C6\u56E2 \u2014 official daily sales prices",
          "url": "https://www.baotaigroup.com.cn/index/offer/index/catid/1.html",
          "domain": "baotaigroup.com.cn",
          "value": 19700,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u5927\u6CA5\u94DD\u6750\u7F51 (lvdingjia.com) \u2014 daily spot prices",
          "url": "https://www.lvdingjia.com/price/bt_lvding/",
          "domain": "lvdingjia.com",
          "value": 19700,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E16\u94DD\u7F51 (cnal.com) \u2014 daily price tables",
          "url": "https://market.cnal.com/other/2026/12-14/1797229777673764.shtml",
          "domain": "market.cnal.com",
          "value": 19600,
          "date": "2026-12-14",
          "via": "\u4E16\u94DD\u7F51 daily table",
          "agrees": false
        }
      ]
    },
    {
      "id": "baotai_rod_6063_1",
      "category": "company",
      "company": "Jiangxi Baotai",
      "companyFa": "\u062C\u06CC\u0627\u0646\u06AF\u0634\u06CC \u0628\u0627\u0626\u0648\u062A\u0627\u06CC (\u6C5F\u897F\u4FDD\u592A\u6709\u8272\u91D1\u5C5E\u96C6\u56E2)",
      "product": "\u0645\u06CC\u0644\u0647\u0654 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 6063 \u062F\u0631\u062C\u0647 \u06CC\u06A9 (\u0622\u0647\u0646 \u2264 0.25\u066A)",
      "productEn": "6063 aluminium rod, grade 1 (Fe \u2264 0.25%)",
      "scope": "China ex-works (tax included)",
      "unit": "CNY/t",
      "note": "\u0642\u06CC\u0645\u062A \u0641\u0631\u0648\u0634 \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u06AF\u0631\u0648\u0647 \u0628\u0627\u0626\u0648\u062A\u0627\u06CC\u061B \u0628\u0627 \u0645\u0646\u0628\u0639 \u0645\u0633\u062A\u0642\u0644 (lvdingjia / cnal) \u062A\u0637\u0628\u06CC\u0642 \u062F\u0627\u062F\u0647 \u0634\u062F.",
      "value": 20600,
      "date": "2026-12-15",
      "verifiedBy": 2,
      "sources": [
        {
          "name": "\u6C5F\u897F\u4FDD\u592A\u6709\u8272\u91D1\u5C5E\u96C6\u56E2 \u2014 official daily sales prices",
          "url": "https://www.baotaigroup.com.cn/index/offer/index/catid/165.html",
          "domain": "baotaigroup.com.cn",
          "value": 20600,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E16\u94DD\u7F51 (cnal.com) \u2014 daily price tables",
          "url": "https://market.cnal.com/other/2026/12-14/1797229777673764.shtml",
          "domain": "market.cnal.com",
          "value": 20500,
          "date": "2026-12-14",
          "via": "\u4E16\u94DD\u7F51 daily table",
          "agrees": true
        }
      ]
    },
    {
      "id": "baotai_rod_6063_2",
      "category": "company",
      "company": "Jiangxi Baotai",
      "companyFa": "\u062C\u06CC\u0627\u0646\u06AF\u0634\u06CC \u0628\u0627\u0626\u0648\u062A\u0627\u06CC (\u6C5F\u897F\u4FDD\u592A\u6709\u8272\u91D1\u5C5E\u96C6\u56E2)",
      "product": "\u0645\u06CC\u0644\u0647\u0654 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 6063 \u062F\u0631\u062C\u0647 \u062F\u0648 (\u0622\u0647\u0646 0.25\u20130.35\u066A)",
      "productEn": "6063 aluminium rod, grade 2 (Fe 0.25\u20130.35%)",
      "scope": "China ex-works (tax included)",
      "unit": "CNY/t",
      "note": "\u0642\u06CC\u0645\u062A \u0641\u0631\u0648\u0634 \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u06AF\u0631\u0648\u0647 \u0628\u0627\u0626\u0648\u062A\u0627\u06CC\u061B \u0628\u0627 \u0645\u0646\u0628\u0639 \u0645\u0633\u062A\u0642\u0644 (lvdingjia / cnal) \u062A\u0637\u0628\u06CC\u0642 \u062F\u0627\u062F\u0647 \u0634\u062F.",
      "value": 20500,
      "date": "2026-12-15",
      "verifiedBy": 2,
      "sources": [
        {
          "name": "\u6C5F\u897F\u4FDD\u592A\u6709\u8272\u91D1\u5C5E\u96C6\u56E2 \u2014 official daily sales prices",
          "url": "https://www.baotaigroup.com.cn/index/offer/index/catid/165.html",
          "domain": "baotaigroup.com.cn",
          "value": 20500,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E16\u94DD\u7F51 (cnal.com) \u2014 daily price tables",
          "url": "https://market.cnal.com/other/2026/12-14/1797229777673764.shtml",
          "domain": "market.cnal.com",
          "value": 20400,
          "date": "2026-12-14",
          "via": "\u4E16\u94DD\u7F51 daily table",
          "agrees": true
        }
      ]
    },
    {
      "id": "baotai_rod_6061f",
      "category": "company",
      "company": "Jiangxi Baotai",
      "companyFa": "\u062C\u06CC\u0627\u0646\u06AF\u0634\u06CC \u0628\u0627\u0626\u0648\u062A\u0627\u06CC (\u6C5F\u897F\u4FDD\u592A\u6709\u8272\u91D1\u5C5E\u96C6\u56E2)",
      "product": "\u0645\u06CC\u0644\u0647\u0654 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 6061-F (\u0622\u0647\u0646 > 0.35\u066A)",
      "productEn": "6061-F aluminium rod (Fe > 0.35%)",
      "scope": "China ex-works (tax included)",
      "unit": "CNY/t",
      "note": "\u0642\u06CC\u0645\u062A \u0641\u0631\u0648\u0634 \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u06AF\u0631\u0648\u0647 \u0628\u0627\u0626\u0648\u062A\u0627\u06CC\u061B \u0628\u0627 \u0645\u0646\u0628\u0639 \u0645\u0633\u062A\u0642\u0644 (lvdingjia / cnal) \u062A\u0637\u0628\u06CC\u0642 \u062F\u0627\u062F\u0647 \u0634\u062F.",
      "value": 20200,
      "date": "2026-12-15",
      "verifiedBy": 2,
      "sources": [
        {
          "name": "\u6C5F\u897F\u4FDD\u592A\u6709\u8272\u91D1\u5C5E\u96C6\u56E2 \u2014 official daily sales prices",
          "url": "https://www.baotaigroup.com.cn/index/offer/index/catid/165.html",
          "domain": "baotaigroup.com.cn",
          "value": 20200,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "\u4E16\u94DD\u7F51 (cnal.com) \u2014 daily price tables",
          "url": "https://market.cnal.com/other/2026/12-14/1797229777673764.shtml",
          "domain": "market.cnal.com",
          "value": 20100,
          "date": "2026-12-14",
          "via": "\u4E16\u94DD\u7F51 daily table",
          "agrees": true
        }
      ]
    },
    {
      "id": "smm_ao",
      "category": "index",
      "company": "SMM",
      "companyFa": "\u0634\u0627\u0646\u06AF\u0647\u0627\u06CC \u0645\u062A\u0627\u0644\u0632 \u0645\u0627\u0631\u06A9\u062A (SMM)",
      "product": "\u0634\u0627\u062E\u0635 \u0622\u0644\u0648\u0645\u06CC\u0646\u0627\u06CC \u0686\u06CC\u0646 (Al\u2082O\u2083 \u2265 98.5%)",
      "productEn": "SMM China Alumina Index (Al\u2082O\u2083 \u2265 98.5%)",
      "scope": "China ex-works",
      "unit": "CNY/t",
      "note": "\u0634\u0627\u062E\u0635 SMM\u061B \u062A\u0627\u0631\u06CC\u062E SMM \u06F1\u06F4 \u062F\u0633\u0627\u0645\u0628\u0631 \u0648 AluSeek \u06F1\u06F5 \u062F\u0633\u0627\u0645\u0628\u0631\u060C \u0627\u062E\u062A\u0644\u0627\u0641 \u06F0\u066B\u06F0\u06F5 \u06CC\u0648\u0627\u0646 (\u06A9\u0645\u062A\u0631 \u0627\u0632 \u06F0\u066B\u06F5\u066A).",
      "value": 2635.83,
      "date": "2026-12-15",
      "verifiedBy": 2,
      "sources": [
        {
          "name": "Shanghai Metals Market (SMM) news",
          "url": "https://news.metal.com/newscontent/GPMJS6FJ7DSUC6DYOX3VT2VF6RZOQ242TF5GCKI-smm-alumina-index-shows-mixed-movements-across-regions-on-december-14",
          "domain": "news.metal.com",
          "value": 2635.88,
          "date": "2026-12-14",
          "via": "Tavily/Firecrawl discovery + Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "AluSeek \u2014 China aluminium spot prices",
          "url": "https://www.aluseek.com/prices",
          "domain": "aluseek.com",
          "value": 2635.83,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        }
      ]
    },
    {
      "id": "smm_al",
      "category": "index",
      "company": "SMM",
      "companyFa": "\u0634\u0627\u0646\u06AF\u0647\u0627\u06CC \u0645\u062A\u0627\u0644\u0632 \u0645\u0627\u0631\u06A9\u062A (SMM)",
      "product": "\u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 A00 \u2014 \u0634\u0627\u062E\u0635 \u0634\u0627\u0646\u06AF\u0647\u0627\u06CC/\u0634\u0631\u0642 \u0686\u06CC\u0646",
      "productEn": "SMM A00 Aluminium Ingot (Shanghai / East China)",
      "scope": "Shanghai / East China",
      "unit": "CNY/t",
      "note": "\u0634\u0627\u062E\u0635 \u0646\u0642\u062F\u06CC SMM A00\u061B \u0628\u0627 \u0642\u06CC\u0645\u062A \u0628\u0627\u0632\u0627\u0631 Shanghai A00 \u062F\u0631 AluSeek \u062A\u0637\u0628\u06CC\u0642 \u062F\u0627\u062F\u0647 \u0634\u062F.",
      "value": 19950,
      "date": "2026-12-15",
      "verifiedBy": 2,
      "sources": [
        {
          "name": "Worthwill \u2014 SMM China aluminium price",
          "url": "https://www.worthwillaluminium.com/aluminum-price/smm/",
          "domain": "worthwillaluminium.com",
          "value": 19950,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "AluSeek \u2014 China aluminium spot prices",
          "url": "https://www.aluseek.com/prices",
          "domain": "aluseek.com",
          "value": 19950,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        }
      ]
    },
    {
      "id": "changjiang_al",
      "category": "index",
      "company": "Changjiang",
      "companyFa": "\u0686\u0627\u0646\u06AF\u200C\u062C\u06CC\u0627\u0646\u06AF (Changjiang Nonferrous Metals)",
      "product": "\u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 A00 \u2014 \u0628\u0627\u0632\u0627\u0631 \u0686\u0627\u0646\u06AF\u200C\u062C\u06CC\u0627\u0646\u06AF",
      "productEn": "Changjiang A00 Aluminium",
      "scope": "China spot",
      "unit": "CNY/t",
      "note": "\u0642\u06CC\u0645\u062A A00 \u0686\u0627\u0646\u06AF\u200C\u062C\u06CC\u0627\u0646\u06AF\u061B \u062F\u0648 \u0645\u0646\u0628\u0639 \u0628\u0627\u0632\u0627\u0631 \u0645\u0633\u062A\u0642\u0644.",
      "value": 19950,
      "date": "2026-12-15",
      "verifiedBy": 2,
      "sources": [
        {
          "name": "Worthwill \u2014 SMM China aluminium price",
          "url": "https://www.worthwillaluminium.com/aluminum-price/changjiang/",
          "domain": "worthwillaluminium.com",
          "value": 19950,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "AluSeek \u2014 China aluminium spot prices",
          "url": "https://www.aluseek.com/prices",
          "domain": "aluseek.com",
          "value": 19950,
          "date": "2026-12-15",
          "via": "Firecrawl scrape",
          "agrees": true
        }
      ]
    },
    {
      "id": "shfe_al",
      "category": "exchange",
      "company": "SHFE",
      "companyFa": "\u0628\u0648\u0631\u0633 \u0622\u062A\u06CC \u0634\u0627\u0646\u06AF\u0647\u0627\u06CC (SHFE)",
      "product": "\u0641\u06CC\u0648\u0686\u0631\u0632 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 \u2014 \u0642\u0631\u0627\u0631\u062F\u0627\u062F \u0627\u0635\u0644\u06CC\u060C \u0642\u06CC\u0645\u062A \u067E\u0627\u06CC\u0627\u0646\u06CC",
      "productEn": "SHFE Aluminium main contract close",
      "scope": "Contract 2702",
      "unit": "CNY/t",
      "note": "\u0642\u0631\u0627\u0631\u062F\u0627\u062F \u0627\u0635\u0644\u06CC 2702\u061B \u062A\u0637\u0628\u06CC\u0642 \u062C\u062F\u0648\u0644 Worldal \u0628\u0627 \u0633\u0631\u06CC \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0633\u06CC\u0646\u0627.",
      "value": 18860,
      "date": "2026-12-14",
      "verifiedBy": 2,
      "sources": [
        {
          "name": "Worldal / cnal.com \u2014 SHFE close table",
          "url": "http://www.worldal.com/market/shfe/2026-12-14/179723178275615.shtml",
          "domain": "worldal.com",
          "value": 18860,
          "date": "2026-12-14",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "stock2.finance.sina.com.cn",
          "url": "https://stock2.finance.sina.com.cn/futures/api/jsonp.php",
          "domain": "stock2.finance.sina.com.cn",
          "value": 18860,
          "date": "2026-12-14",
          "via": "Sina daily K-line feed",
          "agrees": true
        }
      ]
    },
    {
      "id": "shfe_ao",
      "category": "exchange",
      "company": "SHFE",
      "companyFa": "\u0628\u0648\u0631\u0633 \u0622\u062A\u06CC \u0634\u0627\u0646\u06AF\u0647\u0627\u06CC (SHFE)",
      "product": "\u0641\u06CC\u0648\u0686\u0631\u0632 \u0622\u0644\u0648\u0645\u06CC\u0646\u0627 \u2014 \u0642\u0631\u0627\u0631\u062F\u0627\u062F \u0627\u0635\u0644\u06CC\u060C \u0642\u06CC\u0645\u062A \u067E\u0627\u06CC\u0627\u0646\u06CC",
      "productEn": "SHFE Alumina main contract close",
      "scope": "Contract 2702",
      "unit": "CNY/t",
      "note": "\u0642\u0631\u0627\u0631\u062F\u0627\u062F \u0627\u0635\u0644\u06CC 2702\u061B \u062A\u0637\u0628\u06CC\u0642 \u062C\u062F\u0648\u0644 Worldal \u0628\u0627 \u0633\u0631\u06CC \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0633\u06CC\u0646\u0627.",
      "value": 2628,
      "date": "2026-12-14",
      "verifiedBy": 2,
      "sources": [
        {
          "name": "Worldal / cnal.com \u2014 SHFE close table",
          "url": "http://www.worldal.com/market/shfe/2026-12-14/179723178275615.shtml",
          "domain": "worldal.com",
          "value": 2628,
          "date": "2026-12-14",
          "via": "Firecrawl scrape",
          "agrees": true
        },
        {
          "name": "stock2.finance.sina.com.cn",
          "url": "https://stock2.finance.sina.com.cn/futures/api/jsonp.php",
          "domain": "stock2.finance.sina.com.cn",
          "value": 2628,
          "date": "2026-12-14",
          "via": "Sina daily K-line feed",
          "agrees": true
        }
      ]
    }
  ],
  "companies": [
    {
      "name": "Chalco (Chinalco)",
      "nameFa": "\u0686\u0627\u0644\u06A9\u0648",
      "status": "verified",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      },
      "note": "\u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0633\u062A\u0642\u0644 (i001\u060C cnal) \u062A\u0637\u0628\u06CC\u0642 \u062F\u0627\u062F\u0647 \u0634\u062F."
    },
    {
      "name": "China Hongqiao / Weiqiao",
      "nameFa": "\u0686\u0627\u06CC\u0646\u0627 \u0647\u0648\u0646\u06AF\u200C\u0686\u06CC\u0627\u0626\u0648 / \u0648\u06CC\u200C\u0686\u06CC\u0627\u0626\u0648",
      "status": "verified",
      "source": {
        "name": "\u4E16\u94DD\u7F51 (cnal.com) \u2014 China Hongqiao daily price",
        "url": "https://market.cnal.com/hongqiao/"
      },
      "note": "\u0634\u0645\u0634 A00 \u0631\u0648\u0632\u0627\u0646\u0647 \u0628\u0627 \u0633\u0647 \u0645\u0646\u0628\u0639 \u0645\u0633\u062A\u0642\u0644 (AluSeek\u060C lvdingjia\u060C cnal) \u062A\u0623\u06CC\u06CC\u062F \u0634\u062F."
    },
    {
      "name": "Jiangxi Baotai",
      "nameFa": "\u062C\u06CC\u0627\u0646\u06AF\u0634\u06CC \u0628\u0627\u0626\u0648\u062A\u0627\u06CC (\u6C5F\u897F\u4FDD\u592A\u6709\u8272\u91D1\u5C5E\u96C6\u56E2)",
      "status": "verified",
      "source": {
        "name": "\u6C5F\u897F\u4FDD\u592A\u6709\u8272\u91D1\u5C5E\u96C6\u56E2 \u2014 official sales prices",
        "url": "https://www.baotaigroup.com.cn/index/offer/index/catid/1.html"
      },
      "note": "\u0642\u06CC\u0645\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0634\u0645\u0634 \u0622\u0644\u06CC\u0627\u0698\u06CC \u0648 \u0645\u06CC\u0644\u0647\u0654 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645 \u0628\u0627 lvdingjia \u0648 cnal \u062A\u0637\u0628\u06CC\u0642 \u062F\u0627\u062F\u0647 \u0634\u062F."
    },
    {
      "name": "Shandong Xinfa",
      "nameFa": "\u0634\u0627\u0646\u062F\u0648\u0646\u06AF \u0634\u06CC\u0646\u200C\u0641\u0627",
      "status": "unverified",
      "note": "\u0633\u0627\u06CC\u062A \u0631\u0633\u0645\u06CC \u0634\u0631\u06A9\u062A\u061B \u0642\u06CC\u0645\u062A \u0631\u0648\u0632 \u0639\u0645\u0648\u0645\u06CC \u0627\u0632 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F\u061B \u0639\u062F\u062F\u06CC \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F.",
      "source": {
        "name": "\u4FE1\u53D1\u96C6\u56E2\u6709\u9650\u516C\u53F8 \u2014 official website",
        "url": "https://www.xinfagroup.com.cn/"
      }
    },
    {
      "name": "East Hope (Sanmenxia)",
      "nameFa": "\u0627\u06CC\u0633\u062A \u0647\u0648\u067E (\u0633\u0627\u0646\u0645\u0646\u200C\u0634\u06CC\u0627)",
      "status": "unverified",
      "source": {
        "name": "\u4E1C\u65B9\u5E0C\u671B\u7535\u5B50\u9500\u552E\u7CFB\u7EDF \u2014 official product price list",
        "url": "https://dzxs.easthope.cn/product?cateid=20"
      },
      "note": "\u0633\u0627\u0645\u0627\u0646\u0647\u0654 \u0641\u0631\u0648\u0634 \u0631\u0633\u0645\u06CC \u0642\u06CC\u0645\u062A \u0645\u062D\u0635\u0648\u0644 (Al99.70) \u062F\u0627\u0631\u062F\u060C \u0627\u0645\u0627 \u0645\u0646\u0628\u0639 \u062F\u0648\u0645 \u0645\u0633\u062A\u0642\u0644\u0650 \u0647\u0645\u200C\u0631\u0648\u0632 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F\u061B \u0639\u062F\u062F\u06CC \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F."
    },
    {
      "name": "Nanshan",
      "nameFa": "\u0646\u0627\u0646\u0634\u0627\u0646",
      "status": "unverified",
      "note": "\u0633\u0627\u06CC\u062A \u0631\u0633\u0645\u06CC \u0634\u0631\u06A9\u062A\u061B \u0642\u06CC\u0645\u062A \u0631\u0648\u0632 \u0639\u0645\u0648\u0645\u06CC \u0627\u0632 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F\u061B \u0639\u062F\u062F\u06CC \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F.",
      "source": {
        "name": "\u5357\u5C71\u94DD\u4E1A (Nanshan Aluminium) \u2014 official website",
        "url": "https://www.nanshan.com.cn/"
      }
    },
    {
      "name": "Hangzhou Jinjiang",
      "nameFa": "\u0647\u0627\u0646\u06AF\u0698\u0648 \u062C\u06CC\u0646\u200C\u062C\u06CC\u0627\u0646\u06AF",
      "status": "unverified",
      "note": "\u0633\u0627\u06CC\u062A \u0631\u0633\u0645\u06CC \u0634\u0631\u06A9\u062A\u061B \u0642\u06CC\u0645\u062A \u0631\u0648\u0632 \u0639\u0645\u0648\u0645\u06CC \u0627\u0632 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F\u061B \u0639\u062F\u062F\u06CC \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F.",
      "source": {
        "name": "\u676D\u5DDE\u9526\u6C5F\u96C6\u56E2 \u2014 official website",
        "url": "http://www.jinjiang-group.com/"
      }
    },
    {
      "name": "Guangxi Huasheng",
      "nameFa": "\u06AF\u0648\u0627\u0646\u06AF\u0634\u06CC \u0647\u0648\u0622\u0634\u0646\u06AF",
      "status": "unverified",
      "note": "\u0642\u06CC\u0645\u062A \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0627\u06CC\u0646 \u0634\u0631\u06A9\u062A \u062F\u0631 \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0639\u062F\u062F \u0645\u062C\u0632\u0627 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F.",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      }
    },
    {
      "name": "Wanji Xiangjiang",
      "nameFa": "\u0648\u0627\u0646\u062C\u06CC \u0634\u06CC\u0627\u0646\u06AF\u200C\u062C\u06CC\u0627\u0646\u06AF",
      "status": "unverified",
      "note": "\u0633\u0627\u06CC\u062A \u0631\u0633\u0645\u06CC \u0634\u0631\u06A9\u062A\u061B \u0642\u06CC\u0645\u062A \u0631\u0648\u0632 \u0639\u0645\u0648\u0645\u06CC \u0627\u0632 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F\u061B \u0639\u062F\u062F\u06CC \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F.",
      "source": {
        "name": "\u4E07\u57FA\u63A7\u80A1\u96C6\u56E2 \u2014 official aluminium product page",
        "url": "http://wanjigroup.com/home-prod-cid-42.html"
      }
    },
    {
      "name": "Henan Wanji Aluminium",
      "nameFa": "\u0647\u0646\u0627\u0646 \u0648\u0627\u0646\u200C\u062C\u06CC \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645",
      "status": "unverified",
      "source": {
        "name": "\u751F\u610F\u793E (100ppi.com) \u2014 aluminium producer price quotes",
        "url": "https://al.100ppi.com/price/"
      },
      "note": "\u062F\u0631 \u0641\u0647\u0631\u0633\u062A \u0642\u06CC\u0645\u062A \u062A\u0648\u0644\u06CC\u062F\u06A9\u0646\u0646\u062F\u06AF\u0627\u0646 \u751F\u610F\u793E (100ppi) \u0622\u0645\u062F\u0647\u060C \u0627\u0645\u0627 \u0642\u06CC\u0645\u062A \u0647\u0645\u200C\u0631\u0648\u0632 \u0627\u0632 \u0645\u0646\u0628\u0639 \u062F\u0648\u0645 \u0645\u0633\u062A\u0642\u0644 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F\u061B \u0639\u062F\u062F\u06CC \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F."
    },
    {
      "name": "Yidian Group \u2014 Shanxian Hengkang",
      "nameFa": "\u0627\u06CC\u200C\u062F\u06CC\u0627\u0646 \u2014 \u0634\u0627\u0646\u200C\u0634\u06CC\u0627\u0646 \u0647\u0650\u0646\u200C\u06A9\u0627\u0646\u06AF",
      "status": "unverified",
      "source": {
        "name": "\u751F\u610F\u793E (100ppi.com) \u2014 aluminium producer price quotes",
        "url": "https://al.100ppi.com/price/"
      },
      "note": "\u062F\u0631 \u0641\u0647\u0631\u0633\u062A \u0642\u06CC\u0645\u062A \u062A\u0648\u0644\u06CC\u062F\u06A9\u0646\u0646\u062F\u06AF\u0627\u0646 \u751F\u610F\u793E (100ppi) \u0622\u0645\u062F\u0647\u060C \u0627\u0645\u0627 \u0642\u06CC\u0645\u062A \u0647\u0645\u200C\u0631\u0648\u0632 \u0627\u0632 \u0645\u0646\u0628\u0639 \u062F\u0648\u0645 \u0645\u0633\u062A\u0642\u0644 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F\u061B \u0639\u062F\u062F\u06CC \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F."
    },
    {
      "name": "Yidian Group \u2014 Henan Yugang Longquan",
      "nameFa": "\u0627\u06CC\u200C\u062F\u06CC\u0627\u0646 \u2014 \u0647\u0646\u0627\u0646 \u06CC\u0648\u06AF\u0627\u0646\u06AF \u0644\u0648\u0646\u06AF\u200C\u0686\u0648\u0627\u0646",
      "status": "unverified",
      "source": {
        "name": "\u751F\u610F\u793E (100ppi.com) \u2014 aluminium producer price quotes",
        "url": "https://al.100ppi.com/price/"
      },
      "note": "\u062F\u0631 \u0641\u0647\u0631\u0633\u062A \u0642\u06CC\u0645\u062A \u062A\u0648\u0644\u06CC\u062F\u06A9\u0646\u0646\u062F\u06AF\u0627\u0646 \u751F\u610F\u793E (100ppi) \u0622\u0645\u062F\u0647\u060C \u0627\u0645\u0627 \u0642\u06CC\u0645\u062A \u0647\u0645\u200C\u0631\u0648\u0632 \u0627\u0632 \u0645\u0646\u0628\u0639 \u062F\u0648\u0645 \u0645\u0633\u062A\u0642\u0644 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F\u061B \u0639\u062F\u062F\u06CC \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F."
    },
    {
      "name": "Yidian Group \u2014 Luoyang Yugang Longquan",
      "nameFa": "\u0627\u06CC\u200C\u062F\u06CC\u0627\u0646 \u2014 \u0644\u0648\u0626\u0648\u06CC\u0627\u0646\u06AF \u06CC\u0648\u06AF\u0627\u0646\u06AF \u0644\u0648\u0646\u06AF\u200C\u0686\u0648\u0627\u0646",
      "status": "unverified",
      "source": {
        "name": "\u751F\u610F\u793E (100ppi.com) \u2014 aluminium producer price quotes",
        "url": "https://al.100ppi.com/price/"
      },
      "note": "\u062F\u0631 \u0641\u0647\u0631\u0633\u062A \u0642\u06CC\u0645\u062A \u062A\u0648\u0644\u06CC\u062F\u06A9\u0646\u0646\u062F\u06AF\u0627\u0646 \u751F\u610F\u793E (100ppi) \u0622\u0645\u062F\u0647\u060C \u0627\u0645\u0627 \u0642\u06CC\u0645\u062A \u0647\u0645\u200C\u0631\u0648\u0632 \u0627\u0632 \u0645\u0646\u0628\u0639 \u062F\u0648\u0645 \u0645\u0633\u062A\u0642\u0644 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F\u061B \u0639\u062F\u062F\u06CC \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F."
    },
    {
      "name": "Huanghe Xinye",
      "nameFa": "\u0647\u0648\u0627\u0646\u06AF\u200C\u0647\u0647 \u0634\u06CC\u0646\u200C\u06CC\u0647",
      "status": "unverified",
      "source": {
        "name": "\u751F\u610F\u793E (100ppi.com) \u2014 aluminium producer price quotes",
        "url": "https://al.100ppi.com/price/"
      },
      "note": "\u062F\u0631 \u0641\u0647\u0631\u0633\u062A \u0642\u06CC\u0645\u062A \u062A\u0648\u0644\u06CC\u062F\u06A9\u0646\u0646\u062F\u06AF\u0627\u0646 \u751F\u610F\u793E (100ppi) \u0622\u0645\u062F\u0647\u060C \u0627\u0645\u0627 \u0642\u06CC\u0645\u062A \u0647\u0645\u200C\u0631\u0648\u0632 \u0627\u0632 \u0645\u0646\u0628\u0639 \u062F\u0648\u0645 \u0645\u0633\u062A\u0642\u0644 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F\u061B \u0639\u062F\u062F\u06CC \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F."
    },
    {
      "name": "Xinjiang Jiarun",
      "nameFa": "\u0634\u06CC\u0646\u200C\u062C\u06CC\u0627\u0646\u06AF \u062C\u06CC\u0627\u0631\u0648\u0646",
      "status": "unverified",
      "source": {
        "name": "\u751F\u610F\u793E (100ppi.com) \u2014 aluminium producer price quotes",
        "url": "https://al.100ppi.com/price/"
      },
      "note": "\u062F\u0631 \u0641\u0647\u0631\u0633\u062A \u0642\u06CC\u0645\u062A \u062A\u0648\u0644\u06CC\u062F\u06A9\u0646\u0646\u062F\u06AF\u0627\u0646 \u751F\u610F\u793E (100ppi) \u0622\u0645\u062F\u0647\u060C \u0627\u0645\u0627 \u0642\u06CC\u0645\u062A \u0647\u0645\u200C\u0631\u0648\u0632 \u0627\u0632 \u0645\u0646\u0628\u0639 \u062F\u0648\u0645 \u0645\u0633\u062A\u0642\u0644 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F\u061B \u0639\u062F\u062F\u06CC \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F."
    },
    {
      "name": "Shaanxi Nonferrous Yulin New Materials",
      "nameFa": "\u0634\u0627\u0622\u0646\u0634\u06CC \u063A\u06CC\u0631\u0622\u0647\u0646\u06CC \u06CC\u0648\u0644\u06CC\u0646 \u0646\u06CC\u0648 \u0645\u062A\u0631\u06CC\u0627\u0644\u0632",
      "status": "unverified",
      "source": {
        "name": "\u751F\u610F\u793E (100ppi.com) \u2014 aluminium producer price quotes",
        "url": "https://al.100ppi.com/price/"
      },
      "note": "\u062F\u0631 \u0641\u0647\u0631\u0633\u062A \u0642\u06CC\u0645\u062A \u062A\u0648\u0644\u06CC\u062F\u06A9\u0646\u0646\u062F\u06AF\u0627\u0646 \u751F\u610F\u793E (100ppi) \u0622\u0645\u062F\u0647\u060C \u0627\u0645\u0627 \u0642\u06CC\u0645\u062A \u0647\u0645\u200C\u0631\u0648\u0632 \u0627\u0632 \u0645\u0646\u0628\u0639 \u062F\u0648\u0645 \u0645\u0633\u062A\u0642\u0644 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F\u061B \u0639\u062F\u062F\u06CC \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F."
    },
    {
      "name": "Qinghai Baihe Aluminium",
      "nameFa": "\u0686\u06CC\u0646\u06AF\u200C\u0647\u0627\u06CC \u0628\u0627\u06CC\u200C\u0647\u0647 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645",
      "status": "unverified",
      "source": {
        "name": "\u751F\u610F\u793E (100ppi.com) \u2014 aluminium producer price quotes",
        "url": "https://al.100ppi.com/price/"
      },
      "note": "\u062F\u0631 \u0641\u0647\u0631\u0633\u062A \u0642\u06CC\u0645\u062A \u062A\u0648\u0644\u06CC\u062F\u06A9\u0646\u0646\u062F\u06AF\u0627\u0646 \u751F\u610F\u793E (100ppi) \u0622\u0645\u062F\u0647\u060C \u0627\u0645\u0627 \u0642\u06CC\u0645\u062A \u0647\u0645\u200C\u0631\u0648\u0632 \u0627\u0632 \u0645\u0646\u0628\u0639 \u062F\u0648\u0645 \u0645\u0633\u062A\u0642\u0644 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F\u061B \u0639\u062F\u062F\u06CC \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F."
    },
    {
      "name": "State Power Investment (SPIC)",
      "nameFa": "\u0633\u0631\u0645\u0627\u06CC\u0647\u200C\u06AF\u0630\u0627\u0631\u06CC \u0628\u0631\u0642 \u062F\u0648\u0644\u062A\u06CC (SPIC)",
      "status": "unverified",
      "note": "\u0633\u0627\u06CC\u062A \u0631\u0633\u0645\u06CC \u0628\u062E\u0634 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645\u061B \u0642\u06CC\u0645\u062A \u0631\u0648\u0632 \u0639\u0645\u0648\u0645\u06CC \u0627\u0632 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F\u061B \u0639\u062F\u062F\u06CC \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F.",
      "source": {
        "name": "\u56FD\u5BB6\u7535\u6295\u96C6\u56E2\u94DD\u7535\u6295\u8D44\u6709\u9650\u516C\u53F8 \u2014 official website",
        "url": "http://ldgs.spic.com.cn/"
      }
    },
    {
      "name": "Qiya Group",
      "nameFa": "\u0686\u06CC\u200C\u06CC\u0627 \u06AF\u0631\u0648\u067E",
      "status": "unverified",
      "note": "\u0633\u0627\u06CC\u062A \u0631\u0633\u0645\u06CC \u0634\u0631\u06A9\u062A\u061B \u0642\u06CC\u0645\u062A \u0631\u0648\u0632 \u0639\u0645\u0648\u0645\u06CC \u0627\u0632 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F\u061B \u0639\u062F\u062F\u06CC \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F.",
      "source": {
        "name": "\u5176\u4E9A\u96C6\u56E2 \u2014 official website",
        "url": "http://www.qylyjt.cn/"
      }
    },
    {
      "name": "Joinworld (Xinjiang Zhonghe)",
      "nameFa": "\u0634\u06CC\u0646\u200C\u062C\u06CC\u0627\u0646\u06AF \u0698\u0648\u0646\u06AF\u200C\u0647\u0647",
      "status": "unverified",
      "note": "\u0633\u0627\u06CC\u062A \u0631\u0633\u0645\u06CC \u0634\u0631\u06A9\u062A\u061B \u0642\u06CC\u0645\u062A \u0631\u0648\u0632 \u0639\u0645\u0648\u0645\u06CC \u0627\u0632 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F\u061B \u0639\u062F\u062F\u06CC \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F.",
      "source": {
        "name": "\u65B0\u7586\u4F17\u548C \u2014 official product center",
        "url": "https://www.joinworld.com/prduct_list.html"
      }
    },
    {
      "name": "Geely Baikuang",
      "nameFa": "\u06AF\u06CC\u0644\u06CC \u0628\u0627\u06CC\u200C\u06A9\u0648\u0622\u0646\u06AF",
      "status": "unverified",
      "note": "\u0633\u0627\u06CC\u062A \u0631\u0633\u0645\u06CC \u0634\u0631\u06A9\u062A\u061B \u0642\u06CC\u0645\u062A \u0631\u0648\u0632 \u0639\u0645\u0648\u0645\u06CC \u0627\u0632 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F\u061B \u0639\u062F\u062F\u06CC \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F.",
      "source": {
        "name": "\u5409\u5229\u767E\u77FF\u96C6\u56E2 \u2014 official website",
        "url": "https://www.jlbkjt.com/"
      }
    },
    {
      "name": "Dongxing Aluminium",
      "nameFa": "\u062F\u0648\u0646\u06AF\u200C\u0634\u06CC\u0646\u06AF \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645",
      "status": "unverified",
      "note": "\u0633\u0627\u06CC\u062A \u0631\u0633\u0645\u06CC \u0634\u0631\u06A9\u062A \u0645\u0627\u062F\u0631 (\u06AF\u0631\u0648\u0647 \u062C\u06CC\u0648\u06AF\u0627\u0646\u06AF)\u061B \u0642\u06CC\u0645\u062A \u0631\u0648\u0632 \u0639\u0645\u0648\u0645\u06CC \u0627\u0632 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F\u061B \u0639\u062F\u062F\u06CC \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F.",
      "source": {
        "name": "\u9152\u6CC9\u94A2\u94C1\u96C6\u56E2 (parent of \u7518\u8083\u4E1C\u5174\u94DD\u4E1A) \u2014 official website",
        "url": "https://www.jiugang.com/"
      }
    },
    {
      "name": "Qingtongxia Aluminium",
      "nameFa": "\u0686\u06CC\u0646\u06AF\u200C\u062A\u0648\u0646\u06AF\u200C\u0634\u06CC\u0627 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645",
      "status": "unverified",
      "note": "\u0633\u0627\u06CC\u062A \u0631\u0633\u0645\u06CC \u0628\u062E\u0634 \u0622\u0644\u0648\u0645\u06CC\u0646\u06CC\u0648\u0645\u061B \u0642\u06CC\u0645\u062A \u0631\u0648\u0632 \u0639\u0645\u0648\u0645\u06CC \u0627\u0632 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F\u061B \u0639\u062F\u062F\u06CC \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F.",
      "source": {
        "name": "\u56FD\u5BB6\u7535\u6295\u96C6\u56E2\u94DD\u7535\u6295\u8D44\u6709\u9650\u516C\u53F8 \u2014 official website",
        "url": "http://ldgs.spic.com.cn/"
      }
    },
    {
      "name": "Jiaozuo Wanfang",
      "nameFa": "\u062C\u06CC\u0627\u0626\u0648\u0698\u0648 \u0648\u0627\u0646\u200C\u0641\u0627\u0646\u06AF",
      "status": "unverified",
      "note": "\u0633\u0627\u06CC\u062A \u0631\u0633\u0645\u06CC \u0634\u0631\u06A9\u062A\u061B \u0642\u06CC\u0645\u062A \u0631\u0648\u0632 \u0639\u0645\u0648\u0645\u06CC \u0627\u0632 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F\u061B \u0639\u062F\u062F\u06CC \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F.",
      "source": {
        "name": "\u7126\u4F5C\u4E07\u65B9\u94DD\u4E1A \u2014 official electrolytic aluminium page",
        "url": "https://www.jzwfal.com/products_list/2.html"
      }
    },
    {
      "name": "Guizhou Guanglv",
      "nameFa": "\u06AF\u0648\u0626\u06CC\u0698\u0648 \u06AF\u0648\u0627\u0646\u06AF\u200C\u0644\u0648",
      "status": "unverified",
      "note": "\u0633\u0627\u06CC\u062A \u0631\u0633\u0645\u06CC \u0634\u0631\u06A9\u062A\u061B \u0642\u06CC\u0645\u062A \u0631\u0648\u0632 \u0639\u0645\u0648\u0645\u06CC \u0627\u0632 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F\u061B \u0639\u062F\u062F\u06CC \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F.",
      "source": {
        "name": "\u5E7F\u94DD\u96C6\u56E2 \u2014 official alumina page",
        "url": "http://www.gzga.com.cn/cn/industrial/class/380.html"
      }
    },
    {
      "name": "Henan Zhongfu",
      "nameFa": "\u0647\u0646\u0627\u0646 \u0698\u0648\u0646\u06AF\u200C\u0641\u0648",
      "status": "unverified",
      "note": "\u0633\u0627\u06CC\u062A \u0631\u0633\u0645\u06CC \u0634\u0631\u06A9\u062A\u061B \u0642\u06CC\u0645\u062A \u0631\u0648\u0632 \u0639\u0645\u0648\u0645\u06CC \u0627\u0632 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F\u061B \u0639\u062F\u062F\u06CC \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F.",
      "source": {
        "name": "\u6CB3\u5357\u4E2D\u5B5A\u5B9E\u4E1A \u2014 official website",
        "url": "https://www.zfsy.com.cn/"
      }
    },
    {
      "name": "Chalco Chongqing",
      "nameFa": "\u0686\u0627\u0644\u06A9\u0648 \u0686\u0648\u0646\u06AF\u200C\u0686\u06CC\u0646\u06AF",
      "status": "unverified",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      },
      "note": "\u0642\u06CC\u0645\u062A \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0627\u06CC\u0646 \u0634\u0631\u06A9\u062A \u062F\u0631 \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0639\u062F\u062F \u0645\u062C\u0632\u0627 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F."
    },
    {
      "name": "Chalco Guizhou Huajin",
      "nameFa": "\u0686\u0627\u0644\u06A9\u0648 \u06AF\u0648\u0626\u06CC\u0698\u0648 \u0647\u0648\u0622\u062C\u06CC\u0646",
      "status": "unverified",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      },
      "note": "\u0642\u06CC\u0645\u062A \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0627\u06CC\u0646 \u0634\u0631\u06A9\u062A \u062F\u0631 \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0639\u062F\u062F \u0645\u062C\u0632\u0627 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F."
    },
    {
      "name": "Chalco Guangxi Pingguo",
      "nameFa": "\u0686\u0627\u0644\u06A9\u0648 \u06AF\u0648\u0627\u0646\u06AF\u0634\u06CC \u067E\u06CC\u0646\u06AF\u200C\u06AF\u0648",
      "status": "unverified",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      },
      "note": "\u0642\u06CC\u0645\u062A \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0627\u06CC\u0646 \u0634\u0631\u06A9\u062A \u062F\u0631 \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0639\u062F\u062F \u0645\u062C\u0632\u0627 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F."
    },
    {
      "name": "Chalco Shandong",
      "nameFa": "\u0686\u0627\u0644\u06A9\u0648 \u0634\u0627\u0646\u062F\u0648\u0646\u06AF",
      "status": "unverified",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      },
      "note": "\u0642\u06CC\u0645\u062A \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0627\u06CC\u0646 \u0634\u0631\u06A9\u062A \u062F\u0631 \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0639\u062F\u062F \u0645\u062C\u0632\u0627 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F."
    },
    {
      "name": "Chalco Shanxi New Material",
      "nameFa": "\u0686\u0627\u0644\u06A9\u0648 \u0634\u0627\u0646\u0634\u06CC \u0646\u06CC\u0648 \u0645\u062A\u0631\u06CC\u0627\u0644",
      "status": "unverified",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      },
      "note": "\u0642\u06CC\u0645\u062A \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0627\u06CC\u0646 \u0634\u0631\u06A9\u062A \u062F\u0631 \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0639\u062F\u062F \u0645\u062C\u0632\u0627 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F."
    },
    {
      "name": "Chalco Shanxi Huaxing",
      "nameFa": "\u0686\u0627\u0644\u06A9\u0648 \u0634\u0627\u0646\u0634\u06CC \u0647\u0648\u0622\u0634\u06CC\u0646\u06AF",
      "status": "unverified",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      },
      "note": "\u0642\u06CC\u0645\u062A \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0627\u06CC\u0646 \u0634\u0631\u06A9\u062A \u062F\u0631 \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0639\u062F\u062F \u0645\u062C\u0632\u0627 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F."
    },
    {
      "name": "Chalco Xinghua Technology",
      "nameFa": "\u0686\u0627\u0644\u06A9\u0648 \u0634\u06CC\u0646\u06AF\u200C\u0647\u0648\u0627 \u062A\u06A9\u0646\u0648\u0644\u0648\u0698\u06CC",
      "status": "unverified",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      },
      "note": "\u0642\u06CC\u0645\u062A \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0627\u06CC\u0646 \u0634\u0631\u06A9\u062A \u062F\u0631 \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0639\u062F\u062F \u0645\u062C\u0632\u0627 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F."
    },
    {
      "name": "Chalco Zhengzhou",
      "nameFa": "\u0686\u0627\u0644\u06A9\u0648 \u0698\u0646\u06AF\u0698\u0648",
      "status": "unverified",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      },
      "note": "\u0642\u06CC\u0645\u062A \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0627\u06CC\u0646 \u0634\u0631\u06A9\u062A \u062F\u0631 \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0639\u062F\u062F \u0645\u062C\u0632\u0627 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F."
    },
    {
      "name": "Chalco Zhongzhou",
      "nameFa": "\u0686\u0627\u0644\u06A9\u0648 \u0698\u0648\u0646\u06AF\u0698\u0648",
      "status": "unverified",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      },
      "note": "\u0642\u06CC\u0645\u062A \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0627\u06CC\u0646 \u0634\u0631\u06A9\u062A \u062F\u0631 \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0639\u062F\u062F \u0645\u062C\u0632\u0627 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F."
    },
    {
      "name": "Chalco Zunyi",
      "nameFa": "\u0686\u0627\u0644\u06A9\u0648 \u0632\u0648\u0646\u06CC\u06CC",
      "status": "unverified",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      },
      "note": "\u0642\u06CC\u0645\u062A \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0627\u06CC\u0646 \u0634\u0631\u06A9\u062A \u062F\u0631 \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0639\u062F\u062F \u0645\u062C\u0632\u0627 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F."
    },
    {
      "name": "Guixi Huayin",
      "nameFa": "\u06AF\u0648\u06CC\u06CC\u200C\u0634\u06CC \u0647\u0648\u0622\u06CC\u06CC\u0646",
      "status": "unverified",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      },
      "note": "\u0642\u06CC\u0645\u062A \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0627\u06CC\u0646 \u0634\u0631\u06A9\u062A \u062F\u0631 \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0639\u062F\u062F \u0645\u062C\u0632\u0627 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F."
    },
    {
      "name": "Jiaokou",
      "nameFa": "\u062C\u06CC\u0627\u0626\u0648\u06A9\u0648",
      "status": "unverified",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      },
      "note": "\u0642\u06CC\u0645\u062A \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0627\u06CC\u0646 \u0634\u0631\u06A9\u062A \u062F\u0631 \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0639\u062F\u062F \u0645\u062C\u0632\u0627 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F."
    },
    {
      "name": "Kaiman",
      "nameFa": "\u06A9\u0627\u06CC\u0645\u0627\u0646",
      "status": "unverified",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      },
      "note": "\u0642\u06CC\u0645\u062A \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0627\u06CC\u0646 \u0634\u0631\u06A9\u062A \u062F\u0631 \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0639\u062F\u062F \u0645\u062C\u0632\u0627 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F."
    },
    {
      "name": "Lubei",
      "nameFa": "\u0644\u0648\u0628\u06CC",
      "status": "unverified",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      },
      "note": "\u0642\u06CC\u0645\u062A \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0627\u06CC\u0646 \u0634\u0631\u06A9\u062A \u062F\u0631 \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0639\u062F\u062F \u0645\u062C\u0632\u0627 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F."
    },
    {
      "name": "Luneng Jinbei",
      "nameFa": "\u0644\u0648\u0646\u0646\u06AF \u062C\u06CC\u0646\u200C\u0628\u06CC",
      "status": "unverified",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      },
      "note": "\u0642\u06CC\u0645\u062A \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0627\u06CC\u0646 \u0634\u0631\u06A9\u062A \u062F\u0631 \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0639\u062F\u062F \u0645\u062C\u0632\u0627 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F."
    },
    {
      "name": "Nanchuan",
      "nameFa": "\u0646\u0627\u0646\u0686\u0648\u0627\u0646",
      "status": "unverified",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      },
      "note": "\u0642\u06CC\u0645\u062A \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0627\u06CC\u0646 \u0634\u0631\u06A9\u062A \u062F\u0631 \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0639\u062F\u062F \u0645\u062C\u0632\u0627 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F."
    },
    {
      "name": "Pingdingshan",
      "nameFa": "\u067E\u06CC\u0646\u06AF\u200C\u062F\u06CC\u0646\u06AF\u200C\u0634\u0627\u0646",
      "status": "unverified",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      },
      "note": "\u0642\u06CC\u0645\u062A \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0627\u06CC\u0646 \u0634\u0631\u06A9\u062A \u062F\u0631 \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0639\u062F\u062F \u0645\u062C\u0632\u0627 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F."
    },
    {
      "name": "Shanxi Tongde",
      "nameFa": "\u0634\u0627\u0646\u0634\u06CC \u062A\u0648\u0646\u06AF\u200C\u062F\u0647",
      "status": "unverified",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      },
      "note": "\u0642\u06CC\u0645\u062A \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0627\u06CC\u0646 \u0634\u0631\u06A9\u062A \u062F\u0631 \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0639\u062F\u062F \u0645\u062C\u0632\u0627 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F."
    },
    {
      "name": "Wusheng (Pinglu)",
      "nameFa": "\u0648\u0648\u0634\u0646\u06AF (\u067E\u06CC\u0646\u06AF\u200C\u0644\u0648)",
      "status": "unverified",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      },
      "note": "\u0642\u06CC\u0645\u062A \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0627\u06CC\u0646 \u0634\u0631\u06A9\u062A \u062F\u0631 \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0639\u062F\u062F \u0645\u062C\u0632\u0627 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F."
    },
    {
      "name": "Yangquan",
      "nameFa": "\u06CC\u0627\u0646\u06AF\u200C\u0686\u0648\u0627\u0646",
      "status": "unverified",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      },
      "note": "\u0642\u06CC\u0645\u062A \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0627\u06CC\u0646 \u0634\u0631\u06A9\u062A \u062F\u0631 \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0639\u062F\u062F \u0645\u062C\u0632\u0627 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F."
    },
    {
      "name": "Yimei",
      "nameFa": "\u06CC\u06CC\u200C\u0645\u06CC",
      "status": "unverified",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      },
      "note": "\u0642\u06CC\u0645\u062A \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0627\u06CC\u0646 \u0634\u0631\u06A9\u062A \u062F\u0631 \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0639\u062F\u062F \u0645\u062C\u0632\u0627 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F."
    },
    {
      "name": "Yunnan",
      "nameFa": "\u06CC\u0648\u0646\u200C\u0646\u0627\u0646",
      "status": "unverified",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      },
      "note": "\u0642\u06CC\u0645\u062A \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0627\u06CC\u0646 \u0634\u0631\u06A9\u062A \u062F\u0631 \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0639\u062F\u062F \u0645\u062C\u0632\u0627 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F."
    },
    {
      "name": "Zhongmei",
      "nameFa": "\u0698\u0648\u0646\u06AF\u200C\u0645\u06CC",
      "status": "unverified",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      },
      "note": "\u0642\u06CC\u0645\u062A \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0627\u06CC\u0646 \u0634\u0631\u06A9\u062A \u062F\u0631 \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0639\u062F\u062F \u0645\u062C\u0632\u0627 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F."
    },
    {
      "name": "Dingtai Tuoyuan",
      "nameFa": "\u062F\u06CC\u0646\u06AF\u200C\u062A\u0627\u06CC \u062A\u0648\u0626\u0648\u06CC\u0648\u0627\u0646",
      "status": "unverified",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      },
      "note": "\u0642\u06CC\u0645\u062A \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0627\u06CC\u0646 \u0634\u0631\u06A9\u062A \u062F\u0631 \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0639\u062F\u062F \u0645\u062C\u0632\u0627 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F."
    },
    {
      "name": "Zhengzhou Institute",
      "nameFa": "\u0645\u0624\u0633\u0633\u0647 \u0698\u0646\u06AF\u0698\u0648",
      "status": "unverified",
      "source": {
        "name": "China Aluminum Corporation (Chalco) \u2014 official daily quote",
        "url": "https://www.chalco.com/cpyfw/cpbj/"
      },
      "note": "\u0642\u06CC\u0645\u062A \u0645\u0646\u0637\u0642\u0647\u200C\u0627\u06CC \u0627\u06CC\u0646 \u0634\u0631\u06A9\u062A \u062F\u0631 \u0644\u06CC\u0633\u062A \u0631\u0648\u0632\u0627\u0646\u0647\u0654 \u0631\u0633\u0645\u06CC \u0686\u0627\u0644\u06A9\u0648 \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0639\u062F\u062F \u0645\u062C\u0632\u0627 \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u067E\u06CC\u062F\u0627 \u0646\u0634\u062F."
    }
  ],
  "indices": [
    {
      "key": "smm_ao",
      "name": "SMM Alumina Index",
      "status": "verified",
      "note": "\u0634\u0627\u062E\u0635 \u0622\u0644\u0648\u0645\u06CC\u0646\u0627\u06CC \u0686\u06CC\u0646\u061B \u062A\u0623\u06CC\u06CC\u062F \u062F\u0648 \u0645\u0646\u0628\u0639."
    },
    {
      "key": "smm_al",
      "name": "SMM A00 Aluminium",
      "status": "verified",
      "note": "\u0634\u0627\u062E\u0635 A00\u061B \u062A\u0623\u06CC\u06CC\u062F \u062F\u0648 \u0645\u0646\u0628\u0639."
    },
    {
      "key": "mysteel_ao",
      "name": "Mysteel Alumina",
      "status": "unverified",
      "note": "\u0642\u06CC\u0645\u062A\u200C\u0647\u0627\u06CC Mysteel \u067E\u0634\u062A \u0627\u0634\u062A\u0631\u0627\u06A9 \u0627\u0633\u062A \u0648 \u0639\u062F\u062F \u0639\u0645\u0648\u0645\u06CC\u0650 \u062F\u0648\u200C\u0645\u0646\u0628\u0639\u06CC \u0645\u0646\u062A\u0634\u0631 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F."
    },
    {
      "key": "alibaba_ao",
      "name": "Alibaba Alumina",
      "status": "unverified",
      "note": "\u0644\u06CC\u0633\u062A\u200C\u0647\u0627\u06CC Alibaba \u0642\u06CC\u0645\u062A\u200C\u0647\u0627\u06CC \u067E\u0631\u0627\u06A9\u0646\u062F\u0647\u0654 \u0641\u0631\u0648\u0634\u0646\u062F\u06AF\u0627\u0646\u200C\u0627\u0646\u062F \u0648 \u0634\u0627\u062E\u0635 \u0642\u0627\u0628\u0644 \u0631\u0627\u0633\u062A\u06CC\u200C\u0622\u0632\u0645\u0627\u06CC\u06CC \u0628\u0627 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0646\u06CC\u0633\u062A\u0646\u062F."
    }
  ],
  "reference": {
    "lmeOfficialSettlement": {
      "value": 3071,
      "date": "2026-12-14",
      "unit": "USD/t"
    },
    "smmA00UsdReference": {
      "value": 2983,
      "date": "2026-12-15",
      "unit": "USD/t"
    }
  }
};

// src/china-prices.ts
function chinaPricesPayload() {
  return CHINA_PRICES_DATA;
}
function verifiedChinaRow(id) {
  return CHINA_PRICES_DATA.rows.find((r) => r.id === id) ?? null;
}

// src/focus.ts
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
function bestQuote2(snap, id) {
  const per = snap[id];
  if (!per) return null;
  let best = null;
  for (const [src, q2] of Object.entries(per || {})) {
    const v = Number(q2.v);
    if (!Number.isFinite(v)) continue;
    const rawTs = String(q2.ts ?? "");
    const ms = Number(q2.ts_epoch) * 1e3 || Date.parse(rawTs) || 0;
    if (!best || ms > best.t) {
      best = {
        v,
        src,
        ts: rawTs,
        t: ms,
        bid: typeof q2.bid === "number" ? q2.bid : void 0,
        ask: typeof q2.ask === "number" ? q2.ask : void 0,
        note: typeof q2.note === "string" ? q2.note : void 0,
        delayed: Boolean(q2.delayed)
      };
    }
  }
  return best;
}
function focusPayload(hub, sources = {}) {
  const snap = hub.snapshot ? hub.snapshot() : {};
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
      const historyFn = hub.store?.history;
      const pts = historyFn && hub.store ? historyFn.call(hub.store, id, 40) : [];
      if (pts.length > 0) return { id, pts };
    }
    return { id: ids[0] ?? "", pts: [] };
  };
  const rows = FOCUS_DEFS.map((def) => {
    if (def.ids.length === 0) {
      const verified = verifiedChinaRow(def.key);
      if (verified && verified.value !== null) {
        return {
          key: def.key,
          label: def.label,
          sub: def.sub,
          unit: def.unit,
          id: def.key,
          status: "ok",
          note: verified.note || "\u0628\u0627 \u062D\u062F\u0627\u0642\u0644 \u062F\u0648 \u0645\u0646\u0628\u0639 \u0645\u0639\u062A\u0628\u0631 \u062A\u0623\u06CC\u06CC\u062F \u0634\u062F\u0647 \u0627\u0633\u062A",
          latest: verified.value,
          src: verified.sources.filter((s) => s.agrees).map((s) => s.domain).join(" + "),
          asOf: verified.date,
          delayed: false,
          bid: null,
          ask: null,
          series7: [],
          series30: [],
          change7: null,
          change30: null,
          delta7: null,
          delta30: null,
          points: 0,
          verifiedBy: verified.verifiedBy
        };
      }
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
    const q2 = bestQuote2(snap, id);
    const lastPoint = pts.length > 0 ? pts[pts.length - 1] : null;
    const latest = q2?.v ?? (lastPoint ? lastPoint[1] : null);
    const asOf2 = q2?.ts ?? (lastPoint ? lastPoint[0] : null);
    const c7 = changeOf(pts, t7);
    const c30 = changeOf(pts, t30);
    let extra = null;
    if (def.extraIds && def.extraIds.length > 0) {
      const ex = seriesOf(def.extraIds);
      const exq = bestQuote2(snap, ex.id);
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
      src: q2?.src ?? (lastPoint ? lastPoint[2] : null),
      asOf: asOf2,
      delayed: q2?.delayed ?? false,
      bid: q2?.bid ?? null,
      ask: q2?.ask ?? null,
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
    sources
  };
}

// sites/app.ts
var insight = null;
function getInsight() {
  if (insight) return insight;
  const raw = cfg.analysis;
  const base = requireAnalysisConfig(raw ? JSON.parse(JSON.stringify(raw)) : null);
  if (!base || base.enabled === false) return insight = { engine: null, cfg: null };
  const w = raw.worker || {};
  if (w.monte_carlo_paths) base.monte_carlo = { ...base.monte_carlo, paths: w.monte_carlo_paths };
  if (w.backtest_max_origins) base.backtest = { ...base.backtest, max_origins: w.backtest_max_origins };
  if (w.forecast_targets) base.forecast_targets = w.forecast_targets;
  base.alerts = { ...base.alerts, enabled: false };
  return insight = { engine: new InsightEngine(hubDataSource(getHub()), base, new MemoryForecastStore()), cfg: base };
}
var CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "*"
};
function json2(data, status = 200) {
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
  const rawSent = String(query.get("sentiment") || "all").toLowerCase();
  const sentimentFilter = rawSent === "bull" || rawSent === "bear" || rawSent === "neutral" ? rawSent : "all";
  const fnAdapter = getFinancialNews();
  const meta = fnAdapter instanceof FinancialNewsAdapter ? await fnAdapter.pullNow(false) : { newsApiConfigured: false, providers: ["RSS"], lastFetchAt: null, fetchedCount: 0 };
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
  const pearson2 = (xs2, ys2) => {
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
  const levelCorrelation = pearson2(xs, ys);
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
  const returnsCorrelation = pearson2(rx, ry);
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
          return json2({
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
          return json2({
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
          return json2({ instruments: Object.values(getHub().instruments) });
        }
        if (route === "snapshot") {
          await refresh(env);
          return json2(getHub().snapshot());
        }
        if (route === "history") {
          await refresh(env);
          const hub = getHub();
          const id = String(url.searchParams.get("id") || "");
          const days = num(url.searchParams.get("days") ?? 400, 400);
          if (!(id in hub.instruments)) return json2({ detail: "unknown id" }, 404);
          return json2({ id, points: hub.store.history(id, days) });
        }
        if (route === "news") {
          await refresh(env);
          const limit = Math.min(300, Math.max(1, Math.round(num(url.searchParams.get("limit") ?? 100, 100))));
          return json2({ items: getHub().store.news(limit) });
        }
        if (route === "news/events") {
          await refresh(env);
          return json2(await newsEvents(url.searchParams));
        }
        if (route === "ai/status") {
          return json2(aiStatus(env));
        }
        if (route === "ai/chat" && request.method === "POST") {
          const body = await request.json().catch(() => ({}));
          if (String(body.mode || "chat") !== "translate") await refresh(env);
          const out = await handleAiRequest(
            getHub(),
            env,
            body
          );
          return json2(out.data, out.status);
        }
        if (route === "metalcharts/aluminium") {
          await refresh(env);
          const refreshFlag = url.searchParams.get("refresh") === "1" || url.searchParams.get("refresh") === "true";
          return json2(await metalchartsPayload(refreshFlag));
        }
        if (route === "focus") {
          await refresh(env);
          return json2(focusPayload(getHub(), statusMap()));
        }
        if (route === "china-prices") {
          return json2(chinaPricesPayload());
        }
        if (route === "fx/correlation") {
          await refresh(env);
          return json2(await fxCorrelation(url.searchParams));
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
            return json2({ detail: "invalid token" }, 401);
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
          return json2(result, result.ok ? 200 : 422);
        }
        if (route.startsWith("analysis/")) {
          await refresh(env);
          const ins = getInsight();
          const q2 = Object.fromEntries(url.searchParams.entries());
          const out = handleAnalysis(route.slice("analysis/".length), q2, ins.engine, ins.cfg, hubDataSource(getHub()));
          if (out.type === "json") return json2(out.body, out.status);
          return new Response(String(out.body), { status: out.status, headers: { "content-type": `${out.type}; charset=utf-8`, "cache-control": "no-store", ...CORS } });
        }
        return json2({ detail: "not found" }, 404);
      } catch (e) {
        return json2({ detail: e instanceof Error ? e.message : String(e) }, 500);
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
