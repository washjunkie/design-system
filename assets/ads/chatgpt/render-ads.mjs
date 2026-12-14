/**
 * Renders Wash Junkie ChatGPT ad creatives at exactly 800×800.
 * Announcement template from docs/00-brand-guide/07-digital-and-social.md
 */
import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SIZE = 800;
const MARGIN = Math.round(SIZE * 0.05); // 40 — lock-up floor rule at feed scale
const LOCKUP_H = 36; // clears 18px floor with room after platform recompression

const wordmarkSvg = readFileSync(
  join(__dirname, '../../wj-wordmark.svg'),
  'utf8',
).replace(
  '<style>.cls-1{fill:#2cbec5;}</style>',
  '<style>.cls-1{fill:currentColor;}</style>',
);

const TITLE = 'Run Your Laundry Smarter.';
const SUB =
  'Manage your laundry business smarter with Wash Junkie.';

const variants = [
  {
    id: 'accent-teal',
    bg: '#007e84',
    fg: '#ffffff',
    subFg: 'rgba(255,255,255,0.88)',
    logo: '#ffffff',
    accent: null,
  },
  {
    id: 'paper',
    bg: '#fcfcfd',
    fg: '#1d2022',
    subFg: 'rgba(29,32,34,0.72)',
    logo: '#2cbec5',
    accent: 'radial-gradient(ellipse 90% 70% at 50% 38%, rgba(44,190,197,0.10) 0%, transparent 65%)',
  },
  {
    id: 'ink',
    bg: '#1d2022',
    fg: '#fcfcfd',
    subFg: 'rgba(252,252,253,0.78)',
    logo: '#ffffff',
    accent: 'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(0,126,132,0.35) 0%, transparent 70%)',
  },
];

function pageHtml(v) {
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500&family=Outfit:wght@600;700&display=swap" rel="stylesheet" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: ${SIZE}px; height: ${SIZE}px; overflow: hidden; }
  .ad {
    width: ${SIZE}px;
    height: ${SIZE}px;
    position: relative;
    background: ${v.bg};
    color: ${v.fg};
    font-family: Inter, system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .glow {
    position: absolute;
    inset: 0;
    background: ${v.accent || 'none'};
    pointer-events: none;
  }
  .copy {
    position: absolute;
    left: ${MARGIN}px;
    right: ${MARGIN}px;
    top: 0;
    bottom: ${MARGIN + LOCKUP_H + Math.round(LOCKUP_H * 0.45)}px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 20px;
  }
  h1 {
    font-family: Outfit, 'Inter Tight', Inter, system-ui, sans-serif;
    font-weight: 700;
    font-size: 64px;
    line-height: 1.05;
    letter-spacing: -0.03em;
    color: ${v.fg};
    max-width: 11ch;
  }
  p {
    font-size: 22px;
    line-height: 1.35;
    font-weight: 400;
    color: ${v.subFg};
    max-width: 28ch;
  }
  .logo {
    position: absolute;
    left: ${MARGIN}px;
    bottom: ${MARGIN}px;
    height: ${LOCKUP_H}px;
    width: auto;
    color: ${v.logo};
    display: block;
  }
  .logo svg {
    height: ${LOCKUP_H}px;
    width: auto;
    display: block;
  }
</style>
</head>
<body>
  <div class="ad" id="ad">
    <div class="glow"></div>
    <div class="copy">
      <h1>${TITLE}</h1>
      <p>${SUB}</p>
    </div>
    <div class="logo" aria-label="Wash Junkie">${wordmarkSvg}</div>
  </div>
</body>
</html>`;
}

const browser = await chromium.launch({
  executablePath:
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});

const page = await browser.newPage({
  viewport: { width: SIZE, height: SIZE },
  deviceScaleFactor: 1,
});

for (const v of variants) {
  const htmlPath = join(__dirname, `_preview-${v.id}.html`);
  writeFileSync(htmlPath, pageHtml(v));
  await page.goto(`file://${htmlPath}`, { waitUntil: 'networkidle' });
  // Wait for webfonts
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  await page.waitForTimeout(200);
  const out = join(__dirname, `chatgpt-ad-${v.id}.png`);
  await page.locator('#ad').screenshot({ path: out, type: 'png' });
  console.log('wrote', out);
}

await browser.close();
console.log('done');
