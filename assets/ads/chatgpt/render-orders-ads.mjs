#!/usr/bin/env node
/**
 * Wash Junkie · ChatGPT ad creatives — Orders direction
 *
 * Spec: square, 640–1200px. This build uses 1080×1080.
 * Template: Announcement / Feature from docs/00-brand-guide/07-digital-and-social.md
 *
 *   node assets/ads/chatgpt/render-orders-ads.mjs
 *
 * Headline (image): Keep laundry orders in view
 * Body (image):     See orders on the laundry dashboard.
 * Ad title:         Keep Laundry Orders in View
 * Ad description:   Track every order from one laundry dashboard.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, statSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, 'orders');
const SIZE = 1080;
const MARGIN = Math.round(SIZE * 0.05); // 54 — lock-up floor rule
const LOCKUP_H = 48;

const HEADLINE = 'Keep laundry orders in view';
const BODY = 'See orders on the laundry dashboard.';

const wordmarkSvg = readFileSync(join(__dirname, '../../wj-wordmark.svg'), 'utf8')
  .replace('<style>.cls-1{fill:#2cbec5;}</style>', '<style>.cls-1{fill:currentColor;}</style>')
  .replace(/<title>.*?<\/title>/, '');

/** Stylised order list — not a product screenshot; Crockford-safe refs. */
function orderListHtml(ink, mute, pill) {
  const rows = [
    { ref: '#4KP7T2M', status: 'Washing', who: 'Amara Cole' },
    { ref: '#9H3N2WR', status: 'Folding', who: 'Jordan Lee' },
    { ref: '#C7XKM2A', status: 'Ready', who: 'Sam Okonkwo' },
  ];
  return `
  <div class="orders" aria-hidden="true">
    ${rows
      .map(
        (r) => `
      <div class="row">
        <div class="ref" style="color:${ink}">${r.ref}</div>
        <div class="meta" style="color:${mute}">${r.who}</div>
        <div class="pill" style="background:${pill.bg};color:${pill.fg}">${r.status}</div>
      </div>`,
      )
      .join('')}
  </div>`;
}

const variants = [
  {
    id: '01-accent-teal',
    role: 'single + multi',
    bg: '#007e84',
    fg: '#ffffff',
    subFg: 'rgba(255,255,255,0.88)',
    logo: '#ffffff',
    accent: null,
    layout: 'announce',
  },
  {
    id: '02-paper',
    role: 'multi',
    bg: '#fcfcfd',
    fg: '#1d2022',
    subFg: 'rgba(29,32,34,0.72)',
    logo: '#2cbec5',
    accent:
      'radial-gradient(ellipse 90% 70% at 50% 38%, rgba(44,190,197,0.10) 0%, transparent 65%)',
    layout: 'announce',
  },
  {
    id: '03-ink',
    role: 'multi',
    bg: '#1d2022',
    fg: '#fcfcfd',
    subFg: 'rgba(252,252,253,0.78)',
    logo: '#ffffff',
    accent:
      'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(0,126,132,0.35) 0%, transparent 70%)',
    layout: 'announce',
  },
  {
    id: '04-feature-paper',
    role: 'multi',
    bg: '#fcfcfd',
    fg: '#1d2022',
    subFg: 'rgba(29,32,34,0.72)',
    logo: '#2cbec5',
    accent: null,
    layout: 'feature',
    listInk: '#1d2022',
    listMute: 'rgba(29,32,34,0.55)',
    pill: { bg: '#ebfbfc', fg: '#007e84' },
  },
  {
    id: '05-feature-ink',
    role: 'multi',
    // Ink field (same as 03) + feature order list; type/list punched up.
    bg: '#1d2022',
    fg: '#fcfcfd',
    subFg: 'rgba(252,252,253,0.86)',
    logo: '#ffffff',
    accent:
      'radial-gradient(ellipse 80% 55% at 50% 42%, rgba(0,126,132,0.40) 0%, transparent 68%)',
    layout: 'feature',
    pronounced: true,
    listInk: '#fcfcfd',
    listMute: 'rgba(252,252,253,0.72)',
    pill: { bg: '#007e84', fg: '#ffffff' },
    rowBg: 'rgba(252,252,253,0.08)',
    rowBorder: 'rgba(252,252,253,0.14)',
  },
  {
    id: '06-direction-chip',
    role: 'multi',
    bg: '#fcfcfd',
    fg: '#1d2022',
    subFg: 'rgba(29,32,34,0.72)',
    logo: '#2cbec5',
    accent:
      'radial-gradient(ellipse 90% 70% at 70% 20%, rgba(0,126,132,0.08) 0%, transparent 60%)',
    layout: 'chip',
  },
];

