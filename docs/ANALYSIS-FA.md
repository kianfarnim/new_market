# ALX Insight Engine — سند طراحی و راهنمای بهره‌برداری (فارسی)

> نسخهٔ ۱٫۰٫۰ · ۲۰۲۶-۱۲-۱۴ · کد: `src/analysis/*`، `src/storage/sqlite.ts`، `public/analysis-tab.js` · آزمون‌ها: `test/analysis/*`
> تصمیم‌های تأییدشده: اجرای Node + `node:sqlite` · QP فروش = میانگین LME Cash ماه پس از بارگیری (M+1) · روایت فقط قاعده‌محور (بدون مدل زبانی)

## ۱. معماری

```
آداپتورها ─► Hub.publish (اعتبارسنجی، قرنطینه) ─► Store (درون‌حافظه)
                                                   │  onDaily ─► SQLite: obs(id,date,src,v,known_at)
                                                   ▼
                     DataSource (hubDataSource) ─► DataAccess (P2 دروازهٔ کیفیت، P7 نقطه‌در‌زمان)
                                                   ▼
 SignalEngine (A..H) ─► Regimes ─► CausalGraph (پیشینی + آزمون) ─► Attribution ─► NewsTagger
                                                   ▼
 Forecast: curve · stat(Holt+GARCH) · fundamental ─► Ensemble ─► Monte-Carlo هم‌بسته ─► Scenarios ─► Confidence
                                                   ▼
 InsightEngine.state() (کش + محاسبهٔ افزایشی) ─► REST /api/analysis/* · WS {type:"analysis"} · AlertEngine.notify
                                                   ▼
 EvidencePack ─► renderMarkdown (قاعده‌محور) ─► validateReport (تطبیق همهٔ اعداد) ─► md | html
```

**اصل عدم شکست پروتکل:** همهٔ تغییرات افزایشی‌اند. هیچ مسیر، نوع پیام یا فیلد موجود تغییر نکرده است. تغییرات کد موجود فقط این‌هاست: یک هوک اختیاری `Store.onDaily`، چهار اولویت منبع که جا افتاده بودند (`SINA`، `NYFED`، `FRED`، `EXCHANGERATE_API`)، ثبت مسیرهای جدید در `server.ts`، و یک تب، یک `<script>` و یک خط هوک WS در دو فایل HTML.

## ۲. قوانین اعتبار و محل اجرای هرکدام

| قانون | پیاده‌سازی |
|---|---|
| P1 ردیابی | هر عدد یک `Traced` است: `{id, v, unit, ts, src, fresh, w, label, formula, inputs}`. در گزارش، برچسب ⟦id · تاریخ · منبع · تازگی⟧ کنار عدد می‌آید |
| P2 دروازهٔ کیفیت | `quality.ts → classify/bestQuote/weightOf`. وزن‌ها در `analysis.quality_weights` تعریف شده‌اند. SIM هرگز انتخاب نمی‌شود و در DataAccess هم فیلتر می‌شود |
| P3 هم‌ترازی | سیگنال‌ها روی **آخرین ردیف هم‌تاریخ** محاسبه می‌شوند (`alignOn` با tol برای هر ورودی). ورودی‌های ناهم‌تاریخ برچسب `MIS` می‌گیرند. `tradeDate('SHFE')` جلسهٔ شب را به روز معاملاتی بعد نسبت می‌دهد. ضرایب: `uscLbToUsdT` (×۲۲٫۰۴۶۲)، `tomanToRial` (×۱۰) |
| P4 برچسب معرفتی | `label: fact/inference/assumption/external` → در گزارش: [واقعیت داده]، [استنباط تحلیلی]، [فرض/پارامتر]، [دانش بیرونی — نیاز به تأیید] |
| P5 احتمالاتی | `ForecastPoint` همیشه P10/P50/P90 + افق + P(بالاتر) دارد. آزمون engine ترتیب صدک‌ها را بررسی می‌کند |
| P6 ابطال‌پذیری | هر سناریو `invalidation: Rule[]` دارد. قاعده‌ها به `AlertEngine.notify` (webhook/تلگرام) وصل‌اند، با cooldown |
| P7 بدون نگاه به آینده | `DataAccess(asOfDate)` و `pointInTime(series, date, pubLag)`. بک‌تست در هر مبدأ فقط `series.slice(0, t+1)` را می‌بیند (آزمون واحد دارد). جدول `obs.known_at` برای PIT واقعی در آینده ثبت می‌شود |
| P8 فروتنی | پرچم شکست ساختاری (نسبت نوسان ۲۰ به ۱۲۰ روز ≥ ۲) اعتماد را کم می‌کند. سطح «بالا» مشروط به مهارت مثبت و دست‌کم دو لایه است. یال گراف فقط با گرنجر + علامت درست «تأیید» می‌شود |
| P9 پارامتر | همهٔ ضرایب در `config.yaml → analysis.params` با `verified_at` تعریف شده‌اند. پارامتر لازمِ تعریف‌نشده یعنی سیگنال محاسبه نمی‌شود. هزینه‌های جانبی اختیاری صفر فرض می‌شوند و نتیجه «جزئی» اعلام می‌شود |
| P10 مجوز | روایت بدون LLM است. منابع BBG/SMM/Platts/Fastmarkets/CSV در `licenseNotes` گزارش می‌شوند. اگر سرور روی 0.0.0.0 باشد و Bloomberg فعال، هشدار چاپ می‌شود (`ALX_HOST=127.0.0.1` توصیه می‌شود) |

