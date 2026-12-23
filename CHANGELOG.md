# Changelog

All notable changes to **AZ Panel** are documented in this file.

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
