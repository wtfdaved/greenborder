/* ═══════════════════════════════════════════════════════════════════
   Sales dashboard — draws /data.html from window.TGB_SALES.

   data.html holds the rows (rawData, monthKeys, monthLabels) and sets
   window.TGB_SALES; js/sales-stats.js does the math. This file only
   draws. Nothing here hard-codes a month, a count or a total: adding a
   month to data.html updates every section on its own.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const DATA = window.TGB_SALES;
  if (!DATA || !window.SalesStats) return;
  const M = window.SalesStats.build(DATA.rawData, DATA.monthKeys);
  const S = window.SalesStats;

  // Months the state says may still go up (its September 2026 switch to
  // a new tracking system). Remove a month once the state finalizes it.
  const MAY_CHANGE = ['2026-09', '2026-10'];
  const STATE_SWITCH = '2026-09';

  // Which directory listing each sales name belongs to lives in
  // data/shop-sales-links.js, shared with the home page, map and quiz.
  // Shops with no listing get a claim link with the name alone.
  const Links = window.ShopSales || { idFor: () => null, namesFor: () => [] };

  // Same as index.html: a few shops have a hand-built page.
  const LEGACY_PROFILES = {
    'custom_1772668487748': '/astro-buds.html', 'sp2': '/mango-cannabis.html', 'sp6': '/old-gods.html',
  };

  const css = getComputedStyle(document.documentElement);
  const tok = (name, fallback) => (css.getPropertyValue(name) || '').trim() || fallback;
  const C = {
    series: tok('--gb-green-600', '#6fe8b6'),
    series2: tok('--gb-cream-500', '#f57656'),
    text: tok('--gb-ink-900', '#f2eeff'),
    text2: tok('--gb-ink-500', '#cac6ea'),
    text3: tok('--gb-ink-300', '#b3aedb'),
    surface: '#20245a',
    wash: 'rgba(126, 240, 192, 0.10)',
    grid: 'rgba(242, 238, 255, 0.08)',
    cross: 'rgba(242, 238, 255, 0.28)',
  };
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Formatting ─────────────────────────────────────────────────────
  const fmtFull = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const fmtCents = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 });
  const money = (n) => fmtFull.format(n);
  const moneyCents = (n) => fmtCents.format(n);
  function moneyShort(n) {
    const a = Math.abs(n);
    const sign = n < 0 ? '-' : '';
    if (a >= 1e6) return sign + '$' + (a / 1e6).toFixed(2) + 'M';
    if (a >= 1e4) return sign + '$' + Math.round(a / 1e3) + 'K';
    if (a >= 1e3) return sign + '$' + (a / 1e3).toFixed(1) + 'K';
    return sign + '$' + Math.round(a);
  }
  // Axis ticks: "$8M", "$2.5M", "$500K" (no trailing zeros).
  function moneyTick(n) {
    if (n === 0) return '$0';
    if (Math.abs(n) >= 1e6) return '$' + parseFloat((n / 1e6).toFixed(2)) + 'M';
    if (Math.abs(n) >= 1e3) return '$' + parseFloat((n / 1e3).toFixed(1)) + 'K';
    return '$' + Math.round(n);
  }
  function moneyWords(n) {
    if (Math.abs(n) >= 1e6) return '$' + (n / 1e6).toFixed(2) + ' million';
    return money(n);
  }
  const pct = (p, digits = 1) => (Math.abs(p) * 100).toFixed(digits) + '%';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (id) => document.getElementById(id);
  const monthName = (key) => S.longLabel(key).split(' ')[0];

  /** "▲ 16.1%" with a word for screen readers, never color alone. */
  function deltaHtml(p, extraClass) {
    if (p === null || p === undefined || !isFinite(p)) return '<span class="sd-flat">–</span>';
    if (Math.abs(p) < 0.0005) return '<span class="sd-flat ' + (extraClass || '') + '">no change</span>';
    const up = p > 0;
    return '<span class="' + (up ? 'sd-up' : 'sd-down') + ' ' + (extraClass || '') + '">' +
      '<span aria-hidden="true">' + (up ? '▲' : '▼') + '</span> ' +
      '<span class="sd-visually-hidden">' + (up ? 'up' : 'down') + ' </span>' + pct(p) + '</span>';
  }
  function dollarDeltaHtml(d) {
    const up = d > 0;
    return '<span class="' + (up ? 'sd-up' : 'sd-down') + '">' + (up ? '+' : '−') + moneyShort(Math.abs(d)) + '</span>';
  }

  // ── Directory links ────────────────────────────────────────────────
  const slugPart = (s) => String(s).toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  function directoryEntry(name) {
    const id = Links.idFor(name);
    const list = window.DISPENSARIES;
    if (!id || !Array.isArray(list)) return null;
    return list.find((d) => d.id === id) || null;
  }
  function profileUrl(name) {
    const d = directoryEntry(name);
    if (!d) return null;
    return LEGACY_PROFILES[d.id] || '/dispensaries/' + slugPart(d.name) + '-' + slugPart(d.city) + '.html';
  }
  /** The listing's other names in the state data (renames, a second
   *  store on the same listing), most recently active first. */
  function sameListingNames(name) {
    const id = Links.idFor(name);
    if (!id) return [];
    return Links.namesFor(id)
      .map((n) => S.cleanName(n))
      .filter((n, i, all) => n !== name && all.indexOf(n) === i && M.shop(n))
      .sort((a, b) => M.keys.indexOf(M.shop(b).last) - M.keys.indexOf(M.shop(a).last));
  }
  function claimUrl(name) {
    const d = directoryEntry(name);
    if (d) return '/partner.html?claim=' + encodeURIComponent(d.id) + '&name=' + encodeURIComponent(d.name) + '#claim-form';
    return '/partner.html?name=' + encodeURIComponent(name.replace(/\s*\([^)]*\)\s*$/, '')) + '#claim-form';
  }

  // ── State ──────────────────────────────────────────────────────────
  const params = new URLSearchParams(location.search);
  const state = {
    month: M.keys.includes(params.get('month')) ? params.get('month') : M.latestKey,
    trendTown: null,
    trendRange: 'all',
    boardTown: null,
    search: '',
    sort: 'sales',
    showAll: false,
    shop: null,
    compare: '',
  };

  function syncUrl() {
    const p = new URLSearchParams(location.search);
    if (state.month !== M.latestKey) p.set('month', state.month); else p.delete('month');
    if (state.shop) p.set('store', state.shop); else p.delete('store');
    const q = p.toString();
    history.replaceState(null, '', location.pathname + (q ? '?' + q : '') + location.hash);
  }

  // ── Chart.js setup ─────────────────────────────────────────────────
  const hasChart = typeof window.Chart === 'function';
  if (hasChart) {
    Chart.defaults.font.family = "'Instrument Sans', system-ui, sans-serif";
    Chart.defaults.font.size = 12;
    Chart.defaults.color = C.text3;
    if (reduceMotion) Chart.defaults.animation = false;
  }
  const tooltipStyle = {
    backgroundColor: '#20245a',
    titleColor: C.text,
    bodyColor: C.text,
    borderColor: 'rgba(126, 240, 192, 0.35)',
    borderWidth: 1,
    padding: 10,
    cornerRadius: 10,
    titleFont: { weight: '600' },
    boxPadding: 4,
    usePointStyle: true,
  };

  // Vertical guide under the pointer on line charts.
  const crosshair = {
    id: 'sdCrosshair',
    afterDatasetsDraw(chart) {
      const active = chart.tooltip && chart.tooltip.getActiveElements();
      if (!active || !active.length) return;
      const x = active[0].element.x;
      const { top, bottom } = chart.chartArea;
      const ctx = chart.ctx;
      ctx.save();
      ctx.strokeStyle = C.cross;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, bottom); ctx.stroke();
      ctx.restore();
    },
  };
  // Dashed marker for the month the state switched systems.
  const switchLine = {
    id: 'sdSwitch',
    afterDatasetsDraw(chart, _args, opts) {
      if (!opts || opts.index === undefined || opts.index < 0) return;
      const xScale = chart.scales.x;
      const x = xScale.getPixelForValue(opts.index);
      const { top, bottom, left, right } = chart.chartArea;
      if (x < left || x > right) return;
      const ctx = chart.ctx;
      ctx.save();
      ctx.strokeStyle = C.text2;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, bottom); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = C.text2;
      ctx.font = "600 11px 'Instrument Sans', system-ui, sans-serif";
      const label = opts.label || '';
      const w = ctx.measureText(label).width;
      const onLeft = x + 6 + w > right;
      ctx.textAlign = onLeft ? 'right' : 'left';
      ctx.fillText(label, onLeft ? x - 6 : x + 6, top + 12);
      ctx.restore();
    },
  };

  let trendChart = null;
  let yoyChart = null;
  let shopChart = null;

  // ── Headline & tiles ───────────────────────────────────────────────
  function renderHeadline() {
    const s = M.summary(state.month);
    $('sd-big-label').textContent = 'In ' + s.label + ', border shops sold';
    $('sd-big').textContent = moneyWords(s.total);
    $('sd-big').title = moneyCents(s.total);

    const items = [];
    if (s.prev) items.push('<li class="sd-delta">' + deltaHtml(s.changeVsPrevPct) + '<span>vs ' + esc(s.prev.label) + ' (' + moneyShort(s.prev.total) + ')</span></li>');
    if (s.yearAgo) items.push('<li class="sd-delta">' + deltaHtml(s.changeVsYearPct) + '<span>vs ' + esc(s.yearAgo.label) + ' (' + moneyShort(s.yearAgo.total) + ')</span></li>');
    if (!items.length) items.push('<li class="sd-delta"><span>This is the first month on record.</span></li>');
    $('sd-deltas').innerHTML = items.join('');
    $('sd-perday').innerHTML = 'That\'s about <strong>' + money(s.perDay) + ' a day</strong> across ' + s.days + ' days. Exact total: ' + moneyCents(s.total) + '.';
    $('sd-maychange').hidden = !MAY_CHANGE.includes(state.month);

    $('sd-t-shops').textContent = String(s.shops);
    if (s.prev) {
      const d = s.shops - s.prev.shops;
      $('sd-t-shops-note').textContent = d === 0 ? 'Same as ' + monthName(s.prev.key) + '.'
        : Math.abs(d) + (d > 0 ? ' more' : ' fewer') + ' than ' + monthName(s.prev.key) + ' (' + s.prev.shops + ').';
    } else {
      $('sd-t-shops-note').textContent = 'Shops the state reported sales for.';
    }
    $('sd-t-median').textContent = moneyShort(s.median);
    $('sd-t-median').title = money(s.median);

    const top = M.shopsFor(state.month)[0];
    $('sd-t-top').textContent = top ? top.name : '–';
    $('sd-t-top-note').textContent = top ? moneyShort(top.total) + ' in ' + top.city + ' · ' + pct(top.share, 0) + ' of all sales' : '';
    $('sd-t-top-open').onclick = () => top && openShop(top.name);

    const cents = Math.round(s.adultShare * 100);
    $('sd-t-rec').textContent = cents + '¢ of every $1';
    $('sd-split-rec').style.width = (s.adultShare * 100) + '%';
    $('sd-split-med').style.width = ((1 - s.adultShare) * 100) + '%';
    $('sd-t-rec-note').textContent = 'went to recreational sales (' + moneyShort(s.adultUse) + '). Medical: ' + moneyShort(s.medical) + '.';
  }

  // ── Sales over time ────────────────────────────────────────────────
  function trendWindow() {
    const n = M.keys.length;
    const start = state.trendRange === '12' ? Math.max(0, n - 12) : 0;
    return { start, keys: M.keys.slice(start) };
  }
  function renderTrend() {
    const { start, keys } = trendWindow();
    const all = M.areaHistory(state.trendTown);
    const values = all.slice(start);
    const labels = keys.map((k) => S.shortLabel(k));
    const sel = keys.indexOf(state.month);
    const switchIdx = keys.indexOf(STATE_SWITCH);

    $('sd-trend-legend').textContent = state.trendTown ? state.trendTown + ' only' : 'All four towns';
    $('sd-trend-ref-key').hidden = switchIdx < 0;

    // Table view: same numbers as the chart.
    const rows = keys.map((k, i) => {
      const prev = start + i > 0 ? all[start + i - 1] : null;
      const p = prev ? (values[i] - prev) / prev : null;
      const shops = state.trendTown ? M.shopsFor(k, state.trendTown).length : M.month(k).shops;
      return '<tr><td>' + esc(S.longLabel(k)) + '</td><td class="num">' + money(values[i]) + '</td><td class="num">' + deltaHtml(p) + '</td><td class="num">' + shops + '</td></tr>';
    });
    $('sd-trend-table').innerHTML = '<thead><tr><th>Month</th><th class="num">Sales</th><th class="num">vs month before</th><th class="num">Shops</th></tr></thead><tbody>' + rows.reverse().join('') + '</tbody>';

    if (!hasChart) return;
    const pointRadius = keys.map((_, i) => (i === sel ? 6 : 0));
    const data = {
      labels,
      datasets: [{
        label: state.trendTown || 'All four towns',
        data: values,
        borderColor: C.series,
        backgroundColor: C.wash,
        fill: true,
        borderWidth: 2,
        tension: 0.25, cubicInterpolationMode: 'monotone',
        pointRadius,
        pointHoverRadius: 6,
        pointBackgroundColor: C.series,
        pointBorderColor: C.surface,
        pointBorderWidth: 2,
        pointHitRadius: 18,
      }],
    };
    if (trendChart) {
      trendChart.data = data;
      trendChart.options.plugins.sdSwitch.index = switchIdx;
      trendChart.update();
      return;
    }
    trendChart = new Chart($('sd-trend-chart'), {
      type: 'line',
      data,
      plugins: [crosshair, switchLine],
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        layout: { padding: { top: 8, right: 8 } },
        scales: {
          x: { grid: { display: false }, ticks: { maxRotation: 0, autoSkipPadding: 16 }, border: { color: C.grid } },
          y: {
            beginAtZero: true,
            grid: { color: C.grid, drawTicks: false },
            border: { display: false },
            ticks: { callback: (v) => moneyTick(v), padding: 8, maxTicksLimit: 6 },
          },
        },
        plugins: {
          legend: { display: false },
          sdSwitch: { index: switchIdx, label: 'Tracking switch' },
          tooltip: {
            ...tooltipStyle,
            displayColors: false,
            callbacks: {
              title: (items) => S.longLabel(trendWindow().keys[items[0].dataIndex]),
              label: (item) => 'Sales: ' + money(item.parsed.y),
              afterLabel: (item) => {
                const i = item.dataIndex;
                const vals = item.dataset.data;
                if (i === 0 && trendWindow().start === 0) return '';
                const all2 = M.areaHistory(state.trendTown);
                const idx = trendWindow().start + i;
                const prev = all2[idx - 1];
                if (!prev) return '';
                const p = (vals[i] - prev) / prev;
                return (p >= 0 ? 'Up ' : 'Down ') + pct(p) + ' from the month before';
              },
              footer: () => 'Tap to show this month',
            },
            footerColor: C.text3,
            footerFont: { weight: '400', size: 11 },
          },
        },
        onClick: (_e, els, chart) => {
          let idx = els && els.length ? els[0].index : null;
          if (idx === null) {
            const act = chart.tooltip && chart.tooltip.getActiveElements();
            if (act && act.length) idx = act[0].index;
          }
          if (idx !== null) setMonth(trendWindow().keys[idx]);
        },
      },
    });
  }

  // ── Towns ──────────────────────────────────────────────────────────
  function sparkline(history, selIdx) {
    const w = 200, h = 44, pad = 4;
    const max = Math.max(...history, 1);
    const n = history.length;
    const x = (i) => pad + (i * (w - pad * 2)) / Math.max(n - 1, 1);
    const y = (v) => h - pad - (v / max) * (h - pad * 2);
    const pts = history.map((v, i) => x(i).toFixed(1) + ',' + y(v).toFixed(1));
    const line = 'M' + pts.join('L');
    const area = line + 'L' + x(n - 1).toFixed(1) + ',' + (h - pad) + 'L' + x(0).toFixed(1) + ',' + (h - pad) + 'Z';
    const dot = selIdx >= 0 ? '<circle cx="' + x(selIdx).toFixed(1) + '" cy="' + y(history[selIdx]).toFixed(1) + '" r="4"></circle>' : '';
    return '<svg class="sd-spark" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true"><path class="area" d="' + area + '"></path><path class="line" d="' + line + '" vector-effect="non-scaling-stroke"></path>' + dot + '</svg>';
  }
  function renderTowns() {
    const towns = M.townsFor(state.month);
    const prev = M.summary(state.month).prev;
    $('sd-towns-sub').textContent = 'How the ' + towns.length + ' towns split ' + S.longLabel(state.month) + '\'s sales. The line shows each town\'s sales since ' + S.longLabel(M.keys[0]) + '.';
    const selIdx = M.keys.indexOf(state.month);
    $('sd-towns').innerHTML = towns.map((t) => (
      '<article class="sd-card sd-town">' +
        '<h3>' + esc(t.city) + '</h3>' +
        '<p class="sd-town-total" title="' + esc(money(t.total)) + '">' + moneyShort(t.total) + '</p>' +
        '<div class="sd-sharebar" aria-hidden="true"><span style="width:' + (t.share * 100).toFixed(2) + '%"></span></div>' +
        '<p class="sd-town-meta">' + pct(t.share, 1) + ' of all sales · ' + t.shops + (t.shops === 1 ? ' shop' : ' shops') + '</p>' +
        (prev ? '<p class="sd-town-meta">' + deltaHtml(t.changePct) + ' vs ' + esc(monthName(prev.key)) + '</p>' : '') +
        sparkline(t.history, selIdx) +
        '<button type="button" class="sd-linkbtn" data-town="' + esc(t.city) + '">See ' + esc(t.city) + ' shops</button>' +
      '</article>'
    )).join('');
    $('sd-towns').querySelectorAll('[data-town]').forEach((b) => b.addEventListener('click', () => {
      state.boardTown = b.dataset.town;
      state.showAll = true;
      renderBoard();
      $('sd-board-section').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }));
  }

  // ── Town chips (shared by chart and rankings) ──────────────────────
  function townChips(el, current, onPick) {
    const opts = [{ v: '', t: 'All towns' }].concat(M.cities.map((c) => ({ v: c, t: c })));
    el.innerHTML = opts.map((o) => '<button type="button" class="sd-chip" data-v="' + esc(o.v) + '" aria-pressed="' + ((current || '') === o.v) + '">' + esc(o.t) + '</button>').join('');
    el.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => onPick(b.dataset.v || null)));
  }

  // ── Rankings ───────────────────────────────────────────────────────
  function boardRows() {
    let rows = M.shopsFor(state.month, state.boardTown);
    const q = state.search.trim().toLowerCase();
    if (q) rows = rows.filter((s) => s.name.toLowerCase().includes(q));
    const byChange = (s) => (s.change === null ? null : s.change);
    if (state.sort === 'gain') rows = rows.filter((s) => byChange(s) !== null).sort((a, b) => b.change - a.change);
    else if (state.sort === 'drop') rows = rows.filter((s) => byChange(s) !== null).sort((a, b) => a.change - b.change);
    else if (state.sort === 'name') rows = rows.sort((a, b) => a.name.localeCompare(b.name));
    return rows;
  }
  function renderBoard() {
    townChips($('sd-board-towns'), state.boardTown, (v) => { state.boardTown = v; renderBoard(); });
    const all = M.shopsFor(state.month);
    const max = all.length ? all[0].total : 1;
    const rows = boardRows();
    const prev = M.summary(state.month).prev;
    const limit = state.showAll || state.search ? rows.length : Math.min(10, rows.length);
    const where = state.boardTown ? ' in ' + state.boardTown : '';
    $('sd-board-sub').textContent = (state.sort === 'sales' ? 'Ranked by sales in ' : 'Shops' + where + ' in ') + S.longLabel(state.month) +
      (state.sort === 'sales' ? where : '') + '. Numbers on the left rank each shop among all ' + all.length + '. Tap a shop for its full history.';

    if (!rows.length) {
      $('sd-board').innerHTML = '<li class="sd-empty">No shops match. Try another name or town.</li>';
    } else {
      $('sd-board').innerHTML = rows.slice(0, limit).map((s) => {
        let change;
        if (s.isNew) change = '<span class="sd-tag">New</span>';
        else if (s.changePct === null) change = '<span class="sd-flat" title="No sales reported the month before">–</span>';
        else change = '<span title="' + esc((s.change >= 0 ? '+' : '−') + money(Math.abs(s.change)) + (prev ? ' vs ' + prev.label : '')) + '">' + deltaHtml(s.changePct) + '</span>';
        return '<li><button type="button" class="sd-row" data-shop="' + esc(s.name) + '">' +
          '<span class="sd-rank">' + s.rank + '</span>' +
          '<span class="sd-name"><strong>' + esc(s.name) + '</strong><small>' + esc(s.city) + '</small></span>' +
          '<span class="sd-barcell"><span class="sd-bar" aria-hidden="true"><span style="width:' + Math.max(0.5, (s.total / max) * 100).toFixed(2) + '%"></span></span><span class="sd-amount" title="' + esc(money(s.total)) + '">' + moneyShort(s.total) + '</span></span>' +
          '<span class="sd-change">' + change + '</span>' +
        '</button></li>';
      }).join('');
    }
    $('sd-board').querySelectorAll('[data-shop]').forEach((b) => b.addEventListener('click', () => openShop(b.dataset.shop)));

    const more = $('sd-more');
    if (rows.length > 10 && !state.search) {
      more.hidden = false;
      more.textContent = state.showAll ? 'Show top 10' : 'Show all ' + rows.length + ' shops';
    } else {
      more.hidden = true;
    }
  }
  function downloadCsv() {
    const rows = M.shopsFor(state.month);
    const q = (v) => '"' + String(v).replace(/"/g, '""') + '"';
    const lines = [['Rank', 'Shop', 'Town', 'Total sales', 'Recreational (adult-use)', 'Medical', 'Change vs previous month'].map(q).join(',')];
    rows.forEach((s) => lines.push([s.rank, q(s.name), q(s.city), s.total.toFixed(2), s.adultUse.toFixed(2), s.medical.toFixed(2), s.change === null ? '' : s.change.toFixed(2)].join(',')));
    const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'border-dispensary-sales-' + state.month + '.csv';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  // ── Movers ─────────────────────────────────────────────────────────
  function renderMovers() {
    const s = M.summary(state.month);
    const box = $('sd-movers');
    if (!s.prev) {
      $('sd-movers-sub').textContent = '';
      box.innerHTML = '<p class="sd-card sd-empty" style="grid-column:1/-1">' + esc(s.label) + ' is the first month on record, so there is nothing to compare it with.</p>';
      return;
    }
    $('sd-movers-sub').textContent = 'Compared with ' + s.prev.label + '.';
    const mv = M.movers(state.month);
    const item = (name, right) => '<li><button type="button" data-shop="' + esc(name) + '"><span>' + esc(name) + '</span><span>' + right + '</span></button></li>';
    const card = (title, sub, list) => '<article class="sd-card sd-mover"><h3>' + title + '</h3><p class="sd-mover-sub">' + sub + '</p>' +
      (list.length ? '<ol>' + list.join('') + '</ol>' : '<p class="sd-none">None this month.</p>') + '</article>';
    box.innerHTML = [
      card('Biggest gains', 'Most dollars added', mv.up.slice(0, 3).map((x) => item(x.name, dollarDeltaHtml(x.change)))),
      card('Biggest drops', 'Most dollars lost', mv.down.slice(0, 3).map((x) => item(x.name, dollarDeltaHtml(x.change)))),
      card('New on the list', 'First month with sales', mv.fresh.slice(0, 4).map((x) => item(x.name, moneyShort(x.total)))),
      card('No sales reported', 'Had sales in ' + esc(monthName(s.prev.key)) + ', none this month', mv.missing.slice(0, 4).map((x) => item(x.name, '<span class="sd-flat">' + moneyShort(x.prev) + ' before</span>'))),
    ].join('');
    box.querySelectorAll('[data-shop]').forEach((b) => b.addEventListener('click', () => openShop(b.dataset.shop)));
  }

  // ── This year vs last year ─────────────────────────────────────────
  function renderYoy() {
    const thisYear = Number(M.latestKey.slice(0, 4));
    const lastYear = thisYear - 1;
    const monthsShort = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const val = (y, i) => {
      const m = M.month(y + '-' + String(i + 1).padStart(2, '0'));
      return m ? m.total : null;
    };
    const a = monthsShort.map((_, i) => val(lastYear, i));
    const b = monthsShort.map((_, i) => val(thisYear, i));
    if (a.every((v) => v === null)) {
      $('sd-yoy-sub').textContent = 'Comparisons start once there is a full year of data.';
      return;
    }
    let sa = 0, sb = 0, n = 0, firstI = -1, lastI = -1;
    a.forEach((v, i) => {
      if (v !== null && b[i] !== null) { sa += v; sb += b[i]; n++; if (firstI < 0) firstI = i; lastI = i; }
    });
    const p = sa > 0 ? (sb - sa) / sa : null;
    const span = n ? monthsShort[firstI] + (lastI > firstI ? '–' + monthsShort[lastI] : '') : '';
    const pending = MAY_CHANGE.filter((k) => k.startsWith(thisYear + '-')).map((k) => monthsShort[Number(k.slice(5)) - 1]);
    $('sd-yoy-sub').innerHTML = n
      ? esc(span + ' ' + thisYear) + ' sales were <strong>' + money(sb) + '</strong>, ' + (p >= 0 ? 'up ' : 'down ') + pct(p) + ' from the same months of ' + lastYear + ' (' + money(sa) + ').' +
        (pending.length ? ' ' + esc(pending.join(' and ')) + ' ' + thisYear + ' may still go up.' : '')
      : '';
    $('sd-yoy-legend').innerHTML = '<li><span class="sd-key sd-key-2"></span>' + lastYear + '</li><li><span class="sd-key sd-key-1"></span>' + thisYear + '</li>';

    const rows = monthsShort.map((m, i) => {
      const d = a[i] !== null && b[i] !== null && a[i] > 0 ? (b[i] - a[i]) / a[i] : null;
      return '<tr><td>' + m + '</td><td class="num">' + (a[i] === null ? '–' : money(a[i])) + '</td><td class="num">' + (b[i] === null ? '–' : money(b[i])) + '</td><td class="num">' + deltaHtml(d) + '</td></tr>';
    });
    $('sd-yoy-table').innerHTML = '<thead><tr><th>Month</th><th class="num">' + lastYear + '</th><th class="num">' + thisYear + '</th><th class="num">Change</th></tr></thead><tbody>' + rows.join('') + '</tbody>';

    if (!hasChart || yoyChart) return;
    const bar = (label, data, color) => ({
      label, data, backgroundColor: color, hoverBackgroundColor: color, borderRadius: { topLeft: 4, topRight: 4 },
      borderSkipped: 'bottom', maxBarThickness: 24, categoryPercentage: 0.7, barPercentage: 0.9,
    });
    yoyChart = new Chart($('sd-yoy-chart'), {
      type: 'bar',
      data: { labels: monthsShort, datasets: [bar(String(lastYear), a, C.series2), bar(String(thisYear), b, C.series)] },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        scales: {
          x: { grid: { display: false }, border: { color: C.grid }, ticks: { maxRotation: 0, autoSkipPadding: 8 } },
          y: { beginAtZero: true, grid: { color: C.grid, drawTicks: false }, border: { display: false }, ticks: { callback: (v) => moneyTick(v), padding: 8, maxTicksLimit: 5 } },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            ...tooltipStyle,
            callbacks: {
              title: (items) => monthsShort[items[0].dataIndex],
              label: (item) => item.dataset.label + ': ' + (item.parsed.y === null ? 'no data yet' : money(item.parsed.y)),
            },
          },
        },
      },
    });
  }

  // ── One shop ───────────────────────────────────────────────────────
  const dialog = $('sd-shop');
  function fillCompareOptions(name) {
    const names = M.shopNames().filter((n) => n !== name).sort((a, b) => a.localeCompare(b));
    $('sd-compare').innerHTML = '<option value="">Pick another shop</option>' + names.map((n) => '<option value="' + esc(n) + '"' + (n === state.compare ? ' selected' : '') + '>' + esc(n) + '</option>').join('');
  }
  function renderShop() {
    const name = state.shop;
    const info = M.shop(name);
    if (!info) return;
    const list = M.shopsFor(state.month);
    const row = list.find((s) => s.name === name);
    const s = M.summary(state.month);
    $('sd-shop-name').textContent = name;
    $('sd-shop-sub').textContent = info.city + ' · sales reported in ' + info.monthsReported + ' of ' + M.keys.length + ' months (' + S.shortLabel(info.first) + (info.first !== info.last ? ' to ' + S.shortLabel(info.last) : '') + ')';

    const fact = (label, value, note) => '<div class="sd-fact"><p class="sd-tile-label">' + label + '</p><p class="sd-tile-value">' + value + '</p>' + (note ? '<p class="sd-tile-note">' + note + '</p>' : '') + '</div>';
    const facts = [];
    if (row) {
      facts.push(fact('Sales in ' + esc(S.shortLabel(state.month)), moneyShort(row.total), esc(money(row.total))));
      facts.push(fact('Rank', '#' + row.rank, 'of ' + list.length + ' shops'));
      facts.push(fact('vs ' + esc(s.prev ? S.shortLabel(s.prev.key) : 'month before'), row.isNew ? 'New' : deltaHtml(row.changePct), row.change !== null ? esc((row.change >= 0 ? '+' : '−') + money(Math.abs(row.change))) : ''));
      facts.push(fact('Recreational share', pct(row.total > 0 ? row.adultUse / row.total : 0, 0), 'Medical: ' + esc(moneyShort(row.medical))));
    } else {
      facts.push(fact('Sales in ' + esc(S.shortLabel(state.month)), 'None reported', 'The state shows no sales for this shop this month.'));
    }
    facts.push(fact('Best month', esc(moneyShort(info.best.total)), esc(S.longLabel(info.best.key))));
    facts.push(fact('All months together', esc(moneyShort(info.lifetime)), 'Since ' + esc(S.shortLabel(info.first))));
    $('sd-shop-facts').innerHTML = facts.join('');

    const hist = M.shopHistory(name);
    const comp = state.compare ? M.shopHistory(state.compare) : null;
    $('sd-shop-legend').innerHTML = comp
      ? '<li><span class="sd-key sd-key-1"></span>' + esc(name) + '</li><li><span class="sd-key sd-key-2"></span>' + esc(state.compare) + '</li>'
      : '';
    $('sd-shop-table').innerHTML = '<thead><tr><th>Month</th><th class="num">' + esc(name) + '</th>' + (comp ? '<th class="num">' + esc(state.compare) + '</th>' : '') + '</tr></thead><tbody>' +
      M.keys.map((k, i) => '<tr><td>' + esc(S.longLabel(k)) + '</td><td class="num">' + (hist[i] === null ? '–' : money(hist[i])) + '</td>' + (comp ? '<td class="num">' + (comp[i] === null ? '–' : money(comp[i])) + '</td>' : '') + '</tr>').reverse().join('') + '</tbody>';

    const links = [];
    const entry = directoryEntry(name);
    const prof = profileUrl(name);
    const others = sameListingNames(name);
    if (entry && others.length) {
      const span = (n) => S.shortLabel(M.shop(n).first) + (M.shop(n).first !== M.shop(n).last ? ' to ' + S.shortLabel(M.shop(n).last) : '');
      links.push('<p class="sd-same-listing">The ' + esc(entry.name) + ' listing also covers ' +
        others.map((n) => '<button type="button" class="sd-linkish" data-open-shop="' + esc(n) + '">' + esc(n) + '</button>, ' + esc(span(n))).join('; ') +
        '. The state reports each name on its own, so each keeps its own figures.</p>');
    }
    if (prof) links.push('<a class="sd-btn" href="' + esc(prof) + '">See the ' + esc(entry.name) + ' listing</a>');
    links.push('<a class="sd-btn" href="' + esc(claimUrl(name)) + '">Own this shop? Claim your free listing</a>');
    $('sd-shop-links').innerHTML = links.join('');
    $('sd-shop-links').querySelectorAll('[data-open-shop]').forEach((b) =>
      b.addEventListener('click', () => openShop(b.getAttribute('data-open-shop'))));

    if (!hasChart) return;
    const selIdx = M.keys.indexOf(state.month);
    const ds = (label, data, color, withSel) => ({
      label, data, borderColor: color, backgroundColor: color, borderWidth: 2, tension: 0.25, cubicInterpolationMode: 'monotone', spanGaps: false,
      pointRadius: data.map((v, i) => (withSel && i === selIdx && v !== null ? 6 : (v !== null && (data[i - 1] === null || data[i - 1] === undefined) && (data[i + 1] === null || data[i + 1] === undefined) ? 4 : 0))),
      pointHoverRadius: 6, pointBackgroundColor: color, pointBorderColor: C.surface, pointBorderWidth: 2, pointHitRadius: 14,
    });
    const datasets = [ds(name, hist, C.series, true)];
    if (comp) datasets.push(ds(state.compare, comp, C.series2, false));
    const data = { labels: M.keys.map((k) => S.shortLabel(k)), datasets };
    if (shopChart) { shopChart.data = data; shopChart.update(); return; }
    shopChart = new Chart($('sd-shop-chart'), {
      type: 'line',
      data,
      plugins: [crosshair],
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        scales: {
          x: { grid: { display: false }, ticks: { maxRotation: 0, autoSkipPadding: 16 }, border: { color: C.grid } },
          y: { beginAtZero: true, grid: { color: C.grid, drawTicks: false }, border: { display: false }, ticks: { callback: (v) => moneyTick(v), padding: 8, maxTicksLimit: 5 } },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            ...tooltipStyle,
            callbacks: {
              title: (items) => S.longLabel(M.keys[items[0].dataIndex]),
              label: (item) => item.dataset.label + ': ' + (item.parsed.y === null || isNaN(item.parsed.y) ? 'no sales reported' : money(item.parsed.y)),
            },
          },
        },
      },
    });
  }
  function openShop(name) {
    if (!M.shop(name)) return;
    state.shop = name;
    if (state.compare === name) state.compare = '';
    fillCompareOptions(name);
    renderShop();
    syncUrl();
    if (typeof dialog.showModal === 'function') { if (!dialog.open) dialog.showModal(); }
    else dialog.setAttribute('open', '');
    $('sd-shop-close').focus();
  }
  function closeShop() {
    state.shop = null;
    if (typeof dialog.close === 'function' && dialog.open) dialog.close();
    else dialog.removeAttribute('open');
    syncUrl();
  }
  $('sd-shop-close').addEventListener('click', closeShop);
  dialog.addEventListener('close', () => { if (state.shop) { state.shop = null; syncUrl(); } });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) closeShop(); });
  $('sd-compare').addEventListener('change', (e) => { state.compare = e.target.value; renderShop(); });

  // ── Month picker ───────────────────────────────────────────────────
  const select = $('sd-month');
  select.innerHTML = [...M.keys].reverse().map((k) => '<option value="' + k + '">' + esc(S.longLabel(k)) + (k === M.latestKey ? ' (latest)' : '') + '</option>').join('');
  function setMonth(key) {
    if (!M.keys.includes(key)) return;
    state.month = key;
    renderAll();
    syncUrl();
  }
  select.addEventListener('change', () => setMonth(select.value));
  $('sd-prev').addEventListener('click', () => setMonth(M.keys[M.keys.indexOf(state.month) - 1]));
  $('sd-next').addEventListener('click', () => setMonth(M.keys[M.keys.indexOf(state.month) + 1]));
  $('sd-latest').addEventListener('click', () => setMonth(M.latestKey));
  $('sd-share').addEventListener('click', async () => {
    const msg = $('sd-share-msg');
    try {
      await navigator.clipboard.writeText(location.href);
      msg.textContent = 'Link copied';
    } catch (e) {
      msg.textContent = 'Copy this page\'s address to share it';
    }
    setTimeout(() => { msg.textContent = ''; }, 3000);
  });

  document.querySelectorAll('[data-range]').forEach((b) => b.addEventListener('click', () => {
    state.trendRange = b.dataset.range;
    document.querySelectorAll('[data-range]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    renderTrend();
  }));
  $('sd-search').addEventListener('input', (e) => { state.search = e.target.value; renderBoard(); });
  $('sd-sort').addEventListener('change', (e) => { state.sort = e.target.value; renderBoard(); });
  $('sd-more').addEventListener('click', () => { state.showAll = !state.showAll; renderBoard(); });
  $('sd-download').addEventListener('click', downloadCsv);

  function renderHero() {
    const first = M.keys[0];
    $('sd-badge-range').textContent = M.keys.length + ' months of data · ' + S.shortLabel(first) + ' to ' + S.shortLabel(M.latestKey);
    $('sd-badge-shops').textContent = M.month(M.latestKey).shops + ' shops with sales in ' + S.shortLabel(M.latestKey);
  }

  function renderAll() {
    select.value = state.month;
    const i = M.keys.indexOf(state.month);
    $('sd-prev').disabled = i <= 0;
    $('sd-next').disabled = i >= M.keys.length - 1;
    $('sd-latest').hidden = state.month === M.latestKey;
    renderHeadline();
    renderTrendTowns();
    renderTrend();
    renderTowns();
    renderBoard();
    renderMovers();
    if (state.shop) renderShop();
  }
  function renderTrendTowns() {
    townChips($('sd-trend-towns'), state.trendTown, (v) => { state.trendTown = v; renderTrendTowns(); renderTrend(); });
  }

  renderHero();
  renderAll();
  renderYoy();

  // Deep link from a directory listing: /data.html?shop=<directory id>
  // opens that listing's most recently reporting name in the state data.
  const shopParam = params.get('shop');
  const fromListing = shopParam
    ? Links.namesFor(shopParam).map((n) => S.cleanName(n)).filter((n) => M.shop(n))
      .sort((a, b) => M.keys.indexOf(M.shop(b).last) - M.keys.indexOf(M.shop(a).last) || M.shop(b).lifetime - M.shop(a).lifetime)[0]
    : null;
  if (fromListing) {
    const p = new URLSearchParams(location.search);
    p.delete('shop');
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : '') + location.hash);
    openShop(fromListing);
  }

  // Deep link from the home page: /data.html?store=NAME opens that shop.
  const storeParam = fromListing ? null : params.get('store');
  if (storeParam) {
    let hit = M.findShop(storeParam);
    // Directory spellings differ from the state's ("Fields of Dreams"),
    // so try the directory name of each mapped shop too.
    if (!hit && Array.isArray(window.DISPENSARIES)) {
      const norm = (x) => String(x).toLowerCase().replace(/[^a-z0-9]/g, '');
      const target = norm(storeParam);
      hit = M.shopNames().find((n) => directoryEntry(n) && norm(directoryEntry(n).name) === target) || null;
    }
    if (hit) openShop(hit);
  }
})();