## ۳. کتابخانهٔ سیگنال (فاز ۲)

شناسه‌های جدید پیشوند `X_` دارند تا با مشتق‌های موجود داشبورد (`SPREAD_C3`، `IMPORT_ARB`، …) تداخل نکنند.

| گروه | شناسه | فرمول | واحد |
|---|---|---|---|
| A | X_C3 | LME_CASH − LME_3M | USD/t |
| A | X_3M_15M / X_DEC27_3M | LME_3M − LME_15M / LME_DEC27 − LME_3M | USD/t |
| A | X_CARRY_FIN | LME_CASH × US_FFR/100 × carry_days/360 + storage × carry_days | USD/t |
| A | X_CONTANGO_VS_CARRY | (LME_3M − LME_CASH) / X_CARRY_FIN × 100 | % |
| A | X_CWR | LME_CANCEL / LME_STOCK × 100 | % |
| A | X_VIS_STOCK | LME_STOCK + SHFE_STOCK | t |
| B | X_SHFE_LME | SHFE_AL / (LME_3M × USDCNY) | ratio |
| B | X_IMP_ARB | SHFE_AL − [(LME_CASH + YANGSHAN_PREM + freight) × USDCNY × (1+VAT)(1+tariff) + port] | CNY/t |
| B | X_IMP_ARB_UB | همان بدون پریمیوم/حمل/بندر (کران بالا؛ منفی = قطعاً بسته) | CNY/t |
| C | X_AO_BASIS | SMM_AO − SHFE_AO | CNY/t |
| C | X_AO_CFR / X_AO_IMP_PARITY / X_AO_IMP_GAP | WA_FOB + AUS_FRT / CFR × USDCNY × (1+VAT)(1+tariff) + port / SMM_AO − parity | USD/t, CNY/t |
| C | X_AO_EXP_PARITY / X_AO_EXP_GAP | SMM_AO / (1+VAT) / USDCNY / − WA_FOB | USD/t |
| C | X_AO_AL_RATIO (SMM) / X_AO_AL_RATIO_SHFE | AO / SHFE_AL × 100 | % |
| D | X_SMELT_AO_SHARE | α × SHFE_AO / SHFE_AL × 100 | % |
| D | X_SMELT_COST_CN / X_SMELT_MARGIN_CN | α·SMM_AO + β·CN_POWER + γ·ANODE + other / SHFE_AL − cost | CNY/t |
| D | X_REFINE_BAUX_CNY / X_REFINE_MARGIN_CN | δ × BAUX_CIF × USDCNY / SMM_AO − (bauxite + caustic + energy + other) | CNY/t |
| F | X_ROT_DUTY · X_MWP_USD · X_EUA_USD | ROT_DUP − ROT_DP · MWP × 22.0462 · EUA × EURUSD | USD/t |
| H | X_IME_USD · X_IME_PREM · X_FX_GAP | IME_AL × 1000 / IRR_CEX · − LME_CASH · (IRR_FREE/IRR_CEX − 1) × 100 | USD/t, % |

