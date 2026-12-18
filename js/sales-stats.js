/* ═══════════════════════════════════════════════════════════════════
   Sales stats — the math behind the sales dashboard on /data.html.

   Pure functions only: no DOM, no network. data.html hands this file
   the rows it already holds (rawData, monthKeys, monthLabels) and the
   dashboard draws whatever comes back. The same file runs under Node in
   tests/sales-stats.test.mjs, which checks every figure it produces
   against the state's CSV grand totals, so a math slip fails `npm test`
   instead of reaching the page.

   Every figure is a plain sum of the state's own numbers. Nothing here
   estimates, fills gaps or smooths.
   ═══════════════════════════════════════════════════════════════════ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SalesStats = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // The state export spells a few names two ways in different months.
  // These pairs never report in the same month, so they are one shop.
  // ("Hosue of Flowers" is NOT here: it reports beside House of Flowers
  // in Jan 2025, so it is a second license, kept apart.)
  const NAME_FIXES = { 'St Canapa': 'St. Canapa', 'UFORIA': 'Uforia' };
  const CITY_FIXES = { 'Chapparal': 'Chaparral' };

  const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];

  const round2 = (n) => Math.round(n * 100) / 100;

  function monthParts(key) {
    const [y, m] = key.split('-').map(Number);
    return { year: y, month: m };
  }
  function longLabel(key) {
    const { year, month } = monthParts(key);
    return MONTH_NAMES[month - 1] + ' ' + year;
  }
  function shortLabel(key) {
    const { year, month } = monthParts(key);
    return MONTH_NAMES[month - 1].slice(0, 3) + ' ' + year;
  }
  function daysIn(key) {
    const { year, month } = monthParts(key);
    return new Date(Date.UTC(year, month, 0)).getUTCDate();
  }
  function shiftKey(key, delta) {
    const { year, month } = monthParts(key);
    const d = new Date(Date.UTC(year, month - 1 + delta, 1));
    return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0');
  }
  function median(values) {
    if (!values.length) return 0;
    const s = [...values].sort((a, b) => a - b);
    const mid = Math.floor(s.length / 2);
    return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
  }
  function pctChange(now, before) {
    if (before === null || before === undefined || before <= 0) return null;
    return (now - before) / before;
  }

  function cleanName(dba) { return NAME_FIXES[dba] || dba; }
  function cleanCity(city) { return CITY_FIXES[city] || city; }

  /**
   * Build the model the dashboard reads.
   * @param {Array} rawData   rows from data.html
   * @param {string[]} monthKeys  "YYYY-MM", oldest first
   */
  function build(rawData, monthKeys) {
    const keys = [...monthKeys];
    const keySet = new Set(keys);

    // shop name -> month -> row
    const shopMonths = new Map();
    // month -> { total, adultUse, medical, shops:Set, cities: Map(city -> {total, shops:Set}) }
    const monthAgg = new Map(keys.map((k) => [k, {
      total: 0, adultUse: 0, medical: 0, shops: new Set(), cities: new Map(),
    }]));
    const cityNames = new Set();

    for (const r of rawData) {
      if (!keySet.has(r.month)) continue;
      const name = cleanName(r.dba);
      const city = cleanCity(r.city);
      cityNames.add(city);
      const total = Number(r.total) || 0;
      const adultUse = Number(r.adultUse) || 0;
      const medical = Number(r.medical) || 0;

      if (!shopMonths.has(name)) shopMonths.set(name, new Map());
      const sm = shopMonths.get(name);
      const prev = sm.get(r.month);
      if (prev) {
        // Never expected (check-data forbids a duplicate shop in a month),
        // but summing keeps the totals true if it ever happens.
        prev.total += total; prev.adultUse += adultUse; prev.medical += medical;
      } else {
        sm.set(r.month, { total, adultUse, medical, city });
      }

      const m = monthAgg.get(r.month);
      m.total += total; m.adultUse += adultUse; m.medical += medical;
      m.shops.add(name);
      if (!m.cities.has(city)) m.cities.set(city, { total: 0, shops: new Set() });
      const c = m.cities.get(city);
      c.total += total; c.shops.add(name);
    }

    // Towns in a fixed order: biggest seller overall first. Order never
    // changes with the month picked, so a town keeps its place.
    const cityTotals = new Map();
    for (const m of monthAgg.values()) {
      for (const [city, c] of m.cities) cityTotals.set(city, (cityTotals.get(city) || 0) + c.total);
    }
    const cities = [...cityNames].sort((a, b) => (cityTotals.get(b) || 0) - (cityTotals.get(a) || 0));

    const months = keys.map((key, i) => {
      const m = monthAgg.get(key);
      const shopTotals = [...m.shops].map((n) => shopMonths.get(n).get(key).total);
      return {
        key,
        index: i,
        label: longLabel(key),
        short: shortLabel(key),
        days: daysIn(key),
        total: round2(m.total),
        adultUse: round2(m.adultUse),
        medical: round2(m.medical),
        shops: m.shops.size,
        median: round2(median(shopTotals)),
        perDay: round2(m.total / daysIn(key)),
      };
    });
    const monthByKey = new Map(months.map((m) => [m.key, m]));

    // First and last month each shop reported, and its town (latest).
    const shopInfo = new Map();
    for (const [name, sm] of shopMonths) {
      const reported = keys.filter((k) => sm.has(k));
      const last = reported[reported.length - 1];
      let best = null;
      let lifetime = 0;
      for (const k of reported) {
        const t = sm.get(k).total;
        lifetime += t;
        if (!best || t > best.total) best = { key: k, total: t };
      }
      shopInfo.set(name, {
        name,
        city: sm.get(last).city,
        first: reported[0],
        last,
        monthsReported: reported.length,
        lifetime: round2(lifetime),
        best,
      });
    }

    function shopRow(name, key) {
      const sm = shopMonths.get(name);
      return sm ? sm.get(key) || null : null;
    }

    /** Shops with sales in `key`, biggest first, optionally one town. */
    function shopsFor(key, city) {
      const i = keys.indexOf(key);
      const prevKey = i > 0 ? keys[i - 1] : null;
      const yearKey = shiftKey(key, -12);
      const m = monthAgg.get(key);
      if (!m) return [];
      const all = [...m.shops].map((name) => {
        const row = shopMonths.get(name).get(key);
        const prev = prevKey ? shopRow(name, prevKey) : null;
        const info = shopInfo.get(name);
        return {
          name,
          city: row.city,
          total: round2(row.total),
          adultUse: round2(row.adultUse),
          medical: round2(row.medical),
          prev: prev ? round2(prev.total) : null,
          change: prev ? round2(row.total - prev.total) : null,
          changePct: prev ? pctChange(row.total, prev.total) : null,
          yearAgo: keySet.has(yearKey) && shopRow(name, yearKey) ? round2(shopRow(name, yearKey).total) : null,
          isNew: info.first === key && i > 0,
          share: m.total > 0 ? row.total / m.total : 0,
        };
      }).sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
      all.forEach((s, idx) => { s.rank = idx + 1; });
      return city ? all.filter((s) => s.city === city) : all;
    }

    /** One row per town for `key`, in the fixed town order. */
    function townsFor(key) {
      const i = keys.indexOf(key);
      const prevKey = i > 0 ? keys[i - 1] : null;
      const m = monthAgg.get(key);
      const p = prevKey ? monthAgg.get(prevKey) : null;
      return cities.map((city) => {
        const c = m && m.cities.get(city);
        const pc = p && p.cities.get(city);
        const total = c ? round2(c.total) : 0;
        const prev = pc ? round2(pc.total) : null;
        return {
          city,
          total,
          shops: c ? c.shops.size : 0,
          share: m && m.total > 0 ? total / m.total : 0,
          prev,
          change: prev !== null ? round2(total - prev) : null,
          changePct: pctChange(total, prev),
          history: keys.map((k) => {
            const mc = monthAgg.get(k).cities.get(city);
            return mc ? round2(mc.total) : 0;
          }),
        };
      });
    }

    /** Headline facts for one month. */
    function summary(key) {
      const m = monthByKey.get(key);
      if (!m) return null;
      const prev = m.index > 0 ? months[m.index - 1] : null;
      const yearAgo = monthByKey.get(shiftKey(key, -12)) || null;
      return {
        ...m,
        prev,
        yearAgo,
        changeVsPrev: prev ? round2(m.total - prev.total) : null,
        changeVsPrevPct: prev ? pctChange(m.total, prev.total) : null,
        changeVsYear: yearAgo ? round2(m.total - yearAgo.total) : null,
        changeVsYearPct: yearAgo ? pctChange(m.total, yearAgo.total) : null,
        adultShare: m.total > 0 ? m.adultUse / m.total : 0,
      };
    }

    /**
     * Shops that moved the most between the month before and `key`.
     * Gains and drops count dollars, so a small shop doubling from $2K
     * does not outrank a big shop adding $100K.
     */
    function movers(key) {
      const i = keys.indexOf(key);
      if (i <= 0) return { up: [], down: [], fresh: [], missing: [] };
      const prevKey = keys[i - 1];
      const rows = shopsFor(key);
      const both = rows.filter((s) => s.prev !== null);
      const up = both.filter((s) => s.change > 0).sort((a, b) => b.change - a.change);
      const down = both.filter((s) => s.change < 0).sort((a, b) => a.change - b.change);
      const fresh = rows.filter((s) => s.isNew);
      const now = new Set(rows.map((s) => s.name));
      const missing = shopsFor(prevKey)
        .filter((s) => !now.has(s.name))
        .map((s) => ({ name: s.name, city: s.city, prev: s.total }));
      return { up, down, fresh, missing };
    }

    /** Monthly sales for one shop; null where it reported nothing. */
    function shopHistory(name) {
      const sm = shopMonths.get(name);
      return keys.map((k) => (sm && sm.has(k) ? round2(sm.get(k).total) : null));
    }

    /** Area (or one town) total for every month. */
    function areaHistory(city) {
      return keys.map((k) => {
        const m = monthAgg.get(k);
        if (!city) return round2(m.total);
        const c = m.cities.get(city);
        return c ? round2(c.total) : 0;
      });
    }

    /** Find a shop from a loose name, as the home page links send it. */
    function findShop(query) {
      const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
      const target = norm(query);
      if (!target) return null;
      // Most recently active first, then biggest, so "Kushology 101"
      // opens the store that is still reporting.
      const names = [...shopInfo.values()]
        .sort((a, b) => keys.indexOf(b.last) - keys.indexOf(a.last) || b.lifetime - a.lifetime)
        .map((s) => s.name);
      return names.find((n) => norm(n) === target) ||
        names.find((n) => norm(n).startsWith(target)) ||
        names.find((n) => norm(n).includes(target)) ||
        null;
    }

    return {
      keys,
      months,
      cities,
      latestKey: keys[keys.length - 1],
      month: (key) => monthByKey.get(key) || null,
      shop: (name) => shopInfo.get(name) || null,
      shopNames: () => [...shopInfo.keys()],
      shopsFor,
      townsFor,
      summary,
      movers,
      shopHistory,
      areaHistory,
      findShop,
    };
  }

  return { build, longLabel, shortLabel, daysIn, shiftKey, median, cleanName, cleanCity };
});
