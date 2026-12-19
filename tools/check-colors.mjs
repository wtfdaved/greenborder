#!/usr/bin/env node
/* ═══════════════════════════════════════════════════════════════════
   Palette guardrail — `npm run check:colors`

   The site's color scheme is two brand colors (#558203 olive green and
   #FFF8B9 desert cream) plus their tints/shades, a short list of
   neutrals, and a handful of status colors that intentionally sit
   outside the brand. Colors are spread across ~30 hand-authored files,
   so the only thing keeping them from drifting is a check like this.

   Fails when it finds:
     1. an off-palette hex literal or rgb()/rgba() triple, and
     2. a documented text/background pairing that misses WCAG AA.
   ═══════════════════════════════════════════════════════════════════ */

import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

// ── The palette ────────────────────────────────────────────────────
const BRAND = {
  // After Dark — night (canvas and surfaces)
  '#0b0d26': 'night-950', '#0f1130': 'night-900', '#171a44': 'night-800 (canvas)',
  '#20245a': 'night-700 (surface)', '#2a2f6e': 'night-600', '#363b80': 'night-500',
  '#151840': 'canvas', '#12143a': 'canvas end', '#1d2050': 'cream-50 (surface)',
  '#23275e': 'cream-100 (surface)', '#05061a': 'shadow', '#030414': 'shadow',
  // mint (the "green" roles)
  '#1a3048': 'green-50', '#1e3a50': 'green-100', '#255c56': 'green-200', '#2e6b5e': 'green-300',
  '#8df3cb': 'green-400', '#5fe0aa': 'green-500 (BRAND)', '#6fe8b6': 'green-600',
  '#7ef0c0': 'green-700', '#a6f5d5': 'green-800', '#c9fae6': 'green-900',
  '#ecfff6': 'mint-50', '#d3fcec': 'mint-100', '#3fbf8a': 'mint-600', '#2e8f6e': 'mint-700',
  '#1f5c49': 'mint-800', '#163b34': 'mint-900', '#4fd49b': 'mint fill',
  // coral (the "cream" roles)
  '#ff8e72': 'cream-200 (BRAND coral)', '#ffa58e': 'cream-300', '#ffb8a6': 'cream-400',
  '#f57656': 'cream-500', '#ffc4b4': 'cream-600', '#ffb09c': 'cream-700', '#ffd0c4': 'cream-800',
  '#ffe2da': 'cream-900', '#fff1ec': 'coral-50', '#ffc9bb': 'coral-200', '#d95c3e': 'coral-600',
  '#b44a31': 'coral-700', '#8a3826': 'coral-800', '#5e271b': 'coral-900', '#e08670': 'ramp',
  '#c9705c': 'ramp',
  // ramp steps used by the ranked dashboard bars
  '#2f7f66': 'ramp', '#3a9a7a': 'ramp', '#4db48e': 'ramp', '#5fcba2': 'ramp',
  // ink (text on night)
  '#f2eeff': 'ink-900', '#e2ddf7': 'ink-700', '#cac6ea': 'ink-500', '#b3aedb': 'ink-300',
  '#c8c4f0': 'hairline', '#e7e3ff': 'starlight',
  // data-viz extras
  '#b8a6ff': 'viz lilac', '#5fb4e8': 'viz sky', '#8a86c9': 'viz dusk',
  // status on night
  '#ff8a9a': 'negative', '#8a1f33': 'negative on a mint fill',
};

// Grayscale, black/white and the browser-default-ish neutrals the pages
// were built on. These carry no hue, so they don't fight the brand.
const NEUTRALS = new Set([
  '#ffffff', '#000000', '#0a0a0a', '#111111', '#1a1a1a', '#222222',
  '#242424', '#2e2e2e', '#f8f8f8', '#f0f0f0', '#f3f4f6', '#cccccc',
  '#e5e7eb', '#d1d5db', '#cbd5e1', '#9ca3af', '#94a3b8', '#6b7280',
  '#4b5563', '#374151', '#334155', '#475569', '#1e293b', '#0f172a',
  '#86868b', '#6e6e73', '#1d1d1f',
]);

// Status colors: growth/decline and destructive actions must stay
// readable as status, so they are deliberately outside the brand.
const STATUS = new Set([
  '#dc2626', '#e11d48', '#be123c', '#f87171', '#ef4444', '#fca5a5',
]);

const ALLOWED = new Set([
  ...Object.keys(BRAND),
  ...NEUTRALS,
  ...STATUS,
]);

// ── WCAG AA pairings we promise in css/brand.css ───────────────────
// The light canvas is a gradient, so text is checked against its
// DARKEST stop (#f7f3e2). Checking against the lightest one flatters
// every ratio by ~8% and lets borderline colors pass here while failing
// at the bottom of a long page.
const CANVAS = '#171a44';
const RAISED = '#2a2f6e'; // the lightest place text sits

