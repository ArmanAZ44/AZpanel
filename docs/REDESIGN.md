# AZ Panel — Complete Redesign Blueprint (Phases A, B & C)

## Phase A — Discovery & Audit

### 1. Stack & Structure
- **Runtime:** Node.js ≥ 18 (tested on Node v24.19.0), Express 5.3, Axios 1.7.7. Zero external database (atomic JSON files in `BK_DATA_DIR`, default `/data`).
- **Engines / Cores bundled in `<dataDir>/bin`:**
  1. **`sing-box`** (`SagerNet/sing-box`, official GitHub releases) — Reality Mesh (×4), VLESS-WS-TLS, VMess-WS-TLS, Trojan-WS-TLS, VLESS-gRPC-TLS. Current default config version: `1.14.4`. Config test: `sing-box check -c <path>`.
  2. **`Xray-core`** (`XTLS/Xray-core`, official GitHub releases) — VLESS-XHTTP-TLS (`splithttp`), gRPC `StatsService` metering. Installed latest stable (SHA-256 checked via `.dgst`). Config test: `xray run -test -c <path>`.
  3. **`cloudflared`** (`cloudflare/cloudflared`, optional Argo tunnel agent).
- **Front-end source:** `./assets/panel-index.html`, `./assets/panel-app.css`, `./assets/panel-app.js`, `./assets/app-enhancements.css`, `./assets/app-enhancements.js`, `./assets/fonts/vazirmatn-*.woff2`. Embedded into `index.js` via `npm run sync-assets` (`EMBEDDED_ASSETS`).
- **Browser vs VPN Client decision rule:**
  - Decided strictly by **URL path** (never `User-Agent` or `Accept`):
    - `/sub/:token`, `/raw`, `/base64`, `/compat`, `/clash`, `/sb`, `/xray` → **ALWAYS** return raw client subscription payloads (`text/plain`, `text/yaml`, or `application/json`) with `ETag`/304 and identical `subscription-userinfo`, `profile-title`, `profile-update-interval`, `content-disposition`, `support-url`, `profile-web-page-url` headers.
    - `/u/:token` (and admin `/:panelPath/sub-preview`) → **ALWAYS** return the mobile-first HTML subscriber portal.
  - Verified byte-for-byte identical against `main` (status `200`, identical ETag and body across `v2rayNG`, `HiddifyNext`, `Mozilla Accept: text/html`, `clash-verge`, `/clash`, `/sb`, `/xray`).

### 2. Verified Known Bugs (all 5 confirmed in code)
| # | Symptom | Root Cause (exact location) | Fix |
| - | ------- | --------------------------- | --- |
| 1 | Persian captions for RAM, CPU, runtime show disconnected letters | `panel-app.css` `.az-sys-card small { font-family: var(--mono); }` + `panel-app.js` wrapping Persian words (`آپ‌تایم`, `مگابایت`) inside `<small dir="ltr">` | Apply `Vazirmatn` + `dir="rtl"` to all Persian copy; isolate ONLY Latin numbers/units in `<span dir="ltr" class="mono">`. Zero `letter-spacing` on Persian. |
| 2 | Xray version shows `v?` | `panel-app.js` rendered `eng.xray ? ('v' + (eng.xrayVersion || '?')) : 'غیرفعال'`, and `startGate`'s `getVersions()` returned `''` when Xray wasn't queried | Probe installed binary via `bkReadBinaryVersion()` when version cache is empty; UI displays `نامشخص` (never `v?`). |
| 3 | Sidebar shows `0` configs while Health reports `9` | `renderNodes()` threw `ReferenceError: html is not defined` before `setNodes(activeNodes.length)` executed | Declare `let html = '';` and sync connection count directly from `/health` on boot. |
| 4 | Sidebar subtitle, search placeholder, location truncated | Fixed narrow containers + `text-overflow: ellipsis` + overly verbose copy | Concise Persian copy (`پنل مدیریت`, `جستجو...`), fluid wrapping location badge, zero ellipsis truncation on essential text. |
| 5 | Health shows score `100` although no config test has run | `computeScore()` initialized score at `100` and never distinguished untested state from passing tests | Return `status: 'untested'` and score `—` when `lastProbe.results` has zero tested configs; prompt `«هنوز تستی انجام نشده است. با «تست همه» شروع کنید.»`. |

