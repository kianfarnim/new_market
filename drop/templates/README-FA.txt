الگوهای ورود دادهٔ شکافها برای ALX Insight Engine
=====================================================
1) فایل الگو را کپی کنید، پسوند .sample را حذف کنید و در خود پوشهٔ drop/ (نه این زیرپوشه) بگذارید.
   آداپتور csv فقط فایلهای .csv سطح اول drop/ را میخواند؛ این زیرپوشه هرگز خوانده نمیشود.
2) قالب عریض: ستون اول date با قالب YYYY-MM-DD (تاریخ معاملاتی/ارزیابی، نه تاریخ دریافت).
   خانهٔ خالی = داده ندارد (حدس زده نمیشود). اعداد بدون جداکنندهٔ هزارگان.
3) واحدها (باید با config.yaml یکی باشد):
   AO_FOB_CN USD/t آلومینا (قیمت خرید شما FOB چین) · WA_FOB USD/t · AUS_FRT USD/t · SMM_AO CNY/t (با VAT)
   CN_AO_STOCK Mt · AO_BASIS CNY/t · YANGSHAN_PREM USD/t · CN_PREM CNY/t · CN_SPOT CNY/t · SHFE_STOCK t · CN_AL_SOCIAL kt
   BAUX_CIF USD/t · BAUX_FOB USD/dmt · GUINEA_SHIP Mt/w · CAUSTIC_SODA CNY/t (پایهٔ ۱۰۰٪)
   CN_POWER CNY/kWh · ANODE_TENDER CNY/t · CN_AO_CAP / CN_AO_RUN / CN_AL_RUN Mt/y
   LME_15M / LME_DEC27 USD/t · LME_CANCEL t · LME_IV_3M % · ROT_DP / ROT_DUP / MJP USD/t · COTR_MM_NET lots
4) 08_latest_manual: برای یک مقدار تکی؛ ستون note را با «منبع · مجوز» پر کنید (مثلاً «SMM · محلی»).
5) مجوز (P10): ارزیابیهای SMM، Platts و Fastmarkets و دادهٔ Bloomberg فقط روی همین ماشین؛ این فایلها را در مخزن عمومی commit نکنید.
   پیشنهاد: الگوی drop/*.csv را به .gitignore اضافه کنید.
6) حالت خرید ثابت/فرمولی (بدون سری روزانه): در config.yaml → analysis.trader.buy_fob مقدار mode را fixed یا formula بگذارید.