**E — حاشیهٔ معاملهگر (`trader.ts`):**
`spread = QP_sell − α × [FOB چین (USD/t) + حمل آلومینا] − تولینگ − لجستیک − مالی − پوشش`

مبنای خرید (تصمیم ۲۰۲۶-۱۲-۱۴): **FOB چین به دلار**؛ VAT چین روی قیمت خرید اعمال نمیشود. مدلها در `analysis.trader.buy_fob`:
* `series`: سری دلاری `AO_FOB_CN` از `drop/` یا ورود دستی. اگر داده نباشد، `SHFE_AO ÷ (1+VAT) ÷ USDCNY` بهعنوان **جانشین برابری صادراتی** استفاده و صریحاً اعلام میشود (ریسک مبنا).
* `fixed`: قیمت ثابت قرارداد (`fixed_usd_t`) با برچسب [فرض/پارامتر].
* `formula`: فرمول کارگزار `FOB = mult × ref + add_usd_t`، که در آن `ref` یک سری دلاری است (`WA_FOB`، `X_AO_EXP_PARITY`، یا `LME_3M` برای «درصدی از LME»). اگر مرجع LME باشد، حساسیت خالص LME هم گزارش میشود.

* QP M+1 با درون‌یابی لگاریتمی Cash→3M تا میانهٔ ماه بعد برآورد می‌شود (فوروارد بازار، نه پیش‌بینی).
* اگر `SMM_AO` کیفیت کافی نداشته باشد (SNAP/STALE)، `SHFE_AO` جانشین می‌شود و ریسک مبنا صریحاً اعلام می‌شود.
* حساسیت‌ها: LME +۱٪ = 0.01×sell · AO +۱٪ = −α×0.01×AO_USD · USDCNY +۱٪ = α×AO_USD×(1−1/1.01) · کرایه +۱۰ = −۱۰α.
* ریسک‌ها: همبستگی و نوسان ۶۰روزه (ریسک پایه)، σ تغییر ۲۱روزهٔ LME (ناهمزمانی QP)، σ اثر ارزی، σ اسپرد.
* تجزیهٔ دقیق تغییر اسپرد به سهم LME، سهم قیمت آلومینا و سهم ارز.

## ۴. منطق آماری

* **آمار سری (فاز ۳.۱):** Δ ۱/۵/۲۱ روزه (٪ برای سری مثبت، تفاضل برای اسپرد)، z60 و z250، صدک ۲۵۰روزه، نوسان ۲۰روزه، رژیم (t-stat روند ۶۰روزه > ۲٫۵ یا صدک نوسان ≥ ۸۵ → high-vol)، شکست سطح یک‌ساله.
* **رژیم بخش‌ها:** امتیازدهی شفاف از نشانه‌ها و z/صدک‌ها (بدون آستانهٔ قیمتی ثابت). شواهد هر برچسب ذخیره می‌شود.
* **گراف علّی:** یال‌های پیشینی در `analysis.causal_prior`. برای هر یال روی تغییرات روزانهٔ هم‌تاریخ این‌ها محاسبه می‌شود: همبستگی متقاطع تا maxlag (p با تصحیح بونفرونی)، آزمون F گرنجر، و همبستگی جزئی با کنترل DXY. وضعیت‌ها: تأیید (پیش‌نگر)، هم‌زمان، خلاف انتظار، تأییدنشده، دادهٔ ناکافی، تعریفی.
* **سهم عوامل:** OLS غلتان ۱۲۰روزه روی تغییرات روزانه. سهم = β × مجموع تغییر عامل در ۵ و ۲۱ روز. باقیمانده با رویدادهای خبری تطبیق داده می‌شود.
* **پیش‌بینی:**
  * لایهٔ منحنی: فقط درون‌یابی، بدون برون‌یابی.
  * لایهٔ آماری: Holt میراشونده که ۵۰٪ به سمت گام تصادفی کوچک شده است، و GARCH(۱،۱) برای واریانس افق.
  * لایهٔ بنیادی: رگرسیون تغییر h روزه روی تغییر ۲۱روزهٔ موجودی. فقط وقتی وارد می‌شود که |t| > ۳ باشد (مشاهدات هم‌پوشان).
  * آنسامبل: وزن پیشین × ضریب مهارت بک‌تست. σ کل = √(σ²_GARCH + واگرایی²).
  * مونت‌کارلو: هم‌بستگی تاریخی ۲۵۰روزه با Cholesky. حاشیه‌ها به آنسامبل ۶۳روزه پین شده‌اند.
