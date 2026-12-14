# کلیدهای API — فهرست و آدرس گرفتن

این فایل جای کلیدها نیست. فقط نام متغیر و آدرس گرفتن کلید را می‌گوید.
کلیدها را در Freebuff → **Settings → Project settings → Secrets** بگذارید.
نام متغیر باید دقیقاً همان باشد که در جدول آمده است.

## ۱. کلیدهایی که خودتان باید بگیرید

| متغیر محیطی | برای چه کاری | آدرس گرفتن کلید | شرایط |
| --- | --- | --- | --- |
| `ALX_METALCHARTS_KEY` | قیمت زندهٔ آلومینیوم LME (ردیف `LME_3M`) | https://metalcharts.org/api-console?new=1 | پلن رایگان حدود ۲۰۰ درخواست در ماه. کلید با `mc_live_` شروع می‌شود. |
| `ALX_NEWSAPI_KEY` | خبرهای آلومینیوم و آلومینا | https://newsapi.org/register | رایگان، ۱۰۰ درخواست در روز، فقط برای توسعه. |
| `ALX_NAVASAN_KEY` | نرخ دلار بازار آزاد و حواله | https://t.me/navasan_contact_bot | رایگان، حدود ۱۲۰ درخواست در ماه. باید در ربات تلگرام ثبت‌نام کنید. |
| `ALX_GATEWAY_TOKEN` | قفل داخلی درگاه برای داشبورد و REST | خودتان می‌سازید | یک رشتهٔ تصادفی طولانی. فروشنده ندارد. |

### نحوهٔ استفاده

- MetalCharts: هدر `Authorization: Bearer <کلید>`.
- NewsAPI: پارامتر `apiKey` در آدرس.
- Navasan: پارامتر `api_key` در آدرس.
- Gateway token: هدر `X-ALX-Token` در REST، یا فیلد «توکن» در تب CONN داشبورد.

## ۲. منابعی که کلید آزاد نمی‌دهند

اینها داده را می‌فروشند. بدون اشتراک پولی یا حساب بازرگانی چین، ردیف‌هایشان در ترمینال خاکستری (`status: off`) می‌مانند.

| منبع | داده | آدرس | مانع |
| --- | --- | --- | --- |
| SMM | قیمت آلومینا و آلومینیوم چین | https://www.metal.com/smm-api<br>https://user.metal.com/en/subscribe | اشتراک پولی. فرم درخواست دسترسی لازم است. |
| Mysteel | قیمت و موجودی چین | https://www.mysteel.net/products-services/data-products | قرارداد شرکتی. تماس: globalsales@mysteel.com |
| Alibaba (1688) | قیمت عمده‌فروشی چین | https://open.1688.com/console | حساب بازرگانی چینی و تأیید هویت. |
| Bloomberg | قیمت زندهٔ LME و SHFE | `localhost:8194` روی کامپیوتر خودتان | ترمینال Bloomberg روشن و وارد‌شده لازم است. کلید API ندارد. |

## ۳. منابعی که کلید نمی‌خواهند

اینها همین حالا کار می‌کنند:

- نرخ بهرهٔ مؤثر آمریکا: NY Fed و CSV رسمی FRED
- بازده ۱۰ سالهٔ آمریکا: Yahoo Finance
- فیوچرز آلومینا و آلومینیوم شانگهای: Sina Finance
- وارانت آلومینای SHFE: Eastmoney
- قیمت نقدی LME و موجودی: Westmetall
- نرخ ارز مرجع: ECB از طریق frankfurter.dev
- شاخص بالتیک: CNBC
- نرخ دلار و حوالهٔ ایران: TGJU

## ۴. بعد از گذاشتن کلید

۱. کلید را در Secrets بگذارید.
۲. به من بگویید. من آن را در Worker فعال می‌کنم.
۳. بیلد و تست می‌گیرم.
۴. پیش‌نمایش را چک می‌کنیم. بعد نسخهٔ اصلی را منتشر می‌کنم.

اگر اشتراک SMM یا Mysteel گرفتید، آدرس و کلید دسترسی را بدهید. من منبع تازه را به `sites/gateway.ts` اضافه می‌کنم و ردیف‌های `smm_ao`، `smm_al`، `mysteel_ao`، `mysteel_al`، `alibaba_ao` و `alibaba_al` را وصل می‌کنم.

## ۵. جای نام متغیرها در کد

- `.env.example` — فهرست نام‌ها برای اجرای محلی
- `config.yaml` — بخش `adapters` (MetalCharts، Navasan)
- `src/adapters.ts` — خواندن کلیدها
- `sites/gateway.ts` — اتصال داده در Worker
