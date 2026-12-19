#!/usr/bin/env node
// ============================================
// NEWS SECTION BUILDER
// ============================================
// Reads data/articles.js and writes:
//   • news.html — the filter chips, featured story, card grid and
//     ItemList structured data (between BEGIN:news-* / END:news-*)
//   • news/<category>/index.html — one page per category that has
//     articles, built from news.html
//   • articles/<slug>.html — the category tag (a link to its category
//     page), "articleSection" in the NewsArticle data, and a "More from
//     The Green Border" box of related stories
//   • feed.xml — the news items
// Usage: node tools/build-news.mjs          write everything
//        node tools/build-news.mjs --check  fail if anything is stale
// sync-chrome, sync-tracking and check-assets still own the shared
// header, footer, tracking and asset versions on every page.

import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ORIGIN = 'https://greenborder.org';
const CHECK = process.argv.includes('--check');

global.window = global.window || {};
require('../data/articles.js');
const CATS = global.window.TGB_NEWS_CATEGORIES;
const ARTICLES = [...global.window.TGB_ARTICLES].map((a, i) => ({ ...a, order: i }));
ARTICLES.sort((a, b) => b.date.localeCompare(a.date) || a.order - b.order);

const fail = [];
const catById = Object.fromEntries(CATS.map((c) => [c.id, c]));

// ── Validate the list against the files ────────────────────────────
const files = readdirSync('articles').filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5));
for (const f of files) if (!ARTICLES.some((a) => a.slug === f)) fail.push(`articles/${f}.html is not in data/articles.js`);
const seen = new Set();
for (const a of ARTICLES) {
  if (!files.includes(a.slug)) fail.push(`data/articles.js: no file articles/${a.slug}.html`);
  if (seen.has(a.slug)) fail.push(`data/articles.js: ${a.slug} is listed twice`);
  seen.add(a.slug);
  if (!catById[a.category]) fail.push(`data/articles.js: ${a.slug} has unknown category "${a.category}"`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(a.date)) fail.push(`data/articles.js: ${a.slug} has a bad date "${a.date}"`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.slug)) fail.push(`data/articles.js: slug "${a.slug}" should be lowercase words joined by hyphens`);
  for (const k of ['title', 'excerpt', 'readMin']) if (!a[k]) fail.push(`data/articles.js: ${a.slug} is missing ${k}`);
}
if (fail.length) {
  console.error(`✖ news: ${fail.length} problem(s):\n  ` + fail.join('\n  '));
  process.exit(1);
}

// ── Helpers ────────────────────────────────────────────────────────
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const longDate = (d) => `${MONTHS[Number(d.slice(5, 7)) - 1]} ${Number(d.slice(8))}, ${d.slice(0, 4)}`;
const shortDate = (d) => `${MONTHS[Number(d.slice(5, 7)) - 1].slice(0, 3)} ${Number(d.slice(8))}, ${d.slice(0, 4)}`;
const url = (a) => `/articles/${a.slug}.html`;
const catUrl = (c) => `/news/${c.slug}/`;
// Default card photo: Matthew Brodeur on Unsplash (free Unsplash License).
const DEFAULT_IMG = 'https://images.unsplash.com/photo-1498671546682-94a232c26d17?w=1200&q=80';
const img = (a) => a.image || DEFAULT_IMG;
const alt = (a) => a.imageAlt || (a.image ? 'The Green Border' : 'Close-up of a cannabis plant');
const arrow = '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>';
const used = CATS.filter((c) => ARTICLES.some((a) => a.category === c.id));
const inCat = (c) => ARTICLES.filter((a) => a.category === c.id);

const region = (text, name, body, file) => {
  const re = new RegExp(`(<!-- BEGIN:${name}[^\\n]*-->)[\\s\\S]*?\\n([ \\t]*<!-- END:${name} -->)`);
  if (!re.test(text)) {
    fail.push(`${file}: missing BEGIN:${name} / END:${name} markers`);
    return text;
  }
  const inner = body.replace(/\s+$/, '');
  return text.replace(re, (_, a, b) => (inner ? `${a}\n${inner}\n${b}` : `${a}\n${b}`));
};

// ── news.html pieces ───────────────────────────────────────────────
const filters = (active, live) => `    <div class="hero-stat-row">
      <span class="stat-pill"><strong id="stat-story-count" data-lg-count>${active ? inCat(active).length : ARTICLES.length}</strong> Stories</span>
      <span class="stat-pill"><strong data-lg-count>${used.length}</strong> Topics</span>
      <span class="stat-pill">🗓️ Updated ${MONTHS[Number(ARTICLES[0].date.slice(5, 7)) - 1]} ${ARTICLES[0].date.slice(0, 4)}</span>
    </div>
  </div>

  <!-- Category Filters -->
  <nav class="filter-scroll"${live ? ' data-live' : ''} aria-label="News topics">
    <a class="category-filter${active ? '' : ' active'}" href="/news.html" data-filter="all"${active ? '' : ' aria-current="true"'}>All Stories <span class="count">${ARTICLES.length}</span></a>
    ${used
      .map(
        (c) =>
          `<a class="category-filter${active === c ? ' active' : ''}" href="${catUrl(c)}" data-filter="${c.id}"${active === c ? ' aria-current="true"' : ''}>${esc(c.label)} <span class="count">${inCat(c).length}</span></a>`
      )
      .join('\n    ')}
  </nav>`;

