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

/* ==========================================================================
   AZ PANEL v3 — Core Updates UI, User Detail Sheet, Top Consumers & Alerts
   ========================================================================== */
(function () {
  'use strict';
  var seg = (window.location.pathname || '').split('/').filter(Boolean)[0] || 'az';
  var API_ROOT = '/' + seg;
  var faD = '۰۱۲۳۴۵۶۷۸۹';
  function faNum(x) { return String(x == null ? '' : x).replace(/[0-9]/g, function (d) { return faD[d]; }); }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]); }); }
  function fmtB(bytes) {
    var b = Number(bytes) || 0, u = ['بایت', 'کیلوبایت', 'مگابایت', 'گیگابایت', 'ترابایت'], i = 0;
    while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }
    return faNum(i === 0 ? b.toFixed(0) : b.toFixed(b >= 100 ? 0 : b >= 10 ? 1 : 2)) + ' ' + u[i];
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

  /* ---------- Core Updates (Section 7.1) ---------- */
  var corePoll = null;
  var lastCoreData = null;

  function renderCores(d) {
    lastCoreData = d;
    var grid = document.getElementById('azCoresGrid');
    var meta = document.getElementById('azCoresMeta');
    var prog = document.getElementById('azCoresProgress');
    var hist = document.getElementById('azCoresHistory');
    if (!grid || !d) return;

    if (meta) {
      meta.textContent = d.lastCheckAt
        ? ('آخرین بررسی: ' + new Date(d.lastCheckAt).toLocaleString('fa-IR') + (d.lastCheckError ? ' · خطا در برخی منابع' : ''))
        : 'هنوز بررسی انجام نشده است. روی «بررسی به‌روزرسانی» کلیک کنید.';
    }
    if (prog) {
      var p = d.progress || {};
      if (p.active || p.step === 'failed' || p.step === 'done') {
        prog.hidden = false;
        prog.className = 'azc-prog' + (p.step === 'failed' ? ' is-err' : '');
        prog.textContent = p.message || '';
      } else {
        prog.hidden = true;
      }
    }

    grid.innerHTML = (d.cores || []).map(function (c) {
      var opts = (c.releases || []).map(function (r) {
        var lbl = 'v' + r.version + (r.prerelease ? ' (آزمایشی)' : '') + (r.version === c.installed ? ' — فعلی' : '');
        return '<option value="' + esc(r.version) + '"' + (r.version === c.latestStable ? ' selected' : '') + '>' + esc(lbl) + '</option>';
      }).join('');
      var instTxt = c.installed ? ('v' + c.installed) : 'نامشخص';
      var latTxt = c.latestStable ? ('v' + c.latestStable) : 'نامشخص';
      var badge = c.updateAvailable
        ? '<span class="az-tag az-tag--accent">نسخه جدید</span>'
        : '<span class="az-tag az-tag--muted">به‌روز</span>';
      var au = c.autoUpdate || { enabled: false, windowStart: '03:00', windowEnd: '05:00' };
      return '<article class="azc-card" data-core="' + esc(c.id) + '">' +
        '<div class="azc-head"><div><h4>' + esc(c.label) + '</h4><p>' + esc(c.desc) + '</p></div>' + badge + '</div>' +
        '<div class="azc-vers">' +
          '<div class="azc-ver"><span>نسخه نصب‌شده</span><b dir="ltr">' + esc(instTxt) + '</b></div>' +
          '<div class="azc-ver"><span>آخرین نسخه پایدار</span><b dir="ltr">' + esc(latTxt) + '</b></div>' +
        '</div>' +
        (opts
          ? '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' +
              '<select class="azc-ver-sel" data-core-sel="' + esc(c.id) + '" style="flex:1;height:40px;padding-inline:10px" dir="ltr">' + opts + '</select>' +
              '<button type="button" class="az-btn az-btn--primary az-btn--sm" data-core-install="' + esc(c.id) + '"' + (d.busy ? ' disabled' : '') + '>' + (c.updateAvailable ? ('به‌روزرسانی به v' + esc(c.latestStable)) : 'نصب نسخه') + '</button>' +
            '</div>'
          : '<small style="color:var(--ink-2)">برای مشاهده نسخه‌های رسمی، «بررسی به‌روزرسانی» را بزنید.</small>') +
        '<div style="display:flex;gap:10px;align-items:center;justify-content:space-between;font-size:13px">' +
          '<a href="' + esc(c.latestNotesUrl || '#') + '" target="_blank" rel="noopener" class="az-card-link">یادداشت انتشار ←</a>' +
        '</div>' +
        '<div class="azc-auto">' +
          '<label style="display:flex;align-items:center;gap:8px;cursor:pointer"><input type="checkbox" data-core-auto="' + esc(c.id) + '"' + (au.enabled ? ' checked' : '') + '><span>به‌روزرسانی خودکار (فقط پایدار)</span></label>' +
          '<div style="display:flex;gap:6px;align-items:center" dir="ltr">' +
            '<input type="time" data-core-ws="' + esc(c.id) + '" value="' + esc(au.windowStart || '03:00') + '" style="height:34px;padding-inline:8px">' +
            '<span>–</span>' +
            '<input type="time" data-core-we="' + esc(c.id) + '" value="' + esc(au.windowEnd || '05:00') + '" style="height:34px;padding-inline:8px">' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join('');

    if (hist) {
      var list = d.history || [];
      if (!list.length) {
        hist.innerHTML = '<tr><td colspan="5" style="color:var(--ink-2)">هنوز به‌روزرسانی ثبت نشده است.</td></tr>';
      } else {
        hist.innerHTML = list.map(function (h) {
          var st = h.ok ? 'موفق' : (h.rolledBack ? 'ناموفق · بازگشت خودکار' : 'ناموفق');
          return '<tr><td><b>' + esc(h.core) + '</b></td><td dir="ltr">' + esc((h.fromVersion || '—') + ' → ' + h.toVersion) + '</td><td>' + esc(st) + '</td><td>' + esc(h.message || '') + '</td><td>' + esc(h.at ? new Date(h.at).toLocaleString('fa-IR') : '') + '</td></tr>';
        }).join('');
      }
    }

    var pendingAlerts = (d.cores || []).filter(function (c) { return c.updateAvailable; }).map(function (c) {
      return { id: c.id, name: 'هسته ' + c.label, reason: 'نسخه جدید v' + c.latestStable + ' موجود است', act: 'cores', tone: 'info' };
    });
    window.__bkPendingCoreAlerts = pendingAlerts;
    if (window.__bkShell && typeof window.__bkShell.setAlerts === 'function') {
      window.__bkShell.setAlerts(window.__bkLastBaseAlerts || []);
    }

    if (d.busy && !corePoll) {
      corePoll = setInterval(function () { loadCores(false); }, 2500);
    } else if (!d.busy && corePoll) {
      clearInterval(corePoll); corePoll = null;
    }
  }

  async function loadCores(silent) {
    try {
      var d = await reqJson(API_ROOT + '/api/cores');
      renderCores(d);
    } catch (err) {
      if (!silent) notify(err.message || 'خواندن وضعیت هسته‌ها ناموفق بود.', 'bad');
    }
  }

  document.addEventListener('click', async function (e) {
    var coreTab = e.target.closest('#azbTabs button[data-btab="cores"]');
    if (coreTab) { loadCores(true); return; }

    if (e.target.closest('#azCoresCheckBtn')) {
      var cb = document.getElementById('azCoresCheckBtn');
      cb.disabled = true; cb.textContent = 'در حال بررسی…';
      try {
        var d = await reqJson(API_ROOT + '/api/cores/check', { method: 'POST', body: {} });
        renderCores(d);
        notify(d.pendingCount > 0 ? (faNum(d.pendingCount) + ' به‌روزرسانی جدید پیدا شد.') : 'همه هسته‌ها به‌روز هستند.', 'ok');
      } catch (err) { notify(err.message || 'بررسی ناموفق بود.', 'bad'); }
      cb.disabled = false; cb.textContent = 'بررسی به‌روزرسانی';
      return;
    }

    var inst = e.target.closest('button[data-core-install]');
    if (inst) {
      var cid = inst.getAttribute('data-core-install');
      var sel = document.querySelector('select[data-core-sel="' + cid + '"]');
      var ver = sel ? sel.value : '';
      if (!ver) return;
      if (!window.confirm('آیا هسته ' + cid + ' به نسخه v' + ver + ' تغییر یابد؟\n\nراه‌اندازی مجدد این هسته باعث قطع کوتاه اتصال کاربران می‌شود. پیش از تعویض، SHA-256 و کانفیگ تست می‌شود و در صورت خطا، نسخه قبلی به‌طور خودکار بازمی‌گردد.')) return;
      try {
        var r = await reqJson(API_ROOT + '/api/cores/install', { method: 'POST', body: { core: cid, version: ver } });
        renderCores(r);
        notify('فرآیند نصب شروع شد؛ پیشرفت را اینجا ببینید.', 'info');
        if (!corePoll) corePoll = setInterval(function () { loadCores(true); }, 2000);
      } catch (err) { notify(err.message || 'شروع به‌روزرسانی ناموفق بود.', 'bad'); }
      return;
    }

    var attnCore = e.target.closest('button[data-attn-act="cores"]');
    if (attnCore) {
      window.location.hash = '#/cores';
      return;
    }
  });

  document.addEventListener('change', async function (e) {
    var auto = e.target.closest('[data-core-auto],[data-core-ws],[data-core-we]');
    if (!auto) return;
    var cid = auto.getAttribute('data-core-auto') || auto.getAttribute('data-core-ws') || auto.getAttribute('data-core-we');
    var cb = document.querySelector('[data-core-auto="' + cid + '"]');
    var ws = document.querySelector('[data-core-ws="' + cid + '"]');
    var we = document.querySelector('[data-core-we="' + cid + '"]');
    try {
      await reqJson(API_ROOT + '/api/cores/settings', {
        method: 'POST',
        body: { core: cid, enabled: !!(cb && cb.checked), windowStart: ws ? ws.value : '03:00', windowEnd: we ? we.value : '05:00' }
      });
      notify('تنظیمات به‌روزرسانی خودکار ذخیره شد.', 'ok');
    } catch (err) { notify(err.message || 'ذخیره ناموفق بود.', 'bad'); }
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
          '<b style="min-width:24px;color:var(--ink-2)">' + faNum(i + 1) + '</b>' +
          '<span style="min-width:120px;font-weight:700">' + esc(u.name || '') + '</span>' +
          '<div class="az-top-user-bar"><i style="width:' + pct + '%"></i></div>' +
          '<b style="min-width:86px;text-align:left">' + fmtB(u.usedBytes || 0) + '</b>' +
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
          '<small style="color:var(--ink-2)">اسکن با Hiddify، v2rayNG یا Streisand</small>' +
        '</div>' +
        '<div class="azu-detail-grid">' +
          '<div class="azu-detail-box"><span>مصرف‌شده</span><b>' + fmtB(u.usedBytes || 0) + '</b></div>' +
          '<div class="azu-detail-box"><span>باقی‌مانده</span><b>' + (u.quotaBytes > 0 ? fmtB(u.remainingBytes || 0) : 'نامحدود') + '</b></div>' +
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

  /* ---------- Dashboard range switcher visual hook ---------- */
  document.getElementById('homeChartRange')?.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-hrange]'); if (!b) return;
    document.querySelectorAll('#homeChartRange button').forEach(function (x) { x.classList.toggle('on', x === b); });
    var meta = document.getElementById('homeChartMeta');
    var r = b.getAttribute('data-hrange');
    if (meta) {
      meta.textContent = r === 'month' ? 'نمای ترافیک ماه جاری · واحد: بایت / مگابایت / گیگابایت'
        : (r === 'day' ? 'نمای ترافیک امروز · واحد: بایت / مگابایت / گیگابایت'
        : 'روند ۲۴ ساعت گذشته · واحد: بایت / مگابایت / گیگابایت');
    }
  });

  /* ---------- Boot ---------- */
  function v3Boot() {
    if (/usage|traffic/.test(location.hash)) loadTopConsumers();
    if (/cores/.test(location.hash)) loadCores(true);
    window.addEventListener('hashchange', function () {
      if (/usage|traffic/.test(location.hash)) loadTopConsumers();
      if (/cores/.test(location.hash)) loadCores(true);
    });
    // Pre-fetch core update count silently for Dashboard "نیاز به توجه"
    loadCores(true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', v3Boot);
  else v3Boot();
})();
