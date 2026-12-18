// ============================================
// DEALS — what shops sent through the free Claim form
// ============================================
// The Claim form (/partner.html#claim-form) emails each submission; the
// site can't read that inbox, so a deal goes live by adding it here.
// Only add a deal a shop actually sent. Never invent one or copy one
// from another site.
//
// Fields:
//   shopId     id from data/dispensaries.js (required)
//   title      the deal in a few words, e.g. "20% off all edibles"
//   details    optional: the shop's own conditions, in plain words
//   days       optional: weekdays it runs, e.g. ["Tue"] or ["Fri","Sat"]
//   starts     YYYY-MM-DD the deal starts
//   ends       YYYY-MM-DD the last day of the deal (it hides itself after)
//   submitted  YYYY-MM-DD the shop sent it
//
// Example:
//   { shopId: 'sp2', title: '20% off edibles', days: ['Tue'],
//     starts: '2027-01-05', ends: '2027-01-26', submitted: '2027-01-02' },
//
// `npm run check:tools` (part of `npm test`) checks every entry: the shop must exist, the
// dates must be real and ends can't come before starts.

window.TGB_DEALS = [];
