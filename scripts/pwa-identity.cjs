'use strict';

const fs = require('node:fs');
const path = require('node:path');

const images = path.join(__dirname, '..', 'assets', 'images');
const template = path.join(__dirname, '..', 'src', 'pwa', 'manifest.webmanifest');

module.exports = function writePwaIdentity(outputDir, { store = false } = {}) {
  const manifest = JSON.parse(fs.readFileSync(template, 'utf8'));
  // Keep a stable origin-relative ID across versioned deployments. Only the
  // icon, start and scope URLs resolve against the deployment directory.
  if (store) manifest.id += '-store';
  fs.mkdirSync(path.join(outputDir, 'icons'), { recursive: true });
  for (const file of ['icons/apple-touch-icon.png', ...manifest.icons.map(icon => icon.src)]) {
    fs.copyFileSync(path.join(images, file), path.join(outputDir, file));
  }
  fs.copyFileSync(path.join(images, 'Workshop.ico'), path.join(outputDir, 'favicon.ico'));
  fs.writeFileSync(path.join(outputDir, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2) + '\n');
};
