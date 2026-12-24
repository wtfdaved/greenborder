/* ═══════════════════════════════════════════════════════════════════
   Dispensary map — /dispensary-map.html

   Reads window.DISPENSARIES (data/dispensaries.js), window.SHOP_LOCATIONS
   and window.MAP_START_POINTS (data/shop-locations.js) and
   window.TGB_SPONSORS (data/sponsors.js), and window.OpenNow
   (js/open-now.js) for the Open now filter. Distances are straight-line
   miles from the chosen start point, and the page says so: the road
   distance is always longer.

   The same script runs the Spanish page (/es/mapa-de-dispensarios.html):
   it reads <html lang> and takes its words from T below.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const shops = Array.isArray(window.DISPENSARIES) ? window.DISPENSARIES : [];
  const LOC = window.SHOP_LOCATIONS || {};
  const STARTS = window.MAP_START_POINTS || [];
  const SPONSORS = new Set(window.TGB_SPONSORS || []);

  const ES = document.documentElement.lang === 'es';
  const mi = (n) => n.toFixed(1);
  const T = ES
    ? {
        myLocation: 'Mi ubicación',
        none: 'Ninguna tienda coincide con estos filtros.',
        count: (n) => n + (n === 1 ? ' tienda' : ' tiendas'),
        from: (l) => ', de la más cercana a la más lejana. Punto de partida: ' + l,
        about: (n) => 'A unas ' + mi(n) + ' mi',
        aboutLine: (n) => 'A unas ' + mi(n) + ' mi en línea recta',
        medical: 'también medicinal',
        showOnMap: 'Ver en el mapa',
        directions: 'Cómo llegar',
        call: 'Llamar',
        shopPage: 'Página de la tienda',
        sales: 'Ventas mensuales',
        sponsor: 'Patrocinador',
        lounge: 'Salón',
        closed: 'Cerrada',
        lessBtn: (n) => 'Mostrar solo las ' + n + ' más cercanas',
        moreBtn: (n) => 'Mostrar las ' + n + ' tiendas',
        offMap: 'Aún no están en el mapa',
        startingFrom: 'Punto de partida',
        noGeo: 'Este navegador no puede compartir tu ubicación. Elige un punto de partida.',
        finding: 'Buscando tu ubicación…',
        usingYou: 'Usando tu ubicación. Se queda en tu navegador y no nos llega.',
        yourLocation: 'tu ubicación',
        notShared: (l) => 'No se compartió la ubicación, así que las distancias son desde ' + l + '.',
        theStart: 'el punto de partida',
        openNote: 'Abierto ahora: solo tiendas que publican su horario (hora de Nuevo México). En días festivos puede cambiar.',
      }
    : {
        myLocation: 'My location',
        none: 'No shops match these filters.',
        count: (n) => n + (n === 1 ? ' shop' : ' shops'),
        from: (l) => ', nearest first from ' + l,
        about: (n) => 'About ' + mi(n) + ' mi',
        aboutLine: (n) => 'About ' + mi(n) + ' mi straight-line',
        medical: 'medical too',
        showOnMap: 'Show on map',
        directions: 'Directions',
        call: 'Call',
        shopPage: 'Shop page',
        sales: 'Monthly sales',
        sponsor: 'Sponsor',
        lounge: 'Lounge',
        closed: 'Closed',
        lessBtn: (n) => 'Show the nearest ' + n + ' only',
        moreBtn: (n) => 'Show all ' + n + ' shops',
        offMap: 'Not on the map yet',
        startingFrom: 'Starting from',
        noGeo: 'This browser can’t share your location. Pick a starting point instead.',
        finding: 'Finding you…',
        usingYou: 'Using your location. It stays in your browser and isn’t sent to us.',
        yourLocation: 'your location',
        notShared: (l) => 'Location wasn’t shared, so distances are from ' + l + '.',
        theStart: 'the start point',
        openNote: 'Open now: only shops that list their hours (New Mexico time). Holiday hours can differ.',
      };
  const labelOf = (s) => (ES && s.labelEs) || s.label;

  const LEGACY = {
    custom_1772668487748: '/astro-buds.html',
    sp2: '/mango-cannabis.html',
    sp6: '/old-gods.html',
  };
  const slug = (s) =>
    String(s).toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const profileUrl = (d) => LEGACY[d.id] || '/dispensaries/' + slug(d.name) + '-' + slug(d.city) + '.html';
  // Sales history link, from the shared directory-sales key
  // (data/shop-sales-links.js). Shops with no state data get none.
  const salesUrl = (d) => (window.ShopSales ? window.ShopSales.salesUrl(d.id) : null);
  const salesLink = (d, sep) => (salesUrl(d) ? sep + '<a href="' + esc(salesUrl(d)) + '">' + T.sales + '</a>' : '');

  const esc = (s) =>
    String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const fullAddress = (d) => {
    const a = String(d.address || '').trim();
    if (!a) return d.city + ', NM';
    if (/\bNM\b/.test(a)) return a;
    const zip = d.zipCode ? ' ' + d.zipCode : '';
    // Some addresses already end in the town ("101 Stephanie, Chaparral");
    // add only the state and ZIP then, so the town isn't shown twice.
    const hasCity = d.city && a.toLowerCase().includes(String(d.city).toLowerCase());
    return hasCity ? a + ', NM' + zip : a + ', ' + d.city + ', NM' + zip;
  };
  const directionsUrl = (d) =>
    'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(d.name + ', ' + fullAddress(d));

  const hasTag = (d, word) => (d.tags || []).some((t) => t.toLowerCase().includes(word));
  const FILTERS = {
    lounge: (d) => !!d.hasConsumption,
    medical: (d) => !!d.hasMedical,
    drive: (d) => hasTag(d, 'drive-thru'),
    late: (d) => hasTag(d, '24 hours'),
    // Shops without hours from their own website are left out, and the
    // count line says so.
    open: (d) => !d.closed && !!window.OpenNow && window.OpenNow.isOpen(d.hours),
  };

  // Haversine, in miles.
  const miles = (a, b) => {
    const R = 3958.8;
    const rad = (x) => (x * Math.PI) / 180;
    const dLat = rad(b[0] - a[0]);
    const dLng = rad(b[1] - a[1]);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  };

  // ── Elements ───────────────────────────────────────────────────────
  const el = (id) => document.getElementById(id);
  const startSel = el('map-start');
  const townSel = el('map-town');
  const listEl = el('map-list');
  const countEl = el('map-count');
  const statusEl = el('map-status');
  const offMapEl = el('map-offmap');
  const chips = Array.from(document.querySelectorAll('[data-filter]'));
  const moreBtn = el('map-more');

  const state = { start: STARTS[0] || null, town: 'all', filters: new Set(), showAll: false };
  const FIRST = 10;

  STARTS.forEach((s) => {
    const o = document.createElement('option');
    o.value = s.id;
    o.textContent = labelOf(s);
    startSel.appendChild(o);
  });
  const mine = document.createElement('option');
  mine.value = 'mine';
  mine.textContent = T.myLocation;
  mine.hidden = true;
  startSel.appendChild(mine);

  // ── Map ────────────────────────────────────────────────────────────
  let map = null;
  let markerLayer = null;
  let startMarker = null;
  const markersById = {};

  if (window.L && el('shop-map')) {
    map = L.map('shop-map', { scrollWheelZoom: false, tap: true }).setView([31.9, -106.5], 10);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
    markerLayer = L.layerGroup().addTo(map);
  }

  const pinIcon = (cls) =>
    L.divIcon({ className: '', html: '<div class="tl-pin ' + cls + '"></div>', iconSize: [24, 24], iconAnchor: [12, 12], popupAnchor: [0, -10] });

  const popupHtml = (d, dist) =>
    '<div class="tl-popup"><strong>' + esc(d.name) + '</strong>' +
    (d.closed ? T.closed + '<br>' : '') +
    esc(fullAddress(d)) +
    (dist != null ? '<br>' + T.aboutLine(dist) : '') +
    '<br><a href="' + esc(profileUrl(d)) + '">' + T.shopPage + '</a> · ' +
    '<a href="' + esc(directionsUrl(d)) + '" target="_blank" rel="noopener">' + T.directions + '</a>' + salesLink(d, ' · ') + '</div>';

  // ── Render ─────────────────────────────────────────────────────────
  const visible = () =>
    shops.filter((d) => (state.town === 'all' || d.city === state.town) && [...state.filters].every((f) => FILTERS[f](d)));

  function nearest(d) {
    const pts = LOC[d.id];
    if (!pts || !state.start) return pts ? { at: pts[0], dist: null } : null;
    let best = null;
    for (const p of pts) {
      const m = miles(state.start.at, p);
      if (!best || m < best.dist) best = { at: p, dist: m };
    }
    return best;
  }

  function render() {
    const rows = visible().map((d) => ({ d, n: nearest(d), sponsor: SPONSORS.has(d.id) }));
    const pinned = rows.filter((r) => r.n);
    const unpinned = rows.filter((r) => !r.n);

    pinned.sort((a, b) => (!!a.d.closed - !!b.d.closed) || (b.sponsor - a.sponsor) || ((a.n.dist ?? 0) - (b.n.dist ?? 0)) || a.d.name.localeCompare(b.d.name));

    countEl.textContent =
      rows.length === 0
        ? T.none
        : T.count(rows.length) + (state.start ? T.from(labelOf(state.start)) : '');
    if (state.filters.has('open')) {
      const t = countEl.textContent;
      countEl.textContent = t + (/[.!?]$/.test(t) ? ' ' : '. ') + T.openNote;
    }

    const shown = state.showAll ? pinned : pinned.slice(0, FIRST);
    listEl.innerHTML = shown
      .map((r, i) => {
        const d = r.d;
        const badges =
          (d.closed ? '<span class="tl-badge tl-badge-closed">' + T.closed + '</span>' : '') +
          (r.sponsor ? '<span class="tl-badge tl-badge-sponsor">' + T.sponsor + '</span>' : '') +
          (d.hasConsumption ? '<span class="tl-badge tl-badge-lounge">' + T.lounge + '</span>' : '');
        const bits = [d.city];
        if (r.n.dist != null) bits.unshift(T.about(r.n.dist));
        if (d.hasMedical) bits.push(T.medical);
        return (
          '<li><div class="tl-shop">' +
          '<span class="tl-rank" aria-hidden="true">' + (i + 1) + '</span>' +
          '<div><a class="tl-shop-name" href="' + esc(profileUrl(d)) + '">' + esc(d.name) + '</a>' + badges +
          '<div class="tl-shop-meta">' + esc(bits.join(' · ')) + '<br>' + esc(fullAddress(d)) + '</div>' +
          '<div class="tl-shop-links">' +
          '<button type="button" data-show="' + esc(d.id) + '">' + T.showOnMap + '</button>' +
          '<a href="' + esc(directionsUrl(d)) + '" target="_blank" rel="noopener">' + T.directions + '</a>' +
          (d.phone ? '<a href="tel:' + esc(String(d.phone).replace(/[^\d+]/g, '')) + '">' + T.call + '</a>' : '') +
          salesLink(d, '') +
          '</div></div></div></li>'
        );
      })
      .join('');

    moreBtn.hidden = pinned.length <= FIRST;
    moreBtn.textContent = state.showAll ? T.lessBtn(FIRST) : T.moreBtn(pinned.length);

    offMapEl.innerHTML = unpinned.length
      ? '<h3 class="tl-legend">' + T.offMap + '</h3><ul class="tl-list">' +
        unpinned
          .map(
            (r) =>
              '<li><div class="tl-shop"><span class="tl-rank is-none" aria-hidden="true">·</span><div>' +
              '<a class="tl-shop-name" href="' + esc(profileUrl(r.d)) + '">' + esc(r.d.name) + '</a>' +
              (r.sponsor ? '<span class="tl-badge tl-badge-sponsor">' + T.sponsor + '</span>' : '') +
              '<div class="tl-shop-meta">' + esc(r.d.city) + '<br>' + esc(fullAddress(r.d)) + '</div>' +
              '<div class="tl-shop-links"><a href="' + esc(directionsUrl(r.d)) + '" target="_blank" rel="noopener">' + T.directions + '</a>' + salesLink(r.d, '') + '</div>' +
              '</div></div></li>'
          )
          .join('') +
        '</ul>'
      : '';

    if (!map) return;
    markerLayer.clearLayers();
    Object.keys(markersById).forEach((k) => delete markersById[k]);
    const bounds = [];
    for (const r of pinned) {
      for (const p of LOC[r.d.id]) {
        const dist = state.start ? miles(state.start.at, p) : null;
        const m = L.marker(p, {
          icon: pinIcon((r.sponsor ? 'is-sponsor' : '') + (r.d.closed ? ' is-closed' : '')),
          title: r.d.name,
          alt: r.d.name,
          zIndexOffset: r.sponsor ? 1000 : 0,
        }).bindPopup(popupHtml(r.d, dist));
        m.addTo(markerLayer);
        if (!markersById[r.d.id] || (dist != null && dist === r.n.dist)) markersById[r.d.id] = m;
        bounds.push(p);
      }
    }
    if (startMarker) startMarker.remove();
    if (state.start) {
      startMarker = L.marker(state.start.at, { icon: pinIcon('is-start'), title: labelOf(state.start), alt: labelOf(state.start) })
        .bindPopup('<div class="tl-popup"><strong>' + T.startingFrom + '</strong>' + esc(labelOf(state.start)) + '</div>')
        .addTo(map);
      bounds.push(state.start.at);
    }
    if (bounds.length) map.fitBounds(bounds, { padding: [30, 30], maxZoom: 14 });
  }

  // ── Events ─────────────────────────────────────────────────────────
  startSel.addEventListener('change', () => {
    if (startSel.value === 'mine') return;
    state.start = STARTS.find((s) => s.id === startSel.value) || null;
    statusEl.textContent = '';
    render();
  });
  townSel.addEventListener('change', () => {
    state.town = townSel.value;
    render();
  });
  chips.forEach((c) =>
    c.addEventListener('click', () => {
      const f = c.dataset.filter;
      const on = !state.filters.has(f);
      on ? state.filters.add(f) : state.filters.delete(f);
      c.setAttribute('aria-pressed', String(on));
      render();
    })
  );
  moreBtn.addEventListener('click', () => {
    state.showAll = !state.showAll;
    render();
  });
  listEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-show]');
    if (!b || !map) return;
    const m = markersById[b.dataset.show];
    if (!m) return;
    map.setView(m.getLatLng(), 15);
    m.openPopup();
    el('shop-map').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  const locBtn = el('map-locate');
  locBtn.addEventListener('click', () => {
    if (!('geolocation' in navigator)) {
      statusEl.textContent = T.noGeo;
      return;
    }
    statusEl.textContent = T.finding;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        state.start = { id: 'mine', label: T.yourLocation, at: [pos.coords.latitude, pos.coords.longitude] };
        mine.hidden = false;
        startSel.value = 'mine';
        statusEl.textContent = T.usingYou;
        render();
      },
      () => {
        statusEl.textContent = T.notShared(state.start ? labelOf(state.start) : T.theStart);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  });

  // Deep links: ?town=Chaparral&f=lounge,drive&from=utep
  try {
    const q = new URLSearchParams(location.search);
    const town = q.get('town');
    if (town && [...townSel.options].some((o) => o.value === town)) { state.town = town; townSel.value = town; }
    const from = STARTS.find((s) => s.id === q.get('from'));
    if (from) { state.start = from; startSel.value = from.id; }
    (q.get('f') || '').split(',').filter((f) => FILTERS[f]).forEach((f) => {
      state.filters.add(f);
      const c = chips.find((x) => x.dataset.filter === f);
      if (c) c.setAttribute('aria-pressed', 'true');
    });
  } catch (e) {}

  render();
})();
