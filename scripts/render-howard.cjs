'use strict';

// Artwork source. Run manually with Node and sharp installed. The game and
// installer only consume the exported images and never need a graphics library.
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
const root = path.join(__dirname, '..', 'assets', 'images');

// Keep in sync with GESTOS in build.cjs. Each mouth shape has a blink frame.
const poses = [0, 6, 3, 21, 9, 11, 28, 31];
const palette = {
  enamel: ['#9effe9', '#1bc3ba', '#01788a'],
  ivory: ['#fffff3', '#fff1cc', '#a3d8de'],
  brass: ['#fffc92', '#ffb42b', '#e1651a'],
  glass: ['#224c6b', '#081938', '#133857'],
  aqua: ['#fffed8', '#74fff3', '#36ccfa'],
  scarf: ['#ffbc2c', '#ff6530', '#c73132'],
  lamp: ['#fffedd', '#ffe04a', '#ff9e19'],
  shell: ['#3295a3', '#07395a', '#0b203c']
};
const gradients = Object.entries(palette).map(([name, colors])=>{
  const type = name === 'shell' ? 'radialGradient' : 'linearGradient';
  const direction = name === 'shell' ? 'r=".72" cy=".35"' : 'x2="0" y2="1"';
  return `<${type} id="${name}" ${direction}>
    ${colors.map((color, i)=>`<stop offset="${i / 2}" stop-color="${color}"/>`).join('')}
  </${type}>`;
}).join('');

function star(x, y, scale, color) {
  return `<path fill="${color}" stroke="none" transform="translate(${x} ${y}) scale(${scale})"
    d="M0 -10 Q1 -1 9 0 Q1 1 0 10 Q-1 1 -9 0 Q-1 -1 0 -10Z"/>`;
}

function eye(x, blink, small) {
  return `<g transform="translate(${x} 110)" stroke="none">
    ${blink ? '<path d="M-13 2 Q0 -11 13 2" stroke="#87fff4" stroke-width="7" fill="none"/>' :
      `<ellipse rx="20" ry="26" fill="#28eefd" opacity=".13"/>
       <ellipse rx="${small ? 18 : 15}" ry="22" fill="url(#aqua)"/>
       ${small ? '' : `<ellipse rx="9" ry="15" fill="#0f375d"/>
       <ellipse cy="-4" rx="9" ry="11" fill="#051734"/>
       <circle cx="-5" cy="-9" r="6" fill="#fff"/>
       <circle cx="5" cy="7" r="2.5" fill="#acffff"/>`}`}
  </g>`;
}

function mouth(level, small) {
  if (!level) return `<path d="M113 130 Q128 146 143 130" fill="none" stroke="#89ffed" stroke-width="${small ? 9 : 5}"/>`;
  return [
    '',
    '<ellipse cx="128" cy="134" rx="9" ry="6.5" fill="#071633" stroke="#a8fff8" stroke-width="4"/>',
    '<path d="M113 129 Q128 132 143 129 Q140 142 128 142 Q116 142 113 129Z" fill="#ff8882" stroke="#a8fff8" stroke-width="4"/>',
    `<path d="M111 128 Q128 130 145 128 C142 153 114 153 111 128Z" fill="#071633" stroke="#a8fff8" stroke-width="4"/>
     <path d="M118 140 Q128 134 138 140 Q128 150 118 140Z" fill="#ff8187" stroke="none"/>`
  ][level];
}

