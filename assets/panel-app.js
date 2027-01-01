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
  if (window.__azLang && window.__azLang() === 'en') return String(x == null ? '' : x);
  return String(x == null ? '' : x).replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
}
function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}
function azPct(n) {
  return faNum(n) + ((window.__azLang && window.__azLang() === 'en') ? '%' : '٪');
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
  const isEn = !!(window.__azLang && window.__azLang() === 'en');
  const u = isEn ? ['B', 'KB', 'MB', 'GB', 'TB'] : ['بایت', 'کیلوبایت', 'مگابایت', 'گیگابایت', 'ترابایت'];
  let i = 0;
  while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }
  const n = i === 0 ? b.toFixed(0) : b.toFixed(b >= 100 ? 0 : b >= 10 ? 1 : 2);
  return faNum(n) + ' ' + u[i];
}
function bkFmtUptime(sec) {
  sec = Math.max(0, Math.floor(Number(sec) || 0));
  const isEn = !!(window.__azLang && window.__azLang() === 'en');
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (isEn) {
    if (d > 0) return d + 'd' + (h ? ' ' + h + 'h' : '');
    if (h > 0) return h + 'h' + (m ? ' ' + m + 'm' : '');
    if (m > 0) return m + 'm';
    return s + 's';
  }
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
  const tFn = (window.__azI18n && window.__azI18n.t) ? window.__azI18n.t : (s) => s;
  const shownText = tFn(text == null ? '' : String(text));
  const shownTitle = title ? tFn(String(title)) : '';
  const el = document.createElement('div');
  el.className = 'az-toast az-toast--' + kind;
  el.setAttribute('role', kind === 'bad' ? 'alert' : 'status');
  el.innerHTML =
    '<span class="az-toast-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[kind] || ICONS.info) + '</svg></span>' +
    '<span class="az-toast-text">' + (shownTitle ? '<b>' + escapeHtml(shownTitle) + '</b>' : '') + '<small>' + escapeHtml(shownText) + '</small></span>';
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

// --- Body scroll lock helper for stacked modals/drawers ---
function azSyncBodyLock() {
  const locked = !!document.querySelector(
    '.az-modal-backdrop.open, .cinema-modal-backdrop.active, .az-drawer-backdrop.open, #azCmdBackdrop.open'
  );
  document.body.classList.toggle('az-modal-open', locked);
}
window.azSyncBodyLock = azSyncBodyLock;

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
    azSyncBodyLock();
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
    const tFn = (window.__azI18n && window.__azI18n.t) ? window.__azI18n.t : (s) => s;
    if (titleEl) titleEl.textContent = tFn(o.title || 'تأیید عملیات');
    if (descEl) descEl.textContent = tFn(o.message || '');
    if (okBtn) {
      okBtn.textContent = tFn(o.okText || 'تأیید');
      okBtn.className = 'az-btn ' + (o.danger === false ? 'az-btn--primary' : 'az-btn--danger');
    }
    if (cancelBtn) cancelBtn.textContent = tFn(o.cancelText || 'انصراف');
    modal.classList.add('open');
    azSyncBodyLock();
    setTimeout(() => { (o.danger === false ? okBtn : cancelBtn)?.focus(); }, 20);
    return new Promise((resolve) => { resolver = resolve; });
  };
})();
window.azConfirm = azConfirm;

// --- Close / Open Portaled Dropdown Menus (fixes .az-card backdrop-filter containing block offset) ---
const __azPortaledMenus = [];
function azCloseAllMenus(except) {
  for (let i = __azPortaledMenus.length - 1; i >= 0; i--) {
    const rec = __azPortaledMenus[i];
    if (rec.menu === except) continue;
    __azPortaledMenus.splice(i, 1);
    const m = rec.menu;
    m.classList.remove('open', 'is-portaled', 'is-flipped');
    m.style.position = '';
    m.style.top = '';
    m.style.bottom = '';
    m.style.left = '';
    m.style.right = '';
    m.style.insetInlineStart = '';
    m.style.insetInlineEnd = '';
    m.style.maxHeight = '';
    m.style.overflowY = '';
    m.style.visibility = '';
    if (rec.onClick) m.removeEventListener('click', rec.onClick);
    if (rec.parent && rec.parent.isConnected) {
      if (rec.next && rec.next.parentNode === rec.parent) rec.parent.insertBefore(m, rec.next);
      else rec.parent.appendChild(m);
    } else if (m.parentNode === document.body) {
      m.remove();
    }
    if (rec.btn && rec.btn.isConnected) rec.btn.setAttribute('aria-expanded', 'false');
  }
  document.querySelectorAll('.az-menu.open').forEach((m) => {
    if (m === except) return;
    m.classList.remove('open', 'is-portaled', 'is-flipped');
    m.style.position = '';
    m.style.top = '';
    m.style.bottom = '';
    m.style.left = '';
    m.style.right = '';
    m.style.insetInlineStart = '';
    m.style.insetInlineEnd = '';
    m.style.maxHeight = '';
    m.style.overflowY = '';
    const btn = document.querySelector('[aria-controls="' + m.id + '"]');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  });
}
function azOpenMenu(btn, menu, onClick) {
  if (!btn || !menu) return;
  const wasOpen = menu.classList.contains('open');
  azCloseAllMenus();
  if (wasOpen) return;
  const rec = { menu, parent: menu.parentNode, next: menu.nextSibling, btn, onClick: onClick || null };
  __azPortaledMenus.push(rec);
  if (onClick) menu.addEventListener('click', onClick);
  menu.style.visibility = 'hidden';
  menu.style.position = 'fixed';
  menu.style.right = 'auto';
  menu.style.insetInlineStart = 'auto';
  menu.style.insetInlineEnd = 'auto';
  menu.style.maxHeight = Math.max(160, window.innerHeight - 24) + 'px';
  menu.style.overflowY = 'auto';
  menu.classList.add('is-portaled', 'open');
  document.body.appendChild(menu);
  btn.setAttribute('aria-expanded', 'true');

  const br = btn.getBoundingClientRect();
  const mr = menu.getBoundingClientRect();
  const mw = mr.width || 210;
  const mh = mr.height || 260;
  const isLtr = document.documentElement.getAttribute('dir') === 'ltr';
  const desiredLeft = isLtr ? (br.right - mw) : br.left;
  const left = Math.max(12, Math.min(desiredLeft, window.innerWidth - mw - 12));
  menu.style.left = Math.round(left) + 'px';

  const spaceBelow = window.innerHeight - br.bottom - 12;
  if (spaceBelow < mh && br.top > spaceBelow) {
    menu.classList.add('is-flipped');
    menu.style.top = 'auto';
    menu.style.bottom = Math.round(Math.max(12, window.innerHeight - br.top + 6)) + 'px';
  } else {
    menu.classList.remove('is-flipped');
    menu.style.bottom = 'auto';
    menu.style.top = Math.round(Math.max(12, Math.min(br.bottom + 6, window.innerHeight - mh - 12))) + 'px';
  }
  menu.style.visibility = '';
}
window.azOpenMenu = azOpenMenu;
window.azCloseAllMenus = azCloseAllMenus;
document.addEventListener('click', (e) => {
  if (!e.target.closest('.az-menu-wrap, .az-menu.is-portaled')) azCloseAllMenus();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') azCloseAllMenus();
});
window.addEventListener('scroll', (e) => {
  if (e.target && e.target.classList && e.target.classList.contains('az-menu')) return;
  if (document.querySelector('.az-menu.open')) azCloseAllMenus();
}, { passive: true, capture: true });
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
  const copiedLbl = window.__azT ? window.__azT('کپی شد', 'Copied') : 'کپی شد';
  if (sp) sp.textContent = copiedLbl; else btn.textContent = copiedLbl;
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
  const tFn = (window.__azI18n && window.__azI18n.t) ? window.__azI18n.t : (s) => s;
  if (titleEl) titleEl.textContent = tFn(title || 'اسکن کد QR');
  const svg = (window.BkQr && typeof window.BkQr.toSvg === 'function')
    ? window.BkQr.toSvg(text, 240, '#08080A', '#FFFFFF') : '';
  if (svg) {
    wrapper.innerHTML = svg;
  } else {
    wrapper.innerHTML = '<div style="padding:16px;font-size:13px;color:var(--danger);text-align:center">' + escapeHtml(tFn('متن برای تولید کد QR طولانی است.')) + '</div>';
  }
  modal.classList.add('active');
  azSyncBodyLock();
  setTimeout(() => document.getElementById('qrCloseBtn')?.focus(), 20);
}
function closeQr() { document.getElementById('qrModal')?.classList.remove('active'); azSyncBodyLock(); }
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

// --- PasarGuard Theme Customizer Engine (persisted per-browser, zero backend dependency) ---
window.__azTheme = (function () {
  const KEY = 'az.pg.theme.v42';
  const DEFAULTS = { mode: 'dark', base: 'default', accent: 'default', style: 'maia', surface: 'elevated', density: 'spacious', radius: '0.75rem' };
  const STYLES = {
    vega: { label: 'Vega', desc: 'متعادل، خوانا و ظریف', surface: 'subtle', density: 'comfortable', radius: '0.5rem' },
    nova: { label: 'Nova', desc: 'فشرده، تخت و سریع', surface: 'flat', density: 'compact', radius: '0.3rem' },
    maia: { label: 'Maia', desc: 'باز، برجسته و نرم', surface: 'elevated', density: 'spacious', radius: '0.75rem' },
    lyra: { label: 'Lyra', desc: 'فشرده با گوشه‌های تیز', surface: 'flat', density: 'compact', radius: '0' }
  };
  const BASES = [
    { id: 'default', label: 'Neutral', hex: '#4F6D8C' },
    { id: 'zinc', label: 'Zinc', hex: '#71717A' },
    { id: 'slate', label: 'Slate', hex: '#64748B' },
    { id: 'stone', label: 'Stone', hex: '#78716C' },
    { id: 'gray', label: 'Gray', hex: '#6B7280' },
    { id: 'mauve', label: 'Mauve', hex: '#8B7D9A' },
    { id: 'olive', label: 'Olive', hex: '#7D8A6F' },
    { id: 'mist', label: 'Mist', hex: '#6B8A9A' }
  ];
  const ACCENTS = [
    { id: 'default', label: 'سبز نعنایی', hex: '#3DF5A7' },
    { id: 'steel', label: 'آبی فولادی', hex: '#527FC0' },
    { id: 'inverse', label: 'مونوکروم', hex: '#E4E4E7' },
    { id: 'green', label: 'سبز', hex: '#22C55E' },
    { id: 'teal', label: 'سبزآبی', hex: '#14B8A6' },
    { id: 'cyan', label: 'فیروزه‌ای', hex: '#06B6D4' },
    { id: 'blue', label: 'آبی', hex: '#3B82F6' },
    { id: 'indigo', label: 'نیلی', hex: '#6366F1' },
    { id: 'violet', label: 'بنفش', hex: '#7C3AED' },
    { id: 'pink', label: 'صورتی', hex: '#EC4899' },
    { id: 'rose', label: 'رز', hex: '#F43F5E' },
    { id: 'red', label: 'قرمز', hex: '#EF4444' },
    { id: 'orange', label: 'نارنجی', hex: '#F97316' },
    { id: 'amber', label: 'کهربایی', hex: '#F59E0B' },
    { id: 'yellow', label: 'زرد', hex: '#EAB308' }
  ];
  const RADII = [
    { value: '0', label: 'تیز' },
    { value: '0.3rem', label: 'کوچک' },
    { value: '0.5rem', label: 'متوسط' },
    { value: '0.75rem', label: 'بزرگ' },
    { value: '1rem', label: 'گرد' }
  ];
  const MODE_LABEL = { dark: 'تیره', light: 'روشن', system: 'سیستم' };

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return Object.assign({}, DEFAULTS);
      const parsed = JSON.parse(raw);
      return Object.assign({}, DEFAULTS, parsed && typeof parsed === 'object' ? parsed : {});
    } catch (_) {
      return Object.assign({}, DEFAULTS);
    }
  }
  function save(cfg) {
    try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (_) {}
  }
  function resolveMode(mode) {
    if (mode === 'light' || mode === 'dark') return mode;
    return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
  }

  let cur = load();
  function apply(next, persist) {
    if (next) cur = Object.assign({}, cur, next);
    const resolved = resolveMode(cur.mode);
    const el = document.documentElement;
    el.setAttribute('data-theme', resolved);
    el.setAttribute('data-base', cur.base || 'default');
    el.setAttribute('data-accent', cur.accent || 'default');
    el.setAttribute('data-surface', cur.surface || 'elevated');
    el.setAttribute('data-density', cur.density || 'spacious');
    el.style.setProperty('--radius', cur.radius != null ? cur.radius : '0.75rem');
    const meta = document.getElementById('azThemeColorMeta');
    if (meta) meta.setAttribute('content', resolved === 'light' ? '#F4F4F6' : '#1B1B1D');
    const ft = document.getElementById('azFootTheme');
    if (ft) ft.textContent = 'تم ' + (resolved === 'light' ? 'روشن' : 'تیره') + ' · فونت محلی';
    if (persist !== false) save(cur);
    syncUI(resolved);
  }

  function syncUI(resolved) {
    const lbl = document.getElementById('pgThemeCurrentLbl');
    if (lbl) lbl.textContent = cur.mode === 'system' ? ('سیستم (' + MODE_LABEL[resolved] + ')') : MODE_LABEL[cur.mode];
    document.querySelectorAll('#pgModeCtrl button[data-pg-mode]').forEach((b) => {
      b.classList.toggle('on', b.getAttribute('data-pg-mode') === cur.mode);
    });
    document.querySelectorAll('#pgStyleGrid button[data-pg-style]').forEach((b) => {
      b.classList.toggle('on', b.getAttribute('data-pg-style') === cur.style);
    });
    document.querySelectorAll('#pgBaseDots button[data-pg-base]').forEach((b) => {
      b.classList.toggle('on', b.getAttribute('data-pg-base') === cur.base);
    });
    document.querySelectorAll('#pgAccentDots button[data-pg-accent]').forEach((b) => {
      b.classList.toggle('on', b.getAttribute('data-pg-accent') === cur.accent);
    });
    document.querySelectorAll('#pgRadiusGrid button[data-pg-rad]').forEach((b) => {
      b.classList.toggle('on', b.getAttribute('data-pg-rad') === cur.radius);
    });
    const pm = document.getElementById('pgPreviewMeta');
    if (pm) {
      const bObj = BASES.find((x) => x.id === cur.base) || BASES[0];
      const aObj = ACCENTS.find((x) => x.id === cur.accent) || ACCENTS[0];
      pm.textContent = bObj.label + ' / ' + aObj.label + ' · ' + MODE_LABEL[resolved];
    }
  }

  function mountControls() {
    const sg = document.getElementById('pgStyleGrid');
    if (sg && !sg.children.length) {
      sg.innerHTML = Object.keys(STYLES).map((k) => {
        const s = STYLES[k];
        return '<button type="button" class="pg-style-card" data-pg-style="' + k + '">' +
          '<div class="pg-style-card-top"><b>' + s.label + '</b><svg class="pg-style-chk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></div>' +
          '<small>' + s.desc + '</small></button>';
      }).join('');
    }
    const bd = document.getElementById('pgBaseDots');
    if (bd && !bd.children.length) {
      bd.innerHTML = BASES.map((b) =>
        '<button type="button" class="pg-dot-btn" data-pg-base="' + b.id + '"><span class="pg-swatch" style="background:' + b.hex + '"></span><span>' + b.label + '</span></button>'
      ).join('');
    }
    const ad = document.getElementById('pgAccentDots');
    if (ad && !ad.children.length) {
      ad.innerHTML = ACCENTS.map((a) =>
        '<button type="button" class="pg-dot-btn" data-pg-accent="' + a.id + '"><span class="pg-swatch" style="background:' + a.hex + '"></span><span>' + a.label + '</span></button>'
      ).join('');
    }
    const rg = document.getElementById('pgRadiusGrid');
    if (rg && !rg.children.length) {
      rg.innerHTML = RADII.map((r) =>
        '<button type="button" class="pg-rad-btn" data-pg-rad="' + r.value + '"><span class="pg-rad-box" style="border-radius:' + r.value + '"><i style="border-radius:' + r.value + '"></i></span><span>' + r.label + '</span></button>'
      ).join('');
    }
  }

  function toggleMode() {
    const next = resolveMode(cur.mode) === 'dark' ? 'light' : 'dark';
    apply({ mode: next }, true);
    showToast(next === 'light' ? 'تم روشن فعال شد' : 'تم تیره فعال شد', 'info');
  }

  window.addEventListener('az-lang-change', () => syncUI(resolveMode(cur.mode)));
  mountControls();
  apply(null, false);

  document.getElementById('azThemeBtn')?.addEventListener('click', toggleMode);
  document.getElementById('azSideThemeBtn')?.addEventListener('click', toggleMode);
  (function () {
    const rBtn = document.getElementById('azRestartPanelBtn');
    if (!rBtn) return;
    let restarting = false;
    const tr = (fa, en) => (window.__azT ? window.__azT(fa, en) : fa);
    async function waitForRestart(prevUptime) {
      let sawDown = false;
      const started = Date.now();
      const maxWait = 35000;
      await new Promise((r) => setTimeout(r, 1400));
      while (Date.now() - started < maxWait) {
        try {
          const d = await bkFetchJson(API_ROOT + '/api/system');
          const curUp = d && d.system && typeof d.system.uptimeSec === 'number' ? d.system.uptimeSec : null;
          if (sawDown || (prevUptime != null && curUp != null && curUp < prevUptime)) {
            showToast(tr('پنل با موفقیت ری‌استارت شد', 'Panel restarted successfully'), 'ok');
            setTimeout(() => { location.reload(); }, 600);
            return;
          }
        } catch (_) {
          sawDown = true;
        }
        await new Promise((r) => setTimeout(r, 1000));
      }
      restarting = false;
      rBtn.disabled = false;
      rBtn.classList.remove('is-restarting');
      showToast(tr('پاسخ مجدد دریافت نشد؛ در صورت اجرای دستی پنل، آن را دوباره راه‌اندازی کنید.', 'Panel has not come back yet; if running manually, start it again.'), 'warn');
    }
    rBtn.addEventListener('click', async () => {
      if (restarting) return;
      const ok = await azConfirm({
        title: 'ری‌استارت پنل',
        message: 'کل پنل و موتورها مجدداً راه‌اندازی شوند؟ اتصال برای چند ثانیه قطع و سپس خودکار وصل می‌شود.',
        okText: 'ری‌استارت پنل',
        danger: false
      });
      if (!ok) return;
      restarting = true;
      rBtn.disabled = true;
      rBtn.classList.add('is-restarting');
      let prevUptime = null;
      try {
        const s = await bkFetchJson(API_ROOT + '/api/system');
        if (s && s.system && typeof s.system.uptimeSec === 'number') prevUptime = s.system.uptimeSec;
      } catch (_) {}
      try {
        await bkFetchJson(API_ROOT + '/api/panel/restart', { method: 'POST', body: {} });
        showToast(tr('در حال ری‌استارت پنل…', 'Restarting panel…'), 'info');
        await waitForRestart(prevUptime);
      } catch (err) {
        restarting = false;
        rBtn.disabled = false;
        rBtn.classList.remove('is-restarting');
        showToast(err.message || tr('ری‌استارت پنل ناموفق بود', 'Failed to restart panel'), 'bad');
      }
    });
  })();
  document.getElementById('azSideVer')?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    document.getElementById('azUpdatesBtn')?.click();
  });
  document.getElementById('pgEngToggle')?.addEventListener('click', () => {
    const card = document.getElementById('homeEnginesCard');
    const btn = document.getElementById('pgEngToggle');
    if (!card) return;
    const open = card.classList.toggle('is-open');
    btn?.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  document.getElementById('pgModeCtrl')?.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-pg-mode]');
    if (!b) return;
    apply({ mode: b.getAttribute('data-pg-mode') }, true);
  });
  document.getElementById('pgStyleGrid')?.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-pg-style]');
    if (!b) return;
    const k = b.getAttribute('data-pg-style');
    const st = STYLES[k];
    if (!st) return;
    apply({ style: k, surface: st.surface, density: st.density, radius: st.radius }, true);
  });
  document.getElementById('pgBaseDots')?.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-pg-base]');
    if (b) apply({ base: b.getAttribute('data-pg-base') }, true);
  });
  document.getElementById('pgAccentDots')?.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-pg-accent]');
    if (b) apply({ accent: b.getAttribute('data-pg-accent') }, true);
  });
  document.getElementById('pgRadiusGrid')?.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-pg-rad]');
    if (b) apply({ radius: b.getAttribute('data-pg-rad') }, true);
  });
  document.getElementById('pgThemeResetBtn')?.addEventListener('click', () => {
    cur = Object.assign({}, DEFAULTS);
    apply(cur, true);
    showToast('ظاهر پنل به پیش‌فرض بازنشانی شد', 'ok');
  });
  try {
    const mq = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
    if (mq && mq.addEventListener) mq.addEventListener('change', () => { if (cur.mode === 'system') apply(null, false); });
  } catch (_) {}

  return {
    get: () => Object.assign({}, cur),
    setMode: (m) => apply({ mode: m }, true),
    setAccent: (a) => apply({ accent: a }, true),
    reset: () => { cur = Object.assign({}, DEFAULTS); apply(cur, true); },
    toggleMode
  };
})();

// --- Keyboard Shortcuts Cheat-Sheet + Fast Navigation (T, ?, G+key) ---
(function wireShortcuts() {
  const modal = document.getElementById('shortcutsModal');
  const openBtn = document.getElementById('azShortcutsBtn');
  const closeBtn = document.getElementById('shortcutsCloseBtn');
  const open = () => { if (modal) { modal.classList.add('open'); azSyncBodyLock(); setTimeout(() => closeBtn?.focus(), 20); } };
  const close = () => { modal?.classList.remove('open'); azSyncBodyLock(); };
  openBtn?.addEventListener('click', open);
  closeBtn?.addEventListener('click', close);
  modal?.addEventListener('click', (e) => { if (e.target === modal) close(); });
  window.__azOpenShortcuts = open;

  let gArmed = false, gTimer = null;
  const gMap = { h: '#/home', u: '#/users', p: '#/protocols', t: '#/usage', l: '#/settings/health', a: '#/settings/appearance' };
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal?.classList.contains('open')) { close(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = (document.activeElement?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || document.activeElement?.isContentEditable) return;
    const k = String(e.key || '').toLowerCase();
    if (e.key === '?') { e.preventDefault(); modal?.classList.contains('open') ? close() : open(); return; }
    if (k === 't') { e.preventDefault(); window.__azTheme?.toggleMode(); return; }
    if (gArmed && gMap[k]) {
      e.preventDefault(); gArmed = false; clearTimeout(gTimer);
      location.hash = gMap[k];
      return;
    }
    if (k === 'g') {
      gArmed = true; clearTimeout(gTimer);
      gTimer = setTimeout(() => { gArmed = false; }, 1100);
    }
  });
})();

