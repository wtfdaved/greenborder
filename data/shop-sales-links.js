// ============================================
// DIRECTORY <-> STATE SALES LINKS
// ============================================
// The one place that says which directory listing (data/dispensaries.js,
// by its `id`) each name in the state's monthly sales reports belongs to.
// The home page cards, the sales dashboard (data.html), the map, the shop
// quiz and the generated shop pages all read this file, so a shop is
// linked everywhere or nowhere.
//
// Rules for adding a link (checked by hand, never by name alone):
//   - same store name AND same street address, or
//   - the same state license at the same address under a new name, or
//   - the listing itself names the old name ("formerly R. Greenleaf"), or
//   - David confirmed the new company runs the same shop (Dec 18, 2026:
//     Wax House, District 2, PSM Legacy, TenTen).
// A new company at an old shop's address is NOT a link until someone
// confirms it; it goes in NOT_IN_DIRECTORY with the reason.
//
// Names are the `dba` spellings exactly as they appear in data.html and
// sales-data-2026.js (both spellings when the state used two).
// `npm test` (tools/check-shop-links.mjs) fails if a sales name is in
// neither list, if a name sits in both, or if an id or name here no
// longer exists. When a new month brings a new name: link it here if it
// meets a rule above, otherwise add it to NOT_IN_DIRECTORY with why.
//
// Linking changes no sales figure. The dashboard still shows each state
// name as its own row; a listing just knows which rows are its own.