const featured = (a) =>
  a
    ? `<section class="news-block" id="featured-section" data-category="${a.category}">
  <a href="${url(a)}" class="news-card lg-sheen featured-card block no-underline">
    <div class="featured-grid">
      <div class="featured-media">
        <img src="${esc(img(a))}" alt="${esc(alt(a))}" width="1200" height="630" fetchpriority="high" decoding="async">
        <span class="tag tag-featured">★ Featured</span>
      </div>
      <div class="featured-body">
        <div class="flex flex-wrap items-center gap-3 mb-4">
          <span class="text-xs text-gray-500">${longDate(a.date)}</span>
          <span class="w-1 h-1 rounded-full bg-gray-600"></span>
          <span class="text-xs text-red-400 font-medium">${esc(catById[a.category].label)}</span>
          <span class="w-1 h-1 rounded-full bg-gray-600"></span>
          <span class="text-xs text-gray-500">${a.readMin} min read</span>
        </div>
        <h2 class="featured-title font-bold text-white">${esc(a.title)}</h2>
        <p class="featured-excerpt text-gray-400">${esc(a.excerpt)}</p>
        <div class="flex flex-wrap items-center gap-4">
          <span class="text-sm text-gray-500">By El Paso Cannabis Club</span>
          <span class="read-more text-emerald-400 font-semibold text-sm flex items-center gap-1">Read the Story ${arrow}</span>
        </div>
      </div>
    </div>
  </a>
</section>`
    : '';

const card = (a) => `    <!-- ${esc(a.slug)} -->
    <a href="${url(a)}" class="news-card lg-sheen article-card no-underline" data-category="${a.category}">
      <figure class="card-media">
        <img src="${esc(img(a))}" alt="${esc(alt(a))}" width="800" height="500" loading="lazy" decoding="async">
        <span class="tag tag-policy">${esc(catById[a.category].label)}</span>
      </figure>
      <div class="card-body">
        <div class="flex items-center gap-3 mb-3">
          <time class="text-xs text-gray-500" datetime="${a.date}">${shortDate(a.date)}</time>
          <span class="w-1 h-1 rounded-full bg-gray-600"></span>
          <span class="text-xs text-gray-500">${a.readMin} min read</span>
        </div>
        <h3 class="text-white font-semibold">${esc(a.title)}</h3>
        <p class="card-excerpt text-gray-500 text-sm">${esc(a.excerpt)}</p>
        <span class="read-more text-emerald-400 font-semibold text-sm flex items-center gap-1">Read More ${arrow}</span>
      </div>
    </a>
`;

const itemList = (list, name) => `  <script type="application/ld+json">
  ${JSON.stringify(
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name,
      itemListElement: list.map((a, i) => ({ '@type': 'ListItem', position: i + 1, url: `${ORIGIN}${url(a)}`, name: a.title })),
    },
    null,
    2
  ).replace(/\n/g, '\n  ')}
  </script>`;

const fillNews = (text, active) => {
  const list = active ? inCat(active) : ARTICLES;
  let t = text;
  t = region(t, 'news-itemlist', itemList(list, active ? `${active.label} — The Green Border News` : 'The Green Border News'), 'news.html');
  t = region(t, 'news-filters', filters(active, !active), 'news.html');
  t = region(t, 'news-featured', active ? '' : featured(ARTICLES[0]), 'news.html');
  t = region(t, 'news-grid', list.map(card).join('\n'), 'news.html');
  return t;
};

