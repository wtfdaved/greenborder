#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════
   Dispensary page builder — `npm run build:dispensaries`

   Why this exists
   ───────────────
   The directory on the home page is rendered in the browser from
   data/dispensaries.js. That is fine for a visitor and invisible to a
   crawler: of the 43 shops in the dataset, exactly three had a URL
   Google could index (astro-buds, mango-cannabis, old-gods). Search
   "Dark Matter Sunland Park" and there was nothing of ours to return.

   So every dispensary gets a real, static, crawlable page here, built
   from the same single source of truth. Nothing is hand-maintained:
   edit data/dispensaries.js and re-run this.

   Output
   ───────
     dispensaries/index.html                 — static directory hub
     dispensaries/<name>-<city>.html         — one page per shop

   The three hand-built pages keep their existing URLs (they have
   inbound links and history). This builder links to them rather than
   generating a competing duplicate.

   Workflow — the chrome and the cache-busting hashes are owned by
   other tools, so always run the full chain:

     npm run build:pages

   ═══════════════════════════════════════════════════════════════════ */

import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ORIGIN = 'https://greenborder.org';
const OUT_DIR = 'dispensaries';

// ── Load the canonical data ────────────────────────────────────────
// data/dispensaries.js is a browser file that assigns window.DISPENSARIES.
global.window = global.window || {};
require('../data/dispensaries.js');
const ALL = global.window.DISPENSARIES;

if (!Array.isArray(ALL) || !ALL.length) {
  console.error('✖ data/dispensaries.js produced no window.DISPENSARIES');
  process.exit(1);
}

// Which listings have state sales data, and the dashboard link for
// each, from the shared directory-sales key.
const ShopSales = require('../data/shop-sales-links.js');

// Paid sponsors (data/sponsors.js). Town pages list them first.
require('../data/sponsors.js');
const SPONSORS = new Set(global.window.TGB_SPONSORS || []);

// Texas-licensed medical dispensaries in El Paso (data/texas-medical.js).
// Never mixed into ALL: New Mexico counts and sales must not include them.
require('../data/texas-medical.js');
const TEXAS_MEDICAL = global.window.TEXAS_MEDICAL;

