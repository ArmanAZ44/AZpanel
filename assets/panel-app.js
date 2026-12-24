// AZ Panel — Client Application (v2 Upgraded)
// Zero external dependencies. Local offline QR, live protocol & branding editors, diagnostics.

(function (root) {
  'use strict';
  // Embedded offline QR Code (Byte mode, EC Level L, Versions 1..40, ISO/IEC 18004)
  var EXP = new Array(512), LOG = new Array(256);
  for (var i = 0, x = 1; i < 255; i++) {
    EXP[i] = x; EXP[i + 255] = x; LOG[x] = i;
    x <<= 1; if (x & 0x100) x ^= 0x11d;
  }
  function gmul(a, b) { return a && b ? EXP[LOG[a] + LOG[b]] : 0; }
  function polyMul(p, q) {
    var out = new Array(p.length + q.length - 1).fill(0);
    for (var i = 0; i < p.length; i++)
      for (var j = 0; j < q.length; j++) out[i + j] ^= gmul(p[i], q[j]);
    return out;
  }
  function rsGenPoly(ecLen) {
    var g = [1];
    for (var i = 0; i < ecLen; i++) g = polyMul(g, [1, EXP[i]]);
    return g;
  }
  function rsEncode(data, ecLen) {
    var gen = rsGenPoly(ecLen), res = new Array(ecLen).fill(0);
    for (var i = 0; i < data.length; i++) {
      var f = data[i] ^ res[0];
      res.shift(); res.push(0);
      if (f) for (var j = 0; j < ecLen; j++) res[j] ^= gmul(gen[j + 1], f);
    }
    return res;
  }
  var RS_L = [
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
  var ALIGN = [
    null, [], [6,18], [6,22], [6,26], [6,30], [6,34],
    [6,22,38], [6,24,42], [6,26,46], [6,28,50], [6,30,54], [6,32,58], [6,34,62],
    [6,26,46,66], [6,26,48,70], [6,26,50,74], [6,30,54,78], [6,30,56,82], [6,30,58,86], [6,34,62,90],
    [6,28,50,72,94], [6,26,50,74,98], [6,30,54,78,102], [6,28,54,80,106], [6,32,58,84,110],
    [6,30,58,86,114], [6,34,62,90,118], [6,26,50,74,98,122], [6,30,54,78,102,126], [6,26,52,78,104,130],
    [6,30,56,82,108,134], [6,34,60,86,112,138], [6,30,58,86,114,142], [6,34,62,90,118,146],
    [6,30,54,78,102,126,150], [6,24,50,76,102,128,154], [6,28,54,80,106,132,158],
    [6,32,58,84,110,136,162], [6,26,54,82,110,138,166], [6,30,58,86,114,142,170]
  ];
  function toUtf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') return Array.from(new TextEncoder().encode(String(str)));
    var s = unescape(encodeURIComponent(String(str))), out = [];
    for (var i = 0; i < s.length; i++) out.push(s.charCodeAt(i));
    return out;
  }
  function bchFormat(ecBits, mask) {
    var d = ((ecBits << 3) | mask) << 10, g = 0x537, r = d;
    for (var i = 14; i >= 10; i--) if ((r >>> i) & 1) r ^= (g << (i - 10));
    return ((d | r) ^ 0x5412) & 0x7fff;
  }
  function bchVersion(ver) {
    var d = ver << 12, g = 0x1f25, r = d;
    for (var i = 17; i >= 12; i--) if ((r >>> i) & 1) r ^= (g << (i - 12));
    return (d | r) & 0x3ffff;
  }
  function makeDataCodewords(bytes, ver) {
    var spec = RS_L[ver], totalData = spec[2] * spec[3] + spec[4] * spec[5];
    var countBits = ver <= 9 ? 8 : 16, bits = [];
    function push(val, len) { for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
    push(4, 4); push(bytes.length, countBits);
    for (var i = 0; i < bytes.length; i++) push(bytes[i], 8);
    var term = Math.min(4, totalData * 8 - bits.length);
    for (var t = 0; t < term; t++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    var cw = [];
    for (var b = 0; b < bits.length; b += 8) {
      var v = 0; for (var k = 0; k < 8; k++) v = (v << 1) | bits[b + k];
      cw.push(v);
    }
    var pads = [0xec, 0x11], pi = 0;
    while (cw.length < totalData) { cw.push(pads[pi & 1]); pi++; }
    var blocks = [], ecs = [], off = 0;
    for (var g1 = 0; g1 < spec[2]; g1++) { var bl = cw.slice(off, off + spec[3]); off += spec[3]; blocks.push(bl); ecs.push(rsEncode(bl, spec[1])); }
    for (var g2 = 0; g2 < spec[4]; g2++) { var bl2 = cw.slice(off, off + spec[5]); off += spec[5]; blocks.push(bl2); ecs.push(rsEncode(bl2, spec[1])); }
    var out = [], maxData = Math.max(spec[3], spec[5]);
    for (var d = 0; d < maxData; d++) for (var j = 0; j < blocks.length; j++) if (d < blocks[j].length) out.push(blocks[j][d]);
    for (var e = 0; e < spec[1]; e++) for (var j2 = 0; j2 < ecs.length; j2++) out.push(ecs[j2][e]);
    return out;
  }
  function makeMatrix(text) {
    var bytes = toUtf8Bytes(text), ver = 0;
    for (var v = 1; v <= 40; v++) {
      var sp = RS_L[v], db = sp[2] * sp[3] + sp[4] * sp[5], hb = v <= 9 ? 2 : 3;
      if (bytes.length + hb <= db) { ver = v; break; }
    }
    if (!ver) return null;
    var n = ver * 4 + 17, mat = new Array(n), res = new Array(n);
    for (var r = 0; r < n; r++) { mat[r] = new Uint8Array(n); res[r] = new Uint8Array(n); }
    function setMod(y, x, val) { mat[y][x] = val ? 1 : 0; res[y][x] = 1; }
    function drawFinder(cy, cx) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var y = cy + dy, x = cx + dx;
        if (y < 0 || x < 0 || y >= n || x >= n) continue;
        var dist = Math.max(Math.abs(dy), Math.abs(dx));
        setMod(y, x, dist !== 2 && dist !== 4);
      }
    }
    drawFinder(3, 3); drawFinder(3, n - 4); drawFinder(n - 4, 3);
    var ap = ALIGN[ver];
    for (var ai = 0; ai < ap.length; ai++) for (var aj = 0; aj < ap.length; aj++) {
      var ay = ap[ai], ax = ap[aj]; if (res[ay][ax]) continue;
      for (var dy2 = -2; dy2 <= 2; dy2++) for (var dx2 = -2; dx2 <= 2; dx2++)
        setMod(ay + dy2, ax + dx2, Math.max(Math.abs(dy2), Math.abs(dx2)) !== 1);
    }
    for (var t = 8; t < n - 8; t++) { if (!res[6][t]) setMod(6, t, t % 2 === 0); if (!res[t][6]) setMod(t, 6, t % 2 === 0); }
    setMod(n - 8, 8, 1);
    for (var f = 0; f < 9; f++) { if (!res[8][f]) res[8][f] = 1; if (!res[f][8]) res[f][8] = 1; }
    for (var f2 = 0; f2 < 8; f2++) { if (!res[8][n - 1 - f2]) res[8][n - 1 - f2] = 1; if (!res[n - 1 - f2][8]) res[n - 1 - f2][8] = 1; }
    if (ver >= 7) {
      var vi = bchVersion(ver);
      for (var k = 0; k < 18; k++) {
        var bit = (vi >>> k) & 1, vr = Math.floor(k / 3), vc = (k % 3) + n - 11;
        setMod(vr, vc, bit); setMod(vc, vr, bit);
      }
    }
    var cw = makeDataCodewords(bytes, ver), bitIdx = 0, up = true;
    for (var col = n - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (var step = 0; step < n; step++) {
        var row = up ? n - 1 - step : step;
        for (var dx3 = 0; dx3 < 2; dx3++) {
          var xx = col - dx3; if (res[row][xx]) continue;
          mat[row][xx] = bitIdx < cw.length * 8 ? (cw[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1 : 0;
          bitIdx++;
        }
      }
      up = !up;
    }
    function applyFormat(m, mask) {
      var fb = bchFormat(1, mask);
      for (var i = 0; i <= 5; i++) m[8][i] = (fb >>> (14 - i)) & 1;
      m[8][7] = (fb >>> 8) & 1; m[8][8] = (fb >>> 7) & 1; m[7][8] = (fb >>> 6) & 1;
      for (var j = 0; j <= 5; j++) m[5 - j][8] = (fb >>> (5 - j)) & 1;
      for (var k = 0; k < 8; k++) m[8][n - 1 - k] = (fb >>> k) & 1;
      for (var k2 = 0; k2 < 7; k2++) m[n - 1 - k2][8] = (fb >>> (14 - k2)) & 1;
    }
    function maskBit(mask, r, c) {
      switch (mask) {
        case 0: return (r + c) % 2 === 0;
        case 1: return r % 2 === 0;
        case 2: return c % 3 === 0;
        case 3: return (r + c) % 3 === 0;
        case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
        case 5: return ((r * c) % 2 + (r * c) % 3) === 0;
        case 6: return (((r * c) % 2 + (r * c) % 3) % 2) === 0;
        default: return (((r + c) % 2 + (r * c) % 3) % 2) === 0;
      }
    }
    function penalty(m) {
      var p = 0, dark = 0;
      for (var r = 0; r < n; r++) {
        var run = 1;
        for (var c = 0; c < n; c++) {
          if (m[r][c]) dark++;
          if (c > 0) { if (m[r][c] === m[r][c - 1]) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; }
          if (r < n - 1 && c < n - 1) {
            var s = m[r][c] + m[r][c + 1] + m[r + 1][c] + m[r + 1][c + 1];
            if (s === 0 || s === 4) p += 3;
          }
        }
      }
      for (var c2 = 0; c2 < n; c2++) {
        var run2 = 1;
        for (var r2 = 1; r2 < n; r2++) {
          if (m[r2][c2] === m[r2 - 1][c2]) { run2++; if (run2 === 5) p += 3; else if (run2 > 5) p++; } else run2 = 1;
        }
      }
      p += Math.floor(Math.abs((dark * 100) / (n * n) - 50) / 5) * 10;
      return p;
    }
    var bestPen = Infinity, bestMat = null;
    for (var mask = 0; mask < 8; mask++) {
      var cand = mat.map(function (row) { return new Uint8Array(row); });
      for (var ry = 0; ry < n; ry++) for (var cx2 = 0; cx2 < n; cx2++)
        if (!res[ry][cx2] && maskBit(mask, ry, cx2)) cand[ry][cx2] ^= 1;
      applyFormat(cand, mask);
      var pen = penalty(cand);
      if (pen < bestPen) { bestPen = pen; bestMat = cand; }
    }
    return { size: n, modules: bestMat, version: ver };
  }
  function toSvg(text, sizePx, fg, bg) {
    var qr = makeMatrix(text);
    if (!qr) return '';
    var n = qr.size, q = 4, total = n + q * 2, px = sizePx || 240, d = '';
    for (var r = 0; r < n; r++) {
      var row = qr.modules[r], c = 0;
      while (c < n) {
        if (!row[c]) { c++; continue; }
        var start = c;
        while (c < n && row[c]) c++;
        d += 'M' + (start + q) + ',' + (r + q) + 'h' + (c - start) + 'v1h-' + (c - start) + 'z';
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + ' ' + total + '" width="' + px + '" height="' + px + '" shape-rendering="crispEdges" role="img" aria-label="QR Code">' +
      '<rect width="100%" height="100%" fill="' + (bg || '#ffffff') + '"/>' +
      '<path d="' + d + '" fill="' + (fg || '#0f172a') + '"/></svg>';
  }
  root.BkQr = { makeMatrix: makeMatrix, toSvg: toSvg };
})(typeof window !== 'undefined' ? window : globalThis);


// --- Globals & Shared Helpers ---
let gateData = null;
let __bkXrayUrl = '';
const PATH_PREFIX = (window.location.pathname.split('/').filter(Boolean)[0]) || 'az';
const API_ROOT = '/' + PATH_PREFIX;

function faNum(x) {
  return String(x == null ? '' : x).replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
}
function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}
function azSetText(id, value) {
  const el = document.getElementById(id);
  if (el && el.textContent !== String(value)) el.textContent = String(value);
}
function azFmtRate(bps) {
  const b = Number(bps) || 0;
  const u = ['B', 'KB', 'MB', 'GB', 'TB'];
  let i = 0, n = b;
  while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
  return (i === 0 ? n.toFixed(0) : n.toFixed(n >= 100 ? 0 : 1)) + ' ' + u[i];
}
function bkFmtBytes(bytes) {
  let b = Number(bytes) || 0;
  const u = ['بایت', 'کیلوبایت', 'مگابایت', 'گیگابایت', 'ترابایت'];
  let i = 0;
  while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }
  const n = i === 0 ? b.toFixed(0) : b.toFixed(b >= 100 ? 0 : b >= 10 ? 1 : 2);
  return faNum(n) + ' ' + u[i];
}
function bkFmtUptime(sec) {
  sec = Math.max(0, Math.floor(Number(sec) || 0));
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (d > 0) return faNum(d) + ' روز' + (h ? ' و ' + faNum(h) + ' س' : '');
  if (h > 0) return faNum(h) + ' ساعت' + (m ? ' و ' + faNum(m) + ' د' : '');
  if (m > 0) return faNum(m) + ' دقیقه';
  return faNum(s) + ' ثانیه';
}
function bkCheck401(res) {
  if (res && res.status === 401) {
    window.location.href = API_ROOT + '/login';
    return true;
  }
  return false;
}
async function bkFetchJson(url, opts) {
  const o = Object.assign({ cache: 'no-store', credentials: 'same-origin' }, opts || {});
  if (o.body && typeof o.body === 'object' && !(o.body instanceof FormData)) {
    o.method = o.method || 'POST';
    o.headers = Object.assign({ 'Content-Type': 'application/json', 'X-BK-Req': '1' }, o.headers || {});
    o.body = JSON.stringify(o.body);
  } else if (o.method === 'POST') {
    o.headers = Object.assign({ 'X-BK-Req': '1' }, o.headers || {});
  }
  const r = await fetch(url, o);
  if (bkCheck401(r)) throw new Error('unauthorized');
  let data = null;
  try { data = await r.json(); } catch (_) {}
  if (!r.ok) {
    const err = new Error((data && data.error) || ('HTTP ' + r.status));
    err.status = r.status;
    err.data = data;
    throw err;
  }
  return data;
}
function bkToYaml(val, indent) {
  const pad = '  '.repeat(indent || 0);
  if (val === null || val === undefined) return 'null';
  if (typeof val === 'boolean' || typeof val === 'number') return String(val);
  if (typeof val === 'string') {
    if (/^[a-zA-Z0-9._:/+-]+$/.test(val) && !/^(true|false|null|yes|no)$/i.test(val)) return val;
    return JSON.stringify(val);
  }
  if (Array.isArray(val)) {
    if (!val.length) return '[]';
    return val.map((item) => {
      if (item && typeof item === 'object') {
        const inner = bkToYaml(item, (indent || 0) + 1).replace(/^\s+/, '');
        return pad + '- ' + inner;
      }
      return pad + '- ' + bkToYaml(item, 0);
    }).join('\n');
  }
  const keys = Object.keys(val).filter((k) => val[k] !== undefined);
  if (!keys.length) return '{}';
  return keys.map((k) => {
    const v = val[k];
    const key = /^[a-zA-Z0-9_-]+$/.test(k) ? k : JSON.stringify(k);
    if (v && typeof v === 'object') {
      if (Array.isArray(v) && !v.length) return pad + key + ': []';
      if (!Array.isArray(v) && !Object.keys(v).length) return pad + key + ': {}';
      return pad + key + ':\n' + bkToYaml(v, (indent || 0) + 1);
    }
    return pad + key + ': ' + bkToYaml(v, 0);
  }).join('\n');
}

// --- Toast Feedback ---
function showToast(text, type, title) {
  const host = document.getElementById('bkToast');
  if (!host) return;
  const kind = type || bkGuessToastType(String(text || ''));
  const ms = kind === 'bad' ? 4200 : 2800;
  const ICONS = {
    ok:   '<path d="m4.5 12.5 5 5 10-11"/>',
    bad:  '<path d="M6 6l12 12M18 6 6 18"/>',
    warn: '<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17.5h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8h.01"/>'
  };
  const el = document.createElement('div');
  el.className = 'az-toast az-toast--' + kind;
  el.setAttribute('role', kind === 'bad' ? 'alert' : 'status');
  el.innerHTML =
    '<span class="az-toast-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[kind] || ICONS.info) + '</svg></span>' +
    '<span class="az-toast-text">' + (title ? '<b>' + escapeHtml(title) + '</b>' : '') + '<small>' + escapeHtml(text == null ? '' : String(text)) + '</small></span>';
  host.insertBefore(el, host.firstChild);
  while (host.children.length > 4) host.removeChild(host.lastChild);
  let done = false;
  const dismiss = () => {
    if (done) return; done = true; clearTimeout(timer);
    el.classList.add('is-out');
    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 200);
  };
  const timer = setTimeout(dismiss, ms);
  el.addEventListener('click', dismiss);
}
function bkGuessToastType(msg) {
  if (/نشد|ناموفق|خطا|اشتباه|مجاز نیست|وجود ندارد|نامعتبر/.test(msg)) return 'bad';
  if (/هشدار|توجه|محدود|منقضی|نزدیک/.test(msg)) return 'warn';
  if (/شد|موفق|کپی|ذخیره|ساخته|فعال|دانلود|ریست|همگام|بازیابی|تغییر/.test(msg)) return 'ok';
  return 'info';
}
window.showToast = showToast;
window.bkToast = showToast;

// --- Focus Trap helper for modals & drawers ---
function azTrapFocus(container, e) {
  if (e.key !== 'Tab' || !container) return;
  const focusable = Array.from(container.querySelectorAll(
    'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )).filter((el) => el.offsetParent !== null);
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (e.shiftKey) {
    if (document.activeElement === first || !container.contains(document.activeElement)) {
      e.preventDefault(); last.focus();
    }
  } else {
    if (document.activeElement === last || !container.contains(document.activeElement)) {
      e.preventDefault(); first.focus();
    }
  }
}

// --- Accessible Confirmation Modal ---
const azConfirm = (function () {
  const modal = document.getElementById('confirmModal');
  const titleEl = document.getElementById('confirmTitle');
  const descEl = document.getElementById('confirmDesc');
  const okBtn = document.getElementById('confirmOkBtn');
  const cancelBtn = document.getElementById('confirmCancelBtn');
  const closeBtn = document.getElementById('confirmCloseBtn');
  let resolver = null;
  let lastFocus = null;

  function finish(val) {
    if (!modal || !resolver) return;
    modal.classList.remove('open');
    const r = resolver; resolver = null;
    if (lastFocus && typeof lastFocus.focus === 'function') { try { lastFocus.focus(); } catch (_) {} }
    r(!!val);
  }
  okBtn?.addEventListener('click', () => finish(true));
  cancelBtn?.addEventListener('click', () => finish(false));
  closeBtn?.addEventListener('click', () => finish(false));
  modal?.addEventListener('click', (e) => { if (e.target === modal) finish(false); });
  document.addEventListener('keydown', (e) => {
    if (!modal || !modal.classList.contains('open')) return;
    if (e.key === 'Escape') { e.preventDefault(); finish(false); return; }
    azTrapFocus(modal, e);
  });

  return function confirm(opts) {
    const o = (typeof opts === 'string') ? { message: opts } : (opts || {});
    if (!modal) return Promise.resolve(true);
    if (resolver) finish(false);
    lastFocus = document.activeElement;
    if (titleEl) titleEl.textContent = o.title || 'تأیید عملیات';
    if (descEl) descEl.textContent = o.message || '';
    if (okBtn) {
      okBtn.textContent = o.okText || 'تأیید';
      okBtn.className = 'az-btn ' + (o.danger === false ? 'az-btn--primary' : 'az-btn--danger');
    }
    if (cancelBtn) cancelBtn.textContent = o.cancelText || 'انصراف';
    modal.classList.add('open');
    setTimeout(() => { (o.danger === false ? okBtn : cancelBtn)?.focus(); }, 20);
    return new Promise((resolve) => { resolver = resolve; });
  };
})();
window.azConfirm = azConfirm;

// --- Close open dropdown menus helper ---
function azCloseAllMenus(except) {
  document.querySelectorAll('.az-menu.open').forEach((m) => {
    if (m === except) return;
    m.classList.remove('open');
    m.style.position = '';
    m.style.top = '';
    m.style.bottom = '';
    m.style.left = '';
    m.style.right = '';
    m.style.maxHeight = '';
    m.style.overflowY = '';
    const btn = document.querySelector('[aria-controls="' + m.id + '"]');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  });
}
document.addEventListener('click', (e) => {
  if (!e.target.closest('.az-menu-wrap')) azCloseAllMenus();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') azCloseAllMenus();
});
window.addEventListener('scroll', () => { if (document.querySelector('.az-menu.open')) azCloseAllMenus(); }, { passive: true });
window.addEventListener('resize', () => { if (document.querySelector('.az-menu.open')) azCloseAllMenus(); });

// --- Clipboard Copy ---
function copyTextToClipboard(text, customMsg) {
  if (!text) return;
  const successMsg = customMsg || 'کپی شد';
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => showToast(successMsg, 'ok')).catch(() => fallbackCopy(text, successMsg));
  } else fallbackCopy(text, successMsg);
}
function fallbackCopy(text, msg) {
  const ta = document.createElement('textarea');
  ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.focus(); ta.select();
  try { document.execCommand('copy'); showToast(msg, 'ok'); } catch (_) { showToast('کپی نشد', 'bad'); }
  document.body.removeChild(ta);
}
function bkFlashCopied(btn) {
  if (!btn || btn.dataset.copying) return;
  btn.dataset.copying = '1';
  btn.classList.add('is-copied');
  const sp = btn.querySelector('span');
  const orig = sp ? sp.textContent : btn.textContent;
  if (sp) sp.textContent = 'کپی شد'; else btn.textContent = 'کپی شد';
  setTimeout(() => {
    btn.classList.remove('is-copied');
    if (sp) sp.textContent = orig; else btn.textContent = orig;
    delete btn.dataset.copying;
  }, 1350);
}

// --- Offline Local QR Code Modal ---
function openQr(text, title) {
  if (!text) return;
  const modal = document.getElementById('qrModal');
  const wrapper = document.getElementById('qrcodeWrapper');
  const titleEl = document.getElementById('qrModalTitle');
  if (!modal || !wrapper) return;
  if (titleEl) titleEl.textContent = title || 'اسکن کد QR';
  const svg = (window.BkQr && typeof window.BkQr.toSvg === 'function')
    ? window.BkQr.toSvg(text, 240, '#08080A', '#FFFFFF') : '';
  if (svg) {
    wrapper.innerHTML = svg;
  } else {
    wrapper.innerHTML = '<div style="padding:16px;font-size:13px;color:var(--danger);text-align:center">متن برای تولید کد QR طولانی است.</div>';
  }
  modal.classList.add('active');
  setTimeout(() => document.getElementById('qrCloseBtn')?.focus(), 20);
}
function closeQr() { document.getElementById('qrModal')?.classList.remove('active'); }
document.getElementById('qrCloseBtn')?.addEventListener('click', closeQr);
document.getElementById('qrModal')?.addEventListener('click', (e) => { if (e.target.id === 'qrModal') closeQr(); });

// --- Node Detail Modal ---
const ndState = { uri: '', singbox: '', clash: '', active: 'uri' };
function renderNodeDetailTab(tab) {
  ndState.active = tab;
  document.querySelectorAll('#ndTabs .az-subtab').forEach((b) => b.classList.toggle('on', b.getAttribute('data-nd') === tab));
  const code = document.getElementById('nodeDetailCode');
  if (code) code.textContent = ndState[tab] || '// اطلاعات این فرمت برای این کانفیگ موجود نیست.';
}
function openNodeDetail(node) {
  const modal = document.getElementById('nodeDetailModal');
  if (!modal || !node) return;
  const title = document.getElementById('nodeDetailTitle');
  if (title) title.textContent = node.label || node.name || 'جزئیات کانفیگ';
  ndState.uri = node.uri || '';
  ndState.singbox = node.singboxJson || (node.custom ? '// کانفیگ دستی' : '');
  ndState.clash = node.clash ? bkToYaml(node.clash, 0) : '// خروجی Clash ندارد.';
  renderNodeDetailTab('uri');
  modal.classList.add('active');
}
function closeNodeDetail() { document.getElementById('nodeDetailModal')?.classList.remove('active'); }
document.getElementById('nodeDetailCloseBtn')?.addEventListener('click', closeNodeDetail);
document.getElementById('nodeDetailModal')?.addEventListener('click', (e) => { if (e.target.id === 'nodeDetailModal') closeNodeDetail(); });
document.getElementById('ndTabs')?.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-nd]');
  if (b) renderNodeDetailTab(b.getAttribute('data-nd'));
});
document.getElementById('nodeDetailCopy')?.addEventListener('click', () => {
  const v = ndState[ndState.active] || '';
  if (v) copyTextToClipboard(v, 'محتوای ' + ndState.active.toUpperCase() + ' کپی شد');
});

