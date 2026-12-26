# Changelog

All notable changes to **AZ Panel** are documented in this file.

## [3.1.1] — 2026-12-26

### Changed — Xray-core Source
- Switched `Xray-core` download and update source to [`patterniha/Xray-core`](https://github.com/patterniha/Xray-core) in both `BkCoreUpdater` and first-boot `BinaryManager.ensureXray()` (retaining SHA-256 verification via GitHub digest / `.dgst`).
- Persisted `repo` alongside cached core releases in `core-updates.json` and automatically invalidated stale cached `Xray-core` entries from previous repositories so upgraded panels check `patterniha/Xray-core` right away without waiting 24 hours.
- Updated `test/core-updates.test.js` with coverage for the new repository and stale-cache invalidation.

## [3.1.0] — 2026-12-24

### Features — Safe Self-Updater & Core Updater
- **Panel self-updater (`BkPanelUpdater`)** — checks GitHub Releases automatically in the background (90s after boot, then every 6h) for new stable versions, displays a mint indicator dot in the header, and lets admins download and install updates in one click with strict HTTPS host allowlisting, official **SHA-256** verification, `tar` path-traversal rejection, `node --check` validation, automatic backup of app files only (never touching `/data`, `users.json`, `settings.json`, `state.json`, `traffic.json`, `auth.json`, `cert/`, or `bin/`), automatic rollback on failure, graceful restart, and post-boot health confirmation.
- **Opt-in auto-update toggle** — «بروزرسانی خودکار پنل» persisted in `panel-update-state.json` (and optional `PANEL_UPDATE_REPO` env override).
- **Safe core updater (`BkCoreUpdater`)** — checks and updates `sing-box`, `Xray-core`, and `cloudflared` from official GitHub Releases with SHA-256 verification, config validation (`sing-box check` / `xray run -test`), binary backup, automatic rollback on restart failure, and shared update mutex preventing concurrent panel/core installs.
- **Unified Updates modal UI** — new «بروزرسانی» button in the top bar matching the black/mint/violet RTL design system, showing installed/latest versions, progress state, release notes links, auto-update toggle, and success/failure messages.
- **Automated release packaging (`.github/workflows/release.yml`)** — every `v*.*.*` tag now runs verification tests and publishes `az-panel-v*.tar.gz` + `az-panel-v*.tar.gz.sha256` assets so deployed panels can verify and self-update seamlessly.
- **Tests** — added `test/core-updates.test.js` (integrated into `npm test`) covering HTTPS allowlist, SHA-256 mismatch, missing checksum, incompatible config, rollback, `cloudflared` tags without `v`, rate-limit/offline errors, `autoUpdate` persistence, and `tar` path-traversal rejection.

## [3.0.0] — 2026-12-24

### Redesign & Visual System
- **Complete dark-only black, mint & violet redesign** — unified `:root` CSS tokens (`#08080A` base, `#111114` / `#18181D` flat surfaces with 1px `#26262D` borders, `#3DF5A7` mint primary accent with black ink, `#8B7CFF` violet secondary accent, `#FF5C72` danger only). Removed the light theme, its toggle, unused CSS, navy backgrounds, cyan-to-blue gradients, and decorative glows.
- **Self-hosted typography (zero external CDNs)** — bundled `Vazirmatn` (variable Persian) and `Inter` (Latin/numerals) WOFF2 fonts under `assets/fonts/`, served via a strict regex-validated route (`/az-assets/fonts/:file`). Fixed `letter-spacing` on Persian badges, enforced tabular numerals, isolated LTR strings with `<bdi dir="ltr">`, and replaced broken `∞` glyphs with crisp `Inter` symbols.
- **Full-width RTL app shell** — fixed the wide-screen empty gap by removing `--shell-max: 1460px` so header, content, and footer fill the remaining viewport width cleanly across 390, 768, 1366, 1920, and 2560px. Collapsible 260px → 72px icon rail with non-truncated tagline and `< 900px` drawer.
- **Full-width Users table, modal & drawer** — replaced the multi-column card grid with full-width 72px sortable rows (sticky header, mobile stacked layout below 900px), compact KPI summary row, grouped export/backup dropdown menu, bulk action bar, viewport-aware `position: fixed` row action menus (flip upward cleanly on bottom rows), quick renew (`+۳۰ روز`, `+۱۰ GB`, `+۵۰ GB`), confirmation dialogs before delete/block/reset/rotate, create/edit modal with sticky header/footer, single scroll body, focus trap, inline validation, and unsaved-changes guard, plus a user details drawer.
- **Sidebar Settings accordion & dedicated sub-routes** — moved Settings tabs (`برند و متن`, `نام‌گذاری`, `چیدمان`, `بخش‌ها`, `امنیت و بکاپ`) into an animated collapsible sidebar group with persisted state, collapsed flyout menu, sticky unsaved-changes save bar, and confirmation on reset. Removed the in-page settings tab bar and preview iframe.
- **Rebuilt mobile-first Subscription page (`/u/:token`)** — dark-only centered 1000px layout following a clear 9-step order (header, announcement, horizontal quota/expiry bars or compact unlimited `∞` card, OS auto-detect + override & app picker with primary «افزودن به برنامه», full-width 3-step horizontal guide on desktop, tap-to-enlarge QR, collapsible other formats & individual configs, collapsible FAQ, and footer with support/channel/refresh/offline banner). Full-width renewal card when expired/exhausted.
- **Home Needs Attention & Health clarity** — added «نیازمند توجه» panel on Home (expiring soon, >80% usage, exhausted, expired, blocked) with quick `+۳۰ روز` renew, mint/violet 24h traffic chart, explicit tooltip explaining the Health score out of 100, and removed all example placeholders across non-search fields.
- **Refreshed real screenshots & brand assets** — regenerated `banner.svg`, `banner.png`, `social-preview.png`, `showcase.png`, `architecture.png`, and 12 real demo-data screenshots (`assets/screenshots/*`); removed obsolete `home-light.png`, `home-dark.png`, and `branding.png`.

### Notes & Backend Constraints
- No backend APIs, DB schema, traffic accounting, auth, subscription URLs, or client export formats were changed or broken.
- In-app self-update menu and per-user CSV/JSON import endpoint were skipped because no supporting backend endpoints exist.
- User details drawer notes explicitly that per-user daily usage history is not stored in `users.json` (only aggregate upload/download totals exist).

## [2.2.0] — 2026-12-23

### Bug Fixes & Engine Stability
- **Diagnosed & silenced benign reload / probe log noise (`bkIsBenignEngineLog`)** across stdout mirroring, `/api/logs` error counters, `/api/health` engine error cards, and the Health UI log filters:
  - `xray ... splithttp: failed to serve HTTP for XHTTP > http: Server closed` — Xray-core's normal `http.ErrServerClosed` message on `SIGTERM` during graceful reload or shutdown.
  - `sing-box ... inbound/vless[vless-reality-in*]: process connection from 127.0.0.1:*: EOF` / `connection reset by peer` / `REALITY: processed invalid connection` — canceled or unauthenticated local mux probes; real bind, auth, TLS, and runtime errors still surface immediately.
- **Skip-unchanged live reloads** — `SingBoxEngine.reload()` and `XrayEngine.reload()` now compare the newly rendered JSON config against the running config on disk and skip sending `SIGTERM` when nothing changed (eliminating unnecessary XHTTP connection drops and `http: Server closed` log entries). Manual restarts pass `{ force: true }`.
- **Clean Reality inbound readiness check** — `_probeInbounds()` now verifies Reality inbounds from `sing-box`'s own `tcp server started at 127.0.0.1:<port>` startup log line instead of opening raw sockets without a TLS ClientHello (eliminating 4 fake `REALITY: processed invalid connection` errors on every boot/reload).
- **Fixed `sys.loadAvg` mismatch in Health UI** — the panel previously read `sys.load` instead of `sys.loadAvg`, hiding live CPU load averages.
- **Faster recovery from transient GeoIP errors** — failed/fallback server location lookups retry after 1 minute instead of caching `Global` for 30 minutes.

### Visual Craft & GitHub Polish
- **Elevated V2.2 panel UI** — added specular top-edge glass highlights, ambient hero glow, glowing active sidebar rail indicator, subtle pulsing live status dots, tabular numerals across KPIs/counters, protocol-aware hover states, color-coded engine badges (`sing-box` cyan / `xray` violet) in the Health error card, and crisp dual-theme shadows (respecting `prefers-reduced-motion`).
- Added Traffic Usage screenshot (`assets/screenshots/usage.png`), refreshed live screenshots for all views, updated README troubleshooting & version badge, and added tests for benign log filtering and skip-unchanged engine reloads.

## [2.1.1] — 2026-12-23

### Features
- **Emoji-rich subscription naming** — default `Profile-Title` is now `{flag} {brand} {user} | 📦 {remaining} | ⏳ {days}` (e.g. `🇺🇸 AZ Ali | 📦 32.5 GB left | ⏳ 21d`) and node remarks are `{flag} {brand} {user} | 📦 {remaining} | ⏳ {days} | {index}` (e.g. `… | 01`), so remaining volume and remaining days are visible at a glance with clean emojis and separators.
- Existing 2.0.x and 2.1.0 default templates in `settings.json` are migrated automatically to the new emoji-rich defaults.
- **Subscriber portal polish** — the header title and config names now wrap cleanly with proper bidi (`dir="auto"`) instead of truncating long emoji names.

## [2.1.0] — 2026-12-23

### Breaking Changes
- **Removed HTTPUpgrade completely** — VLESS/VMess/Trojan HTTPUpgrade toggles, paths, sing-box inbounds, link generators, routing rules, Clash/sing-box/Xray export paths, traffic buckets, panel controls and environment variables (`ENABLE_HTTPUPGRADE`, `ENABLE_VMESS_HTTPUPGRADE`, `ENABLE_TROJAN_HTTPUPGRADE`) are gone. Custom nodes that use `type=httpupgrade` are rejected, and saved settings with old HTTPUpgrade keys are sanitized on load.

### Features
- **Flag-based subscription naming** — the server's country flag is detected automatically (freeipapi with a Cloudflare trace fallback, persisted in state; override with `SERVER_FLAG` or `SERVER_COUNTRY`) and exposed as the new `{flag}` placeholder.
- **New default naming** — subscription title (`Profile-Title` / portal title) is now `{flag} {brand} {user}` (e.g. `🇩🇪 AZ Ali`) and node remarks default to `{flag} {brand} {user} {index}` (e.g. `🇩🇪 AZ Ali 01`), so protocol names no longer appear in subscriptions or the subscriber portal. Legacy default templates in existing `settings.json` files are migrated automatically.
- **Cleaner subscriber portal** — protocol-family chips and per-config protocol badges were removed from the public subscription page; configs are listed only by their live names.

### Tests
- Added coverage for HTTPUpgrade removal/migration (settings, links, Clash/sing-box output, custom-node parsing) and flag-based subscription/node naming.

## [2.0.1] — 2026-12-23

### Bug Fixes
- **Fixed the sing-box boot crash-loop (`bind: address already in use`)** — `allocatePorts()` bound `:0`, closed the socket and returned the number, so the kernel could hand the same ephemeral port to a later call. In production this put `vless-reality-in` and `vless-grpc-in` both on `:42411`, making sing-box exit with `FATAL ... bind: address already in use` and restart endlessly. Ports are now allocated in a single held-open batch with a shared reservation set (which also reserves the public port), so every loopback port is guaranteed unique.
- Added a defensive duplicate-`listen_port` guard (`bkDropDuplicateInboundPorts`) in `SingBoxEngine.buildJsonConfig()`: if two inbounds ever claim the same port, the later duplicate is skipped with a clear error log instead of taking the whole engine down.
- `_probeInbounds()` no longer logs a flood of misleading `NOT listening` errors while sing-box is down or crash-looping; the engine's own `FATAL` line is the real signal.
- The sing-box crash-restart budget now resets after 60 seconds of stable uptime, so rare crashes months apart never exhaust the 20-restart limit.
- Added unit tests covering unique port allocation, shared exclusion sets, and the duplicate inbound port guard.

## [2.0.0] — 2026-12-23

### Security & Hardening
- Scoped `GET /health` so `subToken`, `ownerToken`, and `system` telemetry are only returned for authenticated admin sessions (never via `?token=<subToken>`).
- Hardened login brute-force rate limiting to ignore spoofed `X-Forwarded-For` headers unless running on a managed edge host or `TRUST_PROXY=true`.
- Added SSRF guards to `bkProbeSniTarget` blocking loopback, RFC1918 private ranges, link-local (`169.254.0.0/16`), and private IPv6 (`fe80:`, `fc`, `fd`) targets.
- Restricted `express.static` asset mounts to image extensions only so raw HTML/JS bundles cannot be fetched directly.
- Neutralized spreadsheet formula injection (`=`, `+`, `-`, `@`, tab, CR) in user CSV exports.
- Protected the owner account from accidental disabling via API and UI (matching existing delete & rotate protections).
- Updated `bkEngineUsers` to honor the owner's active state consistently.

### Bug Fixes
- Replaced `www.bing.com` in the default Reality SNI mesh with `www.apple.com` after live verification showed `www.bing.com` failed `sing-box` Reality handshakes across all uTLS fingerprints (now 4/4 Reality & 12/12 total configs pass live probe).
- Fixed `BkSettings.defaults()` ignoring the `REALITY_TARGETS` environment variable.
- Fixed `BkCalendar.parseIso()` missing Jalali month-length validation (invalid dates like `1405/07/31` and non-leap `1405/12/30` now properly return `null` / HTTP `400`).
- Fixed `BkUsers.update()` turning unlimited accounts into immediately expired accounts when `extendDays: 0` was supplied.
- Fixed `XrayEngine.buildConfig()` emitting an unused deprecated `blackhole` outbound on Xray 26+, and made client `blackhole` emission conditional on active block rules.
- Fixed `XrayEngine.reload()` missing `clearTimeout(this._restartTimer)` and removed unlink-before-rename race.
- Made `SingBoxEngine.reload()` write configuration files atomically via `.tmp` + rename.
- Initialized `bkTlsSig` at startup so the first live TLS / gRPC / path edit immediately refreshes the internal HTTPS terminator.
- Properly returned `xrayMissing: true` and warned in the UI when enabling VLESS-XHTTP without an installed Xray binary.
- Fixed `TcpRouter.refreshInternalHttps()` and `TcpRouter.stop()` to close `h1Server` and `h2Server` cleanly.
- Fixed IPv6 host bracketing (`this.uriHost`) across gRPC, Shadowsocks, ShadowTLS, WireGuard, and TUIC share URI builders.
- Fixed subscriber portal preview QR tabs pointing to `/sub/preview-token/qr` (404) instead of the admin QR endpoint, and replaced `innerHTML` image injection with safe DOM creation.
- Improved bulk user operations in the panel UI to reload state reliably even on partial errors.
- Updated `app-enhancements.js` to derive `API_ROOT` dynamically from the current pathname when `PANEL_PATH` is customized.

### Cleanup & Tooling
- Removed ~1.66 MB of unused legacy images and dead hardcoded `/api/latest-video` endpoint; replaced legacy ASCII banner with **AZ Panel** art (`index.js` reduced from 2.5 MB to ~0.87 MB).
- Added `scripts/sync-assets.js` (`npm run sync-assets` / `npm run verify-assets`) so `assets/` and standalone `EMBEDDED_ASSETS` inside `index.js` never drift out of sync (synced bulk-user UI and health notes into `index.js`).
- Added automated test suite (`test/smoke.test.js`), `Dockerfile`, `compose.yaml`, `railway.json`, `.env.example`, `.gitignore`, and GitHub Actions CI workflow (Node 18/20/22).