// ── State sales, for the town pages ────────────────────────────────
// Read from data.html the same way tests/sales-stats.test.mjs does, so
// the town pages and the dashboard can never show two different
// figures. Months the state says may still go up (MAY_CHANGE in
// js/sales-dashboard.js) are left out: town pages quote the newest
// month the state treats as complete, and the year to date through it.
const SalesStats = require('../js/sales-stats.js');
const SALES = (() => {
  const html = readFileSync('data.html', 'utf8');
  const block = html.split('const rawData = [')[1].split('\n    ];')[0];
  const rows = [...block.matchAll(/\{[^}]*\}/g)].map((m) => {
    const o = {};
    for (const p of m[0].matchAll(/'(\w+)':\s*(?:'((?:[^'\\]|\\.)*)'|([-\d.]+))/g))
      o[p[1]] = p[2] !== undefined ? p[2].replace(/\\'/g, "'") : parseFloat(p[3]);
    return o;
  });
  const monthKeys = JSON.parse(html.match(/const monthKeys = (\[[^\]]*\]);/)[1].replace(/'/g, '"'));
  const dash = readFileSync('js/sales-dashboard.js', 'utf8');
  const mayChange = JSON.parse(dash.match(/const MAY_CHANGE = (\[[^\]]*\]);/)[1].replace(/'/g, '"'));
  const M = SalesStats.build(rows, monthKeys);
  const finalKeys = monthKeys.filter((k) => !mayChange.includes(k));
  const latest = finalKeys.at(-1);
  const year = latest.slice(0, 4);
  const ytdKeys = finalKeys.filter((k) => k.startsWith(year + '-'));
  const lastYearKeys = ytdKeys.map((k) => String(Number(year) - 1) + k.slice(4)).filter((k) => monthKeys.includes(k));
  return { M, latest, year, ytdKeys, lastYearKeys, mayChange };
})();

const money = (n) =>
  n >= 1e6 ? `$${(n / 1e6).toFixed(1)} million` : `$${Math.round(n / 1000).toLocaleString('en-US')},000`;
const pct = (n) => `${Math.round(n * 100)}%`;

// One town's figures: its total for the newest complete month, its
// year to date, the same months last year, and its listings ranked by
// year-to-date sales (every state name linked to a listing is summed,
// so a renamed shop keeps its history).
const townSales = (cityName) => {
  const { M, latest, ytdKeys, lastYearKeys } = SALES;
  const townIn = (k) => M.townsFor(k).find((t) => t.city === cityName) || { total: 0 };
  const ytd = ytdKeys.reduce((a, k) => a + townIn(k).total, 0);
  const lastYear =
    lastYearKeys.length === ytdKeys.length ? lastYearKeys.reduce((a, k) => a + townIn(k).total, 0) : null;
  const border = ytdKeys.reduce((a, k) => a + M.month(k).total, 0);
  const byId = {};
  for (const k of ytdKeys)
    for (const s of M.shopsFor(k, cityName)) {
      const id = ShopSales.idFor(s.name);
      if (id) byId[id] = (byId[id] || 0) + s.total;
    }
  return {
    month: townIn(latest).total,
    ytd,
    lastYear,
    share: border ? ytd / border : 0,
    ranked: Object.entries(byId).sort((a, b) => b[1] - a[1]),
  };
};

// ── Pages that already exist by hand, keyed by dispensary id ───────
const LEGACY = {
  custom_1772668487748: '/astro-buds.html',
  sp2: '/mango-cannabis.html',
  sp6: '/old-gods.html',
};

// ── What each border town is, and how far it actually is ───────────
// Drive times are approximate and written as approximate; they are the
// single most searched thing about these shops ("how far is X from
// El Paso") and the reason this site exists.
const CITIES = {
  'Sunland Park': {
    slug: 'sunland-park',
    geo: { lat: '31.7968', lon: '-106.5797' },
    drive: 'about 15 minutes from downtown El Paso',
    driveShort: '~15 min from downtown El Paso',
    blurb:
      'Sunland Park sits directly against El Paso&rsquo;s west side, which is why it holds more licensed dispensaries than any other town on the border. From I-10 and Sunland Park Drive you are across the state line in a few minutes, and the McNutt Road and Appaloosa Drive corridors hold most of the shops.',
  },
  'Santa Teresa': {
    slug: 'santa-teresa',
    geo: { lat: '31.8479', lon: '-106.6883' },
    drive: 'about 20 minutes from west El Paso',
    driveShort: '~20 min from west El Paso',
    blurb:
      'Santa Teresa is the quieter stretch of the New Mexico line north-west of El Paso, reached by NM-136 or Artcraft Road. Fewer shops, shorter lines, and an easy run from the Upper Valley and the Westside.',
  },
  Chaparral: {
    slug: 'chaparral',
    geo: { lat: '32.0409', lon: '-106.4028' },
    drive: 'about 30 minutes from northeast El Paso',
    driveShort: '~30 min from northeast El Paso',
    blurb:
      'Chaparral is the closest New Mexico cannabis town to northeast El Paso and Fort Bliss, straight up Dyer Street and Highway 213. It has grown into a genuine dispensary cluster with some of the sharpest pricing on the border.',
  },
  Anthony: {
    slug: 'anthony',
    geo: { lat: '32.0034', lon: '-106.6053' },
    drive: 'about 25 minutes north of El Paso on I-10',
    driveShort: '~25 min north on I-10',
    blurb:
      'Anthony, New Mexico sits right on I-10 at the Texas line, which makes it the natural stop for anyone driving up from El Paso toward Las Cruces.',
  },
};

// ── Helpers ────────────────────────────────────────────────────────
const esc = (s = '') =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// JSON-LD is escaped separately: it lives inside a <script> block where
// HTML entities are not decoded, so only the tag-closing sequence and
// the quotes JSON already handles matter.
const jsonld = (obj) =>
  JSON.stringify(obj, null, 2).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

// Slugs carry the town as well as the name. Two shops share the name
// "Astro Buds" across two towns, and "<name>-<city>" is both unique and
// the phrase people actually search.
const slugFor = (d) => `${slugify(d.name)}-${CITIES[d.city].slug}`;

// Where this dispensary lives on the site — legacy URL if it has one.
const urlFor = (d) => LEGACY[d.id] || `/${OUT_DIR}/${slugFor(d)}.html`;

// Each border town has its own page: /dispensaries/<town>-nm.html
const townFile = (cityName) => `${CITIES[cityName].slug}-nm.html`;
const townUrl = (cityName) => `/${OUT_DIR}/${townFile(cityName)}`;
const hasDriveThru = (d) => (d.tags || []).some((t) => /drive.?thru/i.test(t));

// Tags arrive as "🔥 Favorite" — the emoji is decoration, the words are
// the content.
const tagText = (t) => t.replace(/^[^\p{L}]+/u, '').trim();

const offerings = (d) => {
  const out = [];
  if (d.hasAdultUse) out.push('recreational (21+)');
  if (d.hasMedical) out.push('medical');
  if (d.hasConsumption) out.push('on-site consumption lounge');
  return out;
};

const andList = (items) =>
  items.length < 2 ? items[0] || '' : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;

const phoneDigits = (p = '') => p.replace(/[^\d]/g, '');

const cityAddress = (d) =>
  /,\s*NM/i.test(d.address) ? d.address : `${d.address}, ${d.city}, NM${d.zipCode ? ' ' + d.zipCode : ''}`;

// First sentence of the operator's own copy, used for meta descriptions
// where the full paragraph would be truncated mid-word by Google.
// Star ratings are Google Maps figures, copied by hand with the day they
// were read (ratingSource / ratingChecked in data/dispensaries.js). They
// are shown with that source and date, and never put in Store markup:
// Google doesn't allow a page to mark up ratings taken from another site.
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const ratingDate = (d) => {
  const [y, m, day] = (d.ratingChecked || '').split('-').map(Number);
  return y ? `${MONTHS[m - 1]} ${day}, ${y}` : '';
};
const stars = (d) => Number(d.rating).toFixed(1);

const firstSentence = (text, max = 150) => {
  const clean = String(text).replace(/\s+/g, ' ').trim();
  const cut = clean.slice(0, max);
  const stop = cut.lastIndexOf('. ');
  if (stop > 60) return cut.slice(0, stop + 1);
  return (clean.length > max ? cut.replace(/\s+\S*$/, '') + '…' : clean);
};


// ── Store hours ────────────────────────────────────────────────────
// data/dispensaries.js holds hours copied from each shop's own site
// (mon..sun → "7:00 AM-11:00 PM"). Shown grouped ("Mon–Sat …"), with
// the day they were read, and given to search engines as
// openingHoursSpecification.
const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const DAY_SHORT = { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' };
const DAY_SCHEMA = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' };
const prettyHours = (v) => v.replace(/12:00 AM$/, 'midnight').replace(/:00 /g, ' ').replace('-', '–');
const hoursGroups = (h) => {
  const out = [];
  for (const day of DAYS) {
    const last = out.at(-1);
    if (last && last.value === h[day]) last.to = day;
    else out.push({ from: day, to: day, value: h[day] });
  }
  if (out.length === 1) return [`Every day ${prettyHours(out[0].value)}`];
  return out.map((g) => `${DAY_SHORT[g.from]}${g.to !== g.from ? '–' + DAY_SHORT[g.to] : ''} ${prettyHours(g.value)}`);
};
const to24 = (t, closing) => {
  const m = t.trim().match(/^(\d{1,2}):(\d{2}) (AM|PM)$/);
  let hh = Number(m[1]) % 12 + (m[3] === 'PM' ? 12 : 0);
  if (closing && hh === 0 && m[2] === '00') return '23:59';
  return `${String(hh).padStart(2, '0')}:${m[2]}`;
};
const openingHours = (h) =>
  DAYS.filter((day) => h[day] && h[day] !== 'Closed').map((day) => {
    if (h[day] === 'Open 24 hours') return { '@type': 'OpeningHoursSpecification', dayOfWeek: DAY_SCHEMA[day], opens: '00:00', closes: '23:59' };
    const [o, c] = h[day].split('-');
    return { '@type': 'OpeningHoursSpecification', dayOfWeek: DAY_SCHEMA[day], opens: to24(o, false), closes: to24(c, true) };
  });
const opensUntilMidnight = (d) => d.hours && DAYS.some((day) => /12:00 AM$|24 hours/.test(d.hours[day] || ''));
const checkedOn = (d) =>
  new Date(d.hoursChecked + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

// ── Shared <head> ──────────────────────────────────────────────────
const head = ({ title, description, path, keywords, structured, place, geo, region = 'US-NM', lang = 'en', alternates = null }) => `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <!-- Brand palette tokens — single source of truth for site color -->
  <link rel="stylesheet" href="/css/brand.css" />
  <title>${esc(title)}</title>

  <!-- SEO Meta Tags -->
  <meta name="description" content="${esc(description)}" />
  <meta name="keywords" content="${esc(keywords)}" />
  <meta name="author" content="The Green Border" />
  <meta name="robots" content="index, follow, max-image-preview:large" />
  <link rel="canonical" href="${ORIGIN}${path}" />
${alternates ? `  <link rel="alternate" hreflang="en" href="${ORIGIN}${alternates.en}" />
  <link rel="alternate" hreflang="es" href="${ORIGIN}${alternates.es}" />
  <link rel="alternate" hreflang="x-default" href="${ORIGIN}${alternates.en}" />
` : ''}  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="/icons/icon-180.png" />
  <link rel="manifest" href="/site.webmanifest" />

  <!-- Local search signals — this site is about one metro and one border -->
  <meta name="geo.region" content="${region}" />
  <meta name="geo.placename" content="${esc(place)}" />
  <meta name="geo.position" content="${geo.lat};${geo.lon}" />
  <meta name="ICBM" content="${geo.lat}, ${geo.lon}" />

  <!-- Open Graph / Social -->
  <meta property="og:type" content="website" />
  <meta property="og:url" content="${ORIGIN}${path}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:image" content="${ORIGIN}/og-image.jpg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="The Green Border — El Paso and Sunland Park cannabis guide" />
  <meta property="og:site_name" content="The Green Border" />
  <meta property="og:locale" content="${lang === 'es' ? 'es_US' : 'en_US'}" />

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${ORIGIN}/og-image.jpg" />

  <meta http-equiv="content-language" content="${lang === 'es' ? 'es-US' : 'en-US'}" />
  <meta name="theme-color" content="#171a44" />

  <!-- JSON-LD Structured Data -->
${structured.map((s) => `  <script type="application/ld+json">\n${jsonld(s)}\n  </script>`).join('\n\n')}


  <!-- Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@700;800;900&family=Instrument+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap" rel="stylesheet" />

  <!-- Theme. brand.css holds the tokens; liquid-glass.css paints the cream
       canvas and the shared header/footer chrome; longform.css is the
       reading experience shared with the guides. -->
  <link rel="stylesheet" href="/css/liquid-glass.css" />
  <link rel="stylesheet" href="/css/longform.css" />
  <script src="/js/liquid-glass.js" defer></script>
</head>

<body>

<a class="skip-link" href="#main-content">Skip to content</a>

<!-- BEGIN:header -->
<!-- END:header -->
`;

const tail = `
<!-- BEGIN:footer -->
<!-- END:footer -->

</body>
</html>
`;

// ── Per-dispensary page ────────────────────────────────────────────
const dispensaryPage = (d, siblings) => {
  const city = CITIES[d.city];
  const path = `/${OUT_DIR}/${slugFor(d)}.html`;
  const offers = offerings(d);
  const address = cityAddress(d);
  const title = `${d.name} — ${d.city}, NM Dispensary Near El Paso`;
  const description = d.closed
    ? `${d.name} at ${address} has closed. See the open dispensaries nearby in ${d.city}, ${city.drive}.`
    : `${d.name} is a licensed ${offers[0] || 'cannabis'} dispensary at ${address}, ${city.drive}. ${d.hours ? 'Hours, address' : 'Address'}, phone, offerings and what to expect.`;
  const keywords = [
    d.name,
    ...(d.formerly ? [d.formerly, `${d.formerly} ${d.city}`] : []),
    `${d.name} ${d.city}`,
    `${d.name} dispensary`,
    `${d.city} dispensary`,
    'dispensary near El Paso',
    'weed near El Paso',
    'cannabis near El Paso',
    'El Paso cannabis',
    `${d.city} NM cannabis`,
  ].join(', ');

  const faqs = [
    {
      q: `Where is ${d.name} located?`,
      a: `${d.name} is at ${address}${d.phone ? `. You can reach the shop at ${d.phone}` : ''}.`,
    },
    ...(d.hours && !d.closed
      ? [
          {
            q: `What are ${d.name}'s hours?`,
            a: `${d.name}'s own website lists these hours: ${hoursGroups(d.hours).join('; ')}.${d.hoursNote ? ' ' + d.hoursNote : ''} Holiday hours can differ, so call ahead before a late drive.`,
          },
        ]
      : []),
    {
      q: `How far is ${d.name} from El Paso?`,
      a: `${d.city}, New Mexico is ${city.drive}, so the drive to ${d.name} is a short one. There is no border crossing and no checkpoint between El Paso and ${d.city} — you are simply crossing the Texas–New Mexico state line.`,
    },
    {
      q: `Can Texas residents buy cannabis at ${d.name}?`,
      a: `Yes. New Mexico's adult-use law lets any adult 21 or older buy recreational cannabis with a valid government ID, including a Texas driver's license. What is not legal is carrying that cannabis back across the state line into Texas — possession is still a criminal offense there, and the products must be consumed in New Mexico.`,
    },
    {
      q: `What does ${d.name} offer?`,
      a: `${d.name} is licensed for ${andList(offers)}${d.hasConsumption ? ', which means you can legally consume on the premises rather than in your car or hotel' : ''}. ${d.rating ? `On Google Maps it had a ${stars(d)}-star rating from ${d.reviewCount.toLocaleString()} reviews when we checked on ${ratingDate(d)}.` : ''}`.trim(),
    },
  ];

  const store = {
    '@context': 'https://schema.org',
    '@type': 'Store',
    additionalType: 'https://en.wikipedia.org/wiki/Cannabis_shop',
    '@id': `${ORIGIN}${path}#store`,
    name: d.name,
    description: firstSentence(d.description, 300),
    url: `${ORIGIN}${path}`,
    image: `${ORIGIN}/og-image.jpg`,
    priceRange: '$$',
    address: {
      '@type': 'PostalAddress',
      streetAddress: d.address.replace(/,\s*(Sunland Park|Santa Teresa|Chaparral|Anthony).*$/i, ''),
      addressLocality: d.city,
      addressRegion: 'NM',
      ...(d.zipCode ? { postalCode: d.zipCode } : {}),
      addressCountry: 'US',
    },
    areaServed: [
      { '@type': 'City', name: 'El Paso', address: { '@type': 'PostalAddress', addressRegion: 'TX', addressCountry: 'US' } },
      { '@type': 'City', name: d.city, address: { '@type': 'PostalAddress', addressRegion: 'NM', addressCountry: 'US' } },
    ],
    ...(d.phone ? { telephone: d.phone } : {}),
    ...(d.website ? { sameAs: [d.website.split('?')[0]] } : {}),
    ...(d.hours && !d.closed ? { openingHoursSpecification: openingHours(d.hours) } : {}),
  };

  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Dispensaries Near El Paso', item: `${ORIGIN}/${OUT_DIR}/` },
      { '@type': 'ListItem', position: 3, name: `${d.city}, NM`, item: `${ORIGIN}${townUrl(d.city)}` },
      { '@type': 'ListItem', position: 4, name: d.name, item: `${ORIGIN}${path}` },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  const others = siblings.filter((s) => s.id !== d.id && !s.closed).slice(0, 6);

  return (
    head({
      title,
      description,
      path,
      keywords,
      structured: [store, breadcrumbs, faqSchema],
      place: `${d.city}, New Mexico`,
      geo: city.geo,
    }) +
    `
<main class="article-container" id="main-content" tabindex="-1">
  <article>
    <nav class="breadcrumb-nav" aria-label="Breadcrumb">
      <a href="/">Home</a>
      <span class="sep">›</span>
      <a href="/${OUT_DIR}/">Dispensaries Near El Paso</a>
      <span class="sep">›</span>
      <a href="${townUrl(d.city)}">${esc(d.city)}</a>
      <span class="sep">›</span>
      <span>${esc(d.name)}</span>
    </nav>

    <div class="article-header">
      <h1 class="article-title">${esc(d.icon || '')} ${esc(d.name)} — ${esc(d.city)}, NM Dispensary Near El Paso</h1>
      <div class="article-meta">
        <div class="article-meta-item">📍 ${esc(address)}</div>
        ${d.phone ? `<div class="article-meta-item">📞 <a href="tel:+1${phoneDigits(d.phone)}">${esc(d.phone)}</a></div>` : ''}
        ${d.rating ? `<div class="article-meta-item">⭐ ${stars(d)} on Google (${d.reviewCount.toLocaleString()} reviews)</div>` : ''}
        <div class="article-meta-item">🚗 ${esc(city.driveShort)}</div>
      </div>
      <div class="article-tags">
        ${(d.tags || []).slice(0, 6).map((t) => `<span class="article-tag">${esc(tagText(t))}</span>`).join('\n        ')}
      </div>
    </div>

    <div class="article-content">
      ${d.closed ? `<p><strong>This shop has closed.</strong> ${esc(d.name)} at ${esc(address)} is no longer open. The open shops nearby are listed below.</p>
      ` : ''}<p><strong>${esc(d.name)}</strong> is a licensed New Mexico cannabis dispensary in ${esc(d.city)}, ${esc(city.drive)}. It is licensed for ${esc(andList(offers))}${d.hasConsumption ? ' — one of the few shops on the border where you can legally consume on site' : ''}. If you are searching for weed near El Paso, this is one of the closest legal options to the 915.</p>${d.formerly ? `
      <p>${esc(d.name)} was formerly called ${esc(d.formerly)}.</p>` : ''}

      <h2 id="quick-facts">${esc(d.name)} at a Glance</h2>
      <table class="measurements-table">
        <tbody>
          ${d.closed ? '<tr><td><strong>Status</strong></td><td>Closed</td></tr>' : ''}
          <tr><td><strong>Address</strong></td><td>${esc(address)}</td></tr>
          ${d.phone ? `<tr><td><strong>Phone</strong></td><td><a href="tel:+1${phoneDigits(d.phone)}">${esc(d.phone)}</a></td></tr>` : ''}
          ${d.hours && !d.closed ? `<tr><td><strong>Hours</strong></td><td>${hoursGroups(d.hours).map(esc).join('<br />')}${d.hoursNote ? `<br /><small>${esc(d.hoursNote)}</small>` : ''}<br /><small>From <a href="${esc(d.hoursSource)}" target="_blank" rel="noopener nofollow">the shop's own site</a>, checked ${esc(checkedOn(d))}. Holiday hours can differ.</small></td></tr>` : ''}
          <tr><td><strong>Town</strong></td><td>${esc(d.city)}, New Mexico</td></tr>
          <tr><td><strong>Drive from El Paso</strong></td><td>${esc(city.drive)}</td></tr>
          <tr><td><strong>Recreational (21+)</strong></td><td>${d.hasAdultUse ? 'Yes' : 'No'}</td></tr>
          <tr><td><strong>Medical</strong></td><td>${d.hasMedical ? 'Yes' : 'No'}</td></tr>
          <tr><td><strong>Consumption lounge</strong></td><td>${d.hasConsumption ? 'Yes' : 'No'}</td></tr>
          ${d.rating ? `<tr><td><strong>Google rating</strong></td><td>${stars(d)} ★ from ${d.reviewCount.toLocaleString()} reviews (checked ${ratingDate(d)})</td></tr>` : ''}
          ${d.website ? `<tr><td><strong>Website</strong></td><td><a href="${esc(d.website)}" target="_blank" rel="noopener nofollow">Visit ${esc(d.name)} →</a></td></tr>` : ''}${d.menu && !d.closed ? `
          <tr><td><strong>Menu</strong></td><td><a href="${esc(d.menu)}" target="_blank" rel="noopener nofollow">See today's menu →</a><br /><small>The menu the shop's own website links to.</small></td></tr>` : ''}
          ${ShopSales.hasSales(d.id) ? `<tr><td><strong>Monthly sales</strong></td><td><a href="${esc(ShopSales.salesUrl(d.id))}">Month-by-month sales reported to New Mexico →</a></td></tr>` : ''}
        </tbody>
      </table>

      <h2 id="about">About ${esc(d.name)}</h2>
      <p>${esc(d.description)}</p>

      ${
        (d.tags || []).length
          ? `<h2 id="known-for">What ${esc(d.name)} Is Known For</h2>
      <ul>
        ${(d.tags || []).map((t) => `<li>${esc(tagText(t))}</li>`).join('\n        ')}
      </ul>`
          : ''
      }

      <h2 id="getting-there">Getting There From El Paso</h2>
      <p>${city.blurb}</p>
      <div class="warning-box">
        <h3>Before you drive over</h3>
        <p>Bring a valid government photo ID — a Texas license is fine, and you must be 21 or older. New Mexico lets adults buy up to 2 ounces of flower, 16 grams of concentrate and 800 milligrams of edibles at a time (<a href="/how-much-can-i-buy.html">work out your total</a>). Cannabis bought in New Mexico has to stay in New Mexico: <a href="/articles/can-you-bring-weed-back-to-texas-from-new-mexico.html">carrying it back across the state line into Texas</a> is still a criminal offense, and driving under the influence is illegal in both states. Most border shops take cash or debit; card acceptance varies.</p>
      </div>

      <h2 id="faq">${esc(d.name)} — Frequently Asked Questions</h2>
      <div class="faq-section">
        ${faqs
          .map(
            (f) => `<div class="faq-item">
          <h3>${esc(f.q)}</h3>
          <p>${esc(f.a)}</p>
        </div>`
          )
          .join('\n        ')}
      </div>

      ${
        others.length
          ? `<h2 id="nearby">Other Dispensaries in ${esc(d.city)}</h2>
      <ul>
        ${others
          .map(
            (o) =>
              `<li><a href="${urlFor(o)}">${esc(o.name)}</a> — ${esc(o.address)}${o.rating ? ` · ${stars(o)} ★ on Google` : ''}</li>`
          )
          .join('\n        ')}
      </ul>
      <p><a href="${townUrl(d.city)}">See all ${esc(d.city)} dispensaries →</a></p>`
          : ''
      }

      <h2 id="more">Keep Reading</h2>
      <ul>
        <li><a href="/el-paso-cannabis.html">Cannabis near El Paso: the complete border guide</a></li>
        <li><a href="/${OUT_DIR}/">Every dispensary near El Paso, town by town</a></li>
        <li><a href="/education/new-mexico-vs-texas-cannabis-laws-border-guide.html">New Mexico vs Texas cannabis laws</a></li>
        <li><a href="/articles/can-you-bring-weed-back-to-texas-from-new-mexico.html">Can you bring weed back to Texas from New Mexico?</a></li>
        <li><a href="/how-much-can-i-buy.html">How much can I buy? The New Mexico purchase limit calculator</a></li>
        <li><a href="/education/first-dispensary-visit-checklist-what-to-expect.html">Your first dispensary visit: what to expect</a></li>
      </ul>
    </div>
  </article>
</main>
` +
    tail
  );
};

// ── Texas medical dispensary (El Paso) ─────────────────────────────
// Texas Original on Sunland Park Drive. Different law, different buyer:
// only patients in the Compassionate Use Registry of Texas. So it gets
// its own page rather than the New Mexico shop template, and no sales,
// rating or "21+" wording. Facts about the program come from Texas DPS,
// the enrolled text of House Bill 46 and the Texas State Law Library;
// facts about the shop come from its own site. Each is linked in the
// Sources list with the day it was checked (rulesChecked / hoursChecked
// in data/texas-medical.js).
const TX = TEXAS_MEDICAL[0];
const txUrl = (t) => `/${OUT_DIR}/${t.slug}.html`;
const txAddress = (t) => `${t.street}, ${t.city}, ${t.state} ${t.zipCode}`;
// "Wed and Sat, 11 AM–6 PM" — the open days only.
const txHours = (t) => {
  const byTime = {};
  for (const day of DAYS) if (t.hours[day] !== 'Closed') (byTime[t.hours[day]] ||= []).push(DAY_SHORT[day]);
  return Object.entries(byTime)
    .map(([time, days]) => `${andList(days)}, ${prettyHours(time)}`)
    .join('; ');
};
const txOpenDays = (t) => andList(DAYS.filter((day) => t.hours[day] !== 'Closed').map((day) => DAY_SCHEMA[day] + 's'));
const longDate = (iso) =>
  new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

const TX_CONDITIONS = [
  'Amyotrophic lateral sclerosis (ALS)',
  'Autism',
  'Cancer',
  'Chronic pain (a condition that causes it)',
  "Crohn's disease or another inflammatory bowel disease",
  'Epilepsy',
  'An incurable neurodegenerative disease',
  'Multiple sclerosis',
  'Post-traumatic stress disorder (PTSD)',
  'A seizure disorder',
  'Spasticity',
  'A terminal illness, or a condition being treated with hospice or palliative care',
  'Traumatic brain injury',
];

const texasPage = (t) => {
  const path = txUrl(t);
  const address = txAddress(t);
  const checked = longDate(t.hoursChecked);
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
  const title = `${t.name} El Paso: Medical Dispensary on Sunland Park Dr`;
  const description = `${t.name} at ${t.street}, El Paso fills prescriptions for registered Texas medical patients only. Hours, how to order and pick up, who qualifies and how to get a prescription.`;
  const keywords = [
    `${t.name} El Paso`,
    `${t.name} Sunland Park Drive`,
    'El Paso medical marijuana dispensary',
    'medical cannabis El Paso',
    'Texas Compassionate Use Program El Paso',
    'TCUP El Paso',
    'medical marijuana card El Paso',
  ].join(', ');

  const faqs = [
    {
      q: `Can anyone 21 or older buy at ${t.name} in El Paso?`,
      a: `No. ${t.name} can only fill a prescription that a registered Texas doctor has entered in the Compassionate Use Registry of Texas. Shops open to any adult 21 or older are across the state line in New Mexico.`,
    },
    {
      q: `What are ${t.name}'s El Paso hours?`,
      a: `The company's store locator lists ${txOpenDays(t)}, ${prettyHours(t.hours.wed)}, and closed the other five days. We checked on ${checked}. Call ${t.phone} before you drive over, because hours at new locations can change.`,
    },
    {
      q: 'Do I need a Texas medical marijuana card?',
      a: "No. Texas doesn't issue one, and patients don't register with the state or pay it a fee. Your doctor's entry in the registry is what the dispensary looks up.",
    },
    {
      q: 'Can I use a New Mexico medical card here?',
      a: 'No. The prescription has to come from a doctor registered with the Texas program, and the patient has to be a permanent Texas resident.',
    },
    {
      q: 'Can children be patients?',
      a: 'Yes. The Texas Department of Public Safety says the law sets no age limit. Patients under 18 may need a legal guardian, whose name the doctor adds to the registry.',
    },
    {
      q: 'Does it sell flower to smoke?',
      a: 'No. Texas law leaves smoking out of medical use. A doctor can prescribe a product that is inhaled as a vapor when there is a medical need for it.',
    },
    {
      q: 'Does insurance cover it?',
      a: `${t.name} says no, because of cannabis's status under federal law.`,
    },
  ];

  const store = {
    '@context': 'https://schema.org',
    '@type': 'Store',
    additionalType: 'https://en.wikipedia.org/wiki/Cannabis_shop',
    '@id': `${ORIGIN}${path}#store`,
    name: `${t.name} (El Paso)`,
    description: 'Texas-licensed medical cannabis dispensary for patients in the Compassionate Use Registry of Texas.',
    url: `${ORIGIN}${path}`,
    image: `${ORIGIN}/og-image.jpg`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: t.street,
      addressLocality: t.city,
      addressRegion: t.state,
      postalCode: t.zipCode,
      addressCountry: 'US',
    },
    telephone: t.phone,
    sameAs: [t.menu],
    openingHoursSpecification: openingHours(t.hours),
  };
  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Dispensaries Near El Paso', item: `${ORIGIN}/${OUT_DIR}/` },
      { '@type': 'ListItem', position: 3, name: `${t.name}, El Paso`, item: `${ORIGIN}${path}` },
    ],
  };
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };

  const ext = (href, text) => `<a href="${esc(href)}" target="_blank" rel="noopener nofollow">${text}</a>`;
  const DPS = 'https://www.dps.texas.gov/section/compassionate-use-program';
  const HB46 = 'https://capitol.texas.gov/tlodocs/89R/billtext/pdf/HB00046F.pdf';
  const CURT = 'https://curt.dps.texas.gov/app/public/searchPhysician.xhtml';
  const FAQ = 'https://texasoriginal.com/faqs/';

  return (
    head({
      title,
      description,
      path,
      keywords,
      structured: [store, breadcrumbs, faqSchema],
      place: 'El Paso, Texas',
      geo: { lat: '31.7619', lon: '-106.4850' },
      region: 'US-TX',
    }) +
    `
<main class="article-container" id="main-content" tabindex="-1">
  <article>
    <nav class="breadcrumb-nav" aria-label="Breadcrumb">
      <a href="/">Home</a>
      <span class="sep">›</span>
      <a href="/${OUT_DIR}/">Dispensaries Near El Paso</a>
      <span class="sep">›</span>
      <span>${esc(t.name)}, El Paso</span>
    </nav>

    <div class="article-header">
      <h1 class="article-title">${esc(t.name)}: El Paso&rsquo;s Medical Cannabis Dispensary</h1>
      <div class="article-meta">
        <div class="article-meta-item">📍 ${esc(address)}</div>
        <div class="article-meta-item">🕐 ${esc(txHours(t))}</div>
        <div class="article-meta-item">📞 <a href="tel:+1${phoneDigits(t.phone)}">${esc(t.phone)}</a></div>
        <div class="article-meta-item">✅ Checked ${esc(checked)}</div>
      </div>
      <div class="article-tags">
        <span class="article-tag">Texas medical patients only</span>
        <span class="article-tag">Prescription required</span>
        <span class="article-tag">El Paso, TX</span>
      </div>
    </div>

    <div class="article-content">
      <p>${esc(t.name)} runs a medical cannabis dispensary on Sunland Park Drive, on the El Paso side of the state line. The company ${ext('https://www.globenewswire.com/news-release/2026/12/15/3422034/0/en/texas-original-opens-first-medical-cannabis-dispensaries-in-midland-and-el-paso-adds-north-austin-satellite.html', 'announced it on December 15, 2026')} as the first one in the city. It works like a pharmacy: a doctor prescribes, and the shop fills the prescription.</p>

      <div class="warning-box">
        <p><strong>Registered Texas patients only</strong></p>
        <p>You need a prescription in the Compassionate Use Registry of Texas to buy here. A Texas ID on its own isn&rsquo;t enough, and a New Mexico medical card doesn&rsquo;t count. If you aren&rsquo;t a patient, see the <a href="/${OUT_DIR}/">New Mexico shops open to adults 21 and older</a>.</p>
      </div>

      <div class="toc-box">
        <h2>On This Page</h2>
        <ol>
          <li><a href="#quick-facts">Address, hours and phone</a></li>
          <li><a href="#pickup">How to order and pick up</a></li>
          <li><a href="#products">What it sells</a></li>
          <li><a href="#qualify">Who qualifies in Texas</a></li>
          <li><a href="#prescription">How to get a prescription</a></li>
          <li><a href="#limits">What Texas law allows</a></li>
          <li><a href="#compare">Here or New Mexico?</a></li>
          <li><a href="#faq">Questions people ask</a></li>
        </ol>
      </div>

      <h2 id="quick-facts">Address, Hours and Phone</h2>
      <table class="measurements-table">
        <tbody>
          <tr><td><strong>Address</strong></td><td>${esc(address)}<br /><a href="${esc(directions)}" target="_blank" rel="noopener">Get directions →</a></td></tr>
          <tr><td><strong>Hours</strong></td><td>${hoursGroups(t.hours).map((h) => esc(h)).join('<br />')}<br /><small>From ${ext(t.hoursSource, 'the company&rsquo;s store locator')}, checked ${esc(checked)}. Holiday hours can differ.</small></td></tr>
          <tr><td><strong>Phone</strong></td><td><a href="tel:+1${phoneDigits(t.phone)}">${esc(t.phone)}</a><br /><small>One line for all of the company&rsquo;s Texas locations.</small></td></tr>
          <tr><td><strong>Who can buy</strong></td><td>Patients in the Compassionate Use Registry of Texas, and caregivers their doctor has added</td></tr>
          <tr><td><strong>Order ahead</strong></td><td>Online or by phone, with same-day pickup</td></tr>
          <tr><td><strong>Texas license</strong></td><td>No. ${esc(t.license)}, ${ext(`${DPS}/licensed-dispensaries`, 'listed as active by Texas DPS')}</td></tr>
          <tr><td><strong>Menu</strong></td><td>${ext(t.menu, 'See the El Paso menu →')}</td></tr>
        </tbody>
      </table>
      <p>The address is easy to mix up. Sunland Park <em>Drive</em> starts in El Paso and crosses into the town of Sunland Park, New Mexico. This shop is on the Texas side.</p>

      <h2 id="pickup">How to Order and Pick Up</h2>
      <ol>
        <li><strong>Get your prescription entered.</strong> Your doctor puts it in the state registry. There is no card to carry.</li>
        <li><strong>Order online or call ${esc(t.phone)}.</strong> Same-day orders have to be in by 5 PM, and the shop suggests ordering about an hour before you come.</li>
        <li><strong>Bring a valid ID.</strong> The state says the shop looks you up by last name, date of birth and the last five digits of your Social Security number.</li>
        <li><strong>Pay and pick up.</strong> If you miss a same-day pickup, the order is held for 7 days.</li>
      </ol>
      <p>${esc(t.name)}&rsquo;s store directory marks El Paso as same-day, but its FAQ page hadn&rsquo;t added El Paso to the same-day list when we checked. Confirm the pickup time when you order.</p>

      <h3>Someone else picking up</h3>
      <p>A caregiver can collect an order if your doctor has added them to your registry entry and they show a valid ID.</p>

      <h3>Paying</h3>
      <p>The company takes debit cards, online bank payment, Aeropay and cash. It stopped taking checks and money orders on January 1, 2027. All sales are final, and it asks you to report a product problem within 7 days. It lists 20% off a first order, and 20% off for first responders and veterans with ID.</p>

      <h3>Delivery</h3>
      <p>${esc(t.name)} advertises free home delivery across Texas on orders of $200 or more. Its site doesn&rsquo;t say which days it delivers in El Paso, so ask when you order. A patient or listed caregiver has to be home with ID.</p>

      <h2 id="products">What It Sells</h2>
      <p>The El Paso menu is split into these groups:</p>
      <ul>
        <li><strong>Edibles:</strong> gummies, chocolates and drinks</li>
        <li><strong>Tinctures:</strong> drops taken by mouth</li>
        <li><strong>Concentrates:</strong> including oil in an oral syringe</li>
        <li><strong>Vaporizers:</strong> only when your doctor has prescribed something you inhale</li>
        <li><strong>Topicals:</strong> products for the skin</li>
      </ul>
      <p>There is no flower to smoke. We don&rsquo;t list products or prices because they change, so check ${ext(t.menu, 'the shop&rsquo;s own menu')}. What you can buy, and how much, depends on your prescription.</p>

      <h2 id="qualify">Who Qualifies in Texas</h2>
      <p>The program is called the Texas Compassionate Use Program. The Department of Public Safety (DPS) runs it. You can be a patient if all three are true:</p>
      <ul>
        <li>You are a permanent Texas resident.</li>
        <li>A doctor registered with the program diagnoses you with a condition on the state&rsquo;s list.</li>
        <li>That doctor decides the possible benefit makes the risk reasonable for you.</li>
      </ul>
      <h3>The state&rsquo;s list of conditions</h3>
      <ul>
        ${TX_CONDITIONS.map((c) => `<li>${esc(c)}</li>`).join('\n        ')}
      </ul>
      <p>Chronic pain, traumatic brain injury, inflammatory bowel disease, and terminal illness or hospice care are newer. They were added by ${ext(HB46, 'House Bill 46')}, which took effect September 1, 2025, so older articles leave them out. State health rules spell out which neurodegenerative diseases count, and the law also covers conditions approved for a state research program.</p>

      <h2 id="prescription">How to Get a Prescription</h2>
      <ol>
        <li><strong>Find a registered doctor.</strong> Only doctors registered with the program can prescribe. Search by area on ${ext(CURT, 'the state&rsquo;s physician lookup')}. It only shows doctors who agreed to be listed, so you can also ask your own.</li>
        <li><strong>Have the appointment.</strong> It can be by video. The doctor goes over your history and decides whether you qualify.</li>
        <li><strong>The doctor enters the prescription.</strong> It goes straight into the registry, and any licensed Texas dispensary can then fill it.</li>
      </ol>
      <h3>What it costs</h3>
      <ul>
        <li><strong>The state:</strong> nothing. There is no patient fee and no sign-up. Be wary of any site that charges for a &ldquo;Texas medical marijuana card,&rdquo; because Texas doesn&rsquo;t issue one.</li>
        <li><strong>The doctor:</strong> it varies. ${ext('https://texasoriginal.com/mmj-prescription/', 'The telemedicine clinics on Texas Original&rsquo;s site')} listed $49 to $150 for a 12-month prescription when we checked. You don&rsquo;t have to use one of them.</li>
        <li><strong>The medicine:</strong> you pay for it yourself. ${esc(t.name)} says insurance doesn&rsquo;t cover it.</li>
      </ul>

      <h2 id="limits">What Texas Law Allows</h2>
      <p>Texas changed these limits on September 1, 2025. The old rule, 1% THC by weight, is gone.</p>
      <table class="measurements-table">
        <tbody>
          <tr><td><strong>THC per dose</strong></td><td>Up to 10 milligrams in each dosage unit</td></tr>
          <tr><td><strong>THC per package</strong></td><td>Up to 1 gram (1,000 milligrams)</td></tr>
          <tr><td><strong>Length of a prescription</strong></td><td>A 90-day supply, with up to four refills of 90 days each</td></tr>
          <tr><td><strong>Smoking</strong></td><td>Not allowed</td></tr>
          <tr><td><strong>Vapor or aerosol</strong></td><td>Allowed when the doctor finds a medical need and prescribes it that way</td></tr>
          <tr><td><strong>Growing your own</strong></td><td>Not allowed</td></tr>
        </tbody>
      </table>
      <p>DPS says patients and their legal guardians are exempt from Texas marijuana possession laws for low-THC cannabis that was validly prescribed and came from a licensed Texas dispensary. Keep your prescription details with you.</p>
      <div class="warning-box">
        <h3>The exemption stops at the state line</h3>
        <p>It covers what you buy from a licensed Texas dispensary, inside Texas. It doesn&rsquo;t cover anything bought at a New Mexico shop, even if you are a registered patient: <a href="/articles/can-you-bring-weed-back-to-texas-from-new-mexico.html">bringing that back to El Paso</a> is still a crime. ${esc(t.name)} also advises against leaving Texas with your medicine, because of federal law.</p>
      </div>

      <h2 id="compare">Here or New Mexico?</h2>
      <table class="measurements-table">
        <thead>
          <tr><th><span class="sr-only">Topic</span></th><th>${esc(t.name)}, El Paso</th><th>New Mexico shops</th></tr>
        </thead>
        <tbody>
          <tr><td><strong>Who can buy</strong></td><td>Registered Texas patients</td><td>Any adult 21 or older with a valid ID</td></tr>
          <tr><td><strong>Prescription</strong></td><td>Required</td><td>Not needed</td></tr>
          <tr><td><strong>Flower to smoke</strong></td><td>No</td><td>Yes</td></tr>
          <tr><td><strong>THC limit</strong></td><td>10 mg a dose, 1 gram a package</td><td><a href="/how-much-can-i-buy.html">Limits on how much you buy at once</a></td></tr>
          <tr><td><strong>Take it home to El Paso</strong></td><td>Yes, with your prescription</td><td>No, it has to stay in New Mexico</td></tr>
        </tbody>
      </table>

      <h2 id="others">Other Texas Dispensaries That Serve El Paso</h2>
      <p>DPS lists three active dispensing organizations in Texas: ${esc(t.name)}, goodblend and Fluent. When we checked on ${esc(longDate(t.rulesChecked))}, neither ${ext('https://tx.goodblend.com/delivery', 'goodblend')} nor ${ext('https://getfluent.com/dispensaries/texas/', 'Fluent')} listed an El Paso location. Both offer delivery in parts of Texas, but their sites don&rsquo;t say whether that includes El Paso, so call them to ask. The state is adding 12 more licenses, and none of those companies was on the active list yet.</p>

      <h2 id="next">What Could Change in 2027</h2>
      <p>State Rep. Joe Moody of El Paso filed ${ext('https://www.texaspolicyresearch.com/hb-1542-would-rebuild-texass-medical-cannabis-program/', 'House Bill 1542')} for the legislative session that opens January 12, 2027. As filed, it would let doctors decide who qualifies instead of using a fixed list, drop the 10 milligram cap and allow medical flower. It is only a proposal. The rules above are the law today.</p>

      <h2 id="faq">Questions People Ask</h2>
      <div class="faq-section">
        ${faqs
          .map(
            (f) => `<div class="faq-item">
          <h3>${esc(f.q)}</h3>
          <p>${esc(f.a)}</p>
        </div>`
          )
          .join('\n        ')}
      </div>

      <h2 id="sources">Sources</h2>
      <p>State rules checked ${esc(longDate(t.rulesChecked))}. Shop details checked ${esc(checked)}.</p>
      <ul>
        <li>${ext(t.hoursSource, 'Texas Original: store locator')} (address, hours, phone)</li>
        <li>${ext(FAQ, 'Texas Original: FAQs')} (ordering, ID, payment, delivery)</li>
        <li>${ext(`${DPS}/faq/patients`, 'Texas DPS: patient FAQ')} (residency, age, fees, guardians, possession)</li>
        <li>${ext(`${DPS}/faq/physicians`, 'Texas DPS: physician FAQ')} (list of conditions)</li>
        <li>${ext(`${DPS}/licensed-dispensaries`, 'Texas DPS: licensed dispensaries')}</li>
        <li>${ext(HB46, 'House Bill 46, final text')} (THC limits, refills, inhaled products)</li>
        <li>${ext('https://guides.sll.texas.gov/cannabis/compassionate-use', 'Texas State Law Library: Compassionate-Use Program')}</li>
      </ul>
      <p><small>This page is general information, not medical or legal advice. ${esc(t.name)} is not a sponsor of The Green Border and didn&rsquo;t pay for or review this page. Talk to your doctor about whether cannabis is right for you.</small></p>

      <h2 id="more">Keep Reading</h2>
      <ul>
        <li><a href="/education/new-mexico-vs-texas-cannabis-laws-border-guide.html">New Mexico vs Texas cannabis laws</a></li>
        <li><a href="/el-paso-cannabis.html">Cannabis near El Paso: the complete border guide</a></li>
        <li><a href="/articles/can-you-fly-out-of-el-paso-with-cannabis.html">Can you fly out of El Paso with cannabis?</a></li>
        <li><a href="/${OUT_DIR}/">Every dispensary near El Paso, town by town</a></li>
      </ul>
    </div>
  </article>
</main>
` +
    tail
  );
};

