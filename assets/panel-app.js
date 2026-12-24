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

function faNum(x) { return String(x == null ? '' : x).replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]); }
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
  const neg = b < 0;
  b = Math.abs(b);
  const u = ['B', 'KB', 'MB', 'GB', 'TB'];
  let i = 0;
  while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }
  const n = i === 0 ? b.toFixed(0) : b.toFixed(b >= 100 ? 0 : b >= 10 ? 1 : 2);
  return (neg ? '-' : '') + n + '\u00A0' + u[i];
}
window.bkFmtBytes = bkFmtBytes;
function azStripFlagEmoji(s) {
  return String(s == null ? '' : s).replace(/[\u{1F1E6}-\u{1F1FF}]{2}/gu, '').replace(/\s{2,}/g, ' ').trim();
}
function azFlagSvg(cc) {
  const code = String(cc || '').trim().toUpperCase();
  const s = (body) => '<svg class="az-flag" viewBox="0 0 18 12" aria-hidden="true">' + body + '</svg>';
  switch (code) {
    case 'DE': return s('<rect width="18" height="4" fill="#111"/><rect y="4" width="18" height="4" fill="#DD0000"/><rect y="8" width="18" height="4" fill="#FFCE00"/>');
    case 'NL': return s('<rect width="18" height="4" fill="#AE1C28"/><rect y="4" width="18" height="4" fill="#FFFFFF"/><rect y="8" width="18" height="4" fill="#21468B"/>');
    case 'FR': return s('<rect width="6" height="12" fill="#0055A4"/><rect x="6" width="6" height="12" fill="#FFFFFF"/><rect x="12" width="6" height="12" fill="#EF4135"/>');
    case 'FI': return s('<rect width="18" height="12" fill="#FFFFFF"/><rect x="5" width="3" height="12" fill="#003580"/><rect y="4.5" width="18" height="3" fill="#003580"/>');
    case 'SE': return s('<rect width="18" height="12" fill="#006AA7"/><rect x="5" width="2.6" height="12" fill="#FECC00"/><rect y="4.7" width="18" height="2.6" fill="#FECC00"/>');
    case 'TR': return s('<rect width="18" height="12" fill="#E30A17"/><circle cx="7.4" cy="6" r="2.7" fill="#FFFFFF"/><circle cx="8.3" cy="6" r="2.1" fill="#E30A17"/><circle cx="11.2" cy="6" r="0.9" fill="#FFFFFF"/>');
    case 'IR': return s('<rect width="18" height="4" fill="#239F40"/><rect y="4" width="18" height="4" fill="#FFFFFF"/><rect y="8" width="18" height="4" fill="#DA0000"/>');
    case 'AE': return s('<rect width="18" height="4" fill="#00732F"/><rect y="4" width="18" height="4" fill="#FFFFFF"/><rect y="8" width="18" height="4" fill="#111"/><rect width="4.5" height="12" fill="#FF0000"/>');
    case 'US': return s('<rect width="18" height="12" fill="#B22234"/><rect y="2" width="18" height="2" fill="#FFFFFF"/><rect y="6" width="18" height="2" fill="#FFFFFF"/><rect y="10" width="18" height="2" fill="#FFFFFF"/><rect width="8" height="6" fill="#3C3B6E"/>');
    case 'GB': return s('<rect width="18" height="12" fill="#012169"/><path d="M0 0l18 12M18 0L0 12" stroke="#FFFFFF" stroke-width="2.2"/><path d="M0 0l18 12M18 0L0 12" stroke="#C8102E" stroke-width="1"/><path d="M9 0v12M0 6h18" stroke="#FFFFFF" stroke-width="3.2"/><path d="M9 0v12M0 6h18" stroke="#C8102E" stroke-width="1.8"/>');
    case 'JP': return s('<rect width="18" height="12" fill="#FFFFFF"/><circle cx="9" cy="6" r="3" fill="#BC002D"/>');
    case 'PL': return s('<rect width="18" height="6" fill="#FFFFFF"/><rect y="6" width="18" height="6" fill="#DC143C"/>');
    case 'RU': return s('<rect width="18" height="4" fill="#FFFFFF"/><rect y="4" width="18" height="4" fill="#0039A6"/><rect y="8" width="18" height="4" fill="#D52B1E"/>');
    case 'AT': return s('<rect width="18" height="4" fill="#ED2939"/><rect y="4" width="18" height="4" fill="#FFFFFF"/><rect y="8" width="18" height="4" fill="#ED2939"/>');
    case 'IT': return s('<rect width="6" height="12" fill="#009246"/><rect x="6" width="6" height="12" fill="#FFFFFF"/><rect x="12" width="6" height="12" fill="#CE2B37"/>');
    case 'ES': return s('<rect width="18" height="3" fill="#AA151B"/><rect y="3" width="18" height="6" fill="#F1BF00"/><rect y="9" width="18" height="3" fill="#AA151B"/>');
    case 'CH': return s('<rect width="18" height="12" fill="#D52B1E"/><rect x="7.7" y="2.6" width="2.6" height="6.8" fill="#FFFFFF"/><rect x="5.6" y="4.7" width="6.8" height="2.6" fill="#FFFFFF"/>');
    case 'CA': return s('<rect width="4.5" height="12" fill="#FF0000"/><rect x="4.5" width="9" height="12" fill="#FFFFFF"/><rect x="13.5" width="4.5" height="12" fill="#FF0000"/><circle cx="9" cy="6" r="2" fill="#FF0000"/>');
    case 'SG': return s('<rect width="18" height="6" fill="#EF3340"/><rect y="6" width="18" height="6" fill="#FFFFFF"/><circle cx="4.5" cy="3" r="1.7" fill="#FFFFFF"/>');
    default: return '<svg class="az-flag" viewBox="0 0 18 12" aria-hidden="true"><rect width="18" height="12" fill="#18213F"/><circle cx="9" cy="6" r="4" fill="none" stroke="#3BB2FF" stroke-width="1.2"/><path d="M5 6h8M9 2a6 6 0 0 1 0 8M9 2a6 6 0 0 0 0 8" fill="none" stroke="#3BB2FF" stroke-width="0.9"/></svg>';
  }
}
function azExtractCountryCode(label, explicitCode) {
  const ec = String(explicitCode || '').trim().toUpperCase();
  if (/^[A-Z]{2}$/.test(ec)) return ec;
  const s = String(label || '');
  const m = s.match(/[\u{1F1E6}-\u{1F1FF}]{2}/u);
  if (m) {
    const pts = Array.from(m[0]).map((c) => c.codePointAt(0) - 0x1F1E6 + 65);
    if (pts.length === 2) return String.fromCharCode(pts[0], pts[1]);
  }
  const iso = s.match(/(?:^|[\s,(])([A-Z]{2})(?:$|[\s,)])/);
  return iso ? iso[1] : '';
}
function azLocationHtml(label, explicitCode) {
  const clean = azStripFlagEmoji(label) || 'سرور جهانی';
  const cc = azExtractCountryCode(label, explicitCode);
  return azFlagSvg(cc) + ' <bdi dir="auto">' + escapeHtml(clean) + '</bdi>';
}
function bkFmtUptime(sec) {
  sec = Math.max(0, Math.floor(Number(sec) || 0));
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (d > 0) return faNum(d) + ' روز' + (h ? ' و ' + faNum(h) + ' س' : '');
  if (h > 0) return faNum(h) + ' ساعت' + (m ? ' و ' + faNum(m) + ' د' : '');
  if (m > 0) return faNum(m) + ' دقیقه';
  return 'کمتر از ۱ دقیقه';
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
    '<span class="az-toast-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[kind] || ICONS.info) + '</svg></span>' +
    '<span class="az-toast-text">' + (title ? '<b>' + escapeHtml(title) + '</b>' : '') + '<small>' + escapeHtml(text == null ? '' : String(text)) + '</small></span>' +
    '<span class="az-toast-bar" style="animation-duration:' + ms + 'ms"></span>';
  host.insertBefore(el, host.firstChild);
  while (host.children.length > 4) host.removeChild(host.lastChild);
  let done = false;
  const dismiss = () => {
    if (done) return; done = true; clearTimeout(timer);
    el.classList.add('is-out');
    setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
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

// --- Clipboard Copy ---
function copyTextToClipboard(text, customMsg) {
  if (!text) return;
  const successMsg = customMsg || 'در کلیپ‌بورد کپی شد!';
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

// --- Offline Local QR Code Modal ---
function openQr(text, title) {
  if (!text) return;
  const modal = document.getElementById('qrModal');
  const wrapper = document.getElementById('qrcodeWrapper');
  const titleEl = document.getElementById('qrModalTitle');
  if (!modal || !wrapper) return;
  if (titleEl) titleEl.textContent = title || 'اسکن کد QR';
  const svg = (window.BkQr && typeof window.BkQr.toSvg === 'function')
    ? window.BkQr.toSvg(text, 240, '#0f172a', '#ffffff') : '';
  if (svg) {
    wrapper.innerHTML = svg;
  } else {
    wrapper.innerHTML = '<div style="padding:18px;font-size:.82rem;color:#ef4444;text-align:center">متن برای تولید کد QR بیش از حد طولانی است. از دکمه کپی استفاده کنید.</div>';
  }
  modal.classList.add('active');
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
  ndState.singbox = node.singboxJson || (node.custom ? '// کانفیگ دستی: خروجی JSON از طریق کلاینت خوانده می‌شود.' : '');
  ndState.clash = node.clash ? bkToYaml(node.clash, 0) : '// این کانفیگ خروجی Clash ندارد.';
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
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeQr(); closeNodeDetail(); closeRenameNode(); } });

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
    showToast(nameVal ? 'نام کانفیگ ذخیره و روی همه ساب‌ها اعمال شد' : 'نام کانفیگ به پیش‌فرض بازگشت', 'ok');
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

// --- Dark Theme Only ---
(function initTheme() {
  try {
    localStorage.removeItem('bk.panelTheme');
    localStorage.removeItem('bk-theme');
    localStorage.removeItem('bk_gate_theme');
    localStorage.removeItem('theme');
  } catch (_) {}
  document.documentElement.removeAttribute('data-theme');
  if (document.body) {
    document.body.removeAttribute('data-theme');
    document.body.classList.remove('theme-cozy');
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', '#0A0F1F');
})();
document.getElementById('homeNewUserBtn')?.addEventListener('click', () => {
  location.hash = '#/users';
  setTimeout(() => document.getElementById('azuNewBtn')?.click(), 90);
});

// Checkmark morph helper on Copy buttons
function bkFlashCopied(btn) {
  if (!btn || btn.dataset.copying) return;
  btn.dataset.copying = '1';
  btn.classList.add('is-copied');
  const sp = btn.querySelector('span');
  const orig = sp ? sp.textContent : btn.textContent;
  if (sp) sp.textContent = '✓ کپی شد'; else btn.textContent = '✓ کپی شد';
  setTimeout(() => {
    btn.classList.remove('is-copied');
    if (sp) sp.textContent = orig; else btn.textContent = orig;
    delete btn.dataset.copying;
  }, 1350);
}

// Floating Dirty Save Bar controller
window.__bkDirty = (function () {
  const state = { protocols: false, branding: false };
  const bar = document.getElementById('azDirtyBar');
  function activeScope() {
    if (document.getElementById('viewProtocols')?.classList.contains('active')) return 'protocols';
    if (document.getElementById('viewBranding')?.classList.contains('active')) return 'branding';
    return '';
  }
  function sync() {
    if (!bar) return;
    const sc = activeScope();
    bar.classList.toggle('open', !!(sc && state[sc]));
  }
  window.addEventListener('hashchange', sync);
  window.addEventListener('beforeunload', function (e) {
    var sc = activeScope();
    if (sc && state[sc]) { e.preventDefault(); e.returnValue = ''; }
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
    sync
  };
})();

// --- Dynamic Branding Applier ---
window.__bkBrandName = 'AZ';
window.__bkApplyBrand = function (b) {
  if (!b || typeof b !== 'object') return;
  const brand = b.brandName || 'AZ';
  window.__bkBrandName = brand;
  azSetText('azBrandName', brand);
  azSetText('homeBrandTitle', brand);
  azSetText('azFootBrand', brand + ' Panel');
  if (b.panelTagline !== undefined) {
    azSetText('azBrandTagline', b.panelTagline || 'پنل مدیریت');
    azSetText('homeBrandSub', b.panelTagline || 'مدیریت حرفه‌ای کانفیگ‌ها، پروتکل‌ها، ظاهر اشتراک، کاربران و مصرف.');
    azSetText('azFootTagline', b.panelTagline || 'بدون محدودیت');
  }
  if (b.panelTitle) document.title = b.panelTitle;
  const mark = document.getElementById('azBrandMark');
  if (mark) {
    if (b.logoUrl) {
      mark.innerHTML = '<img src="' + escapeHtml(b.logoUrl) + '" alt="' + escapeHtml(brand) + '">';
    } else if (b.logoText) {
      mark.innerHTML = '<span class="az-mark-txt">' + escapeHtml(b.logoText) + '</span>';
    } else {
      mark.innerHTML = '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3.2 5 7.2v6.4c0 4.2 2.9 7 7 7.2 4.1-.2 7-3 7-7.2V7.2z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9.3 12.1l1.9 1.9 3.6-3.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }
  }
  // Apply panel defaults only when user has no explicit local override
  try {
    if (b.panelDefaultAccent && !localStorage.getItem('bk.accent') && window.__bkUi) window.__bkUi.applyAccent(b.panelDefaultAccent);
    if (b.panelDefaultDensity && !localStorage.getItem('bk.density') && window.__bkUi) window.__bkUi.applyDensity(b.panelDefaultDensity);
    if (b.panelBgEffect !== undefined && localStorage.getItem('bk.glow') === null && window.__bkUi) window.__bkUi.applyGlow(!!b.panelBgEffect);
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
})();

// --- Global Copy / QR Delegation ---
document.addEventListener('click', (e) => {
  const btn = e.target.closest('button, a');
  if (!btn) return;
  const action = btn.getAttribute('data-action');
  if (!action) return;
  if (action === 'copy-input') {
    const inp = document.getElementById(btn.getAttribute('data-target'));
    if (inp) { copyTextToClipboard(inp.value); bkFlashCopied(btn); }
  } else if (action === 'qr-input') {
    const inp = document.getElementById(btn.getAttribute('data-target'));
    if (inp) openQr(inp.value, btn.getAttribute('data-title') || 'QR اشتراک');
  } else if (action === 'copy-text') {
    const raw = btn.getAttribute('data-text');
    if (raw) { copyTextToClipboard(decodeURIComponent(raw)); bkFlashCopied(btn); }
  } else if (action === 'qr-text') {
    const raw = btn.getAttribute('data-text');
    let title = btn.getAttribute('data-title') || 'اسکن کد QR';
    try { title = decodeURIComponent(title); } catch (_) {}
    if (raw) openQr(decodeURIComponent(raw), title);
  }
});

// --- SPA Hash Router ---
const BK_PAGES = {
  home:      { view: 'viewHome',      title: 'خانه',       crumb: 'نمای کلی امروز' },
  subs:      { view: 'viewSubs',      title: 'اتصال‌ها',   crumb: 'کانفیگ‌ها، پروتکل‌ها و لینک‌های اشتراک' },
  nodes:     { view: 'viewNodes',     title: 'اتصال‌ها',   crumb: 'کانفیگ‌ها، پروتکل‌ها و لینک‌های اشتراک' },
  usage:     { view: 'viewUsage',     title: 'ترافیک',     crumb: 'تاریخچه مصرف و پرمصرف‌ترین کاربران' },
  protocols: { view: 'viewProtocols', title: 'اتصال‌ها',   crumb: 'کانفیگ‌ها، پروتکل‌ها و لینک‌های اشتراک' },
  branding:  { view: 'viewBranding',  title: 'تنظیمات',    crumb: 'ظاهر، صفحه اشتراک، هسته‌ها و امنیت' },
  users:     { view: 'viewUsers',     title: 'کاربران',    crumb: 'مدیریت اشتراک، حجم و انقضای شمسی' },
  health:    { view: 'viewHealth',    title: 'سلامت',      crumb: 'تشخیص وضعیت، تست اتصال و لاگ‌ها' }
};
function bkResolvePage(page) {
  if (page === 'sub' || page === 'subs') return 'subs';
  if (page === 'node' || page === 'nodes' || page === 'connection' || page === 'connections') return 'nodes';
  if (page === 'traffic' || page === 'usage') return 'usage';
  if (page === 'protocol' || page === 'protocols' || page === 'config' || page === 'tuning') return 'protocols';
  if (page === 'brand' || page === 'branding' || page === 'theme' || page === 'appearance' || page === 'settings' || page === 'cores') return 'branding';
  if (page === 'user' || page === 'users') return 'users';
  if (page === 'health' || page === 'status' || page === 'quality' || page === 'test' || page === 'logs') return 'health';
  return 'home';
}
function handleRouting() {
  let hash = window.location.hash || '#/home';
  if (hash === '#' || hash === '') hash = '#/home';
  const page = hash.replace(/^#\/?/, '').split('?')[0].toLowerCase() || 'home';
  const validPage = bkResolvePage(page);
  const meta = BK_PAGES[validPage];
  const isConnGroup = (validPage === 'nodes' || validPage === 'protocols' || validPage === 'subs');
  document.querySelectorAll('.view-page').forEach((el) => el.classList.remove('active'));
  const targetView = document.getElementById(meta.view);
  if (targetView) {
    targetView.classList.add('active');
    if (!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      targetView.classList.remove('az-page-in');
      void targetView.offsetWidth;
      targetView.classList.add('az-page-in');
    }
  }
  document.querySelectorAll('[data-page]').forEach((el) => {
    const dp = el.getAttribute('data-page');
    const dg = el.getAttribute('data-group');
    el.classList.toggle('active', dp === validPage || (dg === 'connections' && isConnGroup));
  });
  if (page === 'cores') {
    setTimeout(() => document.querySelector('#azbTabs button[data-btab="cores"]')?.click(), 30);
  }
  azSetText('azPageTitle', meta.title);
  azSetText('azPageCrumb', meta.crumb);
  closeDrawer();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
window.addEventListener('hashchange', handleRouting);

let azScrollTick = false;
window.addEventListener('scroll', () => {
  if (azScrollTick) return; azScrollTick = true;
  requestAnimationFrame(() => { azScrollTick = false; document.body.classList.toggle('az-scrolled', window.scrollY > 6); });
}, { passive: true });

// --- Drawer & Rail Folding ---
const azBurgerBtn = document.getElementById('azBurgerBtn');
const azSideScrim = document.getElementById('azSideScrim');
const azFoldBtn = document.getElementById('azFoldBtn');
const azMobMoreBtn = document.getElementById('azMobMoreBtn');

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
azBurgerBtn?.addEventListener('click', (e) => { e.stopPropagation(); document.body.classList.contains('az-drawer-open') ? closeDrawer() : openDrawer(); });
azMobMoreBtn?.addEventListener('click', (e) => { e.stopPropagation(); openDrawer(); });
azSideScrim?.addEventListener('click', closeDrawer);
document.querySelectorAll('[data-page]').forEach((el) => el.addEventListener('click', closeDrawer));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); });

const BK_FOLD_KEY = 'bk.side.folded';
try { if (localStorage.getItem(BK_FOLD_KEY) === '1') document.body.classList.add('az-folded'); } catch (_) {}
azFoldBtn?.addEventListener('click', () => {
  const folded = document.body.classList.toggle('az-folded');
  azFoldBtn.setAttribute('title', folded ? 'باز کردن منو' : 'جمع کردن منو');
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
      pill.classList.toggle('is-idle', !on);
      const d = pill.querySelector('.az-dot');
      if (d) { d.classList.toggle('ok', on); d.classList.toggle('idle', !on); }
    }
    azSetText('azTopUp', azFmtRate(up));
    azSetText('azTopDown', azFmtRate(down));
  },
  setToday(bytes) {
    const v = bkFmtBytes(bytes);
    window.__bkHomeUsageTotals = Object.assign(window.__bkHomeUsageTotals || {}, { day: v, day24: v });
    if (typeof window.__bkSyncHomeChartTitle === 'function') window.__bkSyncHomeChartTitle(window.__bkHomeChartRange || '24h');
    else azSetText('homeUsedToday', v);
  },
  setMonth(bytes) {
    const v = bkFmtBytes(bytes);
    window.__bkHomeUsageTotals = Object.assign(window.__bkHomeUsageTotals || {}, { month: v });
    azSetText('homeMonthTotal', v);
    if (window.__bkHomeChartRange === 'month' && typeof window.__bkSyncHomeChartTitle === 'function') window.__bkSyncHomeChartTitle('month');
  },
  setAlerts(items) {
    const baseItems = Array.isArray(items) ? items.slice() : [];
    const coreItems = Array.isArray(window.__bkPendingCoreAlerts) ? window.__bkPendingCoreAlerts : [];
    const toneRank = { bad: 0, warn: 1, info: 2, idle: 3 };
    const merged = baseItems.concat(coreItems).sort((a, b) => {
      const ta = toneRank[a.tone || (a.act === 'disabled' ? 'idle' : (a.act === 'cores' || a.act === 'updates' ? 'info' : 'bad'))];
      const tb = toneRank[b.tone || (b.act === 'disabled' ? 'idle' : (b.act === 'cores' || b.act === 'updates' ? 'info' : 'bad'))];
      return (ta == null ? 9 : ta) - (tb == null ? 9 : tb);
    });
    window.__bkLastBaseAlerts = baseItems;
    const n = merged.length;
    azSetText('homeAlerts', faNum(n));
    azSetText('homeAttnCount', faNum(n));
    const card = document.getElementById('homeStats');
    if (card) card.classList.toggle('has-alert', n > 0);
    const greeting = document.getElementById('homeGreeting');
    const sub = document.getElementById('homeBrandSub');
    if (sub && window.__bkLastEnginesOnline !== undefined) {
      sub.dataset.lockedByAlerts = '1';
      if (!window.__bkLastEnginesOnline) {
        if (greeting) greeting.textContent = 'سرویس در حال راه‌اندازی است';
        sub.textContent = 'موتورها هنوز آماده نشده‌اند. چند لحظه صبر کنید.';
      } else if (n === 0) {
        if (greeting) greeting.textContent = 'سلام! همه‌چیز مرتب و آنلاین است';
        sub.textContent = 'هیچ موردی منتظر بررسی شما نیست.';
      } else {
        if (greeting) greeting.textContent = faNum(n) + ' مورد نیاز به توجه دارد';
        sub.textContent = 'سرویس آنلاین است، اما موارد زیر نیاز به بررسی دارند.';
      }
    }
    const body = document.getElementById('homeAttentionBody');
    if (!body) return;
    if (!n) {
      body.innerHTML =
        '<div class="az-allgood">' +
          '<svg class="illu" viewBox="0 0 96 72" fill="none" aria-hidden="true">' +
            '<circle cx="48" cy="36" r="28" fill="#34D399" fill-opacity=".18"/>' +
            '<circle cx="48" cy="36" r="19" fill="#34D399"/>' +
            '<path d="m39 36.5 6 6 12-13" stroke="#041620" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>' +
          '</svg>' +
          '<div><b>همه‌چیز عالی است!</b><small>هیچ مورد فوری در انتظار بررسی شما نیست.</small></div>' +
        '</div>';
      return;
    }
    body.innerHTML = '<div class="az-attn-list">' + merged.slice(0, 5).map((a) => {
      const actLabel = a.act === 'quota' ? 'افزودن حجم' : (a.act === 'days' ? 'تمدید' : ((a.act === 'cores' || a.act === 'updates') ? 'به‌روزرسانی' : 'بررسی'));
      const tone = a.tone || (a.act === 'disabled' ? 'idle' : ((a.act === 'cores' || a.act === 'updates') ? 'info' : 'bad'));
      const iconPath = tone === 'warn'
        ? '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
        : (tone === 'info' ? '<path d="M12 19V5M6 11l6-6 6 6"/>' : '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5h.01"/>');
      return '<div class="az-attn-row" data-tone="' + escapeHtml(tone) + '">' +
        '<span class="az-attn-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + iconPath + '</svg></span>' +
        '<div class="az-attn-copy"><b>' + escapeHtml(a.name) + '</b><small>' + escapeHtml(a.reason) + '</small></div>' +
        '<button type="button" class="az-btn az-btn--soft az-btn--sm" data-attn-id="' + escapeHtml(a.id || '') + '" data-attn-act="' + escapeHtml(a.act || 'view') + '">' + actLabel + '</button>' +
      '</div>';
    }).join('') + (n > 5 ? '<a href="#/users" data-page="users" class="az-attn-more">و ' + faNum(n - 5) + ' مورد دیگر ←</a>' : '') + '</div>';
  }
};

// --- Node List Renderer ---
window.__bkNodesRaw = [];
function renderNodes(nodes, locationStr, countryCode) {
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
    container.innerHTML = '<div class="no-nodes-msg"><p>کانفیگ فعالی پیدا نشد. وضعیت موتورها یا تب «پروتکل‌ها و قدرت» را بررسی کن.</p></div>';
    azSetText('nodesCount', '۰');
    return;
  }

  const groupMeta = [
    { key: 'REALITY', title: 'VLESS Reality', match: (n) => /reality/i.test(String(n.type || '')) },
    { key: 'XHTTP',   title: 'VLESS XHTTP',   match: (n) => /xhttp/i.test(String(n.type || '')) },
    { key: 'WS',      title: 'WebSocket (VLESS / VMess / Trojan)', match: (n) => /\bws\b|ws-/i.test(String(n.type || '')) },
    { key: 'GRPC',    title: 'gRPC',          match: (n) => /grpc/i.test(String(n.type || '')) },
    { key: 'CUSTOM',  title: 'کانفیگ‌های دستی', match: (n) => !!n.custom },
    { key: 'OTHER',   title: 'سایر پروتکل‌ها', match: () => true }
  ];
  const buckets = {};
  const cardByIdx = [];
  activeNodes.forEach((node, idx) => {
    const rawUri = node.uri;
    const name = decodeName(node.name) || (window.__bkBrandName + ' - کانفیگ ' + (idx + 1));
    const lt = String(node.type || '').toLowerCase();

    let protoLabel = 'VLESS', protoClass = 'badge-proto-vless';
    const tags = [];
    if (lt.includes('vmess')) { protoLabel = 'VMess'; protoClass = 'badge-proto-vmess'; tags.push('VMESS'); }
    else if (lt.includes('trojan')) { protoLabel = 'Trojan'; protoClass = 'badge-proto-trojan'; tags.push('TROJAN'); }
    else if (lt.includes('shadowsocks') || /^ss(-|$)/.test(lt)) { protoLabel = 'SS'; protoClass = 'badge-proto-ss'; tags.push('SS'); }
    else if (lt.includes('wireguard') || /^wg/.test(lt)) { protoLabel = 'WireGuard'; protoClass = 'badge-proto-wg'; tags.push('WG'); }
    else if (lt.includes('tuic')) { protoLabel = 'TUIC'; protoClass = 'badge-proto-tuic'; tags.push('TUIC'); }
    else if (lt.includes('hysteria') || lt.includes('hy2')) { protoLabel = 'HY2'; protoClass = 'badge-proto-tuic'; tags.push('HY2'); }
    else tags.push('VLESS');

    let transportBadge = '';
    if (lt.includes('ws')) { transportBadge = '<span class="node-badge-tag">WS</span>'; tags.push('WS'); }
    else if (lt.includes('grpc')) { transportBadge = '<span class="node-badge-tag">gRPC</span>'; tags.push('GRPC'); }
    else if (lt.includes('xhttp')) { transportBadge = '<span class="node-badge-tag">XHTTP</span>'; tags.push('XHTTP'); }

    let secBadge = '';
    if (lt.includes('reality')) { secBadge = '<span class="node-badge-tag badge-reality">Reality</span>'; tags.push('REALITY'); }
    else if (lt.includes('tls') || lt.includes('shadowtls')) { secBadge = '<span class="node-badge-tag badge-tls">TLS</span>'; tags.push('TLS'); }

    if (node.custom) { secBadge += '<span class="node-badge-tag badge-custom">دستی</span>'; tags.push('CUSTOM'); }
    if (node.cleanHost) secBadge += '<span class="node-badge-tag badge-cdn">CDN</span>';
    if (node.hasCustomName) secBadge += '<span class="node-badge-tag badge-renamed">نام سفارشی</span>';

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

    const card =
      '<div class="node-item-card" data-idx="' + idx + '" data-proto="' + tags.join(' ') + '">' +
        '<div class="node-card-header">' +
          '<div class="node-card-title-group">' +
            '<span class="proto-badge ' + (node.custom ? 'badge-proto-custom' : protoClass) + '">' + escapeHtml(protoLabel) + '</span>' +
            '<h4 class="node-remark-title" dir="auto" title="' + escapeHtml(name) + '">' + escapeHtml(name) + '</h4>' +
          '</div>' +
          '<div class="node-badges-group">' + latHtml + transportBadge + secBadge + '</div>' +
        '</div>' +
        '<div class="node-card-meta">' +
          '<div class="node-location-tag">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="loc-icon"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>' +
            '<span>' + azLocationHtml(locationStr, countryCode) + '</span>' +
          '</div>' +
          (node.note ? '<div class="node-location-tag" style="opacity:.82;font-size:.82rem">' + escapeHtml(node.note) + '</div>' : '') +
        '</div>' +
        '<div class="node-uri-box"><input type="text" class="node-uri-input" readonly dir="ltr" value="' + escapeHtml(rawUri) + '" onclick="this.select();"></div>' +
        '<div class="node-actions-row">' +
          '<button type="button" class="btn-node-copy" data-action="copy-text" data-text="' + encodedUri + '">' +
            '<svg class="btn-action-svg" viewBox="0 0 24 24" fill="currentColor"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>' +
            '<span>کپی</span>' +
          '</button>' +
          '<button type="button" class="btn-node-qr" data-action="qr-text" data-text="' + encodedUri + '" data-title="' + encodedTitle + '" title="QR آفلاین">' +
            '<svg class="btn-action-svg" viewBox="0 0 24 24" fill="currentColor"><path d="M3 3h8v8H3V3zm2 2v4h4V5H5zm8-2h8v8h-8V3zm2 2v4h4V5h-4zM3 13h8v8H3v-8zm2 2v4h4v-4H5zm13-2h3v2h-3v-2zm-5 0h3v2h-3v-2zm2 2h2v2h-2v-2zm-2 2h3v2h-3v-2zm5 0h2v4h-4v-2h2v-2zm-3 2h2v2h-2v-2z"/></svg>' +
            '<span>QR</span>' +
          '</button>' +
          '<button type="button" class="btn-node-qr" data-node-act="test" data-idx="' + idx + '" title="تست واقعی تأخیر"><span>تست</span></button>' +
          (node.custom ? '' : '<button type="button" class="btn-node-qr" data-node-act="rename" data-idx="' + idx + '" title="تغییر نام نمایشی"><span>نام</span></button>') +
          '<button type="button" class="btn-node-qr" data-node-act="detail" data-idx="' + idx + '" title="جزئیات JSON / Clash"><span>جزئیات</span></button>' +
          (node.wgConf ? '<a href="' + API_ROOT + '/wg.conf' + bkTok + '" download="wg0.conf" class="btn-node-dl" title="دانلود WireGuard"><span>.conf</span></a>' : '') +
        '</div>' +
      '</div>';
    cardByIdx.push(card);
    const gm = node.custom ? groupMeta[4] : (groupMeta.find((g) => g.key !== 'CUSTOM' && g.match(node)) || groupMeta[5]);
    (buckets[gm.key] = buckets[gm.key] || []).push(card);
  });

  let html = '';
  groupMeta.forEach((g) => {
    const arr = buckets[g.key];
    if (!arr || !arr.length) return;
    html += '<section class="node-group" data-group="' + g.key + '">' +
      '<div class="node-group-head"><h3>' + escapeHtml(g.title) + '</h3><span class="node-group-cnt">' + faNum(arr.length) + '</span></div>' +
      '<div class="node-group-grid">' + arr.join('') + '</div>' +
    '</section>';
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
            if (latEl) { latEl.textContent = 'رد شده'; latEl.className = 'az-node-lat skip'; latEl.title = r.error || ''; }
            showToast(r.error || 'این کانفیگ تست‌پذیر نیست', 'info');
          } else if (r && r.ok) {
            const tone = r.ms < 400 ? 'ok' : (r.ms < 900 ? 'warn' : 'bad');
            if (latEl) { latEl.textContent = faNum(r.ms) + ' ms'; latEl.className = 'az-node-lat ' + tone; }
            showToast('متصل شد (' + faNum(r.ms) + ' ms)', 'ok');
          } else {
            if (latEl) { latEl.textContent = 'خطا'; latEl.className = 'az-node-lat bad'; latEl.title = (r && r.error) || ''; }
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
    const countryCode = data.countryCode || '';
    const uptimeStr = bkFmtUptime(data.uptime);
    const locMarkup = azLocationHtml(locationStr, countryCode);

    ['homeLocation', 'statLocation', 'nodesLocation'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = locMarkup;
    });
    azSetText('homePort', faNum(pubPort));
    azSetText('homeUptime', uptimeStr);
    azSetText('statPort', faNum(pubPort));
    azSetText('statHost', serverHost);
    azSetText('statUptime', uptimeStr);

    if (data.system && data.system.mem) {
      const pct = Math.min(100, Math.max(0, Number(data.system.mem.pct) || 0));
      azSetText('homeRam', faNum(pct) + '٪');
      azSetText('azSideRamPct', faNum(pct) + '٪');
      const ramChip = document.getElementById('homeRam');
      if (ramChip) ramChip.title = bkFmtBytes(data.system.mem.used) + ' / ' + bkFmtBytes(data.system.mem.total);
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
    azSetText('homeStatusText', engines.length ? 'آنلاین' : 'در حال راه‌اندازی');
    const stPill = document.getElementById('homeStatePill');
    if (stPill) {
      const d = stPill.querySelector('.az-dot');
      if (d) { d.classList.toggle('ok', engines.length > 0); d.classList.toggle('warn', !engines.length); }
    }
    window.__bkLastEnginesOnline = engines.length > 0;
    const greeting = document.getElementById('homeGreeting');
    if (greeting) {
      greeting.textContent = engines.length
        ? 'سلام! همه‌چیز آرام و آماده است'
        : 'سلام! سرویس در حال راه‌اندازی است';
    }
    const subLine = document.getElementById('homeBrandSub');
    if (subLine && !subLine.dataset.lockedByAlerts) {
      subLine.textContent = engines.length
        ? 'سرویس آنلاین است و در حال بررسی وضعیت کاربران و هسته‌ها هستیم.'
        : 'هسته‌ها در حال راه‌اندازی هستند. چند لحظه صبر کنید.';
    }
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
      if (compatBadge) compatBadge.textContent = (proto === 'https:') ? 'اشتراک HTTPS' : 'مناسب ویندوز / v2rayN';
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

    renderNodes(data.nodes, locationStr, countryCode);
    if (window.__bkShell) window.__bkShell.setNodes((data.nodes || []).filter((n) => n && n.uri).length);
  } catch (err) {
    console.error('Failed to load gate status:', err);
    if (window.__bkShell) window.__bkShell.setHealth(false, 'اتصال قطع');
    const c = document.getElementById('nodesContainer');
    if (c && !c.querySelector('.node-item-card')) {
      c.innerHTML = '<div class="no-nodes-msg"><p>اتصال به سرور برقرار نشد. صفحه را رفرش کن یا اتصال را بررسی کن.</p></div>';
    }
  }
}
window.__bkReloadGate = loadGateData;

document.addEventListener('DOMContentLoaded', () => {
  handleRouting();
  loadGateData();
  setInterval(() => { if (document.visibilityState === 'visible') loadGateData(); }, 30000);
});

// --- Traffic Usage View ---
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
  const COLORS = {
    'REALITY': '#38bdf8', 'ShadowTLS-VLESS': '#c084fc',
    'VLESS-WS': '#60a5fa', 'VMess-WS': '#a78bfa', 'Trojan-WS': '#f9a8d4',
    'VLESS-XHTTP': '#2dd4bf', 'VLESS-gRPC': '#86efac', 'Shadowsocks-WS': '#fdba74', 'Other': '#94a3b8'
  };
  const fmt = (b) => bkFmtBytes(b);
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
    set('bkuLiveUp', fmt(d.live.upBps) + '/s'); set('bkuLiveDown', fmt(d.live.downBps) + '/s');
    if (window.__bkShell) {
      window.__bkShell.setLive(d.live.upBps, d.live.downBps);
      window.__bkShell.setToday(d.day.total);
      if (typeof window.__bkShell.setMonth === 'function') window.__bkShell.setMonth(d.month.used || d.month.total);
    }
    set('bkuDayTotal', fmt(d.day.total)); set('bkuDayUp', fmt(d.day.up)); set('bkuDayDown', fmt(d.day.down));
    set('bkuMonthTotal', fmt(d.month.used)); set('bkuMonthUp', fmt(d.month.up)); set('bkuMonthDown', fmt(d.month.down));
    set('bkuMonthKey', '(' + faNum(d.month.key) + ')');
    set('bkuAllTotal', fmt(d.allTime.total)); set('bkuAllUp', fmt(d.allTime.up)); set('bkuAllDown', fmt(d.allTime.down));
    const coreKeys = ['REALITY', 'VLESS-WS', 'VMess-WS', 'Trojan-WS', 'VLESS-XHTTP'];
    const rows = (d.keys || []).filter((k) => coreKeys.indexOf(k) >= 0 || tot(d.allTime.per[k]) > 0 || (d.active[k] || 0) > 0);
    let html = '';
    const monthSum = Math.max(1, Number(d.month.total) || 1);
    rows.forEach((k) => {
      const m = d.month.per[k] || {}; const a = d.active[k] || 0;
      const col = COLORS[k] || '#94a3b8';
      const pct = Math.min(100, Math.round((tot(m) / monthSum) * 100));
      html += '<tr><td><span class="bku-dot" style="background:' + col + ';box-shadow:0 0 8px ' + col + '"></span>' + escapeHtml(NAMES[k] || k) + '<span class="bku-share"><i style="width:' + pct + '%;background:' + col + '"></i></span></td>' +
        '<td><span class="bku-pill' + (a ? ' on' : '') + '">' + faNum(a) + '</span></td>' +
        '<td dir="ltr">' + fmt(tot(d.day.per[k])) + '</td><td dir="ltr">' + fmt(m.up) + '</td><td dir="ltr">' + fmt(m.down) + '</td><td dir="ltr">' + fmt(tot(m)) + '</td><td dir="ltr">' + fmt(tot(d.allTime.per[k])) + '</td></tr>';
    });
    const rb = $('bkuRows'); if (rb && rb.innerHTML !== html) rb.innerHTML = html;
    let foot = '<tr><td>جمع</td><td></td><td dir="ltr">' + fmt(d.day.total) + '</td><td dir="ltr">' + fmt(d.month.up) + '</td><td dir="ltr">' + fmt(d.month.down) + '</td><td dir="ltr">' + fmt(d.month.total) + '</td><td dir="ltr">' + fmt(d.allTime.total) + '</td></tr>';
    if (d.month.baseBytes) foot += '<tr><td colspan="5">همگام‌سازی‌شده با میزبان (اصلاح)</td><td dir="ltr">' + fmt(d.month.baseBytes) + '</td><td></td></tr>';
    const fb = $('bkuFoot'); if (fb && fb.innerHTML !== foot) fb.innerHTML = foot;

    const box = $('bkuLimit');
    if (d.limit) {
      box.hidden = false;
      const pct = Math.max(0, d.limit.pct);
      box.classList.toggle('is-warn', d.limit.level === 'warn');
      box.classList.toggle('is-over', d.limit.level === 'over');
      const lt = $('bkuLimitText');
      if (lt) lt.innerHTML = '<bdi dir="ltr">' + fmt(d.limit.used) + '</bdi> از <bdi dir="ltr">' + fmt(d.limit.bytes) + '</bdi> این ماه';
      set('bkuLimitPct', faNum(pct.toFixed(1)) + '٪');
      $('bkuBar').style.width = Math.min(100, pct).toFixed(2) + '%';
      const lm = $('bkuLimitMsg');
      if (lm) lm.innerHTML = d.limit.level === 'over' ? 'به سقف تخمینی رسیده‌اید.' : d.limit.level === 'warn' ? 'بیش از ۸۰٪ مصرف شده — <bdi dir="ltr">' + fmt(d.limit.remaining) + '</bdi> مانده.' : '<bdi dir="ltr">' + fmt(d.limit.remaining) + '</bdi> تا پایان ماه مانده.';
      navDots(d.limit.level);
    } else { box.hidden = true; navDots('ok'); }
    const resets = new Date(d.month.resetsAt);
    set('bkuMeta', 'شمارش از ' + new Date(d.since).toLocaleString('fa-IR') + ' · ریست ماه: ' + resets.toUTCString().replace(' GMT', ' UTC') + (d.persisted ? ' · ذخیره در ' + d.file : ' · فقط حافظه'));
  }
  async function load() {
    try { render(await bkFetchJson(API)); } catch (_) {}
  }
  async function post(path, body) {
    render(await bkFetchJson(API + path, { method: 'POST', body: body || {} }));
  }
  const isActive = () => $('viewUsage').classList.contains('active') && document.visibilityState === 'visible';
  function schedule() { clearTimeout(timer); timer = setTimeout(async () => { await load(); schedule(); }, isActive() ? 2000 : 30000); }
  window.addEventListener('hashchange', () => { if (/usage|traffic/.test(window.location.hash)) load(); schedule(); });
  document.addEventListener('visibilitychange', () => { if (isActive()) load(); schedule(); });

  $('bkuResetBtn')?.addEventListener('click', async () => {
    if (!window.confirm('همه‌ی شمارنده‌های ترافیک (امروز، ماه و کل) ریست شوند؟')) return;
    $('bkuResetBtn').disabled = true;
    try { await post('/reset'); showToast('شمارنده‌ی ترافیک ریست شد', 'ok'); } catch (_) { showToast('ریست نشد', 'bad'); }
    $('bkuResetBtn').disabled = false;
  });
  $('bkuSyncBtn')?.addEventListener('click', async () => {
    const v = parseFloat($('bkuSyncGb').value);
    if (!isFinite(v) || v < 0) { showToast('عدد معتبر وارد کن', 'warn'); return; }
    try { await post('/baseline', { gb: v }); $('bkuSyncGb').value = ''; showToast('ماه همگام‌سازی شد', 'ok'); } catch (_) { showToast('همگام‌سازی نشد', 'bad'); }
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
  function normalizeDigits(s) {
    return String(s == null ? '' : s)
      .replace(/[۰-۹]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); })
      .replace(/[٠-٩]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); });
  }
  function parseIso(s) {
    if (!s) return null;
    s = normalizeDigits(s).trim();
    var m = /^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})$/.exec(s);
    if (!m) return null;
    var jy = +m[1], jm = +m[2], jd = +m[3];
    if (jm < 1 || jm > 12 || jd < 1 || jd > monthLength(jy, jm)) return null;
    return toGregorian(jy, jm, jd);
  }
  function dateTimeFa(v) {
    var d = (v instanceof Date) ? v : new Date(Number(v));
    if (isNaN(d.getTime())) return '';
    try { return longFa(d) + ' · ' + faNum(p2(d.getHours()) + ':' + p2(d.getMinutes())); }
    catch (_) { return longFa(d); }
  }
  return { MONTHS: MONTHS, toJalali: toJalali, toGregorian: toGregorian, monthLength: monthLength, iso: iso, longFa: longFa, dateTimeFa: dateTimeFa, parseIso: parseIso, normalizeDigits: normalizeDigits, faNum: faNum, now: function () { return toJalali(new Date()); } };
})();