(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ShopSales = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // directory id -> state sales names, newest name first
  const LINKS = {
    // ── Sunland Park ──
    'custom_1772668487748': ['Astro Buds Dispensary & Lounge'],      // 1650 Appaloosa Dr
    'sp2': ['Mango Cannabis'],                                       // 1051 McNutt Rd
    'sp3': ['Dark Matter'],                                          // 1615 Appaloosa Dr
    'sp5': ['Top Crop'],                                             // 1621 Appaloosa Dr
    // Listing covers both stores (2355 McNutt and 1925 Appaloosa).
    // "Pecos Valley Production" is the same license at 1925 Appaloosa
    // before it reported as Score 420 Appaloosa (July 2025).
    'sp11': ['Score 420', 'Score 420 Appaloosa', 'Pecos Valley Production'],
    'sp1': ['Field of Dreams'],                                      // state spells it "Field"
    'sp6': ['Old Gods'],                                             // 1541 Appaloosa Unit 7
    'sp4': ['Cookies'],                                              // 1500 Appaloosa Ste B
    'sp13': ['Dispensary Near Me'],                                  // 1290 McNutt Rd
    'sp7': ['Prohibition 37'],                                       // 871 McNutt Rd
    'sp15': ['Apogee'],                                              // 1769 Victory Ln
    'sp9': ['Elevation 3789'],                                       // 1999 Futurity Dr Unit A
    'sp8': ['Everyday Weed', 'R Greenleaf'],                         // listing: "formerly R. Greenleaf"
    'sp21': ['Toke It Up'],                                          // 1999 Futurity Dr
    'sp19': ['Obi Wan Cannabis'],                                    // 2167 McNutt Rd Ste A
    // TenTen reported here until Jul 2025; Black Sheep from Sep 2025. Same shop (David).
    'sp23': ['Black Sheep', 'TenTen'],                               // 1925 Appaloosa Ste 6
    'sp14': ['Besos'],                                               // 1805 Futurity Dr
    'sp17': ['Greens'],                                              // 101 Maguey Ste 4
    'sp10': ['Everest', 'Everest (New License)'],                    // 1580 Appaloosa Ste 320
    'sp12': ['Empire Garden'],                                       // 1144 McNutt Rd
    'sp16': ['Ultra Health'],                                        // 1155 McNutt Rd
    'sp18': ['Green Labs'],                                          // 245 Derby Rd
    // Round House Reserve reported until May 2026; Wax House from Sep 2026. Same shop (David).
    'sp20': ['Wax House', 'Round House Reserve'],                    // 1165 McNutt Unit C5 / Suite C4
    'sp22': ['Sunshine Essentials'],                                 // 267 Anapra Rd
    'sp24': ['Urban Wellness'],                                      // 1500 Appaloosa Bldg A Ste 140
    'sp25': ['Hii Experience'],                                      // 1920 Appaloosa Dr
    'sp26': ['NRG LYFT'],                                            // 875 McNutt Rd
    'sp27': ['Sun City Grow Stand'],                                 // 1845 McNutt Rd
    'sp28': ['Twisted Cannabis'],                                    // 1979 Victory Dr Ste 9

    // ── Chaparral ──
    'ch1': ['Astro Buds Dispensary'],                                // 308 McCombs Rd
    'ch3': ['Green Therapy'],                                        // 460 County Line Dr Ste F
    'ch2': ['High Valley Cannabis'],                                 // 100 Arch Angel Way
    // Pure Medd reported until Mar 2026; PSM Legacy from Jun 2026. Same shop (David).
    // Listed as Puff Palace: PSM Legacy's retail license is at 401 Ralph St,
    // though its sales reports still say 170 McCombs.
    'ch4': ['PSM Legacy', 'Pure Medd'],                              // 170 McCombs / 401 Ralph St
    'custom_1772670316123': ['House of Flowers', 'House of Flowers (Manufacturing)'], // 1042 State Line, same company
    // Ganjika Gardens reported until May 2026; District 2 from Jun 2026. Same shop (David).
    'ch7': ['District 2', 'Ganjika Gardens'],                        // 1245 Riley Way
    'ch6': ['Area 54'],                                              // 764 Angelina Blvd
    'ch8': ['Groth'],                                                // 140 Schneberger Dr
    'ch10': ['Richy Rich'],
    'ch5': ['Stateline Cannabis', 'Stateline Cannabis (New License)'], // 101 Stephanie
    'ch9': ['Uforia', 'UFORIA'],                                     // 305 S County Line

    // ── Santa Teresa ──
    'st3': ['Public Affair'],                                        // 5323/5325 McNutt Rd
    'st2': ['Hi Life'],                                              // 5620 McNutt Rd
    'st4': ['Garden of Dreams', 'Garden of Dreams (Manufacturing)'], // 5300 McNutt Rd, same company
    'st1': ['St. Canapa', 'St Canapa'],                              // 5305 McNutt Rd

    // ── Anthony ──
    'an1': ['Rocky Mountain Cannabis'],                              // 816 Anthony Dr
    'an2': ['Top of the Eighth (401 Anthony Dr)'],
    'an3': ['Milla Cero', 'Milla Cero (New License)'],               // 103 Miller St
    'an4': ['Kushology 101 (1600 E OHara Rd)'],
    'an5': ['Calidad Cannabis'],                                     // 138 Anthony Dr
    'an6': ['Couth'],                                                // 132 Anthony Dr, Flower Boy Dispensary
  };

  // State sales names with no directory listing, and why. Kept so a new
  // name in next month's data is noticed instead of silently unlinked.
  const NOT_IN_DIRECTORY = {
    // Reported Dec 2025 to Mar 2026, nothing Apr to Aug 2026, $9 in Sep
    // 2026 and nothing in Oct. Leafly shows it closed. Not listed until it
    // is confirmed open.
    'PurLife': 'Santa Teresa, 900 Country Club Rd. Looks closed: no real sales since March 2026.',

    // Stopped reporting; no listing.
    'Cardiel Cannabis (1685 McNutt)': 'Sunland Park. Last reported April 2025.',
    'Cardiel Cannabis (100 Palomas Pl)': 'Sunland Park. Last reported May 2025.',
    'High Horse Sunland': 'Sunland Park, 1290 McNutt Ste D. Last reported June 2025.',
    'Nubes': 'Sunland Park, 100 Maguey Ct. Last reported March 2025.',
    'Yerba Viva': 'Sunland Park, 2327 McNutt Ste D. Last reported July 2025.',
    'High Horse': 'Chaparral, 545 S County Line. Last reported March 2025.',
    'Hosue of Flowers': 'Chaparral, 101 Magee Dr (a second House of Flowers license, state spelling). January 2025 only.',
    'Green Matrix': 'Anthony, 3100 S Highway 28. Last reported August 2025.',
    'GreenGo': 'Anthony, 816 Anthony Dr. Last reported March 2025.',
    'Kushology 101 (1400 E Ohara Road)': 'Anthony, a second Kushology 101 store run by another company. Last reported July 2025. The listing (an4) is the 1600 E OHara store.',
    'Top of the Eighth (1275 Anthony Dr)': 'Anthony, an earlier Top of the Eighth address. Last reported February 2025. The listing (an2) is 401 Anthony Dr.',
  };

  const BY_NAME = {};
  Object.keys(LINKS).forEach((id) => LINKS[id].forEach((n) => { BY_NAME[n] = id; }));

  /** Directory id for a state sales name, or null. */
  function idFor(name) { return Object.prototype.hasOwnProperty.call(BY_NAME, name) ? BY_NAME[name] : null; }
  /** State sales names for a directory id (newest first), or []. */
  function namesFor(id) { return Object.prototype.hasOwnProperty.call(LINKS, id) ? LINKS[id].slice() : []; }
  /** Does this listing have state sales data? */
  function hasSales(id) { return namesFor(id).length > 0; }
  /** Dashboard link for a listing: opens its sales history. */
  function salesUrl(id) { return hasSales(id) ? '/data.html?shop=' + encodeURIComponent(id) : null; }

  return { LINKS, NOT_IN_DIRECTORY, idFor, namesFor, hasSales, salesUrl };
});