// --- Density helper ---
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
    const tg = b.panelTagline || 'پنل اختصاصی';
    azSetText('azBrandTagline', tg);
    azSetText('homeBrandSub', tg);
    azSetText('azFootTagline', tg);
  }
  if (b.panelTitle) document.title = b.panelTitle;
  const mark = document.getElementById('azBrandMark');
  if (mark) {
    if (b.logoUrl) {
      mark.innerHTML = '<img src="' + escapeHtml(b.logoUrl) + '" alt="' + escapeHtml(brand) + '">';
    } else if (b.logoText) {
      mark.textContent = b.logoText;
    } else {
      mark.innerHTML = '<img src="/az-assets/logo.png" alt="' + escapeHtml(brand) + '">';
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
  const bkBtnH = document.getElementById('azhBackupBtn');
  if (bkBtnH) bkBtnH.href = API_ROOT + '/api/backup';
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
  brand:      { title: 'برند و متن',      crumb: 'تنظیمات · هویت برند، لوگو، متن‌ها و اعلان', desc: 'مشخصات برند، متن‌ها، لوگو و اعلان صفحه اشتراک کاربران.' },
  appearance: { title: 'ظاهر و تم',       crumb: 'تنظیمات · حالت روشن/تیره، پالت رنگ و سبک', desc: 'شخصی‌سازی کامل ظاهر پنل (حالت نمایش، سبک، رنگ پایه، رنگ تاکیدی و گوشه‌ها).' },
  naming:     { title: 'نام‌گذاری',       crumb: 'تنظیمات · قالب عنوان و نام زنده کانفیگ‌ها', desc: 'الگوی نام‌گذاری پروفایل و کانفیگ‌ها در کلاینت‌ها.' },
  layout:     { title: 'چیدمان',          crumb: 'تنظیمات · تراکم پنل و ظاهر کارت‌های ساب', desc: 'تنظیم تراکم پنل، استایل کارت‌ها و رنگ تاکیدی صفحه اشتراک.' },
  sections:   { title: 'بخش‌ها',          crumb: 'تنظیمات · نمایش بخش‌ها و اپلیکیشن‌ها', desc: 'انتخاب بخش‌ها و اپلیکیشن‌های قابل نمایش در صفحه اشتراک.' },
  health:     { title: 'سلامت و لاگ‌ها',  crumb: 'تنظیمات · امتیاز کیفیت، منابع سرور و لاگ موتورها', desc: 'بررسی موتورها، گواهی TLS، تست واقعی کانفیگ‌ها و لاگ زنده.' },
  security:   { title: 'امنیت و بکاپ',    crumb: 'تنظیمات · رمز عبور، توکن مالک و پشتیبان', desc: 'تغییر رمز پنل، بازتولید توکن مالک و بازیابی تنظیمات.' }
};

const BK_PAGES = {
  home:      { view: 'viewHome',      title: 'خانه',               crumb: 'نمای کلی سرور و وضعیت سرویس' },
  users:     { view: 'viewUsers',     title: 'کاربران',             crumb: 'ساخت، سهمیه، انقضای شمسی و قطع دسترسی' },
  protocols: { view: 'viewProtocols', title: 'پروتکل‌ها و قدرت',    crumb: 'Reality، Fragment، TLS، DNS و آی‌پی تمیز' },
  usage:     { view: 'viewUsage',     title: 'ترافیک',             crumb: 'آمار مصرف و نمودار ۲۴ ساعت گذشته' }
};

function bkResolveRoute(rawHash) {
  const clean = String(rawHash || '#/home').replace(/^#\/?/, '').split('?')[0].toLowerCase();
  if (clean.startsWith('settings/')) {
    const sub = clean.split('/')[1];
    if (BK_SETTINGS_META[sub]) return { page: 'settings', sub };
    return { page: 'settings', sub: 'brand' };
  }
  if (['theme', 'appearance'].includes(clean)) {
    return { page: 'settings', sub: 'appearance', redirect: '#/settings/appearance' };
  }
  if (['branding', 'brand', 'settings'].includes(clean)) {
    return { page: 'settings', sub: 'brand' };
  }
  if (['health', 'status', 'quality', 'test', 'logs'].includes(clean)) {
    return { page: 'settings', sub: 'health', redirect: '#/settings/health' };
  }
  if (['sub', 'subs', 'node', 'nodes'].includes(clean)) {
    return { page: 'users', sub: '', redirect: '#/users' };
  }
  if (clean === 'traffic' || clean === 'usage') return { page: 'usage', sub: '' };
  if (['protocol', 'protocols', 'config', 'tuning'].includes(clean)) return { page: 'protocols', sub: '' };
  if (clean === 'user' || clean === 'users') return { page: 'users', sub: '' };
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
  if (route.redirect && window.location.hash !== route.redirect) {
    try { history.replaceState(null, '', route.redirect); } catch (_) { __azIgnoreHash = true; window.location.hash = route.redirect; }
  }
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
    const showFormBtns = route.sub !== 'security' && route.sub !== 'appearance' && route.sub !== 'health';
    const saveB = document.getElementById('azbSaveBtn');
    const resetB = document.getElementById('azbResetBtn');
    if (saveB) saveB.hidden = !showFormBtns;
    if (resetB) resetB.hidden = !showFormBtns;
    if (route.sub === 'health' && window.__bkLoadHealth) window.__bkLoadHealth();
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
  if (window.__azI18n) window.__azI18n.apply();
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
});

// --- Shell Bridge ---
function pgSetRing(id, pct) {
  const el = document.getElementById(id);
  if (!el) return;
  const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
  const c = 100.53;
  el.style.strokeDashoffset = (c * (1 - clamped / 100)).toFixed(2);
}
window.__bkShell = {
  setHealth(level, text) {
    const tone = (level === 'warn' || level === 'bad' || level === 'ok') ? level : (level ? 'ok' : 'bad');
    const badge = document.getElementById('pgEngBadge');
    if (badge) {
      badge.className = 'az-badge ' + tone;
      const d = badge.querySelector('.az-dot');
      if (d) d.className = 'az-dot ' + tone;
    }
    azSetText('pgEngBadgeTxt', text || (tone === 'ok' ? 'سالم' : (tone === 'warn' ? 'نیازمند توجه' : 'بررسی لازم')));
  },
  setEngines(eng) {
    const e = eng || {};
    const setDot = (id, on, tid, label) => {
      const d = document.getElementById(id);
      if (d) d.className = 'az-dot ' + (on ? 'ok' : 'idle');
      azSetText(tid, on ? label : 'غیرفعال');
    };
    setDot('pgDotSb', !!e.singbox, 'pgEngSbText', 'در حال اجرا');
    setDot('pgDotXr', !!e.xray, 'pgEngXrText', 'در حال اجرا');
  },
  setNodes(n) {
    azSetText('homeNodeCount', faNum(n));
    pgSetRing('pgRingNodes', n > 0 ? 100 : 0);
  },
  setUsers(info) {
    const total = Number(info.total) || 0;
    const active = Number(info.active) || 0;
    const pct = total > 0 ? Math.round((active / total) * 100) : 0;
    azSetText('azNavUsers', faNum(total));
    azSetText('homeActiveUsers', faNum(active));
    azSetText('homeActivePct', azPct(pct));
    pgSetRing('pgRingUsers', pct);
  },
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
  setAlerts(items, totalUsers) {
    const cnt = items ? items.length : 0;
    const denom = Math.max(1, Number(totalUsers) || cnt || 1);
    azSetText('homeAlerts', faNum(cnt));
    pgSetRing('pgRingAlerts', cnt > 0 ? Math.min(100, Math.round((cnt / denom) * 100)) : 0);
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
        cls = 'warn'; lbl = 'هشدار'; reason = (window.__azLang && window.__azLang() === 'en') ? (Math.round(u.percent) + '% used · ' + u.daysLeft + ' days left') : (faNum(Math.round(u.percent)) + '٪ مصرف · ' + faNum(u.daysLeft) + ' روز مانده');
      } else if (u.quotaBytes > 0 && u.percent >= 80) {
        cls = 'warn'; lbl = 'بالای ۸۰٪'; reason = (window.__azLang && window.__azLang() === 'en') ? (Math.round(u.percent) + '% quota used') : (faNum(Math.round(u.percent)) + '٪ حجم مصرف شده');
      } else {
        cls = 'warn'; lbl = 'نزدیک انقضا'; reason = (window.__azLang && window.__azLang() === 'en') ? (u.daysLeft + ' days remaining') : (faNum(u.daysLeft) + ' روز باقی مانده');
      }
      var renewTxt = (window.__azLang && window.__azLang() === 'en') ? '+30D' : '+۳۰ روز';
      return '<div class="az-attn-row">' +
        '<div class="az-attn-main">' +
          '<span class="az-badge ' + cls + '"><span class="az-dot ' + (cls === 'bad' ? 'bad' : (cls === 'off' ? 'idle' : 'warn')) + '"></span>' + lbl + '</span>' +
          '<div><div class="az-attn-name">' + escapeHtml(u.name) + '</div><div class="az-attn-meta">' + escapeHtml(reason) + '</div></div>' +
        '</div>' +
        '<div class="az-head-btns">' +
          '<button type="button" class="az-btn az-btn--secondary az-btn--xs" data-home-renew="' + escapeHtml(u.id) + '"><bdi dir="ltr">' + renewTxt + '</bdi></button>' +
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
      azSetText('homeRam', azPct(pct));
      azSetText('homeRamChip', 'RAM ' + azPct(pct));
    }

    const engines = [];
    if (data.engines?.singbox) engines.push('sing-box');
    if (data.engines?.xray) engines.push('xray');
    const engText = engines.length ? engines.join(' + ') : 'در حال راه‌اندازی';
    azSetText('statEngines', engText);
    azSetText('homeEngines', engText);
    azSetText('nodesEngines', engText);
    azSetText('homeStatusText', (engines.length ? 'سرویس آنلاین است' : 'در حال بررسی موتورها'));
    if (window.__bkShell) {
      window.__bkShell.setHealth(engines.length > 0, (engines.length ? 'آنلاین · ' + faNum(engines.length) + ' موتور' : 'بدون موتور'));
      if (window.__bkShell.setEngines) window.__bkShell.setEngines(data.engines);
    }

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
window.addEventListener('az-lang-change', loadGateData);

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
        if (!d) { d = document.createElement('span'); d.className = 'bku-nav-dot'; (a.querySelector('.az-nav-text') || a).appendChild(d); }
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
      const barCol = idx % 2 === 0 ? 'var(--chart-2)' : 'var(--chart-1)';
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
    const isEn = !!(window.__azLang && window.__azLang() === 'en');
    set('bkuMeta', isEn
      ? ('Counting since ' + new Date(d.since).toLocaleString('en-US') + ' · Monthly reset: ' + resets.toUTCString().replace(' GMT', ' UTC'))
      : ('شمارش از ' + new Date(d.since).toLocaleString('fa-IR') + ' · ریست ماه: ' + resets.toUTCString().replace(' GMT', ' UTC')));
    const seBox = $('bkuStatsEngineBadge');
    if (seBox && d.statsEngine) {
      const sb = d.statsEngine.singbox || {};
      const xr = d.statsEngine.xray || {};
      const pill = (lbl, info) => {
        const cls = info.active ? 'is-ok' : (info.enabled ? 'is-warn' : '');
        const stateTxt = info.active
          ? (isEn ? 'Active (Core StatsService)' : 'دقیق (StatsService هسته)')
          : (info.enabled ? (isEn ? 'Socket fallback' : 'حالت جایگزین سوکت') : (isEn ? 'Off' : 'غیرفعال'));
        return '<span class="az-stats-engine-pill ' + cls + '"><bdi dir="ltr">' + escapeHtml(lbl) + '</bdi>: ' + stateTxt + '</span>';
      };
      const htmlSe = pill('sing-box', sb) + pill('Xray-core', xr);
      if (seBox.innerHTML !== htmlSe) seBox.innerHTML = htmlSe;
    }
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
  window.addEventListener('az-lang-change', load);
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
  var MONTHS_EN = ['Farvardin', 'Ordibehesht', 'Khordad', 'Tir', 'Mordad', 'Shahrivar', 'Mehr', 'Aban', 'Azar', 'Dey', 'Bahman', 'Esfand'];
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
  function longFa(v) {
    if (window.__azLang && window.__azLang() === 'en') return longEn(v);
    var j = toJalali(v);
    return j ? faNum(j.jd) + ' ' + MONTHS[j.jm - 1] + ' ' + faNum(j.jy) : '';
  }
  function longEn(v) {
    var d = (v instanceof Date) ? v : new Date(Number(v));
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
  }
  function parseIso(s) {
    if (!s) return null;
    s = String(s).replace(/[۰-۹]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); }).trim();
    var m = /^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})$/.exec(s);
    return m ? toGregorian(+m[1], +m[2], +m[3]) : null;
  }
  return { MONTHS: MONTHS, MONTHS_EN: MONTHS_EN, toJalali: toJalali, toGregorian: toGregorian, monthLength: monthLength, iso: iso, longFa: longFa, longEn: longEn, parseIso: parseIso, faNum: faNum, now: function () { return toJalali(new Date()); } };
})();

