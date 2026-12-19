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
const head = ({ title, description, path, keywords, structured, place, geo }) => `<!DOCTYPE html>
<html lang="en">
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
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="/icons/icon-180.png" />
  <link rel="manifest" href="/site.webmanifest" />

  <!-- Local search signals — this site is about one metro and one border -->
  <meta name="geo.region" content="US-NM" />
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
  <meta property="og:locale" content="en_US" />

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${ORIGIN}/og-image.jpg" />

  <meta http-equiv="content-language" content="en-US" />
  <meta name="theme-color" content="#558203" />

  <!-- JSON-LD Structured Data -->
${structured.map((s) => `  <script type="application/ld+json">\n${jsonld(s)}\n  </script>`).join('\n\n')}

  <!-- Google AdSense -->
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8626644983261966" crossorigin="anonymous"></script>

  <!-- Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;0,9..144,700;1,9..144,700&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />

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
      a: `${d.name} is licensed for ${andList(offers)}${d.hasConsumption ? ', which means you can legally consume on the premises rather than in your car or hotel' : ''}. ${d.rating ? `It carries a ${d.rating}-star average across roughly ${d.reviewCount.toLocaleString()} public reviews.` : ''}`.trim(),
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
    ...(d.rating
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: String(d.rating),
            reviewCount: String(d.reviewCount),
            bestRating: '5',
          },
        }
      : {}),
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
        ${d.rating ? `<div class="article-meta-item">⭐ ${d.rating} (${d.reviewCount.toLocaleString()} reviews)</div>` : ''}
        <div class="article-meta-item">🚗 ${esc(city.driveShort)}</div>
      </div>
      <div class="article-tags">
        ${(d.tags || []).slice(0, 6).map((t) => `<span class="article-tag">${esc(tagText(t))}</span>`).join('\n        ')}
      </div>
    </div>

    <div class="article-content">
      ${d.closed ? `<p><strong>This shop has closed.</strong> ${esc(d.name)} at ${esc(address)} is no longer open. The open shops nearby are listed below.</p>
      ` : ''}<p><strong>${esc(d.name)}</strong> is a licensed New Mexico cannabis dispensary in ${esc(d.city)}, ${esc(city.drive)}. It is licensed for ${esc(andList(offers))}${d.hasConsumption ? ' — one of the few shops on the border where you can legally consume on site' : ''}. If you are searching for weed near El Paso, this is one of the closest legal options to the 915.</p>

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
          ${d.rating ? `<tr><td><strong>Rating</strong></td><td>${d.rating} ★ across ${d.reviewCount.toLocaleString()} public reviews</td></tr>` : ''}
          ${d.website ? `<tr><td><strong>Website</strong></td><td><a href="${esc(d.website)}" target="_blank" rel="noopener nofollow">Visit ${esc(d.name)} →</a></td></tr>` : ''}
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
        <h4>Before you drive over</h4>
        <p>Bring a valid government photo ID — a Texas license is fine, and you must be 21 or older. Cannabis bought in New Mexico has to stay in New Mexico: carrying it back across the state line into Texas is still a criminal offense, and driving under the influence is illegal in both states. Most border shops take cash or debit; card acceptance varies.</p>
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
              `<li><a href="${urlFor(o)}">${esc(o.name)}</a> — ${esc(o.address)}${o.rating ? ` · ${o.rating} ★` : ''}</li>`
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
        <li><a href="/education/first-dispensary-visit-checklist-what-to-expect.html">Your first dispensary visit: what to expect</a></li>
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
          text: 'No. Recreational and medical cannabis dispensaries are not legal in Texas, so there are none inside El Paso city limits. The closest legal dispensaries are in New Mexico — Sunland Park is about 15 minutes from downtown El Paso.',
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
          <tr><th>Dispensary</th><th>Address</th><th>Offerings</th><th>Rating</th></tr>
        </thead>
        <tbody>
          ${list
            .map(
              (d) => `<tr>
            <td><a href="${urlFor(d)}">${esc(d.name)}</a></td>
            <td>${esc(d.address)}</td>
            <td>${d.closed ? 'Closed' : esc(andList(offerings(d)))}</td>
            <td>${d.rating ? `${d.rating} ★` : '—'}</td>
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
    <p>All ${total} open, licensed cannabis dispensaries within a short drive of the 915 — Sunland Park, Chaparral, Santa Teresa and Anthony, New Mexico. Addresses, phone numbers, ratings and how long the drive actually takes.</p>
  </div>

  <div class="article-content">
    <p>There are no dispensaries inside El Paso, because Texas has not legalized cannabis sales. Every shop below is in New Mexico, where adult-use cannabis is legal for anyone 21 and older with a valid photo ID — a Texas license included. The nearest of them is closer to downtown El Paso than most of the east side.</p>

    <p>Heading over late? See <a href="/${OUT_DIR}/${LATE_FILE}">which shops are open latest</a>.</p>

    <p>New to this? Start with the <a href="/el-paso-cannabis.html">complete cannabis near El Paso guide</a>, or read <a href="/education/new-mexico-vs-texas-cannabis-laws-border-guide.html">what the law actually says on each side of the line</a>.</p>

    ${cityOrder.map(section).join('\n')}

    <h2 id="faq">Frequently Asked Questions</h2>
    <div class="faq-section">
      <div class="faq-item">
        <h3>Are there dispensaries in El Paso, Texas?</h3>
        <p>No. Cannabis dispensaries are not legal in Texas, so none operate inside El Paso city limits. The closest legal shops are across the New Mexico line in Sunland Park — about 15 minutes from downtown.</p>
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
      <p>${esc(cityName)} is ${esc(city.drive)}. Every shop below is licensed by New Mexico and open to adults 21 and older with a valid photo ID, a Texas license included. You can also <a href="/dispensary-map.html">see them on the map</a> or <a href="/deals.html">check this week's deals</a>.</p>

      ${
        sponsors.length
          ? `<div class="method-box">
        <h4>${esc(cityName)} sponsors</h4>
        <ul>
          ${sponsors.map(shopLine).join('\n          ')}
        </ul>
      </div>`
          : `<div class="method-box">
        <h4>Run a shop in ${esc(cityName)}?</h4>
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
            <td><a href="${urlFor(d)}">${esc(d.name)}</a>${SPONSORS.has(d.id) ? ' (Sponsor)' : ''}</td>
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
        <h4>The rules that matter</h4>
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
      <p>There are no dispensaries in El Paso, so a late run means crossing into New Mexico. Every time on this page comes from the shop's own website, checked ${esc(checked)}. ${withHours.length} of the ${open.length} open shops near El Paso list their hours there; for the rest, call ahead. Holiday hours can differ.</p>

      <div class="method-box">
        <h4>Run a shop that's open late?</h4>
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
        <h4>The rules still apply at midnight</h4>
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

for (const cityName of TOWN_ORDER) {
  const file = townFile(cityName);
  written.add(file);
  writeFileSync(`${OUT_DIR}/${file}`, townPage(cityName, byCity[cityName] || []));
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