// ── Directory hub ──────────────────────────────────────────────────
const hubPage = (byCity) => {
  const path = `/${OUT_DIR}/`;
  // Closed shops stay listed (labelled Closed), but the count is of
  // shops a reader can actually visit.
  const total = ALL.filter((d) => !d.closed).length;
  const title = `Dispensaries Near El Paso — All ${total} Border Cannabis Shops (2026)`;
  const description = `Every licensed dispensary near El Paso, TX — ${total} cannabis shops in Sunland Park, Chaparral, Santa Teresa and Anthony, New Mexico, with addresses, phone numbers, ratings and drive times from the 915.`;

  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Dispensaries Near El Paso',
    description:
      'Licensed New Mexico cannabis dispensaries within a short drive of El Paso, Texas.',
    numberOfItems: ALL.length,
    itemListElement: ALL.map((d, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: d.name,
      url: `${ORIGIN}${urlFor(d)}`,
    })),
  };

  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Dispensaries Near El Paso', item: `${ORIGIN}${path}` },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'Are there dispensaries in El Paso, Texas?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: `One, and it is for Texas medical patients only. ${TX.name}, at ${TX.street}, fills prescriptions for patients in the state's Compassionate Use registry and can't sell to anyone else. Recreational sales are illegal in Texas, so the shops open to adults 21 and older are in New Mexico. Sunland Park is about 15 minutes from downtown El Paso.`,
        },
      },
      {
        '@type': 'Question',
        name: 'What is the closest dispensary to El Paso?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Sunland Park, New Mexico holds the closest cluster of dispensaries to El Paso — roughly a 15 minute drive from downtown, with most shops on McNutt Road and Appaloosa Drive. Chaparral is closest for northeast El Paso and Fort Bliss, and Santa Teresa is closest for the Upper Valley.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I buy weed in New Mexico with a Texas ID?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. Any adult 21 or older can buy adult-use cannabis in New Mexico with a valid government photo ID, including a Texas driver&rsquo;s license. Bringing it back into Texas remains illegal.',
        },
      },
    ],
  };

  const cityOrder = ['Sunland Park', 'Chaparral', 'Santa Teresa', 'Anthony'];

  const section = (cityName) => {
    const list = byCity[cityName] || [];
    const city = CITIES[cityName];
    const open = list.filter((d) => !d.closed).length;
    return `
      <h2 id="${city.slug}">${esc(cityName)}, NM — ${open} open dispensaries (${esc(city.driveShort)})</h2>
      <p>${city.blurb} <a href="${townUrl(cityName)}">The full ${esc(cityName)} guide →</a></p>
      <table class="measurements-table">
        <thead>
          <tr><th>Dispensary</th><th>Address</th><th>Offerings</th><th>Google rating</th></tr>
        </thead>
        <tbody>
          ${list
            .map(
              (d) => `<tr>
            <td><a href="${urlFor(d)}">${esc(d.name)}</a></td>
            <td>${esc(d.address)}</td>
            <td>${d.closed ? 'Closed' : esc(andList(offerings(d)))}</td>
            <td>${d.rating ? `${stars(d)} ★` : '—'}</td>
          </tr>`
            )
            .join('\n          ')}
        </tbody>
      </table>`;
  };

  return (
    head({
      title,
      description,
      path,
      keywords:
        'dispensaries near El Paso, weed near El Paso, cannabis near El Paso, El Paso cannabis, dispensary near me El Paso, Sunland Park dispensary, Chaparral dispensary, Santa Teresa dispensary, Anthony NM dispensary',
      structured: [itemList, breadcrumbs, faqSchema],
      place: 'Sunland Park, New Mexico',
      geo: CITIES['Sunland Park'].geo,
    }) +
    `
<main class="hub-container" id="main-content" tabindex="-1">
  <nav class="breadcrumb-nav" aria-label="Breadcrumb">
    <a href="/">Home</a>
    <span class="sep">›</span>
    <span>Dispensaries Near El Paso</span>
  </nav>

  <div class="hub-hero">
    <h1>Dispensaries Near El Paso</h1>
    <p>All ${total} open, licensed cannabis dispensaries within a short drive of the 915 — Sunland Park, Chaparral, Santa Teresa and Anthony, New Mexico. Addresses, phone numbers, ratings and how long the drive actually takes. Star ratings come from Google Maps, checked ${ratingDate(ALL.filter((d) => d.ratingChecked).sort((x, y) => (x.ratingChecked < y.ratingChecked ? 1 : -1))[0] || {})}.</p>
  </div>

  <div class="article-content">
    <p>Texas has not legalized recreational cannabis, so the only dispensary inside El Paso is <a href="#texas-medical">one for registered Texas medical patients</a>. Every other shop below is in New Mexico, where adult-use cannabis is legal for anyone 21 and older with a valid photo ID — a Texas license included. The nearest of them is closer to downtown El Paso than most of the east side.</p>

    <h2 id="best-for">Best For</h2>
    <div class="guide-grid best-for-grid">
      ${[
        [`/${OUT_DIR}/${CLOSEST_FILE}`, '📍', 'Closest to you', 'The nearest shops to downtown, UTEP, West and East El Paso.'],
        [`/${OUT_DIR}/${BEST_FILE}`, '🏆', 'Best-selling', 'The busiest shops, ranked by what they reported to the state.'],
        [`/${OUT_DIR}/${NEW_FILE}`, '🆕', 'New shops', 'Dispensaries that opened since 2025, newest first.'],
        [`/${OUT_DIR}/${LATE_FILE}`, '🌙', 'Open late', 'Who stays open latest and opens earliest.'],
        ['/consumption-lounges.html', '🛋️', 'Lounges', 'Licensed places to use cannabis on the spot.'],
        ['/deals.html', '🔥', 'Deals', 'This week\'s specials from border shops.'],
      ]
        .map(([href, emoji, label, text]) => `<a href="${href}" class="guide-card"><span class="guide-emoji" aria-hidden="true">${emoji}</span><h3>${label}</h3><p>${text}</p><span class="guide-cta">See the guide →</span></a>`)
        .join('\n      ')}
    </div>

    <p>New to this? Start with the <a href="/el-paso-cannabis.html">complete cannabis near El Paso guide</a>, or read <a href="/education/new-mexico-vs-texas-cannabis-laws-border-guide.html">what the law actually says on each side of the line</a>.</p>

    ${cityOrder.map(section).join('\n')}

    <h2 id="texas-medical">El Paso, TX: for Texas medical patients only</h2>
    <p>This one is on the Texas side and works differently. It can only fill prescriptions for patients a doctor has entered in the Compassionate Use Registry of Texas. A Texas ID alone, or a New Mexico medical card, won&rsquo;t get you served. It isn&rsquo;t part of the New Mexico shop count above.</p>
    <ul>
      ${TEXAS_MEDICAL.map(
        (t) => `<li><a href="${txUrl(t)}">${esc(t.name)}</a>, ${esc(t.street)}. Open ${esc(txHours(t))}. Registered Texas patients only.</li>`
      ).join('\n      ')}
    </ul>
    <p><a href="${txUrl(TX)}">How the Texas program works, who qualifies and how to pick up an order →</a></p>

    <h2 id="faq">Frequently Asked Questions</h2>
    <div class="faq-section">
      <div class="faq-item">
        <h3>Are there dispensaries in El Paso, Texas?</h3>
        <p>One, and it is for Texas medical patients only. <a href="${txUrl(TX)}">${esc(TX.name)}</a>, at ${esc(TX.street)}, fills prescriptions for patients in the state&rsquo;s Compassionate Use registry and can&rsquo;t sell to anyone else. Recreational sales are illegal in Texas, so the closest shops open to adults 21 and older are across the New Mexico line in Sunland Park, about 15 minutes from downtown.</p>
      </div>
      <div class="faq-item">
        <h3>What is the closest dispensary to El Paso?</h3>
        <p>Sunland Park holds the closest cluster, concentrated on McNutt Road and Appaloosa Drive. For northeast El Paso and Fort Bliss, Chaparral is the shorter drive; for the Upper Valley and Westside, Santa Teresa.</p>
      </div>
      <div class="faq-item">
        <h3>Can I buy weed in New Mexico with a Texas ID?</h3>
        <p>Yes — any adult 21 or older can buy adult-use cannabis with a valid government photo ID. Bringing it back across the state line into Texas is still a criminal offense, so plan to consume in New Mexico.</p>
      </div>
      <div class="faq-item">
        <h3>How much cannabis can I legally buy in one visit?</h3>
        <p>New Mexico&rsquo;s adult-use limit is 2 ounces of flower, 16 grams of concentrate and 800 milligrams of edibles per transaction for recreational customers. Medical cardholders have higher limits.</p>
      </div>
    </div>
  </div>
</main>
` +
    tail
  );
};


