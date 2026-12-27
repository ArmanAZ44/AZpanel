/* AZ Panel enhancements companion script (protocol quick presets + dirty bar ARIA sync). */
(function () {
  'use strict';

  function syncDirtyBar() {
    var bar = document.getElementById('azDirtyBar');
    if (!bar) return;
    var open = bar.classList.contains('open');
    bar.hidden = !open;
    bar.setAttribute('aria-hidden', open ? 'false' : 'true');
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
    document.querySelectorAll('.az-enhance-toolbar .az-btn[data-preset]').forEach(function (el) {
      el.classList.toggle('is-selected', el === button);
    });
    var status = document.querySelector('.az-enhance-status');
    if (status) {
      var tr = window.__azT || function (fa) { return fa; };
      status.textContent = name === 'stealth'
        ? tr('پروفایل ضد DPI آماده شد؛ پیش از ذخیره SNI و Reality را بررسی کنید.', 'Anti-DPI profile applied; review SNI and Reality before saving.')
        : (name === 'compatibility'
          ? tr('پروفایل سازگاری آماده شد.', 'Compatibility profile applied.')
          : tr('پروفایل متعادل آماده شد.', 'Balanced profile applied.'));
    }
  }

  function renderPresetCopy(wrap) {
    var tr = window.__azT || function (fa) { return fa; };
    var t = wrap.querySelector('.az-enhance-toolbar__copy b');
    var s = wrap.querySelector('.az-enhance-toolbar__copy small');
    if (t) t.textContent = tr('پروفایل‌های آماده', 'Quick presets');
    if (s) s.textContent = tr('تنظیم سریع تعادل، سازگاری یا مقاومت بیشتر', 'Quickly tune for balance, compatibility, or anti-DPI');
    var bBal = wrap.querySelector('[data-preset="balanced"]');
    var bCmp = wrap.querySelector('[data-preset="compatibility"]');
    var bStl = wrap.querySelector('[data-preset="stealth"]');
    if (bBal) bBal.textContent = tr('متعادل', 'Balanced');
    if (bCmp) bCmp.textContent = tr('سازگاری', 'Compatible');
    if (bStl) bStl.textContent = tr('ضد DPI', 'Anti-DPI');
  }

  function mountProtocolPresets() {
    var view = document.getElementById('viewProtocols');
    var tabs = document.getElementById('azpTabs');
    if (!view || !tabs) return;
    var existing = document.getElementById('azProtocolPresets');
    if (existing) { renderPresetCopy(existing); return; }
    var wrap = document.createElement('div');
    wrap.id = 'azProtocolPresets';
    wrap.className = 'az-enhance-toolbar';
    wrap.innerHTML =
      '<div class="az-enhance-toolbar__copy"><b></b><small></small></div>' +
      '<div class="az-enhance-toolbar__actions">' +
        '<button type="button" class="az-btn az-btn--ghost az-btn--xs" data-preset="balanced"></button>' +
        '<button type="button" class="az-btn az-btn--ghost az-btn--xs" data-preset="compatibility"></button>' +
        '<button type="button" class="az-btn az-btn--ghost az-btn--xs" data-preset="stealth"></button>' +
      '</div><div class="az-enhance-status" aria-live="polite"></div>';
    renderPresetCopy(wrap);
    tabs.insertAdjacentElement('afterend', wrap);
    wrap.addEventListener('click', function (e) {
      var button = e.target.closest('button[data-preset]');
      if (button) applyPreset(button.getAttribute('data-preset'), button);
    });
  }

  function boot() {
    syncDirtyBar();
    mountProtocolPresets();
    var bar = document.getElementById('azDirtyBar');
    if (bar && window.MutationObserver) {
      new MutationObserver(syncDirtyBar).observe(bar, { attributes: true, attributeFilter: ['class'] });
    }
    window.addEventListener('hashchange', function () {
      syncDirtyBar();
      mountProtocolPresets();
    });
    window.addEventListener('az-lang-change', function () {
      var wrap = document.getElementById('azProtocolPresets');
      if (wrap) renderPresetCopy(wrap);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
