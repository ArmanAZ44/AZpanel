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
  assert.throws(() => az.BkCoreUpdater.assertOfficialHttps('http://github.com/XTLS/Xray-core/releases', false));
  assert.throws(() => az.BkCoreUpdater.assertOfficialHttps('https://evil.example.com/xray.zip', false));
  assert.doesNotThrow(() => az.BkCoreUpdater.assertOfficialHttps('https://api.github.com/repos/XTLS/Xray-core/releases', false));
  assert.doesNotThrow(() => az.BkCoreUpdater.assertOfficialHttps('https://github.com/SagerNet/sing-box/releases/download/v1.14.4/a.tar.gz', false));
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