// --- Rename Node Modal ---
let rnState = { key: '' };
function openRenameNode(node) {
  const modal = document.getElementById('renameNodeModal');
  if (!modal || !node || !node.nodeKey) return;
  rnState.key = node.nodeKey;
  azSetText('rnNodeKey', node.nodeKey);
  const inp = document.getElementById('rnNameInput');
  if (inp) { inp.value = node.customName || ''; setTimeout(() => inp.focus(), 40); }
  modal.classList.add('active');
}
function closeRenameNode() { document.getElementById('renameNodeModal')?.classList.remove('active'); }
document.getElementById('rnCloseBtn')?.addEventListener('click', closeRenameNode);
document.getElementById('renameNodeModal')?.addEventListener('click', (e) => { if (e.target.id === 'renameNodeModal') closeRenameNode(); });
async function saveRenameNode(nameVal) {
  if (!rnState.key) return;
  try {
    await bkFetchJson(API_ROOT + '/api/nodes/rename', { method: 'POST', body: { key: rnState.key, name: nameVal } });
    closeRenameNode();
    showToast(nameVal ? 'نام کانفیگ ذخیره شد' : 'نام پیش‌فرض بازیابی شد', 'ok');
    loadGateData();
    if (window.__bkReloadBranding) window.__bkReloadBranding();
  } catch (err) { showToast(err.message || 'ذخیره نام ناموفق بود', 'bad'); }
}
document.getElementById('rnSaveBtn')?.addEventListener('click', () => {
  saveRenameNode((document.getElementById('rnNameInput')?.value || '').trim());
});
document.getElementById('rnResetBtn')?.addEventListener('click', () => saveRenameNode(''));
document.getElementById('rnNameInput')?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); saveRenameNode((e.target.value || '').trim()); }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeQr(); closeNodeDetail(); closeRenameNode(); }
});

// --- Density helper (dark-only panel) ---
function bkApplyDensity(d) {
  document.body.classList.toggle('az-compact', d === 'compact');
  try { localStorage.setItem('bk.density', d === 'compact' ? 'compact' : 'comfortable'); } catch (_) {}
}
try { if (localStorage.getItem('bk.density') === 'compact') bkApplyDensity('compact'); } catch (_) {}

// --- Sticky Dirty Save Bar controller ---
window.__bkDirty = (function () {
  const state = { protocols: false, branding: false };
  const bar = document.getElementById('azDirtyBar');
  function activeScope() {
    if (document.getElementById('viewProtocols')?.classList.contains('active')) return 'protocols';
    if (document.getElementById('viewBranding')?.classList.contains('active')) return 'branding';
    return '';
  }
  function isDirty(scope) {
    return scope ? !!state[scope] : !!(state.protocols || state.branding);
  }
  function sync() {
    if (!bar) return;
    const sc = activeScope();
    const open = !!(sc && state[sc]);
    bar.classList.toggle('open', open);
    bar.hidden = !open;
  }
  window.addEventListener('beforeunload', function (e) {
    if (state.protocols || state.branding) { e.preventDefault(); e.returnValue = ''; }
  });
  document.getElementById('azDirtySave')?.addEventListener('click', () => {
    const sc = activeScope();
    if (sc === 'protocols') document.getElementById('azpSaveBtn')?.click();
    else if (sc === 'branding') document.getElementById('azbSaveBtn')?.click();
  });
  document.getElementById('azDirtyDiscard')?.addEventListener('click', () => {
    const sc = activeScope();
    if (sc === 'protocols' && window.__bkReloadProtocols) { window.__bkReloadProtocols(); state.protocols = false; }
    else if (sc === 'branding' && window.__bkReloadBranding) { window.__bkReloadBranding(); state.branding = false; }
    sync();
    showToast('تغییرات ذخیره نشده لغو شد', 'info');
  });
  return {
    set(scope, on) { state[scope] = !!on; sync(); },
    clear(scope) { state[scope] = false; sync(); },
    isDirty,
    activeScope,
    sync
  };
})();

// --- Dynamic Branding Applier (dark-only) ---
window.__bkBrandName = 'AZ';
window.__bkApplyBrand = function (b) {
  if (!b || typeof b !== 'object') return;
  const brand = b.brandName || 'AZ';
  window.__bkBrandName = brand;
  azSetText('azBrandName', brand + (brand.toLowerCase().includes('panel') ? '' : ' Panel'));
  azSetText('homeBrandTitle', brand);
  azSetText('azFootBrand', brand + (brand.toLowerCase().includes('panel') ? '' : ' Panel'));
  if (b.panelTagline !== undefined) {
    azSetText('azBrandTagline', b.panelTagline || 'مدیریت حرفه‌ای و بدون محدودیت');
    azSetText('homeBrandSub', b.panelTagline || 'مدیریت حرفه‌ای و بدون محدودیت');
    azSetText('azFootTagline', b.panelTagline || 'مدیریت حرفه‌ای و بدون محدودیت');
  }
  if (b.panelTitle) document.title = b.panelTitle;
  const mark = document.getElementById('azBrandMark');
  if (mark) {
    if (b.logoUrl) {
      mark.innerHTML = '<img src="' + escapeHtml(b.logoUrl) + '" alt="' + escapeHtml(brand) + '">';
    } else if (b.logoText) {
      mark.textContent = b.logoText;
    } else {
      mark.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5 6.8v6c0 4.3 2.9 7.2 7 8 4.1-.8 7-3.7 7-8v-6L12 3z"/><path d="m9 12 2 2 4-4"/></svg>';
    }
  }
  try {
    if (b.panelDefaultDensity && !localStorage.getItem('bk.density')) bkApplyDensity(b.panelDefaultDensity);
  } catch (_) {}
};

// --- Dynamic Links for Logout & Backup ---
(function wireStaticLinks() {
  const logout = document.getElementById('azLogoutLink');
  if (logout) logout.href = API_ROOT + '/logout';
  const bkBtn = document.getElementById('azsBackupBtn');
  if (bkBtn) bkBtn.href = API_ROOT + '/api/backup';
  const topLive = document.getElementById('azTopLive');
  if (topLive) topLive.addEventListener('click', () => { location.hash = '#/usage'; });
  document.getElementById('homeNewUserBtn')?.addEventListener('click', () => {
    location.hash = '#/users';
    setTimeout(() => document.getElementById('azuNewBtn')?.click(), 90);
  });
})();

// --- Global Copy / QR Delegation ---
document.addEventListener('click', (e) => {
  const btn = e.target.closest('button, a');
  if (!btn) return;
  const action = btn.getAttribute('data-action');
  if (!action) return;
  if (action === 'copy-input') {
    const inp = document.getElementById(btn.getAttribute('data-target'));
    if (inp) { copyTextToClipboard(inp.value, 'کپی شد'); bkFlashCopied(btn); }
  } else if (action === 'qr-input') {
    const inp = document.getElementById(btn.getAttribute('data-target'));
    if (inp) openQr(inp.value, btn.getAttribute('data-title') || 'QR اشتراک');
  } else if (action === 'copy-text') {
    const raw = btn.getAttribute('data-text');
    if (raw) { copyTextToClipboard(decodeURIComponent(raw), 'کپی شد'); bkFlashCopied(btn); }
  } else if (action === 'qr-text') {
    const raw = btn.getAttribute('data-text');
    let title = btn.getAttribute('data-title') || 'اسکن کد QR';
    try { title = decodeURIComponent(title); } catch (_) {}
    if (raw) openQr(decodeURIComponent(raw), title);
  }
});

// --- SPA Hash Router (with dedicated Settings sub-routes + sidebar accordion) ---
const BK_SETTINGS_META = {
  brand:    { title: 'برند و متن',      crumb: 'تنظیمات · هویت برند، لوگو، متن‌ها و اعلان', desc: 'مشخصات برند، متن‌ها، لوگو و اعلان صفحه اشتراک کاربران.' },
  naming:   { title: 'نام‌گذاری',       crumb: 'تنظیمات · قالب عنوان و نام زنده کانفیگ‌ها', desc: 'الگوی نام‌گذاری پروفایل و کانفیگ‌ها در کلاینت‌ها.' },
  layout:   { title: 'چیدمان',          crumb: 'تنظیمات · تراکم پنل و ظاهر کارت‌های ساب', desc: 'تنظیم تراکم پنل، استایل کارت‌ها و رنگ تاکیدی صفحه اشتراک (تم تیره).' },
  sections: { title: 'بخش‌ها',          crumb: 'تنظیمات · نمایش بخش‌ها و اپلیکیشن‌ها', desc: 'انتخاب بخش‌ها و اپلیکیشن‌های قابل نمایش در صفحه اشتراک.' },
  security: { title: 'امنیت و بکاپ',    crumb: 'تنظیمات · رمز عبور، توکن مالک و پشتیبان', desc: 'تغییر رمز پنل، بازتولید توکن مالک و بازیابی تنظیمات.' }
};

const BK_PAGES = {
  home:      { view: 'viewHome',      title: 'خانه',               crumb: 'نمای کلی سرور و وضعیت سرویس' },
  users:     { view: 'viewUsers',     title: 'کاربران',             crumb: 'ساخت، سهمیه، انقضای شمسی و قطع دسترسی' },
  subs:      { view: 'viewSubs',      title: 'لینک‌های اشتراک',     crumb: 'دریافت لینک اشتراک برای کلاینت‌ها' },
  nodes:     { view: 'viewNodes',     title: 'کانفیگ‌ها',           crumb: 'کپی، QR، تست و جزئیات کانفیگ‌های فعال' },
  protocols: { view: 'viewProtocols', title: 'پروتکل‌ها و قدرت',    crumb: 'Reality، Fragment، TLS، DNS و آی‌پی تمیز' },
  usage:     { view: 'viewUsage',     title: 'ترافیک',             crumb: 'آمار مصرف و نمودار ۲۴ ساعت گذشته' },
  health:    { view: 'viewHealth',    title: 'سلامت و لاگ‌ها',       crumb: 'امتیاز کیفیت، منابع سرور و لاگ موتورها' }
};

function bkResolveRoute(rawHash) {
  const clean = String(rawHash || '#/home').replace(/^#\/?/, '').split('?')[0].toLowerCase();
  if (clean.startsWith('settings/')) {
    const sub = clean.split('/')[1];
    if (BK_SETTINGS_META[sub]) return { page: 'settings', sub };
    return { page: 'settings', sub: 'brand' };
  }
  if (['branding', 'brand', 'settings', 'theme', 'appearance'].includes(clean)) {
    return { page: 'settings', sub: 'brand' };
  }
  if (clean === 'sub' || clean === 'subs') return { page: 'subs', sub: '' };
  if (clean === 'node' || clean === 'nodes') return { page: 'nodes', sub: '' };
  if (clean === 'traffic' || clean === 'usage') return { page: 'usage', sub: '' };
  if (['protocol', 'protocols', 'config', 'tuning'].includes(clean)) return { page: 'protocols', sub: '' };
  if (clean === 'user' || clean === 'users') return { page: 'users', sub: '' };
  if (['health', 'status', 'quality', 'test', 'logs'].includes(clean)) return { page: 'health', sub: '' };
  return { page: 'home', sub: '' };
}

const BK_SETTINGS_OPEN_KEY = 'bk.settings.open';
const azSettingsAcc = document.getElementById('azSettingsAcc');
const azSettingsToggle = document.getElementById('azSettingsToggle');

function setSettingsOpen(open, persist) {
  if (!azSettingsAcc || !azSettingsToggle) return;
  azSettingsAcc.classList.toggle('is-open', !!open);
  azSettingsToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  if (persist) { try { localStorage.setItem(BK_SETTINGS_OPEN_KEY, open ? '1' : '0'); } catch (_) {} }
}

azSettingsToggle?.addEventListener('click', (e) => {
  e.stopPropagation();
  if (document.body.classList.contains('az-folded') && window.innerWidth > 900) {
    const on = azSettingsAcc.classList.toggle('is-flyout');
    azSettingsToggle.setAttribute('aria-expanded', on ? 'true' : 'false');
    return;
  }
  setSettingsOpen(!azSettingsAcc.classList.contains('is-open'), true);
});
document.addEventListener('click', (e) => {
  if (azSettingsAcc && !azSettingsAcc.contains(e.target)) azSettingsAcc.classList.remove('is-flyout');
});

let __azLastHash = window.location.hash || '#/home';
let __azIgnoreHash = false;

function applyRoute() {
  const route = bkResolveRoute(window.location.hash || '#/home');
  document.querySelectorAll('.view-page').forEach((el) => el.classList.remove('active'));
  document.querySelectorAll('[data-page]').forEach((el) => el.classList.remove('active'));
  azSettingsAcc?.classList.remove('has-active');

  if (route.page === 'settings') {
    const v = document.getElementById('viewBranding');
    if (v) v.classList.add('active');
    const sm = BK_SETTINGS_META[route.sub];
    azSetText('azPageTitle', sm.title);
    azSetText('azPageCrumb', sm.crumb);
    azSetText('azSettingsHeading', sm.title);
    azSetText('azSettingsDesc', sm.desc);
    document.querySelectorAll('#viewBranding .azb-pane').forEach((p) => {
      p.classList.toggle('on', p.getAttribute('data-bpane') === route.sub);
    });
    document.querySelectorAll('[data-page="settings-' + route.sub + '"]').forEach((el) => el.classList.add('active'));
    azSettingsAcc?.classList.add('has-active');
    setSettingsOpen(true, true);
    const showFormBtns = route.sub !== 'security';
    const saveB = document.getElementById('azbSaveBtn');
    const resetB = document.getElementById('azbResetBtn');
    if (saveB) saveB.hidden = !showFormBtns;
    if (resetB) resetB.hidden = !showFormBtns;
  } else {
    const meta = BK_PAGES[route.page];
    const v = document.getElementById(meta.view);
    if (v) v.classList.add('active');
    azSetText('azPageTitle', meta.title);
    azSetText('azPageCrumb', meta.crumb);
    document.querySelectorAll('[data-page="' + route.page + '"]').forEach((el) => el.classList.add('active'));
    try {
      if (localStorage.getItem(BK_SETTINGS_OPEN_KEY) === '1') setSettingsOpen(true, false);
    } catch (_) {}
  }

  __azLastHash = window.location.hash || '#/home';
  if (window.__bkDirty) window.__bkDirty.sync();
  azSettingsAcc?.classList.remove('is-flyout');
  closeDrawer();
  window.scrollTo({ top: 0, behavior: 'auto' });
}

window.addEventListener('hashchange', async () => {
  if (__azIgnoreHash) { __azIgnoreHash = false; return; }
  const prevRoute = bkResolveRoute(__azLastHash);
  const nextRoute = bkResolveRoute(window.location.hash);
  // Allow moving between settings sub-routes without losing unsaved edits!
  const stayingInSettings = prevRoute.page === 'settings' && nextRoute.page === 'settings';
  if (!stayingInSettings && window.__bkDirty) {
    const leavingDirtyProtocols = prevRoute.page === 'protocols' && window.__bkDirty.isDirty('protocols');
    const leavingDirtyBranding = prevRoute.page === 'settings' && window.__bkDirty.isDirty('branding');
    if (leavingDirtyProtocols || leavingDirtyBranding) {
      const targetHash = window.location.hash;
      const ok = await azConfirm({
        title: 'تغییرات ذخیره نشده',
        message: 'تغییراتی در این بخش دارید که هنوز ذخیره نشده‌اند. خارج می‌شوید؟',
        okText: 'خروج بدون ذخیره',
        cancelText: 'ماندن',
        danger: true
      });
      if (!ok) {
        __azIgnoreHash = true;
        window.location.hash = __azLastHash;
        return;
      }
      if (leavingDirtyProtocols) window.__bkDirty.clear('protocols');
      if (leavingDirtyBranding) window.__bkDirty.clear('branding');
      if (window.location.hash !== targetHash) { __azIgnoreHash = true; window.location.hash = targetHash; }
    }
  }
  applyRoute();
});

// --- Drawer & Rail Folding ---
const azBurgerBtn = document.getElementById('azBurgerBtn');
const azSideScrim = document.getElementById('azSideScrim');
const azFoldBtn = document.getElementById('azFoldBtn');

function openDrawer() {
  document.body.classList.add('az-drawer-open');
  azBurgerBtn?.setAttribute('aria-expanded', 'true');
  if (azSideScrim) azSideScrim.hidden = false;
}
function closeDrawer() {
  if (!document.body.classList.contains('az-drawer-open')) return;
  document.body.classList.remove('az-drawer-open');
  azBurgerBtn?.setAttribute('aria-expanded', 'false');
  if (azSideScrim) azSideScrim.hidden = true;
}
azBurgerBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  document.body.classList.contains('az-drawer-open') ? closeDrawer() : openDrawer();
});
azSideScrim?.addEventListener('click', closeDrawer);
document.querySelectorAll('.az-side [data-page]').forEach((el) => el.addEventListener('click', closeDrawer));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });

const BK_FOLD_KEY = 'bk.side.folded';
function applyFold(folded) {
  document.body.classList.toggle('az-folded', !!folded);
  azFoldBtn?.setAttribute('aria-expanded', folded ? 'false' : 'true');
  azFoldBtn?.setAttribute('aria-label', folded ? 'باز کردن منو' : 'جمع کردن منو');
  azFoldBtn?.setAttribute('title', folded ? 'باز کردن منو' : 'جمع کردن منو');
}
try { if (localStorage.getItem(BK_FOLD_KEY) === '1') applyFold(true); } catch (_) {}
azFoldBtn?.addEventListener('click', () => {
  const folded = !document.body.classList.contains('az-folded');
  applyFold(folded);
  try { localStorage.setItem(BK_FOLD_KEY, folded ? '1' : '0'); } catch (_) {}
});

