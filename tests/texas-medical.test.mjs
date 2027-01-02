// Texas medical dispensaries (data/texas-medical.js) — `npm test`
//
// They are licensed by Texas, not New Mexico, so they must never reach
// the New Mexico directory, its counts or the state sales. And the home
// page and El Paso guide repeat the address and open days by hand, so
// this fails when those copies stop matching the data file.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
global.window = {};
require('../data/dispensaries.js');
require('../data/texas-medical.js');
const { DISPENSARIES, TEXAS_MEDICAL } = global.window;
const ShopSales = require('../data/shop-sales-links.js');
const read = (f) => readFileSync(f, 'utf8');

const DAYS = { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' };

for (const t of TEXAS_MEDICAL) {
  assert.ok(!DISPENSARIES.some((d) => d.id === t.id || d.name === t.name), `${t.name} is in data/dispensaries.js`);
  assert.ok(!ShopSales.hasSales(t.id), `${t.name} is linked to New Mexico sales`);

  const open = Object.keys(DAYS).filter((k) => t.hours[k] !== 'Closed');
  const times = new Set(open.map((k) => t.hours[k]));
  assert.equal(times.size, 1, `${t.name}: open days have different hours, so the one-line hours on the home page need rewriting`);
  const names = open.map((k) => DAYS[k]);
  const line = `${names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' : ''}${names.at(-1)}, ${[...times][0].replace(/:00 /g, ' ').replace('-', '–')}`;

  const url = `/dispensaries/${t.slug}.html`;
  for (const f of ['index.html', 'el-paso-cannabis.html', 'dispensaries/index.html', url.slice(1)]) {
    const html = read(f);
    assert.ok(html.includes(t.street), `${f}: address is not "${t.street}"`);
    assert.ok(html.includes(line), `${f}: hours are not "${line}"`);
    if (f !== url.slice(1)) assert.ok(html.includes(url), `${f}: no link to ${url}`);
  }

  const page = read(url.slice(1));
  assert.match(page, /Registered Texas patients only/, `${url}: no "Registered Texas patients only" notice`);
  assert.ok(!/data\.html\?shop=/.test(page), `${url}: links to New Mexico sales`);
}
console.log(`✔ texas-medical: ${TEXAS_MEDICAL.length} Texas dispensary, kept out of New Mexico data, copies match`);
