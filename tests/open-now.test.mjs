// Checks js/open-now.js: Mountain Time, midnight closes, overnight hours,
// "Open 24 hours", "Closed", and shops with no hours. Part of `npm test`.
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { isOpen, hasHours } = require('../js/open-now.js');

// Mountain Standard Time is UTC-7 in December.
const at = (iso) => new Date(iso);
const week = (v) => ({ mon: v, tue: v, wed: v, thu: v, fri: v, sat: v, sun: v });

const day = week('9:00 AM-9:00 PM');
assert.equal(isOpen(day, at('2026-12-23T16:30:00Z')), true, '9:30 AM MST is open');
assert.equal(isOpen(day, at('2026-12-23T15:59:00Z')), false, '8:59 AM MST is closed');
assert.equal(isOpen(day, at('2026-12-24T04:00:00Z')), false, '9:00 PM MST is closed');
// 10 PM Mountain is 5 AM UTC the next day: still the Mountain day that counts.
assert.equal(isOpen(week('8:00 AM-11:00 PM'), at('2026-12-24T05:00:00Z')), true, '10 PM MST Wed is open until 11');

const midnight = week('8:00 AM-12:00 AM');
assert.equal(isOpen(midnight, at('2026-12-24T06:30:00Z')), true, '11:30 PM MST, open until midnight');
assert.equal(isOpen(midnight, at('2026-12-24T07:10:00Z')), false, '12:10 AM MST, closed after midnight');

const late = { ...week('Closed'), fri: '6:00 PM-2:00 AM' };
assert.equal(isOpen(late, at('2026-12-26T08:00:00Z')), true, '1 AM Saturday, Friday hours run to 2');
assert.equal(isOpen(late, at('2026-12-26T09:30:00Z')), false, '2:30 AM Saturday is closed');
assert.equal(isOpen(late, at('2026-12-27T08:00:00Z')), false, '1 AM Sunday: Saturday is closed');

assert.equal(isOpen(week('Open 24 hours'), at('2026-12-23T10:00:00Z')), true, '24 hours');
assert.equal(isOpen({ ...day, wed: 'Closed' }, at('2026-12-23T18:00:00Z')), false, 'closed Wednesday');

// Daylight time: 9:30 AM MDT is 15:30 UTC in July.
assert.equal(isOpen(day, at('2026-07-15T15:30:00Z')), true, 'summer time');

assert.equal(isOpen(undefined), false, 'no hours, never open now');
assert.equal(hasHours({}), false);
assert.equal(hasHours(day), true);

console.log('✔ open-now: Mountain Time, midnight, overnight and missing hours');
