#!/usr/bin/env node
'use strict';

/**
 * Synchronizes source files under ./assets/ into EMBEDDED_ASSETS inside ./index.js
 * so standalone single-file deployments always serve the latest UI and polish layers.
 *
 * Usage:
 *   node scripts/sync-assets.js           # update index.js in place
 *   node scripts/sync-assets.js --check   # exit non-zero if out of sync
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const INDEX_FILE = path.join(ROOT, 'index.js');
const ASSETS_DIR = path.join(ROOT, 'assets');
const CHECK_ONLY = process.argv.includes('--check');

function readAsset(name) {
  return fs.readFileSync(path.join(ASSETS_DIR, name), 'utf8').replace(/\r\n/g, '\n');
}

const indexHtml = readAsset('panel-index.html');
const baseCss = readAsset('panel-app.css');
const extraCss = readAsset('app-enhancements.css');
const baseJs = readAsset('panel-app.js');
const extraJs = readAsset('app-enhancements.js');

const appCss = baseCss + '\n\n/* AZ local enhancements */\n' + extraCss;
const appJs = baseJs + '\n\n/* AZ local enhancements */\n' + extraJs;

const src = fs.readFileSync(INDEX_FILE, 'utf8');
const startMarker = 'const EMBEDDED_ASSETS = {';
const startIdx = src.indexOf(startMarker);
if (startIdx < 0) {
  console.error('Could not find EMBEDDED_ASSETS block in index.js');
  process.exit(1);
}
const endIdx = src.indexOf('\n};', startIdx);
if (endIdx < 0) {
  console.error('Could not find end of EMBEDDED_ASSETS block in index.js');
  process.exit(1);
}

const logoPath = path.join(ASSETS_DIR, 'logo.png');
const logoB64 = fs.existsSync(logoPath) ? fs.readFileSync(logoPath).toString('base64') : '';

const replacement =
  'const EMBEDDED_ASSETS = {\n' +
  '  indexHtml: ' + JSON.stringify(indexHtml) + ',\n' +
  '  appCss: ' + JSON.stringify(appCss) + ',\n' +
  '  appJs: ' + JSON.stringify(appJs) +
  (logoB64 ? ',\n  logo: ' + JSON.stringify(logoB64) : '') +
  '\n};';

const currentBlock = src.slice(startIdx, endIdx + 3).replace(/\r\n/g, '\n');

if (CHECK_ONLY) {
  if (currentBlock !== replacement) {
    console.error('EMBEDDED_ASSETS in index.js is out of sync with ./assets/. Run: npm run sync-assets');
    process.exit(1);
  }
  console.log('OK: EMBEDDED_ASSETS matches ./assets/.');
  process.exit(0);
}

const eol = src.includes('\r\n') ? '\r\n' : '\n';
const updated = src.slice(0, startIdx) + replacement.replace(/\n/g, eol) + src.slice(endIdx + 3);
if (updated === src) {
  console.log('Already in sync.');
  process.exit(0);
}

fs.writeFileSync(INDEX_FILE, updated, 'utf8');
console.log(
  'Synced EMBEDDED_ASSETS -> index.js ' +
  `(html=${indexHtml.length}, css=${appCss.length}, js=${appJs.length} chars)`
);
