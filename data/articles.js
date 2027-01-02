// ============================================
// NEWS ARTICLES — the list behind the news section
// ============================================
// Every page in articles/ needs one entry here. tools/build-news.mjs
// reads this file and writes the news page's cards, filters and
// structured data, the category pages at /news/<category>/, each
// article's category tag, "articleSection" and related-stories box,
// and the news items in feed.xml. npm test fails if an article is
// missing from this list or the generated parts are out of date.
//
// To add an article:
//   1. Put the page in articles/<slug>.html (copy a recent article).
//   2. Add an entry at the top of TGB_ARTICLES.
//   3. Run `npm run build:news` (or `npm run build:pages`).
//
// slug      file name in articles/, without .html — lowercase words
//           joined by hyphens, no dates unless the piece is dated
//           (weekly roundups use border-weekly-YYYY-MM-DD)
// category  one id from TGB_NEWS_CATEGORIES
// date      publish date, YYYY-MM-DD
// excerpt   one or two sentences for cards and the feed
// image     card image (defaults to a cannabis plant photo from Unsplash)

window.TGB_NEWS_CATEGORIES = [
  { id: 'weekly', label: 'Weekly Roundup', slug: 'weekly-roundup', blurb: 'Every week, what changed for El Paso shoppers who cross into New Mexico: the rules, the shops and the sales numbers.' },
  { id: 'border', label: 'Border Shops', slug: 'border-shops', blurb: 'Openings, closings and changes at the dispensaries in Sunland Park, Chaparral, Santa Teresa and Anthony.' },
  { id: 'federal', label: 'Federal Policy', slug: 'federal-policy', blurb: 'Federal cannabis and hemp law, from DEA rescheduling to the hemp THC ban, and what it means at the border.' },
  { id: 'texas', label: 'Texas Law', slug: 'texas-law', blurb: 'What is legal in Texas, from hemp rules to legalization bills, explained for El Paso.' },
  { id: 'sales', label: 'Sales Data', slug: 'sales-data', blurb: "New Mexico's official cannabis sales numbers for the four border towns near El Paso." },
];

