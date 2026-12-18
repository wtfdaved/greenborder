#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════
   Utility-page data guard — `npm run check:tools`

   The map, deals and calculator pages read four small hand-edited
   files. A typo in any of them fails quietly in the browser (a pin that
   never shows, a deal for a shop that doesn't exist), so check them
   here:
     1. Every id in shop-locations.js, sponsors.js and deals.js is a
        real shop in dispensaries.js.
     2. Every pin is a real coordinate inside the border-town area.
     3. Every deal has a title and real dates, and ends after it starts.
     4. The calculator's limits and tax rates match the figures checked
        against the state's own pages (see js/limits-calculator.js).
     5. The lounge hub (consumption-lounges.html, and its Spanish twin
        es/salones-de-consumo.html) lists exactly the shops
        marked hasConsumption in dispensaries.js. Its cards are written
        into the page, so when a shop opens or closes a lounge, copy or
        remove a card there too.
     6. The town table on the dispensary map (and its Spanish twin)
        gives each town's count of open shops in dispensaries.js, so
        adding, removing or closing a shop means updating that table.
   ═══════════════════════════════════════════════════════════════════ */

import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const load = (...files) => {
  const ctx = { window: {} };
  vm.createContext(ctx);
  for (const f of files) vm.runInContext(readFileSync(f, 'utf8'), ctx, { filename: f });
  return ctx.window;
};

const w = load('data/dispensaries.js', 'data/shop-locations.js', 'data/sponsors.js', 'data/deals.js');
const ids = new Set(w.DISPENSARIES.map((d) => d.id));
const fail = [];

// ── 1–2. pins ──────────────────────────────────────────────────────
// A box around Sunland Park, Santa Teresa, Anthony and Chaparral. A pin
// outside it is a geocoding miss, not a shop.
const BOX = { south: 31.7, north: 32.1, west: -106.7, east: -106.25 };
let pins = 0;
for (const [id, points] of Object.entries(w.SHOP_LOCATIONS)) {
  if (!ids.has(id)) fail.push(`shop-locations.js: "${id}" is not a shop in dispensaries.js`);
  for (const p of points) {
    pins++;
    const [lat, lng] = p;
    if (!(lat > BOX.south && lat < BOX.north && lng > BOX.west && lng < BOX.east))
      fail.push(`shop-locations.js: ${id} pin [${p}] is outside the border-town area`);
  }
}
for (const s of w.MAP_START_POINTS) {
  if (!s.id || !s.label || s.at.length !== 2) fail.push(`shop-locations.js: start point ${JSON.stringify(s)} is incomplete`);
}

// ── sponsors ───────────────────────────────────────────────────────
for (const id of w.TGB_SPONSORS) {
  if (!ids.has(id)) fail.push(`sponsors.js: "${id}" is not a shop in dispensaries.js`);
}

// ── 3. deals ───────────────────────────────────────────────────────
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !Number.isNaN(Date.parse(s + 'T00:00:00Z'));
const DAYS = new Set(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
w.TGB_DEALS.forEach((d, i) => {
  const at = `deals.js entry ${i + 1}`;
  if (!ids.has(d.shopId)) fail.push(`${at}: shopId "${d.shopId}" is not a shop in dispensaries.js`);
  if (!d.title || !String(d.title).trim()) fail.push(`${at}: needs a title`);
  for (const k of ['starts', 'ends', 'submitted'])
    if (!isDate(d[k])) fail.push(`${at}: ${k} must be a YYYY-MM-DD date`);
  if (isDate(d.starts) && isDate(d.ends) && d.ends < d.starts) fail.push(`${at}: ends before it starts`);
  for (const day of d.days || []) if (!DAYS.has(day)) fail.push(`${at}: "${day}" is not a weekday (use Sun–Sat)`);
});

// ── 4. calculator figures ──────────────────────────────────────────
const calc = load('js/limits-calculator.js').TGB_NM_RULES;
if (!calc) fail.push('limits-calculator.js: window.TGB_NM_RULES is missing');
else {
  const want = { flowerOz: 2, concentrateG: 16, ediblesMg: 800 };
  for (const [k, v] of Object.entries(want))
    if (calc.limits[k] !== v) fail.push(`limits-calculator.js: limits.${k} is ${calc.limits[k]}, state figure is ${v}`);
  const rates = calc.exciseRates.map((r) => `${r.from}:${r.rate}`).join(' ');
  if (rates !== '2026-07-01:0.14 2027-07-01:0.15')
    fail.push(`limits-calculator.js: excise rates "${rates}" differ from the state's schedule`);
}

// ── 5. lounge hub ──────────────────────────────────────────────────
const lounges = w.DISPENSARIES.filter((d) => d.hasConsumption);
let onPage = new Set();
for (const page of ['consumption-lounges.html', 'es/salones-de-consumo.html']) {
  const listHtml = (readFileSync(page, 'utf8').split('id="lounge-list"')[1] || '').split('\n    </div>')[0];
  onPage = new Set([...listHtml.matchAll(/data-shop="([^"]+)"/g)].map((m) => m[1]));
  for (const d of lounges)
    if (!onPage.has(d.id)) fail.push(`${page}: ${d.name} (${d.id}) has a lounge but no card in #lounge-list`);
  for (const id of onPage)
    if (!lounges.some((d) => d.id === id)) fail.push(`${page}: card "${id}" is not a shop with hasConsumption`);
}

// ── 6. map page town table ─────────────────────────────────────────
for (const page of ['dispensary-map.html', 'es/mapa-de-dispensarios.html']) {
  const table = (readFileSync(page, 'utf8').split('id="towns-title"')[1] || '').split('</table>')[0];
  const rows = [...table.matchAll(/<tr><td>([^<]+)<\/td><td>(\d+)<\/td>/g)];
  if (rows.length !== 4) fail.push(`${page}: town table not found`);
  for (const [, town, n] of rows) {
    const open = w.DISPENSARIES.filter((d) => d.city === town && !d.closed).length;
    if (Number(n) !== open) fail.push(`${page}: town table says ${n} open shops in ${town}, dispensaries.js has ${open}`);
  }
}

if (fail.length) {
  console.error(`\n✖ ${fail.length} utility-page data problem(s):\n`);
  fail.forEach((f) => console.error('  ' + f));
  console.error('');
  process.exit(1);
}
console.log(`✔ tools data: ${pins} pins for ${Object.keys(w.SHOP_LOCATIONS).length} shops, ${w.TGB_SPONSORS.length} sponsors, ${w.TGB_DEALS.length} deals, calculator figures match, ${onPage.size} lounge cards`);
