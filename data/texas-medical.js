// ============================================
// TEXAS MEDICAL DISPENSARY (El Paso side of the line)
// ============================================
// Texas-licensed medical cannabis locations in El Paso. They are kept
// out of data/dispensaries.js on purpose: that file feeds the New Mexico
// shop counts, the state sales dashboard, the quiz and the "21+ with any
// ID" wording, and none of that is true of a Texas medical dispensary.
// Only patients in the Compassionate Use Registry of Texas can buy here.
//
// Read by tools/build-dispensary-pages.mjs, which writes
// /dispensaries/<slug>.html and the "El Paso, Texas" part of the
// directory page. The home page card and el-paso-cannabis.html repeat
// the address and days by hand; tests/texas-medical.test.mjs fails if
// they stop matching this file.
//
// "hours" come from the company's own store locator, like the hours in
// data/dispensaries.js. "hoursChecked" is the day they were read and
// "rulesChecked" the day the state rules on the page were last checked.
// Nobody here is a sponsor.

window.TEXAS_MEDICAL = [
  {
    "id": "tx1",
    "slug": "texas-original-el-paso",
    "name": "Texas Original",
    "street": "803 Sunland Park Dr, Suite D",
    "city": "El Paso",
    "state": "TX",
    "zipCode": "79912",
    "phone": "(512) 614-0343",
    "website": "https://texasoriginal.com/",
    "menu": "https://texasoriginal.com/stores/txog-el-paso",
    "license": "0005",
    "hours": {"mon": "Closed", "tue": "Closed", "wed": "11:00 AM-6:00 PM", "thu": "Closed", "fri": "Closed", "sat": "11:00 AM-6:00 PM", "sun": "Closed"},
    "hoursSource": "https://texasoriginal.com/locations/",
    "hoursChecked": "2027-01-02",
    "rulesChecked": "2027-01-02"
  }
];
