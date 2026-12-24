/* ═══════════════════════════════════════════════════════════════════
   Open now — is a shop open at this moment?

   Reads the "hours" field of data/dispensaries.js (mon..sun, each
   "7:00 AM-11:00 PM", "Open 24 hours" or "Closed"), which is copied from
   each shop's own website. Every shop is in New Mexico, so the clock is
   always America/Denver (Mountain Time), whatever the visitor's own
   time zone is.

   A shop with no hours is never "open now": we only say a shop is open
   when its own website told us so. The map and the home-page directory
   say this next to the filter.

   Overnight hours ("6:00 PM-2:00 AM") count from the day they start, so
   at 1 AM on Saturday a shop whose Friday hours run until 2 AM is open.
   "…-12:00 AM" means until midnight.

   Pure functions, no DOM. tests/open-now.test.mjs runs it under Node.
   ═══════════════════════════════════════════════════════════════════ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.OpenNow = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const ZONE = 'America/Denver';

  // "7:00 AM" -> minutes after midnight; null when it can't be read.
  function minutes(t) {
    const m = /^\s*(\d{1,2})(?::(\d{2}))?\s*([AP])M\s*$/i.exec(t || '');
    if (!m) return null;
    let h = Number(m[1]) % 12;
    if (m[3].toUpperCase() === 'P') h += 12;
    return h * 60 + Number(m[2] || 0);
  }

  // One day's value -> list of [open, close) spans in minutes from that
  // day's midnight. close may pass 1440 for hours that run overnight.
  function spans(v) {
    if (!v || v === 'Closed') return [];
    if (v === 'Open 24 hours') return [[0, 1440]];
    const parts = String(v).split('-');
    if (parts.length !== 2) return [];
    const open = minutes(parts[0]);
    let close = minutes(parts[1]);
    if (open === null || close === null) return [];
    if (close <= open) close += 1440; // until midnight, or past it
    return [[open, close]];
  }

  // Day of week and minutes after midnight in Mountain Time.
  function mountainClock(date) {
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: ZONE, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    });
    const p = {};
    fmt.formatToParts(date).forEach((x) => { p[x.type] = x.value; });
    const day = DAYS.indexOf(String(p.weekday).slice(0, 3).toLowerCase());
    return { day, min: (Number(p.hour) % 24) * 60 + Number(p.minute) };
  }

  /** Does this shop's own website list any hours? */
  function hasHours(hours) {
    return !!hours && DAYS.some((d) => typeof hours[d] === 'string' && hours[d].trim());
  }

  /** Is a shop with these hours open at `date` (default: now)? */
  function isOpen(hours, date) {
    if (!hasHours(hours)) return false;
    const { day, min } = mountainClock(date || new Date());
    if (day < 0) return false;
    const today = DAYS[day];
    const yesterday = DAYS[(day + 6) % 7];
    if (spans(hours[today]).some(([o, c]) => min >= o && min < c)) return true;
    // Yesterday's hours that ran past midnight.
    return spans(hours[yesterday]).some(([, c]) => c > 1440 && min < c - 1440);
  }

  return { isOpen, hasHours, spans, minutes, mountainClock };
});