// ── Category pages, from news.html ─────────────────────────────────
const categoryPage = (base, c) => {
  const path = catUrl(c);
  const full = `${ORIGIN}${path}`;
  const title = `${c.label} News for El Paso | The Green Border`;
  const description = `${c.blurb} ${inCat(c).length} ${inCat(c).length === 1 ? 'story' : 'stories'} from The Green Border.`;
  let t = fillNews(base, c);
  const sub = (re, val) => {
    if (!re.test(t)) fail.push(`news.html: category page could not replace ${re}`);
    t = t.replace(re, val);
  };
  sub(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  sub(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(description)}" />`);
  sub(/<meta name="keywords" content="[^"]*" \/>/, `<meta name="keywords" content="${esc(`${c.label.toLowerCase()} cannabis news, El Paso cannabis news, Sunland Park cannabis, New Mexico cannabis news`)}" />`);
  sub(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${full}" />`);
  sub(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${full}" />`);
  sub(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${esc(title)}" />`);
  sub(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${esc(c.blurb)}" />`);
  sub(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${esc(title)}" />`);
  sub(/<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${esc(c.blurb)}" />`);
  sub(/"@type": "CollectionPage",[\s\S]*?"url": "[^"]*"/, `"@type": "CollectionPage",\n    "headline": ${JSON.stringify(`${c.label} — The Green Border News`)},\n    "description": ${JSON.stringify(c.blurb)},\n    "url": "${full}"`);
  sub(/("name": "News",\s*"item": "https:\/\/greenborder\.org\/news\.html"\s*\})/, `$1,\n      {\n        "@type": "ListItem",\n        "position": 3,\n        "name": ${JSON.stringify(c.label)},\n        "item": "${full}"\n      }`);
  sub(/<h1 class="news-title[^"]*">[\s\S]*?<\/h1>/, `<h1 class="news-title font-bold text-white">${esc(c.label)} <span class="lg-gradient-text">News</span></h1>`);
  sub(/<p class="news-sub[^"]*">[\s\S]*?<\/p>/, `<p class="news-sub text-gray-400">${esc(c.blurb)} <a href="/news.html" class="text-emerald-400">All stories →</a></p>`);
  return t;
};

// ── Articles: category tag, articleSection, related stories ────────
const related = (a) => {
  const same = ARTICLES.filter((x) => x !== a && x.category === a.category).slice(0, 3);
  const others = ARTICLES.filter((x) => x !== a && !same.includes(x));
  const pick = [...same, ...others].slice(0, 3);
  const c = catById[a.category];
  return `    <section class="border-t border-gray-700 pt-8 mb-12" aria-labelledby="related-heading">
      <h3 id="related-heading" class="text-xl font-bold text-white mb-6">More from The Green Border</h3>
      <ul class="space-y-3">
        ${pick.map((x) => `<li><a href="${url(x)}" class="text-emerald-400 hover:underline">${esc(x.title)}</a> <span class="text-xs text-gray-400">· ${esc(catById[x.category].label)} · ${shortDate(x.date)}</span></li>`).join('\n        ')}
      </ul>
      <p class="mt-6"><a href="${catUrl(c)}" class="text-emerald-400 font-semibold hover:underline">All ${esc(c.label)} stories →</a></p>
    </section>`;
};

const fillArticle = (a, text) => {
  const c = catById[a.category];
  const file = `articles/${a.slug}.html`;
  let t = text;
  const hdr = t.indexOf('<!-- Article Header -->');
  if (hdr < 0) {
    fail.push(`${file}: no "<!-- Article Header -->" comment`);
    return t;
  }
  const tagRe = /<(span|a) class="tag(?: no-underline)?"[^>]*>[\s\S]*?<\/\1>/;
  const after = t.slice(hdr);
  if (!tagRe.test(after)) fail.push(`${file}: no category tag in the article header`);
  t = t.slice(0, hdr) + after.replace(tagRe, `<a class="tag no-underline" href="${catUrl(c)}">${esc(c.label)}</a>`);
  // articleSection, right after the NewsArticle headline
  if (!/"@type": "NewsArticle"/.test(t)) fail.push(`${file}: no NewsArticle structured data`);
  t = t.replace(/\n\s*"articleSection": "[^"]*",/, '');
  t = t.replace(/("@type": "NewsArticle",\s*\n(\s*)"headline": "[^"]*",)/, `$1\n$2"articleSection": ${JSON.stringify(c.label)},`);
  // related stories, before "Back to News"
  const block = `<!-- BEGIN:news-related — generated by tools/build-news.mjs, do not edit here -->\n${related(a)}\n    <!-- END:news-related -->`;
  if (/<!-- BEGIN:news-related/.test(t)) t = t.replace(/<!-- BEGIN:news-related[\s\S]*?<!-- END:news-related -->/, block);
  else if (t.includes('    <!-- Back to News -->')) t = t.replace('    <!-- Back to News -->', `    ${block}\n\n    <!-- Back to News -->`);
  else fail.push(`${file}: no "<!-- Back to News -->" comment to put related stories before`);
  return t;
};

// ── feed.xml ───────────────────────────────────────────────────────
const rfcDate = (d) => {
  const dt = new Date(`${d}T12:00:00-07:00`);
  return dt.toUTCString().replace('GMT', '+0000');
};
const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const feedItems = ARTICLES.map(
  (a) => `    <item>
      <title>${xml(a.title)}</title>
      <link>${ORIGIN}${url(a)}</link>
      <guid>${ORIGIN}${url(a)}</guid>
      <pubDate>${rfcDate(a.date)}</pubDate>
      <description>${xml(a.excerpt)}</description>
      <category>${xml(catById[a.category].label)}</category>
    </item>`
).join('\n');

// ── Home page: the newest story ────────────────────────────────────
const homeNews = (a) => `    <a href="${url(a)}" class="news-card lg-sheen rounded-2xl overflow-hidden reveal lg:col-span-2 block no-underline transition hover:transform hover:translate-y-[-4px]">
      <div class="h-52 relative overflow-hidden">
        <img src="${esc(img(a))}" alt="${esc(alt(a))}" class="w-full h-full object-cover" loading="lazy" decoding="async">
        <div class="absolute bottom-4 left-4">
          <span class="tag" style="background:rgba(126, 240, 192, 0.2);color: #7EF0C0;border:1px solid rgba(126, 240, 192, 0.3);">Latest</span>
        </div>
      </div>
      <div class="p-6">
        <div class="flex items-center gap-3 mb-3">
          <time class="text-xs text-gray-500" datetime="${a.date}">${longDate(a.date)}</time>
          <span class="w-1 h-1 rounded-full bg-gray-600"></span>
          <span class="text-xs text-emerald-400 font-medium">${esc(catById[a.category].label)}</span>
        </div>
        <h3 class="text-white font-semibold text-xl leading-snug mb-3">${esc(a.title)}</h3>
        <p class="text-gray-500 text-sm leading-relaxed mb-4">${esc(a.excerpt)}</p>
        <span class="text-emerald-400 font-semibold text-sm hover:underline flex items-center gap-1">Read Article ${arrow}</span>
      </div>
    </a>`;

// ── Write or check ─────────────────────────────────────────────────
const outputs = new Map();
const newsSrc = readFileSync('news.html', 'utf8');
const newsOut = fillNews(newsSrc);
outputs.set('news.html', newsOut);
for (const c of used) outputs.set(`news/${c.slug}/index.html`, categoryPage(newsOut, c));
for (const a of ARTICLES) {
  const f = `articles/${a.slug}.html`;
  outputs.set(f, fillArticle(a, readFileSync(f, 'utf8')));
}
let feed = readFileSync('feed.xml', 'utf8');
feed = region(feed, 'news-items', feedItems, 'feed.xml');
feed = feed.replace(/<lastBuildDate>[^<]*<\/lastBuildDate>/, `<lastBuildDate>${rfcDate(ARTICLES[0].date)}</lastBuildDate>`);
outputs.set('feed.xml', feed);
outputs.set('index.html', region(readFileSync('index.html', 'utf8'), 'home-news', homeNews(ARTICLES[0]), 'index.html'));

if (fail.length) {
  console.error(`✖ news: ${fail.length} problem(s):\n  ` + fail.join('\n  '));
  process.exit(1);
}

// A category page for a category with no articles left is removed.
const keep = new Set(used.map((c) => c.slug));
const stale = existsSync('news') ? readdirSync('news').filter((d) => !keep.has(d)) : [];

// Category pages get their shared chrome from sync-chrome and their
// asset versions from check-assets, so --check compares only the parts
// this builder owns: everything for news.html, articles and the feed,
// and the generated regions for category pages.
const owned = (f, text) =>
  f.startsWith('news/')
    ? [...text.matchAll(/<!-- BEGIN:news-[\s\S]*?<!-- END:news-[a-z]+ -->/g)].map((m) => m[0]).join('\n') +
      (text.match(/<title>[^<]*<\/title>/) || [''])[0] +
      (text.match(/<link rel="canonical"[^>]*>/) || [''])[0]
    : text;

if (CHECK) {
  const stalePaths = [];
  for (const [f, text] of outputs) {
    if (!existsSync(f)) stalePaths.push(`${f} (missing)`);
    else if (owned(f, readFileSync(f, 'utf8')) !== owned(f, text)) stalePaths.push(f);
  }
  for (const d of stale) stalePaths.push(`news/${d}/ (category has no articles)`);
  if (stalePaths.length) {
    console.error(`✖ news section is out of date — run npm run build:news:\n  ` + stalePaths.join('\n  '));
    process.exit(1);
  }
  console.log(`✔ news: ${ARTICLES.length} articles in ${used.length} categories, news page, category pages, articles and feed up to date`);
} else {
  for (const [f, text] of outputs) {
    if (f.startsWith('news/')) {
      mkdirSync(f.slice(0, f.lastIndexOf('/')), { recursive: true });
    }
    if (!existsSync(f) || readFileSync(f, 'utf8') !== text) writeFileSync(f, text);
  }
  for (const d of stale) rmSync(`news/${d}`, { recursive: true, force: true });
  console.log(`✔ news: wrote news.html, ${used.length} category pages, ${ARTICLES.length} articles and feed.xml`);
}