document.addEventListener('keydown', (e) => {
  if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = (document.activeElement?.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
  e.preventDefault();
  if (document.getElementById('viewUsers')?.classList.contains('active')) document.getElementById('azuSearch')?.focus();
  else if (document.getElementById('viewNodes')?.classList.contains('active')) document.getElementById('azNodeSearch')?.focus();
});

// --- Shell Bridge ---
window.__bkShell = {
  setHealth(ok, text) {
    const box = document.getElementById('azSideHealth');
    if (!box) return;
    box.classList.toggle('is-bad', !ok);
    const dot = box.querySelector('.az-dot');
    if (dot) { dot.classList.toggle('ok', ok); dot.classList.toggle('bad', !ok); }
    const t = box.querySelector('.az-side-healthtext');
    if (t) t.textContent = text;
  },
  setNodes(n) { azSetText('azNavNodes', faNum(n)); azSetText('homeNodeCount', faNum(n)); },
  setUsers(info) { azSetText('azNavUsers', faNum(info.total || 0)); azSetText('homeActiveUsers', faNum(info.active || 0)); },
  setLive(up, down) {
    const on = (Number(up) || 0) + (Number(down) || 0) > 0;
    const pill = document.getElementById('azTopLive');
    if (pill) {
      const d = pill.querySelector('.az-dot');
      if (d) { d.classList.toggle('ok', on); d.classList.toggle('idle', !on); }
    }
    azSetText('azTopUp', azFmtRate(up));
    azSetText('azTopDown', azFmtRate(down));
  },
  setToday(bytes) { azSetText('homeUsedToday', bkFmtBytes(bytes)); },
  setAlerts(items) {
    azSetText('homeAlerts', faNum(items ? items.length : 0));
  },
  renderHomeAttention(users) {
    const box = document.getElementById('homeAttnList');
    if (!box) return;
    const list = (Array.isArray(users) ? users : []).filter((u) => {
      if (!u.enabled || u.expired || u.overQuota) return true;
      if (typeof u.daysLeft === 'number' && u.daysLeft <= 7) return true;
      if (u.quotaBytes > 0 && (u.percent || 0) >= 80) return true;
      return false;
    }).slice(0, 6);
    if (!list.length) {
      box.innerHTML = '<div class="az-empty" style="padding:20px">همه اشتراک‌ها در وضعیت عادی هستند.</div>';
      return;
    }
    box.innerHTML = list.map((u) => {
      let cls = 'warn', lbl = 'نیاز به بررسی', reason = '';
      if (!u.enabled) { cls = 'off'; lbl = 'مسدود'; reason = 'دسترسی غیرفعال شده است'; }
      else if (u.expired) { cls = 'bad'; lbl = 'منقضی'; reason = 'مهلت اشتراک به پایان رسیده'; }
      else if (u.overQuota) { cls = 'bad'; lbl = 'اتمام حجم'; reason = 'سقف ترافیک پر شده است'; }
      else if (u.quotaBytes > 0 && u.percent >= 80 && typeof u.daysLeft === 'number' && u.daysLeft <= 7) {
        cls = 'warn'; lbl = 'هشدار'; reason = faNum(Math.round(u.percent)) + '٪ مصرف · ' + faNum(u.daysLeft) + ' روز مانده';
      } else if (u.quotaBytes > 0 && u.percent >= 80) {
        cls = 'warn'; lbl = 'بالای ۸۰٪'; reason = faNum(Math.round(u.percent)) + '٪ حجم مصرف شده';
      } else {
        cls = 'warn'; lbl = 'نزدیک انقضا'; reason = faNum(u.daysLeft) + ' روز باقی مانده';
      }
      return '<div class="az-attn-row">' +
        '<div class="az-attn-main">' +
          '<span class="az-badge ' + cls + '"><span class="az-dot ' + (cls === 'bad' ? 'bad' : (cls === 'off' ? 'idle' : 'warn')) + '"></span>' + lbl + '</span>' +
          '<div><div class="az-attn-name">' + escapeHtml(u.name) + '</div><div class="az-attn-meta">' + escapeHtml(reason) + '</div></div>' +
        '</div>' +
        '<div class="az-head-btns">' +
          '<button type="button" class="az-btn az-btn--secondary az-btn--xs" data-home-renew="' + escapeHtml(u.id) + '"><bdi dir="ltr">+۳۰</bdi> روز</button>' +
          '<a href="#/users" class="az-btn az-btn--ghost az-btn--xs" data-page="users">مشاهده</a>' +
        '</div>' +
      '</div>';
    }).join('');
  }
};

document.getElementById('homeAttnList')?.addEventListener('click', async (e) => {
  const b = e.target.closest('button[data-home-renew]');
  if (!b) return;
  b.disabled = true;
  try {
    await bkFetchJson(API_ROOT + '/api/users/update', { method: 'POST', body: { id: b.getAttribute('data-home-renew'), extendDays: 30 } });
    showToast('اشتراک ۳۰ روز تمدید شد', 'ok');
    if (window.__bkReloadUsers) window.__bkReloadUsers();
  } catch (err) {
    showToast(err.message || 'تمدید ناموفق بود', 'bad');
  }
  b.disabled = false;
});

// --- Node List Renderer ---
window.__bkNodesRaw = [];
function renderNodes(nodes, locationStr) {
  const container = document.getElementById('nodesContainer');
  if (!container) return;
  const decodeName = (s) => {
    const v = String(s == null ? '' : s);
    if (!/%[0-9A-Fa-f]{2}/.test(v)) return v;
    try { return decodeURIComponent(v); } catch (_) { return v; }
  };
  const activeNodes = (nodes || []).filter((n) => {
    if (!n || !n.uri) return false;
    const t = String(n.type || '').toLowerCase();
    return n.custom || (!t.includes('hy2') && !t.includes('hysteria'));
  });
  window.__bkNodesRaw = activeNodes;
  const bkTok = (gateData && gateData.subToken) ? '?token=' + encodeURIComponent(gateData.subToken) : '';

  if (activeNodes.length === 0) {
    container.innerHTML = '<div class="no-nodes-msg"><p>کانفیگ فعالی پیدا نشد.</p></div>';
    azSetText('nodesCount', '۰');
    return;
  }

  let html = '';
  activeNodes.forEach((node, idx) => {
    const rawUri = node.uri;
    const name = decodeName(node.name) || (window.__bkBrandName + ' - ' + (idx + 1));
    const lt = String(node.type || '').toLowerCase();

    let protoLabel = 'VLESS', protoClass = 'badge-proto-vless';
    const tags = [];
    if (lt.includes('vmess')) { protoLabel = 'VMess'; protoClass = 'badge-proto-vmess'; tags.push('VMESS'); }
    else if (lt.includes('trojan')) { protoLabel = 'Trojan'; protoClass = 'badge-proto-trojan'; tags.push('TROJAN'); }
    else if (lt.includes('shadowsocks') || /^ss(-|$)/.test(lt)) { protoLabel = 'SS'; tags.push('SS'); }
    else if (lt.includes('wireguard') || /^wg/.test(lt)) { protoLabel = 'WireGuard'; tags.push('WG'); }
    else if (lt.includes('tuic')) { protoLabel = 'TUIC'; tags.push('TUIC'); }
    else tags.push('VLESS');

    let transportBadge = '';
    if (lt.includes('ws')) { transportBadge = '<span class="node-badge-tag">WS</span>'; tags.push('WS'); }
    else if (lt.includes('grpc')) { transportBadge = '<span class="node-badge-tag">gRPC</span>'; tags.push('GRPC'); }
    else if (lt.includes('xhttp')) { transportBadge = '<span class="node-badge-tag">XHTTP</span>'; tags.push('XHTTP'); }

    let secBadge = '';
    if (lt.includes('reality')) { secBadge = '<span class="node-badge-tag badge-reality">Reality</span>'; tags.push('REALITY'); }
    else if (lt.includes('tls') || lt.includes('shadowtls')) { secBadge = '<span class="node-badge-tag">TLS</span>'; tags.push('TLS'); }

    if (node.custom) { secBadge += '<span class="node-badge-tag">دستی</span>'; tags.push('CUSTOM'); }
    if (node.cleanHost) secBadge += '<span class="node-badge-tag">CDN</span>';

    let latHtml = '<span class="az-node-lat" id="azNodeLat-' + idx + '" hidden></span>';
    if (node.probe) {
      if (node.probe.ok) {
        const tone = node.probe.ms < 400 ? 'ok' : (node.probe.ms < 900 ? 'warn' : 'bad');
        latHtml = '<span class="az-node-lat ' + tone + '" id="azNodeLat-' + idx + '" dir="ltr">' + faNum(node.probe.ms) + ' ms</span>';
      } else {
        latHtml = '<span class="az-node-lat bad" id="azNodeLat-' + idx + '" title="' + escapeHtml(node.probe.error || '') + '">خطا</span>';
      }
    }

    const encodedUri = encodeURIComponent(rawUri);
    const encodedTitle = encodeURIComponent(name);

    html +=
      '<div class="node-item-card" data-idx="' + idx + '" data-proto="' + tags.join(' ') + '">' +
        '<div class="node-card-header">' +
          '<div class="node-card-title-group">' +
            '<span class="proto-badge ' + (node.custom ? 'badge-proto-custom' : protoClass) + '">' + escapeHtml(protoLabel) + '</span>' +
            '<h4 class="node-remark-title" title="' + escapeHtml(name) + '"><bdi dir="auto">' + escapeHtml(name) + '</bdi></h4>' +
          '</div>' +
          '<div class="node-badges-group">' + latHtml + transportBadge + secBadge + '</div>' +
        '</div>' +
        '<div class="node-location-tag">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="loc-icon" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>' +
          '<span>' + escapeHtml(locationStr || 'سرور جهانی') + '</span>' +
        '</div>' +
        (node.note ? '<div class="node-location-tag">' + escapeHtml(node.note) + '</div>' : '') +
        '<input type="text" class="node-uri-input" readonly value="' + escapeHtml(rawUri) + '" onclick="this.select();" aria-label="لینک کانفیگ">' +
        '<div class="node-actions-row">' +
          '<button type="button" class="btn-node-copy" data-action="copy-text" data-text="' + encodedUri + '"><span>کپی</span></button>' +
          '<button type="button" class="btn-node-qr" data-action="qr-text" data-text="' + encodedUri + '" data-title="' + encodedTitle + '"><span>QR</span></button>' +
          '<button type="button" class="btn-node-qr" data-node-act="test" data-idx="' + idx + '"><span>تست</span></button>' +
          (node.custom ? '' : '<button type="button" class="btn-node-qr" data-node-act="rename" data-idx="' + idx + '"><span>نام</span></button>') +
          '<button type="button" class="btn-node-qr" data-node-act="detail" data-idx="' + idx + '"><span>جزئیات</span></button>' +
          (node.wgConf ? '<a href="' + API_ROOT + '/wg.conf' + bkTok + '" download="wg0.conf" class="btn-node-dl"><span>.conf</span></a>' : '') +
        '</div>' +
      '</div>';
  });

  container.innerHTML = html;
  window.__bkNodes = activeNodes.map((n) => ({ uri: n.uri, name: decodeName(n.name) }));
  azSetText('nodesCount', faNum(activeNodes.length));

  if (!container.dataset.ndWired) {
    container.dataset.ndWired = '1';
    container.addEventListener('click', async (e) => {
      const b = e.target.closest('button[data-node-act]');
      if (!b) return;
      const idx = parseInt(b.getAttribute('data-idx'), 10);
      const node = window.__bkNodesRaw[idx];
      if (!node) return;
      const act = b.getAttribute('data-node-act');
      if (act === 'detail') { openNodeDetail(node); return; }
      if (act === 'rename') { openRenameNode(node); return; }
      if (act === 'test') {
        const latEl = document.getElementById('azNodeLat-' + idx);
        b.disabled = true;
        if (latEl) { latEl.hidden = false; latEl.className = 'az-node-lat'; latEl.textContent = '…'; }
        try {
          const d = await bkFetchJson(API_ROOT + '/api/nodes/test-one', { body: { name: node.name, origName: node.origName || '', key: node.nodeKey || '' } });
          const r = d && d.result;
          if (r && r.skipped) {
            if (latEl) { latEl.textContent = 'رد شده'; latEl.className = 'az-node-lat'; }
            showToast(r.error || 'این کانفیگ تست‌پذیر نیست', 'info');
          } else if (r && r.ok) {
            const tone = r.ms < 400 ? 'ok' : (r.ms < 900 ? 'warn' : 'bad');
            if (latEl) { latEl.textContent = faNum(r.ms) + ' ms'; latEl.className = 'az-node-lat ' + tone; }
            showToast('متصل شد (' + faNum(r.ms) + ' ms)', 'ok');
          } else {
            if (latEl) { latEl.textContent = 'خطا'; latEl.className = 'az-node-lat bad'; }
            showToast((r && r.error) || 'اتصال ناموفق بود', 'bad');
          }
        } catch (err) {
          if (latEl) { latEl.textContent = 'خطا'; latEl.className = 'az-node-lat bad'; }
          showToast(err.message || 'تست ناموفق بود', 'bad');
        }
        b.disabled = false;
      }
    });
  }

  const copyBtn = document.getElementById('btnCopyAllNodes');
  if (copyBtn && !copyBtn.dataset.wired) {
    copyBtn.dataset.wired = '1';
    copyBtn.addEventListener('click', () => {
      const all = (window.__bkNodes || []).map((n) => n.uri).join('\n');
      if (!all) { showToast('کانفیگی برای کپی وجود ندارد', 'warn'); return; }
      copyTextToClipboard(all, 'همه ' + faNum(window.__bkNodes.length) + ' کانفیگ کپی شد');
    });
  }
  const expBtn = document.getElementById('btnExportNodes');
  if (expBtn && !expBtn.dataset.wired) {
    expBtn.dataset.wired = '1';
    expBtn.addEventListener('click', () => {
      const list = window.__bkNodes || [];
      if (!list.length) { showToast('کانفیگی برای خروجی وجود ندارد', 'warn'); return; }
      const body = ['# ' + window.__bkBrandName + ' Panel — ' + list.length + ' configs', ''].concat(list.map((n) => n.uri)).join('\n');
      const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'az-configs-' + new Date().toISOString().slice(0, 10) + '.txt';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      showToast('فایل خروجی دانلود شد', 'ok');
    });
  }
}

// --- Load Gate Data from /health ---
async function loadGateData() {
  try {
    const res = await fetch('/health', { cache: 'no-store', credentials: 'same-origin' });
    if (bkCheck401(res)) return;
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    gateData = data;
    if (data.branding) window.__bkApplyBrand(data.branding);

    const pubPort = data.linkPort || data.publicPort || window.location.port || '443';
    const serverHost = data.domain || data.host || window.location.hostname;
    const locationStr = data.location || 'سرور جهانی';
    const uptimeStr = bkFmtUptime(data.uptime);

    azSetText('homeLocation', locationStr);
    azSetText('homePort', pubPort);
    azSetText('homeUptime', uptimeStr);
    azSetText('statLocation', locationStr);
    azSetText('statPort', pubPort);
    azSetText('statHost', serverHost);
    azSetText('statUptime', uptimeStr);
    azSetText('nodesLocation', locationStr);

    if (data.system && data.system.mem) {
      const pct = Math.min(100, Math.max(0, Number(data.system.mem.pct) || 0));
      azSetText('homeRam', faNum(pct) + '٪');
      azSetText('azSideRamPct', faNum(pct) + '٪');
      const sBar = document.getElementById('azSideRamBar');
      if (sBar) {
        sBar.className = 'az-mini-bar' + (pct >= 85 ? ' bad' : (pct >= 70 ? ' warn' : ''));
        const fill = sBar.querySelector('i');
        if (fill) fill.style.width = pct + '%';
      }
    }

    const engines = [];
    if (data.engines?.singbox) engines.push('sing-box');
    if (data.engines?.xray) engines.push('xray');
    if (data.engines?.argo) engines.push('argo');
    const engText = engines.length ? engines.join(' + ') : 'در حال راه‌اندازی';
    azSetText('statEngines', engText);
    azSetText('homeEngines', engText);
    azSetText('nodesEngines', engText);
    azSetText('homeStatusText', (engines.length ? 'سرویس آنلاین است' : 'در حال بررسی موتورها'));
    if (window.__bkShell) window.__bkShell.setHealth(engines.length > 0, (engines.length ? 'آنلاین · ' + faNum(engines.length) + ' موتور' : 'بدون موتور'));

    let activeProto = (data.forceHttps || data.isEdgeHost || window.location.protocol === 'https:') ? 'https:' : 'http:';
    const updateSubscriptionUrls = (proto) => {
      let origin;
      if (data.publicBaseUrl && typeof data.publicBaseUrl === 'string' && data.publicBaseUrl.trim()) {
        origin = data.publicBaseUrl.trim().replace(/\/+$/, '');
      } else if (data.subBase && typeof data.subBase === 'string' && data.subBase.trim()) {
        origin = data.subBase.trim().replace(/\/+$/, '');
      } else {
        const isDefaultPort = !window.location.port || window.location.port === '80' || window.location.port === '443';
        const hostPort = (data.isEdgeHost || isDefaultPort) ? window.location.hostname : (window.location.hostname + ':' + window.location.port);
        if (proto === 'https:') {
          if (data.domain && data.isEdgeHost) origin = data.domain.startsWith('http') ? data.domain : ('https://' + data.domain);
          else if (window.location.protocol === 'https:') origin = window.location.origin;
          else origin = 'https://' + hostPort;
        } else {
          origin = 'http://' + hostPort;
        }
      }
      const bkTok = (data && data.subToken) ? encodeURIComponent(data.subToken) : '';
      const bkQ = (u, extra) => {
        const parts = [];
        if (extra) parts.push(extra);
        if (bkTok) parts.push('token=' + bkTok);
        return parts.length ? u + (u.indexOf('?') >= 0 ? '&' : '?') + parts.join('&') : u;
      };
      const compatSubUrl = bkQ(origin + API_ROOT + '/base64');
      const fullSubUrl   = bkQ(origin + API_ROOT + '/base64', 'compat=full');
      const xrayUrl      = bkQ(origin + API_ROOT + '/xray');
      const clashUrl     = bkQ(origin + API_ROOT + '/clash');
      const sbUrl        = bkQ(origin + API_ROOT + '/sb/raw');
      const wgConfUrl    = bkQ(origin + API_ROOT + '/wg.conf');
      __bkXrayUrl = xrayUrl;

      const setV = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
      const setH = (id, h) => { const el = document.getElementById(id); if (el) el.href = h; };
      setV('urlSubCompat', compatSubUrl);
      setV('urlXray', xrayUrl);
      setV('urlClash', clashUrl);
      setV('urlSb', sbUrl);
      setV('urlSubFull', fullSubUrl);
      setV('urlWgConf', wgConfUrl);

      setH('dlSubCompat', bkQ(origin + API_ROOT + '/base64', 'download=1'));
      setH('dlXray', bkQ(origin + API_ROOT + '/xray', 'download=1'));
      setH('dlClash', bkQ(origin + API_ROOT + '/clash', 'download=1'));
      setH('dlSb', bkQ(origin + API_ROOT + '/sb/raw', 'download=1'));
      setH('btnDownloadWg', wgConfUrl);

      const ownerBtn = document.getElementById('btnOpenOwnerPage');
      if (ownerBtn) {
        if (data.ownerToken) { ownerBtn.href = origin + '/u/' + encodeURIComponent(data.ownerToken); ownerBtn.hidden = false; }
        else ownerBtn.hidden = true;
      }

      const wgRow = document.getElementById('subRowWg');
      if (wgRow) wgRow.hidden = !(data.nodes || []).some((n) => n && n.wgConf);

      const compatBadge = document.getElementById('compatBadge');
      if (compatBadge) compatBadge.textContent = (proto === 'https:') ? 'HTTPS' : 'HTTP';
    };

    updateSubscriptionUrls(activeProto);
    const btnProtoHttp = document.getElementById('btnProtoHttp');
    const btnProtoHttps = document.getElementById('btnProtoHttps');
    if (btnProtoHttp && btnProtoHttps) {
      btnProtoHttp.classList.toggle('active', activeProto === 'http:');
      btnProtoHttps.classList.toggle('active', activeProto === 'https:');
      btnProtoHttp.onclick = () => {
        activeProto = 'http:'; btnProtoHttp.classList.add('active'); btnProtoHttps.classList.remove('active');
        updateSubscriptionUrls('http:'); showToast('حالت HTTP فعال شد', 'info');
      };
      btnProtoHttps.onclick = () => {
        activeProto = 'https:'; btnProtoHttps.classList.add('active'); btnProtoHttp.classList.remove('active');
        updateSubscriptionUrls('https:'); showToast('حالت HTTPS فعال شد', 'info');
      };
    }

    renderNodes(data.nodes, locationStr);
    if (window.__bkShell) window.__bkShell.setNodes((data.nodes || []).filter((n) => n && n.uri).length);
  } catch (err) {
    console.error('Failed to load gate status:', err);
    if (window.__bkShell) window.__bkShell.setHealth(false, 'اتصال قطع');
    const c = document.getElementById('nodesContainer');
    if (c && !c.querySelector('.node-item-card')) {
      c.innerHTML = '<div class="az-error-state"><p>اتصال به سرور برقرار نشد.</p></div>';
    }
  }
}
window.__bkReloadGate = loadGateData;

document.addEventListener('DOMContentLoaded', () => {
  applyRoute();
  loadGateData();
  setInterval(() => { if (document.visibilityState === 'visible') loadGateData(); }, 30000);
});

// --- Traffic Usage View (mint download + violet upload) ---
(function () {
  const $ = (id) => document.getElementById(id);
  if (!$('viewUsage')) return;
  const API = API_ROOT + '/api/traffic';
  const NAMES = {
    'REALITY': 'VLESS Reality',
    'ShadowTLS-VLESS': 'ShadowTLS VLESS',
    'VLESS-WS': 'VLESS WS', 'VMess-WS': 'VMess WS', 'Trojan-WS': 'Trojan WS',
    'VLESS-XHTTP': 'VLESS XHTTP',
    'VLESS-gRPC': 'VLESS gRPC', 'Shadowsocks-WS': 'Shadowsocks WS', 'Other': 'سایر'
  };
  const fmt = (b) => {
    b = Number(b) || 0; const neg = b < 0; b = Math.abs(b);
    const u = ['بایت', 'کیلوبایت', 'مگابایت', 'گیگابایت', 'ترابایت']; let i = 0;
    while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }
    return faNum((neg ? '-' : '') + (i === 0 ? b.toFixed(0) : b.toFixed(b >= 100 ? 0 : b >= 10 ? 1 : 2))) + ' ' + u[i];
  };
  const set = (id, v) => { const el = $(id); if (el && el.textContent !== v) el.textContent = v; };
  const tot = (e) => e ? (e.up || 0) + (e.down || 0) : 0;
  let timer = null;

  function navDots(level) {
    document.querySelectorAll('[data-page="usage"]').forEach((a) => {
      let d = a.querySelector('.bku-nav-dot');
      if (level === 'warn' || level === 'over') {
        if (!d) { d = document.createElement('span'); d.className = 'bku-nav-dot'; (a.querySelector('span') || a).appendChild(d); }
        d.classList.toggle('over', level === 'over');
      } else if (d) d.remove();
    });
  }
  function render(d) {
    if (!d || !d.ok) return;
    try { if (window.__bkChart) window.__bkChart(d.series); } catch (_) {}
    set('bkuLiveUp', azFmtRate(d.live.upBps) + '/s'); set('bkuLiveDown', azFmtRate(d.live.downBps) + '/s');
    if (window.__bkShell) { window.__bkShell.setLive(d.live.upBps, d.live.downBps); window.__bkShell.setToday(d.day.total); }
    set('bkuDayTotal', fmt(d.day.total)); set('bkuDayUp', fmt(d.day.up)); set('bkuDayDown', fmt(d.day.down));
    set('bkuMonthTotal', fmt(d.month.used)); set('bkuMonthUp', fmt(d.month.up)); set('bkuMonthDown', fmt(d.month.down));
    set('bkuMonthKey', '(' + faNum(d.month.key) + ')');
    set('bkuAllTotal', fmt(d.allTime.total)); set('bkuAllUp', fmt(d.allTime.up)); set('bkuAllDown', fmt(d.allTime.down));
    const coreKeys = ['REALITY', 'VLESS-WS', 'VMess-WS', 'Trojan-WS', 'VLESS-XHTTP'];
    const rows = (d.keys || []).filter((k) => coreKeys.indexOf(k) >= 0 || tot(d.allTime.per[k]) > 0 || (d.active[k] || 0) > 0);
    let html = '';
    const monthSum = Math.max(1, Number(d.month.total) || 1);
    rows.forEach((k, idx) => {
      const m = d.month.per[k] || {}; const a = d.active[k] || 0;
      const pct = Math.min(100, Math.round((tot(m) / monthSum) * 100));
      const dotCls = idx % 2 === 0 ? 'bku-dot is-dl' : 'bku-dot';
      const barCol = idx % 2 === 0 ? 'var(--accent)' : 'var(--accent-2)';
      html += '<tr><td><span class="' + dotCls + '"></span><bdi dir="ltr">' + escapeHtml(NAMES[k] || k) + '</bdi><span class="bku-share"><i style="width:' + pct + '%;background:' + barCol + '"></i></span></td>' +
        '<td><span class="bku-pill' + (a ? ' on' : '') + '">' + faNum(a) + '</span></td>' +
        '<td>' + fmt(tot(d.day.per[k])) + '</td><td>' + fmt(m.up) + '</td><td>' + fmt(m.down) + '</td><td>' + fmt(tot(m)) + '</td><td>' + fmt(tot(d.allTime.per[k])) + '</td></tr>';
    });
    const rb = $('bkuRows'); if (rb && rb.innerHTML !== html) rb.innerHTML = html;
    let foot = '<tr><td>جمع</td><td></td><td>' + fmt(d.day.total) + '</td><td>' + fmt(d.month.up) + '</td><td>' + fmt(d.month.down) + '</td><td>' + fmt(d.month.total) + '</td><td>' + fmt(d.allTime.total) + '</td></tr>';
    if (d.month.baseBytes) foot += '<tr><td colspan="5">اصلاح همگام‌سازی‌شده با میزبان</td><td>' + fmt(d.month.baseBytes) + '</td><td></td></tr>';
    const fb = $('bkuFoot'); if (fb && fb.innerHTML !== foot) fb.innerHTML = foot;

    const box = $('bkuLimit');
    if (d.limit) {
      box.hidden = false;
      const pct = Math.max(0, d.limit.pct);
      box.classList.toggle('is-warn', d.limit.level === 'warn');
      box.classList.toggle('is-over', d.limit.level === 'over');
      set('bkuLimitText', fmt(d.limit.used) + ' از ' + fmt(d.limit.bytes) + ' این ماه');
      set('bkuLimitPct', faNum(pct.toFixed(1)) + '٪');
      $('bkuBar').style.width = Math.min(100, pct).toFixed(2) + '%';
      set('bkuLimitMsg', d.limit.level === 'over' ? 'به سقف تخمینی رسیده‌اید.' : d.limit.level === 'warn' ? 'بیش از ۸۰٪ مصرف شده — ' + fmt(d.limit.remaining) + ' مانده.' : fmt(d.limit.remaining) + ' باقی مانده.');
      navDots(d.limit.level);
    } else { box.hidden = true; navDots('ok'); }
    const resets = new Date(d.month.resetsAt);
    set('bkuMeta', 'شمارش از ' + new Date(d.since).toLocaleString('fa-IR') + ' · ریست ماه: ' + resets.toUTCString().replace(' GMT', ' UTC'));
  }
  async function load() {
    try { render(await bkFetchJson(API)); } catch (_) {}
  }
  async function post(path, body) {
    render(await bkFetchJson(API + path, { method: 'POST', body: body || {} }));
  }
  const isActive = () => $('viewUsage').classList.contains('active') && document.visibilityState === 'visible';
  function schedule() { clearTimeout(timer); timer = setTimeout(async () => { await load(); schedule(); }, isActive() ? 3000 : 30000); }
  window.addEventListener('hashchange', () => { if (/usage|traffic/.test(window.location.hash)) load(); schedule(); });
  document.addEventListener('visibilitychange', () => { if (isActive()) load(); schedule(); });

  $('bkuResetBtn')?.addEventListener('click', async () => {
    const ok = await azConfirm({ title: 'ریست شمارنده ترافیک', message: 'همه شمارنده‌های ترافیک (امروز، این ماه و کل) صفر شوند؟', okText: 'ریست شمارنده', danger: true });
    if (!ok) return;
    $('bkuResetBtn').disabled = true;
    try { await post('/reset'); showToast('شمارنده ترافیک ریست شد', 'ok'); } catch (_) { showToast('ریست نشد', 'bad'); }
    $('bkuResetBtn').disabled = false;
  });
  $('bkuSyncBtn')?.addEventListener('click', async () => {
    const v = parseFloat($('bkuSyncGb').value);
    if (!isFinite(v) || v < 0) { showToast('عدد معتبر وارد کنید', 'warn'); return; }
    try { await post('/baseline', { gb: v }); $('bkuSyncGb').value = ''; showToast('مصرف ماه همگام‌سازی شد', 'ok'); } catch (_) { showToast('همگام‌سازی نشد', 'bad'); }
  });
  load(); schedule();
})();

// --- Jalali Calendar & Date Picker ---
window.BkCal = (function () {
  var div = function (a, b) { return ~~(a / b); };
  var mod = function (a, b) { return a - ~~(a / b) * b; };
  var BREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
  var MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
  function jalCal(jy) {
    var bl = BREAKS.length, gy = jy + 621, leapJ = -14, jp = BREAKS[0], jm, jump = 0, leap, n;
    if (jy < jp || jy >= BREAKS[bl - 1]) return { leap: 0, gy: gy, march: 20 };
    for (var i = 1; i < bl; i += 1) {
      jm = BREAKS[i]; jump = jm - jp; if (jy < jm) break;
      leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4); jp = jm;
    }
    n = jy - jp; leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
    if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
    var leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
    var march = 20 + leapJ - leapG;
    if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
    leap = mod(mod(n + 1, 33) - 1, 4); if (leap === -1) leap = 4;
    return { leap: leap, gy: gy, march: march };
  }
  function g2d(gy, gm, gd) {
    var d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4) + div(153 * mod(gm + 9, 12) + 2, 5) + gd - 34840408;
    return d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
  }
  function d2g(jdn) {
    var j = 4 * jdn + 139361631;
    j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
    var i = div(mod(j, 1461), 4) * 5 + 308;
    var gd = div(mod(i, 153), 5) + 1, gm = mod(div(i, 153), 12) + 1;
    return { gy: div(j, 1461) - 100100 + div(8 - gm, 6), gm: gm, gd: gd };
  }
  function j2d(jy, jm, jd) { var r = jalCal(jy); return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1; }
  function d2j(jdn) {
    var gy = d2g(jdn).gy, jy = gy - 621, r = jalCal(jy), k = jdn - g2d(gy, 3, r.march), jm, jd;
    if (k >= 0) { if (k <= 185) { return { jy: jy, jm: 1 + div(k, 31), jd: mod(k, 31) + 1 }; } k -= 186; }
    else { jy -= 1; k += 179; if (r.leap === 1) k += 1; }
    jm = 7 + div(k, 30); jd = mod(k, 30) + 1;
    return { jy: jy, jm: jm, jd: jd };
  }
  function toJalali(v) { var d = (v instanceof Date) ? v : new Date(Number(v)); if (isNaN(d.getTime())) return null; return d2j(g2d(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate())); }
  function toGregorian(jy, jm, jd) { var g = d2g(j2d(jy, jm, jd)); return new Date(Date.UTC(g.gy, g.gm - 1, g.gd)); }
  function monthLength(jy, jm) { if (jm <= 6) return 31; if (jm <= 11) return 30; return jalCal(jy).leap === 0 ? 30 : 29; }
  var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
  function iso(v) { var j = toJalali(v); return j ? j.jy + '/' + p2(j.jm) + '/' + p2(j.jd) : ''; }
  function longFa(v) { var j = toJalali(v); return j ? faNum(j.jd) + ' ' + MONTHS[j.jm - 1] + ' ' + faNum(j.jy) : ''; }
  function parseIso(s) {
    if (!s) return null;
    s = String(s).replace(/[۰-۹]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); }).trim();
    var m = /^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})$/.exec(s);
    return m ? toGregorian(+m[1], +m[2], +m[3]) : null;
  }
  return { MONTHS: MONTHS, toJalali: toJalali, toGregorian: toGregorian, monthLength: monthLength, iso: iso, longFa: longFa, parseIso: parseIso, faNum: faNum, now: function () { return toJalali(new Date()); } };
})();

