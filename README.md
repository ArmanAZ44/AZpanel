<div align="center">

# AZ Panel

**مالتی‌پلکسر پروکسی تک‌پورت و پنل مدیریت فارسی‌محور (تم تیره) با به‌روزرسانی امن پنل و هسته‌ها**

*Single-port multi-protocol proxy multiplexer & dark Persian-first web panel powered by `sing-box` 1.14 and `Xray-core` 26 — with zero external CDN requests, SHA-256 verified updates, multi-user metering, and Jalali expiry.*

[![Node](https://img.shields.io/badge/node-%E2%89%A518-34D399?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/express-5.x-111832?style=flat-square&logo=express&logoColor=white)](https://expressjs.com)
[![sing-box](https://img.shields.io/badge/sing--box-1.14.x-3BB2FF?style=flat-square)](https://github.com/SagerNet/sing-box)
[![Xray-core](https://img.shields.io/badge/Xray--core-26.x-22D3C5?style=flat-square)](https://github.com/XTLS/Xray-core)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ED?style=flat-square&logo=docker&logoColor=white)](./compose.yaml)
[![License](https://img.shields.io/badge/license-MIT-22D3C5?style=flat-square)](./LICENSE)

**🇮🇷 [راهنمای فارسی](#persian)** · **🇬🇧 [English Docs](#english)** · **🖼️ [تصاویر / Screenshots](#screenshots)** · **🔄 [به‌روزرسانی / Updates](#updates)** · **🚀 [نصب / Deploy](#deploy)**

<br>

<img src="./docs/screenshots/home-dark.png" alt="AZ Panel Dark Dashboard" width="100%">

</div>

> ℹ️ تمام تصاویر با داده‌های نمایشی (`demo.example.com`) ثبت شده‌اند و هیچ IP، توکن، کد QR یا نام کاربری واقعی در آن‌ها وجود ندارد.

---

<a id="screenshots"></a>

## 🖼️ گالری تصاویر / Screenshots

### نمای دسکتاپ / Desktop

| پاپ‌آور به‌روزرسانی پنل و هسته‌ها | مدیریت کاربران |
| :---: | :---: |
| <img src="./docs/screenshots/home-updates-popover.png" alt="Topbar Updates Popover" width="100%"> | <img src="./docs/screenshots/users-dark.png" alt="Users Management" width="100%"> |

| اتصال‌ها و کانفیگ‌ها | تحلیل ترافیک |
| :---: | :---: |
| <img src="./docs/screenshots/connections-dark.png" alt="Connections and Protocols" width="100%"> | <img src="./docs/screenshots/traffic-dark.png" alt="Traffic Analytics" width="100%"> |

| سلامت سرویس و لاگ‌های تیره | تنظیمات و برندینگ |
| :---: | :---: |
| <img src="./docs/screenshots/health-dark.png" alt="Health Diagnostics and Dark Logs" width="100%"> | <img src="./docs/screenshots/settings-dark.png" alt="Settings" width="100%"> |

| صفحه اشتراک کاربر (دسکتاپ) | صفحه ورود |
| :---: | :---: |
| <img src="./docs/screenshots/subscription-desktop.png" alt="Subscription Page Desktop" width="100%"> | <img src="./docs/screenshots/login-dark.png" alt="Login Page" width="100%"> |

### نمای موبایل (`390px`) / Mobile

| خانه (موبایل) | مدیریت کاربران (موبایل) | صفحه اشتراک کاربر (موبایل) |
| :---: | :---: | :---: |
| <img src="./docs/screenshots/home-mobile.png" alt="Home Mobile" width="250"> | <img src="./docs/screenshots/users-mobile.png" alt="Users Mobile" width="250"> | <img src="./docs/screenshots/subscription-mobile.png" alt="Subscription Page Mobile" width="250"> |

---

<a id="persian"></a>

## 🇮🇷 راهنمای فارسی

### معرفی
**AZ Panel** یک مالتی‌پلکسر تک‌پورت پروکسی و پنل مدیریت وب است که روی **Node.js (≥ 18)** اجرا می‌شود و تمام پروتکل‌ها (`Reality`، `XHTTP`، `WebSocket` و `gRPC`) و رابط وب را فقط روی **یک پورت عمومی** مسیریابی می‌کند. تمام داده‌ها در فایل‌های اتمی JSON ذخیره می‌شوند و هیچ دیتابیس خارجی لازم نیست.

### ویژگی‌های کلیدی
| بخش | امکانات واقعی |
| :--- | :--- |
| **رابط کاربری تیره (RTL)** | پالت یکدست `#0A0F1F` / `#111832` / `#18213F` / `#26305A`، گرادیانت `#22D3C5 → #3BB2FF` فقط روی دکمه‌های اصلی و منوی فعال، بدون تم روشن، پالت فرمان (`Ctrl+K`) و ناوبری ۶ بخشی (**خانه، کاربران، اتصال‌ها، ترافیک، سلامت، تنظیمات**). |
| **بومی‌سازی و فونت محلی** | سه فونت زیرمجموعه‌شده `woff2` بدون هیچ درخواست CDN خارجی (**Vazirmatn**، **Inter**، **JetBrains Mono**)، پرچم کشور با SVG درون‌خطی، واحد یکسان **`B / KB / MB / GB / TB`** و ایزوله‌سازی `<bdi dir="ltr">`. |
| **مدیریت کاربران و سهمیه** | شمارش مصرف جداگانه روی `sing-box` (Clash API) و `Xray-core` (`StatsService` gRPC)، اعتبارسنجی دقیق تاریخ شمسی/میلادی بدون سرریز، پنل جزئیات کاربر با QR آفلاین، عملیات گروهی (Bulk)، واردسازی JSON و خروجی ایمن CSV/JSON. |
| **صفحه اشتراک سبک (`/u/:token`)** | تفکیک کامل از لینک‌های خام کلاینت (`/sub/:token`) با حفظ پاسخ خام و هدرهای `ETag/304`. راهنمای «اتصال در ۳ قدم» با تشخیص خودکار سیستم‌عامل (`Hiddify`، `Streisand`، `v2rayNG`، `Clash Verge`، `Sing-box`) و ۵ تب روی یک خط در موبایل `390px`. |
| **سلامت و لاگ‌های صادقانه** | نمایش وضعیت `تست‌نشده` وقتی تستی اجرا نشده است (بدون امتیاز ساختگی)، مخفی‌سازی نشان `—` در سایدبار، فیلتر موتور و سطح، جستجو، توقف زنده، کپی و دانلود لاگ‌ها همراه با هشدار حریم خصوصی. |
| **نمودارهای دقیق** | نمودار روند ۲۴ ساعته/امروز/ماه با محور زمان چپ‌به‌راست، حذف سطل باز انتهایی (جلوگیری از افت ناگهانی به صفر) و نمایش مصرف تفکیکی پروتکل‌ها و پرمصرف‌ترین کاربران. |
| **پروتکل‌ها و خروجی‌ها** | `VLESS Reality`، `VLESS XHTTP` (با پشتیبانی TLS Fragment)، `VLESS/VMess/Trojan WebSocket`، `gRPC`؛ خروجی Base64، Clash Meta (Mihomo)، Sing-box JSON و Xray JSON. |
| **امنیت** | هش رمز با `scrypt`، نشست `HMAC-SHA256`، محافظت CSRF (`X-BK-Req: 1`)، جلوگیری از SSRF در تست SNI، خنثی‌سازی CSV Formula Injection، قفل هم‌زمانی مشترک آپدیت‌ها و محافظت از حساب مالک. |

<a id="updates"></a>

### 🔄 به‌روزرسانی امن پنل و هسته‌ها

آیکون فلش پایین در نوار بالای پنل یک منوی ساده با **فقط دو ردیف** باز می‌کند (همراه با نقطه اعلان هنگام وجود نسخه جدید):

- **پنل (`BkPanelUpdater`):** دریافت نسخه‌های پایدار semver از ریلیزهای رسمی همین مخزن (خوانده‌شده از `git remote` یا `package.json`)، بررسی اجباری **SHA-256**، بکاپ فایل‌های برنامه (بدون دست‌زدن به `/data`، دیتابیس، تنظیمات، کلیدها و گواهی‌ها)، بررسی نحو با `node --check`، ری‌استارت و اتصال مجدد خودکار رابط کاربری. وضعیت نتیجه پس از ری‌استارت در `panel-update-state.json` نگه داشته می‌شود.
- **هسته‌ها (`BkCoreUpdater`):** دریافت از GitHub Releases رسمی برای **`sing-box`**، **`Xray-core`** و **`cloudflared`** (با پشتیبانی کامل از تگ‌های بدون پیشوند `v` مثل `cloudflared 2026.12.2`)، بررسی فضای دیسک و **SHA-256**، تست کانفیگ واقعی با باینری جدید پیش از تعویض، بازگشت خودکار (Rollback) در صورت خطا و پاک‌سازی کش نسخه پس از ری‌استارت.
- **انتشار خودکار (CI):** پایپ‌لاین [`.github/workflows/release.yml`](./.github/workflows/release.yml) با هر تگ `v*.*.*` تست‌ها را اجرا کرده و آرشیو `az-panel-<tag>.tar.gz` به همراه فایل `.sha256` را در GitHub Releases منتشر می‌کند.

<a id="deploy"></a>

### 🚀 نصب و راه‌اندازی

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

### به‌روزرسانی دستی و بازگشت سریع (Rollback)
```bash
# به‌روزرسانی دستی (یا استفاده از آیکون فلش پایین در نوار بالای پنل)
git pull
docker compose up -d --build   # یا npm ci --omit=dev && npm start

# بازگشت به نسخه قبلی (داده‌های /data حفظ می‌شوند)
git checkout main
docker compose up -d --build   # یا npm ci --omit=dev && npm start
```

### متغیرهای محیطی مهم (خلاصه)
| متغیر | توضیح |
| :--- | :--- |
| `PORT` | پورت عمومی مالتی‌پلکسر (پیش‌فرض `443` روی VPS یا `8080` محلی) |
| `PANEL_PASSWORD` | رمز عبور ورود ادمین پنل |
| `DOMAIN` | دامنه عمومی (اختیاری؛ بدون دامنه با IP و گواهی خودامضا کار می‌کند) |
| `PANEL_PATH` | مسیر مخفی پنل (پیش‌فرض `az`) |
| `DATA_DIR` | مسیر ذخیره داده‌های اتمی JSON (پیش‌فرض `/data` در Docker) |
| `TRAFFIC_LIMIT_GB` | سقف ترافیک تخمینی ماهانه (اختیاری) |
| `SERVER_FLAG` / `SERVER_COUNTRY` | جایگزینی دستی پرچم و کد کشور سرور |

---

<a id="english"></a>

## 🇬🇧 English Documentation

### Overview
**AZ Panel** is a single-port multi-protocol proxy multiplexer and dark Persian-first web panel built on **Node.js (≥ 18)**. It routes `Reality`, `XHTTP`, `WebSocket`, `gRPC`, and the admin/subscriber UI over **one public port** using atomic JSON storage — no external database required.

### Highlights
- **Dark-only RTL design system:** `#0A0F1F` / `#111832` / `#18213F` / `#26305A` tokens, `#22D3C5 → #3BB2FF` gradient strictly on primary actions and active navigation, self-hosted subset `.woff2` fonts (**Vazirmatn**, **Inter**, **JetBrains Mono**), zero runtime CDN requests, inline SVG country flags, and consistent `B / KB / MB / GB / TB` units with `<bdi dir="ltr">` isolation.
- **Unified Topbar Updater (Panel + Cores):**
  - Minimal 2-row popover (`پنل` / `هسته‌ها`) with an indicator dot when stable updates are available.
  - **`BkPanelUpdater`:** fetches stable semver GitHub Releases detected from `git remote` / `package.json`, enforces **SHA-256** verification, runs `node --check`, backs up & replaces app files while **never touching `/data`**, DB, settings, secrets, or certificates, persists post-restart status (`panel-update-state.json`), and reconnects the UI automatically.
  - **`BkCoreUpdater`:** fetches official GitHub Releases for `sing-box`, `Xray-core`, and `cloudflared` (handles tags without a `v` prefix), validates disk space & **SHA-256**, tests the live config before switching, rolls back on failure, and invalidates cached versions after restart.
  - **Release workflow:** [`.github/workflows/release.yml`](./.github/workflows/release.yml) verifies assets, runs tests, and publishes `az-panel-<tag>.tar.gz` + `.sha256` on `v*.*.*` tags.
- **Accurate Multi-User Metering:** per-user accounting via `sing-box` Clash API and `Xray-core` gRPC `StatsService`, strict Jalali/Gregorian expiry validation, user detail side sheet with offline QR, bulk actions, JSON import, and formula-safe CSV/JSON export.
- **Lightweight Subscriber Portal (`/u/:token`):** completely decoupled from raw VPN client endpoints (`/sub/:token`), keeping client payloads, headers, and `ETag/304` intact. Includes 3-step OS-aware onboarding with single-line OS tabs on `390px` mobile.
- **Honest Health & Dark Logs:** displays `تست‌نشده` (untested) with the sidebar badge hidden until a real probe runs; filterable, searchable dark log viewer with pause, copy, download, and privacy notice.
- **Security:** `scrypt` password hashing, `HMAC-SHA256` sessions, CSRF header (`X-BK-Req: 1`), shared update mutex, SSRF protection for SNI probes, and owner protections.

### Quick Start
```bash
git clone https://github.com/ArmanAZ44/AZpanel.git
cd AZpanel
cp .env.example .env
docker compose up -d --build
```

Local Node.js:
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

### Documentation
- [AUDIT.md](./AUDIT.md) — Phase 0–5 audit & completion checklist
- [CHANGELOG.md](./CHANGELOG.md) — release history
- [SECURITY.md](./SECURITY.md) — security policy
- [CONTRIBUTING.md](./CONTRIBUTING.md) — contribution guidelines

### License
[MIT](./LICENSE)
