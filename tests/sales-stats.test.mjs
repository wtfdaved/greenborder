// ============================================
// SALES DASHBOARD MATH — js/sales-stats.js
// ============================================
// Run with: node tests/sales-stats.test.mjs
// Builds the dashboard's model from the rows in data.html and checks every
// kind of figure it shows against plain sums of those rows and against the
// state's own CSV exports. If the page could show a number that the state's
// files don't add up to, this fails.

import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const S = require(join(root, 'js/sales-stats.js'));

// Same parser as tools/check-data.mjs, so both read data.html one way.
const html = readFileSync(join(root, 'data.html'), 'utf8');
const block = html.split('const rawData = [')[1].split('\n    ];')[0];
const rows = [...block.matchAll(/\{[^}]*\}/g)].map((m) => {
  const o = {};
  for (const p of m[0].matchAll(/'(\w+)':\s*(?:'((?:[^'\\]|\\.)*)'|([-\d.]+))/g))
    o[p[1]] = p[2] !== undefined ? p[2].replace(/\\'/g, "'") : parseFloat(p[3]);
  return o;
});
const monthKeys = JSON.parse(html.match(/const monthKeys = (\[[^\]]*\]);/)[1].replace(/'/g, '"'));

const M = S.build(rows, monthKeys);
const near = (a, b, msg) => assert.ok(Math.abs(a - b) <= 0.02, `${msg}: ${a} != ${b}`);
let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('  ✔ ' + name); };

console.log('sales-stats');

test('every month in monthKeys is in the model, newest last', () => {
  assert.deepEqual(M.keys, monthKeys);
  assert.equal(M.latestKey, monthKeys.at(-1));
});

test('month totals, adult-use and medical equal the sum of their rows', () => {
  for (const m of M.months) {
    const mine = rows.filter((r) => r.month === m.key);
    near(m.total, mine.reduce((a, r) => a + r.total, 0), `${m.key} total`);
    near(m.adultUse, mine.reduce((a, r) => a + r.adultUse, 0), `${m.key} adult-use`);
    near(m.medical, mine.reduce((a, r) => a + r.medical, 0), `${m.key} medical`);
    assert.equal(m.shops, new Set(mine.map((r) => S.cleanName(r.dba))).size, `${m.key} shops`);
  }
});

test('towns add up to the month, and every row lands in a town', () => {
  for (const key of M.keys) {
    const towns = M.townsFor(key);
    near(towns.reduce((a, t) => a + t.total, 0), M.month(key).total, `${key} towns`);
    near(towns.reduce((a, t) => a + t.share, 0), 1, `${key} town shares`);
  }
});

test('shop lists add up to the month and are ranked biggest first', () => {
  for (const key of M.keys) {
    const shops = M.shopsFor(key);
    near(shops.reduce((a, s) => a + s.total, 0), M.month(key).total, `${key} shops`);
    shops.forEach((s, i) => {
      assert.equal(s.rank, i + 1);
      if (i) assert.ok(shops[i - 1].total >= s.total, `${key} order`);
    });
    for (const city of M.cities) {
      const one = M.shopsFor(key, city);
      const town = M.townsFor(key).find((t) => t.city === city);
      near(one.reduce((a, s) => a + s.total, 0), town.total, `${key} ${city}`);
      assert.equal(one.length, town.shops, `${key} ${city} shop count`);
    }
  }
});

test('month-over-month and year-over-year changes use the right months', () => {
  for (const m of M.months) {
    const s = M.summary(m.key);
    if (m.index === 0) { assert.equal(s.changeVsPrev, null); continue; }
    const prev = M.months[m.index - 1];
    near(s.changeVsPrev, m.total - prev.total, `${m.key} vs prev`);
    near(s.changeVsPrevPct, (m.total - prev.total) / prev.total, `${m.key} vs prev %`);
    const yk = S.shiftKey(m.key, -12);
    if (M.month(yk)) near(s.changeVsYear, m.total - M.month(yk).total, `${m.key} vs year`);
    else assert.equal(s.changeVsYear, null);
    near(s.perDay, m.total / s.days, `${m.key} per day`);
  }
  assert.equal(S.shiftKey('2026-01', -1), '2025-12');
  assert.equal(S.shiftKey('2026-10', -12), '2025-10');
  assert.equal(S.daysIn('2028-02'), 29);
});

test('each shop history matches its own rows', () => {
  for (const name of M.shopNames()) {
    const h = M.shopHistory(name);
    M.keys.forEach((k, i) => {
      const mine = rows.filter((r) => r.month === k && S.cleanName(r.dba) === name);
      if (!mine.length) assert.equal(h[i], null, `${name} ${k}`);
      else near(h[i], mine.reduce((a, r) => a + r.total, 0), `${name} ${k}`);
    });
  }
});

test('movers: gains, drops, new and missing shops are consistent', () => {
  for (const key of M.keys.slice(1)) {
    const mv = M.movers(key);
    mv.up.forEach((s) => assert.ok(s.change > 0));
    mv.down.forEach((s) => assert.ok(s.change < 0));
    const prevNames = new Set(M.shopsFor(M.keys[M.keys.indexOf(key) - 1]).map((s) => s.name));
    const nowNames = new Set(M.shopsFor(key).map((s) => s.name));
    mv.missing.forEach((s) => assert.ok(prevNames.has(s.name) && !nowNames.has(s.name)));
    mv.fresh.forEach((s) => assert.equal(M.shop(s.name).first, key));
  }
});

test('home-page store links still find their shop', () => {
  assert.equal(M.findShop('Field of Dreams'), 'Field of Dreams');
  assert.equal(M.findShop('mango cannabis'), 'Mango Cannabis');
  assert.equal(M.findShop('St Canapa'), 'St. Canapa');
  assert.ok(M.findShop('Kushology 101').startsWith('Kushology 101'));
  assert.equal(M.findShop('not a real shop zz'), null);
});

// The state's exports end with an unlabeled grand-total row (adult-use,
// medical and total in the last three columns). The model has to land on
// those exact figures.
// Every "<Month> <Year>.csv" export in the repo root is checked, so a
// new month's file is covered as soon as it is added.
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December'];
const CSV_MONTHS = Object.fromEntries(readdirSync(root)
  .map((f) => [f, f.match(/^([A-Z][a-z]+) (\d{4})\.csv$/)])
  .filter(([, m]) => m && MONTHS.includes(m[1]))
  .map(([f, m]) => [f, m[2] + '-' + String(MONTHS.indexOf(m[1]) + 1).padStart(2, '0')]));
const cellsOf = (line) => {
  const c = []; let cur = '', q = false;
  for (const ch of line) {
    if (ch === '"') q = !q;
    else if (ch === ',' && !q) { c.push(cur); cur = ''; }
    else cur += ch;
  }
  c.push(cur); return c;
};
const num = (s) => parseFloat(String(s).replace(/[$,\s]/g, '')) || 0;

test('monthly figures match the state CSV grand totals and town sums', () => {
  assert.ok(Object.keys(CSV_MONTHS).length > 0, 'no monthly CSVs found');
  for (const [file, key] of Object.entries(CSV_MONTHS)) {
    const path = join(root, file);
    if (!existsSync(path)) continue;
    assert.ok(M.month(key), `${file} has no matching month in data.html`);
    const lines = readFileSync(path, 'utf8').replace(/\r/g, '').split('\n').filter((l) => l.trim()).map(cellsOf);
    const grand = lines.at(-1);
    const m = M.month(key);
    near(m.medical, num(grand[5]), `${file} medical`);
    near(m.adultUse, num(grand[6]), `${file} adult-use`);
    near(m.total, num(grand[7]), `${file} total`);
    const byTown = {};
    for (const c of lines.slice(1, -1)) {
      const town = S.cleanCity(c[2].trim());
      byTown[town] = (byTown[town] || 0) + num(c[7]);
    }
    for (const t of M.townsFor(key)) near(t.total, byTown[t.city] || 0, `${file} ${t.city}`);
  }
});

console.log(`\n✔ ${passed} sales-stats checks passed (${Object.keys(CSV_MONTHS).length} state CSVs)`);