window.BkJalaliPicker = function (opts) {
  var yearEl = document.getElementById(opts.year), monthEl = document.getElementById(opts.month), dayEl = document.getElementById(opts.day);
  var clearEl = opts.clear ? document.getElementById(opts.clear) : null;
  var previewEl = opts.preview ? document.getElementById(opts.preview) : null;
  if (!yearEl || !monthEl || !dayEl) return null;
  var value = '';
  function onChangeCb() { if (typeof opts.onChange === 'function') opts.onChange(value); }
  function fillYears() {
    var now = BkCal.now(); yearEl.innerHTML = '';
    for (var y = now.jy - 1; y <= now.jy + 8; y++) { var o = document.createElement('option'); o.value = y; o.textContent = faNum(y); yearEl.appendChild(o); }
  }
  function fillMonths() {
    monthEl.innerHTML = '';
    BkCal.MONTHS.forEach(function (name, i) { var o = document.createElement('option'); o.value = i + 1; o.textContent = name; monthEl.appendChild(o); });
  }
  function fillDays() {
    var len = BkCal.monthLength(+yearEl.value, +monthEl.value), keep = +dayEl.value || 1;
    dayEl.innerHTML = '';
    for (var d = 1; d <= len; d++) { var o = document.createElement('option'); o.value = d; o.textContent = faNum(d); dayEl.appendChild(o); }
    dayEl.value = Math.min(keep, len);
  }
  function sync(emit) {
    var y = +yearEl.value, m = +monthEl.value, d = +dayEl.value;
    value = y + '/' + (m < 10 ? '0' : '') + m + '/' + (d < 10 ? '0' : '') + d;
    if (previewEl) {
      var dt = BkCal.parseIso(value);
      previewEl.textContent = dt ? ('انقضا: ' + BkCal.longFa(dt) + ' — ' + faNum(Math.max(0, Math.ceil((dt.getTime() - Date.now()) / 86400000))) + ' روز مانده') : '';
    }
    if (emit) onChangeCb();
  }
  fillYears(); fillMonths(); fillDays();
  function setValue(v) {
    if (!v) { value = ''; if (previewEl) previewEl.textContent = 'بدون تاریخ انقضا'; return; }
    var j = BkCal.toJalali(BkCal.parseIso(v) || new Date()); if (!j) return;
    if (!yearEl.querySelector('option[value="' + j.jy + '"]')) { var o = document.createElement('option'); o.value = j.jy; o.textContent = faNum(j.jy); yearEl.appendChild(o); }
    yearEl.value = j.jy; monthEl.value = j.jm; fillDays(); dayEl.value = j.jd; sync(false);
  }
  function setFromDays(n) {
    var j = BkCal.toJalali(new Date(Date.now() + n * 86400000));
    yearEl.value = j.jy; monthEl.value = j.jm; fillDays(); dayEl.value = j.jd; sync(true);
  }
  [yearEl, monthEl].forEach(function (el) { el.addEventListener('change', function () { fillDays(); sync(true); }); });
  dayEl.addEventListener('change', function () { sync(true); });
  if (clearEl) clearEl.addEventListener('click', function () { value = ''; if (previewEl) previewEl.textContent = 'بدون تاریخ انقضا'; onChangeCb(); });
  document.querySelectorAll('.azj-quick button[data-addays]').forEach(function (b) {
    b.addEventListener('click', function () { setFromDays(+b.getAttribute('data-addays')); });
  });
  if (previewEl) previewEl.textContent = 'بدون تاریخ انقضا';
  return { get: function () { return value; }, set: setValue, setFromDays: setFromDays, clear: function () { value = ''; if (previewEl) previewEl.textContent = 'بدون تاریخ انقضا'; } };
};

// --- Users Manager View (full-width 72px rows, modal, drawer, bulk, confirm dialogs) ---
(function () {
  var $ = function (id) { return document.getElementById(id); };
  if (!$('viewUsers')) return;
  var API = API_ROOT + '/api/users';
  var users = [], editingId = '', picker = null, selected = new Set();
  var modalDirty = false, modalSnapshot = '', drawerUserId = '', modalLastFocus = null, drawerLastFocus = null;
  var fmt = function (b) { return bkFmtBytes(b); };
  var esc = escapeHtml;

  async function api(path, body) {
    return bkFetchJson(API + path, body ? { method: 'POST', body: body } : undefined);
  }

  function statusBadge(u) {
    if (!u.enabled) return '<span class="az-badge off"><span class="az-dot idle"></span>مسدود</span>';
    if (u.expired) return '<span class="az-badge bad"><span class="az-dot bad"></span>منقضی</span>';
    if (u.overQuota) return '<span class="az-badge bad"><span class="az-dot bad"></span>اتمام حجم</span>';
    if (typeof u.daysLeft === 'number' && u.daysLeft <= 3) return '<span class="az-badge warn"><span class="az-dot warn"></span>نزدیک انقضا</span>';
    if (u.quotaBytes > 0 && u.percent >= 80) return '<span class="az-badge warn"><span class="az-dot warn"></span>نزدیک سقف</span>';
    return '<span class="az-badge ok"><span class="az-dot ok"></span>فعال</span>';
  }

  function renderStats(t) {
    var el = $('azuStats'); if (!el || !t) return;
    var online = users.reduce(function (acc, u) { return acc + (u.live > 0 ? 1 : 0); }, 0);
    el.innerHTML =
      '<div class="azu-stat"><span class="k">کل کاربران</span><b class="v">' + faNum(t.users) + '</b></div>' +
      '<div class="azu-stat"><span class="k">فعال / آنلاین</span><b class="v">' + faNum(t.active) + ' / ' + faNum(online) + '</b></div>' +
      '<div class="azu-stat"><span class="k">مصرف کل</span><b class="v">' + fmt(t.used) + '</b></div>' +
      '<div class="azu-stat"><span class="k">مجموع حجم</span><b class="v">' + (t.quota > 0 ? fmt(t.quota) : '<span class="inf-sym">∞</span> نامحدود') + '</b></div>';
    if (window.__bkShell) {
      window.__bkShell.setUsers({ total: t.users || 0, active: t.active || 0 });
      var alerts = users.filter(function (u) {
        return !u.enabled || u.expired || u.overQuota || (typeof u.daysLeft === 'number' && u.daysLeft <= 7) || (u.quotaBytes > 0 && u.percent >= 80);
      });
      window.__bkShell.setAlerts(alerts);
      window.__bkShell.renderHomeAttention(users);
    }
  }

  function syncBulkBar() {
    var bar = $('azuBulk'), count = $('azuSelectedCount'), selectAll = $('azuSelectAll');
    selected.forEach(function (id) { if (!users.some(function (u) { return u.id === id && !u.isOwner; })) selected.delete(id); });
    if (count) count.textContent = faNum(selected.size);
    if (bar) bar.hidden = selected.size === 0;
    if (selectAll) {
      var selectable = visible().filter(function (u) { return !u.isOwner; });
      selectAll.checked = selectable.length > 0 && selectable.every(function (u) { return selected.has(u.id); });
      selectAll.indeterminate = selected.size > 0 && !selectAll.checked;
    }
  }

  function isSoon(u) {
    return u.enabled && !u.expired && !u.overQuota && ((typeof u.daysLeft === 'number' && u.daysLeft <= 7) || (u.quotaBytes > 0 && u.percent >= 80));
  }

  function visible() {
    var q = ($('azuSearch') ? $('azuSearch').value : '').trim().toLowerCase();
    var f = $('azuFilter') ? $('azuFilter').value : 'all';
    var s = $('azuSort') ? $('azuSort').value : 'created';
    var list = users.filter(function (u) {
      if (q && (String(u.name) + ' ' + String(u.note) + ' ' + String(u.subName || '') + ' ' + String(u.nodePrefix || '')).toLowerCase().indexOf(q) < 0) return false;
      if (f === 'active' && !u.active) return false;
      if (f === 'inactive' && u.enabled) return false;
      if (f === 'expired' && !u.expired) return false;
      if (f === 'over' && !u.overQuota) return false;
      if (f === 'soon' && !isSoon(u)) return false;
      return true;
    });
    list.sort(function (a, b) {
      if (s === 'name') return String(a.name).localeCompare(String(b.name), 'fa');
      if (s === 'usage') return b.usedBytes - a.usedBytes;
      if (s === 'expiry') return (a.expiresAt || 9e15) - (b.expiresAt || 9e15);
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
    return list;
  }

  function syncSortHeaders() {
    var cur = $('azuSort') ? $('azuSort').value : 'created';
    document.querySelectorAll('.azu-sort-btn[data-sort]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-sort') === cur);
    });
  }

  function render() {
    var listEl = $('azuList'), wrap = $('azuTableWrap'), empty = $('azuEmpty'), emptyMsg = $('azuEmptyMsg'), emptyAct = $('azuEmptyAction');
    if (!listEl) return;
    syncSortHeaders();
    var list = visible();
    if (!list.length) {
      listEl.innerHTML = '';
      if (wrap) wrap.hidden = true;
      if (empty) empty.hidden = false;
      if (emptyMsg) emptyMsg.textContent = users.length ? 'کاربری با این جستجو یا فیلتر پیدا نشد.' : 'هنوز کاربری ساخته نشده است.';
      if (emptyAct) emptyAct.hidden = !users.length;
      syncBulkBar();
      return;
    }
    if (wrap) wrap.hidden = false;
    if (empty) empty.hidden = true;

    listEl.innerHTML = list.map(function (u) {
      var unlim = !(u.quotaBytes > 0);
      var pct = unlim ? 0 : Math.min(100, Math.max(0, Number(u.percent) || 0));
      var barClass = pct >= 100 ? 'over' : (pct >= 80 ? 'warn' : '');
      var usageHtml;
      if (unlim) {
        usageHtml =
          '<div class="azu-usage-wrap">' +
            '<div class="azu-usage-top"><span>' + fmt(u.usedBytes) + '</span><span class="azu-unlim-pill"><span class="inf-sym" aria-hidden="true">∞</span> نامحدود</span></div>' +
            '<div class="azu-usage-sub"><span>↑ ' + fmt(u.usedUp) + '</span><span>↓ ' + fmt(u.usedDown) + '</span></div>' +
          '</div>';
      } else {
        usageHtml =
          '<div class="azu-usage-wrap">' +
            '<div class="azu-usage-top"><span>' + fmt(u.usedBytes) + ' از ' + fmt(u.quotaBytes) + '</span><span>' + faNum(Math.round(pct)) + '٪</span></div>' +
            '<div class="az-progress ' + barClass + '"><i style="width:' + pct.toFixed(1) + '%"></i></div>' +
            '<div class="azu-usage-sub"><span>↑ ' + fmt(u.usedUp) + '</span><span>↓ ' + fmt(u.usedDown) + '</span></div>' +
          '</div>';
      }
      var remHtml = unlim
        ? '<span class="azu-unlim-pill"><span class="inf-sym" aria-hidden="true">∞</span> نامحدود</span>'
        : fmt(u.remainingBytes);
      var expMain = u.expiresAt ? esc(u.expiresAtJalali) : '<span class="azu-unlim-pill"><span class="inf-sym" aria-hidden="true">∞</span> بدون انقضا</span>';
      var expSub = u.expiresAt ? (u.expired ? 'منقضی شده' : (faNum(u.daysLeft) + ' روز مانده')) : '';
      var last = u.lastOnline ? esc(BkCal.longFa(u.lastOnline)) : '—';
      var menuId = 'uMenu-' + esc(u.id);
      var rowCls = 'azu-row' + (selected.has(u.id) ? ' is-selected' : '') + (u.active ? '' : ' is-blocked');

      return '<tr class="' + rowCls + '" data-uid="' + esc(u.id) + '">' +
        '<td class="azu-cell-check">' +
          '<label class="azu-select" aria-label="انتخاب ' + esc(u.name) + '">' +
            '<input type="checkbox" data-user-select data-id="' + esc(u.id) + '"' + (u.isOwner ? ' disabled title="مالک اصلی قابل انتخاب گروهی نیست"' : '') + (selected.has(u.id) ? ' checked' : '') + '>' +
          '</label>' +
        '</td>' +
        '<td class="azu-cell-id">' +
          '<div class="azu-identity" data-act="drawer" data-id="' + esc(u.id) + '" role="button" tabindex="0">' +
            '<span class="azu-avatar" aria-hidden="true">' + esc((u.name || 'ک').trim().charAt(0)) + '</span>' +
            '<div class="azu-id-body">' +
              '<div class="azu-id-top">' +
                '<span class="azu-name-txt" title="' + esc(u.name) + '">' + esc(u.name) + '</span>' +
                (u.isOwner ? '<span class="azu-owner-lbl">(مالک)</span>' : '') +
                statusBadge(u) +
                (u.live > 0 ? '<span class="az-badge violet">' + faNum(u.live) + ' آنلاین</span>' : '') +
              '</div>' +
              (u.note ? '<span class="azu-note-line" title="' + esc(u.note) + '">' + esc(u.note) + '</span>' : '') +
            '</div>' +
          '</div>' +
        '</td>' +
        '<td class="azu-usage-cell"><span class="azu-mobile-lbl">مصرف</span>' + usageHtml + '</td>' +
        '<td class="azu-cell-rem"><span class="azu-mobile-lbl">باقی‌مانده</span><span>' + remHtml + '</span></td>' +
        '<td class="azu-cell-exp"><span class="azu-mobile-lbl">انقضا</span><div>' + expMain + (expSub ? '<span class="azu-cell-sub">' + esc(expSub) + '</span>' : '') + '</div></td>' +
        '<td class="azu-cell-seen"><span class="azu-mobile-lbl">آخرین اتصال</span><span>' + last + '</span></td>' +
        '<td class="azu-cell-acts">' +
          '<div class="azu-row-acts">' +
            '<button type="button" class="az-btn az-btn--ghost az-btn--icon" data-act="copy" data-v="' + esc(u.subUrl) + '" title="کپی لینک اشتراک" aria-label="کپی لینک اشتراک ' + esc(u.name) + '">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>' +
            '</button>' +
            '<button type="button" class="az-btn az-btn--ghost az-btn--icon" data-act="qr" data-v="' + esc(u.subUrl) + '" data-t="' + esc(u.name) + '" title="کد QR" aria-label="نمایش کد QR برای ' + esc(u.name) + '">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 14v3M14 20h6"/></svg>' +
            '</button>' +
            '<div class="az-menu-wrap">' +
              '<button type="button" class="az-btn az-btn--ghost az-btn--icon" data-act="menu" aria-haspopup="menu" aria-expanded="false" aria-controls="' + menuId + '" title="عملیات بیشتر" aria-label="عملیات بیشتر برای ' + esc(u.name) + '">' +
                '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>' +
              '</button>' +
              '<div class="az-menu" id="' + menuId + '" role="menu">' +
                '<button type="button" class="az-menu-item" role="menuitem" data-act="drawer" data-id="' + esc(u.id) + '">مشاهده جزئیات</button>' +
                '<button type="button" class="az-menu-item" role="menuitem" data-act="edit" data-id="' + esc(u.id) + '">ویرایش</button>' +
                '<a class="az-menu-item" role="menuitem" href="' + esc(u.pageUrl) + '" target="_blank" rel="noopener">باز کردن صفحه ساب</a>' +
                '<div class="az-menu-sep"></div>' +
                '<div class="az-menu-lbl">تمدید سریع</div>' +
                '<button type="button" class="az-menu-item" role="menuitem" data-act="addd" data-id="' + esc(u.id) + '" data-days="30"><bdi dir="ltr">+۳۰</bdi> روز اعتبار</button>' +
                '<button type="button" class="az-menu-item" role="menuitem" data-act="addq" data-id="' + esc(u.id) + '" data-gb="10"><bdi dir="ltr">+۱۰</bdi> گیگابایت حجم</button>' +
                '<button type="button" class="az-menu-item" role="menuitem" data-act="addq" data-id="' + esc(u.id) + '" data-gb="50"><bdi dir="ltr">+۵۰</bdi> گیگابایت حجم</button>' +
                '<div class="az-menu-sep"></div>' +
                '<button type="button" class="az-menu-item" role="menuitem" data-act="kick" data-id="' + esc(u.id) + '">قطع اتصال‌های زنده</button>' +
                '<button type="button" class="az-menu-item" role="menuitem" data-act="reset" data-id="' + esc(u.id) + '" data-nm="' + esc(u.name) + '">ریست مصرف</button>' +
                '<button type="button" class="az-menu-item" role="menuitem" data-act="rotate" data-id="' + esc(u.id) + '" data-nm="' + esc(u.name) + '"' + (u.isOwner ? ' disabled' : '') + '>بازتولید لینک اشتراک</button>' +
                '<button type="button" class="az-menu-item" role="menuitem" data-act="toggle" data-id="' + esc(u.id) + '" data-nm="' + esc(u.name) + '" data-on="' + (u.enabled ? '1' : '0') + '"' + (u.isOwner ? ' disabled' : '') + '>' + (u.enabled ? 'مسدودسازی کاربر' : 'فعال‌سازی کاربر') + '</button>' +
                (u.isOwner ? '' : '<div class="az-menu-sep"></div><button type="button" class="az-menu-item danger" role="menuitem" data-act="del" data-id="' + esc(u.id) + '" data-nm="' + esc(u.name) + '">حذف کاربر</button>') +
              '</div>' +
            '</div>' +
          '</div>' +
        '</td>' +
      '</tr>';
    }).join('');
    syncBulkBar();
  }

  async function load() {
    try {
      var d = await api('');
      if (d && d.ok) {
        users = d.users || [];
        selected.forEach(function (id) {
          var found = users.find(function (u) { return u.id === id; });
          if (!found || found.isOwner) selected.delete(id);
        });
        renderStats(d.totals);
        render();
        if (drawerUserId && $('userDrawer')?.classList.contains('open')) openDrawerById(drawerUserId);
      }
    } catch (_) {
      var listEl = $('azuList');
      if (listEl && !users.length) {
        listEl.innerHTML = '<tr><td colspan="7"><div class="az-error-state">خطا در دریافت لیست کاربران.</div></td></tr>';
      }
    }
  }
  window.__bkReloadUsers = load;

  // --- Create / Edit User Modal ---
  function getFormSnapshot() {
    return JSON.stringify({
      name: $('azuName')?.value || '',
      quota: $('azuQuota')?.value || '',
      expiry: picker ? picker.get() : '',
      note: $('azuNote')?.value || '',
      subName: $('azuSubName')?.value || '',
      prefix: $('azuPrefix')?.value || ''
    });
  }
  function clearFormErrors() {
    ['azuNameErr', 'azuQuotaErr'].forEach(function (id) { var el = $(id); if (el) { el.hidden = true; el.textContent = ''; } });
    ['azuName', 'azuQuota'].forEach(function (id) { var el = $(id); if (el) el.removeAttribute('aria-invalid'); });
  }
  function resetForm() {
    editingId = '';
    $('azuName').value = ''; $('azuQuota').value = ''; $('azuNote').value = '';
    if ($('azuSubName')) $('azuSubName').value = '';
    if ($('azuPrefix')) $('azuPrefix').value = '';
    if (picker) picker.clear();
    clearFormErrors();
    $('userModalTitle').textContent = 'کاربر جدید';
    $('azuCreateBtn').textContent = 'ساخت کاربر';
    modalSnapshot = getFormSnapshot();
    modalDirty = false;
  }
  function openUserModal(user) {
    modalLastFocus = document.activeElement;
    resetForm();
    if (user) {
      editingId = user.id;
      $('azuName').value = user.name || '';
      $('azuQuota').value = user.quotaBytes > 0 ? (user.quotaBytes / 1073741824).toFixed(2).replace(/\.00$/, '') : '';
      $('azuNote').value = user.note || '';
      if ($('azuSubName')) $('azuSubName').value = user.subName || '';
      if ($('azuPrefix')) $('azuPrefix').value = user.nodePrefix || '';
      if (picker) { if (user.expiresAt) picker.set(BkCal.iso(user.expiresAt)); else picker.clear(); }
      $('userModalTitle').textContent = 'ویرایش کاربر';
      $('azuCreateBtn').textContent = 'ذخیره تغییرات';
      modalSnapshot = getFormSnapshot();
      modalDirty = false;
    }
    $('userModal').classList.add('open');
    setTimeout(function () { $('azuName')?.focus(); }, 30);
  }
  async function closeUserModal(force) {
    var modal = $('userModal');
    if (!modal || !modal.classList.contains('open')) return;
    if (!force && modalDirty) {
      var ok = await azConfirm({
        title: 'تغییرات ذخیره نشده',
        message: 'اطلاعات فرم ذخیره نشده است. پنجره بسته شود؟',
        okText: 'بستن بدون ذخیره',
        cancelText: 'ادامه ویرایش',
        danger: true
      });
      if (!ok) return;
    }
    modal.classList.remove('open');
    modalDirty = false;
    if (modalLastFocus && typeof modalLastFocus.focus === 'function') { try { modalLastFocus.focus(); } catch (_) {} }
  }
  function validateForm() {
    clearFormErrors();
    var valid = true;
    var name = $('azuName').value.trim();
    if (!name) {
      $('azuNameErr').textContent = 'وارد کردن نام کاربر الزامی است.';
      $('azuNameErr').hidden = false;
      $('azuName').setAttribute('aria-invalid', 'true');
      valid = false;
    }
    var qRaw = $('azuQuota').value.trim();
    if (qRaw !== '') {
      var qNum = Number(qRaw);
      if (!isFinite(qNum) || qNum < 0) {
        $('azuQuotaErr').textContent = 'مقدار حجم باید صفر یا عدد مثبت باشد.';
        $('azuQuotaErr').hidden = false;
        $('azuQuota').setAttribute('aria-invalid', 'true');
        valid = false;
      }
    }
    return valid;
  }
  async function submitForm() {
    if (!validateForm()) return;
    var payload = {
      name: $('azuName').value.trim(),
      quotaGb: parseFloat($('azuQuota').value) || 0,
      expiry: picker ? picker.get() : '',
      note: $('azuNote').value.trim(),
      subName: $('azuSubName') ? $('azuSubName').value.trim() : '',
      nodePrefix: $('azuPrefix') ? $('azuPrefix').value : ''
    };
    var btn = $('azuCreateBtn'); btn.disabled = true; btn.classList.add('is-loading');
    try {
      if (editingId) await api('/update', Object.assign({ id: editingId }, payload));
      else await api('/create', payload);
      showToast(editingId ? 'اطلاعات کاربر ذخیره شد' : 'کاربر جدید ساخته شد', 'ok');
      closeUserModal(true);
      await load();
    } catch (err) {
      showToast(err.message || 'ذخیره نشد', 'bad');
    }
    btn.disabled = false; btn.classList.remove('is-loading');
  }

  picker = window.BkJalaliPicker({
    year: 'azjYear', month: 'azjMonth', day: 'azjDay', clear: 'azjClear', preview: 'azjPreview',
    onChange: function () { modalDirty = (getFormSnapshot() !== modalSnapshot); }
  });
  $('userModal')?.addEventListener('input', function () { modalDirty = (getFormSnapshot() !== modalSnapshot); });
  $('userModal')?.addEventListener('change', function () { modalDirty = (getFormSnapshot() !== modalSnapshot); });
  $('userModalCloseBtn')?.addEventListener('click', function () { closeUserModal(false); });
  $('azuCancelBtn')?.addEventListener('click', function () { closeUserModal(false); });
  $('userModal')?.addEventListener('click', function (e) { if (e.target.id === 'userModal') closeUserModal(false); });
  document.addEventListener('keydown', function (e) {
    var m = $('userModal');
    if (!m || !m.classList.contains('open')) return;
    if (e.key === 'Escape' && !$('confirmModal')?.classList.contains('open')) { e.preventDefault(); closeUserModal(false); return; }
    azTrapFocus(m, e);
  });
  $('azuNewBtn')?.addEventListener('click', function () { openUserModal(null); });
  $('azuCreateBtn')?.addEventListener('click', submitForm);

  // --- User Details Drawer ---
  function openDrawerById(id) {
    var u = users.find(function (x) { return x.id === id; });
    if (!u) return;
    drawerUserId = id;
    var unlim = !(u.quotaBytes > 0);
    var pct = unlim ? 0 : Math.min(100, Math.max(0, Number(u.percent) || 0));
    var barCls = pct >= 100 ? 'over' : (pct >= 80 ? 'warn' : '');
    $('userDrawerTitle').textContent = u.name;
    $('userDrawerBody').innerHTML =
      '<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">' +
        '<span class="azu-avatar" style="width:48px;height:48px;font-size:18px">' + esc((u.name || 'ک').charAt(0)) + '</span>' +
        '<div style="flex:1;min-width:0"><b style="font-size:16px">' + esc(u.name) + '</b>' + (u.note ? '<div class="az-helper">' + esc(u.note) + '</div>' : '') + '</div>' +
        statusBadge(u) +
      '</div>' +
      '<div class="az-card" style="padding:16px;background:var(--bg)">' +
        '<div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:13px"><span>مصرف حجم</span><b>' + (unlim ? fmt(u.usedBytes) + ' / <span class="inf-sym">∞</span>' : fmt(u.usedBytes) + ' از ' + fmt(u.quotaBytes)) + '</b></div>' +
        (unlim ? '' : '<div class="az-progress ' + barCls + '" style="margin-bottom:8px"><i style="width:' + pct.toFixed(1) + '%"></i></div>') +
        '<div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-muted)"><span>آپلود: ' + fmt(u.usedUp) + '</span><span>دانلود: ' + fmt(u.usedDown) + '</span></div>' +
      '</div>' +
      '<div class="az-kv-grid">' +
        '<div class="az-kv"><span>باقی‌مانده</span><b>' + (unlim ? '<span class="inf-sym">∞</span> نامحدود' : fmt(u.remainingBytes)) + '</b></div>' +
        '<div class="az-kv"><span>اعتبار</span><b>' + (u.expiresAt ? esc(u.expiresAtJalali) + ' (' + faNum(u.daysLeft) + ' روز)' : 'بدون انقضا') + '</b></div>' +
        '<div class="az-kv"><span>آخرین اتصال</span><b>' + (u.lastOnline ? esc(BkCal.longFa(u.lastOnline)) : '—') + '</b></div>' +
        '<div class="az-kv"><span>اتصال زنده</span><b>' + faNum(u.live || 0) + '</b></div>' +
        '<div class="az-kv"><span>UUID</span><bdi dir="ltr"><b style="font-family:var(--font-mono);font-size:12px">' + esc(u.uuid) + '</b></bdi></div>' +
        '<div class="az-kv"><span>شناسه (UID)</span><bdi dir="ltr"><b style="font-family:var(--font-mono);font-size:12px">' + esc(u.uid) + '</b></bdi></div>' +
      '</div>' +
      '<div class="az-field"><label>لینک اشتراک</label><div style="display:flex;gap:8px"><input type="text" class="az-input" readonly dir="ltr" value="' + esc(u.subUrl) + '" onclick="this.select()"><button type="button" class="az-btn az-btn--secondary az-btn--sm" data-drawer-copy="' + esc(u.subUrl) + '">کپی</button></div></div>' +
      '<div class="az-callout"><span>تاریخچه روزانه به‌ازای هر کاربر در ساختار داده فعلی بک‌اند ذخیره نمی‌شود؛ فقط آمار کل آپلود و دانلود در دسترس است.</span></div>';

    $('userDrawerFoot').innerHTML =
      '<button type="button" class="az-btn az-btn--primary az-btn--sm" data-drawer-edit="' + esc(u.id) + '">ویرایش</button>' +
      '<button type="button" class="az-btn az-btn--secondary az-btn--sm" data-drawer-renew="' + esc(u.id) + '"><bdi dir="ltr">+۳۰</bdi> روز</button>' +
      '<a href="' + esc(u.pageUrl) + '" target="_blank" rel="noopener" class="az-btn az-btn--ghost az-btn--sm">صفحه ساب</a>';

    if (!$('userDrawer').classList.contains('open')) {
      drawerLastFocus = document.activeElement;
      $('userDrawer').classList.add('open');
      setTimeout(function () { $('userDrawerCloseBtn')?.focus(); }, 20);
    }
  }
  function closeUserDrawer() {
    var dr = $('userDrawer');
    if (!dr || !dr.classList.contains('open')) return;
    dr.classList.remove('open');
    drawerUserId = '';
    if (drawerLastFocus && typeof drawerLastFocus.focus === 'function') { try { drawerLastFocus.focus(); } catch (_) {} }
  }
  $('userDrawerCloseBtn')?.addEventListener('click', closeUserDrawer);
  $('userDrawer')?.addEventListener('click', function (e) { if (e.target.id === 'userDrawer') closeUserDrawer(); });
  document.addEventListener('keydown', function (e) {
    var dr = $('userDrawer');
    if (!dr || !dr.classList.contains('open')) return;
    if (e.key === 'Escape' && !$('confirmModal')?.classList.contains('open') && !$('userModal')?.classList.contains('open')) { closeUserDrawer(); return; }
    azTrapFocus(dr, e);
  });
  $('userDrawer')?.addEventListener('click', async function (e) {
    var cp = e.target.closest('[data-drawer-copy]');
    if (cp) { copyTextToClipboard(cp.getAttribute('data-drawer-copy'), 'لینک اشتراک کپی شد'); bkFlashCopied(cp); return; }
    var ed = e.target.closest('[data-drawer-edit]');
    if (ed) { var u = users.find(function (x) { return x.id === ed.getAttribute('data-drawer-edit'); }); if (u) { closeUserDrawer(); openUserModal(u); } return; }
    var rn = e.target.closest('[data-drawer-renew]');
    if (rn) {
      rn.disabled = true;
      try { await api('/update', { id: rn.getAttribute('data-drawer-renew'), extendDays: 30 }); showToast('اعتبار کاربر ۳۰ روز تمدید شد', 'ok'); await load(); }
      catch (err) { showToast(err.message || 'تمدید ناموفق بود', 'bad'); }
      rn.disabled = false;
    }
  });

  // --- Toolbar Export Menu ---
  var expBtn = $('azuExportMenuBtn'), expMenu = $('azuExportMenu');
  expBtn?.addEventListener('click', function (e) {
    e.stopPropagation();
    var open = expMenu.classList.toggle('open');
    expBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    azCloseAllMenus(open ? expMenu : null);
  });
  expMenu?.addEventListener('click', function () { azCloseAllMenus(); });
  if ($('azuExportJson')) $('azuExportJson').href = API + '/export?format=json';
  if ($('azuExportCsv')) $('azuExportCsv').href = API + '/export?format=csv';

  // --- Sort headers & Filter reset ---
  document.querySelectorAll('.azu-sort-btn[data-sort]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if ($('azuSort')) $('azuSort').value = btn.getAttribute('data-sort');
      render();
    });
  });
  $('azuEmptyAction')?.addEventListener('click', function () {
    if ($('azuSearch')) $('azuSearch').value = '';
    if ($('azuFilter')) $('azuFilter').value = 'all';
    render();
  });

  // --- Select All & Bulk Actions ---
  $('azuSelectAll')?.addEventListener('change', function (e) {
    var checked = e.target.checked;
    visible().forEach(function (u) {
      if (u.isOwner) return;
      if (checked) selected.add(u.id); else selected.delete(u.id);
    });
    render();
  });
  $('azuBulk')?.addEventListener('click', async function (e) {
    var b = e.target.closest('button[data-bulk]'); if (!b) return;
    var action = b.getAttribute('data-bulk');
    if (action === 'clear') { selected.clear(); render(); return; }
    var ids = Array.from(selected);
    if (!ids.length) return;
    if (action === 'reset') {
      if (!(await azConfirm({ title: 'ریست مصرف گروهی', message: 'مصرف ' + faNum(ids.length) + ' کاربر انتخاب‌شده صفر شود؟', okText: 'ریست مصرف', danger: true }))) return;
    }
    if (action === 'disable') {
      if (!(await azConfirm({ title: 'مسدودسازی گروهی', message: 'دسترسی ' + faNum(ids.length) + ' کاربر انتخاب‌شده مسدود شود؟', okText: 'مسدودسازی', danger: true }))) return;
    }
    b.disabled = true;
    var okCount = 0;
    try {
      for (var i = 0; i < ids.length; i++) {
        if (action === 'enable' || action === 'disable') await api('/update', { id: ids[i], enabled: action === 'enable' });
        else if (action === 'kick') await api('/kick', { id: ids[i] });
        else if (action === 'reset') await api('/reset', { id: ids[i] });
        okCount++;
      }
      selected.clear();
      showToast('عملیات گروهی انجام شد', 'ok');
    } catch (err) {
      showToast((okCount ? faNum(okCount) + ' مورد انجام شد؛ خطا: ' : '') + (err.message || 'ناموفق بود'), 'bad');
    } finally {
      await load();
      b.disabled = false;
    }
  });

  ['azuSearch', 'azuFilter', 'azuSort'].forEach(function (id) {
    if (!$(id)) return;
    $(id).addEventListener('input', render);
    $(id).addEventListener('change', render);
  });

  // --- Row Events ---
  $('azuList')?.addEventListener('click', async function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var act = b.getAttribute('data-act');
    if (act === 'menu') {
      e.stopPropagation();
      var menu = document.getElementById(b.getAttribute('aria-controls'));
      if (!menu) return;
      var wasOpen = menu.classList.contains('open');
      azCloseAllMenus();
      if (wasOpen) return;
      menu.classList.add('open');
      b.setAttribute('aria-expanded', 'true');
      var br = b.getBoundingClientRect();
      menu.style.position = 'fixed';
      menu.style.right = 'auto';
      menu.style.maxHeight = Math.max(160, window.innerHeight - 24) + 'px';
      menu.style.overflowY = 'auto';
      var mr = menu.getBoundingClientRect();
      var mw = mr.width || 210;
      var mh = mr.height || 260;
      var left = Math.max(12, Math.min(br.left, window.innerWidth - mw - 12));
      menu.style.left = Math.round(left) + 'px';
      var spaceBelow = window.innerHeight - br.bottom - 12;
      if (spaceBelow < mh && br.top > spaceBelow) {
        menu.style.top = 'auto';
        menu.style.bottom = Math.round(window.innerHeight - br.top + 6) + 'px';
      } else {
        menu.style.bottom = 'auto';
        menu.style.top = Math.round(Math.min(br.bottom + 6, window.innerHeight - mh - 12)) + 'px';
      }
      return;
    }
    azCloseAllMenus();
    if (act === 'copy') { copyTextToClipboard(b.getAttribute('data-v'), 'لینک اشتراک کپی شد'); bkFlashCopied(b); return; }
    if (act === 'qr') { openQr(b.getAttribute('data-v'), b.getAttribute('data-t') || 'کد QR اشتراک'); return; }
    var id = b.getAttribute('data-id');
    if (act === 'drawer') { openDrawerById(id); return; }
    try {
      if (act === 'edit') {
        var u = users.find(function (x) { return x.id === id; }); if (u) openUserModal(u);
        return;
      }
      if (act === 'toggle') {
        var nextOn = b.getAttribute('data-on') !== '1';
        if (!nextOn && !(await azConfirm({ title: 'مسدودسازی کاربر', message: 'دسترسی «' + b.getAttribute('data-nm') + '» مسدود شود؟', okText: 'مسدودسازی', danger: true }))) return;
        await api('/update', { id: id, enabled: nextOn });
        showToast(nextOn ? 'کاربر فعال شد' : 'کاربر مسدود شد', 'ok');
      } else if (act === 'addq') {
        await api('/update', { id: id, addQuotaGb: parseFloat(b.getAttribute('data-gb')) });
        showToast(faNum(b.getAttribute('data-gb')) + ' گیگابایت حجم اضافه شد', 'ok');
      } else if (act === 'addd') {
        await api('/update', { id: id, extendDays: parseFloat(b.getAttribute('data-days')) });
        showToast(faNum(b.getAttribute('data-days')) + ' روز تمدید شد', 'ok');
      } else if (act === 'kick') {
        await api('/kick', { id: id });
        showToast('اتصال‌های زنده کاربر قطع شد', 'ok');
      } else if (act === 'reset') {
        if (!(await azConfirm({ title: 'ریست مصرف', message: 'مصرف ثبت‌شده برای «' + b.getAttribute('data-nm') + '» صفر شود؟', okText: 'ریست مصرف', danger: true }))) return;
        await api('/reset', { id: id });
        showToast('مصرف کاربر صفر شد', 'ok');
      } else if (act === 'rotate') {
        if (!(await azConfirm({ title: 'بازتولید لینک اشتراک', message: 'لینک و توکن جدید برای «' + b.getAttribute('data-nm') + '» ساخته شود؟ لینک قبلی فوراً از کار می‌افتد.', okText: 'بازتولید لینک', danger: true }))) return;
        await api('/rotate', { id: id });
        showToast('لینک اشتراک جدید ساخته شد', 'ok');
      } else if (act === 'del') {
        if (!(await azConfirm({ title: 'حذف کاربر', message: 'کاربر «' + b.getAttribute('data-nm') + '» به‌طور کامل حذف شود؟ این عمل قابل بازگشت نیست.', okText: 'حذف کاربر', danger: true }))) return;
        await api('/delete', { id: id });
        showToast('کاربر حذف شد', 'ok');
      }
      await load();
    } catch (err) {
      showToast(err.message || 'عملیات ناموفق بود', 'bad');
    }
  });
  $('azuList')?.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.azu-identity[data-act="drawer"]')) {
      e.preventDefault(); openDrawerById(e.target.getAttribute('data-id'));
    }
  });
  $('azuList')?.addEventListener('change', function (e) {
    var input = e.target.closest('input[data-user-select]'); if (!input || input.disabled) return;
    var id = input.getAttribute('data-id');
    if (input.checked) selected.add(id); else selected.delete(id);
    var tr = input.closest('tr'); if (tr) tr.classList.toggle('is-selected', input.checked);
    syncBulkBar();
  });

  window.addEventListener('hashchange', function () { if (/users?|home/.test(window.location.hash)) load(); });
  document.addEventListener('visibilitychange', function () { if ($('viewUsers').classList.contains('active') && document.visibilityState === 'visible') load(); });
  (function schedule() {
    setTimeout(async function () {
      if ($('viewUsers').classList.contains('active') && document.visibilityState === 'visible') await load();
      schedule();
    }, 15000);
  })();
  load();
})();