function head(level, blink, small) {
  return `<g transform="rotate(-4 128 107)">
    <!-- A spring-mounted idea light -->
    <path d="M132 54 Q134 21 165 22" fill="none" stroke-width="10"/>
    <path d="M132 54 Q134 21 165 22" fill="none" stroke="#86ddce" stroke-width="4"/>
    <g transform="translate(166 20) rotate(20)">
      <rect x="-8" y="4" width="16" height="19" rx="4" fill="url(#brass)"/>
      <circle r="16" fill="url(#lamp)"/>
      ${star(-3,-2,1.1,'#fff')}
    </g>
    <!-- Side vents -->
    ${[1,-1].map(side => `<g transform="translate(128 104) scale(${side} 1)">
      <rect x="88" y="-26" width="28" height="59" rx="13" fill="url(#brass)"/>
      <rect x="82" y="-35" width="22" height="74" rx="10" fill="url(#enamel)"/>
      <path d="M110 -8v17" stroke="#fffb8c" stroke-width="4"/>
    </g>`).join('')}
    <!-- Helmet -->
    <path d="M30 95 Q31 44 93 39 Q128 35 163 39 Q225 44 226 95
      Q229 164 184 173 Q128 185 72 173 Q27 164 30 95Z" fill="url(#enamel)"/>
    <path d="M49 67 Q66 42 142 46" stroke="#ccfff0" fill="none" stroke-width="5"/>
    <path d="M48 70 Q68 48 96 55 Q128 68 160 55 Q188 48 208 70
      C233 94 228 159 182 171 Q128 185 74 171 C28 159 23 94 48 70Z" fill="url(#ivory)" stroke="none"/>
    <path d="M45 108 Q42 70 83 68 Q128 65 173 68 Q214 70 211 108
      Q211 154 175 158 Q128 166 81 158 Q45 154 45 108Z" fill="url(#glass)" stroke="#06243c" stroke-width="6"/>
    <path d="M54 100 Q55 77 85 76 L159 75" stroke="#5989a1" opacity=".69" stroke-width="4" fill="none"/>
    ${eye(91, blink, small)}${eye(165, blink, small)}
    ${mouth(level, small)}
    ${small ? '' : `<path d="M62 128l-2 6m10 -5 -2 6m118 -6 2 6m6 -7 2 6" stroke="#ff9d79" stroke-width="4"/>
      <path d="M66 101q2 -10 10 -13m104 0q8 3 10 13" stroke="#84dbe6" fill="none" stroke-width="3"/>
      ${star(128,50,.92,'#fffcd8')}`}
  </g>`;
}

function body() {
  return `<g>
    <!-- Hover jets and work gloves -->
    <path d="M104 218 L95 235 Q128 245 161 235 L152 218Z" fill="url(#aqua)" stroke="none"/>
    <ellipse cx="128" cy="240" rx="35" ry="4" fill="none" stroke="#67f4f2" stroke-width="3"/>
    <path d="M110 250h36" stroke="#67f4f2" stroke-width="3"/>
    ${[1,-1].map(side => `<g transform="translate(128 198) scale(${side} 1)">
      <path d="M24 -11L55 6" stroke-width="15"/>
      <path d="M24 -11L55 6" stroke="#35c7bd" stroke-width="6"/>
      <g transform="translate(56 4) rotate(-38)">
        <rect x="-14" y="-12" width="28" height="32" rx="13" fill="url(#ivory)"/>
        <rect x="-14" y="-12" width="28" height="13" rx="6" fill="url(#enamel)" stroke-width="4"/>
        <path d="M-11 3Q-20 -4 -19 7Q-19 13 -12 15" fill="#fff5db" stroke-width="4"/>
      </g>
    </g>`).join('')}
    <rect x="98" y="209" width="60" height="20" rx="9" fill="url(#enamel)"/>
    <path d="M85 179 Q87 217 105 222 Q128 227 151 222 Q169 217 171 179Z" fill="url(#ivory)"/>
    <circle cx="128" cy="205" r="13" fill="#133d57" stroke-width="3"/>
    <path d="M127 196l-7 11h7l-2 8 11 -12h-7l3 -7Z" fill="#ffda3f" stroke="none"/>
    <!-- Windblown scarf -->
    <path d="M88 177 Q65 166 36 168 L48 180 L35 188 Q61 188 91 193Z" fill="url(#scarf)"/>
    <path d="M57 173l-1 11" stroke="#ffe465" stroke-width="6"/>
    <path d="M83 165 Q127 175 164 162 Q179 172 167 182 Q132 199 84 188 Q72 179 83 165Z" fill="url(#scarf)"/>
    <path d="M103 184Q144 187 156 178" stroke="#ffbc47" fill="none" stroke-width="3"/>
    <path d="M96 176 Q108 184 96 194 Q80 195 79 182 Q82 174 96 176Z" fill="url(#scarf)" stroke-width="4"/>
  </g>`;
}

