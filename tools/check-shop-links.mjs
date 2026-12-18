#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════
   Directory <-> sales link guard — `npm run check:links`

   data/shop-sales-links.js says which directory listing each name in
   the state sales data belongs to. The home page, dashboard, map, quiz
   and shop pages all trust it, so check it:
     1. Every id it links is a real shop in data/dispensaries.js.
     2. Every name it links or lists really appears in the sales data
        (data.html rawData or sales-data-2026.js), so a typo can't hide.
     3. No sales name is linked to two listings, or both linked and
        listed as having no listing.
     4. Every sales name in data.html and sales-data-2026.js is either
        linked or listed in NOT_IN_DIRECTORY. A new name in a new month
        fails here on purpose: decide whether it is a listed shop (see
        the rules at the top of shop-sales-links.js), and if you can't
        be sure, add it to NOT_IN_DIRECTORY with the reason.
   ═══════════════════════════════════════════════════════════════════ */

import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const links = require('../data/shop-sales-links.js');

const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(readFileSync('data/dispensaries.js', 'utf8'), ctx, { filename: 'data/dispensaries.js' });
const ids = new Set(ctx.window.DISPENSARIES.map((d) => d.id));

// Sales names, exactly as spelled in each file.
const html = readFileSync('data.html', 'utf8');
const block = html.split('const rawData = [')[1].split('\n    ];')[0];
const dashNames = new Set([...block.matchAll(/'dba':\s*'((?:[^'\\]|\\.)*)'/g)].map((m) => m[1].replace(/\\'/g, "'")));

const homeCtx = {};
vm.createContext(homeCtx);
vm.runInContext(readFileSync('sales-data-2026.js', 'utf8') + '\nthis.__rows = newSalesData2026;', homeCtx);
const homeNames = new Set(homeCtx.__rows.map((r) => r.dba));

const allNames = new Set([...dashNames, ...homeNames]);
const fail = [];

const seen = new Map();
for (const [id, names] of Object.entries(links.LINKS)) {
  if (!ids.has(id)) fail.push(`linked id "${id}" is not in data/dispensaries.js`);
  if (!names.length) fail.push(`"${id}" has an empty list; remove it instead`);
  for (const n of names) {
    if (seen.has(n)) fail.push(`"${n}" is linked to both ${seen.get(n)} and ${id}`);
    seen.set(n, id);
    if (!allNames.has(n)) fail.push(`linked name "${n}" (${id}) is not in the sales data; check the spelling`);
  }
}
for (const n of Object.keys(links.NOT_IN_DIRECTORY)) {
  if (seen.has(n)) fail.push(`"${n}" is both linked (${seen.get(n)}) and listed as having no listing`);
  if (!allNames.has(n)) fail.push(`unlisted name "${n}" is not in the sales data; check the spelling or remove it`);
}
for (const n of [...allNames].sort()) {
  if (!seen.has(n) && !Object.prototype.hasOwnProperty.call(links.NOT_IN_DIRECTORY, n))
    fail.push(`sales name "${n}" is neither linked to a listing nor in NOT_IN_DIRECTORY (data/shop-sales-links.js)`);
}

// 5. Every listing with a link opens a shop on the dashboard
//    (/data.html?shop=<id> picks one of its names the model knows).
const S = require('../js/sales-stats.js');
const rawRows = [...block.matchAll(/\{[^}]*\}/g)].map((m) => {
  const o = {};
  for (const p of m[0].matchAll(/'(\w+)':\s*(?:'((?:[^'\\]|\\.)*)'|([-\d.]+))/g))
    o[p[1]] = p[2] !== undefined ? p[2].replace(/\\'/g, "'") : parseFloat(p[3]);
  return o;
});
const monthKeys = JSON.parse(html.match(/const monthKeys = (\[[^\]]*\]);/)[1]);
const M = S.build(rawRows, monthKeys);
for (const id of Object.keys(links.LINKS)) {
  if (!links.namesFor(id).some((n) => M.shop(S.cleanName(n))))
    fail.push(`listing "${id}" has no name the dashboard can open`);
}

const linkedIds = Object.keys(links.LINKS).length;
if (fail.length) {
  console.error('✖ Directory-sales links:\n  ' + fail.join('\n  '));
  process.exit(1);
}
console.log(`✔ Directory-sales links: ${linkedIds} of ${ids.size} listings linked to ${seen.size} sales names; ` +
  `${Object.keys(links.NOT_IN_DIRECTORY).length} sales names have no listing (listed with reasons)`);