* **سناریوها:** باندها بر حسب σ بلندمدت (±۱σ و ±۲σ) تعریف می‌شوند و احتمال‌ها از توزیع شرطی MC به‌دست می‌آیند. بازهٔ LME، آلومینا و اسپرد شرطی بر باند است. محرک‌ها و شرط‌های ابطال از صدک‌های داده ساخته می‌شوند.
* **اعتماد:** `C = 0.35·کیفیت×عمق‌تاریخچه + 0.2·توافق لایه‌ها + 0.2·پایداری رژیم + 0.25·مهارت`. سطح «بالا» مشروط به مهارت > ۰٫۰۵ و ≥ ۲ لایه است.
* **بک‌تست:** پیش‌رونده و نقطه‌در‌زمان. معیارها: MAPE در برابر گام تصادفی، مهارت، درستی جهت، پوشش ۸۰٪ و Brier سه‌باندی. پیش‌بینی‌های زنده در جدول `forecasts` ذخیره می‌شوند و پس از سررسید خودکار نمره می‌گیرند.

## ۵. API

| مسیر | خروجی |
|---|---|
| `GET /api/analysis/state` | وضعیت کامل (تاریخچه‌ها به ۲۶۰ روز کوتاه شده‌اند) |
| `GET /api/analysis/signals` | آمار پایه و سیگنال‌ها (نقشهٔ حرارتی) |
| `GET /api/analysis/drivers?id=LME_3M` | سهم عوامل، یال‌های مرتبط و رویدادها |
| `GET /api/analysis/graph` | عناصر cytoscape و نتایج آزمون |
| `GET /api/analysis/forecast?id=&h=` | پیش‌بینی‌ها و بک‌تست |
| `GET /api/analysis/scenarios` | سناریوها و قواعد |
| `GET /api/analysis/trader-margin?tolling_fee_usd_t=…` | حاشیه با ورودی‌های what-if |
| `GET /api/analysis/report?lang=fa&format=md\|html\|pdf` | گزارش اعتبارسنجی‌شده. `pdf` → 501 (از html چاپ بگیرید) |
| `GET /api/analysis/track-record` · `/api/analysis/evidence` | سابقهٔ عملکرد · بستهٔ شواهد JSON |
| WS `{type:"analysis", asOf, regimes, forecasts, trader, conflict, net}` | پس از هر بازمحاسبه (هر `recompute_seconds`) |

## ۶. بهره‌برداری

1. Node ≥ 22.5 (برای `node:sqlite`). در نسخه‌های پایین‌تر موتور کار می‌کند، اما تاریخچه فقط درون‌حافظه می‌ماند.
2. `npm run dev`، سپس تب «تحلیل و چشم‌انداز». آزمون‌ها: `npm test`.
3. پر کردن شکاف‌ها از طریق `drop/`، در قالب عریض `date,SMM_AO,WA_FOB,AUS_FRT,YANGSHAN_PREM,…`.
4. تکمیل `analysis.trader` (تولینگ، لجستیک، حمل آلومینا، روزهای تأمین مالی، هزینهٔ پوشش) و تاریخ‌گذاری `verified_at` پارامترها.
5. کارایی: بک‌تست برای هر (سری، آخرین تاریخ) کش می‌شود. بازمحاسبهٔ معمول بدون بک‌تست فقط چند ثانیه طول می‌کشد. اولین محاسبه با ۶ هدف حدود ۵۰ ثانیه است.