const PAIRS = [
  ['#f2eeff', RAISED, 4.5, 'body ink on the raised surface'],
  ['#cac6ea', RAISED, 4.5, 'ink-500 (secondary text) on the raised surface'],
  ['#b3aedb', RAISED, 4.5, 'ink-300 (muted text) on the raised surface'],
  ['#7ef0c0', RAISED, 4.5, 'mint brand text on the raised surface'],
  ['#6fe8b6', RAISED, 4.5, 'green-600 text on the raised surface'],
  ['#ffb09c', RAISED, 4.5, 'coral accent text on the raised surface'],
  ['#ff8a9a', RAISED, 4.5, 'negative on the raised surface'],
  ['#b3aedb', CANVAS, 4.5, 'muted text on the canvas'],
  ['#0f1130', '#5fe0aa', 4.5, 'label on the mint fill'],
  ['#0f1130', '#7ef0c0', 4.5, 'label on the light mint fill'],
  ['#0f1130', '#ff8e72', 4.5, 'label on the coral fill'],
  ['#0f1130', '#f57656', 4.5, 'label on the deep coral fill'],
  ['#8a1f33', '#7ef0c0', 4.5, 'decline figure on the mint ticker'],
  ['#20245a', '#7ef0c0', 4.5, 'secondary text on the mint ticker'],
  ['#5fe0aa', RAISED, 3.0, 'focus ring and icons on the raised surface'],
  ['#ff8e72', '#363b80', 3.0, 'filled vs empty star, premium'],
  ['#5fe0aa', '#363b80', 3.0, 'filled vs empty star, standard'],
];

// ── Fills that must never carry white text ─────────────────────────
// White on cream-400 is 1.6:1. This is the mistake the palette itself
// cannot catch, so it is checked in the markup: any element that puts
// `text-white` on a light cream fill fails the build.
const CREAM_FILLS =
  /\b(?:bg|from|via|to)-(?:gold|amber|yellow)-(?:50|100|200|300|400|500|600)\b|\b(?:bg|from|via|to)-(?:violet|indigo|purple)-(?:50|100|200|300|400|500)\b|\bbg-sand-(?:50|100|200|300|400|500)\b/;

const luminance = (hex) => {
  const c = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrast = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

// ── Scan ───────────────────────────────────────────────────────────
const files = execSync(
  "git ls-files -- '*.html' '*.css' '*.js' '*.mjs' '*.svg' '*.webmanifest'",
  { encoding: 'utf8' }
)
  .split('\n')
  .filter(Boolean)
  .filter((f) => !f.startsWith('node_modules/') && !f.startsWith('tools/') && !f.startsWith('vendor/'));

const toHex = (r, g, b) =>
  '#' + [r, g, b].map((n) => Number(n).toString(16).padStart(2, '0')).join('');

const offenders = [];
const whiteOnCream = [];

for (const file of files) {
  const lines = readFileSync(file, 'utf8').split('\n');

  // Every class list on the line, whether it came from a static
  // `class="…"` attribute or a template literal inside a renderer.
  lines.forEach((line, i) => {
    for (const m of line.matchAll(/class=["'`]([^"'`]*)["'`]/g)) {
      const classes = m[1];
      if (/\btext-white\b/.test(classes) && CREAM_FILLS.test(classes)) {
        whiteOnCream.push({
          file,
          line: i + 1,
          fill: classes.match(CREAM_FILLS)[0],
        });
      }
    }
  });

  lines.forEach((line, i) => {
    const found = new Set();

    for (const m of line.matchAll(/(?:#|%23)([0-9a-fA-F]{6})(?![0-9a-fA-F])/g)) {
      found.add('#' + m[1].toLowerCase());
    }
    for (const m of line.matchAll(
      /\brgba?\(\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})/g
    )) {
      found.add(toHex(m[1], m[2], m[3]));
    }

    for (const hex of found) {
      if (!ALLOWED.has(hex)) {
        offenders.push({ file, line: i + 1, hex, text: line.trim().slice(0, 100) });
      }
    }
  });
}

// ── Report ─────────────────────────────────────────────────────────
let failed = false;

if (offenders.length) {
  failed = true;
  console.error(`\n✖ ${offenders.length} off-palette color(s):\n`);
  for (const o of offenders) {
    console.error(`  ${o.file}:${o.line}  ${o.hex}`);
    console.error(`      ${o.text}`);
  }
  console.error(
    '\n  Use a token from css/brand.css, or add the value to the palette\n' +
      '  in tools/check-colors.mjs if it is a deliberate addition.\n'
  );
} else {
  console.log(`✔ palette clean across ${files.length} files`);
}

if (whiteOnCream.length) {
  failed = true;
  console.error(`\n✖ ${whiteOnCream.length} white label(s) on a cream fill:\n`);
  for (const o of whiteOnCream) {
    console.error(`  ${o.file}:${o.line}  text-white over ${o.fill}`);
  }
  console.error(
    '\n  Cream fills carry ink, not white — white on cream-400 is 1.6:1.\n' +
      '  Use text-green-900 (or a deeper fill, gold-700 and darker).\n'
  );
} else {
  console.log('✔ no white text sitting on a cream fill');
}

const failures = PAIRS.filter(([fg, bg, min]) => contrast(fg, bg) < min);
if (failures.length) {
  failed = true;
  console.error('\n✖ contrast pairings below their target:\n');
  for (const [fg, bg, min, label] of failures) {
    console.error(
      `  ${label}: ${fg} on ${bg} = ${contrast(fg, bg).toFixed(2)}:1 (need ${min}:1)`
    );
  }
} else {
  console.log(`✔ ${PAIRS.length} contrast pairings meet their WCAG target`);
}

process.exit(failed ? 1 : 0);