### 3. Severity-Ranked UX Audit
1. **Critical:** Flat dark/grey uniform box grid — every box carries equal visual weight; users cannot tell at a glance what requires action vs healthy status.
2. **Critical:** Misleading Health `100` score with zero tests run and `v?` version string erode operator trust.
3. **Critical:** Disconnected Persian shaping in system metrics breaks readability for Persian-first operators.
4. **High:** Fragmented navigation (8 sidebar items duplicating concepts across `لینک‌های اشتراک`, `کانفیگ‌ها`, `پروتکل‌ها و قدرت`, plus redundant dashboard Quick Access grid).
5. **High:** Users list mixes raw management buttons on every card instead of progressive disclosure into a detail sheet and crisp create→share success flow.
6. **High:** Light theme wasn't default and lacked vibrant friendly personality.
7. **Medium:** Technical config options (Reality targets, Fragment, Clean IP, DNS, paths) compete equally with common protocol switches.
8. **Medium:** No built-in safe updater/rollback mechanism for `sing-box`, `Xray-core`, and `cloudflared`.

---

## Phase B — Information Architecture, Mapping & Glossary

### 1. New Navigation (6 clean items)
- **Desktop:** Slim right-side sidebar (`248px`, collapsible to `72px` icons with hover/focus tooltips).
- **Mobile:** Bottom bar with 4 main items (`خانه`, `کاربران`, `اتصال‌ها`, `سلامت`) + `«بیشتر»` (drawer: `ترافیک`, `تنظیمات`, `جستجو`, `خروج`).
- **Global:** Command palette (`Ctrl+K`) searching pages, actions, **and users** live.
- **Backward compatibility:** Old hashes `#/nodes`, `#/protocols`, `#/subs`, `#/usage`, `#/branding` redirect seamlessly to their new homes/tabs.

### 2. Feature Mapping (Old → New)
| Old Feature / Location | New Location |
| ---------------------- | ------------ |
| Dashboard greeting & server pills (`#/home`) | `خانه` — Bright gradient hero + 1-line plain-Persian health summary + compact server strip |
| Dashboard Quick Access grid | Removed (navigation + `Ctrl+K` command palette) |
| Expiring/depleted alerts | `خانه` — `نیاز به توجه` (plus failing tests & pending core updates!) |
| Today's traffic / 24h chart | `خانه` — Main visual with gradient fill, axes, units, tooltip & range selector (`۲۴ ساعت / امروز / ماه`) |
| Users list, search, filters, sort, bulk, import/export (`#/users`) | `کاربران` — Calm list + user detail side sheet + short create flow with instant share/QR success screen |
| Individual user actions (edit, renew, kick, reset, rotate, delete, QR, links) | `کاربران` — Inside User Detail Side Sheet (and quick Copy Link on row) |
| Active configs / QR / single test / rename / detail (`#/nodes`) | `اتصال‌ها ← کانفیگ‌ها` (grouped by protocol) |
| Protocol toggles & presets (`#/protocols`) | `اتصال‌ها ← پروتکل‌ها` (plain-Persian explanations) |
| Reality Mesh, TLS/Clean IP, XHTTP/Fragment, Routing/DNS, Paths, Custom nodes | `اتصال‌ها ← پیشرفته` (sticky unsaved-changes bar + disconnect warning) |
| Owner subscription links (Base64/Clash/SB/Xray/QR) (`#/subs`) | `اتصال‌ها ← لینک‌های اشتراک` |
| Traffic analytics, monthly limit, protocol table (`#/usage`) | `ترافیک` — Range, total, colorful trend chart, protocol table & top consumers |
| Health score, server stats, live config test, logs (`#/health`) | `سلامت` — Honest state (`سالم / نیاز به توجه / تست‌نشده`), balanced stats grid, tests, logs w/ search/pause/copy/download & privacy warning |
| Branding, sub page live preview, panel theme, security/backup (`#/branding`) | `تنظیمات ← ظاهر و برند / صفحه اشتراک / امنیت و بکاپ` |
| *(New)* Core updater (`sing-box`, `Xray-core`, `cloudflared`) | `تنظیمات ← هسته‌ها` (+ pending alerts in `خانه ← نیاز به توجه`) |
| Login / first-time setup (`/az/login`) | Redesigned calm light-default login/setup with show/hide password |
| Public subscriber portal (`/u/:token`) | Mobile-first bright gradient hero + 3-step connect + collapsed advanced + FAQ |

