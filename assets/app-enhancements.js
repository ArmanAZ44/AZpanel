/* AZ Panel local enhancements. Kept separate so the embedded bundle remains a safe fallback. */
(function () {
  'use strict';

  function syncDirtyBar() {
    var bar = document.getElementById('azDirtyBar');
    if (!bar) return;
    var open = bar.classList.contains('open');
    bar.hidden = !open;
    bar.setAttribute('aria-hidden', open ? 'false' : 'true');
    bar.querySelectorAll('button, a, input, select, textarea').forEach(function (el) {
      if (!open) {
        if (!el.hasAttribute('data-az-prev-tabindex')) el.setAttribute('data-az-prev-tabindex', el.getAttribute('tabindex') || '');
        el.setAttribute('tabindex', '-1');
      } else if (el.hasAttribute('data-az-prev-tabindex')) {
        var prev = el.getAttribute('data-az-prev-tabindex');
        if (prev) el.setAttribute('tabindex', prev); else el.removeAttribute('tabindex');
        el.removeAttribute('data-az-prev-tabindex');
      }
    });
  }

  function markDirty(scope) {
    if (window.__bkDirty && typeof window.__bkDirty.set === 'function') window.__bkDirty.set(scope, true);
  }

  function setValue(id, value) {
    var el = document.getElementById(id);
    if (!el) return;
    el.value = String(value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function setChecked(id, value) {
    var el = document.getElementById(id);
    if (!el) return;
    el.checked = !!value;
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function setProtocols(keys) {
    document.querySelectorAll('#azpEnableGrid [data-pen]').forEach(function (el) {
      var key = el.getAttribute('data-pen');
      if (Object.prototype.hasOwnProperty.call(keys, key)) {
        el.checked = !!keys[key];
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
  }

  function applyPreset(name, button) {
    var presets = {
      balanced: {
        reality: true, vlessXhttp: true, vlessWsTls: true, vmessWsTls: true,
        trojanWsTls: true, vlessGrpcTls: true, vlessWs: true, vmessWs: true,
        trojanWs: true, vlessGrpc: true
      },
      compatibility: {
        reality: true, vlessXhttp: true, vlessWsTls: true, vmessWsTls: true,
        trojanWsTls: true, vlessGrpcTls: true, vlessWs: true, vmessWs: true,
        trojanWs: true, vlessGrpc: true
      },
      stealth: {
        reality: true, vlessXhttp: true, vlessWsTls: true,
        vlessGrpcTls: true, vlessWs: false, vmessWs: false, trojanWs: false,
        vlessGrpc: false, vmessWsTls: false, trojanWsTls: false
      }
    };
    var p = presets[name];
    if (!p) return;
    setProtocols(p);
    setChecked('azpFragEnabled', name !== 'compatibility');
    setChecked('azpNoiseEnabled', false);
    setValue('azpFragPackets', 'tlshello');
    setValue('azpFragLength', name === 'stealth' ? '80-180' : '100-200');
    setValue('azpFragInterval', name === 'stealth' ? '8-18' : '10-20');
    setValue('azpXhttpMode', 'packet-up');
    setChecked('azpXhttpXmux', true);
    setChecked('azpXhttpNoGrpc', false);
    setChecked('azpMuxEnabled', true);
    setChecked('azpMuxPadding', true);
    setChecked('azpTfo', true);
    setChecked('azpMptcp', false);
    setChecked('azpEncOnly', true);
    setValue('azpDnsMode', 'doh');
    setValue('azpServerDns', 'local');
    setValue('azpRoutingMode', name === 'compatibility' ? 'global' : 'private-bypass');
    setChecked('azpBlockQuic', name === 'stealth');
    markDirty('protocols');
    document.querySelectorAll('.az-enhance-toolbar .az-btn[data-preset]').forEach(function (el) { el.classList.toggle('is-selected', el === button); });
    var status = document.querySelector('.az-enhance-status');
    if (status) status.textContent = name === 'stealth'
      ? 'پروفایل ضد DPI آماده شد؛ قبل از ذخیره SNI و Reality را بررسی کن.'
      : (name === 'compatibility' ? 'پروفایل سازگاری کلاینت‌ها آماده شد.' : 'پروفایل متعادل و پیشنهادی آماده شد.');
  }

  function mountProtocolPresets() {
    var view = document.getElementById('viewProtocols');
    var tabs = document.getElementById('azpTabs');
    if (!view || !tabs || document.getElementById('azProtocolPresets')) return;
    var wrap = document.createElement('div');
    wrap.id = 'azProtocolPresets';
    wrap.className = 'az-enhance-toolbar';
    wrap.innerHTML = '<div class="az-enhance-toolbar__copy"><b>پروفایل‌های آماده قدرت کانفیگ</b><small>تنظیم سریع برای تعادل، سازگاری یا مقاومت بیشتر</small></div>' +
      '<div class="az-enhance-toolbar__actions">' +
        '<button type="button" class="az-btn az-btn--ghost az-btn--xs" data-preset="balanced">پیشنهادی</button>' +
        '<button type="button" class="az-btn az-btn--ghost az-btn--xs" data-preset="compatibility">سازگاری</button>' +
        '<button type="button" class="az-btn az-btn--ghost az-btn--xs" data-preset="stealth">ضد DPI</button>' +
      '</div><div class="az-enhance-status" aria-live="polite"></div>';
    tabs.insertAdjacentElement('afterend', wrap);
    wrap.addEventListener('click', function (e) {
      var button = e.target.closest('button[data-preset]');
      if (button) applyPreset(button.getAttribute('data-preset'), button);
    });
  }

  function enhanceAccessibility() {
    document.querySelectorAll('#azSwatches .az-swatch').forEach(function (el) {
      if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', el.getAttribute('title') || 'رنگ پنل');
    });
  }

  function boot() {
    syncDirtyBar();
    mountProtocolPresets();
    enhanceAccessibility();
    var bar = document.getElementById('azDirtyBar');
    if (bar && window.MutationObserver) new MutationObserver(syncDirtyBar).observe(bar, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('hashchange', function () { syncDirtyBar(); mountProtocolPresets(); enhanceAccessibility(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* User insight strip & quick filters are now rendered directly inside panel-app.js
   from the single authoritative /api/users poll to eliminate duplicate requests. */
