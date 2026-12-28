'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const writeIdentity = require('../scripts/pwa-identity.cjs');
const checkStore = require('../scripts/store-check.cjs');

const temp = fs.realpathSync(os.tmpdir());
const root = fs.mkdtempSync(path.join(temp, 'santiago-identity-'));

function checkIcon(dir, file, size) {
  const data = fs.readFileSync(path.join(dir, file));
  assert.equal(data.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.equal(data.readUInt32BE(16), size);
  assert.equal(data.readUInt32BE(20), size);
  assert.deepEqual(data, fs.readFileSync(path.join(__dirname, '..', 'assets', 'images', file)));
}

function checkChannel(store) {
  const dir = path.join(root, store ? 'store' : 'web');
  writeIdentity(dir, { store });
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.webmanifest'), 'utf8'));
  assert.equal(manifest.display, 'standalone');
  assert.ok(manifest.name && manifest.short_name && manifest.description);
  assert.equal(manifest.id, store ? '/santiago-workstation-store' : '/santiago-workstation');
  assert.equal(manifest.icons.length, 4);
  for (const purpose of ['any', 'maskable']) {
    for (const size of [192, 512]) {
      const icon = manifest.icons.find(item => item.purpose === purpose && item.sizes === size + 'x' + size);
      assert.equal(icon.type, 'image/png');
      assert.match(icon.src, /^\.\/icons\/[\w-]+\.png$/);
      checkIcon(dir, icon.src, size);
    }
  }
  checkIcon(dir, 'icons/apple-touch-icon.png', 180);
  const ico = fs.readFileSync(path.join(dir, 'favicon.ico'));
  assert.equal(ico.readUInt32LE(0), 0x10000);
  assert.ok(ico.readUInt16LE(4) > 1);
  for (const base of ['/', '/kids/game/', '/games/2.2.0/', '/games/2.3.0/', '/games/' + require('../package.json').version + '/']) {
    const url = new URL('https://example.invalid' + base + 'manifest.webmanifest');
    assert.equal(new URL(manifest.id, url).href, url.origin + manifest.id);
    for (const field of ['start_url', 'scope']) assert.equal(new URL(manifest[field], url).href, url.origin + base);
  }
}

try {
  checkChannel(true);
  checkChannel(false);
  assert.throws(() => checkStore(path.join(root, 'web')), /santiago-workstation-store/);
  console.log('PASS: PWA and Store identities, nested deployment paths and Howard icons');
} finally {
  assert.equal(path.dirname(fs.realpathSync(root)), temp);
  fs.rmSync(root, { recursive: true });
}