function artwork(size, kind, pose = 0) {
  const app = kind === 'app' || kind === 'maskable';
  const small = size < 48;
  const scale = small ? 1 : kind === 'maskable' ? .78 : app ? .91 : 1;
  const level = pose % 4;
  const blink = pose >= 4;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size * 4}" height="${size * 4}" viewBox="0 0 256 256">
    <defs>${gradients}</defs>
    ${app ? `<rect width="256" height="256" fill="url(#shell)"/>
      <circle cx="128" cy="128" r="113" fill="none" stroke="#70ffd8" stroke-opacity=".3" stroke-width="1.5" stroke-dasharray="1 6"/>
      ${star(56,55,1.2,'#ffdd6a')}${star(204,187,1.5,'#ffdd6a')}
      ${star(28,155,.7,'#97fff6')}${star(223,62,.7,'#97fff6')}` : ''}
    <g stroke="#0b263e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"
      transform="translate(128 ${small ? 165 : 128}) scale(${scale}) translate(-128 -128)">
      ${small ? '' : body()}${head(level, blink, small)}
    </g>
  </svg>`);
}

function render(size, kind, pose) {
  return sharp(artwork(size, kind, pose)).resize(size, size);
}

async function png(size, kind, pose) {
  const picture = render(size, kind, pose);
  if (kind === 'app' || kind === 'maskable') picture.removeAlpha();
  return picture.png({compressionLevel: 9, palette: kind === 'portrait', effort: 8}).toBuffer();
}

// Use bottom-up BGRA bitmaps up to 128px for .NET Framework's Icon.ToBitmap().
// Explorer also supports the 256px PNG frame for large Windows shortcuts.
async function bitmap(size) {
  const pixels = await render(size, 'desktop').ensureAlpha().raw().toBuffer();
  const maskWidth = Math.ceil(size / 32) * 4;
  const header = 40, mask = header + pixels.length;
  const frame = Buffer.alloc(mask + size * maskWidth);
  frame.writeUInt32LE(header);
  frame.writeUInt32LE(size, 4);
  frame.writeUInt32LE(2 * size, 8);
  frame.writeUInt16LE(1, 12);
  frame.writeUInt16LE(32, 14);
  frame.writeUInt32LE(pixels.length, 20);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const src = (y * size + x) * 4, row = size - 1 - y;
      const dest = header + (row * size + x) * 4;
      frame[dest] = pixels[src + 2];
      frame[dest + 1] = pixels[src + 1];
      frame[dest + 2] = pixels[src];
      frame[dest + 3] = pixels[src + 3];
      if (!frame[dest + 3]) frame[mask + row * maskWidth + (x >> 3)] |= 128 >> (x % 8);
    }
  }
  return frame;
}

async function desktopIcon() {
  const sizes = [16, 20, 24, 32, 40, 48, 64, 96, 128, 256];
  const directory = Buffer.alloc(6 + 16 * sizes.length);
  directory.writeUInt16LE(1, 2);
  directory.writeUInt16LE(sizes.length, 4);
  const frames = [directory];
  let offset = directory.length;
  for (const [index, size] of sizes.entries()) {
    const entry = 6 + 16 * index;
    const frame = size === 256 ? await png(size, 'desktop') : await bitmap(size);
    directory[entry] = directory[entry + 1] = size % 256;
    directory.writeUInt16LE(1, entry + 4);
    directory.writeUInt16LE(32, entry + 6);
    directory.writeUInt32LE(frame.length, entry + 8);
    directory.writeUInt32LE(offset, entry + 12);
    frames.push(frame);
    offset += frame.length;
  }
  return Buffer.concat(frames);
}

async function exportImages() {
  const icons = path.join(root, 'icons');
  fs.mkdirSync(icons, {recursive:true});
  for (const [pose, id] of poses.entries()) {
    const name = id ? 'gesture-' + id : 'howard';
    fs.writeFileSync(path.join(root, 'laboratory', name + '.png'), await png(192, 'portrait', pose));
  }
  fs.writeFileSync(path.join(root, 'Workshop.ico'), await desktopIcon());
  fs.writeFileSync(path.join(icons, 'apple-touch-icon.png'), await png(180, 'app'));
  for (const size of [192, 512]) {
    fs.writeFileSync(path.join(icons, 'icon-' + size + '.png'), await png(size, 'app'));
    fs.writeFileSync(path.join(icons, 'maskable-' + size + '.png'), await png(size, 'maskable'));
  }
}

exportImages().catch(error => { console.error(error); process.exitCode = 1; });
