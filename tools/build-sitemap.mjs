#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════
   Sitemap builder — `npm run build:sitemap`

   sitemap.xml was hand-maintained, which meant it listed pages that no
   longer existed, carried lastmod dates frozen at 2026-03-31, and — the
   expensive part — did not list pages that did exist. Adding 41 more
   pages by hand was not going to go any better.

   So the sitemap is derived: every git-tracked HTML page that is not
   noindexed, at the URL its own <link rel="canonical"> declares.

   lastmod is the day (El Paso time) of the newest commit that changed what
   a reader or a search engine sees on the page: its <title>, its meta
   description and the words outside the shared header, footer, scripts and
   generated "More from The Green Border" box. It used to be the file's last
   commit, and since every build rewrites asset hashes, tracking tags and the
   chrome on every page, every entry ended up with the same date, which
   tells Google nothing. A page with unsaved text changes gets today.
   Needs full git history (git fetch --unshallow on a shallow clone).

   Priority is a hint, not a ranking lever. The scale here is simply:
   home > the two hub pages > everything else > redirect stubs.
   ═══════════════════════════════════════════════════════════════════ */

import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync, execSync } from 'node:child_process';

const ORIGIN = 'https://greenborder.org';

// Pages that exist for machines or errors, not for searchers.
const EXCLUDE = new Set(['404.html']);

const PRIORITY = [
  [/^https:\/\/greenborder\.org\/$/, 1.0, 'weekly'],
  [/\/dispensaries\/$/, 0.95, 'weekly'],
  [/\/el-paso-cannabis\.html$/, 0.95, 'weekly'],
  [/\/dispensaries\//, 0.8, 'weekly'],
  [/\/news\.html$/, 0.9, 'daily'],
  [/\/education\//, 0.7, 'monthly'],
  [/\/articles\//, 0.6, 'monthly'],
  [/\/data\.html$/, 0.8, 'weekly'],
];

const rank = (url) => {
  for (const [re, priority, changefreq] of PRIORITY)
    if (re.test(url)) return { priority, changefreq };
  return { priority: 0.7, changefreq: 'monthly' };
};

const git = (args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'] });

const decode = (t) =>
  t.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;|&rsquo;|&lsquo;/g, "'").replace(/&[a-z]+;|&#\d+;/g, ' ');

/** What a reader sees: title, description and the words outside the chrome and generated boxes. */
export function readerText(html) {
  const title = (html.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || '';
  const desc = (html.match(/<meta\s+name="description"\s+content="([^"]*)"/i) || [])[1] || '';
  let body = (html.match(/<body[\s\S]*<\/body>/i) || [html])[0];
  body = body
    .replace(/<!-- BEGIN:(header|footer|news-related)\b[\s\S]*?<!-- END:\1 -->/g, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  return [title, desc, body].map((t) => decode(t).replace(/\s+/g, ' ').trim()).join('\n');
}

const denverDay = (when) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Denver', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(when));

const lastmod = (file) => {
  const today = denverDay(Date.now());
  let commits = [];
  try {
    commits = git(['log', '--format=%H %cI', '--', file]).trim().split('\n').filter(Boolean).map((l) => l.split(' '));
  } catch {
    /* untracked or no history yet */
  }
  if (!commits.length) return today;
  const at = (sha) => {
    try {
      return readerText(git(['show', `${sha}:${file}`]));
    } catch {
      return null;
    }
  };
  if (readerText(readFileSync(file, 'utf8')) !== at(commits[0][0])) return today;
  for (let i = 0; i < commits.length; i++) {
    const before = i + 1 < commits.length ? at(commits[i + 1][0]) : null;
    if (at(commits[i][0]) !== before) return denverDay(commits[i][1]);
  }
  return denverDay(commits[commits.length - 1][1]);
};

if (execSync('git rev-parse --is-shallow-repository', { encoding: 'utf8' }).trim() === 'true') {
  console.error('✖ shallow clone: run `git fetch --unshallow` so page dates come from full history');
  process.exit(1);
}

const files = execSync("git ls-files -- '*.html'", { encoding: 'utf8' })
  .split('\n')
  .filter(Boolean)
  .filter((f) => !f.startsWith('partials/') && !EXCLUDE.has(f));

const entries = [];
const skipped = [];

for (const file of files) {
  const html = readFileSync(file, 'utf8');

  const robots = html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i)?.[1] || '';
  if (/noindex/i.test(robots)) {
    skipped.push(`${file} (noindex)`);
    continue;
  }

  const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i)?.[1];
  if (!canonical) {
    console.error(`✖ ${file}: no <link rel="canonical"> — cannot place it in the sitemap`);
    process.exit(1);
  }

  entries.push({ url: canonical, file, ...rank(canonical) });
}

// Sorted by priority so the file reads as an outline of the site, and
// deterministically by URL within a tier so diffs stay small.
entries.sort((a, b) => b.priority - a.priority || a.url.localeCompare(b.url));

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Generated by tools/build-sitemap.mjs — do not edit by hand.
     Run: npm run build:sitemap -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (e) => `  <url>
    <loc>${e.url}</loc>
    <lastmod>${lastmod(e.file)}</lastmod>
    <changefreq>${e.changefreq}</changefreq>
    <priority>${e.priority.toFixed(2)}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

const before = (() => {
  try {
    return readFileSync('sitemap.xml', 'utf8');
  } catch {
    return '';
  }
})();

writeFileSync('sitemap.xml', xml);
console.log(
  `${before === xml ? '✔ sitemap.xml unchanged' : '✔ wrote sitemap.xml'} — ${entries.length} URLs` +
    (skipped.length ? `, ${skipped.length} skipped (${skipped.join(', ')})` : '')
);
