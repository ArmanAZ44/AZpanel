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

test('HTTPUpgrade protocols are fully removed from defaults, links, settings and engine config', () => {
  const dir = tmpDataDir('az-nohu-');
  try {
    const cfg = JSON.parse(JSON.stringify(az.BK_CONFIG));
    cfg.domain = 'panel.example.com';
    cfg.publicPort = 26139;
    cfg.paths = { dataDir: dir, certPath: path.join(dir, 'none.pem'), keyPath: path.join(dir, 'none.pem'), singboxBin: path.join(dir, 'missing-sing-box') };
    az.BkSettings.init(dir, cfg);

    const defs = az.BkSettings.defaults(cfg);
    for (const k of ['vlessHttpUpgrade', 'vmessHttpUpgrade', 'trojanHttpUpgrade']) {
      assert.equal(k in defs.protocols.enable, false);
      assert.equal(k in defs.protocols.paths, false);
      assert.equal(k in cfg.enable, false);
    }

    // Legacy settings.json (old templates + HTTPUpgrade toggles) is migrated on load.
    fs.writeFileSync(path.join(dir, 'settings.json'), JSON.stringify({
      v: 1,
      branding: {
        subTitleTemplate: '{brand} · {user} | {remaining} · {days}',
        remarkTemplate: '{type} · {brand} · {user} | {remaining} · {days}'
      },
      protocols: { enable: { vlessHttpUpgrade: true, vmessHttpUpgrade: true, trojanHttpUpgrade: true } }
    }), 'utf8');
    az.BkSettings.init(dir, cfg);
    const branding = az.BkSettings.getBranding();
    assert.equal(branding.subTitleTemplate, '{BRAND} {USERNAME}👤 ({DATA}🔋)({TIME}📆)({STATUS})');
    assert.equal(branding.remarkTemplate, '{BRAND} {USERNAME}👤 ({DATA}🔋)({TIME}📆)({STATUS})');
    assert.equal('vlessHttpUpgrade' in az.BkSettings.getProtocols().enable, false);

    // The short 2.1.0 and 3.x/4.0.0 default templates are migrated too, while custom templates remain untouched.
    fs.writeFileSync(path.join(dir, 'settings.json'), JSON.stringify({
      v: 1,
      branding: {
        panelTagline: 'مدیریت حرفه‌ای، امن و بدون محدودیت',
        subTitleTemplate: '{flag} {brand} {user} | 📦 {remaining} | ⏳ {days}',
        remarkTemplate: '{flag} {brand} {user} | 📦 {remaining} | ⏳ {days} | {index}'
      }
    }), 'utf8');
    az.BkSettings.init(dir, cfg);
    assert.equal(az.BkSettings.getBranding().panelTagline, 'پنل اختصاصی');
    assert.equal(az.BkSettings.getBranding().subTitleTemplate, '{BRAND} {USERNAME}👤 ({DATA}🔋)({TIME}📆)({STATUS})');
    assert.equal(az.BkSettings.getBranding().remarkTemplate, '{BRAND} {USERNAME}👤 ({DATA}🔋)({TIME}📆)({STATUS})');

    fs.writeFileSync(path.join(dir, 'settings.json'), JSON.stringify({
      v: 1,
      branding: {
        panelTagline: 'My Custom Tagline',
        subTitleTemplate: 'Custom {user}',
        remarkTemplate: 'Custom {user} - {index}'
      }
    }), 'utf8');
    az.BkSettings.init(dir, cfg);
    assert.equal(az.BkSettings.getBranding().panelTagline, 'My Custom Tagline');
    assert.equal(az.BkSettings.getBranding().subTitleTemplate, 'Custom {user}');
    assert.equal(az.BkSettings.getBranding().remarkTemplate, 'Custom {user} - {index}');

    const state = {
      uuid: '11111111-2222-4333-8444-555555555555',
      realityPublicKey: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQ',
      realityPrivateKey: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQ',
      realityShortIds: ['a1b2c3d4', 'b2c3d4e5', 'c3d4e5f6', 'd4e5f607'],
      realityShortId: 'a1b2c3d4'
    };
    const lg = new az.LinkGenerator(cfg, state, 'panel.example.com');
    const nodes = lg.getAllNodes({ compat: 'full', allowLocalHostLinks: true });
    assert.ok(nodes.length > 0);
    for (const n of nodes) {
      assert.equal(/httpupgrade/i.test(String(n.type || '')), false);
      assert.equal(/httpupgrade/i.test(String(n.uri || '')), false);
      assert.equal(/httpupgrade/i.test(JSON.stringify(n.singboxOutbound || [])), false);
      assert.equal(/httpupgrade/i.test(JSON.stringify(n.clash || {})), false);
    }

    const engine = new az.SingBoxEngine(cfg, { state, save() {} }, {
      vlessWs: 34855, vlessWsTls: 33051, vmessWs: 34856, trojanGrpcTls: 34857,
      vlessGrpc: 42411, vlessGrpcTls: 37997, trojanWs: 35913, reality: 42412,
      realityExtra: [42607, 46123, 38187, 38188]
    });
    const built = engine.buildJsonConfig();
    assert.equal(/httpupgrade/i.test(JSON.stringify(built)), false);
    assert.equal(built.inbounds.some((ib) => /-hu-in$/.test(ib.tag)), false);

    assert.equal(az.bkParseCustomNode({ uri: 'vless://11111111-2222-4333-8444-555555555555@example.com:443?security=tls&type=httpupgrade&path=%2F#hu' }), null);
    assert.equal(az.bkParseCustomNode({ uri: 'trojan://pass@example.com:443?security=tls&type=httpupgrade#hu' }), null);
    const vmessUri = 'vmess://' + Buffer.from(JSON.stringify({ v: '2', ps: 'hu', add: 'example.com', port: '443', id: '11111111-2222-4333-8444-555555555555', net: 'httpupgrade', path: '/' })).toString('base64');
    assert.equal(az.bkParseCustomNode({ uri: vmessUri }), null);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Subscription and node names follow {BRAND} {USERNAME}👤 ({DATA}🔋)({TIME}📆)({STATUS}) template', () => {
  const dir = tmpDataDir('az-name-');
  const prevFlag = az.bkCurrentFlag();
  try {
    const cfg = JSON.parse(JSON.stringify(az.BK_CONFIG));
    cfg.domain = '127.0.0.1';
    cfg.paths = { dataDir: dir, certPath: path.join(dir, 'none.pem'), keyPath: path.join(dir, 'none.pem') };
    az.BkSettings.init(dir, cfg);
    az.bkSetServerLocation({ countryCode: 'DE', countryName: 'Germany', city: 'Frankfurt' });
    assert.equal(az.bkCountryFlag('DE'), '🇩🇪');
    assert.equal(az.bkCountryFlag('ir'), '🇮🇷');
    assert.equal(az.bkCountryFlag('bad'), '');
    assert.equal(az.bkNormalizeFlag('🇩🇪'), '🇩🇪');

    const unlimited = { name: 'Ali', quotaBytes: 0, usedUp: 0, usedDown: 0, expiresAt: 0, enabled: true, subName: '', nodePrefix: '' };
    assert.equal(az.bkSubTitle(unlimited), 'AZ Ali👤 (∞🔋)(∞📆)(✅)');

    const GIB = 1024 * 1024 * 1024;
    const DAY = 86400000;
    const limited = {
      name: 'Ali', quotaBytes: 50 * GIB, usedUp: 10 * GIB, usedDown: Math.round(27.5 * GIB),
      expiresAt: Date.now() + 20 * DAY - 60000, enabled: true, subName: '', nodePrefix: ''
    };
    const expectedLimited = 'AZ Ali👤 (12.5GB🔋)(20📆)(✅)';
    assert.equal(az.bkSubTitle(limited), expectedLimited);

    const inactive = {
      name: 'Ali', quotaBytes: 20 * GIB, usedUp: 10 * GIB, usedDown: 10 * GIB,
      expiresAt: Date.now() - DAY, enabled: true, subName: '', nodePrefix: ''
    };
    assert.equal(az.bkSubTitle(inactive), 'AZ Ali👤 (0GB🔋)(0📆)(❌)');

    const disabledWithData = {
      name: 'علی', quotaBytes: 20 * GIB, usedUp: 5 * GIB, usedDown: 5 * GIB,
      expiresAt: Date.now() + 10 * DAY - 60000, enabled: false, subName: '', nodePrefix: ''
    };
    assert.equal(az.bkSubTitle(disabledWithData), 'AZ علی👤 (10GB🔋)(10📆)(❌)');

    const state = {
      uuid: '11111111-2222-4333-8444-555555555555',
      realityPublicKey: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQ',
      realityPrivateKey: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQ',
      realityShortIds: ['a1b2c3d4', 'b2c3d4e5', 'c3d4e5f6', 'd4e5f607'],
      realityShortId: 'a1b2c3d4'
    };
    const lg = new az.LinkGenerator(cfg, state, '127.0.0.1');
    const raw = lg.getAllNodes({ compat: 'full', allowLocalHostLinks: true });
    const relabeled = az.bkLiveNodes(raw, limited);
    relabeled.forEach((n) => {
      assert.equal(n.name, expectedLimited);
      assert.equal(/reality|vless|vmess|trojan|xhttp|grpc|\bws\b|tls/i.test(n.name), false);
    });
    assert.ok(relabeled[0].uri.endsWith('#' + encodeURIComponent(expectedLimited)));

    const sb = JSON.parse(lg.buildSingBoxClientJson(relabeled));
    assert.ok(sb.outbounds.some((o) => o.tag === expectedLimited));
    assert.ok(sb.outbounds.some((o) => o.tag === expectedLimited + ' #2'));
    const clash = lg.buildClashMetaYaml(relabeled);
    assert.ok(clash.includes('name: "' + expectedLimited + '"'));

    const faUser = {
      name: 'علی', quotaBytes: 50 * GIB, usedUp: 10 * GIB, usedDown: Math.round(27.5 * GIB),
      expiresAt: Date.now() + 20 * DAY - 60000, enabled: true, subName: '', nodePrefix: ''
    };
    const faRelabeled = az.bkLiveNodes(raw, faUser);
    assert.equal(faRelabeled[0].name, 'AZ علی👤 (12.5GB🔋)(20📆)(✅)');
    assert.ok(faRelabeled[0].uri.endsWith('#' + encodeURIComponent('AZ علی👤 (12.5GB🔋)(20📆)(✅)')));
  } finally {
    az.bkSetServerLocation(prevFlag ? { flag: prevFlag } : null);
    fs.rmSync(dir, { recursive: true, force: true });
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

test('allocatePorts hands out unique ports and honors a shared exclusion set', async () => {
  const batch = await az.allocatePorts(40);
  assert.equal(batch.length, 40);
  assert.equal(new Set(batch).size, 40, 'allocatePorts returned a duplicate port');

  const reserved = new Set([1, 65535]);
  const first = await az.allocatePorts(5, { exclude: reserved });
  assert.equal(new Set(first).size, 5);
  for (const p of first) {
    assert.ok(Number.isInteger(p) && p > 0 && p < 65536, `invalid port ${p}`);
    assert.ok(reserved.has(p), `allocated port ${p} must be recorded in the shared reservation set`);
  }
  const second = await az.allocatePorts(5, { exclude: reserved });
  for (const p of second) {
    assert.equal(first.includes(p), false, `port ${p} was handed out twice across calls`);
  }
  assert.equal(reserved.size, 12);

  const single = await az.findFreePort(new Set());
  assert.ok(Number.isInteger(single) && single > 0);
});

test('bkDropDuplicateInboundPorts keeps the first inbound and drops later duplicates', () => {
  const inbounds = [
    { tag: 'vless-reality-in', listen_port: 42411 },
    { tag: 'vless-grpc-in', listen_port: 42411 },
    { tag: 'vless-shadowtls-detour', listen_port: 0 },
    { tag: 'vless-ws-in', listen_port: 34855 },
    { tag: 'trojan-grpc-tls-in', listen_port: 34855 }
  ];
  const out = az.bkDropDuplicateInboundPorts(inbounds);
  assert.deepEqual(out.map((ib) => ib.tag), ['vless-reality-in', 'vless-shadowtls-detour', 'vless-ws-in']);
});

test('SingBoxEngine never emits two inbounds on the same loopback port', () => {
  const dir = tmpDataDir('az-sb-');
  try {
    const cfg = JSON.parse(JSON.stringify(az.BK_CONFIG));
    cfg.domain = 'panel.example.com';
    cfg.publicPort = 26138;
    cfg.paths = {
      dataDir: dir,
      certPath: path.join(dir, 'cert.pem'),
      keyPath: path.join(dir, 'key.pem'),
      singboxBin: path.join(dir, 'missing-sing-box')
    };
    az.BkSettings.init(dir, cfg);
    az.BkUsers.init(dir);
    const ownerUuid = '11111111-2222-4333-8444-555555555555';
    az.BkUsers.ensureOwner(ownerUuid);

    const stateManager = {
      state: {
        uuid: ownerUuid,
        realityPublicKey: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQ',
        realityPrivateKey: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQ',
        realityShortIds: ['a1b2c3d4', 'b2c3d4e5', 'c3d4e5f6', 'd4e5f607'],
        realityShortId: 'a1b2c3d4',
        publicHost: 'panel.example.com'
      },
      save() {}
    };

    // Reproduce the production collision: reality and vless-grpc both on :42411.
    const ports = {
      vlessWs: 34855, vlessWsTls: 33051, vmessWs: 34856, trojanGrpcTls: 34857,
      vlessGrpc: 42411, vlessGrpcTls: 37997, trojanWs: 35913, reality: 42411,
      realityExtra: [42607, 46123, 38187, 38188]
    };
    const engine = new az.SingBoxEngine(cfg, stateManager, ports);
    const built = engine.buildJsonConfig();
    const used = built.inbounds.filter((ib) => ib.listen_port).map((ib) => ib.listen_port);
    assert.equal(new Set(used).size, used.length, `duplicate listen_port in config: ${used.join(',')}`);
    assert.ok(built.inbounds.some((ib) => ib.tag === 'vless-reality-in'));
    assert.equal(built.inbounds.some((ib) => ib.tag === 'vless-grpc-in'), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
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
    assert.ok(nodes.length >= 9);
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

    const panel = az.createHttpPanel(cfg, stateManager, () => ({ singbox: true, xray: true }), () => '127.0.0.1');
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

test('bkIsBenignEngineLog filters expected shutdown/probe noise without hiding real errors', () => {
  assert.equal(
    az.bkIsBenignEngineLog('2026/12/23 15:08:21.528325 [Error] transport/internet/splithttp: failed to serve HTTP for XHTTP > http: Server closed'),
    true
  );
  assert.equal(
    az.bkIsBenignEngineLog('+0000 2026-12-23 15:16:57 ERROR [1598448406 262ms] inbound/vless[vless-reality-in-2]: process connection from 127.0.0.1:46260: EOF'),
    true
  );
  assert.equal(
    az.bkIsBenignEngineLog('+0000 2026-12-23 15:16:57 ERROR [123 200ms] inbound/vless[vless-reality-in]: process connection from 127.0.0.1:50000: TLS handshake: REALITY: processed invalid connection'),
    true
  );
  assert.equal(az.bkIsBenignEngineLog('FATAL[0000] start service: bind: address already in use'), false);
  assert.equal(az.bkIsBenignEngineLog('ERROR inbound/vless[vless-reality-in]: authentication failed'), false);
  assert.equal(az.bkIsBenignEngineLog('2026/12/23 15:00:00 [Error] app/proxyman/inbound: failed to listen on port'), false);
});

test('XrayEngine.reload and SingBoxEngine.reload skip restart when config is unchanged', () => {
  const dir = tmpDataDir('az-reload-');
  try {
    const cfg = JSON.parse(JSON.stringify(az.BK_CONFIG));
    cfg.paths = {
      dataDir: dir,
      xrayBin: path.join(dir, 'xray'),
      xrayConfig: path.join(dir, 'xray.json'),
      singboxBin: path.join(dir, 'sing-box'),
      singboxConfig: path.join(dir, 'sing-box.json'),
      certPath: path.join(dir, 'cert.pem'),
      keyPath: path.join(dir, 'key.pem')
    };
    fs.writeFileSync(cfg.paths.xrayBin, 'stub');
    fs.writeFileSync(cfg.paths.singboxBin, 'stub');

    az.BkSettings.init(dir, cfg);
    const stateManager = { state: { uuid: '11111111-2222-4333-8444-555555555555' }, save() {} };

    let killed = 0;
    const xr = new az.XrayEngine(cfg, stateManager, { xhttp: 45123 });
    xr.running = () => true;
    xr.process = { kill() { killed++; } };
    fs.writeFileSync(cfg.paths.xrayConfig, JSON.stringify(xr.buildConfig(), null, 2), 'utf8');
    assert.equal(xr.reload(), true);
    assert.equal(killed, 0, 'Xray must not restart when config JSON is unchanged');

    let sbKilled = 0;
    const sb = new az.SingBoxEngine(cfg, stateManager, { vlessWs: 45124 });
    sb.running = () => true;
    sb.process = { kill() { sbKilled++; } };
    sb.generateRealityKeys = () => {};
    sb.validateAndSanitize = (c) => c;
    fs.writeFileSync(cfg.paths.singboxConfig, JSON.stringify(sb.buildJsonConfig(), null, 2), 'utf8');
    assert.equal(sb.reload(), true);
    assert.equal(sbKilled, 0, 'sing-box must not restart when config JSON is unchanged');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('bkTailErrors scopes errors after last startup marker and expanded benign filter keeps real errors', () => {
  const dir = tmpDataDir('az-tail-');
  try {
    const logPath = path.join(dir, 'sing-box.log');
    fs.writeFileSync(logPath, [
      'ERROR old-resolved-failure before restart',
      'INFO inbound/vless[vless-ws-in]: tcp server started at 127.0.0.1:20001',
      'ERROR inbound/vless[vless-ws-in]: process connection from 127.0.0.1:44444: connection reset by peer',
      'ERROR real-post-start-problem: invalid config field'
    ].join('\n'), 'utf8');

    const errs = az.bkTailErrors(logPath, 5);
    assert.deepEqual(errs, ['ERROR real-post-start-problem: invalid config field']);
    assert.equal(az.bkIsBenignEngineLog('ERROR inbound/vless[vless-ws-in]: process connection from 127.0.0.1:44444: broken pipe'), true);
    assert.equal(az.bkIsBenignEngineLog('ERROR inbound/vless[vless-ws-in]: no such file or directory'), false);
    assert.equal(az.bkIsBenignEngineLog('FATAL[0000] permission denied binding :443'), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Cloudflare Argo is completely removed and panel restart endpoint enforces auth, CSRF, and update mutex', async () => {
  const dir = tmpDataDir('az-noargo-');
  const prevPw = process.env.PANEL_PASSWORD;
  process.env.PANEL_PASSWORD = 'UnitTestPassword123!';
  let server = null;
  try {
    assert.equal('argo' in az.BK_CONFIG.enable, false);
    assert.equal('argo' in az.BK_CONFIG, false);
    assert.equal(az.ArgoTunnel, undefined);

    const cfg = JSON.parse(JSON.stringify(az.BK_CONFIG));
    cfg.publicPort = 0;
    cfg.panelPath = 'az';
    cfg.allowLocalHostLinks = true;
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
    assert.equal('argo' in az.BkSettings.get(), false);
    assert.equal('argo' in az.BkSettings.defaults(cfg), false);
    const ownerUuid = '11111111-2222-4333-8444-555555555555';
    az.BkUsers.ensureOwner(ownerUuid);
    const stateManager = {
      paths: cfg.paths,
      state: { uuid: ownerUuid, publicHost: '127.0.0.1' },
      save() {},
      setLinks() {}
    };

    let restartCalled = 0;
    const panel = az.createHttpPanel(
      cfg,
      stateManager,
      () => ({ singbox: true, xray: true }),
      () => '127.0.0.1',
      undefined,
      { restartPanel() { restartCalled++; } }
    );
    server = panel.server;
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const port = server.address().port;

    // Unauthenticated restart must be rejected
    const unauth = await httpRequest(port, 'POST', '/az/api/panel/restart', {
      headers: { 'X-BK-Req': '1' }
    });
    assert.equal(unauth.status, 401);

    const login = await httpRequest(port, 'POST', '/az/login', {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: 'password=' + encodeURIComponent('UnitTestPassword123!')
    });
    const cookie = (login.headers['set-cookie'] || [])[0].split(';')[0];

    // Argo API and cloudflared logs are gone
    assert.equal((await httpRequest(port, 'GET', '/az/api/argo', { headers: { Cookie: cookie } })).status, 404);
    assert.equal((await httpRequest(port, 'POST', '/az/api/argo/start', { headers: { Cookie: cookie, 'X-BK-Req': '1' } })).status, 404);
    const logs = JSON.parse((await httpRequest(port, 'GET', '/az/api/logs', { headers: { Cookie: cookie } })).body);
    assert.equal('cloudflared' in logs, false);
    const settingsRes = JSON.parse((await httpRequest(port, 'GET', '/az/api/settings', { headers: { Cookie: cookie } })).body);
    assert.equal('argo' in settingsRes.settings, false);

    // Resetting argo section is now invalid
    const badReset = await httpRequest(port, 'POST', '/az/api/settings/reset', {
      headers: { Cookie: cookie, 'X-BK-Req': '1', 'Content-Type': 'application/json' },
      body: JSON.stringify({ section: 'argo' })
    });
    assert.equal(badReset.status, 400);

    // Authenticated restart without CSRF header is blocked
    const noCsrf = await httpRequest(port, 'POST', '/az/api/panel/restart', { headers: { Cookie: cookie } });
    assert.equal(noCsrf.status, 403);

    // Valid restart triggers panelHooks.restartPanel after flushing response
    const okRes = await httpRequest(port, 'POST', '/az/api/panel/restart', {
      headers: { Cookie: cookie, 'X-BK-Req': '1', 'Content-Type': 'application/json' },
      body: '{}'
    });
    assert.equal(okRes.status, 200);
    assert.deepEqual(JSON.parse(okRes.body), { ok: true, restarting: true });
    await new Promise((r) => setTimeout(r, 450));
    assert.equal(restartCalled, 1);

    // Top-bar restart button is present beside theme button and Argo UI markup is gone
    const html = (await httpRequest(port, 'GET', '/az/', { headers: { Cookie: cookie } })).body;
    assert.ok(html.includes('id="azRestartPanelBtn"'));
    assert.ok(html.includes('id="azThemeBtn"'));
    assert.equal(html.includes('data-ptab="argo"'), false);
    assert.equal(html.includes('pgArgoChipBtn'), false);
    assert.equal(html.includes('data-log="cloudflared"'), false);
  } finally {
    if (server) await new Promise((resolve) => server.close(resolve));
    if (prevPw === undefined) delete process.env.PANEL_PASSWORD;
    else process.env.PANEL_PASSWORD = prevPw;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Configs and subscription links follow accessed public IP/domain instead of stale saved domain', async () => {
  const dir = tmpDataDir('az-host-');
  const prevPw = process.env.PANEL_PASSWORD;
  const prevDom = process.env.DOMAIN;
  const prevSbDom = process.env.SB_DOMAIN;
  const prevForce = process.env.FORCE_HOST;
  process.env.PANEL_PASSWORD = 'UnitTestPassword123!';
  delete process.env.DOMAIN;
  delete process.env.SB_DOMAIN;
  delete process.env.FORCE_HOST;
  let server = null;
  try {
    const cfg = JSON.parse(JSON.stringify(az.BK_CONFIG));
    cfg.publicPort = 8080;
    cfg.panelPath = 'az';
    cfg.domain = '';
    cfg.forceHost = '';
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
    let savedCount = 0;
    const stateManager = {
      paths: cfg.paths,
      state: {
        uuid: ownerUuid,
        realityPublicKey: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQ',
        realityPrivateKey: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQ',
        realityShortIds: ['a1b2c3d4', 'b2c3d4e5', 'c3d4e5f6', 'd4e5f607'],
        realityShortId: 'a1b2c3d4',
        publicHost: 'expired.example.com'
      },
      save() { savedCount++; },
      setLinks() {}
    };

    const panel = az.createHttpPanel(cfg, stateManager, () => ({ singbox: true, xray: true }), () => 'expired.example.com');
    server = panel.server;
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const port = server.address().port;

    // Unauthenticated subscriber hitting via public IP gets configs/sub with that IP, without overwriting state.publicHost
    const subIp = await httpRequest(port, 'GET', `/sub/${owner.token}/raw`, { headers: { Host: '203.0.113.10:8080' } });
    assert.equal(subIp.status, 200);
    assert.ok(subIp.body.includes('203.0.113.10'), 'Raw sub should use accessed IP');
    assert.equal(subIp.body.includes('expired.example.com'), false, 'Raw sub must not stick to expired domain');
    assert.equal(subIp.headers['profile-web-page-url'], `http://203.0.113.10:8080/u/${owner.token}`);
    assert.equal(stateManager.state.publicHost, 'expired.example.com', 'Unauthenticated sub fetch must not mutate saved publicHost');

    // Admin login & access via public IP updates state.publicHost and all endpoints
    const login = await httpRequest(port, 'POST', '/az/login', {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Host: '203.0.113.10:8080' },
      body: 'password=' + encodeURIComponent('UnitTestPassword123!')
    });
    const cookie = (login.headers['set-cookie'] || [])[0].split(';')[0];

    const hIp = JSON.parse((await httpRequest(port, 'GET', '/health', {
      headers: { Cookie: cookie, Host: '203.0.113.10:8080' }
    })).body);
    assert.equal(hIp.host, '203.0.113.10');
    assert.equal(hIp.domain, '');
    assert.equal(stateManager.state.publicHost, '203.0.113.10');
    assert.ok(savedCount >= 1);
    assert.ok(hIp.nodes.length > 0);
    assert.ok(hIp.nodes.every((n) => !String(n.uri).includes('expired.example.com')));
    assert.ok(hIp.nodes.some((n) => String(n.uri).includes('203.0.113.10')));

    const usersIp = JSON.parse((await httpRequest(port, 'GET', '/az/api/users', {
      headers: { Cookie: cookie, Host: '203.0.113.10:8080' }
    })).body);
    assert.equal(usersIp.users[0].subUrl, `http://203.0.113.10:8080/sub/${owner.token}`);

    // Switching to IPv6 preserves brackets and explicit port in subUrl
    const usersV6 = JSON.parse((await httpRequest(port, 'GET', '/az/api/users', {
      headers: { Cookie: cookie, Host: '[2001:db8::5]:9090' }
    })).body);
    assert.equal(usersV6.users[0].subUrl, `http://[2001:db8::5]:9090/sub/${owner.token}`);
    assert.equal(stateManager.state.publicHost, '[2001:db8::5]');

    // Switching to a new domain updates host and subUrl immediately
    const hNew = JSON.parse((await httpRequest(port, 'GET', '/health', {
      headers: { Cookie: cookie, Host: 'new-panel.example.org', 'X-Forwarded-Proto': 'https' }
    })).body);
    assert.equal(hNew.host, 'new-panel.example.org');
    assert.equal(hNew.domain, 'new-panel.example.org');
    assert.equal(stateManager.state.publicHost, 'new-panel.example.org');
    const usersNew = JSON.parse((await httpRequest(port, 'GET', '/az/api/users', {
      headers: { Cookie: cookie, Host: 'new-panel.example.org', 'X-Forwarded-Proto': 'https' }
    })).body);
    assert.equal(usersNew.users[0].subUrl, `https://new-panel.example.org/sub/${owner.token}`);

    // Localhost requests still fall back to saved publicHost rather than breaking with 127.0.0.1
    const hLocal = JSON.parse((await httpRequest(port, 'GET', '/health', {
      headers: { Cookie: cookie, Host: '127.0.0.1:8080' }
    })).body);
    assert.equal(hLocal.host, 'new-panel.example.org');
  } finally {
    if (server) await new Promise((resolve) => server.close(resolve));
    if (prevPw === undefined) delete process.env.PANEL_PASSWORD; else process.env.PANEL_PASSWORD = prevPw;
    if (prevDom === undefined) delete process.env.DOMAIN; else process.env.DOMAIN = prevDom;
    if (prevSbDom === undefined) delete process.env.SB_DOMAIN; else process.env.SB_DOMAIN = prevSbDom;
    if (prevForce === undefined) delete process.env.FORCE_HOST; else process.env.FORCE_HOST = prevForce;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('i18n engine has no duplicate DICT keys and uses distinct Refresh label for #azhRefresh', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'assets', 'panel-index.html'), 'utf8');
  const js = fs.readFileSync(path.join(__dirname, '..', 'assets', 'panel-app.js'), 'utf8');
  const refreshBtn = /<button[^>]*id="azhRefresh"[^>]*>([\s\S]*?)<\/button>/.exec(html);
  assert.ok(refreshBtn, '#azhRefresh button must exist');
  assert.ok(refreshBtn[1].includes('تازه‌سازی'), '#azhRefresh must use Refresh label');
  assert.equal(refreshBtn[1].includes('بروزرسانی'), false, '#azhRefresh must not reuse Updates label');
  const dm = /var DICT = \{([\s\S]*?)\n  \};/.exec(js);
  assert.ok(dm, 'DICT block must exist');
  const seen = new Set();
  const dups = [];
  for (const m of dm[1].matchAll(/^\s*"([^"]+)"\s*:/gm)) {
    if (seen.has(m[1])) dups.push(m[1]);
    seen.add(m[1]);
  }
  assert.deepEqual(dups, [], `Duplicate DICT keys found: ${dups.join(', ')}`);
  assert.ok(seen.has('تازه‌سازی'));
  assert.ok(js.includes('function translateDuration('));
});

test('Health factory reset endpoint enforces auth/CSRF/RESET confirm, resets selected data cleanly, and upgraded icon markup is present', async () => {
  const dir = tmpDataDir('az-freset-');
  const prevPw = process.env.PANEL_PASSWORD;
  process.env.PANEL_PASSWORD = 'UnitTestPassword123!';
  let server = null;
  try {
    const cfg = JSON.parse(JSON.stringify(az.BK_CONFIG));
    cfg.publicPort = 8080;
    cfg.panelPath = 'az';
    cfg.domain = '';
    cfg.forceHost = '';
    cfg.paths = {
      dataDir: dir,
      stateFile: path.join(dir, 'state.json'),
      certDir: path.join(dir, 'cert'),
      certPath: path.join(dir, 'cert', 'cert.pem'),
      keyPath: path.join(dir, 'cert', 'key.pem'),
      singboxLog: path.join(dir, 'sing-box.log'),
      xrayLog: path.join(dir, 'xray.log')
    };

    fs.writeFileSync(cfg.paths.singboxLog, 'sample sing-box log\n', 'utf8');
    fs.writeFileSync(cfg.paths.xrayLog, 'sample xray log\n', 'utf8');

    az.BkTraffic.init(dir);
    az.BkTraffic.add('REALITY', 1024, 2048);
    az.BkSettings.init(dir, cfg);
    az.BkSettings.updateBranding({ brandName: 'CustomBrand' });
    az.BkUsers.init(dir);
    const ownerUuid = '11111111-2222-4333-8444-555555555555';
    const owner = az.BkUsers.ensureOwner(ownerUuid);
    const extraUser = az.BkUsers.create({ name: 'TempUser', quotaGb: 20 });
    az.BkUsers.addUsage(owner.uid, 500, 1500);
    assert.equal(az.BkUsers.list().length, 2);

    const stateManager = {
      paths: cfg.paths,
      state: {
        uuid: ownerUuid,
        realityPublicKey: 'oldPubKey1234567890123456789012345678901234',
        realityPrivateKey: 'oldPrivKey123456789012345678901234567890123',
        realityShortIds: ['11111111'],
        realityShortId: '11111111',
        publicHost: 'expired.example.com',
        publicIp: '198.51.100.1'
      },
      save() {},
      setRealityKeys(priv, pub) { this.state.realityPrivateKey = priv; this.state.realityPublicKey = pub; },
      setLinks() {}
    };

    let reloaded = 0;
    const panel = az.createHttpPanel(
      cfg,
      stateManager,
      () => ({ singbox: true, xray: true }),
      () => '',
      () => { reloaded++; },
      { onProtocolsChanged: async () => { reloaded++; return { reloaded: true }; } }
    );
    server = panel.server;
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const port = server.address().port;

    // Auth & CSRF guards
    assert.equal((await httpRequest(port, 'POST', '/az/api/panel/factory-reset', {
      headers: { 'X-BK-Req': '1', 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirm: 'RESET' })
    })).status, 401);

    const login = await httpRequest(port, 'POST', '/az/login', {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Host: '203.0.113.55:8080' },
      body: 'password=' + encodeURIComponent('UnitTestPassword123!')
    });
    const cookie = (login.headers['set-cookie'] || [])[0].split(';')[0];

    assert.equal((await httpRequest(port, 'POST', '/az/api/panel/factory-reset', {
      headers: { Cookie: cookie, 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirm: 'RESET' })
    })).status, 403);

    // Explicit RESET confirmation required
    assert.equal((await httpRequest(port, 'POST', '/az/api/panel/factory-reset', {
      headers: { Cookie: cookie, 'X-BK-Req': '1', 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirm: 'NOPE' })
    })).status, 400);

    // Full factory reset with PANEL_PASSWORD env active reports passwordEnvManaged instead of pretending password cleared
    const frRes = await httpRequest(port, 'POST', '/az/api/panel/factory-reset', {
      headers: { Cookie: cookie, 'X-BK-Req': '1', 'Content-Type': 'application/json', Host: '203.0.113.55:8080' },
      body: JSON.stringify({
        confirm: 'RESET',
        resetSettings: true,
        clearSavedHost: true,
        resetTraffic: true,
        resetLogs: true,
        resetUsers: true,
        regenerateKeys: true,
        resetPassword: true,
        restartPanel: false
      })
    });
    assert.equal(frRes.status, 200);
    const fr = JSON.parse(frRes.body);
    assert.equal(fr.ok, true);
    assert.equal(fr.reset.settings, true);
    assert.equal(fr.reset.host, true);
    assert.equal(fr.reset.traffic, true);
    assert.equal(fr.reset.logs, true);
    assert.equal(fr.reset.users, true);
    assert.equal(fr.reset.removedUsers, 1);
    assert.equal(fr.reset.realityKeys, true);
    assert.equal(fr.reset.password, false);
    assert.equal(fr.reset.passwordEnvManaged, true);
    assert.equal(fr.redirectToLogin, false);

    assert.equal(az.BkSettings.getBranding().brandName, az.BkSettings.defaults(cfg).branding.brandName);
    assert.equal(az.BkTraffic.snapshot().allTime.total, 0);
    assert.equal(fs.readFileSync(cfg.paths.singboxLog, 'utf8'), '');
    assert.equal(fs.readFileSync(cfg.paths.xrayLog, 'utf8'), '');
    assert.equal(az.BkUsers.list().length, 1);
    assert.equal(az.BkUsers.list()[0].uuid, ownerUuid);
    assert.equal(az.BkUsers.list()[0].usedUp, 0);
    assert.equal(az.BkUsers.get(extraUser.id), null);
    assert.notEqual(stateManager.state.realityPublicKey, 'oldPubKey1234567890123456789012345678901234');
    assert.equal(stateManager.state.publicHost, '203.0.113.55');
    assert.ok(reloaded >= 1);

    // Health UI markup contains Reset card, modal, 7 Settings sub-menu icons, and fixed nav dot selector
    const html = (await httpRequest(port, 'GET', '/az/', { headers: { Cookie: cookie } })).body;
    assert.ok(html.includes('id="azhResetCard"'));
    assert.ok(html.includes('id="azhResetSettingsBtn"'));
    assert.ok(html.includes('id="azhFactoryResetBtn"'));
    assert.ok(html.includes('id="factoryResetModal"'));
    assert.equal((html.match(/class="az-sub-ico"/g) || []).length, 7);

    const js = fs.readFileSync(path.join(__dirname, '..', 'assets', 'panel-app.js'), 'utf8');
    assert.ok(js.includes("a.querySelector('.az-nav-text') || a"));
    assert.equal(js.includes("a.querySelector('span') || a"), false);
    assert.ok(js.includes('reset: () => { cur = Object.assign({}, DEFAULTS); apply(cur, true); }'));

    // Password reset clears auth hash & redirects to login setup when PANEL_PASSWORD env is unset
    delete process.env.PANEL_PASSWORD;
    const pwRes = await httpRequest(port, 'POST', '/az/api/panel/factory-reset', {
      headers: { Cookie: cookie, 'X-BK-Req': '1', 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirm: 'RESET', resetSettings: false, clearSavedHost: false, resetPassword: true })
    });
    assert.equal(pwRes.status, 200);
    const pwJson = JSON.parse(pwRes.body);
    assert.equal(pwJson.reset.password, true);
    assert.equal(pwJson.redirectToLogin, true);
    const authDisk = JSON.parse(fs.readFileSync(path.join(dir, 'auth.json'), 'utf8'));
    assert.equal(authDisk.hash, undefined);
    const loginPage = await httpRequest(port, 'GET', '/az/login');
    assert.equal(loginPage.status, 200);
    assert.ok(loginPage.body.includes('Initial setup') || loginPage.body.includes('راه‌اندازی اولیه'));
  } finally {
    if (server) await new Promise((resolve) => server.close(resolve));
    if (prevPw === undefined) delete process.env.PANEL_PASSWORD;
    else process.env.PANEL_PASSWORD = prevPw;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('BkEngineStats protobuf/gRPC codec and live loopback HTTP/2 StatsService polling', async () => {
  const http2 = require('node:http2');
  const dir = tmpDataDir('az-stats-');
  az.BkUsers.init(dir);
  az.BkUsers.ensureOwner('owner-stats-uuid');
  const u = az.BkUsers.create({ name: 'StatsUser', quotaGB: 10 });

  // Unit-check protobuf request & parser
  const reqBuf = az.BkEngineStats.encodeQueryStatsReq('user>>>', true);
  assert.ok(Buffer.isBuffer(reqBuf));
  assert.ok(reqBuf.includes(Buffer.from('user>>>', 'utf8')));
  assert.deepEqual(az.BkEngineStats.parseUserStatName(`user>>>${u.uid}>>>traffic>>>uplink`), { uid: u.uid, dir: 'up' });
  assert.deepEqual(az.BkEngineStats.parseUserStatName(`user>>>${u.uid}>>>traffic>>>downlink`), { uid: u.uid, dir: 'down' });
  assert.equal(az.BkEngineStats.parseUserStatName('inbound>>>vless>>>traffic>>>uplink'), null);

  function encVarint(n) {
    let v = BigInt(n);
    const out = [];
    while (v >= 0x80n) { out.push(Number((v & 0x7fn) | 0x80n)); v >>= 7n; }
    out.push(Number(v));
    return Buffer.from(out);
  }
  function encStat(name, val) {
    const nb = Buffer.from(name, 'utf8');
    const msg = Buffer.concat([Buffer.from([0x0a]), encVarint(nb.length), nb, Buffer.from([0x10]), encVarint(val)]);
    return Buffer.concat([Buffer.from([0x0a]), encVarint(msg.length), msg]);
  }
  const respPayload = Buffer.concat([
    encStat(`user>>>${u.uid}>>>traffic>>>uplink`, 12345),
    encStat(`user>>>${u.uid}>>>traffic>>>downlink`, 67890)
  ]);
  const framedResp = az.BkEngineStats.encodeGrpcFrame(respPayload);
  const decodedFrames = az.BkEngineStats.decodeGrpcFrames(framedResp);
  assert.equal(decodedFrames.length, 1);
  assert.deepEqual(az.BkEngineStats.decodeQueryStatsResp(decodedFrames[0]), [
    { name: `user>>>${u.uid}>>>traffic>>>uplink`, value: 12345 },
    { name: `user>>>${u.uid}>>>traffic>>>downlink`, value: 67890 }
  ]);

  let seenPath = '';
  const grpcOkSrv = http2.createServer();
  grpcOkSrv.on('stream', (stream, headers) => {
    seenPath = headers[':path'];
    stream.on('data', () => {});
    stream.on('end', () => {
      stream.respond({ ':status': 200, 'content-type': 'application/grpc' }, { waitForTrailers: true });
      stream.on('wantTrailers', () => {
        stream.sendTrailers({ 'grpc-status': '0' });
      });
      stream.end(framedResp);
    });
  });

  const grpcErrSrv = http2.createServer();
  grpcErrSrv.on('stream', (stream) => {
    stream.on('data', () => {});
    stream.on('end', () => {
      stream.respond({ ':status': 200, 'content-type': 'application/grpc', 'grpc-status': '12', 'grpc-message': 'UNIMPLEMENTED' });
      stream.end();
    });
  });

  try {
    await new Promise((r) => grpcOkSrv.listen(0, '127.0.0.1', r));
    await new Promise((r) => grpcErrSrv.listen(0, '127.0.0.1', r));
    const okPort = grpcOkSrv.address().port;
    const errPort = grpcErrSrv.address().port;

    az.BkEngineStats.init({
      singboxPort: okPort,
      xrayPort: errPort,
      intervalMs: 60000,
      initialDelayMs: 60000,
      onDelta: (uid, up, down) => { az.BkUsers.addUsage(uid, up, down); }
    });
    await az.BkEngineStats.flush('singbox');
    assert.equal(seenPath, az.BkEngineStats.SERVICE_PATHS.singbox);
    assert.equal(az.BkEngineStats.isActive('singbox'), true);
    assert.equal(az.BkEngineStats.status().singbox.active, true);
    const after = az.BkUsers.snapshot('').find((x) => x.id === u.id);
    assert.equal(after.usedUp, 12345);
    assert.equal(after.usedDown, 67890);
    assert.equal(after.online, true);

    // Trailers-only gRPC error must mark xray inactive instead of succeeding with empty stats
    const xrayOk = await az.BkEngineStats.flush('xray');
    assert.equal(xrayOk, false);
    assert.equal(az.BkEngineStats.isActive('xray'), false);
    assert.match(az.BkEngineStats.status().xray.lastError, /gRPC 12/);
  } finally {
    az.BkEngineStats.stop();
    await new Promise((r) => grpcOkSrv.close(r));
    await new Promise((r) => grpcErrSrv.close(r));
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('bkUidFromUrl decodes URL-encoded query delimiters and preserves plain UIDs', () => {
  assert.equal(az.bkUidFromUrl('/ws-vless?uid=abc12345&ed=2560'), 'abc12345');
  assert.equal(az.bkUidFromUrl('/ws-vless%3Fuid%3Dxyz98765%26ed%3D2560'), 'xyz98765');
  assert.equal(az.bkUidFromUrl('/xh?foo=1%26uid%3Dtok_42'), 'tok_42');
  assert.equal(az.bkUidFromUrl('/ws-vless'), '');
});

test('v4.0.7 BkSettings defaults, protocol power tuning, config preview redaction, Persian quota, and Maia UI checks', async () => {
  const dir = tmpDataDir('az-v407-');
  const prevPw = process.env.PANEL_PASSWORD;
  process.env.PANEL_PASSWORD = 'UnitTestPassword123!';
  let server;
  try {
    const cfg = structuredClone(az.BK_CONFIG);
    cfg.port = 443;
    cfg.domain = 'panel.example.com';
    cfg.paths = {
      dataDir: dir,
      certDir: path.join(dir, 'cert'),
      certPath: path.join(dir, 'cert', 'cert.pem'),
      keyPath: path.join(dir, 'cert', 'key.pem'),
      singboxLog: path.join(dir, 'sing-box.log'),
      xrayLog: path.join(dir, 'xray.log')
    };

    const stateManager = {
      paths: cfg.paths,
      state: {
        uuid: '00000000-0000-4000-8000-000000000077',
        ssPassword: 'ss-password-test',
        trojanPassword: 'trojan-password-test',
        realityPrivateKey: 'SECRET_PRIVATE_KEY_VALUE_123456',
        realityPublicKey: 'PUB_KEY_123456789012345678901234567890',
        realityShortId: 'abcd1234',
        realityShortIds: ['abcd1234', 'ef567890'],
        paths: { vlessWs: '/ws-v', vmessWs: '/ws-m', trojanWs: '/ws-t', xhttp: '/xh', grpcService: 'azg' }
      },
      save() {},
      setRealityKeys(priv, pub) { this.state.realityPrivateKey = priv; this.state.realityPublicKey = pub; },
      setLinks() {}
    };

    az.BkSettings.init(dir, cfg);
    const defs = az.BkSettings.defaults(cfg);
    assert.equal(defs.branding.panelDefaultDensity, 'spacious');
    assert.equal(defs.protocols.reality.maxTimeDiff, '1m');
    assert.equal(defs.protocols.tuning.domainStrategy, 'prefer_ipv4');
    assert.equal(defs.protocols.xhttp.scMaxBufferedPosts, 30);

    az.BkSettings.updateProtocols({
      reality: { maxTimeDiff: '5m' },
      xhttp: { xPaddingHeader: 'X-Pad', scMaxBufferedPosts: 45, maxConnections: 4, cMaxReuseTimes: 20, hMaxRequestTimes: '600-900', hMaxReusableSecs: '1800-3000', hKeepAlivePeriod: 30, noSSEHeader: true },
      tuning: { noiseEnabled: true, noiseType: 'base64', noisePacket: 'AQID', noiseDelay: '5-10', noiseApplyTo: 'ipv4', customDirectDomains: ['example.ir'], customBlockDomains: ['ads.example'], customBlockIps: ['1.2.3.4/32'], domainStrategy: 'ipv4_only', connIdle: 420, bufferSize: 1024, sniffRouteOnly: true }
    });
    const protos = az.BkSettings.getProtocols();
    assert.equal(protos.reality.maxTimeDiff, '5m');
    assert.equal(protos.xhttp.noSSEHeader, true);
    assert.equal(protos.xhttp.maxConnections, 4);
    assert.equal(protos.tuning.noiseType, 'base64');
    assert.deepEqual(protos.tuning.customDirectDomains, ['example.ir']);
    assert.deepEqual(protos.tuning.customBlockDomains, ['ads.example']);
    assert.deepEqual(protos.tuning.customBlockIps, ['1.2.3.4/32']);
    assert.equal(protos.tuning.domainStrategy, 'ipv4_only');
    assert.equal(protos.tuning.sniffRouteOnly, true);

    az.BkUsers.init(dir);
    az.BkUsers.ensureOwner(stateManager.state.uuid);
    az.BkTraffic.init(dir);
    assert.ok(az.BkTraffic.KEYS.includes('Trojan-gRPC-TLS'));

    // Verify engine config builders emit stats API + tuning + custom rules
    const sbEng = new az.SingBoxEngine(cfg, stateManager, { reality: 31001, vlessWs: 31002, vmessWs: 31003, trojanWs: 31004, vlessGrpc: 31005, trojanGrpcTls: 31006, singboxStats: 31090 });
    const sbBuilt = sbEng.buildJsonConfig();
    assert.equal(sbBuilt.experimental.v2ray_api.listen, '127.0.0.1:31090');
    assert.ok(sbBuilt.experimental.v2ray_api.stats.users.includes(az.BkUsers.ownerUid()));
    const sbReality = sbBuilt.inbounds.find((i) => i.tag === 'vless-reality-in');
    assert.equal(sbReality.tls.reality.max_time_difference, '5m');
    assert.ok(JSON.stringify(sbBuilt.route.rules).includes('ads.example'));
    assert.ok(JSON.stringify(sbBuilt.route.rules).includes('example.ir'));

    const xrEng = new az.XrayEngine(cfg, stateManager, { xhttp: 31011, ssWs: 31012, stats: 31091 });
    const xrBuilt = xrEng.buildConfig();
    assert.equal(xrBuilt.api.tag, 'az-api');
    assert.equal(xrBuilt.policy.levels['0'].statsUserUplink, true);
    assert.equal(xrBuilt.policy.levels['0'].connIdle, 420);
    assert.equal(xrBuilt.policy.levels['0'].bufferSize, 1024);
    assert.ok(xrBuilt.inbounds.some((i) => i.tag === 'az-api-in' && i.port === 31091));
    assert.ok(JSON.stringify(xrBuilt.routing.rules).includes('ads.example'));

    const panel = az.createHttpPanel(
      cfg,
      stateManager,
      () => ({ singbox: true, xray: true }),
      () => '',
      () => {},
      { getEngineConfigs: () => ({ singbox: sbBuilt, xray: xrBuilt }) }
    );
    server = panel.server;
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    const port = server.address().port;

    // Preview endpoint requires auth
    assert.equal((await httpRequest(port, 'GET', '/az/api/protocols/preview')).status, 401);

    const login = await httpRequest(port, 'POST', '/az/login', {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Host: 'panel.example.com' },
      body: 'password=' + encodeURIComponent('UnitTestPassword123!')
    });
    const cookie = (login.headers['set-cookie'] || [])[0].split(';')[0];

    // Preview endpoint redacts private keys and includes client configs with custom routing
    const prevRes = await httpRequest(port, 'GET', '/az/api/protocols/preview', { headers: { Cookie: cookie } });
    assert.equal(prevRes.status, 200);
    assert.equal(prevRes.body.includes('SECRET_PRIVATE_KEY_VALUE_123456'), false);
    const prev = JSON.parse(prevRes.body);
    assert.equal(prev.ok, true);
    const prevReality = prev.singboxServer.inbounds.find((i) => i.tag === 'vless-reality-in');
    assert.equal(prevReality.tls.reality.private_key, '[REDACTED]');
    assert.ok(prev.clashYaml.includes('ads.example'));
    assert.ok(prev.clashYaml.includes('example.ir'));
    assert.ok(JSON.stringify(prev.xrayClient).includes('ads.example'));
    assert.ok(JSON.stringify(prev.singboxClient).includes('1.2.3.4/32'));

    // Traffic endpoint exposes statsEngine status
    const trafRes = JSON.parse((await httpRequest(port, 'GET', '/az/api/traffic', { headers: { Cookie: cookie } })).body);
    assert.ok(trafRes.statsEngine && trafRes.statsEngine.singbox && trafRes.statsEngine.xray);

    // User create accepts Persian decimal digits for quota
    const createRes = await httpRequest(port, 'POST', '/az/api/users/create', {
      headers: { Cookie: cookie, 'X-BK-Req': '1', 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'PersianQuota', quotaGb: '۲۵٫۵' })
    });
    assert.equal(createRes.status, 200);
    const created = JSON.parse(createRes.body);
    assert.equal(created.ok, true);
    assert.ok(Math.abs(created.user.quotaBytes - Math.round(25.5 * 1073741824)) <= 1024);
    assert.equal(typeof created.user.online, 'boolean');

    // UI assets: Maia default, 0.75rem radius, portaled menu, v4.0.7 version, presets
    const html = fs.readFileSync(path.join(__dirname, '..', 'assets', 'panel-index.html'), 'utf8');
    const css = fs.readFileSync(path.join(__dirname, '..', 'assets', 'panel-app.css'), 'utf8');
    const js = fs.readFileSync(path.join(__dirname, '..', 'assets', 'panel-app.js'), 'utf8');
    const enh = fs.readFileSync(path.join(__dirname, '..', 'assets', 'app-enhancements.js'), 'utf8');
    assert.ok(html.includes('data-surface="elevated" data-density="spacious"'));
    assert.ok(html.includes('--radius:0.75rem'));
    assert.ok(html.includes('az.pg.theme.v42'));
    assert.ok(html.includes('v4.0.9'));
    assert.ok(html.includes('id="protoPreviewModal"'));
    assert.ok(html.includes('id="bkuStatsEngineBadge"'));
    assert.ok(css.includes('.az-menu.is-portaled'));
    assert.ok(css.includes('--radius: 0.75rem'));
    assert.ok(js.includes("KEY = 'az.pg.theme.v42'"));
    assert.ok(js.includes("style: 'maia'"));
    assert.ok(js.includes('function azOpenMenu('));
    assert.ok(enh.includes("data-preset=\"iran\""));
    assert.ok(enh.includes("data-preset=\"lowlatency\""));
  } finally {
    if (server) await new Promise((r) => server.close(r));
    if (prevPw === undefined) delete process.env.PANEL_PASSWORD;
    else process.env.PANEL_PASSWORD = prevPw;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('v4.0.8 HTTPS redirect, graphical /sub/:token, Subscription-Userinfo headers, ETag freshness, and Users capsule UI', async () => {
  const dir = tmpDataDir('az-v408-');
  const prevPw = process.env.PANEL_PASSWORD;
  const prevForce = process.env.FORCE_HTTPS;
  process.env.PANEL_PASSWORD = 'UnitTestPassword123!';
  delete process.env.FORCE_HTTPS;
  let server;
  try {
    const cfg = structuredClone(az.BK_CONFIG);
    cfg.port = 443;
    cfg.publicPort = 443;
    cfg.domain = 'sub.example.com';
    cfg.internalHttpsActive = true;
    cfg.paths = {
      dataDir: dir,
      certDir: path.join(dir, 'cert'),
      certPath: path.join(dir, 'cert', 'cert.pem'),
      keyPath: path.join(dir, 'cert', 'key.pem'),
      singboxLog: path.join(dir, 'sing-box.log'),
      xrayLog: path.join(dir, 'xray.log')
    };
    const stateManager = {
      paths: cfg.paths,
      state: {
        uuid: '00000000-0000-4000-8000-000000000088',
        ssPassword: 'ss-password-test',
        trojanPassword: 'trojan-password-test',
        realityPrivateKey: 'SECRET_PRIVATE_KEY_VALUE_123456',
        realityPublicKey: 'PUB_KEY_123456789012345678901234567890',
        realityShortId: 'abcd1234',
        realityShortIds: ['abcd1234'],
        paths: { vlessWs: '/ws-v', vmessWs: '/ws-m', trojanWs: '/ws-t', xhttp: '/xh', grpcService: 'azg' }
      },
      save() {},
      setRealityKeys(priv, pub) { this.state.realityPrivateKey = priv; this.state.realityPublicKey = pub; },
      setLinks() {}
    };
    az.BkSettings.init(dir, cfg);
    az.BkUsers.init(dir);
    az.BkUsers.ensureOwner(stateManager.state.uuid);
    az.BkTraffic.init(dir);
    const limited = az.BkUsers.create({ name: 'ClientSub', quotaGb: 20, expiresAt: Date.now() + 15 * 86400000 });
    az.BkUsers.addUsage(limited.uid, 1024, 2048);
    const unlim = az.BkUsers.create({ name: 'UnlimSub', quotaGb: 0 });

    const panel = az.createHttpPanel(cfg, stateManager, () => ({ singbox: true, xray: true }), () => 'sub.example.com', () => {});
    server = panel.server;
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    const port = server.address().port;

    // Plain HTTP browser visit on panel/portal/sub redirects to HTTPS when internalHttpsActive is true
    const redirPanel = await httpRequest(port, 'GET', '/az/', { headers: { Host: 'sub.example.com', Accept: 'text/html' } });
    assert.equal(redirPanel.status, 302);
    assert.equal(redirPanel.headers.location, 'https://sub.example.com/az/');

    const browserUa = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36';
    const redirSubHtml = await httpRequest(port, 'GET', `/sub/${limited.token}`, {
      headers: { Host: 'sub.example.com', Accept: 'text/html', 'User-Agent': browserUa, 'Sec-Fetch-Dest': 'document', 'Sec-Fetch-Mode': 'navigate' }
    });
    assert.equal(redirSubHtml.status, 302);
    assert.equal(redirSubHtml.headers.location, `https://sub.example.com/sub/${limited.token}`);

    // Browser over HTTPS gets the graphical portal on /sub/:token with Subscription-Userinfo header and /base64 import links
    const browserSub = await httpRequest(port, 'GET', `/sub/${limited.token}`, {
      headers: { Host: 'sub.example.com', 'X-Forwarded-Proto': 'https', Accept: 'text/html,application/xhtml+xml', 'User-Agent': browserUa, 'Sec-Fetch-Dest': 'document' }
    });
    assert.equal(browserSub.status, 200);
    assert.match(String(browserSub.headers['content-type'] || ''), /text\/html/);
    assert.equal(browserSub.headers['content-disposition'], undefined);
    assert.ok(browserSub.body.includes('<!doctype html>'));
    assert.ok(browserSub.body.includes('v4.0.9'));
    assert.ok(browserSub.body.includes(`/sub/${limited.token}/base64`));
    assert.ok(browserSub.body.includes(`hiddify://import/https://sub.example.com/sub/${limited.token}/base64`));
    assert.match(String(browserSub.headers['subscription-userinfo'] || ''), /^upload=1024; download=2048; total=\d+; expire=\d+$/);

    // Unlisted/Flutter/Dart client sending Accept: text/html on HTTP must NOT redirect and must get Base64 configs
    const dartSub = await httpRequest(port, 'GET', `/sub/${limited.token}`, {
      headers: { Host: 'sub.example.com', 'User-Agent': 'Dart/3.2 (dart:io)', Accept: 'text/html,application/xhtml+xml,*/*' }
    });
    assert.equal(dartSub.status, 200);
    assert.match(String(dartSub.headers['content-type'] || ''), /text\/plain/);
    assert.ok(Buffer.from(dartSub.body, 'base64').toString('utf8').includes('vless://'));

    // Explicit /sub/:token/base64 NEVER returns HTML even with full browser headers
    const forcedBase64 = await httpRequest(port, 'GET', `/sub/${limited.token}/base64`, {
      headers: { Host: 'sub.example.com', 'X-Forwarded-Proto': 'https', Accept: 'text/html', 'User-Agent': browserUa, 'Sec-Fetch-Dest': 'document' }
    });
    assert.equal(forcedBase64.status, 200);
    assert.match(String(forcedBase64.headers['content-type'] || ''), /text\/plain/);

    // VPN client gets Base64 payload + exact Subscription-Userinfo + exposed CORS header + fresh ETag after traffic delta
    const clientSub1 = await httpRequest(port, 'GET', `/sub/${limited.token}`, {
      headers: { Host: 'sub.example.com', 'X-Forwarded-Proto': 'https', 'User-Agent': 'v2rayNG/1.8.38', Accept: '*/*' }
    });
    assert.equal(clientSub1.status, 200);
    assert.match(String(clientSub1.headers['content-type'] || ''), /text\/plain/);
    assert.ok(String(clientSub1.headers['access-control-expose-headers'] || '').includes('Subscription-Userinfo'));
    assert.ok(String(clientSub1.headers['subscription-userinfo'] || '').startsWith('upload=1024; download=2048;'));
    const etag1 = clientSub1.headers.etag;
    assert.ok(etag1);

    // Even a tiny 500-byte delta must bust ETag so apps never get stale 304 traffic counts
    az.BkUsers.addUsage(limited.uid, 0, 500);
    const clientSub2 = await httpRequest(port, 'GET', `/sub/${limited.token}`, {
      headers: { Host: 'sub.example.com', 'X-Forwarded-Proto': 'https', 'User-Agent': 'v2rayNG/1.8.38', 'If-None-Match': etag1 }
    });
    assert.equal(clientSub2.status, 200);
    assert.ok(String(clientSub2.headers['subscription-userinfo'] || '').startsWith('upload=1024; download=2548;'));
    assert.notEqual(clientSub2.headers.etag, etag1);

    // Unlimited user sends total=0; expire=0 per Subscription-Userinfo spec
    const unlimSub = await httpRequest(port, 'GET', `/sub/${unlim.token}`, {
      headers: { Host: 'sub.example.com', 'X-Forwarded-Proto': 'https', 'User-Agent': 'HiddifyNext/2.0' }
    });
    assert.equal(unlimSub.status, 200);
    assert.equal(unlimSub.headers['subscription-userinfo'], 'upload=0; download=0; total=0; expire=0');

    // UI polish checks: no avatar in rows/drawer, online/offline badge without numbers, thicker progress bar, capsule rows, numeric remark preview
    const js = fs.readFileSync(path.join(__dirname, '..', 'assets', 'panel-app.js'), 'utf8');
    const css = fs.readFileSync(path.join(__dirname, '..', 'assets', 'panel-app.css'), 'utf8');
    assert.equal(js.includes('class="azu-avatar"'), false);
    assert.equal(js.includes("faNum(u.live) + ' آنلاین'"), false);
    assert.ok(js.includes('آفلاین'));
    assert.ok(js.includes('"آفلاین": "Offline"'));
    assert.ok(js.includes("time: '20'"));
    assert.equal(js.includes("time: '20D'"), false);
    assert.ok(js.includes('azpanel-protocols-v4.0.9.json'));
    assert.ok(css.includes('border-spacing: 0 8px;'));
    assert.ok(css.includes('.azu-usage-wrap .az-progress'));
    assert.ok(css.includes('height: 11px;'));
    assert.ok(css.includes('flex-wrap: nowrap;'));
  } finally {
    if (server) await new Promise((r) => server.close(r));
    if (prevPw === undefined) delete process.env.PANEL_PASSWORD; else process.env.PANEL_PASSWORD = prevPw;
    if (prevForce === undefined) delete process.env.FORCE_HTTPS; else process.env.FORCE_HTTPS = prevForce;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('v4.0.9 BkCertManager ACME v2 http-01 issuance, /api/cert* guards, trusted CA LinkGenerator, and Settings SSL UI', async () => {
  const { spawnSync } = require('node:child_process');
  const dir = tmpDataDir('az-acme-test-');
  const caDir = path.join(dir, 'ca');
  fs.mkdirSync(caDir, { recursive: true });
  const prevPw = process.env.PANEL_PASSWORD;
  process.env.PANEL_PASSWORD = 'UnitTestPassword123!';
  let panelSrv = null;
  let acmeSrv = null;

  try {
    // Generate a real temporary CA key/cert so openssl can sign CSRs issued by BkCertManager
    const caKey = path.join(caDir, 'ca.key');
    const caCert = path.join(caDir, 'ca.pem');
    const caGen = spawnSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-subj', '/CN=Mock Test CA/O=TestCA', '-keyout', caKey, '-out', caCert, '-days', '30']);
    assert.equal(caGen.status, 0);

    const cfg = structuredClone(az.BK_CONFIG);
    cfg.port = 443;
    cfg.publicPort = 80;
    cfg.domain = 'cert.example.com';
    cfg.paths = {
      dataDir: dir,
      certDir: path.join(dir, 'cert'),
      certPath: path.join(dir, 'cert', 'cert.pem'),
      keyPath: path.join(dir, 'cert', 'key.pem'),
      singboxLog: path.join(dir, 'sing-box.log'),
      xrayLog: path.join(dir, 'xray.log')
    };
    const stateManager = {
      paths: cfg.paths,
      state: {
        uuid: '00000000-0000-4000-8000-000000000099',
        ssPassword: 'ss-password-test',
        trojanPassword: 'trojan-password-test',
        realityPrivateKey: 'SECRET_PRIVATE_KEY_VALUE_123456',
        realityPublicKey: 'PUB_KEY_123456789012345678901234567890',
        realityShortId: 'abcd1234',
        realityShortIds: ['abcd1234'],
        paths: { vlessWs: '/ws-v', vmessWs: '/ws-m', trojanWs: '/ws-t', xhttp: '/xh', grpcService: 'azg' }
      },
      save() {},
      setRealityKeys(priv, pub) { this.state.realityPrivateKey = priv; this.state.realityPublicKey = pub; },
      setLinks() {}
    };

    az.BkSettings.init(dir, cfg);
    az.BkUsers.init(dir);
    az.BkUsers.ensureOwner(stateManager.state.uuid);
    az.BkTraffic.init(dir);

    let renewedCalls = 0;
    let acmeUrlBase = '';
    const token = 'testTokenAbc1234567890';
    let issuedCertPem = '';
    let challengeServed = '';
    let nonceCounter = 1;
    let sentBadNonce = false;

    const panel = az.createHttpPanel(cfg, stateManager, () => ({ singbox: true, xray: true }), () => 'cert.example.com', () => {});
    panelSrv = panel.server;
    await new Promise((r) => panelSrv.listen(0, '127.0.0.1', r));
    const panelPort = panelSrv.address().port;

    acmeSrv = http.createServer((req, res) => {
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', async () => {
        const nextNonce = () => 'nonce-' + (nonceCounter++);
        res.setHeader('Replay-Nonce', nextNonce());
        if (req.url === '/directory') {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({
            newNonce: `${acmeUrlBase}/new-nonce`,
            newAccount: `${acmeUrlBase}/new-acct`,
            newOrder: `${acmeUrlBase}/new-order`
          }));
        }
        if (req.url === '/new-nonce') { res.writeHead(204); return res.end(); }
        if (!sentBadNonce && req.url === '/new-acct') {
          sentBadNonce = true;
          res.writeHead(400, { 'Content-Type': 'application/problem+json' });
          return res.end(JSON.stringify({ type: 'urn:ietf:params:acme:error:badNonce', detail: 'retry nonce' }));
        }
        if (req.url === '/new-acct') {
          res.setHeader('Location', `${acmeUrlBase}/acct/1`);
          res.writeHead(201, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ status: 'valid' }));
        }
        if (req.url === '/new-order') {
          res.setHeader('Location', `${acmeUrlBase}/order/1`);
          res.writeHead(201, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({
            status: 'pending',
            authorizations: [`${acmeUrlBase}/authz/1`],
            finalize: `${acmeUrlBase}/finalize/1`
          }));
        }
        if (req.url === '/authz/1') {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({
            status: challengeServed ? 'valid' : 'pending',
            identifier: { type: 'dns', value: 'cert.example.com' },
            challenges: [{ type: 'http-01', token, url: `${acmeUrlBase}/chal/1` }]
          }));
        }
        if (req.url === '/chal/1') {
          const chRes = await httpRequest(panelPort, 'GET', `/.well-known/acme-challenge/${token}`);
          assert.equal(chRes.status, 200);
          challengeServed = chRes.body;
          res.writeHead(200, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ status: 'valid' }));
        }
        if (req.url === '/finalize/1') {
          const jws = JSON.parse(Buffer.concat(chunks).toString('utf8'));
          const payload = JSON.parse(Buffer.from(jws.payload, 'base64url').toString('utf8'));
          const csrPath = path.join(caDir, 'req.csr');
          const outPath = path.join(caDir, 'issued.pem');
          const extPath = path.join(caDir, 'san.ext');
          fs.writeFileSync(csrPath, Buffer.from(payload.csr, 'base64url'));
          fs.writeFileSync(extPath, 'subjectAltName=DNS:cert.example.com\n');
          const signed = spawnSync('openssl', ['x509', '-req', '-inform', 'DER', '-in', csrPath, '-CA', caCert, '-CAkey', caKey, '-CAcreateserial', '-extfile', extPath, '-out', outPath, '-days', '90']);
          assert.equal(signed.status, 0, String(signed.stderr || ''));
          issuedCertPem = fs.readFileSync(outPath, 'utf8');
          res.writeHead(200, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ status: 'valid', certificate: `${acmeUrlBase}/cert/1` }));
        }
        if (req.url === '/cert/1') {
          res.writeHead(200, { 'Content-Type': 'application/pem-certificate-chain' });
          return res.end(issuedCertPem);
        }
        res.writeHead(404); res.end('not found');
      });
    });
    await new Promise((r) => acmeSrv.listen(0, '127.0.0.1', r));
    acmeUrlBase = `http://127.0.0.1:${acmeSrv.address().port}`;

    az.BkCertManager.init(cfg, stateManager, {
      directoryUrl: `${acmeUrlBase}/directory`,
      onRenewed: () => { renewedCalls++; }
    });

    // Auth & CSRF guards on /api/cert*
    assert.equal((await httpRequest(panelPort, 'GET', '/az/api/cert')).status, 401);
    const login = await httpRequest(panelPort, 'POST', '/az/login', {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Host: 'cert.example.com' },
      body: 'password=' + encodeURIComponent('UnitTestPassword123!')
    });
    const cookie = (login.headers['set-cookie'] || [])[0].split(';')[0];
    assert.equal((await httpRequest(panelPort, 'POST', '/az/api/cert/renew', {
      headers: { Cookie: cookie, 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    })).status, 403);

    // Issue real CA-signed cert via ACME mock (includes badNonce retry + http-01 via Express + atomic write + onRenewed hook)
    const issued = await az.BkCertManager.issueOrRenew({ domain: 'cert.example.com', email: 'admin@example.com', skipTempHttp: true, pollMs: 10 });
    assert.equal(issued.ok, true);
    assert.equal(sentBadNonce, true);
    assert.ok(challengeServed.startsWith(token + '.'));
    assert.equal(renewedCalls, 1);
    assert.equal(issued.status.state, 'valid');
    assert.equal(issued.status.trusted, true);
    assert.equal(issued.status.selfSigned, false);
    assert.equal(issued.status.matchesDomain, true);

    // LinkGenerator must trust the CA-signed cert (insecure === false)
    const lgTrusted = new az.LinkGenerator(cfg, stateManager.state, 'cert.example.com');
    assert.equal(lgTrusted.insecure, false);

    // GET /api/cert reflects trusted cert; POST /api/cert/self-signed replaces it cleanly
    const certApi = JSON.parse((await httpRequest(panelPort, 'GET', '/az/api/cert', { headers: { Cookie: cookie } })).body);
    assert.equal(certApi.ok, true);
    assert.equal(certApi.cert.state, 'valid');

    const selfApi = JSON.parse((await httpRequest(panelPort, 'POST', '/az/api/cert/self-signed', {
      headers: { Cookie: cookie, 'X-BK-Req': '1', 'Content-Type': 'application/json' },
      body: JSON.stringify({ domain: 'cert.example.com' })
    })).body);
    assert.equal(selfApi.ok, true);
    assert.equal(selfApi.cert.state, 'self-signed');
    assert.equal(renewedCalls, 2);

    // Settings UI contains certificate section & renew button
    const html = fs.readFileSync(path.join(__dirname, '..', 'assets', 'panel-index.html'), 'utf8');
    assert.ok(html.includes('id="azsCertSection"'));
    assert.ok(html.includes('id="azCertRenewBtn"'));
    assert.ok(html.includes('id="azCertSelfBtn"'));
  } finally {
    az.BkCertManager.stopScheduler();
    if (panelSrv) await new Promise((r) => panelSrv.close(r));
    if (acmeSrv) await new Promise((r) => acmeSrv.close(r));
    if (prevPw === undefined) delete process.env.PANEL_PASSWORD; else process.env.PANEL_PASSWORD = prevPw;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

