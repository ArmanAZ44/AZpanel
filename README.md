<div align="center">

<img src="./assets/banner.png" alt="AZ Panel — Single-Port Multi-Protocol Proxy Multiplexer &amp; Web Management Panel" width="100%">

<br>

**یک پورت، چندین مسیر امن — مالتی‌پلکسر پروکسی چندپروتکله و پنل دو‌زبانه (`FA / EN`) بر پایه `sing-box` 1.14 و `Xray-core` 26**

*One port. Many paths. Zero compromise. AZ Panel v4.0.3 — Dark + Mint bilingual FA/EN proxy multiplexer with zero-quota SHA-256 self-updater, hardened Cloudflare Argo Tunnel (429 cooldown & Named Tunnel), and zero external database.*

[![Version](https://img.shields.io/badge/release-v4.0.3-3DF5A7?style=flat-square&logo=github&logoColor=08110D)](https://github.com/ArmanAZ44/AZpanel/releases/latest)
[![CI](https://github.com/ArmanAZ44/AZpanel/actions/workflows/ci.yml/badge.svg)](https://github.com/ArmanAZ44/AZpanel/actions/workflows/ci.yml)
[![Node](https://img.shields.io/badge/node-%E2%89%A518-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/express-5.x-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com)
[![sing-box](https://img.shields.io/badge/sing--box-1.14.x-0ea5e9?style=flat-square)](https://github.com/SagerNet/sing-box)
[![Xray-core](https://img.shields.io/badge/Xray--core-26.x-8b5cf6?style=flat-square)](https://github.com/patterniha/Xray-core)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ED?style=flat-square&logo=docker&logoColor=white)](./Dockerfile)
[![License](https://img.shields.io/badge/license-MIT-3DA639?style=flat-square)](./LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-ArmanAZPC-229ED9?style=flat-square&logo=telegram&logoColor=white)](https://t.me/ArmanAZPC)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square)](./CONTRIBUTING.md)

<br>

**🇮🇷 [فارسی](#persian)** &nbsp;·&nbsp; **🇬🇧 [English](#english)** &nbsp;·&nbsp; **🖼️ [تصاویر / Gallery](#gallery)** &nbsp;·&nbsp; **🏗️ [معماری / Architecture](#architecture)**

</div>

---

<a id="gallery"></a>

## 🖼️ پیش‌نمایش رابط کاربری / Interface Showcase

<div align="center">

<img src="./assets/showcase.png" alt="AZ Panel — Admin Dashboard, Traffic Analytics, and Subscriber Portal Showcase" width="100%">

</div>

<details>
<summary><b>مشاهده همه‌ی تصاویر جدید نسخه v4.0.1 (۱۲ نما) / View all 12 v4.0.1 screenshots</b></summary>

<br>

| داشبورد خانه — فارسی (Home — FA / RTL) | مدیریت کاربران — فارسی (Users — FA / RTL) |
| :---: | :---: |
| <img src="./assets/screenshots/home.png" alt="AZ Panel v4.0.1 Home Dashboard" width="100%"> | <img src="./assets/screenshots/users.png" alt="AZ Panel v4.0.1 Users Table (FA)" width="100%"> |

| مدیریت کاربران — انگلیسی (Users — EN / LTR) | مودال آپدیت ۷ مرحله‌ای واقعی (Updater Modal) |
| :---: | :---: |
| <img src="./assets/screenshots/users-en.png" alt="AZ Panel v4.0.1 Users Table (EN LTR)" width="100%"> | <img src="./assets/screenshots/updater-modal.png" alt="Real 7-Stage Core Updater Modal" width="100%"> |

| مودال ساخت/ویرایش کاربر (Create User Modal) | ظاهر و تم — ۱۵ رنگ مکمل (Appearance) |
| :---: | :---: |
| <img src="./assets/screenshots/user-modal.png" alt="Create User Modal with Quota Presets" width="100%"> | <img src="./assets/screenshots/appearance.png" alt="Theme Customizer (Dark + Mint default)" width="100%"> |

| سلامت و لاگ‌ها در تنظیمات (Settings → Health) | پروتکل‌ها و قدرت (Protocols & Power) |
| :---: | :---: |
| <img src="./assets/screenshots/health.png" alt="Health and Logs inside Settings" width="100%"> | <img src="./assets/screenshots/protocols.png" alt="Protocols and Power" width="100%"> |

| مصرف ترافیک ۲۴ ساعته (Traffic Analytics) | صفحه ورود امن با لوگوی اختصاصی (Login) |
| :---: | :---: |
| <img src="./assets/screenshots/usage.png" alt="24h Traffic Usage Analytics" width="100%"> | <img src="./assets/screenshots/login.png" alt="AZ Panel v4.0.1 Login" width="100%"> |

| صفحه اشتراک دسکتاپ (Subscriber Portal — Desktop) | صفحه اشتراک موبایل (Subscriber Portal — 390px) |
| :---: | :---: |
| <img src="./assets/screenshots/subscriber-portal.png" alt="Subscriber Portal Desktop v4.0.1" width="100%"> | <img src="./assets/screenshots/subscriber-portal-mobile.png" alt="Subscriber Portal Mobile 390px" width="320"> |

</details>

---

<a id="architecture"></a>

## 🏗️ معماری تک‌پورت / Single-Port Architecture

<div align="center">

<img src="./assets/architecture.png" alt="AZ Panel — Single-Port TCP/TLS/H2 Multiplexer Architecture" width="100%">

</div>

<details>
<summary><b>مشاهده دیاگرام متنی (Mermaid) / View Mermaid source diagram</b></summary>

```mermaid
flowchart LR
    C["Clients / Browser"] -->|"Single Public Port (443 / 8080)"| M["Node.js TCP Multiplexer"]
    M -->|"SNI Match (Reality)"| R["sing-box Reality Mesh ×4"]
    M -->|"ALPN h2 (gRPC)"| G["sing-box VLESS-gRPC"]
    M -->|"TLS Terminator"| H["Internal HTTPS / H2 Router"]
    H -->|"WebSocket"| S["sing-box WS Inbounds"]
    H -->|"XHTTP Streaming"| X["Xray-core 26"]
    H -->|"Panel / Subscriptions"| P["Express 5 Panel & API"]
    R --> O["Direct Outbound"]
    G --> O
    S --> O
    X --> O
```

</details>

---

<a id="persian"></a>

## 🇮🇷 راهنمای فارسی

<table>
<tr><td valign="top" width="52%">

**📑 فهرست مطالب**

- [✨ ویژگی‌های کلیدی](#fa-features)
- [🔌 پروتکل‌ها و سیاست امنیتی](#fa-protocols)
- [🚀 مقایسه روش‌های نصب و راه‌اندازی](#fa-deploy)
- [⚙️ متغیرهای محیطی](#fa-env)
- [🔐 امنیت و بهینه‌سازی](#fa-security)
- [📁 ساختار پروژه](#fa-structure)
- [❓ پرسش‌های متداول و عیب‌یابی](#fa-faq)

</td><td valign="top" width="48%">

**🔗 پیوندهای سریع**

- [🐳 نصب با Docker Compose](#fa-docker)
- [🖥️ اجرای مستقیم با Node.js](#fa-node)
- [🚂 استقرار در Railway](#fa-railway)
- [☁️ استقرار در Replit](#fa-replit)
- [🧪 تاریخچه تغییرات (v4.0.3)](./CHANGELOG.md)
- [🛡️ سیاست امنیتی](./SECURITY.md)
- [💬 کانال تلگرام ArmanAZPC](https://t.me/ArmanAZPC)

</td></tr>
</table>

<a id="fa-features"></a>

### ✨ ویژگی‌های کلیدی

| ویژگی | توضیح |
| :--- | :--- |
| **مالتی‌پلکسر تک‌پورت هوشمند** | مسیریابی Reality، WebSocket، gRPC، XHTTP و پنل وب روی **یک پورت عمومی** با تحلیل بسته‌های TLS ClientHello (`SNI` و `ALPN`). |
| **Reality Mesh ×4** | اجرای هم‌زمان تا ۶ مقصد مستقل TLS 1.3 + HTTP/2 با `shortId` و uTLS اختصاصی (پیش‌فرض: Microsoft، Samsung، Apple، Google). |
| **تونل Cloudflare Argo (v4.0.2)** | راه‌اندازی کامل **Quick Tunnel** و **Named Tunnel** (`TUNNEL_TOKEN` امن در env) از تب اختصاصی **Cloudflare Argo** درون «پروتکل‌ها و قدرت»، انتخاب پروتکل (`HTTP/2`/`QUIC`/`Auto`)، نصب `cloudflared`، نمایش لاگ زنده و تزریق خودکار کانفیگ `VLESS-Argo` به اشتراک کاربران. |
| **نام‌گذاری زنده و هوشمند (v4.0.1)** | قالب پیش‌فرض `{BRAND} {USERNAME}👤 ({DATA}🔋)({TIME}📆)({STATUS})` (مثلاً `AZ Ali👤 (12.5GB🔋)(20D📆)(✅)`، نامحدود: `AZ Ali👤 (∞🔋)(∞📆)(✅)`، غیرفعال: `AZ Ali👤 (0GB🔋)(0D📆)(❌)`) با ارقام لاتین و مهاجرت خودکار قالب‌های قبلی بدون دست‌زدن به قالب‌های سفارشی. |
| **مدیریت کامل و یکپارچه کاربران** | جستجو، فیلترهای کامل، مرتب‌سازی (شامل کمترین باقی‌مانده)، اکشن‌های سریع مستقیم (کپی لینک، QR، تمدید سریع، ویرایش، فعال/مسدود، حذف)، پریست‌های حجم و انقضای شمسی، کشوی جزئیات با پیام خوشامدگویی آماده و کارت‌های موبایل بدون اسکرول افقی. |
| **پورتال اختصاصی کاربر (`/u/:token`)** | طراحی الهام‌گرفته از `PasarGuard/subscription-template` با تم پیش‌فرض تاریک + سبز نعنایی (`#3DF5A7`)، دکمه دو‌زبانه `FA / EN`، تست پینگ زنده سرور، اشتراک‌گذاری، نمودار سهم مصرف (دانلود سبز / آپلود بنفش / برآورد روزانه) و فونت محلی بدون CDN. |
| **رابط دو‌زبانه `FA / EN` و ۱۵ تم رنگی** | سوییچ کامل فارسی/انگلیسی (`RTL ↔ LTR`) با کلید `FA`/`EN` در سایدبار، تم پیش‌فرض تیره + سبز نعنایی (`#3DF5A7`) با امکان انتخاب ۱۴ رنگ مکمل دیگر از جمله آبی فولادی (`#527FC0`)، حالت روشن/تیره/سیستم و ۴ سبک طراحی (`Vega`/`Nova`/`Maia`/`Lyra`). |
| **به‌روزرسانی امن ۷ مرحله‌ای بدون محدودیت Rate Limit** | پنجره یکپارچه با تأیید درونی، نوار پیشرفت واقعی `0–100%`، پشتیبانی از `GITHUB_TOKEN` و **مسیر پشتیبان بدون سهمیه** (`github.com/.../releases/latest` redirect)، نصب یک‌کلیک هسته‌های غایب از جمله `cloudflared`، بازگشت اتمی بدون خطای `ETXTBSY` و انتظار واقعی تا پایداری هسته جدید. |
| **سلامت دقیق و پاک‌سازی لاگ (v4.0.2)** | تفکیک خطای Hairpin NAT به‌عنوان توصیه (نه قرمز)، نادیده‌گرفتن خطاهای قدیمی قبل از آخرین ری‌استارت، محافظت از پراب اینباندهای غیرفعال (`ss-ws-in`)، دکمه **«پاک کردن لاگ»** و نمایش وضعیت `cloudflared.log` در `#/settings/health`. |
| **تنظیمات زنده (Zero-Restart)** | مدیریت پروتکل‌ها، مسیرها، TLS Fragment، DNS، Routing، Clean IPها، برندینگ و نودهای دستی بدون نیاز به ری‌استارت کامل. |
| **ری‌لود هوشمند و لاگ‌های تمیز** | مقایسه کانفیگ قبل از ری‌لود برای جلوگیری از ری‌استارت‌های بی‌دلیل Xray/sing-box؛ فیلترکردن پیام‌های عادی خاموشی/پروب محلی در شمارنده خطاها (همراه با نگه‌داشتن لاگ خام در فیلتر «همه»). |
| **تست واقعی End-to-End** | اجرای کلاینت واقعی `sing-box` و `Xray` علیه پورت عمومی سرور برای گزارش پینگ واقعی HTTP 204 هر کانفیگ. |
| **QR آفلاین و خروجی چندفرمته** | تولید محلی SVG QR (بدون سرویس خارجی) و خروجی Base64، Clash Meta (Mihomo)، Sing-box JSON و Xray JSON (با TLS Fragment واقعی و `ETag/304`). |
| **نصب خودکار و راستی‌آزمایی موتورها** | دانلود خودکار `sing-box` و `Xray-core` در اولین اجرا (همراه با بررسی SHA-256 برای Xray) بدون نیاز به دیتابیس خارجی. |

<a id="fa-protocols"></a>

### 🔌 پروتکل‌ها و سیاست امنیتی

> تنها پروتکل‌هایی فعال می‌مانند که دارای **هویت مستقل برای هر کاربر** باشند تا قطع سهمیه و انقضا روی تمام مسیرها به‌صورت واقعی عمل کند.

| پروتکل | موتور | لایه انتقال | تعداد پیش‌فرض | وضعیت |
| :--- | :--- | :--- | :---: | :---: |
| **VLESS-REALITY** | `sing-box` | TCP + Vision + TLS 1.3 | ۴ SNI مستقل | ✅ فعال |
| **VLESS-XHTTP-TLS** | `Xray-core` | SplitHTTP (`packet-up` / `xmux`) | ۱ | ✅ فعال |
| **VLESS-WS-TLS** | `sing-box` | WebSocket + TLS (CDN-ready) | ۱ | ✅ فعال |
| **VMess-WS-TLS** | `sing-box` | WebSocket + TLS (CDN-ready) | ۱ | ✅ فعال |
| **Trojan-WS-TLS** | `sing-box` | WebSocket + TLS (CDN-ready) | ۱ | ✅ فعال |
| **VLESS-gRPC-TLS** | `sing-box` | gRPC (ALPN `h2`) | ۱ | ✅ فعال |
| Trojan-gRPC-TLS | `sing-box` | gRPC (ALPN `h2` مشترک) | — | ⚠️ غیرفعال هم‌زمان با VLESS-gRPC |
| Shadowsocks / ShadowTLS / UDP | — | رمز مشترک / نیازمند پورت UDP | — | 🔒 غیرفعال (سیاست امنیتی) |

<a id="fa-deploy"></a>

### 🚀 نصب و راه‌اندازی

| روش | مناسب برای | ماندگاری داده | TLS |
| :--- | :--- | :--- | :--- |
| **Docker Compose** | VPS لینوکس (پیشنهادی) | Volume محلی `/data` | داخلی (`443`) یا پشت Nginx/Caddy |
| **Node.js مستقیم** | سرورهای سبک یا دیباگ | `BK_DATA_DIR` | داخلی یا Reverse Proxy |
| **Railway** | استقرار سریع بدون VPS | Railway Volume روی `/data` | خودکار روی دامنه Railway |
| **Replit** | اجرای ابری و آزمایشی | Secrets + فضای پروژه | خودکار روی دامنه Publish |

<a id="fa-docker"></a>

#### 1) Docker Compose (پیشنهادی برای VPS)

```bash
git clone https://github.com/ArmanAZ44/AZpanel.git
cd AZpanel
cp .env.example .env
# در فایل .env مقادیر PANEL_PASSWORD، DOMAIN و PORT=443 را تنظیم کنید
docker compose up -d --build
```

<a id="fa-node"></a>

#### 2) اجرای مستقیم با Node.js (≥ 18)

```bash
git clone https://github.com/ArmanAZ44/AZpanel.git
cd AZpanel
npm ci --omit=dev
PORT=8080 PANEL_PASSWORD="YourStrongPassword" npm start
```

> سپس در مرورگر به `http://localhost:8080/az` (یا `https://your.domain.com/az`) بروید.

<a id="fa-railway"></a>

#### 3) استقرار در Railway

1. مخزن را در Railway ایمپورت کنید (فایل‌های [railway.json](./railway.json) و [Dockerfile](./Dockerfile) به‌صورت خودکار شناسایی می‌شوند).
2. یک **Volume** به مسیر `/data` متصل کنید تا کاربران، رمز پنل و کلیدها بین ری‌دیپلوی‌ها حفظ شوند.
3. از بخش **Networking** دامنه عمومی بسازید و به آدرس `https://<your-domain>/az` وارد شوید.

<a id="fa-replit"></a>

#### 4) استقرار در Replit

1. مخزن را از GitHub در Replit ایمپورت کنید و دکمه **Publish** را بزنید.
2. برای ثابت ماندن کلیدها بین Publishها، متغیرهای `UUID`، `PANEL_PASSWORD` و `SUB_TOKEN` را در **Secrets** ثبت کنید.

<a id="fa-env"></a>

### ⚙️ متغیرهای محیطی پرکاربرد

> فهرست کامل همراه با توضیحات در فایل [.env.example](./.env.example) قرار دارد. تمام متغیرها اختیاری‌اند.

| متغیر | پیش‌فرض | توضیح |
| :--- | :--- | :--- |
| `PORT` | `8080` | پورت عمومی مالتی‌پلکسر (برای VPS توصیه: `443`). |
| `PANEL_PATH` | `az` | مسیر وب‌پنل (مثال: `/az`). |
| `PANEL_PASSWORD` | — | رمز مدیر (حداقل ۸ کاراکتر). اگر خالی باشد در اولین ورود ساخته می‌شود. |
| `SETUP_KEY` | — | کلید اختیاری برای محافظت از صفحه تنظیم رمز اولیه. |
| `RESET_PANEL_PASSWORD` | `false` | اگر موقتاً `true` شود، رمز پنل ریست می‌شود (بعد از ساخت رمز جدید حذف کنید). |
| `BK_DATA_DIR` | `/data` | مسیر ذخیره پایدار `state.json`، `users.json`، `settings.json` و باینری‌ها. |
| `DOMAIN` / `FORCE_HOST` | خودکار | دامنه یا IP عمومی برای لینک‌های خروجی (یا `CFIP` برای Clean Host). |
| `FORCE_HTTPS` | خودکار | اجبار تولید لینک‌های اشتراک روی HTTPS پشت دامنه یا Reverse Proxy. |
| `TRUST_PROXY` | `false` | فقط پشت پراکسی معتبر (Cloudflare / Nginx / Caddy) روی `true` قرار دهید. |
| `NODE_PREFIX` | `AZ - ` | پیشوند اختیاری برند (در قالب پیش‌فرض `v4.0.1` استفاده نمی‌شود). |
| `SERVER_FLAG` / `SERVER_COUNTRY` | تشخیص خودکار | تعیین دستی پرچم (مثال: `🇩🇪`) یا کد دوحرفی کشور (`DE`) برای توکن `{flag}`. |
| `REALITY_TARGETS` | ۴ مقصد تأییدشده | دامنه‌های SNI برای Reality (جداشده با کاما، حداکثر ۶ مورد). |
| `EXPORT_PLAINTEXT` | `false` | پیش‌فرض فقط کانفیگ‌های رمزنگاری‌شده صادر می‌شوند. |
| `SINGBOX_VERSION` | `1.14.4` | نسخه `sing-box` برای دانلود خودکار. |
| `XRAY_VERSION` | آخرین پایدار | نسخه دلخواه `Xray-core` از `patterniha/Xray-core` (در صورت خالی‌بودن، آخرین نسخه پایدار). |
| `PANEL_UPDATE_REPO` | تشخیص خودکار | مخزن GitHub برای بررسی و دانلود بروزرسانی پنل (مثال: `ArmanAZ44/AZpanel`). |
| `TRAFFIC_LIMIT_GB` | — | سقف هشدار مصرف ماهانه (GiB). |

<a id="fa-security"></a>

### 🔐 امنیت و بهینه‌سازی

- هش رمز مدیر با **scrypt** و امضای نشست با **HMAC-SHA256** (`HttpOnly` + `SameSite=Lax` + مقایسه `timingSafeEqual`).
- محافظت CSRF با هدر `X-BK-Req: 1` روی تمام APIهای تغییردهنده وضعیت.
- محدودسازی نرخ تلاش‌های ناموفق ورود بدون امکان دور زدن با جعل `X-Forwarded-For` در حالت Self-hosted.
- عدم افشای `subToken`، `ownerToken` و اطلاعات سیستم در `/health?token=...`.
- محافظت SSRF روی ابزار تست SNI (`bkProbeSniTarget`) و خنثی‌سازی CSV Formula Injection در خروجی کاربران.
- محافظت کامل از حساب مالک در برابر حذف، چرخش رمز و غیرفعال‌سازی تصادفی.
- نوشتن اتمی فایل‌های کانفیگ و پایگاه JSON برای جلوگیری از خراب‌شدن داده هنگام قطع ناگهانی.

<a id="fa-structure"></a>

### 📁 ساختار پروژه

```text
AZpanel/
├── index.js                  # هسته مالتی‌پلکسر، موتورها، API و دارایی‌های تعبیه‌شده (همگام‌سازی‌شده)
├── assets/
│   ├── logo.png              # لوگوی رسمی مربعی AZ Panel (256×256)
│   ├── favicon.png           # فاوآیکون رسمی AZ Panel (64×64)
│   ├── banner.png            # بنر اصلی v4.0.1 برای README
│   ├── banner.svg            # نسخه برداری بنر اصلی v4.0.1
│   ├── showcase.png          # شوکیس ترکیبی داشبورد FA/EN، آپدیتر ۷ مرحله‌ای و پورتال کاربر
│   ├── architecture.png      # دیاگرام معماری تک‌پورت
│   ├── social-preview.png    # تصویر OpenGraph / Social Preview (1280×640)
│   ├── fonts/                # فونت‌های محلی Vazirmatn و Inter (بدون CDN خارجی)
│   ├── screenshots/          # ۱۲ اسکرین‌شات واقعی نسخه v4.0.1 با داده‌های نمایشی
│   ├── panel-index.html      # ساختار HTML پنل مدیریت
│   ├── panel-app.css         # توکن‌ها و استایل تم تیره/روشن (پیش‌فرض: Dark + Mint #3DF5A7)
│   ├── panel-app.js          # منطق فرانت‌اند پنل (FA/EN، آپدیتر ۷ مرحله‌ای، QR آفلاین، کاربران)
│   ├── app-enhancements.css  # فایل همراه نگهداری‌شده (قواعد اصلی در panel-app.css)
│   └── app-enhancements.js   # پروفایل‌های آماده ضد DPI و همگام‌سازی نوار تغییرات ذخیره‌نشده
├── scripts/
│   └── sync-assets.js        # همگام‌سازی خودکار assets/ (شامل logo.png) به داخل index.js
├── test/
│   ├── smoke.test.js         # تست‌های واحد، نام‌گذاری و امنیت (Node built-in test runner)
│   └── core-updates.test.js  # تست‌های آپدیتر، نوار پیشرفت واقعی، ۷ مرحله و rollback (۲۱ تست)
├── Dockerfile                # ایمیج سبک Alpine همراه با Volume /data
├── compose.yaml              # استقرار سریع با Docker Compose
├── railway.json              # پیکربندی استقرار در Railway
├── .env.example              # الگوی کامل متغیرهای محیطی
├── CHANGELOG.md              # تاریخچه نسخه‌ها و تغییرات
├── CONTRIBUTING.md           # راهنمای مشارکت
├── CODE_OF_CONDUCT.md        # مرام‌نامه رفتار
└── SECURITY.md               # سیاست گزارش آسیب‌پذیری و نکات امنیتی
```

<a id="fa-faq"></a>

### ❓ پرسش‌های متداول و عیب‌یابی

<details>
<summary><b>تفاوت <code>index.js</code> و پوشه <code>assets/</code> چیست؟</b></summary>
<br>
<code>assets/</code> سورس قابل ویرایش رابط کاربری است و اسکریپت <code>npm run sync-assets</code> آن را داخل <code>index.js</code> تعبیه می‌کند تا هم اجرای کل مخزن و هم اجرای تک‌فایل همیشه جدیدترین نسخه UI را سرو کنند.
</details>

<details>
<summary><b>معنی خطاهای <code>EOF</code> در <code>sing-box</code> و <code>http: Server closed</code> در <code>xray</code> چیست؟</b></summary>
<br>
این دو خط نشان‌دهنده کرش یا مشکل سرور نیستند:
<ul>
<li><code>xray ... splithttp: failed to serve HTTP for XHTTP &gt; http: Server closed</code> هنگام توقف یا ری‌لود تمیز Xray (دریافت <code>SIGTERM</code>) ثبت می‌شود. از نسخه <b>۲.۲.۰</b>، ری‌لودهای غیرضروری هنگام بی‌تغییربودن کانفیگ حذف شده‌اند.</li>
<li><code>sing-box ... inbound/vless[vless-reality-in*]: process connection from 127.0.0.1:*: EOF</code> معمولاً از بسته‌شدن زودهنگام اتصال یا پروب محلی روی مالتی‌پلکسر است. از نسخه <b>۲.۲.۰</b> این خطوط عادی در شمارنده خطا و کارت «آخرین خطاها» فیلتر می‌شوند (اما در فیلتر «همه» لاگ همچنان قابل مشاهده‌اند) و پروب استارتاپ Reality دیگر اتصال خام جعلی باز نمی‌کند.</li>
</ul>
</details>

<details>
<summary><b>چرا Trojan-gRPC-TLS هم‌زمان با VLESS-gRPC-TLS فعال نمی‌شود؟</b></summary>
<br>
هر دو از ALPN <code>h2</code> روی یک پورت مشترک استفاده می‌کنند؛ بنابراین پنل به‌صورت هوشمند یکی را فعال نگه می‌دارد تا لینک غیرقابل اتصال صادر نشود.
</details>

<details>
<summary><b>بعد از اجرا، sing-box با خطای <code>bind: address already in use</code> مدام ری‌استارت می‌شود؟</b></summary>
<br>
این باگ در نسخه <b>۲.۰.۱</b> برطرف شد (تخصیص پورت‌های داخلی اکنون یکتا و با مجموعه رزرو مشترک انجام می‌شود). کافی است پروژه را به آخرین نسخه به‌روزرسانی کنید (<code>git pull</code> یا آپدیت ایمیج) و دوباره اجرا کنید.
</details>

<details>
<summary><b>چطور رمز پنل را ریست کنم؟</b></summary>
<br>
متغیر <code>RESET_PANEL_PASSWORD=true</code> را موقتاً ست کنید، سرویس را ری‌استارت بزنید، رمز جدید بسازید و سپس متغیر را حذف کنید.
</details>

---

<a id="english"></a>

## 🇬🇧 English Documentation

### Overview

**AZ Panel** is a self-contained, single-port multi-protocol proxy multiplexer and web management panel powered by **Node.js (≥ 18)**, **Express 5**, **`sing-box` 1.14**, and **`Xray-core` 26**. It routes **Reality Mesh (×4 SNI)**, **VLESS-XHTTP-TLS**, **WebSocket-TLS**, **gRPC-TLS**, and the full admin/subscriber web UI through a single public port — with **zero external database** required.

### Highlights

- **Single-port TCP/TLS/H2 multiplexer** — packet-reassembled ClientHello SNI & ALPN inspection on one public port.
- **Reality Mesh (×4 verified defaults)** — `www.microsoft.com`, `www.samsung.com`, `www.apple.com`, and `dl.google.com` (up to 6 custom targets via `REALITY_TARGETS`).
- **Cloudflare Argo Tunnel (v4.0.2)** — full **Quick Tunnel** and **Named Tunnel** (`TUNNEL_TOKEN` via env var, never CLI args) management inside **Protocols & Power → Cloudflare Argo**, protocol selector (`HTTP/2`, `QUIC`, `Auto`), one-click `cloudflared` install, live `cloudflared.log`, and automatic `VLESS-Argo` subscription export.
- **Strictly per-user revocable protocols** — instant socket termination and engine reload when quota runs out, expiry passes, or an account is disabled.
- **Live remark template (v4.0.1)** — default format `{BRAND} {USERNAME}👤 ({DATA}🔋)({TIME}📆)({STATUS})` (e.g. `AZ Ali👤 (12.5GB🔋)(20D📆)(✅)`, unlimited `AZ Ali👤 (∞🔋)(∞📆)(✅)`, inactive `AZ Ali👤 (0GB🔋)(0D📆)(❌)`) using Latin digits with automatic migration of legacy default templates while preserving custom admin templates.
- **Full Bilingual (`FA / EN`) Panel & Theme System** — complete `RTL ↔ LTR` language toggle (`FA`/`EN` in the sidebar bottom row), custom AZ logo & favicon (`assets/logo.png`, `assets/favicon.png`), default **Dark Mode + Mint Green (`#3DF5A7`)** with Light/Dark/System modes, 15 accent palettes (incl. Steel Blue `#527FC0`), 4 style presets (`Vega`/`Nova`/`Maia`/`Lyra`), and self-hosted `Vazirmatn` & `Inter` fonts (zero external CDNs).
- **Zero-Quota 7-Stage Safe Self-Updater & Core Updater (v4.0.2)** — optional `GITHUB_TOKEN`/`GH_TOKEN` (scoped to `api.github.com`) + zero-quota `github.com/<repo>/releases/latest` redirect fallback to eliminate HTTP 403 rate limits on shared IPs, prerelease-flood protection, one-click install for missing cores (`cloudflared`), atomic rollback preventing `ETXTBSY`, and async restart readiness checks.
- **Accurate Health Diagnostics & Log Cleanup (v4.0.2)** — treats hairpin NAT `publicReach` failures as advisories instead of red errors, scopes `bkTailErrors()` after the last startup marker, guards disabled Xray inbound probes (`ss-ws-in`), adds `POST /api/logs/clear` + **Clear log** button + `cloudflared.log` viewer in `#/settings/health`, and uses amber `warn` severity for minor warnings.
- **Subscriber Portal (`/u/:token`)** — inspired by `PasarGuard/subscription-template` with Dark + Mint default, live RTT ping test, Web Share button, real Daily Pace estimator, Violet Upload / Emerald Download breakdown, and offline SVG QR.
- **Live Zero-Restart Configuration** — toggle protocols, tune TLS fragmentation, DNS, routing, clean CDN hosts, custom nodes, branding, and custom transport paths without restarting the server.
- **Smart Reloads & Clean Telemetry** — skips restarting engines when rendered configs are unchanged and filters benign shutdown/probe log lines from error counters (while keeping raw logs under **All**).
- **Real End-to-End Self-Test** — launches real `sing-box` / `Xray` clients against your public port and measures HTTP 204 latency per config.
- **Multi-Format Exports** — Base64, Clash Meta (Mihomo), Sing-box JSON, and Xray JSON (with real TLS Fragment `dialerProxy`) plus `ETag/304` caching.
- **Auto-Verified Engine Bootstrapping** — downloads `sing-box` and `Xray-core` automatically on first boot (with SHA-256 verification for Xray).

### Active Protocols

| Protocol | Engine | Transport | Default Nodes | Status |
| :--- | :--- | :--- | :---: | :---: |
| **VLESS-REALITY** | `sing-box` | TCP + Vision + TLS 1.3 | 4 SNIs | Active |
| **VLESS-XHTTP-TLS** | `Xray-core` | SplitHTTP (`packet-up` / `xmux`) | 1 | Active |
| **VLESS-WS-TLS / VMess-WS-TLS / Trojan-WS-TLS** | `sing-box` | WebSocket + TLS (CDN-ready) | 3 | Active |
| **VLESS-Argo** | `cloudflared` + `sing-box` | Cloudflare Argo WS TLS (`443`) | 1 (when started) | Optional |
| **VLESS-gRPC-TLS** | `sing-box` | gRPC (ALPN `h2`) | 1 | Active |
| Shadowsocks / ShadowTLS / UDP Tunnels | — | Shared secret / UDP port required | — | Disabled by policy |

### Quick Start

| Method | Best For | Persistence | TLS |
| :--- | :--- | :--- | :--- |
| **Docker Compose** | Linux VPS (recommended) | Local `/data` volume | Built-in (`443`) or reverse proxy |
| **Node.js (≥ 18)** | Bare-metal / local dev | `BK_DATA_DIR` | Built-in or reverse proxy |
| **Railway** | Managed PaaS deploy | Railway Volume at `/data` | Managed HTTPS domain |
| **Replit** | Quick cloud hosting | Secrets + workspace | Managed HTTPS domain |

```bash
# Docker Compose (recommended)
git clone https://github.com/ArmanAZ44/AZpanel.git
cd AZpanel
cp .env.example .env
# Edit .env: set PANEL_PASSWORD, DOMAIN, and PORT=443
docker compose up -d --build
```

```bash
# Node.js (>= 18)
npm ci --omit=dev
PORT=8080 PANEL_PASSWORD="YourStrongPassword" npm start
```

Open `http://localhost:8080/az` (or `https://your.domain.com/az`).

### Key Environment Variables

See [.env.example](./.env.example) for the complete annotated template.

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `8080` | Public multiplexer port (`443` recommended on VPS). |
| `PANEL_PATH` | `az` | Custom admin panel route (e.g. `/az`). |
| `PANEL_PASSWORD` | — | Admin password (min 8 chars). Created interactively on first visit if unset. |
| `BK_DATA_DIR` | `/data` | Persistent directory for state, users, settings, and downloaded binaries. |
| `DOMAIN` / `FORCE_HOST` | auto | Public domain or IP used in exported subscription links. |
| `TRUST_PROXY` | `false` | Enable only behind a trusted reverse proxy (Cloudflare / Nginx / Caddy). |
| `SERVER_FLAG` / `SERVER_COUNTRY` | auto-detect | Override detected country flag emoji (e.g. `🇩🇪`) or ISO code (`DE`). |
| `REALITY_TARGETS` | 4 verified SNIs | Comma-separated Reality SNI targets (up to 6). |
| `EXPORT_PLAINTEXT` | `false` | Keep `false` to export encrypted configs only. |
| `RESET_PANEL_PASSWORD` | `false` | Set `true` temporarily to reset admin password, then remove. |

### Security & Hardening

- **scrypt** password hashing + **HMAC-SHA256** signed cookies (`HttpOnly`, `SameSite=Lax`, `timingSafeEqual`).
- CSRF protection via `X-BK-Req: 1` on all state-mutating endpoints.
- Proxy-aware login rate limiting that ignores spoofed `X-Forwarded-For` headers when self-hosted.
- Scoped `GET /health?token=...` endpoint (strips `subToken`, `ownerToken`, and host telemetry).
- SSRF guard on SNI probing (`bkProbeSniTarget`), CSV formula-injection neutralization, and owner account delete/disable/rotate protection.
- Atomic write-then-rename persistence for engine configs and JSON stores.

### API Summary

| Endpoint | Auth | Purpose |
| :--- | :---: | :--- |
| `GET/POST /:panelPath/login` | Public | First-time setup & scrypt password sign-in |
| `GET /health` | Session / Token | Panel overview & node list (secrets stripped for `?token=`) |
| `GET/POST /:panelPath/api/users/*` | Session | Create, update, bulk actions, reset, rotate, kick, delete, CSV/JSON export |
| `GET/POST /:panelPath/api/settings/*` | Session | Live branding, protocol toggles, TLS/XHTTP/tuning, reset |
| `POST /:panelPath/api/health/test` | Session | Real end-to-end client probe across exported configs |
| `POST /:panelPath/api/protocols/probe-sni` | Session | TLS 1.3 + ALPN `h2` SNI probe (SSRF-guarded) |
| `GET/POST /:panelPath/api/updates/*` · `/api/cores/*` | Session | Check, toggle auto-update, and SHA-256 install panel/core updates |
| `GET /sub/:token[/(clash\|sb\|xray\|qr\|info)]` | User Token | Per-user subscriptions, offline SVG QR, live stats |
| `GET /u/:token` | User Token | Dedicated subscriber portal dashboard |

### Troubleshooting

- **`xray ... splithttp: failed to serve HTTP for XHTTP > http: Server closed`** — expected `http.ErrServerClosed` log emitted on `SIGTERM` during clean reload/shutdown (not a crash). **v2.2.0** skips reloading unchanged configs and filters this benign line from error counters.
- **`sing-box ... inbound/vless[vless-reality-in*]: process connection from 127.0.0.1:*: EOF`** — benign aborted/unauthenticated local mux or probe connection. **v2.2.0** verifies Reality startup from engine logs instead of opening raw TCP probes and filters benign `127.0.0.1` Reality lines from error summaries (raw lines remain under **All**).
- **`sing-box ... bind: address already in use` restart loop** — fixed in **v2.0.1** (internal loopback ports are allocated in a single reserved batch with a duplicate-port guard). Update to the latest release and restart.

### Development & Testing

```bash
npm run check           # Syntax-check server, client, and build scripts
npm run sync-assets     # Bundle ./assets/* into EMBEDDED_ASSETS inside index.js
npm run verify-assets   # Verify EMBEDDED_ASSETS matches ./assets/*
npm test                # Run built-in node:test unit & security suite
```

---

<div align="center">

**AZ Panel** is released under the [MIT License](./LICENSE).

Maintained by **Arman Az** ([@ArmanAZ44](https://github.com/ArmanAZ44)) · Telegram: [@ArmanAZPC](https://t.me/ArmanAZPC)

[Changelog](./CHANGELOG.md) · [Contributing](./CONTRIBUTING.md) · [Code of Conduct](./CODE_OF_CONDUCT.md) · [Security Policy](./SECURITY.md) · [Report a Bug](https://github.com/ArmanAZ44/AZpanel/issues/new?template=bug_report.yml)

</div>