window.BkJalaliPicker = function (opts) {
  var yearEl = document.getElementById(opts.year), monthEl = document.getElementById(opts.month), dayEl = document.getElementById(opts.day);
  var clearEl = opts.clear ? document.getElementById(opts.clear) : null;
  var previewEl = opts.preview ? document.getElementById(opts.preview) : null;
  if (!yearEl || !monthEl || !dayEl) return null;
  var value = '';
  var dirty = false;
  function ensureYear(jy) {
    if (yearEl.querySelector('option[value="' + jy + '"]')) return;
    var optsList = Array.from(yearEl.options).map(function (x) { return +x.value; });
    optsList.push(jy);
    optsList.sort(function (a, b) { return a - b; });
    yearEl.innerHTML = '';
    optsList.forEach(function (y) {
      var o = document.createElement('option'); o.value = y; o.textContent = faNum(y); yearEl.appendChild(o);
    });
  }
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
  function sync() {
    var y = +yearEl.value, m = +monthEl.value, d = +dayEl.value;
    value = y + '/' + (m < 10 ? '0' : '') + m + '/' + (d < 10 ? '0' : '') + d;
    if (previewEl) {
      var dt = BkCal.parseIso(value);
      if (!dt) { previewEl.textContent = ''; previewEl.className = 'azj-preview'; return; }
      // Match backend bkParseExpiry: selected calendar day stays valid until end-of-day UTC.
      var endMs = dt.getTime() + 86400000 - 1;
      var diffMs = endMs - Date.now();
      if (diffMs <= 0) {
        previewEl.textContent = 'انقضا: ' + BkCal.longFa(dt) + ' — تاریخ گذشته است (فوراً منقضی می‌شود)';
        previewEl.className = 'azj-preview is-warn';
      } else if (diffMs < 86400000) {
        var hrs = Math.max(1, Math.ceil(diffMs / 3600000));
        previewEl.textContent = 'انقضا: ' + BkCal.longFa(dt) + ' — حدود ' + faNum(hrs) + ' ساعت مانده';
        previewEl.className = 'azj-preview';
      } else {
        previewEl.textContent = 'انقضا: ' + BkCal.longFa(dt) + ' — ' + faNum(Math.ceil(diffMs / 86400000)) + ' روز مانده';
        previewEl.className = 'azj-preview';
      }
    }
  }
  fillYears(); fillMonths(); fillDays();
  function resetSelectorsToToday() {
    var j = BkCal.now(); if (!j) return;
    ensureYear(j.jy);
    yearEl.value = j.jy; monthEl.value = j.jm; fillDays(); dayEl.value = j.jd;
  }
  function setValue(v, markDirty) {
    dirty = !!markDirty;
    if (!v) {
      value = '';
      resetSelectorsToToday();
      if (previewEl) { previewEl.textContent = 'بدون تاریخ انقضا'; previewEl.className = 'azj-preview'; }
      return;
    }
    var j = BkCal.toJalali(BkCal.parseIso(v) || new Date()); if (!j) return;
    ensureYear(j.jy);
    yearEl.value = j.jy; monthEl.value = j.jm; fillDays(); dayEl.value = j.jd; sync();
  }
  function setFromDays(n) {
    var j = BkCal.toJalali(new Date(Date.now() + n * 86400000)); if (!j) return;
    ensureYear(j.jy);
    yearEl.value = j.jy; monthEl.value = j.jm; fillDays(); dayEl.value = j.jd;
    dirty = true;
    sync();
  }
  [yearEl, monthEl].forEach(function (el) { el.addEventListener('change', function () { dirty = true; fillDays(); sync(); }); });
  dayEl.addEventListener('change', function () { dirty = true; sync(); });
  if (clearEl) clearEl.addEventListener('click', function () { setValue('', true); });
  document.querySelectorAll('.azj-quick button[data-addays]').forEach(function (b) {
    b.addEventListener('click', function () { setFromDays(+b.getAttribute('data-addays')); });
  });
  resetSelectorsToToday();
  if (previewEl) previewEl.textContent = 'بدون تاریخ انقضا';
  return {
    get: function () { return value; },
    set: function (v) { setValue(v, false); },
    setFromDays: setFromDays,
    isDirty: function () { return dirty; },
    clear: function () { setValue('', false); }
  };
};

