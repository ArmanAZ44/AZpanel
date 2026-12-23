'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');

const az = require('../index.js');

function tmpDataDir(prefix = 'az-test-') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function httpRequest(port, method, reqPath, opts = {}) {
  return new Promise((resolve, reject) => {
    const r = http.request(
      { host: '127.0.0.1', port, method, path: reqPath, headers: opts.headers || {} },
      (res) => {
        let body = '';
        res.on('data', (chunk) => { body += chunk; });
        res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body }));
      }
    );
    r.on('error', reject);
    if (opts.body) r.write(opts.body);
    r.end();
  });
}

test('BkCalendar validates Jalali month lengths and leap years accurately', () => {
  assert.equal(az.BkCalendar.isLeapYear(1403), true);
  assert.equal(az.BkCalendar.isLeapYear(1405), false);
  assert.equal(az.BkCalendar.monthLength(1403, 12), 30);
  assert.equal(az.BkCalendar.monthLength(1405, 12), 29);
  assert.equal(az.BkCalendar.monthLength(1405, 6), 31);
  assert.equal(az.BkCalendar.monthLength(1405, 7), 30);

  assert.equal(az.BkCalendar.parseIso('1405/12/30'), null);
  assert.equal(az.BkCalendar.parseIso('1405/07/31'), null);
  assert.ok(az.BkCalendar.parseIso('1403/12/30') instanceof Date);
  assert.ok(az.BkCalendar.parseIso('1405/06/31') instanceof Date);
  assert.ok(az.BkCalendar.parseIso('۱۴۰۵/۰۶/۳۱') instanceof Date);
});

test('BkSettings honors REALITY_TARGETS and uses verified default targets', () => {
  const prev = process.env.REALITY_TARGETS;
  try {
    delete process.env.REALITY_TARGETS;
    const def = az.BkSettings.defaults(az.BK_CONFIG).protocols.reality.targets;
    assert.ok(def.length === 4);
    assert.equal(def.includes('www.bing.com'), false);
    assert.equal(def.includes('www.apple.com'), true);

    process.env.REALITY_TARGETS = 'www.cloudflare.com,www.amazon.com,www.microsoft.com';
    const custom = az.BkSettings.defaults(az.BK_CONFIG).protocols.reality.targets;
    assert.deepEqual(custom, ['www.cloudflare.com', 'www.amazon.com', 'www.microsoft.com']);
  } finally {
    if (prev === undefined) delete process.env.REALITY_TARGETS;
    else process.env.REALITY_TARGETS = prev;
  }
});

test('BkSafeHeaderValue encodes UTF-8 safely without CRLF', () => {
  assert.equal(az.bkSafeHeaderValue('AZ Panel'), 'AZ Panel');
  const encoded = az.bkSafeHeaderValue('AZ · علی\r\nInjected: bad');
  assert.ok(encoded.startsWith('base64:'));
  assert.equal(encoded.includes('\r'), false);
  assert.equal(encoded.includes('\n'), false);
});

test('BkQr generates valid SVG offline', () => {
  const svg = az.BkQr.toSvg('https://example.com/sub/test-token', 200);
  assert.ok(svg && svg.startsWith('<svg') && svg.endsWith('</svg>'));
  assert.ok(svg.includes('viewBox='));
});

test('bkMigrateSingBoxConfig handles 1.11, 1.12, and 1.14 schemas', () => {
  const baseCfg = () => ({
    inbounds: [{ type: 'vless', tag: 'in', sniff: true, sniff_override_destination: true, domain_strategy: 'prefer_ipv4' }],
    outbounds: [{ type: 'direct', tag: 'direct', domain_strategy: 'prefer_ipv4' }],
    route: { final: 'direct' }
  });

  const c11 = az.bkMigrateSingBoxConfig(baseCfg(), '1.11.15');
  assert.equal(typeof c11.dns.servers[0].address, 'string');
  assert.equal(c11.route.default_domain_resolver, undefined);

  const c14 = az.bkMigrateSingBoxConfig(baseCfg(), '1.14.4');
  assert.equal(c14.dns.servers[0].type, 'local');
  assert.equal(c14.dns.independent_cache, undefined);
  assert.equal(c14.inbounds[0].sniff, undefined);
  assert.equal(c14.outbounds[0].domain_strategy, undefined);
  assert.equal(c14.route.rules[0].action, 'sniff');
  assert.deepEqual(c14.route.default_domain_resolver, { server: 'bk-dns-local' });
});

