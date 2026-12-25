/**
 * Platform icons, built from the designer app-icon artwork.
 *
 *     node tokens/icons.mjs
 *
 * Source is `assets/icons/source/app-icon.svg` — white mark on brand teal
 * `#2cbec5`, full-bleed square. The mark bleeds off the left edge, matching
 * the delivered app icon and the home-screen presentation.
 *
 * Dark appearance is `assets/icons/source/app-icon-dark.svg` — teal mark on
 * ink `#1d2022`, the same left-bleed composition. iOS uses it when the home
 * screen is in dark mode. The tab favicon switches to it under
 * `prefers-color-scheme: dark`.
 *
 *   · Tab favicon (`icon.svg`, `favicon.ico` at 16 / 32 / 48). The same
 *     artwork on a rounded square of radius 0.22 × the side, so the tile
 *     sits cleanly in the browser chrome.
 *   · Home-screen and PWA icons (`apple-icon.png`, `icon-192.png`,
 *     `icon-512.png`, `icon-1024.png`). Full-bleed, square corners, no alpha.
 *     iOS applies its own mask. `icon-1024.png` is the App Store / Expo
 *     source and is copied into the customer app.
 *   · Android adaptive layers: teal background, white mark foreground, and
 *     a monochrome silhouette. The square artwork is inset to the adaptive
 *     safe area so the visible tile matches the home-screen icon.
 *
 * Rasters are Chrome at the target pixel size.
 *
 * Copies land in every surface's `src/app/` so Next's file convention emits
 * the `<link>` tags. A layout that also sets `metadata.icons` replaces those
 * and must not point the tab back at the bare mark.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, copyFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const PLATFORM = join(ROOT, '..');
const SOURCE = join(ROOT, 'assets/icons/source/app-icon.svg');
const SOURCE_DARK = join(ROOT, 'assets/icons/source/app-icon-dark.svg');
const MARK = join(ROOT, 'assets/icons/source/app-icon-mark.svg');
const OUT = join(ROOT, 'assets/icons');
const FIELD = '#2cbec5';
const FIELD_DARK = '#1d2022';
const FAVICON_RADIUS = 0.22;

const CHROME = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
].find((p) => {
  try {
    readFileSync(p);
    return true;
  } catch {
    return false;
  }
});

function ico(images) {
  const count = images.length;
  const header = Buffer.alloc(6 + count * 16);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);
  let offset = header.length;
  const parts = [header];
  images.forEach(({ size, png }, i) => {
    const at = 6 + i * 16;
    header[at] = size >= 256 ? 0 : size;
    header[at + 1] = size >= 256 ? 0 : size;
    header.writeUInt16LE(1, at + 4);
    header.writeUInt16LE(32, at + 6);
    header.writeUInt32LE(png.length, at + 8);
    header.writeUInt32LE(offset, at + 12);
    offset += png.length;
    parts.push(png);
  });
  return Buffer.concat(parts);
}

function run(cmd, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let err = '';
    child.stderr.on('data', (d) => {
      err += d;
    });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${cmd} exited ${code}\n${err.slice(-2000)}`));
    });
  });
}

if (!CHROME) {
  console.error('no Chrome / Chromium / Edge to rasterise with');
  process.exit(1);
}

const slots = [
  { name: 'favicon-16.png', size: 16, kind: 'favicon' },
  { name: 'favicon-32.png', size: 32, kind: 'favicon' },
  { name: 'favicon-48.png', size: 48, kind: 'favicon' },
  { name: 'apple-icon.png', size: 180, kind: 'app' },
  { name: 'icon-192.png', size: 192, kind: 'app' },
  { name: 'icon-512.png', size: 512, kind: 'app' },
  { name: 'icon-1024.png', size: 1024, kind: 'app' },
  { name: 'android-foreground.png', size: 1024, kind: 'foreground' },
  { name: 'android-monochrome.png', size: 1024, kind: 'foreground' },
  { name: 'icon-dark-1024.png', size: 1024, kind: 'app-dark' },
  { name: 'apple-icon-dark.png', size: 180, kind: 'app-dark' },
  { name: 'icon-dark-192.png', size: 192, kind: 'app-dark' },
  { name: 'icon-dark-512.png', size: 512, kind: 'app-dark' },
];

const work = join(tmpdir(), 'wj-icons');
rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });

const sourceUrl = pathToFileURL(SOURCE).href;
const darkUrl = pathToFileURL(SOURCE_DARK).href;
const markUrl = pathToFileURL(MARK).href;

for (const slot of slots) {
  const rounded = slot.kind === 'favicon';
  const transparent = slot.kind === 'favicon' || slot.kind === 'foreground';
  const dark = slot.kind === 'app-dark';
  const field = dark ? FIELD_DARK : FIELD;
  const src = slot.kind === 'foreground' ? markUrl : dark ? darkUrl : sourceUrl;
  const radius = rounded ? `${(FAVICON_RADIUS * 100).toFixed(2)}%` : '0';
  const inset = slot.kind === 'foreground' ? Math.round(slot.size * ((108 - 72) / 2 / 108)) : 0;
  const art = slot.size - inset * 2;
  const html = `<!doctype html><html><head><style>
    html,body{margin:0;width:${slot.size}px;height:${slot.size}px;background:${transparent ? 'transparent' : field};overflow:hidden}
    .tile{position:absolute;left:${inset}px;top:${inset}px;width:${art}px;height:${art}px;border-radius:${radius};overflow:hidden;background:${slot.kind === 'foreground' ? 'transparent' : field}}
    img{display:block;width:${art}px;height:${art}px}
  </style></head><body><div class="tile"><img src="${src}" width="${art}" height="${art}"></div></body></html>`;
  const htmlPath = join(work, `${slot.name}.html`);
  writeFileSync(htmlPath, html);
  await run(CHROME, [
    '--headless',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    `--window-size=${slot.size},${slot.size}`,
    `--screenshot=${join(work, slot.name)}`,
    '--default-background-color=00000000',
    pathToFileURL(htmlPath).href,
  ]);
}

const cropPy = `
from PIL import Image
import json, sys, os
work = sys.argv[1]
out = sys.argv[2]
slots = json.loads(sys.argv[3])
FIELD = (44, 190, 197)
FIELD_DARK = (29, 32, 34)
for s in slots:
    size = s['size']
    tile = Image.open(os.path.join(work, s['name'])).convert('RGBA')
    if tile.size != (size, size):
        tile = tile.crop((0, 0, size, size))
        if tile.size != (size, size):
            raise SystemExit(f"{s['name']} is {tile.size}, expected {size}")
    px = tile.load()
    for y in range(size):
        for x in range(size):
            r, g, b, a = px[x, y]
            if a < 8:
                px[x, y] = (0, 0, 0, 0)
    if s['kind'] in ('app', 'app-dark'):
        field = FIELD_DARK if s['kind'] == 'app-dark' else FIELD
        corners = [tile.getpixel(p) for p in ((0, 0), (size - 1, 0), (0, size - 1), (size - 1, size - 1))]
        for c in corners:
            if abs(c[0] - field[0]) > 18 or abs(c[1] - field[1]) > 18 or c[3] < 250:
                raise SystemExit(f"{s['name']} corner is not opaque field: {corners}")
        flat = Image.new('RGB', (size, size), field)
        flat.paste(tile, mask=tile.getchannel('A'))
        flat.save(os.path.join(out, s['name']), 'PNG')
    elif s['kind'] == 'favicon':
        corners = [tile.getpixel(p) for p in ((0, 0), (size - 1, 0), (0, size - 1), (size - 1, size - 1))]
        if any(c[3] > 40 for c in corners):
            raise SystemExit(f"{s['name']} rounded corner is opaque: {corners}")
        tile.save(os.path.join(out, s['name']), 'PNG')
    else:
        tile.save(os.path.join(work, s['name']), 'PNG')
print('ok')
`;
writeFileSync(join(work, 'crop.py'), cropPy);

mkdirSync(OUT, { recursive: true });
const py = spawn('python3', [join(work, 'crop.py'), work, OUT, JSON.stringify(slots)], {
  stdio: ['ignore', 'pipe', 'pipe'],
});
let pyOut = '';
let pyErr = '';
py.stdout.on('data', (d) => {
  pyOut += d;
});
py.stderr.on('data', (d) => {
  pyErr += d;
});
const pyCode = await new Promise((resolve) => py.on('close', resolve));
if (pyCode !== 0) {
  console.error(pyErr || pyOut);
  process.exit(pyCode || 1);
}

// Inline the designer artwork so the tab icon does not depend on a second file.
// Dark mode swaps to the ink tile, teal mark.
const sourceSvg = readFileSync(SOURCE, 'utf8');
const darkSvg = readFileSync(SOURCE_DARK, 'utf8');
const innerOf = (svg) =>
  svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
const inner = innerOf(sourceSvg);
const darkInner = innerOf(darkSvg)
  .replaceAll('cls-', 'dk-')
  .replaceAll('clippath', 'clippath-dark')
  .replaceAll('clip-path', 'clip-path');
writeFileSync(
  join(OUT, 'favicon.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="32" height="32" viewBox="0 0 1004 1004">
  <title>Wash Junkie</title>
  <style>
    .fav-dark { display: none; }
    @media (prefers-color-scheme: dark) {
      .fav-light { display: none; }
      .fav-dark { display: inline; }
    }
  </style>
  <defs><clipPath id="tile"><rect width="1004" height="1004" rx="220.88"/></clipPath></defs>
  <g class="fav-light" clip-path="url(#tile)">
${inner}
  </g>
  <g class="fav-dark" clip-path="url(#tile)">
${darkInner}
  </g>
</svg>
`,
);
writeFileSync(join(OUT, 'app-icon.svg'), sourceSvg);
writeFileSync(join(OUT, 'app-icon-dark.svg'), darkSvg);

const png = (name) => readFileSync(join(OUT, name));
const icoBuf = ico([
  { size: 16, png: png('favicon-16.png') },
  { size: 32, png: png('favicon-32.png') },
  { size: 48, png: png('favicon-48.png') },
]);
writeFileSync(join(OUT, 'favicon.ico'), icoBuf);

const surfaces = ['web', 'landing', 'admin', 'agent', 'blog', 'support'];
for (const surface of surfaces) {
  const app = join(PLATFORM, surface, 'src/app');
  copyFileSync(join(OUT, 'favicon.svg'), join(app, 'icon.svg'));
  copyFileSync(join(OUT, 'favicon.ico'), join(app, 'favicon.ico'));
  copyFileSync(join(OUT, 'apple-icon.png'), join(app, 'apple-icon.png'));
}
copyFileSync(join(OUT, 'icon-192.png'), join(PLATFORM, 'web/public/icon-192.png'));
copyFileSync(join(OUT, 'icon-512.png'), join(PLATFORM, 'web/public/icon-512.png'));
copyFileSync(join(OUT, 'icon-1024.png'), join(PLATFORM, 'app/assets/images/icon.png'));
copyFileSync(join(OUT, 'icon-dark-1024.png'), join(PLATFORM, 'app/assets/images/icon-dark.png'));
copyFileSync(join(OUT, 'icon-dark-192.png'), join(PLATFORM, 'web/public/icon-dark-192.png'));
copyFileSync(join(OUT, 'icon-dark-512.png'), join(PLATFORM, 'web/public/icon-dark-512.png'));
copyFileSync(join(work, 'android-foreground.png'), join(PLATFORM, 'app/assets/images/android-icon-foreground.png'));
copyFileSync(join(work, 'android-monochrome.png'), join(PLATFORM, 'app/assets/images/android-icon-monochrome.png'));
copyFileSync(join(OUT, 'favicon-48.png'), join(PLATFORM, 'app/assets/images/favicon.png'));

console.log(`wrote ${OUT} and copied into ${surfaces.join(', ')} and the customer app`);
