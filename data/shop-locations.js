// ============================================
// SHOP MAP COORDINATES
// ============================================
// Map pins for /dispensary-map.html, keyed by the shop id in
// data/dispensaries.js. Each point comes from the U.S. Census Bureau
// geocoder (Public_AR_Current benchmark), looked up on Dec 18, 2026
// from the street address in data/dispensaries.js. The geocoder places
// a number along the street's address range, so a pin can be off by a
// block or two; the page says so and every shop has a Directions link
// that uses the full address.
//
// A shop with no entry here is still listed on the map page, under
// "Not on the map yet". These had no Census match (or an unsure one):
//   custom_1772668487748 Astro Buds   1650 Appaloosa Dr
//   sp17 Greens                       101 Maguey
//   sp18 Green Labs                   245 Derby Rd
//   sp22 Sunshine Essentials          267 Anapra Rd
//   ch5  (Chaparral)                  101 Stephanie
//   an4  (Anthony)                    1600 E O'Hara Rd (matched far west of I-10; left out)
//   st1  (Santa Teresa)               no street address on file
//   sp25 sp26 sp27 sp28 an5 an6       added Dec 18, 2026; not looked up yet
// To add one: look the address up at geocoding.geo.census.gov, or drop a
// pin on the building in any map, and add [lat, lng] below.

window.SHOP_LOCATIONS = {
  // Sunland Park
  sp2:  [[31.795602, -106.556632]],                 // 1051 McNutt Rd
  sp3:  [[31.803068, -106.571959]],                 // 1615 Appaloosa Dr
  sp5:  [[31.803081, -106.572018]],                 // 1621 Appaloosa Dr
  sp11: [[31.799724, -106.578017], [31.803158, -106.572374]], // 2355 McNutt Rd; 1925 Appaloosa Dr
  sp1:  [[31.803385, -106.563547]],                 // 159 Sunland Park Dr
  sp6:  [[31.801576, -106.563956]],                 // 1541 Appaloosa Dr
  sp8:  [[31.801576, -106.563956]],                 // 1541 Appaloosa (same building as Old Gods)
  sp4:  [[31.801800, -106.563485]],                 // 1500 Appaloosa Dr
  sp24: [[31.801800, -106.563485]],                 // 1500 Appaloosa Dr Bldg A (same street address as Cookies)
  sp13: [[31.795378, -106.560657]],                 // 1290 McNutt Rd
  sp7:  [[31.796896, -106.552210]],                 // 871 McNutt Rd
  sp15: [[31.803354, -106.566325]],                 // 1769 Victory (Census lists it as Victory Dr)
  sp9:  [[31.803954, -106.561752]],                 // 1999 Futurity Dr
  sp21: [[31.803954, -106.561752]],                 // 1999 Futurity Dr (same building as Elevation)
  sp19: [[31.798718, -106.575317]],                 // 2167 McNutt Rd
  sp23: [[31.803158, -106.572374]],                 // 1925 Appaloosa
  sp14: [[31.804122, -106.562265]],                 // 1805 Futurity Dr
  sp10: [[31.801706, -106.565531]],                 // 1580 Appaloosa Dr
  sp12: [[31.795636, -106.557189]],                 // 1144 McNutt Rd
  sp16: [[31.795345, -106.558620]],                 // 1155 McNutt Rd
  sp20: [[31.795325, -106.558890]],                 // 1165 McNutt Rd
  // Chaparral
  ch1:  [[32.017370, -106.409168]],                 // 308 McCombs Rd
  ch3:  [[32.028674, -106.377320]],                 // 460 County Line Dr
  ch2:  [[32.001995, -106.355110]],                 // 100 Archangel Way
  ch4:  [[32.006769, -106.409071]],                 // 170 McCombs Rd
  custom_1772670316123: [[32.001953, -106.358988]], // 1042 State Line Dr
  ch7:  [[32.013069, -106.325277]],                 // 1245 Riley Way
  ch6:  [[32.041017, -106.320734]],                 // 764 Angelina Blvd
  ch8:  [[32.005732, -106.389910]],                 // 140 Schneberger Dr
  ch10: [[32.001750, -106.338779]],                 // 101 Angelina Blvd
  ch9:  [[32.017604, -106.377186]],                 // 305 S County Line Dr
  // Santa Teresa
  st3:  [[31.847954, -106.625255]],                 // 5325 McNutt Rd
  st2:  [[31.856667, -106.636522]],                 // 5620 McNutt Rd
  st4:  [[31.849360, -106.626712]],                 // 5300 McNutt Rd
  // Anthony
  an1:  [[32.007270, -106.606488]],                 // 816 S Anthony Dr
  an2:  [[32.004001, -106.606428]],                 // 401 Anthony Dr (Census: 401 S Anthony Dr)
  an3:  [[32.003743, -106.605724]],                 // 103 Miller St
};

// Starting points for "closest to", also from the Census geocoder.
// labelEs is the name shown on the Spanish map page.
window.MAP_START_POINTS = [
  { id: 'downtown', label: 'Downtown El Paso (City Hall)', labelEs: 'Centro de El Paso (Ayuntamiento)', at: [31.761282, -106.485250] }, // 300 N Campbell St
  { id: 'utep',     label: 'UTEP', labelEs: 'UTEP', at: [31.770992, -106.503690] }, // 500 W University Ave
  { id: 'west',     label: 'West El Paso (Sunland Park Mall)', labelEs: 'Oeste de El Paso (Sunland Park Mall)', at: [31.817903, -106.545405] }, // 750 Sunland Park Dr
  { id: 'east',     label: 'East El Paso (Cielo Vista Mall)', labelEs: 'Este de El Paso (Cielo Vista Mall)', at: [31.775240, -106.384483] }, // 8401 Gateway Blvd W
];
