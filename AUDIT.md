# AZ Panel — Phase 0 Audit Checklist

- **Date:** 2026-12-24
- **Repository:** `https://github.com/ArmanAZ44/AZpanel.git` (remote `origin`)
- **Deployment / Runtime:** Node.js ≥ 18 (Express 5.3, Axios 1.7.7) — Docker (`node:22-alpine`, `/data` volume, `CMD ["node", "index.js"]`), Docker Compose, Railway (`Dockerfile`), or direct `node index.js`.
- **Managed Cores:** `sing-box` (`SagerNet/sing-box`), `Xray-core` (`XTLS/Xray-core`), `cloudflared` (`cloudflare/cloudflared`).

## Page & Component Map
- **Shell:** Sidebar (`#azSide`), Top Bar (`#azHeader` / `.az-top`), Command Palette (`#azCmdBackdrop`), Mobile Bottom Bar (`#azTabs`).
- **Pages:** `خانه` (`#viewHome`), `کاربران` (`#viewUsers`), `اتصال‌ها` (`#viewNodes`, `#viewProtocols`, `#viewSubs`), `ترافیک` (`#viewUsage`), `سلامت` (`#viewHealth`), `تنظیمات` (`#viewBranding`), `ورود` (`/az/login`), `صفحه اشتراک` (`/u/:token`).
- **Core Updater:** `BkCoreUpdater` in `index.js` + `GET/POST /api/cores*` + `#azbPaneCores` in Settings (to be replaced by topbar popover + fixed updater + panel self-updater).

## Issues Found (Baseline Audit)
### Phase 1 — Removals & Foundation
- [ ] Remove light theme completely (toggle `#azThemeToggle`, `html[data-theme="light"]`, `BK_THEME_KEY`, `@media (prefers-color-scheme: light)`, `subTheme` light default) across Admin, Login, and Subscription pages.
- [ ] Remove live subscription page preview (`#azbPreview*`, iframe, CSS/JS) from Settings. (Note: `/sub-preview` endpoint checked against smoke test.)
- [ ] Replace tokens with exact dark palette (`#0A0F1F` bg, `#111832` surface, `#18213F` raised, `#26305A` border, `#E8ECF8` text, `#9AA6C8` muted, `#22D3C5 → #3BB2FF` gradient only on primary actions + active nav, `#34D399` success, `#FBBF24` warning, `#F87171` danger).
- [ ] Self-host subset `.woff2` fonts: **Vazirmatn** (Persian + tabular digits), **Inter** (Latin `unicode-range`), **JetBrains Mono** (links, code, logs).
- [ ] Standardize one data unit style (`B / KB / MB / GB / TB` or consistent Persian labels) and isolate mixed text with `<bdi>` / `dir="ltr"`.

### Phase 2 — Layout & Shared Components
- [ ] Sidebar full height attached to screen edge; align header, content, and footer to one grid.
- [ ] Unified states (`hover`, `focus-visible`, `active`, `disabled`, `loading`) — active nav/filter/copy controls must never look disabled.
- [ ] Reduce nested boxes & excess empty space; confirm dialogs for destructive actions.

### Phase 3 — Page-by-Page Fixes
- [ ] **Home:** Center icons in stat cards; halve banner height; never say "all is calm" when alerts exist; chart title follows selected tab; sort attention cards by urgency with no single-word wraps; fix `0 ثانیه` uptime.
- [ ] **Charts (Home & Traffic):** Verify chronological left→right direction matches labels; filter out `open: true` incomplete last bucket (stops drop-to-zero cliff); fix reversed `"123 MB / 5m"` label with `dir="ltr"`.
- [ ] **Connections:** Fix double border on search box and wrapping filter button; make `"همه"` filter and copy buttons clearly enabled.
- [ ] **Users:** Merge stats repeated in 3 places (`#azuStats`, `#azUserInsight` metrics, filter counts) into one concise summary; fix chip number spacing, JSON/CSV/import buttons, and orphaned unit words.
- [ ] **Health:** Meaningful empty state for untested score; hide `"—"` sidebar badge when untested; fix crowded log header & style log toolbar for dark.
- [ ] **Settings:** Keep tabs on one line (scrollable on small screens); readable badge contrast.
- [ ] **Login:** Vertically center lock icon inside password input.
- [ ] **Subscription page:** Dark only; fix OS tab wrapping & low-contrast step numbers; mobile first.
- [ ] **All pages:** Replace emoji country flags rendering as `"DE"` letters on Windows with crisp inline SVG flags.

### Phase 4 — Updates (Topbar Popover + Core Fix + Panel Self-Update)
- [ ] Replace sun button in top bar with down-arrow update icon + dot when update exists; opens simple popover with strictly two rows: `پنل` and `هسته‌ها` (`sing-box`, `xray`).
- [ ] Remove old core update section from Settings (`#azbTabs button[data-btab="cores"]`, `#azbPaneCores`).
- [ ] **Core update root causes found:**
  1. `install()` hardcoded `releases/tags/v${targetVer}` → HTTP 404 for tags without `v` prefix (e.g. `cloudflared` uses `2026.12.2`).
  2. `SingBoxEngine.installedVersion()` and `XrayEngine.installedVersion()` cached `this._bkVer` permanently and `restartSingleCore()` never invalidated it.
  3. `getCoreConfigPath()` read non-existent `singboxInstance.configPath` / `xrayInstance.configPath` instead of the real config path (`config.paths.singboxConfig` / `config.paths.xrayConfig`).
  4. Missing disk-space precheck and clear Persian error mapping for no internet, GitHub rate limit, checksum mismatch, and low disk space.
- [ ] **Panel self-update:** GitHub releases of `ArmanAZ44/AZpanel` (read dynamically from `git remote` / `package.json`), stable semver only, add `.github/workflows/release.yml` publishing tarball + SHA-256 on version tags; backup, replace (never overwriting `/data`, DB, settings, secrets, certs), migrate, restart, health check, auto-rollback on failure; persist state in `<dataDir>/panel-update-state.json` so UI reconnects and shows result.
- [ ] Shared mutex across panel + core updates, admin-only, CSRF (`X-BK-Req: 1`).

### Phase 5 — Performance & QA
- [ ] Clean unused light-theme & preview CSS/JS, avoid unnecessary re-renders/polling.
- [ ] Verify all pages at `390px`, `768px`, and `1440px` — zero overflow, keyboard navigation, zero console errors.
- [ ] Test updaters: success, bad checksum, failed download, rollback.
- [ ] Screenshot every page and verify against every checklist item above.
