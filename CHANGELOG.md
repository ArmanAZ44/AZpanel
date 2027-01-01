# Changelog

All notable changes to **AZ Panel** are documented in this file.

## [4.0.9] — 2027-01-01

### Fixed & Added — Automatic Panel SSL Certificate & Settings Renew Control
- **Added `BkCertManager` (pure Node.js RFC 8555 ACME v2 / Let's Encrypt)** — automatically obtains and renews publicly trusted TLS certificates for the panel's domain with zero new npm dependencies (supports `http-01` via Express or temporary port-80 listener, automatic `tls-alpn-01` fallback directly on port 443 via `TcpRouter` when port 80 is occupied/blocked, ECDSA P-256 keys, atomic cert writes, retry backoff, and live hot-reload of internal HTTPS + engines).
- **Certificate & HTTPS card inside Settings → Security (`#/settings/security`)** — shows live certificate status (`Valid` / `Self-Signed` / `Expiring` / `Mismatch` / `Platform-managed`), subject/CN, issuer, remaining days, expiry date, error box, domain/email inputs, auto-renew switch, **«صدور / تمدید خودکار گواهی»** (`POST /api/cert/renew`), **Save settings** (`POST /api/cert/settings`), and **Regenerate Self-Signed** (`POST /api/cert/self-signed`).
- **Automatic trust detection in `LinkGenerator`** — when a valid publicly trusted CA certificate is installed locally, `LinkGenerator` stops marking TLS links `insecure` (`allowInsecure` / self-signed `pcs` pinning are omitted).

### Fixed — App Import Failures with Graphical Subscription Link
- **Dedicated non-HTML Base64 import URL inside graphical portal** — app one-click import links (`Hiddify`, `v2rayNG`, `Streisand`, `v2rayN`), the primary Base64 format row, and QR import codes inside `bkUserPage` now point directly to `/sub/:token/base64` (never HTML, regardless of client headers).
- **Strict browser detection on `/sub/:token`** — shared `bkIsBrowserSubRequest(req)` helper ensures HTTP→HTTPS redirection and HTML portal rendering on `/sub/:token` trigger strictly for interactive web browsers (requiring `Sec-Fetch-Mode: navigate` / `Sec-Fetch-Dest: document` / `Sec-Fetch-User: ?1` or a real browser UA without VPN/HTTP-library signatures), preventing Flutter/Dart/CFNetwork/URLSession or unlisted proxy clients from receiving HTML instead of configs.

## [4.0.8] — 2027-01-01

### HTTPS Panel, Unified Graphical Subscription & Client Traffic Headers
- **HTTPS panel by default** — injected `x-forwarded-proto: https` inside `TcpRouter`'s internal TLS HTTP/1.1 terminator (`h1Server`) so HTTPS visits issue `; Secure` cookies and `https://` links, tracked `config.internalHttpsActive`, updated startup `Web Panel` URL logging to `https://`, added SAN (`subjectAltName`) entries for IP/hostname in self-signed OpenSSL certificates (with fallback), and added safe HTTP→HTTPS redirect middleware for browser panel/portal/sub visits (skipping loopback, health probes, edge proxies, non-HTML VPN client fetches, and explicit `FORCE_HTTPS=false`).
- **Graphical subscription page on `/sub/:token` for browsers** — visiting the base `/sub/:token` URL in a browser now renders the full graphical subscriber portal (`bkUserPage`) instead of raw Base64 (even for expired/blocked users so status banners are visible), while VPN apps continue receiving the config payload on the exact same link.
- **Accurate traffic/quota/expiry display inside VPN apps** — normalized `Subscription-Userinfo` header integers (`total=0; expire=0` for unlimited/no-expiry per standard client spec), exposed `Subscription-Userinfo` and related profile headers in CORS, flushed live `BkEngineStats` counters briefly (`<= 400ms`) before serving subscriptions, and included `Subscription-Userinfo` inside ETag hashes so apps never stick on stale `304 Not Modified` traffic totals.
- **Removed `D`/`d` suffix from config names** — remaining days in `{TIME}` and `{days}` remark/title placeholders now display digits only (e.g. `20` instead of `20D`, `0` instead of `0D`, keeping `∞` for no expiry), updated live branding preview samples in `panel-app.js` and smoke tests accordingly.

### User Management UI Polish
- **Online/Offline badge without numbers** — row connectivity pill now shows strictly **`آنلاین` / `Online`** or **`آفلاین` / `Offline`** (no live connection count digit).
- **Removed avatars** — dropped `.azu-avatar` from user table rows and the User Details drawer for cleaner density and alignment.
- **Thicker quota progress bar** — bumped `.az-progress` height to `9px` globally and `11px` inside User Management rows with crisp rounded pill styling.
- **Uniform, neat capsule rows** — converted desktop `.azu-row` rows into evenly spaced rounded capsule cards with consistent `76px` height, `vertical-align: middle`, non-wrapping `.azu-id-top` badges, aligned `.azu-exp-stack` expiry cells, and uniform baseline-free vertical alignment so text no longer jumps up or down across rows.

## [4.0.7] — 2027-01-01

### Bug Fixes — Accurate Per-User Traffic Metering
- **Added zero-dependency gRPC StatsService collector (`BkEngineStats`)** — polls both `sing-box` (`experimental.v2ray_api`, `/v2ray.core.app.stats.command.StatsService/QueryStats`) and `Xray-core` (`StatsService`, `/xray.app.stats.command.StatsService/QueryStats`) over built-in Node.js HTTP/2 using a minimal protobuf/gRPC framing codec (zero new npm packages). Per-user traffic is now counted accurately across **all** protocols including `REALITY`, `VLESS-gRPC-TLS`, and `Trojan-gRPC-TLS` (which previously bypassed Node socket metering).
- **Graceful fallback & double-counting guards** — automatically strips `v2ray_api` / Xray `api` if an older core binary lacks stats support, guards Node socket/XHTTP metering with `!BkEngineStats.isActive(...)`, flushes counters before reloads/restarts/resets/shutdowns (avoiding `sing-box` reload counter loss), exposes live collector status badge in Traffic & Usage (`statsEngine`), decodes URL-encoded `?uid=` (`%3F`/`%3D`/`%26`), and normalizes `Trojan-gRPC-TLS` / `VLESS-gRPC-TLS` / `REALITY-Decoy` protocol buckets.

### Bug Fixes — User Management & Dropdown Positioning
- **Fixed 3-dot submenu vertical offset bug** — `.az-card`'s `backdrop-filter: blur(8px)` established a containing block for `position: fixed` descendants, shifting row menus several centimeters downward. Open menus now portal directly to `document.body` via `azOpenMenu()` with RTL/LTR flipping, viewport clamping, and capture-phase scroll dismissal.
- **Fixed User Management bugs** — normalized Persian/Arabic digits (`۰-۹`, `٠-٩`, `٫`, `,`) in quota inputs (both UI and API) and expiry inputs, added Enter-to-submit inside `#userModal`, confirmed before `+GB` caps an unlimited user, warned when enabling a user who remains `expired` or `overQuota`, synced `selected` bulk IDs with visible rows, expanded search to match `uuid`/`uid`/`token`, prevented auto-refresh from wiping open menus, closed stale drawers for deleted users, reset `BkJalaliPicker` selects on clear, and reflected `online` users accurately from recent traffic deltas.

### Design & Motion
- **Default appearance set to `Maia` with large corners** — bumped default theme storage key to `az.pg.theme.v42` with `style: 'maia'`, `surface: 'elevated'`, `density: 'spacious'`, and `--radius: 0.75rem` across HTML/CSS/JS and backend branding defaults.
- **Smoother panel & feature animations** — upgraded spring/deceleration easing tokens, added smooth enter/exit transitions for views, tabs, sidebar drawer/scrim, modals, user drawer (RTL/LTR aware), command palette, portaled menus, toasts, cards, switches, and progress bars, honoring `prefers-reduced-motion`.

### Features — Protocols & Config Power (3x-ui Inspired)
- **Expanded Reality, XHTTP/XMux, Noise, Server Tuning & Custom Routing** — added `maxTimeDiff` for Reality, extended SNI presets + one-click «انتخاب فقط SNIهای سالم» after TLS probe, UDP noise options (`noiseType`, `noisePacket`, `noiseDelay`, `noiseApplyTo`), full XHTTP/XMux knobs (`xPaddingHeader`, `scMaxBufferedPosts`, `maxConnections`, `cMaxReuseTimes`, `hMaxRequestTimes`, `hMaxReusableSecs`, `hKeepAlivePeriod`, `noSSEHeader`), server `connIdle`, `bufferSize`, `domainStrategy`, `sniffRouteOnly`, custom `Direct`/`Block` domains and `Block` IP/CIDRs across server & client exports, random path generator, JSON export/import of protocol settings, and two new quick presets (**ایران / حداکثر عبور** & **سرعت بالا**).
- **Live Config Inspector modal** — added `GET /api/protocols/preview` (admin session protected, private keys redacted) and `#protoPreviewModal` to inspect generated `sing-box` server, `Xray` server, `Xray` client, `sing-box` client, and `Clash Meta` YAML configs with one-click copy.

## [4.0.6] — 2026-12-27

### Bug Fixes — Dynamic Host / IP for Configs & Subscriptions
- **Stopped expired saved domain from sticking** — `getRequestHost()` previously excluded all IP addresses (`!isIpLiteral(reqHost)`) and let a previously saved `state.publicHost` override the domain or IP used to access the panel. Visiting the panel via a public IPv4/IPv6 or a new domain now immediately builds configs and subscription links with that host, updates `state.publicHost` on authenticated admin visits (without letting unauthenticated requests overwrite it), and refreshes cached links in `state.json` (while continuing to honor explicit `DOMAIN` / `FORCE_HOST` / `subBaseUrl` overrides).
- **Fixed `bkOrigin()` for `FORCE_HOST` and IPv6 ports** — `bkOrigin()` now uses the request's usable public host/IP (not overridden by a CDN `FORCE_HOST` IP), properly parses explicit ports on IPv6 `Host` headers (`[2001:db8::1]:8080`), and `/health` no longer leaks a stale `config.domain` when accessed by IP.

### Bug Fixes — Complete English (`EN`) Localization
- **Fixed untranslated durations & Health/Logs strings** — added `translateDuration()` in `window.__azI18n` so `Uptime` (`1 ساعت`, `2 روز و 3 س`, `15 دقیقه`, `42 ثانیه`) translates everywhere immediately; changed `#azhRefresh` from `بروزرسانی` (collided with `Updates`) to `تازه‌سازی` (`Refresh`); localized `renderFoot()` timestamps (`en-US` vs `fa-IR`), `renderSystem()` live re-rendering, backend health warnings/advisories, `lockedProtocols` reasons, and Updates modal backend status/error messages.
- **Full EN parity across drawers, Command Palette, theme labels, and dynamic attributes** — localized User Details Drawer expiry & welcome copy message, Command Palette items and search hints, `bkFlashCopied`, theme customizer live labels (`pgThemeCurrentLbl` / `pgPreviewMeta`), Subscriber Portal format QR modal titles, removed the duplicate `DICT` key, added missing dictionary entries, and enabled `MutationObserver` attribute translation for `placeholder`, `title`, and `aria-label` (guarded with `takeRecords()` to prevent recursion).

### Added — Health Panel Reset & Factory Defaults
- **Reset & Factory Defaults inside Health & Logs (`#/settings/health`)** — added the `#azhResetCard` danger-zone card with a backup shortcut, one-click settings reset (branding, appearance, protocols, and saved host while keeping users and password), and a full `#factoryResetModal` offering selective toggles for traffic counters, engine logs, non-owner users (`BkUsers.factoryReset()`), Reality key regeneration, clearing the panel password (with `PANEL_PASSWORD` env awareness), and optional auto-restart — backed by the new auth/CSRF/updater-mutex protected `POST /api/panel/factory-reset` endpoint requiring explicit `RESET` confirmation.

### Design — Icon System Upgrade
- **Cohesive Lucide-style icons across the entire panel** — upgraded primary sidebar, top bar (`sun`/`moon`, restart, updates, search, burger), Home hero actions, stat cards, engine strip, Quick Access cards (replacing raw arrows with RTL/LTR-mirroring chevrons), Health & Logs section badges/buttons/facts/system cards/warnings, Security/Protocols/Users action buttons, and Command Palette (replacing generic icons with distinct per-page/per-action icons).
- **Added Settings submenu icons & fixed Traffic warning dot** — added crisp `15px` icons to all 7 Settings submenu links and fixed `.bku-nav-dot` being appended inside the sidebar icon container instead of next to `.az-nav-text`.

## [4.0.5] — 2026-12-27

### Removed — Cloudflare Argo Tunnel
- **Completely removed Cloudflare Argo / `cloudflared` support** across backend, UI, updater, logs, health checks, settings, docs, and tests (`ArgoTunnel`, `BinaryManager.ensureCloudflared()`, `LinkGenerator.generateArgo()`, `/api/argo*` routes, `ENABLE_ARGO`/`ARGO_*` env vars, `cloudflared` core updater spec, Protocols **Cloudflare Argo** tab, Home status chip/row, `cloudflared.log` selector, and Argo CSS/i18n entries). `sing-box` and `Xray-core` remain active and unchanged.

### Added — Top-Bar Panel Restart Button
- **Quick Restart button next to theme toggle** — added `#azRestartPanelBtn` in the top header directly beside the sun/moon icon (`#azThemeBtn`), paired with the new admin + CSRF-protected `POST /api/panel/restart` endpoint (blocks restart with HTTP `409` while an update is running, triggers graceful shutdown after flushing the HTTP response, and polls `/api/system` until the restarted panel comes back online).

## [4.0.4] — 2026-12-27

### Design & Typography
- **Architectural lattice background pattern** — added a theme-adaptive, zero-request geometric diamond-dot lattice pattern with soft mint/violet corner depth behind the main panel shell, login screen, subscription portal, and subscription 404 page (automatically harmonizes with Dark/Light modes and all 15 accents). Added subtle backdrop translucency to sidebar and cards while preserving WCAG contrast.
- **Self-hosted Plus Jakarta Sans English font** — replaced static `Inter` font files (72 KB) with the variable `PlusJakartaSans-Variable.woff2` (27 KB, weights 400–800, zero external CDN) paired cleanly with `Vazirmatn` for mixed text, refined LTR heading tracking, and crisp tabular numerals.

### Localization — Complete Bilingual FA / EN Parity
- **Panel full English engine upgrade** — expanded `window.__azI18n` dictionary to 760+ entries, added regex-based dynamic translation (digits, `%`, byte units, durations, dates, confirm dialogs, toasts, aria-labels, server core descriptions, presets, theme preview meta, and Traffic counters), added a guarded `MutationObserver` for instant live translation of dynamically rendered content, synced `document.title`, and localized the Jalali expiry picker preview/months and protocol preset toolbar (`app-enhancements.js`).
- **Login, Subscription Portal & 404 full English support** — added an `EN/FA` toggle synced with `az.pg.lang.v41` on the login screen (including error alerts), synced the subscription portal language fallback to the panel setting, and completed English translations across the FAQ accordion, header/action tooltips and ARIA labels, inactive-account banner, step numbers, QR modal, config search filter, channel button, and live refresh timestamps.

## [4.0.3] — 2026-12-27

### Bug Fixes — Cloudflare Argo Quick Tunnel HTTP 429
- **Eliminated HTTP 429 retry storm** — when Cloudflare's free `trycloudflare.com` provisioning endpoint returns `quick tunnel provisioning failed with status 429`, `ArgoTunnel` previously treated it like a crash and retried in a tight `2s/4s/6s` loop, extending the server IP's rate-limit ban. It now detects HTTP `429` immediately (both live from stdout/stderr and on process exit), cancels all pending timers, stops auto-retrying, and enforces a 3-minute cooldown (`rateLimited`, `cooldownUntil`, `retryAfterSec`).
- **Fixed overlapping timer double-spawn race** — `ArgoTunnel.start()` previously skipped `stop()` when the prior process had already exited while waiting in `_restartTimer`, allowing switching protocols (`http2 → quic`) to run two concurrent retry loops `0.5s` apart. Added unconditional timer cleanup (`_clearTimers()`) and a generation sequence guard (`_startSeq`).
- **Calmer retry limits & preserved auto-start setting** — capped non-429 Quick Tunnel retries at 3 attempts (`15s/30s/60s` backoff) instead of 10 (`2s` loop), stopped `POST /api/argo/start` from forcing `enabled: true` (auto-start on boot) when starting manually, returned HTTP `429` cleanly during cooldown, and skipped needless `sing-box` reloads while cooling down.
- **Actionable 429 UI & one-click Named Tunnel switch** — added live cooldown countdown (`صبر کنید (mm:ss)`) on the Quick Tunnel Start button, highlighted `status 429` lines in red inside `cloudflared.log`, surfaced clear FA/EN guidance explaining why free `trycloudflare.com` tunnels hit 429 on shared IPs, and added a one-click **«استفاده از تونل نام‌دار»** (`Use Named Tunnel`) shortcut button (switching to Named mode clears the Quick Tunnel cooldown immediately).

## [4.0.2] — 2026-12-27

### Bug Fixes — Core & Panel Updater
- **Zero-quota GitHub fallback for shared IPs** — fixed `BkCoreUpdater` and `BkPanelUpdater` failing with HTTP `403` GitHub API rate limits on shared VPS/cloud egress IPs. Added optional `GITHUB_TOKEN`/`GH_TOKEN` bearer auth (strictly scoped to `api.github.com`) and zero-quota `github.com/<repo>/releases/latest` HTTP `302` redirect fallback with direct `releases/download/<tag>/<asset>` and `.dgst`/`.sha256` sidecar checksum resolution.
- **Prerelease flood protection** — when `/releases?per_page=15` contains only prereleases (such as `sing-box` beta bursts), `BkCoreUpdater` now fetches `/releases/latest` (or falls back to the redirect) so the latest stable version is always surfaced.
- **Fixed async core reload race & `ETXTBSY` rollback bug** — `restartSingleCore()` now waits for the previous PID to exit and the replacement process to stay alive for at least 1.5s (up to 8s) instead of checking `running()` synchronously; rollback now copies to a temp file and atomically renames over the binary to prevent `ETXTBSY` on Linux.
- **One-click install for missing cores** — added `cloudflared` to `getVersions()` and `/api/updates` `cores` list, exposed `canInstall` on missing binaries, and added an **Install (`نصب`)** button inside `#updatesModal` (without triggering a false header update dot when optional `cloudflared` is absent).

### Bug Fixes — Health Status & False Red Errors
- **Hairpin NAT false positive fixed** — moved `publicReach` failure in `bkHealthSnapshot()` from `warnings` to `advisories` so servers without loopback hairpin routing no longer show red Health status or lose score falsely.
- **Guarded disabled Xray inbound probes** — `XrayEngine._probe()` now skips `ss-ws-in` when `ssWs` is disabled and skips `vless-xhttp-in` when `vlessXhttp` is disabled; both `SingBoxEngine._probeInbounds()` and `XrayEngine._probe()` suppress spurious `NOT listening` errors during `_stopping` / `_reloading`.
- **Startup-scoped error log & Clear Log control** — `bkTailErrors()` now ignores stale resolved errors from before the most recent engine startup marker (`tcp server started` / `sing-box started` / `Xray .* started`). Expanded `bkIsBenignEngineLog()` (and matching client filter) with a strict deny-guard preserving real `FATAL`, `bind:`, `permission denied`, `authentication failed`, `failed to listen`, and config errors. Added `POST /api/logs/clear`, `cloudflared.log` viewing, and a **Clear log (`پاک کردن لاگ`)** button inside `#/settings/health`.
- **Accurate Health pill severity** — minor warnings with running engines and healthy DNS now display amber (`warn`) instead of red (`bad`), reserving red for real engine/DNS outages or score `< 55`.
- **LTR mobile drawer fix** — fixed the mobile sidebar drawer overlapping the right edge in English (`dir="ltr"`) mode by switching the off-screen transform to `translateX(-105%)`.
- **Isolated Argo dirty state & EN translations** — edits inside the Cloudflare Argo tab no longer trigger the unrelated Protocols unsaved-changes bar, and added English translations across the Argo tab and Protocols header/presets.

### Features — Full Cloudflare Argo Tunnel Support
- **Unlocked & rebuilt `ArgoTunnel`** — removed `'argo'` from forced-off protocol lists, ensured `sing-box` enables `vless-ws-in` whenever Argo is enabled, allocated a free metrics port per start via `findFreePort()`, tracked log byte offsets so stale `.trycloudflare.com` URLs are never reused, added crash-restart backoff and `SIGTERM → SIGKILL` shutdown, and implemented real **Named Tunnel** execution (`cloudflared tunnel run`) passing `TUNNEL_TOKEN` securely via environment variable (never on CLI `argv`).
- **Live Argo subscription export** — fixed `bkNodeEncrypted()` to recognize `VLESS-Argo` as encrypted TLS (ranked at `20`), updated `LinkGenerator.getAllNodes()` and `/api/health` quality summaries to use live `config._liveArgoDomain` across all subscription formats.
- **Persistence, APIs & UI** — added `argo` section to `BkSettings` (`enabled`, `mode`, `domain`, `token`, `protocol`) with masked token exposure (`hasToken`, never leaking raw secrets), added admin+CSRF routes (`GET /api/argo`, `POST /api/argo/settings`, `/start`, `/stop`, `/restart`, `GET /api/argo/logs`), added a dedicated **Cloudflare Argo** tab inside **Protocols & Power** (FA/EN translated, mode selector, protocol picker, masked token input with toggle, live URL copy, Install/Start/Stop/Restart controls, live `cloudflared.log`), and linked the Home Argo status chip directly to it.

## [4.0.1] — 2026-12-26

### Bug Fixes
- **Core & panel update modal stacking fix** — fixed the bug where the confirmation dialog rendered behind `#updatesModal` due to identical `z-index: 120` stacking order. Set explicit layering (`#updatesModal` `z-index: 140`, `#confirmModal` `z-index: 160`), added body scroll lock, focus trap, focus restoration, mobile bottom-sheet layout (`<= 640px`), and moved the entire confirmation & progress flow directly inside `#updatesModal`.
- **Duplicate update mutex** — `/api/cores/install` now checks both `BkCoreUpdater.isBusy()` and `BkPanelUpdater.isBusy()`.

### Features & UX Changes
- **Real 0–100% update progress bar (7 stages)** — wired real `axios` `onDownloadProgress` byte streaming (`bytesReceived` / `bytesTotal`) and 7 verified stages (`download → verify → backup → test → install → restart → health_check`) in both `BkCoreUpdater` and `BkPanelUpdater`. Progress reaches `100%` **only** after installation, restart, and health check succeed; auto-resumes on page refresh, prevents accidental closing while running, rolls back automatically on failure (including failed health check), displays failure reason, and offers retry.
- **Cleaner sidebar & full bilingual FA / EN switching** — removed only the bottom status box («آنلاین · ۲ موتور» and server RAM bar), aligned Logout + **`FA` / `EN`** text language toggle + Theme icon at the bottom, changed the brand subtitle to **«پنل اختصاصی»** (`"Private panel"`, never truncated), and implemented a `WeakMap`-backed bilingual `FA / EN` translation engine with RTL/LTR flipping, localized dynamic digits/units, and `localStorage` persistence (`az.pg.lang.v41`).
- **Health & Logs moved into Settings** — removed «سلامت و لاگ‌ها» from the main sidebar and placed it inside **Settings → Health & Logs** (`#/settings/health`) with all features preserved (health ring, engine restart, config probes, live logs) and clean redirects from `#/health`, `#/status`, `#/quality`, `#/test`, and `#/logs`.
- **Removed unneeded admin pages** — removed «لینک‌های اشتراک» (`#/subs`), «کانفیگ‌ها» (`#/nodes`), and the top-bar «اشتراک» button (redirecting dead hashes to `#/users`). All backend subscription URLs, config exports, and the public subscriber portal (`/u/:token`) remain fully intact.
- **Upgraded User Management** — added `remaining` sort (`کمترین باقی‌مانده`), direct per-row quick actions (Copy, QR, Quick Renew `+30d`, Edit, Enable/Disable, Delete), quota presets (`Unlimited`, `10`, `30`, `50`, `100`, `200 GB`) alongside Jalali expiry presets, QR & Quick Renew (`+7D`, `+30D`, `+10GB`, `+50GB`) inside the User Details Drawer, welcome message copy button, user-named destructive confirmations, retryable error state, and overflow-free mobile cards (`360px` / `768px`).
- **New default subscription remark format** — updated default template to `{BRAND} {USERNAME}👤 ({DATA}🔋)({TIME}📆)({STATUS})` (e.g. `AZ Ali👤 (∞🔋)(∞📆)(✅)`, `AZ Ali👤 (12.5GB🔋)(20D📆)(✅)`, `AZ Ali👤 (0GB🔋)(0D📆)(❌)`), using Latin digits and live status (`✅` only when enabled, unexpired, and has remaining quota; otherwise `❌`). Automatically migrates previous auto-default templates and taglines without overwriting custom admin templates.

### Branding, Theme Defaults & Tools
- **Custom AZ logo & favicon everywhere** — cropped the official white-`A` + mint-swoosh emblem cleanly into `assets/logo.png` (`256×256`) and `assets/favicon.png` (`64×64`), embedded `logo` inside `EMBEDDED_ASSETS` via `scripts/sync-assets.js`, enabled `/az-assets/logo.png` & `/az-assets/favicon.png` routes in `index.js`, and replaced every placeholder shield SVG across the Admin Panel sidebar, Login/Setup page, and Subscriber Portal (`/u/:token`).
- **Dark Mode + Mint Green (`#3DF5A7`) default** — switched default theme storage key to `az.pg.theme.v41` so both Admin Panel and Subscriber Portal always launch in **Dark Mode** with **Mint Green** (`#3DF5A7` dark / `#0B9B68` light, violet/mint traffic chart pair). Kept PasarGuard's classic **Steel Blue (`#527FC0`)** selectable as an accent theme inside `#/settings/appearance` (15 accents total).
- **New Subscriber Portal tools (`/u/:token`)** — live server RTT ping test (`ms`), Share Portal button (Web Share API + clipboard fallback), real Daily Pace / Burn-Rate box inside «سهم مصرف», and Violet vs Emerald contrast for Upload vs Download.
- **Tests** — expanded `test/smoke.test.js` and `test/core-updates.test.js` (21/21 passing) covering real download bytes, 7 stages to 100%, rollback on health-check failure, new remark template (English + Persian usernames + Clash/Sing-box deduplication), and legacy migration without overwriting custom templates.

## [4.0.0] — 2026-12-26

### Redesign — PasarGuard-Inspired UI & Theme System
- **PasarGuard neutral + steel-blue design language** — rebuilt `:root` design tokens inspired by [PasarGuard/panel](https://github.com/PasarGuard/panel), shifting the default dark canvas from harsh pure black to calm layered charcoal (`hsl(240 2% 11%)` base, `hsl(240 2% 12.5%)` cards, hairline `hsl(0 0% 18%)` borders) with refined steel-blue primary accent (`#527FC0` dark / `#375B95` light), emerald status/download indicators, and subtle `rounded-md` semantic badges.
- **Full Light, Dark & System Mode support** — added zero-FOUC inline theme boot scripts and quick Sun/Moon toggles across the Admin Panel (top bar + sidebar footer + Command Palette `Ctrl+K`), Login/Setup page, and Subscriber Portal (`/u/:token`), all synced via `localStorage`.
- **Built-in PasarGuard Theme Customizer (`#/settings/appearance`)** — new Appearance section inside the Settings sidebar accordion featuring:
  - 3 display modes (`تیره` / `روشن` / `سیستم`)
  - 4 style presets (`Vega`, `Nova`, `Maia`, `Lyra`) controlling density, card elevation shadow, and border radius
  - 8 neutral base palettes (`Neutral`, `Zinc`, `Slate`, `Stone`, `Gray`, `Mauve`, `Olive`, `Mist`)
  - 14 accent color themes (Default Steel Blue, Inverse, Green, Teal, Cyan, Blue, Indigo, Violet, Pink, Rose, Red, Orange, Amber, Yellow)
  - 5 border-radius presets (`0`, `0.3rem`, `0.5rem`, `0.75rem`, `1rem`)
  - Live interactive preview card and one-click reset to defaults (persisted per-browser, zero backend schema changes).
- **Dashboard & Shell polish** — added frosted translucent sticky header (`backdrop-filter: blur(12px)`), 5px overlay thin scrollbars, tactile button press feedback, staggered card entrance animations, clickable `v4.0.0` version badge in the sidebar header (linked to Updates modal with update indicator), elevated shadcn-style segmented tabs (`TabsList`/`TabsTrigger`), and `active` sidebar polish.
- **Home KPI CircularProgress rings & collapsible Engines Health strip** — fixed the stretched status badge in the Home hero, added SVG circular progress rings and percentage pills to KPI stat cards, and introduced a collapsible «وضعیت هسته‌ها و سرویس» summary strip (inspired by PasarGuard's `WorkersHealthCard`) showing live status dots for `sing-box`, `Xray-core`, and `Cloudflare Argo` alongside the overall health score.
- **Dynamic chart & portal theming** — bound 24h traffic charts and legends to `--chart-1` / `--chart-2` so switching accent themes automatically updates chart colors, and aligned Subscriber Portal default accent to `#527FC0` (removing the old forced `#5b8dd6 -> #3DF5A7` override while continuing to honor any admin-selected custom hex).
- **Redesigned Login & PasarGuard `subscription-template` Subscriber Portal (`/u/:token`)** — rebuilt Login in PasarGuard's clean centered layout and replaced `/u/:token` with a creative adaptation of [PasarGuard/subscription-template](https://github.com/PasarGuard/subscription-template): subtle grid backdrop with soft ambient glows, pulsing online status badge, bilingual **FA / EN** switcher (`rtl`/`ltr`), Dark/Light toggle synced with the panel, status-tinted hero bento card with 152px animated SVG circular progress gauge, real `↑ آپلود` / `↓ دانلود` breakdown cards, highlighted `SUB` + format/config links list with search & copy-all, tabbed **Quick Connect | Multi-Format Offline QR | Real Usage Share** hub, signature gradient divider with OS-grouped collapsible app accordions (`Hiddify`, `v2rayNG`, `Streisand`, `v2rayN`, `Sing-box`, `Clash Verge`), FAQ, QR modal with copy button, self-hosted `Vazirmatn` + `Inter` fonts, and zero external CDNs.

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
