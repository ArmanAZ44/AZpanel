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
  indexHtml: "<!DOCTYPE html>\n<html lang=\"fa\" dir=\"rtl\">\n<head>\n  <meta charset=\"UTF-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0, viewport-fit=cover\">\n  <meta name=\"theme-color\" content=\"#08080A\">\n  <title>AZ | پنل مدیریت</title>\n  <link rel=\"icon\" href=\"data:,\">\n  <link rel=\"stylesheet\" href=\"/az-assets/app.css?v=3.1.0\">\n</head>\n<body>\n  <a href=\"#azMainContent\" class=\"az-skip\">پرش به محتوای اصلی</a>\n\n  <div class=\"az-shell\">\n    <!-- ================= SIDEBAR (right edge in RTL, drawer < 900px) ================= -->\n    <aside class=\"az-side\" id=\"azSide\" aria-label=\"ناوبری اصلی\">\n      <div class=\"az-side-head\">\n        <a href=\"#/home\" class=\"az-side-brand\" data-page=\"home\">\n          <span class=\"az-side-mark\" id=\"azBrandMark\" aria-hidden=\"true\">\n            <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n              <path d=\"M12 3 5 6.8v6c0 4.3 2.9 7.2 7 8 4.1-.8 7-3.7 7-8v-6L12 3z\"/>\n              <path d=\"m9 12 2 2 4-4\"/>\n            </svg>\n          </span>\n          <span class=\"az-side-brandtext\">\n            <b id=\"azBrandName\">AZ Panel</b>\n            <small id=\"azBrandTagline\">مدیریت حرفه‌ای و بدون محدودیت</small>\n          </span>\n        </a>\n        <button type=\"button\" class=\"az-side-fold\" id=\"azFoldBtn\" aria-label=\"جمع کردن منو\" aria-expanded=\"true\" title=\"جمع کردن منو\">\n          <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\">\n            <path d=\"m9 6 6 6-6 6\"/>\n          </svg>\n        </button>\n      </div>\n\n      <nav class=\"az-side-nav\">\n        <span class=\"az-nav-group-lbl\">نمای کلی</span>\n\n        <a href=\"#/home\" class=\"az-nav-item active\" data-page=\"home\" title=\"خانه\">\n          <span class=\"az-nav-ico\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 10.5 12 3l9 7.5\"/><path d=\"M5.5 9.5V20h13V9.5\"/><path d=\"M10 20v-6h4v6\"/></svg></span>\n          <span class=\"az-nav-text\">خانه</span>\n        </a>\n\n        <a href=\"#/users\" class=\"az-nav-item\" data-page=\"users\" title=\"کاربران\">\n          <span class=\"az-nav-ico\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"9\" cy=\"8\" r=\"3.2\"/><path d=\"M3.5 19.5c0-3 2.5-4.6 5.5-4.6s5.5 1.6 5.5 4.6\"/><path d=\"M16.5 6.2a3 3 0 0 1 0 5.6M18 19.5c0-2.1-.7-3.6-1.8-4.4\"/></svg></span>\n          <span class=\"az-nav-text\">کاربران</span>\n          <span class=\"az-nav-count\" id=\"azNavUsers\">۰</span>\n        </a>\n\n        <span class=\"az-nav-group-lbl\">اتصال‌ها</span>\n\n        <a href=\"#/subs\" class=\"az-nav-item\" data-page=\"subs\" title=\"لینک‌های اشتراک\">\n          <span class=\"az-nav-ico\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M10 13a5 5 0 0 0 7.1 0l2.8-2.8a5 5 0 0 0-7.1-7.1L11.2 4.7\"/><path d=\"M14 11a5 5 0 0 0-7.1 0l-2.8 2.8a5 5 0 0 0 7.1 7.1l1.6-1.6\"/></svg></span>\n          <span class=\"az-nav-text\">لینک‌های اشتراک</span>\n        </a>\n\n        <a href=\"#/nodes\" class=\"az-nav-item\" data-page=\"nodes\" title=\"کانفیگ‌ها\">\n          <span class=\"az-nav-ico\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"6\" rx=\"2\"/><rect x=\"3\" y=\"14\" width=\"18\" height=\"6\" rx=\"2\"/><path d=\"M7 7h.01M7 17h.01\"/></svg></span>\n          <span class=\"az-nav-text\">کانفیگ‌ها</span>\n          <span class=\"az-nav-count\" id=\"azNavNodes\">۰</span>\n        </a>\n\n        <a href=\"#/protocols\" class=\"az-nav-item\" data-page=\"protocols\" title=\"پروتکل‌ها و قدرت\">\n          <span class=\"az-nav-ico\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 7h10M18 7h2M4 12h4M12 12h8M4 17h12\"/><circle cx=\"16\" cy=\"7\" r=\"2\"/><circle cx=\"10\" cy=\"12\" r=\"2\"/><circle cx=\"18\" cy=\"17\" r=\"2\"/></svg></span>\n          <span class=\"az-nav-text\">پروتکل‌ها و قدرت</span>\n        </a>\n\n        <span class=\"az-nav-group-lbl\">پایش</span>\n\n        <a href=\"#/usage\" class=\"az-nav-item\" data-page=\"usage\" title=\"ترافیک\">\n          <span class=\"az-nav-ico\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 20V10M10 20V5M16 20v-7M22 20H2\"/></svg></span>\n          <span class=\"az-nav-text\">ترافیک</span>\n        </a>\n\n        <a href=\"#/health\" class=\"az-nav-item\" data-page=\"health\" title=\"سلامت و لاگ‌ها\">\n          <span class=\"az-nav-ico\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 12h3.6l2.1-5.4 3 11 2.4-7.2 1.6 3.2H21\"/></svg></span>\n          <span class=\"az-nav-text\">سلامت و لاگ‌ها</span>\n          <span class=\"az-nav-count\" id=\"azNavHealth\" title=\"امتیاز کیفیت سرویس (از ۱۰۰)\">—</span>\n        </a>\n\n        <span class=\"az-nav-group-lbl\">پیکربندی</span>\n\n        <!-- Expandable Settings Group inside Sidebar -->\n        <div class=\"az-nav-acc\" id=\"azSettingsAcc\">\n          <button type=\"button\" class=\"az-nav-item az-nav-trigger\" id=\"azSettingsToggle\" aria-expanded=\"false\" aria-controls=\"azSettingsSub\" title=\"تنظیمات\">\n            <span class=\"az-nav-ico\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z\"/></svg></span>\n            <span class=\"az-nav-text\">تنظیمات</span>\n            <svg class=\"az-nav-chev\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m6 9 6 6 6-6\"/></svg>\n          </button>\n          <div class=\"az-nav-sub\" id=\"azSettingsSub\" role=\"region\" aria-label=\"زیرمنوهای تنظیمات\">\n            <div class=\"az-nav-sub-inner\">\n              <div class=\"az-nav-sub-title\">تنظیمات</div>\n              <a href=\"#/settings/brand\" class=\"az-nav-sub-item\" data-page=\"settings-brand\">برند و متن</a>\n              <a href=\"#/settings/naming\" class=\"az-nav-sub-item\" data-page=\"settings-naming\">نام‌گذاری</a>\n              <a href=\"#/settings/layout\" class=\"az-nav-sub-item\" data-page=\"settings-layout\">چیدمان</a>\n              <a href=\"#/settings/sections\" class=\"az-nav-sub-item\" data-page=\"settings-sections\">بخش‌ها</a>\n              <a href=\"#/settings/security\" class=\"az-nav-sub-item\" data-page=\"settings-security\">امنیت و بکاپ</a>\n            </div>\n          </div>\n        </div>\n      </nav>\n\n      <div class=\"az-side-foot\">\n        <div class=\"az-side-health\" id=\"azSideHealth\">\n          <span class=\"az-dot ok\" aria-hidden=\"true\"></span>\n          <span class=\"az-side-healthtext\">آنلاین</span>\n        </div>\n        <div class=\"az-side-ram\">\n          <div class=\"az-side-ram-top\"><span>رم سرور</span><b id=\"azSideRamPct\">—</b></div>\n          <div class=\"az-mini-bar\" id=\"azSideRamBar\"><i></i></div>\n        </div>\n        <div class=\"az-side-foot-row\">\n          <a href=\"/az/logout\" id=\"azLogoutLink\" class=\"az-side-logout\" title=\"خروج از پنل\" aria-label=\"خروج از پنل\">\n            <svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\"/><path d=\"m16 17 5-5-5-5\"/><path d=\"M21 12H9\"/></svg>\n            <span>خروج</span>\n          </a>\n        </div>\n      </div>\n    </aside>\n    <div class=\"az-side-scrim\" id=\"azSideScrim\" hidden></div>\n\n    <!-- ================= MAIN COLUMN ================= -->\n    <div class=\"az-main\">\n      <header class=\"az-top\">\n        <div class=\"az-top-start\">\n          <button type=\"button\" class=\"az-top-burger\" id=\"azBurgerBtn\" aria-label=\"باز کردن منو\" aria-expanded=\"false\" aria-controls=\"azSide\">\n            <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"><path d=\"M4 6h16M4 12h16M4 18h16\"/></svg>\n          </button>\n          <div class=\"az-top-titles\">\n            <h1 class=\"az-top-title\" id=\"azPageTitle\">خانه</h1>\n            <p class=\"az-top-crumb\" id=\"azPageCrumb\">نمای کلی سرور و وضعیت سرویس</p>\n          </div>\n        </div>\n\n        <div class=\"az-top-actions\">\n          <button type=\"button\" class=\"az-top-live\" id=\"azTopLive\" title=\"سرعت لحظه‌ای — رفتن به صفحه ترافیک\">\n            <span class=\"az-dot idle\" aria-hidden=\"true\"></span>\n            <bdi class=\"az-top-live-num\" dir=\"ltr\"><b id=\"azTopUp\">0 B</b><i>↑</i> <b id=\"azTopDown\">0 B</b><i>↓</i></bdi>\n          </button>\n\n          <button type=\"button\" class=\"az-cmd-pill\" id=\"azCmdBtn\" aria-label=\"جستجوی سریع\">\n            <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m20 20-3.5-3.5\"/></svg>\n            <span>جستجو در پنل…</span>\n            <kbd dir=\"ltr\">Ctrl K</kbd>\n          </button>\n\n          <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm az-upd-btn\" id=\"azUpdatesBtn\" aria-label=\"بررسی بروزرسانی\" title=\"بروزرسانی پنل و هسته‌ها\">\n            <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 3v12\"/><path d=\"m7 10 5 5 5-5\"/><path d=\"M5 21h14\"/></svg>\n            <span class=\"az-upd-lbl\">بروزرسانی</span>\n            <span class=\"az-upd-dot\" id=\"azUpdatesDot\" hidden aria-hidden=\"true\"></span>\n          </button>\n\n          <a href=\"#/subs\" class=\"az-btn az-btn--secondary az-btn--sm az-top-cta\" data-page=\"subs\">\n            <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M10 13a5 5 0 0 0 7.1 0l2.8-2.8a5 5 0 0 0-7.1-7.1L11.2 4.7\"/><path d=\"M14 11a5 5 0 0 0-7.1 0l-2.8 2.8a5 5 0 0 0 7.1 7.1l1.6-1.6\"/></svg>\n            <span>اشتراک</span>\n          </a>\n        </div>\n      </header>\n\n      <main class=\"az-content\" id=\"azMainContent\">\n\n        <!-- ================= VIEW: HOME ================= -->\n        <div id=\"viewHome\" class=\"view-page active\">\n          <section class=\"az-home-header\">\n            <div class=\"az-home-intro\">\n              <div class=\"az-badge ok\">\n                <span class=\"az-dot ok\" aria-hidden=\"true\"></span>\n                <span id=\"homeStatusText\">در حال بررسی سرویس…</span>\n              </div>\n              <h2 class=\"az-hero-title\">پنل مدیریت <bdi id=\"homeBrandTitle\">AZ</bdi></h2>\n              <p class=\"az-hero-sub\" id=\"homeBrandSub\">مدیریت حرفه‌ای و بدون محدودیت</p>\n              <div class=\"az-home-meta-row\">\n                <span class=\"az-chip\">موقعیت <b id=\"homeLocation\">—</b></span>\n                <span class=\"az-chip\">پورت <bdi dir=\"ltr\"><b id=\"homePort\">—</b></bdi></span>\n                <span class=\"az-chip\">موتورها <bdi dir=\"ltr\"><b id=\"homeEngines\">—</b></bdi></span>\n                <span class=\"az-chip\">رم سرور <b id=\"homeRam\">—</b></span>\n                <span class=\"az-chip\">آپ‌تایم <b id=\"homeUptime\">—</b></span>\n              </div>\n            </div>\n            <div class=\"az-hero-actions\">\n              <button type=\"button\" class=\"az-btn az-btn--primary\" id=\"homeNewUserBtn\">کاربر جدید</button>\n              <a href=\"#/subs\" class=\"az-btn az-btn--secondary\" data-page=\"subs\">لینک‌های اشتراک</a>\n              <a href=\"#/health\" class=\"az-btn az-btn--ghost\" data-page=\"health\">سلامت سرویس</a>\n            </div>\n          </section>\n\n          <section class=\"az-stat-grid\" id=\"homeStats\">\n            <a href=\"#/usage\" data-page=\"usage\" class=\"az-stat\" data-tone=\"accent\">\n              <div class=\"az-stat-top\">\n                <span class=\"az-stat-k\">مصرف امروز</span>\n                <span class=\"az-stat-ico\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"><path d=\"M4 20V10M10 20V5M16 20v-7M22 20H2\"/></svg></span>\n              </div>\n              <b class=\"az-stat-v\" id=\"homeUsedToday\">—</b>\n              <small class=\"az-stat-foot\">ترافیک کل امروز</small>\n            </a>\n            <a href=\"#/users\" data-page=\"users\" class=\"az-stat\" data-tone=\"violet\">\n              <div class=\"az-stat-top\">\n                <span class=\"az-stat-k\">کاربران فعال</span>\n                <span class=\"az-stat-ico\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"><circle cx=\"9\" cy=\"8\" r=\"3.2\"/><path d=\"M3.5 19.5c0-3 2.5-4.6 5.5-4.6s5.5 1.6 5.5 4.6\"/></svg></span>\n              </div>\n              <b class=\"az-stat-v\" id=\"homeActiveUsers\">—</b>\n              <small class=\"az-stat-foot\">اشتراک‌های مجاز به اتصال</small>\n            </a>\n            <a href=\"#/nodes\" data-page=\"nodes\" class=\"az-stat\" data-tone=\"accent\">\n              <div class=\"az-stat-top\">\n                <span class=\"az-stat-k\">کانفیگ‌های فعال</span>\n                <span class=\"az-stat-ico\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"6\" rx=\"2\"/><rect x=\"3\" y=\"14\" width=\"18\" height=\"6\" rx=\"2\"/></svg></span>\n              </div>\n              <b class=\"az-stat-v\" id=\"homeNodeCount\">—</b>\n              <small class=\"az-stat-foot\">آماده دریافت در کلاینت</small>\n            </a>\n            <a href=\"#/users\" data-page=\"users\" class=\"az-stat\" data-tone=\"warn\">\n              <div class=\"az-stat-top\">\n                <span class=\"az-stat-k\">نیازمند توجه</span>\n                <span class=\"az-stat-ico\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"><path d=\"M12 8v5M12 16.5h.01\"/><circle cx=\"12\" cy=\"12\" r=\"9\"/></svg></span>\n              </div>\n              <b class=\"az-stat-v\" id=\"homeAlerts\">—</b>\n              <small class=\"az-stat-foot\">نزدیک انقضا، بالای ۸۰٪ یا قطع‌شده</small>\n            </a>\n          </section>\n\n          <!-- Needs Attention Block (Section 8) -->\n          <section class=\"az-card\" id=\"homeAttnCard\">\n            <div class=\"az-card-head\">\n              <h3 class=\"az-card-title\">نیازمند توجه</h3>\n              <a href=\"#/users\" data-page=\"users\" class=\"az-card-link\">مدیریت کاربران</a>\n            </div>\n            <div id=\"homeAttnList\" class=\"az-attn-list\">\n              <div class=\"az-empty\" style=\"padding:20px\">در حال بررسی وضعیت کاربران…</div>\n            </div>\n          </section>\n\n          <section class=\"az-bento-row\">\n            <div class=\"az-card\">\n              <div class=\"az-card-head\">\n                <h3 class=\"az-card-title\">ترافیک ۲۴ ساعت گذشته</h3>\n                <a href=\"#/usage\" data-page=\"usage\" class=\"az-card-link\">جزئیات ترافیک</a>\n              </div>\n              <div class=\"az-mini-chart-wrap\">\n                <svg id=\"azHomeChartSvg\" viewBox=\"0 0 420 110\" preserveAspectRatio=\"none\" aria-label=\"نمودار خلاصه ترافیک\"></svg>\n                <div class=\"az-mini-chart-empty\" id=\"azHomeChartEmpty\">در حال جمع‌آوری داده ترافیک…</div>\n              </div>\n            </div>\n            <div class=\"az-card\">\n              <div class=\"az-card-head\">\n                <h3 class=\"az-card-title\">پروتکل‌های کلیدی</h3>\n                <a href=\"#/protocols\" data-page=\"protocols\" class=\"az-card-link\">ویرایش</a>\n              </div>\n              <div class=\"az-proto-pills\" id=\"azHomeProtoSnap\">\n                <div class=\"az-proto-snap\"><span>Reality Vision</span><b>—</b></div>\n                <div class=\"az-proto-snap\"><span>VLESS XHTTP</span><b>—</b></div>\n                <div class=\"az-proto-snap\"><span>WS TLS</span><b>—</b></div>\n                <div class=\"az-proto-snap\"><span>gRPC TLS</span><b>—</b></div>\n                <div class=\"az-proto-snap\"><span>TLS Fragment</span><b>—</b></div>\n              </div>\n            </div>\n          </section>\n\n          <section class=\"az-card\">\n            <div class=\"az-card-head\">\n              <h3 class=\"az-card-title\">دسترسی سریع</h3>\n            </div>\n            <div class=\"az-quick-grid\">\n              <a href=\"#/users\" class=\"az-quick-item\" data-page=\"users\">\n                <span class=\"az-quick-ico\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"><circle cx=\"9\" cy=\"8\" r=\"3.2\"/><path d=\"M3.5 19.5c0-3 2.5-4.6 5.5-4.6s5.5 1.6 5.5 4.6\"/></svg></span>\n                <span class=\"az-quick-text\"><b>کاربران</b><small>مدیریت سهمیه، انقضای شمسی و لینک</small></span>\n                <span class=\"az-quick-arrow\" aria-hidden=\"true\">←</span>\n              </a>\n              <a href=\"#/subs\" class=\"az-quick-item\" data-page=\"subs\">\n                <span class=\"az-quick-ico\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"><path d=\"M10 13a5 5 0 0 0 7.1 0l2.8-2.8a5 5 0 0 0-7.1-7.1L11.2 4.7\"/><path d=\"M14 11a5 5 0 0 0-7.1 0l-2.8 2.8a5 5 0 0 0 7.1 7.1l1.6-1.6\"/></svg></span>\n                <span class=\"az-quick-text\"><b>لینک‌های اشتراک</b><small>Base64، Xray، Clash و Sing-box</small></span>\n                <span class=\"az-quick-arrow\" aria-hidden=\"true\">←</span>\n              </a>\n              <a href=\"#/nodes\" class=\"az-quick-item\" data-page=\"nodes\">\n                <span class=\"az-quick-ico\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"6\" rx=\"2\"/><rect x=\"3\" y=\"14\" width=\"18\" height=\"6\" rx=\"2\"/></svg></span>\n                <span class=\"az-quick-text\"><b>کانفیگ‌ها</b><small>کپی، QR، تست و جزئیات</small></span>\n                <span class=\"az-quick-arrow\" aria-hidden=\"true\">←</span>\n              </a>\n              <a href=\"#/protocols\" class=\"az-quick-item\" data-page=\"protocols\">\n                <span class=\"az-quick-ico\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"><path d=\"M4 7h10M18 7h2M4 12h4M12 12h8M4 17h12\"/><circle cx=\"16\" cy=\"7\" r=\"2\"/><circle cx=\"10\" cy=\"12\" r=\"2\"/><circle cx=\"18\" cy=\"17\" r=\"2\"/></svg></span>\n                <span class=\"az-quick-text\"><b>پروتکل‌ها و قدرت</b><small>Reality، Fragment و آی‌پی تمیز</small></span>\n                <span class=\"az-quick-arrow\" aria-hidden=\"true\">←</span>\n              </a>\n              <a href=\"#/settings/brand\" class=\"az-quick-item\" data-page=\"settings-brand\">\n                <span class=\"az-quick-ico\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 2v3M12 19v3M2 12h3M19 12h3\"/></svg></span>\n                <span class=\"az-quick-text\"><b>تنظیمات</b><small>برند، نام‌گذاری، چیدمان و بکاپ</small></span>\n                <span class=\"az-quick-arrow\" aria-hidden=\"true\">←</span>\n              </a>\n              <a href=\"#/health\" class=\"az-quick-item\" data-page=\"health\">\n                <span class=\"az-quick-ico\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\"><path d=\"M3 12h3.6l2.1-5.4 3 11 2.4-7.2 1.6 3.2H21\"/></svg></span>\n                <span class=\"az-quick-text\"><b>سلامت و لاگ‌ها</b><small>تست واقعی کانفیگ‌ها و مانیتورینگ</small></span>\n                <span class=\"az-quick-arrow\" aria-hidden=\"true\">←</span>\n              </a>\n            </div>\n          </section>\n        </div>\n\n        <!-- ================= VIEW: USERS ================= -->\n        <div id=\"viewUsers\" class=\"view-page\">\n          <div class=\"azu-stats\" id=\"azuStats\">\n            <div class=\"azu-stat\"><span class=\"k\">کل کاربران</span><b class=\"v\">—</b></div>\n            <div class=\"azu-stat\"><span class=\"k\">فعال / آنلاین</span><b class=\"v\">—</b></div>\n            <div class=\"azu-stat\"><span class=\"k\">مصرف کل</span><b class=\"v\">—</b></div>\n            <div class=\"azu-stat\"><span class=\"k\">مجموع حجم</span><b class=\"v\">—</b></div>\n          </div>\n\n          <section class=\"az-card\" style=\"display:flex;flex-direction:column;gap:16px\">\n            <div class=\"azu-toolbar\">\n              <div class=\"azu-search\">\n                <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" aria-hidden=\"true\"><circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m20 20-3.2-3.2\"/></svg>\n                <input id=\"azuSearch\" type=\"search\" placeholder=\"جستجوی نام یا یادداشت…\" aria-label=\"جستجوی کاربر\">\n              </div>\n              <select id=\"azuFilter\" aria-label=\"فیلتر وضعیت\">\n                <option value=\"all\">همه وضعیت‌ها</option>\n                <option value=\"active\">فعال</option>\n                <option value=\"soon\">نزدیک انقضا یا سقف</option>\n                <option value=\"expired\">منقضی</option>\n                <option value=\"over\">اتمام حجم</option>\n                <option value=\"inactive\">مسدود / غیرفعال</option>\n              </select>\n              <select id=\"azuSort\" aria-label=\"مرتب‌سازی\">\n                <option value=\"created\">جدیدترین</option>\n                <option value=\"name\">نام</option>\n                <option value=\"usage\">بیشترین مصرف</option>\n                <option value=\"expiry\">نزدیک‌ترین انقضا</option>\n              </select>\n\n              <div class=\"azu-toolbar-actions\">\n                <div class=\"az-menu-wrap\" id=\"azuExportMenuWrap\">\n                  <button type=\"button\" class=\"az-btn az-btn--secondary az-btn--sm\" id=\"azuExportMenuBtn\" aria-haspopup=\"menu\" aria-expanded=\"false\" aria-controls=\"azuExportMenu\">\n                    <span>برون‌بری و پشتیبان</span>\n                    <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m6 9 6 6 6-6\"/></svg>\n                  </button>\n                  <div class=\"az-menu\" id=\"azuExportMenu\" role=\"menu\">\n                    <a class=\"az-menu-item\" id=\"azuExportJson\" href=\"#\" download role=\"menuitem\">خروجی JSON کاربران</a>\n                    <a class=\"az-menu-item\" id=\"azuExportCsv\" href=\"#\" download role=\"menuitem\">خروجی CSV کاربران</a>\n                    <div class=\"az-menu-sep\"></div>\n                    <a class=\"az-menu-item\" href=\"#/settings/security\" data-page=\"settings-security\" role=\"menuitem\">بکاپ و بازیابی تنظیمات</a>\n                  </div>\n                </div>\n                <button type=\"button\" id=\"azuNewBtn\" class=\"az-btn az-btn--primary az-btn--sm\">کاربر جدید</button>\n              </div>\n            </div>\n\n            <div class=\"azu-bulk\" id=\"azuBulk\" hidden aria-live=\"polite\">\n              <span class=\"azu-bulk-count\"><b id=\"azuSelectedCount\">۰</b> کاربر انتخاب شده</span>\n              <div class=\"azu-bulk-actions\">\n                <button type=\"button\" class=\"az-btn az-btn--secondary az-btn--xs\" data-bulk=\"enable\">فعال‌سازی</button>\n                <button type=\"button\" class=\"az-btn az-btn--secondary az-btn--xs\" data-bulk=\"disable\">مسدودسازی</button>\n                <button type=\"button\" class=\"az-btn az-btn--secondary az-btn--xs\" data-bulk=\"kick\">قطع اتصال</button>\n                <button type=\"button\" class=\"az-btn az-btn--danger az-btn--xs\" data-bulk=\"reset\">ریست مصرف</button>\n                <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-bulk=\"clear\">لغو انتخاب</button>\n              </div>\n            </div>\n\n            <div class=\"azu-table-wrap\" id=\"azuTableWrap\">\n              <table class=\"azu-table\">\n                <thead>\n                  <tr>\n                    <th class=\"azu-cell-check\">\n                      <label class=\"azu-select\" aria-label=\"انتخاب همه\">\n                        <input type=\"checkbox\" id=\"azuSelectAll\">\n                      </label>\n                    </th>\n                    <th>\n                      <button type=\"button\" class=\"azu-sort-btn\" data-sort=\"name\">کاربر و وضعیت</button>\n                    </th>\n                    <th>\n                      <button type=\"button\" class=\"azu-sort-btn\" data-sort=\"usage\">مصرف</button>\n                    </th>\n                    <th>باقی‌مانده</th>\n                    <th>\n                      <button type=\"button\" class=\"azu-sort-btn\" data-sort=\"expiry\">انقضا</button>\n                    </th>\n                    <th>آخرین اتصال</th>\n                    <th style=\"text-align:left\">عملیات</th>\n                  </tr>\n                </thead>\n                <tbody id=\"azuList\">\n                  <tr class=\"azu-row\"><td colspan=\"7\"><span class=\"az-skel\"></span></td></tr>\n                  <tr class=\"azu-row\"><td colspan=\"7\"><span class=\"az-skel\"></span></td></tr>\n                </tbody>\n              </table>\n            </div>\n\n            <div class=\"azu-empty\" id=\"azuEmpty\" hidden>\n              <p id=\"azuEmptyMsg\">هنوز کاربری ساخته نشده است.</p>\n              <button type=\"button\" class=\"az-btn az-btn--secondary az-btn--sm\" id=\"azuEmptyAction\" hidden>پاک کردن فیلتر</button>\n            </div>\n          </section>\n        </div>\n\n        <!-- ================= VIEW: SUBS ================= -->\n        <div id=\"viewSubs\" class=\"view-page\">\n          <section class=\"az-card\">\n            <div class=\"az-card-head\">\n              <h2 class=\"az-card-title\">لینک‌های اشتراک مالک</h2>\n              <span class=\"az-live-pill\"><span class=\"az-dot ok\" aria-hidden=\"true\"></span><bdi dir=\"ltr\" id=\"statEngines\">sing-box</bdi></span>\n            </div>\n            <p class=\"az-card-sub\">دریافت لینک اشتراک استاندارد، Xray ضد فیلتر، Clash Meta و Sing-box برای کلاینت‌ها.</p>\n\n            <div class=\"az-metrics\">\n              <div class=\"az-metric\"><span>موقعیت</span><b id=\"statLocation\">—</b></div>\n              <div class=\"az-metric\"><span>پورت عمومی</span><bdi dir=\"ltr\"><b id=\"statPort\">—</b></bdi></div>\n              <div class=\"az-metric\"><span>هاست / IP</span><bdi dir=\"ltr\"><b id=\"statHost\">—</b></bdi></div>\n              <div class=\"az-metric\"><span>آپ‌تایم</span><b id=\"statUptime\">—</b></div>\n            </div>\n\n            <div class=\"az-field-row\">\n              <span class=\"az-field-label\">پروتکل لینک:</span>\n              <div class=\"proto-toggle-group\">\n                <button type=\"button\" id=\"btnProtoHttp\" class=\"proto-btn active\">\n                  <span class=\"proto-dot\" aria-hidden=\"true\"></span><bdi dir=\"ltr\">HTTP</bdi>\n                </button>\n                <button type=\"button\" id=\"btnProtoHttps\" class=\"proto-btn\">\n                  <span class=\"proto-dot\" aria-hidden=\"true\"></span><bdi dir=\"ltr\">HTTPS</bdi>\n                </button>\n              </div>\n              <a href=\"#\" id=\"btnOpenOwnerPage\" target=\"_blank\" rel=\"noopener\" class=\"az-btn az-btn--secondary az-btn--sm\" style=\"margin-inline-start:auto\">باز کردن صفحه ساب</a>\n            </div>\n\n            <div class=\"az-callout az-callout--warn\">\n              <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" aria-hidden=\"true\"><path d=\"M12 8v5M12 16.5h.01\"/><circle cx=\"12\" cy=\"12\" r=\"9\"/></svg>\n              <div>در اندروید (v2rayNG) اگر بروزرسانی با <bdi dir=\"ltr\">HTTP</bdi> مسدود شد، حالت <bdi dir=\"ltr\">HTTPS</bdi> را انتخاب کنید.</div>\n            </div>\n\n            <div class=\"az-sub-list\">\n              <article class=\"az-sub-card\">\n                <div class=\"az-sub-head\">\n                  <span class=\"az-tag az-tag--accent\">پیشنهادی</span>\n                  <strong><bdi dir=\"ltr\">Base64 — v2rayN / v2rayNG / Hiddify / Streisand</bdi></strong>\n                  <span class=\"az-tag az-tag--muted\" id=\"compatBadge\">استاندارد</span>\n                </div>\n                <div class=\"az-sub-actions\">\n                  <input type=\"text\" id=\"urlSubCompat\" readonly dir=\"ltr\" aria-label=\"لینک اشتراک استاندارد\">\n                  <button type=\"button\" class=\"az-btn az-btn--secondary az-btn--sm\" data-action=\"copy-input\" data-target=\"urlSubCompat\">کپی</button>\n                  <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm\" data-action=\"qr-input\" data-target=\"urlSubCompat\" data-title=\"QR اشتراک استاندارد\">QR</button>\n                  <a href=\"#\" id=\"dlSubCompat\" class=\"az-btn az-btn--ghost az-btn--sm\" download>دانلود</a>\n                </div>\n              </article>\n\n              <article class=\"az-sub-card\">\n                <div class=\"az-sub-head\">\n                  <span class=\"az-tag az-tag--violet\">ضد فیلتر</span>\n                  <strong><bdi dir=\"ltr\">Xray JSON (Fragment + XHTTP)</bdi></strong>\n                </div>\n                <div class=\"az-sub-actions\">\n                  <input type=\"text\" id=\"urlXray\" readonly dir=\"ltr\" aria-label=\"لینک Xray JSON\">\n                  <button type=\"button\" class=\"az-btn az-btn--secondary az-btn--sm\" data-action=\"copy-input\" data-target=\"urlXray\">کپی</button>\n                  <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm\" data-action=\"qr-input\" data-target=\"urlXray\" data-title=\"QR پروفایل Xray\">QR</button>\n                  <a href=\"#\" id=\"dlXray\" class=\"az-btn az-btn--ghost az-btn--sm\" download>دانلود</a>\n                </div>\n              </article>\n\n              <article class=\"az-sub-card\">\n                <div class=\"az-sub-head\">\n                  <span class=\"az-tag az-tag--violet\">Clash Meta</span>\n                  <strong><bdi dir=\"ltr\">Clash Verge Rev / Flclash / Mihomo</bdi></strong>\n                </div>\n                <div class=\"az-sub-actions\">\n                  <input type=\"text\" id=\"urlClash\" readonly dir=\"ltr\" aria-label=\"لینک Clash Meta\">\n                  <button type=\"button\" class=\"az-btn az-btn--secondary az-btn--sm\" data-action=\"copy-input\" data-target=\"urlClash\">کپی</button>\n                  <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm\" data-action=\"qr-input\" data-target=\"urlClash\" data-title=\"QR اشتراک Clash Meta\">QR</button>\n                  <a href=\"#\" id=\"dlClash\" class=\"az-btn az-btn--ghost az-btn--sm\" download>دانلود</a>\n                </div>\n              </article>\n\n              <article class=\"az-sub-card\">\n                <div class=\"az-sub-head\">\n                  <span class=\"az-tag az-tag--accent\">Sing-box</span>\n                  <strong><bdi dir=\"ltr\">Sing-box Client JSON</bdi></strong>\n                </div>\n                <div class=\"az-sub-actions\">\n                  <input type=\"text\" id=\"urlSb\" readonly dir=\"ltr\" aria-label=\"لینک Sing-box\">\n                  <button type=\"button\" class=\"az-btn az-btn--secondary az-btn--sm\" data-action=\"copy-input\" data-target=\"urlSb\">کپی</button>\n                  <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm\" data-action=\"qr-input\" data-target=\"urlSb\" data-title=\"QR اشتراک Sing-box\">QR</button>\n                  <a href=\"#\" id=\"dlSb\" class=\"az-btn az-btn--ghost az-btn--sm\" download>دانلود</a>\n                </div>\n              </article>\n\n              <article class=\"az-sub-card\">\n                <div class=\"az-sub-head\">\n                  <span class=\"az-tag az-tag--muted\">کامل</span>\n                  <strong>همه پروتکل‌ها</strong>\n                </div>\n                <div class=\"az-sub-actions\">\n                  <input type=\"text\" id=\"urlSubFull\" readonly dir=\"ltr\" aria-label=\"لینک اشتراک کامل\">\n                  <button type=\"button\" class=\"az-btn az-btn--secondary az-btn--sm\" data-action=\"copy-input\" data-target=\"urlSubFull\">کپی</button>\n                  <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm\" data-action=\"qr-input\" data-target=\"urlSubFull\" data-title=\"QR اشتراک کامل\">QR</button>\n                </div>\n              </article>\n\n              <article class=\"az-sub-card\" id=\"subRowWg\" hidden>\n                <div class=\"az-sub-head\">\n                  <span class=\"az-tag az-tag--muted\">WireGuard</span>\n                  <strong>پروفایل WireGuard</strong>\n                </div>\n                <div class=\"az-sub-actions\">\n                  <input type=\"text\" id=\"urlWgConf\" readonly dir=\"ltr\" aria-label=\"لینک WireGuard\">\n                  <button type=\"button\" class=\"az-btn az-btn--secondary az-btn--sm\" data-action=\"copy-input\" data-target=\"urlWgConf\">کپی</button>\n                  <a href=\"/az/wg.conf\" id=\"btnDownloadWg\" download=\"wg0.conf\" class=\"az-btn az-btn--ghost az-btn--sm\">دانلود</a>\n                </div>\n              </article>\n            </div>\n          </section>\n        </div>\n\n        <!-- ================= VIEW: NODES ================= -->\n        <div id=\"viewNodes\" class=\"view-page\">\n          <section class=\"az-card\">\n            <div class=\"az-card-head\">\n              <h2 class=\"az-card-title\">کانفیگ‌های فعال</h2>\n              <span class=\"az-live-pill\"><span class=\"az-dot ok\" aria-hidden=\"true\"></span><span id=\"nodesLocation\">—</span></span>\n            </div>\n\n            <div class=\"nodes-toolbar\">\n              <div class=\"nodes-toolbar-stats\">\n                <span><b id=\"nodesCount\">۰</b> کانفیگ</span>\n                <span class=\"nt-sep\"></span>\n                <bdi dir=\"ltr\" id=\"nodesEngines\">—</bdi>\n              </div>\n              <div class=\"nodes-toolbar-actions\">\n                <button type=\"button\" class=\"az-btn az-btn--secondary az-btn--sm\" id=\"btnCopyAllNodes\">کپی همه</button>\n                <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm\" id=\"btnExportNodes\">خروجی TXT</button>\n                <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm\" id=\"azNodeAntiDpi\">دانلود Xray ضد فیلتر</button>\n              </div>\n            </div>\n\n            <div class=\"az-node-filter\">\n              <div class=\"az-node-search\">\n                <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" aria-hidden=\"true\"><circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m20 20-3.5-3.5\"/></svg>\n                <input type=\"search\" id=\"azNodeSearch\" placeholder=\"جستجو در نام، پروتکل یا یادداشت…\" autocomplete=\"off\" aria-label=\"جستجو در کانفیگ‌ها\">\n              </div>\n              <div class=\"az-node-chips\" id=\"azNodeChips\">\n                <button type=\"button\" class=\"az-chipbtn on\" data-proto=\"\">همه</button>\n                <button type=\"button\" class=\"az-chipbtn\" data-proto=\"REALITY\">Reality</button>\n                <button type=\"button\" class=\"az-chipbtn\" data-proto=\"VLESS\">VLESS</button>\n                <button type=\"button\" class=\"az-chipbtn\" data-proto=\"VMESS\">VMess</button>\n                <button type=\"button\" class=\"az-chipbtn\" data-proto=\"TROJAN\">Trojan</button>\n                <button type=\"button\" class=\"az-chipbtn\" data-proto=\"WS\">WS</button>\n                <button type=\"button\" class=\"az-chipbtn\" data-proto=\"GRPC\">gRPC</button>\n                <button type=\"button\" class=\"az-chipbtn\" data-proto=\"XHTTP\">XHTTP</button>\n                <button type=\"button\" class=\"az-chipbtn\" data-proto=\"CUSTOM\">دستی</button>\n              </div>\n            </div>\n\n            <div class=\"az-node-empty\" id=\"azNodeEmpty\" hidden>کانفیگی با این فیلتر پیدا نشد.</div>\n            <div id=\"nodesContainer\" class=\"nodes-grid\">\n              <div class=\"nodes-loading\"><span class=\"spinner\" aria-hidden=\"true\"></span><span>در حال بارگذاری کانفیگ‌ها…</span></div>\n            </div>\n          </section>\n        </div>\n\n        <!-- ================= VIEW: USAGE / TRAFFIC ================= -->\n        <div id=\"viewUsage\" class=\"view-page\">\n          <section class=\"az-card\" style=\"display:flex;flex-direction:column;gap:16px\">\n            <div class=\"az-card-head\" style=\"margin-bottom:0\">\n              <h2 class=\"az-card-title\">ترافیک</h2>\n              <span class=\"az-live-pill\">\n                <span class=\"az-dot ok\" aria-hidden=\"true\"></span>\n                <bdi dir=\"ltr\">↑ <b id=\"bkuLiveUp\">۰ B/s</b> · ↓ <b id=\"bkuLiveDown\">۰ B/s</b></bdi>\n              </span>\n            </div>\n            <p class=\"az-card-sub\" style=\"margin-bottom:0\">مصرف تخمینی عبوری از همه کانفیگ‌ها (آپلود + دانلود). ماه در ساعت ۰۰:۰۰ UTC روز اول ریست می‌شود.</p>\n\n            <figure class=\"az-chart\" id=\"azChart\">\n              <div class=\"az-chart-head\">\n                <div class=\"az-chart-legend\">\n                  <span class=\"az-chart-key\"><i class=\"dl\"></i>دانلود</span>\n                  <span class=\"az-chart-key\"><i class=\"ul\"></i>آپلود</span>\n                </div>\n                <span class=\"az-chart-range\" id=\"azChartRange\">۲۴ ساعت گذشته</span>\n              </div>\n              <div class=\"az-chart-body\">\n                <svg id=\"azChartSvg\" viewBox=\"0 0 720 160\" preserveAspectRatio=\"none\" role=\"img\" aria-label=\"نمودار مصرف ترافیک\"></svg>\n                <span class=\"az-chart-max\" id=\"azChartMax\"></span>\n                <div class=\"az-chart-empty\" id=\"azChartEmpty\">در حال جمع‌آوری داده…</div>\n              </div>\n              <div class=\"az-chart-axis\" id=\"azChartAxis\"></div>\n            </figure>\n\n            <div class=\"bku-limit\" id=\"bkuLimit\" hidden>\n              <div class=\"bku-limit-top\">\n                <span id=\"bkuLimitText\">—</span>\n                <span id=\"bkuLimitPct\">—</span>\n              </div>\n              <div class=\"bku-bar\"><div class=\"bku-bar-fill\" id=\"bkuBar\"></div></div>\n              <div class=\"bku-limit-msg\" id=\"bkuLimitMsg\"></div>\n            </div>\n\n            <div class=\"bku-cards\">\n              <div class=\"bku-card\">\n                <div class=\"bku-card-label\">امروز (UTC)</div>\n                <div class=\"bku-card-total\"><bdi id=\"bkuDayTotal\">—</bdi></div>\n                <div class=\"bku-card-split\"><span>آپلود: <bdi id=\"bkuDayUp\">—</bdi></span><span>دانلود: <bdi id=\"bkuDayDown\">—</bdi></span></div>\n              </div>\n              <div class=\"bku-card\">\n                <div class=\"bku-card-label\">این ماه <span id=\"bkuMonthKey\"></span></div>\n                <div class=\"bku-card-total\"><bdi id=\"bkuMonthTotal\">—</bdi></div>\n                <div class=\"bku-card-split\"><span>آپلود: <bdi id=\"bkuMonthUp\">—</bdi></span><span>دانلود: <bdi id=\"bkuMonthDown\">—</bdi></span></div>\n              </div>\n              <div class=\"bku-card\">\n                <div class=\"bku-card-label\">کل</div>\n                <div class=\"bku-card-total\"><bdi id=\"bkuAllTotal\">—</bdi></div>\n                <div class=\"bku-card-split\"><span>آپلود: <bdi id=\"bkuAllUp\">—</bdi></span><span>دانلود: <bdi id=\"bkuAllDown\">—</bdi></span></div>\n              </div>\n            </div>\n\n            <div class=\"bku-table-wrap\">\n              <table class=\"bku-table\">\n                <thead>\n                  <tr><th>کانفیگ</th><th>اتصال زنده</th><th>امروز</th><th>آپلود ماه</th><th>دانلود ماه</th><th>جمع ماه</th><th>کل</th></tr>\n                </thead>\n                <tbody id=\"bkuRows\"></tbody>\n                <tfoot id=\"bkuFoot\"></tfoot>\n              </table>\n            </div>\n\n            <div class=\"bku-actions\">\n              <div class=\"bku-sync\">\n                <label for=\"bkuSyncGb\">همگام‌سازی این ماه (GiB):</label>\n                <input id=\"bkuSyncGb\" type=\"number\" min=\"0\" step=\"0.01\" inputmode=\"decimal\">\n                <button type=\"button\" id=\"bkuSyncBtn\" class=\"az-btn az-btn--secondary az-btn--sm\">ثبت</button>\n              </div>\n              <button type=\"button\" id=\"bkuResetBtn\" class=\"az-btn az-btn--danger az-btn--sm\">ریست شمارنده</button>\n            </div>\n            <div class=\"bku-foot-meta\" id=\"bkuMeta\"></div>\n          </section>\n        </div>\n\n        <!-- ================= VIEW: PROTOCOLS ================= -->\n        <div id=\"viewProtocols\" class=\"view-page\">\n          <section class=\"az-card\" style=\"display:flex;flex-direction:column;gap:16px\">\n            <div class=\"az-card-head\" style=\"margin-bottom:0\">\n              <h2 class=\"az-card-title\">پروتکل‌ها و قدرت کانفیگ</h2>\n              <div class=\"az-head-btns\">\n                <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm\" id=\"azpRestartBtn\">ری‌استارت موتورها</button>\n                <button type=\"button\" class=\"az-btn az-btn--danger az-btn--sm\" id=\"azpResetBtn\">بازنشانی پیش‌فرض</button>\n                <button type=\"button\" class=\"az-btn az-btn--primary az-btn--sm\" id=\"azpSaveBtn\">ذخیره و اعمال زنده</button>\n              </div>\n            </div>\n\n            <div class=\"az-subtabs\" id=\"azpTabs\" role=\"tablist\">\n              <button type=\"button\" class=\"az-subtab on\" data-ptab=\"enable\" role=\"tab\">پروتکل‌ها</button>\n              <button type=\"button\" class=\"az-subtab\" data-ptab=\"reality\" role=\"tab\">Reality Mesh</button>\n              <button type=\"button\" class=\"az-subtab\" data-ptab=\"tls\" role=\"tab\">TLS و آی‌پی تمیز</button>\n              <button type=\"button\" class=\"az-subtab\" data-ptab=\"dpi\" role=\"tab\">XHTTP و ضد فیلتر</button>\n              <button type=\"button\" class=\"az-subtab\" data-ptab=\"routing\" role=\"tab\">مسیریابی و DNS</button>\n              <button type=\"button\" class=\"az-subtab\" data-ptab=\"paths\" role=\"tab\">مسیرها</button>\n              <button type=\"button\" class=\"az-subtab\" data-ptab=\"custom\" role=\"tab\">کانفیگ‌های دستی</button>\n            </div>\n\n            <div class=\"azp-pane on\" data-ppane=\"enable\">\n              <div class=\"az-toggle-grid\" id=\"azpEnableGrid\"></div>\n              <div class=\"az-callout\">\n                <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" aria-hidden=\"true\"><rect x=\"4\" y=\"10\" width=\"16\" height=\"10\" rx=\"2\"/><path d=\"M8 10V7a4 4 0 0 1 8 0v3\"/></svg>\n                <div>فقط پروتکل‌هایی که هویت مستقل به‌ازای هر کاربر دارند فعال هستند تا قطع سهمیه و انقضا دقیق عمل کند. <bdi dir=\"ltr\">VLESS-gRPC-TLS</bdi> و <bdi dir=\"ltr\">Trojan-gRPC-TLS</bdi> هم‌زمان فعال نمی‌شوند.</div>\n              </div>\n            </div>\n\n            <div class=\"azp-pane\" data-ppane=\"reality\">\n              <div class=\"az-form-grid\">\n                <div class=\"az-field az-col-2\">\n                  <label for=\"azpRealityTargets\">دامنه‌های هدف Reality</label>\n                  <textarea id=\"azpRealityTargets\" rows=\"4\" dir=\"ltr\"></textarea>\n                  <span class=\"az-helper\">حداکثر ۶ دامنه، هر خط یک دامنه یا جداشده با کاما.</span>\n                  <div class=\"az-preset-row\">\n                    <span class=\"az-mini-lbl\">افزودن سریع:</span>\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-sni-preset=\"www.microsoft.com\">microsoft.com</button>\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-sni-preset=\"www.samsung.com\">samsung.com</button>\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-sni-preset=\"www.apple.com\">apple.com</button>\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-sni-preset=\"dl.google.com\">dl.google.com</button>\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-sni-preset=\"www.cloudflare.com\">cloudflare.com</button>\n                  </div>\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azpRealityPort\">پورت هدف Reality</label>\n                  <input type=\"number\" id=\"azpRealityPort\" min=\"1\" max=\"65535\" dir=\"ltr\" value=\"443\">\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azpRealityFp\">اثرانگشت uTLS</label>\n                  <select id=\"azpRealityFp\">\n                    <option value=\"rotate\">چرخش خودکار</option>\n                    <option value=\"chrome\">chrome</option>\n                    <option value=\"safari\">safari</option>\n                    <option value=\"firefox\">firefox</option>\n                    <option value=\"edge\">edge</option>\n                    <option value=\"ios\">ios</option>\n                    <option value=\"android\">android</option>\n                    <option value=\"random\">random</option>\n                  </select>\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azpRealityFlow\">Flow</label>\n                  <select id=\"azpRealityFlow\">\n                    <option value=\"xtls-rprx-vision\">xtls-rprx-vision</option>\n                    <option value=\"\">بدون flow</option>\n                  </select>\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azpRealitySpiderX\">SpiderX</label>\n                  <input type=\"text\" id=\"azpRealitySpiderX\" dir=\"ltr\">\n                  <span class=\"az-helper\">مقدار پیش‌فرض <bdi dir=\"ltr\">/</bdi> است.</span>\n                </div>\n              </div>\n\n              <div class=\"az-info-box\">\n                <div class=\"az-info-row\"><span>کلید عمومی:</span><code id=\"azpRealityPbk\" dir=\"ltr\">—</code><button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" id=\"azpCopyPbk\">کپی</button></div>\n                <div class=\"az-info-row\"><span>Short IDs:</span><code id=\"azpRealitySids\" dir=\"ltr\">—</code></div>\n                <div class=\"az-inline-btns\">\n                  <button type=\"button\" class=\"az-btn az-btn--secondary az-btn--sm\" id=\"azpProbeSniBtn\">تست واقعی TLS 1.3 روی SNIها</button>\n                  <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm\" id=\"azpRotateSidsBtn\">چرخاندن Short IDs</button>\n                  <button type=\"button\" class=\"az-btn az-btn--danger az-btn--sm\" id=\"azpRegenRealityBtn\">ساخت کلید جدید Reality</button>\n                </div>\n                <div id=\"azpSniResults\" class=\"az-sni-res\" hidden></div>\n              </div>\n            </div>\n\n            <div class=\"azp-pane\" data-ppane=\"tls\">\n              <div class=\"az-form-grid\">\n                <div class=\"az-field\">\n                  <label for=\"azpTlsSni\">بازنویسی SNI <span class=\"opt\">(اختیاری)</span></label>\n                  <input type=\"text\" id=\"azpTlsSni\" dir=\"ltr\">\n                  <span class=\"az-helper\">در صورت خالی بودن، خودکار تشخیص داده می‌شود.</span>\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azpTlsHost\">بازنویسی هدر Host <span class=\"opt\">(اختیاری)</span></label>\n                  <input type=\"text\" id=\"azpTlsHost\" dir=\"ltr\">\n                  <span class=\"az-helper\">مخصوص لینک‌های WS و XHTTP.</span>\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azpTlsFp\">اثرانگشت uTLS</label>\n                  <select id=\"azpTlsFp\">\n                    <option value=\"chrome\">chrome</option>\n                    <option value=\"firefox\">firefox</option>\n                    <option value=\"safari\">safari</option>\n                    <option value=\"edge\">edge</option>\n                    <option value=\"ios\">ios</option>\n                    <option value=\"android\">android</option>\n                    <option value=\"random\">random</option>\n                    <option value=\"randomized\">randomized</option>\n                    <option value=\"360\">360</option>\n                    <option value=\"qq\">qq</option>\n                    <option value=\"\">غیرفعال</option>\n                  </select>\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azpTlsAlpn\">ALPN</label>\n                  <input type=\"text\" id=\"azpTlsAlpn\" dir=\"ltr\">\n                  <span class=\"az-helper\">مقادیر را با کاما جدا کنید.</span>\n                </div>\n                <div class=\"az-field az-col-2\">\n                  <label for=\"azpTlsCiphers\">Cipher Suites سفارشی <span class=\"opt\">(اختیاری)</span></label>\n                  <input type=\"text\" id=\"azpTlsCiphers\" dir=\"ltr\">\n                  <span class=\"az-helper\">در صورت خالی بودن، پیش‌فرض استاندارد استفاده می‌شود.</span>\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azpExportHost\">آدرس خروجی لینک‌ها <span class=\"opt\">(اختیاری)</span></label>\n                  <input type=\"text\" id=\"azpExportHost\" dir=\"ltr\">\n                  <span class=\"az-helper\">خالی یعنی تشخیص خودکار هاست سرور.</span>\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azpExportPort\">پورت خروجی لینک‌ها</label>\n                  <input type=\"number\" id=\"azpExportPort\" min=\"0\" max=\"65535\" dir=\"ltr\" value=\"0\">\n                  <span class=\"az-helper\">۰ یعنی استفاده از پورت عمومی سرور.</span>\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azpTlsMin\">حداقل نسخه TLS</label>\n                  <select id=\"azpTlsMin\"><option value=\"1.2\">1.2</option><option value=\"1.3\">1.3</option></select>\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azpTlsMax\">حداکثر نسخه TLS</label>\n                  <select id=\"azpTlsMax\"><option value=\"1.3\">1.3</option><option value=\"1.2\">1.2</option></select>\n                </div>\n                <div class=\"az-field az-col-2\">\n                  <label for=\"azpSubBaseUrl\">آدرس پایه لینک اشتراک <span class=\"opt\">(اختیاری)</span></label>\n                  <input type=\"text\" id=\"azpSubBaseUrl\" dir=\"ltr\">\n                </div>\n              </div>\n\n              <div class=\"az-toggle-grid az-toggle-grid--compact\">\n                <label class=\"az-switch-card\"><span><b>فقط کانفیگ‌های رمزنگاری‌شده</b><small>مخفی‌سازی لینک‌های بدون TLS در خروجی</small></span><input type=\"checkbox\" id=\"azpEncOnly\"><i></i></label>\n                <label class=\"az-switch-card\"><span><b>Pin کردن گواهی (pcs)</b><small>لازم برای Xray 26.2 و بالاتر</small></span><input type=\"checkbox\" id=\"azpPcsPin\"><i></i></label>\n                <label class=\"az-switch-card\"><span><b>افزودن allowInsecure</b><small>فقط برای کلاینت‌های قدیمی</small></span><input type=\"checkbox\" id=\"azpAllowInsec\"><i></i></label>\n              </div>\n\n              <div class=\"az-subsec\">\n                <div class=\"az-subsec-head\"><h4>فرمت‌های خروجی فعال در صفحه اشتراک</h4></div>\n                <div class=\"az-inline-checks\">\n                  <label class=\"az-check\"><input type=\"checkbox\" id=\"azpFmtBase64\"> Base64</label>\n                  <label class=\"az-check\"><input type=\"checkbox\" id=\"azpFmtClash\"> Clash Meta</label>\n                  <label class=\"az-check\"><input type=\"checkbox\" id=\"azpFmtSb\"> Sing-box</label>\n                  <label class=\"az-check\"><input type=\"checkbox\" id=\"azpFmtXray\"> Xray ضد فیلتر</label>\n                </div>\n                <div class=\"az-toggle-grid az-toggle-grid--compact\">\n                  <label class=\"az-switch-card\"><span><b>فرمت قدیمی خروجی Xray</b><small>برای هسته‌های قدیمی‌تر از 26.12</small></span><input type=\"checkbox\" id=\"azpXrayLegacy\"><i></i></label>\n                </div>\n              </div>\n\n              <div class=\"az-subsec\">\n                <div class=\"az-subsec-head\">\n                  <div>\n                    <h4>آی‌پی‌های تمیز CDN و دامنه‌های کمکی</h4>\n                    <small>برای هر آدرس، از کانفیگ‌های TLS یک نسخه اضافه با حفظ SNI اصلی ساخته می‌شود.</small>\n                  </div>\n                </div>\n                <div id=\"azpCleanHostsList\" class=\"az-repeat-list\"></div>\n                <div class=\"az-add-row\">\n                  <input type=\"text\" id=\"azpNewChHost\" dir=\"ltr\" aria-label=\"آدرس هاست یا IP تمیز\">\n                  <input type=\"number\" id=\"azpNewChPort\" dir=\"ltr\" min=\"0\" max=\"65535\" aria-label=\"پورت\">\n                  <input type=\"text\" id=\"azpNewChLabel\" aria-label=\"برچسب\">\n                  <input type=\"text\" id=\"azpNewChSni\" dir=\"ltr\" aria-label=\"SNI\">\n                  <button type=\"button\" class=\"az-btn az-btn--secondary az-btn--sm\" id=\"azpAddCleanHost\">افزودن</button>\n                </div>\n                <span class=\"az-helper\">به‌ترتیب از راست: آدرس یا IP، پورت (اختیاری)، برچسب نمایشی، و SNI (اختیاری).</span>\n              </div>\n            </div>\n\n            <div class=\"azp-pane\" data-ppane=\"dpi\">\n              <div class=\"az-subsec\">\n                <div class=\"az-subsec-head\">\n                  <div>\n                    <h4>Fragment واقعی Xray</h4>\n                    <small>تکه‌تکه‌کردن ClientHello در پروفایل Xray ضد فیلتر.</small>\n                  </div>\n                </div>\n                <div class=\"az-toggle-grid az-toggle-grid--compact\">\n                  <label class=\"az-switch-card\"><span><b>فعال‌سازی TLS Fragment</b><small>عبور پایدارتر از فیلترینگ SNI</small></span><input type=\"checkbox\" id=\"azpFragEnabled\"><i></i></label>\n                  <label class=\"az-switch-card\"><span><b>نویز UDP</b><small>ارسال بسته‌های تصادفی کمکی</small></span><input type=\"checkbox\" id=\"azpNoiseEnabled\"><i></i></label>\n                </div>\n                <div class=\"az-form-grid\">\n                  <div class=\"az-field\">\n                    <label for=\"azpFragPackets\">بسته‌ها</label>\n                    <select id=\"azpFragPackets\">\n                      <option value=\"tlshello\">tlshello</option>\n                      <option value=\"1-3\">1-3</option>\n                      <option value=\"1-1\">1-1</option>\n                      <option value=\"tlshello,1-2\">tlshello,1-2</option>\n                    </select>\n                  </div>\n                  <div class=\"az-field\"><label for=\"azpFragLength\">طول تکه</label><input type=\"text\" id=\"azpFragLength\" dir=\"ltr\"></div>\n                  <div class=\"az-field\"><label for=\"azpFragInterval\">فاصله زمانی (ms)</label><input type=\"text\" id=\"azpFragInterval\" dir=\"ltr\"></div>\n                </div>\n              </div>\n\n              <div class=\"az-subsec\">\n                <div class=\"az-subsec-head\"><h4>تنظیمات XHTTP</h4></div>\n                <div class=\"az-form-grid\">\n                  <div class=\"az-field\">\n                    <label for=\"azpXhttpMode\">حالت XHTTP</label>\n                    <select id=\"azpXhttpMode\">\n                      <option value=\"packet-up\">packet-up</option>\n                      <option value=\"auto\">auto</option>\n                      <option value=\"stream-up\">stream-up</option>\n                      <option value=\"stream-one\">stream-one</option>\n                    </select>\n                  </div>\n                  <div class=\"az-field\"><label for=\"azpXhttpAlpn\">ALPN</label><input type=\"text\" id=\"azpXhttpAlpn\" dir=\"ltr\"></div>\n                  <div class=\"az-field\"><label for=\"azpXhttpPad\">پدینگ ضد DPI</label><input type=\"text\" id=\"azpXhttpPad\" dir=\"ltr\"></div>\n                  <div class=\"az-field\"><label for=\"azpXhttpConc\">maxConcurrency</label><input type=\"text\" id=\"azpXhttpConc\" dir=\"ltr\"></div>\n                  <div class=\"az-field\"><label for=\"azpXhttpMaxPost\">scMaxEachPostBytes</label><input type=\"number\" id=\"azpXhttpMaxPost\" dir=\"ltr\"></div>\n                  <div class=\"az-field\"><label for=\"azpXhttpMinInt\">scMinPostsIntervalMs</label><input type=\"number\" id=\"azpXhttpMinInt\" dir=\"ltr\"></div>\n                </div>\n                <div class=\"az-toggle-grid az-toggle-grid--compact\">\n                  <label class=\"az-switch-card\"><span><b>XMux فعال</b><small>چندمسیرسازی پیشرفته</small></span><input type=\"checkbox\" id=\"azpXhttpXmux\"><i></i></label>\n                  <label class=\"az-switch-card\"><span><b>حذف هدر gRPC</b><small>شبیه‌سازی بهتر ترافیک وب</small></span><input type=\"checkbox\" id=\"azpXhttpNoGrpc\"><i></i></label>\n                </div>\n              </div>\n\n              <div class=\"az-subsec\">\n                <div class=\"az-subsec-head\"><h4>Multiplex و سوکت سرور</h4></div>\n                <div class=\"az-form-grid\">\n                  <div class=\"az-field\">\n                    <label for=\"azpMuxProto\">پروتکل Mux</label>\n                    <select id=\"azpMuxProto\"><option value=\"h2mux\">h2mux</option><option value=\"smux\">smux</option><option value=\"yamux\">yamux</option></select>\n                  </div>\n                  <div class=\"az-field\"><label for=\"azpMuxStreams\">حداکثر stream</label><input type=\"number\" id=\"azpMuxStreams\" min=\"1\" max=\"64\" dir=\"ltr\"></div>\n                  <div class=\"az-field\"><label for=\"azpWsEarly\">WS Early Data (بایت)</label><input type=\"number\" id=\"azpWsEarly\" min=\"0\" max=\"65536\" dir=\"ltr\"></div>\n                  <div class=\"az-field\"><label for=\"azpWsHeartbeat\">WS Heartbeat (ثانیه)</label><input type=\"number\" id=\"azpWsHeartbeat\" min=\"0\" max=\"300\" dir=\"ltr\"></div>\n                  <div class=\"az-field\"><label for=\"azpGrpcIdle\">gRPC Idle Timeout (ثانیه)</label><input type=\"number\" id=\"azpGrpcIdle\" min=\"10\" max=\"600\" dir=\"ltr\"></div>\n                  <div class=\"az-field\"><label for=\"azpGrpcHealth\">gRPC Health Timeout (ثانیه)</label><input type=\"number\" id=\"azpGrpcHealth\" min=\"5\" max=\"120\" dir=\"ltr\"></div>\n                  <div class=\"az-field\"><label for=\"azpTcpKeepAlive\">TCP KeepAlive Idle (ثانیه)</label><input type=\"number\" id=\"azpTcpKeepAlive\" min=\"10\" max=\"600\" dir=\"ltr\"></div>\n                  <div class=\"az-field\">\n                    <label for=\"azpTcpCc\">Congestion Control</label>\n                    <select id=\"azpTcpCc\"><option value=\"bbr\">bbr</option><option value=\"cubic\">cubic</option><option value=\"reno\">reno</option><option value=\"\">پیش‌فرض سیستم</option></select>\n                  </div>\n                </div>\n                <div class=\"az-toggle-grid az-toggle-grid--compact\">\n                  <label class=\"az-switch-card\"><span><b>Multiplex فعال</b><small>روی Reality و gRPC اعمال نمی‌شود</small></span><input type=\"checkbox\" id=\"azpMuxEnabled\"><i></i></label>\n                  <label class=\"az-switch-card\"><span><b>Mux Padding</b><small>مخفی‌سازی الگوی طول بسته‌ها</small></span><input type=\"checkbox\" id=\"azpMuxPadding\"><i></i></label>\n                  <label class=\"az-switch-card\"><span><b>TCP Fast Open</b><small>کاهش تأخیر اولیه</small></span><input type=\"checkbox\" id=\"azpTfo\"><i></i></label>\n                  <label class=\"az-switch-card\"><span><b>MPTCP</b><small>فقط روی کرنل‌های پشتیبان‌کننده</small></span><input type=\"checkbox\" id=\"azpMptcp\"><i></i></label>\n                </div>\n              </div>\n            </div>\n\n            <div class=\"azp-pane\" data-ppane=\"routing\">\n              <div class=\"az-form-grid\">\n                <div class=\"az-field az-col-2\">\n                  <label for=\"azpRoutingMode\">حالت مسیریابی کلاینت‌ها</label>\n                  <select id=\"azpRoutingMode\">\n                    <option value=\"global\">جهانی (همه ترافیک از پروکسی)</option>\n                    <option value=\"private-bypass\">دور زدن شبکه داخلی / LAN</option>\n                    <option value=\"iran-bypass\">دور زدن دامنه‌های ایران</option>\n                    <option value=\"iran-adblock\">دور زدن ایران + مسدودسازی تبلیغات</option>\n                  </select>\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azpDnsMode\">حالت DNS کلاینت</label>\n                  <select id=\"azpDnsMode\">\n                    <option value=\"doh\">DoH (HTTPS)</option>\n                    <option value=\"dot\">DoT (TLS)</option>\n                    <option value=\"udp\">UDP</option>\n                    <option value=\"local\">Local</option>\n                  </select>\n                </div>\n                <div class=\"az-field\"><label for=\"azpDnsServer\">DNS اصلی کلاینت</label><input type=\"text\" id=\"azpDnsServer\" dir=\"ltr\"></div>\n                <div class=\"az-field\"><label for=\"azpDnsFallback\">DNS جایگزین</label><input type=\"text\" id=\"azpDnsFallback\" dir=\"ltr\"></div>\n                <div class=\"az-field\">\n                  <label for=\"azpServerDns\">DNS داخلی سرور</label>\n                  <select id=\"azpServerDns\">\n                    <option value=\"local\">local</option>\n                    <option value=\"doh\">DoH</option>\n                    <option value=\"udp\">UDP</option>\n                  </select>\n                </div>\n              </div>\n              <div class=\"az-toggle-grid az-toggle-grid--compact\">\n                <label class=\"az-switch-card\"><span><b>مسدودسازی تبلیغات</b></span><input type=\"checkbox\" id=\"azpBlockAds\"><i></i></label>\n                <label class=\"az-switch-card\"><span><b>مسدودسازی BitTorrent</b></span><input type=\"checkbox\" id=\"azpBlockBt\"><i></i></label>\n                <label class=\"az-switch-card\"><span><b>مسدودسازی QUIC (UDP 443)</b></span><input type=\"checkbox\" id=\"azpBlockQuic\"><i></i></label>\n              </div>\n            </div>\n\n            <div class=\"azp-pane\" data-ppane=\"paths\">\n              <div class=\"az-callout\">\n                <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 8v4M12 16h.01\"/></svg>\n                <div>هر مسیر باید با <bdi dir=\"ltr\">/</bdi> شروع شود. خالی گذاشتن هر فیلد به معنی استفاده از مسیر پیش‌فرض است.</div>\n              </div>\n              <div class=\"az-form-grid\">\n                <div class=\"az-field\"><label for=\"azpPathVlessWs\">مسیر VLESS WebSocket <span class=\"opt\">(اختیاری)</span></label><input type=\"text\" id=\"azpPathVlessWs\" dir=\"ltr\" autocomplete=\"off\"></div>\n                <div class=\"az-field\"><label for=\"azpPathVmessWs\">مسیر VMess WebSocket <span class=\"opt\">(اختیاری)</span></label><input type=\"text\" id=\"azpPathVmessWs\" dir=\"ltr\" autocomplete=\"off\"></div>\n                <div class=\"az-field\"><label for=\"azpPathTrojanWs\">مسیر Trojan WebSocket <span class=\"opt\">(اختیاری)</span></label><input type=\"text\" id=\"azpPathTrojanWs\" dir=\"ltr\" autocomplete=\"off\"></div>\n                <div class=\"az-field\"><label for=\"azpPathXhttp\">مسیر VLESS XHTTP <span class=\"opt\">(اختیاری)</span></label><input type=\"text\" id=\"azpPathXhttp\" dir=\"ltr\" autocomplete=\"off\"></div>\n                <div class=\"az-field\"><label for=\"azpPathGrpc\">نام سرویس gRPC <span class=\"opt\">(اختیاری)</span></label><input type=\"text\" id=\"azpPathGrpc\" dir=\"ltr\" autocomplete=\"off\"></div>\n              </div>\n              <div class=\"az-inline-btns\">\n                <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm\" id=\"azpPathResetBtn\">خالی کردن مسیرها</button>\n              </div>\n            </div>\n\n            <div class=\"azp-pane\" data-ppane=\"custom\">\n              <div id=\"azpCustomList\" class=\"az-repeat-list\"></div>\n              <div class=\"az-subsec\">\n                <div class=\"az-subsec-head\"><h4>افزودن کانفیگ دستی</h4></div>\n                <div class=\"az-form-grid\">\n                  <div class=\"az-field\"><label for=\"azpNewCnName\">نام نمایشی <span class=\"opt\">(اختیاری)</span></label><input type=\"text\" id=\"azpNewCnName\"></div>\n                  <div class=\"az-field\"><label for=\"azpNewCnNote\">یادداشت <span class=\"opt\">(اختیاری)</span></label><input type=\"text\" id=\"azpNewCnNote\"></div>\n                  <div class=\"az-field az-col-2\">\n                    <label for=\"azpNewCnUri\">لینک کانفیگ (URI)</label>\n                    <input type=\"text\" id=\"azpNewCnUri\" dir=\"ltr\">\n                    <span class=\"az-helper\">پشتیبانی از لینک‌های <bdi dir=\"ltr\">vless://</bdi>، <bdi dir=\"ltr\">vmess://</bdi>، <bdi dir=\"ltr\">trojan://</bdi>، <bdi dir=\"ltr\">ss://</bdi>، <bdi dir=\"ltr\">hy2://</bdi> و <bdi dir=\"ltr\">tuic://</bdi>.</span>\n                  </div>\n                </div>\n                <div><button type=\"button\" class=\"az-btn az-btn--secondary az-btn--sm\" id=\"azpAddCustomNode\">افزودن به فهرست</button></div>\n              </div>\n            </div>\n          </section>\n        </div>\n\n        <!-- ================= VIEW: SETTINGS (no preview, no in-page tabs; sidebar routes) ================= -->\n        <div id=\"viewBranding\" class=\"view-page\">\n          <div class=\"az-card-head\" style=\"margin-bottom:0\">\n            <div>\n              <h2 class=\"az-card-title\" id=\"azSettingsHeading\">برند و متن</h2>\n              <p class=\"az-card-sub\" id=\"azSettingsDesc\" style=\"margin:4px 0 0\">مشخصات برند، متن‌ها، لوگو و اعلان صفحه اشتراک کاربران.</p>\n            </div>\n            <div class=\"az-head-btns\">\n              <button type=\"button\" class=\"az-btn az-btn--danger az-btn--sm\" id=\"azbResetBtn\">بازنشانی</button>\n              <button type=\"button\" class=\"az-btn az-btn--primary az-btn--sm\" id=\"azbSaveBtn\">ذخیره تغییرات</button>\n            </div>\n          </div>\n\n          <!-- Route: #/settings/brand -->\n          <div class=\"azb-pane on\" data-bpane=\"brand\">\n            <section class=\"az-subsec\">\n              <div class=\"az-subsec-head\"><h4>هویت برند و پنل</h4></div>\n              <div class=\"az-form-grid\">\n                <div class=\"az-field\">\n                  <label for=\"azbBrandName\">نام برند / سرویس</label>\n                  <input type=\"text\" id=\"azbBrandName\">\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azbPanelTitle\">عنوان تب مرورگر پنل</label>\n                  <input type=\"text\" id=\"azbPanelTitle\">\n                </div>\n                <div class=\"az-field az-col-2\">\n                  <label for=\"azbPanelTagline\">شعار یا توضیح کوتاه پنل</label>\n                  <input type=\"text\" id=\"azbPanelTagline\">\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azbLogoText\">حرف یا نشان کوتاه لوگو <span class=\"opt\">(اختیاری)</span></label>\n                  <input type=\"text\" id=\"azbLogoText\" maxlength=\"6\">\n                  <span class=\"az-helper\">وقتی تصویر لوگو تنظیم نشده باشد نمایش داده می‌شود.</span>\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azbLogoUrl\">آدرس تصویر لوگو <span class=\"opt\">(اختیاری)</span></label>\n                  <input type=\"text\" id=\"azbLogoUrl\" dir=\"ltr\">\n                  <span class=\"az-helper\">نشانی مستقیم تصویر با پروتکل HTTPS.</span>\n                </div>\n              </div>\n            </section>\n\n            <section class=\"az-subsec\">\n              <div class=\"az-subsec-head\"><h4>متن‌ها و لینک‌های صفحه اشتراک</h4></div>\n              <div class=\"az-form-grid\">\n                <div class=\"az-field\">\n                  <label for=\"azbSubTitle\">عنوان صفحه اشتراک <span class=\"opt\">(اختیاری)</span></label>\n                  <input type=\"text\" id=\"azbSubTitle\">\n                  <span class=\"az-helper\">خالی یعنی استفاده خودکار از پرچم، برند و نام کاربر.</span>\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azbSubSubtitle\">زیرعنوان صفحه اشتراک <span class=\"opt\">(اختیاری)</span></label>\n                  <input type=\"text\" id=\"azbSubSubtitle\">\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azbUpdateInterval\">بازه بروزرسانی خودکار ساب (ساعت)</label>\n                  <input type=\"number\" id=\"azbUpdateInterval\" min=\"1\" max=\"168\" dir=\"ltr\" value=\"12\">\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azbChannelLabel\">متن دکمه کانال</label>\n                  <input type=\"text\" id=\"azbChannelLabel\">\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azbSupportUrl\">لینک پشتیبانی <span class=\"opt\">(اختیاری)</span></label>\n                  <input type=\"text\" id=\"azbSupportUrl\" dir=\"ltr\">\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azbChannelUrl\">لینک کانال تلگرام <span class=\"opt\">(اختیاری)</span></label>\n                  <input type=\"text\" id=\"azbChannelUrl\" dir=\"ltr\">\n                </div>\n                <div class=\"az-field az-col-2\">\n                  <label for=\"azbFooterText\">متن فوتر صفحه اشتراک <span class=\"opt\">(اختیاری)</span></label>\n                  <input type=\"text\" id=\"azbFooterText\">\n                </div>\n              </div>\n            </section>\n\n            <section class=\"az-subsec\">\n              <div class=\"az-subsec-head\"><h4>اعلان و راهنما</h4></div>\n              <div class=\"az-form-grid\">\n                <div class=\"az-field az-col-2\">\n                  <label for=\"azbAnnouncement\">پیام اعلان <span class=\"opt\">(اختیاری)</span></label>\n                  <textarea id=\"azbAnnouncement\" rows=\"2\"></textarea>\n                  <span class=\"az-helper\">در بالای صفحه اشتراک و هدر کلاینت‌ها نمایش داده می‌شود.</span>\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azbAnnTone\">نوع اعلان</label>\n                  <select id=\"azbAnnTone\">\n                    <option value=\"info\">اطلاع‌رسانی</option>\n                    <option value=\"ok\">موفقیت</option>\n                    <option value=\"warn\">هشدار</option>\n                    <option value=\"bad\">مهم / فوری</option>\n                  </select>\n                </div>\n                <div class=\"az-field az-col-2\">\n                  <label for=\"azbCustomNotice\">یادداشت راهنمای اتصال <span class=\"opt\">(اختیاری)</span></label>\n                  <textarea id=\"azbCustomNotice\" rows=\"2\"></textarea>\n                </div>\n              </div>\n            </section>\n          </div>\n\n          <!-- Route: #/settings/naming -->\n          <div class=\"azb-pane\" data-bpane=\"naming\">\n            <section class=\"az-subsec\">\n              <div class=\"az-subsec-head\"><h4>قالب عنوان اشتراک و کانفیگ‌ها</h4></div>\n              <div class=\"az-form-grid\">\n                <div class=\"az-field az-col-2\">\n                  <label for=\"azbSubTitleTpl\">قالب اسم ساب در برنامه‌ها</label>\n                  <input type=\"text\" id=\"azbSubTitleTpl\" dir=\"ltr\">\n                  <span class=\"az-helper\">روی هدر <bdi dir=\"ltr\">Profile-Title</bdi> در کلاینت‌ها اعمال می‌شود.</span>\n                  <div class=\"az-preset-row\">\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-subtpl-tok=\"{flag}\">{flag}</button>\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-subtpl-tok=\"{brand}\">{brand}</button>\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-subtpl-tok=\"{user}\">{user}</button>\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-subtpl-tok=\"{subName}\">{subName}</button>\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-subtpl-tok=\"{remaining}\">{remaining}</button>\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-subtpl-tok=\"{quota}\">{quota}</button>\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-subtpl-tok=\"{days}\">{days}</button>\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-subtpl-tok=\"{percent}\">{percent}</button>\n                  </div>\n                  <div class=\"az-remark-preview\"><span>خروجی نمونه:</span><bdi dir=\"auto\"><b id=\"azbSubTitlePreview\">—</b></bdi></div>\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azbNodePrefix\">پیشوند پایه کانفیگ‌ها <span class=\"opt\">(اختیاری)</span></label>\n                  <input type=\"text\" id=\"azbNodePrefix\">\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azbSubFileTpl\">قالب نام فایل دانلود</label>\n                  <input type=\"text\" id=\"azbSubFileTpl\" dir=\"ltr\">\n                </div>\n                <div class=\"az-field az-col-2\">\n                  <label for=\"azbRemarkTpl\">قالب نام زنده کانفیگ‌ها</label>\n                  <input type=\"text\" id=\"azbRemarkTpl\" dir=\"ltr\">\n                  <div class=\"az-preset-row\">\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-tpl-tok=\"{flag}\">{flag}</button>\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-tpl-tok=\"{type}\">{type}</button>\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-tpl-tok=\"{index}\">{index}</button>\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-tpl-tok=\"{prefix}\">{prefix}</button>\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-tpl-tok=\"{brand}\">{brand}</button>\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-tpl-tok=\"{user}\">{user}</button>\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-tpl-tok=\"{remaining}\">{remaining}</button>\n                    <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-tpl-tok=\"{days}\">{days}</button>\n                  </div>\n                  <div class=\"az-remark-preview\"><span>پیش‌نمایش:</span><bdi dir=\"auto\"><b id=\"azbRemarkPreview\">—</b></bdi></div>\n                  <div class=\"az-live-preview-list\" id=\"azbLiveRemarkList\"></div>\n                </div>\n                <div class=\"az-field az-col-2\">\n                  <label class=\"az-switch-card\"><span><b>نمایش حجم و روز باقی‌مانده در نام کانفیگ‌ها</b><small>در صورت خاموش بودن، تنها نام سفارشی و پیشوند اعمال می‌شود</small></span><input type=\"checkbox\" id=\"azbUseLiveRemark\"><i></i></label>\n                </div>\n              </div>\n            </section>\n\n            <section class=\"az-subsec\">\n              <div class=\"az-subsec-head\">\n                <div>\n                  <h4>نام سفارشی هر پروتکل</h4>\n                  <small>جایگزین متغیر <bdi dir=\"ltr\">{type}</bdi> می‌شود. خالی یعنی نام پیش‌فرض.</small>\n                </div>\n                <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" id=\"azbClearNodeNames\">پاک کردن همه</button>\n              </div>\n              <div class=\"az-name-grid\" id=\"azbProtoNamesGrid\"></div>\n            </section>\n          </div>\n\n          <!-- Route: #/settings/layout -->\n          <div class=\"azb-pane\" data-bpane=\"layout\">\n            <section class=\"az-subsec\">\n              <div class=\"az-subsec-head\">\n                <div>\n                  <h4>چیدمان پنل و صفحه اشتراک</h4>\n                  <small>پنل و صفحه اشتراک به‌صورت اختصاصی با تم تیره اجرا می‌شوند.</small>\n                </div>\n              </div>\n              <div class=\"az-form-grid\">\n                <div class=\"az-field\">\n                  <label for=\"azbPanelDensity\">تراکم چیدمان پنل</label>\n                  <select id=\"azbPanelDensity\">\n                    <option value=\"comfortable\">راحت</option>\n                    <option value=\"compact\">فشرده</option>\n                  </select>\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azbCardStyle\">استایل کارت‌های صفحه اشتراک</label>\n                  <select id=\"azbCardStyle\">\n                    <option value=\"solid\">یکدست</option>\n                    <option value=\"bordered\">خط‌دور</option>\n                    <option value=\"glass\">شفاف</option>\n                  </select>\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azbDefaultTab\">فرمت پیش‌فرض صفحه اشتراک</label>\n                  <select id=\"azbDefaultTab\">\n                    <option value=\"base\">Base64</option>\n                    <option value=\"xray\">Xray ضد فیلتر</option>\n                    <option value=\"clash\">Clash Meta</option>\n                    <option value=\"sb\">Sing-box</option>\n                  </select>\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azbSubAccent\">رنگ تاکیدی صفحه اشتراک</label>\n                  <div class=\"az-color-pick\">\n                    <input type=\"color\" id=\"azbSubAccentColor\" value=\"#3DF5A7\" aria-label=\"انتخابگر رنگ تاکیدی\">\n                    <input type=\"text\" id=\"azbSubAccent\" dir=\"ltr\" value=\"#3DF5A7\">\n                  </div>\n                  <span class=\"az-helper\">پیش‌فرض طراحی: سبز نعنایی <bdi dir=\"ltr\">#3DF5A7</bdi>.</span>\n                </div>\n              </div>\n            </section>\n          </div>\n\n          <!-- Route: #/settings/sections -->\n          <div class=\"azb-pane\" data-bpane=\"sections\">\n            <section class=\"az-subsec\">\n              <div class=\"az-subsec-head\"><h4>بخش‌های قابل نمایش در صفحه اشتراک</h4></div>\n              <div class=\"az-toggle-grid az-toggle-grid--compact\">\n                <label class=\"az-switch-card\"><span><b>کارت وضعیت حجم و زمان</b><small>نمایش حجم باقی‌مانده و روزهای مانده</small></span><input type=\"checkbox\" id=\"azbShowGauges\"><i></i></label>\n                <label class=\"az-switch-card\"><span><b>جزئیات آماری</b><small>تاریخ انقضا، حجم کل و آخرین اتصال</small></span><input type=\"checkbox\" id=\"azbShowStats\"><i></i></label>\n                <label class=\"az-switch-card\"><span><b>دکمه افزودن یک‌کلیک</b><small>اتصال مستقیم به برنامه منتخب</small></span><input type=\"checkbox\" id=\"azbShowImport\"><i></i></label>\n                <label class=\"az-switch-card\"><span><b>کد QR درون صفحه</b><small>قابل بزرگ‌نمایی برای اسکن آسان</small></span><input type=\"checkbox\" id=\"azbShowQr\"><i></i></label>\n                <label class=\"az-switch-card\"><span><b>فهرست فرمت‌ها و کانفیگ‌ها</b><small>بخش بازشو برای کپی تکی کانفیگ‌ها</small></span><input type=\"checkbox\" id=\"azbShowConfigs\"><i></i></label>\n                <label class=\"az-switch-card\"><span><b>نمایش پینگ تست سلامت</b><small>در کنار هر کانفیگ</small></span><input type=\"checkbox\" id=\"azbShowLatency\"><i></i></label>\n                <label class=\"az-switch-card\"><span><b>دکمه‌های پشتیبانی و کانال</b></span><input type=\"checkbox\" id=\"azbShowSupport\"><i></i></label>\n                <label class=\"az-switch-card\"><span><b>مراحل نصب و لینک دانلود برنامه‌ها</b></span><input type=\"checkbox\" id=\"azbShowApps\"><i></i></label>\n              </div>\n            </section>\n\n            <section class=\"az-subsec\">\n              <div class=\"az-subsec-head\"><h4>اپلیکیشن‌های مجاز در صفحه اشتراک</h4></div>\n              <div class=\"az-inline-checks\" id=\"azbAppsChecks\">\n                <label class=\"az-check\"><input type=\"checkbox\" data-app=\"v2rayng\" checked> v2rayNG</label>\n                <label class=\"az-check\"><input type=\"checkbox\" data-app=\"v2rayn\" checked> v2rayN</label>\n                <label class=\"az-check\"><input type=\"checkbox\" data-app=\"hiddify\" checked> Hiddify</label>\n                <label class=\"az-check\"><input type=\"checkbox\" data-app=\"mihomo\" checked> Mihomo / Clash</label>\n                <label class=\"az-check\"><input type=\"checkbox\" data-app=\"singbox\" checked> Sing-box</label>\n                <label class=\"az-check\"><input type=\"checkbox\" data-app=\"streisand\" checked> Streisand</label>\n              </div>\n            </section>\n          </div>\n\n          <!-- Route: #/settings/security -->\n          <div class=\"azb-pane\" data-bpane=\"security\">\n            <section class=\"az-subsec\">\n              <div class=\"az-subsec-head\"><h4>تغییر رمز عبور پنل</h4></div>\n              <div class=\"az-form-grid\">\n                <div class=\"az-field\">\n                  <label for=\"azsCurPw\">رمز فعلی</label>\n                  <input type=\"password\" id=\"azsCurPw\" dir=\"ltr\" autocomplete=\"current-password\">\n                </div>\n                <div class=\"az-field\">\n                  <label for=\"azsNewPw\">رمز جدید</label>\n                  <input type=\"password\" id=\"azsNewPw\" dir=\"ltr\" autocomplete=\"new-password\">\n                  <span class=\"az-helper\">حداقل ۸ کاراکتر.</span>\n                </div>\n              </div>\n              <div><button type=\"button\" class=\"az-btn az-btn--secondary az-btn--sm\" id=\"azsChangePwBtn\">تغییر رمز عبور</button></div>\n            </section>\n\n            <section class=\"az-subsec\">\n              <div class=\"az-subsec-head\">\n                <div>\n                  <h4>توکن اشتراک مالک</h4>\n                  <small>با بازتولید توکن، لینک‌های اشتراک قبلی مالک بلافاصله از کار می‌افتند.</small>\n                </div>\n              </div>\n              <div><button type=\"button\" class=\"az-btn az-btn--danger az-btn--sm\" id=\"azsRotateTokBtn\">بازتولید توکن مالک</button></div>\n            </section>\n\n            <section class=\"az-subsec\">\n              <div class=\"az-subsec-head\"><h4>پشتیبان‌گیری و بازیابی تنظیمات</h4></div>\n              <div class=\"az-inline-btns\">\n                <a href=\"/az/api/backup\" id=\"azsBackupBtn\" class=\"az-btn az-btn--secondary az-btn--sm\" download>دانلود بکاپ JSON</a>\n                <label class=\"az-btn az-btn--ghost az-btn--sm\" style=\"cursor:pointer\">\n                  <span>بازیابی از فایل بکاپ</span>\n                  <input type=\"file\" id=\"azsRestoreFile\" accept=\".json,application/json\" hidden>\n                </label>\n              </div>\n            </section>\n          </div>\n        </div>\n\n        <!-- ================= VIEW: HEALTH & LOGS ================= -->\n        <div id=\"viewHealth\" class=\"view-page\">\n          <section class=\"az-card\" style=\"display:flex;flex-direction:column;gap:20px\">\n            <div class=\"az-card-head\" style=\"margin-bottom:0\">\n              <div>\n                <h2 class=\"az-card-title\">سلامت و کیفیت سرویس</h2>\n                <p class=\"az-card-sub\" style=\"margin:4px 0 0\">بررسی موتورها، گواهی TLS، DNS و منابع سرور.</p>\n              </div>\n              <div class=\"az-head-btns\">\n                <span class=\"az-live-pill\" id=\"azhPill\"><span class=\"az-dot idle\" aria-hidden=\"true\"></span><span id=\"azhPillText\">در حال بررسی…</span></span>\n                <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm\" id=\"azhRestartBtn\">ری‌استارت موتورها</button>\n              </div>\n            </div>\n\n            <div class=\"azh-top\">\n              <div class=\"azh-score\">\n                <svg viewBox=\"0 0 120 120\" class=\"azh-ring\" aria-hidden=\"true\">\n                  <circle cx=\"60\" cy=\"60\" r=\"52\" class=\"azh-ring-bg\"></circle>\n                  <circle cx=\"60\" cy=\"60\" r=\"52\" class=\"azh-ring-fg\" id=\"azhRing\"></circle>\n                </svg>\n                <div class=\"azh-score-body\">\n                  <b id=\"azhScoreNum\">—</b>\n                  <small>\n                    <span>امتیاز از ۱۰۰</span>\n                    <button type=\"button\" class=\"az-tip\" aria-label=\"توضیح امتیاز سلامت\">؟\n                      <span class=\"az-tip-bubble\">این عدد امتیاز سلامت کلی سرویس از ۱۰۰ است که بر اساس فعال بودن موتورها، گواهی TLS، هشدارها و نتیجه تست واقعی کانفیگ‌ها محاسبه می‌شود.</span>\n                    </button>\n                  </small>\n                </div>\n              </div>\n              <div class=\"azh-facts\" id=\"azhFacts\"></div>\n            </div>\n\n            <div class=\"az-sys-grid\" id=\"azhSystem\"></div>\n            <div class=\"azh-warn\" id=\"azhWarn\" hidden></div>\n            <div class=\"azh-errors\" id=\"azhEngineErrors\" hidden></div>\n          </section>\n\n          <section class=\"az-card\">\n            <div class=\"az-card-head\">\n              <h2 class=\"az-card-title\">تست واقعی کانفیگ‌ها</h2>\n              <div class=\"az-head-btns\">\n                <button type=\"button\" class=\"az-btn az-btn--primary az-btn--sm\" id=\"azhRun\">تست همه</button>\n                <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm\" id=\"azhRefresh\">بروزرسانی</button>\n              </div>\n            </div>\n            <p class=\"az-card-sub\">هر کانفیگ با کلاینت واقعی روی پورت عمومی سرور بررسی می‌شود.</p>\n            <div class=\"azh-table-wrap\">\n              <table class=\"azh-table\">\n                <thead>\n                  <tr><th>کانفیگ</th><th>پروتکل</th><th>تأخیر</th><th>وضعیت</th></tr>\n                </thead>\n                <tbody id=\"azhRows\">\n                  <tr><td colspan=\"4\" class=\"azh-empty\">هنوز تستی اجرا نشده است.</td></tr>\n                </tbody>\n              </table>\n            </div>\n            <div class=\"azh-foot\" id=\"azhFoot\"></div>\n          </section>\n\n          <section class=\"az-card\">\n            <div class=\"az-card-head\">\n              <h2 class=\"az-card-title\">لاگ زنده موتورها</h2>\n              <div class=\"az-head-btns\">\n                <div class=\"az-seg\" id=\"azLogEngine\">\n                  <button type=\"button\" data-log=\"singbox\" class=\"on\">sing-box</button>\n                  <button type=\"button\" data-log=\"xray\">xray</button>\n                </div>\n                <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm\" id=\"azLogRefresh\">خواندن مجدد</button>\n              </div>\n            </div>\n            <div class=\"az-term\">\n              <div class=\"az-term-bar\">\n                <span class=\"az-term-title\" id=\"azLogTitle\" dir=\"ltr\">sing-box.log</span>\n                <div class=\"az-term-tools\">\n                  <div class=\"az-seg\" id=\"azLogLevel\">\n                    <button type=\"button\" data-lvl=\"all\" class=\"on\">همه</button>\n                    <button type=\"button\" data-lvl=\"warn\">هشدار</button>\n                    <button type=\"button\" data-lvl=\"err\">خطا</button>\n                  </div>\n                  <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" id=\"azLogDownload\">دانلود</button>\n                  <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" id=\"azLogCopy\">کپی</button>\n                </div>\n              </div>\n              <pre class=\"az-logs\" id=\"azLogBox\" dir=\"ltr\">برای نمایش لاگ کلیک کنید…</pre>\n            </div>\n          </section>\n        </div>\n\n        <!-- Sticky Unsaved Changes Bar -->\n        <div id=\"azDirtyBar\" class=\"az-dirty-bar\" role=\"status\" aria-live=\"polite\" hidden>\n          <span class=\"az-dirty-msg\"><i aria-hidden=\"true\"></i>تغییرات ذخیره نشده وجود دارد</span>\n          <div class=\"az-dirty-actions\">\n            <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm\" id=\"azDirtyDiscard\">انصراف از تغییرات</button>\n            <button type=\"button\" class=\"az-btn az-btn--primary az-btn--sm\" id=\"azDirtySave\">ذخیره تغییرات</button>\n          </div>\n        </div>\n\n      </main>\n\n      <footer class=\"az-foot\">\n        <div class=\"az-foot-meta\">\n          <span id=\"azFootBrand\">AZ Panel</span>\n          <span class=\"az-foot-dot\" aria-hidden=\"true\"></span>\n          <span id=\"azFootTagline\">مدیریت حرفه‌ای و بدون محدودیت</span>\n        </div>\n        <span>تم تیره · فونت محلی</span>\n      </footer>\n    </div>\n  </div>\n\n  <!-- Create / Edit User Modal -->\n  <div id=\"userModal\" class=\"az-modal-backdrop\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"userModalTitle\">\n    <div class=\"az-modal az-modal--lg\">\n      <div class=\"az-modal-head\">\n        <h3 id=\"userModalTitle\">کاربر جدید</h3>\n        <button type=\"button\" class=\"btn-close-modal\" id=\"userModalCloseBtn\" aria-label=\"بستن\">&times;</button>\n      </div>\n      <div class=\"az-modal-body\">\n        <div class=\"az-modal-group\">\n          <div class=\"az-modal-group-title\">هویت</div>\n          <div class=\"az-form-grid\">\n            <div class=\"az-field\">\n              <label for=\"azuName\">نام کاربر</label>\n              <input id=\"azuName\" type=\"text\" maxlength=\"48\" autocomplete=\"off\">\n              <span class=\"az-field-error\" id=\"azuNameErr\" hidden></span>\n            </div>\n            <div class=\"az-field\">\n              <label for=\"azuNote\">یادداشت <span class=\"opt\">(اختیاری)</span></label>\n              <input id=\"azuNote\" type=\"text\" maxlength=\"120\" autocomplete=\"off\">\n            </div>\n          </div>\n        </div>\n\n        <div class=\"az-modal-group\">\n          <div class=\"az-modal-group-title\">محدودیت‌ها</div>\n          <div class=\"az-form-grid\">\n            <div class=\"az-field az-col-2\">\n              <label for=\"azuQuota\">حجم (گیگابایت) <span class=\"opt\">(اختیاری)</span></label>\n              <input id=\"azuQuota\" type=\"number\" min=\"0\" step=\"0.5\" inputmode=\"decimal\">\n              <span class=\"az-helper\">خالی یا ۰ یعنی حجم نامحدود.</span>\n              <span class=\"az-field-error\" id=\"azuQuotaErr\" hidden></span>\n            </div>\n            <div class=\"az-field az-col-2\">\n              <label>تاریخ انقضا (شمسی) <span class=\"opt\">(اختیاری)</span></label>\n              <div class=\"azj-picker\" id=\"azuExpiryPicker\">\n                <select id=\"azjYear\" aria-label=\"سال\"></select>\n                <select id=\"azjMonth\" aria-label=\"ماه\"></select>\n                <select id=\"azjDay\" aria-label=\"روز\"></select>\n                <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm\" id=\"azjClear\">بدون انقضا</button>\n              </div>\n              <div class=\"azj-quick\">\n                <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-addays=\"7\"><bdi dir=\"ltr\">+۷</bdi> روز</button>\n                <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-addays=\"30\"><bdi dir=\"ltr\">+۳۰</bdi> روز</button>\n                <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-addays=\"90\"><bdi dir=\"ltr\">+۹۰</bdi> روز</button>\n                <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-addays=\"365\"><bdi dir=\"ltr\">+۱</bdi> سال</button>\n              </div>\n              <div class=\"azj-preview\" id=\"azjPreview\"></div>\n            </div>\n          </div>\n        </div>\n\n        <div class=\"az-modal-group\">\n          <div class=\"az-modal-group-title\">شخصی‌سازی اشتراک</div>\n          <div class=\"az-form-grid\">\n            <div class=\"az-field\">\n              <label for=\"azuSubName\">نام ساب اختصاصی <span class=\"opt\">(اختیاری)</span></label>\n              <input id=\"azuSubName\" type=\"text\" maxlength=\"64\" autocomplete=\"off\">\n              <span class=\"az-helper\">خالی یعنی استفاده از قالب عمومی پنل.</span>\n            </div>\n            <div class=\"az-field\">\n              <label for=\"azuPrefix\">پیشوند کانفیگ اختصاصی <span class=\"opt\">(اختیاری)</span></label>\n              <input id=\"azuPrefix\" type=\"text\" maxlength=\"48\" autocomplete=\"off\">\n              <span class=\"az-helper\">خالی یعنی استفاده از پیشوند پیش‌فرض.</span>\n            </div>\n          </div>\n        </div>\n      </div>\n      <div class=\"az-modal-foot\">\n        <button type=\"button\" id=\"azuCancelBtn\" class=\"az-btn az-btn--ghost\">انصراف</button>\n        <button type=\"button\" id=\"azuCreateBtn\" class=\"az-btn az-btn--primary\">ساخت کاربر</button>\n      </div>\n    </div>\n  </div>\n\n  <!-- User Details Drawer -->\n  <div id=\"userDrawer\" class=\"az-drawer-backdrop\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"userDrawerTitle\">\n    <div class=\"az-drawer\">\n      <div class=\"az-drawer-head\">\n        <h3 id=\"userDrawerTitle\">جزئیات کاربر</h3>\n        <button type=\"button\" class=\"btn-close-modal\" id=\"userDrawerCloseBtn\" aria-label=\"بستن\">&times;</button>\n      </div>\n      <div class=\"az-drawer-body\" id=\"userDrawerBody\"></div>\n      <div class=\"az-drawer-foot\" id=\"userDrawerFoot\"></div>\n    </div>\n  </div>\n\n  <!-- Confirmation Modal -->\n  <div id=\"confirmModal\" class=\"az-modal-backdrop\" role=\"alertdialog\" aria-modal=\"true\" aria-labelledby=\"confirmTitle\" aria-describedby=\"confirmDesc\">\n    <div class=\"az-modal az-modal--sm\">\n      <div class=\"az-modal-head\">\n        <h3 id=\"confirmTitle\">تأیید عملیات</h3>\n        <button type=\"button\" class=\"btn-close-modal\" id=\"confirmCloseBtn\" aria-label=\"بستن\">&times;</button>\n      </div>\n      <div class=\"az-modal-body\">\n        <p id=\"confirmDesc\" style=\"color:var(--text-muted);line-height:1.7\"></p>\n      </div>\n      <div class=\"az-modal-foot\">\n        <button type=\"button\" class=\"az-btn az-btn--ghost\" id=\"confirmCancelBtn\">انصراف</button>\n        <button type=\"button\" class=\"az-btn az-btn--danger\" id=\"confirmOkBtn\">تأیید</button>\n      </div>\n    </div>\n  </div>\n\n  <!-- QR modal -->\n  <div id=\"qrModal\" class=\"cinema-modal-backdrop\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"qrModalTitle\">\n    <div class=\"cinema-modal-box az-modal--sm\">\n      <div class=\"modal-top\">\n        <h3 id=\"qrModalTitle\">اسکن کد QR</h3>\n        <button type=\"button\" class=\"btn-close-modal\" id=\"qrCloseBtn\" aria-label=\"بستن\">&times;</button>\n      </div>\n      <div class=\"modal-center\">\n        <div id=\"qrcodeWrapper\"></div>\n        <p class=\"qr-notice\">تولید آفلاین و محلی — قابل اسکن در v2rayNG، Hiddify، Clash و Sing-box.</p>\n      </div>\n    </div>\n  </div>\n\n  <!-- Rename Node Modal -->\n  <div id=\"renameNodeModal\" class=\"cinema-modal-backdrop\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"rnModalTitle\">\n    <div class=\"cinema-modal-box az-modal--sm\">\n      <div class=\"modal-top\">\n        <h3 id=\"rnModalTitle\">تغییر نام کانفیگ</h3>\n        <button type=\"button\" class=\"btn-close-modal\" id=\"rnCloseBtn\" aria-label=\"بستن\">&times;</button>\n      </div>\n      <div class=\"az-modal-body\">\n        <div class=\"az-remark-preview\"><span>کلید کانفیگ:</span><bdi dir=\"ltr\"><b id=\"rnNodeKey\">—</b></bdi></div>\n        <div class=\"az-field\">\n          <label for=\"rnNameInput\">نام نمایشی سفارشی <span class=\"opt\">(اختیاری)</span></label>\n          <input type=\"text\" id=\"rnNameInput\" maxlength=\"64\">\n          <span class=\"az-helper\">خالی گذاشتن این فیلد نام پیش‌فرض را برمی‌گرداند.</span>\n        </div>\n      </div>\n      <div class=\"az-modal-foot\">\n        <button type=\"button\" class=\"az-btn az-btn--ghost\" id=\"rnResetBtn\">نام پیش‌فرض</button>\n        <button type=\"button\" class=\"az-btn az-btn--primary\" id=\"rnSaveBtn\">ذخیره نام</button>\n      </div>\n    </div>\n  </div>\n\n  <!-- Node Detail / JSON Modal -->\n  <div id=\"nodeDetailModal\" class=\"cinema-modal-backdrop\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"nodeDetailTitle\">\n    <div class=\"cinema-modal-box az-modal-wide\">\n      <div class=\"modal-top\">\n        <h3 id=\"nodeDetailTitle\">جزئیات کانفیگ</h3>\n        <button type=\"button\" class=\"btn-close-modal\" id=\"nodeDetailCloseBtn\" aria-label=\"بستن\">&times;</button>\n      </div>\n      <div class=\"az-modal-body\">\n        <div class=\"az-subtabs\" id=\"ndTabs\" style=\"margin-bottom:0\">\n          <button type=\"button\" class=\"az-subtab on\" data-nd=\"uri\">URI</button>\n          <button type=\"button\" class=\"az-subtab\" data-nd=\"singbox\">Sing-box JSON</button>\n          <button type=\"button\" class=\"az-subtab\" data-nd=\"clash\">Clash</button>\n        </div>\n        <pre class=\"az-logs az-logs--detail\" id=\"nodeDetailCode\" dir=\"ltr\"></pre>\n      </div>\n      <div class=\"az-modal-foot\">\n        <button type=\"button\" class=\"az-btn az-btn--primary\" id=\"nodeDetailCopy\">کپی محتوا</button>\n      </div>\n    </div>\n  </div>\n\n  <!-- Updates Modal (Panel self-update + Core updates) -->\n  <div id=\"updatesModal\" class=\"az-modal-backdrop\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"updatesModalTitle\">\n    <div class=\"az-modal\">\n      <div class=\"az-modal-head\">\n        <h3 id=\"updatesModalTitle\">بروزرسانی پنل و هسته‌ها</h3>\n        <button type=\"button\" class=\"btn-close-modal\" id=\"updatesCloseBtn\" aria-label=\"بستن\">&times;</button>\n      </div>\n      <div class=\"az-modal-body\" id=\"updatesModalBody\">\n        <div class=\"az-upd-msg\">در حال دریافت وضعیت نسخه‌ها…</div>\n      </div>\n      <div class=\"az-modal-foot\">\n        <span class=\"az-upd-foot-meta\" id=\"updatesLastMeta\">آخرین بررسی: —</span>\n        <button type=\"button\" class=\"az-btn az-btn--secondary az-btn--sm\" id=\"updatesCheckBtn\">بررسی مجدد</button>\n        <button type=\"button\" class=\"az-btn az-btn--ghost az-btn--sm\" id=\"updatesDoneBtn\">بستن</button>\n      </div>\n    </div>\n  </div>\n\n  <!-- Command Palette (Ctrl/⌘ + K) -->\n  <div id=\"azCmdBackdrop\" class=\"az-cmd-backdrop\" role=\"dialog\" aria-modal=\"true\" aria-label=\"جستجوی سریع\">\n    <div class=\"az-cmd\">\n      <div class=\"az-cmd-search\">\n        <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m20 20-3.5-3.5\"/></svg>\n        <input type=\"text\" class=\"az-cmd-input\" id=\"azCmdInput\" placeholder=\"جستجو در صفحه‌ها و کارها…\" autocomplete=\"off\" spellcheck=\"false\" aria-label=\"جستجو در صفحه‌ها و کارها\">\n        <span class=\"az-cmd-esc\" dir=\"ltr\">ESC</span>\n      </div>\n      <div class=\"az-cmd-list\" id=\"azCmdList\"></div>\n      <div class=\"az-cmd-foot\">\n        <span><span class=\"az-cmd-kbd\">↑↓</span> جابجایی</span>\n        <span><span class=\"az-cmd-kbd\">↵</span> انتخاب</span>\n        <span><span class=\"az-cmd-kbd\" dir=\"ltr\">ESC</span> بستن</span>\n      </div>\n    </div>\n  </div>\n\n  <div id=\"bkToast\" class=\"cinema-toast\" aria-live=\"polite\" aria-atomic=\"false\"></div>\n\n  <script src=\"/az-assets/app.js?v=3.1.0\"></script>\n</body>\n</html>\n",
  appCss: "/* ==========================================================================\n   AZ PANEL — DESIGN SYSTEM & APPLICATION STYLES\n   Dark-only · Black base + Mint & Violet accents · Persian RTL first\n   Self-hosted Vazirmatn + Inter · Flat 1px borders · Zero external CDNs\n   ========================================================================== */\n\n@font-face {\n  font-family: \"Vazirmatn\";\n  src: url(\"/az-assets/fonts/Vazirmatn-Variable.woff2\") format(\"woff2\");\n  font-weight: 100 900;\n  font-style: normal;\n  font-display: swap;\n}\n\n@font-face {\n  font-family: \"Inter\";\n  src: url(\"/az-assets/fonts/Inter-Regular.woff2\") format(\"woff2\");\n  font-weight: 400;\n  font-style: normal;\n  font-display: swap;\n}\n\n@font-face {\n  font-family: \"Inter\";\n  src: url(\"/az-assets/fonts/Inter-Medium.woff2\") format(\"woff2\");\n  font-weight: 500;\n  font-style: normal;\n  font-display: swap;\n}\n\n@font-face {\n  font-family: \"Inter\";\n  src: url(\"/az-assets/fonts/Inter-Bold.woff2\") format(\"woff2\");\n  font-weight: 700;\n  font-style: normal;\n  font-display: swap;\n}\n\n/* ==========================================================================\n   1. DESIGN TOKENS (single source of truth — zero hard-coded colors below)\n   ========================================================================== */\n:root {\n  color-scheme: dark;\n\n  /* Core palette */\n  --bg: #08080A;\n  --surface-1: #111114;\n  --surface-2: #18181D;\n  --border: #26262D;\n  --text: #F4F4F5;\n  --text-muted: #9A9AA5;\n  --accent: #3DF5A7;\n  --accent-2: #8B7CFF;\n  --danger: #FF5C72;\n\n  /* Semantic derived tokens */\n  --accent-ink: #08080A;\n  --warn: #F2B84B;\n  --qr-bg: #FFFFFF;\n  --qr-fg: #08080A;\n  --scrim: rgba(8, 8, 10, 0.76);\n  --shadow-pop: 0 20px 48px rgba(0, 0, 0, 0.55);\n\n  --border-strong: color-mix(in srgb, var(--text) 18%, var(--border));\n  --accent-soft: color-mix(in srgb, var(--accent) 12%, transparent);\n  --accent-line: color-mix(in srgb, var(--accent) 34%, transparent);\n  --accent-hover: color-mix(in srgb, var(--accent) 88%, var(--text));\n  --accent-2-soft: color-mix(in srgb, var(--accent-2) 14%, transparent);\n  --accent-2-line: color-mix(in srgb, var(--accent-2) 36%, transparent);\n  --danger-soft: color-mix(in srgb, var(--danger) 12%, transparent);\n  --danger-line: color-mix(in srgb, var(--danger) 36%, transparent);\n  --warn-soft: color-mix(in srgb, var(--warn) 12%, transparent);\n  --warn-line: color-mix(in srgb, var(--warn) 36%, transparent);\n  --muted-soft: color-mix(in srgb, var(--text-muted) 12%, transparent);\n  --muted-line: color-mix(in srgb, var(--text-muted) 28%, transparent);\n  --surface-hover: color-mix(in srgb, var(--text) 4%, var(--surface-2));\n  --chart-grid: color-mix(in srgb, var(--border) 85%, transparent);\n\n  /* Typography */\n  --font-fa: \"Vazirmatn\", \"Tahoma\", system-ui, sans-serif;\n  --font-en: \"Inter\", \"Vazirmatn\", system-ui, sans-serif;\n  --font-mono: ui-monospace, \"Inter\", Menlo, Consolas, monospace;\n\n  --fs-12: 12px;\n  --fs-14: 14px;\n  --fs-16: 16px;\n  --fs-20: 20px;\n  --fs-28: 28px;\n  --fs-36: 36px;\n\n  --fw-400: 400;\n  --fw-500: 500;\n  --fw-700: 700;\n\n  /* 4px spacing grid */\n  --sp-1: 4px;\n  --sp-2: 8px;\n  --sp-3: 12px;\n  --sp-4: 16px;\n  --sp-5: 20px;\n  --sp-6: 24px;\n  --sp-7: 28px;\n  --sp-8: 32px;\n  --sp-10: 40px;\n\n  /* Radius */\n  --r-control: 10px;\n  --r-card: 16px;\n  --r-pill: 9999px;\n\n  /* Layout */\n  --side-w: 260px;\n  --side-w-fold: 72px;\n  --top-h: 68px;\n  --gutter: 28px;\n\n  /* Motion */\n  --ease: cubic-bezier(0.2, 0.8, 0.2, 1);\n  --dur: 170ms;\n  --dur-slow: 200ms;\n\n  /* Focus ring */\n  --focus-ring: 0 0 0 2px var(--bg), 0 0 0 4px var(--accent);\n}\n\n/* ==========================================================================\n   2. RESET & BASE TYPOGRAPHY\n   ========================================================================== */\n*, *::before, *::after {\n  box-sizing: border-box;\n  margin: 0;\n  padding: 0;\n}\n\n[hidden] {\n  display: none !important;\n}\n\nhtml {\n  background: var(--bg);\n  color: var(--text);\n  font-family: var(--font-fa);\n  font-size: var(--fs-14);\n  line-height: 1.65;\n  direction: rtl;\n  -webkit-font-smoothing: antialiased;\n  -moz-osx-font-smoothing: grayscale;\n  overflow-x: clip;\n  scrollbar-width: thin;\n  scrollbar-color: var(--border-strong) transparent;\n}\n\nbody {\n  min-height: 100vh;\n  width: 100%;\n  background: var(--bg);\n  color: var(--text);\n  font-family: var(--font-fa);\n  font-size: var(--fs-14);\n  font-weight: var(--fw-400);\n  line-height: 1.65;\n  direction: rtl;\n  overflow-x: clip;\n  letter-spacing: 0;\n}\n\na {\n  color: var(--accent-2);\n  text-decoration: none;\n}\n\na:hover {\n  text-decoration: underline;\n  text-underline-offset: 3px;\n}\n\nbutton, input, select, textarea {\n  font-family: inherit;\n  font-size: inherit;\n  color: inherit;\n  letter-spacing: 0;\n}\n\nbutton {\n  cursor: pointer;\n  background: none;\n  border: none;\n}\n\nimg, svg {\n  max-width: 100%;\n  display: block;\n}\n\ncode, pre, kbd, .mono {\n  font-family: var(--font-mono);\n  font-variant-numeric: tabular-nums;\n}\n\nbdi, [dir=\"ltr\"] {\n  unicode-bidi: isolate;\n  font-family: var(--font-en);\n}\n\n.num, .tabular {\n  font-variant-numeric: tabular-nums;\n}\n\n.inf-sym {\n  font-family: var(--font-en);\n  font-size: 1.25em;\n  line-height: 1;\n  font-weight: var(--fw-500);\n  display: inline-block;\n  vertical-align: middle;\n}\n\nselect, option {\n  background-color: var(--surface-2);\n  color: var(--text);\n}\n\ninput[dir=\"ltr\"],\ntextarea[dir=\"ltr\"] {\n  font-family: var(--font-mono);\n  text-align: left;\n  direction: ltr;\n}\n\ninput::placeholder,\ntextarea::placeholder {\n  color: var(--text-muted);\n  opacity: 0.72;\n}\n\n:focus-visible {\n  outline: none;\n  box-shadow: var(--focus-ring);\n}\n\n/* Scrollbars */\n::-webkit-scrollbar {\n  width: 8px;\n  height: 8px;\n}\n::-webkit-scrollbar-track {\n  background: transparent;\n}\n::-webkit-scrollbar-thumb {\n  background: var(--border);\n  border-radius: var(--r-pill);\n  border: 2px solid transparent;\n  background-clip: content-box;\n}\n::-webkit-scrollbar-thumb:hover {\n  background: var(--border-strong);\n  background-clip: content-box;\n}\n\n/* Skip link */\n.az-skip {\n  position: fixed;\n  top: -100px;\n  inset-inline-start: var(--sp-4);\n  z-index: 200;\n  background: var(--accent);\n  color: var(--accent-ink);\n  font-weight: var(--fw-700);\n  padding: var(--sp-2) var(--sp-4);\n  border-radius: var(--r-control);\n}\n.az-skip:focus {\n  top: var(--sp-3);\n}\n\n/* Compact density option */\nbody.az-compact {\n  --gutter: 20px;\n}\nbody.az-compact .az-card {\n  padding: var(--sp-4);\n}\nbody.az-compact .azu-row {\n  min-height: 64px;\n}\n\n/* ==========================================================================\n   3. APP SHELL (full viewport width, zero max-width dead space)\n   ========================================================================== */\n.az-shell {\n  display: grid;\n  grid-template-columns: var(--side-w) minmax(0, 1fr);\n  width: 100%;\n  min-height: 100vh;\n  background: var(--bg);\n  transition: grid-template-columns var(--dur-slow) var(--ease);\n}\n\nbody.az-folded .az-shell {\n  grid-template-columns: var(--side-w-fold) minmax(0, 1fr);\n}\n\n/* Sidebar (right side in RTL) */\n.az-side {\n  position: sticky;\n  top: 0;\n  height: 100vh;\n  background: var(--surface-1);\n  border-inline-end: 1px solid var(--border);\n  display: flex;\n  flex-direction: column;\n  padding: var(--sp-4) var(--sp-3);\n  z-index: 45;\n  overflow: visible;\n  transition: padding var(--dur-slow) var(--ease), transform var(--dur-slow) var(--ease);\n}\n\n.az-side-head {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: var(--sp-2);\n  padding: var(--sp-1) var(--sp-1) var(--sp-4);\n  margin-bottom: var(--sp-2);\n  border-bottom: 1px solid var(--border);\n}\n\n.az-side-brand {\n  display: flex;\n  align-items: flex-start;\n  gap: var(--sp-3);\n  min-width: 0;\n  flex: 1;\n  color: var(--text);\n  text-decoration: none;\n}\n.az-side-brand:hover {\n  text-decoration: none;\n}\n\n.az-side-mark {\n  width: 36px;\n  height: 36px;\n  flex: 0 0 36px;\n  border-radius: var(--r-control);\n  display: grid;\n  place-items: center;\n  background: var(--accent-soft);\n  border: 1px solid var(--accent-line);\n  color: var(--accent);\n  overflow: hidden;\n  font-weight: var(--fw-700);\n  font-size: var(--fs-14);\n}\n.az-side-mark svg {\n  width: 20px;\n  height: 20px;\n}\n.az-side-mark img {\n  width: 100%;\n  height: 100%;\n  object-fit: cover;\n}\n\n.az-side-brandtext {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  min-width: 0;\n}\n.az-side-brandtext b {\n  font-size: var(--fs-16);\n  font-weight: var(--fw-700);\n  line-height: 1.3;\n  color: var(--text);\n  overflow-wrap: break-word;\n}\n.az-side-brandtext small {\n  font-size: var(--fs-12);\n  font-weight: var(--fw-400);\n  line-height: 1.45;\n  color: var(--text-muted);\n  white-space: normal;\n  overflow-wrap: break-word;\n}\n\n.az-side-fold {\n  width: 32px;\n  height: 32px;\n  flex: 0 0 32px;\n  border-radius: var(--r-control);\n  border: 1px solid transparent;\n  color: var(--text-muted);\n  display: grid;\n  place-items: center;\n  transition: background var(--dur) var(--ease), color var(--dur) var(--ease), border-color var(--dur) var(--ease);\n}\n.az-side-fold:hover {\n  background: var(--surface-2);\n  border-color: var(--border);\n  color: var(--text);\n}\n.az-side-fold svg {\n  width: 16px;\n  height: 16px;\n  transition: transform var(--dur-slow) var(--ease);\n}\nbody.az-folded .az-side-fold svg {\n  transform: rotate(180deg);\n}\n\n/* Sidebar Nav */\n.az-side-nav {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  flex: 1;\n  min-height: 0;\n  overflow-y: auto;\n  overflow-x: visible;\n  padding-inline: 2px;\n}\n\n.az-nav-group-lbl {\n  font-size: var(--fs-12);\n  font-weight: var(--fw-500);\n  color: var(--text-muted);\n  padding: var(--sp-4) var(--sp-3) var(--sp-1);\n  white-space: nowrap;\n}\n.az-nav-group-lbl:first-child {\n  padding-top: var(--sp-2);\n}\n\n.az-nav-item {\n  position: relative;\n  display: flex;\n  align-items: center;\n  gap: var(--sp-3);\n  min-height: 40px;\n  padding: var(--sp-2) var(--sp-3);\n  border-radius: var(--r-control);\n  border: 1px solid transparent;\n  color: var(--text-muted);\n  font-size: var(--fs-14);\n  font-weight: var(--fw-500);\n  text-decoration: none;\n  white-space: nowrap;\n  width: 100%;\n  text-align: right;\n  transition: background var(--dur) var(--ease), color var(--dur) var(--ease), border-color var(--dur) var(--ease);\n}\n.az-nav-item:hover {\n  background: var(--surface-2);\n  color: var(--text);\n  text-decoration: none;\n}\n.az-nav-item.active {\n  background: var(--surface-2);\n  border-color: var(--border);\n  color: var(--text);\n  font-weight: var(--fw-700);\n}\n.az-nav-item.active::before {\n  content: \"\";\n  position: absolute;\n  inset-inline-start: 0;\n  top: 8px;\n  bottom: 8px;\n  width: 3px;\n  border-radius: var(--r-pill);\n  background: var(--accent);\n}\n\n.az-nav-ico {\n  width: 20px;\n  height: 20px;\n  flex: 0 0 20px;\n  display: grid;\n  place-items: center;\n  color: var(--text-muted);\n  transition: color var(--dur) var(--ease);\n}\n.az-nav-ico svg {\n  width: 18px;\n  height: 18px;\n}\n.az-nav-item:hover .az-nav-ico {\n  color: var(--text);\n}\n.az-nav-item.active .az-nav-ico {\n  color: var(--accent);\n}\n\n.az-nav-text {\n  flex: 1;\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.az-nav-count {\n  font-size: var(--fs-12);\n  font-weight: var(--fw-500);\n  font-variant-numeric: tabular-nums;\n  padding: 1px var(--sp-2);\n  min-width: 24px;\n  text-align: center;\n  border-radius: var(--r-pill);\n  color: var(--text-muted);\n  background: var(--surface-2);\n  border: 1px solid var(--border);\n}\n.az-nav-item.active .az-nav-count {\n  color: var(--accent);\n  border-color: var(--accent-line);\n  background: var(--accent-soft);\n}\n\n.bku-nav-dot {\n  display: inline-block;\n  width: 6px;\n  height: 6px;\n  border-radius: var(--r-pill);\n  background: var(--warn);\n  margin-inline-start: 6px;\n  vertical-align: middle;\n}\n.bku-nav-dot.over {\n  background: var(--danger);\n}\n\n/* Expandable Settings Group in Sidebar */\n.az-nav-acc {\n  position: relative;\n  display: flex;\n  flex-direction: column;\n}\n\n.az-nav-trigger .az-nav-chev {\n  width: 16px;\n  height: 16px;\n  flex: 0 0 16px;\n  color: var(--text-muted);\n  transition: transform var(--dur-slow) var(--ease);\n}\n\n.az-nav-acc.is-open > .az-nav-trigger .az-nav-chev {\n  transform: rotate(180deg);\n}\n\n.az-nav-acc.has-active > .az-nav-trigger {\n  color: var(--text);\n}\n.az-nav-acc.has-active > .az-nav-trigger .az-nav-ico {\n  color: var(--accent);\n}\n\n.az-nav-sub {\n  display: grid;\n  grid-template-rows: 0fr;\n  transition: grid-template-rows var(--dur-slow) var(--ease);\n}\n\n.az-nav-acc.is-open > .az-nav-sub {\n  grid-template-rows: 1fr;\n}\n\n.az-nav-sub-inner {\n  overflow: hidden;\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  margin-inline-start: 18px;\n  padding-inline-start: var(--sp-3);\n  border-inline-start: 1px solid var(--border);\n}\n\n.az-nav-acc.is-open > .az-nav-sub .az-nav-sub-inner {\n  padding-block: var(--sp-1);\n}\n\n.az-nav-sub-item {\n  display: flex;\n  align-items: center;\n  min-height: 36px;\n  padding: 6px var(--sp-3);\n  border-radius: var(--r-control);\n  color: var(--text-muted);\n  font-size: var(--fs-14);\n  font-weight: var(--fw-400);\n  text-decoration: none;\n  white-space: nowrap;\n  transition: background var(--dur) var(--ease), color var(--dur) var(--ease);\n}\n.az-nav-sub-item:hover {\n  background: var(--surface-2);\n  color: var(--text);\n  text-decoration: none;\n}\n.az-nav-sub-item.active {\n  background: var(--accent-soft);\n  color: var(--accent);\n  font-weight: var(--fw-500);\n}\n\n/* Sidebar Footer */\n.az-side-foot {\n  margin-top: var(--sp-3);\n  padding: var(--sp-3);\n  border-radius: var(--r-card);\n  background: var(--bg);\n  border: 1px solid var(--border);\n  display: flex;\n  flex-direction: column;\n  gap: var(--sp-2);\n}\n\n.az-side-health {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-2);\n  font-size: var(--fs-12);\n  font-weight: var(--fw-500);\n  color: var(--accent);\n}\n.az-side-health.is-bad {\n  color: var(--danger);\n}\n\n.az-side-ram {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n}\n.az-side-ram-top {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n}\n.az-side-ram-top b {\n  color: var(--text);\n  font-weight: var(--fw-500);\n  font-variant-numeric: tabular-nums;\n}\n\n.az-side-foot-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: var(--sp-2);\n  padding-top: var(--sp-2);\n  border-top: 1px solid var(--border);\n}\n\n.az-side-logout {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 6px;\n  min-height: 32px;\n  padding: 4px var(--sp-3);\n  border-radius: var(--r-control);\n  border: 1px solid var(--danger-line);\n  background: var(--danger-soft);\n  color: var(--danger);\n  font-size: var(--fs-12);\n  font-weight: var(--fw-500);\n  text-decoration: none;\n  width: 100%;\n  transition: background var(--dur) var(--ease);\n}\n.az-side-logout:hover {\n  background: color-mix(in srgb, var(--danger) 20%, transparent);\n  text-decoration: none;\n}\n\n/* Collapsed icon rail */\nbody.az-folded .az-side {\n  padding-inline: var(--sp-2);\n}\nbody.az-folded .az-side-head {\n  flex-direction: column;\n  align-items: center;\n  gap: var(--sp-2);\n  padding-inline: 0;\n}\nbody.az-folded .az-side-brand {\n  justify-content: center;\n}\nbody.az-folded .az-side-brandtext,\nbody.az-folded .az-nav-group-lbl,\nbody.az-folded .az-nav-text,\nbody.az-folded .az-nav-count,\nbody.az-folded .az-nav-chev,\nbody.az-folded .az-side-healthtext,\nbody.az-folded .az-side-ram {\n  display: none;\n}\nbody.az-folded .az-nav-item {\n  justify-content: center;\n  padding-inline: 0;\n}\nbody.az-folded .az-side-foot {\n  align-items: center;\n  padding: var(--sp-2);\n}\nbody.az-folded .az-side-foot-row {\n  border-top: 0;\n  padding-top: 0;\n  width: 100%;\n}\nbody.az-folded .az-side-logout {\n  padding-inline: 4px;\n  font-size: var(--fs-12);\n}\nbody.az-folded .az-side-logout span {\n  display: none;\n}\nbody.az-folded .az-side-nav {\n  overflow: visible;\n}\n\n/* Collapsed flyout for Settings sub-items */\nbody.az-folded .az-nav-sub {\n  display: none;\n  position: absolute;\n  inset-inline-start: calc(100% + 10px);\n  top: 0;\n  min-width: 192px;\n  background: var(--surface-1);\n  border: 1px solid var(--border);\n  border-radius: var(--r-card);\n  padding: var(--sp-2);\n  box-shadow: var(--shadow-pop);\n  z-index: 80;\n}\nbody.az-folded .az-nav-acc.is-flyout > .az-nav-sub,\nbody.az-folded .az-nav-acc:hover > .az-nav-sub,\nbody.az-folded .az-nav-acc:focus-within > .az-nav-sub {\n  display: block;\n}\nbody.az-folded .az-nav-sub-inner {\n  margin: 0;\n  padding: 0;\n  border: 0;\n}\nbody.az-folded .az-nav-sub-title {\n  display: block;\n  padding: 6px var(--sp-3);\n  font-size: var(--fs-12);\n  font-weight: var(--fw-700);\n  color: var(--text-muted);\n  border-bottom: 1px solid var(--border);\n  margin-bottom: var(--sp-1);\n}\n.az-nav-sub-title {\n  display: none;\n}\n\n.az-side-scrim {\n  position: fixed;\n  inset: 0;\n  z-index: 40;\n  background: var(--scrim);\n}\n\n/* Main Column — fills ALL remaining viewport width with equal padding */\n.az-main {\n  display: flex;\n  flex-direction: column;\n  width: 100%;\n  min-width: 0;\n  min-height: 100vh;\n}\n\n/* Top Header — shares exact inline edges with content & footer */\n.az-top {\n  position: sticky;\n  top: 0;\n  z-index: 30;\n  height: var(--top-h);\n  width: 100%;\n  padding-inline: var(--gutter);\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: var(--sp-4);\n  background: var(--bg);\n  border-bottom: 1px solid var(--border);\n}\n\n.az-top-start {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-3);\n  min-width: 0;\n}\n\n.az-top-burger {\n  display: none;\n  width: 44px;\n  height: 44px;\n  flex: 0 0 44px;\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--surface-1);\n  color: var(--text);\n  align-items: center;\n  justify-content: center;\n}\n.az-top-burger svg {\n  width: 20px;\n  height: 20px;\n}\n\n.az-top-titles {\n  min-width: 0;\n}\n.az-top-title {\n  font-size: var(--fs-20);\n  font-weight: var(--fw-700);\n  line-height: 1.3;\n  color: var(--text);\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.az-top-crumb {\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.az-top-actions {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-2);\n  flex-shrink: 0;\n}\n\n.az-top-live {\n  display: inline-flex;\n  align-items: center;\n  gap: var(--sp-2);\n  height: 40px;\n  padding-inline: var(--sp-3);\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--surface-1);\n  color: var(--text);\n  font-size: var(--fs-12);\n  white-space: nowrap;\n  transition: background var(--dur) var(--ease), border-color var(--dur) var(--ease);\n}\n.az-top-live:hover {\n  background: var(--surface-2);\n  border-color: var(--border-strong);\n}\n.az-top-live-num {\n  display: inline-flex;\n  align-items: center;\n  gap: var(--sp-2);\n  font-family: var(--font-mono);\n  font-variant-numeric: tabular-nums;\n}\n.az-top-live-num b {\n  font-weight: var(--fw-500);\n  color: var(--text);\n}\n.az-top-live-num i {\n  font-style: normal;\n  color: var(--text-muted);\n}\n\n.az-cmd-pill {\n  display: inline-flex;\n  align-items: center;\n  gap: var(--sp-2);\n  height: 40px;\n  min-width: 196px;\n  padding-inline: var(--sp-3);\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--surface-1);\n  color: var(--text-muted);\n  font-size: var(--fs-12);\n  transition: background var(--dur) var(--ease), border-color var(--dur) var(--ease), color var(--dur) var(--ease);\n}\n.az-cmd-pill:hover {\n  background: var(--surface-2);\n  border-color: var(--border-strong);\n  color: var(--text);\n}\n.az-cmd-pill svg {\n  width: 16px;\n  height: 16px;\n  flex-shrink: 0;\n}\n.az-cmd-pill kbd {\n  margin-inline-start: auto;\n  font-size: var(--fs-12);\n  padding: 1px 6px;\n  border-radius: 6px;\n  background: var(--surface-2);\n  border: 1px solid var(--border);\n  color: var(--text-muted);\n}\n\n/* Main Content Area */\n.az-content {\n  flex: 1 0 auto;\n  width: 100%;\n  padding: var(--sp-6) var(--gutter);\n  display: flex;\n  flex-direction: column;\n  gap: var(--sp-6);\n  min-width: 0;\n}\n\n.view-page {\n  display: none;\n  flex-direction: column;\n  gap: var(--sp-5);\n  width: 100%;\n  min-width: 0;\n}\n.view-page.active {\n  display: flex;\n  animation: azFadeIn var(--dur) var(--ease);\n}\n\n@keyframes azFadeIn {\n  from { opacity: 0; transform: translateY(4px); }\n  to { opacity: 1; transform: none; }\n}\n\n/* Footer — shares exact inline edges */\n.az-foot {\n  width: 100%;\n  padding: var(--sp-4) var(--gutter);\n  border-top: 1px solid var(--border);\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: var(--sp-3);\n  color: var(--text-muted);\n  font-size: var(--fs-12);\n  flex-wrap: wrap;\n}\n.az-foot-meta {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-2);\n}\n.az-foot-dot {\n  width: 4px;\n  height: 4px;\n  border-radius: var(--r-pill);\n  background: var(--border-strong);\n}\n\n/* ==========================================================================\n   4. SHARED COMPONENTS\n   ========================================================================== */\n\n/* Cards */\n.az-card {\n  background: var(--surface-1);\n  border: 1px solid var(--border);\n  border-radius: var(--r-card);\n  padding: var(--sp-5);\n  width: 100%;\n  min-width: 0;\n}\n\n.az-card-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: var(--sp-3);\n  flex-wrap: wrap;\n  margin-bottom: var(--sp-4);\n}\n\n.az-card-title {\n  font-size: var(--fs-16);\n  font-weight: var(--fw-700);\n  color: var(--text);\n  line-height: 1.4;\n}\n\n.az-card-sub {\n  font-size: var(--fs-14);\n  color: var(--text-muted);\n  line-height: 1.6;\n  margin-top: calc(var(--sp-2) * -1);\n  margin-bottom: var(--sp-4);\n}\n\n.az-card-link {\n  font-size: var(--fs-12);\n  font-weight: var(--fw-500);\n  color: var(--accent-2);\n  white-space: nowrap;\n}\n\n.az-head-btns {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-2);\n  flex-wrap: wrap;\n}\n\n/* Buttons */\n.az-btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: var(--sp-2);\n  min-height: 40px;\n  padding: 0 var(--sp-4);\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--surface-2);\n  color: var(--text);\n  font-size: var(--fs-14);\n  font-weight: var(--fw-500);\n  white-space: nowrap;\n  text-decoration: none;\n  transition: background var(--dur) var(--ease), border-color var(--dur) var(--ease), color var(--dur) var(--ease), opacity var(--dur) var(--ease);\n}\n.az-btn:hover:not(:disabled) {\n  background: var(--surface-hover);\n  border-color: var(--border-strong);\n  text-decoration: none;\n}\n.az-btn:active:not(:disabled) {\n  opacity: 0.88;\n}\n.az-btn:disabled,\n.az-btn[aria-disabled=\"true\"] {\n  opacity: 0.48;\n  cursor: not-allowed;\n}\n.az-btn svg {\n  width: 16px;\n  height: 16px;\n  flex-shrink: 0;\n}\n\n.az-btn--primary {\n  background: var(--accent);\n  border-color: var(--accent);\n  color: var(--accent-ink);\n  font-weight: var(--fw-700);\n}\n.az-btn--primary:hover:not(:disabled) {\n  background: var(--accent-hover);\n  border-color: var(--accent-hover);\n  color: var(--accent-ink);\n}\n\n.az-btn--secondary,\n.az-btn--soft {\n  background: var(--surface-2);\n  border-color: var(--border);\n  color: var(--text);\n}\n.az-btn--secondary:hover:not(:disabled),\n.az-btn--soft:hover:not(:disabled) {\n  border-color: var(--border-strong);\n  background: var(--surface-hover);\n}\n\n.az-btn--ghost {\n  background: transparent;\n  border-color: var(--border);\n  color: var(--text-muted);\n}\n.az-btn--ghost:hover:not(:disabled) {\n  color: var(--text);\n  background: var(--surface-2);\n  border-color: var(--border-strong);\n}\n\n.az-btn--danger {\n  background: var(--danger-soft);\n  border-color: var(--danger-line);\n  color: var(--danger);\n}\n.az-btn--danger:hover:not(:disabled) {\n  background: color-mix(in srgb, var(--danger) 20%, transparent);\n  border-color: var(--danger);\n}\n\n.az-btn--sm {\n  min-height: 36px;\n  padding: 0 var(--sp-3);\n  font-size: var(--fs-14);\n}\n.az-btn--xs {\n  min-height: 32px;\n  padding: 0 10px;\n  font-size: var(--fs-12);\n}\n.az-btn--icon {\n  width: 36px;\n  min-width: 36px;\n  height: 36px;\n  min-height: 36px;\n  padding: 0;\n}\n\n.az-btn.is-loading {\n  position: relative;\n  color: transparent !important;\n  pointer-events: none;\n}\n.az-btn.is-loading::after {\n  content: \"\";\n  position: absolute;\n  width: 16px;\n  height: 16px;\n  border-radius: var(--r-pill);\n  border: 2px solid currentColor;\n  border-top-color: transparent;\n  color: var(--accent-ink);\n  animation: azSpin 0.7s linear infinite;\n}\n.az-btn--secondary.is-loading::after,\n.az-btn--ghost.is-loading::after,\n.az-btn--danger.is-loading::after {\n  color: var(--text);\n}\n\n.az-btn.is-copied {\n  border-color: var(--accent-line);\n  color: var(--accent);\n}\n\n@keyframes azSpin {\n  to { transform: rotate(360deg); }\n}\n\n/* Status Dots & Badges (never color alone: always label/icon) */\n.az-dot {\n  width: 8px;\n  height: 8px;\n  border-radius: var(--r-pill);\n  background: var(--text-muted);\n  flex-shrink: 0;\n}\n.az-dot.ok { background: var(--accent); }\n.az-dot.warn { background: var(--warn); }\n.az-dot.bad { background: var(--danger); }\n.az-dot.idle { background: var(--text-muted); }\n\n.az-badge,\n.azu-tag,\n.az-tag {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  min-height: 24px;\n  padding: 2px 10px;\n  border-radius: var(--r-pill);\n  border: 1px solid var(--border);\n  background: var(--surface-2);\n  color: var(--text-muted);\n  font-size: var(--fs-12);\n  font-weight: var(--fw-500);\n  line-height: 1.4;\n  white-space: nowrap;\n  letter-spacing: 0;\n}\n.az-badge svg,\n.azu-tag svg {\n  width: 12px;\n  height: 12px;\n  flex-shrink: 0;\n}\n.az-badge.ok,\n.azu-tag.ok,\n.az-tag--accent {\n  background: var(--accent-soft);\n  border-color: var(--accent-line);\n  color: var(--accent);\n}\n.az-badge.warn,\n.azu-tag.warn,\n.az-tag--amber {\n  background: var(--warn-soft);\n  border-color: var(--warn-line);\n  color: var(--warn);\n}\n.az-badge.bad,\n.azu-tag.bad {\n  background: var(--danger-soft);\n  border-color: var(--danger-line);\n  color: var(--danger);\n}\n.az-badge.violet,\n.az-tag--violet {\n  background: var(--accent-2-soft);\n  border-color: var(--accent-2-line);\n  color: var(--accent-2);\n}\n.az-badge.off,\n.azu-tag.off,\n.az-tag--muted {\n  background: var(--muted-soft);\n  border-color: var(--muted-line);\n  color: var(--text-muted);\n}\n\n.az-live-pill {\n  display: inline-flex;\n  align-items: center;\n  gap: var(--sp-2);\n  min-height: 30px;\n  padding: 4px var(--sp-3);\n  border-radius: var(--r-pill);\n  border: 1px solid var(--border);\n  background: var(--surface-2);\n  color: var(--text);\n  font-size: var(--fs-12);\n  font-weight: var(--fw-500);\n  white-space: nowrap;\n}\n\n/* Inputs, Selects, Textareas & Form Fields */\n.az-form-grid {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: var(--sp-4);\n}\n.az-col-2 {\n  grid-column: 1 / -1;\n}\n\n.az-field {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  min-width: 0;\n}\n.az-field label,\n.azu-field label {\n  font-size: var(--fs-14);\n  font-weight: var(--fw-500);\n  color: var(--text);\n  line-height: 1.4;\n}\n.az-field label .opt,\n.azu-field label .opt {\n  color: var(--text-muted);\n  font-weight: var(--fw-400);\n  font-size: var(--fs-12);\n  margin-inline-start: 4px;\n}\n.az-helper {\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n  line-height: 1.5;\n}\n.az-field-error {\n  font-size: var(--fs-12);\n  color: var(--danger);\n  line-height: 1.4;\n}\n\n.az-input,\n.az-field input[type=\"text\"],\n.az-field input[type=\"number\"],\n.az-field input[type=\"password\"],\n.az-field input[type=\"url\"],\n.az-field input[type=\"search\"],\n.az-field select,\n.az-field textarea,\n.azu-field input,\n.azu-field select {\n  width: 100%;\n  min-height: 40px;\n  padding: var(--sp-2) var(--sp-3);\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--surface-2);\n  color: var(--text);\n  font-size: var(--fs-14);\n  line-height: 1.5;\n  transition: border-color var(--dur) var(--ease), background var(--dur) var(--ease);\n}\n.az-field textarea {\n  min-height: 84px;\n  resize: vertical;\n}\n.az-input:hover:not(:disabled),\n.az-field input:hover:not(:disabled),\n.az-field select:hover:not(:disabled),\n.az-field textarea:hover:not(:disabled),\n.azu-field input:hover:not(:disabled),\n.azu-field select:hover:not(:disabled) {\n  border-color: var(--border-strong);\n}\n.az-input:focus-visible,\n.az-field input:focus-visible,\n.az-field select:focus-visible,\n.az-field textarea:focus-visible,\n.azu-field input:focus-visible,\n.azu-field select:focus-visible {\n  outline: none;\n  border-color: var(--accent);\n  box-shadow: 0 0 0 2px var(--accent-soft);\n}\n.az-input[aria-invalid=\"true\"],\n.azu-field input[aria-invalid=\"true\"],\n.az-field input[aria-invalid=\"true\"] {\n  border-color: var(--danger);\n}\n.az-input:disabled,\n.az-field input:disabled,\n.az-field select:disabled {\n  opacity: 0.5;\n  cursor: not-allowed;\n}\n\n/* Switch / Toggle Card */\n.az-toggle-grid {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: var(--sp-3);\n}\n.az-toggle-grid--compact {\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n}\n\n.az-switch-card {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: var(--sp-3);\n  padding: var(--sp-3) var(--sp-4);\n  border-radius: var(--r-card);\n  border: 1px solid var(--border);\n  background: var(--surface-2);\n  cursor: pointer;\n  transition: border-color var(--dur) var(--ease), background var(--dur) var(--ease);\n}\n.az-switch-card:hover {\n  border-color: var(--border-strong);\n}\n.az-switch-card span {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  min-width: 0;\n}\n.az-switch-card b {\n  font-size: var(--fs-14);\n  font-weight: var(--fw-500);\n  color: var(--text);\n}\n.az-switch-card small {\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n  line-height: 1.5;\n}\n.az-switch-card input {\n  position: absolute;\n  opacity: 0;\n  width: 1px;\n  height: 1px;\n}\n.az-switch-card i {\n  position: relative;\n  width: 42px;\n  height: 24px;\n  flex: 0 0 42px;\n  border-radius: var(--r-pill);\n  background: var(--bg);\n  border: 1px solid var(--border-strong);\n  transition: background var(--dur) var(--ease), border-color var(--dur) var(--ease);\n}\n.az-switch-card i::after {\n  content: \"\";\n  position: absolute;\n  top: 2px;\n  inset-inline-start: 2px;\n  width: 18px;\n  height: 18px;\n  border-radius: var(--r-pill);\n  background: var(--text-muted);\n  transition: transform var(--dur) var(--ease), background var(--dur) var(--ease);\n}\n.az-switch-card input:checked + i {\n  background: var(--accent);\n  border-color: var(--accent);\n}\n.az-switch-card input:checked + i::after {\n  transform: translateX(-18px);\n  background: var(--accent-ink);\n}\n.az-switch-card input:focus-visible + i {\n  box-shadow: var(--focus-ring);\n}\n.az-switch-card input:disabled + i {\n  opacity: 0.45;\n  cursor: not-allowed;\n}\n\n/* Checkbox */\n.az-check,\n.azu-select {\n  display: inline-flex;\n  align-items: center;\n  gap: var(--sp-2);\n  cursor: pointer;\n  font-size: var(--fs-14);\n  color: var(--text);\n}\n.az-check input[type=\"checkbox\"],\n.azu-select input[type=\"checkbox\"] {\n  appearance: none;\n  -webkit-appearance: none;\n  width: 18px;\n  height: 18px;\n  flex: 0 0 18px;\n  border-radius: 5px;\n  border: 1px solid var(--border-strong);\n  background: var(--surface-2);\n  display: grid;\n  place-items: center;\n  cursor: pointer;\n  transition: background var(--dur) var(--ease), border-color var(--dur) var(--ease);\n}\n.az-check input[type=\"checkbox\"]:checked,\n.azu-select input[type=\"checkbox\"]:checked {\n  background: var(--accent);\n  border-color: var(--accent);\n}\n.az-check input[type=\"checkbox\"]:checked::after,\n.azu-select input[type=\"checkbox\"]:checked::after {\n  content: \"\";\n  width: 9px;\n  height: 5px;\n  border-left: 2px solid var(--accent-ink);\n  border-bottom: 2px solid var(--accent-ink);\n  transform: rotate(-45deg) translateY(-1px);\n}\n.azu-select input[type=\"checkbox\"]:disabled {\n  opacity: 0.35;\n  cursor: not-allowed;\n}\n.az-inline-checks {\n  display: flex;\n  flex-wrap: wrap;\n  gap: var(--sp-4);\n}\n\n/* Tabs & Segmented Controls */\n.az-subtabs {\n  display: inline-flex;\n  flex-wrap: wrap;\n  gap: var(--sp-1);\n  padding: var(--sp-1);\n  border-radius: var(--r-control);\n  background: var(--bg);\n  border: 1px solid var(--border);\n  margin-bottom: var(--sp-4);\n}\n.az-subtab {\n  min-height: 36px;\n  padding: 0 var(--sp-3);\n  border-radius: calc(var(--r-control) - 2px);\n  font-size: var(--fs-14);\n  font-weight: var(--fw-500);\n  color: var(--text-muted);\n  transition: background var(--dur) var(--ease), color var(--dur) var(--ease);\n}\n.az-subtab:hover {\n  color: var(--text);\n}\n.az-subtab.on {\n  background: var(--surface-2);\n  color: var(--text);\n  border: 1px solid var(--border);\n}\n\n.az-seg {\n  display: inline-flex;\n  gap: 2px;\n  padding: 3px;\n  border-radius: var(--r-control);\n  background: var(--bg);\n  border: 1px solid var(--border);\n}\n.az-seg button {\n  min-height: 32px;\n  padding: 0 var(--sp-3);\n  border-radius: calc(var(--r-control) - 3px);\n  font-size: var(--fs-12);\n  font-weight: var(--fw-500);\n  color: var(--text-muted);\n  transition: background var(--dur) var(--ease), color var(--dur) var(--ease);\n}\n.az-seg button.on {\n  background: var(--surface-2);\n  color: var(--text);\n}\n\n/* Progress Bar */\n.az-progress {\n  width: 100%;\n  height: 6px;\n  border-radius: var(--r-pill);\n  background: var(--bg);\n  border: 1px solid var(--border);\n  overflow: hidden;\n}\n.az-progress > i {\n  display: block;\n  height: 100%;\n  border-radius: var(--r-pill);\n  background: var(--accent);\n  transition: width var(--dur-slow) var(--ease);\n}\n.az-progress.warn > i { background: var(--warn); }\n.az-progress.bad > i,\n.az-progress.over > i { background: var(--danger); }\n\n.az-mini-bar {\n  width: 100%;\n  height: 6px;\n  border-radius: var(--r-pill);\n  background: var(--surface-2);\n  overflow: hidden;\n}\n.az-mini-bar > i {\n  display: block;\n  height: 100%;\n  border-radius: var(--r-pill);\n  background: var(--accent);\n  transition: width var(--dur-slow) var(--ease);\n}\n.az-mini-bar.warn > i { background: var(--warn); }\n.az-mini-bar.bad > i { background: var(--danger); }\n\n/* Callout / Notice */\n.az-callout {\n  display: flex;\n  align-items: flex-start;\n  gap: var(--sp-3);\n  padding: var(--sp-3) var(--sp-4);\n  border-radius: var(--r-card);\n  border: 1px solid var(--border);\n  background: var(--surface-2);\n  color: var(--text);\n  font-size: var(--fs-14);\n  line-height: 1.65;\n}\n.az-callout svg {\n  width: 18px;\n  height: 18px;\n  flex-shrink: 0;\n  margin-top: 3px;\n  color: var(--text-muted);\n}\n.az-callout--warn {\n  background: var(--warn-soft);\n  border-color: var(--warn-line);\n}\n.az-callout--warn svg { color: var(--warn); }\n.az-callout--danger {\n  background: var(--danger-soft);\n  border-color: var(--danger-line);\n}\n.az-callout--danger svg { color: var(--danger); }\n\n/* Dropdown Menu */\n.az-menu-wrap {\n  position: relative;\n  display: inline-flex;\n}\n.az-menu {\n  position: absolute;\n  top: calc(100% + 6px);\n  inset-inline-end: 0;\n  min-width: 196px;\n  background: var(--surface-2);\n  border: 1px solid var(--border);\n  border-radius: var(--r-control);\n  padding: var(--sp-1);\n  box-shadow: var(--shadow-pop);\n  z-index: 60;\n  display: none;\n  flex-direction: column;\n  gap: 2px;\n}\n.az-menu.open {\n  display: flex;\n}\n.az-menu-item {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-2);\n  width: 100%;\n  min-height: 36px;\n  padding: 6px var(--sp-3);\n  border-radius: calc(var(--r-control) - 3px);\n  color: var(--text);\n  font-size: var(--fs-14);\n  font-weight: var(--fw-400);\n  text-align: right;\n  text-decoration: none;\n  transition: background var(--dur) var(--ease);\n}\n.az-menu-item:hover:not(:disabled) {\n  background: var(--surface-hover);\n  text-decoration: none;\n}\n.az-menu-item:disabled {\n  opacity: 0.4;\n  cursor: not-allowed;\n}\n.az-menu-item.danger {\n  color: var(--danger);\n}\n.az-menu-item.danger:hover:not(:disabled) {\n  background: var(--danger-soft);\n}\n.az-menu-item svg {\n  width: 15px;\n  height: 15px;\n  flex-shrink: 0;\n  color: var(--text-muted);\n}\n.az-menu-item.danger svg {\n  color: var(--danger);\n}\n.az-menu-sep {\n  height: 1px;\n  background: var(--border);\n  margin: var(--sp-1) var(--sp-2);\n}\n.az-menu-lbl {\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n  padding: 4px var(--sp-3);\n}\n\n/* Tooltip */\n.az-tip {\n  position: relative;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 20px;\n  height: 20px;\n  border-radius: var(--r-pill);\n  border: 1px solid var(--border);\n  background: var(--surface-2);\n  color: var(--text-muted);\n  font-size: var(--fs-12);\n  cursor: help;\n}\n.az-tip-bubble {\n  position: absolute;\n  bottom: calc(100% + 8px);\n  inset-inline-start: 50%;\n  transform: translateX(50%);\n  width: max-content;\n  max-width: 260px;\n  padding: var(--sp-2) var(--sp-3);\n  border-radius: var(--r-control);\n  border: 1px solid var(--border-strong);\n  background: var(--surface-2);\n  color: var(--text);\n  font-size: var(--fs-12);\n  font-weight: var(--fw-400);\n  line-height: 1.5;\n  box-shadow: var(--shadow-pop);\n  opacity: 0;\n  pointer-events: none;\n  transition: opacity var(--dur) var(--ease);\n  z-index: 90;\n  text-align: right;\n  white-space: normal;\n}\n.az-tip:hover .az-tip-bubble,\n.az-tip:focus-visible .az-tip-bubble {\n  opacity: 1;\n}\n\n/* Skeleton */\n.az-skel {\n  display: inline-block;\n  width: 100%;\n  height: 14px;\n  border-radius: 6px;\n  background: linear-gradient(90deg, var(--surface-2) 25%, var(--border) 50%, var(--surface-2) 75%);\n  background-size: 200% 100%;\n  animation: azSkel 1.2s ease-in-out infinite;\n}\n@keyframes azSkel {\n  to { background-position: -200% 0; }\n}\n\n/* Empty & Error States */\n.az-empty,\n.az-error-state,\n.azu-empty,\n.az-node-empty,\n.no-nodes-msg {\n  padding: var(--sp-10) var(--sp-6);\n  text-align: center;\n  border: 1px dashed var(--border);\n  border-radius: var(--r-card);\n  background: var(--surface-1);\n  color: var(--text-muted);\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: var(--sp-3);\n}\n.az-empty svg,\n.az-error-state svg {\n  width: 32px;\n  height: 32px;\n  color: var(--text-muted);\n}\n.az-error-state {\n  border-color: var(--danger-line);\n  background: var(--danger-soft);\n  color: var(--text);\n}\n.az-error-state svg {\n  color: var(--danger);\n}\n\n/* Modals (sticky header & footer, single scrollable body) */\n.cinema-modal-backdrop,\n.az-modal-backdrop {\n  position: fixed;\n  inset: 0;\n  z-index: 120;\n  display: none;\n  align-items: center;\n  justify-content: center;\n  padding: var(--sp-4);\n  background: var(--scrim);\n}\n.cinema-modal-backdrop.active,\n.az-modal-backdrop.open {\n  display: flex;\n}\n\n.cinema-modal-box,\n.az-modal {\n  width: 100%;\n  max-width: 520px;\n  max-height: calc(100vh - 48px);\n  background: var(--surface-1);\n  border: 1px solid var(--border);\n  border-radius: var(--r-card);\n  display: flex;\n  flex-direction: column;\n  overflow: hidden;\n  box-shadow: var(--shadow-pop);\n}\n.az-modal--lg,\n.az-modal-wide {\n  max-width: 680px;\n}\n.az-modal--sm {\n  max-width: 440px;\n}\n\n.modal-top,\n.az-modal-head {\n  flex: 0 0 auto;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: var(--sp-3);\n  padding: var(--sp-4) var(--sp-5);\n  border-bottom: 1px solid var(--border);\n  background: var(--surface-1);\n}\n.modal-top h3,\n.az-modal-head h3 {\n  font-size: var(--fs-16);\n  font-weight: var(--fw-700);\n  color: var(--text);\n}\n\n.az-modal-body {\n  flex: 1 1 auto;\n  overflow-y: auto;\n  padding: var(--sp-5);\n  display: flex;\n  flex-direction: column;\n  gap: var(--sp-5);\n  overscroll-behavior: contain;\n}\n\n.az-modal-foot {\n  flex: 0 0 auto;\n  display: flex;\n  align-items: center;\n  justify-content: flex-end;\n  gap: var(--sp-2);\n  padding: var(--sp-4) var(--sp-5);\n  border-top: 1px solid var(--border);\n  background: var(--surface-1);\n}\n\n.btn-close-modal {\n  width: 36px;\n  height: 36px;\n  border-radius: var(--r-control);\n  border: 1px solid transparent;\n  color: var(--text-muted);\n  display: grid;\n  place-items: center;\n  font-size: var(--fs-20);\n  line-height: 1;\n}\n.btn-close-modal:hover {\n  background: var(--surface-2);\n  border-color: var(--border);\n  color: var(--text);\n}\n\n.modal-center {\n  padding: var(--sp-6);\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: var(--sp-4);\n  overflow-y: auto;\n}\n#qrcodeWrapper {\n  padding: var(--sp-3);\n  border-radius: var(--r-card);\n  background: var(--qr-bg);\n}\n#qrcodeWrapper svg {\n  display: block;\n  width: 220px;\n  height: 220px;\n}\n.qr-notice {\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n  text-align: center;\n}\n\n.az-modal-group {\n  display: flex;\n  flex-direction: column;\n  gap: var(--sp-3);\n}\n.az-modal-group + .az-modal-group {\n  padding-top: var(--sp-3);\n}\n.az-modal-group-title {\n  font-size: var(--fs-12);\n  font-weight: var(--fw-700);\n  color: var(--text-muted);\n  padding-bottom: var(--sp-2);\n  border-bottom: 1px solid var(--border);\n}\n\n/* Drawer (side sheet from inline-end = left in RTL) */\n.az-drawer-backdrop {\n  position: fixed;\n  inset: 0;\n  z-index: 110;\n  display: none;\n  background: var(--scrim);\n  justify-content: flex-end;\n}\n.az-drawer-backdrop.open {\n  display: flex;\n}\n.az-drawer {\n  width: 100%;\n  max-width: 440px;\n  height: 100vh;\n  background: var(--surface-1);\n  border-inline-start: 1px solid var(--border);\n  display: flex;\n  flex-direction: column;\n  box-shadow: var(--shadow-pop);\n}\n.az-drawer-head {\n  flex: 0 0 auto;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: var(--sp-3);\n  padding: var(--sp-4) var(--sp-5);\n  border-bottom: 1px solid var(--border);\n}\n.az-drawer-head h3 {\n  font-size: var(--fs-16);\n  font-weight: var(--fw-700);\n}\n.az-drawer-body {\n  flex: 1 1 auto;\n  overflow-y: auto;\n  padding: var(--sp-5);\n  display: flex;\n  flex-direction: column;\n  gap: var(--sp-4);\n}\n.az-drawer-foot {\n  flex: 0 0 auto;\n  padding: var(--sp-4) var(--sp-5);\n  border-top: 1px solid var(--border);\n  display: flex;\n  gap: var(--sp-2);\n  flex-wrap: wrap;\n}\n\n/* Toast */\n.cinema-toast {\n  position: fixed;\n  bottom: var(--sp-6);\n  inset-inline-start: var(--sp-6);\n  z-index: 200;\n  display: flex;\n  flex-direction: column;\n  gap: var(--sp-2);\n  max-width: min(380px, calc(100vw - 32px));\n  pointer-events: none;\n}\n.az-toast {\n  pointer-events: auto;\n  display: flex;\n  align-items: flex-start;\n  gap: var(--sp-3);\n  padding: var(--sp-3) var(--sp-4);\n  border-radius: var(--r-card);\n  border: 1px solid var(--border);\n  background: var(--surface-2);\n  color: var(--text);\n  box-shadow: var(--shadow-pop);\n  font-size: var(--fs-14);\n  cursor: pointer;\n}\n.az-toast--ok { border-color: var(--accent-line); }\n.az-toast--ok .az-toast-ico { color: var(--accent); }\n.az-toast--bad { border-color: var(--danger-line); }\n.az-toast--bad .az-toast-ico { color: var(--danger); }\n.az-toast--warn { border-color: var(--warn-line); }\n.az-toast--warn .az-toast-ico { color: var(--warn); }\n.az-toast-ico svg { width: 18px; height: 18px; }\n.az-toast-text { display: flex; flex-direction: column; gap: 2px; }\n.az-toast-text small { font-size: var(--fs-14); color: var(--text); }\n.az-toast.is-out { opacity: 0; transition: opacity var(--dur) var(--ease); }\n\n/* Command Palette */\n.az-cmd-backdrop {\n  position: fixed;\n  inset: 0;\n  z-index: 130;\n  display: none;\n  align-items: flex-start;\n  justify-content: center;\n  padding: 12vh var(--sp-4) var(--sp-4);\n  background: var(--scrim);\n}\n.az-cmd-backdrop.open { display: flex; }\n.az-cmd {\n  width: 100%;\n  max-width: 560px;\n  background: var(--surface-1);\n  border: 1px solid var(--border);\n  border-radius: var(--r-card);\n  overflow: hidden;\n  box-shadow: var(--shadow-pop);\n}\n.az-cmd-search {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-3);\n  padding: var(--sp-3) var(--sp-4);\n  border-bottom: 1px solid var(--border);\n}\n.az-cmd-search svg { width: 18px; height: 18px; color: var(--text-muted); flex-shrink: 0; }\n.az-cmd-input {\n  flex: 1;\n  background: none;\n  border: none;\n  color: var(--text);\n  font-size: var(--fs-14);\n  outline: none;\n}\n.az-cmd-esc, .az-cmd-kbd {\n  font-size: var(--fs-12);\n  padding: 1px 6px;\n  border-radius: 6px;\n  background: var(--surface-2);\n  border: 1px solid var(--border);\n  color: var(--text-muted);\n}\n.az-cmd-list {\n  max-height: 340px;\n  overflow-y: auto;\n  padding: var(--sp-2);\n}\n.az-cmd-group {\n  font-size: var(--fs-12);\n  font-weight: var(--fw-500);\n  color: var(--text-muted);\n  padding: var(--sp-2) var(--sp-3) var(--sp-1);\n}\n.az-cmd-item {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-3);\n  padding: var(--sp-2) var(--sp-3);\n  border-radius: var(--r-control);\n  cursor: pointer;\n}\n.az-cmd-item.sel, .az-cmd-item:hover {\n  background: var(--surface-2);\n}\n.az-cmd-item-ico {\n  width: 28px;\n  height: 28px;\n  border-radius: 8px;\n  background: var(--surface-2);\n  border: 1px solid var(--border);\n  display: grid;\n  place-items: center;\n  color: var(--text-muted);\n  flex-shrink: 0;\n}\n.az-cmd-item-ico svg { width: 15px; height: 15px; }\n.az-cmd-item-text { display: flex; flex-direction: column; min-width: 0; }\n.az-cmd-item-text b { font-size: var(--fs-14); font-weight: var(--fw-500); color: var(--text); }\n.az-cmd-item-text small { font-size: var(--fs-12); color: var(--text-muted); }\n.az-cmd-empty { padding: var(--sp-6); text-align: center; color: var(--text-muted); font-size: var(--fs-14); }\n.az-cmd-foot {\n  display: flex;\n  gap: var(--sp-4);\n  padding: var(--sp-2) var(--sp-4);\n  border-top: 1px solid var(--border);\n  color: var(--text-muted);\n  font-size: var(--fs-12);\n}\n\n/* Sticky Save Bar (settings) */\n.az-dirty-bar {\n  position: sticky;\n  bottom: var(--sp-4);\n  z-index: 35;\n  display: none;\n  align-items: center;\n  justify-content: space-between;\n  gap: var(--sp-3);\n  flex-wrap: wrap;\n  padding: var(--sp-3) var(--sp-4);\n  border-radius: var(--r-card);\n  border: 1px solid var(--warn-line);\n  background: var(--surface-2);\n  box-shadow: var(--shadow-pop);\n}\n.az-dirty-bar.open {\n  display: flex;\n}\n.az-dirty-msg {\n  display: inline-flex;\n  align-items: center;\n  gap: var(--sp-2);\n  font-size: var(--fs-14);\n  font-weight: var(--fw-500);\n  color: var(--text);\n}\n.az-dirty-msg i {\n  width: 8px;\n  height: 8px;\n  border-radius: var(--r-pill);\n  background: var(--warn);\n}\n.az-dirty-actions {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-2);\n}\n\n/* ==========================================================================\n   5. HOME VIEW\n   ========================================================================== */\n.az-home-header {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: var(--sp-4);\n  flex-wrap: wrap;\n  padding: var(--sp-5);\n  border-radius: var(--r-card);\n  background: var(--surface-1);\n  border: 1px solid var(--border);\n}\n.az-home-intro {\n  display: flex;\n  flex-direction: column;\n  gap: var(--sp-2);\n  min-width: 0;\n}\n.az-hero-title {\n  font-size: var(--fs-28);\n  font-weight: var(--fw-700);\n  line-height: 1.3;\n  color: var(--text);\n}\n.az-hero-sub {\n  font-size: var(--fs-14);\n  color: var(--text-muted);\n  max-width: 60ch;\n}\n.az-hero-actions {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-2);\n  flex-wrap: wrap;\n}\n.az-home-meta-row {\n  display: flex;\n  flex-wrap: wrap;\n  gap: var(--sp-2);\n  margin-top: var(--sp-1);\n}\n.az-chip {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  padding: 4px var(--sp-3);\n  border-radius: var(--r-pill);\n  border: 1px solid var(--border);\n  background: var(--bg);\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n}\n.az-chip b {\n  color: var(--text);\n  font-weight: var(--fw-500);\n  font-variant-numeric: tabular-nums;\n}\n\n.az-stat-grid {\n  display: grid;\n  grid-template-columns: repeat(4, minmax(0, 1fr));\n  gap: var(--sp-4);\n}\n.az-stat {\n  display: flex;\n  flex-direction: column;\n  gap: var(--sp-2);\n  padding: var(--sp-5);\n  border-radius: var(--r-card);\n  border: 1px solid var(--border);\n  background: var(--surface-1);\n  color: var(--text);\n  text-decoration: none;\n  transition: border-color var(--dur) var(--ease), background var(--dur) var(--ease);\n}\n.az-stat:hover {\n  border-color: var(--border-strong);\n  background: var(--surface-2);\n  text-decoration: none;\n}\n.az-stat-top {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: var(--sp-2);\n}\n.az-stat-k {\n  font-size: var(--fs-12);\n  font-weight: var(--fw-500);\n  color: var(--text-muted);\n}\n.az-stat-ico {\n  width: 32px;\n  height: 32px;\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--bg);\n  display: grid;\n  place-items: center;\n  color: var(--text-muted);\n}\n.az-stat-ico svg { width: 16px; height: 16px; }\n.az-stat[data-tone=\"accent\"] .az-stat-ico { color: var(--accent); border-color: var(--accent-line); background: var(--accent-soft); }\n.az-stat[data-tone=\"violet\"] .az-stat-ico { color: var(--accent-2); border-color: var(--accent-2-line); background: var(--accent-2-soft); }\n.az-stat[data-tone=\"warn\"] .az-stat-ico { color: var(--warn); border-color: var(--warn-line); background: var(--warn-soft); }\n.az-stat[data-tone=\"danger\"] .az-stat-ico { color: var(--danger); border-color: var(--danger-line); background: var(--danger-soft); }\n.az-stat-v {\n  font-size: var(--fs-28);\n  font-weight: var(--fw-700);\n  line-height: 1.25;\n  color: var(--text);\n  font-variant-numeric: tabular-nums;\n}\n.az-stat-foot {\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n}\n\n.az-bento-row {\n  display: grid;\n  grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);\n  gap: var(--sp-4);\n}\n\n.az-mini-chart-wrap {\n  position: relative;\n  height: 168px;\n  border-radius: var(--r-control);\n  background: var(--bg);\n  border: 1px solid var(--border);\n  overflow: hidden;\n}\n.az-mini-chart-wrap svg {\n  width: 100%;\n  height: 100%;\n}\n.az-mini-chart-empty {\n  position: absolute;\n  inset: 0;\n  display: grid;\n  place-items: center;\n  color: var(--text-muted);\n  font-size: var(--fs-14);\n}\n\n.az-proto-pills {\n  display: flex;\n  flex-direction: column;\n  gap: var(--sp-2);\n}\n.az-proto-snap {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: var(--sp-2) var(--sp-3);\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--bg);\n  font-size: var(--fs-14);\n}\n.az-proto-snap span {\n  font-family: var(--font-en);\n  color: var(--text);\n}\n.az-proto-snap b {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  font-size: var(--fs-12);\n  font-weight: var(--fw-500);\n  color: var(--text-muted);\n}\n.az-proto-snap.on b { color: var(--accent); }\n\n/* Needs Attention block on Home */\n.az-attn-list {\n  display: flex;\n  flex-direction: column;\n  gap: var(--sp-2);\n}\n.az-attn-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: var(--sp-3);\n  padding: var(--sp-3) var(--sp-4);\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--bg);\n  flex-wrap: wrap;\n}\n.az-attn-main {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-3);\n  min-width: 0;\n}\n.az-attn-name {\n  font-weight: var(--fw-500);\n  color: var(--text);\n}\n.az-attn-meta {\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n}\n\n.az-quick-grid {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  gap: var(--sp-3);\n}\n.az-quick-item {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-3);\n  padding: var(--sp-4);\n  border-radius: var(--r-card);\n  border: 1px solid var(--border);\n  background: var(--bg);\n  color: var(--text);\n  text-decoration: none;\n  transition: border-color var(--dur) var(--ease), background var(--dur) var(--ease);\n}\n.az-quick-item:hover {\n  border-color: var(--border-strong);\n  background: var(--surface-2);\n  text-decoration: none;\n}\n.az-quick-ico {\n  width: 36px;\n  height: 36px;\n  flex: 0 0 36px;\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--surface-1);\n  display: grid;\n  place-items: center;\n  color: var(--accent);\n}\n.az-quick-ico svg { width: 18px; height: 18px; }\n.az-quick-text { display: flex; flex-direction: column; min-width: 0; flex: 1; }\n.az-quick-text b { font-size: var(--fs-14); font-weight: var(--fw-500); color: var(--text); }\n.az-quick-text small { font-size: var(--fs-12); color: var(--text-muted); }\n.az-quick-arrow { color: var(--text-muted); font-size: var(--fs-16); }\n\n/* ==========================================================================\n   6. USERS PAGE (compact KPIs + tidy toolbar + full-width 72px rows)\n   ========================================================================== */\n.azu-stats {\n  display: grid;\n  grid-template-columns: repeat(4, minmax(0, 1fr));\n  gap: var(--sp-4);\n}\n.azu-stat {\n  padding: var(--sp-4) var(--sp-5);\n  border-radius: var(--r-card);\n  border: 1px solid var(--border);\n  background: var(--surface-1);\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n}\n.azu-stat .k {\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n}\n.azu-stat .v {\n  font-size: var(--fs-20);\n  font-weight: var(--fw-700);\n  color: var(--text);\n  font-variant-numeric: tabular-nums;\n}\n\n.azu-toolbar {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-3);\n  flex-wrap: wrap;\n}\n.azu-search {\n  position: relative;\n  flex: 1 1 240px;\n  min-width: 200px;\n}\n.azu-search svg {\n  position: absolute;\n  inset-inline-start: 12px;\n  top: 50%;\n  transform: translateY(-50%);\n  width: 16px;\n  height: 16px;\n  color: var(--text-muted);\n  pointer-events: none;\n}\n.azu-search input {\n  width: 100%;\n  min-height: 40px;\n  padding-inline-start: 38px;\n  padding-inline-end: var(--sp-3);\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--surface-2);\n  color: var(--text);\n  font-size: var(--fs-14);\n}\n.azu-search input:focus-visible {\n  outline: none;\n  border-color: var(--accent);\n  box-shadow: 0 0 0 2px var(--accent-soft);\n}\n.azu-toolbar select {\n  min-height: 40px;\n  padding: 0 var(--sp-3);\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--surface-2);\n  color: var(--text);\n  font-size: var(--fs-14);\n}\n.azu-toolbar-actions {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-2);\n  margin-inline-start: auto;\n}\n\n.azu-bulk {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: var(--sp-3);\n  flex-wrap: wrap;\n  padding: var(--sp-3) var(--sp-4);\n  border-radius: var(--r-card);\n  border: 1px solid var(--accent-line);\n  background: var(--accent-soft);\n}\n.azu-bulk-count {\n  font-size: var(--fs-14);\n  color: var(--text);\n  font-weight: var(--fw-500);\n}\n.azu-bulk-count b {\n  color: var(--accent);\n  font-weight: var(--fw-700);\n}\n.azu-bulk-actions {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-2);\n  flex-wrap: wrap;\n}\n\n/* Full-width Users Table */\n.azu-table-wrap {\n  width: 100%;\n  border: 1px solid var(--border);\n  border-radius: var(--r-card);\n  background: var(--surface-1);\n  overflow-x: auto;\n}\n\n.azu-table {\n  width: 100%;\n  border-collapse: collapse;\n  text-align: right;\n}\n\n.azu-table thead th {\n  position: sticky;\n  top: 0;\n  z-index: 5;\n  padding: var(--sp-3) var(--sp-4);\n  background: var(--surface-2);\n  border-bottom: 1px solid var(--border);\n  font-size: var(--fs-12);\n  font-weight: var(--fw-500);\n  color: var(--text-muted);\n  white-space: nowrap;\n  user-select: none;\n}\n\n.azu-sort-btn {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  font-size: var(--fs-12);\n  font-weight: var(--fw-500);\n  color: var(--text-muted);\n}\n.azu-sort-btn:hover,\n.azu-sort-btn.is-active {\n  color: var(--text);\n}\n.azu-sort-btn svg {\n  width: 14px;\n  height: 14px;\n}\n\n.azu-row {\n  height: 72px;\n  border-bottom: 1px solid var(--border);\n  background: var(--surface-1);\n  transition: background var(--dur) var(--ease);\n}\n.azu-row:last-child {\n  border-bottom: 0;\n}\n.azu-row:hover {\n  background: var(--surface-hover);\n}\n.azu-row.is-selected {\n  background: var(--accent-2-soft);\n}\n.azu-row.is-blocked {\n  background: color-mix(in srgb, var(--danger) 4%, var(--surface-1));\n}\n.azu-row td {\n  padding: var(--sp-3) var(--sp-4);\n  vertical-align: middle;\n  font-size: var(--fs-14);\n}\n\n.azu-cell-check {\n  width: 48px;\n  text-align: center;\n}\n\n.azu-identity {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-3);\n  min-width: 210px;\n  cursor: pointer;\n}\n.azu-avatar {\n  width: 38px;\n  height: 38px;\n  flex: 0 0 38px;\n  border-radius: var(--r-pill);\n  display: grid;\n  place-items: center;\n  background: var(--surface-2);\n  border: 1px solid var(--border);\n  color: var(--text);\n  font-size: var(--fs-14);\n  font-weight: var(--fw-700);\n}\n.azu-id-body {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  min-width: 0;\n}\n.azu-id-top {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-2);\n  flex-wrap: wrap;\n}\n.azu-name-txt {\n  font-size: var(--fs-14);\n  font-weight: var(--fw-700);\n  color: var(--text);\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  max-width: 200px;\n}\n.azu-owner-lbl {\n  font-size: var(--fs-12);\n  color: var(--accent-2);\n  font-weight: var(--fw-400);\n}\n.azu-note-line {\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  max-width: 260px;\n}\n\n.azu-usage-cell {\n  min-width: 190px;\n}\n.azu-usage-wrap {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n}\n.azu-usage-top {\n  display: flex;\n  align-items: baseline;\n  justify-content: space-between;\n  gap: var(--sp-2);\n  font-size: var(--fs-12);\n  color: var(--text);\n  font-variant-numeric: tabular-nums;\n  white-space: nowrap;\n}\n.azu-usage-sub {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-2);\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n  font-variant-numeric: tabular-nums;\n  white-space: nowrap;\n}\n.azu-unlim-pill {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n}\n\n.azu-cell-rem,\n.azu-cell-exp,\n.azu-cell-seen {\n  white-space: nowrap;\n  font-variant-numeric: tabular-nums;\n}\n.azu-cell-sub {\n  display: block;\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n  margin-top: 2px;\n}\n\n.azu-row-acts {\n  display: inline-flex;\n  align-items: center;\n  justify-content: flex-end;\n  gap: 6px;\n}\n\n.azu-mobile-lbl {\n  display: none;\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n}\n\n/* Jalali Date Picker inside Modal */\n.azj-picker {\n  display: grid;\n  grid-template-columns: 1fr 1.3fr 1fr auto;\n  gap: var(--sp-2);\n}\n.azj-quick {\n  display: flex;\n  flex-wrap: wrap;\n  gap: var(--sp-2);\n  margin-top: var(--sp-2);\n}\n.azj-preview {\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n  margin-top: 4px;\n}\n\n/* Details Drawer Key-Value Grid */\n.az-kv-grid {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: var(--sp-3);\n}\n.az-kv {\n  padding: var(--sp-3);\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--bg);\n}\n.az-kv span {\n  display: block;\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n}\n.az-kv b {\n  display: block;\n  margin-top: 2px;\n  font-size: var(--fs-14);\n  font-weight: var(--fw-500);\n  color: var(--text);\n  overflow-wrap: anywhere;\n  font-variant-numeric: tabular-nums;\n}\n\n/* ==========================================================================\n   7. SUBS, NODES, USAGE, PROTOCOLS, SETTINGS, HEALTH\n   ========================================================================== */\n.az-metrics {\n  display: grid;\n  grid-template-columns: repeat(4, minmax(0, 1fr));\n  gap: var(--sp-3);\n  margin-bottom: var(--sp-4);\n}\n.az-metric {\n  padding: var(--sp-3) var(--sp-4);\n  border-radius: var(--r-card);\n  border: 1px solid var(--border);\n  background: var(--bg);\n}\n.az-metric span {\n  display: block;\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n}\n.az-metric b {\n  display: block;\n  margin-top: 2px;\n  font-size: var(--fs-14);\n  font-weight: var(--fw-700);\n  color: var(--text);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  font-variant-numeric: tabular-nums;\n}\n\n.az-field-row {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-3);\n  flex-wrap: wrap;\n  margin-bottom: var(--sp-4);\n}\n.az-field-label {\n  font-size: var(--fs-14);\n  color: var(--text-muted);\n  font-weight: var(--fw-500);\n}\n.proto-toggle-group {\n  display: inline-flex;\n  gap: 2px;\n  padding: 3px;\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--bg);\n}\n.proto-btn {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  min-height: 32px;\n  padding: 0 var(--sp-3);\n  border-radius: calc(var(--r-control) - 3px);\n  color: var(--text-muted);\n  font-size: var(--fs-12);\n  font-weight: var(--fw-500);\n}\n.proto-btn.active {\n  background: var(--surface-2);\n  color: var(--accent);\n}\n.proto-dot {\n  width: 6px;\n  height: 6px;\n  border-radius: var(--r-pill);\n  background: currentColor;\n}\n\n.az-sub-list {\n  display: flex;\n  flex-direction: column;\n  gap: var(--sp-3);\n  margin-top: var(--sp-4);\n}\n.az-sub-card {\n  padding: var(--sp-4);\n  border-radius: var(--r-card);\n  border: 1px solid var(--border);\n  background: var(--bg);\n  display: flex;\n  flex-direction: column;\n  gap: var(--sp-3);\n}\n.az-sub-head {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-2);\n  flex-wrap: wrap;\n}\n.az-sub-head strong {\n  font-size: var(--fs-14);\n  color: var(--text);\n}\n.az-sub-actions {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-2);\n  flex-wrap: wrap;\n}\n.az-sub-actions input {\n  flex: 1 1 260px;\n  min-height: 40px;\n  padding: 0 var(--sp-3);\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--surface-2);\n  color: var(--text-muted);\n  font-family: var(--font-mono);\n  font-size: var(--fs-12);\n}\n\n/* Nodes */\n.nodes-toolbar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: var(--sp-3);\n  flex-wrap: wrap;\n  margin-bottom: var(--sp-4);\n}\n.nodes-toolbar-stats {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-3);\n  font-size: var(--fs-14);\n  color: var(--text-muted);\n}\n.nodes-toolbar-stats b {\n  color: var(--text);\n}\n.nt-sep {\n  width: 1px;\n  height: 16px;\n  background: var(--border);\n}\n.nodes-toolbar-actions {\n  display: flex;\n  gap: var(--sp-2);\n  flex-wrap: wrap;\n}\n\n.az-node-filter {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-3);\n  flex-wrap: wrap;\n  margin-bottom: var(--sp-4);\n}\n.az-node-search {\n  position: relative;\n  flex: 1 1 220px;\n  min-width: 180px;\n}\n.az-node-search svg {\n  position: absolute;\n  inset-inline-start: 12px;\n  top: 50%;\n  transform: translateY(-50%);\n  width: 16px;\n  height: 16px;\n  color: var(--text-muted);\n}\n.az-node-search input {\n  width: 100%;\n  min-height: 40px;\n  padding-inline-start: 38px;\n  padding-inline-end: var(--sp-3);\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--surface-2);\n  color: var(--text);\n  font-size: var(--fs-14);\n}\n.az-node-chips {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  flex-wrap: wrap;\n}\n.az-chipbtn {\n  min-height: 34px;\n  padding: 0 var(--sp-3);\n  border-radius: var(--r-pill);\n  border: 1px solid var(--border);\n  background: var(--surface-2);\n  color: var(--text-muted);\n  font-size: var(--fs-12);\n  font-weight: var(--fw-500);\n}\n.az-chipbtn:hover { color: var(--text); border-color: var(--border-strong); }\n.az-chipbtn.on {\n  background: var(--accent-soft);\n  border-color: var(--accent-line);\n  color: var(--accent);\n}\n\n.nodes-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));\n  gap: var(--sp-4);\n}\n.node-item-card {\n  display: flex;\n  flex-direction: column;\n  gap: var(--sp-3);\n  padding: var(--sp-4);\n  border-radius: var(--r-card);\n  border: 1px solid var(--border);\n  background: var(--bg);\n}\n.node-card-header {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: var(--sp-2);\n}\n.node-card-title-group {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-2);\n  min-width: 0;\n  flex-wrap: wrap;\n}\n.node-remark-title {\n  font-size: var(--fs-14);\n  font-weight: var(--fw-500);\n  color: var(--text);\n  overflow-wrap: anywhere;\n}\n.node-badges-group {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  flex-wrap: wrap;\n  justify-content: flex-end;\n}\n.proto-badge,\n.node-badge-tag,\n.az-node-lat {\n  display: inline-flex;\n  align-items: center;\n  padding: 2px 8px;\n  border-radius: var(--r-pill);\n  border: 1px solid var(--border);\n  background: var(--surface-2);\n  color: var(--text-muted);\n  font-size: var(--fs-12);\n  font-weight: var(--fw-500);\n  white-space: nowrap;\n}\n.badge-reality, .az-node-lat.ok {\n  border-color: var(--accent-line);\n  background: var(--accent-soft);\n  color: var(--accent);\n}\n.az-node-lat.warn {\n  border-color: var(--warn-line);\n  background: var(--warn-soft);\n  color: var(--warn);\n}\n.az-node-lat.bad {\n  border-color: var(--danger-line);\n  background: var(--danger-soft);\n  color: var(--danger);\n}\n.badge-proto-vless, .badge-proto-vmess, .badge-proto-trojan, .badge-proto-custom {\n  border-color: var(--accent-2-line);\n  background: var(--accent-2-soft);\n  color: var(--accent-2);\n}\n.node-location-tag {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n}\n.loc-icon { width: 14px; height: 14px; flex-shrink: 0; }\n.node-uri-input {\n  width: 100%;\n  min-height: 36px;\n  padding: 0 var(--sp-3);\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--surface-2);\n  color: var(--text-muted);\n  font-family: var(--font-mono);\n  font-size: var(--fs-12);\n  direction: ltr;\n  text-align: left;\n}\n.node-actions-row {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  flex-wrap: wrap;\n}\n.btn-node-copy, .btn-node-qr, .btn-node-dl, .az-icon-btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 6px;\n  min-height: 34px;\n  padding: 0 var(--sp-3);\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--surface-2);\n  color: var(--text);\n  font-size: var(--fs-12);\n  font-weight: var(--fw-500);\n  text-decoration: none;\n  white-space: nowrap;\n}\n.btn-node-copy:hover, .btn-node-qr:hover, .btn-node-dl:hover, .az-icon-btn:hover {\n  background: var(--surface-hover);\n  border-color: var(--border-strong);\n  text-decoration: none;\n}\n.btn-action-svg { width: 14px; height: 14px; }\n.nodes-loading {\n  grid-column: 1 / -1;\n  padding: var(--sp-8);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  gap: var(--sp-3);\n  color: var(--text-muted);\n}\n.spinner {\n  width: 18px;\n  height: 18px;\n  border-radius: var(--r-pill);\n  border: 2px solid var(--border-strong);\n  border-top-color: var(--accent);\n  animation: azSpin 0.7s linear infinite;\n}\n\n/* Usage View */\n.az-chart {\n  border-radius: var(--r-card);\n  border: 1px solid var(--border);\n  background: var(--bg);\n  padding: var(--sp-4);\n}\n.az-chart-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: var(--sp-3);\n  margin-bottom: var(--sp-3);\n}\n.az-chart-legend {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-4);\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n}\n.az-chart-key {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n}\n.az-chart-key i {\n  width: 10px;\n  height: 10px;\n  border-radius: var(--r-pill);\n  display: inline-block;\n}\n.az-chart-key i.dl { background: var(--accent); }\n.az-chart-key i.ul { background: var(--accent-2); }\n.az-chart-range { font-size: var(--fs-12); color: var(--text-muted); }\n.az-chart-body {\n  position: relative;\n  height: 200px;\n}\n.az-chart-body svg { width: 100%; height: 100%; }\n.az-chart-max {\n  position: absolute;\n  top: var(--sp-2);\n  inset-inline-start: var(--sp-2);\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n  font-family: var(--font-mono);\n  direction: ltr;\n  unicode-bidi: isolate;\n}\n.az-chart-empty {\n  position: absolute;\n  inset: 0;\n  display: grid;\n  place-items: center;\n  color: var(--text-muted);\n  font-size: var(--fs-14);\n}\n.az-chart-hover {\n  stroke: var(--border-strong);\n  stroke-width: 1;\n  stroke-dasharray: 3 3;\n}\n.az-chart-tip {\n  position: absolute;\n  transform: translate(-50%, -115%);\n  padding: 6px 10px;\n  border-radius: var(--r-control);\n  border: 1px solid var(--border-strong);\n  background: var(--surface-2);\n  color: var(--text);\n  font-size: var(--fs-12);\n  pointer-events: none;\n  opacity: 0;\n  white-space: nowrap;\n  z-index: 10;\n}\n.az-chart-tip.on { opacity: 1; }\n.az-chart-axis {\n  display: flex;\n  justify-content: space-between;\n  margin-top: var(--sp-2);\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n  font-variant-numeric: tabular-nums;\n}\n\n.bku-limit {\n  padding: var(--sp-4);\n  border-radius: var(--r-card);\n  border: 1px solid var(--border);\n  background: var(--bg);\n  display: flex;\n  flex-direction: column;\n  gap: var(--sp-2);\n}\n.bku-limit-top {\n  display: flex;\n  justify-content: space-between;\n  font-size: var(--fs-14);\n}\n.bku-bar {\n  height: 8px;\n  border-radius: var(--r-pill);\n  background: var(--surface-2);\n  overflow: hidden;\n}\n.bku-bar-fill {\n  height: 100%;\n  background: var(--accent);\n}\n.bku-limit.is-warn .bku-bar-fill { background: var(--warn); }\n.bku-limit.is-over .bku-bar-fill { background: var(--danger); }\n.bku-limit-msg { font-size: var(--fs-12); color: var(--text-muted); }\n\n.bku-cards {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  gap: var(--sp-4);\n}\n.bku-card {\n  padding: var(--sp-4);\n  border-radius: var(--r-card);\n  border: 1px solid var(--border);\n  background: var(--bg);\n}\n.bku-card-label { font-size: var(--fs-12); color: var(--text-muted); }\n.bku-card-total {\n  font-size: var(--fs-28);\n  font-weight: var(--fw-700);\n  margin: var(--sp-1) 0 var(--sp-2);\n  color: var(--text);\n  font-variant-numeric: tabular-nums;\n}\n.bku-card-split {\n  display: flex;\n  gap: var(--sp-4);\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n  font-variant-numeric: tabular-nums;\n}\n\n.bku-table-wrap,\n.azh-table-wrap {\n  width: 100%;\n  overflow-x: auto;\n  border: 1px solid var(--border);\n  border-radius: var(--r-card);\n  background: var(--bg);\n}\n.bku-table,\n.azh-table {\n  width: 100%;\n  border-collapse: collapse;\n  text-align: right;\n}\n.bku-table th, .bku-table td,\n.azh-table th, .azh-table td {\n  padding: var(--sp-3) var(--sp-4);\n  border-bottom: 1px solid var(--border);\n  font-size: var(--fs-14);\n  white-space: nowrap;\n  font-variant-numeric: tabular-nums;\n}\n.bku-table th, .azh-table th {\n  background: var(--surface-2);\n  font-size: var(--fs-12);\n  font-weight: var(--fw-500);\n  color: var(--text-muted);\n}\n.bku-table tr:last-child td,\n.azh-table tr:last-child td {\n  border-bottom: 0;\n}\n.bku-dot {\n  display: inline-block;\n  width: 8px;\n  height: 8px;\n  border-radius: var(--r-pill);\n  margin-inline-end: var(--sp-2);\n  background: var(--accent-2);\n}\n.bku-dot.is-dl { background: var(--accent); }\n.bku-share {\n  display: inline-block;\n  width: 56px;\n  height: 5px;\n  border-radius: var(--r-pill);\n  background: var(--surface-2);\n  margin-inline-start: var(--sp-2);\n  overflow: hidden;\n  vertical-align: middle;\n}\n.bku-share i { display: block; height: 100%; background: var(--accent-2); }\n.bku-pill {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  min-width: 26px;\n  padding: 2px 8px;\n  border-radius: var(--r-pill);\n  border: 1px solid var(--border);\n  background: var(--surface-2);\n  color: var(--text-muted);\n  font-size: var(--fs-12);\n}\n.bku-pill.on {\n  border-color: var(--accent-line);\n  background: var(--accent-soft);\n  color: var(--accent);\n}\n.bku-note {\n  padding: var(--sp-3) var(--sp-4);\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--bg);\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n}\n.bku-actions {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: var(--sp-3);\n  flex-wrap: wrap;\n}\n.bku-sync {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-2);\n  flex-wrap: wrap;\n  font-size: var(--fs-14);\n}\n.bku-sync input {\n  width: 140px;\n  min-height: 36px;\n  padding: 0 var(--sp-3);\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--surface-2);\n  color: var(--text);\n}\n.bku-foot-meta {\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n}\n\n/* Protocols & Settings Panes */\n.azp-pane,\n.azb-pane {\n  display: none;\n  flex-direction: column;\n  gap: var(--sp-4);\n}\n.azp-pane.on,\n.azb-pane.on {\n  display: flex;\n}\n\n.az-subsec {\n  display: flex;\n  flex-direction: column;\n  gap: var(--sp-4);\n  padding: var(--sp-5);\n  border-radius: var(--r-card);\n  border: 1px solid var(--border);\n  background: var(--surface-1);\n}\n.az-subsec-head {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: var(--sp-3);\n  flex-wrap: wrap;\n  padding-bottom: var(--sp-3);\n  border-bottom: 1px solid var(--border);\n}\n.az-subsec-head h4 {\n  font-size: var(--fs-16);\n  font-weight: var(--fw-700);\n  color: var(--text);\n}\n.az-subsec-head small {\n  display: block;\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n  margin-top: 2px;\n}\n\n.az-preset-row,\n.az-inline-btns {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-2);\n  flex-wrap: wrap;\n}\n.az-mini-lbl {\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n}\n\n.az-info-box {\n  padding: var(--sp-4);\n  border-radius: var(--r-card);\n  border: 1px solid var(--border);\n  background: var(--bg);\n  display: flex;\n  flex-direction: column;\n  gap: var(--sp-3);\n}\n.az-info-row {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-3);\n  flex-wrap: wrap;\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n}\n.az-info-row code {\n  color: var(--text);\n  background: var(--surface-2);\n  padding: 2px 8px;\n  border-radius: 6px;\n  border: 1px solid var(--border);\n  overflow-wrap: anywhere;\n}\n.az-sni-res {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n}\n.az-sni-row {\n  display: flex;\n  justify-content: space-between;\n  gap: var(--sp-2);\n  padding: var(--sp-2) var(--sp-3);\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--surface-2);\n  font-size: var(--fs-12);\n}\n.az-sni-row.ok { border-color: var(--accent-line); color: var(--accent); }\n.az-sni-row.bad { border-color: var(--danger-line); color: var(--danger); }\n\n.az-repeat-list {\n  display: flex;\n  flex-direction: column;\n  gap: var(--sp-2);\n}\n.az-repeat-empty {\n  padding: var(--sp-4);\n  text-align: center;\n  border: 1px dashed var(--border);\n  border-radius: var(--r-control);\n  color: var(--text-muted);\n  font-size: var(--fs-14);\n}\n.az-repeat-item {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: var(--sp-3);\n  padding: var(--sp-3) var(--sp-4);\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--bg);\n}\n.az-repeat-item.is-off { opacity: 0.6; }\n.az-repeat-acts { display: flex; gap: var(--sp-2); flex-shrink: 0; }\n.az-add-row {\n  display: grid;\n  grid-template-columns: 1.5fr 0.7fr 1fr 1fr auto;\n  gap: var(--sp-2);\n  align-items: center;\n}\n.az-add-row input {\n  min-height: 40px;\n  padding: 0 var(--sp-3);\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--surface-2);\n  color: var(--text);\n}\n\n.az-remark-preview {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-2);\n  padding: var(--sp-2) var(--sp-3);\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--bg);\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n  flex-wrap: wrap;\n}\n.az-remark-preview b { color: var(--text); }\n.az-live-preview-list {\n  display: flex;\n  flex-wrap: wrap;\n  gap: var(--sp-2);\n}\n.az-live-chip {\n  padding: 4px 10px;\n  border-radius: var(--r-pill);\n  border: 1px solid var(--border);\n  background: var(--surface-2);\n  font-size: var(--fs-12);\n  color: var(--text);\n}\n\n.az-name-grid {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: var(--sp-3);\n}\n.az-name-item {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n}\n.az-name-item label {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  gap: var(--sp-2);\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n}\n.az-name-item input {\n  min-height: 38px;\n  padding: 0 var(--sp-3);\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--surface-2);\n  color: var(--text);\n}\n\n.az-color-pick {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-2);\n}\n.az-color-pick input[type=\"color\"] {\n  width: 44px;\n  height: 40px;\n  padding: 2px;\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--surface-2);\n  cursor: pointer;\n}\n\n.az-enhance-toolbar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: var(--sp-3);\n  flex-wrap: wrap;\n  padding: var(--sp-3) var(--sp-4);\n  border-radius: var(--r-card);\n  border: 1px solid var(--border);\n  background: var(--bg);\n}\n.az-enhance-toolbar__copy b { display: block; font-size: var(--fs-14); color: var(--text); }\n.az-enhance-toolbar__copy small { display: block; font-size: var(--fs-12); color: var(--text-muted); }\n.az-enhance-toolbar__actions { display: flex; gap: var(--sp-2); flex-wrap: wrap; }\n.az-enhance-toolbar .az-btn.is-selected {\n  background: var(--accent);\n  border-color: var(--accent);\n  color: var(--accent-ink);\n}\n.az-enhance-status { width: 100%; font-size: var(--fs-12); color: var(--accent); }\n\n/* Health View */\n.azh-top {\n  display: grid;\n  grid-template-columns: 164px minmax(0, 1fr);\n  gap: var(--sp-5);\n  align-items: center;\n}\n.azh-score {\n  position: relative;\n  width: 148px;\n  height: 148px;\n  margin-inline: auto;\n  display: grid;\n  place-items: center;\n}\n.azh-ring {\n  position: absolute;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n  transform: rotate(-90deg);\n}\n.azh-ring-bg {\n  fill: none;\n  stroke: var(--surface-2);\n  stroke-width: 10;\n}\n.azh-ring-fg {\n  fill: none;\n  stroke: var(--accent);\n  stroke-width: 10;\n  stroke-linecap: round;\n  transition: stroke-dashoffset var(--dur-slow) var(--ease);\n}\n.azh-score.is-warn .azh-ring-fg { stroke: var(--warn); }\n.azh-score.is-bad .azh-ring-fg { stroke: var(--danger); }\n.azh-score-body {\n  text-align: center;\n  z-index: 1;\n}\n.azh-score-body b {\n  display: block;\n  font-size: var(--fs-36);\n  font-weight: var(--fw-700);\n  line-height: 1.1;\n  color: var(--text);\n  font-variant-numeric: tabular-nums;\n}\n.azh-score-body small {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n  margin-top: 2px;\n}\n\n.azh-facts {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));\n  gap: var(--sp-3);\n}\n.azh-fact {\n  padding: var(--sp-3) var(--sp-4);\n  border-radius: var(--r-card);\n  border: 1px solid var(--border);\n  background: var(--bg);\n}\n.azh-fact-k {\n  display: block;\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n}\n.azh-fact-v {\n  display: block;\n  margin-top: 4px;\n  font-size: var(--fs-14);\n  font-weight: var(--fw-700);\n  color: var(--text);\n  font-variant-numeric: tabular-nums;\n}\n.azh-fact[data-tone=\"ok\"] .azh-fact-v { color: var(--accent); }\n.azh-fact[data-tone=\"warn\"] .azh-fact-v { color: var(--warn); }\n.azh-fact[data-tone=\"bad\"] .azh-fact-v { color: var(--danger); }\n\n.az-sys-grid {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  gap: var(--sp-3);\n}\n.az-sys-card {\n  padding: var(--sp-4);\n  border-radius: var(--r-card);\n  border: 1px solid var(--border);\n  background: var(--bg);\n  display: flex;\n  flex-direction: column;\n  gap: var(--sp-2);\n}\n.az-sys-top {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  gap: var(--sp-2);\n  font-size: var(--fs-14);\n}\n.az-sys-bar {\n  height: 6px;\n  border-radius: var(--r-pill);\n  background: var(--surface-2);\n  overflow: hidden;\n}\n.az-sys-bar i { display: block; height: 100%; background: var(--accent); }\n.az-sys-bar.warn i { background: var(--warn); }\n.az-sys-bar.bad i { background: var(--danger); }\n.az-sys-card small { font-size: var(--fs-12); color: var(--text-muted); }\n\n.azh-warn {\n  padding: var(--sp-4);\n  border-radius: var(--r-card);\n  border: 1px solid var(--warn-line);\n  background: var(--warn-soft);\n  font-size: var(--fs-14);\n}\n.azh-warn ul {\n  margin-top: var(--sp-2);\n  padding-inline-start: var(--sp-5);\n}\n.azh-warn-head { font-weight: var(--fw-700); color: var(--warn); }\n.azh-advice-head { font-weight: var(--fw-500); color: var(--text); margin-top: var(--sp-3); }\n.azh-errors {\n  display: flex;\n  flex-direction: column;\n  gap: var(--sp-2);\n  padding: var(--sp-4);\n  border-radius: var(--r-card);\n  border: 1px solid var(--danger-line);\n  background: var(--danger-soft);\n}\n.azh-errors-head { display: flex; justify-content: space-between; flex-wrap: wrap; gap: var(--sp-2); }\n.azh-err-line {\n  display: flex;\n  align-items: flex-start;\n  gap: var(--sp-2);\n  padding: var(--sp-2) var(--sp-3);\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--bg);\n}\n.azh-err-eng {\n  font-size: var(--fs-12);\n  font-weight: var(--fw-500);\n  padding: 1px 8px;\n  border-radius: var(--r-pill);\n  border: 1px solid var(--accent-2-line);\n  background: var(--accent-2-soft);\n  color: var(--accent-2);\n  flex-shrink: 0;\n}\n.azh-err-eng[data-eng=\"sing-box\"] {\n  border-color: var(--accent-line);\n  background: var(--accent-soft);\n  color: var(--accent);\n}\n.azh-err-line code { font-size: var(--fs-12); overflow-wrap: anywhere; color: var(--text); }\n\n.azh-state {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  padding: 2px 10px;\n  border-radius: var(--r-pill);\n  font-size: var(--fs-12);\n  font-weight: var(--fw-500);\n  border: 1px solid var(--border);\n}\n.azh-state.ok { border-color: var(--accent-line); background: var(--accent-soft); color: var(--accent); }\n.azh-state.bad { border-color: var(--danger-line); background: var(--danger-soft); color: var(--danger); }\n.azh-state.skip { color: var(--text-muted); background: var(--surface-2); }\n.azh-proto {\n  display: inline-block;\n  padding: 2px 8px;\n  border-radius: var(--r-pill);\n  border: 1px solid var(--border);\n  background: var(--surface-2);\n  font-size: var(--fs-12);\n  font-family: var(--font-mono);\n}\n.azh-ms[data-tone=\"ok\"] { color: var(--accent); }\n.azh-ms[data-tone=\"warn\"] { color: var(--warn); }\n.azh-ms[data-tone=\"bad\"] { color: var(--danger); }\n.azh-empty { text-align: center; color: var(--text-muted); padding: var(--sp-6); }\n.azh-foot { font-size: var(--fs-12); color: var(--text-muted); margin-top: var(--sp-3); }\n\n/* Terminal / Logs */\n.az-term {\n  border-radius: var(--r-card);\n  border: 1px solid var(--border);\n  background: var(--bg);\n  overflow: hidden;\n}\n.az-term-bar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: var(--sp-3);\n  flex-wrap: wrap;\n  padding: var(--sp-3) var(--sp-4);\n  border-bottom: 1px solid var(--border);\n  background: var(--surface-2);\n}\n.az-term-title {\n  font-family: var(--font-mono);\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n}\n.az-term-tools {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-2);\n  flex-wrap: wrap;\n}\n.az-logs {\n  max-height: 360px;\n  overflow: auto;\n  padding: var(--sp-4);\n  font-family: var(--font-mono);\n  font-size: var(--fs-12);\n  line-height: 1.65;\n  color: var(--text);\n  white-space: pre-wrap;\n  word-break: break-word;\n  direction: ltr;\n  text-align: left;\n}\n.az-logs .err { color: var(--danger); }\n.az-logs .warn { color: var(--warn); }\n.az-logs .info { color: var(--accent); }\n.az-logs--detail {\n  max-height: 320px;\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--bg);\n}\n\n/* ==========================================================================\n   8. RESPONSIVE BREAKPOINTS (390, 768, 900, 1366, 1920, 2560px)\n   ========================================================================== */\n@media (max-width: 1180px) {\n  .az-stat-grid,\n  .azu-stats,\n  .az-metrics {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n  .az-bento-row {\n    grid-template-columns: 1fr;\n  }\n  .az-quick-grid {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n}\n\n@media (max-width: 900px) {\n  :root {\n    --gutter: 16px;\n  }\n\n  .az-shell,\n  body.az-folded .az-shell {\n    grid-template-columns: minmax(0, 1fr);\n  }\n\n  .az-side {\n    position: fixed;\n    top: 0;\n    bottom: 0;\n    inset-inline-start: 0;\n    width: min(290px, 84vw);\n    height: 100vh;\n    transform: translateX(105%);\n    z-index: 90;\n    border-inline-end: 1px solid var(--border);\n  }\n  body.az-drawer-open .az-side {\n    transform: translateX(0);\n  }\n  body.az-folded .az-side-brandtext,\n  body.az-folded .az-nav-group-lbl,\n  body.az-folded .az-nav-text,\n  body.az-folded .az-nav-count,\n  body.az-folded .az-nav-chev,\n  body.az-folded .az-side-healthtext,\n  body.az-folded .az-side-ram {\n    display: revert;\n  }\n  body.az-folded .az-side-head { flex-direction: row; align-items: flex-start; }\n  body.az-folded .az-nav-item { justify-content: flex-start; padding-inline: var(--sp-3); }\n  body.az-folded .az-side-logout span { display: inline; }\n  body.az-folded .az-nav-sub {\n    position: static;\n    display: grid;\n    min-width: 0;\n    border: 0;\n    background: none;\n    padding: 0;\n    box-shadow: none;\n  }\n  .az-side-fold {\n    display: none;\n  }\n  .az-top-burger {\n    display: inline-flex;\n  }\n  .az-cmd-pill {\n    min-width: 44px;\n    height: 44px;\n    padding-inline: 10px;\n  }\n  .az-cmd-pill span,\n  .az-cmd-pill kbd,\n  .az-top-live {\n    display: none;\n  }\n  .az-top-cta {\n    min-height: 44px;\n  }\n\n  /* Users table rows become stacked full-width blocks under 900px */\n  .azu-table-wrap {\n    border: 0;\n    background: transparent;\n    overflow: visible;\n  }\n  .azu-table,\n  .azu-table tbody,\n  .azu-table tr,\n  .azu-table td {\n    display: block;\n    width: 100%;\n  }\n  .azu-table thead {\n    display: none;\n  }\n  .azu-row {\n    height: auto;\n    border: 1px solid var(--border);\n    border-radius: var(--r-card);\n    padding: var(--sp-4);\n    margin-bottom: var(--sp-3);\n    display: flex;\n    flex-direction: column;\n    gap: var(--sp-3);\n  }\n  .azu-row td {\n    padding: 0;\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    gap: var(--sp-2);\n  }\n  .azu-row td.azu-cell-check {\n    width: auto;\n    justify-content: flex-start;\n  }\n  .azu-row td.azu-cell-id {\n    display: block;\n  }\n  .azu-row td.azu-cell-acts {\n    padding-top: var(--sp-3);\n    border-top: 1px solid var(--border);\n    justify-content: flex-start;\n  }\n  .azu-mobile-lbl {\n    display: inline-block;\n  }\n  .azu-usage-wrap {\n    width: 100%;\n  }\n  .azu-row-acts {\n    width: 100%;\n    justify-content: flex-start;\n    flex-wrap: wrap;\n  }\n  .azu-row-acts .az-btn {\n    min-height: 44px;\n  }\n\n  .az-add-row {\n    grid-template-columns: 1fr;\n  }\n}\n\n@media (max-width: 640px) {\n  .az-stat-grid,\n  .azu-stats,\n  .az-metrics,\n  .az-form-grid,\n  .az-toggle-grid,\n  .az-toggle-grid--compact,\n  .az-name-grid,\n  .az-quick-grid,\n  .bku-cards,\n  .az-sys-grid,\n  .azh-top,\n  .az-kv-grid {\n    grid-template-columns: 1fr;\n  }\n  .azj-picker {\n    grid-template-columns: 1fr 1fr;\n  }\n  .azu-toolbar {\n    align-items: stretch;\n  }\n  .azu-toolbar > *,\n  .azu-toolbar-actions {\n    width: 100%;\n    margin-inline-start: 0;\n  }\n  .azu-toolbar-actions > .az-btn,\n  .azu-toolbar-actions > .az-menu-wrap,\n  .azu-toolbar-actions > .az-menu-wrap > .az-btn {\n    flex: 1;\n    min-height: 44px;\n  }\n  .nodes-grid {\n    grid-template-columns: 1fr;\n  }\n  .az-btn {\n    min-height: 44px;\n  }\n  .az-modal {\n    max-height: calc(100vh - 24px);\n  }\n  .az-drawer {\n    max-width: 100vw;\n  }\n  .cinema-toast {\n    inset-inline: var(--sp-3);\n    bottom: var(--sp-4);\n    max-width: none;\n  }\n}\n\n/* Updates button & modal */\n.az-upd-btn {\n  position: relative;\n}\n.az-upd-dot {\n  position: absolute;\n  top: 6px;\n  inset-inline-start: 6px;\n  width: 8px;\n  height: 8px;\n  border-radius: var(--r-pill);\n  background: var(--accent);\n  border: 2px solid var(--surface-1);\n}\n.az-upd-section {\n  display: flex;\n  flex-direction: column;\n  gap: var(--sp-3);\n}\n.az-upd-section-title {\n  font-size: var(--fs-12);\n  font-weight: var(--fw-700);\n  color: var(--text-muted);\n}\n.az-upd-card {\n  display: flex;\n  flex-direction: column;\n  gap: var(--sp-3);\n  padding: var(--sp-4);\n  border-radius: var(--r-card);\n  border: 1px solid var(--border);\n  background: var(--bg);\n}\n.az-upd-card-top {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: var(--sp-3);\n}\n.az-upd-info {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  flex: 1 1 0;\n  min-width: 0;\n}\n.az-upd-info b {\n  font-size: var(--fs-14);\n  font-weight: var(--fw-700);\n  color: var(--text);\n}\n.az-upd-info small {\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n}\n.az-upd-vers {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-2);\n  flex-wrap: wrap;\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n}\n.az-upd-vers code {\n  font-family: var(--font-mono);\n  font-size: var(--fs-12);\n  color: var(--text);\n  background: var(--surface-2);\n  border: 1px solid var(--border);\n  border-radius: var(--r-control);\n  padding: 2px 8px;\n}\n.az-upd-actions {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-2);\n  flex-wrap: wrap;\n}\n.az-upd-progress {\n  display: flex;\n  align-items: center;\n  gap: var(--sp-2);\n  padding: var(--sp-2) var(--sp-3);\n  border-radius: var(--r-control);\n  border: 1px solid var(--accent-2-line);\n  background: var(--accent-2-soft);\n  color: var(--text);\n  font-size: var(--fs-12);\n}\n.az-upd-msg {\n  padding: var(--sp-2) var(--sp-3);\n  border-radius: var(--r-control);\n  border: 1px solid var(--border);\n  background: var(--surface-1);\n  color: var(--text-muted);\n  font-size: var(--fs-12);\n  line-height: 1.6;\n}\n.az-upd-msg.ok {\n  border-color: var(--accent-line);\n  background: var(--accent-soft);\n  color: var(--accent);\n}\n.az-upd-msg.bad {\n  border-color: var(--danger-line);\n  background: var(--danger-soft);\n  color: var(--danger);\n}\n.az-upd-foot-meta {\n  font-size: var(--fs-12);\n  color: var(--text-muted);\n  margin-inline-end: auto;\n}\n@media (max-width: 600px) {\n  .az-upd-btn .az-upd-lbl {\n    display: none;\n  }\n}\n\n@media (prefers-reduced-motion: reduce) {\n  *, *::before, *::after {\n    animation-duration: 0.01ms !important;\n    animation-iteration-count: 1 !important;\n    transition-duration: 0.01ms !important;\n    scroll-behavior: auto !important;\n  }\n}\n\n\n/* AZ local enhancements */\n/* AZ Panel enhancements companion stylesheet.\n   All design tokens and component styles live in assets/panel-app.css. */\n",
  appJs: "// AZ Panel — Client Application (v2 Upgraded)\n// Zero external dependencies. Local offline QR, live protocol & branding editors, diagnostics.\n\n(function (root) {\n  'use strict';\n  // Embedded offline QR Code (Byte mode, EC Level L, Versions 1..40, ISO/IEC 18004)\n  var EXP = new Array(512), LOG = new Array(256);\n  for (var i = 0, x = 1; i < 255; i++) {\n    EXP[i] = x; EXP[i + 255] = x; LOG[x] = i;\n    x <<= 1; if (x & 0x100) x ^= 0x11d;\n  }\n  function gmul(a, b) { return a && b ? EXP[LOG[a] + LOG[b]] : 0; }\n  function polyMul(p, q) {\n    var out = new Array(p.length + q.length - 1).fill(0);\n    for (var i = 0; i < p.length; i++)\n      for (var j = 0; j < q.length; j++) out[i + j] ^= gmul(p[i], q[j]);\n    return out;\n  }\n  function rsGenPoly(ecLen) {\n    var g = [1];\n    for (var i = 0; i < ecLen; i++) g = polyMul(g, [1, EXP[i]]);\n    return g;\n  }\n  function rsEncode(data, ecLen) {\n    var gen = rsGenPoly(ecLen), res = new Array(ecLen).fill(0);\n    for (var i = 0; i < data.length; i++) {\n      var f = data[i] ^ res[0];\n      res.shift(); res.push(0);\n      if (f) for (var j = 0; j < ecLen; j++) res[j] ^= gmul(gen[j + 1], f);\n    }\n    return res;\n  }\n  var RS_L = [\n    null,\n    [26,7,1,19,0,0],       [44,10,1,34,0,0],      [70,15,1,55,0,0],      [100,20,1,80,0,0],\n    [134,26,1,108,0,0],    [172,18,2,68,0,0],     [196,20,2,78,0,0],     [242,24,2,97,0,0],\n    [292,30,2,116,0,0],    [346,18,2,68,2,69],    [404,20,4,81,0,0],     [466,24,2,92,2,93],\n    [532,26,4,107,0,0],    [581,30,3,115,1,116],  [655,22,5,87,1,88],    [733,24,5,98,1,99],\n    [815,28,1,107,5,108],  [901,30,5,120,1,121],  [991,28,3,113,4,114],  [1085,28,3,107,5,108],\n    [1156,28,4,116,4,117], [1258,28,2,111,7,112], [1364,30,4,121,5,122], [1474,30,6,117,4,118],\n    [1588,26,8,106,4,107], [1706,28,10,114,2,115],[1828,30,8,122,4,123], [1921,30,3,117,10,118],\n    [2051,30,7,116,7,117], [2185,30,5,115,10,116],[2323,30,13,115,3,116],[2465,30,17,115,0,0],\n    [2611,30,17,115,1,116],[2761,30,13,115,6,116],[2876,30,12,121,7,122],[3034,30,6,121,14,122],\n    [3196,30,17,122,4,123],[3362,30,4,122,18,123],[3532,30,20,117,4,118],[3706,30,19,118,6,119]\n  ];\n  var ALIGN = [\n    null, [], [6,18], [6,22], [6,26], [6,30], [6,34],\n    [6,22,38], [6,24,42], [6,26,46], [6,28,50], [6,30,54], [6,32,58], [6,34,62],\n    [6,26,46,66], [6,26,48,70], [6,26,50,74], [6,30,54,78], [6,30,56,82], [6,30,58,86], [6,34,62,90],\n    [6,28,50,72,94], [6,26,50,74,98], [6,30,54,78,102], [6,28,54,80,106], [6,32,58,84,110],\n    [6,30,58,86,114], [6,34,62,90,118], [6,26,50,74,98,122], [6,30,54,78,102,126], [6,26,52,78,104,130],\n    [6,30,56,82,108,134], [6,34,60,86,112,138], [6,30,58,86,114,142], [6,34,62,90,118,146],\n    [6,30,54,78,102,126,150], [6,24,50,76,102,128,154], [6,28,54,80,106,132,158],\n    [6,32,58,84,110,136,162], [6,26,54,82,110,138,166], [6,30,58,86,114,142,170]\n  ];\n  function toUtf8Bytes(str) {\n    if (typeof TextEncoder !== 'undefined') return Array.from(new TextEncoder().encode(String(str)));\n    var s = unescape(encodeURIComponent(String(str))), out = [];\n    for (var i = 0; i < s.length; i++) out.push(s.charCodeAt(i));\n    return out;\n  }\n  function bchFormat(ecBits, mask) {\n    var d = ((ecBits << 3) | mask) << 10, g = 0x537, r = d;\n    for (var i = 14; i >= 10; i--) if ((r >>> i) & 1) r ^= (g << (i - 10));\n    return ((d | r) ^ 0x5412) & 0x7fff;\n  }\n  function bchVersion(ver) {\n    var d = ver << 12, g = 0x1f25, r = d;\n    for (var i = 17; i >= 12; i--) if ((r >>> i) & 1) r ^= (g << (i - 12));\n    return (d | r) & 0x3ffff;\n  }\n  function makeDataCodewords(bytes, ver) {\n    var spec = RS_L[ver], totalData = spec[2] * spec[3] + spec[4] * spec[5];\n    var countBits = ver <= 9 ? 8 : 16, bits = [];\n    function push(val, len) { for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); }\n    push(4, 4); push(bytes.length, countBits);\n    for (var i = 0; i < bytes.length; i++) push(bytes[i], 8);\n    var term = Math.min(4, totalData * 8 - bits.length);\n    for (var t = 0; t < term; t++) bits.push(0);\n    while (bits.length % 8 !== 0) bits.push(0);\n    var cw = [];\n    for (var b = 0; b < bits.length; b += 8) {\n      var v = 0; for (var k = 0; k < 8; k++) v = (v << 1) | bits[b + k];\n      cw.push(v);\n    }\n    var pads = [0xec, 0x11], pi = 0;\n    while (cw.length < totalData) { cw.push(pads[pi & 1]); pi++; }\n    var blocks = [], ecs = [], off = 0;\n    for (var g1 = 0; g1 < spec[2]; g1++) { var bl = cw.slice(off, off + spec[3]); off += spec[3]; blocks.push(bl); ecs.push(rsEncode(bl, spec[1])); }\n    for (var g2 = 0; g2 < spec[4]; g2++) { var bl2 = cw.slice(off, off + spec[5]); off += spec[5]; blocks.push(bl2); ecs.push(rsEncode(bl2, spec[1])); }\n    var out = [], maxData = Math.max(spec[3], spec[5]);\n    for (var d = 0; d < maxData; d++) for (var j = 0; j < blocks.length; j++) if (d < blocks[j].length) out.push(blocks[j][d]);\n    for (var e = 0; e < spec[1]; e++) for (var j2 = 0; j2 < ecs.length; j2++) out.push(ecs[j2][e]);\n    return out;\n  }\n  function makeMatrix(text) {\n    var bytes = toUtf8Bytes(text), ver = 0;\n    for (var v = 1; v <= 40; v++) {\n      var sp = RS_L[v], db = sp[2] * sp[3] + sp[4] * sp[5], hb = v <= 9 ? 2 : 3;\n      if (bytes.length + hb <= db) { ver = v; break; }\n    }\n    if (!ver) return null;\n    var n = ver * 4 + 17, mat = new Array(n), res = new Array(n);\n    for (var r = 0; r < n; r++) { mat[r] = new Uint8Array(n); res[r] = new Uint8Array(n); }\n    function setMod(y, x, val) { mat[y][x] = val ? 1 : 0; res[y][x] = 1; }\n    function drawFinder(cy, cx) {\n      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {\n        var y = cy + dy, x = cx + dx;\n        if (y < 0 || x < 0 || y >= n || x >= n) continue;\n        var dist = Math.max(Math.abs(dy), Math.abs(dx));\n        setMod(y, x, dist !== 2 && dist !== 4);\n      }\n    }\n    drawFinder(3, 3); drawFinder(3, n - 4); drawFinder(n - 4, 3);\n    var ap = ALIGN[ver];\n    for (var ai = 0; ai < ap.length; ai++) for (var aj = 0; aj < ap.length; aj++) {\n      var ay = ap[ai], ax = ap[aj]; if (res[ay][ax]) continue;\n      for (var dy2 = -2; dy2 <= 2; dy2++) for (var dx2 = -2; dx2 <= 2; dx2++)\n        setMod(ay + dy2, ax + dx2, Math.max(Math.abs(dy2), Math.abs(dx2)) !== 1);\n    }\n    for (var t = 8; t < n - 8; t++) { if (!res[6][t]) setMod(6, t, t % 2 === 0); if (!res[t][6]) setMod(t, 6, t % 2 === 0); }\n    setMod(n - 8, 8, 1);\n    for (var f = 0; f < 9; f++) { if (!res[8][f]) res[8][f] = 1; if (!res[f][8]) res[f][8] = 1; }\n    for (var f2 = 0; f2 < 8; f2++) { if (!res[8][n - 1 - f2]) res[8][n - 1 - f2] = 1; if (!res[n - 1 - f2][8]) res[n - 1 - f2][8] = 1; }\n    if (ver >= 7) {\n      var vi = bchVersion(ver);\n      for (var k = 0; k < 18; k++) {\n        var bit = (vi >>> k) & 1, vr = Math.floor(k / 3), vc = (k % 3) + n - 11;\n        setMod(vr, vc, bit); setMod(vc, vr, bit);\n      }\n    }\n    var cw = makeDataCodewords(bytes, ver), bitIdx = 0, up = true;\n    for (var col = n - 1; col >= 1; col -= 2) {\n      if (col === 6) col--;\n      for (var step = 0; step < n; step++) {\n        var row = up ? n - 1 - step : step;\n        for (var dx3 = 0; dx3 < 2; dx3++) {\n          var xx = col - dx3; if (res[row][xx]) continue;\n          mat[row][xx] = bitIdx < cw.length * 8 ? (cw[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1 : 0;\n          bitIdx++;\n        }\n      }\n      up = !up;\n    }\n    function applyFormat(m, mask) {\n      var fb = bchFormat(1, mask);\n      for (var i = 0; i <= 5; i++) m[8][i] = (fb >>> (14 - i)) & 1;\n      m[8][7] = (fb >>> 8) & 1; m[8][8] = (fb >>> 7) & 1; m[7][8] = (fb >>> 6) & 1;\n      for (var j = 0; j <= 5; j++) m[5 - j][8] = (fb >>> (5 - j)) & 1;\n      for (var k = 0; k < 8; k++) m[8][n - 1 - k] = (fb >>> k) & 1;\n      for (var k2 = 0; k2 < 7; k2++) m[n - 1 - k2][8] = (fb >>> (14 - k2)) & 1;\n    }\n    function maskBit(mask, r, c) {\n      switch (mask) {\n        case 0: return (r + c) % 2 === 0;\n        case 1: return r % 2 === 0;\n        case 2: return c % 3 === 0;\n        case 3: return (r + c) % 3 === 0;\n        case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;\n        case 5: return ((r * c) % 2 + (r * c) % 3) === 0;\n        case 6: return (((r * c) % 2 + (r * c) % 3) % 2) === 0;\n        default: return (((r + c) % 2 + (r * c) % 3) % 2) === 0;\n      }\n    }\n    function penalty(m) {\n      var p = 0, dark = 0;\n      for (var r = 0; r < n; r++) {\n        var run = 1;\n        for (var c = 0; c < n; c++) {\n          if (m[r][c]) dark++;\n          if (c > 0) { if (m[r][c] === m[r][c - 1]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; }\n          if (r < n - 1 && c < n - 1) {\n            var s = m[r][c] + m[r][c + 1] + m[r + 1][c] + m[r + 1][c + 1];\n            if (s === 0 || s === 4) p += 3;\n          }\n        }\n      }\n      for (var c2 = 0; c2 < n; c2++) {\n        var run2 = 1;\n        for (var r2 = 1; r2 < n; r2++) {\n          if (m[r2][c2] === m[r2 - 1][c2]) { run2++; if (run2 === 5) p += 3; else if (run2 > 5) p++; } else run2 = 1;\n        }\n      }\n      p += Math.floor(Math.abs((dark * 100) / (n * n) - 50) / 5) * 10;\n      return p;\n    }\n    var bestPen = Infinity, bestMat = null;\n    for (var mask = 0; mask < 8; mask++) {\n      var cand = mat.map(function (row) { return new Uint8Array(row); });\n      for (var ry = 0; ry < n; ry++) for (var cx2 = 0; cx2 < n; cx2++)\n        if (!res[ry][cx2] && maskBit(mask, ry, cx2)) cand[ry][cx2] ^= 1;\n      applyFormat(cand, mask);\n      var pen = penalty(cand);\n      if (pen < bestPen) { bestPen = pen; bestMat = cand; }\n    }\n    return { size: n, modules: bestMat, version: ver };\n  }\n  function toSvg(text, sizePx, fg, bg) {\n    var qr = makeMatrix(text);\n    if (!qr) return '';\n    var n = qr.size, q = 4, total = n + q * 2, px = sizePx || 240, d = '';\n    for (var r = 0; r < n; r++) {\n      var row = qr.modules[r], c = 0;\n      while (c < n) {\n        if (!row[c]) { c++; continue; }\n        var start = c;\n        while (c < n && row[c]) c++;\n        d += 'M' + (start + q) + ',' + (r + q) + 'h' + (c - start) + 'v1h-' + (c - start) + 'z';\n      }\n    }\n    return '<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 ' + total + ' ' + total + '\" width=\"' + px + '\" height=\"' + px + '\" shape-rendering=\"crispEdges\" role=\"img\" aria-label=\"QR Code\">' +\n      '<rect width=\"100%\" height=\"100%\" fill=\"' + (bg || '#ffffff') + '\"/>' +\n      '<path d=\"' + d + '\" fill=\"' + (fg || '#0f172a') + '\"/></svg>';\n  }\n  root.BkQr = { makeMatrix: makeMatrix, toSvg: toSvg };\n})(typeof window !== 'undefined' ? window : globalThis);\n\n\n// --- Globals & Shared Helpers ---\nlet gateData = null;\nlet __bkXrayUrl = '';\nconst PATH_PREFIX = (window.location.pathname.split('/').filter(Boolean)[0]) || 'az';\nconst API_ROOT = '/' + PATH_PREFIX;\n\nfunction faNum(x) {\n  return String(x == null ? '' : x).replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);\n}\nfunction escapeHtml(str) {\n  if (str == null) return '';\n  return String(str)\n    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')\n    .replace(/\"/g, '&quot;').replace(/'/g, '&#039;');\n}\nfunction azSetText(id, value) {\n  const el = document.getElementById(id);\n  if (el && el.textContent !== String(value)) el.textContent = String(value);\n}\nfunction azFmtRate(bps) {\n  const b = Number(bps) || 0;\n  const u = ['B', 'KB', 'MB', 'GB', 'TB'];\n  let i = 0, n = b;\n  while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }\n  return (i === 0 ? n.toFixed(0) : n.toFixed(n >= 100 ? 0 : 1)) + ' ' + u[i];\n}\nfunction bkFmtBytes(bytes) {\n  let b = Number(bytes) || 0;\n  const u = ['بایت', 'کیلوبایت', 'مگابایت', 'گیگابایت', 'ترابایت'];\n  let i = 0;\n  while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }\n  const n = i === 0 ? b.toFixed(0) : b.toFixed(b >= 100 ? 0 : b >= 10 ? 1 : 2);\n  return faNum(n) + ' ' + u[i];\n}\nfunction bkFmtUptime(sec) {\n  sec = Math.max(0, Math.floor(Number(sec) || 0));\n  const d = Math.floor(sec / 86400);\n  const h = Math.floor((sec % 86400) / 3600);\n  const m = Math.floor((sec % 3600) / 60);\n  const s = sec % 60;\n  if (d > 0) return faNum(d) + ' روز' + (h ? ' و ' + faNum(h) + ' س' : '');\n  if (h > 0) return faNum(h) + ' ساعت' + (m ? ' و ' + faNum(m) + ' د' : '');\n  if (m > 0) return faNum(m) + ' دقیقه';\n  return faNum(s) + ' ثانیه';\n}\nfunction bkCheck401(res) {\n  if (res && res.status === 401) {\n    window.location.href = API_ROOT + '/login';\n    return true;\n  }\n  return false;\n}\nasync function bkFetchJson(url, opts) {\n  const o = Object.assign({ cache: 'no-store', credentials: 'same-origin' }, opts || {});\n  if (o.body && typeof o.body === 'object' && !(o.body instanceof FormData)) {\n    o.method = o.method || 'POST';\n    o.headers = Object.assign({ 'Content-Type': 'application/json', 'X-BK-Req': '1' }, o.headers || {});\n    o.body = JSON.stringify(o.body);\n  } else if (o.method === 'POST') {\n    o.headers = Object.assign({ 'X-BK-Req': '1' }, o.headers || {});\n  }\n  const r = await fetch(url, o);\n  if (bkCheck401(r)) throw new Error('unauthorized');\n  let data = null;\n  try { data = await r.json(); } catch (_) {}\n  if (!r.ok) {\n    const err = new Error((data && data.error) || ('HTTP ' + r.status));\n    err.status = r.status;\n    err.data = data;\n    throw err;\n  }\n  return data;\n}\nfunction bkToYaml(val, indent) {\n  const pad = '  '.repeat(indent || 0);\n  if (val === null || val === undefined) return 'null';\n  if (typeof val === 'boolean' || typeof val === 'number') return String(val);\n  if (typeof val === 'string') {\n    if (/^[a-zA-Z0-9._:/+-]+$/.test(val) && !/^(true|false|null|yes|no)$/i.test(val)) return val;\n    return JSON.stringify(val);\n  }\n  if (Array.isArray(val)) {\n    if (!val.length) return '[]';\n    return val.map((item) => {\n      if (item && typeof item === 'object') {\n        const inner = bkToYaml(item, (indent || 0) + 1).replace(/^\\s+/, '');\n        return pad + '- ' + inner;\n      }\n      return pad + '- ' + bkToYaml(item, 0);\n    }).join('\\n');\n  }\n  const keys = Object.keys(val).filter((k) => val[k] !== undefined);\n  if (!keys.length) return '{}';\n  return keys.map((k) => {\n    const v = val[k];\n    const key = /^[a-zA-Z0-9_-]+$/.test(k) ? k : JSON.stringify(k);\n    if (v && typeof v === 'object') {\n      if (Array.isArray(v) && !v.length) return pad + key + ': []';\n      if (!Array.isArray(v) && !Object.keys(v).length) return pad + key + ': {}';\n      return pad + key + ':\\n' + bkToYaml(v, (indent || 0) + 1);\n    }\n    return pad + key + ': ' + bkToYaml(v, 0);\n  }).join('\\n');\n}\n\n// --- Toast Feedback ---\nfunction showToast(text, type, title) {\n  const host = document.getElementById('bkToast');\n  if (!host) return;\n  const kind = type || bkGuessToastType(String(text || ''));\n  const ms = kind === 'bad' ? 4200 : 2800;\n  const ICONS = {\n    ok:   '<path d=\"m4.5 12.5 5 5 10-11\"/>',\n    bad:  '<path d=\"M6 6l12 12M18 6 6 18\"/>',\n    warn: '<path d=\"M12 3.5 2.5 20h19z\"/><path d=\"M12 10v4.5M12 17.5h.01\"/>',\n    info: '<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v5.5M12 7.8h.01\"/>'\n  };\n  const el = document.createElement('div');\n  el.className = 'az-toast az-toast--' + kind;\n  el.setAttribute('role', kind === 'bad' ? 'alert' : 'status');\n  el.innerHTML =\n    '<span class=\"az-toast-ico\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\">' + (ICONS[kind] || ICONS.info) + '</svg></span>' +\n    '<span class=\"az-toast-text\">' + (title ? '<b>' + escapeHtml(title) + '</b>' : '') + '<small>' + escapeHtml(text == null ? '' : String(text)) + '</small></span>';\n  host.insertBefore(el, host.firstChild);\n  while (host.children.length > 4) host.removeChild(host.lastChild);\n  let done = false;\n  const dismiss = () => {\n    if (done) return; done = true; clearTimeout(timer);\n    el.classList.add('is-out');\n    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 200);\n  };\n  const timer = setTimeout(dismiss, ms);\n  el.addEventListener('click', dismiss);\n}\nfunction bkGuessToastType(msg) {\n  if (/نشد|ناموفق|خطا|اشتباه|مجاز نیست|وجود ندارد|نامعتبر/.test(msg)) return 'bad';\n  if (/هشدار|توجه|محدود|منقضی|نزدیک/.test(msg)) return 'warn';\n  if (/شد|موفق|کپی|ذخیره|ساخته|فعال|دانلود|ریست|همگام|بازیابی|تغییر/.test(msg)) return 'ok';\n  return 'info';\n}\nwindow.showToast = showToast;\nwindow.bkToast = showToast;\n\n// --- Focus Trap helper for modals & drawers ---\nfunction azTrapFocus(container, e) {\n  if (e.key !== 'Tab' || !container) return;\n  const focusable = Array.from(container.querySelectorAll(\n    'a[href], button:not([disabled]), input:not([disabled]):not([type=\"hidden\"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex=\"-1\"])'\n  )).filter((el) => el.offsetParent !== null);\n  if (!focusable.length) return;\n  const first = focusable[0];\n  const last = focusable[focusable.length - 1];\n  if (e.shiftKey) {\n    if (document.activeElement === first || !container.contains(document.activeElement)) {\n      e.preventDefault(); last.focus();\n    }\n  } else {\n    if (document.activeElement === last || !container.contains(document.activeElement)) {\n      e.preventDefault(); first.focus();\n    }\n  }\n}\n\n// --- Accessible Confirmation Modal ---\nconst azConfirm = (function () {\n  const modal = document.getElementById('confirmModal');\n  const titleEl = document.getElementById('confirmTitle');\n  const descEl = document.getElementById('confirmDesc');\n  const okBtn = document.getElementById('confirmOkBtn');\n  const cancelBtn = document.getElementById('confirmCancelBtn');\n  const closeBtn = document.getElementById('confirmCloseBtn');\n  let resolver = null;\n  let lastFocus = null;\n\n  function finish(val) {\n    if (!modal || !resolver) return;\n    modal.classList.remove('open');\n    const r = resolver; resolver = null;\n    if (lastFocus && typeof lastFocus.focus === 'function') { try { lastFocus.focus(); } catch (_) {} }\n    r(!!val);\n  }\n  okBtn?.addEventListener('click', () => finish(true));\n  cancelBtn?.addEventListener('click', () => finish(false));\n  closeBtn?.addEventListener('click', () => finish(false));\n  modal?.addEventListener('click', (e) => { if (e.target === modal) finish(false); });\n  document.addEventListener('keydown', (e) => {\n    if (!modal || !modal.classList.contains('open')) return;\n    if (e.key === 'Escape') { e.preventDefault(); finish(false); return; }\n    azTrapFocus(modal, e);\n  });\n\n  return function confirm(opts) {\n    const o = (typeof opts === 'string') ? { message: opts } : (opts || {});\n    if (!modal) return Promise.resolve(true);\n    if (resolver) finish(false);\n    lastFocus = document.activeElement;\n    if (titleEl) titleEl.textContent = o.title || 'تأیید عملیات';\n    if (descEl) descEl.textContent = o.message || '';\n    if (okBtn) {\n      okBtn.textContent = o.okText || 'تأیید';\n      okBtn.className = 'az-btn ' + (o.danger === false ? 'az-btn--primary' : 'az-btn--danger');\n    }\n    if (cancelBtn) cancelBtn.textContent = o.cancelText || 'انصراف';\n    modal.classList.add('open');\n    setTimeout(() => { (o.danger === false ? okBtn : cancelBtn)?.focus(); }, 20);\n    return new Promise((resolve) => { resolver = resolve; });\n  };\n})();\nwindow.azConfirm = azConfirm;\n\n// --- Close open dropdown menus helper ---\nfunction azCloseAllMenus(except) {\n  document.querySelectorAll('.az-menu.open').forEach((m) => {\n    if (m === except) return;\n    m.classList.remove('open');\n    m.style.position = '';\n    m.style.top = '';\n    m.style.bottom = '';\n    m.style.left = '';\n    m.style.right = '';\n    m.style.maxHeight = '';\n    m.style.overflowY = '';\n    const btn = document.querySelector('[aria-controls=\"' + m.id + '\"]');\n    if (btn) btn.setAttribute('aria-expanded', 'false');\n  });\n}\ndocument.addEventListener('click', (e) => {\n  if (!e.target.closest('.az-menu-wrap')) azCloseAllMenus();\n});\ndocument.addEventListener('keydown', (e) => {\n  if (e.key === 'Escape') azCloseAllMenus();\n});\nwindow.addEventListener('scroll', () => { if (document.querySelector('.az-menu.open')) azCloseAllMenus(); }, { passive: true });\nwindow.addEventListener('resize', () => { if (document.querySelector('.az-menu.open')) azCloseAllMenus(); });\n\n// --- Clipboard Copy ---\nfunction copyTextToClipboard(text, customMsg) {\n  if (!text) return;\n  const successMsg = customMsg || 'کپی شد';\n  if (navigator.clipboard && window.isSecureContext) {\n    navigator.clipboard.writeText(text).then(() => showToast(successMsg, 'ok')).catch(() => fallbackCopy(text, successMsg));\n  } else fallbackCopy(text, successMsg);\n}\nfunction fallbackCopy(text, msg) {\n  const ta = document.createElement('textarea');\n  ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';\n  document.body.appendChild(ta); ta.focus(); ta.select();\n  try { document.execCommand('copy'); showToast(msg, 'ok'); } catch (_) { showToast('کپی نشد', 'bad'); }\n  document.body.removeChild(ta);\n}\nfunction bkFlashCopied(btn) {\n  if (!btn || btn.dataset.copying) return;\n  btn.dataset.copying = '1';\n  btn.classList.add('is-copied');\n  const sp = btn.querySelector('span');\n  const orig = sp ? sp.textContent : btn.textContent;\n  if (sp) sp.textContent = 'کپی شد'; else btn.textContent = 'کپی شد';\n  setTimeout(() => {\n    btn.classList.remove('is-copied');\n    if (sp) sp.textContent = orig; else btn.textContent = orig;\n    delete btn.dataset.copying;\n  }, 1350);\n}\n\n// --- Offline Local QR Code Modal ---\nfunction openQr(text, title) {\n  if (!text) return;\n  const modal = document.getElementById('qrModal');\n  const wrapper = document.getElementById('qrcodeWrapper');\n  const titleEl = document.getElementById('qrModalTitle');\n  if (!modal || !wrapper) return;\n  if (titleEl) titleEl.textContent = title || 'اسکن کد QR';\n  const svg = (window.BkQr && typeof window.BkQr.toSvg === 'function')\n    ? window.BkQr.toSvg(text, 240, '#08080A', '#FFFFFF') : '';\n  if (svg) {\n    wrapper.innerHTML = svg;\n  } else {\n    wrapper.innerHTML = '<div style=\"padding:16px;font-size:13px;color:var(--danger);text-align:center\">متن برای تولید کد QR طولانی است.</div>';\n  }\n  modal.classList.add('active');\n  setTimeout(() => document.getElementById('qrCloseBtn')?.focus(), 20);\n}\nfunction closeQr() { document.getElementById('qrModal')?.classList.remove('active'); }\ndocument.getElementById('qrCloseBtn')?.addEventListener('click', closeQr);\ndocument.getElementById('qrModal')?.addEventListener('click', (e) => { if (e.target.id === 'qrModal') closeQr(); });\n\n// --- Node Detail Modal ---\nconst ndState = { uri: '', singbox: '', clash: '', active: 'uri' };\nfunction renderNodeDetailTab(tab) {\n  ndState.active = tab;\n  document.querySelectorAll('#ndTabs .az-subtab').forEach((b) => b.classList.toggle('on', b.getAttribute('data-nd') === tab));\n  const code = document.getElementById('nodeDetailCode');\n  if (code) code.textContent = ndState[tab] || '// اطلاعات این فرمت برای این کانفیگ موجود نیست.';\n}\nfunction openNodeDetail(node) {\n  const modal = document.getElementById('nodeDetailModal');\n  if (!modal || !node) return;\n  const title = document.getElementById('nodeDetailTitle');\n  if (title) title.textContent = node.label || node.name || 'جزئیات کانفیگ';\n  ndState.uri = node.uri || '';\n  ndState.singbox = node.singboxJson || (node.custom ? '// کانفیگ دستی' : '');\n  ndState.clash = node.clash ? bkToYaml(node.clash, 0) : '// خروجی Clash ندارد.';\n  renderNodeDetailTab('uri');\n  modal.classList.add('active');\n}\nfunction closeNodeDetail() { document.getElementById('nodeDetailModal')?.classList.remove('active'); }\ndocument.getElementById('nodeDetailCloseBtn')?.addEventListener('click', closeNodeDetail);\ndocument.getElementById('nodeDetailModal')?.addEventListener('click', (e) => { if (e.target.id === 'nodeDetailModal') closeNodeDetail(); });\ndocument.getElementById('ndTabs')?.addEventListener('click', (e) => {\n  const b = e.target.closest('button[data-nd]');\n  if (b) renderNodeDetailTab(b.getAttribute('data-nd'));\n});\ndocument.getElementById('nodeDetailCopy')?.addEventListener('click', () => {\n  const v = ndState[ndState.active] || '';\n  if (v) copyTextToClipboard(v, 'محتوای ' + ndState.active.toUpperCase() + ' کپی شد');\n});\n\n// --- Rename Node Modal ---\nlet rnState = { key: '' };\nfunction openRenameNode(node) {\n  const modal = document.getElementById('renameNodeModal');\n  if (!modal || !node || !node.nodeKey) return;\n  rnState.key = node.nodeKey;\n  azSetText('rnNodeKey', node.nodeKey);\n  const inp = document.getElementById('rnNameInput');\n  if (inp) { inp.value = node.customName || ''; setTimeout(() => inp.focus(), 40); }\n  modal.classList.add('active');\n}\nfunction closeRenameNode() { document.getElementById('renameNodeModal')?.classList.remove('active'); }\ndocument.getElementById('rnCloseBtn')?.addEventListener('click', closeRenameNode);\ndocument.getElementById('renameNodeModal')?.addEventListener('click', (e) => { if (e.target.id === 'renameNodeModal') closeRenameNode(); });\nasync function saveRenameNode(nameVal) {\n  if (!rnState.key) return;\n  try {\n    await bkFetchJson(API_ROOT + '/api/nodes/rename', { method: 'POST', body: { key: rnState.key, name: nameVal } });\n    closeRenameNode();\n    showToast(nameVal ? 'نام کانفیگ ذخیره شد' : 'نام پیش‌فرض بازیابی شد', 'ok');\n    loadGateData();\n    if (window.__bkReloadBranding) window.__bkReloadBranding();\n  } catch (err) { showToast(err.message || 'ذخیره نام ناموفق بود', 'bad'); }\n}\ndocument.getElementById('rnSaveBtn')?.addEventListener('click', () => {\n  saveRenameNode((document.getElementById('rnNameInput')?.value || '').trim());\n});\ndocument.getElementById('rnResetBtn')?.addEventListener('click', () => saveRenameNode(''));\ndocument.getElementById('rnNameInput')?.addEventListener('keydown', (e) => {\n  if (e.key === 'Enter') { e.preventDefault(); saveRenameNode((e.target.value || '').trim()); }\n});\ndocument.addEventListener('keydown', (e) => {\n  if (e.key === 'Escape') { closeQr(); closeNodeDetail(); closeRenameNode(); }\n});\n\n// --- Density helper (dark-only panel) ---\nfunction bkApplyDensity(d) {\n  document.body.classList.toggle('az-compact', d === 'compact');\n  try { localStorage.setItem('bk.density', d === 'compact' ? 'compact' : 'comfortable'); } catch (_) {}\n}\ntry { if (localStorage.getItem('bk.density') === 'compact') bkApplyDensity('compact'); } catch (_) {}\n\n// --- Sticky Dirty Save Bar controller ---\nwindow.__bkDirty = (function () {\n  const state = { protocols: false, branding: false };\n  const bar = document.getElementById('azDirtyBar');\n  function activeScope() {\n    if (document.getElementById('viewProtocols')?.classList.contains('active')) return 'protocols';\n    if (document.getElementById('viewBranding')?.classList.contains('active')) return 'branding';\n    return '';\n  }\n  function isDirty(scope) {\n    return scope ? !!state[scope] : !!(state.protocols || state.branding);\n  }\n  function sync() {\n    if (!bar) return;\n    const sc = activeScope();\n    const open = !!(sc && state[sc]);\n    bar.classList.toggle('open', open);\n    bar.hidden = !open;\n  }\n  window.addEventListener('beforeunload', function (e) {\n    if (state.protocols || state.branding) { e.preventDefault(); e.returnValue = ''; }\n  });\n  document.getElementById('azDirtySave')?.addEventListener('click', () => {\n    const sc = activeScope();\n    if (sc === 'protocols') document.getElementById('azpSaveBtn')?.click();\n    else if (sc === 'branding') document.getElementById('azbSaveBtn')?.click();\n  });\n  document.getElementById('azDirtyDiscard')?.addEventListener('click', () => {\n    const sc = activeScope();\n    if (sc === 'protocols' && window.__bkReloadProtocols) { window.__bkReloadProtocols(); state.protocols = false; }\n    else if (sc === 'branding' && window.__bkReloadBranding) { window.__bkReloadBranding(); state.branding = false; }\n    sync();\n    showToast('تغییرات ذخیره نشده لغو شد', 'info');\n  });\n  return {\n    set(scope, on) { state[scope] = !!on; sync(); },\n    clear(scope) { state[scope] = false; sync(); },\n    isDirty,\n    activeScope,\n    sync\n  };\n})();\n\n// --- Dynamic Branding Applier (dark-only) ---\nwindow.__bkBrandName = 'AZ';\nwindow.__bkApplyBrand = function (b) {\n  if (!b || typeof b !== 'object') return;\n  const brand = b.brandName || 'AZ';\n  window.__bkBrandName = brand;\n  azSetText('azBrandName', brand + (brand.toLowerCase().includes('panel') ? '' : ' Panel'));\n  azSetText('homeBrandTitle', brand);\n  azSetText('azFootBrand', brand + (brand.toLowerCase().includes('panel') ? '' : ' Panel'));\n  if (b.panelTagline !== undefined) {\n    azSetText('azBrandTagline', b.panelTagline || 'مدیریت حرفه‌ای و بدون محدودیت');\n    azSetText('homeBrandSub', b.panelTagline || 'مدیریت حرفه‌ای و بدون محدودیت');\n    azSetText('azFootTagline', b.panelTagline || 'مدیریت حرفه‌ای و بدون محدودیت');\n  }\n  if (b.panelTitle) document.title = b.panelTitle;\n  const mark = document.getElementById('azBrandMark');\n  if (mark) {\n    if (b.logoUrl) {\n      mark.innerHTML = '<img src=\"' + escapeHtml(b.logoUrl) + '\" alt=\"' + escapeHtml(brand) + '\">';\n    } else if (b.logoText) {\n      mark.textContent = b.logoText;\n    } else {\n      mark.innerHTML = '<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3 5 6.8v6c0 4.3 2.9 7.2 7 8 4.1-.8 7-3.7 7-8v-6L12 3z\"/><path d=\"m9 12 2 2 4-4\"/></svg>';\n    }\n  }\n  try {\n    if (b.panelDefaultDensity && !localStorage.getItem('bk.density')) bkApplyDensity(b.panelDefaultDensity);\n  } catch (_) {}\n};\n\n// --- Dynamic Links for Logout & Backup ---\n(function wireStaticLinks() {\n  const logout = document.getElementById('azLogoutLink');\n  if (logout) logout.href = API_ROOT + '/logout';\n  const bkBtn = document.getElementById('azsBackupBtn');\n  if (bkBtn) bkBtn.href = API_ROOT + '/api/backup';\n  const topLive = document.getElementById('azTopLive');\n  if (topLive) topLive.addEventListener('click', () => { location.hash = '#/usage'; });\n  document.getElementById('homeNewUserBtn')?.addEventListener('click', () => {\n    location.hash = '#/users';\n    setTimeout(() => document.getElementById('azuNewBtn')?.click(), 90);\n  });\n})();\n\n// --- Global Copy / QR Delegation ---\ndocument.addEventListener('click', (e) => {\n  const btn = e.target.closest('button, a');\n  if (!btn) return;\n  const action = btn.getAttribute('data-action');\n  if (!action) return;\n  if (action === 'copy-input') {\n    const inp = document.getElementById(btn.getAttribute('data-target'));\n    if (inp) { copyTextToClipboard(inp.value, 'کپی شد'); bkFlashCopied(btn); }\n  } else if (action === 'qr-input') {\n    const inp = document.getElementById(btn.getAttribute('data-target'));\n    if (inp) openQr(inp.value, btn.getAttribute('data-title') || 'QR اشتراک');\n  } else if (action === 'copy-text') {\n    const raw = btn.getAttribute('data-text');\n    if (raw) { copyTextToClipboard(decodeURIComponent(raw), 'کپی شد'); bkFlashCopied(btn); }\n  } else if (action === 'qr-text') {\n    const raw = btn.getAttribute('data-text');\n    let title = btn.getAttribute('data-title') || 'اسکن کد QR';\n    try { title = decodeURIComponent(title); } catch (_) {}\n    if (raw) openQr(decodeURIComponent(raw), title);\n  }\n});\n\n// --- SPA Hash Router (with dedicated Settings sub-routes + sidebar accordion) ---\nconst BK_SETTINGS_META = {\n  brand:    { title: 'برند و متن',      crumb: 'تنظیمات · هویت برند، لوگو، متن‌ها و اعلان', desc: 'مشخصات برند، متن‌ها، لوگو و اعلان صفحه اشتراک کاربران.' },\n  naming:   { title: 'نام‌گذاری',       crumb: 'تنظیمات · قالب عنوان و نام زنده کانفیگ‌ها', desc: 'الگوی نام‌گذاری پروفایل و کانفیگ‌ها در کلاینت‌ها.' },\n  layout:   { title: 'چیدمان',          crumb: 'تنظیمات · تراکم پنل و ظاهر کارت‌های ساب', desc: 'تنظیم تراکم پنل، استایل کارت‌ها و رنگ تاکیدی صفحه اشتراک (تم تیره).' },\n  sections: { title: 'بخش‌ها',          crumb: 'تنظیمات · نمایش بخش‌ها و اپلیکیشن‌ها', desc: 'انتخاب بخش‌ها و اپلیکیشن‌های قابل نمایش در صفحه اشتراک.' },\n  security: { title: 'امنیت و بکاپ',    crumb: 'تنظیمات · رمز عبور، توکن مالک و پشتیبان', desc: 'تغییر رمز پنل، بازتولید توکن مالک و بازیابی تنظیمات.' }\n};\n\nconst BK_PAGES = {\n  home:      { view: 'viewHome',      title: 'خانه',               crumb: 'نمای کلی سرور و وضعیت سرویس' },\n  users:     { view: 'viewUsers',     title: 'کاربران',             crumb: 'ساخت، سهمیه، انقضای شمسی و قطع دسترسی' },\n  subs:      { view: 'viewSubs',      title: 'لینک‌های اشتراک',     crumb: 'دریافت لینک اشتراک برای کلاینت‌ها' },\n  nodes:     { view: 'viewNodes',     title: 'کانفیگ‌ها',           crumb: 'کپی، QR، تست و جزئیات کانفیگ‌های فعال' },\n  protocols: { view: 'viewProtocols', title: 'پروتکل‌ها و قدرت',    crumb: 'Reality، Fragment، TLS، DNS و آی‌پی تمیز' },\n  usage:     { view: 'viewUsage',     title: 'ترافیک',             crumb: 'آمار مصرف و نمودار ۲۴ ساعت گذشته' },\n  health:    { view: 'viewHealth',    title: 'سلامت و لاگ‌ها',       crumb: 'امتیاز کیفیت، منابع سرور و لاگ موتورها' }\n};\n\nfunction bkResolveRoute(rawHash) {\n  const clean = String(rawHash || '#/home').replace(/^#\\/?/, '').split('?')[0].toLowerCase();\n  if (clean.startsWith('settings/')) {\n    const sub = clean.split('/')[1];\n    if (BK_SETTINGS_META[sub]) return { page: 'settings', sub };\n    return { page: 'settings', sub: 'brand' };\n  }\n  if (['branding', 'brand', 'settings', 'theme', 'appearance'].includes(clean)) {\n    return { page: 'settings', sub: 'brand' };\n  }\n  if (clean === 'sub' || clean === 'subs') return { page: 'subs', sub: '' };\n  if (clean === 'node' || clean === 'nodes') return { page: 'nodes', sub: '' };\n  if (clean === 'traffic' || clean === 'usage') return { page: 'usage', sub: '' };\n  if (['protocol', 'protocols', 'config', 'tuning'].includes(clean)) return { page: 'protocols', sub: '' };\n  if (clean === 'user' || clean === 'users') return { page: 'users', sub: '' };\n  if (['health', 'status', 'quality', 'test', 'logs'].includes(clean)) return { page: 'health', sub: '' };\n  return { page: 'home', sub: '' };\n}\n\nconst BK_SETTINGS_OPEN_KEY = 'bk.settings.open';\nconst azSettingsAcc = document.getElementById('azSettingsAcc');\nconst azSettingsToggle = document.getElementById('azSettingsToggle');\n\nfunction setSettingsOpen(open, persist) {\n  if (!azSettingsAcc || !azSettingsToggle) return;\n  azSettingsAcc.classList.toggle('is-open', !!open);\n  azSettingsToggle.setAttribute('aria-expanded', open ? 'true' : 'false');\n  if (persist) { try { localStorage.setItem(BK_SETTINGS_OPEN_KEY, open ? '1' : '0'); } catch (_) {} }\n}\n\nazSettingsToggle?.addEventListener('click', (e) => {\n  e.stopPropagation();\n  if (document.body.classList.contains('az-folded') && window.innerWidth > 900) {\n    const on = azSettingsAcc.classList.toggle('is-flyout');\n    azSettingsToggle.setAttribute('aria-expanded', on ? 'true' : 'false');\n    return;\n  }\n  setSettingsOpen(!azSettingsAcc.classList.contains('is-open'), true);\n});\ndocument.addEventListener('click', (e) => {\n  if (azSettingsAcc && !azSettingsAcc.contains(e.target)) azSettingsAcc.classList.remove('is-flyout');\n});\n\nlet __azLastHash = window.location.hash || '#/home';\nlet __azIgnoreHash = false;\n\nfunction applyRoute() {\n  const route = bkResolveRoute(window.location.hash || '#/home');\n  document.querySelectorAll('.view-page').forEach((el) => el.classList.remove('active'));\n  document.querySelectorAll('[data-page]').forEach((el) => el.classList.remove('active'));\n  azSettingsAcc?.classList.remove('has-active');\n\n  if (route.page === 'settings') {\n    const v = document.getElementById('viewBranding');\n    if (v) v.classList.add('active');\n    const sm = BK_SETTINGS_META[route.sub];\n    azSetText('azPageTitle', sm.title);\n    azSetText('azPageCrumb', sm.crumb);\n    azSetText('azSettingsHeading', sm.title);\n    azSetText('azSettingsDesc', sm.desc);\n    document.querySelectorAll('#viewBranding .azb-pane').forEach((p) => {\n      p.classList.toggle('on', p.getAttribute('data-bpane') === route.sub);\n    });\n    document.querySelectorAll('[data-page=\"settings-' + route.sub + '\"]').forEach((el) => el.classList.add('active'));\n    azSettingsAcc?.classList.add('has-active');\n    setSettingsOpen(true, true);\n    const showFormBtns = route.sub !== 'security';\n    const saveB = document.getElementById('azbSaveBtn');\n    const resetB = document.getElementById('azbResetBtn');\n    if (saveB) saveB.hidden = !showFormBtns;\n    if (resetB) resetB.hidden = !showFormBtns;\n  } else {\n    const meta = BK_PAGES[route.page];\n    const v = document.getElementById(meta.view);\n    if (v) v.classList.add('active');\n    azSetText('azPageTitle', meta.title);\n    azSetText('azPageCrumb', meta.crumb);\n    document.querySelectorAll('[data-page=\"' + route.page + '\"]').forEach((el) => el.classList.add('active'));\n    try {\n      if (localStorage.getItem(BK_SETTINGS_OPEN_KEY) === '1') setSettingsOpen(true, false);\n    } catch (_) {}\n  }\n\n  __azLastHash = window.location.hash || '#/home';\n  if (window.__bkDirty) window.__bkDirty.sync();\n  azSettingsAcc?.classList.remove('is-flyout');\n  closeDrawer();\n  window.scrollTo({ top: 0, behavior: 'auto' });\n}\n\nwindow.addEventListener('hashchange', async () => {\n  if (__azIgnoreHash) { __azIgnoreHash = false; return; }\n  const prevRoute = bkResolveRoute(__azLastHash);\n  const nextRoute = bkResolveRoute(window.location.hash);\n  // Allow moving between settings sub-routes without losing unsaved edits!\n  const stayingInSettings = prevRoute.page === 'settings' && nextRoute.page === 'settings';\n  if (!stayingInSettings && window.__bkDirty) {\n    const leavingDirtyProtocols = prevRoute.page === 'protocols' && window.__bkDirty.isDirty('protocols');\n    const leavingDirtyBranding = prevRoute.page === 'settings' && window.__bkDirty.isDirty('branding');\n    if (leavingDirtyProtocols || leavingDirtyBranding) {\n      const targetHash = window.location.hash;\n      const ok = await azConfirm({\n        title: 'تغییرات ذخیره نشده',\n        message: 'تغییراتی در این بخش دارید که هنوز ذخیره نشده‌اند. خارج می‌شوید؟',\n        okText: 'خروج بدون ذخیره',\n        cancelText: 'ماندن',\n        danger: true\n      });\n      if (!ok) {\n        __azIgnoreHash = true;\n        window.location.hash = __azLastHash;\n        return;\n      }\n      if (leavingDirtyProtocols) window.__bkDirty.clear('protocols');\n      if (leavingDirtyBranding) window.__bkDirty.clear('branding');\n      if (window.location.hash !== targetHash) { __azIgnoreHash = true; window.location.hash = targetHash; }\n    }\n  }\n  applyRoute();\n});\n\n// --- Drawer & Rail Folding ---\nconst azBurgerBtn = document.getElementById('azBurgerBtn');\nconst azSideScrim = document.getElementById('azSideScrim');\nconst azFoldBtn = document.getElementById('azFoldBtn');\n\nfunction openDrawer() {\n  document.body.classList.add('az-drawer-open');\n  azBurgerBtn?.setAttribute('aria-expanded', 'true');\n  if (azSideScrim) azSideScrim.hidden = false;\n}\nfunction closeDrawer() {\n  if (!document.body.classList.contains('az-drawer-open')) return;\n  document.body.classList.remove('az-drawer-open');\n  azBurgerBtn?.setAttribute('aria-expanded', 'false');\n  if (azSideScrim) azSideScrim.hidden = true;\n}\nazBurgerBtn?.addEventListener('click', (e) => {\n  e.stopPropagation();\n  document.body.classList.contains('az-drawer-open') ? closeDrawer() : openDrawer();\n});\nazSideScrim?.addEventListener('click', closeDrawer);\ndocument.querySelectorAll('.az-side [data-page]').forEach((el) => el.addEventListener('click', closeDrawer));\ndocument.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });\n\nconst BK_FOLD_KEY = 'bk.side.folded';\nfunction applyFold(folded) {\n  document.body.classList.toggle('az-folded', !!folded);\n  azFoldBtn?.setAttribute('aria-expanded', folded ? 'false' : 'true');\n  azFoldBtn?.setAttribute('aria-label', folded ? 'باز کردن منو' : 'جمع کردن منو');\n  azFoldBtn?.setAttribute('title', folded ? 'باز کردن منو' : 'جمع کردن منو');\n}\ntry { if (localStorage.getItem(BK_FOLD_KEY) === '1') applyFold(true); } catch (_) {}\nazFoldBtn?.addEventListener('click', () => {\n  const folded = !document.body.classList.contains('az-folded');\n  applyFold(folded);\n  try { localStorage.setItem(BK_FOLD_KEY, folded ? '1' : '0'); } catch (_) {}\n});\n\ndocument.addEventListener('keydown', (e) => {\n  if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;\n  const tag = (document.activeElement?.tagName || '').toLowerCase();\n  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;\n  e.preventDefault();\n  if (document.getElementById('viewUsers')?.classList.contains('active')) document.getElementById('azuSearch')?.focus();\n  else if (document.getElementById('viewNodes')?.classList.contains('active')) document.getElementById('azNodeSearch')?.focus();\n});\n\n// --- Shell Bridge ---\nwindow.__bkShell = {\n  setHealth(ok, text) {\n    const box = document.getElementById('azSideHealth');\n    if (!box) return;\n    box.classList.toggle('is-bad', !ok);\n    const dot = box.querySelector('.az-dot');\n    if (dot) { dot.classList.toggle('ok', ok); dot.classList.toggle('bad', !ok); }\n    const t = box.querySelector('.az-side-healthtext');\n    if (t) t.textContent = text;\n  },\n  setNodes(n) { azSetText('azNavNodes', faNum(n)); azSetText('homeNodeCount', faNum(n)); },\n  setUsers(info) { azSetText('azNavUsers', faNum(info.total || 0)); azSetText('homeActiveUsers', faNum(info.active || 0)); },\n  setLive(up, down) {\n    const on = (Number(up) || 0) + (Number(down) || 0) > 0;\n    const pill = document.getElementById('azTopLive');\n    if (pill) {\n      const d = pill.querySelector('.az-dot');\n      if (d) { d.classList.toggle('ok', on); d.classList.toggle('idle', !on); }\n    }\n    azSetText('azTopUp', azFmtRate(up));\n    azSetText('azTopDown', azFmtRate(down));\n  },\n  setToday(bytes) { azSetText('homeUsedToday', bkFmtBytes(bytes)); },\n  setAlerts(items) {\n    azSetText('homeAlerts', faNum(items ? items.length : 0));\n  },\n  renderHomeAttention(users) {\n    const box = document.getElementById('homeAttnList');\n    if (!box) return;\n    const list = (Array.isArray(users) ? users : []).filter((u) => {\n      if (!u.enabled || u.expired || u.overQuota) return true;\n      if (typeof u.daysLeft === 'number' && u.daysLeft <= 7) return true;\n      if (u.quotaBytes > 0 && (u.percent || 0) >= 80) return true;\n      return false;\n    }).slice(0, 6);\n    if (!list.length) {\n      box.innerHTML = '<div class=\"az-empty\" style=\"padding:20px\">همه اشتراک‌ها در وضعیت عادی هستند.</div>';\n      return;\n    }\n    box.innerHTML = list.map((u) => {\n      let cls = 'warn', lbl = 'نیاز به بررسی', reason = '';\n      if (!u.enabled) { cls = 'off'; lbl = 'مسدود'; reason = 'دسترسی غیرفعال شده است'; }\n      else if (u.expired) { cls = 'bad'; lbl = 'منقضی'; reason = 'مهلت اشتراک به پایان رسیده'; }\n      else if (u.overQuota) { cls = 'bad'; lbl = 'اتمام حجم'; reason = 'سقف ترافیک پر شده است'; }\n      else if (u.quotaBytes > 0 && u.percent >= 80 && typeof u.daysLeft === 'number' && u.daysLeft <= 7) {\n        cls = 'warn'; lbl = 'هشدار'; reason = faNum(Math.round(u.percent)) + '٪ مصرف · ' + faNum(u.daysLeft) + ' روز مانده';\n      } else if (u.quotaBytes > 0 && u.percent >= 80) {\n        cls = 'warn'; lbl = 'بالای ۸۰٪'; reason = faNum(Math.round(u.percent)) + '٪ حجم مصرف شده';\n      } else {\n        cls = 'warn'; lbl = 'نزدیک انقضا'; reason = faNum(u.daysLeft) + ' روز باقی مانده';\n      }\n      return '<div class=\"az-attn-row\">' +\n        '<div class=\"az-attn-main\">' +\n          '<span class=\"az-badge ' + cls + '\"><span class=\"az-dot ' + (cls === 'bad' ? 'bad' : (cls === 'off' ? 'idle' : 'warn')) + '\"></span>' + lbl + '</span>' +\n          '<div><div class=\"az-attn-name\">' + escapeHtml(u.name) + '</div><div class=\"az-attn-meta\">' + escapeHtml(reason) + '</div></div>' +\n        '</div>' +\n        '<div class=\"az-head-btns\">' +\n          '<button type=\"button\" class=\"az-btn az-btn--secondary az-btn--xs\" data-home-renew=\"' + escapeHtml(u.id) + '\"><bdi dir=\"ltr\">+۳۰</bdi> روز</button>' +\n          '<a href=\"#/users\" class=\"az-btn az-btn--ghost az-btn--xs\" data-page=\"users\">مشاهده</a>' +\n        '</div>' +\n      '</div>';\n    }).join('');\n  }\n};\n\ndocument.getElementById('homeAttnList')?.addEventListener('click', async (e) => {\n  const b = e.target.closest('button[data-home-renew]');\n  if (!b) return;\n  b.disabled = true;\n  try {\n    await bkFetchJson(API_ROOT + '/api/users/update', { method: 'POST', body: { id: b.getAttribute('data-home-renew'), extendDays: 30 } });\n    showToast('اشتراک ۳۰ روز تمدید شد', 'ok');\n    if (window.__bkReloadUsers) window.__bkReloadUsers();\n  } catch (err) {\n    showToast(err.message || 'تمدید ناموفق بود', 'bad');\n  }\n  b.disabled = false;\n});\n\n// --- Node List Renderer ---\nwindow.__bkNodesRaw = [];\nfunction renderNodes(nodes, locationStr) {\n  const container = document.getElementById('nodesContainer');\n  if (!container) return;\n  const decodeName = (s) => {\n    const v = String(s == null ? '' : s);\n    if (!/%[0-9A-Fa-f]{2}/.test(v)) return v;\n    try { return decodeURIComponent(v); } catch (_) { return v; }\n  };\n  const activeNodes = (nodes || []).filter((n) => {\n    if (!n || !n.uri) return false;\n    const t = String(n.type || '').toLowerCase();\n    return n.custom || (!t.includes('hy2') && !t.includes('hysteria'));\n  });\n  window.__bkNodesRaw = activeNodes;\n  const bkTok = (gateData && gateData.subToken) ? '?token=' + encodeURIComponent(gateData.subToken) : '';\n\n  if (activeNodes.length === 0) {\n    container.innerHTML = '<div class=\"no-nodes-msg\"><p>کانفیگ فعالی پیدا نشد.</p></div>';\n    azSetText('nodesCount', '۰');\n    return;\n  }\n\n  let html = '';\n  activeNodes.forEach((node, idx) => {\n    const rawUri = node.uri;\n    const name = decodeName(node.name) || (window.__bkBrandName + ' - ' + (idx + 1));\n    const lt = String(node.type || '').toLowerCase();\n\n    let protoLabel = 'VLESS', protoClass = 'badge-proto-vless';\n    const tags = [];\n    if (lt.includes('vmess')) { protoLabel = 'VMess'; protoClass = 'badge-proto-vmess'; tags.push('VMESS'); }\n    else if (lt.includes('trojan')) { protoLabel = 'Trojan'; protoClass = 'badge-proto-trojan'; tags.push('TROJAN'); }\n    else if (lt.includes('shadowsocks') || /^ss(-|$)/.test(lt)) { protoLabel = 'SS'; tags.push('SS'); }\n    else if (lt.includes('wireguard') || /^wg/.test(lt)) { protoLabel = 'WireGuard'; tags.push('WG'); }\n    else if (lt.includes('tuic')) { protoLabel = 'TUIC'; tags.push('TUIC'); }\n    else tags.push('VLESS');\n\n    let transportBadge = '';\n    if (lt.includes('ws')) { transportBadge = '<span class=\"node-badge-tag\">WS</span>'; tags.push('WS'); }\n    else if (lt.includes('grpc')) { transportBadge = '<span class=\"node-badge-tag\">gRPC</span>'; tags.push('GRPC'); }\n    else if (lt.includes('xhttp')) { transportBadge = '<span class=\"node-badge-tag\">XHTTP</span>'; tags.push('XHTTP'); }\n\n    let secBadge = '';\n    if (lt.includes('reality')) { secBadge = '<span class=\"node-badge-tag badge-reality\">Reality</span>'; tags.push('REALITY'); }\n    else if (lt.includes('tls') || lt.includes('shadowtls')) { secBadge = '<span class=\"node-badge-tag\">TLS</span>'; tags.push('TLS'); }\n\n    if (node.custom) { secBadge += '<span class=\"node-badge-tag\">دستی</span>'; tags.push('CUSTOM'); }\n    if (node.cleanHost) secBadge += '<span class=\"node-badge-tag\">CDN</span>';\n\n    let latHtml = '<span class=\"az-node-lat\" id=\"azNodeLat-' + idx + '\" hidden></span>';\n    if (node.probe) {\n      if (node.probe.ok) {\n        const tone = node.probe.ms < 400 ? 'ok' : (node.probe.ms < 900 ? 'warn' : 'bad');\n        latHtml = '<span class=\"az-node-lat ' + tone + '\" id=\"azNodeLat-' + idx + '\" dir=\"ltr\">' + faNum(node.probe.ms) + ' ms</span>';\n      } else {\n        latHtml = '<span class=\"az-node-lat bad\" id=\"azNodeLat-' + idx + '\" title=\"' + escapeHtml(node.probe.error || '') + '\">خطا</span>';\n      }\n    }\n\n    const encodedUri = encodeURIComponent(rawUri);\n    const encodedTitle = encodeURIComponent(name);\n\n    html +=\n      '<div class=\"node-item-card\" data-idx=\"' + idx + '\" data-proto=\"' + tags.join(' ') + '\">' +\n        '<div class=\"node-card-header\">' +\n          '<div class=\"node-card-title-group\">' +\n            '<span class=\"proto-badge ' + (node.custom ? 'badge-proto-custom' : protoClass) + '\">' + escapeHtml(protoLabel) + '</span>' +\n            '<h4 class=\"node-remark-title\" title=\"' + escapeHtml(name) + '\"><bdi dir=\"auto\">' + escapeHtml(name) + '</bdi></h4>' +\n          '</div>' +\n          '<div class=\"node-badges-group\">' + latHtml + transportBadge + secBadge + '</div>' +\n        '</div>' +\n        '<div class=\"node-location-tag\">' +\n          '<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" class=\"loc-icon\" aria-hidden=\"true\"><path d=\"M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/></svg>' +\n          '<span>' + escapeHtml(locationStr || 'سرور جهانی') + '</span>' +\n        '</div>' +\n        (node.note ? '<div class=\"node-location-tag\">' + escapeHtml(node.note) + '</div>' : '') +\n        '<input type=\"text\" class=\"node-uri-input\" readonly value=\"' + escapeHtml(rawUri) + '\" onclick=\"this.select();\" aria-label=\"لینک کانفیگ\">' +\n        '<div class=\"node-actions-row\">' +\n          '<button type=\"button\" class=\"btn-node-copy\" data-action=\"copy-text\" data-text=\"' + encodedUri + '\"><span>کپی</span></button>' +\n          '<button type=\"button\" class=\"btn-node-qr\" data-action=\"qr-text\" data-text=\"' + encodedUri + '\" data-title=\"' + encodedTitle + '\"><span>QR</span></button>' +\n          '<button type=\"button\" class=\"btn-node-qr\" data-node-act=\"test\" data-idx=\"' + idx + '\"><span>تست</span></button>' +\n          (node.custom ? '' : '<button type=\"button\" class=\"btn-node-qr\" data-node-act=\"rename\" data-idx=\"' + idx + '\"><span>نام</span></button>') +\n          '<button type=\"button\" class=\"btn-node-qr\" data-node-act=\"detail\" data-idx=\"' + idx + '\"><span>جزئیات</span></button>' +\n          (node.wgConf ? '<a href=\"' + API_ROOT + '/wg.conf' + bkTok + '\" download=\"wg0.conf\" class=\"btn-node-dl\"><span>.conf</span></a>' : '') +\n        '</div>' +\n      '</div>';\n  });\n\n  container.innerHTML = html;\n  window.__bkNodes = activeNodes.map((n) => ({ uri: n.uri, name: decodeName(n.name) }));\n  azSetText('nodesCount', faNum(activeNodes.length));\n\n  if (!container.dataset.ndWired) {\n    container.dataset.ndWired = '1';\n    container.addEventListener('click', async (e) => {\n      const b = e.target.closest('button[data-node-act]');\n      if (!b) return;\n      const idx = parseInt(b.getAttribute('data-idx'), 10);\n      const node = window.__bkNodesRaw[idx];\n      if (!node) return;\n      const act = b.getAttribute('data-node-act');\n      if (act === 'detail') { openNodeDetail(node); return; }\n      if (act === 'rename') { openRenameNode(node); return; }\n      if (act === 'test') {\n        const latEl = document.getElementById('azNodeLat-' + idx);\n        b.disabled = true;\n        if (latEl) { latEl.hidden = false; latEl.className = 'az-node-lat'; latEl.textContent = '…'; }\n        try {\n          const d = await bkFetchJson(API_ROOT + '/api/nodes/test-one', { body: { name: node.name, origName: node.origName || '', key: node.nodeKey || '' } });\n          const r = d && d.result;\n          if (r && r.skipped) {\n            if (latEl) { latEl.textContent = 'رد شده'; latEl.className = 'az-node-lat'; }\n            showToast(r.error || 'این کانفیگ تست‌پذیر نیست', 'info');\n          } else if (r && r.ok) {\n            const tone = r.ms < 400 ? 'ok' : (r.ms < 900 ? 'warn' : 'bad');\n            if (latEl) { latEl.textContent = faNum(r.ms) + ' ms'; latEl.className = 'az-node-lat ' + tone; }\n            showToast('متصل شد (' + faNum(r.ms) + ' ms)', 'ok');\n          } else {\n            if (latEl) { latEl.textContent = 'خطا'; latEl.className = 'az-node-lat bad'; }\n            showToast((r && r.error) || 'اتصال ناموفق بود', 'bad');\n          }\n        } catch (err) {\n          if (latEl) { latEl.textContent = 'خطا'; latEl.className = 'az-node-lat bad'; }\n          showToast(err.message || 'تست ناموفق بود', 'bad');\n        }\n        b.disabled = false;\n      }\n    });\n  }\n\n  const copyBtn = document.getElementById('btnCopyAllNodes');\n  if (copyBtn && !copyBtn.dataset.wired) {\n    copyBtn.dataset.wired = '1';\n    copyBtn.addEventListener('click', () => {\n      const all = (window.__bkNodes || []).map((n) => n.uri).join('\\n');\n      if (!all) { showToast('کانفیگی برای کپی وجود ندارد', 'warn'); return; }\n      copyTextToClipboard(all, 'همه ' + faNum(window.__bkNodes.length) + ' کانفیگ کپی شد');\n    });\n  }\n  const expBtn = document.getElementById('btnExportNodes');\n  if (expBtn && !expBtn.dataset.wired) {\n    expBtn.dataset.wired = '1';\n    expBtn.addEventListener('click', () => {\n      const list = window.__bkNodes || [];\n      if (!list.length) { showToast('کانفیگی برای خروجی وجود ندارد', 'warn'); return; }\n      const body = ['# ' + window.__bkBrandName + ' Panel — ' + list.length + ' configs', ''].concat(list.map((n) => n.uri)).join('\\n');\n      const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });\n      const a = document.createElement('a');\n      a.href = URL.createObjectURL(blob);\n      a.download = 'az-configs-' + new Date().toISOString().slice(0, 10) + '.txt';\n      document.body.appendChild(a); a.click(); document.body.removeChild(a);\n      setTimeout(() => URL.revokeObjectURL(a.href), 4000);\n      showToast('فایل خروجی دانلود شد', 'ok');\n    });\n  }\n}\n\n// --- Load Gate Data from /health ---\nasync function loadGateData() {\n  try {\n    const res = await fetch('/health', { cache: 'no-store', credentials: 'same-origin' });\n    if (bkCheck401(res)) return;\n    if (!res.ok) throw new Error('HTTP ' + res.status);\n    const data = await res.json();\n    gateData = data;\n    if (data.branding) window.__bkApplyBrand(data.branding);\n\n    const pubPort = data.linkPort || data.publicPort || window.location.port || '443';\n    const serverHost = data.domain || data.host || window.location.hostname;\n    const locationStr = data.location || 'سرور جهانی';\n    const uptimeStr = bkFmtUptime(data.uptime);\n\n    azSetText('homeLocation', locationStr);\n    azSetText('homePort', pubPort);\n    azSetText('homeUptime', uptimeStr);\n    azSetText('statLocation', locationStr);\n    azSetText('statPort', pubPort);\n    azSetText('statHost', serverHost);\n    azSetText('statUptime', uptimeStr);\n    azSetText('nodesLocation', locationStr);\n\n    if (data.system && data.system.mem) {\n      const pct = Math.min(100, Math.max(0, Number(data.system.mem.pct) || 0));\n      azSetText('homeRam', faNum(pct) + '٪');\n      azSetText('azSideRamPct', faNum(pct) + '٪');\n      const sBar = document.getElementById('azSideRamBar');\n      if (sBar) {\n        sBar.className = 'az-mini-bar' + (pct >= 85 ? ' bad' : (pct >= 70 ? ' warn' : ''));\n        const fill = sBar.querySelector('i');\n        if (fill) fill.style.width = pct + '%';\n      }\n    }\n\n    const engines = [];\n    if (data.engines?.singbox) engines.push('sing-box');\n    if (data.engines?.xray) engines.push('xray');\n    if (data.engines?.argo) engines.push('argo');\n    const engText = engines.length ? engines.join(' + ') : 'در حال راه‌اندازی';\n    azSetText('statEngines', engText);\n    azSetText('homeEngines', engText);\n    azSetText('nodesEngines', engText);\n    azSetText('homeStatusText', (engines.length ? 'سرویس آنلاین است' : 'در حال بررسی موتورها'));\n    if (window.__bkShell) window.__bkShell.setHealth(engines.length > 0, (engines.length ? 'آنلاین · ' + faNum(engines.length) + ' موتور' : 'بدون موتور'));\n\n    let activeProto = (data.forceHttps || data.isEdgeHost || window.location.protocol === 'https:') ? 'https:' : 'http:';\n    const updateSubscriptionUrls = (proto) => {\n      let origin;\n      if (data.publicBaseUrl && typeof data.publicBaseUrl === 'string' && data.publicBaseUrl.trim()) {\n        origin = data.publicBaseUrl.trim().replace(/\\/+$/, '');\n      } else if (data.subBase && typeof data.subBase === 'string' && data.subBase.trim()) {\n        origin = data.subBase.trim().replace(/\\/+$/, '');\n      } else {\n        const isDefaultPort = !window.location.port || window.location.port === '80' || window.location.port === '443';\n        const hostPort = (data.isEdgeHost || isDefaultPort) ? window.location.hostname : (window.location.hostname + ':' + window.location.port);\n        if (proto === 'https:') {\n          if (data.domain && data.isEdgeHost) origin = data.domain.startsWith('http') ? data.domain : ('https://' + data.domain);\n          else if (window.location.protocol === 'https:') origin = window.location.origin;\n          else origin = 'https://' + hostPort;\n        } else {\n          origin = 'http://' + hostPort;\n        }\n      }\n      const bkTok = (data && data.subToken) ? encodeURIComponent(data.subToken) : '';\n      const bkQ = (u, extra) => {\n        const parts = [];\n        if (extra) parts.push(extra);\n        if (bkTok) parts.push('token=' + bkTok);\n        return parts.length ? u + (u.indexOf('?') >= 0 ? '&' : '?') + parts.join('&') : u;\n      };\n      const compatSubUrl = bkQ(origin + API_ROOT + '/base64');\n      const fullSubUrl   = bkQ(origin + API_ROOT + '/base64', 'compat=full');\n      const xrayUrl      = bkQ(origin + API_ROOT + '/xray');\n      const clashUrl     = bkQ(origin + API_ROOT + '/clash');\n      const sbUrl        = bkQ(origin + API_ROOT + '/sb/raw');\n      const wgConfUrl    = bkQ(origin + API_ROOT + '/wg.conf');\n      __bkXrayUrl = xrayUrl;\n\n      const setV = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };\n      const setH = (id, h) => { const el = document.getElementById(id); if (el) el.href = h; };\n      setV('urlSubCompat', compatSubUrl);\n      setV('urlXray', xrayUrl);\n      setV('urlClash', clashUrl);\n      setV('urlSb', sbUrl);\n      setV('urlSubFull', fullSubUrl);\n      setV('urlWgConf', wgConfUrl);\n\n      setH('dlSubCompat', bkQ(origin + API_ROOT + '/base64', 'download=1'));\n      setH('dlXray', bkQ(origin + API_ROOT + '/xray', 'download=1'));\n      setH('dlClash', bkQ(origin + API_ROOT + '/clash', 'download=1'));\n      setH('dlSb', bkQ(origin + API_ROOT + '/sb/raw', 'download=1'));\n      setH('btnDownloadWg', wgConfUrl);\n\n      const ownerBtn = document.getElementById('btnOpenOwnerPage');\n      if (ownerBtn) {\n        if (data.ownerToken) { ownerBtn.href = origin + '/u/' + encodeURIComponent(data.ownerToken); ownerBtn.hidden = false; }\n        else ownerBtn.hidden = true;\n      }\n\n      const wgRow = document.getElementById('subRowWg');\n      if (wgRow) wgRow.hidden = !(data.nodes || []).some((n) => n && n.wgConf);\n\n      const compatBadge = document.getElementById('compatBadge');\n      if (compatBadge) compatBadge.textContent = (proto === 'https:') ? 'HTTPS' : 'HTTP';\n    };\n\n    updateSubscriptionUrls(activeProto);\n    const btnProtoHttp = document.getElementById('btnProtoHttp');\n    const btnProtoHttps = document.getElementById('btnProtoHttps');\n    if (btnProtoHttp && btnProtoHttps) {\n      btnProtoHttp.classList.toggle('active', activeProto === 'http:');\n      btnProtoHttps.classList.toggle('active', activeProto === 'https:');\n      btnProtoHttp.onclick = () => {\n        activeProto = 'http:'; btnProtoHttp.classList.add('active'); btnProtoHttps.classList.remove('active');\n        updateSubscriptionUrls('http:'); showToast('حالت HTTP فعال شد', 'info');\n      };\n      btnProtoHttps.onclick = () => {\n        activeProto = 'https:'; btnProtoHttps.classList.add('active'); btnProtoHttp.classList.remove('active');\n        updateSubscriptionUrls('https:'); showToast('حالت HTTPS فعال شد', 'info');\n      };\n    }\n\n    renderNodes(data.nodes, locationStr);\n    if (window.__bkShell) window.__bkShell.setNodes((data.nodes || []).filter((n) => n && n.uri).length);\n  } catch (err) {\n    console.error('Failed to load gate status:', err);\n    if (window.__bkShell) window.__bkShell.setHealth(false, 'اتصال قطع');\n    const c = document.getElementById('nodesContainer');\n    if (c && !c.querySelector('.node-item-card')) {\n      c.innerHTML = '<div class=\"az-error-state\"><p>اتصال به سرور برقرار نشد.</p></div>';\n    }\n  }\n}\nwindow.__bkReloadGate = loadGateData;\n\ndocument.addEventListener('DOMContentLoaded', () => {\n  applyRoute();\n  loadGateData();\n  setInterval(() => { if (document.visibilityState === 'visible') loadGateData(); }, 30000);\n});\n\n// --- Traffic Usage View (mint download + violet upload) ---\n(function () {\n  const $ = (id) => document.getElementById(id);\n  if (!$('viewUsage')) return;\n  const API = API_ROOT + '/api/traffic';\n  const NAMES = {\n    'REALITY': 'VLESS Reality',\n    'ShadowTLS-VLESS': 'ShadowTLS VLESS',\n    'VLESS-WS': 'VLESS WS', 'VMess-WS': 'VMess WS', 'Trojan-WS': 'Trojan WS',\n    'VLESS-XHTTP': 'VLESS XHTTP',\n    'VLESS-gRPC': 'VLESS gRPC', 'Shadowsocks-WS': 'Shadowsocks WS', 'Other': 'سایر'\n  };\n  const fmt = (b) => {\n    b = Number(b) || 0; const neg = b < 0; b = Math.abs(b);\n    const u = ['بایت', 'کیلوبایت', 'مگابایت', 'گیگابایت', 'ترابایت']; let i = 0;\n    while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }\n    return faNum((neg ? '-' : '') + (i === 0 ? b.toFixed(0) : b.toFixed(b >= 100 ? 0 : b >= 10 ? 1 : 2))) + ' ' + u[i];\n  };\n  const set = (id, v) => { const el = $(id); if (el && el.textContent !== v) el.textContent = v; };\n  const tot = (e) => e ? (e.up || 0) + (e.down || 0) : 0;\n  let timer = null;\n\n  function navDots(level) {\n    document.querySelectorAll('[data-page=\"usage\"]').forEach((a) => {\n      let d = a.querySelector('.bku-nav-dot');\n      if (level === 'warn' || level === 'over') {\n        if (!d) { d = document.createElement('span'); d.className = 'bku-nav-dot'; (a.querySelector('span') || a).appendChild(d); }\n        d.classList.toggle('over', level === 'over');\n      } else if (d) d.remove();\n    });\n  }\n  function render(d) {\n    if (!d || !d.ok) return;\n    try { if (window.__bkChart) window.__bkChart(d.series); } catch (_) {}\n    set('bkuLiveUp', azFmtRate(d.live.upBps) + '/s'); set('bkuLiveDown', azFmtRate(d.live.downBps) + '/s');\n    if (window.__bkShell) { window.__bkShell.setLive(d.live.upBps, d.live.downBps); window.__bkShell.setToday(d.day.total); }\n    set('bkuDayTotal', fmt(d.day.total)); set('bkuDayUp', fmt(d.day.up)); set('bkuDayDown', fmt(d.day.down));\n    set('bkuMonthTotal', fmt(d.month.used)); set('bkuMonthUp', fmt(d.month.up)); set('bkuMonthDown', fmt(d.month.down));\n    set('bkuMonthKey', '(' + faNum(d.month.key) + ')');\n    set('bkuAllTotal', fmt(d.allTime.total)); set('bkuAllUp', fmt(d.allTime.up)); set('bkuAllDown', fmt(d.allTime.down));\n    const coreKeys = ['REALITY', 'VLESS-WS', 'VMess-WS', 'Trojan-WS', 'VLESS-XHTTP'];\n    const rows = (d.keys || []).filter((k) => coreKeys.indexOf(k) >= 0 || tot(d.allTime.per[k]) > 0 || (d.active[k] || 0) > 0);\n    let html = '';\n    const monthSum = Math.max(1, Number(d.month.total) || 1);\n    rows.forEach((k, idx) => {\n      const m = d.month.per[k] || {}; const a = d.active[k] || 0;\n      const pct = Math.min(100, Math.round((tot(m) / monthSum) * 100));\n      const dotCls = idx % 2 === 0 ? 'bku-dot is-dl' : 'bku-dot';\n      const barCol = idx % 2 === 0 ? 'var(--accent)' : 'var(--accent-2)';\n      html += '<tr><td><span class=\"' + dotCls + '\"></span><bdi dir=\"ltr\">' + escapeHtml(NAMES[k] || k) + '</bdi><span class=\"bku-share\"><i style=\"width:' + pct + '%;background:' + barCol + '\"></i></span></td>' +\n        '<td><span class=\"bku-pill' + (a ? ' on' : '') + '\">' + faNum(a) + '</span></td>' +\n        '<td>' + fmt(tot(d.day.per[k])) + '</td><td>' + fmt(m.up) + '</td><td>' + fmt(m.down) + '</td><td>' + fmt(tot(m)) + '</td><td>' + fmt(tot(d.allTime.per[k])) + '</td></tr>';\n    });\n    const rb = $('bkuRows'); if (rb && rb.innerHTML !== html) rb.innerHTML = html;\n    let foot = '<tr><td>جمع</td><td></td><td>' + fmt(d.day.total) + '</td><td>' + fmt(d.month.up) + '</td><td>' + fmt(d.month.down) + '</td><td>' + fmt(d.month.total) + '</td><td>' + fmt(d.allTime.total) + '</td></tr>';\n    if (d.month.baseBytes) foot += '<tr><td colspan=\"5\">اصلاح همگام‌سازی‌شده با میزبان</td><td>' + fmt(d.month.baseBytes) + '</td><td></td></tr>';\n    const fb = $('bkuFoot'); if (fb && fb.innerHTML !== foot) fb.innerHTML = foot;\n\n    const box = $('bkuLimit');\n    if (d.limit) {\n      box.hidden = false;\n      const pct = Math.max(0, d.limit.pct);\n      box.classList.toggle('is-warn', d.limit.level === 'warn');\n      box.classList.toggle('is-over', d.limit.level === 'over');\n      set('bkuLimitText', fmt(d.limit.used) + ' از ' + fmt(d.limit.bytes) + ' این ماه');\n      set('bkuLimitPct', faNum(pct.toFixed(1)) + '٪');\n      $('bkuBar').style.width = Math.min(100, pct).toFixed(2) + '%';\n      set('bkuLimitMsg', d.limit.level === 'over' ? 'به سقف تخمینی رسیده‌اید.' : d.limit.level === 'warn' ? 'بیش از ۸۰٪ مصرف شده — ' + fmt(d.limit.remaining) + ' مانده.' : fmt(d.limit.remaining) + ' باقی مانده.');\n      navDots(d.limit.level);\n    } else { box.hidden = true; navDots('ok'); }\n    const resets = new Date(d.month.resetsAt);\n    set('bkuMeta', 'شمارش از ' + new Date(d.since).toLocaleString('fa-IR') + ' · ریست ماه: ' + resets.toUTCString().replace(' GMT', ' UTC'));\n  }\n  async function load() {\n    try { render(await bkFetchJson(API)); } catch (_) {}\n  }\n  async function post(path, body) {\n    render(await bkFetchJson(API + path, { method: 'POST', body: body || {} }));\n  }\n  const isActive = () => $('viewUsage').classList.contains('active') && document.visibilityState === 'visible';\n  function schedule() { clearTimeout(timer); timer = setTimeout(async () => { await load(); schedule(); }, isActive() ? 3000 : 30000); }\n  window.addEventListener('hashchange', () => { if (/usage|traffic/.test(window.location.hash)) load(); schedule(); });\n  document.addEventListener('visibilitychange', () => { if (isActive()) load(); schedule(); });\n\n  $('bkuResetBtn')?.addEventListener('click', async () => {\n    const ok = await azConfirm({ title: 'ریست شمارنده ترافیک', message: 'همه شمارنده‌های ترافیک (امروز، این ماه و کل) صفر شوند؟', okText: 'ریست شمارنده', danger: true });\n    if (!ok) return;\n    $('bkuResetBtn').disabled = true;\n    try { await post('/reset'); showToast('شمارنده ترافیک ریست شد', 'ok'); } catch (_) { showToast('ریست نشد', 'bad'); }\n    $('bkuResetBtn').disabled = false;\n  });\n  $('bkuSyncBtn')?.addEventListener('click', async () => {\n    const v = parseFloat($('bkuSyncGb').value);\n    if (!isFinite(v) || v < 0) { showToast('عدد معتبر وارد کنید', 'warn'); return; }\n    try { await post('/baseline', { gb: v }); $('bkuSyncGb').value = ''; showToast('مصرف ماه همگام‌سازی شد', 'ok'); } catch (_) { showToast('همگام‌سازی نشد', 'bad'); }\n  });\n  load(); schedule();\n})();\n\n// --- Jalali Calendar & Date Picker ---\nwindow.BkCal = (function () {\n  var div = function (a, b) { return ~~(a / b); };\n  var mod = function (a, b) { return a - ~~(a / b) * b; };\n  var BREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];\n  var MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];\n  function jalCal(jy) {\n    var bl = BREAKS.length, gy = jy + 621, leapJ = -14, jp = BREAKS[0], jm, jump = 0, leap, n;\n    if (jy < jp || jy >= BREAKS[bl - 1]) return { leap: 0, gy: gy, march: 20 };\n    for (var i = 1; i < bl; i += 1) {\n      jm = BREAKS[i]; jump = jm - jp; if (jy < jm) break;\n      leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4); jp = jm;\n    }\n    n = jy - jp; leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);\n    if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;\n    var leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;\n    var march = 20 + leapJ - leapG;\n    if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;\n    leap = mod(mod(n + 1, 33) - 1, 4); if (leap === -1) leap = 4;\n    return { leap: leap, gy: gy, march: march };\n  }\n  function g2d(gy, gm, gd) {\n    var d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4) + div(153 * mod(gm + 9, 12) + 2, 5) + gd - 34840408;\n    return d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;\n  }\n  function d2g(jdn) {\n    var j = 4 * jdn + 139361631;\n    j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;\n    var i = div(mod(j, 1461), 4) * 5 + 308;\n    var gd = div(mod(i, 153), 5) + 1, gm = mod(div(i, 153), 12) + 1;\n    return { gy: div(j, 1461) - 100100 + div(8 - gm, 6), gm: gm, gd: gd };\n  }\n  function j2d(jy, jm, jd) { var r = jalCal(jy); return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1; }\n  function d2j(jdn) {\n    var gy = d2g(jdn).gy, jy = gy - 621, r = jalCal(jy), k = jdn - g2d(gy, 3, r.march), jm, jd;\n    if (k >= 0) { if (k <= 185) { return { jy: jy, jm: 1 + div(k, 31), jd: mod(k, 31) + 1 }; } k -= 186; }\n    else { jy -= 1; k += 179; if (r.leap === 1) k += 1; }\n    jm = 7 + div(k, 30); jd = mod(k, 30) + 1;\n    return { jy: jy, jm: jm, jd: jd };\n  }\n  function toJalali(v) { var d = (v instanceof Date) ? v : new Date(Number(v)); if (isNaN(d.getTime())) return null; return d2j(g2d(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate())); }\n  function toGregorian(jy, jm, jd) { var g = d2g(j2d(jy, jm, jd)); return new Date(Date.UTC(g.gy, g.gm - 1, g.gd)); }\n  function monthLength(jy, jm) { if (jm <= 6) return 31; if (jm <= 11) return 30; return jalCal(jy).leap === 0 ? 30 : 29; }\n  var p2 = function (n) { return (n < 10 ? '0' : '') + n; };\n  function iso(v) { var j = toJalali(v); return j ? j.jy + '/' + p2(j.jm) + '/' + p2(j.jd) : ''; }\n  function longFa(v) { var j = toJalali(v); return j ? faNum(j.jd) + ' ' + MONTHS[j.jm - 1] + ' ' + faNum(j.jy) : ''; }\n  function parseIso(s) {\n    if (!s) return null;\n    s = String(s).replace(/[۰-۹]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); }).trim();\n    var m = /^(\\d{4})[\\/\\-.](\\d{1,2})[\\/\\-.](\\d{1,2})$/.exec(s);\n    return m ? toGregorian(+m[1], +m[2], +m[3]) : null;\n  }\n  return { MONTHS: MONTHS, toJalali: toJalali, toGregorian: toGregorian, monthLength: monthLength, iso: iso, longFa: longFa, parseIso: parseIso, faNum: faNum, now: function () { return toJalali(new Date()); } };\n})();\n\nwindow.BkJalaliPicker = function (opts) {\n  var yearEl = document.getElementById(opts.year), monthEl = document.getElementById(opts.month), dayEl = document.getElementById(opts.day);\n  var clearEl = opts.clear ? document.getElementById(opts.clear) : null;\n  var previewEl = opts.preview ? document.getElementById(opts.preview) : null;\n  if (!yearEl || !monthEl || !dayEl) return null;\n  var value = '';\n  function onChangeCb() { if (typeof opts.onChange === 'function') opts.onChange(value); }\n  function fillYears() {\n    var now = BkCal.now(); yearEl.innerHTML = '';\n    for (var y = now.jy - 1; y <= now.jy + 8; y++) { var o = document.createElement('option'); o.value = y; o.textContent = faNum(y); yearEl.appendChild(o); }\n  }\n  function fillMonths() {\n    monthEl.innerHTML = '';\n    BkCal.MONTHS.forEach(function (name, i) { var o = document.createElement('option'); o.value = i + 1; o.textContent = name; monthEl.appendChild(o); });\n  }\n  function fillDays() {\n    var len = BkCal.monthLength(+yearEl.value, +monthEl.value), keep = +dayEl.value || 1;\n    dayEl.innerHTML = '';\n    for (var d = 1; d <= len; d++) { var o = document.createElement('option'); o.value = d; o.textContent = faNum(d); dayEl.appendChild(o); }\n    dayEl.value = Math.min(keep, len);\n  }\n  function sync(emit) {\n    var y = +yearEl.value, m = +monthEl.value, d = +dayEl.value;\n    value = y + '/' + (m < 10 ? '0' : '') + m + '/' + (d < 10 ? '0' : '') + d;\n    if (previewEl) {\n      var dt = BkCal.parseIso(value);\n      previewEl.textContent = dt ? ('انقضا: ' + BkCal.longFa(dt) + ' — ' + faNum(Math.max(0, Math.ceil((dt.getTime() - Date.now()) / 86400000))) + ' روز مانده') : '';\n    }\n    if (emit) onChangeCb();\n  }\n  fillYears(); fillMonths(); fillDays();\n  function setValue(v) {\n    if (!v) { value = ''; if (previewEl) previewEl.textContent = 'بدون تاریخ انقضا'; return; }\n    var j = BkCal.toJalali(BkCal.parseIso(v) || new Date()); if (!j) return;\n    if (!yearEl.querySelector('option[value=\"' + j.jy + '\"]')) { var o = document.createElement('option'); o.value = j.jy; o.textContent = faNum(j.jy); yearEl.appendChild(o); }\n    yearEl.value = j.jy; monthEl.value = j.jm; fillDays(); dayEl.value = j.jd; sync(false);\n  }\n  function setFromDays(n) {\n    var j = BkCal.toJalali(new Date(Date.now() + n * 86400000));\n    yearEl.value = j.jy; monthEl.value = j.jm; fillDays(); dayEl.value = j.jd; sync(true);\n  }\n  [yearEl, monthEl].forEach(function (el) { el.addEventListener('change', function () { fillDays(); sync(true); }); });\n  dayEl.addEventListener('change', function () { sync(true); });\n  if (clearEl) clearEl.addEventListener('click', function () { value = ''; if (previewEl) previewEl.textContent = 'بدون تاریخ انقضا'; onChangeCb(); });\n  document.querySelectorAll('.azj-quick button[data-addays]').forEach(function (b) {\n    b.addEventListener('click', function () { setFromDays(+b.getAttribute('data-addays')); });\n  });\n  if (previewEl) previewEl.textContent = 'بدون تاریخ انقضا';\n  return { get: function () { return value; }, set: setValue, setFromDays: setFromDays, clear: function () { value = ''; if (previewEl) previewEl.textContent = 'بدون تاریخ انقضا'; } };\n};\n\n// --- Users Manager View (full-width 72px rows, modal, drawer, bulk, confirm dialogs) ---\n(function () {\n  var $ = function (id) { return document.getElementById(id); };\n  if (!$('viewUsers')) return;\n  var API = API_ROOT + '/api/users';\n  var users = [], editingId = '', picker = null, selected = new Set();\n  var modalDirty = false, modalSnapshot = '', drawerUserId = '', modalLastFocus = null, drawerLastFocus = null;\n  var fmt = function (b) { return bkFmtBytes(b); };\n  var esc = escapeHtml;\n\n  async function api(path, body) {\n    return bkFetchJson(API + path, body ? { method: 'POST', body: body } : undefined);\n  }\n\n  function statusBadge(u) {\n    if (!u.enabled) return '<span class=\"az-badge off\"><span class=\"az-dot idle\"></span>مسدود</span>';\n    if (u.expired) return '<span class=\"az-badge bad\"><span class=\"az-dot bad\"></span>منقضی</span>';\n    if (u.overQuota) return '<span class=\"az-badge bad\"><span class=\"az-dot bad\"></span>اتمام حجم</span>';\n    if (typeof u.daysLeft === 'number' && u.daysLeft <= 3) return '<span class=\"az-badge warn\"><span class=\"az-dot warn\"></span>نزدیک انقضا</span>';\n    if (u.quotaBytes > 0 && u.percent >= 80) return '<span class=\"az-badge warn\"><span class=\"az-dot warn\"></span>نزدیک سقف</span>';\n    return '<span class=\"az-badge ok\"><span class=\"az-dot ok\"></span>فعال</span>';\n  }\n\n  function renderStats(t) {\n    var el = $('azuStats'); if (!el || !t) return;\n    var online = users.reduce(function (acc, u) { return acc + (u.live > 0 ? 1 : 0); }, 0);\n    el.innerHTML =\n      '<div class=\"azu-stat\"><span class=\"k\">کل کاربران</span><b class=\"v\">' + faNum(t.users) + '</b></div>' +\n      '<div class=\"azu-stat\"><span class=\"k\">فعال / آنلاین</span><b class=\"v\">' + faNum(t.active) + ' / ' + faNum(online) + '</b></div>' +\n      '<div class=\"azu-stat\"><span class=\"k\">مصرف کل</span><b class=\"v\">' + fmt(t.used) + '</b></div>' +\n      '<div class=\"azu-stat\"><span class=\"k\">مجموع حجم</span><b class=\"v\">' + (t.quota > 0 ? fmt(t.quota) : '<span class=\"inf-sym\">∞</span> نامحدود') + '</b></div>';\n    if (window.__bkShell) {\n      window.__bkShell.setUsers({ total: t.users || 0, active: t.active || 0 });\n      var alerts = users.filter(function (u) {\n        return !u.enabled || u.expired || u.overQuota || (typeof u.daysLeft === 'number' && u.daysLeft <= 7) || (u.quotaBytes > 0 && u.percent >= 80);\n      });\n      window.__bkShell.setAlerts(alerts);\n      window.__bkShell.renderHomeAttention(users);\n    }\n  }\n\n  function syncBulkBar() {\n    var bar = $('azuBulk'), count = $('azuSelectedCount'), selectAll = $('azuSelectAll');\n    selected.forEach(function (id) { if (!users.some(function (u) { return u.id === id && !u.isOwner; })) selected.delete(id); });\n    if (count) count.textContent = faNum(selected.size);\n    if (bar) bar.hidden = selected.size === 0;\n    if (selectAll) {\n      var selectable = visible().filter(function (u) { return !u.isOwner; });\n      selectAll.checked = selectable.length > 0 && selectable.every(function (u) { return selected.has(u.id); });\n      selectAll.indeterminate = selected.size > 0 && !selectAll.checked;\n    }\n  }\n\n  function isSoon(u) {\n    return u.enabled && !u.expired && !u.overQuota && ((typeof u.daysLeft === 'number' && u.daysLeft <= 7) || (u.quotaBytes > 0 && u.percent >= 80));\n  }\n\n  function visible() {\n    var q = ($('azuSearch') ? $('azuSearch').value : '').trim().toLowerCase();\n    var f = $('azuFilter') ? $('azuFilter').value : 'all';\n    var s = $('azuSort') ? $('azuSort').value : 'created';\n    var list = users.filter(function (u) {\n      if (q && (String(u.name) + ' ' + String(u.note) + ' ' + String(u.subName || '') + ' ' + String(u.nodePrefix || '')).toLowerCase().indexOf(q) < 0) return false;\n      if (f === 'active' && !u.active) return false;\n      if (f === 'inactive' && u.enabled) return false;\n      if (f === 'expired' && !u.expired) return false;\n      if (f === 'over' && !u.overQuota) return false;\n      if (f === 'soon' && !isSoon(u)) return false;\n      return true;\n    });\n    list.sort(function (a, b) {\n      if (s === 'name') return String(a.name).localeCompare(String(b.name), 'fa');\n      if (s === 'usage') return b.usedBytes - a.usedBytes;\n      if (s === 'expiry') return (a.expiresAt || 9e15) - (b.expiresAt || 9e15);\n      return (b.createdAt || 0) - (a.createdAt || 0);\n    });\n    return list;\n  }\n\n  function syncSortHeaders() {\n    var cur = $('azuSort') ? $('azuSort').value : 'created';\n    document.querySelectorAll('.azu-sort-btn[data-sort]').forEach(function (btn) {\n      btn.classList.toggle('is-active', btn.getAttribute('data-sort') === cur);\n    });\n  }\n\n  function render() {\n    var listEl = $('azuList'), wrap = $('azuTableWrap'), empty = $('azuEmpty'), emptyMsg = $('azuEmptyMsg'), emptyAct = $('azuEmptyAction');\n    if (!listEl) return;\n    syncSortHeaders();\n    var list = visible();\n    if (!list.length) {\n      listEl.innerHTML = '';\n      if (wrap) wrap.hidden = true;\n      if (empty) empty.hidden = false;\n      if (emptyMsg) emptyMsg.textContent = users.length ? 'کاربری با این جستجو یا فیلتر پیدا نشد.' : 'هنوز کاربری ساخته نشده است.';\n      if (emptyAct) emptyAct.hidden = !users.length;\n      syncBulkBar();\n      return;\n    }\n    if (wrap) wrap.hidden = false;\n    if (empty) empty.hidden = true;\n\n    listEl.innerHTML = list.map(function (u) {\n      var unlim = !(u.quotaBytes > 0);\n      var pct = unlim ? 0 : Math.min(100, Math.max(0, Number(u.percent) || 0));\n      var barClass = pct >= 100 ? 'over' : (pct >= 80 ? 'warn' : '');\n      var usageHtml;\n      if (unlim) {\n        usageHtml =\n          '<div class=\"azu-usage-wrap\">' +\n            '<div class=\"azu-usage-top\"><span>' + fmt(u.usedBytes) + '</span><span class=\"azu-unlim-pill\"><span class=\"inf-sym\" aria-hidden=\"true\">∞</span> نامحدود</span></div>' +\n            '<div class=\"azu-usage-sub\"><span>↑ ' + fmt(u.usedUp) + '</span><span>↓ ' + fmt(u.usedDown) + '</span></div>' +\n          '</div>';\n      } else {\n        usageHtml =\n          '<div class=\"azu-usage-wrap\">' +\n            '<div class=\"azu-usage-top\"><span>' + fmt(u.usedBytes) + ' از ' + fmt(u.quotaBytes) + '</span><span>' + faNum(Math.round(pct)) + '٪</span></div>' +\n            '<div class=\"az-progress ' + barClass + '\"><i style=\"width:' + pct.toFixed(1) + '%\"></i></div>' +\n            '<div class=\"azu-usage-sub\"><span>↑ ' + fmt(u.usedUp) + '</span><span>↓ ' + fmt(u.usedDown) + '</span></div>' +\n          '</div>';\n      }\n      var remHtml = unlim\n        ? '<span class=\"azu-unlim-pill\"><span class=\"inf-sym\" aria-hidden=\"true\">∞</span> نامحدود</span>'\n        : fmt(u.remainingBytes);\n      var expMain = u.expiresAt ? esc(u.expiresAtJalali) : '<span class=\"azu-unlim-pill\"><span class=\"inf-sym\" aria-hidden=\"true\">∞</span> بدون انقضا</span>';\n      var expSub = u.expiresAt ? (u.expired ? 'منقضی شده' : (faNum(u.daysLeft) + ' روز مانده')) : '';\n      var last = u.lastOnline ? esc(BkCal.longFa(u.lastOnline)) : '—';\n      var menuId = 'uMenu-' + esc(u.id);\n      var rowCls = 'azu-row' + (selected.has(u.id) ? ' is-selected' : '') + (u.active ? '' : ' is-blocked');\n\n      return '<tr class=\"' + rowCls + '\" data-uid=\"' + esc(u.id) + '\">' +\n        '<td class=\"azu-cell-check\">' +\n          '<label class=\"azu-select\" aria-label=\"انتخاب ' + esc(u.name) + '\">' +\n            '<input type=\"checkbox\" data-user-select data-id=\"' + esc(u.id) + '\"' + (u.isOwner ? ' disabled title=\"مالک اصلی قابل انتخاب گروهی نیست\"' : '') + (selected.has(u.id) ? ' checked' : '') + '>' +\n          '</label>' +\n        '</td>' +\n        '<td class=\"azu-cell-id\">' +\n          '<div class=\"azu-identity\" data-act=\"drawer\" data-id=\"' + esc(u.id) + '\" role=\"button\" tabindex=\"0\">' +\n            '<span class=\"azu-avatar\" aria-hidden=\"true\">' + esc((u.name || 'ک').trim().charAt(0)) + '</span>' +\n            '<div class=\"azu-id-body\">' +\n              '<div class=\"azu-id-top\">' +\n                '<span class=\"azu-name-txt\" title=\"' + esc(u.name) + '\">' + esc(u.name) + '</span>' +\n                (u.isOwner ? '<span class=\"azu-owner-lbl\">(مالک)</span>' : '') +\n                statusBadge(u) +\n                (u.live > 0 ? '<span class=\"az-badge violet\">' + faNum(u.live) + ' آنلاین</span>' : '') +\n              '</div>' +\n              (u.note ? '<span class=\"azu-note-line\" title=\"' + esc(u.note) + '\">' + esc(u.note) + '</span>' : '') +\n            '</div>' +\n          '</div>' +\n        '</td>' +\n        '<td class=\"azu-usage-cell\"><span class=\"azu-mobile-lbl\">مصرف</span>' + usageHtml + '</td>' +\n        '<td class=\"azu-cell-rem\"><span class=\"azu-mobile-lbl\">باقی‌مانده</span><span>' + remHtml + '</span></td>' +\n        '<td class=\"azu-cell-exp\"><span class=\"azu-mobile-lbl\">انقضا</span><div>' + expMain + (expSub ? '<span class=\"azu-cell-sub\">' + esc(expSub) + '</span>' : '') + '</div></td>' +\n        '<td class=\"azu-cell-seen\"><span class=\"azu-mobile-lbl\">آخرین اتصال</span><span>' + last + '</span></td>' +\n        '<td class=\"azu-cell-acts\">' +\n          '<div class=\"azu-row-acts\">' +\n            '<button type=\"button\" class=\"az-btn az-btn--ghost az-btn--icon\" data-act=\"copy\" data-v=\"' + esc(u.subUrl) + '\" title=\"کپی لینک اشتراک\" aria-label=\"کپی لینک اشتراک ' + esc(u.name) + '\">' +\n              '<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"9\" width=\"11\" height=\"11\" rx=\"2\"/><path d=\"M5 15V6a2 2 0 0 1 2-2h9\"/></svg>' +\n            '</button>' +\n            '<button type=\"button\" class=\"az-btn az-btn--ghost az-btn--icon\" data-act=\"qr\" data-v=\"' + esc(u.subUrl) + '\" data-t=\"' + esc(u.name) + '\" title=\"کد QR\" aria-label=\"نمایش کد QR برای ' + esc(u.name) + '\">' +\n              '<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"3\" width=\"7\" height=\"7\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\"/><path d=\"M14 14h3v3h-3zM20 14v3M14 20h6\"/></svg>' +\n            '</button>' +\n            '<div class=\"az-menu-wrap\">' +\n              '<button type=\"button\" class=\"az-btn az-btn--ghost az-btn--icon\" data-act=\"menu\" aria-haspopup=\"menu\" aria-expanded=\"false\" aria-controls=\"' + menuId + '\" title=\"عملیات بیشتر\" aria-label=\"عملیات بیشتر برای ' + esc(u.name) + '\">' +\n                '<svg viewBox=\"0 0 24 24\" fill=\"currentColor\"><circle cx=\"12\" cy=\"5\" r=\"1.8\"/><circle cx=\"12\" cy=\"12\" r=\"1.8\"/><circle cx=\"12\" cy=\"19\" r=\"1.8\"/></svg>' +\n              '</button>' +\n              '<div class=\"az-menu\" id=\"' + menuId + '\" role=\"menu\">' +\n                '<button type=\"button\" class=\"az-menu-item\" role=\"menuitem\" data-act=\"drawer\" data-id=\"' + esc(u.id) + '\">مشاهده جزئیات</button>' +\n                '<button type=\"button\" class=\"az-menu-item\" role=\"menuitem\" data-act=\"edit\" data-id=\"' + esc(u.id) + '\">ویرایش</button>' +\n                '<a class=\"az-menu-item\" role=\"menuitem\" href=\"' + esc(u.pageUrl) + '\" target=\"_blank\" rel=\"noopener\">باز کردن صفحه ساب</a>' +\n                '<div class=\"az-menu-sep\"></div>' +\n                '<div class=\"az-menu-lbl\">تمدید سریع</div>' +\n                '<button type=\"button\" class=\"az-menu-item\" role=\"menuitem\" data-act=\"addd\" data-id=\"' + esc(u.id) + '\" data-days=\"30\"><bdi dir=\"ltr\">+۳۰</bdi> روز اعتبار</button>' +\n                '<button type=\"button\" class=\"az-menu-item\" role=\"menuitem\" data-act=\"addq\" data-id=\"' + esc(u.id) + '\" data-gb=\"10\"><bdi dir=\"ltr\">+۱۰</bdi> گیگابایت حجم</button>' +\n                '<button type=\"button\" class=\"az-menu-item\" role=\"menuitem\" data-act=\"addq\" data-id=\"' + esc(u.id) + '\" data-gb=\"50\"><bdi dir=\"ltr\">+۵۰</bdi> گیگابایت حجم</button>' +\n                '<div class=\"az-menu-sep\"></div>' +\n                '<button type=\"button\" class=\"az-menu-item\" role=\"menuitem\" data-act=\"kick\" data-id=\"' + esc(u.id) + '\">قطع اتصال‌های زنده</button>' +\n                '<button type=\"button\" class=\"az-menu-item\" role=\"menuitem\" data-act=\"reset\" data-id=\"' + esc(u.id) + '\" data-nm=\"' + esc(u.name) + '\">ریست مصرف</button>' +\n                '<button type=\"button\" class=\"az-menu-item\" role=\"menuitem\" data-act=\"rotate\" data-id=\"' + esc(u.id) + '\" data-nm=\"' + esc(u.name) + '\"' + (u.isOwner ? ' disabled' : '') + '>بازتولید لینک اشتراک</button>' +\n                '<button type=\"button\" class=\"az-menu-item\" role=\"menuitem\" data-act=\"toggle\" data-id=\"' + esc(u.id) + '\" data-nm=\"' + esc(u.name) + '\" data-on=\"' + (u.enabled ? '1' : '0') + '\"' + (u.isOwner ? ' disabled' : '') + '>' + (u.enabled ? 'مسدودسازی کاربر' : 'فعال‌سازی کاربر') + '</button>' +\n                (u.isOwner ? '' : '<div class=\"az-menu-sep\"></div><button type=\"button\" class=\"az-menu-item danger\" role=\"menuitem\" data-act=\"del\" data-id=\"' + esc(u.id) + '\" data-nm=\"' + esc(u.name) + '\">حذف کاربر</button>') +\n              '</div>' +\n            '</div>' +\n          '</div>' +\n        '</td>' +\n      '</tr>';\n    }).join('');\n    syncBulkBar();\n  }\n\n  async function load() {\n    try {\n      var d = await api('');\n      if (d && d.ok) {\n        users = d.users || [];\n        selected.forEach(function (id) {\n          var found = users.find(function (u) { return u.id === id; });\n          if (!found || found.isOwner) selected.delete(id);\n        });\n        renderStats(d.totals);\n        render();\n        if (drawerUserId && $('userDrawer')?.classList.contains('open')) openDrawerById(drawerUserId);\n      }\n    } catch (_) {\n      var listEl = $('azuList');\n      if (listEl && !users.length) {\n        listEl.innerHTML = '<tr><td colspan=\"7\"><div class=\"az-error-state\">خطا در دریافت لیست کاربران.</div></td></tr>';\n      }\n    }\n  }\n  window.__bkReloadUsers = load;\n\n  // --- Create / Edit User Modal ---\n  function getFormSnapshot() {\n    return JSON.stringify({\n      name: $('azuName')?.value || '',\n      quota: $('azuQuota')?.value || '',\n      expiry: picker ? picker.get() : '',\n      note: $('azuNote')?.value || '',\n      subName: $('azuSubName')?.value || '',\n      prefix: $('azuPrefix')?.value || ''\n    });\n  }\n  function clearFormErrors() {\n    ['azuNameErr', 'azuQuotaErr'].forEach(function (id) { var el = $(id); if (el) { el.hidden = true; el.textContent = ''; } });\n    ['azuName', 'azuQuota'].forEach(function (id) { var el = $(id); if (el) el.removeAttribute('aria-invalid'); });\n  }\n  function resetForm() {\n    editingId = '';\n    $('azuName').value = ''; $('azuQuota').value = ''; $('azuNote').value = '';\n    if ($('azuSubName')) $('azuSubName').value = '';\n    if ($('azuPrefix')) $('azuPrefix').value = '';\n    if (picker) picker.clear();\n    clearFormErrors();\n    $('userModalTitle').textContent = 'کاربر جدید';\n    $('azuCreateBtn').textContent = 'ساخت کاربر';\n    modalSnapshot = getFormSnapshot();\n    modalDirty = false;\n  }\n  function openUserModal(user) {\n    modalLastFocus = document.activeElement;\n    resetForm();\n    if (user) {\n      editingId = user.id;\n      $('azuName').value = user.name || '';\n      $('azuQuota').value = user.quotaBytes > 0 ? (user.quotaBytes / 1073741824).toFixed(2).replace(/\\.00$/, '') : '';\n      $('azuNote').value = user.note || '';\n      if ($('azuSubName')) $('azuSubName').value = user.subName || '';\n      if ($('azuPrefix')) $('azuPrefix').value = user.nodePrefix || '';\n      if (picker) { if (user.expiresAt) picker.set(BkCal.iso(user.expiresAt)); else picker.clear(); }\n      $('userModalTitle').textContent = 'ویرایش کاربر';\n      $('azuCreateBtn').textContent = 'ذخیره تغییرات';\n      modalSnapshot = getFormSnapshot();\n      modalDirty = false;\n    }\n    $('userModal').classList.add('open');\n    setTimeout(function () { $('azuName')?.focus(); }, 30);\n  }\n  async function closeUserModal(force) {\n    var modal = $('userModal');\n    if (!modal || !modal.classList.contains('open')) return;\n    if (!force && modalDirty) {\n      var ok = await azConfirm({\n        title: 'تغییرات ذخیره نشده',\n        message: 'اطلاعات فرم ذخیره نشده است. پنجره بسته شود؟',\n        okText: 'بستن بدون ذخیره',\n        cancelText: 'ادامه ویرایش',\n        danger: true\n      });\n      if (!ok) return;\n    }\n    modal.classList.remove('open');\n    modalDirty = false;\n    if (modalLastFocus && typeof modalLastFocus.focus === 'function') { try { modalLastFocus.focus(); } catch (_) {} }\n  }\n  function validateForm() {\n    clearFormErrors();\n    var valid = true;\n    var name = $('azuName').value.trim();\n    if (!name) {\n      $('azuNameErr').textContent = 'وارد کردن نام کاربر الزامی است.';\n      $('azuNameErr').hidden = false;\n      $('azuName').setAttribute('aria-invalid', 'true');\n      valid = false;\n    }\n    var qRaw = $('azuQuota').value.trim();\n    if (qRaw !== '') {\n      var qNum = Number(qRaw);\n      if (!isFinite(qNum) || qNum < 0) {\n        $('azuQuotaErr').textContent = 'مقدار حجم باید صفر یا عدد مثبت باشد.';\n        $('azuQuotaErr').hidden = false;\n        $('azuQuota').setAttribute('aria-invalid', 'true');\n        valid = false;\n      }\n    }\n    return valid;\n  }\n  async function submitForm() {\n    if (!validateForm()) return;\n    var payload = {\n      name: $('azuName').value.trim(),\n      quotaGb: parseFloat($('azuQuota').value) || 0,\n      expiry: picker ? picker.get() : '',\n      note: $('azuNote').value.trim(),\n      subName: $('azuSubName') ? $('azuSubName').value.trim() : '',\n      nodePrefix: $('azuPrefix') ? $('azuPrefix').value : ''\n    };\n    var btn = $('azuCreateBtn'); btn.disabled = true; btn.classList.add('is-loading');\n    try {\n      if (editingId) await api('/update', Object.assign({ id: editingId }, payload));\n      else await api('/create', payload);\n      showToast(editingId ? 'اطلاعات کاربر ذخیره شد' : 'کاربر جدید ساخته شد', 'ok');\n      closeUserModal(true);\n      await load();\n    } catch (err) {\n      showToast(err.message || 'ذخیره نشد', 'bad');\n    }\n    btn.disabled = false; btn.classList.remove('is-loading');\n  }\n\n  picker = window.BkJalaliPicker({\n    year: 'azjYear', month: 'azjMonth', day: 'azjDay', clear: 'azjClear', preview: 'azjPreview',\n    onChange: function () { modalDirty = (getFormSnapshot() !== modalSnapshot); }\n  });\n  $('userModal')?.addEventListener('input', function () { modalDirty = (getFormSnapshot() !== modalSnapshot); });\n  $('userModal')?.addEventListener('change', function () { modalDirty = (getFormSnapshot() !== modalSnapshot); });\n  $('userModalCloseBtn')?.addEventListener('click', function () { closeUserModal(false); });\n  $('azuCancelBtn')?.addEventListener('click', function () { closeUserModal(false); });\n  $('userModal')?.addEventListener('click', function (e) { if (e.target.id === 'userModal') closeUserModal(false); });\n  document.addEventListener('keydown', function (e) {\n    var m = $('userModal');\n    if (!m || !m.classList.contains('open')) return;\n    if (e.key === 'Escape' && !$('confirmModal')?.classList.contains('open')) { e.preventDefault(); closeUserModal(false); return; }\n    azTrapFocus(m, e);\n  });\n  $('azuNewBtn')?.addEventListener('click', function () { openUserModal(null); });\n  $('azuCreateBtn')?.addEventListener('click', submitForm);\n\n  // --- User Details Drawer ---\n  function openDrawerById(id) {\n    var u = users.find(function (x) { return x.id === id; });\n    if (!u) return;\n    drawerUserId = id;\n    var unlim = !(u.quotaBytes > 0);\n    var pct = unlim ? 0 : Math.min(100, Math.max(0, Number(u.percent) || 0));\n    var barCls = pct >= 100 ? 'over' : (pct >= 80 ? 'warn' : '');\n    $('userDrawerTitle').textContent = u.name;\n    $('userDrawerBody').innerHTML =\n      '<div style=\"display:flex;align-items:center;gap:12px;flex-wrap:wrap\">' +\n        '<span class=\"azu-avatar\" style=\"width:48px;height:48px;font-size:18px\">' + esc((u.name || 'ک').charAt(0)) + '</span>' +\n        '<div style=\"flex:1;min-width:0\"><b style=\"font-size:16px\">' + esc(u.name) + '</b>' + (u.note ? '<div class=\"az-helper\">' + esc(u.note) + '</div>' : '') + '</div>' +\n        statusBadge(u) +\n      '</div>' +\n      '<div class=\"az-card\" style=\"padding:16px;background:var(--bg)\">' +\n        '<div style=\"display:flex;justify-content:space-between;margin-bottom:8px;font-size:13px\"><span>مصرف حجم</span><b>' + (unlim ? fmt(u.usedBytes) + ' / <span class=\"inf-sym\">∞</span>' : fmt(u.usedBytes) + ' از ' + fmt(u.quotaBytes)) + '</b></div>' +\n        (unlim ? '' : '<div class=\"az-progress ' + barCls + '\" style=\"margin-bottom:8px\"><i style=\"width:' + pct.toFixed(1) + '%\"></i></div>') +\n        '<div style=\"display:flex;justify-content:space-between;font-size:12px;color:var(--text-muted)\"><span>آپلود: ' + fmt(u.usedUp) + '</span><span>دانلود: ' + fmt(u.usedDown) + '</span></div>' +\n      '</div>' +\n      '<div class=\"az-kv-grid\">' +\n        '<div class=\"az-kv\"><span>باقی‌مانده</span><b>' + (unlim ? '<span class=\"inf-sym\">∞</span> نامحدود' : fmt(u.remainingBytes)) + '</b></div>' +\n        '<div class=\"az-kv\"><span>اعتبار</span><b>' + (u.expiresAt ? esc(u.expiresAtJalali) + ' (' + faNum(u.daysLeft) + ' روز)' : 'بدون انقضا') + '</b></div>' +\n        '<div class=\"az-kv\"><span>آخرین اتصال</span><b>' + (u.lastOnline ? esc(BkCal.longFa(u.lastOnline)) : '—') + '</b></div>' +\n        '<div class=\"az-kv\"><span>اتصال زنده</span><b>' + faNum(u.live || 0) + '</b></div>' +\n        '<div class=\"az-kv\"><span>UUID</span><bdi dir=\"ltr\"><b style=\"font-family:var(--font-mono);font-size:12px\">' + esc(u.uuid) + '</b></bdi></div>' +\n        '<div class=\"az-kv\"><span>شناسه (UID)</span><bdi dir=\"ltr\"><b style=\"font-family:var(--font-mono);font-size:12px\">' + esc(u.uid) + '</b></bdi></div>' +\n      '</div>' +\n      '<div class=\"az-field\"><label>لینک اشتراک</label><div style=\"display:flex;gap:8px\"><input type=\"text\" class=\"az-input\" readonly dir=\"ltr\" value=\"' + esc(u.subUrl) + '\" onclick=\"this.select()\"><button type=\"button\" class=\"az-btn az-btn--secondary az-btn--sm\" data-drawer-copy=\"' + esc(u.subUrl) + '\">کپی</button></div></div>' +\n      '<div class=\"az-callout\"><span>تاریخچه روزانه به‌ازای هر کاربر در ساختار داده فعلی بک‌اند ذخیره نمی‌شود؛ فقط آمار کل آپلود و دانلود در دسترس است.</span></div>';\n\n    $('userDrawerFoot').innerHTML =\n      '<button type=\"button\" class=\"az-btn az-btn--primary az-btn--sm\" data-drawer-edit=\"' + esc(u.id) + '\">ویرایش</button>' +\n      '<button type=\"button\" class=\"az-btn az-btn--secondary az-btn--sm\" data-drawer-renew=\"' + esc(u.id) + '\"><bdi dir=\"ltr\">+۳۰</bdi> روز</button>' +\n      '<a href=\"' + esc(u.pageUrl) + '\" target=\"_blank\" rel=\"noopener\" class=\"az-btn az-btn--ghost az-btn--sm\">صفحه ساب</a>';\n\n    if (!$('userDrawer').classList.contains('open')) {\n      drawerLastFocus = document.activeElement;\n      $('userDrawer').classList.add('open');\n      setTimeout(function () { $('userDrawerCloseBtn')?.focus(); }, 20);\n    }\n  }\n  function closeUserDrawer() {\n    var dr = $('userDrawer');\n    if (!dr || !dr.classList.contains('open')) return;\n    dr.classList.remove('open');\n    drawerUserId = '';\n    if (drawerLastFocus && typeof drawerLastFocus.focus === 'function') { try { drawerLastFocus.focus(); } catch (_) {} }\n  }\n  $('userDrawerCloseBtn')?.addEventListener('click', closeUserDrawer);\n  $('userDrawer')?.addEventListener('click', function (e) { if (e.target.id === 'userDrawer') closeUserDrawer(); });\n  document.addEventListener('keydown', function (e) {\n    var dr = $('userDrawer');\n    if (!dr || !dr.classList.contains('open')) return;\n    if (e.key === 'Escape' && !$('confirmModal')?.classList.contains('open') && !$('userModal')?.classList.contains('open')) { closeUserDrawer(); return; }\n    azTrapFocus(dr, e);\n  });\n  $('userDrawer')?.addEventListener('click', async function (e) {\n    var cp = e.target.closest('[data-drawer-copy]');\n    if (cp) { copyTextToClipboard(cp.getAttribute('data-drawer-copy'), 'لینک اشتراک کپی شد'); bkFlashCopied(cp); return; }\n    var ed = e.target.closest('[data-drawer-edit]');\n    if (ed) { var u = users.find(function (x) { return x.id === ed.getAttribute('data-drawer-edit'); }); if (u) { closeUserDrawer(); openUserModal(u); } return; }\n    var rn = e.target.closest('[data-drawer-renew]');\n    if (rn) {\n      rn.disabled = true;\n      try { await api('/update', { id: rn.getAttribute('data-drawer-renew'), extendDays: 30 }); showToast('اعتبار کاربر ۳۰ روز تمدید شد', 'ok'); await load(); }\n      catch (err) { showToast(err.message || 'تمدید ناموفق بود', 'bad'); }\n      rn.disabled = false;\n    }\n  });\n\n  // --- Toolbar Export Menu ---\n  var expBtn = $('azuExportMenuBtn'), expMenu = $('azuExportMenu');\n  expBtn?.addEventListener('click', function (e) {\n    e.stopPropagation();\n    var open = expMenu.classList.toggle('open');\n    expBtn.setAttribute('aria-expanded', open ? 'true' : 'false');\n    azCloseAllMenus(open ? expMenu : null);\n  });\n  expMenu?.addEventListener('click', function () { azCloseAllMenus(); });\n  if ($('azuExportJson')) $('azuExportJson').href = API + '/export?format=json';\n  if ($('azuExportCsv')) $('azuExportCsv').href = API + '/export?format=csv';\n\n  // --- Sort headers & Filter reset ---\n  document.querySelectorAll('.azu-sort-btn[data-sort]').forEach(function (btn) {\n    btn.addEventListener('click', function () {\n      if ($('azuSort')) $('azuSort').value = btn.getAttribute('data-sort');\n      render();\n    });\n  });\n  $('azuEmptyAction')?.addEventListener('click', function () {\n    if ($('azuSearch')) $('azuSearch').value = '';\n    if ($('azuFilter')) $('azuFilter').value = 'all';\n    render();\n  });\n\n  // --- Select All & Bulk Actions ---\n  $('azuSelectAll')?.addEventListener('change', function (e) {\n    var checked = e.target.checked;\n    visible().forEach(function (u) {\n      if (u.isOwner) return;\n      if (checked) selected.add(u.id); else selected.delete(u.id);\n    });\n    render();\n  });\n  $('azuBulk')?.addEventListener('click', async function (e) {\n    var b = e.target.closest('button[data-bulk]'); if (!b) return;\n    var action = b.getAttribute('data-bulk');\n    if (action === 'clear') { selected.clear(); render(); return; }\n    var ids = Array.from(selected);\n    if (!ids.length) return;\n    if (action === 'reset') {\n      if (!(await azConfirm({ title: 'ریست مصرف گروهی', message: 'مصرف ' + faNum(ids.length) + ' کاربر انتخاب‌شده صفر شود؟', okText: 'ریست مصرف', danger: true }))) return;\n    }\n    if (action === 'disable') {\n      if (!(await azConfirm({ title: 'مسدودسازی گروهی', message: 'دسترسی ' + faNum(ids.length) + ' کاربر انتخاب‌شده مسدود شود؟', okText: 'مسدودسازی', danger: true }))) return;\n    }\n    b.disabled = true;\n    var okCount = 0;\n    try {\n      for (var i = 0; i < ids.length; i++) {\n        if (action === 'enable' || action === 'disable') await api('/update', { id: ids[i], enabled: action === 'enable' });\n        else if (action === 'kick') await api('/kick', { id: ids[i] });\n        else if (action === 'reset') await api('/reset', { id: ids[i] });\n        okCount++;\n      }\n      selected.clear();\n      showToast('عملیات گروهی انجام شد', 'ok');\n    } catch (err) {\n      showToast((okCount ? faNum(okCount) + ' مورد انجام شد؛ خطا: ' : '') + (err.message || 'ناموفق بود'), 'bad');\n    } finally {\n      await load();\n      b.disabled = false;\n    }\n  });\n\n  ['azuSearch', 'azuFilter', 'azuSort'].forEach(function (id) {\n    if (!$(id)) return;\n    $(id).addEventListener('input', render);\n    $(id).addEventListener('change', render);\n  });\n\n  // --- Row Events ---\n  $('azuList')?.addEventListener('click', async function (e) {\n    var b = e.target.closest('[data-act]'); if (!b) return;\n    var act = b.getAttribute('data-act');\n    if (act === 'menu') {\n      e.stopPropagation();\n      var menu = document.getElementById(b.getAttribute('aria-controls'));\n      if (!menu) return;\n      var wasOpen = menu.classList.contains('open');\n      azCloseAllMenus();\n      if (wasOpen) return;\n      menu.classList.add('open');\n      b.setAttribute('aria-expanded', 'true');\n      var br = b.getBoundingClientRect();\n      menu.style.position = 'fixed';\n      menu.style.right = 'auto';\n      menu.style.maxHeight = Math.max(160, window.innerHeight - 24) + 'px';\n      menu.style.overflowY = 'auto';\n      var mr = menu.getBoundingClientRect();\n      var mw = mr.width || 210;\n      var mh = mr.height || 260;\n      var left = Math.max(12, Math.min(br.left, window.innerWidth - mw - 12));\n      menu.style.left = Math.round(left) + 'px';\n      var spaceBelow = window.innerHeight - br.bottom - 12;\n      if (spaceBelow < mh && br.top > spaceBelow) {\n        menu.style.top = 'auto';\n        menu.style.bottom = Math.round(window.innerHeight - br.top + 6) + 'px';\n      } else {\n        menu.style.bottom = 'auto';\n        menu.style.top = Math.round(Math.min(br.bottom + 6, window.innerHeight - mh - 12)) + 'px';\n      }\n      return;\n    }\n    azCloseAllMenus();\n    if (act === 'copy') { copyTextToClipboard(b.getAttribute('data-v'), 'لینک اشتراک کپی شد'); bkFlashCopied(b); return; }\n    if (act === 'qr') { openQr(b.getAttribute('data-v'), b.getAttribute('data-t') || 'کد QR اشتراک'); return; }\n    var id = b.getAttribute('data-id');\n    if (act === 'drawer') { openDrawerById(id); return; }\n    try {\n      if (act === 'edit') {\n        var u = users.find(function (x) { return x.id === id; }); if (u) openUserModal(u);\n        return;\n      }\n      if (act === 'toggle') {\n        var nextOn = b.getAttribute('data-on') !== '1';\n        if (!nextOn && !(await azConfirm({ title: 'مسدودسازی کاربر', message: 'دسترسی «' + b.getAttribute('data-nm') + '» مسدود شود؟', okText: 'مسدودسازی', danger: true }))) return;\n        await api('/update', { id: id, enabled: nextOn });\n        showToast(nextOn ? 'کاربر فعال شد' : 'کاربر مسدود شد', 'ok');\n      } else if (act === 'addq') {\n        await api('/update', { id: id, addQuotaGb: parseFloat(b.getAttribute('data-gb')) });\n        showToast(faNum(b.getAttribute('data-gb')) + ' گیگابایت حجم اضافه شد', 'ok');\n      } else if (act === 'addd') {\n        await api('/update', { id: id, extendDays: parseFloat(b.getAttribute('data-days')) });\n        showToast(faNum(b.getAttribute('data-days')) + ' روز تمدید شد', 'ok');\n      } else if (act === 'kick') {\n        await api('/kick', { id: id });\n        showToast('اتصال‌های زنده کاربر قطع شد', 'ok');\n      } else if (act === 'reset') {\n        if (!(await azConfirm({ title: 'ریست مصرف', message: 'مصرف ثبت‌شده برای «' + b.getAttribute('data-nm') + '» صفر شود؟', okText: 'ریست مصرف', danger: true }))) return;\n        await api('/reset', { id: id });\n        showToast('مصرف کاربر صفر شد', 'ok');\n      } else if (act === 'rotate') {\n        if (!(await azConfirm({ title: 'بازتولید لینک اشتراک', message: 'لینک و توکن جدید برای «' + b.getAttribute('data-nm') + '» ساخته شود؟ لینک قبلی فوراً از کار می‌افتد.', okText: 'بازتولید لینک', danger: true }))) return;\n        await api('/rotate', { id: id });\n        showToast('لینک اشتراک جدید ساخته شد', 'ok');\n      } else if (act === 'del') {\n        if (!(await azConfirm({ title: 'حذف کاربر', message: 'کاربر «' + b.getAttribute('data-nm') + '» به‌طور کامل حذف شود؟ این عمل قابل بازگشت نیست.', okText: 'حذف کاربر', danger: true }))) return;\n        await api('/delete', { id: id });\n        showToast('کاربر حذف شد', 'ok');\n      }\n      await load();\n    } catch (err) {\n      showToast(err.message || 'عملیات ناموفق بود', 'bad');\n    }\n  });\n  $('azuList')?.addEventListener('keydown', function (e) {\n    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.azu-identity[data-act=\"drawer\"]')) {\n      e.preventDefault(); openDrawerById(e.target.getAttribute('data-id'));\n    }\n  });\n  $('azuList')?.addEventListener('change', function (e) {\n    var input = e.target.closest('input[data-user-select]'); if (!input || input.disabled) return;\n    var id = input.getAttribute('data-id');\n    if (input.checked) selected.add(id); else selected.delete(id);\n    var tr = input.closest('tr'); if (tr) tr.classList.toggle('is-selected', input.checked);\n    syncBulkBar();\n  });\n\n  window.addEventListener('hashchange', function () { if (/users?|home/.test(window.location.hash)) load(); });\n  document.addEventListener('visibilitychange', function () { if ($('viewUsers').classList.contains('active') && document.visibilityState === 'visible') load(); });\n  (function schedule() {\n    setTimeout(async function () {\n      if ($('viewUsers').classList.contains('active') && document.visibilityState === 'visible') await load();\n      schedule();\n    }, 15000);\n  })();\n  load();\n})();\n\n// --- Protocols & Power Tuning View ---\n(function () {\n  var $ = function (id) { return document.getElementById(id); };\n  if (!$('viewProtocols')) return;\n\n  var PROTO_META = [\n    { key: 'reality',          label: 'VLESS Reality Vision',  desc: 'اتصال مستقیم ضد فیلتر (TCP + XTLS-Vision)' },\n    { key: 'vlessXhttp',       label: 'VLESS XHTTP TLS',       desc: 'انتقال SplitHTTP با Xray-core' },\n    { key: 'vlessWsTls',       label: 'VLESS WS TLS',          desc: 'سازگار با CDN و Cloudflare' },\n    { key: 'vlessGrpcTls',     label: 'VLESS gRPC TLS',        desc: 'چندمسیره HTTP/2 (مجزا از Trojan-gRPC)' },\n    { key: 'trojanGrpcTls',    label: 'Trojan gRPC TLS',       desc: 'جایگزین gRPC با پروتکل Trojan' },\n    { key: 'vmessWsTls',       label: 'VMess WS TLS',          desc: 'سازگار با کلاینت‌های قدیمی‌تر' },\n    { key: 'trojanWsTls',      label: 'Trojan WS TLS',         desc: 'Trojan روی WebSocket TLS' },\n    { key: 'vlessWs',          label: 'VLESS WS (بدون TLS)',   desc: 'مناسب پشت پروکسی یا تونل خارجی' },\n    { key: 'vmessWs',          label: 'VMess WS (بدون TLS)',   desc: 'مناسب پشت پروکسی یا تونل خارجی' },\n    { key: 'trojanWs',         label: 'Trojan WS (بدون TLS)',  desc: 'مناسب پشت پروکسی یا تونل خارجی' },\n    { key: 'vlessGrpc',        label: 'VLESS gRPC (بدون TLS)', desc: 'مناسب شبکه داخلی یا پشت TLS خارجی' }\n  ];\n  var cleanHosts = [];\n  var customNodes = [];\n\n  function setActiveTab(tab) {\n    document.querySelectorAll('#azpTabs .az-subtab').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-ptab') === tab); });\n    document.querySelectorAll('#viewProtocols .azp-pane').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-ppane') === tab); });\n  }\n  $('azpTabs')?.addEventListener('click', function (e) {\n    var b = e.target.closest('button[data-ptab]');\n    if (b) setActiveTab(b.getAttribute('data-ptab'));\n  });\n\n  function renderProtoLabelHtml(label) {\n    var s = String(label || '');\n    var idx = s.indexOf(' (');\n    if (idx !== -1 && s.endsWith(')')) {\n      return '<bdi dir=\"ltr\">' + escapeHtml(s.slice(0, idx)) + '</bdi> ' + escapeHtml(s.slice(idx + 1));\n    }\n    return '<bdi dir=\"ltr\">' + escapeHtml(s) + '</bdi>';\n  }\n\n  function renderEnableGrid(enable) {\n    var box = $('azpEnableGrid'); if (!box) return;\n    box.innerHTML = PROTO_META.map(function (m) {\n      var on = !!enable[m.key];\n      return '<label class=\"az-switch-card\"><span><b>' + renderProtoLabelHtml(m.label) + '</b><small>' + escapeHtml(m.desc) + '</small></span>' +\n        '<input type=\"checkbox\" data-pen=\"' + escapeHtml(m.key) + '\"' + (on ? ' checked' : '') + '><i></i></label>';\n    }).join('');\n    box.querySelectorAll('input[data-pen]').forEach(function (inp) {\n      inp.addEventListener('change', function () {\n        var k = inp.getAttribute('data-pen');\n        if (k === 'vlessGrpcTls' && inp.checked) { var o = box.querySelector('[data-pen=\"trojanGrpcTls\"]'); if (o) o.checked = false; }\n        if (k === 'trojanGrpcTls' && inp.checked) { var o2 = box.querySelector('[data-pen=\"vlessGrpcTls\"]'); if (o2) o2.checked = false; }\n      });\n    });\n  }\n\n  function renderCleanHosts() {\n    var box = $('azpCleanHostsList'); if (!box) return;\n    if (!cleanHosts.length) {\n      box.innerHTML = '<div class=\"az-repeat-empty\">آی‌پی یا دامنه کمکی اضافه نشده است.</div>';\n      return;\n    }\n    box.innerHTML = cleanHosts.map(function (c, i) {\n      return '<div class=\"az-repeat-item' + (c.enabled === false ? ' is-off' : '') + '\">' +\n        '<div><b>' + escapeHtml(c.label || c.host) + '</b><div class=\"az-helper\" dir=\"ltr\">' + escapeHtml(c.host) + (c.port ? ':' + c.port : '') + (c.sni ? ' · SNI ' + escapeHtml(c.sni) : '') + '</div></div>' +\n        '<div class=\"az-repeat-acts\">' +\n          '<button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-ch-tog=\"' + i + '\">' + (c.enabled === false ? 'فعال‌سازی' : 'خاموش') + '</button>' +\n          '<button type=\"button\" class=\"az-btn az-btn--danger az-btn--xs\" data-ch-del=\"' + i + '\">حذف</button>' +\n        '</div>' +\n      '</div>';\n    }).join('');\n  }\n  $('azpCleanHostsList')?.addEventListener('click', function (e) {\n    var tg = e.target.closest('[data-ch-tog]'), dl = e.target.closest('[data-ch-del]');\n    if (tg) { var i = +tg.getAttribute('data-ch-tog'); cleanHosts[i].enabled = cleanHosts[i].enabled === false; renderCleanHosts(); if (window.__bkDirty) window.__bkDirty.set('protocols', true); }\n    if (dl) { cleanHosts.splice(+dl.getAttribute('data-ch-del'), 1); renderCleanHosts(); if (window.__bkDirty) window.__bkDirty.set('protocols', true); }\n  });\n  $('azpAddCleanHost')?.addEventListener('click', function () {\n    var host = ($('azpNewChHost').value || '').trim();\n    if (!host) { showToast('آدرس یا IP را وارد کنید', 'warn'); return; }\n    if (cleanHosts.length >= 12) { showToast('حداکثر ۱۲ آدرس مجاز است', 'warn'); return; }\n    cleanHosts.push({\n      id: 'ch_' + Date.now().toString(36),\n      host: host,\n      port: parseInt($('azpNewChPort').value, 10) || 0,\n      label: ($('azpNewChLabel').value || '').trim() || host,\n      sni: ($('azpNewChSni').value || '').trim(),\n      enabled: true\n    });\n    $('azpNewChHost').value = ''; $('azpNewChPort').value = ''; $('azpNewChLabel').value = ''; $('azpNewChSni').value = '';\n    renderCleanHosts();\n    if (window.__bkDirty) window.__bkDirty.set('protocols', true);\n  });\n\n  function renderCustomNodes() {\n    var box = $('azpCustomList'); if (!box) return;\n    if (!customNodes.length) {\n      box.innerHTML = '<div class=\"az-repeat-empty\">هنوز کانفیگ دستی اضافه نشده است.</div>';\n      return;\n    }\n    box.innerHTML = customNodes.map(function (c, i) {\n      var scheme = (String(c.uri || '').split('://')[0] || 'NODE').toUpperCase();\n      return '<div class=\"az-repeat-item' + (c.enabled === false ? ' is-off' : '') + '\">' +\n        '<div style=\"min-width:0\"><b><span class=\"az-tag az-tag--muted\" style=\"margin-inline-end:6px\">' + escapeHtml(scheme) + '</span>' + escapeHtml(c.name || 'کانفیگ دستی') + '</b>' +\n        '<div class=\"az-helper\" dir=\"ltr\" style=\"overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:440px\">' + escapeHtml(c.uri) + '</div></div>' +\n        '<div class=\"az-repeat-acts\">' +\n          '<button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-cn-tog=\"' + i + '\">' + (c.enabled === false ? 'فعال‌سازی' : 'خاموش') + '</button>' +\n          '<button type=\"button\" class=\"az-btn az-btn--danger az-btn--xs\" data-cn-del=\"' + i + '\">حذف</button>' +\n        '</div>' +\n      '</div>';\n    }).join('');\n  }\n  $('azpCustomList')?.addEventListener('click', function (e) {\n    var tg = e.target.closest('[data-cn-tog]'), dl = e.target.closest('[data-cn-del]');\n    if (tg) { var i = +tg.getAttribute('data-cn-tog'); customNodes[i].enabled = customNodes[i].enabled === false; renderCustomNodes(); if (window.__bkDirty) window.__bkDirty.set('protocols', true); }\n    if (dl) { customNodes.splice(+dl.getAttribute('data-cn-del'), 1); renderCustomNodes(); if (window.__bkDirty) window.__bkDirty.set('protocols', true); }\n  });\n  $('azpAddCustomNode')?.addEventListener('click', function () {\n    var uri = ($('azpNewCnUri').value || '').trim();\n    if (!/^(vless|vmess|trojan|ss|hysteria2|hy2|tuic|wireguard):\\/\\/\\S+$/i.test(uri)) {\n      showToast('لینک کانفیگ نامعتبر است', 'bad'); return;\n    }\n    if (customNodes.length >= 30) { showToast('حداکثر ۳۰ کانفیگ دستی مجاز است', 'warn'); return; }\n    customNodes.push({\n      id: 'cn_' + Date.now().toString(36),\n      name: ($('azpNewCnName').value || '').trim(),\n      note: ($('azpNewCnNote').value || '').trim(),\n      uri: uri,\n      enabled: true\n    });\n    $('azpNewCnName').value = ''; $('azpNewCnNote').value = ''; $('azpNewCnUri').value = '';\n    renderCustomNodes();\n    if (window.__bkDirty) window.__bkDirty.set('protocols', true);\n    showToast('به فهرست افزوده شد؛ برای اعمال ذخیره کنید', 'info');\n  });\n\n  document.querySelectorAll('[data-sni-preset]').forEach(function (btn) {\n    btn.addEventListener('click', function () {\n      var ta = $('azpRealityTargets'); if (!ta) return;\n      var sni = btn.getAttribute('data-sni-preset');\n      var cur = ta.value.split(/[\\n,;\\s]+/).map(function (x) { return x.trim(); }).filter(Boolean);\n      var idx = cur.indexOf(sni);\n      if (idx >= 0) cur.splice(idx, 1);\n      else if (cur.length < 6) cur.push(sni);\n      else { showToast('حداکثر ۶ دامنه Reality مجاز است', 'warn'); return; }\n      ta.value = cur.join('\\n');\n      if (window.__bkDirty) window.__bkDirty.set('protocols', true);\n    });\n  });\n\n  function renderRealityInfo(r) {\n    if (!r) return;\n    azSetText('azpRealityPbk', r.publicKey || '—');\n    azSetText('azpRealitySids', Array.isArray(r.shortIds) && r.shortIds.length ? r.shortIds.join(' , ') : '—');\n  }\n  $('azpCopyPbk')?.addEventListener('click', function () {\n    var v = ($('azpRealityPbk')?.textContent || '').trim();\n    if (v && v !== '—') copyTextToClipboard(v, 'کلید عمومی کپی شد');\n  });\n\n  function fillForm(p, reality) {\n    if (!p) return;\n    renderEnableGrid(p.enable || {});\n    var r = p.reality || {};\n    $('azpRealityTargets').value = (r.targets || []).join('\\n');\n    $('azpRealityPort').value = r.targetPort || 443;\n    $('azpRealityFp').value = r.fingerprintMode || 'rotate';\n    $('azpRealityFlow').value = r.flow || '';\n    $('azpRealitySpiderX').value = r.spiderX || '/';\n    renderRealityInfo(reality);\n\n    var t = p.tls || {}, ex = p.export || {};\n    $('azpTlsSni').value = t.sni || '';\n    $('azpTlsHost').value = t.wsHost || '';\n    $('azpTlsFp').value = t.fingerprint != null ? t.fingerprint : 'chrome';\n    $('azpTlsAlpn').value = (t.alpn || []).join(',');\n    if ($('azpTlsCiphers')) $('azpTlsCiphers').value = (t.cipherSuites || []).join(',');\n    $('azpTlsMin').value = t.minVersion || '1.2';\n    $('azpTlsMax').value = t.maxVersion || '1.3';\n    $('azpPcsPin').checked = t.enablePcsPinning !== false;\n    $('azpAllowInsec').checked = !!t.allowInsecure;\n    $('azpExportHost').value = ex.overrideHost || '';\n    $('azpExportPort').value = ex.overridePort || 0;\n    $('azpSubBaseUrl').value = ex.subBaseUrl || '';\n    $('azpEncOnly').checked = ex.encryptedOnly !== false;\n    var ef = ex.exportFormats || {};\n    $('azpFmtBase64').checked = ef.base64 !== false;\n    $('azpFmtClash').checked = ef.clash !== false;\n    $('azpFmtSb').checked = ef.singbox !== false;\n    $('azpFmtXray').checked = ef.xray !== false;\n    if ($('azpXrayLegacy')) $('azpXrayLegacy').checked = ex.xrayLegacyFormat === true;\n    cleanHosts = Array.isArray(ex.customCleanHosts) ? ex.customCleanHosts.slice() : [];\n    renderCleanHosts();\n\n    var tu = p.tuning || {}, xh = p.xhttp || {}, tr = p.transports || {};\n    $('azpFragEnabled').checked = tu.fragmentEnabled !== false;\n    $('azpNoiseEnabled').checked = !!tu.noiseEnabled;\n    $('azpFragPackets').value = tu.fragmentPackets || 'tlshello';\n    $('azpFragLength').value = tu.fragmentLength || '100-200';\n    $('azpFragInterval').value = tu.fragmentInterval || '10-20';\n    $('azpXhttpMode').value = xh.mode || 'packet-up';\n    $('azpXhttpAlpn').value = (xh.alpn || ['h2']).join(',');\n    $('azpXhttpPad').value = xh.xPaddingBytes || '100-1000';\n    $('azpXhttpConc').value = xh.maxConcurrency || '16-32';\n    $('azpXhttpMaxPost').value = xh.scMaxEachPostBytes || 1000000;\n    $('azpXhttpMinInt').value = xh.scMinPostsIntervalMs || 30;\n    $('azpXhttpXmux').checked = xh.xmux !== false;\n    $('azpXhttpNoGrpc').checked = !!xh.noGRPCHeader;\n    $('azpMuxProto').value = tu.muxProtocol || 'h2mux';\n    $('azpMuxStreams').value = tu.muxMaxStreams || 8;\n    $('azpWsEarly').value = tr.wsEarlyData != null ? tr.wsEarlyData : 2560;\n    if ($('azpWsHeartbeat')) $('azpWsHeartbeat').value = tr.wsHeartbeat != null ? tr.wsHeartbeat : 30;\n    if ($('azpGrpcIdle')) $('azpGrpcIdle').value = tr.grpcIdleTimeout != null ? tr.grpcIdleTimeout : 60;\n    if ($('azpGrpcHealth')) $('azpGrpcHealth').value = tr.grpcHealthTimeout != null ? tr.grpcHealthTimeout : 20;\n    if ($('azpTcpKeepAlive')) $('azpTcpKeepAlive').value = tu.tcpKeepAliveIdle != null ? tu.tcpKeepAliveIdle : 60;\n    var pa = p.paths || {};\n    var pathMap = { azpPathVlessWs: 'vlessWs', azpPathVmessWs: 'vmessWs', azpPathTrojanWs: 'trojanWs', azpPathXhttp: 'xhttp' };\n    Object.keys(pathMap).forEach(function (id) { var el = $(id); if (el) el.value = pa[pathMap[id]] || ''; });\n    if ($('azpPathGrpc')) $('azpPathGrpc').value = pa.grpcService || '';\n    $('azpTcpCc').value = tu.tcpCongestion != null ? tu.tcpCongestion : 'bbr';\n    $('azpMuxEnabled').checked = tu.muxEnabled !== false;\n    $('azpMuxPadding').checked = tu.muxPadding !== false;\n    $('azpTfo').checked = tu.tcpFastOpen !== false;\n    $('azpMptcp').checked = !!tu.tcpMultiPath;\n    $('azpRoutingMode').value = tu.routingMode || 'global';\n    $('azpDnsMode').value = tu.dnsMode || 'doh';\n    $('azpDnsServer').value = tu.dnsServer || 'https://1.1.1.1/dns-query';\n    $('azpDnsFallback').value = tu.fallbackDns || '1.1.1.1';\n    $('azpServerDns').value = tu.serverDnsMode || 'local';\n    $('azpBlockAds').checked = !!tu.blockAds;\n    $('azpBlockBt').checked = !!tu.blockBitTorrent;\n    $('azpBlockQuic').checked = !!tu.blockQuic;\n    customNodes = Array.isArray(p.customNodes) ? p.customNodes.slice() : [];\n    renderCustomNodes();\n  }\n\n  function collectPayload() {\n    var enable = {};\n    document.querySelectorAll('#azpEnableGrid [data-pen]').forEach(function (inp) {\n      enable[inp.getAttribute('data-pen')] = !!inp.checked;\n    });\n    return {\n      enable: enable,\n      reality: {\n        targets: ($('azpRealityTargets').value || '').split(/[\\n,;\\s]+/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 6),\n        targetPort: parseInt($('azpRealityPort').value, 10) || 443,\n        fingerprintMode: $('azpRealityFp').value,\n        flow: $('azpRealityFlow').value,\n        spiderX: ($('azpRealitySpiderX').value || '/').trim()\n      },\n      tls: {\n        sni: ($('azpTlsSni').value || '').trim(),\n        wsHost: ($('azpTlsHost').value || '').trim(),\n        fingerprint: $('azpTlsFp').value,\n        alpn: ($('azpTlsAlpn').value || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean),\n        cipherSuites: ($('azpTlsCiphers')?.value || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean),\n        minVersion: $('azpTlsMin').value,\n        maxVersion: $('azpTlsMax').value,\n        enablePcsPinning: $('azpPcsPin').checked,\n        allowInsecure: $('azpAllowInsec').checked\n      },\n      export: {\n        overrideHost: ($('azpExportHost').value || '').trim(),\n        overridePort: parseInt($('azpExportPort').value, 10) || 0,\n        subBaseUrl: ($('azpSubBaseUrl').value || '').trim(),\n        encryptedOnly: $('azpEncOnly').checked,\n        xrayLegacyFormat: $('azpXrayLegacy') ? $('azpXrayLegacy').checked : false,\n        exportFormats: {\n          base64: $('azpFmtBase64').checked,\n          clash: $('azpFmtClash').checked,\n          singbox: $('azpFmtSb').checked,\n          xray: $('azpFmtXray').checked\n        },\n        customCleanHosts: cleanHosts\n      },\n      xhttp: {\n        mode: $('azpXhttpMode').value,\n        alpn: ($('azpXhttpAlpn').value || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean),\n        xPaddingBytes: ($('azpXhttpPad').value || '100-1000').trim(),\n        maxConcurrency: ($('azpXhttpConc').value || '16-32').trim(),\n        scMaxEachPostBytes: parseInt($('azpXhttpMaxPost').value, 10) || 1000000,\n        scMinPostsIntervalMs: parseInt($('azpXhttpMinInt').value, 10) || 30,\n        xmux: $('azpXhttpXmux').checked,\n        noGRPCHeader: $('azpXhttpNoGrpc').checked\n      },\n      transports: {\n        wsEarlyData: parseInt($('azpWsEarly').value, 10) || 0,\n        wsHeartbeat: parseInt($('azpWsHeartbeat')?.value, 10) || 30,\n        grpcIdleTimeout: parseInt($('azpGrpcIdle')?.value, 10) || 60,\n        grpcHealthTimeout: parseInt($('azpGrpcHealth')?.value, 10) || 20\n      },\n      paths: {\n        vlessWs: ($('azpPathVlessWs')?.value || '').trim(),\n        vmessWs: ($('azpPathVmessWs')?.value || '').trim(),\n        trojanWs: ($('azpPathTrojanWs')?.value || '').trim(),\n        xhttp: ($('azpPathXhttp')?.value || '').trim(),\n        grpcService: ($('azpPathGrpc')?.value || '').trim()\n      },\n      tuning: {\n        fragmentEnabled: $('azpFragEnabled').checked,\n        noiseEnabled: $('azpNoiseEnabled').checked,\n        fragmentPackets: $('azpFragPackets').value,\n        fragmentLength: ($('azpFragLength').value || '100-200').trim(),\n        fragmentInterval: ($('azpFragInterval').value || '10-20').trim(),\n        muxProtocol: $('azpMuxProto').value,\n        muxMaxStreams: parseInt($('azpMuxStreams').value, 10) || 8,\n        tcpCongestion: $('azpTcpCc').value,\n        tcpKeepAliveIdle: parseInt($('azpTcpKeepAlive')?.value, 10) || 60,\n        muxEnabled: $('azpMuxEnabled').checked,\n        muxPadding: $('azpMuxPadding').checked,\n        tcpFastOpen: $('azpTfo').checked,\n        tcpMultiPath: $('azpMptcp').checked,\n        routingMode: $('azpRoutingMode').value,\n        dnsMode: $('azpDnsMode').value,\n        dnsServer: ($('azpDnsServer').value || '').trim(),\n        fallbackDns: ($('azpDnsFallback').value || '').trim(),\n        serverDnsMode: $('azpServerDns').value,\n        blockAds: $('azpBlockAds').checked,\n        blockBitTorrent: $('azpBlockBt').checked,\n        blockQuic: $('azpBlockQuic').checked\n      },\n      customNodes: customNodes\n    };\n  }\n\n  async function load() {\n    try {\n      var d = await bkFetchJson(API_ROOT + '/api/settings');\n      if (d && d.ok && d.settings) {\n        fillForm(d.settings.protocols, d.reality);\n        renderHomeProtoSnap(d.settings.protocols);\n        if (window.__bkDirty) window.__bkDirty.clear('protocols');\n      }\n    } catch (_) {}\n  }\n  function renderHomeProtoSnap(p) {\n    var box = document.getElementById('azHomeProtoSnap'); if (!box || !p) return;\n    var en = p.enable || {}, tu = p.tuning || {};\n    var items = [\n      ['Reality Vision', !!en.reality],\n      ['VLESS XHTTP', !!en.vlessXhttp],\n      ['WS TLS', !!(en.vlessWsTls || en.vmessWsTls || en.trojanWsTls)],\n      ['gRPC TLS', !!(en.vlessGrpcTls || en.trojanGrpcTls)],\n      ['TLS Fragment', tu.fragmentEnabled !== false]\n    ];\n    box.innerHTML = items.map(function (it) {\n      return '<div class=\"az-proto-snap ' + (it[1] ? 'on' : 'off') + '\"><span>' + escapeHtml(it[0]) + '</span><b><span class=\"az-dot ' + (it[1] ? 'ok' : 'idle') + '\"></span>' + (it[1] ? 'فعال' : 'خاموش') + '</b></div>';\n    }).join('');\n  }\n  document.getElementById('viewProtocols')?.addEventListener('input', function () { if (window.__bkDirty) window.__bkDirty.set('protocols', true); });\n  document.getElementById('viewProtocols')?.addEventListener('change', function () { if (window.__bkDirty) window.__bkDirty.set('protocols', true); });\n  window.__bkReloadProtocols = load;\n\n  $('azpSaveBtn')?.addEventListener('click', async function () {\n    var b = $('azpSaveBtn'); b.disabled = true; b.classList.add('is-loading');\n    try {\n      var d = await bkFetchJson(API_ROOT + '/api/settings/protocols', { method: 'POST', body: collectPayload() });\n      fillForm(d.protocols, d.reality);\n      renderHomeProtoSnap(d.protocols);\n      if (window.__bkDirty) window.__bkDirty.clear('protocols');\n      if (d.engine && d.engine.xrayMissing) showToast('ذخیره شد؛ باینری Xray-core نصب نیست', 'warn');\n      else showToast('تنظیمات ذخیره و اعمال شد (' + faNum(d.nodeCount || 0) + ' کانفیگ)', 'ok');\n      if (window.__bkReloadGate) window.__bkReloadGate();\n    } catch (err) { showToast(err.message || 'ذخیره نشد', 'bad'); }\n    b.disabled = false; b.classList.remove('is-loading');\n  });\n  $('azpPathResetBtn')?.addEventListener('click', function () {\n    ['azpPathVlessWs', 'azpPathVmessWs', 'azpPathTrojanWs', 'azpPathXhttp', 'azpPathGrpc'].forEach(function (id) {\n      var el = $(id); if (el) el.value = '';\n    });\n    if (window.__bkDirty) window.__bkDirty.set('protocols', true);\n    showToast('مسیرها خالی شد؛ برای اعمال ذخیره کنید', 'info');\n  });\n  $('azpResetBtn')?.addEventListener('click', async function () {\n    if (!(await azConfirm({ title: 'بازنشانی پروتکل‌ها', message: 'تمام تنظیمات پروتکل‌ها و قدرت کانفیگ به پیش‌فرض برگردانده شود؟', okText: 'بازنشانی', danger: true }))) return;\n    try {\n      await bkFetchJson(API_ROOT + '/api/settings/reset', { method: 'POST', body: { section: 'protocols' } });\n      await load();\n      showToast('تنظیمات پروتکل بازنشانی شد', 'ok');\n      if (window.__bkReloadGate) window.__bkReloadGate();\n    } catch (err) { showToast(err.message || 'بازنشانی نشد', 'bad'); }\n  });\n  $('azpRestartBtn')?.addEventListener('click', async function () {\n    var b = $('azpRestartBtn'); b.disabled = true;\n    try { await bkFetchJson(API_ROOT + '/api/engines/restart', { method: 'POST', body: {} }); showToast('موتورها مجدداً بارگذاری شدند', 'ok'); if (window.__bkReloadGate) window.__bkReloadGate(); }\n    catch (err) { showToast(err.message || 'ری‌استارت ناموفق بود', 'bad'); }\n    b.disabled = false;\n  });\n  $('azpProbeSniBtn')?.addEventListener('click', async function () {\n    var b = $('azpProbeSniBtn'), box = $('azpSniResults');\n    var list = ($('azpRealityTargets').value || '').split(/[\\n,;\\s]+/).map(function (x) { return x.trim(); }).filter(Boolean);\n    if (!list.length) { showToast('ابتدا حداقل یک دامنه وارد کنید', 'warn'); return; }\n    b.disabled = true; box.hidden = false; box.innerHTML = '<div class=\"az-sni-row\">در حال بررسی…</div>';\n    try {\n      var d = await bkFetchJson(API_ROOT + '/api/protocols/probe-sni', { method: 'POST', body: { targets: list, port: parseInt($('azpRealityPort').value, 10) || 443 } });\n      box.innerHTML = (d.results || []).map(function (r) {\n        return '<div class=\"az-sni-row ' + (r.ok ? 'ok' : 'bad') + '\"><b dir=\"ltr\">' + escapeHtml(r.target) + '</b><span dir=\"ltr\">' + (r.ok ? (escapeHtml(r.tlsVersion) + (r.h2 ? ' · h2' : '') + ' · ' + faNum(r.ms) + ' ms') : escapeHtml(r.error || 'خطا')) + '</span></div>';\n      }).join('');\n    } catch (err) { box.innerHTML = '<div class=\"az-sni-row bad\">' + escapeHtml(err.message || 'خطا') + '</div>'; }\n    b.disabled = false;\n  });\n  $('azpRotateSidsBtn')?.addEventListener('click', async function () {\n    if (!(await azConfirm({ title: 'چرخاندن Short IDs', message: 'Short IDهای Reality تغییر کنند؟ کاربران باید لینک اشتراک را بروزرسانی کنند.', okText: 'تغییر Short IDs', danger: true }))) return;\n    try {\n      var d = await bkFetchJson(API_ROOT + '/api/protocols/rotate-shortids', { method: 'POST', body: {} });\n      azSetText('azpRealitySids', (d.shortIds || []).join(' , '));\n      showToast('Short IDهای جدید ساخته شد', 'ok');\n      if (window.__bkReloadGate) window.__bkReloadGate();\n    } catch (err) { showToast(err.message || 'ناموفق بود', 'bad'); }\n  });\n  $('azpRegenRealityBtn')?.addEventListener('click', async function () {\n    if (!(await azConfirm({ title: 'ساخت کلید جدید Reality', message: 'با ساخت کلید جدید، تمام لینک‌های Reality قبلی فوراً از کار می‌افتند. ادامه می‌دهید؟', okText: 'ساخت کلید جدید', danger: true }))) return;\n    try {\n      var d = await bkFetchJson(API_ROOT + '/api/protocols/regenerate-reality', { method: 'POST', body: {} });\n      renderRealityInfo(d.reality);\n      showToast('کلید جدید Reality ساخته شد', 'ok');\n      if (window.__bkReloadGate) window.__bkReloadGate();\n    } catch (err) { showToast(err.message || 'ناموفق بود', 'bad'); }\n  });\n\n  window.addEventListener('hashchange', function () { if (/protocol|config|tuning/.test(window.location.hash)) load(); });\n  load();\n})();\n\n// --- Settings View (no preview, no in-page tabs; dark-only) ---\n(function () {\n  var $ = function (id) { return document.getElementById(id); };\n  if (!$('viewBranding')) return;\n\n  var savedBranding = {};\n  var curNodeNames = {};\n  var PROTO_NAME_KEYS = [\n    { key: 'VLESS-REALITY',     label: 'VLESS Reality Vision' },\n    { key: 'VLESS-XHTTP',       label: 'VLESS XHTTP TLS' },\n    { key: 'VLESS-WS-TLS',      label: 'VLESS WS TLS' },\n    { key: 'VLESS-GRPC-TLS',    label: 'VLESS gRPC TLS' },\n    { key: 'VMESS-WS-TLS',      label: 'VMess WS TLS' },\n    { key: 'TROJAN-WS-TLS',     label: 'Trojan WS TLS' },\n    { key: 'TROJAN-GRPC-TLS',   label: 'Trojan gRPC TLS' },\n    { key: 'VLESS-WS',          label: 'VLESS WS (بدون TLS)' },\n    { key: 'VMESS-WS',          label: 'VMess WS (بدون TLS)' },\n    { key: 'TROJAN-WS',         label: 'Trojan WS (بدون TLS)' },\n    { key: 'VLESS-GRPC',        label: 'VLESS gRPC (بدون TLS)' }\n  ];\n\n  function renderProtoNamesGrid() {\n    var grid = $('azbProtoNamesGrid'); if (!grid) return;\n    grid.innerHTML = PROTO_NAME_KEYS.map(function (it) {\n      var s = String(it.label || ''), idx = s.indexOf(' (');\n      var lblHtml = (idx !== -1 && s.endsWith(')'))\n        ? ('<bdi dir=\"ltr\">' + escapeHtml(s.slice(0, idx)) + '</bdi> ' + escapeHtml(s.slice(idx + 1)))\n        : ('<bdi dir=\"ltr\">' + escapeHtml(s) + '</bdi>');\n      return '<div class=\"az-name-item\">' +\n        '<label for=\"nn-' + escapeHtml(it.key) + '\">' + lblHtml + '<code>' + escapeHtml(it.key) + '</code></label>' +\n        '<input id=\"nn-' + escapeHtml(it.key) + '\" type=\"text\" maxlength=\"64\" data-nnkey=\"' + escapeHtml(it.key) + '\" value=\"' + escapeHtml(curNodeNames[it.key] || '') + '\">' +\n      '</div>';\n    }).join('');\n  }\n  function collectNodeNames() {\n    var out = Object.assign({}, curNodeNames);\n    document.querySelectorAll('#azbProtoNamesGrid input[data-nnkey]').forEach(function (inp) {\n      var k = inp.getAttribute('data-nnkey');\n      var v = (inp.value || '').trim();\n      if (v) out[k] = v; else delete out[k];\n    });\n    return out;\n  }\n  $('azbClearNodeNames')?.addEventListener('click', function () {\n    curNodeNames = {};\n    renderProtoNamesGrid();\n    updateRemarkPreview();\n    if (window.__bkDirty) window.__bkDirty.set('branding', true);\n    showToast('نام‌های سفارشی پاک شدند؛ برای اعمال ذخیره کنید', 'info');\n  });\n\n  function formatSample(tpl, vars) {\n    return String(tpl || '')\n      .replace(/\\{flag\\}/gi, vars.flag || '🇩🇪')\n      .replace(/\\{type\\}/gi, vars.type || '')\n      .replace(/\\{rawType\\}/gi, vars.rawType || '')\n      .replace(/\\{brand\\}/gi, vars.brand || 'AZ')\n      .replace(/\\{user\\}/gi, vars.user || 'کاربر')\n      .replace(/\\{subName\\}/gi, vars.subName || 'AZ')\n      .replace(/\\{prefix\\}/gi, vars.prefix || '')\n      .replace(/\\{remaining\\}/gi, '32.4GB left')\n      .replace(/\\{used\\}/gi, '17.6GB')\n      .replace(/\\{quota\\}/gi, '50GB')\n      .replace(/\\{days\\}/gi, '21d')\n      .replace(/\\{percent\\}/gi, '35%')\n      .replace(/\\{index\\}/gi, vars.index || '01')\n      .replace(/\\{sni\\}/gi, vars.sni || '')\n      .replace(/\\{clean\\}/gi, vars.clean || '')\n      .replace(/\\s*\\|\\s*\\|\\s*/g, ' | ')\n      .replace(/\\s{2,}/g, ' ')\n      .replace(/^[\\s|·-]+|[\\s|·-]+$/g, '')\n      .trim();\n  }\n  function updateRemarkPreview() {\n    var tpl = ($('azbRemarkTpl')?.value || '{flag} {brand} {user} | 📦 {remaining} | ⏳ {days} | {index}');\n    var subTpl = ($('azbSubTitleTpl')?.value || '{flag} {brand} {user} | 📦 {remaining} | ⏳ {days}');\n    var brand = ($('azbBrandName')?.value || 'AZ').trim();\n    var prefix = ($('azbNodePrefix')?.value || '');\n    var nn = collectNodeNames();\n    var subOut = formatSample(subTpl, { flag: '🇩🇪', brand: brand, user: 'نمونه', subName: '🇩🇪 ' + brand });\n    azSetText('azbSubTitlePreview', subOut || brand);\n    var rName = nn['VLESS-REALITY'] || 'VLESS REALITY';\n    var xName = nn['VLESS-XHTTP'] || 'VLESS XHTTP';\n    azSetText('azbRemarkPreview', formatSample(tpl, { flag: '🇩🇪', type: rName, brand: brand, prefix: prefix, index: '01' }));\n    var listEl = $('azbLiveRemarkList');\n    if (listEl) {\n      listEl.innerHTML = [\n        formatSample(tpl, { flag: '🇩🇪', type: rName, brand: brand, prefix: prefix, index: '01' }),\n        formatSample(tpl, { flag: '🇩🇪', type: xName, brand: brand, prefix: prefix, index: '02' })\n      ].map(function (s) { return '<div class=\"az-live-chip\"><bdi dir=\"auto\">' + escapeHtml(s) + '</bdi></div>'; }).join('');\n    }\n  }\n  document.querySelectorAll('[data-subtpl-tok]').forEach(function (btn) {\n    btn.addEventListener('click', function () {\n      var inp = $('azbSubTitleTpl'); if (!inp) return;\n      inp.value = (inp.value ? inp.value + ' ' : '') + btn.getAttribute('data-subtpl-tok');\n      updateRemarkPreview();\n      if (window.__bkDirty) window.__bkDirty.set('branding', true);\n    });\n  });\n  document.querySelectorAll('[data-tpl-tok]').forEach(function (btn) {\n    btn.addEventListener('click', function () {\n      var inp = $('azbRemarkTpl'); if (!inp) return;\n      inp.value = (inp.value ? inp.value + ' ' : '') + btn.getAttribute('data-tpl-tok');\n      updateRemarkPreview();\n      if (window.__bkDirty) window.__bkDirty.set('branding', true);\n    });\n  });\n\n  function collectBranding() {\n    var hiddenApps = [];\n    document.querySelectorAll('#azbAppsChecks input[data-app]').forEach(function (cb) {\n      if (!cb.checked) hiddenApps.push(cb.getAttribute('data-app'));\n    });\n    return Object.assign({}, savedBranding, {\n      brandName: ($('azbBrandName').value || '').trim() || 'AZ',\n      panelTitle: ($('azbPanelTitle').value || '').trim(),\n      panelTagline: ($('azbPanelTagline').value || '').trim(),\n      nodePrefix: $('azbNodePrefix').value,\n      subTitleTemplate: ($('azbSubTitleTpl')?.value || '').trim(),\n      subFileNameTemplate: ($('azbSubFileTpl')?.value || '').trim(),\n      nodeNames: collectNodeNames(),\n      subUpdateInterval: parseInt($('azbUpdateInterval').value, 10) || 12,\n      remarkTemplate: ($('azbRemarkTpl').value || '').trim(),\n      useLiveRemark: $('azbUseLiveRemark').checked,\n      subPageTitle: ($('azbSubTitle').value || '').trim(),\n      subPageSubtitle: ($('azbSubSubtitle').value || '').trim(),\n      logoText: ($('azbLogoText').value || '').trim(),\n      logoUrl: ($('azbLogoUrl').value || '').trim(),\n      supportUrl: ($('azbSupportUrl').value || '').trim(),\n      channelUrl: ($('azbChannelUrl').value || '').trim(),\n      channelLabel: ($('azbChannelLabel').value || '').trim(),\n      footerText: ($('azbFooterText').value || '').trim(),\n      subAnnouncement: ($('azbAnnouncement').value || '').trim(),\n      subAnnouncementTone: $('azbAnnTone').value,\n      customNotice: ($('azbCustomNotice').value || '').trim(),\n      subTheme: 'obsidian',\n      subAccent: ($('azbSubAccent').value || '#3DF5A7').trim(),\n      subCardStyle: $('azbCardStyle').value,\n      defaultSubTab: $('azbDefaultTab').value,\n      panelDefaultTheme: 'dark',\n      panelDefaultDensity: $('azbPanelDensity') ? $('azbPanelDensity').value : 'comfortable',\n      panelBgEffect: false,\n      showGauges: $('azbShowGauges').checked,\n      showStats: $('azbShowStats').checked,\n      showOneClickImport: $('azbShowImport').checked,\n      showQrInline: $('azbShowQr').checked,\n      showConfigs: $('azbShowConfigs').checked,\n      showNodeLatency: $('azbShowLatency').checked,\n      showSupportBtn: $('azbShowSupport').checked,\n      showApps: $('azbShowApps').checked,\n      hiddenApps: hiddenApps\n    });\n  }\n\n  $('azbSubAccentColor')?.addEventListener('input', function () { $('azbSubAccent').value = $('azbSubAccentColor').value; });\n  $('azbSubAccent')?.addEventListener('input', function () {\n    var v = ($('azbSubAccent').value || '').trim();\n    if (/^#[0-9a-f]{6}$/i.test(v)) $('azbSubAccentColor').value = v;\n  });\n\n  function fillBranding(b) {\n    if (!b) return;\n    savedBranding = Object.assign({}, b);\n    $('azbBrandName').value = b.brandName || 'AZ';\n    $('azbPanelTitle').value = b.panelTitle || '';\n    $('azbPanelTagline').value = b.panelTagline || '';\n    $('azbNodePrefix').value = b.nodePrefix || '';\n    if ($('azbSubTitleTpl')) $('azbSubTitleTpl').value = b.subTitleTemplate || '';\n    if ($('azbSubFileTpl')) $('azbSubFileTpl').value = b.subFileNameTemplate || '';\n    curNodeNames = (b.nodeNames && typeof b.nodeNames === 'object') ? Object.assign({}, b.nodeNames) : {};\n    renderProtoNamesGrid();\n    $('azbUpdateInterval').value = b.subUpdateInterval || 12;\n    $('azbRemarkTpl').value = b.remarkTemplate || '';\n    $('azbUseLiveRemark').checked = b.useLiveRemark !== false;\n    $('azbSubTitle').value = b.subPageTitle || '';\n    $('azbSubSubtitle').value = b.subPageSubtitle || '';\n    $('azbLogoText').value = b.logoText || '';\n    $('azbLogoUrl').value = b.logoUrl || '';\n    $('azbSupportUrl').value = b.supportUrl || '';\n    $('azbChannelUrl').value = b.channelUrl || '';\n    $('azbChannelLabel').value = b.channelLabel || '';\n    $('azbFooterText').value = b.footerText || '';\n    $('azbAnnouncement').value = b.subAnnouncement || '';\n    $('azbAnnTone').value = b.subAnnouncementTone || 'info';\n    $('azbCustomNotice').value = b.customNotice || '';\n    var hex = /^#[0-9a-f]{6}$/i.test(b.subAccent || '') ? b.subAccent : '#3DF5A7';\n    $('azbSubAccent').value = hex; $('azbSubAccentColor').value = hex;\n    $('azbCardStyle').value = b.subCardStyle || 'solid';\n    $('azbDefaultTab').value = b.defaultSubTab || 'base';\n    if ($('azbPanelDensity')) $('azbPanelDensity').value = b.panelDefaultDensity || 'comfortable';\n    $('azbShowGauges').checked = b.showGauges !== false;\n    $('azbShowStats').checked = b.showStats !== false;\n    $('azbShowImport').checked = b.showOneClickImport !== false;\n    $('azbShowQr').checked = b.showQrInline !== false;\n    $('azbShowConfigs').checked = b.showConfigs !== false;\n    $('azbShowLatency').checked = b.showNodeLatency !== false;\n    $('azbShowSupport').checked = b.showSupportBtn !== false;\n    $('azbShowApps').checked = b.showApps !== false;\n    var hidden = new Set(Array.isArray(b.hiddenApps) ? b.hiddenApps : []);\n    document.querySelectorAll('#azbAppsChecks input[data-app]').forEach(function (cb) {\n      cb.checked = !hidden.has(cb.getAttribute('data-app'));\n    });\n    updateRemarkPreview();\n  }\n\n  $('viewBranding').addEventListener('input', function (e) {\n    if (e.target.closest('.azb-pane[data-bpane=\"security\"]')) return;\n    if (e.target.id === 'azbRemarkTpl' || e.target.id === 'azbSubTitleTpl' || e.target.id === 'azbBrandName' || e.target.id === 'azbNodePrefix' || e.target.hasAttribute('data-nnkey')) updateRemarkPreview();\n    if (window.__bkDirty) window.__bkDirty.set('branding', true);\n  });\n  $('viewBranding').addEventListener('change', function (e) {\n    if (e.target.closest('.azb-pane[data-bpane=\"security\"]')) return;\n    updateRemarkPreview();\n    if (window.__bkDirty) window.__bkDirty.set('branding', true);\n  });\n\n  async function load() {\n    try {\n      var d = await bkFetchJson(API_ROOT + '/api/settings');\n      if (d && d.ok && d.settings) {\n        fillBranding(d.settings.branding);\n        if (window.__bkDirty) window.__bkDirty.clear('branding');\n      }\n    } catch (_) {}\n  }\n  window.__bkReloadBranding = load;\n\n  $('azbSaveBtn')?.addEventListener('click', async function () {\n    var btn = $('azbSaveBtn'); btn.disabled = true; btn.classList.add('is-loading');\n    try {\n      var d = await bkFetchJson(API_ROOT + '/api/settings/branding', { method: 'POST', body: collectBranding() });\n      fillBranding(d.branding);\n      window.__bkApplyBrand(d.branding);\n      bkApplyDensity(d.branding.panelDefaultDensity || 'comfortable');\n      if (window.__bkDirty) window.__bkDirty.clear('branding');\n      if (window.__bkReloadGate) window.__bkReloadGate();\n      showToast('تنظیمات با موفقیت ذخیره شد', 'ok');\n    } catch (err) { showToast(err.message || 'ذخیره نشد', 'bad'); }\n    btn.disabled = false; btn.classList.remove('is-loading');\n  });\n  $('azbResetBtn')?.addEventListener('click', async function () {\n    if (!(await azConfirm({ title: 'بازنشانی تنظیمات', message: 'تنظیمات برند، متن‌ها و چیدمان به مقدار پیش‌فرض بازگردد؟', okText: 'بازنشانی', danger: true }))) return;\n    try {\n      var d = await bkFetchJson(API_ROOT + '/api/settings/reset', { method: 'POST', body: { section: 'branding' } });\n      fillBranding(d.settings.branding);\n      window.__bkApplyBrand(d.settings.branding);\n      bkApplyDensity(d.settings.branding.panelDefaultDensity || 'comfortable');\n      if (window.__bkDirty) window.__bkDirty.clear('branding');\n      if (window.__bkReloadGate) window.__bkReloadGate();\n      showToast('تنظیمات بازنشانی شد', 'ok');\n    } catch (err) { showToast(err.message || 'بازنشانی ناموفق بود', 'bad'); }\n  });\n\n  // Security & Backup\n  $('azsChangePwBtn')?.addEventListener('click', async function () {\n    var cur = $('azsCurPw').value, next = $('azsNewPw').value;\n    if (!cur || !next) { showToast('رمز فعلی و جدید را وارد کنید', 'warn'); return; }\n    if (next.length < 8) { showToast('رمز جدید حداقل ۸ کاراکتر باشد', 'warn'); return; }\n    try {\n      await bkFetchJson(API_ROOT + '/api/auth/change-password', { method: 'POST', body: { currentPassword: cur, newPassword: next } });\n      $('azsCurPw').value = ''; $('azsNewPw').value = '';\n      showToast('رمز عبور تغییر کرد', 'ok');\n    } catch (err) { showToast(err.message || 'تغییر رمز ناموفق بود', 'bad'); }\n  });\n  $('azsRotateTokBtn')?.addEventListener('click', async function () {\n    if (!(await azConfirm({ title: 'بازتولید توکن مالک', message: 'با بازتولید توکن، لینک‌های قبلی مالک فوراً از کار می‌افتند. ادامه می‌دهید؟', okText: 'بازتولید توکن', danger: true }))) return;\n    try {\n      await bkFetchJson(API_ROOT + '/api/auth/rotate-sub-token', { method: 'POST', body: {} });\n      showToast('توکن جدید مالک ساخته شد', 'ok');\n      if (window.__bkReloadGate) window.__bkReloadGate();\n    } catch (err) { showToast(err.message || 'ناموفق بود', 'bad'); }\n  });\n  $('azsRestoreFile')?.addEventListener('change', async function (e) {\n    var f = e.target.files && e.target.files[0]; if (!f) return;\n    try {\n      var obj = JSON.parse(await f.text());\n      if (!(await azConfirm({ title: 'بازیابی تنظیمات', message: 'تنظیمات فعلی با محتوای فایل بکاپ جایگزین شود؟', okText: 'بازیابی', danger: true }))) { e.target.value = ''; return; }\n      var d = await bkFetchJson(API_ROOT + '/api/backup/restore', { method: 'POST', body: obj });\n      fillBranding(d.settings.branding);\n      window.__bkApplyBrand(d.settings.branding);\n      if (window.__bkReloadProtocols) window.__bkReloadProtocols();\n      if (window.__bkReloadGate) window.__bkReloadGate();\n      showToast('تنظیمات بازیابی شد', 'ok');\n    } catch (err) { showToast(err.message || 'فایل بکاپ نامعتبر است', 'bad'); }\n    e.target.value = '';\n  });\n\n  load();\n})();\n\n// --- Command Palette (Ctrl/⌘ + K) ---\n(function () {\n  var ICON = {\n    page: '<path d=\"M4 5.5h16M4 12h16M4 18.5h16\"/>',\n    copy: '<rect x=\"9\" y=\"9\" width=\"11\" height=\"11\" rx=\"2\"/><path d=\"M15 5.5A2.5 2.5 0 0 0 12.5 3H6a2.5 2.5 0 0 0-2.5 2.5V12\"/>',\n    refresh: '<path d=\"M20 11a8 8 0 1 0-2.3 5.7\"/><path d=\"M20 5.5V11h-5.5\"/>',\n    bolt: '<path d=\"M13 2 3 14h8l-1 8 10-12h-8z\"/>'\n  };\n  function buildItems() {\n    var items = [];\n    document.querySelectorAll('.az-side a[data-page]').forEach(function (el) {\n      var label = (el.textContent || '').trim().replace(/\\d+|[۰-۹]+/g, '').trim();\n      var href = el.getAttribute('href');\n      if (href && label) items.push({ group: 'صفحه‌ها', label: label, hint: 'رفتن به ' + label, icon: ICON.page, run: function () { location.hash = href; } });\n    });\n    items.push({ group: 'کارها', label: 'کاربر جدید', hint: 'ساخت اشتراک جدید', icon: ICON.bolt, run: function () {\n      location.hash = '#/users'; setTimeout(function () { document.getElementById('azuNewBtn')?.click(); }, 90);\n    }});\n    items.push({ group: 'کارها', label: 'کپی لینک اشتراک مالک', hint: 'کپی لینک استاندارد', icon: ICON.copy, run: function () {\n      var inp = document.getElementById('urlSubCompat');\n      if (inp && inp.value) copyTextToClipboard(inp.value, 'کپی شد'); else location.hash = '#/subs';\n    }});\n    items.push({ group: 'کارها', label: 'ری‌استارت موتورها', hint: 'بارگذاری مجدد sing-box و xray', icon: ICON.refresh, run: async function () {\n      try { await bkFetchJson(API_ROOT + '/api/engines/restart', { method: 'POST', body: {} }); showToast('موتورها مجدداً بارگذاری شدند', 'ok'); }\n      catch (err) { showToast(err.message || 'خطا', 'bad'); }\n    }});\n    return items;\n  }\n  var backdrop = document.getElementById('azCmdBackdrop'), input = document.getElementById('azCmdInput'), list = document.getElementById('azCmdList');\n  var items = [], filtered = [], sel = 0;\n  function renderList() {\n    if (!list) return;\n    if (!filtered.length) { list.innerHTML = '<div class=\"az-cmd-empty\">نتیجه‌ای پیدا نشد</div>'; return; }\n    var html = '', lastGroup = '';\n    for (var i = 0; i < filtered.length; i++) {\n      var it = filtered[i];\n      if (it.group !== lastGroup) { html += '<div class=\"az-cmd-group\">' + escapeHtml(it.group) + '</div>'; lastGroup = it.group; }\n      html += '<div class=\"az-cmd-item' + (i === sel ? ' sel' : '') + '\" data-i=\"' + i + '\">' +\n        '<span class=\"az-cmd-item-ico\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\">' + it.icon + '</svg></span>' +\n        '<span class=\"az-cmd-item-text\"><b>' + escapeHtml(it.label) + '</b><small>' + escapeHtml(it.hint) + '</small></span></div>';\n    }\n    list.innerHTML = html;\n    list.querySelector('.az-cmd-item.sel')?.scrollIntoView?.({ block: 'nearest' });\n  }\n  function filter() {\n    var q = (input && input.value || '').trim().toLowerCase();\n    filtered = !q ? items.slice() : items.filter(function (it) { return (it.label + ' ' + it.hint).toLowerCase().indexOf(q) >= 0; });\n    if (sel >= filtered.length) sel = Math.max(0, filtered.length - 1);\n    renderList();\n  }\n  function openPalette() {\n    if (!backdrop) return; items = buildItems(); sel = 0; if (input) input.value = '';\n    filtered = items.slice(); renderList(); backdrop.classList.add('open');\n    setTimeout(function () { if (input) input.focus(); }, 20);\n  }\n  function closePalette() { backdrop?.classList.remove('open'); }\n  function runSel() { var it = filtered[sel]; if (!it) return; closePalette(); setTimeout(it.run, 10); }\n  if (backdrop) {\n    backdrop.addEventListener('click', function (e) { if (e.target === backdrop) closePalette(); });\n    input?.addEventListener('input', filter);\n    list?.addEventListener('click', function (e) {\n      var row = e.target.closest('.az-cmd-item'); if (!row) return;\n      sel = parseInt(row.getAttribute('data-i'), 10) || 0; runSel();\n    });\n    document.getElementById('azCmdBtn')?.addEventListener('click', openPalette);\n    document.addEventListener('keydown', function (e) {\n      var open = backdrop.classList.contains('open');\n      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); open ? closePalette() : openPalette(); return; }\n      if (!open) return;\n      if (e.key === 'Escape') { e.preventDefault(); closePalette(); }\n      else if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(filtered.length - 1, sel + 1); renderList(); }\n      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); renderList(); }\n      else if (e.key === 'Enter') { e.preventDefault(); runSel(); }\n    });\n  }\n})();\n\n// --- Node Search & Filter ---\n(function () {\n  var search = document.getElementById('azNodeSearch');\n  var chips = document.getElementById('azNodeChips');\n  var grid = document.getElementById('nodesContainer');\n  if (!search || !chips || !grid) return;\n  var proto = '';\n  function apply() {\n    var q = (search.value || '').trim().toLowerCase();\n    var items = [].slice.call(grid.children).filter(function (el) { return el.nodeType === 1 && el.classList.contains('node-item-card'); });\n    var shown = 0;\n    for (var i = 0; i < items.length; i++) {\n      var el = items[i];\n      var text = (el.textContent || '').toLowerCase();\n      var tokens = (el.getAttribute('data-proto') || '').toUpperCase().split(/\\s+/);\n      var okQ = !q || text.indexOf(q) >= 0 || tokens.join(' ').toLowerCase().indexOf(q) >= 0;\n      var okP = !proto || tokens.indexOf(proto) >= 0;\n      el.hidden = !(okQ && okP);\n      if (okQ && okP) shown++;\n    }\n    var empty = document.getElementById('azNodeEmpty');\n    if (empty) empty.hidden = shown > 0 || items.length === 0;\n  }\n  search.addEventListener('input', apply);\n  chips.addEventListener('click', function (e) {\n    var b = e.target.closest('.az-chipbtn'); if (!b) return;\n    proto = (b.getAttribute('data-proto') || '').toUpperCase();\n    chips.querySelectorAll('.az-chipbtn').forEach(function (x) { x.classList.toggle('on', x === b); });\n    apply();\n  });\n  new MutationObserver(apply).observe(grid, { childList: true });\n  document.getElementById('azNodeAntiDpi')?.addEventListener('click', function () {\n    if (__bkXrayUrl) {\n      window.open(__bkXrayUrl + (__bkXrayUrl.indexOf('?') >= 0 ? '&' : '?') + 'download=1', '_blank');\n      showToast('پروفایل Xray ضد فیلتر باز شد', 'ok');\n    } else {\n      location.hash = '#/subs';\n    }\n  });\n})();\n\n// --- 24h Traffic Chart (Mint download + Violet upload) ---\n(function () {\n  var svg = document.getElementById('azChartSvg');\n  var empty = document.getElementById('azChartEmpty');\n  var axis = document.getElementById('azChartAxis');\n  if (!svg) return;\n  var W = 720, H = 160, NS = 'http://www.w3.org/2000/svg';\n  var fmt = function (b) {\n    b = Number(b) || 0; var u = ['B', 'KB', 'MB', 'GB', 'TB'], i = 0;\n    while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }\n    return (i === 0 ? b.toFixed(0) : b.toFixed(b >= 100 ? 0 : b >= 10 ? 1 : 2)) + ' ' + u[i];\n  };\n  var el = function (name, attrs) {\n    var n = document.createElementNS(NS, name);\n    for (var k in attrs) if (attrs.hasOwnProperty(k)) n.setAttribute(k, attrs[k]);\n    return n;\n  };\n  var tip = null, hoverLine = null, state = null;\n\n  svg.addEventListener('pointermove', function (ev) {\n    if (!state || !hoverLine || !tip) return;\n    var r = svg.getBoundingClientRect(); if (!r.width || !r.height) return;\n    var rel = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));\n    var idx = Math.max(0, Math.min(state.n - 1, Math.round(rel * (state.n - 1))));\n    var p = state.view[idx];\n    hoverLine.setAttribute('x1', state.x(idx)); hoverLine.setAttribute('x2', state.x(idx));\n    hoverLine.setAttribute('opacity', '1');\n    var when = new Date(p.t);\n    var hh = String(when.getHours()).padStart(2, '0') + ':' + String(when.getMinutes()).padStart(2, '0');\n    tip.innerHTML = '<div dir=\"ltr\">' + hh + '</div><div dir=\"ltr\"><b>' + fmt(p.down) + '</b> ↓ · <b>' + fmt(p.up) + '</b> ↑</div>';\n    tip.style.left = Math.max(70, Math.min(r.width - 70, rel * r.width)) + 'px';\n    tip.style.top = Math.max(24, Math.min(r.height - 16, (Math.min(state.dlTop[idx], state.ulTop[idx]) / H) * r.height)) + 'px';\n    tip.classList.add('on');\n  });\n  svg.addEventListener('pointerleave', function () {\n    if (hoverLine) hoverLine.setAttribute('opacity', '0');\n    if (tip) tip.classList.remove('on');\n  });\n\n  function render(series) {\n    if (!series || !Array.isArray(series.points) || series.points.length < 2) { if (empty) empty.hidden = false; return; }\n    var pts = series.points, firstData = 0;\n    for (var i = 0; i < pts.length; i++) {\n      if ((pts[i].up || 0) + (pts[i].down || 0) > 0) { firstData = Math.max(0, i - 1); break; }\n      firstData = i;\n    }\n    var view = pts.slice(firstData); if (view.length < 2) view = pts.slice(-2);\n    var n = view.length, max = 1;\n    for (var j = 0; j < n; j++) max = Math.max(max, view[j].down || 0, view[j].up || 0);\n    max *= 1.15;\n    var stepX = W / Math.max(1, n - 1);\n    var y = function (v) { return H - (v / max) * (H - 12) - 4; };\n    var x = function (i) { return i * stepX; };\n    var dlTop = [], ulTop = [];\n    for (var k = 0; k < n; k++) { dlTop.push(y(view[k].down || 0)); ulTop.push(y(view[k].up || 0)); }\n    var linePath = function (tops) {\n      var p = ''; for (var a = 0; a < n; a++) p += (a ? ' L' : 'M') + x(a).toFixed(2) + ',' + tops[a].toFixed(2);\n      return p;\n    };\n    while (svg.firstChild) svg.removeChild(svg.firstChild);\n    [0.25, 0.5, 0.75].forEach(function (f) {\n      svg.appendChild(el('line', { x1: 0, y1: (H * f).toFixed(1), x2: W, y2: (H * f).toFixed(1), stroke: 'var(--chart-grid)', 'stroke-dasharray': '4 4', 'stroke-width': '1', 'vector-effect': 'non-scaling-stroke' }));\n    });\n    svg.appendChild(el('path', { d: linePath(ulTop), fill: 'none', stroke: 'var(--accent-2)', 'stroke-width': '2', 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round' }));\n    svg.appendChild(el('path', { d: linePath(dlTop), fill: 'none', stroke: 'var(--accent)', 'stroke-width': '2.2', 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round' }));\n    hoverLine = el('line', { x1: 0, y1: 0, x2: 0, y2: H, class: 'az-chart-hover', opacity: '0' });\n    svg.appendChild(hoverLine);\n    if (!tip) { tip = document.createElement('div'); tip.className = 'az-chart-tip'; svg.parentNode.appendChild(tip); }\n    state = { view: view, n: n, x: x, dlTop: dlTop, ulTop: ulTop };\n    if (axis) {\n      axis.innerHTML = [0, Math.floor((n - 1) / 2), n - 1].map(function (i) {\n        var d2 = new Date(view[i].t);\n        return '<span>' + faNum(String(d2.getHours()).padStart(2, '0') + ':' + String(d2.getMinutes()).padStart(2, '0')) + '</span>';\n      }).join('');\n    }\n    azSetText('azChartMax', fmt(max / 1.15) + ' / 5m');\n    if (empty) empty.hidden = true;\n\n    var hSvg = document.getElementById('azHomeChartSvg');\n    var hEmpty = document.getElementById('azHomeChartEmpty');\n    if (hSvg) {\n      var HW = 420, HH = 110, hsx = HW / Math.max(1, n - 1);\n      var hy = function (v) { return HH - (v / max) * (HH - 12) - 4; };\n      var dlL = '', ulL = '';\n      for (var m = 0; m < n; m++) {\n        dlL += (m === 0 ? 'M' : ' L') + (m * hsx).toFixed(1) + ',' + hy(view[m].down || 0).toFixed(1);\n        ulL += (m === 0 ? 'M' : ' L') + (m * hsx).toFixed(1) + ',' + hy(view[m].up || 0).toFixed(1);\n      }\n      hSvg.innerHTML =\n        '<line x1=\"0\" y1=\"' + (HH * 0.5) + '\" x2=\"' + HW + '\" y2=\"' + (HH * 0.5) + '\" stroke=\"var(--chart-grid)\" stroke-dasharray=\"4 4\" stroke-width=\"1\" vector-effect=\"non-scaling-stroke\"/>' +\n        '<path d=\"' + ulL + '\" fill=\"none\" stroke=\"var(--accent-2)\" stroke-width=\"1.8\" vector-effect=\"non-scaling-stroke\" stroke-linejoin=\"round\"/>' +\n        '<path d=\"' + dlL + '\" fill=\"none\" stroke=\"var(--accent)\" stroke-width=\"2\" vector-effect=\"non-scaling-stroke\" stroke-linejoin=\"round\"/>';\n      if (hEmpty) hEmpty.hidden = true;\n    }\n  }\n  window.__bkChart = render;\n})();\n\n// --- Health, System Resources, Real Tests & Live Logs View ---\n(function () {\n  var $ = function (id) { return document.getElementById(id); };\n  if (!$('viewHealth')) return;\n  var API = API_ROOT + '/api/health';\n  var state = { data: null, results: null, busy: false, at: 0, logEngine: 'singbox' };\n\n  function scoreOf(d, results) {\n    if (!d) return null;\n    var s = 100, w = (d.warnings || []).length;\n    s -= Math.min(48, w * 12);\n    var eng = (d.checks && d.checks.engines) || {};\n    if (!eng.singbox) s -= 20;\n    if (!eng.modernSingBox) s -= 8;\n    if (d.checks && d.checks.host && d.checks.host.local) s -= 10;\n    if (d.checks && d.checks.cert && d.checks.cert.daysLeft <= 7) s -= 6;\n    s = Math.max(0, Math.min(100, s));\n    var tested = (results || []).filter(function (r) { return !r.skipped; });\n    if (tested.length) {\n      var ok = tested.filter(function (r) { return r.ok; }).length;\n      s = Math.round(s * 0.6 + (ok / tested.length) * 40);\n    }\n    return Math.max(0, Math.min(100, s));\n  }\n  function paintScore(score) {\n    var ring = $('azhRing'), num = $('azhScoreNum');\n    if (score == null) { azSetText('azhScoreNum', '—'); return; }\n    if (num) num.textContent = faNum(score);\n    if (ring) {\n      var C = 2 * Math.PI * 52;\n      ring.style.strokeDasharray = C.toFixed(2);\n      ring.style.strokeDashoffset = (C * (1 - score / 100)).toFixed(2);\n    }\n    var card = document.querySelector('.azh-score');\n    if (card) { card.classList.toggle('is-warn', score < 80 && score >= 55); card.classList.toggle('is-bad', score < 55); }\n    azSetText('azNavHealth', faNum(score));\n  }\n  function fact(label, value, tone, ltr) {\n    return '<div class=\"azh-fact\"' + (tone ? ' data-tone=\"' + tone + '\"' : '') + '>' +\n      '<span class=\"azh-fact-k\">' + escapeHtml(label) + '</span>' +\n      '<b class=\"azh-fact-v\"' + (ltr ? ' dir=\"ltr\"' : '') + '>' + escapeHtml(value) + '</b></div>';\n  }\n  function renderFacts(d) {\n    var box = $('azhFacts'); if (!box || !d) return;\n    var c = d.checks || {}, eng = c.engines || {}, q = d.quality || {}, cert = c.cert;\n    var html = '';\n    html += fact('موتور sing-box', eng.singbox ? ('v' + (eng.singboxVersion || '?')) : 'اجرا نشده', eng.singbox ? 'ok' : 'bad', true);\n    html += fact('موتور Xray', eng.xray ? ('v' + (eng.xrayVersion || '?')) : 'غیرفعال', eng.xray ? 'ok' : 'idle', true);\n    html += fact('کانفیگ‌های خروجی', faNum(q.total || 0) + ' کل (' + faNum(q.reality || 0) + ' Reality)', 'ok');\n    html += fact('نقاط Reality', faNum((d.reality || []).length), 'ok');\n    html += fact('DNS سرور', c.dns && c.dns.system && c.dns.system.ok ? (c.dns.system.ms + ' ms') : 'خطا', c.dns && c.dns.system && c.dns.system.ok ? 'ok' : 'bad', true);\n    if (cert) html += fact('گواهی TLS', faNum(cert.daysLeft) + ' روز', cert.daysLeft <= 7 ? 'warn' : 'ok');\n    html += fact('پورت عمومی', String(c.publicPort || '—'), 'idle', true);\n    box.innerHTML = html;\n  }\n  function renderSystem(sys) {\n    var box = $('azhSystem'); if (!box || !sys) return;\n    var pct = sys.mem ? Math.min(100, Math.max(0, sys.mem.pct || 0)) : 0;\n    var memTone = pct >= 85 ? 'bad' : (pct >= 70 ? 'warn' : 'ok');\n    var loads = Array.isArray(sys.loadAvg) ? sys.loadAvg : (Array.isArray(sys.load) ? sys.load : []);\n    var loadStr = loads.length ? (' · Load: ' + Number(loads[0] || 0).toFixed(2)) : '';\n    box.innerHTML =\n      '<div class=\"az-sys-card\">' +\n        '<div class=\"az-sys-top\"><span>مصرف رم سرور</span><b>' + faNum(pct) + '٪</b></div>' +\n        '<div class=\"az-sys-bar ' + memTone + '\"><i style=\"width:' + pct + '%\"></i></div>' +\n        '<small>' + bkFmtBytes(sys.mem ? sys.mem.used : 0) + ' از ' + bkFmtBytes(sys.mem ? sys.mem.total : 0) + '</small>' +\n      '</div>' +\n      '<div class=\"az-sys-card\">' +\n        '<div class=\"az-sys-top\"><span>پردازنده و حافظه پنل</span><bdi dir=\"ltr\"><b>' + (sys.cpuCount || 1) + ' vCPU</b></bdi></div>' +\n        '<small dir=\"ltr\">Heap: ' + azFmtRate(sys.proc ? sys.proc.heapUsed : 0) + ' · RSS: ' + azFmtRate(sys.proc ? sys.proc.rss : 0) + loadStr + '</small>' +\n      '</div>' +\n      '<div class=\"az-sys-card\">' +\n        '<div class=\"az-sys-top\"><span>محیط اجرا</span><bdi dir=\"ltr\"><b>' + escapeHtml(sys.nodeVersion || '') + '</b></bdi></div>' +\n        '<small><bdi dir=\"ltr\">' + escapeHtml((sys.platform || '') + ' / ' + (sys.arch || '')) + '</bdi> · آپ‌تایم: ' + bkFmtUptime(sys.uptimeSec) + '</small>' +\n      '</div>';\n  }\n  function renderWarnings(d) {\n    var box = $('azhWarn'); if (!box) return;\n    var list = (d && d.warnings) || [], advice = (d && d.advisories) || [];\n    if (!list.length && !advice.length) { box.hidden = true; box.innerHTML = ''; return; }\n    box.hidden = false;\n    var html = '';\n    if (list.length) html += '<div class=\"azh-warn-head\">' + faNum(list.length) + ' مورد نیازمند توجه</div><ul>' + list.map(function (w) { return '<li>' + escapeHtml(w) + '</li>'; }).join('') + '</ul>';\n    if (advice.length) html += '<div class=\"azh-advice-head\">پیشنهاد بهینه‌سازی</div><ul>' + advice.map(function (w) { return '<li>' + escapeHtml(w) + '</li>'; }).join('') + '</ul>';\n    box.innerHTML = html;\n  }\n  function isBenignLogLine(text) {\n    return /is deprecated|Please migrate|transport\\/internet\\/splithttp:\\s*failed to serve HTTP for XHTTP\\s*>\\s*http:\\s*Server closed|inbound\\/vless\\[vless-reality-in(?:-\\d+)?\\]:\\s*process connection from 127\\.0\\.0\\.1:\\d+:\\s*(?:EOF|connection reset by peer|TLS handshake:\\s*REALITY:\\s*processed invalid connection)/i.test(String(text || ''));\n  }\n  function renderEngineErrors(d) {\n    var box = $('azhEngineErrors'); if (!box) return;\n    var ee = (d && d.checks && d.checks.engineErrors) || {};\n    var items = [];\n    (ee.singbox || []).slice(-4).forEach(function (l) { items.push({ eng: 'sing-box', text: l }); });\n    (ee.xray || []).slice(-4).forEach(function (l) { items.push({ eng: 'xray', text: l }); });\n    items = items.filter(function (it) { return !isBenignLogLine(it.text); });\n    if (!items.length) { box.hidden = true; box.innerHTML = ''; return; }\n    box.hidden = false;\n    box.innerHTML = '<div class=\"azh-errors-head\"><b>آخرین خطاهای موتورها</b><small style=\"color:var(--text-muted)\">خطوط عادی ری‌لود فیلتر شده‌اند</small></div>' +\n      items.slice(-5).map(function (it) {\n        return '<div class=\"azh-err-line\"><span class=\"azh-err-eng\" data-eng=\"' + escapeHtml(it.eng) + '\">' + escapeHtml(it.eng) + '</span><code dir=\"ltr\">' + escapeHtml(String(it.text).slice(0, 260)) + '</code></div>';\n      }).join('');\n  }\n  function pill(ok, text) {\n    var p = $('azhPill'); if (!p) return;\n    var dot = p.querySelector('.az-dot');\n    if (dot) { dot.classList.toggle('ok', !!ok); dot.classList.toggle('bad', !ok); dot.classList.remove('idle'); }\n    azSetText('azhPillText', text);\n  }\n  function renderRows(results) {\n    var body = $('azhRows'); if (!body) return;\n    if (!results || !results.length) { body.innerHTML = '<tr><td colspan=\"4\" class=\"azh-empty\">هنوز تستی اجرا نشده است.</td></tr>'; return; }\n    body.innerHTML = results.map(function (r) {\n      var skip = !!r.skipped, ok = !!r.ok;\n      var ms = ok ? (r.ms + ' ms') : '—';\n      var tone = skip ? 'idle' : (ok ? (r.ms < 400 ? 'ok' : r.ms < 900 ? 'warn' : 'bad') : 'bad');\n      var badge = skip\n        ? '<span class=\"azh-state skip\">رد شده</span>'\n        : (ok ? '<span class=\"azh-state ok\">متصل</span>' : '<span class=\"azh-state bad\">' + escapeHtml(String(r.error || 'ناموفق').slice(0, 42)) + '</span>');\n      return '<tr>' +\n        '<td><bdi dir=\"auto\">' + escapeHtml(String(r.name || '').replace(/^.*?-\\s*/, '')) + '</bdi></td>' +\n        '<td><span class=\"azh-proto\">' + escapeHtml(r.type || '') + '</span></td>' +\n        '<td dir=\"ltr\"><span class=\"azh-ms\" data-tone=\"' + tone + '\">' + ms + '</span></td>' +\n        '<td>' + badge + '</td></tr>';\n    }).join('');\n  }\n  function renderFoot() {\n    var box = $('azhFoot'); if (!box) return;\n    var bits = [];\n    if (state.at) bits.push('آخرین تست: ' + new Date(state.at).toLocaleTimeString('fa-IR'));\n    var tested = (state.results || []).filter(function (r) { return !r.skipped; });\n    if (tested.length) bits.push(faNum(tested.filter(function (r) { return r.ok; }).length) + ' از ' + faNum(tested.length) + ' کانفیگ متصل');\n    box.textContent = bits.join(' · ');\n  }\n  async function loadSystem() {\n    try { var s = await bkFetchJson(API_ROOT + '/api/system'); if (s && s.system) renderSystem(s.system); } catch (_) {}\n  }\n  var lastLogLines = [], logLevel = 'all';\n  function paintLogs() {\n    var box = $('azLogBox'); if (!box) return;\n    azSetText('azLogTitle', state.logEngine === 'xray' ? 'xray.log' : 'sing-box.log');\n    if (!lastLogLines.length) { box.textContent = 'فایل لاگ ' + state.logEngine + ' خالی است.'; return; }\n    var filtered = lastLogLines.filter(function (line) {\n      if (logLevel === 'err') return /FATAL|ERROR|panic|failed/i.test(line) && !isBenignLogLine(line);\n      if (logLevel === 'warn') return /WARN|FATAL|ERROR|panic|failed/i.test(line) && !isBenignLogLine(line);\n      return true;\n    });\n    if (!filtered.length) { box.textContent = 'موردی با این فیلتر پیدا نشد.'; return; }\n    box.innerHTML = filtered.map(function (line) {\n      var cls = (!isBenignLogLine(line) && /FATAL|ERROR|panic|failed/i.test(line)) ? 'err' : ((!isBenignLogLine(line) && /WARN/i.test(line)) ? 'warn' : (/INFO/i.test(line) ? 'info' : ''));\n      return cls ? '<span class=\"' + cls + '\">' + escapeHtml(line) + '</span>' : escapeHtml(line);\n    }).join('\\n');\n    box.scrollTop = box.scrollHeight;\n  }\n  async function loadLogs() {\n    var box = $('azLogBox'); if (!box) return;\n    try {\n      var d = await bkFetchJson(API_ROOT + '/api/logs?lines=180');\n      var rec = d && d[state.logEngine];\n      lastLogLines = (rec && rec.exists && Array.isArray(rec.lines)) ? rec.lines : [];\n      paintLogs();\n    } catch (err) { box.textContent = 'خطا در خواندن لاگ: ' + (err.message || ''); }\n  }\n  $('azLogLevel')?.addEventListener('click', function (e) {\n    var b = e.target.closest('button[data-lvl]'); if (!b) return;\n    logLevel = b.getAttribute('data-lvl') || 'all';\n    document.querySelectorAll('#azLogLevel button').forEach(function (x) { x.classList.toggle('on', x === b); });\n    paintLogs();\n  });\n  $('azLogCopy')?.addEventListener('click', function () {\n    if (!lastLogLines.length) { showToast('لاگی برای کپی نیست', 'warn'); return; }\n    copyTextToClipboard(lastLogLines.join('\\n'), 'لاگ کپی شد');\n  });\n  $('azLogDownload')?.addEventListener('click', function () {\n    if (!lastLogLines.length) { showToast('لاگی برای دانلود نیست', 'warn'); return; }\n    var blob = new Blob([lastLogLines.join('\\n')], { type: 'text/plain;charset=utf-8' });\n    var a = document.createElement('a');\n    a.href = URL.createObjectURL(blob);\n    a.download = (state.logEngine === 'xray' ? 'xray' : 'sing-box') + '.log';\n    document.body.appendChild(a); a.click(); document.body.removeChild(a);\n    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);\n    showToast('فایل لاگ دانلود شد', 'ok');\n  });\n  async function load() {\n    try {\n      var d = await bkFetchJson(API);\n      state.data = d;\n      if (Array.isArray(d.results) && d.results.length && !state.results) {\n        state.results = d.results; state.at = d.probeAt || Date.now();\n        renderRows(state.results); renderFoot();\n      }\n      renderFacts(d); renderWarnings(d); renderEngineErrors(d); paintScore(scoreOf(d, state.results));\n      pill(!!d.ok, d.ok ? 'همه‌چیز سالم است' : 'نیازمند توجه');\n    } catch (_) { pill(false, 'اتصال به سرور برقرار نشد'); paintScore(0); }\n    loadSystem();\n  }\n  async function runTests() {\n    if (state.busy) return; state.busy = true;\n    var btn = $('azhRun'); if (btn) { btn.disabled = true; btn.classList.add('is-loading'); }\n    var body = $('azhRows'); if (body) body.innerHTML = '<tr><td colspan=\"4\" class=\"azh-empty\"><span class=\"az-skel\"></span></td></tr>';\n    try {\n      var d = await bkFetchJson(API + '/test', { method: 'POST', body: {} });\n      state.results = d.results || []; state.at = d.at || Date.now();\n      renderRows(state.results); renderFoot(); paintScore(scoreOf(state.data, state.results));\n      var tested = state.results.filter(function (x) { return !x.skipped; });\n      var ok = tested.filter(function (x) { return x.ok; }).length;\n      showToast(faNum(ok) + ' از ' + faNum(tested.length) + ' کانفیگ متصل شد', ok === tested.length && tested.length > 0 ? 'ok' : 'warn');\n      if (window.__bkReloadGate) window.__bkReloadGate();\n    } catch (err) {\n      if (body) body.innerHTML = '<tr><td colspan=\"4\" class=\"azh-empty\">تست انجام نشد؛ دوباره تلاش کنید.</td></tr>';\n      showToast(err.message || 'تست ناموفق بود', 'bad');\n    }\n    state.busy = false; if (btn) { btn.disabled = false; btn.classList.remove('is-loading'); }\n  }\n  $('azhRun')?.addEventListener('click', runTests);\n  $('azhRefresh')?.addEventListener('click', function () { load(); loadLogs(); });\n  $('azhRestartBtn')?.addEventListener('click', async function () {\n    var b = $('azhRestartBtn'); b.disabled = true;\n    try { await bkFetchJson(API_ROOT + '/api/engines/restart', { method: 'POST', body: {} }); showToast('موتورها مجدداً بارگذاری شدند', 'ok'); load(); }\n    catch (err) { showToast(err.message || 'خطا', 'bad'); }\n    b.disabled = false;\n  });\n  $('azLogEngine')?.addEventListener('click', function (e) {\n    var b = e.target.closest('button[data-log]'); if (!b) return;\n    state.logEngine = b.getAttribute('data-log');\n    document.querySelectorAll('#azLogEngine button').forEach(function (x) { x.classList.toggle('on', x === b); });\n    loadLogs();\n  });\n  $('azLogRefresh')?.addEventListener('click', loadLogs);\n  window.addEventListener('hashchange', function () { if (/health|quality|status|logs/.test(window.location.hash)) { load(); loadLogs(); } });\n  (function schedule() {\n    setTimeout(async function () {\n      if ($('viewHealth').classList.contains('active') && document.visibilityState === 'visible') await load();\n      schedule();\n    }, 30000);\n  })();\n  load();\n})();\n\n// --- Updates Modal (Panel self-update + sing-box / Xray-core updates) ---\n(function () {\n  var $ = function (id) { return document.getElementById(id); };\n  var btn = $('azUpdatesBtn');\n  var modal = $('updatesModal');\n  if (!btn || !modal) return;\n  var dot = $('azUpdatesDot');\n  var body = $('updatesModalBody');\n  var lastMeta = $('updatesLastMeta');\n  var checkBtn = $('updatesCheckBtn');\n  var closeBtn = $('updatesCloseBtn');\n  var cancelBtn = $('updatesDoneBtn');\n  var API = API_ROOT + '/api/updates';\n  var pollTimer = null;\n  var lastData = null;\n  var lastFocus = null;\n  var wasRestarting = false;\n\n  function fmtTime(ts) {\n    if (!ts) return 'بررسی نشده';\n    try { return new Date(ts).toLocaleString('fa-IR', { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' }); }\n    catch (_) { return '—'; }\n  }\n\n  function renderCoreCard(c) {\n    var hasUpd = !!c.updateAvailable;\n    var badge = !c.exists\n      ? '<span class=\"az-badge\">نصب نشده</span>'\n      : (hasUpd\n        ? '<span class=\"az-badge ok\"><span class=\"az-dot ok\" aria-hidden=\"true\"></span>نسخه جدید موجود</span>'\n        : '<span class=\"az-badge\"><span class=\"az-dot idle\" aria-hidden=\"true\"></span>به‌روز</span>');\n    var instVer = c.installed ? ('v' + escapeHtml(c.installed)) : '—';\n    var latVer = c.latestStable ? ('v' + escapeHtml(c.latestStable)) : '—';\n    var dis = lastData && lastData.busy ? ' disabled' : '';\n    return '<div class=\"az-upd-card\">' +\n      '<div class=\"az-upd-card-top\">' +\n        '<div class=\"az-upd-info\"><b><bdi dir=\"ltr\">' + escapeHtml(c.label) + '</bdi></b><small>' + escapeHtml(c.desc || '') + '</small></div>' +\n        badge +\n      '</div>' +\n      '<div class=\"az-upd-vers\">' +\n        '<span>فعلی: <code dir=\"ltr\">' + instVer + '</code></span>' +\n        '<span>آخرین پایدار: <code dir=\"ltr\">' + latVer + '</code></span>' +\n      '</div>' +\n      '<div class=\"az-upd-actions\">' +\n        (hasUpd && c.latestStable\n          ? '<button type=\"button\" class=\"az-btn az-btn--secondary az-btn--sm\" data-upd-core=\"' + escapeHtml(c.id) + '\" data-upd-ver=\"' + escapeHtml(c.latestStable) + '\"' + dis + '>بروزرسانی هسته</button>'\n          : '') +\n        (c.latestNotesUrl\n          ? '<a class=\"az-btn az-btn--ghost az-btn--sm\" href=\"' + escapeHtml(c.latestNotesUrl) + '\" target=\"_blank\" rel=\"noopener\">تغییرات در GitHub</a>'\n          : '') +\n      '</div>' +\n    '</div>';\n  }\n\n  function render(d) {\n    lastData = d;\n    if (dot) dot.hidden = !d.hasUpdate;\n    if (lastMeta) lastMeta.textContent = 'آخرین بررسی: ' + fmtTime(d.lastCheckAt);\n    var p = d.panel || {};\n    var prog = p.progress || {};\n    var busyAll = !!d.busy;\n\n    var pBadge = p.updateAvailable\n      ? '<span class=\"az-badge ok\"><span class=\"az-dot ok\" aria-hidden=\"true\"></span>نسخه جدید موجود</span>'\n      : '<span class=\"az-badge\"><span class=\"az-dot idle\" aria-hidden=\"true\"></span>به‌روز</span>';\n\n    var panelStatusHtml = '';\n    if (prog.active || (prog.step && prog.step !== 'idle' && prog.step !== 'done' && prog.step !== 'failed')) {\n      panelStatusHtml = '<div class=\"az-upd-progress\"><span>' + escapeHtml(prog.message || 'در حال انجام عملیات…') + '</span></div>';\n    } else if (prog.step === 'failed' && prog.error) {\n      panelStatusHtml = '<div class=\"az-upd-msg bad\">' + escapeHtml(prog.error) + '</div>';\n    } else if (p.lastResult && p.lastResult.message) {\n      panelStatusHtml = '<div class=\"az-upd-msg ' + (p.lastResult.ok ? 'ok' : 'bad') + '\">' + escapeHtml(p.lastResult.message) + '</div>';\n    }\n    if (d.lastCheckError) {\n      panelStatusHtml += '<div class=\"az-upd-msg bad\">' + escapeHtml(d.lastCheckError) + '</div>';\n    }\n\n    var canInstallPanel = !!(p.updateAvailable && p.hasAsset);\n    var noAssetNote = (p.updateAvailable && !p.hasAsset)\n      ? '<div class=\"az-upd-msg\">نسخه جدید شناسایی شد، اما آرشیو نصبی رسمی (<bdi dir=\"ltr\">.tar.gz + .sha256</bdi>) در آن ریلیز پیدا نشد.</div>'\n      : '';\n\n    var coreProg = (d.coresProgress && d.coresProgress.active)\n      ? '<div class=\"az-upd-progress\"><span><bdi dir=\"ltr\">' + escapeHtml(d.coresProgress.core || '') + '</bdi>: ' + escapeHtml(d.coresProgress.message || 'در حال بروزرسانی…') + '</span></div>'\n      : (d.coresProgress && d.coresProgress.step === 'failed' && d.coresProgress.error\n        ? '<div class=\"az-upd-msg bad\">' + escapeHtml(d.coresProgress.error) + '</div>'\n        : (d.coresProgress && d.coresProgress.step === 'done' && d.coresProgress.message\n          ? '<div class=\"az-upd-msg ok\">' + escapeHtml(d.coresProgress.message) + '</div>'\n          : ''));\n\n    body.innerHTML =\n      '<div class=\"az-upd-section\">' +\n        '<div class=\"az-upd-section-title\">پنل مدیریت</div>' +\n        '<div class=\"az-upd-card\">' +\n          '<div class=\"az-upd-card-top\">' +\n            '<div class=\"az-upd-info\"><b>AZ Panel</b><small>دانلود از GitHub Releases با بررسی SHA-256، بکاپ خودکار و بازگشت در صورت خطا</small></div>' +\n            pBadge +\n          '</div>' +\n          '<div class=\"az-upd-vers\">' +\n            '<span>فعلی: <code dir=\"ltr\">v' + escapeHtml(p.installed || '—') + '</code></span>' +\n            '<span>آخرین پایدار: <code dir=\"ltr\">' + (p.latest ? ('v' + escapeHtml(p.latest)) : '—') + '</code></span>' +\n          '</div>' +\n          panelStatusHtml +\n          noAssetNote +\n          '<label class=\"az-switch-card\">' +\n            '<span><b>بروزرسانی خودکار پنل</b><small>هر ۶ ساعت نسخه‌های پایدار را بررسی و پس از تأیید SHA-256 نصب و ری‌استارت می‌کند</small></span>' +\n            '<input type=\"checkbox\" id=\"updatesPanelAuto\"' + (p.autoUpdate ? ' checked' : '') + (busyAll ? ' disabled' : '') + '><i></i>' +\n          '</label>' +\n          '<div class=\"az-upd-actions\">' +\n            (canInstallPanel\n              ? '<button type=\"button\" class=\"az-btn az-btn--primary az-btn--sm\" id=\"updatesInstallPanelBtn\"' + (busyAll ? ' disabled' : '') + '>دانلود و نصب <bdi dir=\"ltr\">v' + escapeHtml(p.latest) + '</bdi></button>'\n              : '') +\n            (p.notesUrl\n              ? '<a class=\"az-btn az-btn--ghost az-btn--sm\" href=\"' + escapeHtml(p.notesUrl) + '\" target=\"_blank\" rel=\"noopener\">تغییرات در GitHub</a>'\n              : '') +\n          '</div>' +\n        '</div>' +\n      '</div>' +\n      '<div class=\"az-upd-section\">' +\n        '<div class=\"az-upd-section-title\">هسته‌های پروکسی</div>' +\n        coreProg +\n        (d.cores || []).map(renderCoreCard).join('') +\n      '</div>';\n\n    if (busyAll || (prog && prog.active)) startPoll();\n    else stopPoll();\n  }\n\n  async function loadStatus() {\n    try {\n      var d = await bkFetchJson(API);\n      if (d && d.ok) {\n        if (wasRestarting) {\n          wasRestarting = false;\n          showToast('پنل با موفقیت راه‌اندازی مجدد شد', 'ok');\n          setTimeout(function () { location.reload(); }, 900);\n          return;\n        }\n        render(d);\n      }\n    } catch (_) {\n      if (wasRestarting && modal.classList.contains('open')) {\n        body.innerHTML = '<div class=\"az-upd-progress\"><span>در حال راه‌اندازی مجدد پنل و برقراری اتصال…</span></div>';\n      }\n    }\n  }\n\n  function startPoll() {\n    if (pollTimer) return;\n    pollTimer = setInterval(loadStatus, 1400);\n  }\n  function stopPoll() {\n    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }\n  }\n\n  function openModal() {\n    lastFocus = document.activeElement;\n    modal.classList.add('open');\n    loadStatus();\n    setTimeout(function () { closeBtn?.focus(); }, 20);\n  }\n  function closeModal() {\n    modal.classList.remove('open');\n    if (!wasRestarting) stopPoll();\n    if (lastFocus && typeof lastFocus.focus === 'function') { try { lastFocus.focus(); } catch (_) {} }\n  }\n\n  btn.addEventListener('click', openModal);\n  closeBtn?.addEventListener('click', closeModal);\n  cancelBtn?.addEventListener('click', closeModal);\n  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });\n  modal.addEventListener('keydown', function (e) {\n    if (e.key === 'Escape') { closeModal(); return; }\n    azTrapFocus(modal, e);\n  });\n\n  checkBtn?.addEventListener('click', async function () {\n    checkBtn.disabled = true; checkBtn.classList.add('is-loading');\n    try {\n      var d = await bkFetchJson(API + '/check', { method: 'POST', body: {} });\n      if (d && d.ok) {\n        render(d);\n        showToast(d.hasUpdate ? 'نسخه جدید یافت شد' : 'پنل و هسته‌ها به‌روز هستند', d.hasUpdate ? 'ok' : 'info');\n      }\n    } catch (err) {\n      showToast(err.message || 'بررسی بروزرسانی ناموفق بود', 'bad');\n    }\n    checkBtn.disabled = false; checkBtn.classList.remove('is-loading');\n  });\n\n  body?.addEventListener('change', async function (e) {\n    if (e.target && e.target.id === 'updatesPanelAuto') {\n      var on = !!e.target.checked;\n      try {\n        var d = await bkFetchJson(API + '/panel/settings', { method: 'POST', body: { autoUpdate: on } });\n        if (d && d.ok) showToast(on ? 'بروزرسانی خودکار پنل فعال شد' : 'بروزرسانی خودکار پنل غیرفعال شد', 'ok');\n      } catch (err) {\n        e.target.checked = !on;\n        showToast(err.message || 'ذخیره تنظیمات ناموفق بود', 'bad');\n      }\n    }\n  });\n\n  body?.addEventListener('click', async function (e) {\n    var pb = e.target.closest('#updatesInstallPanelBtn');\n    if (pb) {\n      var ver = lastData && lastData.panel ? lastData.panel.latest : '';\n      if (!(await azConfirm({ title: 'بروزرسانی پنل به نسخه v' + ver, message: 'نسخه جدید از GitHub دریافت و پس از تأیید SHA-256 و بکاپ فایل‌های برنامه نصب می‌شود. داده‌های کاربران حفظ می‌شوند و پنل یک‌بار ری‌استارت می‌شود.', okText: 'دانلود و نصب', danger: false }))) return;\n      pb.disabled = true;\n      try {\n        await bkFetchJson(API + '/panel', { method: 'POST', body: {} });\n        wasRestarting = true;\n        showToast('دانلود و نصب نسخه جدید آغاز شد', 'info');\n        startPoll();\n        loadStatus();\n      } catch (err) {\n        pb.disabled = false;\n        showToast(err.message || 'شروع بروزرسانی ناموفق بود', 'bad');\n      }\n      return;\n    }\n    var cb = e.target.closest('button[data-upd-core]');\n    if (cb) {\n      var core = cb.getAttribute('data-upd-core');\n      var cver = cb.getAttribute('data-upd-ver');\n      if (!(await azConfirm({ title: 'بروزرسانی ' + core, message: 'نسخه ' + cver + ' از GitHub دریافت، با SHA-256 بررسی و با کانفیگ فعلی تست می‌شود. در صورت خطا نسخه قبلی بازگردانده خواهد شد.', okText: 'بروزرسانی هسته', danger: false }))) return;\n      cb.disabled = true;\n      try {\n        await bkFetchJson(API_ROOT + '/api/cores/install', { method: 'POST', body: { core: core, version: cver } });\n        showToast('بروزرسانی ' + core + ' آغاز شد', 'info');\n        startPoll();\n        loadStatus();\n      } catch (err) {\n        cb.disabled = false;\n        showToast(err.message || 'شروع بروزرسانی هسته ناموفق بود', 'bad');\n      }\n    }\n  });\n\n  loadStatus();\n  setInterval(function () { if (document.visibilityState === 'visible') loadStatus(); }, 15 * 60 * 1000);\n})();\n\n\n/* AZ local enhancements */\n/* AZ Panel enhancements companion script (protocol quick presets + dirty bar ARIA sync). */\n(function () {\n  'use strict';\n\n  function syncDirtyBar() {\n    var bar = document.getElementById('azDirtyBar');\n    if (!bar) return;\n    var open = bar.classList.contains('open');\n    bar.hidden = !open;\n    bar.setAttribute('aria-hidden', open ? 'false' : 'true');\n  }\n\n  function markDirty(scope) {\n    if (window.__bkDirty && typeof window.__bkDirty.set === 'function') window.__bkDirty.set(scope, true);\n  }\n\n  function setValue(id, value) {\n    var el = document.getElementById(id);\n    if (!el) return;\n    el.value = String(value);\n    el.dispatchEvent(new Event('input', { bubbles: true }));\n    el.dispatchEvent(new Event('change', { bubbles: true }));\n  }\n\n  function setChecked(id, value) {\n    var el = document.getElementById(id);\n    if (!el) return;\n    el.checked = !!value;\n    el.dispatchEvent(new Event('change', { bubbles: true }));\n  }\n\n  function setProtocols(keys) {\n    document.querySelectorAll('#azpEnableGrid [data-pen]').forEach(function (el) {\n      var key = el.getAttribute('data-pen');\n      if (Object.prototype.hasOwnProperty.call(keys, key)) {\n        el.checked = !!keys[key];\n        el.dispatchEvent(new Event('change', { bubbles: true }));\n      }\n    });\n  }\n\n  function applyPreset(name, button) {\n    var presets = {\n      balanced: {\n        reality: true, vlessXhttp: true, vlessWsTls: true, vmessWsTls: true,\n        trojanWsTls: true, vlessGrpcTls: true, vlessWs: true, vmessWs: true,\n        trojanWs: true, vlessGrpc: true\n      },\n      compatibility: {\n        reality: true, vlessXhttp: true, vlessWsTls: true, vmessWsTls: true,\n        trojanWsTls: true, vlessGrpcTls: true, vlessWs: true, vmessWs: true,\n        trojanWs: true, vlessGrpc: true\n      },\n      stealth: {\n        reality: true, vlessXhttp: true, vlessWsTls: true,\n        vlessGrpcTls: true, vlessWs: false, vmessWs: false, trojanWs: false,\n        vlessGrpc: false, vmessWsTls: false, trojanWsTls: false\n      }\n    };\n    var p = presets[name];\n    if (!p) return;\n    setProtocols(p);\n    setChecked('azpFragEnabled', name !== 'compatibility');\n    setChecked('azpNoiseEnabled', false);\n    setValue('azpFragPackets', 'tlshello');\n    setValue('azpFragLength', name === 'stealth' ? '80-180' : '100-200');\n    setValue('azpFragInterval', name === 'stealth' ? '8-18' : '10-20');\n    setValue('azpXhttpMode', 'packet-up');\n    setChecked('azpXhttpXmux', true);\n    setChecked('azpXhttpNoGrpc', false);\n    setChecked('azpMuxEnabled', true);\n    setChecked('azpMuxPadding', true);\n    setChecked('azpTfo', true);\n    setChecked('azpMptcp', false);\n    setChecked('azpEncOnly', true);\n    setValue('azpDnsMode', 'doh');\n    setValue('azpServerDns', 'local');\n    setValue('azpRoutingMode', name === 'compatibility' ? 'global' : 'private-bypass');\n    setChecked('azpBlockQuic', name === 'stealth');\n    markDirty('protocols');\n    document.querySelectorAll('.az-enhance-toolbar .az-btn[data-preset]').forEach(function (el) {\n      el.classList.toggle('is-selected', el === button);\n    });\n    var status = document.querySelector('.az-enhance-status');\n    if (status) {\n      status.textContent = name === 'stealth'\n        ? 'پروفایل ضد DPI آماده شد؛ پیش از ذخیره SNI و Reality را بررسی کنید.'\n        : (name === 'compatibility' ? 'پروفایل سازگاری آماده شد.' : 'پروفایل متعادل آماده شد.');\n    }\n  }\n\n  function mountProtocolPresets() {\n    var view = document.getElementById('viewProtocols');\n    var tabs = document.getElementById('azpTabs');\n    if (!view || !tabs || document.getElementById('azProtocolPresets')) return;\n    var wrap = document.createElement('div');\n    wrap.id = 'azProtocolPresets';\n    wrap.className = 'az-enhance-toolbar';\n    wrap.innerHTML =\n      '<div class=\"az-enhance-toolbar__copy\"><b>پروفایل‌های آماده</b><small>تنظیم سریع تعادل، سازگاری یا مقاومت بیشتر</small></div>' +\n      '<div class=\"az-enhance-toolbar__actions\">' +\n        '<button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-preset=\"balanced\">متعادل</button>' +\n        '<button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-preset=\"compatibility\">سازگاری</button>' +\n        '<button type=\"button\" class=\"az-btn az-btn--ghost az-btn--xs\" data-preset=\"stealth\">ضد DPI</button>' +\n      '</div><div class=\"az-enhance-status\" aria-live=\"polite\"></div>';\n    tabs.insertAdjacentElement('afterend', wrap);\n    wrap.addEventListener('click', function (e) {\n      var button = e.target.closest('button[data-preset]');\n      if (button) applyPreset(button.getAttribute('data-preset'), button);\n    });\n  }\n\n  function boot() {\n    syncDirtyBar();\n    mountProtocolPresets();\n    var bar = document.getElementById('azDirtyBar');\n    if (bar && window.MutationObserver) {\n      new MutationObserver(syncDirtyBar).observe(bar, { attributes: true, attributeFilter: ['class'] });\n    }\n    window.addEventListener('hashchange', function () {\n      syncDirtyBar();\n      mountProtocolPresets();\n    });\n  }\n\n  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);\n  else boot();\n})();\n"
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
      ? `https://github.com/patterniha/Xray-core/releases/download/v${want}/${zipName}`
      : `https://github.com/patterniha/Xray-core/releases/latest/download/${zipName}`);
    const exeName = osType === 'windows' ? 'xray.exe' : 'xray';
    Logger.step(`Downloading Xray-core ${want ? 'v' + want : '(latest stable)'} from patterniha/Xray-core (${osType}-${this.arch.xray})...`);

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

    const cfg = {
      log: {
        level: 'info',
        timestamp: true
      },
      inbounds,
      outbounds: [
        // domain_strategy on the direct outbound removes a blocking DNS resolution
        // from the hot path; the resolver above is already cached.
        { type: 'direct', tag: 'direct', domain_strategy: 'prefer_ipv4' },
        { type: 'block', tag: 'block' }
      ],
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
        // auto_detect_interface stops tun-style routing loops on Linux/Windows/macOS.
        auto_detect_interface: true
      },
      experimental: {
        // BK_PERF_APPLIED: no Clash API and no cache file means no extra listeners, no
        // background persistence and nothing reading this host's disk on the data path.
        // Clash API has no "enabled" switch - it is off simply by being absent.
        cache_file: { enabled: false }
      }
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

    fs.writeFileSync(this.paths.singboxConfig, JSON.stringify(configData, null, 2), 'utf8');
    Logger.success('sing-box configuration validated.');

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
        if (!/FATAL|ERROR|WARN|panic/i.test(line)) continue;
        if (bkIsBenignEngineLog(line)) continue;
        if (Date.now() - windowStart > 60000) { windowStart = Date.now(); printed = 0; }
        if (++printed <= 15) console.log('[sing-box] ' + line.trim().slice(0, 300));
      }
    };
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
      if (!force && fs.existsSync(this.paths.singboxConfig)) {
        try {
          if (fs.readFileSync(this.paths.singboxConfig, 'utf8') === nextJson) {
            return true;
          }
        } catch (_) {}
      }
      const tmpCfg = this.paths.singboxConfig + '.tmp';
      fs.writeFileSync(tmpCfg, nextJson, 'utf8');
      fs.renameSync(tmpCfg, this.paths.singboxConfig);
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
    return {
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
          '0': { handshake: 4, connIdle: 300, uplinkOnly: 2, downlinkOnly: 5, bufferSize: 512 },
        },
        system: { statsInboundUplink: false, statsInboundDownlink: false }
      }
    };
  }

  start() {
    if (!fs.existsSync(this.paths.xrayBin)) return false;
    if (!this.ports.xhttp && !this.ports.ssWs) return false;
    fs.writeFileSync(this.paths.xrayConfig, JSON.stringify(this.buildConfig(), null, 2), 'utf8');
    try {
      const t = spawnSync(this.paths.xrayBin, ['run', '-test', '-c', this.paths.xrayConfig], { encoding: 'utf8', timeout: 20000 });
      if (t.status !== 0) {
        Logger.error('Xray config test failed: ' + String(t.stdout || t.stderr || '').replace(/\x1b\[[0-9;]*m/g, '').trim().split('\n').slice(-3).join(' | '));
        return false;
      }
    } catch (err) {
      Logger.warn('Xray config test could not run: ' + err.message);
    }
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
      desc: 'هسته VLESS-XHTTP-TLS و شمارش gRPC (منبع: patterniha/Xray-core)',
      repo: 'patterniha/Xray-core',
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
        const rels = (parsed.releases && typeof parsed.releases === 'object') ? parsed.releases : {};
        let invalidated = false;
        for (const id of Object.keys(CORES)) {
          const entry = rels[id];
          if (!entry) continue;
          const expectedRepo = CORES[id].repo.toLowerCase();
          const expectedPrefix = `https://github.com/${expectedRepo}/`;
          const entryItems = Array.isArray(entry.items) ? entry.items : [];
          const repoMismatch = entry.repo
            ? String(entry.repo).toLowerCase() !== expectedRepo
            : entryItems.some((it) => {
                const u = String((it && (it.assetUrl || it.notesUrl)) || '').toLowerCase();
                return u && !u.startsWith(expectedPrefix);
              });
          if (repoMismatch) {
            delete rels[id];
            invalidated = true;
          }
        }
        state = {
          lastCheckAt: invalidated ? 0 : (Number(parsed.lastCheckAt) || 0),
          lastCheckError: invalidated ? '' : String(parsed.lastCheckError || ''),
          releases: rels,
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
  function mapNetError(err, fallback) {
    const msg = String((err && err.message) || '');
    const code = String((err && err.code) || '');
    const status = err && err.response ? err.response.status : 0;
    const rem = err && err.response && err.response.headers ? String(err.response.headers['x-ratelimit-remaining'] ?? '') : '';
    if (status === 429 || (status === 403 && (rem === '0' || /rate limit/i.test(msg)))) {
      return 'محدودیت نرخ GitHub (Rate Limit). چند دقیقه دیگر دوباره تلاش کنید.';
    }
    if (/ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ETIMEDOUT|ECONNRESET|ERR_NETWORK|socket hang up/i.test(code + ' ' + msg)) {
      return 'اتصال اینترنت سرور برقرار نیست. شبکه سرور را بررسی کنید.';
    }
    if (/ENOSPC/i.test(code + ' ' + msg)) {
      return 'فضای دیسک سرور برای دانلود و نصب کافی نیست.';
    }
    return msg || fallback || 'خطای ناشناخته';
  }
  async function checkCore(coreId) {
    const spec = CORES[coreId];
    let list;
    try {
      list = await fetchJson(`https://api.github.com/repos/${spec.repo}/releases?per_page=15`);
    } catch (err) {
      throw new Error(mapNetError(err, 'بررسی نسخه جدید ناموفق بود.'));
    }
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
    state.releases[coreId] = { checkedAt: Date.now(), repo: spec.repo, items };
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
    if (busy || (typeof BkPanelUpdater !== 'undefined' && BkPanelUpdater.isBusy())) throw new Error('یک به‌روزرسانی دیگر در حال اجراست.');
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
      // Fix: honor exact release tag (cloudflared tags have no 'v' prefix, e.g. '2026.12.2').
      const freeMb = checkDiskSpaceMb(path.dirname(binPath));
      if (freeMb !== null && freeMb < 80) throw new Error('فضای دیسک سرور کافی نیست (حداقل ۸۰ مگابایت لازم است).');

      const cachedItems = (state.releases[coreId] && state.releases[coreId].items) || [];
      const cachedHit = cachedItems.find((r) => normVer(r.version) === targetVer);
      const tagCandidates = [...new Set([
        cachedHit && cachedHit.tag ? cachedHit.tag : '',
        coreId === 'cloudflared' ? targetVer : 'v' + targetVer,
        'v' + targetVer,
        targetVer
      ].filter(Boolean))];
      let release = null;
      let lastErr = null;
      for (const tg of tagCandidates) {
        try {
          release = await fetchJson(`https://api.github.com/repos/${spec.repo}/releases/tags/${encodeURIComponent(tg)}`);
          if (release && release.assets) break;
        } catch (e) {
          lastErr = e;
          const st = e && e.response ? e.response.status : 0;
          if (st !== 404) throw new Error(mapNetError(e, 'دریافت اطلاعات نسخه ناموفق بود.'));
        }
      }
      if (!release || !release.assets) throw new Error(lastErr ? mapNetError(lastErr, 'اطلاعات انتشار نسخه پیدا نشد.') : 'اطلاعات انتشار نسخه پیدا نشد.');
      const asset = matchAssetForCore(coreId, release.assets, targetVer);
      if (!asset || !asset.browser_download_url) throw new Error('فایل سازگار با سیستم‌عامل و معماری سرور یافت نشد.');

      setStep('checksum', 'در حال دریافت امضای SHA-256 رسمی…');
      let expectedSha = '';
      try { expectedSha = await resolveChecksum(coreId, release, asset); }
      catch (e) { throw new Error(mapNetError(e, 'دریافت SHA-256 ناموفق بود.')); }
      if (!expectedSha) throw new Error('Checksum رسمی برای این نسخه در دسترس نیست؛ نصب لغو شد.');

      setStep('download', `در حال دانلود ${asset.name}…`);
      let dl;
      try { dl = await fetchBuffer(asset.browser_download_url, { responseType: 'arraybuffer', timeout: 120000 }); }
      catch (e) { throw new Error(mapNetError(e, 'دانلود فایل ناموفق بود.')); }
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

// ===== Phase 4: Safe Panel Self-Updater (GitHub Releases of this repo + SHA-256 + Backup + Rollback) =====
const BkPanelUpdater = (() => {
  const ALLOWED_HOSTS = new Set([
    'api.github.com',
    'github.com',
    'objects.githubusercontent.com',
    'release-assets.githubusercontent.com'
  ]);
  const VER_RE = /^v?(\d+\.\d+\.\d+)$/;
  let stateFile = null;
  let appDir = __dirname;
  let dataDirRef = null;
  let fetcher = null;
  let restartFn = null;
  let busy = false;
  let progress = { active: false, step: 'idle', message: '', error: '' };
  let schedulerTimer = null;
  let state = { lastCheckAt: 0, lastCheckError: '', latest: null, lastResult: null, pendingHealth: null, autoUpdate: false };

  function normVer(v) { return String(v || '').trim().replace(/^v/i, ''); }
  function cmpVer(a, b) {
    const pa = normVer(a).split('.').map((n) => parseInt(n, 10) || 0);
    const pb = normVer(b).split('.').map((n) => parseInt(n, 10) || 0);
    for (let i = 0; i < 3; i++) { if (pa[i] !== pb[i]) return pa[i] > pb[i] ? 1 : -1; }
    return 0;
  }
  function currentVersion() {
    try { return normVer(JSON.parse(fs.readFileSync(path.join(appDir, 'package.json'), 'utf8')).version); }
    catch (_) { return '0.0.0'; }
  }
  function detectRepo() {
    const envRepo = String(process.env.PANEL_UPDATE_REPO || '').trim();
    if (/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(envRepo)) return envRepo;
    try {
      const r = spawnSync('git', ['remote', 'get-url', 'origin'], { cwd: appDir, encoding: 'utf8', timeout: 4000 });
      const m = /github\.com[:/]([^/\s]+\/[^/\s]+?)(?:\.git)?$/i.exec(String(r.stdout || '').trim());
      if (m) return m[1];
    } catch (_) {}
    try {
      const pkg = JSON.parse(fs.readFileSync(path.join(appDir, 'package.json'), 'utf8'));
      const url = typeof pkg.repository === 'string' ? pkg.repository : (pkg.repository && pkg.repository.url) || '';
      const m = /github\.com[:/]([^/\s]+\/[^/\s]+?)(?:\.git)?$/i.exec(url);
      if (m) return m[1];
    } catch (_) {}
    return 'ArmanAZ44/AZpanel';
  }
  function assertOfficialHttps(rawUrl) {
    const u = new URL(rawUrl);
    if (u.protocol !== 'https:' || !ALLOWED_HOSTS.has(u.hostname.toLowerCase())) {
      throw new Error('منبع دانلود غیررسمی یا غیرامن است.');
    }
    return u;
  }
  function mapErr(err, fallback) {
    const msg = String((err && err.message) || '');
    const code = String((err && err.code) || '');
    const st = err && err.response ? err.response.status : 0;
    const rem = err && err.response && err.response.headers ? String(err.response.headers['x-ratelimit-remaining'] ?? '') : '';
    if (st === 429 || (st === 403 && (rem === '0' || /rate limit/i.test(msg)))) return 'محدودیت نرخ GitHub (Rate Limit). چند دقیقه دیگر دوباره تلاش کنید.';
    if (/ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ETIMEDOUT|ECONNRESET|ERR_NETWORK/i.test(code + ' ' + msg)) return 'اتصال اینترنت سرور برقرار نیست.';
    if (/ENOSPC/i.test(code + ' ' + msg)) return 'فضای دیسک کافی نیست.';
    return msg || fallback || 'خطای ناشناخته';
  }
  function load() {
    if (!stateFile) return;
    try {
      const p = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
      if (p && typeof p === 'object') state = Object.assign({ lastCheckAt: 0, lastCheckError: '', latest: null, lastResult: null, pendingHealth: null, autoUpdate: false }, p, { autoUpdate: !!p.autoUpdate });
    } catch (_) {}
  }
  function save() {
    if (!stateFile) return;
    try {
      fs.mkdirSync(path.dirname(stateFile), { recursive: true });
      const tmp = stateFile + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify(state, null, 2), 'utf8');
      fs.renameSync(tmp, stateFile);
    } catch (_) {}
  }
  async function fetchBuf(url, opts = {}) {
    if (fetcher) return fetcher(url, opts);
    assertOfficialHttps(url);
    const res = await axios.get(url, {
      responseType: opts.responseType || 'arraybuffer',
      timeout: opts.timeout || 60000,
      maxRedirects: 5,
      headers: Object.assign({ 'User-Agent': 'AZ-Panel-Updater/1.0' }, opts.headers || {}),
      beforeRedirect: (o) => assertOfficialHttps(`${o.protocol}//${o.hostname}${o.port ? ':' + o.port : ''}${o.path}`)
    });
    return { status: res.status, data: res.data, headers: res.headers };
  }
  async function fetchJson(url) {
    const r = await fetchBuf(url, { responseType: 'text', timeout: 15000, headers: { Accept: 'application/vnd.github+json' } });
    return typeof r.data === 'string' ? JSON.parse(r.data) : r.data;
  }
  function copyRecursive(src, dst) {
    const st = fs.statSync(src);
    if (st.isDirectory()) {
      fs.mkdirSync(dst, { recursive: true });
      for (const name of fs.readdirSync(src)) copyRecursive(path.join(src, name), path.join(dst, name));
    } else {
      fs.mkdirSync(path.dirname(dst), { recursive: true });
      fs.copyFileSync(src, dst);
    }
  }
  const APP_ENTRIES = ['index.js', 'package.json', 'package-lock.json', 'assets', 'scripts'];
  function restoreBackup(bakDir) {
    for (const entry of APP_ENTRIES) {
      const s = path.join(bakDir, entry);
      const d = path.join(appDir, entry);
      if (!fs.existsSync(s)) continue;
      if (fs.existsSync(d)) fs.rmSync(d, { recursive: true, force: true });
      copyRecursive(s, d);
    }
  }
  async function check() {
    const repo = detectRepo();
    if (!repo) { state.lastCheckError = 'مخزن GitHub پروژه شناسایی نشد.'; state.lastCheckAt = Date.now(); save(); return status(); }
    try {
      const list = await fetchJson(`https://api.github.com/repos/${repo}/releases?per_page=10`);
      const stable = (Array.isArray(list) ? list : []).filter((r) => r && !r.draft && !r.prerelease && VER_RE.test(String(r.tag_name || '').trim()));
      const top = stable[0] || null;
      if (top) {
        const asset = (top.assets || []).find((a) => a && /\.tar\.gz$/i.test(a.name) && !/sha256/i.test(a.name));
        const shaAsset = asset ? (top.assets || []).find((a) => a && a.name === asset.name + '.sha256') : null;
        state.latest = {
          version: normVer(top.tag_name),
          tag: String(top.tag_name),
          name: String(top.name || top.tag_name),
          publishedAt: String(top.published_at || ''),
          notesUrl: String(top.html_url || `https://github.com/${repo}/releases/tag/${encodeURIComponent(top.tag_name)}`),
          assetName: asset ? asset.name : '',
          assetUrl: asset ? asset.browser_download_url : '',
          shaUrl: shaAsset ? shaAsset.browser_download_url : '',
          assetDigest: asset && /^sha256:[a-fA-F0-9]{64}$/.test(String(asset.digest || '')) ? String(asset.digest).slice(7).toLowerCase() : ''
        };
      } else {
        state.latest = null;
      }
      state.lastCheckError = '';
    } catch (err) {
      state.lastCheckError = mapErr(err, 'بررسی نسخه جدید پنل ناموفق بود.');
    }
    state.lastCheckAt = Date.now();
    save();
    return status();
  }
  function status() {
    const cur = currentVersion();
    const latest = state.latest && state.latest.version ? state.latest.version : '';
    const updateAvailable = !!(latest && cmpVer(latest, cur) > 0);
    return {
      repo: detectRepo(),
      installed: cur,
      latest,
      updateAvailable,
      publishedAt: (state.latest && state.latest.publishedAt) || '',
      hasAsset: !!(state.latest && state.latest.assetUrl),
      autoUpdate: !!state.autoUpdate,
      notesUrl: (state.latest && state.latest.notesUrl) || '',
      lastCheckAt: state.lastCheckAt,
      lastCheckError: state.lastCheckError,
      busy,
      progress: Object.assign({}, progress),
      lastResult: state.lastResult
    };
  }
  function verifyPendingHealth() {
    // Runs on boot after a self-update restart: confirms panel booted cleanly.
    if (!state.pendingHealth) return;
    const p = state.pendingHealth;
    state.lastResult = { ok: true, at: Date.now(), fromVersion: p.fromVersion, toVersion: p.toVersion, message: `پنل با موفقیت به نسخه v${p.toVersion} به‌روزرسانی و راه‌اندازی شد.` };
    state.pendingHealth = null;
    save();
  }
  async function install() {
    if (busy || BkCoreUpdater.isBusy()) throw new Error('یک به‌روزرسانی دیگر در حال اجراست.');
    const cur = currentVersion();
    const target = state.latest;
    if (!target || !target.version || !target.assetUrl) throw new Error('نسخه پایدار با فایل نصبی برای به‌روزرسانی یافت نشد.');
    const freeMb = checkDiskSpaceMb(dataDirRef || appDir);
    if (freeMb !== null && freeMb < 100) throw new Error('فضای دیسک کافی نیست (حداقل ۱۰۰ مگابایت لازم است).');

    busy = true;
    const ts = Date.now();
    const bakDir = path.join(dataDirRef || path.dirname(appDir), `panel-backup-${ts}`);
    const tmpDir = path.join(dataDirRef || path.dirname(appDir), `panel-stage-${ts}`);
    const tmpTar = tmpDir + '.tar.gz';
    let replaced = false;
    const setStep = (step, message, error = '') => {
      progress = { active: step !== 'done' && step !== 'failed', step, message, error };
    };
    setStep('checksum', 'در حال دریافت SHA-256 رسمی…');
    try {
      let expectedSha = target.assetDigest || '';
      if (!expectedSha && target.shaUrl) {
        const sRes = await fetchBuf(target.shaUrl, { responseType: 'text', timeout: 15000 });
        const txt = Buffer.isBuffer(sRes.data) ? sRes.data.toString('utf8') : String(sRes.data || '');
        const m = txt.match(/\b([a-fA-F0-9]{64})\b/);
        if (m) expectedSha = m[1].toLowerCase();
      }
      if (!expectedSha) throw new Error('فایل SHA-256 رسمی یافت نشد؛ به‌روزرسانی لغو شد.');

      setStep('download', `در حال دانلود نسخه v${target.version}…`);
      const dl = await fetchBuf(target.assetUrl, { responseType: 'arraybuffer', timeout: 120000 });
      const buf = Buffer.isBuffer(dl.data) ? dl.data : Buffer.from(dl.data);
      const actualSha = crypto.createHash('sha256').update(buf).digest('hex').toLowerCase();
      if (actualSha !== expectedSha) throw new Error('عدم تطابق SHA-256 فایل دانلودشده.');

      setStep('extract', 'در حال استخراج فایل‌ها…');
      fs.mkdirSync(tmpDir, { recursive: true });
      fs.writeFileSync(tmpTar, buf);
      const tList = spawnSync('tar', ['-tzf', tmpTar], { encoding: 'utf8', timeout: 15000 });
      if (tList.status !== 0) throw new Error('بررسی محتوای آرشیو به‌روزرسانی ناموفق بود.');
      for (const entry of String(tList.stdout || '').split(/\r?\n/)) {
        if (!entry) continue;
        if (entry.startsWith('/') || /(^|\/)\.\.(\/|$)/.test(entry)) {
          throw new Error('مسیر ناامن در آرشیو به‌روزرسانی شناسایی شد؛ نصب لغو شد.');
        }
      }
      const tr = spawnSync('tar', ['-xzf', tmpTar, '-C', tmpDir, '--no-same-owner', '--no-same-permissions'], { encoding: 'utf8' });
      if (tr.status !== 0) throw new Error('استخراج آرشیو به‌روزرسانی ناموفق بود.');
      let stageRoot = tmpDir;
      if (!fs.existsSync(path.join(stageRoot, 'index.js'))) {
        const sub = fs.readdirSync(tmpDir).find((f) => fs.existsSync(path.join(tmpDir, f, 'index.js')));
        if (sub) stageRoot = path.join(tmpDir, sub);
      }
      if (!fs.existsSync(path.join(stageRoot, 'index.js'))) throw new Error('فایل index.js در آرشیو پیدا نشد.');

      const chk = spawnSync(process.execPath, ['--check', path.join(stageRoot, 'index.js')], { encoding: 'utf8', timeout: 15000 });
      if (chk.status !== 0) throw new Error('بررسی نحو نسخه جدید ناموفق بود.');

      setStep('backup', 'در حال بکاپ فایل‌های برنامه (داده‌های کاربران حفظ می‌شوند)…');
      fs.mkdirSync(bakDir, { recursive: true });
      for (const entry of APP_ENTRIES) {
        const s = path.join(appDir, entry);
        if (fs.existsSync(s)) copyRecursive(s, path.join(bakDir, entry));
      }

      setStep('replace', 'در حال جایگزینی فایل‌های برنامه…');
      // Never touch /data, users.json, state.json, settings.json, traffic.json, auth.json, cert/, bin/.
      for (const entry of APP_ENTRIES) {
        const s = path.join(stageRoot, entry);
        const d = path.join(appDir, entry);
        if (!fs.existsSync(s)) continue;
        if (fs.existsSync(d)) fs.rmSync(d, { recursive: true, force: true });
        copyRecursive(s, d);
      }
      replaced = true;

      state.pendingHealth = { fromVersion: cur, toVersion: target.version, backupDir: bakDir, at: Date.now() };
      save();
      setStep('restart', 'در حال راه‌اندازی مجدد پنل…');
      if (restartFn) await restartFn(target.version);
      else setTimeout(() => process.exit(0), 600);
      return { ok: true, fromVersion: cur, toVersion: target.version, restarting: true };
    } catch (err) {
      let rolledBack = false;
      if (replaced && fs.existsSync(bakDir)) {
        try { restoreBackup(bakDir); rolledBack = true; } catch (_) {}
      }
      const msg = mapErr(err, 'به‌روزرسانی پنل ناموفق بود.') + (rolledBack ? ' (نسخه قبلی بازگردانده شد.)' : '');
      state.pendingHealth = null;
      state.lastResult = { ok: false, at: Date.now(), fromVersion: cur, toVersion: target.version, rolledBack, message: msg };
      save();
      setStep('failed', msg, msg);
      return { ok: false, rolledBack, error: msg };
    } finally {
      try { if (fs.existsSync(tmpTar)) fs.unlinkSync(tmpTar); } catch (_) {}
      try { if (fs.existsSync(tmpDir)) fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
      busy = false;
    }
  }
  return {
    init(dataDir, opts = {}) {
      dataDirRef = dataDir;
      appDir = opts.appDir || __dirname;
      fetcher = opts.fetcher || null;
      restartFn = opts.restartFn || null;
      stateFile = path.join(dataDir, 'panel-update-state.json');
      busy = false;
      progress = { active: false, step: 'idle', message: '', error: '' };
      load();
      verifyPendingHealth();
    },
    isBusy: () => busy,
    cmpVer,
    currentVersion,
    check,
    status,
    setAutoUpdate(enabled) {
      state.autoUpdate = !!enabled;
      save();
      return status();
    },
    startScheduler() {
      if (schedulerTimer) clearInterval(schedulerTimer);
      const CHECK_MS = 6 * 60 * 60 * 1000;
      const runTick = async () => {
        try {
          await check();
          const st = status();
          if (state.autoUpdate && st.updateAvailable && st.hasAsset && !busy && !BkCoreUpdater.isBusy()) {
            Logger.info('Auto-updating AZ Panel v' + st.installed + ' -> v' + st.latest);
            await install();
          }
        } catch (_) {}
      };
      const boot = setTimeout(() => { runTick(); }, 90000);
      if (boot.unref) boot.unref();
      schedulerTimer = setInterval(runTick, CHECK_MS);
      if (schedulerTimer.unref) schedulerTimer.unref();
    },
    stopScheduler() {
      if (schedulerTimer) { clearInterval(schedulerTimer); schedulerTimer = null; }
    },
    install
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
      pr.on('data', (b) => { BkTraffic.add('VLESS-XHTTP', 0, b.length); if (bkXhUid) BkUsers.addUsage(bkXhUid, 0, b.length); });
      pr.pipe(res);
      pr.on('error', () => { try { res.destroy(); } catch (_) {} });
    });
    up.on('error', () => {
      if (!res.headersSent) { res.statusCode = 502; res.end(); } else { try { res.destroy(); } catch (_) {} }
    });
    BkUsers.track(bkXhUid, res);
    const bkXhDone = BkTraffic.open('VLESS-XHTTP');
    res.once('close', bkXhDone);
    req.on('data', (b) => { BkTraffic.add('VLESS-XHTTP', b.length, 0); if (bkXhUid) BkUsers.addUsage(bkXhUid, b.length, 0); });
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
    const svg = (d) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
    const ico = {
      lock: svg('<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>'),
      key: svg('<circle cx="8" cy="15" r="3.5"/><path d="M10.5 12.5 19 4M16 7l2 2M14 9l1.5 1.5"/>'),
      shield: svg('<path d="M12 3 5 6.8v6c0 4.3 2.9 7.2 7 8 4.1-.8 7-3.7 7-8v-6L12 3z"/><path d="m9 12 2 2 4-4"/>'),
      eye: svg('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'),
      eyeOff: svg('<path d="M3 3l18 18"/><path d="M10.6 5.6A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16.7 16.7 0 0 1-3.1 3.8M6.3 6.9C3.9 8.6 2.5 12 2.5 12S6 18.5 12 18.5c1.6 0 3-.4 4.2-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'),
      info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 8v4.5M12 16h.01"/>'),
      arrow: svg('<path d="M19 12H5M11 6l-6 6 6 6"/>')
    };
    const field = (name, fa, attrs, icon, helper) =>
      '<div class="f"><label for="bk-' + name + '">' + fa + '</label>' +
      '<div class="inp"><span class="ic">' + icon + '</span>' +
      '<input id="bk-' + name + '" name="' + name + '" type="password" ' + attrs + ' dir="ltr" spellcheck="false">' +
      '<button type="button" class="eye" data-for="bk-' + name + '" aria-label="نمایش یا مخفی کردن رمز" aria-pressed="false"><span class="e1">' + ico.eye + '</span><span class="e2">' + ico.eyeOff + '</span></button>' +
      '</div>' + (helper ? '<div class="hint">' + helper + '</div>' : '') + '</div>';
    const splitMsg = (m) => String(m).split(' / ')[0];
    const css =
      '@font-face{font-family:"Vazirmatn";src:url("/az-assets/fonts/Vazirmatn-Variable.woff2") format("woff2");font-weight:100 900;font-display:swap}' +
      '@font-face{font-family:"Inter";src:url("/az-assets/fonts/Inter-Regular.woff2") format("woff2");font-weight:400;font-display:swap}' +
      '@font-face{font-family:"Inter";src:url("/az-assets/fonts/Inter-Medium.woff2") format("woff2");font-weight:500;font-display:swap}' +
      '@font-face{font-family:"Inter";src:url("/az-assets/fonts/Inter-Bold.woff2") format("woff2");font-weight:700;font-display:swap}' +
      ':root{color-scheme:dark;--bg:#08080A;--surface-1:#111114;--surface-2:#18181D;--border:#26262D;' +
      '--text:#F4F4F5;--text-muted:#9A9AA5;--accent:#3DF5A7;--accent-ink:#08080A;--accent-2:#8B7CFF;--danger:#FF5C72;' +
      '--accent-soft:color-mix(in srgb,var(--accent) 12%,transparent);--accent-line:color-mix(in srgb,var(--accent) 34%,transparent);' +
      '--danger-soft:color-mix(in srgb,var(--danger) 12%,transparent);--danger-line:color-mix(in srgb,var(--danger) 36%,transparent);' +
      '--font-fa:"Vazirmatn","Tahoma",system-ui,sans-serif;--font-en:"Inter","Vazirmatn",system-ui,sans-serif;' +
      '--mono:ui-monospace,"Inter",Menlo,Consolas,monospace;--r-ctrl:10px;--r-card:16px;--r-pill:9999px}' +
      '*{box-sizing:border-box;margin:0;padding:0}' +
      'body{min-height:100vh;background:var(--bg);color:var(--text);font-family:var(--font-fa);font-size:14px;line-height:1.65;' +
      'display:flex;align-items:center;justify-content:center;padding:24px 16px;-webkit-font-smoothing:antialiased;letter-spacing:0}' +
      '.wrap{width:100%;max-width:420px;display:flex;flex-direction:column;gap:20px}' +
      '.brand{display:flex;align-items:center;gap:12px;text-decoration:none;color:var(--text)}' +
      '.brand-mark{width:40px;height:40px;flex:0 0 40px;border-radius:var(--r-ctrl);display:grid;place-items:center;' +
      'background:var(--accent-soft);border:1px solid var(--accent-line);color:var(--accent);font-weight:700;overflow:hidden}' +
      '.brand-mark svg{width:20px;height:20px}.brand-mark img{width:100%;height:100%;object-fit:cover}' +
      '.brand b{display:block;font-size:16px;font-weight:700;line-height:1.3}.brand small{display:block;font-size:12px;color:var(--text-muted)}' +
      '.card{background:var(--surface-1);border:1px solid var(--border);border-radius:var(--r-card);padding:24px}' +
      '.pill{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:500;color:var(--accent);' +
      'padding:4px 12px;border-radius:var(--r-pill);background:var(--accent-soft);border:1px solid var(--accent-line);margin-bottom:14px}' +
      '.pill svg{width:14px;height:14px}' +
      'h1{font-size:20px;font-weight:700;line-height:1.35;margin-bottom:6px;color:var(--text)}' +
      '.sub{font-size:14px;color:var(--text-muted);margin-bottom:20px}' +
      '.alert{display:flex;gap:8px;align-items:flex-start;padding:12px;border-radius:var(--r-ctrl);' +
      'background:var(--danger-soft);border:1px solid var(--danger-line);color:var(--danger);font-size:14px;margin-bottom:16px}' +
      '.alert svg{width:18px;height:18px;flex:0 0 18px;margin-top:2px}' +
      '.f{margin-bottom:16px}.f label{display:block;font-size:14px;font-weight:500;color:var(--text);margin-bottom:6px}' +
      '.inp{position:relative;display:flex;align-items:center;background:var(--surface-2);border:1px solid var(--border);border-radius:var(--r-ctrl)}' +
      '.inp:focus-within{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent-soft)}' +
      '.inp .ic{position:absolute;inset-inline-start:12px;display:grid;place-items:center;color:var(--text-muted);pointer-events:none}' +
      '.inp .ic svg{width:16px;height:16px}' +
      '.inp input{flex:1;min-width:0;height:44px;border:none;background:none;outline:none;color:var(--text);font-family:var(--mono);font-size:14px;padding:0 42px}' +
      '.eye{position:absolute;inset-inline-end:6px;width:36px;height:36px;display:grid;place-items:center;border:none;background:none;color:var(--text-muted);cursor:pointer;border-radius:var(--r-ctrl)}' +
      '.eye:hover{color:var(--text)}.eye svg{width:16px;height:16px}.eye .e2{display:none}.eye.on .e1{display:none}.eye.on .e2{display:grid}' +
      '.hint{font-size:12px;color:var(--text-muted);margin-top:6px}' +
      '.btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:44px;border:none;border-radius:var(--r-ctrl);' +
      'background:var(--accent);color:var(--accent-ink);font-family:var(--font-fa);font-size:14px;font-weight:700;cursor:pointer;margin-top:8px}' +
      '.btn:hover{opacity:0.92}.btn:focus-visible{outline:none;box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--accent)}.btn[disabled]{opacity:0.55;cursor:wait}' +
      '.btn svg{width:16px;height:16px}' +
      '.safe{display:flex;align-items:center;justify-content:center;gap:6px;margin-top:16px;font-size:12px;color:var(--text-muted)}' +
      '.safe svg{width:14px;height:14px;color:var(--accent)}' +
      '.foot{display:flex;justify-content:center}' +
      '.foot a{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:var(--r-ctrl);' +
      'background:var(--surface-1);border:1px solid var(--border);color:var(--text-muted);text-decoration:none;font-size:12px}' +
      '.foot a:hover{color:var(--text);border-color:var(--text-muted)}' +
      '@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}';
    const js =
      'document.querySelectorAll(".eye").forEach(function(b){b.addEventListener("click",function(){var i=document.getElementById(b.getAttribute("data-for"));if(!i)return;var s=i.type==="password";' +
      'var p=i.selectionStart,q=i.selectionEnd;i.type=s?"text":"password";b.classList.toggle("on",s);b.setAttribute("aria-pressed",s?"true":"false");i.focus();try{i.setSelectionRange(p,q);}catch(e){}});});' +
      'var f=document.getElementById("bk-form");if(f)f.addEventListener("submit",function(){var b=f.querySelector(".btn");if(b)setTimeout(function(){b.disabled=true;},0);});';
    const bset = BkSettings.getBranding();
    const brandName = bkEsc(bset.brandName || 'AZ');
    const brandTitle = /panel|پنل/i.test(String(bset.brandName || '')) ? brandName : (brandName + ' Panel');
    const chUrl = bkCleanUrl(bset.channelUrl || 'https://t.me/ArmanAZPC');
    const chLbl = bkEsc(bset.channelLabel || 'کانال تلگرام');
    const tagline = bkEsc(bset.panelTagline || 'مدیریت حرفه‌ای و بدون محدودیت');
    return '<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#08080A">' +
      '<title>' + (setup ? 'ساخت رمز' : 'ورود') + ' | ' + brandTitle + '</title>' +
      '<link rel="icon" href="data:,">' +
      '<style>' + css + '</style></head><body>' +
      '<main class="wrap">' +
      '<a class="brand" href="/' + panelPath + '/login">' +
      '<span class="brand-mark">' + (bset.logoUrl ? '<img src="' + bkEsc(bset.logoUrl) + '" alt="">' : (bset.logoText ? bkEsc(bset.logoText) : ico.shield)) + '</span>' +
      '<div><b>' + brandTitle + '</b><small>' + tagline + '</small></div></a>' +
      '<form id="bk-form" class="card" method="post" action="/' + panelPath + '/login" autocomplete="on">' +
      '<div class="pill">' + ico.shield + (setup ? 'راه‌اندازی اولیه' : 'احراز هویت مدیر') + '</div>' +
      '<h1>' + (setup ? 'ساخت رمز ورود به پنل' : 'ورود به پنل ' + brandName) + '</h1>' +
      '<p class="sub">' + (setup
        ? 'برای اولین ورود، یک رمز عبور مطمئن تعریف کنید.'
        : 'برای ادامه، رمز عبور مدیریت را وارد کنید.') + '</p>' +
      (msg ? '<div class="alert" role="alert">' + ico.info + '<span>' + bkEsc(splitMsg(msg)) + '</span></div>' : '') +
      (needKey ? field('setup_key', 'کلید راه‌اندازی', 'autocomplete="off" required', ico.key, 'مقدار تنظیم‌شده در متغیر محیطی SETUP_KEY.') : '') +
      field('password', setup ? 'رمز جدید' : 'رمز عبور',
        'minlength="' + (setup ? 8 : 1) + '" autocomplete="' + (setup ? 'new-password' : 'current-password') + '" required autofocus', ico.lock,
        setup ? 'حداقل ۸ کاراکتر.' : '') +
      (setup ? field('confirm', 'تکرار رمز عبور', 'minlength="8" autocomplete="new-password" required', ico.lock, '') : '') +
      '<button type="submit" class="btn"><span>' + (setup ? 'ساخت رمز و ورود' : 'ورود به پنل') + '</span>' + ico.arrow + '</button>' +
      '<div class="safe">' + ico.shield + '<span>' + (setup ? 'ذخیره با هش امن scrypt' : 'نشست رمزنگاری‌شده · ۳۰ روز اعتبار') + '</span></div>' +
      '</form>' +
      (chUrl ? '<div class="foot"><a href="' + bkEsc(chUrl) + '" target="_blank" rel="noopener">' + chLbl + '</a></div>' : '') +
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

  // Self-hosted WOFF2 fonts (zero external CDN dependency)
  app.get(['/az-assets/fonts/:file', '/assets/fonts/:file', `/${panelPath}/assets/fonts/:file`, '/fonts/:file'], (req, res) => {
    const file = String(req.params.file || '');
    if (!/^[A-Za-z0-9_-]+\.woff2$/.test(file)) return res.status(404).end();
    const candidates = [
      path.join(process.cwd(), 'assets', 'fonts', file),
      path.join(__dirname, 'assets', 'fonts', file),
      path.join(__dirname, '..', '..', 'assets', 'fonts', file)
    ];
    const found = candidates.find((p) => { try { return fs.existsSync(p); } catch (_) { return false; } });
    if (!found) return res.status(404).end();
    res.setHeader('Content-Type', 'font/woff2');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(found);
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
    res.setHeader('Subscription-Userinfo', user ? bkUserInfoHeader(user) : 'upload=0; download=0; total=1099511627776; expire=1893456000');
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
    const total = user.quotaBytes > 0 ? user.quotaBytes : 1099511627776;
    const expire = user.expiresAt ? Math.floor(user.expiresAt / 1000) : 1893456000;
    return `upload=${user.usedUp}; download=${user.usedDown}; total=${total}; expire=${expire}`;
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

  // --- Personal user portal (Persian / RTL, usage + Jalali expiry + QR codes) ---
  const bkUserPage = (req, user, overrideBranding) => {
    const origin = bkOrigin(req);
    const s = BkUsers.status(user);
    const b = Object.assign({}, BkSettings.getBranding(), (overrideBranding && typeof overrideBranding === 'object') ? overrideBranding : {});
    const pset = BkSettings.getProtocols();
    const expFmt = (pset.export && pset.export.exportFormats) || { base64: true, clash: true, singbox: true, xray: true };
    const esc = (x) => String(x == null ? '' : x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const fa = (x) => BkCalendar.faNum(x);
    const brandName = b.brandName || 'AZ';
    const userName = (user && user.name) ? String(user.name).trim() : 'کاربر';
    const subCustomTitle = (user && user.subName && String(user.subName).trim())
      ? bkFormatSubTpl(user.subName, user, b)
      : (b.subPageTitle || '');
    const serviceName = subCustomTitle || bkFormatSubTpl(b.subTitleTemplate || BK_DEFAULT_SUB_TITLE_TPL, user, b);
    const profileTitle = bkSubTitle(user, b);
    const rawAccent = bkCleanHex(b.subAccent, '#3DF5A7');
    const accentHex = (rawAccent.toLowerCase() === '#5b8dd6') ? '#3DF5A7' : rawAccent;
    const hexLum = (hex) => {
      const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
      if (!m) return 0.7;
      const ch = [m[1], m[2], m[3]].map((v) => {
        const c = parseInt(v, 16) / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
    };
    const accentInk = hexLum(accentHex) > 0.38 ? '#08080A' : '#F4F4F5';
    const cardStyle = BkSettings.ALLOWED_CARD_STYLES.includes(b.subCardStyle) ? b.subCardStyle : 'solid';

    const fmt = (bytes) => {
      let val = Number(bytes) || 0;
      const u = ['بایت', 'کیلوبایت', 'مگابایت', 'گیگابایت', 'ترابایت'];
      let i = 0;
      while (val >= 1024 && i < u.length - 1) { val /= 1024; i++; }
      const n = i === 0 ? val.toFixed(0) : val.toFixed(val >= 100 ? 0 : val >= 10 ? 1 : 2);
      return fa(n) + ' ' + u[i];
    };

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

    const stateKey = !user.enabled ? 'off' : (s.expired ? 'bad' : (s.overQuota ? 'bad' : 'ok'));
    const stateLabel = !user.enabled ? 'غیرفعال' : (s.expired ? 'منقضی' : (s.overQuota ? 'اتمام حجم' : 'فعال'));
    const unlimited = !(user.quotaBytes > 0);
    const hasExpiry = !!user.expiresAt;
    const quotaPct = unlimited ? 0 : Math.min(100, Math.max(0, s.percent || 0));
    const remPct = unlimited ? 0 : Math.max(0, Math.min(100, 100 - quotaPct));
    const daysLeft = (typeof s.daysLeft === 'number' && s.daysLeft >= 0) ? s.daysLeft : null;
    const daysPct = daysLeft == null ? 0 : Math.max(0, Math.min(100, (daysLeft / 30) * 100));
    const expiryShort = hasExpiry ? bkJalaliDate(user.expiresAt) : 'بدون انقضا';
    const expiryLong = hasExpiry ? bkJalaliLong(user.expiresAt) : 'بدون انقضا';
    const lastSeen = user.lastOnline ? bkJalaliLong(user.lastOnline) : '—';
    const quotaTone = quotaPct >= 100 ? 'bad' : (quotaPct >= 80 ? 'warn' : 'ok');
    const daysTone = daysLeft == null ? 'ok' : (daysLeft <= 0 ? 'bad' : (daysLeft <= 3 ? 'warn' : 'ok'));

    const inactiveMsg = s.overQuota
      ? 'حجم اشتراک شما به پایان رسیده است. برای ادامه اتصال، اشتراک را تمدید کنید.'
      : s.expired
        ? 'مهلت اشتراک شما به پایان رسیده است. برای تمدید با پشتیبانی تماس بگیرید.'
        : 'دسترسی این اشتراک توسط مدیر غیرفعال شده است.';

    const formats = [];
    if (expFmt.base64 !== false) formats.push({ k: 'base', t: 'Base64', u: subUrl, dl: subUrl + '?download=1', qr: qrFor('base64', subUrl), d: 'استاندارد برای Hiddify، v2rayNG، v2rayN و Streisand' });
    if (expFmt.xray !== false) formats.push({ k: 'xray', t: 'Xray ضد فیلتر', u: xrayUrl, dl: xrayUrl + '?download=1', qr: qrFor('xray', xrayUrl), d: 'دارای Fragment واقعی TLS و XHTTP' });
    if (expFmt.clash !== false) formats.push({ k: 'clash', t: 'Clash Meta', u: clashUrl, dl: clashUrl + '?download=1', qr: qrFor('clash', clashUrl), d: 'مناسب Clash Verge Rev و Mihomo' });
    if (expFmt.singbox !== false) formats.push({ k: 'sb', t: 'Sing-box', u: sbUrl, dl: sbUrl + '?download=1', qr: qrFor('sb', sbUrl), d: 'خروجی JSON برای Sing-box' });
    if (!formats.length) formats.push({ k: 'base', t: 'Base64', u: subUrl, dl: subUrl + '?download=1', qr: qrFor('base64', subUrl), d: 'لینک اشتراک استاندارد' });
    let defIdx = formats.findIndex((t) => t.k === b.defaultSubTab);
    if (defIdx < 0) defIdx = 0;
    const defFmt = formats[defIdx];

    const inlineQrSvg = (b.showQrInline !== false && active) ? BkQr.toSvg(defFmt.u, 180, '#08080A', '#FFFFFF') : '';

    const bkNice = (x) => {
      let v = String(x == null ? '' : x);
      if (/%[0-9A-Fa-f]{2}/.test(v)) { try { v = decodeURIComponent(v); } catch (_) {} }
      return v;
    };
    const latencyMap = {};
    if (b.showNodeLatency !== false && Array.isArray(bkHealthState.probeResults)) {
      for (const r of bkHealthState.probeResults) if (r && r.ok) latencyMap[r.name] = r.ms;
    }
    const nodeCards = nodes.map((n) => {
      const label = bkNice(n.name);
      const lat = latencyMap[n.origName || n.name] || latencyMap[n.name];
      return `<article class="cfg" data-s="${esc((label + ' ' + (n.note || '')).toLowerCase())}">
        <div class="cfg-h">
          <bdi dir="auto" class="cfg-name">${esc(label)}</bdi>
          ${lat ? `<span class="lat"><bdi dir="ltr">${lat} ms</bdi></span>` : ''}
        </div>
        <div class="cfg-act">
          <button type="button" class="btn btn-sm btn-sec" data-copy="${esc(n.uri)}">کپی</button>
          <button type="button" class="btn btn-sm btn-ghost" data-qr="${esc(n.uri)}" data-qrn="${esc(label)}">QR</button>
        </div>
      </article>`;
    }).join('');

    const titleEnc = encodeURIComponent(profileTitle || serviceName);
    const hiddenApps = new Set(Array.isArray(b.hiddenApps) ? b.hiddenApps : []);
    const appsCatalog = [
      { k: 'hiddify',   n: 'Hiddify',      tag: 'پیشنهادی', os: ['android', 'ios', 'windows', 'macos', 'linux'], url: subUrl, deep: `hiddify://import/${subUrl}#${titleEnc}`, dl: { android: 'https://github.com/hiddify/hiddify-app/releases/latest', ios: 'https://apps.apple.com/app/hiddify-proxy-vpn/id6596777532', windows: 'https://github.com/hiddify/hiddify-app/releases/latest', macos: 'https://github.com/hiddify/hiddify-app/releases/latest', linux: 'https://github.com/hiddify/hiddify-app/releases/latest' } },
      { k: 'v2rayng',   n: 'v2rayNG',      tag: 'اندروید',  os: ['android'], url: subUrl, deep: `v2rayng://install-sub?url=${encodeURIComponent(subUrl)}&name=${titleEnc}`, dl: { android: 'https://github.com/2dust/v2rayNG/releases/latest' } },
      { k: 'streisand', n: 'Streisand',    tag: 'iOS',      os: ['ios', 'macos'], url: subUrl, deep: `streisand://import/${subUrl}#${titleEnc}`, dl: { ios: 'https://apps.apple.com/app/streisand/id6450534064', macos: 'https://apps.apple.com/app/streisand/id6450534064' } },
      { k: 'v2rayn',    n: 'v2rayN',       tag: 'ویندوز',   os: ['windows', 'linux', 'macos'], url: subUrl, deep: '', dl: { windows: 'https://github.com/2dust/v2rayN/releases/latest', linux: 'https://github.com/2dust/v2rayN/releases/latest', macos: 'https://github.com/2dust/v2rayN/releases/latest' } },
      { k: 'singbox',   n: 'Sing-box',     tag: 'SFA / SFI', os: ['android', 'ios', 'macos'], url: sbUrl, deep: `sing-box://import-remote-profile?url=${encodeURIComponent(sbUrl)}#${titleEnc}`, dl: { android: 'https://github.com/SagerNet/sing-box/releases/latest', ios: 'https://apps.apple.com/app/sing-box/id6451272673', macos: 'https://github.com/SagerNet/sing-box/releases/latest' } },
      { k: 'mihomo',    n: 'Clash Verge',  tag: 'Mihomo',   os: ['windows', 'macos', 'linux', 'android'], url: clashUrl, deep: `clash://install-config?url=${encodeURIComponent(clashUrl)}&name=${titleEnc}`, dl: { windows: 'https://github.com/clash-verge-rev/clash-verge-rev/releases/latest', macos: 'https://github.com/clash-verge-rev/clash-verge-rev/releases/latest', linux: 'https://github.com/clash-verge-rev/clash-verge-rev/releases/latest', android: 'https://github.com/MetaCubeX/ClashMetaForAndroid/releases/latest' } }
    ].filter((a) => !hiddenApps.has(a.k));

    const avatarInner = b.logoUrl
      ? `<img src="${esc(b.logoUrl)}" alt="${esc(brandName)}">`
      : (b.logoText ? esc(b.logoText) : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 5 6.8v6c0 4.3 2.9 7.2 7 8 4.1-.8 7-3.7 7-8v-6L12 3z"/><path d="m9 12 2 2 4-4"/></svg>');

    const annTone = ['info', 'warn', 'ok', 'bad'].includes(b.subAnnouncementTone) ? b.subAnnouncementTone : 'info';
    const supportHref = bkCleanUrl(b.supportUrl || b.channelUrl || '');
    const channelHref = bkCleanUrl(b.channelUrl || '');
    const cardCls = cardStyle === 'bordered' ? 'card is-bordered' : (cardStyle === 'glass' ? 'card is-glass' : 'card');

    return `<!doctype html><html lang="fa" dir="rtl"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#08080A">
<meta name="robots" content="noindex,nofollow">
<link rel="icon" href="data:,">
<title>${esc(brandName)} | ${esc(userName)}</title>
<style>
@font-face{font-family:"Vazirmatn";src:url("/az-assets/fonts/Vazirmatn-Variable.woff2") format("woff2");font-weight:100 900;font-display:swap}
@font-face{font-family:"Inter";src:url("/az-assets/fonts/Inter-Regular.woff2") format("woff2");font-weight:400;font-display:swap}
@font-face{font-family:"Inter";src:url("/az-assets/fonts/Inter-Medium.woff2") format("woff2");font-weight:500;font-display:swap}
@font-face{font-family:"Inter";src:url("/az-assets/fonts/Inter-Bold.woff2") format("woff2");font-weight:700;font-display:swap}
:root{
  color-scheme:dark;
  --bg:#08080A;--surface-1:#111114;--surface-2:#18181D;--border:#26262D;
  --text:#F4F4F5;--text-muted:#9A9AA5;
  --accent:${accentHex};--accent-ink:${accentInk};--accent-2:#8B7CFF;--danger:#FF5C72;--warn:#F2B84B;
  --accent-soft:color-mix(in srgb,var(--accent) 12%,transparent);
  --accent-line:color-mix(in srgb,var(--accent) 34%,transparent);
  --accent-2-soft:color-mix(in srgb,var(--accent-2) 14%,transparent);
  --accent-2-line:color-mix(in srgb,var(--accent-2) 34%,transparent);
  --danger-soft:color-mix(in srgb,var(--danger) 12%,transparent);
  --danger-line:color-mix(in srgb,var(--danger) 36%,transparent);
  --warn-soft:color-mix(in srgb,var(--warn) 12%,transparent);
  --warn-line:color-mix(in srgb,var(--warn) 36%,transparent);
  --qr-bg:#FFFFFF;--scrim:rgba(8,8,10,0.82);
  --font-fa:"Vazirmatn","Tahoma",system-ui,sans-serif;
  --font-en:"Inter","Vazirmatn",system-ui,sans-serif;
  --mono:ui-monospace,"Inter",Menlo,Consolas,monospace;
  --r-ctrl:10px;--r-card:16px;--r-pill:9999px;
}
*{box-sizing:border-box;margin:0;padding:0}
[hidden]{display:none!important}
html{background:var(--bg);color:var(--text);font-family:var(--font-fa);font-size:14px;line-height:1.65;direction:rtl;-webkit-font-smoothing:antialiased}
body{min-height:100vh;background:var(--bg);color:var(--text);padding:16px 16px calc(36px + env(safe-area-inset-bottom));letter-spacing:0}
a{color:var(--accent-2);text-decoration:none}
button,input{font-family:inherit;color:inherit;letter-spacing:0}
button{cursor:pointer;background:none;border:none}
bdi,[dir="ltr"]{unicode-bidi:isolate;font-family:var(--font-en)}
.inf{font-family:var(--font-en);font-size:1.2em;line-height:1;font-weight:500;display:inline-block;vertical-align:middle}
:focus-visible{outline:none;box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--accent)}

.wrap{max-width:1000px;margin:0 auto;display:flex;flex-direction:column;gap:16px}
.card{background:var(--surface-1);border:1px solid var(--border);border-radius:var(--r-card);padding:20px}
.card.is-bordered{background:transparent;border-color:color-mix(in srgb,var(--text) 18%,var(--border))}
.card.is-glass{background:color-mix(in srgb,var(--surface-1) 88%,transparent)}

/* 1. Header */
.head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.brand-row{display:flex;align-items:center;gap:12px;min-width:0}
.logo{width:44px;height:44px;flex:0 0 44px;border-radius:var(--r-ctrl);display:grid;place-items:center;background:var(--accent-soft);border:1px solid var(--accent-line);color:var(--accent);font-weight:700;overflow:hidden}
.logo svg{width:22px;height:22px}.logo img{width:100%;height:100%;object-fit:cover}
.brand-meta{min-width:0}
.brand-meta b{display:block;font-size:16px;font-weight:700;line-height:1.35;color:var(--text)}
.brand-meta small{display:block;font-size:12px;color:var(--text-muted);overflow-wrap:anywhere}
.badge{display:inline-flex;align-items:center;gap:6px;padding:4px 12px;border-radius:var(--r-pill);border:1px solid var(--border);font-size:12px;font-weight:500;white-space:nowrap}
.dot{width:8px;height:8px;border-radius:var(--r-pill);background:currentColor;flex-shrink:0}
.badge.ok{background:var(--accent-soft);border-color:var(--accent-line);color:var(--accent)}
.badge.bad{background:var(--danger-soft);border-color:var(--danger-line);color:var(--danger)}
.badge.off{background:var(--surface-2);border-color:var(--border);color:var(--text-muted)}

/* 2. Notice / Announcement */
.notice{display:flex;align-items:flex-start;gap:10px;padding:12px 16px;border-radius:var(--r-card);border:1px solid var(--border);background:var(--surface-1);font-size:14px;line-height:1.65}
.notice svg{width:18px;height:18px;flex:0 0 18px;margin-top:3px}
.notice.info{border-color:var(--accent-2-line);background:var(--accent-2-soft);color:var(--text)}.notice.info svg{color:var(--accent-2)}
.notice.ok{border-color:var(--accent-line);background:var(--accent-soft);color:var(--text)}.notice.ok svg{color:var(--accent)}
.notice.warn{border-color:var(--warn-line);background:var(--warn-soft);color:var(--text)}.notice.warn svg{color:var(--warn)}
.notice.bad{border-color:var(--danger-line);background:var(--danger-soft);color:var(--text)}.notice.bad svg{color:var(--danger)}

/* Layout Grid (Mobile 1 col -> Desktop 2 col) */
.main-grid{display:grid;grid-template-columns:1fr;gap:16px}
@media (min-width:840px){
  body{padding:28px 24px 48px}
  .main-grid{grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);align-items:start}
  .side-col{display:flex;flex-direction:column;gap:16px}
  .pri-col{display:flex;flex-direction:column;gap:16px}
}
@media (max-width:839px){
  .pri-col,.side-col{display:flex;flex-direction:column;gap:16px}
}

/* 3. Status Card */
.sec-title{font-size:16px;font-weight:700;color:var(--text);margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;gap:8px}
.metrics{display:grid;grid-template-columns:1fr 1fr;gap:12px}
@media (max-width:480px){.metrics{grid-template-columns:1fr}}
.metric-box{padding:16px;border-radius:var(--r-card);border:1px solid var(--border);background:var(--bg);display:flex;flex-direction:column;gap:8px}
.metric-k{font-size:12px;color:var(--text-muted)}
.metric-v{font-size:28px;font-weight:700;line-height:1.2;color:var(--text);font-variant-numeric:tabular-nums}
.metric-v small{font-size:14px;font-weight:500;color:var(--text-muted)}
.metric-m{font-size:12px;color:var(--text-muted);font-variant-numeric:tabular-nums}
.bar{height:8px;border-radius:var(--r-pill);background:var(--surface-2);overflow:hidden}
.bar>i{display:block;height:100%;border-radius:var(--r-pill);background:var(--accent)}
.bar.warn>i{background:var(--warn)}.bar.bad>i{background:var(--danger)}
.unlim-box{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:16px;border-radius:var(--r-card);border:1px solid var(--border);background:var(--bg)}
.unlim-box b{font-size:20px;font-weight:700;color:var(--accent)}
.unlim-box small{display:block;font-size:12px;color:var(--text-muted)}
.meta-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px}
@media (min-width:600px){.meta-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
.meta-it{padding:10px 12px;border-radius:var(--r-ctrl);border:1px solid var(--border);background:var(--bg)}
.meta-it>span{display:block;font-size:12px;color:var(--text-muted)}
.meta-it b{display:block;font-size:14px;font-weight:500;color:var(--text);font-variant-numeric:tabular-nums}
.pri-col.full{grid-column:1 / -1}

/* 4. Connect Card */
.lbl{font-size:12px;font-weight:500;color:var(--text-muted);margin-bottom:8px;display:block}
.os-row{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}
.os-btn{min-height:44px;padding:0 14px;border-radius:var(--r-ctrl);border:1px solid var(--border);background:var(--surface-2);color:var(--text-muted);font-size:14px;font-weight:500;transition:border-color .16s,color .16s,background .16s}
.os-btn:hover{color:var(--text)}
.os-btn.on{border-color:var(--accent-line);background:var(--accent-soft);color:var(--accent)}
.app-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:16px}
@media (min-width:520px){.app-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
.app-opt{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-height:56px;padding:10px 12px;border-radius:var(--r-ctrl);border:1px solid var(--border);background:var(--bg);text-align:right;transition:border-color .16s,background .16s}
.app-opt:hover{border-color:color-mix(in srgb,var(--text) 20%,var(--border))}
.app-opt.on{border-color:var(--accent);background:var(--accent-soft)}
.app-opt b{font-size:14px;font-weight:700;color:var(--text);font-family:var(--font-en)}
.app-opt small{font-size:12px;color:var(--text-muted)}
.cta-stack{display:flex;flex-direction:column;gap:8px}
@media (min-width:480px){.cta-stack{flex-direction:row}.cta-stack .btn-pri{flex:1.4}.cta-stack .btn-sec{flex:1}}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 18px;border-radius:var(--r-ctrl);border:1px solid var(--border);background:var(--surface-2);color:var(--text);font-size:14px;font-weight:700;text-decoration:none;transition:opacity .15s,border-color .15s,background .15s}
.btn:hover{border-color:color-mix(in srgb,var(--text) 24%,var(--border))}
.btn-pri{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}
.btn-pri:hover{opacity:0.92}
.btn-sec{background:var(--surface-2);border-color:var(--border);color:var(--text)}
.btn-ghost{background:transparent;border-color:var(--border);color:var(--text-muted);font-weight:500}
.btn-ghost:hover{color:var(--text)}
.btn-sm{min-height:40px;padding:0 12px;font-size:12px;font-weight:500}
.btn.copied{border-color:var(--accent-line);color:var(--accent)}
.fallback-tip{margin-top:12px;padding:12px;border-radius:var(--r-ctrl);border:1px solid var(--warn-line);background:var(--warn-soft);font-size:12px;color:var(--text);line-height:1.7}

/* 5. Steps */
.steps{display:flex;flex-direction:column;gap:12px;list-style:none}
@media (min-width:840px){.steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}}
.step{display:flex;align-items:flex-start;gap:12px}
.step-num{width:28px;height:28px;flex:0 0 28px;border-radius:var(--r-pill);background:var(--surface-2);border:1px solid var(--border);display:grid;place-items:center;font-size:12px;font-weight:700;color:var(--accent)}
.step-body{font-size:14px;color:var(--text);min-width:0;flex:1}
.step-body small{display:block;font-size:12px;color:var(--text-muted);margin-top:2px}
.step-dl{margin-top:8px;display:inline-flex;min-height:40px}
#inactiveCard{grid-column:1 / -1}
.nowrap{white-space:nowrap}

/* 6. QR Card */
.qr-card{display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center}
.qr-btn{padding:12px;border-radius:var(--r-card);background:var(--qr-bg);display:inline-grid;place-items:center;border:1px solid var(--border)}
.qr-btn svg{width:180px;height:180px;display:block}
.qr-cap{font-size:12px;color:var(--text-muted)}

/* 7 & 8. Collapsibles */
details.card{padding:0;overflow:hidden}
details.card>summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;font-size:16px;font-weight:700;color:var(--text);min-height:56px}
details.card>summary::-webkit-details-marker{display:none}
.chev{width:18px;height:18px;color:var(--text-muted);transition:transform .18s;flex-shrink:0}
details[open]>summary .chev{transform:rotate(180deg)}
.acc-body{padding:0 20px 20px;display:flex;flex-direction:column;gap:12px;border-top:1px solid var(--border);padding-top:16px}
.fmt-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:12px;border-radius:var(--r-ctrl);border:1px solid var(--border);background:var(--bg)}
.fmt-info b{display:block;font-size:14px;color:var(--text)}.fmt-info small{display:block;font-size:12px;color:var(--text-muted)}
.fmt-acts{display:flex;gap:6px;flex-wrap:wrap}
.search{width:100%;min-height:44px;padding:0 14px;border-radius:var(--r-ctrl);border:1px solid var(--border);background:var(--surface-2);color:var(--text);font-size:14px}
.cfg{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px 12px;border-radius:var(--r-ctrl);border:1px solid var(--border);background:var(--bg)}
.cfg-h{display:flex;align-items:center;gap:8px;min-width:0;flex:1}
.cfg-name{font-size:13px;color:var(--text);overflow-wrap:anywhere}
.lat{font-size:12px;color:var(--accent);background:var(--accent-soft);border:1px solid var(--accent-line);padding:1px 8px;border-radius:var(--r-pill);white-space:nowrap}
.cfg-act{display:flex;gap:6px}
.faq-it{padding:12px;border-radius:var(--r-ctrl);border:1px solid var(--border);background:var(--bg)}
.faq-it b{display:block;font-size:14px;color:var(--text);margin-bottom:4px}
.faq-it p{font-size:13px;color:var(--text-muted);line-height:1.65}

/* 9. Footer */
.foot{display:flex;flex-direction:column;gap:14px;align-items:center;text-align:center;color:var(--text-muted);font-size:12px;padding:20px}
.foot-btns{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.foot-meta{display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:center}
.empty-msg{text-align:center;color:var(--text-muted);padding:16px}

/* Offline / Error Banner */
.net-bar{padding:10px 14px;border-radius:var(--r-ctrl);border:1px solid var(--danger-line);background:var(--danger-soft);color:var(--danger);font-size:13px;text-align:center}

/* Modal & Toast */
.modal{position:fixed;inset:0;z-index:80;display:none;align-items:center;justify-content:center;padding:20px;background:var(--scrim)}
.modal.on{display:flex}
.modal-box{background:var(--surface-1);border:1px solid var(--border);border-radius:var(--r-card);padding:20px;display:flex;flex-direction:column;gap:14px;align-items:center;max-width:92vw}
.modal-qr{background:var(--qr-bg);padding:14px;border-radius:var(--r-ctrl)}
.modal-qr svg,.modal-qr img{width:min(280px,72vw);height:min(280px,72vw);display:block}
.toast{position:fixed;bottom:20px;inset-inline:16px;margin-inline:auto;width:max-content;max-width:calc(100vw - 32px);padding:10px 18px;border-radius:var(--r-pill);background:var(--surface-2);border:1px solid var(--accent-line);color:var(--text);font-size:13px;font-weight:500;opacity:0;pointer-events:none;transition:opacity .18s;z-index:90}
.toast.on{opacity:1}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
</style></head><body>
<div class="wrap">
  <div class="net-bar" id="netBanner" hidden>اتصال اینترنت برقرار نیست — آمار نمایش‌داده‌شده مربوط به آخرین دریافت است.</div>

  <!-- 1. Header -->
  <header class="${cardCls} head">
    <div class="brand-row">
      <div class="logo">${avatarInner}</div>
      <div class="brand-meta">
        <b><bdi dir="auto">${esc(brandName)}</bdi></b>
        <small><bdi dir="auto">${esc(userName)}</bdi>${b.subPageSubtitle ? ' · ' + esc(b.subPageSubtitle) : ''}</small>
      </div>
    </div>
    <span class="badge ${stateKey}" id="stateBadge"><span class="dot" aria-hidden="true"></span><span id="stateBadgeTxt">${esc(stateLabel)}</span></span>
  </header>

  <!-- 2. Admin Announcement (only if set) -->
  ${b.subAnnouncement ? `<div class="notice ${annTone}" role="status">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v4.5M12 16h.01"/></svg>
    <span>${esc(b.subAnnouncement)}</span>
  </div>` : ''}

  ${b.customNotice ? `<div class="notice info">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>
    <span>${esc(b.customNotice)}</span>
  </div>` : ''}

  <!-- 3. Single Status Card -->
  ${(b.showGauges !== false || b.showStats !== false) ? `<section class="${cardCls}" id="statusCard">
    <div class="sec-title"><span>وضعیت اشتراک</span></div>
    ${b.showGauges !== false ? (
      (unlimited && !hasExpiry)
        ? `<div class="unlim-box" id="unlimBox">
            <div><b id="quotaMain"><span class="inf">∞</span> حجم و زمان نامحدود</b><small id="quotaSub">مصرف تا این لحظه: ${fmt(s.usedBytes)}</small></div>
            <span class="badge ok"><span class="dot" aria-hidden="true"></span>بدون محدودیت</span>
          </div>`
        : `<div class="metrics">
            <div class="metric-box">
              <span class="metric-k">حجم باقی‌مانده</span>
              ${unlimited
                ? `<div class="metric-v" id="quotaMain"><span class="inf">∞</span> <small>نامحدود</small></div><div class="metric-m" id="quotaSub">مصرف‌شده: ${fmt(s.usedBytes)}</div>`
                : `<div class="metric-v" id="quotaMain">${fmt(s.remainingBytes)}</div>
                   <div class="bar ${quotaTone}" aria-hidden="true"><i id="quotaBar" style="width:${remPct.toFixed(1)}%"></i></div>
                   <div class="metric-m" id="quotaSub">${fmt(s.usedBytes)} از ${fmt(user.quotaBytes)} مصرف شده</div>`}
            </div>
            <div class="metric-box">
              <span class="metric-k">زمان باقی‌مانده</span>
              ${!hasExpiry
                ? `<div class="metric-v" id="daysMain"><span class="inf">∞</span> <small>بدون انقضا</small></div><div class="metric-m" id="daysSub">معتبر بدون محدودیت زمانی</div>`
                : `<div class="metric-v" id="daysMain">${s.expired ? '۰' : fa(daysLeft)} <small>روز</small></div>
                   <div class="bar ${daysTone}" aria-hidden="true"><i id="daysBar" style="width:${daysPct.toFixed(1)}%"></i></div>
                   <div class="metric-m" id="daysSub">انقضا: ${esc(expiryLong)}</div>`}
            </div>
          </div>`
    ) : ''}
    ${b.showStats !== false ? `<div class="meta-grid">
      <div class="meta-it"><span>کل حجم</span><b id="totStat">${unlimited ? '<span class="nowrap"><span class="inf">∞</span> نامحدود</span>' : fmt(user.quotaBytes)}</b></div>
      <div class="meta-it"><span>مصرف‌شده</span><b id="usedStat">${fmt(s.usedBytes)}</b></div>
      <div class="meta-it"><span>تاریخ انقضا</span><b id="expStat">${esc(expiryShort)}</b></div>
      <div class="meta-it"><span>آخرین اتصال</span><b id="lastSeen">${esc(lastSeen)}</b></div>
    </div>` : ''}
  </section>` : ''}

  <div class="main-grid">
    <div class="pri-col${active ? '' : ' full'}">
      <!-- 4. Connect Card (or Expired/Exhausted renewal notice) -->
      ${active ? `<section class="${cardCls}" id="connectCard">
        <div class="sec-title"><span>اتصال سریع</span></div>
        <span class="lbl">سیستم‌عامل دستگاه شما</span>
        <div class="os-row" id="osRow" role="group" aria-label="انتخاب سیستم‌عامل">
          <button type="button" class="os-btn" data-os="android">اندروید</button>
          <button type="button" class="os-btn" data-os="ios">آیفون / iOS</button>
          <button type="button" class="os-btn" data-os="windows">ویندوز</button>
          <button type="button" class="os-btn" data-os="macos">مک</button>
          <button type="button" class="os-btn" data-os="linux">لینوکس</button>
        </div>
        <span class="lbl">انتخاب برنامه</span>
        <div class="app-grid" id="appGrid" role="radiogroup" aria-label="انتخاب برنامه"></div>
        <div class="cta-stack">
          ${b.showOneClickImport !== false ? `<a href="${esc(appsCatalog[0] ? (appsCatalog[0].deep || appsCatalog[0].url) : subUrl)}" class="btn btn-pri" id="addToAppBtn">افزودن به برنامه</a>` : ''}
          <button type="button" class="btn btn-sec" id="copyMainBtn" data-copy="${esc(defFmt.u)}">کپی لینک</button>
        </div>
        <div class="fallback-tip" id="fallbackTip" hidden>اگر برنامه به‌صورت خودکار باز نشد، دکمه «کپی لینک» را بزنید و لینک را در برنامه منتخب (بخش افزودن اشتراک / Add Subscription) جای‌گذاری کنید.</div>
      </section>` : `<section class="${cardCls}" id="inactiveCard">
        <div class="sec-title"><span>${esc(stateLabel)}</span></div>
        <div class="notice bad" style="margin-bottom:14px">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v4.5M12 16h.01"/></svg>
          <span>${esc(inactiveMsg)}</span>
        </div>
        ${supportHref ? `<a href="${esc(supportHref)}" target="_blank" rel="noopener" class="btn btn-pri" style="width:100%">ارتباط با پشتیبانی برای تمدید</a>` : ''}
      </section>`}
    </div>

    ${active && inlineQrSvg ? `<div class="side-col">
      <!-- 6. QR Code (tap to enlarge) -->
      <section class="${cardCls} qr-card" id="qrCard">
        <div class="sec-title" style="width:100%;margin-bottom:0"><span>کد QR اشتراک</span></div>
        <button type="button" class="qr-btn" id="inlineQrBtn" data-qr-img="${esc(defFmt.qr)}" data-qrn="${esc(defFmt.t)}" aria-label="بزرگ‌نمایی کد QR">
          ${inlineQrSvg}
        </button>
        <span class="qr-cap">برای بزرگ‌نمایی روی کد QR بزنید</span>
      </section>
    </div>` : ''}
  </div>

  <!-- 5. Three Short Steps (full-width 3-col horizontal grid on desktop) -->
  ${(active && b.showApps !== false && appsCatalog.length) ? `<section class="${cardCls}" id="stepsCard">
    <div class="sec-title"><span>راه‌اندازی در ۳ قدم</span></div>
    <ol class="steps">
      <li class="step">
        <span class="step-num">۱</span>
        <div class="step-body">برنامه <bdi dir="ltr"><b id="stepAppName">Hiddify</b></bdi> را نصب کنید.<small id="stepOsHint">مناسب دستگاه انتخاب‌شده</small>
          <a href="#" id="stepDlBtn" target="_blank" rel="noopener" class="btn btn-sec btn-sm step-dl">دانلود برنامه</a>
        </div>
      </li>
      <li class="step">
        <span class="step-num">۲</span>
        <div class="step-body">دکمه «افزودن به برنامه» را بزنید یا لینک اشتراک را کپی و داخل برنامه اضافه کنید.</div>
      </li>
      <li class="step">
        <span class="step-num">۳</span>
        <div class="step-body">لیست سرورها را بروزرسانی کرده و دکمه اتصال را فعال کنید.</div>
      </li>
    </ol>
  </section>` : ''}

  <!-- 7. Collapsible Other Formats & Configs -->
  ${active ? `<details class="${cardCls}" id="moreFormatsDetails">
    <summary>
      <span>سایر فرمت‌ها و کانفیگ‌ها</span>
      <svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
    </summary>
    <div class="acc-body">
      ${formats.map((f) => `<div class="fmt-row">
        <div class="fmt-info"><b>${esc(f.t)}</b><small>${esc(f.d)}</small></div>
        <div class="fmt-acts">
          <button type="button" class="btn btn-sm btn-sec" data-copy="${esc(f.u)}">کپی</button>
          <button type="button" class="btn btn-sm btn-ghost" data-qr-img="${esc(f.qr)}" data-qrn="${esc(f.t)}">QR</button>
          <a href="${esc(f.dl)}" class="btn btn-sm btn-ghost" download>دانلود</a>
        </div>
      </div>`).join('')}
      ${b.showConfigs !== false ? `<div style="margin-top:8px;display:flex;flex-direction:column;gap:8px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
          <b style="font-size:14px">کانفیگ‌های تکی (${fa(nodes.length)})</b>
          ${nodes.length ? '<button type="button" class="btn btn-sm btn-sec" id="copyAllCfg">کپی همه</button>' : ''}
        </div>
        ${nodes.length ? '<input class="search" id="cfgFilter" type="search" placeholder="جستجو در کانفیگ‌ها…" aria-label="جستجو در کانفیگ‌ها">' : ''}
        <div id="cfgList" style="display:flex;flex-direction:column;gap:8px">${nodeCards || '<div class="empty-msg">کانفیگی برای نمایش وجود ندارد.</div>'}</div>
      </div>` : ''}
    </div>
  </details>` : ''}

  <!-- 8. Collapsible FAQ & Troubleshooting -->
  <details class="${cardCls}">
    <summary>
      <span>پرسش‌های متداول و عیب‌یابی</span>
      <svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
    </summary>
    <div class="acc-body">
      <div class="faq-it"><b>دکمه «افزودن به برنامه» کار نکرد؟</b><p>مطمئن شوید برنامه منتخب روی دستگاه نصب است. اگر باز هم باز نشد، از دکمه «کپی لینک» استفاده کرده و لینک را داخل بخش Subscription برنامه وارد کنید.</p></div>
      <div class="faq-it"><b>اتصال برقرار نمی‌شود یا سرعت پایین است؟</b><p>داخل برنامه یک‌بار گزینه Update Subscription را بزنید، تاریخ و ساعت دستگاه را روی حالت خودکار قرار دهید و سرور دیگری را از لیست امتحان کنید.</p></div>
      <div class="faq-it"><b>آمار حجم و زمان چه زمانی بروز می‌شود؟</b><p>اطلاعات اشتراک به‌صورت خودکار هر ۲۰ ثانیه بروزرسانی می‌شود و از پایین صفحه هم می‌توانید دستی بروزرسانی کنید.</p></div>
    </div>
  </details>

  <!-- 9. Support, Channel, Last Update & Refresh -->
  <footer class="${cardCls} foot">
    ${(b.showSupportBtn !== false && (supportHref || channelHref)) ? `<div class="foot-btns">
      ${supportHref ? `<a href="${esc(supportHref)}" target="_blank" rel="noopener" class="btn btn-sm btn-sec">پشتیبانی</a>` : ''}
      ${channelHref && channelHref !== supportHref ? `<a href="${esc(channelHref)}" target="_blank" rel="noopener" class="btn btn-sm btn-ghost">${esc(b.channelLabel || 'کانال تلگرام')}</a>` : ''}
    </div>` : ''}
    ${b.footerText ? `<div>${esc(b.footerText)}</div>` : ''}
    <div class="foot-meta">
      <span>آخرین بروزرسانی: <span id="upd">همین حالا</span></span>
      ${overrideBranding ? '' : '<button type="button" class="btn btn-sm btn-ghost" id="manualUpdBtn">بروزرسانی</button>'}
    </div>
  </footer>
</div>

<div class="modal" id="modal" role="dialog" aria-modal="true" aria-label="کد QR">
  <div class="modal-box">
    <div class="modal-qr" id="qrWrap"></div>
    <div id="qrCap" style="font-size:13px;color:var(--text-muted)"></div>
    <button type="button" class="btn btn-sm btn-sec" data-close>بستن</button>
  </div>
</div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>

<script>
(function () {
  var apps = ${JSON.stringify(appsCatalog)};
  var infoUrl = ${JSON.stringify(infoUrl)};
  var qrApi = ${JSON.stringify(qrBase)};
  var isPreview = ${overrideBranding ? 'true' : 'false'};
  var faD = '۰۱۲۳۴۵۶۷۸۹';
  var $ = function (id) { return document.getElementById(id); };
  var toFa = function (v) { return String(v).replace(/[0-9]/g, function (d) { return faD[d]; }); };
  var osLabels = { android: 'اندروید', ios: 'آیفون / iOS', windows: 'ویندوز', macos: 'مک', linux: 'لینوکس' };

  function detectOs() {
    var ua = (navigator.userAgent || '').toLowerCase();
    if (/android/.test(ua)) return 'android';
    if (/iphone|ipad|ipod/.test(ua)) return 'ios';
    if (/windows/.test(ua)) return 'windows';
    if (/mac os x|macintosh/.test(ua)) return 'macos';
    return 'linux';
  }
  var curOs = detectOs();
  var curApp = null;

  function renderApps() {
    document.querySelectorAll('#osRow .os-btn').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-os') === curOs); });
    var grid = $('appGrid'); if (!grid || !apps.length) return;
    var list = apps.slice().sort(function (a, b) {
      var ah = a.os.indexOf(curOs) >= 0 ? 0 : 1;
      var bh = b.os.indexOf(curOs) >= 0 ? 0 : 1;
      return ah - bh;
    });
    if (!curApp || !list.some(function (a) { return a.k === curApp.k; }) || curApp.os.indexOf(curOs) < 0) curApp = list[0];
    grid.innerHTML = list.map(function (a) {
      var on = curApp && a.k === curApp.k;
      var rec = a.os.indexOf(curOs) >= 0;
      return '<button type="button" class="app-opt' + (on ? ' on' : '') + '" data-appk="' + a.k + '" role="radio" aria-checked="' + (on ? 'true' : 'false') + '">' +
        '<b>' + a.n + '</b><small>' + (rec ? a.tag : 'سایر سیستم‌ها') + '</small></button>';
    }).join('');
    updateCta();
  }
  function updateCta() {
    if (!curApp) return;
    var addBtn = $('addToAppBtn');
    var copyBtn = $('copyMainBtn');
    if (copyBtn) copyBtn.setAttribute('data-copy', curApp.url);
    if (addBtn) {
      if (curApp.deep) {
        addBtn.href = curApp.deep;
        addBtn.textContent = 'افزودن به ' + curApp.n;
        addBtn.removeAttribute('data-copy-only');
      } else {
        addBtn.href = '#';
        addBtn.textContent = 'کپی لینک برای ' + curApp.n;
        addBtn.setAttribute('data-copy-only', curApp.url);
      }
    }
    if ($('stepAppName')) $('stepAppName').textContent = curApp.n;
    if ($('stepOsHint')) $('stepOsHint').textContent = 'نسخه مناسب ' + (osLabels[curOs] || '');
    var dl = $('stepDlBtn');
    if (dl) {
      var href = (curApp.dl && (curApp.dl[curOs] || Object.values(curApp.dl)[0])) || '#';
      dl.href = href;
    }
  }
  $('osRow')?.addEventListener('click', function (e) {
    var b = e.target.closest('.os-btn'); if (!b) return;
    curOs = b.getAttribute('data-os'); renderApps();
  });
  $('appGrid')?.addEventListener('click', function (e) {
    var b = e.target.closest('.app-opt'); if (!b) return;
    var k = b.getAttribute('data-appk');
    curApp = apps.find(function (a) { return a.k === k; }) || apps[0];
    renderApps();
  });
  $('addToAppBtn')?.addEventListener('click', function (e) {
    var co = this.getAttribute('data-copy-only');
    if (co) { e.preventDefault(); copy(co, this); return; }
    var tip = $('fallbackTip');
    var left = false;
    var onVis = function () { if (document.hidden) left = true; };
    document.addEventListener('visibilitychange', onVis, { once: true });
    setTimeout(function () { if (!left && tip) tip.hidden = false; }, 1600);
  });
  renderApps();

  var toastT = null;
  function toast(msg) {
    var t = $('toast'); if (!t) return;
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 2200);
  }
  function copy(text, btn) {
    if (!text) return;
    var done = function () {
      toast('کپی شد');
      if (btn && !btn.dataset.cp) {
        btn.dataset.cp = '1';
        var old = btn.textContent;
        btn.textContent = 'کپی شد';
        btn.classList.add('copied');
        setTimeout(function () { btn.textContent = old; btn.classList.remove('copied'); delete btn.dataset.cp; }, 1400);
      }
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(function () { legacy(text, done); });
    } else legacy(text, done);
  }
  function legacy(text, done) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.focus(); ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { toast('کپی نشد'); }
    document.body.removeChild(ta);
  }
  function showQrSrc(src, cap) {
    var wrap = $('qrWrap'); if (!wrap) return;
    wrap.innerHTML = '';
    var img = document.createElement('img'); img.alt = 'QR'; img.src = src;
    wrap.appendChild(img);
    if ($('qrCap')) $('qrCap').textContent = cap || '';
    $('modal').classList.add('on');
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-copy],[data-qr],[data-qr-img],[data-close]') : null;
    if (!t) return;
    if (t.hasAttribute('data-copy')) { copy(t.getAttribute('data-copy'), t); return; }
    if (t.hasAttribute('data-close')) { $('modal').classList.remove('on'); return; }
    if (t.hasAttribute('data-qr-img')) { showQrSrc(t.getAttribute('data-qr-img'), t.getAttribute('data-qrn')); return; }
    if (t.hasAttribute('data-qr')) { showQrSrc(qrApi + '?text=' + encodeURIComponent(t.getAttribute('data-qr')), t.getAttribute('data-qrn')); }
  });
  $('modal')?.addEventListener('click', function (e) { if (e.target === this) this.classList.remove('on'); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') $('modal')?.classList.remove('on'); });

  $('cfgFilter')?.addEventListener('input', function () {
    var q = (this.value || '').trim().toLowerCase();
    document.querySelectorAll('#cfgList .cfg').forEach(function (el) {
      el.hidden = !(!q || (el.getAttribute('data-s') || '').indexOf(q) >= 0);
    });
  });
  $('copyAllCfg')?.addEventListener('click', function () {
    var uris = [];
    document.querySelectorAll('#cfgList .cfg:not([hidden]) [data-copy]').forEach(function (b) { uris.push(b.getAttribute('data-copy')); });
    if (uris.length) copy(uris.join('\\n'), this);
  });

  function fmtBytes(bytes) {
    bytes = Number(bytes) || 0;
    var u = ['بایت', 'کیلوبایت', 'مگابایت', 'گیگابایت', 'ترابایت'], i = 0;
    while (bytes >= 1024 && i < u.length - 1) { bytes /= 1024; i++; }
    return toFa(i === 0 ? bytes.toFixed(0) : bytes.toFixed(bytes >= 100 ? 0 : bytes >= 10 ? 1 : 2)) + ' ' + u[i];
  }
  function paint(u) {
    var unlim = !(u.quotaBytes > 0);
    var pct = unlim ? 0 : Math.min(100, Math.max(0, Number(u.percent) || 0));
    var remPct = Math.max(0, 100 - pct);
    if ($('quotaMain')) {
      if (unlim && u.daysLeft == null) $('quotaMain').innerHTML = '<span class="inf">∞</span> حجم و زمان نامحدود';
      else if (unlim) $('quotaMain').innerHTML = '<span class="inf">∞</span> <small>نامحدود</small>';
      else $('quotaMain').textContent = fmtBytes(u.remainingBytes);
    }
    if ($('quotaSub')) {
      $('quotaSub').textContent = unlim ? ('مصرف تا این لحظه: ' + fmtBytes(u.usedBytes)) : (fmtBytes(u.usedBytes) + ' از ' + fmtBytes(u.quotaBytes) + ' مصرف شده');
    }
    if ($('quotaBar')) {
      $('quotaBar').style.width = remPct.toFixed(1) + '%';
      $('quotaBar').parentNode.className = 'bar ' + (pct >= 100 ? 'bad' : (pct >= 80 ? 'warn' : 'ok'));
    }
    if ($('daysMain') && u.daysLeft != null) {
      $('daysMain').innerHTML = (u.expired ? '۰' : toFa(u.daysLeft)) + ' <small>روز</small>';
    }
    if ($('usedStat')) $('usedStat').textContent = fmtBytes(u.usedBytes);
    if ($('expStat') && u.expiresAtJalali) $('expStat').textContent = u.expiresAtJalali;
    if ($('stateBadgeTxt')) {
      var lbl = !u.enabled ? 'غیرفعال' : (u.expired ? 'منقضی' : (u.overQuota ? 'اتمام حجم' : 'فعال'));
      $('stateBadgeTxt').textContent = lbl;
      $('stateBadge').className = 'badge ' + (!u.enabled ? 'off' : (u.active ? 'ok' : 'bad'));
    }
    if ($('upd')) $('upd').textContent = new Date().toLocaleTimeString('fa-IR');
  }
  function setOffline(off) {
    var nb = $('netBanner'); if (nb) nb.hidden = !off;
  }
  function tick(manual) {
    if (isPreview) return;
    if (manual && $('manualUpdBtn')) { $('manualUpdBtn').disabled = true; $('manualUpdBtn').textContent = 'در حال دریافت…'; }
    fetch(infoUrl, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) {
        setOffline(false);
        if (j && j.ok && j.user) paint(j.user);
        if (manual) toast('آمار بروزرسانی شد');
      })
      .catch(function () {
        setOffline(true);
        if (manual) toast('دریافت آمار ناموفق بود');
      })
      .finally(function () {
        if (manual && $('manualUpdBtn')) { $('manualUpdBtn').disabled = false; $('manualUpdBtn').textContent = 'بروزرسانی'; }
      });
  }
  window.addEventListener('online', function () { setOffline(false); tick(false); });
  window.addEventListener('offline', function () { setOffline(true); });
  if (!isPreview) {
    setOffline(!navigator.onLine);
    $('manualUpdBtn')?.addEventListener('click', function () { tick(true); });
    setInterval(function () { if (!document.hidden) tick(false); }, 20000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) tick(false); });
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
    res.json({ ok: true, user: BkUsers.snapshot(bkOrigin(req)).find((x) => x.id === user.id) });
  });

  // --- Personal user portal (usage + expiry + QR codes + live branding) ---
  app.get(['/u/:token', `/${panelPath}/u/:token`], async (req, res) => {
    await bkWarmLocation(req);
    const user = bkFindUser(req);
    res.setHeader('Cache-Control', 'no-store');
    if (!user) { res.status(404).type('text/html; charset=utf-8').send('<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>@font-face{font-family:"Vazirmatn";src:url("/az-assets/fonts/Vazirmatn-Variable.woff2") format("woff2");font-weight:100 900;font-display:swap}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#08080A;color:#F4F4F5;font-family:"Vazirmatn",Tahoma,sans-serif;padding:24px;text-align:center}.box{background:#111114;border:1px solid #26262D;border-radius:16px;padding:28px 32px;max-width:380px}h1{font-size:18px;margin:0 0 8px}p{margin:0;color:#9A9AA5;font-size:14px}</style><body><div class="box"><h1>لینک اشتراک پیدا نشد</h1><p>ممکن است این لینک حذف یا بازتولید شده باشد.</p></div></body></html>'); return; }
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
  const bkUsersApi = (handler) => [bkSessionOnly, bkSameOrigin, express.json({ limit: '32kb' }), handler];
  const bkListPayload = (req) => ({
    ok: true,
    users: BkUsers.snapshot(bkOrigin(req)),
    totals: BkUsers.totals(),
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
  // makes a typo look like an unlimited subscription.
  const bkUserNumber = (value, fallback) => {
    if (value === undefined || value === null || String(value).trim() === '') return fallback;
    const n = Number(value);
    return Number.isFinite(n) && n >= 0 ? n : null;
  };
  const bkUserExpiry = (value) => {
    const raw = String(value == null ? '' : value).trim();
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
    const expiresAt = bkUserExpiry(b.expiry);
    if (!name) return res.status(400).json({ ok: false, error: 'نام کاربر الزامی است' });
    if (quotaGb === null) return res.status(400).json({ ok: false, error: 'حجم کاربر نامعتبر است' });
    if (expiresAt === null) return res.status(400).json({ ok: false, error: 'تاریخ انقضا نامعتبر است' });
    const u = BkUsers.create({ name, quotaGB: quotaGb, expiresAt, note: b.note, subName: b.subName, nodePrefix: b.nodePrefix });
    Logger.info(`User created: ${u.name} (${u.id})`);
    bkNotify();
    res.json({ ok: true, user: BkUsers.snapshot(bkOrigin(req)).find((x) => x.id === u.id), totals: BkUsers.totals() });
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
    const u = BkUsers.update(targetId, patch);
    if (!u) return res.status(404).json({ ok: false, error: 'user not found' });
    bkNotify();
    res.json({ ok: true, user: BkUsers.snapshot(bkOrigin(req)).find((x) => x.id === u.id), totals: BkUsers.totals() });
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
    res.json({ ok: true, user: BkUsers.snapshot(bkOrigin(req)).find((x) => x.id === u.id), totals: BkUsers.totals() });
  }));

  app.post([`/${panelPath}/api/users/rotate`, '/api/users/rotate'], ...bkUsersApi((req, res) => {
    const id = String((req.body || {}).id || '');
    const current = BkUsers.get(id);
    if (current && current.uuid === BkUsers.ownerUuid()) return res.status(400).json({ ok: false, error: 'رمز مالک اصلی قابل چرخش نیست' });
    const u = BkUsers.rotate(id);
    if (!u) return res.status(404).json({ ok: false, error: 'user not found' });
    bkNotify();
    res.json({ ok: true, user: BkUsers.snapshot(bkOrigin(req)).find((x) => x.id === u.id), totals: BkUsers.totals() });
  }));

  // Force-disconnect a user right now (all live sessions) without touching their record.
  app.post([`/${panelPath}/api/users/kick`, '/api/users/kick'], ...bkUsersApi((req, res) => {
    const u = BkUsers.get(String((req.body || {}).id || ''));
    if (!u) return res.status(404).json({ ok: false, error: 'user not found' });
    const n = BkUsers.cut(u.uid);
    res.json({ ok: true, cut: n, totals: BkUsers.totals() });
  }));

  // Export all users as JSON or CSV (for backup / migration).
  app.get([`/${panelPath}/api/users/export`, '/api/users/export'], bkSessionOnly, (req, res) => {
    const fmt = String(req.query.format || 'json').toLowerCase();
    const list = BkUsers.snapshot(bkOrigin(req));
    res.setHeader('Cache-Control', 'no-store');
    if (fmt === 'csv') {
      const head = ['name', 'uuid', 'token', 'uid', 'quotaGB', 'usedGB', 'expiresAtJalali', 'active', 'note'];
      const csvCell = (v) => {
        let s = String(v == null ? '' : v);
        if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
        return `"${s.replace(/"/g, '""')}"`;
      };
      const rows = list.map((u) => [u.name, u.uuid, u.token, u.uid, u.quotaGb, (u.usedBytes / 1073741824).toFixed(2), u.expiresAtJalali, u.active ? 'yes' : 'no', u.note]
        .map(csvCell).join(','));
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

  // ===== Unified Updates API (Phase 4: Panel + Cores, admin-only, CSRF-protected, shared mutex) =====
  app.get([`/${panelPath}/api/updates`, '/api/updates'], bkSessionOnly, (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const cSt = BkCoreUpdater.status(config, panelHooks);
    const pSt = BkPanelUpdater.status();
    const coreTargets = cSt.cores.filter((c) => c.id === 'sing-box' || c.id === 'xray');
    const coreUpdate = coreTargets.some((c) => c.updateAvailable);
    res.json({
      ok: true,
      panel: pSt,
      cores: coreTargets,
      allCores: cSt.cores,
      coresProgress: cSt.progress,
      busy: !!(cSt.busy || pSt.busy),
      hasUpdate: !!(pSt.updateAvailable || coreUpdate),
      lastCheckAt: Math.max(cSt.lastCheckAt || 0, pSt.lastCheckAt || 0),
      lastCheckError: [pSt.lastCheckError, cSt.lastCheckError].filter(Boolean).join(' · ')
    });
  });

  app.post([`/${panelPath}/api/updates/check`, '/api/updates/check'], bkSessionOnly, bkSameOrigin, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    await Promise.allSettled([BkPanelUpdater.check(), BkCoreUpdater.checkAll({ force: true })]);
    const cSt = BkCoreUpdater.status(config, panelHooks);
    const pSt = BkPanelUpdater.status();
    const coreTargets = cSt.cores.filter((c) => c.id === 'sing-box' || c.id === 'xray');
    res.json({
      ok: true,
      panel: pSt,
      cores: coreTargets,
      coresProgress: cSt.progress,
      busy: !!(cSt.busy || pSt.busy),
      hasUpdate: !!(pSt.updateAvailable || coreTargets.some((c) => c.updateAvailable)),
      lastCheckAt: Math.max(cSt.lastCheckAt || 0, pSt.lastCheckAt || 0),
      lastCheckError: [pSt.lastCheckError, cSt.lastCheckError].filter(Boolean).join(' · ')
    });
  });

  app.post([`/${panelPath}/api/updates/panel/settings`, '/api/updates/panel/settings'], bkSessionOnly, bkSameOrigin, express.json({ limit: '4kb' }), (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const b = req.body || {};
    const panel = BkPanelUpdater.setAutoUpdate(!!b.autoUpdate);
    res.json({ ok: true, panel });
  });

  app.post([`/${panelPath}/api/updates/panel`, '/api/updates/panel'], bkSessionOnly, bkSameOrigin, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (BkPanelUpdater.isBusy() || BkCoreUpdater.isBusy()) {
      return res.status(409).json({ ok: false, error: 'یک به‌روزرسانی دیگر در حال اجراست.' });
    }
    BkPanelUpdater.install().catch(() => {});
    res.status(202).json({ ok: true, started: true, panel: BkPanelUpdater.status() });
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
 * Parse an expiry value coming from the API. Jalali dates use slashes ("1404/07/21"),
 * Gregorian ISO dates use dashes ("2030-01-01") - so the separator disambiguates them.
 * Returns a UTC ms timestamp (0 when empty/invalid).
 */
function bkParseExpiry(str) {
  const s = String(str == null ? '' : str).trim();
  if (!s) return 0;
  if (s.indexOf('/') >= 0) {
    const ms = bkJalaliToMs(s);
    // The picker selects a calendar day, so the subscription must remain valid
    // through the end of that day instead of expiring at its first millisecond.
    if (ms) return ms + 86400000 - 1;
  }
  const g = Date.parse(s.length === 10 ? s + 'T23:59:59Z' : s);
  return isFinite(g) ? g : 0;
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
    try {
      const tmp = file + '.tmp';
      fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
      fs.renameSync(tmp, file);
      dirty = false;
      lastSave = Date.now();
      writable = true;
    } catch (err) {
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
    const u2 = used(u);
    const q = u.quotaBytes || 0;
    return {
      active: isActive(u),
      expired: isExpired(u),
      overQuota: isOverQuota(u),
      usedBytes: u2,
      quotaBytes: q,
      remainingBytes: q > 0 ? Math.max(0, q - u2) : 0,
      percent: q > 0 ? Math.min(100, (u2 / q) * 100) : 0,
      daysLeft: u.expiresAt ? Math.max(0, Math.ceil((u.expiresAt - Date.now()) / DAY)) : null
    };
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
  /** Close every live connection belonging to one uid. Returns how many were closed. */
  function cut(uid) {
    const key = String(uid || '');
    const set = liveByUid.get(key);
    if (!set) return 0;
    let n = 0;
    for (const o of Array.from(set)) { killObj(o); n++; }
    liveByUid.delete(key);
    return n;
  }
  function liveCount(uid) { const s = liveByUid.get(String(uid || '')); return s ? s.size : 0; }
  function setCutHook(fn) { cutHook = fn; }
  function fireCut(u) { try { if (cutHook) cutHook(u); } catch (_) {} }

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
        fireCut(u);
      }
    }
    return { changed: checkSig(), cutCount };
  }

  function publicUser(u, host) {
    const st = status(u);
    const base = host ? String(host).replace(/\/+$/, '') : '';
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
      expiresAt: u.expiresAt,
      expiresAtIso: u.expiresAt ? new Date(u.expiresAt).toISOString().slice(0, 10) : '',
      expiresAtJalali: bkJalaliDate(u.expiresAt),
      expiresAtJalaliLong: bkJalaliLong(u.expiresAt),
      createdAtJalali: bkJalaliDate(u.createdAt),
      quotaBytes: u.quotaBytes,
      quotaGb: u.quotaBytes > 0 ? +(u.quotaBytes / GIB).toFixed(2) : 0,
      usedUp: u.usedUp,
      usedDown: u.usedDown,
      usedBytes: st.usedBytes,
      remainingBytes: st.remainingBytes,
      percent: +st.percent.toFixed(2),
      active: st.active,
      expired: st.expired,
      overQuota: st.overQuota,
      blockReason: !u.enabled ? 'disabled' : (st.expired ? 'expired' : (st.overQuota ? 'overQuota' : '')),
      status: !u.enabled ? 'disabled' : (st.expired ? 'expired' : (st.overQuota ? 'overQuota' : ((typeof st.daysLeft === 'number' && st.daysLeft <= 3) || st.percent >= 80 ? 'soon' : 'active'))),
      daysLeft: st.daysLeft,
      live: liveCount(u.uid),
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
    enforce,
    cut,
    track,
    liveCount,
    create(opts) {
      const o = opts || {};
      const u = normUser({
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
      if (p.name !== undefined) u.name = String(p.name).slice(0, 48);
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
      cutFlag.delete(u.uid);
      // BK_USERS_APPLIED: if the edit left the user inactive (disabled / cap lowered / expired), cut now.
      if (!isActive(u)) cut(u.uid);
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
      u.uuid = crypto.randomUUID();
      u.token = newToken();
      u.uid = newUid();
      reindex();
      touch();
      return u;
    },
    addUsage(uid, up, down) {
      if (!uid || (!up && !down)) return;
      const u = byUidMap.get(String(uid));
      if (!u) return;
      u.usedUp += up || 0;
      u.usedDown += down || 0;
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
      let up = 0; let down = 0; let quota = 0; let active = 0;
      for (const u of data.users) {
        up += u.usedUp; down += u.usedDown; quota += u.quotaBytes;
        if (isActive(u)) active++;
      }
      return { users: data.users.length, active, up, down, used: up + down, quota };
    },
    save,
    file() { return file; },
    persisted() { return writable; }
  };
})();

/** The credential list every protocol inbound must accept: all active users + the panel owner. */
function bkEngineUsers(stateManager) {
  const list = [];
  const seen = new Set();
  const push = (u) => { if (u && !seen.has(u)) { seen.add(u); list.push(u); } };
  try { for (const u of BkUsers.activeList()) push(u.uuid); } catch (_) {}
  try {
    if (stateManager && stateManager.state && stateManager.state.uuid) {
      const ownerRec = BkUsers.byUuid(stateManager.state.uuid);
      if (!ownerRec || BkUsers.isActive(ownerRec)) push(stateManager.state.uuid);
    }
  } catch (_) {}

  return {
    list,
    count: list.length,
    vless: (flow) => list.map((u) => ({ uuid: u, flow: flow || '' })),
    vmess: () => list.map((u) => ({ uuid: u, alterId: 0 })),
    trojan: () => list.map((u) => ({ password: u })),
    tuic: () => list.map((u) => ({ uuid: u, password: u })),
    xray: () => list.map((u) => ({ id: u, level: 0 }))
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

/** "sing-box version 1.14.4" -> "1.14.4" (works on Linux and Windows output). */
function bkParseSingBoxVersion(text) {
  var s = String(text || '');
  var m = s.match(/sing-box\s+version\s+v?([0-9][0-9A-Za-z.\-+]*)/i) ||
    s.match(/\bxray\s+v?([0-9]+\.[0-9]+\.[0-9][0-9A-Za-z.\-+]*)/i) ||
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
  } else if (cfg.route) {
    delete cfg.route.default_domain_resolver;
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
  }

  pipeToBackend(clientSocket, firstChunk, targetPort, label, bkUid) {
    clientSocket.setTimeout(0);
    clientSocket.setKeepAlive(true, 10000);
    clientSocket.setNoDelay(true);

    const backend = net.connect(targetPort, '127.0.0.1', () => {
      if (clientSocket.destroyed) { try { backend.destroy(); } catch {} return; }
      backend.setTimeout(0);
      backend.setKeepAlive(true, 10000);
      backend.setNoDelay(true);
      if (firstChunk && firstChunk.length && !backend.destroyed) backend.write(firstChunk);
      if (label !== 'Internal-HTTPS') { // decrypted WS / XHTTP traffic is metered inside the HTTPS server
        BkTraffic.add(label, firstChunk ? firstChunk.length : 0, 0);
        BkTraffic.meter(label, clientSocket, backend);
        if (bkUid) { BkUsers.addUsage(bkUid, firstChunk ? firstChunk.length : 0, 0); BkUsers.meter(bkUid, clientSocket, backend); }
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

        BkTraffic.add(label, head && head.length ? head.length : 0, 0);
        BkTraffic.meter(label, socket, backend);
        if (bkUid) { BkUsers.addUsage(bkUid, head && head.length ? head.length : 0, 0); BkUsers.meter(bkUid, socket, backend); }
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
      be.on('error', () => {});
      be.on('connect', () => { try { be.setLocalWindowSize(16 * 1024 * 1024); } catch (_) {} });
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
        try {
          up = backendFor(stream.session).request({ ...fwd, ':method': headers[':method'] || 'POST', ':path': p, ':scheme': 'http', ':authority': headers[':authority'] || '127.0.0.1', te: 'trailers' }, { endStream: false });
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
    xrayInstance = new XrayEngine(config, stateMgr, { xhttp: allocatedPorts.xray, ssWs: allocatedPorts.ssWs });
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
    xray: (xrayInstance && xrayInstance.installedVersion()) || ''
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
    async onProtocolsChanged(protocols) {
      if (tcpRouter && typeof tcpRouter.invalidateRealityMap === 'function') tcpRouter.invalidateRealityMap();
      let xrayMissing = false;
      if (config.enable.vlessXhttp && !xrayInstance) {
        if (!fs.existsSync(config.paths.xrayBin)) {
          xrayMissing = true;
        } else {
          xrayInstance = new XrayEngine(config, stateMgr, { xhttp: allocatedPorts.xray, ssWs: allocatedPorts.ssWs });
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
        singboxInstance._bkVer = undefined;
        const ok = !!singboxInstance.reload({ force: true });
        return { ok, running: !!singboxInstance.running() };
      }
      if (coreId === 'xray') {
        if (!config.enable.vlessXhttp) return { ok: true, running: false, skipped: true };
        if (!xrayInstance) {
          xrayInstance = new XrayEngine(config, stateMgr, { xhttp: allocatedPorts.xray, ssWs: allocatedPorts.ssWs });
        }
        xrayInstance._bkVer = undefined;
        const ok = !!xrayInstance.reload({ force: true });
        return { ok, running: !!xrayInstance.running() };
      }
      return { ok: true, running: false };
    },
    getCoreConfigPath(coreId) {
      if (coreId === 'sing-box') return config.paths.singboxConfig || path.join(config.paths.dataDir, 'sing-box.json');
      if (coreId === 'xray') return config.paths.xrayConfig || path.join(config.paths.dataDir, 'xray.json');
      return '';
    }
  };

  BkPanelUpdater.init(config.paths.dataDir);
  BkPanelUpdater.startScheduler();
  BkCoreUpdater.init(config.paths.dataDir, config, panelHooks);
  BkCoreUpdater.startScheduler();

  // BK_USERS_APPLIED: a revoked user (quota/expiry/disabled) is cut instantly and the engines reload.
  BkUsers.setCutHook(() => { Logger.info('User access revoked - reloading engines.'); reloadEngines(); });
  const bkUserWatch = setInterval(() => {
    try { const r = BkUsers.enforce(); if (r.changed) { Logger.info('Active user set changed - reloading engines.'); reloadEngines(); } } catch (_) {}
  }, 5000);
  if (bkUserWatch.unref) bkUserWatch.unref();

  const { server: expressServer, app: expressApp } = createHttpPanel(config, stateMgr, engineStatusGetter, () => resolvedHost, reloadEngines, panelHooks);
  tcpRouter = new TcpRouter(config, allocatedPorts, expressServer, expressApp);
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
    try { BkPanelUpdater.stopScheduler(); } catch (_) {}
    try { BkCoreUpdater.stopScheduler(); } catch (_) {}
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
  BkPanelUpdater,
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