test('bkProbeSniTarget blocks loopback and private addresses', async () => {
  for (const host of ['127.0.0.1', '169.254.169.254', '10.0.0.1', '192.168.1.1']) {
    const res = await az.bkProbeSniTarget(host, 443, 500);
    assert.equal(res.ok, false);
    assert.match(res.error, /private\/local|invalid/i);
  }
});

test('LinkGenerator emits valid encrypted IPv4/IPv6 configs, Clash YAML, Sing-box JSON, and Xray JSON', () => {
  const dir = tmpDataDir('az-lg-');
  try {
    const cfg = JSON.parse(JSON.stringify(az.BK_CONFIG));
    cfg.domain = '2001:db8::1';
    cfg.publicPort = 443;
    cfg.xhttpPort = 12345;
    cfg.paths = { dataDir: dir, certPath: path.join(dir, 'none.pem'), keyPath: path.join(dir, 'none.pem') };
    az.BkSettings.init(dir, cfg);

    const state = {
      uuid: '11111111-2222-4333-8444-555555555555',
      realityPublicKey: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQ',
      realityPrivateKey: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQ',
      realityShortIds: ['a1b2c3d4', 'b2c3d4e5', 'c3d4e5f6', 'd4e5f607'],
      realityShortId: 'a1b2c3d4'
    };

    const lg = new az.LinkGenerator(cfg, state, '2001:db8::1');
    const nodes = lg.getAllNodes({ compat: 'full', allowLocalHostLinks: true });
    assert.ok(nodes.length >= 10);
    assert.ok(nodes.some((n) => n.type === 'VLESS-REALITY'));
    assert.ok(nodes.some((n) => n.type === 'VLESS-XHTTP-TLS'));
    for (const n of nodes) {
      if (n.uri.startsWith('vless://') || n.uri.startsWith('trojan://')) {
        assert.ok(n.uri.includes('[2001:db8::1]'), `Expected bracketed IPv6 in ${n.uri}`);
      }
    }

    const clash = lg.buildClashMetaYaml(nodes);
    assert.ok(clash.includes('proxies:') && clash.includes('proxy-groups:') && clash.includes('rules:'));

    const sb = JSON.parse(lg.buildSingBoxClientJson(nodes));
    assert.ok(Array.isArray(sb.outbounds) && sb.dns && sb.route);

    const xr = JSON.parse(lg.buildXrayClientJson(nodes));
    assert.ok(Array.isArray(xr.outbounds) && xr.routing && Array.isArray(xr.routing.rules));
    // Default tuning has no block rules, so deprecated blackhole outbound should not be emitted.
    assert.equal(xr.outbounds.some((o) => o.protocol === 'blackhole'), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('HTTP panel auth, owner protections, Jalali API validation, and security guards', async () => {
  const dir = tmpDataDir('az-http-');
  const prevPw = process.env.PANEL_PASSWORD;
  process.env.PANEL_PASSWORD = 'UnitTestPassword123!';
  let server = null;
  try {
    const cfg = JSON.parse(JSON.stringify(az.BK_CONFIG));
    cfg.publicPort = 0;
    cfg.panelPath = 'az';
    cfg.allowLocalHostLinks = true;
    cfg.xhttpPort = 49999;
    cfg.paths = {
      dataDir: dir,
      stateFile: path.join(dir, 'state.json'),
      certDir: path.join(dir, 'cert'),
      certPath: path.join(dir, 'cert', 'cert.pem'),
      keyPath: path.join(dir, 'cert', 'key.pem'),
      singboxLog: path.join(dir, 'sing-box.log'),
      xrayLog: path.join(dir, 'xray.log')
    };

    az.BkTraffic.init(dir);
    az.BkSettings.init(dir, cfg);
    az.BkUsers.init(dir);
    const ownerUuid = '11111111-2222-4333-8444-555555555555';
    const owner = az.BkUsers.ensureOwner(ownerUuid);
    const stateManager = {
      paths: cfg.paths,
      state: {
        uuid: ownerUuid,
        realityPublicKey: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQ',
        realityPrivateKey: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQ',
        realityShortIds: ['a1b2c3d4', 'b2c3d4e5', 'c3d4e5f6', 'd4e5f607'],
        realityShortId: 'a1b2c3d4',
        publicHost: '127.0.0.1'
      },
      save() {},
      setLinks() {}
    };

    const panel = az.createHttpPanel(cfg, stateManager, () => ({ singbox: true, xray: true, argo: false }), () => '127.0.0.1');
    server = panel.server;
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const port = server.address().port;

    // Login
    const login = await httpRequest(port, 'POST', '/az/login', {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'password=' + encodeURIComponent('UnitTestPassword123!')
    });
    assert.equal(login.status, 302);
    const cookie = (login.headers['set-cookie'] || [])[0].split(';')[0];

    // Admin /health exposes tokens & system; ?token=<subToken> must NOT
    const hAdmin = JSON.parse((await httpRequest(port, 'GET', '/health', { headers: { Cookie: cookie } })).body);
    assert.ok(hAdmin.subToken && hAdmin.ownerToken && hAdmin.system);
    const hSub = JSON.parse((await httpRequest(port, 'GET', '/health?token=' + encodeURIComponent(hAdmin.subToken))).body);
    assert.equal(hSub.subToken, undefined);
    assert.equal(hSub.ownerToken, undefined);
    assert.equal(hSub.system, undefined);

    // Dead third-party endpoint removed
    assert.equal((await httpRequest(port, 'GET', '/api/latest-video')).status, 404);

    // Raw HTML asset source is not served via express.static
    assert.equal((await httpRequest(port, 'GET', '/az-assets/panel-index.html')).status, 404);

    // Invalid Jalali expiry dates are rejected with 400
    const bad1 = await httpRequest(port, 'POST', '/az/api/users/create', {
      headers: { Cookie: cookie, 'X-BK-Req': '1', 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Bad1', quotaGb: 5, expiry: '1405/12/30' })
    });
    assert.equal(bad1.status, 400);
    const bad2 = await httpRequest(port, 'POST', '/az/api/users/create', {
      headers: { Cookie: cookie, 'X-BK-Req': '1', 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Bad2', quotaGb: 5, expiry: '1405/07/31' })
    });
    assert.equal(bad2.status, 400);

    // extendDays=0 on unlimited owner must NOT expire the account
    const ext0 = await httpRequest(port, 'POST', '/az/api/users/update', {
      headers: { Cookie: cookie, 'X-BK-Req': '1', 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: owner.id, extendDays: 0 })
    });
    assert.equal(ext0.status, 200);
    const ext0Json = JSON.parse(ext0.body);
    assert.equal(ext0Json.user.expiresAt, 0);
    assert.equal(ext0Json.user.active, true);

    // Owner cannot be disabled, deleted, or rotated
    const dis = await httpRequest(port, 'POST', '/az/api/users/update', {
      headers: { Cookie: cookie, 'X-BK-Req': '1', 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: owner.id, enabled: false })
    });
    assert.equal(dis.status, 400);

    const rot = await httpRequest(port, 'POST', '/az/api/users/rotate', {
      headers: { Cookie: cookie, 'X-BK-Req': '1', 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: owner.id })
    });
    assert.equal(rot.status, 400);

    // CSV export neutralizes spreadsheet formula injection
    const csvUser = await httpRequest(port, 'POST', '/az/api/users/create', {
      headers: { Cookie: cookie, 'X-BK-Req': '1', 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: '=cmd|calc!A0', quotaGb: 10 })
    });
    assert.equal(csvUser.status, 200);
    const csvRes = await httpRequest(port, 'GET', '/az/api/users/export?format=csv', { headers: { Cookie: cookie } });
    assert.equal(csvRes.status, 200);
    assert.ok(csvRes.body.includes(`"'=cmd|calc!A0"`));

    // Preview portal uses admin QR endpoint instead of broken /sub/preview-token/qr
    const preview = await httpRequest(port, 'GET', '/az/sub-preview?brandName=AZPreview', { headers: { Cookie: cookie } });
    assert.equal(preview.status, 200);
    assert.ok(preview.body.includes('/az/api/qr'));
    assert.equal(preview.body.includes('/sub/preview-token/qr'), false);
  } finally {
    if (server) await new Promise((resolve) => server.close(resolve));
    if (prevPw === undefined) delete process.env.PANEL_PASSWORD;
    else process.env.PANEL_PASSWORD = prevPw;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
