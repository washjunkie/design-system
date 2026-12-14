#!/usr/bin/env node
/**
 * Wash Junkie · Facebook page posts — provider (business owner) direction
 *
 * Spec: 1080×1080 feed square + 1080×1350 4:5 feed.
 * Template: Announcement from docs/00-brand-guide/07-digital-and-social.md
 *
 *   node assets/social/facebook/provider-posts/render.mjs
 *
 * One claim per post. Real wordmark SVG. No invented stats.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, statSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = __dirname;
const WORDMARK = join(__dirname, '../../../wj-wordmark.svg');

const wordmarkSvg = readFileSync(WORDMARK, 'utf8')
  .replace('<style>.cls-1{fill:#2cbec5;}</style>', '<style>.cls-1{fill:currentColor;}</style>')
  .replace(/<title>.*?<\/title>/, '');

/** One claim each — matches verbal-identity provider message architecture. */
const posts = [
  {
    id: '01-paper-slips',
    headline: 'Paper slips. WhatsApp threads.',
    body: 'Replace them with one console for every outlet you run.',
    field: 'accent',
  },
  {
    id: '02-one-console',
    headline: 'One console. Every outlet.',
    body: 'Intake, Wash House, drivers, customers and the money — same records end to end.',
    field: 'paper',
  },
  {
    id: '03-offline',
    headline: 'Still open when the network isn’t.',
    body: 'Take orders offline. They sync when you’re back.',
    field: 'ink',
  },
  {
    id: '04-operating-system',
    headline: 'The operating system for laundry businesses.',
    body: 'Run the whole business from one screen — including the hours the lights go out.',
    field: 'accent',
  },
];

const fields = {
  accent: {
    bg: '#007e84',
    fg: '#ffffff',
    subFg: 'rgba(255,255,255,0.88)',
    logo: '#ffffff',
    accent: null,
  },
  paper: {
    bg: '#fcfcfd',
    fg: '#1d2022',
    subFg: 'rgba(29,32,34,0.72)',
    logo: '#2cbec5',
    accent:
      'radial-gradient(ellipse 90% 70% at 50% 38%, rgba(44,190,197,0.10) 0%, transparent 65%)',
  },
  ink: {
    bg: '#1d2022',
    fg: '#fcfcfd',
    subFg: 'rgba(252,252,253,0.78)',
    logo: '#ffffff',
    accent:
      'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(0,126,132,0.35) 0%, transparent 70%)',
  },
};

const sizes = [
  { key: '1x1', w: 1080, h: 1080 },
  { key: '4x5', w: 1080, h: 1350 },
];

function pageHtml(post, size) {
  const f = fields[post.field];
  const short = Math.min(size.w, size.h);
  const margin = Math.round(short * 0.05);
  const lockupH = 48;
  const logoReserve = margin + lockupH + Math.round(lockupH * 0.45);
  const h1Size = size.h > size.w ? 58 : 64;
  const bodySize = size.h > size.w ? 26 : 24;
  // Longer headlines need a wider measure so they don't look cramped.
  const headlineCh = post.headline.length > 36 ? 16 : 12;

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Outfit:wght@600;700&display=swap" rel="stylesheet" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: ${size.w}px; height: ${size.h}px; overflow: hidden; background: ${f.bg}; }
  .ad {
    width: ${size.w}px;
    height: ${size.h}px;
    position: relative;
    background: ${f.bg};
    color: ${f.fg};
    font-family: Inter, system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .glow {
    position: absolute;
    inset: 0;
    background: ${f.accent || 'none'};
    pointer-events: none;
  }
  .copy {
    position: absolute;
    left: ${margin}px;
    right: ${margin}px;
    top: 0;
    bottom: ${logoReserve}px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 22px;
  }
  h1 {
    font-family: Outfit, 'Inter Tight', Inter, system-ui, sans-serif;
    font-weight: 700;
    font-size: ${h1Size}px;
    line-height: 1.05;
    letter-spacing: -0.035em;
    color: ${f.fg};
    max-width: ${headlineCh}ch;
  }
  p {
    font-size: ${bodySize}px;
    line-height: 1.35;
    font-weight: 400;
    color: ${f.subFg};
    max-width: 28ch;
  }
  .logo {
    position: absolute;
    left: ${margin}px;
    bottom: ${margin}px;
    height: ${lockupH}px;
    width: auto;
    color: ${f.logo};
    display: block;
  }
  .logo svg {
    height: ${lockupH}px;
    width: auto;
    display: block;
  }
</style>
</head>
<body>
  <div class="ad" id="ad">
    <div class="glow"></div>
    <div class="copy">
      <h1>${escapeHtml(post.headline)}</h1>
      <p>${escapeHtml(post.body)}</p>
    </div>
    <div class="logo" aria-label="Wash Junkie">${wordmarkSvg}</div>
  </div>
</body>
</html>`;
}

function escapeHtml(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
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

const manifest = [];

for (const post of posts) {
  for (const size of sizes) {
    const stem = `wj-fb-provider-${post.id}-${size.key}`;
    const htmlPath = join(OUT, `_preview-${post.id}-${size.key}.html`);
    const pngPath = join(OUT, `${stem}.png`);
    writeFileSync(htmlPath, pageHtml(post, size));
    screenshot(htmlPath, pngPath, size);
    const bytes = statSync(pngPath).size;
    console.log(`✓ ${stem}.png  (${(bytes / 1024).toFixed(0)} KB)`);
    manifest.push({
      file: `${stem}.png`,
      size: `${size.w}×${size.h}`,
      headline: post.headline,
      body: post.body,
    });
  }
}

writeFileSync(
  join(OUT, 'README.md'),
  `# Facebook page posts · Provider direction

**Audience:** laundry and dry-cleaning business owners  
**Template:** Announcement ([Digital & social](../../../../docs/00-brand-guide/07-digital-and-social.md))  
**Link in caption:** https://washjunkie.com

| File | Headline |
|---|---|
${manifest.map((m) => `| \`${m.file}\` | ${m.headline} |`).join('\n')}

## Caption pairings

Use each image with the matching Facebook caption from the campaign brief.
One claim per post — do not stack two headlines on one upload.

## Rebuild

\`\`\`bash
node assets/social/facebook/provider-posts/render.mjs
\`\`\`
`,
);

console.log(`\nDone — ${manifest.length} PNGs in ${OUT}`);
