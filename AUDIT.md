# AZ Panel — Audit & Completion Checklist

- **Date:** 2026-12-24
- **Repository:** `https://github.com/ArmanAZ44/AZpanel.git` (remote `origin`)
- **Deployment / Runtime:** Node.js ≥ 18 (Express 5.3, Axios 1.7.7) — Docker (`node:22-alpine`, `/data` volume, `CMD ["node", "index.js"]`), Docker Compose, Railway (`Dockerfile`), or direct `node index.js`.
- **Managed Cores:** `sing-box` (`SagerNet/sing-box`), `Xray-core` (`XTLS/Xray-core`), `cloudflared` (`cloudflare/cloudflared`).

## Page & Component Map
- **Shell:** Edge-attached full-height Sidebar (`#azSide`), Top Bar (`.az-top` with `#azUpdBtn` updates popover), Command Palette (`#azCmdBackdrop`), Mobile Bottom Bar (`#azTabs`).
- **Pages:** `خانه` (`#viewHome`), `کاربران` (`#viewUsers`), `اتصال‌ها` (`#viewNodes`, `#viewProtocols`, `#viewSubs`), `ترافیک` (`#viewUsage`), `سلامت` (`#viewHealth`), `تنظیمات` (`#viewBranding`), `ورود` (`/az/login`), `صفحه اشتراک` (`/u/:token`).
- **Updaters:** `BkCoreUpdater` + `BkPanelUpdater` in `index.js`, unified routes `GET /api/updates`, `POST /api/updates/check`, `POST /api/updates/panel`, topbar 2-row popover (`#azUpdPop`), GitHub Actions release pipeline (`.github/workflows/release.yml`).

## Checklist
### Phase 1 — Removals & Foundation
- [x] Remove light theme completely (toggle `#azThemeToggle`, `html[data-theme="light"]`, `BK_THEME_KEY`, `@media (prefers-color-scheme: light)`, `data-subtheme="light"`) across Admin, Login, and Subscription pages.
- [x] Remove live subscription page preview (`#azbPreview*`, iframe, CSS/JS) from Settings. (Backend `/az/sub-preview` retained for `test/smoke.test.js` compatibility.)
- [x] Exact dark design tokens (`#0A0F1F` bg, `#111832` surface, `#18213F` raised, `#26305A` border, `#E8ECF8` text, `#9AA6C8` muted, `#22D3C5 → #3BB2FF` gradient strictly on primary actions + active nav, `#34D399` success, `#FBBF24` warning, `#F87171` danger).
- [x] Self-hosted subset `.woff2` fonts: **Vazirmatn** (Persian + `tabular-nums`), **Inter** (Latin `unicode-range`), **JetBrains Mono** (links, code, logs). Verified loaded in headless Chrome.
- [x] Unified data unit style (`B / KB / MB / GB / TB`) across Home, Users, Traffic, Charts, Health, Detail Sheet, and Subscription page, isolated with `<bdi dir="ltr">`.

### Phase 2 — Layout & Shared Components
- [x] Full-height edge-attached sidebar; header, content, and footer aligned on one grid.
- [x] Unified states (`hover`, `focus-visible`, `active`, `disabled`, `loading`) — active nav/filter/copy buttons never appear disabled.
- [x] Fewer nested boxes, tighter spacing, confirm dialogs for destructive actions.

### Phase 3 — Page-by-Page Fixes
- [x] **Home:** Centered stat icons; half-height banner; banner never claims calm when alerts exist; chart title follows selected tab (`24h` / `day` / `month`); attention cards sorted by urgency (`bad` → `warn` → `info`); `0 ثانیه` uptime fixed (`کمتر از ۱ دقیقه`).
- [x] **Charts (Home & Traffic):** Chronological left→right direction matches labels; incomplete `open: true` last bucket filtered out (no cliff drop to zero); `"119 MB / 5m"` isolated LTR.
- [x] **Connections:** Single border on search box; wrapping fixed; `"همه"` filter & copy buttons clearly enabled; protocol badges aligned horizontally.
- [x] **Users:** Merged repeated stats into single `#azuStats` strip; crisp filter chip spacing; `واردسازی` / `JSON` / `CSV` toolbar aligned; `"کپی لینک"` and `"⋯"` stay on one line; `شمارش لایه سوکت` styled as badge pill; no orphaned unit words.
- [x] **Health:** Meaningful `تست‌نشده` empty state for untested score; `"—"` sidebar badge hidden when untested; dark log toolbar styled consistently with tokens.
- [x] **Settings:** Single-line scrollable tabs; no core update tab; no live preview.
- [x] **Login:** Lock icon vertically centered (`deltaCenterY: 0.00px`).
- [x] **Subscription page:** Dark only; all 5 OS tabs on one line at `390px`; high-contrast step numbers; mobile-first.
- [x] **All pages:** Country flags in UI location badges rendered as inline SVGs (not `"DE"` fallback emoji text).

### Phase 4 — Updates (Topbar Popover + Core Fix + Panel Self-Update)
- [x] Topbar sun button replaced with down-arrow update button + dot; opens simple 2-row popover (`پنل`, `هسته‌ها`).
- [x] Old core update section removed from Settings.
- [x] **Core update bug root causes fixed:**
  1. `install()` hardcoded `releases/tags/v${targetVer}` → HTTP 404 for tags without `v` prefix (e.g. `cloudflared` `2026.12.2`). Fixed using cached exact `tag` + fallback candidates.
  2. `SingBoxEngine.installedVersion()` and `XrayEngine.installedVersion()` permanently cached `this._bkVer` and `restartSingleCore()` never invalidated it. Fixed by clearing `_bkVer = undefined`.
  3. `getCoreConfigPath()` read non-existent `singboxInstance.configPath` / `xrayInstance.configPath` instead of `config.paths.singboxConfig` / `config.paths.xrayConfig`. Fixed.
  4. Added disk-space precheck and clear Persian error mapping for no internet, GitHub rate limit, checksum mismatch, and low disk space.
- [x] **Panel self-update:** Dynamic GitHub repo detection (`git remote` / `package.json`), stable semver only, mandatory SHA-256 verification, `.github/workflows/release.yml` publishing tarball + `.sha256` on `v*.*.*` tags, never overwrites `/data`/DB/settings/secrets/certs, persists state across restarts (`panel-update-state.json`), shared mutex with `BkCoreUpdater`, admin-only + CSRF (`X-BK-Req: 1`).

### Phase 5 — Performance & QA
- [x] Unused light-theme & preview CSS/JS removed; assets synced & embedded (`npm run verify-assets`).
- [x] `22 / 22` tests passed (`smoke.test.js` + `core-updates.test.js`).
- [x] All pages verified at `390px`, `768px`, and `1440px` in headless Chrome: zero external requests, zero HTTP `4xx/5xx`, zero console errors, zero horizontal overflow, keyboard navigation verified.
- [x] VPN client responses verified byte-for-byte identical via `compare_clients.mjs`.
- [x] Demo-only dark screenshots updated and visually inspected.
