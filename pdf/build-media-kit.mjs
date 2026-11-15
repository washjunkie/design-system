#!/usr/bin/env node
/**
 * Builds the Wash Junkie media kit as a single A4 PDF.
 *
 *   node pdf/build-media-kit.mjs            → pdf/dist/wash-junkie-media-kit.pdf
 *   node pdf/build-media-kit.mjs --html     → stop after the HTML, for browser preview
 *
 * Claims in this document are limited to facts already published on
 * washjunkie.com (`landing/src/lib/site.ts`), the brand guide, and the agent
 * public home. No customer counts, invented ratings, or unpublished earning
 * amounts. Agent compensation rates live in the Agent Console and stay off
 * this kit.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, statSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { palette, BRAND_MARK } from '../tokens/palette.mjs';
import { inlineFontFaces } from './fonts.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const DIST = join(HERE, 'dist');

const ACCENT = palette.light.aqua[8];
const INK = palette.light.slate[11];
const PAPER = palette.light.slate[0];
const MOSS = palette.light.moss[8];
const SUN = palette.light.sun[8];
const EMBER = palette.light.ember[8];
const TIDE = palette.light.tide[8];

const SITE = {
  name: 'Wash Junkie',
  tagline: 'The operating system for laundry businesses',
  url: 'https://washjunkie.com',
  app: 'https://app.washjunkie.com',
  agent: 'https://agent.washjunkie.com',
  support: 'https://support.washjunkie.com',
  blog: 'https://blog.washjunkie.com',
  brand: 'https://washjunkie.com/brand',
  whatsapp: 'https://whatsapp.com/channel/0029VbE28Oy9cDDiodV2vo04',
  email: {
    hello: 'info@washjunkie.com',
    support: 'support@washjunkie.com',
  },
  company: {
    legalName: 'Washjunkie Limited',
    number: '17476318',
    jurisdiction: 'England and Wales',
    office:
      'Lower Ground Floor, 20 Grosvenor Place, Belgravia, London SW1X 7HN, United Kingdom',
  },
};

const SECTIONS = [
  { n: '01', id: 'about', title: 'About Wash Junkie', blurb: 'Company overview and mission' },
  { n: '02', id: 'brand', title: 'Brand identity', blurb: 'Logo, colours, typography and guidelines' },
  { n: '03', id: 'product', title: 'Our product', blurb: 'The platform and what it covers' },
  { n: '04', id: 'audience', title: 'Who we serve', blurb: 'Owners, operators and industry professionals' },
  { n: '05', id: 'agents', title: 'Agent earning programme', blurb: 'How people become agents and earn' },
  { n: '06', id: 'value', title: 'Our value proposition', blurb: 'Why laundry businesses choose Wash Junkie' },
  { n: '07', id: 'partners', title: 'Partnership opportunities', blurb: 'Collaborations and integrations' },
  { n: '08', id: 'contact', title: 'Contact & social media', blurb: 'Website, WhatsApp and channels' },
];

function loadSvg(name) {
  return readFileSync(join(ROOT, 'assets', name), 'utf8')
    .replace(/<\?xml[^>]*\?>/, '')
    .replace(/fill:#2cbec5/g, 'fill:currentColor')
    .replace(/\.cls-1\{[^}]*\}/g, '.cls-1{fill:currentColor;}');
}

const MARK_SVG = loadSvg('wj-mark.svg');
const WORDMARK_SVG = loadSvg('wj-wordmark.svg');

function sectionShell({ n, id, title, blurb }, body) {
  return `
<section class="section" id="${id}">
  <div class="section-divider">
    <span class="sec-num">Section ${n}</span>
    <h1>${title}</h1>
    <p class="sec-blurb">${blurb}</p>
  </div>
  ${body}
</section>`;
}

function aboutSection() {
  return sectionShell(SECTIONS[0], `
  <div class="pull">
    <p>${SITE.tagline}.</p>
    <em>Positioning line · washjunkie.com</em>
  </div>

  <p>
    Wash Junkie is management software for laundry and dry cleaning businesses.
    One console for every order, outlet, staff member, machine and payment -
    built for the people who run the business, not for the people who send
    their washing to it.
  </p>
  <p>
    We do not wash anything. We do not collect clothes. We are the operating
    system under the shops that do: the record that holds intake, the Wash House
    floor, drivers, customers, pricing and the money in one place.
  </p>

  <h2>Mission</h2>
  <p>
    Replace paper slips, chat threads and whiteboards with one system that
    tracks every order, every staff handoff and every payment - across every
    outlet an owner runs. Nothing gets lost: not an order, not an item, not a
    payment recorded against it.
  </p>

  <h2>What we are not</h2>
  <div class="grid-2">
    <div class="card">
      <h3>Not a laundry</h3>
      <p>We own no machine and no water bill. The provider does the work; Wash Junkie keeps the record.</p>
    </div>
    <div class="card">
      <h3>Not a delivery company</h3>
      <p>Drivers move orders as one leg of a job. Turnaround is the provider’s promise, not ours to make on their behalf.</p>
    </div>
    <div class="card">
      <h3>Not a directory</h3>
      <p>Providers run their whole operation here - not just a listing. The console is where the shop is run.</p>
    </div>
    <div class="card">
      <h3>Not a payment processor</h3>
      <p>We record what a customer paid the business. The money itself never moves through us, and we take no share of it.</p>
    </div>
  </div>

  <h2>Company</h2>
  <p>
    Wash Junkie is made by <strong>${SITE.company.legalName}</strong>, registered
    in ${SITE.company.jurisdiction} (company number ${SITE.company.number}).
    Registered office: ${SITE.company.office}.
  </p>
  `);
}

function brandSection() {
  return sectionShell(SECTIONS[1], `
  <p>
    The identity is designed to travel from a dense operator console to a shop
    fascia without rewriting itself. Two marks, three faces, one teal that is
    recognisable and one deeper teal that can carry type.
  </p>

  <h2>The marks</h2>
  <div class="mark-row">
    <figure class="mark-panel" data-field="paper">
      ${MARK_SVG.replace('<svg', '<svg height="54"')}
      <figcaption><strong>Splash mark</strong>Water in motion. Favicons, avatars, tight slots.</figcaption>
    </figure>
    <figure class="mark-panel" data-field="paper">
      ${WORDMARK_SVG.replace('<svg', '<svg height="36"')}
      <figcaption><strong>Lock-up</strong>Splash + drawn wordmark. The default wherever space allows.</figcaption>
    </figure>
  </div>
  <div class="mark-row">
    <figure class="mark-panel" data-field="accent">
      ${MARK_SVG.replace('<svg', '<svg height="48"')}
      <figcaption><strong>White on accent teal</strong>The pairing that clears contrast for reversed marks.</figcaption>
    </figure>
    <figure class="mark-panel" data-field="ink">
      ${WORDMARK_SVG.replace('<svg', '<svg height="32"')}
      <figcaption><strong>White on ink</strong>For photography and dark fields. Never brand teal on a photograph.</figcaption>
    </figure>
  </div>

  <table>
    <thead><tr><th>Asset</th><th>Role</th><th>Minimum height</th><th>Clear space</th></tr></thead>
    <tbody>
      <tr><td>Lock-up</td><td>Default brand presence</td><td class="mono">18px / 5mm print</td><td>0.45 × height on all sides</td></tr>
      <tr><td>Splash mark</td><td>Icons, avatars, endorsement</td><td class="mono">16px / 4.5mm print</td><td>0.45 × height on all sides</td></tr>
    </tbody>
  </table>
  <p>
    Size by height, never width. The wordmark is drawn artwork - never recreate
    it in Outfit or any other typeface. Download SVGs at
    <span class="mono">${SITE.brand}</span>.
  </p>

  <h2>Colour</h2>
  <div class="swatch-row">
    <div class="swatch">
      <div class="swatch-chip" style="background:${BRAND_MARK}"></div>
      <div class="swatch-meta"><strong>Brand mark</strong><code>${BRAND_MARK}</code><span>Logo only · not buttons</span></div>
    </div>
    <div class="swatch">
      <div class="swatch-chip" style="background:${ACCENT}"></div>
      <div class="swatch-meta"><strong>Accent teal</strong><code>${ACCENT}</code><span>Buttons, links, focus</span></div>
    </div>
    <div class="swatch">
      <div class="swatch-chip" style="background:${INK}"></div>
      <div class="swatch-meta"><strong>Ink</strong><code>${INK}</code><span>Body type and rules</span></div>
    </div>
    <div class="swatch">
      <div class="swatch-chip" style="background:${PAPER}; border-bottom:0.4pt solid #e6e8ea"></div>
      <div class="swatch-meta"><strong>Paper</strong><code>${PAPER}</code><span>Page and card field</span></div>
    </div>
  </div>
  <div class="swatch-row">
    <div class="swatch">
      <div class="swatch-chip" style="background:${MOSS}"></div>
      <div class="swatch-meta"><strong>Success</strong><code>${MOSS}</code><span>Done · delivered</span></div>
    </div>
    <div class="swatch">
      <div class="swatch-chip" style="background:${SUN}"></div>
      <div class="swatch-meta"><strong>Warning</strong><code>${SUN}</code><span>Needs a decision</span></div>
    </div>
    <div class="swatch">
      <div class="swatch-chip" style="background:${EMBER}"></div>
      <div class="swatch-meta"><strong>Danger</strong><code>${EMBER}</code><span>Stop · destructive</span></div>
    </div>
    <div class="swatch">
      <div class="swatch-chip" style="background:${TIDE}"></div>
      <div class="swatch-meta"><strong>Info</strong><code>${TIDE}</code><span>Emphasis, no verdict</span></div>
    </div>
  </div>
  <p>
    <strong>Brand teal is a mark colour, not a button colour.</strong> White on
    <code>${BRAND_MARK}</code> measures 2.26:1 - under the 3:1 floor for graphics.
    Put ink on brand teal, or white on accent teal <code>${ACCENT}</code>.
  </p>

  <h2>Typography</h2>
  <div class="type-samples">
    <div class="type-row" data-face="display">
      <div class="type-role">Display · Outfit</div>
      <div class="type-sample">Wash Junkie</div>
    </div>
    <div class="type-row" data-face="body">
      <div class="type-role">Body · Inter</div>
      <div class="type-sample">Run the whole laundry business from one screen - including the hours the network is down.</div>
    </div>
    <div class="type-row" data-face="mono">
      <div class="type-role">Numeric · JetBrains Mono</div>
      <div class="type-sample">#4KP7T2M · ${BRAND_MARK}</div>
    </div>
  </div>

  <h2>Guidelines that matter most</h2>
  <ul class="rules">
    <li><span class="rule-tag" data-kind="do">Do</span><span>Write the name as <strong>Wash Junkie</strong> - two words, both capitals. The drawn wordmark is lowercase; that is artwork, not spelling.</span></li>
    <li><span class="rule-tag" data-kind="do">Do</span><span>Use the splash alone in square or round slots. Use the lock-up everywhere else with enough clear space.</span></li>
    <li><span class="rule-tag" data-kind="do">Do</span><span>Keep status as colour <em>and</em> a word. Colour alone fails in greyscale and for colour vision deficiency.</span></li>
    <li><span class="rule-tag" data-kind="dont">Don’t</span><span>Recolour the mark to a partner’s or provider’s accent. The accent is theirs; the mark is ours.</span></li>
    <li><span class="rule-tag" data-kind="dont">Don’t</span><span>Stretch, outline, add shadows, or set a white mark on brand teal.</span></li>
    <li><span class="rule-tag" data-kind="dont">Don’t</span><span>Say “we washed”, “our Wash House”, or describe Wash Credit as a wallet, balance or money.</span></li>
  </ul>
  `);
}

function productSection() {
  return sectionShell(SECTIONS[2], `
  <div class="pull">
    <p>Intake, the Wash House floor, drivers, customers, pricing and the money - one console, one login, one set of numbers.</p>
    <em>Service Provider Console · the paying product</em>
  </div>

  <p>
    Wash Junkie is a multi-surface platform. The Service Provider Console is
    live today at <span class="mono">${SITE.app}</span>. Customers, drivers and
    field agents meet us on surfaces built for those jobs; one shared API keeps
    the record consistent.
  </p>

  <h2>What the console covers</h2>
  <ul class="feature-list">
    <li>Order intake and management across configurable statuses</li>
    <li>Wash House floor - machine loads, queues and runs</li>
    <li>Multi-outlet management from one account</li>
    <li>Staff roster with per-outlet access and editable roles</li>
    <li>Customer records, history and tiers</li>
    <li>Driver roster and pickup or delivery assignment</li>
    <li>Machine inventory, cycle counts and maintenance</li>
    <li>Services and priced catalogue items</li>
    <li>Payment records against each order</li>
    <li>Revenue and operations reporting</li>
    <li>Works offline and syncs when the network returns</li>
    <li>Public laundry page at washjunkie.com/&lt;slug&gt;</li>
  </ul>

  <h2>How it is priced</h2>
  <div class="grid-2">
    <div class="card card-accent">
      <span class="card-kicker">Wash Credit</span>
      <h3>Pay for what you change</h3>
      <p>No monthly plan and no per-person fee. Wash Junkie meters the changes a team makes to its records. Reading, reporting and signing in stay free.</p>
    </div>
    <div class="card">
      <span class="card-kicker">Signup</span>
      <h3>Credit to start</h3>
      <p>Every new business receives Wash Credit at signup so the first stretch of real work is covered before anyone funds more.</p>
    </div>
  </div>
  <p>
    Wash Credit is prepaid platform credit held per business. It is never
    cash-refundable, never transferable between businesses, and redeemable only
    against Wash Junkie’s own services. Live pricing sits on
    <span class="mono">${SITE.url}/pricing</span>.
  </p>

  <h2>Offline-first by design</h2>
  <p>
    Every screen reads from a local copy. Every change queues and sends itself
    when the connection returns. A power cut or a dead network is an
    inconvenience at the counter - not a stopped shop. Detail:
    <span class="mono">${SITE.url}/offline</span>.
  </p>
  `);
}

function audienceSection() {
  return sectionShell(SECTIONS[3], `
  <p>
    Wash Junkie is built for the person who owns or manages a laundry business -
    and for the professionals who help that business grow.
  </p>

  <h2>Laundry owners and operators</h2>
  <p>
    The console suits a self-serve laundromat, a wash-and-fold operation, a dry
    cleaner, a pickup-and-delivery service, and the in-house laundry inside a
    hotel - the business types an owner picks at setup, and every combination of
    them.
  </p>
  <div class="grid-2">
    <div class="card">
      <h3>Multi-outlet owners</h3>
      <p>Access is granted per outlet. A cashier at one outlet is not automatically a cashier at the next. Price does not change with outlet count.</p>
    </div>
    <div class="card">
      <h3>Single-outlet shops</h3>
      <p>Nothing to outgrow. The same system that runs three Lagos outlets runs one counter without ceremony.</p>
    </div>
  </div>

  <h2>Industry professionals</h2>
  <div class="grid-3">
    <div class="card">
      <span class="card-kicker">Managers &amp; staff</span>
      <h3>Roles that match the floor</h3>
      <p>Editable roles and real permissions so the person on the counter need not see what the business earned.</p>
    </div>
    <div class="card">
      <span class="card-kicker">Drivers</span>
      <h3>Pickup and delivery</h3>
      <p>Drivers are first-class in the model - assigned to orders, not buried as a note in a chat.</p>
    </div>
    <div class="card">
      <span class="card-kicker">Field agents</span>
      <h3>Growth partners</h3>
      <p>Independent contractors who register laundry businesses onto Wash Junkie and earn from that work.</p>
    </div>
  </div>

  <h2>Where it runs</h2>
  <p>
    The Service Provider Console runs in a browser - nothing to install. It
    carries geographic data for roughly 250 countries; each outlet quotes in the
    currency of the country it is in. Times follow the outlet’s own timezone.
  </p>
  `);
}

function agentsSection() {
  return sectionShell(SECTIONS[4], `
  <div class="pull">
    <p>Get paid for the laundries you bring in.</p>
    <em>Agent programme · Nigeria · agent.washjunkie.com</em>
  </div>

  <p>
    Field agents register laundry businesses onto Wash Junkie and help owners
    get started. Joining is free. Agents are independent contractors - not
    employees - and earn from the laundries they introduce, subject to
    verification and programme rules.
  </p>

  <h2>How you earn</h2>
  <div class="grid-3">
    <div class="card card-accent">
      <span class="card-kicker">01</span>
      <h3>Verified laundries</h3>
      <p>Earn when a laundry you registered is verified as a real shop - not merely registered, and not merely funded.</p>
    </div>
    <div class="card card-accent">
      <span class="card-kicker">02</span>
      <h3>Wash Credit purchases</h3>
      <p>When a verified laundry assigned to you buys Wash Credit, you can earn a share based on your live rank and the rate in force.</p>
    </div>
    <div class="card card-accent">
      <span class="card-kicker">03</span>
      <h3>Team growth</h3>
      <p>Invite other agents with your code. Eligible team activity can unlock further rewards when that part of the programme is on.</p>
    </div>
  </div>
  <p>
    An agent with nobody under them still earns from laundries they register and
    from Wash Credit those laundries buy. Spending Wash Credit does not pay an
    agent. Live rates sit in the Agent Console Wallet and Home - this kit does
    not quote amounts or percentages.
  </p>

  <h2>Path into the programme</h2>
  <ol class="steps">
    <li>
      <div>
        <strong>Create an account</strong>
        <p>Join at agent.washjunkie.com. An existing Wash Junkie email becomes an agent on the same account - one identity across every console.</p>
      </div>
    </li>
    <li>
      <div>
        <strong>Register a laundry</strong>
        <p>Walk the owner through registration on the shop floor. The business is created in the owner’s name from minute one.</p>
      </div>
    </li>
    <li>
      <div>
        <strong>Submit verification evidence</strong>
        <p>Photographs, location and shop details so Wash Junkie can confirm the laundry is real.</p>
      </div>
    </li>
    <li>
      <div>
        <strong>Earn and withdraw</strong>
        <p>Wallet shows what you have earned. Withdrawals to a Nigerian bank are available when the console says so.</p>
      </div>
    </li>
  </ol>

  <p>
    Full programme detail and FAQ: <span class="mono">${SITE.agent}</span>.
    Legal terms for field agents: section 6 of
    <span class="mono">${SITE.url}/legal/terms</span>.
  </p>
  `);
}

function valueSection() {
  return sectionShell(SECTIONS[5], `
  <p>
    Laundry businesses already have a system - an exercise book, a chat app, a
    generic till, or someone’s memory. Wash Junkie wins by matching what those
    tools do well, then covering what they cannot.
  </p>

  <h2>Why operators choose Wash Junkie</h2>
  <div class="grid-2">
    <div class="card">
      <span class="card-kicker">Domain fit</span>
      <h3>Built for laundry jobs, not retail baskets</h3>
      <p>Orders move through statuses over days. The Wash House floor, drivers and per-outlet access are first-class - not bolted onto a stock till.</p>
    </div>
    <div class="card">
      <span class="card-kicker">Continuity</span>
      <h3>Offline-first, not offline-tolerant</h3>
      <p>The counter keeps working when the network does not. Changes queue and sync themselves. Visibility without a permanent connection.</p>
    </div>
    <div class="card">
      <span class="card-kicker">One record</span>
      <h3>End to end, not four tools reconciled by hand</h3>
      <p>Walk-in intake, floor operations, driver assignment, catalogue pricing and reports share the same orders and the same numbers.</p>
    </div>
    <div class="card">
      <span class="card-kicker">Control</span>
      <h3>Access that matches how a shop runs</h3>
      <p>Roles are editable. Membership is per outlet. Permissions are real - nineteen of them behind seeded roles an owner can reshape.</p>
    </div>
    <div class="card">
      <span class="card-kicker">Pricing honesty</span>
      <h3>No surprise monthly bill</h3>
      <p>Usage is metered in Wash Credit, stated plainly, with cover expressed the way an owner thinks about it - not buried in a plan grid.</p>
    </div>
    <div class="card">
      <span class="card-kicker">Their brand</span>
      <h3>The provider leads with customers</h3>
      <p>Their name and identity sit on the order. Wash Junkie is infrastructure - plumbing that shouts is a fault.</p>
    </div>
  </div>

  <div class="pull">
    <p>We promise the record, never the result.</p>
    <em>A damaged garment is between the customer and the provider. What we can promise is that the order existed, the price was agreed, and none of it is deniable.</em>
  </div>
  `);
}

function partnersSection() {
  return sectionShell(SECTIONS[6], `
  <p>
    Wash Junkie grows with laundry businesses, and with organisations that help
    those businesses operate. Partnerships are considered where they strengthen
    the platform for providers - not where they dilute the mark or confuse who
    does the washing.
  </p>

  <h2>Ways to collaborate</h2>
  <div class="grid-2">
    <div class="card card-accent">
      <span class="card-kicker">Distribution</span>
      <h3>Channel and association partners</h3>
      <p>Trade associations, neighbourhood business groups, incubators and industry networks that introduce laundry operators to the console.</p>
    </div>
    <div class="card card-accent">
      <span class="card-kicker">Technology</span>
      <h3>Integrations</h3>
      <p>Payment rails, messaging, hardware and software that already sit in a laundry - connected where they reduce double entry without owning the customer relationship.</p>
    </div>
    <div class="card card-accent">
      <span class="card-kicker">Brand</span>
      <h3>Co-branding and endorsement</h3>
      <p>Approved use of the Wash Junkie marks on partner materials. On a provider’s own artefacts, the provider leads; Wash Junkie endorses by written grant, never automatically.</p>
    </div>
    <div class="card card-accent">
      <span class="card-kicker">Growth</span>
      <h3>Agent programme partners</h3>
      <p>Organisations that recruit and train field agents under the Nigeria agent programme, aligned with verification and compensation rules.</p>
    </div>
  </div>

  <h2>Principles we hold</h2>
  <ul>
    <li>Wash Junkie does not wash anything - partners must never imply otherwise.</li>
    <li>A provider’s customers are theirs. Co-marketing must not rebrand a shop as Wash Junkie.</li>
    <li>Mark usage follows the brand guide: clear space, approved colour pairings, no recolouring of the mark.</li>
    <li>No invented claims. Statistics and ratings appear only when they are verifiable.</li>
  </ul>

  <p>
    To discuss a partnership or request brand assets, write to
    <strong>${SITE.email.hello}</strong> with the organisation name, the
    proposed collaboration, and the markets involved.
  </p>
  `);
}

function contactSection() {
  return sectionShell(SECTIONS[7], `
  <p>
    Official channels only. If a handle, number or address is not listed here,
    it is not a Wash Junkie channel.
  </p>

  <div class="contact-grid">
    <div class="contact-item">
      <span>Website</span>
      <strong>${SITE.url.replace('https://', '')}</strong>
      <em>Product, pricing, about and brand</em>
    </div>
    <div class="contact-item">
      <span>Service Provider Console</span>
      <strong>app.washjunkie.com</strong>
      <em>Sign in and run the business</em>
    </div>
    <div class="contact-item">
      <span>Agent programme</span>
      <strong>agent.washjunkie.com</strong>
      <em>Join and earn as a field agent</em>
    </div>
    <div class="contact-item">
      <span>Help centre</span>
      <strong>support.washjunkie.com</strong>
      <em>Manuals and how-to articles</em>
    </div>
    <div class="contact-item">
      <span>Blog</span>
      <strong>blog.washjunkie.com</strong>
      <em>For laundry business owners and managers</em>
    </div>
    <div class="contact-item">
      <span>WhatsApp channel</span>
      <strong>Official announcements</strong>
      <em>${SITE.whatsapp.replace('https://', '')}</em>
    </div>
    <div class="contact-item">
      <span>General enquiries</span>
      <strong>${SITE.email.hello}</strong>
      <em>Partnerships, press, brand requests</em>
    </div>
    <div class="contact-item">
      <span>Support</span>
      <strong>${SITE.email.support}</strong>
      <em>Product help for signed-in operators</em>
    </div>
  </div>

  <h2>Brand assets</h2>
  <p>
    Mark and wordmark SVGs, colour roles and type notes live at
    <span class="mono">${SITE.brand}</span>. For usage beyond editorial mention,
    request permission via ${SITE.email.hello}.
  </p>

  <div class="legal-block">
    <p>
      <strong>${SITE.company.legalName}</strong> · Company number ${SITE.company.number} ·
      ${SITE.company.jurisdiction}<br>
      ${SITE.company.office}
    </p>
    <p>
      Wash Junkie and the Wash Junkie splash mark identify the platform operated
      by ${SITE.company.legalName}. This media kit is for investors, partners and
      press. It is not a public offer of securities or an invitation to invest.
    </p>
  </div>
  `);
}

async function buildHtml() {
  const fontFaces = await inlineFontFaces();
  const css = readFileSync(join(HERE, 'media-kit.css'), 'utf8');
  const tokens = readFileSync(join(ROOT, 'tokens/dist/wj-tokens.css'), 'utf8');
  const year = new Date().getFullYear();

  const toc = SECTIONS.map(
    (s) => `<li><a href="#${s.id}">
      <span class="toc-n">${s.n}</span>
      <span class="toc-t"><strong>${s.title}</strong><em>${s.blurb}</em></span>
    </a></li>`
  ).join('');

  return `<!doctype html>
<html lang="en" data-wj-theme="light" data-wj-register="consumer">
<head>
<meta charset="utf-8">
<title>Wash Junkie · Media Kit</title>
<style>${fontFaces}</style>
<style>${tokens}</style>
<style>${css}</style>
</head>
<body>

<section class="cover">
  <div class="cover-top">
    <div class="cover-lockup">${WORDMARK_SVG}</div>
    <p class="cover-doc-label">Media kit</p>
  </div>
  <p class="cover-eyebrow">Wash Junkie</p>
  <h1 class="cover-title">The operating system for laundry businesses.</h1>
  <p class="cover-sub">A partnership- and investor-ready overview of the company, the brand, the product and how we grow with laundry operators.</p>
  <div class="cover-meta">
    <div><span>Document</span><strong>Media kit</strong></div>
    <div><span>Version</span><strong>1.0 · ${year}</strong></div>
    <div><span>Company</span><strong>${SITE.company.legalName}</strong></div>
  </div>
  <p class="cover-foot">
    Facts in this kit match washjunkie.com and the design system. Brand
    reproduction rules defer to the full Brand Guide. Agent earning rates are
    shown live in the Agent Console and are intentionally omitted here.
  </p>
</section>

<section class="contents" id="contents">
  <h1 class="section-title">Contents</h1>
  <p class="contents-lede">Eight sections. Read in order for a full briefing, or jump to Brand identity and Contact when you only need assets and channels.</p>
  <ol class="toc">${toc}</ol>
</section>

${aboutSection()}
${brandSection()}
${productSection()}
${audienceSection()}
${agentsSection()}
${valueSection()}
${partnersSection()}
${contactSection()}

</body>
</html>`;
}

/* ------------------------------------------------------------------ *
 * Render (same Chrome watch pattern as pdf/build.mjs)
 * ------------------------------------------------------------------ */

