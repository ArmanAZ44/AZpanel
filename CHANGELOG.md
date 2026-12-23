# Changelog

All notable changes to **AZ Panel** are documented in this file.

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