function pageHtml(v) {
  const pronounced = !!v.pronounced;
  const featureBlock =
    v.layout === 'feature'
      ? orderListHtml(v.listInk, v.listMute, v.pill)
      : '';
  const chip =
    v.layout === 'chip'
      ? `<div class="chip">Orders</div>`
      : '';

  const rowBg =
    v.rowBg ??
    (v.bg === '#007e84' || v.bg === '#1d2022'
      ? 'rgba(255,255,255,0.10)'
      : '#ffffff');
  const rowBorder =
    v.rowBorder ??
    (v.bg === '#007e84' || v.bg === '#1d2022'
      ? 'rgba(255,255,255,0.16)'
      : '#e4e7ea');

  const h1Size = pronounced ? 68 : v.layout === 'feature' ? 56 : 64;
  const bodySize = pronounced ? 28 : 24;
  const refSize = pronounced ? 24 : 20;
  const metaSize = pronounced ? 22 : 18;
  const pillSize = pronounced ? 17 : 15;
  const rowPad = pronounced ? '20px 22px' : '16px 18px';
  const ordersGap = pronounced ? 14 : 12;
  const copyGap = pronounced ? 32 : v.layout === 'feature' ? 28 : 22;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Outfit:wght@600;700&family=JetBrains+Mono:wght@500;600&display=swap" rel="stylesheet" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: ${SIZE}px; height: ${SIZE}px; overflow: hidden; background: ${v.bg}; }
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
    gap: ${copyGap}px;
  }
  .chip {
    align-self: flex-start;
    font-family: Outfit, Inter, system-ui, sans-serif;
    font-weight: 600;
    font-size: 18px;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: #007e84;
    background: #ebfbfc;
    border: 1px solid #bae9eb;
    border-radius: 999px;
    padding: 8px 16px;
    margin-bottom: 4px;
  }
  h1 {
    font-family: Outfit, 'Inter Tight', Inter, system-ui, sans-serif;
    font-weight: 700;
    font-size: ${h1Size}px;
    line-height: 1.02;
    letter-spacing: -0.035em;
    color: ${v.fg};
    max-width: ${v.layout === 'feature' ? '13ch' : '11ch'};
  }
  p {
    font-size: ${bodySize}px;
    line-height: 1.35;
    font-weight: ${pronounced ? 500 : 400};
    color: ${v.subFg};
    max-width: 30ch;
  }
  .orders {
    display: flex;
    flex-direction: column;
    gap: ${ordersGap}px;
    margin-top: ${pronounced ? 4 : 8}px;
    max-width: 960px;
  }
  .row {
    display: grid;
    grid-template-columns: ${pronounced ? '168px 1fr auto' : '140px 1fr auto'};
    align-items: center;
    gap: ${pronounced ? 18 : 16}px;
    padding: ${rowPad};
    border-radius: ${pronounced ? 16 : 14}px;
    background: ${rowBg};
    border: 1px solid ${rowBorder};
    box-shadow: ${v.bg === '#fcfcfd' ? '0 1px 0 rgba(29,32,34,0.04)' : 'none'};
  }
  .ref {
    font-family: 'JetBrains Mono', ui-monospace, monospace;
    font-weight: ${pronounced ? 600 : 500};
    font-size: ${refSize}px;
    letter-spacing: -0.02em;
  }
  .meta {
    font-size: ${metaSize}px;
    font-weight: ${pronounced ? 600 : 500};
  }
  .pill {
    font-family: Outfit, Inter, system-ui, sans-serif;
    font-size: ${pillSize}px;
    font-weight: 600;
    padding: ${pronounced ? '9px 14px' : '7px 12px'};
    border-radius: 999px;
    white-space: nowrap;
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
      ${chip}
      <h1>${HEADLINE}</h1>
      <p>${BODY}</p>
      ${featureBlock}
    </div>
    <div class="logo" aria-label="Wash Junkie">${wordmarkSvg}</div>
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

function screenshot(htmlPath, pngPath) {
  const profile = join(OUT, `.chrome-${Date.now()}`);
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
      `--window-size=${SIZE},${SIZE}`,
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
    const size = existsSync(pngPath) ? statSync(pngPath).size : -1;
    if (size > 0 && size === last) {
      if (++stable >= 2) break;
    } else {
      stable = 0;
    }
    last = size;
    if (Date.now() - t0 > DEADLINE) {
      child.kill('SIGKILL');
      rmSync(profile, { recursive: true, force: true });
      throw new Error(`timeout rendering ${pngPath}`);
    }
  }
  child.kill('SIGKILL');
  rmSync(profile, { recursive: true, force: true });
}

const manifest = [];

for (const v of variants) {
  const htmlPath = join(OUT, `_preview-${v.id}.html`);
  const pngPath = join(OUT, `chatgpt-ad-orders-${v.id}.png`);
  writeFileSync(htmlPath, pageHtml(v));
  screenshot(htmlPath, pngPath);
  const bytes = statSync(pngPath).size;
  console.log(`✓ ${pngPath}  (${(bytes / 1024).toFixed(0)} KB)`);
  manifest.push({
    file: `chatgpt-ad-orders-${v.id}.png`,
    role: v.role,
    size: `${SIZE}×${SIZE}`,
    headline: HEADLINE,
    body: BODY,
  });
}

writeFileSync(
  join(OUT, 'README.md'),
  `# ChatGPT ads · Orders direction

**Direction:** Orders  
**Why:** Addresses people tracking the work itself.

| Field | Copy |
|---|---|
| Image headline | ${HEADLINE} |
| Image body | ${BODY} |
| Ad title | Keep Laundry Orders in View |
| Ad description | Track every order from one laundry dashboard. |

## Specs

- ${SIZE}×${SIZE} PNG (within ChatGPT bulk-upload 640–1200)
- Brand announcement / feature templates
- Real Wash Junkie wordmark SVG

## Files

| File | Use |
|---|---|
| \`chatgpt-ad-orders-01-accent-teal.png\` | **Primary** single-image advert |
| \`chatgpt-ad-orders-05-feature-ink.png\` | Feature list on ink (pronounced) — strong multi-image pick |
| \`chatgpt-ad-orders-02\` … \`06\` | Full multi-image set |

Rebuild: \`node assets/ads/chatgpt/render-orders-ads.mjs\`
`,
);

console.log('\nPrimary single-image: chatgpt-ad-orders-01-accent-teal.png');
console.log(`Multi-image set: ${variants.length} files in ${OUT}`);
