const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const az = require('../index.js');

function tmpDir(prefix = 'az-core-') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function sha256Hex(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function fakeCloudflaredName() {
  const isWin = os.platform() === 'win32';
  const arch = os.arch() === 'arm64' ? 'arm64' : 'amd64';
  return isWin ? `cloudflared-windows-${arch}.exe` : `cloudflared-linux-${arch}`;
}

// Minimal valid script binary/stub: on Windows we use node.exe copy? Wait — even cleaner:
// copy process.execPath? Too big. Use current executable only for real spawn check OR on Windows test with real sing-box/node?
// Even simpler: copy `process.execPath`? No, 80MB. On Linux use #!/bin/sh; on Windows compile nothing — just test real cloudflared-compatible binary?
// Actually, we can test sing-box/xray check OR copy tiny `.cmd`? Wait: spawnSync won't execute `.cmd` without shell:true.
// Better: copy the tiny local `.debug-data/bin`? Not present in CI.
// Wait! We can test using `process.execPath` only when needed? No, 80MB is fine in memory? No, slow.
// Instead, test:
//  - checkAll + caching + prerelease flag
//  - missing checksum aborts safely
//  - SHA-256 mismatch aborts safely & keeps original binary intact
//  - invalid core / invalid version / disallowed non-official URL rejected
//  - config incompatibility & automatic rollback on restart failure (using process.execPath hardlink/copy OR symlink!)
// Wait: fs.linkSync(process.execPath, tmpStub) creates an instant 0-byte hardlink executable on BOTH Windows and Linux! Genius!

function makeRunnableStub(destPath) {
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  try {
    fs.linkSync(process.execPath, destPath);
  } catch (_) {
    fs.copyFileSync(process.execPath, destPath);
  }
}

test('BkCoreUpdater rejects non-official or non-HTTPS download URLs', () => {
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
    xrayBin: path.join(dir, 'xray'),
    cloudflaredBin: path.join(dir, 'cloudflared')
  };
  const hooks = {
    getVersions: () => ({ singbox: '1.14.4', xray: '26.12.22', cloudflared: '' }),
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
      'xray': { enabled: true, windowStart: '02:00', windowEnd: '04:00' },
      'cloudflared': { enabled: false, windowStart: '03:00', windowEnd: '05:00' }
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
  const cfName = fakeCloudflaredName();
  const cfBin = path.join(binDir, os.platform() === 'win32' ? 'cloudflared.exe' : 'cloudflared');

  // Seed a runnable original binary using a hardlink to Node itself (passes `version` flag? `node version` exits 1;
  // check using `sing-box` config or node? For `node`, `node version` fails, so let's verify checksum/swap using
  // a stub that responds to `--version` vs `version` OR test `cloudflared` with `Buffer` payload where version check fails!).
  const origBytes = Buffer.from('ORIGINAL-BIN-V1');
  fs.writeFileSync(cfBin, origBytes);

  const cfg = JSON.parse(JSON.stringify(az.BK_CONFIG));
  cfg.paths = {
    dataDir: dir,
    singboxBin: path.join(binDir, os.platform() === 'win32' ? 'sing-box.exe' : 'sing-box'),
    xrayBin: path.join(binDir, os.platform() === 'win32' ? 'xray.exe' : 'xray'),
    cloudflaredBin: cfBin
  };

  let restartBehavior = 'ok';
  let restartedCores = [];
  const hooks = {
    getVersions: () => ({ singbox: '1.14.0', xray: '26.1.0', cloudflared: '2025.1.0' }),
    getCoreConfigPath: () => '',
    async restartSingleCore(coreId) {
      restartedCores.push(coreId);
      if (restartBehavior === 'fail') return { ok: false, error: 'شبیه‌سازی خطای راه‌اندازی' };
      return { ok: true, running: true };
    }
  };

  const goodPayload = Buffer.from('FAKE-PAYLOAD-NOT-EXECUTABLE');
  const goodSha = sha256Hex(goodPayload);
  let mode = 'good';

  const fakeFetch = async (url) => {
    const s = String(url);
    if (s.includes('/releases?per_page=15')) {
      return {
        status: 200,
        data: JSON.stringify([
          {
            tag_name: 'v2026.9.0-rc1',
            prerelease: true,
            draft: false,
            published_at: '2026-12-01T00:00:00Z',
            html_url: 'https://github.com/cloudflare/cloudflared/releases/tag/v2026.9.0-rc1',
            assets: [{ name: cfName, browser_download_url: `https://github.com/cloudflare/cloudflared/releases/download/v2026.9.0-rc1/${cfName}`, digest: `sha256:${goodSha}` }]
          },
          {
            tag_name: 'v2026.8.0',
            prerelease: false,
            draft: false,
            published_at: '2026-11-15T00:00:00Z',
            html_url: 'https://github.com/cloudflare/cloudflared/releases/tag/v2026.8.0',
            assets: [{ name: cfName, browser_download_url: `https://github.com/cloudflare/cloudflared/releases/download/v2026.8.0/${cfName}`, digest: `sha256:${goodSha}` }]
          }
        ])
      };
    }
    if (s.includes('/releases/tags/v2026.8.0')) {
      return {
        status: 200,
        data: JSON.stringify({
          tag_name: 'v2026.8.0',
          assets: [{
            name: cfName,
            browser_download_url: `https://github.com/cloudflare/cloudflared/releases/download/v2026.8.0/${cfName}`,
            digest: mode === 'no-checksum' ? undefined : `sha256:${goodSha}`
          }]
        })
      };
    }
    if (s.endsWith(cfName)) {
      return {
        status: 200,
        data: mode === 'bad-sha' ? Buffer.from('CORRUPTED-BYTES') : goodPayload
      };
    }
    throw new Error('unexpected url: ' + s);
  };

  try {
    az.BkCoreUpdater.init(dir, cfg, hooks, { fetcher: fakeFetch });

    // 1. Check releases: stable latest ignores pre-release
    await az.BkCoreUpdater.checkAll();
    const st = az.BkCoreUpdater.status(cfg, hooks);
    const cf = st.cores.find((c) => c.id === 'cloudflared');
    assert.equal(cf.latestStable, '2026.8.0');
    assert.equal(cf.updateAvailable, true);
    assert.equal(cf.releases[0].prerelease, true);
    assert.equal(cf.autoUpdate.enabled, false);

    // 2. Missing checksum aborts safely
    mode = 'no-checksum';
    const rNoSha = await az.BkCoreUpdater.install('cloudflared', '2026.8.0');
    assert.equal(rNoSha.ok, false);
    assert.match(rNoSha.error, /Checksum/);
    assert.deepEqual(fs.readFileSync(cfBin), origBytes);

    // 3. Bad download / SHA-256 mismatch aborts safely
    mode = 'bad-sha';
    const rBadSha = await az.BkCoreUpdater.install('cloudflared', '2026.8.0');
    assert.equal(rBadSha.ok, false);
    assert.match(rBadSha.error, /SHA-256/);
    assert.deepEqual(fs.readFileSync(cfBin), origBytes);

    // 4. Non-runnable binary fails smoke check before swap
    mode = 'good';
    const rBadBin = await az.BkCoreUpdater.install('cloudflared', '2026.8.0');
    assert.equal(rBadBin.ok, false);
    assert.deepEqual(fs.readFileSync(cfBin), origBytes);

    // 5. Auto-update settings validate HH:MM
    assert.equal(az.BkCoreUpdater.updateAutoSettings('cloudflared', { enabled: true, windowStart: '99:00', windowEnd: '05:00' }).ok, false);
    assert.equal(az.BkCoreUpdater.updateAutoSettings('cloudflared', { enabled: true, windowStart: '02:30', windowEnd: '04:30' }).ok, true);

    // 6. Success, incompatible config, and automatic rollback (cross-platform via injected runner)
    const sbCfgPath = path.join(dir, 'sb-test.json');
    fs.writeFileSync(sbCfgPath, '{"inbounds":[]}');
    const stubBin = Buffer.from('VERIFIED-CORE-BIN-V2');
    const stubSha = sha256Hex(stubBin);
    let failConfigTest = false;
    let delayMs = 0;

    const fullHooks = {
      getVersions: () => ({ singbox: '1.14.0', xray: '26.1.0', cloudflared: '2025.1.0' }),
      getCoreConfigPath: (id) => (id === 'cloudflared' ? sbCfgPath : ''),
      async restartSingleCore(coreId) {
        restartedCores.push(coreId);
        if (restartBehavior === 'fail') return { ok: false, error: 'شبیه‌سازی خطای راه‌اندازی' };
        return { ok: true, running: true };
      }
    };
    const stubRunner = (cmd, args) => {
      if (args.includes('check')) return failConfigTest ? { status: 1, stderr: 'unknown field x' } : { status: 0, stdout: '' };
      return { status: 0, stdout: 'cloudflared version 2026.8.0' };
    };
    const stubFetch = async (u) => {
      if (delayMs) await new Promise((r) => setTimeout(r, delayMs));
      if (String(u).includes('/tags/')) return { status: 200, data: JSON.stringify({ tag_name: 'v2026.8.0', assets: [{ name: cfName, browser_download_url: `https://github.com/cloudflare/cloudflared/releases/download/v2026.8.0/${cfName}`, digest: `sha256:${stubSha}` }] }) };
      return { status: 200, data: stubBin };
    };

    // 6a. Rollback on restart failure
    az.BkCoreUpdater.init(dir, cfg, fullHooks, { fetcher: stubFetch, runner: stubRunner });
    restartBehavior = 'fail';
    const rRb = await az.BkCoreUpdater.install('cloudflared', '2026.8.0');
    assert.equal(rRb.ok, false);
    assert.equal(rRb.rolledBack, true);
    assert.deepEqual(fs.readFileSync(cfBin), origBytes);

    // 6b. Success install swaps binary cleanly
    restartBehavior = 'ok';
    const rOk = await az.BkCoreUpdater.install('cloudflared', '2026.8.0');
    assert.equal(rOk.ok, true);
    assert.deepEqual(fs.readFileSync(cfBin), stubBin);

    // 6c. Concurrency mutex rejects simultaneous install
    delayMs = 80;
    const p1 = az.BkCoreUpdater.install('cloudflared', '2026.8.0');
    await assert.rejects(() => az.BkCoreUpdater.install('cloudflared', '2026.8.0'), /در حال اجرا/);
    await p1;
    delayMs = 0;

    // 6d. Incompatible config test (using sing-box spec with config path)
    const sbBin = cfg.paths.singboxBin;
    const sbOrig = Buffer.from('OLD-SB-V1');
    fs.writeFileSync(sbBin, sbOrig);
    const crc = (buf) => {
      let c = 0xffffffff;
      for (const b of buf) { c ^= b; for (let i = 0; i < 8; i++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); }
      return (c ^ 0xffffffff) >>> 0;
    };
    const makeSingleFileZip = (entryName, data) => {
      const nameBuf = Buffer.from(entryName);
      const c = crc(data);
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
    };
    const isWin = os.platform() === 'win32';
    const sbArch = os.arch() === 'arm64' ? 'arm64' : 'amd64';
    if (isWin) {
      const zipBuf = makeSingleFileZip('sing-box.exe', Buffer.from('NEW-SB-V2'));
      const zipSha = sha256Hex(zipBuf);
      const sbAsset = `sing-box-1.14.5-windows-${sbArch}.zip`;
      failConfigTest = true;
      az.BkCoreUpdater.init(dir, cfg, {
        getVersions: () => ({ singbox: '1.14.4' }),
        getCoreConfigPath: () => sbCfgPath,
        restartSingleCore: async () => ({ ok: true })
      }, {
        runner: stubRunner,
        fetcher: async (u) => {
          if (String(u).includes('/tags/')) return { status: 200, data: JSON.stringify({ tag_name: 'v1.14.5', assets: [{ name: sbAsset, browser_download_url: `https://github.com/SagerNet/sing-box/releases/download/v1.14.5/${sbAsset}`, digest: `sha256:${zipSha}` }] }) };
          return { status: 200, data: zipBuf };
        }
      });
      const rIncompat = await az.BkCoreUpdater.install('sing-box', '1.14.5');
      assert.equal(rIncompat.ok, false);
      assert.match(rIncompat.error, /سازگار نیست/);
      assert.deepEqual(fs.readFileSync(sbBin), sbOrig);
    }

    const hist = az.BkCoreUpdater.status(cfg, hooks).history;
    assert.ok(hist.length >= 5);
  } finally {
    az.BkCoreUpdater.stopScheduler();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('BkCoreUpdater handles tag without v prefix (cloudflared) and friendly network/rate-limit errors', async () => {
  const dir = tmpDir('az-cf-nov-');
  const binDir = path.join(dir, 'bin');
  fs.mkdirSync(binDir, { recursive: true });
  const cfName = fakeCloudflaredName();
  const cfBin = path.join(binDir, os.platform() === 'win32' ? 'cloudflared.exe' : 'cloudflared');
  fs.writeFileSync(cfBin, Buffer.from('OLD-CF'));
  const newBin = Buffer.from('NEW-CF-2026-12-2');
  const newSha = sha256Hex(newBin);
  const cfg = JSON.parse(JSON.stringify(az.BK_CONFIG));
  cfg.paths = { dataDir: dir, singboxBin: path.join(binDir, 'sb'), xrayBin: path.join(binDir, 'xr'), cloudflaredBin: cfBin };
  let requestedUrls = [];
  let mode = 'ok';
  const hooks = {
    getVersions: () => ({ cloudflared: '2025.11.0' }),
    getCoreConfigPath: () => '',
    restartSingleCore: async () => ({ ok: true })
  };
  const fetcher = async (u) => {
    const s = String(u);
    requestedUrls.push(s);
    if (mode === 'ratelimit') {
      const e = new Error('Request failed with status code 403');
      e.response = { status: 403, headers: { 'x-ratelimit-remaining': '0' } };
      throw e;
    }
    if (mode === 'offline') {
      const e = new Error('getaddrinfo ENOTFOUND api.github.com');
      e.code = 'ENOTFOUND';
      throw e;
    }
    if (s.includes('/releases?per_page=15')) {
      return { status: 200, data: JSON.stringify([{ tag_name: '2026.12.2', prerelease: false, draft: false, html_url: 'https://github.com/cloudflare/cloudflared/releases/tag/2026.12.2', assets: [{ name: cfName, browser_download_url: `https://github.com/cloudflare/cloudflared/releases/download/2026.12.2/${cfName}`, digest: `sha256:${newSha}` }] }]) };
    }
    if (s.includes('/releases/tags/2026.12.2')) {
      return { status: 200, data: JSON.stringify({ tag_name: '2026.12.2', assets: [{ name: cfName, browser_download_url: `https://github.com/cloudflare/cloudflared/releases/download/2026.12.2/${cfName}`, digest: `sha256:${newSha}` }] }) };
    }
    if (s.endsWith(cfName)) return { status: 200, data: newBin };
    throw new Error('404 for unexpected url: ' + s);
  };
  try {
    az.BkCoreUpdater.init(dir, cfg, hooks, { fetcher, runner: () => ({ status: 0, stdout: 'cloudflared version 2026.12.2' }) });
    await az.BkCoreUpdater.checkAll();
    const res = await az.BkCoreUpdater.install('cloudflared', '2026.12.2');
    assert.equal(res.ok, true);
    assert.ok(requestedUrls.some((u) => u.includes('/releases/tags/2026.12.2')));
    assert.ok(!requestedUrls.some((u) => u.includes('/releases/tags/v2026.12.2')));
    assert.deepEqual(fs.readFileSync(cfBin), newBin);

    mode = 'ratelimit';
    await az.BkCoreUpdater.checkAll();
    const stRl = az.BkCoreUpdater.status(cfg, hooks);
    assert.match(stRl.lastCheckError, /Rate Limit|محدودیت/);

    mode = 'offline';
    await az.BkCoreUpdater.checkAll();
    const stOff = az.BkCoreUpdater.status(cfg, hooks);
    assert.match(stOff.lastCheckError, /اینترنت/);
  } finally {
    az.BkCoreUpdater.stopScheduler();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('BkPanelUpdater handles check, success preserving dataDir, bad checksum, failed download, and rollback', async () => {
  const { spawnSync } = require('node:child_process');
  const root = tmpDir('az-panel-upd-');
  const appDir = path.join(root, 'app');
  const dataDir = path.join(root, 'data');
  const stageSrc = path.join(root, 'pkg-src');
  fs.mkdirSync(path.join(appDir, 'assets'), { recursive: true });
  fs.mkdirSync(dataDir, { recursive: true });
  fs.mkdirSync(path.join(stageSrc, 'assets'), { recursive: true });

  const oldIndex = 'module.exports = { v: "1.0.0" };\n';
  const newIndex = 'module.exports = { v: "1.2.0" };\n';
  const badSyntaxIndex = 'module.exports = { v: ;\n';
  fs.writeFileSync(path.join(appDir, 'package.json'), JSON.stringify({ name: 'az-panel', version: '1.0.0', repository: 'https://github.com/ArmanAZ44/AZpanel.git' }));
  fs.writeFileSync(path.join(appDir, 'index.js'), oldIndex);
  fs.writeFileSync(path.join(appDir, 'assets', 'keep.txt'), 'old-asset');
  // Sensitive /data files MUST never be overwritten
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
    // 1. Offline & rate limit error mapping
    az.BkPanelUpdater.init(dataDir, { appDir, fetcher: fakeFetch, restartFn: async (v) => { restartedTo = v; } });
    mode = 'offline';
    const stOff = await az.BkPanelUpdater.check();
    assert.match(stOff.lastCheckError, /اینترنت/);
    mode = 'ratelimit';
    const stRl = await az.BkPanelUpdater.check();
    assert.match(stRl.lastCheckError, /Rate Limit|محدودیت/);

    // 2. Stable semver ignores pre-release
    mode = 'good';
    const st = await az.BkPanelUpdater.check();
    assert.equal(st.installed, '1.0.0');
    assert.equal(st.latest, '1.2.0');
    assert.equal(st.updateAvailable, true);

    // 3. Bad checksum aborts without touching app files
    mode = 'badsha';
    const rBad = await az.BkPanelUpdater.install();
    assert.equal(rBad.ok, false);
    assert.match(rBad.error, /SHA-256/);
    assert.equal(fs.readFileSync(path.join(appDir, 'index.js'), 'utf8'), oldIndex);

    // 4. Failed download aborts safely
    mode = 'dlfail';
    const rDl = await az.BkPanelUpdater.install();
    assert.equal(rDl.ok, false);
    assert.match(rDl.error, /اینترنت/);
    assert.equal(fs.readFileSync(path.join(appDir, 'index.js'), 'utf8'), oldIndex);

    // 5. Invalid syntax in archive rejected before replace
    mode = 'badsyntax';
    await az.BkPanelUpdater.check();
    const rSyn = await az.BkPanelUpdater.install();
    assert.equal(rSyn.ok, false);
    assert.match(rSyn.error, /نحو/);
    assert.equal(fs.readFileSync(path.join(appDir, 'index.js'), 'utf8'), oldIndex);

    // 6. Success replaces app files, triggers restart, preserves /data, and confirms health on re-init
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

    // Simulate post-restart boot confirming pendingHealth
    az.BkPanelUpdater.init(dataDir, { appDir, fetcher: fakeFetch });
    const afterBoot = az.BkPanelUpdater.status();
    assert.equal(afterBoot.installed, '1.2.0');
    assert.equal(afterBoot.lastResult && afterBoot.lastResult.ok, true);
    assert.match(afterBoot.lastResult.message, /1\.2\.0/);

    // 7. Auto-update preference persists across re-init
    const autoOn = az.BkPanelUpdater.setAutoUpdate(true);
    assert.equal(autoOn.autoUpdate, true);
    az.BkPanelUpdater.init(dataDir, { appDir, fetcher: fakeFetch });
    assert.equal(az.BkPanelUpdater.status().autoUpdate, true);

    // 8. Reject path traversal entry inside tarball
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
  const cfName = fakeCloudflaredName();
  const cfBin = path.join(binDir, os.platform() === 'win32' ? 'cloudflared.exe' : 'cloudflared');
  const origBytes = Buffer.from('ORIG-CORE-V1');
  fs.writeFileSync(cfBin, origBytes);
  const newBytes = Buffer.from('NEW-CORE-V2-PAYLOAD-BYTES-0123456789');
  const newSha = sha256Hex(newBytes);

  const cfg = JSON.parse(JSON.stringify(az.BK_CONFIG));
  cfg.paths = { dataDir: dir, singboxBin: path.join(binDir, 'sb'), xrayBin: path.join(binDir, 'xr'), cloudflaredBin: cfBin };

  const observed = [];
  let healthOk = true;
  const hooks = {
    getVersions: () => ({ cloudflared: '2025.1.0' }),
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
          tag_name: '2026.12.2',
          assets: [{ name: cfName, size: newBytes.length, browser_download_url: `https://github.com/cloudflare/cloudflared/releases/download/2026.12.2/${cfName}`, digest: `sha256:${newSha}` }]
        })
      };
    }
    if (typeof opts.onDownloadProgress === 'function') {
      opts.onDownloadProgress({ loaded: Math.floor(newBytes.length / 2), total: newBytes.length });
      const mid = az.BkCoreUpdater.status(cfg, hooks).progress;
      observed.push({ stage: mid.stage, pct: mid.percent, loaded: mid.bytesReceived, total: mid.bytesTotal });
      opts.onDownloadProgress({ loaded: newBytes.length, total: newBytes.length });
    }
    return { status: 200, data: newBytes };
  };

  try {
    // 1. Success reaches 100% only after health_check succeeds
    az.BkCoreUpdater.init(dir, cfg, hooks, { fetcher, runner: () => ({ status: 0, stdout: 'cloudflared version 2026.12.2' }) });
    const okRes = await az.BkCoreUpdater.install('cloudflared', '2026.12.2');
    assert.equal(okRes.ok, true);
    const doneProg = az.BkCoreUpdater.status(cfg, hooks).progress;
    assert.equal(doneProg.stage, 'done');
    assert.equal(doneProg.percent, 100);
    assert.equal(doneProg.bytesReceived, newBytes.length);
    for (const k of ['download', 'verify', 'backup', 'test', 'install', 'restart', 'health_check']) {
      assert.equal(doneProg.stages[k], 'done', `Expected stage ${k} to be done`);
    }
    const dlObs = observed.find((o) => o.stage === 'download');
    assert.ok(dlObs && dlObs.pct > 0 && dlObs.pct < 55 && dlObs.loaded > 0 && dlObs.total === newBytes.length);
    const hcObs = observed.find((o) => o.stage === 'health_check');
    assert.ok(hcObs && hcObs.pct >= 94 && hcObs.pct < 100);
    assert.deepEqual(fs.readFileSync(cfBin), newBytes);

    // 2. Rollback automatically restores previous binary when health_check fails
    fs.writeFileSync(cfBin, origBytes);
    healthOk = false;
    const failRes = await az.BkCoreUpdater.install('cloudflared', '2026.12.2');
    assert.equal(failRes.ok, false);
    assert.equal(failRes.rolledBack, true);
    assert.equal(failRes.failedStage, 'health_check');
    const failProg = az.BkCoreUpdater.status(cfg, hooks).progress;
    assert.equal(failProg.stage, 'failed');
    assert.equal(failProg.rolledBack, true);
    assert.ok(failProg.percent < 100);
    assert.equal(failProg.stages.health_check, 'failed');
    assert.deepEqual(fs.readFileSync(cfBin), origBytes);
  } finally {
    az.BkCoreUpdater.stopScheduler();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('BkCoreUpdater and BkPanelUpdater fall back to zero-quota releases/latest redirect on GitHub 403 rate limit', async () => {
  const dir = tmpDir('az-redir-fb-');
  const binDir = path.join(dir, 'bin');
  fs.mkdirSync(binDir, { recursive: true });
  const cfName = fakeCloudflaredName();
  const cfBin = path.join(binDir, os.platform() === 'win32' ? 'cloudflared.exe' : 'cloudflared');
  const newPayload = Buffer.from('VERIFIED-CF-REDIRECT-PAYLOAD');
  const newSha = sha256Hex(newPayload);

  const cfg = JSON.parse(JSON.stringify(az.BK_CONFIG));
  cfg.paths = { dataDir: dir, singboxBin: path.join(binDir, 'sb'), xrayBin: path.join(binDir, 'xr'), cloudflaredBin: cfBin };
  const hooks = { getVersions: () => ({ singbox: '1.14.0', xray: '26.1.0', cloudflared: '' }), getCoreConfigPath: () => '', restartSingleCore: async () => ({ ok: true }) };

  const fetcher = async (url) => {
    const s = String(url);
    if (s.includes('api.github.com')) {
      const e = new Error('Request failed with status code 403');
      e.response = { status: 403, headers: { 'x-ratelimit-remaining': '0' } };
      throw e;
    }
    if (s === 'https://github.com/cloudflare/cloudflared/releases/latest') {
      return { status: 302, data: '', headers: { location: 'https://github.com/cloudflare/cloudflared/releases/tag/2026.12.2' } };
    }
    if (s === 'https://github.com/SagerNet/sing-box/releases/latest') {
      return { status: 302, data: '', headers: { location: 'https://github.com/SagerNet/sing-box/releases/tag/v1.14.11' } };
    }
    if (s === 'https://github.com/patterniha/Xray-core/releases/latest') {
      return { status: 302, data: '', headers: { location: 'https://github.com/patterniha/Xray-core/releases/tag/v26.12.27' } };
    }
    if (s.endsWith(cfName + '.sha256')) {
      return { status: 200, data: `${newSha}  ${cfName}\n`, headers: {} };
    }
    if (s.endsWith(cfName)) {
      return { status: 200, data: newPayload, headers: {} };
    }
    if (s === 'https://github.com/ArmanAZ44/AZpanel/releases/latest') {
      return { status: 302, data: '', headers: { location: 'https://github.com/ArmanAZ44/AZpanel/releases/tag/v4.9.9' } };
    }
    throw new Error('404: ' + s);
  };

  try {
    az.BkCoreUpdater.init(dir, cfg, hooks, { fetcher, runner: () => ({ status: 0, stdout: 'cloudflared version 2026.12.2' }) });
    await az.BkCoreUpdater.checkAll();
    const st = az.BkCoreUpdater.status(cfg, hooks);
    assert.equal(st.lastCheckError, '');
    const sb = st.cores.find((c) => c.id === 'sing-box');
    const xr = st.cores.find((c) => c.id === 'xray');
    const cf = st.cores.find((c) => c.id === 'cloudflared');
    assert.equal(sb.latestStable, '1.14.11');
    assert.equal(xr.latestStable, '26.12.27');
    assert.equal(cf.latestStable, '2026.12.2');
    assert.equal(cf.exists, false);
    assert.equal(cf.canInstall, true, 'Missing cloudflared should expose canInstall=true');

    // Sidecar checksum install succeeds even while api.github.com returns 403.
    const inst = await az.BkCoreUpdater.install('cloudflared', '2026.12.2');
    assert.equal(inst.ok, true);
    assert.deepEqual(fs.readFileSync(cfBin), newPayload);

    // Panel updater also falls back to releases/latest redirect cleanly.
    const appDir = path.join(dir, 'app');
    fs.mkdirSync(appDir, { recursive: true });
    fs.writeFileSync(path.join(appDir, 'package.json'), JSON.stringify({ name: 'az-panel', version: '4.0.1', repository: 'https://github.com/ArmanAZ44/AZpanel.git' }));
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