window.BkJalaliPicker = function (opts) {
  var yearEl = document.getElementById(opts.year), monthEl = document.getElementById(opts.month), dayEl = document.getElementById(opts.day);
  var clearEl = opts.clear ? document.getElementById(opts.clear) : null;
  var previewEl = opts.preview ? document.getElementById(opts.preview) : null;
  if (!yearEl || !monthEl || !dayEl) return null;
  var value = '';
  var isEn = function () { return !!(window.__azLang && window.__azLang() === 'en'); };
  var noExpText = function () { return isEn() ? 'No expiry date' : 'بدون تاریخ انقضا'; };
  function onChangeCb() { if (typeof opts.onChange === 'function') opts.onChange(value); }
  function fillYears() {
    var now = BkCal.now(), keep = yearEl.value; yearEl.innerHTML = '';
    for (var y = now.jy - 1; y <= now.jy + 8; y++) { var o = document.createElement('option'); o.value = y; o.textContent = faNum(y); yearEl.appendChild(o); }
    if (keep) yearEl.value = keep;
  }
  function fillMonths() {
    var keep = monthEl.value; monthEl.innerHTML = '';
    var list = isEn() ? BkCal.MONTHS_EN : BkCal.MONTHS;
    list.forEach(function (name, i) { var o = document.createElement('option'); o.value = i + 1; o.textContent = name; monthEl.appendChild(o); });
    if (keep) monthEl.value = keep;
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
      var days = dt ? Math.max(0, Math.ceil((dt.getTime() - Date.now()) / 86400000)) : 0;
      previewEl.textContent = dt
        ? (isEn() ? ('Expires: ' + BkCal.longEn(dt) + ' — ' + days + ' days left') : ('انقضا: ' + BkCal.longFa(dt) + ' — ' + faNum(days) + ' روز مانده'))
        : '';
    }
    if (emit) onChangeCb();
  }
  fillYears(); fillMonths(); fillDays();
  function resetSelectsToToday() {
    var j = BkCal.now();
    if (!j) return;
    if (yearEl.querySelector('option[value="' + j.jy + '"]')) yearEl.value = j.jy;
    monthEl.value = j.jm; fillDays(); dayEl.value = j.jd;
  }
  function setValue(v) {
    if (!v) { value = ''; resetSelectsToToday(); if (previewEl) previewEl.textContent = noExpText(); return; }
    var j = BkCal.toJalali(BkCal.parseIso(v) || new Date()); if (!j) return;
    if (!yearEl.querySelector('option[value="' + j.jy + '"]')) { var o = document.createElement('option'); o.value = j.jy; o.textContent = faNum(j.jy); yearEl.appendChild(o); }
    yearEl.value = j.jy; monthEl.value = j.jm; fillDays(); dayEl.value = j.jd; sync(false);
  }
  function setFromDays(n) {
    var j = BkCal.toJalali(new Date(Date.now() + n * 86400000));
    if (!yearEl.querySelector('option[value="' + j.jy + '"]')) { var o = document.createElement('option'); o.value = j.jy; o.textContent = faNum(j.jy); yearEl.appendChild(o); }
    yearEl.value = j.jy; monthEl.value = j.jm; fillDays(); dayEl.value = j.jd; sync(true);
  }
  [yearEl, monthEl].forEach(function (el) { el.addEventListener('change', function () { fillDays(); sync(true); }); });
  dayEl.addEventListener('change', function () { sync(true); });
  if (clearEl) clearEl.addEventListener('click', function () { value = ''; resetSelectsToToday(); if (previewEl) previewEl.textContent = noExpText(); onChangeCb(); });
  document.querySelectorAll('.azj-quick button[data-addays]').forEach(function (b) {
    b.addEventListener('click', function () { setFromDays(+b.getAttribute('data-addays')); });
  });
  window.addEventListener('az-lang-change', function () {
    fillYears(); fillMonths(); fillDays();
    if (value) sync(false); else if (previewEl) previewEl.textContent = noExpText();
  });
  resetSelectsToToday();
  if (previewEl) previewEl.textContent = noExpText();
  return { get: function () { return value; }, set: setValue, setFromDays: setFromDays, clear: function () { value = ''; resetSelectsToToday(); if (previewEl) previewEl.textContent = noExpText(); } };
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
  var normNum = function (v) {
    return String(v == null ? '' : v)
      .replace(/[۰-۹]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); })
      .replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); })
      .replace(/٫/g, '.')
      .replace(/,/g, '.')
      .trim();
  };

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
    var online = users.reduce(function (acc, u) { return acc + ((u.live > 0 || u.online) ? 1 : 0); }, 0);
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
      window.__bkShell.setAlerts(alerts, t.users || users.length);
      window.__bkShell.renderHomeAttention(users);
      if (window.__azI18n) window.__azI18n.apply(el);
    }
  }

  function syncBulkBar() {
    var bar = $('azuBulk'), count = $('azuSelectedCount'), selectAll = $('azuSelectAll');
    var visIds = new Set(visible().filter(function (u) { return !u.isOwner; }).map(function (u) { return u.id; }));
    selected.forEach(function (id) { if (!visIds.has(id)) selected.delete(id); });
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
      if (q && (String(u.name) + ' ' + String(u.note) + ' ' + String(u.subName || '') + ' ' + String(u.nodePrefix || '') + ' ' + String(u.uuid || '') + ' ' + String(u.uid || '') + ' ' + String(u.token || '')).toLowerCase().indexOf(q) < 0) return false;
      if (f === 'active' && !u.active) return false;
      if (f === 'inactive' && u.enabled) return false;
      if (f === 'expired' && !u.expired) return false;
      if (f === 'over' && !u.overQuota) return false;
      if (f === 'soon' && !isSoon(u)) return false;
      return true;
    });
    list.sort(function (a, b) {
      if (s === 'name') return String(a.name).localeCompare(String(b.name), window.__azLang && window.__azLang() === 'en' ? 'en' : 'fa');
      if (s === 'usage') return b.usedBytes - a.usedBytes;
      if (s === 'remaining') {
        var ar = a.quotaBytes > 0 ? a.remainingBytes : 9e18;
        var br = b.quotaBytes > 0 ? b.remainingBytes : 9e18;
        return ar - br;
      }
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
    azCloseAllMenus();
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
            '<div class="azu-usage-top"><span>' + fmt(u.usedBytes) + ((window.__azLang && window.__azLang() === 'en') ? ' of ' : ' از ') + fmt(u.quotaBytes) + '</span><span>' + azPct(Math.round(pct)) + '</span></div>' +
            '<div class="az-progress ' + barClass + '"><i style="width:' + pct.toFixed(1) + '%"></i></div>' +
            '<div class="azu-usage-sub"><span>↑ ' + fmt(u.usedUp) + '</span><span>↓ ' + fmt(u.usedDown) + '</span></div>' +
          '</div>';
      }
      var remHtml = unlim
        ? '<span class="azu-unlim-pill"><span class="inf-sym" aria-hidden="true">∞</span> نامحدود</span>'
        : fmt(u.remainingBytes);
      var expMain = u.expiresAt
        ? ((window.__azLang && window.__azLang() === 'en') ? esc(u.expiresAtIso || new Date(u.expiresAt).toISOString().slice(0, 10)) : esc(u.expiresAtJalali))
        : '<span class="azu-unlim-pill"><span class="inf-sym" aria-hidden="true">∞</span> بدون انقضا</span>';
      var expSub = u.expiresAt ? (u.expired ? 'منقضی شده' : ((window.__azLang && window.__azLang() === 'en') ? (u.daysLeft + ' days left') : (faNum(u.daysLeft) + ' روز مانده'))) : '';
      var last = u.lastOnline ? ((window.__azLang && window.__azLang() === 'en') ? esc(new Date(u.lastOnline).toISOString().slice(0, 10)) : esc(BkCal.longFa(u.lastOnline))) : '—';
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
            '<div class="azu-id-body">' +
              '<div class="azu-id-top">' +
                '<span class="azu-name-txt" title="' + esc(u.name) + '">' + esc(u.name) + '</span>' +
                (u.isOwner ? '<span class="azu-owner-lbl">(مالک)</span>' : '') +
                statusBadge(u) +
                ((u.live > 0 || u.online)
                  ? '<span class="az-badge ok azu-conn-badge"><span class="az-dot ok"></span>آنلاین</span>'
                  : '<span class="az-badge off azu-conn-badge"><span class="az-dot idle"></span>آفلاین</span>') +
              '</div>' +
              (u.note ? '<span class="azu-note-line" title="' + esc(u.note) + '">' + esc(u.note) + '</span>' : '') +
            '</div>' +
          '</div>' +
        '</td>' +
        '<td class="azu-usage-cell"><span class="azu-mobile-lbl">مصرف</span>' + usageHtml + '</td>' +
        '<td class="azu-cell-rem"><span class="azu-mobile-lbl">باقی‌مانده</span><span>' + remHtml + '</span></td>' +
        '<td class="azu-cell-exp"><span class="azu-mobile-lbl">انقضا</span><div class="azu-exp-stack">' + expMain + (expSub ? '<span class="azu-cell-sub">' + esc(expSub) + '</span>' : '') + '</div></td>' +
        '<td class="azu-cell-seen"><span class="azu-mobile-lbl">آخرین اتصال</span><span>' + last + '</span></td>' +
        '<td class="azu-cell-acts">' +
          '<div class="azu-row-acts">' +
            '<button type="button" class="az-btn az-btn--ghost az-btn--icon" data-act="copy" data-v="' + esc(u.subUrl) + '" title="کپی لینک اشتراک" aria-label="کپی لینک اشتراک ' + esc(u.name) + '">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>' +
            '</button>' +
            '<button type="button" class="az-btn az-btn--ghost az-btn--icon" data-act="qr" data-v="' + esc(u.subUrl) + '" data-t="' + esc(u.name) + '" title="کد QR" aria-label="نمایش کد QR برای ' + esc(u.name) + '">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM20 14v3M14 20h6"/></svg>' +
            '</button>' +
            '<button type="button" class="az-btn az-btn--ghost az-btn--icon is-ok" data-act="addd" data-id="' + esc(u.id) + '" data-days="30" title="تمدید سریع (+۳۰ روز)" aria-label="تمدید سریع ' + esc(u.name) + '">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>' +
            '</button>' +
            '<button type="button" class="az-btn az-btn--ghost az-btn--icon" data-act="edit" data-id="' + esc(u.id) + '" title="ویرایش" aria-label="ویرایش ' + esc(u.name) + '">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>' +
            '</button>' +
            '<button type="button" class="az-btn az-btn--ghost az-btn--icon ' + (u.enabled ? 'is-warn' : 'is-ok') + '" data-act="toggle" data-id="' + esc(u.id) + '" data-nm="' + esc(u.name) + '" data-on="' + (u.enabled ? '1' : '0') + '"' + (u.isOwner ? ' disabled' : '') + ' title="' + (u.enabled ? 'مسدودسازی' : 'فعال‌سازی') + '" aria-label="' + (u.enabled ? 'مسدودسازی ' : 'فعال‌سازی ') + esc(u.name) + '">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/></svg>' +
            '</button>' +
            (u.isOwner ? '' : '<button type="button" class="az-btn az-btn--ghost az-btn--icon is-danger" data-act="del" data-id="' + esc(u.id) + '" data-nm="' + esc(u.name) + '" title="حذف کاربر" aria-label="حذف ' + esc(u.name) + '">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>' +
            '</button>') +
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
    if (window.__azI18n) window.__azI18n.apply($('azuList'));
  }

  async function load(opts) {
    var fromTimer = !!(opts && opts.fromTimer);
    try {
      var d = await api('');
      if (d && d.ok) {
        users = d.users || [];
        selected.forEach(function (id) {
          var found = users.find(function (u) { return u.id === id; });
          if (!found || found.isOwner) selected.delete(id);
        });
        renderStats(d.totals);
        if (!(fromTimer && document.querySelector('.az-menu.open'))) {
          render();
        }
        if (drawerUserId && $('userDrawer')?.classList.contains('open')) {
          if (users.some(function (u) { return u.id === drawerUserId; })) openDrawerById(drawerUserId);
          else closeUserDrawer();
        }
      }
    } catch (_) {
      var listEl = $('azuList');
      if (listEl && !users.length) {
        listEl.innerHTML = '<tr><td colspan="7"><div class="az-error-state"><p>خطا در دریافت لیست کاربران.</p><button type="button" class="az-btn az-btn--secondary az-btn--sm" id="azuRetryBtn">تلاش مجدد</button></div></td></tr>';
        $('azuRetryBtn')?.addEventListener('click', load);
        if (window.__azI18n) window.__azI18n.apply(listEl);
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
    azSyncBodyLock();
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
    azSyncBodyLock();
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
    var qRaw = normNum($('azuQuota').value);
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
    var qParsed = parseFloat(normNum($('azuQuota').value));
    var payload = {
      name: $('azuName').value.trim(),
      quotaGb: isFinite(qParsed) && qParsed > 0 ? qParsed : 0,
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
  $('userModal')?.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target && e.target.matches('#azuName, #azuNote, #azuQuota, #azuSubName, #azuPrefix')) {
      e.preventDefault();
      submitForm();
    }
  });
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
  $('azuQuotaPresets')?.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-setq]'); if (!b) return;
    var val = b.getAttribute('data-setq');
    if ($('azuQuota')) {
      $('azuQuota').value = val === '0' ? '' : val;
      modalDirty = (getFormSnapshot() !== modalSnapshot);
      validateForm();
    }
  });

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
      '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">' +
        '<div style="flex:1;min-width:0"><b style="font-size:16px">' + esc(u.name) + '</b>' + (u.note ? '<div class="az-helper">' + esc(u.note) + '</div>' : '') + '</div>' +
        statusBadge(u) +
        ((u.live > 0 || u.online)
          ? '<span class="az-badge ok azu-conn-badge"><span class="az-dot ok"></span>آنلاین</span>'
          : '<span class="az-badge off azu-conn-badge"><span class="az-dot idle"></span>آفلاین</span>') +
      '</div>' +
      '<div class="az-card" style="padding:16px;background:var(--bg)">' +
        '<div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:13px"><span>مصرف حجم</span><b>' + (unlim ? fmt(u.usedBytes) + ' / <span class="inf-sym">∞</span>' : fmt(u.usedBytes) + ' از ' + fmt(u.quotaBytes)) + '</b></div>' +
        (unlim ? '' : '<div class="az-progress ' + barCls + '" style="margin-bottom:8px"><i style="width:' + pct.toFixed(1) + '%"></i></div>') +
        '<div style="display:flex;justify-content:space-between;font-size:12px;color:var(--text-muted)"><span>آپلود: ' + fmt(u.usedUp) + '</span><span>دانلود: ' + fmt(u.usedDown) + '</span></div>' +
      '</div>' +
      '<div class="az-kv-grid">' +
        '<div class="az-kv"><span>باقی‌مانده</span><b>' + (unlim ? '<span class="inf-sym">∞</span> نامحدود' : fmt(u.remainingBytes)) + '</b></div>' +
        '<div class="az-kv"><span>اعتبار</span><b>' + (u.expiresAt ? ((window.__azLang && window.__azLang() === 'en') ? (esc(u.expiresAtIso || new Date(u.expiresAt).toISOString().slice(0, 10)) + ' (' + u.daysLeft + ' days)') : (esc(u.expiresAtJalali) + ' (' + faNum(u.daysLeft) + ' روز)')) : 'بدون انقضا') + '</b></div>' +
        '<div class="az-kv"><span>آخرین اتصال</span><b>' + (u.lastOnline ? esc(BkCal.longFa(u.lastOnline)) : '—') + '</b></div>' +
        '<div class="az-kv"><span>اتصال زنده</span><b>' + faNum(u.live || 0) + '</b></div>' +
        '<div class="az-kv"><span>UUID</span><bdi dir="ltr"><b style="font-family:var(--font-mono);font-size:12px">' + esc(u.uuid) + '</b></bdi></div>' +
        '<div class="az-kv"><span>شناسه (UID)</span><bdi dir="ltr"><b style="font-family:var(--font-mono);font-size:12px">' + esc(u.uid) + '</b></bdi></div>' +
      '</div>' +
      '<div class="az-field"><label>لینک اشتراک</label><div style="display:flex;gap:8px;flex-wrap:wrap"><input type="text" class="az-input" style="flex:1;min-width:180px" readonly dir="ltr" value="' + esc(u.subUrl) + '" onclick="this.select()"><button type="button" class="az-btn az-btn--secondary az-btn--sm" data-drawer-copy="' + esc(u.subUrl) + '">کپی</button><button type="button" class="az-btn az-btn--ghost az-btn--sm" data-drawer-qr="' + esc(u.subUrl) + '" data-drawer-qr-t="' + esc(u.name) + '">QR</button></div></div>' +
      '<div class="az-field"><label>تمدید سریع</label><div class="az-quick-renew-grid">' +
        '<button type="button" class="az-btn az-btn--ghost az-btn--xs" data-drawer-addd="' + esc(u.id) + '" data-days="7"><bdi dir="ltr">+7D</bdi></button>' +
        '<button type="button" class="az-btn az-btn--ghost az-btn--xs" data-drawer-addd="' + esc(u.id) + '" data-days="30"><bdi dir="ltr">+30D</bdi></button>' +
        '<button type="button" class="az-btn az-btn--ghost az-btn--xs" data-drawer-addq="' + esc(u.id) + '" data-gb="10"><bdi dir="ltr">+10GB</bdi></button>' +
        '<button type="button" class="az-btn az-btn--ghost az-btn--xs" data-drawer-addq="' + esc(u.id) + '" data-gb="50"><bdi dir="ltr">+50GB</bdi></button>' +
      '</div></div>' +
      '<div class="az-callout"><span>تاریخچه روزانه به‌ازای هر کاربر در ساختار داده فعلی بک‌اند ذخیره نمی‌شود؛ فقط آمار کل آپلود و دانلود در دسترس است.</span></div>';

    $('userDrawerFoot').innerHTML =
      '<button type="button" class="az-btn az-btn--primary az-btn--sm" data-drawer-edit="' + esc(u.id) + '">ویرایش</button>' +
      '<button type="button" class="az-btn az-btn--secondary az-btn--sm" data-drawer-renew="' + esc(u.id) + '"><bdi dir="ltr">+۳۰</bdi> روز</button>' +
      '<button type="button" class="az-btn az-btn--secondary az-btn--sm" data-drawer-msg="' + esc(u.id) + '">کپی پیام اشتراک</button>' +
      '<a href="' + esc(u.pageUrl) + '" target="_blank" rel="noopener" class="az-btn az-btn--ghost az-btn--sm">صفحه ساب</a>';

    if (!$('userDrawer').classList.contains('open')) {
      drawerLastFocus = document.activeElement;
      $('userDrawer').classList.add('open');
      azSyncBodyLock();
      setTimeout(function () { $('userDrawerCloseBtn')?.focus(); }, 20);
    }
    if (window.__azI18n) window.__azI18n.apply($('userDrawer'));
  }
  function closeUserDrawer() {
    var dr = $('userDrawer');
    if (!dr || !dr.classList.contains('open')) return;
    dr.classList.remove('open');
    azSyncBodyLock();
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
    var qrBtn = e.target.closest('[data-drawer-qr]');
    if (qrBtn) { openQr(qrBtn.getAttribute('data-drawer-qr'), qrBtn.getAttribute('data-drawer-qr-t') || 'QR'); return; }
    var dBtn = e.target.closest('[data-drawer-addd]');
    if (dBtn) {
      dBtn.disabled = true;
      var dd = parseFloat(dBtn.getAttribute('data-days')) || 30;
      try { await api('/update', { id: dBtn.getAttribute('data-drawer-addd'), extendDays: dd }); showToast(faNum(dd) + ' روز تمدید شد', 'ok'); await load(); }
      catch (err) { showToast(err.message || 'تمدید ناموفق بود', 'bad'); }
      dBtn.disabled = false; return;
    }
    var qBtn = e.target.closest('[data-drawer-addq]');
    if (qBtn) {
      var qid = qBtn.getAttribute('data-drawer-addq');
      var qq = parseFloat(qBtn.getAttribute('data-gb')) || 10;
      var qu = users.find(function (x) { return x.id === qid; });
      if (qu && !(qu.quotaBytes > 0)) {
        var capOk = await azConfirm({
          title: 'محدود کردن کاربر نامحدود',
          message: 'کاربر «' + qu.name + '» نامحدود است. با افزودن حجم، سقف مصرف روی ' + faNum(qq) + ' گیگابایت تنظیم شود؟',
          okText: 'تنظیم سقف',
          danger: true
        });
        if (!capOk) return;
      }
      qBtn.disabled = true;
      try { await api('/update', { id: qid, addQuotaGb: qq }); showToast(faNum(qq) + ' گیگابایت حجم اضافه شد', 'ok'); await load(); }
      catch (err) { showToast(err.message || 'تمدید ناموفق بود', 'bad'); }
      qBtn.disabled = false; return;
    }
    var ms = e.target.closest('[data-drawer-msg]');
    if (ms) {
      var mu = users.find(function (x) { return x.id === ms.getAttribute('data-drawer-msg'); });
      if (mu) {
        var isEnMsg = !!(window.__azLang && window.__azLang() === 'en');
        var qTxt = mu.quotaBytes > 0 ? fmt(mu.quotaBytes) : (isEnMsg ? 'Unlimited' : 'نامحدود');
        var eTxt = mu.expiresAt ? (isEnMsg ? (mu.expiresAtIso || new Date(mu.expiresAt).toISOString().slice(0, 10)) : (mu.expiresAtJalali || '—')) : (isEnMsg ? 'No expiry' : 'بدون انقضا');
        var msg = isEnMsg ? [
          '✨ ' + (window.__bkBrandName || 'AZ') + ' Subscription — ' + mu.name,
          '📦 Quota: ' + qTxt,
          '⏳ Valid until: ' + eTxt,
          '🔗 Subscription portal & easy setup:',
          mu.pageUrl || mu.subUrl || ''
        ].join('\n') : [
          '✨ اشتراک ' + (window.__bkBrandName || 'AZ') + ' — ' + mu.name,
          '📦 حجم: ' + qTxt,
          '⏳ اعتبار تا: ' + eTxt,
          '🔗 صفحه اشتراک و نصب آسان:',
          mu.pageUrl || mu.subUrl || ''
        ].join('\n');
        copyTextToClipboard(msg, 'پیام آماده اشتراک کپی شد');
        bkFlashCopied(ms);
      }
      return;
    }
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
    azOpenMenu(expBtn, expMenu);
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
    syncBulkBar();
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
    var stillBlocked = 0;
    try {
      for (var i = 0; i < ids.length; i++) {
        if (action === 'enable' || action === 'disable') {
          var res = await api('/update', { id: ids[i], enabled: action === 'enable' });
          if (action === 'enable' && res && res.user && (res.user.expired || res.user.overQuota)) stillBlocked++;
        } else if (action === 'kick') await api('/kick', { id: ids[i] });
        else if (action === 'reset') await api('/reset', { id: ids[i] });
        okCount++;
      }
      selected.clear();
      if (action === 'enable' && stillBlocked > 0) {
        showToast('فعال‌سازی انجام شد؛ ' + faNum(stillBlocked) + ' کاربر همچنان منقضی یا بدون حجم است', 'warn');
      } else {
        showToast('عملیات گروهی انجام شد', 'ok');
      }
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

  // --- Row Events (works for both table rows and body-portaled dropdown menus) ---
  async function handleRowAction(b) {
    if (!b) return;
    var act = b.getAttribute('data-act');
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
        var togRes = await api('/update', { id: id, enabled: nextOn });
        if (nextOn && togRes && togRes.user && (togRes.user.expired || togRes.user.overQuota)) {
          showToast('کاربر فعال شد، اما به دلیل انقضا یا اتمام حجم همچنان مسدود است', 'warn');
        } else {
          showToast(nextOn ? 'کاربر فعال شد' : 'کاربر مسدود شد', 'ok');
        }
      } else if (act === 'addq') {
        var gb = parseFloat(b.getAttribute('data-gb')) || 0;
        var targetU = users.find(function (x) { return x.id === id; });
        if (targetU && !(targetU.quotaBytes > 0)) {
          var capOk = await azConfirm({
            title: 'محدود کردن کاربر نامحدود',
            message: 'کاربر «' + targetU.name + '» نامحدود است. با افزودن حجم، سقف مصرف روی ' + faNum(gb) + ' گیگابایت تنظیم شود؟',
            okText: 'تنظیم سقف',
            danger: true
          });
          if (!capOk) return;
        }
        await api('/update', { id: id, addQuotaGb: gb });
        showToast(faNum(gb) + ' گیگابایت حجم اضافه شد', 'ok');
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
  }
  function handlePortaledMenuClick(e) {
    var link = e.target.closest('a.az-menu-item');
    if (link) { azCloseAllMenus(); return; }
    var b = e.target.closest('[data-act]');
    if (!b) return;
    e.stopPropagation();
    azCloseAllMenus();
    handleRowAction(b);
  }
  $('azuList')?.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var act = b.getAttribute('data-act');
    if (act === 'menu') {
      e.stopPropagation();
      var menu = document.getElementById(b.getAttribute('aria-controls'));
      if (!menu) return;
      azOpenMenu(b, menu, handlePortaledMenuClick);
      return;
    }
    azCloseAllMenus();
    handleRowAction(b);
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
  window.addEventListener('az-lang-change', function () { render(); load(); });
  document.addEventListener('visibilitychange', function () { if ($('viewUsers').classList.contains('active') && document.visibilityState === 'visible') load({ fromTimer: true }); });
  (function schedule() {
    setTimeout(async function () {
      if ($('viewUsers').classList.contains('active') && document.visibilityState === 'visible') await load({ fromTimer: true });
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
  window.__bkOpenProtocolsTab = function (tab) {
    if (window.location.hash !== '#/protocols') window.location.hash = '#/protocols';
    setTimeout(function () { setActiveTab(tab || 'enable'); }, 40);
  };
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
    if ($('azpRealityMaxDiff')) $('azpRealityMaxDiff').value = r.maxTimeDiff || '1m';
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
    if ($('azpNoiseType')) $('azpNoiseType').value = tu.noiseType || 'rand';
    if ($('azpNoisePacket')) $('azpNoisePacket').value = tu.noisePacket || '10-20';
    if ($('azpNoiseDelay')) $('azpNoiseDelay').value = tu.noiseDelay || '10-16';
    if ($('azpNoiseApplyTo')) $('azpNoiseApplyTo').value = tu.noiseApplyTo || 'ip';
    $('azpXhttpMode').value = xh.mode || 'packet-up';
    $('azpXhttpAlpn').value = (xh.alpn || ['h2']).join(',');
    $('azpXhttpPad').value = xh.xPaddingBytes || '100-1000';
    if ($('azpXhttpPadHdr')) $('azpXhttpPadHdr').value = xh.xPaddingHeader || '';
    $('azpXhttpConc').value = xh.maxConcurrency || '16-32';
    if ($('azpXhttpMaxConn')) $('azpXhttpMaxConn').value = xh.maxConnections != null ? xh.maxConnections : 0;
    if ($('azpXhttpReuse')) $('azpXhttpReuse').value = xh.cMaxReuseTimes != null ? xh.cMaxReuseTimes : 0;
    if ($('azpXhttpHMaxReq')) $('azpXhttpHMaxReq').value = xh.hMaxRequestTimes || '';
    if ($('azpXhttpHMaxSec')) $('azpXhttpHMaxSec').value = xh.hMaxReusableSecs || '';
    if ($('azpXhttpHKeep')) $('azpXhttpHKeep').value = xh.hKeepAlivePeriod != null ? xh.hKeepAlivePeriod : 0;
    $('azpXhttpMaxPost').value = xh.scMaxEachPostBytes || 1000000;
    $('azpXhttpMinInt').value = xh.scMinPostsIntervalMs || 30;
    if ($('azpXhttpBufPosts')) $('azpXhttpBufPosts').value = xh.scMaxBufferedPosts != null ? xh.scMaxBufferedPosts : 30;
    $('azpXhttpXmux').checked = xh.xmux !== false;
    $('azpXhttpNoGrpc').checked = !!xh.noGRPCHeader;
    if ($('azpXhttpNoSse')) $('azpXhttpNoSse').checked = !!xh.noSSEHeader;
    $('azpMuxProto').value = tu.muxProtocol || 'h2mux';
    $('azpMuxStreams').value = tu.muxMaxStreams || 8;
    $('azpWsEarly').value = tr.wsEarlyData != null ? tr.wsEarlyData : 2560;
    if ($('azpWsHeartbeat')) $('azpWsHeartbeat').value = tr.wsHeartbeat != null ? tr.wsHeartbeat : 30;
    if ($('azpGrpcIdle')) $('azpGrpcIdle').value = tr.grpcIdleTimeout != null ? tr.grpcIdleTimeout : 60;
    if ($('azpGrpcHealth')) $('azpGrpcHealth').value = tr.grpcHealthTimeout != null ? tr.grpcHealthTimeout : 20;
    if ($('azpTcpKeepAlive')) $('azpTcpKeepAlive').value = tu.tcpKeepAliveIdle != null ? tu.tcpKeepAliveIdle : 60;
    if ($('azpConnIdle')) $('azpConnIdle').value = tu.connIdle != null ? tu.connIdle : 300;
    if ($('azpBufferSize')) $('azpBufferSize').value = tu.bufferSize != null ? tu.bufferSize : 512;
    if ($('azpDomainStrategy')) $('azpDomainStrategy').value = tu.domainStrategy || 'prefer_ipv4';
    if ($('azpSniffRouteOnly')) $('azpSniffRouteOnly').checked = !!tu.sniffRouteOnly;
    if ($('azpDirectDomains')) $('azpDirectDomains').value = (tu.customDirectDomains || []).join('\n');
    if ($('azpBlockDomains')) $('azpBlockDomains').value = (tu.customBlockDomains || []).join('\n');
    if ($('azpBlockIps')) $('azpBlockIps').value = (tu.customBlockIps || []).join('\n');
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

  function splitList(id) {
    return ($(id)?.value || '').split(/[\n,;]+/).map(function (x) { return x.trim(); }).filter(Boolean);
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
        spiderX: ($('azpRealitySpiderX').value || '/').trim(),
        maxTimeDiff: $('azpRealityMaxDiff')?.value || '1m'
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
        xPaddingHeader: ($('azpXhttpPadHdr')?.value || '').trim(),
        maxConcurrency: ($('azpXhttpConc').value || '16-32').trim(),
        maxConnections: parseInt($('azpXhttpMaxConn')?.value, 10) || 0,
        cMaxReuseTimes: parseInt($('azpXhttpReuse')?.value, 10) || 0,
        hMaxRequestTimes: ($('azpXhttpHMaxReq')?.value || '').trim(),
        hMaxReusableSecs: ($('azpXhttpHMaxSec')?.value || '').trim(),
        hKeepAlivePeriod: parseInt($('azpXhttpHKeep')?.value, 10) || 0,
        scMaxEachPostBytes: parseInt($('azpXhttpMaxPost').value, 10) || 1000000,
        scMinPostsIntervalMs: parseInt($('azpXhttpMinInt').value, 10) || 30,
        scMaxBufferedPosts: parseInt($('azpXhttpBufPosts')?.value, 10) || 30,
        xmux: $('azpXhttpXmux').checked,
        noGRPCHeader: $('azpXhttpNoGrpc').checked,
        noSSEHeader: $('azpXhttpNoSse') ? $('azpXhttpNoSse').checked : false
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
        noiseType: $('azpNoiseType')?.value || 'rand',
        noisePacket: ($('azpNoisePacket')?.value || '10-20').trim(),
        noiseDelay: ($('azpNoiseDelay')?.value || '10-16').trim(),
        noiseApplyTo: $('azpNoiseApplyTo')?.value || 'ip',
        muxProtocol: $('azpMuxProto').value,
        muxMaxStreams: parseInt($('azpMuxStreams').value, 10) || 8,
        tcpCongestion: $('azpTcpCc').value,
        tcpKeepAliveIdle: parseInt($('azpTcpKeepAlive')?.value, 10) || 60,
        connIdle: parseInt($('azpConnIdle')?.value, 10) || 300,
        bufferSize: parseInt($('azpBufferSize')?.value, 10) || 512,
        domainStrategy: $('azpDomainStrategy')?.value || 'prefer_ipv4',
        sniffRouteOnly: $('azpSniffRouteOnly') ? $('azpSniffRouteOnly').checked : false,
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
        blockQuic: $('azpBlockQuic').checked,
        customDirectDomains: splitList('azpDirectDomains'),
        customBlockDomains: splitList('azpBlockDomains'),
        customBlockIps: splitList('azpBlockIps')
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
  function randHex(bytes) {
    try {
      var arr = new Uint8Array(bytes);
      window.crypto.getRandomValues(arr);
      return Array.from(arr, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    } catch (_) {
      var s = '';
      for (var i = 0; i < bytes * 2; i++) s += Math.floor(Math.random() * 16).toString(16);
      return s;
    }
  }
  $('azpPathRandomBtn')?.addEventListener('click', function () {
    if ($('azpPathVlessWs')) $('azpPathVlessWs').value = '/ws-' + randHex(5);
    if ($('azpPathVmessWs')) $('azpPathVmessWs').value = '/vm-' + randHex(5);
    if ($('azpPathTrojanWs')) $('azpPathTrojanWs').value = '/tr-' + randHex(5);
    if ($('azpPathXhttp')) $('azpPathXhttp').value = '/xh-' + randHex(6);
    if ($('azpPathGrpc')) $('azpPathGrpc').value = 'svc' + randHex(4);
    if (window.__bkDirty) window.__bkDirty.set('protocols', true);
    showToast('مسیرهای تصادفی ساخته شد؛ برای اعمال ذخیره کنید', 'info');
  });
  $('azpPathResetBtn')?.addEventListener('click', function () {
    ['azpPathVlessWs', 'azpPathVmessWs', 'azpPathTrojanWs', 'azpPathXhttp', 'azpPathGrpc'].forEach(function (id) {
      var el = $(id); if (el) el.value = '';
    });
    if (window.__bkDirty) window.__bkDirty.set('protocols', true);
    showToast('مسیرها خالی شد؛ برای اعمال ذخیره کنید', 'info');
  });
  $('azpExportJsonBtn')?.addEventListener('click', function () {
    try {
      var blob = new Blob([JSON.stringify(collectPayload(), null, 2)], { type: 'application/json;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'azpanel-protocols-v4.0.9.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      showToast('فایل JSON دانلود شد', 'ok');
    } catch (err) {
      showToast(err.message || 'خطا در ساخت خروجی JSON', 'bad');
    }
  });
  $('azpImportJsonBtn')?.addEventListener('click', function () {
    $('azpImportFile')?.click();
  });
  $('azpImportFile')?.addEventListener('change', function (e) {
    var file = e.target && e.target.files && e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result || ''));
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('invalid');
        var proto = (parsed.protocols && typeof parsed.protocols === 'object') ? parsed.protocols : parsed;
        fillForm(proto, null);
        if (window.__bkDirty) window.__bkDirty.set('protocols', true);
        showToast('تنظیمات پروتکل از فایل JSON بارگذاری شد؛ برای اعمال ذخیره کنید', 'info');
      } catch (_) {
        showToast('فایل JSON نامعتبر است', 'bad');
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  });

  // --- Live Config Preview Modal (3x-ui style) ---
  var previewData = {};
  var activePrevTab = 'singboxServer';
  var prevLastFocus = null;
  function renderPreviewTab(tab) {
    activePrevTab = tab || 'singboxServer';
    document.querySelectorAll('#azpPreviewTabs .az-subtab').forEach(function (btn) {
      var on = btn.getAttribute('data-prevtab') === activePrevTab;
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    var code = $('azpPreviewCode');
    if (!code) return;
    var val = previewData[activePrevTab];
    if (val == null || val === '') code.textContent = '// Not available yet (engine inactive or empty)';
    else if (typeof val === 'string') code.textContent = val;
    else code.textContent = JSON.stringify(val, null, 2);
  }
  function closePreviewModal() {
    var m = $('protoPreviewModal');
    if (!m || !m.classList.contains('open')) return;
    m.classList.remove('open');
    azSyncBodyLock();
    if (prevLastFocus && typeof prevLastFocus.focus === 'function') { try { prevLastFocus.focus(); } catch (_) {} }
  }
  $('azpPreviewBtn')?.addEventListener('click', async function () {
    var m = $('protoPreviewModal');
    var code = $('azpPreviewCode');
    if (!m) return;
    prevLastFocus = document.activeElement;
    if (code) code.textContent = 'در حال بارگذاری…';
    m.classList.add('open');
    azSyncBodyLock();
    try {
      var d = await bkFetchJson(API_ROOT + '/api/protocols/preview');
      previewData = {
        singboxServer: d.singboxServer,
        xrayServer: d.xrayServer,
        xrayClient: d.xrayClient,
        singboxClient: d.singboxClient,
        clashYaml: d.clashYaml
      };
      renderPreviewTab(activePrevTab);
    } catch (err) {
      if (code) code.textContent = err.message || 'خطا در دریافت پیش‌نمایش کانفیگ';
      showToast(err.message || 'خطا در دریافت پیش‌نمایش کانفیگ', 'bad');
    }
  });
  $('azpPreviewTabs')?.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-prevtab]');
    if (b) renderPreviewTab(b.getAttribute('data-prevtab'));
  });
  $('azpPreviewCopyBtn')?.addEventListener('click', function () {
    var txt = $('azpPreviewCode')?.textContent || '';
    if (txt) copyTextToClipboard(txt, 'محتوا کپی شد');
  });
  $('protoPreviewCloseBtn')?.addEventListener('click', closePreviewModal);
  $('protoPreviewDoneBtn')?.addEventListener('click', closePreviewModal);
  $('protoPreviewModal')?.addEventListener('click', function (e) { if (e.target.id === 'protoPreviewModal') closePreviewModal(); });
  document.addEventListener('keydown', function (e) {
    var m = $('protoPreviewModal');
    if (!m || !m.classList.contains('open')) return;
    if (e.key === 'Escape' && !$('confirmModal')?.classList.contains('open')) { e.preventDefault(); closePreviewModal(); return; }
    azTrapFocus(m, e);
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
  var lastHealthySnis = [];
  $('azpProbeSniBtn')?.addEventListener('click', async function () {
    var b = $('azpProbeSniBtn'), box = $('azpSniResults'), pickBtn = $('azpPickHealthySniBtn');
    var list = ($('azpRealityTargets').value || '').split(/[\n,;\s]+/).map(function (x) { return x.trim(); }).filter(Boolean);
    if (!list.length) { showToast('ابتدا حداقل یک دامنه وارد کنید', 'warn'); return; }
    lastHealthySnis = [];
    if (pickBtn) pickBtn.hidden = true;
    b.disabled = true; box.hidden = false; box.innerHTML = '<div class="az-sni-row">در حال بررسی…</div>';
    try {
      var d = await bkFetchJson(API_ROOT + '/api/protocols/probe-sni', { method: 'POST', body: { targets: list, port: parseInt($('azpRealityPort').value, 10) || 443 } });
      var results = d.results || [];
      lastHealthySnis = results.filter(function (r) { return r && r.ok && r.target; }).map(function (r) { return r.target; });
      if (pickBtn) pickBtn.hidden = lastHealthySnis.length === 0;
      box.innerHTML = results.map(function (r) {
        return '<div class="az-sni-row ' + (r.ok ? 'ok' : 'bad') + '"><b dir="ltr">' + escapeHtml(r.target) + '</b><span dir="ltr">' + (r.ok ? (escapeHtml(r.tlsVersion) + (r.h2 ? ' · h2' : '') + ' · ' + faNum(r.ms) + ' ms') : escapeHtml(r.error || 'خطا')) + '</span></div>';
      }).join('');
    } catch (err) { box.innerHTML = '<div class="az-sni-row bad">' + escapeHtml(err.message || 'خطا') + '</div>'; }
    b.disabled = false;
  });
  $('azpPickHealthySniBtn')?.addEventListener('click', function () {
    if (!lastHealthySnis.length || !$('azpRealityTargets')) return;
    $('azpRealityTargets').value = lastHealthySnis.slice(0, 6).join('\n');
    if (window.__bkDirty) window.__bkDirty.set('protocols', true);
    showToast('فقط SNIهای سالم نگه داشته شدند؛ برای اعمال ذخیره کنید', 'info');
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
      .replace(/\{username\}/gi, vars.user || 'Ali')
      .replace(/\{user\}/gi, vars.user || 'Ali')
      .replace(/\{data\}/gi, vars.data || '12.5GB')
      .replace(/\{time\}/gi, vars.time || '20')
      .replace(/\{status\}/gi, vars.status || '✅')
      .replace(/\{subName\}/gi, vars.subName || 'AZ')
      .replace(/\{prefix\}/gi, vars.prefix || '')
      .replace(/\{remaining\}/gi, '12.5 GB left')
      .replace(/\{used\}/gi, '37.5 GB')
      .replace(/\{quota\}/gi, '50 GB')
      .replace(/\{days\}/gi, '20')
      .replace(/\{percent\}/gi, '75%')
      .replace(/\{index\}/gi, vars.index || '01')
      .replace(/\{sni\}/gi, vars.sni || '')
      .replace(/\{clean\}/gi, vars.clean || '')
      .replace(/\s*\|\s*\|\s*/g, ' | ')
      .replace(/\s{2,}/g, ' ')
      .replace(/^[\s|·-]+|[\s|·-]+$/g, '')
      .trim();
  }
  function updateRemarkPreview() {
    var defTpl = '{BRAND} {USERNAME}👤 ({DATA}🔋)({TIME}📆)({STATUS})';
    var tpl = ($('azbRemarkTpl')?.value || defTpl);
    var subTpl = ($('azbSubTitleTpl')?.value || defTpl);
    var brand = ($('azbBrandName')?.value || 'AZ').trim();
    var prefix = ($('azbNodePrefix')?.value || '');
    var nn = collectNodeNames();
    var subOut = formatSample(subTpl, { flag: '🇩🇪', brand: brand, user: 'Ali', data: '12.5GB', time: '20', status: '✅', subName: '🇩🇪 ' + brand });
    azSetText('azbSubTitlePreview', subOut || brand);
    var rName = nn['VLESS-REALITY'] || 'VLESS REALITY';
    azSetText('azbRemarkPreview', formatSample(tpl, { flag: '🇩🇪', type: rName, brand: brand, user: 'Ali', data: '12.5GB', time: '20', status: '✅', prefix: prefix, index: '01' }));
    var listEl = $('azbLiveRemarkList');
    if (listEl) {
      listEl.innerHTML = [
        formatSample(tpl, { flag: '🇩🇪', type: rName, brand: brand, user: 'Ali', data: '∞', time: '∞', status: '✅', prefix: prefix, index: '01' }),
        formatSample(tpl, { flag: '🇩🇪', type: rName, brand: brand, user: 'Ali', data: '12.5GB', time: '20', status: '✅', prefix: prefix, index: '02' }),
        formatSample(tpl, { flag: '🇩🇪', type: rName, brand: brand, user: 'Ali', data: '0GB', time: '0', status: '❌', prefix: prefix, index: '03' })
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
    if (e.target.closest('.azb-pane[data-bpane="security"]') || e.target.closest('.azb-pane[data-bpane="appearance"]')) return;
    if (e.target.id === 'azbRemarkTpl' || e.target.id === 'azbSubTitleTpl' || e.target.id === 'azbBrandName' || e.target.id === 'azbNodePrefix' || e.target.hasAttribute('data-nnkey')) updateRemarkPreview();
    if (window.__bkDirty) window.__bkDirty.set('branding', true);
  });
  $('viewBranding').addEventListener('change', function (e) {
    if (e.target.closest('.azb-pane[data-bpane="security"]') || e.target.closest('.azb-pane[data-bpane="appearance"]')) return;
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

  // --- SSL / HTTPS Certificate Manager (Settings -> Security) ---
  function renderCertStatus(c) {
    if (!c || !$('azsCertSection')) return;
    var badge = $('azCertBadge'), badgeTxt = $('azCertBadgeTxt');
    var dot = badge ? badge.querySelector('.az-dot') : null;
    var cls = 'off', dotCls = 'idle', label = 'گواهی ناموجود';
    if (c.state === 'edge') { cls = 'ok'; dotCls = 'ok'; label = 'مدیریت‌شده توسط پلتفرم'; }
    else if (c.state === 'valid') { cls = 'ok'; dotCls = 'ok'; label = 'معتبر (Let\'s Encrypt)'; }
    else if (c.state === 'expiring') { cls = 'warn'; dotCls = 'warn'; label = 'در حال انقضا'; }
    else if (c.state === 'mismatch') { cls = 'warn'; dotCls = 'warn'; label = 'عدم تطابق دامنه'; }
    else if (c.state === 'self-signed') { cls = 'warn'; dotCls = 'warn'; label = 'Self-Signed'; }
    if (badge) badge.className = 'az-badge ' + cls;
    if (dot) dot.className = 'az-dot ' + dotCls;
    if (badgeTxt) badgeTxt.textContent = label;
    azSetText('azCertSubject', c.subject || c.domain || '—');
    azSetText('azCertIssuer', c.onEdge ? 'Platform Edge TLS' : (c.selfSigned ? 'Self-Signed' : (c.issuer || 'CA')));
    azSetText('azCertDays', c.onEdge ? '∞' : (c.daysLeft ? (faNum(c.daysLeft) + ' روز') : '—'));
    azSetText('azCertExpiry', c.validTo ? new Date(c.validTo).toISOString().slice(0, 10) : '—');
    var errBox = $('azCertErrBox'), errTxt = $('azCertErrTxt');
    if (errBox && errTxt) {
      if (c.lastError) { errTxt.textContent = c.lastError; errBox.hidden = false; }
      else { errTxt.textContent = ''; errBox.hidden = true; }
    }
    if ($('azCertDomain') && document.activeElement !== $('azCertDomain')) $('azCertDomain').value = c.configuredDomain || '';
    if ($('azCertEmail') && document.activeElement !== $('azCertEmail')) $('azCertEmail').value = c.email || '';
    if ($('azCertAuto')) $('azCertAuto').checked = c.autoRenew !== false;
    var renewBtn = $('azCertRenewBtn');
    if (renewBtn) renewBtn.disabled = !!c.onEdge || !!c.busy;
  }
  async function loadCertStatus() {
    if (!$('azsCertSection')) return;
    try {
      var d = await bkFetchJson(API_ROOT + '/api/cert');
      if (d && d.ok && d.cert) renderCertStatus(d.cert);
    } catch (_) {}
  }
  $('azCertSaveBtn')?.addEventListener('click', async function () {
    var b = $('azCertSaveBtn'); b.disabled = true; b.classList.add('is-loading');
    try {
      var d = await bkFetchJson(API_ROOT + '/api/cert/settings', {
        method: 'POST',
        body: {
          domain: ($('azCertDomain')?.value || '').trim(),
          email: ($('azCertEmail')?.value || '').trim(),
          autoRenew: !!($('azCertAuto')?.checked)
        }
      });
      if (d && d.cert) renderCertStatus(d.cert);
      showToast('تنظیمات گواهی SSL ذخیره شد', 'ok');
    } catch (err) {
      showToast(err.message || 'ذخیره نشد', 'bad');
    }
    b.disabled = false; b.classList.remove('is-loading');
  });
  $('azCertRenewBtn')?.addEventListener('click', async function () {
    var b = $('azCertRenewBtn'); b.disabled = true; b.classList.add('is-loading');
    try {
      showToast('در حال ارتباط با Let\'s Encrypt…', 'info');
      var d = await bkFetchJson(API_ROOT + '/api/cert/renew', {
        method: 'POST',
        body: {
          domain: ($('azCertDomain')?.value || '').trim(),
          email: ($('azCertEmail')?.value || '').trim(),
          autoRenew: !!($('azCertAuto')?.checked)
        }
      });
      if (d && d.cert) renderCertStatus(d.cert);
      showToast('گواهی SSL صادر/تمدید و اعمال شد', 'ok');
      if (window.__bkReloadGate) window.__bkReloadGate();
    } catch (err) {
      showToast(err.message || 'صدور/تمدید گواهی ناموفق بود', 'bad');
      loadCertStatus();
    }
    b.disabled = false; b.classList.remove('is-loading');
  });
  $('azCertSelfBtn')?.addEventListener('click', async function () {
    if (!(await azConfirm({ title: 'بازتولید گواهی Self-Signed', message: 'گواهی فعلی با یک گواهی Self-Signed جدید (۳۶۵ روزه) جایگزین شود؟', okText: 'بازتولید', danger: true }))) return;
    var b = $('azCertSelfBtn'); b.disabled = true; b.classList.add('is-loading');
    try {
      var d = await bkFetchJson(API_ROOT + '/api/cert/self-signed', {
        method: 'POST',
        body: { domain: ($('azCertDomain')?.value || '').trim() }
      });
      if (d && d.cert) renderCertStatus(d.cert);
      showToast('گواهی Self-Signed جدید ساخته و اعمال شد', 'ok');
      if (window.__bkReloadGate) window.__bkReloadGate();
    } catch (err) {
      showToast(err.message || 'ناموفق بود', 'bad');
    }
    b.disabled = false; b.classList.remove('is-loading');
  });
  window.addEventListener('hashchange', function () {
    if (/security/.test(window.location.hash)) loadCertStatus();
  });

  load();
  loadCertStatus();
})();

// --- Command Palette (Ctrl/⌘ + K) ---
(function () {
  var ICON = {
    page: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    userPlus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/>',
    sliders: '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
    chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    activity: '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    palette: '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
    reset: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    download: '<path d="M12 17V3"/><path d="m6 11 6 6 6-6"/><path d="M19 21H5"/>',
    bolt: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
    kbd: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="M6 8h.001M10 8h.001M14 8h.001M18 8h.001M8 12h.001M12 12h.001M16 12h.001M7 16h10"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
    tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
    layers: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>',
    grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    sparkle: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>'
  };
  var PAGE_ICON = {
    home: ICON.home,
    users: ICON.users,
    protocols: ICON.sliders,
    usage: ICON.chart,
    'settings-brand': ICON.sparkle,
    'settings-appearance': ICON.palette,
    'settings-naming': ICON.tag,
    'settings-layout': ICON.grid,
    'settings-sections': ICON.layers,
    'settings-health': ICON.activity,
    'settings-security': ICON.shield
  };
  function buildItems() {
    var tr = function (fa, en) { return window.__azT ? window.__azT(fa, en) : fa; };
    var gPages = tr('صفحه‌ها', 'Pages');
    var gActions = tr('کارها', 'Actions');
    var gTheme = tr('ظاهر و تم', 'Appearance');
    var items = [];
    document.querySelectorAll('.az-side a[data-page]').forEach(function (el) {
      var label = (el.textContent || '').trim().replace(/\d+|[۰-۹]+/g, '').trim();
      var href = el.getAttribute('href');
      var pg = el.getAttribute('data-page') || '';
      if (href && label) items.push({ group: gPages, label: label, hint: tr('رفتن به ', 'Go to ') + label, icon: PAGE_ICON[pg] || ICON.page, run: function () { location.hash = href; } });
    });
    items.push({ group: gActions, label: tr('کاربر جدید', 'New user'), hint: tr('ساخت اشتراک جدید', 'Create a new subscription'), icon: ICON.userPlus, run: function () {
      location.hash = '#/users'; setTimeout(function () { document.getElementById('azuNewBtn')?.click(); }, 90);
    }});
    items.push({ group: gActions, label: tr('ری‌استارت موتورها', 'Restart engines'), hint: tr('بارگذاری مجدد sing-box و xray', 'Reload sing-box and Xray'), icon: ICON.refresh, run: async function () {
      try { await bkFetchJson(API_ROOT + '/api/engines/restart', { method: 'POST', body: {} }); showToast(tr('موتورها مجدداً بارگذاری شدند', 'Engines reloaded'), 'ok'); }
      catch (err) { showToast(err.message || tr('خطا', 'Error'), 'bad'); }
    }});
    items.push({ group: gActions, label: tr('ری‌استارت پنل', 'Restart panel'), hint: tr('راه‌اندازی مجدد پنل و موتورها', 'Restart panel and proxy engines'), icon: ICON.refresh, run: function () {
      document.getElementById('azRestartPanelBtn')?.click();
    }});
    items.push({ group: gActions, label: tr('بازگشت به تنظیمات اولیه', 'Factory reset'), hint: tr('بازنشانی پنل در بخش سلامت', 'Open panel reset inside Health & Logs'), icon: ICON.reset, run: function () {
      location.hash = '#/settings/health'; setTimeout(function () { document.getElementById('azhResetCard')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 180);
    }});
    items.push({ group: gActions, label: tr('تست سریع همه کانفیگ‌ها', 'Quick test all configs'), hint: tr('رفتن به تنظیمات سلامت و اجرای تست', 'Open Health & Logs and run probes'), icon: ICON.bolt, run: function () {
      location.hash = '#/settings/health'; setTimeout(function () { document.getElementById('azhRun')?.click(); }, 180);
    }});
    items.push({ group: gActions, label: tr('بروزرسانی پنل و هسته‌ها', 'Panel & core updates'), hint: tr('باز کردن پنجره بررسی بروزرسانی', 'Open updates dialog'), icon: ICON.download, run: function () {
      document.getElementById('azUpdatesBtn')?.click();
    }});
    items.push({ group: gActions, label: tr('راهنمای کلیدهای میانبر', 'Keyboard shortcuts'), hint: tr('نمایش لیست میانبرهای صفحه‌کلید (?)', 'Show keyboard shortcuts (?)'), icon: ICON.kbd, run: function () {
      window.__azOpenShortcuts?.();
    }});
    items.push({ group: gTheme, label: tr('رنگ سبز نعنایی', 'Mint green accent'), hint: tr('رنگ تاکیدی پیش‌فرض AZ Panel', 'Default AZ Panel accent'), icon: ICON.sparkle, run: function () { window.__azTheme?.setAccent('default'); }});
    items.push({ group: gTheme, label: tr('رنگ آبی فولادی', 'Steel blue accent'), hint: tr('رنگ تاکیدی کلاسیک PasarGuard', 'Classic PasarGuard accent'), icon: ICON.palette, run: function () { window.__azTheme?.setAccent('steel'); }});
    items.push({ group: gTheme, label: tr('تم روشن', 'Light mode'), hint: tr('تغییر حالت پنل به روشن', 'Switch panel to light mode'), icon: ICON.sun, run: function () { window.__azTheme?.setMode('light'); }});
    items.push({ group: gTheme, label: tr('تم تیره', 'Dark mode'), hint: tr('تغییر حالت پنل به تیره', 'Switch panel to dark mode'), icon: ICON.moon, run: function () { window.__azTheme?.setMode('dark'); }});
    items.push({ group: gTheme, label: tr('همگام با سیستم', 'System theme'), hint: tr('انتخاب خودکار حالت بر اساس سیستم‌عامل', 'Follow operating system theme'), icon: ICON.monitor, run: function () { window.__azTheme?.setMode('system'); }});
    items.push({ group: gTheme, label: tr('تنظیمات ظاهر و تم', 'Appearance settings'), hint: tr('پالت رنگ، رنگ تاکیدی، سبک و انحنای گوشه‌ها', 'Palette, accent, style & radius'), icon: ICON.palette, run: function () { location.hash = '#/settings/appearance'; }});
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
    filtered = items.slice(); renderList(); backdrop.classList.add('open'); azSyncBodyLock();
    setTimeout(function () { if (input) input.focus(); }, 20);
  }
  function closePalette() { backdrop?.classList.remove('open'); azSyncBodyLock(); }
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
    svg.appendChild(el('path', { d: linePath(ulTop), fill: 'none', stroke: 'var(--chart-1)', 'stroke-width': '2', 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round' }));
    svg.appendChild(el('path', { d: linePath(dlTop), fill: 'none', stroke: 'var(--chart-2)', 'stroke-width': '2.2', 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round' }));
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
        '<path d="' + ulL + '" fill="none" stroke="var(--chart-1)" stroke-width="1.8" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>' +
        '<path d="' + dlL + '" fill="none" stroke="var(--chart-2)" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>';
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
  var state = { data: null, results: null, busy: false, at: 0, logEngine: 'singbox', lastSys: null };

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
    azSetText('homeHealthPill', faNum(score) + '/' + faNum(100));
    pgSetRing('pgRingNodes', score);
    azSetText('pgEngScore', faNum(score) + ' / ' + faNum(100));
  }
  function hIco(d, cls) {
    return '<svg class="' + (cls || 'azh-fact-ico') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  }
  var HICO = {
    cpu: '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"/>',
    zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
    nodes: '<rect width="20" height="8" x="2" y="2" rx="2"/><rect width="20" height="8" x="2" y="14" rx="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    plug: '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>',
    mem: '<path d="M6 19v-3M10 19v-3M14 19v-3M18 19v-3M8 11V9M16 11V9M12 11V9"/><path d="M2 15h20"/><path d="M2 7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1.1a2 2 0 0 0 0 3.837V17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5.1a2 2 0 0 0 0-3.837Z"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    warn: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    err: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>'
  };
  function fact(label, value, tone, ltr, icon) {
    return '<div class="azh-fact"' + (tone ? ' data-tone="' + tone + '"' : '') + '>' +
      '<span class="azh-fact-k">' + (icon ? hIco(icon) : '') + '<span>' + escapeHtml(label) + '</span></span>' +
      '<b class="azh-fact-v"' + (ltr ? ' dir="ltr"' : '') + '>' + escapeHtml(value) + '</b></div>';
  }
  function renderFacts(d) {
    var box = $('azhFacts'); if (!box || !d) return;
    var c = d.checks || {}, eng = c.engines || {}, q = d.quality || {}, cert = c.cert;
    var html = '';
    html += fact('موتور sing-box', eng.singbox ? ('v' + (eng.singboxVersion || '?')) : 'اجرا نشده', eng.singbox ? 'ok' : 'bad', true, HICO.cpu);
    html += fact('موتور Xray', eng.xray ? ('v' + (eng.xrayVersion || '?')) : 'غیرفعال', eng.xray ? 'ok' : 'idle', true, HICO.zap);
    html += fact('کانفیگ‌های خروجی', faNum(q.total || 0) + ' کل (' + faNum(q.reality || 0) + ' Reality)', 'ok', false, HICO.nodes);
    html += fact('نقاط Reality', faNum((d.reality || []).length), 'ok', false, HICO.shield);
    html += fact('DNS سرور', c.dns && c.dns.system && c.dns.system.ok ? (c.dns.system.ms + ' ms') : 'خطا', c.dns && c.dns.system && c.dns.system.ok ? 'ok' : 'bad', true, HICO.globe);
    if (cert) html += fact('گواهی TLS', faNum(cert.daysLeft) + ' روز', cert.daysLeft <= 7 ? 'warn' : 'ok', false, HICO.lock);
    html += fact('پورت عمومی', String(c.publicPort || '—'), 'idle', true, HICO.plug);
    box.innerHTML = html;
  }
  function renderSystem(sys) {
    var box = $('azhSystem'); if (!box || !sys) return;
    state.lastSys = sys;
    var pct = sys.mem ? Math.min(100, Math.max(0, sys.mem.pct || 0)) : 0;
    var memTone = pct >= 85 ? 'bad' : (pct >= 70 ? 'warn' : 'ok');
    var loads = Array.isArray(sys.loadAvg) ? sys.loadAvg : (Array.isArray(sys.load) ? sys.load : []);
    var loadStr = loads.length ? (' · Load: ' + Number(loads[0] || 0).toFixed(2)) : '';
    box.innerHTML =
      '<div class="az-sys-card">' +
        '<div class="az-sys-top"><span class="az-sys-top-k">' + hIco(HICO.mem, 'az-sys-ico') + '<span>مصرف رم سرور</span></span><b>' + faNum(pct) + '٪</b></div>' +
        '<div class="az-sys-bar ' + memTone + '"><i style="width:' + pct + '%"></i></div>' +
        '<small>' + bkFmtBytes(sys.mem ? sys.mem.used : 0) + ' از ' + bkFmtBytes(sys.mem ? sys.mem.total : 0) + '</small>' +
      '</div>' +
      '<div class="az-sys-card">' +
        '<div class="az-sys-top"><span class="az-sys-top-k">' + hIco(HICO.cpu, 'az-sys-ico') + '<span>پردازنده و حافظه پنل</span></span><bdi dir="ltr"><b>' + (sys.cpuCount || 1) + ' vCPU</b></bdi></div>' +
        '<small dir="ltr">Heap: ' + azFmtRate(sys.proc ? sys.proc.heapUsed : 0) + ' · RSS: ' + azFmtRate(sys.proc ? sys.proc.rss : 0) + loadStr + '</small>' +
      '</div>' +
      '<div class="az-sys-card">' +
        '<div class="az-sys-top"><span class="az-sys-top-k">' + hIco(HICO.clock, 'az-sys-ico') + '<span>محیط اجرا</span></span><bdi dir="ltr"><b>' + escapeHtml(sys.nodeVersion || '') + '</b></bdi></div>' +
        '<small><bdi dir="ltr">' + escapeHtml((sys.platform || '') + ' / ' + (sys.arch || '')) + '</bdi> · ' + (window.__azT ? window.__azT('آپ‌تایم: ', 'Uptime: ') : 'آپ‌تایم: ') + bkFmtUptime(sys.uptimeSec) + '</small>' +
      '</div>';
  }
  function renderWarnings(d) {
    var box = $('azhWarn'); if (!box) return;
    var list = (d && d.warnings) || [], advice = (d && d.advisories) || [];
    if (!list.length && !advice.length) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    var html = '';
    if (list.length) html += '<div class="azh-warn-head">' + hIco(HICO.warn, 'azh-inline-ico') + '<span>' + faNum(list.length) + ' مورد نیازمند توجه</span></div><ul>' + list.map(function (w) { return '<li>' + escapeHtml(w) + '</li>'; }).join('') + '</ul>';
    if (advice.length) html += '<div class="azh-advice-head">' + hIco(HICO.bulb, 'azh-inline-ico') + '<span>پیشنهاد بهینه‌سازی</span></div><ul>' + advice.map(function (w) { return '<li>' + escapeHtml(w) + '</li>'; }).join('') + '</ul>';
    box.innerHTML = html;
  }
  function isBenignLogLine(text) {
    var s = String(text || '');
    if (!s) return false;
    if (/FATAL|panic:|bind:|address already in use|permission denied|authentication failed|failed to listen|failed to start|no such file|invalid config|parse config/i.test(s)) return false;
    return /is deprecated|Please migrate|transport\/internet\/splithttp:\s*failed to serve HTTP for XHTTP\s*>\s*http:\s*Server closed|inbound\/vless\[vless-reality-in(?:-\d+)?\]:\s*process connection from 127\.0\.0\.1:\d+:\s*(?:EOF|connection reset by peer|broken pipe|use of closed network connection|i\/o timeout|TLS handshake:\s*REALITY:\s*processed invalid connection)|inbound\/(?:vless|vmess|trojan)\[(?:vless-ws-in|vless-ws-tls-in|vmess-ws-in|trojan-ws-in|vless-grpc-in|vless-grpc-tls-in|trojan-grpc-tls-in)\]:\s*process connection from 127\.0\.0\.1:\d+:\s*(?:EOF|connection reset by peer|broken pipe|use of closed network connection|failed to read request|bad request|invalid request version|context canceled|i\/o timeout|http:\s*Server closed)|process connection from .+:\d+:\s*(?:EOF|connection reset by peer|broken pipe|use of closed network connection|context canceled|client disconnected|read:\s*connection reset by peer|write:\s*broken pipe|read tcp .*: connection reset by peer|write tcp .*: broken pipe|i\/o timeout|http:\s*Server closed)|rejected\s+proxy\/(?:vless|vmess|trojan).*(?:EOF|connection reset by peer|broken pipe|use of closed network connection|failed to read request|invalid request version)/i.test(s);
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
    box.innerHTML = '<div class="azh-errors-head"><b class="azh-errors-head-title">' + hIco(HICO.err, 'azh-inline-ico') + '<span>آخرین خطاهای موتورها</span></b><small style="color:var(--text-muted)">خطوط عادی ری‌لود فیلتر شده‌اند</small></div>' +
      items.slice(-5).map(function (it) {
        return '<div class="azh-err-line"><span class="azh-err-eng" data-eng="' + escapeHtml(it.eng) + '">' + escapeHtml(it.eng) + '</span><code dir="ltr">' + escapeHtml(String(it.text).slice(0, 260)) + '</code></div>';
      }).join('');
  }
  function pill(level, text) {
    var p = $('azhPill'); if (!p) return;
    var tone = (level === 'ok' || level === 'warn' || level === 'bad') ? level : (level ? 'ok' : 'bad');
    var dot = p.querySelector('.az-dot');
    if (dot) {
      dot.classList.toggle('ok', tone === 'ok');
      dot.classList.toggle('warn', tone === 'warn');
      dot.classList.toggle('bad', tone === 'bad');
      dot.classList.remove('idle');
    }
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
    var isEn = !!(window.__azLang && window.__azLang() === 'en');
    var bits = [];
    if (state.at) bits.push((isEn ? 'Last test: ' : 'آخرین تست: ') + new Date(state.at).toLocaleTimeString(isEn ? 'en-US' : 'fa-IR'));
    var tested = (state.results || []).filter(function (r) { return !r.skipped; });
    if (tested.length) {
      var okCnt = tested.filter(function (r) { return r.ok; }).length;
      bits.push(isEn ? (okCnt + ' of ' + tested.length + ' configs connected') : (faNum(okCnt) + ' از ' + faNum(tested.length) + ' کانفیگ متصل'));
    }
    box.textContent = bits.join(' · ');
  }
  async function loadSystem() {
    try { var s = await bkFetchJson(API_ROOT + '/api/system'); if (s && s.system) renderSystem(s.system); } catch (_) {}
  }
  var lastLogLines = [], logLevel = 'all';
  function logFileName() {
    if (state.logEngine === 'xray') return 'xray.log';
    return 'sing-box.log';
  }
  function paintLogs() {
    var box = $('azLogBox'); if (!box) return;
    azSetText('azLogTitle', logFileName());
    var tr = window.__azT || function (fa) { return fa; };
    if (!lastLogLines.length) { box.textContent = tr('فایل لاگ ' + state.logEngine + ' خالی است.', state.logEngine + ' log file is empty.'); return; }
    var filtered = lastLogLines.filter(function (line) {
      if (logLevel === 'err') return /FATAL|ERROR|panic|failed|\bERR\b/i.test(line) && !isBenignLogLine(line);
      if (logLevel === 'warn') return /WARN|FATAL|ERROR|panic|failed|\bERR\b/i.test(line) && !isBenignLogLine(line);
      return true;
    });
    if (!filtered.length) { box.textContent = tr('موردی با این فیلتر پیدا نشد.', 'No log entries match this filter.'); return; }
    box.innerHTML = filtered.map(function (line) {
      var cls = (!isBenignLogLine(line) && /FATAL|ERROR|panic|failed|\bERR\b/i.test(line)) ? 'err' : ((!isBenignLogLine(line) && /WARN/i.test(line)) ? 'warn' : (/INFO|\bINF\b/i.test(line) ? 'info' : ''));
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
    } catch (err) {
      var tr = window.__azT || function (fa) { return fa; };
      box.textContent = tr('خطا در خواندن لاگ: ', 'Failed to read log: ') + (err.message || '');
    }
  }
  $('azLogLevel')?.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-lvl]'); if (!b) return;
    logLevel = b.getAttribute('data-lvl') || 'all';
    document.querySelectorAll('#azLogLevel button').forEach(function (x) { x.classList.toggle('on', x === b); });
    paintLogs();
  });
  $('azLogClear')?.addEventListener('click', async function () {
    var btn = $('azLogClear'); if (btn) btn.disabled = true;
    try {
      await bkFetchJson(API_ROOT + '/api/logs/clear', { method: 'POST', body: { engine: state.logEngine } });
      showToast('لاگ پاک شد', 'ok');
      await loadLogs();
      await load();
    } catch (err) { showToast(err.message || 'پاک کردن لاگ ناموفق بود', 'bad'); }
    if (btn) btn.disabled = false;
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
    a.download = logFileName();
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
      var score = scoreOf(d, state.results);
      renderFacts(d); renderWarnings(d); renderEngineErrors(d); paintScore(score);
      var eng = (d.checks && d.checks.engines) || {};
      var dnsOk = !(d.checks && d.checks.dns && d.checks.dns.system && d.checks.dns.system.ok === false);
      var sev = (d.ok && score >= 80) ? 'ok' : ((eng.singbox && dnsOk && score >= 55) ? 'warn' : 'bad');
      pill(sev, sev === 'ok' ? 'همه‌چیز سالم است' : 'نیازمند توجه');
      if (window.__bkShell && typeof window.__bkShell.setHealth === 'function') {
        window.__bkShell.setHealth(sev, sev === 'ok' ? 'سالم' : (sev === 'warn' ? 'نیازمند توجه' : 'بررسی لازم'));
      }
    } catch (_) { pill('bad', 'اتصال به سرور برقرار نشد'); paintScore(0); }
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

  // --- Panel Reset & Factory Defaults (inside Health & Logs) ---
  (function initHealthReset() {
    var tr = function (fa, en) { return window.__azT ? window.__azT(fa, en) : fa; };
    var resetBtn = $('azhResetSettingsBtn');
    var frBtn = $('azhFactoryResetBtn');
    var modal = $('factoryResetModal');
    var closeBtn = $('frCloseBtn');
    var cancelBtn = $('frCancelBtn');
    var submitBtn = $('frSubmitBtn');
    var confirmInp = $('frConfirmInput');
    var busy = false;

    function resetThemeLocal() {
      try { localStorage.removeItem('az.pg.theme.v41'); localStorage.removeItem('bk.density'); } catch (_) {}
      if (window.__azTheme && typeof window.__azTheme.reset === 'function') {
        try { window.__azTheme.reset(); } catch (_) {}
      }
    }

    async function waitAfterRestart(prevUptime) {
      var sawDown = false;
      var started = Date.now();
      await new Promise(function (r) { setTimeout(r, 1400); });
      while (Date.now() - started < 35000) {
        try {
          var s = await bkFetchJson(API_ROOT + '/api/system');
          var curUp = s && s.system && typeof s.system.uptimeSec === 'number' ? s.system.uptimeSec : null;
          if (sawDown || (prevUptime != null && curUp != null && curUp < prevUptime)) {
            showToast(tr('پنل با موفقیت بازنشانی و ری‌استارت شد', 'Panel reset and restarted successfully'), 'ok');
            setTimeout(function () { location.reload(); }, 600);
            return;
          }
        } catch (_) {
          sawDown = true;
        }
        await new Promise(function (r) { setTimeout(r, 1000); });
      }
      showToast(tr('پاسخ مجدد دریافت نشد؛ در صورت اجرای دستی پنل، آن را دوباره راه‌اندازی کنید.', 'Panel has not come back yet; if running manually, start it again.'), 'warn');
    }

    async function reloadAllViews(data) {
      if (data && data.settings && data.settings.branding && window.__bkApplyBrand) {
        try { window.__bkApplyBrand(data.settings.branding); } catch (_) {}
      }
      if (window.__bkReloadProtocols) { try { window.__bkReloadProtocols(); } catch (_) {} }
      if (window.__bkReloadUsers) { try { window.__bkReloadUsers(); } catch (_) {} }
      if (window.__bkReloadUsage) { try { window.__bkReloadUsage(); } catch (_) {} }
      if (window.__bkReloadGate) { try { window.__bkReloadGate(); } catch (_) {} }
      await load();
      await loadLogs();
    }

    resetBtn?.addEventListener('click', async function () {
      if (busy) return;
      var ok = await azConfirm({
        title: 'بازنشانی تنظیمات پنل',
        message: 'تمام تنظیمات برند، ظاهر، پروتکل‌ها و دامنه یا آی‌پی ذخیره‌شده به حالت پیش‌فرض بازمی‌گردند. کاربران و رمز عبور حفظ می‌شوند. ادامه می‌دهید؟',
        okText: 'بازنشانی تنظیمات',
        danger: true
      });
      if (!ok) return;
      busy = true;
      resetBtn.disabled = true;
      try {
        var d = await bkFetchJson(API_ROOT + '/api/panel/factory-reset', {
          method: 'POST',
          body: {
            confirm: 'RESET',
            resetSettings: true,
            clearSavedHost: true,
            resetTraffic: false,
            resetLogs: false,
            resetUsers: false,
            regenerateKeys: false,
            resetPassword: false,
            restartPanel: false
          }
        });
        resetThemeLocal();
        showToast(tr('تنظیمات پنل به حالت پیش‌فرض بازنشانی شد', 'Panel settings reset to defaults'), 'ok');
        await reloadAllViews(d);
      } catch (err) {
        showToast(err.message || tr('بازنشانی پنل ناموفق بود', 'Panel reset failed'), 'bad');
      }
      busy = false;
      resetBtn.disabled = false;
    });

    function syncConfirm() {
      if (!submitBtn || !confirmInp) return;
      var ok = String(confirmInp.value || '').trim().toUpperCase() === 'RESET';
      submitBtn.disabled = !ok || busy;
    }
    function openFr() {
      if (!modal) return;
      if (confirmInp) confirmInp.value = '';
      if ($('frOptSettings')) $('frOptSettings').checked = true;
      if ($('frOptHost')) $('frOptHost').checked = true;
      if ($('frOptTraffic')) $('frOptTraffic').checked = true;
      if ($('frOptLogs')) $('frOptLogs').checked = true;
      if ($('frOptUsers')) $('frOptUsers').checked = false;
      if ($('frOptKeys')) $('frOptKeys').checked = false;
      if ($('frOptPassword')) $('frOptPassword').checked = false;
      if ($('frOptRestart')) $('frOptRestart').checked = false;
      syncConfirm();
      modal.classList.add('open');
      setTimeout(function () { if (confirmInp) confirmInp.focus(); }, 60);
    }
    function closeFr() {
      if (modal) modal.classList.remove('open');
    }

    frBtn?.addEventListener('click', openFr);
    closeBtn?.addEventListener('click', closeFr);
    cancelBtn?.addEventListener('click', closeFr);
    confirmInp?.addEventListener('input', syncConfirm);
    modal?.addEventListener('click', function (e) { if (e.target === modal) closeFr(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modal && modal.classList.contains('open')) closeFr(); });

    submitBtn?.addEventListener('click', async function () {
      if (busy) return;
      var code = String(confirmInp ? confirmInp.value : '').trim().toUpperCase();
      if (code !== 'RESET') return;
      var payload = {
        confirm: 'RESET',
        resetSettings: !!($('frOptSettings') && $('frOptSettings').checked),
        clearSavedHost: !!($('frOptHost') && $('frOptHost').checked),
        resetTraffic: !!($('frOptTraffic') && $('frOptTraffic').checked),
        resetLogs: !!($('frOptLogs') && $('frOptLogs').checked),
        resetUsers: !!($('frOptUsers') && $('frOptUsers').checked),
        regenerateKeys: !!($('frOptKeys') && $('frOptKeys').checked),
        resetPassword: !!($('frOptPassword') && $('frOptPassword').checked),
        restartPanel: !!($('frOptRestart') && $('frOptRestart').checked)
      };
      busy = true;
      syncConfirm();
      var prevUptime = null;
      if (payload.restartPanel) {
        try {
          var sys = await bkFetchJson(API_ROOT + '/api/system');
          if (sys && sys.system && typeof sys.system.uptimeSec === 'number') prevUptime = sys.system.uptimeSec;
        } catch (_) {}
      }
      try {
        var d = await bkFetchJson(API_ROOT + '/api/panel/factory-reset', { method: 'POST', body: payload });
        closeFr();
        if (payload.resetSettings) resetThemeLocal();
        if (d && d.reset && d.reset.passwordEnvManaged) {
          showToast(tr('متغیر محیطی PANEL_PASSWORD فعال است؛ برای تغییر رمز آن را از تنظیمات سرور حذف کنید.', 'PANEL_PASSWORD env var is active; remove it from server settings to clear the password.'), 'warn');
        }
        if (d && d.redirectToLogin) {
          showToast(tr('بازگشت به تنظیمات اولیه انجام شد؛ در حال انتقال به صفحه ساخت رمز…', 'Factory reset complete; redirecting to password setup…'), 'ok');
          setTimeout(function () { location.href = d.loginUrl || (API_ROOT + '/login'); }, 800);
          return;
        }
        if (d && d.reset && d.reset.restarting) {
          showToast(tr('بازنشانی انجام شد؛ در حال ری‌استارت پنل…', 'Reset complete; restarting panel…'), 'info');
          await waitAfterRestart(prevUptime);
          busy = false;
          syncConfirm();
          return;
        }
        showToast(tr('بازگشت به تنظیمات اولیه با موفقیت انجام شد', 'Factory reset completed successfully'), 'ok');
        await reloadAllViews(d);
      } catch (err) {
        showToast(err.message || tr('بازنشانی پنل ناموفق بود', 'Panel reset failed'), 'bad');
      }
      busy = false;
      syncConfirm();
    });
  })();

  window.addEventListener('hashchange', function () { if (/settings\/health|health|quality|status|logs/.test(window.location.hash)) { load(); loadLogs(); } });
  window.addEventListener('az-lang-change', function () { if (state.data) { renderFacts(state.data); renderWarnings(state.data); renderEngineErrors(state.data); renderRows(state.results); } renderFoot(); paintLogs(); if (state.lastSys) renderSystem(state.lastSys); loadSystem(); });
  window.__bkLoadHealth = function () { load(); loadLogs(); };
  (function schedule() {
    setTimeout(async function () {
      if ($('viewHealth').classList.contains('on') && document.visibilityState === 'visible') await load();
      schedule();
    }, 30000);
  })();
  load();
})();

// --- Updates Modal (Single-window flow: overview -> confirm -> real 0-100% 7-stage progress, rollback & resume) ---
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var btn = $('azUpdatesBtn');
  var modal = $('updatesModal');
  if (!btn || !modal) return;
  var box = modal.querySelector('.az-modal');
  var titleEl = $('updatesModalTitle');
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
  var viewMode = 'overview'; // 'overview' | 'confirm' | 'progress'
  var pendingTarget = null; // { kind: 'core'|'panel', core, label, fromVer, toVer, notesUrl }
  var activeKind = ''; // 'core' | 'panel'
  var didAutoResume = false;

  var STAGES = [
    { key: 'download',     fa: 'دانلود فایل رسمی',            en: 'Download official release' },
    { key: 'verify',       fa: 'بررسی اعتبار SHA-256',        en: 'Verify SHA-256 & extract' },
    { key: 'backup',       fa: 'پشتیبان‌گیری از نسخه فعلی',    en: 'Backup current version' },
    { key: 'test',         fa: 'تست سازگاری کانفیگ',          en: 'Test configuration compatibility' },
    { key: 'install',      fa: 'نصب نسخه جدید',               en: 'Install new version' },
    { key: 'restart',      fa: 'راه‌اندازی مجدد سرویس',        en: 'Restart service' },
    { key: 'health_check', fa: 'بررسی سلامت پس از اجرا',      en: 'Health check after startup' }
  ];
  var CHECK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m20 6-11 11-5-5"/></svg>';
  var CROSS_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';
  var WARN_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17.5h.01"/></svg>';

  function isEn() { return window.__azLang && window.__azLang() === 'en'; }
  function tr(fa, en) { if (!isEn()) return fa; if (en !== undefined) return en; return (window.__azI18n && window.__azI18n.t) ? window.__azI18n.t(fa) : fa; }
  function fmtBytesShort(b) {
    b = Number(b) || 0;
    if (b <= 0) return '0 B';
    var u = ['B', 'KB', 'MB', 'GB'], i = 0;
    while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }
    return (i === 0 ? b.toFixed(0) : b.toFixed(b >= 100 ? 0 : 1)) + ' ' + u[i];
  }
  function fmtTime(ts) {
    if (!ts) return tr('بررسی نشده', 'Never checked');
    try { return new Date(ts).toLocaleString(isEn() ? 'en-US' : 'fa-IR', { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' }); }
    catch (_) { return '—'; }
  }
  function currentProg(d) {
    if (!d) return null;
    if (activeKind === 'panel' && d.panel && d.panel.progress) return { kind: 'panel', label: 'AZ Panel', p: d.panel.progress };
    if (activeKind === 'core' && d.coresProgress) return { kind: 'core', label: d.coresProgress.core || '', p: d.coresProgress };
    if (d.coresProgress && d.coresProgress.active) return { kind: 'core', label: d.coresProgress.core || '', p: d.coresProgress };
    if (d.panel && d.panel.progress && d.panel.progress.active) return { kind: 'panel', label: 'AZ Panel', p: d.panel.progress };
    if (d.coresProgress && (d.coresProgress.step === 'done' || d.coresProgress.step === 'failed') && d.coresProgress.finishedAt) {
      return { kind: 'core', label: d.coresProgress.core || '', p: d.coresProgress };
    }
    return null;
  }
  function isLocked() {
    if (wasRestarting) return true;
    return !!(lastData && (lastData.busy || (lastData.coresProgress && lastData.coresProgress.active) || (lastData.panel && lastData.panel.progress && lastData.panel.progress.active)));
  }
  function syncModalChrome() {
    var locked = isLocked();
    if (closeBtn) closeBtn.disabled = locked;
    if (cancelBtn) {
      cancelBtn.disabled = locked;
      cancelBtn.hidden = viewMode === 'confirm';
      cancelBtn.textContent = tr('بستن', 'Close');
    }
    if (checkBtn) {
      checkBtn.hidden = viewMode !== 'overview';
      checkBtn.disabled = locked;
      checkBtn.textContent = tr('بررسی مجدد', 'Check again');
    }
    if (lastMeta) lastMeta.hidden = viewMode !== 'overview';
  }
  function shakeBox() {
    if (!box) return;
    box.classList.remove('is-shake');
    void box.offsetWidth;
    box.classList.add('is-shake');
    showToast(tr('در حال به‌روزرسانی است؛ تا پایان عملیات پنجره را نبندید', 'Update in progress; please wait until it finishes'), 'warn');
  }

  function renderCoreCard(c) {
    var hasUpd = !!c.updateAvailable;
    var canInst = !c.exists && !!c.canInstall && !!c.latestStable;
    var badge = !c.exists
      ? '<span class="az-badge">' + tr('نصب نشده', 'Not installed') + '</span>'
      : (hasUpd
        ? '<span class="az-badge ok"><span class="az-dot ok" aria-hidden="true"></span>' + tr('نسخه جدید موجود', 'Update available') + '</span>'
        : '<span class="az-badge"><span class="az-dot idle" aria-hidden="true"></span>' + tr('به‌روز', 'Up to date') + '</span>');
    var instVer = c.installed ? ('v' + escapeHtml(c.installed)) : '—';
    var latVer = c.latestStable ? ('v' + escapeHtml(c.latestStable)) : '—';
    var dis = lastData && lastData.busy ? ' disabled' : '';
    var actionBtn = '';
    if ((hasUpd || canInst) && c.latestStable) {
      actionBtn = '<button type="button" class="az-btn ' + (canInst ? 'az-btn--primary' : 'az-btn--secondary') + ' az-btn--sm" data-upd-core="' + escapeHtml(c.id) + '" data-upd-label="' + escapeHtml(c.label) + '" data-upd-from="' + escapeHtml(c.installed || '') + '" data-upd-ver="' + escapeHtml(c.latestStable) + '" data-upd-notes="' + escapeHtml(c.latestNotesUrl || '') + '"' + dis + '>' + (canInst ? tr('نصب ', 'Install ') + '<bdi dir="ltr">v' + escapeHtml(c.latestStable) + '</bdi>' : tr('بروزرسانی هسته', 'Update core')) + '</button>';
    }
    return '<div class="az-upd-card">' +
      '<div class="az-upd-card-top">' +
        '<div class="az-upd-info"><b><bdi dir="ltr">' + escapeHtml(c.label) + '</bdi></b><small>' + escapeHtml(tr(c.desc || '')) + '</small></div>' +
        badge +
      '</div>' +
      '<div class="az-upd-vers">' +
        '<span>' + tr('فعلی:', 'Current:') + ' <code dir="ltr">' + instVer + '</code></span>' +
        '<span>' + tr('آخرین پایدار:', 'Latest stable:') + ' <code dir="ltr">' + latVer + '</code></span>' +
      '</div>' +
      '<div class="az-upd-actions">' +
        actionBtn +
        (c.latestNotesUrl
          ? '<a class="az-btn az-btn--ghost az-btn--sm" href="' + escapeHtml(c.latestNotesUrl) + '" target="_blank" rel="noopener">' + tr('تغییرات در GitHub', 'Release notes') + '</a>'
          : '') +
      '</div>' +
    '</div>';
  }

  function renderConfirm() {
    var t = pendingTarget;
    if (!t) { viewMode = 'overview'; renderOverview(lastData); return; }
    if (titleEl) titleEl.textContent = tr('تأیید به‌روزرسانی ', 'Confirm update: ') + t.label;
    body.innerHTML =
      '<div class="az-upd-confirm-box">' +
        '<div class="az-upd-ver-compare">' +
          '<div class="az-upd-ver-col"><span>' + tr('نسخه فعلی', 'Current version') + '</span><code dir="ltr">' + (t.fromVer ? ('v' + escapeHtml(t.fromVer)) : '—') + '</code></div>' +
          '<span class="az-upd-ver-arrow" aria-hidden="true">→</span>' +
          '<div class="az-upd-ver-col is-new"><span>' + tr('نسخه جدید', 'New version') + '</span><code dir="ltr">v' + escapeHtml(t.toVer) + '</code></div>' +
        '</div>' +
        (t.notesUrl ? '<div><a class="az-btn az-btn--ghost az-btn--sm" href="' + escapeHtml(t.notesUrl) + '" target="_blank" rel="noopener">' + tr('مشاهده تغییرات در GitHub', 'View release notes on GitHub') + ' ↗</a></div>' : '') +
        '<div class="az-upd-warn">' + WARN_SVG +
          '<div>' + (t.kind === 'panel'
            ? tr('در هنگام راه‌اندازی مجدد پنل ممکن است اتصال چند ثانیه قطع شود. داده‌های کاربران حفظ می‌شوند و در صورت خطا، نسخه قبلی به‌صورت خودکار بازگردانده می‌شود.', 'The panel will restart briefly. User data is preserved, and automatic rollback restores the previous version if anything fails.')
            : tr('در حین جایگزینی و راه‌اندازی مجدد هسته ممکن است اتصال کاربران چند ثانیه قطع شود. نسخه جدید با SHA-256 و کانفیگ فعلی تست می‌شود و در صورت خطا، نسخه قبلی خودکار بازگردانده می‌شود.', 'Connections may disconnect briefly while the core restarts. The new binary is verified with SHA-256 and tested against your config, with automatic rollback on failure.')) +
          '</div>' +
        '</div>' +
        '<div class="az-upd-actions" style="justify-content:flex-end;padding-top:4px">' +
          '<button type="button" class="az-btn az-btn--ghost" id="updatesConfirmCancel">' + tr('انصراف', 'Cancel') + '</button>' +
          '<button type="button" class="az-btn az-btn--primary" id="updatesConfirmStart">' + tr('تأیید و به‌روزرسانی', 'Confirm and update') + '</button>' +
        '</div>' +
      '</div>';
    syncModalChrome();
    setTimeout(function () { $('updatesConfirmCancel')?.focus(); }, 20);
  }

  function renderProgress(d) {
    var cp = currentProg(d);
    if (!cp || !cp.p) { viewMode = 'overview'; renderOverview(d); return; }
    var p = cp.p;
    var stage = p.stage || p.step || 'download';
    var isDone = stage === 'done';
    var isFail = stage === 'failed';
    var pct = isDone ? 100 : Math.max(0, Math.min(99, Number(p.percent) || 0));
    var stagesMap = p.stages || {};
    var label = cp.label || (pendingTarget ? pendingTarget.label : '');
    if (titleEl) {
      titleEl.textContent = isDone
        ? tr('به‌روزرسانی انجام شد', 'Update completed')
        : (isFail ? tr('خطا در به‌روزرسانی', 'Update failed') : tr('در حال به‌روزرسانی ', 'Updating ') + label);
    }
    var curStageObj = STAGES.find(function (s) { return s.key === stage; });
    var headline = isDone
      ? tr('نسخه جدید با موفقیت نصب و اجرا شد', 'New version installed and running')
      : (isFail ? tr('به‌روزرسانی متوقف شد', 'Update stopped') : (curStageObj ? tr(curStageObj.fa, curStageObj.en) : tr('در حال انجام…', 'Working…')));
    var bytesHtml = '';
    if (p.bytesTotal > 0 || p.bytesReceived > 0) {
      bytesHtml = '<div class="az-upd-bytes" dir="ltr">' +
        fmtBytesShort(p.bytesReceived || 0) + (p.bytesTotal > 0 ? (' / ' + fmtBytesShort(p.bytesTotal)) : '') +
      '</div>';
    }
    var listHtml = STAGES.map(function (st) {
      var stState = stagesMap[st.key] || (isDone ? 'done' : 'pending');
      var ico = stState === 'done'
        ? CHECK_SVG
        : (stState === 'failed'
          ? CROSS_SVG
          : (stState === 'active' ? '<span class="az-upd-spin" aria-hidden="true"></span>' : '<span class="az-dot idle" aria-hidden="true"></span>'));
      return '<div class="az-upd-stage is-' + stState + '">' +
        '<span class="az-upd-stage-ico" aria-hidden="true">' + ico + '</span>' +
        '<span>' + tr(st.fa, st.en) + '</span>' +
      '</div>';
    }).join('');
    var resultHtml = '';
    if (isDone) {
      resultHtml = '<div class="az-upd-msg ok">' +
        tr('نسخه فعال جدید: ', 'New active version: ') + '<code dir="ltr">v' + escapeHtml(p.version || (pendingTarget && pendingTarget.toVer) || '') + '</code>' +
        (p.message ? (' — ' + escapeHtml(tr(p.message))) : '') +
      '</div>';
    } else if (isFail) {
      resultHtml = '<div class="az-upd-msg bad">' + escapeHtml(tr(p.error || p.message || tr('خطای ناشناخته', 'Unknown error'))) + '</div>' +
        (p.rolledBack ? '<div class="az-upd-msg ok">' + tr('نسخه قبلی به‌صورت خودکار بازگردانده شد و سرویس فعال است.', 'Previous version was automatically restored.') + '</div>' : '');
    } else if (p.message) {
      resultHtml = '<div class="az-upd-msg">' + escapeHtml(tr(p.message)) + '</div>';
    }
    var footActs = '';
    if (isDone || isFail) {
      footActs = '<div class="az-upd-actions" style="justify-content:flex-end">' +
        (isFail && pendingTarget ? '<button type="button" class="az-btn az-btn--primary az-btn--sm" id="updatesRetryBtn">' + tr('تلاش مجدد', 'Retry') + '</button>' : '') +
        '<button type="button" class="az-btn az-btn--ghost az-btn--sm" id="updatesBackOverviewBtn">' + tr('بازگشت به فهرست', 'Back to list') + '</button>' +
      '</div>';
    }
    body.innerHTML =
      '<div class="az-upd-prog-wrap">' +
        '<div class="az-upd-prog-head"><b>' + escapeHtml(headline) + '</b><span class="az-upd-prog-pct" dir="ltr">' + pct + '%</span></div>' +
        '<div class="az-upd-bar-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '">' +
          '<div class="az-upd-bar-fill' + (isDone ? ' is-ok' : (isFail ? ' is-bad' : '')) + '" style="width:' + pct + '%"></div>' +
        '</div>' +
        bytesHtml +
        '<div class="az-upd-stages">' + listHtml + '</div>' +
        resultHtml +
        footActs +
      '</div>';
    syncModalChrome();
  }

  function renderOverview(d) {
    if (!d) return;
    if (titleEl) titleEl.textContent = tr('بروزرسانی پنل و هسته‌ها', 'Panel & core updates');
    if (lastMeta) lastMeta.textContent = tr('آخرین بررسی: ', 'Last checked: ') + fmtTime(d.lastCheckAt);
    var p = d.panel || {};
    var busyAll = !!d.busy;
    var pBadge = p.updateAvailable
      ? '<span class="az-badge ok"><span class="az-dot ok" aria-hidden="true"></span>' + tr('نسخه جدید موجود', 'Update available') + '</span>'
      : '<span class="az-badge"><span class="az-dot idle" aria-hidden="true"></span>' + tr('به‌روز', 'Up to date') + '</span>';
    var panelStatusHtml = '';
    if (p.lastResult && p.lastResult.message) {
      panelStatusHtml = '<div class="az-upd-msg ' + (p.lastResult.ok ? 'ok' : 'bad') + '">' + escapeHtml(tr(p.lastResult.message)) + '</div>';
    }
    if (d.lastCheckError) {
      panelStatusHtml += '<div class="az-upd-msg bad">' + escapeHtml(tr(d.lastCheckError)) + '</div>';
    }
    var canInstallPanel = !!(p.updateAvailable && p.hasAsset);
    var noAssetNote = (p.updateAvailable && !p.hasAsset)
      ? '<div class="az-upd-msg">' + tr('نسخه جدید شناسایی شد، اما آرشیو نصبی رسمی (.tar.gz + .sha256) در آن ریلیز پیدا نشد.', 'A new release was found, but no official .tar.gz + .sha256 archive is attached.') + '</div>'
      : '';
    body.innerHTML =
      '<div class="az-upd-section">' +
        '<div class="az-upd-section-title">' + tr('پنل مدیریت', 'Management panel') + '</div>' +
        '<div class="az-upd-card">' +
          '<div class="az-upd-card-top">' +
            '<div class="az-upd-info"><b>AZ Panel</b><small>' + tr('دانلود از GitHub Releases با بررسی SHA-256، بکاپ خودکار و بازگشت در صورت خطا', 'GitHub Releases download with SHA-256 verification, backup, and rollback') + '</small></div>' +
            pBadge +
          '</div>' +
          '<div class="az-upd-vers">' +
            '<span>' + tr('فعلی:', 'Current:') + ' <code dir="ltr">v' + escapeHtml(p.installed || '—') + '</code></span>' +
            '<span>' + tr('آخرین پایدار:', 'Latest stable:') + ' <code dir="ltr">' + (p.latest ? ('v' + escapeHtml(p.latest)) : '—') + '</code></span>' +
          '</div>' +
          panelStatusHtml +
          noAssetNote +
          '<label class="az-switch-card">' +
            '<span><b>' + tr('بروزرسانی خودکار پنل', 'Auto-update panel') + '</b><small>' + tr('هر ۶ ساعت نسخه‌های پایدار را بررسی و پس از تأیید SHA-256 نصب و ری‌استارت می‌کند', 'Checks every 6 hours and installs verified stable releases automatically') + '</small></span>' +
            '<input type="checkbox" id="updatesPanelAuto"' + (p.autoUpdate ? ' checked' : '') + (busyAll ? ' disabled' : '') + '><i></i>' +
          '</label>' +
          '<div class="az-upd-actions">' +
            (canInstallPanel
              ? '<button type="button" class="az-btn az-btn--primary az-btn--sm" id="updatesInstallPanelBtn" data-upd-from="' + escapeHtml(p.installed || '') + '" data-upd-ver="' + escapeHtml(p.latest) + '" data-upd-notes="' + escapeHtml(p.notesUrl || '') + '"' + (busyAll ? ' disabled' : '') + '>' + tr('دانلود و نصب ', 'Download & install ') + '<bdi dir="ltr">v' + escapeHtml(p.latest) + '</bdi></button>'
              : '') +
            (p.notesUrl
              ? '<a class="az-btn az-btn--ghost az-btn--sm" href="' + escapeHtml(p.notesUrl) + '" target="_blank" rel="noopener">' + tr('تغییرات در GitHub', 'Release notes') + '</a>'
              : '') +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="az-upd-section">' +
        '<div class="az-upd-section-title">' + tr('هسته‌های پروکسی', 'Proxy cores') + '</div>' +
        (d.cores || []).map(renderCoreCard).join('') +
      '</div>';
    syncModalChrome();
  }

  function render(d) {
    lastData = d;
    if (dot) dot.hidden = !d.hasUpdate;
    var sideVer = $('azSideVer');
    if (sideVer) {
      if (d.panel && d.panel.installed) sideVer.textContent = 'v' + d.panel.installed;
      sideVer.classList.toggle('has-upd', !!d.hasUpdate);
    }
    var running = !!(d.busy || (d.coresProgress && d.coresProgress.active) || (d.panel && d.panel.progress && d.panel.progress.active));
    if (running) {
      if (!activeKind) activeKind = (d.panel && d.panel.progress && d.panel.progress.active) ? 'panel' : 'core';
      viewMode = 'progress';
      if (!didAutoResume) {
        didAutoResume = true;
        if (!modal.classList.contains('open')) openModal(true);
      }
      renderProgress(d);
      startPoll();
      return;
    }
    if (viewMode === 'progress') {
      renderProgress(d);
      stopPoll();
      return;
    }
    if (viewMode === 'confirm') {
      renderConfirm();
      stopPoll();
      return;
    }
    renderOverview(d);
    stopPoll();
  }

  async function loadStatus() {
    try {
      var d = await bkFetchJson(API);
      if (d && d.ok) {
        if (wasRestarting) {
          wasRestarting = false;
          showToast(tr('پنل با موفقیت راه‌اندازی مجدد شد', 'Panel restarted successfully'), 'ok');
          setTimeout(function () { location.reload(); }, 900);
          return;
        }
        render(d);
      }
    } catch (_) {
      if (wasRestarting && modal.classList.contains('open')) {
        body.innerHTML = '<div class="az-upd-progress"><span class="az-upd-spin" aria-hidden="true"></span><span>' + tr('در حال راه‌اندازی مجدد پنل و برقراری اتصال…', 'Restarting panel and reconnecting…') + '</span></div>';
        syncModalChrome();
      }
    }
  }
  function startPoll() {
    if (pollTimer) return;
    pollTimer = setInterval(loadStatus, 650);
  }
  function stopPoll() {
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
  }
  function openModal(keepMode) {
    lastFocus = document.activeElement;
    if (!keepMode) {
      viewMode = isLocked() ? 'progress' : 'overview';
      pendingTarget = null;
    }
    modal.classList.add('open');
    azSyncBodyLock();
    if (lastData) render(lastData);
    syncModalChrome();
    loadStatus();
    setTimeout(function () {
      var focusEl = modal.querySelector('button:not([disabled]), a[href]');
      if (focusEl) focusEl.focus();
    }, 20);
  }
  function closeModal() {
    if (isLocked()) { shakeBox(); return; }
    modal.classList.remove('open');
    azSyncBodyLock();
    viewMode = 'overview';
    pendingTarget = null;
    if (!wasRestarting) stopPoll();
    if (lastFocus && typeof lastFocus.focus === 'function') { try { lastFocus.focus(); } catch (_) {} }
  }

  async function startPendingUpdate() {
    var t = pendingTarget;
    if (!t) return;
    activeKind = t.kind;
    viewMode = 'progress';
    syncModalChrome();
    try {
      if (t.kind === 'panel') {
        await bkFetchJson(API + '/panel', { method: 'POST', body: {} });
        wasRestarting = true;
      } else {
        await bkFetchJson(API_ROOT + '/api/cores/install', { method: 'POST', body: { core: t.core, version: t.toVer } });
      }
      startPoll();
      await loadStatus();
    } catch (err) {
      viewMode = 'overview';
      showToast(err.message || tr('شروع به‌روزرسانی ناموفق بود', 'Failed to start update'), 'bad');
      renderOverview(lastData);
    }
  }

  btn.addEventListener('click', function () { openModal(false); });
  closeBtn?.addEventListener('click', closeModal);
  cancelBtn?.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  modal.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
    azTrapFocus(modal, e);
  });

  checkBtn?.addEventListener('click', async function () {
    checkBtn.disabled = true; checkBtn.classList.add('is-loading');
    try {
      var d = await bkFetchJson(API + '/check', { method: 'POST', body: {} });
      if (d && d.ok) {
        render(d);
        showToast(d.hasUpdate ? tr('نسخه جدید یافت شد', 'Update available') : tr('پنل و هسته‌ها به‌روز هستند', 'Everything is up to date'), d.hasUpdate ? 'ok' : 'info');
      }
    } catch (err) {
      showToast(err.message || tr('بررسی بروزرسانی ناموفق بود', 'Failed to check updates'), 'bad');
    }
    checkBtn.disabled = false; checkBtn.classList.remove('is-loading');
  });

  body?.addEventListener('change', async function (e) {
    if (e.target && e.target.id === 'updatesPanelAuto') {
      var on = !!e.target.checked;
      try {
        var d = await bkFetchJson(API + '/panel/settings', { method: 'POST', body: { autoUpdate: on } });
        if (d && d.ok) showToast(on ? tr('بروزرسانی خودکار پنل فعال شد', 'Auto-update enabled') : tr('بروزرسانی خودکار پنل غیرفعال شد', 'Auto-update disabled'), 'ok');
      } catch (err) {
        e.target.checked = !on;
        showToast(err.message || tr('ذخیره تنظیمات ناموفق بود', 'Failed to save settings'), 'bad');
      }
    }
  });

  body?.addEventListener('click', function (e) {
    var pb = e.target.closest('#updatesInstallPanelBtn');
    if (pb) {
      pendingTarget = {
        kind: 'panel', core: 'panel', label: 'AZ Panel',
        fromVer: pb.getAttribute('data-upd-from') || '',
        toVer: pb.getAttribute('data-upd-ver') || '',
        notesUrl: pb.getAttribute('data-upd-notes') || ''
      };
      viewMode = 'confirm'; renderConfirm(); return;
    }
    var cb = e.target.closest('button[data-upd-core]');
    if (cb) {
      pendingTarget = {
        kind: 'core',
        core: cb.getAttribute('data-upd-core'),
        label: cb.getAttribute('data-upd-label') || cb.getAttribute('data-upd-core'),
        fromVer: cb.getAttribute('data-upd-from') || '',
        toVer: cb.getAttribute('data-upd-ver') || '',
        notesUrl: cb.getAttribute('data-upd-notes') || ''
      };
      viewMode = 'confirm'; renderConfirm(); return;
    }
    if (e.target.closest('#updatesConfirmCancel')) {
      pendingTarget = null; viewMode = 'overview'; renderOverview(lastData); return;
    }
    if (e.target.closest('#updatesConfirmStart')) {
      startPendingUpdate(); return;
    }
    if (e.target.closest('#updatesRetryBtn')) {
      startPendingUpdate(); return;
    }
    if (e.target.closest('#updatesBackOverviewBtn')) {
      activeKind = ''; pendingTarget = null; viewMode = 'overview'; loadStatus(); return;
    }
  });

  window.addEventListener('az-lang-change', function () {
    if (lastData) render(lastData);
  });

  loadStatus();
  setInterval(function () { if (document.visibilityState === 'visible') loadStatus(); }, 15 * 60 * 1000);
})();

// --- Full Bilingual FA / EN Translation Engine (WeakMap + MutationObserver, zero reload, RTL <-> LTR) ---
window.__azI18n = (function () {
  var KEY = 'az.pg.lang.v41';
  var DICT = {
    "پرش به محتوای اصلی": "Skip to main content",
    "پنل اختصاصی": "Private panel",
    "مدیریت حرفه‌ای و بدون محدودیت": "Private panel",
    "مدیریت حرفه‌ای، امن و بدون محدودیت": "Private panel",
    "نمای کلی": "Overview",
    "خانه": "Home",
    "کاربران": "Users",
    "اتصال‌ها": "Connections",
    "پروتکل‌ها و قدرت": "Protocols & Power",
    "پایش": "Monitoring",
    "ترافیک": "Traffic",
    "پیکربندی": "Configuration",
    "تنظیمات": "Settings",
    "برند و متن": "Brand & Text",
    "ظاهر و تم": "Appearance",
    "نام‌گذاری": "Naming",
    "چیدمان": "Layout",
    "بخش‌ها": "Sections",
    "سلامت و لاگ‌ها": "Health & Logs",
    "امنیت و بکاپ": "Security & Backup",
    "خروج": "Logout",
    "خروج از پنل": "Sign out",
    "جستجو در پنل…": "Search panel…",
    "جستجوی سریع": "Quick search",
    "بروزرسانی": "Updates",
    "بررسی بروزرسانی": "Check updates",
    "بروزرسانی پنل و هسته‌ها": "Panel & core updates",
    "تغییر تم روشن/تیره": "Toggle light/dark theme",
    "جمع کردن منو": "Collapse sidebar",
    "باز کردن منو": "Expand sidebar",
    "نمای کلی سرور و وضعیت سرویس": "Server overview and service status",
    "ساخت، سهمیه، انقضای شمسی و قطع دسترسی": "Create, quota, expiry, and access control",
    "Reality، Fragment، TLS، DNS و آی‌پی تمیز": "Reality, Fragment, TLS, DNS & clean IPs",
    "آمار مصرف و نمودار ۲۴ ساعت گذشته": "Usage statistics and 24-hour chart",
    "در حال بررسی سرویس…": "Checking service…",
    "سرویس آنلاین است": "Service is online",
    "در حال بررسی موتورها": "Checking engines",
    "پنل مدیریت": "Admin Panel",
    "موقعیت": "Location",
    "پورت": "Port",
    "موتورها": "Engines",
    "رم سرور": "Server RAM",
    "آپ‌تایم": "Uptime",
    "کاربر جدید": "New user",
    "سلامت سرویس": "Service health",
    "مصرف امروز": "Today usage",
    "ترافیک کل امروز (آپلود + دانلود)": "Total traffic today (upload + download)",
    "کاربران فعال": "Active users",
    "اشتراک‌های مجاز به اتصال": "Subscriptions allowed to connect",
    "کانفیگ‌های فعال": "Active configs",
    "آماده دریافت در کلاینت": "Ready for client apps",
    "نیازمند توجه": "Needs attention",
    "نزدیک انقضا، بالای ۸۰٪ یا قطع‌شده": "Expiring, over 80%, or disabled",
    "وضعیت هسته‌ها و سرویس": "Core & service status",
    "پایش لحظه‌ای sing-box، Xray-core و شبکه": "Live sing-box, Xray-core, and network monitoring",
    "سالم": "Healthy",
    "بررسی لازم": "Check needed",
    "گزارش کامل": "Full report",
    "امتیاز سلامت:": "Health score:",
    "در حال بررسی": "Checking",
    "در حال اجرا": "Running",
    "غیرفعال": "Inactive",
    "متصل": "Connected",
    "مدیریت کاربران": "Manage users",
    "ترافیک ۲۴ ساعت گذشته": "Last 24h traffic",
    "جزئیات ترافیک": "Traffic details",
    "پروتکل‌های کلیدی": "Key protocols",
    "ویرایش": "Edit",
    "دسترسی سریع": "Quick actions",
    "مدیریت سهمیه، انقضای شمسی و لینک": "Quota, expiry, and subscription links",
    "Reality، Fragment و آی‌پی تمیز": "Reality, Fragment & clean IPs",
    "آمار مصرف و نمودار ۲۴ ساعت": "Usage stats & 24h chart",
    "برند، نام‌گذاری، چیدمان و بکاپ": "Brand, naming, layout & backup",
    "تست واقعی کانفیگ‌ها و مانیتورینگ": "Real config tests & monitoring",
    "همه اشتراک‌ها در وضعیت عادی هستند.": "All subscriptions are healthy.",
    "مسدود": "Disabled",
    "منقضی": "Expired",
    "اتمام حجم": "Depleted",
    "نزدیک انقضا": "Expiring soon",
    "نزدیک سقف": "Near limit",
    "فعال": "Active",
    "هشدار": "Warning",
    "بالای ۸۰٪": "Over 80%",
    "مشاهده": "View",
    "کل کاربران": "Total users",
    "فعال / آنلاین": "Active / Online",
    "مصرف کل": "Total used",
    "مجموع حجم": "Total quota",
    "جستجوی نام یا یادداشت…": "Search name or note…",
    "همه وضعیت‌ها": "All statuses",
    "نزدیک انقضا یا سقف": "Expiring soon",
    "مسدود / غیرفعال": "Disabled",
    "جدیدترین": "Newest",
    "نام": "Name",
    "بیشترین مصرف": "Highest usage",
    "کمترین باقی‌مانده": "Lowest remaining",
    "نزدیک‌ترین انقضا": "Nearest expiry",
    "برون‌بری و پشتیبان": "Export & backup",
    "خروجی JSON کاربران": "Export users JSON",
    "خروجی CSV کاربران": "Export users CSV",
    "بکاپ و بازیابی تنظیمات": "Backup & restore settings",
    "کاربر و وضعیت": "User & status",
    "مصرف": "Usage",
    "باقی‌مانده": "Remaining",
    "انقضا": "Expiry",
    "آخرین اتصال": "Last seen",
    "عملیات": "Actions",
    "هنوز کاربری ساخته نشده است.": "No users created yet.",
    "کاربری با این جستجو یا فیلتر پیدا نشد.": "No users match this search or filter.",
    "پاک کردن فیلتر": "Clear filter",
    "نامحدود": "Unlimited",
    "بدون انقضا": "No expiry",
    "منقضی شده": "Expired",
    "تمدید سریع": "Quick renew",
    "فعال‌سازی": "Enable",
    "مسدودسازی": "Disable",
    "قطع اتصال": "Disconnect",
    "ریست مصرف": "Reset usage",
    "لغو انتخاب": "Clear selection",
    "مشاهده جزئیات": "View details",
    "باز کردن صفحه ساب": "Open sub page",
    "صفحه ساب": "Sub page",
    "قطع اتصال‌های زنده": "Disconnect live sessions",
    "بازتولید لینک اشتراک": "Regenerate sub link",
    "مسدودسازی کاربر": "Disable user",
    "فعال‌سازی کاربر": "Enable user",
    "حذف کاربر": "Delete user",
    "کپی": "Copy",
    "کپی پیام اشتراک": "Copy welcome message",
    "کپی لینک اشتراک": "Copy subscription link",
    "کد QR": "QR Code",
    "هویت": "Identity",
    "نام کاربر": "Username",
    "یادداشت": "Note",
    "(اختیاری)": "(optional)",
    "محدودیت‌ها": "Limits",
    "حجم (گیگابایت)": "Quota (GB)",
    "خالی یا ۰ یعنی حجم نامحدود.": "Empty or 0 means unlimited quota.",
    "تاریخ انقضا (شمسی)": "Expiry date (Jalali)",
    "شخصی‌سازی اشتراک": "Subscription customization",
    "نام ساب اختصاصی": "Custom sub title",
    "پیشوند کانفیگ اختصاصی": "Custom node prefix",
    "انصراف": "Cancel",
    "ساخت کاربر": "Create user",
    "ذخیره تغییرات": "Save changes",
    "جزئیات کاربر": "User details",
    "ویرایش کاربر": "Edit user",
    "لینک اشتراک": "Subscription link",
    "مصرف حجم": "Data usage",
    "اعتبار": "Validity",
    "اتصال زنده": "Live",
    "تلاش مجدد": "Retry",
    "خطا در دریافت لیست کاربران.": "Failed to load users.",
    "مصرف تخمینی عبوری از همه کانفیگ‌ها (آپلود + دانلود). ماه در ساعت ۰۰:۰۰ UTC روز اول ریست می‌شود.": "Estimated traffic across all configs (upload + download). Resets on the 1st at 00:00 UTC.",
    "دانلود": "Download",
    "آپلود": "Upload",
    "۲۴ ساعت گذشته": "Last 24 hours",
    "در حال جمع‌آوری داده…": "Collecting data…",
    "امروز (UTC)": "Today (UTC)",
    "کل": "All time",
    "کانفیگ": "Config",
    "امروز": "Today",
    "آپلود ماه": "Month up",
    "دانلود ماه": "Month down",
    "جمع ماه": "Month total",
    "جمع": "Total",
    "سلامت و کیفیت سرویس": "Service health & quality",
    "بررسی موتورها، گواهی TLS، DNS و منابع سرور.": "Inspect engines, TLS cert, DNS, and server resources.",
    "ری‌استارت موتورها": "Restart engines",
    "امتیاز از ۱۰۰": "Score / 100",
    "تست واقعی کانفیگ‌ها": "Real config probes",
    "تست همه": "Test all",
    "پروتکل": "Protocol",
    "تأخیر": "Latency",
    "وضعیت": "Status",
    "هنوز تستی اجرا نشده است.": "No tests executed yet.",
    "لاگ زنده موتورها": "Live engine logs",
    "خواندن مجدد": "Reload",
    "همه": "All",
    "خطا": "Error",
    "همه‌چیز سالم است": "All systems healthy",
    "تغییرات ذخیره نشده وجود دارد": "You have unsaved changes",
    "انصراف از تغییرات": "Discard",
    "ذخیره": "Save",
    "بازنشانی": "Reset",
    "بستن": "Close",
    "بررسی مجدد": "Check again",
    "تأیید": "Confirm",
    "تأیید عملیات": "Confirm action",
    "اسکن کد QR": "Scan QR Code",
    "کلیدهای میانبر پنل": "Keyboard shortcuts",
    "جستجو در صفحه‌ها و کارها…": "Search pages and actions…",
    "نتیجه‌ای پیدا نشد": "No results found",
    "حالت نمایش": "Appearance mode",
    "روشن": "Light",
    "تیره": "Dark",
    "سیستم": "System",
    "پالت رنگ پایه": "Base palette",
    "رنگ تاکیدی": "Accent color",
    "گوشه‌ها": "Corner radius",
    "بازنشانی ظاهر": "Reset theme",
    "تغییر رمز عبور پنل": "Change panel password",
    "رمز فعلی": "Current password",
    "رمز جدید": "New password",
    "تغییر رمز عبور": "Change password",
    "توکن اشتراک مالک": "Owner subscription token",
    "بازتولید توکن مالک": "Rotate owner token",
    "پشتیبان‌گیری و بازیابی تنظیمات": "Settings backup & restore",
    "دانلود بکاپ JSON": "Download JSON backup",
    "بازیابی از فایل بکاپ": "Restore from backup",
    "تنظیمات · هویت برند، لوگو، متن‌ها و اعلان": "Settings · Brand identity, logo, text & announcement",
    "تنظیمات · حالت روشن/تیره، پالت رنگ و سبک": "Settings · Light/dark mode, palettes & style",
    "تنظیمات · قالب عنوان و نام زنده کانفیگ‌ها": "Settings · Subscription title & live node remarks",
    "تنظیمات · تراکم پنل و ظاهر کارت‌های ساب": "Settings · Panel density & subscription card style",
    "تنظیمات · نمایش بخش‌ها و اپلیکیشن‌ها": "Settings · Visible sections & client apps",
    "تنظیمات · امتیاز کیفیت، منابع سرور و لاگ موتورها": "Settings · Health score, resources & engine logs",
    "تنظیمات · رمز عبور، توکن مالک و پشتیبان": "Settings · Password, owner token & backup",
    "بررسی موتورها، گواهی TLS، تست واقعی کانفیگ‌ها و لاگ زنده.": "Inspect engines, TLS cert, real config probes, and live logs.",
    "مشخصات برند، متن‌ها، لوگو و اعلان صفحه اشتراک کاربران.": "Brand info, copy, logo, and subscription page banner.",
    "شخصی‌سازی کامل ظاهر پنل (حالت نمایش، سبک، رنگ پایه، رنگ تاکیدی و گوشه‌ها).": "Customize panel mode, preset style, base palette, accent, and radius.",
    "الگوی نام‌گذاری پروفایل و کانفیگ‌ها در کلاینت‌ها.": "Naming templates for client profile titles and configs.",
    "تنظیم تراکم پنل، استایل کارت‌ها و رنگ تاکیدی صفحه اشتراک.": "Configure panel density, sub card style, and accent color.",
    "انتخاب بخش‌ها و اپلیکیشن‌های قابل نمایش در صفحه اشتراک.": "Choose visible sections and client apps on the sub page.",
    "تغییر رمز پنل، بازتولید توکن مالک و بازیابی تنظیمات.": "Change panel password, rotate owner token, and restore settings.",
    "فونت محلی": "Local fonts",
    "طراحی PasarGuard · فونت محلی": "PasarGuard Design · Local fonts",
    "تم تیره · فونت محلی": "Dark mode · Local fonts",
    "دسترسی غیرفعال شده است": "Access is disabled",
    "مهلت اشتراک به پایان رسیده": "Subscription has expired",
    "سقف ترافیک پر شده است": "Traffic quota depleted",
    "۲۴h": "24h",
    "تم روشن · فونت محلی": "Light mode · Local fonts",
    "(مالک)": "(Owner)",
    "آنلاین": "Online",
    "آفلاین": "Offline",
    "پشتیبانی": "Support",
    "سبک طراحی (PasarGuard Presets)": "Design style presets",
    "تنظیم همزمان تراکم، سایه کارت‌ها و انحنای گوشه‌ها.": "Adjust density, card surface, and corner radius together.",
    "رنگ خنثی پس‌زمینه، کارت‌ها و نوار کناری.": "Neutral palette for background, cards, and sidebar.",
    "انتخاب حالت تیره، روشن یا همگام با تنظیمات سیستم‌عامل (ذخیره در مرورگر شما).": "Choose dark, light, or system theme (saved locally).",
    "پاک کردن لاگ": "Clear log",
    "آدرس عمومی:": "Public URL:",
    "کپی لینک": "Copy link",
    "راه‌اندازی مجدد": "Restart",
    "خودکار": "Auto",
    "نمایش": "Show",
    "پنهان": "Hide",
    "بروزرسانی وضعیت": "Refresh status",
    "نصب نشده": "Not installed",
    "در حال اتصال…": "Connecting…",
    "پروتکل‌ها و قدرت کانفیگ": "Protocols & Power",
    "بازنشانی پیش‌فرض": "Reset defaults",
    "ذخیره و اعمال زنده": "Save & apply live",
    "پروتکل‌ها": "Protocols",
    "TLS و آی‌پی تمیز": "TLS & Clean IPs",
    "XHTTP و ضد فیلتر": "XHTTP & Anti-DPI",
    "مسیریابی و DNS": "Routing & DNS",
    "مسیرها": "Paths",
    "کانفیگ‌های دستی": "Custom nodes",
    "پروفایل‌های آماده": "Quick presets",
    "تنظیم سریع تعادل، سازگاری یا مقاومت بیشتر": "Quickly tune for balance, compatibility, or anti-DPI",
    "متعادل": "Balanced",
    "سازگاری": "Compatible",
    "ضد DPI": "Anti-DPI",
    "AZ | پنل مدیریت": "AZ | Admin Panel",
    "۰": "0",
    "۰ B/s": "0 B/s",
    "؟": "?",
    "،": ",",
    "و": "and",
    "در حال بررسی وضعیت کاربران…": "Checking user statuses…",
    "در حال جمع‌آوری داده ترافیک…": "Collecting traffic data…",
    "کاربر انتخاب شده": "users selected",
    "آپلود:": "Upload:",
    "دانلود:": "Download:",
    "این ماه": "This month",
    "همگام‌سازی این ماه (GiB):": "Sync this month (GiB):",
    "ثبت": "Apply",
    "ریست شمارنده": "Reset counter",
    "شمارنده ترافیک ریست شد": "Traffic counters reset",
    "ریست شمارنده ترافیک": "Reset traffic counters",
    "همه شمارنده‌های ترافیک (امروز، این ماه و کل) صفر شوند؟": "Reset all traffic counters (today, this month, and all time) to zero?",
    "ریست نشد": "Failed to reset",
    "عدد معتبر وارد کنید": "Enter a valid number",
    "مصرف ماه همگام‌سازی شد": "Monthly usage synced",
    "همگام‌سازی نشد": "Failed to sync",
    "اصلاح همگام‌سازی‌شده با میزبان": "Host baseline adjustment",
    "فقط پروتکل‌هایی که هویت مستقل به‌ازای هر کاربر دارند فعال هستند تا قطع سهمیه و انقضا دقیق عمل کند.": "Only protocols with per-user identity are enabled so quota and expiry enforcement remain accurate.",
    "هم‌زمان فعال نمی‌شوند.": "cannot be active simultaneously.",
    "دامنه‌های هدف Reality": "Reality target domains (SNI)",
    "حداکثر ۶ دامنه، هر خط یک دامنه یا جداشده با کاما.": "Up to 6 domains, one per line or comma-separated.",
    "افزودن سریع:": "Quick add:",
    "پورت هدف Reality": "Reality target port",
    "اثرانگشت uTLS": "uTLS fingerprint",
    "چرخش خودکار": "Auto rotate",
    "بدون flow": "No flow",
    "مقدار پیش‌فرض": "Default value is",
    "است.": ".",
    "کلید عمومی:": "Public key:",
    "تست واقعی TLS 1.3 روی SNIها": "Test TLS 1.3 on SNIs",
    "چرخاندن Short IDs": "Rotate Short IDs",
    "ساخت کلید جدید Reality": "Generate new Reality key",
    "بازنویسی SNI": "Override SNI",
    "در صورت خالی بودن، خودکار تشخیص داده می‌شود.": "Leave empty for automatic detection.",
    "بازنویسی هدر Host": "Override Host header",
    "مخصوص لینک‌های WS و XHTTP.": "Applies to WS and XHTTP links.",
    "مقادیر را با کاما جدا کنید.": "Separate values with commas.",
    "Cipher Suites سفارشی": "Custom Cipher Suites",
    "در صورت خالی بودن، پیش‌فرض استاندارد استفاده می‌شود.": "Leave empty to use standard defaults.",
    "آدرس خروجی لینک‌ها": "Export host address",
    "خالی یعنی تشخیص خودکار هاست سرور.": "Leave empty to auto-detect server host.",
    "پورت خروجی لینک‌ها": "Export port",
    "۰ یعنی استفاده از پورت عمومی سرور.": "0 uses the panel public port.",
    "حداقل نسخه TLS": "Min TLS version",
    "حداکثر نسخه TLS": "Max TLS version",
    "آدرس پایه لینک اشتراک": "Subscription base URL",
    "فقط کانفیگ‌های رمزنگاری‌شده": "Encrypted configs only",
    "مخفی‌سازی لینک‌های بدون TLS در خروجی": "Hide plaintext (non-TLS) links in exports",
    "Pin کردن گواهی (pcs)": "Certificate pinning (pcs)",
    "لازم برای Xray 26.2 و بالاتر": "Required for Xray 26.2 and newer",
    "افزودن allowInsecure": "Include allowInsecure",
    "فقط برای کلاینت‌های قدیمی": "Legacy clients only",
    "فرمت‌های خروجی فعال در صفحه اشتراک": "Enabled export formats on sub page",
    "Xray ضد فیلتر": "Xray Anti-DPI",
    "فرمت قدیمی خروجی Xray": "Legacy Xray export format",
    "برای هسته‌های قدیمی‌تر از 26.12": "For cores older than 26.12",
    "آی‌پی‌های تمیز CDN و دامنه‌های کمکی": "CDN Clean IPs & extra hosts",
    "برای هر آدرس، از کانفیگ‌های TLS یک نسخه اضافه با حفظ SNI اصلی ساخته می‌شود.": "Creates an extra TLS config variant per entry while preserving the original SNI.",
    "افزودن": "Add",
    "به‌ترتیب از راست: آدرس یا IP، پورت (اختیاری)، برچسب نمایشی، و SNI (اختیاری).": "Fields in order: host or IP, port (optional), display label, and SNI (optional).",
    "Fragment واقعی Xray": "Native Xray Fragment",
    "تکه‌تکه‌کردن ClientHello در پروفایل Xray ضد فیلتر.": "Splits TLS ClientHello in the Xray Anti-DPI profile.",
    "فعال‌سازی TLS Fragment": "Enable TLS Fragment",
    "عبور پایدارتر از فیلترینگ SNI": "Improves resilience against SNI filtering",
    "نویز UDP": "UDP Noise",
    "ارسال بسته‌های تصادفی کمکی": "Send randomized auxiliary packets",
    "بسته‌ها": "Packets",
    "طول تکه": "Chunk length",
    "فاصله زمانی (ms)": "Interval (ms)",
    "تنظیمات XHTTP": "XHTTP settings",
    "حالت XHTTP": "XHTTP mode",
    "پدینگ ضد DPI": "Anti-DPI padding",
    "XMux فعال": "Enable XMux",
    "چندمسیرسازی پیشرفته": "Advanced multiplexing",
    "حذف هدر gRPC": "Strip gRPC header",
    "شبیه‌سازی بهتر ترافیک وب": "Better mimics regular web traffic",
    "Multiplex و سوکت سرور": "Multiplex & server sockets",
    "پروتکل Mux": "Mux protocol",
    "حداکثر stream": "Max streams",
    "WS Early Data (بایت)": "WS Early Data (bytes)",
    "WS Heartbeat (ثانیه)": "WS Heartbeat (s)",
    "gRPC Idle Timeout (ثانیه)": "gRPC Idle Timeout (s)",
    "gRPC Health Timeout (ثانیه)": "gRPC Health Timeout (s)",
    "TCP KeepAlive Idle (ثانیه)": "TCP KeepAlive Idle (s)",
    "پیش‌فرض سیستم": "System default",
    "Multiplex فعال": "Enable Multiplex",
    "روی Reality و gRPC اعمال نمی‌شود": "Not applied to Reality or gRPC",
    "مخفی‌سازی الگوی طول بسته‌ها": "Obfuscate packet length pattern",
    "کاهش تأخیر اولیه": "Reduce initial handshake latency",
    "فقط روی کرنل‌های پشتیبان‌کننده": "Supported kernels only",
    "حالت مسیریابی کلاینت‌ها": "Client routing mode",
    "جهانی (همه ترافیک از پروکسی)": "Global (route all traffic via proxy)",
    "دور زدن شبکه داخلی / LAN": "Bypass LAN / private networks",
    "دور زدن دامنه‌های ایران": "Bypass Iran domains & IPs",
    "دور زدن ایران + مسدودسازی تبلیغات": "Bypass Iran + block ads",
    "حالت DNS کلاینت": "Client DNS mode",
    "DNS اصلی کلاینت": "Primary client DNS",
    "DNS جایگزین": "Secondary DNS",
    "DNS داخلی سرور": "Server internal DNS",
    "مسدودسازی تبلیغات": "Block ads",
    "مسدودسازی BitTorrent": "Block BitTorrent",
    "مسدودسازی QUIC (UDP 443)": "Block QUIC (UDP 443)",
    "هر مسیر باید با": "Each path must start with",
    "شروع شود. خالی گذاشتن هر فیلد به معنی استفاده از مسیر پیش‌فرض است.": "Leave any field empty to use its default path.",
    "مسیر VLESS WebSocket": "VLESS WebSocket path",
    "مسیر VMess WebSocket": "VMess WebSocket path",
    "مسیر Trojan WebSocket": "Trojan WebSocket path",
    "مسیر VLESS XHTTP": "VLESS XHTTP path",
    "نام سرویس gRPC": "gRPC service name",
    "خالی کردن مسیرها": "Clear paths",
    "افزودن کانفیگ دستی": "Add custom config",
    "نام نمایشی": "Display name",
    "لینک کانفیگ (URI)": "Config link (URI)",
    "پشتیبانی از لینک‌های": "Supports links:",
    "افزودن به فهرست": "Add to list",
    "آی‌پی یا دامنه کمکی اضافه نشده است.": "No clean IPs or extra hosts added yet.",
    "هنوز کانفیگ دستی اضافه نشده است.": "No custom configs added yet.",
    "خاموش": "Off",
    "حذف": "Delete",
    "آدرس یا IP را وارد کنید": "Enter a host or IP",
    "حداکثر ۱۲ آدرس مجاز است": "Maximum 12 entries allowed",
    "لینک کانفیگ نامعتبر است": "Invalid config URI",
    "حداکثر ۳۰ کانفیگ دستی مجاز است": "Maximum 30 custom configs allowed",
    "به فهرست افزوده شد؛ برای اعمال ذخیره کنید": "Added to list; save to apply",
    "حداکثر ۶ دامنه Reality مجاز است": "Maximum 6 Reality domains allowed",
    "کلید عمومی کپی شد": "Public key copied",
    "ذخیره شد؛ باینری Xray-core نصب نیست": "Saved; Xray-core binary is not installed",
    "مسیرها خالی شد؛ برای اعمال ذخیره کنید": "Paths cleared; save to apply",
    "بازنشانی پروتکل‌ها": "Reset protocols",
    "تمام تنظیمات پروتکل‌ها و قدرت کانفیگ به پیش‌فرض برگردانده شود؟": "Reset all protocol and tuning settings to defaults?",
    "تنظیمات پروتکل بازنشانی شد": "Protocol settings reset",
    "بازنشانی نشد": "Failed to reset",
    "موتورها مجدداً بارگذاری شدند": "Engines reloaded",
    "ری‌استارت ناموفق بود": "Restart failed",
    "ابتدا حداقل یک دامنه وارد کنید": "Enter at least one domain first",
    "Short IDهای Reality تغییر کنند؟ کاربران باید لینک اشتراک را بروزرسانی کنند.": "Rotate Reality Short IDs? Users will need to refresh their subscriptions.",
    "تغییر Short IDs": "Rotate Short IDs",
    "Short IDهای جدید ساخته شد": "New Short IDs generated",
    "با ساخت کلید جدید، تمام لینک‌های Reality قبلی فوراً از کار می‌افتند. ادامه می‌دهید؟": "Generating a new key immediately invalidates all existing Reality links. Continue?",
    "ساخت کلید جدید": "Generate key",
    "کلید جدید Reality ساخته شد": "New Reality key generated",
    "نام‌های سفارشی پاک شدند؛ برای اعمال ذخیره کنید": "Custom names cleared; save to apply",
    "ناموفق بود": "Operation failed",
    "صبر کنید": "Wait",
    "پروفایل ضد DPI آماده شد؛ پیش از ذخیره SNI و Reality را بررسی کنید.": "Anti-DPI profile applied; review SNI and Reality before saving.",
    "پروفایل سازگاری آماده شد.": "Compatibility profile applied.",
    "پروفایل متعادل آماده شد.": "Balanced profile applied.",
    "هویت برند و پنل": "Brand & panel identity",
    "نام برند / سرویس": "Brand / service name",
    "عنوان تب مرورگر پنل": "Browser tab title",
    "شعار یا توضیح کوتاه پنل": "Panel tagline",
    "حرف یا نشان کوتاه لوگو": "Short logo mark / text",
    "وقتی تصویر لوگو تنظیم نشده باشد نمایش داده می‌شود.": "Shown when no logo image URL is set.",
    "آدرس تصویر لوگو": "Logo image URL",
    "نشانی مستقیم تصویر با پروتکل HTTPS.": "Direct HTTPS URL to a logo image.",
    "متن‌ها و لینک‌های صفحه اشتراک": "Subscription page copy & links",
    "عنوان صفحه اشتراک": "Subscription page title",
    "خالی یعنی استفاده خودکار از پرچم، برند و نام کاربر.": "Leave empty to auto-generate from flag, brand, and username.",
    "زیرعنوان صفحه اشتراک": "Subscription page subtitle",
    "بازه بروزرسانی خودکار ساب (ساعت)": "Auto-update interval (hours)",
    "متن دکمه کانال": "Channel button label",
    "لینک پشتیبانی": "Support URL",
    "لینک کانال تلگرام": "Telegram channel URL",
    "متن فوتر صفحه اشتراک": "Subscription footer text",
    "اعلان و راهنما": "Announcement & guide",
    "پیام اعلان": "Announcement message",
    "در بالای صفحه اشتراک و هدر کلاینت‌ها نمایش داده می‌شود.": "Displayed at the top of the subscription page and client header.",
    "نوع اعلان": "Announcement tone",
    "اطلاع‌رسانی": "Info",
    "موفقیت": "Success",
    "مهم / فوری": "Urgent / Warning",
    "یادداشت راهنمای اتصال": "Connection guide note",
    "رنگ اصلی دکمه‌ها، لینک‌ها، سوئیچ‌ها و نمودار ترافیک.": "Primary color for buttons, links, switches, and charts.",
    "انحنای گوشه‌ها": "Corner radius",
    "میزان گرد بودن کارت‌ها، دکمه‌ها و فیلدهای ورودی.": "Roundness of cards, buttons, and form controls.",
    "پیش‌نمایش زنده": "Live preview",
    "Neutral / Default · تیره": "Neutral / Default · Dark",
    "بازنشانی ظاهر به پیش‌فرض": "Reset appearance to defaults",
    "پیش‌نمایش اجزای پنل": "Component preview",
    "نمونه فیلد ورودی…": "Input preview…",
    "دکمه اصلی": "Primary button",
    "قالب عنوان اشتراک و کانفیگ‌ها": "Subscription & node naming templates",
    "قالب اسم ساب در برنامه‌ها": "Subscription title template",
    "روی هدر": "Applied to the",
    "در کلاینت‌ها اعمال می‌شود.": "header in client apps.",
    "خروجی نمونه:": "Sample output:",
    "پیشوند پایه کانفیگ‌ها": "Base node prefix",
    "قالب نام فایل دانلود": "Download filename template",
    "قالب نام زنده کانفیگ‌ها": "Live node remark template",
    "پیش‌نمایش:": "Preview:",
    "نمایش حجم و روز باقی‌مانده در نام کانفیگ‌ها": "Show remaining quota and days in node names",
    "در صورت خاموش بودن، تنها نام سفارشی و پیشوند اعمال می‌شود": "When off, only custom names and prefix are applied.",
    "نام سفارشی هر پروتکل": "Custom protocol names",
    "جایگزین متغیر": "Replaces variable",
    "می‌شود. خالی یعنی نام پیش‌فرض.": "Leave empty to use default name.",
    "پاک کردن همه": "Clear all",
    "چیدمان پنل و صفحه اشتراک": "Panel & subscription layout",
    "پنل و صفحه اشتراک به‌صورت اختصاصی با تم تیره اجرا می‌شوند.": "Dark theme is active by default across the panel and sub page.",
    "تراکم چیدمان پنل": "Panel density",
    "راحت": "Comfortable",
    "فشرده": "Compact",
    "استایل کارت‌های صفحه اشتراک": "Subscription card style",
    "یکدست": "Solid",
    "خط‌دور": "Bordered",
    "شفاف": "Glass",
    "فرمت پیش‌فرض صفحه اشتراک": "Default subscription format",
    "رنگ تاکیدی صفحه اشتراک": "Subscription accent color",
    "پیش‌فرض طراحی: سبز نعنایی": "Design default: Mint green",
    "بخش‌های قابل نمایش در صفحه اشتراک": "Visible subscription sections",
    "کارت وضعیت حجم و زمان": "Quota & expiry status card",
    "نمایش حجم باقی‌مانده و روزهای مانده": "Shows remaining data and days",
    "جزئیات آماری": "Usage stats details",
    "تاریخ انقضا، حجم کل و آخرین اتصال": "Expiry date, total quota, and last seen",
    "دکمه افزودن یک‌کلیک": "One-click import button",
    "اتصال مستقیم به برنامه منتخب": "Direct deep-link to selected client",
    "کد QR درون صفحه": "Inline QR code",
    "قابل بزرگ‌نمایی برای اسکن آسان": "Tap to enlarge for easy scanning",
    "فهرست فرمت‌ها و کانفیگ‌ها": "Formats & configs list",
    "بخش بازشو برای کپی تکی کانفیگ‌ها": "Expandable list for individual configs",
    "نمایش پینگ تست سلامت": "Show health probe latency",
    "در کنار هر کانفیگ": "Displayed beside each config",
    "دکمه‌های پشتیبانی و کانال": "Support & channel buttons",
    "مراحل نصب و لینک دانلود برنامه‌ها": "Install steps & app download links",
    "اپلیکیشن‌های مجاز در صفحه اشتراک": "Allowed client apps on sub page",
    "حداقل ۸ کاراکتر.": "At least 8 characters.",
    "با بازتولید توکن، لینک‌های اشتراک قبلی مالک بلافاصله از کار می‌افتند.": "Rotating immediately invalidates previous owner subscription links.",
    "تنظیمات با موفقیت ذخیره شد": "Settings saved successfully",
    "بازنشانی تنظیمات": "Reset settings",
    "تنظیمات برند، متن‌ها و چیدمان به مقدار پیش‌فرض بازگردد؟": "Reset branding, text, and layout settings to defaults?",
    "تنظیمات بازنشانی شد": "Settings reset to defaults",
    "بازنشانی ناموفق بود": "Failed to reset",
    "رمز فعلی و جدید را وارد کنید": "Enter current and new passwords",
    "رمز جدید حداقل ۸ کاراکتر باشد": "New password must be at least 8 characters",
    "رمز عبور تغییر کرد": "Password updated",
    "تغییر رمز ناموفق بود": "Failed to change password",
    "با بازتولید توکن، لینک‌های قبلی مالک فوراً از کار می‌افتند. ادامه می‌دهید؟": "Rotating immediately invalidates previous owner links. Continue?",
    "بازتولید توکن": "Rotate token",
    "توکن جدید مالک ساخته شد": "New owner token generated",
    "بازیابی تنظیمات": "Restore settings",
    "تنظیمات فعلی با محتوای فایل بکاپ جایگزین شود؟": "Replace current settings with the backup file?",
    "بازیابی": "Restore",
    "تنظیمات بازیابی شد": "Settings restored",
    "فایل بکاپ نامعتبر است": "Invalid backup file",
    "متعادل، خوانا و ظریف": "Balanced, crisp & refined",
    "فشرده، تخت و سریع": "Compact, flat & fast",
    "باز، برجسته و نرم": "Spacious, elevated & soft",
    "فشرده با گوشه‌های تیز": "Compact with sharp corners",
    "سبز نعنایی": "Mint",
    "آبی فولادی": "Steel Blue",
    "مونوکروم": "Monochrome",
    "سبز": "Green",
    "سبزآبی": "Teal",
    "فیروزه‌ای": "Cyan",
    "آبی": "Blue",
    "نیلی": "Indigo",
    "بنفش": "Violet",
    "صورتی": "Pink",
    "رز": "Rose",
    "قرمز": "Red",
    "نارنجی": "Orange",
    "کهربایی": "Amber",
    "زرد": "Yellow",
    "تیز": "Sharp",
    "کوچک": "Small",
    "متوسط": "Medium",
    "بزرگ": "Large",
    "گرد": "Round",
    "تم روشن فعال شد": "Light theme enabled",
    "تم تیره فعال شد": "Dark theme enabled",
    "ظاهر پنل به پیش‌فرض بازنشانی شد": "Appearance reset to default",
    "در حال بررسی…": "Checking…",
    "این عدد امتیاز سلامت کلی سرویس از ۱۰۰ است که بر اساس فعال بودن موتورها، گواهی TLS، هشدارها و نتیجه تست واقعی کانفیگ‌ها محاسبه می‌شود.": "Overall service health score out of 100 based on running engines, TLS cert, advisories, and real config probe results.",
    "هر کانفیگ با کلاینت واقعی روی پورت عمومی سرور بررسی می‌شود.": "Each config is tested with a real client against the public port.",
    "برای نمایش لاگ کلیک کنید…": "Click to load logs…",
    "موتور sing-box": "sing-box engine",
    "موتور Xray": "Xray engine",
    "اجرا نشده": "Not running",
    "کانفیگ‌های خروجی": "Exported configs",
    "نقاط Reality": "Reality endpoints",
    "DNS سرور": "Server DNS",
    "گواهی TLS": "TLS cert",
    "پورت عمومی": "Public port",
    "مصرف رم سرور": "Server RAM usage",
    "پردازنده و حافظه پنل": "CPU & panel memory",
    "محیط اجرا": "Runtime",
    "پیشنهاد بهینه‌سازی": "Optimization advice",
    "آخرین خطاهای موتورها": "Recent engine errors",
    "خطوط عادی ری‌لود فیلتر شده‌اند": "Routine reload lines are filtered out",
    "رد شده": "Skipped",
    "ناموفق": "Failed",
    "لاگ پاک شد": "Log cleared",
    "لاگی برای کپی نیست": "No log lines to copy",
    "لاگ کپی شد": "Log copied",
    "لاگی برای دانلود نیست": "No log lines to download",
    "فایل لاگ دانلود شد": "Log file downloaded",
    "اتصال به سرور برقرار نشد": "Could not connect to server",
    "تست انجام نشد؛ دوباره تلاش کنید.": "Probe failed; please try again.",
    "تست ناموفق بود": "Probe failed",
    "اتصال ناموفق بود": "Connection failed",
    "این کانفیگ تست‌پذیر نیست": "This config cannot be probed",
    "+۷": "+7",
    "+۳۰": "+30",
    "+۹۰": "+90",
    "+۱": "+1",
    "روز": "days",
    "سال": "yr",
    "خالی یعنی استفاده از قالب عمومی پنل.": "Leave empty to use global panel template.",
    "خالی یعنی استفاده از پیشوند پیش‌فرض.": "Leave empty to use default prefix.",
    "تولید آفلاین و محلی — قابل اسکن در v2rayNG، Hiddify، Clash و Sing-box.": "Generated locally offline — scannable in v2rayNG, Hiddify, Clash & Sing-box.",
    "تغییر نام کانفیگ": "Rename config",
    "کلید کانفیگ:": "Config key:",
    "نام نمایشی سفارشی": "Custom display name",
    "خالی گذاشتن این فیلد نام پیش‌فرض را برمی‌گرداند.": "Leaving this empty restores the default name.",
    "نام پیش‌فرض": "Default name",
    "ذخیره نام": "Save name",
    "نام کانفیگ ذخیره شد": "Config name saved",
    "نام پیش‌فرض بازیابی شد": "Default name restored",
    "ذخیره نام ناموفق بود": "Failed to save name",
    "جزئیات کانفیگ": "Config details",
    "کپی محتوا": "Copy content",
    "کانفیگ دستی": "Custom config",
    "جزئیات": "Details",
    "تست": "Test",
    "دستی": "Custom",
    "سرور جهانی": "Global Server",
    "در حال راه‌اندازی": "Starting up",
    "بدون موتور": "No engine",
    "اتصال قطع": "Disconnected",
    "اتصال به سرور برقرار نشد.": "Could not connect to the server.",
    "سایر": "Other",
    "حالت HTTP فعال شد": "HTTP mode enabled",
    "حالت HTTPS فعال شد": "HTTPS mode enabled",
    "کانفیگ فعالی پیدا نشد.": "No active configs found.",
    "کانفیگی برای کپی وجود ندارد": "No configs to copy",
    "کانفیگی برای خروجی وجود ندارد": "No configs to export",
    "فایل خروجی دانلود شد": "Export file downloaded",
    "نیاز به بررسی": "Needs check",
    "اشتراک ۳۰ روز تمدید شد": "Subscription extended by 30 days",
    "تمدید ناموفق بود": "Extension failed",
    "بدون تاریخ انقضا": "No expiry date",
    "روز اعتبار": "days validity",
    "گیگابایت حجم": "GB quota",
    "بازتولید لینک": "Regenerate link",
    "لینک اشتراک جدید ساخته شد": "New subscription link generated",
    "لینک اشتراک کپی شد": "Subscription link copied",
    "پیام آماده اشتراک کپی شد": "Welcome message copied",
    "اعتبار کاربر ۳۰ روز تمدید شد": "User extended by 30 days",
    "کاربر فعال شد": "User enabled",
    "کاربر مسدود شد": "User disabled",
    "اتصال‌های زنده کاربر قطع شد": "Live user sessions disconnected",
    "مصرف کاربر صفر شد": "User usage reset to zero",
    "کاربر حذف شد": "User deleted",
    "عملیات ناموفق بود": "Operation failed",
    "عملیات گروهی انجام شد": "Bulk action completed",
    "ریست مصرف گروهی": "Bulk reset usage",
    "مسدودسازی گروهی": "Bulk disable users",
    "اطلاعات کاربر ذخیره شد": "User saved",
    "کاربر جدید ساخته شد": "User created",
    "ذخیره نشد": "Failed to save",
    "وارد کردن نام کاربر الزامی است.": "Username is required.",
    "مقدار حجم باید صفر یا عدد مثبت باشد.": "Quota must be zero or a positive number.",
    "اطلاعات فرم ذخیره نشده است. پنجره بسته شود؟": "Form changes are unsaved. Close anyway?",
    "بستن بدون ذخیره": "Close without saving",
    "ادامه ویرایش": "Keep editing",
    "تغییرات ذخیره نشده": "Unsaved changes",
    "تغییراتی در این بخش دارید که هنوز ذخیره نشده‌اند. خارج می‌شوید؟": "You have unsaved changes in this section. Leave anyway?",
    "خروج بدون ذخیره": "Leave without saving",
    "ماندن": "Stay",
    "تغییرات ذخیره نشده لغو شد": "Unsaved changes discarded",
    "تاریخچه روزانه به‌ازای هر کاربر در ساختار داده فعلی بک‌اند ذخیره نمی‌شود؛ فقط آمار کل آپلود و دانلود در دسترس است.": "Per-user daily history is not stored by the current backend schema; only total upload and download counters are available.",
    "شناسه (UID)": "UID",
    "مالک اصلی قابل انتخاب گروهی نیست": "Owner cannot be bulk-selected",
    "کد QR اشتراک": "Subscription QR Code",
    "QR اشتراک": "Subscription QR",
    "کپی شد": "Copied",
    "کپی نشد": "Copy failed",
    "متن برای تولید کد QR طولانی است.": "Text is too long for a QR code.",
    "در حال دریافت وضعیت نسخه‌ها…": "Fetching version status…",
    "آخرین بررسی: —": "Last checked: —",
    "پروفایل Xray ضد فیلتر باز شد": "Xray Anti-DPI profile opened",
    "جابجایی": "Navigate",
    "انتخاب": "Select",
    "جستجوی سریع و فرمان‌ها": "Quick search & commands",
    "تغییر تم تیره / روشن": "Toggle dark / light theme",
    "فوکوس روی کادر جستجو": "Focus search input",
    "رفتن به خانه / کاربران": "Go to Home / Users",
    "رفتن به پروتکل‌ها / ترافیک": "Go to Protocols / Traffic",
    "رفتن به سلامت و لاگ / ظاهر و تم": "Go to Health / Appearance",
    "راهنمای میانبرها": "Shortcuts help",
    "بستن پنجره یا منو": "Close modal or menu",
    "صفحه‌ها": "Pages",
    "کارها": "Actions",
    "ساخت اشتراک جدید": "Create a new subscription",
    "بارگذاری مجدد sing-box و xray": "Reload sing-box and xray",
    "تست سریع همه کانفیگ‌ها": "Probe all configs now",
    "رفتن به تنظیمات سلامت و اجرای تست": "Open Health settings and run probes",
    "باز کردن پنجره بررسی بروزرسانی": "Open the updates dialog",
    "راهنمای کلیدهای میانبر": "Keyboard shortcuts guide",
    "نمایش لیست میانبرهای صفحه‌کلید (?)": "Show keyboard shortcuts (?)",
    "رنگ سبز نعنایی": "Mint accent",
    "رنگ تاکیدی پیش‌فرض AZ Panel": "Default AZ Panel accent",
    "رنگ آبی فولادی": "Steel Blue accent",
    "رنگ تاکیدی کلاسیک PasarGuard": "Classic PasarGuard accent",
    "تم روشن": "Light theme",
    "تغییر حالت پنل به روشن": "Switch panel to light mode",
    "تم تیره": "Dark theme",
    "تغییر حالت پنل به تیره": "Switch panel to dark mode",
    "همگام با سیستم": "Sync with system",
    "انتخاب خودکار حالت بر اساس سیستم‌عامل": "Automatically match OS appearance",
    "تنظیمات ظاهر و تم": "Appearance settings",
    "پالت رنگ، رنگ تاکیدی، سبک و انحنای گوشه‌ها": "Palette, accent, preset style & radius",
    "اتصال مستقیم ضد فیلتر (TCP + XTLS-Vision)": "Direct anti-DPI connection (TCP + XTLS-Vision)",
    "انتقال SplitHTTP با Xray-core": "SplitHTTP transport powered by Xray-core",
    "سازگار با CDN و Cloudflare": "CDN & Cloudflare compatible",
    "چندمسیره HTTP/2 (مجزا از Trojan-gRPC)": "HTTP/2 multiplexed (distinct from Trojan-gRPC)",
    "جایگزین gRPC با پروتکل Trojan": "gRPC transport alternative using Trojan",
    "سازگار با کلاینت‌های قدیمی‌تر": "Compatible with legacy clients",
    "Trojan روی WebSocket TLS": "Trojan over WebSocket TLS",
    "مناسب پشت پروکسی یا تونل خارجی": "Best behind a reverse proxy or tunnel",
    "مناسب شبکه داخلی یا پشت TLS خارجی": "Best for internal network or behind external TLS",
    "VLESS WS (بدون TLS)": "VLESS WS (no TLS)",
    "VMess WS (بدون TLS)": "VMess WS (no TLS)",
    "Trojan WS (بدون TLS)": "Trojan WS (no TLS)",
    "VLESS gRPC (بدون TLS)": "VLESS gRPC (no TLS)",
    "ناوبری اصلی": "Primary navigation",
    "بررسی بروزرسانی‌ها": "Check for updates",
    "زیرمنوهای تنظیمات": "Settings submenu",
    "تغییر زبان (فارسی / انگلیسی)": "Switch language (FA / EN)",
    "تغییر تم روشن/تیره (T)": "Toggle light/dark theme (T)",
    "تغییر تم روشن یا تیره": "Toggle light or dark theme",
    "سرعت لحظه‌ای — رفتن به صفحه ترافیک": "Live speed — go to Traffic",
    "نمایش جزئیات هسته‌ها": "Show engine details",
    "نمودار خلاصه ترافیک": "Traffic summary chart",
    "جستجوی کاربر": "Search users",
    "فیلتر وضعیت": "Filter status",
    "مرتب‌سازی": "Sort",
    "انتخاب همه": "Select all",
    "نمودار مصرف ترافیک": "Traffic usage chart",
    "آدرس هاست یا IP تمیز": "Clean host or IP",
    "برچسب": "Label",
    "انتخابگر رنگ تاکیدی": "Accent color picker",
    "توضیح امتیاز سلامت": "Health score info",
    "ساعت": "Hours",
    "ماه": "Month",
    "جستجو در صفحه‌ها و کارها": "Search pages and actions",
    "عملیات بیشتر": "More actions",
    "تمدید سریع (+۳۰ روز)": "Quick renew (+30 days)",
    "لینک کانفیگ": "Config URI",
    "نصب‌شده": "installed",
    "(ذخیره شده)": "(saved)",
    "(تنظیم نشده)": "(not set)",
    "پاک کردن لاگ ناموفق بود": "Failed to clear log",
    "ذخیره تنظیمات ناموفق بود": "Failed to save settings",
    "(بدون TLS)": "(no TLS)",
    "هسته اصلی Reality، WebSocket و gRPC": "Primary core for Reality, WebSocket & gRPC",
    "هسته VLESS-XHTTP-TLS و شمارش gRPC (منبع: patterniha/Xray-core)": "VLESS-XHTTP-TLS & gRPC core (source: patterniha/Xray-core)",
    "ری‌استارت پنل": "Restart panel",
    "کل پنل و موتورها مجدداً راه‌اندازی شوند؟ اتصال برای چند ثانیه قطع و سپس خودکار وصل می‌شود.": "Restart the entire panel and proxy engines? The connection will briefly drop and reconnect automatically.",
    "در حال ری‌استارت پنل…": "Restarting panel…",
    "پنل با موفقیت ری‌استارت شد": "Panel restarted successfully",
    "ری‌استارت پنل ناموفق بود": "Failed to restart panel",
    "پاسخ مجدد دریافت نشد؛ در صورت اجرای دستی پنل، آن را دوباره راه‌اندازی کنید.": "Panel has not come back yet; if running manually, start it again.",
    "تازه‌سازی": "Refresh",
    "مورد نیازمند توجه": "need attention",
    "دقیقه": "Minutes",
    "ثانیه": "Seconds",
    "رمز مشترک دارد و قابل قطع برای هر کاربر نیست.": "Uses a shared secret and cannot be revoked per user.",
    "نیازمند پورت UDP اختصاصی است (در پلتفرم‌های تک‌پورت غیرفعال).": "Requires a dedicated UDP port (disabled on single-port deployments).",
    "موتور sing-box اجرا نشده است؛ هیچ کانفیگ غیر-Realityی وصل نمی‌شود.": "sing-box is not running; non-Reality configs cannot connect.",
    "هیچ کانفیگ Reality فعال نیست؛ مقاوم‌ترین گزینه روی اپراتورهای ایران خاموش است.": "No Reality configs are enabled; the most resilient transport is turned off.",
    "محدودیت نرخ GitHub (Rate Limit). چند دقیقه دیگر دوباره تلاش کنید.": "GitHub rate limit reached. Please retry in a few minutes.",
    "اتصال اینترنت سرور برقرار نیست. شبکه سرور را بررسی کنید.": "No internet connection from the server. Check server networking.",
    "اتصال اینترنت سرور برقرار نیست.": "No internet connection from the server.",
    "فضای دیسک سرور برای دانلود و نصب کافی نیست.": "Insufficient disk space to download and install.",
    "فضای دیسک کافی نیست.": "Insufficient disk space.",
    "منبع دانلود غیررسمی یا غیرامن است.": "Untrusted or insecure download source.",
    "مخزن GitHub پروژه شناسایی نشد.": "Project GitHub repository could not be determined.",
    "Checksum رسمی برای این نسخه در دسترس نیست؛ نصب لغو شد.": "Official checksum is unavailable for this release; install aborted.",
    "عدم تطابق SHA-256 فایل دانلودشده (فایل خراب یا نامعتبر است).": "SHA-256 mismatch on downloaded file (corrupted or invalid).",
    "عدم تطابق SHA-256 فایل دانلودشده.": "SHA-256 mismatch on downloaded file.",
    "مسیر ناامن در آرشیو به‌روزرسانی شناسایی شد؛ نصب لغو شد.": "Unsafe path detected in update archive; install aborted.",
    "در حال دریافت اطلاعات نسخه رسمی…": "Fetching official release metadata…",
    "در حال دریافت امضای SHA-256 رسمی…": "Fetching official SHA-256 checksum…",
    "در حال بررسی امضای SHA-256 فایل دانلودشده…": "Verifying SHA-256 checksum…",
    "در حال استخراج فایل جدید…": "Extracting new binary…",
    "در حال پشتیبان‌گیری از نسخه فعلی…": "Backing up current version…",
    "در حال تست اجرای فایل جدید…": "Testing new binary execution…",
    "در حال اعتبارسنجی کانفیگ فعلی با هسته جدید…": "Validating current config against new core…",
    "در حال راه‌اندازی مجدد پنل…": "Restarting panel…",
    "بازنشانی پنل و بازگشت به تنظیمات اولیه": "Panel reset & factory defaults",
    "بازگرداندن تنظیمات برند، پروتکل‌ها، ظاهر، دامنه ذخیره‌شده یا بازگشت کامل به حالت اولیه. پیشنهاد می‌شود پیش از بازنشانی نسخه پشتیبان دریافت کنید.": "Restore branding, protocols, appearance, and saved host to defaults, or perform a full factory reset. Download a backup first.",
    "بازنشانی تنظیمات پنل": "Reset panel settings",
    "برند، ظاهر، پروتکل‌ها و دامنه/آی‌پی ذخیره‌شده به حالت پیش‌فرض برمی‌گردند؛ کاربران و رمز عبور حفظ می‌شوند.": "Branding, appearance, protocols, and saved domain/IP revert to defaults; users and password stay intact.",
    "بازگشت کامل به تنظیمات اولیه": "Full factory reset",
    "امکان انتخاب بازنشانی ترافیک، لاگ‌ها، حذف کاربران غیرادمین، بازتولید کلید Reality و ریست رمز عبور پنل با تأیید دستی.": "Choose to wipe traffic, logs, non-owner users, Reality keys, or the panel password with explicit confirmation.",
    "دانلود بکاپ": "Download backup",
    "بازگشت به کارخانه": "Factory reset",
    "بازگشت به تنظیمات اولیه": "Factory reset",
    "مواردی را که می‌خواهید بازنشانی شوند انتخاب کنید. این عملیات غیرقابل بازگشت است.": "Select what you want to reset. This action cannot be undone.",
    "تنظیمات برند، ظاهر و پروتکل‌ها": "Branding, appearance & protocol settings",
    "بازگرداندن تمام تنظیمات پنل، تم و پروتکل‌ها به پیش‌فرض.": "Restore all panel settings, theme, and protocols to defaults.",
    "پاک کردن دامنه و آی‌پی ذخیره‌شده": "Clear saved domain & IP",
    "ساخت دوباره کانفیگ‌ها و ساب‌ها با آدرس فعلی ورود به پنل.": "Rebuild configs and subscriptions from the address currently used to open the panel.",
    "صفر کردن ترافیک و نمودار ۲۴ ساعت": "Reset traffic counters & 24h chart",
    "پاک کردن شمارنده مصرف روزانه، ماهانه و کل.": "Clear daily, monthly, and all-time traffic counters.",
    "پاک کردن لاگ‌های موتورها": "Clear engine logs",
    "خالی کردن فایل‌های sing-box.log و xray.log.": "Truncate sing-box.log and xray.log files.",
    "حذف همه کاربران غیرادمین و صفر کردن مصرف مالک": "Delete all non-owner users & reset owner usage",
    "تمام اشتراک‌های دیگر قطع و حذف می‌شوند؛ فقط حساب مالک باقی می‌ماند.": "All other subscriptions are disconnected and removed; only the owner remains.",
    "بازتولید کلیدهای Reality و Short IDs": "Regenerate Reality keys & Short IDs",
    "لینک‌های Reality قبلی تا زمان دریافت مجدد ساب از کار می‌افتند.": "Existing Reality links stop working until clients refresh their subscription.",
    "حذف رمز عبور فعلی پنل": "Clear current panel password",
    "خروج از حساب و هدایت به صفحه تعریف رمز جدید (در صورت نبود متغیر محیطی PANEL_PASSWORD).": "Sign out and return to initial password setup (when PANEL_PASSWORD env var is not set).",
    "ری‌استارت خودکار پنل پس از بازنشانی": "Restart panel automatically after reset",
    "در صورت اجرای دستی بدون مدیر سرویس، این گزینه را خاموش بگذارید.": "Leave this off if running manually without a process manager.",
    "برای تأیید نهایی، عبارت": "To confirm, type",
    "را تایپ کنید": "below",
    "اجرای بازنشانی": "Run reset",
    "تمام تنظیمات برند، ظاهر، پروتکل‌ها و دامنه یا آی‌پی ذخیره‌شده به حالت پیش‌فرض بازمی‌گردند. کاربران و رمز عبور حفظ می‌شوند. ادامه می‌دهید؟": "All branding, appearance, protocol settings, and the saved domain/IP will reset to defaults. Users and password are kept. Continue?",
    "تنظیمات پنل به حالت پیش‌فرض بازنشانی شد": "Panel settings reset to defaults",
    "بازنشانی پنل ناموفق بود": "Panel reset failed",
    "بازگشت به تنظیمات اولیه با موفقیت انجام شد": "Factory reset completed successfully",
    "بازنشانی انجام شد؛ در حال ری‌استارت پنل…": "Reset complete; restarting panel…",
    "پنل با موفقیت بازنشانی و ری‌استارت شد": "Panel reset and restarted successfully",
    "متغیر محیطی PANEL_PASSWORD فعال است؛ برای تغییر رمز آن را از تنظیمات سرور حذف کنید.": "PANEL_PASSWORD env var is active; remove it from server settings to clear the password.",
    "بازگشت به تنظیمات اولیه انجام شد؛ در حال انتقال به صفحه ساخت رمز…": "Factory reset complete; redirecting to password setup…",
    "یک به‌روزرسانی در حال اجراست؛ پس از اتمام دوباره تلاش کنید.": "An update is currently running; please retry once it finishes.",
    "برای تأیید بازنشانی، عبارت RESET را وارد کنید.": "Type RESET to confirm factory reset.",
    "بازنشانی پنل انجام نشد.": "Panel reset failed.",
    "آمار زنده هسته (gRPC)": "Live core stats (gRPC)",
    "آمار هسته (fallback)": "Core stats (fallback)",
    "سنسور آمار هسته": "Core stats collector",
    "پیش‌نمایش کانفیگ": "Config preview",
    "خروجی": "Export",
    "ورودی": "Import",
    "خروجی JSON تنظیمات پروتکل": "Export protocol settings JSON",
    "ورودی JSON تنظیمات پروتکل": "Import protocol settings JSON",
    "انتخاب فقط SNIهای سالم": "Keep healthy SNIs only",
    "تلورانس اختلاف ساعت (maxTimeDiff)": "Clock drift tolerance (maxTimeDiff)",
    "مناسب جلوگیری از قطع Reality در گوشی‌های با ساعت غیردقیق.": "Prevents Reality drops on phones with inaccurate clocks.",
    "Fragment واقعی Xray و نویز UDP": "Real Xray Fragment & UDP Noise",
    "تکه‌تکه‌کردن ClientHello و ارسال نویز سفارشی در پروفایل Xray ضد فیلتر (الهام‌گرفته از 3x-ui).": "ClientHello fragmentation and custom UDP noise in anti-DPI Xray exports (3x-ui inspired).",
    "نوع نویز (Noise Type)": "Noise Type",
    "اندازه / محتوای نویز": "Noise packet size / payload",
    "تاخیر نویز (ms)": "Noise delay (ms)",
    "اعمال نویز روی": "Apply noise to",
    "تنظیمات پیشرفته XHTTP و XMux": "Advanced XHTTP & XMux tuning",
    "هدر پدینگ (اختیاری)": "Padding header (optional)",
    "maxConnections (۰ = خودکار)": "maxConnections (0 = auto)",
    "حذف هدر SSE": "Disable SSE header",
    "مناسب برخی CDNها و فایروال‌ها": "Helps with certain CDNs and firewalls",
    "Multiplex، سیاست اتصال و سوکت سرور": "Multiplex, connection policy & server socket",
    "Conn Idle Policy (ثانیه)": "Conn Idle Policy (seconds)",
    "Buffer Size (KB)": "Buffer Size (KB)",
    "Domain Strategy سرور": "Server Domain Strategy",
    "Sniffing فقط مسیریابی": "Sniffing route-only",
    "بدون بازنویسی مقصد (routeOnly)": "Avoid overriding destination (routeOnly)",
    "قوانین مسیریابی سفارشی (سرور و کلاینت)": "Custom routing rules (server & client)",
    "هر خط یک دامنه یا IP/CIDR — در سرور (sing-box/Xray) و خروجی کلاینت‌ها (Clash/Sing-box/Xray) اعمال می‌شود.": "One domain or IP/CIDR per line — applied to servers (sing-box/Xray) and client exports (Clash/Sing-box/Xray).",
    "دامنه‌های مستقیم (Direct)": "Direct domains",
    "دامنه‌های مسدود (Block)": "Blocked domains",
    "IP / CIDRهای مسدود (Block)": "Blocked IPs / CIDRs",
    "تولید مسیرهای تصادفی": "Generate random paths",
    "پیش‌نمایش زنده کانفیگ‌ها": "Live Config Preview",
    "Sing-box سرور": "Sing-box Server",
    "Xray سرور": "Xray Server",
    "Xray کلاینت": "Xray Client",
    "Sing-box کلاینت": "Sing-box Client",
    "محتوا کپی شد": "Content copied",
    "در حال بارگذاری…": "Loading…",
    "فایل JSON دانلود شد": "JSON file downloaded",
    "خطا در ساخت خروجی JSON": "Failed to export JSON",
    "فایل JSON نامعتبر است": "Invalid JSON file",
    "تنظیمات پروتکل از فایل JSON بارگذاری شد؛ برای اعمال ذخیره کنید": "Protocol settings loaded from JSON; save to apply",
    "مسیرهای تصادفی ساخته شد؛ برای اعمال ذخیره کنید": "Random paths generated; save to apply",
    "فقط SNIهای سالم نگه داشته شدند؛ برای اعمال ذخیره کنید": "Kept only healthy SNIs; save to apply",
    "خطا در دریافت پیش‌نمایش کانفیگ": "Failed to load config preview",
    "محدود کردن کاربر نامحدود": "Cap unlimited user",
    "تنظیم سقف": "Set quota cap",
    "کاربر فعال شد، اما به دلیل انقضا یا اتمام حجم همچنان مسدود است": "User enabled, but still blocked due to expiry or exhausted quota",
    "گواهی SSL و HTTPS خودکار": "Automatic SSL & HTTPS Certificate",
    "دریافت و تمدید خودکار گواهی معتبر Let's Encrypt برای دامنه متصل به سرور (با پشتیبانی از HTTP-01 و TLS-ALPN-01).": "Automatically issue and renew a trusted Let's Encrypt certificate for the server domain (HTTP-01 & TLS-ALPN-01).",
    "مدیریت‌شده توسط پلتفرم": "Managed by platform",
    "معتبر (Let's Encrypt)": "Valid (Let's Encrypt)",
    "در حال انقضا": "Expiring soon",
    "عدم تطابق دامنه": "Domain mismatch",
    "گواهی ناموجود": "Missing certificate",
    "دامنه / CN": "Domain / CN",
    "صادرکننده": "Issuer",
    "اعتبار باقی‌مانده": "Remaining validity",
    "تاریخ انقضا": "Expiry date",
    "دامنه گواهی SSL": "SSL certificate domain",
    "اگر خالی باشد، از دامنه فعلی پنل استفاده می‌شود.": "Leave empty to use the panel's current domain.",
    "ایمیل اعلان Let's Encrypt": "Let's Encrypt contact email",
    "صدور و تمدید خودکار گواهی": "Auto-issue & auto-renew certificate",
    "در صورت نبود یا نزدیک شدن انقضا (کمتر از ۳۰ روز)، به‌صورت خودکار تمدید می‌شود.": "Automatically renews when missing, self-signed, or under 30 days left.",
    "صدور / تمدید خودکار گواهی": "Issue / Renew SSL Certificate",
    "ذخیره تنظیمات گواهی": "Save certificate settings",
    "بازتولید گواهی Self-Signed": "Regenerate Self-Signed",
    "تنظیمات گواهی SSL ذخیره شد": "SSL certificate settings saved",
    "در حال ارتباط با Let's Encrypt…": "Contacting Let's Encrypt…",
    "گواهی SSL صادر/تمدید و اعمال شد": "SSL certificate issued/renewed and applied",
    "صدور/تمدید گواهی ناموفق بود": "Failed to issue/renew SSL certificate",
    "گواهی فعلی با یک گواهی Self-Signed جدید (۳۶۵ روزه) جایگزین شود؟": "Replace the current certificate with a new 365-day Self-Signed certificate?",
    "بازتولید": "Regenerate",
    "گواهی Self-Signed جدید ساخته و اعمال شد": "New Self-Signed certificate generated and applied"
  };

  var FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
  function toEnDigits(s) {
    return String(s).replace(/[۰-۹]/g, function (c) { return String(FA_DIGITS.indexOf(c)); }).replace(/٪/g, '%');
  }

  function translateDuration(s) {
    return String(s || '')
      .replace(/(\d+)\s*روز\s*و\s*(\d+)\s*س(?:اعت)?/g, '$1d $2h')
      .replace(/(\d+)\s*ساعت\s*و\s*(\d+)\s*د(?:قیقه)?/g, '$1h $2m')
      .replace(/(\d+)\s*روز/g, '$1d')
      .replace(/(\d+)\s*ساعت/g, '$1h')
      .replace(/(\d+)\s*دقیقه/g, '$1m')
      .replace(/(\d+)\s*ثانیه/g, '$1s');
  }

  function translateUnits(s) {
    return translateDuration(s)
      .replace(/بدون TLS/g, 'no TLS')
      .replace(/\bگیگابایت\b|گیگابایت/g, 'GB')
      .replace(/مگابایت/g, 'MB')
      .replace(/کیلوبایت/g, 'KB')
      .replace(/ترابایت/g, 'TB')
      .replace(/بایت/g, 'B')
      .replace(/روز مانده/g, 'days left')
      .replace(/روز باقی مانده/g, 'days remaining');
  }

  function translateDynamic(input) {
    if (!input) return input;
    var trimmed = input.trim();
    if (!trimmed) return input;
    if (DICT[trimmed]) return input.replace(trimmed, DICT[trimmed]);
    if (!/[\u0600-\u06FF۰-۹٪]/.test(trimmed)) return input;

    var s = toEnDigits(trimmed);
    var m;

    // Specific compound patterns first (before generic "X از Y" fallback!)
    if ((m = /^شمارش از\s*(.+)\s*·\s*ریست ماه:\s*(.+)$/.exec(s))) return 'Counting since ' + m[1] + ' · Monthly reset: ' + m[2];
    if ((m = /^(.+)\s*\/\s*(.+?)\s*·\s*(تیره|روشن)$/.exec(s))) {
      var p1 = DICT[m[1].trim()] || m[1].trim();
      var p2 = DICT[m[2].trim()] || m[2].trim();
      return p1 + ' / ' + p2 + ' · ' + (m[3] === 'تیره' ? 'Dark' : 'Light');
    }
    if ((m = /^(.+)\s*·\s*(تیره|روشن)$/.exec(s))) {
      var left = m[1].trim().split('/').map(function (p) { var pt = p.trim(); return DICT[pt] || pt; }).join(' / ');
      return left + ' · ' + (m[2] === 'تیره' ? 'Dark' : 'Light');
    }
    if ((m = /^تم\s+(تیره|روشن)\s*·\s*فونت محلی$/.exec(s))) return (m[1] === 'تیره' ? 'Dark' : 'Light') + ' mode · Local fonts';
    if ((m = /^سیستم\s*\((تیره|روشن)\)$/.exec(s))) return 'System (' + (m[1] === 'تیره' ? 'Dark' : 'Light') + ')';
    if ((m = /^آنلاین\s*·\s*(\d+)\s*موتور$/.exec(s))) return 'Online · ' + m[1] + ' engine' + (m[1] === '1' ? '' : 's');
    if ((m = /^(\d+)\s*آنلاین$/.exec(s))) return m[1] + ' online';
    if ((m = /^(\d+)\s*مورد نیازمند توجه$/.exec(s))) return m[1] + ' need attention';
    if ((m = /^(\d+)\s*کل\s*\((\d+)\s*Reality\)$/.exec(s))) return m[1] + ' total (' + m[2] + ' Reality)';
    if ((m = /^(\d+)\s*روز$/.exec(s))) return m[1] + ' days';
    if ((m = /^(\d+)\s*روز مانده$/.exec(s))) return m[1] + ' days left';
    if ((m = /^(\d+)\s*روز باقی مانده$/.exec(s))) return m[1] + ' days remaining';
    if ((m = /^(\d+)\s*روز تمدید شد$/.exec(s))) return 'Extended by ' + m[1] + ' days';
    if ((m = /^(\d+)\s*گیگابایت حجم اضافه شد$/.exec(s))) return 'Added ' + m[1] + ' GB quota';
    if ((m = /^(\d+)%\s*مصرف\s*·\s*(\d+)\s*روز مانده$/.exec(s))) return m[1] + '% used · ' + m[2] + ' days left';
    if ((m = /^(\d+)%\s*حجم مصرف شده$/.exec(s))) return m[1] + '% quota used';
    if ((m = /^\+(\d+)\s*روز$/.exec(s))) return '+' + m[1] + 'd';
    if ((m = /^\+(\d+)\s*روز اعتبار$/.exec(s))) return '+' + m[1] + ' days validity';
    if ((m = /^\+(\d+)\s*گیگابایت حجم$/.exec(s))) return '+' + m[1] + ' GB quota';
    if ((m = /^انقضا:\s*(.+)\s*—\s*(\d+)\s*روز مانده$/.exec(s))) return 'Expires: ' + m[1] + ' — ' + m[2] + ' days left';
    if ((m = /^آخرین بررسی:\s*(.+)$/.exec(s))) return 'Last checked: ' + (DICT[m[1]] || m[1]);
    if ((m = /^آخرین تست:\s*(.+)$/.exec(s))) return 'Last test: ' + m[1];
    if ((m = /^آپلود:\s*(.+)$/.exec(s))) return 'Upload: ' + translateUnits(m[1]);
    if ((m = /^دانلود:\s*(.+)$/.exec(s))) return 'Download: ' + translateUnits(m[1]);
    if ((m = /^([·•]\s*)?آپ‌تایم:\s*(.+)$/.exec(s))) return (m[1] ? '· ' : '') + 'Uptime: ' + translateDuration(m[2]);
    if ((m = /^همه\s*(\d+)\s*کانفیگ کپی شد$/.exec(s))) return 'Copied all ' + m[1] + ' configs';
    if ((m = /^(\d+)\s*از\s*(\d+)\s*کانفیگ متصل( شد)?$/.exec(s))) return m[1] + ' of ' + m[2] + ' configs connected';
    if ((m = /^محتوای\s+([A-Z0-9_-]+)\s+کپی شد$/.exec(s))) return m[1] + ' content copied';
    if ((m = /^تنظیمات ذخیره و اعمال شد\s*\((\d+)\s*کانفیگ\)$/.exec(s))) return 'Settings saved & applied (' + m[1] + ' configs)';
    if ((m = /^متصل شد\s*\((\d+)\s*ms\)$/.exec(s))) return 'Connected (' + m[1] + ' ms)';
    if ((m = /^بیش از\s*(\d+)%\s*مصرف شده\s*—\s*(.+)\s*مانده\.?$/.exec(s))) return 'Over ' + m[1] + '% used — ' + translateUnits(m[2]) + ' left.';
    if ((m = /^(.+)\s+از\s+(.+)\s+این ماه$/.exec(s))) return translateUnits(m[1]) + ' of ' + translateUnits(m[2]) + ' this month';
    if ((m = /^(.+)\s+باقی مانده\.?$/.exec(s))) return translateUnits(m[1]) + ' remaining.';
    if ((m = /^(\d+(?:\.\d+)?\s*(?:B|KB|MB|GB|TB|بایت|کیلوبایت|مگابایت|گیگابایت|ترابایت)?)\s+از\s+(\d+(?:\.\d+)?\s*(?:B|KB|MB|GB|TB|بایت|کیلوبایت|مگابایت|گیگابایت|ترابایت)?)$/.exec(s))) return translateUnits(m[1]) + ' of ' + translateUnits(m[2]);
    if ((m = /^صبر کنید\s*\((.+)\)$/.exec(s))) return 'Wait (' + m[1] + ')';
    if ((m = /^فایل لاگ\s+(\S+)\s+خالی است\.?$/.exec(s))) return m[1] + ' log file is empty.';
    if ((m = /^خطا در خواندن لاگ:\s*(.*)$/.exec(s))) return 'Failed to read log: ' + m[1];
    if ((m = /^رفتن به\s+(.+)$/.exec(s))) return 'Go to ' + (DICT[m[1]] || m[1]);
    if ((m = /^انتخاب\s+(.+)$/.exec(s))) return 'Select ' + m[1];
    if ((m = /^کپی لینک اشتراک\s+(.+)$/.exec(s))) return 'Copy subscription link for ' + m[1];
    if ((m = /^نمایش کد QR برای\s+(.+)$/.exec(s))) return 'Show QR code for ' + m[1];
    if ((m = /^تمدید سریع\s+(.+)$/.exec(s))) return 'Quick renew ' + m[1];
    if ((m = /^ویرایش\s+(.+)$/.exec(s))) return 'Edit ' + m[1];
    if ((m = /^مسدودسازی\s+(.+)$/.exec(s))) return 'Disable ' + m[1];
    if ((m = /^فعال‌سازی\s+(.+)$/.exec(s))) return 'Enable ' + m[1];
    if ((m = /^حذف\s+(.+)$/.exec(s))) return 'Delete ' + m[1];
    if ((m = /^عملیات بیشتر برای\s+(.+)$/.exec(s))) return 'More actions for ' + m[1];
    if ((m = /^دسترسی «(.+)» مسدود شود؟$/.exec(s))) return 'Disable access for "' + m[1] + '"?';
    if ((m = /^مصرف ثبت‌شده برای «(.+)» صفر شود؟$/.exec(s))) return 'Reset recorded usage for "' + m[1] + '"?';
    if ((m = /^لینک و توکن جدید برای «(.+)» ساخته شود؟ لینک قبلی فوراً از کار می‌افتد\.$/.exec(s))) return 'Generate a new link and token for "' + m[1] + '"? The old link stops working immediately.';
    if ((m = /^کاربر «(.+)» به‌طور کامل حذف شود؟ این عمل قابل بازگشت نیست\.$/.exec(s))) return 'Permanently delete user "' + m[1] + '"? This cannot be undone.';
    if ((m = /^مصرف\s*(\d+)\s*کاربر انتخاب‌شده صفر شود؟$/.exec(s))) return 'Reset usage for ' + m[1] + ' selected users?';
    if ((m = /^دسترسی\s*(\d+)\s*کاربر انتخاب‌شده مسدود شود؟$/.exec(s))) return 'Disable access for ' + m[1] + ' selected users?';
    if ((m = /^(\d+)\s*مورد انجام شد؛ خطا:\s*(.*)$/.exec(s))) return m[1] + ' completed; error: ' + m[2];
    if ((m = /^فعال‌سازی انجام شد؛\s*(\d+)\s*کاربر همچنان منقضی یا بدون حجم است$/.exec(s))) return 'Enabled; ' + m[1] + ' user(s) still expired or out of quota';
    if ((m = /^کاربر «(.+)» نامحدود است\. با افزودن حجم، سقف مصرف روی\s*(\d+(?:\.\d+)?)\s*گیگابایت تنظیم شود؟$/.exec(s))) return 'User "' + m[1] + '" is unlimited. Set a quota cap of ' + m[2] + ' GB?';
    if (/^\d+(?:\.\d+)?%?$/.test(s)) return s;
    if ((m = /^نسخهٔ sing-box قدیمی است \(([^)]+)\)\..*$/.exec(s))) return 'sing-box version is outdated (' + m[1] + '). v1.14 or newer is recommended for Reality.';
    if ((m = /^آدرس لینک‌ها محلی است \(([^)]+)\).*$/.exec(s))) return 'Link address is local (' + (m[1] === 'خالی' ? 'empty' : m[1]) + '); external clients cannot connect. Set DOMAIN or FORCE_HOST to your public host/IP.';
    if ((m = /^سرور نمی‌تواند نام دامنه را resolve کند \(([^)]+)\).*$/.exec(s))) return 'Server DNS failed to resolve hostnames (' + m[1] + '); outbound connections will fail.';
    if ((m = /^گواهی TLS تا (\d+) روز دیگر منقضی می‌شود.*$/.exec(s))) return 'TLS certificate expires in ' + m[1] + ' days; TLS clients may reject connections.';
    if ((m = /^اتصال به پورت (\d+) روی آی‌پی عمومی از خود سرور برقرار نشد \(([^)]+)\).*$/.exec(s))) return 'Could not reach public port ' + m[1] + ' from the server itself (' + m[2] + '). Usually caused by Hairpin NAT; check your firewall if unreachable externally.';
    if ((m = /^(\d+)\s*کانفیگ بدون رمزنگاری لایهٔ انتقال صادر می‌شود.*$/.exec(s))) return m[1] + ' config(s) are exported without transport encryption (EXPORT_PLAINTEXT / encryptedOnly disabled).';
    if ((m = /^پورت عمومی (\d+) است؛.*$/.exec(s))) return 'Public port is ' + m[1] + '; port 443 (PORT=443) is recommended for best mobile compatibility.';
    if ((m = /^پنل با موفقیت به نسخه\s*(v?[\w.-]+)\s*به‌روزرسانی و راه‌اندازی شد\.?$/.exec(s))) return 'Panel successfully updated to ' + m[1] + ' and restarted.';
    if ((m = /^(.+?)\s*با موفقیت به نسخه\s*(v?[\w.-]+)\s*به‌روزرسانی شد\.?$/.exec(s))) return m[1] + ' successfully updated to ' + m[2] + '.';
    if ((m = /^در حال دانلود\s+(.+?)…$/.exec(s))) return 'Downloading ' + m[1] + '…';
    if ((m = /^در حال نصب\s+(.+?)…$/.exec(s))) return 'Installing ' + m[1] + '…';
    if ((m = /^در حال راه‌اندازی مجدد\s+(.+?)…$/.exec(s))) return 'Restarting ' + m[1] + '…';
    if ((m = /^در حال بررسی سلامت\s+(.+?)…$/.exec(s))) return 'Health checking ' + m[1] + '…';
    if ((m = /^(.+?)\s*\((\d+)\s*روز\)$/.exec(s))) return m[1] + ' (' + m[2] + ' days)';
    if (/^\d+(?:\.\d+)?\s*(بایت|کیلوبایت|مگابایت|گیگابایت|ترابایت)$/.test(s)) return translateUnits(s);
    if (/^\d+\s*(?:روز|ساعت|دقیقه|ثانیه)(?:\s*و\s*\d+\s*(?:س|ساعت|د|دقیقه))?$/.test(s)) return translateDuration(s);

    // Fallback for bare Persian numbers inside mixed counters/badges
    var rep = translateUnits(s);
    if (rep !== trimmed && !/[\u0600-\u06FF]/.test(rep)) return input.replace(trimmed, rep);
    return input;
  }

  var origText = new WeakMap();
  var writtenText = new WeakMap();
  var origAttrs = new WeakMap();
  var writtenAttrs = new WeakMap();
  var isApplying = false;
  var rafId = null;
  var lang = 'fa';
  try { lang = localStorage.getItem(KEY) === 'en' ? 'en' : 'fa'; } catch (_) {}

  function translateText(faStr) {
    var trimmed = faStr.trim();
    if (!trimmed) return faStr;
    if (DICT[trimmed]) return faStr.replace(trimmed, DICT[trimmed]);
    return translateDynamic(faStr);
  }

  function shouldSkipNode(parent) {
    if (!parent || !parent.tagName) return true;
    var tag = parent.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'PRE' || tag === 'CODE' || tag === 'TEXTAREA') return true;
    if (parent.id === 'azLangBtn') return true;
    if (parent.closest && parent.closest('#azLogBox, #azNdCode, #azBrandName, .azu-name-txt, .azu-note, .node-name, code, pre, script, style')) return true;
    return false;
  }

  function syncTitle(isEn) {
    var cur = document.title || '';
    if (isEn) {
      if (cur.indexOf('پنل مدیریت') >= 0) document.title = cur.replace('پنل مدیریت', 'Admin Panel');
    } else {
      if (cur.indexOf('Admin Panel') >= 0) document.title = cur.replace('Admin Panel', 'پنل مدیریت');
    }
  }

  function apply(root) {
    if (isApplying) return;
    isApplying = true;
    try {
      var isEn = lang === 'en';
      var scope = root || document.body;
      document.documentElement.setAttribute('lang', isEn ? 'en' : 'fa');
      document.documentElement.setAttribute('dir', isEn ? 'ltr' : 'rtl');
      syncTitle(isEn);
      var langBtn = document.getElementById('azLangBtn');
      if (langBtn) {
        langBtn.textContent = isEn ? 'FA' : 'EN';
        langBtn.title = isEn ? 'Switch to Persian' : 'Switch to English';
      }
      if (!scope) return;

      var walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, null);
      var node;
      while ((node = walker.nextNode())) {
        var parent = node.parentNode;
        if (shouldSkipNode(parent)) continue;
        var curVal = node.nodeValue || '';
        // Capture fresh Persian originals even if mutated in-place by JS
        if (curVal !== writtenText.get(node)) {
          if (/[\u0600-\u06FF۰-۹٪]/.test(curVal)) {
            var candidate = translateText(curVal);
            if (candidate !== curVal) origText.set(node, curVal);
            else if (DICT[curVal.trim()]) origText.set(node, curVal);
          } else if (origText.has(node) && !isEn) {
            origText.delete(node);
          }
        }
        if (origText.has(node)) {
          var base = origText.get(node);
          var next = isEn ? translateText(base) : base;
          if (node.nodeValue !== next) {
            node.nodeValue = next;
            writtenText.set(node, next);
          }
        }
      }

      ['placeholder', 'title', 'aria-label'].forEach(function (attr) {
        scope.querySelectorAll('[' + attr + ']').forEach(function (el) {
          if (el.id === 'azLangBtn') return;
          var map = origAttrs.get(el);
          var wMap = writtenAttrs.get(el);
          if (!map) { map = {}; origAttrs.set(el, map); }
          if (!wMap) { wMap = {}; writtenAttrs.set(el, wMap); }
          var v = el.getAttribute(attr) || '';
          if (v !== wMap[attr]) {
            if (/[\u0600-\u06FF۰-۹٪]/.test(v) && translateText(v) !== v) map[attr] = v;
            else if (DICT[v.trim()]) map[attr] = v;
          }
          if (map[attr] !== undefined) {
            var nextAttr = isEn ? translateText(map[attr]) : map[attr];
            if (v !== nextAttr) {
              el.setAttribute(attr, nextAttr);
              wMap[attr] = nextAttr;
            }
          }
        });
      });
    } finally {
      if (activeObserver) activeObserver.takeRecords();
      isApplying = false;
    }
  }

  function scheduleApply() {
    if (isApplying || lang !== 'en') return;
    if (rafId != null) return;
    rafId = requestAnimationFrame(function () {
      rafId = null;
      apply(document.body);
    });
  }

  function setLang(next) {
    lang = next === 'en' ? 'en' : 'fa';
    try { localStorage.setItem(KEY, lang); } catch (_) {}
    try { window.dispatchEvent(new CustomEvent('az-lang-change', { detail: { lang: lang } })); } catch (_) {}
    apply(document.body);
    setTimeout(function () { apply(document.body); }, 0);
    setTimeout(function () { apply(document.body); }, 150);
    if (window.__azTheme) {
      var resolved = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      var ft = document.getElementById('azFootTheme');
      if (ft) ft.textContent = lang === 'en' ? (resolved === 'light' ? 'Light mode · Local fonts' : 'Dark mode · Local fonts') : ('تم ' + (resolved === 'light' ? 'روشن' : 'تیره') + ' · فونت محلی');
    }
  }

  function t(fa, en) {
    if (lang !== 'en') return fa;
    if (en) return en;
    var s = String(fa == null ? '' : fa);
    return translateText(s);
  }

  window.__azLang = function () { return lang; };
  window.__azT = t;

  document.getElementById('azLangBtn')?.addEventListener('click', function () {
    setLang(lang === 'fa' ? 'en' : 'fa');
  });

  var activeObserver = null;
  function startObserver() {
    if (!window.MutationObserver || !document.body) return;
    activeObserver = new MutationObserver(function () {
      if (!isApplying && lang === 'en') scheduleApply();
    });
    activeObserver.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['placeholder', 'title', 'aria-label']
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { apply(document.body); startObserver(); });
  } else {
    apply(document.body);
    startObserver();
  }
  setTimeout(function () { apply(document.body); }, 80);

  return { apply: apply, setLang: setLang, t: t, get: function () { return lang; } };
})();
