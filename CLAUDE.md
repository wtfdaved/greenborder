# The Green Border — code notes

## Sales dashboard (`data.html`)

A plain-language dashboard of monthly cannabis sales for the shops in
Sunland Park, Santa Teresa, Anthony and Chaparral, NM, written for
shoppers, not analysts. Every figure is a straight sum of the state's
numbers; nothing is estimated or smoothed.

### Files

| File | Job |
|------|-----|
| `data.html` | Holds the data: `rawData` (one row per shop per month), `monthLabels`, `monthKeys`, then sets `window.TGB_SALES`. No dashboard logic lives in the page. |
| `js/sales-stats.js` | Pure math (no DOM). Builds the model: month totals, towns, rankings, changes vs. last month and last year, movers, shop histories, `?store=` lookup. Runs in Node for tests. |
| `js/sales-dashboard.js` | Draws the page from that model with Chart.js 4.5.1 (pinned). Links each shop to its directory listing through `data/shop-sales-links.js`. |
| `data/shop-sales-links.js` | The one shared key between the directory and the sales data: directory id → the state's sales names. Read by the dashboard, home page cards, map, quiz and generated shop pages. Sales names with no listing sit in `NOT_IN_DIRECTORY` with the reason. |
| `css/sales-dashboard.css` | All dashboard styling, `sd-` prefix, palette tokens only. |
| `tests/sales-stats.test.mjs` | Part of `npm test`. Checks every kind of figure against plain sums of `rawData` and against the state CSV grand totals and town sums. |

### Adding a month

1. Add the month's rows to `rawData` in `data.html` (same row format;
   the block must still end with a line that is exactly `    ];`).
2. Append the month to the END of `monthKeys` (`"2026-11"`) and
   `monthLabels` (`"Nov 2026"`).
3. Update the other places `tools/check-data.mjs` checks: add the
   state's export as `<Month> <Year>.csv` in the repo root, add it to
   `CSV_MONTHS` in `tools/check-data.mjs`, and update
   `sales-data-2026.js`. (`tests/sales-stats.test.mjs` finds the CSV by
   its name on its own.)
4. `npm test`. `tools/check-shop-links.mjs` fails if the new month has
   a sales name that is in neither list of `data/shop-sales-links.js`.
   Link it to a listing only if it meets a rule at the top of that file
   (same name and address, same license, or the listing names the old
   name). If you can't be sure, add it to `NOT_IN_DIRECTORY` with the
   reason and flag it for David. Never guess a link.

5. `npm run build:pages`. The four town pages
   (`dispensaries/<town>-nm.html`) quote the newest month that is not
   in `MAY_CHANGE` and the year to date through it, read straight from
   `data.html`, so they only change when this runs.

Nothing else on the page needs editing: the month picker, hero badges,
headline, charts, town cards, rankings and year-over-year view all read
the newest month from `monthKeys`. `MAY_CHANGE` at the top of
`js/sales-dashboard.js` lists months the state says may still go up
(Sep and Oct 2026, after its tracking-system switch); take a month out
once the state finalizes it.

### Behaviour worth knowing

- **Names.** Rows are grouped by `dba`. `NAME_FIXES` in
  `sales-stats.js` merges two spellings that never report in the same
  month (`St Canapa`, `UFORIA`). Renamed shops and new licenses stay
  separate, so no history is invented.
- **Deep links.** `/data.html?shop=<directory id>` opens a listing's
  most recently reporting sales name (directory cards, map, quiz and
  shop pages link here). `/data.html?store=NAME` opens a sales name;
  `?month=YYYY-MM` opens a month. Matching is exact, then
  starts-with, then contains, most recently active shop first, then the
  directory's spelling.
- **Charts.** Single series in `--gb-green-600`; the only two-series
  views (this year vs. last year, shop comparison) add
  `--gb-cream-500` with a legend. Every chart has a table view.

## File Structure & Code Organization

### Shared files — change these, not the pages

There is no build step and no framework. What keeps 28 hand-authored
pages consistent is a short list of shared files plus guards that fail
the build when a page drifts from them.

| File | Owns |
|------|------|
| `css/brand.css` | Palette tokens, focus ring, skip link, reduced motion |
| `css/liquid-glass.css` | The cream canvas, and the header/footer/age-gate/mobile-nav chrome — **structure as well as paint** |
| `css/longform.css` | The reading experience on guides, FAQ, hubs and articles |
| `js/liquid-glass.js` | Mobile bottom nav, back-to-top, scroll reveals, header state, footer year |
| `partials/header.html`, `partials/footer.html` | The header and footer markup, for every page |
| `data/dispensaries.js` | Every dispensary — the pages in `dispensaries/` are generated from it |
| `tools/build-dispensary-pages.mjs` | Builds `dispensaries/`: the hub, one page per shop, and one page per town (`sunland-park-nm.html`, `chaparral-nm.html`, `santa-teresa-nm.html`, `anthony-nm.html`) with open shops, lounges, closed shops and state sales. Sponsors in `data/sponsors.js` are listed first on town pages |
| `data/texas-medical.js` | Texas-licensed medical dispensaries in El Paso (Texas Original). Kept out of `data/dispensaries.js` so New Mexico counts, sales, quiz and "21+" wording never include them. The builder writes their page and the "El Paso, TX" part of the hub; `tests/texas-medical.test.mjs` checks the hand-written copies of the address and days on the home page and `el-paso-cannabis.html` |
| `data/shop-sales-links.js` | Which directory listing each state sales name belongs to (`npm run check:links`) |
| `js/sales-stats.js`, `js/sales-dashboard.js`, `css/sales-dashboard.css` | The sales dashboard on `data.html` (see above) |