// --- Protocols & Power Tuning View ---
(function () {
  var $ = function (id) { return document.getElementById(id); };
  if (!$('viewProtocols')) return;

  var PROTO_META = [
    { key: 'reality',          label: 'VLESS Reality Vision',  desc: 'اتصال مستقیم ضد فیلتر (TCP + XTLS-Vision)' },
    { key: 'vlessXhttp',       label: 'VLESS XHTTP TLS',       desc: 'انتقال SplitHTTP با Xray-core' },
    { key: 'vlessWsTls',       label: 'VLESS WS TLS',          desc: 'سازگار با CDN و Cloudflare' },
    { key: 'vlessGrpcTls',     label: 'VLESS gRPC TLS',        desc: 'چندمسیره HTTP/2 (مجزا از Trojan-gRPC)' },
    { key: 'trojanGrpcTls',    label: 'Trojan gRPC TLS',       desc: 'جایگزین gRPC با پروتکل Trojan' },
    { key: 'vmessWsTls',       label: 'VMess WS TLS',          desc: 'سازگار با کلاینت‌های قدیمی‌تر' },
    { key: 'trojanWsTls',      label: 'Trojan WS TLS',         desc: 'Trojan روی WebSocket TLS' },
    { key: 'vlessWs',          label: 'VLESS WS (بدون TLS)',   desc: 'مناسب پشت پروکسی یا تونل خارجی' },
    { key: 'vmessWs',          label: 'VMess WS (بدون TLS)',   desc: 'مناسب پشت پروکسی یا تونل خارجی' },
    { key: 'trojanWs',         label: 'Trojan WS (بدون TLS)',  desc: 'مناسب پشت پروکسی یا تونل خارجی' },
    { key: 'vlessGrpc',        label: 'VLESS gRPC (بدون TLS)', desc: 'مناسب شبکه داخلی یا پشت TLS خارجی' }
  ];
  var cleanHosts = [];
  var customNodes = [];

  function setActiveTab(tab) {
    document.querySelectorAll('#azpTabs .az-subtab').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-ptab') === tab); });
    document.querySelectorAll('#viewProtocols .azp-pane').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-ppane') === tab); });
  }
  $('azpTabs')?.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-ptab]');
    if (b) setActiveTab(b.getAttribute('data-ptab'));
  });

  function renderProtoLabelHtml(label) {
    var s = String(label || '');
    var idx = s.indexOf(' (');
    if (idx !== -1 && s.endsWith(')')) {
      return '<bdi dir="ltr">' + escapeHtml(s.slice(0, idx)) + '</bdi> ' + escapeHtml(s.slice(idx + 1));
    }
    return '<bdi dir="ltr">' + escapeHtml(s) + '</bdi>';
  }

  function renderEnableGrid(enable) {
    var box = $('azpEnableGrid'); if (!box) return;
    box.innerHTML = PROTO_META.map(function (m) {
      var on = !!enable[m.key];
      return '<label class="az-switch-card"><span><b>' + renderProtoLabelHtml(m.label) + '</b><small>' + escapeHtml(m.desc) + '</small></span>' +
        '<input type="checkbox" data-pen="' + escapeHtml(m.key) + '"' + (on ? ' checked' : '') + '><i></i></label>';
    }).join('');
    box.querySelectorAll('input[data-pen]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        var k = inp.getAttribute('data-pen');
        if (k === 'vlessGrpcTls' && inp.checked) { var o = box.querySelector('[data-pen="trojanGrpcTls"]'); if (o) o.checked = false; }
        if (k === 'trojanGrpcTls' && inp.checked) { var o2 = box.querySelector('[data-pen="vlessGrpcTls"]'); if (o2) o2.checked = false; }
      });
    });
  }

  function renderCleanHosts() {
    var box = $('azpCleanHostsList'); if (!box) return;
    if (!cleanHosts.length) {
      box.innerHTML = '<div class="az-repeat-empty">آی‌پی یا دامنه کمکی اضافه نشده است.</div>';
      return;
    }
    box.innerHTML = cleanHosts.map(function (c, i) {
      return '<div class="az-repeat-item' + (c.enabled === false ? ' is-off' : '') + '">' +
        '<div><b>' + escapeHtml(c.label || c.host) + '</b><div class="az-helper" dir="ltr">' + escapeHtml(c.host) + (c.port ? ':' + c.port : '') + (c.sni ? ' · SNI ' + escapeHtml(c.sni) : '') + '</div></div>' +
        '<div class="az-repeat-acts">' +
          '<button type="button" class="az-btn az-btn--ghost az-btn--xs" data-ch-tog="' + i + '">' + (c.enabled === false ? 'فعال‌سازی' : 'خاموش') + '</button>' +
          '<button type="button" class="az-btn az-btn--danger az-btn--xs" data-ch-del="' + i + '">حذف</button>' +
        '</div>' +
      '</div>';
    }).join('');
  }
  $('azpCleanHostsList')?.addEventListener('click', function (e) {
    var tg = e.target.closest('[data-ch-tog]'), dl = e.target.closest('[data-ch-del]');
    if (tg) { var i = +tg.getAttribute('data-ch-tog'); cleanHosts[i].enabled = cleanHosts[i].enabled === false; renderCleanHosts(); if (window.__bkDirty) window.__bkDirty.set('protocols', true); }
    if (dl) { cleanHosts.splice(+dl.getAttribute('data-ch-del'), 1); renderCleanHosts(); if (window.__bkDirty) window.__bkDirty.set('protocols', true); }
  });
  $('azpAddCleanHost')?.addEventListener('click', function () {
    var host = ($('azpNewChHost').value || '').trim();
    if (!host) { showToast('آدرس یا IP را وارد کنید', 'warn'); return; }
    if (cleanHosts.length >= 12) { showToast('حداکثر ۱۲ آدرس مجاز است', 'warn'); return; }
    cleanHosts.push({
      id: 'ch_' + Date.now().toString(36),
      host: host,
      port: parseInt($('azpNewChPort').value, 10) || 0,
      label: ($('azpNewChLabel').value || '').trim() || host,
      sni: ($('azpNewChSni').value || '').trim(),
      enabled: true
    });
    $('azpNewChHost').value = ''; $('azpNewChPort').value = ''; $('azpNewChLabel').value = ''; $('azpNewChSni').value = '';
    renderCleanHosts();
    if (window.__bkDirty) window.__bkDirty.set('protocols', true);
  });

  function renderCustomNodes() {
    var box = $('azpCustomList'); if (!box) return;
    if (!customNodes.length) {
      box.innerHTML = '<div class="az-repeat-empty">هنوز کانفیگ دستی اضافه نشده است.</div>';
      return;
    }
    box.innerHTML = customNodes.map(function (c, i) {
      var scheme = (String(c.uri || '').split('://')[0] || 'NODE').toUpperCase();
      return '<div class="az-repeat-item' + (c.enabled === false ? ' is-off' : '') + '">' +
        '<div style="min-width:0"><b><span class="az-tag az-tag--muted" style="margin-inline-end:6px">' + escapeHtml(scheme) + '</span>' + escapeHtml(c.name || 'کانفیگ دستی') + '</b>' +
        '<div class="az-helper" dir="ltr" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:440px">' + escapeHtml(c.uri) + '</div></div>' +
        '<div class="az-repeat-acts">' +
          '<button type="button" class="az-btn az-btn--ghost az-btn--xs" data-cn-tog="' + i + '">' + (c.enabled === false ? 'فعال‌سازی' : 'خاموش') + '</button>' +
          '<button type="button" class="az-btn az-btn--danger az-btn--xs" data-cn-del="' + i + '">حذف</button>' +
        '</div>' +
      '</div>';
    }).join('');
  }
  $('azpCustomList')?.addEventListener('click', function (e) {
    var tg = e.target.closest('[data-cn-tog]'), dl = e.target.closest('[data-cn-del]');
    if (tg) { var i = +tg.getAttribute('data-cn-tog'); customNodes[i].enabled = customNodes[i].enabled === false; renderCustomNodes(); if (window.__bkDirty) window.__bkDirty.set('protocols', true); }
    if (dl) { customNodes.splice(+dl.getAttribute('data-cn-del'), 1); renderCustomNodes(); if (window.__bkDirty) window.__bkDirty.set('protocols', true); }
  });
  $('azpAddCustomNode')?.addEventListener('click', function () {
    var uri = ($('azpNewCnUri').value || '').trim();
    if (!/^(vless|vmess|trojan|ss|hysteria2|hy2|tuic|wireguard):\/\/\S+$/i.test(uri)) {
      showToast('لینک کانفیگ نامعتبر است', 'bad'); return;
    }
    if (customNodes.length >= 30) { showToast('حداکثر ۳۰ کانفیگ دستی مجاز است', 'warn'); return; }
    customNodes.push({
      id: 'cn_' + Date.now().toString(36),
      name: ($('azpNewCnName').value || '').trim(),
      note: ($('azpNewCnNote').value || '').trim(),
      uri: uri,
      enabled: true
    });
    $('azpNewCnName').value = ''; $('azpNewCnNote').value = ''; $('azpNewCnUri').value = '';
    renderCustomNodes();
    if (window.__bkDirty) window.__bkDirty.set('protocols', true);
    showToast('به فهرست افزوده شد؛ برای اعمال ذخیره کنید', 'info');
  });

  document.querySelectorAll('[data-sni-preset]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var ta = $('azpRealityTargets'); if (!ta) return;
      var sni = btn.getAttribute('data-sni-preset');
      var cur = ta.value.split(/[\n,;\s]+/).map(function (x) { return x.trim(); }).filter(Boolean);
      var idx = cur.indexOf(sni);
      if (idx >= 0) cur.splice(idx, 1);
      else if (cur.length < 6) cur.push(sni);
      else { showToast('حداکثر ۶ دامنه Reality مجاز است', 'warn'); return; }
      ta.value = cur.join('\n');
      if (window.__bkDirty) window.__bkDirty.set('protocols', true);
    });
  });

  function renderRealityInfo(r) {
    if (!r) return;
    azSetText('azpRealityPbk', r.publicKey || '—');
    azSetText('azpRealitySids', Array.isArray(r.shortIds) && r.shortIds.length ? r.shortIds.join(' , ') : '—');
  }
  $('azpCopyPbk')?.addEventListener('click', function () {
    var v = ($('azpRealityPbk')?.textContent || '').trim();
    if (v && v !== '—') copyTextToClipboard(v, 'کلید عمومی کپی شد');
  });

  function fillForm(p, reality) {
    if (!p) return;
    renderEnableGrid(p.enable || {});
    var r = p.reality || {};
    $('azpRealityTargets').value = (r.targets || []).join('\n');
    $('azpRealityPort').value = r.targetPort || 443;
    $('azpRealityFp').value = r.fingerprintMode || 'rotate';
    $('azpRealityFlow').value = r.flow || '';
    $('azpRealitySpiderX').value = r.spiderX || '/';
    renderRealityInfo(reality);

    var t = p.tls || {}, ex = p.export || {};
    $('azpTlsSni').value = t.sni || '';
    $('azpTlsHost').value = t.wsHost || '';
    $('azpTlsFp').value = t.fingerprint != null ? t.fingerprint : 'chrome';
    $('azpTlsAlpn').value = (t.alpn || []).join(',');
    if ($('azpTlsCiphers')) $('azpTlsCiphers').value = (t.cipherSuites || []).join(',');
    $('azpTlsMin').value = t.minVersion || '1.2';
    $('azpTlsMax').value = t.maxVersion || '1.3';
    $('azpPcsPin').checked = t.enablePcsPinning !== false;
    $('azpAllowInsec').checked = !!t.allowInsecure;
    $('azpExportHost').value = ex.overrideHost || '';
    $('azpExportPort').value = ex.overridePort || 0;
    $('azpSubBaseUrl').value = ex.subBaseUrl || '';
    $('azpEncOnly').checked = ex.encryptedOnly !== false;
    var ef = ex.exportFormats || {};
    $('azpFmtBase64').checked = ef.base64 !== false;
    $('azpFmtClash').checked = ef.clash !== false;
    $('azpFmtSb').checked = ef.singbox !== false;
    $('azpFmtXray').checked = ef.xray !== false;
    if ($('azpXrayLegacy')) $('azpXrayLegacy').checked = ex.xrayLegacyFormat === true;
    cleanHosts = Array.isArray(ex.customCleanHosts) ? ex.customCleanHosts.slice() : [];
    renderCleanHosts();

    var tu = p.tuning || {}, xh = p.xhttp || {}, tr = p.transports || {};
    $('azpFragEnabled').checked = tu.fragmentEnabled !== false;
    $('azpNoiseEnabled').checked = !!tu.noiseEnabled;
    $('azpFragPackets').value = tu.fragmentPackets || 'tlshello';
    $('azpFragLength').value = tu.fragmentLength || '100-200';
    $('azpFragInterval').value = tu.fragmentInterval || '10-20';
    $('azpXhttpMode').value = xh.mode || 'packet-up';
    $('azpXhttpAlpn').value = (xh.alpn || ['h2']).join(',');
    $('azpXhttpPad').value = xh.xPaddingBytes || '100-1000';
    $('azpXhttpConc').value = xh.maxConcurrency || '16-32';
    $('azpXhttpMaxPost').value = xh.scMaxEachPostBytes || 1000000;
    $('azpXhttpMinInt').value = xh.scMinPostsIntervalMs || 30;
    $('azpXhttpXmux').checked = xh.xmux !== false;
    $('azpXhttpNoGrpc').checked = !!xh.noGRPCHeader;
    $('azpMuxProto').value = tu.muxProtocol || 'h2mux';
    $('azpMuxStreams').value = tu.muxMaxStreams || 8;
    $('azpWsEarly').value = tr.wsEarlyData != null ? tr.wsEarlyData : 2560;
    if ($('azpWsHeartbeat')) $('azpWsHeartbeat').value = tr.wsHeartbeat != null ? tr.wsHeartbeat : 30;
    if ($('azpGrpcIdle')) $('azpGrpcIdle').value = tr.grpcIdleTimeout != null ? tr.grpcIdleTimeout : 60;
    if ($('azpGrpcHealth')) $('azpGrpcHealth').value = tr.grpcHealthTimeout != null ? tr.grpcHealthTimeout : 20;
    if ($('azpTcpKeepAlive')) $('azpTcpKeepAlive').value = tu.tcpKeepAliveIdle != null ? tu.tcpKeepAliveIdle : 60;
    var pa = p.paths || {};
    var pathMap = { azpPathVlessWs: 'vlessWs', azpPathVmessWs: 'vmessWs', azpPathTrojanWs: 'trojanWs', azpPathXhttp: 'xhttp' };
    Object.keys(pathMap).forEach(function (id) { var el = $(id); if (el) el.value = pa[pathMap[id]] || ''; });
    if ($('azpPathGrpc')) $('azpPathGrpc').value = pa.grpcService || '';
    $('azpTcpCc').value = tu.tcpCongestion != null ? tu.tcpCongestion : 'bbr';
    $('azpMuxEnabled').checked = tu.muxEnabled !== false;
    $('azpMuxPadding').checked = tu.muxPadding !== false;
    $('azpTfo').checked = tu.tcpFastOpen !== false;
    $('azpMptcp').checked = !!tu.tcpMultiPath;
    $('azpRoutingMode').value = tu.routingMode || 'global';
    $('azpDnsMode').value = tu.dnsMode || 'doh';
    $('azpDnsServer').value = tu.dnsServer || 'https://1.1.1.1/dns-query';
    $('azpDnsFallback').value = tu.fallbackDns || '1.1.1.1';
    $('azpServerDns').value = tu.serverDnsMode || 'local';
    $('azpBlockAds').checked = !!tu.blockAds;
    $('azpBlockBt').checked = !!tu.blockBitTorrent;
    $('azpBlockQuic').checked = !!tu.blockQuic;
    customNodes = Array.isArray(p.customNodes) ? p.customNodes.slice() : [];
    renderCustomNodes();
  }

  function collectPayload() {
    var enable = {};
    document.querySelectorAll('#azpEnableGrid [data-pen]').forEach(function (inp) {
      enable[inp.getAttribute('data-pen')] = !!inp.checked;
    });
    return {
      enable: enable,
      reality: {
        targets: ($('azpRealityTargets').value || '').split(/[\n,;\s]+/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 6),
        targetPort: parseInt($('azpRealityPort').value, 10) || 443,
        fingerprintMode: $('azpRealityFp').value,
        flow: $('azpRealityFlow').value,
        spiderX: ($('azpRealitySpiderX').value || '/').trim()
      },
      tls: {
        sni: ($('azpTlsSni').value || '').trim(),
        wsHost: ($('azpTlsHost').value || '').trim(),
        fingerprint: $('azpTlsFp').value,
        alpn: ($('azpTlsAlpn').value || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean),
        cipherSuites: ($('azpTlsCiphers')?.value || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean),
        minVersion: $('azpTlsMin').value,
        maxVersion: $('azpTlsMax').value,
        enablePcsPinning: $('azpPcsPin').checked,
        allowInsecure: $('azpAllowInsec').checked
      },
      export: {
        overrideHost: ($('azpExportHost').value || '').trim(),
        overridePort: parseInt($('azpExportPort').value, 10) || 0,
        subBaseUrl: ($('azpSubBaseUrl').value || '').trim(),
        encryptedOnly: $('azpEncOnly').checked,
        xrayLegacyFormat: $('azpXrayLegacy') ? $('azpXrayLegacy').checked : false,
        exportFormats: {
          base64: $('azpFmtBase64').checked,
          clash: $('azpFmtClash').checked,
          singbox: $('azpFmtSb').checked,
          xray: $('azpFmtXray').checked
        },
        customCleanHosts: cleanHosts
      },
      xhttp: {
        mode: $('azpXhttpMode').value,
        alpn: ($('azpXhttpAlpn').value || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean),
        xPaddingBytes: ($('azpXhttpPad').value || '100-1000').trim(),
        maxConcurrency: ($('azpXhttpConc').value || '16-32').trim(),
        scMaxEachPostBytes: parseInt($('azpXhttpMaxPost').value, 10) || 1000000,
        scMinPostsIntervalMs: parseInt($('azpXhttpMinInt').value, 10) || 30,
        xmux: $('azpXhttpXmux').checked,
        noGRPCHeader: $('azpXhttpNoGrpc').checked
      },
      transports: {
        wsEarlyData: parseInt($('azpWsEarly').value, 10) || 0,
        wsHeartbeat: parseInt($('azpWsHeartbeat')?.value, 10) || 30,
        grpcIdleTimeout: parseInt($('azpGrpcIdle')?.value, 10) || 60,
        grpcHealthTimeout: parseInt($('azpGrpcHealth')?.value, 10) || 20
      },
      paths: {
        vlessWs: ($('azpPathVlessWs')?.value || '').trim(),
        vmessWs: ($('azpPathVmessWs')?.value || '').trim(),
        trojanWs: ($('azpPathTrojanWs')?.value || '').trim(),
        xhttp: ($('azpPathXhttp')?.value || '').trim(),
        grpcService: ($('azpPathGrpc')?.value || '').trim()
      },
      tuning: {
        fragmentEnabled: $('azpFragEnabled').checked,
        noiseEnabled: $('azpNoiseEnabled').checked,
        fragmentPackets: $('azpFragPackets').value,
        fragmentLength: ($('azpFragLength').value || '100-200').trim(),
        fragmentInterval: ($('azpFragInterval').value || '10-20').trim(),
        muxProtocol: $('azpMuxProto').value,
        muxMaxStreams: parseInt($('azpMuxStreams').value, 10) || 8,
        tcpCongestion: $('azpTcpCc').value,
        tcpKeepAliveIdle: parseInt($('azpTcpKeepAlive')?.value, 10) || 60,
        muxEnabled: $('azpMuxEnabled').checked,
        muxPadding: $('azpMuxPadding').checked,
        tcpFastOpen: $('azpTfo').checked,
        tcpMultiPath: $('azpMptcp').checked,
        routingMode: $('azpRoutingMode').value,
        dnsMode: $('azpDnsMode').value,
        dnsServer: ($('azpDnsServer').value || '').trim(),
        fallbackDns: ($('azpDnsFallback').value || '').trim(),
        serverDnsMode: $('azpServerDns').value,
        blockAds: $('azpBlockAds').checked,
        blockBitTorrent: $('azpBlockBt').checked,
        blockQuic: $('azpBlockQuic').checked
      },
      customNodes: customNodes
    };
  }

  async function load() {
    try {
      var d = await bkFetchJson(API_ROOT + '/api/settings');
      if (d && d.ok && d.settings) {
        fillForm(d.settings.protocols, d.reality);
        renderHomeProtoSnap(d.settings.protocols);
        if (window.__bkDirty) window.__bkDirty.clear('protocols');
      }
    } catch (_) {}
  }
  function renderHomeProtoSnap(p) {
    var box = document.getElementById('azHomeProtoSnap'); if (!box || !p) return;
    var en = p.enable || {}, tu = p.tuning || {};
    var items = [
      ['Reality Vision', !!en.reality],
      ['VLESS XHTTP', !!en.vlessXhttp],
      ['WS TLS', !!(en.vlessWsTls || en.vmessWsTls || en.trojanWsTls)],
      ['gRPC TLS', !!(en.vlessGrpcTls || en.trojanGrpcTls)],
      ['TLS Fragment', tu.fragmentEnabled !== false]
    ];
    box.innerHTML = items.map(function (it) {
      return '<div class="az-proto-snap ' + (it[1] ? 'on' : 'off') + '"><span>' + escapeHtml(it[0]) + '</span><b><span class="az-dot ' + (it[1] ? 'ok' : 'idle') + '"></span>' + (it[1] ? 'فعال' : 'خاموش') + '</b></div>';
    }).join('');
  }
  document.getElementById('viewProtocols')?.addEventListener('input', function () { if (window.__bkDirty) window.__bkDirty.set('protocols', true); });
  document.getElementById('viewProtocols')?.addEventListener('change', function () { if (window.__bkDirty) window.__bkDirty.set('protocols', true); });
  window.__bkReloadProtocols = load;

  $('azpSaveBtn')?.addEventListener('click', async function () {
    var b = $('azpSaveBtn'); b.disabled = true; b.classList.add('is-loading');
    try {
      var d = await bkFetchJson(API_ROOT + '/api/settings/protocols', { method: 'POST', body: collectPayload() });
      fillForm(d.protocols, d.reality);
      renderHomeProtoSnap(d.protocols);
      if (window.__bkDirty) window.__bkDirty.clear('protocols');
      if (d.engine && d.engine.xrayMissing) showToast('ذخیره شد؛ باینری Xray-core نصب نیست', 'warn');
      else showToast('تنظیمات ذخیره و اعمال شد (' + faNum(d.nodeCount || 0) + ' کانفیگ)', 'ok');
      if (window.__bkReloadGate) window.__bkReloadGate();
    } catch (err) { showToast(err.message || 'ذخیره نشد', 'bad'); }
    b.disabled = false; b.classList.remove('is-loading');
  });
  $('azpPathResetBtn')?.addEventListener('click', function () {
    ['azpPathVlessWs', 'azpPathVmessWs', 'azpPathTrojanWs', 'azpPathXhttp', 'azpPathGrpc'].forEach(function (id) {
      var el = $(id); if (el) el.value = '';
    });
    if (window.__bkDirty) window.__bkDirty.set('protocols', true);
    showToast('مسیرها خالی شد؛ برای اعمال ذخیره کنید', 'info');
  });
  $('azpResetBtn')?.addEventListener('click', async function () {
    if (!(await azConfirm({ title: 'بازنشانی پروتکل‌ها', message: 'تمام تنظیمات پروتکل‌ها و قدرت کانفیگ به پیش‌فرض برگردانده شود؟', okText: 'بازنشانی', danger: true }))) return;
    try {
      await bkFetchJson(API_ROOT + '/api/settings/reset', { method: 'POST', body: { section: 'protocols' } });
      await load();
      showToast('تنظیمات پروتکل بازنشانی شد', 'ok');
      if (window.__bkReloadGate) window.__bkReloadGate();
    } catch (err) { showToast(err.message || 'بازنشانی نشد', 'bad'); }
  });
  $('azpRestartBtn')?.addEventListener('click', async function () {
    var b = $('azpRestartBtn'); b.disabled = true;
    try { await bkFetchJson(API_ROOT + '/api/engines/restart', { method: 'POST', body: {} }); showToast('موتورها مجدداً بارگذاری شدند', 'ok'); if (window.__bkReloadGate) window.__bkReloadGate(); }
    catch (err) { showToast(err.message || 'ری‌استارت ناموفق بود', 'bad'); }
    b.disabled = false;
  });
  $('azpProbeSniBtn')?.addEventListener('click', async function () {
    var b = $('azpProbeSniBtn'), box = $('azpSniResults');
    var list = ($('azpRealityTargets').value || '').split(/[\n,;\s]+/).map(function (x) { return x.trim(); }).filter(Boolean);
    if (!list.length) { showToast('ابتدا حداقل یک دامنه وارد کنید', 'warn'); return; }
    b.disabled = true; box.hidden = false; box.innerHTML = '<div class="az-sni-row">در حال بررسی…</div>';
    try {
      var d = await bkFetchJson(API_ROOT + '/api/protocols/probe-sni', { method: 'POST', body: { targets: list, port: parseInt($('azpRealityPort').value, 10) || 443 } });
      box.innerHTML = (d.results || []).map(function (r) {
        return '<div class="az-sni-row ' + (r.ok ? 'ok' : 'bad') + '"><b dir="ltr">' + escapeHtml(r.target) + '</b><span dir="ltr">' + (r.ok ? (escapeHtml(r.tlsVersion) + (r.h2 ? ' · h2' : '') + ' · ' + faNum(r.ms) + ' ms') : escapeHtml(r.error || 'خطا')) + '</span></div>';
      }).join('');
    } catch (err) { box.innerHTML = '<div class="az-sni-row bad">' + escapeHtml(err.message || 'خطا') + '</div>'; }
    b.disabled = false;
  });
  $('azpRotateSidsBtn')?.addEventListener('click', async function () {
    if (!(await azConfirm({ title: 'چرخاندن Short IDs', message: 'Short IDهای Reality تغییر کنند؟ کاربران باید لینک اشتراک را بروزرسانی کنند.', okText: 'تغییر Short IDs', danger: true }))) return;
    try {
      var d = await bkFetchJson(API_ROOT + '/api/protocols/rotate-shortids', { method: 'POST', body: {} });
      azSetText('azpRealitySids', (d.shortIds || []).join(' , '));
      showToast('Short IDهای جدید ساخته شد', 'ok');
      if (window.__bkReloadGate) window.__bkReloadGate();
    } catch (err) { showToast(err.message || 'ناموفق بود', 'bad'); }
  });
  $('azpRegenRealityBtn')?.addEventListener('click', async function () {
    if (!(await azConfirm({ title: 'ساخت کلید جدید Reality', message: 'با ساخت کلید جدید، تمام لینک‌های Reality قبلی فوراً از کار می‌افتند. ادامه می‌دهید؟', okText: 'ساخت کلید جدید', danger: true }))) return;
    try {
      var d = await bkFetchJson(API_ROOT + '/api/protocols/regenerate-reality', { method: 'POST', body: {} });
      renderRealityInfo(d.reality);
      showToast('کلید جدید Reality ساخته شد', 'ok');
      if (window.__bkReloadGate) window.__bkReloadGate();
    } catch (err) { showToast(err.message || 'ناموفق بود', 'bad'); }
  });

  window.addEventListener('hashchange', function () { if (/protocol|config|tuning/.test(window.location.hash)) load(); });
  load();
})();

