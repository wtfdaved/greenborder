/* ═══════════════════════════════════════════════════════════════════
   Deals — /deals.html

   Shows window.TGB_DEALS (data/deals.js): only deals a shop sent us
   through the free Claim form. A deal shows from its start date through
   its end date and then hides itself. Sponsor shops
   (data/sponsors.js) come first with a badge. With nothing current the
   page says so plainly and points shops to the Claim form.
   The Spanish page (/es/ofertas.html) runs the same script; it reads
   <html lang> and takes its words from T below.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const shops = new Map((window.DISPENSARIES || []).map((d) => [d.id, d]));
  const SPONSORS = new Set(window.TGB_SPONSORS || []);
  const ES = document.documentElement.lang === 'es';
  const T = ES
    ? {
        days: { Sun: 'Domingos', Mon: 'Lunes', Tue: 'Martes', Wed: 'Miércoles', Thu: 'Jueves', Fri: 'Viernes', Sat: 'Sábados' },
        locale: 'es-MX',
        sponsor: 'Patrocinador',
        through: (d, s) => 'Hasta el ' + d + '. Enviada por la tienda el ' + s + '.',
        noMatch: 'Ninguna oferta coincide con esos filtros',
        noDeals: 'No hay ofertas publicadas por ahora',
        tryAll: 'Prueba con los cuatro pueblos, o quita “Solo hoy”.',
        onlyShops: 'Solo publicamos ofertas que las tiendas nos mandan directamente, para que esta página sea confiable. Vuelve pronto, o revisa el menú de tu tienda.',
        cta: '¿Tienes una tienda? Mándanos tu oferta, gratis',
        count: (n) => n + (n === 1 ? ' oferta vigente' : ' ofertas vigentes'),
      }
    : {
        days: { Sun: 'Sundays', Mon: 'Mondays', Tue: 'Tuesdays', Wed: 'Wednesdays', Thu: 'Thursdays', Fri: 'Fridays', Sat: 'Saturdays' },
        locale: 'en-US',
        sponsor: 'Sponsor',
        through: (d, s) => 'Through ' + d + '. Sent by the shop ' + s + '.',
        noMatch: 'No deals match those filters',
        noDeals: 'No deals posted right now',
        tryAll: 'Try all four towns, or turn off “Today only”.',
        onlyShops: 'We only post deals that shops send us themselves, so this page stays accurate. Check back soon, or check your shop’s own menu.',
        cta: 'Own a shop? Send us your deal, free',
        count: (n) => n + (n === 1 ? ' deal' : ' deals') + ' running',
      };
  const DAY_NAMES = T.days;
  const DAY_KEYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const LEGACY = { custom_1772668487748: '/astro-buds.html', sp2: '/mango-cannabis.html', sp6: '/old-gods.html' };
  const slug = (s) => String(s).toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const profileUrl = (d) => LEGACY[d.id] || '/dispensaries/' + slug(d.name) + '-' + slug(d.city) + '.html';
  const claimUrl = (d) => '/partner.html?claim=' + encodeURIComponent(d.id) + '&name=' + encodeURIComponent(d.name) + '#claim-form';

  const esc = (s) =>
    String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const now = new Date();
  const today = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
  const todayKey = DAY_KEYS[now.getDay()];
  const nice = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString(T.locale, { month: 'short', day: 'numeric' });

  const all = (window.TGB_DEALS || [])
    .filter((x) => shops.has(x.shopId) && x.starts <= today && x.ends >= today)
    .map((x) => ({ ...x, shop: shops.get(x.shopId), sponsor: SPONSORS.has(x.shopId) }));

  const grid = document.getElementById('deals-grid');
  const countEl = document.getElementById('deals-count');
  const townSel = document.getElementById('deals-town');
  const todayChip = document.getElementById('deals-today');
  const state = { town: 'all', todayOnly: false };

  function card(x) {
    const when = x.days && x.days.length ? x.days.map((d) => DAY_NAMES[d]).join(', ') + ' · ' : '';
    return (
      '<article class="tl-deal' + (x.sponsor ? ' is-sponsor' : '') + '">' +
      '<div class="tl-deal-shop"><a href="' + esc(profileUrl(x.shop)) + '">' + esc(x.shop.name) + '</a> · ' + esc(x.shop.city) +
      (x.sponsor ? '<span class="tl-badge tl-badge-sponsor">' + T.sponsor + '</span>' : '') + '</div>' +
      '<h3 class="tl-deal-title">' + esc(x.title) + '</h3>' +
      (x.details ? '<p class="tl-deal-text">' + esc(x.details) + '</p>' : '') +
      '<div class="tl-deal-dates">' + esc(when + T.through(nice(x.ends), nice(x.submitted))) + '</div>' +
      '</article>'
    );
  }

  function render() {
    const list = all
      .filter((x) => state.town === 'all' || x.shop.city === state.town)
      .filter((x) => !state.todayOnly || !x.days || !x.days.length || x.days.includes(todayKey))
      .sort((a, b) => (b.sponsor - a.sponsor) || a.ends.localeCompare(b.ends) || a.shop.name.localeCompare(b.shop.name));

    if (!list.length) {
      countEl.textContent = '';
      grid.innerHTML =
        '<div class="tl-empty" style="grid-column: 1 / -1">' +
        '<h3>' + (all.length ? T.noMatch : T.noDeals) + '</h3>' +
        '<p>' + (all.length ? T.tryAll : T.onlyShops) + '</p>' +
        '<a class="tl-btn" href="/partner.html#claim-form">' + T.cta + '</a>' +
        '</div>';
      return;
    }
    countEl.textContent = T.count(list.length);
    grid.innerHTML = list.map(card).join('');
  }

  townSel.addEventListener('change', () => { state.town = townSel.value; render(); });
  todayChip.addEventListener('click', () => {
    state.todayOnly = !state.todayOnly;
    todayChip.setAttribute('aria-pressed', String(state.todayOnly));
    render();
  });

  // Claim links on the "your shop isn't here" helper.
  const shopSel = document.getElementById('deals-shop');
  const shopBtn = document.getElementById('deals-shop-go');
  if (shopSel && shopBtn) {
    [...shops.values()]
      .sort((a, b) => a.name.localeCompare(b.name))
      .forEach((d) => {
        const o = document.createElement('option');
        o.value = d.id;
        o.textContent = d.name + ' (' + d.city + ')';
        shopSel.appendChild(o);
      });
    const sync = () => {
      const d = shops.get(shopSel.value);
      shopBtn.href = d ? claimUrl(d) : '/partner.html#claim-form';
    };
    shopSel.addEventListener('change', sync);
    sync();
  }

  render();
})();
