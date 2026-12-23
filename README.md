<div align="center">

<img src="./assets/banner.svg" alt="AZ Panel — Multi-Protocol Proxy & Web Management Panel" width="100%">

<br>

**یک پورت، چندین مسیر امن — مالتی‌پلکسر پروکسی و پنل مدیریت حرفه‌ای بر پایه sing-box و Xray-core**

*One port. Many paths. A sleek multi-protocol proxy multiplexer and Persian-first management panel powered by `sing-box` 1.14 & `Xray-core` 26.*

[![Version](https://img.shields.io/badge/version-2.2.0-5b8dd6?style=flat-square)](./CHANGELOG.md)
[![CI](https://github.com/ArmanAZ44/AZpanel/actions/workflows/ci.yml/badge.svg)](https://github.com/ArmanAZ44/AZpanel/actions/workflows/ci.yml)
[![Node](https://img.shields.io/badge/node-%E2%89%A518-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![sing-box](https://img.shields.io/badge/sing--box-1.14.x-0ea5e9?style=flat-square)](https://github.com/SagerNet/sing-box)
[![Xray-core](https://img.shields.io/badge/Xray--core-26.x-8b5cf6?style=flat-square)](https://github.com/XTLS/Xray-core)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ED?style=flat-square&logo=docker&logoColor=white)](./Dockerfile)
[![License](https://img.shields.io/badge/license-MIT-3DA639?style=flat-square)](./LICENSE)
[![Telegram](https://img.shields.io/badge/Telegram-ArmanAZPC-229ED9?style=flat-square&logo=telegram&logoColor=white)](https://t.me/ArmanAZPC)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square)](./CONTRIBUTING.md)

<br>

**🇮🇷 [فارسی](#persian)** &nbsp;·&nbsp; **🇬🇧 [English](#english)**

</div>

---

## 🖼️ پیش‌نمایش / Screenshots

<div align="center">

<img src="./assets/screenshots/home-dark.png" alt="AZ Panel — Dashboard (Dark Mode)" width="100%">

<br><br>

<img src="./assets/screenshots/subscriber-portal.png" alt="AZ Panel — Subscriber Portal" width="100%">

</div>

<details>
<summary><b>مشاهده همه‌ی تصاویر پنل / View more screenshots</b></summary>

<br>

| حالت روشن (Light Mode) | مدیریت کاربران (Users) |
| :---: | :---: |
| <img src="./assets/screenshots/home-light.png" alt="Dashboard Light Mode" width="100%"> | <img src="./assets/screenshots/users.png" alt="Users Management" width="100%"> |

| پروتکل‌ها و قدرت (Protocols) | ظاهر ساب و پیش‌نمایش زنده (Branding) |
| :---: | :---: |
| <img src="./assets/screenshots/protocols.png" alt="Protocols and Power" width="100%"> | <img src="./assets/screenshots/branding.png" alt="Branding and Live Preview" width="100%"> |

| کانفیگ‌ها (Nodes) | مصرف ترافیک (Traffic) |
| :---: | :---: |
| <img src="./assets/screenshots/nodes.png" alt="Nodes List" width="100%"> | <img src="./assets/screenshots/usage.png" alt="Traffic Usage" width="100%"> |

<div align="center">
<table><tr>
<td align="center" width="50%"><b>سلامت و لاگ‌ها (Health & Logs)</b><br><img src="./assets/screenshots/health.png" alt="Health and Logs" width="100%"></td>
<td align="center" width="50%"><b>ورود امن (Login)</b><br><img src="./assets/screenshots/login.png" alt="AZ Panel Login" width="100%"></td>
</tr></table>
</div>

</details>

---

<a id="persian"></a>

## 🇮🇷 فارسی

<table>
<tr><td>

**📑 فهرست**

- [✨ ویژگی‌های کلیدی](#fa-features)
- [🏗️ معماری سیستم](#fa-arch)
- [🔌 پروتکل‌ها و خروجی‌ها](#fa-protocols)
- [🚀 نصب و راه‌اندازی](#fa-deploy)
- [⚙️ متغیرهای محیطی](#fa-env)
- [🔐 امنیت و بهینه‌سازی](#fa-security)
- [📁 ساختار پروژه](#fa-structure)
- [❓ پرسش‌های متداول](#fa-faq)
- [📜 مجوز و ارتباط](#fa-license)

</td><td>

**🔗 پیوندهای سریع**

- [🐳 Docker Compose](#fa-docker)
- [🚂 استقرار در Railway](#fa-railway)
- [☁️ استقرار در Replit](#fa-replit)
- [🧪 تغییرات نسخه ۲.۰.۱](./CHANGELOG.md)
- [🛡️ سیاست امنیتی](./SECURITY.md)
- [💬 کانال تلگرام](https://t.me/ArmanAZPC)

</td></tr>
</table>

<a id="fa-features"></a>

### ✨ ویژگی‌های کلیدی

| ویژگی | توضیح |
| :--- | :--- |
| **مالتی‌پلکسر تک‌پورت** | تمام پروتکل‌های Reality، WebSocket، gRPC، XHTTP و پنل وب روی **یک پورت عمومی** مسیریابی می‌شوند. |
| **Reality Mesh ×4** | اجرای هم‌زمان تا ۶ مقصد مستقل TLS 1.3 + HTTP/2 با `shortId` و uTLS اختصاصی (پیش‌فرض: Microsoft، Samsung، Apple، Google). |
| **نام‌گذاری هوشمند ساب** | نام ساب به‌صورت «پرچم کشور سرور + AZ + تگ کاربر + 📦 حجم باقی‌مانده + ⏳ روز باقی‌مانده» (مثلاً `🇺🇸 AZ Ali \| 📦 32.5 GB left \| ⏳ 21d`) و نام کانفیگ‌ها بدون نام پروتکل ساخته می‌شود. |
| **مدیریت کامل کاربران** | ساخت، ویرایش، انتخاب گروهی، سهمیه حجمی، تقویم شمسی (جلالی)، چرخش رمز و قطع آنی اتصال‌ها روی تمام پروتکل‌ها. |
| **پورتال اختصاصی کاربر** | داشبورد فارسی و ریسپانسیو (`/u/:token`) با گیج دایره‌ای حجم و زمان، تم‌های آماده، QR آفلاین و ایمپورت یک‌کلیک. |
| **تنظیمات زنده (Zero-Restart)** | روشن/خاموش‌کردن پروتکل‌ها، تغییر مسیرها، TLS Fragment، DNS، Routing، Clean IPها و برندینگ بدون ری‌استارت نود. |
| **تست واقعی End-to-End** | اجرای کلاینت واقعی `sing-box` و `Xray` علیه پورت عمومی پنل برای بررسی سلامت و پینگ دقیق هر کانفیگ. |
| **QR کاملاً آفلاین** | تولید SVG محلی برای تمام لینک‌ها و کانفیگ‌ها (بدون ارسال اطلاعات به سرویس‌های خارجی). |
| **خروجی چندفرمته هوشمند** | تولید Base64، Clash Meta (Mihomo)، Sing-box JSON و Xray JSON (با Fragment واقعی TLS و XHTTP) همراه با `ETag/304`. |

<a id="fa-arch"></a>

### 🏗️ معماری سیستم

```mermaid
flowchart LR
    C["کلاینت‌ها / مرورگر"] -->|"یک پورت عمومی (443 / 8080)"| M["Node TCP Multiplexer"]
    M -->|"SNI Match (Reality)"| R["sing-box Reality Mesh ×4"]
    M -->|"ALPN h2 (gRPC)"| G["sing-box VLESS-gRPC"]
    M -->|"TLS Terminator"| H["Internal HTTPS / H2 Router"]
    H -->|"WS"| S["sing-box Inbounds"]
    H -->|"XHTTP Streaming"| X["Xray-core 26"]
    H -->|"پنل / اشتراک"| P["Express Web Panel & API"]
    R --> O["Direct Outbound"]
    G --> O
    S --> O
    X --> O
```

<a id="fa-protocols"></a>

### 🔌 پروتکل‌ها و خروجی‌ها

> تنها پروتکل‌هایی فعال می‌مانند که دارای هویت مستقل برای هر کاربر هستند تا قطع سهمیه/انقضا به‌صورت واقعی عمل کند.

| پروتکل | موتور | لایه انتقال | وضعیت |
| :--- | :--- | :--- | :---: |
| **VLESS-REALITY** (×4 SNI) | `sing-box` | TCP + Vision + TLS 1.3 | ✅ فعال |
| **VLESS-XHTTP-TLS** | `Xray-core` | XHTTP (`packet-up` / `xmux`) | ✅ فعال |
| **VLESS-WS-TLS / VMess-WS-TLS / Trojan-WS-TLS** | `sing-box` | WebSocket + TLS (CDN-ready) | ✅ فعال |
| **VLESS-gRPC-TLS** | `sing-box` | gRPC (ALPN `h2`) | ✅ فعال |
| Shadowsocks / ShadowTLS / UDP Tunnels | — | کلید مشترک / نیازمند پورت UDP | 🔒 غیرفعال (سیاست امنیتی) |

<a id="fa-deploy"></a>

### 🚀 نصب و راه‌اندازی

<a id="fa-docker"></a>

#### 1) Docker Compose (پیشنهادی برای VPS)

```bash
git clone https://github.com/ArmanAZ44/AZpanel.git
cd AZpanel
cp .env.example .env
# در فایل .env مقادیر PANEL_PASSWORD، DOMAIN و PORT=443 را تنظیم کنید
docker compose up -d --build
```

#### 2) اجرای مستقیم با Node.js (≥ 18)

```bash
git clone https://github.com/ArmanAZ44/AZpanel.git
cd AZpanel
npm ci --omit=dev
PORT=8080 PANEL_PASSWORD="YourStrongPassword" npm start
```

> باینری‌های `sing-box` و `Xray-core` در اولین اجرا به‌صورت خودکار (همراه با راستی‌آزمایی SHA-256 برای Xray) دانلود می‌شوند.

<a id="fa-railway"></a>

#### 3) استقرار در Railway

1. مخزن را در Railway ایمپورت کنید (فایل [railway.json](./railway.json) و [Dockerfile](./Dockerfile) به‌صورت خودکار شناسایی می‌شوند).
2. یک **Volume** به مسیر `/data` متصل کنید تا کاربران، رمز پنل و کلیدها بین ری‌دیپلوی‌ها حفظ شوند.
3. از بخش Networking دامنه بسازید و به آدرس `https://<your-domain>/az` بروید.

<a id="fa-replit"></a>

#### 4) استقرار در Replit

1. مخزن را از GitHub در Replit ایمپورت کنید و گزینه **Publish** را بزنید.
2. برای ثابت ماندن کلیدها بین Publishها، متغیرهای `UUID`، `PANEL_PASSWORD` و `SUB_TOKEN` را در Secrets اضافه کنید.

<a id="fa-env"></a>

### ⚙️ متغیرهای محیطی پرکاربرد

> فهرست کامل و توضیح‌داده‌شده در فایل [.env.example](./.env.example) قرار دارد.

| متغیر | پیش‌فرض | توضیح |
| :--- | :--- | :--- |
| `PORT` | `8080` | پورت عمومی مالتی‌پلکسر (برای VPS توصیه: `443`). |
| `PANEL_PATH` | `az` | مسیر وب‌پنل (مثال: `/az`). |
| `PANEL_PASSWORD` | — | رمز مدیر (حداقل ۸ کاراکتر). اگر خالی باشد در اولین ورود ساخته می‌شود. |
| `BK_DATA_DIR` | `/data` | مسیر ذخیره پایدار `state.json`، `users.json`، `settings.json` و باینری‌ها. |
| `DOMAIN` / `FORCE_HOST` | خودکار | دامنه یا IP عمومی برای لینک‌های خروجی. |
| `REALITY_TARGETS` | 4 مقصد تأییدشده | فهرست دامنه‌های SNI برای Reality (جداشده با کاما، حداکثر ۶ مورد). |
| `TRUST_PROXY` | `false` | فقط پشت پراکسی معتبر (Nginx/Caddy/Cloudflare) روی `true` قرار دهید. |
| `EXPORT_PLAINTEXT` | `false` | پیش‌فرض فقط کانفیگ‌های رمزنگاری‌شده صادر می‌شوند. |
| `SINGBOX_VERSION` | `1.14.4` | نسخه `sing-box` برای دانلود خودکار. |
| `TRAFFIC_LIMIT_GB` | — | سقف هشدار مصرف ماهانه (GiB). |

<a id="fa-security"></a>

### 🔐 امنیت و بهینه‌سازی

- هش رمز مدیر با **scrypt** و امضای نشست با **HMAC-SHA256** (`HttpOnly` + `SameSite=Lax` + مقایسه `timingSafeEqual`).
- محافظت CSRF با هدر `X-BK-Req: 1` روی تمام APIهای تغییردهنده وضعیت.
- محدودسازی نرخ تلاش‌های ناموفق ورود بدون امکان دور زدن با جعل `X-Forwarded-For` در حالت Self-hosted.
- عدم افشای `subToken`، `ownerToken` و اطلاعات سیستم در `/health?token=...`.
- محافظت SSRF روی ابزار تست SNI (`bkProbeSniTarget`) و خنثی‌سازی CSV Formula Injection.
- محافظت از حساب مالک در برابر حذف، چرخش رمز و غیرفعال‌سازی تصادفی.

<a id="fa-structure"></a>

### 📁 ساختار پروژه

```text
AZpanel/
├── index.js                  # هسته مالتی‌پلکسر، موتورها، API و دارایی‌های تعبیه‌شده (همگام‌سازی‌شده)
├── assets/
│   ├── banner.svg            # بنر برداری مخزن
│   ├── panel-index.html      # ساختار HTML پنل مدیریت
│   ├── panel-app.css         # استایل سیستم طراحی AZ Panel
│   ├── panel-app.js          # منطق فرانت‌اند پنل (QR آفلاین، کاربران، پروتکل‌ها، برندینگ)
│   ├── app-enhancements.css  # لایه پولیش و عملیات گروهی کاربران
│   └── app-enhancements.js   # نوار بینش کاربران و پروفایل‌های آماده ضد DPI
├── scripts/
│   └── sync-assets.js        # همگام‌سازی خودکار assets/ به داخل index.js
├── test/
│   └── smoke.test.js         # تست‌های خودکار واحد و امنیت (Node built-in test runner)
├── Dockerfile                # ایمیج سبک Alpine همراه با Volume /data
├── compose.yaml              # استقرار سریع با Docker Compose
├── railway.json              # پیکربندی استقرار در Railway
└── .env.example              # الگوی کامل متغیرهای محیطی
```

<a id="fa-faq"></a>

### ❓ پرسش‌های متداول

<details>
<summary><b>تفاوت <code>index.js</code> و پوشه <code>assets/</code> چیست؟</b></summary>
<br>
<code>assets/</code> سورس قابل ویرایش رابط کاربری است و اسکریپت <code>npm run sync-assets</code> آن را داخل <code>index.js</code> تعبیه می‌کند تا چه کل مخزن و چه اجرای تک‌فایل همیشه جدیدترین نسخه UI را سرو کنند.
</details>

<details>
<summary><b>چرا Trojan-gRPC-TLS هم‌زمان با VLESS-gRPC-TLS فعال نمی‌شود؟</b></summary>
<br>
هر دو از ALPN <code>h2</code> روی یک پورت مشترک استفاده می‌کنند؛ بنابراین پنل به‌صورت هوشمند یکی را برای جلوگیری از لینک غیرقابل اتصال فعال نگه می‌دارد.
</details>

<details>
<summary><b>چطور رمز پنل را ریست کنم؟</b></summary>
<br>
متغیر <code>RESET_PANEL_PASSWORD=true</code> را موقتاً ست کنید، سرویس را ری‌استارت بزنید، رمز جدید بسازید و سپس متغیر را حذف کنید.
</details>

<details>
<summary><b>معنی خطاهای <code>EOF</code> در <code>sing-box</code> و <code>http: Server closed</code> در <code>xray</code> چیست؟</b></summary>
<br>
این دو خط نشان‌دهنده کرش یا مشکل سرور نیستند:
<ul>
<li><code>xray ... splithttp: failed to serve HTTP for XHTTP &gt; http: Server closed</code> هنگام توقف یا ری‌لود تمیز Xray (دریافت <code>SIGTERM</code>) ثبت می‌شود. در نسخه <b>۲.۲.۰</b>، ری‌لودهای غیرضروری هنگام بی‌تغییربودن کانفیگ حذف شدند.</li>
<li><code>sing-box ... inbound/vless[vless-reality-in*]: process connection from 127.0.0.1:*: EOF</code> معمولاً از بسته‌شدن زودهنگام اتصال/پروب محلی روی مالتی‌پلکسر است. از نسخه <b>۲.۲.۰</b> این خطوط عادی در شمارنده خطا و کارت «آخرین خطاها» فیلتر می‌شوند (اما در فیلتر «همه» لاگ همچنان قابل مشاهده‌اند) و پروب استارتاپ Reality دیگر اتصال خام جعلی باز نمی‌کند.</li>
</ul>
</details>

<details>
<summary><b>بعد از اجرا، sing-box با خطای <code>bind: address already in use</code> مدام ری‌استارت می‌شود؟</b></summary>
<br>
این باگ در نسخه <b>۲.۰.۱</b> برطرف شد؛ پیش‌تر تخصیص پورت‌های داخلی می‌توانست یک پورت را به دو Inbound بدهد (مثلاً <code>vless-reality-in</code> و <code>vless-grpc-in</code> روی یک پورت). کافی است پروژه را به آخرین نسخه به‌روزرسانی کنید (<code>git pull</code> یا آپدیت ایمیج) و دوباره اجرا کنید.
</details>

<a id="fa-license"></a>

### 📜 مجوز و ارتباط

منتشرشده تحت مجوز [MIT](./LICENSE) — ساخته شده توسط [Arman Az](https://github.com/ArmanAZ44) · کانال تلگرام: [@ArmanAZPC](https://t.me/ArmanAZPC) · [مرام‌نامه رفتار](./CODE_OF_CONDUCT.md)

---

<a id="english"></a>

## 🇬🇧 English

### Overview

**AZ Panel** is a self-contained, single-port multi-protocol proxy multiplexer and web management panel built on **Node.js**, **`sing-box` 1.14**, and **`Xray-core` 26**. It routes **Reality Mesh (×4 SNI)**, **VLESS-XHTTP-TLS**, **WebSocket-TLS**, **gRPC-TLS**, and the full admin/subscriber web UI through a single public port — with zero external database required.

### Highlights

- **Single-port TCP/TLS/H2 multiplexer** with packet-reassembled ClientHello SNI & ALPN parsing.
- **Reality Mesh (×4 default SNI targets)** — `www.microsoft.com`, `www.samsung.com`, `www.apple.com`, and `dl.google.com` (all live-verified end-to-end against `sing-box` 1.14.4).
- **Per-user revocable protocols only** — instant socket termination and engine reload when quota expires, deadline passes, or an account is disabled.
- **Flag-based subscription naming** — subscription titles use the server country flag + brand + user tag + remaining volume + remaining days with clean emojis (e.g. `🇺🇸 AZ Ali | 📦 32.5 GB left | ⏳ 21d`), and node names stay free of protocol names (`… | 01`). Override detection with `SERVER_FLAG` / `SERVER_COUNTRY` if needed.
- **Persian-first RTL Admin Panel & Subscriber Portal** (`/u/:token`) with circular usage/expiry gauges, Jalali calendar picker, bulk user actions, 8 themes, offline SVG QR generation, and one-click app imports.
- **Live Zero-Restart Configuration** — toggle protocols, tune TLS fragmentation, DNS, routing, clean CDN hosts, custom nodes, branding, and custom transport paths live.
- **Real End-to-End Self-Test** — launches `sing-box` / `Xray` as actual clients against your public port and reports real HTTP 204 latency per config.
- **Smart Export Formats** — Base64, Clash Meta (Mihomo), Sing-box JSON, and Xray JSON (with real TLS Fragment `dialerProxy`) with `ETag/304` caching.
- **Auto-Verified Engine Bootstrapping** — downloads `sing-box` and `Xray-core` automatically (with SHA-256 verification for Xray and binary integrity checks).

### Quick Start

```bash
# Docker Compose (recommended)
git clone https://github.com/ArmanAZ44/AZpanel.git
cd AZpanel
cp .env.example .env
docker compose up -d --build
```

```bash
# Node.js (>= 18)
npm ci --omit=dev
PORT=8080 PANEL_PASSWORD="YourStrongPassword" npm start
```

Open `http://localhost:8080/az` (or `https://your.domain.com/az`).

### Troubleshooting

- **`xray ... splithttp: failed to serve HTTP for XHTTP > http: Server closed`** — expected graceful shutdown log emitted by Xray-core on `SIGTERM` during reloads (not a crash). **v2.2.0** skips restarting Xray/sing-box whenever the generated config is unchanged and filters this benign message out of error counters.
- **`sing-box ... inbound/vless[vless-reality-in*]: process connection from 127.0.0.1:*: EOF`** — benign aborted or unauthenticated local mux/probe connection. **v2.2.0** stops opening raw TCP probes against Reality inbounds on boot and filters benign `127.0.0.1` Reality `EOF` / `processed invalid connection` lines from error summaries while keeping raw entries visible under the **All** log filter.
- **`sing-box ... bind: address already in use` restart loop** — fixed in **v2.0.1** (two internal inbounds could receive the same loopback port). Update to the latest release and restart; no manual config change is needed.

### Development & Testing

```bash
npm run check           # Syntax-check server, client, and build scripts
npm run sync-assets     # Bundle ./assets/* into EMBEDDED_ASSETS inside index.js
npm run verify-assets   # Verify EMBEDDED_ASSETS matches ./assets/*
npm test                # Run built-in node:test unit & security test suite
```

### API Summary

| Endpoint | Auth | Purpose |
| :--- | :---: | :--- |
| `GET/POST /:panelPath/login` | Public | First-time setup & scrypt password sign-in |
| `GET /health` | Session / Token | Panel overview & node list (secrets stripped for `?token=`) |
| `GET/POST /:panelPath/api/users/*` | Session | Create, update, reset, rotate, kick, delete, CSV/JSON export |
| `GET/POST /:panelPath/api/settings/*` | Session | Live branding, protocol toggles, TLS/XHTTP/tuning, reset |
| `POST /:panelPath/api/health/test` | Session | Real end-to-end client probe across exported configs |
| `POST /:panelPath/api/protocols/probe-sni` | Session | TLS 1.3 + ALPN `h2` SNI probe (SSRF-guarded) |
| `GET /sub/:token[/(clash\|sb\|xray\|qr\|info)]` | User Token | Per-user subscriptions, offline SVG QR, live stats |
| `GET /u/:token` | User Token | Dedicated subscriber portal dashboard |

### License & Links

Released under the [MIT License](./LICENSE). Maintained by **Arman Az** ([@ArmanAZ44](https://github.com/ArmanAZ44)) · Telegram: [@ArmanAZPC](https://t.me/ArmanAZPC) · [Code of Conduct](./CODE_OF_CONDUCT.md)