// --- Settings View (no preview, no in-page tabs; dark-only) ---
(function () {
  var $ = function (id) { return document.getElementById(id); };
  if (!$('viewBranding')) return;

  var savedBranding = {};
  var curNodeNames = {};
  var PROTO_NAME_KEYS = [
    { key: 'VLESS-REALITY',     label: 'VLESS Reality Vision' },
    { key: 'VLESS-XHTTP',       label: 'VLESS XHTTP TLS' },
    { key: 'VLESS-WS-TLS',      label: 'VLESS WS TLS' },
    { key: 'VLESS-GRPC-TLS',    label: 'VLESS gRPC TLS' },
    { key: 'VMESS-WS-TLS',      label: 'VMess WS TLS' },
    { key: 'TROJAN-WS-TLS',     label: 'Trojan WS TLS' },
    { key: 'TROJAN-GRPC-TLS',   label: 'Trojan gRPC TLS' },
    { key: 'VLESS-WS',          label: 'VLESS WS (بدون TLS)' },
    { key: 'VMESS-WS',          label: 'VMess WS (بدون TLS)' },
    { key: 'TROJAN-WS',         label: 'Trojan WS (بدون TLS)' },
    { key: 'VLESS-GRPC',        label: 'VLESS gRPC (بدون TLS)' }
  ];

  function renderProtoNamesGrid() {
    var grid = $('azbProtoNamesGrid'); if (!grid) return;
    grid.innerHTML = PROTO_NAME_KEYS.map(function (it) {
      var s = String(it.label || ''), idx = s.indexOf(' (');
      var lblHtml = (idx !== -1 && s.endsWith(')'))
        ? ('<bdi dir="ltr">' + escapeHtml(s.slice(0, idx)) + '</bdi> ' + escapeHtml(s.slice(idx + 1)))
        : ('<bdi dir="ltr">' + escapeHtml(s) + '</bdi>');
      return '<div class="az-name-item">' +
        '<label for="nn-' + escapeHtml(it.key) + '">' + lblHtml + '<code>' + escapeHtml(it.key) + '</code></label>' +
        '<input id="nn-' + escapeHtml(it.key) + '" type="text" maxlength="64" data-nnkey="' + escapeHtml(it.key) + '" value="' + escapeHtml(curNodeNames[it.key] || '') + '">' +
      '</div>';
    }).join('');
  }
  function collectNodeNames() {
    var out = Object.assign({}, curNodeNames);
    document.querySelectorAll('#azbProtoNamesGrid input[data-nnkey]').forEach(function (inp) {
      var k = inp.getAttribute('data-nnkey');
      var v = (inp.value || '').trim();
      if (v) out[k] = v; else delete out[k];
    });
    return out;
  }
  $('azbClearNodeNames')?.addEventListener('click', function () {
    curNodeNames = {};
    renderProtoNamesGrid();
    updateRemarkPreview();
    if (window.__bkDirty) window.__bkDirty.set('branding', true);
    showToast('نام‌های سفارشی پاک شدند؛ برای اعمال ذخیره کنید', 'info');
  });

  function formatSample(tpl, vars) {
    return String(tpl || '')
      .replace(/\{flag\}/gi, vars.flag || '🇩🇪')
      .replace(/\{type\}/gi, vars.type || '')
      .replace(/\{rawType\}/gi, vars.rawType || '')
      .replace(/\{brand\}/gi, vars.brand || 'AZ')
      .replace(/\{user\}/gi, vars.user || 'کاربر')
      .replace(/\{subName\}/gi, vars.subName || 'AZ')
      .replace(/\{prefix\}/gi, vars.prefix || '')
      .replace(/\{remaining\}/gi, '32.4GB left')
      .replace(/\{used\}/gi, '17.6GB')
      .replace(/\{quota\}/gi, '50GB')
      .replace(/\{days\}/gi, '21d')
      .replace(/\{percent\}/gi, '35%')
      .replace(/\{index\}/gi, vars.index || '01')
      .replace(/\{sni\}/gi, vars.sni || '')
      .replace(/\{clean\}/gi, vars.clean || '')
      .replace(/\s*\|\s*\|\s*/g, ' | ')
      .replace(/\s{2,}/g, ' ')
      .replace(/^[\s|·-]+|[\s|·-]+$/g, '')
      .trim();
  }
  function updateRemarkPreview() {
    var tpl = ($('azbRemarkTpl')?.value || '{flag} {brand} {user} | 📦 {remaining} | ⏳ {days} | {index}');
    var subTpl = ($('azbSubTitleTpl')?.value || '{flag} {brand} {user} | 📦 {remaining} | ⏳ {days}');
    var brand = ($('azbBrandName')?.value || 'AZ').trim();
    var prefix = ($('azbNodePrefix')?.value || '');
    var nn = collectNodeNames();
    var subOut = formatSample(subTpl, { flag: '🇩🇪', brand: brand, user: 'نمونه', subName: '🇩🇪 ' + brand });
    azSetText('azbSubTitlePreview', subOut || brand);
    var rName = nn['VLESS-REALITY'] || 'VLESS REALITY';
    var xName = nn['VLESS-XHTTP'] || 'VLESS XHTTP';
    azSetText('azbRemarkPreview', formatSample(tpl, { flag: '🇩🇪', type: rName, brand: brand, prefix: prefix, index: '01' }));
    var listEl = $('azbLiveRemarkList');
    if (listEl) {
      listEl.innerHTML = [
        formatSample(tpl, { flag: '🇩🇪', type: rName, brand: brand, prefix: prefix, index: '01' }),
        formatSample(tpl, { flag: '🇩🇪', type: xName, brand: brand, prefix: prefix, index: '02' })
      ].map(function (s) { return '<div class="az-live-chip"><bdi dir="auto">' + escapeHtml(s) + '</bdi></div>'; }).join('');
    }
  }
  document.querySelectorAll('[data-subtpl-tok]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var inp = $('azbSubTitleTpl'); if (!inp) return;
      inp.value = (inp.value ? inp.value + ' ' : '') + btn.getAttribute('data-subtpl-tok');
      updateRemarkPreview();
      if (window.__bkDirty) window.__bkDirty.set('branding', true);
    });
  });
  document.querySelectorAll('[data-tpl-tok]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var inp = $('azbRemarkTpl'); if (!inp) return;
      inp.value = (inp.value ? inp.value + ' ' : '') + btn.getAttribute('data-tpl-tok');
      updateRemarkPreview();
      if (window.__bkDirty) window.__bkDirty.set('branding', true);
    });
  });

  function collectBranding() {
    var hiddenApps = [];
    document.querySelectorAll('#azbAppsChecks input[data-app]').forEach(function (cb) {
      if (!cb.checked) hiddenApps.push(cb.getAttribute('data-app'));
    });
    return Object.assign({}, savedBranding, {
      brandName: ($('azbBrandName').value || '').trim() || 'AZ',
      panelTitle: ($('azbPanelTitle').value || '').trim(),
      panelTagline: ($('azbPanelTagline').value || '').trim(),
      nodePrefix: $('azbNodePrefix').value,
      subTitleTemplate: ($('azbSubTitleTpl')?.value || '').trim(),
      subFileNameTemplate: ($('azbSubFileTpl')?.value || '').trim(),
      nodeNames: collectNodeNames(),
      subUpdateInterval: parseInt($('azbUpdateInterval').value, 10) || 12,
      remarkTemplate: ($('azbRemarkTpl').value || '').trim(),
      useLiveRemark: $('azbUseLiveRemark').checked,
      subPageTitle: ($('azbSubTitle').value || '').trim(),
      subPageSubtitle: ($('azbSubSubtitle').value || '').trim(),
      logoText: ($('azbLogoText').value || '').trim(),
      logoUrl: ($('azbLogoUrl').value || '').trim(),
      supportUrl: ($('azbSupportUrl').value || '').trim(),
      channelUrl: ($('azbChannelUrl').value || '').trim(),
      channelLabel: ($('azbChannelLabel').value || '').trim(),
      footerText: ($('azbFooterText').value || '').trim(),
      subAnnouncement: ($('azbAnnouncement').value || '').trim(),
      subAnnouncementTone: $('azbAnnTone').value,
      customNotice: ($('azbCustomNotice').value || '').trim(),
      subTheme: 'obsidian',
      subAccent: ($('azbSubAccent').value || '#3DF5A7').trim(),
      subCardStyle: $('azbCardStyle').value,
      defaultSubTab: $('azbDefaultTab').value,
      panelDefaultTheme: 'dark',
      panelDefaultDensity: $('azbPanelDensity') ? $('azbPanelDensity').value : 'comfortable',
      panelBgEffect: false,
      showGauges: $('azbShowGauges').checked,
      showStats: $('azbShowStats').checked,
      showOneClickImport: $('azbShowImport').checked,
      showQrInline: $('azbShowQr').checked,
      showConfigs: $('azbShowConfigs').checked,
      showNodeLatency: $('azbShowLatency').checked,
      showSupportBtn: $('azbShowSupport').checked,
      showApps: $('azbShowApps').checked,
      hiddenApps: hiddenApps
    });
  }

  $('azbSubAccentColor')?.addEventListener('input', function () { $('azbSubAccent').value = $('azbSubAccentColor').value; });
  $('azbSubAccent')?.addEventListener('input', function () {
    var v = ($('azbSubAccent').value || '').trim();
    if (/^#[0-9a-f]{6}$/i.test(v)) $('azbSubAccentColor').value = v;
  });

  function fillBranding(b) {
    if (!b) return;
    savedBranding = Object.assign({}, b);
    $('azbBrandName').value = b.brandName || 'AZ';
    $('azbPanelTitle').value = b.panelTitle || '';
    $('azbPanelTagline').value = b.panelTagline || '';
    $('azbNodePrefix').value = b.nodePrefix || '';
    if ($('azbSubTitleTpl')) $('azbSubTitleTpl').value = b.subTitleTemplate || '';
    if ($('azbSubFileTpl')) $('azbSubFileTpl').value = b.subFileNameTemplate || '';
    curNodeNames = (b.nodeNames && typeof b.nodeNames === 'object') ? Object.assign({}, b.nodeNames) : {};
    renderProtoNamesGrid();
    $('azbUpdateInterval').value = b.subUpdateInterval || 12;
    $('azbRemarkTpl').value = b.remarkTemplate || '';
    $('azbUseLiveRemark').checked = b.useLiveRemark !== false;
    $('azbSubTitle').value = b.subPageTitle || '';
    $('azbSubSubtitle').value = b.subPageSubtitle || '';
    $('azbLogoText').value = b.logoText || '';
    $('azbLogoUrl').value = b.logoUrl || '';
    $('azbSupportUrl').value = b.supportUrl || '';
    $('azbChannelUrl').value = b.channelUrl || '';
    $('azbChannelLabel').value = b.channelLabel || '';
    $('azbFooterText').value = b.footerText || '';
    $('azbAnnouncement').value = b.subAnnouncement || '';
    $('azbAnnTone').value = b.subAnnouncementTone || 'info';
    $('azbCustomNotice').value = b.customNotice || '';
    var hex = /^#[0-9a-f]{6}$/i.test(b.subAccent || '') ? b.subAccent : '#3DF5A7';
    $('azbSubAccent').value = hex; $('azbSubAccentColor').value = hex;
    $('azbCardStyle').value = b.subCardStyle || 'solid';
    $('azbDefaultTab').value = b.defaultSubTab || 'base';
    if ($('azbPanelDensity')) $('azbPanelDensity').value = b.panelDefaultDensity || 'comfortable';
    $('azbShowGauges').checked = b.showGauges !== false;
    $('azbShowStats').checked = b.showStats !== false;
    $('azbShowImport').checked = b.showOneClickImport !== false;
    $('azbShowQr').checked = b.showQrInline !== false;
    $('azbShowConfigs').checked = b.showConfigs !== false;
    $('azbShowLatency').checked = b.showNodeLatency !== false;
    $('azbShowSupport').checked = b.showSupportBtn !== false;
    $('azbShowApps').checked = b.showApps !== false;
    var hidden = new Set(Array.isArray(b.hiddenApps) ? b.hiddenApps : []);
    document.querySelectorAll('#azbAppsChecks input[data-app]').forEach(function (cb) {
      cb.checked = !hidden.has(cb.getAttribute('data-app'));
    });
    updateRemarkPreview();
  }

  $('viewBranding').addEventListener('input', function (e) {
    if (e.target.closest('.azb-pane[data-bpane="security"]')) return;
    if (e.target.id === 'azbRemarkTpl' || e.target.id === 'azbSubTitleTpl' || e.target.id === 'azbBrandName' || e.target.id === 'azbNodePrefix' || e.target.hasAttribute('data-nnkey')) updateRemarkPreview();
    if (window.__bkDirty) window.__bkDirty.set('branding', true);
  });
  $('viewBranding').addEventListener('change', function (e) {
    if (e.target.closest('.azb-pane[data-bpane="security"]')) return;
    updateRemarkPreview();
    if (window.__bkDirty) window.__bkDirty.set('branding', true);
  });

  async function load() {
    try {
      var d = await bkFetchJson(API_ROOT + '/api/settings');
      if (d && d.ok && d.settings) {
        fillBranding(d.settings.branding);
        if (window.__bkDirty) window.__bkDirty.clear('branding');
      }
    } catch (_) {}
  }
  window.__bkReloadBranding = load;

  $('azbSaveBtn')?.addEventListener('click', async function () {
    var btn = $('azbSaveBtn'); btn.disabled = true; btn.classList.add('is-loading');
    try {
      var d = await bkFetchJson(API_ROOT + '/api/settings/branding', { method: 'POST', body: collectBranding() });
      fillBranding(d.branding);
      window.__bkApplyBrand(d.branding);
      bkApplyDensity(d.branding.panelDefaultDensity || 'comfortable');
      if (window.__bkDirty) window.__bkDirty.clear('branding');
      if (window.__bkReloadGate) window.__bkReloadGate();
      showToast('تنظیمات با موفقیت ذخیره شد', 'ok');
    } catch (err) { showToast(err.message || 'ذخیره نشد', 'bad'); }
    btn.disabled = false; btn.classList.remove('is-loading');
  });
  $('azbResetBtn')?.addEventListener('click', async function () {
    if (!(await azConfirm({ title: 'بازنشانی تنظیمات', message: 'تنظیمات برند، متن‌ها و چیدمان به مقدار پیش‌فرض بازگردد؟', okText: 'بازنشانی', danger: true }))) return;
    try {
      var d = await bkFetchJson(API_ROOT + '/api/settings/reset', { method: 'POST', body: { section: 'branding' } });
      fillBranding(d.settings.branding);
      window.__bkApplyBrand(d.settings.branding);
      bkApplyDensity(d.settings.branding.panelDefaultDensity || 'comfortable');
      if (window.__bkDirty) window.__bkDirty.clear('branding');
      if (window.__bkReloadGate) window.__bkReloadGate();
      showToast('تنظیمات بازنشانی شد', 'ok');
    } catch (err) { showToast(err.message || 'بازنشانی ناموفق بود', 'bad'); }
  });

  // Security & Backup
  $('azsChangePwBtn')?.addEventListener('click', async function () {
    var cur = $('azsCurPw').value, next = $('azsNewPw').value;
    if (!cur || !next) { showToast('رمز فعلی و جدید را وارد کنید', 'warn'); return; }
    if (next.length < 8) { showToast('رمز جدید حداقل ۸ کاراکتر باشد', 'warn'); return; }
    try {
      await bkFetchJson(API_ROOT + '/api/auth/change-password', { method: 'POST', body: { currentPassword: cur, newPassword: next } });
      $('azsCurPw').value = ''; $('azsNewPw').value = '';
      showToast('رمز عبور تغییر کرد', 'ok');
    } catch (err) { showToast(err.message || 'تغییر رمز ناموفق بود', 'bad'); }
  });
  $('azsRotateTokBtn')?.addEventListener('click', async function () {
    if (!(await azConfirm({ title: 'بازتولید توکن مالک', message: 'با بازتولید توکن، لینک‌های قبلی مالک فوراً از کار می‌افتند. ادامه می‌دهید؟', okText: 'بازتولید توکن', danger: true }))) return;
    try {
      await bkFetchJson(API_ROOT + '/api/auth/rotate-sub-token', { method: 'POST', body: {} });
      showToast('توکن جدید مالک ساخته شد', 'ok');
      if (window.__bkReloadGate) window.__bkReloadGate();
    } catch (err) { showToast(err.message || 'ناموفق بود', 'bad'); }
  });
  $('azsRestoreFile')?.addEventListener('change', async function (e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    try {
      var obj = JSON.parse(await f.text());
      if (!(await azConfirm({ title: 'بازیابی تنظیمات', message: 'تنظیمات فعلی با محتوای فایل بکاپ جایگزین شود؟', okText: 'بازیابی', danger: true }))) { e.target.value = ''; return; }
      var d = await bkFetchJson(API_ROOT + '/api/backup/restore', { method: 'POST', body: obj });
      fillBranding(d.settings.branding);
      window.__bkApplyBrand(d.settings.branding);
      if (window.__bkReloadProtocols) window.__bkReloadProtocols();
      if (window.__bkReloadGate) window.__bkReloadGate();
      showToast('تنظیمات بازیابی شد', 'ok');
    } catch (err) { showToast(err.message || 'فایل بکاپ نامعتبر است', 'bad'); }
    e.target.value = '';
  });

  load();
})();

