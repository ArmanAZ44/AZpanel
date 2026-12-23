/**
 * ====================================================================
 *                         AZ PANEL — STANDALONE BUNDLE
 * ====================================================================
 * Brand: AZ (https://t.me/ArmanAZPC)
 * Telegram: https://t.me/ArmanAZPC
 * ====================================================================
 * Brand: AZ (https://t.me/ArmanAZPC)
  * Replit edition (import from GitHub, then Publish). Railway is still detected as a fallback.
 * Replit: Import from GitHub -> Publish (Reserved VM or Autoscale) -> https://<name>.replit.app/az
 * ====================================================================
 */

// ========== AZ PANEL — CONFIG ==========
const BK_CONFIG = {
  brand: "AZ",
  product: "AZ",
  nodePrefix: "💞t.me/ArmanAZPC - ",
  channelUrl: "https://t.me/ArmanAZPC",
  sponsorName: "",
  sponsorUrl: "",
  publicPort: parseInt(process.env.PORT || process.env.SERVER_PORT || '8080', 10) || 8080,
  panelPath: "az",
  dataDirHint: "/data",
  uuid: "",
  panelToken: process.env.PANEL_TOKEN || "",
  domain: process.env.DOMAIN || process.env.RAILWAY_PUBLIC_DOMAIN || "",
  forceHost: process.env.FORCE_HOST || "",
  publicBaseUrl: process.env.PUBLIC_BASE_URL || process.env.SUB_BASE_URL || (process.env.RAILWAY_PUBLIC_DOMAIN ? "https://" + process.env.RAILWAY_PUBLIC_DOMAIN : ""),
  subBase: process.env.SUB_BASE || "",
  forceHttps: process.env.FORCE_HTTPS === 'true' || !!process.env.RAILWAY_PUBLIC_DOMAIN || !!process.env.REPLIT_DEPLOYMENT,
  allowLocalHostLinks: false,
  sniHy2: "www.google.com",
  massProxyUrl: "https://www.gstatic.com",
  enable: {
    hysteria2: false,
    vlessWs: true,
    vlessWsTls: true,
    vlessXhttp: true,
    vlessGrpc: true,
    vlessGrpcTls: true,
    trojanWs: true,
    trojanWsTls: true,
    ssWs: false,
    trojanGrpcTls: true,
    vmessWsTls: true,
    vmessWs: true,
    reality: true,
    shadowTlsVless: false,
    shadowsocks: false,
    wireguard: false,
    tuic: false,
    socks: false,
    httpProxy: false,
    argo: false
  },
  reality: {
    target: "www.microsoft.com",
    targetPort: 443,
    shortId: ""
  },
  shadowTls: {
    sni: "www.microsoft.com",
    password: ""
  },
  shadowsocks: {
    method: "aes-256-gcm",
    password: ""
  },
  wireguard: {
    port: 51820,
    serverIp: "10.66.66.1/24",
    clientIp: "10.66.66.2/32",
    mtu: 1420
  },
  tuic: {
    port: 8443,
    congestionController: "bbr"
  },
  argo: {
    domain: "",
    auth: "",
    localPort: 8001
  },
  singBoxVersion: "1.14.4",
  xrayVersion: "",
  cpuLimitPercent: null
};
// ===============================================

const fs = require('fs');
const path = require('path');
const os = require('os');
const net = require('net');
const dns = require('dns');
const http = require('http');
const https = require('https');
const crypto = require('crypto');
const { spawn, spawnSync } = require('child_process');
const express = require('express');
const axios = require('axios');
const zlib = require('zlib'); // BK_XHTTP_APPLIED
const tls = require('tls');
const http2 = require('http2');

// --- Embedded Web Panel Assets ---
const EMBEDDED_ASSETS = {
  indexHtml: "<!DOCTYPE html>\n<html lang=\"fa\" dir=\"rtl\">\n<head>\n  <meta charset=\"UTF-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0, viewport-fit=cover\">\n  <meta name=\"theme-color\" content=\"#F2F9FF\">\n  <title>AZ | پنل مدیریت</title>\n  <link rel=\"icon\" href=\"data:,\">\n  <link rel=\"stylesheet\" href=\"/az-assets/app.css?v=3.0.0-vivid1\">\n</head>\n<body data-theme=\"light\">\n  <div class=\"az-bg\" aria-hidden=\"true\"><div class=\"az-bg-grid\"></div></div>\n\n  <div class=\"az-shell\">\n    <!-- ================= SIDEBAR (6 clean items, collapsible w/ tooltips) ================= -->\n    <aside class=\"az-side\" id=\"azSide\" aria-label=\"ناوبری اصلی\">\n      <div class=\"az-side-head\">\n        <a href=\"#/home\" class=\"az-side-brand\" data-page=\"home\">\n          <span class=\"az-side-mark\" id=\"azBrandMark\" aria-hidden=\"true\">\n            <svg viewBox=\"0 0 24 24\" fill=\"none\">\n              <path d=\"M12 3.2 5 7.2v6.4c0 4.2 2.9 7 7 7.2 4.1-.2 7-3 7-7.2V7.2z\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linejoin=\"round\"/>\n              <path d=\"M9.3 12.1l1.9 1.9 3.6-3.8\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n            </svg>\n          </span>\n          <span class=\"az-side-brandtext\">\n            <b id=\"azBrandName\">AZ</b>\n            <small id=\"azBrandTagline\">پنل مدیریت</small>\n          </span>\n        </a>\n        <button type=\"button\" class=\"az-side-fold\" id=\"azFoldBtn\" aria-label=\"جمع کردن منو\" title=\"جمع کردن منو\">\n          <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n            <path d=\"M9 6l6 6-6 6\"/>\n          </svg>\n        </button>\n      </div>\n\n      <nav class=\"az-side-nav\">\n        <a href=\"#/home\" class=\"az-nav-item active\" data-page=\"home\" data-tip=\"خانه\" aria-label=\"خانه\">\n          <span class=\"az-nav-ico\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 10.5 12 3l9 7.5\"/><path d=\"M5.5 9.5V20h13V9.5\"/><path d=\"M10 20v-6h4v6\"/></svg></span>\n          <span class=\"az-nav-text\">خانه</span>\n        </a>\n\n        <a href=\"#/users\" class=\"az-nav-item\" data-page=\"users\" data-tip=\"کاربران\" aria-label=\"کاربران\">\n          <span class=\"az-nav-ico\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"9\" cy=\"8\" r=\"3.2\"/><path d=\"M3.5 19.5c0-3 2.5-4.6 5.5-4.6s5.5 1.6 5.5 4.6\"/><path d=\"M16.5 6.2a3 3 0 0 1 0 5.6M18 19.5c0-2.1-.7-3.6-1.8-4.4\"/></svg></span>\n          <span class=\"az-nav-text\">کاربران</span>\n          <span class=\"az-nav-count\" id=\"azNavUsers\">۰</span>\n        </a>\n\n        <a href=\"#/nodes\" class=\"az-nav-item\" data-page=\"nodes\" data-group=\"connections\" data-tip=\"اتصال‌ها\" aria-label=\"اتصال‌ها\">\n          <span class=\"az-nav-ico\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"5\" rx=\"2\"/><rect x=\"3\" y=\"15\" width=\"18\" height=\"5\" rx=\"2\"/><path d=\"M7 6.5h.01M7 17.5h.01\"/></svg></span>\n          <span class=\"az-nav-text\">اتصال‌ها</span>\n          <span class=\"az-nav-count\" id=\"azNavNodes\">۰</span>\n        </a>\n\n        <a href=\"#/usage\" class=\"az-nav-item\" data-page=\"usage\" data-tip=\"ترافیک\" aria-label=\"ترافیک\">\n          <span class=\"az-nav-ico\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 20V10M10 20V5M16 20v-7M22 20H2\"/></svg></span>\n          <span class=\"az-nav-text\">ترافیک</span>\n        </a>\n\n        <a href=\"#/health\" class=\"az-nav-item\" data-page=\"health\" data-tip=\"سلامت\" aria-label=\"سلامت\">\n          <span class=\"az-nav-ico\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 12h3.6l2.1-5.4 3 11 2.4-7.2 1.6 3.2H21\"/></svg></span>\n          <span class=\"az-nav-text\">سلامت</span>\n          <span class=\"az-nav-count\" id=\"azNavHealth\">—</span>\n        </a>\n\n        <a href=\"#/branding\" class=\"az-nav-item\" data-page=\"branding\" data-tip=\"تنظیمات\" aria-label=\"تنظیمات\">\n          <span class=\"az-nav-ico\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z\"/></svg></span>\n          <span class=\"az-nav-text\">تنظیمات</span>\n        </a>\n      </nav>\n\n      <div class=\"az-side-foot\">\n        <a href=\"/az/logout\" id=\"azLogoutLink\" class=\"az-side-logout\" title=\"خروج از حساب\">\n          <svg viewBox=\"0 0 24 24\" width=\"17\" height=\"17\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\"/><path d=\"m16 17 5-5-5-5\"/><path d=\"M21 12H9\"/></svg>\n          <span>خروج از حساب</span>\n        </a>\n      </div>\n    </aside>\n    <div class=\"az-side-scrim\" id=\"azSideScrim\" hidden></div>\n\n    <!-- ================= MAIN ================= -->\n    <div class=\"az-main\">\n      <header class=\"az-top\">\n        <button type=\"button\" class=\"az-top-burger\" id=\"azBurgerBtn\" aria-label=\"باز کردن منو\" aria-expanded=\"false\">\n          <span></span><span></span><span></span>\n        </button>\n\n        <div class=\"az-top-titles\">\n          <h1 class=\"az-top-title\" id=\"azPageTitle\">خانه</h1>\n          <p class=\"az-top-crumb\" id=\"azPageCrumb\">نمای کلی امروز</p>\n        </div>\n\n        <div class=\"az-top-actions\">\n          <button type=\"button\" class=\"az-cmd-pill\" id=\"azCmdBtn\" title=\"جستجوی سریع (Ctrl+K)\" aria-label=\"جستجوی سریع\">\n            <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m20 20-3.5-3.5\"/></svg>\n            <span>جستجو…</span>\n            <kbd>Ctrl K</kbd>\n          </button>\n\n          <button type=\"button\" class=\"az-top-live is-idle\" id=\"azTopLive\" title=\"مشاهده ترافیک لحظه‌ای\">\n            <span class=\"az-dot idle\"></span>\n            <span class=\"az-top-live-num\" dir=\"ltr\"><b id=\"azTopUp\">۰</b><i>↑</i> <b id=\"azTopDown\">۰</b><i>↓</i></span>\n          </button>\n\n          <button type=\"button\" class=\"az-set-btn\" id=\"azThemeToggle\" title=\"تغییر تم روشن / تاریک\" aria-label=\"تغییر تم روشن یا تاریک\">\n            <svg class=\"az-theme-ico-dark\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z\"/></svg>\n            <svg class=\"az-theme-ico-light\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41\"/></svg>\n          </button>\n        </div>\n      </header>\n\n      <main class=\"az-content\">\n\n        <!-- ================= VIEW: HOME (Variation A — Vivid Gradient Hero) ================= -->\n        <div id=\"viewHome\" class=\"view-page active\">\n          <section class=\"az-v3-hero\" aria-label=\"خوش‌آمدگویی و وضعیت\">\n            <svg class=\"az-v3-hero-art\" viewBox=\"0 0 220 150\" fill=\"none\" aria-hidden=\"true\">\n              <circle cx=\"70\" cy=\"100\" r=\"64\" fill=\"#FFFFFF\"/>\n              <circle cx=\"160\" cy=\"120\" r=\"48\" fill=\"#FFFFFF\"/>\n            </svg>\n            <div class=\"az-v3-hero-copy\">\n              <h2 id=\"homeGreeting\">سلام! همه‌چیز آرام و آماده است</h2>\n              <p id=\"homeBrandSub\">در حال بررسی وضعیت سرویس <span id=\"homeBrandTitle\">AZ</span>…</p>\n            </div>\n            <button type=\"button\" class=\"az-v3-hero-cta\" id=\"homeNewUserBtn\">＋ کاربر جدید</button>\n          </section>\n\n          <section class=\"az-v3-grid75\">\n            <article class=\"az-card\">\n              <div class=\"az-card-head\">\n                <div>\n                  <h3 class=\"az-card-title-sm\">مصرف امروز: <span id=\"homeUsedToday\">—</span></h3>\n                  <p class=\"az-card-sub\" id=\"homeChartMeta\">روند ۲۴ ساعت گذشته · واحد: بایت / مگابایت / گیگابایت</p>\n                </div>\n                <div class=\"az-seg az-seg--sm\" id=\"homeChartRange\">\n                  <button type=\"button\" data-hrange=\"24h\" class=\"on\">۲۴ ساعت</button>\n                  <button type=\"button\" data-hrange=\"day\">امروز</button>\n                  <button type=\"button\" data-hrange=\"month\">ماه</button>\n                </div>\n              </div>\n              <div class=\"az-home-chart-wrap\" id=\"azHomeChartWrap\">\n                <div class=\"az-home-chart-y\" id=\"azHomeChartY\" dir=\"ltr\"></div>\n                <div class=\"az-home-chart-canvas\">\n                  <svg id=\"azHomeChartSvg\" viewBox=\"0 0 640 190\" preserveAspectRatio=\"none\" role=\"img\" aria-label=\"نمودار ترافیک\"></svg>\n                  <div class=\"az-mini-chart-empty\" id=\"azHomeChartEmpty\">هنوز ترافیکی در این بازه ثبت نشده است. به‌محض اتصال کاربران اینجا نمایش داده می‌شود.</div>\n                  <div class=\"az-home-chart-x\" id=\"azHomeChartX\"></div>\n                </div>\n              </div>\n            </article>\n\n            <article class=\"az-card az-attention\" id=\"homeAttention\" aria-live=\"polite\">\n              <div class=\"az-card-head\">\n                <div>\n                  <h3 class=\"az-card-title-sm\">نیاز به توجه</h3>\n                  <p class=\"az-card-sub\">کارهای سریع برای امروز</p>\n                </div>\n                <a href=\"#/users\" data-page=\"users\" class=\"az-card-link\">همه کاربران ←</a>\n              </div>\n              <div id=\"homeAttentionBody\" class=\"az-attention-body\">\n                <div class=\"az-allgood\">\n                  <b>در حال بررسی وضعیت…</b>\n                  <small>لطفاً چند لحظه صبر کنید.</small>\n                </div>\n              </div>\n            </article>\n          </section>\n\n          <section class=\"az-v3-tiles4\" aria-label=\"شاخص‌های کلیدی\">\n            <a href=\"#/users\" data-page=\"users\" class=\"az-v3-tile violet\">\n              <span class=\"az-v3-tile-ico\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"9\" cy=\"8\" r=\"3.2\"/><path d=\"M3.5 19.5c0-3 2.5-4.6 5.5-4.6s5.5 1.6 5.5 4.6\"/></svg></span>\n              <div><b id=\"homeActiveUsers\">—</b><span>کاربران فعال</span></div>\n            </a>\n            <a href=\"#/nodes\" data-page=\"nodes\" class=\"az-v3-tile blue\">\n              <span class=\"az-v3-tile-ico\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"5\" rx=\"2\"/><rect x=\"3\" y=\"15\" width=\"18\" height=\"5\" rx=\"2\"/></svg></span>\n              <div><b id=\"homeNodeCount\">—</b><span>اتصال‌های آماده</span></div>\n            </a>\n            <a href=\"#/usage\" data-page=\"usage\" class=\"az-v3-tile turq\">\n              <span class=\"az-v3-tile-ico\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 20V10M10 20V5M16 20v-7M22 20H2\"/></svg></span>\n              <div><b id=\"homeMonthTotal\">—</b><span>مصرف این ماه</span></div>\n            </a>\n            <a href=\"#/health\" data-page=\"health\" class=\"az-v3-tile pink\">\n              <span class=\"az-v3-tile-ico\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 8v5M12 16.5h.01\"/><circle cx=\"12\" cy=\"12\" r=\"9\"/></svg></span>\n              <div><b id=\"homeAttnCount\">۰</b><span>موارد نیازمند توجه</span></div>\n            </a>\n          </section>\n\n          <section class=\"az-status-strip\" id=\"homeStatusStrip\" aria-label=\"وضعیت سرور\">\n            <span class=\"az-strip-item az-strip-state\" id=\"homeStatePill\"><span class=\"az-dot ok\"></span><b id=\"homeStatusText\">آنلاین</b></span>\n            <span class=\"az-strip-item\"><i>آپتایم</i><b id=\"homeUptime\">—</b></span>\n            <span class=\"az-strip-item\"><i>رم</i><b id=\"homeRam\">—</b></span>\n            <span class=\"az-strip-item\"><i>موقعیت</i><b id=\"homeLocation\" dir=\"ltr\">—</b></span>\n            <span class=\"az-strip-item\"><i>پورت</i><b id=\"homePort\" dir=\"ltr\">—</b></span>\n            <span class=\"az-strip-item\"><i>هسته‌ها</i><b id=\"homeEngines\" dir=\"ltr\">—</b></span>\n          </section>\n          <div id=\"azHomeProtoSnap\" hidden></div>\n        </div>\n\n        <!-- ================= VIEW: SUBS (Connections tab) ================= -->\n        <div id=\"viewSubs\" class=\"view-page\">\n          <nav class=\"az-conn-tabs\" aria-label=\"بخش‌های اتصال\">\n            <a href=\"#/nodes\" class=\"az-conn-tab\" data-page=\"nodes\">کانفیگ‌ها</a>\n            <a href=\"#/protocols\" class=\"az-conn-tab\" data-page=\"protocols\">پروتکل‌ها و پیشرفته</a>\n            <a href=\"#/subs\" class=\"az-conn-tab on\" data-page=\"subs\">لینک‌های اشتراک</a>\n          </nav>\n          <section class=\"az-card\">\n            <div class=\"az-card-head\">\n              <h2 class=\"az-card-title\">لینک‌های اشتراک</h2>\n              <span class=\"az-live-pill\"><span class=\"az-dot ok\"></span><span id=\"statEngines\">sing-box</span></span>\n            </div>\n            <p class=\"az-card-sub\">همه‌ی کانفیگ‌ها را یک‌جا در v2rayN، v2rayNG، Hiddify، Clash Meta، Streisand یا Sing-box وارد کن.</p>\n\n            <div class=\"az-metrics\">\n              <div class=\"az-metric\"><span>موقعیت</span><b id=\"statLocation\">در حال تشخیص...</b></div>\n              <div class=\"az-metric\"><span>پورت</span><b id=\"statPort\">--</b></div>\n              <div class=\"az-metric\"><span>هاست / IP</span><b id=\"statHost\" dir=\"ltr\">--</b></div>\n              <div class=\"az-metric\"><span>آپ‌تایم</span><b id=\"statUptime\">--</b></div>\n            </div>\n\n            <div class=\"az-field-row\">\n              <span class=\"az-field-label\">پروتکل اشتراک:</span>\n              <div class=\"proto-toggle-group\">\n                <button type=\"button\" id=\"btnProtoHttp\" class=\"proto-btn active\" title=\"مناسب v2rayN ویندوز و IP:port خام\">\n                  <span class=\"proto-dot\"></span>HTTP\n                </button>\n                <button type=\"button\" id=\"btnProtoHttps\" class=\"proto-btn\" title=\"برای دامنه یا پروکسی SSL\">\n                  <span class=\"proto-dot\"></span>HTTPS\n                </button>\n              </div>\n              <a href=\"#\" id=\"btnOpenOwnerPage\" target=\"_blank\" rel=\"noopener\" class=\"az-btn az-btn--soft az-btn--sm\" style=\"margin-inline-start:auto\">باز کردن صفحه ساب</a>\n            </div>\n\n            <div class=\"az-callout az-callout--warn\">\n              <span class=\"az-callout-ico\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"><path d=\"M12 8v5M12 16.5h.01\"/><circle cx=\"12\" cy=\"12\" r=\"9\"/></svg></span>\n              <div><b>اندروید v2rayNG:</b> اگر به‌روزرسانی با HTTP خطا داد، <b>HTTPS</b> را انتخاب کن (اندروید HTTP بدون رمز را بلاک می‌کند). برای IP:port خام روی ویندوز، <b>HTTP</b> مناسب‌تر است.</div>\n            </div>\n\n            <div class=\"az-sub-list\">\n              <article class=\"az-sub-card\">\n                <div class=\"az-sub-head\">\n                  <span class=\"az-tag az-tag--accent\">پیشنهادی</span>\n                  <strong>v2rayN / v2rayNG / Hiddify / Streisand</strong>\n                  <span class=\"az-tag az-tag--muted\" id=\"compatBadge\">مناسب ویندوز</span>\n                </div>\n                <div class=\"az-sub-actions\">\n                  <input type=\"text\" id=\"urlSubCompat\" readonly dir=\"ltr\">\n                  <button type=\"button\" class=\"az-icon-btn\" data-action=\"copy-input\" data-target=\"urlSubCompat\">کپی</button>\n                  <button type=\"button\" class=\"az-icon-btn az-icon-btn--ghost\" data-action=\"qr-input\" data-target=\"urlSubCompat\" data-title=\"QR اشتراک استاندارد\">QR</button>\n                  <a href=\"#\" id=\"dlSubCompat\" class=\"az-icon-btn az-icon-btn--ghost\" download>دانلود</a>\n                </div>\n              </article>\n\n              <article class=\"az-sub-card\">\n                <div class=\"az-sub-head\">\n                  <span class=\"az-tag az-tag--teal\">ضد فیلتر</span>\n                  <strong>Xray JSON با Fragment واقعی TLS + XHTTP</strong>\n                </div>\n                <div class=\"az-sub-actions\">\n                  <input type=\"text\" id=\"urlXray\" readonly dir=\"ltr\">\n                  <button type=\"button\" class=\"az-icon-btn\" data-action=\"copy-input\" data-target=\"urlXray\">کپی</button>\n                  <button type=\"button\" class=\"az-icon-btn az-icon-btn--ghost\" data-action=\"qr-input\" data-target=\"urlXray\" data-title=\"QR پروفایل Xray ضد فیلتر\">QR</button>\n                  <a href=\"#\" id=\"dlXray\" class=\"az-icon-btn az-icon-btn--ghost\" download>دانلود</a>\n                </div>\n              </article>\n\n              <article class=\"az-sub-card\">\n                <div class=\"az-sub-head\">\n                  <span class=\"az-tag az-tag--violet\">Clash Meta</span>\n                  <strong>Clash Verge Rev / Flclash / Mihomo</strong>\n                </div>\n                <div class=\"az-sub-actions\">\n                  <input type=\"text\" id=\"urlClash\" readonly dir=\"ltr\">\n                  <button type=\"button\" class=\"az-icon-btn\" data-action=\"copy-input\" data-target=\"urlClash\">کپی</button>\n                  <button type=\"button\" class=\"az-icon-btn az-icon-btn--ghost\" data-action=\"qr-input\" data-target=\"urlClash\" data-title=\"QR اشتراک Clash Meta\">QR</button>\n                  <a href=\"#\" id=\"dlClash\" class=\"az-icon-btn az-icon-btn--ghost\" download>دانلود</a>\n                </div>\n              </article>\n\n              <article class=\"az-sub-card\">\n                <div class=\"az-sub-head\">\n                  <span class=\"az-tag az-tag--teal\">Sing-box</span>\n                  <strong>خروجی JSON کلاینت Sing-box</strong>\n                </div>\n                <div class=\"az-sub-actions\">\n                  <input type=\"text\" id=\"urlSb\" readonly dir=\"ltr\">\n                  <button type=\"button\" class=\"az-icon-btn\" data-action=\"copy-input\" data-target=\"urlSb\">کپی</button>\n                  <button type=\"button\" class=\"az-icon-btn az-icon-btn--ghost\" data-action=\"qr-input\" data-target=\"urlSb\" data-title=\"QR اشتراک Sing-box\">QR</button>\n                  <a href=\"#\" id=\"dlSb\" class=\"az-icon-btn az-icon-btn--ghost\" download>دانلود</a>\n                </div>\n              </article>\n\n              <article class=\"az-sub-card\">\n                <div class=\"az-sub-head\">\n                  <span class=\"az-tag az-tag--amber\">کامل</span>\n                  <strong>همه‌ی پروتکل‌ها (پیشرفته)</strong>\n                </div>\n                <div class=\"az-sub-actions\">\n                  <input type=\"text\" id=\"urlSubFull\" readonly dir=\"ltr\">\n                  <button type=\"button\" class=\"az-icon-btn\" data-action=\"copy-input\" data-target=\"urlSubFull\">کپی</button>\n                  <button type=\"button\" class=\"az-icon-btn az-icon-btn--ghost\" data-action=\"qr-input\" data-target=\"urlSubFull\" data-title=\"QR اشتراک کامل\">QR</button>\n                </div>\n              </article>\n\n              <article class=\"az-sub-card\" id=\"subRowWg\" hidden>\n                <div class=\"az-sub-head\">\n                  <span class=\"az-tag az-tag--muted\">WireGuard</span>\n                  <strong>پروفایل WireGuard (.conf)</strong>\n                </div>\n                <div class=\"az-sub-actions\">\n                  <input type=\"text\" id=\"urlWgConf\" readonly dir=\"ltr\">\n                  <button type=\"button\" class=\"az-icon-btn\" data-action=\"copy-input\" data-target=\"urlWgConf\">کپی</button>\n                  <a href=\"/az/wg.conf\" id=\"btnDownloadWg\" download=\"wg0.conf\" class=\"az-icon-btn az-icon-btn--ghost\">دانلود</a>\n                </div>\n              </article>\n            </div>\n          </section>\n        </div>\n\n        <!-- ================= VIEW: NODES (Connections tab) ================= -->\n        <div id=\"viewNodes\" class=\"view-page\">\n          <nav class=\"az-conn-tabs\" aria-label=\"بخش‌های اتصال\">\n            <a href=\"#/nodes\" class=\"az-conn-tab on\" data-page=\"nodes\">کانفیگ‌ها</a>\n            <a href=\"#/protocols\" class=\"az-conn-tab\" data-page=\"protocols\">پروتکل‌ها و پیشرفته</a>\n            <a href=\"#/subs\" class=\"az-conn-tab\" data-page=\"subs\">لینک‌های اشتراک</a>\n          </nav>\n          <section class=\"az-card\">\n            <div class=\"az-card-head\">\n              <h2 class=\"az-card-title\">کانفیگ‌های موجود</h2>\n              <span class=\"az-live-pill\"><span class=\"az-dot ok\"></span><span id=\"nodesLocation\">در حال تشخیص...</span></span>\n            </div>\n            <p class=\"az-card-sub\">هر کانفیگ را جداگانه کپی کن، QR آفلاین آن را اسکن کن، جزئیات JSON/Clash را ببین یا تک‌تک تست تأخیر بگیر.</p>\n\n            <div class=\"nodes-toolbar\">\n              <div class=\"nodes-toolbar-stats\">\n                <span class=\"nt-stat\"><b id=\"nodesCount\">۰</b> کانفیگ</span>\n                <span class=\"nt-sep\"></span>\n                <span class=\"nt-stat\" id=\"nodesEngines\">در حال تشخیص موتور…</span>\n              </div>\n              <div class=\"nodes-toolbar-actions\">\n                <button type=\"button\" class=\"nt-btn\" id=\"btnCopyAllNodes\" title=\"کپی همه کانفیگ‌ها\">\n                  <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"9\" width=\"11\" height=\"11\" rx=\"2\"/><path d=\"M5 15V6a2 2 0 0 1 2-2h9\"/></svg>\n                  <span>کپی همه</span>\n                </button>\n                <button type=\"button\" class=\"nt-btn\" id=\"btnExportNodes\" title=\"دانلود فایل متنی کانفیگ‌ها\">\n                  <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3v10\"/><path d=\"m8.5 9.5 3.5 3.5 3.5-3.5\"/><path d=\"M5 17v2h14v-2\"/></svg>\n                  <span>خروجی TXT</span>\n                </button>\n              </div>\n            </div>\n\n            <div class=\"az-node-filter\">\n              <div class=\"az-node-search\">\n                <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m20 20-3.5-3.5\"/></svg>\n                <input type=\"text\" id=\"azNodeSearch\" placeholder=\"جستجو در نام، پروتکل یا یادداشت…\" autocomplete=\"off\">\n              </div>\n              <div class=\"az-node-chips\" id=\"azNodeChips\">\n                <button type=\"button\" class=\"az-chipbtn on\" data-proto=\"\">همه</button>\n                <button type=\"button\" class=\"az-chipbtn\" data-proto=\"REALITY\">Reality</button>\n                <button type=\"button\" class=\"az-chipbtn\" data-proto=\"VLESS\">VLESS</button>\n                <button type=\"button\" class=\"az-chipbtn\" data-proto=\"VMESS\">VMess</button>\n                <button type=\"button\" class=\"az-chipbtn\" data-proto=\"TROJAN\">Trojan</button>\n                <button type=\"button\" class=\"az-chipbtn\" data-proto=\"WS\">WS</button>\n                <button type=\"button\" class=\"az-chipbtn\" data-proto=\"GRPC\">gRPC</button>\n                <button type=\"button\" class=\"az-chipbtn\" data-proto=\"XHTTP\">XHTTP</button>\n                <button type=\"button\" class=\"az-chipbtn\" data-proto=\"CUSTOM\">دستی</button>\n              </div>\n              <div class=\"az-node-extra\">\n                <button type=\"button\" class=\"az-btn az-btn--soft az-btn--sm\" id=\"azNodeAntiDpi\" title=\"دانلود پروفایل Xray JSON با Fragment واقعی TLS + XHTTP\">\n                  <span class=\"az-btn-ico\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3 4.5 6.5v5c0 4.4 3.1 8.2 7.5 9.5 4.4-1.3 7.5-5.1 7.5-9.5v-5z\"/><path d=\"m9 12 2 2 4-4.5\"/></svg></span>\n                  <span>کانفیگ ضد فیلتر</span>\n                </button>\n              </div>\n            </div>\n            <div class=\"az-node-empty\" id=\"azNodeEmpty\" hidden>کانفیگی با این فیلتر پیدا نشد.</div>\n\n            <div id=\"nodesContainer\" class=\"nodes-grid\">\n              <div class=\"nodes-loading\"><span class=\"spinner\"></span><span>در حال بارگذاری کانفیگ‌ها...</span></div>\n            </div>\n          </section>\n        </div>\n\n        <!-- ================= VIEW: USAGE ================= -->\n        <div id=\"viewUsage\" class=\"view-page\">\n          <section class=\"az-card\">\n            <div class=\"az-card-head\">\n              <h2 class=\"az-card-title\">مصرف ترافیک</h2>\n              <span class=\"az-live-pill\" title=\"سرعت لحظه‌ای (همه کانفیگ‌ها)\">\n                <span class=\"az-dot ok\"></span>\n                <span dir=\"ltr\">&uarr; <b id=\"bkuLiveUp\">۰ B/s</b> &nbsp; &darr; <b id=\"bkuLiveDown\">۰ B/s</b></span>\n              </span>\n            </div>\n            <p class=\"az-card-sub\">داده‌ای که از کانفیگ‌های شما عبور می‌کند (آپلود + دانلود). ماه در ساعت ۰۰:۰۰ UTC روز اول ریست می‌شود.</p>\n\n            <figure class=\"az-chart\" id=\"azChart\">\n              <div class=\"az-chart-head\">\n                <div class=\"az-chart-legend\">\n                  <span class=\"az-chart-key\"><i class=\"dl\"></i>دانلود</span>\n                  <span class=\"az-chart-key\"><i class=\"ul\"></i>آپلود</span>\n                </div>\n                <span class=\"az-chart-range\" id=\"azChartRange\">۲۴ ساعت گذشته</span>\n              </div>\n              <div class=\"az-chart-body\">\n                <svg id=\"azChartSvg\" viewBox=\"0 0 720 160\" preserveAspectRatio=\"none\" role=\"img\" aria-label=\"نمودار مصرف ترافیک\"></svg>\n                <span class=\"az-chart-max\" id=\"azChartMax\"></span>\n                <div class=\"az-chart-empty\" id=\"azChartEmpty\">در حال جمع‌آوری داده…</div>\n              </div>\n              <div class=\"az-chart-axis\" id=\"azChartAxis\"></div>\n            </figure>\n\n            <div class=\"bku-limit\" id=\"bkuLimit\" hidden>\n              <div class=\"bku-limit-top\">\n                <span id=\"bkuLimitText\">&ndash;</span>\n                <span id=\"bkuLimitPct\">&ndash;</span>\n              </div>\n              <div class=\"bku-bar\"><div class=\"bku-bar-fill\" id=\"bkuBar\"></div></div>\n              <div class=\"bku-limit-msg\" id=\"bkuLimitMsg\"></div>\n            </div>\n\n            <div class=\"bku-cards\">\n              <div class=\"bku-card\">\n                <div class=\"bku-card-label\">امروز <span class=\"bku-muted\">(UTC)</span></div>\n                <div class=\"bku-card-total\" id=\"bkuDayTotal\" dir=\"ltr\">&ndash;</div>\n                <div class=\"bku-card-split\"><span>&uarr; <b id=\"bkuDayUp\" dir=\"ltr\">&ndash;</b></span><span>&darr; <b id=\"bkuDayDown\" dir=\"ltr\">&ndash;</b></span></div>\n              </div>\n              <div class=\"bku-card\">\n                <div class=\"bku-card-label\">این ماه <span class=\"bku-muted\" id=\"bkuMonthKey\"></span></div>\n                <div class=\"bku-card-total\" id=\"bkuMonthTotal\" dir=\"ltr\">&ndash;</div>\n                <div class=\"bku-card-split\"><span>&uarr; <b id=\"bkuMonthUp\" dir=\"ltr\">&ndash;</b></span><span>&darr; <b id=\"bkuMonthDown\" dir=\"ltr\">&ndash;</b></span></div>\n              </div>\n              <div class=\"bku-card\">\n                <div class=\"bku-card-label\">کل</div>\n                <div class=\"bku-card-total\" id=\"bkuAllTotal\" dir=\"ltr\">&ndash;</div>\n                <div class=\"bku-card-split\"><span>&uarr; <b id=\"bkuAllUp\" dir=\"ltr\">&ndash;</b></span><span>&darr; <b id=\"bkuAllDown\" dir=\"ltr\">&ndash;</b></span></div>\n              </div>\n            </div>\n\n            <div class=\"bku-table-wrap\">\n              <table class=\"bku-table\">\n                <thead>\n                  <tr><th>کانفیگ</th><th>لحظه‌ای</th><th>امروز</th><th>ماه &uarr;</th><th>ماه &darr;</th><th>جمع ماه</th><th>کل</th></tr>\n                </thead>\n                <tbody id=\"bkuRows\"></tbody>\n                <tfoot id=\"bkuFoot\"></tfoot>\n              </table>\n            </div>\n\n            <div class=\"bku-note\">\n              <b>فقط تخمینی است.</b> این شمارنده داخل پنل کار می‌کند (همه‌ی ترافیک کانفیگ‌ها، هر دو جهت). با «همگام‌سازی» عدد را با پنل میزبان مطابق کن.\n            </div>\n\n            <div class=\"bku-actions\">\n              <div class=\"bku-sync\">\n                <span>همگام‌سازی این ماه:</span>\n                <input id=\"bkuSyncGb\" type=\"number\" min=\"0\" step=\"0.01\" inputmode=\"decimal\" placeholder=\"GiB مصرف‌شده\" aria-label=\"گیگابایت مصرف‌شده این ماه\">\n                <button type=\"button\" id=\"bkuSyncBtn\" class=\"az-btn az-btn--sm\">ثبت</button>\n              </div>\n              <button type=\"button\" id=\"bkuResetBtn\" class=\"az-btn az-btn--danger az-btn--sm\">ریست شمارنده</button>\n            </div>\n            <div class=\"bku-foot-meta\" id=\"bkuMeta\"></div>\n          </section>\n\n          <section class=\"az-card\" id=\"azTopUsersCard\">\n            <div class=\"az-card-head\">\n              <div>\n                <h3 class=\"az-card-title-sm\">پرمصرف‌ترین کاربران</h3>\n                <p class=\"az-card-sub\">بر اساس مجموع آپلود و دانلود ثبت‌شده برای هر کاربر</p>\n              </div>\n              <a href=\"#/users\" data-page=\"users\" class=\"az-card-link\">مدیریت کاربران ←</a>\n            </div>\n            <div id=\"azTopUsersList\" class=\"az-top-users\"><p class=\"az-card-sub\">در حال بارگذاری…</p></div>\n          </section>\n        </div>\n\n        <!-- ================= VIEW: PROTOCOLS & POWER TUNING (Connections tab) ================= -->\n        <div id=\"viewProtocols\" class=\"view-page\">\n          <nav class=\"az-conn-tabs\" aria-label=\"بخش‌های اتصال\">\n            <a href=\"#/nodes\" class=\"az-conn-tab\" data-page=\"nodes\">کانفیگ‌ها</a>\n            <a href=\"#/protocols\" class=\"az-conn-tab on\" data-page=\"protocols\">پروتکل‌ها و پیشرفته</a>\n            <a href=\"#/subs\" class=\"az-conn-tab\" data-page=\"subs\">لینک‌های اشتراک</a>\n          </nav>\n          <section class=\"az-card\">\n            <div class=\"az-card-head\">\n              <h2 class=\"az-card-title\">ویرایش پروتکل‌ها و قدرت کانفیگ‌ها</h2>\n              <div class=\"az-head-btns\">\n                <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm\" id=\"azpRestartBtn\">ری‌استارت موتورها</button>\n                <button type=\"button\" class=\"az-btn az-btn--danger az-btn--sm\" id=\"azpResetBtn\">بازنشانی پیش‌فرض</button>\n                <button type=\"button\" class=\"az-btn az-btn--primary az-btn--sm\" id=\"azpSaveBtn\">ذخیره و اعمال زنده</button>\n              </div>\n            </div>\n            <p class=\"az-card-sub\">همه‌ی پروتکل‌های قابل قطع به‌ازای کاربر، دامنه‌های Reality، تنظیمات TLS، آی‌پی‌های تمیز CDN، Fragment واقعی ضد فیلتر، Mux، مسیریابی، DNS و کانفیگ‌های دستی را زنده ویرایش کن.</p>\n\n            <div class=\"az-subtabs\" id=\"azpTabs\">\n              <button type=\"button\" class=\"az-subtab on\" data-ptab=\"enable\">پروتکل‌ها</button>\n              <button type=\"button\" class=\"az-subtab\" data-ptab=\"reality\">Reality Mesh</button>\n              <button type=\"button\" class=\"az-subtab\" data-ptab=\"tls\">TLS و آی‌پی تمیز</button>\n              <button type=\"button\" class=\"az-subtab\" data-ptab=\"dpi\">XHTTP و ضد فیلتر</button>\n              <button type=\"button\" class=\"az-subtab\" data-ptab=\"routing\">مسیریابی و DNS</button>\n              <button type=\"button\" class=\"az-subtab\" data-ptab=\"paths\">مسیرها</button>\n              <button type=\"button\" class=\"az-subtab\" data-ptab=\"custom\">کانفیگ‌های دستی</button>\n            </div>\n\n            <!-- Tab: Enable Protocols -->\n            <div class=\"azp-pane on\" data-ppane=\"enable\">\n              <div class=\"az-toggle-grid\" id=\"azpEnableGrid\"></div>\n              <div class=\"az-callout\" style=\"margin-top:14px\">\n                <span class=\"az-callout-ico\" style=\"color:var(--ink-3)\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><rect x=\"4\" y=\"10\" width=\"16\" height=\"10\" rx=\"2\"/><path d=\"M8 10V7a4 4 0 0 1 8 0v3\"/></svg></span>\n                <div><b>پروتکل‌های قفل‌شده (امنیت قطع کاربر):</b> پروتکل‌های دارای رمز مشترک مثل Shadowsocks و ShadowTLS یا نیازمند پورت UDP (Hysteria2 / TUIC / WireGuard) به صورت عمدی خاموش هستند تا قطع حجم و انقضای هر کاربر دقیق بماند. همچنین <b>VLESS-gRPC-TLS</b> و <b>Trojan-gRPC-TLS</b> هم‌زمان فعال نمی‌شوند (پورت مشترک ALPN h2).</div>\n              </div>\n            </div>\n\n            <!-- Tab: Reality Mesh -->\n            <div class=\"azp-pane\" data-ppane=\"reality\">\n              <div class=\"az-form-grid\">\n                <div class=\"az-field az-col-2\">\n                  <label>دامنه‌های هدف Reality (SNI Decoy — حداکثر ۶ مورد، هر خط یکی یا با کاما)</label>\n                  <textarea id=\"azpRealityTargets\" rows=\"4\" dir=\"ltr\" placeholder=\"www.microsoft.com&#10;www.samsung.com&#10;www.bing.com&#10;dl.google.com\"></textarea>\n                  <div class=\"az-preset-row\">\n                    <span class=\"az-mini-lbl\">پیشنهادی:</span>\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-sni-preset=\"www.microsoft.com\">microsoft.com</button>\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-sni-preset=\"www.samsung.com\">samsung.com</button>\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-sni-preset=\"www.bing.com\">bing.com</button>\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-sni-preset=\"dl.google.com\">dl.google.com</button>\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-sni-preset=\"www.cloudflare.com\">cloudflare.com</button>\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-sni-preset=\"www.apple.com\">apple.com</button>\n                  </div>\n                </div>\n                <div class=\"az-field\">\n                  <label>پورت هدف Reality</label>\n                  <input type=\"number\" id=\"azpRealityPort\" min=\"1\" max=\"65535\" dir=\"ltr\" value=\"443\">\n                </div>\n                <div class=\"az-field\">\n                  <label>اثرانگشت uTLS</label>\n                  <select id=\"azpRealityFp\">\n                    <option value=\"rotate\">چرخش خودکار (بهترین ضد تشخیص)</option>\n                    <option value=\"chrome\">chrome</option>\n                    <option value=\"safari\">safari</option>\n                    <option value=\"firefox\">firefox</option>\n                    <option value=\"edge\">edge</option>\n                    <option value=\"ios\">ios</option>\n                    <option value=\"android\">android</option>\n                    <option value=\"random\">random</option>\n                  </select>\n                </div>\n                <div class=\"az-field\">\n                  <label>Flow</label>\n                  <select id=\"azpRealityFlow\">\n                    <option value=\"xtls-rprx-vision\">xtls-rprx-vision (پیشنهادی)</option>\n                    <option value=\"\">بدون flow</option>\n                  </select>\n                </div>\n                <div class=\"az-field\">\n                  <label>SpiderX</label>\n                  <input type=\"text\" id=\"azpRealitySpiderX\" dir=\"ltr\" placeholder=\"/\">\n                </div>\n              </div>\n\n              <div class=\"az-info-box\" id=\"azpRealityKeysBox\">\n                <div class=\"az-info-row\"><span>کلید عمومی (pbk):</span><code id=\"azpRealityPbk\" dir=\"ltr\">—</code><button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" id=\"azpCopyPbk\">کپی</button></div>\n                <div class=\"az-info-row\"><span>Short IDs:</span><code id=\"azpRealitySids\" dir=\"ltr\">—</code></div>\n                <div class=\"az-inline-btns\">\n                  <button type=\"button\" class=\"az-btn az-btn--soft az-btn--sm\" id=\"azpProbeSniBtn\">تست واقعی TLS 1.3 روی SNIها</button>\n                  <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm\" id=\"azpRotateSidsBtn\">چرخاندن Short IDs</button>\n                  <button type=\"button\" class=\"az-btn az-btn--danger az-btn--sm\" id=\"azpRegenRealityBtn\">ساخت کلید جدید Reality</button>\n                </div>\n                <div id=\"azpSniResults\" class=\"az-sni-res\" hidden></div>\n              </div>\n            </div>\n\n            <!-- Tab: TLS & Clean Hosts -->\n            <div class=\"azp-pane\" data-ppane=\"tls\">\n              <div class=\"az-form-grid\">\n                <div class=\"az-field\">\n                  <label>بازنویسی SNI (خالی = خودکار)</label>\n                  <input type=\"text\" id=\"azpTlsSni\" dir=\"ltr\" placeholder=\"example.com\">\n                </div>\n                <div class=\"az-field\">\n                  <label>بازنویسی هدر Host (WS/XHTTP)</label>\n                  <input type=\"text\" id=\"azpTlsHost\" dir=\"ltr\" placeholder=\"example.com\">\n                </div>\n                <div class=\"az-field\">\n                  <label>uTLS Fingerprint (لینک‌های TLS)</label>\n                  <select id=\"azpTlsFp\">\n                    <option value=\"chrome\">chrome</option>\n                    <option value=\"firefox\">firefox</option>\n                    <option value=\"safari\">safari</option>\n                    <option value=\"edge\">edge</option>\n                    <option value=\"ios\">ios</option>\n                    <option value=\"android\">android</option>\n                    <option value=\"random\">random</option>\n                    <option value=\"randomized\">randomized</option>\n                    <option value=\"360\">360</option>\n                    <option value=\"qq\">qq</option>\n                    <option value=\"\">غیرفعال</option>\n                  </select>\n                </div>\n                <div class=\"az-field\">\n                  <label>ALPN (با کاما جدا شود)</label>\n                  <input type=\"text\" id=\"azpTlsAlpn\" dir=\"ltr\" placeholder=\"http/1.1\">\n                </div>\n                <div class=\"az-field az-col-2\">\n                  <label>Cipher Suites سفارشی TLS (با کاما جدا شود — خالی = پیش‌فرض)</label>\n                  <input type=\"text\" id=\"azpTlsCiphers\" dir=\"ltr\" placeholder=\"TLS_AES_256_GCM_SHA384,TLS_AES_128_GCM_SHA256\">\n                </div>\n                <div class=\"az-field\">\n                  <label>آدرس خروجی لینک‌ها (overrideHost)</label>\n                  <input type=\"text\" id=\"azpExportHost\" dir=\"ltr\" placeholder=\"خالی = خودکار (یا آی‌پی تمیز / دامنه)\">\n                </div>\n                <div class=\"az-field\">\n                  <label>پورت خروجی لینک‌ها (۰ = خودکار)</label>\n                  <input type=\"number\" id=\"azpExportPort\" min=\"0\" max=\"65535\" dir=\"ltr\" value=\"0\">\n                </div>\n                <div class=\"az-field\">\n                  <label>حداقل نسخه TLS</label>\n                  <select id=\"azpTlsMin\"><option value=\"1.2\">1.2</option><option value=\"1.3\">1.3</option></select>\n                </div>\n                <div class=\"az-field\">\n                  <label>حداکثر نسخه TLS</label>\n                  <select id=\"azpTlsMax\"><option value=\"1.3\">1.3</option><option value=\"1.2\">1.2</option></select>\n                </div>\n                <div class=\"az-field az-col-2\">\n                  <label>آدرس پایه لینک اشتراک (Sub Base URL — اختیاری)</label>\n                  <input type=\"text\" id=\"azpSubBaseUrl\" dir=\"ltr\" placeholder=\"https://sub.example.com\">\n                </div>\n              </div>\n\n              <div class=\"az-toggle-grid az-toggle-grid--compact\" style=\"margin-top:12px\">\n                <label class=\"az-switch-card\"><span><b>فقط کانفیگ‌های رمزنگاری‌شده</b><small>مخفی‌سازی لینک‌های بدون TLS در خروجی اشتراک</small></span><input type=\"checkbox\" id=\"azpEncOnly\"><i></i></label>\n                <label class=\"az-switch-card\"><span><b>Pin کردن گواهی Self-Signed (pcs)</b><small>لازم برای Xray ≥ 26.2 و امنیت بیشتر</small></span><input type=\"checkbox\" id=\"azpPcsPin\"><i></i></label>\n                <label class=\"az-switch-card\"><span><b>افزودن allowInsecure=1</b><small>فقط برای کلاینت‌های قدیمی‌تر (غیرضروری با pcs)</small></span><input type=\"checkbox\" id=\"azpAllowInsec\"><i></i></label>\n              </div>\n\n              <div class=\"az-subsec\">\n                <div class=\"az-subsec-head\">\n                  <h4>فرمت‌های خروجی فعال در صفحه ساب</h4>\n                </div>\n                <div class=\"az-inline-checks\">\n                  <label class=\"az-check\"><input type=\"checkbox\" id=\"azpFmtBase64\"> Base64</label>\n                  <label class=\"az-check\"><input type=\"checkbox\" id=\"azpFmtClash\"> Clash Meta</label>\n                  <label class=\"az-check\"><input type=\"checkbox\" id=\"azpFmtSb\"> Sing-box</label>\n                  <label class=\"az-check\"><input type=\"checkbox\" id=\"azpFmtXray\"> Xray ضد فیلتر</label>\n                </div>\n                <div class=\"az-toggle-grid az-toggle-grid--compact\" style=\"margin-top:10px\">\n                  <label class=\"az-switch-card\"><span><b>فرمت قدیمی خروجی Xray (vnext)</b><small>برای هسته‌های Xray قدیمی‌تر از 26.12؛ خاموش = فرمت جدید flat سازگار با Xray 26+</small></span><input type=\"checkbox\" id=\"azpXrayLegacy\"><i></i></label>\n                </div>\n              </div>\n\n              <div class=\"az-subsec\">\n                <div class=\"az-subsec-head\">\n                  <h4>آی‌پی‌های تمیز CDN / دامنه‌های کمکی (Multi-Host Cloning)</h4>\n                  <small>برای هر آدرس، از کانفیگ‌های TLS (WS / XHTTP / gRPC) یک نسخه اضافه با حفظ SNI اصلی ساخته می‌شود.</small>\n                </div>\n                <div id=\"azpCleanHostsList\" class=\"az-repeat-list\"></div>\n                <div class=\"az-add-row\">\n                  <input type=\"text\" id=\"azpNewChHost\" dir=\"ltr\" placeholder=\"مثلاً 104.18.x.x یا cdn.example.com\">\n                  <input type=\"number\" id=\"azpNewChPort\" dir=\"ltr\" min=\"0\" max=\"65535\" placeholder=\"پورت (اختیاری)\" style=\"max-width:130px\">\n                  <input type=\"text\" id=\"azpNewChLabel\" placeholder=\"برچسب (مثلاً ایرانسل)\">\n                  <input type=\"text\" id=\"azpNewChSni\" dir=\"ltr\" placeholder=\"SNI (اختیاری)\">\n                  <button type=\"button\" class=\"az-btn az-btn--soft az-btn--sm\" id=\"azpAddCleanHost\">افزودن</button>\n                </div>\n              </div>\n            </div>\n\n            <!-- Tab: XHTTP & Anti-DPI -->\n            <div class=\"azp-pane\" data-ppane=\"dpi\">\n              <div class=\"az-subsec\" style=\"margin-top:0\">\n                <div class=\"az-subsec-head\">\n                  <h4>Fragment واقعی Xray (ضد DPI / SNI Filtering)</h4>\n                  <small>از طریق outbound واقعی <code>freedom + dialerProxy</code> در پروفایل Xray ضد فیلتر اعمال می‌شود.</small>\n                </div>\n                <div class=\"az-toggle-grid az-toggle-grid--compact\">\n                  <label class=\"az-switch-card\"><span><b>فعال‌سازی TLS Fragment</b><small>تکه‌تکه کردن ClientHello برای عبور از فیلترینگ SNI</small></span><input type=\"checkbox\" id=\"azpFragEnabled\"><i></i></label>\n                  <label class=\"az-switch-card\"><span><b>نویز UDP (Noises)</b><small>ارسال بسته‌های تصادفی برای مقاوم‌سازی بیشتر</small></span><input type=\"checkbox\" id=\"azpNoiseEnabled\"><i></i></label>\n                </div>\n                <div class=\"az-form-grid\" style=\"margin-top:10px\">\n                  <div class=\"az-field\">\n                    <label>بسته‌ها (Packets)</label>\n                    <select id=\"azpFragPackets\">\n                      <option value=\"tlshello\">tlshello (پیشنهادی)</option>\n                      <option value=\"1-3\">1-3</option>\n                      <option value=\"1-1\">1-1</option>\n                      <option value=\"tlshello,1-2\">tlshello,1-2</option>\n                    </select>\n                  </div>\n                  <div class=\"az-field\"><label>طول تکه (Length)</label><input type=\"text\" id=\"azpFragLength\" dir=\"ltr\" placeholder=\"100-200\"></div>\n                  <div class=\"az-field\"><label>فاصله زمانی ms (Interval)</label><input type=\"text\" id=\"azpFragInterval\" dir=\"ltr\" placeholder=\"10-20\"></div>\n                </div>\n              </div>\n\n              <div class=\"az-subsec\">\n                <div class=\"az-subsec-head\"><h4>تنظیمات پیشرفته XHTTP (Xray-core)</h4></div>\n                <div class=\"az-form-grid\">\n                  <div class=\"az-field\">\n                    <label>حالت XHTTP (Mode)</label>\n                    <select id=\"azpXhttpMode\">\n                      <option value=\"packet-up\">packet-up (سازگارترین)</option>\n                      <option value=\"auto\">auto</option>\n                      <option value=\"stream-up\">stream-up</option>\n                      <option value=\"stream-one\">stream-one</option>\n                    </select>\n                  </div>\n                  <div class=\"az-field\"><label>ALPN XHTTP</label><input type=\"text\" id=\"azpXhttpAlpn\" dir=\"ltr\" placeholder=\"h2\"></div>\n                  <div class=\"az-field\"><label>پدینگ ضد DPI (xPaddingBytes)</label><input type=\"text\" id=\"azpXhttpPad\" dir=\"ltr\" placeholder=\"100-1000\"></div>\n                  <div class=\"az-field\"><label>maxConcurrency (xmux)</label><input type=\"text\" id=\"azpXhttpConc\" dir=\"ltr\" placeholder=\"16-32\"></div>\n                  <div class=\"az-field\"><label>scMaxEachPostBytes</label><input type=\"number\" id=\"azpXhttpMaxPost\" dir=\"ltr\" placeholder=\"1000000\"></div>\n                  <div class=\"az-field\"><label>scMinPostsIntervalMs</label><input type=\"number\" id=\"azpXhttpMinInt\" dir=\"ltr\" placeholder=\"30\"></div>\n                </div>\n                <div class=\"az-toggle-grid az-toggle-grid--compact\" style=\"margin-top:10px\">\n                  <label class=\"az-switch-card\"><span><b>XMux فعال</b><small>چندمسیرسازی پیشرفته در XHTTP</small></span><input type=\"checkbox\" id=\"azpXhttpXmux\"><i></i></label>\n                  <label class=\"az-switch-card\"><span><b>حذف هدر gRPC</b><small>noGRPCHeader برای شبیه‌سازی ترافیک وب</small></span><input type=\"checkbox\" id=\"azpXhttpNoGrpc\"><i></i></label>\n                </div>\n              </div>\n\n              <div class=\"az-subsec\">\n                <div class=\"az-subsec-head\"><h4>Multiplex (WS) و سوکت سرور</h4></div>\n                <div class=\"az-form-grid\">\n                  <div class=\"az-field\">\n                    <label>پروتکل Mux</label>\n                    <select id=\"azpMuxProto\"><option value=\"h2mux\">h2mux</option><option value=\"smux\">smux</option><option value=\"yamux\">yamux</option></select>\n                  </div>\n                  <div class=\"az-field\"><label>حداکثر stream در Mux</label><input type=\"number\" id=\"azpMuxStreams\" min=\"1\" max=\"64\" dir=\"ltr\"></div>\n                  <div class=\"az-field\"><label>WS Early Data (بایت)</label><input type=\"number\" id=\"azpWsEarly\" min=\"0\" max=\"65536\" dir=\"ltr\"></div>\n                  <div class=\"az-field\"><label>WS Heartbeat (ثانیه)</label><input type=\"number\" id=\"azpWsHeartbeat\" min=\"0\" max=\"300\" dir=\"ltr\" placeholder=\"30\"></div>\n                  <div class=\"az-field\"><label>gRPC Idle Timeout (ثانیه)</label><input type=\"number\" id=\"azpGrpcIdle\" min=\"10\" max=\"600\" dir=\"ltr\" placeholder=\"60\"></div>\n                  <div class=\"az-field\"><label>gRPC Health Timeout (ثانیه)</label><input type=\"number\" id=\"azpGrpcHealth\" min=\"5\" max=\"120\" dir=\"ltr\" placeholder=\"20\"></div>\n                  <div class=\"az-field\"><label>TCP KeepAlive Idle (ثانیه)</label><input type=\"number\" id=\"azpTcpKeepAlive\" min=\"10\" max=\"600\" dir=\"ltr\" placeholder=\"60\"></div>\n                  <div class=\"az-field\">\n                    <label>Congestion Control سرور</label>\n                    <select id=\"azpTcpCc\"><option value=\"bbr\">bbr (پیشنهادی)</option><option value=\"cubic\">cubic</option><option value=\"reno\">reno</option><option value=\"\">پیش‌فرض سیستم</option></select>\n                  </div>\n                </div>\n                <div class=\"az-toggle-grid az-toggle-grid--compact\" style=\"margin-top:10px\">\n                  <label class=\"az-switch-card\"><span><b>Multiplex فعال</b><small>خودکار روی Reality Vision و gRPC اعمال نمی‌شود</small></span><input type=\"checkbox\" id=\"azpMuxEnabled\"><i></i></label>\n                  <label class=\"az-switch-card\"><span><b>Mux Padding</b><small>مخفی‌سازی الگوی طول بسته‌ها</small></span><input type=\"checkbox\" id=\"azpMuxPadding\"><i></i></label>\n                  <label class=\"az-switch-card\"><span><b>TCP Fast Open</b><small>کاهش تأخیر اتصال اولیه</small></span><input type=\"checkbox\" id=\"azpTfo\"><i></i></label>\n                  <label class=\"az-switch-card\"><span><b>MPTCP</b><small>فقط روی کرنل‌های پشتیبان‌کننده</small></span><input type=\"checkbox\" id=\"azpMptcp\"><i></i></label>\n                </div>\n              </div>\n            </div>\n\n            <!-- Tab: Routing & DNS -->\n            <div class=\"azp-pane\" data-ppane=\"routing\">\n              <div class=\"az-form-grid\">\n                <div class=\"az-field az-col-2\">\n                  <label>حالت مسیریابی در پروفایل‌های Clash / Sing-box / Xray</label>\n                  <select id=\"azpRoutingMode\">\n                    <option value=\"global\">جهانی (همه ترافیک از پروکسی — بدون نیاز به فایل Geo)</option>\n                    <option value=\"private-bypass\">دور زدن شبکه داخلی / LAN (CIDR دقیق)</option>\n                    <option value=\"iran-bypass\">دور زدن دامنه‌های .ir و ایران (مناسب مصرف روزمره)</option>\n                    <option value=\"iran-adblock\">دور زدن ایران + مسدودسازی تبلیغات</option>\n                  </select>\n                </div>\n                <div class=\"az-field\">\n                  <label>حالت DNS کلاینت</label>\n                  <select id=\"azpDnsMode\">\n                    <option value=\"doh\">DoH (رمزنگاری HTTPS — پیشنهادی)</option>\n                    <option value=\"dot\">DoT (TLS)</option>\n                    <option value=\"udp\">UDP معمولی</option>\n                    <option value=\"local\">سیستم (Local)</option>\n                  </select>\n                </div>\n                <div class=\"az-field\">\n                  <label>DNS سرور اصلی کلاینت</label>\n                  <input type=\"text\" id=\"azpDnsServer\" dir=\"ltr\" placeholder=\"https://1.1.1.1/dns-query\">\n                </div>\n                <div class=\"az-field\">\n                  <label>DNS جایگزین (Fallback)</label>\n                  <input type=\"text\" id=\"azpDnsFallback\" dir=\"ltr\" placeholder=\"1.1.1.1\">\n                </div>\n                <div class=\"az-field\">\n                  <label>DNS داخلی سرور (sing-box)</label>\n                  <select id=\"azpServerDns\">\n                    <option value=\"local\">local (پایدارترین روی همه سرورها)</option>\n                    <option value=\"doh\">DoH (1.1.1.1 / 8.8.8.8)</option>\n                    <option value=\"udp\">UDP (1.1.1.1)</option>\n                  </select>\n                </div>\n              </div>\n              <div class=\"az-toggle-grid az-toggle-grid--compact\" style=\"margin-top:12px\">\n                <label class=\"az-switch-card\"><span><b>مسدودسازی تبلیغات (AdBlock)</b><small>رد کردن دامنه‌های تبلیغاتی در Clash و Xray</small></span><input type=\"checkbox\" id=\"azpBlockAds\"><i></i></label>\n                <label class=\"az-switch-card\"><span><b>مسدودسازی BitTorrent</b><small>جلوگیری از مصرف بی‌رویه و اخطار سرور</small></span><input type=\"checkbox\" id=\"azpBlockBt\"><i></i></label>\n                <label class=\"az-switch-card\"><span><b>مسدودسازی QUIC (UDP 443)</b><small>اجبار به HTTP/2+TLS در شبکه‌های با UDP محدود</small></span><input type=\"checkbox\" id=\"azpBlockQuic\"><i></i></label>\n              </div>\n            </div>\n\n            <!-- Tab: Custom Paths -->\n            <div class=\"azp-pane\" data-ppane=\"paths\">\n              <div class=\"az-callout\" style=\"margin-bottom:12px\">\n                <span class=\"az-callout-ico\" style=\"color:var(--accent)\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 7h10M18 7h2M4 12h4M12 12h8M4 17h12\"/><circle cx=\"16\" cy=\"7\" r=\"2\"/><circle cx=\"10\" cy=\"12\" r=\"2\"/><circle cx=\"18\" cy=\"17\" r=\"2\"/></svg></span>\n                <div><b>شخصی‌سازی مسیر پروتکل‌ها (ضد شناسایی):</b> هر مسیر باید با <code>/</code> شروع شود و با مسیر پنل یا مسیرهای رزروشده تداخل نداشته باشد. خالی گذاشتن هر فیلد = مسیر پیش‌فرض. بعد از ذخیره، موتورها و لینک‌های اشتراک فوراً با مسیرهای جدید بازسازی می‌شوند و کاربران باید ساب را آپدیت کنند. نام سرویس gRPC فقط شامل حروف، عدد، نقطه، خط تیره و زیرخط باشد.</div>\n              </div>\n              <div class=\"az-form-grid\">\n                <div class=\"az-field\"><label>مسیر VLESS WebSocket</label><input type=\"text\" id=\"azpPathVlessWs\" dir=\"ltr\" placeholder=\"/my-vless-ws\" autocomplete=\"off\"></div>\n                <div class=\"az-field\"><label>مسیر VMess WebSocket</label><input type=\"text\" id=\"azpPathVmessWs\" dir=\"ltr\" placeholder=\"/my-vmess-ws\" autocomplete=\"off\"></div>\n                <div class=\"az-field\"><label>مسیر Trojan WebSocket</label><input type=\"text\" id=\"azpPathTrojanWs\" dir=\"ltr\" placeholder=\"/my-trojan-ws\" autocomplete=\"off\"></div>\n                <div class=\"az-field\"><label>مسیر VLESS XHTTP (Xray)</label><input type=\"text\" id=\"azpPathXhttp\" dir=\"ltr\" placeholder=\"/my-xhttp\" autocomplete=\"off\"></div>\n                <div class=\"az-field\"><label>نام سرویس gRPC</label><input type=\"text\" id=\"azpPathGrpc\" dir=\"ltr\" placeholder=\"my-grpc-service\" autocomplete=\"off\"></div>\n              </div>\n              <div class=\"az-inline-btns\" style=\"margin-top:12px\">\n                <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm\" id=\"azpPathResetBtn\">بازگردانی مسیرهای پیش‌فرض</button>\n              </div>\n            </div>\n\n            <!-- Tab: Custom Nodes -->\n            <div class=\"azp-pane\" data-ppane=\"custom\">\n              <p class=\"az-card-sub\" style=\"margin-top:0\">لینک‌های خارجی یا دستی (<code>vless://</code>, <code>vmess://</code>, <code>trojan://</code>, <code>ss://</code>, <code>hy2://</code>, <code>tuic://</code>) را اضافه کن تا خودکار در همه اشتراک‌ها و صفحه ساب کاربران نمایش داده شوند.</p>\n              <div id=\"azpCustomList\" class=\"az-repeat-list\"></div>\n              <div class=\"az-form-grid\" style=\"margin-top:12px;padding:12px;border:1px dashed var(--line-2);border-radius:var(--r-md)\">\n                <div class=\"az-field\"><label>نام نمایشی (اختیاری)</label><input type=\"text\" id=\"azpNewCnName\" placeholder=\"مثلاً سرور آلمان کمکی\"></div>\n                <div class=\"az-field\"><label>یادداشت (اختیاری)</label><input type=\"text\" id=\"azpNewCnNote\" placeholder=\"مثلاً مناسب همراه اول\"></div>\n                <div class=\"az-field az-col-2\"><label>لینک کانفیگ (URI)</label><input type=\"text\" id=\"azpNewCnUri\" dir=\"ltr\" placeholder=\"vless://... یا vmess://... یا trojan://...\"></div>\n                <div class=\"az-col-2\"><button type=\"button\" class=\"az-btn az-btn--soft az-btn--sm\" id=\"azpAddCustomNode\">افزودن کانفیگ دستی</button></div>\n              </div>\n            </div>\n          </section>\n        </div>\n\n        <!-- ================= VIEW: BRANDING & SUB PAGE APPEARANCE (NEW) ================= -->\n        <div id=\"viewBranding\" class=\"view-page\">\n          <div class=\"az-split-preview\">\n            <section class=\"az-card\">\n              <div class=\"az-card-head\">\n                <h2 class=\"az-card-title\">مشخصات ظاهری ساب و پنل</h2>\n                <div class=\"az-head-btns\">\n                  <button type=\"button\" class=\"az-btn az-btn--danger az-btn--sm\" id=\"azbResetBtn\">بازنشانی</button>\n                  <button type=\"button\" class=\"az-btn az-btn--primary az-btn--sm\" id=\"azbSaveBtn\">ذخیره تغییرات</button>\n                </div>\n              </div>\n              <p class=\"az-card-sub\">تم، رنگ، نام سرویس، لوگو، اعلان، قالب نام کانفیگ‌ها و دکمه‌های صفحه اشتراک کاربران را با پیش‌نمایش زنده ویرایش کن.</p>\n\n              <div class=\"az-subtabs\" id=\"azbTabs\">\n                <button type=\"button\" class=\"az-subtab on\" data-btab=\"identity\">برند و متن</button>\n                <button type=\"button\" class=\"az-subtab\" data-btab=\"naming\">نام‌گذاری</button>\n                <button type=\"button\" class=\"az-subtab\" data-btab=\"style\">تم و رنگ</button>\n                <button type=\"button\" class=\"az-subtab\" data-btab=\"sections\">بخش‌ها</button>\n                <button type=\"button\" class=\"az-subtab\" data-btab=\"cores\">هسته‌ها</button>\n                <button type=\"button\" class=\"az-subtab\" data-btab=\"security\">امنیت و بکاپ</button>\n              </div>\n\n              <!-- Tab: Identity -->\n              <div class=\"azb-pane on\" data-bpane=\"identity\">\n                <div class=\"az-form-grid\">\n                  <div class=\"az-field\"><label>نام برند / سرویس</label><input type=\"text\" id=\"azbBrandName\" placeholder=\"AZ\"></div>\n                  <div class=\"az-field\"><label>عنوان تب مرورگر پنل</label><input type=\"text\" id=\"azbPanelTitle\" placeholder=\"AZ | پنل مدیریت\"></div>\n                  <div class=\"az-field az-col-2\"><label>شعار / توضیح کوتاه پنل</label><input type=\"text\" id=\"azbPanelTagline\" placeholder=\"مدیریت حرفه‌ای و بدون محدودیت\"></div>\n                  <div class=\"az-field\"><label>عنوان صفحه ساب (خالی = پرچم · برند · نام کاربر)</label><input type=\"text\" id=\"azbSubTitle\" placeholder=\"خودکار\"></div>\n                  <div class=\"az-field\"><label>بازه آپدیت ساب (ساعت)</label><input type=\"number\" id=\"azbUpdateInterval\" min=\"1\" max=\"168\" dir=\"ltr\" value=\"12\"></div>\n                  <div class=\"az-field\"><label>زیرعنوان صفحه ساب</label><input type=\"text\" id=\"azbSubSubtitle\" placeholder=\"اشتراک اختصاصی پرسرعت\"></div>\n                  <div class=\"az-field\"><label>حرف یا ایموجی لوگو</label><input type=\"text\" id=\"azbLogoText\" maxlength=\"6\" placeholder=\"AZ یا ⚡\"></div>\n                  <div class=\"az-field\"><label>آدرس تصویر لوگو (URL اختیاری)</label><input type=\"text\" id=\"azbLogoUrl\" dir=\"ltr\" placeholder=\"https://.../logo.png\"></div>\n                  <div class=\"az-field\"><label>لینک پشتیبانی (Support-Url)</label><input type=\"text\" id=\"azbSupportUrl\" dir=\"ltr\" placeholder=\"https://t.me/...\"></div>\n                  <div class=\"az-field\"><label>لینک کانال / دکمه</label><input type=\"text\" id=\"azbChannelUrl\" dir=\"ltr\" placeholder=\"https://t.me/...\"></div>\n                  <div class=\"az-field\"><label>متن دکمه کانال</label><input type=\"text\" id=\"azbChannelLabel\" placeholder=\"کانال تلگرام\"></div>\n                  <div class=\"az-field\"><label>متن فوتر صفحه ساب</label><input type=\"text\" id=\"azbFooterText\" placeholder=\"اختیاری\"></div>\n                  <div class=\"az-field az-col-2\">\n                    <label>پیام اعلان صفحه ساب و هدر <code>Announce</code> کلاینت‌ها</label>\n                    <textarea id=\"azbAnnouncement\" rows=\"2\" placeholder=\"مثلاً: سرور جدید با پینگ عالی اضافه شد!\"></textarea>\n                  </div>\n                  <div class=\"az-field\">\n                    <label>رنگ اعلان</label>\n                    <select id=\"azbAnnTone\"><option value=\"info\">آبی (اطلاع‌رسانی)</option><option value=\"ok\">سبز (موفق/مژده)</option><option value=\"warn\">زرد (هشدار)</option><option value=\"bad\">قرمز (مهم/فوری)</option></select>\n                  </div>\n                  <div class=\"az-field az-col-2\">\n                    <label>باکس راهنمای اتصال در صفحه ساب (اختیاری)</label>\n                    <textarea id=\"azbCustomNotice\" rows=\"2\" placeholder=\"مثلاً: در همراه اول از کانفیگ Reality و در ایرانسل از XHTTP استفاده کنید.\"></textarea>\n                  </div>\n                </div>\n              </div>\n\n              <!-- Tab: Custom Subscription & Config Naming -->\n              <div class=\"azb-pane\" data-bpane=\"naming\">\n                <div class=\"az-form-grid\">\n                  <div class=\"az-field az-col-2\">\n                    <label>قالب اسم ساب در اپلیکیشن‌ها (<code>Profile-Title</code> در v2rayNG / Hiddify / Clash)</label>\n                    <input type=\"text\" id=\"azbSubTitleTpl\" dir=\"ltr\" placeholder=\"{flag} {brand} {user} | 📦 {remaining} | ⏳ {days}\">\n                    <div class=\"az-preset-row\">\n                      <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-subtpl-tok=\"{flag}\">{flag}</button>\n                      <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-subtpl-tok=\"{brand}\">{brand}</button>\n                      <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-subtpl-tok=\"{user}\">{user}</button>\n                      <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-subtpl-tok=\"{subName}\">{subName}</button>\n                      <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-subtpl-tok=\"{remaining}\">{remaining}</button>\n                      <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-subtpl-tok=\"{quota}\">{quota}</button>\n                      <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-subtpl-tok=\"{days}\">{days}</button>\n                      <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-subtpl-tok=\"{percent}\">{percent}</button>\n                    </div>\n                    <div class=\"az-remark-preview\"><span>نمایش در کلاینت:</span><b id=\"azbSubTitlePreview\" dir=\"ltr\">—</b></div>\n                  </div>\n                  <div class=\"az-field\"><label>پیشوند پایه کانفیگ‌ها</label><input type=\"text\" id=\"azbNodePrefix\" placeholder=\"مثلاً ⚡ سرور آلمان - \"></div>\n                  <div class=\"az-field\"><label>قالب نام فایل دانلود اشتراک</label><input type=\"text\" id=\"azbSubFileTpl\" dir=\"ltr\" placeholder=\"{brand}-{user}\"></div>\n                  <div class=\"az-field az-col-2\">\n                    <label>قالب نام زنده کانفیگ‌ها (Remark Template)</label>\n                    <input type=\"text\" id=\"azbRemarkTpl\" dir=\"ltr\" placeholder=\"{flag} {brand} {user} | 📦 {remaining} | ⏳ {days} | {index}\">\n                    <div class=\"az-preset-row\">\n                      <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-tpl-tok=\"{flag}\">{flag}</button>\n                      <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-tpl-tok=\"{type}\">{type}</button>\n                      <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-tpl-tok=\"{index}\">{index}</button>\n                      <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-tpl-tok=\"{prefix}\">{prefix}</button>\n                      <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-tpl-tok=\"{brand}\">{brand}</button>\n                      <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-tpl-tok=\"{user}\">{user}</button>\n                      <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-tpl-tok=\"{subName}\">{subName}</button>\n                      <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-tpl-tok=\"{remaining}\">{remaining}</button>\n                      <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-tpl-tok=\"{used}\">{used}</button>\n                      <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-tpl-tok=\"{quota}\">{quota}</button>\n                      <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-tpl-tok=\"{days}\">{days}</button>\n                      <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-tpl-tok=\"{sni}\">{sni}</button>\n                      <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-tpl-tok=\"{clean}\">{clean}</button>\n                    </div>\n                    <div class=\"az-remark-preview\"><span>پیش‌نمایش:</span><b id=\"azbRemarkPreview\" dir=\"ltr\">—</b></div>\n                    <div class=\"az-live-preview-list\" id=\"azbLiveRemarkList\"></div>\n                  </div>\n                  <div class=\"az-field az-col-2\">\n                    <label class=\"az-switch-card\"><span><b>نمایش حجم و روز باقی‌مانده در نام کانفیگ‌ها</b><small>اگر خاموش باشد، نام سفارشی پروتکل و پیشوند همچنان اعمال می‌شوند</small></span><input type=\"checkbox\" id=\"azbUseLiveRemark\"><i></i></label>\n                  </div>\n                </div>\n                <div class=\"az-subsec\">\n                  <div class=\"az-subsec-head\" style=\"display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap\">\n                    <div>\n                      <h4>نام‌گذاری سفارشی هر پروتکل</h4>\n                      <small>برای هر نوع کانفیگ یک نام دلخواه فارسی یا انگلیسی بگذار؛ این نام جایگزین <code>{type}</code> می‌شود. (برای تغییر نام یک نود خاص هم می‌توانی از صفحه «کانفیگ‌ها» دکمه «نام» را بزنی.)</small>\n                    </div>\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" id=\"azbClearNodeNames\">پاک کردن همه</button>\n                  </div>\n                  <div class=\"az-name-grid\" id=\"azbProtoNamesGrid\"></div>\n                </div>\n              </div>\n\n              <!-- Tab: Theme & Color -->\n              <div class=\"azb-pane\" data-bpane=\"style\">\n                <div class=\"az-field\">\n                  <label>تم صفحه اشتراک (Subscriber Page)</label>\n                  <div class=\"az-theme-grid\" id=\"azbSubThemes\">\n                    <button type=\"button\" class=\"az-theme-card\" data-subtheme=\"obsidian\"><span style=\"background:linear-gradient(135deg,#0a0b0d,#181b22)\"></span><b>Obsidian</b></button>\n                    <button type=\"button\" class=\"az-theme-card\" data-subtheme=\"midnight\"><span style=\"background:linear-gradient(135deg,#070b14,#1c2d4f)\"></span><b>Midnight</b></button>\n                    <button type=\"button\" class=\"az-theme-card\" data-subtheme=\"emerald\"><span style=\"background:linear-gradient(135deg,#060d0b,#1b362d)\"></span><b>Emerald</b></button>\n                    <button type=\"button\" class=\"az-theme-card\" data-subtheme=\"ocean\"><span style=\"background:linear-gradient(135deg,#070d12,#1d364a)\"></span><b>Ocean</b></button>\n                    <button type=\"button\" class=\"az-theme-card\" data-subtheme=\"rose\"><span style=\"background:linear-gradient(135deg,#0e090c,#35222c)\"></span><b>Rose</b></button>\n                    <button type=\"button\" class=\"az-theme-card\" data-subtheme=\"sunset\"><span style=\"background:linear-gradient(135deg,#120b08,#3a2318)\"></span><b>Sunset</b></button>\n                    <button type=\"button\" class=\"az-theme-card\" data-subtheme=\"slate\"><span style=\"background:linear-gradient(135deg,#0b0f14,#233346)\"></span><b>Slate</b></button>\n                    <button type=\"button\" class=\"az-theme-card\" data-subtheme=\"light\"><span style=\"background:linear-gradient(135deg,#f4f6f9,#e2e8f0)\"></span><b>Light</b></button>\n                  </div>\n                </div>\n                <div class=\"az-form-grid\" style=\"margin-top:14px\">\n                  <div class=\"az-field\">\n                    <label>رنگ اصلی صفحه ساب</label>\n                    <div class=\"az-color-pick\">\n                      <input type=\"color\" id=\"azbSubAccentColor\" value=\"#5b8dd6\">\n                      <input type=\"text\" id=\"azbSubAccent\" dir=\"ltr\" value=\"#5b8dd6\">\n                    </div>\n                  </div>\n                  <div class=\"az-field\">\n                    <label>استایل کارت‌های صفحه ساب</label>\n                    <select id=\"azbCardStyle\">\n                      <option value=\"glass\">شیشه‌ای مدرن (Glass)</option>\n                      <option value=\"solid\">یکدست و مینیمال (Solid)</option>\n                      <option value=\"bordered\">خط‌دور ساده (Bordered)</option>\n                    </select>\n                  </div>\n                  <div class=\"az-field\">\n                    <label>تب پیش‌فرض در صفحه ساب</label>\n                    <select id=\"azbDefaultTab\">\n                      <option value=\"base\">Base64 (v2rayN/NG/Hiddify)</option>\n                      <option value=\"xray\">Xray ضد فیلتر (Fragment)</option>\n                      <option value=\"clash\">Clash Meta</option>\n                      <option value=\"sb\">Sing-box</option>\n                    </select>\n                  </div>\n                  <div class=\"az-field\">\n                    <label>رنگ پیش‌فرض پنل مدیریت</label>\n                    <select id=\"azbPanelAccent\">\n                      <option value=\"azure\">آبی اقیانوسی</option>\n                      <option value=\"cyan\">فیروزه‌ای</option>\n                      <option value=\"teal\">سبزآبی</option>\n                      <option value=\"emerald\">زمرد</option>\n                      <option value=\"amber\">کهربا</option>\n                      <option value=\"rose\">رز</option>\n                      <option value=\"violet\">بنفشه</option>\n                      <option value=\"indigo\">نیلی</option>\n                    </select>\n                  </div>\n                  <div class=\"az-field\">\n                    <label>تم پیش‌فرض پنل مدیریت</label>\n                    <select id=\"azbPanelTheme\">\n                      <option value=\"dark\">تیره (Obsidian)</option>\n                      <option value=\"light\">روشن (Daylight)</option>\n                    </select>\n                  </div>\n                  <div class=\"az-field\">\n                    <label>چیدمان پیش‌فرض پنل مدیریت</label>\n                    <select id=\"azbPanelDensity\">\n                      <option value=\"comfortable\">راحت</option>\n                      <option value=\"compact\">فشرده</option>\n                    </select>\n                  </div>\n                </div>\n                <div class=\"az-toggle-grid az-toggle-grid--compact\" style=\"margin-top:12px\">\n                  <label class=\"az-switch-card\"><span><b>نور پس‌زمینه متحرک پنل</b><small>خاموش کردن برای مصرف باتری کمتر روی موبایل</small></span><input type=\"checkbox\" id=\"azbPanelGlow\"><i></i></label>\n                </div>\n              </div>\n\n              <!-- Tab: Sections -->\n              <div class=\"azb-pane\" data-bpane=\"sections\">\n                <div class=\"az-toggle-grid az-toggle-grid--compact\">\n                  <label class=\"az-switch-card\"><span><b>گیج‌های دایره‌ای حجم و زمان</b></span><input type=\"checkbox\" id=\"azbShowGauges\"><i></i></label>\n                  <label class=\"az-switch-card\"><span><b>ردیف آمار سریع</b></span><input type=\"checkbox\" id=\"azbShowStats\"><i></i></label>\n                  <label class=\"az-switch-card\"><span><b>دکمه‌های ایمپورت تک‌کلیک</b><small>v2rayNG, Hiddify, Clash, Sing-box, Streisand</small></span><input type=\"checkbox\" id=\"azbShowImport\"><i></i></label>\n                  <label class=\"az-switch-card\"><span><b>کد QR درون‌صفحه (آفلاین)</b></span><input type=\"checkbox\" id=\"azbShowQr\"><i></i></label>\n                  <label class=\"az-switch-card\"><span><b>فهرست تک‌تک کانفیگ‌ها</b></span><input type=\"checkbox\" id=\"azbShowConfigs\"><i></i></label>\n                  <label class=\"az-switch-card\"><span><b>نمایش پینگ تست سلامت روی کانفیگ</b></span><input type=\"checkbox\" id=\"azbShowLatency\"><i></i></label>\n                  <label class=\"az-switch-card\"><span><b>دکمه کانال / پشتیبانی در هدر</b></span><input type=\"checkbox\" id=\"azbShowSupport\"><i></i></label>\n                  <label class=\"az-switch-card\"><span><b>بخش اپلیکیشن‌های پیشنهادی</b></span><input type=\"checkbox\" id=\"azbShowApps\"><i></i></label>\n                </div>\n                <div class=\"az-subsec\">\n                  <div class=\"az-subsec-head\"><h4>اپلیکیشن‌های نمایش‌داده‌شده در صفحه ساب</h4></div>\n                  <div class=\"az-inline-checks\" id=\"azbAppsChecks\">\n                    <label class=\"az-check\"><input type=\"checkbox\" data-app=\"v2rayng\" checked> v2rayNG</label>\n                    <label class=\"az-check\"><input type=\"checkbox\" data-app=\"v2rayn\" checked> v2rayN</label>\n                    <label class=\"az-check\"><input type=\"checkbox\" data-app=\"hiddify\" checked> Hiddify</label>\n                    <label class=\"az-check\"><input type=\"checkbox\" data-app=\"mihomo\" checked> Mihomo / Clash</label>\n                    <label class=\"az-check\"><input type=\"checkbox\" data-app=\"singbox\" checked> Sing-box</label>\n                    <label class=\"az-check\"><input type=\"checkbox\" data-app=\"streisand\" checked> Streisand</label>\n                  </div>\n                </div>\n              </div>\n\n              <!-- Tab: Security & Backup -->\n              <div class=\"azb-pane\" data-bpane=\"security\">\n                <div class=\"az-subsec\" style=\"margin-top:0\">\n                  <div class=\"az-subsec-head\"><h4>تغییر رمز عبور پنل</h4></div>\n                  <div class=\"az-form-grid\">\n                    <div class=\"az-field\"><label>رمز فعلی</label><input type=\"password\" id=\"azsCurPw\" dir=\"ltr\" autocomplete=\"current-password\"></div>\n                    <div class=\"az-field\"><label>رمز جدید (حداقل ۸ کاراکتر)</label><input type=\"password\" id=\"azsNewPw\" dir=\"ltr\" autocomplete=\"new-password\"></div>\n                  </div>\n                  <button type=\"button\" class=\"az-btn az-btn--soft az-btn--sm\" id=\"azsChangePwBtn\" style=\"margin-top:10px\">تغییر رمز</button>\n                </div>\n\n                <div class=\"az-subsec\">\n                  <div class=\"az-subsec-head\"><h4>توکن اشتراک مالک (SUB_TOKEN)</h4><small>چرخاندن توکن باعث از کار افتادن لینک‌های اشتراک قبلی مالک می‌شود.</small></div>\n                  <button type=\"button\" class=\"az-btn az-btn--danger az-btn--sm\" id=\"azsRotateTokBtn\">چرخاندن توکن مالک</button>\n                </div>\n\n                <div class=\"az-subsec\">\n                  <div class=\"az-subsec-head\"><h4>پشتیبان‌گیری و بازیابی تنظیمات</h4></div>\n                  <div class=\"az-inline-btns\">\n                    <a href=\"/az/api/backup\" id=\"azsBackupBtn\" class=\"az-btn az-btn--soft az-btn--sm\" download>دانلود بکاپ کامل (JSON)</a>\n                    <label class=\"az-btn az-btn--ghost az-btn--sm\" style=\"cursor:pointer\">\n                      <span>بازیابی تنظیمات از فایل</span>\n                      <input type=\"file\" id=\"azsRestoreFile\" accept=\".json,application/json\" hidden>\n                    </label>\n                  </div>\n                </div>\n              </div>\n\n              <!-- Tab: Core Updates (Section 7.1) -->\n              <div class=\"azb-pane\" data-bpane=\"cores\">\n                <div class=\"az-card-head\" style=\"margin-bottom:10px\">\n                  <div>\n                    <h3 class=\"az-card-title-sm\">مدیریت و به‌روزرسانی هسته‌ها</h3>\n                    <p class=\"az-card-sub\">بررسی خودکار روزانه از منابع رسمی GitHub، اعتبارسنجی اجباری SHA-256، تست کانفیگ قبل از تعویض و بازگشت خودکار در صورت خطا.</p>\n                  </div>\n                  <button type=\"button\" class=\"az-btn az-btn--soft az-btn--sm\" id=\"azCoresCheckBtn\">بررسی به‌روزرسانی</button>\n                </div>\n                <div id=\"azCoresProgress\" class=\"azc-prog\" hidden></div>\n                <div id=\"azCoresMeta\" class=\"az-card-sub\" style=\"margin-bottom:6px\">در حال خواندن وضعیت هسته‌ها…</div>\n                <div id=\"azCoresGrid\" class=\"azc-grid\"></div>\n                <div class=\"azc-hist\">\n                  <h4 style=\"font-size:15px;font-weight:800;margin-bottom:8px\">تاریخچه به‌روزرسانی‌ها</h4>\n                  <table>\n                    <thead><tr><th>هسته</th><th>تغییر نسخه</th><th>وضعیت</th><th>توضیح</th><th>زمان</th></tr></thead>\n                    <tbody id=\"azCoresHistory\"><tr><td colspan=\"5\" style=\"color:var(--ink-2)\">هنوز به‌روزرسانی ثبت نشده است.</td></tr></tbody>\n                  </table>\n                </div>\n              </div>\n            </section>\n\n            <!-- Live Preview Column -->\n            <aside class=\"az-card az-preview-card\">\n              <div class=\"az-card-head\">\n                <h3 class=\"az-card-title\">پیش‌نمایش زنده صفحه ساب</h3>\n                <div class=\"az-seg az-seg--sm\" id=\"azbPreviewMode\">\n                  <button type=\"button\" data-pm=\"mobile\" class=\"on\">موبایل</button>\n                  <button type=\"button\" data-pm=\"desktop\">دسکتاپ</button>\n                </div>\n              </div>\n              <div class=\"az-preview-shell is-mobile\" id=\"azbPreviewShell\">\n                <div class=\"az-device-frame\">\n                  <div class=\"az-device-notch\" aria-hidden=\"true\"></div>\n                  <div class=\"az-browser-bar\" aria-hidden=\"true\"><i></i><i></i><i></i><span>/u/preview</span></div>\n                  <iframe id=\"azbPreviewFrame\" title=\"پیش‌نمایش صفحه اشتراک\"></iframe>\n                </div>\n              </div>\n            </aside>\n          </div>\n        </div>\n\n        <!-- ================= VIEW: USERS ================= -->\n        <div id=\"viewUsers\" class=\"view-page\">\n          <section class=\"az-card azu\">\n            <div class=\"az-card-head\">\n              <h2 class=\"az-card-title\">مدیریت کاربران</h2>\n              <div class=\"az-head-btns\">\n                <span class=\"azu-meter-pill\" id=\"azuMeterPill\" hidden></span>\n                <span class=\"az-live-pill\"><span class=\"az-dot ok\"></span><span id=\"azuCount\">۰ کاربر</span></span>\n              </div>\n            </div>\n            <p class=\"az-card-sub\">\n              برای هر نفر یک کانفیگ و لینک اشتراک اختصاصی بساز. حجم مصرفی روی همه‌ی پروتکل‌ها (شامل Reality، XHTTP، gRPC، WS و TUIC) دقیق شمرده می‌شود و با رسیدن به سقف یا انقضا، دسترسی فوراً قطع می‌شود.\n            </p>\n\n            <div class=\"azu-stats\" id=\"azuStats\"></div>\n\n            <section class=\"az-user-insight\" id=\"azUserInsight\" aria-live=\"polite\">\n              <div class=\"az-user-insight__copy\">\n                <strong>مرکز کنترل سهمیه و انقضا</strong>\n                <span>در حال همگام‌سازی وضعیت کاربران…</span>\n              </div>\n            </section>\n\n            <div class=\"azu-toolbar\" id=\"azuToolbar\">\n              <label class=\"azu-select azu-select-all\" title=\"انتخاب همه‌ی کاربران قابل نمایش\">\n                <input type=\"checkbox\" id=\"azuSelectAll\">\n                <span></span>\n              </label>\n              <div class=\"azu-search\">\n                <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"><circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m20 20-3.2-3.2\"/></svg>\n                <input id=\"azuSearch\" type=\"search\" placeholder=\"جستجوی نام، یادداشت، UUID یا توکن…\">\n              </div>\n              <select id=\"azuFilter\" aria-label=\"فیلتر وضعیت\">\n                <option value=\"all\">همه</option>\n                <option value=\"active\">فعال</option>\n                <option value=\"online\">آنلاین</option>\n                <option value=\"soon\">نزدیک انقضا</option>\n                <option value=\"low\">مصرف بالای ۸۰٪</option>\n                <option value=\"over\">اتمام حجم</option>\n                <option value=\"expired\">منقضی</option>\n                <option value=\"inactive\">قطع‌شده / غیرفعال</option>\n              </select>\n              <select id=\"azuSort\" aria-label=\"مرتب‌سازی\">\n                <option value=\"created\">جدیدترین</option>\n                <option value=\"name\">نام</option>\n                <option value=\"usage\">بیشترین مصرف</option>\n                <option value=\"percent\">بالاترین درصد مصرف</option>\n                <option value=\"expiry\">نزدیک‌ترین انقضا</option>\n                <option value=\"online\">آخرین اتصال</option>\n              </select>\n              <div class=\"azu-toolbar-actions\">\n                <button type=\"button\" id=\"azuNewBtn\" class=\"az-btn az-btn--primary az-btn--sm\">کاربر جدید</button>\n                <button type=\"button\" id=\"azuImportBtn\" class=\"az-btn az-btn--ghost az-btn--sm\" title=\"بازیابی یا واردسازی گروهی از فایل JSON\">واردسازی</button>\n                <input type=\"file\" id=\"azuImportFile\" accept=\".json,application/json\" hidden>\n                <a class=\"az-btn az-btn--ghost az-btn--sm\" id=\"azuExportJson\" href=\"#\" download>JSON</a>\n                <a class=\"az-btn az-btn--ghost az-btn--sm\" id=\"azuExportCsv\" href=\"#\" download>CSV</a>\n              </div>\n            </div>\n\n            <div class=\"azu-bulk\" id=\"azuBulk\" hidden aria-live=\"polite\">\n              <span class=\"azu-bulk-count\"><b id=\"azuSelectedCount\">۰</b> کاربر انتخاب شده</span>\n              <div class=\"azu-bulk-actions\">\n                <button type=\"button\" data-bulk=\"enable\">فعال‌سازی</button>\n                <button type=\"button\" data-bulk=\"disable\">غیرفعال‌سازی</button>\n                <button type=\"button\" data-bulk=\"addQuota10\">+۱۰GB</button>\n                <button type=\"button\" data-bulk=\"extendDays30\">+۳۰ روز</button>\n                <button type=\"button\" data-bulk=\"kick\">قطع اتصال</button>\n                <button type=\"button\" data-bulk=\"reset\">ریست مصرف</button>\n                <button type=\"button\" data-bulk=\"delete\" class=\"danger\">حذف</button>\n                <button type=\"button\" data-bulk=\"clear\" class=\"muted\">لغو انتخاب</button>\n              </div>\n            </div>\n\n            <div class=\"azu-sheet-backdrop\" id=\"azuSheetBackdrop\" hidden></div>\n            <aside class=\"azu-form azu-sheet\" id=\"azuForm\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"azuSheetTitle\" hidden>\n              <div class=\"azu-sheet-head\">\n                <div>\n                  <h3 id=\"azuSheetTitle\">کاربر جدید</h3>\n                  <small id=\"azuSheetSub\">حجم و تاریخ انقضا را تنظیم کنید تا لینک اختصاصی ساخته شود.</small>\n                </div>\n                <button type=\"button\" class=\"btn-close-modal\" id=\"azuSheetCloseBtn\" aria-label=\"بستن\">&times;</button>\n              </div>\n              <div class=\"azu-sheet-body\">\n                <div class=\"azu-field\"><label for=\"azuName\">نام کاربر</label><input id=\"azuName\" type=\"text\" maxlength=\"48\" placeholder=\"مثلاً سارا\"></div>\n                <div class=\"azu-field\">\n                  <label for=\"azuQuota\">حجم (گیگابایت)</label>\n                  <input id=\"azuQuota\" type=\"text\" inputmode=\"decimal\" dir=\"ltr\" placeholder=\"۰ یا خالی = نامحدود\">\n                  <div class=\"azj-quick azu-quota-quick\">\n                    <button type=\"button\" data-setquota=\"0\">نامحدود</button>\n                    <button type=\"button\" data-setquota=\"10\">۱۰GB</button>\n                    <button type=\"button\" data-setquota=\"25\">۲۵GB</button>\n                    <button type=\"button\" data-setquota=\"50\">۵۰GB</button>\n                    <button type=\"button\" data-setquota=\"100\">۱۰۰GB</button>\n                    <button type=\"button\" data-setquota=\"200\">۲۰۰GB</button>\n                  </div>\n                </div>\n                <div class=\"azu-field azu-field-wide\">\n                  <label>تاریخ انقضا (شمسی)</label>\n                  <div class=\"azj-picker\" id=\"azuExpiryPicker\">\n                    <select id=\"azjYear\" aria-label=\"سال\"></select>\n                    <select id=\"azjMonth\" aria-label=\"ماه\"></select>\n                    <select id=\"azjDay\" aria-label=\"روز\"></select>\n                    <button type=\"button\" class=\"azj-clear\" id=\"azjClear\" title=\"بدون انقضا\">پاک کردن</button>\n                  </div>\n                  <div class=\"azj-quick\">\n                    <button type=\"button\" data-addays=\"7\">+۷ روز</button>\n                    <button type=\"button\" data-addays=\"30\">+۳۰ روز</button>\n                    <button type=\"button\" data-addays=\"90\">+۹۰ روز</button>\n                    <button type=\"button\" data-addays=\"365\">+۱ سال</button>\n                  </div>\n                  <div class=\"azj-preview\" id=\"azjPreview\"></div>\n                </div>\n                <div class=\"azu-field\"><label for=\"azuNote\">یادداشت (اختیاری)</label><input id=\"azuNote\" type=\"text\" maxlength=\"160\" placeholder=\"شماره تماس / پلن\"></div>\n                <div class=\"azu-field\"><label for=\"azuSubName\">اسم ساب اختصاصی (اختیاری)</label><input id=\"azuSubName\" type=\"text\" maxlength=\"64\" placeholder=\"مثلاً اشتراک ویژه سارا\"></div>\n                <div class=\"azu-field\"><label for=\"azuPrefix\">پیشوند کانفیگ اختصاصی (اختیاری)</label><input id=\"azuPrefix\" type=\"text\" maxlength=\"48\" placeholder=\"مثلاً VIP - \"></div>\n                <div class=\"azu-field azu-field-toggle\">\n                  <label class=\"az-switch-card azu-inline-switch\">\n                    <span><b>وضعیت دسترسی</b><small>کاربر مجاز به اتصال است</small></span>\n                    <input type=\"checkbox\" id=\"azuEnabled\" checked><i></i>\n                  </label>\n                </div>\n                <div class=\"azu-form-error\" id=\"azuFormError\" hidden role=\"alert\"></div>\n              </div>\n              <div class=\"azu-form-actions\">\n                <button type=\"button\" id=\"azuCreateBtn\" class=\"az-btn az-btn--primary\">ساخت کاربر</button>\n                <button type=\"button\" id=\"azuCancelBtn\" class=\"az-btn az-btn--ghost\">انصراف</button>\n              </div>\n            </aside>\n\n            <div class=\"azu-list\" id=\"azuList\"></div>\n            <div class=\"azu-empty\" id=\"azuEmpty\">هنوز کاربری ساخته نشده — با دکمه‌ی «کاربر جدید» شروع کن.</div>\n\n            <!-- User Detail Side Sheet (click any user card) -->\n            <div class=\"azu-sheet-backdrop\" id=\"azuDetailBackdrop\" hidden></div>\n            <aside class=\"azu-sheet\" id=\"azuDetailSheet\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"azuDetailTitle\" hidden>\n              <div class=\"azu-sheet-head\">\n                <div>\n                  <h3 id=\"azuDetailTitle\">جزئیات کاربر</h3>\n                  <small id=\"azuDetailSub\">وضعیت اشتراک و عملیات سریع</small>\n                </div>\n                <button type=\"button\" class=\"btn-close-modal\" id=\"azuDetailCloseBtn\" aria-label=\"بستن\">&times;</button>\n              </div>\n              <div class=\"azu-sheet-body\" id=\"azuDetailBody\"></div>\n            </aside>\n          </section>\n        </div>\n\n        <!-- ================= VIEW: HEALTH & LOGS ================= -->\n        <div id=\"viewHealth\" class=\"view-page\">\n          <section class=\"az-card azh\">\n            <div class=\"az-card-head\">\n              <h2 class=\"az-card-title\">سلامت و کیفیت سرویس</h2>\n              <div class=\"az-head-btns\">\n                <span class=\"az-live-pill\" id=\"azhPill\"><span class=\"az-dot idle\"></span><span id=\"azhPillText\">در حال بررسی…</span></span>\n                <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm\" id=\"azhRestartBtn\">ری‌استارت موتورها</button>\n              </div>\n            </div>\n            <p class=\"az-card-sub\">موتورها، گواهی TLS، DNS، منابع سرور و تست واقعی هر کانفیگ با کلاینت واقعی.</p>\n\n            <div class=\"azh-top\">\n              <div class=\"azh-score is-untested\" id=\"azhScoreCard\">\n                <svg viewBox=\"0 0 120 120\" class=\"azh-ring\" aria-hidden=\"true\">\n                  <circle cx=\"60\" cy=\"60\" r=\"52\" class=\"azh-ring-bg\"></circle>\n                  <circle cx=\"60\" cy=\"60\" r=\"52\" class=\"azh-ring-fg\" id=\"azhRing\"></circle>\n                </svg>\n                <div class=\"azh-score-body\">\n                  <b id=\"azhScoreNum\">—</b>\n                  <small id=\"azhScoreLbl\">تست‌نشده</small>\n                </div>\n              </div>\n              <div style=\"flex:1;min-width:0\">\n                <div class=\"azh-facts\" id=\"azhFacts\"></div>\n                <p class=\"azh-status-explain\" id=\"azhExplain\">هنوز تستی انجام نشده است. با «تست همه» شروع کنید تا امتیاز کیفیت محاسبه شود.</p>\n              </div>\n            </div>\n\n            <div class=\"az-sys-grid\" id=\"azhSystem\"></div>\n            <div class=\"azh-warn\" id=\"azhWarn\" hidden></div>\n            <div class=\"azh-errors\" id=\"azhEngineErrors\" hidden></div>\n          </section>\n\n          <section class=\"az-card\">\n            <div class=\"az-card-head\">\n              <h2 class=\"az-card-title\">تست واقعی کانفیگ‌ها</h2>\n              <div class=\"azh-actions\">\n                <button type=\"button\" class=\"az-btn az-btn--soft az-btn--sm\" id=\"azhRun\">تست همه</button>\n                <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm\" id=\"azhRefresh\">به‌روزرسانی</button>\n              </div>\n            </div>\n            <p class=\"az-card-sub\">هر کانفیگ با یک کلاینت واقعی از همین سرور به پورت عمومی وصل می‌شود (sing-box و Xray برای XHTTP).</p>\n            <div class=\"azh-table-wrap\">\n              <table class=\"azh-table\">\n                <thead>\n                  <tr><th>کانفیگ</th><th>پروتکل</th><th>تأخیر</th><th>وضعیت</th></tr>\n                </thead>\n                <tbody id=\"azhRows\">\n                  <tr><td colspan=\"4\" class=\"azh-empty\">هنوز تستی انجام نشده است. با «تست همه» شروع کنید.</td></tr>\n                </tbody>\n              </table>\n            </div>\n            <div class=\"azh-foot\" id=\"azhFoot\"></div>\n          </section>\n\n          <section class=\"az-card\">\n            <div class=\"az-card-head\">\n              <h2 class=\"az-card-title\">لاگ زنده موتورها</h2>\n              <div class=\"az-head-btns\">\n                <div class=\"az-seg az-seg--sm\" id=\"azLogEngine\">\n                  <button type=\"button\" data-log=\"singbox\" class=\"on\">sing-box</button>\n                  <button type=\"button\" data-log=\"xray\">xray</button>\n                </div>\n                <button type=\"button\" class=\"az-btn az-btn--soft az-btn--sm\" id=\"azLogPause\" aria-pressed=\"false\">توقف زنده</button>\n                <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm\" id=\"azLogRefresh\">خواندن مجدد</button>\n              </div>\n            </div>\n            <div class=\"az-log-warn\" role=\"note\">توجه: لاگ‌ها ممکن است شامل آدرس IP یا اطلاعات فنی حساس باشند. پیش از اشتراک‌گذاری بررسی کنید.</div>\n            <div class=\"az-term\">\n              <div class=\"az-term-bar\">\n                <div class=\"az-term-dots\"><i></i><i></i><i></i><span id=\"azLogTitle\">sing-box.log</span></div>\n                <div class=\"az-term-tools\">\n                  <input type=\"search\" id=\"azLogSearch\" class=\"az-log-search\" placeholder=\"جستجو در لاگ…\" aria-label=\"جستجو در لاگ\">\n                  <div class=\"az-seg az-seg--sm\" id=\"azLogLevel\">\n                    <button type=\"button\" data-lvl=\"all\" class=\"on\">همه</button>\n                    <button type=\"button\" data-lvl=\"warn\">هشدار</button>\n                    <button type=\"button\" data-lvl=\"err\">خطا</button>\n                  </div>\n                  <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" id=\"azLogDownload\" style=\"color:#E2EAFF;border-color:rgba(255,255,255,.16)\">دانلود</button>\n                  <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" id=\"azLogCopy\" style=\"color:#E2EAFF;border-color:rgba(255,255,255,.16)\">کپی</button>\n                </div>\n              </div>\n              <pre class=\"az-logs\" id=\"azLogBox\" dir=\"ltr\">برای نمایش لاگ کلیک کنید…</pre>\n            </div>\n          </section>\n        </div>\n\n      </main>\n\n      <footer class=\"az-foot\">\n        <span id=\"azFootBrand\">AZ Panel</span>\n        <span class=\"az-foot-dot\"></span>\n        <span id=\"azFootTagline\">بدون محدودیت</span>\n      </footer>\n    </div>\n  </div>\n\n  <!-- Mobile bottom tab bar (4 main items + «بیشتر») -->\n  <nav class=\"az-tabs\" id=\"azTabs\" aria-label=\"ناوبری موبایل\">\n    <a href=\"#/home\" class=\"az-tab active\" data-page=\"home\">\n      <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 10.5 12 3l9 7.5\"/><path d=\"M5.5 9.5V20h13V9.5\"/></svg>\n      <span>خانه</span>\n    </a>\n    <a href=\"#/users\" class=\"az-tab\" data-page=\"users\">\n      <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"9\" cy=\"8\" r=\"3.2\"/><path d=\"M3.5 19.5c0-3 2.5-4.6 5.5-4.6s5.5 1.6 5.5 4.6\"/></svg>\n      <span>کاربران</span>\n    </a>\n    <a href=\"#/nodes\" class=\"az-tab\" data-page=\"nodes\">\n      <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"5\" rx=\"2\"/><rect x=\"3\" y=\"15\" width=\"18\" height=\"5\" rx=\"2\"/></svg>\n      <span>اتصال‌ها</span>\n    </a>\n    <a href=\"#/health\" class=\"az-tab\" data-page=\"health\">\n      <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 12h3.6l2.1-5.4 3 11 2.4-7.2 1.6 3.2H21\"/></svg>\n      <span>سلامت</span>\n    </a>\n    <button type=\"button\" class=\"az-tab\" id=\"azMobMoreBtn\" aria-label=\"منوی بیشتر\">\n      <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\"><circle cx=\"5\" cy=\"12\" r=\"1.4\"/><circle cx=\"12\" cy=\"12\" r=\"1.4\"/><circle cx=\"19\" cy=\"12\" r=\"1.4\"/></svg>\n      <span>بیشتر</span>\n    </button>\n  </nav>\n\n  <!-- QR modal -->\n  <div id=\"qrModal\" class=\"cinema-modal-backdrop\">\n    <div class=\"cinema-modal-box\">\n      <div class=\"modal-top\">\n        <h3 id=\"qrModalTitle\">اسکن کد QR</h3>\n        <button type=\"button\" class=\"btn-close-modal\" id=\"qrCloseBtn\">&times;</button>\n      </div>\n      <div class=\"modal-center\">\n        <div id=\"qrcodeWrapper\"></div>\n        <p class=\"qr-notice\">در v2rayN، v2rayNG، Hiddify یا Streisand اسکن کن (تولید آفلاین و امن).</p>\n      </div>\n    </div>\n  </div>\n\n  <!-- Rename Node Modal -->\n  <div id=\"renameNodeModal\" class=\"cinema-modal-backdrop\">\n    <div class=\"cinema-modal-box\">\n      <div class=\"modal-top\">\n        <h3>تغییر نام کانفیگ</h3>\n        <button type=\"button\" class=\"btn-close-modal\" id=\"rnCloseBtn\">&times;</button>\n      </div>\n      <div style=\"display:flex;flex-direction:column;gap:12px\">\n        <div class=\"az-remark-preview\" style=\"margin-top:0\"><span>کلید کانفیگ:</span><b id=\"rnNodeKey\" dir=\"ltr\">—</b></div>\n        <div class=\"az-field\">\n          <label>نام نمایشی سفارشی (خالی = بازگشت به نام پیش‌فرض)</label>\n          <input type=\"text\" id=\"rnNameInput\" maxlength=\"64\" placeholder=\"مثلاً 🚀 همراه اول پرسرعت\">\n        </div>\n        <div style=\"display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap\">\n          <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm\" id=\"rnResetBtn\">نام پیش‌فرض</button>\n          <button type=\"button\" class=\"az-btn az-btn--primary az-btn--sm\" id=\"rnSaveBtn\">ذخیره نام</button>\n        </div>\n      </div>\n    </div>\n  </div>\n\n  <!-- Node Detail / JSON Modal -->\n  <div id=\"nodeDetailModal\" class=\"cinema-modal-backdrop\">\n    <div class=\"cinema-modal-box az-modal-wide\">\n      <div class=\"modal-top\">\n        <h3 id=\"nodeDetailTitle\">جزئیات کانفیگ</h3>\n        <button type=\"button\" class=\"btn-close-modal\" id=\"nodeDetailCloseBtn\">&times;</button>\n      </div>\n      <div class=\"az-subtabs\" id=\"ndTabs\" style=\"margin-bottom:10px\">\n        <button type=\"button\" class=\"az-subtab on\" data-nd=\"uri\">URI</button>\n        <button type=\"button\" class=\"az-subtab\" data-nd=\"singbox\">Sing-box JSON</button>\n        <button type=\"button\" class=\"az-subtab\" data-nd=\"clash\">Clash</button>\n      </div>\n      <pre class=\"az-logs az-logs--detail\" id=\"nodeDetailCode\" dir=\"ltr\"></pre>\n      <div style=\"display:flex;gap:8px;justify-content:flex-end;margin-top:12px\">\n        <button type=\"button\" class=\"az-btn az-btn--primary az-btn--sm\" id=\"nodeDetailCopy\">کپی محتوا</button>\n      </div>\n    </div>\n  </div>\n\n  <!-- Command Palette (Ctrl/⌘ + K) -->\n  <div id=\"azCmdBackdrop\" class=\"az-cmd-backdrop\" role=\"dialog\" aria-modal=\"true\" aria-label=\"جستجوی سریع\">\n    <div class=\"az-cmd\">\n      <div class=\"az-cmd-search\">\n        <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m20 20-3.5-3.5\"/></svg>\n        <input type=\"text\" class=\"az-cmd-input\" id=\"azCmdInput\" placeholder=\"جستجو در صفحه‌ها و کارها…\" autocomplete=\"off\" spellcheck=\"false\" />\n        <span class=\"az-cmd-esc\">ESC</span>\n      </div>\n      <div class=\"az-cmd-list\" id=\"azCmdList\"></div>\n      <div class=\"az-cmd-foot\">\n        <span><span class=\"az-cmd-kbd\">↑↓</span>جابجایی</span>\n        <span><span class=\"az-cmd-kbd\">↵</span>انتخاب</span>\n        <span><span class=\"az-cmd-kbd\">ESC</span>بستن</span>\n      </div>\n    </div>\n  </div>\n\n  <!-- Floating Unsaved Changes Bar -->\n  <div id=\"azDirtyBar\" class=\"az-dirty-bar\" role=\"status\" aria-live=\"polite\">\n    <span class=\"az-dirty-msg\"><i></i>تغییرات ذخیره نشده</span>\n    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" id=\"azDirtyDiscard\">بازگردانی</button>\n    <button type=\"button\" class=\"az-btn az-btn--primary az-btn--sm\" id=\"azDirtySave\">ذخیره و اعمال</button>\n  </div>\n\n  <div id=\"bkToast\" class=\"cinema-toast\" aria-live=\"polite\" aria-atomic=\"false\"></div>\n\n  <script src=\"/az-assets/app.js?v=3.0.0-vivid1\"></script>\n</body>\n</html>\n",
  appCss: "/* ==========================================================================\n   AZ PANEL — V9 PRECISION DESIGN SYSTEM\n   Linear × Vercel Geist × Raycast aesthetic, built natively for Persian RTL.\n   Single-source semantic tokens, full Dark + Light modes, 8 accents, zero bloat.\n   ========================================================================== */\n\n@font-face {\n  font-family: \"Vazirmatn\";\n  font-style: normal;\n  font-weight: 400 500;\n  font-display: swap;\n  src: url(\"/az-assets/fonts/vazirmatn-arabic-400-normal.woff2\") format(\"woff2\");\n  unicode-range: U+0600-06FF, U+0750-077F, U+0870-088E, U+0890-0891, U+0898-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC, U+1EE00-1EEFF;\n}\n@font-face {\n  font-family: \"Vazirmatn\";\n  font-style: normal;\n  font-weight: 600 800;\n  font-display: swap;\n  src: url(\"/az-assets/fonts/vazirmatn-arabic-700-normal.woff2\") format(\"woff2\");\n  unicode-range: U+0600-06FF, U+0750-077F, U+0870-088E, U+0890-0891, U+0898-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC, U+1EE00-1EEFF;\n}\n@font-face {\n  font-family: \"Vazirmatn\";\n  font-style: normal;\n  font-weight: 400 500;\n  font-display: swap;\n  src: url(\"/az-assets/fonts/vazirmatn-latin-400-normal.woff2\") format(\"woff2\");\n  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;\n}\n@font-face {\n  font-family: \"Vazirmatn\";\n  font-style: normal;\n  font-weight: 600 800;\n  font-display: swap;\n  src: url(\"/az-assets/fonts/vazirmatn-latin-700-normal.woff2\") format(\"woff2\");\n  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;\n}\n\n/* AZ PANEL v3 — VIVID LIGHT-DEFAULT DESIGN SYSTEM\n   Light (#F2F9FF) default + Rich Navy Dark (#0A1230), Signature Gradient #12E2C8 -> #3DB2FF (#06222E ink) */\n\n:root,\nhtml[data-theme=\"light\"],\nbody[data-theme=\"light\"] {\n  --bg: #F2F9FF;\n  --bg-2: #E6F2FC;\n  --bg-elev: rgba(242, 249, 255, .94);\n  --surface: #FFFFFF;\n  --surface-2: #E6F4FF;\n  --surface-3: #D4EBFF;\n  --input-bg: #F0F7FF;\n\n  --line: rgba(14, 34, 56, .08);\n  --line-2: rgba(14, 34, 56, .13);\n  --line-3: rgba(14, 34, 56, .22);\n  --spec: rgba(255, 255, 255, .95);\n\n  --ink: #0E2238;\n  --ink-2: #47607D;\n  --ink-3: #4D6684;\n  --ink-4: #647C98;\n\n  --grad: linear-gradient(135deg, #12E2C8 0%, #3DB2FF 100%);\n  --grad-soft: linear-gradient(135deg, rgba(18, 226, 200, .14) 0%, rgba(61, 178, 255, .14) 100%);\n  --grad-ink: #06222E;\n\n  --turq: #12E2C8;\n  --turq-bg: #E2FBF7;\n  --blue: #3DB2FF;\n  --blue-bg: #E5F3FF;\n  --violet: #8B7CFF;\n  --violet-bg: #EFECFF;\n  --violet-line: rgba(139, 124, 255, .28);\n  --pink: #FF7AB6;\n  --pink-bg: #FFEBF4;\n\n  --accent: #12E2C8;\n  --accent-soft: #0369A1;\n  --accent-text: #0369A1;\n  --accent-ink: #06222E;\n  --accent-bg: #E2F7FB;\n  --accent-line: rgba(3, 105, 161, .22);\n\n  --ok: #0E7A4D;\n  --ok-solid: #22C983;\n  --ok-bg: #E3F9EF;\n  --ok-line: rgba(34, 201, 131, .30);\n  --warn: #8A5200;\n  --warn-solid: #FFB020;\n  --warn-bg: #FFF5DC;\n  --warn-line: rgba(255, 176, 32, .36);\n  --bad: #B02436;\n  --bad-solid: #FF5C6C;\n  --bad-bg: #FFEBEF;\n  --bad-line: rgba(255, 92, 108, .32);\n  --info: #0369A1;\n  --info-bg: #E5F3FF;\n  --info-line: rgba(61, 178, 255, .32);\n  --teal: #0A7B73;\n  --teal-bg: #E2FBF7;\n  --teal-line: rgba(18, 226, 200, .32);\n\n  --shadow-sm: 0 4px 14px -8px rgba(14, 34, 56, .12);\n  --shadow-card: 0 16px 40px -24px rgba(14, 34, 56, .16), 0 2px 6px rgba(14, 34, 56, .04);\n  --shadow-pop: 0 24px 60px -20px rgba(14, 34, 56, .24);\n  --pop-bg: #FFFFFF;\n  --dock-bg: rgba(255, 255, 255, .96);\n  --scrim: rgba(10, 18, 48, .38);\n  --dot-grid: transparent;\n  --log-bg: #0D1633;\n  --log-ink: #E6EEFF;\n  --chart-grid: rgba(14, 34, 56, .08);\n  --device-bezel: #1A2859;\n  --device-rim: rgba(14, 34, 56, .14);\n\n  --fa: \"Vazirmatn\", Tahoma, \"Segoe UI\", system-ui, sans-serif;\n  --mono: ui-monospace, \"SFMono-Regular\", Menlo, Consolas, monospace;\n\n  --r-xs: 10px;\n  --r-sm: 14px;\n  --r-md: 18px;\n  --r-lg: 22px;\n  --r-xl: 28px;\n\n  --shell-max: 1280px;\n  --side-w: 244px;\n  --side-w-fold: 72px;\n  --top-h: 64px;\n\n  --ease: cubic-bezier(.22, 1, .36, 1);\n  --fast: 180ms;\n  --base: 240ms;\n  --blur: blur(8px);\n  color-scheme: light;\n}\n\n/* Rich Navy Dark Theme (never grey!) */\nhtml[data-theme=\"dark\"],\nbody[data-theme=\"dark\"] {\n  --bg: #0A1230;\n  --bg-2: #080E27;\n  --bg-elev: rgba(10, 18, 48, .92);\n  --surface: #121D45;\n  --surface-2: #1A2859;\n  --surface-3: #22336F;\n  --input-bg: #1A2859;\n\n  --line: rgba(242, 247, 255, .09);\n  --line-2: rgba(242, 247, 255, .15);\n  --line-3: rgba(242, 247, 255, .24);\n  --spec: rgba(255, 255, 255, .04);\n\n  --ink: #F2F7FF;\n  --ink-2: #B4C3EA;\n  --ink-3: #99ACDC;\n  --ink-4: #7E92C6;\n\n  --grad: linear-gradient(135deg, #12E2C8 0%, #3DB2FF 100%);\n  --grad-soft: linear-gradient(135deg, rgba(18, 226, 200, .18) 0%, rgba(61, 178, 255, .18) 100%);\n  --grad-ink: #06222E;\n\n  --turq: #12E2C8;\n  --turq-bg: rgba(18, 226, 200, .14);\n  --blue: #3DB2FF;\n  --blue-bg: rgba(61, 178, 255, .14);\n  --violet: #8B7CFF;\n  --violet-bg: rgba(139, 124, 255, .18);\n  --violet-line: rgba(139, 124, 255, .36);\n  --pink: #FF7AB6;\n  --pink-bg: rgba(255, 122, 182, .16);\n\n  --accent: #12E2C8;\n  --accent-soft: #7FECE0;\n  --accent-text: #4CE8D6;\n  --accent-ink: #06222E;\n  --accent-bg: rgba(18, 226, 200, .16);\n  --accent-line: rgba(61, 178, 255, .36);\n\n  --ok: #5AE8A9;\n  --ok-solid: #22C983;\n  --ok-bg: rgba(34, 201, 131, .16);\n  --ok-line: rgba(34, 201, 131, .34);\n  --warn: #FFCA62;\n  --warn-solid: #FFB020;\n  --warn-bg: rgba(255, 176, 32, .16);\n  --warn-line: rgba(255, 176, 32, .36);\n  --bad: #FF8E99;\n  --bad-solid: #FF5C6C;\n  --bad-bg: rgba(255, 92, 108, .17);\n  --bad-line: rgba(255, 92, 108, .36);\n  --info: #78CBFF;\n  --info-bg: rgba(61, 178, 255, .16);\n  --info-line: rgba(61, 178, 255, .34);\n  --teal: #5CE8DC;\n  --teal-bg: rgba(18, 226, 200, .16);\n  --teal-line: rgba(18, 226, 200, .34);\n\n  --shadow-sm: 0 4px 14px -8px rgba(0, 0, 0, .4);\n  --shadow-card: 0 18px 44px -26px rgba(0, 0, 0, .62);\n  --shadow-pop: 0 24px 64px -22px rgba(0, 0, 0, .72);\n  --pop-bg: #121D45;\n  --dock-bg: rgba(18, 29, 69, .96);\n  --scrim: rgba(4, 8, 24, .68);\n  --dot-grid: transparent;\n  --log-bg: #070D22;\n  --log-ink: #E2EAFF;\n  --chart-grid: rgba(242, 247, 255, .09);\n  --device-bezel: #22336F;\n  --device-rim: rgba(242, 247, 255, .14);\n  color-scheme: dark;\n}\n\n/* Calibrated Accent Palettes (dark fill on dark mode / gentle fill + #06313B ink) */\nhtml[data-accent=\"azure\"], body[data-accent=\"azure\"] {\n  --accent: #7CC8F8; --accent-soft: #0C69A3; --accent-text: #7CC8F8; --accent-ink: #072A40;\n  --accent-bg: rgba(124, 200, 248, .18); --accent-line: rgba(124, 200, 248, .34);\n}\nhtml[data-accent=\"cyan\"], body[data-accent=\"cyan\"] {\n  --accent: #5FD4E8; --accent-soft: #9CE6F3; --accent-text: #5FD4E8; --accent-ink: #06313B;\n  --accent-bg: rgba(95, 212, 232, .16); --accent-line: rgba(95, 212, 232, .32);\n}\nhtml[data-theme=\"light\"][data-accent=\"cyan\"], body[data-theme=\"light\"][data-accent=\"cyan\"] {\n  --accent: #7ADCEB; --accent-soft: #0E7490; --accent-text: #0E7490; --accent-ink: #06313B;\n  --accent-bg: rgba(122, 220, 235, .24); --accent-line: rgba(14, 116, 144, .26);\n}\nhtml[data-theme=\"light\"][data-accent=\"azure\"], body[data-theme=\"light\"][data-accent=\"azure\"] {\n  --accent-text: #0C69A3;\n}\nhtml[data-accent=\"teal\"], body[data-accent=\"teal\"] {\n  --accent: #6FE3D2; --accent-soft: #0F766E; --accent-text: #6FE3D2; --accent-ink: #06332F;\n  --accent-bg: rgba(111, 227, 210, .16); --accent-line: rgba(111, 227, 210, .32);\n}\nhtml[data-theme=\"light\"][data-accent=\"teal\"], body[data-theme=\"light\"][data-accent=\"teal\"] {\n  --accent-text: #0F766E;\n}\nhtml[data-accent=\"emerald\"], body[data-accent=\"emerald\"] {\n  --accent: #6FE3B5; --accent-soft: #0F7659; --accent-text: #6FE3B5; --accent-ink: #063122;\n  --accent-bg: rgba(111, 227, 181, .16); --accent-line: rgba(111, 227, 181, .32);\n}\nhtml[data-theme=\"light\"][data-accent=\"emerald\"], body[data-theme=\"light\"][data-accent=\"emerald\"] {\n  --accent-text: #0F7659;\n}\nhtml[data-accent=\"amber\"], body[data-accent=\"amber\"] {\n  --accent: #F7C86A; --accent-soft: #9A5B06; --accent-text: #F7C86A; --accent-ink: #3B2304;\n  --accent-bg: rgba(247, 200, 106, .18); --accent-line: rgba(247, 200, 106, .34);\n}\nhtml[data-theme=\"light\"][data-accent=\"amber\"], body[data-theme=\"light\"][data-accent=\"amber\"] {\n  --accent-text: #9A5B06;\n}\nhtml[data-accent=\"rose\"], body[data-accent=\"rose\"] {\n  --accent: #F7A3B8; --accent-soft: #A83254; --accent-text: #F7A3B8; --accent-ink: #3B0E1D;\n  --accent-bg: rgba(247, 163, 184, .18); --accent-line: rgba(247, 163, 184, .34);\n}\nhtml[data-theme=\"light\"][data-accent=\"rose\"], body[data-theme=\"light\"][data-accent=\"rose\"] {\n  --accent-text: #A83254;\n}\nhtml[data-accent=\"violet\"], body[data-accent=\"violet\"] {\n  --accent: #B8B5F5; --accent-soft: #5B54B6; --accent-text: #B8B5F5; --accent-ink: #1F1B4A;\n  --accent-bg: rgba(184, 181, 245, .18); --accent-line: rgba(184, 181, 245, .34);\n}\nhtml[data-theme=\"light\"][data-accent=\"violet\"], body[data-theme=\"light\"][data-accent=\"violet\"] { --accent-text: #5B54B6; }\nhtml[data-accent=\"indigo\"], body[data-accent=\"indigo\"] {\n  --accent: #A5B4FC; --accent-soft: #4338CA; --accent-text: #A5B4FC; --accent-ink: #1E1B4B;\n  --accent-bg: rgba(165, 180, 252, .18); --accent-line: rgba(165, 180, 252, .34);\n}\nhtml[data-theme=\"light\"][data-accent=\"indigo\"], body[data-theme=\"light\"][data-accent=\"indigo\"] { --accent-text: #4338CA; }\n\n/* ==========================================================================\n   RESET & BASE\n   ========================================================================== */\n*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }\n[hidden] { display: none !important; }\n\nhtml, body { min-height: 100%; }\nbody {\n  background: var(--bg);\n  color: var(--ink);\n  font-family: var(--fa);\n  font-size: 15px;\n  line-height: 1.65;\n  font-variant-numeric: tabular-nums;\n  direction: rtl;\n  -webkit-font-smoothing: antialiased;\n  -moz-osx-font-smoothing: grayscale;\n  overflow-x: hidden;\n  transition: background var(--base) var(--ease), color var(--base) var(--ease);\n}\n\na { color: inherit; }\nbutton, input, select, textarea { font-family: inherit; color: inherit; }\nbutton { cursor: pointer; }\nimg, svg { max-width: 100%; }\n\ninput[dir=\"ltr\"]::placeholder,\ntextarea[dir=\"ltr\"]::placeholder {\n  font-family: var(--fa);\n  letter-spacing: 0;\n  direction: rtl;\n  text-align: right;\n}\n\nselect, option {\n  background-color: var(--surface);\n  color: var(--ink);\n}\n\n/* Custom sleek scrollbars */\n::-webkit-scrollbar { width: 8px; height: 8px; }\n::-webkit-scrollbar-track { background: transparent; }\n::-webkit-scrollbar-thumb { background: var(--line-2); border-radius: 99px; border: 2px solid transparent; background-clip: content-box; }\n::-webkit-scrollbar-thumb:hover { background: var(--line-3); background-clip: content-box; }\n\n/* Atmospheric Background */\n.az-bg {\n  position: fixed;\n  inset: 0;\n  z-index: 0;\n  pointer-events: none;\n  overflow: hidden;\n  background:\n    radial-gradient(880px 460px at 86% -12%, color-mix(in srgb, var(--accent) 16%, transparent), transparent 62%),\n    radial-gradient(720px 420px at 6% 108%, color-mix(in srgb, var(--violet) 10%, transparent), transparent 64%),\n    var(--bg);\n}\nhtml[data-theme=\"light\"] .az-bg {\n  background:\n    radial-gradient(820px 420px at 86% -10%, color-mix(in srgb, var(--accent) 11%, transparent), transparent 60%),\n    radial-gradient(640px 380px at 8% 104%, color-mix(in srgb, var(--violet) 7%, transparent), transparent 62%),\n    var(--bg);\n}\n.az-bg-grid {\n  position: absolute;\n  inset: 0;\n  background-image: radial-gradient(var(--dot-grid) 1px, transparent 1px);\n  background-size: 24px 24px;\n  mask-image: radial-gradient(ellipse 80% 70% at 50% 0%, #000 30%, transparent 90%);\n  -webkit-mask-image: radial-gradient(ellipse 80% 70% at 50% 0%, #000 30%, transparent 90%);\n}\nbody.az-no-glow .az-bg { background: var(--bg); }\nbody.az-no-glow .az-bg-grid { display: none; }\n\n/* ==========================================================================\n   APP SHELL & SIDEBAR\n   ========================================================================== */\n.az-shell {\n  position: relative;\n  z-index: 1;\n  display: grid;\n  grid-template-columns: var(--side-w) minmax(0, 1fr);\n  width: 100%;\n  max-width: var(--shell-max);\n  margin: 0 auto;\n  min-height: 100vh;\n  transition: grid-template-columns var(--base) var(--ease);\n}\nbody.az-folded .az-shell { grid-template-columns: var(--side-w-fold) minmax(0, 1fr); }\n\n.az-side {\n  position: sticky;\n  top: 0;\n  height: 100vh;\n  display: flex;\n  flex-direction: column;\n  padding: 14px 12px;\n  background: var(--bg-elev);\n  backdrop-filter: var(--blur);\n  -webkit-backdrop-filter: var(--blur);\n  border-inline-end: 1px solid var(--line);\n  z-index: 45;\n  transition: padding var(--base) var(--ease), transform var(--base) var(--ease);\n}\n\n.az-side-head {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 4px 4px 14px;\n  margin-bottom: 6px;\n  border-bottom: 1px solid var(--line);\n}\n.az-side-brand {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  text-decoration: none;\n  min-width: 0;\n  flex: 1;\n}\n.az-side-mark {\n  width: 34px;\n  height: 34px;\n  flex: 0 0 34px;\n  border-radius: 10px;\n  display: grid;\n  place-items: center;\n  background: linear-gradient(135deg, var(--accent-bg), color-mix(in srgb, var(--accent) 24%, transparent));\n  border: 1px solid var(--accent-line);\n  color: var(--accent);\n  box-shadow: 0 6px 18px -8px color-mix(in srgb, var(--accent) 60%, transparent);\n  overflow: hidden;\n}\n.az-side-mark svg { width: 18px; height: 18px; }\n.az-side-mark img { width: 100%; height: 100%; object-fit: cover; display: block; }\n.az-mark-txt { font-weight: 700; font-size: 13px; color: var(--accent); }\n.az-side-brandtext { display: flex; flex-direction: column; min-width: 0; }\n.az-side-brandtext b {\n  font-size: 14px;\n  font-weight: 700;\n  letter-spacing: -.015em;\n  line-height: 1.25;\n  color: var(--ink);\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.az-side-brandtext small {\n  font-size: 11px;\n  color: var(--ink-3);\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.az-side-fold {\n  width: 28px;\n  height: 28px;\n  flex: 0 0 28px;\n  border-radius: var(--r-xs);\n  border: 1px solid transparent;\n  background: transparent;\n  color: var(--ink-3);\n  display: grid;\n  place-items: center;\n  transition: all var(--fast) var(--ease);\n}\n.az-side-fold:hover { background: var(--surface-2); border-color: var(--line); color: var(--ink); }\n.az-side-fold svg { width: 14px; height: 14px; transition: transform var(--base) var(--ease); }\nbody.az-folded .az-side-fold svg { transform: rotate(180deg); }\n\n.az-side-nav {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  flex: 1;\n  overflow-y: auto;\n  overflow-x: hidden;\n  padding-inline: 2px;\n}\n.az-nav-group {\n  font-size: 10.5px;\n  font-weight: 600;\n  color: var(--ink-4);\n  letter-spacing: .04em;\n  padding: 12px 10px 4px;\n  white-space: nowrap;\n}\n.az-nav-group:first-child { padding-top: 4px; }\n\n.az-nav-item {\n  position: relative;\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  padding: 8px 10px;\n  border-radius: var(--r-sm);\n  border: 1px solid transparent;\n  color: var(--ink-2);\n  font-size: 13px;\n  font-weight: 500;\n  text-decoration: none;\n  white-space: nowrap;\n  overflow: hidden;\n  transition: all var(--fast) var(--ease);\n}\n.az-nav-item::before {\n  content: '';\n  position: absolute;\n  inset-inline-start: 0;\n  top: 50%;\n  width: 3px;\n  height: 0;\n  border-radius: 3px;\n  background: var(--accent);\n  transform: translateY(-50%);\n  transition: height var(--base) var(--ease);\n}\n.az-nav-item:hover {\n  color: var(--ink);\n  background: var(--surface-2);\n}\n.az-nav-item.active {\n  color: var(--ink);\n  font-weight: 600;\n  background: var(--accent-bg);\n  border-color: var(--accent-line);\n  box-shadow: inset 0 1px 0 var(--spec);\n}\n.az-nav-item.active::before { height: 18px; }\n.az-nav-ico {\n  width: 20px;\n  height: 20px;\n  flex: 0 0 20px;\n  display: grid;\n  place-items: center;\n  color: var(--ink-3);\n  transition: color var(--fast) var(--ease);\n}\n.az-nav-ico svg { width: 17px; height: 17px; }\n.az-nav-item:hover .az-nav-ico { color: var(--ink-2); }\n.az-nav-item.active .az-nav-ico { color: var(--accent); }\n.az-nav-text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; }\n.az-nav-count {\n  font-family: var(--mono);\n  font-size: 10.5px;\n  font-weight: 600;\n  font-variant-numeric: tabular-nums;\n  padding: 1px 7px;\n  min-width: 22px;\n  text-align: center;\n  border-radius: 999px;\n  color: var(--ink-2);\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n}\n.az-nav-item.active .az-nav-count {\n  background: color-mix(in srgb, var(--accent) 18%, var(--surface));\n  border-color: var(--accent-line);\n  color: var(--accent-soft);\n}\n.bku-nav-dot {\n  display: inline-block;\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  background: var(--warn);\n  margin-inline-start: 6px;\n}\n.bku-nav-dot.over { background: var(--bad); }\n\n/* Sidebar Footer Status Card */\n.az-side-foot {\n  margin-top: 10px;\n  padding: 10px;\n  border-radius: var(--r-md);\n  background: var(--surface);\n  border: 1px solid var(--line);\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  box-shadow: var(--shadow-sm);\n}\n.az-side-health {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  font-size: 11.5px;\n  font-weight: 500;\n  color: var(--ink-2);\n}\n.az-side-health.is-bad { color: var(--bad); }\n.az-side-ram {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n}\n.az-side-ram-top {\n  display: flex;\n  justify-content: space-between;\n  font-size: 10.5px;\n  color: var(--ink-3);\n}\n.az-side-ram-top b { font-family: var(--mono); color: var(--ink-2); font-weight: 600; }\n.az-mini-bar {\n  height: 4px;\n  border-radius: 99px;\n  background: var(--surface-3);\n  overflow: hidden;\n}\n.az-mini-bar i {\n  display: block;\n  height: 100%;\n  width: 0%;\n  border-radius: 99px;\n  background: var(--accent);\n  transition: width .4s var(--ease), background .3s ease;\n}\n.az-mini-bar.warn i { background: var(--warn); }\n.az-mini-bar.bad i { background: var(--bad); }\n\n.az-side-foot-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 6px;\n  padding-top: 6px;\n  border-top: 1px solid var(--line);\n}\n.az-side-brandtag {\n  font-size: 11.5px;\n  font-weight: 500;\n  color: var(--ink-3);\n  text-decoration: none;\n  padding: 3px 8px;\n  border-radius: 6px;\n  transition: all var(--fast) var(--ease);\n}\n.az-side-brandtag:hover { color: var(--ink); background: var(--surface-2); }\n.az-side-logout {\n  font-size: 11.5px;\n  font-weight: 500;\n  color: var(--bad);\n  text-decoration: none;\n  padding: 3px 9px;\n  border-radius: 6px;\n  background: var(--bad-bg);\n  border: 1px solid var(--bad-line);\n  transition: all var(--fast) var(--ease);\n}\n.az-side-logout:hover { filter: brightness(1.08); }\n\n/* Folded Desktop Rail */\nbody.az-folded .az-side { padding-inline: 10px; }\nbody.az-folded .az-side-head { flex-direction: column; justify-content: center; gap: 10px; padding-inline: 0; }\nbody.az-folded .az-side-brand { flex: 0 0 auto; }\nbody.az-folded .az-side-brandtext,\nbody.az-folded .az-nav-group,\nbody.az-folded .az-nav-text,\nbody.az-folded .az-nav-count,\nbody.az-folded .az-side-healthtext,\nbody.az-folded .az-side-ram,\nbody.az-folded .az-side-brandtag { display: none; }\nbody.az-folded .az-nav-item { justify-content: center; padding: 9px 0; }\nbody.az-folded .az-side-foot { align-items: center; padding: 8px 6px; }\nbody.az-folded .az-side-foot-row { border-top: 0; padding-top: 0; justify-content: center; }\nbody.az-folded .az-side-logout { font-size: 10px; padding: 3px 6px; }\n\n.az-side-scrim { position: fixed; inset: 0; z-index: 39; background: var(--scrim); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); }\n\n/* Status Pulse Dot */\n.az-dot {\n  width: 7px;\n  height: 7px;\n  flex: 0 0 7px;\n  border-radius: 50%;\n  background: var(--ink-4);\n}\n.az-dot.ok {\n  background: var(--ok);\n  box-shadow: 0 0 0 3px var(--ok-bg);\n  animation: azPulse 2.4s ease-in-out infinite;\n}\n.az-dot.bad { background: var(--bad); box-shadow: 0 0 0 3px var(--bad-bg); }\n.az-dot.warn { background: var(--warn); box-shadow: 0 0 0 3px var(--warn-bg); }\n.az-dot.idle { background: var(--ink-4); }\n@keyframes azPulse {\n  0%, 100% { box-shadow: 0 0 0 2px var(--ok-bg); }\n  50% { box-shadow: 0 0 0 5px rgba(52, 211, 153, .06); }\n}\n\n/* ==========================================================================\n   MAIN + TOPBAR\n   ========================================================================== */\n.az-main {\n  display: flex;\n  flex-direction: column;\n  min-width: 0;\n  min-height: 100vh;\n  padding: 0 24px 36px;\n}\n\n.az-top {\n  position: sticky;\n  top: 0;\n  z-index: 25;\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  min-height: var(--top-h);\n  padding: 10px 0;\n  margin: 0 -24px 4px;\n  padding-inline: 24px;\n  background: color-mix(in srgb, var(--bg) 68%, transparent);\n  backdrop-filter: var(--blur);\n  -webkit-backdrop-filter: var(--blur);\n  border-bottom: 1px solid transparent;\n  transition: background var(--base) var(--ease), border-color var(--base) var(--ease), box-shadow var(--base) var(--ease);\n}\nbody.az-scrolled .az-top {\n  background: var(--bg-elev);\n  border-bottom-color: var(--line);\n  box-shadow: 0 12px 28px -26px rgba(0, 0, 0, .85);\n}\n\n.az-top-burger {\n  display: none;\n  width: 36px;\n  height: 36px;\n  flex: 0 0 36px;\n  border-radius: var(--r-sm);\n  border: 1px solid var(--line-2);\n  background: var(--surface);\n  align-items: center;\n  justify-content: center;\n  flex-direction: column;\n  gap: 4px;\n}\n.az-top-burger span { display: block; width: 15px; height: 1.5px; border-radius: 2px; background: var(--ink-2); }\n\n.az-top-titles { display: flex; flex-direction: column; flex: 1; min-width: 0; }\n.az-top-title { font-size: 15.5px; font-weight: 700; color: var(--ink); line-height: 1.3; letter-spacing: -.015em; }\n.az-top-crumb { font-size: 11.5px; color: var(--ink-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n\n.az-top-actions { display: flex; align-items: center; gap: 8px; flex-shrink: 0; margin-inline-start: auto; }\n\n/* Raycast / Linear Command Search Pill */\n.az-cmd-pill {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  height: 36px;\n  padding: 0 11px;\n  min-width: 196px;\n  flex-shrink: 0;\n  border-radius: var(--r-sm);\n  border: 1px solid var(--line);\n  background: var(--surface);\n  color: var(--ink-3);\n  font-size: 12px;\n  box-shadow: var(--shadow-sm);\n  transition: all var(--fast) var(--ease);\n}\n.az-cmd-pill:hover { border-color: var(--line-2); color: var(--ink-2); background: var(--surface-2); }\n.az-cmd-pill svg { width: 14px; height: 14px; flex: 0 0 14px; }\n.az-cmd-pill span { flex: 1; text-align: start; }\n.az-cmd-pill kbd {\n  font-family: var(--mono);\n  font-size: 10px;\n  font-weight: 600;\n  padding: 2px 6px;\n  border-radius: 5px;\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n  color: var(--ink-3);\n  direction: ltr;\n}\n\n.az-top-live {\n  display: inline-flex;\n  align-items: center;\n  gap: 7px;\n  height: 36px;\n  padding: 0 11px;\n  border-radius: var(--r-sm);\n  border: 1px solid var(--line);\n  background: var(--surface);\n  color: var(--ink-2);\n  font-size: 11.5px;\n  box-shadow: var(--shadow-sm);\n  transition: all var(--fast) var(--ease);\n}\n.az-top-live:hover { border-color: var(--line-2); background: var(--surface-2); }\n.az-top-live-num { font-family: var(--mono); font-variant-numeric: tabular-nums; display: inline-flex; align-items: center; gap: 3px; }\n.az-top-live-num b { color: var(--ink); font-weight: 600; }\n.az-top-live-num i { font-style: normal; color: var(--ink-4); font-size: 10.5px; }\n.az-top-live.is-idle .az-top-live-num b { color: var(--ink-3); }\n\n/* Icon Buttons in Topbar */\n.az-set { position: relative; }\n.az-set-btn {\n  width: 36px;\n  height: 36px;\n  border-radius: var(--r-sm);\n  border: 1px solid var(--line);\n  background: var(--surface);\n  color: var(--ink-2);\n  display: grid;\n  place-items: center;\n  box-shadow: var(--shadow-sm);\n  transition: all var(--fast) var(--ease);\n}\n.az-set-btn:hover { border-color: var(--line-2); color: var(--ink); background: var(--surface-2); }\n.az-set-btn svg { width: 16px; height: 16px; }\n.az-theme-ico-light { display: none; }\nhtml[data-theme=\"light\"] .az-theme-ico-dark { display: none; }\nhtml[data-theme=\"light\"] .az-theme-ico-light { display: block; }\n\n.az-top-cta {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  height: 36px;\n  padding: 0 14px;\n  border-radius: var(--r-sm);\n  background: var(--accent);\n  color: var(--accent-ink);\n  font-size: 12.5px;\n  font-weight: 600;\n  text-decoration: none;\n  box-shadow: 0 6px 18px -8px color-mix(in srgb, var(--accent) 70%, transparent);\n  transition: all var(--fast) var(--ease);\n}\n.az-top-cta:hover { filter: brightness(1.08); transform: translateY(-1px); }\n.az-top-cta svg { width: 15px; height: 15px; }\n\n/* Settings Popover (solid surface, zero bleed-through) */\n.az-set-pop {\n  display: none;\n  position: absolute;\n  top: calc(100% + 8px);\n  inset-inline-end: 0;\n  width: 268px;\n  padding: 14px;\n  border-radius: var(--r-lg);\n  background: var(--pop-bg);\n  border: 1px solid var(--line-2);\n  box-shadow: var(--shadow-pop);\n  z-index: 60;\n}\n.az-set-pop.open { display: block; animation: azPop 160ms var(--ease); }\n@keyframes azPop { from { opacity: 0; transform: translateY(-6px) scale(.97); } to { opacity: 1; transform: none; } }\n\n.az-set-title {\n  font-size: 11px;\n  font-weight: 600;\n  color: var(--ink-3);\n  margin: 0 0 8px;\n}\n.az-swatches {\n  display: grid;\n  grid-template-columns: repeat(4, 1fr);\n  gap: 7px;\n  margin-bottom: 14px;\n}\n.az-swatch {\n  height: 30px;\n  border-radius: 8px;\n  border: 2px solid transparent;\n  background: var(--sw);\n  position: relative;\n  transition: transform var(--fast) var(--ease), border-color var(--fast) var(--ease);\n}\n.az-swatch:hover { transform: scale(1.06); }\n.az-swatch.on { border-color: var(--ink); box-shadow: 0 0 0 2px var(--surface), 0 4px 12px -2px var(--sw); }\n.az-swatch.on::after {\n  content: '✓';\n  color: #fff;\n  font-size: 12px;\n  font-weight: 700;\n  text-shadow: 0 1px 2px rgba(0,0,0,.45);\n}\n\n.az-seg {\n  display: grid;\n  grid-auto-flow: column;\n  grid-auto-columns: 1fr;\n  gap: 3px;\n  padding: 3px;\n  border-radius: var(--r-sm);\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n}\n.az-seg button {\n  padding: 6px 10px;\n  border-radius: 6px;\n  border: 0;\n  background: transparent;\n  color: var(--ink-2);\n  font-size: 12px;\n  font-weight: 500;\n  transition: all var(--fast) var(--ease);\n}\n.az-seg button:hover { color: var(--ink); }\n.az-seg button.on {\n  background: var(--surface);\n  color: var(--ink);\n  font-weight: 600;\n  box-shadow: var(--shadow-sm);\n}\n.az-seg--sm button { padding: 4px 10px; font-size: 11.5px; }\n\n.az-set-hint {\n  margin-top: 12px;\n  padding-top: 10px;\n  border-top: 1px solid var(--line);\n  font-size: 11px;\n  color: var(--ink-3);\n  text-align: center;\n}\n.az-set-hint kbd {\n  font-family: var(--mono);\n  font-size: 10px;\n  padding: 1px 5px;\n  border-radius: 4px;\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n}\n\n/* ==========================================================================\n   CONTENT, CARDS, BUTTONS, TAGS\n   ========================================================================== */\n.az-content { flex: 1 0 auto; padding-top: 16px; display: flex; flex-direction: column; gap: 16px; }\n.view-page { display: none; }\n.view-page.active { display: flex; flex-direction: column; gap: 16px; }\n.az-page-in { animation: azIn 240ms var(--ease) both; }\n@keyframes azIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }\n\n.az-card {\n  background: var(--surface);\n  border: 1px solid var(--line);\n  border-radius: var(--r-xl);\n  padding: 20px 22px;\n  box-shadow: var(--shadow-card);\n  transition: border-color var(--fast) var(--ease);\n}\n.az-card-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  flex-wrap: wrap;\n}\n.az-card-title {\n  font-size: 15px;\n  font-weight: 700;\n  color: var(--ink);\n  letter-spacing: -.015em;\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n}\n.az-card-title-sm { font-size: 13.5px; }\n.az-card-sub {\n  margin-top: 6px;\n  font-size: 12.5px;\n  color: var(--ink-3);\n  line-height: 1.85;\n}\n.az-card-link {\n  font-size: 12px;\n  font-weight: 500;\n  color: var(--accent);\n  text-decoration: none;\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n}\n.az-card-link:hover { text-decoration: underline; }\n.az-head-btns { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }\n\n.az-live-pill {\n  display: inline-flex;\n  align-items: center;\n  gap: 7px;\n  padding: 5px 11px;\n  border-radius: 999px;\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n  font-size: 11.5px;\n  font-weight: 500;\n  color: var(--ink-2);\n}\n\n/* Buttons with specular press & checkmark morph */\n.az-btn {\n  position: relative;\n  overflow: hidden;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 7px;\n  height: 38px;\n  padding: 0 15px;\n  border-radius: var(--r-sm);\n  border: 1px solid var(--line-2);\n  background: var(--surface-2);\n  color: var(--ink);\n  font-size: 12.5px;\n  font-weight: 600;\n  text-decoration: none;\n  white-space: nowrap;\n  box-shadow: var(--shadow-sm);\n  transition: all var(--fast) var(--ease);\n}\n.az-btn:hover { background: var(--surface-3); border-color: var(--line-3); }\n.az-btn:active { transform: scale(.98); }\n.az-btn:disabled { opacity: .55; cursor: not-allowed; }\n.az-btn-ico { display: inline-flex; width: 15px; height: 15px; }\n.az-btn-ico svg { width: 15px; height: 15px; }\n.az-btn--primary {\n  background: var(--accent);\n  border-color: transparent;\n  color: var(--accent-ink);\n  box-shadow: inset 0 1px 0 rgba(255,255,255,.22), 0 6px 20px -8px color-mix(in srgb, var(--accent) 75%, transparent);\n}\n.az-btn--primary:hover { filter: brightness(1.07); background: var(--accent); }\n.az-btn--soft {\n  background: var(--accent-bg);\n  border-color: var(--accent-line);\n  color: var(--accent-soft);\n}\nhtml[data-theme=\"light\"] .az-btn--soft { color: var(--accent); }\n.az-btn--soft:hover { background: color-mix(in srgb, var(--accent) 20%, transparent); }\n.az-btn--ghost {\n  background: transparent;\n  border-color: var(--line);\n  color: var(--ink-2);\n  box-shadow: none;\n}\n.az-btn--ghost:hover { background: var(--surface-2); color: var(--ink); border-color: var(--line-2); }\n.az-btn--danger {\n  background: var(--bad-bg);\n  border-color: var(--bad-line);\n  color: var(--bad);\n  box-shadow: none;\n}\n.az-btn--danger:hover { filter: brightness(1.08); }\n.az-btn--sm { height: 32px; padding: 0 12px; font-size: 12px; border-radius: 8px; }\n.az-btn--xs { height: 26px; padding: 0 9px; font-size: 11px; border-radius: 6px; box-shadow: none; }\n.az-btn--icon { width: 36px; height: 36px; padding: 0; }\n.az-btn.is-copied, .az-icon-btn.is-copied, .btn-node-copy.is-copied {\n  background: var(--ok-bg) !important;\n  border-color: var(--ok-line) !important;\n  color: var(--ok) !important;\n}\n.az-ripple {\n  position: absolute;\n  border-radius: 50%;\n  background: rgba(255, 255, 255, .18);\n  transform: scale(0);\n  animation: azRipple 560ms var(--ease);\n  pointer-events: none;\n}\n@keyframes azRipple { to { transform: scale(2.2); opacity: 0; } }\n\n/* Tags */\n.az-tag {\n  display: inline-flex;\n  align-items: center;\n  padding: 2px 8px;\n  border-radius: 999px;\n  font-size: 10.5px;\n  font-weight: 600;\n  border: 1px solid var(--line);\n  color: var(--ink-2);\n  background: var(--surface-2);\n}\n.az-tag--accent { color: var(--accent-soft); background: var(--accent-bg); border-color: var(--accent-line); }\nhtml[data-theme=\"light\"] .az-tag--accent { color: var(--accent); }\n.az-tag--teal { color: var(--teal); background: var(--teal-bg); border-color: var(--teal-line); }\n.az-tag--violet { color: var(--violet); background: var(--violet-bg); border-color: var(--violet-line); }\n.az-tag--amber { color: var(--warn); background: var(--warn-bg); border-color: var(--warn-line); }\n.az-tag--ok { color: var(--ok); background: var(--ok-bg); border-color: var(--ok-line); }\n.az-tag--muted { color: var(--ink-3); background: var(--surface-2); }\n\n/* Callout */\n.az-callout {\n  display: flex;\n  gap: 11px;\n  align-items: flex-start;\n  padding: 12px 14px;\n  border-radius: var(--r-md);\n  border: 1px solid var(--line);\n  background: var(--surface-2);\n  font-size: 12px;\n  color: var(--ink-2);\n  line-height: 1.85;\n}\n.az-callout--warn { background: var(--warn-bg); border-color: var(--warn-line); color: var(--ink); }\n.az-callout-ico { width: 18px; height: 18px; flex: 0 0 18px; margin-top: 2px; color: var(--warn); }\n.az-callout-ico svg { width: 18px; height: 18px; }\n\n/* ==========================================================================\n   HOME BENTO COMMAND CENTER\n   ========================================================================== */\n.az-hero {\n  position: relative;\n  overflow: hidden;\n  display: grid;\n  grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);\n  gap: 24px;\n  align-items: center;\n  padding: 24px 26px;\n  border-radius: var(--r-xl);\n  border: 1px solid var(--line);\n  background:\n    radial-gradient(560px 260px at 88% -25%, color-mix(in srgb, var(--accent) 22%, transparent), transparent 68%),\n    var(--surface);\n  box-shadow: var(--shadow-card);\n}\n.az-hero-main { display: flex; flex-direction: column; gap: 10px; min-width: 0; }\n.az-hero-eyebrow {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  align-self: flex-start;\n  padding: 4px 11px;\n  border-radius: 999px;\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n  font-size: 11.5px;\n  font-weight: 500;\n  color: var(--ink-2);\n}\n.az-hero-title {\n  font-size: clamp(1.55rem, 2.5vw, 2.1rem);\n  font-weight: 700;\n  letter-spacing: -.025em;\n  line-height: 1.2;\n  color: var(--ink);\n}\n.az-accent { color: var(--accent); }\n.az-hero-sub { font-size: 13px; color: var(--ink-2); line-height: 1.85; max-width: 54ch; }\n.az-hero-actions { display: flex; gap: 9px; flex-wrap: wrap; margin-top: 6px; }\n\n.az-hero-meters {\n  display: flex;\n  align-items: center;\n  gap: 18px;\n  justify-content: flex-end;\n}\n.az-orb {\n  width: 128px;\n  height: 128px;\n  flex: 0 0 128px;\n  border-radius: 50%;\n  display: grid;\n  place-items: center;\n  padding: 6px;\n  background:\n    conic-gradient(from 0deg, var(--accent), color-mix(in srgb, var(--accent) 18%, transparent) 68%, var(--line) 100%);\n  box-shadow: 0 0 40px -14px color-mix(in srgb, var(--accent) 65%, transparent);\n}\n.az-orb-core {\n  width: 100%;\n  height: 100%;\n  border-radius: 50%;\n  background: var(--surface);\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  text-align: center;\n  padding: 10px;\n}\n.az-orb-core b {\n  font-size: 14px;\n  font-weight: 700;\n  color: var(--ink);\n  line-height: 1.3;\n  font-variant-numeric: tabular-nums;\n}\n.az-orb-core small { font-size: 10.5px; color: var(--ink-3); margin-top: 2px; }\n\n.az-hero-chips {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(112px, 1fr));\n  gap: 8px;\n  flex: 1;\n  max-width: 290px;\n}\n.az-chip {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  padding: 9px 12px;\n  border-radius: var(--r-md);\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n  min-width: 0;\n}\n.az-chip i { font-style: normal; font-size: 10.5px; color: var(--ink-3); }\n.az-chip b {\n  font-size: 12.5px;\n  font-weight: 600;\n  color: var(--ink);\n  font-family: var(--mono);\n  font-variant-numeric: tabular-nums;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n/* 4 KPI Stat Tiles */\n.az-stat-grid {\n  display: grid;\n  grid-template-columns: repeat(4, minmax(0, 1fr));\n  gap: 12px;\n}\n.az-stat {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 18px 20px;\n  border-radius: var(--r-lg);\n  text-decoration: none;\n  color: inherit;\n  position: relative;\n  overflow: hidden;\n  transition: transform var(--fast) var(--ease), border-color var(--fast) var(--ease), box-shadow var(--fast) var(--ease);\n}\n.az-stat:hover { transform: translateY(-2px); border-color: var(--line-2); }\n.az-stat-body { display: flex; flex-direction: column; gap: 4px; min-width: 0; order: 1; }\n.az-stat-k { font-size: 12px; color: var(--ink-3); font-weight: 500; }\n.az-stat-v {\n  font-size: 1.5rem;\n  font-weight: 700;\n  letter-spacing: -.025em;\n  color: var(--ink);\n  font-variant-numeric: tabular-nums;\n  line-height: 1.25;\n}\n.az-stat-foot { font-size: 11px; color: var(--ink-3); margin-top: 2px; font-variant-numeric: tabular-nums; }\n.az-stat-ico {\n  order: 2;\n  width: 38px;\n  height: 38px;\n  flex: 0 0 38px;\n  display: grid;\n  place-items: center;\n  border-radius: 11px;\n  background: var(--accent-bg);\n  color: var(--accent);\n  border: 1px solid var(--accent-line);\n}\n.az-stat-ico svg { width: 18px; height: 18px; }\n.az-stat[data-tone=\"ok\"] .az-stat-ico { background: var(--ok-bg); color: var(--ok); border-color: var(--ok-line); }\n.az-stat[data-tone=\"warn\"] .az-stat-ico { background: var(--warn-bg); color: var(--warn); border-color: var(--warn-line); }\n.az-stat[data-tone=\"bad\"] .az-stat-ico { background: var(--bad-bg); color: var(--bad); border-color: var(--bad-line); }\n.az-stat-grid.has-alert .az-stat[data-tone=\"bad\"] {\n  border-color: var(--bad-line);\n  background: linear-gradient(135deg, var(--bad-bg), var(--surface));\n}\n.az-stat-grid.has-alert .az-stat[data-tone=\"bad\"] .az-stat-v { color: var(--bad); }\n\n/* Home Bento Row (Live Chart + Protocol Status Snapshot) */\n.az-bento-row {\n  display: grid;\n  grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);\n  gap: 12px;\n}\n.az-mini-chart-wrap {\n  position: relative;\n  height: 132px;\n  margin-top: 12px;\n  border-radius: var(--r-md);\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n  overflow: hidden;\n  padding: 10px 8px 4px;\n}\n.az-mini-chart-wrap svg { width: 100%; height: 100%; display: block; }\n.az-mini-chart-empty {\n  position: absolute;\n  inset: 0;\n  display: grid;\n  place-items: center;\n  font-size: 12px;\n  color: var(--ink-3);\n}\n.az-proto-pills {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 8px;\n  margin-top: 12px;\n}\n.az-proto-snap {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  padding: 9px 11px;\n  border-radius: var(--r-sm);\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n  font-size: 12px;\n  font-weight: 500;\n  color: var(--ink-2);\n}\n.az-proto-snap b { font-size: 11px; padding: 1px 7px; border-radius: 999px; font-weight: 600; }\n.az-proto-snap.on { border-color: var(--ok-line); color: var(--ink); }\n.az-proto-snap.on b { color: var(--ok); background: var(--ok-bg); }\n.az-proto-snap.off b { color: var(--ink-3); background: var(--surface-3); }\n\n/* Quick Actions Grid */\n.az-quick-grid {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  gap: 10px;\n  margin-top: 12px;\n}\n.az-quick-item {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  padding: 13px 14px;\n  border-radius: var(--r-md);\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n  text-decoration: none;\n  transition: all var(--fast) var(--ease);\n}\n.az-quick-item:hover {\n  border-color: var(--accent-line);\n  background: color-mix(in srgb, var(--accent) 6%, var(--surface-2));\n  transform: translateY(-1px);\n}\n.az-quick-ico {\n  width: 36px;\n  height: 36px;\n  flex: 0 0 36px;\n  display: grid;\n  place-items: center;\n  border-radius: 10px;\n  background: var(--accent-bg);\n  border: 1px solid var(--accent-line);\n  color: var(--accent);\n}\n.az-quick-ico svg { width: 17px; height: 17px; }\n.az-quick-text { display: flex; flex-direction: column; min-width: 0; flex: 1; }\n.az-quick-text b { font-size: 13px; font-weight: 600; color: var(--ink); }\n.az-quick-text small { font-size: 11.5px; color: var(--ink-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.az-quick-arrow { color: var(--ink-4); font-size: 15px; transition: transform var(--fast) var(--ease), color var(--fast) var(--ease); }\n.az-quick-item:hover .az-quick-arrow { color: var(--accent); transform: translateX(-3px); }\n\n/* ==========================================================================\n   SUBSCRIPTIONS VIEW\n   ========================================================================== */\n.az-metrics {\n  display: grid;\n  grid-template-columns: repeat(4, minmax(0, 1fr));\n  gap: 10px;\n  margin: 14px 0;\n}\n.az-metric {\n  padding: 12px 14px;\n  border-radius: var(--r-md);\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n  display: flex;\n  flex-direction: column;\n  gap: 3px;\n  min-width: 0;\n}\n.az-metric span { font-size: 11px; color: var(--ink-3); }\n.az-metric b { font-size: 13.5px; font-weight: 600; color: var(--ink); font-family: var(--mono); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n\n.az-field-row {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  flex-wrap: wrap;\n  margin: 12px 0;\n}\n.az-field-label { font-size: 12.5px; font-weight: 500; color: var(--ink-2); }\n.proto-toggle-group {\n  display: inline-flex;\n  padding: 3px;\n  border-radius: var(--r-sm);\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n  gap: 3px;\n}\n.proto-btn {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  padding: 5px 12px;\n  border-radius: 6px;\n  border: 0;\n  background: transparent;\n  color: var(--ink-2);\n  font-size: 12px;\n  font-weight: 600;\n  transition: all var(--fast) var(--ease);\n}\n.proto-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--ink-4); }\n.proto-btn.active { background: var(--surface); color: var(--ink); box-shadow: var(--shadow-sm); }\n.proto-btn.active .proto-dot { background: var(--ok); }\n\n.az-sub-list { display: flex; flex-direction: column; gap: 10px; margin-top: 14px; }\n.az-sub-card {\n  padding: 15px 16px;\n  border-radius: var(--r-lg);\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n  transition: border-color var(--fast) var(--ease);\n}\n.az-sub-card:hover { border-color: var(--line-2); }\n.az-sub-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; font-size: 13px; }\n.az-sub-head strong { color: var(--ink); font-weight: 600; }\n.az-sub-actions { display: flex; gap: 7px; align-items: center; flex-wrap: wrap; }\n.az-sub-actions input {\n  flex: 1;\n  min-width: 180px;\n  height: 36px;\n  padding: 0 12px;\n  border-radius: var(--r-sm);\n  border: 1px solid var(--line);\n  background: var(--input-bg);\n  color: var(--ink-2);\n  font-family: var(--mono);\n  font-size: 12px;\n  outline: none;\n}\n.az-sub-actions input:focus { border-color: var(--accent); }\n.az-icon-btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  height: 36px;\n  padding: 0 13px;\n  border-radius: var(--r-sm);\n  border: 1px solid var(--accent-line);\n  background: var(--accent-bg);\n  color: var(--accent-soft);\n  font-size: 12px;\n  font-weight: 600;\n  text-decoration: none;\n  transition: all var(--fast) var(--ease);\n}\nhtml[data-theme=\"light\"] .az-icon-btn { color: var(--accent); }\n.az-icon-btn:hover { background: color-mix(in srgb, var(--accent) 20%, transparent); }\n.az-icon-btn--ghost {\n  background: var(--surface);\n  border-color: var(--line-2);\n  color: var(--ink-2);\n}\n.az-icon-btn--ghost:hover { background: var(--surface-3); color: var(--ink); }\n\n/* ==========================================================================\n   NODES VIEW\n   ========================================================================== */\n.nodes-toolbar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  flex-wrap: wrap;\n  margin-top: 14px;\n  padding: 10px 14px;\n  border-radius: var(--r-md);\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n}\n.nodes-toolbar-stats { display: flex; align-items: center; gap: 10px; font-size: 12.5px; color: var(--ink-2); }\n.nt-stat b { font-family: var(--mono); color: var(--ink); font-size: 13.5px; }\n.nt-sep { width: 1px; height: 14px; background: var(--line-2); }\n.nodes-toolbar-actions { display: flex; gap: 7px; flex-wrap: wrap; }\n.nt-btn {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  height: 32px;\n  padding: 0 11px;\n  border-radius: 8px;\n  border: 1px solid var(--line-2);\n  background: var(--surface);\n  color: var(--ink-2);\n  font-size: 12px;\n  font-weight: 500;\n  transition: all var(--fast) var(--ease);\n}\n.nt-btn:hover { color: var(--ink); border-color: var(--accent-line); background: var(--accent-bg); }\n.nt-btn svg { width: 14px; height: 14px; }\n\n.az-node-filter {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  flex-wrap: wrap;\n  margin: 12px 0;\n}\n.az-node-search {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex: 1;\n  min-width: 210px;\n  height: 38px;\n  padding: 0 12px;\n  border-radius: var(--r-sm);\n  border: 1px solid var(--line);\n  background: var(--input-bg);\n}\n.az-node-search:focus-within { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-bg); }\n.az-node-search svg { width: 15px; height: 15px; color: var(--ink-3); flex: 0 0 15px; }\n.az-node-search input { flex: 1; border: 0; background: transparent; outline: none; font-size: 12.5px; color: var(--ink); min-width: 0; }\n.az-node-chips { display: flex; gap: 5px; flex-wrap: wrap; }\n.az-chipbtn {\n  height: 30px;\n  padding: 0 11px;\n  border-radius: 999px;\n  border: 1px solid var(--line);\n  background: var(--surface-2);\n  color: var(--ink-2);\n  font-size: 11.5px;\n  font-weight: 500;\n  transition: all var(--fast) var(--ease);\n}\n.az-chipbtn:hover { border-color: var(--line-2); color: var(--ink); }\n.az-chipbtn.on { background: var(--accent-bg); border-color: var(--accent-line); color: var(--accent-soft); font-weight: 600; }\nhtml[data-theme=\"light\"] .az-chipbtn.on { color: var(--accent); }\n.az-node-empty { padding: 28px; text-align: center; color: var(--ink-3); font-size: 13px; }\n\n.nodes-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));\n  gap: 12px;\n  margin-top: 8px;\n}\n.nodes-loading, .no-nodes-msg {\n  grid-column: 1 / -1;\n  padding: 36px 16px;\n  text-align: center;\n  color: var(--ink-3);\n  font-size: 13px;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  gap: 10px;\n}\n.spinner {\n  width: 16px;\n  height: 16px;\n  border-radius: 50%;\n  border: 2px solid var(--line-2);\n  border-top-color: var(--accent);\n  animation: azSpin .7s linear infinite;\n}\n@keyframes azSpin { to { transform: rotate(360deg); } }\n\n.node-item-card {\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  padding: 15px;\n  border-radius: var(--r-lg);\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n  min-width: 0;\n  transition: border-color var(--fast) var(--ease), transform var(--fast) var(--ease), box-shadow var(--fast) var(--ease);\n}\n.node-item-card:hover { border-color: var(--line-2); transform: translateY(-1px); box-shadow: var(--shadow-sm); }\n.node-card-header { display: flex; flex-direction: column; gap: 7px; min-width: 0; }\n.node-card-title-group { display: flex; align-items: center; gap: 8px; min-width: 0; }\n.node-remark-title {\n  font-size: 13px;\n  font-weight: 600;\n  color: var(--ink);\n  direction: ltr;\n  unicode-bidi: plaintext;\n  text-align: left;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  min-width: 0;\n  flex: 1;\n}\n.proto-badge {\n  flex: 0 0 auto;\n  padding: 2px 8px;\n  border-radius: 6px;\n  font-family: var(--mono);\n  font-size: 10.5px;\n  font-weight: 700;\n  border: 1px solid transparent;\n}\n.badge-proto-vless { background: var(--info-bg); color: var(--info); border-color: var(--info-line); }\n.badge-proto-vmess { background: var(--violet-bg); color: var(--violet); border-color: var(--violet-line); }\n.badge-proto-trojan { background: rgba(244, 114, 182, .12); color: #f472b6; border-color: rgba(244, 114, 182, .28); }\n.badge-proto-ss { background: rgba(251, 146, 60, .12); color: #fb923c; border-color: rgba(251, 146, 60, .28); }\n.badge-proto-wg { background: var(--teal-bg); color: var(--teal); border-color: var(--teal-line); }\n.badge-proto-tuic { background: var(--ok-bg); color: var(--ok); border-color: var(--ok-line); }\n.badge-proto-custom { background: var(--warn-bg); color: var(--warn); border-color: var(--warn-line); }\n\n.node-badges-group { display: flex; gap: 5px; flex-wrap: wrap; align-items: center; }\n.node-badge-tag {\n  font-size: 10px;\n  font-weight: 600;\n  padding: 1px 7px;\n  border-radius: 999px;\n  border: 1px solid var(--line);\n  background: var(--surface);\n  color: var(--ink-2);\n}\n.node-badge-tag.badge-reality { color: var(--info); border-color: var(--info-line); background: var(--info-bg); }\n.node-badge-tag.badge-tls { color: var(--ok); border-color: var(--ok-line); background: var(--ok-bg); }\n.node-badge-tag.badge-custom { color: var(--warn); border-color: var(--warn-line); background: var(--warn-bg); }\n.node-badge-tag.badge-cdn { color: var(--teal); border-color: var(--teal-line); background: var(--teal-bg); }\n\n.az-node-lat {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  padding: 1px 7px;\n  border-radius: 999px;\n  font-family: var(--mono);\n  font-size: 10.5px;\n  font-weight: 600;\n  border: 1px solid var(--line);\n  background: var(--surface);\n  color: var(--ink-2);\n}\n.az-node-lat::before { content: ''; width: 5px; height: 5px; border-radius: 50%; background: currentColor; }\n.az-node-lat.ok { color: var(--ok); border-color: var(--ok-line); background: var(--ok-bg); }\n.az-node-lat.warn { color: var(--warn); border-color: var(--warn-line); background: var(--warn-bg); }\n.az-node-lat.bad { color: var(--bad); border-color: var(--bad-line); background: var(--bad-bg); }\n.az-node-lat.skip { color: var(--ink-3); }\n\n.node-card-meta { display: flex; flex-direction: column; gap: 3px; min-width: 0; max-width: 100%; }\n.node-location-tag {\n  display: flex;\n  align-items: flex-start;\n  gap: 6px;\n  font-size: 11.5px;\n  color: var(--ink-3);\n  min-width: 0;\n  max-width: 100%;\n}\n.node-location-tag span { min-width: 0; overflow-wrap: anywhere; word-break: break-word; }\n.loc-icon { width: 13px; height: 13px; flex: 0 0 13px; margin-top: 3px; }\n\n.node-uri-box { min-width: 0; }\n.node-uri-input {\n  width: 100%;\n  height: 32px;\n  padding: 0 10px;\n  border-radius: 8px;\n  border: 1px solid var(--line);\n  background: var(--input-bg);\n  color: var(--ink-3);\n  font-family: var(--mono);\n  font-size: 11px;\n  direction: ltr;\n  outline: none;\n}\n.node-uri-input:focus { border-color: var(--accent); color: var(--ink-2); }\n\n.node-actions-row { display: flex; gap: 6px; flex-wrap: wrap; }\n.btn-node-copy, .btn-node-qr, .btn-node-dl {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 5px;\n  height: 32px;\n  padding: 0 11px;\n  border-radius: 8px;\n  font-size: 11.5px;\n  font-weight: 600;\n  text-decoration: none;\n  transition: all var(--fast) var(--ease);\n}\n.btn-node-copy {\n  flex: 1;\n  background: var(--accent-bg);\n  border: 1px solid var(--accent-line);\n  color: var(--accent-soft);\n}\nhtml[data-theme=\"light\"] .btn-node-copy { color: var(--accent); }\n.btn-node-copy:hover { background: color-mix(in srgb, var(--accent) 20%, transparent); }\n.btn-node-qr, .btn-node-dl {\n  background: var(--surface);\n  border: 1px solid var(--line-2);\n  color: var(--ink-2);\n}\n.btn-node-qr:hover, .btn-node-dl:hover { background: var(--surface-3); color: var(--ink); }\n.btn-action-svg { width: 13px; height: 13px; }\n\n/* ==========================================================================\n   USAGE & TRAFFIC CHARTS\n   ========================================================================== */\n.az-chart {\n  margin-top: 14px;\n  padding: 16px;\n  border-radius: var(--r-lg);\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n}\n.az-chart-head { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 10px; }\n.az-chart-legend { display: flex; gap: 14px; font-size: 12px; color: var(--ink-2); }\n.az-chart-key { display: inline-flex; align-items: center; gap: 6px; }\n.az-chart-key i { display: inline-block; width: 10px; height: 4px; border-radius: 4px; }\n.az-chart-key i.dl { background: var(--accent); }\n.az-chart-key i.ul { background: var(--violet); }\n.az-chart-range { font-size: 11.5px; color: var(--ink-3); }\n.az-chart-body { position: relative; height: 190px; }\n.az-chart-body svg { width: 100%; height: 100%; display: block; overflow: visible; }\n.az-chart-hover { stroke: var(--line-3); stroke-width: 1; stroke-dasharray: 3 3; }\n.az-chart-max {\n  position: absolute;\n  top: 4px;\n  inset-inline-start: 6px;\n  font-family: var(--mono);\n  font-size: 10.5px;\n  color: var(--ink-3);\n  background: var(--surface);\n  border: 1px solid var(--line);\n  padding: 1px 6px;\n  border-radius: 6px;\n  pointer-events: none;\n}\n.az-chart-empty {\n  position: absolute;\n  inset: 0;\n  display: grid;\n  place-items: center;\n  color: var(--ink-3);\n  font-size: 12.5px;\n  background: var(--surface-2);\n}\n.az-chart-tip {\n  position: absolute;\n  pointer-events: none;\n  opacity: 0;\n  transform: translate(-50%, -115%);\n  padding: 7px 10px;\n  border-radius: 9px;\n  background: var(--pop-bg);\n  border: 1px solid var(--line-2);\n  box-shadow: var(--shadow-pop);\n  font-size: 11px;\n  color: var(--ink-2);\n  white-space: nowrap;\n  z-index: 10;\n  transition: opacity .1s ease;\n}\n.az-chart-tip.on { opacity: 1; }\n.az-chart-tip b { color: var(--ink); font-family: var(--mono); }\n.az-chart-axis { display: flex; justify-content: space-between; margin-top: 8px; font-family: var(--mono); font-size: 10.5px; color: var(--ink-3); direction: ltr; }\n\n.bku-limit {\n  margin-top: 14px;\n  padding: 13px 15px;\n  border-radius: var(--r-md);\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n}\n.bku-limit.is-warn { border-color: var(--warn-line); background: var(--warn-bg); }\n.bku-limit.is-over { border-color: var(--bad-line); background: var(--bad-bg); }\n.bku-limit-top { display: flex; justify-content: space-between; font-size: 12.5px; font-weight: 600; margin-bottom: 7px; }\n.bku-bar { height: 7px; border-radius: 99px; background: var(--surface-3); overflow: hidden; }\n.bku-bar-fill { height: 100%; border-radius: 99px; background: var(--accent); transition: width .4s var(--ease); }\n.bku-limit.is-warn .bku-bar-fill { background: var(--warn); }\n.bku-limit.is-over .bku-bar-fill { background: var(--bad); }\n.bku-limit-msg { margin-top: 6px; font-size: 11.5px; color: var(--ink-2); }\n\n.bku-cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-top: 14px; }\n.bku-card {\n  padding: 16px 18px;\n  border-radius: var(--r-lg);\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n}\n.bku-card-label { font-size: 12px; color: var(--ink-3); font-weight: 500; }\n.bku-muted { font-size: 10.5px; color: var(--ink-4); }\n.bku-card-total { font-size: 1.55rem; font-weight: 700; margin: 6px 0 8px; color: var(--ink); font-family: var(--mono); font-variant-numeric: tabular-nums; letter-spacing: -.02em; }\n.bku-card-split { display: flex; gap: 14px; font-size: 11.5px; color: var(--ink-2); }\n.bku-card-split b { font-family: var(--mono); color: var(--ink); }\n\n.bku-table-wrap { overflow-x: auto; margin-top: 14px; border-radius: var(--r-md); border: 1px solid var(--line); }\n.bku-table { width: 100%; border-collapse: collapse; font-size: 12.5px; font-variant-numeric: tabular-nums; }\n.bku-table th, .bku-table td { padding: 10px 13px; text-align: right; white-space: nowrap; }\n.bku-table td[dir=\"ltr\"] { text-align: left; font-family: var(--mono); font-size: 12px; }\n.bku-table th { font-size: 11px; font-weight: 600; color: var(--ink-3); background: var(--surface-2); border-bottom: 1px solid var(--line); }\n.bku-table tbody tr + tr td { border-top: 1px solid var(--line); }\n.bku-table tbody tr:hover td { background: var(--surface-2); }\n.bku-table tfoot td { font-weight: 700; border-top: 1px solid var(--line-2); background: var(--surface-2); }\n.bku-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-inline-end: 8px; vertical-align: middle; }\n.bku-pill { display: inline-block; min-width: 24px; text-align: center; padding: 1px 7px; border-radius: 99px; font-family: var(--mono); font-size: 11px; background: var(--surface-3); color: var(--ink-3); }\n.bku-pill.on { background: var(--ok-bg); color: var(--ok); font-weight: 600; }\n.bku-share { display: inline-block; width: 46px; height: 4px; border-radius: 99px; background: var(--surface-3); vertical-align: middle; margin-inline-start: 8px; overflow: hidden; }\n.bku-share i { display: block; height: 100%; border-radius: 99px; }\n\n.bku-note { margin-top: 12px; font-size: 12px; color: var(--ink-3); padding: 10px 13px; border-radius: var(--r-sm); background: var(--surface-2); border: 1px solid var(--line); }\n.bku-actions { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; margin-top: 12px; }\n.bku-sync { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12px; color: var(--ink-2); }\n.bku-sync input {\n  width: 150px; height: 32px; padding: 0 10px; border-radius: 8px;\n  border: 1px solid var(--line); background: var(--input-bg); font-size: 12px; color: var(--ink); outline: none;\n}\n.bku-sync input:focus { border-color: var(--accent); }\n.bku-foot-meta { margin-top: 10px; font-size: 11px; color: var(--ink-4); }\n\n/* ==========================================================================\n   PROTOCOLS & BRANDING EDITORS (Subtabs, Switches, Forms, Device Frames)\n   ========================================================================== */\n.az-subtabs {\n  display: flex;\n  gap: 4px;\n  flex-wrap: nowrap;\n  overflow-x: auto;\n  scrollbar-width: none;\n  margin: 14px 0 16px;\n  padding: 4px;\n  border-radius: var(--r-md);\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n}\n.az-subtabs::-webkit-scrollbar { display: none; }\n.az-subtab {\n  flex: 0 0 auto;\n  white-space: nowrap;\n  background: transparent;\n  border: 1px solid transparent;\n  color: var(--ink-2);\n  font-size: 12px;\n  font-weight: 500;\n  padding: 6px 12px;\n  border-radius: 8px;\n  transition: all var(--fast) var(--ease);\n}\n.az-subtab:hover { color: var(--ink); }\n.az-subtab.on {\n  background: var(--surface);\n  border-color: var(--line);\n  color: var(--ink);\n  font-weight: 600;\n  box-shadow: var(--shadow-sm);\n}\n.azp-pane, .azb-pane { display: none; }\n.azp-pane.on, .azb-pane.on { display: block; animation: azIn 180ms var(--ease) both; }\n\n.az-toggle-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(265px, 1fr)); gap: 10px; }\n.az-toggle-grid--compact { grid-template-columns: repeat(auto-fill, minmax(225px, 1fr)); }\n.az-switch-card {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 12px 14px;\n  border-radius: var(--r-md);\n  border: 1px solid var(--line);\n  background: var(--surface-2);\n  cursor: pointer;\n  user-select: none;\n  transition: all var(--fast) var(--ease);\n}\n.az-switch-card:hover { border-color: var(--line-2); }\n.az-switch-card:has(input:checked) {\n  border-color: var(--accent-line);\n  background: color-mix(in srgb, var(--accent) 6%, var(--surface-2));\n}\n.az-switch-card > span { display: flex; flex-direction: column; gap: 2px; min-width: 0; }\n.az-switch-card b { font-size: 12.5px; font-weight: 600; color: var(--ink); }\n.az-switch-card small { font-size: 11px; color: var(--ink-3); line-height: 1.55; }\n.az-switch-card input { position: absolute; opacity: 0; pointer-events: none; }\n.az-switch-card > i {\n  position: relative;\n  flex: 0 0 42px;\n  width: 42px;\n  height: 24px;\n  border-radius: 999px;\n  background: var(--surface-3);\n  border: 1px solid var(--line-2);\n  transition: all var(--base) var(--ease);\n}\n.az-switch-card > i::after {\n  content: '';\n  position: absolute;\n  top: 2px;\n  inset-inline-start: 2px;\n  width: 18px;\n  height: 18px;\n  border-radius: 50%;\n  background: #fff;\n  box-shadow: 0 1px 3px rgba(0, 0, 0, .35);\n  transition: transform var(--base) var(--ease);\n}\n.az-switch-card input:checked + i { background: var(--accent); border-color: var(--accent); }\n.az-switch-card input:checked + i::after { transform: translateX(-18px); }\nhtml[dir=\"ltr\"] .az-switch-card input:checked + i::after { transform: translateX(18px); }\n\n.az-form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 13px; }\n.az-col-2 { grid-column: span 2; }\n.az-field { display: flex; flex-direction: column; gap: 5px; min-width: 0; }\n.az-field > label { font-size: 12px; font-weight: 500; color: var(--ink-2); }\n.az-field input[type=\"text\"],\n.az-field input[type=\"number\"],\n.az-field input[type=\"password\"],\n.az-field select,\n.az-field textarea,\n.az-add-row input {\n  width: 100%;\n  min-height: 38px;\n  background: var(--input-bg);\n  border: 1px solid var(--line);\n  border-radius: var(--r-sm);\n  color: var(--ink);\n  font-size: 12.5px;\n  padding: 7px 11px;\n  outline: none;\n  transition: border-color var(--fast) var(--ease), box-shadow var(--fast) var(--ease);\n}\n.az-field textarea { resize: vertical; line-height: 1.7; font-family: var(--mono); font-size: 12px; }\n.az-field input:focus, .az-field select:focus, .az-field textarea:focus, .az-add-row input:focus {\n  border-color: var(--accent);\n  box-shadow: 0 0 0 3px var(--accent-bg);\n}\n.az-preset-row { display: flex; gap: 5px; flex-wrap: wrap; align-items: center; margin-top: 4px; }\n.az-mini-lbl { font-size: 11px; color: var(--ink-3); }\n.az-subsec { margin-top: 18px; padding-top: 16px; border-top: 1px solid var(--line); }\n.az-subsec-head h4 { font-size: 13.5px; font-weight: 600; color: var(--ink); margin-bottom: 4px; }\n.az-subsec-head small { display: block; font-size: 11.5px; color: var(--ink-3); margin-bottom: 10px; line-height: 1.7; }\n.az-inline-checks { display: flex; gap: 14px; flex-wrap: wrap; padding: 6px 0; }\n.az-check { display: inline-flex; align-items: center; gap: 7px; font-size: 12.5px; color: var(--ink-2); cursor: pointer; }\n.az-check input { width: 16px; height: 16px; accent-color: var(--accent); cursor: pointer; }\n.az-inline-btns { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-top: 8px; }\n\n.az-info-box {\n  margin-top: 16px;\n  padding: 15px;\n  border-radius: var(--r-md);\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n}\n.az-info-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12px; color: var(--ink-2); }\n.az-info-row code {\n  font-family: var(--mono);\n  font-size: 11.5px;\n  color: var(--accent-soft);\n  background: var(--input-bg);\n  border: 1px solid var(--line);\n  border-radius: 7px;\n  padding: 4px 9px;\n  word-break: break-all;\n  flex: 1;\n  min-width: 140px;\n}\nhtml[data-theme=\"light\"] .az-info-row code { color: var(--accent); }\n.az-sni-res { display: flex; flex-direction: column; gap: 6px; }\n.az-sni-row {\n  display: flex;\n  justify-content: space-between;\n  gap: 10px;\n  align-items: center;\n  padding: 8px 11px;\n  border-radius: var(--r-sm);\n  font-size: 12px;\n  background: var(--input-bg);\n  border: 1px solid var(--line);\n}\n.az-sni-row.ok { border-color: var(--ok-line); color: var(--ok); }\n.az-sni-row.bad { border-color: var(--bad-line); color: var(--bad); }\n\n.az-repeat-list { display: flex; flex-direction: column; gap: 8px; }\n.az-repeat-empty {\n  padding: 16px;\n  text-align: center;\n  font-size: 12px;\n  color: var(--ink-3);\n  border: 1px dashed var(--line-2);\n  border-radius: var(--r-md);\n}\n.az-repeat-item {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  gap: 12px;\n  padding: 10px 13px;\n  border-radius: var(--r-md);\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n}\n.az-repeat-item.is-off { opacity: .52; }\n.az-repeat-info { min-width: 0; flex: 1; }\n.az-repeat-info b { display: block; font-size: 12.5px; color: var(--ink); }\n.az-repeat-info small { color: var(--ink-3); font-size: 11.5px; }\n.az-repeat-acts { display: flex; gap: 6px; flex-shrink: 0; }\n.az-add-row { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }\n.az-add-row input { flex: 1; min-width: 140px; }\n\n/* Branding Split View + Realistic Phone / Browser Device Mockup */\n.az-split-preview {\n  display: grid;\n  grid-template-columns: minmax(0, 1.15fr) minmax(380px, 1fr);\n  gap: 16px;\n  align-items: start;\n}\n.az-preview-card { position: sticky; top: 76px; }\n.az-preview-shell {\n  margin-top: 12px;\n  border-radius: 20px;\n  border: 1px solid var(--line);\n  background: var(--surface-2);\n  padding: 16px 12px;\n  display: flex;\n  justify-content: center;\n  overflow: hidden;\n}\n.az-device-frame {\n  display: flex;\n  flex-direction: column;\n  width: 100%;\n  min-width: 0;\n  transition: max-width var(--base) var(--ease);\n}\n.az-preview-shell.is-mobile .az-device-frame {\n  max-width: 380px;\n  padding: 10px;\n  border-radius: 36px;\n  background: var(--device-bezel);\n  border: 1px solid var(--device-rim);\n  box-shadow: 0 24px 60px -20px rgba(0, 0, 0, .65);\n}\n.az-device-notch {\n  display: none;\n  width: 88px;\n  height: 20px;\n  border-radius: 99px;\n  background: #050608;\n  margin: 2px auto 8px;\n}\n.az-preview-shell.is-mobile .az-device-notch { display: block; }\n.az-browser-bar {\n  display: none;\n  align-items: center;\n  gap: 6px;\n  padding: 8px 12px;\n  background: var(--surface-3);\n  border: 1px solid var(--line);\n  border-bottom: 0;\n  border-radius: 12px 12px 0 0;\n}\n.az-browser-bar i { width: 9px; height: 9px; border-radius: 50%; background: var(--line-3); }\n.az-browser-bar i:nth-child(1) { background: #ef4444; }\n.az-browser-bar i:nth-child(2) { background: #f59e0b; }\n.az-browser-bar i:nth-child(3) { background: #22c55e; }\n.az-browser-bar span {\n  flex: 1;\n  margin-inline-start: 8px;\n  padding: 2px 10px;\n  border-radius: 6px;\n  font-family: var(--mono);\n  font-size: 10.5px;\n  color: var(--ink-3);\n  background: var(--surface);\n  direction: ltr;\n  text-align: center;\n}\n.az-preview-shell.is-desktop .az-browser-bar { display: flex; }\n.az-preview-shell iframe {\n  border: 0;\n  width: 100%;\n  height: 580px;\n  background: #0a0b0d;\n  border-radius: 26px;\n  display: block;\n}\n.az-preview-shell.is-desktop .az-device-frame {\n  overflow: hidden;\n  border-radius: 12px;\n  border: 1px solid var(--line);\n}\n.az-preview-shell.is-desktop .az-browser-bar {\n  border: 0;\n  border-bottom: 1px solid var(--line);\n  border-radius: 0;\n}\n.az-preview-shell.is-desktop iframe {\n  width: 900px;\n  max-width: none;\n  height: 980px;\n  border: 0;\n  border-radius: 0;\n  transform-origin: top right;\n  transform: scale(var(--desk-scale, 0.45));\n  margin-bottom: calc(980px * (var(--desk-scale, 0.45) - 1));\n}\n\n/* Theme Swatch Cards with Mini Wireframe */\n.az-theme-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; margin-top: 6px; }\n.az-theme-card {\n  display: flex;\n  flex-direction: column;\n  gap: 7px;\n  align-items: center;\n  padding: 8px;\n  border-radius: var(--r-md);\n  border: 1px solid var(--line);\n  background: var(--surface-2);\n  color: var(--ink-2);\n  font-size: 11.5px;\n  font-weight: 500;\n  transition: all var(--fast) var(--ease);\n}\n.az-theme-card > span {\n  position: relative;\n  width: 100%;\n  height: 44px;\n  border-radius: 8px;\n  border: 1px solid rgba(255, 255, 255, .12);\n  overflow: hidden;\n}\n.az-theme-card > span::before {\n  content: '';\n  position: absolute;\n  top: 7px;\n  left: 7px;\n  right: 7px;\n  height: 11px;\n  border-radius: 4px;\n  background: rgba(255, 255, 255, .12);\n}\n.az-theme-card > span::after {\n  content: '';\n  position: absolute;\n  bottom: 7px;\n  left: 7px;\n  width: 46%;\n  height: 10px;\n  border-radius: 4px;\n  background: var(--accent);\n  opacity: .8;\n}\n.az-theme-card[data-subtheme=\"light\"] > span { border-color: rgba(15, 23, 42, .15); }\n.az-theme-card[data-subtheme=\"light\"] > span::before { background: rgba(15, 23, 42, .1); }\n.az-theme-card:hover { border-color: var(--line-2); transform: translateY(-1px); }\n.az-theme-card.on { border-color: var(--accent); box-shadow: 0 0 0 2px var(--accent-bg); color: var(--ink); font-weight: 600; }\n\n.az-color-pick { display: flex; gap: 8px; align-items: center; }\n.az-color-pick input[type=\"color\"] {\n  width: 42px;\n  height: 38px;\n  flex: 0 0 42px;\n  border: 1px solid var(--line);\n  border-radius: var(--r-sm);\n  background: transparent;\n  padding: 2px;\n  cursor: pointer;\n}\n.az-remark-preview {\n  display: flex;\n  gap: 8px;\n  align-items: center;\n  flex-wrap: wrap;\n  margin-top: 6px;\n  padding: 8px 11px;\n  border-radius: var(--r-sm);\n  background: var(--input-bg);\n  border: 1px solid var(--line);\n  font-size: 11.5px;\n  color: var(--ink-3);\n}\n.az-remark-preview b { color: var(--accent-soft); font-family: var(--mono); font-weight: 500; word-break: break-all; }\nhtml[data-theme=\"light\"] .az-remark-preview b { color: var(--accent); }\n\n/* Floating Sticky Save Bar for Dirty State */\n.az-dirty-bar {\n  position: fixed;\n  bottom: 20px;\n  inset-inline: 0;\n  margin-inline: auto;\n  width: fit-content;\n  max-width: calc(100vw - 24px);\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  padding: 10px 12px 10px 14px;\n  border-radius: 999px;\n  background: var(--pop-bg);\n  border: 1px solid var(--accent-line);\n  box-shadow: var(--shadow-pop);\n  z-index: 90;\n  transform: translateY(120px);\n  opacity: 0;\n  pointer-events: none;\n  transition: transform 260ms var(--ease), opacity 200ms ease;\n}\n.az-dirty-bar.open { transform: translateY(0); opacity: 1; pointer-events: auto; }\n.az-dirty-msg { display: inline-flex; align-items: center; gap: 7px; font-size: 12.5px; font-weight: 500; color: var(--ink); white-space: nowrap; }\n.az-dirty-msg i { width: 8px; height: 8px; border-radius: 50%; background: var(--warn); box-shadow: 0 0 0 3px var(--warn-bg); }\n\n/* ==========================================================================\n   USERS VIEW\n   ========================================================================== */\n.azu-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin: 14px 0; }\n.azu-stat {\n  padding: 13px 15px;\n  border-radius: var(--r-md);\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n}\n.azu-stat .k { font-size: 11px; color: var(--ink-3); }\n.azu-stat .v { font-size: 1.25rem; font-weight: 700; color: var(--ink); margin-top: 2px; font-variant-numeric: tabular-nums; }\n\n.azu-toolbar { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 14px; }\n.azu-search {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex: 1;\n  min-width: 190px;\n  height: 36px;\n  padding: 0 11px;\n  border-radius: var(--r-sm);\n  border: 1px solid var(--line);\n  background: var(--input-bg);\n}\n.azu-search:focus-within { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-bg); }\n.azu-search svg { width: 15px; height: 15px; color: var(--ink-3); flex: 0 0 15px; }\n.azu-search input { flex: 1; border: 0; background: transparent; outline: none; font-size: 12.5px; color: var(--ink); }\n.azu-toolbar select {\n  height: 36px;\n  padding: 0 10px;\n  border-radius: var(--r-sm);\n  border: 1px solid var(--line);\n  background: var(--input-bg);\n  color: var(--ink);\n  font-size: 12px;\n  outline: none;\n}\n.azu-toolbar-actions { display: flex; gap: 6px; flex-wrap: wrap; }\n\n.azu-form {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 12px;\n  padding: 16px;\n  margin-bottom: 16px;\n  border-radius: var(--r-lg);\n  background: var(--surface-2);\n  border: 1px solid var(--accent-line);\n}\n.azu-field { display: flex; flex-direction: column; gap: 5px; }\n.azu-field-wide { grid-column: span 2; }\n.azu-field label { font-size: 12px; font-weight: 500; color: var(--ink-2); }\n.azu-field input, .azu-field select {\n  height: 38px;\n  padding: 0 11px;\n  border-radius: var(--r-sm);\n  border: 1px solid var(--line);\n  background: var(--input-bg);\n  color: var(--ink);\n  font-size: 12.5px;\n  outline: none;\n}\n.azu-field input:focus, .azu-field select:focus { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-bg); }\n.azj-picker { display: flex; gap: 7px; flex-wrap: wrap; }\n.azj-picker select { flex: 1; min-width: 82px; }\n.azj-clear {\n  height: 38px;\n  padding: 0 12px;\n  border-radius: var(--r-sm);\n  border: 1px solid var(--line-2);\n  background: var(--surface);\n  color: var(--ink-2);\n  font-size: 12px;\n}\n.azj-quick { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 6px; }\n.azj-quick button {\n  height: 26px;\n  padding: 0 10px;\n  border-radius: 999px;\n  border: 1px solid var(--line);\n  background: var(--surface);\n  color: var(--ink-2);\n  font-size: 11px;\n}\n.azj-quick button:hover { border-color: var(--accent-line); color: var(--accent); }\n.azj-preview { font-size: 11.5px; color: var(--accent-soft); margin-top: 4px; }\nhtml[data-theme=\"light\"] .azj-preview { color: var(--accent); }\n.azu-form-actions { grid-column: span 2; display: flex; gap: 8px; }\n\n.azu-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); gap: 12px; }\n.azu-card {\n  display: flex;\n  flex-direction: column;\n  gap: 11px;\n  padding: 16px;\n  border-radius: var(--r-lg);\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n  transition: border-color var(--fast) var(--ease);\n}\n.azu-card:hover { border-color: var(--line-2); }\n.azu-card.is-off { opacity: .66; }\n.azu-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }\n.azu-name { display: flex; align-items: center; gap: 8px; min-width: 0; }\n.azu-avatar {\n  width: 30px;\n  height: 30px;\n  flex: 0 0 30px;\n  border-radius: 9px;\n  display: grid;\n  place-items: center;\n  background: var(--accent-bg);\n  border: 1px solid var(--accent-line);\n  color: var(--accent);\n  font-size: 12.5px;\n  font-weight: 700;\n}\n.azu-name .nm { font-size: 13.5px; font-weight: 600; color: var(--ink); }\n.azu-name em { font-style: normal; font-size: 11px; color: var(--ink-3); font-weight: 500; }\n.azu-tag {\n  font-size: 10.5px;\n  font-weight: 600;\n  padding: 2px 8px;\n  border-radius: 999px;\n  border: 1px solid transparent;\n}\n.azu-tag.ok { background: var(--ok-bg); color: var(--ok); border-color: var(--ok-line); }\n.azu-tag.warn { background: var(--warn-bg); color: var(--warn); border-color: var(--warn-line); }\n.azu-tag.bad { background: var(--bad-bg); color: var(--bad); border-color: var(--bad-line); }\n.azu-tag.off { background: var(--surface-3); color: var(--ink-3); border-color: var(--line); }\n.azu-live {\n  font-size: 10px;\n  font-weight: 600;\n  padding: 2px 7px;\n  border-radius: 999px;\n  background: var(--ok-bg);\n  color: var(--ok);\n  border: 1px solid var(--ok-line);\n}\n.azu-bar { height: 6px; border-radius: 99px; background: var(--surface-3); overflow: hidden; }\n.azu-bar i { display: block; height: 100%; border-radius: 99px; background: var(--accent); transition: width .35s var(--ease); }\n.azu-bar.warn i { background: var(--warn); }\n.azu-bar.over i { background: var(--bad); }\n.azu-meta { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }\n.azu-meta .k { font-size: 10.5px; color: var(--ink-3); }\n.azu-meta .v { font-size: 11.5px; font-weight: 600; color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.azu-note { font-size: 11.5px; color: var(--ink-2); padding: 6px 10px; border-radius: 8px; background: var(--surface); border: 1px solid var(--line); }\n.azu-sub input {\n  width: 100%;\n  height: 32px;\n  padding: 0 10px;\n  border-radius: 8px;\n  border: 1px solid var(--line);\n  background: var(--input-bg);\n  color: var(--ink-3);\n  font-family: var(--mono);\n  font-size: 11px;\n  outline: none;\n}\n.azu-acts { display: flex; gap: 5px; flex-wrap: wrap; }\n.azu-acts button, .azu-acts a {\n  height: 28px;\n  padding: 0 9px;\n  border-radius: 7px;\n  border: 1px solid var(--line);\n  background: var(--surface);\n  color: var(--ink-2);\n  font-size: 11px;\n  font-weight: 500;\n  text-decoration: none;\n  display: inline-flex;\n  align-items: center;\n  transition: all var(--fast) var(--ease);\n}\n.azu-acts button:hover, .azu-acts a:hover { border-color: var(--accent-line); color: var(--ink); background: var(--surface-3); }\n.azu-acts button.danger { color: var(--bad); border-color: var(--bad-line); background: var(--bad-bg); }\n.azu-empty { padding: 34px 16px; text-align: center; color: var(--ink-3); font-size: 13px; }\n\n/* ==========================================================================\n   HEALTH, SYSTEM RESOURCES & TERMINAL LOGS\n   ========================================================================== */\n.azh-top { display: grid; grid-template-columns: 146px minmax(0, 1fr); gap: 20px; align-items: center; margin-top: 16px; }\n.azh-score { position: relative; width: 132px; height: 132px; display: grid; place-items: center; }\n.azh-ring { position: absolute; inset: 0; width: 132px; height: 132px; transform: rotate(-90deg); }\n.azh-ring-bg { fill: none; stroke: var(--surface-3); stroke-width: 9; }\n.azh-ring-fg {\n  fill: none;\n  stroke: var(--accent);\n  stroke-width: 9;\n  stroke-linecap: round;\n  stroke-dasharray: 326.73;\n  stroke-dashoffset: 326.73;\n  transition: stroke-dashoffset .65s var(--ease), stroke .3s ease;\n}\n.azh-score.is-warn .azh-ring-fg { stroke: var(--warn); }\n.azh-score.is-bad .azh-ring-fg { stroke: var(--bad); }\n.azh-score-body { position: relative; text-align: center; line-height: 1.2; }\n.azh-score-body b { display: block; font-family: var(--fa); font-size: 2rem; font-weight: 800; font-variant-numeric: tabular-nums; letter-spacing: 0; }\n.azh-score-body small { font-size: 13px; color: var(--ink-2); }\n\n.azh-facts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }\n.azh-fact {\n  padding: 14px 16px;\n  border-radius: var(--r-md);\n  border: 0;\n  background: var(--surface-2);\n  min-width: 0;\n}\n.azh-fact-k { display: block; font-size: 13px; color: var(--ink-2); }\n.azh-fact-v { display: block; margin-top: 4px; font-family: var(--fa); font-size: 14.5px; font-weight: 700; white-space: normal; overflow: visible; letter-spacing: 0; }\n.azh-fact[data-tone=\"ok\"] .azh-fact-v { color: var(--ok); }\n.azh-fact[data-tone=\"warn\"] .azh-fact-v { color: var(--warn); }\n.azh-fact[data-tone=\"bad\"] .azh-fact-v { color: var(--bad); }\n\n.az-sys-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-top: 14px; }\n.az-sys-card {\n  padding: 13px 15px;\n  border-radius: var(--r-md);\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n  display: flex;\n  flex-direction: column;\n  gap: 7px;\n}\n.az-sys-top { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: var(--ink-3); }\n.az-sys-top b { color: var(--ink); font-family: var(--mono); font-size: 13px; }\n.az-sys-card small { font-size: 13px; color: var(--ink-2); font-family: var(--fa); letter-spacing: 0; line-height: 1.55; }\n.az-sys-bar { height: 6px; border-radius: 99px; background: var(--surface-3); overflow: hidden; }\n.az-sys-bar i { display: block; height: 100%; border-radius: 99px; background: var(--ok); transition: width .4s var(--ease); }\n.az-sys-bar.warn i { background: var(--warn); }\n.az-sys-bar.bad i { background: var(--bad); }\n\n.azh-warn { margin-top: 14px; padding: 13px 15px; border-radius: var(--r-md); border: 1px solid var(--warn-line); background: var(--warn-bg); }\n.azh-warn.is-advice-only { border-color: var(--accent-line); background: var(--accent-bg); }\n.azh-warn-head { font-size: 12.5px; color: var(--warn); margin-bottom: 5px; }\n.azh-advice-head { font-size: 11.5px; font-weight: 600; color: var(--accent-soft); margin: 10px 0 4px; }\nhtml[data-theme=\"light\"] .azh-advice-head { color: var(--accent); }\n.azh-warn.is-advice-only .azh-advice-head { margin-top: 0; }\n.azh-warn ul { padding-inline-start: 18px; font-size: 12px; line-height: 1.9; color: var(--ink-2); }\n\n.azh-actions { display: flex; gap: 8px; flex-wrap: wrap; }\n.azh-table-wrap { overflow-x: auto; margin-top: 14px; border-radius: var(--r-md); border: 1px solid var(--line); }\n.azh-table { width: 100%; border-collapse: collapse; font-size: 12.5px; }\n.azh-table th { text-align: start; font-size: 11px; font-weight: 600; color: var(--ink-3); padding: 9px 12px; background: var(--surface-2); border-bottom: 1px solid var(--line); white-space: nowrap; }\n.azh-table td { padding: 10px 12px; border-bottom: 1px solid var(--line); vertical-align: middle; }\n.azh-table tbody tr:last-child td { border-bottom: 0; }\n.azh-table tbody tr:hover td { background: var(--surface-2); }\n.azh-table tbody tr.is-bad td { background: var(--bad-bg); }\n.azh-name { max-width: 260px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.azh-proto { font-family: var(--mono); font-size: 10.5px; padding: 2px 7px; border-radius: 6px; border: 1px solid var(--line); background: var(--surface-2); direction: ltr; display: inline-block; }\n.azh-ms { font-family: var(--mono); font-size: 12px; font-weight: 600; }\n.azh-ms[data-tone=\"ok\"] { color: var(--ok); }\n.azh-ms[data-tone=\"warn\"] { color: var(--warn); }\n.azh-ms[data-tone=\"bad\"] { color: var(--bad); }\n.azh-state { display: inline-flex; padding: 2px 9px; border-radius: 99px; font-size: 11px; font-weight: 600; white-space: nowrap; }\n.azh-state.ok { color: var(--ok); background: var(--ok-bg); }\n.azh-state.bad { color: var(--bad); background: var(--bad-bg); }\n.azh-state.skip { color: var(--ink-3); background: var(--surface-3); }\n.azh-empty { text-align: center; color: var(--ink-3); padding: 24px 8px; font-size: 12.5px; }\n.azh-foot { margin-top: 10px; font-size: 11.5px; color: var(--ink-3); }\n.az-skel { display: inline-block; width: 56px; height: 8px; border-radius: 99px; background: linear-gradient(90deg, var(--surface-2), var(--line-2), var(--surface-2)); background-size: 200% 100%; animation: azSkel 1.2s ease infinite; vertical-align: middle; margin-inline-end: 8px; }\n@keyframes azSkel { 0% { background-position: 100% 0; } 100% { background-position: -100% 0; } }\n\n/* Terminal Log Box */\n.az-term {\n  margin-top: 12px;\n  border-radius: var(--r-md);\n  border: 1px solid var(--line);\n  overflow: hidden;\n  background: var(--log-bg);\n}\n.az-term-bar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  flex-wrap: wrap;\n  padding: 8px 12px;\n  background: rgba(255, 255, 255, .04);\n  border-bottom: 1px solid rgba(255, 255, 255, .08);\n}\n.az-term-dots { display: inline-flex; align-items: center; gap: 6px; }\n.az-term-dots i { width: 9px; height: 9px; border-radius: 50%; }\n.az-term-dots i:nth-child(1) { background: #ef4444; }\n.az-term-dots i:nth-child(2) { background: #f59e0b; }\n.az-term-dots i:nth-child(3) { background: #22c55e; }\n.az-term-dots span { margin-inline-start: 6px; font-family: var(--mono); font-size: 11px; color: #94a3b8; }\n.az-term-tools { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }\n.az-logs {\n  margin: 0;\n  padding: 13px 15px;\n  background: var(--log-bg);\n  color: var(--log-ink);\n  font-family: var(--mono);\n  font-size: 11.5px;\n  line-height: 1.7;\n  max-height: 340px;\n  overflow: auto;\n  white-space: pre-wrap;\n  word-break: break-word;\n}\n.az-logs--detail { max-height: 390px; border-radius: var(--r-md); border: 1px solid var(--line); }\n.az-logs .err { color: #f87171; }\n.az-logs .warn { color: #fbbf24; }\n.az-logs .info { color: #93c5fd; }\n\n/* ==========================================================================\n   MODALS, COMMAND PALETTE, TOASTS & FOOTER\n   ========================================================================== */\n.cinema-modal-backdrop {\n  position: fixed;\n  inset: 0;\n  z-index: 1000;\n  display: none;\n  align-items: center;\n  justify-content: center;\n  padding: 18px;\n  background: var(--scrim);\n  backdrop-filter: blur(8px);\n  -webkit-backdrop-filter: blur(8px);\n}\n.cinema-modal-backdrop.active { display: flex; animation: azFade .16s ease; }\n@keyframes azFade { from { opacity: 0; } to { opacity: 1; } }\n.cinema-modal-box {\n  width: min(94vw, 400px);\n  padding: 18px;\n  border-radius: var(--r-xl);\n  background: var(--pop-bg);\n  border: 1px solid var(--line-2);\n  box-shadow: var(--shadow-pop);\n}\n.az-modal-wide { width: min(94vw, 760px); }\n.modal-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; margin-bottom: 14px; }\n.modal-top h3 { font-size: 14.5px; font-weight: 700; color: var(--ink); min-width: 0; flex: 1; overflow-wrap: anywhere; word-break: break-word; line-height: 1.5; }\n.btn-close-modal {\n  width: 30px;\n  height: 30px;\n  flex: 0 0 30px;\n  border-radius: 8px;\n  border: 1px solid var(--line);\n  background: var(--surface-2);\n  color: var(--ink-2);\n  font-size: 18px;\n  line-height: 1;\n  display: grid;\n  place-items: center;\n}\n.btn-close-modal:hover { color: var(--ink); border-color: var(--line-2); }\n.modal-center { display: flex; flex-direction: column; align-items: center; gap: 12px; }\n#qrcodeWrapper { background: #fff; padding: 10px; border-radius: 14px; box-shadow: 0 8px 24px rgba(0, 0, 0, .2); }\n#qrcodeWrapper svg { display: block; width: 220px; height: 220px; }\n.qr-notice { font-size: 12px; color: var(--ink-3); text-align: center; }\n\n/* Command Palette */\n.az-cmd-backdrop {\n  position: fixed;\n  inset: 0;\n  z-index: 1400;\n  display: none;\n  align-items: flex-start;\n  justify-content: center;\n  padding: 12vh 16px 24px;\n  background: var(--scrim);\n  backdrop-filter: blur(8px);\n  -webkit-backdrop-filter: blur(8px);\n}\n.az-cmd-backdrop.open { display: flex; animation: azFade .14s ease; }\n.az-cmd {\n  width: min(94vw, 560px);\n  border-radius: var(--r-xl);\n  background: var(--pop-bg);\n  border: 1px solid var(--line-2);\n  box-shadow: var(--shadow-pop);\n  overflow: hidden;\n}\n.az-cmd-search {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  padding: 13px 16px;\n  border-bottom: 1px solid var(--line);\n}\n.az-cmd-search svg { width: 17px; height: 17px; color: var(--ink-3); flex: 0 0 17px; }\n.az-cmd-input { flex: 1; border: 0; background: transparent; outline: none; font-size: 13.5px; color: var(--ink); }\n.az-cmd-esc { font-family: var(--mono); font-size: 10px; padding: 2px 6px; border-radius: 5px; background: var(--surface-2); border: 1px solid var(--line); color: var(--ink-3); }\n.az-cmd-list { max-height: 360px; overflow-y: auto; padding: 6px; }\n.az-cmd-group { font-size: 10.5px; font-weight: 600; color: var(--ink-4); padding: 8px 10px 4px; }\n.az-cmd-item { display: flex; align-items: center; gap: 11px; padding: 9px 11px; border-radius: var(--r-sm); cursor: pointer; }\n.az-cmd-item.sel, .az-cmd-item:hover { background: var(--accent-bg); }\n.az-cmd-item-ico { width: 28px; height: 28px; flex: 0 0 28px; border-radius: 7px; display: grid; place-items: center; background: var(--surface-2); border: 1px solid var(--line); color: var(--ink-2); }\n.az-cmd-item.sel .az-cmd-item-ico { color: var(--accent); border-color: var(--accent-line); }\n.az-cmd-item-ico svg { width: 14px; height: 14px; }\n.az-cmd-item-text { display: flex; flex-direction: column; min-width: 0; }\n.az-cmd-item-text b { font-size: 12.5px; font-weight: 600; color: var(--ink); }\n.az-cmd-item-text small { font-size: 11px; color: var(--ink-3); }\n.az-cmd-empty { padding: 24px; text-align: center; color: var(--ink-3); font-size: 12.5px; }\n.az-cmd-foot { display: flex; gap: 14px; padding: 8px 14px; border-top: 1px solid var(--line); font-size: 11px; color: var(--ink-3); background: var(--surface-2); }\n.az-cmd-kbd { font-family: var(--mono); font-size: 10px; padding: 1px 5px; border-radius: 4px; background: var(--surface); border: 1px solid var(--line); margin-inline-end: 4px; }\n\n/* Toasts */\n#bkToast, .cinema-toast {\n  position: fixed;\n  bottom: 20px;\n  inset-inline-end: 20px;\n  z-index: 1200;\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  pointer-events: none;\n  max-width: min(380px, calc(100vw - 24px));\n}\n.az-toast {\n  pointer-events: auto;\n  position: relative;\n  overflow: hidden;\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  padding: 11px 14px;\n  border-radius: var(--r-md);\n  background: var(--pop-bg);\n  border: 1px solid var(--line-2);\n  box-shadow: var(--shadow-pop);\n  cursor: pointer;\n  animation: azToastIn 220ms var(--ease);\n}\n.az-toast.is-out { animation: azToastOut 220ms var(--ease) forwards; }\n@keyframes azToastIn { from { opacity: 0; transform: translateY(10px) scale(.97); } to { opacity: 1; transform: none; } }\n@keyframes azToastOut { to { opacity: 0; transform: translateY(8px) scale(.97); } }\n.az-toast-ico { width: 24px; height: 24px; flex: 0 0 24px; border-radius: 7px; display: grid; place-items: center; }\n.az-toast-ico svg { width: 14px; height: 14px; }\n.az-toast--ok .az-toast-ico { background: var(--ok-bg); color: var(--ok); }\n.az-toast--bad .az-toast-ico { background: var(--bad-bg); color: var(--bad); }\n.az-toast--warn .az-toast-ico { background: var(--warn-bg); color: var(--warn); }\n.az-toast--info .az-toast-ico { background: var(--info-bg); color: var(--info); }\n.az-toast-text { display: flex; flex-direction: column; font-size: 12.5px; color: var(--ink); line-height: 1.5; }\n.az-toast-text small { color: var(--ink-2); font-size: 12px; }\n.az-toast-bar { position: absolute; bottom: 0; inset-inline-start: 0; height: 2px; width: 100%; background: var(--accent); transform-origin: right; animation: azBar linear forwards; }\n.az-toast--ok .az-toast-bar { background: var(--ok); }\n.az-toast--bad .az-toast-bar { background: var(--bad); }\n.az-toast--warn .az-toast-bar { background: var(--warn); }\n@keyframes azBar { from { transform: scaleX(1); } to { transform: scaleX(0); } }\n\n/* Footer */\n.az-foot {\n  margin-top: 22px;\n  padding: 14px 0 6px;\n  border-top: 1px solid var(--line);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  gap: 8px;\n  font-size: 11.5px;\n  color: var(--ink-3);\n}\n.az-foot-dot { width: 3px; height: 3px; border-radius: 50%; background: var(--ink-4); }\n\n/* Mobile Bottom Dock */\n.az-tabs { display: none; }\n\n/* Compact Density */\nbody.az-compact .az-card { padding: 14px 16px; border-radius: var(--r-lg); }\nbody.az-compact .az-stat { padding: 13px 15px; }\nbody.az-compact .az-hero { padding: 18px 20px; }\nbody.az-compact .az-top { min-height: 52px; }\nbody.az-compact .bku-table td, body.az-compact .bku-table th { padding: 7px 10px; }\n\n/* ==========================================================================\n   RESPONSIVE BREAKPOINTS\n   ========================================================================== */\n@media (max-width: 1180px) {\n  .az-hero { grid-template-columns: 1fr; gap: 18px; }\n  .az-hero-meters { justify-content: flex-start; flex-wrap: wrap; }\n  .az-hero-chips { max-width: none; }\n  .az-stat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  .az-bento-row { grid-template-columns: 1fr; }\n  .az-quick-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  .az-cmd-pill { min-width: auto; }\n  .az-cmd-pill span, .az-cmd-pill kbd { display: none; }\n}\n@media (max-width: 980px) {\n  .az-split-preview { grid-template-columns: 1fr; }\n  .az-preview-card { position: static; }\n  .az-metrics, .azu-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n}\n@media (max-width: 860px) {\n  .az-shell, body.az-folded .az-shell { grid-template-columns: minmax(0, 1fr); }\n  .az-side {\n    position: fixed;\n    top: 0;\n    bottom: 0;\n    inset-inline-start: 0;\n    width: min(278px, 84vw);\n    transform: translateX(105%);\n    box-shadow: var(--shadow-pop);\n  }\n  html[dir=\"ltr\"] .az-side { transform: translateX(-105%); }\n  body.az-drawer-open .az-side { transform: translateX(0); }\n  body.az-folded .az-side-brandtext,\n  body.az-folded .az-nav-group,\n  body.az-folded .az-nav-text,\n  body.az-folded .az-nav-count,\n  body.az-folded .az-side-healthtext,\n  body.az-folded .az-side-ram,\n  body.az-folded .az-side-brandtag { display: revert; }\n  body.az-folded .az-side-head { flex-direction: row; }\n  body.az-folded .az-nav-item { justify-content: flex-start; padding: 8px 10px; }\n  .az-side-fold { display: none; }\n  .az-top-burger { display: flex; }\n  .az-top-live { display: none; }\n  .az-main { padding: 0 14px 96px; }\n  .az-top { margin: 0 -14px 4px; padding-inline: 14px; }\n  .az-top-cta { display: none; }\n  .az-set-pop { inset-inline-end: 0; inset-inline-start: auto; max-width: calc(100vw - 24px); }\n  .az-dirty-bar { bottom: 82px; }\n  #bkToast, .cinema-toast { bottom: 84px; inset-inline-end: 12px; }\n\n  .az-tabs {\n    position: fixed;\n    bottom: 10px;\n    inset-inline: 10px;\n    z-index: 30;\n    display: grid;\n    grid-template-columns: repeat(6, 1fr);\n    gap: 2px;\n    padding: 6px;\n    border-radius: 18px;\n    background: var(--dock-bg);\n    backdrop-filter: var(--blur);\n    -webkit-backdrop-filter: var(--blur);\n    border: 1px solid var(--line-2);\n    box-shadow: var(--shadow-pop);\n  }\n  .az-tab {\n    display: flex;\n    flex-direction: column;\n    align-items: center;\n    justify-content: center;\n    gap: 2px;\n    padding: 6px 2px;\n    border-radius: 12px;\n    text-decoration: none;\n    color: var(--ink-3);\n    font-size: 10px;\n    font-weight: 500;\n    border: 0;\n    background: transparent;\n    transition: all var(--fast) var(--ease);\n  }\n  .az-tab svg { width: 19px; height: 19px; }\n  .az-tab.active { color: var(--accent); background: var(--accent-bg); font-weight: 600; }\n}\n@media (max-width: 680px) {\n  .az-form-grid, .azu-form { grid-template-columns: 1fr; }\n  .az-col-2, .azu-field-wide, .azu-form-actions { grid-column: span 1; }\n  .bku-cards, .az-sys-grid, .az-quick-grid { grid-template-columns: 1fr; }\n  .azh-top { grid-template-columns: 1fr; justify-items: center; }\n  .azh-facts { width: 100%; grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  .azu-list, .nodes-grid { grid-template-columns: 1fr; }\n  .az-card { padding: 16px; border-radius: var(--r-lg); }\n  .az-hero { padding: 18px; }\n  .az-hero-meters { flex-direction: column; align-items: stretch; }\n  .az-orb { margin-inline: auto; width: 112px; height: 112px; flex: 0 0 112px; }\n  .az-stat-grid { gap: 9px; }\n  .az-stat { padding: 14px; }\n  .az-stat-v { font-size: 1.25rem; }\n  .az-stat-ico { width: 32px; height: 32px; flex: 0 0 32px; }\n  .az-theme-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  .az-proto-pills { grid-template-columns: 1fr; }\n}\n\n@media (prefers-reduced-motion: reduce) {\n  *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }\n}\n\n/* Custom Naming Editors & Badges */\n.az-name-grid {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 10px;\n}\n@media (max-width: 680px) { .az-name-grid { grid-template-columns: 1fr; } }\n.az-name-item {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  padding: 10px 11px;\n  border-radius: var(--r-sm);\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n}\n.az-name-item label {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  font-size: 11px;\n  color: var(--ink-3);\n  gap: 6px;\n}\n.az-name-item label code { font-family: var(--mono); color: var(--ink-2); font-size: 10.5px; }\n.az-name-item input {\n  height: 34px;\n  padding: 0 10px;\n  border-radius: 7px;\n  border: 1px solid var(--line);\n  background: var(--input-bg);\n  color: var(--ink);\n  font-size: 12px;\n  outline: none;\n}\n.az-name-item input:focus { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-bg); }\n.az-live-preview-list { display: flex; flex-direction: column; gap: 5px; margin-top: 7px; }\n.az-live-chip {\n  padding: 6px 10px;\n  border-radius: 7px;\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n  font-family: var(--fa);\n  font-size: 11.5px;\n  color: var(--ink-2);\n  direction: ltr;\n  unicode-bidi: plaintext;\n  text-align: left;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n#azbTabs .az-subtab { padding: 6px 10px; }\n.node-badge-tag.badge-renamed { color: var(--violet); border-color: var(--violet-line); background: var(--violet-bg); }\n.azu-subname-badge {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  font-size: 11px;\n  padding: 2px 8px;\n  border-radius: 6px;\n  color: var(--accent-soft);\n  background: var(--accent-bg);\n  border: 1px solid var(--accent-line);\n}\nhtml[data-theme=\"light\"] .azu-subname-badge { color: var(--accent); }\n\n/* ==========================================================================\n   AZ POLISH & NEW COMPONENTS (health errors, paths editor, accessibility)\n   ========================================================================== */\n.az-subtabs { flex-wrap: wrap; overflow-x: visible; scroll-behavior: smooth; -webkit-overflow-scrolling: touch; }\n.az-subtab:focus-visible, .az-btn:focus-visible, .az-icon-btn:focus-visible, .az-nav-item:focus-visible,\n.az-tab:focus-visible, .az-quick-item:focus-visible, .az-switch-card input:focus-visible + i,\n.az-chipbtn:focus-visible, .az-theme-card:focus-visible, .az-swatch:focus-visible {\n  outline: 2px solid var(--accent);\n  outline-offset: 2px;\n}\nhtml { scrollbar-color: color-mix(in srgb, var(--ink-3) 45%, transparent) transparent; }\nhtml[data-theme=\"light\"] { scrollbar-color: rgba(15,23,42,.22) transparent; }\n@media (min-width: 981px) {\n  .az-theme-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }\n}\n.az-theme-card { min-height: 74px; }\n.az-theme-card b { font-size: 11.5px; }\n.azh-errors {\n  margin-top: 12px;\n  padding: 12px 14px;\n  border-radius: var(--r-md);\n  border: 1px solid color-mix(in srgb, var(--bad) 26%, var(--line));\n  background: color-mix(in srgb, var(--bad) 6%, var(--surface-2));\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n}\n.azh-errors[hidden] { display: none !important; }\n.azh-errors-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; flex-wrap: wrap; }\n.azh-errors-head b { font-size: 12px; color: var(--ink); }\n.azh-errors-head small { font-size: 10.5px; color: var(--ink-3); }\n.azh-err-line { display: flex; align-items: flex-start; gap: 8px; }\n.azh-err-eng {\n  flex: 0 0 auto;\n  font-family: var(--mono);\n  font-size: 10px;\n  padding: 2px 6px;\n  border-radius: 5px;\n  color: var(--bad);\n  border: 1px solid color-mix(in srgb, var(--bad) 30%, transparent);\n  background: color-mix(in srgb, var(--bad) 10%, transparent);\n}\n.azh-err-line code {\n  min-width: 0;\n  font-family: var(--mono);\n  font-size: 10.5px;\n  line-height: 1.7;\n  color: var(--ink-2);\n  overflow-wrap: anywhere;\n  white-space: pre-wrap;\n}\n.az-card-sub code, .az-callout code {\n  font-family: var(--mono);\n  font-size: 10.5px;\n  padding: 1px 5px;\n  border-radius: 5px;\n  background: var(--surface-2);\n  border: 1px solid var(--line);\n  direction: ltr;\n  unicode-bidi: embed;\n}\n.azu-name .nm { overflow-wrap: anywhere; }\n.azu-acts { row-gap: 6px; }\n.az-term-tools { gap: 6px; flex-wrap: wrap; justify-content: flex-end; }\n@media (max-width: 860px) {\n  .az-content { padding-bottom: 6px; }\n  .az-tabs { padding-bottom: calc(6px + env(safe-area-inset-bottom)); }\n}\n@media (prefers-reduced-motion: reduce) {\n  .az-subtabs { scroll-behavior: auto; }\n}\n\n\n/* AZ local enhancements */\n/* ==========================================================================\n   AZ PANEL v3 — VIVID, BRIGHT, PLAYFUL DESIGN SYSTEM & COMPONENT LAYER\n   Light default (#F2F9FF) · Rich Navy Dark (#0A1230)\n   Signature Gradient #12E2C8 -> #3DB2FF (ink #06222E — NEVER white!)\n   Consistent metric coding: Turquoise (Traffic), Blue (Configs), Violet (Users), Pink (Highlights)\n   ========================================================================== */\n\n/* Flat bright canvas — zero dot-grid noise, zero neon glow */\n.az-bg, .az-bg-grid { background: var(--bg) !important; background-image: none !important; }\n.az-bg-grid { display: none !important; }\n\nbody {\n  font-family: var(--fa) !important;\n  font-size: 15px !important;\n  line-height: 1.65 !important;\n  color: var(--ink);\n  background: var(--bg);\n  font-variant-numeric: tabular-nums;\n}\n/* Ensure Persian text NEVER uses monospace or letter-spacing */\nbody, h1, h2, h3, h4, p, span, b, strong, small, label, button, a, th, td, li {\n  letter-spacing: 0;\n}\n.mono, code, pre, .az-logs { font-family: var(--mono) !important; }\n\n.az-content {\n  max-width: 1280px !important;\n  margin-inline: auto;\n  width: 100%;\n  padding: 24px 28px 48px !important;\n  gap: 28px !important;\n}\n.view-page.active {\n  display: flex;\n  flex-direction: column;\n  gap: 28px;\n  animation: azV3In 220ms var(--ease) both;\n}\n@keyframes azV3In {\n  from { opacity: 0; transform: translateY(6px); }\n  to { opacity: 1; transform: none; }\n}\n\n/* Concentric shape hierarchy — space and tone first, borders last */\n.az-card, .az-stat, .node-item-card, .azu-card, .az-sys-card, .az-switch-card, .az-sub-card, .bku-card, .azc-card {\n  border-radius: 22px !important;\n  background: var(--surface);\n  border: 0 !important;\n  box-shadow: var(--shadow-card) !important;\n}\n.az-card { padding: 22px 24px !important; }\n.az-card-title { font-size: 18px !important; font-weight: 800 !important; color: var(--ink) !important; }\n.az-card-title-sm { font-size: 17px !important; font-weight: 800 !important; color: var(--ink) !important; }\n.az-card-sub { font-size: 14px !important; color: var(--ink-2) !important; }\n.az-card-link { color: var(--accent-text) !important; font-size: 13.5px !important; font-weight: 700 !important; text-decoration: none; white-space: nowrap; }\n.az-card-link:hover { text-decoration: underline; }\n\n/* Slim right-side sidebar — collapses cleanly to 72px icons with tooltips */\n.az-side {\n  width: 244px;\n  background: var(--surface) !important;\n  border-inline-end: 0 !important;\n  box-shadow: var(--shadow-card) !important;\n  padding: 20px 14px !important;\n  gap: 8px;\n}\n.az-side-mark {\n  border-radius: 14px !important;\n  background: var(--grad) !important;\n  color: var(--grad-ink) !important;\n  border: 0 !important;\n}\n.az-side-brandtext b { font-size: 16px !important; font-weight: 800 !important; color: var(--ink) !important; }\n.az-side-brandtext small, #azBrandTagline {\n  font-size: 13px !important;\n  color: var(--ink-2) !important;\n  white-space: normal !important;\n  overflow: visible !important;\n  text-overflow: clip !important;\n  line-height: 1.35 !important;\n}\n.az-side-fold {\n  border-radius: 999px !important;\n  background: var(--surface-2) !important;\n  border: 0 !important;\n  color: var(--ink-2) !important;\n  min-width: 34px; min-height: 34px;\n}\n.az-side-nav { gap: 4px !important; }\n.az-nav-item {\n  position: relative;\n  border-radius: 14px !important;\n  padding: 11px 14px !important;\n  font-size: 14.5px !important;\n  font-weight: 600 !important;\n  color: var(--ink-2) !important;\n  border: 0 !important;\n  white-space: nowrap;\n  min-height: 44px;\n  transition: background 180ms var(--ease), color 180ms var(--ease), transform 180ms var(--ease);\n}\n.az-nav-text { overflow: visible !important; text-overflow: clip !important; }\n.az-nav-item:hover { background: var(--surface-2) !important; color: var(--ink) !important; transform: none !important; }\n.az-nav-item.active {\n  background: var(--grad) !important;\n  color: var(--grad-ink) !important;\n  font-weight: 800 !important;\n  box-shadow: 0 10px 24px -14px rgba(18, 226, 200, .55) !important;\n}\n.az-nav-item.active::before { display: none !important; }\n.az-nav-item.active .az-nav-ico svg { stroke: var(--grad-ink) !important; }\n.az-nav-count {\n  border-radius: 999px !important;\n  font-size: 13px !important;\n  font-weight: 700 !important;\n  background: var(--surface-2) !important;\n  color: var(--ink) !important;\n  padding: 1px 10px !important;\n  min-width: 28px;\n  text-align: center;\n}\n.az-nav-item.active .az-nav-count {\n  background: rgba(6, 34, 46, .14) !important;\n  color: var(--grad-ink) !important;\n}\n/* Collapsed sidebar tooltips */\nbody.az-folded .az-side { width: 72px !important; padding-inline: 10px !important; }\nbody.az-folded .az-nav-item { justify-content: center; padding-inline: 0 !important; }\nbody.az-folded .az-nav-item[data-tip]:hover::after,\nbody.az-folded .az-nav-item[data-tip]:focus-visible::after {\n  content: attr(data-tip);\n  position: absolute;\n  inset-inline-start: calc(100% + 12px);\n  top: 50%;\n  transform: translateY(-50%);\n  background: var(--ink);\n  color: var(--bg);\n  font-size: 13px;\n  font-weight: 600;\n  padding: 6px 12px;\n  border-radius: 999px;\n  white-space: nowrap;\n  z-index: 90;\n  box-shadow: var(--shadow-pop);\n  pointer-events: none;\n}\n.az-side-foot { background: transparent !important; border: 0 !important; padding: 8px 0 0 !important; }\n.az-side-logout {\n  display: flex !important; align-items: center; justify-content: center; gap: 8px;\n  width: 100%; min-height: 44px; border-radius: 999px !important;\n  background: var(--surface-2) !important; border: 0 !important;\n  color: var(--ink-2) !important; font-size: 14px !important; font-weight: 600 !important; text-decoration: none;\n}\n.az-side-logout:hover { background: var(--bad-bg) !important; color: var(--bad) !important; }\n\n/* Compact Top Bar */\n.az-top {\n  background: var(--bg-elev) !important;\n  border-bottom: 1px solid var(--line) !important;\n  backdrop-filter: var(--blur);\n  min-height: 64px;\n  padding-inline: 28px !important;\n}\n.az-top-title { font-size: 19px !important; font-weight: 800 !important; color: var(--ink) !important; }\n.az-top-crumb { font-size: 13px !important; color: var(--ink-2) !important; overflow: visible !important; }\n.az-cmd-pill {\n  border-radius: 999px !important;\n  background: var(--surface) !important;\n  border: 0 !important;\n  box-shadow: var(--shadow-sm) !important;\n  color: var(--ink-2) !important;\n  min-height: 42px !important; height: 42px !important;\n  padding-inline: 16px !important;\n  font-size: 13.5px !important;\n  min-width: 170px;\n}\n.az-cmd-pill span { overflow: visible !important; white-space: nowrap !important; }\n.az-cmd-pill kbd { font-size: 13px !important; border-radius: 999px !important; padding: 1px 8px !important; background: var(--surface-2) !important; border: 0 !important; }\n.az-top-live, .az-set-btn {\n  border-radius: 999px !important;\n  background: var(--surface) !important;\n  border: 0 !important;\n  box-shadow: var(--shadow-sm) !important;\n  color: var(--ink-2) !important;\n  min-height: 42px !important; height: 42px !important;\n}\n.az-set-btn { width: 42px !important; flex: 0 0 42px !important; cursor: pointer; }\n.az-top-live-num, .az-top-live-num i { font-size: 13px !important; }\n\n/* Single theme icon rule */\nhtml[data-theme=\"dark\"] .az-theme-ico-light { display: block !important; }\nhtml[data-theme=\"dark\"] .az-theme-ico-dark { display: none !important; }\nhtml[data-theme=\"light\"] .az-theme-ico-dark { display: block !important; }\nhtml[data-theme=\"light\"] .az-theme-ico-light { display: none !important; }\n\n/* Buttons & Inputs — pill buttons, 14px inputs, NEVER white on signature gradient */\n.az-btn, .btn-node-copy, .btn-node-qr, .btn-node-dl, .az-icon-btn,\n.azu-acts button, .azu-acts a, .azj-quick button, .az-chipbtn,\n.az-subtab, .az-user-insight__actions button, .azu-bulk-actions button, .azu-quick-copy {\n  border-radius: 999px !important;\n  font-size: 13.5px !important;\n  font-weight: 600 !important;\n  min-height: 40px;\n  transition: transform 180ms var(--ease), background-color 180ms var(--ease), box-shadow 180ms var(--ease), filter 180ms var(--ease);\n}\n.az-btn--primary {\n  background: var(--grad) !important;\n  color: var(--grad-ink) !important;\n  border: 0 !important;\n  font-weight: 800 !important;\n  min-height: 44px;\n  padding-inline: 22px;\n  box-shadow: 0 10px 24px -12px rgba(18, 226, 200, .55) !important;\n}\n.az-btn--primary:hover { filter: brightness(1.04); transform: translateY(-1px); }\n.az-btn--soft { background: var(--accent-bg) !important; color: var(--accent-text) !important; border: 0 !important; }\n.az-btn--ghost { background: var(--surface-2) !important; color: var(--ink) !important; border: 0 !important; }\n.az-btn--danger { background: var(--bad-bg) !important; color: var(--bad) !important; border: 0 !important; }\n.az-btn--sm { min-height: 36px; height: auto; padding: 6px 14px; font-size: 13px !important; }\n.az-btn--xs { min-height: 34px; height: auto; padding: 4px 12px; font-size: 13px !important; }\n.az-btn:active, .azu-quick-copy:active { transform: scale(.97); }\nbutton:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible {\n  outline: none !important;\n  box-shadow: 0 0 0 3px color-mix(in srgb, #3DB2FF 48%, transparent) !important;\n}\n\ninput[type=\"text\"], input[type=\"number\"], input[type=\"password\"], input[type=\"url\"], input[type=\"search\"], input[type=\"time\"], select, textarea {\n  border-radius: 14px !important;\n  background-color: var(--input-bg) !important;\n  border: 1px solid var(--line-2) !important;\n  color: var(--ink) !important;\n  font-size: 14.5px !important;\n}\ninput:focus, select:focus, textarea:focus { border-color: #3DB2FF !important; }\n.az-field label, .azu-field label { font-size: 13.5px !important; font-weight: 700 !important; color: var(--ink) !important; }\nsmall { font-size: 13px; }\n\n/* Section tabs (Connections hub & Settings) */\n.az-subtabs, .az-conn-tabs {\n  display: flex; flex-wrap: wrap; gap: 4px;\n  padding: 6px; border-radius: 20px;\n  background: var(--surface-2);\n  width: fit-content; max-width: 100%;\n}\n.az-subtab, .az-conn-tab {\n  border: 0; background: transparent; color: var(--ink-2);\n  padding: 8px 14px; min-height: 38px; border-radius: 14px;\n  font-family: inherit; font-size: 13px; font-weight: 700; cursor: pointer;\n  text-decoration: none; display: inline-flex; align-items: center; gap: 6px;\n}\n.az-subtab.on, .az-conn-tab.on {\n  background: var(--grad) !important;\n  color: var(--grad-ink) !important;\n  box-shadow: 0 8px 18px -10px rgba(61, 178, 255, .45);\n}\n\n/* ==========================================================================\n   DASHBOARD — Variation A (Vivid Gradient Hero + 7/5 Split + 4 Color Tiles)\n   ========================================================================== */\n.az-v3-hero {\n  position: relative; overflow: hidden;\n  border-radius: 26px !important;\n  background: var(--grad) !important;\n  color: var(--grad-ink) !important;\n  padding: 28px 30px !important;\n  display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap;\n  box-shadow: 0 22px 48px -22px rgba(61, 178, 255, .55) !important;\n}\n.az-v3-hero-art { position: absolute; inset-inline-start: -30px; bottom: -28px; width: 220px; height: 150px; opacity: .18; pointer-events: none; }\n.az-v3-hero-copy { position: relative; z-index: 1; max-width: 680px; }\n.az-v3-hero-copy h2 { font-size: clamp(22px, 2.5vw, 27px) !important; font-weight: 800 !important; color: var(--grad-ink) !important; margin: 0 0 6px !important; text-wrap: balance; }\n.az-v3-hero-copy p { font-size: 15px !important; color: rgba(6, 34, 46, .88) !important; margin: 0 !important; line-height: 1.6; }\n.az-v3-hero-cta {\n  position: relative; z-index: 1;\n  background: #FFFFFF !important; color: #06222E !important;\n  border: 0 !important; min-height: 46px; padding: 0 24px;\n  border-radius: 999px; font-family: inherit; font-size: 14.5px; font-weight: 800;\n  display: inline-flex; align-items: center; gap: 8px; cursor: pointer;\n  box-shadow: 0 10px 24px -12px rgba(6, 34, 46, .28) !important;\n  transition: transform 180ms var(--ease);\n}\n.az-v3-hero-cta:hover { transform: translateY(-2px); }\n\n.az-v3-grid75 {\n  display: grid;\n  grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);\n  gap: 20px;\n  align-items: stretch;\n}\n.az-home-chart-wrap { display: flex; gap: 10px; align-items: stretch; margin-top: 14px; }\n.az-home-chart-y {\n  display: flex; flex-direction: column; justify-content: space-between;\n  font-size: 13px; color: var(--ink-2); padding-bottom: 26px; min-width: 62px; text-align: left;\n  font-variant-numeric: tabular-nums;\n}\n.az-home-chart-canvas { position: relative; flex: 1; min-width: 0; }\n.az-home-chart-canvas svg { width: 100%; height: 210px; display: block; border-radius: 16px; background: var(--surface-2); }\n.az-home-chart-x { display: flex; justify-content: space-between; font-size: 13px; color: var(--ink-2); margin-top: 8px; }\n.az-chart-tip {\n  background: var(--surface) !important; color: var(--ink) !important;\n  border: 1px solid var(--line-2) !important; border-radius: 14px !important;\n  font-size: 13px !important; box-shadow: var(--shadow-pop) !important;\n  padding: 6px 12px;\n}\n\n/* Needs attention */\n.az-attn-list { display: flex; flex-direction: column; gap: 10px; }\n.az-attn-row {\n  display: flex; align-items: center; gap: 12px; flex-wrap: wrap;\n  padding: 12px 14px; border-radius: 16px; background: var(--surface-2); border: 0;\n}\n.az-attn-row[data-tone=\"warn\"] { background: var(--warn-bg); }\n.az-attn-row[data-tone=\"bad\"] { background: var(--bad-bg); }\n.az-attn-row[data-tone=\"info\"] { background: var(--violet-bg); }\n.az-attn-ico {\n  width: 36px; height: 36px; flex: 0 0 36px; border-radius: 999px;\n  display: grid; place-items: center; color: #06222E;\n}\n.az-attn-row[data-tone=\"warn\"] .az-attn-ico { background: #FFB020; color: #3B2304; }\n.az-attn-row[data-tone=\"bad\"] .az-attn-ico { background: #FF5C6C; color: #FFFFFF; }\n.az-attn-row[data-tone=\"info\"] .az-attn-ico { background: #8B7CFF; color: #FFFFFF; }\n.az-attn-ico svg { width: 18px; height: 18px; }\n.az-attn-copy { flex: 1; min-width: 140px; }\n.az-attn-copy b { display: block; font-size: 14.5px; color: var(--ink); }\n.az-attn-copy small { display: block; font-size: 13px; color: var(--ink-2); }\n.az-attn-row .az-btn--soft { background: var(--surface) !important; color: var(--ink) !important; box-shadow: var(--shadow-sm); }\n.az-allgood {\n  display: flex; flex-direction: column; align-items: center; text-align: center;\n  gap: 10px; padding: 20px 14px; border-radius: 18px; background: var(--ok-bg);\n}\n.az-allgood svg.illu { width: 88px; height: 68px; }\n.az-allgood b { font-size: 16px; color: var(--ink); }\n.az-allgood small { font-size: 13.5px; color: var(--ink-2); }\n\n/* 4 Consistently Color-Coded Metric Tiles */\n.az-v3-tiles4 {\n  display: grid;\n  grid-template-columns: repeat(4, minmax(0, 1fr));\n  gap: 16px;\n}\n.az-v3-tile {\n  border-radius: 22px; padding: 20px; text-decoration: none;\n  display: flex; align-items: center; gap: 14px;\n  box-shadow: var(--shadow-card);\n  transition: transform 200ms var(--ease);\n}\n.az-v3-tile:hover { transform: translateY(-2px); }\n.az-v3-tile.violet { background: var(--violet-bg); }\n.az-v3-tile.blue { background: var(--blue-bg); }\n.az-v3-tile.turq { background: var(--turq-bg); }\n.az-v3-tile.pink { background: var(--pink-bg); }\n.az-v3-tile-ico {\n  width: 48px; height: 48px; flex: 0 0 48px; border-radius: 999px;\n  display: grid; place-items: center;\n}\n.az-v3-tile.violet .az-v3-tile-ico { background: #8B7CFF; color: #FFFFFF; }\n.az-v3-tile.blue .az-v3-tile-ico { background: #3DB2FF; color: #06222E; }\n.az-v3-tile.turq .az-v3-tile-ico { background: #12E2C8; color: #06222E; }\n.az-v3-tile.pink .az-v3-tile-ico { background: #FF7AB6; color: #06222E; }\n.az-v3-tile-ico svg { width: 22px; height: 22px; }\n.az-v3-tile b { display: block; font-size: 20px; font-weight: 800; color: var(--ink); line-height: 1.25; white-space: nowrap; }\n.az-v3-tile > div { min-width: 0; }\n.az-v3-tile span { display: block; font-size: 13px; color: var(--ink-2); white-space: nowrap; }\n\n/* Compact Server Strip */\n.az-status-strip {\n  display: flex; flex-wrap: wrap; gap: 12px 22px; align-items: center; justify-content: space-between;\n  background: var(--surface); border-radius: 20px; padding: 15px 22px;\n  box-shadow: var(--shadow-card);\n}\n.az-strip-item { display: inline-flex; align-items: center; gap: 7px; font-size: 13.5px; }\n.az-strip-item i { font-style: normal; color: var(--ink-2); }\n.az-strip-item b { color: var(--ink); font-weight: 700; }\n.az-strip-state b { color: var(--ok); }\n\n/* ==========================================================================\n   USERS — Calm List + Detail Side Sheet + Instant Create Success Screen\n   ========================================================================== */\n.azu-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin: 16px 0; }\n.azu-stat { border-radius: 18px !important; background: var(--surface-2) !important; border: 0 !important; padding: 16px !important; }\n.azu-stat .k { font-size: 13px !important; color: var(--ink-2) !important; }\n.azu-stat .v { font-size: 21px !important; font-weight: 800 !important; color: var(--ink) !important; }\n.azu-stat .s { font-size: 13px; color: var(--ink-2); margin-top: 4px; }\n.azu-stat-bar { height: 7px; margin-top: 8px; border-radius: 999px; background: var(--surface-3); overflow: hidden; }\n.azu-stat-bar i { display: block; height: 100%; border-radius: 999px; background: var(--grad); transition: width 360ms var(--ease); }\n\n.az-user-insight {\n  border-radius: 20px !important; background: var(--surface-2) !important; border: 0 !important;\n  padding: 16px 18px !important; display: grid; grid-template-columns: minmax(200px, 1fr) auto; gap: 14px; margin-bottom: 16px;\n}\n.az-user-insight__copy { display: flex; flex-direction: column; gap: 4px; }\n.az-user-insight__copy strong { font-size: 15px; color: var(--ink); }\n.az-user-insight__copy span { font-size: 13.5px; color: var(--ink-2); }\n.az-user-insight__metrics { display: flex; gap: 8px; flex-wrap: wrap; }\n.az-user-insight__metric { min-width: 78px; padding: 8px 12px; border-radius: 14px; background: var(--surface); text-align: center; }\n.az-user-insight__metric b { display: block; font-size: 17px; }\n.az-user-insight__metric small { display: block; font-size: 13px; color: var(--ink-2); }\n.az-user-insight__actions { display: flex; gap: 8px; flex-wrap: wrap; grid-column: 1 / -1; }\n.az-user-insight__actions button { padding: 6px 14px; border: 0; background: var(--surface); color: var(--ink-2); font-size: 13px !important; cursor: pointer; }\n.az-user-insight__actions button.is-on { background: var(--grad) !important; color: var(--grad-ink) !important; font-weight: 800; }\n\n.azu-toolbar {\n  display: flex; gap: 10px; flex-wrap: wrap; align-items: center;\n  padding: 12px 14px; border-radius: 18px; background: var(--surface-2); margin-bottom: 16px;\n}\n.azu-search {\n  display: flex; align-items: center; gap: 8px; flex: 1; min-width: 200px; height: 44px;\n  padding-inline: 14px; border-radius: 14px; background: var(--surface);\n}\n.azu-search input { border: 0 !important; background: transparent !important; outline: none; flex: 1; min-width: 0; }\n.azu-toolbar select { height: 44px; padding-inline: 12px; }\n.azu-toolbar-actions { display: flex; gap: 8px; flex-wrap: wrap; }\n.azu-meter-pill { font-size: 13px; font-weight: 700; padding: 6px 14px; border-radius: 999px; background: var(--surface-2); color: var(--ink-2); }\n.azu-meter-pill.is-ok { color: var(--ok); background: var(--ok-bg); }\n.azu-meter-pill.is-warn { color: var(--warn); background: var(--warn-bg); }\n\n.azu-bulk {\n  display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;\n  margin-bottom: 14px; padding: 12px 16px; border-radius: 16px; background: var(--accent-bg);\n}\n.azu-bulk-actions { display: flex; gap: 6px; flex-wrap: wrap; }\n.azu-bulk-actions button { padding: 6px 12px; background: var(--surface); border: 0; color: var(--ink); cursor: pointer; }\n.azu-bulk-actions button.danger { color: var(--bad); background: var(--bad-bg); }\n\n.azu-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); gap: 16px; }\n.azu-card {\n  position: relative; padding: 20px !important; background: var(--surface-2) !important;\n  display: flex; flex-direction: column; gap: 14px; cursor: pointer;\n  transition: transform 180ms var(--ease), box-shadow 180ms var(--ease);\n}\n.azu-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-pop) !important; }\n.azu-card.is-selected { box-shadow: 0 0 0 2.5px #3DB2FF !important; }\n.azu-card.is-off { opacity: .82; }\n.azu-card.is-blocked { background: var(--bad-bg) !important; }\n.azu-card[data-state=\"soon\"], .azu-card[data-state=\"lowQuota\"] { background: var(--warn-bg) !important; }\n.azu-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }\n.azu-name { display: flex; align-items: center; gap: 10px; min-width: 0; }\n.azu-identity { min-width: 0; }\n.azu-identity .nm { display: block; font-size: 15.5px; font-weight: 800; color: var(--ink); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.azu-identity em { font-style: normal; font-size: 13px; color: var(--ink-2); }\n.azu-badges { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 3px; }\n.azu-avatar {\n  position: relative; width: 44px !important; height: 44px !important; flex: 0 0 44px !important;\n  border-radius: 999px !important; background: var(--violet-bg) !important; color: var(--violet) !important;\n  border: 0 !important; font-size: 17px !important; font-weight: 800; display: grid; place-items: center;\n}\n.azu-avatar.is-online::after {\n  content: \"\"; position: absolute; bottom: 1px; inset-inline-end: 1px;\n  width: 11px; height: 11px; border-radius: 999px; background: var(--ok-solid); border: 2px solid var(--surface);\n}\n.azu-tag, .azu-live { font-size: 13px !important; font-weight: 700 !important; padding: 2px 10px !important; border-radius: 999px !important; }\n.azu-head-actions { display: flex; align-items: center; gap: 6px; flex: 0 0 auto; }\n.azu-quick-copy { padding: 0 14px; min-height: 38px !important; background: var(--surface); border: 0; color: var(--ink); cursor: pointer; }\n.azu-menu-wrap { position: relative; }\n.azu-menu-btn { width: 38px; height: 38px; border-radius: 999px; border: 0; background: var(--surface); color: var(--ink); font-size: 18px; display: grid; place-items: center; cursor: pointer; }\n.azu-menu {\n  position: absolute; top: calc(100% + 6px); inset-inline-end: 0; min-width: 210px;\n  padding: 8px; border-radius: 18px; background: var(--pop-bg); border: 1px solid var(--line);\n  box-shadow: var(--shadow-pop); z-index: 40; display: flex; flex-direction: column; gap: 2px;\n}\n.azu-menu.open-up { top: auto !important; bottom: calc(100% + 6px) !important; }\n.azu-menu button, .azu-menu a { width: 100%; text-align: start; padding: 9px 12px; border-radius: 12px; border: 0; background: transparent; color: var(--ink); font-size: 13.5px; text-decoration: none; cursor: pointer; display: flex; align-items: center; }\n.azu-menu button:hover, .azu-menu a:hover { background: var(--surface-2); }\n.azu-menu button.danger { color: var(--bad); }\n.azu-menu-sep { border: 0; border-top: 1px solid var(--line); margin: 4px 6px; }\n.azu-bar-row { display: flex; align-items: center; gap: 10px; }\n.azu-bar { flex: 1; height: 8px !important; border-radius: 999px !important; background: rgba(14, 34, 56, .1) !important; overflow: hidden; }\nhtml[data-theme=\"dark\"] .azu-bar { background: rgba(242, 247, 255, .12) !important; }\n.azu-bar i { display: block; height: 100%; border-radius: 999px !important; background: var(--grad) !important; transition: width 400ms var(--ease); }\n.azu-bar.warn i { background: var(--warn-solid) !important; }\n.azu-bar.over i { background: var(--bad-solid) !important; }\n.azu-pct { font-size: 13px; font-weight: 800; color: var(--ink-2); min-width: 36px; text-align: left; }\n.azu-meta-4 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px 14px; }\n.azu-meta .k { font-size: 13px !important; color: var(--ink-2) !important; }\n.azu-meta .v { font-size: 14px !important; font-weight: 700 !important; color: var(--ink) !important; white-space: normal !important; }\n.azu-meta .sub { font-size: 13px; color: var(--ink-2); }\n.azu-note { font-size: 13px !important; color: var(--ink-2) !important; padding: 8px 12px; border-radius: 14px; background: var(--surface); }\n.azu-subname-badge { font-size: 13px; color: var(--accent-text); padding: 6px 12px; border-radius: 12px; background: var(--surface); }\n.azu-select { position: relative; display: inline-grid; place-items: center; width: 24px; height: 24px; flex: 0 0 24px; cursor: pointer; }\n.azu-select input { position: absolute; width: 1px; height: 1px; opacity: 0; }\n.azu-select span { width: 18px; height: 18px; border: 2px solid var(--line-3); border-radius: 6px; background: var(--surface); }\n.azu-select input:checked + span { border-color: #3DB2FF; background: #3DB2FF; box-shadow: inset 0 0 0 3px #FFFFFF; }\n\n/* Side Sheet (Create/Edit + User Detail + Create Success!) */\n.azu-sheet-backdrop { position: fixed; inset: 0; background: var(--scrim); z-index: 80; }\n.azu-sheet-backdrop[hidden], .azu-sheet[hidden] { display: none !important; }\n.azu-sheet {\n  position: fixed !important; inset-block: 12px; inset-inline-end: 12px;\n  width: min(460px, calc(100vw - 24px)) !important; max-height: calc(100vh - 24px);\n  display: flex !important; flex-direction: column; gap: 0 !important; padding: 0 !important; margin: 0 !important;\n  border-radius: 28px !important; background: var(--surface) !important; box-shadow: var(--shadow-pop) !important;\n  z-index: 85; overflow: hidden; animation: azSheetIn 240ms var(--ease) both;\n}\n@keyframes azSheetIn { from { opacity: 0; transform: translateX(-18px); } to { opacity: 1; transform: none; } }\n.azu-sheet-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 22px 24px 16px; border-bottom: 1px solid var(--line); }\n.azu-sheet-head h3 { font-size: 18px; font-weight: 800; color: var(--ink); }\n.azu-sheet-head small { font-size: 13.5px; color: var(--ink-2); }\n.azu-sheet-body { flex: 1; overflow-y: auto; padding: 20px 24px; display: flex; flex-direction: column; gap: 16px; }\n.azu-form-actions { display: flex; gap: 10px; padding: 16px 24px 20px; border-top: 1px solid var(--line); background: var(--surface); }\n.azu-form-actions .az-btn--primary { flex: 1; }\n.azu-form-error { padding: 10px 14px; border-radius: 14px; background: var(--bad-bg); color: var(--bad); font-size: 13.5px; font-weight: 700; }\n.azu-detail-qr { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 16px; border-radius: 20px; background: var(--surface-2); }\n.azu-detail-qr > div { background: #FFFFFF; padding: 10px; border-radius: 14px; }\n.azu-detail-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }\n.azu-detail-box { padding: 12px 14px; border-radius: 16px; background: var(--surface-2); }\n.azu-detail-box span { display: block; font-size: 13px; color: var(--ink-2); }\n.azu-detail-box b { display: block; font-size: 15px; font-weight: 800; color: var(--ink); }\n.azu-detail-acts { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }\n.azu-success-box { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 12px; padding: 8px 0; }\nbody.az-sheet-open { overflow: hidden; }\n\n/* ==========================================================================\n   CONFIGS, HEALTH, LOGS, CORE UPDATES (Section 7.1), TOP CONSUMERS\n   ========================================================================== */\n.nodes-grid { display: flex !important; flex-direction: column !important; gap: 24px !important; }\n.node-group-head { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }\n.node-group-head h3 { font-size: 16px; font-weight: 800; color: var(--ink); }\n.node-group-cnt { padding: 2px 10px; border-radius: 999px; background: var(--blue-bg); color: var(--info); font-size: 13px; font-weight: 700; }\n.node-group-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 14px; }\n.node-item-card { padding: 18px !important; background: var(--surface-2) !important; }\n.az-logs { border-radius: 18px !important; background: var(--log-bg) !important; color: var(--log-ink) !important; font-size: 13px !important; line-height: 1.75 !important; }\n.az-logs .err { color: #FF99A4 !important; }\n.az-logs .warn { color: #FFD173 !important; }\n.az-logs .info { color: #7EECE0 !important; }\n.az-log-warn { display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 14px; background: var(--warn-bg); color: var(--warn); font-size: 13px; font-weight: 600; margin-bottom: 10px; }\n.az-term-tools input.az-log-search { height: 36px; border-radius: 999px !important; padding-inline: 14px !important; font-size: 13px !important; min-width: 156px; background-color: rgba(255,255,255,.12) !important; color: #F2F7FF !important; border: 1px solid rgba(255,255,255,.18) !important; }\n.az-term-tools input.az-log-search::placeholder { color: rgba(242,247,255,.68) !important; }\n.azc-card .az-tag--accent { background: #E2F7FB !important; color: #0369A1 !important; border: 0 !important; }\nhtml[data-theme=\"dark\"] .azc-card .az-tag--accent { background: rgba(18,226,200,.18) !important; color: #4CE8D6 !important; }\n.azh-score.is-untested .azh-ring-fg { stroke: var(--line-3) !important; }\n.azh-status-explain { font-size: 13.5px; color: var(--ink-2); margin-top: 6px; }\n.az-sys-card { padding: 16px 18px !important; gap: 8px !important; min-height: 94px; background: var(--surface-2) !important; }\n.az-sys-top { font-size: 13.5px !important; color: var(--ink-2) !important; }\n.az-sys-top b { font-family: var(--fa) !important; color: var(--ink) !important; font-size: 15px !important; font-weight: 800 !important; }\n.az-sys-bar { height: 8px; border-radius: 999px; background: var(--surface-3); overflow: hidden; }\n.az-sys-bar i { display: block; height: 100%; border-radius: 999px; background: var(--grad); }\n.az-sys-bar.warn i { background: var(--warn-solid); }\n.az-sys-bar.bad i { background: var(--bad-solid); }\n\n/* Core Updates Panel (Settings -> هسته‌ها) */\n.azc-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; margin-top: 14px; }\n.azc-card { padding: 20px !important; background: var(--surface-2) !important; display: flex; flex-direction: column; gap: 12px; }\n.azc-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }\n.azc-head h4 { font-size: 16px; font-weight: 800; color: var(--ink); }\n.azc-head p { font-size: 13px; color: var(--ink-2); }\n.azc-vers { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }\n.azc-ver { background: var(--surface); border-radius: 14px; padding: 10px 12px; }\n.azc-ver span { display: block; font-size: 13px; color: var(--ink-2); }\n.azc-ver b { font-size: 14.5px; color: var(--ink); font-family: var(--mono); }\n.azc-auto { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; background: var(--surface); border-radius: 14px; padding: 10px 12px; font-size: 13px; }\n.azc-prog { padding: 12px 16px; border-radius: 16px; background: var(--blue-bg); color: var(--ink); font-size: 13.5px; font-weight: 600; margin-top: 12px; }\n.azc-prog.is-err { background: var(--bad-bg); color: var(--bad); }\n.azc-hist { margin-top: 18px; overflow-x: auto; }\n.azc-hist table { width: 100%; border-collapse: collapse; font-size: 13.5px; }\n.azc-hist th, .azc-hist td { padding: 10px 12px; text-align: start; border-bottom: 1px solid var(--line); }\n\n/* Top consumers list inside Traffic */\n.az-top-users { display: flex; flex-direction: column; gap: 10px; margin-top: 12px; }\n.az-top-user { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 16px; background: var(--surface-2); }\n.az-top-user-bar { flex: 1; height: 8px; border-radius: 999px; background: var(--surface-3); overflow: hidden; }\n.az-top-user-bar i { display: block; height: 100%; border-radius: 999px; background: var(--grad); }\n\n/* Modals, Command Palette, Dirty Bar, Toast */\n.cinema-modal-box, .az-cmd { border-radius: 28px !important; background: var(--surface) !important; border: 0 !important; box-shadow: var(--shadow-pop) !important; }\n.btn-close-modal { border-radius: 999px !important; width: 40px !important; height: 40px !important; background: var(--surface-2) !important; border: 0 !important; color: var(--ink) !important; }\n.az-dirty-bar { border-radius: 999px !important; background: var(--surface) !important; border: 1px solid var(--accent-line) !important; box-shadow: var(--shadow-pop) !important; }\n#azDirtyBar[hidden] { display: none !important; }\n.az-toast, .cinema-toast { border-radius: 18px !important; background: var(--ink) !important; color: var(--bg) !important; border: 0 !important; font-size: 14px !important; font-weight: 600 !important; box-shadow: var(--shadow-pop) !important; }\n\n/* Mobile bottom bar (4 main + بیشتر) */\n.az-tabs { background: var(--dock-bg) !important; border-top: 1px solid var(--line) !important; box-shadow: 0 -8px 28px -18px rgba(14,34,56,.2); }\n.az-tab { min-height: 52px !important; font-size: 13px !important; font-weight: 600 !important; border-radius: 14px !important; color: var(--ink-2) !important; }\n.az-tab.active { color: var(--accent-text) !important; font-weight: 800 !important; }\n\n/* Responsive (360, 390, 768, 1024, 1440, 1920) */\n@media (max-width: 1100px) {\n  .az-v3-tiles4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n  .az-v3-grid75 { grid-template-columns: 1fr; }\n}\n@media (max-width: 960px) {\n  .az-content { padding: 18px 18px 92px !important; }\n  .az-top { padding-inline: 16px !important; }\n  .az-side { border-radius: 28px 0 0 28px !important; }\n  .azh-facts { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }\n}\n@media (max-width: 720px) {\n  .azu-stats, .az-v3-tiles4 { grid-template-columns: 1fr 1fr !important; gap: 12px; }\n  .azu-list { grid-template-columns: 1fr !important; }\n  .az-user-insight { grid-template-columns: 1fr !important; }\n  .az-home-chart-y { display: none; }\n  .az-cmd-pill { min-width: 42px; width: 42px; padding: 0 !important; justify-content: center; }\n  .az-cmd-pill span, .az-cmd-pill kbd, .az-top-live { display: none !important; }\n  .az-v3-hero { padding: 22px 20px !important; }\n  .az-v3-hero-cta { width: 100%; justify-content: center; }\n  .az-sys-grid { grid-template-columns: 1fr !important; }\n  .azh-facts { grid-template-columns: 1fr !important; }\n  .azu-sheet { inset-block: auto 0; inset-inline: 0; width: 100vw !important; max-height: 92vh; border-radius: 28px 28px 0 0 !important; animation-name: azSheetUp; }\n  @keyframes azSheetUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }\n}\n@media (max-width: 420px) {\n  .az-v3-tiles4 { grid-template-columns: 1fr !important; }\n  .az-card { padding: 18px !important; }\n  .azu-detail-acts { grid-template-columns: 1fr; }\n}\n@media (prefers-reduced-motion: reduce) {\n  .view-page.active, .azu-sheet { animation: none !important; }\n  *, *::before, *::after { transition-duration: 0.01ms !important; }\n}\n",
  appJs: "// AZ Panel — Client Application (v2 Upgraded)\n// Zero external dependencies. Local offline QR, live protocol & branding editors, diagnostics.\n\n(function (root) {\n  'use strict';\n  // Embedded offline QR Code (Byte mode, EC Level L, Versions 1..40, ISO/IEC 18004)\n  var EXP = new Array(512), LOG = new Array(256);\n  for (var i = 0, x = 1; i < 255; i++) {\n    EXP[i] = x; EXP[i + 255] = x; LOG[x] = i;\n    x <<= 1; if (x & 0x100) x ^= 0x11d;\n  }\n  function gmul(a, b) { return a && b ? EXP[LOG[a] + LOG[b]] : 0; }\n  function polyMul(p, q) {\n    var out = new Array(p.length + q.length - 1).fill(0);\n    for (var i = 0; i < p.length; i++)\n      for (var j = 0; j < q.length; j++) out[i + j] ^= gmul(p[i], q[j]);\n    return out;\n  }\n  function rsGenPoly(ecLen) {\n    var g = [1];\n    for (var i = 0; i < ecLen; i++) g = polyMul(g, [1, EXP[i]]);\n    return g;\n  }\n  function rsEncode(data, ecLen) {\n    var gen = rsGenPoly(ecLen), res = new Array(ecLen).fill(0);\n    for (var i = 0; i < data.length; i++) {\n      var f = data[i] ^ res[0];\n      res.shift(); res.push(0);\n      if (f) for (var j = 0; j < ecLen; j++) res[j] ^= gmul(gen[j + 1], f);\n    }\n    return res;\n  }\n  var RS_L = [\n    null,\n    [26,7,1,19,0,0],       [44,10,1,34,0,0],      [70,15,1,55,0,0],      [100,20,1,80,0,0],\n    [134,26,1,108,0,0],    [172,18,2,68,0,0],     [196,20,2,78,0,0],     [242,24,2,97,0,0],\n    [292,30,2,116,0,0],    [346,18,2,68,2,69],    [404,20,4,81,0,0],     [466,24,2,92,2,93],\n    [532,26,4,107,0,0],    [581,30,3,115,1,116],  [655,22,5,87,1,88],    [733,24,5,98,1,99],\n    [815,28,1,107,5,108],  [901,30,5,120,1,121],  [991,28,3,113,4,114],  [1085,28,3,107,5,108],\n    [1156,28,4,116,4,117], [1258,28,2,111,7,112], [1364,30,4,121,5,122], [1474,30,6,117,4,118],\n    [1588,26,8,106,4,107], [1706,28,10,114,2,115],[1828,30,8,122,4,123], [1921,30,3,117,10,118],\n    [2051,30,7,116,7,117], [2185,30,5,115,10,116],[2323,30,13,115,3,116],[2465,30,17,115,0,0],\n    [2611,30,17,115,1,116],[2761,30,13,115,6,116],[2876,30,12,121,7,122],[3034,30,6,121,14,122],\n    [3196,30,17,122,4,123],[3362,30,4,122,18,123],[3532,30,20,117,4,118],[3706,30,19,118,6,119]\n  ];\n  var ALIGN = [\n    null, [], [6,18], [6,22], [6,26], [6,30], [6,34],\n    [6,22,38], [6,24,42], [6,26,46], [6,28,50], [6,30,54], [6,32,58], [6,34,62],\n    [6,26,46,66], [6,26,48,70], [6,26,50,74], [6,30,54,78], [6,30,56,82], [6,30,58,86], [6,34,62,90],\n    [6,28,50,72,94], [6,26,50,74,98], [6,30,54,78,102], [6,28,54,80,106], [6,32,58,84,110],\n    [6,30,58,86,114], [6,34,62,90,118], [6,26,50,74,98,122], [6,30,54,78,102,126], [6,26,52,78,104,130],\n    [6,30,56,82,108,134], [6,34,60,86,112,138], [6,30,58,86,114,142], [6,34,62,90,118,146],\n    [6,30,54,78,102,126,150], [6,24,50,76,102,128,154], [6,28,54,80,106,132,158],\n    [6,32,58,84,110,136,162], [6,26,54,82,110,138,166], [6,30,58,86,114,142,170]\n  ];\n  function toUtf8Bytes(str) {\n    if (typeof TextEncoder !== 'undefined') return Array.from(new TextEncoder().encode(String(str)));\n    var s = unescape(encodeURIComponent(String(str))), out = [];\n    for (var i = 0; i < s.length; i++) out.push(s.charCodeAt(i));\n    return out;\n  }\n  function bchFormat(ecBits, mask) {\n    var d = ((ecBits << 3) | mask) << 10, g = 0x537, r = d;\n    for (var i = 14; i >= 10; i--) if ((r >>> i) & 1) r ^= (g << (i - 10));\n    return ((d | r) ^ 0x5412) & 0x7fff;\n  }\n  function bchVersion(ver) {\n    var d = ver << 12, g = 0x1f25, r = d;\n    for (var i = 17; i >= 12; i--) if ((r >>> i) & 1) r ^= (g << (i - 12));\n    return (d | r) & 0x3ffff;\n  }\n  function makeDataCodewords(bytes, ver) {\n    var spec = RS_L[ver], totalData = spec[2] * spec[3] + spec[4] * spec[5];\n    var countBits = ver <= 9 ? 8 : 16, bits = [];\n    function push(val, len) { for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); }\n    push(4, 4); push(bytes.length, countBits);\n    for (var i = 0; i < bytes.length; i++) push(bytes[i], 8);\n    var term = Math.min(4, totalData * 8 - bits.length);\n    for (var t = 0; t < term; t++) bits.push(0);\n    while (bits.length % 8 !== 0) bits.push(0);\n    var cw = [];\n    for (var b = 0; b < bits.length; b += 8) {\n      var v = 0; for (var k = 0; k < 8; k++) v = (v << 1) | bits[b + k];\n      cw.push(v);\n    }\n    var pads = [0xec, 0x11], pi = 0;\n    while (cw.length < totalData) { cw.push(pads[pi & 1]); pi++; }\n    var blocks = [], ecs = [], off = 0;\n    for (var g1 = 0; g1 < spec[2]; g1++) { var bl = cw.slice(off, off + spec[3]); off += spec[3]; blocks.push(bl); ecs.push(rsEncode(bl, spec[1])); }\n    for (var g2 = 0; g2 < spec[4]; g2++) { var bl2 = cw.slice(off, off + spec[5]); off += spec[5]; blocks.push(bl2); ecs.push(rsEncode(bl2, spec[1])); }\n    var out = [], maxData = Math.max(spec[3], spec[5]);\n    for (var d = 0; d < maxData; d++) for (var j = 0; j < blocks.length; j++) if (d < blocks[j].length) out.push(blocks[j][d]);\n    for (var e = 0; e < spec[1]; e++) for (var j2 = 0; j2 < ecs.length; j2++) out.push(ecs[j2][e]);\n    return out;\n  }\n  function makeMatrix(text) {\n    var bytes = toUtf8Bytes(text), ver = 0;\n    for (var v = 1; v <= 40; v++) {\n      var sp = RS_L[v], db = sp[2] * sp[3] + sp[4] * sp[5], hb = v <= 9 ? 2 : 3;\n      if (bytes.length + hb <= db) { ver = v; break; }\n    }\n    if (!ver) return null;\n    var n = ver * 4 + 17, mat = new Array(n), res = new Array(n);\n    for (var r = 0; r < n; r++) { mat[r] = new Uint8Array(n); res[r] = new Uint8Array(n); }\n    function setMod(y, x, val) { mat[y][x] = val ? 1 : 0; res[y][x] = 1; }\n    function drawFinder(cy, cx) {\n      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {\n        var y = cy + dy, x = cx + dx;\n        if (y < 0 || x < 0 || y >= n || x >= n) continue;\n        var dist = Math.max(Math.abs(dy), Math.abs(dx));\n        setMod(y, x, dist !== 2 && dist !== 4);\n      }\n    }\n    drawFinder(3, 3); drawFinder(3, n - 4); drawFinder(n - 4, 3);\n    var ap = ALIGN[ver];\n    for (var ai = 0; ai < ap.length; ai++) for (var aj = 0; aj < ap.length; aj++) {\n      var ay = ap[ai], ax = ap[aj]; if (res[ay][ax]) continue;\n      for (var dy2 = -2; dy2 <= 2; dy2++) for (var dx2 = -2; dx2 <= 2; dx2++)\n        setMod(ay + dy2, ax + dx2, Math.max(Math.abs(dy2), Math.abs(dx2)) !== 1);\n    }\n    for (var t = 8; t < n - 8; t++) { if (!res[6][t]) setMod(6, t, t % 2 === 0); if (!res[t][6]) setMod(t, 6, t % 2 === 0); }\n    setMod(n - 8, 8, 1);\n    for (var f = 0; f < 9; f++) { if (!res[8][f]) res[8][f] = 1; if (!res[f][8]) res[f][8] = 1; }\n    for (var f2 = 0; f2 < 8; f2++) { if (!res[8][n - 1 - f2]) res[8][n - 1 - f2] = 1; if (!res[n - 1 - f2][8]) res[n - 1 - f2][8] = 1; }\n    if (ver >= 7) {\n      var vi = bchVersion(ver);\n      for (var k = 0; k < 18; k++) {\n        var bit = (vi >>> k) & 1, vr = Math.floor(k / 3), vc = (k % 3) + n - 11;\n        setMod(vr, vc, bit); setMod(vc, vr, bit);\n      }\n    }\n    var cw = makeDataCodewords(bytes, ver), bitIdx = 0, up = true;\n    for (var col = n - 1; col >= 1; col -= 2) {\n      if (col === 6) col--;\n      for (var step = 0; step < n; step++) {\n        var row = up ? n - 1 - step : step;\n        for (var dx3 = 0; dx3 < 2; dx3++) {\n          var xx = col - dx3; if (res[row][xx]) continue;\n          mat[row][xx] = bitIdx < cw.length * 8 ? (cw[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1 : 0;\n          bitIdx++;\n        }\n      }\n      up = !up;\n    }\n    function applyFormat(m, mask) {\n      var fb = bchFormat(1, mask);\n      for (var i = 0; i <= 5; i++) m[8][i] = (fb >>> (14 - i)) & 1;\n      m[8][7] = (fb >>> 8) & 1; m[8][8] = (fb >>> 7) & 1; m[7][8] = (fb >>> 6) & 1;\n      for (var j = 0; j <= 5; j++) m[5 - j][8] = (fb >>> (5 - j)) & 1;\n      for (var k = 0; k < 8; k++) m[8][n - 1 - k] = (fb >>> k) & 1;\n      for (var k2 = 0; k2 < 7; k2++) m[n - 1 - k2][8] = (fb >>> (14 - k2)) & 1;\n    }\n    function maskBit(mask, r, c) {\n      switch (mask) {\n        case 0: return (r + c) % 2 === 0;\n        case 1: return r % 2 === 0;\n        case 2: return c % 3 === 0;\n        case 3: return (r + c) % 3 === 0;\n        case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;\n        case 5: return ((r * c) % 2 + (r * c) % 3) === 0;\n        case 6: return (((r * c) % 2 + (r * c) % 3) % 2) === 0;\n        default: return (((r + c) % 2 + (r * c) % 3) % 2) === 0;\n      }\n    }\n    function penalty(m) {\n      var p = 0, dark = 0;\n      for (var r = 0; r < n; r++) {\n        var run = 1;\n        for (var c = 0; c < n; c++) {\n          if (m[r][c]) dark++;\n          if (c > 0) { if (m[r][c] === m[r][c - 1]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; }\n          if (r < n - 1 && c < n - 1) {\n            var s = m[r][c] + m[r][c + 1] + m[r + 1][c] + m[r + 1][c + 1];\n            if (s === 0 || s === 4) p += 3;\n          }\n        }\n      }\n      for (var c2 = 0; c2 < n; c2++) {\n        var run2 = 1;\n        for (var r2 = 1; r2 < n; r2++) {\n          if (m[r2][c2] === m[r2 - 1][c2]) { run2++; if (run2 === 5) p += 3; else if (run2 > 5) p++; } else run2 = 1;\n        }\n      }\n      p += Math.floor(Math.abs((dark * 100) / (n * n) - 50) / 5) * 10;\n      return p;\n    }\n    var bestPen = Infinity, bestMat = null;\n    for (var mask = 0; mask < 8; mask++) {\n      var cand = mat.map(function (row) { return new Uint8Array(row); });\n      for (var ry = 0; ry < n; ry++) for (var cx2 = 0; cx2 < n; cx2++)\n        if (!res[ry][cx2] && maskBit(mask, ry, cx2)) cand[ry][cx2] ^= 1;\n      applyFormat(cand, mask);\n      var pen = penalty(cand);\n      if (pen < bestPen) { bestPen = pen; bestMat = cand; }\n    }\n    return { size: n, modules: bestMat, version: ver };\n  }\n  function toSvg(text, sizePx, fg, bg) {\n    var qr = makeMatrix(text);\n    if (!qr) return '';\n    var n = qr.size, q = 4, total = n + q * 2, px = sizePx || 240, d = '';\n    for (var r = 0; r < n; r++) {\n      var row = qr.modules[r], c = 0;\n      while (c < n) {\n        if (!row[c]) { c++; continue; }\n        var start = c;\n        while (c < n && row[c]) c++;\n        d += 'M' + (start + q) + ',' + (r + q) + 'h' + (c - start) + 'v1h-' + (c - start) + 'z';\n      }\n    }\n    return '<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 ' + total + ' ' + total + '\" width=\"' + px + '\" height=\"' + px + '\" shape-rendering=\"crispEdges\" role=\"img\" aria-label=\"QR Code\">' +\n      '<rect width=\"100%\" height=\"100%\" fill=\"' + (bg || '#ffffff') + '\"/>' +\n      '<path d=\"' + d + '\" fill=\"' + (fg || '#0f172a') + '\"/></svg>';\n  }\n  root.BkQr = { makeMatrix: makeMatrix, toSvg: toSvg };\n})(typeof window !== 'undefined' ? window : globalThis);\n\n// --- Globals & Shared Helpers ---\nlet gateData = null;\nlet __bkXrayUrl = '';\nconst PATH_PREFIX = (window.location.pathname.split('/').filter(Boolean)[0]) || 'az';\nconst API_ROOT = '/' + PATH_PREFIX;\n\nfunction faNum(x) { return String(x == null ? '' : x).replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]); }\nfunction escapeHtml(str) {\n  if (str == null) return '';\n  return String(str)\n    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')\n    .replace(/\"/g, '&quot;').replace(/'/g, '&#039;');\n}\nfunction azSetText(id, value) {\n  const el = document.getElementById(id);\n  if (el && el.textContent !== String(value)) el.textContent = String(value);\n}\nfunction azFmtRate(bps) {\n  const b = Number(bps) || 0;\n  const u = ['B', 'KB', 'MB', 'GB', 'TB'];\n  let i = 0, n = b;\n  while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }\n  return (i === 0 ? n.toFixed(0) : n.toFixed(n >= 100 ? 0 : 1)) + ' ' + u[i];\n}\nfunction bkFmtBytes(bytes) {\n  let b = Number(bytes) || 0;\n  const u = ['بایت', 'کیلوبایت', 'مگابایت', 'گیگابایت', 'ترابایت'];\n  let i = 0;\n  while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }\n  const n = i === 0 ? b.toFixed(0) : b.toFixed(b >= 100 ? 0 : b >= 10 ? 1 : 2);\n  return faNum(n) + ' ' + u[i];\n}\nfunction bkFmtUptime(sec) {\n  sec = Math.max(0, Math.floor(Number(sec) || 0));\n  const d = Math.floor(sec / 86400);\n  const h = Math.floor((sec % 86400) / 3600);\n  const m = Math.floor((sec % 3600) / 60);\n  const s = sec % 60;\n  if (d > 0) return faNum(d) + ' روز' + (h ? ' و ' + faNum(h) + ' س' : '');\n  if (h > 0) return faNum(h) + ' ساعت' + (m ? ' و ' + faNum(m) + ' د' : '');\n  if (m > 0) return faNum(m) + ' دقیقه';\n  return faNum(s) + ' ثانیه';\n}\nfunction bkCheck401(res) {\n  if (res && res.status === 401) {\n    window.location.href = API_ROOT + '/login';\n    return true;\n  }\n  return false;\n}\nasync function bkFetchJson(url, opts) {\n  const o = Object.assign({ cache: 'no-store', credentials: 'same-origin' }, opts || {});\n  if (o.body && typeof o.body === 'object' && !(o.body instanceof FormData)) {\n    o.method = o.method || 'POST';\n    o.headers = Object.assign({ 'Content-Type': 'application/json', 'X-BK-Req': '1' }, o.headers || {});\n    o.body = JSON.stringify(o.body);\n  } else if (o.method === 'POST') {\n    o.headers = Object.assign({ 'X-BK-Req': '1' }, o.headers || {});\n  }\n  const r = await fetch(url, o);\n  if (bkCheck401(r)) throw new Error('unauthorized');\n  let data = null;\n  try { data = await r.json(); } catch (_) {}\n  if (!r.ok) {\n    const err = new Error((data && data.error) || ('HTTP ' + r.status));\n    err.status = r.status;\n    err.data = data;\n    throw err;\n  }\n  return data;\n}\nfunction bkToYaml(val, indent) {\n  const pad = '  '.repeat(indent || 0);\n  if (val === null || val === undefined) return 'null';\n  if (typeof val === 'boolean' || typeof val === 'number') return String(val);\n  if (typeof val === 'string') {\n    if (/^[a-zA-Z0-9._:/+-]+$/.test(val) && !/^(true|false|null|yes|no)$/i.test(val)) return val;\n    return JSON.stringify(val);\n  }\n  if (Array.isArray(val)) {\n    if (!val.length) return '[]';\n    return val.map((item) => {\n      if (item && typeof item === 'object') {\n        const inner = bkToYaml(item, (indent || 0) + 1).replace(/^\\s+/, '');\n        return pad + '- ' + inner;\n      }\n      return pad + '- ' + bkToYaml(item, 0);\n    }).join('\\n');\n  }\n  const keys = Object.keys(val).filter((k) => val[k] !== undefined);\n  if (!keys.length) return '{}';\n  return keys.map((k) => {\n    const v = val[k];\n    const key = /^[a-zA-Z0-9_-]+$/.test(k) ? k : JSON.stringify(k);\n    if (v && typeof v === 'object') {\n      if (Array.isArray(v) && !v.length) return pad + key + ': []';\n      if (!Array.isArray(v) && !Object.keys(v).length) return pad + key + ': {}';\n      return pad + key + ':\\n' + bkToYaml(v, (indent || 0) + 1);\n    }\n    return pad + key + ': ' + bkToYaml(v, 0);\n  }).join('\\n');\n}\n\n// --- Toast Feedback ---\nfunction showToast(text, type, title) {\n  const host = document.getElementById('bkToast');\n  if (!host) return;\n  const kind = type || bkGuessToastType(String(text || ''));\n  const ms = kind === 'bad' ? 4200 : 2800;\n  const ICONS = {\n    ok:   '<path d=\"m4.5 12.5 5 5 10-11\"/>',\n    bad:  '<path d=\"M6 6l12 12M18 6 6 18\"/>',\n    warn: '<path d=\"M12 3.5 2.5 20h19z\"/><path d=\"M12 10v4.5M12 17.5h.01\"/>',\n    info: '<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v5.5M12 7.8h.01\"/>'\n  };\n  const el = document.createElement('div');\n  el.className = 'az-toast az-toast--' + kind;\n  el.setAttribute('role', kind === 'bad' ? 'alert' : 'status');\n  el.innerHTML =\n    '<span class=\"az-toast-ico\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\">' + (ICONS[kind] || ICONS.info) + '</svg></span>' +\n    '<span class=\"az-toast-text\">' + (title ? '<b>' + escapeHtml(title) + '</b>' : '') + '<small>' + escapeHtml(text == null ? '' : String(text)) + '</small></span>' +\n    '<span class=\"az-toast-bar\" style=\"animation-duration:' + ms + 'ms\"></span>';\n  host.insertBefore(el, host.firstChild);\n  while (host.children.length > 4) host.removeChild(host.lastChild);\n  let done = false;\n  const dismiss = () => {\n    if (done) return; done = true; clearTimeout(timer);\n    el.classList.add('is-out');\n    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 260);\n  };\n  const timer = setTimeout(dismiss, ms);\n  el.addEventListener('click', dismiss);\n}\nfunction bkGuessToastType(msg) {\n  if (/نشد|ناموفق|خطا|اشتباه|مجاز نیست|وجود ندارد|نامعتبر/.test(msg)) return 'bad';\n  if (/هشدار|توجه|محدود|منقضی|نزدیک/.test(msg)) return 'warn';\n  if (/شد|موفق|کپی|ذخیره|ساخته|فعال|دانلود|ریست|همگام|بازیابی|تغییر/.test(msg)) return 'ok';\n  return 'info';\n}\nwindow.showToast = showToast;\nwindow.bkToast = showToast;\n\n// --- Clipboard Copy ---\nfunction copyTextToClipboard(text, customMsg) {\n  if (!text) return;\n  const successMsg = customMsg || 'در کلیپ‌بورد کپی شد!';\n  if (navigator.clipboard && window.isSecureContext) {\n    navigator.clipboard.writeText(text).then(() => showToast(successMsg, 'ok')).catch(() => fallbackCopy(text, successMsg));\n  } else fallbackCopy(text, successMsg);\n}\nfunction fallbackCopy(text, msg) {\n  const ta = document.createElement('textarea');\n  ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';\n  document.body.appendChild(ta); ta.focus(); ta.select();\n  try { document.execCommand('copy'); showToast(msg, 'ok'); } catch (_) { showToast('کپی نشد', 'bad'); }\n  document.body.removeChild(ta);\n}\n\n// --- Offline Local QR Code Modal ---\nfunction openQr(text, title) {\n  if (!text) return;\n  const modal = document.getElementById('qrModal');\n  const wrapper = document.getElementById('qrcodeWrapper');\n  const titleEl = document.getElementById('qrModalTitle');\n  if (!modal || !wrapper) return;\n  if (titleEl) titleEl.textContent = title || 'اسکن کد QR';\n  const svg = (window.BkQr && typeof window.BkQr.toSvg === 'function')\n    ? window.BkQr.toSvg(text, 240, '#0f172a', '#ffffff') : '';\n  if (svg) {\n    wrapper.innerHTML = svg;\n  } else {\n    wrapper.innerHTML = '<div style=\"padding:18px;font-size:.82rem;color:#ef4444;text-align:center\">متن برای تولید کد QR بیش از حد طولانی است. از دکمه کپی استفاده کنید.</div>';\n  }\n  modal.classList.add('active');\n}\nfunction closeQr() { document.getElementById('qrModal')?.classList.remove('active'); }\ndocument.getElementById('qrCloseBtn')?.addEventListener('click', closeQr);\ndocument.getElementById('qrModal')?.addEventListener('click', (e) => { if (e.target.id === 'qrModal') closeQr(); });\n\n// --- Node Detail Modal ---\nconst ndState = { uri: '', singbox: '', clash: '', active: 'uri' };\nfunction renderNodeDetailTab(tab) {\n  ndState.active = tab;\n  document.querySelectorAll('#ndTabs .az-subtab').forEach((b) => b.classList.toggle('on', b.getAttribute('data-nd') === tab));\n  const code = document.getElementById('nodeDetailCode');\n  if (code) code.textContent = ndState[tab] || '// اطلاعات این فرمت برای این کانفیگ موجود نیست.';\n}\nfunction openNodeDetail(node) {\n  const modal = document.getElementById('nodeDetailModal');\n  if (!modal || !node) return;\n  const title = document.getElementById('nodeDetailTitle');\n  if (title) title.textContent = node.label || node.name || 'جزئیات کانفیگ';\n  ndState.uri = node.uri || '';\n  ndState.singbox = node.singboxJson || (node.custom ? '// کانفیگ دستی: خروجی JSON از طریق کلاینت خوانده می‌شود.' : '');\n  ndState.clash = node.clash ? bkToYaml(node.clash, 0) : '// این کانفیگ خروجی Clash ندارد.';\n  renderNodeDetailTab('uri');\n  modal.classList.add('active');\n}\nfunction closeNodeDetail() { document.getElementById('nodeDetailModal')?.classList.remove('active'); }\ndocument.getElementById('nodeDetailCloseBtn')?.addEventListener('click', closeNodeDetail);\ndocument.getElementById('nodeDetailModal')?.addEventListener('click', (e) => { if (e.target.id === 'nodeDetailModal') closeNodeDetail(); });\ndocument.getElementById('ndTabs')?.addEventListener('click', (e) => {\n  const b = e.target.closest('button[data-nd]');\n  if (b) renderNodeDetailTab(b.getAttribute('data-nd'));\n});\ndocument.getElementById('nodeDetailCopy')?.addEventListener('click', () => {\n  const v = ndState[ndState.active] || '';\n  if (v) copyTextToClipboard(v, 'محتوای ' + ndState.active.toUpperCase() + ' کپی شد');\n});\ndocument.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeQr(); closeNodeDetail(); closeRenameNode(); } });\n\n// --- Rename Node Modal ---\nlet rnState = { key: '' };\nfunction openRenameNode(node) {\n  const modal = document.getElementById('renameNodeModal');\n  if (!modal || !node || !node.nodeKey) return;\n  rnState.key = node.nodeKey;\n  azSetText('rnNodeKey', node.nodeKey);\n  const inp = document.getElementById('rnNameInput');\n  if (inp) { inp.value = node.customName || ''; setTimeout(() => inp.focus(), 40); }\n  modal.classList.add('active');\n}\nfunction closeRenameNode() { document.getElementById('renameNodeModal')?.classList.remove('active'); }\ndocument.getElementById('rnCloseBtn')?.addEventListener('click', closeRenameNode);\ndocument.getElementById('renameNodeModal')?.addEventListener('click', (e) => { if (e.target.id === 'renameNodeModal') closeRenameNode(); });\nasync function saveRenameNode(nameVal) {\n  if (!rnState.key) return;\n  try {\n    await bkFetchJson(API_ROOT + '/api/nodes/rename', { method: 'POST', body: { key: rnState.key, name: nameVal } });\n    closeRenameNode();\n    showToast(nameVal ? 'نام کانفیگ ذخیره و روی همه ساب‌ها اعمال شد' : 'نام کانفیگ به پیش‌فرض بازگشت', 'ok');\n    loadGateData();\n    if (window.__bkReloadBranding) window.__bkReloadBranding();\n  } catch (err) { showToast(err.message || 'ذخیره نام ناموفق بود', 'bad'); }\n}\ndocument.getElementById('rnSaveBtn')?.addEventListener('click', () => {\n  saveRenameNode((document.getElementById('rnNameInput')?.value || '').trim());\n});\ndocument.getElementById('rnResetBtn')?.addEventListener('click', () => saveRenameNode(''));\ndocument.getElementById('rnNameInput')?.addEventListener('keydown', (e) => {\n  if (e.key === 'Enter') { e.preventDefault(); saveRenameNode((e.target.value || '').trim()); }\n});\n\n// --- Theme base (Dark Obsidian / Crisp Daylight Light) ---\nconst BK_THEME_KEY = 'bk.panelTheme';\nfunction bkApplyPanelTheme(mode, persist) {\n  const m = mode === 'light' ? 'light' : 'dark';\n  document.documentElement.setAttribute('data-theme', m);\n  if (document.body) {\n    document.body.setAttribute('data-theme', m);\n    document.body.classList.remove('theme-cozy');\n  }\n  const meta = document.querySelector('meta[name=\"theme-color\"]');\n  if (meta) meta.setAttribute('content', m === 'light' ? '#F2F9FF' : '#0A1230');\n  document.querySelectorAll('#azThemeSeg button[data-theme-set]').forEach((b) => {\n    b.classList.toggle('on', b.getAttribute('data-theme-set') === m);\n  });\n  if (persist) { try { localStorage.setItem(BK_THEME_KEY, m); } catch (_) {} }\n}\n(function initTheme() {\n  let saved = 'light';\n  try {\n    localStorage.removeItem('bk-theme'); localStorage.removeItem('bk_gate_theme'); localStorage.removeItem('theme');\n    saved = localStorage.getItem(BK_THEME_KEY) || 'light';\n  } catch (_) {}\n  bkApplyPanelTheme(saved, false);\n})();\ndocument.getElementById('azThemeToggle')?.addEventListener('click', () => {\n  const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';\n  bkApplyPanelTheme(next, true);\n  showToast(next === 'light' ? 'تم روشن فعال شد' : 'تم تیره فعال شد', 'info');\n});\ndocument.getElementById('azThemeSeg')?.addEventListener('click', (e) => {\n  const b = e.target.closest('button[data-theme-set]'); if (!b) return;\n  const m = b.getAttribute('data-theme-set');\n  bkApplyPanelTheme(m, true);\n  showToast(m === 'light' ? 'تم روشن فعال شد' : 'تم تیره فعال شد', 'info');\n});\ndocument.getElementById('homeNewUserBtn')?.addEventListener('click', () => {\n  location.hash = '#/users';\n  setTimeout(() => document.getElementById('azuNewBtn')?.click(), 90);\n});\n\n// Checkmark morph helper on Copy buttons\nfunction bkFlashCopied(btn) {\n  if (!btn || btn.dataset.copying) return;\n  btn.dataset.copying = '1';\n  btn.classList.add('is-copied');\n  const sp = btn.querySelector('span');\n  const orig = sp ? sp.textContent : btn.textContent;\n  if (sp) sp.textContent = '✓ کپی شد'; else btn.textContent = '✓ کپی شد';\n  setTimeout(() => {\n    btn.classList.remove('is-copied');\n    if (sp) sp.textContent = orig; else btn.textContent = orig;\n    delete btn.dataset.copying;\n  }, 1350);\n}\n\n// Floating Dirty Save Bar controller\nwindow.__bkDirty = (function () {\n  const state = { protocols: false, branding: false };\n  const bar = document.getElementById('azDirtyBar');\n  function activeScope() {\n    if (document.getElementById('viewProtocols')?.classList.contains('active')) return 'protocols';\n    if (document.getElementById('viewBranding')?.classList.contains('active')) return 'branding';\n    return '';\n  }\n  function sync() {\n    if (!bar) return;\n    const sc = activeScope();\n    bar.classList.toggle('open', !!(sc && state[sc]));\n  }\n  window.addEventListener('hashchange', sync);\n  window.addEventListener('beforeunload', function (e) {\n    var sc = activeScope();\n    if (sc && state[sc]) { e.preventDefault(); e.returnValue = ''; }\n  });\n  document.getElementById('azDirtySave')?.addEventListener('click', () => {\n    const sc = activeScope();\n    if (sc === 'protocols') document.getElementById('azpSaveBtn')?.click();\n    else if (sc === 'branding') document.getElementById('azbSaveBtn')?.click();\n  });\n  document.getElementById('azDirtyDiscard')?.addEventListener('click', () => {\n    const sc = activeScope();\n    if (sc === 'protocols' && window.__bkReloadProtocols) { window.__bkReloadProtocols(); state.protocols = false; }\n    else if (sc === 'branding' && window.__bkReloadBranding) { window.__bkReloadBranding(); state.branding = false; }\n    sync();\n    showToast('تغییرات ذخیره نشده لغو شد', 'info');\n  });\n  return {\n    set(scope, on) { state[scope] = !!on; sync(); },\n    clear(scope) { state[scope] = false; sync(); },\n    sync\n  };\n})();\n\n// --- Dynamic Branding Applier ---\nwindow.__bkBrandName = 'AZ';\nwindow.__bkApplyBrand = function (b) {\n  if (!b || typeof b !== 'object') return;\n  const brand = b.brandName || 'AZ';\n  window.__bkBrandName = brand;\n  azSetText('azBrandName', brand);\n  azSetText('homeBrandTitle', brand);\n  azSetText('azFootBrand', brand + ' Panel');\n  if (b.panelTagline !== undefined) {\n    azSetText('azBrandTagline', b.panelTagline || 'پنل مدیریت');\n    azSetText('homeBrandSub', b.panelTagline || 'مدیریت حرفه‌ای کانفیگ‌ها، پروتکل‌ها، ظاهر اشتراک، کاربران و مصرف.');\n    azSetText('azFootTagline', b.panelTagline || 'بدون محدودیت');\n  }\n  if (b.panelTitle) document.title = b.panelTitle;\n  const mark = document.getElementById('azBrandMark');\n  if (mark) {\n    if (b.logoUrl) {\n      mark.innerHTML = '<img src=\"' + escapeHtml(b.logoUrl) + '\" alt=\"' + escapeHtml(brand) + '\">';\n    } else if (b.logoText) {\n      mark.innerHTML = '<span class=\"az-mark-txt\">' + escapeHtml(b.logoText) + '</span>';\n    } else {\n      mark.innerHTML = '<svg viewBox=\"0 0 24 24\" fill=\"none\"><path d=\"M12 3.2 5 7.2v6.4c0 4.2 2.9 7 7 7.2 4.1-.2 7-3 7-7.2V7.2z\" stroke=\"currentColor\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M9.3 12.1l1.9 1.9 3.6-3.8\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>';\n    }\n  }\n  // Apply panel defaults only when user has no explicit local override\n  try {\n    if (b.panelDefaultAccent && !localStorage.getItem('bk.accent') && window.__bkUi) window.__bkUi.applyAccent(b.panelDefaultAccent);\n    if (b.panelDefaultTheme && !localStorage.getItem(BK_THEME_KEY) && typeof bkApplyPanelTheme === 'function') bkApplyPanelTheme(b.panelDefaultTheme, false);\n    if (b.panelDefaultDensity && !localStorage.getItem('bk.density') && window.__bkUi) window.__bkUi.applyDensity(b.panelDefaultDensity);\n    if (b.panelBgEffect !== undefined && localStorage.getItem('bk.glow') === null && window.__bkUi) window.__bkUi.applyGlow(!!b.panelBgEffect);\n  } catch (_) {}\n};\n\n// --- Dynamic Links for Logout & Backup ---\n(function wireStaticLinks() {\n  const logout = document.getElementById('azLogoutLink');\n  if (logout) logout.href = API_ROOT + '/logout';\n  const bkBtn = document.getElementById('azsBackupBtn');\n  if (bkBtn) bkBtn.href = API_ROOT + '/api/backup';\n  const topLive = document.getElementById('azTopLive');\n  if (topLive) topLive.addEventListener('click', () => { location.hash = '#/usage'; });\n})();\n\n// --- Global Copy / QR Delegation ---\ndocument.addEventListener('click', (e) => {\n  const btn = e.target.closest('button, a');\n  if (!btn) return;\n  const action = btn.getAttribute('data-action');\n  if (!action) return;\n  if (action === 'copy-input') {\n    const inp = document.getElementById(btn.getAttribute('data-target'));\n    if (inp) { copyTextToClipboard(inp.value); bkFlashCopied(btn); }\n  } else if (action === 'qr-input') {\n    const inp = document.getElementById(btn.getAttribute('data-target'));\n    if (inp) openQr(inp.value, btn.getAttribute('data-title') || 'QR اشتراک');\n  } else if (action === 'copy-text') {\n    const raw = btn.getAttribute('data-text');\n    if (raw) { copyTextToClipboard(decodeURIComponent(raw)); bkFlashCopied(btn); }\n  } else if (action === 'qr-text') {\n    const raw = btn.getAttribute('data-text');\n    let title = btn.getAttribute('data-title') || 'اسکن کد QR';\n    try { title = decodeURIComponent(title); } catch (_) {}\n    if (raw) openQr(decodeURIComponent(raw), title);\n  }\n});\n\n// --- SPA Hash Router ---\nconst BK_PAGES = {\n  home:      { view: 'viewHome',      title: 'خانه',       crumb: 'نمای کلی امروز' },\n  subs:      { view: 'viewSubs',      title: 'اتصال‌ها',   crumb: 'کانفیگ‌ها، پروتکل‌ها و لینک‌های اشتراک' },\n  nodes:     { view: 'viewNodes',     title: 'اتصال‌ها',   crumb: 'کانفیگ‌ها، پروتکل‌ها و لینک‌های اشتراک' },\n  usage:     { view: 'viewUsage',     title: 'ترافیک',     crumb: 'تاریخچه مصرف و پرمصرف‌ترین کاربران' },\n  protocols: { view: 'viewProtocols', title: 'اتصال‌ها',   crumb: 'کانفیگ‌ها، پروتکل‌ها و لینک‌های اشتراک' },\n  branding:  { view: 'viewBranding',  title: 'تنظیمات',    crumb: 'ظاهر، صفحه اشتراک، هسته‌ها و امنیت' },\n  users:     { view: 'viewUsers',     title: 'کاربران',    crumb: 'مدیریت اشتراک، حجم و انقضای شمسی' },\n  health:    { view: 'viewHealth',    title: 'سلامت',      crumb: 'تشخیص وضعیت، تست اتصال و لاگ‌ها' }\n};\nfunction bkResolvePage(page) {\n  if (page === 'sub' || page === 'subs') return 'subs';\n  if (page === 'node' || page === 'nodes' || page === 'connection' || page === 'connections') return 'nodes';\n  if (page === 'traffic' || page === 'usage') return 'usage';\n  if (page === 'protocol' || page === 'protocols' || page === 'config' || page === 'tuning') return 'protocols';\n  if (page === 'brand' || page === 'branding' || page === 'theme' || page === 'appearance' || page === 'settings' || page === 'cores') return 'branding';\n  if (page === 'user' || page === 'users') return 'users';\n  if (page === 'health' || page === 'status' || page === 'quality' || page === 'test' || page === 'logs') return 'health';\n  return 'home';\n}\nfunction handleRouting() {\n  let hash = window.location.hash || '#/home';\n  if (hash === '#' || hash === '') hash = '#/home';\n  const page = hash.replace(/^#\\/?/, '').split('?')[0].toLowerCase() || 'home';\n  const validPage = bkResolvePage(page);\n  const meta = BK_PAGES[validPage];\n  const isConnGroup = (validPage === 'nodes' || validPage === 'protocols' || validPage === 'subs');\n  document.querySelectorAll('.view-page').forEach((el) => el.classList.remove('active'));\n  const targetView = document.getElementById(meta.view);\n  if (targetView) {\n    targetView.classList.add('active');\n    if (!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {\n      targetView.classList.remove('az-page-in');\n      void targetView.offsetWidth;\n      targetView.classList.add('az-page-in');\n    }\n  }\n  document.querySelectorAll('[data-page]').forEach((el) => {\n    const dp = el.getAttribute('data-page');\n    const dg = el.getAttribute('data-group');\n    el.classList.toggle('active', dp === validPage || (dg === 'connections' && isConnGroup));\n  });\n  if (page === 'cores') {\n    setTimeout(() => document.querySelector('#azbTabs button[data-btab=\"cores\"]')?.click(), 30);\n  }\n  azSetText('azPageTitle', meta.title);\n  azSetText('azPageCrumb', meta.crumb);\n  closeDrawer();\n  window.scrollTo({ top: 0, behavior: 'smooth' });\n}\nwindow.addEventListener('hashchange', handleRouting);\n\nlet azScrollTick = false;\nwindow.addEventListener('scroll', () => {\n  if (azScrollTick) return; azScrollTick = true;\n  requestAnimationFrame(() => { azScrollTick = false; document.body.classList.toggle('az-scrolled', window.scrollY > 6); });\n}, { passive: true });\n\n// --- Drawer & Rail Folding ---\nconst azBurgerBtn = document.getElementById('azBurgerBtn');\nconst azSideScrim = document.getElementById('azSideScrim');\nconst azFoldBtn = document.getElementById('azFoldBtn');\nconst azMobMoreBtn = document.getElementById('azMobMoreBtn');\n\nfunction openDrawer() {\n  document.body.classList.add('az-drawer-open');\n  azBurgerBtn?.setAttribute('aria-expanded', 'true');\n  if (azSideScrim) azSideScrim.hidden = false;\n}\nfunction closeDrawer() {\n  if (!document.body.classList.contains('az-drawer-open')) return;\n  document.body.classList.remove('az-drawer-open');\n  azBurgerBtn?.setAttribute('aria-expanded', 'false');\n  if (azSideScrim) azSideScrim.hidden = true;\n}\nazBurgerBtn?.addEventListener('click', (e) => { e.stopPropagation(); document.body.classList.contains('az-drawer-open') ? closeDrawer() : openDrawer(); });\nazMobMoreBtn?.addEventListener('click', (e) => { e.stopPropagation(); openDrawer(); });\nazSideScrim?.addEventListener('click', closeDrawer);\ndocument.querySelectorAll('[data-page]').forEach((el) => el.addEventListener('click', closeDrawer));\ndocument.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });\n\nconst BK_FOLD_KEY = 'bk.side.folded';\ntry { if (localStorage.getItem(BK_FOLD_KEY) === '1') document.body.classList.add('az-folded'); } catch (_) {}\nazFoldBtn?.addEventListener('click', () => {\n  const folded = document.body.classList.toggle('az-folded');\n  azFoldBtn.setAttribute('title', folded ? 'باز کردن منو' : 'جمع کردن منو');\n  try { localStorage.setItem(BK_FOLD_KEY, folded ? '1' : '0'); } catch (_) {}\n});\n\ndocument.addEventListener('keydown', (e) => {\n  if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;\n  const tag = (document.activeElement?.tagName || '').toLowerCase();\n  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;\n  e.preventDefault();\n  if (document.getElementById('viewUsers')?.classList.contains('active')) document.getElementById('azuSearch')?.focus();\n  else if (document.getElementById('viewNodes')?.classList.contains('active')) document.getElementById('azNodeSearch')?.focus();\n});\n\n// --- Shell Bridge ---\nwindow.__bkShell = {\n  setHealth(ok, text) {\n    const box = document.getElementById('azSideHealth');\n    if (!box) return;\n    box.classList.toggle('is-bad', !ok);\n    const dot = box.querySelector('.az-dot');\n    if (dot) { dot.classList.toggle('ok', ok); dot.classList.toggle('bad', !ok); }\n    const t = box.querySelector('.az-side-healthtext');\n    if (t) t.textContent = text;\n  },\n  setNodes(n) { azSetText('azNavNodes', faNum(n)); azSetText('homeNodeCount', faNum(n)); },\n  setUsers(info) { azSetText('azNavUsers', faNum(info.total || 0)); azSetText('homeActiveUsers', faNum(info.active || 0)); },\n  setLive(up, down) {\n    const on = (Number(up) || 0) + (Number(down) || 0) > 0;\n    const pill = document.getElementById('azTopLive');\n    if (pill) {\n      pill.classList.toggle('is-idle', !on);\n      const d = pill.querySelector('.az-dot');\n      if (d) { d.classList.toggle('ok', on); d.classList.toggle('idle', !on); }\n    }\n    azSetText('azTopUp', azFmtRate(up));\n    azSetText('azTopDown', azFmtRate(down));\n  },\n  setToday(bytes) { azSetText('homeUsedToday', bkFmtBytes(bytes)); },\n  setMonth(bytes) { azSetText('homeMonthTotal', bkFmtBytes(bytes)); },\n  setAlerts(items) {\n    const baseItems = Array.isArray(items) ? items.slice() : [];\n    const coreItems = Array.isArray(window.__bkPendingCoreAlerts) ? window.__bkPendingCoreAlerts : [];\n    const merged = baseItems.concat(coreItems);\n    window.__bkLastBaseAlerts = baseItems;\n    const n = merged.length;\n    azSetText('homeAlerts', faNum(n));\n    azSetText('homeAttnCount', faNum(n));\n    const card = document.getElementById('homeStats');\n    if (card) card.classList.toggle('has-alert', n > 0);\n    const sub = document.getElementById('homeBrandSub');\n    if (sub && window.__bkLastEnginesOnline !== undefined) {\n      sub.textContent = !window.__bkLastEnginesOnline\n        ? 'موتورها در حال راه‌اندازی هستند. چند لحظه صبر کنید.'\n        : (n === 0 ? 'سرویس آنلاین است و همه‌چیز مرتب کار می‌کند.' : ('سرویس آنلاین است، اما ' + faNum(n) + ' مورد منتظر بررسی شماست.'));\n    }\n    const body = document.getElementById('homeAttentionBody');\n    if (!body) return;\n    if (!n) {\n      body.innerHTML =\n        '<div class=\"az-allgood\">' +\n          '<svg class=\"illu\" viewBox=\"0 0 96 72\" fill=\"none\" aria-hidden=\"true\">' +\n            '<circle cx=\"48\" cy=\"36\" r=\"28\" fill=\"#22C983\" fill-opacity=\".18\"/>' +\n            '<circle cx=\"48\" cy=\"36\" r=\"19\" fill=\"#22C983\"/>' +\n            '<path d=\"m39 36.5 6 6 12-13\" stroke=\"#FFFFFF\" stroke-width=\"3.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>' +\n            '<circle cx=\"20\" cy=\"20\" r=\"4\" fill=\"#12E2C8\"/><circle cx=\"78\" cy=\"22\" r=\"3.5\" fill=\"#8B7CFF\"/><circle cx=\"76\" cy=\"54\" r=\"3\" fill=\"#FF7AB6\"/>' +\n          '</svg>' +\n          '<b>همه‌چیز عالی است!</b><small>هیچ مورد فوری در انتظار بررسی شما نیست.</small>' +\n        '</div>';\n      return;\n    }\n    body.innerHTML = '<div class=\"az-attn-list\">' + merged.slice(0, 5).map((a) => {\n      const actLabel = a.act === 'quota' ? 'افزودن حجم' : (a.act === 'days' ? 'تمدید' : (a.act === 'cores' ? 'به‌روزرسانی' : 'بررسی'));\n      const tone = a.tone || (a.act === 'disabled' ? 'idle' : (a.act === 'cores' ? 'info' : 'bad'));\n      const iconPath = tone === 'warn'\n        ? '<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/>'\n        : (tone === 'info' ? '<path d=\"M12 19V5M6 11l6-6 6 6\"/>' : '<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 8v5M12 16.5h.01\"/>');\n      return '<div class=\"az-attn-row\" data-tone=\"' + escapeHtml(tone) + '\">' +\n        '<span class=\"az-attn-ico\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\">' + iconPath + '</svg></span>' +\n        '<div class=\"az-attn-copy\"><b>' + escapeHtml(a.name) + '</b><small>' + escapeHtml(a.reason) + '</small></div>' +\n        '<button type=\"button\" class=\"az-btn az-btn--soft az-btn--sm\" data-attn-id=\"' + escapeHtml(a.id || '') + '\" data-attn-act=\"' + escapeHtml(a.act || 'view') + '\">' + actLabel + '</button>' +\n      '</div>';\n    }).join('') + (n > 5 ? '<a href=\"#/users\" data-page=\"users\" class=\"az-attn-more\">و ' + faNum(n - 5) + ' مورد دیگر ←</a>' : '') + '</div>';\n  }\n};\n\n// --- Node List Renderer ---\nwindow.__bkNodesRaw = [];\nfunction renderNodes(nodes, locationStr) {\n  const container = document.getElementById('nodesContainer');\n  if (!container) return;\n  const decodeName = (s) => {\n    const v = String(s == null ? '' : s);\n    if (!/%[0-9A-Fa-f]{2}/.test(v)) return v;\n    try { return decodeURIComponent(v); } catch (_) { return v; }\n  };\n  const activeNodes = (nodes || []).filter((n) => {\n    if (!n || !n.uri) return false;\n    const t = String(n.type || '').toLowerCase();\n    return n.custom || (!t.includes('hy2') && !t.includes('hysteria'));\n  });\n  window.__bkNodesRaw = activeNodes;\n  const bkTok = (gateData && gateData.subToken) ? '?token=' + encodeURIComponent(gateData.subToken) : '';\n\n  if (activeNodes.length === 0) {\n    container.innerHTML = '<div class=\"no-nodes-msg\"><p>کانفیگ فعالی پیدا نشد. وضعیت موتورها یا تب «پروتکل‌ها و قدرت» را بررسی کن.</p></div>';\n    azSetText('nodesCount', '۰');\n    return;\n  }\n\n  const groupMeta = [\n    { key: 'REALITY', title: 'VLESS Reality', match: (n) => /reality/i.test(String(n.type || '')) },\n    { key: 'XHTTP',   title: 'VLESS XHTTP',   match: (n) => /xhttp/i.test(String(n.type || '')) },\n    { key: 'WS',      title: 'WebSocket (VLESS / VMess / Trojan)', match: (n) => /\\bws\\b|ws-/i.test(String(n.type || '')) },\n    { key: 'GRPC',    title: 'gRPC',          match: (n) => /grpc/i.test(String(n.type || '')) },\n    { key: 'CUSTOM',  title: 'کانفیگ‌های دستی', match: (n) => !!n.custom },\n    { key: 'OTHER',   title: 'سایر پروتکل‌ها', match: () => true }\n  ];\n  const buckets = {};\n  const cardByIdx = [];\n  activeNodes.forEach((node, idx) => {\n    const rawUri = node.uri;\n    const name = decodeName(node.name) || (window.__bkBrandName + ' - کانفیگ ' + (idx + 1));\n    const lt = String(node.type || '').toLowerCase();\n\n    let protoLabel = 'VLESS', protoClass = 'badge-proto-vless';\n    const tags = [];\n    if (lt.includes('vmess')) { protoLabel = 'VMess'; protoClass = 'badge-proto-vmess'; tags.push('VMESS'); }\n    else if (lt.includes('trojan')) { protoLabel = 'Trojan'; protoClass = 'badge-proto-trojan'; tags.push('TROJAN'); }\n    else if (lt.includes('shadowsocks') || /^ss(-|$)/.test(lt)) { protoLabel = 'SS'; protoClass = 'badge-proto-ss'; tags.push('SS'); }\n    else if (lt.includes('wireguard') || /^wg/.test(lt)) { protoLabel = 'WireGuard'; protoClass = 'badge-proto-wg'; tags.push('WG'); }\n    else if (lt.includes('tuic')) { protoLabel = 'TUIC'; protoClass = 'badge-proto-tuic'; tags.push('TUIC'); }\n    else if (lt.includes('hysteria') || lt.includes('hy2')) { protoLabel = 'HY2'; protoClass = 'badge-proto-tuic'; tags.push('HY2'); }\n    else tags.push('VLESS');\n\n    let transportBadge = '';\n    if (lt.includes('ws')) { transportBadge = '<span class=\"node-badge-tag\">WS</span>'; tags.push('WS'); }\n    else if (lt.includes('grpc')) { transportBadge = '<span class=\"node-badge-tag\">gRPC</span>'; tags.push('GRPC'); }\n    else if (lt.includes('xhttp')) { transportBadge = '<span class=\"node-badge-tag\">XHTTP</span>'; tags.push('XHTTP'); }\n\n    let secBadge = '';\n    if (lt.includes('reality')) { secBadge = '<span class=\"node-badge-tag badge-reality\">Reality</span>'; tags.push('REALITY'); }\n    else if (lt.includes('tls') || lt.includes('shadowtls')) { secBadge = '<span class=\"node-badge-tag badge-tls\">TLS</span>'; tags.push('TLS'); }\n\n    if (node.custom) { secBadge += '<span class=\"node-badge-tag badge-custom\">دستی</span>'; tags.push('CUSTOM'); }\n    if (node.cleanHost) secBadge += '<span class=\"node-badge-tag badge-cdn\">CDN</span>';\n    if (node.hasCustomName) secBadge += '<span class=\"node-badge-tag badge-renamed\">نام سفارشی</span>';\n\n    let latHtml = '<span class=\"az-node-lat\" id=\"azNodeLat-' + idx + '\" hidden></span>';\n    if (node.probe) {\n      if (node.probe.ok) {\n        const tone = node.probe.ms < 400 ? 'ok' : (node.probe.ms < 900 ? 'warn' : 'bad');\n        latHtml = '<span class=\"az-node-lat ' + tone + '\" id=\"azNodeLat-' + idx + '\" dir=\"ltr\">' + faNum(node.probe.ms) + ' ms</span>';\n      } else {\n        latHtml = '<span class=\"az-node-lat bad\" id=\"azNodeLat-' + idx + '\" title=\"' + escapeHtml(node.probe.error || '') + '\">خطا</span>';\n      }\n    }\n\n    const encodedUri = encodeURIComponent(rawUri);\n    const encodedTitle = encodeURIComponent(name);\n\n    const card =\n      '<div class=\"node-item-card\" data-idx=\"' + idx + '\" data-proto=\"' + tags.join(' ') + '\">' +\n        '<div class=\"node-card-header\">' +\n          '<div class=\"node-card-title-group\">' +\n            '<span class=\"proto-badge ' + (node.custom ? 'badge-proto-custom' : protoClass) + '\">' + escapeHtml(protoLabel) + '</span>' +\n            '<h4 class=\"node-remark-title\" dir=\"auto\" title=\"' + escapeHtml(name) + '\">' + escapeHtml(name) + '</h4>' +\n          '</div>' +\n          '<div class=\"node-badges-group\">' + latHtml + transportBadge + secBadge + '</div>' +\n        '</div>' +\n        '<div class=\"node-card-meta\">' +\n          '<div class=\"node-location-tag\">' +\n            '<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" class=\"loc-icon\"><path d=\"M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/></svg>' +\n            '<span>' + escapeHtml(locationStr || 'سرور جهانی') + '</span>' +\n          '</div>' +\n          (node.note ? '<div class=\"node-location-tag\" style=\"opacity:.82;font-size:.82rem\">' + escapeHtml(node.note) + '</div>' : '') +\n        '</div>' +\n        '<div class=\"node-uri-box\"><input type=\"text\" class=\"node-uri-input\" readonly dir=\"ltr\" value=\"' + escapeHtml(rawUri) + '\" onclick=\"this.select();\"></div>' +\n        '<div class=\"node-actions-row\">' +\n          '<button type=\"button\" class=\"btn-node-copy\" data-action=\"copy-text\" data-text=\"' + encodedUri + '\">' +\n            '<svg class=\"btn-action-svg\" viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z\"/></svg>' +\n            '<span>کپی</span>' +\n          '</button>' +\n          '<button type=\"button\" class=\"btn-node-qr\" data-action=\"qr-text\" data-text=\"' + encodedUri + '\" data-title=\"' + encodedTitle + '\" title=\"QR آفلاین\">' +\n            '<svg class=\"btn-action-svg\" viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M3 3h8v8H3V3zm2 2v4h4V5H5zm8-2h8v8h-8V3zm2 2v4h4V5h-4zM3 13h8v8H3v-8zm2 2v4h4v-4H5zm13-2h3v2h-3v-2zm-5 0h3v2h-3v-2zm2 2h2v2h-2v-2zm-2 2h3v2h-3v-2zm5 0h2v4h-4v-2h2v-2zm-3 2h2v2h-2v-2z\"/></svg>' +\n            '<span>QR</span>' +\n          '</button>' +\n          '<button type=\"button\" class=\"btn-node-qr\" data-node-act=\"test\" data-idx=\"' + idx + '\" title=\"تست واقعی تأخیر\"><span>تست</span></button>' +\n          (node.custom ? '' : '<button type=\"button\" class=\"btn-node-qr\" data-node-act=\"rename\" data-idx=\"' + idx + '\" title=\"تغییر نام نمایشی\"><span>نام</span></button>') +\n          '<button type=\"button\" class=\"btn-node-qr\" data-node-act=\"detail\" data-idx=\"' + idx + '\" title=\"جزئیات JSON / Clash\"><span>جزئیات</span></button>' +\n          (node.wgConf ? '<a href=\"' + API_ROOT + '/wg.conf' + bkTok + '\" download=\"wg0.conf\" class=\"btn-node-dl\" title=\"دانلود WireGuard\"><span>.conf</span></a>' : '') +\n        '</div>' +\n      '</div>';\n    cardByIdx.push(card);\n    const gm = node.custom ? groupMeta[4] : (groupMeta.find((g) => g.key !== 'CUSTOM' && g.match(node)) || groupMeta[5]);\n    (buckets[gm.key] = buckets[gm.key] || []).push(card);\n  });\n\n  let html = '';\n  groupMeta.forEach((g) => {\n    const arr = buckets[g.key];\n    if (!arr || !arr.length) return;\n    html += '<section class=\"node-group\" data-group=\"' + g.key + '\">' +\n      '<div class=\"node-group-head\"><h3>' + escapeHtml(g.title) + '</h3><span class=\"node-group-cnt\">' + faNum(arr.length) + '</span></div>' +\n      '<div class=\"node-group-grid\">' + arr.join('') + '</div>' +\n    '</section>';\n  });\n\n  container.innerHTML = html;\n  window.__bkNodes = activeNodes.map((n) => ({ uri: n.uri, name: decodeName(n.name) }));\n  azSetText('nodesCount', faNum(activeNodes.length));\n\n  if (!container.dataset.ndWired) {\n    container.dataset.ndWired = '1';\n    container.addEventListener('click', async (e) => {\n      const b = e.target.closest('button[data-node-act]');\n      if (!b) return;\n      const idx = parseInt(b.getAttribute('data-idx'), 10);\n      const node = window.__bkNodesRaw[idx];\n      if (!node) return;\n      const act = b.getAttribute('data-node-act');\n      if (act === 'detail') { openNodeDetail(node); return; }\n      if (act === 'rename') { openRenameNode(node); return; }\n      if (act === 'test') {\n        const latEl = document.getElementById('azNodeLat-' + idx);\n        b.disabled = true;\n        if (latEl) { latEl.hidden = false; latEl.className = 'az-node-lat'; latEl.textContent = '…'; }\n        try {\n          const d = await bkFetchJson(API_ROOT + '/api/nodes/test-one', { body: { name: node.name, origName: node.origName || '', key: node.nodeKey || '' } });\n          const r = d && d.result;\n          if (r && r.skipped) {\n            if (latEl) { latEl.textContent = 'رد شده'; latEl.className = 'az-node-lat skip'; latEl.title = r.error || ''; }\n            showToast(r.error || 'این کانفیگ تست‌پذیر نیست', 'info');\n          } else if (r && r.ok) {\n            const tone = r.ms < 400 ? 'ok' : (r.ms < 900 ? 'warn' : 'bad');\n            if (latEl) { latEl.textContent = faNum(r.ms) + ' ms'; latEl.className = 'az-node-lat ' + tone; }\n            showToast('متصل شد (' + faNum(r.ms) + ' ms)', 'ok');\n          } else {\n            if (latEl) { latEl.textContent = 'خطا'; latEl.className = 'az-node-lat bad'; latEl.title = (r && r.error) || ''; }\n            showToast((r && r.error) || 'اتصال ناموفق بود', 'bad');\n          }\n        } catch (err) {\n          if (latEl) { latEl.textContent = 'خطا'; latEl.className = 'az-node-lat bad'; }\n          showToast(err.message || 'تست ناموفق بود', 'bad');\n        }\n        b.disabled = false;\n      }\n    });\n  }\n\n  const copyBtn = document.getElementById('btnCopyAllNodes');\n  if (copyBtn && !copyBtn.dataset.wired) {\n    copyBtn.dataset.wired = '1';\n    copyBtn.addEventListener('click', () => {\n      const all = (window.__bkNodes || []).map((n) => n.uri).join('\\n');\n      if (!all) { showToast('کانفیگی برای کپی وجود ندارد', 'warn'); return; }\n      copyTextToClipboard(all, 'همه ' + faNum(window.__bkNodes.length) + ' کانفیگ کپی شد');\n    });\n  }\n  const expBtn = document.getElementById('btnExportNodes');\n  if (expBtn && !expBtn.dataset.wired) {\n    expBtn.dataset.wired = '1';\n    expBtn.addEventListener('click', () => {\n      const list = window.__bkNodes || [];\n      if (!list.length) { showToast('کانفیگی برای خروجی وجود ندارد', 'warn'); return; }\n      const body = ['# ' + window.__bkBrandName + ' Panel — ' + list.length + ' configs', ''].concat(list.map((n) => n.uri)).join('\\n');\n      const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });\n      const a = document.createElement('a');\n      a.href = URL.createObjectURL(blob);\n      a.download = 'az-configs-' + new Date().toISOString().slice(0, 10) + '.txt';\n      document.body.appendChild(a); a.click(); document.body.removeChild(a);\n      setTimeout(() => URL.revokeObjectURL(a.href), 4000);\n      showToast('فایل خروجی دانلود شد', 'ok');\n    });\n  }\n}\n\n// --- Load Gate Data from /health ---\nasync function loadGateData() {\n  try {\n    const res = await fetch('/health', { cache: 'no-store', credentials: 'same-origin' });\n    if (bkCheck401(res)) return;\n    if (!res.ok) throw new Error('HTTP ' + res.status);\n    const data = await res.json();\n    gateData = data;\n    if (data.branding) window.__bkApplyBrand(data.branding);\n\n    const pubPort = data.linkPort || data.publicPort || window.location.port || '443';\n    const serverHost = data.domain || data.host || window.location.hostname;\n    const locationStr = data.location || 'سرور جهانی';\n    const uptimeStr = bkFmtUptime(data.uptime);\n\n    azSetText('homeLocation', locationStr);\n    azSetText('homePort', faNum(pubPort));\n    azSetText('homeUptime', uptimeStr);\n    azSetText('statLocation', locationStr);\n    azSetText('statPort', faNum(pubPort));\n    azSetText('statHost', serverHost);\n    azSetText('statUptime', uptimeStr);\n    azSetText('nodesLocation', locationStr);\n\n    if (data.system && data.system.mem) {\n      const pct = Math.min(100, Math.max(0, Number(data.system.mem.pct) || 0));\n      azSetText('homeRam', faNum(pct) + '٪');\n      azSetText('azSideRamPct', faNum(pct) + '٪');\n      const ramChip = document.getElementById('homeRam');\n      if (ramChip) ramChip.title = bkFmtBytes(data.system.mem.used) + ' / ' + bkFmtBytes(data.system.mem.total);\n      const sBar = document.getElementById('azSideRamBar');\n      if (sBar) {\n        sBar.className = 'az-mini-bar' + (pct >= 85 ? ' bad' : (pct >= 70 ? ' warn' : ''));\n        const fill = sBar.querySelector('i');\n        if (fill) fill.style.width = pct + '%';\n      }\n    }\n\n    const engines = [];\n    if (data.engines?.singbox) engines.push('sing-box');\n    if (data.engines?.xray) engines.push('xray');\n    if (data.engines?.argo) engines.push('argo');\n    const engText = engines.length ? engines.join(' + ') : 'در حال راه‌اندازی';\n    azSetText('statEngines', engText);\n    azSetText('homeEngines', engText);\n    azSetText('nodesEngines', engText);\n    azSetText('homeStatusText', engines.length ? 'آنلاین' : 'در حال راه‌اندازی');\n    const stPill = document.getElementById('homeStatePill');\n    if (stPill) {\n      const d = stPill.querySelector('.az-dot');\n      if (d) { d.classList.toggle('ok', engines.length > 0); d.classList.toggle('warn', !engines.length); }\n    }\n    window.__bkLastEnginesOnline = engines.length > 0;\n    const greeting = document.getElementById('homeGreeting');\n    if (greeting) {\n      greeting.textContent = engines.length\n        ? 'سلام! همه‌چیز آرام و آماده است'\n        : 'سلام! سرویس در حال راه‌اندازی است';\n    }\n    const subLine = document.getElementById('homeBrandSub');\n    if (subLine && !subLine.dataset.lockedByAlerts) {\n      subLine.textContent = engines.length\n        ? 'سرویس آنلاین است و در حال بررسی وضعیت کاربران و هسته‌ها هستیم.'\n        : 'هسته‌ها در حال راه‌اندازی هستند. چند لحظه صبر کنید.';\n    }\n    if (window.__bkShell) window.__bkShell.setHealth(engines.length > 0, (engines.length ? 'آنلاین · ' + faNum(engines.length) + ' موتور' : 'بدون موتور'));\n\n    let activeProto = (data.forceHttps || data.isEdgeHost || window.location.protocol === 'https:') ? 'https:' : 'http:';\n    const updateSubscriptionUrls = (proto) => {\n      let origin;\n      if (data.publicBaseUrl && typeof data.publicBaseUrl === 'string' && data.publicBaseUrl.trim()) {\n        origin = data.publicBaseUrl.trim().replace(/\\/+$/, '');\n      } else if (data.subBase && typeof data.subBase === 'string' && data.subBase.trim()) {\n        origin = data.subBase.trim().replace(/\\/+$/, '');\n      } else {\n        const isDefaultPort = !window.location.port || window.location.port === '80' || window.location.port === '443';\n        const hostPort = (data.isEdgeHost || isDefaultPort) ? window.location.hostname : (window.location.hostname + ':' + window.location.port);\n        if (proto === 'https:') {\n          if (data.domain && data.isEdgeHost) origin = data.domain.startsWith('http') ? data.domain : ('https://' + data.domain);\n          else if (window.location.protocol === 'https:') origin = window.location.origin;\n          else origin = 'https://' + hostPort;\n        } else {\n          origin = 'http://' + hostPort;\n        }\n      }\n      const bkTok = (data && data.subToken) ? encodeURIComponent(data.subToken) : '';\n      const bkQ = (u, extra) => {\n        const parts = [];\n        if (extra) parts.push(extra);\n        if (bkTok) parts.push('token=' + bkTok);\n        return parts.length ? u + (u.indexOf('?') >= 0 ? '&' : '?') + parts.join('&') : u;\n      };\n      const compatSubUrl = bkQ(origin + API_ROOT + '/base64');\n      const fullSubUrl   = bkQ(origin + API_ROOT + '/base64', 'compat=full');\n      const xrayUrl      = bkQ(origin + API_ROOT + '/xray');\n      const clashUrl     = bkQ(origin + API_ROOT + '/clash');\n      const sbUrl        = bkQ(origin + API_ROOT + '/sb/raw');\n      const wgConfUrl    = bkQ(origin + API_ROOT + '/wg.conf');\n      __bkXrayUrl = xrayUrl;\n\n      const setV = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };\n      const setH = (id, h) => { const el = document.getElementById(id); if (el) el.href = h; };\n      setV('urlSubCompat', compatSubUrl);\n      setV('urlXray', xrayUrl);\n      setV('urlClash', clashUrl);\n      setV('urlSb', sbUrl);\n      setV('urlSubFull', fullSubUrl);\n      setV('urlWgConf', wgConfUrl);\n\n      setH('dlSubCompat', bkQ(origin + API_ROOT + '/base64', 'download=1'));\n      setH('dlXray', bkQ(origin + API_ROOT + '/xray', 'download=1'));\n      setH('dlClash', bkQ(origin + API_ROOT + '/clash', 'download=1'));\n      setH('dlSb', bkQ(origin + API_ROOT + '/sb/raw', 'download=1'));\n      setH('btnDownloadWg', wgConfUrl);\n\n      const ownerBtn = document.getElementById('btnOpenOwnerPage');\n      if (ownerBtn) {\n        if (data.ownerToken) { ownerBtn.href = origin + '/u/' + encodeURIComponent(data.ownerToken); ownerBtn.hidden = false; }\n        else ownerBtn.hidden = true;\n      }\n\n      const wgRow = document.getElementById('subRowWg');\n      if (wgRow) wgRow.hidden = !(data.nodes || []).some((n) => n && n.wgConf);\n\n      const compatBadge = document.getElementById('compatBadge');\n      if (compatBadge) compatBadge.textContent = (proto === 'https:') ? 'اشتراک HTTPS' : 'مناسب ویندوز / v2rayN';\n    };\n\n    updateSubscriptionUrls(activeProto);\n    const btnProtoHttp = document.getElementById('btnProtoHttp');\n    const btnProtoHttps = document.getElementById('btnProtoHttps');\n    if (btnProtoHttp && btnProtoHttps) {\n      btnProtoHttp.classList.toggle('active', activeProto === 'http:');\n      btnProtoHttps.classList.toggle('active', activeProto === 'https:');\n      btnProtoHttp.onclick = () => {\n        activeProto = 'http:'; btnProtoHttp.classList.add('active'); btnProtoHttps.classList.remove('active');\n        updateSubscriptionUrls('http:'); showToast('حالت HTTP فعال شد', 'info');\n      };\n      btnProtoHttps.onclick = () => {\n        activeProto = 'https:'; btnProtoHttps.classList.add('active'); btnProtoHttp.classList.remove('active');\n        updateSubscriptionUrls('https:'); showToast('حالت HTTPS فعال شد', 'info');\n      };\n    }\n\n    renderNodes(data.nodes, locationStr);\n    if (window.__bkShell) window.__bkShell.setNodes((data.nodes || []).filter((n) => n && n.uri).length);\n  } catch (err) {\n    console.error('Failed to load gate status:', err);\n    if (window.__bkShell) window.__bkShell.setHealth(false, 'اتصال قطع');\n    const c = document.getElementById('nodesContainer');\n    if (c && !c.querySelector('.node-item-card')) {\n      c.innerHTML = '<div class=\"no-nodes-msg\"><p>اتصال به سرور برقرار نشد. صفحه را رفرش کن یا اتصال را بررسی کن.</p></div>';\n    }\n  }\n}\nwindow.__bkReloadGate = loadGateData;\n\ndocument.addEventListener('DOMContentLoaded', () => {\n  handleRouting();\n  loadGateData();\n  setInterval(() => { if (document.visibilityState === 'visible') loadGateData(); }, 30000);\n});\n\n// --- Traffic Usage View ---\n(function () {\n  const $ = (id) => document.getElementById(id);\n  if (!$('viewUsage')) return;\n  const API = API_ROOT + '/api/traffic';\n  const NAMES = {\n    'REALITY': 'VLESS Reality',\n    'ShadowTLS-VLESS': 'ShadowTLS VLESS',\n    'VLESS-WS': 'VLESS WS', 'VMess-WS': 'VMess WS', 'Trojan-WS': 'Trojan WS',\n    'VLESS-XHTTP': 'VLESS XHTTP',\n    'VLESS-gRPC': 'VLESS gRPC', 'Shadowsocks-WS': 'Shadowsocks WS', 'Other': 'سایر'\n  };\n  const COLORS = {\n    'REALITY': '#38bdf8', 'ShadowTLS-VLESS': '#c084fc',\n    'VLESS-WS': '#60a5fa', 'VMess-WS': '#a78bfa', 'Trojan-WS': '#f9a8d4',\n    'VLESS-XHTTP': '#2dd4bf', 'VLESS-gRPC': '#86efac', 'Shadowsocks-WS': '#fdba74', 'Other': '#94a3b8'\n  };\n  const fmt = (b) => {\n    b = Number(b) || 0; const neg = b < 0; b = Math.abs(b);\n    const u = ['B', 'KiB', 'MiB', 'GiB', 'TiB']; let i = 0;\n    while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }\n    return faNum((neg ? '-' : '') + (i === 0 ? b.toFixed(0) : b.toFixed(b >= 100 ? 0 : b >= 10 ? 1 : 2)) + ' ' + u[i]);\n  };\n  const set = (id, v) => { const el = $(id); if (el && el.textContent !== v) el.textContent = v; };\n  const tot = (e) => e ? (e.up || 0) + (e.down || 0) : 0;\n  let timer = null;\n\n  function navDots(level) {\n    document.querySelectorAll('[data-page=\"usage\"]').forEach((a) => {\n      let d = a.querySelector('.bku-nav-dot');\n      if (level === 'warn' || level === 'over') {\n        if (!d) { d = document.createElement('span'); d.className = 'bku-nav-dot'; (a.querySelector('span') || a).appendChild(d); }\n        d.classList.toggle('over', level === 'over');\n      } else if (d) d.remove();\n    });\n  }\n  function render(d) {\n    if (!d || !d.ok) return;\n    try { if (window.__bkChart) window.__bkChart(d.series); } catch (_) {}\n    set('bkuLiveUp', fmt(d.live.upBps) + '/s'); set('bkuLiveDown', fmt(d.live.downBps) + '/s');\n    if (window.__bkShell) {\n      window.__bkShell.setLive(d.live.upBps, d.live.downBps);\n      window.__bkShell.setToday(d.day.total);\n      if (typeof window.__bkShell.setMonth === 'function') window.__bkShell.setMonth(d.month.used || d.month.total);\n    }\n    set('bkuDayTotal', fmt(d.day.total)); set('bkuDayUp', fmt(d.day.up)); set('bkuDayDown', fmt(d.day.down));\n    set('bkuMonthTotal', fmt(d.month.used)); set('bkuMonthUp', fmt(d.month.up)); set('bkuMonthDown', fmt(d.month.down));\n    set('bkuMonthKey', '(' + faNum(d.month.key) + ')');\n    set('bkuAllTotal', fmt(d.allTime.total)); set('bkuAllUp', fmt(d.allTime.up)); set('bkuAllDown', fmt(d.allTime.down));\n    const coreKeys = ['REALITY', 'VLESS-WS', 'VMess-WS', 'Trojan-WS', 'VLESS-XHTTP'];\n    const rows = (d.keys || []).filter((k) => coreKeys.indexOf(k) >= 0 || tot(d.allTime.per[k]) > 0 || (d.active[k] || 0) > 0);\n    let html = '';\n    const monthSum = Math.max(1, Number(d.month.total) || 1);\n    rows.forEach((k) => {\n      const m = d.month.per[k] || {}; const a = d.active[k] || 0;\n      const col = COLORS[k] || '#94a3b8';\n      const pct = Math.min(100, Math.round((tot(m) / monthSum) * 100));\n      html += '<tr><td><span class=\"bku-dot\" style=\"background:' + col + ';box-shadow:0 0 8px ' + col + '\"></span>' + escapeHtml(NAMES[k] || k) + '<span class=\"bku-share\"><i style=\"width:' + pct + '%;background:' + col + '\"></i></span></td>' +\n        '<td><span class=\"bku-pill' + (a ? ' on' : '') + '\">' + faNum(a) + '</span></td>' +\n        '<td dir=\"ltr\">' + fmt(tot(d.day.per[k])) + '</td><td dir=\"ltr\">' + fmt(m.up) + '</td><td dir=\"ltr\">' + fmt(m.down) + '</td><td dir=\"ltr\">' + fmt(tot(m)) + '</td><td dir=\"ltr\">' + fmt(tot(d.allTime.per[k])) + '</td></tr>';\n    });\n    const rb = $('bkuRows'); if (rb && rb.innerHTML !== html) rb.innerHTML = html;\n    let foot = '<tr><td>جمع</td><td></td><td dir=\"ltr\">' + fmt(d.day.total) + '</td><td dir=\"ltr\">' + fmt(d.month.up) + '</td><td dir=\"ltr\">' + fmt(d.month.down) + '</td><td dir=\"ltr\">' + fmt(d.month.total) + '</td><td dir=\"ltr\">' + fmt(d.allTime.total) + '</td></tr>';\n    if (d.month.baseBytes) foot += '<tr><td colspan=\"5\">همگام‌سازی‌شده با میزبان (اصلاح)</td><td dir=\"ltr\">' + fmt(d.month.baseBytes) + '</td><td></td></tr>';\n    const fb = $('bkuFoot'); if (fb && fb.innerHTML !== foot) fb.innerHTML = foot;\n\n    const box = $('bkuLimit');\n    if (d.limit) {\n      box.hidden = false;\n      const pct = Math.max(0, d.limit.pct);\n      box.classList.toggle('is-warn', d.limit.level === 'warn');\n      box.classList.toggle('is-over', d.limit.level === 'over');\n      set('bkuLimitText', fmt(d.limit.used) + ' از ' + fmt(d.limit.bytes) + ' این ماه');\n      set('bkuLimitPct', faNum(pct.toFixed(1)) + '٪');\n      $('bkuBar').style.width = Math.min(100, pct).toFixed(2) + '%';\n      set('bkuLimitMsg', d.limit.level === 'over' ? 'به سقف تخمینی رسیده‌اید.' : d.limit.level === 'warn' ? 'بیش از ۸۰٪ مصرف شده — ' + fmt(d.limit.remaining) + ' مانده.' : fmt(d.limit.remaining) + ' تا پایان ماه مانده.');\n      navDots(d.limit.level);\n    } else { box.hidden = true; navDots('ok'); }\n    const resets = new Date(d.month.resetsAt);\n    set('bkuMeta', 'شمارش از ' + new Date(d.since).toLocaleString('fa-IR') + ' · ریست ماه: ' + resets.toUTCString().replace(' GMT', ' UTC') + (d.persisted ? ' · ذخیره در ' + d.file : ' · فقط حافظه'));\n  }\n  async function load() {\n    try { render(await bkFetchJson(API)); } catch (_) {}\n  }\n  async function post(path, body) {\n    render(await bkFetchJson(API + path, { method: 'POST', body: body || {} }));\n  }\n  const isActive = () => $('viewUsage').classList.contains('active') && document.visibilityState === 'visible';\n  function schedule() { clearTimeout(timer); timer = setTimeout(async () => { await load(); schedule(); }, isActive() ? 2000 : 30000); }\n  window.addEventListener('hashchange', () => { if (/usage|traffic/.test(window.location.hash)) load(); schedule(); });\n  document.addEventListener('visibilitychange', () => { if (isActive()) load(); schedule(); });\n\n  $('bkuResetBtn')?.addEventListener('click', async () => {\n    if (!window.confirm('همه‌ی شمارنده‌های ترافیک (امروز، ماه و کل) ریست شوند؟')) return;\n    $('bkuResetBtn').disabled = true;\n    try { await post('/reset'); showToast('شمارنده‌ی ترافیک ریست شد', 'ok'); } catch (_) { showToast('ریست نشد', 'bad'); }\n    $('bkuResetBtn').disabled = false;\n  });\n  $('bkuSyncBtn')?.addEventListener('click', async () => {\n    const v = parseFloat($('bkuSyncGb').value);\n    if (!isFinite(v) || v < 0) { showToast('عدد معتبر وارد کن', 'warn'); return; }\n    try { await post('/baseline', { gb: v }); $('bkuSyncGb').value = ''; showToast('ماه همگام‌سازی شد', 'ok'); } catch (_) { showToast('همگام‌سازی نشد', 'bad'); }\n  });\n  load(); schedule();\n})();\n\n// --- Jalali Calendar & Date Picker ---\nwindow.BkCal = (function () {\n  var div = function (a, b) { return ~~(a / b); };\n  var mod = function (a, b) { return a - ~~(a / b) * b; };\n  var BREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];\n  var MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];\n  function jalCal(jy) {\n    var bl = BREAKS.length, gy = jy + 621, leapJ = -14, jp = BREAKS[0], jm, jump = 0, leap, n;\n    if (jy < jp || jy >= BREAKS[bl - 1]) return { leap: 0, gy: gy, march: 20 };\n    for (var i = 1; i < bl; i += 1) {\n      jm = BREAKS[i]; jump = jm - jp; if (jy < jm) break;\n      leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4); jp = jm;\n    }\n    n = jy - jp; leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);\n    if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;\n    var leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;\n    var march = 20 + leapJ - leapG;\n    if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;\n    leap = mod(mod(n + 1, 33) - 1, 4); if (leap === -1) leap = 4;\n    return { leap: leap, gy: gy, march: march };\n  }\n  function g2d(gy, gm, gd) {\n    var d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4) + div(153 * mod(gm + 9, 12) + 2, 5) + gd - 34840408;\n    return d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;\n  }\n  function d2g(jdn) {\n    var j = 4 * jdn + 139361631;\n    j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;\n    var i = div(mod(j, 1461), 4) * 5 + 308;\n    var gd = div(mod(i, 153), 5) + 1, gm = mod(div(i, 153), 12) + 1;\n    return { gy: div(j, 1461) - 100100 + div(8 - gm, 6), gm: gm, gd: gd };\n  }\n  function j2d(jy, jm, jd) { var r = jalCal(jy); return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1; }\n  function d2j(jdn) {\n    var gy = d2g(jdn).gy, jy = gy - 621, r = jalCal(jy), k = jdn - g2d(gy, 3, r.march), jm, jd;\n    if (k >= 0) { if (k <= 185) { return { jy: jy, jm: 1 + div(k, 31), jd: mod(k, 31) + 1 }; } k -= 186; }\n    else { jy -= 1; k += 179; if (r.leap === 1) k += 1; }\n    jm = 7 + div(k, 30); jd = mod(k, 30) + 1;\n    return { jy: jy, jm: jm, jd: jd };\n  }\n  function toJalali(v) { var d = (v instanceof Date) ? v : new Date(Number(v)); if (isNaN(d.getTime())) return null; return d2j(g2d(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate())); }\n  function toGregorian(jy, jm, jd) { var g = d2g(j2d(jy, jm, jd)); return new Date(Date.UTC(g.gy, g.gm - 1, g.gd)); }\n  function monthLength(jy, jm) { if (jm <= 6) return 31; if (jm <= 11) return 30; return jalCal(jy).leap === 0 ? 30 : 29; }\n  var p2 = function (n) { return (n < 10 ? '0' : '') + n; };\n  function iso(v) { var j = toJalali(v); return j ? j.jy + '/' + p2(j.jm) + '/' + p2(j.jd) : ''; }\n  function longFa(v) { var j = toJalali(v); return j ? faNum(j.jd) + ' ' + MONTHS[j.jm - 1] + ' ' + faNum(j.jy) : ''; }\n  function normalizeDigits(s) {\n    return String(s == null ? '' : s)\n      .replace(/[۰-۹]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); })\n      .replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); });\n  }\n  function parseIso(s) {\n    if (!s) return null;\n    s = normalizeDigits(s).trim();\n    var m = /^(\\d{4})[\\/\\-.](\\d{1,2})[\\/\\-.](\\d{1,2})$/.exec(s);\n    if (!m) return null;\n    var jy = +m[1], jm = +m[2], jd = +m[3];\n    if (jm < 1 || jm > 12 || jd < 1 || jd > monthLength(jy, jm)) return null;\n    return toGregorian(jy, jm, jd);\n  }\n  function dateTimeFa(v) {\n    var d = (v instanceof Date) ? v : new Date(Number(v));\n    if (isNaN(d.getTime())) return '';\n    try { return longFa(d) + ' · ' + faNum(p2(d.getHours()) + ':' + p2(d.getMinutes())); }\n    catch (_) { return longFa(d); }\n  }\n  return { MONTHS: MONTHS, toJalali: toJalali, toGregorian: toGregorian, monthLength: monthLength, iso: iso, longFa: longFa, dateTimeFa: dateTimeFa, parseIso: parseIso, normalizeDigits: normalizeDigits, faNum: faNum, now: function () { return toJalali(new Date()); } };\n})();\n\nwindow.BkJalaliPicker = function (opts) {\n  var yearEl = document.getElementById(opts.year), monthEl = document.getElementById(opts.month), dayEl = document.getElementById(opts.day);\n  var clearEl = opts.clear ? document.getElementById(opts.clear) : null;\n  var previewEl = opts.preview ? document.getElementById(opts.preview) : null;\n  if (!yearEl || !monthEl || !dayEl) return null;\n  var value = '';\n  var dirty = false;\n  function ensureYear(jy) {\n    if (yearEl.querySelector('option[value=\"' + jy + '\"]')) return;\n    var optsList = Array.from(yearEl.options).map(function (x) { return +x.value; });\n    optsList.push(jy);\n    optsList.sort(function (a, b) { return a - b; });\n    yearEl.innerHTML = '';\n    optsList.forEach(function (y) {\n      var o = document.createElement('option'); o.value = y; o.textContent = faNum(y); yearEl.appendChild(o);\n    });\n  }\n  function fillYears() {\n    var now = BkCal.now(); yearEl.innerHTML = '';\n    for (var y = now.jy - 1; y <= now.jy + 8; y++) { var o = document.createElement('option'); o.value = y; o.textContent = faNum(y); yearEl.appendChild(o); }\n  }\n  function fillMonths() {\n    monthEl.innerHTML = '';\n    BkCal.MONTHS.forEach(function (name, i) { var o = document.createElement('option'); o.value = i + 1; o.textContent = name; monthEl.appendChild(o); });\n  }\n  function fillDays() {\n    var len = BkCal.monthLength(+yearEl.value, +monthEl.value), keep = +dayEl.value || 1;\n    dayEl.innerHTML = '';\n    for (var d = 1; d <= len; d++) { var o = document.createElement('option'); o.value = d; o.textContent = faNum(d); dayEl.appendChild(o); }\n    dayEl.value = Math.min(keep, len);\n  }\n  function sync() {\n    var y = +yearEl.value, m = +monthEl.value, d = +dayEl.value;\n    value = y + '/' + (m < 10 ? '0' : '') + m + '/' + (d < 10 ? '0' : '') + d;\n    if (previewEl) {\n      var dt = BkCal.parseIso(value);\n      if (!dt) { previewEl.textContent = ''; previewEl.className = 'azj-preview'; return; }\n      // Match backend bkParseExpiry: selected calendar day stays valid until end-of-day UTC.\n      var endMs = dt.getTime() + 86400000 - 1;\n      var diffMs = endMs - Date.now();\n      if (diffMs <= 0) {\n        previewEl.textContent = 'انقضا: ' + BkCal.longFa(dt) + ' — تاریخ گذشته است (فوراً منقضی می‌شود)';\n        previewEl.className = 'azj-preview is-warn';\n      } else if (diffMs < 86400000) {\n        var hrs = Math.max(1, Math.ceil(diffMs / 3600000));\n        previewEl.textContent = 'انقضا: ' + BkCal.longFa(dt) + ' — حدود ' + faNum(hrs) + ' ساعت مانده';\n        previewEl.className = 'azj-preview';\n      } else {\n        previewEl.textContent = 'انقضا: ' + BkCal.longFa(dt) + ' — ' + faNum(Math.ceil(diffMs / 86400000)) + ' روز مانده';\n        previewEl.className = 'azj-preview';\n      }\n    }\n  }\n  fillYears(); fillMonths(); fillDays();\n  function resetSelectorsToToday() {\n    var j = BkCal.now(); if (!j) return;\n    ensureYear(j.jy);\n    yearEl.value = j.jy; monthEl.value = j.jm; fillDays(); dayEl.value = j.jd;\n  }\n  function setValue(v, markDirty) {\n    dirty = !!markDirty;\n    if (!v) {\n      value = '';\n      resetSelectorsToToday();\n      if (previewEl) { previewEl.textContent = 'بدون تاریخ انقضا'; previewEl.className = 'azj-preview'; }\n      return;\n    }\n    var j = BkCal.toJalali(BkCal.parseIso(v) || new Date()); if (!j) return;\n    ensureYear(j.jy);\n    yearEl.value = j.jy; monthEl.value = j.jm; fillDays(); dayEl.value = j.jd; sync();\n  }\n  function setFromDays(n) {\n    var j = BkCal.toJalali(new Date(Date.now() + n * 86400000)); if (!j) return;\n    ensureYear(j.jy);\n    yearEl.value = j.jy; monthEl.value = j.jm; fillDays(); dayEl.value = j.jd;\n    dirty = true;\n    sync();\n  }\n  [yearEl, monthEl].forEach(function (el) { el.addEventListener('change', function () { dirty = true; fillDays(); sync(); }); });\n  dayEl.addEventListener('change', function () { dirty = true; sync(); });\n  if (clearEl) clearEl.addEventListener('click', function () { setValue('', true); });\n  document.querySelectorAll('.azj-quick button[data-addays]').forEach(function (b) {\n    b.addEventListener('click', function () { setFromDays(+b.getAttribute('data-addays')); });\n  });\n  resetSelectorsToToday();\n  if (previewEl) previewEl.textContent = 'بدون تاریخ انقضا';\n  return {\n    get: function () { return value; },\n    set: function (v) { setValue(v, false); },\n    setFromDays: setFromDays,\n    isDirty: function () { return dirty; },\n    clear: function () { setValue('', false); }\n  };\n};\n\n// --- Users Manager View ---\n(function () {\n  var $ = function (id) { return document.getElementById(id); };\n  if (!$('viewUsers')) return;\n  var API = API_ROOT + '/api/users';\n  var users = [], lastTotals = null, lastMetering = null, editingId = '', picker = null, selected = new Set();\n  var reqSeq = 0, busyIds = new Set();\n  var fmt = function (b) { return bkFmtBytes(b); };\n  var esc = escapeHtml;\n\n  async function api(path, body) {\n    return bkFetchJson(API + path, body ? { method: 'POST', body: body } : undefined);\n  }\n  function fmtRelative(ms) {\n    var t = Number(ms) || 0;\n    if (!t) return '—';\n    var diff = Math.max(0, Date.now() - t);\n    if (diff < 60000) return 'همین الان';\n    if (diff < 3600000) return faNum(Math.floor(diff / 60000)) + ' دقیقه پیش';\n    if (diff < 86400000) return faNum(Math.floor(diff / 3600000)) + ' ساعت پیش';\n    if (diff < 7 * 86400000) return faNum(Math.floor(diff / 86400000)) + ' روز پیش';\n    return BkCal.longFa(t);\n  }\n  function fmtExpiryLeft(u) {\n    if (!u.expiresAt) return 'بدون انقضا';\n    if (u.expired) return u.expiresAtJalaliLong + ' (منقضی)';\n    if (typeof u.hoursLeft === 'number' && u.hoursLeft > 0 && u.hoursLeft < 24) {\n      return u.expiresAtJalaliLong + ' (' + faNum(u.hoursLeft) + ' ساعت)';\n    }\n    return u.expiresAtJalaliLong + ' (' + faNum(u.daysLeft) + ' روز)';\n  }\n  function tagOf(u) {\n    if (!u.enabled) return '<span class=\"azu-tag off\">غیرفعال</span>';\n    if (u.expired) return '<span class=\"azu-tag bad\">منقضی</span>';\n    if (u.overQuota) return '<span class=\"azu-tag bad\">اتمام حجم</span>';\n    if (typeof u.daysLeft === 'number' && u.daysLeft <= 7) return '<span class=\"azu-tag warn\">نزدیک انقضا</span>';\n    if (u.quotaBytes > 0 && u.percent >= 80) return '<span class=\"azu-tag warn\">نزدیک سقف</span>';\n    return '<span class=\"azu-tag ok\">فعال</span>';\n  }\n  var NEEDS_ATTENTION = { expired: 'اشتراک منقضی شده است', overQuota: 'حجم اشتراک تمام شده است', disabled: 'دسترسی غیرفعال است', soon: 'زمان اشتراک رو به پایان است', lowQuota: 'بیش از ۸۰٪ حجم مصرف شده است' };\n  function alertList() {\n    return users.filter(function (u) { return !!NEEDS_ATTENTION[u.status]; }).map(function (u) {\n      var act = (u.status === 'expired' || u.status === 'soon') ? 'days' : ((u.status === 'overQuota' || u.status === 'lowQuota') ? 'quota' : 'disabled');\n      var tone = (u.status === 'soon' || u.status === 'lowQuota') ? 'warn' : (u.status === 'disabled' ? 'idle' : 'bad');\n      var reason = u.status === 'soon'\n        ? ((u.hoursLeft > 0 && u.hoursLeft < 24) ? ('تنها ' + faNum(u.hoursLeft) + ' ساعت باقی مانده است') : (faNum(u.daysLeft) + ' روز تا انقضا باقی مانده است'))\n        : (u.status === 'lowQuota' ? (faNum(Math.round(u.percent || 0)) + '٪ از حجم مصرف شده است') : NEEDS_ATTENTION[u.status]);\n      return { id: u.id, name: u.name || u.id, reason: reason, act: act, tone: tone };\n    });\n  }\n  function isSoon(u) { return u.enabled && !u.expired && !u.overQuota && typeof u.daysLeft === 'number' && u.daysLeft <= 7; }\n  function isLow(u) { return u.enabled && !u.expired && !u.overQuota && u.quotaBytes > 0 && u.percent >= 80; }\n  function renderMeterPill(m) {\n    var pill = $('azuMeterPill'); if (!pill) return;\n    if (!m) { pill.hidden = true; return; }\n    var active = [];\n    if (m.singboxClash) active.push('sing-box');\n    if (m.xrayStats) active.push('Xray');\n    pill.hidden = false;\n    if (active.length) {\n      pill.className = 'azu-meter-pill is-ok';\n      pill.textContent = 'شمارش دقیق: ' + active.join(' + ');\n      pill.title = 'حجم مصرفی مستقیماً از موتورهای فعال (شامل Reality، gRPC، WS و XHTTP) خوانده می‌شود';\n    } else {\n      pill.className = 'azu-meter-pill is-warn';\n      pill.textContent = 'شمارش لایه سوکت';\n      pill.title = 'API شمارش موتور در دسترس نیست؛ شمارش در لایه پروکسی انجام می‌شود';\n    }\n  }\n  function renderStats(t) {\n    var el = $('azuStats'); if (!el || !t) return;\n    var pctAll = t.quota > 0 ? Math.min(100, (t.used / t.quota) * 100) : 0;\n    var blocked = (t.expired || 0) + (t.overQuota || 0) + (t.disabled || 0);\n    el.innerHTML =\n      '<div class=\"azu-stat\"><div class=\"k\">کل کاربران</div><div class=\"v\">' + faNum(t.users || 0) + '</div><div class=\"s\">' + (blocked ? faNum(blocked) + ' قطع‌شده' : 'همه در دسترس') + '</div></div>' +\n      '<div class=\"azu-stat\"><div class=\"k\">فعال / آنلاین</div><div class=\"v\">' + faNum(t.active || 0) + '<small> / ' + faNum(t.online || 0) + '</small></div><div class=\"s\">' + (t.liveConns > 0 ? faNum(t.liveConns) + ' اتصال زنده' : 'بدون اتصال فعال') + '</div></div>' +\n      '<div class=\"azu-stat\"><div class=\"k\">مصرف کل</div><div class=\"v\">' + fmt(t.used || 0) + '</div><div class=\"s\">↑ ' + fmt(t.up || 0) + ' · ↓ ' + fmt(t.down || 0) + '</div></div>' +\n      '<div class=\"azu-stat\"><div class=\"k\">مجموع سهمیه</div><div class=\"v\">' + (t.quota > 0 ? fmt(t.quota) : 'نامحدود') + '</div>' + (t.quota > 0 ? '<div class=\"azu-stat-bar\"><i style=\"width:' + pctAll.toFixed(1) + '%\"></i></div>' : '<div class=\"s\">بدون سقف کلی</div>') + '</div>';\n    azSetText('azuCount', faNum(t.users || 0) + ' کاربر · ' + faNum(t.online || 0) + ' آنلاین');\n    if (window.__bkShell) window.__bkShell.setUsers({ total: t.users || 0, active: t.active || 0 });\n  }\n  function renderInsight(t) {\n    var box = $('azUserInsight'); if (!box || !t) return;\n    var curF = $('azuFilter') ? $('azuFilter').value : 'all';\n    var blocked = (t.expired || 0) + (t.overQuota || 0) + (t.disabled || 0);\n    var pills = [\n      { k: 'all', l: 'همه', n: t.users || 0 },\n      { k: 'active', l: 'فعال', n: t.active || 0 },\n      { k: 'online', l: 'آنلاین', n: t.online || 0 },\n      { k: 'soon', l: 'نزدیک انقضا', n: t.soon || 0 },\n      { k: 'low', l: 'بالای ۸۰٪', n: t.lowQuota || 0 },\n      { k: 'over', l: 'اتمام حجم', n: t.overQuota || 0 },\n      { k: 'expired', l: 'منقضی', n: t.expired || 0 },\n      { k: 'inactive', l: 'قطع‌شده', n: blocked }\n    ];\n    box.innerHTML =\n      '<div class=\"az-user-insight__copy\">' +\n        '<strong>مرکز کنترل سهمیه و انقضا</strong>' +\n        '<span>' + (blocked ? faNum(blocked) + ' اشتراک قطع شده نیازمند بررسی یا تمدید است.' : 'همه‌ی اشتراک‌ها در وضعیت قابل استفاده هستند.') + '</span>' +\n      '</div>' +\n      '<div class=\"az-user-insight__metrics\">' +\n        '<div class=\"az-user-insight__metric\" data-tone=\"ok\"><b>' + faNum(t.active || 0) + '</b><small>فعال</small></div>' +\n        '<div class=\"az-user-insight__metric\" data-tone=\"bad\"><b>' + faNum(blocked) + '</b><small>قطع‌شده</small></div>' +\n        '<div class=\"az-user-insight__metric\" data-tone=\"warn\"><b>' + faNum(t.soon || 0) + '</b><small>انقضای نزدیک</small></div>' +\n        '<div class=\"az-user-insight__metric\" data-tone=\"warn\"><b>' + faNum(t.lowQuota || 0) + '</b><small>بالای ۸۰٪</small></div>' +\n      '</div>' +\n      '<div class=\"az-user-insight__actions\">' +\n        pills.map(function (p) {\n          return '<button type=\"button\" data-user-filter=\"' + p.k + '\"' + (curF === p.k ? ' class=\"is-on\"' : '') + '>' + p.l + (p.n > 0 ? ' <em>' + faNum(p.n) + '</em>' : '') + '</button>';\n        }).join('') +\n      '</div>';\n    var sel = $('azuFilter');\n    if (sel) {\n      var optMap = { all: 'همه', active: 'فعال', online: 'آنلاین', soon: 'نزدیک انقضا', low: 'مصرف بالای ۸۰٪', over: 'اتمام حجم', expired: 'منقضی', inactive: 'قطع‌شده / غیرفعال' };\n      pills.forEach(function (p) {\n        var o = sel.querySelector('option[value=\"' + p.k + '\"]');\n        if (o) o.textContent = optMap[p.k] + (p.n > 0 ? ' (' + faNum(p.n) + ')' : '');\n      });\n    }\n  }\n  function visible() {\n    var q = BkCal.normalizeDigits(($('azuSearch') ? $('azuSearch').value : '').trim().toLowerCase());\n    var f = $('azuFilter') ? $('azuFilter').value : 'all';\n    var s = $('azuSort') ? $('azuSort').value : 'created';\n    var list = users.filter(function (u) {\n      if (q) {\n        var hay = (String(u.name || '') + ' ' + String(u.note || '') + ' ' + String(u.subName || '') + ' ' + String(u.nodePrefix || '') + ' ' + String(u.uuid || '') + ' ' + String(u.uid || '') + ' ' + String(u.token || '') + ' ' + String(u.id || '')).toLowerCase();\n        if (hay.indexOf(q) < 0) return false;\n      }\n      if (f === 'active' && !u.active) return false;\n      if (f === 'online' && !u.online) return false;\n      if (f === 'inactive' && u.active) return false;\n      if (f === 'expired' && !u.expired) return false;\n      if (f === 'over' && !u.overQuota) return false;\n      if (f === 'soon' && !isSoon(u)) return false;\n      if (f === 'low' && !isLow(u)) return false;\n      return true;\n    });\n    list.sort(function (a, b) {\n      if (s === 'name') return String(a.name).localeCompare(String(b.name), 'fa');\n      if (s === 'usage') return (b.usedBytes || 0) - (a.usedBytes || 0);\n      if (s === 'percent') return (b.percent || 0) - (a.percent || 0);\n      if (s === 'expiry') return (a.expiresAt || 9e15) - (b.expiresAt || 9e15);\n      if (s === 'online') return (b.lastOnline || 0) - (a.lastOnline || 0);\n      return (b.createdAt || 0) - (a.createdAt || 0);\n    });\n    return list;\n  }\n  function syncBulkBar(visList) {\n    var bar = $('azuBulk'), count = $('azuSelectedCount'), allCb = $('azuSelectAll');\n    selected.forEach(function (id) { if (!users.some(function (u) { return u.id === id && !u.isOwner; })) selected.delete(id); });\n    if (count) count.textContent = faNum(selected.size);\n    if (bar) bar.hidden = selected.size === 0;\n    if (allCb) {\n      var selectable = (visList || visible()).filter(function (u) { return !u.isOwner; });\n      allCb.disabled = !selectable.length;\n      allCb.checked = selectable.length > 0 && selectable.every(function (u) { return selected.has(u.id); });\n      allCb.indeterminate = !allCb.checked && selectable.some(function (u) { return selected.has(u.id); });\n    }\n  }\n  function render() {\n    var listEl = $('azuList'), empty = $('azuEmpty'); if (!listEl) return;\n    if (lastTotals) renderInsight(lastTotals);\n    var list = visible();\n    if (!list.length) {\n      listEl.innerHTML = '';\n      if (empty) { empty.hidden = false; empty.textContent = users.length ? 'کاربری با این فیلتر پیدا نشد.' : 'هنوز کاربری ساخته نشده — با دکمه‌ی «کاربر جدید» شروع کن.'; }\n      syncBulkBar(list);\n      return;\n    }\n    if (empty) empty.hidden = true;\n    listEl.innerHTML = list.map(function (u) {\n      var uidAttr = esc(u.id);\n      var barClass = u.percent >= 100 ? 'over' : (u.percent >= 80 ? 'warn' : '');\n      var fmtShort = function (b) { return fmt(b).replace('گیگابایت', 'گیگ').replace('مگابایت', 'مگ').replace('ترابایت', 'ترا'); };\n      var quotaText = u.quotaBytes > 0 ? (fmtShort(u.usedBytes) + ' / ' + fmtShort(u.quotaBytes)) : (fmtShort(u.usedBytes) + ' / نامحدود');\n      var remText = u.quotaBytes > 0 ? fmt(u.remainingBytes) : 'نامحدود';\n      var expiry = fmtExpiryLeft(u);\n      var last = fmtRelative(u.lastOnline);\n      var lastTip = u.lastOnline ? BkCal.dateTimeFa(u.lastOnline) : 'هنوز متصل نشده';\n      var health = u.active\n        ? (u.quotaBytes > 0 ? 'باقی‌مانده: ' + fmt(u.remainingBytes) + ' (' + faNum(Math.round(u.percent || 0)) + '٪ مصرف)' : 'حجم نامحدود')\n        : (u.status === 'expired' ? 'قطع خودکار: زمان اشتراک تمام شده' : (u.status === 'overQuota' ? 'قطع خودکار: سقف ترافیک تمام شده' : 'دسترسی غیرفعال است'));\n      var healthClass = u.active ? (((u.quotaBytes > 0 && u.percent >= 80) || (typeof u.daysLeft === 'number' && u.daysLeft <= 7)) ? ' warn' : '') : ' bad';\n      var busyDis = busyIds.has(u.id) ? ' disabled' : '';\n      return '<div class=\"azu-card' + (u.enabled ? '' : ' is-off') + (u.active ? '' : ' is-blocked') + (selected.has(u.id) ? ' is-selected' : '') + '\" data-state=\"' + esc(u.status || '') + '\">' +\n        '<div class=\"azu-head\">' +\n          '<div class=\"azu-name\">' +\n            '<label class=\"azu-select\" title=\"' + (u.isOwner ? 'مالک اصلی قابل انتخاب گروهی نیست' : 'انتخاب کاربر') + '\"><input type=\"checkbox\" data-user-select data-id=\"' + uidAttr + '\"' + (u.isOwner ? ' disabled' : '') + (selected.has(u.id) ? ' checked' : '') + '><span></span></label>' +\n            '<span class=\"azu-avatar' + (u.online ? ' is-online' : '') + '\">' + esc((u.name || 'ک').trim().charAt(0)) + '</span>' +\n            '<div class=\"azu-identity\">' +\n              '<span class=\"nm\">' + esc(u.name) + (u.isOwner ? ' <em>(مالک)</em>' : '') + '</span>' +\n              '<div class=\"azu-badges\">' + tagOf(u) + (u.live > 0 ? '<span class=\"azu-live\">' + faNum(u.live) + ' زنده</span>' : (u.online ? '<span class=\"azu-live is-recent\">آنلاین</span>' : '')) + '</div>' +\n            '</div>' +\n          '</div>' +\n          '<div class=\"azu-head-actions\">' +\n            '<button type=\"button\" class=\"azu-quick-copy\" data-act=\"copy\" data-v=\"' + esc(u.subUrl) + '\" title=\"کپی لینک اشتراک\">کپی لینک</button>' +\n            '<div class=\"azu-menu-wrap\">' +\n              '<button type=\"button\" class=\"azu-menu-btn\" data-menu-toggle aria-label=\"عملیات کاربر\" aria-expanded=\"false\">⋯</button>' +\n              '<div class=\"azu-menu\" role=\"menu\" hidden>' +\n                '<button type=\"button\" role=\"menuitem\" data-act=\"copypage\" data-v=\"' + esc(u.pageUrl) + '\">کپی لینک صفحه</button>' +\n                '<button type=\"button\" role=\"menuitem\" data-act=\"copyuuid\" data-v=\"' + esc(u.uuid) + '\">کپی UUID</button>' +\n                '<button type=\"button\" role=\"menuitem\" data-act=\"qr\" data-v=\"' + esc(u.subUrl) + '\" data-t=\"' + esc(u.name) + '\">نمایش کد QR</button>' +\n                '<a role=\"menuitem\" href=\"' + esc(u.pageUrl) + '\" target=\"_blank\" rel=\"noopener\">باز کردن صفحه اشتراک</a>' +\n                '<hr class=\"azu-menu-sep\">' +\n                '<button type=\"button\" role=\"menuitem\" data-act=\"edit\" data-id=\"' + uidAttr + '\"' + busyDis + '>ویرایش اطلاعات</button>' +\n                '<button type=\"button\" role=\"menuitem\" data-act=\"addq\" data-id=\"' + uidAttr + '\" data-gb=\"10\"' + busyDis + '>افزودن ۱۰ گیگابایت</button>' +\n                '<button type=\"button\" role=\"menuitem\" data-act=\"addq\" data-id=\"' + uidAttr + '\" data-gb=\"50\"' + busyDis + '>افزودن ۵۰ گیگابایت</button>' +\n                '<button type=\"button\" role=\"menuitem\" data-act=\"addd\" data-id=\"' + uidAttr + '\" data-days=\"30\"' + busyDis + '>تمدید ۳۰ روز</button>' +\n                '<hr class=\"azu-menu-sep\">' +\n                '<button type=\"button\" role=\"menuitem\" data-act=\"toggle\" data-id=\"' + uidAttr + '\" data-on=\"' + (u.enabled ? '1' : '0') + '\"' + ((u.isOwner || busyIds.has(u.id)) ? ' disabled' : '') + '>' + (u.enabled ? 'غیرفعال کردن' : 'فعال کردن') + '</button>' +\n                '<button type=\"button\" role=\"menuitem\" data-act=\"kick\" data-id=\"' + uidAttr + '\"' + busyDis + '>قطع اتصال‌های زنده</button>' +\n                '<button type=\"button\" role=\"menuitem\" data-act=\"reset\" data-id=\"' + uidAttr + '\"' + busyDis + '>ریست مصرف</button>' +\n                (u.isOwner ? '' : '<button type=\"button\" role=\"menuitem\" data-act=\"rotate\" data-id=\"' + uidAttr + '\"' + busyDis + '>چرخاندن رمز و لینک</button>') +\n                (u.isOwner ? '' : '<button type=\"button\" role=\"menuitem\" data-act=\"del\" data-id=\"' + uidAttr + '\" data-nm=\"' + esc(u.name) + '\" class=\"danger\"' + busyDis + '>حذف کاربر</button>') +\n              '</div>' +\n            '</div>' +\n          '</div>' +\n        '</div>' +\n        '<div class=\"azu-bar-row\"><div class=\"azu-bar ' + barClass + '\"><i style=\"width:' + (u.quotaBytes > 0 ? Math.min(100, u.percent || 0).toFixed(2) : (u.usedBytes > 0 ? 100 : 0)) + '%\"></i></div><span class=\"azu-pct\">' + (u.quotaBytes > 0 ? faNum(Math.round(u.percent || 0)) + '٪' : '∞') + '</span></div>' +\n        '<div class=\"azu-meta azu-meta-4\">' +\n          '<div><div class=\"k\">مصرف</div><div class=\"v\" title=\"آپلود: ' + esc(fmt(u.usedUp)) + ' · دانلود: ' + esc(fmt(u.usedDown)) + '\">' + quotaText + '</div><div class=\"sub\">↑ ' + fmt(u.usedUp || 0) + ' · ↓ ' + fmt(u.usedDown || 0) + '</div></div>' +\n          '<div><div class=\"k\">باقی‌مانده</div><div class=\"v\">' + remText + '</div></div>' +\n          '<div><div class=\"k\">انقضا</div><div class=\"v\" title=\"' + esc(u.expiresAtJalaliLong || 'بدون انقضا') + '\">' + esc(expiry) + '</div></div>' +\n          '<div><div class=\"k\">آخرین اتصال</div><div class=\"v\" title=\"' + esc(lastTip) + '\">' + esc(last) + '</div></div>' +\n        '</div>' +\n        (u.note ? '<div class=\"azu-note\">' + esc(u.note) + '</div>' : '') +\n        (u.subName ? '<div class=\"azu-subname-badge\">نام ساب: <b>' + esc(u.subName) + '</b></div>' : '') +\n      '</div>';\n    }).join('');\n    syncBulkBar(list);\n  }\n  async function load() {\n    var seq = ++reqSeq;\n    try {\n      var d = await api('');\n      if (seq !== reqSeq) return;\n      if (d && d.ok) {\n        users = d.users || [];\n        lastTotals = d.totals || null;\n        lastMetering = d.metering || null;\n        selected.forEach(function (id) {\n          var found = users.find(function (u) { return u.id === id; });\n          if (!found || found.isOwner) selected.delete(id);\n        });\n        renderMeterPill(lastMetering);\n        renderStats(lastTotals);\n        render();\n        if (window.__bkShell) window.__bkShell.setAlerts(alertList());\n      }\n    } catch (_) {}\n  }\n  function setFormError(msg) {\n    var el = $('azuFormError'); if (!el) return;\n    if (!msg) { el.hidden = true; el.textContent = ''; return; }\n    el.hidden = false; el.textContent = msg;\n  }\n  function openForm(show) {\n    var f = $('azuForm'), bd = $('azuSheetBackdrop'); if (!f) return;\n    f.hidden = !show;\n    if (bd) bd.hidden = !show;\n    document.body.classList.toggle('az-sheet-open', !!show);\n    if (!show) setFormError('');\n  }\n  function closeMenus() {\n    document.querySelectorAll('#azuList .azu-menu').forEach(function (m) { m.hidden = true; });\n    document.querySelectorAll('#azuList [data-menu-toggle]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });\n  }\n  function resetForm() {\n    editingId = ''; $('azuName').value = ''; $('azuQuota').value = ''; $('azuNote').value = '';\n    if ($('azuSubName')) $('azuSubName').value = '';\n    if ($('azuPrefix')) $('azuPrefix').value = '';\n    if ($('azuEnabled')) { $('azuEnabled').checked = true; $('azuEnabled').disabled = false; }\n    if (picker) picker.clear();\n    setFormError('');\n    azSetText('azuSheetTitle', 'کاربر جدید');\n    azSetText('azuSheetSub', 'حجم و تاریخ انقضا را تنظیم کنید تا لینک اختصاصی ساخته شود.');\n    $('azuCreateBtn').textContent = 'ساخت کاربر';\n  }\n  function parseQuotaInput(raw) {\n    var s = BkCal.normalizeDigits(raw == null ? '' : String(raw)).trim();\n    if (!s) return 0;\n    if (!/^\\d+(\\.\\d+)?$/.test(s)) return null;\n    var n = Number(s);\n    return isFinite(n) && n >= 0 ? n : null;\n  }\n  async function submitForm() {\n    setFormError('');\n    var name = $('azuName').value.trim();\n    if (!name) { setFormError('نام کاربر را وارد کن'); $('azuName').focus(); return; }\n    var quotaGb = parseQuotaInput($('azuQuota').value);\n    if (quotaGb === null) { setFormError('مقدار حجم نامعتبر است (مثلاً 50 یا 12.5)'); $('azuQuota').focus(); return; }\n    var payload = {\n      name: name,\n      quotaGb: quotaGb,\n      note: $('azuNote').value.trim(),\n      subName: $('azuSubName') ? $('azuSubName').value.trim() : '',\n      nodePrefix: $('azuPrefix') ? $('azuPrefix').value : ''\n    };\n    if ($('azuEnabled') && !$('azuEnabled').disabled) payload.enabled = !!$('azuEnabled').checked;\n    // Preserve exact existing timestamp when editing unless the admin explicitly touched the picker.\n    if (!editingId || (picker && picker.isDirty())) payload.expiry = picker ? picker.get() : '';\n    var btn = $('azuCreateBtn'); btn.disabled = true;\n    try {\n      if (editingId) await api('/update', Object.assign({ id: editingId }, payload));\n      else await api('/create', payload);\n      showToast(editingId ? 'کاربر ویرایش شد' : 'کاربر ساخته شد', 'ok');\n      resetForm(); openForm(false); await load();\n    } catch (err) {\n      setFormError(err.message || 'ذخیره نشد');\n      showToast(err.message || 'ذخیره نشد', 'bad');\n    } finally {\n      btn.disabled = false;\n    }\n  }\n  picker = window.BkJalaliPicker({ year: 'azjYear', month: 'azjMonth', day: 'azjDay', clear: 'azjClear', preview: 'azjPreview' });\n  $('azuNewBtn')?.addEventListener('click', function () { resetForm(); openForm(true); $('azuName').focus(); });\n  $('azuCancelBtn')?.addEventListener('click', function () { resetForm(); openForm(false); });\n  $('azuSheetCloseBtn')?.addEventListener('click', function () { resetForm(); openForm(false); });\n  $('azuSheetBackdrop')?.addEventListener('click', function () { resetForm(); openForm(false); });\n  document.addEventListener('click', function (e) {\n    if (!e.target.closest || !e.target.closest('.azu-menu-wrap')) closeMenus();\n  });\n  document.addEventListener('keydown', function (e) {\n    if (e.key === 'Escape') { closeMenus(); if ($('azuForm') && !$('azuForm').hidden) { resetForm(); openForm(false); } }\n  });\n  $('homeAttentionBody')?.addEventListener('click', async function (e) {\n    var btn = e.target.closest('button[data-attn-id]'); if (!btn) return;\n    var id = btn.getAttribute('data-attn-id');\n    var act = btn.getAttribute('data-attn-act');\n    if (act === 'days') {\n      btn.disabled = true;\n      try { await api('/update', { id: id, extendDays: 30 }); showToast('اشتراک ۳۰ روز تمدید شد.', 'ok'); await load(); }\n      catch (err) { showToast(err.message || 'مشکلی پیش آمد. دوباره تلاش کنید.', 'bad'); btn.disabled = false; }\n    } else if (act === 'quota') {\n      btn.disabled = true;\n      try { await api('/update', { id: id, addQuotaGb: 10 }); showToast('۱۰ گیگابایت به حجم کاربر اضافه شد.', 'ok'); await load(); }\n      catch (err) { showToast(err.message || 'مشکلی پیش آمد. دوباره تلاش کنید.', 'bad'); btn.disabled = false; }\n    } else {\n      location.hash = '#/users';\n      var found = users.find(function (x) { return x.id === id; });\n      if (found && $('azuSearch')) { $('azuSearch').value = found.name || ''; render(); }\n    }\n  });\n  $('azuCreateBtn')?.addEventListener('click', submitForm);\n  $('azuForm')?.addEventListener('keydown', function (e) {\n    if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); submitForm(); }\n    else if (e.key === 'Escape') { resetForm(); openForm(false); }\n  });\n  $('azuForm')?.addEventListener('click', function (e) {\n    var qb = e.target.closest('button[data-setquota]');\n    if (!qb) return;\n    var val = qb.getAttribute('data-setquota');\n    $('azuQuota').value = val === '0' ? '' : val;\n    setFormError('');\n  });\n  $('azUserInsight')?.addEventListener('click', function (e) {\n    var btn = e.target.closest('button[data-user-filter]');\n    if (!btn) return;\n    var sel = $('azuFilter'); if (!sel) return;\n    sel.value = btn.getAttribute('data-user-filter') || 'all';\n    render();\n  });\n  $('azuSelectAll')?.addEventListener('change', function (e) {\n    var on = !!e.target.checked;\n    visible().forEach(function (u) {\n      if (u.isOwner) return;\n      if (on) selected.add(u.id); else selected.delete(u.id);\n    });\n    render();\n  });\n  $('azuBulk')?.addEventListener('click', async function (e) {\n    var b = e.target.closest('button[data-bulk]'); if (!b) return;\n    var action = b.getAttribute('data-bulk');\n    if (action === 'clear') { selected.clear(); render(); return; }\n    var ids = Array.from(selected);\n    if (!ids.length) return;\n    var apiAction = action, value = 0;\n    if (action === 'addQuota10') { apiAction = 'addQuota'; value = 10; }\n    if (action === 'extendDays30') { apiAction = 'extendDays'; value = 30; }\n    if (action === 'reset' && !window.confirm('مصرف ' + faNum(ids.length) + ' کاربر انتخاب‌شده صفر شود؟')) return;\n    if (action === 'disable' && !window.confirm('دسترسی ' + faNum(ids.length) + ' کاربر انتخاب‌شده غیرفعال شود؟')) return;\n    if (action === 'delete' && !window.confirm(faNum(ids.length) + ' کاربر انتخاب‌شده برای همیشه حذف شوند؟')) return;\n    var btns = $('azuBulk').querySelectorAll('button[data-bulk]');\n    btns.forEach(function (x) { x.disabled = true; });\n    try {\n      var res = await api('/bulk', value ? { action: apiAction, ids: ids, value: value } : { action: apiAction, ids: ids });\n      selected.clear();\n      showToast('عملیات روی ' + faNum((res && res.affected) || ids.length) + ' کاربر انجام شد', 'ok');\n    } catch (err) {\n      showToast(err.message || 'عملیات گروهی ناموفق بود', 'bad');\n    } finally {\n      await load();\n      btns.forEach(function (x) { x.disabled = false; });\n    }\n  });\n  $('azuImportBtn')?.addEventListener('click', function () { $('azuImportFile')?.click(); });\n  $('azuImportFile')?.addEventListener('change', async function (e) {\n    var file = e.target.files && e.target.files[0];\n    e.target.value = '';\n    if (!file) return;\n    try {\n      var text = await file.text();\n      var parsed = JSON.parse(text);\n      var list = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.users) ? parsed.users : null);\n      if (!list) { showToast('ساختار فایل JSON نامعتبر است', 'bad'); return; }\n      var merge = window.confirm('تعداد ' + faNum(list.length) + ' کاربر پیدا شد.\\nOK = به‌روزرسانی موارد تکراری (merge)\\nCancel = رد کردن موارد تکراری (skip)');\n      var res = await api('/import', { users: list, mode: merge ? 'merge' : 'skip' });\n      showToast('واردسازی انجام شد: ' + faNum(res.added || 0) + ' جدید، ' + faNum(res.updated || 0) + ' به‌روز، ' + faNum(res.skipped || 0) + ' ردشده', 'ok');\n      await load();\n    } catch (err) {\n      showToast('خطا در واردسازی: ' + (err.message || 'فایل نامعتبر'), 'bad');\n    }\n  });\n  ['azuSearch', 'azuFilter', 'azuSort'].forEach(function (id) {\n    if (!$(id)) return;\n    $(id).addEventListener('input', render);\n    $(id).addEventListener('change', render);\n  });\n  if ($('azuExportJson')) $('azuExportJson').href = API + '/export?format=json';\n  if ($('azuExportCsv')) $('azuExportCsv').href = API + '/export?format=csv';\n  $('azuList')?.addEventListener('click', async function (e) {\n    var tog = e.target.closest('[data-menu-toggle]');\n    if (tog) {\n      e.stopPropagation();\n      var menu = tog.parentElement && tog.parentElement.querySelector('.azu-menu');\n      var wasOpen = menu && !menu.hidden;\n      closeMenus();\n      if (menu && !wasOpen) {\n        menu.classList.remove('open-up');\n        menu.hidden = false;\n        tog.setAttribute('aria-expanded', 'true');\n        var mr = menu.getBoundingClientRect();\n        if (mr.bottom > window.innerHeight - 16) menu.classList.add('open-up');\n      }\n      return;\n    }\n    var b = e.target.closest('[data-act]'); if (!b || b.disabled) return;\n    closeMenus();\n    var act = b.getAttribute('data-act');\n    if (act === 'copy') { copyTextToClipboard(b.getAttribute('data-v'), 'لینک کپی شد. حالا برنامه را باز کنید و آن را اضافه کنید.'); bkFlashCopied(b); return; }\n    if (act === 'copypage') { copyTextToClipboard(b.getAttribute('data-v'), 'لینک صفحه کاربر کپی شد.'); bkFlashCopied(b); return; }\n    if (act === 'copyuuid') { copyTextToClipboard(b.getAttribute('data-v'), 'شناسه UUID کپی شد.'); bkFlashCopied(b); return; }\n    if (act === 'qr') { openQr(b.getAttribute('data-v'), b.getAttribute('data-t') || 'اشتراک'); return; }\n    var id = b.getAttribute('data-id');\n    var targetUser = users.find(function (x) { return x.id === id; });\n    if (act === 'edit') {\n      if (!targetUser) return;\n      editingId = id;\n      $('azuName').value = targetUser.name || '';\n      $('azuQuota').value = targetUser.quotaBytes > 0 ? String(+(targetUser.quotaBytes / 1073741824).toFixed(3)) : '';\n      $('azuNote').value = targetUser.note || '';\n      if ($('azuSubName')) $('azuSubName').value = targetUser.subName || '';\n      if ($('azuPrefix')) $('azuPrefix').value = targetUser.nodePrefix || '';\n      if ($('azuEnabled')) { $('azuEnabled').checked = !!targetUser.enabled; $('azuEnabled').disabled = !!targetUser.isOwner; }\n      if (picker) { if (targetUser.expiresAt) picker.set(BkCal.iso(targetUser.expiresAt)); else picker.clear(); }\n      setFormError('');\n      azSetText('azuSheetTitle', 'ویرایش ' + (targetUser.name || 'کاربر'));\n      azSetText('azuSheetSub', 'تغییرات بلافاصله روی اشتراک و موتورها اعمال می‌شوند.');\n      $('azuCreateBtn').textContent = 'ذخیره تغییرات';\n      openForm(true); $('azuName').focus(); return;\n    }\n    if (busyIds.has(id)) return;\n    var msg = 'انجام شد';\n    if (act === 'addq') {\n      var gb = parseFloat(b.getAttribute('data-gb'));\n      if (targetUser && targetUser.quotaBytes === 0) {\n        if (!window.confirm('حجم این کاربر نامحدود است. با افزودن ' + faNum(gb) + ' گیگابایت، سقف مصرف او به ' + faNum(gb) + ' گیگابایت محدود می‌شود. ادامه؟')) return;\n        msg = 'سقف کاربر به ' + faNum(gb) + ' گیگابایت تغییر کرد';\n      } else {\n        msg = faNum(gb) + ' گیگابایت اضافه شد';\n      }\n    } else if (act === 'addd') {\n      msg = faNum(b.getAttribute('data-days')) + ' روز تمدید شد';\n    } else if (act === 'kick') {\n      msg = 'اتصال‌ها قطع شد';\n    } else if (act === 'reset') {\n      if (!window.confirm('شمارنده‌ی مصرف این کاربر صفر شود؟')) return;\n      msg = 'مصرف ریست شد';\n    } else if (act === 'rotate') {\n      if (!window.confirm('رمز جدید ساخته شود؟ لینک‌های فعلی کاربر فوراً از کار می‌افتند.')) return;\n      msg = 'رمز جدید ساخته شد';\n    } else if (act === 'del') {\n      if (!window.confirm('کاربر «' + b.getAttribute('data-nm') + '» حذف شود؟')) return;\n      msg = 'کاربر حذف شد';\n    }\n    busyIds.add(id);\n    b.disabled = true;\n    try {\n      if (act === 'toggle') await api('/update', { id: id, enabled: b.getAttribute('data-on') !== '1' });\n      else if (act === 'addq') await api('/update', { id: id, addQuotaGb: parseFloat(b.getAttribute('data-gb')) });\n      else if (act === 'addd') await api('/update', { id: id, extendDays: parseFloat(b.getAttribute('data-days')) });\n      else if (act === 'kick') await api('/kick', { id: id });\n      else if (act === 'reset') await api('/reset', { id: id });\n      else if (act === 'rotate') await api('/rotate', { id: id });\n      else if (act === 'del') await api('/delete', { id: id });\n      showToast(msg, 'ok');\n    } catch (err) {\n      showToast(err.message || 'عملیات ناموفق بود', 'bad');\n    } finally {\n      busyIds.delete(id);\n      await load();\n    }\n  });\n  $('azuList')?.addEventListener('change', function (e) {\n    var input = e.target.closest('input[data-user-select]'); if (!input || input.disabled) return;\n    var id = input.getAttribute('data-id');\n    if (input.checked) selected.add(id); else selected.delete(id);\n    var card = input.closest('.azu-card');\n    if (card) card.classList.toggle('is-selected', input.checked);\n    syncBulkBar();\n  });\n  window.addEventListener('hashchange', function () { if (/(^#\\/?users?)(\\?|$)/i.test(window.location.hash)) load(); });\n  document.addEventListener('visibilitychange', function () { if ($('viewUsers').classList.contains('active') && document.visibilityState === 'visible') load(); });\n  (function schedule() {\n    setTimeout(async function () {\n      if ($('viewUsers').classList.contains('active') && document.visibilityState === 'visible') await load();\n      schedule();\n    }, 15000);\n  })();\n  load();\n})();\n\n// --- Protocols & Power Tuning View ---\n(function () {\n  var $ = function (id) { return document.getElementById(id); };\n  if (!$('viewProtocols')) return;\n\n  var PROTO_META = [\n    { key: 'reality',          label: 'VLESS Reality Vision',  desc: 'قوی‌ترین ضد فیلتر مستقیم (TCP + XTLS-Vision)' },\n    { key: 'vlessXhttp',       label: 'VLESS XHTTP TLS',       desc: 'مقاوم در برابر فیلترینگ جدید (Xray-core)' },\n    { key: 'vlessWsTls',       label: 'VLESS WS TLS',          desc: 'سازگار با CDN و Cloudflare' },\n    { key: 'vlessGrpcTls',     label: 'VLESS gRPC TLS',        desc: 'چندمسیره HTTP/2 (مجزا از Trojan-gRPC)' },\n    { key: 'trojanGrpcTls',    label: 'Trojan gRPC TLS',       desc: 'جایگزین gRPC با پروتکل Trojan' },\n    { key: 'vmessWsTls',       label: 'VMess WS TLS',          desc: 'سازگار با کلاینت‌های قدیمی‌تر' },\n    { key: 'trojanWsTls',      label: 'Trojan WS TLS',         desc: 'Trojan روی WebSocket TLS' },\n    { key: 'vlessWs',          label: 'VLESS WS (بدون TLS)',   desc: 'فقط برای پشت پروکسی/تونل خارجی' },\n    { key: 'vmessWs',          label: 'VMess WS (بدون TLS)',   desc: 'فقط برای پشت پروکسی/تونل خارجی' },\n    { key: 'trojanWs',         label: 'Trojan WS (بدون TLS)',  desc: 'فقط برای پشت پروکسی/تونل خارجی' },\n    { key: 'vlessGrpc',        label: 'VLESS gRPC (بدون TLS)', desc: 'فقط برای شبکه‌های داخلی/پشت TLS خارجی' }\n  ];\n\n  var cleanHosts = [];\n  var customNodes = [];\n\n  function setActiveTab(tab) {\n    document.querySelectorAll('#azpTabs .az-subtab').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-ptab') === tab); });\n    document.querySelectorAll('#viewProtocols .azp-pane').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-ppane') === tab); });\n  }\n  $('azpTabs')?.addEventListener('click', function (e) {\n    var b = e.target.closest('button[data-ptab]');\n    if (b) setActiveTab(b.getAttribute('data-ptab'));\n  });\n\n  function renderEnableGrid(en) {\n    var grid = $('azpEnableGrid'); if (!grid) return;\n    grid.innerHTML = PROTO_META.map(function (m) {\n      return '<label class=\"az-switch-card\"><span><b>' + escapeHtml(m.label) + '</b><small>' + escapeHtml(m.desc) + '</small></span>' +\n        '<input type=\"checkbox\" data-pen=\"' + m.key + '\"' + (en[m.key] ? ' checked' : '') + '><i></i></label>';\n    }).join('');\n    var vG = grid.querySelector('[data-pen=\"vlessGrpcTls\"]');\n    var tG = grid.querySelector('[data-pen=\"trojanGrpcTls\"]');\n    if (vG && tG) {\n      vG.addEventListener('change', function () { if (vG.checked && tG.checked) { tG.checked = false; showToast('Trojan-gRPC به‌دلیل پورت مشترک ALPN h2 خاموش شد', 'info'); } });\n      tG.addEventListener('change', function () { if (tG.checked && vG.checked) { vG.checked = false; showToast('VLESS-gRPC به‌دلیل پورت مشترک ALPN h2 خاموش شد', 'info'); } });\n    }\n  }\n\n  function renderCleanHosts() {\n    var box = $('azpCleanHostsList'); if (!box) return;\n    if (!cleanHosts.length) {\n      box.innerHTML = '<div class=\"az-repeat-empty\">هنوز آی‌پی تمیز یا دامنه کمکی اضافه نشده است.</div>';\n      return;\n    }\n    box.innerHTML = cleanHosts.map(function (h, i) {\n      return '<div class=\"az-repeat-item' + (h.enabled === false ? ' is-off' : '') + '\">' +\n        '<div class=\"az-repeat-info\">' +\n          '<b dir=\"ltr\">' + escapeHtml(h.host) + (h.port ? ':' + escapeHtml(h.port) : '') + '</b>' +\n          '<small>' + escapeHtml(h.label || h.host) + (h.sni ? ' · SNI: ' + escapeHtml(h.sni) : '') + '</small>' +\n        '</div>' +\n        '<div class=\"az-repeat-acts\">' +\n          '<button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-ch-tog=\"' + i + '\">' + (h.enabled === false ? 'فعال‌سازی' : 'خاموش') + '</button>' +\n          '<button type=\"button\" class=\"az-btn az-btn--danger az-btn--xs\" data-ch-del=\"' + i + '\">حذف</button>' +\n        '</div>' +\n      '</div>';\n    }).join('');\n  }\n  $('azpCleanHostsList')?.addEventListener('click', function (e) {\n    var tg = e.target.closest('[data-ch-tog]');\n    var dl = e.target.closest('[data-ch-del]');\n    if (tg) { var i = +tg.getAttribute('data-ch-tog'); cleanHosts[i].enabled = cleanHosts[i].enabled === false; renderCleanHosts(); }\n    if (dl) { cleanHosts.splice(+dl.getAttribute('data-ch-del'), 1); renderCleanHosts(); }\n  });\n  $('azpAddCleanHost')?.addEventListener('click', function () {\n    var host = ($('azpNewChHost').value || '').trim();\n    if (!host) { showToast('آدرس هاست یا IP را وارد کن', 'warn'); return; }\n    if (cleanHosts.length >= 12) { showToast('حداکثر ۱۲ آدرس مجاز است', 'warn'); return; }\n    cleanHosts.push({\n      id: 'ch_' + Date.now().toString(36),\n      host: host,\n      port: parseInt($('azpNewChPort').value, 10) || 0,\n      label: ($('azpNewChLabel').value || '').trim() || host,\n      sni: ($('azpNewChSni').value || '').trim(),\n      enabled: true\n    });\n    $('azpNewChHost').value = ''; $('azpNewChPort').value = ''; $('azpNewChLabel').value = ''; $('azpNewChSni').value = '';\n    renderCleanHosts();\n  });\n\n  function renderCustomNodes() {\n    var box = $('azpCustomList'); if (!box) return;\n    if (!customNodes.length) {\n      box.innerHTML = '<div class=\"az-repeat-empty\">هنوز کانفیگ دستی اضافه نشده است.</div>';\n      return;\n    }\n    box.innerHTML = customNodes.map(function (c, i) {\n      var scheme = (String(c.uri || '').split('://')[0] || 'NODE').toUpperCase();\n      return '<div class=\"az-repeat-item' + (c.enabled === false ? ' is-off' : '') + '\">' +\n        '<div class=\"az-repeat-info\">' +\n          '<b><span class=\"az-tag az-tag--muted\" style=\"margin-inline-end:6px\">' + escapeHtml(scheme) + '</span>' + escapeHtml(c.name || 'کانفیگ دستی') + '</b>' +\n          '<small dir=\"ltr\" style=\"display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:440px\">' + escapeHtml(c.uri) + '</small>' +\n        '</div>' +\n        '<div class=\"az-repeat-acts\">' +\n          '<button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-cn-tog=\"' + i + '\">' + (c.enabled === false ? 'فعال‌سازی' : 'خاموش') + '</button>' +\n          '<button type=\"button\" class=\"az-btn az-btn--danger az-btn--xs\" data-cn-del=\"' + i + '\">حذف</button>' +\n        '</div>' +\n      '</div>';\n    }).join('');\n  }\n  $('azpCustomList')?.addEventListener('click', function (e) {\n    var tg = e.target.closest('[data-cn-tog]');\n    var dl = e.target.closest('[data-cn-del]');\n    if (tg) { var i = +tg.getAttribute('data-cn-tog'); customNodes[i].enabled = customNodes[i].enabled === false; renderCustomNodes(); }\n    if (dl) { customNodes.splice(+dl.getAttribute('data-cn-del'), 1); renderCustomNodes(); }\n  });\n  $('azpAddCustomNode')?.addEventListener('click', function () {\n    var uri = ($('azpNewCnUri').value || '').trim();\n    if (!/^(vless|vmess|trojan|ss|hysteria2|hy2|tuic|wireguard):\\/\\/\\S+$/i.test(uri)) {\n      showToast('لینک کانفیگ نامعتبر است (با vless:// یا vmess:// یا trojan:// شروع شود)', 'bad'); return;\n    }\n    if (customNodes.length >= 30) { showToast('حداکثر ۳۰ کانفیگ دستی مجاز است', 'warn'); return; }\n    customNodes.push({\n      id: 'cn_' + Date.now().toString(36),\n      name: ($('azpNewCnName').value || '').trim(),\n      note: ($('azpNewCnNote').value || '').trim(),\n      uri: uri,\n      enabled: true\n    });\n    $('azpNewCnName').value = ''; $('azpNewCnNote').value = ''; $('azpNewCnUri').value = '';\n    renderCustomNodes();\n    showToast('به فهرست افزوده شد؛ برای اعمال، ذخیره را بزن', 'info');\n  });\n\n  // Reality SNI preset buttons\n  document.querySelectorAll('[data-sni-preset]').forEach(function (btn) {\n    btn.addEventListener('click', function () {\n      var ta = $('azpRealityTargets'); if (!ta) return;\n      var sni = btn.getAttribute('data-sni-preset');\n      var cur = ta.value.split(/[\\n,;\\s]+/).map(function (x) { return x.trim(); }).filter(Boolean);\n      var idx = cur.indexOf(sni);\n      if (idx >= 0) cur.splice(idx, 1);\n      else if (cur.length < 6) cur.push(sni);\n      else { showToast('حداکثر ۶ دامنه Reality مجاز است', 'warn'); return; }\n      ta.value = cur.join('\\n');\n    });\n  });\n\n  function renderRealityInfo(r) {\n    if (!r) return;\n    azSetText('azpRealityPbk', r.publicKey || '—');\n    azSetText('azpRealitySids', Array.isArray(r.shortIds) && r.shortIds.length ? r.shortIds.join(' , ') : '—');\n  }\n  $('azpCopyPbk')?.addEventListener('click', function () {\n    var v = ($('azpRealityPbk')?.textContent || '').trim();\n    if (v && v !== '—') copyTextToClipboard(v, 'کلید عمومی Reality کپی شد');\n  });\n\n  function fillForm(p, reality) {\n    if (!p) return;\n    renderEnableGrid(p.enable || {});\n    var r = p.reality || {};\n    $('azpRealityTargets').value = (r.targets || []).join('\\n');\n    $('azpRealityPort').value = r.targetPort || 443;\n    $('azpRealityFp').value = r.fingerprintMode || 'rotate';\n    $('azpRealityFlow').value = r.flow || '';\n    $('azpRealitySpiderX').value = r.spiderX || '/';\n    renderRealityInfo(reality);\n\n    var t = p.tls || {}, ex = p.export || {};\n    $('azpTlsSni').value = t.sni || '';\n    $('azpTlsHost').value = t.wsHost || '';\n    $('azpTlsFp').value = t.fingerprint != null ? t.fingerprint : 'chrome';\n    $('azpTlsAlpn').value = (t.alpn || []).join(',');\n    if ($('azpTlsCiphers')) $('azpTlsCiphers').value = (t.cipherSuites || []).join(',');\n    $('azpTlsMin').value = t.minVersion || '1.2';\n    $('azpTlsMax').value = t.maxVersion || '1.3';\n    $('azpPcsPin').checked = t.enablePcsPinning !== false;\n    $('azpAllowInsec').checked = !!t.allowInsecure;\n    $('azpExportHost').value = ex.overrideHost || '';\n    $('azpExportPort').value = ex.overridePort || 0;\n    $('azpSubBaseUrl').value = ex.subBaseUrl || '';\n    $('azpEncOnly').checked = ex.encryptedOnly !== false;\n    var ef = ex.exportFormats || {};\n    $('azpFmtBase64').checked = ef.base64 !== false;\n    $('azpFmtClash').checked = ef.clash !== false;\n    $('azpFmtSb').checked = ef.singbox !== false;\n    $('azpFmtXray').checked = ef.xray !== false;\n    if ($('azpXrayLegacy')) $('azpXrayLegacy').checked = ex.xrayLegacyFormat === true;\n    cleanHosts = Array.isArray(ex.customCleanHosts) ? ex.customCleanHosts.slice() : [];\n    renderCleanHosts();\n\n    var tu = p.tuning || {}, xh = p.xhttp || {}, tr = p.transports || {};\n    $('azpFragEnabled').checked = tu.fragmentEnabled !== false;\n    $('azpNoiseEnabled').checked = !!tu.noiseEnabled;\n    $('azpFragPackets').value = tu.fragmentPackets || 'tlshello';\n    $('azpFragLength').value = tu.fragmentLength || '100-200';\n    $('azpFragInterval').value = tu.fragmentInterval || '10-20';\n    $('azpXhttpMode').value = xh.mode || 'packet-up';\n    $('azpXhttpAlpn').value = (xh.alpn || ['h2']).join(',');\n    $('azpXhttpPad').value = xh.xPaddingBytes || '100-1000';\n    $('azpXhttpConc').value = xh.maxConcurrency || '16-32';\n    $('azpXhttpMaxPost').value = xh.scMaxEachPostBytes || 1000000;\n    $('azpXhttpMinInt').value = xh.scMinPostsIntervalMs || 30;\n    $('azpXhttpXmux').checked = xh.xmux !== false;\n    $('azpXhttpNoGrpc').checked = !!xh.noGRPCHeader;\n    $('azpMuxProto').value = tu.muxProtocol || 'h2mux';\n    $('azpMuxStreams').value = tu.muxMaxStreams || 8;\n    $('azpWsEarly').value = tr.wsEarlyData != null ? tr.wsEarlyData : 2560;\n    if ($('azpWsHeartbeat')) $('azpWsHeartbeat').value = tr.wsHeartbeat != null ? tr.wsHeartbeat : 30;\n    if ($('azpGrpcIdle')) $('azpGrpcIdle').value = tr.grpcIdleTimeout != null ? tr.grpcIdleTimeout : 60;\n    if ($('azpGrpcHealth')) $('azpGrpcHealth').value = tr.grpcHealthTimeout != null ? tr.grpcHealthTimeout : 20;\n    if ($('azpTcpKeepAlive')) $('azpTcpKeepAlive').value = tu.tcpKeepAliveIdle != null ? tu.tcpKeepAliveIdle : 60;\n    var pa = p.paths || {};\n    var pathMap = {\n      azpPathVlessWs: 'vlessWs', azpPathVmessWs: 'vmessWs', azpPathTrojanWs: 'trojanWs',\n      azpPathXhttp: 'xhttp'\n    };\n    Object.keys(pathMap).forEach(function (id) { var el = $(id); if (el) el.value = pa[pathMap[id]] || ''; });\n    if ($('azpPathGrpc')) $('azpPathGrpc').value = pa.grpcService || '';\n    $('azpTcpCc').value = tu.tcpCongestion != null ? tu.tcpCongestion : 'bbr';\n    $('azpMuxEnabled').checked = tu.muxEnabled !== false;\n    $('azpMuxPadding').checked = tu.muxPadding !== false;\n    $('azpTfo').checked = tu.tcpFastOpen !== false;\n    $('azpMptcp').checked = !!tu.tcpMultiPath;\n\n    $('azpRoutingMode').value = tu.routingMode || 'global';\n    $('azpDnsMode').value = tu.dnsMode || 'doh';\n    $('azpDnsServer').value = tu.dnsServer || 'https://1.1.1.1/dns-query';\n    $('azpDnsFallback').value = tu.fallbackDns || '1.1.1.1';\n    $('azpServerDns').value = tu.serverDnsMode || 'local';\n    $('azpBlockAds').checked = !!tu.blockAds;\n    $('azpBlockBt').checked = !!tu.blockBitTorrent;\n    $('azpBlockQuic').checked = !!tu.blockQuic;\n\n    customNodes = Array.isArray(p.customNodes) ? p.customNodes.slice() : [];\n    renderCustomNodes();\n  }\n\n  function collectPayload() {\n    var enable = {};\n    document.querySelectorAll('#azpEnableGrid [data-pen]').forEach(function (inp) {\n      enable[inp.getAttribute('data-pen')] = !!inp.checked;\n    });\n    return {\n      enable: enable,\n      reality: {\n        targets: ($('azpRealityTargets').value || '').split(/[\\n,;\\s]+/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 6),\n        targetPort: parseInt($('azpRealityPort').value, 10) || 443,\n        fingerprintMode: $('azpRealityFp').value,\n        flow: $('azpRealityFlow').value,\n        spiderX: ($('azpRealitySpiderX').value || '/').trim()\n      },\n      tls: {\n        sni: ($('azpTlsSni').value || '').trim(),\n        wsHost: ($('azpTlsHost').value || '').trim(),\n        fingerprint: $('azpTlsFp').value,\n        alpn: ($('azpTlsAlpn').value || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean),\n        cipherSuites: ($('azpTlsCiphers')?.value || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean),\n        minVersion: $('azpTlsMin').value,\n        maxVersion: $('azpTlsMax').value,\n        enablePcsPinning: $('azpPcsPin').checked,\n        allowInsecure: $('azpAllowInsec').checked\n      },\n      export: {\n        overrideHost: ($('azpExportHost').value || '').trim(),\n        overridePort: parseInt($('azpExportPort').value, 10) || 0,\n        subBaseUrl: ($('azpSubBaseUrl').value || '').trim(),\n        encryptedOnly: $('azpEncOnly').checked,\n        xrayLegacyFormat: $('azpXrayLegacy') ? $('azpXrayLegacy').checked : false,\n        exportFormats: {\n          base64: $('azpFmtBase64').checked,\n          clash: $('azpFmtClash').checked,\n          singbox: $('azpFmtSb').checked,\n          xray: $('azpFmtXray').checked\n        },\n        customCleanHosts: cleanHosts\n      },\n      xhttp: {\n        mode: $('azpXhttpMode').value,\n        alpn: ($('azpXhttpAlpn').value || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean),\n        xPaddingBytes: ($('azpXhttpPad').value || '100-1000').trim(),\n        maxConcurrency: ($('azpXhttpConc').value || '16-32').trim(),\n        scMaxEachPostBytes: parseInt($('azpXhttpMaxPost').value, 10) || 1000000,\n        scMinPostsIntervalMs: parseInt($('azpXhttpMinInt').value, 10) || 30,\n        xmux: $('azpXhttpXmux').checked,\n        noGRPCHeader: $('azpXhttpNoGrpc').checked\n      },\n      transports: {\n        wsEarlyData: parseInt($('azpWsEarly').value, 10) || 0,\n        wsHeartbeat: parseInt($('azpWsHeartbeat')?.value, 10) || 30,\n        grpcIdleTimeout: parseInt($('azpGrpcIdle')?.value, 10) || 60,\n        grpcHealthTimeout: parseInt($('azpGrpcHealth')?.value, 10) || 20\n      },\n      paths: {\n        vlessWs: ($('azpPathVlessWs')?.value || '').trim(),\n        vmessWs: ($('azpPathVmessWs')?.value || '').trim(),\n        trojanWs: ($('azpPathTrojanWs')?.value || '').trim(),\n        xhttp: ($('azpPathXhttp')?.value || '').trim(),\n        grpcService: ($('azpPathGrpc')?.value || '').trim()\n      },\n      tuning: {\n        fragmentEnabled: $('azpFragEnabled').checked,\n        noiseEnabled: $('azpNoiseEnabled').checked,\n        fragmentPackets: $('azpFragPackets').value,\n        fragmentLength: ($('azpFragLength').value || '100-200').trim(),\n        fragmentInterval: ($('azpFragInterval').value || '10-20').trim(),\n        muxProtocol: $('azpMuxProto').value,\n        muxMaxStreams: parseInt($('azpMuxStreams').value, 10) || 8,\n        tcpCongestion: $('azpTcpCc').value,\n        tcpKeepAliveIdle: parseInt($('azpTcpKeepAlive')?.value, 10) || 60,\n        muxEnabled: $('azpMuxEnabled').checked,\n        muxPadding: $('azpMuxPadding').checked,\n        tcpFastOpen: $('azpTfo').checked,\n        tcpMultiPath: $('azpMptcp').checked,\n        routingMode: $('azpRoutingMode').value,\n        dnsMode: $('azpDnsMode').value,\n        dnsServer: ($('azpDnsServer').value || '').trim(),\n        fallbackDns: ($('azpDnsFallback').value || '').trim(),\n        serverDnsMode: $('azpServerDns').value,\n        blockAds: $('azpBlockAds').checked,\n        blockBitTorrent: $('azpBlockBt').checked,\n        blockQuic: $('azpBlockQuic').checked\n      },\n      customNodes: customNodes\n    };\n  }\n\n  async function load() {\n    try {\n      var d = await bkFetchJson(API_ROOT + '/api/settings');\n      if (d && d.ok && d.settings) {\n        fillForm(d.settings.protocols, d.reality);\n        renderHomeProtoSnap(d.settings.protocols);\n        if (window.__bkDirty) window.__bkDirty.clear('protocols');\n      }\n    } catch (_) {}\n  }\n  function renderHomeProtoSnap(p) {\n    var box = document.getElementById('azHomeProtoSnap'); if (!box || !p) return;\n    var en = p.enable || {}, tu = p.tuning || {};\n    var items = [\n      ['Reality Vision', !!en.reality],\n      ['VLESS XHTTP', !!en.vlessXhttp],\n      ['WS TLS', !!(en.vlessWsTls || en.vmessWsTls || en.trojanWsTls)],\n      ['gRPC TLS', !!(en.vlessGrpcTls || en.trojanGrpcTls)],\n      ['TLS Fragment', tu.fragmentEnabled !== false]\n    ];\n    box.innerHTML = items.map(function (it) {\n      return '<div class=\"az-proto-snap ' + (it[1] ? 'on' : 'off') + '\"><span>' + escapeHtml(it[0]) + '</span><b>' + (it[1] ? 'فعال' : 'خاموش') + '</b></div>';\n    }).join('');\n  }\n  document.getElementById('viewProtocols')?.addEventListener('input', function () { if (window.__bkDirty) window.__bkDirty.set('protocols', true); });\n  document.getElementById('viewProtocols')?.addEventListener('change', function () { if (window.__bkDirty) window.__bkDirty.set('protocols', true); });\n  window.__bkReloadProtocols = load;\n\n  $('azpSaveBtn')?.addEventListener('click', async function () {\n    var b = $('azpSaveBtn'); b.disabled = true;\n    try {\n      var d = await bkFetchJson(API_ROOT + '/api/settings/protocols', { method: 'POST', body: collectPayload() });\n      fillForm(d.protocols, d.reality);\n      renderHomeProtoSnap(d.protocols);\n      if (window.__bkDirty) window.__bkDirty.clear('protocols');\n      if (d.engine && d.engine.xrayMissing) {\n        showToast('ذخیره شد؛ اما باینری Xray-core نصب نیست و XHTTP تا زمان نصب فعال نمی‌شود', 'warn');\n      } else {\n        showToast('تنظیمات ذخیره و زنده اعمال شد (' + faNum(d.nodeCount || 0) + ' کانفیگ)', 'ok');\n      }\n      if (window.__bkReloadGate) window.__bkReloadGate();\n      window.dispatchEvent(new CustomEvent('bk:settings-updated'));\n    } catch (err) { showToast(err.message || 'ذخیره نشد', 'bad'); }\n    b.disabled = false;\n  });\n  $('azpPathResetBtn')?.addEventListener('click', function () {\n    ['azpPathVlessWs', 'azpPathVmessWs', 'azpPathTrojanWs', 'azpPathXhttp', 'azpPathGrpc'].forEach(function (id) {\n      var el = $(id); if (el) el.value = '';\n    });\n    if (window.__bkDirty) window.__bkDirty.set('protocols', true);\n    showToast('مسیرها خالی شد؛ با ذخیره، مسیرهای پیش‌فرض بازمی‌گردند', 'info');\n  });\n  $('azpResetBtn')?.addEventListener('click', async function () {\n    if (!window.confirm('تمام تنظیمات پروتکل‌ها و قدرت کانفیگ به پیش‌فرض برگردانده شود؟')) return;\n    try {\n      var d = await bkFetchJson(API_ROOT + '/api/settings/reset', { method: 'POST', body: { section: 'protocols' } });\n      await load();\n      showToast('تنظیمات پروتکل بازنشانی شد', 'ok');\n      if (window.__bkReloadGate) window.__bkReloadGate();\n    } catch (err) { showToast(err.message || 'بازنشانی نشد', 'bad'); }\n  });\n  $('azpRestartBtn')?.addEventListener('click', async function () {\n    var b = $('azpRestartBtn'); b.disabled = true;\n    try {\n      await bkFetchJson(API_ROOT + '/api/engines/restart', { method: 'POST', body: {} });\n      showToast('موتورها مجدداً بارگذاری شدند', 'ok');\n      if (window.__bkReloadGate) window.__bkReloadGate();\n    } catch (err) { showToast(err.message || 'ری‌استارت ناموفق بود', 'bad'); }\n    b.disabled = false;\n  });\n  $('azpProbeSniBtn')?.addEventListener('click', async function () {\n    var b = $('azpProbeSniBtn'), box = $('azpSniResults');\n    var list = ($('azpRealityTargets').value || '').split(/[\\n,;\\s]+/).map(function (x) { return x.trim(); }).filter(Boolean);\n    if (!list.length) { showToast('ابتدا حداقل یک دامنه وارد کن', 'warn'); return; }\n    b.disabled = true; box.hidden = false; box.innerHTML = '<div class=\"az-sni-row\">در حال بررسی TLS 1.3 و ALPN h2…</div>';\n    try {\n      var d = await bkFetchJson(API_ROOT + '/api/protocols/probe-sni', { method: 'POST', body: { targets: list, port: parseInt($('azpRealityPort').value, 10) || 443 } });\n      box.innerHTML = (d.results || []).map(function (r) {\n        return '<div class=\"az-sni-row ' + (r.ok ? 'ok' : 'bad') + '\">' +\n          '<b dir=\"ltr\">' + escapeHtml(r.target) + '</b>' +\n          '<span dir=\"ltr\">' + (r.ok ? (escapeHtml(r.tlsVersion) + (r.h2 ? ' · h2' : '') + ' · ' + faNum(r.ms) + ' ms') : escapeHtml(r.error || 'خطا')) + '</span>' +\n        '</div>';\n      }).join('');\n    } catch (err) { box.innerHTML = '<div class=\"az-sni-row bad\">' + escapeHtml(err.message || 'خطا') + '</div>'; }\n    b.disabled = false;\n  });\n  $('azpRotateSidsBtn')?.addEventListener('click', async function () {\n    if (!window.confirm('Short IDهای Reality تغییر کنند؟ کاربران باید ساب را آپدیت کنند.')) return;\n    try {\n      var d = await bkFetchJson(API_ROOT + '/api/protocols/rotate-shortids', { method: 'POST', body: {} });\n      azSetText('azpRealitySids', (d.shortIds || []).join(' , '));\n      showToast('Short IDهای جدید ساخته شد', 'ok');\n      if (window.__bkReloadGate) window.__bkReloadGate();\n    } catch (err) { showToast(err.message || 'ناموفق بود', 'bad'); }\n  });\n  $('azpRegenRealityBtn')?.addEventListener('click', async function () {\n    if (!window.confirm('جفت‌کلید جدید Reality ساخته شود؟ همه‌ی لینک‌های Reality قبلی فوراً منقضی می‌شوند!')) return;\n    try {\n      var d = await bkFetchJson(API_ROOT + '/api/protocols/regenerate-reality', { method: 'POST', body: {} });\n      renderRealityInfo(d.reality);\n      showToast('کلید جدید Reality ساخته شد', 'ok');\n      if (window.__bkReloadGate) window.__bkReloadGate();\n    } catch (err) { showToast(err.message || 'ناموفق بود', 'bad'); }\n  });\n\n  window.addEventListener('hashchange', function () { if (/protocol|config|tuning/.test(window.location.hash)) load(); });\n  load();\n})();\n\n// --- Branding & Subscriber Page Editor View ---\n(function () {\n  var $ = function (id) { return document.getElementById(id); };\n  if (!$('viewBranding')) return;\n\n  var previewTimer = null;\n  var curTheme = 'obsidian';\n\n  function setTab(tab) {\n    document.querySelectorAll('#azbTabs .az-subtab').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-btab') === tab); });\n    document.querySelectorAll('#viewBranding .azb-pane').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-bpane') === tab); });\n  }\n  $('azbTabs')?.addEventListener('click', function (e) {\n    var b = e.target.closest('button[data-btab]');\n    if (b) setTab(b.getAttribute('data-btab'));\n  });\n\n  var PROTO_NAME_KEYS = [\n    { key: 'VLESS-REALITY',     label: 'VLESS Reality Vision' },\n    { key: 'VLESS-XHTTP',       label: 'VLESS XHTTP TLS' },\n    { key: 'VLESS-WS-TLS',      label: 'VLESS WS TLS' },\n    { key: 'VLESS-GRPC-TLS',    label: 'VLESS gRPC TLS' },\n    { key: 'VMESS-WS-TLS',      label: 'VMess WS TLS' },\n    { key: 'TROJAN-WS-TLS',     label: 'Trojan WS TLS' },\n    { key: 'TROJAN-GRPC-TLS',   label: 'Trojan gRPC TLS' },\n    { key: 'VLESS-WS',          label: 'VLESS WS (بدون TLS)' },\n    { key: 'VMESS-WS',          label: 'VMess WS (بدون TLS)' },\n    { key: 'TROJAN-WS',         label: 'Trojan WS (بدون TLS)' },\n    { key: 'VLESS-GRPC',        label: 'VLESS gRPC (بدون TLS)' }\n  ];\n  var curNodeNames = {};\n\n  function renderProtoNamesGrid() {\n    var grid = $('azbProtoNamesGrid'); if (!grid) return;\n    grid.innerHTML = PROTO_NAME_KEYS.map(function (it) {\n      return '<div class=\"az-name-item\">' +\n        '<label><span>' + escapeHtml(it.label) + '</span><code>' + escapeHtml(it.key) + '</code></label>' +\n        '<input type=\"text\" maxlength=\"64\" data-nnkey=\"' + escapeHtml(it.key) + '\" value=\"' + escapeHtml(curNodeNames[it.key] || '') + '\" placeholder=\"پیش‌فرض\">' +\n      '</div>';\n    }).join('');\n  }\n  function collectNodeNames() {\n    var out = Object.assign({}, curNodeNames);\n    document.querySelectorAll('#azbProtoNamesGrid input[data-nnkey]').forEach(function (inp) {\n      var k = inp.getAttribute('data-nnkey');\n      var v = (inp.value || '').trim();\n      if (v) out[k] = v; else delete out[k];\n    });\n    return out;\n  }\n  $('azbClearNodeNames')?.addEventListener('click', function () {\n    curNodeNames = {};\n    renderProtoNamesGrid();\n    updateRemarkPreview();\n    schedulePreview();\n    if (window.__bkDirty) window.__bkDirty.set('branding', true);\n    showToast('تمام نام‌های سفارشی پاک شدند (برای اعمال ذخیره را بزن)', 'info');\n  });\n\n  function formatSample(tpl, vars) {\n    return String(tpl || '')\n      .replace(/\\{flag\\}/gi, vars.flag || '🇩🇪')\n      .replace(/\\{type\\}/gi, vars.type || '')\n      .replace(/\\{rawType\\}/gi, vars.rawType || '')\n      .replace(/\\{brand\\}/gi, vars.brand || 'AZ')\n      .replace(/\\{user\\}/gi, vars.user || 'علی')\n      .replace(/\\{subName\\}/gi, vars.subName || '🇩🇪 AZ علی')\n      .replace(/\\{prefix\\}/gi, vars.prefix || '')\n      .replace(/\\{remaining\\}/gi, '32.4GB left')\n      .replace(/\\{used\\}/gi, '17.6GB')\n      .replace(/\\{quota\\}/gi, '50GB')\n      .replace(/\\{days\\}/gi, '21d')\n      .replace(/\\{percent\\}/gi, '35%')\n      .replace(/\\{index\\}/gi, vars.index || '01')\n      .replace(/\\{sni\\}/gi, vars.sni || '')\n      .replace(/\\{clean\\}/gi, vars.clean || '')\n      .replace(/\\s*\\|\\s*\\|\\s*/g, ' | ')\n      .replace(/\\s*·\\s*·\\s*/g, ' · ')\n      .replace(/\\s{2,}/g, ' ')\n      .replace(/^[\\s|·-]+|[\\s|·-]+$/g, '')\n      .trim();\n  }\n\n  function updateRemarkPreview() {\n    var tpl = ($('azbRemarkTpl')?.value || '{flag} {brand} {user} | 📦 {remaining} | ⏳ {days} | {index}');\n    var subTpl = ($('azbSubTitleTpl')?.value || '{flag} {brand} {user} | 📦 {remaining} | ⏳ {days}');\n    var brand = ($('azbBrandName')?.value || 'AZ').trim();\n    var prefix = ($('azbNodePrefix')?.value || '');\n    var nn = collectNodeNames();\n    var sampleFlag = '🇩🇪';\n    var sampleSub = sampleFlag + ' ' + brand + ' علی';\n    var subOut = formatSample(subTpl, { flag: sampleFlag, brand: brand, user: 'علی', subName: sampleSub });\n    azSetText('azbSubTitlePreview', subOut || brand);\n\n    var rName = nn['VLESS-REALITY'] || nn['REALITY'] || 'VLESS REALITY';\n    var xName = nn['VLESS-XHTTP'] || nn['VLESS-XHTTP-TLS'] || 'VLESS XHTTP';\n    var wName = nn['VLESS-WS-TLS'] || 'VLESS WS TLS';\n    var out = formatSample(tpl, { flag: sampleFlag, type: rName + ' microsoft.com', rawType: 'REALITY', brand: brand, prefix: prefix, index: '01', sni: 'microsoft.com', subName: sampleSub });\n    azSetText('azbRemarkPreview', out);\n    var listEl = $('azbLiveRemarkList');\n    if (listEl) {\n      var samples = [\n        formatSample(tpl, { flag: sampleFlag, type: rName + ' microsoft.com', rawType: 'REALITY', brand: brand, prefix: prefix, index: '01', sni: 'microsoft.com', subName: sampleSub }),\n        formatSample(tpl, { flag: sampleFlag, type: xName, rawType: 'VLESS-XHTTP-TLS', brand: brand, prefix: prefix, index: '02', subName: sampleSub }),\n        formatSample(tpl, { flag: sampleFlag, type: wName + ' [104.18.1.2]', rawType: 'VLESS-WS-TLS', brand: brand, prefix: prefix, index: '03', clean: '104.18.1.2', subName: sampleSub })\n      ];\n      listEl.innerHTML = samples.map(function (s) { return '<div class=\"az-live-chip\">' + escapeHtml(s) + '</div>'; }).join('');\n    }\n  }\n  document.querySelectorAll('[data-subtpl-tok]').forEach(function (btn) {\n    btn.addEventListener('click', function () {\n      var inp = $('azbSubTitleTpl'); if (!inp) return;\n      inp.value = (inp.value ? inp.value + ' ' : '') + btn.getAttribute('data-subtpl-tok');\n      updateRemarkPreview(); schedulePreview();\n      if (window.__bkDirty) window.__bkDirty.set('branding', true);\n    });\n  });\n  document.querySelectorAll('[data-tpl-tok]').forEach(function (btn) {\n    btn.addEventListener('click', function () {\n      var inp = $('azbRemarkTpl'); if (!inp) return;\n      inp.value = (inp.value ? inp.value + ' ' : '') + btn.getAttribute('data-tpl-tok');\n      updateRemarkPreview(); schedulePreview();\n      if (window.__bkDirty) window.__bkDirty.set('branding', true);\n    });\n  });\n\n  function collectBranding() {\n    var hiddenApps = [];\n    document.querySelectorAll('#azbAppsChecks input[data-app]').forEach(function (cb) {\n      if (!cb.checked) hiddenApps.push(cb.getAttribute('data-app'));\n    });\n    return {\n      brandName: ($('azbBrandName').value || '').trim() || 'AZ',\n      panelTitle: ($('azbPanelTitle').value || '').trim(),\n      panelTagline: ($('azbPanelTagline').value || '').trim(),\n      nodePrefix: $('azbNodePrefix').value,\n      subTitleTemplate: ($('azbSubTitleTpl')?.value || '').trim(),\n      subFileNameTemplate: ($('azbSubFileTpl')?.value || '').trim(),\n      nodeNames: collectNodeNames(),\n      subUpdateInterval: parseInt($('azbUpdateInterval').value, 10) || 12,\n      remarkTemplate: ($('azbRemarkTpl').value || '').trim(),\n      useLiveRemark: $('azbUseLiveRemark').checked,\n      subPageTitle: ($('azbSubTitle').value || '').trim(),\n      subPageSubtitle: ($('azbSubSubtitle').value || '').trim(),\n      logoText: ($('azbLogoText').value || '').trim(),\n      logoUrl: ($('azbLogoUrl').value || '').trim(),\n      supportUrl: ($('azbSupportUrl').value || '').trim(),\n      channelUrl: ($('azbChannelUrl').value || '').trim(),\n      channelLabel: ($('azbChannelLabel').value || '').trim(),\n      footerText: ($('azbFooterText').value || '').trim(),\n      subAnnouncement: ($('azbAnnouncement').value || '').trim(),\n      subAnnouncementTone: $('azbAnnTone').value,\n      customNotice: ($('azbCustomNotice').value || '').trim(),\n      subTheme: curTheme,\n      subAccent: ($('azbSubAccent').value || '#5b8dd6').trim(),\n      subCardStyle: $('azbCardStyle').value,\n      defaultSubTab: $('azbDefaultTab').value,\n      panelDefaultAccent: $('azbPanelAccent').value,\n      panelDefaultTheme: $('azbPanelTheme') ? $('azbPanelTheme').value : 'dark',\n      panelDefaultDensity: $('azbPanelDensity') ? $('azbPanelDensity').value : 'comfortable',\n      panelBgEffect: $('azbPanelGlow').checked,\n      showGauges: $('azbShowGauges').checked,\n      showStats: $('azbShowStats').checked,\n      showOneClickImport: $('azbShowImport').checked,\n      showQrInline: $('azbShowQr').checked,\n      showConfigs: $('azbShowConfigs').checked,\n      showNodeLatency: $('azbShowLatency').checked,\n      showSupportBtn: $('azbShowSupport').checked,\n      showApps: $('azbShowApps').checked,\n      hiddenApps: hiddenApps\n    };\n  }\n\n  function refreshPreview() {\n    var frame = $('azbPreviewFrame');\n    if (!frame) return;\n    var b = collectBranding();\n    var p = new URLSearchParams();\n    ['brandName', 'subPageTitle', 'subPageSubtitle', 'subTitleTemplate', 'remarkTemplate', 'nodePrefix', 'subAnnouncement', 'subAnnouncementTone', 'channelUrl', 'channelLabel', 'supportUrl', 'logoText', 'logoUrl', 'footerText', 'subTheme', 'subAccent', 'subCardStyle', 'defaultSubTab', 'customNotice'].forEach(function (k) {\n      p.set(k, b[k] == null ? '' : String(b[k]));\n    });\n    ['showGauges', 'showStats', 'showConfigs', 'showApps', 'showOneClickImport', 'showQrInline', 'showSupportBtn', 'showNodeLatency', 'useLiveRemark'].forEach(function (k) {\n      p.set(k, b[k] ? '1' : '0');\n    });\n    try { p.set('nodeNames', JSON.stringify(b.nodeNames || {})); } catch (_) {}\n    if (Array.isArray(b.hiddenApps)) p.set('hiddenApps', b.hiddenApps.join(','));\n    frame.src = API_ROOT + '/sub-preview?' + p.toString();\n  }\n  function schedulePreview() { clearTimeout(previewTimer); previewTimer = setTimeout(refreshPreview, 320); }\n\n  function setThemeCard(theme) {\n    curTheme = theme || 'obsidian';\n    document.querySelectorAll('#azbSubThemes .az-theme-card').forEach(function (c) {\n      c.classList.toggle('on', c.getAttribute('data-subtheme') === curTheme);\n    });\n  }\n  $('azbSubThemes')?.addEventListener('click', function (e) {\n    var b = e.target.closest('button[data-subtheme]');\n    if (!b) return;\n    setThemeCard(b.getAttribute('data-subtheme'));\n    schedulePreview();\n  });\n  $('azbSubAccentColor')?.addEventListener('input', function () {\n    $('azbSubAccent').value = $('azbSubAccentColor').value;\n    schedulePreview();\n  });\n  $('azbSubAccent')?.addEventListener('input', function () {\n    var v = ($('azbSubAccent').value || '').trim();\n    if (/^#[0-9a-f]{6}$/i.test(v)) $('azbSubAccentColor').value = v;\n    schedulePreview();\n  });\n  function syncPreviewScale() {\n    var sh = $('azbPreviewShell');\n    if (!sh || !sh.classList.contains('is-desktop')) return;\n    var fr = sh.querySelector('.az-device-frame');\n    var avail = Math.max(260, ((fr && fr.clientWidth) || (sh.clientWidth - 24)));\n    sh.style.setProperty('--desk-scale', String(Math.min(1, avail / 900).toFixed(4)));\n  }\n  if (window.ResizeObserver) {\n    var shObs = $('azbPreviewShell');\n    if (shObs) new ResizeObserver(syncPreviewScale).observe(shObs);\n  }\n  window.addEventListener('resize', syncPreviewScale);\n  $('azbPreviewMode')?.addEventListener('click', function (e) {\n    var b = e.target.closest('button[data-pm]'); if (!b) return;\n    var mode = b.getAttribute('data-pm');\n    document.querySelectorAll('#azbPreviewMode button').forEach(function (x) { x.classList.toggle('on', x === b); });\n    var sh = $('azbPreviewShell');\n    if (sh) { sh.classList.toggle('is-mobile', mode === 'mobile'); sh.classList.toggle('is-desktop', mode === 'desktop'); syncPreviewScale(); }\n  });\n\n  function fillBranding(b) {\n    if (!b) return;\n    $('azbBrandName').value = b.brandName || 'AZ';\n    $('azbPanelTitle').value = b.panelTitle || '';\n    $('azbPanelTagline').value = b.panelTagline || '';\n    $('azbNodePrefix').value = b.nodePrefix || '';\n    if ($('azbSubTitleTpl')) $('azbSubTitleTpl').value = b.subTitleTemplate || '{flag} {brand} {user} | 📦 {remaining} | ⏳ {days}';\n    if ($('azbSubFileTpl')) $('azbSubFileTpl').value = b.subFileNameTemplate || '{brand}-{user}';\n    curNodeNames = (b.nodeNames && typeof b.nodeNames === 'object') ? Object.assign({}, b.nodeNames) : {};\n    renderProtoNamesGrid();\n    $('azbUpdateInterval').value = b.subUpdateInterval || 12;\n    $('azbRemarkTpl').value = b.remarkTemplate || '{flag} {brand} {user} | 📦 {remaining} | ⏳ {days} | {index}';\n    $('azbUseLiveRemark').checked = b.useLiveRemark !== false;\n    $('azbSubTitle').value = b.subPageTitle || '';\n    $('azbSubSubtitle').value = b.subPageSubtitle || '';\n    $('azbLogoText').value = b.logoText || '';\n    $('azbLogoUrl').value = b.logoUrl || '';\n    $('azbSupportUrl').value = b.supportUrl || '';\n    $('azbChannelUrl').value = b.channelUrl || '';\n    $('azbChannelLabel').value = b.channelLabel || '';\n    $('azbFooterText').value = b.footerText || '';\n    $('azbAnnouncement').value = b.subAnnouncement || '';\n    $('azbAnnTone').value = b.subAnnouncementTone || 'info';\n    $('azbCustomNotice').value = b.customNotice || '';\n    setThemeCard(b.subTheme || 'obsidian');\n    var hex = /^#[0-9a-f]{6}$/i.test(b.subAccent || '') ? b.subAccent : '#5b8dd6';\n    $('azbSubAccent').value = hex; $('azbSubAccentColor').value = hex;\n    $('azbCardStyle').value = b.subCardStyle || 'glass';\n    $('azbDefaultTab').value = b.defaultSubTab || 'base';\n    $('azbPanelAccent').value = b.panelDefaultAccent || 'azure';\n    if ($('azbPanelTheme')) $('azbPanelTheme').value = b.panelDefaultTheme || 'dark';\n    if ($('azbPanelDensity')) $('azbPanelDensity').value = b.panelDefaultDensity || 'comfortable';\n    $('azbPanelGlow').checked = b.panelBgEffect !== false;\n    $('azbShowGauges').checked = b.showGauges !== false;\n    $('azbShowStats').checked = b.showStats !== false;\n    $('azbShowImport').checked = b.showOneClickImport !== false;\n    $('azbShowQr').checked = b.showQrInline !== false;\n    $('azbShowConfigs').checked = b.showConfigs !== false;\n    $('azbShowLatency').checked = b.showNodeLatency !== false;\n    $('azbShowSupport').checked = b.showSupportBtn !== false;\n    $('azbShowApps').checked = b.showApps !== false;\n    var hidden = new Set(Array.isArray(b.hiddenApps) ? b.hiddenApps : []);\n    document.querySelectorAll('#azbAppsChecks input[data-app]').forEach(function (cb) {\n      cb.checked = !hidden.has(cb.getAttribute('data-app'));\n    });\n    updateRemarkPreview();\n  }\n\n  $('viewBranding').addEventListener('input', function (e) {\n    if (e.target.id === 'azbRemarkTpl' || e.target.id === 'azbSubTitleTpl' || e.target.id === 'azbBrandName' || e.target.id === 'azbNodePrefix' || e.target.hasAttribute('data-nnkey')) updateRemarkPreview();\n    if (e.target.closest('.azb-pane[data-bpane=\"identity\"],.azb-pane[data-bpane=\"naming\"],.azb-pane[data-bpane=\"style\"],.azb-pane[data-bpane=\"sections\"]')) {\n      schedulePreview();\n      if (window.__bkDirty) window.__bkDirty.set('branding', true);\n    }\n  });\n  $('viewBranding').addEventListener('change', function (e) {\n    if (e.target.closest('.azb-pane[data-bpane=\"identity\"],.azb-pane[data-bpane=\"naming\"],.azb-pane[data-bpane=\"style\"],.azb-pane[data-bpane=\"sections\"]')) {\n      updateRemarkPreview();\n      schedulePreview();\n      if (window.__bkDirty) window.__bkDirty.set('branding', true);\n    }\n  });\n\n  async function load() {\n    try {\n      var d = await bkFetchJson(API_ROOT + '/api/settings');\n      if (d && d.ok && d.settings) {\n        fillBranding(d.settings.branding);\n        refreshPreview();\n        if (window.__bkDirty) window.__bkDirty.clear('branding');\n      }\n    } catch (_) {}\n  }\n  window.__bkReloadBranding = load;\n\n  $('azbSaveBtn')?.addEventListener('click', async function () {\n    var btn = $('azbSaveBtn'); btn.disabled = true;\n    try {\n      var payload = collectBranding();\n      var d = await bkFetchJson(API_ROOT + '/api/settings/branding', { method: 'POST', body: payload });\n      fillBranding(d.branding);\n      window.__bkApplyBrand(d.branding);\n      if (window.__bkUi) {\n        window.__bkUi.applyAccent(d.branding.panelDefaultAccent, true);\n        window.__bkUi.applyDensity(d.branding.panelDefaultDensity || 'comfortable');\n        if (typeof bkApplyPanelTheme === 'function') bkApplyPanelTheme(d.branding.panelDefaultTheme || 'dark', true);\n        window.__bkUi.applyGlow(d.branding.panelBgEffect !== false, true);\n      }\n      if (window.__bkDirty) window.__bkDirty.clear('branding');\n      refreshPreview();\n      if (window.__bkReloadGate) window.__bkReloadGate();\n      showToast('تنظیمات ظاهر ساب و پنل ذخیره شد', 'ok');\n    } catch (err) { showToast(err.message || 'ذخیره نشد', 'bad'); }\n    btn.disabled = false;\n  });\n  $('azbResetBtn')?.addEventListener('click', async function () {\n    if (!window.confirm('تنظیمات ظاهر برند و صفحه ساب به پیش‌فرض برگردد؟')) return;\n    try {\n      var d = await bkFetchJson(API_ROOT + '/api/settings/reset', { method: 'POST', body: { section: 'branding' } });\n      fillBranding(d.settings.branding);\n      window.__bkApplyBrand(d.settings.branding);\n      if (window.__bkUi) {\n        window.__bkUi.applyAccent(d.settings.branding.panelDefaultAccent, true);\n        window.__bkUi.applyDensity(d.settings.branding.panelDefaultDensity || 'comfortable');\n        if (typeof bkApplyPanelTheme === 'function') bkApplyPanelTheme(d.settings.branding.panelDefaultTheme || 'dark', true);\n        window.__bkUi.applyGlow(d.settings.branding.panelBgEffect !== false, true);\n      }\n      refreshPreview();\n      if (window.__bkReloadGate) window.__bkReloadGate();\n      showToast('تنظیمات ظاهر بازنشانی شد', 'ok');\n    } catch (err) { showToast(err.message || 'ناموفق بود', 'bad'); }\n  });\n\n  // Security & Backup controls\n  $('azsChangePwBtn')?.addEventListener('click', async function () {\n    var cur = $('azsCurPw').value, next = $('azsNewPw').value;\n    if (!cur || !next) { showToast('رمز فعلی و جدید را وارد کن', 'warn'); return; }\n    if (next.length < 8) { showToast('رمز جدید حداقل ۸ کاراکتر باشد', 'warn'); return; }\n    try {\n      await bkFetchJson(API_ROOT + '/api/auth/change-password', { method: 'POST', body: { currentPassword: cur, newPassword: next } });\n      $('azsCurPw').value = ''; $('azsNewPw').value = '';\n      showToast('رمز عبور پنل با موفقیت تغییر کرد', 'ok');\n    } catch (err) { showToast(err.message || 'تغییر رمز ناموفق بود', 'bad'); }\n  });\n  $('azsRotateTokBtn')?.addEventListener('click', async function () {\n    if (!window.confirm('توکن اشتراک مالک چرخانده شود؟ لینک‌های قبلی مالک فوراً قطع می‌شوند.')) return;\n    try {\n      await bkFetchJson(API_ROOT + '/api/auth/rotate-sub-token', { method: 'POST', body: {} });\n      showToast('توکن جدید مالک ساخته شد', 'ok');\n      if (window.__bkReloadGate) window.__bkReloadGate();\n    } catch (err) { showToast(err.message || 'ناموفق بود', 'bad'); }\n  });\n  $('azsRestoreFile')?.addEventListener('change', async function (e) {\n    var f = e.target.files && e.target.files[0]; if (!f) return;\n    try {\n      var text = await f.text();\n      var obj = JSON.parse(text);\n      var d = await bkFetchJson(API_ROOT + '/api/backup/restore', { method: 'POST', body: obj });\n      fillBranding(d.settings.branding);\n      window.__bkApplyBrand(d.settings.branding);\n      if (window.__bkReloadProtocols) window.__bkReloadProtocols();\n      if (window.__bkReloadGate) window.__bkReloadGate();\n      refreshPreview();\n      showToast('تنظیمات از بکاپ بازیابی شد', 'ok');\n    } catch (err) { showToast(err.message || 'فایل بکاپ نامعتبر است', 'bad'); }\n    e.target.value = '';\n  });\n\n  window.addEventListener('hashchange', function () {\n    if (/brand|theme|appearance|settings/.test(window.location.hash)) load();\n  });\n  window.addEventListener('bk:settings-updated', function () { if ($('viewBranding').classList.contains('active')) refreshPreview(); });\n  // Always preload once: a direct visit to /az#/branding is routed after this script initialises,\n  // so gating on the \"active\" class here left the whole form (and saved values) empty.\n  load();\n})();\n\n// --- Liquid Pointer Feedback ---\n(function () {\n  if (window.__bkLiquidBound) return; window.__bkLiquidBound = true;\n  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;\n  var SEL = '.az-btn,.az-nav-item,.az-quick-item', active = null;\n  function setXY(el, e) {\n    var r = el.getBoundingClientRect(); if (!r.width || !r.height) return;\n    el.style.setProperty('--mx', (((e.clientX - r.left) / r.width) * 100).toFixed(2) + '%');\n    el.style.setProperty('--my', (((e.clientY - r.top) / r.height) * 100).toFixed(2) + '%');\n  }\n  document.addEventListener('pointermove', function (e) {\n    if (e.pointerType === 'touch') return;\n    var el = e.target && e.target.closest ? e.target.closest(SEL) : null;\n    if (el) setXY(el, e);\n  }, { passive: true });\n  document.addEventListener('pointerover', function (e) {\n    if (e.pointerType === 'touch') return;\n    var el = e.target && e.target.closest ? e.target.closest(SEL) : null;\n    if (!el || el === active) return; active = el; setXY(el, e);\n  }, { passive: true });\n  document.addEventListener('pointerout', function (e) {\n    var el = e.target && e.target.closest ? e.target.closest(SEL) : null;\n    if (el && el === active) active = null;\n  }, { passive: true });\n})();\n\n// --- Accents, Glow, Density, Command Palette, Ripple & Counters ---\n(function () {\n  'use strict';\n  var LS_ACCENT = 'bk.accent', LS_DENSITY = 'bk.density', LS_GLOW = 'bk.glow';\n  var ACCENTS = ['azure', 'cyan', 'teal', 'emerald', 'amber', 'rose', 'violet', 'indigo'];\n  var ACCENT_FA = { azure: 'آبی اقیانوسی', cyan: 'فیروزه‌ای', teal: 'سبزآبی', emerald: 'زمرد', amber: 'کهربا', rose: 'رز', violet: 'بنفشه', indigo: 'نیلی' };\n  function store(k, v) { try { localStorage.setItem(k, v); } catch (_) {} }\n  function read(k) { try { return localStorage.getItem(k); } catch (_) { return null; } }\n\n  function applyAccent(a, persist) {\n    if (ACCENTS.indexOf(a) < 0) a = 'cyan';\n    document.documentElement.setAttribute('data-accent', a);\n    if (document.body) document.body.setAttribute('data-accent', a);\n    document.querySelectorAll('#azSwatches .az-swatch').forEach(function (sw) {\n      sw.classList.toggle('on', sw.getAttribute('data-accent') === a);\n    });\n    if (persist) store(LS_ACCENT, a);\n  }\n  function applyDensity(d) {\n    document.body.classList.toggle('az-compact', d === 'compact');\n    document.querySelectorAll('#azDensity button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-density') === d); });\n  }\n  function applyGlow(on, persist) {\n    document.body.classList.toggle('az-no-glow', !on);\n    document.querySelectorAll('#azGlowSeg button').forEach(function (b) { b.classList.toggle('on', (b.getAttribute('data-glow') === '1') === !!on); });\n    if (persist) store(LS_GLOW, on ? '1' : '0');\n  }\n  window.__bkUi = { applyAccent: applyAccent, applyDensity: applyDensity, applyGlow: applyGlow };\n\n  applyAccent(read(LS_ACCENT) || 'cyan');\n  applyDensity(read(LS_DENSITY) || 'comfortable');\n  applyGlow(read(LS_GLOW) === '1');\n\n  var setBtn = document.getElementById('azSetBtn'), setPop = document.getElementById('azSetPop'), setWrap = document.getElementById('azSetWrap');\n  function closeSet() { if (setPop) setPop.classList.remove('open'); if (setBtn) setBtn.setAttribute('aria-expanded', 'false'); }\n  if (setBtn && setPop) {\n    setBtn.addEventListener('click', function (e) {\n      e.stopPropagation();\n      setBtn.setAttribute('aria-expanded', setPop.classList.toggle('open') ? 'true' : 'false');\n    });\n    document.addEventListener('click', function (e) { if (setWrap && !setWrap.contains(e.target)) closeSet(); });\n    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSet(); });\n  }\n  document.getElementById('azSwatches')?.addEventListener('click', function (e) {\n    var b = e.target.closest('.az-swatch'); if (!b) return;\n    var a = b.getAttribute('data-accent'); applyAccent(a, true);\n    showToast('رنگ پنل به «' + (ACCENT_FA[a] || a) + '» تغییر کرد', 'ok');\n  });\n  document.getElementById('azDensity')?.addEventListener('click', function (e) {\n    var b = e.target.closest('button[data-density]'); if (!b) return;\n    var d = b.getAttribute('data-density'); applyDensity(d); store(LS_DENSITY, d);\n    showToast(d === 'compact' ? 'چیدمان فشرده فعال شد' : 'چیدمان راحت فعال شد', 'info');\n  });\n  document.getElementById('azGlowSeg')?.addEventListener('click', function (e) {\n    var b = e.target.closest('button[data-glow]'); if (!b) return;\n    var on = b.getAttribute('data-glow') === '1'; applyGlow(on, true);\n    showToast(on ? 'نور پس‌زمینه روشن شد' : 'حالت ساده و کم‌مصرف فعال شد', 'info');\n  });\n\n  // Command Palette\n  var ICON = {\n    page: '<path d=\"M4 5.5h16M4 12h16M4 18.5h16\"/>',\n    copy: '<rect x=\"9\" y=\"9\" width=\"11\" height=\"11\" rx=\"2.2\"/><path d=\"M15 5.5A2.5 2.5 0 0 0 12.5 3H6a2.5 2.5 0 0 0-2.5 2.5V12\"/>',\n    brush: '<circle cx=\"12\" cy=\"12\" r=\"3.2\"/><path d=\"M12 3v2.5M12 18.5V21M21 12h-2.5M5.5 12H3\"/>',\n    grid: '<rect x=\"3.5\" y=\"3.5\" width=\"7\" height=\"7\" rx=\"1.6\"/><rect x=\"13.5\" y=\"3.5\" width=\"7\" height=\"7\" rx=\"1.6\"/><rect x=\"3.5\" y=\"13.5\" width=\"7\" height=\"7\" rx=\"1.6\"/><rect x=\"13.5\" y=\"13.5\" width=\"7\" height=\"7\" rx=\"1.6\"/>',\n    refresh: '<path d=\"M20 11a8 8 0 1 0-2.3 5.7\"/><path d=\"M20 5.5V11h-5.5\"/>',\n    bolt: '<path d=\"M13 2 3 14h8l-1 8 10-12h-8z\"/>'\n  };\n  function buildItems() {\n    var items = [];\n    document.querySelectorAll('.az-nav-item').forEach(function (el) {\n      var label = ((el.querySelector('.az-nav-text') || {}).textContent || '').trim();\n      var page = el.getAttribute('data-page');\n      if (page && label) items.push({ group: 'صفحه‌ها', label: label, hint: 'رفتن به ' + label, icon: ICON.page, run: function () { location.hash = '#/' + page; } });\n    });\n    items.push({ group: 'کارها', label: 'دریافت لینک‌های اشتراک', hint: 'v2rayN، v2rayNG، Hiddify، Clash و Xray', icon: ICON.copy, run: function () { location.hash = '#/subs'; }});\n    items.push({ group: 'کارها', label: 'مشاهده کانفیگ‌ها', hint: 'کپی، QR، تست تأخیر و جزئیات JSON', icon: ICON.grid, run: function () { location.hash = '#/nodes'; }});\n    items.push({ group: 'کارها', label: 'تنظیم پروتکل‌ها و قدرت', hint: 'Reality، Fragment و آی‌پی تمیز', icon: ICON.bolt, run: function () { location.hash = '#/protocols'; }});\n    items.push({ group: 'کارها', label: 'ظاهر ساب و تنظیمات', hint: 'برند، تم، اعلان، رمز و بکاپ', icon: ICON.brush, run: function () { location.hash = '#/branding'; }});\n    items.push({ group: 'کارها', label: 'سلامت و لاگ‌ها', hint: 'تست واقعی کانفیگ‌ها و مانیتورینگ', icon: ICON.refresh, run: function () { location.hash = '#/health'; }});\n    items.push({ group: 'کارها', label: 'کپی لینک اشتراک', hint: 'لینک استاندارد را کپی کن', icon: ICON.copy, run: function () {\n      var inp = document.getElementById('urlSubCompat');\n      if (inp && inp.value) copyTextToClipboard(inp.value, 'لینک کپی شد. حالا برنامه را باز کنید و آن را اضافه کنید.'); else location.hash = '#/subs';\n    }});\n    items.push({ group: 'کارها', label: 'ساخت کاربر جدید', hint: 'رفتن به صفحه کاربران و باز کردن فرم', icon: ICON.bolt, run: function () {\n      location.hash = '#/users'; setTimeout(function () { document.getElementById('azuNewBtn')?.click(); }, 80);\n    }});\n    items.push({ group: 'کارها', label: 'دانلود کانفیگ ضد فیلتر Xray', hint: 'پروفایل JSON با Fragment واقعی TLS', icon: ICON.bolt, run: function () {\n      if (__bkXrayUrl) window.open(__bkXrayUrl + (__bkXrayUrl.indexOf('?') >= 0 ? '&' : '?') + 'download=1', '_blank');\n      else location.hash = '#/subs';\n    }});\n    items.push({ group: 'کارها', label: 'ری‌استارت موتورها', hint: 'بارگذاری مجدد sing-box و xray', icon: ICON.refresh, run: async function () {\n      try { await bkFetchJson(API_ROOT + '/api/engines/restart', { method: 'POST', body: {} }); showToast('موتورها مجدداً بارگذاری شدند', 'ok'); }\n      catch (err) { showToast(err.message || 'خطا', 'bad'); }\n    }});\n    items.push({ group: 'کارها', label: 'بارگذاری مجدد داده‌ها', hint: 'به‌روزرسانی وضعیت سرور و کانفیگ‌ها', icon: ICON.refresh, run: function () {\n      loadGateData(); showToast('داده‌ها به‌روزرسانی شد', 'info');\n    }});\n    ACCENTS.forEach(function (a) {\n      items.push({ group: 'رنگ پنل', label: ACCENT_FA[a], hint: 'اعمال رنگ ' + ACCENT_FA[a], icon: ICON.brush, run: function () {\n        applyAccent(a, true); showToast('رنگ پنل به «' + ACCENT_FA[a] + '» تغییر کرد', 'ok');\n      }});\n    });\n    items.push({ group: 'چیدمان', label: 'تغییر تم تیره / روشن', hint: 'جابه‌جایی بین حالت تاریک و روشن پنل', icon: ICON.brush, run: function () {\n      document.getElementById('azThemeToggle')?.click();\n    }});\n    [['comfortable', 'راحت'], ['compact', 'فشرده']].forEach(function (d) {\n      items.push({ group: 'چیدمان', label: 'چیدمان ' + d[1], hint: 'تغییر تراکم نمایش', icon: ICON.grid, run: function () {\n        applyDensity(d[0]); store(LS_DENSITY, d[0]); showToast('چیدمان ' + d[1] + ' فعال شد', 'info');\n      }});\n    });\n    return items;\n  }\n  var backdrop = document.getElementById('azCmdBackdrop'), input = document.getElementById('azCmdInput'), list = document.getElementById('azCmdList');\n  var items = [], filtered = [], sel = 0;\n  function renderList() {\n    if (!list) return;\n    if (!filtered.length) { list.innerHTML = '<div class=\"az-cmd-empty\">چیزی پیدا نشد</div>'; return; }\n    var html = '', lastGroup = '';\n    for (var i = 0; i < filtered.length; i++) {\n      var it = filtered[i];\n      if (it.group !== lastGroup) { html += '<div class=\"az-cmd-group\">' + escapeHtml(it.group) + '</div>'; lastGroup = it.group; }\n      html += '<div class=\"az-cmd-item' + (i === sel ? ' sel' : '') + '\" data-i=\"' + i + '\">' +\n        '<span class=\"az-cmd-item-ico\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\">' + it.icon + '</svg></span>' +\n        '<span class=\"az-cmd-item-text\"><b>' + escapeHtml(it.label) + '</b><small>' + escapeHtml(it.hint) + '</small></span></div>';\n    }\n    list.innerHTML = html;\n    list.querySelector('.az-cmd-item.sel')?.scrollIntoView?.({ block: 'nearest' });\n  }\n  function filter() {\n    var q = (input && input.value || '').trim().toLowerCase();\n    filtered = !q ? items.slice() : items.filter(function (it) { return (it.label + ' ' + it.hint + ' ' + it.group).toLowerCase().indexOf(q) >= 0; });\n    if (sel >= filtered.length) sel = Math.max(0, filtered.length - 1);\n    renderList();\n  }\n  function openPalette() {\n    if (!backdrop) return; items = buildItems(); sel = 0; if (input) input.value = '';\n    filtered = items.slice(); renderList(); backdrop.classList.add('open');\n    setTimeout(function () { if (input) input.focus(); }, 30);\n  }\n  function closePalette() { backdrop?.classList.remove('open'); }\n  function runSel() { var it = filtered[sel]; if (!it) return; closePalette(); setTimeout(it.run, 10); }\n  if (backdrop) {\n    backdrop.addEventListener('click', function (e) { if (e.target === backdrop) closePalette(); });\n    input?.addEventListener('input', filter);\n    list?.addEventListener('click', function (e) {\n      var row = e.target.closest('.az-cmd-item'); if (!row) return;\n      sel = parseInt(row.getAttribute('data-i'), 10) || 0; runSel();\n    });\n    document.getElementById('azCmdBtn')?.addEventListener('click', openPalette);\n    document.addEventListener('keydown', function (e) {\n      var open = backdrop.classList.contains('open');\n      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); open ? closePalette() : openPalette(); return; }\n      if (!open) return;\n      if (e.key === 'Escape') { e.preventDefault(); closePalette(); }\n      else if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(filtered.length - 1, sel + 1); renderList(); }\n      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); renderList(); }\n      else if (e.key === 'Enter') { e.preventDefault(); runSel(); }\n    });\n  }\n\n  // Click ripple\n  document.addEventListener('pointerdown', function (e) {\n    var b = e.target.closest && e.target.closest('.az-btn'); if (!b || b.disabled) return;\n    var r = b.getBoundingClientRect(); if (!r.width) return;\n    var d = Math.max(r.width, r.height), s = document.createElement('span');\n    s.className = 'az-ripple'; s.style.width = s.style.height = d + 'px';\n    s.style.left = (e.clientX - r.left - d / 2) + 'px'; s.style.top = (e.clientY - r.top - d / 2) + 'px';\n    b.appendChild(s); setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 640);\n  }, { passive: true });\n\n  // Deterministic animated counters\n  function toLatin(s) { return String(s).replace(/[۰-۹]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); }); }\n  function animateCount(el) {\n    if (el.__bkAnimating) return;\n    var raw = toLatin((el.textContent || '').trim()).replace(/[,،٬\\s]/g, '');\n    if (!/^\\d+$/.test(raw)) return;\n    var target = parseInt(raw, 10);\n    if (!isFinite(target) || target === 0 || el.__bkAnimFrom === target) return;\n    el.__bkAnimFrom = target; el.__bkAnimating = true;\n    var t0 = null, dur = 320;\n    function step(ts) {\n      if (t0 === null) t0 = ts;\n      var p = Math.min(1, (ts - t0) / dur);\n      el.textContent = faNum(Math.round(target * (1 - Math.pow(1 - p, 3))));\n      if (p < 1) requestAnimationFrame(step);\n      else { el.textContent = faNum(target); el.__bkAnimating = false; }\n    }\n    requestAnimationFrame(step);\n  }\n  function watchCounters() {\n    document.querySelectorAll('.az-stat-v').forEach(function (el) {\n      var last = el.textContent;\n      new MutationObserver(function () {\n        if (el.__bkAnimating) return;\n        var now = el.textContent; if (now === last) return; last = now; animateCount(el);\n      }).observe(el, { childList: true, characterData: true, subtree: true });\n    });\n  }\n  if (!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {\n    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchCounters);\n    else watchCounters();\n  }\n})();\n\n// --- Node Search / Accurate Token Filter / Real Anti-DPI Link ---\n(function () {\n  var search = document.getElementById('azNodeSearch');\n  var chips = document.getElementById('azNodeChips');\n  var grid = document.getElementById('nodesContainer');\n  if (!search || !chips || !grid) return;\n  var proto = '';\n\n  function apply() {\n    var q = (search.value || '').trim().toLowerCase();\n    var items = [].slice.call(grid.querySelectorAll('.node-item-card'));\n    var shown = 0;\n    for (var i = 0; i < items.length; i++) {\n      var el = items[i];\n      var text = (el.textContent || '').toLowerCase();\n      var tokens = (el.getAttribute('data-proto') || '').toUpperCase().split(/\\s+/);\n      var okQ = !q || text.indexOf(q) >= 0 || tokens.join(' ').toLowerCase().indexOf(q) >= 0;\n      var okP = !proto || tokens.indexOf(proto) >= 0;\n      el.hidden = !(okQ && okP);\n      if (okQ && okP) shown++;\n    }\n    grid.querySelectorAll('.node-group').forEach(function (grp) {\n      var anyVisible = grp.querySelector('.node-item-card:not([hidden])') !== null;\n      grp.hidden = !anyVisible;\n    });\n    var empty = document.getElementById('azNodeEmpty');\n    if (empty) empty.hidden = shown > 0 || items.length === 0;\n  }\n  search.addEventListener('input', apply);\n  chips.addEventListener('click', function (e) {\n    var b = e.target.closest('.az-chipbtn'); if (!b) return;\n    proto = (b.getAttribute('data-proto') || '').toUpperCase();\n    chips.querySelectorAll('.az-chipbtn').forEach(function (x) { x.classList.toggle('on', x === b); });\n    apply();\n  });\n  document.querySelectorAll('.az-subtabs').forEach(function (tabs) {\n    tabs.addEventListener('click', function (e) {\n      var b = e.target.closest('.az-subtab'); if (!b) return;\n      if (b.scrollIntoView) { try { b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } catch (_) {} }\n    });\n  });\n  new MutationObserver(apply).observe(grid, { childList: true });\n\n  document.getElementById('azNodeAntiDpi')?.addEventListener('click', function () {\n    if (__bkXrayUrl) {\n      var dl = __bkXrayUrl + (__bkXrayUrl.indexOf('?') >= 0 ? '&' : '?') + 'download=1';\n      window.open(dl, '_blank');\n      showToast('پروفایل Xray ضد فیلتر با Fragment واقعی باز شد', 'ok');\n    } else {\n      location.hash = '#/subs';\n      showToast('ابتدا لینک اشتراک را از این صفحه دریافت کن', 'info');\n    }\n  });\n})();\n\n// --- 24h Traffic Chart (single bound pointer listener + proper Y scaling) ---\n(function () {\n  var svg = document.getElementById('azChartSvg');\n  var empty = document.getElementById('azChartEmpty');\n  var axis = document.getElementById('azChartAxis');\n  if (!svg) return;\n  var W = 720, H = 160, NS = 'http://www.w3.org/2000/svg';\n  var fmt = function (b) {\n    b = Number(b) || 0; var u = ['B', 'KB', 'MB', 'GB', 'TB'], i = 0;\n    while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }\n    return (i === 0 ? b.toFixed(0) : b.toFixed(b >= 100 ? 0 : b >= 10 ? 1 : 2)) + ' ' + u[i];\n  };\n  var el = function (name, attrs) {\n    var n = document.createElementNS(NS, name);\n    for (var k in attrs) if (attrs.hasOwnProperty(k)) n.setAttribute(k, attrs[k]);\n    return n;\n  };\n  var tip = null, hoverLine = null, state = null;\n\n  svg.addEventListener('pointermove', function (ev) {\n    if (!state || !hoverLine || !tip) return;\n    var r = svg.getBoundingClientRect(); if (!r.width || !r.height) return;\n    var rel = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));\n    var idx = Math.max(0, Math.min(state.n - 1, Math.round(rel * (state.n - 1))));\n    var p = state.view[idx];\n    hoverLine.setAttribute('x1', state.x(idx)); hoverLine.setAttribute('x2', state.x(idx));\n    hoverLine.setAttribute('opacity', '1');\n    var when = new Date(p.t);\n    var hh = String(when.getHours()).padStart(2, '0') + ':' + String(when.getMinutes()).padStart(2, '0');\n    tip.innerHTML = '<div dir=\"ltr\">' + hh + '</div><div><b>' + fmt(p.down) + '</b> ↓ &nbsp; <b>' + fmt(p.up) + '</b> ↑</div>';\n    var pxX = Math.max(60, Math.min(r.width - 60, rel * r.width));\n    var svgY = Math.min(state.dlTop[idx], state.ulTop[idx]);\n    var pxY = Math.max(12, Math.min(r.height - 16, (svgY / H) * r.height));\n    tip.style.left = pxX + 'px';\n    tip.style.top = pxY + 'px';\n    tip.classList.add('on');\n  });\n  svg.addEventListener('pointerleave', function () {\n    if (hoverLine) hoverLine.setAttribute('opacity', '0');\n    if (tip) tip.classList.remove('on');\n  });\n\n  function render(series) {\n    if (!series || !Array.isArray(series.points) || series.points.length < 2) { if (empty) empty.hidden = false; return; }\n    var pts = series.points, firstData = 0;\n    for (var i = 0; i < pts.length; i++) {\n      if ((pts[i].up || 0) + (pts[i].down || 0) > 0) { firstData = Math.max(0, i - 1); break; }\n      firstData = i;\n    }\n    var view = pts.slice(firstData); if (view.length < 2) view = pts.slice(-2);\n    var n = view.length, max = 1;\n    for (var j = 0; j < n; j++) max = Math.max(max, (view[j].up || 0) + (view[j].down || 0));\n    max *= 1.12;\n    var stepX = W / Math.max(1, n - 1);\n    var y = function (v) { return H - (v / max) * (H - 6) - 2; };\n    var x = function (i) { return i * stepX; };\n    var dlTop = [], ulTop = [];\n    for (var k = 0; k < n; k++) { var d = view[k].down || 0, u = view[k].up || 0; dlTop.push(y(d)); ulTop.push(y(d + u)); }\n    var areaPath = function (tops) {\n      var p = 'M0,' + H; for (var a = 0; a < n; a++) p += ' L' + x(a).toFixed(2) + ',' + tops[a].toFixed(2);\n      return p + ' L' + x(n - 1).toFixed(2) + ',' + H + ' Z';\n    };\n    var linePath = function (tops) {\n      var p = ''; for (var a = 0; a < n; a++) p += (a ? ' L' : 'M') + x(a).toFixed(2) + ',' + tops[a].toFixed(2);\n      return p;\n    };\n    while (svg.firstChild) svg.removeChild(svg.firstChild);\n    var defs = el('defs', {});\n    var gDl = el('linearGradient', { id: 'azGradDl', x1: '0', y1: '0', x2: '0', y2: '1' });\n    gDl.appendChild(el('stop', { offset: '0%', 'stop-color': 'var(--accent)', 'stop-opacity': '0.34' }));\n    gDl.appendChild(el('stop', { offset: '100%', 'stop-color': 'var(--accent)', 'stop-opacity': '0.01' }));\n    var gUl = el('linearGradient', { id: 'azGradUl', x1: '0', y1: '0', x2: '0', y2: '1' });\n    gUl.appendChild(el('stop', { offset: '0%', 'stop-color': 'var(--violet)', 'stop-opacity': '0.26' }));\n    gUl.appendChild(el('stop', { offset: '100%', 'stop-color': 'var(--violet)', 'stop-opacity': '0.01' }));\n    defs.appendChild(gDl); defs.appendChild(gUl);\n    svg.appendChild(defs);\n    [0.25, 0.5, 0.75].forEach(function (f) {\n      svg.appendChild(el('line', { x1: 0, y1: (H * f).toFixed(1), x2: W, y2: (H * f).toFixed(1), stroke: 'var(--chart-grid)', 'stroke-dasharray': '4 4', 'stroke-width': '1', 'vector-effect': 'non-scaling-stroke' }));\n    });\n    svg.appendChild(el('path', { d: areaPath(ulTop), fill: 'url(#azGradUl)' }));\n    svg.appendChild(el('path', { d: linePath(ulTop), fill: 'none', stroke: 'var(--violet)', 'stroke-width': '1.3', 'stroke-opacity': '0.85', 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round' }));\n    svg.appendChild(el('path', { d: areaPath(dlTop), fill: 'url(#azGradDl)' }));\n    svg.appendChild(el('path', { d: linePath(dlTop), fill: 'none', stroke: 'var(--accent)', 'stroke-width': '2', 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round' }));\n    hoverLine = el('line', { x1: 0, y1: 0, x2: 0, y2: H, class: 'az-chart-hover', opacity: '0' });\n    svg.appendChild(hoverLine);\n    if (!tip) { tip = document.createElement('div'); tip.className = 'az-chart-tip'; svg.parentNode.appendChild(tip); }\n    state = { view: view, n: n, x: x, dlTop: dlTop, ulTop: ulTop };\n    if (axis) {\n      axis.innerHTML = [0, Math.floor((n - 1) / 2), n - 1].map(function (i) {\n        var d2 = new Date(view[i].t);\n        return '<span>' + faNum(String(d2.getHours()).padStart(2, '0') + ':' + String(d2.getMinutes()).padStart(2, '0')) + '</span>';\n      }).join('');\n    }\n    azSetText('azChartMax', fmt(max / 1.12) + ' / 5m');\n    if (empty) empty.hidden = true;\n\n    // Mirror full calm 24h chart with Y-axis units, X-axis timestamps & rounded strokes onto Home\n    var hSvg = document.getElementById('azHomeChartSvg');\n    var hEmpty = document.getElementById('azHomeChartEmpty');\n    var hY = document.getElementById('azHomeChartY');\n    var hX = document.getElementById('azHomeChartX');\n    if (hSvg) {\n      var HW = 640, HH = 180, hsx = HW / Math.max(1, n - 1);\n      var hy = function (v) { return HH - (v / max) * (HH - 18) - 6; };\n      var ha = '', hl = '';\n      var hasAny = false;\n      for (var m = 0; m < n; m++) {\n        var tot = (view[m].down || 0) + (view[m].up || 0);\n        if (tot > 0) hasAny = true;\n        ha += (m === 0 ? 'M0,' + HH + ' L' : ' L') + (m * hsx).toFixed(1) + ',' + hy(tot).toFixed(1);\n        hl += (m === 0 ? 'M' : ' L') + (m * hsx).toFixed(1) + ',' + hy(tot).toFixed(1);\n      }\n      ha += ' L' + ((n - 1) * hsx).toFixed(1) + ',' + HH + ' Z';\n      var gridSvg = [0.25, 0.5, 0.75].map(function (f) {\n        return '<line x1=\"0\" y1=\"' + (HH * f).toFixed(1) + '\" x2=\"' + HW + '\" y2=\"' + (HH * f).toFixed(1) + '\" stroke=\"var(--chart-grid)\" stroke-dasharray=\"4 5\" stroke-width=\"1\" vector-effect=\"non-scaling-stroke\"/>';\n      }).join('');\n      hSvg.innerHTML = '<defs>' +\n          '<linearGradient id=\"azHomeGrad\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\">' +\n            '<stop offset=\"0%\" stop-color=\"#12E2C8\" stop-opacity=\"0.40\"/>' +\n            '<stop offset=\"55%\" stop-color=\"#3DB2FF\" stop-opacity=\"0.20\"/>' +\n            '<stop offset=\"100%\" stop-color=\"#8B7CFF\" stop-opacity=\"0.02\"/>' +\n          '</linearGradient>' +\n          '<linearGradient id=\"azHomeStroke\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\">' +\n            '<stop offset=\"0%\" stop-color=\"#12E2C8\"/>' +\n            '<stop offset=\"55%\" stop-color=\"#3DB2FF\"/>' +\n            '<stop offset=\"100%\" stop-color=\"#8B7CFF\"/>' +\n          '</linearGradient>' +\n        '</defs>' +\n        gridSvg +\n        '<path d=\"' + ha + '\" fill=\"url(#azHomeGrad)\"/>' +\n        '<path d=\"' + hl + '\" fill=\"none\" stroke=\"url(#azHomeStroke)\" stroke-width=\"3.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" vector-effect=\"non-scaling-stroke\"/>' +\n        '<line id=\"azHomeHoverLine\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"' + HH + '\" class=\"az-chart-hover\" opacity=\"0\"/>';\n      if (hY) {\n        var topVal = max / 1.12;\n        hY.innerHTML = '<span>' + fmt(topVal) + '</span><span>' + fmt(topVal / 2) + '</span><span>۰</span>';\n      }\n      if (hX) {\n        var idxs = [0, Math.floor((n - 1) * 0.33), Math.floor((n - 1) * 0.66), n - 1];\n        hX.innerHTML = idxs.map(function (ii) {\n          var d3 = new Date(view[ii].t);\n          return '<span dir=\"ltr\">' + faNum(String(d3.getHours()).padStart(2, '0') + ':' + String(d3.getMinutes()).padStart(2, '0')) + '</span>';\n        }).join('');\n      }\n      if (!hSvg.dataset.tipWired) {\n        hSvg.dataset.tipWired = '1';\n        var hTip = document.createElement('div');\n        hTip.className = 'az-chart-tip';\n        hSvg.parentNode.appendChild(hTip);\n        hSvg.addEventListener('pointermove', function (ev) {\n          var st = hSvg.__azState; if (!st) return;\n          var r = hSvg.getBoundingClientRect(); if (!r.width || !r.height) return;\n          var rel = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));\n          var idx = Math.max(0, Math.min(st.n - 1, Math.round(rel * (st.n - 1))));\n          var p = st.view[idx];\n          var hlEl = hSvg.querySelector('#azHomeHoverLine');\n          if (hlEl) { hlEl.setAttribute('x1', (idx * st.hsx).toFixed(1)); hlEl.setAttribute('x2', (idx * st.hsx).toFixed(1)); hlEl.setAttribute('opacity', '1'); }\n          var dt = new Date(p.t);\n          var hh = faNum(String(dt.getHours()).padStart(2, '0') + ':' + String(dt.getMinutes()).padStart(2, '0'));\n          hTip.innerHTML = '<div>' + hh + '</div><div><b dir=\"ltr\">' + fmt(p.down || 0) + '</b> دانلود · <b dir=\"ltr\">' + fmt(p.up || 0) + '</b> آپلود</div>';\n          hTip.style.left = Math.max(76, Math.min(r.width - 76, rel * r.width)) + 'px';\n          hTip.style.top = '28px';\n          hTip.classList.add('on');\n        });\n        hSvg.addEventListener('pointerleave', function () {\n          var hlEl = hSvg.querySelector('#azHomeHoverLine');\n          if (hlEl) hlEl.setAttribute('opacity', '0');\n          hTip.classList.remove('on');\n        });\n      }\n      hSvg.__azState = { view: view, n: n, hsx: hsx };\n      if (hEmpty) hEmpty.hidden = hasAny;\n    }\n  }\n  window.__bkChart = render;\n})();\n\n// --- Health, System Resources, Real Tests & Live Logs View ---\n(function () {\n  var $ = function (id) { return document.getElementById(id); };\n  if (!$('viewHealth')) return;\n  var API = API_ROOT + '/api/health';\n  var state = { data: null, results: null, busy: false, at: 0, logEngine: 'singbox' };\n\n  function scoreOf(d, results) {\n    if (!d) return null;\n    var tested = (results || []).filter(function (r) { return !r.skipped; });\n    if (!tested.length) return null; // Never show 100 / healthy when no config test has run!\n    var s = 100, w = (d.warnings || []).length;\n    s -= Math.min(48, w * 12);\n    var eng = (d.checks && d.checks.engines) || {};\n    if (!eng.singbox) s -= 20;\n    if (!eng.modernSingBox) s -= 8;\n    if (d.checks && d.checks.host && d.checks.host.local) s -= 10;\n    if (d.checks && d.checks.cert && d.checks.cert.daysLeft <= 7) s -= 6;\n    s = Math.max(0, Math.min(100, s));\n    var ok = tested.filter(function (r) { return r.ok; }).length;\n    s = Math.round(s * 0.6 + (ok / tested.length) * 40);\n    return Math.max(0, Math.min(100, s));\n  }\n  function paintScore(score) {\n    var ring = $('azhRing'), num = $('azhScoreNum'), lbl = $('azhScoreLbl'), exp = $('azhExplain');\n    var card = $('azhScoreCard') || document.querySelector('.azh-score');\n    if (score == null) {\n      azSetText('azhScoreNum', '—');\n      if (lbl) lbl.textContent = 'تست‌نشده';\n      if (exp) exp.textContent = 'هنوز تستی انجام نشده است. با «تست همه» شروع کنید تا امتیاز کیفیت محاسبه شود.';\n      if (ring) { ring.style.strokeDasharray = '326.73'; ring.style.strokeDashoffset = '326.73'; }\n      if (card) { card.classList.add('is-untested'); card.classList.remove('is-warn', 'is-bad'); }\n      azSetText('azNavHealth', '—');\n      return;\n    }\n    if (num) num.textContent = faNum(score);\n    if (lbl) lbl.textContent = score >= 80 ? 'سالم' : (score >= 55 ? 'نیاز به توجه' : 'دارای خطا');\n    if (exp) exp.textContent = '۶۰٪ از سلامت سرور و هشدارها + ۴۰٪ از نتیجه تست واقعی کانفیگ‌ها.';\n    if (ring) {\n      var C = 2 * Math.PI * 52;\n      ring.style.strokeDasharray = C.toFixed(2);\n      ring.style.strokeDashoffset = (C * (1 - score / 100)).toFixed(2);\n    }\n    if (card) {\n      card.classList.remove('is-untested');\n      card.classList.toggle('is-warn', score < 80 && score >= 55);\n      card.classList.toggle('is-bad', score < 55);\n    }\n    azSetText('azNavHealth', faNum(score));\n  }\n  function fact(label, value, tone, ltr) {\n    return '<div class=\"azh-fact\"' + (tone ? ' data-tone=\"' + tone + '\"' : '') + '>' +\n      '<span class=\"azh-fact-k\">' + escapeHtml(label) + '</span>' +\n      '<b class=\"azh-fact-v\"' + (ltr ? ' dir=\"ltr\"' : '') + '>' + escapeHtml(value) + '</b></div>';\n  }\n  function renderFacts(d) {\n    var box = $('azhFacts'); if (!box || !d) return;\n    var c = d.checks || {}, eng = c.engines || {}, q = d.quality || {}, cert = c.cert;\n    var sbTxt = eng.singbox ? (eng.singboxVersion && eng.singboxVersion !== '?' ? ('v' + eng.singboxVersion) : 'نامشخص') : 'اجرا نشده';\n    var xrTxt = eng.xray ? (eng.xrayVersion && eng.xrayVersion !== '?' ? ('v' + eng.xrayVersion) : 'نامشخص') : 'غیرفعال';\n    var html = '';\n    html += fact('هسته sing-box', sbTxt, eng.singbox ? (eng.singboxVersion ? 'ok' : 'warn') : 'bad', sbTxt.startsWith('v'));\n    html += fact('هسته Xray', xrTxt, eng.xray ? (eng.xrayVersion ? 'ok' : 'warn') : 'idle', xrTxt.startsWith('v'));\n    html += fact('کانفیگ‌های خروجی', faNum(q.total || 0) + ' (' + faNum(q.reality || 0) + ' Reality)', 'ok');\n    html += fact('نقاط Reality', faNum((d.reality || []).length), 'ok');\n    html += fact('DNS سرور', c.dns && c.dns.system && c.dns.system.ok ? (faNum(c.dns.system.ms) + ' ms') : 'نامشخص', c.dns && c.dns.system && c.dns.system.ok ? 'ok' : 'bad', !!(c.dns && c.dns.system && c.dns.system.ok));\n    if (cert) html += fact('گواهی TLS', faNum(cert.daysLeft) + ' روز مانده', cert.daysLeft <= 7 ? 'warn' : 'ok');\n    else html += fact('پورت عمومی', faNum(c.publicPort || 'نامشخص'), 'idle', true);\n    box.innerHTML = html;\n  }\n  function renderSystem(sys) {\n    var box = $('azhSystem'); if (!box || !sys) return;\n    var pct = sys.mem ? Math.min(100, Math.max(0, sys.mem.pct || 0)) : 0;\n    var memTone = pct >= 85 ? 'bad' : (pct >= 70 ? 'warn' : 'ok');\n    var loads = Array.isArray(sys.loadAvg) ? sys.loadAvg : (Array.isArray(sys.load) ? sys.load : []);\n    var loadTxt = loads.length ? (' · بار پردازنده: ' + faNum(Number(loads[0] || 0).toFixed(2))) : '';\n    box.innerHTML =\n      '<div class=\"az-sys-card\">' +\n        '<div class=\"az-sys-top\"><span>مصرف رم سرور</span><b>' + faNum(pct) + '٪</b></div>' +\n        '<div class=\"az-sys-bar ' + memTone + '\"><i style=\"width:' + pct + '%\"></i></div>' +\n        '<small dir=\"rtl\">' + bkFmtBytes(sys.mem ? sys.mem.used : 0) + ' از ' + bkFmtBytes(sys.mem ? sys.mem.total : 0) + '</small>' +\n      '</div>' +\n      '<div class=\"az-sys-card\">' +\n        '<div class=\"az-sys-top\"><span>پردازنده و حافظه پنل</span><b>' + faNum(sys.cpuCount || 1) + ' هسته</b></div>' +\n        '<small dir=\"rtl\">حافظه فعال: ' + bkFmtBytes(sys.proc ? sys.proc.heapUsed : 0) + ' · کل: ' + bkFmtBytes(sys.proc ? sys.proc.rss : 0) + loadTxt + '</small>' +\n      '</div>' +\n      '<div class=\"az-sys-card\">' +\n        '<div class=\"az-sys-top\"><span>محیط اجرا</span><b dir=\"ltr\">' + escapeHtml(sys.nodeVersion || 'نامشخص') + '</b></div>' +\n        '<small dir=\"rtl\"><span dir=\"ltr\">' + escapeHtml((sys.platform || '') + ' / ' + (sys.arch || '')) + '</span> · آپ‌تایم: ' + bkFmtUptime(sys.uptimeSec) + '</small>' +\n      '</div>';\n  }\n  function renderWarnings(d) {\n    var box = $('azhWarn'); if (!box) return;\n    var list = (d && d.warnings) || [], advice = (d && d.advisories) || [];\n    if (!list.length && !advice.length) { box.hidden = true; box.innerHTML = ''; return; }\n    box.hidden = false;\n    var html = '';\n    if (list.length) html += '<div class=\"azh-warn-head\"><b>' + faNum(list.length) + ' مورد نیازمند توجه</b></div><ul>' + list.map(function (w) { return '<li>' + escapeHtml(w) + '</li>'; }).join('') + '</ul>';\n    if (advice.length) html += '<div class=\"azh-advice-head\">پیشنهاد بهینه‌سازی</div><ul class=\"azh-advice\">' + advice.map(function (w) { return '<li>' + escapeHtml(w) + '</li>'; }).join('') + '</ul>';\n    box.classList.toggle('is-advice-only', !list.length);\n    box.innerHTML = html;\n  }\n  function isBenignLogLine(text) {\n    return /is deprecated|Please migrate|transport\\/internet\\/splithttp:\\s*failed to serve HTTP for XHTTP\\s*>\\s*http:\\s*Server closed|inbound\\/vless\\[vless-reality-in(?:-\\d+)?\\]:\\s*process connection from 127\\.0\\.0\\.1:\\d+:\\s*(?:EOF|connection reset by peer|TLS handshake:\\s*REALITY:\\s*processed invalid connection)/i.test(String(text || ''));\n  }\n  function renderEngineErrors(d) {\n    var box = $('azhEngineErrors'); if (!box) return;\n    var ee = (d && d.checks && d.checks.engineErrors) || {};\n    var items = [];\n    (ee.singbox || []).slice(-4).forEach(function (l) { items.push({ eng: 'sing-box', text: l }); });\n    (ee.xray || []).slice(-4).forEach(function (l) { items.push({ eng: 'xray', text: l }); });\n    items = items.filter(function (it) { return !isBenignLogLine(it.text); });\n    if (!items.length) { box.hidden = true; box.innerHTML = ''; return; }\n    box.hidden = false;\n    box.innerHTML = '<div class=\"azh-errors-head\"><b>آخرین خطاهای موتورها</b><small>خطوط ری‌لود عادی و پروب‌های لغوشده فیلتر شده‌اند</small></div>' +\n      items.slice(-5).map(function (it) {\n        return '<div class=\"azh-err-line\"><span class=\"azh-err-eng\" data-eng=\"' + escapeHtml(it.eng) + '\">' + escapeHtml(it.eng) + '</span><code dir=\"ltr\">' + escapeHtml(String(it.text).slice(0, 260)) + '</code></div>';\n      }).join('');\n  }\n  function pill(ok, text) {\n    var p = $('azhPill'); if (!p) return;\n    var dot = p.querySelector('.az-dot');\n    if (dot) { dot.classList.toggle('ok', !!ok); dot.classList.toggle('bad', !ok); dot.classList.remove('idle'); }\n    azSetText('azhPillText', text);\n  }\n  function renderRows(results) {\n    var body = $('azhRows'); if (!body) return;\n    if (!results || !results.length) { body.innerHTML = '<tr><td colspan=\"4\" class=\"azh-empty\">هنوز تستی اجرا نشده است.</td></tr>'; return; }\n    body.innerHTML = results.map(function (r) {\n      var skip = !!r.skipped, ok = !!r.ok;\n      var ms = ok ? faNum(r.ms) + ' ms' : '—';\n      var tone = skip ? 'idle' : (ok ? (r.ms < 400 ? 'ok' : r.ms < 900 ? 'warn' : 'bad') : 'bad');\n      var badge = skip\n        ? '<span class=\"azh-state skip\" title=\"' + escapeHtml(r.error || '') + '\">رد شده</span>'\n        : (ok ? '<span class=\"azh-state ok\">متصل</span>' : '<span class=\"azh-state bad\" title=\"' + escapeHtml(r.error || '') + '\">' + escapeHtml(String(r.error || 'ناموفق').slice(0, 42)) + '</span>');\n      return '<tr class=\"' + ((!ok && !skip) ? 'is-bad' : '') + '\">' +\n        '<td class=\"azh-name\" title=\"' + escapeHtml(r.name) + '\">' + escapeHtml(String(r.name || '').replace(/^.*?-\\s*/, '')) + '</td>' +\n        '<td><span class=\"azh-proto\">' + escapeHtml(r.type || '') + '</span></td>' +\n        '<td dir=\"ltr\"><span class=\"azh-ms\" data-tone=\"' + tone + '\">' + ms + '</span></td>' +\n        '<td>' + badge + '</td></tr>';\n    }).join('');\n  }\n  function renderFoot() {\n    var box = $('azhFoot'); if (!box) return;\n    var bits = [];\n    if (state.at) bits.push('آخرین تست: ' + new Date(state.at).toLocaleTimeString('fa-IR'));\n    var tested = (state.results || []).filter(function (r) { return !r.skipped; });\n    if (tested.length) bits.push(faNum(tested.filter(function (r) { return r.ok; }).length) + ' از ' + faNum(tested.length) + ' کانفیگ متصل');\n    box.textContent = bits.join(' · ');\n  }\n  async function loadSystem() {\n    try { var s = await bkFetchJson(API_ROOT + '/api/system'); if (s && s.system) renderSystem(s.system); } catch (_) {}\n  }\n  var lastLogLines = [], logLevel = 'all', logsPaused = false;\n  function paintLogs() {\n    var box = $('azLogBox'); if (!box) return;\n    azSetText('azLogTitle', state.logEngine === 'xray' ? 'xray.log' : 'sing-box.log');\n    if (!lastLogLines.length) {\n      box.textContent = 'فایل لاگ ' + state.logEngine + ' خالی است یا هنوز ایجاد نشده.';\n      return;\n    }\n    var qLog = (document.getElementById('azLogSearch')?.value || '').trim().toLowerCase();\n    var filtered = lastLogLines.filter(function (line) {\n      if (qLog && String(line).toLowerCase().indexOf(qLog) < 0) return false;\n      if (logLevel === 'err') return /FATAL|ERROR|panic|failed/i.test(line) && !isBenignLogLine(line);\n      if (logLevel === 'warn') return /WARN|FATAL|ERROR|panic|failed/i.test(line) && !isBenignLogLine(line);\n      return true;\n    });\n    if (!filtered.length) { box.textContent = 'موردی با این فیلتر پیدا نشد.'; return; }\n    box.innerHTML = filtered.map(function (line) {\n      var cls = (!isBenignLogLine(line) && /FATAL|ERROR|panic|failed/i.test(line)) ? 'err' : ((!isBenignLogLine(line) && /WARN/i.test(line)) ? 'warn' : (/INFO/i.test(line) ? 'info' : ''));\n      return cls ? '<span class=\"' + cls + '\">' + escapeHtml(line) + '</span>' : escapeHtml(line);\n    }).join('\\n');\n    if (!logsPaused) box.scrollTop = box.scrollHeight;\n  }\n  async function loadLogs(force) {\n    if (logsPaused && !force) return;\n    var box = $('azLogBox'); if (!box) return;\n    try {\n      var d = await bkFetchJson(API_ROOT + '/api/logs?lines=180');\n      var rec = d && d[state.logEngine];\n      lastLogLines = (rec && rec.exists && Array.isArray(rec.lines)) ? rec.lines : [];\n      paintLogs();\n    } catch (err) { box.textContent = 'خطا در خواندن لاگ: ' + (err.message || ''); }\n  }\n  $('azLogSearch')?.addEventListener('input', paintLogs);\n  $('azLogPause')?.addEventListener('click', function () {\n    logsPaused = !logsPaused;\n    this.setAttribute('aria-pressed', logsPaused ? 'true' : 'false');\n    this.textContent = logsPaused ? 'ادامه زنده' : 'توقف زنده';\n    showToast(logsPaused ? 'به‌روزرسانی زنده لاگ متوقف شد.' : 'به‌روزرسانی زنده لاگ ادامه یافت.', 'info');\n    if (!logsPaused) loadLogs(true);\n  });\n  $('azLogLevel')?.addEventListener('click', function (e) {\n    var b = e.target.closest('button[data-lvl]'); if (!b) return;\n    logLevel = b.getAttribute('data-lvl') || 'all';\n    document.querySelectorAll('#azLogLevel button').forEach(function (x) { x.classList.toggle('on', x === b); });\n    paintLogs();\n  });\n  $('azLogCopy')?.addEventListener('click', function () {\n    if (!lastLogLines.length) { showToast('لاگی برای کپی نیست', 'warn'); return; }\n    copyTextToClipboard(lastLogLines.join('\\n'), 'لاگ ' + state.logEngine + ' کپی شد');\n  });\n  $('azLogDownload')?.addEventListener('click', function () {\n    if (!lastLogLines.length) { showToast('لاگی برای دانلود نیست', 'warn'); return; }\n    var blob = new Blob([lastLogLines.join('\\n')], { type: 'text/plain;charset=utf-8' });\n    var a = document.createElement('a');\n    a.href = URL.createObjectURL(blob);\n    a.download = (state.logEngine === 'xray' ? 'xray' : 'sing-box') + '.log';\n    document.body.appendChild(a); a.click(); document.body.removeChild(a);\n    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);\n    showToast('فایل لاگ دانلود شد', 'ok');\n  });\n  async function load() {\n    try {\n      var d = await bkFetchJson(API);\n      state.data = d;\n      if (Array.isArray(d.results) && d.results.length && !state.results) {\n        state.results = d.results; state.at = d.probeAt || Date.now();\n        renderRows(state.results); renderFoot();\n      }\n      var sc = scoreOf(d, state.results);\n      renderFacts(d); renderWarnings(d); renderEngineErrors(d); paintScore(sc);\n      if (sc == null) pill(true, 'تست‌نشده');\n      else pill(!!d.ok && sc >= 80, sc >= 80 ? 'سالم' : 'نیاز به توجه');\n    } catch (_) { pill(false, 'اتصال به سرور برقرار نشد'); paintScore(0); }\n    loadSystem();\n  }\n  async function runTests() {\n    if (state.busy) return; state.busy = true;\n    var btn = $('azhRun'); if (btn) { btn.disabled = true; btn.classList.add('is-loading'); }\n    var body = $('azhRows'); if (body) body.innerHTML = '<tr><td colspan=\"4\" class=\"azh-empty\"><span class=\"az-skel\"></span> در حال تست واقعی کانفیگ‌ها…</td></tr>';\n    try {\n      var d = await bkFetchJson(API + '/test', { method: 'POST', body: {} });\n      state.results = d.results || []; state.at = d.at || Date.now();\n      renderRows(state.results); renderFoot(); paintScore(scoreOf(state.data, state.results));\n      var tested = state.results.filter(function (x) { return !x.skipped; });\n      var ok = tested.filter(function (x) { return x.ok; }).length;\n      showToast(faNum(ok) + ' از ' + faNum(tested.length) + ' کانفیگ متصل شد', ok === tested.length && tested.length > 0 ? 'ok' : 'warn');\n      if (window.__bkReloadGate) window.__bkReloadGate();\n    } catch (err) {\n      if (body) body.innerHTML = '<tr><td colspan=\"4\" class=\"azh-empty\">تست انجام نشد؛ دوباره تلاش کن.</td></tr>';\n      showToast(err.message || 'تست کانفیگ‌ها ناموفق بود', 'bad');\n    }\n    state.busy = false; if (btn) { btn.disabled = false; btn.classList.remove('is-loading'); }\n  }\n  $('azhRun')?.addEventListener('click', runTests);\n  $('azhRefresh')?.addEventListener('click', function () { load(); loadLogs(); });\n  $('azhRestartBtn')?.addEventListener('click', async function () {\n    var b = $('azhRestartBtn'); b.disabled = true;\n    try { await bkFetchJson(API_ROOT + '/api/engines/restart', { method: 'POST', body: {} }); showToast('موتورها مجدداً بارگذاری شدند', 'ok'); load(); }\n    catch (err) { showToast(err.message || 'خطا', 'bad'); }\n    b.disabled = false;\n  });\n  $('azLogEngine')?.addEventListener('click', function (e) {\n    var b = e.target.closest('button[data-log]'); if (!b) return;\n    state.logEngine = b.getAttribute('data-log');\n    document.querySelectorAll('#azLogEngine button').forEach(function (x) { x.classList.toggle('on', x === b); });\n    loadLogs();\n  });\n  $('azLogRefresh')?.addEventListener('click', function () { loadLogs(true); });\n  window.addEventListener('hashchange', function () { if (/health|quality|status|logs/.test(window.location.hash)) { load(); loadLogs(); } });\n  (function schedule() {\n    setTimeout(async function () {\n      if ($('viewHealth').classList.contains('active') && document.visibilityState === 'visible') { await load(); if (!logsPaused) await loadLogs(); }\n      schedule();\n    }, 30000);\n  })();\n  load();\n})();\n\n\n/* AZ local enhancements */\n/* AZ Panel local enhancements. Kept separate so the embedded bundle remains a safe fallback. */\n(function () {\n  'use strict';\n\n  function syncDirtyBar() {\n    var bar = document.getElementById('azDirtyBar');\n    if (!bar) return;\n    var open = bar.classList.contains('open');\n    bar.hidden = !open;\n    bar.setAttribute('aria-hidden', open ? 'false' : 'true');\n    bar.querySelectorAll('button, a, input, select, textarea').forEach(function (el) {\n      if (!open) {\n        if (!el.hasAttribute('data-az-prev-tabindex')) el.setAttribute('data-az-prev-tabindex', el.getAttribute('tabindex') || '');\n        el.setAttribute('tabindex', '-1');\n      } else if (el.hasAttribute('data-az-prev-tabindex')) {\n        var prev = el.getAttribute('data-az-prev-tabindex');\n        if (prev) el.setAttribute('tabindex', prev); else el.removeAttribute('tabindex');\n        el.removeAttribute('data-az-prev-tabindex');\n      }\n    });\n  }\n\n  function markDirty(scope) {\n    if (window.__bkDirty && typeof window.__bkDirty.set === 'function') window.__bkDirty.set(scope, true);\n  }\n\n  function setValue(id, value) {\n    var el = document.getElementById(id);\n    if (!el) return;\n    el.value = String(value);\n    el.dispatchEvent(new Event('input', { bubbles: true }));\n    el.dispatchEvent(new Event('change', { bubbles: true }));\n  }\n\n  function setChecked(id, value) {\n    var el = document.getElementById(id);\n    if (!el) return;\n    el.checked = !!value;\n    el.dispatchEvent(new Event('change', { bubbles: true }));\n  }\n\n  function setProtocols(keys) {\n    document.querySelectorAll('#azpEnableGrid [data-pen]').forEach(function (el) {\n      var key = el.getAttribute('data-pen');\n      if (Object.prototype.hasOwnProperty.call(keys, key)) {\n        el.checked = !!keys[key];\n        el.dispatchEvent(new Event('change', { bubbles: true }));\n      }\n    });\n  }\n\n  function applyPreset(name, button) {\n    var presets = {\n      balanced: {\n        reality: true, vlessXhttp: true, vlessWsTls: true, vmessWsTls: true,\n        trojanWsTls: true, vlessGrpcTls: true, vlessWs: true, vmessWs: true,\n        trojanWs: true, vlessGrpc: true\n      },\n      compatibility: {\n        reality: true, vlessXhttp: true, vlessWsTls: true, vmessWsTls: true,\n        trojanWsTls: true, vlessGrpcTls: true, vlessWs: true, vmessWs: true,\n        trojanWs: true, vlessGrpc: true\n      },\n      stealth: {\n        reality: true, vlessXhttp: true, vlessWsTls: true,\n        vlessGrpcTls: true, vlessWs: false, vmessWs: false, trojanWs: false,\n        vlessGrpc: false, vmessWsTls: false, trojanWsTls: false\n      }\n    };\n    var p = presets[name];\n    if (!p) return;\n    setProtocols(p);\n    setChecked('azpFragEnabled', name !== 'compatibility');\n    setChecked('azpNoiseEnabled', false);\n    setValue('azpFragPackets', 'tlshello');\n    setValue('azpFragLength', name === 'stealth' ? '80-180' : '100-200');\n    setValue('azpFragInterval', name === 'stealth' ? '8-18' : '10-20');\n    setValue('azpXhttpMode', 'packet-up');\n    setChecked('azpXhttpXmux', true);\n    setChecked('azpXhttpNoGrpc', false);\n    setChecked('azpMuxEnabled', true);\n    setChecked('azpMuxPadding', true);\n    setChecked('azpTfo', true);\n    setChecked('azpMptcp', false);\n    setChecked('azpEncOnly', true);\n    setValue('azpDnsMode', 'doh');\n    setValue('azpServerDns', 'local');\n    setValue('azpRoutingMode', name === 'compatibility' ? 'global' : 'private-bypass');\n    setChecked('azpBlockQuic', name === 'stealth');\n    markDirty('protocols');\n    document.querySelectorAll('.az-enhance-toolbar .az-btn[data-preset]').forEach(function (el) { el.classList.toggle('is-selected', el === button); });\n    var status = document.querySelector('.az-enhance-status');\n    if (status) status.textContent = name === 'stealth'\n      ? 'پروفایل ضد DPI آماده شد؛ قبل از ذخیره SNI و Reality را بررسی کن.'\n      : (name === 'compatibility' ? 'پروفایل سازگاری کلاینت‌ها آماده شد.' : 'پروفایل متعادل و پیشنهادی آماده شد.');\n  }\n\n  function mountProtocolPresets() {\n    var view = document.getElementById('viewProtocols');\n    var tabs = document.getElementById('azpTabs');\n    if (!view || !tabs || document.getElementById('azProtocolPresets')) return;\n    var wrap = document.createElement('div');\n    wrap.id = 'azProtocolPresets';\n    wrap.className = 'az-enhance-toolbar';\n    wrap.innerHTML = '<div class=\"az-enhance-toolbar__copy\"><b>پروفایل‌های آماده قدرت کانفیگ</b><small>تنظیم سریع برای تعادل، سازگاری یا مقاومت بیشتر</small></div>' +\n      '<div class=\"az-enhance-toolbar__actions\">' +\n        '<button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-preset=\"balanced\">پیشنهادی</button>' +\n        '<button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-preset=\"compatibility\">سازگاری</button>' +\n        '<button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-preset=\"stealth\">ضد DPI</button>' +\n      '</div><div class=\"az-enhance-status\" aria-live=\"polite\"></div>';\n    tabs.insertAdjacentElement('afterend', wrap);\n    wrap.addEventListener('click', function (e) {\n      var button = e.target.closest('button[data-preset]');\n      if (button) applyPreset(button.getAttribute('data-preset'), button);\n    });\n  }\n\n  function enhanceAccessibility() {\n    document.querySelectorAll('#azSwatches .az-swatch').forEach(function (el) {\n      if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', el.getAttribute('title') || 'رنگ پنل');\n    });\n  }\n\n  function boot() {\n    syncDirtyBar();\n    mountProtocolPresets();\n    enhanceAccessibility();\n    var bar = document.getElementById('azDirtyBar');\n    if (bar && window.MutationObserver) new MutationObserver(syncDirtyBar).observe(bar, { attributes: true, attributeFilter: ['class'] });\n    window.addEventListener('hashchange', function () { syncDirtyBar(); mountProtocolPresets(); enhanceAccessibility(); });\n  }\n\n  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);\n  else boot();\n})();\n\n/* User insight strip & quick filters are now rendered directly inside panel-app.js\n   from the single authoritative /api/users poll to eliminate duplicate requests. */\n\n/* ==========================================================================\n   AZ PANEL v3 — Core Updates UI, User Detail Sheet, Top Consumers & Alerts\n   ========================================================================== */\n(function () {\n  'use strict';\n  var seg = (window.location.pathname || '').split('/').filter(Boolean)[0] || 'az';\n  var API_ROOT = '/' + seg;\n  var faD = '۰۱۲۳۴۵۶۷۸۹';\n  function faNum(x) { return String(x == null ? '' : x).replace(/[0-9]/g, function (d) { return faD[d]; }); }\n  function esc(x) { return String(x == null ? '' : x).replace(/[&<>\"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', \"'\": '&#39;' }[c]); }); }\n  function fmtB(bytes) {\n    var b = Number(bytes) || 0, u = ['بایت', 'کیلوبایت', 'مگابایت', 'گیگابایت', 'ترابایت'], i = 0;\n    while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }\n    return faNum(i === 0 ? b.toFixed(0) : b.toFixed(b >= 100 ? 0 : b >= 10 ? 1 : 2)) + ' ' + u[i];\n  }\n  async function reqJson(url, opts) {\n    var o = opts || {};\n    var headers = Object.assign({ 'X-BK-Req': '1' }, o.headers || {});\n    if (o.body !== undefined) headers['Content-Type'] = 'application/json';\n    var res = await fetch(url, {\n      method: o.method || (o.body !== undefined ? 'POST' : 'GET'),\n      credentials: 'same-origin',\n      headers: headers,\n      body: o.body !== undefined ? JSON.stringify(o.body) : undefined\n    });\n    var j = await res.json().catch(function () { return {}; });\n    if (!res.ok) throw new Error(j.error || ('خطای سرور (' + res.status + ')'));\n    return j;\n  }\n  function notify(msg, tone) {\n    if (typeof window.showToast === 'function') { window.showToast(msg, tone || 'info'); return; }\n    var el = document.getElementById('bkToast');\n    if (el) { el.textContent = msg; el.className = 'cinema-toast show ' + (tone || 'info'); setTimeout(function () { el.classList.remove('show'); }, 2600); }\n  }\n\n  /* ---------- Core Updates (Section 7.1) ---------- */\n  var corePoll = null;\n  var lastCoreData = null;\n\n  function renderCores(d) {\n    lastCoreData = d;\n    var grid = document.getElementById('azCoresGrid');\n    var meta = document.getElementById('azCoresMeta');\n    var prog = document.getElementById('azCoresProgress');\n    var hist = document.getElementById('azCoresHistory');\n    if (!grid || !d) return;\n\n    if (meta) {\n      meta.textContent = d.lastCheckAt\n        ? ('آخرین بررسی: ' + new Date(d.lastCheckAt).toLocaleString('fa-IR') + (d.lastCheckError ? ' · خطا در برخی منابع' : ''))\n        : 'هنوز بررسی انجام نشده است. روی «بررسی به‌روزرسانی» کلیک کنید.';\n    }\n    if (prog) {\n      var p = d.progress || {};\n      if (p.active || p.step === 'failed' || p.step === 'done') {\n        prog.hidden = false;\n        prog.className = 'azc-prog' + (p.step === 'failed' ? ' is-err' : '');\n        prog.textContent = p.message || '';\n      } else {\n        prog.hidden = true;\n      }\n    }\n\n    grid.innerHTML = (d.cores || []).map(function (c) {\n      var opts = (c.releases || []).map(function (r) {\n        var lbl = 'v' + r.version + (r.prerelease ? ' (آزمایشی)' : '') + (r.version === c.installed ? ' — فعلی' : '');\n        return '<option value=\"' + esc(r.version) + '\"' + (r.version === c.latestStable ? ' selected' : '') + '>' + esc(lbl) + '</option>';\n      }).join('');\n      var instTxt = c.installed ? ('v' + c.installed) : 'نامشخص';\n      var latTxt = c.latestStable ? ('v' + c.latestStable) : 'نامشخص';\n      var badge = c.updateAvailable\n        ? '<span class=\"az-tag az-tag--accent\">نسخه جدید</span>'\n        : '<span class=\"az-tag az-tag--muted\">به‌روز</span>';\n      var au = c.autoUpdate || { enabled: false, windowStart: '03:00', windowEnd: '05:00' };\n      return '<article class=\"azc-card\" data-core=\"' + esc(c.id) + '\">' +\n        '<div class=\"azc-head\"><div><h4>' + esc(c.label) + '</h4><p>' + esc(c.desc) + '</p></div>' + badge + '</div>' +\n        '<div class=\"azc-vers\">' +\n          '<div class=\"azc-ver\"><span>نسخه نصب‌شده</span><b dir=\"ltr\">' + esc(instTxt) + '</b></div>' +\n          '<div class=\"azc-ver\"><span>آخرین نسخه پایدار</span><b dir=\"ltr\">' + esc(latTxt) + '</b></div>' +\n        '</div>' +\n        (opts\n          ? '<div style=\"display:flex;gap:8px;flex-wrap:wrap;align-items:center\">' +\n              '<select class=\"azc-ver-sel\" data-core-sel=\"' + esc(c.id) + '\" style=\"flex:1;height:40px;padding-inline:10px\" dir=\"ltr\">' + opts + '</select>' +\n              '<button type=\"button\" class=\"az-btn az-btn--primary az-btn--sm\" data-core-install=\"' + esc(c.id) + '\"' + (d.busy ? ' disabled' : '') + '>' + (c.updateAvailable ? ('به‌روزرسانی به v' + esc(c.latestStable)) : 'نصب نسخه') + '</button>' +\n            '</div>'\n          : '<small style=\"color:var(--ink-2)\">برای مشاهده نسخه‌های رسمی، «بررسی به‌روزرسانی» را بزنید.</small>') +\n        '<div style=\"display:flex;gap:10px;align-items:center;justify-content:space-between;font-size:13px\">' +\n          '<a href=\"' + esc(c.latestNotesUrl || '#') + '\" target=\"_blank\" rel=\"noopener\" class=\"az-card-link\">یادداشت انتشار ←</a>' +\n        '</div>' +\n        '<div class=\"azc-auto\">' +\n          '<label style=\"display:flex;align-items:center;gap:8px;cursor:pointer\"><input type=\"checkbox\" data-core-auto=\"' + esc(c.id) + '\"' + (au.enabled ? ' checked' : '') + '><span>به‌روزرسانی خودکار (فقط پایدار)</span></label>' +\n          '<div style=\"display:flex;gap:6px;align-items:center\" dir=\"ltr\">' +\n            '<input type=\"time\" data-core-ws=\"' + esc(c.id) + '\" value=\"' + esc(au.windowStart || '03:00') + '\" style=\"height:34px;padding-inline:8px\">' +\n            '<span>–</span>' +\n            '<input type=\"time\" data-core-we=\"' + esc(c.id) + '\" value=\"' + esc(au.windowEnd || '05:00') + '\" style=\"height:34px;padding-inline:8px\">' +\n          '</div>' +\n        '</div>' +\n      '</article>';\n    }).join('');\n\n    if (hist) {\n      var list = d.history || [];\n      if (!list.length) {\n        hist.innerHTML = '<tr><td colspan=\"5\" style=\"color:var(--ink-2)\">هنوز به‌روزرسانی ثبت نشده است.</td></tr>';\n      } else {\n        hist.innerHTML = list.map(function (h) {\n          var st = h.ok ? 'موفق' : (h.rolledBack ? 'ناموفق · بازگشت خودکار' : 'ناموفق');\n          return '<tr><td><b>' + esc(h.core) + '</b></td><td dir=\"ltr\">' + esc((h.fromVersion || '—') + ' → ' + h.toVersion) + '</td><td>' + esc(st) + '</td><td>' + esc(h.message || '') + '</td><td>' + esc(h.at ? new Date(h.at).toLocaleString('fa-IR') : '') + '</td></tr>';\n        }).join('');\n      }\n    }\n\n    var pendingAlerts = (d.cores || []).filter(function (c) { return c.updateAvailable; }).map(function (c) {\n      return { id: c.id, name: 'هسته ' + c.label, reason: 'نسخه جدید v' + c.latestStable + ' موجود است', act: 'cores', tone: 'info' };\n    });\n    window.__bkPendingCoreAlerts = pendingAlerts;\n    if (window.__bkShell && typeof window.__bkShell.setAlerts === 'function') {\n      window.__bkShell.setAlerts(window.__bkLastBaseAlerts || []);\n    }\n\n    if (d.busy && !corePoll) {\n      corePoll = setInterval(function () { loadCores(false); }, 2500);\n    } else if (!d.busy && corePoll) {\n      clearInterval(corePoll); corePoll = null;\n    }\n  }\n\n  async function loadCores(silent) {\n    try {\n      var d = await reqJson(API_ROOT + '/api/cores');\n      renderCores(d);\n    } catch (err) {\n      if (!silent) notify(err.message || 'خواندن وضعیت هسته‌ها ناموفق بود.', 'bad');\n    }\n  }\n\n  document.addEventListener('click', async function (e) {\n    var coreTab = e.target.closest('#azbTabs button[data-btab=\"cores\"]');\n    if (coreTab) { loadCores(true); return; }\n\n    if (e.target.closest('#azCoresCheckBtn')) {\n      var cb = document.getElementById('azCoresCheckBtn');\n      cb.disabled = true; cb.textContent = 'در حال بررسی…';\n      try {\n        var d = await reqJson(API_ROOT + '/api/cores/check', { method: 'POST', body: {} });\n        renderCores(d);\n        notify(d.pendingCount > 0 ? (faNum(d.pendingCount) + ' به‌روزرسانی جدید پیدا شد.') : 'همه هسته‌ها به‌روز هستند.', 'ok');\n      } catch (err) { notify(err.message || 'بررسی ناموفق بود.', 'bad'); }\n      cb.disabled = false; cb.textContent = 'بررسی به‌روزرسانی';\n      return;\n    }\n\n    var inst = e.target.closest('button[data-core-install]');\n    if (inst) {\n      var cid = inst.getAttribute('data-core-install');\n      var sel = document.querySelector('select[data-core-sel=\"' + cid + '\"]');\n      var ver = sel ? sel.value : '';\n      if (!ver) return;\n      if (!window.confirm('آیا هسته ' + cid + ' به نسخه v' + ver + ' تغییر یابد؟\\n\\nراه‌اندازی مجدد این هسته باعث قطع کوتاه اتصال کاربران می‌شود. پیش از تعویض، SHA-256 و کانفیگ تست می‌شود و در صورت خطا، نسخه قبلی به‌طور خودکار بازمی‌گردد.')) return;\n      try {\n        var r = await reqJson(API_ROOT + '/api/cores/install', { method: 'POST', body: { core: cid, version: ver } });\n        renderCores(r);\n        notify('فرآیند نصب شروع شد؛ پیشرفت را اینجا ببینید.', 'info');\n        if (!corePoll) corePoll = setInterval(function () { loadCores(true); }, 2000);\n      } catch (err) { notify(err.message || 'شروع به‌روزرسانی ناموفق بود.', 'bad'); }\n      return;\n    }\n\n    var attnCore = e.target.closest('button[data-attn-act=\"cores\"]');\n    if (attnCore) {\n      window.location.hash = '#/cores';\n      return;\n    }\n  });\n\n  document.addEventListener('change', async function (e) {\n    var auto = e.target.closest('[data-core-auto],[data-core-ws],[data-core-we]');\n    if (!auto) return;\n    var cid = auto.getAttribute('data-core-auto') || auto.getAttribute('data-core-ws') || auto.getAttribute('data-core-we');\n    var cb = document.querySelector('[data-core-auto=\"' + cid + '\"]');\n    var ws = document.querySelector('[data-core-ws=\"' + cid + '\"]');\n    var we = document.querySelector('[data-core-we=\"' + cid + '\"]');\n    try {\n      await reqJson(API_ROOT + '/api/cores/settings', {\n        method: 'POST',\n        body: { core: cid, enabled: !!(cb && cb.checked), windowStart: ws ? ws.value : '03:00', windowEnd: we ? we.value : '05:00' }\n      });\n      notify('تنظیمات به‌روزرسانی خودکار ذخیره شد.', 'ok');\n    } catch (err) { notify(err.message || 'ذخیره ناموفق بود.', 'bad'); }\n  });\n\n  /* ---------- Top Consumers inside Traffic View ---------- */\n  async function loadTopConsumers() {\n    var box = document.getElementById('azTopUsersList');\n    if (!box) return;\n    try {\n      var d = await reqJson(API_ROOT + '/api/users');\n      var users = (d && d.users) || [];\n      var sorted = users.slice().sort(function (a, b) { return (b.usedBytes || 0) - (a.usedBytes || 0); }).slice(0, 6);\n      if (!sorted.length || !(sorted[0].usedBytes > 0)) {\n        box.innerHTML = '<p class=\"az-card-sub\">هنوز مصرفی برای کاربران ثبت نشده است.</p>';\n        return;\n      }\n      var maxB = Math.max(1, sorted[0].usedBytes || 1);\n      box.innerHTML = sorted.map(function (u, i) {\n        var pct = Math.max(4, Math.round(((u.usedBytes || 0) / maxB) * 100));\n        return '<div class=\"az-top-user\">' +\n          '<b style=\"min-width:24px;color:var(--ink-2)\">' + faNum(i + 1) + '</b>' +\n          '<span style=\"min-width:120px;font-weight:700\">' + esc(u.name || '') + '</span>' +\n          '<div class=\"az-top-user-bar\"><i style=\"width:' + pct + '%\"></i></div>' +\n          '<b style=\"min-width:86px;text-align:left\">' + fmtB(u.usedBytes || 0) + '</b>' +\n        '</div>';\n      }).join('');\n    } catch (_) {\n      box.innerHTML = '<p class=\"az-card-sub\">بارگذاری فهرست پرمصرف‌ترین کاربران ممکن نشد.</p>';\n    }\n  }\n\n  /* ---------- User Detail Side Sheet ---------- */\n  function closeDetailSheet() {\n    var s = document.getElementById('azuDetailSheet');\n    var bd = document.getElementById('azuDetailBackdrop');\n    if (s) s.hidden = true;\n    if (bd) bd.hidden = true;\n    document.body.classList.remove('az-sheet-open');\n  }\n  async function openUserDetailByName(name) {\n    var s = document.getElementById('azuDetailSheet');\n    var bd = document.getElementById('azuDetailBackdrop');\n    var body = document.getElementById('azuDetailBody');\n    if (!s || !body) return;\n    try {\n      var d = await reqJson(API_ROOT + '/api/users');\n      var u = ((d && d.users) || []).find(function (x) { return x.name === name; });\n      if (!u) return;\n      document.getElementById('azuDetailTitle').textContent = u.name || 'جزئیات کاربر';\n      document.getElementById('azuDetailSub').textContent = u.active ? 'اشتراک فعال است' : (u.expired ? 'منقضی شده' : (u.overQuota ? 'حجم تمام شده' : 'غیرفعال'));\n      var qrImg = API_ROOT + '/api/qr?text=' + encodeURIComponent(u.subUrl || '');\n      body.innerHTML =\n        '<div class=\"azu-detail-qr\">' +\n          '<div><img src=\"' + esc(qrImg) + '\" alt=\"کد QR اشتراک\" width=\"168\" height=\"168\"></div>' +\n          '<small style=\"color:var(--ink-2)\">اسکن با Hiddify، v2rayNG یا Streisand</small>' +\n        '</div>' +\n        '<div class=\"azu-detail-grid\">' +\n          '<div class=\"azu-detail-box\"><span>مصرف‌شده</span><b>' + fmtB(u.usedBytes || 0) + '</b></div>' +\n          '<div class=\"azu-detail-box\"><span>باقی‌مانده</span><b>' + (u.quotaBytes > 0 ? fmtB(u.remainingBytes || 0) : 'نامحدود') + '</b></div>' +\n          '<div class=\"azu-detail-box\"><span>تاریخ انقضا</span><b>' + esc(u.expiresAtJalali || 'نامحدود') + '</b></div>' +\n          '<div class=\"azu-detail-box\"><span>اتصال زنده</span><b>' + faNum(u.live || 0) + '</b></div>' +\n        '</div>' +\n        '<button type=\"button\" class=\"az-btn az-btn--primary\" data-det-copy=\"' + esc(u.subUrl || '') + '\">کپی لینک اشتراک</button>' +\n        '<div class=\"azu-detail-acts\">' +\n          '<a class=\"az-btn az-btn--soft az-btn--sm\" style=\"justify-content:center;text-decoration:none\" href=\"' + esc(u.pageUrl || '#') + '\" target=\"_blank\" rel=\"noopener\">باز کردن صفحه کاربر</a>' +\n          '<button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm\" data-det-copy=\"' + esc(u.pageUrl || '') + '\">کپی لینک صفحه</button>' +\n          '<button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm\" data-det-act=\"addd\" data-id=\"' + esc(u.id) + '\">تمدید ۳۰ روز</button>' +\n          '<button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm\" data-det-act=\"addq\" data-id=\"' + esc(u.id) + '\">افزودن ۱۰ گیگ</button>' +\n        '</div>';\n      s.hidden = false; if (bd) bd.hidden = false;\n      document.body.classList.add('az-sheet-open');\n    } catch (_) {}\n  }\n\n  document.getElementById('azuDetailCloseBtn')?.addEventListener('click', closeDetailSheet);\n  document.getElementById('azuDetailBackdrop')?.addEventListener('click', closeDetailSheet);\n  document.getElementById('azuDetailBody')?.addEventListener('click', async function (e) {\n    var cp = e.target.closest('button[data-det-copy]');\n    if (cp) {\n      try { await navigator.clipboard.writeText(cp.getAttribute('data-det-copy') || ''); notify('لینک کپی شد. حالا برنامه را باز کنید و آن را اضافه کنید.', 'ok'); }\n      catch (_) { notify('مشکلی پیش آمد. لینک را دستی کپی کنید.', 'warn'); }\n      return;\n    }\n    var ac = e.target.closest('button[data-det-act]');\n    if (ac) {\n      var id = ac.getAttribute('data-id'), act = ac.getAttribute('data-det-act');\n      ac.disabled = true;\n      try {\n        await reqJson(API_ROOT + '/api/users/update', { method: 'POST', body: act === 'addd' ? { id: id, extendDays: 30 } : { id: id, addQuotaGb: 10 } });\n        notify(act === 'addd' ? 'اشتراک ۳۰ روز تمدید شد.' : '۱۰ گیگابایت اضافه شد.', 'ok');\n        closeDetailSheet();\n        if (window.__bkReloadUsers) window.__bkReloadUsers();\n        else location.reload();\n      } catch (err) { notify(err.message || 'خطا', 'bad'); ac.disabled = false; }\n    }\n  });\n  document.getElementById('azuList')?.addEventListener('click', function (e) {\n    if (e.target.closest('button, a, input, label, .azu-menu, .azu-menu-wrap')) return;\n    var card = e.target.closest('.azu-card');\n    if (!card) return;\n    var nmEl = card.querySelector('.azu-identity .nm');\n    if (!nmEl) return;\n    var rawName = (nmEl.childNodes[0] && nmEl.childNodes[0].textContent || nmEl.textContent || '').trim();\n    if (rawName) openUserDetailByName(rawName);\n  });\n\n  /* ---------- Dashboard range switcher visual hook ---------- */\n  document.getElementById('homeChartRange')?.addEventListener('click', function (e) {\n    var b = e.target.closest('button[data-hrange]'); if (!b) return;\n    document.querySelectorAll('#homeChartRange button').forEach(function (x) { x.classList.toggle('on', x === b); });\n    var meta = document.getElementById('homeChartMeta');\n    var r = b.getAttribute('data-hrange');\n    if (meta) {\n      meta.textContent = r === 'month' ? 'نمای ترافیک ماه جاری · واحد: بایت / مگابایت / گیگابایت'\n        : (r === 'day' ? 'نمای ترافیک امروز · واحد: بایت / مگابایت / گیگابایت'\n        : 'روند ۲۴ ساعت گذشته · واحد: بایت / مگابایت / گیگابایت');\n    }\n  });\n\n  /* ---------- Boot ---------- */\n  function v3Boot() {\n    if (/usage|traffic/.test(location.hash)) loadTopConsumers();\n    if (/cores/.test(location.hash)) loadCores(true);\n    window.addEventListener('hashchange', function () {\n      if (/usage|traffic/.test(location.hash)) loadTopConsumers();\n      if (/cores/.test(location.hash)) loadCores(true);\n    });\n    // Pre-fetch core update count silently for Dashboard \"نیاز به توجه\"\n    loadCores(true);\n  }\n  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', v3Boot);\n  else v3Boot();\n})();\n"
};

class AssetManager {
  static getIndexHtml() {
    const buf = this._readFileCandidate(['panel-index.html', 'az-index.html']);
    return buf ? buf.toString('utf8') : EMBEDDED_ASSETS.indexHtml;
  }
  static getAppCss() {
    const baseBuf = this._readFileCandidate(['panel-app.css', 'az-app.css']);
    const base = baseBuf ? baseBuf.toString('utf8') : EMBEDDED_ASSETS.appCss;
    const extra = this._readFileCandidate('app-enhancements.css');
    return base + (extra ? `\n\n/* AZ local enhancements */\n${extra.toString('utf8')}` : '');
  }
  static getAppJs() {
    const baseBuf = this._readFileCandidate(['panel-app.js', 'az-app.js']);
    const base = baseBuf ? baseBuf.toString('utf8') : EMBEDDED_ASSETS.appJs;
    const extra = this._readFileCandidate('app-enhancements.js');
    return base + (extra ? `\n\n/* AZ local enhancements */\n${extra.toString('utf8')}` : '');
  }

  static _assetCandidates(filename) {
    const dirs = [
      path.join(process.cwd(), 'assets'),
      path.join(process.cwd()),
      path.join(__dirname, 'assets'),
      path.join(__dirname),
      path.join(__dirname, '..', 'assets')
    ];
    const list = [];
    const baseNoExt = filename.replace(/\.[^.]+$/, '');
    const ext = path.extname(filename);
    const variations = [
      filename,
      filename.toLowerCase(),
      filename.toUpperCase(),
      baseNoExt.toLowerCase() + ext.toLowerCase(),
      baseNoExt.toLowerCase() + ext.toUpperCase()
    ];
    for (const d of dirs) {
      for (const v of variations) {
        const full = path.join(d, v);
        if (!list.includes(full)) list.push(full);
      }
    }
    return list;
  }

  static _readFileCandidate(filenames) {
    const names = Array.isArray(filenames) ? filenames : [filenames];
    for (const name of names) {
      for (const p of this._assetCandidates(name)) {
        try {
          if (fs.existsSync(p)) {
            const buf = fs.readFileSync(p);
            if (buf && buf.length > 0) return buf;
          }
        } catch (_) {}
      }
    }
    return null;
  }

  static getBgJpg() {
    const buf = this._readFileCandidate(['bg.jpg', 'bg.JPG']);
    if (buf) return buf;
    if (EMBEDDED_ASSETS.bgJpg) {
      return Buffer.from(EMBEDDED_ASSETS.bgJpg, 'base64');
    }
    return null;
  }

  static getCozyBgJpg() {
    const buf = this._readFileCandidate(['cozybg.jpg', 'cozybg.JPG', 'cozy-bg.jpg']);
    if (buf) return buf;
    if (EMBEDDED_ASSETS.cozybgJpg) {
      return Buffer.from(EMBEDDED_ASSETS.cozybgJpg, 'base64');
    }
    return null;
  }

  static getHomeJpg() {
    const buf = this._readFileCandidate(['home.png', 'home.PNG', 'home.jpg', 'home.JPG', 'ChatGPT Image Jun 21, 2026, 05_01_58 PM.png']);
    if (buf) return buf;
    if (EMBEDDED_ASSETS.homeJpg) {
      return Buffer.from(EMBEDDED_ASSETS.homeJpg, 'base64');
    }
    return null;
  }

  static getLogo() {
    const buf = this._readFileCandidate(['logo.png', 'logo.jpg', 'ChatGPT Image Jun 21, 2026, 05_01_58 PM.png', 'logo-64.png', 'logo-original.png']);
    if (buf) return buf;
    if (EMBEDDED_ASSETS.logo) {
      return Buffer.from(EMBEDDED_ASSETS.logo, 'base64');
    }
    return null;
  }

  static getFontFile(name) {
    const allowed = new Set([
      'vazirmatn-arabic-400-normal.woff2',
      'vazirmatn-arabic-700-normal.woff2',
      'vazirmatn-latin-400-normal.woff2',
      'vazirmatn-latin-700-normal.woff2'
    ]);
    if (!allowed.has(name)) return null;
    this._fontCache = this._fontCache || {};
    if (this._fontCache[name]) return this._fontCache[name];
    const buf = this._readFileCandidate(['fonts/' + name, name]);
    if (buf) { this._fontCache[name] = buf; return buf; }
    return null;
  }

  // Compatibility aliases
  static getBgPng() { return this.getBgJpg(); }
  static getCozyBgPng() { return this.getCozyBgJpg(); }
  static getHomePng() { return this.getHomeJpg(); }
  static getLogoPng() { return this.getLogo(); }
}

// --- Module: lib/tls-sni.js ---
/**
 * Extracts Server Name Indication (SNI) and ALPN from TLS ClientHello record buffer
 * RFC 5246 / RFC 8446 / RFC 7301 compliant binary parser
 */
function parseClientHello(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 42) {
    return { sni: null, alpn: [] };
  }

  try {
    if (buf[0] !== 0x16 || buf[1] !== 0x03) {
      return { sni: null, alpn: [] };
    }

    let offset = 5;
    if (buf[offset] !== 0x01) {
      return { sni: null, alpn: [] };
    }

    offset += 1 + 3 + 2 + 32;
    if (offset >= buf.length) return { sni: null, alpn: [] };

    const sessionIdLen = buf[offset];
    offset += 1 + sessionIdLen;
    if (offset + 2 > buf.length) return { sni: null, alpn: [] };

    const cipherSuitesLen = buf.readUInt16BE(offset);
    offset += 2 + cipherSuitesLen;
    if (offset + 1 > buf.length) return { sni: null, alpn: [] };

    const compMethodsLen = buf[offset];
    offset += 1 + compMethodsLen;
    if (offset + 2 > buf.length) return { sni: null, alpn: [] };

    const extTotalLen = buf.readUInt16BE(offset);
    offset += 2;
    const extLimit = Math.min(offset + extTotalLen, buf.length);

    let sni = null;
    const alpn = [];

    while (offset + 4 <= extLimit) {
      const extType = buf.readUInt16BE(offset);
      const extLen = buf.readUInt16BE(offset + 2);
      offset += 4;

      if (extType === 0x0000 && !sni) {
        // server_name
        if (offset + 2 <= extLimit) {
          const sniListLen = buf.readUInt16BE(offset);
          let sniOffset = offset + 2;
          const sniLimit = Math.min(sniOffset + sniListLen, extLimit);

          while (sniOffset + 3 <= sniLimit) {
            const nameType = buf[sniOffset];
            const nameLen = buf.readUInt16BE(sniOffset + 1);
            sniOffset += 3;

            if (nameType === 0x00 && sniOffset + nameLen <= sniLimit) {
              sni = buf.toString('utf8', sniOffset, sniOffset + nameLen);
              break;
            }
            sniOffset += nameLen;
          }
        }
      } else if (extType === 0x0010) {
        // ALPN (Application-Layer Protocol Negotiation)
        if (offset + 2 <= extLimit) {
          const alpnListLen = buf.readUInt16BE(offset);
          let aOffset = offset + 2;
          const aLimit = Math.min(aOffset + alpnListLen, extLimit);
          while (aOffset + 1 <= aLimit) {
            const pLen = buf[aOffset];
            aOffset++;
            if (aOffset + pLen <= aLimit) {
              alpn.push(buf.toString('utf8', aOffset, aOffset + pLen));
            }
            aOffset += pLen;
          }
        }
      }

      offset += extLen;
    }

    return { sni, alpn };
  } catch {
    return { sni: null, alpn: [] };
  }
}

function parseClientHelloSni(buf) {
  return parseClientHello(buf).sni;
}

function parseClientHelloAlpn(buf) {
  return parseClientHello(buf).alpn;
}

// --- Module: lib/logger.js ---
const ANSI = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  electric: '\x1b[38;5;39m',
  navy: '\x1b[38;5;25m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  magenta: '\x1b[35m',
  white: '\x1b[37m'
};

class Logger {
  static quiet = false;

  static banner() {
    if (this.quiet) return;
    const shield = `
${ANSI.electric}${ANSI.bold}      /\\        _    _____   ____                  _ 
     /  \\      / \\  |__  /  |  _ \\ __ _ _ __   ___| |
    / /\\ \\    / _ \\   / /   | |_) / _\` | '_ \\ / _ \\ |
   / /  \\ \\  / ___ \\ / /_   |  __/ (_| | | | |  __/ |
  /_/    \\_\\/_/   \\_\\____|  |_|   \\__,_|_| |_|\\___|_|

             ${ANSI.white}One port. Many paths.${ANSI.electric}
             ${ANSI.dim}Stream Without Limits${ANSI.electric}
${ANSI.reset}`;
    console.log(shield);
    console.log(`${ANSI.cyan}================================================================${ANSI.reset}`);
    console.log(`${ANSI.bold}${ANSI.electric}  AZ PANEL ${ANSI.white}• Running on ${bkPlatformName()}${ANSI.reset}`);
    console.log(`${ANSI.dim}  Channel: AZ (https://t.me/ArmanAZPC)${ANSI.reset}`);
    
    console.log(`${ANSI.cyan}================================================================${ANSI.reset}\n`);
  }

  static renewNotice() {}

  static info(msg) {
    if (!this.quiet) console.log(`${ANSI.cyan}[i] ${msg}${ANSI.reset}`);
  }

  static success(msg) {
    if (!this.quiet) console.log(`${ANSI.green}[OK] ${msg}${ANSI.reset}`);
  }

  static warn(msg) {
    if (!this.quiet) console.log(`${ANSI.yellow}[!] ${msg}${ANSI.reset}`);
  }

  static error(msg) {
    console.error(`${ANSI.red}[X] ${msg}${ANSI.reset}`);
  }

  static step(msg) {
    if (!this.quiet) console.log(`${ANSI.electric}==> ${msg}${ANSI.reset}`);
  }

  static item(label, val) {
    if (!this.quiet) {
      console.log(`  ${ANSI.cyan}${label.padEnd(18)}:${ANSI.reset} ${ANSI.white}${val}${ANSI.reset}`);
    }
  }

  static section(title) {
    if (!this.quiet) {
      console.log(`\n${ANSI.bold}${ANSI.electric}--- ${title} ---${ANSI.reset}`);
    }
  }
}

// --- Module: lib/config.js ---
// BK_FIX3_APPLIED
// BK_REPLIT_APPLIED
function bkOnReplit() {
  return !!(process.env.REPLIT_DEPLOYMENT || process.env.REPL_ID || process.env.REPLIT_DOMAINS || process.env.REPLIT_DEV_DOMAIN);
}
function bkOnRailway() {
  return !!(process.env.RAILWAY_PROJECT_ID || process.env.RAILWAY_ENVIRONMENT || process.env.RAILWAY_SERVICE_ID || process.env.RAILWAY_PUBLIC_DOMAIN);
}
/** Replit / Railway: public edge terminates TLS on 443 and forwards plain HTTP to PORT. */
function bkOnEdgeHost() { return bkOnReplit() || bkOnRailway(); }
function bkPlatformName() { return bkOnReplit() ? 'Replit' : (bkOnRailway() ? 'Railway' : 'Self-hosted'); }
/** Published Replit app domain from REPLIT_DOMAINS (custom domain first, then *.replit.app; never the private *.replit.dev). */
function bkReplitDomain() {
  if (!process.env.REPLIT_DEPLOYMENT) return '';
  const list = String(process.env.REPLIT_DOMAINS || '').split(',').map((d) => normalizeHost(d)).filter(Boolean);
  return list.find((d) => !d.endsWith('.replit.app') && !d.endsWith('.replit.dev')) || list.find((d) => d.endsWith('.replit.app')) || '';
}
/** Platform default hostnames: a relay / custom domain the visitor used beats these. */
function bkIsPlatformHost(h) { return /(^|\.)(up\.railway\.app|replit\.app|replit\.dev)$/.test(String(h || '')); }
/** Normalize "https://Name.example.com:443/path" -> "name.example.com" (IPv6 literals kept). */
function normalizeHost(v) {
  let h = String(v || '').trim();
  if (!h) return '';
  h = h.replace(/^[a-z][a-z0-9+.-]*:\/\//i, '').split('/')[0].split('?')[0].split('#')[0];
  if (h.startsWith('[')) return h.slice(0, h.indexOf(']') + 1);
  if ((h.match(/:/g) || []).length === 1) h = h.split(':')[0];
  return h.toLowerCase();
}
function isIpLiteral(h) {
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(h) || h.includes(':') || h.startsWith('[');
}
// BK_PROTOCOLS_APPLIED: every path / gRPC service routed on the single public port
const BK_P = '/@ArmanAZPC--@ArmanAZPC--@ArmanAZPC--@ArmanAZPC--';
const BK_PATHS = {
  vlessWs: BK_P + 'ws',
  vmessWs: BK_P + 'vmess',
  trojanWs: BK_P + 'trojan',
  xhttp: BK_P + 'xhttp',
  ssWs: BK_P + 'ss',
  grpcService: BK_P.slice(1) + 'grpc'
};
const BK_UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// BK_CUSTOM_PATHS_APPLIED: operators can relocate protocol paths / gRPC service names from the panel.
const BK_PATH_KEYS = ['vlessWs', 'vmessWs', 'trojanWs', 'xhttp', 'ssWs'];
// Default naming: server flag + brand + user tag + remaining volume + remaining days.
// Protocol names are never part of the sub.
const BK_DEFAULT_SUB_TITLE_TPL = '{flag} {brand} {user} | 📦 {remaining} | ⏳ {days}';
const BK_DEFAULT_REMARK_TPL = '{flag} {brand} {user} | 📦 {remaining} | ⏳ {days} | {index}';
const BK_LEGACY_SUB_TITLE_TPL = '{brand} · {user} | {remaining} · {days}';
const BK_LEGACY_REMARK_TPL = '{type} · {brand} · {user} | {remaining} · {days}';
const BK_LEGACY_SUB_TITLE_TPL_210 = '{flag} {brand} {user}';
const BK_LEGACY_REMARK_TPL_210 = '{flag} {brand} {user} {index}';
function bkValidProtoPath(p) {
  if (!p || p[0] !== '/' || /\/\//.test(p)) return false;
  if (!/^\/[A-Za-z0-9._~!$&'()*+,;=:@%\/-]{1,96}$/.test(p)) return false;
  const lower = p.toLowerCase();
  const reserved = ['/az', '/health', '/assets', '/az-assets', '/knight', '/knight-assets', '/sub', '/u', '/api', '/login', '/logout'];
  return !reserved.some((r) => lower === r || lower.startsWith(r + '/'));
}
function bkSanitizePaths(raw) {
  const out = {};
  for (const k of BK_PATH_KEYS) out[k] = BK_PATHS[k];
  out.grpcService = BK_PATHS.grpcService;
  const s = (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
  const used = new Set(Object.values(out).map((v) => String(v).toLowerCase()));
  for (const k of BK_PATH_KEYS) {
    const val = String(s[k] == null ? '' : s[k]).trim();
    if (!val) continue;
    let norm = val.startsWith('/') ? val : '/' + val;
    norm = norm.replace(/\/+$/, '') || '/';
    if (!bkValidProtoPath(norm)) continue;
    const lower = norm.toLowerCase();
    if (used.has(lower) && lower !== String(BK_PATHS[k]).toLowerCase()) continue;
    out[k] = norm;
    used.add(lower);
  }
  const svc = String(s.grpcService == null ? '' : s.grpcService).trim().replace(/^\/+|\/+$/g, '');
  if (svc && /^[A-Za-z0-9._-]{1,64}$/.test(svc)) out.grpcService = svc;
  return out;
}
function bkPaths() {
  try {
    const raw = BkSettings.getProtocols();
    if (raw && raw.paths) return bkSanitizePaths(raw.paths);
  } catch (_) {}
  return bkSanitizePaths(null);
}

// ===== Server location flag (country flag emoji for subscription titles / node names) =====
let bkLocationCache = { at: 0, city: '', countryName: '', countryCode: '', flag: '', label: '' };
/** "DE" -> "🇩🇪" (regional indicator symbols). Returns '' for invalid input. */
function bkCountryFlag(code) {
  const cc = String(code || '').trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(cc)) return '';
  return String.fromCodePoint(...Array.from(cc, (ch) => 0x1F1E6 + ch.charCodeAt(0) - 65));
}
/** Accepts a flag emoji or a 2-letter country code and returns a flag emoji (or ''). */
function bkNormalizeFlag(value) {
  const s = String(value || '').trim();
  if (!s) return '';
  if (/^[A-Za-z]{2}$/.test(s)) return bkCountryFlag(s);
  const cps = Array.from(s);
  if (cps.length === 2) {
    const a = cps[0].codePointAt(0), b = cps[1].codePointAt(0);
    if (a >= 0x1F1E6 && a <= 0x1F1FF && b >= 0x1F1E6 && b <= 0x1F1FF) return s;
  }
  return '';
}
function bkMakeLocation(opts) {
  const o = opts || {};
  const city = String(o.city || '').trim();
  const countryName = String(o.countryName || '').trim();
  let countryCode = String(o.countryCode || '').trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(countryCode)) countryCode = '';
  const flag = bkNormalizeFlag(o.flag) || bkCountryFlag(countryCode);
  const label = [city, countryName].filter(Boolean).join(', ') || countryName || countryCode || '';
  return { city, countryName, countryCode, flag, label };
}
function bkCurrentFlag() { return bkLocationCache.flag || ''; }
function bkSetServerLocation(loc) {
  bkLocationCache = Object.assign({ at: Date.now() }, bkMakeLocation(loc || {}));
  return bkLocationCache;
}
/** Short, non-secret form of a credential for logs. */
function bkMask(v) { v = String(v || ''); return v ? v.slice(0, 4) + '…' + '(' + v.length + ' chars)' : '(empty)'; }
/** Shadowsocks 2022 methods need a base64 key of an exact length. */
function bkSs2022KeyLen(method) { return /^2022-blake3-aes-128-gcm$/i.test(method) ? 16 : (/^2022-blake3-/i.test(method) ? 32 : 0); }

/**
 * Default configuration template for AZ
 */
const DEFAULT_CONFIG = {
  brand: 'AZ',
  product: 'AZ',
  tagline: 'One port. Many paths. AZ.',
  sponsorUrl: '',
  sponsorName: '',
  publicPort: parseInt(process.env.PORT || process.env.SERVER_PORT || '8080', 10) || 8080,
  panelPath: 'az',
  dataDirHint: '/data',
  uuid: '',
  domain: '',
  forceHost: '',
  publicBaseUrl: process.env.PUBLIC_BASE_URL || process.env.SUB_BASE_URL || '',
  subBase: process.env.SUB_BASE || '',
  forceHttps: process.env.FORCE_HTTPS === 'true' || false,
  allowLocalHostLinks: false,
  nodePrefix: '💞t.me/ArmanAZPC - ',
  sniHy2: 'www.google.com',
  massProxyUrl: 'https://www.gstatic.com',
  enable: {
    hysteria2: false,
    vlessWs: true,
    vlessWsTls: true,
    vlessXhttp: true,
    vlessGrpc: true,
    vlessGrpcTls: true,
    trojanWs: true,
    trojanWsTls: true,
    ssWs: false,
    trojanGrpcTls: true,
    vmessWsTls: true,
    vmessWs: true,
    reality: true,
    shadowTlsVless: false,
    shadowsocks: false,
    wireguard: false,
    tuic: false,
    socks: false,
    httpProxy: false,
    argo: false
  },
  argo: {
    domain: '',
    auth: '',
    localPort: 8001
  },
  reality: {
    target: 'www.microsoft.com',
    targetPort: 443,
    shortId: ''
  },
  shadowTls: {
    sni: 'www.microsoft.com',
    password: ''
  },
  shadowsocks: {
    method: 'aes-256-gcm',
    password: ''
  },
  wireguard: {
    port: 51820,
    serverIp: '10.66.66.1/24',
    clientIp: '10.66.66.2/32',
    mtu: 1420
  },
  tuic: {
    port: 8443,
    congestionController: 'bbr'
  },
  socks: {
    user: '',
    pass: ''
  },
  httpProxy: {
    user: '',
    pass: ''
  },
  singBoxVersion: '1.14.4',
  xrayVersion: '',
  panelToken: '',
  cpuLimitPercent: null,
  quietConsoleAfterMs: 180000,
  channelUrl: 'https://t.me/ArmanAZPC'
};

/**
 * Determine suitable writable data directory for Railway (volume) or local
 */
function resolveDataDir(hint = '/data') { // BK_ZEROCONF_APPLIED
  const tryDir = (dir) => {
    try {
      fs.mkdirSync(dir, { recursive: true });
      fs.accessSync(dir, fs.constants.W_OK);
      const probe = path.join(dir, '.bk-write-test');
      fs.writeFileSync(probe, 'ok'); fs.unlinkSync(probe);
      return true;
    } catch { return false; }
  };
  const candidates = [
    [process.env.BK_DATA_DIR || process.env.FILE_PATH, 'BK_DATA_DIR'],
    [process.env.RAILWAY_VOLUME_MOUNT_PATH, 'Railway volume (RAILWAY_VOLUME_MOUNT_PATH)'],
    [hint, 'default ' + hint],
    [path.join(process.cwd(), 'bk-data'), './bk-data fallback'],
    [path.join(__dirname, 'bk-data'), 'app-dir bk-data fallback'],
    [path.join(os.tmpdir(), 'bk-data'), 'temp-dir fallback']
  ];
  for (const [dir, source] of candidates) {
    if (dir && tryDir(dir)) { resolveDataDir.info = { dir, source }; return dir; }
  }
  const dir = path.join(os.tmpdir(), 'bk-data');
  resolveDataDir.info = { dir, source: 'temp-dir fallback (not writable?)' };
  return dir;
}

/**
 * Merge user runtime config with environment variables and defaults
 */
function buildConfig(userOverrides = {}) {
  const cfg = JSON.parse(JSON.stringify(DEFAULT_CONFIG));

  // Merge direct overrides
  if (userOverrides && typeof userOverrides === 'object') {
    for (const [key, val] of Object.entries(userOverrides)) {
      if (val !== undefined && val !== null) {
        if (typeof val === 'object' && !Array.isArray(val) && cfg[key] && typeof cfg[key] === 'object') {
          cfg[key] = { ...cfg[key], ...val };
        } else {
          cfg[key] = val;
        }
      }
    }
  }

  // Environment variables overrides
  const env = process.env;
  const parseBool = (v, defaultVal) => (v !== undefined ? v === '1' || v === 'true' : defaultVal);

  if (env.PORT || env.SERVER_PORT || env.SB_PORT) {
    const parsedPort = parseInt(env.PORT || env.SERVER_PORT || env.SB_PORT, 10);
    if (!isNaN(parsedPort) && parsedPort > 0) {
      cfg.publicPort = parsedPort;
    }
  }
  if (env.UUID || env.SB_UUID) cfg.uuid = env.UUID || env.SB_UUID;
  if (env.DOMAIN || env.SB_DOMAIN) cfg.domain = env.DOMAIN || env.SB_DOMAIN;
  if (env.FORCE_HOST || env.CFIP) cfg.forceHost = env.FORCE_HOST || env.CFIP;
  if (env.ALLOW_LOCALHOST_LINKS !== undefined) cfg.allowLocalHostLinks = parseBool(env.ALLOW_LOCALHOST_LINKS, false);
  if (env.PANEL_PATH || env.SUB_PATH) cfg.panelPath = (env.PANEL_PATH || env.SUB_PATH).replace(/^\//, '');
  if (env.NODE_PREFIX) cfg.nodePrefix = env.NODE_PREFIX;
  if (env.PANEL_TOKEN) cfg.panelToken = env.PANEL_TOKEN;
  if (env.SNI_HY2 || env.SB_SNI) cfg.sniHy2 = env.SNI_HY2 || env.SB_SNI;
  if (env.MASS_PROXY_URL || env.SB_MASS_PROXY) cfg.massProxyUrl = env.MASS_PROXY_URL || env.SB_MASS_PROXY;

  // Protocol enable switches via env
  if (env.ENABLE_HYSTERIA2 !== undefined) cfg.enable.hysteria2 = parseBool(env.ENABLE_HYSTERIA2, cfg.enable.hysteria2);
  if (env.ENABLE_VLESS_WS !== undefined) cfg.enable.vlessWs = parseBool(env.ENABLE_VLESS_WS, cfg.enable.vlessWs);
  if (env.ENABLE_XHTTP !== undefined) cfg.enable.vlessXhttp = parseBool(env.ENABLE_XHTTP, cfg.enable.vlessXhttp);
  else if (bkOnEdgeHost()) cfg.enable.vlessXhttp = true;
  if (env.XRAY_VERSION) cfg.xrayVersion = String(env.XRAY_VERSION).trim().replace(/^v/i, '');
  if (env.SINGBOX_VERSION || env.SB_VERSION) cfg.singBoxVersion = String(env.SINGBOX_VERSION || env.SB_VERSION).trim().replace(/^v/i, '');
  if (env.ENABLE_REALITY !== undefined) cfg.enable.reality = parseBool(env.ENABLE_REALITY, cfg.enable.reality);
  if (env.ENABLE_VLESS_GRPC !== undefined) cfg.enable.vlessGrpc = parseBool(env.ENABLE_VLESS_GRPC, cfg.enable.vlessGrpc);
  // BK_PROTOCOLS_APPLIED: per-type switches (all share the one public PORT)
  const bkSw = { ENABLE_VLESS_WS_TLS: 'vlessWsTls', ENABLE_VMESS_WS: 'vmessWs', ENABLE_VMESS_WS_TLS: 'vmessWsTls',
    ENABLE_VLESS_GRPC_TLS: 'vlessGrpcTls', ENABLE_TROJAN_GRPC_TLS: 'trojanGrpcTls', ENABLE_TROJAN_WS_TLS: 'trojanWsTls',
    ENABLE_SS_WS: 'ssWs' };
  for (const [k, f] of Object.entries(bkSw)) if (env[k] !== undefined) cfg.enable[f] = parseBool(env[k], cfg.enable[f]);
  if (cfg.enable.vlessGrpcTls && cfg.enable.trojanGrpcTls) {
    Logger.warn('Trojan-gRPC-TLS disabled: the shared port routes ALPN h2 to VLESS-gRPC-TLS, so a Trojan-gRPC link could never connect.');
    cfg.enable.trojanGrpcTls = false;
  }
  if (env.ENABLE_TROJAN_WS !== undefined || env.ENABLE_TROJAN !== undefined) {
    cfg.enable.trojanWs = parseBool(env.ENABLE_TROJAN_WS !== undefined ? env.ENABLE_TROJAN_WS : env.ENABLE_TROJAN, cfg.enable.trojanWs);
  }
  if (env.ENABLE_SHADOWTLS_VLESS !== undefined) cfg.enable.shadowTlsVless = parseBool(env.ENABLE_SHADOWTLS_VLESS, cfg.enable.shadowTlsVless);
  if (env.ENABLE_SS !== undefined) cfg.enable.shadowsocks = parseBool(env.ENABLE_SS, cfg.enable.shadowsocks);
  if (env.ENABLE_WIREGUARD !== undefined || env.ENABLE_WG !== undefined) {
    cfg.enable.wireguard = parseBool(env.ENABLE_WIREGUARD !== undefined ? env.ENABLE_WIREGUARD : env.ENABLE_WG, cfg.enable.wireguard);
  }
  if (env.ENABLE_TUIC !== undefined) cfg.enable.tuic = parseBool(env.ENABLE_TUIC, cfg.enable.tuic);
  if (env.ENABLE_SOCKS !== undefined) cfg.enable.socks = parseBool(env.ENABLE_SOCKS, cfg.enable.socks);
  if (env.ENABLE_HTTP_PROXY !== undefined) cfg.enable.httpProxy = parseBool(env.ENABLE_HTTP_PROXY, cfg.enable.httpProxy);
  if (env.ENABLE_ARGO !== undefined) cfg.enable.argo = parseBool(env.ENABLE_ARGO, cfg.enable.argo);

  if (env.WG_PORT) cfg.wireguard.port = parseInt(env.WG_PORT, 10);
  if (env.WG_SERVER_IP) cfg.wireguard.serverIp = env.WG_SERVER_IP;
  if (env.WG_CLIENT_IP) cfg.wireguard.clientIp = env.WG_CLIENT_IP;

  if (env.TUIC_PORT) cfg.tuic.port = parseInt(env.TUIC_PORT, 10);
  if (env.TUIC_CC) cfg.tuic.congestionController = env.TUIC_CC;

  if (env.ARGO_DOMAIN) cfg.argo.domain = env.ARGO_DOMAIN;
  if (env.ARGO_AUTH) cfg.argo.auth = env.ARGO_AUTH;
  if (env.ARGO_PORT) cfg.argo.localPort = parseInt(env.ARGO_PORT, 10);

  if (env.REALITY_TARGET) cfg.reality.target = env.REALITY_TARGET;
  if (env.REALITY_TARGET_PORT) cfg.reality.targetPort = parseInt(env.REALITY_TARGET_PORT, 10);
  if (env.REALITY_SHORT_ID) cfg.reality.shortId = env.REALITY_SHORT_ID;

  if (env.SHADOWTLS_SNI) cfg.shadowTls.sni = env.SHADOWTLS_SNI;
  if (env.SHADOWTLS_PASSWORD) cfg.shadowTls.password = env.SHADOWTLS_PASSWORD;

  if (env.SS_METHOD) cfg.shadowsocks.method = env.SS_METHOD;
  if (env.SS_PASSWORD) cfg.shadowsocks.password = env.SS_PASSWORD;

  if (env.CPU_LIMIT_PERCENT) cfg.cpuLimitPercent = parseInt(env.CPU_LIMIT_PERCENT, 10);

  // BK_CUTTABLE_PROTOCOLS_APPLIED: a protocol may only stay enabled when each user has their
  // OWN credential, so a quota/expiry cut actually works. Native Shadowsocks and ShadowTLS
  // share one password for everyone (no per-user identity to revoke) - forced off here even
  // if an env var asked for them. The UDP/tunnel protocols were already unused as per-user
  // configs and are pinned off for the same reason.
  if (cfg.enable.shadowsocks) { Logger.warn('Shadowsocks (native) disabled: a shared password cannot be cut per-user.'); cfg.enable.shadowsocks = false; }
  if (cfg.enable.shadowTlsVless) { Logger.warn('ShadowTLS disabled: a shared password cannot be cut per-user.'); cfg.enable.shadowTlsVless = false; }
  if (cfg.enable.ssWs) { Logger.warn('Shadowsocks-WS disabled: one global password, so it cannot be cut per-user.'); cfg.enable.ssWs = false; }
  for (const bkOff of ['hysteria2', 'wireguard', 'tuic', 'socks', 'httpProxy', 'argo']) cfg.enable[bkOff] = false;

  // Public hostname: DOMAIN / FORCE_HOST win, then Railway's generated domain. Never fall back to an
  // egress IP on Railway (the edge routes by hostname only; an IP link can never connect).
  // Replit: REPLIT_DOMAINS (published app only). Railway: RAILWAY_PUBLIC_DOMAIN.
  cfg.domain = normalizeHost(cfg.domain) || bkReplitDomain() || normalizeHost(env.RAILWAY_PUBLIC_DOMAIN) || normalizeHost(env.RAILWAY_STATIC_URL) || '';
  cfg.forceHost = normalizeHost(cfg.forceHost) || '';

  // Data paths
  const dataDir = resolveDataDir(cfg.dataDirHint);
  const paths = {
    dataDir,
    stateFile: path.join(dataDir, 'state.json'),
    binDir: path.join(dataDir, 'bin'),
    certDir: path.join(dataDir, 'cert'),
    certPath: path.join(dataDir, 'cert', 'cert.pem'),
    keyPath: path.join(dataDir, 'cert', 'key.pem'),
    singboxBin: path.join(dataDir, 'bin', os.platform() === 'win32' ? 'sing-box.exe' : 'sing-box'),
    singboxConfig: path.join(dataDir, 'sing-box.json'),
    singboxLog: path.join(dataDir, 'sing-box.log'),
    xrayBin: path.join(dataDir, 'bin', os.platform() === 'win32' ? 'xray.exe' : 'xray'),
    xrayConfig: path.join(dataDir, 'xray.json'),
    xrayLog: path.join(dataDir, 'xray.log'),
    cloudflaredBin: path.join(dataDir, 'bin', os.platform() === 'win32' ? 'cloudflared.exe' : 'cloudflared'),
    cloudflaredLog: path.join(dataDir, 'cloudflared.log')
  };

  return {
    ...cfg,
    paths
  };
}

// --- Module: lib/utils-and-settings.js (BK_UPGRADE_APPLIED) ---
/** Wrap bare IPv6 literals in brackets for URI / Host usage. */
function bkFormatHost(h) {
  const s = String(h || '').trim();
  if (!s) return '';
  if (s.startsWith('[') && s.endsWith(']')) return s;
  if (s.includes(':')) return '[' + s + ']';
  return s;
}

/** Encode HTTP header value safely so UTF-8 / Persian / emoji never triggers ERR_INVALID_CHAR in Node. */
function bkSafeHeaderValue(str) {
  const s = String(str == null ? '' : str).replace(/[\r\n]+/g, ' ').trim();
  if (!s) return '';
  if (/^[\x20-\x7e]*$/.test(s)) return s;
  return 'base64:' + Buffer.from(s, 'utf8').toString('base64');
}

/** RFC 5987 safe Content-Disposition header for Persian / Unicode filenames. */
function bkContentDisposition(name, ext) {
  const clean = String(name || 'AZ').replace(/[\r\n"\\]/g, '').trim() || 'AZ';
  const ascii = clean.replace(/[^\x20-\x7e]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '') || 'AZ';
  return `inline; filename="${ascii}.${ext}"; filename*=UTF-8''${encodeURIComponent(clean + '.' + ext)}`;
}

/** Normalize and sanitize a URL (allows only http:// or https://). */
function bkCleanUrl(v, fallback = '') {
  const s = String(v == null ? '' : v).trim();
  if (!s) return '';
  if (/^https?:\/\/\S+$/i.test(s)) return s.slice(0, 400);
  return fallback;
}

/** Sanitize a CSS hex color (#rrggbb or #rgb). */
function bkCleanHex(v, fallback = '#5b8dd6') {
  const s = String(v == null ? '' : v).trim();
  if (/^#[0-9a-fA-F]{6}$/.test(s)) return s.toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(s)) return s.toLowerCase();
  return fallback;
}

/** Clean a host/IP string (strips scheme/path/port, keeps IPv4/IPv6/domain). */
function bkCleanCleanHost(v) {
  return normalizeHost(String(v == null ? '' : v).trim()).slice(0, 253);
}

// --- Pure-JS QR Code Generator (Byte mode, EC Level L, ISO/IEC 18004 Versions 1..40) ---
const BkQr = (() => {
  const EXP = new Array(512);
  const LOG = new Array(256);
  for (let i = 0, x = 1; i < 255; i++) {
    EXP[i] = x; EXP[i + 255] = x; LOG[x] = i;
    x <<= 1; if (x & 0x100) x ^= 0x11d;
  }
  const gmul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
  const polyMul = (p, q) => {
    const out = new Array(p.length + q.length - 1).fill(0);
    for (let i = 0; i < p.length; i++)
      for (let j = 0; j < q.length; j++)
        out[i + j] ^= gmul(p[i], q[j]);
    return out;
  };
  const rsEncode = (data, ecLen) => {
    let gen = [1];
    for (let i = 0; i < ecLen; i++) gen = polyMul(gen, [1, EXP[i]]);
    const res = new Array(ecLen).fill(0);
    for (let i = 0; i < data.length; i++) {
      const f = data[i] ^ res[0];
      res.shift(); res.push(0);
      if (f) for (let j = 0; j < ecLen; j++) res[j] ^= gmul(gen[j + 1], f);
    }
    return res;
  };
  const RS_L = [
    null,
    [26,7,1,19,0,0],       [44,10,1,34,0,0],      [70,15,1,55,0,0],      [100,20,1,80,0,0],
    [134,26,1,108,0,0],    [172,18,2,68,0,0],     [196,20,2,78,0,0],     [242,24,2,97,0,0],
    [292,30,2,116,0,0],    [346,18,2,68,2,69],    [404,20,4,81,0,0],     [466,24,2,92,2,93],
    [532,26,4,107,0,0],    [581,30,3,115,1,116],  [655,22,5,87,1,88],    [733,24,5,98,1,99],
    [815,28,1,107,5,108],  [901,30,5,120,1,121],  [991,28,3,113,4,114],  [1085,28,3,107,5,108],
    [1156,28,4,116,4,117], [1258,28,2,111,7,112], [1364,30,4,121,5,122], [1474,30,6,117,4,118],
    [1588,26,8,106,4,107], [1706,28,10,114,2,115],[1828,30,8,122,4,123], [1921,30,3,117,10,118],
    [2051,30,7,116,7,117], [2185,30,5,115,10,116],[2323,30,13,115,3,116],[2465,30,17,115,0,0],
    [2611,30,17,115,1,116],[2761,30,13,115,6,116],[2876,30,12,121,7,122],[3034,30,6,121,14,122],
    [3196,30,17,122,4,123],[3362,30,4,122,18,123],[3532,30,20,117,4,118],[3706,30,19,118,6,119]
  ];
  const ALIGN = [
    null, [], [6,18], [6,22], [6,26], [6,30], [6,34],
    [6,22,38], [6,24,42], [6,26,46], [6,28,50], [6,30,54], [6,32,58], [6,34,62],
    [6,26,46,66], [6,26,48,70], [6,26,50,74], [6,30,54,78], [6,30,56,82], [6,30,58,86], [6,34,62,90],
    [6,28,50,72,94], [6,26,50,74,98], [6,30,54,78,102], [6,28,54,80,106], [6,32,58,84,110],
    [6,30,58,86,114], [6,34,62,90,118], [6,26,50,74,98,122], [6,30,54,78,102,126], [6,26,52,78,104,130],
    [6,30,56,82,108,134], [6,34,60,86,112,138], [6,30,58,86,114,142], [6,34,62,90,118,146],
    [6,30,54,78,102,126,150], [6,24,50,76,102,128,154], [6,28,54,80,106,132,158],
    [6,32,58,84,110,136,162], [6,26,54,82,110,138,166], [6,30,58,86,114,142,170]
  ];
  function bchFormat(ecBits, mask) {
    const d = ((ecBits << 3) | mask) << 10;
    let r = d;
    for (let i = 14; i >= 10; i--) if ((r >>> i) & 1) r ^= (0x537 << (i - 10));
    return ((d | r) ^ 0x5412) & 0x7fff;
  }
  function bchVersion(ver) {
    const d = ver << 12;
    let r = d;
    for (let i = 17; i >= 12; i--) if ((r >>> i) & 1) r ^= (0x1f25 << (i - 12));
    return (d | r) & 0x3ffff;
  }
  function makeDataCodewords(bytes, ver) {
    const spec = RS_L[ver];
    const totalData = spec[2] * spec[3] + spec[4] * spec[5];
    const countBits = ver <= 9 ? 8 : 16;
    const bits = [];
    const push = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    push(4, 4);
    push(bytes.length, countBits);
    for (let i = 0; i < bytes.length; i++) push(bytes[i], 8);
    const term = Math.min(4, totalData * 8 - bits.length);
    for (let t = 0; t < term; t++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    const cw = [];
    for (let b = 0; b < bits.length; b += 8) {
      let v = 0;
      for (let k = 0; k < 8; k++) v = (v << 1) | bits[b + k];
      cw.push(v);
    }
    const pads = [0xec, 0x11];
    for (let pi = 0; cw.length < totalData; pi++) cw.push(pads[pi & 1]);
    const blocks = [], ecs = [];
    let off = 0;
    for (let g1 = 0; g1 < spec[2]; g1++) { const bl = cw.slice(off, off + spec[3]); off += spec[3]; blocks.push(bl); ecs.push(rsEncode(bl, spec[1])); }
    for (let g2 = 0; g2 < spec[4]; g2++) { const bl = cw.slice(off, off + spec[5]); off += spec[5]; blocks.push(bl); ecs.push(rsEncode(bl, spec[1])); }
    const out = [];
    const maxData = Math.max(spec[3], spec[5]);
    for (let d = 0; d < maxData; d++) for (let j = 0; j < blocks.length; j++) if (d < blocks[j].length) out.push(blocks[j][d]);
    for (let e = 0; e < spec[1]; e++) for (let j = 0; j < ecs.length; j++) out.push(ecs[j][e]);
    return out;
  }
  function makeMatrix(text) {
    const bytes = Array.from(Buffer.from(String(text || ''), 'utf8'));
    let ver = 0;
    for (let v = 1; v <= 40; v++) {
      const spec = RS_L[v];
      const dataBytes = spec[2] * spec[3] + spec[4] * spec[5];
      if (bytes.length + (v <= 9 ? 2 : 3) <= dataBytes) { ver = v; break; }
    }
    if (!ver) return null;
    const n = ver * 4 + 17;
    const mat = Array.from({ length: n }, () => new Uint8Array(n));
    const res = Array.from({ length: n }, () => new Uint8Array(n));
    const setMod = (y, x, val) => { mat[y][x] = val ? 1 : 0; res[y][x] = 1; };
    const drawFinder = (cy, cx) => {
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const y = cy + dy, x = cx + dx;
        if (y < 0 || x < 0 || y >= n || x >= n) continue;
        const dist = Math.max(Math.abs(dy), Math.abs(dx));
        setMod(y, x, dist !== 2 && dist !== 4);
      }
    };
    drawFinder(3, 3); drawFinder(3, n - 4); drawFinder(n - 4, 3);
    const ap = ALIGN[ver];
    for (let i = 0; i < ap.length; i++) for (let j = 0; j < ap.length; j++) {
      const ay = ap[i], ax = ap[j];
      if (res[ay][ax]) continue;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) setMod(ay + dy, ax + dx, Math.max(Math.abs(dy), Math.abs(dx)) !== 1);
    }
    for (let t = 8; t < n - 8; t++) {
      if (!res[6][t]) setMod(6, t, t % 2 === 0);
      if (!res[t][6]) setMod(t, 6, t % 2 === 0);
    }
    setMod(n - 8, 8, 1);
    for (let f = 0; f < 9; f++) { if (!res[8][f]) res[8][f] = 1; if (!res[f][8]) res[f][8] = 1; }
    for (let f = 0; f < 8; f++) { if (!res[8][n - 1 - f]) res[8][n - 1 - f] = 1; if (!res[n - 1 - f][8]) res[n - 1 - f][8] = 1; }
    if (ver >= 7) {
      const vi = bchVersion(ver);
      for (let k = 0; k < 18; k++) {
        const bit = (vi >>> k) & 1;
        const vr = Math.floor(k / 3), vc = (k % 3) + n - 11;
        setMod(vr, vc, bit); setMod(vc, vr, bit);
      }
    }
    const cw = makeDataCodewords(bytes, ver);
    let bitIdx = 0, up = true;
    for (let col = n - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (let step = 0; step < n; step++) {
        const row = up ? n - 1 - step : step;
        for (let dx = 0; dx < 2; dx++) {
          const xx = col - dx;
          if (res[row][xx]) continue;
          const bval = bitIdx < cw.length * 8 ? (cw[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1 : 0;
          bitIdx++; mat[row][xx] = bval;
        }
      }
      up = !up;
    }
    const applyFormat = (m, mask) => {
      const fb = bchFormat(1, mask);
      for (let i = 0; i <= 5; i++) m[8][i] = (fb >>> (14 - i)) & 1;
      m[8][7] = (fb >>> 8) & 1; m[8][8] = (fb >>> 7) & 1; m[7][8] = (fb >>> 6) & 1;
      for (let j = 0; j <= 5; j++) m[5 - j][8] = (fb >>> (5 - j)) & 1;
      for (let k = 0; k < 8; k++) m[8][n - 1 - k] = (fb >>> k) & 1;
      for (let k = 0; k < 7; k++) m[n - 1 - k][8] = (fb >>> (14 - k)) & 1;
    };
    const maskBit = (mask, r, c) => {
      if (mask === 0) return (r + c) % 2 === 0;
      if (mask === 1) return r % 2 === 0;
      if (mask === 2) return c % 3 === 0;
      if (mask === 3) return (r + c) % 3 === 0;
      if (mask === 4) return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      if (mask === 5) return ((r * c) % 2 + (r * c) % 3) === 0;
      if (mask === 6) return (((r * c) % 2 + (r * c) % 3) % 2) === 0;
      return (((r + c) % 2 + (r * c) % 3) % 2) === 0;
    };
    const penalty = (m) => {
      let p = 0, dark = 0;
      for (let r = 0; r < n; r++) {
        let run = 1;
        for (let c = 0; c < n; c++) {
          if (m[r][c]) dark++;
          if (c > 0) { if (m[r][c] === m[r][c - 1]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; }
          if (r < n - 1 && c < n - 1) { const s = m[r][c] + m[r][c + 1] + m[r + 1][c] + m[r + 1][c + 1]; if (s === 0 || s === 4) p += 3; }
        }
      }
      for (let c = 0; c < n; c++) {
        let run = 1;
        for (let r = 1; r < n; r++) { if (m[r][c] === m[r - 1][c]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; }
      }
      p += Math.floor(Math.abs((dark * 100) / (n * n) - 50) / 5) * 10;
      return p;
    };
    let bestPen = Infinity, bestMat = null;
    for (let mask = 0; mask < 8; mask++) {
      const cand = mat.map((row) => new Uint8Array(row));
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (!res[r][c] && maskBit(mask, r, c)) cand[r][c] ^= 1;
      applyFormat(cand, mask);
      const pen = penalty(cand);
      if (pen < bestPen) { bestPen = pen; bestMat = cand; }
    }
    return { size: n, modules: bestMat, version: ver };
  }
  function toSvg(text, sizePx = 220, fg = '#0f172a', bg = '#ffffff') {
    const qr = makeMatrix(text);
    if (!qr) return '';
    const n = qr.size, q = 4, total = n + q * 2;
    let d = '';
    for (let r = 0; r < n; r++) {
      const row = qr.modules[r];
      let c = 0;
      while (c < n) {
        if (!row[c]) { c++; continue; }
        let run = 1;
        while (c + run < n && row[c + run]) run++;
        d += `M${c + q},${r + q}h${run}v1h-${run}z`;
        c += run;
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${sizePx}" height="${sizePx}" shape-rendering="crispEdges" role="img" aria-label="QR Code"><rect width="100%" height="100%" fill="${bg}"/><path d="${d}" fill="${fg}"/></svg>`;
  }
  return { makeMatrix, toSvg };
})();

// --- Persistent Settings Store (Branding, Sub Page Appearance, Protocols & Config Power) ---
const BkSettings = (() => {
  const ALLOWED_FP = ['chrome', 'firefox', 'safari', 'edge', 'ios', 'android', 'random', 'randomized', '360', 'qq'];
  const ALLOWED_REALITY_FP = ['rotate', 'chrome', 'safari', 'firefox', 'edge', 'ios', 'android', 'random'];
  const ALLOWED_XHTTP_MODES = ['auto', 'packet-up', 'stream-up', 'stream-one'];
  const ALLOWED_SUB_THEMES = ['obsidian', 'midnight', 'emerald', 'ocean', 'rose', 'light', 'sunset', 'slate'];
  const ALLOWED_CARD_STYLES = ['glass', 'solid', 'bordered'];
  const ALLOWED_PANEL_ACCENTS = ['azure', 'cyan', 'emerald', 'amber', 'violet', 'indigo', 'rose', 'teal'];
  const ALLOWED_ROUTING = ['global', 'private-bypass', 'iran-bypass', 'iran-adblock'];
  const ALLOWED_DNS_MODES = ['doh', 'dot', 'udp', 'local'];
  const ALLOWED_MUX_PROTO = ['h2mux', 'smux', 'yamux'];
  const ALLOWED_SUB_TABS = ['base', 'clash', 'sb', 'xray'];
  const ALLOWED_ANN_TONES = ['info', 'warn', 'ok', 'bad'];
  const ALLOWED_APPS = ['v2rayng', 'v2rayn', 'hiddify', 'mihomo', 'singbox', 'streisand'];
  const ALLOWED_CIPHERS = [
    'TLS_AES_128_GCM_SHA256', 'TLS_AES_256_GCM_SHA384', 'TLS_CHACHA20_POLY1305_SHA256',
    'TLS_ECDHE_ECDSA_WITH_AES_128_GCM_SHA256', 'TLS_ECDHE_ECDSA_WITH_AES_256_GCM_SHA384',
    'TLS_ECDHE_ECDSA_WITH_CHACHA20_POLY1305_SHA256', 'TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256',
    'TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384', 'TLS_ECDHE_RSA_WITH_CHACHA20_POLY1305_SHA256'
  ];
  const CUTTABLE_KEYS = [
    'reality', 'vlessWs', 'vlessWsTls', 'vmessWs', 'vmessWsTls',
    'trojanWs', 'trojanWsTls', 'vlessGrpc', 'vlessGrpcTls', 'trojanGrpcTls', 'vlessXhttp'
  ];
  const DEFAULT_REALITY_TARGETS = ['www.microsoft.com', 'www.samsung.com', 'www.apple.com', 'dl.google.com'];

  let file = null;
  let writable = false;
  let data = null;

  function makeDefaults(cfg) {
    const c = cfg || BK_CONFIG || {};
    const en = c.enable || {};
    const r = c.reality || {};
    const envTargets = String(process.env.REALITY_TARGETS || '').trim()
      ? String(process.env.REALITY_TARGETS).split(/[,;\n\s]+/).map(bkRealityCleanTarget).filter(Boolean)
      : [];
    const rawTargets = envTargets.length
      ? envTargets.filter((t, i, a) => a.indexOf(t) === i)
      : (Array.isArray(r.targets) && r.targets.length
        ? r.targets
        : (r.target && r.target !== 'www.microsoft.com' ? [r.target] : DEFAULT_REALITY_TARGETS));
    const vlessGrpcTlsOn = en.vlessGrpcTls !== false;
    return {
      v: 1,
      branding: {
        brandName: String(c.brand || c.product || 'AZ').slice(0, 32),
        panelTitle: `${c.brand || 'AZ'} | پنل مدیریت`,
        panelTagline: 'مدیریت حرفه‌ای، امن و بدون محدودیت',
        nodePrefix: String(c.nodePrefix || '💞t.me/ArmanAZPC - ').slice(0, 64),
        subTitleTemplate: BK_DEFAULT_SUB_TITLE_TPL,
        subFileNameTemplate: '{brand}-{user}',
        remarkTemplate: BK_DEFAULT_REMARK_TPL,
        useLiveRemark: true,
        nodeNames: {},
        subPageTitle: '',
        subPageSubtitle: 'اشتراک اختصاصی پرسرعت',
        subAnnouncement: '',
        subAnnouncementTone: 'info',
        subUpdateInterval: 12,
        supportUrl: bkCleanUrl(c.channelUrl || 'https://t.me/ArmanAZPC'),
        channelUrl: bkCleanUrl(c.channelUrl || 'https://t.me/ArmanAZPC'),
        channelLabel: 'کانال تلگرام',
        logoText: '',
        logoUrl: '',
        footerText: '',
        subTheme: 'obsidian',
        subAccent: '#5b8dd6',
        subCardStyle: 'glass',
        panelDefaultAccent: 'azure',
        panelDefaultTheme: 'dark',
        panelDefaultDensity: 'comfortable',
        panelBgEffect: true,
        showGauges: true,
        showStats: true,
        showConfigs: true,
        showApps: true,
        showOneClickImport: true,
        showQrInline: true,
        showNodeLatency: true,
        showSupportBtn: true,
        defaultSubTab: 'base',
        hiddenApps: [],
        customNotice: ''
      },
      protocols: {
        enable: {
          reality: en.reality !== false,
          vlessWs: en.vlessWs !== false,
          vlessWsTls: en.vlessWsTls !== false,
          vmessWs: en.vmessWs !== false,
          vmessWsTls: en.vmessWsTls !== false,
          trojanWs: en.trojanWs !== false,
          trojanWsTls: en.trojanWsTls !== false,
          vlessGrpc: en.vlessGrpc !== false,
          vlessGrpcTls: vlessGrpcTlsOn,
          trojanGrpcTls: vlessGrpcTlsOn ? false : !!en.trojanGrpcTls,
          vlessXhttp: en.vlessXhttp !== false
        },
        reality: {
          targets: rawTargets.slice(0, 6),
          targetPort: Math.max(1, Math.min(65535, parseInt(r.targetPort, 10) || 443)),
          fingerprintMode: 'rotate',
          flow: 'xtls-rprx-vision',
          spiderX: '/',
          show: false
        },
        tls: {
          sni: normalizeHost(process.env.LINK_SNI || ''),
          wsHost: normalizeHost(process.env.LINK_HOST || ''),
          fingerprint: ALLOWED_FP.includes(String(process.env.LINK_FP || '').toLowerCase())
            ? String(process.env.LINK_FP).toLowerCase()
            : (String(process.env.LINK_FP || '').toLowerCase() === 'none' ? '' : 'chrome'),
          alpn: (process.env.LINK_ALPN !== undefined)
            ? String(process.env.LINK_ALPN).split(',').map((x) => x.trim()).filter(Boolean)
            : ['http/1.1'],
          allowInsecure: /^(1|true|yes|on)$/i.test(String(process.env.LINK_ALLOW_INSECURE || '')),
          minVersion: '1.2',
          maxVersion: '1.3',
          cipherSuites: [],
          enablePcsPinning: true
        },
        xhttp: {
          mode: ALLOWED_XHTTP_MODES.includes(String(process.env.XHTTP_MODE || '').toLowerCase())
            ? String(process.env.XHTTP_MODE).toLowerCase() : 'packet-up',
          alpn: process.env.XHTTP_ALPN !== undefined
            ? String(process.env.XHTTP_ALPN).split(',').map((x) => x.trim()).filter(Boolean)
            : ['h2'],
          xPaddingBytes: '100-1000',
          scMaxEachPostBytes: 1000000,
          scMinPostsIntervalMs: 30,
          xmux: true,
          maxConcurrency: '16-32',
          noGRPCHeader: false
        },
        transports: {
          wsEarlyData: 2560,
          wsHeartbeat: 30,
          grpcIdleTimeout: 60,
          grpcHealthTimeout: 20
        },
        export: {
          encryptedOnly: !/^(1|true|yes|on)$/i.test(String(process.env.EXPORT_PLAINTEXT || '')),
          overrideHost: '',
          overridePort: 0,
          customCleanHosts: [],
          subBaseUrl: '',
          xrayLegacyFormat: false,
          exportFormats: { base64: true, clash: true, singbox: true, xray: true }
        },
        tuning: {
          fragmentEnabled: true,
          fragmentPackets: 'tlshello',
          fragmentLength: '100-200',
          fragmentInterval: '10-20',
          noiseEnabled: false,
          muxEnabled: true,
          muxProtocol: 'h2mux',
          muxMaxStreams: 8,
          muxPadding: true,
          routingMode: 'global',
          dnsMode: 'doh',
          dnsServer: 'https://1.1.1.1/dns-query',
          fallbackDns: '1.1.1.1',
          serverDnsMode: String(process.env.SB_DNS || 'local').toLowerCase() === 'doh' ? 'doh'
            : (String(process.env.SB_DNS || '').toLowerCase() === 'udp' ? 'udp' : 'local'),
          tcpFastOpen: true,
          tcpMultiPath: false,
          tcpKeepAliveIdle: 60,
          tcpCongestion: 'bbr',
          blockAds: false,
          blockBitTorrent: false,
          blockQuic: false
        },
        customNodes: [],
        paths: bkSanitizePaths(null)
      }
    };
  }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function cleanRange(v, fallback, maxVal = 65535) {
    const s = String(v == null ? '' : v).trim();
    const m = /^(\d{1,5})(?:-(\d{1,5}))?$/.exec(s);
    if (!m) return fallback;
    const a = Math.max(1, Math.min(maxVal, parseInt(m[1], 10)));
    const b = m[2] ? Math.max(a, Math.min(maxVal, parseInt(m[2], 10))) : a;
    return m[2] ? `${a}-${b}` : String(a);
  }

  function sanitizeBranding(raw, base) {
    const b = clone(base);
    const s = (raw && typeof raw === 'object') ? raw : {};
    if (s.brandName !== undefined) b.brandName = String(s.brandName).trim().slice(0, 32) || base.brandName;
    if (s.panelTitle !== undefined) b.panelTitle = String(s.panelTitle).trim().slice(0, 64) || `${b.brandName} | پنل مدیریت`;
    if (s.panelTagline !== undefined) b.panelTagline = String(s.panelTagline).trim().slice(0, 96);
    if (s.nodePrefix !== undefined) b.nodePrefix = String(s.nodePrefix).slice(0, 64);
    if (s.subTitleTemplate !== undefined) {
      let tpl = String(s.subTitleTemplate).trim().slice(0, 120) || BK_DEFAULT_SUB_TITLE_TPL;
      // migrate pre-2.1 and 2.1.0 defaults to the emoji-rich default
      if (tpl === BK_LEGACY_SUB_TITLE_TPL || tpl === BK_LEGACY_SUB_TITLE_TPL_210) tpl = BK_DEFAULT_SUB_TITLE_TPL;
      b.subTitleTemplate = tpl;
    }
    if (s.subFileNameTemplate !== undefined) b.subFileNameTemplate = String(s.subFileNameTemplate).trim().slice(0, 64) || '{brand}-{user}';
    if (s.remarkTemplate !== undefined) {
      let tpl = String(s.remarkTemplate).trim().slice(0, 160) || BK_DEFAULT_REMARK_TPL;
      if (tpl === BK_LEGACY_REMARK_TPL || tpl === BK_LEGACY_REMARK_TPL_210) tpl = BK_DEFAULT_REMARK_TPL;
      b.remarkTemplate = tpl;
    }
    if (s.useLiveRemark !== undefined) b.useLiveRemark = !!s.useLiveRemark;
    if (s.nodeNames && typeof s.nodeNames === 'object' && !Array.isArray(s.nodeNames)) {
      const cleaned = {};
      let cnt = 0;
      for (const k of Object.keys(s.nodeNames)) {
        const key = String(k || '').trim().slice(0, 96);
        const val = String(s.nodeNames[k] == null ? '' : s.nodeNames[k]).trim().slice(0, 64);
        if (!key || !val) continue;
        cleaned[key] = val;
        if (++cnt >= 80) break;
      }
      b.nodeNames = cleaned;
    }
    if (s.subPageTitle !== undefined) b.subPageTitle = String(s.subPageTitle).trim().slice(0, 64);
    if (s.subPageSubtitle !== undefined) b.subPageSubtitle = String(s.subPageSubtitle).trim().slice(0, 120);
    if (s.subAnnouncement !== undefined) b.subAnnouncement = String(s.subAnnouncement).trim().slice(0, 400);
    if (s.subAnnouncementTone !== undefined && ALLOWED_ANN_TONES.includes(s.subAnnouncementTone)) b.subAnnouncementTone = s.subAnnouncementTone;
    if (s.subUpdateInterval !== undefined) {
      const iv = parseInt(s.subUpdateInterval, 10);
      if (isFinite(iv)) b.subUpdateInterval = Math.max(1, Math.min(168, iv));
    }
    if (s.supportUrl !== undefined) b.supportUrl = bkCleanUrl(s.supportUrl);
    if (s.channelUrl !== undefined) b.channelUrl = bkCleanUrl(s.channelUrl);
    if (s.channelLabel !== undefined) b.channelLabel = String(s.channelLabel).trim().slice(0, 40) || 'کانال تلگرام';
    if (s.logoText !== undefined) b.logoText = String(s.logoText).trim().slice(0, 6);
    if (s.logoUrl !== undefined) b.logoUrl = bkCleanUrl(s.logoUrl);
    if (s.footerText !== undefined) b.footerText = String(s.footerText).trim().slice(0, 160);
    if (s.subTheme !== undefined && ALLOWED_SUB_THEMES.includes(s.subTheme)) b.subTheme = s.subTheme;
    if (s.subAccent !== undefined) b.subAccent = bkCleanHex(s.subAccent, base.subAccent);
    if (s.subCardStyle !== undefined && ALLOWED_CARD_STYLES.includes(s.subCardStyle)) b.subCardStyle = s.subCardStyle;
    if (s.panelDefaultAccent !== undefined && ALLOWED_PANEL_ACCENTS.includes(s.panelDefaultAccent)) b.panelDefaultAccent = s.panelDefaultAccent;
    if (s.panelDefaultTheme !== undefined && ['dark', 'light'].includes(s.panelDefaultTheme)) b.panelDefaultTheme = s.panelDefaultTheme;
    if (s.panelDefaultDensity !== undefined && ['comfortable', 'compact'].includes(s.panelDefaultDensity)) b.panelDefaultDensity = s.panelDefaultDensity;
    if (s.panelBgEffect !== undefined) b.panelBgEffect = !!s.panelBgEffect;
    for (const k of ['showGauges', 'showStats', 'showConfigs', 'showApps', 'showOneClickImport', 'showQrInline', 'showNodeLatency', 'showSupportBtn']) {
      if (s[k] !== undefined) b[k] = !!s[k];
    }
    if (s.defaultSubTab !== undefined && ALLOWED_SUB_TABS.includes(s.defaultSubTab)) b.defaultSubTab = s.defaultSubTab;
    if (Array.isArray(s.hiddenApps)) b.hiddenApps = s.hiddenApps.map((x) => String(x).toLowerCase()).filter((x) => ALLOWED_APPS.includes(x));
    if (s.customNotice !== undefined) b.customNotice = String(s.customNotice).trim().slice(0, 500);
    return b;
  }

  function sanitizeProtocols(raw, base) {
    const p = clone(base);
    const s = (raw && typeof raw === 'object') ? raw : {};

    if (s.enable && typeof s.enable === 'object') {
      for (const k of CUTTABLE_KEYS) {
        if (s.enable[k] !== undefined) p.enable[k] = !!s.enable[k];
      }
      // Enforce shared-port ALPN h2 rule: vlessGrpcTls & trojanGrpcTls cannot both be active.
      if (p.enable.vlessGrpcTls && p.enable.trojanGrpcTls) {
        if (s.enable.trojanGrpcTls === true && s.enable.vlessGrpcTls !== true) p.enable.vlessGrpcTls = false;
        else p.enable.trojanGrpcTls = false;
      }
    }

    if (s.reality && typeof s.reality === 'object') {
      const r = s.reality;
      if (r.targets !== undefined) {
        const list = Array.isArray(r.targets) ? r.targets : String(r.targets || '').split(/[,;\n\s]+/);
        const cleaned = [];
        for (const item of list) {
          const t = bkRealityCleanTarget(item);
          if (t && !cleaned.includes(t) && cleaned.length < 6) cleaned.push(t);
        }
        p.reality.targets = cleaned.length ? cleaned : DEFAULT_REALITY_TARGETS.slice();
      }
      if (r.targetPort !== undefined) {
        const tp = parseInt(r.targetPort, 10);
        if (isFinite(tp) && tp >= 1 && tp <= 65535) p.reality.targetPort = tp;
      }
      if (r.fingerprintMode !== undefined && ALLOWED_REALITY_FP.includes(r.fingerprintMode)) p.reality.fingerprintMode = r.fingerprintMode;
      if (r.flow !== undefined) p.reality.flow = r.flow === 'xtls-rprx-vision' ? 'xtls-rprx-vision' : '';
      if (r.spiderX !== undefined) {
        const sx = String(r.spiderX || '/').trim().slice(0, 64);
        p.reality.spiderX = sx.startsWith('/') ? sx : '/' + sx;
      }
      if (r.show !== undefined) p.reality.show = !!r.show;
    }

    if (s.tls && typeof s.tls === 'object') {
      const t = s.tls;
      if (t.sni !== undefined) p.tls.sni = bkCleanCleanHost(t.sni);
      if (t.wsHost !== undefined) p.tls.wsHost = bkCleanCleanHost(t.wsHost);
      if (t.fingerprint !== undefined) {
        const fp = String(t.fingerprint || '').trim().toLowerCase();
        p.tls.fingerprint = (fp === '' || fp === 'none') ? '' : (ALLOWED_FP.includes(fp) ? fp : p.tls.fingerprint);
      }
      if (t.alpn !== undefined) {
        const al = Array.isArray(t.alpn) ? t.alpn : String(t.alpn || '').split(',');
        p.tls.alpn = al.map((x) => String(x).trim()).filter((x) => /^[a-z0-9./_-]{1,24}$/i.test(x)).slice(0, 4);
      }
      if (t.allowInsecure !== undefined) p.tls.allowInsecure = !!t.allowInsecure;
      if (t.minVersion !== undefined && ['1.2', '1.3'].includes(String(t.minVersion))) p.tls.minVersion = String(t.minVersion);
      if (t.maxVersion !== undefined && ['1.2', '1.3'].includes(String(t.maxVersion))) p.tls.maxVersion = String(t.maxVersion);
      if (p.tls.minVersion === '1.3') p.tls.maxVersion = '1.3';
      if (t.cipherSuites !== undefined) {
        const cs = Array.isArray(t.cipherSuites) ? t.cipherSuites : String(t.cipherSuites || '').split(',');
        p.tls.cipherSuites = cs.map((x) => String(x).trim().toUpperCase()).filter((x) => ALLOWED_CIPHERS.includes(x));
      }
      if (t.enablePcsPinning !== undefined) p.tls.enablePcsPinning = !!t.enablePcsPinning;
    }

    if (s.xhttp && typeof s.xhttp === 'object') {
      const x = s.xhttp;
      if (x.mode !== undefined && ALLOWED_XHTTP_MODES.includes(x.mode)) p.xhttp.mode = x.mode;
      if (x.alpn !== undefined) {
        const al = Array.isArray(x.alpn) ? x.alpn : String(x.alpn || '').split(',');
        p.xhttp.alpn = al.map((i) => String(i).trim()).filter((i) => /^[a-z0-9./_-]{1,24}$/i.test(i)).slice(0, 4);
      }
      if (x.xPaddingBytes !== undefined) p.xhttp.xPaddingBytes = cleanRange(x.xPaddingBytes, '100-1000', 4096);
      if (x.scMaxEachPostBytes !== undefined) {
        const v = parseInt(x.scMaxEachPostBytes, 10);
        if (isFinite(v)) p.xhttp.scMaxEachPostBytes = Math.max(10000, Math.min(10000000, v));
      }
      if (x.scMinPostsIntervalMs !== undefined) {
        const v = parseInt(x.scMinPostsIntervalMs, 10);
        if (isFinite(v)) p.xhttp.scMinPostsIntervalMs = Math.max(5, Math.min(5000, v));
      }
      if (x.xmux !== undefined) p.xhttp.xmux = !!x.xmux;
      if (x.maxConcurrency !== undefined) p.xhttp.maxConcurrency = cleanRange(x.maxConcurrency, '16-32', 128);
      if (x.noGRPCHeader !== undefined) p.xhttp.noGRPCHeader = !!x.noGRPCHeader;
    }

    if (s.transports && typeof s.transports === 'object') {
      const tr = s.transports;
      if (tr.wsEarlyData !== undefined) {
        const v = parseInt(tr.wsEarlyData, 10);
        if (isFinite(v)) p.transports.wsEarlyData = Math.max(0, Math.min(65536, v));
      }
      if (tr.wsHeartbeat !== undefined) {
        const v = parseInt(tr.wsHeartbeat, 10);
        if (isFinite(v)) p.transports.wsHeartbeat = Math.max(0, Math.min(300, v));
      }
      if (tr.grpcIdleTimeout !== undefined) {
        const v = parseInt(tr.grpcIdleTimeout, 10);
        if (isFinite(v)) p.transports.grpcIdleTimeout = Math.max(10, Math.min(600, v));
      }
      if (tr.grpcHealthTimeout !== undefined) {
        const v = parseInt(tr.grpcHealthTimeout, 10);
        if (isFinite(v)) p.transports.grpcHealthTimeout = Math.max(5, Math.min(120, v));
      }
    }

    if (s.export && typeof s.export === 'object') {
      const ex = s.export;
      if (ex.encryptedOnly !== undefined) p.export.encryptedOnly = !!ex.encryptedOnly;
      if (ex.overrideHost !== undefined) p.export.overrideHost = bkCleanCleanHost(ex.overrideHost);
      if (ex.overridePort !== undefined) {
        const pt = parseInt(ex.overridePort, 10) || 0;
        p.export.overridePort = pt >= 1 && pt <= 65535 ? pt : 0;
      }
      if (ex.subBaseUrl !== undefined) p.export.subBaseUrl = bkCleanUrl(ex.subBaseUrl).replace(/\/+$/, '');
      if (ex.xrayLegacyFormat !== undefined) p.export.xrayLegacyFormat = !!ex.xrayLegacyFormat;
      if (Array.isArray(ex.customCleanHosts)) {
        const hosts = [];
        for (const h of ex.customCleanHosts) {
          if (!h || typeof h !== 'object') continue;
          const host = bkCleanCleanHost(h.host);
          if (!host) continue;
          const port = parseInt(h.port, 10) || 0;
          hosts.push({
            id: String(h.id || crypto.randomBytes(4).toString('hex')).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 16),
            host,
            port: port >= 1 && port <= 65535 ? port : 0,
            label: String(h.label || host).trim().slice(0, 32),
            sni: bkCleanCleanHost(h.sni || ''),
            enabled: h.enabled !== false
          });
          if (hosts.length >= 12) break;
        }
        p.export.customCleanHosts = hosts;
      }
      if (ex.exportFormats && typeof ex.exportFormats === 'object') {
        for (const k of ['base64', 'clash', 'singbox', 'xray']) {
          if (ex.exportFormats[k] !== undefined) p.export.exportFormats[k] = !!ex.exportFormats[k];
        }
      }
    }

    if (s.tuning && typeof s.tuning === 'object') {
      const tu = s.tuning;
      if (tu.fragmentEnabled !== undefined) p.tuning.fragmentEnabled = !!tu.fragmentEnabled;
      if (tu.fragmentPackets !== undefined) {
        const pk = String(tu.fragmentPackets).trim().toLowerCase();
        p.tuning.fragmentPackets = /^(tlshello|1-\d+|tlshello,1-\d+)$/.test(pk) ? pk : 'tlshello';
      }
      if (tu.fragmentLength !== undefined) p.tuning.fragmentLength = cleanRange(tu.fragmentLength, '100-200', 4096);
      if (tu.fragmentInterval !== undefined) p.tuning.fragmentInterval = cleanRange(tu.fragmentInterval, '10-20', 500);
      if (tu.noiseEnabled !== undefined) p.tuning.noiseEnabled = !!tu.noiseEnabled;
      if (tu.muxEnabled !== undefined) p.tuning.muxEnabled = !!tu.muxEnabled;
      if (tu.muxProtocol !== undefined && ALLOWED_MUX_PROTO.includes(tu.muxProtocol)) p.tuning.muxProtocol = tu.muxProtocol;
      if (tu.muxMaxStreams !== undefined) {
        const ms = parseInt(tu.muxMaxStreams, 10);
        if (isFinite(ms)) p.tuning.muxMaxStreams = Math.max(1, Math.min(64, ms));
      }
      if (tu.muxPadding !== undefined) p.tuning.muxPadding = !!tu.muxPadding;
      if (tu.routingMode !== undefined && ALLOWED_ROUTING.includes(tu.routingMode)) p.tuning.routingMode = tu.routingMode;
      if (tu.dnsMode !== undefined && ALLOWED_DNS_MODES.includes(tu.dnsMode)) p.tuning.dnsMode = tu.dnsMode;
      if (tu.dnsServer !== undefined) p.tuning.dnsServer = String(tu.dnsServer).trim().slice(0, 120) || 'https://1.1.1.1/dns-query';
      if (tu.fallbackDns !== undefined) p.tuning.fallbackDns = String(tu.fallbackDns).trim().slice(0, 64) || '1.1.1.1';
      if (tu.serverDnsMode !== undefined && ['local', 'udp', 'doh'].includes(tu.serverDnsMode)) p.tuning.serverDnsMode = tu.serverDnsMode;
      if (tu.tcpFastOpen !== undefined) p.tuning.tcpFastOpen = !!tu.tcpFastOpen;
      if (tu.tcpMultiPath !== undefined) p.tuning.tcpMultiPath = !!tu.tcpMultiPath;
      if (tu.tcpKeepAliveIdle !== undefined) {
        const ka = parseInt(tu.tcpKeepAliveIdle, 10);
        if (isFinite(ka)) p.tuning.tcpKeepAliveIdle = Math.max(10, Math.min(600, ka));
      }
      if (tu.tcpCongestion !== undefined && ['bbr', 'cubic', 'reno', ''].includes(tu.tcpCongestion)) p.tuning.tcpCongestion = tu.tcpCongestion;
      for (const k of ['blockAds', 'blockBitTorrent', 'blockQuic']) {
        if (tu[k] !== undefined) p.tuning[k] = !!tu[k];
      }
    }

    if (s.paths && typeof s.paths === 'object') {
      p.paths = bkSanitizePaths(s.paths);
    }

    if (Array.isArray(s.customNodes)) {
      const list = [];
      for (const item of s.customNodes) {
        if (!item || typeof item !== 'object') continue;
        const uri = String(item.uri || '').trim();
        if (!/^(vless|vmess|trojan|ss|hysteria2|hy2|tuic|wireguard):\/\/\S+$/i.test(uri)) continue;
        list.push({
          id: String(item.id || crypto.randomBytes(4).toString('hex')).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 16),
          name: String(item.name || '').trim().slice(0, 64),
          uri: uri.slice(0, 4096),
          note: String(item.note || '').trim().slice(0, 120),
          enabled: item.enabled !== false
        });
        if (list.length >= 30) break;
      }
      p.customNodes = list;
    }

    return p;
  }

  function save() {
    if (!file || !data) return;
    try {
      const tmp = file + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
      fs.renameSync(tmp, file);
      writable = true;
    } catch (err) {
      writable = false;
      Logger.warn('Could not save settings.json: ' + err.message);
    }
  }

  function ensure() {
    if (!data) data = makeDefaults(BK_CONFIG);
    return data;
  }

  return {
    CUTTABLE_KEYS,
    ALLOWED_FP,
    ALLOWED_REALITY_FP,
    ALLOWED_XHTTP_MODES,
    ALLOWED_SUB_THEMES,
    ALLOWED_CARD_STYLES,
    ALLOWED_PANEL_ACCENTS,
    ALLOWED_ROUTING,
    ALLOWED_DNS_MODES,
    ALLOWED_MUX_PROTO,
    ALLOWED_APPS,
    ALLOWED_CIPHERS,
    init(dataDir, baseCfg) {
      const def = makeDefaults(baseCfg);
      file = path.join(dataDir, 'settings.json');
      try {
        if (fs.existsSync(file)) {
          const parsed = JSON.parse(fs.readFileSync(file, 'utf8')) || {};
          data = {
            v: 1,
            branding: sanitizeBranding(parsed.branding, def.branding),
            protocols: sanitizeProtocols(parsed.protocols, def.protocols)
          };
          writable = true;
        } else {
          data = def;
          save();
        }
      } catch (err) {
        Logger.warn('Could not read settings.json, using defaults: ' + err.message);
        data = def;
      }
      if (baseCfg) this.applyToConfig(baseCfg);
      Logger.info(`Settings store: ${file} (${writable ? 'saved' : 'defaults'})`);
      return data;
    },
    defaults(baseCfg) { return makeDefaults(baseCfg || BK_CONFIG); },
    get() { return clone(ensure()); },
    getBranding() { return clone(ensure().branding); },
    getProtocols() { return clone(ensure().protocols); },
    publicBranding() {
      const b = ensure().branding;
      return {
        brandName: b.brandName,
        panelTitle: b.panelTitle,
        panelTagline: b.panelTagline,
        subPageTitle: b.subPageTitle,
        subPageSubtitle: b.subPageSubtitle,
        subAnnouncement: b.subAnnouncement,
        subAnnouncementTone: b.subAnnouncementTone,
        supportUrl: b.supportUrl,
        channelUrl: b.channelUrl,
        channelLabel: b.channelLabel,
        logoText: b.logoText,
        logoUrl: b.logoUrl,
        footerText: b.footerText,
        panelDefaultAccent: b.panelDefaultAccent,
        panelDefaultTheme: b.panelDefaultTheme,
        panelDefaultDensity: b.panelDefaultDensity,
        panelBgEffect: b.panelBgEffect,
        subTheme: b.subTheme,
        subAccent: b.subAccent,
        subCardStyle: b.subCardStyle
      };
    },
    updateBranding(patch) {
      const d = ensure();
      d.branding = sanitizeBranding(patch, d.branding);
      save();
      return clone(d.branding);
    },
    updateProtocols(patch) {
      const d = ensure();
      d.protocols = sanitizeProtocols(patch, d.protocols);
      save();
      return clone(d.protocols);
    },
    resetSection(section, baseCfg) {
      const def = makeDefaults(baseCfg || BK_CONFIG);
      const d = ensure();
      if (section === 'branding' || section === 'all') d.branding = def.branding;
      if (section === 'protocols' || section === 'all') d.protocols = def.protocols;
      save();
      if (baseCfg) this.applyToConfig(baseCfg);
      return clone(d);
    },
    restore(obj, baseCfg) {
      const def = makeDefaults(baseCfg || BK_CONFIG);
      const d = ensure();
      if (obj && obj.branding) d.branding = sanitizeBranding(obj.branding, def.branding);
      if (obj && obj.protocols) d.protocols = sanitizeProtocols(obj.protocols, def.protocols);
      save();
      if (baseCfg) this.applyToConfig(baseCfg);
      return clone(d);
    },
    applyToConfig(config) {
      if (!config) return config;
      const d = ensure();
      config.brand = d.branding.brandName || config.brand;
      config.product = d.branding.brandName || config.product;
      config.nodePrefix = d.branding.nodePrefix;
      config.channelUrl = d.branding.channelUrl || config.channelUrl;
      config.enable = config.enable || {};
      for (const k of CUTTABLE_KEYS) config.enable[k] = !!d.protocols.enable[k];
      // Non-cuttable shared-key protocols stay strictly disabled for security.
      for (const off of ['shadowsocks', 'shadowTlsVless', 'ssWs', 'hysteria2', 'wireguard', 'tuic', 'socks', 'httpProxy', 'argo']) {
        config.enable[off] = false;
      }
      config.reality = Object.assign({}, config.reality, {
        targets: d.protocols.reality.targets.slice(),
        target: d.protocols.reality.targets[0] || 'www.microsoft.com',
        targetPort: d.protocols.reality.targetPort || 443
      });
      if (d.protocols.export.subBaseUrl) config.subBase = d.protocols.export.subBaseUrl;
      return config;
    },
    persisted() { return writable; }
  };
})();

// --- Parse custom manual URIs into node objects (for Clash / Sing-box / Xray / UI) ---
function bkParseCustomNode(item) {
  if (!item || !item.uri) return null;
  const raw = String(item.uri).trim();
  const scheme = raw.split('://')[0].toLowerCase();
  try {
    if (scheme === 'vmess') {
      const obj = JSON.parse(Buffer.from(raw.slice(8).split('#')[0], 'base64').toString('utf8'));
      if (!obj.add || !obj.port || !obj.id) return null;
      const name = item.name || obj.ps || 'VMess Custom';
      obj.ps = name;
      const uri = 'vmess://' + Buffer.from(JSON.stringify(obj)).toString('base64');
      const isTls = obj.tls === 'tls' || obj.tls === true;
      const netType = obj.net || 'tcp';
      if (netType === 'httpupgrade') return null; // HTTPUpgrade support removed
      const port = parseInt(obj.port, 10) || 443;
      const clash = { name, type: 'vmess', server: obj.add, port, uuid: obj.id, alterId: parseInt(obj.aid, 10) || 0, cipher: obj.scy || 'auto', network: netType, tls: isTls };
      if (isTls) { clash.servername = obj.sni || obj.host || obj.add; if (obj.fp) clash['client-fingerprint'] = obj.fp; if (obj.alpn) clash.alpn = String(obj.alpn).split(',').map((x) => x.trim()).filter(Boolean); if (obj.allowInsecure) clash['skip-cert-verify'] = true; if (obj.pcs) clash.fingerprint = obj.pcs; }
      if (netType === 'ws') clash['ws-opts'] = { path: obj.path || '/', headers: { Host: obj.host || obj.add } };
      if (netType === 'grpc') clash['grpc-opts'] = { 'grpc-service-name': obj.path || '' };
      const sb = { type: 'vmess', tag: name, server: obj.add, server_port: port, uuid: obj.id, alter_id: parseInt(obj.aid, 10) || 0, security: obj.scy || 'auto' };
      if (isTls) { sb.tls = { enabled: true, server_name: obj.sni || obj.host || obj.add, insecure: !!obj.allowInsecure }; if (obj.fp) sb.tls.utls = { enabled: true, fingerprint: obj.fp }; if (obj.alpn) sb.tls.alpn = String(obj.alpn).split(',').map((x) => x.trim()).filter(Boolean); }
      if (netType === 'ws') sb.transport = { type: 'ws', path: obj.path || '/', headers: { Host: obj.host || obj.add } };
      if (netType === 'grpc') sb.transport = { type: 'grpc', service_name: obj.path || '' };
      const type = `VMess-${netType.toUpperCase()}${isTls ? '-TLS' : ''}`;
      return { id: item.id, custom: true, name, type, label: name, note: item.note || 'Custom', compat: true, uri, clash, singboxOutbound: [sb], singboxJson: JSON.stringify([sb], null, 2) };
    }
    const u = new URL(raw);
    const frag = u.hash ? decodeURIComponent(u.hash.slice(1)) : '';
    const name = item.name || frag || `${scheme.toUpperCase()} Custom`;
    u.hash = encodeURIComponent(name);
    const host = u.hostname.replace(/^\[|\]$/g, '');
    const port = parseInt(u.port, 10) || 443;
    const sp = u.searchParams;
    if (scheme === 'vless') {
      const uuid = decodeURIComponent(u.username);
      const sec = (sp.get('security') || 'none').toLowerCase();
      const netType = (sp.get('type') || 'tcp').toLowerCase();
      if (netType === 'httpupgrade') return null; // HTTPUpgrade support removed
      const sni = sp.get('sni') || sp.get('host') || host;
      const fp = sp.get('fp') || 'chrome';
      const flow = sp.get('flow') || '';
      const alpn = sp.get('alpn') ? sp.get('alpn').split(',').map((x) => x.trim()).filter(Boolean) : [];
      const hostHdr = sp.get('host') || sni;
      const pathVal = sp.get('path') || '/';
      const svc = sp.get('serviceName') || '';
      const pbk = sp.get('pbk') || '';
      const sid = sp.get('sid') || '';
      const pcs = sp.get('pcs') || '';
      const insecure = sp.get('allowInsecure') === '1' || sp.get('insecure') === '1';
      let clash = null;
      if (netType !== 'xhttp' && netType !== 'splithttp') {
        clash = { name, type: 'vless', server: host, port, uuid, network: netType, tls: sec !== 'none' };
        if (flow) clash.flow = flow;
        if (sec === 'reality') { clash.servername = sni; clash['client-fingerprint'] = fp; clash['reality-opts'] = { 'public-key': pbk, 'short-id': sid }; }
        else if (sec === 'tls') { clash.servername = sni; clash['client-fingerprint'] = fp; if (alpn.length) clash.alpn = alpn; if (insecure) clash['skip-cert-verify'] = true; if (pcs) clash.fingerprint = pcs; }
        if (netType === 'ws') clash['ws-opts'] = { path: pathVal, headers: { Host: hostHdr } };
        if (netType === 'grpc') clash['grpc-opts'] = { 'grpc-service-name': svc };
      }
      let sb = null;
      if (netType !== 'xhttp' && netType !== 'splithttp') {
        sb = { type: 'vless', tag: name, server: host, server_port: port, uuid };
        if (flow) sb.flow = flow;
        if (sec === 'reality') sb.tls = { enabled: true, server_name: sni, reality: { enabled: true, public_key: pbk, short_id: sid }, utls: { enabled: true, fingerprint: fp } };
        else if (sec === 'tls') { sb.tls = { enabled: true, server_name: sni, insecure, utls: { enabled: true, fingerprint: fp } }; if (alpn.length) sb.tls.alpn = alpn; }
        if (netType === 'ws') sb.transport = { type: 'ws', path: pathVal, headers: { Host: hostHdr } };
        if (netType === 'grpc') sb.transport = { type: 'grpc', service_name: svc };
      }
      const type = sec === 'reality' ? 'VLESS-REALITY' : `VLESS-${netType.toUpperCase()}${sec === 'tls' ? '-TLS' : ''}`;
      return {
        id: item.id, custom: true, name, type, label: name, note: item.note || 'Custom', compat: true, uri: u.toString(),
        clash, singboxOutbound: sb ? [sb] : null, singboxJson: sb ? JSON.stringify([sb], null, 2) : null,
        xrayExtra: (netType === 'xhttp' || netType === 'splithttp') ? { server: host, port, uuid, sni, fp, alpn, host: hostHdr, path: pathVal, mode: sp.get('mode') || 'auto', security: sec, pbk, sid, pcs } : null
      };
    }
    if (scheme === 'trojan') {
      const password = decodeURIComponent(u.username);
      const sec = (sp.get('security') || 'tls').toLowerCase();
      const netType = (sp.get('type') || 'tcp').toLowerCase();
      if (netType === 'httpupgrade') return null; // HTTPUpgrade support removed
      const sni = sp.get('sni') || sp.get('peer') || host;
      const fp = sp.get('fp') || 'chrome';
      const alpn = sp.get('alpn') ? sp.get('alpn').split(',').map((x) => x.trim()).filter(Boolean) : [];
      const hostHdr = sp.get('host') || sni;
      const pathVal = sp.get('path') || '/';
      const svc = sp.get('serviceName') || '';
      const insecure = sp.get('allowInsecure') === '1' || sp.get('insecure') === '1';
      const pcs = sp.get('pcs') || '';
      const clash = sec !== 'none' ? { name, type: 'trojan', server: host, port, password, sni, network: netType, tls: true, 'client-fingerprint': fp, 'skip-cert-verify': insecure } : null;
      if (clash && pcs) clash.fingerprint = pcs;
      if (clash && alpn.length) clash.alpn = alpn;
      if (clash && netType === 'ws') clash['ws-opts'] = { path: pathVal, headers: { Host: hostHdr } };
      if (clash && netType === 'grpc') clash['grpc-opts'] = { 'grpc-service-name': svc };
      const sb = { type: 'trojan', tag: name, server: host, server_port: port, password };
      if (sec !== 'none') { sb.tls = { enabled: true, server_name: sni, insecure, utls: { enabled: true, fingerprint: fp } }; if (alpn.length) sb.tls.alpn = alpn; }
      if (netType === 'ws') sb.transport = { type: 'ws', path: pathVal, headers: { Host: hostHdr } };
      if (netType === 'grpc') sb.transport = { type: 'grpc', service_name: svc };
      return { id: item.id, custom: true, name, type: `Trojan-${netType.toUpperCase()}${sec !== 'none' ? '-TLS' : ''}`, label: name, note: item.note || 'Custom', compat: true, uri: u.toString(), clash, singboxOutbound: [sb], singboxJson: JSON.stringify([sb], null, 2) };
    }
    return { id: item.id, custom: true, name, type: scheme.toUpperCase(), label: name, note: item.note || 'Custom', compat: ['ss'].includes(scheme), uri: u.toString(), clash: null, singboxOutbound: null };
  } catch (_) {
    return null;
  }
}

/** Real TLS 1.3 handshake probe for a Reality SNI decoy target. */
function bkProbeSniTarget(target, port = 443, timeoutMs = 4500) {
  return new Promise((resolve) => {
    const clean = bkRealityCleanTarget(target);
    if (!clean || bkIsLoopbackHost(clean)) return resolve({ target: String(target || ''), ok: false, ms: 0, error: clean ? 'private/local target blocked' : 'invalid hostname' });
    const started = Date.now();
    let settled = false;
    const done = (obj) => {
      if (settled) return;
      settled = true;
      try { sock.destroy(); } catch (_) {}
      resolve(Object.assign({ target: clean, port, ms: Date.now() - started }, obj));
    };
    const sock = tls.connect({
      host: clean,
      port: port || 443,
      servername: clean,
      ALPNProtocols: ['h2', 'http/1.1'],
      minVersion: 'TLSv1.2',
      rejectUnauthorized: true
    }, () => {
      const proto = sock.getProtocol() || '';
      const alpn = sock.alpnProtocol || '';
      const cert = sock.getPeerCertificate ? sock.getPeerCertificate() : {};
      const cn = (cert && cert.subject && cert.subject.CN) || '';
      const isTls13 = proto === 'TLSv1.3';
      const isH2 = alpn === 'h2';
      done({ ok: isTls13, tlsVersion: proto, alpn, h2: isH2, certCn: cn, error: isTls13 ? '' : `TLS ${proto || 'unknown'} (Reality needs TLSv1.3)` });
    });
    sock.setTimeout(timeoutMs, () => done({ ok: false, error: 'timeout' }));
    sock.on('error', (e) => done({ ok: false, error: (e && e.code) || (e && e.message) || 'connect error' }));
  });
}

/** Structured runtime system metrics. */
function bkSystemStats() {
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  const usedMem = Math.max(0, totalMem - freeMem);
  const mem = process.memoryUsage();
  const loads = os.loadavg ? os.loadavg() : [0, 0, 0];
  return {
    platform: os.platform(),
    arch: os.arch(),
    hostname: os.hostname(),
    nodeVersion: process.version,
    cpuCount: (os.cpus() || []).length || 1,
    loadAvg: loads.map((n) => +Number(n || 0).toFixed(2)),
    uptimeSec: Math.floor(process.uptime()),
    osUptimeSec: Math.floor(os.uptime()),
    mem: { total: totalMem, used: usedMem, free: freeMem, pct: totalMem > 0 ? +((usedMem / totalMem) * 100).toFixed(1) : 0 },
    proc: { rss: mem.rss, heapUsed: mem.heapUsed, heapTotal: mem.heapTotal }
  };
}

/** Identify expected, non-actionable engine log noise (graceful reload shutdowns, aborted local mux/Reality probes, deprecation notices). */
function bkIsBenignEngineLog(line) {
  const s = String(line || '');
  if (!s) return false;
  if (/is deprecated|Please migrate/i.test(s)) return true;
  if (/transport\/internet\/splithttp:\s*failed to serve HTTP for XHTTP\s*>\s*http:\s*Server closed/i.test(s)) return true;
  if (/inbound\/vless\[vless-reality-in(?:-\d+)?\]:\s*process connection from 127\.0\.0\.1:\d+:\s*(?:EOF|connection reset by peer|TLS handshake:\s*REALITY:\s*processed invalid connection)/i.test(s)) return true;
  return false;
}

/** Read the last N lines of a log file safely. */
function bkTailLog(file, maxLines = 120) {
  try {
    if (!file || !fs.existsSync(file)) return { exists: false, lines: [], errors: 0, warnings: 0 };
    const st = fs.statSync(file);
    const len = Math.min(st.size, 64 * 1024);
    const fd = fs.openSync(file, 'r');
    const buf = Buffer.alloc(len);
    fs.readSync(fd, buf, 0, len, st.size - len);
    fs.closeSync(fd);
    const all = buf.toString('utf8').replace(/\x1b\[[0-9;]*m/g, '').split(/\r?\n/).filter(Boolean);
    const lines = all.slice(-Math.max(10, Math.min(300, maxLines)));
    let errors = 0, warnings = 0;
    for (const l of lines) {
      if (bkIsBenignEngineLog(l)) continue;
      if (/FATAL|ERROR|panic|failed/i.test(l)) errors++;
      else if (/WARN/i.test(l)) warnings++;
    }
    return { exists: true, size: st.size, lines, errors, warnings };
  } catch (err) {
    return { exists: false, lines: [], errors: 0, warnings: 0, error: err.message };
  }
}

// --- Module: lib/ports.js ---
/**
 * Finds an available TCP port on localhost (127.0.0.1)
 */
function findFreePort(exclude) {
  return allocatePorts(1, { exclude });
}

/**
 * Allocates `count` distinct free loopback ports.
 *
 * BK_UNIQUE_PORTS_APPLIED: the old implementation bound :0, closed the socket and returned
 * the number, so the kernel was free to hand the very same ephemeral port to the next call
 * (seen in production as vless-reality-in and vless-grpc-in both on :42411 ->
 * "bind: address already in use" and a sing-box crash-loop). Every listener is now kept
 * open until the whole batch is chosen, so the OS cannot reuse a port inside the batch,
 * and `options.exclude` (a Set shared across calls) reserves ports that are not bound
 * here (the public port, Xray's port, previously allocated ports...).
 */
async function allocatePorts(count = 1, options = {}) {
  const want = Math.max(1, Math.floor(Number(count) || 1));
  const exclude = options.exclude instanceof Set ? options.exclude : new Set(Array.isArray(options.exclude) ? options.exclude : []);
  const maxAttempts = Math.max(100, want * 20);
  const held = [];
  const ports = [];
  let attempts = 0;
  let consecutiveErrors = 0;

  const bindOne = () => new Promise((resolve) => {
    const srv = net.createServer();
    srv.unref();
    const onError = (err) => { try { srv.close(); } catch (_) {} resolve({ error: err }); };
    srv.once('error', onError);
    srv.listen(0, '127.0.0.1', () => {
      srv.removeListener('error', onError);
      const address = srv.address();
      const port = typeof address === 'object' && address ? address.port : null;
      if (!port) { try { srv.close(); } catch (_) {} return resolve({ error: new Error('no ephemeral port assigned') }); }
      resolve({ srv, port });
    });
  });

  try {
    while (ports.length < want) {
      if (++attempts > maxAttempts) {
        throw new Error(`allocatePorts: could not find ${want} unique free port(s) after ${maxAttempts} attempts`);
      }
      const bound = await bindOne();
      if (!bound || bound.error) {
        if (++consecutiveErrors >= 10) {
          throw new Error(`allocatePorts: loopback bind failed: ${bound && bound.error ? bound.error.message : 'unknown error'}`);
        }
        continue;
      }
      consecutiveErrors = 0;
      if (exclude.has(bound.port)) {
        await new Promise((resolve) => bound.srv.close(() => resolve()));
        continue;
      }
      exclude.add(bound.port);
      ports.push(bound.port);
      held.push(bound.srv); // stays bound until the batch is complete
    }
  } finally {
    await Promise.all(held.map((srv) => new Promise((resolve) => { try { srv.close(() => resolve()); } catch (_) { resolve(); } })));
  }
  return want === 1 ? ports[0] : ports;
}

/**
 * BK_UNIQUE_PORTS_APPLIED: drop inbounds whose listen_port is already claimed by an
 * earlier inbound. Two listeners on the same loopback port make sing-box exit with
 * "bind: address already in use" and crash-loop; the earlier (core) inbound wins and the
 * duplicate is reported loudly instead of taking the whole engine down.
 */
function bkDropDuplicateInboundPorts(inbounds) {
  if (!Array.isArray(inbounds)) return inbounds;
  const owner = new Map();
  const dropped = [];
  for (let i = 0; i < inbounds.length;) {
    const ib = inbounds[i];
    const port = ib && Number(ib.listen_port);
    if (!port) { i++; continue; }
    const firstTag = owner.get(port);
    if (firstTag) {
      dropped.push(`${ib.tag} (:${port}, already bound by ${firstTag})`);
      inbounds.splice(i, 1);
      continue;
    }
    owner.set(port, ib.tag || 'inbound');
    i++;
  }
  if (dropped.length) {
    Logger.error('sing-box duplicate inbound port skipped: ' + dropped.join('; '));
  }
  return inbounds;
}

// --- Module: lib/state.js ---
function deriveX25519PublicKey(privBase64) {
  try {
    if (!privBase64 || typeof privBase64 !== 'string') return null;
    const privBuf = Buffer.from(privBase64.trim(), 'base64');
    if (privBuf.length !== 32) return null;
    const pkcs8 = Buffer.concat([Buffer.from('302e020100300506032b656e04220420', 'hex'), privBuf]);
    const keyObj = crypto.createPrivateKey({ key: pkcs8, format: 'der', type: 'pkcs8' });
    return crypto.createPublicKey(keyObj).export({ type: 'spki', format: 'der' }).subarray(-32).toString('base64');
  } catch {
    return null;
  }
}

class StateManager {
  constructor(paths, initialConfig) {
    this.paths = paths;
    this.config = initialConfig;
    this.state = {
      uuid: '',
      hy2Password: '',
      hy2ObfsPassword: '',
      realityPrivateKey: '',
      realityPublicKey: '',
      realityShortId: '',
      shadowTlsPassword: '',
      shadowsocksPassword: '',
      wireguardPrivateKey: '',
      wireguardPublicKey: '',
      wireguardClientPrivateKey: '',
      wireguardClientPublicKey: '',
      publicIp: '',
      links: [],
      clashYaml: '',
      singboxJson: '',
      xrayJson: '',
      base64Sub: '',
      updatedAt: null
    };
  }

  loadOrCreate() {
    try {
      fs.mkdirSync(this.paths.dataDir, { recursive: true });
      if (fs.existsSync(this.paths.stateFile)) {
        const raw = fs.readFileSync(this.paths.stateFile, 'utf8');
        const parsed = JSON.parse(raw);
        this.state = { ...this.state, ...parsed };
      }
    } catch (err) {
      Logger.warn(`Failed to read existing state.json: ${err.message}. Generating fresh state.`);
    }

    // UUID: Config (env UUID) -> Persisted state -> Generate
    if (this.config.uuid) {
      const raw = String(this.config.uuid).trim();
      if (BK_UUID_RE.test(raw)) {
        this.state.uuid = raw.toLowerCase();
      } else {
        // sing-box rejects non-UUID ids (the whole config would fail): derive a stable UUID from the value instead.
        const h = crypto.createHash('sha256').update(raw).digest();
        h[6] = (h[6] & 0x0f) | 0x40; h[8] = (h[8] & 0x3f) | 0x80;
        const x = h.subarray(0, 16).toString('hex');
        this.state.uuid = `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20, 32)}`;
        Logger.warn('UUID env value is not a valid UUID (xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx); using a stable UUID derived from it.');
      }
    } else if (!this.state.uuid || !BK_UUID_RE.test(this.state.uuid)) {
      this.state.uuid = crypto.randomUUID();
    }

    // Hysteria2 credentials
    this.state.hy2Password = this.state.uuid;
    if (!this.state.hy2ObfsPassword) {
      this.state.hy2ObfsPassword = crypto.randomBytes(8).toString('hex');
    }

    // ShadowTLS credentials
    if (this.config.shadowTls.password) {
      this.state.shadowTlsPassword = this.config.shadowTls.password;
    } else if (!this.state.shadowTlsPassword) {
      this.state.shadowTlsPassword = crypto.randomBytes(12).toString('hex');
    }

    // Shadowsocks credentials
    if (this.config.shadowsocks.password) {
      this.state.shadowsocksPassword = this.config.shadowsocks.password;
    } else if (!this.state.shadowsocksPassword) {
      this.state.shadowsocksPassword = crypto.randomBytes(16).toString('base64url');
    }
    // Shadowsocks 2022 needs a base64 key of exactly 16/32 bytes
    const ssKeyLen = bkSs2022KeyLen(this.config.shadowsocks.method || '');
    if (ssKeyLen) {
      let ok = false;
      try { ok = /^[A-Za-z0-9+/]+={0,2}$/.test(this.state.shadowsocksPassword) && Buffer.from(this.state.shadowsocksPassword, 'base64').length === ssKeyLen; } catch (_) {}
      if (!ok) {
        if (this.config.shadowsocks.password) Logger.warn(`SS_PASSWORD is not a base64 ${ssKeyLen}-byte key (required by ${this.config.shadowsocks.method}); using a generated key.`);
        this.state.ssKey2022 = (this.state.ssKey2022 && Buffer.from(this.state.ssKey2022, 'base64').length === ssKeyLen) ? this.state.ssKey2022 : crypto.randomBytes(ssKeyLen).toString('base64');
        this.state.shadowsocksPassword = this.state.ssKey2022;
      }
    }

    // Reality shortId (only if enabled)
    if (!(this.config.enable && this.config.enable.reality)) {
      this.state.realityShortId = '';
    } else if (this.config.reality.shortId) {
      this.state.realityShortId = this.config.reality.shortId;
    } else if (!this.state.realityShortId) {
      this.state.realityShortId = crypto.randomBytes(4).toString('hex');
    }

    if (this.config.enable && this.config.enable.wireguard) {
    // WireGuard keypairs (Server & Client)
    const isValidKey = (k) => typeof k === 'string' && k.trim().length >= 40;
    let srvPriv = this.state.wireguardPrivateKey;
    let srvPub = this.state.wireguardPublicKey;
    let cliPriv = this.state.wireguardClientPrivateKey;
    let cliPub = this.state.wireguardClientPublicKey;

    if (!isValidKey(srvPriv) || !isValidKey(srvPub)) {
      try {
        const srv = crypto.generateKeyPairSync('x25519');
        srvPriv = srv.privateKey.export({ type: 'pkcs8', format: 'der' }).subarray(-32).toString('base64');
        srvPub = srv.publicKey.export({ type: 'spki', format: 'der' }).subarray(-32).toString('base64');
      } catch (err) {
        Logger.warn(`Failed to generate WireGuard server keypair: ${err.message}`);
      }
    } else {
      const derived = deriveX25519PublicKey(srvPriv);
      if (derived) srvPub = derived;
    }

    if (!isValidKey(cliPriv) || !isValidKey(cliPub)) {
      try {
        const cli = crypto.generateKeyPairSync('x25519');
        cliPriv = cli.privateKey.export({ type: 'pkcs8', format: 'der' }).subarray(-32).toString('base64');
        cliPub = cli.publicKey.export({ type: 'spki', format: 'der' }).subarray(-32).toString('base64');
      } catch (err) {
        Logger.warn(`Failed to generate WireGuard client keypair: ${err.message}`);
      }
    } else {
      const derived = deriveX25519PublicKey(cliPriv);
      if (derived) cliPub = derived;
    }

    this.state.wireguardPrivateKey = srvPriv;
    this.state.wireguardPublicKey = srvPub;
    this.state.wireguardClientPrivateKey = cliPriv;
    this.state.wireguardClientPublicKey = cliPub;
    } else {
      this.state.wireguardPrivateKey = '';
      this.state.wireguardPublicKey = '';
      this.state.wireguardClientPrivateKey = '';
      this.state.wireguardClientPublicKey = '';
    }

    this.save();
    return this.state;
  }

  setRealityKeys(privateKey, publicKey) {
    this.state.realityPrivateKey = privateKey;
    this.state.realityPublicKey = publicKey;
    this.save();
  }

  setWireGuardKeys(serverPriv, serverPub, clientPriv, clientPub) {
    this.state.wireguardPrivateKey = serverPriv;
    this.state.wireguardPublicKey = serverPub;
    this.state.wireguardClientPrivateKey = clientPriv;
    this.state.wireguardClientPublicKey = clientPub;
    this.save();
  }

  setLinks(links, clashYaml = '', singboxJson = '', xrayJson = '') {
    this.state.links = links;
    this.state.clashYaml = clashYaml;
    this.state.singboxJson = singboxJson;
    this.state.xrayJson = xrayJson;
    this.state.base64Sub = Buffer.from(links.join('\n')).toString('base64');
    this.save();
  }

  setPublicIp(ip) {
    this.state.publicIp = ip;
    this.save();
  }

  save() {
    try {
      this.state.updatedAt = new Date().toISOString();
      fs.mkdirSync(this.paths.dataDir, { recursive: true });
      fs.writeFileSync(this.paths.stateFile, JSON.stringify(this.state, null, 2), 'utf8');
    } catch (err) {
      Logger.warn(`Could not save state.json: ${err.message}`);
    }
  }
}

StateManager.deriveX25519PublicKey = deriveX25519PublicKey;

// --- Module: lib/binaries.js ---
/**
 * Normalizes system architecture to sing-box and xray standard
 */
function getNormalizedArch() {
  const arch = os.arch();
  if (arch === 'arm64' || arch === 'aarch64') {
    return { sb: 'arm64', xray: 'arm64-v8a', cf: 'arm64' };
  }
  return { sb: 'amd64', xray: '64', cf: 'amd64' };
}

/**
 * Checks free disk space in megabytes using df -m if on Linux
 */
function checkDiskSpaceMb(dir) {
  if (os.platform() !== 'linux') return 1024; // assume OK on dev machines
  try {
    const res = spawnSync('df', ['-m', dir], { encoding: 'utf8', timeout: 3000 });
    if (res.status === 0 && res.stdout) {
      const lines = res.stdout.trim().split('\n');
      if (lines.length >= 2) {
        const parts = lines[1].trim().split(/\s+/);
        const avail = parseInt(parts[3], 10);
        if (!isNaN(avail)) return avail;
      }
    }
  } catch {
    // ignore
  }
  return null;
}

/**
 * Download a file with timeout and streaming
 */
async function downloadToFile(url, destPath) {
  const tempPath = `${destPath}.tmp_${Date.now()}`;
  const writer = fs.createWriteStream(tempPath);

  try {
    const resp = await axios({
      method: 'get',
      url,
      responseType: 'stream',
      timeout: 60000,
      headers: {
        'User-Agent': 'AZGate/1.0'
      }
    });

    await new Promise((resolve, reject) => {
      resp.data.pipe(writer);
      writer.on('finish', resolve);
      writer.on('error', reject);
    });

    fs.renameSync(tempPath, destPath);
    if (os.platform() !== 'win32') {
      fs.chmodSync(destPath, 0o755);
    }
    return true;
  } catch (err) {
    try { if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath); } catch {}
    throw err;
  }
}

/** Extract a single file (by base name) from a .zip without external tools (Railway images may lack unzip). */
function extractFromZip(zipPath, wantNames) {
  const buf = fs.readFileSync(zipPath);
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('zip: end of central directory not found');
  const count = buf.readUInt16LE(eocd + 10);
  let off = buf.readUInt32LE(eocd + 16);
  for (let k = 0; k < count; k++) {
    if (buf.readUInt32LE(off) !== 0x02014b50) throw new Error('zip: bad central directory');
    const method = buf.readUInt16LE(off + 10);
    const crc = buf.readUInt32LE(off + 16) >>> 0;
    const csize = buf.readUInt32LE(off + 20);
    const usize = buf.readUInt32LE(off + 24);
    const nlen = buf.readUInt16LE(off + 28), elen = buf.readUInt16LE(off + 30), clen = buf.readUInt16LE(off + 32);
    const lho = buf.readUInt32LE(off + 42);
    const name = buf.toString('utf8', off + 46, off + 46 + nlen);
    off += 46 + nlen + elen + clen;
    const base = name.split('/').pop();
    if (!wantNames.includes(base)) continue;
    if (buf.readUInt32LE(lho) !== 0x04034b50) throw new Error('zip: bad local header');
    const start = lho + 30 + buf.readUInt16LE(lho + 26) + buf.readUInt16LE(lho + 28);
    const raw = buf.subarray(start, start + csize);
    let data;
    if (method === 0) data = Buffer.from(raw);
    else if (method === 8) data = zlib.inflateRawSync(raw);
    else throw new Error('zip: unsupported compression method ' + method);
    if (data.length !== usize) throw new Error('zip: size mismatch for ' + base);
    if (typeof zlib.crc32 === 'function' && (zlib.crc32(data) >>> 0) !== crc) throw new Error('zip: CRC mismatch for ' + base);
    return { name: base, data };
  }
  return null;
}

/** Fetch "<url>.dgst" (Xray release format) and return the SHA-256 hex, or null if unavailable. */
async function fetchSha256Digest(url) {
  try {
    const r = await axios.get(url + '.dgst', { timeout: 20000, responseType: 'text', headers: { 'User-Agent': 'AZGate/1.0' } });
    const m = /SHA2?-?256[^=]*=\s*([0-9a-f]{64})/i.exec(String(r.data || ''));
    return m ? m[1].toLowerCase() : null;
  } catch (_) {
    return null;
  }
}

class BinaryManager {
  constructor(config) {
    this.config = config;
    this.paths = config.paths;
    this.arch = getNormalizedArch();
  }

  ensureDirectories() {
    fs.mkdirSync(this.paths.dataDir, { recursive: true });
    fs.mkdirSync(this.paths.binDir, { recursive: true });
    fs.mkdirSync(this.paths.certDir, { recursive: true });
  }

  async ensureSingBox() {
    this.ensureDirectories();
    const bin = this.paths.singboxBin;

    // Check if valid executable already exists
    if (fs.existsSync(bin)) {
      try {
        const stat = fs.statSync(bin);
        if (stat.size > 1024 * 1024) {
          if (os.platform() !== 'win32') fs.chmodSync(bin, 0o755);
          // BK_BINVERIFY_APPLIED: size alone is not proof of a usable binary - an
          // interrupted download lands here as a truncated file that is still >1MB.
          // Ask the binary to identify itself; if it cannot, discard and re-download.
          if (verifyBinary(bin, os.platform() === 'win32' ? ['version'] : ['version'])) {
            return true;
          }
          Logger.warn('Cached sing-box binary failed its self-check - re-downloading.');
          try { fs.unlinkSync(bin); } catch {}
        }
      } catch {}
    }

    const freeMb = checkDiskSpaceMb(this.paths.binDir);
    if (freeMb !== null && freeMb < 40) {
      Logger.warn(`Low disk space (~${freeMb}MB free). sing-box download might fail with ENOSPC.`);
    }

    const ver = this.config.singBoxVersion || '1.14.4';
    const osType = os.platform() === 'win32' ? 'windows' : 'linux';
    const ext = osType === 'windows' ? 'zip' : 'tar.gz';
    const tarName = `sing-box-${ver}-${osType}-${this.arch.sb}.${ext}`;
    const url = process.env.SB_URL || `https://github.com/SagerNet/sing-box/releases/download/v${ver}/${tarName}`;
    const archivePath = path.join(this.paths.binDir, tarName);

    Logger.step(`Downloading sing-box v${ver} (${osType}-${this.arch.sb})...`);

    // BK_SBINSTALL_APPLIED: retry like ensureXray(), and never leave a partial binary.
    for (let attempt = 1; attempt <= 3; attempt++) {
      const tmpBin = bin + '.new';
      try {
        await downloadToFile(url, archivePath);

        let data = null;

        if (osType === 'windows') {
          // The Windows release asset is a .zip. Previously this branch did not exist, so
          // the binary was never extracted and the engine stayed unusable on Windows.
          const entry = extractFromZip(archivePath, ['sing-box.exe']);
          if (!entry) throw new Error('sing-box.exe not found in archive');
          data = entry.data;
        } else {
          const extDir = path.join(this.paths.binDir, `sb_extract_${Date.now()}`);
          fs.mkdirSync(extDir, { recursive: true });
          try {
            const tarRes = spawnSync('tar', ['-xzf', archivePath, '-C', extDir]);
            if (tarRes.status !== 0) throw new Error(`tar extraction failed: ${tarRes.stderr}`);

            // Locate sing-box inside the extracted directory tree.
            let foundBin = null;
            for (const f of fs.readdirSync(extDir)) {
              const sub = path.join(extDir, f);
              if (fs.statSync(sub).isDirectory()) {
                const candidate = path.join(sub, 'sing-box');
                if (fs.existsSync(candidate)) { foundBin = candidate; break; }
              }
            }
            if (!foundBin && fs.existsSync(path.join(extDir, 'sing-box'))) {
              foundBin = path.join(extDir, 'sing-box');
            }
            if (!foundBin) throw new Error('sing-box binary not found in archive');
            data = fs.readFileSync(foundBin);
          } finally {
            try { fs.rmSync(extDir, { recursive: true, force: true }); } catch (_) {}
          }
        }

        // Write to a temp name, then rename - an interrupted write never becomes `bin`.
        fs.writeFileSync(tmpBin, data);
        if (os.platform() !== 'win32') fs.chmodSync(tmpBin, 0o755);
        fs.renameSync(tmpBin, bin);

        // BK_SBINSTALL_APPLIED: success means it RUNS, not merely that bytes were written.
        if (!verifyBinary(bin, ['version'])) {
          throw new Error('extracted sing-box binary does not run');
        }

        Logger.success(`sing-box v${ver} engine installed and verified.`);
        return true;
      } catch (err) {
        Logger.warn(`sing-box download attempt ${attempt}/3 failed: ${err.message}`);
        try { if (fs.existsSync(tmpBin)) fs.unlinkSync(tmpBin); } catch (_) {}
        if (attempt < 3) await new Promise((r) => setTimeout(r, 2000 * attempt));
      } finally {
        try { if (fs.existsSync(archivePath)) fs.unlinkSync(archivePath); } catch (_) {}
      }
    }

    Logger.error('sing-box installation error: all download attempts failed.');
    return false;
  }

  async ensureXray() {
    this.ensureDirectories();
    const bin = this.paths.xrayBin;
    const want = String(process.env.XRAY_VERSION || this.config.xrayVersion || '').trim().replace(/^v/i, '');
    const probe = () => {
      try {
        const r = spawnSync(bin, ['version'], { encoding: 'utf8', timeout: 15000 });
        const m = /Xray\s+v?(\d+\.\d+\.\d+)/.exec(r.stdout || '');
        return r.status === 0 && m ? m[1] : null;
      } catch (_) { return null; }
    };

    if (fs.existsSync(bin)) {
      if (os.platform() !== 'win32') { try { fs.chmodSync(bin, 0o755); } catch (_) {} }
      const have = probe();
      if (have && (!want || want === have)) {
        Logger.success(`Xray-core ${have} ready (cached in ${this.paths.binDir}).`);
        return true;
      }
      if (have) Logger.info(`Xray-core ${have} cached but XRAY_VERSION=${want} requested - downloading.`);
      else Logger.warn('Cached Xray-core binary is not runnable - re-downloading.');
    }

    const freeMb = checkDiskSpaceMb(this.paths.binDir);
    if (freeMb !== null && freeMb < 60) {
      Logger.warn(`Low disk space (~${freeMb}MB free). Xray-core download might fail.`);
    }

    const osType = os.platform() === 'win32' ? 'windows' : 'linux';
    const zipName = `Xray-${osType}-${this.arch.xray}.zip`;
    const url = process.env.XRAY_URL || (want
      ? `https://github.com/XTLS/Xray-core/releases/download/v${want}/${zipName}`
      : `https://github.com/XTLS/Xray-core/releases/latest/download/${zipName}`);
    const exeName = osType === 'windows' ? 'xray.exe' : 'xray';
    Logger.step(`Downloading Xray-core ${want ? 'v' + want : '(latest stable)'} (${osType}-${this.arch.xray})...`);

    for (let attempt = 1; attempt <= 3; attempt++) {
      const archivePath = path.join(this.paths.binDir, `${zipName}.${Date.now()}`);
      const tmpBin = bin + '.new';
      try {
        await downloadToFile(url, archivePath);
        if (!process.env.XRAY_URL) {
          const expected = await fetchSha256Digest(url);
          const actual = crypto.createHash('sha256').update(fs.readFileSync(archivePath)).digest('hex');
          if (expected && expected !== actual) throw new Error('SHA-256 mismatch (download corrupted)');
          if (expected) Logger.info('Xray-core archive SHA-256 verified.');
          else Logger.warn('Xray-core .dgst not available; skipped SHA-256 check.');
        }
        const entry = extractFromZip(archivePath, [exeName]);
        if (!entry) throw new Error(exeName + ' not found in archive');
        fs.writeFileSync(tmpBin, entry.data);
        if (os.platform() !== 'win32') fs.chmodSync(tmpBin, 0o755);
        fs.renameSync(tmpBin, bin);
        const ver = probe();
        if (!ver) throw new Error('downloaded binary does not run');
        Logger.success(`Xray-core ${ver} installed (${osType}-${this.arch.xray}).`);
        return true;
      } catch (err) {
        Logger.warn(`Xray-core download attempt ${attempt}/3 failed: ${err.message}`);
        await new Promise(r => setTimeout(r, 2000 * attempt));
      } finally {
        try { fs.unlinkSync(archivePath); } catch (_) {}
        try { if (fs.existsSync(tmpBin)) fs.unlinkSync(tmpBin); } catch (_) {}
      }
    }
    Logger.error('Xray-core unavailable - VLESS-XHTTP disabled for this run.');
    return false;
  }

  async ensureCloudflared() {
    this.ensureDirectories();
    const bin = this.paths.cloudflaredBin;

    if (fs.existsSync(bin)) {
      try {
        if (fs.statSync(bin).size > 1024 * 1024) {
          if (os.platform() !== 'win32') fs.chmodSync(bin, 0o755);
          return true;
        }
      } catch {}
    }

    const url = os.platform() === 'win32'
      ? `https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-${this.arch.cf === 'arm64' ? 'arm64' : 'amd64'}.exe`
      : `https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-${this.arch.cf}`;

    Logger.step('Downloading optional Cloudflare Argo tunnel agent (cloudflared)...');

    try {
      await downloadToFile(url, bin);
      if (os.platform() !== 'win32') fs.chmodSync(bin, 0o755);
      Logger.success('cloudflared installed successfully.');
      return true;
    } catch (err) {
      Logger.warn(`Optional cloudflared download skipped: ${err.message}. Argo tunnel will be inactive.`);
      return false;
    }
  }
}

// --- Module: lib/cert.js ---
function asn1(tag, ...children) {
  const content = Buffer.concat(children);
  let len;
  if (content.length < 128) {
    len = Buffer.from([content.length]);
  } else if (content.length < 256) {
    len = Buffer.from([0x81, content.length]);
  } else if (content.length < 65536) {
    len = Buffer.from([0x82, (content.length >> 8) & 0xff, content.length & 0xff]);
  } else {
    len = Buffer.from([0x83, (content.length >> 16) & 0xff, (content.length >> 8) & 0xff, content.length & 0xff]);
  }
  return Buffer.concat([Buffer.from([tag]), len, content]);
}

function seq(...ch) { return asn1(0x30, ...ch); }
function int(val) { return asn1(0x02, Buffer.isBuffer(val) ? val : Buffer.from([val])); }
function oid(bytes) { return asn1(0x06, Buffer.from(bytes)); }
function utf8(str) { return asn1(0x0c, Buffer.from(str, 'utf8')); }
function utcTime(d) {
  const pad = n => String(n).padStart(2, '0');
  const s = String(d.getUTCFullYear()).slice(2) + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + pad(d.getUTCSeconds()) + 'Z';
  return asn1(0x17, Buffer.from(s, 'ascii'));
}

function generateSelfSignedCert(commonName = 'localhost') {
  const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
  const spkiDer = publicKey.export({ type: 'spki', format: 'der' });

  // sha256WithRSAEncryption: 1.2.840.113549.1.1.11
  const sigAlg = seq(oid([0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x0b]), Buffer.from([0x05, 0x00]));
  const name = seq(asn1(0x31, seq(oid([0x55, 0x04, 0x03]), utf8(commonName))));
  const now = new Date();
  const notAfter = new Date(now.getTime() + 365 * 24 * 3600 * 1000);
  const validity = seq(utcTime(now), utcTime(notAfter));
  const serial = crypto.randomBytes(8);
  serial[0] &= 0x7f; // Ensure positive integer

  const tbs = seq(
    asn1(0xa0, int(2)), // v3
    int(serial),
    sigAlg,
    name,
    validity,
    name,
    spkiDer
  );

  const sig = crypto.sign('sha256', tbs, privateKey);
  const bitSig = Buffer.concat([Buffer.from([0x00]), sig]);
  const certDer = seq(tbs, sigAlg, asn1(0x03, bitSig));
  const certPem = '-----BEGIN CERTIFICATE-----\n' + certDer.toString('base64').match(/.{1,64}/g).join('\n') + '\n-----END CERTIFICATE-----\n';
  const keyPem = privateKey.export({ type: 'pkcs8', format: 'pem' });

  return { certPem, keyPem };
}

function ensureTlsCertificates(certPath, keyPath, sni = 'localhost') {
  try {
    if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
      const c = fs.readFileSync(certPath, 'utf8');
      const k = fs.readFileSync(keyPath, 'utf8');
      if (c.includes('BEGIN CERTIFICATE') && k.includes('PRIVATE KEY')) {
        // BK_PROTOCOLS_APPLIED: renew the self-signed cert shortly before it expires (it is valid for 365 days)
        let expiring = false;
        try { expiring = new Date(new crypto.X509Certificate(c).validTo).getTime() - Date.now() < 3 * 86400000; } catch (_) {}
        if (!expiring) return { cert: c, key: k };
        Logger.warn('Self-signed TLS certificate expired / expiring: generating a new one (TLS links get a new pcs fingerprint).');
      }
    }
  } catch (_) {}

  const certDir = path.dirname(certPath);
  try {
    fs.mkdirSync(certDir, { recursive: true });
  } catch (_) {}

  // 1. Try openssl if available
  try {
    const res = spawnSync('openssl', [
      'req', '-x509', '-newkey', 'rsa:2048', '-nodes',
      '-subj', `/CN=${sni}`,
      '-keyout', keyPath,
      '-out', certPath,
      '-days', '365'
    ], { timeout: 15000 });
    if (res.status === 0 && fs.existsSync(certPath) && fs.existsSync(keyPath)) {
      return {
        cert: fs.readFileSync(certPath, 'utf8'),
        key: fs.readFileSync(keyPath, 'utf8')
      };
    }
  } catch (_) {}

  // 2. Pure JS fallback
  try {
    const { certPem, keyPem } = generateSelfSignedCert(sni);
    fs.writeFileSync(keyPath, keyPem, 'utf8');
    fs.writeFileSync(certPath, certPem, 'utf8');
    return { cert: certPem, key: keyPem };
  } catch (err) {
    Logger.error(`Failed to generate TLS cert: ${err.message}`);
    return null;
  }
}

/** SHA-256 of the served certificate (DER, hex) for Xray's pinnedPeerCertSha256 / share-link "pcs" and Clash "fingerprint". */
function bkCertSha256(certPath) {
  try {
    const st = fs.statSync(certPath);
    if (bkCertSha256._c && bkCertSha256._c.m === st.mtimeMs && bkCertSha256._c.p === certPath) return bkCertSha256._c.v;
    const v = new crypto.X509Certificate(fs.readFileSync(certPath)).fingerprint256.replace(/:/g, '').toLowerCase();
    bkCertSha256._c = { p: certPath, m: st.mtimeMs, v };
    return v;
  } catch (_) { return ''; }
}

// --- Module: lib/engines/singbox.js ---
class SingBoxEngine {
  constructor(config, stateManager, allocatedPorts) {
    this.config = config;
    this.paths = config.paths;
    this.stateManager = stateManager;
    this.ports = allocatedPorts;
    this.process = null;
    this._clashSecret = crypto.randomBytes(16).toString('hex');
    this._clashEnabled = false;
    this._clashPollTimer = null;
    this._clashPolling = false;
    this._clashReady = false;
    this._seenConns = new Map();
    this._liveByUid = new Map();
    this._clashSeenPorts = new Map();
    this._logConnToPort = new Map();
    this._portToUid = new Map();
    this._portResetSet = new Set();
    this._lastPrune = 0;
  }

  clashActive() {
    return !!(this._clashEnabled && this.ports.clashApi && this.running() && this._clashReady);
  }

  /** Whether sing-box accounting (clash_api) is configured and running. */
  isAccountingActive() {
    return !!(this._clashEnabled && this.ports.clashApi && this.running());
  }

  liveCount(uid) {
    return this._liveByUid.get(String(uid || '')) || 0;
  }

  uidForPort(port) {
    const e = this._portToUid.get(Number(port) || 0);
    return e ? e.uid : '';
  }

  getClashPortStats(port) {
    return this._clashSeenPorts.get(Number(port) || 0) || null;
  }

  consumePortReset(port) {
    const p = Number(port) || 0;
    if (!this._portResetSet.has(p)) return false;
    this._portResetSet.delete(p);
    return true;
  }

  markUserReset(uid) {
    const target = String(uid || '');
    if (!target) return;
    for (const [port, info] of this._portToUid.entries()) {
      if (info && info.uid === target) this._portResetSet.add(port);
    }
    for (const [port, info] of this._clashSeenPorts.entries()) {
      if (info && info.uid === target) this._portResetSet.add(port);
    }
  }

  _pruneTracking() {
    const now = Date.now();
    if (now - this._lastPrune < 15000) return;
    this._lastPrune = now;
    const cutoff = now - 180000;
    for (const [k, v] of this._logConnToPort.entries()) {
      if (v.ts < cutoff || this._logConnToPort.size > 4096) this._logConnToPort.delete(k);
    }
    for (const [k, v] of this._portToUid.entries()) {
      if (v.ts < cutoff || this._portToUid.size > 4096) this._portToUid.delete(k);
    }
    for (const [k, v] of this._clashSeenPorts.entries()) {
      if (v.ts < cutoff && this._clashSeenPorts.size > 4096) this._clashSeenPorts.delete(k);
      else if (v.ts < now - 600000) this._clashSeenPorts.delete(k);
    }
  }

  _parseLogLine(line) {
    if (!line || line.indexOf('inbound/') < 0) return;
    const mFrom = /\[(\d+)\s+\d+ms\]\s+inbound\/[^\s:]+:\s+inbound connection from 127\.0\.0\.1:(\d+)/.exec(line);
    if (mFrom) {
      this._logConnToPort.set(mFrom[1], { port: Number(mFrom[2]), ts: Date.now() });
      this._pruneTracking();
      return;
    }
    const mUser = /\[(\d+)\s+\d+ms\]\s+inbound\/[^\s:]+:\s+\[u_([A-Za-z0-9]+)\]\s+inbound (?:packet )?connection to/.exec(line);
    if (mUser) {
      const entry = this._logConnToPort.get(mUser[1]);
      if (entry && entry.port) {
        this._portToUid.set(entry.port, { uid: mUser[2], ts: Date.now() });
        this._logConnToPort.delete(mUser[1]);
      }
      try { BkUsers.touchOnline(mUser[2]); } catch (_) {}
      this._pruneTracking();
    }
  }

  _clashReq(method, reqPath, timeoutMs = 1500) {
    return new Promise((resolve) => {
      if (!this.ports.clashApi) return resolve(null);
      const req = http.request({
        host: '127.0.0.1',
        port: this.ports.clashApi,
        method,
        path: reqPath,
        headers: { Authorization: 'Bearer ' + this._clashSecret },
        agent: false,
        timeout: timeoutMs
      }, (res) => {
        let body = '';
        res.on('data', (c) => { body += c; });
        res.on('end', () => resolve({ status: res.statusCode, body }));
      });
      req.on('timeout', () => { try { req.destroy(); } catch (_) {} resolve(null); });
      req.on('error', () => resolve(null));
      req.end();
    });
  }

  _deleteClashConn(connId) {
    if (!connId || !this._clashEnabled || !this.ports.clashApi) return;
    this._clashReq('DELETE', '/connections/' + encodeURIComponent(connId), 1500).catch(() => {});
  }

  /** Close every active sing-box connection owned by uid (all protocols incl. Reality/gRPC/TUIC). */
  cutUser(uid) {
    const target = String(uid || '');
    if (!target || !this._clashEnabled || !this.ports.clashApi) return 0;
    let n = 0;
    for (const [id, info] of this._seenConns.entries()) {
      if (info && info.uid === target) {
        this._deleteClashConn(id);
        n++;
      }
    }
    return n;
  }

  async _pollClash() {
    if (this._clashPolling || !this._clashEnabled || !this.ports.clashApi || !this.running()) return;
    this._clashPolling = true;
    try {
      const resp = await this._clashReq('GET', '/connections', 1500);
      if (!resp || resp.status !== 200 || !resp.body) return;
      const data = JSON.parse(resp.body);
      const conns = Array.isArray(data && data.connections) ? data.connections : [];
      this._clashReady = true;
      const now = Date.now();
      const nextSeen = new Map();
      const nextLive = new Map();
      const portAccum = new Map();

      for (const c of conns) {
        if (!c || !c.id) continue;
        let uid = '';
        if (Array.isArray(c.chains)) {
          for (const ch of c.chains) {
            if (typeof ch === 'string' && ch.startsWith('u:')) { uid = ch.slice(2); break; }
          }
        }
        const meta = c.metadata || {};
        const srcPort = (meta.sourceIP === '127.0.0.1' && meta.sourcePort) ? (Number(meta.sourcePort) || 0) : 0;
        if (!uid && srcPort) {
          const mapped = this._portToUid.get(srcPort);
          if (mapped && mapped.uid) uid = mapped.uid;
        }
        if (!uid) continue;

        const up = Math.max(0, Math.floor(Number(c.upload) || 0));
        const down = Math.max(0, Math.floor(Number(c.download) || 0));
        const prev = this._seenConns.get(c.id);
        const du = prev ? Math.max(0, up - prev.up) : up;
        const dd = prev ? Math.max(0, down - prev.down) : down;
        nextSeen.set(c.id, { uid, up, down, srcPort });

        if (srcPort) {
          const cur = portAccum.get(srcPort) || { uid, up: 0, down: 0 };
          cur.up += du;
          cur.down += dd;
          portAccum.set(srcPort, cur);
          const seenPort = this._clashSeenPorts.get(srcPort) || { uid, up: 0, down: 0, ts: now };
          seenPort.uid = uid;
          seenPort.up += du;
          seenPort.down += dd;
          seenPort.ts = now;
          this._clashSeenPorts.set(srcPort, seenPort);
          this._portToUid.set(srcPort, { uid, ts: now });
        }

        if (du > 0 || dd > 0) {
          try { BkUsers.addUsage(uid, du, dd); } catch (_) {}
        } else if (!prev) {
          try { BkUsers.touchOnline(uid); } catch (_) {}
        }

        const uRec = BkUsers.byUid(uid);
        if (!uRec || !BkUsers.isActive(uRec)) {
          this._deleteClashConn(c.id);
        } else {
          nextLive.set(uid, (nextLive.get(uid) || 0) + 1);
        }
      }

      this._seenConns = nextSeen;
      this._liveByUid = nextLive;
      this._pruneTracking();
    } catch (_) {}
    finally {
      this._clashPolling = false;
    }
  }

  _startClashPoll() {
    this._stopClashPoll();
    if (!this._clashEnabled || !this.ports.clashApi) return;
    this._clashPollTimer = setInterval(() => { this._pollClash(); }, 1000);
    if (this._clashPollTimer.unref) this._clashPollTimer.unref();
  }

  _stopClashPoll() {
    if (this._clashPollTimer) { clearInterval(this._clashPollTimer); this._clashPollTimer = null; }
    this._clashReady = false;
    this._liveByUid.clear();
  }

  regenerateRealityKeys() {
    const state = this.stateManager.state;
    state.realityPrivateKey = '';
    state.realityPublicKey = '';
    state.realityShortIds = [];
    state.realityShortId = '';
    this.generateRealityKeys();
    try { this.stateManager.save(); } catch (_) {}
    return { publicKey: state.realityPublicKey, shortIds: state.realityShortIds || [] };
  }

  running() {
    return !!(this.process && !this.process.killed && this.process.exitCode === null);
  }

  generateRealityKeys() {
    if (!(this.config.enable && this.config.enable.reality)) return;
    const state = this.stateManager.state;
    // BK_REALITY_MESH_APPLIED: one stable short id per endpoint, persisted with the state.
    const bkIdsBefore = JSON.stringify(state.realityShortIds || null);
    bkRealityShortIds(state, bkRealityTargets(this.config).length);
    if (JSON.stringify(state.realityShortIds || null) !== bkIdsBefore) {
      try { this.stateManager.save(); } catch (_) {}
      Logger.success('Reality mesh: ' + state.realityShortIds.length + ' endpoint(s) prepared.');
    }
    if (state.realityPrivateKey && state.realityPublicKey) {
      return;
    }

    if (fs.existsSync(this.paths.singboxBin)) {
      try {
        const res = spawnSync(this.paths.singboxBin, ['generate', 'reality-keypair'], {
          encoding: 'utf8',
          timeout: 10000
        });
        const privMatch = /PrivateKey:\s*(\S+)/i.exec(res.stdout || '');
        const pubMatch = /PublicKey:\s*(\S+)/i.exec(res.stdout || '');

        if (privMatch && pubMatch) {
          this.stateManager.setRealityKeys(privMatch[1], pubMatch[1]);
          Logger.success('Generated fresh REALITY keypair.');
          return;
        }
      } catch (_) {}
    }

    // Fallback: Node crypto x25519 keypair
    try {
      const kp = crypto.generateKeyPairSync('x25519');
      const priv = kp.privateKey.export({ type: 'pkcs8', format: 'der' }).subarray(-32).toString('base64url');
      const pub = kp.publicKey.export({ type: 'spki', format: 'der' }).subarray(-32).toString('base64url');
      this.stateManager.setRealityKeys(priv, pub);
      Logger.success('Generated fresh REALITY keypair via crypto.');
    } catch (err) {
      Logger.warn(`Reality keygen error: ${err.message}.`);
    }
  }

  buildJsonConfig() {
    const state = this.stateManager.state;
    const pset = BkSettings.getProtocols();
    const trSet = pset.transports || {};
    const tuSet = pset.tuning || {};
    const rSet = pset.reality || {};
    const tlsSet = pset.tls || {};
    const wsEarly = Number.isFinite(Number(trSet.wsEarlyData)) ? Number(trSet.wsEarlyData) : 2560;
    const wsTransport = (p) => {
      const t = { type: 'ws', path: p };
      if (wsEarly > 0) { t.max_early_data = wsEarly; t.early_data_header_name = 'Sec-WebSocket-Protocol'; }
      return t;
    };
    const bkSbxVer = this.installedVersion();
    const bkSingBoxAtLeast = (want) => bkVerAtLeast(bkSbxVer, want);
    const enable = this.config.enable;
    const P = bkPaths();
    const wsPath = P.vlessWs;
    const vmessPath = P.vmessWs;
    const trPath = P.trojanWs;
    const grpcService = P.grpcService;
    const realityFlow = rSet.flow === 'xtls-rprx-vision' ? 'xtls-rprx-vision' : '';

    const inbounds = [];

    // BK_USERS_APPLIED: every active user (plus the panel owner) is accepted by every protocol inbound,
    // so each client keeps its own credentials while all of them share the same public port.
    const bkU = bkEngineUsers(this.stateManager);

    // 1. VMess + WebSocket (TCP) local inbound
    if ((enable.vmessWs || enable.vmessWsTls) && this.ports.vmessWs) {
      inbounds.push({
        type: 'vmess',
        tag: 'vmess-ws-in',
        listen: '127.0.0.1',
        listen_port: this.ports.vmessWs,
        users: [
          ...bkU.vmess()
        ],
        transport: wsTransport(vmessPath)
      });
    }

    // 2. VLESS + WebSocket (TCP) local inbound (also the WS-TLS backend; Node terminates TLS in front)
    if ((enable.vlessWs || enable.vlessWsTls) && this.ports.vlessWs) {
      inbounds.push({
        type: 'vless',
        tag: 'vless-ws-in',
        listen: '127.0.0.1',
        listen_port: this.ports.vlessWs,
        users: [
          ...bkU.vless('')
        ],
        tls: { enabled: false },
        transport: wsTransport(wsPath)
      });
    }

    // 2b. VLESS + WebSocket + TLS local inbound
    if (enable.vlessWsTls && this.ports.vlessWsTls) {
      ensureTlsCertificates(this.paths.certPath, this.paths.keyPath, this.config.domain || 'www.google.com');
      inbounds.push({
        type: 'vless',
        tag: 'vless-ws-tls-in',
        listen: '127.0.0.1',
        listen_port: this.ports.vlessWsTls,
        users: [
          ...bkU.vless('')
        ],
        tls: {
          enabled: true,
          server_name: this.config.domain || 'www.google.com',
          alpn: ['http/1.1'],
          certificate_path: this.paths.certPath,
          key_path: this.paths.keyPath
        },
        transport: wsTransport(wsPath)
      });
    }

    // 3. VLESS + REALITY (TCP) local inbound - BK_REALITY_MESH_APPLIED: one per SNI target.
    if (enable.reality && this.ports.reality && state.realityPrivateKey) {
      const bkTargets = bkRealityTargets(this.config);
      const bkIds = bkRealityShortIds(state, bkTargets.length);
      const bkPorts = [this.ports.reality].concat(Array.isArray(this.ports.realityExtra) ? this.ports.realityExtra : []);
      bkTargets.forEach((bkTarget, bkIdx) => {
        if (!bkPorts[bkIdx]) return;
        inbounds.push({
          type: 'vless',
          tag: bkIdx === 0 ? 'vless-reality-in' : 'vless-reality-in-' + (bkIdx + 1),
          listen: '127.0.0.1',
          listen_port: bkPorts[bkIdx],
          users: [
            ...bkU.vless(realityFlow)
          ],
          tls: {
            enabled: true,
            // Client SNI, decoy destination and certificate host all agree, so an active
            // probe that is not authenticated sees a coherent TLS 1.3 site.
            server_name: bkTarget,
            // The decoy sites serve h2; offering the same ALPN keeps the ClientHello
            // indistinguishable from a browser visiting that host.
            alpn: ['h2', 'http/1.1'],
            reality: {
              enabled: true,
              handshake: {
                server: bkTarget,
                server_port: rSet.targetPort || this.config.reality.targetPort || 443
              },
              private_key: state.realityPrivateKey,
              // Every endpoint's short id is accepted by every inbound, so a client that
              // lands on the wrong port by SNI reuse still authenticates.
              short_id: bkIds.slice()
            }
          }
        });
      });
    }

    // 5. ShadowTLS v3 + VLESS detour
    if (enable.shadowTlsVless && this.ports.shadowTls) {
      inbounds.push(
        {
          type: 'shadowtls',
          tag: 'shadowtls-in',
          listen: '127.0.0.1',
          listen_port: this.ports.shadowTls,
          version: 3,
          users: [
            { name: 'bk-user', password: state.shadowTlsPassword }
          ],
          handshake: {
            server: this.config.shadowTls.sni || 'www.microsoft.com',
            server_port: 443
          },
          strict_mode: true,
          detour: 'vless-shadowtls-detour'
        },
        {
          type: 'vless',
          tag: 'vless-shadowtls-detour',
          listen: '127.0.0.1',
          listen_port: 0,
          users: [
            ...bkU.vless('')
          ]
        }
      );
    }

    // 6. Shadowsocks (TCP) local inbound
    if (enable.shadowsocks && this.ports.shadowsocks) {
      inbounds.push({
        type: 'shadowsocks',
        tag: 'ss-in',
        listen: '127.0.0.1',
        listen_port: this.ports.shadowsocks,
        method: this.config.shadowsocks.method || 'aes-256-gcm',
        password: state.shadowsocksPassword
      });
    }

    // 7. SOCKS5 (TCP) local inbound
    if (enable.socks && this.ports.socks) {
      inbounds.push({
        type: 'socks',
        tag: 'socks-in',
        listen: '127.0.0.1',
        listen_port: this.ports.socks,
        users: this.config.socks.user
          ? [{ username: this.config.socks.user, password: this.config.socks.pass }]
          : []
      });
    }

    // 8. Plain HTTP Proxy local inbound
    if (enable.httpProxy && this.ports.httpProxy) {
      inbounds.push({
        type: 'http',
        tag: 'http-in',
        listen: '127.0.0.1',
        listen_port: this.ports.httpProxy,
        users: this.config.httpProxy.user
          ? [{ username: this.config.httpProxy.user, password: this.config.httpProxy.pass }]
          : []
      });
    }

    // 9. Trojan + WebSocket (TCP) local inbound (also the WS-TLS backend handled by the gate)
    if ((enable.trojanWs || enable.trojanWsTls) && this.ports.trojanWs) {
      inbounds.push({
        type: 'trojan',
        tag: 'trojan-ws-in',
        listen: '127.0.0.1',
        listen_port: this.ports.trojanWs,
        users: [
          ...bkU.trojan()
        ],
        transport: wsTransport(trPath)
      });
    }

    // 9b. Trojan + gRPC + TLS local inbound
    if (enable.trojanGrpcTls && this.ports.trojanGrpcTls) {
      ensureTlsCertificates(this.paths.certPath, this.paths.keyPath, this.config.domain || 'www.google.com');
      inbounds.push({
        type: 'trojan',
        tag: 'trojan-grpc-tls-in',
        listen: '127.0.0.1',
        listen_port: this.ports.trojanGrpcTls,
        users: [
          ...bkU.trojan()
        ],
        tls: {
          enabled: true,
          server_name: this.config.domain || 'www.google.com',
          alpn: ['h2'],
          certificate_path: this.paths.certPath,
          key_path: this.paths.keyPath
        },
        transport: {
          type: 'grpc',
          service_name: grpcService
        }
      });
    }

    // 10. VLESS + gRPC (TCP) local inbound (also the backend for gRPC-TLS decrypted by the gate's h2 router)
    if ((enable.vlessGrpc || enable.vlessGrpcTls) && this.ports.vlessGrpc) {
      inbounds.push({
        type: 'vless',
        tag: 'vless-grpc-in',
        listen: '127.0.0.1',
        listen_port: this.ports.vlessGrpc,
        users: [
          ...bkU.vless('')
        ],
        tls: { enabled: false },
        transport: {
          type: 'grpc',
          service_name: grpcService
        }
      });
    }

    // 10b. VLESS + gRPC + TLS local inbound (the mux sends TLS ClientHellos offering only ALPN h2 here)
    if (enable.vlessGrpcTls && this.ports.vlessGrpcTls) {
      ensureTlsCertificates(this.paths.certPath, this.paths.keyPath, this.config.domain || 'www.google.com');
      inbounds.push({
        type: 'vless', tag: 'vless-grpc-tls-in', listen: '127.0.0.1', listen_port: this.ports.vlessGrpcTls,
        users: [...bkU.vless('')],
        tls: {
          enabled: true,
          server_name: this.config.domain || 'www.google.com',
          alpn: ['h2'],
          certificate_path: this.paths.certPath,
          key_path: this.paths.keyPath
        },
        transport: { type: 'grpc', service_name: grpcService }
      });
    }

    // 11. TUIC v5 inbound (UDP)
    if (enable.tuic && this.config.tuic) {
      inbounds.push({
        type: 'tuic',
        tag: 'tuic-in',
        listen: '::',
        listen_port: this.config.tuic.port || 8443,
        users: [
          ...bkU.tuic()
        ],
        // BK_PERF_APPLIED: real field name is congestion_control; BBR maximises throughput
        // on lossy/long-haul links where cubic backs off too aggressively.
        congestion_control: this.config.tuic.congestionController || 'bbr',
        // 0-RTT is deliberately off: it saves no meaningful time on an already-multiplexed
        // QUIC session and is replay-attackable.
        zero_rtt_handshake: false,
        heartbeat: '10s',
        tls: {
          enabled: true,
          server_name: this.config.sniHy2 || 'www.google.com',
          alpn: ['h3'],
          certificate_path: this.paths.certPath,
          key_path: this.paths.keyPath
        }
      });
    }

    // BK_UNIQUE_PORTS_APPLIED: last line of defence against two inbounds sharing one
    // loopback port (sing-box would exit with "bind: address already in use").
    bkDropDuplicateInboundPorts(inbounds);

    const outbounds = [
      // domain_strategy on the direct outbound removes a blocking DNS resolution
      // from the hot path; the resolver above is already cached.
      { type: 'direct', tag: 'direct', domain_strategy: 'prefer_ipv4' },
      { type: 'block', tag: 'block' }
    ];
    const routeRules = [];
    // BK_USERS_APPLIED: route each active user through a tagged direct outbound so clash_api
    // reports exact upload/download bytes per authenticated user across EVERY protocol
    // (including REALITY, gRPC, WS, VMess, Trojan, ShadowTLS and TUIC).
    if (this.ports.clashApi) {
      const seenOutTags = new Set();
      for (const eu of (bkU.entries || [])) {
        if (!eu.name || !eu.outTag || seenOutTags.has(eu.outTag)) continue;
        seenOutTags.add(eu.outTag);
        outbounds.push({ type: 'direct', tag: eu.outTag });
        const rule = { auth_user: [eu.name], outbound: eu.outTag };
        if (bkSingBoxAtLeast('1.12.0')) rule.action = 'route';
        routeRules.push(rule);
      }
    }

    const experimental = {
      cache_file: { enabled: false }
    };
    if (this.ports.clashApi) {
      experimental.clash_api = {
        external_controller: '127.0.0.1:' + this.ports.clashApi,
        secret: this._clashSecret
      };
    }

    const cfg = {
      log: {
        level: 'info',
        timestamp: true
      },
      inbounds,
      outbounds,
      // BK_PERF_APPLIED: engine-level performance tuning.
      // dns: a cached, independently-keyed resolver pinned to the direct outbound, so a
      //   repeated name never costs a second round-trip and the lookup cannot be routed
      //   back through the proxy. ipv4_only keeps resolution to one family (faster, and
      //   avoids broken AAAA paths on hosts without working IPv6).
      // BK_HARDEN_APPLIED: encrypted DNS with graceful degradation.
      // Order matters - sing-box uses the first server that answers, so the most
      // block-resistant transport goes first and plain UDP is the last-resort fallback:
      //   1. DoH over 443 (indistinguishable from ordinary HTTPS, survives port blocking)
      //   2. DoT over 853 (encrypted, widely reachable)
      //   3. plain 53 (only if both encrypted paths are unreachable)
      // This removes the plaintext-DNS signature AND the poisoning/hijack vector at once.
      dns: {
        servers: [
          { tag: 'bk-dns-doh', address: 'https://1.1.1.1/dns-query', detour: 'direct' },
          { tag: 'bk-dns-doh2', address: 'https://8.8.8.8/dns-query', detour: 'direct' },
          { tag: 'bk-dns-dot', address: 'tls://1.1.1.1', detour: 'direct' },
          { tag: 'bk-dns-plain', address: '1.1.1.1', detour: 'direct' },
          { tag: 'bk-dns-local', address: 'local', detour: 'direct' }
        ],
        strategy: 'ipv4_only',
        independent_cache: true,
        cache_capacity: 16384
      },
      route: {
        final: 'direct',
        rules: routeRules,
        // auto_detect_interface stops tun-style routing loops on Linux/Windows/macOS.
        auto_detect_interface: true
      },
      experimental
    };

    // BK_PERF_APPLIED: route.default_domain_resolver only exists from sing-box 1.12.0;
    // on older builds it is harmless but inert, so only emit it when supported.
    if (bkSingBoxAtLeast('1.12.0')) cfg.route.default_domain_resolver = { server: 'bk-dns-doh' };

    // Per-inbound perf flags: honor user-tunable settings and avoid incompatible flags.
    for (const ib of inbounds) {
      ib.sniff = true;
      ib.sniff_override_destination = true;
      if (tuSet.tcpFastOpen !== false) ib.tcp_fast_open = true;
      if (tuSet.tcpMultiPath === true) ib.tcp_multi_path = true;
      if (ib.type === 'tuic' || ib.type === 'hysteria2') ib.udp_timeout = '5m';
    }
    // WireGuard similarly benefits from the extended UDP timeout.
    if (cfg.endpoints) {
      for (const ep of cfg.endpoints) { ep.udp_timeout = '5m'; if (tuSet.tcpFastOpen !== false) ep.tcp_fast_open = true; }
    }

    // BK_HARDEN_APPLIED: anti-fingerprinting + idle-resilience on every inbound.
    for (const ib of inbounds) {
      const udpOnly = (ib.type === 'tuic' || ib.type === 'hysteria2');
      const isReality = !!(ib.tls && ib.tls.reality && ib.tls.reality.enabled);
      const isGrpc = !!(ib.transport && ib.transport.type === 'grpc');

      // Multiplexing only for compatible non-Vision, non-gRPC TCP transports.
      // XTLS Vision owns the stream directly; gRPC already multiplexes HTTP/2 streams.
      if (!udpOnly && !isReality && !isGrpc && tuSet.muxEnabled !== false) {
        ib.multiplex = { enabled: true, padding: tuSet.muxPadding !== false };
      }

      // Fragment UDP datagrams so a QUIC/DTLS signature cannot be matched in one packet.
      if (typeof ib.udp_fragment === 'undefined') ib.udp_fragment = true;

      // Bound sniffing: it resolves the real SNI but must never stall on odd traffic.
      ib.sniff_timeout = '300ms';

      // Resolve consistently with the outbound strategy so a name is never split
      // across two families (a classic source of intermittent "half-loads").
      ib.domain_strategy = 'prefer_ipv4';

      // TLS hygiene: refuse anything below configured min_version (default 1.2) and cap at max_version.
      if (ib.tls && ib.tls.enabled) {
        if (!ib.tls.min_version) ib.tls.min_version = tlsSet.minVersion || '1.2';
        if (!ib.tls.max_version) ib.tls.max_version = tlsSet.maxVersion || '1.3';
        if (ib.tls.reality && ib.tls.reality.enabled) {
          if (!ib.tls.reality.max_time_difference) ib.tls.reality.max_time_difference = '1m';
        }
      }
    }

    // WireGuard under endpoints (NOT inbounds)
    if (enable.wireguard && this.config.wireguard && state.wireguardPrivateKey && state.wireguardClientPublicKey) {
      const wgPort = (this.config.wireguard && this.config.wireguard.port) || 51820;
      cfg.endpoints = [
        {
          type: 'wireguard',
          tag: 'wg-in',
          system: false,
          name: 'bk-wg0',
          mtu: this.config.wireguard.mtu || 1420,
          address: [this.config.wireguard.serverIp || '10.66.66.1/24'],
          private_key: state.wireguardPrivateKey,
          listen_port: wgPort,
          peers: [
            {
              public_key: state.wireguardClientPublicKey,
              allowed_ips: [this.config.wireguard.clientIp || '10.66.66.2/32']
            }
          ]
        }
      ];
    }

    return cfg;
  }

  testConfigSync(cfgObj) {
    const tmpFile = path.join(this.paths.dataDir, `test-check-${Date.now()}.json`);
    try {
      fs.writeFileSync(tmpFile, JSON.stringify(cfgObj, null, 2), 'utf8');
      const res = spawnSync(this.paths.singboxBin, ['check', '-c', tmpFile], {
        encoding: 'utf8',
        timeout: 8000
      });
      try { fs.unlinkSync(tmpFile); } catch {}
      // BK_BINVERIFY_APPLIED: when the binary cannot be launched at all, spawnSync sets
      // status=null and leaves stdout/stderr undefined - the reason lives in res.error.
      // Without this fallback the caller logs "...reported: ." and the failure is invisible.
      let reason = (res.stderr || res.stdout || '').trim();
      if (!reason && res.error) reason = String(res.error.message || res.error);
      if (!reason && res.status === null) reason = 'process could not be started';
      if (!reason && res.signal) reason = `terminated by signal ${res.signal}`;
      return {
        ok: res.status === 0,
        error: reason
      };
    } catch (err) {
      try { fs.unlinkSync(tmpFile); } catch {}
      return { ok: false, error: err.message };
    }
  }

  /** The version of the binary that is ACTUALLY on disk (falls back to the pin). */
  installedVersion() {
    if (this._bkVer === undefined) {
      let v = '';
      try { v = bkReadBinaryVersion(this.paths.singboxBin, ['version']); } catch (_) {}
      this._bkVer = v || String(this.config.singBoxVersion || '1.14.4').replace(/^v/i, '');
    }
    return this._bkVer;
  }

  validateAndSanitize(configData) {
    // BK_HEALTH_APPLIED: shape the config for the engine that is really installed.
    configData = bkMigrateSingBoxConfig(configData, this.installedVersion());
    // 1. Initial test
    let check = this.testConfigSync(configData);
    if (check.ok) return configData;

    Logger.warn(`sing-box initial check reported: ${check.error}. Running resilience auto-fix...`);

    // 1a. Graceful fallback for builds compiled without with_clash_api.
    if (configData.experimental && configData.experimental.clash_api) {
      delete configData.experimental.clash_api;
      if (configData.route && Array.isArray(configData.route.rules)) {
        configData.route.rules = configData.route.rules.filter((r) => !(r && typeof r.outbound === 'string' && r.outbound.startsWith('u:')));
      }
      if (Array.isArray(configData.outbounds)) {
        configData.outbounds = configData.outbounds.filter((o) => !(o && typeof o.tag === 'string' && o.tag.startsWith('u:')));
      }
      check = this.testConfigSync(configData);
      if (check.ok) {
        Logger.warn('sing-box validated without clash_api (falling back to log/socket accounting).');
        return configData;
      }
    }

    // 1b. Strip optional socket flags (tcp_multi_path / tcp_fast_open) if unsupported by host/build.
    let strippedSock = false;
    for (const ib of (configData.inbounds || [])) {
      if (ib.tcp_multi_path) { delete ib.tcp_multi_path; strippedSock = true; }
    }
    if (strippedSock) {
      check = this.testConfigSync(configData);
      if (check.ok) {
        Logger.warn('sing-box validated after removing tcp_multi_path.');
        return configData;
      }
    }
    let strippedTfo = false;
    for (const ib of (configData.inbounds || [])) {
      if (ib.tcp_fast_open) { delete ib.tcp_fast_open; strippedTfo = true; }
    }
    if (strippedTfo) {
      check = this.testConfigSync(configData);
      if (check.ok) {
        Logger.warn('sing-box validated after removing tcp_fast_open.');
        return configData;
      }
    }

    // 2. Remove endpoints if failing
    if (configData.endpoints && configData.endpoints.length > 0) {
      delete configData.endpoints;
      check = this.testConfigSync(configData);
      if (check.ok) {
        Logger.warn('sing-box validated after omitting endpoints. Core engines running.');
        return configData;
      }
    }

    // 3. Try removing optional inbounds sequentially
    const optionalTags = ['tuic-in', 'vless-grpc-tls-in', 'trojan-grpc-tls-in', 'vless-grpc-in', 'trojan-ws-in', 'socks-in', 'http-in', 'shadowtls-in', 'vless-shadowtls-detour'];
    for (const tag of optionalTags) {
      const idx = configData.inbounds.findIndex(ib => ib.tag === tag);
      if (idx !== -1) {
        configData.inbounds.splice(idx, 1);
        check = this.testConfigSync(configData);
        if (check.ok) {
          Logger.warn(`sing-box validated after stripping ${tag}. Continuing with stable inbounds.`);
          return configData;
        }
      }
    }

    // 4. Ultimate fallback to basic core inbounds
    const coreTags = ['hy2-in', 'vless-ws-in', 'vmess-ws-in', 'vless-reality-in', 'ss-in'];
    configData.inbounds = configData.inbounds.filter(ib => coreTags.includes(ib.tag) || /^vless-reality-in(-\d+)?$/.test(ib.tag));
    check = this.testConfigSync(configData);
    if (check.ok) {
      Logger.warn('sing-box validated with minimum core inbounds (VLESS-WS, VMess-WS, VLESS-Reality).');
      return configData;
    }

    return null;
  }

  start() {
    if (!fs.existsSync(this.paths.singboxBin)) {
      Logger.warn('sing-box executable missing. Core engine skipped.');
      return false;
    }

    // Setup certs
    ensureTlsCertificates(this.paths.certPath, this.paths.keyPath, this.config.sniHy2);
    this.generateRealityKeys();

    let configData = this.buildJsonConfig();
    configData = this.validateAndSanitize(configData);

    if (!configData) {
      Logger.error('sing-box validation failed completely even after auto-fix attempts.');
      return false;
    }

    this._clashEnabled = !!(configData.experimental && configData.experimental.clash_api);
    fs.writeFileSync(this.paths.singboxConfig, JSON.stringify(configData, null, 2), 'utf8');
    Logger.success('sing-box configuration validated.' + (this._clashEnabled ? ' (per-user metering enabled)' : ''));

    this._spawn();
    this._probeInbounds(configData);
    return true;
  }

  _spawn() {
    if (this._restartTimer) { clearTimeout(this._restartTimer); this._restartTimer = null; }
    if (this._stableTimer) { clearTimeout(this._stableTimer); this._stableTimer = null; }
    this._stopping = false;
    try {
      if (fs.existsSync(this.paths.singboxLog) && fs.statSync(this.paths.singboxLog).size > 5 * 1024 * 1024) {
        fs.truncateSync(this.paths.singboxLog, 0);
      }
    } catch (_) {}
    const logFd = fs.openSync(this.paths.singboxLog, 'a');
    const proc = spawn(this.paths.singboxBin, ['run', '-c', this.paths.singboxConfig], {
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: false
    });
    this.process = proc;
    Logger.info(`sing-box started (pid ${proc.pid})`);
    // Reset the crash budget once the engine has stayed up for a minute, so rare crashes
    // months apart never exhaust the restart limit.
    this._stableTimer = setTimeout(() => {
      this._stableTimer = null;
      if (this.process === proc && this.running()) this._restarts = 0;
    }, 60000);
    if (this._stableTimer.unref) this._stableTimer.unref();
    // Mirror sing-box output to its log file and surface warnings/errors (rate-limited) in the container log.
    let windowStart = Date.now();
    let printed = 0;
    const onData = (buf) => {
      try { fs.writeSync(logFd, buf); } catch (_) {}
      const text = buf.toString('utf8').replace(/\x1b\[[0-9;]*m/g, '');
      for (const line of text.split('\n')) {
        try { this._parseLogLine(line); } catch (_) {}
        if (!/FATAL|ERROR|WARN|panic/i.test(line)) continue;
        if (bkIsBenignEngineLog(line)) continue;
        if (Date.now() - windowStart > 60000) { windowStart = Date.now(); printed = 0; }
        if (++printed <= 15) console.log('[sing-box] ' + line.trim().slice(0, 300));
      }
    };
    this._startClashPoll();
    proc.stdout.on('data', onData);
    proc.stderr.on('data', onData);

    proc.on('error', (err) => {
      Logger.error(`sing-box process error: ${err.message}`);
    });

    proc.on('exit', (code, sig) => {
      try { fs.closeSync(logFd); } catch {}
      if (this._stableTimer) { clearTimeout(this._stableTimer); this._stableTimer = null; }
      if (this.process !== proc) return; // stale child from an earlier reload
      if (this._reloading) {
        this._reloading = false;
        this._restartTimer = setTimeout(() => { this._restartTimer = null; if (!this._stopping) this._spawn(); }, 200);
        return;
      }
      if (this._stopping) return;
      Logger.warn(`sing-box exited with code ${code} (${sig || 'none'})`);
      this._restarts = (this._restarts || 0) + 1;
      if (this._restarts <= 20) {
        const delay = Math.min(30000, 1000 * this._restarts);
        Logger.warn(`Restarting sing-box in ${delay / 1000}s (attempt ${this._restarts})...`);
        this._restartTimer = setTimeout(() => { this._restartTimer = null; if (!this._stopping) this._spawn(); }, delay);
      } else {
        Logger.error('sing-box keeps crashing; giving up. Check sing-box.log in the data directory.');
      }
    });
  }

  _probeInbounds(configData) {
    const list = (configData.inbounds || []).filter(ib => ib.listen_port && ib.listen === '127.0.0.1');
    setTimeout(() => {
      // While the engine is down / crash-looping, sing-box's own FATAL line is the real
      // signal; probing a dead process only floods the log with "NOT listening" noise.
      if (!this.running()) return;
      let logTail = '';
      try {
        if (fs.existsSync(this.paths.singboxLog)) {
          const st = fs.statSync(this.paths.singboxLog);
          const len = Math.min(st.size, 32 * 1024);
          const fd = fs.openSync(this.paths.singboxLog, 'r');
          const buf = Buffer.alloc(len);
          fs.readSync(fd, buf, 0, len, st.size - len);
          fs.closeSync(fd);
          logTail = buf.toString('utf8');
        }
      } catch (_) {}
      for (const ib of list) {
        // Confirm Reality inbounds from sing-box's own startup log instead of opening raw TCP
        // sockets without a TLS ClientHello (which creates fake "REALITY: processed invalid connection" errors).
        if (ib.tls && ib.tls.reality && ib.tls.reality.enabled) {
          const startedRe = new RegExp(`inbound/vless\\[${String(ib.tag).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\]:\\s*tcp server started at 127\\.0\\.0\\.1:${ib.listen_port}\\b`);
          if (startedRe.test(logTail)) {
            Logger.success(`sing-box inbound ${ib.tag} listening on 127.0.0.1:${ib.listen_port}`);
            continue;
          }
        }
        const sock = net.connect(ib.listen_port, '127.0.0.1');
        sock.setTimeout(3000);
        sock.once('connect', () => { Logger.success(`sing-box inbound ${ib.tag} listening on 127.0.0.1:${ib.listen_port}`); sock.destroy(); });
        sock.once('error', (e) => { Logger.error(`sing-box inbound ${ib.tag} NOT listening on :${ib.listen_port} (${e.message})`); });
        sock.once('timeout', () => { Logger.error(`sing-box inbound ${ib.tag} probe timeout on :${ib.listen_port}`); sock.destroy(); });
      }
    }, 2500);
  }

  /** BK_USERS_APPLIED: rewrite the config and restart the engine so user/protocol changes take effect. */
  reload(opts) {
    const force = !!(opts && opts.force);
    if (!fs.existsSync(this.paths.singboxBin)) return false;
    if (!this.running()) return this.start();
    try {
      ensureTlsCertificates(this.paths.certPath, this.paths.keyPath, this.config.domain || this.config.sniHy2 || 'www.google.com');
      this.generateRealityKeys();
      const configData = this.validateAndSanitize(this.buildJsonConfig());
      if (!configData) { Logger.warn('Reload: sing-box config validation failed, keeping the running config.'); return false; }
      const nextJson = JSON.stringify(configData, null, 2);
      this._clashEnabled = !!(configData.experimental && configData.experimental.clash_api);
      if (!force && fs.existsSync(this.paths.singboxConfig)) {
        try {
          if (fs.readFileSync(this.paths.singboxConfig, 'utf8') === nextJson) {
            return true;
          }
        } catch (_) {}
      }
      // Best-effort flush of active counters right before replacing the process.
      try { if (this._clashEnabled) this._pollClash(); } catch (_) {}
      const tmpCfg = this.paths.singboxConfig + '.tmp';
      fs.writeFileSync(tmpCfg, nextJson, 'utf8');
      fs.renameSync(tmpCfg, this.paths.singboxConfig);
      this._seenConns.clear();
      this._liveByUid.clear();
      this._restarts = 0;
      this._reloading = true;
      if (this._restartTimer) { clearTimeout(this._restartTimer); this._restartTimer = null; }
      this.process.kill('SIGTERM');
      return true;
    } catch (err) {
      Logger.warn('sing-box reload failed: ' + err.message);
      return false;
    }
  }

  stop() {
    this._stopping = true;
    this._stopClashPoll();
    if (this._restartTimer) { clearTimeout(this._restartTimer); this._restartTimer = null; }
    if (this._stableTimer) { clearTimeout(this._stableTimer); this._stableTimer = null; }
    if (this.process && !this.process.killed && this.process.exitCode === null) {
      try {
        this.process.kill('SIGTERM');
      } catch {}
    }
  }
}

// --- Module: lib/engines/xray.js ---
// BK_PROTOCOLS_APPLIED: Xray-core hosts VLESS-XHTTP and Shadowsocks-over-WebSocket (sing-box has no server-side
// transport for Shadowsocks). Both listen on 127.0.0.1 only; the Node mux on PORT routes to them by path.
class XrayEngine {
  constructor(config, stateManager, ports) {
    this.config = config;
    this.paths = config.paths;
    this.stateManager = stateManager;
    this.ports = (ports && typeof ports === 'object') ? ports : { xhttp: ports };
    this.port = this.ports.xhttp || null;
    this.process = null;
    this._statsFallback = false;
    this._statsEnabled = false;
    this._statsTimer = null;
    this._statsPolling = false;
  }

  statsActive() {
    return !!(this._statsEnabled && this.ports.xrayApi && this.running());
  }

  _encodeQueryStats(pattern, reset) {
    const encVarint = (n) => {
      const out = []; let v = n >>> 0;
      while (v >= 0x80) { out.push((v & 0x7f) | 0x80); v >>>= 7; }
      out.push(v); return Buffer.from(out);
    };
    const parts = [];
    if (pattern) {
      const p = Buffer.from(pattern, 'utf8');
      parts.push(Buffer.from([0x0a]), encVarint(p.length), p);
    }
    if (reset) parts.push(Buffer.from([0x10, 0x01]));
    const body = Buffer.concat(parts);
    const frame = Buffer.alloc(5 + body.length);
    frame[0] = 0;
    frame.writeUInt32BE(body.length, 1);
    body.copy(frame, 5);
    return frame;
  }

  _decodeQueryStats(raw) {
    if (!raw || raw.length < 5) return [];
    const readVarint = (buf, off) => {
      let res = 0n, shift = 0n, i = off;
      while (i < buf.length) {
        const b = buf[i++];
        res |= BigInt(b & 0x7f) << shift;
        if ((b & 0x80) === 0) return { val: res, off: i };
        shift += 7n;
      }
      return { val: res, off: i };
    };
    const msgLen = raw.readUInt32BE(1);
    if (raw.length < 5 + msgLen) return [];
    const buf = raw.subarray(5, 5 + msgLen);
    const out = [];
    let off = 0;
    while (off < buf.length) {
      const tag = readVarint(buf, off); off = tag.off;
      const fn = Number(tag.val >> 3n), wt = Number(tag.val & 7n);
      if (fn === 1 && wt === 2) {
        const len = readVarint(buf, off); off = len.off;
        const end = Math.min(buf.length, off + Number(len.val));
        let name = '', value = 0;
        while (off < end) {
          const t2 = readVarint(buf, off); off = t2.off;
          const f2 = Number(t2.val >> 3n), w2 = Number(t2.val & 7n);
          if (f2 === 1 && w2 === 2) {
            const sl = readVarint(buf, off); off = sl.off;
            name = buf.subarray(off, off + Number(sl.val)).toString('utf8');
            off += Number(sl.val);
          } else if (f2 === 2 && w2 === 0) {
            const v2 = readVarint(buf, off); off = v2.off;
            value = Number(v2.val);
          } else if (w2 === 0) { off = readVarint(buf, off).off; }
          else if (w2 === 2) { const l2 = readVarint(buf, off); off = l2.off + Number(l2.val); }
          else break;
        }
        if (name && value > 0) out.push({ name, value });
      } else if (wt === 0) { off = readVarint(buf, off).off; }
      else if (wt === 2) { const l = readVarint(buf, off); off = l.off + Number(l.val); }
      else break;
    }
    return out;
  }

  _pollStats() {
    if (this._statsPolling || !this._statsEnabled || !this.ports.xrayApi || !this.running()) return Promise.resolve();
    this._statsPolling = true;
    return new Promise((resolve) => {
      let settled = false;
      let h2 = null;
      const finish = () => {
        if (settled) return;
        settled = true;
        this._statsPolling = false;
        try { if (h2 && !h2.closed) h2.close(); } catch (_) {}
        resolve();
      };
      const timer = setTimeout(finish, 2000);
      if (timer.unref) timer.unref();
      try {
        h2 = http2.connect(`http://127.0.0.1:${this.ports.xrayApi}`);
        h2.on('error', () => { clearTimeout(timer); finish(); });
        const s = h2.request({
          ':method': 'POST',
          ':path': '/xray.app.stats.command.StatsService/QueryStats',
          'content-type': 'application/grpc',
          'te': 'trailers'
        });
        const chunks = [];
        s.on('data', (c) => chunks.push(c));
        s.on('error', () => { clearTimeout(timer); finish(); });
        s.on('end', () => {
          clearTimeout(timer);
          try {
            const items = this._decodeQueryStats(Buffer.concat(chunks));
            const deltas = new Map();
            for (const it of items) {
              const m = /^user>>>u_([A-Za-z0-9]+)>>>traffic>>>(uplink|downlink)$/.exec(it.name);
              if (!m) continue;
              const cur = deltas.get(m[1]) || { up: 0, down: 0 };
              if (m[2] === 'uplink') cur.up += it.value;
              else cur.down += it.value;
              deltas.set(m[1], cur);
            }
            for (const [uid, d] of deltas.entries()) {
              if (d.up > 0 || d.down > 0) BkUsers.addUsage(uid, d.up, d.down);
            }
          } catch (_) {}
          finish();
        });
        s.end(this._encodeQueryStats('user>>>', true));
      } catch (_) {
        clearTimeout(timer);
        finish();
      }
    });
  }

  _startStatsPoll() {
    this._stopStatsPoll();
    if (!this._statsEnabled || !this.ports.xrayApi) return;
    this._statsTimer = setInterval(() => { this._pollStats(); }, 2500);
    if (this._statsTimer.unref) this._statsTimer.unref();
  }

  _stopStatsPoll() {
    if (this._statsTimer) { clearInterval(this._statsTimer); this._statsTimer = null; }
  }

  static xhttpPath() {
    return bkPaths().xhttp;
  }

  running() {
    return !!(this.process && !this.process.killed && this.process.exitCode === null);
  }

  installedVersion() {
    if (this._bkVer === undefined) {
      let v = '';
      try {
        if (this.paths.xrayBin && fs.existsSync(this.paths.xrayBin)) {
          const r = spawnSync(this.paths.xrayBin, ['version'], { encoding: 'utf8', timeout: 8000 });
          const m = /Xray\s+v?(\d+\.\d+\.\d+)/i.exec(String((r && r.stdout) || '') + String((r && r.stderr) || ''));
          if (m) v = m[1];
        }
      } catch (_) {}
      this._bkVer = v || String(this.config.xrayVersion || '').replace(/^v/i, '');
    }
    return this._bkVer;
  }

  buildConfig() {
    const state = this.stateManager.state;
    const pset = BkSettings.getProtocols();
    const xSet = pset.xhttp || {};
    const trSet = pset.transports || {};
    const tuSet = pset.tuning || {};
    const sockOpt = {
      tcpFastOpen: tuSet.tcpFastOpen !== false,
      tcpMptcp: tuSet.tcpMultiPath === true,
      tcpNoDelay: true,
      tcpKeepAliveIdle: Number(tuSet.tcpKeepAliveIdle) || 60,
      tcpKeepAliveInterval: 30,
      tcpUserTimeout: 10000
    };
    if (tuSet.tcpCongestion) sockOpt.tcpCongestion = tuSet.tcpCongestion;
    const inbounds = [];
    if (this.ports.xhttp && this.config.enable.vlessXhttp !== false) {
      const XHTTP_MODES = ['auto', 'packet-up', 'stream-up', 'stream-one'];
      const xMode = XHTTP_MODES.includes(String(xSet.mode || '').toLowerCase()) ? String(xSet.mode).toLowerCase() : 'auto';
      const xhttpSettings = { path: XrayEngine.xhttpPath(), mode: xMode };
      const xExtra = {};
      if (xSet.xPaddingBytes) xExtra.xPaddingBytes = String(xSet.xPaddingBytes);
      if (xSet.scMaxEachPostBytes) xExtra.scMaxEachPostBytes = Number(xSet.scMaxEachPostBytes);
      if (xSet.scMinPostsIntervalMs) xExtra.scMinPostsIntervalMs = Number(xSet.scMinPostsIntervalMs);
      if (xSet.noGRPCHeader) xExtra.noGRPCHeader = true;
      if (xSet.xmux) {
        xExtra.xmux = {
          maxConcurrency: xSet.maxConcurrency || '16-32',
          maxConnections: 0,
          cMaxReuseTimes: 0
        };
      }
      if (Object.keys(xExtra).length) xhttpSettings.extra = xExtra;
      inbounds.push({
        tag: 'vless-xhttp-in',
        listen: '127.0.0.1',
        port: this.ports.xhttp,
        protocol: 'vless',
        settings: { clients: bkEngineUsers(this.stateManager).xray(), decryption: 'none' },
        streamSettings: {
          network: 'xhttp',
          security: 'none', // TLS (if any) is terminated in front of Xray
          xhttpSettings
        }
      });
    }
    if (this.ports.ssWs) {
      inbounds.push({
        tag: 'ss-ws-in',
        listen: '127.0.0.1',
        port: this.ports.ssWs,
        protocol: 'shadowsocks',
        settings: { method: this.config.shadowsocks.method || 'aes-256-gcm', password: state.shadowsocksPassword, network: 'tcp' },
        streamSettings: { network: 'ws', security: 'none', wsSettings: { path: bkPaths().ssWs } }
      });
    }
    // BK_PERF_APPLIED: Xray-level performance tuning.
    for (const ib of inbounds) {
      ib.streamSettings = Object.assign({}, ib.streamSettings, {
        sockopt: Object.assign({}, sockOpt)
      });

      // Sniffing with an exclusion list: push infrastructure must NOT be sniffed, or
      // notification delivery breaks. Everything else still routes by its real SNI.
      ib.sniffing = {
        enabled: true,
        destOverride: ['http', 'tls', 'quic'],
        routeOnly: false,
        domainsExcluded: ['courier.push.apple.com', 'push.apple.com']
      };

      // Transport keep-alive.
      const ss = ib.streamSettings;
      if (ss.network === 'ws' && ss.wsSettings && typeof ss.wsSettings.heartbeatPeriod === 'undefined') {
        ss.wsSettings.heartbeatPeriod = Number(trSet.wsHeartbeat) || 30;
      }
      if (ss.network === 'grpc' && ss.grpcSettings) {
        if (typeof ss.grpcSettings.idle_timeout === 'undefined') ss.grpcSettings.idle_timeout = Number(trSet.grpcIdleTimeout) || 60;
        if (typeof ss.grpcSettings.health_check_timeout === 'undefined') ss.grpcSettings.health_check_timeout = Number(trSet.grpcHealthTimeout) || 20;
        if (typeof ss.grpcSettings.permit_without_stream === 'undefined') ss.grpcSettings.permit_without_stream = false;
      }

      if (ss.security === 'tls' && ss.tlsSettings) {
        if (typeof ss.tlsSettings.rejectUnknownSni === 'undefined') ss.tlsSettings.rejectUnknownSni = true;
        if (!ss.tlsSettings.minVersion) ss.tlsSettings.minVersion = (pset.tls && pset.tls.minVersion) || '1.2';
        if (!ss.tlsSettings.maxVersion) ss.tlsSettings.maxVersion = (pset.tls && pset.tls.maxVersion) || '1.3';
      }
    }
    const useStats = !!(this.ports.xrayApi && !this._statsFallback);
    const out = {
      log: { loglevel: 'warning' },
      inbounds,
      outbounds: [
        {
          protocol: 'freedom',
          tag: 'direct',
          settings: {},
          streamSettings: {
            sockopt: Object.assign({}, sockOpt, { domainStrategy: 'UseIP' })
          }
        }
      ],
      policy: {
        levels: {
          '0': Object.assign(
            { handshake: 4, connIdle: 300, uplinkOnly: 2, downlinkOnly: 5, bufferSize: 512 },
            useStats ? { statsUserUplink: true, statsUserDownlink: true } : {}
          ),
        },
        system: { statsInboundUplink: false, statsInboundDownlink: false }
      }
    };
    if (useStats) {
      out.api = { tag: 'api', listen: '127.0.0.1:' + this.ports.xrayApi, services: ['StatsService'] };
      out.stats = {};
    }
    return out;
  }

  start() {
    if (!fs.existsSync(this.paths.xrayBin)) return false;
    if (!this.ports.xhttp && !this.ports.ssWs) return false;
    let cfg = this.buildConfig();
    fs.writeFileSync(this.paths.xrayConfig, JSON.stringify(cfg, null, 2), 'utf8');
    try {
      let t = spawnSync(this.paths.xrayBin, ['run', '-test', '-c', this.paths.xrayConfig], { encoding: 'utf8', timeout: 20000 });
      if (t.status !== 0 && cfg.api) {
        Logger.warn('Xray config test failed with StatsService API; retrying without API stats.');
        this._statsFallback = true;
        cfg = this.buildConfig();
        fs.writeFileSync(this.paths.xrayConfig, JSON.stringify(cfg, null, 2), 'utf8');
        t = spawnSync(this.paths.xrayBin, ['run', '-test', '-c', this.paths.xrayConfig], { encoding: 'utf8', timeout: 20000 });
      }
      if (t.status !== 0) {
        Logger.error('Xray config test failed: ' + String(t.stdout || t.stderr || '').replace(/\x1b\[[0-9;]*m/g, '').trim().split('\n').slice(-3).join(' | '));
        return false;
      }
    } catch (err) {
      Logger.warn('Xray config test could not run: ' + err.message);
    }
    this._statsEnabled = !!cfg.api;
    this._spawn();
    this._probe();
    return true;
  }

  _spawn() {
    if (this._restartTimer) { clearTimeout(this._restartTimer); this._restartTimer = null; }
    this._stopping = false;
    try {
      if (fs.existsSync(this.paths.xrayLog) && fs.statSync(this.paths.xrayLog).size > 5 * 1024 * 1024) fs.truncateSync(this.paths.xrayLog, 0);
    } catch (_) {}
    const logFd = fs.openSync(this.paths.xrayLog, 'a');
    const proc = spawn(this.paths.xrayBin, ['run', '-c', this.paths.xrayConfig], { stdio: ['ignore', 'pipe', 'pipe'], detached: false });
    this.process = proc;
    Logger.info(`Xray-core started (pid ${proc.pid})${this.ports.xhttp ? ', VLESS-XHTTP on 127.0.0.1:' + this.ports.xhttp : ''}${this.ports.ssWs ? ', Shadowsocks-WS on 127.0.0.1:' + this.ports.ssWs : ''}`);
    let windowStart = Date.now();
    let printed = 0;
    const onData = (buf) => {
      try { fs.writeSync(logFd, buf); } catch (_) {}
      const text = buf.toString('utf8').replace(/\x1b\[[0-9;]*m/g, '');
      for (const line of text.split('\n')) {
        if (!/\[(Warning|Error)\]|panic|failed to/i.test(line)) continue;
        if (bkIsBenignEngineLog(line)) continue;
        if (Date.now() - windowStart > 60000) { windowStart = Date.now(); printed = 0; }
        if (++printed <= 15) console.log('[xray] ' + line.trim().slice(0, 300));
      }
    };
    proc.stdout.on('data', onData);
    proc.stderr.on('data', onData);
    this._startStatsPoll();
    proc.on('error', (err) => Logger.error(`Xray process error: ${err.message}`));
    proc.on('exit', (code, sig) => {
      try { fs.closeSync(logFd); } catch (_) {}
      if (this.process !== proc) return;
      if (this._reloading) {
        this._reloading = false;
        this._restartTimer = setTimeout(() => { this._restartTimer = null; if (!this._stopping) this._spawn(); }, 200);
        return;
      }
      if (this._stopping) return;
      Logger.warn(`Xray-core exited with code ${code} (${sig || 'none'})`);
      this._restarts = (this._restarts || 0) + 1;
      if (this._restarts <= 20) {
        const delay = Math.min(30000, 1000 * this._restarts);
        Logger.warn(`Restarting Xray-core in ${delay / 1000}s (attempt ${this._restarts})...`);
        this._restartTimer = setTimeout(() => { this._restartTimer = null; if (!this._stopping) this._spawn(); }, delay);
      } else {
        Logger.error('Xray-core keeps crashing; giving up. See xray.log in the data directory.');
      }
    });
  }

  _probe() {
    setTimeout(() => {
      for (const [tag, port] of [['vless-xhttp-in', this.ports.xhttp], ['ss-ws-in', this.ports.ssWs]]) {
        if (!port) continue;
        const sock = net.connect(port, '127.0.0.1');
        sock.setTimeout(3000);
        sock.once('connect', () => { Logger.success(`xray inbound ${tag} listening on 127.0.0.1:${port}`); sock.destroy(); });
        sock.once('error', (e) => Logger.error(`xray inbound ${tag} NOT listening on :${port} (${e.message})`));
        sock.once('timeout', () => { Logger.error(`xray inbound ${tag} probe timeout on :${port}`); sock.destroy(); });
      }
    }, 2500);
  }

  /** BK_USERS_APPLIED: validate before replacing config, then restart Xray so user/protocol changes take effect. */
  reload(opts) {
    const force = !!(opts && opts.force);
    if (!fs.existsSync(this.paths.xrayBin)) return false;
    if (!this.ports.xhttp && !this.ports.ssWs) return false;
    if (!this.running()) return this.start();
    // Xray infers the config format from the file extension: the temp file MUST end in .json
    // (a ".json.tmp" name fails with "Failed to get format", which silently blocked every live reload).
    const tmpCfg = this.paths.xrayConfig.replace(/\.json$/i, '') + '.reload.json';
    try {
      const cfg = this.buildConfig();
      if (!cfg.inbounds.length) { this.stop(); return true; }
      const nextJson = JSON.stringify(cfg, null, 2);
      if (!force && fs.existsSync(this.paths.xrayConfig)) {
        try {
          if (fs.readFileSync(this.paths.xrayConfig, 'utf8') === nextJson) {
            return true;
          }
        } catch (_) {}
      }
      fs.writeFileSync(tmpCfg, nextJson, 'utf8');
      const t = spawnSync(this.paths.xrayBin, ['run', '-test', '-c', tmpCfg], { encoding: 'utf8', timeout: 20000 });
      if (t.status !== 0) {
        try { fs.unlinkSync(tmpCfg); } catch (_) {}
        const reason = String(t.stderr || t.stdout || '').replace(/\x1b\[[0-9;]*m/g, '').trim().split('\n').slice(-2).join(' | ');
        Logger.warn('Reload: Xray config test failed, keeping the running config.' + (reason ? ' ' + reason.slice(0, 240) : ''));
        return false;
      }
      if (this._statsEnabled) { try { this._pollStats(); } catch (_) {} }
      this._statsEnabled = !!cfg.api;
      fs.renameSync(tmpCfg, this.paths.xrayConfig);
      this._restarts = 0;
      this._reloading = true;
      if (this._restartTimer) { clearTimeout(this._restartTimer); this._restartTimer = null; }
      this.process.kill('SIGTERM');
      return true;
    } catch (err) {
      try { if (fs.existsSync(tmpCfg)) fs.unlinkSync(tmpCfg); } catch (_) {}
      Logger.warn('xray reload failed: ' + err.message);
      return false;
    }
  }

  stop() {
    this._stopping = true;
    this._stopStatsPoll();
    if (this._restartTimer) { clearTimeout(this._restartTimer); this._restartTimer = null; }
    if (this.process && !this.process.killed && this.process.exitCode === null) {
      try { this.process.kill('SIGTERM'); } catch (_) {}
    }
  }
}

// --- Module: lib/engines/argo.js ---
class ArgoTunnel {
  constructor(config, targetPort) {
    this.config = config;
    this.paths = config.paths;
    this.targetPort = targetPort;
    this.process = null;
    this.tunnelDomain = '';
  }

  async discoverDomain(timeoutMs = 45000) {
    const started = Date.now();
    while (Date.now() - started < timeoutMs) {
      // 1. Try quick tunnel metrics endpoints
      for (const p of [2000, 2001, 2002]) {
        try {
          const resp = await axios.get(`http://127.0.0.1:${p}/quicktunnel`, { timeout: 1500 });
          if (resp.data && resp.data.hostname) {
            return resp.data.hostname.replace(/^https?:\/\//, '').trim().toLowerCase();
          }
        } catch {}
      }

      // 2. Read log file
      if (fs.existsSync(this.paths.cloudflaredLog)) {
        try {
          const logContent = fs.readFileSync(this.paths.cloudflaredLog, 'utf8');
          const match = logContent.match(/https?:\/\/([a-z0-9-]+\.trycloudflare\.com)/i);
          if (match) {
            return match[1].toLowerCase();
          }
        } catch {}
      }

      await new Promise(r => setTimeout(r, 2000));
    }
    return null;
  }

  async start() {
    if (!this.config.enable.argo || !fs.existsSync(this.paths.cloudflaredBin)) {
      return null;
    }

    // Named tunnel
    if (this.config.argo.auth && this.config.argo.domain) {
      this.tunnelDomain = this.config.argo.domain;
      Logger.success(`Cloudflare named tunnel active: ${this.tunnelDomain}`);
      return this.tunnelDomain;
    }

    // Quick tunnel
    Logger.step('Launching Cloudflare Argo Quick Tunnel...');
    const logFd = fs.openSync(this.paths.cloudflaredLog, 'a');

    this.process = spawn(this.paths.cloudflaredBin, [
      'tunnel', '--no-autoupdate', '--metrics', '127.0.0.1:2000',
      '--url', `http://127.0.0.1:${this.targetPort}`
    ], {
      stdio: ['ignore', logFd, logFd],
      detached: false
    });

    this.process.on('exit', () => {
      try { fs.closeSync(logFd); } catch {}
    });

    this.tunnelDomain = await this.discoverDomain();
    if (this.tunnelDomain) {
      Logger.success(`Argo Quick Tunnel ready: ${this.tunnelDomain}`);
    } else {
      Logger.warn('Argo tunnel domain could not be resolved within timeout.');
    }

    return this.tunnelDomain;
  }

  stop() {
    if (this.process && !this.process.killed) {
      try { this.process.kill('SIGTERM'); } catch {}
    }
  }
}

// --- Module: lib/panel/validator.js ---
/**
 * URI and Node validation for client compatibility (v2rayN, v2rayNG, Hiddify, sing-box)
 */

function isLocalAddress(host) {
  if (!host) return true;
  const clean = host.toLowerCase().trim();
  return (
    clean === '127.0.0.1' ||
    clean === 'localhost' ||
    clean === '::1' ||
    clean === '0.0.0.0' ||
    clean.startsWith('127.')
  );
}

/**
 * Validates a node share URI
 * @param {object} node Node object containing uri, type, name
 * @param {object} options { allowLocalHostLinks, compatMode }
 * @returns {boolean}
 */
function isValidNode(node, options = {}) {
  if (!node || !node.uri || typeof node.uri !== 'string') return false;

  const { allowLocalHostLinks = false, compatMode = 'v2ray' } = options;
  const uri = node.uri.trim();

  try {
    // Check scheme
    const scheme = uri.split('://')[0].toLowerCase();

    // Special handling for vmess:// (base64 JSON)
    if (scheme === 'vmess') {
      try {
        const rawJson = Buffer.from(uri.replace(/^vmess:\/\//i, ''), 'base64').toString('utf8');
        const vConf = JSON.parse(rawJson);
        if (!vConf.add || !vConf.port || !vConf.id) return false;
        if (!allowLocalHostLinks && isLocalAddress(vConf.add)) return false;
        return true;
      } catch {
        return false;
      }
    }

    const parsed = new URL(uri);

    // Check host
    if (!allowLocalHostLinks && isLocalAddress(parsed.hostname)) {
      return false;
    }

    // Compat mode filter
    if (compatMode === 'v2ray') {
      const allowedSchemes = ['vless', 'vmess', 'trojan', 'ss'];
      if (!allowedSchemes.includes(scheme)) {
        return false;
      }
    }

    // Protocol-specific checks
    if (scheme === 'vless') {
      const uuid = parsed.username;
      if (!uuid || uuid.length < 8) return false;

      const security = parsed.searchParams.get('security');
      if (security === 'reality') {
        const pbk = parsed.searchParams.get('pbk');
        const sid = parsed.searchParams.get('sid');
        const sni = parsed.searchParams.get('sni');
        // Valid REALITY requires pbk, sid, and sni
        if (!pbk || !sid || !sni) return false;
      }

      const type = parsed.searchParams.get('type');
      if (type === 'ws') {
        const pathVal = parsed.searchParams.get('path');
        if (!pathVal) return false;
      }

      if (type === 'grpc') {
        const serviceName = parsed.searchParams.get('serviceName');
        if (!serviceName) return false;
      }

      // In v2ray-compat mode, avoid experimental/incompatible transports
    }

    if (scheme === 'trojan') {
      if (!parsed.username) return false;
    }

    if (scheme === 'ss') {
      if (!parsed.username && !parsed.hostname) return false;
    }

    return true;
  } catch {
    return false;
  }
}

// --- Module: lib/panel/links.js ---
/**
 * Link and subscription configuration generator for AZ
 */



function urlSafeEncode(str) {
  return encodeURIComponent(str);
}

function yamlSafeQuote(str) {
  return `"${String(str).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

function deriveX25519PublicKey(privBase64) {
  try {
    if (!privBase64 || typeof privBase64 !== 'string') return null;
    const privBuf = Buffer.from(privBase64.trim(), 'base64');
    if (privBuf.length !== 32) return null;
    const pkcs8 = Buffer.concat([Buffer.from('302e020100300506032b656e04220420', 'hex'), privBuf]);
    const keyObj = crypto.createPrivateKey({ key: pkcs8, format: 'der', type: 'pkcs8' });
    return crypto.createPublicKey(keyObj).export({ type: 'spki', format: 'der' }).subarray(-32).toString('base64');
  } catch {
    return null;
  }
}

class LinkGenerator {
  constructor(config, state, resolvedHost) {
    this.config = config;
    this.state = state;
    this.pset = BkSettings.getProtocols();
    this.bset = BkSettings.getBranding();
    const ex = this.pset.export || {};
    this.host = ex.overrideHost || config.forceHost || resolvedHost || config.domain || '127.0.0.1';
    this.uriHost = bkFormatHost(this.host);
    // BK_FIX2_APPLIED
    const bkOnRailway = bkOnEdgeHost(); // Replit or Railway: only HTTPS on 443 is public
    this.port = (ex.overridePort > 0 ? ex.overridePort : 0) || parseInt(process.env.LINK_PORT || '', 10) || (bkOnRailway ? 443 : config.publicPort);
    this.edgeTls = process.env.LINK_TLS !== undefined
      ? (process.env.LINK_TLS === 'true' || process.env.LINK_TLS === '1')
      : (bkOnRailway && this.port === 443);
    this.insecure = !this.edgeTls;
    const defaultSni = (config.forceHost && config.domain) ? config.domain : ((ex.overrideHost && config.domain) ? config.domain : this.host);
    this.tlsOpt = LinkGenerator.tlsOptions(defaultSni, this.pset.tls);
    this.prefix = (this.bset.nodePrefix !== undefined && this.bset.nodePrefix !== null) ? this.bset.nodePrefix : (config.nodePrefix || 'AZ-');
    const P = bkPaths();
    this.wsPath = P.vlessWs;
    this.vmessPath = P.vmessWs;
    this.xhPath = P.xhttp;
    this.trPath = P.trojanWs;
    this.ssWsPath = P.ssWs;
    this.grpcService = P.grpcService;
    const tlsSet = this.pset.tls || {};
    this.pcs = (this.insecure && tlsSet.enablePcsPinning !== false && config.paths && config.paths.certPath) ? bkCertSha256(config.paths.certPath) : '';
    this.keepAllowInsecure = this.insecure && (!!tlsSet.allowInsecure || /^(1|true|yes|on)$/i.test(String(process.env.LINK_ALLOW_INSECURE || '')));
    this.name = (t) => (this.prefix || '') + t;
    this.localTls = !this.edgeTls && Boolean(config.paths && config.paths.certPath);
  }

  /** Readable host for Host headers: the TLS/WS host override if set, else the link host. */
  get plainHost() {
    const t = this.pset && this.pset.tls;
    return (t && t.wsHost) || normalizeHost(process.env.LINK_HOST) || this.host;
  }

  /** WebSocket early-data (0 = disabled) from the live protocol settings. */
  _wsEarlyData() {
    const ed = Number(this.pset && this.pset.transports && this.pset.transports.wsEarlyData);
    return (Number.isFinite(ed) && ed > 0) ? Math.min(65536, Math.round(ed)) : 0;
  }
  /** Clash Meta WebSocket options, including early-data when configured. */
  _clashWs(path, hostHdr, extra) {
    const o = Object.assign({ path, headers: { Host: hostHdr } }, extra || {});
    const ed = this._wsEarlyData();
    if (ed > 0) { o['max-early-data'] = ed; o['early-data-header-name'] = 'Sec-WebSocket-Protocol'; }
    return o;
  }
  /** sing-box WebSocket transport, including early-data when configured. */
  _sbWs(path, hostHdr) {
    const t = { type: 'ws', path, headers: { Host: hostHdr } };
    const ed = this._wsEarlyData();
    if (ed > 0) { t.max_early_data = ed; t.early_data_header_name = 'Sec-WebSocket-Protocol'; }
    return t;
  }

  static tlsOptions(defaultSni, tlsSettings) {
    const env = process.env;
    const ts = tlsSettings || {};
    const warnOnce = (k, m) => { LinkGenerator._warned = LinkGenerator._warned || {}; if (!LinkGenerator._warned[k]) { LinkGenerator._warned[k] = 1; Logger.warn(m); } };
    const FP = ['chrome', 'firefox', 'safari', 'edge', 'ios', 'android', 'random', 'randomized', '360', 'qq'];
    let fp = ts.fingerprint !== undefined ? String(ts.fingerprint).trim().toLowerCase()
      : (env.LINK_FP === undefined ? 'chrome' : String(env.LINK_FP).trim().toLowerCase());
    if (fp === 'none' || fp === 'off' || fp === 'false') fp = '';
    if (fp && !FP.includes(fp)) { warnOnce('fp', 'LINK_FP="' + fp + '" is not supported; using chrome.'); fp = 'chrome'; }
    const alpn = Array.isArray(ts.alpn) ? ts.alpn.slice()
      : (/^(none|off|false)?$/i.test(env.LINK_ALPN === undefined ? 'http/1.1' : String(env.LINK_ALPN).trim()) ? []
        : String(env.LINK_ALPN === undefined ? 'http/1.1' : env.LINK_ALPN).split(',').map((x) => x.trim()).filter(Boolean));
    const CIPHERS = BkSettings.ALLOWED_CIPHERS;
    const ciphers = Array.isArray(ts.cipherSuites) ? ts.cipherSuites.filter((c) => CIPHERS.includes(c)) : [];
    const sni = (ts.sni && normalizeHost(ts.sni)) || normalizeHost(env.LINK_SNI) || defaultSni;
    const wsHost = (ts.wsHost && normalizeHost(ts.wsHost)) || normalizeHost(env.LINK_HOST) || sni;
    return { fp, alpn, ciphers, sni, wsHost };
  }

  /** "&sni=..&fp=..&alpn=.." for vless:// and trojan:// links (no non-standard cipher field). */
  _uriTls() {
    const o = this.tlsOpt;
    let q = '&sni=' + encodeURIComponent(o.sni);
    if (o.fp) q += '&fp=' + encodeURIComponent(o.fp);
    if (o.alpn.length) q += '&alpn=' + encodeURIComponent(o.alpn.join(','));
    q += this._uriInsecure();
    return q;
  }

  /** "&allowInsecure=1&pcs=<sha256>" for the self-signed certificate (nothing when the edge has a real cert). */
  _uriInsecure() {
    let q = '';
    if (this.keepAllowInsecure) q += '&allowInsecure=1';
    if (this.pcs) q += '&pcs=' + this.pcs;
    return q;
  }

  _sbTls() {
    const o = this.tlsOpt;
    const t = { enabled: true, server_name: o.sni, insecure: this.insecure };
    if (o.alpn.length) t.alpn = o.alpn.slice();
    if (o.fp) t.utls = { enabled: true, fingerprint: o.fp };
    if (o.ciphers.length) t.cipher_suites = o.ciphers.slice();
    return t;
  }

  _clashTls(obj, sniKey = 'servername') {
    const o = this.tlsOpt;
    obj.tls = true;
    obj[sniKey] = o.sni;
    obj['skip-cert-verify'] = this.insecure;
    if (this.pcs) obj.fingerprint = this.pcs; // mihomo: pin the self-signed certificate
    if (o.fp) obj['client-fingerprint'] = o.fp === 'randomized' ? 'random' : o.fp;
    if (o.alpn.length) obj.alpn = o.alpn.slice();
    return obj;
  }

  generateHysteria2() {
    return null; // Hysteria removed as requested
  }

  generateVlessWs() {
    if (!this.config.enable.vlessWs) return null;
    if (this.edgeTls) return null; // covered by VLESS-WS-TLS (same inbound)
    const name = this.name('WS');
    const clashProxy = {
      name,
      type: 'vless',
      server: this.host,
      port: this.port,
      uuid: this.state.uuid,
      network: 'ws',
      tls: false,
      'ws-opts': this._clashWs(this.wsPath, this.host)
    };
    const sbOutbound = {
      type: 'vless',
      tag: name,
      server: this.host,
      server_port: this.port,
      uuid: this.state.uuid,
      transport: this._sbWs(this.wsPath, this.host)
    };
    return {
      name,
      type: 'VLESS-WS',
      label: 'WebSocket Direct / CDN',
      compat: true,
      uri: `vless://${this.state.uuid}@${this.uriHost}:${this.port}?encryption=none&security=none&type=ws&host=${encodeURIComponent(this.plainHost)}&path=${urlSafeEncode(this.wsPath)}#${urlSafeEncode(name)}`,
      clash: clashProxy,
      singboxOutbound: [sbOutbound],
      singboxJson: JSON.stringify([sbOutbound], null, 2)
    };
  }

  generateVlessWsTls() {
    if (!this.config.enable.vlessWsTls) return null;
    const name = this.name('WS-TLS');
    const o = this.tlsOpt;
    const clashProxy = this._clashTls({
      name, type: 'vless', server: this.host, port: this.port, uuid: this.state.uuid, network: 'ws',
      'ws-opts': this._clashWs(this.wsPath, o.wsHost)
    });
    const sbOutbound = {
      type: 'vless', tag: name, server: this.host, server_port: this.port, uuid: this.state.uuid,
      tls: this._sbTls(),
      transport: this._sbWs(this.wsPath, o.wsHost)
    };
    return {
      name,
      type: 'VLESS-WS-TLS',
      label: 'CDN Cloudflare Compatible',
      compat: true,
      uri: `vless://${this.state.uuid}@${this.uriHost}:${this.port}?encryption=none&security=tls${this._uriTls()}&type=ws&host=${encodeURIComponent(o.wsHost)}&path=${urlSafeEncode(this.wsPath)}#${urlSafeEncode(name)}`,
      clash: clashProxy,
      singboxOutbound: [sbOutbound],
      singboxJson: JSON.stringify([sbOutbound], null, 2)
    };
  }

  generateVmessWsTls() {
    if (!this.config.enable.vmessWsTls) return null;
    const name = this.name('VMess-WS-TLS');
    const o = this.tlsOpt;
    const vmessConfig = {
      v: '2', ps: name, add: this.host, port: String(this.port), id: this.state.uuid, aid: '0', scy: 'auto',
      net: 'ws', type: 'none', host: o.wsHost, path: this.vmessPath, tls: 'tls', sni: o.sni
    };
    if (o.alpn.length) vmessConfig.alpn = o.alpn.join(',');
    if (o.fp) vmessConfig.fp = o.fp;
    if (this.keepAllowInsecure) vmessConfig.allowInsecure = true;
    if (this.pcs) vmessConfig.pcs = this.pcs;
    const uri = 'vmess://' + Buffer.from(JSON.stringify(vmessConfig)).toString('base64');
    const clashProxy = this._clashTls({
      name, type: 'vmess', server: this.host, port: this.port, uuid: this.state.uuid, alterId: 0, cipher: 'auto', network: 'ws',
      'ws-opts': this._clashWs(this.vmessPath, o.wsHost)
    });
    const sbOutbound = {
      type: 'vmess', tag: name, server: this.host, server_port: this.port, uuid: this.state.uuid, alter_id: 0, security: 'auto',
      tls: this._sbTls(),
      transport: this._sbWs(this.vmessPath, o.wsHost)
    };
    return {
      name,
      type: 'VMess-WS-TLS',
      label: 'Classic Universal Client',
      compat: true,
      uri,
      clash: clashProxy,
      singboxOutbound: [sbOutbound],
      singboxJson: JSON.stringify([sbOutbound], null, 2)
    };
  }

  generateVmessWs() {
    if (!this.config.enable.vmessWs) return null;
    if (this.edgeTls) return null; // covered by VMess-WS-TLS (same inbound)
    const name = this.name('VMess-WS');
    const vmessConfig = {
      v: '2',
      ps: name,
      add: this.host,
      port: String(this.port),
      id: this.state.uuid,
      aid: '0',
      scy: 'auto',
      net: 'ws',
      type: 'none',
      host: this.host,
      path: this.vmessPath,
      tls: 'none'
    };
    const uri = 'vmess://' + Buffer.from(JSON.stringify(vmessConfig)).toString('base64');
    const clashProxy = {
      name,
      type: 'vmess',
      server: this.host,
      port: this.port,
      uuid: this.state.uuid,
      alterId: 0,
      cipher: 'auto',
      network: 'ws',
      tls: false,
      'ws-opts': this._clashWs(this.vmessPath, this.host)
    };
    const sbOutbound = {
      type: 'vmess',
      tag: name,
      server: this.host,
      server_port: this.port,
      uuid: this.state.uuid,
      alter_id: 0,
      security: 'auto',
      transport: this._sbWs(this.vmessPath, this.host)
    };
    return {
      name,
      type: 'VMess-WS',
      label: 'VMess WebSocket Direct',
      compat: true,
      uri,
      clash: clashProxy,
      singboxOutbound: [sbOutbound],
      singboxJson: JSON.stringify([sbOutbound], null, 2)
    };
  }

  /** Trojan-WS-TLS on a self-hosted port: TLS is terminated by the gate's internal HTTPS server (self-signed cert). */
  generateTrojanWsTls() {
    if (!this.config.enable.trojanWsTls) return null; // TLS is terminated by the gate; uses the Trojan-WS inbound
    if (this.edgeTls) return null; // generateTrojanWs() already emits Trojan-WS-TLS behind an edge
    const name = this.name('Trojan-WS-TLS');
    const o = this.tlsOpt;
    const sbOutbound = {
      type: 'trojan', tag: name, server: this.host, server_port: this.port, password: this.state.uuid,
      tls: this._sbTls(),
      transport: this._sbWs(this.trPath, o.wsHost)
    };
    return {
      name, type: 'Trojan-WS-TLS', label: 'Trojan WebSocket TLS', compat: true,
      uri: `trojan://${this.state.uuid}@${this.uriHost}:${this.port}?security=tls${this._uriTls()}&type=ws&host=${encodeURIComponent(o.wsHost)}&path=${urlSafeEncode(this.trPath)}#${urlSafeEncode(name)}`,
      clash: this._clashTls({
        name, type: 'trojan', server: this.host, port: this.port, password: this.state.uuid, network: 'ws',
        'ws-opts': this._clashWs(this.trPath, o.wsHost)
      }, 'sni'),
      singboxOutbound: [sbOutbound], singboxJson: JSON.stringify([sbOutbound], null, 2)
    };
  }

  /** VLESS + gRPC + TLS (ALPN h2 only) on the shared port. Not possible behind Replit/Railway (edge speaks HTTP/1.1 to the app). */
  generateVlessGrpcTls() {
    if (!this.config.enable.vlessGrpcTls || this.edgeTls) return null;
    const name = this.name('VLESS-gRPC-TLS');
    const o = this.tlsOpt;
    const svc = this.grpcService;
    let q = '&sni=' + encodeURIComponent(o.sni) + (o.fp ? '&fp=' + encodeURIComponent(o.fp) : '') + '&alpn=h2' + this._uriInsecure();
    const sbTls = { enabled: true, server_name: o.sni, insecure: this.insecure, alpn: ['h2'] };
    if (o.fp) sbTls.utls = { enabled: true, fingerprint: o.fp };
    const sbOutbound = { type: 'vless', tag: name, server: this.host, server_port: this.port, uuid: this.state.uuid, tls: sbTls, transport: { type: 'grpc', service_name: svc } };
    const clash = { name, type: 'vless', server: this.host, port: this.port, uuid: this.state.uuid, network: 'grpc', tls: true, servername: o.sni, 'skip-cert-verify': this.insecure, alpn: ['h2'], 'grpc-opts': { 'grpc-service-name': svc } };
    if (this.pcs) clash.fingerprint = this.pcs;
    if (o.fp) clash['client-fingerprint'] = o.fp === 'randomized' ? 'random' : o.fp;
    return {
      name, type: 'VLESS-gRPC-TLS', label: 'gRPC TLS', compat: true,
      uri: `vless://${this.state.uuid}@${this.uriHost}:${this.port}?encryption=none&security=tls${q}&type=grpc&serviceName=${urlSafeEncode(svc)}&mode=gun#${urlSafeEncode(name)}`,
      clash, singboxOutbound: [sbOutbound], singboxJson: JSON.stringify([sbOutbound], null, 2)
    };
  }

  /** Shadowsocks over WebSocket (SIP002 + v2ray-plugin "websocket" mode, mux off) served by Xray-core. */
  generateShadowsocksWs() {
    if (!this.config.enable.ssWs || !this.config.ssWsPort || !this.state.shadowsocksPassword) return null;
    if (this.edgeTls) return null; // kept to self-hosted ports (plain WS); behind an edge use the VLESS/VMess/Trojan TLS links
    const name = this.name('Shadowsocks-WS');
    const method = this.config.shadowsocks.method || 'aes-256-gcm';
    const pass = this.state.shadowsocksPassword;
    const hostHdr = this.plainHost;
    const userinfo = /^2022-/i.test(method)
      ? encodeURIComponent(method) + ':' + encodeURIComponent(pass)
      : Buffer.from(`${method}:${pass}`).toString('base64url');
    const pluginOpts = `mode=websocket;host=${hostHdr};path=${this.ssWsPath};mux=0`;
    const sbOutbound = { type: 'shadowsocks', tag: name, server: this.host, server_port: this.port, method, password: pass, plugin: 'v2ray-plugin', plugin_opts: pluginOpts };
    return {
      name, type: 'Shadowsocks-WS', label: 'Shadowsocks + v2ray-plugin (WebSocket)', compat: true,
      uri: `ss://${userinfo}@${this.uriHost}:${this.port}/?plugin=${encodeURIComponent('v2ray-plugin;' + pluginOpts)}#${urlSafeEncode(name)}`,
      clash: { name, type: 'ss', server: this.host, port: this.port, cipher: method, password: pass, plugin: 'v2ray-plugin', 'plugin-opts': { mode: 'websocket', host: hostHdr, path: this.ssWsPath, tls: false, mux: false } },
      singboxOutbound: [sbOutbound], singboxJson: JSON.stringify([sbOutbound], null, 2),
      note: 'Shadowsocks + v2ray-plugin (websocket, mux=0): v2rayN / v2rayNG / Hiddify / sing-box / Clash Meta'
    };
  }

  // BK_REALITY_MESH_APPLIED: one node per SNI target. Each endpoint has its own shortId
  // (individually revocable) and its own uTLS fingerprint (no single signature to learn).
  generateRealityVariants() {
    if (!this.config.enable.reality) return [];
    if (!this.state.realityPublicKey || !this.state.realityPrivateKey || this.state.realityPublicKey.length < 10) {
      try {
        const kp = crypto.generateKeyPairSync('x25519');
        this.state.realityPrivateKey = kp.privateKey.export({ type: 'pkcs8', format: 'der' }).subarray(-32).toString('base64url');
        this.state.realityPublicKey = kp.publicKey.export({ type: 'spki', format: 'der' }).subarray(-32).toString('base64url');
      } catch (_) {
        return [];
      }
    }
    const targets = bkRealityTargets(this.config);
    const ids = bkRealityShortIds(this.state, targets.length);
    const nodes = [];
    for (let i = 0; i < targets.length; i++) {
      const node = this._realityNode(targets[i], ids[i], bkRealityFingerprint(i), i);
      if (node) nodes.push(node);
    }
    return nodes;
  }

  /** Kept for callers that expect the old single-node API. */
  generateReality() {
    const all = this.generateRealityVariants();
    return all.length ? all[0] : null;
  }

  _realityNode(target, shortId, fp, index) {
    const pbk = this.state.realityPublicKey;
    const rSet = (this.pset && this.pset.reality) || {};
    const flow = rSet.flow === undefined ? 'xtls-rprx-vision' : (rSet.flow === 'xtls-rprx-vision' ? 'xtls-rprx-vision' : '');
    const spiderX = rSet.spiderX || '/';
    const fpMode = rSet.fingerprintMode || 'rotate';
    const effFp = fpMode === 'rotate' ? fp : fpMode;
    const label = bkRealityLabel(target);
    const name = this.name('Reality · ' + label);
    const clashProxy = {
      name,
      type: 'vless',
      server: this.host,
      port: this.port,
      uuid: this.state.uuid,
      tls: true,
      'reality-opts': {
        'public-key': pbk,
        'short-id': shortId
      },
      'client-fingerprint': effFp,
      servername: target
    };
    if (flow) clashProxy.flow = flow;
    const sbOutbound = {
      type: 'vless',
      tag: name,
      server: this.host,
      server_port: this.port,
      uuid: this.state.uuid,
      packet_encoding: 'xudp',
      tls: {
        enabled: true,
        server_name: target,
        reality: {
          enabled: true,
          public_key: pbk,
          short_id: shortId
        },
        utls: { enabled: true, fingerprint: effFp }
      }
    };
    if (flow) sbOutbound.flow = flow;
    const qFlow = flow ? `&flow=${flow}` : '';
    const qSpx = spiderX && spiderX !== '/' ? `&spx=${encodeURIComponent(spiderX)}` : '';
    return {
      name,
      type: 'VLESS-REALITY',
      label: 'Reality · ' + label,
      note: `TLS 1.3 · SNI ${target}${flow ? ' · Vision' : ''}`,
      compat: true,
      quality: 100 - index,
      uri: `vless://${this.state.uuid}@${this.uriHost}:${this.port}?encryption=none&security=reality&sni=${encodeURIComponent(target)}&fp=${encodeURIComponent(effFp)}&pbk=${encodeURIComponent(pbk)}&sid=${encodeURIComponent(shortId)}${qSpx}&type=tcp${qFlow}&packetEncoding=xudp#${urlSafeEncode(name)}`,
      clash: clashProxy,
      singboxOutbound: [sbOutbound],
      singboxJson: JSON.stringify([sbOutbound], null, 2)
    };
  }

  generateShadowTls() {
    if (!this.config.enable.shadowTlsVless || !this.state.shadowTlsPassword) return null;
    const name = this.name('ShadowTLS');
    const sni = String(this.config.shadowTls.sni || 'www.microsoft.com').replace(/[\[\]]/g, '').trim();
    const clashProxy = {
      name,
      type: 'shadow-tls',
      server: this.host,
      port: this.port,
      password: this.state.shadowTlsPassword,
      version: 3,
      sni
    };
    const sbOutbounds = [
      {
        type: 'shadowtls',
        tag: name,
        server: this.host,
        server_port: this.port,
        version: 3,
        password: this.state.shadowTlsPassword,
        tls: {
          enabled: true,
          server_name: sni
        },
        detour: `${name}-detour`
      },
      {
        type: 'vless',
        tag: `${name}-detour`,
        server: this.host,
        server_port: this.port,
        uuid: this.state.uuid
      }
    ];
    return {
      name,
      type: 'ShadowTLS-VLESS',
      compat: false, // shadowtls:// is not recognized by v2rayN/v2rayNG
      uri: `shadowtls://${this.state.shadowTlsPassword}@${this.uriHost}:${this.port}?sni=${encodeURIComponent(sni)}&version=3#${urlSafeEncode(name)}`,
      clash: clashProxy,
      singboxOutbound: sbOutbounds,
      singboxJson: JSON.stringify(sbOutbounds, null, 2),
      note: 'Use Hiddify, sing-box, or Clash Meta'
    };
  }

  generateShadowsocks() {
    if (!this.config.enable.shadowsocks || !this.state.shadowsocksPassword) return null;
    const name = this.name('Shadowsocks');
    const method = this.config.shadowsocks.method || 'aes-256-gcm';
    const auth = Buffer.from(`${method}:${this.state.shadowsocksPassword}`).toString('base64');
    const clashProxy = {
      name,
      type: 'ss',
      server: this.host,
      port: this.port,
      cipher: method,
      password: this.state.shadowsocksPassword
    };
    const sbOutbound = {
      type: 'shadowsocks',
      tag: name,
      server: this.host,
      server_port: this.port,
      method,
      password: this.state.shadowsocksPassword
    };
    return {
      name,
      type: 'Shadowsocks',
      compat: true,
      uri: `ss://${auth}@${this.uriHost}:${this.port}#${urlSafeEncode(name)}`,
      clash: clashProxy,
      singboxOutbound: [sbOutbound],
      singboxJson: JSON.stringify([sbOutbound], null, 2)
    };
  }

  _getOrGenerateWgKeys() {
    let clientPriv = this.state && this.state.wireguardClientPrivateKey;
    let clientPub = this.state && this.state.wireguardClientPublicKey;
    let serverPriv = this.state && this.state.wireguardPrivateKey;
    let serverPub = this.state && this.state.wireguardPublicKey;

    const isValidBase64Key = (k) => typeof k === 'string' && k.trim().length >= 40;

    if (!isValidBase64Key(clientPriv)) {
      try {
        const kp = crypto.generateKeyPairSync('x25519');
        clientPriv = kp.privateKey.export({ type: 'pkcs8', format: 'der' }).subarray(-32).toString('base64');
        clientPub = kp.publicKey.export({ type: 'spki', format: 'der' }).subarray(-32).toString('base64');
      } catch (_) {
        const raw = crypto.randomBytes(32);
        raw[0] &= 248; raw[31] &= 127; raw[31] |= 64;
        clientPriv = raw.toString('base64');
        clientPub = deriveX25519PublicKey(clientPriv) || crypto.randomBytes(32).toString('base64');
      }
    } else {
      const derived = deriveX25519PublicKey(clientPriv);
      if (derived) clientPub = derived;
    }

    if (!isValidBase64Key(serverPriv)) {
      try {
        const kp = crypto.generateKeyPairSync('x25519');
        serverPriv = kp.privateKey.export({ type: 'pkcs8', format: 'der' }).subarray(-32).toString('base64');
        serverPub = kp.publicKey.export({ type: 'spki', format: 'der' }).subarray(-32).toString('base64');
      } catch (_) {
        const raw = crypto.randomBytes(32);
        raw[0] &= 248; raw[31] &= 127; raw[31] |= 64;
        serverPriv = raw.toString('base64');
        serverPub = deriveX25519PublicKey(serverPriv) || crypto.randomBytes(32).toString('base64');
      }
    } else {
      const derived = deriveX25519PublicKey(serverPriv);
      if (derived) serverPub = derived;
    }

    if (this.state) {
      this.state.wireguardClientPrivateKey = clientPriv;
      this.state.wireguardClientPublicKey = clientPub;
      this.state.wireguardPrivateKey = serverPriv;
      this.state.wireguardPublicKey = serverPub;
    }

    return { clientPriv, clientPub, serverPub };
  }

  generateWireGuard() {
    try {
      if (!this.config || !this.config.enable || !this.config.enable.wireguard) return null;

      const keys = this._getOrGenerateWgKeys();
      const clientPrivateKey = keys.clientPriv;
      const serverPublicKey = keys.serverPub;

      if (!clientPrivateKey || !serverPublicKey) return null;

      const name = this.name('WireGuard');
      const port = (this.config.wireguard && this.config.wireguard.port) || this.port || 51820;
      const clientIp = (this.config.wireguard && this.config.wireguard.clientIp) || '10.66.66.2/32';
      const ifaceAddress = clientIp.endsWith('/32') ? clientIp.replace('/32', '/24') : clientIp;
      const mtu = (this.config.wireguard && this.config.wireguard.mtu) || 1420;

      const wgConf = [
        '[Interface]',
        `PrivateKey = ${clientPrivateKey}`,
        `Address = ${ifaceAddress}`,
        'DNS = 1.1.1.1, 8.8.8.8',
        `MTU = ${mtu}`,
        '',
        '[Peer]',
        `PublicKey = ${serverPublicKey}`,
        `Endpoint = ${this.host}:${port}`,
        'AllowedIPs = 0.0.0.0/0, ::/0',
        'PersistentKeepalive = 25'
      ].join('\n') + '\n';

      const clashProxy = {
        name,
        type: 'wireguard',
        server: this.host,
        port,
        ip: clientIp.replace(/\/.*$/, ''),
        'public-key': serverPublicKey,
        'private-key': clientPrivateKey,
        udp: true,
        'remote-dns-resolve': true,
        dns: ['1.1.1.1', '8.8.8.8'],
        mtu
      };

      const sbOutbound = {
        type: 'wireguard',
        tag: name,
        server: this.host,
        server_port: port,
        local_address: [clientIp],
        private_key: clientPrivateKey,
        peer_public_key: serverPublicKey,
        mtu
      };

      const rawUri = `wireguard://${encodeURIComponent(clientPrivateKey)}@${this.uriHost}:${port}?publickey=${encodeURIComponent(serverPublicKey)}&address=${encodeURIComponent(clientIp)}&mtu=${mtu}#${urlSafeEncode(name)}`;

      return {
        name,
        type: 'WireGuard',
        compat: false,
        uri: rawUri,
        wgConf,
        clash: clashProxy,
        singboxOutbound: [sbOutbound],
        singboxJson: JSON.stringify([sbOutbound], null, 2),
        note: 'WireGuard .conf / Clash Meta / Sing-box'
      };
    } catch (err) {
      console.warn(`[WARN] WireGuard generation failed: ${err.message}. Skipping.`);
      return null;
    }
  }

  generateTuic() {
    if (!this.config.enable.tuic) return null;
    const name = this.name('TUIC');
    const port = this.config.tuic.port || 8443;
    const sni = this.config.sniHy2 || 'www.google.com';
    const cc = this.config.tuic.congestionController || 'bbr';

    const clashProxy = {
      name,
      type: 'tuic',
      server: this.host,
      port,
      uuid: this.state.uuid,
      password: this.state.uuid,
      alpn: ['h3'],
      sni,
      'skip-cert-verify': true,
      'congestion-controller': cc,
      udp: true
    };

    const sbOutbound = {
      type: 'tuic',
      tag: name,
      server: this.host,
      server_port: port,
      uuid: this.state.uuid,
      password: this.state.uuid,
      congestion_control: cc,
      tls: {
        enabled: true,
        server_name: sni,
        alpn: ['h3'],
        insecure: true
      }
    };

    return {
      name,
      type: 'TUIC',
      compat: false,
      uri: `tuic://${this.state.uuid}:${this.state.uuid}@${this.uriHost}:${port}?congestion_control=${cc}&alpn=h3&sni=${encodeURIComponent(sni)}&allow_insecure=1#${urlSafeEncode(name)}`,
      clash: clashProxy,
      singboxOutbound: [sbOutbound],
      singboxJson: JSON.stringify([sbOutbound], null, 2)
    };
  }

  /** XHTTP link options driven by BkSettings (falling back to env vars). */
  static xhttpOptions(xSet) {
    const x = xSet || (BkSettings.getProtocols().xhttp || {});
    const MODES = ['auto', 'packet-up', 'stream-up', 'stream-one'];
    let mode = String(x.mode || process.env.XHTTP_MODE || 'packet-up').trim().toLowerCase();
    if (!MODES.includes(mode)) mode = 'packet-up';
    const alpn = Array.isArray(x.alpn) ? x.alpn.slice() : ['h2'];
    const extra = {};
    if (x.xPaddingBytes) extra.xPaddingBytes = x.xPaddingBytes;
    if (x.scMaxEachPostBytes) extra.scMaxEachPostBytes = Number(x.scMaxEachPostBytes);
    if (x.scMinPostsIntervalMs) extra.scMinPostsIntervalMs = Number(x.scMinPostsIntervalMs);
    if (x.noGRPCHeader) extra.noGRPCHeader = true;
    if (x.xmux) extra.xmux = { maxConcurrency: x.maxConcurrency || '16-32', maxConnections: 0, cMaxReuseTimes: 0 };
    return { mode, alpn, extra };
  }

  generateXhttp() {
    if (!this.config.enable.vlessXhttp) return null;
    if (this.config.xhttpPort === null) return null; // Xray-core failed to start
    const x = LinkGenerator.xhttpOptions(this.pset && this.pset.xhttp);
    const hasExtra = x.extra && Object.keys(x.extra).length > 0;
    const extraParam = hasExtra ? `&extra=${urlSafeEncode(JSON.stringify(x.extra))}` : '';
    if (this.edgeTls || this.localTls) {
      const name = this.name('XHTTP-TLS');
      const o = this.tlsOpt;
      let q = '&sni=' + encodeURIComponent(o.sni);
      if (o.fp) q += '&fp=' + encodeURIComponent(o.fp);
      if (x.alpn.length) q += '&alpn=' + encodeURIComponent(x.alpn.join(','));
      // Fix: self-signed localTls MUST include pcs pinning / allowInsecure so Xray accepts the cert!
      q += this._uriInsecure();
      const xrayOutbound = {
        tag: name,
        protocol: 'vless',
        settings: { vnext: [{ address: this.host, port: this.port, users: [{ id: this.state.uuid, encryption: 'none' }] }] },
        streamSettings: {
          network: 'xhttp',
          security: 'tls',
          tlsSettings: Object.assign({ serverName: o.sni, fingerprint: o.fp || 'chrome' },
            x.alpn.length ? { alpn: x.alpn.slice() } : {},
            (this.insecure && this.pcs) ? { pinnedPeerCertSha256: this.pcs } : {}),
          xhttpSettings: Object.assign({ path: this.xhPath, host: o.wsHost, mode: x.mode }, hasExtra ? { extra: x.extra } : {})
        }
      };
      return {
        name,
        type: 'VLESS-XHTTP-TLS',
        label: 'VLESS-XHTTP-TLS',
        note: `XHTTP ${x.mode} · Anti-DPI`,
        compat: true,
        uri: `vless://${this.state.uuid}@${this.uriHost}:${this.port}?encryption=none&security=tls${q}&type=xhttp&host=${encodeURIComponent(o.wsHost)}&path=${urlSafeEncode(this.xhPath)}&mode=${x.mode}${extraParam}#${urlSafeEncode(name)}`,
        clash: null,
        xrayOutbound
      };
    }
    const name = this.name('VLESS-XHTTP');
    return {
      name,
      type: 'VLESS-XHTTP',
      label: 'VLESS XHTTP',
      note: 'VLESS-XHTTP (Xray-core clients: v2rayN, v2rayNG, Hiddify w/ xray core)',
      compat: true,
      uri: `vless://${this.state.uuid}@${this.uriHost}:${this.port}?encryption=none&security=none&type=xhttp&host=${encodeURIComponent(this.plainHost)}&path=${urlSafeEncode(this.xhPath)}&mode=${x.mode}${extraParam}#${urlSafeEncode(name)}`,
      clash: null
    };
  }

  generateArgo(argoDomain) {
    if (!this.config.enable.argo || !argoDomain) return null;
    const name = this.name('Argo');
    const clashProxy = {
      name,
      type: 'vless',
      server: argoDomain,
      port: 443,
      uuid: this.state.uuid,
      network: 'ws',
      tls: true,
      servername: argoDomain,
      'ws-opts': {
        path: this.wsPath,
        headers: { Host: argoDomain }
      }
    };
    const sbOutbound = {
      type: 'vless',
      tag: name,
      server: argoDomain,
      server_port: 443,
      uuid: this.state.uuid,
      tls: {
        enabled: true,
        server_name: argoDomain
      },
      transport: {
        type: 'ws',
        path: this.wsPath,
        headers: { Host: argoDomain }
      }
    };
    return {
      name,
      type: 'VLESS-Argo',
      compat: true,
      uri: `vless://${this.state.uuid}@${argoDomain}:443?encryption=none&security=tls&sni=${argoDomain}&type=ws&host=${argoDomain}&path=${urlSafeEncode(this.wsPath)}#${urlSafeEncode(name)}`,
      clash: clashProxy,
      singboxOutbound: [sbOutbound],
      singboxJson: JSON.stringify([sbOutbound], null, 2)
    };
  }

  generateTrojanWs() {
    if (!this.config.enable.trojanWs) return null;
    if (this.edgeTls) {
      const name = this.name('Trojan-WS-TLS');
      const o = this.tlsOpt;
      const sbOutbound = {
        type: 'trojan', tag: name, server: this.host, server_port: this.port, password: this.state.uuid,
        tls: this._sbTls(),
        transport: this._sbWs(this.trPath, o.wsHost)
      };
      return {
        name,
        type: 'Trojan-WS-TLS',
        label: 'Trojan WebSocket TLS',
        compat: true,
        uri: `trojan://${this.state.uuid}@${this.uriHost}:${this.port}?security=tls${this._uriTls()}&type=ws&host=${encodeURIComponent(o.wsHost)}&path=${urlSafeEncode(this.trPath)}#${urlSafeEncode(name)}`,
        clash: this._clashTls({
          name, type: 'trojan', server: this.host, port: this.port, password: this.state.uuid, network: 'ws',
          'ws-opts': this._clashWs(this.trPath, o.wsHost)
        }, 'sni'),
        singboxOutbound: [sbOutbound],
        singboxJson: JSON.stringify([sbOutbound], null, 2)
      };
    }
    const name = this.name('Trojan-WS');
    const trPath = this.trPath;
    const clashProxy = {
      name,
      type: 'trojan',
      server: this.host,
      port: this.port,
      password: this.state.uuid,
      network: 'ws',
      tls: false,
      'ws-opts': this._clashWs(trPath, this.host)
    };
    const sbOutbound = {
      type: 'trojan',
      tag: name,
      server: this.host,
      server_port: this.port,
      password: this.state.uuid,
      transport: this._sbWs(trPath, this.host)
    };
    return {
      name,
      type: 'Trojan-WS',
      label: 'Trojan WebSocket Direct',
      compat: true,
      uri: `trojan://${this.state.uuid}@${this.uriHost}:${this.port}?security=none&type=ws&host=${encodeURIComponent(this.plainHost)}&path=${urlSafeEncode(trPath)}#${urlSafeEncode(name)}`,
      clash: null, // BK_PROTOCOLS_APPLIED: mihomo always uses TLS for Trojan (the entry could never connect); use Trojan-WS-TLS there
      singboxOutbound: [sbOutbound],
      singboxJson: JSON.stringify([sbOutbound], null, 2)
    };
  }

  generateTrojanGrpcTls() {
    if (this.config.enable.vlessGrpcTls) return null;
    if (!this.config.enable.trojanGrpcTls) return null;
    const name = this.name('Trojan-gRPC-TLS');
    const o = this.tlsOpt;
    const serviceName = this.grpcService;
    const clashProxy = this._clashTls({
      name, type: 'trojan', server: this.host, port: this.port, password: this.state.uuid,
      network: 'grpc', 'grpc-opts': { 'grpc-service-name': serviceName }
    }, 'sni');
    clashProxy.alpn = ['h2'];
    const sbTls = Object.assign(this._sbTls(), { alpn: ['h2'] });
    const sbOutbound = {
      type: 'trojan', tag: name, server: this.host, server_port: this.port, password: this.state.uuid,
      tls: sbTls, transport: { type: 'grpc', service_name: serviceName }
    };
    const q = `&sni=${encodeURIComponent(o.sni)}${o.fp ? '&fp=' + encodeURIComponent(o.fp) : ''}&alpn=h2${this._uriInsecure()}`;
    return {
      name,
      type: 'Trojan-gRPC-TLS',
      label: 'Trojan gRPC TLS',
      compat: true,
      uri: `trojan://${this.state.uuid}@${this.uriHost}:${this.port}?security=tls${q}&type=grpc&serviceName=${urlSafeEncode(serviceName)}&mode=gun#${urlSafeEncode(name)}`,
      clash: clashProxy,
      singboxOutbound: [sbOutbound],
      singboxJson: JSON.stringify([sbOutbound], null, 2)
    };
  }

  generateVlessGrpc() {
    if (!this.config.enable.vlessGrpc) return null;
    if (this.edgeTls) return null; // BK_PROTOCOLS_APPLIED: an HTTP/1.1 edge (Replit/Railway) cannot carry h2c gRPC
    const name = this.name('VLESS-gRPC');
    const serviceName = this.grpcService;
    const clashProxy = {
      name,
      type: 'vless',
      server: this.host,
      port: this.port,
      uuid: this.state.uuid,
      network: 'grpc',
      tls: false,
      'grpc-opts': {
        'grpc-service-name': serviceName
      }
    };
    const sbOutbound = {
      type: 'vless',
      tag: name,
      server: this.host,
      server_port: this.port,
      uuid: this.state.uuid,
      transport: {
        type: 'grpc',
        service_name: serviceName
      }
    };
    return {
      name,
      type: 'VLESS-gRPC',
      label: 'gRPC Direct',
      compat: true,
      uri: `vless://${this.state.uuid}@${this.uriHost}:${this.port}?encryption=none&security=none&type=grpc&serviceName=${urlSafeEncode(serviceName)}&mode=gun#${urlSafeEncode(name)}`,
      clash: clashProxy,
      singboxOutbound: [sbOutbound],
      singboxJson: JSON.stringify([sbOutbound], null, 2)
    };
  }

  getAllNodes(options = {}) {
    let argoDomain = null;
    let compat = 'v2ray';
    let allowLocalHost = this.config.allowLocalHostLinks || false;

    if (typeof options === 'string') {
      argoDomain = options;
    } else if (options && typeof options === 'object') {
      argoDomain = options.argoDomain || null;
      if (options.compat) compat = options.compat;
      if (options.allowLocalHostLinks !== undefined) allowLocalHost = options.allowLocalHostLinks;
    }

    let wgNode = null;
    try {
      wgNode = this.generateWireGuard();
    } catch (err) {
      console.warn(`[WARN] WireGuard skipped in getAllNodes: ${err.message}`);
    }

    const all = [
      ...this.generateRealityVariants(),
      this.generateVlessWsTls(),
      this.generateTrojanGrpcTls(),
      this.generateVmessWsTls(),
      this.generateVlessWs(),
      this.generateVmessWs(),
      this.generateTrojanWs(),
      this.generateTrojanWsTls(),
      this.generateVlessGrpc(),
      this.generateVlessGrpcTls(),
      this.generateXhttp(),
      this.generateShadowsocksWs(),
      this.generateShadowsocks(),
      wgNode,
      this.generateShadowTls(),
      this.generateTuic(),
      this.generateArgo(argoDomain)
    ].filter(Boolean);

    const bkValid = all.filter(node => isValidNode(node, { allowLocalHostLinks: allowLocalHost, compatMode: compat }));
    const encOnly = this.pset && this.pset.export ? this.pset.export.encryptedOnly !== false : BK_ENCRYPTED_ONLY;
    let list = encOnly ? bkValid.filter(bkNodeEncrypted) : bkValid.slice();
    list = list.map((n, i) => ({ n, i, r: bkTransportRank(n) })).sort((a, b) => (a.r - b.r) || (a.i - b.i)).map((x) => x.n);

    // Power feature: clone TLS WS/XHTTP/gRPC nodes for each Clean CDN IP / relay host.
    const cleanHosts = (this.pset && this.pset.export && Array.isArray(this.pset.export.customCleanHosts))
      ? this.pset.export.customCleanHosts.filter((h) => h && h.enabled !== false && h.host)
      : [];
    if (cleanHosts.length) {
      const cloned = [];
      for (const ch of cleanHosts) {
        const chPort = ch.port > 0 ? ch.port : this.port;
        const chLabel = ch.label || ch.host;
        const chUriHost = bkFormatHost(ch.host);
        for (const base of list) {
          if (/REALITY/i.test(base.type) || !/WS-TLS|XHTTP-TLS|GRPC-TLS/i.test(base.type)) continue;
          const cName = `${base.name} [${chLabel}]`;
          const cNode = Object.assign({}, base, { name: cName, label: `${base.label || base.type} · ${chLabel}`, note: `Clean host ${ch.host}:${chPort}`, cleanHost: chLabel });
          if (base.uri.startsWith('vmess://')) {
            try {
              const vo = JSON.parse(Buffer.from(base.uri.slice(8), 'base64').toString('utf8'));
              vo.add = ch.host; vo.port = String(chPort); vo.ps = cName;
              if (ch.sni) { vo.sni = ch.sni; vo.host = ch.sni; }
              cNode.uri = 'vmess://' + Buffer.from(JSON.stringify(vo)).toString('base64');
            } catch (_) { continue; }
          } else {
            try {
              const u = new URL(base.uri);
              u.hostname = chUriHost; u.port = String(chPort);
              if (ch.sni) { u.searchParams.set('sni', ch.sni); u.searchParams.set('host', ch.sni); }
              u.hash = encodeURIComponent(cName);
              cNode.uri = u.toString();
            } catch (_) { continue; }
          }
          if (base.clash) {
            cNode.clash = Object.assign({}, base.clash, { name: cName, server: ch.host, port: chPort });
            if (ch.sni) {
              if (cNode.clash.servername) cNode.clash.servername = ch.sni;
              if (cNode.clash.sni) cNode.clash.sni = ch.sni;
              if (cNode.clash['ws-opts'] && cNode.clash['ws-opts'].headers) cNode.clash['ws-opts'] = Object.assign({}, cNode.clash['ws-opts'], { headers: { Host: ch.sni } });
            }
          }
          if (Array.isArray(base.singboxOutbound)) {
            cNode.singboxOutbound = base.singboxOutbound.map((ob, idx) => {
              if (idx !== 0) return Object.assign({}, ob);
              const cp = JSON.parse(JSON.stringify(ob));
              cp.tag = cName; cp.server = ch.host; cp.server_port = chPort;
              if (ch.sni && cp.tls) cp.tls.server_name = ch.sni;
              if (ch.sni && cp.transport && cp.transport.headers) cp.transport.headers.Host = ch.sni;
              if (ch.sni && cp.transport && cp.transport.host !== undefined) cp.transport.host = ch.sni;
              return cp;
            });
            cNode.singboxJson = JSON.stringify(cNode.singboxOutbound, null, 2);
          }
          if (base.xrayOutbound) {
            const xo = JSON.parse(JSON.stringify(base.xrayOutbound));
            xo.tag = cName;
            if (xo.settings && xo.settings.vnext && xo.settings.vnext[0]) { xo.settings.vnext[0].address = ch.host; xo.settings.vnext[0].port = chPort; }
            if (ch.sni && xo.streamSettings && xo.streamSettings.tlsSettings) xo.streamSettings.tlsSettings.serverName = ch.sni;
            if (ch.sni && xo.streamSettings && xo.streamSettings.xhttpSettings) xo.streamSettings.xhttpSettings.host = ch.sni;
            cNode.xrayOutbound = xo;
          }
          cloned.push(cNode);
        }
      }
      list = list.concat(cloned);
    }

    // Power feature: merge enabled manual/external custom nodes.
    const customItems = (this.pset && Array.isArray(this.pset.customNodes))
      ? this.pset.customNodes.filter((c) => c && c.enabled !== false && c.uri)
      : [];
    for (const ci of customItems) {
      const parsed = bkParseCustomNode(ci);
      if (parsed) list.push(parsed);
    }

    return list;
  }

  buildClashMetaYaml(nodes) {
    const tu = (this.pset && this.pset.tuning) || {};
    const brand = (this.bset && this.bset.brandName) || 'AZ';
    const groupName = `🛡️ ${brand}`;
    const proxyLines = [];
    const proxyNames = [];
    const seenNames = new Set();
    const uniqName = (raw) => {
      let nm = String(raw || 'node');
      let i = 2;
      while (seenNames.has(nm)) { nm = `${raw} #${i++}`; }
      seenNames.add(nm);
      return nm;
    };
    const NO_SMUX_TYPES = new Set(['ss', 'shadowsocks', 'wireguard', 'tuic', 'shadow-tls', 'hysteria2', 'hysteria']);

    for (const node of (nodes || [])) {
      if (!node || !node.clash) continue;
      const c = node.clash;
      const nm = uniqName(c.name || node.name);
      proxyNames.push(nm);
      proxyLines.push(`  - name: ${yamlSafeQuote(nm)}`);
      proxyLines.push(`    type: ${c.type}`);
      proxyLines.push(`    server: ${yamlSafeQuote(c.server)}`);
      proxyLines.push(`    port: ${c.port}`);
      if (c.fingerprint) proxyLines.push(`    fingerprint: ${yamlSafeQuote(c.fingerprint)}`);
      if (c.plugin) {
        proxyLines.push(`    plugin: ${c.plugin}`);
        const po = c['plugin-opts'] || {};
        proxyLines.push(`    plugin-opts:`);
        for (const [k, v] of Object.entries(po)) proxyLines.push(`      ${k}: ${typeof v === 'string' ? yamlSafeQuote(v) : v}`);
      }
      if (c.password) proxyLines.push(`    password: ${yamlSafeQuote(c.password)}`);
      if (c.uuid) proxyLines.push(`    uuid: ${yamlSafeQuote(c.uuid)}`);
      if (c.alterId !== undefined) proxyLines.push(`    alterId: ${c.alterId}`);
      if (c.sni) proxyLines.push(`    sni: ${yamlSafeQuote(c.sni)}`);
      if (c.servername) proxyLines.push(`    servername: ${yamlSafeQuote(c.servername)}`);
      if (c['skip-cert-verify'] !== undefined) proxyLines.push(`    skip-cert-verify: ${c['skip-cert-verify']}`);
      if (c.obfs) proxyLines.push(`    obfs: ${c.obfs}`);
      if (c['obfs-password']) proxyLines.push(`    obfs-password: ${yamlSafeQuote(c['obfs-password'])}`);
      if (c.alpn) proxyLines.push(`    alpn: [${c.alpn.map(yamlSafeQuote).join(', ')}]`);
      if (c.network) proxyLines.push(`    network: ${c.network}`);
      if (c.tls !== undefined) proxyLines.push(`    tls: ${c.tls}`);
      if (c.flow) proxyLines.push(`    flow: ${c.flow}`);
      if (c['client-fingerprint']) proxyLines.push(`    client-fingerprint: ${c['client-fingerprint']}`);

      // Fix: never attach smux to ss/wireguard/tuic/shadow-tls/grpc/xtls-rprx-vision!
      if (tu.muxEnabled !== false && !NO_SMUX_TYPES.has(String(c.type || '').toLowerCase()) && c.flow !== 'xtls-rprx-vision' && c.network !== 'grpc') {
        proxyLines.push('    smux:');
        proxyLines.push('      enabled: true');
        proxyLines.push(`      protocol: ${tu.muxProtocol || 'h2mux'}`);
        proxyLines.push(`      padding: ${tu.muxPadding !== false}`);
        proxyLines.push(`      max-connections: ${Math.max(1, Math.min(32, Number(tu.muxMaxStreams) || 8))}`);
      }

      if (c.ip) proxyLines.push(`    ip: ${yamlSafeQuote(c.ip)}`);
      if (c['public-key']) proxyLines.push(`    public-key: ${yamlSafeQuote(c['public-key'])}`);
      if (c['private-key']) proxyLines.push(`    private-key: ${yamlSafeQuote(c['private-key'])}`);
      if (c.udp !== undefined) proxyLines.push(`    udp: ${c.udp}`);
      if (c['remote-dns-resolve'] !== undefined) proxyLines.push(`    remote-dns-resolve: ${c['remote-dns-resolve']}`);
      if (c.dns) proxyLines.push(`    dns: [${c.dns.map(yamlSafeQuote).join(', ')}]`);
      if (c.mtu) proxyLines.push(`    mtu: ${c.mtu}`);
      if (c['congestion-controller']) proxyLines.push(`    congestion-controller: ${yamlSafeQuote(c['congestion-controller'])}`);
      if (c['reality-opts']) {
        proxyLines.push(`    reality-opts:`);
        proxyLines.push(`      public-key: ${yamlSafeQuote(c['reality-opts']['public-key'])}`);
        proxyLines.push(`      short-id: ${yamlSafeQuote(c['reality-opts']['short-id'])}`);
      }
      if (c['ws-opts']) {
        proxyLines.push(`    ws-opts:`);
        proxyLines.push(`      path: ${yamlSafeQuote(c['ws-opts'].path)}`);
        if (c['ws-opts'].headers) {
          proxyLines.push(`      headers:`);
          for (const [k, v] of Object.entries(c['ws-opts'].headers)) {
            proxyLines.push(`        ${k}: ${yamlSafeQuote(v)}`);
          }
        }
        if (c['ws-opts']['max-early-data']) proxyLines.push(`      max-early-data: ${Number(c['ws-opts']['max-early-data']) || 0}`);
        if (c['ws-opts']['early-data-header-name']) proxyLines.push(`      early-data-header-name: ${yamlSafeQuote(c['ws-opts']['early-data-header-name'])}`);
      }
      if (c['grpc-opts']) {
        proxyLines.push(`    grpc-opts:`);
        proxyLines.push(`      grpc-service-name: ${yamlSafeQuote(c['grpc-opts']['grpc-service-name'])}`);
      }
      if (c.cipher) proxyLines.push(`    cipher: ${c.cipher}`);
      if (c.version) proxyLines.push(`    version: ${c.version}`);
    }

    const proxiesBlock = proxyLines.length ? proxyLines.join('\n') : '  []';
    const proxyListStr = proxyNames.length ? proxyNames.map((name) => `      - ${yamlSafeQuote(name)}`).join('\n') : '      - DIRECT';

    const rules = [];
    if (tu.blockQuic) rules.push('  - AND,((NETWORK,UDP),(DST-PORT,443)),REJECT');
    if (tu.blockAds || tu.routingMode === 'iran-adblock') rules.push('  - GEOSITE,category-ads-all,REJECT');
    if (tu.routingMode !== 'global') {
      rules.push('  - IP-CIDR,10.0.0.0/8,DIRECT,no-resolve');
      rules.push('  - IP-CIDR,127.0.0.0/8,DIRECT,no-resolve');
      rules.push('  - IP-CIDR,172.16.0.0/12,DIRECT,no-resolve');
      rules.push('  - IP-CIDR,192.168.0.0/16,DIRECT,no-resolve');
      rules.push('  - DOMAIN-SUFFIX,local,DIRECT');
    }
    if (tu.routingMode === 'iran-bypass' || tu.routingMode === 'iran-adblock') {
      rules.push('  - DOMAIN-SUFFIX,ir,DIRECT');
      rules.push('  - GEOSITE,category-ir,DIRECT');
      rules.push('  - GEOIP,IR,DIRECT');
    }
    rules.push(`  - MATCH,${yamlSafeQuote(groupName)}`);

    const ns = tu.dnsMode === 'local' ? ['system'] : [tu.dnsServer || 'https://1.1.1.1/dns-query', tu.fallbackDns || '1.1.1.1'];
    const dnsBlock = `dns:
  enable: true
  ipv6: false
  enhanced-mode: fake-ip
  nameserver:
${ns.map((x) => `    - ${yamlSafeQuote(x)}`).join('\n')}`;

    return `# ${brand} - Clash Meta (Mihomo) Subscription
# Channel: ${(this.bset && this.bset.channelUrl) || 'https://t.me/ArmanAZPC'}
port: 7890
socks-port: 7891
allow-lan: true
mode: rule
log-level: info
${dnsBlock}

proxies:
${proxiesBlock}

proxy-groups:
  - name: ${yamlSafeQuote(groupName)}
    type: select
    proxies:
      - "⚡ Auto Select"
${proxyListStr}
      - DIRECT

  - name: "⚡ Auto Select"
    type: url-test
    url: http://www.gstatic.com/generate_204
    interval: 300
    tolerance: 50
    proxies:
${proxyListStr}

rules:
${rules.join('\n')}
`;
  }

  // BK_ANTIDPI_APPLIED: complete Xray client profile with REAL TLS Fragmentation (dialerProxy -> freedom outbound)
  // AND full XHTTP-TLS support!
  buildXrayClientJson(nodes) {
    const tu = (this.pset && this.pset.tuning) || {};
    const useFrag = tu.fragmentEnabled !== false;
    const legacyXray = !!(this.pset && this.pset.export && this.pset.export.xrayLegacyFormat === true);
    const xrayBin = this.config.paths && this.config.paths.xrayBin;
    const proxies = [];
    const tags = [];
    const seen = new Set();
    const uniq = (t) => { let nm = String(t || 'proxy'); let i = 2; while (seen.has(nm)) nm = `${t} #${i++}`; seen.add(nm); return nm; };

    for (const node of (nodes || [])) {
      if (!node) continue;
      let xo = null;
      if (node.xrayOutbound) {
        xo = JSON.parse(JSON.stringify(node.xrayOutbound));
        xo.tag = uniq(xo.tag || node.name);
        if (useFrag && xo.streamSettings && xo.streamSettings.security !== 'none') {
          xo.streamSettings.sockopt = Object.assign({ tcpFastOpen: true, tcpNoDelay: true, tcpKeepAliveIdle: 60, tcpKeepAliveInterval: 30 }, xo.streamSettings.sockopt, { dialerProxy: 'fragment' });
        }
      } else if (node.xrayExtra) {
        const xe = node.xrayExtra;
        const tag = uniq(node.name);
        xo = {
          tag,
          protocol: 'vless',
          settings: { vnext: [{ address: xe.server, port: xe.port, users: [{ id: xe.uuid, encryption: 'none' }] }] },
          streamSettings: {
            network: 'xhttp',
            security: xe.security || 'tls',
            tlsSettings: xe.security === 'tls' ? Object.assign({ serverName: xe.sni, fingerprint: xe.fp || 'chrome' }, xe.alpn && xe.alpn.length ? { alpn: xe.alpn } : {}, xe.pcs ? { pinnedPeerCertSha256: xe.pcs } : {}) : undefined,
            xhttpSettings: { path: xe.path || '/', host: xe.host || xe.sni, mode: xe.mode || 'auto' },
            sockopt: Object.assign({ tcpFastOpen: true, tcpNoDelay: true, tcpKeepAliveIdle: 60, tcpKeepAliveInterval: 30 }, (useFrag && xe.security !== 'none') ? { dialerProxy: 'fragment' } : {})
          }
        };
      } else {
        const ob = (node.singboxOutbound || [])[0];
        if (!ob) continue;
        xo = bkXrayOutboundFromSingbox(ob, this.pcs, tu);
        if (xo) xo.tag = uniq(xo.tag || node.name);
      }
      if (!xo) continue;
      if (!legacyXray) xo = bkXrayOutboundForClient(xo, xrayBin);
      proxies.push(xo);
      tags.push(xo.tag);
    }

    const outbounds = proxies.slice();
    if (useFrag) {
      const fragSettings = {
        domainStrategy: 'AsIs',
        fragment: {
          packets: tu.fragmentPackets || 'tlshello',
          length: tu.fragmentLength || '100-200',
          interval: tu.fragmentInterval || '10-20'
        }
      };
      if (tu.noiseEnabled) {
        fragSettings.noises = [{ type: 'rand', packet: '10-20', delay: '10-16' }];
      }
      outbounds.push({
        tag: 'fragment',
        protocol: 'freedom',
        settings: fragSettings,
        streamSettings: { sockopt: { tcpNoDelay: true, tcpKeepAliveIdle: 100 } }
      });
    }
    outbounds.push({ protocol: 'freedom', tag: 'direct' });

    const rules = [];
    if (tu.blockQuic) rules.push({ type: 'field', port: '443', network: 'udp', outboundTag: 'block' });
    if (tu.blockBitTorrent) rules.push({ type: 'field', protocol: ['bittorrent'], outboundTag: 'block' });
    if (tu.blockAds || tu.routingMode === 'iran-adblock') rules.push({ type: 'field', domain: ['geosite:category-ads-all'], outboundTag: 'block' });
    if (rules.some((r) => r.outboundTag === 'block')) outbounds.push({ protocol: 'blackhole', tag: 'block' });
    rules.push({ type: 'field', port: '53', outboundTag: 'direct' });
    rules.push({ type: 'field', ip: ['10.0.0.0/8', '127.0.0.0/8', '169.254.0.0/16', '172.16.0.0/12', '192.168.0.0/16', 'fc00::/7', 'fe80::/10'], outboundTag: 'direct' });
    if (tu.routingMode === 'iran-bypass' || tu.routingMode === 'iran-adblock') {
      rules.push({ type: 'field', domain: ['domain:ir', 'geosite:category-ir'], outboundTag: 'direct' });
      rules.push({ type: 'field', ip: ['geoip:ir'], outboundTag: 'direct' });
    }
    rules.push({ type: 'field', network: 'tcp,udp', outboundTag: tags[0] || 'direct' });

    const dnsServers = tu.dnsMode === 'local'
      ? [{ address: 'localhost' }]
      : [
          { address: tu.dnsMode === 'dot' ? `tls://${tu.fallbackDns || '1.1.1.1'}` : (tu.dnsMode === 'udp' ? (tu.fallbackDns || '1.1.1.1') : (tu.dnsServer || 'https://1.1.1.1/dns-query')) },
          { address: tu.fallbackDns || '1.1.1.1' },
          { address: 'localhost' }
        ];

    return JSON.stringify({
      log: { loglevel: 'warning' },
      dns: { servers: dnsServers, queryStrategy: 'UseIPv4' },
      inbounds: [
        { tag: 'socks-in', listen: '127.0.0.1', port: 10808, protocol: 'socks', settings: { auth: 'noauth', udp: true }, sniffing: { enabled: true, destOverride: ['http', 'tls', 'quic'], routeOnly: false } },
        { tag: 'http-in', listen: '127.0.0.1', port: 10809, protocol: 'http', sniffing: { enabled: true, destOverride: ['http', 'tls', 'quic'], routeOnly: false } }
      ],
      outbounds,
      routing: { domainStrategy: 'IPIfNonMatch', rules }
    }, null, 2);
  }

  buildSingBoxClientJson(nodes) {
    const tu = (this.pset && this.pset.tuning) || {};
    const brand = (this.bset && this.bset.brandName) || 'AZ';
    const groupName = `🛡️ ${brand}`;
    const outbounds = [];
    const proxyTags = [];
    const seen = new Set();
    const uniq = (t) => { let nm = String(t || 'node'); let i = 2; while (seen.has(nm)) nm = `${t} #${i++}`; seen.add(nm); return nm; };

    const bkMux = tu.muxEnabled !== false
      ? { enabled: true, protocol: tu.muxProtocol || 'h2mux', max_streams: Math.max(1, Math.min(32, Number(tu.muxMaxStreams) || 8)), padding: tu.muxPadding !== false }
      : null;

    for (const node of (nodes || [])) {
      if (!node || !Array.isArray(node.singboxOutbound) || !node.singboxOutbound.length) continue;
      const cloned = node.singboxOutbound.map((ob) => JSON.parse(JSON.stringify(ob)));
      const primaryTag = uniq(cloned[0].tag || node.name);
      cloned[0].tag = primaryTag;
      if (cloned.length > 1 && cloned[0].detour) {
        const dTag = uniq(cloned[0].detour);
        cloned[0].detour = dTag;
        cloned[1].tag = dTag;
      }
      for (const ob of cloned) {
        const isGrpc = !!(ob.transport && ob.transport.type === 'grpc');
        if (bkMux && (ob.type === 'vless' || ob.type === 'vmess' || ob.type === 'trojan') && !ob.multiplex && ob.flow !== 'xtls-rprx-vision' && !isGrpc) {
          ob.multiplex = Object.assign({}, bkMux);
        }
        outbounds.push(ob);
      }
      proxyTags.push(primaryTag);
    }

    const allOutbounds = [];
    if (proxyTags.length > 0) {
      allOutbounds.push(
        { type: 'selector', tag: groupName, outbounds: ['⚡ Auto Select', ...proxyTags, 'direct'] },
        { type: 'urltest', tag: '⚡ Auto Select', outbounds: [...proxyTags], url: 'http://www.gstatic.com/generate_204', interval: '5m' }
      );
    }
    allOutbounds.push(...outbounds);
    allOutbounds.push({ type: 'direct', tag: 'direct' });

    const routeRules = [];
    if (tu.blockQuic) routeRules.push({ network: 'udp', port: 443, action: 'reject' });
    if (tu.routingMode !== 'global') routeRules.push({ ip_is_private: true, outbound: 'direct' });
    if (tu.routingMode === 'iran-bypass' || tu.routingMode === 'iran-adblock') routeRules.push({ domain_suffix: ['.ir'], outbound: 'direct' });

    const parseDnsTarget = (v, fallback) => {
      let s = String(v == null ? '' : v).trim();
      if (!s) return fallback;
      s = s.replace(/^(https?|tls|quic|h3|udp):\/\//i, '').replace(/^[^@]*@/, '');
      if (s.startsWith('[')) { const end = s.indexOf(']'); return end > 0 ? s.slice(0, end + 1) : fallback; }
      s = s.split('/')[0].split('?')[0];
      if ((s.match(/:/g) || []).length === 1) s = s.split(':')[0];
      return s || fallback;
    };
    const dnsMode = tu.dnsMode || 'doh';
    const fbHost = parseDnsTarget(tu.fallbackDns, '1.1.1.1');
    const detour = proxyTags.length ? groupName : 'direct';
    let dns;
    if (dnsMode === 'local') {
      dns = { servers: [{ type: 'local', tag: 'dns-local' }], strategy: 'ipv4_only' };
    } else if (dnsMode === 'udp') {
      dns = {
        servers: [
          { type: 'udp', tag: 'dns-remote', server: parseDnsTarget(tu.dnsServer, fbHost), detour },
          { type: 'udp', tag: 'dns-direct', server: fbHost, detour: 'direct' }
        ],
        strategy: 'ipv4_only'
      };
    } else if (dnsMode === 'dot') {
      dns = {
        servers: [
          { type: 'tls', tag: 'dns-remote', server: parseDnsTarget(tu.dnsServer || ('tls://' + fbHost), fbHost), detour },
          { type: 'udp', tag: 'dns-direct', server: fbHost, detour: 'direct' }
        ],
        strategy: 'ipv4_only'
      };
    } else {
      // sing-box >= 1.12 typed DNS server format (legacy "address" was removed in 1.14)
      dns = {
        servers: [
          { type: 'https', tag: 'dns-remote', server: parseDnsTarget(tu.dnsServer, fbHost), detour },
          { type: 'udp', tag: 'dns-direct', server: fbHost, detour: 'direct' }
        ],
        strategy: 'ipv4_only'
      };
    }

    const result = {
      log: { level: 'info' },
      dns,
      outbounds: allOutbounds
    };
    if (routeRules.length || proxyTags.length) {
      const route = { rules: routeRules, final: proxyTags.length ? groupName : 'direct' };
      route.default_domain_resolver = { server: dnsMode === 'local' ? 'dns-local' : 'dns-direct' };
      result.route = route;
    }
    return JSON.stringify(result, null, 2);
  }
}

// ===== Section 7.1: Safe Core Updates Manager (sing-box, Xray-core, cloudflared) =====
const BkCoreUpdater = (() => {
  const ALLOWED_HOSTS = new Set([
    'api.github.com',
    'github.com',
    'objects.githubusercontent.com',
    'release-assets.githubusercontent.com'
  ]);
  const CORES = {
    'sing-box': {
      id: 'sing-box',
      label: 'sing-box',
      desc: 'هسته اصلی Reality، WebSocket و gRPC',
      repo: 'SagerNet/sing-box',
      binKey: 'singboxBin',
      versionArgs: ['version'],
      testArgs: (cfgPath) => ['check', '-c', cfgPath]
    },
    'xray': {
      id: 'xray',
      label: 'Xray-core',
      desc: 'هسته VLESS-XHTTP-TLS و شمارش gRPC',
      repo: 'XTLS/Xray-core',
      binKey: 'xrayBin',
      versionArgs: ['version'],
      testArgs: (cfgPath) => ['run', '-test', '-c', cfgPath]
    },
    'cloudflared': {
      id: 'cloudflared',
      label: 'cloudflared',
      desc: 'عامل اختیاری تونل Cloudflare Argo',
      repo: 'cloudflare/cloudflared',
      binKey: 'cloudflaredBin',
      versionArgs: ['version'],
      testArgs: null
    }
  };
  const VER_RE = /^v?[0-9]+\.[0-9]+\.[0-9]+(?:-[0-9A-Za-z.+-]+)?$/;
  const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
  const CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;

  let storeFile = null;
  let cfgRef = null;
  let hooksRef = null;
  let fetcher = null;
  let runner = null;
  let busy = false;
  let schedulerTimer = null;
  let dailyTimer = null;
  let progress = { active: false, core: '', version: '', step: 'idle', message: '', startedAt: 0, error: '' };
  let state = {
    lastCheckAt: 0,
    lastCheckError: '',
    releases: {},
    history: [],
    autoUpdate: {
      'sing-box': { enabled: false, windowStart: '03:00', windowEnd: '05:00' },
      'xray': { enabled: false, windowStart: '03:00', windowEnd: '05:00' },
      'cloudflared': { enabled: false, windowStart: '03:00', windowEnd: '05:00' }
    }
  };

  function normVer(v) { return String(v || '').trim().replace(/^v/i, ''); }
  function isValidCore(c) { return Object.prototype.hasOwnProperty.call(CORES, String(c || '')); }
  function isValidVersion(v) { return VER_RE.test(String(v || '').trim()); }
  function assertOfficialHttps(rawUrl, allowLocalTest) {
    const u = new URL(rawUrl);
    if (allowLocalTest && u.protocol === 'http:' && (u.hostname === '127.0.0.1' || u.hostname === 'localhost')) return u;
    if (u.protocol !== 'https:') throw new Error('فقط آدرس‌های امن HTTPS مجاز هستند.');
    if (!ALLOWED_HOSTS.has(u.hostname.toLowerCase())) {
      throw new Error('دامنه دانلود در فهرست منابع رسمی نیست: ' + u.hostname);
    }
    return u;
  }
  function defaultState() {
    return {
      lastCheckAt: 0,
      lastCheckError: '',
      releases: {},
      history: [],
      autoUpdate: {
        'sing-box': { enabled: false, windowStart: '03:00', windowEnd: '05:00' },
        'xray': { enabled: false, windowStart: '03:00', windowEnd: '05:00' },
        'cloudflared': { enabled: false, windowStart: '03:00', windowEnd: '05:00' }
      }
    };
  }
  function load() {
    if (!storeFile) return;
    try {
      const parsed = JSON.parse(fs.readFileSync(storeFile, 'utf8'));
      if (parsed && typeof parsed === 'object') {
        const def = defaultState();
        state = {
          lastCheckAt: Number(parsed.lastCheckAt) || 0,
          lastCheckError: String(parsed.lastCheckError || ''),
          releases: (parsed.releases && typeof parsed.releases === 'object') ? parsed.releases : {},
          history: Array.isArray(parsed.history) ? parsed.history.slice(0, 40) : [],
          autoUpdate: Object.assign({}, def.autoUpdate, parsed.autoUpdate || {})
        };
      }
    } catch (_) { state = defaultState(); }
  }
  function save() {
    if (!storeFile) return;
    try {
      fs.mkdirSync(path.dirname(storeFile), { recursive: true });
      const tmp = storeFile + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify(state, null, 2), 'utf8');
      fs.renameSync(tmp, storeFile);
    } catch (err) { Logger.warn('Could not save core-updates.json: ' + err.message); }
  }
  function pushHistory(entry) {
    state.history.unshift(Object.assign({ at: Date.now() }, entry));
    if (state.history.length > 40) state.history = state.history.slice(0, 40);
    save();
  }
  function getArch() {
    const a = os.arch();
    const isWin = os.platform() === 'win32';
    const sb = a === 'arm64' ? 'arm64' : (a === 'arm' ? 'armv7' : 'amd64');
    const xray = a === 'arm64' ? 'arm64-v8a' : (a === 'arm' ? 'arm32-v7a' : '64');
    const cf = a === 'arm64' ? 'arm64' : 'amd64';
    return { osType: isWin ? 'windows' : 'linux', isWin, sb, xray, cf };
  }
  function matchAssetForCore(coreId, assets, ver) {
    const arch = getArch();
    const list = Array.isArray(assets) ? assets : [];
    const nv = normVer(ver);
    let wanted = [];
    if (coreId === 'sing-box') {
      const ext = arch.isWin ? 'zip' : 'tar.gz';
      wanted = [`sing-box-${nv}-${arch.osType}-${arch.sb}.${ext}`];
    } else if (coreId === 'xray') {
      wanted = [`Xray-${arch.osType}-${arch.xray}.zip`];
    } else if (coreId === 'cloudflared') {
      wanted = arch.isWin
        ? [`cloudflared-windows-${arch.cf}.exe`]
        : [`cloudflared-linux-${arch.cf}`];
    }
    const asset = list.find((x) => x && wanted.includes(x.name));
    return asset || null;
  }
  function extractDigestFromAsset(asset) {
    const d = String((asset && asset.digest) || '').trim();
    const m = /^sha256:([a-fA-F0-9]{64})$/.exec(d);
    return m ? m[1].toLowerCase() : '';
  }
  async function fetchBuffer(url, opts = {}) {
    if (fetcher) return fetcher(url, opts);
    assertOfficialHttps(url, false);
    const res = await axios.get(url, {
      responseType: opts.responseType || 'arraybuffer',
      timeout: opts.timeout || 30000,
      maxRedirects: 5,
      headers: Object.assign({ 'User-Agent': 'AZ-Panel-CoreUpdater/1.0', 'Accept': opts.accept || '*/*' }, opts.headers || {}),
      beforeRedirect: (options) => {
        const nextUrl = `${options.protocol}//${options.hostname}${options.port ? ':' + options.port : ''}${options.path}`;
        assertOfficialHttps(nextUrl, false);
      }
    });
    return { status: res.status, data: res.data };
  }
  async function fetchJson(url) {
    const res = await fetchBuffer(url, { responseType: 'text', timeout: 15000, accept: 'application/vnd.github+json' });
    return typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
  }
  async function resolveChecksum(coreId, release, asset) {
    const direct = extractDigestFromAsset(asset);
    if (direct) return direct;
    const assets = Array.isArray(release && release.assets) ? release.assets : [];
    const dgst = assets.find((a) => a && (a.name === asset.name + '.dgst' || a.name === asset.name + '.sha256'));
    if (dgst && dgst.browser_download_url) {
      const txtRes = await fetchBuffer(dgst.browser_download_url, { responseType: 'text', timeout: 15000 });
      const text = Buffer.isBuffer(txtRes.data) ? txtRes.data.toString('utf8') : String(txtRes.data || '');
      const m = text.match(/SHA2-256\s*=\s*([a-fA-F0-9]{64})/i) || text.match(/\b([a-fA-F0-9]{64})\b/);
      if (m) return m[1].toLowerCase();
    }
    const sums = assets.find((a) => a && /sha256sums|checksums/i.test(String(a.name || '')));
    if (sums && sums.browser_download_url) {
      const txtRes = await fetchBuffer(sums.browser_download_url, { responseType: 'text', timeout: 15000 });
      const text = Buffer.isBuffer(txtRes.data) ? txtRes.data.toString('utf8') : String(txtRes.data || '');
      for (const line of text.split(/\r?\n/)) {
        if (line.includes(asset.name)) {
          const m = line.match(/\b([a-fA-F0-9]{64})\b/);
          if (m) return m[1].toLowerCase();
        }
      }
    }
    const body = String((release && release.body) || '');
    const escName = asset.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const bodyMatch = body.match(new RegExp(escName + '[^a-fA-F0-9]{0,24}([a-fA-F0-9]{64})', 'i'))
      || body.match(new RegExp('([a-fA-F0-9]{64})\\s+\\*?' + escName, 'i'));
    if (bodyMatch) return bodyMatch[1].toLowerCase();
    return '';
  }
  function compareSemver(a, b) {
    const pa = normVer(a).split('-')[0].split('.').map((n) => parseInt(n, 10) || 0);
    const pb = normVer(b).split('-')[0].split('.').map((n) => parseInt(n, 10) || 0);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
      const d = (pa[i] || 0) - (pb[i] || 0);
      if (d !== 0) return d > 0 ? 1 : -1;
    }
    return 0;
  }
  function isInWindow(now, startStr, endStr) {
    if (!TIME_RE.test(startStr) || !TIME_RE.test(endStr)) return false;
    const mins = now.getHours() * 60 + now.getMinutes();
    const s = parseInt(startStr.slice(0, 2), 10) * 60 + parseInt(startStr.slice(3), 10);
    const e = parseInt(endStr.slice(0, 2), 10) * 60 + parseInt(endStr.slice(3), 10);
    if (s <= e) return mins >= s && mins <= e;
    return mins >= s || mins <= e;
  }
  async function checkCore(coreId) {
    const spec = CORES[coreId];
    const list = await fetchJson(`https://api.github.com/repos/${spec.repo}/releases?per_page=15`);
    const items = (Array.isArray(list) ? list : [])
      .filter((r) => r && !r.draft && isValidVersion(r.tag_name))
      .map((r) => {
        const ver = normVer(r.tag_name);
        const asset = matchAssetForCore(coreId, r.assets, ver);
        return {
          version: ver,
          tag: String(r.tag_name),
          prerelease: !!r.prerelease,
          publishedAt: String(r.published_at || ''),
          notesUrl: String(r.html_url || `https://github.com/${spec.repo}/releases/tag/${encodeURIComponent(r.tag_name)}`),
          hasAsset: !!asset,
          assetName: asset ? asset.name : '',
          assetUrl: asset ? asset.browser_download_url : '',
          assetDigest: asset ? extractDigestFromAsset(asset) : ''
        };
      });
    state.releases[coreId] = { checkedAt: Date.now(), items };
    return items;
  }
  async function checkAll() {
    const out = {};
    const errs = [];
    for (const id of Object.keys(CORES)) {
      try {
        out[id] = { ok: true, count: (await checkCore(id)).length };
      } catch (err) {
        out[id] = { ok: false, error: err.message };
        errs.push(`${id}: ${err.message}`);
      }
    }
    state.lastCheckAt = Date.now();
    state.lastCheckError = errs.join(' | ');
    save();
    return out;
  }
  function installedVersionOf(coreId, cfg, hooks) {
    const spec = CORES[coreId];
    if (!spec) return '';
    const bin = cfg && cfg.paths && cfg.paths[spec.binKey];
    const gv = hooks && typeof hooks.getVersions === 'function' ? hooks.getVersions() : {};
    const map = { 'sing-box': gv.singbox, 'xray': gv.xray, 'cloudflared': gv.cloudflared };
    const fromHook = normVer(map[coreId] || '');
    if (fromHook && fromHook !== '?') return fromHook;
    return bin ? bkReadBinaryVersion(bin, spec.versionArgs) : '';
  }
  function status(cfg, hooks) {
    const useCfg = cfg || cfgRef || BK_CONFIG;
    const useHooks = hooks || hooksRef || {};
    const cores = Object.keys(CORES).map((id) => {
      const spec = CORES[id];
      const bin = useCfg.paths && useCfg.paths[spec.binKey];
      const installed = installedVersionOf(id, useCfg, useHooks);
      const cached = (state.releases && state.releases[id]) || { checkedAt: 0, items: [] };
      const stableList = (cached.items || []).filter((r) => !r.prerelease);
      const latestStable = stableList[0] || null;
      const updateAvailable = !!(latestStable && installed && compareSemver(latestStable.version, installed) > 0);
      return {
        id,
        label: spec.label,
        desc: spec.desc,
        repo: spec.repo,
        installed: installed || '',
        exists: !!(bin && fs.existsSync(bin)),
        latestStable: latestStable ? latestStable.version : '',
        latestNotesUrl: latestStable ? latestStable.notesUrl : `https://github.com/${spec.repo}/releases`,
        updateAvailable,
        checkedAt: cached.checkedAt || 0,
        releases: (cached.items || []).slice(0, 12),
        autoUpdate: state.autoUpdate[id] || { enabled: false, windowStart: '03:00', windowEnd: '05:00' }
      };
    });
    return {
      cores,
      lastCheckAt: state.lastCheckAt,
      lastCheckError: state.lastCheckError,
      progress: Object.assign({}, progress),
      busy,
      history: state.history.slice(0, 20),
      pendingCount: cores.filter((c) => c.updateAvailable).length
    };
  }
  function updateAutoSettings(coreId, patch) {
    if (!isValidCore(coreId)) return { ok: false, error: 'نام هسته نامعتبر است.' };
    const ws = String((patch && patch.windowStart) || '03:00').trim();
    const we = String((patch && patch.windowEnd) || '05:00').trim();
    if (!TIME_RE.test(ws) || !TIME_RE.test(we)) return { ok: false, error: 'فرمت بازه زمانی باید HH:MM باشد.' };
    state.autoUpdate[coreId] = { enabled: !!(patch && patch.enabled), windowStart: ws, windowEnd: we };
    save();
    return { ok: true, autoUpdate: state.autoUpdate[coreId] };
  }
  async function extractBinary(coreId, archivePath, binBuf) {
    if (coreId === 'cloudflared') return binBuf;
    const arch = getArch();
    if (coreId === 'xray' || (coreId === 'sing-box' && arch.isWin)) {
      const exeName = coreId === 'xray' ? (arch.isWin ? 'xray.exe' : 'xray') : 'sing-box.exe';
      const entry = extractFromZip(archivePath, [exeName]);
      if (!entry || !entry.data) throw new Error(`فایل ${exeName} در آرشیو پیدا نشد.`);
      return entry.data;
    }
    const extDir = path.join(path.dirname(archivePath), `core_ext_${Date.now()}`);
    fs.mkdirSync(extDir, { recursive: true });
    try {
      const tr = spawnSync('tar', ['-xzf', archivePath, '-C', extDir], { encoding: 'utf8' });
      if (tr.status !== 0) throw new Error('استخراج آرشیو tar.gz ناموفق بود.');
      for (const f of fs.readdirSync(extDir)) {
        const sub = path.join(extDir, f);
        if (fs.statSync(sub).isDirectory() && fs.existsSync(path.join(sub, 'sing-box'))) {
          return fs.readFileSync(path.join(sub, 'sing-box'));
        }
      }
      if (fs.existsSync(path.join(extDir, 'sing-box'))) return fs.readFileSync(path.join(extDir, 'sing-box'));
      throw new Error('فایل اجرایی sing-box در آرشیو پیدا نشد.');
    } finally {
      try { fs.rmSync(extDir, { recursive: true, force: true }); } catch (_) {}
    }
  }
  async function install(coreId, requestedVer, opts = {}) {
    if (busy) throw new Error('یک به‌روزرسانی دیگر در حال اجراست.');
    if (!isValidCore(coreId)) throw new Error('نام هسته نامعتبر است.');
    const targetVer = normVer(requestedVer);
    if (!isValidVersion(targetVer)) throw new Error('شماره نسخه نامعتبر است.');
    const spec = CORES[coreId];
    const binPath = cfgRef && cfgRef.paths && cfgRef.paths[spec.binKey];
    if (!binPath) throw new Error('مسیر باینری پیکربندی نشده است.');

    busy = true;
    const prevVer = installedVersionOf(coreId, cfgRef, hooksRef);
    const tmpArchive = binPath + `.dl-${Date.now()}`;
    const tmpBin = binPath + `.new-${Date.now()}`;
    const bakBin = binPath + '.bak';
    let swapped = false;

    const setStep = (step, message, error = '') => {
      progress = { active: step !== 'done' && step !== 'failed', core: coreId, version: targetVer, step, message, startedAt: progress.startedAt || Date.now(), error };
    };
    progress = { active: true, core: coreId, version: targetVer, step: 'fetch', message: 'در حال دریافت اطلاعات نسخه رسمی…', startedAt: Date.now(), error: '' };

    try {
      const release = await fetchJson(`https://api.github.com/repos/${spec.repo}/releases/tags/v${targetVer}`);
      if (!release || !release.assets) throw new Error('اطلاعات انتشار نسخه پیدا نشد.');
      const asset = matchAssetForCore(coreId, release.assets, targetVer);
      if (!asset || !asset.browser_download_url) throw new Error('فایل سازگار با سیستم‌عامل و معماری سرور یافت نشد.');

      setStep('checksum', 'در حال دریافت امضای SHA-256 رسمی…');
      const expectedSha = await resolveChecksum(coreId, release, asset);
      if (!expectedSha) throw new Error('Checksum رسمی برای این نسخه در دسترس نیست؛ نصب لغو شد.');

      setStep('download', `در حال دانلود ${asset.name}…`);
      const dl = await fetchBuffer(asset.browser_download_url, { responseType: 'arraybuffer', timeout: 120000 });
      const rawBuf = Buffer.isBuffer(dl.data) ? dl.data : Buffer.from(dl.data);
      const actualSha = crypto.createHash('sha256').update(rawBuf).digest('hex').toLowerCase();
      if (actualSha !== expectedSha) throw new Error('عدم تطابق SHA-256 فایل دانلودشده (فایل خراب یا نامعتبر است).');

      fs.mkdirSync(path.dirname(binPath), { recursive: true });
      fs.writeFileSync(tmpArchive, rawBuf);

      setStep('extract', 'در حال استخراج و بررسی اجرایی فایل جدید…');
      const binData = await extractBinary(coreId, tmpArchive, rawBuf);
      fs.writeFileSync(tmpBin, binData);
      if (os.platform() !== 'win32') fs.chmodSync(tmpBin, 0o755);

      const execBin = runner || ((cmd, args, opts) => spawnSync(cmd, args, opts));
      const verCheck = execBin(tmpBin, spec.versionArgs, { encoding: 'utf8', timeout: 15000 });
      if (verCheck.status !== 0) throw new Error('فایل جدید اجرا نشد (خطا در تست نسخه).');

      if (spec.testArgs && hooksRef && typeof hooksRef.getCoreConfigPath === 'function') {
        const cfgPath = hooksRef.getCoreConfigPath(coreId);
        if (cfgPath && fs.existsSync(cfgPath)) {
          setStep('test', 'در حال اعتبارسنجی کانفیگ فعلی با هسته جدید…');
          const cfgTest = execBin(tmpBin, spec.testArgs(cfgPath), { encoding: 'utf8', timeout: 20000 });
          if (cfgTest.status !== 0) {
            const detail = String((cfgTest.stderr || cfgTest.stdout || '').trim()).slice(0, 180);
            throw new Error('کانفیگ فعلی با این نسخه سازگار نیست: ' + (detail || 'خطای اعتبارسنجی'));
          }
        }
      }

      setStep('swap', 'در حال بکاپ گرفتن از نسخه قبلی و جایگزینی…');
      if (fs.existsSync(binPath)) fs.copyFileSync(binPath, bakBin);
      fs.renameSync(tmpBin, binPath);
      swapped = true;

      setStep('restart', `در حال راه‌اندازی مجدد ${spec.label}…`);
      if (hooksRef && typeof hooksRef.restartSingleCore === 'function') {
        const rr = await hooksRef.restartSingleCore(coreId);
        if (!rr || !rr.ok) throw new Error((rr && rr.error) || 'هسته جدید پس از راه‌اندازی پاسخ نداد.');
      }

      setStep('done', `${spec.label} با موفقیت به نسخه ${targetVer} به‌روزرسانی شد.`);
      pushHistory({ core: coreId, fromVersion: prevVer, toVersion: targetVer, ok: true, rolledBack: false, trigger: opts.trigger || 'manual', message: progress.message });
      return { ok: true, core: coreId, fromVersion: prevVer, toVersion: targetVer };
    } catch (err) {
      let rolledBack = false;
      if (swapped && fs.existsSync(bakBin)) {
        try {
          fs.copyFileSync(bakBin, binPath);
          if (os.platform() !== 'win32') fs.chmodSync(binPath, 0o755);
          if (hooksRef && typeof hooksRef.restartSingleCore === 'function') await hooksRef.restartSingleCore(coreId);
          rolledBack = true;
        } catch (rbErr) {
          Logger.error(`Rollback failed for ${coreId}: ${rbErr.message}`);
        }
      }
      const msg = (err && err.message ? err.message : 'خطای ناشناخته') + (rolledBack ? ' (نسخه قبلی به‌صورت خودکار بازگردانده شد.)' : '');
      setStep('failed', msg, msg);
      pushHistory({ core: coreId, fromVersion: prevVer, toVersion: targetVer, ok: false, rolledBack, trigger: opts.trigger || 'manual', message: msg });
      return { ok: false, core: coreId, fromVersion: prevVer, toVersion: targetVer, rolledBack, error: msg };
    } finally {
      try { if (fs.existsSync(tmpArchive)) fs.unlinkSync(tmpArchive); } catch (_) {}
      try { if (fs.existsSync(tmpBin)) fs.unlinkSync(tmpBin); } catch (_) {}
      busy = false;
    }
  }
  async function runAutoCheckTick() {
    if (busy) return;
    const now = new Date();
    for (const id of Object.keys(CORES)) {
      const pref = state.autoUpdate[id];
      if (!pref || !pref.enabled) continue;
      if (!isInWindow(now, pref.windowStart, pref.windowEnd)) continue;
      const st = status(cfgRef, hooksRef).cores.find((c) => c.id === id);
      if (st && st.updateAvailable && st.latestStable) {
        Logger.info(`Auto-updating ${id} ${st.installed} -> ${st.latestStable} (stable only)`);
        await install(id, st.latestStable, { trigger: 'auto' });
        break;
      }
    }
  }
  return {
    CORES,
    init(dataDir, cfg, hooks, opts = {}) {
      storeFile = path.join(dataDir, 'core-updates.json');
      cfgRef = cfg;
      hooksRef = hooks || {};
      fetcher = opts.fetcher || null;
      runner = opts.runner || null;
      busy = false;
      progress = { active: false, core: '', version: '', step: 'idle', message: '', startedAt: 0, error: '' };
      load();
    },
    startScheduler() {
      if (dailyTimer) clearInterval(dailyTimer);
      if (schedulerTimer) clearInterval(schedulerTimer);
      // Delay initial check so startup is instant and never blocked by GitHub.
      const boot = setTimeout(() => {
        if (!state.lastCheckAt || (Date.now() - state.lastCheckAt) > CHECK_INTERVAL_MS) {
          checkAll().catch(() => {});
        }
      }, 90000);
      if (boot.unref) boot.unref();
      dailyTimer = setInterval(() => { checkAll().catch(() => {}); }, CHECK_INTERVAL_MS);
      if (dailyTimer.unref) dailyTimer.unref();
      schedulerTimer = setInterval(() => { runAutoCheckTick().catch(() => {}); }, 15 * 60 * 1000);
      if (schedulerTimer.unref) schedulerTimer.unref();
    },
    stopScheduler() {
      if (dailyTimer) { clearInterval(dailyTimer); dailyTimer = null; }
      if (schedulerTimer) { clearInterval(schedulerTimer); schedulerTimer = null; }
    },
    isValidCore,
    isValidVersion,
    isBusy: () => busy,
    compareSemver,
    assertOfficialHttps,
    checkAll,
    install,
    updateAutoSettings,
    status
  };
})();

// --- Module: lib/panel/http-panel.js ---
function createHttpPanel(config, stateManager, engineStatusGetter, resolvedHostGetter, onUsersChanged, hooks) {
  const panelHooks = hooks || {};
  const app = express();
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'same-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });
  const panelPath = config.panelPath.replace(/^\//, '') || 'az';
  // Backward compatibility alias for /knight
  if (panelPath !== 'knight') {
    app.get(['/knight', '/knight/login', '/knight/sub', '/knight/base64', '/knight/clash', '/knight/wg.conf'], (req, res) => {
      res.redirect(302, req.originalUrl.replace(/^\/knight/, '/' + panelPath));
    });
  }

  // ===== XHTTP -> Xray-core streaming reverse proxy (registered before any auth / static route) =====
  const BK_HOP = new Set(['connection', 'keep-alive', 'proxy-connection', 'upgrade', 'te', 'trailer', 'proxy-authorization']);
  let bkXhttpLogged = 0;
  app.use((req, res, next) => {
    let p = String(req.url || '').split('?')[0];
    try { p = decodeURIComponent(p); } catch (_) {}
    const BK_XHTTP_PATH = XrayEngine.xhttpPath();
    if (!(p === BK_XHTTP_PATH || p.startsWith(BK_XHTTP_PATH + '/'))) return next();
    const port = config.xhttpPort;
    if (!port || config.enable.vlessXhttp === false) { res.statusCode = 404; return res.end(); }
    const bkXhUid = bkUidFromUrl(req.url);
    // Reject revoked users immediately even during the 400ms engine reload window.
    if (bkXhUid) {
      const uRec = BkUsers.byUid(bkXhUid);
      if (uRec && !BkUsers.isActive(uRec)) { res.statusCode = 403; return res.end(); }
    }
    if (bkXhttpLogged < 10) { bkXhttpLogged++; Logger.info(`XHTTP ${req.method} ${p.slice(BK_XHTTP_PATH.length) || '/'} -> xray :${port}`); }
    for (const sock of [req.socket]) { try { sock.setTimeout(0); sock.setNoDelay(true); sock.setKeepAlive(true, 10000); } catch (_) {} }
    const headers = {};
    for (let i = 0; i < req.rawHeaders.length; i += 2) {
      const k = req.rawHeaders[i];
      if (BK_HOP.has(k.toLowerCase())) continue;
      headers[k] = headers[k] === undefined ? req.rawHeaders[i + 1] : [].concat(headers[k], req.rawHeaders[i + 1]);
    }
    const up = http.request({ host: '127.0.0.1', port, method: req.method, path: req.url, headers, agent: false });
    up.on('socket', (sk) => { try { sk.setTimeout(0); sk.setNoDelay(true); } catch (_) {} });
    up.on('response', (pr) => {
      const out = {};
      for (let i = 0; i < pr.rawHeaders.length; i += 2) {
        const k = pr.rawHeaders[i];
        if (BK_HOP.has(k.toLowerCase())) continue;
        out[k] = out[k] === undefined ? pr.rawHeaders[i + 1] : [].concat(out[k], pr.rawHeaders[i + 1]);
      }
      res.removeHeader('X-Powered-By');
      res.writeHead(pr.statusCode, pr.statusMessage, out);
      if (typeof res.flushHeaders === 'function') res.flushHeaders();
      const isXrayStats = () => !!(typeof panelHooks.isXrayStatsActive === 'function' && panelHooks.isXrayStatsActive());
      pr.on('data', (b) => {
        BkTraffic.add('VLESS-XHTTP', 0, b.length);
        if (bkXhUid && !isXrayStats()) BkUsers.addUsage(bkXhUid, 0, b.length);
      });
      pr.pipe(res);
      pr.on('error', () => { try { res.destroy(); } catch (_) {} });
    });
    up.on('error', () => {
      if (!res.headersSent) { res.statusCode = 502; res.end(); } else { try { res.destroy(); } catch (_) {} }
    });
    BkUsers.track(bkXhUid, res);
    const bkXhDone = BkTraffic.open('VLESS-XHTTP');
    res.once('close', bkXhDone);
    req.on('data', (b) => {
      BkTraffic.add('VLESS-XHTTP', b.length, 0);
      if (bkXhUid && !(typeof panelHooks.isXrayStatsActive === 'function' && panelHooks.isXrayStatsActive())) BkUsers.addUsage(bkXhUid, b.length, 0);
    });
    req.pipe(up);
    req.on('error', () => { try { up.destroy(); } catch (_) {} });
    res.on('close', () => { if (!res.writableFinished) { try { up.destroy(); } catch (_) {} } });
  });

  // ===== AZ: password login (cached auth.json with mtime check) =====
  const bkAuthFile = path.join(stateManager.paths.dataDir, 'auth.json');
  let bkAuthCache = { mtime: -1, val: {} };
  const bkLoadAuth = () => {
    try {
      const st = fs.statSync(bkAuthFile);
      if (st.mtimeMs === bkAuthCache.mtime) return bkAuthCache.val;
      const val = JSON.parse(fs.readFileSync(bkAuthFile, 'utf8')) || {};
      bkAuthCache = { mtime: st.mtimeMs, val };
      return val;
    } catch (_) { return bkAuthCache.val || {}; }
  };
  const bkSaveAuth = (a) => {
    try {
      fs.mkdirSync(path.dirname(bkAuthFile), { recursive: true });
      const tmp = bkAuthFile + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify(a, null, 2), { encoding: 'utf8', mode: 0o600 });
      fs.renameSync(tmp, bkAuthFile);
      try { bkAuthCache = { mtime: fs.statSync(bkAuthFile).mtimeMs, val: a }; } catch (_) { bkAuthCache = { mtime: Date.now(), val: a }; }
    } catch (err) { Logger.warn('Could not save auth.json: ' + err.message); }
  };
  (function bkInitAuth() {
    const a = bkLoadAuth();
    if (process.env.RESET_PANEL_PASSWORD === 'true') {
      delete a.hash; delete a.salt; a.secret = '';
      Logger.warn('Panel password was reset. Open the panel to create a new one, then delete RESET_PANEL_PASSWORD.');
    }
    if (!a.secret) a.secret = crypto.randomBytes(32).toString('hex');
    const envTok = String(process.env.SUB_TOKEN || '').trim();
    if (envTok) a.subToken = envTok;
    if (!a.subToken) a.subToken = crypto.randomBytes(18).toString('base64url');
    const envPw = String(process.env.PANEL_PASSWORD || '');
    if (envPw && process.env.RESET_PANEL_PASSWORD !== 'true') {
      const same = a.hash && a.salt && crypto.scryptSync(envPw, String(a.salt), 64).toString('hex') === a.hash;
      if (!same) {
        if (envPw.length < 8) Logger.warn('PANEL_PASSWORD is shorter than 8 characters - ignored.');
        else { a.salt = crypto.randomBytes(16).toString('hex'); a.hash = crypto.scryptSync(envPw, a.salt, 64).toString('hex'); Logger.info('Panel password set from PANEL_PASSWORD secret.'); }
      }
    }
    bkSaveAuth(a);
  })();
  const bkHash = (pw, salt) => crypto.scryptSync(String(pw), String(salt), 64).toString('hex');
  const bkSafeEq = (a, b) => { const x = Buffer.from(String(a)); const y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
  const bkSign = (secret, v) => crypto.createHmac('sha256', secret).update(String(v)).digest('hex');
  const bkCookies = (req) => {
    const out = {};
    String(req.headers.cookie || '').split(';').forEach((p) => {
      const i = p.indexOf('=');
      if (i > 0) { try { out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim()); } catch (_) {} }
    });
    return out;
  };
  const bkIsHttps = (req) => req.secure || String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https';
  const BK_SESSION_DAYS = 30;
  const bkSetSession = (req, res, a) => {
    const exp = String(Date.now() + BK_SESSION_DAYS * 86400000);
    const val = exp + '.' + bkSign(a.secret, exp);
    res.setHeader('Set-Cookie', 'bk_session=' + val + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' + (BK_SESSION_DAYS * 86400) + (bkIsHttps(req) ? '; Secure' : ''));
  };
  const bkHasSession = (req) => {
    const a = bkLoadAuth();
    if (!a.hash || !a.secret) return false;
    const parts = String(bkCookies(req).bk_session || '').split('.');
    if (parts.length !== 2 || !parts[0] || !parts[1] || Number(parts[0]) < Date.now()) return false;
    return bkSafeEq(parts[1], bkSign(a.secret, parts[0]));
  };
  const bkFails = new Map();
  const bkIp = (req) => {
    const trustProxy = bkOnEdgeHost() || /^(1|true|yes)$/i.test(String(process.env.TRUST_PROXY || ''));
    if (trustProxy && req.headers['x-forwarded-for']) return String(req.headers['x-forwarded-for']).split(',')[0].trim();
    return String((req.socket && req.socket.remoteAddress) || '').trim();
  };
  const bkBlocked = (ip) => { const r = bkFails.get(ip); return !!r && r.count >= 8 && Date.now() - r.first < 15 * 60000; };
  const bkFail = (ip) => {
    if (bkFails.size > 500) {
      const cutoff = Date.now() - 15 * 60000;
      for (const [k, v] of bkFails.entries()) if (v.first < cutoff) bkFails.delete(k);
    }
    const r = bkFails.get(ip);
    if (!r || Date.now() - r.first > 15 * 60000) bkFails.set(ip, { count: 1, first: Date.now() });
    else r.count++;
  };
  const bkEsc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const bkPage = (mode, msg) => {
    const setup = mode === 'setup';
    const needKey = setup && !!process.env.SETUP_KEY;
    const A = '/az-assets';
    const svg = (d) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
    const ico = {
      lock: svg('<rect x="4.5" y="10.5" width="15" height="10" rx="3.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>'),
      key: svg('<circle cx="8" cy="15" r="3.5"/><path d="M10.5 12.5 19 4M16 7l2 2M14 9l1.5 1.5"/>'),
      shield: svg('<path d="M12 3.2 5 6v5.2c0 4.3 2.9 8.2 7 9.6 4.1-1.4 7-5.3 7-9.6V6l-7-2.8z"/><path d="m9 12 2.2 2.2L15.5 10"/>'),
      eye: svg('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'),
      eyeOff: svg('<path d="M3 3l18 18"/><path d="M10.6 5.6A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16.7 16.7 0 0 1-3.1 3.8M6.3 6.9C3.9 8.6 2.5 12 2.5 12S6 18.5 12 18.5c1.6 0 3-.4 4.2-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'),
      info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 8v4.5M12 16h.01"/>'),
      tg: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z"/></svg>',
      arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
      spark: svg('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.5 2.5M15.2 15.2l2.5 2.5M6.3 17.7l2.5-2.5M15.2 8.8l2.5-2.5"/>')
    };
    const field = (name, fa, en, attrs, icon, i) =>
      '<div class="f" style="--i:' + i + '"><label for="bk-' + name + '"><span class="en">' + en + '</span><span class="fa">' + fa + '</span></label>' +
      '<div class="inp"><span class="ic">' + icon + '</span>' +
      '<input id="bk-' + name + '" name="' + name + '" type="password" ' + attrs + ' dir="ltr" spellcheck="false">' +
      '<button type="button" class="eye" data-for="bk-' + name + '" aria-label="Show / hide password" aria-pressed="false"><span class="e1">' + ico.eye + '</span><span class="e2">' + ico.eyeOff + '</span></button>' +
      '</div></div>';
    const splitMsg = (m) => String(m).split(' / ').map((t, i) => '<span class="' + (i === 0 && /[\u0600-\u06FF]/.test(t) ? 'fa' : 'en') + '">' + bkEsc(t) + '</span>').join('');
    let idx = 0;
    const css =
      // BK_UI_V5_CRAFT_APPLIED: the sign-in page speaks the same language as the panel -
      // neutral ground, hairlines, a small radius scale, and no decorative gradient/blobs.
      '*{box-sizing:border-box;margin:0;padding:0}[hidden]{display:none!important}' +
      ':root{--bg:#0a0b0d;--bg-2:#0d0e11;--surface:#101114;--surface-2:#16181c;--surface-3:#1d2025;' +
      '--line:rgba(255,255,255,.07);--line-2:rgba(255,255,255,.12);--line-3:rgba(255,255,255,.18);' +
      '--ink:#e8eaed;--ink-2:#9ba3ad;--ink-3:#6b7280;--ink-4:#4b5159;' +
      '--accent:#5b8dd6;--accent-soft:#8fb3e4;--accent-ink:#08111c;--accent-bg:rgba(91,141,214,.12);--accent-line:rgba(91,141,214,.32);' +
      '--ok:#4ea87a;--bad:#cf6a63;--warn:#c99a4e;' +
      '--r-xs:6px;--r-sm:8px;--r-md:10px;--r-lg:12px;' +
      '--fa:"Vazirmatn","IRANSansX","IRANSans","Sahel",Tahoma,"Segoe UI",system-ui,sans-serif;' +
      '--mono:ui-monospace,"SFMono-Regular",Menlo,Consolas,monospace;--ease:cubic-bezier(.4,0,.2,1)}' +
      'html,body{height:100%}' +
      'body{background:var(--bg);color:var(--ink);font-family:var(--fa);font-size:13px;line-height:1.8;' +
      'color-scheme:dark;-webkit-font-smoothing:antialiased;display:flex;align-items:center;justify-content:center;' +
      'padding:24px 16px;background-image:linear-gradient(180deg,var(--bg-2) 0%,var(--bg) 320px);background-repeat:no-repeat}' +
      /* the old floating blobs and veil are gone */
      '.bg,.veil,.blob{display:none!important}' +
      '.wrap{width:100%;max-width:392px;display:flex;flex-direction:column;gap:18px;animation:fadeIn .28s var(--ease)}' +
      '@keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}' +
      /* ---- brand ---- */
      '.brand{display:flex;align-items:center;gap:10px;text-decoration:none;color:var(--ink)}' +
      '.brand b{font-size:14px;font-weight:600;letter-spacing:-.01em}' +
      '.brand b span{color:var(--accent)}' +
      '.brand small{font-size:11.5px;color:var(--ink-4);margin-inline-start:8px}' +
      /* ---- card ---- */
      '.card{background:var(--surface);border:1px solid var(--line);border-radius:var(--r-lg);padding:24px 22px}' +
      '.head{margin-bottom:20px}' +
      '.pill{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:500;' +
      'color:var(--ink-2);padding:4px 10px;border-radius:var(--r-sm);background:var(--surface-2);border:1px solid var(--line);margin-bottom:14px}' +
      '.pill svg{width:14px;height:14px}' +
      'h1{font-size:20px;font-weight:600;letter-spacing:-.02em;line-height:1.35;color:var(--ink)}' +
      'h1 span{color:var(--accent)}' +
      '.tfa{font-size:11.5px;color:var(--ink-4);margin-top:2px;letter-spacing:.02em}' +
      '.sub{margin-top:12px;display:flex;flex-direction:column;gap:1px;font-size:12.5px;color:var(--ink-3);line-height:1.9}' +
      '.sub .en{font-size:11.5px;color:var(--ink-4);direction:ltr;text-align:start}' +
      /* ---- alert ---- */
      '.alert{display:flex;gap:9px;align-items:flex-start;padding:10px 12px;border-radius:var(--r-md);' +
      'background:rgba(207,106,99,.07);border:1px solid rgba(207,106,99,.24);color:#e8b3ae;font-size:12.5px;margin-bottom:16px}' +
      '.alert svg{width:15px;height:15px;flex:0 0 auto;margin-top:3px}' +
      '.alert div{display:flex;flex-direction:column;gap:1px}' +
      /* ---- fields ---- */
      '.f{margin-bottom:14px}' +
      '.f label{display:flex;align-items:baseline;gap:7px;margin-bottom:6px}' +
      '.f label .fa{font-size:12px;font-weight:500;color:var(--ink-2)}' +
      '.f label .en{font-size:10.5px;color:var(--ink-4);font-family:var(--mono);letter-spacing:.04em}' +
      '.inp{position:relative;display:flex;align-items:center;background:var(--bg);border:1px solid var(--line-2);' +
      'border-radius:var(--r-sm);transition:border-color .12s var(--ease)}' +
      '.inp:focus-within{border-color:var(--accent)}' +
      '.inp .ic{position:absolute;inset-inline-start:11px;display:grid;place-items:center;color:var(--ink-4);pointer-events:none}' +
      '.inp .ic svg{width:15px;height:15px}' +
      '.inp input{flex:1;min-width:0;height:42px;border:none;background:none;outline:none;color:var(--ink);' +
      'font-family:var(--mono);font-size:13px;padding:0 44px}' +
      '.inp input::placeholder{color:var(--ink-4);font-family:var(--fa);letter-spacing:0;text-align:right}' +
      '.eye{position:absolute;inset-inline-end:6px;width:30px;height:30px;display:grid;place-items:center;' +
      'border:none;background:none;color:var(--ink-4);cursor:pointer;border-radius:var(--r-xs);transition:color .12s var(--ease)}' +
      '.eye:hover{color:var(--ink-2)}' +
      '.eye svg{width:15px;height:15px}' +
      '.eye .e2{display:none}' +
      '.eye.on .e1{display:none}' +
      '.eye.on .e2{display:grid}' +
      '.hint{font-size:11px;color:var(--ink-4);margin:-6px 0 14px;line-height:1.8;display:flex;flex-direction:column}' +
      /* ---- button ---- */
      '.btn{display:flex;align-items:center;justify-content:center;gap:7px;width:100%;height:42px;margin-top:4px;' +
      'border:none;border-radius:var(--r-sm);background:var(--accent);color:var(--accent-ink);' +
      'font-family:var(--fa);font-size:13px;font-weight:600;cursor:pointer;transition:filter .12s var(--ease)}' +
      '.btn:hover{filter:brightness(1.1)}' +
      '.btn:active{filter:brightness(.96)}' +
      '.btn:focus-visible{outline:2px solid var(--accent-soft);outline-offset:2px}' +
      '.btn[disabled]{opacity:.6;cursor:wait}' +
      '.btn svg{width:16px;height:16px}' +
      '.btn .fa{font-family:var(--fa)}' +
      /* ---- footer ---- */
      '.safe{display:flex;align-items:center;justify-content:center;gap:6px;margin-top:14px;font-size:11.5px;color:var(--ink-4)}' +
      '.safe svg{width:14px;height:14px;color:var(--ok)}' +
      '.foot{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}' +
      '.foot a{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:var(--r-sm);' +
      'background:var(--surface);border:1px solid var(--line);color:var(--ink-3);text-decoration:none;font-size:11.5px;' +
      'transition:background .12s var(--ease),color .12s var(--ease),border-color .12s var(--ease)}' +
      '.foot a:hover{background:var(--surface-2);border-color:var(--line-2);color:var(--ink)}' +
      '.foot svg{width:14px;height:14px}' +
      '.foot .sp{font-size:10px;font-weight:500;letter-spacing:.04em;padding:1px 6px;border-radius:4px;' +
      'background:var(--accent-bg);color:var(--accent-soft);font-family:var(--mono)}' +
      '@media (max-width:420px){.card{padding:20px 16px}h1{font-size:18px}.inp input{height:40px}.btn{height:40px}}' +
      '@media (prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important;transition:none!important}}';
    const js =
      'document.querySelectorAll(".eye").forEach(function(b){b.addEventListener("click",function(){var i=document.getElementById(b.getAttribute("data-for"));if(!i)return;var s=i.type==="password";' +
      'var p=i.selectionStart,q=i.selectionEnd;i.type=s?"text":"password";b.classList.toggle("on",s);b.setAttribute("aria-pressed",s?"true":"false");i.focus();try{i.setSelectionRange(p,q);}catch(e){}});});' +
      'var f=document.getElementById("bk-form");if(f)f.addEventListener("submit",function(){var b=f.querySelector(".btn");if(b)setTimeout(function(){b.disabled=true;},0);});';
    const bset = BkSettings.getBranding();
    const brandName = bkEsc(bset.brandName || 'AZ');
    const chUrl = bkCleanUrl(bset.channelUrl || 'https://t.me/ArmanAZPC');
    const chLbl = bkEsc(bset.channelLabel || 'کانال تلگرام');
    const tagline = bkEsc(bset.panelTagline || 'مدیریت آرام و ساده سرور');
    const calmCss =
      '@font-face{font-family:"Vazirmatn";font-style:normal;font-weight:400 500;font-display:swap;src:url("/az-assets/fonts/vazirmatn-arabic-400-normal.woff2") format("woff2");unicode-range:U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0898-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC,U+1EE00-1EEFF}' +
      '@font-face{font-family:"Vazirmatn";font-style:normal;font-weight:600 800;font-display:swap;src:url("/az-assets/fonts/vazirmatn-arabic-700-normal.woff2") format("woff2");unicode-range:U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0898-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC,U+1EE00-1EEFF}' +
      '@font-face{font-family:"Vazirmatn";font-style:normal;font-weight:400 500;font-display:swap;src:url("/az-assets/fonts/vazirmatn-latin-400-normal.woff2") format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}' +
      '@font-face{font-family:"Vazirmatn";font-style:normal;font-weight:600 800;font-display:swap;src:url("/az-assets/fonts/vazirmatn-latin-700-normal.woff2") format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}' +
      ':root{--bg:#F2F9FF;--surface:#FFFFFF;--raised:#E6F4FF;--grad:linear-gradient(135deg,#12E2C8 0%,#3DB2FF 100%);--grad-ink:#06222E;--accent:#0369A1;--ink:#0E2238;--ink-2:#47607D;--ink-3:#4D6684;--line:rgba(14,34,56,.10);--bad:#B02436;--bad-bg:#FFEBEF;--ok:#0E7A4D;--r-in:14px;--r-card:28px;--ease:cubic-bezier(.22,1,.36,1)}' +
      '@media (prefers-color-scheme:dark){:root{--bg:#0A1230;--surface:#121D45;--raised:#1A2859;--accent:#4CE8D6;--ink:#F2F7FF;--ink-2:#B4C3EA;--ink-3:#99ACDC;--line:rgba(242,247,255,.10);--bad:#FF8E99;--bad-bg:rgba(255,92,108,.17);--ok:#5AE8A9}}' +
      '*{box-sizing:border-box;margin:0;padding:0}' +
      'body{min-height:100vh;display:grid;place-items:center;padding:24px 16px;font-family:"Vazirmatn",Tahoma,system-ui,sans-serif;font-size:15px;line-height:1.65;color:var(--ink);background:radial-gradient(680px 380px at 80% -10%,rgba(18,226,200,.18),transparent 65%),radial-gradient(620px 360px at 15% 110%,rgba(139,124,255,.14),transparent 65%),var(--bg);-webkit-font-smoothing:antialiased}' +
      '.wrap{width:100%;max-width:420px;display:flex;flex-direction:column;gap:18px}' +
      '.brand{display:flex;align-items:center;justify-content:center;gap:12px;text-decoration:none;color:var(--ink)}' +
      '.brand-mark{width:48px;height:48px;border-radius:16px;display:grid;place-items:center;background:var(--grad);color:var(--grad-ink);font-weight:800;font-size:17px;overflow:hidden;box-shadow:0 12px 28px -12px rgba(61,178,255,.5)}' +
      '.brand-mark img{width:100%;height:100%;object-fit:cover}' +
      '.brand b{display:block;font-size:19px;font-weight:800;line-height:1.3}.brand small{display:block;font-size:13px;color:var(--ink-2)}' +
      '.card{background:var(--surface);border:0;border-radius:var(--r-card);padding:28px 24px;box-shadow:0 24px 64px -26px rgba(14,34,56,.22)}' +
      '.pill{display:inline-flex;align-items:center;gap:7px;padding:6px 14px;border-radius:999px;background:var(--raised);color:var(--ink-2);font-size:13px;font-weight:700;margin-bottom:14px}' +
      '.pill svg{width:16px;height:16px;color:var(--accent)}' +
      'h1{font-size:24px;font-weight:800;line-height:1.35;margin-bottom:6px;color:var(--ink)}' +
      '.sub{font-size:14.5px;color:var(--ink-2);margin-bottom:20px}' +
      '.sub .en,.alert .en{display:none}' +
      '.alert{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-radius:16px;background:var(--bad-bg);color:var(--bad);font-size:14px;margin-bottom:16px}' +
      '.alert svg{width:18px;height:18px;flex:0 0 18px;margin-top:3px}' +
      '.f{margin-bottom:14px}.f label{display:flex;justify-content:space-between;align-items:center;font-size:14px;font-weight:700;color:var(--ink);margin-bottom:7px}.f label .en{display:none}' +
      '.inp{display:flex;align-items:center;gap:8px;padding-inline:12px;height:48px;border-radius:var(--r-in);background:var(--raised);border:1px solid var(--line);transition:border-color .2s var(--ease),box-shadow .2s var(--ease)}' +
      '.inp:focus-within{border-color:#3DB2FF;box-shadow:0 0 0 3px rgba(61,178,255,.26)}' +
      '.inp svg{width:18px;height:18px;color:var(--ink-3);flex:0 0 18px}' +
      '.inp input{flex:1;min-width:0;height:100%;border:0;background:transparent;color:var(--ink);font-family:inherit;font-size:15px;outline:none}' +
      '.eye{border:0;background:transparent;color:var(--ink-2);width:36px;height:36px;border-radius:999px;display:grid;place-items:center;cursor:pointer;transition:background .18s var(--ease)}' +
      '.eye:hover{background:color-mix(in srgb,var(--ink) 8%,transparent)}.eye svg{width:18px;height:18px}.eye .e2{display:none}.eye.on .e1{display:none}.eye.on .e2{display:grid}' +
      '.hint{font-size:13px;color:var(--ink-3);margin:-6px 0 14px}' +
      '.btn{width:100%;height:48px;margin-top:8px;border:0;border-radius:999px;background:var(--grad);color:var(--grad-ink);font-family:inherit;font-size:15.5px;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;box-shadow:0 12px 26px -12px rgba(18,226,200,.55);transition:transform .18s var(--ease),filter .18s var(--ease)}' +
      '.btn:hover{filter:brightness(1.04);transform:translateY(-1px)}.btn:active{transform:scale(.98)}.btn:disabled{opacity:.65;cursor:wait}.btn svg{width:18px;height:18px}' +
      '.safe{display:flex;align-items:center;justify-content:center;gap:7px;margin-top:16px;font-size:13px;color:var(--ink-3)}.safe svg{width:16px;height:16px;color:var(--ok)}' +
      '.foot{display:flex;justify-content:center}.foot a{display:inline-flex;align-items:center;gap:7px;padding:9px 18px;border-radius:999px;background:var(--surface);border:1px solid var(--line);color:var(--ink-2);text-decoration:none;font-size:14px;transition:border-color .18s var(--ease),color .18s var(--ease)}.foot a:hover{border-color:var(--accent);color:var(--ink)}.foot svg{width:16px;height:16px}' +
      '@media (prefers-reduced-motion:reduce){*,*:before,*:after{transition:none!important;animation:none!important}}';
    return '<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=5">' +
      '<meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#0F1A22">' +
      '<title>' + (setup ? 'ساخت رمز' : 'ورود') + ' | ' + brandName + '</title>' +
      '<link rel="icon" href="data:,">' +
      '<style>' + calmCss + '</style></head><body>' +
      '<main class="wrap">' +
      '<a class="brand" href="/' + panelPath + '/login">' +
      '<span class="brand-mark">' + (bset.logoUrl ? '<img src="' + bkEsc(bset.logoUrl) + '" alt="">' : bkEsc(bset.logoText || (bset.brandName || 'AZ').slice(0, 2))) + '</span>' +
      '<div><b>' + brandName + '</b><small>' + tagline + '</small></div></a>' +
      '<form id="bk-form" class="card" method="post" action="/' + panelPath + '/login" autocomplete="on">' +
      '<div class="pill">' + (setup ? ico.spark : ico.shield) + (setup ? 'راه‌اندازی اولیه' : 'خوش آمدید') + '</div>' +
      '<h1>' + (setup ? 'رمز پنل را بسازید' : 'ورود به پنل ' + brandName) + '</h1>' +
      '<p class="sub">' + (setup
        ? 'برای شروع، یک رمز امن با حداقل ۸ کاراکتر انتخاب کنید.'
        : 'برای مدیریت سرور و کاربران، رمز پنل را وارد کنید.') + '</p>' +
      (msg ? '<div class="alert" role="alert">' + ico.info + '<div>' + splitMsg(msg) + '</div></div>' : '') +
      (needKey ? field('setup_key', 'کلید راه‌اندازی', '', 'autocomplete="off" required placeholder="مقدار SETUP_KEY"', ico.key, idx++) +
        '<div class="hint">کلید راه‌اندازی تنظیم‌شده در متغیرهای محیطی سرور.</div>' : '') +
      field('password', setup ? 'رمز جدید' : 'رمز عبور', '',
        'minlength="' + (setup ? 8 : 1) + '" autocomplete="' + (setup ? 'new-password' : 'current-password') + '" required autofocus placeholder="' + (setup ? 'حداقل ۸ کاراکتر' : 'رمز پنل') + '"', ico.lock, idx++) +
      (setup ? field('confirm', 'تکرار رمز', '', 'minlength="8" autocomplete="new-password" required placeholder="تکرار رمز عبور"', ico.lock, idx++) : '') +
      '<button type="submit" class="btn"><span>' + (setup ? 'ساخت رمز و ورود' : 'ورود به پنل') + '</span>' + ico.arrow + '</button>' +
      '<div class="safe">' + ico.shield + '<span>' + (setup ? 'رمز به‌صورت هش امن در سرور ذخیره می‌شود' : 'نشست خصوصی و رمزنگاری‌شده تا ۳۰ روز') + '</span></div>' +
      '</form>' +
      (chUrl ? '<div class="foot"><a href="' + bkEsc(chUrl) + '" target="_blank" rel="noopener">' + ico.tg + chLbl + '</a></div>' : '') +
      '</main><script>' + js + '</script></body></html>';
  };
  const bkSendPage = (res, mode, msg, code) => {
    res.status(code || 200);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.send(bkPage(mode, msg));
  };
  app.get('/' + panelPath + '/login', (req, res) => {
    const a = bkLoadAuth();
    if (a.hash && bkHasSession(req)) return res.redirect(302, '/' + panelPath);
    bkSendPage(res, a.hash ? 'login' : 'setup', '');
  });
  app.post('/' + panelPath + '/login', express.urlencoded({ extended: false, limit: '10kb' }), (req, res) => {
    const a = bkLoadAuth();
    const ip = bkIp(req);
    const b = req.body || {};
    const mode = a.hash ? 'login' : 'setup';
    if (bkBlocked(ip)) return bkSendPage(res, mode, 'تلاش زیاد. ۱۵ دقیقه دیگه امتحان کن. / Too many attempts, try again in 15 minutes.', 429);
    if (!a.hash) {
      if (process.env.SETUP_KEY && !bkSafeEq(String(b.setup_key || ''), process.env.SETUP_KEY)) { bkFail(ip); return bkSendPage(res, 'setup', 'Setup Key اشتباهه. / Wrong setup key.', 401); }
      const pw = String(b.password || '');
      if (pw.length < 8) return bkSendPage(res, 'setup', 'رمز باید حداقل ۸ کاراکتر باشه. / Password must be at least 8 characters.', 400);
      if (pw !== String(b.confirm || '')) return bkSendPage(res, 'setup', 'تکرار رمز یکی نیست. / Passwords do not match.', 400);
      a.salt = crypto.randomBytes(16).toString('hex');
      a.hash = bkHash(pw, a.salt);
      a.secret = crypto.randomBytes(32).toString('hex');
      bkSaveAuth(a);
      Logger.success('Panel password created.');
      bkSetSession(req, res, a);
      return res.redirect(302, '/' + panelPath);
    }
    if (!bkSafeEq(bkHash(String(b.password || ''), a.salt), a.hash)) { bkFail(ip); return bkSendPage(res, 'login', 'رمز اشتباهه. / Wrong password.', 401); }
    bkFails.delete(ip);
    bkSetSession(req, res, a);
    return res.redirect(302, '/' + panelPath);
  });
  app.get('/' + panelPath + '/logout', (req, res) => {
    res.setHeader('Set-Cookie', 'bk_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
    res.redirect(302, '/' + panelPath + '/login');
  });

  // Auth: logged-in session cookie, or ?token=<subscription token> for VPN client subscriptions
  const authMiddleware = (req, res, next) => {
    if (bkHasSession(req)) return next();
    const a = bkLoadAuth();
    const q = typeof req.query.token === 'string' ? req.query.token : '';
    if (q && a.hash && a.subToken && bkSafeEq(q, a.subToken)) return next();
    if (req.method === 'GET' && (req.path === '/' || req.path === '/' + panelPath || req.path === '/' + panelPath + '/')) {
      return res.redirect(302, '/' + panelPath + '/login');
    }
    res.status(401).send('Unauthorized');
  };

  // Asset routes (with multiple alias paths for maximum client compatibility)
  app.get(['/az-assets/app.css', '/assets/app.css', `/${panelPath}/assets/app.css`, `/${panelPath}/app.css`, '/app.css'], (req, res) => {
    res.setHeader('Content-Type', 'text/css; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300'); // short: panel updates show up after a redeploy
    res.send(AssetManager.getAppCss());
  });

  app.get(['/az-assets/app.js', '/assets/app.js', `/${panelPath}/assets/app.js`, `/${panelPath}/app.js`, '/app.js'], (req, res) => {
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300'); // short: panel updates show up after a redeploy
    res.send(AssetManager.getAppJs());
  });

  // Bundled local Vazirmatn subset fonts (arabic + latin, 400/700 — zero external CDN requests)
  app.get([
    '/az-assets/fonts/:name',
    '/assets/fonts/:name',
    `/${panelPath}/assets/fonts/:name`
  ], (req, res) => {
    const font = AssetManager.getFontFile(String(req.params.name || ''));
    if (!font) return res.status(404).type('text/plain').send('Font not found');
    res.setHeader('Content-Type', 'font/woff2');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.send(font);
  });

  // Brand logo (supports .png and .jpg)
  app.get([
    '/az-assets/logo.png', '/az-assets/logo.jpg',
    '/assets/logo.png', '/assets/logo.jpg',
    `/${panelPath}/assets/logo.png`, `/${panelPath}/assets/logo.jpg`,
    `/${panelPath}/logo.png`, `/${panelPath}/logo.jpg`,
    '/logo.png', '/logo.jpg'
  ], (req, res) => {
    // BK_NO_LOGO_APPLIED: the panel intentionally ships no logo.
    res.setHeader('Cache-Control', 'no-store');
    res.status(404).type('text/plain').send('');
  });

  // Dark background bg.jpg (supports /az-assets/bg.jpg, /assets/bg.jpg, /bg.jpg, and legacy .png)
  app.get([
    '/az-assets/bg.jpg', '/az-assets/bg.png',
    '/assets/bg.jpg', '/assets/bg.png',
    `/${panelPath}/assets/bg.jpg`, `/${panelPath}/assets/bg.png`,
    `/${panelPath}/bg.jpg`, `/${panelPath}/bg.png`,
    '/bg.jpg', '/bg.png'
  ], (req, res) => {
    const imgBuffer = AssetManager.getBgJpg();
    if (imgBuffer) {
      res.setHeader('Content-Type', 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(imgBuffer);
    } else {
      res.status(404).send('Background not found');
    }
  });

  // Cozy background cozybg.jpg (supports /az-assets/cozybg.jpg, /assets/cozybg.jpg, /cozybg.jpg, and legacy .png)
  app.get([
    '/az-assets/cozybg.jpg', '/az-assets/cozybg.png',
    '/assets/cozybg.jpg', '/assets/cozybg.png',
    `/${panelPath}/assets/cozybg.jpg`, `/${panelPath}/assets/cozybg.png`,
    `/${panelPath}/cozybg.jpg`, `/${panelPath}/cozybg.png`,
    '/cozybg.jpg', '/cozybg.png'
  ], (req, res) => {
    const imgBuffer = AssetManager.getCozyBgJpg();
    if (imgBuffer) {
      res.setHeader('Content-Type', 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(imgBuffer);
    } else {
      res.status(404).send('Cozy background not found');
    }
  });

  // Home hero home.jpg (supports /az-assets/home.jpg, /assets/home.jpg, /home.jpg, and legacy .png)
  app.get([
    '/az-assets/home.jpg', '/az-assets/home.png',
    '/assets/home.jpg', '/assets/home.png',
    `/${panelPath}/assets/home.jpg`, `/${panelPath}/assets/home.png`,
    `/${panelPath}/home.jpg`, `/${panelPath}/home.png`,
    '/home.jpg', '/home.png'
  ], (req, res) => {
    const imgBuffer = AssetManager.getHomeJpg();
    if (imgBuffer) {
      res.setHeader('Content-Type', 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(imgBuffer);
    } else {
      res.status(404).send('Home image not found');
    }
  });

  // Mount image-only static files from disk (never expose raw panel HTML/JS source bundles).
  const candidateAssetDirs = [
    path.join(process.cwd(), 'assets'),
    path.join(__dirname, '..', '..', 'assets'),
    path.join(__dirname, 'assets')
  ];
  const bkSafeImageStatic = (dir) => {
    const staticMw = express.static(dir, { index: false, dotfiles: 'ignore' });
    return (req, res, next) => {
      if (!/\.(jpe?g|png|webp|svg|ico)$/i.test(String(req.path || ''))) return next();
      return staticMw(req, res, next);
    };
  };
  for (const dir of candidateAssetDirs) {
    if (fs.existsSync(dir)) {
      app.use('/assets', bkSafeImageStatic(dir));
      app.use('/knight-assets', bkSafeImageStatic(dir));
      app.use('/az-assets', bkSafeImageStatic(dir));
      app.use(`/${panelPath}/assets`, bkSafeImageStatic(dir));
      break;
    }
  }

  // Helper to get active host for request
  const getRequestHost = (req) => {
    if (config.forceHost) return config.forceHost;
    // An explicit DOMAIN variable always wins; otherwise the host the visitor used (e.g. an attached custom
    // domain) beats the auto-injected RAILWAY_PUBLIC_DOMAIN, so custom domains work with zero variables.
    if (config.domain && normalizeHost(process.env.DOMAIN || process.env.SB_DOMAIN || '')) return config.domain;
    const reqHost = normalizeHost(String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0]);
    // A Cloudflare Worker relay sets X-Forwarded-Host: <worker host>; the private *.replit.dev dev URL is never used.
    const reqOk = !!(reqHost && !isIpLiteral(reqHost) && reqHost !== 'localhost' && !reqHost.endsWith('.railway.internal') && !reqHost.endsWith('.replit.dev'));
    const savedRelay = (stateManager.state.publicHost && !bkIsPlatformHost(stateManager.state.publicHost)) ? stateManager.state.publicHost : '';
    if (savedRelay && (!reqOk || bkIsPlatformHost(reqHost))) return savedRelay; // relay / custom domain learned earlier beats the platform domain
    if (config.domain && (!reqOk || reqHost === config.domain || bkIsPlatformHost(reqHost))) return config.domain;
    if (reqOk) {
      // All callers sit behind authMiddleware, so only real panel/subscription visits get here.
      if (stateManager.state.publicHost !== reqHost) {
        stateManager.state.publicHost = reqHost;
        stateManager.save();
        Logger.info(`Public domain learned from request Host: ${reqHost} (saved; used for links, no redeploy needed)`);
      }
      return reqHost;
    }
    if (stateManager.state.publicHost) return stateManager.state.publicHost;
    if (resolvedHostGetter) {
      const h = resolvedHostGetter();
      if (h && h !== '127.0.0.1') return h;
    }
    if (req.headers.host) {
      return req.headers.host.split(':')[0];
    }
    return '127.0.0.1';
  };

  // Location cache with 30-min TTL & IPv4 resolution fix
  // Returns { city, countryName, countryCode, flag, label } and mirrors it into the
  // module-level bkLocationCache so subscription titles / node remarks can read the flag synchronously.
  let cachedLocation = null;
  let cachedLocationAt = 0;
  try {
    const st0 = stateManager && stateManager.state;
    if (st0 && st0.serverCountryCode && !bkLocationCache.flag) {
      bkLocationCache = Object.assign({ at: 0 }, bkMakeLocation({ countryCode: st0.serverCountryCode, countryName: st0.serverCountryName || '' }));
    }
  } catch (_) {}
  const resolveLocation = async (hostOrIp) => {
    const now = Date.now();
    // Successful lookups are cached for 30 minutes; a failed/Global fallback retries after 1 minute
    // so a transient boot-time network error never pins the flag for half an hour.
    const ttl = (cachedLocation && (cachedLocation.countryCode || cachedLocation.flag)) ? 30 * 60 * 1000 : 60 * 1000;
    if (cachedLocation && (now - cachedLocationAt) < ttl) {
      bkLocationCache = Object.assign({ at: cachedLocationAt }, cachedLocation);
      return cachedLocation;
    }
    const envRaw = String(process.env.SERVER_FLAG || process.env.SERVER_COUNTRY || '').trim();
    const envFlag = bkNormalizeFlag(envRaw);
    const envCode = /^[A-Za-z]{2}$/.test(envRaw) ? envRaw.toUpperCase() : '';
    let loc = null;
    try {
      // No IP argument: freeipapi geolocates the server's own public egress IP, which is the
      // actual server location even when DOMAIN is fronted by a CDN / relay.
      const r = await axios.get('https://freeipapi.com/api/json/', { timeout: 2500 });
      if (r.data && (r.data.countryName || r.data.countryCode)) {
        loc = bkMakeLocation({
          city: r.data.cityName || '',
          countryName: r.data.countryName || '',
          countryCode: envCode || r.data.countryCode || '',
          flag: envFlag
        });
      }
    } catch {}
    if (!loc) {
      try {
        const r = await axios.get('https://1.1.1.1/cdn-cgi/trace', { timeout: 2000 });
        const m = String(r.data || '').match(/loc=([^\r\n]+)/);
        if (m && m[1]) {
          loc = bkMakeLocation({ countryCode: envCode || m[1].trim().toUpperCase(), flag: envFlag });
        }
      } catch {}
    }
    if (!loc) {
      const st = (stateManager && stateManager.state) || {};
      loc = bkMakeLocation({ countryCode: envCode || st.serverCountryCode || '', countryName: st.serverCountryName || '', flag: envFlag });
      if (!loc.label) loc.label = 'Global';
    }
    if (loc.countryCode) {
      try {
        const st = stateManager.state;
        if (st.serverCountryCode !== loc.countryCode || st.serverCountryName !== loc.countryName) {
          st.serverCountryCode = loc.countryCode;
          st.serverCountryName = loc.countryName || '';
          stateManager.save();
        }
      } catch (_) {}
    }
    cachedLocation = loc;
    cachedLocationAt = now;
    bkLocationCache = Object.assign({ at: now }, loc);
    return loc;
  };
  /** Make sure the server flag is resolved before a subscription response is rendered. */
  const bkWarmLocation = async (req) => {
    try { await resolveLocation(getRequestHost(req)); } catch (_) {}
  };
  // Warm the cache in the background so the first subscription request already has the flag.
  try { resolveLocation(config.domain || '').catch(() => {}); } catch (_) {}

  // Health endpoint (panel overview + node list + branding + system stats)
  app.get('/health', authMiddleware, async (req, res) => {
    const engines = engineStatusGetter ? engineStatusGetter() : {};
    const host = getRequestHost(req);
    const linkGen = bkApplyUid(new LinkGenerator(config, stateManager.state, host), BkUsers.ownerUid());
    const rawNodes = linkGen.getAllNodes({ compat: 'full', allowLocalHostLinks: true });
    const bkOwnerUser = BkUsers.byUuid(stateManager.state.uuid);
    const allNodes = rawNodes;
    const loc = await resolveLocation(host);
    const location = [loc.flag, loc.label].filter(Boolean).join(' ') || 'Global Server';
    const bset = BkSettings.getBranding();
    const pset = BkSettings.getProtocols();
    const latencyMap = {};
    if (Array.isArray(bkHealthState.probeResults)) {
      for (const r of bkHealthState.probeResults) {
        if (r && r.name) latencyMap[r.name] = { ok: !!r.ok, ms: r.ms || 0, error: r.error || '' };
      }
    }
    const isAdminSession = bkHasSession(req);
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      subToken: isAdminSession ? (bkLoadAuth().subToken || '') : undefined,
      ownerToken: isAdminSession ? (bkOwnerUser ? bkOwnerUser.token : '') : undefined,
      brand: bset.brandName || config.brand,
      product: bset.brandName || config.product,
      branding: BkSettings.publicBranding(),
      uptime: process.uptime(),
      publicPort: config.publicPort,
      linkPort: linkGen.port,
      host,
      domain: (host && !isIpLiteral(host)) ? host : (config.domain || ''),
      forceHost: config.forceHost || '',
      publicBaseUrl: pset.export.subBaseUrl
        ? pset.export.subBaseUrl
        : ((process.env.PUBLIC_BASE_URL || process.env.SUB_BASE_URL) ? (config.publicBaseUrl || '')
          : ((host && !isIpLiteral(host) && linkGen.edgeTls) ? 'https://' + host : (config.publicBaseUrl || ''))),
      subBase: pset.export.subBaseUrl || config.subBase || '',
      forceHttps: Boolean(config.forceHttps || linkGen.edgeTls),
      isEdgeHost: bkOnEdgeHost(),
      location: location || 'Global Server',
      locationFlag: loc.flag || '',
      countryCode: loc.countryCode || '',
      engines,
      versions: typeof panelHooks.getVersions === 'function' ? panelHooks.getVersions() : {},
      system: isAdminSession ? bkSystemStats() : undefined,
      nodes: allNodes.map((node, idx) => {
        const nKey = bkNodeKey(node);
        const nn = (bset.nodeNames && typeof bset.nodeNames === 'object') ? bset.nodeNames : {};
        const rawUp = String(node.type || '').toUpperCase();
        const exactCustom = nn[nKey] || '';
        const typeCustom = nn[rawUp] || (/REALITY/i.test(rawUp) ? nn['REALITY'] : '') || (/^VLESS-XHTTP/i.test(rawUp) ? (nn['VLESS-XHTTP'] || nn['VLESS-XHTTP-TLS']) : '') || '';
        const customMapped = exactCustom || typeCustom || '';
        const sniTail = (/REALITY/i.test(rawUp) && node.label) ? String(node.label).replace(/^Reality\s*·\s*/i, '').trim() : '';
        const ch = node.cleanHost ? String(node.cleanHost).trim() : '';
        let displayNode = node;
        if (bkOwnerUser) {
          displayNode = bkLiveNodes([node], bkOwnerUser, idx)[0] || node;
        } else if (customMapped) {
          const fallbackName = exactCustom || (typeCustom + (sniTail ? ' ' + sniTail : '') + (ch ? ' [' + ch + ']' : ''));
          displayNode = bkRelabelNode(node, fallbackName, true);
        }
        return {
          name: (displayNode && displayNode.name) || node.name,
          origName: node.name,
          nodeKey: nKey,
          customName: nn[nKey] || '',
          typeCustomName: typeCustom || '',
          hasCustomName: !!customMapped,
          type: node.type,
          label: node.label || node.type,
          compat: node.compat,
          uri: (displayNode && displayNode.uri) || node.uri,
          custom: !!node.custom,
          cleanHost: node.cleanHost || null,
          wgConf: node.wgConf || null,
          clash: (displayNode && displayNode.clash) || node.clash || null,
          singboxJson: (displayNode && displayNode.singboxJson) || node.singboxJson || null,
          note: node.note || null,
          probe: latencyMap[node.name] || null
        };
      })
    });
  });

  // Panel HTML endpoints
  const renderPanel = (req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(AssetManager.getIndexHtml());
  };

  app.get('/', authMiddleware, renderPanel);
  // ===== BK traffic meter API (panel session only; POSTs need the X-BK-Req header -> no cross-site forms) =====
  const bkSessionOnly = (req, res, next) => (bkHasSession(req) ? next() : res.status(401).json({ ok: false, error: 'login required' }));
  const bkSameOrigin = (req, res, next) => (req.get('x-bk-req') === '1' ? next() : res.status(403).json({ ok: false, error: 'forbidden' }));
  app.get(`/${panelPath}/api/traffic`, bkSessionOnly, (req, res) => { res.setHeader('Cache-Control', 'no-store'); res.json(BkTraffic.snapshot()); });
  app.post(`/${panelPath}/api/traffic/reset`, bkSessionOnly, bkSameOrigin, (req, res) => {
    BkTraffic.reset(); Logger.warn('Traffic counter reset from the panel.');
    res.setHeader('Cache-Control', 'no-store'); res.json(BkTraffic.snapshot());
  });
  app.post(`/${panelPath}/api/traffic/baseline`, bkSessionOnly, bkSameOrigin, express.json({ limit: '2kb' }), (req, res) => {
    const gb = Number(req.body && req.body.gb);
    if (!isFinite(gb) || gb < 0 || gb > 1000000) return res.status(400).json({ ok: false, error: 'invalid value' });
    BkTraffic.setMonthUsedGB(gb); Logger.info(`Traffic: this month's used amount set to ${gb} GiB from the panel.`);
    res.setHeader('Cache-Control', 'no-store'); res.json(BkTraffic.snapshot());
  });

  app.get(`/${panelPath}`, authMiddleware, renderPanel);

  // Shared safe subscription header writer (encodes UTF-8 Persian names with base64: prefix!)
  const bkSubFileName = (user, fallback) => {
    const bset = BkSettings.getBranding();
    const tpl = bset.subFileNameTemplate || '{brand}-{user}';
    const brand = bset.brandName || 'AZ';
    const uname = (user && (user.subName || user.name)) || fallback || brand;
    const raw = tpl
      .replace(/\{brand\}/gi, brand)
      .replace(/\{user\}/gi, (user && user.name) || fallback || brand)
      .replace(/\{subName\}/gi, uname)
      .replace(/[\\/:*?"<>|\r\n]+/g, '-')
      .trim();
    return raw || fallback || brand;
  };
  const bkApplySubHeaders = (res, user, req, baseName, ext) => {
    const bset = BkSettings.getBranding();
    const title = bkSubTitle(user);
    const origin = bkOrigin(req);
    const dlName = bkSubFileName(user, baseName || bset.brandName || 'AZ');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Content-Disposition', bkContentDisposition(dlName, ext || 'txt'));
    res.setHeader('Profile-Title', bkSafeHeaderValue(title));
    res.setHeader('Profile-Update-Interval', String(bset.subUpdateInterval || 12));
    res.setHeader('Subscription-Userinfo', user ? bkUserInfoHeader(user) : 'upload=0; download=0; total=0; expire=0');
    if (bset.supportUrl) res.setHeader('Support-Url', bset.supportUrl);
    if (user && user.token) res.setHeader('Profile-Web-Page-Url', `${origin}/u/${user.token}`);
    if (bset.subAnnouncement) res.setHeader('Announce', bkSafeHeaderValue(bset.subAnnouncement));
    res.setHeader('Cache-Control', 'no-store');
  };

  // Subscriptions: Base64 & Raw (real owner headers + ETag/304)
  app.get([`/${panelPath}/base64`, `/${panelPath}/raw`, `/${panelPath}/sub`, '/sub', '/base64'], authMiddleware, async (req, res) => {
    await bkWarmLocation(req);
    const isBase64 = req.path.endsWith('/base64') || req.path.endsWith('/sub') || req.path === '/sub';
    const compatMode = req.query.compat || 'v2ray';
    const host = getRequestHost(req);
    const linkGen = bkApplyUid(new LinkGenerator(config, stateManager.state, host), BkUsers.ownerUid());
    const allowLocal = Boolean(config.allowLocalHostLinks || host === '127.0.0.1' || host === 'localhost');
    let nodes = linkGen.getAllNodes({ compat: compatMode, allowLocalHostLinks: allowLocal });
    const bkOwnerUser = BkUsers.byUuid(stateManager.state.uuid);
    if (bkOwnerUser) nodes = bkLiveNodes(nodes, bkOwnerUser);
    const text = nodes.map((n) => n.uri).join('\n');
    bkApplySubHeaders(res, bkOwnerUser, req, BkSettings.getBranding().brandName || 'AZ', 'txt');
    if (req.query.download === '1') res.setHeader('Content-Disposition', bkContentDisposition(BkSettings.getBranding().brandName || 'AZ', 'txt').replace('inline;', 'attachment;'));
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    if (bkOwnerUser && bkSendCached(req, res, bkOwnerUser, `owner:${compatMode}:${isBase64}`, text)) return;
    res.send(isBase64 ? Buffer.from(text).toString('base64') : text);
  });

  // Subscriptions: Clash Meta (Mihomo)
  app.get([`/${panelPath}/clash`, `/${panelPath}/clash.yaml`, '/clash'], authMiddleware, async (req, res) => {
    await bkWarmLocation(req);
    const host = getRequestHost(req);
    const linkGen = bkApplyUid(new LinkGenerator(config, stateManager.state, host), BkUsers.ownerUid());
    let nodes = linkGen.getAllNodes({ compat: 'full', allowLocalHostLinks: true });
    const bkOwnerUser = BkUsers.byUuid(stateManager.state.uuid);
    if (bkOwnerUser) nodes = bkLiveNodes(nodes, bkOwnerUser);
    const yaml = linkGen.buildClashMetaYaml(nodes);
    bkApplySubHeaders(res, bkOwnerUser, req, BkSettings.getBranding().brandName || 'AZ', 'yaml');
    if (req.query.download === '1') res.setHeader('Content-Disposition', bkContentDisposition(BkSettings.getBranding().brandName || 'AZ', 'yaml').replace('inline;', 'attachment;'));
    res.setHeader('Content-Type', 'text/yaml; charset=utf-8');
    if (bkOwnerUser && bkSendCached(req, res, bkOwnerUser, 'owner:clash', yaml)) return;
    res.send(yaml);
  });

  // Subscriptions: Sing-box client JSON
  app.get([`/${panelPath}/sb/raw`, `/${panelPath}/sb/base64`, `/${panelPath}/sb`, '/sb'], authMiddleware, async (req, res) => {
    await bkWarmLocation(req);
    const isBase64 = req.path.endsWith('/base64');
    const host = getRequestHost(req);
    const linkGen = bkApplyUid(new LinkGenerator(config, stateManager.state, host), BkUsers.ownerUid());
    let nodes = linkGen.getAllNodes({ compat: 'full', allowLocalHostLinks: true });
    const bkOwnerUser = BkUsers.byUuid(stateManager.state.uuid);
    if (bkOwnerUser) nodes = bkLiveNodes(nodes, bkOwnerUser);
    const jsonStr = linkGen.buildSingBoxClientJson(nodes);
    bkApplySubHeaders(res, bkOwnerUser, req, BkSettings.getBranding().brandName || 'AZ', 'json');
    if (req.query.download === '1') res.setHeader('Content-Disposition', bkContentDisposition(BkSettings.getBranding().brandName || 'AZ', 'json').replace('inline;', 'attachment;'));
    res.setHeader('Content-Type', isBase64 ? 'text/plain; charset=utf-8' : 'application/json; charset=utf-8');
    if (bkOwnerUser && bkSendCached(req, res, bkOwnerUser, 'owner:sb', jsonStr)) return;
    res.send(isBase64 ? Buffer.from(jsonStr).toString('base64') : jsonStr);
  });

  // Subscriptions: Dynamic Xray Anti-DPI JSON (REAL TLS Fragmentation + XHTTP-TLS)
  app.get([`/${panelPath}/xray`, `/${panelPath}/xray/raw`, `/${panelPath}/xray/base64`, `/${panelPath}/xray.json`, '/xray'], authMiddleware, async (req, res) => {
    await bkWarmLocation(req);
    const isBase64 = req.path.endsWith('/base64');
    const host = getRequestHost(req);
    const linkGen = bkApplyUid(new LinkGenerator(config, stateManager.state, host), BkUsers.ownerUid());
    let nodes = linkGen.getAllNodes({ compat: 'full', allowLocalHostLinks: true });
    const bkOwnerUser = BkUsers.byUuid(stateManager.state.uuid);
    if (bkOwnerUser) nodes = bkLiveNodes(nodes, bkOwnerUser);
    const jsonStr = linkGen.buildXrayClientJson(nodes);
    bkApplySubHeaders(res, bkOwnerUser, req, (BkSettings.getBranding().brandName || 'AZ') + '-xray', 'json');
    if (req.query.download === '1') res.setHeader('Content-Disposition', bkContentDisposition((BkSettings.getBranding().brandName || 'AZ') + '-xray', 'json').replace('inline;', 'attachment;'));
    res.setHeader('Content-Type', isBase64 ? 'text/plain; charset=utf-8' : 'application/json; charset=utf-8');
    if (bkOwnerUser && bkSendCached(req, res, bkOwnerUser, 'owner:xray', jsonStr)) return;
    res.send(isBase64 ? Buffer.from(jsonStr).toString('base64') : jsonStr);
  });

  // WireGuard Configuration (.conf) - Graceful failure handling
  app.get([`/${panelPath}/wg.conf`, `/${panelPath}/wireguard.conf`, '/wg.conf'], authMiddleware, (req, res) => {
    try {
      const host = getRequestHost(req);
      const linkGen = bkApplyUid(new LinkGenerator(config, stateManager.state, host), BkUsers.ownerUid());
      let wgNode = null;
      try {
        wgNode = linkGen.generateWireGuard();
      } catch (wgErr) {
        console.warn(`[WireGuard] Warning: Failed to generate WireGuard node: ${wgErr.message}`);
      }

      let conf = wgNode && wgNode.wgConf;
      if (!conf) {
        const keys = linkGen._getOrGenerateWgKeys();
        conf = [
          '[Interface]',
          `PrivateKey = ${keys.clientPriv}`,
          'Address = 10.66.66.2/32',
          'DNS = 1.1.1.1, 8.8.8.8',
          'MTU = 1420',
          '',
          '[Peer]',
          `PublicKey = ${keys.serverPub}`,
          `Endpoint = ${host}:51820`,
          'AllowedIPs = 0.0.0.0/0, ::/0',
          'PersistentKeepalive = 25'
        ].join('\n') + '\n';
      }

      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="wg0.conf"');
      res.send(conf);
    } catch (err) {
      console.warn(`[WireGuard] WireGuard endpoint error: ${err.message}`);
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.status(200).send('# WireGuard configuration failed gracefully.\n');
    }
  });

  // ===== BK_USERS_APPLIED: per-user subscriptions, personal portal & management API =====
  // Fix: bkOrigin must NOT append internal container port (e.g. :8080) behind edge/HTTPS reverse proxies!
  const bkOrigin = (req) => {
    const pset = BkSettings.getProtocols();
    if (pset.export && pset.export.subBaseUrl) return pset.export.subBaseUrl.replace(/\/+$/, '');
    if (process.env.PUBLIC_BASE_URL || process.env.SUB_BASE_URL) {
      const envUrl = String(process.env.PUBLIC_BASE_URL || process.env.SUB_BASE_URL).trim().replace(/\/+$/, '');
      if (envUrl) return envUrl;
    }
    const host = getRequestHost(req);
    const xfProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
    const onEdge = bkOnEdgeHost();
    const https = !!(config.forceHttps || req.secure || xfProto === 'https' || onEdge);
    const rawHostHdr = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
    const hasExplicitPort = !rawHostHdr.startsWith('[') && /:\d+$/.test(rawHostHdr);
    const port = onEdge ? (https ? 443 : 80) : (hasExplicitPort ? Number(rawHostHdr.split(':').pop()) : (xfProto ? (https ? 443 : 80) : Number(config.publicPort) || 0));
    const showPort = port && !(https && port === 443) && !(!https && port === 80);
    return `${https ? 'https' : 'http'}://${bkFormatHost(host)}${showPort ? ':' + port : ''}`;
  };

  const bkUserLinkGen = (req, user) => {
    const host = getRequestHost(req);
    const st = { ...stateManager.state, uuid: user.uuid };
    return bkApplyUid(new LinkGenerator(config, st, host), user.uid);
  };

  const bkUserNodes = (req, user, compat) => {
    const lg = bkUserLinkGen(req, user);
    const allowLocal = Boolean(config.allowLocalHostLinks || getRequestHost(req) === '127.0.0.1');
    const nodes = lg.getAllNodes({ compat: compat || 'full', allowLocalHostLinks: allowLocal });
    // BK_LIVE_META_APPLIED: stamp the live remaining quota + days onto every node remark.
    return user ? bkLiveNodes(nodes, user) : nodes;
  };

  const bkUserInfoHeader = (user) => {
    const total = user.quotaBytes > 0 ? Math.floor(user.quotaBytes) : 0;
    const expire = user.expiresAt > 0 ? Math.floor(user.expiresAt / 1000) : 0;
    return `upload=${Math.max(0, Math.floor(user.usedUp || 0))}; download=${Math.max(0, Math.floor(user.usedDown || 0))}; total=${total}; expire=${expire}`;
  };

  // ===== BK_LIVE_META_APPLIED: live, self-updating usage metadata on the imported config =====
  // The service name / user name / remaining quota / remaining days are recomputed on every
  // subscription fetch and embedded into the node remarks + profile title. The helpers
  // (bkFmtBytes, bkServiceName, bkSubTitle, bkLiveRemark, bkRelabelNode, bkLiveNodes) live at
  // module scope in backend_users.js so the panel's own endpoints share them.


  const bkFindUser = (req) => BkUsers.byToken(req.params && req.params.token);

  const bkUserBlocked = (user) => !BkUsers.isActive(user);

  const bkSubResponse = (req, res, user, mode) => {
    const nodes = bkUserNodes(req, user, mode === 'compat' ? 'v2ray' : 'full');
    const text = nodes.map((n) => n.uri).join('\n');
    bkApplySubHeaders(res, user, req, user.name || 'AZ', 'txt');
    if (req.query.download === '1') res.setHeader('Content-Disposition', bkContentDisposition(user.name || 'AZ', 'txt').replace('inline;', 'attachment;'));
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    if (bkSendCached(req, res, user, mode + ':txt', text)) return;
    if (mode === 'base64') return res.send(Buffer.from(text).toString('base64'));
    return res.send(text);
  };

  // ===== BK_SUB_OPT_APPLIED: ETag / 304 fast-path for every subscription format =====
  // The live metadata changes only when traffic or the clock moves, so hashing the
  // payload is enough: if the client already holds this exact body we answer 304 and
  // skip the transfer entirely. That is the single biggest win for mobile refreshes.
  const bkEtagOf = (key, body) => '"' + crypto.createHash('sha1').update(key + '|' + body).digest('hex').slice(0, 24) + '"';
  const bkSendCached = (req, res, user, key, body) => {
    const etag = bkEtagOf(key + '|' + user.token, body);
    res.setHeader('ETag', etag);
    res.setHeader('Vary', 'Accept-Encoding');
    const inm = String(req.headers['if-none-match'] || '');
    if (inm && inm.split(',').some((t) => t.trim() === etag)) {
      res.status(304).end();
      return true;
    }
    return false;
  };

  // --- Personal user portal (Kind & Calm, mobile-first, Persian RTL, zero CDN) ---
  const bkUserPage = (req, user, overrideBranding) => {
    const origin = bkOrigin(req);
    const s = BkUsers.status(user);
    const b = Object.assign({}, BkSettings.getBranding(), (overrideBranding && typeof overrideBranding === 'object') ? overrideBranding : {});
    const pset = BkSettings.getProtocols();
    const expFmt = (pset.export && pset.export.exportFormats) || { base64: true, clash: true, singbox: true, xray: true };
    const esc = (x) => String(x == null ? '' : x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const fa = (x) => BkCalendar.faNum(x);
    const brandName = b.brandName || 'AZ';
    const userName = String((user && user.name) || 'دوست عزیز').trim();
    const greetingTitle = `سلام ${userName} عزیز`;
    const subTitle = (user && user.subName && String(user.subName).trim())
      ? String(user.subName).trim()
      : (b.subPageSubtitle || 'وضعیت اشتراک و راهنمای اتصال ساده');
    const isLight = b.subTheme !== 'dark';
    const channelUrl = bkCleanUrl(b.channelUrl || b.supportUrl || 'https://t.me/ArmanAZPC');
    const supportUrl = bkCleanUrl(b.supportUrl || channelUrl);

    const fmtParts = (bytes) => {
      let val = Number(bytes) || 0;
      const u = ['بایت', 'کیلوبایت', 'مگابایت', 'گیگابایت', 'ترابایت'];
      let i = 0;
      while (val >= 1024 && i < u.length - 1) { val /= 1024; i++; }
      const n = i === 0 ? val.toFixed(0) : val.toFixed(val >= 100 ? 0 : val >= 10 ? 1 : 2);
      return { num: fa(n), unit: u[i] };
    };
    const fmt = (bytes) => { const p = fmtParts(bytes); return p.num + ' ' + p.unit; };

    const active = BkUsers.isActive(user);
    let nodes = [];
    if (active) {
      try {
        const lg = bkUserLinkGen(req, user);
        const allowLocal = Boolean(config.allowLocalHostLinks || getRequestHost(req) === '127.0.0.1');
        nodes = bkLiveNodes(lg.getAllNodes({ compat: 'full', allowLocalHostLinks: allowLocal }), user, 0, b);
      } catch (_) {}
    }

    const subUrl = `${origin}/sub/${user.token}`;
    const clashUrl = `${origin}/sub/${user.token}/clash`;
    const sbUrl = `${origin}/sub/${user.token}/sb`;
    const xrayUrl = `${origin}/sub/${user.token}/xray`;
    const infoUrl = `/sub/${user.token}/info`;
    const qrBase = overrideBranding ? `/${panelPath}/api/qr` : `/sub/${user.token}/qr`;
    const qrFor = (fmtKey, targetUrl) => overrideBranding
      ? `${qrBase}?text=${encodeURIComponent(targetUrl)}`
      : `${qrBase}?format=${fmtKey}`;

    const unlimited = !(user.quotaBytes > 0);
    const quotaPct = unlimited ? 100 : Math.min(100, Math.max(0, 100 - (s.percent || 0)));
    const usedPct = unlimited ? 0 : Math.min(100, Math.max(0, s.percent || 0));
    const daysLeft = (typeof s.daysLeft === 'number' && s.daysLeft >= 0) ? s.daysLeft : null;
    const hoursLeft = (typeof s.hoursLeft === 'number' && s.hoursLeft > 0) ? s.hoursLeft : null;
    const daysScale = daysLeft == null ? 100 : Math.max(0, Math.min(100, (daysLeft / 30) * 100));
    const expiryLong = user.expiresAt ? bkJalaliLong(user.expiresAt) : 'بدون تاریخ انقضا';

    const nearExpiry = active && daysLeft != null && daysLeft <= 7;
    const nearQuota = active && !unlimited && usedPct >= 80;

    let badgeTone = 'ok', badgeLabel = 'فعال';
    let badgeIco = '<path d="m5 12.5 4.5 4.5L19 7.5"/>';
    if (!user.enabled) { badgeTone = 'bad'; badgeLabel = 'غیرفعال'; badgeIco = '<circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/>'; }
    else if (s.expired) { badgeTone = 'bad'; badgeLabel = 'منقضی شده'; badgeIco = '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'; }
    else if (s.overQuota) { badgeTone = 'bad'; badgeLabel = 'حجم تمام شده'; badgeIco = '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5h.01"/>'; }
    else if (nearExpiry) { badgeTone = 'warn'; badgeLabel = 'نزدیک انقضا'; badgeIco = '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'; }
    else if (nearQuota) { badgeTone = 'warn'; badgeLabel = 'حجم رو به اتمام'; badgeIco = '<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17.5h.01"/>'; }

    const warnText = s.overQuota ? 'حجم اشتراک شما به پایان رسیده است. برای ادامه استفاده، اشتراک خود را تمدید کنید.'
      : s.expired ? 'مهلت اشتراک شما به پایان رسیده است. برای تمدید با ما در تماس باشید.'
      : !user.enabled ? 'دسترسی این اشتراک موقتاً غیرفعال است. در صورت نیاز با پشتیبانی پیام دهید.'
      : nearQuota ? `کمتر از ${fa(Math.max(0, Math.round(100 - usedPct)))}٪ از حجم شما باقی مانده است.`
      : nearExpiry ? `تنها ${hoursLeft != null && hoursLeft < 24 ? fa(hoursLeft) + ' ساعت' : fa(daysLeft) + ' روز'} تا پایان اشتراک باقی مانده است.`
      : '';
    const warnTone = (!active) ? 'bad' : 'warn';

    const R = 58, C = 2 * Math.PI * R;
    const ring = (pct, tone, id) => {
      const off = C * (1 - Math.max(0, Math.min(100, pct)) / 100);
      return `<circle class="ring-bg" cx="68" cy="68" r="${R}"></circle>
        <circle${id ? ` id="${id}"` : ''} class="ring-fg ${tone}" cx="68" cy="68" r="${R}"
          stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"></circle>`;
    };
    const quotaTone = unlimited ? 'acc' : (usedPct >= 100 ? 'bad' : usedPct >= 80 ? 'warn' : 'ok');
    const daysTone = daysLeft == null ? 'acc' : (daysLeft <= 0 ? 'bad' : daysLeft <= 7 ? 'warn' : 'ok');

    const safeTitle = encodeURIComponent(brandName + ' - ' + userName);
    const osApps = {
      android: {
        label: 'اندروید',
        app: 'Hiddify',
        hint: 'ساده‌ترین برنامه برای اندروید با پشتیبانی کامل از لینک اشتراک',
        install: 'https://github.com/hiddify/hiddify-app/releases/latest',
        deeplink: `hiddify://import/${subUrl}#${safeTitle}`,
        copyUrl: subUrl,
        alt: { name: 'v2rayNG', href: `v2rayng://install-sub?url=${encodeURIComponent(subUrl)}&name=${safeTitle}` }
      },
      ios: {
        label: 'آیفون و آیپد',
        app: 'Streisand',
        hint: 'سریع و سبک برای iOS و iPadOS',
        install: 'https://apps.apple.com/app/streisand/id6450534064',
        deeplink: `streisand://import/${subUrl}#${safeTitle}`,
        copyUrl: subUrl,
        alt: { name: 'Hiddify', href: `hiddify://import/${subUrl}#${safeTitle}` }
      },
      windows: {
        label: 'ویندوز',
        app: 'Hiddify',
        hint: 'نصب آسان، رابط فارسی و انتخاب خودکار بهترین سرور',
        install: 'https://github.com/hiddify/hiddify-app/releases/latest',
        deeplink: `hiddify://import/${subUrl}#${safeTitle}`,
        copyUrl: subUrl,
        alt: { name: 'Clash Verge', href: `clash://install-config?url=${encodeURIComponent(clashUrl)}&name=${safeTitle}` }
      },
      mac: {
        label: 'مک',
        app: 'Hiddify',
        hint: 'سازگار با مک‌های اینتل و اپل سیلیکون',
        install: 'https://github.com/hiddify/hiddify-app/releases/latest',
        deeplink: `hiddify://import/${subUrl}#${safeTitle}`,
        copyUrl: subUrl,
        alt: { name: 'Sing-box', href: `sing-box://import-remote-profile?url=${encodeURIComponent(sbUrl)}#${safeTitle}` }
      },
      linux: {
        label: 'لینوکس',
        app: 'Hiddify',
        hint: 'نسخه AppImage و deb آماده اجرا',
        install: 'https://github.com/hiddify/hiddify-app/releases/latest',
        deeplink: `hiddify://import/${subUrl}#${safeTitle}`,
        copyUrl: subUrl,
        alt: { name: 'Clash Meta', href: `clash://install-config?url=${encodeURIComponent(clashUrl)}&name=${safeTitle}` }
      }
    };

    const advFormats = [];
    if (expFmt.base64 !== false) advFormats.push({ k: 'base64', t: 'Base64', u: subUrl, dl: subUrl + '?download=1', qr: qrFor('base64', subUrl), d: 'فرمت استاندارد برای v2rayNG، v2rayN، Hiddify و Streisand' });
    if (expFmt.clash !== false) advFormats.push({ k: 'clash', t: 'Clash Meta', u: clashUrl, dl: clashUrl + '?download=1', qr: qrFor('clash', clashUrl), d: 'مناسب برای Clash Verge Rev، Flclash و Mihomo' });
    if (expFmt.singbox !== false) advFormats.push({ k: 'sb', t: 'Sing-box', u: sbUrl, dl: sbUrl + '?download=1', qr: qrFor('sb', sbUrl), d: 'پروفایل کامل JSON برای کلاینت Sing-box' });
    if (expFmt.xray !== false) advFormats.push({ k: 'xray', t: 'Xray ضد فیلتر', u: xrayUrl, dl: xrayUrl + '?download=1', qr: qrFor('xray', xrayUrl), d: 'مناسب شبکه‌های محدود با Fragment واقعی TLS و XHTTP' });

    const inlineQrSvg = (b.showQrInline !== false && active) ? BkQr.toSvg(subUrl, 168, '#06313B', '#FFFFFF') : '';
    const avatarInner = b.logoUrl
      ? `<img src="${esc(b.logoUrl)}" alt="${esc(brandName)}">`
      : esc(b.logoText || userName.charAt(0) || 'آ');

    const bkNice = (x) => {
      let v = String(x == null ? '' : x);
      if (/%[0-9A-Fa-f]{2}/.test(v)) { try { v = decodeURIComponent(v); } catch (_) {} }
      return v;
    };
    const nodeCards = (b.showConfigs !== false && active) ? nodes.map((n) => {
      const label = bkNice(n.name);
      return `<div class="cfg">
        <div class="cfg-name" dir="auto">${esc(label)}</div>
        <div class="cfg-acts">
          <button type="button" class="pill-btn soft" data-copy="${esc(n.uri)}">کپی</button>
          <button type="button" class="pill-btn ghost" data-qr-text="${esc(n.uri)}" data-qrn="${esc(label)}">QR</button>
        </div>
      </div>`;
    }).join('') : '';

    return `<!doctype html><html lang="fa" dir="rtl" data-theme="${isLight ? 'light' : 'dark'}"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="${isLight ? '#F2F9FF' : '#0A1230'}">
<meta name="robots" content="noindex,nofollow">
<link rel="icon" href="data:,">
<title>${esc(brandName)} — اشتراک ${esc(userName)}</title>
<style>
@font-face{font-family:"Vazirmatn";font-style:normal;font-weight:400 500;font-display:swap;src:url("/az-assets/fonts/vazirmatn-arabic-400-normal.woff2") format("woff2");unicode-range:U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0898-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC,U+1EE00-1EEFF}
@font-face{font-family:"Vazirmatn";font-style:normal;font-weight:600 800;font-display:swap;src:url("/az-assets/fonts/vazirmatn-arabic-700-normal.woff2") format("woff2");unicode-range:U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0898-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC,U+1EE00-1EEFF}
@font-face{font-family:"Vazirmatn";font-style:normal;font-weight:400 500;font-display:swap;src:url("/az-assets/fonts/vazirmatn-latin-400-normal.woff2") format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:"Vazirmatn";font-style:normal;font-weight:600 800;font-display:swap;src:url("/az-assets/fonts/vazirmatn-latin-700-normal.woff2") format("woff2");unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
:root{
  --bg:#0A1230;--surface:#121D45;--raised:#1A2859;
  --grad:linear-gradient(135deg,#12E2C8 0%,#3DB2FF 100%);--grad-ink:#06222E;
  --accent:#12E2C8;--accent-ink:#06222E;--accent-text:#4CE8D6;
  --accent-bg:rgba(18,226,200,.16);--accent-line:rgba(61,178,255,.34);
  --ink:#F2F7FF;--ink-2:#B4C3EA;--ink-3:#99ACDC;--line:rgba(242,247,255,.10);
  --ok:#5AE8A9;--ok-bg:rgba(34,201,131,.16);
  --warn:#FFCA62;--warn-bg:rgba(255,176,32,.16);
  --bad:#FF8E99;--bad-bg:rgba(255,92,108,.18);
  --r-in:14px;--r-card:22px;--r-sheet:28px;
  --ease:cubic-bezier(.22,1,.36,1);
  --font:"Vazirmatn",Tahoma,"Segoe UI",system-ui,sans-serif;
  --mono:ui-monospace,"SFMono-Regular",Menlo,Consolas,monospace;
  --shadow:0 16px 40px -24px rgba(0,0,0,.6);
}
html[data-theme="light"]{
  --bg:#F2F9FF;--surface:#FFFFFF;--raised:#E6F4FF;
  --grad:linear-gradient(135deg,#12E2C8 0%,#3DB2FF 100%);--grad-ink:#06222E;
  --accent:#12E2C8;--accent-ink:#06222E;--accent-text:#0369A1;
  --accent-bg:#E2F7FB;--accent-line:rgba(3,105,161,.22);
  --ink:#0E2238;--ink-2:#47607D;--ink-3:#4D6684;--line:rgba(14,34,56,.09);
  --ok:#0E7A4D;--ok-bg:#E3F9EF;
  --warn:#8A5200;--warn-bg:#FFF5DC;
  --bad:#B02436;--bad-bg:#FFEBEF;
  --shadow:0 16px 38px -22px rgba(14,34,56,.16);
}
*{box-sizing:border-box;margin:0;padding:0}
[hidden]{display:none!important}
body{
  font-family:var(--font);font-size:15px;line-height:1.65;color:var(--ink);
  background:var(--bg);min-height:100vh;padding:20px 16px calc(40px + env(safe-area-inset-bottom));
  font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;
}
.wrap{max-width:740px;margin:0 auto;display:flex;flex-direction:column;gap:20px}
.head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.who{display:flex;align-items:center;gap:12px;min-width:0}
.avatar{width:48px;height:48px;flex:0 0 48px;border-radius:16px;display:grid;place-items:center;background:var(--accent-bg);color:var(--accent-text);font-size:19px;font-weight:700;overflow:hidden;border:1px solid var(--accent-line)}
.avatar img{width:100%;height:100%;object-fit:cover}
h1{font-size:21px;font-weight:700;line-height:1.35}
.sub{font-size:14px;color:var(--ink-2)}
.badge{display:inline-flex;align-items:center;gap:7px;padding:7px 14px;border-radius:999px;font-size:13.5px;font-weight:600;white-space:nowrap}
.badge svg{width:16px;height:16px}
.badge.ok{background:var(--ok-bg);color:var(--ok)}
.badge.warn{background:var(--warn-bg);color:var(--warn)}
.badge.bad{background:var(--bad-bg);color:var(--bad)}
.hero{
  background:var(--grad);color:var(--grad-ink);
  border:0;border-radius:26px;padding:24px;box-shadow:0 22px 48px -22px rgba(61,178,255,.55);
}
.rings{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.ring-card{background:rgba(255,255,255,.88);border-radius:20px;padding:20px 16px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px;color:#0E2238}
.ring-wrap{position:relative;width:136px;height:136px;display:grid;place-items:center}
.ring-wrap svg{position:absolute;inset:0;width:136px;height:136px;transform:rotate(-90deg)}
.ring-bg{fill:none;stroke:rgba(14,34,56,.10);stroke-width:11}
.ring-fg{fill:none;stroke-width:11;stroke-linecap:round;transition:stroke-dashoffset .55s var(--ease)}
.ring-fg.ok{stroke:#12C89D}.ring-fg.warn{stroke:#FFB020}.ring-fg.bad{stroke:#FF5C6C}.ring-fg.acc{stroke:#3DB2FF}
.ring-center{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;max-width:96px;text-align:center}
.ring-center b{display:block;font-size:22px;font-weight:800;line-height:1.15;color:#0E2238}
.ring-center small{display:block;font-size:13px;line-height:1.25;color:#47607D}
.ring-info{display:flex;flex-direction:column;gap:2px}
.ring-info strong{font-size:14.5px;font-weight:800;color:#0E2238}
.ring-meta{font-size:13.5px;color:#47607D}
.alert{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:16px 18px;border-radius:var(--r-card);font-size:14.5px}
.alert.warn{background:var(--warn-bg);color:var(--warn)}
.alert.bad{background:var(--bad-bg);color:var(--bad)}
.alert-copy{display:flex;align-items:flex-start;gap:10px;flex:1;min-width:200px}
.alert-copy svg{width:20px;height:20px;flex:0 0 20px;margin-top:3px}
.card{background:var(--surface);border:1px solid var(--line);border-radius:var(--r-card);padding:22px;box-shadow:var(--shadow)}
.card h2{font-size:17px;font-weight:700;margin-bottom:6px}
.card .lead{font-size:14px;color:var(--ink-2);margin-bottom:16px}
.os-row{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:18px}
.os-btn{min-height:42px;padding:0 16px;border-radius:999px;border:1px solid var(--line);background:var(--raised);color:var(--ink-2);font-family:inherit;font-size:13.5px;font-weight:500;cursor:pointer;transition:all .18s var(--ease)}
.os-btn.on{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:700}
.steps{display:flex;flex-direction:column;gap:12px}
.step{display:flex;align-items:center;gap:14px;flex-wrap:wrap;background:var(--raised);border-radius:18px;padding:14px 16px}
.step-num{width:34px;height:34px;flex:0 0 34px;border-radius:999px;display:grid;place-items:center;background:var(--accent-bg);color:var(--accent-text);font-weight:700;font-size:15px}
.step-body{flex:1;min-width:180px}
.step-body b{display:block;font-size:15px;color:var(--ink)}
.step-body small{display:block;font-size:13.5px;color:var(--ink-2)}
.cta-stack{display:flex;flex-direction:column;gap:10px;margin-top:16px}
.btn{min-height:48px;padding:0 22px;border-radius:999px;border:0;font-family:inherit;font-size:15.5px;font-weight:700;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;transition:transform .18s var(--ease),filter .18s var(--ease)}
.btn:active{transform:scale(.98)}
.btn:hover{filter:brightness(1.04);transform:translateY(-1px)}
.btn-pri{background:var(--grad);color:var(--grad-ink);box-shadow:0 12px 26px -12px rgba(18,226,200,.5)}
.btn-soft{background:var(--accent-bg);color:var(--accent-text);border:0;min-height:44px;font-size:14.5px}
.alt-row{text-align:center;font-size:13.5px;color:var(--ink-2);margin-top:4px}
.alt-row a{color:var(--accent-text);font-weight:600;text-decoration:none}
details.acc{background:var(--surface);border:1px solid var(--line);border-radius:var(--r-card);box-shadow:var(--shadow);overflow:hidden}
details.acc summary{list-style:none;cursor:pointer;padding:18px 22px;display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:15.5px;font-weight:700;min-height:56px}
details.acc summary::-webkit-details-marker{display:none}
details.acc summary::after{content:"";width:9px;height:9px;border-inline-start:2px solid var(--ink-2);border-bottom:2px solid var(--ink-2);transform:rotate(-45deg);transition:transform .2s var(--ease);flex:0 0 9px}
details.acc[open] summary::after{transform:rotate(135deg)}
.acc-body{padding:0 22px 22px;display:flex;flex-direction:column;gap:14px}
.qr-center{display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px;background:var(--raised);border-radius:18px}
.qr-frame{background:#fff;padding:12px;border-radius:16px;display:inline-flex}
.adv-item{background:var(--raised);border-radius:18px;padding:14px 16px;display:flex;flex-direction:column;gap:9px}
.adv-head b{font-size:15px}.adv-head small{display:block;font-size:13.5px;color:var(--ink-2)}
.adv-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.adv-row input{flex:1;min-width:160px;height:44px;border-radius:var(--r-in);border:1px solid var(--line);background:var(--surface);color:var(--ink);padding:0 12px;font-family:var(--mono);font-size:13px;outline:none}
.pill-btn{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid var(--line);font-family:inherit;font-size:13.5px;font-weight:600;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;white-space:nowrap}
.pill-btn.soft{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
.pill-btn.ghost{background:var(--surface);color:var(--ink)}
.cfg{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 14px;border-radius:14px;background:var(--raised);flex-wrap:wrap}
.cfg-name{font-size:13.5px;font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}
.cfg-acts{display:flex;gap:6px}
.faq-item{background:var(--raised);border-radius:16px;padding:14px 16px}
.faq-item b{display:block;font-size:14.5px;margin-bottom:4px;color:var(--ink)}
.faq-item p{font-size:13.5px;color:var(--ink-2);line-height:1.7}
.foot{text-align:center;font-size:13px;color:var(--ink-3);display:flex;flex-direction:column;align-items:center;gap:8px;padding-top:6px}
.foot-row{display:flex;gap:12px;align-items:center;flex-wrap:wrap;justify-content:center}
.foot a{color:var(--accent-text);text-decoration:none;font-weight:600}
.upd-btn{background:var(--raised);border:1px solid var(--line);color:var(--ink-2);border-radius:999px;padding:8px 16px;font-family:inherit;font-size:13px;cursor:pointer;min-height:44px}
.modal{position:fixed;inset:0;background:rgba(7,14,19,.66);display:none;place-items:center;padding:16px;z-index:50}
.modal.on{display:grid}
.modal-box{background:var(--surface);border-radius:var(--r-sheet);padding:24px;width:100%;max-width:340px;display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center}
.modal-box img{width:220px;height:220px;border-radius:14px;background:#fff;padding:10px}
.toast{position:fixed;bottom:22px;inset-inline:16px;margin:0 auto;max-width:420px;background:var(--ink);color:var(--bg);padding:13px 18px;border-radius:999px;font-size:14px;font-weight:600;text-align:center;opacity:0;transform:translateY(14px);pointer-events:none;transition:all .22s var(--ease);z-index:60}
.toast.on{opacity:1;transform:none}
@media (max-width:520px){
  body{padding:16px 14px calc(36px + env(safe-area-inset-bottom))}
  .hero{padding:18px}
  .rings{grid-template-columns:1fr;gap:12px}
  .ring-card{flex-direction:row;text-align:right;padding:16px;gap:16px}
  .ring-wrap{width:116px;height:116px;flex:0 0 116px}
  .ring-wrap svg{width:116px;height:116px}
  .ring-center{max-width:86px}
  .ring-center b{font-size:19px}
  .card{padding:18px}
  .step #stepInstallBtn{width:100%}
}
@media (prefers-reduced-motion:reduce){*,*:before,*:after{transition:none!important;animation:none!important}}
</style>
</head><body>
<main class="wrap">
  <header class="head">
    <div class="who">
      <div class="avatar">${avatarInner}</div>
      <div>
        <h1>${esc(greetingTitle)}</h1>
        <p class="sub">${esc(subTitle)}</p>
      </div>
    </div>
    <span id="stateBadge" class="badge ${badgeTone}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${badgeIco}</svg>
      <span id="stateBadgeTxt">${esc(badgeLabel)}</span>
    </span>
  </header>

  ${b.subAnnouncement ? `<section class="alert warn"><div class="alert-copy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5h.01"/></svg><span>${esc(b.subAnnouncement)}</span></div></section>` : ''}

  <section class="hero">
    <div class="rings">
      <div class="ring-card">
        <div class="ring-wrap">
          <svg viewBox="0 0 136 136" aria-hidden="true">${ring(quotaPct, quotaTone, 'quotaRing')}</svg>
          <div class="ring-center">
            <b id="remVal">${unlimited ? 'نامحدود' : fmtParts(s.remainingBytes).num}</b>
            <small id="remUnit">${unlimited ? 'حجم' : fmtParts(s.remainingBytes).unit}</small>
          </div>
        </div>
        <div class="ring-info">
          <strong>حجم باقی‌مانده</strong>
          <div class="ring-meta" id="quotaMeta">${unlimited ? 'سقف مصرف ندارد' : `از مجموع ${fmt(user.quotaBytes)}`}</div>
        </div>
      </div>
      <div class="ring-card">
        <div class="ring-wrap">
          <svg viewBox="0 0 136 136" aria-hidden="true">${ring(daysScale, daysTone, 'daysRing')}</svg>
          <div class="ring-center">
            <b id="daysVal">${daysLeft == null ? '∞' : (hoursLeft != null && hoursLeft < 24 ? fa(hoursLeft) : fa(daysLeft))}</b>
            <small id="daysUnit">${daysLeft == null ? 'نامحدود' : (hoursLeft != null && hoursLeft < 24 ? 'ساعت' : 'روز')}</small>
          </div>
        </div>
        <div class="ring-info">
          <strong>زمان باقی‌مانده</strong>
          <div class="ring-meta" id="daysMeta">${esc(expiryLong)}</div>
        </div>
      </div>
    </div>
  </section>

  <section class="alert ${warnTone}" id="warnBanner" ${warnText ? '' : 'hidden'}>
    <div class="alert-copy">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5h.01"/></svg>
      <span id="warnBannerTxt">${esc(warnText)}</span>
    </div>
    ${channelUrl ? `<a class="pill-btn soft" href="${esc(channelUrl)}" target="_blank" rel="noopener">تمدید در تلگرام</a>` : ''}
  </section>

  <section class="card" id="connectCard" ${active ? '' : 'hidden'}>
    <h2>اتصال در ۳ قدم</h2>
    <p class="lead">دستگاه شما به‌صورت خودکار تشخیص داده شد؛ در صورت نیاز دستی تغییر دهید.</p>
    <div class="os-row" id="osRow" role="tablist" aria-label="انتخاب سیستم‌عامل">
      <button type="button" class="os-btn" data-os="android">اندروید</button>
      <button type="button" class="os-btn" data-os="ios">آیفون</button>
      <button type="button" class="os-btn" data-os="windows">ویندوز</button>
      <button type="button" class="os-btn" data-os="mac">مک</button>
      <button type="button" class="os-btn" data-os="linux">لینوکس</button>
    </div>
    <div class="steps">
      <div class="step">
        <span class="step-num">۱</span>
        <div class="step-body">
          <b id="stepAppTitle">نصب برنامه Hiddify</b>
          <small id="stepAppHint">ساده‌ترین برنامه برای اتصال</small>
        </div>
        <a id="stepInstallBtn" class="pill-btn ghost" href="https://github.com/hiddify/hiddify-app/releases/latest" target="_blank" rel="noopener">دریافت برنامه</a>
      </div>
      <div class="step">
        <span class="step-num">۲</span>
        <div class="step-body">
          <b>افزودن اشتراک با یک لمس</b>
          <small>برنامه به‌صورت خودکار باز و تنظیم می‌شود.</small>
        </div>
      </div>
      <div class="step">
        <span class="step-num">۳</span>
        <div class="step-body">
          <b>دکمه اتصال را بزنید</b>
          <small>و با خیال راحت از اینترنت استفاده کنید.</small>
        </div>
      </div>
    </div>
    <div class="cta-stack">
      <a id="addToAppBtn" class="btn btn-pri" href="${esc(osApps.android.deeplink)}">افزودن به برنامه</a>
      <button type="button" class="btn btn-soft" id="copySubBtn" data-copy="${esc(subUrl)}">کپی لینک اشتراک</button>
      <div class="alt-row">ترجیح می‌دهید با <a id="altAppLink" href="${esc(osApps.android.alt.href)}">v2rayNG</a> اضافه کنید؟</div>
    </div>
  </section>

  <details class="acc" id="advDetails">
    <summary>تنظیمات پیشرفته (QR، فرمت‌های دیگر و کانفیگ‌ها)</summary>
    <div class="acc-body">
      ${inlineQrSvg ? `<div class="qr-center"><div class="qr-frame">${inlineQrSvg}</div><small style="color:var(--ink-2);font-size:13px">کد QR آفلاین لینک اشتراک</small></div>` : ''}
      ${advFormats.map((f) => `<div class="adv-item">
        <div class="adv-head"><b>${esc(f.t)}</b><small>${esc(f.d)}</small></div>
        <div class="adv-row">
          <input readonly dir="ltr" value="${esc(f.u)}" onclick="this.select()" aria-label="${esc(f.t)}">
          <button type="button" class="pill-btn soft" data-copy="${esc(f.u)}">کپی</button>
          <button type="button" class="pill-btn ghost" data-qr-img="${esc(f.qr)}" data-qrn="${esc(f.t)}">QR</button>
          <a class="pill-btn ghost" href="${esc(f.dl)}" download>دانلود</a>
        </div>
      </div>`).join('')}
      ${nodeCards ? `<div style="display:flex;flex-direction:column;gap:8px;margin-top:4px"><b style="font-size:14.5px">کانفیگ‌های تکی (${fa(nodes.length)})</b>${nodeCards}</div>` : ''}
    </div>
  </details>

  <details class="acc">
    <summary>پرسش‌های متداول و رفع اشکال</summary>
    <div class="acc-body">
      <div class="faq-item">
        <b>متصل نمی‌شود، چه کار کنم؟</b>
        <p>ابتدا در برنامه دکمه به‌روزرسانی اشتراک (Update) را بزنید و یک سرور دیگر از لیست انتخاب کنید. همچنین مطمئن شوید ساعت گوشی یا کامپیوتر روی حالت خودکار باشد.</p>
      </div>
      <div class="faq-item">
        <b>سرعت روی اینترنت همراه یا وای‌فای ضعیف است؟</b>
        <p>در برخی اپراتورها یکی از سرورها بهتر پاسخ می‌دهد. چند گزینه مختلف (مثلاً شماره ۰۱ تا ۰۴) را امتحان کنید تا سریع‌ترین مسیر را پیدا کنید.</p>
      </div>
      <div class="faq-item">
        <b>حجم یا روزهای مانده به‌روز نشده است؟</b>
        <p>دکمه «بروزرسانی» پایین همین صفحه را بزنید تا آخرین وضعیت اشتراک نمایش داده شود.</p>
      </div>
      <div class="faq-item">
        <b>چطور اشتراکم را تمدید کنم؟</b>
        <p>هر زمان حجم یا زمان شما نزدیک به پایان بود، از طریق ${supportUrl ? `<a href="${esc(supportUrl)}" target="_blank" rel="noopener" style="color:var(--accent-text);font-weight:600">پشتیبانی تلگرام</a>` : 'پشتیبانی'} پیام دهید.</p>
      </div>
    </div>
  </details>

  <footer class="foot">
    <div class="foot-row">
      <span>${esc(b.footerText || brandName)}</span>
      ${supportUrl ? `<span>·</span><a href="${esc(supportUrl)}" target="_blank" rel="noopener">پشتیبانی تلگرام</a>` : ''}
    </div>
    <div class="foot-row">
      <span>آخرین به‌روزرسانی: <span id="upd">همین حالا</span></span>
      ${overrideBranding ? '' : '<button type="button" class="upd-btn" id="manualUpdBtn">بروزرسانی</button>'}
    </div>
  </footer>
</main>

<div class="modal" id="modal" role="dialog" aria-modal="true" aria-label="کد QR">
  <div class="modal-box">
    <div id="qrWrap"></div>
    <div id="qrCap" style="font-size:14px;font-weight:600"></div>
    <button type="button" class="btn btn-soft" style="width:100%" data-close>بستن</button>
  </div>
</div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>

<script>
(function(){
  var infoUrl = ${JSON.stringify(infoUrl)};
  var qrApi = ${JSON.stringify(qrBase)};
  var isPreview = ${overrideBranding ? 'true' : 'false'};
  var RING_C = ${C.toFixed(1)};
  var OS_APPS = ${JSON.stringify(osApps)};
  var $ = function(id){ return document.getElementById(id); };
  var toastT = null;
  function toast(msg){
    var t = $('toast'); if (!t) return;
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function(){ t.classList.remove('on'); }, 3000);
  }
  function legacyCopy(text){
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.focus(); ta.select();
    try { document.execCommand('copy'); toast('لینک کپی شد. حالا برنامه را باز کنید و آن را اضافه کنید.'); }
    catch(e) { toast('مشکلی پیش آمد. لینک را دستی انتخاب و کپی کنید.'); }
    document.body.removeChild(ta);
  }
  function copyText(text){
    if (!text) return;
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text)
        .then(function(){ toast('لینک کپی شد. حالا برنامه را باز کنید و آن را اضافه کنید.'); })
        .catch(function(){ legacyCopy(text); });
    } else legacyCopy(text);
  }
  function detectOs(){
    var ua = (navigator.userAgent || '').toLowerCase();
    if (/iphone|ipad|ipod/.test(ua)) return 'ios';
    if (/android/.test(ua)) return 'android';
    if (/mac os|macintosh/.test(ua)) return 'mac';
    if (/linux/.test(ua)) return 'linux';
    return 'windows';
  }
  function applyOs(k){
    var info = OS_APPS[k] || OS_APPS.android;
    document.querySelectorAll('#osRow .os-btn').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-os') === k); });
    if ($('stepAppTitle')) $('stepAppTitle').textContent = 'نصب برنامه ' + info.app;
    if ($('stepAppHint')) $('stepAppHint').textContent = info.hint;
    if ($('stepInstallBtn')) $('stepInstallBtn').href = info.install;
    if ($('addToAppBtn')) { $('addToAppBtn').href = info.deeplink; $('addToAppBtn').textContent = 'افزودن به ' + info.app; }
    if ($('copySubBtn')) $('copySubBtn').setAttribute('data-copy', info.copyUrl);
    if ($('altAppLink') && info.alt) { $('altAppLink').href = info.alt.href; $('altAppLink').textContent = info.alt.name; }
  }
  applyOs(detectOs());
  document.addEventListener('click', function(e){
    var osb = e.target.closest && e.target.closest('[data-os]');
    if (osb) { applyOs(osb.getAttribute('data-os')); return; }
    var cp = e.target.closest && e.target.closest('[data-copy]');
    if (cp) { copyText(cp.getAttribute('data-copy')); return; }
    var qi = e.target.closest && e.target.closest('[data-qr-img]');
    if (qi) {
      var w = $('qrWrap'); w.innerHTML = '';
      var img = document.createElement('img'); img.alt = 'کد QR'; img.src = qi.getAttribute('data-qr-img'); w.appendChild(img);
      if ($('qrCap')) $('qrCap').textContent = qi.getAttribute('data-qrn') || '';
      $('modal').classList.add('on'); return;
    }
    var qt = e.target.closest && e.target.closest('[data-qr-text]');
    if (qt) {
      var w2 = $('qrWrap'); w2.innerHTML = '';
      var img2 = document.createElement('img'); img2.alt = 'کد QR'; img2.src = qrApi + '?text=' + encodeURIComponent(qt.getAttribute('data-qr-text')); w2.appendChild(img2);
      if ($('qrCap')) $('qrCap').textContent = qt.getAttribute('data-qrn') || '';
      $('modal').classList.add('on'); return;
    }
    if (e.target.closest && e.target.closest('[data-close]')) $('modal').classList.remove('on');
  });
  $('modal').addEventListener('click', function(e){ if (e.target === this) this.classList.remove('on'); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') $('modal').classList.remove('on'); });

  var faD = '۰۱۲۳۴۵۶۷۸۹';
  function toFa(v){ return String(v).replace(/[0-9]/g, function(d){ return faD[d]; }); }
  function fmtByteParts(b){
    b = Number(b) || 0;
    var u = ['بایت', 'کیلوبایت', 'مگابایت', 'گیگابایت', 'ترابایت'], i = 0;
    while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }
    return { num: toFa(i === 0 ? b.toFixed(0) : b.toFixed(b >= 100 ? 0 : b >= 10 ? 1 : 2)), unit: u[i] };
  }
  function fmtBytes(b){ var p = fmtByteParts(b); return p.num + ' ' + p.unit; }
  function paint(u){
    var unlim = !(u.quotaBytes > 0);
    var remPct = unlim ? 100 : Math.min(100, Math.max(0, 100 - (Number(u.percent) || 0)));
    var qTone = unlim ? 'acc' : (u.overQuota ? 'bad' : u.percent >= 80 ? 'warn' : 'ok');
    if ($('quotaRing')) { $('quotaRing').style.strokeDashoffset = (RING_C * (1 - remPct / 100)).toFixed(1); $('quotaRing').setAttribute('class', 'ring-fg ' + qTone); }
    var rp = fmtByteParts(u.remainingBytes);
    if ($('remVal')) $('remVal').textContent = unlim ? 'نامحدود' : rp.num;
    if ($('remUnit')) $('remUnit').textContent = unlim ? 'حجم' : rp.unit;
    if ($('quotaMeta')) $('quotaMeta').textContent = unlim ? 'سقف مصرف ندارد' : ('از مجموع ' + fmtBytes(u.quotaBytes));

    var hasDays = typeof u.daysLeft === 'number' && u.daysLeft >= 0;
    var dPct = hasDays ? Math.max(0, Math.min(100, (u.daysLeft / 30) * 100)) : 100;
    var dTone = !hasDays ? 'acc' : (u.daysLeft <= 0 ? 'bad' : u.daysLeft <= 7 ? 'warn' : 'ok');
    if ($('daysRing')) { $('daysRing').style.strokeDashoffset = (RING_C * (1 - dPct / 100)).toFixed(1); $('daysRing').setAttribute('class', 'ring-fg ' + dTone); }
    var isHrs = hasDays && u.hoursLeft > 0 && u.hoursLeft < 24;
    if ($('daysVal')) $('daysVal').textContent = hasDays ? (isHrs ? toFa(u.hoursLeft) : toFa(u.daysLeft)) : '∞';
    if ($('daysUnit')) $('daysUnit').textContent = hasDays ? (isHrs ? 'ساعت' : 'روز') : 'نامحدود';
    if ($('daysMeta')) $('daysMeta').textContent = u.expiresAtJalaliLong || 'بدون تاریخ انقضا';

    var bTone = 'ok', bTxt = 'فعال';
    if (!u.enabled) { bTone = 'bad'; bTxt = 'غیرفعال'; }
    else if (u.expired) { bTone = 'bad'; bTxt = 'منقضی شده'; }
    else if (u.overQuota) { bTone = 'bad'; bTxt = 'حجم تمام شده'; }
    else if (hasDays && u.daysLeft <= 7) { bTone = 'warn'; bTxt = 'نزدیک انقضا'; }
    else if (!unlim && u.percent >= 80) { bTone = 'warn'; bTxt = 'حجم رو به اتمام'; }
    if ($('stateBadge')) $('stateBadge').className = 'badge ' + bTone;
    if ($('stateBadgeTxt')) $('stateBadgeTxt').textContent = bTxt;

    var wMsg = !u.enabled ? 'دسترسی این اشتراک موقتاً غیرفعال است. در صورت نیاز با پشتیبانی پیام دهید.'
      : u.expired ? 'مهلت اشتراک شما به پایان رسیده است. برای تمدید با ما در تماس باشید.'
      : u.overQuota ? 'حجم اشتراک شما به پایان رسیده است. برای ادامه استفاده، اشتراک خود را تمدید کنید.'
      : (!unlim && u.percent >= 80) ? ('کمتر از ' + toFa(Math.max(0, Math.round(100 - u.percent))) + '٪ از حجم شما باقی مانده است.')
      : (hasDays && u.daysLeft <= 7) ? ('تنها ' + ((u.hoursLeft > 0 && u.hoursLeft < 24) ? toFa(u.hoursLeft) + ' ساعت' : toFa(u.daysLeft) + ' روز') + ' تا پایان اشتراک باقی مانده است.')
      : '';
    if ($('warnBanner') && $('warnBannerTxt')) {
      $('warnBanner').hidden = !wMsg;
      $('warnBanner').className = 'alert ' + (u.active ? 'warn' : 'bad');
      $('warnBannerTxt').textContent = wMsg;
    }
    if ($('connectCard')) $('connectCard').hidden = !u.active;
    if ($('upd')) $('upd').textContent = new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
  }
  function tick(){
    if (isPreview) return;
    fetch(infoUrl, { cache: 'no-store' })
      .then(function(r){ return r.json(); })
      .then(function(j){ if (j && j.ok && j.user) paint(j.user); })
      .catch(function(){ toast('مشکلی پیش آمد. اتصال اینترنت را بررسی کنید و دوباره تلاش کنید.'); });
  }
  if (!isPreview) {
    if ($('manualUpdBtn')) $('manualUpdBtn').addEventListener('click', function(){ tick(); toast('وضعیت اشتراک به‌روزرسانی شد.'); });
    setInterval(tick, 20000);
    document.addEventListener('visibilitychange', function(){ if (!document.hidden) tick(); });
  }
})();
</script></body></html>`;
  };




  // --- Public per-user subscription endpoints (token in the URL, no panel login) ---
  const bkUserSubPaths = [
    '/sub/:token',
    '/sub/:token/raw',
    '/sub/:token/base64',
    '/sub/:token/compat',
    `/${panelPath}/sub/:token`,
    `/${panelPath}/sub/:token/raw`,
    `/${panelPath}/sub/:token/base64`,
    `/${panelPath}/sub/:token/compat`
  ];
  app.get(bkUserSubPaths, async (req, res) => {
    await bkWarmLocation(req);
    const user = bkFindUser(req);
    if (!user) return res.status(404).type('text/plain').send('Subscription not found');
    if (bkUserBlocked(user)) {
      bkApplySubHeaders(res, user, req, user.name || 'AZ', 'txt');
      return res.status(200).type('text/plain').send('# Subscription inactive (expired, disabled or quota reached).');
    }
    const p = String(req.path || '');
    const mode = p.endsWith('/compat') ? 'compat' : (p.endsWith('/raw') ? 'raw' : 'base64');
    return bkSubResponse(req, res, user, mode);
  });

  app.get(['/sub/:token/clash', '/sub/:token/clash.yaml', `/${panelPath}/sub/:token/clash`, `/${panelPath}/sub/:token/clash.yaml`], async (req, res) => {
    await bkWarmLocation(req);
    const user = bkFindUser(req);
    if (!user) return res.status(404).type('text/plain').send('Subscription not found');
    if (bkUserBlocked(user)) {
      bkApplySubHeaders(res, user, req, user.name || 'AZ', 'yaml');
      return res.status(200).type('text/plain').send('# Subscription inactive.');
    }
    const lg = bkUserLinkGen(req, user);
    const nodes = bkLiveNodes(lg.getAllNodes({ compat: 'full', allowLocalHostLinks: true }), user);
    bkApplySubHeaders(res, user, req, user.name || 'AZ', 'yaml');
    if (req.query.download === '1') res.setHeader('Content-Disposition', bkContentDisposition(user.name || 'AZ', 'yaml').replace('inline;', 'attachment;'));
    res.setHeader('Content-Type', 'text/yaml; charset=utf-8');
    const yaml = lg.buildClashMetaYaml(nodes);
    if (bkSendCached(req, res, user, 'clash', yaml)) return;
    res.send(yaml);
  });

  app.get(['/sub/:token/sb', '/sub/:token/sb/raw', `/${panelPath}/sub/:token/sb`, `/${panelPath}/sub/:token/sb/raw`], async (req, res) => {
    await bkWarmLocation(req);
    const user = bkFindUser(req);
    if (!user) return res.status(404).type('text/plain').send('Subscription not found');
    if (bkUserBlocked(user)) {
      bkApplySubHeaders(res, user, req, user.name || 'AZ', 'json');
      return res.status(200).type('application/json').send('{"error":"subscription inactive"}');
    }
    const lg = bkUserLinkGen(req, user);
    const nodes = bkLiveNodes(lg.getAllNodes({ compat: 'full', allowLocalHostLinks: true }), user);
    bkApplySubHeaders(res, user, req, user.name || 'AZ', 'json');
    if (req.query.download === '1') res.setHeader('Content-Disposition', bkContentDisposition(user.name || 'AZ', 'json').replace('inline;', 'attachment;'));
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    const sbJson = lg.buildSingBoxClientJson(nodes);
    if (bkSendCached(req, res, user, 'sb', sbJson)) return;
    res.send(sbJson);
  });

  app.get(['/sub/:token/xray', '/sub/:token/xray.json', `/${panelPath}/sub/:token/xray`, `/${panelPath}/sub/:token/xray.json`], async (req, res) => {
    await bkWarmLocation(req);
    const user = bkFindUser(req);
    if (!user) return res.status(404).type('text/plain').send('Subscription not found');
    if (bkUserBlocked(user)) {
      bkApplySubHeaders(res, user, req, (user.name || 'AZ') + '-xray', 'json');
      return res.status(200).type('application/json').send('{"error":"subscription inactive"}');
    }
    const lg = bkUserLinkGen(req, user);
    const nodes = bkLiveNodes(lg.getAllNodes({ compat: 'full', allowLocalHostLinks: true }), user);
    bkApplySubHeaders(res, user, req, (user.name || 'AZ') + '-xray', 'json');
    if (req.query.download === '1') res.setHeader('Content-Disposition', bkContentDisposition((user.name || 'AZ') + '-xray', 'json').replace('inline;', 'attachment;'));
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    const xrayJson = lg.buildXrayClientJson(nodes);
    if (bkSendCached(req, res, user, 'xray', xrayJson)) return;
    res.send(xrayJson);
  });

  // Local offline SVG QR endpoint for subscriber page (zero external leakage!)
  app.get(['/sub/:token/qr', `/${panelPath}/sub/:token/qr`], (req, res) => {
    const user = bkFindUser(req);
    if (!user) return res.status(404).type('text/plain').send('Not found');
    const origin = bkOrigin(req);
    let text = String(req.query.text || '').trim();
    if (!text) {
      const f = String(req.query.format || 'base64').toLowerCase();
      if (f === 'clash') text = `${origin}/sub/${user.token}/clash`;
      else if (f === 'sb') text = `${origin}/sub/${user.token}/sb`;
      else if (f === 'xray') text = `${origin}/sub/${user.token}/xray`;
      else if (f === 'page') text = `${origin}/u/${user.token}`;
      else text = `${origin}/sub/${user.token}`;
    }
    const svg = BkQr.toSvg(text, 240, '#0f172a', '#ffffff');
    if (!svg) return res.status(400).type('text/plain').send('QR payload too large');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=60');
    res.send(svg);
  });

  app.get(['/sub/:token/info', `/${panelPath}/sub/:token/info`], (req, res) => {
    const user = bkFindUser(req);
    if (!user) return res.status(404).json({ ok: false, error: 'not found' });
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'no-store');
    res.json({ ok: true, user: BkUsers.getPublic(user.id, bkOrigin(req)) });
  });

  // --- Personal user portal (usage + expiry + QR codes + live branding) ---
  app.get(['/u/:token', `/${panelPath}/u/:token`], async (req, res) => {
    await bkWarmLocation(req);
    const user = bkFindUser(req);
    res.setHeader('Cache-Control', 'no-store');
    if (!user) { res.status(404).type('text/html; charset=utf-8').send('<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><body style="background:#0a0b0d;color:#eee;font-family:Tahoma,sans-serif;padding:48px;text-align:center">لینک اشتراک پیدا نشد.</body></html>'); return; }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(bkUserPage(req, user));
  });

  // --- Live subscriber page preview for Admin Panel Branding editor ---
  app.get([`/${panelPath}/sub-preview`, '/sub-preview'], bkSessionOnly, (req, res) => {
    const owner = BkUsers.byUuid(stateManager.state.uuid) || BkUsers.list()[0] || {
      id: 'preview', name: 'نمونه کاربر', uuid: stateManager.state.uuid, token: 'preview-token', uid: 'preview',
      quotaBytes: 50 * 1073741824, usedUp: 4 * 1073741824, usedDown: 12 * 1073741824,
      expiresAt: Date.now() + 21 * 86400000, enabled: true, note: 'پلن اختصاصی', lastOnline: Date.now()
    };
    const q = req.query || {};
    const ov = {};
    for (const k of ['brandName', 'subPageTitle', 'subPageSubtitle', 'subTitleTemplate', 'remarkTemplate', 'nodePrefix', 'subAnnouncement', 'subAnnouncementTone', 'channelUrl', 'channelLabel', 'supportUrl', 'logoText', 'logoUrl', 'footerText', 'subTheme', 'subAccent', 'subCardStyle', 'defaultSubTab', 'customNotice']) {
      if (q[k] !== undefined) ov[k] = String(q[k]);
    }
    for (const k of ['showGauges', 'showStats', 'showConfigs', 'showApps', 'showOneClickImport', 'showQrInline', 'showSupportBtn', 'showNodeLatency', 'useLiveRemark']) {
      if (q[k] !== undefined) ov[k] = q[k] === '1' || q[k] === 'true';
    }
    if (q.nodeNames) {
      try {
        const parsed = JSON.parse(String(q.nodeNames));
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ov.nodeNames = parsed;
      } catch (_) {}
    }
    if (q.hiddenApps !== undefined) {
      ov.hiddenApps = String(q.hiddenApps).split(',').map((x) => x.trim().toLowerCase()).filter((x) => BkSettings.ALLOWED_APPS.includes(x));
    }
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(bkUserPage(req, owner, ov));
  });

  // --- Management API (panel session only) ---
  const bkUsersApi = (handler, bodyLimit) => [bkSessionOnly, bkSameOrigin, express.json({ limit: bodyLimit || '64kb' }), handler];
  const bkMeteringInfo = () => (typeof panelHooks.getMeteringStatus === 'function'
    ? panelHooks.getMeteringStatus()
    : { singboxClash: false, xrayStats: false });
  const bkListPayload = (req) => ({
    ok: true,
    users: BkUsers.snapshot(bkOrigin(req)),
    totals: BkUsers.totals(),
    metering: bkMeteringInfo(),
    persisted: BkUsers.persisted(),
    file: BkUsers.file() ? path.basename(BkUsers.file()) : ''
  });
  // BK_USERS_APPLIED: on any change, cut stale sockets and reload the engines (all protocols).
  const bkNotify = () => {
    try {
      const r = BkUsers.enforce();
      if (!r.changed) return;
      if (typeof onUsersChanged === 'function') onUsersChanged();
    } catch (err) { Logger.warn('Engine reload after user change failed: ' + err.message); }
  };

  // Keep the user API strict: silently converting malformed limits to zero
  // makes a typo look like an unlimited subscription. Accepts Persian/Arabic digits.
  const bkUserNumber = (value, fallback) => {
    if (value === undefined || value === null) return fallback;
    const raw = BkCalendar.normalizeDigits(String(value)).trim();
    if (!raw) return fallback;
    const n = Number(raw);
    return Number.isFinite(n) && n >= 0 ? n : null;
  };
  const bkUserExpiry = (value) => {
    if (value === undefined || value === null) return 0;
    if (typeof value === 'number') return Number.isFinite(value) && value >= 0 ? Math.floor(value) : null;
    const raw = String(value).trim();
    if (!raw) return 0;
    const ms = bkParseExpiry(raw);
    return Number.isFinite(ms) && ms > 0 ? ms : null;
  };

  app.get([`/${panelPath}/api/users`, '/api/users'], bkSessionOnly, (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json(bkListPayload(req));
  });

  app.post([`/${panelPath}/api/users/create`, '/api/users/create'], ...bkUsersApi((req, res) => {
    const b = req.body || {};
    const name = String(b.name || '').trim();
    const quotaGb = bkUserNumber(b.quotaGb, 0);
    let expiresAt = bkUserExpiry(b.expiry);
    if (!name) return res.status(400).json({ ok: false, error: 'نام کاربر الزامی است' });
    if (quotaGb === null) return res.status(400).json({ ok: false, error: 'حجم کاربر نامعتبر است' });
    if (expiresAt === null) return res.status(400).json({ ok: false, error: 'تاریخ انقضا نامعتبر است' });
    if (!expiresAt && b.durationDays !== undefined) {
      const dd = bkUserNumber(b.durationDays, 0);
      if (dd === null) return res.status(400).json({ ok: false, error: 'مدت اشتراک نامعتبر است' });
      if (dd > 0) expiresAt = Date.now() + Math.round(dd * 86400000);
    }
    const u = BkUsers.create({
      name,
      quotaGB: quotaGb,
      expiresAt,
      note: b.note,
      subName: b.subName,
      nodePrefix: b.nodePrefix,
      enabled: b.enabled !== undefined ? !!b.enabled : true
    });
    Logger.info(`User created: ${u.name} (${u.id})`);
    bkNotify();
    res.json({ ok: true, user: BkUsers.getPublic(u.id, bkOrigin(req)), totals: BkUsers.totals(), metering: bkMeteringInfo() });
  }));

  app.post([`/${panelPath}/api/users/update`, '/api/users/update'], ...bkUsersApi((req, res) => {
    const b = req.body || {};
    const targetId = String(b.id || '');
    const current = BkUsers.get(targetId);
    if (!current) return res.status(404).json({ ok: false, error: 'user not found' });
    const patch = {};
    if (b.name !== undefined) {
      if (!String(b.name || '').trim()) return res.status(400).json({ ok: false, error: 'نام کاربر الزامی است' });
      patch.name = b.name;
    }
    if (b.note !== undefined) patch.note = b.note;
    if (b.subName !== undefined) patch.subName = b.subName;
    if (b.nodePrefix !== undefined) patch.nodePrefix = b.nodePrefix;
    if (b.quotaGb !== undefined) {
      const quotaGb = bkUserNumber(b.quotaGb, 0);
      if (quotaGb === null) return res.status(400).json({ ok: false, error: 'حجم کاربر نامعتبر است' });
      patch.quotaGB = quotaGb;
    }
    if (b.addQuotaGb !== undefined) {
      const addQuotaGb = bkUserNumber(b.addQuotaGb, 0);
      if (addQuotaGb === null) return res.status(400).json({ ok: false, error: 'حجم افزایشی نامعتبر است' });
      patch.addQuotaGB = addQuotaGb;
    }
    if (b.extendDays !== undefined) {
      const extendDays = bkUserNumber(b.extendDays, 0);
      if (extendDays === null) return res.status(400).json({ ok: false, error: 'مدت افزایشی نامعتبر است' });
      if (extendDays > 0) patch.extendDays = extendDays;
    }
    if (b.expiry !== undefined) {
      const expiresAt = bkUserExpiry(b.expiry);
      if (expiresAt === null) return res.status(400).json({ ok: false, error: 'تاریخ انقضا نامعتبر است' });
      patch.expiresAt = expiresAt;
    }
    if (b.enabled !== undefined) {
      if (current.uuid === BkUsers.ownerUuid() && !b.enabled) {
        return res.status(400).json({ ok: false, error: 'مالک اصلی قابل غیرفعال‌سازی نیست' });
      }
      patch.enabled = !!b.enabled;
    }
    if (b.resetUsage === true) patch.resetUsage = true;
    const u = BkUsers.update(targetId, patch);
    if (!u) return res.status(404).json({ ok: false, error: 'user not found' });
    bkNotify();
    res.json({ ok: true, user: BkUsers.getPublic(u.id, bkOrigin(req)), totals: BkUsers.totals(), metering: bkMeteringInfo() });
  }));

  app.post([`/${panelPath}/api/users/delete`, '/api/users/delete'], ...bkUsersApi((req, res) => {
    const id = String((req.body || {}).id || '');
    const u = BkUsers.get(id);
    if (u && u.uuid === BkUsers.ownerUuid()) return res.status(400).json({ ok: false, error: 'owner cannot be deleted' });
    const ok = BkUsers.remove(id);
    bkNotify();
    res.json({ ok, totals: BkUsers.totals() });
  }));

  app.post([`/${panelPath}/api/users/reset`, '/api/users/reset'], ...bkUsersApi((req, res) => {
    const u = BkUsers.resetUsage(String((req.body || {}).id || ''));
    if (!u) return res.status(404).json({ ok: false, error: 'user not found' });
    bkNotify();
    res.json({ ok: true, user: BkUsers.getPublic(u.id, bkOrigin(req)), totals: BkUsers.totals() });
  }));

  app.post([`/${panelPath}/api/users/rotate`, '/api/users/rotate'], ...bkUsersApi((req, res) => {
    const id = String((req.body || {}).id || '');
    const current = BkUsers.get(id);
    if (current && current.uuid === BkUsers.ownerUuid()) return res.status(400).json({ ok: false, error: 'رمز مالک اصلی قابل چرخش نیست' });
    const u = BkUsers.rotate(id);
    if (!u) return res.status(404).json({ ok: false, error: 'user not found' });
    bkNotify();
    res.json({ ok: true, user: BkUsers.getPublic(u.id, bkOrigin(req)), totals: BkUsers.totals() });
  }));

  // Force-disconnect a user right now (all live sessions across every engine) without touching their record.
  app.post([`/${panelPath}/api/users/kick`, '/api/users/kick'], ...bkUsersApi((req, res) => {
    const u = BkUsers.get(String((req.body || {}).id || ''));
    if (!u) return res.status(404).json({ ok: false, error: 'user not found' });
    const n = BkUsers.cut(u.uid);
    res.json({ ok: true, cut: n, totals: BkUsers.totals() });
  }));

  // Atomic batch actions: single disk write & single engine reload for N users.
  app.post([`/${panelPath}/api/users/bulk`, '/api/users/bulk'], ...bkUsersApi((req, res) => {
    const b = req.body || {};
    const action = String(b.action || '').trim();
    const ids = Array.isArray(b.ids) ? b.ids.map((x) => String(x || '')).filter(Boolean) : [];
    const allowed = new Set(['enable', 'disable', 'kick', 'reset', 'delete', 'addQuota', 'extendDays']);
    if (!allowed.has(action)) return res.status(400).json({ ok: false, error: 'عملیات گروهی نامعتبر است' });
    if (!ids.length) return res.status(400).json({ ok: false, error: 'هیچ کاربری انتخاب نشده است' });
    let val = 0;
    if (action === 'addQuota' || action === 'extendDays') {
      val = bkUserNumber(b.value, null);
      if (val === null || val <= 0) return res.status(400).json({ ok: false, error: 'مقدار عددی نامعتبر است' });
    }
    const result = BkUsers.bulk(ids, action, val);
    bkNotify();
    res.json(Object.assign({ ok: true }, result, { totals: BkUsers.totals() }));
  }));

  // Restore / bulk-import users from exported JSON backup.
  app.post([`/${panelPath}/api/users/import`, '/api/users/import'], ...bkUsersApi((req, res) => {
    const b = req.body || {};
    const list = Array.isArray(b.users) ? b.users : (Array.isArray(b) ? b : null);
    if (!list) return res.status(400).json({ ok: false, error: 'ساختار فایل پشتیبان نامعتبر است' });
    if (list.length > 2000) return res.status(400).json({ ok: false, error: 'حداکثر ۲۰۰۰ کاربر در هر بار واردسازی مجاز است' });
    const mode = b.mode === 'merge' ? 'merge' : 'skip';
    const result = BkUsers.importUsers(list, mode);
    bkNotify();
    res.json(Object.assign({ ok: true }, result, { totals: BkUsers.totals() }));
  }, '512kb'));

  // Export all users as JSON or CSV (for backup / migration).
  app.get([`/${panelPath}/api/users/export`, '/api/users/export'], bkSessionOnly, (req, res) => {
    const fmt = String(req.query.format || 'json').toLowerCase();
    const list = BkUsers.snapshot(bkOrigin(req));
    res.setHeader('Cache-Control', 'no-store');
    if (fmt === 'csv') {
      const head = ['name', 'uuid', 'token', 'uid', 'quotaGB', 'usedGB', 'expiresAtJalali', 'active', 'note', 'enabled', 'usedUpBytes', 'usedDownBytes', 'expiresAtIso', 'subName', 'nodePrefix', 'status', 'createdAtJalali', 'lastOnline'];
      const csvCell = (v) => {
        let s = String(v == null ? '' : v);
        if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
        return `"${s.replace(/"/g, '""')}"`;
      };
      const rows = list.map((u) => [
        u.name, u.uuid, u.token, u.uid, u.quotaGb, (u.usedBytes / 1073741824).toFixed(2),
        u.expiresAtJalali, u.active ? 'yes' : 'no', u.note,
        u.enabled ? 'yes' : 'no', u.usedUp, u.usedDown, u.expiresAtIso,
        u.subName, u.nodePrefix, u.status, u.createdAtJalali, u.lastOnline ? new Date(u.lastOnline).toISOString() : ''
      ].map(csvCell).join(','));
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="az-users.csv"');
      return res.send('\ufeff' + head.join(',') + '\n' + rows.join('\n'));
    }
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="az-users.json"');
    res.send(JSON.stringify({ exportedAt: new Date().toISOString(), totals: BkUsers.totals(), users: list }, null, 2));
  });

  // ===== BK_HEALTH_APPLIED: engine/host health + a REAL per-config self-test =====
  // The health view answers the only two questions that matter in practice:
  //   "is this server able to serve anything at all?" and
  //   "does the config I am about to hand out actually connect?"
  // The second one is answered by starting the shipped sing-box binary as a CLIENT against
  // the panel's own public port and fetching a URL through it, so the probe exercises the
  // exact chain a user's app will use (router -> TLS/Reality -> inbound -> outbound).
  const bkHealthCtx = (req) => {
    const host = getRequestHost(req);
    return {
      config,
      stateManager,
      engines: engineStatusGetter ? engineStatusGetter() : {},
      versions: typeof panelHooks.getVersions === 'function' ? panelHooks.getVersions() : {},
      host,
      linkGen: new LinkGenerator(config, stateManager.state, host)
    };
  };

  app.get([`/${panelPath}/api/health`, '/api/health'], bkSessionOnly, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const snap = await bkHealthSnapshot(bkHealthCtx(req));
      const quality = bkQualitySummary(req);
      if (!quality.reality) {
        snap.warnings.push('هیچ کانفیگ Reality فعال نیست؛ مقاوم‌ترین گزینه روی اپراتورهای ایران خاموش است.');
      }
      if (quality.plaintext) {
        snap.warnings.push(quality.plaintext + ' کانفیگ بدون رمزنگاری لایهٔ انتقال صادر می‌شود (EXPORT_PLAINTEXT / encryptedOnly غیرفعال است).');
      }
      snap.advisories = [];
      const bkPublicPort = Number(config.publicPort) || 0;
      const bkOnEdge = typeof bkOnEdgeHost === 'function' ? bkOnEdgeHost() : false;
      if (!bkOnEdge && bkPublicPort && bkPublicPort !== 443 && bkPublicPort !== 80) {
        snap.advisories.push('پورت عمومی ' + bkPublicPort + ' است؛ برای بیشترین سازگاری با اپراتورهای موبایل پورت ۴۴۳ را تنظیم کن (PORT=443).');
      }
      snap.ok = snap.warnings.length === 0;
      res.json(Object.assign({ ok: true }, snap, {
        reality: bkRealityTargets(config),
        quality,
        system: bkSystemStats(),
        probeAt: snap.checks.lastProbe.at,
        probeBusy: snap.checks.lastProbe.busy,
        probeError: snap.checks.lastProbe.error,
        results: snap.checks.lastProbe.results
      }));
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  // What the panel will actually export - the number a user sees in the subscription.
  const bkQualitySummary = (req) => {
    try {
      const host = config.forceHost || getRequestHost(req) || stateManager.state.publicHost || '127.0.0.1';
      const lg = new LinkGenerator(config, stateManager.state, host);
      const nodes = lg.getAllNodes({ compat: 'full', allowLocalHostLinks: true });
      return {
        total: nodes.length,
        reality: nodes.filter((n) => /REALITY/.test(String(n.type))).length,
        tls: nodes.filter((n) => /TLS/.test(String(n.type))).length,
        plaintext: nodes.filter((n) => !/REALITY|TLS/.test(String(n.type)) && !n.custom).length,
        custom: nodes.filter((n) => !!n.custom).length
      };
    } catch (_) {
      return { total: 0, reality: 0, tls: 0, plaintext: 0, custom: 0 };
    }
  };

  app.post([`/${panelPath}/api/health/test`, '/api/health/test'], bkSessionOnly, bkSameOrigin, express.json({ limit: '8kb' }), async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const ctx = bkHealthCtx(req);
      const allowLocal = Boolean(config.allowLocalHostLinks || ctx.host === '127.0.0.1');
      const nodes = ctx.linkGen.getAllNodes({ compat: 'full', allowLocalHostLinks: allowLocal });
      if (!nodes.length) return res.json({ ok: true, at: Date.now(), results: [], note: 'no exported configs' });
      bkHealthState.probeBusy = true;
      const results = await bkTestNodes(nodes, {
        singboxBin: config.paths && config.paths.singboxBin,
        xrayBin: config.paths && config.paths.xrayBin,
        publicPort: Number(config.publicPort) || 8080,
        timeoutMs: 7000,
        concurrency: 2,
        limit: 24
      });
      bkHealthState.probeBusy = false;
      bkHealthState.probeAt = Date.now();
      bkHealthState.probeResults = results;
      bkHealthState.probeError = '';
      res.json({ ok: true, at: bkHealthState.probeAt, count: results.length, results });
    } catch (err) {
      bkHealthState.probeBusy = false;
      bkHealthState.probeError = err.message;
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  // ===== NEW MANAGEMENT APIs (Settings, Protocols, Branding, Logs, System, Backup, QR, Auth) =====
  const bkRefreshStateLinks = (req) => {
    try {
      const host = getRequestHost(req);
      const lg = bkApplyUid(new LinkGenerator(config, stateManager.state, host), BkUsers.ownerUid());
      const compatNodes = lg.getAllNodes({ compat: 'v2ray', allowLocalHostLinks: Boolean(config.allowLocalHostLinks) });
      const allNodes = lg.getAllNodes({ compat: 'full', allowLocalHostLinks: true });
      stateManager.setLinks(
        compatNodes.map((n) => n.uri),
        lg.buildClashMetaYaml(allNodes),
        lg.buildSingBoxClientJson(allNodes),
        lg.buildXrayClientJson(allNodes)
      );
      return allNodes.length;
    } catch (err) {
      Logger.warn('Link refresh failed: ' + err.message);
      return 0;
    }
  };

  app.get([`/${panelPath}/api/settings`, '/api/settings'], bkSessionOnly, (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      settings: BkSettings.get(),
      defaults: BkSettings.defaults(config),
      persisted: BkSettings.persisted(),
      isEdgeHost: bkOnEdgeHost(),
      publicPort: config.publicPort,
      domain: config.domain || '',
      paths: bkPaths(),
      reality: {
        publicKey: stateManager.state.realityPublicKey || '',
        shortIds: stateManager.state.realityShortIds || [],
        targets: bkRealityTargets(config)
      },
      options: {
        fingerprints: BkSettings.ALLOWED_FP,
        realityFingerprints: BkSettings.ALLOWED_REALITY_FP,
        xhttpModes: BkSettings.ALLOWED_XHTTP_MODES,
        subThemes: BkSettings.ALLOWED_SUB_THEMES,
        cardStyles: BkSettings.ALLOWED_CARD_STYLES,
        panelAccents: BkSettings.ALLOWED_PANEL_ACCENTS,
        routingModes: BkSettings.ALLOWED_ROUTING,
        dnsModes: BkSettings.ALLOWED_DNS_MODES,
        muxProtocols: BkSettings.ALLOWED_MUX_PROTO,
        apps: BkSettings.ALLOWED_APPS,
        cipherSuites: BkSettings.ALLOWED_CIPHERS
      },
      lockedProtocols: [
        { key: 'shadowsocks', label: 'Shadowsocks (Native)', reason: 'رمز مشترک دارد و قابل قطع برای هر کاربر نیست.' },
        { key: 'shadowTlsVless', label: 'ShadowTLS v3', reason: 'رمز مشترک دارد و قابل قطع برای هر کاربر نیست.' },
        { key: 'ssWs', label: 'Shadowsocks-WS', reason: 'رمز مشترک دارد و قابل قطع برای هر کاربر نیست.' },
        { key: 'hysteria2', label: 'Hysteria2 / TUIC / WireGuard', reason: 'نیازمند پورت UDP اختصاصی است (در پلتفرم‌های تک‌پورت غیرفعال).' }
      ]
    });
  });

  app.post([`/${panelPath}/api/settings/branding`, '/api/settings/branding'], bkSessionOnly, bkSameOrigin, express.json({ limit: '64kb' }), (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const branding = BkSettings.updateBranding(req.body || {});
      BkSettings.applyToConfig(config);
      bkRefreshStateLinks(req);
      Logger.info('Branding & subscription page settings updated from panel.');
      res.json({ ok: true, branding, publicBranding: BkSettings.publicBranding() });
    } catch (err) {
      res.status(400).json({ ok: false, error: err.message });
    }
  });

  app.post([`/${panelPath}/api/settings/protocols`, '/api/settings/protocols'], bkSessionOnly, bkSameOrigin, express.json({ limit: '128kb' }), async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const protocols = BkSettings.updateProtocols(req.body || {});
      BkSettings.applyToConfig(config);
      let engineInfo = { reloaded: false };
      if (typeof panelHooks.onProtocolsChanged === 'function') {
        engineInfo = (await panelHooks.onProtocolsChanged(protocols)) || { reloaded: true };
      } else if (typeof onUsersChanged === 'function') {
        onUsersChanged();
        engineInfo = { reloaded: true };
      }
      const nodeCount = bkRefreshStateLinks(req);
      Logger.info(`Protocols & config tuning updated from panel (${nodeCount} node(s)).`);
      res.json({
        ok: true,
        protocols,
        nodeCount,
        engine: engineInfo,
        reality: {
          publicKey: stateManager.state.realityPublicKey || '',
          shortIds: stateManager.state.realityShortIds || [],
          targets: bkRealityTargets(config)
        }
      });
    } catch (err) {
      res.status(400).json({ ok: false, error: err.message });
    }
  });

  app.post([`/${panelPath}/api/settings/reset`, '/api/settings/reset'], bkSessionOnly, bkSameOrigin, express.json({ limit: '4kb' }), async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const sec = String((req.body || {}).section || 'all');
      if (!['branding', 'protocols', 'all'].includes(sec)) return res.status(400).json({ ok: false, error: 'invalid section' });
      const settings = BkSettings.resetSection(sec, config);
      let engine = { reloaded: false };
      if (sec !== 'branding' && typeof panelHooks.onProtocolsChanged === 'function') {
        engine = (await panelHooks.onProtocolsChanged(settings.protocols)) || { reloaded: true };
      }
      const nodeCount = bkRefreshStateLinks(req);
      Logger.info(`Settings reset from panel (${sec}; ${nodeCount} node(s)).`);
      res.json({ ok: true, settings, nodeCount, engine });
    } catch (err) {
      Logger.warn('Settings reset failed: ' + err.message);
      res.status(500).json({ ok: false, error: 'بازنشانی تنظیمات انجام نشد.' });
    }
  });

  app.post([`/${panelPath}/api/protocols/regenerate-reality`, '/api/protocols/regenerate-reality'], bkSessionOnly, bkSameOrigin, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      let keys;
      if (typeof panelHooks.regenerateReality === 'function') {
        keys = await panelHooks.regenerateReality();
      } else {
        const kp = crypto.generateKeyPairSync('x25519');
        const priv = kp.privateKey.export({ type: 'pkcs8', format: 'der' }).subarray(-32).toString('base64url');
        const pub = kp.publicKey.export({ type: 'spki', format: 'der' }).subarray(-32).toString('base64url');
        stateManager.setRealityKeys(priv, pub);
        stateManager.state.realityShortIds = [];
        bkRealityShortIds(stateManager.state, bkRealityTargets(config).length);
        stateManager.save();
        keys = { publicKey: pub, shortIds: stateManager.state.realityShortIds };
        if (typeof onUsersChanged === 'function') onUsersChanged();
      }
      bkRefreshStateLinks(req);
      Logger.warn('Reality keypair regenerated from panel.');
      res.json({ ok: true, reality: Object.assign({ targets: bkRealityTargets(config) }, keys) });
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.post([`/${panelPath}/api/protocols/rotate-shortids`, '/api/protocols/rotate-shortids'], bkSessionOnly, bkSameOrigin, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const targets = bkRealityTargets(config);
      const ids = targets.map(() => crypto.randomBytes(4).toString('hex'));
      stateManager.state.realityShortIds = ids;
      stateManager.state.realityShortId = ids[0];
      stateManager.save();
      if (typeof panelHooks.onProtocolsChanged === 'function') await panelHooks.onProtocolsChanged(BkSettings.getProtocols());
      else if (typeof onUsersChanged === 'function') onUsersChanged();
      bkRefreshStateLinks(req);
      Logger.info('Reality shortIds rotated from panel.');
      res.json({ ok: true, shortIds: ids, targets });
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.post([`/${panelPath}/api/protocols/probe-sni`, '/api/protocols/probe-sni'], bkSessionOnly, bkSameOrigin, express.json({ limit: '8kb' }), async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const raw = (req.body || {}).targets;
      const port = Math.max(1, Math.min(65535, parseInt((req.body || {}).port, 10) || 443));
      const list = Array.isArray(raw) && raw.length ? raw.slice(0, 10) : bkRealityTargets(config);
      const results = await Promise.all(list.map((t) => bkProbeSniTarget(t, port, 4500)));
      res.json({ ok: true, port, results });
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.post([`/${panelPath}/api/nodes/rename`, '/api/nodes/rename'], bkSessionOnly, bkSameOrigin, express.json({ limit: '8kb' }), (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const key = String((req.body || {}).key || '').trim().slice(0, 96);
      const name = String((req.body || {}).name == null ? '' : (req.body || {}).name).trim().slice(0, 64);
      if (!key) return res.status(400).json({ ok: false, error: 'کلید کانفیگ نامعتبر است.' });
      const cur = BkSettings.getBranding();
      const map = Object.assign({}, cur.nodeNames || {});
      if (name) map[key] = name;
      else delete map[key];
      const branding = BkSettings.updateBranding({ nodeNames: map });
      bkRefreshStateLinks(req);
      Logger.info(`Node renamed: ${key} -> ${name || '(default)'}`);
      res.json({ ok: true, key, name, nodeNames: branding.nodeNames });
    } catch (err) {
      res.status(400).json({ ok: false, error: err.message });
    }
  });

  app.post([`/${panelPath}/api/nodes/test-one`, '/api/nodes/test-one'], bkSessionOnly, bkSameOrigin, express.json({ limit: '16kb' }), async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const b = req.body || {};
      const targetName = String(b.name || '');
      const targetOrig = String(b.origName || '');
      const targetKey = String(b.key || '');
      const ctx = bkHealthCtx(req);
      const rawNodes = ctx.linkGen.getAllNodes({ compat: 'full', allowLocalHostLinks: true });
      const owner = BkUsers.byUuid(stateManager.state.uuid);
      const liveNodes = owner ? bkLiveNodes(rawNodes, owner) : rawNodes;
      const matchFn = (n) => (targetName && n.name === targetName) || (targetOrig && (n.origName === targetOrig || n.name === targetOrig)) || (targetKey && bkNodeKey(n) === targetKey);
      let node = liveNodes.find(matchFn) || rawNodes.find(matchFn);
      if (!node) {
        // Fallback: strip the live suffix and match the base name
        const norm = (s) => String(s || '').replace(/\s*·\s*[^·]*\|.*$/, '').trim().toLowerCase();
        const want = norm(targetOrig || targetName);
        if (want) node = rawNodes.find((n) => norm(n.name) === want) || liveNodes.find((n) => norm(n.origName || n.name) === want);
      }
      if (!node) return res.status(404).json({ ok: false, error: 'node not found' });
      const result = await bkTestNode(node, {
        singboxBin: config.paths && config.paths.singboxBin,
        xrayBin: config.paths && config.paths.xrayBin,
        publicPort: Number(config.publicPort) || 8080,
        timeoutMs: 7000
      });
      res.json({ ok: true, result });
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.post([`/${panelPath}/api/engines/restart`, '/api/engines/restart'], bkSessionOnly, bkSameOrigin, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      if (typeof panelHooks.restartEngines === 'function') await panelHooks.restartEngines();
      else if (typeof onUsersChanged === 'function') onUsersChanged();
      Logger.info('Engines reloaded from panel.');
      res.json({ ok: true, engines: engineStatusGetter ? engineStatusGetter() : {} });
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  app.get([`/${panelPath}/api/logs`, '/api/logs'], bkSessionOnly, (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const max = parseInt(req.query.lines, 10) || 120;
    res.json({
      ok: true,
      singbox: bkTailLog(config.paths && config.paths.singboxLog, max),
      xray: bkTailLog(config.paths && config.paths.xrayLog, max)
    });
  });

  app.get([`/${panelPath}/api/system`, '/api/system'], bkSessionOnly, (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      ok: true,
      system: bkSystemStats(),
      engines: engineStatusGetter ? engineStatusGetter() : {},
      versions: typeof panelHooks.getVersions === 'function' ? panelHooks.getVersions() : {}
    });
  });

  // ===== Core Updates API (Section 7.1 — admin session + CSRF required) =====
  app.get([`/${panelPath}/api/cores`, '/api/cores'], bkSessionOnly, (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      res.json({ ok: true, ...BkCoreUpdater.status(config, panelHooks) });
    } catch (err) {
      res.status(500).json({ ok: false, error: 'خواندن وضعیت هسته‌ها ناموفق بود: ' + err.message });
    }
  });

  app.post([`/${panelPath}/api/cores/check`, '/api/cores/check'], bkSessionOnly, bkSameOrigin, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const result = await BkCoreUpdater.checkAll({ force: true });
      res.json({ ok: true, check: result, ...BkCoreUpdater.status(config, panelHooks) });
    } catch (err) {
      res.status(502).json({ ok: false, error: 'بررسی نسخه جدید ناموفق بود. اتصال اینترنت سرور را بررسی کنید و دوباره تلاش کنید.' });
    }
  });

  app.post([`/${panelPath}/api/cores/settings`, '/api/cores/settings'], bkSessionOnly, bkSameOrigin, express.json({ limit: '32kb' }), (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const b = req.body || {};
      const out = BkCoreUpdater.updateAutoSettings(b.core, {
        enabled: !!b.enabled,
        windowStart: b.windowStart,
        windowEnd: b.windowEnd
      });
      if (!out.ok) return res.status(400).json(out);
      res.json({ ok: true, ...BkCoreUpdater.status(config, panelHooks) });
    } catch (err) {
      res.status(400).json({ ok: false, error: err.message });
    }
  });

  app.post([`/${panelPath}/api/cores/install`, '/api/cores/install'], bkSessionOnly, bkSameOrigin, express.json({ limit: '32kb' }), async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const b = req.body || {};
    const core = String(b.core || '').trim();
    const version = String(b.version || '').trim();
    if (!BkCoreUpdater.isValidCore(core)) return res.status(400).json({ ok: false, error: 'نام هسته معتبر نیست.' });
    if (!BkCoreUpdater.isValidVersion(version)) return res.status(400).json({ ok: false, error: 'شماره نسخه معتبر نیست.' });
    if (BkCoreUpdater.isBusy()) return res.status(409).json({ ok: false, error: 'یک به‌روزرسانی دیگر در حال اجراست. پس از پایان دوباره تلاش کنید.' });
    // Start async so UI can poll progress immediately; return 202 Accepted.
    BkCoreUpdater.install(core, version, { trigger: 'manual' }).catch(() => {});
    res.status(202).json({ ok: true, started: true, ...BkCoreUpdater.status(config, panelHooks) });
  });

  app.get([`/${panelPath}/api/qr`, '/api/qr'], authMiddleware, (req, res) => {
    const text = String(req.query.text || '').trim();
    if (!text) return res.status(400).type('text/plain').send('missing text');
    const svg = BkQr.toSvg(text, 240, '#0f172a', '#ffffff');
    if (!svg) return res.status(400).type('text/plain').send('payload too large');
    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    res.setHeader('Cache-Control', 'private, max-age=300');
    res.send(svg);
  });

  app.get([`/${panelPath}/api/backup`, '/api/backup'], bkSessionOnly, (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="az-backup-${new Date().toISOString().slice(0, 10)}.json"`);
    res.send(JSON.stringify({
      app: 'AZ Panel',
      version: 2,
      exportedAt: new Date().toISOString(),
      settings: BkSettings.get(),
      users: BkUsers.snapshot(bkOrigin(req)),
      traffic: BkTraffic.snapshot()
    }, null, 2));
  });

  app.post([`/${panelPath}/api/backup/restore`, '/api/backup/restore'], bkSessionOnly, bkSameOrigin, express.json({ limit: '256kb' }), async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    try {
      const body = req.body || {};
      const src = body.settings || body;
      if (!src || (!src.branding && !src.protocols)) return res.status(400).json({ ok: false, error: 'فایل بکاپ نامعتبر است.' });
      const settings = BkSettings.restore(src, config);
      if (typeof panelHooks.onProtocolsChanged === 'function') await panelHooks.onProtocolsChanged(settings.protocols);
      bkRefreshStateLinks(req);
      Logger.info('Settings restored from backup.');
      res.json({ ok: true, settings });
    } catch (err) {
      res.status(400).json({ ok: false, error: err.message });
    }
  });

  app.post([`/${panelPath}/api/auth/change-password`, '/api/auth/change-password'], bkSessionOnly, bkSameOrigin, express.json({ limit: '4kb' }), (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const b = req.body || {};
    const cur = String(b.currentPassword || '');
    const next = String(b.newPassword || '');
    const a = bkLoadAuth();
    if (!a.hash || !bkSafeEq(bkHash(cur, a.salt), a.hash)) {
      return res.status(401).json({ ok: false, error: 'رمز فعلی اشتباه است.' });
    }
    if (next.length < 8) {
      return res.status(400).json({ ok: false, error: 'رمز جدید باید حداقل ۸ کاراکتر باشد.' });
    }
    a.salt = crypto.randomBytes(16).toString('hex');
    a.hash = bkHash(next, a.salt);
    a.secret = crypto.randomBytes(32).toString('hex');
    bkSaveAuth(a);
    bkSetSession(req, res, a);
    Logger.info('Panel password changed from settings.');
    res.json({ ok: true });
  });

  app.post([`/${panelPath}/api/auth/rotate-sub-token`, '/api/auth/rotate-sub-token'], bkSessionOnly, bkSameOrigin, (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const a = bkLoadAuth();
    a.subToken = crypto.randomBytes(18).toString('base64url');
    bkSaveAuth(a);
    Logger.warn('Owner SUB_TOKEN rotated from panel.');
    res.json({ ok: true, subToken: a.subToken });
  });

  const server = http.createServer(app);
  server.keepAliveTimeout = 120000;
  server.headersTimeout = 125000;
  // BK_PERF_APPLIED: accept more work before the event loop yields.
  try { server.maxRequestsPerSocket = 0; } catch (_) {}
  server.requestTimeout = 0; // XHTTP stream-up / stream-one requests are long-lived
  server.timeout = 0;
  return { app, server };
}

// --- Module: lib/mux/tcp-router.js ---
// ===== BK_TRAFFIC_APPLIED: per-config traffic meter (bytes counted in the Node proxy layer) =====
const BkTraffic = (() => {
  const KEYS = ['REALITY', 'VLESS-WS', 'VMess-WS', 'Trojan-WS', 'VLESS-XHTTP', 'VLESS-gRPC', 'ShadowTLS-VLESS', 'Shadowsocks-WS', 'Other'];
  const GIB = 1024 * 1024 * 1024;
  const utcDay = (d = new Date()) => d.toISOString().slice(0, 10);
  const utcMonth = (d = new Date()) => d.toISOString().slice(0, 7);
  let file = null; let st = null; let dirty = false; let lastSave = 0; let writable = false;
  const live = { up: 0, down: 0 }; let samples = [];
  // BK_TRAFFIC_HISTORY_APPLIED: 5-minute buckets over 24h. histAcc accumulates the bytes
  // for the bucket currently open; histBucket is that bucket's start timestamp.
  const HIST_STEP = 5 * 60 * 1000;
  const HIST_MAX = 288;
  let histAcc = { up: 0, down: 0 };
  let histBucket = Math.floor(Date.now() / HIST_STEP) * HIST_STEP;
  const active = {};
  const warned = {};
  const fresh = () => ({ v: 1, since: new Date().toISOString(), allTime: {}, day: { key: utcDay(), per: {} }, month: { key: utcMonth(), per: {}, baseBytes: 0 }, history: [] });
  const norm = (label) => (KEYS.includes(label) ? label : 'Other');
  const bump = (bucket, k, up, down) => { const e = bucket[k] || (bucket[k] = { up: 0, down: 0 }); e.up += up; e.down += down; };
  const sum = (per) => { let up = 0; let down = 0; for (const k of Object.keys(per || {})) { up += per[k].up || 0; down += per[k].down || 0; } return { up, down, total: up + down }; };
  const limitBytes = () => { const g = parseFloat(process.env.TRAFFIC_LIMIT_GB || ''); return isFinite(g) && g > 0 ? g * GIB : 0; };
  function roll() {
    if (!st) return;
    const d = utcDay(); const m = utcMonth();
    if (st.day.key !== d) { st.day = { key: d, per: {} }; dirty = true; }
    if (st.month.key !== m) { st.month = { key: m, per: {}, baseBytes: 0 }; dirty = true; for (const k of Object.keys(warned)) delete warned[k]; }
  }
  function save() {
    if (!file || !st) return;
    try {
      const tmp = file + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify(st), 'utf8');
      fs.renameSync(tmp, file);
      dirty = false; lastSave = Date.now(); writable = true;
    } catch (err) { writable = false; if (!warned.save) { warned.save = 1; Logger.warn('Could not save traffic.json: ' + err.message); } }
  }
  function checkLimit() {
    const lim = limitBytes(); if (!lim) return;
    const used = sum(st.month.per).total + (st.month.baseBytes || 0);
    const pct = used / lim * 100;
    if (pct >= 100 && !warned.p100) { warned.p100 = 1; warned.p80 = 1; Logger.warn(`Traffic: 100% of TRAFFIC_LIMIT_GB used this month (estimate).`); }
    else if (pct >= 80 && !warned.p80) { warned.p80 = 1; Logger.warn(`Traffic: 80% of TRAFFIC_LIMIT_GB used this month (estimate).`); }
  }
  function tick() {
    const now = Date.now();
    samples.push({ t: now, up: live.up, down: live.down });
    if (samples.length > 6) samples.shift();

    // close the bucket that just finished and open a new one
    const bucket = Math.floor(now / HIST_STEP) * HIST_STEP;
    if (bucket !== histBucket) {
      if (st) {
        st.history = Array.isArray(st.history) ? st.history : [];
        st.history.push({ t: histBucket, up: histAcc.up, down: histAcc.down });
        while (st.history.length > HIST_MAX) st.history.shift();
        dirty = true;
      }
      histBucket = bucket;
      histAcc = { up: 0, down: 0 };
    }

    roll();
    if (dirty && now - lastSave > 30000) { save(); checkLimit(); }
  }
  return {
    KEYS,
    init(dataDir) {
      file = path.join(dataDir, 'traffic.json');
      try { st = JSON.parse(fs.readFileSync(file, 'utf8')); if (!st || st.v !== 1) st = fresh(); } catch (_) { st = fresh(); }
      st.allTime = st.allTime || {}; st.day = st.day || { key: utcDay(), per: {} }; st.month = st.month || { key: utcMonth(), per: {}, baseBytes: 0 };
      // keep only well-formed points and drop anything older than the window
      st.history = Array.isArray(st.history) ? st.history.filter((p) => p && typeof p.t === 'number') : [];
      if (st.history.length > HIST_MAX) st.history = st.history.slice(-HIST_MAX);
      histBucket = Math.floor(Date.now() / HIST_STEP) * HIST_STEP;
      roll(); save();
      const t = setInterval(tick, 1000); if (t.unref) t.unref();
      process.once('exit', () => { try { save(); } catch (_) {} });
      const lim = limitBytes();
      Logger.info(`Traffic meter: ${file}${lim ? ` (limit ${(lim / GIB).toFixed(2)} GiB/month)` : ''}`);
    },
    add(label, up, down) {
      if (!st || (!up && !down)) return;
      const k = norm(label);
      bump(st.allTime, k, up, down); bump(st.day.per, k, up, down); bump(st.month.per, k, up, down);
      live.up += up; live.down += down; dirty = true;
      histAcc.up += up; histAcc.down += down;
    },
    /** Count bytes of a proxied duplex pair: client->backend = upload, backend->client = download. */
    meter(label, client, backend) {
      const k = norm(label);
      active[k] = (active[k] || 0) + 1;
      let done = false;
      const end = () => { if (!done) { done = true; active[k] = Math.max(0, (active[k] || 1) - 1); } };
      client.on('data', (b) => this.add(k, b.length, 0));
      backend.on('data', (b) => this.add(k, 0, b.length));
      client.once('close', end); backend.once('close', end);
    },
    open(label) { const k = norm(label); active[k] = (active[k] || 0) + 1; let done = false; return () => { if (!done) { done = true; active[k] = Math.max(0, (active[k] || 1) - 1); } }; },
    save,
    reset() { st = fresh(); for (const k of Object.keys(warned)) delete warned[k]; save(); },
    setMonthUsedGB(gb) { roll(); st.month.baseBytes = Math.round(gb * GIB) - sum(st.month.per).total; dirty = true; save(); checkLimit(); },
    snapshot() {
      if (!st) return { ok: false, error: 'not started' };
      roll();
      let upBps = 0; let downBps = 0;
      if (samples.length >= 2) { const a = samples[0]; const b = samples[samples.length - 1]; const dt = (b.t - a.t) / 1000; if (dt > 0) { upBps = (b.up - a.up) / dt; downBps = (b.down - a.down) / dt; } }
      const month = sum(st.month.per); const base = st.month.baseBytes || 0;
      const lim = limitBytes(); const used = month.total + base;
      const n = new Date(); const next = new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth() + 1, 1));
      return {
        ok: true, keys: KEYS, now: n.toISOString(), since: st.since, persisted: writable, file: path.basename(file || ''),
        day: { key: st.day.key, per: st.day.per, ...sum(st.day.per) },
        month: { key: st.month.key, per: st.month.per, ...month, baseBytes: base, used, resetsAt: next.toISOString() },
        allTime: { per: st.allTime, ...sum(st.allTime) },
        live: { upBps, downBps }, active: { ...active },
        // BK_TRAFFIC_HISTORY_APPLIED: the chart series, plus the bucket still in progress
        // so the right-hand edge of the graph moves instead of stopping at the last tick.
        series: {
          step: HIST_STEP,
          points: (st.history || []).slice(-HIST_MAX).concat([{ t: histBucket, up: histAcc.up, down: histAcc.down, open: true }])
        },
        limit: lim ? { bytes: lim, used, remaining: Math.max(0, lim - used), pct: used / lim * 100, level: used >= lim ? 'over' : (used >= lim * 0.8 ? 'warn' : 'ok') } : null
      };
    }
  };
})();

// ===== BK_JALALI_APPLIED: Jalali (Shamsi / Persian) calendar conversion =====
// Pure, dependency-free implementation of the well-known jalaali algorithm.
const BkCalendar = (() => {
  const div = (a, b) => ~~(a / b);
  const mod = (a, b) => a - ~~(a / b) * b;
  const BREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
  const MONTHS_FA = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
  const MONTHS_SHORT_FA = ['فرو', 'ارد', 'خرد', 'تیر', 'مرد', 'شهر', 'مهر', 'آبا', 'آذر', 'دی', 'بهم', 'اسف'];
  const WEEKDAYS_FA = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'];
  const WEEKDAYS_SHORT_FA = ['ی', 'د', 'س', 'چ', 'پ', 'ج', 'ش'];
  const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

  function jalCal(jy) {
    const bl = BREAKS.length;
    const gy = jy + 621;
    let leapJ = -14;
    let jp = BREAKS[0];
    let jm, jump = 0, leap, n;
    if (jy < jp || jy >= BREAKS[bl - 1]) return { leap: 0, gy, march: 20, valid: false };
    for (let i = 1; i < bl; i += 1) {
      jm = BREAKS[i];
      jump = jm - jp;
      if (jy < jm) break;
      leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
      jp = jm;
    }
    n = jy - jp;
    leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
    if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
    const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
    const march = 20 + leapJ - leapG;
    if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
    leap = mod(mod(n + 1, 33) - 1, 4);
    if (leap === -1) leap = 4;
    return { leap, gy, march, valid: true };
  }

  function g2d(gy, gm, gd) {
    let d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4)
      + div(153 * mod(gm + 9, 12) + 2, 5)
      + gd - 34840408;
    d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
    return d;
  }

  function d2g(jdn) {
    let j = 4 * jdn + 139361631;
    j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
    const i = div(mod(j, 1461), 4) * 5 + 308;
    const gd = div(mod(i, 153), 5) + 1;
    const gm = mod(div(i, 153), 12) + 1;
    const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
    return { gy, gm, gd };
  }

  function j2d(jy, jm, jd) {
    const r = jalCal(jy);
    return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
  }

  function d2j(jdn) {
    const gy = d2g(jdn).gy;
    let jy = gy - 621;
    const r = jalCal(jy);
    const jdn1f = g2d(gy, 3, r.march);
    let k = jdn - jdn1f;
    let jm, jd;
    if (k >= 0) {
      if (k <= 185) { jm = 1 + div(k, 31); jd = mod(k, 31) + 1; return { jy, jm, jd }; }
      k -= 186;
    } else {
      jy -= 1; k += 179;
      if (r.leap === 1) k += 1;
    }
    jm = 7 + div(k, 30);
    jd = mod(k, 30) + 1;
    return { jy, jm, jd };
  }

  /** Days in a given Jalali month (1..12). */
  function monthLength(jy, jm) {
    if (jm <= 6) return 31;
    if (jm <= 11) return 30;
    return isLeapYear(jy) ? 30 : 29;
  }
  function isLeapYear(jy) { return jalCal(jy).leap === 0; }

  const toDate = (v) => (v instanceof Date ? v : new Date(Number(v)));

  /** Gregorian Date/ms -> { jy, jm, jd } */
  function toJalali(v) {
    const d = toDate(v);
    if (isNaN(d.getTime())) return null;
    return d2j(g2d(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()));
  }

  /** Jalali y/m/d -> Date at 00:00:00 UTC */
  function toGregorian(jy, jm, jd) {
    const g = d2g(j2d(jy, jm, jd));
    return new Date(Date.UTC(g.gy, g.gm - 1, g.gd, 0, 0, 0, 0));
  }

  const p2 = (n) => String(n).padStart(2, '0');
  /** "1404/07/21" (ASCII digits) */
  function iso(v) {
    const j = toJalali(v);
    return j ? `${j.jy}/${p2(j.jm)}/${p2(j.jd)}` : '';
  }
  /** "۱۴۰۴/۰۷/۲۱" */
  function isoFa(v) {
    return faNum(iso(v));
  }
  /** "۲۱ مهر ۱۴۰۴" */
  function longFa(v) {
    const j = toJalali(v);
    if (!j) return '';
    return `${faNum(String(j.jd))} ${MONTHS_FA[j.jm - 1]} ${faNum(String(j.jy))}`;
  }
  /** "شنبه ۲۱ مهر ۱۴۰۴" */
  function fullFa(v) {
    const d = toDate(v);
    if (isNaN(d.getTime())) return '';
    const j = toJalali(v);
    return `${WEEKDAYS_FA[d.getUTCDay()]} ${faNum(String(j.jd))} ${MONTHS_FA[j.jm - 1]} ${faNum(String(j.jy))}`;
  }

  /** Parse "1404/07/21" or "1404-7-21" (also accepts Persian digits) -> Date | null */
  function parseIso(str) {
    if (!str) return null;
    const s = normalizeDigits(String(str)).trim();
    const m = /^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})$/.exec(s);
    if (!m) return null;
    const jy = +m[1], jm = +m[2], jd = +m[3];
    if (jm < 1 || jm > 12 || jd < 1 || jd > monthLength(jy, jm)) return null;
    const d = toGregorian(jy, jm, jd);
    return isNaN(d.getTime()) ? null : d;
  }

  function faNum(input) {
    return String(input == null ? '' : input).replace(/[0-9]/g, (c) => FA_DIGITS[+c]);
  }
  function normalizeDigits(str) {
    return String(str == null ? '' : str)
      .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 0x06F0))
      .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660));
  }

  return {
    MONTHS_FA, MONTHS_SHORT_FA, WEEKDAYS_FA, WEEKDAYS_SHORT_FA, FA_DIGITS,
    toJalali, toGregorian, monthLength, isLeapYear, iso, isoFa, longFa, fullFa, parseIso, faNum, normalizeDigits
  };
})();

/** Convenience: "۱۴۰۴/۰۷/۲۱" from a ms timestamp (0/empty -> ''). */
function bkJalaliDate(ms) { return ms ? BkCalendar.isoFa(ms) : ''; }
/** Convenience: "۲۱ مهر ۱۴۰۴" from a ms timestamp. */
function bkJalaliLong(ms) { return ms ? BkCalendar.longFa(ms) : ''; }
/** Convert a Jalali "1404/07/21" string (from the UI) to a UTC ms timestamp (0 if invalid). */
function bkJalaliToMs(str) {
  const d = BkCalendar.parseIso(str);
  return d ? d.getTime() : 0;
}

/**
 * Parse an expiry value coming from the API. Jalali dates use slashes ("1404/07/21")
 * or Jalali years 13xx/14xx with dashes/dots. Gregorian ISO dates use "YYYY-MM-DD"
 * (strict calendar validation — no silent rollover) or full ISO-8601 timestamps.
 * Returns a UTC ms timestamp at end-of-day (0 when empty/invalid).
 */
function bkParseExpiry(str) {
  const s = BkCalendar.normalizeDigits(String(str == null ? '' : str)).trim();
  if (!s) return 0;
  // Disambiguate Jalali (year < 1700) vs Gregorian (year >= 1700) explicitly and
  // validate strictly with NO Date.parse rollover (e.g. 2026/02/30 -> 0, 1405-07-31 -> 0).
  const mDate = /^(\d{4})([\/\-.])(\d{1,2})\2(\d{1,2})$/.exec(s);
  if (mDate) {
    const y = +mDate[1], m = +mDate[3], d = +mDate[4];
    if (y >= 1700) {
      if (y > 2200 || m < 1 || m > 12 || d < 1 || d > 31) return 0;
      const dt = new Date(Date.UTC(y, m - 1, d, 23, 59, 59, 999));
      if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return 0;
      return dt.getTime();
    }
    if (y < 1200) return 0;
    const ms = bkJalaliToMs(s);
    return ms ? (ms + 86400000 - 1) : 0;
  }
  if (s.indexOf('/') >= 0) return 0;
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) {
    const g = Date.parse(s);
    return isFinite(g) && g > 0 ? g : 0;
  }
  return 0;
}

// ===== BK_USERS_APPLIED: multi-user store (per-user config, quota, expiry, own subscription) =====
const BkUsers = (() => {
  const GIB = 1024 * 1024 * 1024;
  const DAY = 86400000;
  let file = null;
  let data = { v: 1, users: [] };
  let dirty = false;
  let lastSave = 0;
  let writable = false;
  let lastActiveSig = '';
  let ownerUuid = '';
  // Fast lookups: the accounting path resolves a user for every proxied chunk.
  const byIdMap = new Map();
  const byUidMap = new Map();
  const byTokenMap = new Map();
  const byUuidMap = new Map();
  // BK_USERS_APPLIED: live socket registry so a user can be cut off instantly (all protocols).
  const liveByUid = new Map();   // uid -> Set<socket-ish>
  const cutFlag = new Set();     // uids already force-cut (quota/expiry) until reset
  let cutHook = null;            // fired when a user must be cut (engines reload)
  let cutProvider = null;        // engine-level active connection killer (e.g. sing-box clash_api)
  let liveProvider = null;       // engine-level live connection counter
  let resetHook = null;          // notifies engine trackers when usage is reset

  function reindex() {
    byIdMap.clear(); byUidMap.clear(); byTokenMap.clear(); byUuidMap.clear();
    for (const u of data.users) {
      byIdMap.set(u.id, u);
      byUidMap.set(u.uid, u);
      byTokenMap.set(u.token, u);
      byUuidMap.set(u.uuid, u);
    }
  }

  const hex = (n) => crypto.randomBytes(n).toString('hex');
  const newId = () => hex(4);
  const newToken = () => crypto.randomBytes(18).toString('base64url');
  const newUid = () => hex(6);

  function uniqueField(map, gen) {
    let v = gen();
    while (map.has(v)) v = gen();
    return v;
  }

  function normUser(raw) {
    const u = (raw && typeof raw === 'object') ? raw : {};
    const rawUuid = String(u.uuid || '').trim().toLowerCase();
    const nm = String(u.name === undefined || u.name === null ? '' : u.name).trim().slice(0, 48);
    return {
      id: String(u.id || newId()).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24) || newId(),
      name: nm || 'کاربر',
      uuid: BK_UUID_RE.test(rawUuid) ? rawUuid : crypto.randomUUID(),
      token: String(u.token || newToken()).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 48) || newToken(),
      uid: String(u.uid || newUid()).replace(/[^A-Za-z0-9]/g, '').slice(0, 24) || newUid(),
      quotaBytes: Math.max(0, Math.floor(Number(u.quotaBytes) || 0)),
      usedUp: Math.max(0, Math.floor(Number(u.usedUp) || 0)),
      usedDown: Math.max(0, Math.floor(Number(u.usedDown) || 0)),
      expiresAt: Math.max(0, Math.floor(Number(u.expiresAt) || 0)),
      enabled: u.enabled !== false,
      note: String(u.note || '').slice(0, 160),
      subName: String(u.subName || '').trim().slice(0, 64),
      nodePrefix: String(u.nodePrefix || '').slice(0, 48),
      createdAt: Math.floor(Number(u.createdAt) || Date.now()),
      lastOnline: Math.floor(Number(u.lastOnline) || 0)
    };
  }

  function save() {
    if (!file) return;
    const tmp = file + '.tmp';
    try {
      const payload = data.users.length > 50 ? JSON.stringify(data) : JSON.stringify(data, null, 2);
      fs.writeFileSync(tmp, payload, 'utf8');
      fs.renameSync(tmp, file);
      dirty = false;
      lastSave = Date.now();
      writable = true;
    } catch (err) {
      try { if (fs.existsSync(tmp)) fs.unlinkSync(tmp); } catch (_) {}
      writable = false;
      if (!save._warned) { save._warned = 1; Logger.warn('Could not save users.json: ' + err.message); }
    }
  }
  function touch() { dirty = true; save(); }

  function used(u) { return (u.usedUp || 0) + (u.usedDown || 0); }
  function isExpired(u) { return !!(u.expiresAt && Date.now() >= u.expiresAt); }
  function isOverQuota(u) { return !!(u.quotaBytes > 0 && used(u) >= u.quotaBytes); }
  function isActive(u) { return !!u.enabled && !isExpired(u) && !isOverQuota(u); }

  function status(u) {
    const now = Date.now();
    const u2 = used(u);
    const q = u.quotaBytes || 0;
    const expired = !!(u.expiresAt && now >= u.expiresAt);
    const overQuota = !!(q > 0 && u2 >= q);
    const msLeft = u.expiresAt ? Math.max(0, u.expiresAt - now) : null;
    const hoursLeft = msLeft != null ? Math.ceil(msLeft / 3600000) : null;
    const daysLeft = msLeft != null ? Math.ceil(msLeft / DAY) : null;
    return {
      active: !!u.enabled && !expired && !overQuota,
      expired,
      overQuota,
      usedBytes: u2,
      quotaBytes: q,
      remainingBytes: q > 0 ? Math.max(0, q - u2) : 0,
      percent: q > 0 ? Math.min(100, (u2 / q) * 100) : 0,
      msLeft,
      hoursLeft,
      daysLeft
    };
  }

  function statusCode(u, st) {
    if (!u.enabled) return 'disabled';
    if (st.expired) return 'expired';
    if (st.overQuota) return 'overQuota';
    if (typeof st.daysLeft === 'number' && st.daysLeft <= 7) return 'soon';
    if (u.quotaBytes > 0 && st.percent >= 80) return 'lowQuota';
    return 'active';
  }

  function activeList() { return data.users.filter(isActive); }
  function activeSig() { return activeList().map((u) => u.uuid).sort().join(','); }
  /** Returns true when the active credential set changed since the last call. */
  function checkSig() {
    const sig = activeSig();
    if (sig === lastActiveSig) return false;
    lastActiveSig = sig;
    return true;
  }

  // ---- live socket registry (BK_USERS_APPLIED: instant cutoff for every protocol) ----
  const destroyable = (o) => o && (typeof o.destroy === 'function' || typeof o.end === 'function' || o.socket);
  function track(uid, obj) {
    if (!uid || !destroyable(obj)) return;
    const key = String(uid);
    let set = liveByUid.get(key);
    if (!set) { set = new Set(); liveByUid.set(key, set); }
    if (set.has(obj)) return;
    set.add(obj);
    const drop = () => { const s = liveByUid.get(key); if (s) { s.delete(obj); if (!s.size) liveByUid.delete(key); } };
    try { obj.once('close', drop); obj.once('error', drop); } catch (_) {}
  }
  function killObj(o) {
    try {
      if (o && typeof o.destroy === 'function') o.destroy();
      else if (o && o.socket && typeof o.socket.destroy === 'function') o.socket.destroy();
      else if (o && typeof o.end === 'function') o.end();
    } catch (_) {}
  }
  /** Close every live connection belonging to one uid (Node sockets + engine API). */
  function cut(uid) {
    const key = String(uid || '');
    let n = 0;
    const set = liveByUid.get(key);
    if (set) {
      for (const o of Array.from(set)) { killObj(o); n++; }
      liveByUid.delete(key);
    }
    if (key && typeof cutProvider === 'function') {
      try { n += Number(cutProvider(key)) || 0; } catch (_) {}
    }
    return n;
  }
  function liveCount(uid) {
    const key = String(uid || '');
    const s = liveByUid.get(key);
    const nodeN = s ? s.size : 0;
    let engN = 0;
    if (key && typeof liveProvider === 'function') {
      try { engN = Number(liveProvider(key)) || 0; } catch (_) {}
    }
    return Math.max(nodeN, engN);
  }
  function setCutHook(fn) { cutHook = fn; }
  function setCutProvider(fn) { cutProvider = fn; }
  function setLiveProvider(fn) { liveProvider = fn; }
  function setResetHook(fn) { resetHook = fn; }
  function fireCut(u) { try { if (cutHook) cutHook(u); } catch (_) {} }
  function fireReset(u) { try { if (resetHook && u) resetHook(u.uid); } catch (_) {} }

  /**
   * Enforce every user's access state: destroy live sockets of anyone who is no
   * longer active (deleted, disabled, expired or over quota) and report whether
   * the engine credential set changed (so the engines must be reloaded).
   */
  function enforce() {
    let cutCount = 0;
    for (const key of Array.from(liveByUid.keys())) {
      const u = byUidMap.get(key);
      if (!u || !isActive(u)) cutCount += cut(key);
    }
    for (const u of data.users) {
      if (!isActive(u) && !cutFlag.has(u.uid) && (isOverQuota(u) || isExpired(u) || !u.enabled)) {
        cutFlag.add(u.uid);
        cutCount += cut(u.uid);
        fireCut(u);
      }
    }
    return { changed: checkSig(), cutCount };
  }

  function publicUser(u, host) {
    const st = status(u);
    const base = host ? String(host).replace(/\/+$/, '') : '';
    const live = liveCount(u.uid);
    const online = live > 0 || (u.lastOnline > 0 && Date.now() - u.lastOnline < 120000);
    return {
      id: u.id,
      name: u.name,
      uuid: u.uuid,
      token: u.token,
      uid: u.uid,
      enabled: !!u.enabled,
      note: u.note,
      subName: u.subName || '',
      nodePrefix: u.nodePrefix || '',
      createdAt: u.createdAt,
      lastOnline: u.lastOnline,
      online,
      expiresAt: u.expiresAt,
      expiresAtIso: u.expiresAt ? new Date(u.expiresAt).toISOString().slice(0, 10) : '',
      expiresAtJalali: bkJalaliDate(u.expiresAt),
      expiresAtJalaliLong: bkJalaliLong(u.expiresAt),
      createdAtJalali: bkJalaliDate(u.createdAt),
      quotaBytes: u.quotaBytes,
      quotaGb: u.quotaBytes > 0 ? +(u.quotaBytes / GIB).toFixed(3) : 0,
      usedUp: u.usedUp,
      usedDown: u.usedDown,
      usedBytes: st.usedBytes,
      remainingBytes: st.remainingBytes,
      percent: +st.percent.toFixed(2),
      active: st.active,
      expired: st.expired,
      overQuota: st.overQuota,
      blockReason: !u.enabled ? 'disabled' : (st.expired ? 'expired' : (st.overQuota ? 'overQuota' : '')),
      status: statusCode(u, st),
      hoursLeft: st.hoursLeft,
      daysLeft: st.daysLeft,
      live,
      isOwner: u.uuid === ownerUuid,
      subUrl: base ? `${base}/sub/${u.token}` : `/sub/${u.token}`,
      pageUrl: base ? `${base}/u/${u.token}` : `/u/${u.token}`
    };
  }

  return {
    GIB,
    init(dataDir) {
      file = path.join(dataDir, 'users.json');
      try {
        const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
        data = (parsed && Array.isArray(parsed.users)) ? { v: 1, users: parsed.users.map(normUser) } : { v: 1, users: [] };
      } catch (_) { data = { v: 1, users: [] }; }
      reindex();
      lastActiveSig = activeSig();
      // Users already inactive at boot are already excluded from the engine configs,
      // so pre-seed the cut flags to avoid a pointless engine reload on the first tick.
      for (const u of data.users) { if (!isActive(u)) cutFlag.add(u.uid); }
      const t = setInterval(() => {
        if (dirty && Date.now() - lastSave > 5000) save();
        try { enforce(); } catch (_) {}
      }, 5000);
      if (t.unref) t.unref();
      process.once('exit', () => { try { save(); } catch (_) {} });
      Logger.info(`User manager: ${file} (${data.users.length} user${data.users.length === 1 ? '' : 's'})`);
    },
    /** Make sure the panel owner has a record so their own links are metered too. */
    ensureOwner(stateUuid) {
      if (!stateUuid) return null;
      ownerUuid = stateUuid;
      let u = data.users.find((x) => x.uuid === stateUuid);
      if (!u) {
        u = normUser({ name: 'Owner', uuid: stateUuid, quotaBytes: 0, enabled: true, note: 'Panel owner / primary config' });
        data.users.unshift(u);
        reindex();
        touch();
      }
      return u;
    },
    list() { return data.users.slice(); },
    activeList,
    get(id) { return byIdMap.get(String(id || '')) || null; },
    getPublic(id, host) {
      const u = byIdMap.get(String(id || ''));
      return u ? publicUser(u, host) : null;
    },
    byToken(tok) {
      const t = String(tok || '').trim();
      return t ? (byTokenMap.get(t) || null) : null;
    },
    byUid(uid) {
      const u = String(uid || '').trim();
      return u ? (byUidMap.get(u) || null) : null;
    },
    byUuid(uuid) { return byUuidMap.get(String(uuid || '')) || null; },
    ownerUid() {
      const u = ownerUuid ? byUuidMap.get(ownerUuid) : data.users[0];
      return u ? u.uid : '';
    },
    ownerUuid() { return ownerUuid; },
    status,
    isActive,
    isExpired,
    isOverQuota,
    used,
    setCutHook,
    setCutProvider,
    setLiveProvider,
    setResetHook,
    enforce,
    cut,
    track,
    liveCount,
    touchOnline(uid) {
      if (!uid) return;
      const u = byUidMap.get(String(uid));
      if (!u) return;
      const now = Date.now();
      if (!u.lastOnline || now - u.lastOnline > 10000) {
        u.lastOnline = now;
        dirty = true;
      }
    },
    create(opts) {
      const o = opts || {};
      const u = normUser({
        id: uniqueField(byIdMap, newId),
        uuid: uniqueField(byUuidMap, () => crypto.randomUUID()),
        token: uniqueField(byTokenMap, newToken),
        uid: uniqueField(byUidMap, newUid),
        name: o.name || 'user',
        quotaBytes: Math.round((Number(o.quotaGB) || 0) * GIB),
        expiresAt: Number(o.expiresAt) || 0,
        note: o.note || '',
        subName: o.subName || '',
        nodePrefix: o.nodePrefix || '',
        enabled: o.enabled !== false
      });
      data.users.push(u);
      reindex();
      touch();
      return u;
    },
    update(id, patch) {
      const u = this.get(id);
      if (!u) return null;
      const p = patch || {};
      if (p.name !== undefined) u.name = String(p.name).trim().slice(0, 48) || u.name;
      if (p.note !== undefined) u.note = String(p.note).slice(0, 160);
      if (p.subName !== undefined) u.subName = String(p.subName).trim().slice(0, 64);
      if (p.nodePrefix !== undefined) u.nodePrefix = String(p.nodePrefix).slice(0, 48);
      if (p.quotaGB !== undefined) u.quotaBytes = Math.max(0, Math.round((Number(p.quotaGB) || 0) * GIB));
      if (p.expiresAt !== undefined) u.expiresAt = Math.max(0, Math.floor(Number(p.expiresAt) || 0));
      if (p.enabled !== undefined) u.enabled = !!p.enabled;
      if (p.addQuotaGB !== undefined) u.quotaBytes = Math.max(0, (u.quotaBytes || 0) + Math.round((Number(p.addQuotaGB) || 0) * GIB));
      if (p.extendDays !== undefined) {
        const extDays = Number(p.extendDays) || 0;
        if (extDays > 0) {
          const base = Math.max(Date.now(), u.expiresAt || 0);
          u.expiresAt = base + Math.round(extDays * DAY);
        }
      }
      if (p.resetUsage === true) {
        u.usedUp = 0; u.usedDown = 0;
        fireReset(u);
      }
      cutFlag.delete(u.uid);
      // BK_USERS_APPLIED: if the edit left the user inactive (disabled / cap lowered / expired), cut now.
      if (!isActive(u)) {
        cutFlag.add(u.uid);
        cut(u.uid);
      }
      touch();
      return u;
    },
    remove(id) {
      const u = this.get(id);
      if (!u) return false;
      if (u.uuid === ownerUuid) return false; // never delete the panel owner record
      cut(u.uid);
      cutFlag.delete(u.uid);
      const before = data.users.length;
      data.users = data.users.filter((x) => x.id !== id);
      if (data.users.length !== before) { reindex(); touch(); return true; }
      return false;
    },
    /** Reset this month's / total usage for one user. */
    resetUsage(id) {
      const u = this.get(id);
      if (!u) return null;
      u.usedUp = 0; u.usedDown = 0;
      fireReset(u);
      cutFlag.delete(u.uid);
      touch();
      return u;
    },
    /** Issue a brand-new credential set (kicks the user off their old links). */
    rotate(id) {
      const u = this.get(id);
      if (!u) return null;
      // The panel owner is also the primary state credential. Rotating it here
      // would orphan ownerUid() from the state manager and break the main link.
      if (u.uuid === ownerUuid) return null;
      cut(u.uid);
      cutFlag.delete(u.uid);
      u.uuid = uniqueField(byUuidMap, () => crypto.randomUUID());
      u.token = uniqueField(byTokenMap, newToken);
      u.uid = uniqueField(byUidMap, newUid);
      reindex();
      touch();
      return u;
    },
    /** Atomic batch operation across multiple non-owner users (1 save, 1 engine reload). */
    bulk(ids, action, value) {
      const uniqueIds = Array.from(new Set(ids || []));
      let affected = 0;
      let skipped = 0;
      let cutCount = 0;
      const toRemove = new Set();
      for (const id of uniqueIds) {
        const u = byIdMap.get(String(id || ''));
        if (!u) { skipped++; continue; }
        const isOwner = u.uuid === ownerUuid;
        if (action === 'kick') {
          cutCount += cut(u.uid);
          affected++;
          continue;
        }
        if (action === 'reset') {
          u.usedUp = 0; u.usedDown = 0;
          fireReset(u);
          cutFlag.delete(u.uid);
          affected++;
          continue;
        }
        if (action === 'addQuota') {
          u.quotaBytes = Math.max(0, (u.quotaBytes || 0) + Math.round((Number(value) || 0) * GIB));
          cutFlag.delete(u.uid);
          if (!isActive(u)) { cutFlag.add(u.uid); cutCount += cut(u.uid); }
          affected++;
          continue;
        }
        if (action === 'extendDays') {
          const base = Math.max(Date.now(), u.expiresAt || 0);
          u.expiresAt = base + Math.round((Number(value) || 0) * DAY);
          cutFlag.delete(u.uid);
          affected++;
          continue;
        }
        if (isOwner) { skipped++; continue; }
        if (action === 'enable') {
          u.enabled = true;
          cutFlag.delete(u.uid);
          affected++;
        } else if (action === 'disable') {
          u.enabled = false;
          cutFlag.add(u.uid);
          cutCount += cut(u.uid);
          affected++;
        } else if (action === 'delete') {
          cutCount += cut(u.uid);
          cutFlag.delete(u.uid);
          toRemove.add(u.id);
          affected++;
        }
      }
      if (toRemove.size) {
        data.users = data.users.filter((x) => !toRemove.has(x.id));
        reindex();
      }
      if (affected > 0 && action !== 'kick') touch();
      return { affected, skipped, cut: cutCount };
    },
    /** Import / restore users from JSON backup safely. */
    importUsers(list, mode) {
      let added = 0;
      let updated = 0;
      let skipped = 0;
      for (const raw of (list || [])) {
        if (!raw || typeof raw !== 'object') { skipped++; continue; }
        const rawUuid = String(raw.uuid || '').trim().toLowerCase();
        const existing = rawUuid && byUuidMap.get(rawUuid);
        if (existing) {
          if (mode === 'merge' && existing.uuid !== ownerUuid) {
            if (raw.name) existing.name = String(raw.name).trim().slice(0, 48) || existing.name;
            if (raw.quotaBytes !== undefined) existing.quotaBytes = Math.max(0, Math.floor(Number(raw.quotaBytes) || 0));
            else if (raw.quotaGb !== undefined) existing.quotaBytes = Math.max(0, Math.round((Number(raw.quotaGb) || 0) * GIB));
            if (raw.expiresAt !== undefined) existing.expiresAt = Math.max(0, Math.floor(Number(raw.expiresAt) || 0));
            if (raw.usedUp !== undefined) existing.usedUp = Math.max(0, Math.floor(Number(raw.usedUp) || 0));
            if (raw.usedDown !== undefined) existing.usedDown = Math.max(0, Math.floor(Number(raw.usedDown) || 0));
            if (raw.enabled !== undefined) existing.enabled = raw.enabled !== false;
            if (raw.note !== undefined) existing.note = String(raw.note || '').slice(0, 160);
            if (raw.subName !== undefined) existing.subName = String(raw.subName || '').trim().slice(0, 64);
            if (raw.nodePrefix !== undefined) existing.nodePrefix = String(raw.nodePrefix || '').slice(0, 48);
            cutFlag.delete(existing.uid);
            updated++;
          } else {
            skipped++;
          }
          continue;
        }
        const quotaBytes = raw.quotaBytes !== undefined
          ? Math.max(0, Math.floor(Number(raw.quotaBytes) || 0))
          : Math.max(0, Math.round((Number(raw.quotaGb) || 0) * GIB));
        const expiresAt = raw.expiresAt !== undefined
          ? Math.max(0, Math.floor(Number(raw.expiresAt) || 0))
          : (raw.expiresAtJalali ? bkParseExpiry(raw.expiresAtJalali) : (raw.expiresAtIso ? bkParseExpiry(raw.expiresAtIso) : 0));
        const u = normUser({
          id: raw.id && !byIdMap.has(String(raw.id)) ? raw.id : uniqueField(byIdMap, newId),
          name: raw.name || 'کاربر',
          uuid: BK_UUID_RE.test(rawUuid) && !byUuidMap.has(rawUuid) ? rawUuid : uniqueField(byUuidMap, () => crypto.randomUUID()),
          token: raw.token && !byTokenMap.has(String(raw.token)) ? raw.token : uniqueField(byTokenMap, newToken),
          uid: raw.uid && !byUidMap.has(String(raw.uid)) ? raw.uid : uniqueField(byUidMap, newUid),
          quotaBytes,
          usedUp: Math.max(0, Math.floor(Number(raw.usedUp) || 0)),
          usedDown: Math.max(0, Math.floor(Number(raw.usedDown) || 0)),
          expiresAt,
          enabled: raw.enabled !== false,
          note: raw.note || '',
          subName: raw.subName || '',
          nodePrefix: raw.nodePrefix || '',
          createdAt: Math.floor(Number(raw.createdAt) || Date.now()),
          lastOnline: Math.floor(Number(raw.lastOnline) || 0)
        });
        data.users.push(u);
        byIdMap.set(u.id, u);
        byUidMap.set(u.uid, u);
        byTokenMap.set(u.token, u);
        byUuidMap.set(u.uuid, u);
        if (!isActive(u)) cutFlag.add(u.uid);
        added++;
      }
      if (added > 0 || updated > 0) touch();
      return { added, updated, skipped };
    },
    addUsage(uid, up, down) {
      if (!uid || (!up && !down)) return;
      const u = byUidMap.get(String(uid));
      if (!u) return;
      const addUp = Math.max(0, Math.floor(Number(up) || 0));
      const addDown = Math.max(0, Math.floor(Number(down) || 0));
      if (!addUp && !addDown) return;
      u.usedUp += addUp;
      u.usedDown += addDown;
      u.lastOnline = Date.now();
      dirty = true;
      // BK_USERS_APPLIED: cut the moment the cap is reached, across every protocol.
      if (u.quotaBytes > 0 && used(u) >= u.quotaBytes && !cutFlag.has(u.uid)) {
        cutFlag.add(u.uid);
        cut(u.uid);
        fireCut(u);
      }
    },
    /** Count both directions of a proxied duplex pair against one user (hot path: resolve once). */
    meter(uid, client, backend) {
      if (!uid) return;
      const u = byUidMap.get(String(uid));
      if (!u) return;
      track(uid, client);
      track(uid, backend);
      const over = () => {
        if (u.quotaBytes > 0 && used(u) >= u.quotaBytes && !cutFlag.has(u.uid)) {
          cutFlag.add(u.uid);
          cut(u.uid);
          fireCut(u);
        }
      };
      client.on('data', (b) => { u.usedUp += b.length; u.lastOnline = Date.now(); dirty = true; over(); });
      backend.on('data', (b) => { u.usedDown += b.length; u.lastOnline = Date.now(); dirty = true; over(); });
    },
    /** Recompute the active set; returns true when it changed (engines must reload). */
    check() { return checkSig(); },
    snapshot(host) { return data.users.map((u) => publicUser(u, host)); },
    totals() {
      const now = Date.now();
      let up = 0; let down = 0; let quota = 0; let active = 0;
      let online = 0; let expired = 0; let overQuota = 0; let disabled = 0;
      let soon = 0; let lowQuota = 0; let liveConns = 0;
      for (const u of data.users) {
        up += u.usedUp; down += u.usedDown; quota += u.quotaBytes;
        const st = status(u);
        const lv = liveCount(u.uid);
        liveConns += lv;
        if (lv > 0 || (u.lastOnline > 0 && now - u.lastOnline < 120000)) online++;
        if (!u.enabled) disabled++;
        else if (st.expired) expired++;
        else if (st.overQuota) overQuota++;
        else {
          active++;
          if (typeof st.daysLeft === 'number' && st.daysLeft <= 7) soon++;
          if (u.quotaBytes > 0 && st.percent >= 80) lowQuota++;
        }
      }
      return {
        users: data.users.length, active, online, disabled, expired, overQuota, soon, lowQuota,
        liveConns, up, down, used: up + down, quota
      };
    },
    save,
    file() { return file; },
    persisted() { return writable; }
  };
})();

/** The credential list every protocol inbound must accept: all active users + the panel owner. */
function bkEngineUsers(stateManager) {
  const entries = [];
  const seen = new Set();
  const push = (uuid, uid) => {
    if (!uuid || seen.has(uuid)) return;
    seen.add(uuid);
    const cleanUid = String(uid || '').replace(/[^A-Za-z0-9]/g, '');
    entries.push({
      uuid,
      uid: cleanUid,
      name: cleanUid ? ('u_' + cleanUid) : '',
      outTag: cleanUid ? ('u:' + cleanUid) : ''
    });
  };
  try { for (const u of BkUsers.activeList()) push(u.uuid, u.uid); } catch (_) {}
  try {
    if (stateManager && stateManager.state && stateManager.state.uuid) {
      const ownerRec = BkUsers.byUuid(stateManager.state.uuid);
      if (!ownerRec || BkUsers.isActive(ownerRec)) push(stateManager.state.uuid, ownerRec ? ownerRec.uid : '');
    }
  } catch (_) {}

  const list = entries.map((e) => e.uuid);
  return {
    list,
    entries,
    count: entries.length,
    vless: (flow) => entries.map((e) => e.name ? { name: e.name, uuid: e.uuid, flow: flow || '' } : { uuid: e.uuid, flow: flow || '' }),
    vmess: () => entries.map((e) => e.name ? { name: e.name, uuid: e.uuid, alterId: 0 } : { uuid: e.uuid, alterId: 0 }),
    trojan: () => entries.map((e) => e.name ? { name: e.name, password: e.uuid } : { password: e.uuid }),
    tuic: () => entries.map((e) => e.name ? { name: e.name, uuid: e.uuid, password: e.uuid } : { uuid: e.uuid, password: e.uuid }),
    xray: () => entries.map((e) => e.name ? { id: e.uuid, level: 0, email: e.name } : { id: e.uuid, level: 0 })
  };
}

/** Attach the per-user accounting token to every path-based transport so traffic can be attributed. */
function bkApplyUid(lg, uid) {
  if (!lg || !uid) return lg;
  const q = '?uid=' + encodeURIComponent(uid);
  const add = (v) => (typeof v === 'string' && v && v.indexOf('uid=') < 0 ? (v.indexOf('?') >= 0 ? v + '&uid=' + encodeURIComponent(uid) : v + q) : v);
  lg.wsPath = add(lg.wsPath);
  lg.vmessPath = add(lg.vmessPath);
  lg.trPath = add(lg.trPath);
  lg.ssWsPath = add(lg.ssWsPath);
  if (!/^(1|true|yes|on)$/i.test(String(process.env.BK_UID_SKIP_XHTTP || ''))) lg.xhPath = add(lg.xhPath);
  return lg;
}

/** Pull the accounting token out of a proxied request URL (?uid=xxxxxxxx). */
function bkUidFromUrl(url) {
  const qs = String(url || '').split('?')[1] || '';
  const m = /(?:^|&)uid=([A-Za-z0-9_-]{4,64})/.exec(qs);
  return m ? m[1] : '';
}

// ===== BK_LIVE_META_APPLIED: live, self-updating usage metadata carried on the imported config =====
// The service name, user name, remaining quota and remaining days are recomputed on every
// subscription fetch and stamped into the node remarks (URI #fragment / Clash name / sing-box
// tag) plus the Profile-Title header, so a client's displayed numbers keep falling in step
// with the real usage. Defined at module scope so every route shares one implementation.
const BK_BYTE_UNITS = ['B', 'KB', 'MB', 'GB', 'TB'];
function bkFmtBytes(b) {
  b = Number(b) || 0;
  let i = 0;
  while (b >= 1024 && i < BK_BYTE_UNITS.length - 1) { b /= 1024; i++; }
  const n = i === 0 ? b.toFixed(0) : b.toFixed(b >= 100 ? 0 : b >= 10 ? 1 : 2);
  return n + ' ' + BK_BYTE_UNITS[i];
}
/** Stable key for per-node or per-protocol custom naming overrides. */
function bkNodeKey(node) {
  if (!node) return '';
  const type = String(node.type || 'node').toUpperCase();
  if (/REALITY/i.test(type) && node.label) {
    const sni = String(node.label).replace(/^Reality\s*·\s*/i, '').trim();
    if (sni) return `${type}:${sni}`;
  }
  if (node.cleanHost) return `${type}@${String(node.cleanHost).trim()}`;
  return type;
}
/** "🇩🇪 AZ علی" — server flag + service name + the user's tag (honors user.subName). */
function bkServiceName(user, overrideBranding) {
  let b = null;
  try { b = Object.assign({}, BkSettings.getBranding(), overrideBranding || {}); } catch (_) {}
  const brand = (b && b.brandName) || (typeof BK_CONFIG !== 'undefined' && BK_CONFIG && BK_CONFIG.product) || 'AZ';
  if (user && user.subName) return String(user.subName).trim();
  return [bkCurrentFlag(), brand, user && user.name].filter(Boolean).join(' ') || brand;
}
/** Expand subscription title placeholders (used by Profile-Title header and portal). */
function bkFormatSubTpl(tpl, user, bset) {
  const b = bset || (() => { try { return BkSettings.getBranding(); } catch (_) { return {}; } })();
  const brand = b.brandName || 'AZ';
  if (!user) return brand;
  const flag = bkCurrentFlag();
  const s = BkUsers.status(user);
  const remaining = user.quotaBytes > 0 ? (bkFmtBytes(s.remainingBytes) + ' left') : 'Unlimited';
  const used = bkFmtBytes(s.usedBytes);
  const quota = user.quotaBytes > 0 ? bkFmtBytes(user.quotaBytes) : 'Unlimited';
  const days = s.daysLeft != null ? (s.daysLeft + 'd') : '∞';
  const pct = user.quotaBytes > 0 ? (Math.round(s.percent) + '%') : '0%';
  const baseName = [flag, brand, user.name].filter(Boolean).join(' ') || brand;
  const subName = (user.subName && String(user.subName).trim()) || baseName;
  const out = String(tpl || BK_DEFAULT_SUB_TITLE_TPL)
    .replace(/\{flag\}/gi, flag)
    .replace(/\{subName\}/gi, subName)
    .replace(/\{brand\}/gi, brand)
    .replace(/\{user\}/gi, user.name || '')
    .replace(/\{remaining\}/gi, remaining)
    .replace(/\{used\}/gi, used)
    .replace(/\{quota\}/gi, quota)
    .replace(/\{days\}/gi, days)
    .replace(/\{percent\}/gi, pct)
    .replace(/\{note\}/gi, user.note || '')
    .replace(/\s*\|\s*\|\s*/g, ' | ')
    .replace(/\s*·\s*·\s*/g, ' · ')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\s|·-]+|[\s|·-]+$/g, '')
    .trim();
  return out || subName || brand;
}
/** Compact header title for Profile-Title in v2rayN / v2rayNG / Hiddify / Clash / Sing-box. */
function bkSubTitle(user, overrideBranding) {
  let b = {};
  try { b = Object.assign({}, BkSettings.getBranding(), overrideBranding || {}); } catch (_) {}
  if (!user) return b.brandName || 'AZ';
  if (user.subName && String(user.subName).trim()) {
    return bkFormatSubTpl(user.subName, user, b);
  }
  return bkFormatSubTpl(b.subTitleTemplate || BK_DEFAULT_SUB_TITLE_TPL, user, b);
}
/** Full live remark: honors nodeNames overrides, user prefix, and rich placeholders! */
function bkLiveRemark(user, node, idx, overrideBranding) {
  const s = BkUsers.status(user);
  let b = {};
  try { b = Object.assign({}, BkSettings.getBranding(), overrideBranding || {}); } catch (_) {}
  const brand = b.brandName || 'AZ';
  const rawType = node ? String(node.type || 'node') : '';
  const nKey = bkNodeKey(node);
  const nn = (b.nodeNames && typeof b.nodeNames === 'object') ? b.nodeNames : {};
  const sniTail = (/REALITY/i.test(rawType) && node && node.label)
    ? String(node.label).replace(/^Reality\s*·\s*/i, '').trim() : '';
  const cleanHost = (node && node.cleanHost) ? String(node.cleanHost).trim() : '';
  let variant = rawType.replace(/-/g, ' ');
  if (sniTail) variant += ' ' + sniTail;
  if (cleanHost) variant += ' [' + cleanHost + ']';

  // Priority: exact per-node name -> protocol family name -> generated smart name
  const exactCustom = nn[nKey] || '';
  const typeCustom = nn[rawType.toUpperCase()] || (/REALITY/i.test(rawType) ? nn['REALITY'] : '') || (/^VLESS-XHTTP/i.test(rawType) ? (nn['VLESS-XHTTP'] || nn['VLESS-XHTTP-TLS']) : '') || '';
  const displayType = exactCustom || (typeCustom ? (typeCustom + (sniTail ? ' ' + sniTail : '') + (cleanHost ? ' [' + cleanHost + ']' : '')) : variant);
  const prefix = (user && user.nodePrefix) ? String(user.nodePrefix) : (b.nodePrefix || '');

  if (b.useLiveRemark === false) {
    if (exactCustom) return exactCustom;
    if (typeCustom) return (prefix ? prefix + displayType : displayType);
    return node ? String(node.name || variant) : brand;
  }

  const flag = bkCurrentFlag();
  const tpl = b.remarkTemplate || BK_DEFAULT_REMARK_TPL;
  const remaining = user.quotaBytes > 0 ? (bkFmtBytes(s.remainingBytes) + ' left') : 'Unlimited';
  const used = bkFmtBytes(s.usedBytes);
  const quota = user.quotaBytes > 0 ? bkFmtBytes(user.quotaBytes) : 'Unlimited';
  const days = s.daysLeft != null ? (s.daysLeft + 'd') : '∞';
  const pct = user.quotaBytes > 0 ? (Math.round(s.percent) + '%') : '0%';
  const baseName = [flag, brand, user.name].filter(Boolean).join(' ') || brand;
  const subName = (user.subName && String(user.subName).trim()) || baseName;
  const numStr = (typeof idx === 'number' && idx >= 0) ? String(idx + 1).padStart(2, '0') : '';
  const rendered = tpl
    .replace(/\{flag\}/gi, flag)
    .replace(/\{type\}/gi, displayType)
    .replace(/\{rawType\}/gi, rawType)
    .replace(/\{brand\}/gi, brand)
    .replace(/\{user\}/gi, user.name || '')
    .replace(/\{subName\}/gi, subName)
    .replace(/\{prefix\}/gi, prefix)
    .replace(/\{remaining\}/gi, remaining)
    .replace(/\{used\}/gi, used)
    .replace(/\{quota\}/gi, quota)
    .replace(/\{days\}/gi, days)
    .replace(/\{percent\}/gi, pct)
    .replace(/\{note\}/gi, user.note || '')
    .replace(/\{index\}/gi, numStr)
    .replace(/\{sni\}/gi, sniTail)
    .replace(/\{clean\}/gi, cleanHost)
    .replace(/\s*\|\s*\|\s*/g, ' | ')
    .replace(/\s*·\s*·\s*/g, ' · ')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\s|·-]+|[\s|·-]+$/g, '')
    .trim();
  return rendered || `${displayType} · ${bkServiceName(user, b)}`;
}
/**
 * Rewrite a node's human-readable label so the live numbers travel with the config.
 * Fix: on multi-outbound nodes (e.g. ShadowTLS + detour), ONLY rename outbound[0]!
 */
function bkRelabelNode(node, remark, isFullName) {
  if (!node) return node;
  if (node.custom) return node; // keep custom manual node names intact
  const type = String(node.type || 'node');
  let variant = type.replace(/-/g, ' ');
  if (/REALITY/i.test(type) && node.label) {
    const tail = String(node.label).replace(/^Reality\s*·\s*/i, '').trim();
    if (tail) variant += ' ' + tail;
  }
  if (node.cleanHost) variant += ' [' + node.cleanHost + ']';
  const name = isFullName ? remark : (variant + ' · ' + remark);
  const out = Object.assign({}, node, { name, origName: node.origName || node.name });
  if (out.clash && typeof out.clash === 'object') out.clash = Object.assign({}, out.clash, { name });
  if (out.xrayOutbound && typeof out.xrayOutbound === 'object') out.xrayOutbound = Object.assign({}, out.xrayOutbound, { tag: name });
  if (typeof out.uri === 'string') {
    const hash = out.uri.indexOf('#');
    const head = hash >= 0 ? out.uri.slice(0, hash) : out.uri;
    out.uri = head + '#' + encodeURIComponent(name);
    if (out.uri.startsWith('vmess://')) {
      try {
        const obj = JSON.parse(Buffer.from(out.uri.slice('vmess://'.length), 'base64').toString('utf8'));
        obj.ps = name;
        out.uri = 'vmess://' + Buffer.from(JSON.stringify(obj)).toString('base64');
      } catch (_) {}
    }
  }
  if (Array.isArray(out.singboxOutbound) && out.singboxOutbound.length) {
    out.singboxOutbound = out.singboxOutbound.map((o, idx) => {
      if (!o || typeof o !== 'object') return o;
      if (idx === 0) return Object.assign({}, o, { tag: name });
      return Object.assign({}, o); // preserve detour target tag!
    });
    out.singboxJson = JSON.stringify(out.singboxOutbound, null, 2);
  }
  return out;
}
function bkLiveNodes(nodes, user, startIdx, overrideBranding) {
  if (!user) return nodes || [];
  const base = (typeof startIdx === 'number' && startIdx >= 0) ? startIdx : 0;
  return (nodes || []).map((n, i) => bkRelabelNode(n, bkLiveRemark(user, n, base + i, overrideBranding), true));
}

// ===== BK_REALITY_MESH_APPLIED: several Reality endpoints on ONE public port =====
//
// Reality is the only transport in this panel that needs no domain, no certificate and no
// trust anchor on the client: the handshake is a real TLS 1.3 handshake with a real site, and
// the client authenticates through the key share. On a host whose IP is NOT filtered that is
// exactly the right primitive - but a single endpoint is a single point of failure:
//
//   * one SNI can be throttled or blocked by one operator while the others still work,
//   * one shortId that leaks gets flagged and the whole config dies,
//   * one uTLS fingerprint that a middlebox learns stops looking like a browser.
//
// So the panel runs a small MESH instead: one loopback inbound per SNI target, each with its
// own handshake destination, its own shortId and its own uTLS fingerprint. The public port
// routes by SNI (the same mechanism the panel already used for a single target), so a client
// sees N independent Reality configs on one port and one IP.
//
// Why per-target inbounds and not one inbound with several server names: Reality forwards an
// UNAUTHENTICATED handshake to its `handshake.server`. If the client's SNI and the handshake
// destination disagree, an active probe gets a certificate for the wrong host - a detectable
// inconsistency. One inbound per target keeps client SNI == handshake target == decoy site.

/** Defaults: TLS 1.3 + HTTP/2 sites that are reachable from Iranian mobile networks. */
const BK_REALITY_DEFAULT_TARGETS = [
  'www.microsoft.com',
  'www.samsung.com',
  'www.apple.com',
  'dl.google.com'
];

/** uTLS fingerprints, rotated per endpoint so no single one becomes a signature. */
const BK_REALITY_FINGERPRINTS = ['chrome', 'safari', 'firefox', 'edge'];

/** Hostname-shaped, lower-case, no scheme/path. Returns '' for anything unusable. */
function bkRealityCleanTarget(value) {
  let s = String(value == null ? '' : value).trim().toLowerCase();
  if (!s) return '';
  s = s.replace(/^[a-z]+:\/\//i, '').replace(/\/.*$/, '').replace(/:\d+$/, '');
  s = s.replace(/^\[|\]$/g, '');
  if (!/^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/.test(s)) return '';
  if (s.indexOf('.') < 0) return '';
  return s.slice(0, 253);
}

/**
 * The SNI targets this panel serves, in priority order.
 * Sources, first non-empty wins: REALITY_TARGETS env, config.reality.targets,
 * config.reality.target, built-in defaults. Capped at 4 (each one costs an inbound).
 */
function bkRealityTargets(config) {
  const out = [];
  const add = (v) => {
    const t = bkRealityCleanTarget(v);
    if (t && out.indexOf(t) < 0 && out.length < 6) out.push(t);
  };
  try {
    const ps = BkSettings.getProtocols();
    if (ps && ps.reality && Array.isArray(ps.reality.targets) && ps.reality.targets.length) {
      ps.reality.targets.forEach(add);
    }
  } catch (_) {}
  if (!out.length) {
    const raw = String(process.env.REALITY_TARGETS || '').trim();
    if (raw) raw.split(/[,;\s]+/).forEach(add);
  }
  if (!out.length) {
    const r = (config && config.reality) || {};
    const list = Array.isArray(r.targets) ? r.targets : (typeof r.targets === 'string' ? r.targets.split(/[,;\s]+/) : []);
    list.forEach(add);
    if (!out.length) {
      const single = bkRealityCleanTarget(r.target);
      if (single && single !== BK_REALITY_DEFAULT_TARGETS[0]) out.push(single);
    }
  }
  if (!out.length) BK_REALITY_DEFAULT_TARGETS.forEach(add);
  if (!out.length) out.push('www.microsoft.com');
  return out;
}

/**
 * A stable set of Reality short ids, one per endpoint.
 * `state.realityShortIds` is the source of truth; `state.realityShortId` mirrors element 0 so
 * links generated by older builds keep working.
 */
function bkRealityShortIds(state, count) {
  const want = Math.max(1, Math.min(6, Number(count) || 1));
  const st = state || {};
  const valid = (v) => typeof v === 'string' && /^[0-9a-f]{2,16}$/i.test(v) && v.length % 2 === 0;

  const list = Array.isArray(st.realityShortIds)
    ? st.realityShortIds.map((v) => String(v || '').trim().toLowerCase()).filter(valid)
    : [];
  if (!list.length && valid(st.realityShortId)) list.push(String(st.realityShortId).toLowerCase());
  while (list.length < want) {
    list.push(crypto.randomBytes(4).toString('hex'));
  }
  // de-duplicate while preserving order (a repeated id would collapse two endpoints into one)
  const uniq = [];
  for (const id of list) if (uniq.indexOf(id) < 0) uniq.push(id);
  while (uniq.length < want) uniq.push(crypto.randomBytes(4).toString('hex'));

  const sliced = uniq.slice(0, want);
  st.realityShortIds = sliced;
  st.realityShortId = sliced[0];
  return sliced;
}

/** The uTLS fingerprint for endpoint `i`. */
function bkRealityFingerprint(i) {
  const env = String(process.env.REALITY_FP || '').trim().toLowerCase();
  if (env && ['chrome', 'safari', 'firefox', 'edge', 'ios', 'android'].indexOf(env) >= 0) return env;
  return BK_REALITY_FINGERPRINTS[Math.abs(Number(i) || 0) % BK_REALITY_FINGERPRINTS.length];
}

/** "www.microsoft.com" -> "microsoft.com" (keeps node names short and readable). */
function bkRealityLabel(target) {
  return String(target || '').replace(/^www\./i, '');
}

/**
 * SNI -> loopback port for the TCP multiplexer.
 * `ports.reality` is endpoint 0, `ports.realityExtra[]` the rest.
 */
function bkRealityPortMap(config, ports) {
  const targets = bkRealityTargets(config);
  const list = [ports && ports.reality].concat((ports && Array.isArray(ports.realityExtra)) ? ports.realityExtra : []);
  const map = {};
  for (let i = 0; i < targets.length; i++) {
    if (list[i]) map[targets[i]] = Number(list[i]);
  }
  return map;
}

// ===== BK_HEALTH_APPLIED: engine version awareness + real end-to-end node self-test =====
//
// Two things live here, both about the difference between "the panel says a config exists"
// and "the config actually connects":
//
//   1. VERSION-AWARE ENGINE CONFIG. The panel used to pin sing-box 1.11.15 forever and emit a
//      1.11-shaped config. Two consequences, both silent:
//        - REALITY authentication broke with current clients (Xray >= 25.x sends a hybrid
//          post-quantum key share that 1.11/1.13 cannot verify). Every Reality link would
//          handshake-fail no matter how healthy the server or IP was.
//        - sing-box >= 1.12 moved DNS servers to a typed format and >= 1.13 REMOVED the legacy
//          inbound sniff/domain_strategy fields, so the old config cannot even load on a new
//          engine (and the new engine is what clients ship).
//      bkMigrateSingBoxConfig() rewrites a freshly built config for the version that is
//      actually installed, so one code path serves both old and new binaries.
//
//   2. NODE SELF-TEST (the panel's "ping"). For every exported node it starts the real
//      sing-box binary as a CLIENT against 127.0.0.1:publicPort, then requests a URL through
//      it. That proves the whole local chain (public TCP router -> TLS/WS/gRPC -> inbound ->
//      outbound) with the exact credentials users import, and returns a latency or the real
//      error. No extra dependencies: one binary the panel already ships, raw SOCKS5.
//
// Everything is best-effort: a failing probe never touches the running service.

/** Parse "1.14.4" / "v1.14.4-beta.1" into numeric parts. */
function bkVerParts(v) {
  return String(v == null ? '' : v).trim().replace(/^v/i, '').split(/[.+\-]/).map(function (n) {
    var x = parseInt(n, 10);
    return isNaN(x) ? 0 : x;
  });
}

/** True when `ver` >= `want` (semver-ish, tolerant). */
function bkVerAtLeast(ver, want) {
  var a = bkVerParts(ver), b = bkVerParts(want);
  for (var i = 0; i < Math.max(a.length, b.length); i++) {
    var x = a[i] || 0, y = b[i] || 0;
    if (x !== y) return x > y;
  }
  return true;
}

/** The sing-box version the panel wants installed (config or env override). */
function bkTargetSingBoxVersion(config) {
  var v = process.env.SINGBOX_VERSION || process.env.SB_VERSION ||
    (config && config.singBoxVersion) || '1.14.4';
  return String(v).trim().replace(/^v/i, '');
}

/** Parse version string from sing-box, Xray, or cloudflared stdout/stderr. */
function bkParseSingBoxVersion(text) {
  var s = String(text || '');
  var m = s.match(/sing-box\s+version\s+v?([0-9][0-9A-Za-z.\-+]*)/i) ||
    s.match(/\bxray\s+v?([0-9]+\.[0-9]+\.[0-9][0-9A-Za-z.\-+]*)/i) ||
    s.match(/cloudflared\s+version\s+v?([0-9][0-9A-Za-z.\-+]*)/i) ||
    s.match(/\bversion\s+v?([0-9]+\.[0-9]+\.[0-9][0-9A-Za-z.\-+]*)/i);
  if (!m) return '';
  return m[1].replace(/^v/i, '').trim();
}

/** Ask a binary for its version; '' when it cannot run. */
function bkReadBinaryVersion(bin, argv) {
  try {
    if (!bin || !fs.existsSync(bin)) return '';
    var r = spawnSync(bin, argv || ['version'], { encoding: 'utf8', timeout: 8000 });
    var out = String((r && (r.stdout || '')) + (r && (r.stderr || '')));
    return bkParseSingBoxVersion(out);
  } catch (_) {
    return '';
  }
}

/**
 * DNS block for the SERVER config.
 *
 * Reliability first: `local` (the host's own resolver) is the default because the outbound
 * AND sing-box's own REALITY handshake dial both resolve through this block. A DoH-only
 * resolver is fatal on any network that blocks 1.1.1.1:443 - which is exactly where this
 * panel is deployed - and the failure looks like "the config connects but nothing loads".
 *   SB_DNS=local (default) | udp | doh
 *
 * 1.12+ uses the typed server format; 1.11 uses the legacy address strings.
 */
function bkServerDnsBlock(ver) {
  var cfgMode = 'local';
  try { cfgMode = String(BkSettings.getProtocols().tuning.serverDnsMode || 'local'); } catch (_) {}
  var mode = String(process.env.SB_DNS || cfgMode || 'local').trim().toLowerCase();
  var modern = bkVerAtLeast(ver, '1.12.0');

  if (!modern) {
    // sing-box 1.11.x: legacy formats only.
    return {
      servers: [
        { tag: 'bk-dns-plain', address: '1.1.1.1', detour: 'direct' },
        { tag: 'bk-dns-local', address: 'local', detour: 'direct' }
      ],
      strategy: 'ipv4_only',
      independent_cache: true,
      cache_capacity: 16384
    };
  }

  var servers = [];
  if (mode === 'doh') {
    servers.push({ type: 'https', server: '1.1.1.1', tag: 'bk-dns-doh', detour: 'direct' });
    servers.push({ type: 'https', server: '8.8.8.8', tag: 'bk-dns-doh2', detour: 'direct' });
  } else if (mode === 'udp' || mode === 'plain') {
    servers.push({ type: 'udp', server: '1.1.1.1', tag: 'bk-dns-plain', detour: 'direct' });
  }
  // Always present and (by default) first: the resolver that is up on every host.
  servers.push({ type: 'local', tag: 'bk-dns-local' });

  var dns = {
    servers: servers,
    strategy: 'ipv4_only',
    cache_capacity: 16384
  };
  // `independent_cache` is deprecated in 1.14 and removed in 1.16.
  if (!bkVerAtLeast(ver, '1.14.0')) dns.independent_cache = true;
  return dns;
}

/**
 * Rewrite a server config object for the sing-box version that is ACTUALLY installed.
 * Mutates and returns cfg. Safe to call on every build.
 */
function bkMigrateSingBoxConfig(cfg, ver) {
  if (!cfg || typeof cfg !== 'object') return cfg;
  var v = String(ver || '1.11.15').replace(/^v/i, '');

  // DNS: typed format from 1.12, legacy before that.
  cfg.dns = bkServerDnsBlock(v);

  if (bkVerAtLeast(v, '1.12.0')) {
    cfg.route = cfg.route || {};
    // Explicit resolver for outbound domains; must reference a tag that exists above.
    cfg.route.default_domain_resolver = { server: 'bk-dns-local' };
    if (Array.isArray(cfg.route.rules)) {
      for (const r of cfg.route.rules) {
        if (r && r.outbound && !r.action) r.action = 'route';
      }
    }
  } else if (cfg.route) {
    delete cfg.route.default_domain_resolver;
    if (Array.isArray(cfg.route.rules)) {
      for (const r of cfg.route.rules) {
        if (r && r.action === 'route' && r.outbound) delete r.action;
      }
    }
  }

  if (bkVerAtLeast(v, '1.13.0')) {
    var legacyInbound = ['sniff', 'sniff_override_destination', 'sniff_timeout',
      'domain_strategy', 'udp_disable_domain_unmapping'];
    var list = Array.isArray(cfg.inbounds) ? cfg.inbounds : [];
    for (var i = 0; i < list.length; i++) {
      for (var j = 0; j < legacyInbound.length; j++) delete list[i][legacyInbound[j]];
    }
    // Legacy inbound sniffing is gone; the replacement is a global route action.
    cfg.route = cfg.route || {};
    if (!Array.isArray(cfg.route.rules)) cfg.route.rules = [];
    var hasSniff = false;
    for (var k = 0; k < cfg.route.rules.length; k++) {
      if (cfg.route.rules[k] && cfg.route.rules[k].action === 'sniff') { hasSniff = true; break; }
    }
    if (!hasSniff) cfg.route.rules.unshift({ action: 'sniff' });

    // Outbound domain_strategy moved to the resolver (removed in 1.14).
    var obs = Array.isArray(cfg.outbounds) ? cfg.outbounds : [];
    for (var m = 0; m < obs.length; m++) delete obs[m].domain_strategy;
  }

  return cfg;
}

/* ---------------------------------------------------------------------------------------
 * Node self-test
 * ------------------------------------------------------------------------------------- */

/** Allocate a loopback TCP port by binding :0 and releasing it. */
function bkFreePort() {
  return new Promise(function (resolve) {
    var srv = net.createServer();
    srv.once('error', function () { resolve(0); });
    srv.listen(0, '127.0.0.1', function () {
      var p = srv.address().port;
      try { srv.close(); } catch (_) {}
      resolve(p);
    });
  });
}

/**
 * One HTTP GET through a SOCKS5 proxy on 127.0.0.1:port.
 * Resolves { ok, ms, status?, error? } - never rejects.
 */
function bkSocksProbe(port, host, path, timeoutMs) {
  return new Promise(function (resolve) {
    var started = Date.now();
    var settled = false;
    var stage = 0;
    var buf = Buffer.alloc(0);
    var sock = net.connect(port, '127.0.0.1');

    function finish(ok, extra) {
      if (settled) return;
      settled = true;
      try { sock.destroy(); } catch (_) {}
      var out = { ok: ok, ms: Date.now() - started };
      if (extra) for (var k in extra) out[k] = extra[k];
      resolve(out);
    }

    sock.setTimeout(Math.max(1500, timeoutMs || 6000));
    sock.on('timeout', function () { finish(false, { error: 'timeout' }); });
    sock.on('error', function (e) { finish(false, { error: String(e && e.message || e) }); });
    sock.on('connect', function () {
      sock.write(Buffer.from([5, 1, 0])); // SOCKS5, one method: no auth
    });

    sock.on('data', function (d) {
      if (settled) return;
      buf = Buffer.concat([buf, d]);
      if (stage === 0) {
        if (buf.length < 2) return;
        if (buf[0] !== 5 || buf[1] !== 0) return finish(false, { error: 'socks5 handshake rejected' });
        buf = buf.slice(2);
        var h = Buffer.from(host, 'utf8');
        var req = Buffer.concat([
          Buffer.from([5, 1, 0, 3, h.length]), h, Buffer.from([0, 80])
        ]);
        stage = 1;
        sock.write(req);
        return;
      }
      if (stage === 1) {
        if (buf.length < 4) return;
        if (buf[1] !== 0) return finish(false, { error: 'socks5 connect failed (code ' + buf[1] + ')' });
        var atyp = buf[3];
        var need;
        if (atyp === 1) need = 4 + 4 + 2;
        else if (atyp === 4) need = 4 + 16 + 2;
        else if (atyp === 3) need = buf.length >= 5 ? 5 + buf[4] + 2 : 5;
        else return finish(false, { error: 'socks5 bad address type' });
        if (buf.length < need) return;
        buf = buf.slice(need);
        stage = 2;
        sock.write('GET ' + path + ' HTTP/1.1\r\nHost: ' + host +
          '\r\nUser-Agent: AZ-Panel-Health/1\r\nAccept: */*\r\nConnection: close\r\n\r\n');
        return;
      }
      // stage 2: HTTP response status
      var s = buf.toString('latin1');
      var m = s.match(/^HTTP\/1\.[01]\s+(\d{3})/);
      if (m) return finish(true, { status: parseInt(m[1], 10) });
      if (s.length > 8192) return finish(false, { error: 'invalid HTTP response' });
    });
  });
}

/** Wait until a loopback port accepts a TCP connection (client startup). */
function bkWaitPort(port, timeoutMs) {
  return new Promise(function (resolve) {
    var deadline = Date.now() + (timeoutMs || 4000);
    (function attempt() {
      var sock = net.connect(port, '127.0.0.1');
      var done = false;
      function finish(ok) {
        if (done) return;
        done = true;
        try { sock.destroy(); } catch (_) {}
        if (ok) return resolve(true);
        if (Date.now() > deadline) return resolve(false);
        setTimeout(attempt, 120);
      }
      sock.setTimeout(700);
      sock.on('connect', function () { finish(true); });
      sock.on('timeout', function () { finish(false); });
      sock.on('error', function () { finish(false); });
    })();
  });
}

/** Deep-clone a client outbound and point it at the local public port. */
function bkProbeOutbound(outbound, publicPort) {
  var ob = JSON.parse(JSON.stringify(outbound));
  ob.server = '127.0.0.1';
  ob.server_port = publicPort;
  // The probe only validates the tunnel, and self-signed certificates are expected on
  // the local edge; pinning/insecure is fine because the traffic never leaves the host.
  if (ob.tls && ob.tls.enabled) ob.tls.insecure = true;
  // Multiplex is left exactly as exported - if mux is what breaks a transport, the probe
  // must report that too (that is how the gRPC mux bug was found).
  return ob;
}

/**
 * Test one node with a real sing-box client process.
 * Returns { name, type, ok, ms, status?, error? }.
 */
async function bkTestNode(node, opts) {
  var o = opts || {};
  var started = Date.now();
  var outbound = node && node.singboxOutbound && node.singboxOutbound[0];
  var base = { name: String(node && node.name || ''), type: String(node && node.type || '') };
  if (node && !node.xrayOutbound && node.xrayExtra) {
    var xe = node.xrayExtra;
    var xss = {
      network: 'xhttp',
      security: xe.security === 'tls' ? 'tls' : 'none',
      xhttpSettings: { path: xe.path || '/', host: xe.host || xe.sni || xe.server, mode: xe.mode || 'auto' }
    };
    if (xss.security === 'tls') {
      xss.tlsSettings = Object.assign({ serverName: xe.sni, fingerprint: xe.fp || 'chrome' },
        xe.alpn && xe.alpn.length ? { alpn: xe.alpn } : {},
        xe.pcs ? { pinnedPeerCertSha256: xe.pcs } : {});
    }
    node = Object.assign({}, node, {
      xrayOutbound: {
        tag: node.name,
        protocol: 'vless',
        settings: { vnext: [{ address: xe.server, port: xe.port, users: [{ id: xe.uuid, encryption: 'none' }] }] },
        streamSettings: xss
      }
    });
  }
  if (!outbound || typeof outbound !== 'object') {
    // Support testing XHTTP nodes via Xray binary when available!
    if (node && node.xrayOutbound && o.xrayBin && fs.existsSync(o.xrayBin)) {
      var xdir = null, xproc = null, xerr = '';
      try {
        xdir = fs.mkdtempSync(path.join(os.tmpdir(), 'az-xprobe-'));
        var xport = await bkFreePort();
        if (!xport) throw new Error('no free loopback port');
        var xob = JSON.parse(JSON.stringify(node.xrayOutbound));
        if (xob.settings && xob.settings.vnext && xob.settings.vnext[0]) {
          xob.settings.vnext[0].address = '127.0.0.1';
          xob.settings.vnext[0].port = o.publicPort;
        } else if (xob.settings && xob.settings.servers && xob.settings.servers[0]) {
          xob.settings.servers[0].address = '127.0.0.1';
          xob.settings.servers[0].port = o.publicPort;
        } else if (xob.settings && xob.settings.address) {
          xob.settings.address = '127.0.0.1';
          xob.settings.port = o.publicPort;
        }
        xob = bkXrayOutboundForClient(xob, o.xrayBin);
        var xcfg = {
          log: { loglevel: 'error' },
          inbounds: [{ tag: 's', listen: '127.0.0.1', port: xport, protocol: 'socks', settings: { auth: 'noauth' } }],
          outbounds: [xob, { protocol: 'freedom', tag: 'direct' }]
        };
        var xp = path.join(xdir, 'x.json');
        fs.writeFileSync(xp, JSON.stringify(xcfg, null, 2));
        xproc = spawn(o.xrayBin, ['run', '-c', xp], { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true });
        xproc.stdout.on('data', function (d) { xerr = (xerr + d.toString('utf8')).slice(-3000); });
        xproc.stderr.on('data', function (d) { xerr = (xerr + d.toString('utf8')).slice(-3000); });
        xproc.on('error', function () {});
        var xup = await bkWaitPort(xport, 4000);
        if (!xup) throw new Error(xerr ? 'xray client failed: ' + xerr.replace(/\x1b\[[0-9;]*m/g, '').split('\n').filter(Boolean).slice(-1)[0] : 'xray client did not start');
        var pr = await bkSocksProbe(xport, 'www.gstatic.com', '/generate_204', o.timeoutMs || 7000);
        return Object.assign(base, pr, { ms: pr.ok ? pr.ms : (Date.now() - started), engine: 'xray' });
      } catch (err) {
        return Object.assign(base, { ok: false, ms: Date.now() - started, engine: 'xray', error: String(err && err.message || err) });
      } finally {
        if (xproc) { try { xproc.kill(); } catch (_) {} }
        if (xdir) setTimeout(function () { try { fs.rmSync(xdir, { recursive: true, force: true }); } catch (_) {} }, 350);
      }
    }
    return Object.assign(base, { ok: false, skipped: true, ms: 0, error: 'Xray-only / no sing-box outbound' });
  }
  if (Array.isArray(node.singboxOutbound) && node.singboxOutbound.length > 1) {
    return Object.assign(base, { ok: false, skipped: true, ms: 0, error: 'multi-outbound node skipped' });
  }

  var bin = o.singboxBin;
  if (!bin || !fs.existsSync(bin)) {
    return Object.assign(base, { ok: false, ms: 0, error: 'sing-box binary missing' });
  }

  var dir = null, proc = null, stderrTail = '';
  try {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'az-probe-'));
    var listenPort = await bkFreePort();
    if (!listenPort) throw new Error('no free loopback port');

    var sbVer = bkReadBinaryVersion(bin, ['version']) || '1.14.0';
    var clientCfg = {
      log: { level: 'error', timestamp: true },
      inbounds: [{ type: 'mixed', tag: 'probe-in', listen: '127.0.0.1', listen_port: listenPort }],
      outbounds: [bkProbeOutbound(outbound, o.publicPort), { type: 'direct', tag: 'direct' }],
      route: { rules: [], final: outbound.tag }
    };
    if (bkVerAtLeast(sbVer, '1.12.0')) {
      clientCfg.dns = { servers: [{ type: 'local', tag: 'dns-local' }], strategy: 'ipv4_only' };
      clientCfg.route.default_domain_resolver = { server: 'dns-local' };
    }
    var cfgPath = path.join(dir, 'client.json');
    fs.writeFileSync(cfgPath, JSON.stringify(clientCfg, null, 2));

    proc = spawn(bin, ['run', '-c', cfgPath], { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true });
    proc.stderr.on('data', function (d) {
      stderrTail = (stderrTail + d.toString('utf8')).slice(-4000);
    });
    proc.on('error', function () {});

    var up = await bkWaitPort(listenPort, 4000);
    if (!up) {
      var early = stderrTail.split('\n').filter(Boolean).slice(-2).join(' | ');
      throw new Error(early ? 'client did not start: ' + early : 'client did not start');
    }

    var target = o.url || 'http://www.gstatic.com/generate_204';
    var m = /^https?:\/\/([^\/:]+)(?::\d+)?(\/.*)?$/.exec(target);
    var host = m ? m[1] : 'www.gstatic.com';
    var p = m && m[2] ? m[2] : '/generate_204';
    var probe = await bkSocksProbe(listenPort, host, p, o.timeoutMs || 7000);
    if (!probe.ok) {
      var tail = stderrTail.split('\n').filter(Boolean).slice(-1)[0] || '';
      if (tail) probe.error = String(probe.error || 'failed') + ' — ' + tail.slice(0, 180);
    }
    return Object.assign(base, probe, { ms: probe.ok ? probe.ms : (Date.now() - started), engine: 'sing-box' });
  } catch (err) {
    return Object.assign(base, { ok: false, ms: Date.now() - started, error: String(err && err.message || err) });
  } finally {
    if (proc) { try { proc.kill(); } catch (_) {} }
    if (dir) setTimeout(function () { try { fs.rmSync(dir, { recursive: true, force: true }); } catch (_) {} }, 350);
  }
}

/** Run bkTestNode over many nodes with bounded concurrency. */
async function bkTestNodes(nodes, opts) {
  var o = opts || {};
  var list = Array.isArray(nodes) ? nodes.slice(0, o.limit || 40) : [];
  var results = new Array(list.length);
  var next = 0;
  var workers = Math.max(1, Math.min(o.concurrency || 2, list.length || 1));
  await Promise.all(new Array(workers).fill(0).map(async function () {
    for (;;) {
      var i = next++;
      if (i >= list.length) return;
      results[i] = await bkTestNode(list[i], o);
    }
  }));
  return results;
}

/* ---------------------------------------------------------------------------------------
 * Health snapshot (engines, host, DNS, certificate, recent engine errors, cached probes)
 * ------------------------------------------------------------------------------------- */

var bkHealthState = { probeAt: 0, probeResults: null, probeBusy: false, probeError: '', probeTarget: '' };

function bkTailErrors(file, maxLines) {
  try {
    if (!fs.existsSync(file)) return [];
    var st = fs.statSync(file);
    var len = Math.min(st.size, 12000);
    var fd = fs.openSync(file, 'r');
    var buf = Buffer.alloc(len);
    fs.readSync(fd, buf, 0, len, st.size - len);
    fs.closeSync(fd);
    return buf.toString('utf8').replace(/\x1b\[[0-9;]*m/g, '').split(/\r?\n/)
      .map(function (l) { return l.trim(); })
      .filter(function (l) { return /ERROR|FATAL/i.test(l) && !bkIsBenignEngineLog(l); })
      .slice(-(maxLines || 3));
  } catch (_) { return []; }
}

function bkIsLoopbackHost(h) {
  var s = String(h || '').toLowerCase().replace(/^\[|\]$/g, '');
  if (!s) return true;
  if (s === 'localhost' || s === '0.0.0.0' || s === '::' || s === '::1') return true;
  if (/^127\./.test(s)) return true;
  if (/^169\.254\./.test(s)) return true;
  if (/^10\./.test(s) || /^192\.168\./.test(s)) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(s)) return true;
  if (/^(fe80:|fc|fd)/i.test(s)) return true;
  if (/\.local$/.test(s)) return true;
  return false;
}

/** Read certificate expiry/subject without throwing. */
function bkCertInfo(certPath) {
  try {
    if (!certPath || !fs.existsSync(certPath)) return null;
    var c = new crypto.X509Certificate(fs.readFileSync(certPath));
    var cn = '';
    var m = /CN=([^\n,\/]+)/.exec(String(c.subject || ''));
    if (m) cn = m[1].trim();
    return {
      subject: cn,
      validTo: c.validTo,
      daysLeft: Math.max(0, Math.round((new Date(c.validTo).getTime() - Date.now()) / 86400000)),
      selfSigned: String(c.issuer) === String(c.subject),
      sha256: String(c.fingerprint256 || '').replace(/:/g, '').toLowerCase()
    };
  } catch (_) { return null; }
}

/** Resolve a hostname through the SYSTEM resolver and time it. */
function bkDnsCheck(host) {
  return new Promise(function (resolve) {
    var started = Date.now();
    dns.lookup(host || 'www.gstatic.com', { family: 4 }, function (err, address) {
      resolve({ host: host || 'www.gstatic.com', ok: !err, address: address || '', ms: Date.now() - started, error: err ? String(err.code || err.message) : '' });
    });
  });
}

/** TCP connect check against the public address (firewall / hairpin sanity). */
function bkTcpReach(host, port, timeoutMs) {
  return new Promise(function (resolve) {
    var started = Date.now();
    var sock = net.connect(port, host);
    var done = false;
    function finish(ok, err) {
      if (done) return;
      done = true;
      try { sock.destroy(); } catch (_) {}
      resolve({ ok: ok, ms: Date.now() - started, error: ok ? '' : String(err || 'failed') });
    }
    sock.setTimeout(timeoutMs || 2500);
    sock.on('connect', function () { finish(true, ''); });
    sock.on('timeout', function () { finish(false, 'timeout'); });
    sock.on('error', function (e) { finish(false, (e && e.code) || (e && e.message) || 'error'); });
  });
}

/**
 * Build the panel health object. Pure read: never starts/stops a service.
 * `ctx`: { config, stateManager, engines, host, linkGen }
 */
async function bkHealthSnapshot(ctx) {
  var config = ctx.config || {};
  var st = (ctx.stateManager && ctx.stateManager.state) || {};
  var engines = ctx.engines || {};
  var host = String(ctx.host || '').trim();
  var warnings = [];
  var checks = {};

  var sbVersion = (ctx.versions && ctx.versions.singbox) || bkReadBinaryVersion(config.paths && config.paths.singboxBin, ['version']) || String(config.singBoxVersion || '').replace(/^v/i, '');
  var xrayVersion = (ctx.versions && ctx.versions.xray) || bkReadBinaryVersion(config.paths && config.paths.xrayBin, ['version']) || String(config.xrayVersion || '').replace(/^v/i, '');
  checks.engines = {
    singbox: !!engines.singbox,
    xray: !!engines.xray,
    singboxVersion: sbVersion,
    xrayVersion: xrayVersion,
    modernSingBox: bkVerAtLeast(sbVersion, '1.13.0')
  };
  if (!engines.singbox) warnings.push('موتور sing-box اجرا نشده است؛ هیچ کانفیگ غیر-Realityی وصل نمی‌شود.');
  if (sbVersion && !bkVerAtLeast(sbVersion, '1.14.0')) {
    warnings.push('نسخهٔ sing-box قدیمی است (' + sbVersion + '). برای کارکرد Reality با کلاینت‌های جدید، نسخهٔ ۱.۱۴ یا بالاتر لازم است.');
  }

  // Host sanity: configs pointing at a local/private address can never be imported successfully.
  checks.host = { value: host, local: bkIsLoopbackHost(host), forceHost: config.forceHost || '', domain: config.domain || '' };
  if (bkIsLoopbackHost(host)) {
    warnings.push('آدرس لینک‌ها محلی است (' + (host || 'خالی') + ')؛ روی گوشی/کامپیوتر دیگر وصل نمی‌شود. مقدار DOMAIN یا FORCE_HOST را روی دامنه/آی‌پی عمومی سرور بگذار.');
  }

  // DNS: the server's resolver decides whether any outbound can even resolve a name.
  let bkDnsMode = 'local';
  try { bkDnsMode = String(BkSettings.getProtocols().tuning.serverDnsMode || 'local'); } catch (_) {}
  if (process.env.SB_DNS) bkDnsMode = String(process.env.SB_DNS).toLowerCase();
  checks.dns = { mode: bkDnsMode };
  checks.dns.system = await bkDnsCheck('www.gstatic.com');
  if (!checks.dns.system.ok) {
    warnings.push('سرور نمی‌تواند نام دامنه را resolve کند (' + checks.dns.system.error + ')؛ خروجی همهٔ کانفیگ‌ها از کار می‌افتد.');
  }

  // Certificate (self-signed edge): expiry and pin.
  var certPath = config.paths && config.paths.certPath;
  checks.cert = bkCertInfo(certPath);
  if (checks.cert && checks.cert.daysLeft <= 7) {
    warnings.push('گواهی TLS تا ' + checks.cert.daysLeft + ' روز دیگر منقضی می‌شود؛ کلاینت‌های TLS ممکن است رد کنند.');
  }

  // Public reachability of the multiplexer port from this host. Hairpin NAT can make this
  // fail even when the port is open to the world, so it is advisory, not fatal.
  checks.publicPort = Number(config.publicPort) || 0;
  checks.publicReach = null;
  var probeIp = String(st.publicIp || '').trim();
  if (probeIp && !bkIsLoopbackHost(probeIp) && probeIp !== host) {
    checks.publicReach = await bkTcpReach(probeIp, checks.publicPort, 2500);
    if (!checks.publicReach.ok) {
      warnings.push('اتصال به پورت ' + checks.publicPort + ' روی آی‌پی عمومی از خود سرور برقرار نشد (' + checks.publicReach.error + '). اگر از بیرون هم بسته است، فایروال/پورت را بررسی کن.');
    }
  }

  // Recent engine errors - the concrete reason a running engine still refuses clients.
  checks.engineErrors = {
    singbox: bkTailErrors(config.paths && config.paths.singboxLog, 3),
    xray: bkTailErrors(config.paths && config.paths.xrayLog, 3)
  };

  checks.lastProbe = {
    at: bkHealthState.probeAt,
    target: bkHealthState.probeTarget,
    busy: bkHealthState.probeBusy,
    error: bkHealthState.probeError,
    results: bkHealthState.probeResults || []
  };

  return {
    ok: warnings.length === 0,
    at: Date.now(),
    version: { singbox: sbVersion, xray: xrayVersion },
    warnings: warnings,
    checks: checks
  };
}

// ===== BK_CONFIG_QUALITY_APPLIED: what the panel exports =====
//
// The panel can ROUTE more transports than it should HAND OUT. A subscription is the only
// artefact a user actually touches, so every link in it has to be one that (a) encrypts on
// the wire, (b) a current client can import without extra steps, and (c) can be cut per user.
//
// Two rules:
//
//   1. ENCRYPTED ONLY. VLESS has no cryptography of its own - `security=none` means the UUID
//      and every byte of the session travel in clear text, and a plaintext WebSocket handshake
//      to a random port is itself a signature. Those links are no longer exported. TLS is
//      always available in this architecture (the internal HTTPS terminator serves WS
//      and XHTTP on the same port), so nothing is lost.
//
//   2. RANKED. Reality is the first node because it needs no domain and no certificate and
//      survives SNI filtering; the TLS transports follow in order of client compatibility.
//      A user importing the first entry gets the best transport by default.
//
// EXPORT_PLAINTEXT=1 restores the old behaviour (kept for debugging a specific client).

const BK_ENCRYPTED_ONLY = !/^(1|true|yes|on)$/i.test(String(process.env.EXPORT_PLAINTEXT || ''));

/** Rank of a transport for export order (lower = offered first). */
function bkTransportRank(node) {
  const t = String((node && node.type) || '').toUpperCase();
  if (/REALITY/.test(t)) return 0;
  if (/WS-TLS$/.test(t)) return 10;
  if (/GRPC-TLS$/.test(t)) return 30;
  if (/XHTTP-TLS$/.test(t)) return 40;
  if (/TLS/.test(t)) return 50;
  return 90;
}

/** True when the transport protects the session itself (Reality, TLS, or an AEAD protocol). */
function bkNodeEncrypted(node) {
  const t = String((node && node.type) || '').toUpperCase();
  if (!t) return false;
  if (/REALITY/.test(t)) return true;
  if (/TLS/.test(t)) return true;
  // Shadowsocks carries its own AEAD layer; the native form is disabled by policy but the
  // check keeps this helper honest if it is ever re-enabled.
  if (/^SHADOWSOCKS$/.test(t)) return true;
  return false;
}

/** Filter + order the nodes that go into a subscription. */
function bkQualityNodes(nodes) {
  let list = (nodes || []).filter(Boolean);
  if (BK_ENCRYPTED_ONLY) list = list.filter(bkNodeEncrypted);
  return list
    .map((n, i) => ({ n, i, r: bkTransportRank(n) }))
    .sort((a, b) => (a.r - b.r) || (a.i - b.i))
    .map((x) => x.n);
}

// BK_BINVERIFY_APPLIED: confirm a downloaded engine binary is complete and runnable.
// A truncated/partial download still passes a naive size check, so we validate structure
// first and only then execute the binary.
//
// Order matters: the structural check is deterministic, cheap and platform-independent.
// Executing the binary is a secondary confirmation, because in a sandboxed/restricted
// container spawnSync can fail with EBUSY/EACCES for reasons that say nothing about the
// file. A binary that is structurally sound but merely unspawnable must NOT be deleted.
function bkWalker(e) {
  return String((e && e.message) || '');
}

// Structural validity: correct magic, plausible size, and no zero-padded tail (the
// signature of an interrupted download).
function bkBinaryLooksIntact(bin) {
  let fd = null;
  try {
    const size = fs.statSync(bin).size;
    if (size < 1024 * 1024) return false; // engines are always multi-MB
    fd = fs.openSync(bin, 'r');
    const head = Buffer.alloc(4);
    fs.readSync(fd, head, 0, 4, 0);
    const isWin = os.platform() === 'win32';
    const magicOk = isWin
      ? (head[0] === 0x4d && head[1] === 0x5a)                       // MZ
      : (head[0] === 0x7f && head[1] === 0x45 && head[2] === 0x4c && head[3] === 0x46); // ELF
    if (!magicOk) return false;

    // A truncated download (aborted mid-stream) commonly ends in a run of zero bytes.
    const tail = Buffer.alloc(4096);
    const start = Math.max(0, size - tail.length);
    const n = fs.readSync(fd, tail, 0, tail.length, start);
    let zeros = 0;
    for (let i = 0; i < n; i++) if (tail[i] === 0) zeros++;
    if (n > 0 && zeros / n > 0.98) return false; // trailing zero padding -> incomplete
    return true;
  } catch (_) {
    return false;
  } finally {
    if (fd !== null) { try { fs.closeSync(fd); } catch (_) {} }
  }
}

function verifyBinary(bin, args) {
  try {
    if (!fs.existsSync(bin)) return false;
    if (!bkBinaryLooksIntact(bin)) return false;

    const res = spawnSync(bin, args || ['version'], { encoding: 'utf8', timeout: 8000 });
    if (res.status === 0) return true;

    // The file looks structurally valid but the OS refused to run it (busy image,
    // noexec mount, sandbox policy). That is not evidence of corruption - keep it.
    const msg = bkWalker(res.error);
    if (/\bEBUSY\b|\bEPERM\b|\bEACCES\b|\bENOEXEC\b/i.test(msg)) return true;

    // It ran and failed, or failed for a reason we cannot excuse.
    return false;
  } catch (_) {
    return false;
  }
}

// BK_ANTIDPI_APPLIED: convert one normalized sing-box outbound into an Xray client
// outbound. The panel's generators all emit a sing-box outbound shape, so this is the
// single place that needs to know the Xray schema.
let _bkXrayVerCache = { bin: '', mtime: 0, ver: '' };
/** Installed Xray binary version, cached by path+mtime (spawning a binary per request is costly). */
function bkInstalledXrayVersion(bin) {
  try {
    if (!bin || !fs.existsSync(bin)) return '';
    const st = fs.statSync(bin);
    if (_bkXrayVerCache.bin === bin && _bkXrayVerCache.mtime === st.mtimeMs) return _bkXrayVerCache.ver;
    const ver = bkReadBinaryVersion(bin, ['version']) || '';
    _bkXrayVerCache = { bin, mtime: st.mtimeMs, ver };
    return ver;
  } catch (_) { return ''; }
}
/** Xray >= 26.x removed vnext/servers outbound settings in favor of flat settings. */
function bkXrayUsesFlatSettings(bin) {
  const v = bkInstalledXrayVersion(bin);
  if (!v) return false;
  const m = /^v?(\d+)(?:\.(\d+))?/.exec(String(v).trim());
  if (!m) return false;
  const major = Number(m[1] || 0);
  return major >= 26;
}
/** Convert an internal vnext/servers outbound object to the flat Xray >= 26 shape. */
function bkXrayFlattenOutbound(ob) {
  if (!ob || typeof ob !== 'object' || !ob.settings || typeof ob.settings !== 'object') return ob;
  const s = ob.settings;
  const proto = String(ob.protocol || '').toLowerCase();
  if ((proto === 'vless' || proto === 'vmess') && Array.isArray(s.vnext) && s.vnext[0]) {
    const v = s.vnext[0] || {};
    const u = (Array.isArray(v.users) && v.users[0]) || {};
    const flat = { address: v.address, port: v.port, id: u.id };
    if (proto === 'vless') {
      flat.encryption = u.encryption || 'none';
      if (u.flow) flat.flow = u.flow;
    } else {
      if (u.alterId !== undefined) flat.alterId = u.alterId;
      if (u.security) flat.security = u.security;
    }
    const out = Object.assign({}, ob, { settings: flat });
    if (out.mux) { flat.multiplex = out.mux; delete out.mux; }
    return out;
  }
  if (proto === 'trojan' && Array.isArray(s.servers) && s.servers[0]) {
    const sv = s.servers[0] || {};
    const out = Object.assign({}, ob, { settings: { address: sv.address, port: sv.port, password: sv.password } });
    if (out.mux) { out.settings.multiplex = out.mux; delete out.mux; }
    return out;
  }
  if (proto === 'shadowsocks' && Array.isArray(s.servers) && s.servers[0]) {
    const sv = s.servers[0] || {};
    return Object.assign({}, ob, { settings: { address: sv.address, port: sv.port, method: sv.method, password: sv.password } });
  }
  return ob;
}
function bkXrayOutboundForClient(ob, bin) {
  return bkXrayUsesFlatSettings(bin) ? bkXrayFlattenOutbound(ob) : ob;
}

function bkXrayOutboundFromSingbox(ob, pcs, tuning) {
  if (!ob || !ob.server || !ob.server_port) return null;
  const tu = tuning || {};
  const useFrag = tu.fragmentEnabled !== false;
  const tag = ob.tag || 'proxy';
  const tr = ob.transport || {};
  const stream = {};

  // ---- transport ----
  if (tr.type === 'ws') {
    stream.network = 'ws';
    const wsHost = (tr.headers && (tr.headers.Host || tr.headers.host)) || '';
    stream.wsSettings = Object.assign({ path: tr.path || '/' }, wsHost ? { host: wsHost, headers: { Host: wsHost } } : { headers: tr.headers || {} });
  } else if (tr.type === 'grpc') {
    stream.network = 'grpc';
    stream.grpcSettings = { serviceName: tr.service_name || '' };
  } else {
    stream.network = 'tcp';
  }

  // ---- security ----
  const tls = ob.tls || {};
  const fp = (tls.utls && tls.utls.fingerprint) || 'chrome';
  if (tls.enabled && tls.reality && tls.reality.enabled) {
    stream.security = 'reality';
    stream.realitySettings = {
      serverName: tls.server_name || ob.server,
      publicKey: tls.reality.public_key || '',
      shortId: tls.reality.short_id || '',
      fingerprint: fp,
      spiderX: '/'
    };
  } else if (tls.enabled) {
    stream.security = 'tls';
    stream.tlsSettings = { serverName: tls.server_name || ob.server, fingerprint: fp };
    if (tls.insecure && pcs) stream.tlsSettings.pinnedPeerCertSha256 = pcs;
    if (Array.isArray(tls.alpn) && tls.alpn.length) stream.tlsSettings.alpn = tls.alpn.slice();
  } else {
    stream.security = 'none';
  }

  // ---- socket policy (FIX: Xray fragmentation works ONLY via dialerProxy -> freedom outbound!) ----
  const sockopt = {
    tcpFastOpen: true,
    tcpNoDelay: true,
    tcpKeepAliveIdle: 60,
    tcpKeepAliveInterval: 30,
    domainStrategy: 'UseIP'
  };
  if (useFrag && stream.security !== 'none') {
    sockopt.dialerProxy = 'fragment';
  }
  stream.sockopt = sockopt;

  // ---- protocol settings ----
  let protocol, settings;
  if (ob.type === 'vless') {
    protocol = 'vless';
    const u = { id: ob.uuid, encryption: 'none' };
    if (ob.flow) u.flow = ob.flow;
    settings = { vnext: [{ address: ob.server, port: ob.server_port, users: [u] }] };
  } else if (ob.type === 'vmess') {
    protocol = 'vmess';
    settings = { vnext: [{ address: ob.server, port: ob.server_port, users: [{ id: ob.uuid, alterId: ob.alter_id || 0, security: ob.security || 'auto' }] }] };
  } else if (ob.type === 'trojan') {
    protocol = 'trojan';
    settings = { servers: [{ address: ob.server, port: ob.server_port, password: ob.password }] };
  } else if (ob.type === 'shadowsocks') {
    protocol = 'shadowsocks';
    settings = { servers: [{ address: ob.server, port: ob.server_port, method: ob.method, password: ob.password }] };
  } else {
    return null;
  }

  const out = { protocol, tag, settings, streamSettings: stream };
  const isVision = (ob.type === 'vless' && ob.flow === 'xtls-rprx-vision');
  const isGrpc = tr.type === 'grpc';
  if (tu.muxEnabled !== false && !isVision && !isGrpc && ob.type !== 'shadowsocks') {
    out.mux = { enabled: true, concurrency: Math.max(1, Math.min(32, Number(tu.muxMaxStreams) || 8)), xudpConcurrency: 16, xudpProxyUDP443: 'reject' };
  } else if (isVision) {
    out.packetEncoding = 'xudp';
  }
  return out;
}

class TcpRouter {
  constructor(config, targetPorts, expressServer, expressApp) {
    this.config = config;
    this.ports = targetPorts;
    this.httpServer = expressServer;
    this.expressApp = expressApp || (expressServer && expressServer.listeners('request')[0]);
    this.server = null;
    this.httpsServer = null;
    this.internalHttpsPort = null;
    this._sbTracker = null;
  }

  /** Connect SingBoxEngine so TcpRouter reconciles short-lived & tail-burst bytes cleanly. */
  setSingBoxTracker(sbEngine) {
    this._sbTracker = sbEngine || null;
  }

  /** Reconcile a closed sing-box TCP socket against clash_api so short requests aren't lost and long ones aren't double-counted. */
  _reconcileSingBoxSocket(srcPort, up, down, uidHint) {
    if (!srcPort && !uidHint) return;
    const sb = this._sbTracker;
    const timer = setTimeout(() => {
      try {
        if (sb && sb.consumePortReset(srcPort)) return;
        const clash = (sb && srcPort) ? sb.getClashPortStats(srcPort) : null;
        const uid = (clash && clash.uid) || (sb && srcPort && sb.uidForPort(srcPort)) || uidHint || '';
        if (!uid) return;
        if (!clash) {
          if (up > 0 || down > 0) BkUsers.addUsage(uid, up, down);
          return;
        }
        // Only capture meaningful final bursts missed between 1s clash_api polls (ignore tiny TLS/framing overhead).
        const extraUp = (up > clash.up + 16384 && up > clash.up * 1.08) ? Math.floor(up - clash.up) : 0;
        const extraDown = (down > clash.down + 16384 && down > clash.down * 1.08) ? Math.floor(down - clash.down) : 0;
        if (extraUp > 0 || extraDown > 0) BkUsers.addUsage(uid, extraUp, extraDown);
      } catch (_) {}
    }, 1600);
    if (timer.unref) timer.unref();
  }

  pipeToBackend(clientSocket, firstChunk, targetPort, label, bkUid) {
    clientSocket.setTimeout(0);
    clientSocket.setKeepAlive(true, 10000);
    clientSocket.setNoDelay(true);

    const isInternal = label === 'Internal-HTTPS';
    const isSbLabel = !isInternal && label !== 'VLESS-XHTTP' && label !== 'Shadowsocks-WS';

    const backend = net.connect(targetPort, '127.0.0.1', () => {
      if (clientSocket.destroyed) { try { backend.destroy(); } catch {} return; }
      backend.setTimeout(0);
      backend.setKeepAlive(true, 10000);
      backend.setNoDelay(true);
      if (firstChunk && firstChunk.length && !backend.destroyed) backend.write(firstChunk);
      if (!isInternal) { // decrypted WS / XHTTP traffic is metered inside the HTTPS server
        const firstLen = firstChunk ? firstChunk.length : 0;
        BkTraffic.add(label, firstLen, 0);
        BkTraffic.meter(label, clientSocket, backend);
        if (isSbLabel && this._sbTracker && this._sbTracker.isAccountingActive()) {
          const srcPort = backend.localPort || 0;
          let sUp = firstLen;
          let sDown = 0;
          let done = false;
          clientSocket.on('data', (b) => { sUp += b.length; });
          backend.on('data', (b) => { sDown += b.length; });
          if (bkUid) { BkUsers.track(bkUid, clientSocket); BkUsers.track(bkUid, backend); }
          const flush = () => {
            if (done) return;
            done = true;
            this._reconcileSingBoxSocket(srcPort, sUp, sDown, bkUid);
          };
          clientSocket.once('close', flush);
          backend.once('close', flush);
        } else if (bkUid) {
          BkUsers.addUsage(bkUid, firstLen, 0);
          BkUsers.meter(bkUid, clientSocket, backend);
        } else if (isSbLabel && this._sbTracker) {
          // Fallback when clash_api is unavailable: correlate via sing-box INFO logs on close.
          const srcPort = backend.localPort || 0;
          let sUp = firstLen;
          let sDown = 0;
          let done = false;
          clientSocket.on('data', (b) => { sUp += b.length; });
          backend.on('data', (b) => { sDown += b.length; });
          const flush = () => {
            if (done) return;
            done = true;
            const uid = this._sbTracker.uidForPort(srcPort);
            if (uid && (sUp > 0 || sDown > 0)) BkUsers.addUsage(uid, sUp, sDown);
          };
          clientSocket.once('close', flush);
          backend.once('close', flush);
        }
      }
      clientSocket.pipe(backend);
      backend.pipe(clientSocket);
      clientSocket.resume();
    });

    backend.on('error', (err) => {
      const now = Date.now();
      if (!this._lastWarns) this._lastWarns = {};
      if (!this._lastWarns[label] || now - this._lastWarns[label] > 15000) {
        Logger.warn(`TCP Router: ${label} backend on :${targetPort} unreachable (${err.message})`);
        this._lastWarns[label] = now;
      }
      try { clientSocket.destroy(); } catch {}
    });

    clientSocket.on('error', () => {
      try { backend.destroy(); } catch {}
    });
    clientSocket.once('close', () => { try { backend.destroy(); } catch {} });
    backend.once('close', () => { try { clientSocket.destroy(); } catch {} });
  }

  /** Force rebuild of Reality SNI -> port map after live protocol edits. */
  invalidateRealityMap() {
    this._bkRealityMap = null;
  }

  /** BK_REALITY_MESH_APPLIED: SNI -> loopback port for the Reality mesh. */
  _realityPorts() {
    if (!this._bkRealityMap) {
      try { this._bkRealityMap = bkRealityPortMap(this.config, this.ports); } catch (_) { this._bkRealityMap = {}; }
    }
    return this._bkRealityMap;
  }

  attachUpgradeHandlers(server) {
    server.on('upgrade', (req, socket, head) => {
      socket.setTimeout(0);
      socket.setKeepAlive(true, 10000);
      socket.setNoDelay(true);

      let url = req.url || '';
      try { url = decodeURIComponent(url.split('?')[0]); } catch (_) { url = url.split('?')[0]; }
      // BK_PROTOCOLS_APPLIED: exact path routing (longest path first, so ".../vmess" never matches ".../ws").
      const pp = this.config.panelPath;
      const P = bkPaths();
      const en = this.config.enable || {};
      const routes = [
        [P.vlessWs, `/${pp}-ws`, (en.vlessWs || en.vlessWsTls) ? this.ports.vlessWs : null, 'VLESS-WS'],
        [P.vmessWs, `/${pp}-vmess`, (en.vmessWs || en.vmessWsTls) ? this.ports.vmessWs : null, 'VMess-WS'],
        [P.trojanWs, `/${pp}-trojan`, (en.trojanWs || en.trojanWsTls) ? this.ports.trojanWs : null, 'Trojan-WS'],
        [P.xhttp, `/${pp}-xh`, en.vlessXhttp ? this.config.xhttpPort : null, 'VLESS-XHTTP'],
        [P.ssWs, `/${pp}-ss`, en.ssWs ? this.config.ssWsPort : null, 'Shadowsocks-WS']
      ];
      const hit = (p) => url === p || url.startsWith(p + '/');

      const bkUid = bkUidFromUrl(req.url);
      // Immediately reject revoked users even during the short engine reload window.
      if (bkUid) {
        const uRec = BkUsers.byUid(bkUid);
        if (uRec && !BkUsers.isActive(uRec)) {
          try { socket.write('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n'); } catch (_) {}
          try { socket.destroy(); } catch (_) {}
          return;
        }
      }

      let destPort = null;
      let label = 'Unknown Upgrade';
      for (const [branded, legacy, port, lbl] of routes) {
        if (hit(branded) || hit(legacy)) { if (port) { destPort = port; label = lbl; } break; }
      }

      this._upgradeCount = (this._upgradeCount || 0) + 1;
      if (this._upgradeCount <= 20 || !destPort) {
        Logger.info(`WS upgrade #${this._upgradeCount} ${label} path=${url.slice(0, 80)} host=${req.headers.host || '-'}${destPort ? ' -> :' + destPort : ' -> 404 (no route)'}`);
      }

      if (!destPort) {
        socket.write('HTTP/1.1 404 Not Found\r\nConnection: close\r\n\r\n');
        socket.destroy();
        return;
      }

      const backend = net.connect(destPort, '127.0.0.1', () => {
        backend.setTimeout(0);
        backend.setKeepAlive(true, 10000);
        backend.setNoDelay(true);

        let headersStr = `${req.method} ${req.url} HTTP/${req.httpVersion}\r\n`;
        for (let i = 0; i < req.rawHeaders.length; i += 2) {
          headersStr += `${req.rawHeaders[i]}: ${req.rawHeaders[i + 1]}\r\n`;
        }
        headersStr += '\r\n';

        backend.write(headersStr);
        if (head && head.length > 0) {
          backend.write(head);
        }

        const headLen = head && head.length ? head.length : 0;
        BkTraffic.add(label, headLen, 0);
        BkTraffic.meter(label, socket, backend);
        const isSbWs = label === 'VLESS-WS' || label === 'VMess-WS' || label === 'Trojan-WS';
        if (isSbWs && this._sbTracker && this._sbTracker.isAccountingActive()) {
          const srcPort = backend.localPort || 0;
          let sUp = headLen;
          let sDown = 0;
          let done = false;
          socket.on('data', (b) => { sUp += b.length; });
          backend.on('data', (b) => { sDown += b.length; });
          if (bkUid) { BkUsers.track(bkUid, socket); BkUsers.track(bkUid, backend); }
          const flush = () => {
            if (done) return;
            done = true;
            this._reconcileSingBoxSocket(srcPort, sUp, sDown, bkUid);
          };
          socket.once('close', flush);
          backend.once('close', flush);
        } else if (bkUid) {
          BkUsers.addUsage(bkUid, headLen, 0);
          BkUsers.meter(bkUid, socket, backend);
        } else if (isSbWs && this._sbTracker) {
          const srcPort = backend.localPort || 0;
          let sUp = headLen;
          let sDown = 0;
          let done = false;
          socket.on('data', (b) => { sUp += b.length; });
          backend.on('data', (b) => { sDown += b.length; });
          const flush = () => {
            if (done) return;
            done = true;
            const uid = this._sbTracker.uidForPort(srcPort);
            if (uid && (sUp > 0 || sDown > 0)) BkUsers.addUsage(uid, sUp, sDown);
          };
          socket.once('close', flush);
          backend.once('close', flush);
        }
        socket.pipe(backend);
        backend.pipe(socket);
      });

      let bkConnected = false;
      backend.once('connect', () => { bkConnected = true; });
      backend.on('error', (err) => {
        if (!bkConnected) {
          const now = Date.now();
          if (!this._lastUpErr || now - this._lastUpErr > 15000) {
            this._lastUpErr = now;
            Logger.error(`${label} backend :${destPort} unreachable (${err.message}) - is sing-box running? See sing-box.log`);
          }
          try { socket.end('HTTP/1.1 502 Bad Gateway\r\nConnection: close\r\nContent-Length: 0\r\n\r\n'); } catch {}
        }
        try { socket.destroy(); } catch {}
      });

      socket.on('error', () => {
        try { backend.destroy(); } catch {}
      });
      socket.on('close', () => { try { backend.destroy(); } catch {} });
      backend.on('close', () => { try { socket.destroy(); } catch {} });
    });
  }

  async setupInternalHttps() {
    // BK_PROTOCOLS_APPLIED: one internal TLS terminator for everything TLS on the shared port:
    //   ALPN http/1.1 -> Express panel / subscription + WS / XHTTP upgrades (as before)
    //   ALPN h2       -> per-stream router: gRPC service path -> sing-box VLESS-gRPC (h2c), anything else -> panel
    // (Xray clients with a uTLS fingerprint offer "h2,http/1.1" for gRPC exactly like a browser, so the choice
    //  has to be made per HTTP/2 stream, not from the ClientHello.)
    try {
      const certs = ensureTlsCertificates(this.config.paths.certPath, this.config.paths.keyPath, this.config.domain || 'localhost');
      if (!certs || !certs.cert || !certs.key) return;

      const handler = this.expressApp || (this.httpServer && this.httpServer.listeners('request')[0]);
      this.h1Server = http.createServer(handler);
      this.h1Server.keepAliveTimeout = 120000;
      this.h1Server.headersTimeout = 125000;
      this.h1Server.requestTimeout = 0;
      this.h1Server.timeout = 0;
      this.attachUpgradeHandlers(this.h1Server);

      const grpcBackend = this.config.enable.vlessGrpcTls && this.ports.vlessGrpc;
      if (grpcBackend) this._setupH2Router();
      const h1 = this.h1Server;
      const h2 = this.h2Server;

      const pset = BkSettings.getProtocols();
      const tlsSet = pset.tls || {};
      const minVersion = tlsSet.minVersion === '1.3' ? 'TLSv1.3' : 'TLSv1.2';
      const maxVersion = tlsSet.maxVersion === '1.2' ? 'TLSv1.2' : 'TLSv1.3';
      const tlsOpts = {
        cert: certs.cert,
        key: certs.key,
        ALPNProtocols: grpcBackend ? ['h2', 'http/1.1'] : ['http/1.1'],
        minVersion,
        maxVersion
      };
      if (Array.isArray(tlsSet.cipherSuites) && tlsSet.cipherSuites.length) tlsOpts.ciphers = tlsSet.cipherSuites.join(':');
      this.httpsServer = tls.createServer(tlsOpts, (sock) => {
        sock.on('error', () => {});
        if (sock.alpnProtocol === 'h2' && h2) h2.emit('connection', sock);
        else h1.emit('connection', sock);
      });
      this.httpsServer.on('tlsClientError', () => {});

      await new Promise((resolve) => {
        this.httpsServer.listen(0, '127.0.0.1', () => {
          this.internalHttpsPort = this.httpsServer.address().port;
          Logger.item('Internal HTTPS Port', this.internalHttpsPort);
          resolve();
        });
        this.httpsServer.on('error', (err) => {
          Logger.warn(`Internal HTTPS server failed to start: ${err.message}`);
          resolve();
        });
      });
    } catch (err) {
      Logger.warn(`Internal HTTPS setup error: ${err.message}`);
    }
  }

  /** Rebuild the internal TLS terminator after TLS / gRPC protocol edits (live, no restart). */
  refreshInternalHttps() {
    const oldHttps = this.httpsServer;
    const oldH1 = this.h1Server;
    const oldH2 = this.h2Server;
    this.httpsServer = null;
    this.h1Server = null;
    this.h2Server = null;
    this.internalHttpsPort = null;
    try { if (oldHttps) oldHttps.close(); } catch (_) {}
    try { if (oldH1) oldH1.close(); } catch (_) {}
    try { if (oldH2) oldH2.close(); } catch (_) {}
    return this.setupInternalHttps();
  }

  _setupH2Router() {
    const HOP = new Set(['connection', 'keep-alive', 'proxy-connection', 'transfer-encoding', 'upgrade', 'host', 'http2-settings', 'te']);
    const grpcPrefix = '/' + bkPaths().grpcService + '/';
    const big = { initialWindowSize: 4 * 1024 * 1024, maxFrameSize: 64 * 1024 };
    this.h2Server = http2.createServer({ settings: big });
    this.h2Server.on('session', (session) => {
      session.on('error', () => {});
      try { session.setLocalWindowSize(16 * 1024 * 1024); } catch (_) {}
      session.on('close', () => { if (session._bkBackend) { try { session._bkBackend.close(); } catch (_) {} } });
    });
    const backendFor = (session) => {
      let be = session._bkBackend;
      if (be && !be.closed && !be.destroyed) return be;
      be = http2.connect(`http://127.0.0.1:${this.ports.vlessGrpc}`, { settings: big });
      be._bkUp = 0;
      be._bkDown = 0;
      be._bkPort = 0;
      be.on('error', () => {});
      be.on('connect', () => {
        try { be.setLocalWindowSize(16 * 1024 * 1024); } catch (_) {}
        try { if (be.socket && be.socket.localPort) be._bkPort = be.socket.localPort; } catch (_) {}
      });
      be.once('close', () => {
        if (this._sbTracker && be._bkPort) {
          if (this._sbTracker.isAccountingActive()) {
            this._reconcileSingBoxSocket(be._bkPort, be._bkUp, be._bkDown, '');
          } else {
            const uid = this._sbTracker.uidForPort(be._bkPort);
            if (uid && (be._bkUp > 0 || be._bkDown > 0)) BkUsers.addUsage(uid, be._bkUp, be._bkDown);
          }
        }
      });
      session._bkBackend = be;
      return be;
    };
    this.h2Server.on('stream', (stream, headers) => {
      stream.on('error', () => {});
      const p = String(headers[':path'] || '/');
      const fwd = {};
      for (const k of Object.keys(headers)) if (!k.startsWith(':') && !HOP.has(k)) fwd[k] = headers[k];

      if (p.startsWith(grpcPrefix)) {
        let up;
        const beSession = backendFor(stream.session);
        try {
          up = beSession.request({ ...fwd, ':method': headers[':method'] || 'POST', ':path': p, ':scheme': 'http', ':authority': headers[':authority'] || '127.0.0.1', te: 'trailers' }, { endStream: false });
        } catch (_) { try { stream.close(http2.constants.NGHTTP2_INTERNAL_ERROR); } catch (__) {} return; }
        let trailers = null;
        up.on('error', () => { try { stream.close(http2.constants.NGHTTP2_INTERNAL_ERROR); } catch (_) {} });
        up.on('response', (rh) => {
          const out = { ':status': rh[':status'] || 200 };
          for (const k of Object.keys(rh)) if (!k.startsWith(':') && !HOP.has(k)) out[k] = rh[k];
          try { stream.respond(out, { waitForTrailers: true }); } catch (_) { return; }
          up.pipe(stream);
        });
        up.on('trailers', (t) => { trailers = t; });
        stream.on('wantTrailers', () => {
          const t = {};
          if (trailers) for (const k of Object.keys(trailers)) if (!k.startsWith(':')) t[k] = trailers[k];
          if (!Object.keys(t).length) t['grpc-status'] = '0';
          try { stream.sendTrailers(t); } catch (_) {}
        });
        // Meter BOTH directions immediately before piping so upload bytes before response headers are counted!
        BkTraffic.meter('VLESS-gRPC', stream, up);
        stream.on('data', (b) => { beSession._bkUp += b.length; });
        up.on('data', (b) => { beSession._bkDown += b.length; });
        stream.pipe(up);
        stream.on('close', () => { if (!up.closed) { try { up.close(); } catch (_) {} } });
        up.on('close', () => { if (!stream.closed && !stream.headersSent) { try { stream.close(); } catch (_) {} } });
        return;
      }

      // A browser (or other HTTP/2 client) that is not gRPC: relay the request to the panel over HTTP/1.1.
      fwd.host = headers[':authority'] || 'localhost';
      fwd['x-forwarded-proto'] = 'https';
      const rq = http.request({ host: '127.0.0.1', port: this.config.publicPort, method: headers[':method'] || 'GET', path: p, headers: fwd, agent: false });
      rq.on('response', (r) => {
        const out = { ':status': r.statusCode };
        for (const [k, v] of Object.entries(r.headers)) if (!HOP.has(k)) out[k] = v;
        try { stream.respond(out); } catch (_) { r.destroy(); return; }
        r.pipe(stream);
      });
      rq.on('error', () => { try { if (!stream.headersSent) stream.respond({ ':status': 502 }); stream.end(); } catch (_) {} });
      stream.on('close', () => { if (!rq.writableEnded) { try { rq.destroy(); } catch (_) {} } });
      stream.pipe(rq);
    });
  }

  async start() {
    this.httpServer.keepAliveTimeout = 120000;
    this.httpServer.headersTimeout = 125000;
    this.attachUpgradeHandlers(this.httpServer);

    await this.setupInternalHttps();

    this.server = net.createServer((socket) => {
      socket.setTimeout(0);
      socket.setKeepAlive(true, 10000);
      socket.setNoDelay(true);

      // BK_PROTOCOLS_APPLIED: a TLS ClientHello (esp. with post-quantum key shares, ~1.8 KB) often arrives split
      // over several TCP segments; wait for the whole first record so SNI / ALPN routing sees every extension.
      let pending = null;
      let waitTimer = null;
      const clearWait = () => { if (waitTimer) { clearTimeout(waitTimer); waitTimer = null; } };
      const onFirstData = (data) => {
        if (socket.destroyed) { clearWait(); return; }
        pending = pending ? Buffer.concat([pending, data]) : data;
        const needMore = (pending[0] === 0x16 && pending[1] === 0x03 && pending.length >= 5 && pending.length < Math.min(pending.readUInt16BE(3) + 5, 16389))
          || (pending.length < 16 && 'PRI * HTTP/2.0\r\n'.startsWith(pending.toString('latin1')));
        if (needMore) {
          if (!waitTimer) waitTimer = setTimeout(() => { waitTimer = null; socket.removeListener('data', onFirstData); if (!socket.destroyed && pending && pending.length) { socket.pause(); route(pending); } }, 1500);
          return;
        }
        clearWait();
        socket.removeListener('data', onFirstData);
        socket.pause();
        route(pending);
      };
      socket.once('close', clearWait);
      socket.once('error', clearWait);
      socket.on('data', onFirstData);
      const route = (chunk) => {
        if (!chunk || !chunk.length || socket.destroyed) return;

        // 1. SOCKS5 check (byte 0x05)
        if (this.config.enable.socks && this.ports.socks && chunk.length >= 2 && chunk[0] === 0x05) {
          this.pipeToBackend(socket, chunk, this.ports.socks, 'SOCKS5');
          return;
        }

        // 2. TLS ClientHello check (0x16 0x03)
        if (chunk.length >= 3 && chunk[0] === 0x16 && chunk[1] === 0x03) {
          const { sni, alpn } = parseClientHello(chunk);
          let target = null;

          // Priority 1: Reality mesh. Every configured SNI target has its own inbound, so
          // an operator that throttles one hostname never takes the others down.
          const bkRealityMap = this._realityPorts();
          if (this.config.enable.reality && sni && bkRealityMap[sni.toLowerCase()]) {
            target = { port: bkRealityMap[sni.toLowerCase()], label: 'REALITY' };
          }
          // Priority 2: ShadowTLS SNI (if explicitly enabled)
          else if (this.config.enable.shadowTlsVless && this.ports.shadowTls && sni === this.config.shadowTls.sni) {
            target = { port: this.ports.shadowTls, label: 'ShadowTLS-VLESS' };
          }
          // Priority 3: gRPC over TLS. gRPC clients offer ONLY "h2"; browsers / WS / XHTTP clients offer
          // "http/1.1" (often together with h2), so they still reach the internal HTTPS server below.
          // (BK_PROTOCOLS_APPLIED: previously any ClientHello containing h2 - e.g. every browser - went to gRPC.)
          else if (alpn && alpn.includes('h2') && !alpn.includes('http/1.1') && this.config.enable.vlessGrpcTls && this.ports.vlessGrpcTls) {
            target = { port: this.ports.vlessGrpcTls, label: 'VLESS-gRPC' };
          }
          else if (alpn && alpn.includes('h2') && !alpn.includes('http/1.1') && this.config.enable.trojanGrpcTls && this.ports.trojanGrpcTls) {
            target = { port: this.ports.trojanGrpcTls, label: 'Trojan-gRPC-TLS' };
          }
          // Priority 4: Internal HTTPS server (handles VLESS-WS-TLS, VMess-WS-TLS, HTTPS Sub, HTTPS Panel)
          else if (this.internalHttpsPort) {
            target = { port: this.internalHttpsPort, label: 'Internal-HTTPS' };
          }
          // Priority 5: Fallback to vlessWsTls if singbox port is open
          else if (this.config.enable.vlessWsTls && this.ports.vlessWsTls) {
            target = { port: this.ports.vlessWsTls, label: 'VLESS-WS-TLS' };
          }
          // Priority 6: Reality decoy fallback
          else if (this.config.enable.reality && this.ports.reality) {
            target = { port: this.ports.reality, label: 'REALITY-Decoy' };
          }

          if (target) {
            this.pipeToBackend(socket, chunk, target.port, target.label);
            return;
          }
        }

        // 3. HTTP Proxy check (CONNECT or absolute URL)
        if (this.config.enable.httpProxy && this.ports.httpProxy) {
          const headerSnippet = chunk.toString('latin1', 0, Math.min(chunk.length, 256));
          if (/^CONNECT /i.test(headerSnippet) || /^(GET|POST|HEAD) https?:\/\//i.test(headerSnippet)) {
            this.pipeToBackend(socket, chunk, this.ports.httpProxy, 'HTTP-Proxy');
            return;
          }
        }

        // 4. gRPC check (HTTP/2 cleartext connection preface)
        if (this.config.enable.vlessGrpc && this.ports.vlessGrpc && chunk.length >= 16) {
          if (chunk.toString('latin1', 0, 16) === 'PRI * HTTP/2.0\r\n') {
            this.pipeToBackend(socket, chunk, this.ports.vlessGrpc, 'VLESS-gRPC');
            return;
          }
        }

        // 5. Shadowsocks check: raw encrypted stream doesn't look like standard HTTP verbs
        const firstWords = chunk.toString('latin1', 0, Math.min(chunk.length, 8));
        const isHttpVerb = /^(GET|POST|PUT|HEAD|OPTIONS|DELETE|PATCH|TRACE) /i.test(firstWords);

        if (!isHttpVerb && this.config.enable.shadowsocks && this.ports.shadowsocks) {
          this.pipeToBackend(socket, chunk, this.ports.shadowsocks, 'Shadowsocks');
          return;
        }

        // 6. Fallback: Hand off to internal HTTP server (Express panel & WS upgrades)
        socket.unshift(chunk);
        this.httpServer.emit('connection', socket);
        socket.resume();
      };

      socket.on('error', () => {});
    });

    return new Promise((resolve, reject) => {
      this.server.listen(this.config.publicPort, '0.0.0.0', () => {
        Logger.success(`Public TCP multiplexer listening on 0.0.0.0:${this.config.publicPort}`);
        resolve(this.server);
      });
      this.server.on('error', reject);
    });
  }

  stop() {
    if (this.server) {
      try { this.server.close(); } catch {}
    }
    if (this.httpsServer) {
      try { this.httpsServer.close(); } catch {}
    }
    if (this.h1Server) {
      try { this.h1Server.close(); } catch {}
    }
    if (this.h2Server) {
      try { this.h2Server.close(); } catch {}
    }
  }
}

// --- Module: lib/boot.js ---
async function resolvePublicHost(config, savedHost) {
  if (config.forceHost) return config.forceHost;
  const explicitDomain = normalizeHost(process.env.DOMAIN || process.env.SB_DOMAIN || '');
  if (savedHost && !explicitDomain && !bkIsPlatformHost(savedHost)) { Logger.info(`Using public domain saved from an earlier panel visit: ${savedHost}`); return savedHost; }
  if (config.domain) return config.domain;
  if (savedHost && !savedHost.endsWith('.replit.dev')) { Logger.info(`Using public domain saved from an earlier panel visit: ${savedHost}`); return savedHost; }
  if (bkOnReplit()) {
    if (!process.env.REPLIT_DEPLOYMENT) {
      Logger.warn('Running in the Replit editor: the *.replit.dev URL is private and cannot be used for configs.');
      Logger.warn('Publish the app (Reserved VM or Autoscale) and open https://<name>.replit.app/az (or your Worker address).');
    } else {
      Logger.warn('No public domain found in REPLIT_DOMAINS: links use the domain you open the panel with (saved automatically).');
    }
  } else if (bkOnRailway()) {
    Logger.warn('No public domain yet: Railway -> Settings -> Networking -> Generate Domain (port 8080 / the port Railway suggests).');
    Logger.warn('No redeploy or variable needed: links use the domain you open the panel with (it is saved automatically).');
  }
  if (process.env.CFIP) return process.env.CFIP;
  if (process.env.DOMAIN || process.env.SB_DOMAIN) return process.env.DOMAIN || process.env.SB_DOMAIN;

  try {
    const res = await axios.get('https://api.ipify.org?format=text', { timeout: 3500 });
    if (res.data && typeof res.data === 'string' && res.data.trim()) {
      return res.data.trim();
    }
  } catch {}

  try {
    const res = await axios.get('https://ifconfig.me/ip', { timeout: 3500 });
    if (res.data && typeof res.data === 'string' && res.data.trim()) {
      return res.data.trim();
    }
  } catch {}

  try {
    const res = await axios.get('https://1.1.1.1/cdn-cgi/trace', { timeout: 3500 });
    if (res.data && typeof res.data === 'string') {
      const match = res.data.match(/ip=([^\r\n]+)/);
      if (match && match[1]) return match[1].trim();
    }
  } catch {}

  return '127.0.0.1';
}

async function startGate(userConfig = {}) {
  // 1. Banner & notices
  Logger.banner();
  Logger.renewNotice();

  // 2. Build configuration
  const config = buildConfig(userConfig);
  Logger.section('Configuration');
  Logger.item('Public Port', config.publicPort);
  Logger.item('Panel Path', `/${config.panelPath}`);
  Logger.item('Data Directory', config.paths.dataDir);
  {
    const dInfo = resolveDataDir.info || { source: 'unknown' };
    const onRw = !!(process.env.RAILWAY_PROJECT_ID || process.env.RAILWAY_ENVIRONMENT || process.env.RAILWAY_SERVICE_ID || process.env.RAILWAY_PUBLIC_DOMAIN);
    const vol = process.env.RAILWAY_VOLUME_MOUNT_PATH;
    Logger.info(`Data directory: ${config.paths.dataDir} (${dInfo.source})`);
    if (bkOnReplit() && !process.env.BK_DATA_DIR) {
      Logger.warn('Replit: the published app filesystem resets on every Publish (and on Autoscale restarts).');
      Logger.warn('To keep the same configs/password, add Secrets UUID, PANEL_PASSWORD and SUB_TOKEN (all optional).');
    } else if (onRw && !vol) {
      Logger.warn('No Railway Volume attached: panel password, UUID and configs are reset on every redeploy.');
      Logger.warn('Fix (no variables needed): right-click the service -> Attach Volume (any mount path, e.g. /data).');
    } else if (onRw && vol && path.resolve(config.paths.dataDir) !== path.resolve(vol) && !path.resolve(config.paths.dataDir).startsWith(path.resolve(vol) + path.sep)) {
      Logger.warn(`Data directory is outside the attached volume (${vol}); remove BK_DATA_DIR or point it inside the volume to keep data.`);
    }
  }

  BkTraffic.init(config.paths.dataDir);
  BkSettings.init(config.paths.dataDir, config);

  // 3. Persistent state
  const stateMgr = new StateManager(config.paths, config);
  const state = stateMgr.loadOrCreate();
  Logger.item('UUID', bkMask(state.uuid) + (process.env.UUID || process.env.SB_UUID ? ' (from env)' : ' (saved/generated; set UUID to pin it)'));

  // BK_USERS_APPLIED: per-user manager (own config + subscription + quota + expiry).
  BkUsers.init(config.paths.dataDir);
  const bkOwner = BkUsers.ensureOwner(state.uuid);
  BkUsers.check(); // establish the active-set baseline (avoids a needless engine restart on boot)
  Logger.item('User manager', `${BkUsers.list().length} user(s); owner uid ${bkOwner ? bkOwner.uid : '-'}`);

  // 4. Resolve host / IP
  const resolvedHost = await resolvePublicHost(config, state.publicHost || '');
  stateMgr.setPublicIp(resolvedHost);
  Logger.item('Resolved Host', resolvedHost);

  // 5. Allocate dynamic internal ports for ALL cuttable protocols so live toggles work without Node restart!
  // BK_UNIQUE_PORTS_APPLIED: one shared reservation set + one held-open batch keeps every
  // loopback port distinct (a collision used to crash-loop sing-box on boot).
  const allocatedPorts = {};
  const bkReservedPorts = new Set();
  if (Number.isInteger(config.publicPort) && config.publicPort > 0) bkReservedPorts.add(config.publicPort);
  const bkAllocPort = () => allocatePorts(1, { exclude: bkReservedPorts });
  allocatedPorts.vlessWs = await bkAllocPort();
  allocatedPorts.vlessWsTls = await bkAllocPort();
  allocatedPorts.vmessWs = await bkAllocPort();
  allocatedPorts.trojanGrpcTls = await bkAllocPort();
  allocatedPorts.vlessGrpc = await bkAllocPort();
  allocatedPorts.vlessGrpcTls = await bkAllocPort();
  allocatedPorts.trojanWs = await bkAllocPort();
  allocatedPorts.reality = await bkAllocPort();
  allocatedPorts.realityExtra = [];
  for (let bkI = 0; bkI < 5; bkI++) allocatedPorts.realityExtra.push(await bkAllocPort());
  if (config.enable.ssWs) allocatedPorts.ssWs = await bkAllocPort();
  if (config.enable.shadowTlsVless) allocatedPorts.shadowTls = await bkAllocPort();
  if (config.enable.shadowsocks) allocatedPorts.shadowsocks = await bkAllocPort();
  if (config.enable.socks) allocatedPorts.socks = await bkAllocPort();
  if (config.enable.httpProxy) allocatedPorts.httpProxy = await bkAllocPort();
  allocatedPorts.xray = await bkAllocPort();
  allocatedPorts.clashApi = await bkAllocPort();
  allocatedPorts.xrayApi = await bkAllocPort();

  // 6. Manage Binaries
  Logger.section('Engines & Binaries');
  const binManager = new BinaryManager(config);

  const hasSingBox = await binManager.ensureSingBox();
  let hasXray = false;
  if (config.enable.vlessXhttp || config.enable.ssWs) {
    hasXray = await binManager.ensureXray();
  }
  let hasCloudflared = false;
  if (config.enable.argo) {
    hasCloudflared = await binManager.ensureCloudflared();
  }

  // 7. Start Engine Instances
  let singboxInstance = null;
  if (hasSingBox) {
    singboxInstance = new SingBoxEngine(config, stateMgr, allocatedPorts);
    singboxInstance.start();
  } else {
    Logger.warn('sing-box binary could not be started. (Mock/offline mode active).');
  }

  let xrayInstance = null;
  config.xhttpPort = null;
  config.ssWsPort = null;
  if (hasXray && (allocatedPorts.xray || allocatedPorts.ssWs)) {
    xrayInstance = new XrayEngine(config, stateMgr, { xhttp: allocatedPorts.xray, ssWs: allocatedPorts.ssWs, xrayApi: allocatedPorts.xrayApi });
    if (xrayInstance.start()) {
      config.xhttpPort = config.enable.vlessXhttp ? (allocatedPorts.xray || null) : null;
      config.ssWsPort = allocatedPorts.ssWs || null;
    } else {
      Logger.warn('Xray-core did not start; VLESS-XHTTP / Shadowsocks-WS links hidden.');
    }
  } else if (config.enable.vlessXhttp || config.enable.ssWs) {
    Logger.warn('VLESS-XHTTP / Shadowsocks-WS enabled but Xray-core is not available; their links are hidden.');
  }

  let argoInstance = null;
  let argoDomain = null;
  if (hasCloudflared && config.enable.argo) {
    argoInstance = new ArgoTunnel(config, config.publicPort);
    argoDomain = await argoInstance.start();
  }

  // 8. Generate share links & subscriptions (including Xray Anti-DPI JSON!)
  const linkGen = new LinkGenerator(config, stateMgr.state, resolvedHost);
  const compatNodes = linkGen.getAllNodes({ compat: 'v2ray', argoDomain, allowLocalHostLinks: config.allowLocalHostLinks });
  const allNodes = linkGen.getAllNodes({ compat: 'full', argoDomain, allowLocalHostLinks: true });
  const links = compatNodes.map(n => n.uri);
  const clashYaml = linkGen.buildClashMetaYaml(allNodes);
  const singboxJson = linkGen.buildSingBoxClientJson(allNodes);
  const xrayJson = linkGen.buildXrayClientJson(allNodes);

  stateMgr.setLinks(links, clashYaml, singboxJson, xrayJson);

  // 9. HTTP Panel & TCP multiplexer
  const engineStatusGetter = () => ({
    singbox: !!(singboxInstance && singboxInstance.running()),
    xray: !!(xrayInstance && xrayInstance.running()),
    argo: !!(argoInstance && argoInstance.process && !argoInstance.process.killed && argoInstance.process.exitCode === null)
  });

  const getVersions = () => ({
    singbox: (singboxInstance && singboxInstance.installedVersion()) || bkReadBinaryVersion(config.paths.singboxBin, ['version']) || String(config.singBoxVersion || ''),
    xray: (xrayInstance && xrayInstance.installedVersion()) || bkReadBinaryVersion(config.paths.xrayBin, ['version']) || String(config.xrayVersion || ''),
    cloudflared: bkReadBinaryVersion(config.paths.cloudflaredBin, ['version']) || ''
  });

  let tcpRouter = null;

  // BK_USERS_APPLIED: coalesce reload requests into a single engine restart.
  let bkReloadTimer = null;
  const reloadEngines = () => {
    if (bkReloadTimer) return;
    bkReloadTimer = setTimeout(() => {
      bkReloadTimer = null;
      try { if (singboxInstance) singboxInstance.reload(); } catch (err) { Logger.warn('sing-box reload error: ' + err.message); }
      try { if (xrayInstance) xrayInstance.reload(); } catch (err) { Logger.warn('xray reload error: ' + err.message); }
    }, 400);
  };

  const computeTlsSig = (protocols) => {
    const ps = protocols || BkSettings.getProtocols();
    return JSON.stringify({
      min: ps.tls && ps.tls.minVersion,
      max: ps.tls && ps.tls.maxVersion,
      ciphers: ps.tls && ps.tls.cipherSuites,
      vlessGrpcTls: !!config.enable.vlessGrpcTls,
      trojanGrpcTls: !!config.enable.trojanGrpcTls,
      paths: ps.paths || null,
      domain: config.domain || ''
    });
  };
  let bkTlsSig = computeTlsSig();
  const panelHooks = {
    getVersions,
    isXrayStatsActive: () => !!(xrayInstance && xrayInstance.statsActive()),
    getMeteringStatus: () => ({
      singboxClash: !!(singboxInstance && singboxInstance.isAccountingActive()),
      xrayStats: !!(xrayInstance && xrayInstance.statsActive())
    }),
    async onProtocolsChanged(protocols) {
      if (tcpRouter && typeof tcpRouter.invalidateRealityMap === 'function') tcpRouter.invalidateRealityMap();
      let xrayMissing = false;
      if (config.enable.vlessXhttp && !xrayInstance) {
        if (!fs.existsSync(config.paths.xrayBin)) {
          xrayMissing = true;
        } else {
          xrayInstance = new XrayEngine(config, stateMgr, { xhttp: allocatedPorts.xray, ssWs: allocatedPorts.ssWs, xrayApi: allocatedPorts.xrayApi });
        }
      }
      if (config.enable.vlessXhttp && xrayInstance) {
        if (xrayInstance.reload()) config.xhttpPort = allocatedPorts.xray;
      } else if (config.enable.vlessXhttp && xrayMissing) {
        config.xhttpPort = null;
      } else if (!config.enable.vlessXhttp) {
        config.xhttpPort = null;
        if (xrayInstance && xrayInstance.running()) xrayInstance.stop();
      }
      let sbOk = false;
      if (singboxInstance) sbOk = !!singboxInstance.reload();
      else if (fs.existsSync(config.paths.singboxBin)) {
        singboxInstance = new SingBoxEngine(config, stateMgr, allocatedPorts);
        if (tcpRouter && typeof tcpRouter.setSingBoxTracker === 'function') tcpRouter.setSingBoxTracker(singboxInstance);
        sbOk = !!singboxInstance.start();
      }
      // TLS terminator / gRPC ALPN and route prefixes are fixed per server instance: rebuild them when
      // the TLS settings, gRPC toggles or custom paths change so edits apply live without a restart.
      const tlsSig = computeTlsSig(protocols);
      if (tlsSig !== bkTlsSig && tcpRouter && typeof tcpRouter.refreshInternalHttps === 'function') {
        try { await tcpRouter.refreshInternalHttps(); bkTlsSig = tlsSig; }
        catch (err) { Logger.warn('Internal HTTPS refresh failed: ' + err.message); }
      }
      return { singboxReloaded: sbOk, xrayRunning: !!(xrayInstance && xrayInstance.running()), xhttpPort: config.xhttpPort, xrayMissing };
    },
    async regenerateReality() {
      if (!singboxInstance) {
        const kp = crypto.generateKeyPairSync('x25519');
        const priv = kp.privateKey.export({ type: 'pkcs8', format: 'der' }).subarray(-32).toString('base64url');
        const pub = kp.publicKey.export({ type: 'spki', format: 'der' }).subarray(-32).toString('base64url');
        stateMgr.setRealityKeys(priv, pub);
        stateMgr.state.realityShortIds = [];
        bkRealityShortIds(stateMgr.state, bkRealityTargets(config).length);
        stateMgr.save();
        return { publicKey: pub, shortIds: stateMgr.state.realityShortIds };
      }
      const keys = singboxInstance.regenerateRealityKeys();
      if (tcpRouter && typeof tcpRouter.invalidateRealityMap === 'function') tcpRouter.invalidateRealityMap();
      singboxInstance.reload();
      return keys;
    },
    async restartEngines() {
      if (tcpRouter && typeof tcpRouter.invalidateRealityMap === 'function') tcpRouter.invalidateRealityMap();
      if (singboxInstance) singboxInstance.reload({ force: true });
      if (xrayInstance && config.enable.vlessXhttp) xrayInstance.reload({ force: true });
    },
    async restartSingleCore(coreId) {
      if (coreId === 'sing-box') {
        if (tcpRouter && typeof tcpRouter.invalidateRealityMap === 'function') tcpRouter.invalidateRealityMap();
        if (!singboxInstance) return { ok: false, error: 'نمونه sing-box فعال نیست.' };
        const ok = !!singboxInstance.reload({ force: true });
        return { ok, running: !!singboxInstance.running() };
      }
      if (coreId === 'xray') {
        if (!config.enable.vlessXhttp) return { ok: true, running: false, skipped: true };
        if (!xrayInstance) {
          xrayInstance = new XrayEngine(config, stateMgr, { xhttp: allocatedPorts.xray, ssWs: allocatedPorts.ssWs, xrayApi: allocatedPorts.xrayApi });
        }
        const ok = !!xrayInstance.reload({ force: true });
        return { ok, running: !!xrayInstance.running() };
      }
      if (coreId === 'cloudflared') {
        if (!config.enable.argo) return { ok: true, running: false, skipped: true };
        try { if (argoInstance) argoInstance.stop(); } catch (_) {}
        argoInstance = new ArgoTunnel(config, config.publicPort);
        await argoInstance.start();
        const running = !!(argoInstance && argoInstance.process && !argoInstance.process.killed && argoInstance.process.exitCode === null);
        return { ok: running, running };
      }
      return { ok: false, error: 'هسته نامعتبر است.' };
    },
    getCoreConfigPath(coreId) {
      if (coreId === 'sing-box') return singboxInstance && singboxInstance.configPath ? singboxInstance.configPath : path.join(config.paths.dataDir, 'sing-box.json');
      if (coreId === 'xray') return xrayInstance && xrayInstance.configPath ? xrayInstance.configPath : path.join(config.paths.dataDir, 'xray.json');
      return '';
    }
  };

  // Initialize daily core release checker & optional auto-update scheduler (stable only, off by default)
  BkCoreUpdater.init(config.paths.dataDir, config, panelHooks);
  BkCoreUpdater.startScheduler();

  // BK_USERS_APPLIED: a revoked user (quota/expiry/disabled) is cut instantly and the engines reload.
  BkUsers.setCutHook(() => { Logger.info('User access revoked - reloading engines.'); reloadEngines(); });
  BkUsers.setCutProvider((uid) => (singboxInstance ? singboxInstance.cutUser(uid) : 0));
  BkUsers.setLiveProvider((uid) => (singboxInstance ? singboxInstance.liveCount(uid) : 0));
  BkUsers.setResetHook((uid) => { if (singboxInstance) singboxInstance.markUserReset(uid); });
  const bkUserWatch = setInterval(() => {
    try { const r = BkUsers.enforce(); if (r.changed) { Logger.info('Active user set changed - reloading engines.'); reloadEngines(); } } catch (_) {}
  }, 5000);
  if (bkUserWatch.unref) bkUserWatch.unref();

  const { server: expressServer, app: expressApp } = createHttpPanel(config, stateMgr, engineStatusGetter, () => resolvedHost, reloadEngines, panelHooks);
  tcpRouter = new TcpRouter(config, allocatedPorts, expressServer, expressApp);
  if (singboxInstance) tcpRouter.setSingBoxTracker(singboxInstance);
  await tcpRouter.start();

  // 10. Summary
  const panelUrl = (config.forceHttps || bkOnEdgeHost()) && !isIpLiteral(resolvedHost)
    ? `https://${resolvedHost}/${config.panelPath}`
    : `http://${resolvedHost}:${config.publicPort}/${config.panelPath}`;
  Logger.item('Link host / SNI', `${linkGen.host} / ${linkGen.tlsOpt.sni} (port ${linkGen.port}, fp=${linkGen.tlsOpt.fp || 'none'}, alpn=${linkGen.tlsOpt.alpn.join(',') || 'none'})`);
  Logger.section('AZ Panel Active');
  Logger.item('Host', bkPlatformName());
  Logger.item('Web Panel', panelUrl);
  Logger.item('Channel', 'AZ (https://t.me/ArmanAZPC)');

  // Graceful shutdown
  const shutdown = () => {
    Logger.info('Stopping AZ Panel...');
    if (singboxInstance) singboxInstance.stop();
    if (xrayInstance) xrayInstance.stop();
    if (argoInstance) argoInstance.stop();
    if (tcpRouter) tcpRouter.stop();
    try { BkTraffic.save(); } catch (_) {}
    try { BkUsers.save(); } catch (_) {}
    clearInterval(bkUserWatch);
    if (bkReloadTimer) clearTimeout(bkReloadTimer);
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  return {
    config,
    state: stateMgr.state,
    nodes: compatNodes,
    allNodes,
    panelUrl,
    allocatedPorts,
    tcpRouter,
    singboxInstance,
    xrayInstance,
    argoInstance,
    shutdown
  };
}

// --- Auto-start execution ---
if (require.main === module) {
  startGate(BK_CONFIG).catch(err => {
    console.error('[FATAL] Failed to start AZ Panel:', err);
    process.exit(1);
  });
}

module.exports = {
  BK_CONFIG,
  startGate,
  LinkGenerator,
  AssetManager,
  createHttpPanel,
  BkUsers,
  BkTraffic,
  BkSettings,
  BkCoreUpdater,
  BkQr,
  bkSafeHeaderValue,
  bkProbeSniTarget,
  bkSystemStats,
  bkIsBenignEngineLog,
  bkParseCustomNode,
  BkCalendar,
  bkJalaliDate,
  bkJalaliLong,
  bkJalaliToMs,
  bkParseExpiry,
  bkEngineUsers,
  bkApplyUid,
  bkUidFromUrl,
  bkFmtBytes,
  bkCountryFlag,
  bkNormalizeFlag,
  bkSetServerLocation,
  bkCurrentFlag,
  bkServiceName,
  bkSubTitle,
  bkLiveRemark,
  bkRelabelNode,
  bkLiveNodes,
  bkRealityTargets,
  bkRealityShortIds,
  bkHealthSnapshot,
  bkTestNodes,
  bkMigrateSingBoxConfig,
  bkVerAtLeast,
  SingBoxEngine,
  XrayEngine,
  verifyBinary,
  allocatePorts,
  findFreePort,
  bkDropDuplicateInboundPorts
};