## ۷. تکمیلهای نسخهٔ ۱٫۱ (۲۰۲۶-۱۲-۱۴)

* **منبع نرخ بهره در Node:** آداپتور `fedrate` (`FedRateAdapter` در `src/adapters.ts`) اضافه شد. این آداپتور از NY Fed EFFR میخواند و در صورت خطا به FRED DFF برمیگردد، سپس سری `US_FFR` را با تاریخچهٔ ۴۰۰روزه منتشر میکند. نتیجه: `X_CARRY_FIN` (هزینهٔ حمل کامل) و `X_CONTANGO_VS_CARRY` محاسبه میشوند و سیگنال سوم رژیم ساختار LME فعال است.
* **نرخ تأمین مالی:** `analysis.trader.finance_rate` دو حالت دارد:
  * `floating`: EFFR + `finance_spread_pct`.
  * `fixed`: `fixed_pct` قرارداد بانکی.
  
  پایهٔ تأمین مالی، ارزش آلومینای پرداختشده است: `α × (FOB + حمل) × نرخ × روز/۳۶۰`. ارزش فروش فلز پایه نیست. تا وقتی `finance_days` تعریف نشود، هزینهٔ مالی محاسبه نمیشود و این صریحاً اعلام میشود.
* **قیمت خرید FOB چین به دلار:** سه حالت دارد: `series` (سری `AO_FOB_CN`)، `fixed` و `formula`. VAT چین فقط برای تبدیل قیمتهای یوانی جانشین به کار میرود (بخش ۳-E).
* **هندلر مشترک HTTP** (`src/analysis/http.ts`): Express و Worker هر دو از همین تابع استفاده میکنند، پس پاسخ API در هر دو محیط یکسان است.
* **Worker** (`sites/app.ts`): مسیرهای `/api/analysis/*` فعال شدند. پیشبینیها فقط در حافظه نگه داشته میشوند. هشدار بیرونی خاموش است. تنظیمات سنگین با `analysis.worker` کاهش یافتهاند (۱۵۰۰ مسیر MC، ۳۰ مبدأ بکتست، ۳ هدف). **پس از تغییر کد باید `node sites/build.mjs` اجرا شود** تا `sites/worker.js` و `sites/config.json` دوباره ساخته شوند. فایل `worker.js` در این تحویل بازسازی نشده است.
* **الگوهای ورود داده:** `drop/templates/*.csv.sample` (۸ الگو) و `drop/templates/README-FA.txt` برای واحدها و مجوز. در `.gitignore` قواعد `drop/*.csv` و `alx.db*` اضافه شد تا دادهٔ دارای مجوز وارد مخزن نشود.

## ۸. محدودیتها و «نیاز به تأیید»

* تعطیلات بورسها مدل نشده است. رول قرارداد اصلی SHFE (AL0/AO0) تنظیم نمیشود.
* لایهٔ منحنی بدون `LME_15M` و `LME_DEC27` زنده فقط تا ۳ ماه برای Cash فعال است.
* `tsc --noEmit` روی کل پروژه و اجرای واقعی `node:sqlite` در این محیط انجام نشد. همهٔ فایلها (از جمله `server.ts`، `src/adapters.ts` و `sites/app.ts`) با TypeScript 5.6 بدون خطای نحوی ترجمه شدند و ۲۶ آزمون اجرا و پاس شدند.
* اولین محاسبه در Worker ممکن است به سقف CPU برسد. در این صورت `analysis.worker` را کوچکتر کنید.
* نیاز به تأیید: VAT، تعرفهها، هزینهٔ بندر، α/β/γ/δ، سقف ۴۵ میلیون تن، نمادهای Yahoo (`CO2.L` برای EUA و `AUP=F` برای MWP)، و شرایط استفادهٔ منابع عمومی.