// --- Command Palette (Ctrl/⌘ + K) ---
(function () {
  var ICON = {
    page: '<path d="M4 5.5h16M4 12h16M4 18.5h16"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 5.5A2.5 2.5 0 0 0 12.5 3H6a2.5 2.5 0 0 0-2.5 2.5V12"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 5.5V11h-5.5"/>',
    bolt: '<path d="M13 2 3 14h8l-1 8 10-12h-8z"/>'
  };
  function buildItems() {
    var items = [];
    document.querySelectorAll('.az-side a[data-page]').forEach(function (el) {
      var label = (el.textContent || '').trim().replace(/\d+|[۰-۹]+/g, '').trim();
      var href = el.getAttribute('href');
      if (href && label) items.push({ group: 'صفحه‌ها', label: label, hint: 'رفتن به ' + label, icon: ICON.page, run: function () { location.hash = href; } });
    });
    items.push({ group: 'کارها', label: 'کاربر جدید', hint: 'ساخت اشتراک جدید', icon: ICON.bolt, run: function () {
      location.hash = '#/users'; setTimeout(function () { document.getElementById('azuNewBtn')?.click(); }, 90);
    }});
    items.push({ group: 'کارها', label: 'کپی لینک اشتراک مالک', hint: 'کپی لینک استاندارد', icon: ICON.copy, run: function () {
      var inp = document.getElementById('urlSubCompat');
      if (inp && inp.value) copyTextToClipboard(inp.value, 'کپی شد'); else location.hash = '#/subs';
    }});
    items.push({ group: 'کارها', label: 'ری‌استارت موتورها', hint: 'بارگذاری مجدد sing-box و xray', icon: ICON.refresh, run: async function () {
      try { await bkFetchJson(API_ROOT + '/api/engines/restart', { method: 'POST', body: {} }); showToast('موتورها مجدداً بارگذاری شدند', 'ok'); }
      catch (err) { showToast(err.message || 'خطا', 'bad'); }
    }});
    return items;
  }
  var backdrop = document.getElementById('azCmdBackdrop'), input = document.getElementById('azCmdInput'), list = document.getElementById('azCmdList');
  var items = [], filtered = [], sel = 0;
  function renderList() {
    if (!list) return;
    if (!filtered.length) { list.innerHTML = '<div class="az-cmd-empty">نتیجه‌ای پیدا نشد</div>'; return; }
    var html = '', lastGroup = '';
    for (var i = 0; i < filtered.length; i++) {
      var it = filtered[i];
      if (it.group !== lastGroup) { html += '<div class="az-cmd-group">' + escapeHtml(it.group) + '</div>'; lastGroup = it.group; }
      html += '<div class="az-cmd-item' + (i === sel ? ' sel' : '') + '" data-i="' + i + '">' +
        '<span class="az-cmd-item-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + it.icon + '</svg></span>' +
        '<span class="az-cmd-item-text"><b>' + escapeHtml(it.label) + '</b><small>' + escapeHtml(it.hint) + '</small></span></div>';
    }
    list.innerHTML = html;
    list.querySelector('.az-cmd-item.sel')?.scrollIntoView?.({ block: 'nearest' });
  }
  function filter() {
    var q = (input && input.value || '').trim().toLowerCase();
    filtered = !q ? items.slice() : items.filter(function (it) { return (it.label + ' ' + it.hint).toLowerCase().indexOf(q) >= 0; });
    if (sel >= filtered.length) sel = Math.max(0, filtered.length - 1);
    renderList();
  }
  function openPalette() {
    if (!backdrop) return; items = buildItems(); sel = 0; if (input) input.value = '';
    filtered = items.slice(); renderList(); backdrop.classList.add('open');
    setTimeout(function () { if (input) input.focus(); }, 20);
  }
  function closePalette() { backdrop?.classList.remove('open'); }
  function runSel() { var it = filtered[sel]; if (!it) return; closePalette(); setTimeout(it.run, 10); }
  if (backdrop) {
    backdrop.addEventListener('click', function (e) { if (e.target === backdrop) closePalette(); });
    input?.addEventListener('input', filter);
    list?.addEventListener('click', function (e) {
      var row = e.target.closest('.az-cmd-item'); if (!row) return;
      sel = parseInt(row.getAttribute('data-i'), 10) || 0; runSel();
    });
    document.getElementById('azCmdBtn')?.addEventListener('click', openPalette);
    document.addEventListener('keydown', function (e) {
      var open = backdrop.classList.contains('open');
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); open ? closePalette() : openPalette(); return; }
      if (!open) return;
      if (e.key === 'Escape') { e.preventDefault(); closePalette(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(filtered.length - 1, sel + 1); renderList(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); renderList(); }
      else if (e.key === 'Enter') { e.preventDefault(); runSel(); }
    });
  }
})();

// --- Node Search & Filter ---
(function () {
  var search = document.getElementById('azNodeSearch');
  var chips = document.getElementById('azNodeChips');
  var grid = document.getElementById('nodesContainer');
  if (!search || !chips || !grid) return;
  var proto = '';
  function apply() {
    var q = (search.value || '').trim().toLowerCase();
    var items = [].slice.call(grid.children).filter(function (el) { return el.nodeType === 1 && el.classList.contains('node-item-card'); });
    var shown = 0;
    for (var i = 0; i < items.length; i++) {
      var el = items[i];
      var text = (el.textContent || '').toLowerCase();
      var tokens = (el.getAttribute('data-proto') || '').toUpperCase().split(/\s+/);
      var okQ = !q || text.indexOf(q) >= 0 || tokens.join(' ').toLowerCase().indexOf(q) >= 0;
      var okP = !proto || tokens.indexOf(proto) >= 0;
      el.hidden = !(okQ && okP);
      if (okQ && okP) shown++;
    }
    var empty = document.getElementById('azNodeEmpty');
    if (empty) empty.hidden = shown > 0 || items.length === 0;
  }
  search.addEventListener('input', apply);
  chips.addEventListener('click', function (e) {
    var b = e.target.closest('.az-chipbtn'); if (!b) return;
    proto = (b.getAttribute('data-proto') || '').toUpperCase();
    chips.querySelectorAll('.az-chipbtn').forEach(function (x) { x.classList.toggle('on', x === b); });
    apply();
  });
  new MutationObserver(apply).observe(grid, { childList: true });
  document.getElementById('azNodeAntiDpi')?.addEventListener('click', function () {
    if (__bkXrayUrl) {
      window.open(__bkXrayUrl + (__bkXrayUrl.indexOf('?') >= 0 ? '&' : '?') + 'download=1', '_blank');
      showToast('پروفایل Xray ضد فیلتر باز شد', 'ok');
    } else {
      location.hash = '#/subs';
    }
  });
})();