// ── Town page ──────────────────────────────────────────────────────
// One page per border town: who is open there, who sells the most
// (state figures), lounges, drive-thrus, closed shops, and getting
// there. Search engines see these as the answer to "<town> NM
// dispensaries", which the hub's anchors could never be.
const TOWN_ORDER = ['Sunland Park', 'Chaparral', 'Santa Teresa', 'Anthony'];

const townPage = (cityName, list) => {
  const city = CITIES[cityName];
  const path = townUrl(cityName);
  const open = list.filter((d) => !d.closed);
  const closed = list.filter((d) => d.closed);
  // Paid sponsors first, then the directory's own order.
  const ordered = [...open].sort((a, b) => (SPONSORS.has(b.id) ? 1 : 0) - (SPONSORS.has(a.id) ? 1 : 0));
  const sponsors = ordered.filter((d) => SPONSORS.has(d.id));
  const lounges = open.filter((d) => d.hasConsumption);
  const driveThru = open.filter(hasDriveThru);
  const medical = open.filter((d) => d.hasMedical);
  const sales = townSales(cityName);
  const byId = Object.fromEntries(ALL.map((d) => [d.id, d]));
  const top = sales.ranked.map(([id, total]) => [byId[id], total]).filter(([d]) => d && !d.closed).slice(0, 5);
  const latestLabel = SALES.M.month(SALES.latest).label;
  const firstLabel = SALES.M.month(SALES.ytdKeys[0]).short.split(' ')[0];
  const ytdLabel = `${firstLabel}–${SALES.M.month(SALES.latest).short}`;
  const yoy = sales.lastYear ? (sales.ytd - sales.lastYear) / sales.lastYear : null;
  const pending = SALES.mayChange.map((k) => SALES.M.month(k).label);

  const title = `${cityName}, NM Dispensaries: ${open.length} Open Shops Near El Paso`;
  const description = `All ${open.length} open dispensaries in ${cityName}, New Mexico, ${city.drive}: addresses, phone numbers, lounges, drive-thrus and the best-selling shops by state sales.`;
  const keywords = [
    `${cityName} dispensary`,
    `${cityName} dispensaries`,
    `${cityName} NM dispensary`,
    `dispensaries in ${cityName} NM`,
    `weed ${cityName}`,
    'dispensary near El Paso',
    'weed near El Paso',
  ].join(', ');

  const listNames = (arr) => andList(arr.map((d) => d.name));

  const faqs = [
    {
      q: `How many dispensaries are in ${cityName}, NM?`,
      a: `${cityName} has ${open.length} open licensed dispensar${open.length === 1 ? 'y' : 'ies'} in our directory${closed.length ? `, plus ${closed.length} that ha${closed.length === 1 ? 's' : 've'} closed` : ''}.`,
    },
    {
      q: `How far is ${cityName} from El Paso?`,
      a: `${cityName} is ${city.drive}. There is no border crossing on the way; you only cross the Texas–New Mexico state line.`,
    },
    {
      q: `Is there a consumption lounge in ${cityName}?`,
      a: lounges.length
        ? `Yes. ${listNames(lounges)} ${lounges.length === 1 ? 'is' : 'are'} licensed for on-site consumption.`
        : `None of the open shops in ${cityName} is licensed for on-site consumption right now. See our consumption lounge guide for the ones that are.`,
    },
    {
      q: `Can I buy at a ${cityName} dispensary with a Texas ID?`,
      a: `Yes. Anyone 21 or older can buy adult-use cannabis in New Mexico with a valid government photo ID, a Texas driver's license included. Taking it back into Texas is still illegal.`,
    },
  ];

  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Dispensaries in ${cityName}, NM`,
    numberOfItems: ordered.length,
    itemListElement: ordered.map((d, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: d.name,
      url: `${ORIGIN}${urlFor(d)}`,
    })),
  };
  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Dispensaries Near El Paso', item: `${ORIGIN}/${OUT_DIR}/` },
      { '@type': 'ListItem', position: 3, name: `${cityName}, NM`, item: `${ORIGIN}${path}` },
    ],
  };
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };

  const shopLine = (d) =>
    `<li><a href="${urlFor(d)}">${esc(d.name)}</a> — ${esc(d.address)}${d.phone ? ` · <a href="tel:+1${phoneDigits(d.phone)}">${esc(d.phone)}</a>` : ''}</li>`;

  const otherTowns = TOWN_ORDER.filter((t) => t !== cityName);

  return (
    head({
      title,
      description,
      path,
      keywords,
      structured: [itemList, breadcrumbs, faqSchema],
      place: `${cityName}, New Mexico`,
      geo: city.geo,
      alternates: { en: path, es: townUrlEs(cityName) },
    }) +
    `
<main class="article-container" id="main-content" tabindex="-1">
  <article>
    <nav class="breadcrumb-nav" aria-label="Breadcrumb">
      <a href="/">Home</a>
      <span class="sep">›</span>
      <a href="/${OUT_DIR}/">Dispensaries Near El Paso</a>
      <span class="sep">›</span>
      <span>${esc(cityName)}, NM</span>
      <a class="lang-switch" href="${townUrlEs(cityName)}" lang="es" hreflang="es">🌐 Español</a>
    </nav>

    <div class="article-header">
      <h1 class="article-title">${esc(cityName)}, NM Dispensaries: ${open.length} Open Shops Near El Paso</h1>
      <div class="article-meta">
        <div class="article-meta-item">🏪 ${open.length} open shops</div>
        <div class="article-meta-item">🚗 ${esc(city.driveShort)}</div>
        ${lounges.length ? `<div class="article-meta-item">🛋 ${lounges.length} consumption lounge${lounges.length === 1 ? '' : 's'}</div>` : ''}
        <div class="article-meta-item">📊 State sales through ${esc(latestLabel)}</div>
      </div>
    </div>

    <div class="article-content">
      <p>${city.blurb}</p>
      <p>${esc(cityName)} is ${esc(city.drive)}. Every shop below is licensed by New Mexico and open to adults 21 and older with a valid photo ID, a Texas license included. You can also <a href="/dispensary-map.html">see them on the map</a> or <a href="/deals.html">check this week's deals</a>.</p>${cityName === 'Sunland Park' ? `
      <p>Looking for Texas Original? It is on Sunland Park <em>Drive</em>, on the El Paso side of the line, and serves <a href="${txUrl(TX)}">registered Texas medical patients only</a>.</p>` : ''}

      ${
        sponsors.length
          ? `<div class="method-box">
        <h2>${esc(cityName)} sponsors</h2>
        <ul>
          ${sponsors.map(shopLine).join('\n          ')}
        </ul>
      </div>`
          : `<div class="method-box">
        <h2>Run a shop in ${esc(cityName)}?</h2>
        <p>Updating your listing and sharing deals is free: <a href="/partner.html">claim your listing</a>. Sponsors are listed first on this page, on the map and on the deals page. <a href="/partnerships.html#packages">See the sponsor package →</a></p>
      </div>`
      }

      <h2 id="at-a-glance">${esc(cityName)} at a Glance</h2>
      <table class="measurements-table">
        <tbody>
          <tr><td><strong>Open dispensaries</strong></td><td>${open.length}</td></tr>
          <tr><td><strong>Drive from El Paso</strong></td><td>${esc(city.drive)}</td></tr>
          <tr><td><strong>Medical sales too</strong></td><td>${medical.length} of ${open.length} shops</td></tr>
          <tr><td><strong>Consumption lounges</strong></td><td>${lounges.length ? esc(listNames(lounges)) : 'None right now'}</td></tr>
          <tr><td><strong>Open until midnight or later</strong></td><td>${open.filter(opensUntilMidnight).length ? esc(listNames(open.filter(opensUntilMidnight))) : 'None that list it'}</td></tr>
          <tr><td><strong>Drive-thru (per our listings)</strong></td><td>${driveThru.length ? esc(listNames(driveThru)) : 'None listed'}</td></tr>
          <tr><td><strong>Sales, ${esc(latestLabel)}</strong></td><td>${money(sales.month)}</td></tr>
          <tr><td><strong>Sales, ${esc(ytdLabel)}</strong></td><td>${money(sales.ytd)}${yoy !== null ? ` (${yoy >= 0 ? 'up' : 'down'} ${pct(Math.abs(yoy))} on the same months of ${Number(SALES.year) - 1})` : ''}</td></tr>
          <tr><td><strong>Share of border sales</strong></td><td>${pct(sales.share)} of all sales in Sunland Park, Santa Teresa, Anthony and Chaparral, ${esc(ytdLabel)}</td></tr>
        </tbody>
      </table>
      <p class="topic-source">Sales are the totals shops reported to New Mexico's Cannabis Control Division. ${pending.length ? `${esc(andList(pending))} are left out because the state says some shops have not finished reporting them after its September 2026 tracking-system switch.` : ''} <a href="/data.html">See every month on the sales dashboard →</a></p>

      ${
        top.length
          ? `<h2 id="top-sellers">Best-Selling Shops in ${esc(cityName)}</h2>
      <p>Ranked by sales reported to the state, ${esc(ytdLabel)}. Sales show where people actually shop; they are not a review.</p>
      <ol>
        ${top
          .map(
            ([d, total]) =>
              `<li><a href="${urlFor(d)}">${esc(d.name)}</a> — ${money(total)} · <a href="${esc(ShopSales.salesUrl(d.id))}">month by month</a></li>`
          )
          .join('\n        ')}
      </ol>`
          : ''
      }

      <h2 id="all-shops">Every Open Dispensary in ${esc(cityName)}</h2>
      <table class="measurements-table">
        <thead>
          <tr><th>Dispensary</th><th>Address</th><th>Phone</th><th>Hours</th></tr>
        </thead>
        <tbody>
          ${ordered
            .map(
              (d) => `<tr>
            <td><a href="${urlFor(d)}">${esc(d.name)}</a>${SPONSORS.has(d.id) ? ' (Sponsor)' : ''}${d.menu ? `<br /><small><a href="${esc(d.menu)}" target="_blank" rel="noopener nofollow">See today's menu →</a></small>` : ''}</td>
            <td>${esc(d.address)}</td>
            <td>${d.phone ? `<a href="tel:+1${phoneDigits(d.phone)}">${esc(d.phone)}</a>` : '—'}</td>
            <td>${d.hours ? hoursGroups(d.hours).map(esc).join('<br />') : 'Not listed'}</td>
          </tr>`
            )
            .join('\n          ')}
        </tbody>
      </table>
      <p>${open.some((d) => d.hours) ? `Hours come from each shop's own website, checked ${esc(checkedOn(open.find((d) => d.hours)))}. Where a shop's site doesn't list hours, we say so rather than guess. Holiday hours can differ, so call ahead before a late-night drive. Run one of these shops? <a href="/partner.html">Send us your hours</a>.` : `We don't list store hours yet, because they change often. Call ahead or check the shop's own site before a late-night drive.`}</p>

      ${
        lounges.length
          ? `<h2 id="lounges">Where You Can Consume On Site</h2>
      <p>Cannabis bought in New Mexico can't go back to Texas, and it can't be used in public. A licensed lounge is the legal place to use it on the spot.</p>
      <ul>
        ${lounges.map(shopLine).join('\n        ')}
      </ul>
      <p><a href="/consumption-lounges.html">Every consumption lounge near El Paso →</a></p>`
          : ''
      }

      ${
        closed.length
          ? `<h2 id="closed">Closed Shops</h2>
      <p>These ${esc(cityName)} shops have closed for good. We keep them here so anyone searching for them finds out before driving over.</p>
      <ul>
        ${closed.map((d) => `<li>${esc(d.name)} — ${esc(d.address)}</li>`).join('\n        ')}
      </ul>`
          : ''
      }

      <h2 id="getting-there">Before You Drive Over</h2>
      <div class="warning-box">
        <h3>The rules that matter</h3>
        <p>Bring a valid government photo ID; you must be 21 or older. New Mexico lets adults buy up to 2 ounces of flower, 16 grams of concentrate and 800 milligrams of edibles at a time (<a href="/how-much-can-i-buy.html">work out your total</a>). Cannabis bought here has to stay in New Mexico: carrying it back into Texas is still a crime, and driving high is illegal in both states.</p>
      </div>

      <h2 id="faq">${esc(cityName)} Dispensaries — Frequently Asked Questions</h2>
      <div class="faq-section">
        ${faqs
          .map(
            (f) => `<div class="faq-item">
          <h3>${esc(f.q)}</h3>
          <p>${esc(f.a)}</p>
        </div>`
          )
          .join('\n        ')}
      </div>

      <h2 id="more">Other Border Towns</h2>
      <ul>
        ${otherTowns.map((t) => `<li><a href="${townUrl(t)}">${esc(t)}, NM dispensaries</a> — ${esc(CITIES[t].driveShort)}</li>`).join('\n        ')}
        <li><a href="/${OUT_DIR}/">Every dispensary near El Paso</a></li>
        <li><a href="/el-paso-cannabis.html">Cannabis near El Paso: the complete border guide</a></li>
      </ul>
    </div>
  </article>
</main>
` +
    tail
  );
};


// ── Late-night guide ───────────────────────────────────────────────
// /dispensaries/open-late-near-el-paso.html — who is open latest and
// earliest, built only from hours copied off each shop's own site
// (data/dispensaries.js). Shops without sourced hours are never
// guessed at; the page says how many those are.
const LATE_FILE = 'open-late-near-el-paso.html';
const minutes = (t) => {
  const m = t.trim().match(/^(\d{1,2}):(\d{2}) (AM|PM)$/);
  return ((Number(m[1]) % 12) + (m[3] === 'PM' ? 12 : 0)) * 60 + Number(m[2]);
};
// Closing time in minutes after the opening day's midnight; a close
// at 12:00 AM counts as 24:00.
const closeMin = (v) => {
  if (!v || v === 'Closed') return null;
  if (v === 'Open 24 hours') return 24 * 60;
  const c = minutes(v.split('-')[1]);
  return c === 0 ? 24 * 60 : c;
};
const openMin = (v) => (!v || v === 'Closed' ? null : v === 'Open 24 hours' ? 0 : minutes(v.split('-')[0]));
const clock = (m) => (m >= 24 * 60 ? 'midnight' : prettyHours(`${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')} ${m >= 720 ? 'PM' : 'AM'}`));
const daysWhere = (h, test) => {
  const hit = DAYS.filter((d) => test(h[d]));
  if (hit.length === 7) return 'every day';
  // compress runs: Thu–Sat
  const runs = [];
  for (const d of hit) {
    const last = runs.at(-1);
    if (last && DAYS.indexOf(d) === DAYS.indexOf(last.to) + 1) last.to = d;
    else runs.push({ from: d, to: d });
  }
  return runs.map((r) => (r.from === r.to ? DAY_SHORT[r.from] : `${DAY_SHORT[r.from]}–${DAY_SHORT[r.to]}`)).join(', ');
};

const lateNightPage = () => {
  const path = `/${OUT_DIR}/${LATE_FILE}`;
  const open = ALL.filter((d) => !d.closed);
  const withHours = open.filter((d) => d.hours);
  const latest = (d) => Math.max(...DAYS.map((day) => closeMin(d.hours[day]) || 0));
  const earliest = (d) => Math.min(...DAYS.map((day) => openMin(d.hours[day]) ?? 24 * 60));
  const midnight = withHours.filter((d) => latest(d) >= 24 * 60).sort((a, b) => earliest(a) - earliest(b));
  const eleven = withHours.filter((d) => latest(d) >= 23 * 60 && latest(d) < 24 * 60);
  const early = withHours.filter((d) => earliest(d) <= 7 * 60).sort((a, b) => earliest(a) - earliest(b));
  const byLatest = [...withHours].sort((a, b) => latest(b) - latest(a) || earliest(a) - earliest(b));
  const checked = withHours.length ? checkedOn(withHours[0]) : '';
  const unsourced24 = open.filter((d) => !d.hours && (d.tags || []).some((t) => /24 hours/i.test(t)));

  const title = 'Late-Night Dispensaries Near El Paso: Who Is Open Latest';
  const description = `Which dispensaries near El Paso stay open latest and open earliest, from hours on each shop's own website. ${midnight.length} list closing at midnight on at least some days.`;

  const line = (d, extra) =>
    `<li><a href="${urlFor(d)}">${esc(d.name)}</a>, <a href="${townUrl(d.city)}">${esc(d.city)}</a> — ${esc(extra)}${d.hoursNote ? ` <small>${esc(d.hoursNote)}</small>` : ''}</li>`;

  const faqs = [
    {
      q: 'What dispensary near El Paso is open latest?',
      a: midnight.length
        ? `${andList(midnight.map((d) => d.name))} list closing at midnight on at least some days, the latest of any shop whose own website gives hours.`
        : 'None of the shops whose websites list hours stays open past 11 PM.',
    },
    {
      q: 'What dispensary near El Paso opens earliest?',
      a: early.length
        ? `${early[0].name} in ${early[0].city} opens at ${clock(earliest(early[0]))}, the earliest of any shop whose own website gives hours.`
        : 'None of the shops whose websites list hours opens before 7 AM.',
    },
    {
      q: 'Is there a 24-hour dispensary near El Paso?',
      a: `None of the ${withHours.length} shops whose own websites list hours says it is open 24 hours.${unsourced24.length ? ` Our listing for ${andList(unsourced24.map((d) => d.name))} has long said it is open 24 hours, but the shop has no website where we could confirm that, so call before you go.` : ''}`,
    },
    {
      q: 'Can I use cannabis right after I buy it late at night?',
      a: 'Not in public and not in your car. New Mexico allows use at home or in a licensed consumption lounge, and taking cannabis back into Texas is still a crime. Driving high is illegal in both states.',
    },
  ];

  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Late-night dispensaries near El Paso',
    numberOfItems: byLatest.length,
    itemListElement: byLatest.map((d, i) => ({ '@type': 'ListItem', position: i + 1, name: d.name, url: `${ORIGIN}${urlFor(d)}` })),
  };
  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
      { '@type': 'ListItem', position: 2, name: 'Dispensaries Near El Paso', item: `${ORIGIN}/${OUT_DIR}/` },
      { '@type': 'ListItem', position: 3, name: 'Open late', item: `${ORIGIN}${path}` },
    ],
  };
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };

  return (
    head({
      title,
      description,
      path,
      keywords:
        'late night dispensary El Paso, dispensary open late near El Paso, dispensary open now El Paso, 24 hour dispensary El Paso, Sunland Park dispensary hours, Chaparral dispensary hours, dispensary open midnight',
      structured: [itemList, breadcrumbs, faqSchema],
      place: 'Sunland Park, New Mexico',
      geo: CITIES['Sunland Park'].geo,
      alternates: { en: path, es: LATE_URL_ES },
    }) +
    `
<main class="article-container" id="main-content" tabindex="-1">
  <article>
    <nav class="breadcrumb-nav" aria-label="Breadcrumb">
      <a href="/">Home</a>
      <span class="sep">›</span>
      <a href="/${OUT_DIR}/">Dispensaries Near El Paso</a>
      <span class="sep">›</span>
      <span>Open late</span>
      <a class="lang-switch" href="${LATE_URL_ES}" lang="es" hreflang="es">🌐 Español</a>
    </nav>

    <div class="article-header">
      <h1 class="article-title">Late-Night Dispensaries Near El Paso: Who Is Open Latest</h1>
      <div class="article-meta">
        <div class="article-meta-item">🌙 ${midnight.length} open until midnight</div>
        <div class="article-meta-item">🕖 ${early.length} open by 7 AM</div>
        <div class="article-meta-item">📋 Hours checked ${esc(checked)}</div>
      </div>
    </div>

    <div class="article-content">
      <p>El Paso&rsquo;s only dispensary is <a href="${txUrl(TX)}">for registered Texas medical patients</a> and closes at 6 PM, so a late run means crossing into New Mexico. Every time on this page comes from the shop's own website, checked ${esc(checked)}. ${withHours.length} of the ${open.length} open shops near El Paso list their hours there; for the rest, call ahead. Holiday hours can differ.</p>

      <div class="method-box">
        <h2>Run a shop that's open late?</h2>
        <p>If your hours aren't here, <a href="/partner.html">send them through your free listing</a>. Sponsors are listed first on the map, the town pages and the deals page. <a href="/partnerships.html#packages">See the sponsor package →</a></p>
      </div>

      <h2 id="midnight">Open Until Midnight</h2>
      ${
        midnight.length
          ? `<ul>
        ${midnight.map((d) => line(d, `until midnight ${daysWhere(d.hours, (v) => closeMin(v) >= 24 * 60)}`)).join('\n        ')}
      </ul>`
          : '<p>None of the shops whose websites list hours stays open until midnight.</p>'
      }

      ${
        withHours.some((d) => /drive-thru/i.test(d.hoursNote || ''))
          ? `<p>Some drive-thrus stay open after the store closes: ${withHours
              .filter((d) => /drive-thru/i.test(d.hoursNote || ''))
              .map((d) => `<a href="${urlFor(d)}">${esc(d.name)}</a> (${esc(d.hoursNote)})`)
              .join('; ')}</p>`
          : ''
      }

      ${
        eleven.length
          ? `<h2 id="eleven">Open Until 11 PM</h2>
      <ul>
        ${eleven.map((d) => line(d, `until 11 PM ${daysWhere(d.hours, (v) => closeMin(v) >= 23 * 60)}`)).join('\n        ')}
      </ul>`
          : ''
      }

      <h2 id="early">Open Early</h2>
      ${
        early.length
          ? `<ul>
        ${early.map((d) => line(d, `opens at ${clock(earliest(d))} ${daysWhere(d.hours, (v) => openMin(v) !== null && openMin(v) <= earliest(d))}`)).join('\n        ')}
      </ul>`
          : '<p>None of the shops whose websites list hours opens before 7 AM.</p>'
      }

      <h2 id="all-hours">Every Shop With Listed Hours, Latest First</h2>
      <table class="measurements-table">
        <thead>
          <tr><th>Dispensary</th><th>Town</th><th>Hours</th></tr>
        </thead>
        <tbody>
          ${byLatest
            .map(
              (d) => `<tr>
            <td><a href="${urlFor(d)}">${esc(d.name)}</a></td>
            <td><a href="${townUrl(d.city)}">${esc(d.city)}</a></td>
            <td>${hoursGroups(d.hours).map(esc).join('<br />')}</td>
          </tr>`
            )
            .join('\n          ')}
        </tbody>
      </table>
      ${unsourced24.length ? `<p>${esc(andList(unsourced24.map((d) => d.name)))} ${unsourced24.length === 1 ? 'is' : 'are'} listed on this site as open 24 hours, but ${unsourced24.length === 1 ? 'it has' : 'they have'} no website where we could confirm the hours. Call before you go.</p>` : ''}

      <h2 id="before-you-go">Before a Late Drive</h2>
      <div class="warning-box">
        <h3>The rules still apply at midnight</h3>
        <p>Bring a valid photo ID; you must be 21 or older. Cannabis bought in New Mexico can't go back into Texas, and it can't be used in public or in your car. A licensed <a href="/consumption-lounges.html">consumption lounge</a> is the legal place to use it on the spot, and driving high is illegal in both states.</p>
      </div>

      <h2 id="faq">Late-Night Dispensaries — Frequently Asked Questions</h2>
      <div class="faq-section">
        ${faqs
          .map(
            (f) => `<div class="faq-item">
          <h3>${esc(f.q)}</h3>
          <p>${esc(f.a)}</p>
        </div>`
          )
          .join('\n        ')}
      </div>

      <h2 id="more">Keep Reading</h2>
      <ul>
        ${TOWN_ORDER.map((t) => `<li><a href="${townUrl(t)}">${esc(t)}, NM dispensaries</a></li>`).join('\n        ')}
        <li><a href="/dispensary-map.html">The dispensary map</a></li>
        <li><a href="/how-much-can-i-buy.html">How much can I buy?</a></li>
      </ul>
    </div>
  </article>
</main>
` +
    tail
  );
};


