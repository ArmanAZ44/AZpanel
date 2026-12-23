<div align="center">

# AZ Panel

**مالتی‌پلکسر پروکسی تک‌پورت و پنل مدیریت فارسی‌محور (تم تیره) با به‌روزرسانی خودکار امن پنل و هسته‌ها**

*Single-port multi-protocol proxy multiplexer & dark Persian-first web panel powered by `sing-box` 1.14 and `Xray-core` 26.*

[![Node](https://img.shields.io/badge/node-%E2%89%A518-34D399?style=flat-square)](https://nodejs.org)
[![Express](https://img.shields.io/badge/express-5.x-111832?style=flat-square)](https://expressjs.com)
[![sing-box](https://img.shields.io/badge/sing--box-1.14.x-3BB2FF?style=flat-square)](https://github.com/SagerNet/sing-box)
[![Xray-core](https://img.shields.io/badge/Xray--core-26.x-22D3C5?style=flat-square)](https://github.com/XTLS/Xray-core)
[![License](https://img.shields.io/badge/license-MIT-22D3C5?style=flat-square)](./LICENSE)

**🇮🇷 [راهنمای فارسی](#persian)** · **🇬🇧 [English Documentation](#english)** · **🖼️ [تصاویر / Screenshots](#screenshots)**

</div>

---

<a id="screenshots"></a>

## 🖼️ تصاویر محیط برنامه / Screenshots

> تمام تصاویر با داده‌های نمایشی (`demo.example.com`) ثبت شده‌اند و هیچ IP، توکن، QR یا نام کاربری واقعی در آن‌ها وجود ندارد.

| خانه (دسکتاپ) | منوی سریع به‌روزرسانی پنل و هسته‌ها |
| :---: | :---: |
| <img src="./docs/screenshots/home-dark.png" alt="Home Dark" width="100%"> | <img src="./docs/screenshots/home-updates-popover.png" alt="Updates Popover" width="100%"> |

| کاربران | اتصال‌ها و کانفیگ‌ها |
| :---: | :---: |
| <img src="./docs/screenshots/users-dark.png" alt="Users Management" width="100%"> | <img src="./docs/screenshots/connections-dark.png" alt="Connections and Protocols" width="100%"> |

| ترافیک | سلامت و لاگ‌ها |
| :---: | :---: |
| <img src="./docs/screenshots/traffic-dark.png" alt="Traffic Analytics" width="100%"> | <img src="./docs/screenshots/health-dark.png" alt="Health Diagnostics and Logs" width="100%"> |

| تنظیمات | ورود |
| :---: | :---: |
| <img src="./docs/screenshots/settings-dark.png" alt="Settings" width="100%"> | <img src="./docs/screenshots/login-dark.png" alt="Login Page" width="100%"> |

| صفحه اشتراک (دسکتاپ) | صفحه اشتراک (موبایل ۳۹۰px) | خانه (موبایل ۳۹۰px) |
| :---: | :---: | :---: |
| <img src="./docs/screenshots/subscription-desktop.png" alt="Subscription Page Desktop" width="100%"> | <img src="./docs/screenshots/subscription-mobile.png" alt="Subscription Page Mobile" width="240"> | <img src="./docs/screenshots/home-mobile.png" alt="Home Mobile" width="240"> |

---

<a id="persian"></a>

## 🇮🇷 راهنمای فارسی

### معرفی کوتاه
**AZ Panel** یک مالتی‌پلکسر تک‌پورت پروکسی و پنل مدیریت وب است که روی **Node.js (≥ 18)** اجرا می‌شود و تمام پروتکل‌ها (`Reality`، `XHTTP`، `WebSocket` و `gRPC`) و رابط وب را تنها روی **یک پورت عمومی** مسیریابی می‌کند. تمام داده‌ها در فایل‌های اتمی JSON ذخیره می‌شوند و هیچ دیتابیس خارجی لازم نیست.

### ویژگی‌های واقعی پروژه
- **رابط کاربری یکدست تیره و فارسی‌محور (RTL):**
  - پالت تیره استاندارد (`#0A0F1F` پس‌زمینه، `#111832` سطح، `#18213F` برجسته، `#26305A` مرز) با گرادیانت `#22D3C5 → #3BB2FF` فقط روی دکمه‌های اصلی و منوی فعال.
  - سه فونت محلی زیرمجموعه‌شده بدون هیچ درخواست CDN خارجی: **Vazirmatn** (متن فارسی و اعداد جدول‌بندی‌شده)، **Inter** (متن لاتین)، **JetBrains Mono** (لینک‌ها، کد و لاگ‌ها).
  - پرچم کشور به‌صورت SVG درون‌خطی، واحد داده یکسان (`B / KB / MB / GB / TB`) با ایزوله‌سازی `<bdi dir="ltr">` و کاملاً واکنش‌گرا در `390px`، `768px` و `1440px`.
  - ناوبری ۶ بخشی: **خانه، کاربران، اتصال‌ها، ترافیک، سلامت، تنظیمات** + پالت فرمان (`Ctrl+K`).
- **به‌روزرسانی یکپارچه و امن پنل و هسته‌ها (آیکون فلش پایین در نوار بالا):**
  - پاپ‌آور ساده با فقط دو ردیف: **پنل** و **هسته‌ها** (`sing-box`، `xray`) همراه با نقطه اعلان نسخه جدید.
  - **هسته‌ها (`BkCoreUpdater`):** دریافت از GitHub Releases رسمی، پشتیبانی از تگ‌های بدون پیشوند `v` (مثل `cloudflared`)، بررسی اجباری **SHA-256**، تست کانفیگ واقعی با باینری جدید قبل از تعویض، بازگشت خودکار (Rollback) در صورت خطا و پاک‌سازی کش نسخه پس از ری‌استارت.
  - **پنل (`BkPanelUpdater`):** دریافت نسخه‌های پایدار semver از ریلیزهای همین مخزن (خوانده‌شده از `git remote` یا `package.json`)، تأیید اجباری **SHA-256**، بکاپ فایل‌های برنامه، بدون دست‌زدن به `/data`، دیتابیس، تنظیمات، کلیدها و گواهی‌ها، بررسی نحو با `node --check`، ری‌استارت و اتصال مجدد خودکار رابط کاربری.
  - پایپ‌لاین انتشار خودکار GitHub Actions ([.github/workflows/release.yml](./.github/workflows/release.yml)) برای ساخت آرشیو `.tar.gz` و فایل `.sha256` روی تگ‌های `v*.*.*`.
- **مدیریت دقیق کاربران و سهمیه:**
  - شمارش مصرف جداگانه روی موتورهای `sing-box` (Clash API) و `Xray-core` (`StatsService` gRPC).
  - اعتبارسنجی دقیق تاریخ انقضای شمسی (جلالی) و میلادی بدون سرریز تاریخ.
  - ساخت، ویرایش، پنل جزئیات کاربر با QR آفلاین، عملیات گروهی (Bulk)، واردسازی JSON و خروجی ایمن CSV/JSON.
- **صفحه اختصاصی کاربر (`/u/:token`) با وزن سبک:**
  - تفکیک کامل از لینک‌های خام کلاینت (`/sub/:token`) — کلاینت‌های VPN همیشه پاسخ خام خود را با هدرها و `ETag/304` یکسان دریافت می‌کنند.
  - حجم و زمان باقی‌مانده، راهنمای «اتصال در ۳ قدم» با تشخیص خودکار سیستم‌عامل (`Hiddify` / `Streisand` / `v2rayNG` / `Clash Verge` / `Sing-box`) و ۵ تب سیستم‌عامل روی یک خط حتی در موبایل `390px`.
- **سلامت و لاگ‌های صادقانه:**
  - وضعیت «تست‌نشده» در زمانی که هنوز تستی اجرا نشده است (مخفی‌شدن نشان `—` در سایدبار).
  - جستجو، فیلتر سطح و موتور، توقف زنده، کپی و دانلود لاگ‌ها با هشدار حریم خصوصی.
- **امنیت:** هش رمز با `scrypt`، نشست `HMAC-SHA256`، محافظت CSRF با هدر `X-BK-Req: 1`، جلوگیری از SSRF در تست SNI، خنثی‌سازی CSV Formula Injection و قفل هم‌زمانی مشترک بین آپدیت پنل و هسته‌ها.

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
# به‌روزرسانی دستی (یا استفاده از دکمه فلش پایین در نوار بالای پنل)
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
node --test test/smoke.test.js test/core-updates.test.js
```

---

<a id="english"></a>

## 🇬🇧 English Documentation

### Overview
**AZ Panel** is a single-port multi-protocol proxy multiplexer and Persian-first dark web panel built on **Node.js (≥ 18)**. It routes `Reality`, `XHTTP`, `WebSocket`, `gRPC`, and the admin/subscription UI over **one public port** with atomic JSON storage and zero external database dependencies.

### Key Features
- **Dark-only RTL design system:** `#0A0F1F` / `#111832` / `#18213F` / `#26305A` tokens, `#22D3C5 → #3BB2FF` accent gradient restricted to primary actions and active navigation, self-hosted subset `.woff2` fonts (**Vazirmatn**, **Inter**, **JetBrains Mono**), zero runtime CDN requests, inline SVG country flags, and consistent `B / KB / MB / GB / TB` units with `<bdi dir="ltr">` isolation.
- **Unified Panel & Core Self-Updater (topbar popover):**
  - Minimal 2-row popover (`پنل` / `هسته‌ها`) with an indicator dot when stable updates exist.
  - **Core updater (`BkCoreUpdater`):** official GitHub releases for `sing-box`, `Xray-core`, and `cloudflared` (handles tags without a `v` prefix), mandatory **SHA-256** verification, pre-switch config validation, automatic rollback on failure, and post-restart version cache invalidation.
  - **Panel self-updater (`BkPanelUpdater`):** stable semver GitHub Releases detected from `git remote` / `package.json`, mandatory SHA-256 check, `node --check` preflight, backup & replace that **never overwrites `/data`**, DB, settings, secrets, or certificates, restart-persistent state (`panel-update-state.json`), and automatic UI reconnect.
  - **Release pipeline:** [.github/workflows/release.yml](./.github/workflows/release.yml) verifies assets, runs tests, and publishes `az-panel-<tag>.tar.gz` + `.sha256` on `v*.*.*` tags.
- **Accurate User & Quota Management:** per-user metering via `sing-box` Clash API and `Xray-core` gRPC `StatsService`, strict Jalali/Gregorian expiry validation, user detail sheet with offline QR, bulk actions, JSON import, and formula-safe CSV/JSON exports.
- **Lightweight Subscriber Page (`/u/:token`):** completely decoupled from raw VPN client endpoints (`/sub/:token`), preserving raw client payloads, headers, and `ETag/304`. Features 3-step OS-aware onboarding with single-line OS tabs on `390px` mobile.
- **Honest Health & Dark Logs:** untested state displays `تست‌نشده` with the sidebar badge hidden; searchable/filterable dark terminal log viewer with pause, copy, download, and privacy warning.
- **Security:** `scrypt` password hashing, `HMAC-SHA256` session cookies, CSRF header (`X-BK-Req: 1`), shared update mutex, SSRF protection for SNI probes, and owner protections.

### Quick Start
```bash
git clone https://github.com/ArmanAZ44/AZpanel.git
cd AZpanel
cp .env.example .env
docker compose up -d --build
```

For local Node.js development:
```bash
npm ci --omit=dev
PORT=8080 PANEL_PASSWORD="YourStrongPassword" npm start
```

### Verification
```bash
npm run sync-assets
npm run verify-assets
npm run check
node --test test/smoke.test.js test/core-updates.test.js
```

### License
[MIT](./LICENSE)