// --- 24h Traffic Chart (Mint download + Violet upload) ---
(function () {
  var svg = document.getElementById('azChartSvg');
  var empty = document.getElementById('azChartEmpty');
  var axis = document.getElementById('azChartAxis');
  if (!svg) return;
  var W = 720, H = 160, NS = 'http://www.w3.org/2000/svg';
  var fmt = function (b) {
    b = Number(b) || 0; var u = ['B', 'KB', 'MB', 'GB', 'TB'], i = 0;
    while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }
    return (i === 0 ? b.toFixed(0) : b.toFixed(b >= 100 ? 0 : b >= 10 ? 1 : 2)) + ' ' + u[i];
  };
  var el = function (name, attrs) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) if (attrs.hasOwnProperty(k)) n.setAttribute(k, attrs[k]);
    return n;
  };
  var tip = null, hoverLine = null, state = null;

  svg.addEventListener('pointermove', function (ev) {
    if (!state || !hoverLine || !tip) return;
    var r = svg.getBoundingClientRect(); if (!r.width || !r.height) return;
    var rel = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));
    var idx = Math.max(0, Math.min(state.n - 1, Math.round(rel * (state.n - 1))));
    var p = state.view[idx];
    hoverLine.setAttribute('x1', state.x(idx)); hoverLine.setAttribute('x2', state.x(idx));
    hoverLine.setAttribute('opacity', '1');
    var when = new Date(p.t);
    var hh = String(when.getHours()).padStart(2, '0') + ':' + String(when.getMinutes()).padStart(2, '0');
    tip.innerHTML = '<div dir="ltr">' + hh + '</div><div dir="ltr"><b>' + fmt(p.down) + '</b> ↓ · <b>' + fmt(p.up) + '</b> ↑</div>';
    tip.style.left = Math.max(70, Math.min(r.width - 70, rel * r.width)) + 'px';
    tip.style.top = Math.max(24, Math.min(r.height - 16, (Math.min(state.dlTop[idx], state.ulTop[idx]) / H) * r.height)) + 'px';
    tip.classList.add('on');
  });
  svg.addEventListener('pointerleave', function () {
    if (hoverLine) hoverLine.setAttribute('opacity', '0');
    if (tip) tip.classList.remove('on');
  });

  function render(series) {
    if (!series || !Array.isArray(series.points) || series.points.length < 2) { if (empty) empty.hidden = false; return; }
    var pts = series.points, firstData = 0;
    for (var i = 0; i < pts.length; i++) {
      if ((pts[i].up || 0) + (pts[i].down || 0) > 0) { firstData = Math.max(0, i - 1); break; }
      firstData = i;
    }
    var view = pts.slice(firstData); if (view.length < 2) view = pts.slice(-2);
    var n = view.length, max = 1;
    for (var j = 0; j < n; j++) max = Math.max(max, view[j].down || 0, view[j].up || 0);
    max *= 1.15;
    var stepX = W / Math.max(1, n - 1);
    var y = function (v) { return H - (v / max) * (H - 12) - 4; };
    var x = function (i) { return i * stepX; };
    var dlTop = [], ulTop = [];
    for (var k = 0; k < n; k++) { dlTop.push(y(view[k].down || 0)); ulTop.push(y(view[k].up || 0)); }
    var linePath = function (tops) {
      var p = ''; for (var a = 0; a < n; a++) p += (a ? ' L' : 'M') + x(a).toFixed(2) + ',' + tops[a].toFixed(2);
      return p;
    };
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    [0.25, 0.5, 0.75].forEach(function (f) {
      svg.appendChild(el('line', { x1: 0, y1: (H * f).toFixed(1), x2: W, y2: (H * f).toFixed(1), stroke: 'var(--chart-grid)', 'stroke-dasharray': '4 4', 'stroke-width': '1', 'vector-effect': 'non-scaling-stroke' }));
    });
    svg.appendChild(el('path', { d: linePath(ulTop), fill: 'none', stroke: 'var(--accent-2)', 'stroke-width': '2', 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round' }));
    svg.appendChild(el('path', { d: linePath(dlTop), fill: 'none', stroke: 'var(--accent)', 'stroke-width': '2.2', 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round' }));
    hoverLine = el('line', { x1: 0, y1: 0, x2: 0, y2: H, class: 'az-chart-hover', opacity: '0' });
    svg.appendChild(hoverLine);
    if (!tip) { tip = document.createElement('div'); tip.className = 'az-chart-tip'; svg.parentNode.appendChild(tip); }
    state = { view: view, n: n, x: x, dlTop: dlTop, ulTop: ulTop };
    if (axis) {
      axis.innerHTML = [0, Math.floor((n - 1) / 2), n - 1].map(function (i) {
        var d2 = new Date(view[i].t);
        return '<span>' + faNum(String(d2.getHours()).padStart(2, '0') + ':' + String(d2.getMinutes()).padStart(2, '0')) + '</span>';
      }).join('');
    }
    azSetText('azChartMax', fmt(max / 1.15) + ' / 5m');
    if (empty) empty.hidden = true;

    var hSvg = document.getElementById('azHomeChartSvg');
    var hEmpty = document.getElementById('azHomeChartEmpty');
    if (hSvg) {
      var HW = 420, HH = 110, hsx = HW / Math.max(1, n - 1);
      var hy = function (v) { return HH - (v / max) * (HH - 12) - 4; };
      var dlL = '', ulL = '';
      for (var m = 0; m < n; m++) {
        dlL += (m === 0 ? 'M' : ' L') + (m * hsx).toFixed(1) + ',' + hy(view[m].down || 0).toFixed(1);
        ulL += (m === 0 ? 'M' : ' L') + (m * hsx).toFixed(1) + ',' + hy(view[m].up || 0).toFixed(1);
      }
      hSvg.innerHTML =
        '<line x1="0" y1="' + (HH * 0.5) + '" x2="' + HW + '" y2="' + (HH * 0.5) + '" stroke="var(--chart-grid)" stroke-dasharray="4 4" stroke-width="1" vector-effect="non-scaling-stroke"/>' +
        '<path d="' + ulL + '" fill="none" stroke="var(--accent-2)" stroke-width="1.8" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>' +
        '<path d="' + dlL + '" fill="none" stroke="var(--accent)" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>';
      if (hEmpty) hEmpty.hidden = true;
    }
  }
  window.__bkChart = render;
})();

// --- Health, System Resources, Real Tests & Live Logs View ---
(function () {
  var $ = function (id) { return document.getElementById(id); };
  if (!$('viewHealth')) return;
  var API = API_ROOT + '/api/health';
  var state = { data: null, results: null, busy: false, at: 0, logEngine: 'singbox' };

  function scoreOf(d, results) {
    if (!d) return null;
    var s = 100, w = (d.warnings || []).length;
    s -= Math.min(48, w * 12);
    var eng = (d.checks && d.checks.engines) || {};
    if (!eng.singbox) s -= 20;
    if (!eng.modernSingBox) s -= 8;
    if (d.checks && d.checks.host && d.checks.host.local) s -= 10;
    if (d.checks && d.checks.cert && d.checks.cert.daysLeft <= 7) s -= 6;
    s = Math.max(0, Math.min(100, s));
    var tested = (results || []).filter(function (r) { return !r.skipped; });
    if (tested.length) {
      var ok = tested.filter(function (r) { return r.ok; }).length;
      s = Math.round(s * 0.6 + (ok / tested.length) * 40);
    }
    return Math.max(0, Math.min(100, s));
  }
  function paintScore(score) {
    var ring = $('azhRing'), num = $('azhScoreNum');
    if (score == null) { azSetText('azhScoreNum', '—'); return; }
    if (num) num.textContent = faNum(score);
    if (ring) {
      var C = 2 * Math.PI * 52;
      ring.style.strokeDasharray = C.toFixed(2);
      ring.style.strokeDashoffset = (C * (1 - score / 100)).toFixed(2);
    }
    var card = document.querySelector('.azh-score');
    if (card) { card.classList.toggle('is-warn', score < 80 && score >= 55); card.classList.toggle('is-bad', score < 55); }
    azSetText('azNavHealth', faNum(score));
  }
  function fact(label, value, tone, ltr) {
    return '<div class="azh-fact"' + (tone ? ' data-tone="' + tone + '"' : '') + '>' +
      '<span class="azh-fact-k">' + escapeHtml(label) + '</span>' +
      '<b class="azh-fact-v"' + (ltr ? ' dir="ltr"' : '') + '>' + escapeHtml(value) + '</b></div>';
  }
  function renderFacts(d) {
    var box = $('azhFacts'); if (!box || !d) return;
    var c = d.checks || {}, eng = c.engines || {}, q = d.quality || {}, cert = c.cert;
    var html = '';
    html += fact('موتور sing-box', eng.singbox ? ('v' + (eng.singboxVersion || '?')) : 'اجرا نشده', eng.singbox ? 'ok' : 'bad', true);
    html += fact('موتور Xray', eng.xray ? ('v' + (eng.xrayVersion || '?')) : 'غیرفعال', eng.xray ? 'ok' : 'idle', true);
    html += fact('کانفیگ‌های خروجی', faNum(q.total || 0) + ' کل (' + faNum(q.reality || 0) + ' Reality)', 'ok');
    html += fact('نقاط Reality', faNum((d.reality || []).length), 'ok');
    html += fact('DNS سرور', c.dns && c.dns.system && c.dns.system.ok ? (c.dns.system.ms + ' ms') : 'خطا', c.dns && c.dns.system && c.dns.system.ok ? 'ok' : 'bad', true);
    if (cert) html += fact('گواهی TLS', faNum(cert.daysLeft) + ' روز', cert.daysLeft <= 7 ? 'warn' : 'ok');
    html += fact('پورت عمومی', String(c.publicPort || '—'), 'idle', true);
    box.innerHTML = html;
  }
  function renderSystem(sys) {
    var box = $('azhSystem'); if (!box || !sys) return;
    var pct = sys.mem ? Math.min(100, Math.max(0, sys.mem.pct || 0)) : 0;
    var memTone = pct >= 85 ? 'bad' : (pct >= 70 ? 'warn' : 'ok');
    var loads = Array.isArray(sys.loadAvg) ? sys.loadAvg : (Array.isArray(sys.load) ? sys.load : []);
    var loadStr = loads.length ? (' · Load: ' + Number(loads[0] || 0).toFixed(2)) : '';
    box.innerHTML =
      '<div class="az-sys-card">' +
        '<div class="az-sys-top"><span>مصرف رم سرور</span><b>' + faNum(pct) + '٪</b></div>' +
        '<div class="az-sys-bar ' + memTone + '"><i style="width:' + pct + '%"></i></div>' +
        '<small>' + bkFmtBytes(sys.mem ? sys.mem.used : 0) + ' از ' + bkFmtBytes(sys.mem ? sys.mem.total : 0) + '</small>' +
      '</div>' +
      '<div class="az-sys-card">' +
        '<div class="az-sys-top"><span>پردازنده و حافظه پنل</span><bdi dir="ltr"><b>' + (sys.cpuCount || 1) + ' vCPU</b></bdi></div>' +
        '<small dir="ltr">Heap: ' + azFmtRate(sys.proc ? sys.proc.heapUsed : 0) + ' · RSS: ' + azFmtRate(sys.proc ? sys.proc.rss : 0) + loadStr + '</small>' +
      '</div>' +
      '<div class="az-sys-card">' +
        '<div class="az-sys-top"><span>محیط اجرا</span><bdi dir="ltr"><b>' + escapeHtml(sys.nodeVersion || '') + '</b></bdi></div>' +
        '<small><bdi dir="ltr">' + escapeHtml((sys.platform || '') + ' / ' + (sys.arch || '')) + '</bdi> · آپ‌تایم: ' + bkFmtUptime(sys.uptimeSec) + '</small>' +
      '</div>';
  }
  function renderWarnings(d) {
    var box = $('azhWarn'); if (!box) return;
    var list = (d && d.warnings) || [], advice = (d && d.advisories) || [];
    if (!list.length && !advice.length) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    var html = '';
    if (list.length) html += '<div class="azh-warn-head">' + faNum(list.length) + ' مورد نیازمند توجه</div><ul>' + list.map(function (w) { return '<li>' + escapeHtml(w) + '</li>'; }).join('') + '</ul>';
    if (advice.length) html += '<div class="azh-advice-head">پیشنهاد بهینه‌سازی</div><ul>' + advice.map(function (w) { return '<li>' + escapeHtml(w) + '</li>'; }).join('') + '</ul>';
    box.innerHTML = html;
  }
  function isBenignLogLine(text) {
    return /is deprecated|Please migrate|transport\/internet\/splithttp:\s*failed to serve HTTP for XHTTP\s*>\s*http:\s*Server closed|inbound\/vless\[vless-reality-in(?:-\d+)?\]:\s*process connection from 127\.0\.0\.1:\d+:\s*(?:EOF|connection reset by peer|TLS handshake:\s*REALITY:\s*processed invalid connection)/i.test(String(text || ''));
  }
  function renderEngineErrors(d) {
    var box = $('azhEngineErrors'); if (!box) return;
    var ee = (d && d.checks && d.checks.engineErrors) || {};
    var items = [];
    (ee.singbox || []).slice(-4).forEach(function (l) { items.push({ eng: 'sing-box', text: l }); });
    (ee.xray || []).slice(-4).forEach(function (l) { items.push({ eng: 'xray', text: l }); });
    items = items.filter(function (it) { return !isBenignLogLine(it.text); });
    if (!items.length) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    box.innerHTML = '<div class="azh-errors-head"><b>آخرین خطاهای موتورها</b><small style="color:var(--text-muted)">خطوط عادی ری‌لود فیلتر شده‌اند</small></div>' +
      items.slice(-5).map(function (it) {
        return '<div class="azh-err-line"><span class="azh-err-eng" data-eng="' + escapeHtml(it.eng) + '">' + escapeHtml(it.eng) + '</span><code dir="ltr">' + escapeHtml(String(it.text).slice(0, 260)) + '</code></div>';
      }).join('');
  }
  function pill(ok, text) {
    var p = $('azhPill'); if (!p) return;
    var dot = p.querySelector('.az-dot');
    if (dot) { dot.classList.toggle('ok', !!ok); dot.classList.toggle('bad', !ok); dot.classList.remove('idle'); }
    azSetText('azhPillText', text);
  }
  function renderRows(results) {
    var body = $('azhRows'); if (!body) return;
    if (!results || !results.length) { body.innerHTML = '<tr><td colspan="4" class="azh-empty">هنوز تستی اجرا نشده است.</td></tr>'; return; }
    body.innerHTML = results.map(function (r) {
      var skip = !!r.skipped, ok = !!r.ok;
      var ms = ok ? (r.ms + ' ms') : '—';
      var tone = skip ? 'idle' : (ok ? (r.ms < 400 ? 'ok' : r.ms < 900 ? 'warn' : 'bad') : 'bad');
      var badge = skip
        ? '<span class="azh-state skip">رد شده</span>'
        : (ok ? '<span class="azh-state ok">متصل</span>' : '<span class="azh-state bad">' + escapeHtml(String(r.error || 'ناموفق').slice(0, 42)) + '</span>');
      return '<tr>' +
        '<td><bdi dir="auto">' + escapeHtml(String(r.name || '').replace(/^.*?-\s*/, '')) + '</bdi></td>' +
        '<td><span class="azh-proto">' + escapeHtml(r.type || '') + '</span></td>' +
        '<td dir="ltr"><span class="azh-ms" data-tone="' + tone + '">' + ms + '</span></td>' +
        '<td>' + badge + '</td></tr>';
    }).join('');
  }
  function renderFoot() {
    var box = $('azhFoot'); if (!box) return;
    var bits = [];
    if (state.at) bits.push('آخرین تست: ' + new Date(state.at).toLocaleTimeString('fa-IR'));
    var tested = (state.results || []).filter(function (r) { return !r.skipped; });
    if (tested.length) bits.push(faNum(tested.filter(function (r) { return r.ok; }).length) + ' از ' + faNum(tested.length) + ' کانفیگ متصل');
    box.textContent = bits.join(' · ');
  }
  async function loadSystem() {
    try { var s = await bkFetchJson(API_ROOT + '/api/system'); if (s && s.system) renderSystem(s.system); } catch (_) {}
  }
  var lastLogLines = [], logLevel = 'all';
  function paintLogs() {
    var box = $('azLogBox'); if (!box) return;
    azSetText('azLogTitle', state.logEngine === 'xray' ? 'xray.log' : 'sing-box.log');
    if (!lastLogLines.length) { box.textContent = 'فایل لاگ ' + state.logEngine + ' خالی است.'; return; }
    var filtered = lastLogLines.filter(function (line) {
      if (logLevel === 'err') return /FATAL|ERROR|panic|failed/i.test(line) && !isBenignLogLine(line);
      if (logLevel === 'warn') return /WARN|FATAL|ERROR|panic|failed/i.test(line) && !isBenignLogLine(line);
      return true;
    });
    if (!filtered.length) { box.textContent = 'موردی با این فیلتر پیدا نشد.'; return; }
    box.innerHTML = filtered.map(function (line) {
      var cls = (!isBenignLogLine(line) && /FATAL|ERROR|panic|failed/i.test(line)) ? 'err' : ((!isBenignLogLine(line) && /WARN/i.test(line)) ? 'warn' : (/INFO/i.test(line) ? 'info' : ''));
      return cls ? '<span class="' + cls + '">' + escapeHtml(line) + '</span>' : escapeHtml(line);
    }).join('\n');
    box.scrollTop = box.scrollHeight;
  }
  async function loadLogs() {
    var box = $('azLogBox'); if (!box) return;
    try {
      var d = await bkFetchJson(API_ROOT + '/api/logs?lines=180');
      var rec = d && d[state.logEngine];
      lastLogLines = (rec && rec.exists && Array.isArray(rec.lines)) ? rec.lines : [];
      paintLogs();
    } catch (err) { box.textContent = 'خطا در خواندن لاگ: ' + (err.message || ''); }
  }
  $('azLogLevel')?.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-lvl]'); if (!b) return;
    logLevel = b.getAttribute('data-lvl') || 'all';
    document.querySelectorAll('#azLogLevel button').forEach(function (x) { x.classList.toggle('on', x === b); });
    paintLogs();
  });
  $('azLogCopy')?.addEventListener('click', function () {
    if (!lastLogLines.length) { showToast('لاگی برای کپی نیست', 'warn'); return; }
    copyTextToClipboard(lastLogLines.join('\n'), 'لاگ کپی شد');
  });
  $('azLogDownload')?.addEventListener('click', function () {
    if (!lastLogLines.length) { showToast('لاگی برای دانلود نیست', 'warn'); return; }
    var blob = new Blob([lastLogLines.join('\n')], { type: 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (state.logEngine === 'xray' ? 'xray' : 'sing-box') + '.log';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    showToast('فایل لاگ دانلود شد', 'ok');
  });
  async function load() {
    try {
      var d = await bkFetchJson(API);
      state.data = d;
      if (Array.isArray(d.results) && d.results.length && !state.results) {
        state.results = d.results; state.at = d.probeAt || Date.now();
        renderRows(state.results); renderFoot();
      }
      renderFacts(d); renderWarnings(d); renderEngineErrors(d); paintScore(scoreOf(d, state.results));
      pill(!!d.ok, d.ok ? 'همه‌چیز سالم است' : 'نیازمند توجه');
    } catch (_) { pill(false, 'اتصال به سرور برقرار نشد'); paintScore(0); }
    loadSystem();
  }
  async function runTests() {
    if (state.busy) return; state.busy = true;
    var btn = $('azhRun'); if (btn) { btn.disabled = true; btn.classList.add('is-loading'); }
    var body = $('azhRows'); if (body) body.innerHTML = '<tr><td colspan="4" class="azh-empty"><span class="az-skel"></span></td></tr>';
    try {
      var d = await bkFetchJson(API + '/test', { method: 'POST', body: {} });
      state.results = d.results || []; state.at = d.at || Date.now();
      renderRows(state.results); renderFoot(); paintScore(scoreOf(state.data, state.results));
      var tested = state.results.filter(function (x) { return !x.skipped; });
      var ok = tested.filter(function (x) { return x.ok; }).length;
      showToast(faNum(ok) + ' از ' + faNum(tested.length) + ' کانفیگ متصل شد', ok === tested.length && tested.length > 0 ? 'ok' : 'warn');
      if (window.__bkReloadGate) window.__bkReloadGate();
    } catch (err) {
      if (body) body.innerHTML = '<tr><td colspan="4" class="azh-empty">تست انجام نشد؛ دوباره تلاش کنید.</td></tr>';
      showToast(err.message || 'تست ناموفق بود', 'bad');
    }
    state.busy = false; if (btn) { btn.disabled = false; btn.classList.remove('is-loading'); }
  }
  $('azhRun')?.addEventListener('click', runTests);
  $('azhRefresh')?.addEventListener('click', function () { load(); loadLogs(); });
  $('azhRestartBtn')?.addEventListener('click', async function () {
    var b = $('azhRestartBtn'); b.disabled = true;
    try { await bkFetchJson(API_ROOT + '/api/engines/restart', { method: 'POST', body: {} }); showToast('موتورها مجدداً بارگذاری شدند', 'ok'); load(); }
    catch (err) { showToast(err.message || 'خطا', 'bad'); }
    b.disabled = false;
  });
  $('azLogEngine')?.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-log]'); if (!b) return;
    state.logEngine = b.getAttribute('data-log');
    document.querySelectorAll('#azLogEngine button').forEach(function (x) { x.classList.toggle('on', x === b); });
    loadLogs();
  });
  $('azLogRefresh')?.addEventListener('click', loadLogs);
  window.addEventListener('hashchange', function () { if (/health|quality|status|logs/.test(window.location.hash)) { load(); loadLogs(); } });
  (function schedule() {
    setTimeout(async function () {
      if ($('viewHealth').classList.contains('active') && document.visibilityState === 'visible') await load();
      schedule();
    }, 30000);
  })();
  load();
})();

// --- Updates Modal (Panel self-update + sing-box / Xray-core updates) ---
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var btn = $('azUpdatesBtn');
  var modal = $('updatesModal');
  if (!btn || !modal) return;
  var dot = $('azUpdatesDot');
  var body = $('updatesModalBody');
  var lastMeta = $('updatesLastMeta');
  var checkBtn = $('updatesCheckBtn');
  var closeBtn = $('updatesCloseBtn');
  var cancelBtn = $('updatesDoneBtn');
  var API = API_ROOT + '/api/updates';
  var pollTimer = null;
  var lastData = null;
  var lastFocus = null;
  var wasRestarting = false;

  function fmtTime(ts) {
    if (!ts) return 'بررسی نشده';
    try { return new Date(ts).toLocaleString('fa-IR', { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' }); }
    catch (_) { return '—'; }
  }

  function renderCoreCard(c) {
    var hasUpd = !!c.updateAvailable;
    var badge = !c.exists
      ? '<span class="az-badge">نصب نشده</span>'
      : (hasUpd
        ? '<span class="az-badge ok"><span class="az-dot ok" aria-hidden="true"></span>نسخه جدید موجود</span>'
        : '<span class="az-badge"><span class="az-dot idle" aria-hidden="true"></span>به‌روز</span>');
    var instVer = c.installed ? ('v' + escapeHtml(c.installed)) : '—';
    var latVer = c.latestStable ? ('v' + escapeHtml(c.latestStable)) : '—';
    var dis = lastData && lastData.busy ? ' disabled' : '';
    return '<div class="az-upd-card">' +
      '<div class="az-upd-card-top">' +
        '<div class="az-upd-info"><b><bdi dir="ltr">' + escapeHtml(c.label) + '</bdi></b><small>' + escapeHtml(c.desc || '') + '</small></div>' +
        badge +
      '</div>' +
      '<div class="az-upd-vers">' +
        '<span>فعلی: <code dir="ltr">' + instVer + '</code></span>' +
        '<span>آخرین پایدار: <code dir="ltr">' + latVer + '</code></span>' +
      '</div>' +
      '<div class="az-upd-actions">' +
        (hasUpd && c.latestStable
          ? '<button type="button" class="az-btn az-btn--secondary az-btn--sm" data-upd-core="' + escapeHtml(c.id) + '" data-upd-ver="' + escapeHtml(c.latestStable) + '"' + dis + '>بروزرسانی هسته</button>'
          : '') +
        (c.latestNotesUrl
          ? '<a class="az-btn az-btn--ghost az-btn--sm" href="' + escapeHtml(c.latestNotesUrl) + '" target="_blank" rel="noopener">تغییرات در GitHub</a>'
          : '') +
      '</div>' +
    '</div>';
  }

  function render(d) {
    lastData = d;
    if (dot) dot.hidden = !d.hasUpdate;
    if (lastMeta) lastMeta.textContent = 'آخرین بررسی: ' + fmtTime(d.lastCheckAt);
    var p = d.panel || {};
    var prog = p.progress || {};
    var busyAll = !!d.busy;

    var pBadge = p.updateAvailable
      ? '<span class="az-badge ok"><span class="az-dot ok" aria-hidden="true"></span>نسخه جدید موجود</span>'
      : '<span class="az-badge"><span class="az-dot idle" aria-hidden="true"></span>به‌روز</span>';

    var panelStatusHtml = '';
    if (prog.active || (prog.step && prog.step !== 'idle' && prog.step !== 'done' && prog.step !== 'failed')) {
      panelStatusHtml = '<div class="az-upd-progress"><span>' + escapeHtml(prog.message || 'در حال انجام عملیات…') + '</span></div>';
    } else if (prog.step === 'failed' && prog.error) {
      panelStatusHtml = '<div class="az-upd-msg bad">' + escapeHtml(prog.error) + '</div>';
    } else if (p.lastResult && p.lastResult.message) {
      panelStatusHtml = '<div class="az-upd-msg ' + (p.lastResult.ok ? 'ok' : 'bad') + '">' + escapeHtml(p.lastResult.message) + '</div>';
    }
    if (d.lastCheckError) {
      panelStatusHtml += '<div class="az-upd-msg bad">' + escapeHtml(d.lastCheckError) + '</div>';
    }

    var canInstallPanel = !!(p.updateAvailable && p.hasAsset);
    var noAssetNote = (p.updateAvailable && !p.hasAsset)
      ? '<div class="az-upd-msg">نسخه جدید شناسایی شد، اما آرشیو نصبی رسمی (<bdi dir="ltr">.tar.gz + .sha256</bdi>) در آن ریلیز پیدا نشد.</div>'
      : '';

    var coreProg = (d.coresProgress && d.coresProgress.active)
      ? '<div class="az-upd-progress"><span><bdi dir="ltr">' + escapeHtml(d.coresProgress.core || '') + '</bdi>: ' + escapeHtml(d.coresProgress.message || 'در حال بروزرسانی…') + '</span></div>'
      : (d.coresProgress && d.coresProgress.step === 'failed' && d.coresProgress.error
        ? '<div class="az-upd-msg bad">' + escapeHtml(d.coresProgress.error) + '</div>'
        : (d.coresProgress && d.coresProgress.step === 'done' && d.coresProgress.message
          ? '<div class="az-upd-msg ok">' + escapeHtml(d.coresProgress.message) + '</div>'
          : ''));

    body.innerHTML =
      '<div class="az-upd-section">' +
        '<div class="az-upd-section-title">پنل مدیریت</div>' +
        '<div class="az-upd-card">' +
          '<div class="az-upd-card-top">' +
            '<div class="az-upd-info"><b>AZ Panel</b><small>دانلود از GitHub Releases با بررسی SHA-256، بکاپ خودکار و بازگشت در صورت خطا</small></div>' +
            pBadge +
          '</div>' +
          '<div class="az-upd-vers">' +
            '<span>فعلی: <code dir="ltr">v' + escapeHtml(p.installed || '—') + '</code></span>' +
            '<span>آخرین پایدار: <code dir="ltr">' + (p.latest ? ('v' + escapeHtml(p.latest)) : '—') + '</code></span>' +
          '</div>' +
          panelStatusHtml +
          noAssetNote +
          '<label class="az-switch-card">' +
            '<span><b>بروزرسانی خودکار پنل</b><small>هر ۶ ساعت نسخه‌های پایدار را بررسی و پس از تأیید SHA-256 نصب و ری‌استارت می‌کند</small></span>' +
            '<input type="checkbox" id="updatesPanelAuto"' + (p.autoUpdate ? ' checked' : '') + (busyAll ? ' disabled' : '') + '><i></i>' +
          '</label>' +
          '<div class="az-upd-actions">' +
            (canInstallPanel
              ? '<button type="button" class="az-btn az-btn--primary az-btn--sm" id="updatesInstallPanelBtn"' + (busyAll ? ' disabled' : '') + '>دانلود و نصب <bdi dir="ltr">v' + escapeHtml(p.latest) + '</bdi></button>'
              : '') +
            (p.notesUrl
              ? '<a class="az-btn az-btn--ghost az-btn--sm" href="' + escapeHtml(p.notesUrl) + '" target="_blank" rel="noopener">تغییرات در GitHub</a>'
              : '') +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="az-upd-section">' +
        '<div class="az-upd-section-title">هسته‌های پروکسی</div>' +
        coreProg +
        (d.cores || []).map(renderCoreCard).join('') +
      '</div>';

    if (busyAll || (prog && prog.active)) startPoll();
    else stopPoll();
  }

  async function loadStatus() {
    try {
      var d = await bkFetchJson(API);
      if (d && d.ok) {
        if (wasRestarting) {
          wasRestarting = false;
          showToast('پنل با موفقیت راه‌اندازی مجدد شد', 'ok');
          setTimeout(function () { location.reload(); }, 900);
          return;
        }
        render(d);
      }
    } catch (_) {
      if (wasRestarting && modal.classList.contains('open')) {
        body.innerHTML = '<div class="az-upd-progress"><span>در حال راه‌اندازی مجدد پنل و برقراری اتصال…</span></div>';
      }
    }
  }

  function startPoll() {
    if (pollTimer) return;
    pollTimer = setInterval(loadStatus, 1400);
  }
  function stopPoll() {
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
  }

  function openModal() {
    lastFocus = document.activeElement;
    modal.classList.add('open');
    loadStatus();
    setTimeout(function () { closeBtn?.focus(); }, 20);
  }
  function closeModal() {
    modal.classList.remove('open');
    if (!wasRestarting) stopPoll();
    if (lastFocus && typeof lastFocus.focus === 'function') { try { lastFocus.focus(); } catch (_) {} }
  }

  btn.addEventListener('click', openModal);
  closeBtn?.addEventListener('click', closeModal);
  cancelBtn?.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  modal.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeModal(); return; }
    azTrapFocus(modal, e);
  });

  checkBtn?.addEventListener('click', async function () {
    checkBtn.disabled = true; checkBtn.classList.add('is-loading');
    try {
      var d = await bkFetchJson(API + '/check', { method: 'POST', body: {} });
      if (d && d.ok) {
        render(d);
        showToast(d.hasUpdate ? 'نسخه جدید یافت شد' : 'پنل و هسته‌ها به‌روز هستند', d.hasUpdate ? 'ok' : 'info');
      }
    } catch (err) {
      showToast(err.message || 'بررسی بروزرسانی ناموفق بود', 'bad');
    }
    checkBtn.disabled = false; checkBtn.classList.remove('is-loading');
  });

  body?.addEventListener('change', async function (e) {
    if (e.target && e.target.id === 'updatesPanelAuto') {
      var on = !!e.target.checked;
      try {
        var d = await bkFetchJson(API + '/panel/settings', { method: 'POST', body: { autoUpdate: on } });
        if (d && d.ok) showToast(on ? 'بروزرسانی خودکار پنل فعال شد' : 'بروزرسانی خودکار پنل غیرفعال شد', 'ok');
      } catch (err) {
        e.target.checked = !on;
        showToast(err.message || 'ذخیره تنظیمات ناموفق بود', 'bad');
      }
    }
  });

  body?.addEventListener('click', async function (e) {
    var pb = e.target.closest('#updatesInstallPanelBtn');
    if (pb) {
      var ver = lastData && lastData.panel ? lastData.panel.latest : '';
      if (!(await azConfirm({ title: 'بروزرسانی پنل به نسخه v' + ver, message: 'نسخه جدید از GitHub دریافت و پس از تأیید SHA-256 و بکاپ فایل‌های برنامه نصب می‌شود. داده‌های کاربران حفظ می‌شوند و پنل یک‌بار ری‌استارت می‌شود.', okText: 'دانلود و نصب', danger: false }))) return;
      pb.disabled = true;
      try {
        await bkFetchJson(API + '/panel', { method: 'POST', body: {} });
        wasRestarting = true;
        showToast('دانلود و نصب نسخه جدید آغاز شد', 'info');
        startPoll();
        loadStatus();
      } catch (err) {
        pb.disabled = false;
        showToast(err.message || 'شروع بروزرسانی ناموفق بود', 'bad');
      }
      return;
    }
    var cb = e.target.closest('button[data-upd-core]');
    if (cb) {
      var core = cb.getAttribute('data-upd-core');
      var cver = cb.getAttribute('data-upd-ver');
      if (!(await azConfirm({ title: 'بروزرسانی ' + core, message: 'نسخه ' + cver + ' از GitHub دریافت، با SHA-256 بررسی و با کانفیگ فعلی تست می‌شود. در صورت خطا نسخه قبلی بازگردانده خواهد شد.', okText: 'بروزرسانی هسته', danger: false }))) return;
      cb.disabled = true;
      try {
        await bkFetchJson(API_ROOT + '/api/cores/install', { method: 'POST', body: { core: core, version: cver } });
        showToast('بروزرسانی ' + core + ' آغاز شد', 'info');
        startPoll();
        loadStatus();
      } catch (err) {
        cb.disabled = false;
        showToast(err.message || 'شروع بروزرسانی هسته ناموفق بود', 'bad');
      }
    }
  });

  loadStatus();
  setInterval(function () { if (document.visibilityState === 'visible') loadStatus(); }, 15 * 60 * 1000);
})();