// --- Users Manager View ---
(function () {
  var $ = function (id) { return document.getElementById(id); };
  if (!$('viewUsers')) return;
  var API = API_ROOT + '/api/users';
  var users = [], lastTotals = null, lastMetering = null, editingId = '', picker = null, selected = new Set();
  var reqSeq = 0, busyIds = new Set();
  var fmt = function (b) { return bkFmtBytes(b); };
  var esc = escapeHtml;

  async function api(path, body) {
    return bkFetchJson(API + path, body ? { method: 'POST', body: body } : undefined);
  }
  function fmtRelative(ms) {
    var t = Number(ms) || 0;
    if (!t) return '—';
    var diff = Math.max(0, Date.now() - t);
    if (diff < 60000) return 'همین الان';
    if (diff < 3600000) return faNum(Math.floor(diff / 60000)) + ' دقیقه پیش';
    if (diff < 86400000) return faNum(Math.floor(diff / 3600000)) + ' ساعت پیش';
    if (diff < 7 * 86400000) return faNum(Math.floor(diff / 86400000)) + ' روز پیش';
    return BkCal.longFa(t);
  }
  function fmtExpiryLeft(u) {
    if (!u.expiresAt) return 'بدون انقضا';
    if (u.expired) return u.expiresAtJalaliLong + ' (منقضی)';
    if (typeof u.hoursLeft === 'number' && u.hoursLeft > 0 && u.hoursLeft < 24) {
      return u.expiresAtJalaliLong + ' (' + faNum(u.hoursLeft) + ' ساعت)';
    }
    return u.expiresAtJalaliLong + ' (' + faNum(u.daysLeft) + ' روز)';
  }
  function tagOf(u) {
    if (!u.enabled) return '<span class="azu-tag off">غیرفعال</span>';
    if (u.expired) return '<span class="azu-tag bad">منقضی</span>';
    if (u.overQuota) return '<span class="azu-tag bad">اتمام حجم</span>';
    if (typeof u.daysLeft === 'number' && u.daysLeft <= 7) return '<span class="azu-tag warn">نزدیک انقضا</span>';
    if (u.quotaBytes > 0 && u.percent >= 80) return '<span class="azu-tag warn">نزدیک سقف</span>';
    return '<span class="azu-tag ok">فعال</span>';
  }
  var NEEDS_ATTENTION = { expired: 'اشتراک منقضی شده است', overQuota: 'حجم اشتراک تمام شده است', disabled: 'دسترسی غیرفعال است', soon: 'زمان اشتراک رو به پایان است', lowQuota: 'بیش از ۸۰٪ حجم مصرف شده است' };
  function alertList() {
    return users.filter(function (u) { return !!NEEDS_ATTENTION[u.status]; }).map(function (u) {
      var act = (u.status === 'expired' || u.status === 'soon') ? 'days' : ((u.status === 'overQuota' || u.status === 'lowQuota') ? 'quota' : 'disabled');
      var tone = (u.status === 'soon' || u.status === 'lowQuota') ? 'warn' : (u.status === 'disabled' ? 'idle' : 'bad');
      var reason = u.status === 'soon'
        ? ((u.hoursLeft > 0 && u.hoursLeft < 24) ? ('تنها ' + faNum(u.hoursLeft) + ' ساعت باقی مانده است') : (faNum(u.daysLeft) + ' روز تا انقضا باقی مانده است'))
        : (u.status === 'lowQuota' ? (faNum(Math.round(u.percent || 0)) + '٪ از حجم مصرف شده است') : NEEDS_ATTENTION[u.status]);
      return { id: u.id, name: u.name || u.id, reason: reason, act: act, tone: tone };
    });
  }
  function isSoon(u) { return u.enabled && !u.expired && !u.overQuota && typeof u.daysLeft === 'number' && u.daysLeft <= 7; }
  function isLow(u) { return u.enabled && !u.expired && !u.overQuota && u.quotaBytes > 0 && u.percent >= 80; }
  function renderMeterPill(m) {
    var pill = $('azuMeterPill'); if (!pill) return;
    if (!m) { pill.hidden = true; return; }
    var active = [];
    if (m.singboxClash) active.push('sing-box');
    if (m.xrayStats) active.push('Xray');
    pill.hidden = false;
    if (active.length) {
      pill.className = 'azu-meter-pill is-ok';
      pill.textContent = 'شمارش دقیق: ' + active.join(' + ');
      pill.title = 'حجم مصرفی مستقیماً از موتورهای فعال (شامل Reality، gRPC، WS و XHTTP) خوانده می‌شود';
    } else {
      pill.className = 'azu-meter-pill is-warn';
      pill.textContent = 'شمارش لایه سوکت';
      pill.title = 'API شمارش موتور در دسترس نیست؛ شمارش در لایه پروکسی انجام می‌شود';
    }
  }
  function renderStats(t) {
    var el = $('azuStats'); if (!el || !t) return;
    var pctAll = t.quota > 0 ? Math.min(100, (t.used / t.quota) * 100) : 0;
    var blocked = (t.expired || 0) + (t.overQuota || 0) + (t.disabled || 0);
    el.innerHTML =
      '<div class="azu-stat"><div class="k">کل کاربران</div><div class="v">' + faNum(t.users || 0) + '</div><div class="s">' + (blocked ? faNum(blocked) + ' قطع‌شده' : 'همه در دسترس') + '</div></div>' +
      '<div class="azu-stat"><div class="k">فعال / آنلاین</div><div class="v">' + faNum(t.active || 0) + '<small> / ' + faNum(t.online || 0) + '</small></div><div class="s">' + (t.liveConns > 0 ? faNum(t.liveConns) + ' اتصال زنده' : 'بدون اتصال فعال') + '</div></div>' +
      '<div class="azu-stat"><div class="k">مصرف کل</div><div class="v"><bdi dir="ltr">' + fmt(t.used || 0) + '</bdi></div><div class="s"><bdi dir="ltr">↑ ' + fmt(t.up || 0) + '</bdi> · <bdi dir="ltr">↓ ' + fmt(t.down || 0) + '</bdi></div></div>' +
      '<div class="azu-stat"><div class="k">مجموع سهمیه</div><div class="v">' + (t.quota > 0 ? '<bdi dir="ltr">' + fmt(t.quota) + '</bdi>' : 'نامحدود') + '</div>' + (t.quota > 0 ? '<div class="azu-stat-bar"><i style="width:' + pctAll.toFixed(1) + '%"></i></div>' : '<div class="s">بدون سقف کلی</div>') + '</div>';
    azSetText('azuCount', faNum(t.users || 0) + ' کاربر · ' + faNum(t.online || 0) + ' آنلاین');
    if (window.__bkShell) window.__bkShell.setUsers({ total: t.users || 0, active: t.active || 0 });
  }
  function renderInsight(t) {
    var box = $('azUserInsight'); if (!box || !t) return;
    var curF = $('azuFilter') ? $('azuFilter').value : 'all';
    var blocked = (t.expired || 0) + (t.overQuota || 0) + (t.disabled || 0);
    var pills = [
      { k: 'all', l: 'همه', n: t.users || 0 },
      { k: 'active', l: 'فعال', n: t.active || 0 },
      { k: 'online', l: 'آنلاین', n: t.online || 0 },
      { k: 'soon', l: 'نزدیک انقضا', n: t.soon || 0 },
      { k: 'low', l: 'بالای ۸۰٪', n: t.lowQuota || 0 },
      { k: 'over', l: 'اتمام حجم', n: t.overQuota || 0 },
      { k: 'expired', l: 'منقضی', n: t.expired || 0 },
      { k: 'inactive', l: 'قطع‌شده', n: blocked }
    ];
    box.innerHTML =
      '<div class="az-user-insight__actions">' +
        pills.map(function (p) {
          return '<button type="button" data-user-filter="' + p.k + '"' + (curF === p.k ? ' class="is-on"' : '') + '>' + p.l + (p.n > 0 ? ' <em>' + faNum(p.n) + '</em>' : '') + '</button>';
        }).join('') +
      '</div>';
    var sel = $('azuFilter');
    if (sel) {
      var optMap = { all: 'همه', active: 'فعال', online: 'آنلاین', soon: 'نزدیک انقضا', low: 'مصرف بالای ۸۰٪', over: 'اتمام حجم', expired: 'منقضی', inactive: 'قطع‌شده / غیرفعال' };
      pills.forEach(function (p) {
        var o = sel.querySelector('option[value="' + p.k + '"]');
        if (o) o.textContent = optMap[p.k] + (p.n > 0 ? ' (' + faNum(p.n) + ')' : '');
      });
    }
  }
  function visible() {
    var q = BkCal.normalizeDigits(($('azuSearch') ? $('azuSearch').value : '').trim().toLowerCase());
    var f = $('azuFilter') ? $('azuFilter').value : 'all';
    var s = $('azuSort') ? $('azuSort').value : 'created';
    var list = users.filter(function (u) {
      if (q) {
        var hay = (String(u.name || '') + ' ' + String(u.note || '') + ' ' + String(u.subName || '') + ' ' + String(u.nodePrefix || '') + ' ' + String(u.uuid || '') + ' ' + String(u.uid || '') + ' ' + String(u.token || '') + ' ' + String(u.id || '')).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      if (f === 'active' && !u.active) return false;
      if (f === 'online' && !u.online) return false;
      if (f === 'inactive' && u.active) return false;
      if (f === 'expired' && !u.expired) return false;
      if (f === 'over' && !u.overQuota) return false;
      if (f === 'soon' && !isSoon(u)) return false;
      if (f === 'low' && !isLow(u)) return false;
      return true;
    });
    list.sort(function (a, b) {
      if (s === 'name') return String(a.name).localeCompare(String(b.name), 'fa');
      if (s === 'usage') return (b.usedBytes || 0) - (a.usedBytes || 0);
      if (s === 'percent') return (b.percent || 0) - (a.percent || 0);
      if (s === 'expiry') return (a.expiresAt || 9e15) - (b.expiresAt || 9e15);
      if (s === 'online') return (b.lastOnline || 0) - (a.lastOnline || 0);
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
    return list;
  }
  function syncBulkBar(visList) {
    var bar = $('azuBulk'), count = $('azuSelectedCount'), allCb = $('azuSelectAll');
    selected.forEach(function (id) { if (!users.some(function (u) { return u.id === id && !u.isOwner; })) selected.delete(id); });
    if (count) count.textContent = faNum(selected.size);
    if (bar) bar.hidden = selected.size === 0;
    if (allCb) {
      var selectable = (visList || visible()).filter(function (u) { return !u.isOwner; });
      allCb.disabled = !selectable.length;
      allCb.checked = selectable.length > 0 && selectable.every(function (u) { return selected.has(u.id); });
      allCb.indeterminate = !allCb.checked && selectable.some(function (u) { return selected.has(u.id); });
    }
  }
  function render() {
    var listEl = $('azuList'), empty = $('azuEmpty'); if (!listEl) return;
    if (lastTotals) renderInsight(lastTotals);
    var list = visible();
    if (!list.length) {
      listEl.innerHTML = '';
      if (empty) { empty.hidden = false; empty.textContent = users.length ? 'کاربری با این فیلتر پیدا نشد.' : 'هنوز کاربری ساخته نشده — با دکمه‌ی «کاربر جدید» شروع کن.'; }
      syncBulkBar(list);
      return;
    }
    if (empty) empty.hidden = true;
    listEl.innerHTML = list.map(function (u) {
      var uidAttr = esc(u.id);
      var barClass = u.percent >= 100 ? 'over' : (u.percent >= 80 ? 'warn' : '');
      var quotaText = u.quotaBytes > 0 ? ('<bdi dir="ltr">' + fmt(u.usedBytes) + ' / ' + fmt(u.quotaBytes) + '</bdi>') : ('<bdi dir="ltr">' + fmt(u.usedBytes) + '</bdi> / نامحدود');
      var remText = u.quotaBytes > 0 ? ('<bdi dir="ltr">' + fmt(u.remainingBytes) + '</bdi>') : 'نامحدود';
      var expiry = fmtExpiryLeft(u);
      var last = fmtRelative(u.lastOnline);
      var lastTip = u.lastOnline ? BkCal.dateTimeFa(u.lastOnline) : 'هنوز متصل نشده';
      var health = u.active
        ? (u.quotaBytes > 0 ? 'باقی‌مانده: ' + fmt(u.remainingBytes) + ' (' + faNum(Math.round(u.percent || 0)) + '٪ مصرف)' : 'حجم نامحدود')
        : (u.status === 'expired' ? 'قطع خودکار: زمان اشتراک تمام شده' : (u.status === 'overQuota' ? 'قطع خودکار: سقف ترافیک تمام شده' : 'دسترسی غیرفعال است'));
      var healthClass = u.active ? (((u.quotaBytes > 0 && u.percent >= 80) || (typeof u.daysLeft === 'number' && u.daysLeft <= 7)) ? ' warn' : '') : ' bad';
      var busyDis = busyIds.has(u.id) ? ' disabled' : '';
      return '<div class="azu-card' + (u.enabled ? '' : ' is-off') + (u.active ? '' : ' is-blocked') + (selected.has(u.id) ? ' is-selected' : '') + '" data-state="' + esc(u.status || '') + '">' +
        '<div class="azu-head">' +
          '<div class="azu-name">' +
            '<label class="azu-select" title="' + (u.isOwner ? 'مالک اصلی قابل انتخاب گروهی نیست' : 'انتخاب کاربر') + '"><input type="checkbox" data-user-select data-id="' + uidAttr + '"' + (u.isOwner ? ' disabled' : '') + (selected.has(u.id) ? ' checked' : '') + '><span></span></label>' +
            '<span class="azu-avatar' + (u.online ? ' is-online' : '') + '">' + esc((u.name || 'ک').trim().charAt(0)) + '</span>' +
            '<div class="azu-identity">' +
              '<span class="nm">' + esc(u.name) + (u.isOwner ? ' <em>(مالک)</em>' : '') + '</span>' +
              '<div class="azu-badges">' + tagOf(u) + (u.live > 0 ? '<span class="azu-live">' + faNum(u.live) + ' زنده</span>' : (u.online ? '<span class="azu-live is-recent">آنلاین</span>' : '')) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="azu-head-actions">' +
            '<button type="button" class="azu-quick-copy" data-act="copy" data-v="' + esc(u.subUrl) + '" title="کپی لینک اشتراک">کپی لینک</button>' +
            '<div class="azu-menu-wrap">' +
              '<button type="button" class="azu-menu-btn" data-menu-toggle aria-label="عملیات کاربر" aria-expanded="false">⋯</button>' +
              '<div class="azu-menu" role="menu" hidden>' +
                '<button type="button" role="menuitem" data-act="copypage" data-v="' + esc(u.pageUrl) + '">کپی لینک صفحه</button>' +
                '<button type="button" role="menuitem" data-act="copyuuid" data-v="' + esc(u.uuid) + '">کپی UUID</button>' +
                '<button type="button" role="menuitem" data-act="qr" data-v="' + esc(u.subUrl) + '" data-t="' + esc(u.name) + '">نمایش کد QR</button>' +
                '<a role="menuitem" href="' + esc(u.pageUrl) + '" target="_blank" rel="noopener">باز کردن صفحه اشتراک</a>' +
                '<hr class="azu-menu-sep">' +
                '<button type="button" role="menuitem" data-act="edit" data-id="' + uidAttr + '"' + busyDis + '>ویرایش اطلاعات</button>' +
                '<button type="button" role="menuitem" data-act="addq" data-id="' + uidAttr + '" data-gb="10"' + busyDis + '>افزودن ۱۰ گیگابایت</button>' +
                '<button type="button" role="menuitem" data-act="addq" data-id="' + uidAttr + '" data-gb="50"' + busyDis + '>افزودن ۵۰ گیگابایت</button>' +
                '<button type="button" role="menuitem" data-act="addd" data-id="' + uidAttr + '" data-days="30"' + busyDis + '>تمدید ۳۰ روز</button>' +
                '<hr class="azu-menu-sep">' +
                '<button type="button" role="menuitem" data-act="toggle" data-id="' + uidAttr + '" data-on="' + (u.enabled ? '1' : '0') + '"' + ((u.isOwner || busyIds.has(u.id)) ? ' disabled' : '') + '>' + (u.enabled ? 'غیرفعال کردن' : 'فعال کردن') + '</button>' +
                '<button type="button" role="menuitem" data-act="kick" data-id="' + uidAttr + '"' + busyDis + '>قطع اتصال‌های زنده</button>' +
                '<button type="button" role="menuitem" data-act="reset" data-id="' + uidAttr + '"' + busyDis + '>ریست مصرف</button>' +
                (u.isOwner ? '' : '<button type="button" role="menuitem" data-act="rotate" data-id="' + uidAttr + '"' + busyDis + '>چرخاندن رمز و لینک</button>') +
                (u.isOwner ? '' : '<button type="button" role="menuitem" data-act="del" data-id="' + uidAttr + '" data-nm="' + esc(u.name) + '" class="danger"' + busyDis + '>حذف کاربر</button>') +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="azu-bar-row"><div class="azu-bar ' + barClass + '"><i style="width:' + (u.quotaBytes > 0 ? Math.min(100, u.percent || 0).toFixed(2) : (u.usedBytes > 0 ? 100 : 0)) + '%"></i></div><span class="azu-pct">' + (u.quotaBytes > 0 ? faNum(Math.round(u.percent || 0)) + '٪' : '∞') + '</span></div>' +
        '<div class="azu-meta azu-meta-4">' +
          '<div><div class="k">مصرف</div><div class="v" title="آپلود: ' + esc(fmt(u.usedUp)) + ' · دانلود: ' + esc(fmt(u.usedDown)) + '">' + quotaText + '</div><div class="sub"><bdi dir="ltr">↑ ' + fmt(u.usedUp || 0) + '</bdi> · <bdi dir="ltr">↓ ' + fmt(u.usedDown || 0) + '</bdi></div></div>' +
          '<div><div class="k">باقی‌مانده</div><div class="v">' + remText + '</div></div>' +
          '<div><div class="k">انقضا</div><div class="v" title="' + esc(u.expiresAtJalaliLong || 'بدون انقضا') + '">' + esc(expiry) + '</div></div>' +
          '<div><div class="k">آخرین اتصال</div><div class="v" title="' + esc(lastTip) + '">' + esc(last) + '</div></div>' +
        '</div>' +
        (u.note ? '<div class="azu-note">' + esc(u.note) + '</div>' : '') +
        (u.subName ? '<div class="azu-subname-badge">نام ساب: <b>' + esc(u.subName) + '</b></div>' : '') +
      '</div>';
    }).join('');
    syncBulkBar(list);
  }
  async function load() {
    var seq = ++reqSeq;
    try {
      var d = await api('');
      if (seq !== reqSeq) return;
      if (d && d.ok) {
        users = d.users || [];
        lastTotals = d.totals || null;
        lastMetering = d.metering || null;
        selected.forEach(function (id) {
          var found = users.find(function (u) { return u.id === id; });
          if (!found || found.isOwner) selected.delete(id);
        });
        renderMeterPill(lastMetering);
        renderStats(lastTotals);
        render();
        if (window.__bkShell) window.__bkShell.setAlerts(alertList());
      }
    } catch (_) {}
  }
  function setFormError(msg) {
    var el = $('azuFormError'); if (!el) return;
    if (!msg) { el.hidden = true; el.textContent = ''; return; }
    el.hidden = false; el.textContent = msg;
  }
  function openForm(show) {
    var f = $('azuForm'), bd = $('azuSheetBackdrop'); if (!f) return;
    f.hidden = !show;
    if (bd) bd.hidden = !show;
    document.body.classList.toggle('az-sheet-open', !!show);
    if (!show) setFormError('');
  }
  function closeMenus() {
    document.querySelectorAll('#azuList .azu-menu').forEach(function (m) { m.hidden = true; });
    document.querySelectorAll('#azuList [data-menu-toggle]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
  }
  function resetForm() {
    editingId = ''; $('azuName').value = ''; $('azuQuota').value = ''; $('azuNote').value = '';
    if ($('azuSubName')) $('azuSubName').value = '';
    if ($('azuPrefix')) $('azuPrefix').value = '';
    if ($('azuEnabled')) { $('azuEnabled').checked = true; $('azuEnabled').disabled = false; }
    if (picker) picker.clear();
    setFormError('');
    azSetText('azuSheetTitle', 'کاربر جدید');
    azSetText('azuSheetSub', 'حجم و تاریخ انقضا را تنظیم کنید تا لینک اختصاصی ساخته شود.');
    $('azuCreateBtn').textContent = 'ساخت کاربر';
  }
  function parseQuotaInput(raw) {
    var s = BkCal.normalizeDigits(raw == null ? '' : String(raw)).trim();
    if (!s) return 0;
    if (!/^\d+(\.\d+)?$/.test(s)) return null;
    var n = Number(s);
    return isFinite(n) && n >= 0 ? n : null;
  }
  async function submitForm() {
    setFormError('');
    var name = $('azuName').value.trim();
    if (!name) { setFormError('نام کاربر را وارد کن'); $('azuName').focus(); return; }
    var quotaGb = parseQuotaInput($('azuQuota').value);
    if (quotaGb === null) { setFormError('مقدار حجم نامعتبر است (مثلاً 50 یا 12.5)'); $('azuQuota').focus(); return; }
    var payload = {
      name: name,
      quotaGb: quotaGb,
      note: $('azuNote').value.trim(),
      subName: $('azuSubName') ? $('azuSubName').value.trim() : '',
      nodePrefix: $('azuPrefix') ? $('azuPrefix').value : ''
    };
    if ($('azuEnabled') && !$('azuEnabled').disabled) payload.enabled = !!$('azuEnabled').checked;
    // Preserve exact existing timestamp when editing unless the admin explicitly touched the picker.
    if (!editingId || (picker && picker.isDirty())) payload.expiry = picker ? picker.get() : '';
    var btn = $('azuCreateBtn'); btn.disabled = true;
    try {
      if (editingId) await api('/update', Object.assign({ id: editingId }, payload));
      else await api('/create', payload);
      showToast(editingId ? 'کاربر ویرایش شد' : 'کاربر ساخته شد', 'ok');
      resetForm(); openForm(false); await load();
    } catch (err) {
      setFormError(err.message || 'ذخیره نشد');
      showToast(err.message || 'ذخیره نشد', 'bad');
    } finally {
      btn.disabled = false;
    }
  }
  picker = window.BkJalaliPicker({ year: 'azjYear', month: 'azjMonth', day: 'azjDay', clear: 'azjClear', preview: 'azjPreview' });
  $('azuNewBtn')?.addEventListener('click', function () { resetForm(); openForm(true); $('azuName').focus(); });
  $('azuCancelBtn')?.addEventListener('click', function () { resetForm(); openForm(false); });
  $('azuSheetCloseBtn')?.addEventListener('click', function () { resetForm(); openForm(false); });
  $('azuSheetBackdrop')?.addEventListener('click', function () { resetForm(); openForm(false); });
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('.azu-menu-wrap')) closeMenus();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeMenus(); if ($('azuForm') && !$('azuForm').hidden) { resetForm(); openForm(false); } }
  });
  $('homeAttentionBody')?.addEventListener('click', async function (e) {
    var btn = e.target.closest('button[data-attn-id]'); if (!btn) return;
    var id = btn.getAttribute('data-attn-id');
    var act = btn.getAttribute('data-attn-act');
    if (act === 'days') {
      btn.disabled = true;
      try { await api('/update', { id: id, extendDays: 30 }); showToast('اشتراک ۳۰ روز تمدید شد.', 'ok'); await load(); }
      catch (err) { showToast(err.message || 'مشکلی پیش آمد. دوباره تلاش کنید.', 'bad'); btn.disabled = false; }
    } else if (act === 'quota') {
      btn.disabled = true;
      try { await api('/update', { id: id, addQuotaGb: 10 }); showToast('۱۰ گیگابایت به حجم کاربر اضافه شد.', 'ok'); await load(); }
      catch (err) { showToast(err.message || 'مشکلی پیش آمد. دوباره تلاش کنید.', 'bad'); btn.disabled = false; }
    } else {
      location.hash = '#/users';
      var found = users.find(function (x) { return x.id === id; });
      if (found && $('azuSearch')) { $('azuSearch').value = found.name || ''; render(); }
    }
  });
  $('azuCreateBtn')?.addEventListener('click', submitForm);
  $('azuForm')?.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); submitForm(); }
    else if (e.key === 'Escape') { resetForm(); openForm(false); }
  });
  $('azuForm')?.addEventListener('click', function (e) {
    var qb = e.target.closest('button[data-setquota]');
    if (!qb) return;
    var val = qb.getAttribute('data-setquota');
    $('azuQuota').value = val === '0' ? '' : val;
    setFormError('');
  });
  $('azUserInsight')?.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-user-filter]');
    if (!btn) return;
    var sel = $('azuFilter'); if (!sel) return;
    sel.value = btn.getAttribute('data-user-filter') || 'all';
    render();
  });
  $('azuSelectAll')?.addEventListener('change', function (e) {
    var on = !!e.target.checked;
    visible().forEach(function (u) {
      if (u.isOwner) return;
      if (on) selected.add(u.id); else selected.delete(u.id);
    });
    render();
  });
  $('azuBulk')?.addEventListener('click', async function (e) {
    var b = e.target.closest('button[data-bulk]'); if (!b) return;
    var action = b.getAttribute('data-bulk');
    if (action === 'clear') { selected.clear(); render(); return; }
    var ids = Array.from(selected);
    if (!ids.length) return;
    var apiAction = action, value = 0;
    if (action === 'addQuota10') { apiAction = 'addQuota'; value = 10; }
    if (action === 'extendDays30') { apiAction = 'extendDays'; value = 30; }
    if (action === 'reset' && !window.confirm('مصرف ' + faNum(ids.length) + ' کاربر انتخاب‌شده صفر شود؟')) return;
    if (action === 'disable' && !window.confirm('دسترسی ' + faNum(ids.length) + ' کاربر انتخاب‌شده غیرفعال شود؟')) return;
    if (action === 'delete' && !window.confirm(faNum(ids.length) + ' کاربر انتخاب‌شده برای همیشه حذف شوند؟')) return;
    var btns = $('azuBulk').querySelectorAll('button[data-bulk]');
    btns.forEach(function (x) { x.disabled = true; });
    try {
      var res = await api('/bulk', value ? { action: apiAction, ids: ids, value: value } : { action: apiAction, ids: ids });
      selected.clear();
      showToast('عملیات روی ' + faNum((res && res.affected) || ids.length) + ' کاربر انجام شد', 'ok');
    } catch (err) {
      showToast(err.message || 'عملیات گروهی ناموفق بود', 'bad');
    } finally {
      await load();
      btns.forEach(function (x) { x.disabled = false; });
    }
  });
  $('azuImportBtn')?.addEventListener('click', function () { $('azuImportFile')?.click(); });
  $('azuImportFile')?.addEventListener('change', async function (e) {
    var file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      var text = await file.text();
      var parsed = JSON.parse(text);
      var list = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.users) ? parsed.users : null);
      if (!list) { showToast('ساختار فایل JSON نامعتبر است', 'bad'); return; }
      var merge = window.confirm('تعداد ' + faNum(list.length) + ' کاربر پیدا شد.\nOK = به‌روزرسانی موارد تکراری (merge)\nCancel = رد کردن موارد تکراری (skip)');
      var res = await api('/import', { users: list, mode: merge ? 'merge' : 'skip' });
      showToast('واردسازی انجام شد: ' + faNum(res.added || 0) + ' جدید، ' + faNum(res.updated || 0) + ' به‌روز، ' + faNum(res.skipped || 0) + ' ردشده', 'ok');
      await load();
    } catch (err) {
      showToast('خطا در واردسازی: ' + (err.message || 'فایل نامعتبر'), 'bad');
    }
  });
  ['azuSearch', 'azuFilter', 'azuSort'].forEach(function (id) {
    if (!$(id)) return;
    $(id).addEventListener('input', render);
    $(id).addEventListener('change', render);
  });
  if ($('azuExportJson')) $('azuExportJson').href = API + '/export?format=json';
  if ($('azuExportCsv')) $('azuExportCsv').href = API + '/export?format=csv';
  $('azuList')?.addEventListener('click', async function (e) {
    var tog = e.target.closest('[data-menu-toggle]');
    if (tog) {
      e.stopPropagation();
      var menu = tog.parentElement && tog.parentElement.querySelector('.azu-menu');
      var wasOpen = menu && !menu.hidden;
      closeMenus();
      if (menu && !wasOpen) {
        menu.classList.remove('open-up');
        menu.hidden = false;
        tog.setAttribute('aria-expanded', 'true');
        var mr = menu.getBoundingClientRect();
        if (mr.bottom > window.innerHeight - 16) menu.classList.add('open-up');
      }
      return;
    }
    var b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    closeMenus();
    var act = b.getAttribute('data-act');
    if (act === 'copy') { copyTextToClipboard(b.getAttribute('data-v'), 'لینک کپی شد. حالا برنامه را باز کنید و آن را اضافه کنید.'); bkFlashCopied(b); return; }
    if (act === 'copypage') { copyTextToClipboard(b.getAttribute('data-v'), 'لینک صفحه کاربر کپی شد.'); bkFlashCopied(b); return; }
    if (act === 'copyuuid') { copyTextToClipboard(b.getAttribute('data-v'), 'شناسه UUID کپی شد.'); bkFlashCopied(b); return; }
    if (act === 'qr') { openQr(b.getAttribute('data-v'), b.getAttribute('data-t') || 'اشتراک'); return; }
    var id = b.getAttribute('data-id');
    var targetUser = users.find(function (x) { return x.id === id; });
    if (act === 'edit') {
      if (!targetUser) return;
      editingId = id;
      $('azuName').value = targetUser.name || '';
      $('azuQuota').value = targetUser.quotaBytes > 0 ? String(+(targetUser.quotaBytes / 1073741824).toFixed(3)) : '';
      $('azuNote').value = targetUser.note || '';
      if ($('azuSubName')) $('azuSubName').value = targetUser.subName || '';
      if ($('azuPrefix')) $('azuPrefix').value = targetUser.nodePrefix || '';
      if ($('azuEnabled')) { $('azuEnabled').checked = !!targetUser.enabled; $('azuEnabled').disabled = !!targetUser.isOwner; }
      if (picker) { if (targetUser.expiresAt) picker.set(BkCal.iso(targetUser.expiresAt)); else picker.clear(); }
      setFormError('');
      azSetText('azuSheetTitle', 'ویرایش ' + (targetUser.name || 'کاربر'));
      azSetText('azuSheetSub', 'تغییرات بلافاصله روی اشتراک و موتورها اعمال می‌شوند.');
      $('azuCreateBtn').textContent = 'ذخیره تغییرات';
      openForm(true); $('azuName').focus(); return;
    }
    if (busyIds.has(id)) return;
    var msg = 'انجام شد';
    if (act === 'addq') {
      var gb = parseFloat(b.getAttribute('data-gb'));
      if (targetUser && targetUser.quotaBytes === 0) {
        if (!window.confirm('حجم این کاربر نامحدود است. با افزودن ' + faNum(gb) + ' گیگابایت، سقف مصرف او به ' + faNum(gb) + ' گیگابایت محدود می‌شود. ادامه؟')) return;
        msg = 'سقف کاربر به ' + faNum(gb) + ' گیگابایت تغییر کرد';
      } else {
        msg = faNum(gb) + ' گیگابایت اضافه شد';
      }
    } else if (act === 'addd') {
      msg = faNum(b.getAttribute('data-days')) + ' روز تمدید شد';
    } else if (act === 'kick') {
      msg = 'اتصال‌ها قطع شد';
    } else if (act === 'reset') {
      if (!window.confirm('شمارنده‌ی مصرف این کاربر صفر شود؟')) return;
      msg = 'مصرف ریست شد';
    } else if (act === 'rotate') {
      if (!window.confirm('رمز جدید ساخته شود؟ لینک‌های فعلی کاربر فوراً از کار می‌افتند.')) return;
      msg = 'رمز جدید ساخته شد';
    } else if (act === 'del') {
      if (!window.confirm('کاربر «' + b.getAttribute('data-nm') + '» حذف شود؟')) return;
      msg = 'کاربر حذف شد';
    }
    busyIds.add(id);
    b.disabled = true;
    try {
      if (act === 'toggle') await api('/update', { id: id, enabled: b.getAttribute('data-on') !== '1' });
      else if (act === 'addq') await api('/update', { id: id, addQuotaGb: parseFloat(b.getAttribute('data-gb')) });
      else if (act === 'addd') await api('/update', { id: id, extendDays: parseFloat(b.getAttribute('data-days')) });
      else if (act === 'kick') await api('/kick', { id: id });
      else if (act === 'reset') await api('/reset', { id: id });
      else if (act === 'rotate') await api('/rotate', { id: id });
      else if (act === 'del') await api('/delete', { id: id });
      showToast(msg, 'ok');
    } catch (err) {
      showToast(err.message || 'عملیات ناموفق بود', 'bad');
    } finally {
      busyIds.delete(id);
      await load();
    }
  });
  $('azuList')?.addEventListener('change', function (e) {
    var input = e.target.closest('input[data-user-select]'); if (!input || input.disabled) return;
    var id = input.getAttribute('data-id');
    if (input.checked) selected.add(id); else selected.delete(id);
    var card = input.closest('.azu-card');
    if (card) card.classList.toggle('is-selected', input.checked);
    syncBulkBar();
  });
  window.addEventListener('hashchange', function () { if (/(^#\/?users?)(\?|$)/i.test(window.location.hash)) load(); });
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
    { key: 'reality',          label: 'VLESS Reality Vision',  desc: 'قوی‌ترین ضد فیلتر مستقیم (TCP + XTLS-Vision)' },
    { key: 'vlessXhttp',       label: 'VLESS XHTTP TLS',       desc: 'مقاوم در برابر فیلترینگ جدید (Xray-core)' },
    { key: 'vlessWsTls',       label: 'VLESS WS TLS',          desc: 'سازگار با CDN و Cloudflare' },
    { key: 'vlessGrpcTls',     label: 'VLESS gRPC TLS',        desc: 'چندمسیره HTTP/2 (مجزا از Trojan-gRPC)' },
    { key: 'trojanGrpcTls',    label: 'Trojan gRPC TLS',       desc: 'جایگزین gRPC با پروتکل Trojan' },
    { key: 'vmessWsTls',       label: 'VMess WS TLS',          desc: 'سازگار با کلاینت‌های قدیمی‌تر' },
    { key: 'trojanWsTls',      label: 'Trojan WS TLS',         desc: 'Trojan روی WebSocket TLS' },
    { key: 'vlessWs',          label: 'VLESS WS (بدون TLS)',   desc: 'فقط برای پشت پروکسی/تونل خارجی' },
    { key: 'vmessWs',          label: 'VMess WS (بدون TLS)',   desc: 'فقط برای پشت پروکسی/تونل خارجی' },
    { key: 'trojanWs',         label: 'Trojan WS (بدون TLS)',  desc: 'فقط برای پشت پروکسی/تونل خارجی' },
    { key: 'vlessGrpc',        label: 'VLESS gRPC (بدون TLS)', desc: 'فقط برای شبکه‌های داخلی/پشت TLS خارجی' }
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

  function renderEnableGrid(en) {
    var grid = $('azpEnableGrid'); if (!grid) return;
    grid.innerHTML = PROTO_META.map(function (m) {
      return '<label class="az-switch-card"><span><b>' + escapeHtml(m.label) + '</b><small>' + escapeHtml(m.desc) + '</small></span>' +
        '<input type="checkbox" data-pen="' + m.key + '"' + (en[m.key] ? ' checked' : '') + '><i></i></label>';
    }).join('');
    var vG = grid.querySelector('[data-pen="vlessGrpcTls"]');
    var tG = grid.querySelector('[data-pen="trojanGrpcTls"]');
    if (vG && tG) {
      vG.addEventListener('change', function () { if (vG.checked && tG.checked) { tG.checked = false; showToast('Trojan-gRPC به‌دلیل پورت مشترک ALPN h2 خاموش شد', 'info'); } });
      tG.addEventListener('change', function () { if (tG.checked && vG.checked) { vG.checked = false; showToast('VLESS-gRPC به‌دلیل پورت مشترک ALPN h2 خاموش شد', 'info'); } });
    }
  }

  function renderCleanHosts() {
    var box = $('azpCleanHostsList'); if (!box) return;
    if (!cleanHosts.length) {
      box.innerHTML = '<div class="az-repeat-empty">هنوز آی‌پی تمیز یا دامنه کمکی اضافه نشده است.</div>';
      return;
    }
    box.innerHTML = cleanHosts.map(function (h, i) {
      return '<div class="az-repeat-item' + (h.enabled === false ? ' is-off' : '') + '">' +
        '<div class="az-repeat-info">' +
          '<b dir="ltr">' + escapeHtml(h.host) + (h.port ? ':' + escapeHtml(h.port) : '') + '</b>' +
          '<small>' + escapeHtml(h.label || h.host) + (h.sni ? ' · SNI: ' + escapeHtml(h.sni) : '') + '</small>' +
        '</div>' +
        '<div class="az-repeat-acts">' +
          '<button type="button" class="az-btn az-btn--ghost az-btn--xs" data-ch-tog="' + i + '">' + (h.enabled === false ? 'فعال‌سازی' : 'خاموش') + '</button>' +
          '<button type="button" class="az-btn az-btn--danger az-btn--xs" data-ch-del="' + i + '">حذف</button>' +
        '</div>' +
      '</div>';
    }).join('');
  }
  $('azpCleanHostsList')?.addEventListener('click', function (e) {
    var tg = e.target.closest('[data-ch-tog]');
    var dl = e.target.closest('[data-ch-del]');
    if (tg) { var i = +tg.getAttribute('data-ch-tog'); cleanHosts[i].enabled = cleanHosts[i].enabled === false; renderCleanHosts(); }
    if (dl) { cleanHosts.splice(+dl.getAttribute('data-ch-del'), 1); renderCleanHosts(); }
  });
  $('azpAddCleanHost')?.addEventListener('click', function () {
    var host = ($('azpNewChHost').value || '').trim();
    if (!host) { showToast('آدرس هاست یا IP را وارد کن', 'warn'); return; }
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
        '<div class="az-repeat-info">' +
          '<b><span class="az-tag az-tag--muted" style="margin-inline-end:6px">' + escapeHtml(scheme) + '</span>' + escapeHtml(c.name || 'کانفیگ دستی') + '</b>' +
          '<small dir="ltr" style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:440px">' + escapeHtml(c.uri) + '</small>' +
        '</div>' +
        '<div class="az-repeat-acts">' +
          '<button type="button" class="az-btn az-btn--ghost az-btn--xs" data-cn-tog="' + i + '">' + (c.enabled === false ? 'فعال‌سازی' : 'خاموش') + '</button>' +
          '<button type="button" class="az-btn az-btn--danger az-btn--xs" data-cn-del="' + i + '">حذف</button>' +
        '</div>' +
      '</div>';
    }).join('');
  }
  $('azpCustomList')?.addEventListener('click', function (e) {
    var tg = e.target.closest('[data-cn-tog]');
    var dl = e.target.closest('[data-cn-del]');
    if (tg) { var i = +tg.getAttribute('data-cn-tog'); customNodes[i].enabled = customNodes[i].enabled === false; renderCustomNodes(); }
    if (dl) { customNodes.splice(+dl.getAttribute('data-cn-del'), 1); renderCustomNodes(); }
  });
  $('azpAddCustomNode')?.addEventListener('click', function () {
    var uri = ($('azpNewCnUri').value || '').trim();
    if (!/^(vless|vmess|trojan|ss|hysteria2|hy2|tuic|wireguard):\/\/\S+$/i.test(uri)) {
      showToast('لینک کانفیگ نامعتبر است (با vless:// یا vmess:// یا trojan:// شروع شود)', 'bad'); return;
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
    showToast('به فهرست افزوده شد؛ برای اعمال، ذخیره را بزن', 'info');
  });

  // Reality SNI preset buttons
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
    });
  });

  function renderRealityInfo(r) {
    if (!r) return;
    azSetText('azpRealityPbk', r.publicKey || '—');
    azSetText('azpRealitySids', Array.isArray(r.shortIds) && r.shortIds.length ? r.shortIds.join(' , ') : '—');
  }
  $('azpCopyPbk')?.addEventListener('click', function () {
    var v = ($('azpRealityPbk')?.textContent || '').trim();
    if (v && v !== '—') copyTextToClipboard(v, 'کلید عمومی Reality کپی شد');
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
    var pathMap = {
      azpPathVlessWs: 'vlessWs', azpPathVmessWs: 'vmessWs', azpPathTrojanWs: 'trojanWs',
      azpPathXhttp: 'xhttp'
    };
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
      return '<div class="az-proto-snap ' + (it[1] ? 'on' : 'off') + '"><span>' + escapeHtml(it[0]) + '</span><b>' + (it[1] ? 'فعال' : 'خاموش') + '</b></div>';
    }).join('');
  }
  document.getElementById('viewProtocols')?.addEventListener('input', function () { if (window.__bkDirty) window.__bkDirty.set('protocols', true); });
  document.getElementById('viewProtocols')?.addEventListener('change', function () { if (window.__bkDirty) window.__bkDirty.set('protocols', true); });
  window.__bkReloadProtocols = load;

  $('azpSaveBtn')?.addEventListener('click', async function () {
    var b = $('azpSaveBtn'); b.disabled = true;
    try {
      var d = await bkFetchJson(API_ROOT + '/api/settings/protocols', { method: 'POST', body: collectPayload() });
      fillForm(d.protocols, d.reality);
      renderHomeProtoSnap(d.protocols);
      if (window.__bkDirty) window.__bkDirty.clear('protocols');
      if (d.engine && d.engine.xrayMissing) {
        showToast('ذخیره شد؛ اما باینری Xray-core نصب نیست و XHTTP تا زمان نصب فعال نمی‌شود', 'warn');
      } else {
        showToast('تنظیمات ذخیره و زنده اعمال شد (' + faNum(d.nodeCount || 0) + ' کانفیگ)', 'ok');
      }
      if (window.__bkReloadGate) window.__bkReloadGate();
      window.dispatchEvent(new CustomEvent('bk:settings-updated'));
    } catch (err) { showToast(err.message || 'ذخیره نشد', 'bad'); }
    b.disabled = false;
  });
  $('azpPathResetBtn')?.addEventListener('click', function () {
    ['azpPathVlessWs', 'azpPathVmessWs', 'azpPathTrojanWs', 'azpPathXhttp', 'azpPathGrpc'].forEach(function (id) {
      var el = $(id); if (el) el.value = '';
    });
    if (window.__bkDirty) window.__bkDirty.set('protocols', true);
    showToast('مسیرها خالی شد؛ با ذخیره، مسیرهای پیش‌فرض بازمی‌گردند', 'info');
  });
  $('azpResetBtn')?.addEventListener('click', async function () {
    if (!window.confirm('تمام تنظیمات پروتکل‌ها و قدرت کانفیگ به پیش‌فرض برگردانده شود؟')) return;
    try {
      var d = await bkFetchJson(API_ROOT + '/api/settings/reset', { method: 'POST', body: { section: 'protocols' } });
      await load();
      showToast('تنظیمات پروتکل بازنشانی شد', 'ok');
      if (window.__bkReloadGate) window.__bkReloadGate();
    } catch (err) { showToast(err.message || 'بازنشانی نشد', 'bad'); }
  });
  $('azpRestartBtn')?.addEventListener('click', async function () {
    var b = $('azpRestartBtn'); b.disabled = true;
    try {
      await bkFetchJson(API_ROOT + '/api/engines/restart', { method: 'POST', body: {} });
      showToast('موتورها مجدداً بارگذاری شدند', 'ok');
      if (window.__bkReloadGate) window.__bkReloadGate();
    } catch (err) { showToast(err.message || 'ری‌استارت ناموفق بود', 'bad'); }
    b.disabled = false;
  });
  $('azpProbeSniBtn')?.addEventListener('click', async function () {
    var b = $('azpProbeSniBtn'), box = $('azpSniResults');
    var list = ($('azpRealityTargets').value || '').split(/[\n,;\s]+/).map(function (x) { return x.trim(); }).filter(Boolean);
    if (!list.length) { showToast('ابتدا حداقل یک دامنه وارد کن', 'warn'); return; }
    b.disabled = true; box.hidden = false; box.innerHTML = '<div class="az-sni-row">در حال بررسی TLS 1.3 و ALPN h2…</div>';
    try {
      var d = await bkFetchJson(API_ROOT + '/api/protocols/probe-sni', { method: 'POST', body: { targets: list, port: parseInt($('azpRealityPort').value, 10) || 443 } });
      box.innerHTML = (d.results || []).map(function (r) {
        return '<div class="az-sni-row ' + (r.ok ? 'ok' : 'bad') + '">' +
          '<b dir="ltr">' + escapeHtml(r.target) + '</b>' +
          '<span dir="ltr">' + (r.ok ? (escapeHtml(r.tlsVersion) + (r.h2 ? ' · h2' : '') + ' · ' + faNum(r.ms) + ' ms') : escapeHtml(r.error || 'خطا')) + '</span>' +
        '</div>';
      }).join('');
    } catch (err) { box.innerHTML = '<div class="az-sni-row bad">' + escapeHtml(err.message || 'خطا') + '</div>'; }
    b.disabled = false;
  });
  $('azpRotateSidsBtn')?.addEventListener('click', async function () {
    if (!window.confirm('Short IDهای Reality تغییر کنند؟ کاربران باید ساب را آپدیت کنند.')) return;
    try {
      var d = await bkFetchJson(API_ROOT + '/api/protocols/rotate-shortids', { method: 'POST', body: {} });
      azSetText('azpRealitySids', (d.shortIds || []).join(' , '));
      showToast('Short IDهای جدید ساخته شد', 'ok');
      if (window.__bkReloadGate) window.__bkReloadGate();
    } catch (err) { showToast(err.message || 'ناموفق بود', 'bad'); }
  });
  $('azpRegenRealityBtn')?.addEventListener('click', async function () {
    if (!window.confirm('جفت‌کلید جدید Reality ساخته شود؟ همه‌ی لینک‌های Reality قبلی فوراً منقضی می‌شوند!')) return;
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

// --- Branding & Subscriber Page Editor View ---
(function () {
  var $ = function (id) { return document.getElementById(id); };
  if (!$('viewBranding')) return;

  var previewTimer = null;
  var curTheme = 'obsidian';

  function setTab(tab) {
    document.querySelectorAll('#azbTabs .az-subtab').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-btab') === tab); });
    document.querySelectorAll('#viewBranding .azb-pane').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-bpane') === tab); });
  }
  $('azbTabs')?.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-btab]');
    if (b) setTab(b.getAttribute('data-btab'));
  });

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
  var curNodeNames = {};

  function renderProtoNamesGrid() {
    var grid = $('azbProtoNamesGrid'); if (!grid) return;
    grid.innerHTML = PROTO_NAME_KEYS.map(function (it) {
      return '<div class="az-name-item">' +
        '<label><span>' + escapeHtml(it.label) + '</span><code>' + escapeHtml(it.key) + '</code></label>' +
        '<input type="text" maxlength="64" data-nnkey="' + escapeHtml(it.key) + '" value="' + escapeHtml(curNodeNames[it.key] || '') + '" placeholder="پیش‌فرض">' +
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
    schedulePreview();
    if (window.__bkDirty) window.__bkDirty.set('branding', true);
    showToast('تمام نام‌های سفارشی پاک شدند (برای اعمال ذخیره را بزن)', 'info');
  });

  function formatSample(tpl, vars) {
    return String(tpl || '')
      .replace(/\{flag\}/gi, vars.flag || '🇩🇪')
      .replace(/\{type\}/gi, vars.type || '')
      .replace(/\{rawType\}/gi, vars.rawType || '')
      .replace(/\{brand\}/gi, vars.brand || 'AZ')
      .replace(/\{user\}/gi, vars.user || 'علی')
      .replace(/\{subName\}/gi, vars.subName || '🇩🇪 AZ علی')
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
      .replace(/\s*·\s*·\s*/g, ' · ')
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
    var sampleFlag = '🇩🇪';
    var sampleSub = sampleFlag + ' ' + brand + ' علی';
    var subOut = formatSample(subTpl, { flag: sampleFlag, brand: brand, user: 'علی', subName: sampleSub });
    azSetText('azbSubTitlePreview', subOut || brand);

    var rName = nn['VLESS-REALITY'] || nn['REALITY'] || 'VLESS REALITY';
    var xName = nn['VLESS-XHTTP'] || nn['VLESS-XHTTP-TLS'] || 'VLESS XHTTP';
    var wName = nn['VLESS-WS-TLS'] || 'VLESS WS TLS';
    var out = formatSample(tpl, { flag: sampleFlag, type: rName + ' microsoft.com', rawType: 'REALITY', brand: brand, prefix: prefix, index: '01', sni: 'microsoft.com', subName: sampleSub });
    azSetText('azbRemarkPreview', out);
    var listEl = $('azbLiveRemarkList');
    if (listEl) {
      var samples = [
        formatSample(tpl, { flag: sampleFlag, type: rName + ' microsoft.com', rawType: 'REALITY', brand: brand, prefix: prefix, index: '01', sni: 'microsoft.com', subName: sampleSub }),
        formatSample(tpl, { flag: sampleFlag, type: xName, rawType: 'VLESS-XHTTP-TLS', brand: brand, prefix: prefix, index: '02', subName: sampleSub }),
        formatSample(tpl, { flag: sampleFlag, type: wName + ' [104.18.1.2]', rawType: 'VLESS-WS-TLS', brand: brand, prefix: prefix, index: '03', clean: '104.18.1.2', subName: sampleSub })
      ];
      listEl.innerHTML = samples.map(function (s) { return '<div class="az-live-chip">' + escapeHtml(s) + '</div>'; }).join('');
    }
  }
  document.querySelectorAll('[data-subtpl-tok]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var inp = $('azbSubTitleTpl'); if (!inp) return;
      inp.value = (inp.value ? inp.value + ' ' : '') + btn.getAttribute('data-subtpl-tok');
      updateRemarkPreview(); schedulePreview();
      if (window.__bkDirty) window.__bkDirty.set('branding', true);
    });
  });
  document.querySelectorAll('[data-tpl-tok]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var inp = $('azbRemarkTpl'); if (!inp) return;
      inp.value = (inp.value ? inp.value + ' ' : '') + btn.getAttribute('data-tpl-tok');
      updateRemarkPreview(); schedulePreview();
      if (window.__bkDirty) window.__bkDirty.set('branding', true);
    });
  });

  function collectBranding() {
    var hiddenApps = [];
    document.querySelectorAll('#azbAppsChecks input[data-app]').forEach(function (cb) {
      if (!cb.checked) hiddenApps.push(cb.getAttribute('data-app'));
    });
    return {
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
      subTheme: curTheme,
      subAccent: ($('azbSubAccent').value || '#5b8dd6').trim(),
      subCardStyle: $('azbCardStyle').value,
      defaultSubTab: $('azbDefaultTab').value,
      panelDefaultAccent: $('azbPanelAccent').value,
      panelDefaultTheme: 'dark',
      panelDefaultDensity: $('azbPanelDensity') ? $('azbPanelDensity').value : 'comfortable',
      panelBgEffect: $('azbPanelGlow').checked,
      showGauges: $('azbShowGauges').checked,
      showStats: $('azbShowStats').checked,
      showOneClickImport: $('azbShowImport').checked,
      showQrInline: $('azbShowQr').checked,
      showConfigs: $('azbShowConfigs').checked,
      showNodeLatency: $('azbShowLatency').checked,
      showSupportBtn: $('azbShowSupport').checked,
      showApps: $('azbShowApps').checked,
      hiddenApps: hiddenApps
    };
  }

  function refreshPreview() {}
  function schedulePreview() {}

  function setThemeCard(theme) {
    curTheme = theme || 'obsidian';
    document.querySelectorAll('#azbSubThemes .az-theme-card').forEach(function (c) {
      c.classList.toggle('on', c.getAttribute('data-subtheme') === curTheme);
    });
  }
  $('azbSubThemes')?.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-subtheme]');
    if (!b) return;
    setThemeCard(b.getAttribute('data-subtheme'));
  });
  $('azbSubAccentColor')?.addEventListener('input', function () {
    $('azbSubAccent').value = $('azbSubAccentColor').value;
  });
  $('azbSubAccent')?.addEventListener('input', function () {
    var v = ($('azbSubAccent').value || '').trim();
    if (/^#[0-9a-f]{6}$/i.test(v)) $('azbSubAccentColor').value = v;
  });

  function fillBranding(b) {
    if (!b) return;
    $('azbBrandName').value = b.brandName || 'AZ';
    $('azbPanelTitle').value = b.panelTitle || '';
    $('azbPanelTagline').value = b.panelTagline || '';
    $('azbNodePrefix').value = b.nodePrefix || '';
    if ($('azbSubTitleTpl')) $('azbSubTitleTpl').value = b.subTitleTemplate || '{flag} {brand} {user} | 📦 {remaining} | ⏳ {days}';
    if ($('azbSubFileTpl')) $('azbSubFileTpl').value = b.subFileNameTemplate || '{brand}-{user}';
    curNodeNames = (b.nodeNames && typeof b.nodeNames === 'object') ? Object.assign({}, b.nodeNames) : {};
    renderProtoNamesGrid();
    $('azbUpdateInterval').value = b.subUpdateInterval || 12;
    $('azbRemarkTpl').value = b.remarkTemplate || '{flag} {brand} {user} | 📦 {remaining} | ⏳ {days} | {index}';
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
    setThemeCard(b.subTheme || 'obsidian');
    var hex = /^#[0-9a-f]{6}$/i.test(b.subAccent || '') ? b.subAccent : '#5b8dd6';
    $('azbSubAccent').value = hex; $('azbSubAccentColor').value = hex;
    $('azbCardStyle').value = b.subCardStyle || 'glass';
    $('azbDefaultTab').value = b.defaultSubTab || 'base';
    $('azbPanelAccent').value = b.panelDefaultAccent || 'azure';
    if ($('azbPanelDensity')) $('azbPanelDensity').value = b.panelDefaultDensity || 'comfortable';
    $('azbPanelGlow').checked = b.panelBgEffect !== false;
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
    if (e.target.id === 'azbRemarkTpl' || e.target.id === 'azbSubTitleTpl' || e.target.id === 'azbBrandName' || e.target.id === 'azbNodePrefix' || e.target.hasAttribute('data-nnkey')) updateRemarkPreview();
    if (e.target.closest('.azb-pane[data-bpane="identity"],.azb-pane[data-bpane="naming"],.azb-pane[data-bpane="style"],.azb-pane[data-bpane="sections"]')) {
      schedulePreview();
      if (window.__bkDirty) window.__bkDirty.set('branding', true);
    }
  });
  $('viewBranding').addEventListener('change', function (e) {
    if (e.target.closest('.azb-pane[data-bpane="identity"],.azb-pane[data-bpane="naming"],.azb-pane[data-bpane="style"],.azb-pane[data-bpane="sections"]')) {
      updateRemarkPreview();
      schedulePreview();
      if (window.__bkDirty) window.__bkDirty.set('branding', true);
    }
  });

  async function load() {
    try {
      var d = await bkFetchJson(API_ROOT + '/api/settings');
      if (d && d.ok && d.settings) {
        fillBranding(d.settings.branding);
        refreshPreview();
        if (window.__bkDirty) window.__bkDirty.clear('branding');
      }
    } catch (_) {}
  }
  window.__bkReloadBranding = load;

  $('azbSaveBtn')?.addEventListener('click', async function () {
    var btn = $('azbSaveBtn'); btn.disabled = true;
    try {
      var payload = collectBranding();
      var d = await bkFetchJson(API_ROOT + '/api/settings/branding', { method: 'POST', body: payload });
      fillBranding(d.branding);
      window.__bkApplyBrand(d.branding);
      if (window.__bkUi) {
        window.__bkUi.applyAccent(d.branding.panelDefaultAccent, true);
        window.__bkUi.applyDensity(d.branding.panelDefaultDensity || 'comfortable');
        window.__bkUi.applyGlow(d.branding.panelBgEffect !== false, true);
      }
      if (window.__bkDirty) window.__bkDirty.clear('branding');
      refreshPreview();
      if (window.__bkReloadGate) window.__bkReloadGate();
      showToast('تنظیمات ظاهر ساب و پنل ذخیره شد', 'ok');
    } catch (err) { showToast(err.message || 'ذخیره نشد', 'bad'); }
    btn.disabled = false;
  });
  $('azbResetBtn')?.addEventListener('click', async function () {
    if (!window.confirm('تنظیمات ظاهر برند و صفحه ساب به پیش‌فرض برگردد؟')) return;
    try {
      var d = await bkFetchJson(API_ROOT + '/api/settings/reset', { method: 'POST', body: { section: 'branding' } });
      fillBranding(d.settings.branding);
      window.__bkApplyBrand(d.settings.branding);
      if (window.__bkUi) {
        window.__bkUi.applyAccent(d.settings.branding.panelDefaultAccent, true);
        window.__bkUi.applyDensity(d.settings.branding.panelDefaultDensity || 'comfortable');
        window.__bkUi.applyGlow(d.settings.branding.panelBgEffect !== false, true);
      }
      refreshPreview();
      if (window.__bkReloadGate) window.__bkReloadGate();
      showToast('تنظیمات ظاهر بازنشانی شد', 'ok');
    } catch (err) { showToast(err.message || 'ناموفق بود', 'bad'); }
  });

  // Security & Backup controls
  $('azsChangePwBtn')?.addEventListener('click', async function () {
    var cur = $('azsCurPw').value, next = $('azsNewPw').value;
    if (!cur || !next) { showToast('رمز فعلی و جدید را وارد کن', 'warn'); return; }
    if (next.length < 8) { showToast('رمز جدید حداقل ۸ کاراکتر باشد', 'warn'); return; }
    try {
      await bkFetchJson(API_ROOT + '/api/auth/change-password', { method: 'POST', body: { currentPassword: cur, newPassword: next } });
      $('azsCurPw').value = ''; $('azsNewPw').value = '';
      showToast('رمز عبور پنل با موفقیت تغییر کرد', 'ok');
    } catch (err) { showToast(err.message || 'تغییر رمز ناموفق بود', 'bad'); }
  });
  $('azsRotateTokBtn')?.addEventListener('click', async function () {
    if (!window.confirm('توکن اشتراک مالک چرخانده شود؟ لینک‌های قبلی مالک فوراً قطع می‌شوند.')) return;
    try {
      await bkFetchJson(API_ROOT + '/api/auth/rotate-sub-token', { method: 'POST', body: {} });
      showToast('توکن جدید مالک ساخته شد', 'ok');
      if (window.__bkReloadGate) window.__bkReloadGate();
    } catch (err) { showToast(err.message || 'ناموفق بود', 'bad'); }
  });
  $('azsRestoreFile')?.addEventListener('change', async function (e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    try {
      var text = await f.text();
      var obj = JSON.parse(text);
      var d = await bkFetchJson(API_ROOT + '/api/backup/restore', { method: 'POST', body: obj });
      fillBranding(d.settings.branding);
      window.__bkApplyBrand(d.settings.branding);
      if (window.__bkReloadProtocols) window.__bkReloadProtocols();
      if (window.__bkReloadGate) window.__bkReloadGate();
      refreshPreview();
      showToast('تنظیمات از بکاپ بازیابی شد', 'ok');
    } catch (err) { showToast(err.message || 'فایل بکاپ نامعتبر است', 'bad'); }
    e.target.value = '';
  });

  window.addEventListener('hashchange', function () {
    if (/brand|theme|appearance|settings/.test(window.location.hash)) load();
  });
  window.addEventListener('bk:settings-updated', function () { if ($('viewBranding').classList.contains('active')) refreshPreview(); });
  // Always preload once: a direct visit to /az#/branding is routed after this script initialises,
  // so gating on the "active" class here left the whole form (and saved values) empty.
  load();
})();