// ── Best-for guides ────────────────────────────────────────────────
// Three guides built only from data the site can back:
//   closest-dispensaries-to-el-paso.html  — straight-line miles from the
//     map's start points (data/shop-locations.js) to each shop's pin.
//   best-selling-dispensaries-near-el-paso.html — state-reported sales
//     for the newest complete months (same figures as the dashboard).
//   new-dispensaries-near-el-paso.html — the first month each shop shows
//     up in the state's sales reports, which start in January 2025.
// Closed shops are left out of every list. Sponsors get no extra place.
global.window.SHOP_LOCATIONS || require('../data/shop-locations.js');
const PINS = global.window.SHOP_LOCATIONS;
const STARTS = global.window.MAP_START_POINTS;
const CLOSEST_FILE = 'closest-dispensaries-to-el-paso.html';
const BEST_FILE = 'best-selling-dispensaries-near-el-paso.html';
const NEW_FILE = 'new-dispensaries-near-el-paso.html';
const GUIDE_FILES = [CLOSEST_FILE, BEST_FILE, NEW_FILE];
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const monthEn = (k) => `${MONTHS_EN[Number(k.slice(5)) - 1]} ${k.slice(0, 4)}`;
const miles = (a, b) => {
  const r = (x) => (x * Math.PI) / 180;
  const h = Math.sin(r(b[0] - a[0]) / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(r(b[1] - a[1]) / 2) ** 2;
  return 2 * 3958.8 * Math.asin(Math.sqrt(h));
};
const milesFrom = (start, d) => Math.min(...(PINS[d.id] || []).map((p) => miles(start.at, p)));
const mi = (n) => `${n.toFixed(1)} miles`;

const guideHead = ({ title, description, file, keywords, structured }) =>
  head({
    title,
    description,
    path: `/${OUT_DIR}/${file}`,
    keywords,
    structured,
    place: 'Sunland Park, New Mexico',
    geo: CITIES['Sunland Park'].geo,
  });
const guideCrumbs = (file, label) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
    { '@type': 'ListItem', position: 2, name: 'Dispensaries Near El Paso', item: `${ORIGIN}/${OUT_DIR}/` },
    { '@type': 'ListItem', position: 3, name: label, item: `${ORIGIN}/${OUT_DIR}/${file}` },
  ],
});
const guideList = (name, shops) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name,
  numberOfItems: shops.length,
  itemListElement: shops.map((d, i) => ({ '@type': 'ListItem', position: i + 1, name: d.name, url: `${ORIGIN}${urlFor(d)}` })),
});
const faqBlock = (title, faqs) => `<h2 id="faq">${esc(title)}</h2>
      <div class="faq-section">
        ${faqs.map((f) => `<div class="faq-item">
          <h3>${esc(f.q)}</h3>
          <p>${esc(f.a)}</p>
        </div>`).join('\n        ')}
      </div>`;
