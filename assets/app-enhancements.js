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
      },
      iran: {
        reality: true, vlessXhttp: true, vlessWsTls: true,
        vlessGrpcTls: true, vlessWs: false, vmessWs: false, trojanWs: false,
        vlessGrpc: false, vmessWsTls: false, trojanWsTls: false
      },
      lowlatency: {
        reality: true, vlessXhttp: false, vlessWsTls: true,
        vlessGrpcTls: true, vlessWs: false, vmessWs: false, trojanWs: false,
        vlessGrpc: false, vmessWsTls: false, trojanWsTls: false
      }
    };
    var p = presets[name];
    if (!p) return;
    setProtocols(p);
    var isAntiDpi = (name === 'stealth' || name === 'iran');
    setChecked('azpFragEnabled', name !== 'compatibility' && name !== 'lowlatency');
    setChecked('azpNoiseEnabled', name === 'iran');
    setValue('azpFragPackets', name === 'iran' ? 'tlshello' : 'tlshello');
    setValue('azpFragLength', name === 'iran' ? '50-100' : (name === 'stealth' ? '80-180' : '100-200'));
    setValue('azpFragInterval', name === 'iran' ? '5-15' : (name === 'stealth' ? '8-18' : '10-20'));
    setValue('azpNoiseType', 'rand');
    setValue('azpNoisePacket', name === 'iran' ? '10-20' : '10-20');
    setValue('azpNoiseDelay', name === 'iran' ? '10-16' : '10-16');
    setValue('azpNoiseApplyTo', 'ip');
    setValue('azpRealityMaxDiff', name === 'iran' ? '2m' : '1m');
    setValue('azpXhttpMode', name === 'iran' ? 'packet-up' : (name === 'lowlatency' ? 'stream-one' : 'packet-up'));
    setChecked('azpXhttpXmux', true);
    setChecked('azpXhttpNoGrpc', name === 'iran');
    setChecked('azpXhttpNoSse', name === 'iran');
    setChecked('azpMuxEnabled', name !== 'lowlatency');
    setChecked('azpMuxPadding', name !== 'lowlatency');
    setChecked('azpSniffRouteOnly', name === 'lowlatency');
    setValue('azpDomainStrategy', name === 'iran' ? 'ipv4_only' : 'prefer_ipv4');
    setChecked('azpTfo', true);
    setChecked('azpMptcp', false);
    setChecked('azpEncOnly', true);
    setValue('azpDnsMode', 'doh');
    setValue('azpServerDns', 'local');
    setValue('azpRoutingMode', name === 'iran' ? 'iran-bypass' : (name === 'compatibility' ? 'global' : 'private-bypass'));
    setChecked('azpBlockQuic', isAntiDpi);
    markDirty('protocols');
    document.querySelectorAll('.az-enhance-toolbar .az-btn[data-preset]').forEach(function (el) {
      el.classList.toggle('is-selected', el === button);
    });
    var status = document.querySelector('.az-enhance-status');
    if (status) {
      var tr = window.__azT || function (fa) { return fa; };
      var msgMap = {
        stealth: tr('پروفایل ضد DPI آماده شد؛ پیش از ذخیره SNI و Reality را بررسی کنید.', 'Anti-DPI profile applied; review SNI and Reality before saving.'),
        iran: tr('پروفایل ایران / عبور حداکثری (Fragment + Noise + XMux) آماده شد؛ برای اعمال ذخیره کنید.', 'Iran / Max-Bypass profile (Fragment + Noise + XMux) applied; save to activate.'),
        lowlatency: tr('پروفایل سرعت بالا (پینگ پایین، بدون Fragment/Mux) آماده شد.', 'Low-latency profile (low ping, no Fragment/Mux) applied.'),
        compatibility: tr('پروفایل سازگاری آماده شد.', 'Compatibility profile applied.'),
        balanced: tr('پروفایل متعادل آماده شد.', 'Balanced profile applied.')
      };
      status.textContent = msgMap[name] || msgMap.balanced;
    }
  }

  function renderPresetCopy(wrap) {
    var tr = window.__azT || function (fa) { return fa; };
    var t = wrap.querySelector('.az-enhance-toolbar__copy b');
    var s = wrap.querySelector('.az-enhance-toolbar__copy small');
    if (t) t.textContent = tr('پروفایل‌های آماده', 'Quick presets');
    if (s) s.textContent = tr('تنظیم سریع تعادل، سازگاری، عبور حداکثری یا سرعت بالا', 'Quickly tune for balance, compatibility, bypass, or low latency');
    var bBal = wrap.querySelector('[data-preset="balanced"]');
    var bCmp = wrap.querySelector('[data-preset="compatibility"]');
    var bStl = wrap.querySelector('[data-preset="stealth"]');
    var bIrn = wrap.querySelector('[data-preset="iran"]');
    var bLow = wrap.querySelector('[data-preset="lowlatency"]');
    if (bBal) bBal.textContent = tr('متعادل', 'Balanced');
    if (bCmp) bCmp.textContent = tr('سازگاری', 'Compatible');
    if (bStl) bStl.textContent = tr('ضد DPI', 'Anti-DPI');
    if (bIrn) bIrn.textContent = tr('ایران / حداکثر عبور', 'Iran / Max Bypass');
    if (bLow) bLow.textContent = tr('سرعت بالا', 'Low Latency');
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
        '<button type="button" class="az-btn az-btn--ghost az-btn--xs" data-preset="iran"></button>' +
        '<button type="button" class="az-btn az-btn--ghost az-btn--xs" data-preset="lowlatency"></button>' +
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
