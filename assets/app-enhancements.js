/* AZ Panel local enhancements: protocol presets, topbar updates popover, user detail sheet & top consumers. */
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

  function boot() {
    syncDirtyBar();
    mountProtocolPresets();
    var bar = document.getElementById('azDirtyBar');
    if (bar && window.MutationObserver) new MutationObserver(syncDirtyBar).observe(bar, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('hashchange', function () { syncDirtyBar(); mountProtocolPresets(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* ==========================================================================
   AZ PANEL — Topbar Updates Popover, User Detail Sheet, Top Consumers
   ========================================================================== */
(function () {
  'use strict';
  var seg = (window.location.pathname || '').split('/').filter(Boolean)[0] || 'az';
  var API_ROOT = '/' + seg;
  var faD = '۰۱۲۳۴۵۶۷۸۹';
  function faNum(x) { return String(x == null ? '' : x).replace(/[0-9]/g, function (d) { return faD[d]; }); }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]); }); }
  function fmtB(bytes) {
    if (typeof window.bkFmtBytes === 'function') return window.bkFmtBytes(bytes);
    var b = Number(bytes) || 0, u = ['B', 'KB', 'MB', 'GB', 'TB'], i = 0;
    while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }
    return (i === 0 ? b.toFixed(0) : b.toFixed(b >= 100 ? 0 : b >= 10 ? 1 : 2)) + '\u00A0' + u[i];
  }
  async function reqJson(url, opts) {
    var o = opts || {};
    var headers = Object.assign({ 'X-BK-Req': '1' }, o.headers || {});
    if (o.body !== undefined) headers['Content-Type'] = 'application/json';
    var res = await fetch(url, {
      method: o.method || (o.body !== undefined ? 'POST' : 'GET'),
      credentials: 'same-origin',
      headers: headers,
      body: o.body !== undefined ? JSON.stringify(o.body) : undefined
    });
    var j = await res.json().catch(function () { return {}; });
    if (!res.ok) throw new Error(j.error || ('خطای سرور (' + res.status + ')'));
    return j;
  }
  function notify(msg, tone) {
    if (typeof window.showToast === 'function') { window.showToast(msg, tone || 'info'); return; }
    var el = document.getElementById('bkToast');
    if (el) { el.textContent = msg; el.className = 'cinema-toast show ' + (tone || 'info'); setTimeout(function () { el.classList.remove('show'); }, 2600); }
  }

  /* ---------- Topbar Updates Popover (Strictly 2 rows: Panel & Cores) ---------- */
  var updState = null;
  var updPoll = null;
  var waitingRestart = false;
  var prevPanelVer = '';

  function setUpdStatus(msg, tone) {
    var st = document.getElementById('azUpdStatus');
    if (!st) return;
    if (!msg) { st.hidden = true; st.textContent = ''; st.className = 'az-upd-status'; return; }
    st.hidden = false;
    st.textContent = msg;
    st.className = 'az-upd-status' + (tone === 'err' ? ' is-err' : (tone === 'ok' ? ' is-ok' : ''));
  }

  function renderUpdates(data) {
    updState = data;
    var dot = document.getElementById('azUpdDot');
    var pVer = document.getElementById('azUpdPanelVer');
    var pBtn = document.getElementById('azUpdPanelBtn');
    var cVer = document.getElementById('azUpdCoresVer');
    var cBtn = document.getElementById('azUpdCoresBtn');
    if (!data || !pVer || !cVer) return;

    var panel = data.panel || {};
    var coreArr = Array.isArray(data.cores) ? data.cores : ((data.cores && Array.isArray(data.cores.cores)) ? data.cores.cores : []);
    var busy = !!(data.busy || panel.busy || (data.cores && data.cores.busy));

    var panelCurVal = panel.installed || panel.currentVersion || '';
    var panelLatVal = panel.latest || panel.latestVersion || '';
    var panelCur = panelCurVal ? ('v' + panelCurVal) : '—';
    if (panel.updateAvailable && panelLatVal) {
      pVer.textContent = panelCur + ' → v' + panelLatVal;
      pBtn.textContent = panel.busy ? 'در حال نصب…' : 'به‌روزرسانی';
      pBtn.className = 'az-btn az-btn--primary az-btn--sm';
      pBtn.setAttribute('data-upd-act', 'install-panel');
      pBtn.disabled = busy;
    } else {
      pVer.textContent = panelLatVal ? (panelCur + ' (به‌روز)') : panelCur;
      pBtn.textContent = 'بررسی';
      pBtn.className = 'az-btn az-btn--ghost az-btn--sm';
      pBtn.setAttribute('data-upd-act', 'check');
      pBtn.disabled = busy;
    }

    var coreList = coreArr.filter(function (c) { return c && (c.id === 'sing-box' || c.id === 'xray'); });
    var outdated = coreList.filter(function (c) { return c.updateAvailable; });
    var coreText = coreList.map(function (c) {
      var inst = c.installed ? ('v' + c.installed) : '؟';
      return c.id + ' ' + (c.updateAvailable && c.latestStable ? (inst + ' → v' + c.latestStable) : inst);
    }).join(' · ');
    cVer.textContent = coreText || 'sing-box · xray';
    if (outdated.length > 0) {
      cBtn.textContent = busy ? 'در حال نصب…' : 'به‌روزرسانی';
      cBtn.className = 'az-btn az-btn--primary az-btn--sm';
      cBtn.setAttribute('data-upd-act', 'install-core');
      cBtn.setAttribute('data-core-id', outdated[0].id);
      cBtn.setAttribute('data-core-ver', outdated[0].latestStable || '');
      cBtn.disabled = busy;
    } else {
      cBtn.textContent = 'بررسی';
      cBtn.className = 'az-btn az-btn--ghost az-btn--sm';
      cBtn.setAttribute('data-upd-act', 'check');
      cBtn.removeAttribute('data-core-id');
      cBtn.removeAttribute('data-core-ver');
      cBtn.disabled = busy;
    }

    var hasAnyUpdate = !!(data.hasUpdate || panel.updateAvailable || outdated.length > 0);
    if (dot) dot.hidden = !hasAnyUpdate;

    // Progress / result message
    var pProg = panel.progress || {};
    var cProg = (data.cores && data.cores.progress) || {};
    if (pProg.active) setUpdStatus(pProg.message || 'در حال به‌روزرسانی پنل…', 'info');
    else if (cProg.active) setUpdStatus(cProg.message || 'در حال به‌روزرسانی هسته…', 'info');
    else if (pProg.step === 'failed') setUpdStatus(pProg.message || 'به‌روزرسانی پنل ناموفق بود.', 'err');
    else if (cProg.step === 'failed') setUpdStatus(cProg.message || 'به‌روزرسانی هسته ناموفق بود.', 'err');
    else if (panel.lastResult && panel.lastResult.message && !panel.lastResult.ok) setUpdStatus(panel.lastResult.message, 'err');
    else if (panel.lastResult && panel.lastResult.message && panel.lastResult.ok && waitingRestart) setUpdStatus(panel.lastResult.message, 'ok');
    else if (data.lastCheckError) setUpdStatus(data.lastCheckError, 'err');
    else if (panel.lastCheckError) setUpdStatus(panel.lastCheckError, 'err');
    else setUpdStatus('', '');

    // Feed pending updates to Home "نیاز به توجه"
    var pendingAlerts = [];
    if (panel.updateAvailable && panelLatVal) {
      pendingAlerts.push({ id: 'panel', name: 'پنل AZ', reason: 'نسخه v' + panelLatVal + ' آماده است', act: 'updates', tone: 'info' });
    }
    outdated.forEach(function (c) {
      pendingAlerts.push({ id: c.id, name: 'هسته ' + c.label, reason: 'نسخه v' + c.latestStable + ' موجود است', act: 'updates', tone: 'info' });
    });
    window.__bkPendingCoreAlerts = pendingAlerts;
    if (window.__bkShell && typeof window.__bkShell.setAlerts === 'function') {
      window.__bkShell.setAlerts(window.__bkLastBaseAlerts || []);
    }

    if (busy && !updPoll) {
      updPoll = setInterval(function () { loadUpdates(true); }, 2200);
    } else if (!busy && !waitingRestart && updPoll) {
      clearInterval(updPoll); updPoll = null;
    }
  }

  async function loadUpdates(silent) {
    try {
      var d = await reqJson(API_ROOT + '/api/updates');
      var curPVer = d && d.panel ? (d.panel.installed || d.panel.currentVersion || '') : '';
      if (waitingRestart && curPVer) {
        if (curPVer !== prevPanelVer || (d.panel.lastResult && !d.panel.busy && !(d.panel.progress && d.panel.progress.active))) {
          waitingRestart = false;
          if (updPoll) { clearInterval(updPoll); updPoll = null; }
          renderUpdates(d);
          if (curPVer !== prevPanelVer) {
            notify('پنل با موفقیت به v' + curPVer + ' به‌روزرسانی شد.', 'ok');
            setTimeout(function () { window.location.reload(); }, 900);
          } else if (d.panel.lastResult && d.panel.lastResult.message) {
            notify(d.panel.lastResult.message, d.panel.lastResult.ok ? 'ok' : 'bad');
          }
          return;
        }
      }
      renderUpdates(d);
    } catch (err) {
      if (waitingRestart) {
        setUpdStatus('در حال راه‌اندازی مجدد پنل و اتصال دوباره…', 'info');
        return;
      }
      if (!silent) setUpdStatus(err.message || 'خطا در خواندن وضعیت به‌روزرسانی.', 'err');
    }
  }

  async function runCheckUpdates() {
    setUpdStatus('در حال بررسی نسخه‌های رسمی…', 'info');
    var pBtn = document.getElementById('azUpdPanelBtn');
    var cBtn = document.getElementById('azUpdCoresBtn');
    if (pBtn) pBtn.disabled = true;
    if (cBtn) cBtn.disabled = true;
    try {
      var d = await reqJson(API_ROOT + '/api/updates/check', { method: 'POST', body: {} });
      renderUpdates(d);
      if (!d.hasUpdate && !d.panel?.lastCheckError && !d.cores?.lastCheckError) {
        setUpdStatus('همه موارد به‌روز هستند.', 'ok');
      }
    } catch (err) {
      setUpdStatus(err.message || 'بررسی به‌روزرسانی ناموفق بود.', 'err');
      if (pBtn) pBtn.disabled = false;
      if (cBtn) cBtn.disabled = false;
    }
  }

  function closeUpdPop() {
    var pop = document.getElementById('azUpdPop');
    var btn = document.getElementById('azUpdBtn');
    if (pop) pop.hidden = true;
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function toggleUpdPop(forceOpen) {
    var pop = document.getElementById('azUpdPop');
    var btn = document.getElementById('azUpdBtn');
    if (!pop || !btn) return;
    var open = forceOpen === true ? true : (forceOpen === false ? false : pop.hidden);
    pop.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) loadUpdates(false);
  }

  document.addEventListener('click', async function (e) {
    if (e.target.closest('#azUpdBtn')) {
      e.stopPropagation();
      toggleUpdPop();
      return;
    }
    var attnUpd = e.target.closest('button[data-attn-act="updates"]');
    if (attnUpd) {
      e.stopPropagation();
      toggleUpdPop(true);
      return;
    }
    var pop = document.getElementById('azUpdPop');
    if (pop && !pop.hidden && !e.target.closest('#azUpdWrap')) closeUpdPop();

    var pBtn = e.target.closest('#azUpdPanelBtn');
    if (pBtn) {
      var pAct = pBtn.getAttribute('data-upd-act');
      if (pAct === 'check') { await runCheckUpdates(); return; }
      var targetVer = updState && updState.panel && (updState.panel.latest || updState.panel.latestVersion);
      if (!targetVer) return;
      if (!window.confirm('پنل به نسخه v' + targetVer + ' به‌روزرسانی شود؟\n\nدیتابیس، تنظیمات، کلیدها و گواهی‌ها دست‌نخورده می‌مانند. در صورت خطا، نسخه قبلی به‌طور خودکار بازمی‌گردد.')) return;
      prevPanelVer = (updState.panel && (updState.panel.installed || updState.panel.currentVersion)) || '';
      waitingRestart = true;
      pBtn.disabled = true;
      setUpdStatus('در حال دانلود و بررسی SHA-256 پنل…', 'info');
      try {
        await reqJson(API_ROOT + '/api/updates/panel', { method: 'POST', body: { version: targetVer } });
        if (!updPoll) updPoll = setInterval(function () { loadUpdates(true); }, 2500);
      } catch (err) {
        waitingRestart = false;
        pBtn.disabled = false;
        setUpdStatus(err.message || 'شروع به‌روزرسانی پنل ناموفق بود.', 'err');
      }
      return;
    }

    var cBtn = e.target.closest('#azUpdCoresBtn');
    if (cBtn) {
      var cAct = cBtn.getAttribute('data-upd-act');
      if (cAct === 'check') { await runCheckUpdates(); return; }
      var cid = cBtn.getAttribute('data-core-id');
      var cver = cBtn.getAttribute('data-core-ver');
      if (!cid || !cver) return;
      if (!window.confirm('هسته ' + cid + ' به نسخه v' + cver + ' به‌روزرسانی شود؟\n\nراه‌اندازی مجدد این هسته باعث قطع کوتاه اتصال کاربران می‌شود. پیش از تعویض، SHA-256 و کانفیگ بررسی می‌شوند.')) return;
      cBtn.disabled = true;
      setUpdStatus('در حال دانلود و بررسی ' + cid + '…', 'info');
      try {
        await reqJson(API_ROOT + '/api/cores/install', { method: 'POST', body: { core: cid, version: cver } });
        if (!updPoll) updPoll = setInterval(function () { loadUpdates(true); }, 2200);
      } catch (err) {
        cBtn.disabled = false;
        setUpdStatus(err.message || 'شروع به‌روزرسانی هسته ناموفق بود.', 'err');
      }
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeUpdPop();
  });

  /* ---------- Top Consumers inside Traffic View ---------- */
  async function loadTopConsumers() {
    var box = document.getElementById('azTopUsersList');
    if (!box) return;
    try {
      var d = await reqJson(API_ROOT + '/api/users');
      var users = (d && d.users) || [];
      var sorted = users.slice().sort(function (a, b) { return (b.usedBytes || 0) - (a.usedBytes || 0); }).slice(0, 6);
      if (!sorted.length || !(sorted[0].usedBytes > 0)) {
        box.innerHTML = '<p class="az-card-sub">هنوز مصرفی برای کاربران ثبت نشده است.</p>';
        return;
      }
      var maxB = Math.max(1, sorted[0].usedBytes || 1);
      box.innerHTML = sorted.map(function (u, i) {
        var pct = Math.max(4, Math.round(((u.usedBytes || 0) / maxB) * 100));
        return '<div class="az-top-user">' +
          '<b style="min-width:24px;color:var(--muted)">' + faNum(i + 1) + '</b>' +
          '<span style="min-width:120px;font-weight:700">' + esc(u.name || '') + '</span>' +
          '<div class="az-top-user-bar"><i style="width:' + pct + '%"></i></div>' +
          '<b dir="ltr" style="min-width:86px;text-align:left;white-space:nowrap">' + fmtB(u.usedBytes || 0) + '</b>' +
        '</div>';
      }).join('');
    } catch (_) {
      box.innerHTML = '<p class="az-card-sub">بارگذاری فهرست پرمصرف‌ترین کاربران ممکن نشد.</p>';
    }
  }

  /* ---------- User Detail Side Sheet ---------- */
  function closeDetailSheet() {
    var s = document.getElementById('azuDetailSheet');
    var bd = document.getElementById('azuDetailBackdrop');
    if (s) s.hidden = true;
    if (bd) bd.hidden = true;
    document.body.classList.remove('az-sheet-open');
  }
  async function openUserDetailByName(name) {
    var s = document.getElementById('azuDetailSheet');
    var bd = document.getElementById('azuDetailBackdrop');
    var body = document.getElementById('azuDetailBody');
    if (!s || !body) return;
    try {
      var d = await reqJson(API_ROOT + '/api/users');
      var u = ((d && d.users) || []).find(function (x) { return x.name === name; });
      if (!u) return;
      document.getElementById('azuDetailTitle').textContent = u.name || 'جزئیات کاربر';
      document.getElementById('azuDetailSub').textContent = u.active ? 'اشتراک فعال است' : (u.expired ? 'منقضی شده' : (u.overQuota ? 'حجم تمام شده' : 'غیرفعال'));
      var qrImg = API_ROOT + '/api/qr?text=' + encodeURIComponent(u.subUrl || '');
      body.innerHTML =
        '<div class="azu-detail-qr">' +
          '<div><img src="' + esc(qrImg) + '" alt="کد QR اشتراک" width="168" height="168"></div>' +
          '<small style="color:var(--muted)">اسکن با Hiddify، v2rayNG یا Streisand</small>' +
        '</div>' +
        '<div class="azu-detail-grid">' +
          '<div class="azu-detail-box"><span>مصرف‌شده</span><b dir="ltr">' + fmtB(u.usedBytes || 0) + '</b></div>' +
          '<div class="azu-detail-box"><span>باقی‌مانده</span><b' + (u.quotaBytes > 0 ? ' dir="ltr">' + fmtB(u.remainingBytes || 0) : '>' + 'نامحدود') + '</b></div>' +
          '<div class="azu-detail-box"><span>تاریخ انقضا</span><b>' + esc(u.expiresAtJalali || 'نامحدود') + '</b></div>' +
          '<div class="azu-detail-box"><span>اتصال زنده</span><b>' + faNum(u.live || 0) + '</b></div>' +
        '</div>' +
        '<button type="button" class="az-btn az-btn--primary" data-det-copy="' + esc(u.subUrl || '') + '">کپی لینک اشتراک</button>' +
        '<div class="azu-detail-acts">' +
          '<a class="az-btn az-btn--soft az-btn--sm" style="justify-content:center;text-decoration:none" href="' + esc(u.pageUrl || '#') + '" target="_blank" rel="noopener">باز کردن صفحه کاربر</a>' +
          '<button type="button" class="az-btn az-btn--ghost az-btn--sm" data-det-copy="' + esc(u.pageUrl || '') + '">کپی لینک صفحه</button>' +
          '<button type="button" class="az-btn az-btn--ghost az-btn--sm" data-det-act="addd" data-id="' + esc(u.id) + '">تمدید ۳۰ روز</button>' +
          '<button type="button" class="az-btn az-btn--ghost az-btn--sm" data-det-act="addq" data-id="' + esc(u.id) + '">افزودن ۱۰ گیگ</button>' +
        '</div>';
      s.hidden = false; if (bd) bd.hidden = false;
      document.body.classList.add('az-sheet-open');
    } catch (_) {}
  }
  document.getElementById('azuDetailCloseBtn')?.addEventListener('click', closeDetailSheet);
  document.getElementById('azuDetailBackdrop')?.addEventListener('click', closeDetailSheet);
  document.getElementById('azuDetailBody')?.addEventListener('click', async function (e) {
    var cp = e.target.closest('button[data-det-copy]');
    if (cp) {
      try { await navigator.clipboard.writeText(cp.getAttribute('data-det-copy') || ''); notify('لینک کپی شد. حالا برنامه را باز کنید و آن را اضافه کنید.', 'ok'); }
      catch (_) { notify('مشکلی پیش آمد. لینک را دستی کپی کنید.', 'warn'); }
      return;
    }
    var ac = e.target.closest('button[data-det-act]');
    if (ac) {
      var id = ac.getAttribute('data-id'), act = ac.getAttribute('data-det-act');
      ac.disabled = true;
      try {
        await reqJson(API_ROOT + '/api/users/update', { method: 'POST', body: act === 'addd' ? { id: id, extendDays: 30 } : { id: id, addQuotaGb: 10 } });
        notify(act === 'addd' ? 'اشتراک ۳۰ روز تمدید شد.' : '۱۰ گیگابایت اضافه شد.', 'ok');
        closeDetailSheet();
        if (window.__bkReloadUsers) window.__bkReloadUsers();
        else location.reload();
      } catch (err) { notify(err.message || 'خطا', 'bad'); ac.disabled = false; }
    }
  });
  document.getElementById('azuList')?.addEventListener('click', function (e) {
    if (e.target.closest('button, a, input, label, .azu-menu, .azu-menu-wrap')) return;
    var card = e.target.closest('.azu-card');
    if (!card) return;
    var nmEl = card.querySelector('.azu-identity .nm');
    if (!nmEl) return;
    var rawName = (nmEl.childNodes[0] && nmEl.childNodes[0].textContent || nmEl.textContent || '').trim();
    if (rawName) openUserDetailByName(rawName);
  });

  /* ---------- Dashboard chart range switcher (title + meta + value follow selected tab) ---------- */
  function syncHomeChartTitle(range) {
    var titleEl = document.getElementById('homeChartTitle');
    var metaEl = document.getElementById('homeChartMeta');
    var vals = window.__bkHomeUsageTotals || {};
    var val = range === 'month' ? (vals.month || '—') : (range === 'day' ? (vals.day || '—') : (vals.day24 || vals.day || '—'));
    var label = range === 'month' ? 'مصرف این ماه' : (range === 'day' ? 'مصرف امروز' : 'مصرف ۲۴ ساعت گذشته');
    if (titleEl) {
      titleEl.innerHTML = label + ': <bdi id="homeUsedToday" dir="ltr">' + esc(val) + '</bdi>';
    }
    if (metaEl) {
      metaEl.textContent = range === 'month' ? 'نمای روند ثبت‌شده · واحد: B / KB / MB / GB'
        : (range === 'day' ? 'نمای ترافیک امروز · بازه ۵ دقیقه‌ای' : 'بازه ۵ دقیقه‌ای · داده‌های تکمیل‌شده');
    }
  }
  window.__bkSyncHomeChartTitle = syncHomeChartTitle;
  document.getElementById('homeChartRange')?.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-hrange]'); if (!b) return;
    document.querySelectorAll('#homeChartRange button').forEach(function (x) { x.classList.toggle('on', x === b); });
    window.__bkHomeChartRange = b.getAttribute('data-hrange') || '24h';
    syncHomeChartTitle(window.__bkHomeChartRange);
  });

  /* ---------- Boot ---------- */
  function v3Boot() {
    if (/usage|traffic/.test(location.hash)) loadTopConsumers();
    window.addEventListener('hashchange', function () {
      if (/usage|traffic/.test(location.hash)) loadTopConsumers();
    });
    // Single lightweight read of cached update status (no outbound check on page load)
    loadUpdates(true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', v3Boot);
  else v3Boot();
})();