const faqLd = (faqs) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});
const guideShell = ({ crumb, h1, meta, body }) => `
<main class="article-container" id="main-content" tabindex="-1">
  <article>
    <nav class="breadcrumb-nav" aria-label="Breadcrumb">
      <a href="/">Home</a>
      <span class="sep">›</span>
      <a href="/${OUT_DIR}/">Dispensaries Near El Paso</a>
      <span class="sep">›</span>
      <span>${esc(crumb)}</span>
    </nav>

    <div class="article-header">
      <h1 class="article-title">${esc(h1)}</h1>
      <div class="article-meta">
        ${meta.map((m) => `<div class="article-meta-item">${m}</div>`).join('\n        ')}
      </div>
    </div>

    <div class="article-content">
      ${body}

      <h2 id="more">More Ways to Pick a Shop</h2>
      <ul>
        ${[
          [CLOSEST_FILE, 'Closest dispensaries to El Paso'],
          [BEST_FILE, 'Best-selling dispensaries near El Paso'],
          [NEW_FILE, 'New dispensaries near El Paso'],
          [LATE_FILE, 'Dispensaries open late'],
        ]
          .map(([f, label]) => `<li><a href="/${OUT_DIR}/${f}">${label}</a></li>`)
          .join('\n        ')}
        <li><a href="/consumption-lounges.html">Consumption lounges</a></li>
        <li><a href="/dispensary-map.html">The dispensary map</a>, sorted by distance from where you are</li>
      </ul>
    </div>
  </article>
</main>
`;
const shopLink = (d) => `<a href="${urlFor(d)}">${esc(d.name)}</a>`;
const townLink = (d) => `<a href="${townUrl(d.city)}">${esc(d.city)}</a>`;
const tiedNearest = (ranked) => ranked.filter((x) => x.mi - ranked[0].mi < 0.05);

const closestPage = () => {
  const open = ALL.filter((d) => !d.closed && PINS[d.id]);
  const from = STARTS.map((s) => ({
    s,
    ranked: open.map((d) => ({ d, mi: milesFrom(s, d) })).sort((a, b) => a.mi - b.mi),
  }));
  const down = from.find((f) => f.s.id === 'downtown') || from[0];
  const tie = tiedNearest(down.ranked);
  const nearestTown = (f, town) => f.ranked.find((x) => x.d.city === town);
  const faqs = [
    {
      q: 'What is the closest dispensary to downtown El Paso?',
      a: `${andList(tie.map((x) => x.d.name))} in ${tie[0].d.city}, about ${mi(tie[0].mi)} in a straight line from ${down.s.label}. The drive is longer than that, usually about 15 minutes.`,
    },
    ...from
      .filter((f) => f !== down)
      .map((f) => {
        const t = tiedNearest(f.ranked);
        return {
          q: `What is the closest dispensary to ${f.s.label.replace(/ \(.*\)$/, '')}?`,
          a: `${andList(t.map((x) => x.d.name))} in ${t[0].d.city}, about ${mi(t[0].mi)} in a straight line from ${f.s.label}.`,
        };
      }),
    {
      q: 'Are there dispensaries in El Paso?',
      a: `One, for Texas medical patients only: ${TX.name}, at ${TX.street}. Texas has not legalized recreational sales, so every shop open to adults 21 and older is across the state line in New Mexico. Anything you buy there has to stay in New Mexico.`,
    },
  ];
  const title = 'Closest Dispensaries to El Paso, From Every Part of Town';
  const description = `The closest of the ${open.length} open dispensaries near El Paso to downtown, UTEP, West El Paso and East El Paso, measured from each shop's map pin. The nearest is about ${mi(tie[0].mi)} from downtown.`;
  const body = `<p>El Paso&rsquo;s only dispensary is <a href="${txUrl(TX)}">for registered Texas medical patients</a>. For everyone else, the question is which New Mexico shop is nearest to you. Below are the five closest open shops from four places in El Paso. Distances are straight-line miles from each starting point to the shop's pin on our map, which we took from Google Maps on December 18, 2026. Driving is always a little longer.</p>
      <p>Want distances from where you are right now? The <a href="/dispensary-map.html">dispensary map</a> sorts every shop by distance from your location.</p>

      ${from
        .map(
          (f) => `<h2 id="from-${esc(f.s.id)}">From ${esc(f.s.label)}</h2>
      <ol>
        ${f.ranked.slice(0, 5).map((x) => `<li>${shopLink(x.d)}, ${townLink(x.d)} — ${mi(x.mi)}</li>`).join('\n        ')}
      </ol>`
        )
        .join('\n\n      ')}

      <h2 id="by-town">Nearest Shop in Each Town</h2>
      <table class="measurements-table">
        <thead>
          <tr><th>Town</th>${from.map((f) => `<th>From ${esc(f.s.label.replace(/ \(.*\)$/, ''))}</th>`).join('')}</tr>
        </thead>
        <tbody>
          ${TOWN_ORDER.map(
            (t) => `<tr><td><a href="${townUrl(t)}">${esc(t)}</a></td>${from
              .map((f) => {
                const n = nearestTown(f, t);
                return `<td>${n ? mi(n.mi) : '—'}</td>`;
              })
              .join('')}</tr>`
          ).join('\n          ')}
        </tbody>
      </table>

      <div class="warning-box">
        <h3>Close doesn't mean you can bring it home</h3>
        <p>Bring a valid photo ID; you must be 21 or older. Cannabis bought in New Mexico can't go back into Texas, and it can't be used in public or in your car. Read <a href="/education/new-mexico-vs-texas-cannabis-laws-border-guide.html">the border law guide</a> before your first trip.</p>
      </div>

      ${faqBlock('Closest Dispensaries — Frequently Asked Questions', faqs)}

      <h2 id="how">How We Measure</h2>
      <ul>
        <li>Each shop's pin is its place on Google Maps, read on December 18, 2026.</li>
        <li>Starting points: ${andList(STARTS.map((s) => s.label))}.</li>
        <li>Distances are straight lines, not driving routes. Closed shops are left out.</li>
      </ul>`;
  return (
    guideHead({
      title,
      description,
      file: CLOSEST_FILE,
      keywords: 'closest dispensary to El Paso, nearest dispensary El Paso, dispensary near UTEP, dispensary near West El Paso, dispensary near East El Paso, Sunland Park dispensary distance',
      structured: [guideList('Closest dispensaries to downtown El Paso', down.ranked.slice(0, 10).map((x) => x.d)), guideCrumbs(CLOSEST_FILE, 'Closest to El Paso'), faqLd(faqs)],
    }) +
    guideShell({
      crumb: 'Closest to El Paso',
      h1: title,
      meta: [`📍 Nearest: ${mi(tie[0].mi)} from downtown`, `🏪 ${open.length} open shops measured`, '🗺️ Pins checked December 18, 2026'],
      body,
    }) +
    tail
  );
};

// Sales per listing over the newest complete months, every state name
// linked to the listing summed (so a renamed shop keeps its history).
const salesById = (keys) => {
  const out = {};
  for (const k of keys)
    for (const s of SALES.M.shopsFor(k)) {
      const id = ShopSales.idFor(s.name);
      if (id) out[id] = (out[id] || 0) + s.total;
    }
  return out;
};

const bestSellingPage = () => {
  const byId = Object.fromEntries(ALL.map((d) => [d.id, d]));
  const totals = salesById(SALES.ytdKeys);
  const border = SALES.ytdKeys.reduce((a, k) => a + SALES.M.month(k).total, 0);
  const ranked = Object.entries(totals)
    .map(([id, total]) => ({ d: byId[id], total }))
    .filter((x) => x.d && !x.d.closed)
    .sort((a, b) => b.total - a.total);
  const top = ranked.slice(0, 15);
  const range = `${monthEn(SALES.ytdKeys[0]).split(' ')[0]} to ${monthEn(SALES.latest)}`;
  const pending = SALES.mayChange.map(monthEn);
  const topFour = ranked.slice(0, 4);
  const topFourShare = topFour.reduce((a, x) => a + x.total, 0) / border;
  const faqs = [
    {
      q: 'What is the best-selling dispensary near El Paso?',
      a: `${ranked[0].d.name} in ${ranked[0].d.city}, with ${money(ranked[0].total)} in sales from ${range}, ${pct(ranked[0].total / border)} of all sales in the four border towns.`,
    },
    {
      q: 'Does best-selling mean best?',
      a: 'Not always. High sales mean a shop has a lot of buyers, often because of its location, prices or size. A small shop can still be the right fit for you. Our shop quiz matches shops to what you want.',
    },
    {
      q: 'Where do these numbers come from?',
      a: `From the monthly Market Sales by Licensee reports that New Mexico's Cannabis Control Division publishes. We add up each shop's reports and show them on our sales dashboard.`,
    },
  ];
  const title = 'Best-Selling Dispensaries Near El Paso, by State Sales';
  const description = `The busiest dispensaries near El Paso, ranked by sales they reported to New Mexico from ${range}. ${ranked[0].d.name} leads with ${money(ranked[0].total)}.`;
  const body = `<p>Every licensed shop in New Mexico reports its sales to the state each month. This list ranks the open shops in Sunland Park, Chaparral, Santa Teresa and Anthony by what they reported from <strong>${range}</strong>, the newest months the state treats as complete.${pending.length ? ` ${andList(pending)} are left out because the state says shops are still uploading sales from those months.` : ''}</p>
      <p>These rankings come only from state data. Sponsors can't buy a place on this list.</p>

      <h2 id="top">The Top ${top.length}</h2>
      <table class="measurements-table">
        <thead>
          <tr><th>#</th><th>Dispensary</th><th>Town</th><th>Sales, ${esc(range)}</th><th>Share of border sales</th></tr>
        </thead>
        <tbody>
          ${top
            .map(
              (x, i) => `<tr><td>${i + 1}</td><td>${shopLink(x.d)}</td><td>${townLink(x.d)}</td><td>${money(x.total)}</td><td>${pct(x.total / border)}</td></tr>`
            )
            .join('\n          ')}
        </tbody>
      </table>
      <p>The top four, ${andList(topFour.map((x) => x.d.name))}, made ${pct(topFourShare)} of all border sales. Every shop's month-by-month numbers are on our <a href="/data.html">sales dashboard</a>.</p>

      <h2 id="by-town">Best Seller in Each Town</h2>
      <ul>
        ${TOWN_ORDER.map((t) => {
          const x = ranked.find((r) => r.d.city === t);
          return x ? `<li><a href="${townUrl(t)}">${esc(t)}</a>: ${shopLink(x.d)}, ${money(x.total)}</li>` : '';
        }).join('\n        ')}
      </ul>

      ${faqBlock('Best-Selling Dispensaries — Frequently Asked Questions', faqs)}

      <h2 id="how">How We Count</h2>
      <ul>
        <li>Figures are straight sums of the state's monthly reports for each shop, rounded for reading. Nothing is estimated.</li>
        <li>A shop that changed its name keeps its history: we join the names only when the name and address match, the state license matches, or the shop itself names its old name.</li>
        <li>Closed shops are left out.</li>
      </ul>`;
  return (
    guideHead({
      title,
      description,
      file: BEST_FILE,
      keywords: 'best selling dispensary El Paso, busiest dispensary Sunland Park, top dispensaries near El Paso, biggest dispensary New Mexico border, most popular dispensary El Paso',
      structured: [guideList('Best-selling dispensaries near El Paso', top.map((x) => x.d)), guideCrumbs(BEST_FILE, 'Best-selling'), faqLd(faqs)],
    }) +
    guideShell({
      crumb: 'Best-selling',
      h1: title,
      meta: [`🏆 #1: ${esc(ranked[0].d.name)}`, `📊 ${esc(range)} state data`, `🏪 ${ranked.length} open shops ranked`],
      body,
    }) +
    tail
  );
};

const newPage = () => {
  const open = ALL.filter((d) => !d.closed);
  const keys = SALES.M.keys;
  const firstMonth = (d) => {
    let f = null;
    for (const n of ShopSales.namesFor(d.id)) {
      const i = SALES.M.shopHistory(n).findIndex((v) => v !== null && v > 0);
      if (i >= 0 && (!f || keys[i] < f)) f = keys[i];
    }
    return f;
  };
  const totals = salesById(SALES.ytdKeys);
  const fresh = open
    .map((d) => ({ d, first: firstMonth(d) }))
    .filter((x) => x.first && x.first > keys[0])
    .sort((a, b) => b.first.localeCompare(a.first) || a.d.name.localeCompare(b.d.name));
  const since = monthEn(keys[0]);
  const range = `${monthEn(SALES.ytdKeys[0]).split(' ')[0]} to ${monthEn(SALES.latest)}`;
  const faqs = [
    {
      q: 'What is the newest dispensary near El Paso?',
      a: fresh.length
        ? `${andList(fresh.filter((x) => x.first === fresh[0].first).map((x) => x.d.name))}, whose first sales show up in New Mexico's reports in ${monthEn(fresh[0].first)}.`
        : `No shop near El Paso has started reporting sales since ${since}.`,
    },
    {
      q: 'How do you know when a shop opened?',
      a: `We use the first month a shop reports sales to the state. Our copy of the state's reports starts in ${since}, so a shop that was already selling then may be much older.`,
    },
  ];
  const title = 'New Dispensaries Near El Paso: Shops That Opened Since 2025';
  const description = `${fresh.length} open dispensaries near El Paso first reported sales to New Mexico after ${since}. The newest is ${fresh[0] ? fresh[0].d.name : 'none'}, first in the state's reports in ${fresh[0] ? monthEn(fresh[0].first) : ''}.`;
  const body = `<p>New shops keep opening across the state line. This list shows the open dispensaries in Sunland Park, Chaparral, Santa Teresa and Anthony whose first sales show up in New Mexico's monthly reports after <strong>${since}</strong>, newest first.</p>
      <p>The month is when the shop first reported sales, which is usually close to when it opened. A shop that changed its name or license can look newer than it is. We join renamed shops to their old names when the name and address match, the state license matches, or the shop names its old name.</p>

      <h2 id="list">Newest First</h2>
      <table class="measurements-table">
        <thead>
          <tr><th>Dispensary</th><th>Town</th><th>First sales reported</th><th>Sales, ${esc(range)}</th></tr>
        </thead>
        <tbody>
          ${fresh
            .map((x) => `<tr><td>${shopLink(x.d)}</td><td>${townLink(x.d)}</td><td>${monthEn(x.first)}</td><td>${totals[x.d.id] ? money(totals[x.d.id]) : 'None reported'}</td></tr>`)
            .join('\n          ')}
        </tbody>
      </table>

      <div class="method-box">
        <h2>Opening a shop?</h2>
        <p><a href="/partner.html">Claim your free listing</a> to add your hours, photos and deals before your first month of sales shows up here.</p>
      </div>

      ${faqBlock('New Dispensaries — Frequently Asked Questions', faqs)}`;
  return (
    guideHead({
      title,
      description,
      file: NEW_FILE,
      keywords: 'new dispensary El Paso, new dispensary Sunland Park, new dispensaries near El Paso 2026, newest dispensary Chaparral, new dispensary Anthony NM',
      structured: [guideList('New dispensaries near El Paso', fresh.map((x) => x.d)), guideCrumbs(NEW_FILE, 'New dispensaries'), faqLd(faqs)],
    }) +
    guideShell({
      crumb: 'New dispensaries',
      h1: title,
      meta: [`🆕 ${fresh.length} shops since ${since}`, `📊 From New Mexico sales reports`],
      body,
    }) +
    tail
  );
};

