#!/usr/bin/env node
/**
 * Wash Junkie · Facebook page post — "Better managed"
 *
 * Headline: Your laundry business. Better managed.
 * Body:     Orders. Customers. Staff. Payments. All in one place.
 * No logo / CTA — copy and pillars fill the frame.
 *
 *   node assets/social/facebook/provider-posts/render-better-managed.mjs
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, statSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = __dirname;
const HEADLINE = 'Your laundry business. Better managed.';
const BODY = 'Orders. Customers. Staff. Payments. All in one place.';
const PILLARS = ['Orders', 'Customers', 'Staff', 'Payments'];

const variants = [
  {
    id: '05-better-managed-accent',
    role: 'primary',
    bg: '#007e84',
    fg: '#ffffff',
    accent: null,
    layout: 'announce',
  },
  {
    id: '05-better-managed-paper',
    role: 'alt',
    bg: '#fcfcfd',
    fg: '#1d2022',
    accent:
      'radial-gradient(ellipse 90% 70% at 50% 36%, rgba(44,190,197,0.12) 0%, transparent 65%)',
    layout: 'pillars',
    pillarBg: '#ffffff',
    pillarBorder: '#e4e7ea',
    pillarFg: '#1d2022',
    pillarDot: '#007e84',
  },
  {
    id: '05-better-managed-ink',
    role: 'alt',
    bg: '#1d2022',
    fg: '#fcfcfd',
    accent:
      'radial-gradient(ellipse 80% 55% at 50% 38%, rgba(0,126,132,0.42) 0%, transparent 68%)',
    layout: 'pillars',
    pillarBg: 'rgba(252,252,253,0.08)',
    pillarBorder: 'rgba(252,252,253,0.14)',
    pillarFg: '#fcfcfd',
    pillarDot: '#2cbec5',
  },
];

const sizes = [
  { key: '1x1', w: 1080, h: 1080 },
  { key: '4x5', w: 1080, h: 1350 },
];

function pillarsHtml(v) {
  return `
  <div class="pillars" aria-hidden="true">
    ${PILLARS.map(
      (label) => `
      <div class="pillar">
        <span class="dot" style="background:${v.pillarDot}"></span>
        <span class="label" style="color:${v.pillarFg}">${label}</span>
      </div>`,
    ).join('')}
  </div>`;
}

function pageHtml(v, size) {
  const short = Math.min(size.w, size.h);
  const margin = Math.round(short * 0.045);
  const tall = size.h > size.w;
  // Full-bleed composition — no logo / CTA. Type + pillars own the frame.
  const h1Size = tall ? 100 : 104;
  const bodySize = tall ? 42 : 40;
  const pillarLabel = tall ? 36 : 34;
  const pillarPad = tall ? '0 32px' : '0 28px';
  const pillarGap = tall ? 24 : 22;
  const isPillars = v.layout === 'pillars';
  const copyGap = isPillars ? (tall ? 44 : 40) : (tall ? 36 : 32);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Outfit:wght@600;700&display=swap" rel="stylesheet" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: ${size.w}px; height: ${size.h}px; overflow: hidden; background: ${v.bg}; }
  .ad {
    width: ${size.w}px;
    height: ${size.h}px;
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
    left: ${margin}px;
    right: ${margin}px;
    top: ${margin}px;
    bottom: ${margin}px;
    display: flex;
    flex-direction: column;
    justify-content: ${isPillars ? 'stretch' : 'center'};
    gap: ${copyGap}px;
  }
  .text {
    display: flex;
    flex-direction: column;
    justify-content: ${isPillars ? 'flex-end' : 'center'};
    gap: ${Math.round(copyGap * 0.5)}px;
    flex: ${isPillars ? '1 1 48%' : '0 0 auto'};
  }
  h1 {
    font-family: Outfit, 'Inter Tight', Inter, system-ui, sans-serif;
    font-weight: 700;
    font-size: ${h1Size}px;
    line-height: 1.02;
    letter-spacing: -0.04em;
    color: ${v.fg};
    max-width: 12ch;
  }
  p {
    font-family: Outfit, Inter, system-ui, sans-serif;
    font-size: ${bodySize}px;
    line-height: 1.25;
    font-weight: 700;
    color: ${v.fg};
    max-width: 22ch;
  }
  .pillars {
    display: grid;
    grid-template-columns: 1fr 1fr;
    grid-template-rows: 1fr 1fr;
    gap: ${pillarGap}px;
    width: 100%;
    flex: 1 1 52%;
    min-height: 0;
  }
  .pillar {
    display: flex;
    align-items: center;
    gap: 18px;
    height: 100%;
    padding: ${pillarPad};
    border-radius: 22px;
    background: ${v.pillarBg || 'transparent'};
    border: 1px solid ${v.pillarBorder || 'transparent'};
    box-shadow: ${v.bg === '#fcfcfd' ? '0 1px 0 rgba(29,32,34,0.04)' : 'none'};
  }
  .dot {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    flex-shrink: 0;
  }
  .label {
    font-family: Outfit, Inter, system-ui, sans-serif;
    font-size: ${pillarLabel}px;
    font-weight: 700;
    letter-spacing: -0.02em;
  }
</style>
</head>
<body>
  <div class="ad" id="ad">
    <div class="glow"></div>
    <div class="copy">
      <div class="text">
        <h1>${HEADLINE}</h1>
        <p>${BODY}</p>
      </div>
      ${isPillars ? pillarsHtml(v) : ''}
    </div>
  </div>
</body>
</html>`;
}

const CHROME = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
].find((p) => existsSync(p));

if (!CHROME) {
  console.error('Chrome not found');
  process.exit(1);
}

mkdirSync(OUT, { recursive: true });

const sleepSync = (ms) => {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
};

function screenshot(htmlPath, pngPath, size) {
  const profile = join(OUT, `.chrome-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
  mkdirSync(profile, { recursive: true });
  rmSync(pngPath, { force: true });

  const child = spawn(
    CHROME,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      `--user-data-dir=${profile}`,
      '--no-first-run',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      `--window-size=${size.w},${size.h}`,
      `--screenshot=${pngPath}`,
      `file://${htmlPath}`,
    ],
    { stdio: ['ignore', 'ignore', 'ignore'] },
  );

  const DEADLINE = 60_000;
  const t0 = Date.now();
  let last = -1;
  let stable = 0;
  for (;;) {
    sleepSync(300);
    const bytes = existsSync(pngPath) ? statSync(pngPath).size : -1;
    if (bytes > 0 && bytes === last) {
      if (++stable >= 2) break;
    } else {
      stable = 0;
    }
    last = bytes;
    if (Date.now() - t0 > DEADLINE) {
      child.kill('SIGKILL');
      rmSync(profile, { recursive: true, force: true });
      throw new Error(`timeout rendering ${pngPath}`);
    }
  }
  child.kill('SIGKILL');
  rmSync(profile, { recursive: true, force: true });
}

const files = [];

for (const v of variants) {
  for (const size of sizes) {
    const stem = `wj-fb-provider-${v.id}-${size.key}`;
    const htmlPath = join(OUT, `_preview-${v.id}-${size.key}.html`);
    const pngPath = join(OUT, `${stem}.png`);
    writeFileSync(htmlPath, pageHtml(v, size));
    screenshot(htmlPath, pngPath, size);
    console.log(`✓ ${stem}.png  (${(statSync(pngPath).size / 1024).toFixed(0)} KB)`);
    files.push({ file: `${stem}.png`, role: v.role, size: `${size.w}×${size.h}` });
  }
}

const readmePath = join(OUT, 'README.md');
const existing = existsSync(readmePath) ? readFileSync(readmePath, 'utf8') : '';
const block = `
## Better managed (recommended post)

No logo or CTA in-frame — the Facebook page avatar carries the brand; the caption carries the link.

| Field | Copy |
|---|---|
| Image headline | ${HEADLINE} |
| Supporting | ${BODY} |
| Caption link | https://washjunkie.com |

| File | Role |
|---|---|
${files.map((f) => `| \`${f.file}\` | ${f.role} · ${f.size} |`).join('\n')}

**Primary pick:** \`wj-fb-provider-05-better-managed-paper-4x5.png\`

Rebuild: \`node assets/social/facebook/provider-posts/render-better-managed.mjs\`
`;

if (existing.includes('## Better managed')) {
  writeFileSync(
    readmePath,
    existing.replace(/## Better managed[\s\S]*?(?=\n## |\n*$)/, block.trim() + '\n\n'),
  );
} else {
  writeFileSync(readmePath, existing.trimEnd() + '\n' + block);
}

console.log('\nPrimary: wj-fb-provider-05-better-managed-accent-4x5.png');
console.log(`Also rendered: paper + ink pillar layouts (${files.length} files)`);