// --- Liquid Pointer Feedback ---
(function () {
  if (window.__bkLiquidBound) return; window.__bkLiquidBound = true;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var SEL = '.az-btn,.az-nav-item,.az-quick-item', active = null;
  function setXY(el, e) {
    var r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
    el.style.setProperty('--mx', (((e.clientX - r.left) / r.width) * 100).toFixed(2) + '%');
    el.style.setProperty('--my', (((e.clientY - r.top) / r.height) * 100).toFixed(2) + '%');
  }
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    var el = e.target && e.target.closest ? e.target.closest(SEL) : null;
    if (el) setXY(el, e);
  }, { passive: true });
  document.addEventListener('pointerover', function (e) {
    if (e.pointerType === 'touch') return;
    var el = e.target && e.target.closest ? e.target.closest(SEL) : null;
    if (!el || el === active) return; active = el; setXY(el, e);
  }, { passive: true });
  document.addEventListener('pointerout', function (e) {
    var el = e.target && e.target.closest ? e.target.closest(SEL) : null;
    if (el && el === active) active = null;
  }, { passive: true });
})();

// --- Accents, Glow, Density, Command Palette, Ripple & Counters ---
(function () {
  'use strict';
  var LS_ACCENT = 'bk.accent', LS_DENSITY = 'bk.density', LS_GLOW = 'bk.glow';
  var ACCENTS = ['azure', 'cyan', 'teal', 'emerald', 'amber', 'rose', 'violet', 'indigo'];
  var ACCENT_FA = { azure: 'آبی اقیانوسی', cyan: 'فیروزه‌ای', teal: 'سبزآبی', emerald: 'زمرد', amber: 'کهربا', rose: 'رز', violet: 'بنفشه', indigo: 'نیلی' };
  function store(k, v) { try { localStorage.setItem(k, v); } catch (_) {} }
  function read(k) { try { return localStorage.getItem(k); } catch (_) { return null; } }

  function applyAccent(a, persist) {
    if (ACCENTS.indexOf(a) < 0) a = 'cyan';
    document.documentElement.setAttribute('data-accent', a);
    if (document.body) document.body.setAttribute('data-accent', a);
    document.querySelectorAll('#azSwatches .az-swatch').forEach(function (sw) {
      sw.classList.toggle('on', sw.getAttribute('data-accent') === a);
    });
    if (persist) store(LS_ACCENT, a);
  }
  function applyDensity(d) {
    document.body.classList.toggle('az-compact', d === 'compact');
    document.querySelectorAll('#azDensity button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-density') === d); });
  }
  function applyGlow(on, persist) {
    document.body.classList.toggle('az-no-glow', !on);
    document.querySelectorAll('#azGlowSeg button').forEach(function (b) { b.classList.toggle('on', (b.getAttribute('data-glow') === '1') === !!on); });
    if (persist) store(LS_GLOW, on ? '1' : '0');
  }
  window.__bkUi = { applyAccent: applyAccent, applyDensity: applyDensity, applyGlow: applyGlow };

  applyAccent(read(LS_ACCENT) || 'cyan');
  applyDensity(read(LS_DENSITY) || 'comfortable');
  applyGlow(read(LS_GLOW) === '1');

  var setBtn = document.getElementById('azSetBtn'), setPop = document.getElementById('azSetPop'), setWrap = document.getElementById('azSetWrap');
  function closeSet() { if (setPop) setPop.classList.remove('open'); if (setBtn) setBtn.setAttribute('aria-expanded', 'false'); }
  if (setBtn && setPop) {
    setBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setBtn.setAttribute('aria-expanded', setPop.classList.toggle('open') ? 'true' : 'false');
    });
    document.addEventListener('click', function (e) { if (setWrap && !setWrap.contains(e.target)) closeSet(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSet(); });
  }
  document.getElementById('azSwatches')?.addEventListener('click', function (e) {
    var b = e.target.closest('.az-swatch'); if (!b) return;
    var a = b.getAttribute('data-accent'); applyAccent(a, true);
    showToast('رنگ پنل به «' + (ACCENT_FA[a] || a) + '» تغییر کرد', 'ok');
  });
  document.getElementById('azDensity')?.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-density]'); if (!b) return;
    var d = b.getAttribute('data-density'); applyDensity(d); store(LS_DENSITY, d);
    showToast(d === 'compact' ? 'چیدمان فشرده فعال شد' : 'چیدمان راحت فعال شد', 'info');
  });
  document.getElementById('azGlowSeg')?.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-glow]'); if (!b) return;
    var on = b.getAttribute('data-glow') === '1'; applyGlow(on, true);
    showToast(on ? 'نور پس‌زمینه روشن شد' : 'حالت ساده و کم‌مصرف فعال شد', 'info');
  });

  // Command Palette
  var ICON = {
    page: '<path d="M4 5.5h16M4 12h16M4 18.5h16"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2.2"/><path d="M15 5.5A2.5 2.5 0 0 0 12.5 3H6a2.5 2.5 0 0 0-2.5 2.5V12"/>',
    brush: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.5M12 18.5V21M21 12h-2.5M5.5 12H3"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 5.5V11h-5.5"/>',
    bolt: '<path d="M13 2 3 14h8l-1 8 10-12h-8z"/>'
  };
  function buildItems() {
    var items = [];
    document.querySelectorAll('.az-nav-item').forEach(function (el) {
      var label = ((el.querySelector('.az-nav-text') || {}).textContent || '').trim();
      var page = el.getAttribute('data-page');
      if (page && label) items.push({ group: 'صفحه‌ها', label: label, hint: 'رفتن به ' + label, icon: ICON.page, run: function () { location.hash = '#/' + page; } });
    });
    items.push({ group: 'کارها', label: 'دریافت لینک‌های اشتراک', hint: 'v2rayN، v2rayNG، Hiddify، Clash و Xray', icon: ICON.copy, run: function () { location.hash = '#/subs'; }});
    items.push({ group: 'کارها', label: 'مشاهده کانفیگ‌ها', hint: 'کپی، QR، تست تأخیر و جزئیات JSON', icon: ICON.grid, run: function () { location.hash = '#/nodes'; }});
    items.push({ group: 'کارها', label: 'تنظیم پروتکل‌ها و قدرت', hint: 'Reality، Fragment و آی‌پی تمیز', icon: ICON.bolt, run: function () { location.hash = '#/protocols'; }});
    items.push({ group: 'کارها', label: 'ظاهر ساب و تنظیمات', hint: 'برند، تم، اعلان، رمز و بکاپ', icon: ICON.brush, run: function () { location.hash = '#/branding'; }});
    items.push({ group: 'کارها', label: 'سلامت و لاگ‌ها', hint: 'تست واقعی کانفیگ‌ها و مانیتورینگ', icon: ICON.refresh, run: function () { location.hash = '#/health'; }});
    items.push({ group: 'کارها', label: 'کپی لینک اشتراک', hint: 'لینک استاندارد را کپی کن', icon: ICON.copy, run: function () {
      var inp = document.getElementById('urlSubCompat');
      if (inp && inp.value) copyTextToClipboard(inp.value, 'لینک کپی شد. حالا برنامه را باز کنید و آن را اضافه کنید.'); else location.hash = '#/subs';
    }});
    items.push({ group: 'کارها', label: 'ساخت کاربر جدید', hint: 'رفتن به صفحه کاربران و باز کردن فرم', icon: ICON.bolt, run: function () {
      location.hash = '#/users'; setTimeout(function () { document.getElementById('azuNewBtn')?.click(); }, 80);
    }});
    items.push({ group: 'کارها', label: 'دانلود کانفیگ ضد فیلتر Xray', hint: 'پروفایل JSON با Fragment واقعی TLS', icon: ICON.bolt, run: function () {
      if (__bkXrayUrl) window.open(__bkXrayUrl + (__bkXrayUrl.indexOf('?') >= 0 ? '&' : '?') + 'download=1', '_blank');
      else location.hash = '#/subs';
    }});
    items.push({ group: 'کارها', label: 'ری‌استارت موتورها', hint: 'بارگذاری مجدد sing-box و xray', icon: ICON.refresh, run: async function () {
      try { await bkFetchJson(API_ROOT + '/api/engines/restart', { method: 'POST', body: {} }); showToast('موتورها مجدداً بارگذاری شدند', 'ok'); }
      catch (err) { showToast(err.message || 'خطا', 'bad'); }
    }});
    items.push({ group: 'کارها', label: 'بارگذاری مجدد داده‌ها', hint: 'به‌روزرسانی وضعیت سرور و کانفیگ‌ها', icon: ICON.refresh, run: function () {
      loadGateData(); showToast('داده‌ها به‌روزرسانی شد', 'info');
    }});
    ACCENTS.forEach(function (a) {
      items.push({ group: 'رنگ پنل', label: ACCENT_FA[a], hint: 'اعمال رنگ ' + ACCENT_FA[a], icon: ICON.brush, run: function () {
        applyAccent(a, true); showToast('رنگ پنل به «' + ACCENT_FA[a] + '» تغییر کرد', 'ok');
      }});
    });
    [['comfortable', 'راحت'], ['compact', 'فشرده']].forEach(function (d) {
      items.push({ group: 'چیدمان', label: 'چیدمان ' + d[1], hint: 'تغییر تراکم نمایش', icon: ICON.grid, run: function () {
        applyDensity(d[0]); store(LS_DENSITY, d[0]); showToast('چیدمان ' + d[1] + ' فعال شد', 'info');
      }});
    });
    return items;
  }
  var backdrop = document.getElementById('azCmdBackdrop'), input = document.getElementById('azCmdInput'), list = document.getElementById('azCmdList');
  var items = [], filtered = [], sel = 0;
  function renderList() {
    if (!list) return;
    if (!filtered.length) { list.innerHTML = '<div class="az-cmd-empty">چیزی پیدا نشد</div>'; return; }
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
    filtered = !q ? items.slice() : items.filter(function (it) { return (it.label + ' ' + it.hint + ' ' + it.group).toLowerCase().indexOf(q) >= 0; });
    if (sel >= filtered.length) sel = Math.max(0, filtered.length - 1);
    renderList();
  }
  function openPalette() {
    if (!backdrop) return; items = buildItems(); sel = 0; if (input) input.value = '';
    filtered = items.slice(); renderList(); backdrop.classList.add('open');
    setTimeout(function () { if (input) input.focus(); }, 30);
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

  // Click ripple
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest('.az-btn'); if (!b || b.disabled) return;
    var r = b.getBoundingClientRect(); if (!r.width) return;
    var d = Math.max(r.width, r.height), s = document.createElement('span');
    s.className = 'az-ripple'; s.style.width = s.style.height = d + 'px';
    s.style.left = (e.clientX - r.left - d / 2) + 'px'; s.style.top = (e.clientY - r.top - d / 2) + 'px';
    b.appendChild(s); setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 640);
  }, { passive: true });

  // Deterministic animated counters
  function toLatin(s) { return String(s).replace(/[۰-۹]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); }); }
  function animateCount(el) {
    if (el.__bkAnimating) return;
    var raw = toLatin((el.textContent || '').trim()).replace(/[,،٬\s]/g, '');
    if (!/^\d+$/.test(raw)) return;
    var target = parseInt(raw, 10);
    if (!isFinite(target) || target === 0 || el.__bkAnimFrom === target) return;
    el.__bkAnimFrom = target; el.__bkAnimating = true;
    var t0 = null, dur = 320;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      el.textContent = faNum(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step);
      else { el.textContent = faNum(target); el.__bkAnimating = false; }
    }
    requestAnimationFrame(step);
  }
  function watchCounters() {
    document.querySelectorAll('.az-stat-v').forEach(function (el) {
      var last = el.textContent;
      new MutationObserver(function () {
        if (el.__bkAnimating) return;
        var now = el.textContent; if (now === last) return; last = now; animateCount(el);
      }).observe(el, { childList: true, characterData: true, subtree: true });
    });
  }
  if (!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchCounters);
    else watchCounters();
  }
})();

