/* ═══════════════════════════════════════════════════════════════════
   Which shop fits you — /which-dispensary-fits-me.html

   Reads window.DISPENSARIES (data/dispensaries.js) and
   window.SHOP_LOCATIONS / window.MAP_START_POINTS (data/shop-locations.js).
   Every match comes from what our directory already lists for a shop:
   its town, its tags, and whether it has a lounge or serves medical
   patients. Nothing is paid for: sponsors get no boost here.
   Distances are straight-line miles from the chosen start point.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const shops = Array.isArray(window.DISPENSARIES) ? window.DISPENSARIES : [];
  const LOC = window.SHOP_LOCATIONS || {};
  const STARTS = window.MAP_START_POINTS || [];
  const form = document.getElementById('quiz-form');
  const out = document.getElementById('quiz-results');
  if (!form || !out || !shops.length) return;

  const LEGACY = { custom_1772668487748: '/astro-buds.html', sp2: '/mango-cannabis.html', sp6: '/old-gods.html' };
  const slug = (s) => String(s).toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const profile = (d) => LEGACY[d.id] || '/dispensaries/' + slug(d.name) + '-' + slug(d.city) + '.html';
  const tagText = (d) => (d.tags || []).map((t) => t.replace(/^[^A-Za-z]+/, '').trim());

  // What each answer looks for in a shop's tags.
  const WANT = {
    price: { tags: ['Best Deals', 'Loyalty Program', 'Texas ID Specials'] },
    quality: { tags: ['Top Shelf', 'Organic / Craft', 'Craft Flower', 'Connoisseur Pick', 'Exclusive Genetics', 'Reserve Shelf', 'In-House Brands', 'On-site Grow', 'Lab Focus'] },
    selection: { tags: ['Huge Inventory', 'Massive Selection'] },
    help: { tags: ['Beginner Friendly', 'Expert Staff', 'Top Staff', 'Education First'] },
  };
  const STYLE = {
    quick: ['Drive-Thru', 'Curbside Pickup'],
    browse: ['Boutique', 'Boutique Feel', 'Best Interior Design', 'Clean Environment'],
  };

  // Shops with no pin get the middle of their town's pinned shops.
  const haversine = (a, b) => {
    const r = (x) => (x * Math.PI) / 180;
    const h = Math.sin(r(b[0] - a[0]) / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(r(b[1] - a[1]) / 2) ** 2;
    return 2 * 3958.8 * Math.asin(Math.sqrt(h));
  };
  const town = {};
  shops.forEach((d) => (LOC[d.id] || []).forEach((p) => (town[d.city] = town[d.city] || []).push(p)));
  const center = (pts) => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
  const pinsOf = (d) => (LOC[d.id] && LOC[d.id].length ? LOC[d.id] : town[d.city] ? [center(town[d.city])] : []);

  const fullAddress = (d) => {
    const a = (d.address || '').trim();
    if (!a) return d.city + ', NM';
    if (/\bNM\b/.test(a)) return a;
    const zip = d.zipCode ? ' ' + d.zipCode : '';
    return a.toLowerCase().includes(String(d.city).toLowerCase()) ? a + ', NM' + zip : a + ', ' + d.city + ', NM' + zip;
  };
  const phone = (p) => {
    let dg = String(p || '').replace(/\D/g, '');
    if (dg.length === 11 && dg[0] === '1') dg = dg.slice(1);
    return dg.length === 10 ? ['(' + dg.slice(0, 3) + ') ' + dg.slice(3, 6) + '-' + dg.slice(6), dg] : null;
  };
  const el = (tag, attrs, kids) => {
    const n = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => (k === 'text' ? (n.textContent = v) : n.setAttribute(k, v)));
    (kids || []).forEach((k) => k && n.appendChild(k));
    return n;
  };

  function pick(answers) {
    const start = STARTS.find((s) => s.id === answers.start);
    let pool = shops.filter((d) => !d.closed);
    if (answers.lounge === 'yes') pool = pool.filter((d) => d.hasConsumption);
    if (answers.medical === 'yes') pool = pool.filter((d) => d.hasMedical);
    const want = WANT[answers.want];
    const style = STYLE[answers.style];

    const scored = pool.map((d) => {
      const tags = tagText(d);
      const why = [];
      let score = 0;
      let miles = null;
      if (start) {
        const pins = pinsOf(d);
        if (pins.length) {
          miles = Math.min(...pins.map((p) => haversine(start.at, p)));
          score += Math.max(0, 6 - miles / 4); // closer shops score higher
          why.push('About ' + miles.toFixed(1) + ' mi straight-line from ' + start.label + (LOC[d.id] && LOC[d.id].length ? '' : ' (going by the town, since it has no map pin yet)'));
        }
      }
      if (want) {
        const hit = tags.filter((t) => want.tags.includes(t));
        score += Math.min(hit.length, 2) * 3;
        if (hit.length) why.push('Tagged ' + hit.slice(0, 2).join(' and ') + ' in our directory');
      }
      if (style) {
        const hit = tags.filter((t) => style.includes(t));
        score += hit.length ? 3 : 0;
        if (hit.length) why.push('Has ' + hit[0].replace('Drive-Thru', 'a drive-thru').replace('Curbside Pickup', 'curbside pickup').replace(/^Boutique$|^Boutique Feel$/, 'a boutique feel').replace('Best Interior Design', 'one of the nicest interiors we list').replace('Clean Environment', 'a clean, calm store'));
      }
      if (answers.lounge === 'yes') why.push('Has a consumption lounge, so you can use it there legally');
      if (answers.medical === 'yes') why.push('Serves medical patients');
      score += (Number(d.rating) || 0) / 5; // tie-breaker only
      return { d, score, why, miles };
    });
    scored.sort((a, b) => b.score - a.score || (a.miles ?? 99) - (b.miles ?? 99));
    return scored.slice(0, 3);
  }

  function render(results, answers) {
    out.textContent = '';
    out.hidden = false;
    const h = el('h2', { id: 'quiz-results-title', tabindex: '-1', text: results.length ? 'Your best fits' : 'No shop matches all of that' });
    out.appendChild(h);
    if (!results.length) {
      out.appendChild(el('p', { class: 'tl-sub', text: 'Try answering "No" to the lounge question, or see every shop on the dispensary map.' }));
    } else {
      const notes = [];
      if (answers.lounge === 'yes' && results.length < 3) notes.push('Only ' + results.length + ' shops with an open lounge match.');
      out.appendChild(el('p', { class: 'tl-sub', text: (notes.join(' ') + ' Ranked by how well each shop matches your answers, using what our directory lists for it.').trim() }));
      const ol = el('ol', { class: 'tl-list' });
      results.forEach((r, i) => {
        const d = r.d;
        const ph = phone(d.phone);
        const dirs = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(d.name + ', ' + fullAddress(d));
        const links = el('div', { class: 'tl-shop-links' }, [
          el('a', { href: profile(d), text: 'Shop page' }),
          el('a', { href: dirs, rel: 'noopener', text: 'Directions' }),
          ph ? el('a', { href: 'tel:' + ph[1], text: 'Call ' + ph[0] }) : null,
          // Sales history, from the shared directory-sales key.
          window.ShopSales && window.ShopSales.hasSales(d.id) ? el('a', { href: window.ShopSales.salesUrl(d.id), text: 'Monthly sales' }) : null,
        ]);
        const why = el('ul', { class: 'tl-why' }, r.why.map((w) => el('li', { text: w })));
        const body = el('div', {}, [
          el('a', { class: 'tl-shop-name', href: profile(d), text: d.name }),
          el('div', { class: 'tl-shop-meta', text: d.city + ', NM' }),
          why,
          links,
        ]);
        ol.appendChild(el('li', {}, [el('div', { class: 'tl-shop' }, [el('span', { class: 'tl-rank', 'aria-hidden': 'true', text: String(i + 1) }), body])]));
      });
      out.appendChild(ol);
    }
    out.appendChild(el('p', { class: 'tl-note', text: 'Matches use the tags and features our directory lists for each shop. Shops change, so call before a special trip. You must be 21 or older to buy.' }));
    h.focus();
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const answers = Object.fromEntries(['start', 'want', 'lounge', 'style', 'medical'].map((k) => [k, f.get(k)]));
    render(pick(answers), answers);
  });
})();