Two rules follow from that:

- **Never edit a header or footer inside a page.** They are generated.
  Edit the partial and run `npm run sync:chrome -- --fix`; `npm test`
  fails if any page has drifted.
- **Never edit a page under `dispensaries/`.** All 41 of them are
  generated from `data/dispensaries.js`. Edit the data (or the template
  in `tools/build-dispensary-pages.mjs`) and run `npm run build:pages`.
- **A shared component owns its layout, not just its colors.** The
  chrome used to be skinned centrally but laid out by a copy of the CSS
  pasted into every page, which meant deleting a page's copy silently
  broke it. If you add to the chrome, put the structure in
  `liquid-glass.css` too.
- **Never give a page its own scroll-reveal.** `.reveal` blocks are
  animated by `initMarkedReveals()` in `js/liquid-glass.js`, styled by
  `.reveal` / `.reveal.visible` in `liquid-glass.css`. Four pages used
  to carry their own copy of both, built on `{ threshold: 0.12 }` with
  no fail-safe — a block taller than the viewport, or one skipped by an
  anchor jump, stayed at `opacity: 0` forever. On the home page that was
  up to 19 of 23 blocks, the whole education section among them. The
  shared version observes at threshold 0, reveals everything under
  `prefers-reduced-motion`, and un-hides anything left after 2.5s.
  Adding `class="reveal"` to markup is all a page should ever need.
- **Section rhythm is `.section-band`.** It owns the vertical padding
  and draws a hairline between consecutive bands;
  `.section-band-tint` adds a 4% olive wash for alternating ones. The
  home page previously set its own `.section-pad`, and only the
  education section had a tint, so ~18,000px of page read as one
  undifferentiated scroll.

### Guards

| Command | Checks |
|---------|--------|
| `npm test` | palette, white-on-cream, cache-bust hashes, chrome drift, data, SEO metadata, dashboard math vs. the state CSVs |
| `npm run check:contrast` | renders every page in Chromium and fails on any text under WCAG AA (needs a browser, so it is not in `npm test`) |
| `npm run check:assets -- --fix` | rewrites `?v=` hashes after any shared asset changes |
| `npm run sync:chrome -- --fix` | renders `partials/` into every page |
| `npm run sync:tracking -- --fix` | writes the Search Console verification tag and the Google Analytics 4 tag (both IDs live in `tools/sync-tracking.mjs`) right after `<head>` on every page; `npm test` fails if a page is missing it |
| `npm run check:seo` | title/description length, canonical vs. path, og tags, one `<h1>`, JSON-LD parses, sitemap agrees |
| `npm run build:news` | writes the news page's cards, filters and ItemList, the `/news/<category>/` pages, each article's category tag, `articleSection` and related stories, and the news items in `feed.xml`, all from `data/articles.js`; `npm test` runs it with `--check` |
| `npm run build:pages` | the full page pipeline: dispensary pages → news → chrome → asset hashes → sitemap |

### SEO — how discovery actually works here

The directory on the home page is rendered in the browser, so for a
crawler it is empty. That was fine when the site was a dashboard and
fatal once the goal became ranking for `El Paso cannabis`,
`weed near El Paso` and every dispensary's own name. Three pieces fix
it, and they have to stay in step:

1. **A real page per dispensary.** `tools/build-dispensary-pages.mjs`
   writes `dispensaries/<name>-<city>.html` for all 50 shops (the three
   hand-built profiles keep their original URLs and are linked, not
   duplicated) plus the static `dispensaries/index.html` hub. Each page
   carries `Store`, `BreadcrumbList` and `FAQPage` JSON-LD.
2. **A keyword hub.** `el-paso-cannabis.html` is the pillar page for the
   head terms, and every dispensary page links back to it.
3. **Generated sitemap + a guard.** `npm run build:sitemap` derives
   `sitemap.xml` from each page's own canonical; `npm run check:seo`
   fails the build when a page and the sitemap disagree.

The slug rule (`<name>-<city>`, lowercased, non-alphanumerics to `-`)
lives in **two** places: `slugFor()` in the builder, and `profileUrl()`
in `index.html`, which is what makes the browser-rendered cards link to
the generated pages. Change one and you must change the other — the
Playwright-free way to check is that every card link resolves to a file
on disk.

### News section (`news.html`, `articles/`, `news/`)

`data/articles.js` is the list behind the news section: every page in
`articles/` needs an entry there (slug, title, category, date, read
time, excerpt), and `npm test` fails when one is missing or the
generated parts are stale. Categories live in the same file
(`TGB_NEWS_CATEGORIES`); a category gets a page at `/news/<slug>/` only
once it has a story. To publish a story: copy a recent article in
`articles/` (lowercase hyphenated slug; weekly roundups are
`border-weekly-YYYY-MM-DD`), add its entry at the top of the list, and
run `npm run build:pages`. Stories about national news are written in
our own words, checked against a second source, and credit and link
the outlet that first reported them; no copied text or images.