// ── Spanish versions (es/) ─────────────────────────────────────────
// Spanish town pages and late-night guide, from the same data as the
// English ones. They live in es/ so sync-chrome gives them the Spanish
// header and footer. Shop links still go to the English shop pages.
const ES_DIR = 'es';
const townFileEs = (cityName) => `dispensarios-${CITIES[cityName].slug}-nm.html`;
const townUrlEs = (cityName) => `/${ES_DIR}/${townFileEs(cityName)}`;
const LATE_FILE_ES = 'dispensarios-abiertos-tarde-cerca-de-el-paso.html';
const LATE_URL_ES = `/${ES_DIR}/${LATE_FILE_ES}`;

const CITIES_ES = {
  'Sunland Park': {
    drive: 'a unos 15 minutos del centro de El Paso',
    driveShort: '~15 min del centro de El Paso',
    blurb:
      'Sunland Park está pegado al lado oeste de El Paso, y por eso tiene más dispensarios con licencia que cualquier otro pueblo de la frontera. Desde la I-10 y Sunland Park Drive cruzas la línea estatal en pocos minutos, y la mayoría de las tiendas están sobre McNutt Road y Appaloosa Drive.',
  },
  'Santa Teresa': {
    drive: 'a unos 20 minutos del oeste de El Paso',
    driveShort: '~20 min del oeste de El Paso',
    blurb:
      'Santa Teresa es el tramo más tranquilo de la línea con Nuevo México, al noroeste de El Paso, por la NM-136 o Artcraft Road. Menos tiendas, filas más cortas y un viaje fácil desde el Upper Valley y el Westside.',
  },
  Chaparral: {
    drive: 'a unos 30 minutos del noreste de El Paso',
    driveShort: '~30 min del noreste de El Paso',
    blurb:
      'Chaparral es el pueblo de Nuevo México con cannabis más cercano al noreste de El Paso y a Fort Bliss, siguiendo la Dyer Street y la carretera 213.',
  },
  Anthony: {
    drive: 'a unos 25 minutos al norte de El Paso por la I-10',
    driveShort: '~25 min al norte por la I-10',
    blurb:
      'Anthony, Nuevo México, está sobre la I-10 en la línea con Texas, la parada natural si vas manejando de El Paso hacia Las Cruces.',
  },
};

const DAY_ES = { mon: 'lun', tue: 'mar', wed: 'mié', thu: 'jue', fri: 'vie', sat: 'sáb', sun: 'dom' };
const MONTHS_ES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MONTHS_ES_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const monthEs = (key) => `${MONTHS_ES[Number(key.slice(5)) - 1]} de ${key.slice(0, 4)}`;
const capital = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const timeEs = (t) => {
  if (/^12:00 AM$/.test(t.trim())) return 'medianoche';
  const m = t.trim().match(/^(\d{1,2}):(\d{2}) (AM|PM)$/);
  return `${m[1]}${m[2] === '00' ? '' : ':' + m[2]} ${m[3] === 'AM' ? 'a. m.' : 'p. m.'}`;
};
const prettyHoursEs = (v) => {
  if (v === 'Open 24 hours') return 'abierto 24 horas';
  if (v === 'Closed') return 'cerrado';
  const [o, c] = v.split('-');
  return `${timeEs(o)}–${timeEs(c)}`;
};
const hoursGroupsEs = (h) => {
  const out = [];
  for (const day of DAYS) {
    const last = out.at(-1);
    if (last && last.value === h[day]) last.to = day;
    else out.push({ from: day, to: day, value: h[day] });
  }
  if (out.length === 1) return [`Todos los días, ${prettyHoursEs(out[0].value)}`];
  return out.map((g) => `${capital(DAY_ES[g.from])}${g.to !== g.from ? '–' + DAY_ES[g.to] : ''}, ${prettyHoursEs(g.value)}`);
};
const daysWhereEs = (h, test) => {
  const hit = DAYS.filter((d) => test(h[d]));
  if (hit.length === 7) return 'todos los días';
  const runs = [];
  for (const d of hit) {
    const last = runs.at(-1);
    if (last && DAYS.indexOf(d) === DAYS.indexOf(last.to) + 1) last.to = d;
    else runs.push({ from: d, to: d });
  }
  return runs.map((r) => (r.from === r.to ? DAY_ES[r.from] : `de ${DAY_ES[r.from]} a ${DAY_ES[r.to]}`)).join(', ');
};
const moneyEs = (n) =>
  n >= 1e6 ? `$${(n / 1e6).toFixed(1)} millones` : `$${Math.round(n / 1000).toLocaleString('en-US')},000`;
const yList = (items) => (items.length < 2 ? items[0] || '' : `${items.slice(0, -1).join(', ')} y ${items.at(-1)}`);
const offeringsEs = (d) => {
  const out = [];
  if (d.hasAdultUse) out.push('recreativo (21+)');
  if (d.hasMedical) out.push('medicinal');
  if (d.hasConsumption) out.push('salón de consumo');
  return yList(out);
};
const checkedOnEs = (d) => {
  const [y, m, day] = d.hoursChecked.split('-');
  return `${Number(day)} de ${MONTHS_ES[Number(m) - 1]} de ${y}`;
};
const clockEs = (min) => (min >= 24 * 60 ? 'medianoche' : timeEs(`${Math.floor(min / 60) % 12 || 12}:${String(min % 60).padStart(2, '0')} ${min >= 720 ? 'PM' : 'AM'}`));

const breadcrumbEs = (name, path) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${ORIGIN}/` },
    { '@type': 'ListItem', position: 2, name: 'Dispensarios cerca de El Paso', item: `${ORIGIN}/${OUT_DIR}/` },
    { '@type': 'ListItem', position: 3, name, item: `${ORIGIN}${path}` },
  ],
});
const faqHtmlEs = (faqs) =>
  faqs.map((f) => `<div class="faq-item">
          <h3>${esc(f.q)}</h3>
          <p>${esc(f.a)}</p>
        </div>`).join('\n        ');
const faqSchemaOf = (faqs) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

const townPageEs = (cityName, list) => {
  const city = CITIES[cityName];
  const cityEs = CITIES_ES[cityName];
  const path = townUrlEs(cityName);
  const open = list.filter((d) => !d.closed);
  const closed = list.filter((d) => d.closed);
  const ordered = [...open].sort((a, b) => (SPONSORS.has(b.id) ? 1 : 0) - (SPONSORS.has(a.id) ? 1 : 0));
  const sponsors = ordered.filter((d) => SPONSORS.has(d.id));
  const lounges = open.filter((d) => d.hasConsumption);
  const driveThru = open.filter(hasDriveThru);
  const late = open.filter(opensUntilMidnight);
  const medical = open.filter((d) => d.hasMedical);
  const sales = townSales(cityName);
  const byId = Object.fromEntries(ALL.map((d) => [d.id, d]));
  const top = sales.ranked.map(([id, total]) => [byId[id], total]).filter(([d]) => d && !d.closed).slice(0, 5);
  const latestEs = monthEs(SALES.latest);
  const first = SALES.ytdKeys[0];
  const ytdEs = `${MONTHS_ES_SHORT[Number(first.slice(5)) - 1]}–${MONTHS_ES_SHORT[Number(SALES.latest.slice(5)) - 1]} ${SALES.year}`;
  const yoy = sales.lastYear ? (sales.ytd - sales.lastYear) / sales.lastYear : null;
  const pending = SALES.mayChange.map(monthEs);
  const names = (arr) => yList(arr.map((d) => d.name));
  const withHours = open.find((d) => d.hours);

  const title = `Dispensarios en ${cityName}, NM: ${open.length} tiendas abiertas cerca de El Paso`;
  const description = `Los ${open.length} dispensarios abiertos en ${cityName}, Nuevo México, ${cityEs.drive}: direcciones, teléfonos, horarios, salones de consumo y las tiendas que más venden según el estado.`;

  const faqs = [
    {
      q: `¿Cuántos dispensarios hay en ${cityName}, NM?`,
      a: `${cityName} tiene ${open.length} dispensario${open.length === 1 ? '' : 's'} abierto${open.length === 1 ? '' : 's'} con licencia en nuestro directorio${closed.length ? `, además de ${closed.length} que ${closed.length === 1 ? 'cerró' : 'cerraron'}` : ''}.`,
    },
    {
      q: `¿Qué tan lejos está ${cityName} de El Paso?`,
      a: `${cityName} está ${cityEs.drive}. No hay cruce fronterizo en el camino; solo cruzas la línea estatal entre Texas y Nuevo México.`,
    },
    {
      q: `¿Hay un salón de consumo en ${cityName}?`,
      a: lounges.length
        ? `Sí. ${names(lounges)} ${lounges.length === 1 ? 'tiene' : 'tienen'} licencia para consumir en el lugar.`
        : `Ninguna de las tiendas abiertas en ${cityName} tiene licencia para consumir en el lugar por ahora.`,
    },
    {
      q: `¿Puedo comprar en ${cityName} con una identificación de Texas?`,
      a: 'Sí. Cualquier persona de 21 años o más puede comprar cannabis recreativo en Nuevo México con una identificación oficial vigente con foto, incluida una licencia de Texas. Llevarlo de regreso a Texas sigue siendo ilegal.',
    },
  ];

  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Dispensarios en ${cityName}, NM`,
    numberOfItems: ordered.length,
    itemListElement: ordered.map((d, i) => ({ '@type': 'ListItem', position: i + 1, name: d.name, url: `${ORIGIN}${urlFor(d)}` })),
  };
  const shopLine = (d) =>
    `<li><a href="${urlFor(d)}">${esc(d.name)}</a> — ${esc(d.address)}${d.phone ? ` · <a href="tel:+1${phoneDigits(d.phone)}">${esc(d.phone)}</a>` : ''}</li>`;

  return (
    head({
      title,
      description,
      path,
      keywords: [`dispensario ${cityName}`, `dispensarios en ${cityName} NM`, 'dispensario cerca de El Paso', 'mota cerca de El Paso', 'cannabis Nuevo México'].join(', '),
      structured: [itemList, breadcrumbEs(`${cityName}, NM`, path), faqSchemaOf(faqs)],
      place: `${cityName}, New Mexico`,
      geo: city.geo,
      lang: 'es',
      alternates: { en: townUrl(cityName), es: path },
    }) +
    `
<main class="article-container" id="main-content" tabindex="-1">
  <article>
    <nav class="breadcrumb-nav" aria-label="Ruta de navegación">
      <a href="/">Inicio</a>
      <span class="sep">›</span>
      <a href="/${OUT_DIR}/">Dispensarios cerca de El Paso</a>
      <span class="sep">›</span>
      <span>${esc(cityName)}, NM</span>
      <a class="lang-switch" href="${townUrl(cityName)}" lang="en" hreflang="en">🌐 English</a>
    </nav>

    <div class="article-header">
      <h1 class="article-title">Dispensarios en ${esc(cityName)}, NM: ${open.length} tiendas abiertas cerca de El Paso</h1>
      <div class="article-meta">
        <div class="article-meta-item">🏪 ${open.length} tiendas abiertas</div>
        <div class="article-meta-item">🚗 ${esc(cityEs.driveShort)}</div>
        ${lounges.length ? `<div class="article-meta-item">🛋 ${lounges.length} ${lounges.length === 1 ? 'salón' : 'salones'} de consumo</div>` : ''}
        <div class="article-meta-item">📊 Ventas del estado hasta ${esc(latestEs)}</div>
      </div>
    </div>

    <div class="article-content">
      <p>${esc(cityEs.blurb)}</p>
      <p>${esc(cityName)} está ${esc(cityEs.drive)}. Todas las tiendas de esta página tienen licencia de Nuevo México y venden a adultos de 21 años o más con identificación oficial con foto, incluida una licencia de Texas. También puedes <a href="/es/mapa-de-dispensarios.html">verlas en el mapa</a> o <a href="/es/ofertas.html">ver las ofertas de la semana</a>.</p>

      ${
        sponsors.length
          ? `<div class="method-box">
        <h2>Patrocinadores en ${esc(cityName)}</h2>
        <ul>
          ${sponsors.map(shopLine).join('\n          ')}
        </ul>
      </div>`
          : `<div class="method-box">
        <h2>¿Tienes una tienda en ${esc(cityName)}?</h2>
        <p>Actualizar tu ficha y compartir ofertas es gratis: <a href="/partner.html">reclama tu ficha</a>. Los patrocinadores aparecen primero en esta página, en el mapa y en la página de ofertas. <a href="/partnerships.html#packages">Ver el paquete de patrocinio →</a></p>
      </div>`
      }

      <h2 id="resumen">${esc(cityName)} de un vistazo</h2>
      <table class="measurements-table">
        <tbody>
          <tr><td><strong>Dispensarios abiertos</strong></td><td>${open.length}</td></tr>
          <tr><td><strong>Distancia desde El Paso</strong></td><td>${esc(cityEs.drive)}</td></tr>
          <tr><td><strong>También venta medicinal</strong></td><td>${medical.length} de ${open.length} tiendas</td></tr>
          <tr><td><strong>Salones de consumo</strong></td><td>${lounges.length ? esc(names(lounges)) : 'Ninguno por ahora'}</td></tr>
          <tr><td><strong>Abiertos hasta medianoche o más</strong></td><td>${late.length ? esc(names(late)) : 'Ninguno que lo publique'}</td></tr>
          <tr><td><strong>Servicio en auto (según nuestras fichas)</strong></td><td>${driveThru.length ? esc(names(driveThru)) : 'Ninguno registrado'}</td></tr>
          <tr><td><strong>Ventas, ${esc(latestEs)}</strong></td><td>${moneyEs(sales.month)}</td></tr>
          <tr><td><strong>Ventas, ${esc(ytdEs)}</strong></td><td>${moneyEs(sales.ytd)}${yoy !== null ? ` (${yoy >= 0 ? 'subieron' : 'bajaron'} ${pct(Math.abs(yoy))} frente a los mismos meses de ${Number(SALES.year) - 1})` : ''}</td></tr>
          <tr><td><strong>Parte de las ventas de la frontera</strong></td><td>${pct(sales.share)} de todas las ventas en Sunland Park, Santa Teresa, Anthony y Chaparral, ${esc(ytdEs)}</td></tr>
        </tbody>
      </table>
      <p class="topic-source">Las ventas son los totales que las tiendas reportaron a la División de Control de Cannabis de Nuevo México. ${pending.length ? `No incluimos ${esc(yList(pending))} porque el estado dice que algunas tiendas aún no terminan de reportarlos tras el cambio de su sistema de rastreo en septiembre de 2026.` : ''} <a href="/data.html">Ver todos los meses en el panel de ventas →</a></p>

      ${
        top.length
          ? `<h2 id="mas-vendidos">Las tiendas que más venden en ${esc(cityName)}</h2>
      <p>Ordenadas por las ventas reportadas al estado, ${esc(ytdEs)}. Las ventas muestran dónde compra la gente; no son una reseña.</p>
      <ol>
        ${top.map(([d, total]) => `<li><a href="${urlFor(d)}">${esc(d.name)}</a> — ${moneyEs(total)} · <a href="${esc(ShopSales.salesUrl(d.id))}">mes por mes</a></li>`).join('\n        ')}
      </ol>`
          : ''
      }

      <h2 id="todas">Todos los dispensarios abiertos en ${esc(cityName)}</h2>
      <table class="measurements-table">
        <thead>
          <tr><th>Dispensario</th><th>Dirección</th><th>Teléfono</th><th>Horario</th></tr>
        </thead>
        <tbody>
          ${ordered
            .map(
              (d) => `<tr>
            <td><a href="${urlFor(d)}">${esc(d.name)}</a>${SPONSORS.has(d.id) ? ' (Patrocinador)' : ''}<br /><small>${esc(offeringsEs(d))}${d.menu ? ` · <a href="${esc(d.menu)}" target="_blank" rel="noopener nofollow">Ver el menú →</a>` : ''}</small></td>
            <td>${esc(d.address)}</td>
            <td>${d.phone ? `<a href="tel:+1${phoneDigits(d.phone)}">${esc(d.phone)}</a>` : '—'}</td>
            <td>${d.hours ? hoursGroupsEs(d.hours).map(esc).join('<br />') : 'No publicado'}</td>
          </tr>`
            )
            .join('\n          ')}
        </tbody>
      </table>
      <p>${withHours ? `Los horarios vienen del sitio web de cada tienda, revisados el ${esc(checkedOnEs(withHours))}. Si el sitio de una tienda no publica su horario, lo decimos en vez de adivinar. En días festivos puede cambiar, así que llama antes de ir de noche. <a href="${LATE_URL_ES}">Ver quién abre hasta más tarde →</a>` : 'Llama antes de ir; los horarios cambian seguido.'}</p>

      ${
        lounges.length
          ? `<h2 id="salones">Dónde puedes consumir en el lugar</h2>
      <p>El cannabis comprado en Nuevo México no puede regresar a Texas ni usarse en público. Un salón con licencia es el lugar legal para usarlo ahí mismo.</p>
      <ul>
        ${lounges.map(shopLine).join('\n        ')}
      </ul>
      <p><a href="/es/salones-de-consumo.html">Todos los salones de consumo cerca de El Paso →</a></p>`
          : ''
      }

      ${
        closed.length
          ? `<h2 id="cerrados">Tiendas cerradas</h2>
      <p>Estas tiendas de ${esc(cityName)} cerraron. Las dejamos aquí para que quien las busque lo sepa antes de manejar hasta allá.</p>
      <ul>
        ${closed.map((d) => `<li>${esc(d.name)} — ${esc(d.address)}</li>`).join('\n        ')}
      </ul>`
          : ''
      }

      <h2 id="antes-de-ir">Antes de cruzar</h2>
      <div class="warning-box">
        <h3>Las reglas que importan</h3>
        <p>Lleva una identificación oficial con foto; debes tener 21 años o más. Nuevo México permite comprar hasta 2 onzas de flor, 16 gramos de concentrado y 800 miligramos en comestibles a la vez (<a href="/es/cuanto-puedo-comprar.html">calcula tu compra</a>). Lo que compres se queda en Nuevo México: llevarlo a Texas sigue siendo delito, y manejar drogado es ilegal en ambos estados.</p>
      </div>

      <h2 id="preguntas">Preguntas frecuentes sobre los dispensarios de ${esc(cityName)}</h2>
      <div class="faq-section">
        ${faqHtmlEs(faqs)}
      </div>

      <h2 id="mas">Otros pueblos de la frontera</h2>
      <ul>
        ${TOWN_ORDER.filter((t) => t !== cityName).map((t) => `<li><a href="${townUrlEs(t)}">Dispensarios en ${esc(t)}, NM</a> — ${esc(CITIES_ES[t].driveShort)}</li>`).join('\n        ')}
        <li><a href="${LATE_URL_ES}">Dispensarios abiertos tarde cerca de El Paso</a></li>
        <li><a href="/education/es/">Guías de cannabis en español</a></li>
      </ul>
    </div>
  </article>
</main>
` +
    tail
  );
};