// --- Node Search / Accurate Token Filter / Real Anti-DPI Link ---
(function () {
  var search = document.getElementById('azNodeSearch');
  var chips = document.getElementById('azNodeChips');
  var grid = document.getElementById('nodesContainer');
  if (!search || !chips || !grid) return;
  var proto = '';

  function apply() {
    var q = (search.value || '').trim().toLowerCase();
    var items = [].slice.call(grid.querySelectorAll('.node-item-card'));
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
    grid.querySelectorAll('.node-group').forEach(function (grp) {
      var anyVisible = grp.querySelector('.node-item-card:not([hidden])') !== null;
      grp.hidden = !anyVisible;
    });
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
  document.querySelectorAll('.az-subtabs').forEach(function (tabs) {
    tabs.addEventListener('click', function (e) {
      var b = e.target.closest('.az-subtab'); if (!b) return;
      if (b.scrollIntoView) { try { b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } catch (_) {} }
    });
  });
  new MutationObserver(apply).observe(grid, { childList: true });

  document.getElementById('azNodeAntiDpi')?.addEventListener('click', function () {
    if (__bkXrayUrl) {
      var dl = __bkXrayUrl + (__bkXrayUrl.indexOf('?') >= 0 ? '&' : '?') + 'download=1';
      window.open(dl, '_blank');
      showToast('پروفایل Xray ضد فیلتر با Fragment واقعی باز شد', 'ok');
    } else {
      location.hash = '#/subs';
      showToast('ابتدا لینک اشتراک را از این صفحه دریافت کن', 'info');
    }
  });
})();

// --- 24h Traffic Chart (single bound pointer listener + proper Y scaling) ---
(function () {
  var svg = document.getElementById('azChartSvg');
  var empty = document.getElementById('azChartEmpty');
  var axis = document.getElementById('azChartAxis');
  if (!svg) return;
  var W = 720, H = 160, NS = 'http://www.w3.org/2000/svg';
  var fmt = function (b) { return bkFmtBytes(b); };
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
    tip.innerHTML = '<div dir="ltr">' + hh + '</div><div><b>' + fmt(p.down) + '</b> ↓ &nbsp; <b>' + fmt(p.up) + '</b> ↑</div>';
    var pxX = Math.max(60, Math.min(r.width - 60, rel * r.width));
    var svgY = Math.min(state.dlTop[idx], state.ulTop[idx]);
    var pxY = Math.max(12, Math.min(r.height - 16, (svgY / H) * r.height));
    tip.style.left = pxX + 'px';
    tip.style.top = pxY + 'px';
    tip.classList.add('on');
  });
  svg.addEventListener('pointerleave', function () {
    if (hoverLine) hoverLine.setAttribute('opacity', '0');
    if (tip) tip.classList.remove('on');
  });

  function render(series) {
    var rawPts = (series && Array.isArray(series.points)) ? series.points : [];
    // Never draw the incomplete current bucket as a drop to zero, and enforce ascending time order
    var pts = rawPts.filter(function (p) { return p && !p.open; }).slice().sort(function (a, b) { return (a.t || 0) - (b.t || 0); });
    if (pts.length < 2) { if (empty) empty.hidden = false; return; }
    var firstData = 0;
    for (var i = 0; i < pts.length; i++) {
      if ((pts[i].up || 0) + (pts[i].down || 0) > 0) { firstData = Math.max(0, i - 1); break; }
      firstData = i;
    }
    var view = pts.slice(firstData); if (view.length < 2) view = pts.slice(-2);
    var n = view.length, max = 1;
    for (var j = 0; j < n; j++) max = Math.max(max, (view[j].up || 0) + (view[j].down || 0));
    max *= 1.12;
    var stepX = W / Math.max(1, n - 1);
    var y = function (v) { return H - (v / max) * (H - 6) - 2; };
    var x = function (i) { return i * stepX; };
    var dlTop = [], ulTop = [];
    for (var k = 0; k < n; k++) { var d = view[k].down || 0, u = view[k].up || 0; dlTop.push(y(d)); ulTop.push(y(d + u)); }
    var areaPath = function (tops) {
      var p = 'M0,' + H; for (var a = 0; a < n; a++) p += ' L' + x(a).toFixed(2) + ',' + tops[a].toFixed(2);
      return p + ' L' + x(n - 1).toFixed(2) + ',' + H + ' Z';
    };
    var linePath = function (tops) {
      var p = ''; for (var a = 0; a < n; a++) p += (a ? ' L' : 'M') + x(a).toFixed(2) + ',' + tops[a].toFixed(2);
      return p;
    };
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var defs = el('defs', {});
    var gDl = el('linearGradient', { id: 'azGradDl', x1: '0', y1: '0', x2: '0', y2: '1' });
    gDl.appendChild(el('stop', { offset: '0%', 'stop-color': 'var(--accent)', 'stop-opacity': '0.34' }));
    gDl.appendChild(el('stop', { offset: '100%', 'stop-color': 'var(--accent)', 'stop-opacity': '0.01' }));
    var gUl = el('linearGradient', { id: 'azGradUl', x1: '0', y1: '0', x2: '0', y2: '1' });
    gUl.appendChild(el('stop', { offset: '0%', 'stop-color': 'var(--violet)', 'stop-opacity': '0.26' }));
    gUl.appendChild(el('stop', { offset: '100%', 'stop-color': 'var(--violet)', 'stop-opacity': '0.01' }));
    defs.appendChild(gDl); defs.appendChild(gUl);
    svg.appendChild(defs);
    [0.25, 0.5, 0.75].forEach(function (f) {
      svg.appendChild(el('line', { x1: 0, y1: (H * f).toFixed(1), x2: W, y2: (H * f).toFixed(1), stroke: 'var(--chart-grid)', 'stroke-dasharray': '4 4', 'stroke-width': '1', 'vector-effect': 'non-scaling-stroke' }));
    });
    svg.appendChild(el('path', { d: areaPath(ulTop), fill: 'url(#azGradUl)' }));
    svg.appendChild(el('path', { d: linePath(ulTop), fill: 'none', stroke: 'var(--violet)', 'stroke-width': '1.3', 'stroke-opacity': '0.85', 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round' }));
    svg.appendChild(el('path', { d: areaPath(dlTop), fill: 'url(#azGradDl)' }));
    svg.appendChild(el('path', { d: linePath(dlTop), fill: 'none', stroke: 'var(--accent)', 'stroke-width': '2', 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round' }));
    hoverLine = el('line', { x1: 0, y1: 0, x2: 0, y2: H, class: 'az-chart-hover', opacity: '0' });
    svg.appendChild(hoverLine);
    if (!tip) { tip = document.createElement('div'); tip.className = 'az-chart-tip'; svg.parentNode.appendChild(tip); }
    state = { view: view, n: n, x: x, dlTop: dlTop, ulTop: ulTop };
    if (axis) {
      axis.setAttribute('dir', 'ltr');
      axis.innerHTML = [0, Math.floor((n - 1) / 2), n - 1].map(function (i) {
        var d2 = new Date(view[i].t);
        return '<span dir="ltr">' + String(d2.getHours()).padStart(2, '0') + ':' + String(d2.getMinutes()).padStart(2, '0') + '</span>';
      }).join('');
    }
    var maxEl = document.getElementById('azChartMax');
    if (maxEl) maxEl.innerHTML = '<bdi dir="ltr">' + escapeHtml(fmt(max / 1.12) + ' / 5m') + '</bdi>';
    if (empty) empty.hidden = true;

    // Mirror full calm 24h chart with Y-axis units, X-axis timestamps & rounded strokes onto Home
    var hSvg = document.getElementById('azHomeChartSvg');
    var hEmpty = document.getElementById('azHomeChartEmpty');
    var hY = document.getElementById('azHomeChartY');
    var hX = document.getElementById('azHomeChartX');
    if (hSvg) {
      var HW = 640, HH = 180, hsx = HW / Math.max(1, n - 1);
      var hy = function (v) { return HH - (v / max) * (HH - 18) - 6; };
      var ha = '', hl = '';
      var hasAny = false;
      for (var m = 0; m < n; m++) {
        var tot = (view[m].down || 0) + (view[m].up || 0);
        if (tot > 0) hasAny = true;
        ha += (m === 0 ? 'M0,' + HH + ' L' : ' L') + (m * hsx).toFixed(1) + ',' + hy(tot).toFixed(1);
        hl += (m === 0 ? 'M' : ' L') + (m * hsx).toFixed(1) + ',' + hy(tot).toFixed(1);
      }
      ha += ' L' + ((n - 1) * hsx).toFixed(1) + ',' + HH + ' Z';
      var gridSvg = [0.25, 0.5, 0.75].map(function (f) {
        return '<line x1="0" y1="' + (HH * f).toFixed(1) + '" x2="' + HW + '" y2="' + (HH * f).toFixed(1) + '" stroke="var(--chart-grid)" stroke-dasharray="4 5" stroke-width="1" vector-effect="non-scaling-stroke"/>';
      }).join('');
      hSvg.innerHTML = '<defs>' +
          '<linearGradient id="azHomeGrad" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0%" stop-color="var(--accent)" stop-opacity="0.34"/>' +
            '<stop offset="60%" stop-color="var(--accent-2)" stop-opacity="0.14"/>' +
            '<stop offset="100%" stop-color="var(--accent-2)" stop-opacity="0.01"/>' +
          '</linearGradient>' +
          '<linearGradient id="azHomeStroke" x1="0" y1="0" x2="1" y2="0">' +
            '<stop offset="0%" stop-color="var(--accent)"/>' +
            '<stop offset="100%" stop-color="var(--accent-2)"/>' +
          '</linearGradient>' +
        '</defs>' +
        gridSvg +
        '<path d="' + ha + '" fill="url(#azHomeGrad)"/>' +
        '<path d="' + hl + '" fill="none" stroke="url(#azHomeStroke)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>' +
        '<line id="azHomeHoverLine" x1="0" y1="0" x2="0" y2="' + HH + '" class="az-chart-hover" opacity="0"/>';
      if (hY) {
        var topVal = max / 1.12;
        hY.innerHTML = '<span dir="ltr">' + fmt(topVal) + '</span><span dir="ltr">' + fmt(topVal / 2) + '</span><span>0</span>';
      }
      if (hX) {
        hX.setAttribute('dir', 'ltr');
        var idxs = [0, Math.floor((n - 1) * 0.33), Math.floor((n - 1) * 0.66), n - 1];
        hX.innerHTML = idxs.map(function (ii) {
          var d3 = new Date(view[ii].t);
          return '<span dir="ltr">' + String(d3.getHours()).padStart(2, '0') + ':' + String(d3.getMinutes()).padStart(2, '0') + '</span>';
        }).join('');
      }
      if (!hSvg.dataset.tipWired) {
        hSvg.dataset.tipWired = '1';
        var hTip = document.createElement('div');
        hTip.className = 'az-chart-tip';
        hSvg.parentNode.appendChild(hTip);
        hSvg.addEventListener('pointermove', function (ev) {
          var st = hSvg.__azState; if (!st) return;
          var r = hSvg.getBoundingClientRect(); if (!r.width || !r.height) return;
          var rel = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));
          var idx = Math.max(0, Math.min(st.n - 1, Math.round(rel * (st.n - 1))));
          var p = st.view[idx];
          var hlEl = hSvg.querySelector('#azHomeHoverLine');
          if (hlEl) { hlEl.setAttribute('x1', (idx * st.hsx).toFixed(1)); hlEl.setAttribute('x2', (idx * st.hsx).toFixed(1)); hlEl.setAttribute('opacity', '1'); }
          var dt = new Date(p.t);
          var hh = faNum(String(dt.getHours()).padStart(2, '0') + ':' + String(dt.getMinutes()).padStart(2, '0'));
          hTip.innerHTML = '<div>' + hh + '</div><div><b dir="ltr">' + fmt(p.down || 0) + '</b> دانلود · <b dir="ltr">' + fmt(p.up || 0) + '</b> آپلود</div>';
          hTip.style.left = Math.max(76, Math.min(r.width - 76, rel * r.width)) + 'px';
          hTip.style.top = '28px';
          hTip.classList.add('on');
        });
        hSvg.addEventListener('pointerleave', function () {
          var hlEl = hSvg.querySelector('#azHomeHoverLine');
          if (hlEl) hlEl.setAttribute('opacity', '0');
          hTip.classList.remove('on');
        });
      }
      hSvg.__azState = { view: view, n: n, hsx: hsx };
      if (hEmpty) hEmpty.hidden = hasAny;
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
    var tested = (results || []).filter(function (r) { return !r.skipped; });
    if (!tested.length) return null; // Never show 100 / healthy when no config test has run!
    var s = 100, w = (d.warnings || []).length;
    s -= Math.min(48, w * 12);
    var eng = (d.checks && d.checks.engines) || {};
    if (!eng.singbox) s -= 20;
    if (!eng.modernSingBox) s -= 8;
    if (d.checks && d.checks.host && d.checks.host.local) s -= 10;
    if (d.checks && d.checks.cert && d.checks.cert.daysLeft <= 7) s -= 6;
    s = Math.max(0, Math.min(100, s));
    var ok = tested.filter(function (r) { return r.ok; }).length;
    s = Math.round(s * 0.6 + (ok / tested.length) * 40);
    return Math.max(0, Math.min(100, s));
  }
  function paintScore(score) {
    var ring = $('azhRing'), num = $('azhScoreNum'), lbl = $('azhScoreLbl'), exp = $('azhExplain');
    var card = $('azhScoreCard') || document.querySelector('.azh-score');
    var navH = $('azNavHealth');
    if (score == null) {
      azSetText('azhScoreNum', '—');
      if (lbl) lbl.textContent = 'تست‌نشده';
      if (exp) exp.textContent = 'هنوز تستی انجام نشده است. با «تست همه» شروع کنید تا امتیاز کیفیت محاسبه شود.';
      if (ring) { ring.style.strokeDasharray = '326.73'; ring.style.strokeDashoffset = '326.73'; }
      if (card) { card.classList.add('is-untested'); card.classList.remove('is-warn', 'is-bad'); }
      if (navH) { navH.hidden = true; navH.textContent = ''; }
      return;
    }
    if (num) num.textContent = faNum(score);
    if (lbl) lbl.textContent = score >= 80 ? 'سالم' : (score >= 55 ? 'نیاز به توجه' : 'دارای خطا');
    if (exp) exp.textContent = '۶۰٪ از سلامت سرور و هشدارها + ۴۰٪ از نتیجه تست واقعی کانفیگ‌ها.';
    if (ring) {
      var C = 2 * Math.PI * 52;
      ring.style.strokeDasharray = C.toFixed(2);
      ring.style.strokeDashoffset = (C * (1 - score / 100)).toFixed(2);
    }
    if (card) {
      card.classList.remove('is-untested');
      card.classList.toggle('is-warn', score < 80 && score >= 55);
      card.classList.toggle('is-bad', score < 55);
    }
    if (navH) { navH.hidden = false; navH.textContent = faNum(score); }
  }
  function fact(label, value, tone, ltr) {
    return '<div class="azh-fact"' + (tone ? ' data-tone="' + tone + '"' : '') + '>' +
      '<span class="azh-fact-k">' + escapeHtml(label) + '</span>' +
      '<b class="azh-fact-v"' + (ltr ? ' dir="ltr"' : '') + '>' + escapeHtml(value) + '</b></div>';
  }
  function renderFacts(d) {
    var box = $('azhFacts'); if (!box || !d) return;
    var c = d.checks || {}, eng = c.engines || {}, q = d.quality || {}, cert = c.cert;
    var sbTxt = eng.singbox ? (eng.singboxVersion && eng.singboxVersion !== '?' ? ('v' + eng.singboxVersion) : 'نامشخص') : 'اجرا نشده';
    var xrTxt = eng.xray ? (eng.xrayVersion && eng.xrayVersion !== '?' ? ('v' + eng.xrayVersion) : 'نامشخص') : 'غیرفعال';
    var html = '';
    html += fact('هسته sing-box', sbTxt, eng.singbox ? (eng.singboxVersion ? 'ok' : 'warn') : 'bad', sbTxt.startsWith('v'));
    html += fact('هسته Xray', xrTxt, eng.xray ? (eng.xrayVersion ? 'ok' : 'warn') : 'idle', xrTxt.startsWith('v'));
    html += fact('کانفیگ‌های خروجی', faNum(q.total || 0) + ' (' + faNum(q.reality || 0) + ' Reality)', 'ok');
    html += fact('نقاط Reality', faNum((d.reality || []).length), 'ok');
    html += fact('DNS سرور', c.dns && c.dns.system && c.dns.system.ok ? (faNum(c.dns.system.ms) + ' ms') : 'نامشخص', c.dns && c.dns.system && c.dns.system.ok ? 'ok' : 'bad', !!(c.dns && c.dns.system && c.dns.system.ok));
    if (cert) html += fact('گواهی TLS', faNum(cert.daysLeft) + ' روز مانده', cert.daysLeft <= 7 ? 'warn' : 'ok');
    else html += fact('پورت عمومی', faNum(c.publicPort || 'نامشخص'), 'idle', true);
    box.innerHTML = html;
  }
  function renderSystem(sys) {
    var box = $('azhSystem'); if (!box || !sys) return;
    var pct = sys.mem ? Math.min(100, Math.max(0, sys.mem.pct || 0)) : 0;
    var memTone = pct >= 85 ? 'bad' : (pct >= 70 ? 'warn' : 'ok');
    var loads = Array.isArray(sys.loadAvg) ? sys.loadAvg : (Array.isArray(sys.load) ? sys.load : []);
    var loadTxt = loads.length ? (' · بار پردازنده: ' + faNum(Number(loads[0] || 0).toFixed(2))) : '';
    box.innerHTML =
      '<div class="az-sys-card">' +
        '<div class="az-sys-top"><span>مصرف رم سرور</span><b>' + faNum(pct) + '٪</b></div>' +
        '<div class="az-sys-bar ' + memTone + '"><i style="width:' + pct + '%"></i></div>' +
        '<small dir="rtl"><bdi dir="ltr">' + bkFmtBytes(sys.mem ? sys.mem.used : 0) + '</bdi> از <bdi dir="ltr">' + bkFmtBytes(sys.mem ? sys.mem.total : 0) + '</bdi></small>' +
      '</div>' +
      '<div class="az-sys-card">' +
        '<div class="az-sys-top"><span>پردازنده و حافظه پنل</span><b>' + faNum(sys.cpuCount || 1) + ' هسته</b></div>' +
        '<small dir="rtl">حافظه فعال: <bdi dir="ltr">' + bkFmtBytes(sys.proc ? sys.proc.heapUsed : 0) + '</bdi> · کل: <bdi dir="ltr">' + bkFmtBytes(sys.proc ? sys.proc.rss : 0) + '</bdi>' + loadTxt + '</small>' +
      '</div>' +
      '<div class="az-sys-card">' +
        '<div class="az-sys-top"><span>محیط اجرا</span><b dir="ltr">' + escapeHtml(sys.nodeVersion || 'نامشخص') + '</b></div>' +
        '<small dir="rtl"><span dir="ltr">' + escapeHtml((sys.platform || '') + ' / ' + (sys.arch || '')) + '</span> · آپ‌تایم: ' + bkFmtUptime(sys.uptimeSec) + '</small>' +
      '</div>';
  }
  function renderWarnings(d) {
    var box = $('azhWarn'); if (!box) return;
    var list = (d && d.warnings) || [], advice = (d && d.advisories) || [];
    if (!list.length && !advice.length) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    var html = '';
    if (list.length) html += '<div class="azh-warn-head"><b>' + faNum(list.length) + ' مورد نیازمند توجه</b></div><ul>' + list.map(function (w) { return '<li>' + escapeHtml(w) + '</li>'; }).join('') + '</ul>';
    if (advice.length) html += '<div class="azh-advice-head">پیشنهاد بهینه‌سازی</div><ul class="azh-advice">' + advice.map(function (w) { return '<li>' + escapeHtml(w) + '</li>'; }).join('') + '</ul>';
    box.classList.toggle('is-advice-only', !list.length);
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
    box.innerHTML = '<div class="azh-errors-head"><b>آخرین خطاهای موتورها</b><small>خطوط ری‌لود عادی و پروب‌های لغوشده فیلتر شده‌اند</small></div>' +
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
      var ms = ok ? faNum(r.ms) + ' ms' : '—';
      var tone = skip ? 'idle' : (ok ? (r.ms < 400 ? 'ok' : r.ms < 900 ? 'warn' : 'bad') : 'bad');
      var badge = skip
        ? '<span class="azh-state skip" title="' + escapeHtml(r.error || '') + '">رد شده</span>'
        : (ok ? '<span class="azh-state ok">متصل</span>' : '<span class="azh-state bad" title="' + escapeHtml(r.error || '') + '">' + escapeHtml(String(r.error || 'ناموفق').slice(0, 42)) + '</span>');
      return '<tr class="' + ((!ok && !skip) ? 'is-bad' : '') + '">' +
        '<td class="azh-name" title="' + escapeHtml(r.name) + '">' + escapeHtml(String(r.name || '').replace(/^.*?-\s*/, '')) + '</td>' +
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
  var lastLogLines = [], logLevel = 'all', logsPaused = false;
  function paintLogs() {
    var box = $('azLogBox'); if (!box) return;
    azSetText('azLogTitle', state.logEngine === 'xray' ? 'xray.log' : 'sing-box.log');
    if (!lastLogLines.length) {
      box.textContent = 'فایل لاگ ' + state.logEngine + ' خالی است یا هنوز ایجاد نشده.';
      return;
    }
    var qLog = (document.getElementById('azLogSearch')?.value || '').trim().toLowerCase();
    var filtered = lastLogLines.filter(function (line) {
      if (qLog && String(line).toLowerCase().indexOf(qLog) < 0) return false;
      if (logLevel === 'err') return /FATAL|ERROR|panic|failed/i.test(line) && !isBenignLogLine(line);
      if (logLevel === 'warn') return /WARN|FATAL|ERROR|panic|failed/i.test(line) && !isBenignLogLine(line);
      return true;
    });
    if (!filtered.length) { box.textContent = 'موردی با این فیلتر پیدا نشد.'; return; }
    box.innerHTML = filtered.map(function (line) {
      var cls = (!isBenignLogLine(line) && /FATAL|ERROR|panic|failed/i.test(line)) ? 'err' : ((!isBenignLogLine(line) && /WARN/i.test(line)) ? 'warn' : (/INFO/i.test(line) ? 'info' : ''));
      return cls ? '<span class="' + cls + '">' + escapeHtml(line) + '</span>' : escapeHtml(line);
    }).join('\n');
    if (!logsPaused) box.scrollTop = box.scrollHeight;
  }
  async function loadLogs(force) {
    if (logsPaused && !force) return;
    var box = $('azLogBox'); if (!box) return;
    try {
      var d = await bkFetchJson(API_ROOT + '/api/logs?lines=180');
      var rec = d && d[state.logEngine];
      lastLogLines = (rec && rec.exists && Array.isArray(rec.lines)) ? rec.lines : [];
      paintLogs();
    } catch (err) { box.textContent = 'خطا در خواندن لاگ: ' + (err.message || ''); }
  }
  $('azLogSearch')?.addEventListener('input', paintLogs);
  $('azLogPause')?.addEventListener('click', function () {
    logsPaused = !logsPaused;
    this.setAttribute('aria-pressed', logsPaused ? 'true' : 'false');
    this.textContent = logsPaused ? 'ادامه زنده' : 'توقف زنده';
    showToast(logsPaused ? 'به‌روزرسانی زنده لاگ متوقف شد.' : 'به‌روزرسانی زنده لاگ ادامه یافت.', 'info');
    if (!logsPaused) loadLogs(true);
  });
  $('azLogLevel')?.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-lvl]'); if (!b) return;
    logLevel = b.getAttribute('data-lvl') || 'all';
    document.querySelectorAll('#azLogLevel button').forEach(function (x) { x.classList.toggle('on', x === b); });
    paintLogs();
  });
  $('azLogCopy')?.addEventListener('click', function () {
    if (!lastLogLines.length) { showToast('لاگی برای کپی نیست', 'warn'); return; }
    copyTextToClipboard(lastLogLines.join('\n'), 'لاگ ' + state.logEngine + ' کپی شد');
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
      var sc = scoreOf(d, state.results);
      renderFacts(d); renderWarnings(d); renderEngineErrors(d); paintScore(sc);
      if (sc == null) pill(true, 'تست‌نشده');
      else pill(!!d.ok && sc >= 80, sc >= 80 ? 'سالم' : 'نیاز به توجه');
    } catch (_) { pill(false, 'اتصال به سرور برقرار نشد'); paintScore(0); }
    loadSystem();
  }
  async function runTests() {
    if (state.busy) return; state.busy = true;
    var btn = $('azhRun'); if (btn) { btn.disabled = true; btn.classList.add('is-loading'); }
    var body = $('azhRows'); if (body) body.innerHTML = '<tr><td colspan="4" class="azh-empty"><span class="az-skel"></span> در حال تست واقعی کانفیگ‌ها…</td></tr>';
    try {
      var d = await bkFetchJson(API + '/test', { method: 'POST', body: {} });
      state.results = d.results || []; state.at = d.at || Date.now();
      renderRows(state.results); renderFoot(); paintScore(scoreOf(state.data, state.results));
      var tested = state.results.filter(function (x) { return !x.skipped; });
      var ok = tested.filter(function (x) { return x.ok; }).length;
      showToast(faNum(ok) + ' از ' + faNum(tested.length) + ' کانفیگ متصل شد', ok === tested.length && tested.length > 0 ? 'ok' : 'warn');
      if (window.__bkReloadGate) window.__bkReloadGate();
    } catch (err) {
      if (body) body.innerHTML = '<tr><td colspan="4" class="azh-empty">تست انجام نشد؛ دوباره تلاش کن.</td></tr>';
      showToast(err.message || 'تست کانفیگ‌ها ناموفق بود', 'bad');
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
  $('azLogRefresh')?.addEventListener('click', function () { loadLogs(true); });
  window.addEventListener('hashchange', function () { if (/health|quality|status|logs/.test(window.location.hash)) { load(); loadLogs(); } });
  (function schedule() {
    setTimeout(async function () {
      if ($('viewHealth').classList.contains('active') && document.visibilityState === 'visible') { await load(); if (!logsPaused) await loadLogs(); }
      schedule();
    }, 30000);
  })();
  load();
})();
