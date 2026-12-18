// ============================================
// SHOP MAP COORDINATES
// ============================================
// Map pins for /dispensary-map.html, the home page map and the shop quiz,
// keyed by the shop id in data/dispensaries.js. Each point is the shop's
// own place on Google Maps, read on Dec 18, 2026 (the place's coordinates,
// or its plus code where Google showed only that). Every shop in the
// directory has a pin.
//
// Two pins are not from a Google place of the shop itself:
//   ch4  Pure Medd   Google Maps has no listing for 170 McCombs Rd, so the
//                    pin is where that number falls along McCombs Rd,
//                    between Richy Rich (100) and Astro Buds (308).
//   an6  Couth       Google Maps lists the shop at 132 S Anthony Dr as
//                    "Flower Boy Dispensary"; the pin is that storefront.
//
// To add a shop: open it on Google Maps, copy the numbers from its
// address bar (the part after "!3d" is lat, after "!4d" is lng) or
// right-click the building, and add [lat, lng] below.

window.SHOP_LOCATIONS = {
  // Sunland Park
  custom_1772668487748: [[31.802018, -106.565475]], // 1650 Appaloosa Dr (Astro Buds)
  sp2:  [[31.794797, -106.556853]],                 // 1051 McNutt Rd
  sp3:  [[31.801421, -106.565359]],                 // 1615 Appaloosa Dr
  sp5:  [[31.801267, -106.565921]],                 // 1621 Appaloosa Dr
  sp11: [[31.799489, -106.578186], [31.802549, -106.570282]], // 2355 McNutt Rd; 1925 Appaloosa Dr
  sp1:  [[31.802768, -106.564130]],                 // 159 Sunland Park Dr
  sp6:  [[31.801262, -106.564483]],                 // 1541 Appaloosa Dr
  sp8:  [[31.801149, -106.563869]],                 // 1541 Appaloosa Dr, Units 1 & 2
  sp4:  [[31.801887, -106.564427]],                 // 1500 Appaloosa Dr Ste B
  sp24: [[31.802252, -106.564245]],                 // 1500 Appaloosa Dr Ste A140
  sp13: [[31.795707, -106.560847]],                 // 1290 McNutt Rd
  sp7:  [[31.795845, -106.554199]],                 // 871 McNutt Rd
  sp15: [[31.803189, -106.566364]],                 // 1769 Victory Ln
  sp9:  [[31.806168, -106.570057]],                 // 1999 Futurity Dr, Unit A
  sp21: [[31.805851, -106.570133]],                 // 1999 Futurity Dr, Building A
  sp19: [[31.798241, -106.575488]],                 // 2167 McNutt Rd, Suite A
  sp23: [[31.802402, -106.570331]],                 // 1925 Appaloosa Dr, Unit 6
  sp14: [[31.805312, -106.566688]],                 // 1805 Futurity Dr (plus code RC4M+48)
  sp17: [[31.810973, -106.592966]],                 // 101 Maguey Ct, Suite 4
  sp10: [[31.801937, -106.564937]],                 // 1580 Appaloosa Dr, Ste 320 (plus code RC2P+Q2)
  sp12: [[31.795995, -106.558200]],                 // 1144 McNutt Rd
  sp16: [[31.794982, -106.557690]],                 // 1155 McNutt Rd, Suites 106 & 107
  sp18: [[31.804437, -106.567062]],                 // 245 Derby Rd (plus code RC3M+Q5)
  sp20: [[31.794795, -106.559180]],                 // 1165 McNutt Rd, Units C4/C5
  sp22: [[31.793812, -106.556312]],                 // 267 Anapra Rd (plus code QCVV+GF)
  sp25: [[31.803176, -106.569746]],                 // 1920 Appaloosa Dr
  sp26: [[31.795653, -106.554493]],                 // 875 McNutt Rd
  sp27: [[31.796545, -106.570284]],                 // 1845 McNutt Rd
  sp28: [[31.804895, -106.569111]],                 // 1979 Victory Ln, Suite 9
  // Chaparral
  ch1:  [[32.017911, -106.409475]],                 // 308 McCombs Rd
  ch3:  [[32.031825, -106.377765]],                 // 460 S County Line Dr, Space F
  ch2:  [[32.002243, -106.355451]],                 // 100 Archangel Way
  ch4:  [[32.006769, -106.409071]],                 // 170 McCombs Rd (estimated; see note above)
  custom_1772670316123: [[32.002321, -106.345681]], // 1042 State Line Dr (House of Flowers)
  ch7:  [[32.012959, -106.324696]],                 // 1245 Riley Way
  ch6:  [[32.042745, -106.307609]],                 // 764 Angelina Blvd, Suite E
  ch8:  [[32.007923, -106.390484]],                 // 140 Schneberger Dr
  ch10: [[32.001611, -106.408594]],                 // 100 McCombs Rd
  ch5:  [[32.002011, -106.334836]],                 // 101 Stephanie Dr
  ch9:  [[32.016831, -106.376839]],                 // 305 S County Line Dr
  // Santa Teresa
  st3:  [[31.848312, -106.626188]],                 // 5325 McNutt Rd (plus code R9XF+8G)
  st2:  [[31.858852, -106.638824]],                 // 5620 McNutt Rd
  st4:  [[31.849119, -106.624727]],                 // 5300 McNutt Rd, Suite 12
  st1:  [[31.847539, -106.625439]],                 // 5305 McNutt Rd
  // Anthony
  an1:  [[32.007323, -106.606153]],                 // 816 S Anthony Dr
  an2:  [[32.002839, -106.607026]],                 // 401 Anthony Dr, Suite B
  an3:  [[32.003845, -106.606574]],                 // 103 Miller St
  an4:  [[32.020239, -106.585047]],                 // 1600 E O'Hara Rd, Building B
  an5:  [[32.001064, -106.605883]],                 // 138 Anthony Dr
  an6:  [[32.000935, -106.605883]],                 // 132 Anthony Dr (see note above)
};

// Starting points for "closest to", from the U.S. Census Bureau geocoder.
// labelEs is the name shown on the Spanish map page.
window.MAP_START_POINTS = [
  { id: 'downtown', label: 'Downtown El Paso (City Hall)', labelEs: 'Centro de El Paso (Ayuntamiento)', at: [31.761282, -106.485250] }, // 300 N Campbell St
  { id: 'utep',     label: 'UTEP', labelEs: 'UTEP', at: [31.770992, -106.503690] }, // 500 W University Ave
  { id: 'west',     label: 'West El Paso (Sunland Park Mall)', labelEs: 'Oeste de El Paso (Sunland Park Mall)', at: [31.817903, -106.545405] }, // 750 Sunland Park Dr
  { id: 'east',     label: 'East El Paso (Cielo Vista Mall)', labelEs: 'Este de El Paso (Cielo Vista Mall)', at: [31.775240, -106.384483] }, // 8401 Gateway Blvd W
];