const CHROME = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
].find((p) => existsSync(p));

mkdirSync(DIST, { recursive: true });
const htmlPath = join(DIST, 'media-kit.html');
writeFileSync(htmlPath, await buildHtml());
console.log(`  ✓ ${htmlPath}`);

if (process.argv.includes('--html')) {
  console.log('\n  --html given; stopping before the PDF.\n');
  process.exit(0);
}

if (!CHROME) {
  console.error('\n  ✗ No Chromium-family browser found. The HTML is written - open it and print to PDF.\n');
  process.exit(1);
}

const pdfPath = join(DIST, 'wash-junkie-media-kit.pdf');
/* Unique profile each run - Chrome can leave the last one mid-write, and
   rmSync then fails with ENOTEMPTY on a cold rebuild. */
const profile = join(DIST, `.chrome-profile-media-kit-${process.pid}`);

const child = spawn(
  CHROME,
  [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-networking',
    '--no-pdf-header-footer',
    '--virtual-time-budget=20000',
    `--print-to-pdf=${pdfPath}`,
    `file://${htmlPath}`,
  ],
  { stdio: ['ignore', 'ignore', 'ignore'] }
);

const sleepSync = (ms) => {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
};

const DEADLINE = 240_000;
const t0 = Date.now();
let last = -1;
let stable = 0;
for (;;) {
  sleepSync(500);
  const size = existsSync(pdfPath) ? statSync(pdfPath).size : -1;
  if (size > 0 && size === last) {
    if (++stable >= 2) break;
  } else {
    stable = 0;
  }
  last = size;
  if (Date.now() - t0 > DEADLINE) {
    child.kill('SIGKILL');
    throw new Error(`Chrome did not produce a PDF within ${DEADLINE / 1000}s`);
  }
}
child.kill('SIGKILL');
try {
  rmSync(profile, { recursive: true, force: true });
} catch {
  /* Best-effort cleanup; leftover profiles are gitignored under dist/. */
}

const bytes = readFileSync(pdfPath).length;
console.log(`  ✓ ${pdfPath}  ${(bytes / 1024 / 1024).toFixed(2)} MB`);
console.log();