window.TGB_ARTICLES = [
  {
    slug: 'new-mexico-cannabis-2026-what-border-shops-sold',
    title: 'New Mexico Cannabis, January to August 2026: What the Border Shops Sold',
    category: 'sales',
    date: '2027-01-01',
    readMin: 4,
    excerpt: 'Adult-use was 95% of the $56.2 million sold near El Paso through August 2026. Medical grew 3%, and Anthony and Santa Teresa lean on patients most.',
  },
  {
    slug: 'lubbock-hemp-case-january-20-deadline',
    title: "Lubbock Hemp Case: What the Government’s Jan. 20 Deadline Means for Texas THC Shops",
    category: 'federal',
    date: '2026-12-30',
    readMin: 4,
    excerpt: 'The government answers the hemp industry by January 20 and the businesses reply by February 1. No relief, no hearing, and no change to the ban yet.',
    image: 'https://images.unsplash.com/photo-1667849921481-9e13c239ee3d?w=800&q=80',
    imageAlt: 'A government building with columns and a flag on top',
  },
  {
    slug: 'border-weekly-2026-12-29',
    title: 'Border Cannabis Weekly: Farm Bill Signed With a Hemp Mistake, Lubbock Answer Due Dec. 30',
    category: 'weekly',
    date: '2026-12-29',
    readMin: 4,
    excerpt: 'What changed this week for El Paso shoppers: the farm bill is law with a hemp drafting error and the THC ban intact, the Lubbock hemp case answer is due Dec. 30, and no November sales yet.',
  },
  {
    slug: 'can-you-fly-out-of-el-paso-with-cannabis',
    title: 'Can You Fly Out of El Paso With Cannabis?',
    category: 'federal',
    date: '2026-12-27',
    readMin: 5,
    excerpt: 'Not legally. El Paso International Airport is in Texas, where New Mexico cannabis is illegal. What TSA, the airport, federal law and both states say before you fly.',
  },
  {
    slug: 'sunland-park-vs-anthony-dispensaries',
    title: 'Sunland Park vs. Anthony Dispensaries: Which Border Stop Fits Your Trip',
    category: 'border',
    date: '2026-12-26',
    readMin: 4,
    excerpt: 'Sunland Park is closer from every part of El Paso and has 26 open shops. Anthony has four and fits a trip north on I-10. Distances, hours, lounges and tax side by side.',
  },
  {
    slug: 'new-mexico-cannabis-tax-2027-what-you-pay',
    title: 'New Mexico Cannabis Taxes in 2027: What You Pay at the Counter',
    category: 'border',
    date: '2026-12-24',
    readMin: 4,
    excerpt: 'A $50 purchase costs about $60 to $61 with tax near El Paso. The 14% excise tax plus each border town\u2019s gross receipts tax, and what changes July 1.',
  },
  {
    slug: 'top-selling-dispensaries-near-el-paso-october-2026',
    title: 'The Top-Selling Dispensaries Near El Paso in October 2026',
    category: 'sales',
    date: '2026-12-23',
    readMin: 4,
    excerpt: 'Fields of Dreams sold the most cannabis of any shop near El Paso in October 2026. The top 10 shops, the leader in each border town, and the year so far.',
  },
  {
    slug: 'new-mexico-cannabis-2027-what-changes-january-1',
    title: 'New Mexico Cannabis in 2027: What Changes Jan. 1',
    category: 'border',
    date: '2026-12-23',
    readMin: 3,
    excerpt: 'Almost nothing changes at New Mexico dispensaries on Jan. 1. The 14% tax, the purchase limits and the packaging rules stay the same until at least July.',
  },
  {
    slug: 'cannabis-near-el-paso-2026-in-review',
    title: '2026 in Review: Cannabis Near El Paso',
    category: 'sales',
    date: '2026-12-22',
    readMin: 6,
    excerpt: 'Border sales rose 9% through August, six shops closed and three were renamed, and the federal hemp ban and rescheduling news set up 2027.',
  },
  {
    slug: 'border-weekly-2026-12-22',
    title: 'Border Cannabis Weekly: DEA Objections Due Jan. 7, Texas Keeps Its Hemp Rules, Two More Shops Closed',
    category: 'weekly',
    date: '2026-12-22',
    readMin: 5,
    excerpt: 'What changed this week for El Paso shoppers: the next steps on DEA rescheduling, Texas hemp rules, no new sales month yet, and two more closed shops.',
  },
  {
    slug: 'closest-dispensaries-to-el-paso',
    title: 'The Closest Dispensaries to El Paso',
    category: 'border',
    date: '2026-12-22',
    readMin: 3,
    excerpt: 'The closest legal dispensaries to El Paso are in Sunland Park, under 5 miles from downtown and UTEP. The nearest shops from four El Paso starting points, and the nearest in each town.',
  },
  {
    slug: 'can-you-bring-weed-back-to-texas-from-new-mexico',
    title: 'Can You Bring Weed Back to Texas From New Mexico?',
    category: 'texas',
    date: '2026-12-21',
    readMin: 4,
    excerpt: 'No. Buying in New Mexico is legal at 21, but bringing it into Texas is not. Texas penalties, federal law, checkpoints near El Paso and how to keep a trip legal.',
  },
  {
    slug: 'new-years-eve-dispensary-hours-near-el-paso',
    title: 'New Year’s Eve Dispensary Hours Near El Paso: What We Know So Far',
    category: 'border',
    date: '2026-12-19',
    readMin: 3,
    excerpt: 'Apogee in Sunland Park says it keeps regular 9 AM to 9 PM hours on New Year’s Eve and Day; no other shop has posted holiday hours. Regular Thursday hours for 18 shops and who to call.',
  },
  {
    slug: 'dea-judge-recreational-marijuana-schedule-i',
    title: 'DEA Judge Says Recreational Marijuana Should Stay in Schedule I',
    category: 'federal',
    date: '2026-12-19',
    readMin: 4,
    excerpt: 'A DEA judge recommended keeping marijuana outside state medical programs in Schedule I. What happens next, and why nothing changes at New Mexico dispensaries today.',
  },
  {
    slug: 'border-weekly-2026-12-19',
    title: 'Border Cannabis Weekly: Hemp Ban Week One, October Sales and Four Closed Shops',
    category: 'weekly',
    date: '2026-12-19',
    readMin: 4,
    excerpt: 'What changed this week for El Paso shoppers: the hemp ban, October border sales and four closed shops.',
  },
  {
    slug: 'border-cannabis-sales-2026',
    title: 'Border Cannabis Sales Up 9% in 2026: What New Mexico’s Numbers Show',
    category: 'sales',
    date: '2026-12-18',
    readMin: 5,
    excerpt: 'Border shops sold $56.2 million of cannabis from January to August 2026. Town totals, the ten best-selling shops, and why September looks low.',
  },
  {
    slug: 'texas-hemp-rules-december-2026',
    title: 'Where Texas Hemp Rules Stand Now, One Week Into the Federal Ban',
    category: 'texas',
    date: '2026-12-18',
    readMin: 7,
    excerpt: 'The federal ban took effect December 11. Texas says its own hemp laws still stand. Here is what that means for El Paso.',
    image: 'https://images.unsplash.com/photo-1681857240171-7408cd66c75e?w=800&q=80',
    imageAlt: 'Hemp-derived products on a store shelf',
  },
  {
    slug: 'hemp-ban-2026',
    title: "The Hemp Store on Your Corner Could Be Gone by November. Here's Why.",
    category: 'federal',
    date: '2026-03-05',
    readMin: 6,
    excerpt: 'Our March report, from when the federal hemp ban was set for November 12. Most of it took effect December 11, and the December 18 update has where things stand.',
    image: 'https://images.unsplash.com/photo-1681857240171-7408cd66c75e?w=800&q=80',
    imageAlt: 'Hemp-derived products displayed on store shelves',
  },
  {
    slug: 'texas-cannabis-legalization-march-2026',
    title: 'Texas Just Voted 80% for Cannabis Legalization — So Why Is It Still Illegal Here?',
    category: 'texas',
    date: '2026-03-04',
    readMin: 5,
    excerpt: 'Texas Democratic primary voters approved cannabis legalization by 80%. What does this mean for El Paso and the path forward?',
    image: 'https://images.unsplash.com/photo-1655129786334-d6fa7a68057b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1200',
    imageAlt: 'Texas flag waving against a blue sky',
  },
];
