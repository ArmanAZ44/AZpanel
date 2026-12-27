const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const az = require('../index.js');

function tmpDir(prefix = 'az-core-') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function sha256Hex(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function xrayAssetName() {
  const isWin = os.platform() === 'win32';
  const a = os.arch();
  const osType = isWin ? 'windows' : 'linux';
  const arch = a === 'arm64' ? 'arm64-v8a' : (a === 'arm' ? 'arm32-v7a' : '64');
  return `Xray-${osType}-${arch}.zip`;
}

function singBoxAssetName(ver) {
  const isWin = os.platform() === 'win32';
  const a = os.arch();
  const osType = isWin ? 'windows' : 'linux';
  const arch = a === 'arm64' ? 'arm64' : (a === 'arm' ? 'armv7' : 'amd64');
  return `sing-box-${ver}-${osType}-${arch}.${isWin ? 'zip' : 'tar.gz'}`;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) {
    c ^= b;
    for (let i = 0; i < 8; i++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeSingleFileZip(entryName, data) {
  const nameBuf = Buffer.from(entryName);
  const c = crc32(data);
  const lfh = Buffer.alloc(30);
  lfh.writeUInt32LE(0x04034b50, 0); lfh.writeUInt16LE(20, 4); lfh.writeUInt32LE(c, 14);
  lfh.writeUInt32LE(data.length, 18); lfh.writeUInt32LE(data.length, 22); lfh.writeUInt16LE(nameBuf.length, 26);
  const cd = Buffer.alloc(46);
  cd.writeUInt32LE(0x02014b50, 0); cd.writeUInt16LE(20, 4); cd.writeUInt16LE(20, 6); cd.writeUInt32LE(c, 16);
  cd.writeUInt32LE(data.length, 20); cd.writeUInt32LE(data.length, 24); cd.writeUInt16LE(nameBuf.length, 28);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0); eocd.writeUInt16LE(1, 8); eocd.writeUInt16LE(1, 10);
  eocd.writeUInt32LE(cd.length + nameBuf.length, 12); eocd.writeUInt32LE(lfh.length + nameBuf.length + data.length, 16);
  return Buffer.concat([lfh, nameBuf, data, cd, nameBuf, eocd]);
}

function makeXrayZip(payloadBuf) {
  const exeName = os.platform() === 'win32' ? 'xray.exe' : 'xray';
  return makeSingleFileZip(exeName, payloadBuf);
}

function makeSingBoxArchive(ver, payloadBuf) {
  if (os.platform() === 'win32') return makeSingleFileZip('sing-box.exe', payloadBuf);
  const root = tmpDir('az-sb-tar-');
  try {
    const dirName = `sing-box-${ver}-linux-amd64`;
    const sub = path.join(root, dirName);
    fs.mkdirSync(sub, { recursive: true });
    fs.writeFileSync(path.join(sub, 'sing-box'), payloadBuf);
    const out = path.join(root, 'sb.tar.gz');
    const r = spawnSync('tar', ['-czf', out, '-C', root, dirName], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr || 'tar failed');
    return fs.readFileSync(out);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

test('BkCoreUpdater rejects non-official or non-HTTPS download URLs and drops cloudflared', () => {
  assert.equal('cloudflared' in az.BkCoreUpdater.CORES, false);
  assert.equal(az.BkCoreUpdater.isValidCore('cloudflared'), false);
  assert.throws(() => az.BkCoreUpdater.assertOfficialHttps('http://github.com/patterniha/Xray-core/releases', false));
  assert.throws(() => az.BkCoreUpdater.assertOfficialHttps('https://evil.example.com/xray.zip', false));
  assert.doesNotThrow(() => az.BkCoreUpdater.assertOfficialHttps('https://api.github.com/repos/patterniha/Xray-core/releases', false));
  assert.doesNotThrow(() => az.BkCoreUpdater.assertOfficialHttps('https://github.com/SagerNet/sing-box/releases/download/v1.14.4/a.tar.gz', false));
});

test('BkCoreUpdater uses patterniha/Xray-core and invalidates stale cached Xray releases from other repos', async () => {
  assert.equal(az.BkCoreUpdater.CORES.xray.repo, 'patterniha/Xray-core');
  const dir = tmpDir('az-xray-repo-');
  const cfg = JSON.parse(JSON.stringify(az.BK_CONFIG));
  cfg.paths = {
    dataDir: dir,
    singboxBin: path.join(dir, 'sing-box'),
    xrayBin: path.join(dir, 'xray')
  };
  const hooks = {
    getVersions: () => ({ singbox: '1.14.4', xray: '26.12.22' }),
    getCoreConfigPath: () => '',
    restartSingleCore: async () => ({ ok: true })
  };
  const seeded = {
    lastCheckAt: Date.now(),
    lastCheckError: 'old error',
    releases: {
      'sing-box': {
        checkedAt: Date.now(),
        items: [{
          version: '1.14.4',
          tag: 'v1.14.4',
          prerelease: false,
          notesUrl: 'https://github.com/SagerNet/sing-box/releases/tag/v1.14.4',
          assetUrl: 'https://github.com/SagerNet/sing-box/releases/download/v1.14.4/sing-box-1.14.4-linux-amd64.tar.gz'
        }]
      },
      'xray': {
        checkedAt: Date.now(),
        items: [{
          version: '26.12.22',
          tag: 'v26.12.22',
          prerelease: false,
          notesUrl: 'https://github.com/XTLS/Xray-core/releases/tag/v26.12.22',
          assetUrl: 'https://github.com/XTLS/Xray-core/releases/download/v26.12.22/Xray-linux-64.zip'
        }]
      }
    },
    history: [],
    autoUpdate: {
      'sing-box': { enabled: false, windowStart: '03:00', windowEnd: '05:00' },
      'xray': { enabled: true, windowStart: '02:00', windowEnd: '04:00' }
    }
  };
  fs.writeFileSync(path.join(dir, 'core-updates.json'), JSON.stringify(seeded));

  const requestedUrls = [];
  const fakeFetch = async (url) => {
    requestedUrls.push(String(url));
    if (String(url).includes('/repos/patterniha/Xray-core/releases?per_page=15')) {
      return {
        status: 200,
        data: JSON.stringify([{
          tag_name: 'v26.12.25',
          prerelease: false,
          draft: false,
          published_at: '2026-12-25T21:04:51Z',
          html_url: 'https://github.com/patterniha/Xray-core/releases/tag/v26.12.25',
          assets: []
        }])
      };
    }
    return { status: 200, data: JSON.stringify([]) };
  };

  try {
    az.BkCoreUpdater.init(dir, cfg, hooks, { fetcher: fakeFetch });
    const stBefore = az.BkCoreUpdater.status(cfg, hooks);
    assert.equal(stBefore.lastCheckAt, 0);
    assert.equal(stBefore.lastCheckError, '');
    assert.deepEqual(stBefore.cores.map((c) => c.id).sort(), ['sing-box', 'xray']);
    const xrBefore = stBefore.cores.find((c) => c.id === 'xray');
    const sbBefore = stBefore.cores.find((c) => c.id === 'sing-box');
    assert.equal(xrBefore.repo, 'patterniha/Xray-core');
    assert.equal(xrBefore.releases.length, 0);
    assert.equal(xrBefore.autoUpdate.enabled, true);
    assert.equal(sbBefore.latestStable, '1.14.4');

    await az.BkCoreUpdater.checkAll();
    assert.ok(requestedUrls.includes('https://api.github.com/repos/patterniha/Xray-core/releases?per_page=15'));
    const stAfter = az.BkCoreUpdater.status(cfg, hooks);
    const xrAfter = stAfter.cores.find((c) => c.id === 'xray');
    assert.equal(xrAfter.latestStable, '26.12.25');
    assert.equal(xrAfter.updateAvailable, true);
    assert.equal(xrAfter.latestNotesUrl, 'https://github.com/patterniha/Xray-core/releases/tag/v26.12.25');
  } finally {
    az.BkCoreUpdater.stopScheduler();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('BkCoreUpdater handles check, success, bad checksum, incompatible config, and rollback', async () => {
  const dir = tmpDir();
  const binDir = path.join(dir, 'bin');
  fs.mkdirSync(binDir, { recursive: true });
  const xrName = xrayAssetName();
  const xrBin = path.join(binDir, os.platform() === 'win32' ? 'xray.exe' : 'xray');
  const sbBin = path.join(binDir, os.platform() === 'win32' ? 'sing-box.exe' : 'sing-box');

  const origBytes = Buffer.from('ORIGINAL-XRAY-V1');
  fs.writeFileSync(xrBin, origBytes);

  const cfg = JSON.parse(JSON.stringify(az.BK_CONFIG));
  cfg.paths = { dataDir: dir, singboxBin: sbBin, xrayBin: xrBin };

  let restartBehavior = 'ok';
  const hooks = {
    getVersions: () => ({ singbox: '1.14.0', xray: '26.1.0' }),
    getCoreConfigPath: () => '',
    async restartSingleCore() {
      if (restartBehavior === 'fail') return { ok: false, error: 'شبیه‌سازی خطای راه‌اندازی' };
      return { ok: true, running: true };
    }
  };

  const goodPayload = Buffer.from('FAKE-PAYLOAD-NOT-EXECUTABLE');
  const goodZip = makeXrayZip(goodPayload);
  const goodSha = sha256Hex(goodZip);
  let mode = 'good';

  const fakeFetch = async (url) => {
    const s = String(url);
    if (s.includes('/releases?per_page=15')) {
      return {
        status: 200,
        data: JSON.stringify([
          {
            tag_name: 'v27.0.0-rc1',
            prerelease: true,
            draft: false,
            published_at: '2026-12-01T00:00:00Z',
            html_url: 'https://github.com/patterniha/Xray-core/releases/tag/v27.0.0-rc1',
            assets: [{ name: xrName, browser_download_url: `https://github.com/patterniha/Xray-core/releases/download/v27.0.0-rc1/${xrName}`, digest: `sha256:${goodSha}` }]
          },
          {
            tag_name: 'v26.8.0',
            prerelease: false,
            draft: false,
            published_at: '2026-11-15T00:00:00Z',
            html_url: 'https://github.com/patterniha/Xray-core/releases/tag/v26.8.0',
            assets: [{ name: xrName, browser_download_url: `https://github.com/patterniha/Xray-core/releases/download/v26.8.0/${xrName}`, digest: `sha256:${goodSha}` }]
          }
        ])
      };
    }
    if (s.includes('/releases/tags/v26.8.0')) {
      return {
        status: 200,
        data: JSON.stringify({
          tag_name: 'v26.8.0',
          assets: [{
            name: xrName,
            browser_download_url: `https://github.com/patterniha/Xray-core/releases/download/v26.8.0/${xrName}`,
            digest: mode === 'no-checksum' ? undefined : `sha256:${goodSha}`
          }]
        })
      };
    }
    if (s.endsWith(xrName)) {
      return { status: 200, data: mode === 'bad-sha' ? Buffer.from('CORRUPTED-BYTES') : goodZip };
    }
    throw new Error('unexpected url: ' + s);
  };

  try {
    az.BkCoreUpdater.init(dir, cfg, hooks, { fetcher: fakeFetch });

    // 1. Check releases: stable latest ignores pre-release
    await az.BkCoreUpdater.checkAll();
    const st = az.BkCoreUpdater.status(cfg, hooks);
    const xr = st.cores.find((c) => c.id === 'xray');
    assert.equal(xr.latestStable, '26.8.0');
    assert.equal(xr.updateAvailable, true);
    assert.equal(xr.releases[0].prerelease, true);
    assert.equal(xr.autoUpdate.enabled, false);

    // 2. Missing checksum aborts safely
    mode = 'no-checksum';
    const rNoSha = await az.BkCoreUpdater.install('xray', '26.8.0');
    assert.equal(rNoSha.ok, false);
    assert.match(rNoSha.error, /Checksum/);
    assert.deepEqual(fs.readFileSync(xrBin), origBytes);

    // 3. Bad download / SHA-256 mismatch aborts safely
    mode = 'bad-sha';
    const rBadSha = await az.BkCoreUpdater.install('xray', '26.8.0');
    assert.equal(rBadSha.ok, false);
    assert.match(rBadSha.error, /SHA-256/);
    assert.deepEqual(fs.readFileSync(xrBin), origBytes);

    // 4. Non-runnable binary fails smoke check before swap
    mode = 'good';
    const rBadBin = await az.BkCoreUpdater.install('xray', '26.8.0');
    assert.equal(rBadBin.ok, false);
    assert.deepEqual(fs.readFileSync(xrBin), origBytes);

    // 5. Auto-update settings validate HH:MM
    assert.equal(az.BkCoreUpdater.updateAutoSettings('xray', { enabled: true, windowStart: '99:00', windowEnd: '05:00' }).ok, false);
    assert.equal(az.BkCoreUpdater.updateAutoSettings('xray', { enabled: true, windowStart: '02:30', windowEnd: '04:30' }).ok, true);

    // 6. Rollback, success swap, concurrency mutex, and incompatible config check
    const stubBin = Buffer.from('VERIFIED-XRAY-BIN-V2');
    const stubZip = makeXrayZip(stubBin);
    const stubSha = sha256Hex(stubZip);
    let delayMs = 0;

    const fullHooks = {
      getVersions: () => ({ singbox: '1.14.0', xray: '26.1.0' }),
      getCoreConfigPath: () => '',
      async restartSingleCore() {
        if (restartBehavior === 'fail') return { ok: false, error: 'شبیه‌سازی خطای راه‌اندازی' };
        return { ok: true, running: true };
      }
    };
    const stubRunner = (cmd, args) => {
      if (args.includes('check') || args.includes('-test')) return { status: 1, stderr: 'unknown field x' };
      return { status: 0, stdout: 'Xray 26.8.0' };
    };
    const stubFetch = async (u) => {
      if (delayMs) await new Promise((r) => setTimeout(r, delayMs));
      if (String(u).includes('/tags/')) {
        return {
          status: 200,
          data: JSON.stringify({
            tag_name: 'v26.8.0',
            assets: [{ name: xrName, browser_download_url: `https://github.com/patterniha/Xray-core/releases/download/v26.8.0/${xrName}`, digest: `sha256:${stubSha}` }]
          })
        };
      }
      return { status: 200, data: stubZip };
    };

    az.BkCoreUpdater.init(dir, cfg, fullHooks, { fetcher: stubFetch, runner: stubRunner });
    restartBehavior = 'fail';
    const rRb = await az.BkCoreUpdater.install('xray', '26.8.0');
    assert.equal(rRb.ok, false);
    assert.equal(rRb.rolledBack, true);
    assert.deepEqual(fs.readFileSync(xrBin), origBytes);

    restartBehavior = 'ok';
    const rOk = await az.BkCoreUpdater.install('xray', '26.8.0');
    assert.equal(rOk.ok, true);
    assert.deepEqual(fs.readFileSync(xrBin), stubBin);

    delayMs = 80;
    const p1 = az.BkCoreUpdater.install('xray', '26.8.0');
    await assert.rejects(() => az.BkCoreUpdater.install('xray', '26.8.0'), /در حال اجرا/);
    await p1;
    delayMs = 0;

    // Incompatible config test on sing-box archive
    const sbCfgPath = path.join(dir, 'sb-test.json');
    fs.writeFileSync(sbCfgPath, '{"inbounds":[]}');
    const sbOrig = Buffer.from('OLD-SB-V1');
    fs.writeFileSync(sbBin, sbOrig);
    const sbAsset = singBoxAssetName('1.14.5');
    const sbArchive = makeSingBoxArchive('1.14.5', Buffer.from('NEW-SB-V2'));
    const sbSha = sha256Hex(sbArchive);
    az.BkCoreUpdater.init(dir, cfg, {
      getVersions: () => ({ singbox: '1.14.4', xray: '26.8.0' }),
      getCoreConfigPath: (id) => (id === 'sing-box' ? sbCfgPath : ''),
      restartSingleCore: async () => ({ ok: true, running: true })
    }, {
      runner: stubRunner,
      fetcher: async (u) => {
        if (String(u).includes('/tags/')) {
          return {
            status: 200,
            data: JSON.stringify({
              tag_name: 'v1.14.5',
              assets: [{ name: sbAsset, browser_download_url: `https://github.com/SagerNet/sing-box/releases/download/v1.14.5/${sbAsset}`, digest: `sha256:${sbSha}` }]
            })
          };
        }
        return { status: 200, data: sbArchive };
      }
    });
    const rIncompat = await az.BkCoreUpdater.install('sing-box', '1.14.5');
    assert.equal(rIncompat.ok, false);
    assert.match(rIncompat.error, /سازگار نیست/);
    assert.deepEqual(fs.readFileSync(sbBin), sbOrig);

    const hist = az.BkCoreUpdater.status(cfg, hooks).history;
    assert.ok(hist.length >= 5);
  } finally {
    az.BkCoreUpdater.stopScheduler();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('BkCoreUpdater maps friendly rate-limit and offline errors', async () => {
  const dir = tmpDir('az-neterr-');
  const cfg = JSON.parse(JSON.stringify(az.BK_CONFIG));
  cfg.paths = { dataDir: dir, singboxBin: path.join(dir, 'sb'), xrayBin: path.join(dir, 'xr') };
  const hooks = { getVersions: () => ({ singbox: '1.14.0', xray: '26.1.0' }), getCoreConfigPath: () => '', restartSingleCore: async () => ({ ok: true }) };
  let mode = 'ratelimit';
  const fetcher = async () => {
    if (mode === 'ratelimit') {
      const e = new Error('Request failed with status code 403');
      e.response = { status: 403, headers: { 'x-ratelimit-remaining': '0' } };
      throw e;
    }
    const e = new Error('getaddrinfo ENOTFOUND api.github.com');
    e.code = 'ENOTFOUND';
    throw e;
  };
  try {
    az.BkCoreUpdater.init(dir, cfg, hooks, { fetcher });
    await az.BkCoreUpdater.checkAll();
    assert.match(az.BkCoreUpdater.status(cfg, hooks).lastCheckError, /Rate Limit|محدودیت/);
    mode = 'offline';
    await az.BkCoreUpdater.checkAll();
    assert.match(az.BkCoreUpdater.status(cfg, hooks).lastCheckError, /اینترنت/);
  } finally {
    az.BkCoreUpdater.stopScheduler();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('BkPanelUpdater handles check, success preserving dataDir, bad checksum, failed download, and rollback', async () => {
  const root = tmpDir('az-panel-upd-');
  const appDir = path.join(root, 'app');
  const dataDir = path.join(root, 'data');
  fs.mkdirSync(path.join(appDir, 'assets'), { recursive: true });
  fs.mkdirSync(dataDir, { recursive: true });

  const oldIndex = 'module.exports = { v: "1.0.0" };\n';
  const newIndex = 'module.exports = { v: "1.2.0" };\n';
  const badSyntaxIndex = 'module.exports = { v: ;\n';
  fs.writeFileSync(path.join(appDir, 'package.json'), JSON.stringify({ name: 'az-panel', version: '1.0.0', repository: 'https://github.com/ArmanAZ44/AZpanel.git' }));
  fs.writeFileSync(path.join(appDir, 'index.js'), oldIndex);
  fs.writeFileSync(path.join(appDir, 'assets', 'keep.txt'), 'old-asset');
  const sentinelUsers = JSON.stringify({ users: [{ id: 'u1', name: 'Ali' }] });
  fs.writeFileSync(path.join(dataDir, 'users.json'), sentinelUsers);
  fs.writeFileSync(path.join(dataDir, 'settings.json'), '{"secret":"keep-me"}');

  function makeTarball(indexContent, pkgVer, outName) {
    const dir = path.join(root, 'tar-' + outName);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(path.join(dir, 'assets'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'az-panel', version: pkgVer }));
    fs.writeFileSync(path.join(dir, 'index.js'), indexContent);
    fs.writeFileSync(path.join(dir, 'assets', 'keep.txt'), 'new-asset-' + pkgVer);
    const outTar = path.join(root, outName + '.tar.gz');
    const r = spawnSync('tar', ['-czf', outTar, '-C', dir, '.'], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr || 'tar failed');
    return fs.readFileSync(outTar);
  }

  const goodTar = makeTarball(newIndex, '1.2.0', 'good');
  const goodSha = sha256Hex(goodTar);
  const badSyntaxTar = makeTarball(badSyntaxIndex, '1.3.0', 'badsyntax');
  const badSyntaxSha = sha256Hex(badSyntaxTar);

  let mode = 'good';
  let restartedTo = '';
  const fakeFetch = async (url) => {
    const s = String(url);
    if (s.includes('/releases?per_page=10')) {
      if (mode === 'offline') { const e = new Error('ENOTFOUND'); e.code = 'ENOTFOUND'; throw e; }
      if (mode === 'ratelimit') { const e = new Error('403'); e.response = { status: 403, headers: { 'x-ratelimit-remaining': '0' } }; throw e; }
      const isBadSyn = mode === 'badsyntax';
      const sha = isBadSyn ? badSyntaxSha : goodSha;
      const ver = isBadSyn ? '1.3.0' : '1.2.0';
      return {
        status: 200,
        data: JSON.stringify([
          { tag_name: 'v2.0.0-beta.1', prerelease: true, draft: false, assets: [] },
          {
            tag_name: `v${ver}`, prerelease: false, draft: false,
            html_url: `https://github.com/ArmanAZ44/AZpanel/releases/tag/v${ver}`,
            assets: [
              { name: `az-panel-v${ver}.tar.gz`, browser_download_url: `https://github.com/ArmanAZ44/AZpanel/releases/download/v${ver}/az-panel-v${ver}.tar.gz`, digest: `sha256:${sha}` },
              { name: `az-panel-v${ver}.tar.gz.sha256`, browser_download_url: `https://github.com/ArmanAZ44/AZpanel/releases/download/v${ver}/az-panel-v${ver}.tar.gz.sha256` }
            ]
          }
        ])
      };
    }
    if (s.endsWith('.sha256')) return { status: 200, data: `${goodSha}  az-panel-v1.2.0.tar.gz\n` };
    if (s.endsWith('.tar.gz')) {
      if (mode === 'badsha') return { status: 200, data: Buffer.from('CORRUPT-TAR') };
      if (mode === 'badsyntax') return { status: 200, data: badSyntaxTar };
      if (mode === 'dlfail') { const e = new Error('ECONNRESET'); e.code = 'ECONNRESET'; throw e; }
      return { status: 200, data: goodTar };
    }
    throw new Error('unexpected url: ' + s);
  };

  try {
    az.BkPanelUpdater.init(dataDir, { appDir, fetcher: fakeFetch, restartFn: async (v) => { restartedTo = v; } });
    mode = 'offline';
    assert.match((await az.BkPanelUpdater.check()).lastCheckError, /اینترنت/);
    mode = 'ratelimit';
    assert.match((await az.BkPanelUpdater.check()).lastCheckError, /Rate Limit|محدودیت/);

    mode = 'good';
    const st = await az.BkPanelUpdater.check();
    assert.equal(st.installed, '1.0.0');
    assert.equal(st.latest, '1.2.0');
    assert.equal(st.updateAvailable, true);

    mode = 'badsha';
    const rBad = await az.BkPanelUpdater.install();
    assert.equal(rBad.ok, false);
    assert.match(rBad.error, /SHA-256/);
    assert.equal(fs.readFileSync(path.join(appDir, 'index.js'), 'utf8'), oldIndex);

    mode = 'dlfail';
    const rDl = await az.BkPanelUpdater.install();
    assert.equal(rDl.ok, false);
    assert.match(rDl.error, /اینترنت/);
    assert.equal(fs.readFileSync(path.join(appDir, 'index.js'), 'utf8'), oldIndex);

    mode = 'badsyntax';
    await az.BkPanelUpdater.check();
    const rSyn = await az.BkPanelUpdater.install();
    assert.equal(rSyn.ok, false);
    assert.match(rSyn.error, /نحو/);
    assert.equal(fs.readFileSync(path.join(appDir, 'index.js'), 'utf8'), oldIndex);

    mode = 'good';
    await az.BkPanelUpdater.check();
    const rOk = await az.BkPanelUpdater.install();
    assert.equal(rOk.ok, true);
    assert.equal(rOk.restarting, true);
    assert.equal(restartedTo, '1.2.0');
    assert.equal(fs.readFileSync(path.join(appDir, 'index.js'), 'utf8'), newIndex);
    assert.equal(fs.readFileSync(path.join(appDir, 'assets', 'keep.txt'), 'utf8'), 'new-asset-1.2.0');
    assert.equal(fs.readFileSync(path.join(dataDir, 'users.json'), 'utf8'), sentinelUsers);
    assert.equal(fs.readFileSync(path.join(dataDir, 'settings.json'), 'utf8'), '{"secret":"keep-me"}');

    az.BkPanelUpdater.init(dataDir, { appDir, fetcher: fakeFetch });
    const afterBoot = az.BkPanelUpdater.status();
    assert.equal(afterBoot.installed, '1.2.0');
    assert.equal(afterBoot.lastResult && afterBoot.lastResult.ok, true);
    assert.match(afterBoot.lastResult.message, /1\.2\.0/);

    const autoOn = az.BkPanelUpdater.setAutoUpdate(true);
    assert.equal(autoOn.autoUpdate, true);
    az.BkPanelUpdater.init(dataDir, { appDir, fetcher: fakeFetch });
    assert.equal(az.BkPanelUpdater.status().autoUpdate, true);

    const travTarPath = path.join(root, 'trav.tar.gz');
    const evilFile = path.join(root, 'evil.js');
    fs.writeFileSync(evilFile, 'evil');
    const tr = spawnSync('tar', ['-czf', travTarPath, '--transform=s|.*|../evil.js|', evilFile], { encoding: 'utf8' });
    if (tr.status === 0) {
      const travBuf = fs.readFileSync(travTarPath);
      const travSha = sha256Hex(travBuf);
      const travFetch = async (u) => {
        if (String(u).includes('/releases?per_page=10')) {
          return { status: 200, data: JSON.stringify([{ tag_name: 'v9.9.9', prerelease: false, draft: false, assets: [{ name: 'az-panel-v9.9.9.tar.gz', browser_download_url: 'https://github.com/ArmanAZ44/AZpanel/releases/download/v9.9.9/az-panel-v9.9.9.tar.gz', digest: `sha256:${travSha}` }] }]) };
        }
        return { status: 200, data: travBuf };
      };
      az.BkPanelUpdater.init(dataDir, { appDir, fetcher: travFetch });
      await az.BkPanelUpdater.check();
      const rTrav = await az.BkPanelUpdater.install();
      assert.equal(rTrav.ok, false);
      assert.match(rTrav.error, /ناامن/);
      assert.equal(fs.existsSync(path.join(root, 'evil.js')), true);
    }
  } finally {
    az.BkPanelUpdater.stopScheduler();
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('BkCoreUpdater tracks real download bytes, 7 stages to 100%, and rolls back on health check failure', async () => {
  const dir = tmpDir('az-prog-');
  const binDir = path.join(dir, 'bin');
  fs.mkdirSync(binDir, { recursive: true });
  const xrName = xrayAssetName();
  const xrBin = path.join(binDir, os.platform() === 'win32' ? 'xray.exe' : 'xray');
  const origBytes = Buffer.from('ORIG-XRAY-V1');
  fs.writeFileSync(xrBin, origBytes);
  const newBytes = Buffer.from('NEW-XRAY-V2-PAYLOAD-BYTES-0123456789');
  const newZip = makeXrayZip(newBytes);
  const newSha = sha256Hex(newZip);

  const cfg = JSON.parse(JSON.stringify(az.BK_CONFIG));
  cfg.paths = { dataDir: dir, singboxBin: path.join(binDir, 'sb'), xrayBin: xrBin };

  const observed = [];
  let healthOk = true;
  const hooks = {
    getVersions: () => ({ xray: '26.1.0' }),
    getCoreConfigPath: () => '',
    async restartSingleCore() { return { ok: true, running: true }; },
    async healthCheckCore() {
      const p = az.BkCoreUpdater.status(cfg, hooks).progress;
      observed.push({ stage: p.stage, pct: p.percent });
      return healthOk ? { ok: true } : { ok: false, error: 'پاسخ سلامت ناموفق بود' };
    }
  };
  const fetcher = async (url, opts = {}) => {
    const s = String(url);
    if (s.includes('/releases/tags/')) {
      return {
        status: 200,
        data: JSON.stringify({
          tag_name: 'v26.12.2',
          assets: [{ name: xrName, size: newZip.length, browser_download_url: `https://github.com/patterniha/Xray-core/releases/download/v26.12.2/${xrName}`, digest: `sha256:${newSha}` }]
        })
      };
    }
    if (typeof opts.onDownloadProgress === 'function') {
      opts.onDownloadProgress({ loaded: Math.floor(newZip.length / 2), total: newZip.length });
      const mid = az.BkCoreUpdater.status(cfg, hooks).progress;
      observed.push({ stage: mid.stage, pct: mid.percent, loaded: mid.bytesReceived, total: mid.bytesTotal });
      opts.onDownloadProgress({ loaded: newZip.length, total: newZip.length });
    }
    return { status: 200, data: newZip };
  };

  try {
    az.BkCoreUpdater.init(dir, cfg, hooks, { fetcher, runner: () => ({ status: 0, stdout: 'Xray 26.12.2' }) });
    const okRes = await az.BkCoreUpdater.install('xray', '26.12.2');
    assert.equal(okRes.ok, true);
    const doneProg = az.BkCoreUpdater.status(cfg, hooks).progress;
    assert.equal(doneProg.stage, 'done');
    assert.equal(doneProg.percent, 100);
    assert.equal(doneProg.bytesReceived, newZip.length);
    for (const k of ['download', 'verify', 'backup', 'test', 'install', 'restart', 'health_check']) {
      assert.equal(doneProg.stages[k], 'done', `Expected stage ${k} to be done`);
    }
    const dlObs = observed.find((o) => o.stage === 'download');
    assert.ok(dlObs && dlObs.pct > 0 && dlObs.pct < 55 && dlObs.loaded > 0 && dlObs.total === newZip.length);
    const hcObs = observed.find((o) => o.stage === 'health_check');
    assert.ok(hcObs && hcObs.pct >= 94 && hcObs.pct < 100);
    assert.deepEqual(fs.readFileSync(xrBin), newBytes);

    fs.writeFileSync(xrBin, origBytes);
    healthOk = false;
    const failRes = await az.BkCoreUpdater.install('xray', '26.12.2');
    assert.equal(failRes.ok, false);
    assert.equal(failRes.rolledBack, true);
    assert.equal(failRes.failedStage, 'health_check');
    const failProg = az.BkCoreUpdater.status(cfg, hooks).progress;
    assert.equal(failProg.stage, 'failed');
    assert.equal(failProg.rolledBack, true);
    assert.ok(failProg.percent < 100);
    assert.equal(failProg.stages.health_check, 'failed');
    assert.deepEqual(fs.readFileSync(xrBin), origBytes);
  } finally {
    az.BkCoreUpdater.stopScheduler();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('BkCoreUpdater and BkPanelUpdater fall back to zero-quota releases/latest redirect on GitHub 403 rate limit', async () => {
  const dir = tmpDir('az-redir-fb-');
  const binDir = path.join(dir, 'bin');
  fs.mkdirSync(binDir, { recursive: true });
  const xrName = xrayAssetName();
  const xrBin = path.join(binDir, os.platform() === 'win32' ? 'xray.exe' : 'xray');
  const newPayload = Buffer.from('VERIFIED-XRAY-REDIRECT-PAYLOAD');
  const newZip = makeXrayZip(newPayload);
  const newSha = sha256Hex(newZip);

  const cfg = JSON.parse(JSON.stringify(az.BK_CONFIG));
  cfg.paths = { dataDir: dir, singboxBin: path.join(binDir, 'sb'), xrayBin: xrBin };
  const hooks = { getVersions: () => ({ singbox: '1.14.0', xray: '' }), getCoreConfigPath: () => '', restartSingleCore: async () => ({ ok: true }) };

  const fetcher = async (url) => {
    const s = String(url);
    if (s.includes('api.github.com')) {
      const e = new Error('Request failed with status code 403');
      e.response = { status: 403, headers: { 'x-ratelimit-remaining': '0' } };
      throw e;
    }
    if (s === 'https://github.com/SagerNet/sing-box/releases/latest') {
      return { status: 302, data: '', headers: { location: 'https://github.com/SagerNet/sing-box/releases/tag/v1.14.11' } };
    }
    if (s === 'https://github.com/patterniha/Xray-core/releases/latest') {
      return { status: 302, data: '', headers: { location: 'https://github.com/patterniha/Xray-core/releases/tag/v26.12.27' } };
    }
    if (s.endsWith(xrName + '.dgst')) {
      return { status: 200, data: `SHA2-256=${newSha}\n`, headers: {} };
    }
    if (s.endsWith(xrName)) {
      return { status: 200, data: newZip, headers: {} };
    }
    if (s === 'https://github.com/ArmanAZ44/AZpanel/releases/latest') {
      return { status: 302, data: '', headers: { location: 'https://github.com/ArmanAZ44/AZpanel/releases/tag/v4.9.9' } };
    }
    throw new Error('404: ' + s);
  };

  try {
    az.BkCoreUpdater.init(dir, cfg, hooks, { fetcher, runner: () => ({ status: 0, stdout: 'Xray 26.12.27' }) });
    await az.BkCoreUpdater.checkAll();
    const st = az.BkCoreUpdater.status(cfg, hooks);
    assert.equal(st.lastCheckError, '');
    const sb = st.cores.find((c) => c.id === 'sing-box');
    const xr = st.cores.find((c) => c.id === 'xray');
    assert.equal(sb.latestStable, '1.14.11');
    assert.equal(xr.latestStable, '26.12.27');
    assert.equal(xr.exists, false);
    assert.equal(xr.canInstall, true, 'Missing xray should expose canInstall=true');

    const inst = await az.BkCoreUpdater.install('xray', '26.12.27');
    assert.equal(inst.ok, true);
    assert.deepEqual(fs.readFileSync(xrBin), newPayload);

    const appDir = path.join(dir, 'app');
    fs.mkdirSync(appDir, { recursive: true });
    fs.writeFileSync(path.join(appDir, 'package.json'), JSON.stringify({ name: 'az-panel', version: '4.0.5', repository: 'https://github.com/ArmanAZ44/AZpanel.git' }));
    az.BkPanelUpdater.init(dir, { appDir, fetcher });
    const pSt = await az.BkPanelUpdater.check();
    assert.equal(pSt.lastCheckError, '');
    assert.equal(pSt.latest, '4.9.9');
    assert.equal(pSt.updateAvailable, true);
    assert.equal(pSt.hasAsset, true);
  } finally {
    az.BkCoreUpdater.stopScheduler();
    az.BkPanelUpdater.stopScheduler();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
