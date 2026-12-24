'use strict';

// Exercise the Windows SDK packaging path offline. This is an unsigned test
// fixture. Generate submission bundles with PWABuilder and Partner Center's
// real package identity once the versioned HTTPS site is available.
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { version } = require('../package.json');

function findMakeAppx() {
  assert.equal(process.platform, 'win32', 'The MSIX check requires the Windows SDK.');
  const programs = process.env['ProgramFiles(x86)'] || process.env.SystemDrive + '/Program Files (x86)';
  const bin = path.join(programs, 'Windows Kits', '10', 'bin');
  const sdk = fs.readdirSync(bin).filter(name => /^10\.0\.\d+\.0$/.test(name))
    .sort((a, b) => b.localeCompare(a, 'en', { numeric: true }));
  const arch = process.arch === 'ia32' ? 'x86' : process.arch;
  const tool = sdk.map(name => path.join(bin, name, arch, 'MakeAppx.exe')).find(file => fs.existsSync(file));
  assert.ok(tool, 'MakeAppx.exe was not found in the Windows SDK.');
  return tool;
}

// PWABuilder creates the final Windows tile sizes from the web manifest.
// Produce the three base sizes for the SDK test using Windows' own renderer.
function makeTiles(root, site) {
  fs.copyFileSync(path.join(site, 'icons', 'icon-512.png'), path.join(root, 'source.png'));
  const shell = path.join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  execFileSync(shell, ['-NonInteractive', '-NoProfile', '-Command', `
    $ErrorActionPreference = 'Stop'
    Add-Type -AssemblyName System.Drawing
    $source = [System.Drawing.Image]::FromFile((Resolve-Path -LiteralPath 'source.png').Path)
    try {
      foreach ($size in 44, 50, 150) {
        $image = [System.Drawing.Bitmap]::new($source, $size, $size)
        try { $image.Save((Join-Path $PWD "app/$size.png"), [System.Drawing.Imaging.ImageFormat]::Png) }
        finally { $image.Dispose() }
      }
    } finally { $source.Dispose() }
  `], { cwd: root, windowsHide: true });
}

function packageManifest(manifest, startUrl) {
  // Chromium uses the manifest ID, not a version-dependent start URL.
  const id = new URL(manifest.id, startUrl.origin).href;
  const digest = data => createHash('sha256').update(data).digest();
  const appId = digest(digest(id)).subarray(0, 16).toString('hex')
    .replace(/./g, hex => String.fromCharCode(97 + parseInt(hex, 16)));
  const xml = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
  const title = xml(manifest.name);
  return `<?xml version="1.0" encoding="utf-8"?>
<Package xmlns="http://schemas.microsoft.com/appx/manifest/foundation/windows10"
  xmlns:uap="http://schemas.microsoft.com/appx/manifest/uap/windows10"
  xmlns:uap10="http://schemas.microsoft.com/appx/manifest/uap/windows10/10"
  IgnorableNamespaces="uap uap10">
  <Identity Name="SantiagoWorkshop.LocalCheck" Publisher="CN=LocalCheck"
    Version="${version}.0" ProcessorArchitecture="neutral"/>
  <Properties>
    <DisplayName>${title}</DisplayName>
    <PublisherDisplayName>Local check</PublisherDisplayName>
    <Logo>50.png</Logo>
  </Properties>
  <Dependencies>
    <TargetDeviceFamily Name="Windows.Desktop" MinVersion="10.0.19041.0" MaxVersionTested="10.0.19041.0"/>
    <uap10:HostRuntimeDependency Name="Microsoft.MicrosoftEdge.Stable" MinVersion="1.0.0.0"
      Publisher="CN=Microsoft Corporation, O=Microsoft Corporation, L=Redmond, S=Washington, C=US"/>
  </Dependencies>
  <Resources><Resource Language="es-419"/><Resource Language="en-US"/><Resource Language="pt-BR"/></Resources>
  <Applications>
    <Application Id="App" uap10:HostId="PWA"
      uap10:Parameters="--app-id=${appId} --ip-edge-aumid=Microsoft.MicrosoftEdge.Stable_8wekyb3d8bbwe!MSEDGE --app-fallback-url=${startUrl} --display-mode=standalone --windows-store-app">
      <uap:VisualElements DisplayName="${title}" Description="${xml(manifest.description)}"
        BackgroundColor="${manifest.background_color}" Square150x150Logo="150.png" Square44x44Logo="44.png"/>
    </Application>
  </Applications>
</Package>`;
}

function checkStore(site) {
  const manifest = JSON.parse(fs.readFileSync(path.join(site, 'manifest.webmanifest'), 'utf8'));
  const base = new URL(`https://example.invalid/store/${version}/`);
  assert.equal(manifest.id, '/santiago-workstation-store');
  assert.equal(manifest.display, 'standalone');
  assert.equal(new URL(manifest.start_url, base).href, base.href);
  assert.equal(new URL(manifest.scope, base).href, base.href);
  const client = fs.readFileSync(path.join(site, 'client.js'), 'utf8');
  assert.ok(/\bstore:\s*true\b/.test(client), 'Expected the Store build without the desktop updater');
  for (const page of ['index.html', 'game.html']) {
    const html = fs.readFileSync(path.join(site, page), 'utf8');
    for (const [rel, file] of [['manifest', 'manifest.webmanifest'], ['icon', 'favicon.ico'], ['apple-touch-icon', 'icons/apple-touch-icon.png']]) {
      assert.ok(html.includes(`<link rel="${rel}" href="./${file}"`), `Missing ${rel} in ${page}`);
      assert.ok(fs.statSync(path.join(site, file)).size > 0);
    }
  }

  const sdk = findMakeAppx();
  const temp = fs.realpathSync(os.tmpdir());
  const root = fs.mkdtempSync(path.join(temp, 'santiago-msix-'));
  try {
    fs.mkdirSync(path.join(root, 'app'));
    fs.mkdirSync(path.join(root, 'packages'));
    const xml = packageManifest(manifest, base);
    fs.writeFileSync(path.join(root, 'app', 'AppxManifest.xml'), xml);
    makeTiles(root, site);
    const run = (...args) => execFileSync(sdk, args, { cwd: root, windowsHide: true });
    run('pack', '/d', 'app', '/p', 'packages/check.msix');
    run('bundle', '/d', 'packages', '/p', 'check.msixbundle', '/bv', version + '.0');
    run('unbundle', '/p', 'check.msixbundle', '/d', 'roundtrip');
    run('unpack', '/p', 'roundtrip/check.msix', '/d', 'contents');
    for (const file of ['AppxManifest.xml', '44.png', '50.png', '150.png']) {
      assert.deepEqual(fs.readFileSync(path.join(root, 'contents', file)), fs.readFileSync(path.join(root, 'app', file)));
    }
    assert.ok(fs.existsSync(path.join(root, 'contents', 'AppxBlockMap.xml')));
    assert.ok(!fs.existsSync(path.join(root, 'contents', 'AppxSignature.p7x')));
    console.log(`PASS: unsigned MSIX and bundle round trip for ${version}.0 (test identity only)`);
  } finally {
    assert.equal(path.dirname(fs.realpathSync(root)), temp);
    fs.rmSync(root, { recursive: true });
  }
}

if (require.main === module) checkStore(path.join(__dirname, '..', 'dist', 'store'));
module.exports = checkStore;