const lateNightPageEs = () => {
  const path = LATE_URL_ES;
  const open = ALL.filter((d) => !d.closed);
  const withHours = open.filter((d) => d.hours);
  const latest = (d) => Math.max(...DAYS.map((day) => closeMin(d.hours[day]) || 0));
  const earliest = (d) => Math.min(...DAYS.map((day) => openMin(d.hours[day]) ?? 24 * 60));
  const midnight = withHours.filter((d) => latest(d) >= 24 * 60).sort((a, b) => earliest(a) - earliest(b));
  const eleven = withHours.filter((d) => latest(d) >= 23 * 60 && latest(d) < 24 * 60);
  const early = withHours.filter((d) => earliest(d) <= 7 * 60).sort((a, b) => earliest(a) - earliest(b));
  const byLatest = [...withHours].sort((a, b) => latest(b) - latest(a) || earliest(a) - earliest(b));
  const checked = withHours.length ? checkedOnEs(withHours[0]) : '';
  const unsourced24 = open.filter((d) => !d.hours && (d.tags || []).some((t) => /24 hours/i.test(t)));
  const driveLater = withHours.filter((d) => /drive-thru/i.test(d.hoursNote || ''));

  const title = 'Dispensarios abiertos tarde cerca de El Paso';
  const description = `Qué dispensarios cerca de El Paso cierran más tarde y abren más temprano, según el horario en el sitio web de cada tienda. ${midnight.length} cierran a medianoche al menos algunos días.`;
  const line = (d, extra) => `<li><a href="${urlFor(d)}">${esc(d.name)}</a>, <a href="${townUrlEs(d.city)}">${esc(d.city)}</a> — ${esc(extra)}</li>`;

  const faqs = [
    {
      q: '¿Qué dispensario cerca de El Paso cierra más tarde?',
      a: midnight.length
        ? `${yList(midnight.map((d) => d.name))} cierran a medianoche al menos algunos días, lo más tarde entre las tiendas que publican su horario en su propio sitio web.`
        : 'Ninguna de las tiendas que publican su horario cierra después de las 11 p. m.',
    },
    {
      q: '¿Qué dispensario cerca de El Paso abre más temprano?',
      a: early.length
        ? `${early[0].name}, en ${early[0].city}, abre a las ${clockEs(earliest(early[0]))}, lo más temprano entre las tiendas que publican su horario.`
        : 'Ninguna de las tiendas que publican su horario abre antes de las 7 a. m.',
    },
    {
      q: '¿Hay un dispensario abierto las 24 horas cerca de El Paso?',
      a: `Ninguna de las ${withHours.length} tiendas que publican su horario en su sitio web dice abrir las 24 horas.${unsourced24.length ? ` Nuestra ficha de ${yList(unsourced24.map((d) => d.name))} dice desde hace tiempo que abre las 24 horas, pero la tienda no tiene sitio web donde confirmarlo, así que llama antes de ir.` : ''}`,
    },
    {
      q: '¿Puedo consumir cannabis justo después de comprarlo de noche?',
      a: 'No en público ni en tu carro. En Nuevo México se permite en casa o en un salón de consumo con licencia, y llevarlo a Texas sigue siendo delito. Manejar drogado es ilegal en ambos estados.',
    },
  ];
  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Dispensarios abiertos tarde cerca de El Paso',
    numberOfItems: byLatest.length,
    itemListElement: byLatest.map((d, i) => ({ '@type': 'ListItem', position: i + 1, name: d.name, url: `${ORIGIN}${urlFor(d)}` })),
  };

  return (
    head({
      title,
      description,
      path,
      keywords: 'dispensario abierto tarde El Paso, dispensario abierto ahora El Paso, dispensario 24 horas El Paso, horario dispensarios Sunland Park, dispensario abierto medianoche',
      structured: [itemList, breadcrumbEs('Abiertos tarde', path), faqSchemaOf(faqs)],
      place: 'Sunland Park, New Mexico',
      geo: CITIES['Sunland Park'].geo,
      lang: 'es',
      alternates: { en: `/${OUT_DIR}/${LATE_FILE}`, es: path },
    }) +
    `
<main class="article-container" id="main-content" tabindex="-1">
  <article>
    <nav class="breadcrumb-nav" aria-label="Ruta de navegación">
      <a href="/">Inicio</a>
      <span class="sep">›</span>
      <a href="/${OUT_DIR}/">Dispensarios cerca de El Paso</a>
      <span class="sep">›</span>
      <span>Abiertos tarde</span>
      <a class="lang-switch" href="/${OUT_DIR}/${LATE_FILE}" lang="en" hreflang="en">🌐 English</a>
    </nav>

    <div class="article-header">
      <h1 class="article-title">Dispensarios abiertos tarde cerca de El Paso</h1>
      <div class="article-meta">
        <div class="article-meta-item">🌙 ${midnight.length} abiertos hasta medianoche</div>
        <div class="article-meta-item">🕖 ${early.length} abren a las 7 a. m. o antes</div>
        <div class="article-meta-item">📋 Horarios revisados el ${esc(checked)}</div>
      </div>
    </div>

    <div class="article-content">
      <p>El único dispensario de El Paso es <a href="${txUrl(TX)}" hreflang="en">solo para pacientes médicos registrados en Texas</a> (página en inglés) y cierra a las 6 PM, así que una vuelta de noche significa cruzar a Nuevo México. Cada horario de esta página viene del sitio web de la tienda, revisado el ${esc(checked)}. ${withHours.length} de las ${open.length} tiendas abiertas cerca de El Paso publican su horario ahí; para las demás, llama antes. En días festivos puede cambiar.</p>

      <div class="method-box">
        <h2>¿Tu tienda abre hasta tarde?</h2>
        <p>Si tu horario no aparece aquí, <a href="/partner.html">mándalo desde tu ficha gratuita</a>. Los patrocinadores aparecen primero en el mapa, en las páginas de cada pueblo y en la página de ofertas. <a href="/partnerships.html#packages">Ver el paquete de patrocinio →</a></p>
      </div>

      <h2 id="medianoche">Abiertos hasta medianoche</h2>
      ${midnight.length ? `<ul>
        ${midnight.map((d) => line(d, `hasta medianoche ${daysWhereEs(d.hours, (v) => closeMin(v) >= 24 * 60)}`)).join('\n        ')}
      </ul>` : '<p>Ninguna de las tiendas que publican su horario abre hasta medianoche.</p>'}
      ${driveLater.length ? `<p>Algunos servicios en auto abren más tarde que la tienda: ${driveLater.map((d) => `<a href="${urlFor(d)}">${esc(d.name)}</a>`).join(', ')}. Revisa su ficha para el horario.</p>` : ''}

      ${eleven.length ? `<h2 id="once">Abiertos hasta las 11 p. m.</h2>
      <ul>
        ${eleven.map((d) => line(d, `hasta las 11 p. m. ${daysWhereEs(d.hours, (v) => closeMin(v) >= 23 * 60)}`)).join('\n        ')}
      </ul>` : ''}

      <h2 id="temprano">Abiertos temprano</h2>
      ${early.length ? `<ul>
        ${early.map((d) => line(d, `abre a las ${clockEs(earliest(d))} ${daysWhereEs(d.hours, (v) => openMin(v) !== null && openMin(v) <= earliest(d))}`)).join('\n        ')}
      </ul>` : '<p>Ninguna de las tiendas que publican su horario abre antes de las 7 a. m.</p>'}

      <h2 id="horarios">Todas las tiendas con horario publicado, de la que cierra más tarde a la que cierra más temprano</h2>
      <table class="measurements-table">
        <thead>
          <tr><th>Dispensario</th><th>Pueblo</th><th>Horario</th></tr>
        </thead>
        <tbody>
          ${byLatest.map((d) => `<tr>
            <td><a href="${urlFor(d)}">${esc(d.name)}</a></td>
            <td><a href="${townUrlEs(d.city)}">${esc(d.city)}</a></td>
            <td>${hoursGroupsEs(d.hours).map(esc).join('<br />')}</td>
          </tr>`).join('\n          ')}
        </tbody>
      </table>
      ${unsourced24.length ? `<p>${esc(yList(unsourced24.map((d) => d.name)))} aparece en este sitio como abierto las 24 horas, pero no tiene sitio web donde confirmarlo. Llama antes de ir.</p>` : ''}

      <h2 id="antes-de-ir">Antes de manejar de noche</h2>
      <div class="warning-box">
        <h3>Las reglas siguen igual a medianoche</h3>
        <p>Lleva una identificación oficial con foto; debes tener 21 años o más. El cannabis comprado en Nuevo México no puede regresar a Texas, ni usarse en público o en tu carro. Un <a href="/es/salones-de-consumo.html">salón de consumo</a> con licencia es el lugar legal para usarlo ahí mismo, y manejar drogado es ilegal en ambos estados.</p>
      </div>

      <h2 id="preguntas">Preguntas frecuentes</h2>
      <div class="faq-section">
        ${faqHtmlEs(faqs)}
      </div>

      <h2 id="mas">Sigue leyendo</h2>
      <ul>
        ${TOWN_ORDER.map((t) => `<li><a href="${townUrlEs(t)}">Dispensarios en ${esc(t)}, NM</a></li>`).join('\n        ')}
        <li><a href="/es/mapa-de-dispensarios.html">El mapa de dispensarios</a></li>
        <li><a href="/es/cuanto-puedo-comprar.html">¿Cuánto puedo comprar?</a></li>
      </ul>
    </div>
  </article>
</main>
` +
    tail
  );
};

// ── Build ──────────────────────────────────────────────────────────
mkdirSync(OUT_DIR, { recursive: true });

for (const d of ALL) {
  if (!CITIES[d.city]) {
    console.error(`✖ ${d.name}: no city profile for "${d.city}" — add one to CITIES in this file`);
    process.exit(1);
  }
}

const byCity = {};
for (const d of ALL) (byCity[d.city] ||= []).push(d);
for (const list of Object.values(byCity)) list.sort((a, b) => (a.rank || 999) - (b.rank || 999));

const written = new Set(['index.html']);
writeFileSync(`${OUT_DIR}/index.html`, hubPage(byCity));

written.add(LATE_FILE);
writeFileSync(`${OUT_DIR}/${LATE_FILE}`, lateNightPage());
for (const [file, page] of [[CLOSEST_FILE, closestPage], [BEST_FILE, bestSellingPage], [NEW_FILE, newPage]]) {
  written.add(file);
  writeFileSync(`${OUT_DIR}/${file}`, page());
}

mkdirSync(ES_DIR, { recursive: true });
writeFileSync(`${ES_DIR}/${LATE_FILE_ES}`, lateNightPageEs());
for (const cityName of TOWN_ORDER) writeFileSync(`${ES_DIR}/${townFileEs(cityName)}`, townPageEs(cityName, byCity[cityName] || []));

for (const cityName of TOWN_ORDER) {
  const file = townFile(cityName);
  written.add(file);
  writeFileSync(`${OUT_DIR}/${file}`, townPage(cityName, byCity[cityName] || []));
}

for (const t of TEXAS_MEDICAL) {
  written.add(`${t.slug}.html`);
  writeFileSync(`${OUT_DIR}/${t.slug}.html`, texasPage(t));
}

let count = 0;
for (const d of ALL) {
  if (LEGACY[d.id]) continue;
  const file = `${slugFor(d)}.html`;
  if (written.has(file)) {
    console.error(`✖ slug collision: ${file} (${d.name})`);
    process.exit(1);
  }
  written.add(file);
  writeFileSync(`${OUT_DIR}/${file}`, dispensaryPage(d, byCity[d.city]));
  count++;
}

// A renamed shop keeps its old page address working. Each name in a
// listing's "oldSlugs" gets a small page that forwards to the current one.
// GitHub Pages cannot send a 301, so (as with /directory.html) the stub
// carries a canonical to the new page, noindex, a meta refresh and a
// location.replace(). sync-chrome skips any page with a meta refresh.
const redirectPage = (d) => {
  const to = `/${OUT_DIR}/${slugFor(d)}.html`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(d.name)} — The Green Border</title>
  <link rel="canonical" href="${ORIGIN}${to}" />
  <meta name="robots" content="noindex, follow" />
  <meta http-equiv="refresh" content="0; url=${to}" />
  <link rel="stylesheet" href="/css/brand.css?v=6c8dfc67" />
</head>
<body>
  <main><p>${esc(d.formerly || 'This shop')} is now ${esc(d.name)}.<br />
  <a href="${to}">Go to ${esc(d.name)} →</a></p></main>
  <script>location.replace('${to}' + location.search + location.hash);</script>
</body>
</html>
`;
};

for (const d of ALL) {
  for (const old of d.oldSlugs || []) {
    const file = `${old}.html`;
    if (written.has(file)) {
      console.error(`✖ old page name ${file} (${d.name}) is a live page`);
      process.exit(1);
    }
    written.add(file);
    writeFileSync(`${OUT_DIR}/${file}`, redirectPage(d));
  }
}

// A dispensary removed from the dataset should not leave an orphan page
// behind, indexed and unlinked.
for (const f of readdirSync(OUT_DIR)) {
  if (f.endsWith('.html') && !written.has(f)) {
    unlinkSync(`${OUT_DIR}/${f}`);
    console.log(`  removed stale page: ${OUT_DIR}/${f}`);
  }
}

console.log(`✔ built ${OUT_DIR}/index.html + ${TOWN_ORDER.length} town pages + ${count} dispensary pages (${Object.keys(byCity).length} towns)`);
console.log('  next: npm run sync:chrome -- --fix && npm run check:assets -- --fix');
