<div align="center">

# AZ Panel

**مالتی‌پلکسر پروکسی تک‌پورت و پنل مدیریت فارسی‌محور — روشن، سریع، و بدون نیاز به دیتابیس خارجی**

*Single-port multi-protocol proxy multiplexer & Persian-first web panel powered by `sing-box` 1.14 and `Xray-core` 26.*

[![Node](https://img.shields.io/badge/node-%E2%89%A518-22C983?style=flat-square)](https://nodejs.org)
[![Express](https://img.shields.io/badge/express-5.x-0E2238?style=flat-square)](https://expressjs.com)
[![sing-box](https://img.shields.io/badge/sing--box-1.14.x-3DB2FF?style=flat-square)](https://github.com/SagerNet/sing-box)
[![Xray-core](https://img.shields.io/badge/Xray--core-26.x-8B7CFF?style=flat-square)](https://github.com/XTLS/Xray-core)
[![License](https://img.shields.io/badge/license-MIT-12E2C8?style=flat-square)](./LICENSE)

**🇮🇷 [راهنمای فارسی](#persian)** · **🇬🇧 [English Documentation](#english)** · **🖼️ [تصاویر / Screenshots](#screenshots)**

</div>

---

<a id="screenshots"></a>

## 🖼️ تصاویر محیط برنامه / Screenshots

> تمام تصاویر با داده‌های نمایشی (`demo.example.com`) ثبت شده‌اند و هیچ IP، توکن، QR یا نام کاربری واقعی در آن‌ها وجود ندارد.

| داشبورد — تم روشن (پیش‌فرض) | داشبورد — تم تاریک سرمه‌ای |
| :---: | :---: |
| <img src="./docs/screenshots/dashboard-light.png" alt="Dashboard Light Theme" width="100%"> | <img src="./docs/screenshots/dashboard-dark.png" alt="Dashboard Dark Theme" width="100%"> |

| کاربران | اتصال‌ها (کانفیگ‌ها و پروتکل‌ها) |
| :---: | :---: |
| <img src="./docs/screenshots/users-light.png" alt="Users Management" width="100%"> | <img src="./docs/screenshots/connections-light.png" alt="Connections and Protocols" width="100%"> |

| ترافیک | سلامت و لاگ‌ها |
| :---: | :---: |
| <img src="./docs/screenshots/traffic-light.png" alt="Traffic Analytics" width="100%"> | <img src="./docs/screenshots/health-light.png" alt="Health Diagnostics and Logs" width="100%"> |

| تنظیمات و به‌روزرسانی هسته‌ها | صفحه اشتراک (دسکتاپ) |
| :---: | :---: |
| <img src="./docs/screenshots/settings-cores-light.png" alt="Settings and Core Updates" width="100%"> | <img src="./docs/screenshots/subscription-desktop.png" alt="Subscription Page Desktop" width="100%"> |

| صفحه اشتراک (موبایل ۳۹۰px) | صفحه ورود |
| :---: | :---: |
| <img src="./docs/screenshots/subscription-mobile.png" alt="Subscription Page Mobile" width="260"> | <img src="./docs/screenshots/login-light.png" alt="Login Page" width="100%"> |

---

<a id="persian"></a>

## 🇮🇷 راهنمای فارسی

### معرفی کوتاه
**AZ Panel** یک مالتی‌پلکسر تک‌پورت پروکسی و پنل مدیریت وب است که روی **Node.js (≥ 18)** اجرا می‌شود و تمام پروتکل‌ها (`Reality`، `XHTTP`، `WebSocket` و `gRPC`) و رابط وب را تنها روی **یک پورت عمومی** مسیریابی می‌کند. تمام داده‌ها در فایل‌های اتمی JSON ذخیره می‌شوند و هیچ دیتابیس خارجی لازم نیست.

### ویژگی‌های واقعی پروژه
- **رابط کاربری بازطراحی‌شده و فارسی‌محور (RTL):**
  - تم روشن به‌صورت پیش‌فرض (`#F2F9FF`) و تم تاریک سرمه‌ای (`#0A1230`) با فونت محلی زیرمجموعه‌شده **Vazirmatn** (بدون درخواست CDN خارجی).
  - ناوبری ۶ بخشی: **خانه، کاربران، اتصال‌ها، ترافیک، سلامت، تنظیمات** + پالت فرمان (`Ctrl+K`).
  - کاملاً واکنش‌گرا از `360px` تا `1920px`.
- **مدیریت دقیق کاربران و سهمیه:**
  - شمارش مصرف جداگانه روی موتورهای `sing-box` (Clash API) و `Xray-core` (`StatsService` gRPC).
  - اعتبارسنجی دقیق تاریخ انقضای شمسی (جلالی) و میلادی بدون سرریز تاریخ.
  - ساخت، ویرایش، پنل جزئیات کاربر با QR آفلاین، تمدید و افزودن حجم گروهی (Bulk)، واردسازی JSON و خروجی ایمن CSV/JSON.
- **صفحه اختصاصی کاربر (`/u/:token`) با وزن سبک:**
  - تفکیک کامل از لینک‌های خام کلاینت (`/sub/:token`) — کلاینت‌های VPN همیشه پاسخ خام خود را با هدرها و `ETag/304` یکسان دریافت می‌کنند.
  - نمایش حجم و روز باقی‌مانده، راهنمای «اتصال در ۳ قدم» با تشخیص خودکار سیستم‌عامل (`Hiddify` / `Streisand` / `v2rayNG` / `Clash Verge` / `Sing-box`) و بخش‌های کشویی تنظیمات پیشرفته و پرسش‌های متداول.
- **به‌روزرسانی امن هسته‌ها (`تنظیمات ← هسته‌ها`):**
  - بررسی روزانه از مخازن رسمی GitHub برای **`sing-box`**، **`Xray-core`** و **`cloudflared`** + دکمه بررسی دستی.
  - اعتبارسنجی اجباری **SHA-256** (در نبود checksum نصب انجام نمی‌شود).
  - تست کانفیگ فعلی با هسته جدید (`sing-box check` / `xray run -test`) پیش از جایگزینی، بکاپ خودکار و **بازگشت خودکار (Rollback)** در صورت خطا در اجرا.
  - به‌روزرسانی خودکار اختیاری برای هر هسته (پیش‌فرض خاموش، فقط نسخه‌های پایدار در بازه زمانی دلخواه).
- **سلامت و لاگ‌های صادقانه:**
  - وضعیت «تست‌نشده» در زمانی که هنوز تستی اجرا نشده است (بدون نمایش امتیاز ساختگی ۱۰۰).
  - جستجو، فیلتر سطح و موتور، توقف زنده، کپی و دانلود لاگ‌ها همراه با هشدار حریم خصوصی.
- **خروجی چندفرمته و QR آفلاین:** Base64، Clash Meta (Mihomo)، Sing-box JSON و Xray JSON (با پشتیبانی TLS Fragment و `ETag/304`).
- **امنیت:** هش رمز با `scrypt`، نشست `HMAC-SHA256`، محافظت CSRF با هدر `X-BK-Req: 1`، جلوگیری از SSRF در تست SNI، خنثی‌سازی CSV Formula Injection و محافظت از حساب مالک.

### نصب و راه‌اندازی

#### Docker Compose (پیشنهادی برای VPS)
```bash
git clone https://github.com/ArmanAZ44/AZpanel.git
cd AZpanel
cp .env.example .env
# مقادیر PANEL_PASSWORD، DOMAIN و PORT=443 را در .env تنظیم کنید
docker compose up -d --build
```

#### اجرای مستقیم با Node.js (≥ 18)
```bash
git clone https://github.com/ArmanAZ44/AZpanel.git
cd AZpanel
npm ci --omit=dev
PORT=8080 PANEL_PASSWORD="YourStrongPassword" npm start
```

سپس وارد آدرس `http://localhost:8080/az` (یا `https://your.domain.com/az`) شوید.

#### Railway
1. مخزن را در Railway ایمپورت کنید (`Dockerfile` و [railway.json](./railway.json) آماده هستند).
2. یک **Volume** به مسیر `/data` متصل کنید.
3. از بخش **Networking** دامنه عمومی بسازید و به `/az` وارد شوید.

### به‌روزرسانی و بازگشت سریع (Rollback)

```bash
# به‌روزرسانی
git pull
docker compose up -d --build   # یا npm ci --omit=dev && npm start

# بازگشت به نسخه قبلی (داده‌های /data حفظ می‌شوند)
git checkout main
docker compose up -d --build   # یا npm ci --omit=dev && npm start
```

### استفاده و توسعه
```bash
npm run sync-assets     # همگام‌سازی ./assets/ به EMBEDDED_ASSETS در index.js
npm run verify-assets   # بررسی همگام‌بودن assets
npm run check           # بررسی نحو فایل‌های JS
npm test                # اجرای تست‌های دود (smoke.test.js)
node --test test/core-updates.test.js   # تست‌های به‌روزرسانی و Rollback هسته‌ها
```

### ساختار مستندات طراحی
- [docs/REDESIGN.md](./docs/REDESIGN.md) — گزارش فازهای A و B، نقشه انتقال قابلیت‌ها، واژه‌نامه فارسی و طراحی ماژول به‌روزرسانی هسته‌ها.
- [docs/design/](./docs/design/) — مقایسه دو طرح داشبورد فاز C (`variation-a` و `variation-b`).

---

<a id="english"></a>

## 🇬🇧 English Documentation

### Overview
**AZ Panel** is a self-contained, single-port multi-protocol proxy multiplexer and Persian-first web panel built with **Node.js (≥ 18)** and **Express 5**. It routes **`sing-box` 1.14** (`VLESS-REALITY`, `VLESS-WS-TLS`, `VMess-WS-TLS`, `Trojan-WS-TLS`, `VLESS-gRPC-TLS`), **`Xray-core` 26** (`VLESS-XHTTP-TLS`), and the web UI through one public port — with **zero external database**.

### Key Features
- **Redesigned Vivid Light-Default UI (RTL-first):** Light theme (`#F2F9FF`) by default with rich navy dark mode (`#0A1230`), locally bundled **Vazirmatn** subset fonts (Arabic + Latin, 400/700 — zero external CDN requests), 6-item navigation (**Home, Users, Connections, Traffic, Health, Settings**), collapsible sidebar with tooltips, mobile bottom nav + `More`, and `Ctrl+K` command palette.
- **Per-User Quota & Strict Jalali Expiry:** Accurate metering via `sing-box` Clash API and `Xray` `StatsService` gRPC, strict Jalali/Gregorian validation, bulk actions, JSON import, safe CSV/JSON export, and a user detail side sheet with offline SVG QR.
- **Client-Safe Subscription Endpoints:** `/sub/:token` (plus `/raw`, `/base64`, `/compat`, `/clash`, `/sb`, `/xray`) **never** sniff `User-Agent` or `Accept` and always return raw configs with identical headers and `ETag/304`. The mobile-first HTML portal lives exclusively at `/u/:token`.
- **Safe Core Updates (`Settings → Cores`):** Daily server-side release checks against official GitHub releases for `sing-box`, `Xray-core`, and `cloudflared`, **mandatory SHA-256 verification** (aborts if unverifiable), pre-swap config validation (`sing-box check` / `xray run -test`), single-core restart, concurrency lock, persistent history, optional per-core auto-update (off by default, stable only), and **automatic rollback** on failure.
- **Honest Health & Privacy-Aware Logs:** Displays `Untested` (`—`) instead of a fake `100` score before config probes run, shows `نامشخص` instead of `v?`, fixes Persian shaping in system metrics, and adds log search, pause, copy, download, and sensitive-data warning.
- **Security:** `scrypt` password hashing, `HMAC-SHA256` signed cookies, `X-BK-Req: 1` CSRF guard, SSRF guard on SNI probing, CSV formula-injection protection, and owner-account safeguards.

### Quick Start

```bash
# Docker Compose (recommended)
git clone https://github.com/ArmanAZ44/AZpanel.git
cd AZpanel
cp .env.example .env
# Set PANEL_PASSWORD, DOMAIN, and PORT=443
docker compose up -d --build
```

```bash
# Node.js (>= 18)
npm ci --omit=dev
PORT=8080 PANEL_PASSWORD="YourStrongPassword" npm start
```

Open `http://localhost:8080/az` (or `https://your.domain.com/az`).

### Update & Rollback

```bash
# Update
git pull
docker compose up -d --build

# Rollback (preserves /data)
git checkout main
docker compose up -d --build
```

### Tests & Scripts

```bash
npm run sync-assets
npm run verify-assets
npm run check
npm test
node --test test/core-updates.test.js
```

### Environment Variables
See [.env.example](./.env.example) for the full list (`PORT`, `PANEL_PATH`, `PANEL_PASSWORD`, `BK_DATA_DIR`, `DOMAIN`, `FORCE_HOST`, `TRUST_PROXY`, `SERVER_FLAG`, `SERVER_COUNTRY`, `REALITY_TARGETS`, `SINGBOX_VERSION`, `XRAY_VERSION`, `TRAFFIC_LIMIT_GB`).

---

<div align="center">

MIT License · [CHANGELOG.md](./CHANGELOG.md) · [SECURITY.md](./SECURITY.md) · [CONTRIBUTING.md](./CONTRIBUTING.md) · Telegram: [@ArmanAZPC](https://t.me/ArmanAZPC)

</div>