### 3. Persian Glossary (one name per concept)
- Subscription link → **لینک اشتراک**
- Config / Node → **کانفیگ**
- Connection / Protocol group → **اتصال‌ها**
- Core / Engine binary → **هسته**
- Quota / Traffic limit → **حجم اشتراک**
- Remaining data → **حجم باقی‌مانده**
- Expiry date → **تاریخ انقضا**
- Renew / Extend → **تمدید**
- Disable / Cut access → **غیرفعال کردن**
- Health test → **تست اتصال**
- Untested → **تست‌نشده**
- Unknown version → **نامشخص**

### 4. Core Updates Design (Section 7.1)
- **Backend store:** `<dataDir>/core-updates.json` (`lastCheckAt`, cached `releases` per core, `history` capped at 40, per-core `autoUpdate: { enabled: false, windowStart: '03:00', windowEnd: '05:00' }`).
- **Sources (HTTPS only, strict host allowlist):** `SagerNet/sing-box`, `XTLS/Xray-core`, `cloudflare/cloudflared` via `api.github.com/repos/<repo>/releases?per_page=15` and official release downloads (`github.com`, `objects.githubusercontent.com`, `release-assets.githubusercontent.com`).
- **Verification:** Mandatory SHA-256 checksum verification (`.dgst`, `sha256sums.txt`, or GitHub release asset `digest: sha256:...`). **If checksum cannot be retrieved or mismatches, install is aborted.**
- **Execution safety:** Zero shell command strings (`spawnSync` array arguments only), strict semver regex, global mutex lock (`409` if busy), atomic temp download → extract → `version` smoke check → **config validation (`sing-box check -c ...` / `xray run -test -c ...`)** → backup current binary to `.bak` → rename new binary into place → restart ONLY that core → health verification → **automatic rollback to `.bak` on any failure** with exact Persian failure reason recorded in history.
- **API (admin session + CSRF `X-BK-Req: 1`):**
  - `GET /:panelPath/api/cores`
  - `POST /:panelPath/api/cores/check`
  - `POST /:panelPath/api/cores/install`
  - `POST /:panelPath/api/cores/settings`

---

## Phase C — Dashboard Variations Comparison
- **Variation A (Selected Winner):** Vivid signature-gradient Hero banner (greeting + 1-line summary + single primary CTA `«کاربر جدید»`) → asymmetric `7/5` row pairing **Today's Traffic chart** (main visual) with **`«نیاز به توجه»`** (actionable alerts incl. core updates) → **4 consistently color-coded metric tiles** (violet users, blue configs, turquoise month traffic, pink alerts) → **compact single-row server status**.
  - *Why chosen:* Strongest 3-second reading flow for Persian RTL, zero visual clutter, balances action items directly beside traffic trend without making boxes look identical.
- **Variation B (Explored):** Top plain header + Bento grid (tall gradient Traffic Hero card beside stacked violet/blue metric cards) → horizontal `«نیاز به توجه»` bar below.
  - *Trade-off:* Visually dramatic, but pushes `«نیاز به توجه»` below the fold on `1440×900` laptops when several alerts appear.
