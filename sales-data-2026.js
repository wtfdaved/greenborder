// Generated from the NM CCD monthly sales exports (through "October 2026.csv") —
// standardized DBA names. Consumed by the home page Border Market Pulse
// section: per-store records for 2026, plus whole-window monthly totals
// for the trend chart and year-over-year comparison, plus detected
// per-store brand changes for the "Border Moves" feed.
// ── Release metadata ──
// Bumped whenever a new month is folded in. The home page uses this to
// show a "just published" badge and to date the provenance note, instead
// of anyone hand-editing month names into the markup.
const dataRelease = {
  latestMonth: "2026-10",
  publishedOn: "2026-12-18",
  addedMonths: ["2026-08", "2026-09", "2026-10"],
  // Shown under the pulse while the state is still collecting sales from
  // its September 2026 tracking-system switch. Drop it once CCD says the
  // transition uploads are complete.
  note: "New Mexico switched sales-tracking systems in September 2026, and some shops have not uploaded all their sales from the switch yet. September and October totals may rise when the state updates them.",
  source: "New Mexico Cannabis Control Division monthly retailer reports"
};

const newSalesData2026 = [
  {
    "month": "2026-01",
    "licensee": "APOGEE THERAPEUTICS LLC - RETAIL",
    "dba": "Apogee",
    "total": 38600.64,
    "adultUse": 36058.57,
    "medical": 2542.07,
    "city": "Sunland Park",
    "address": "1769 Victory Ln"
  },
  {
    "month": "2026-01",
    "licensee": "AREA 54 DISPENSARY LLC- ANGELINA BLVD RETAIL",
    "dba": "Area 54",
    "total": 22655.4,
    "adultUse": 19641.94,
    "medical": 3013.46,
    "city": "Chaparral",
    "address": "764 Angelina blvd"
  },
  {
    "month": "2026-01",
    "licensee": "ASTRO BUDS LLC - MCCOMBS RD RETAIL",
    "dba": "Astro Buds Dispensary",
    "total": 168109.99,
    "adultUse": 160207.14,
    "medical": 7902.85,
    "city": "Chaparral",
    "address": "308 McCombs Rd Spc 2"
  },
  {
    "month": "2026-01",
    "licensee": "BESOS LLC/ RETAIL FUTURITY DR",
    "dba": "Besos",
    "total": 38163.45,
    "adultUse": 36439.46,
    "medical": 1723.99,
    "city": "Sunland Park",
    "address": "1805 Futurity Dr"
  },
  {
    "month": "2026-01",
    "licensee": "DIABLO BUDS GROW 1 LLC - APPALOOSA STE 6",
    "dba": "Black Sheep",
    "total": 8503.27,
    "adultUse": 8479.27,
    "medical": 24,
    "city": "Sunland Park",
    "address": "1925 Appaloosa Ste 6"
  },
  {
    "month": "2026-01",
    "licensee": "BLUE WHALE SUNLAND - APPALOOSA ST RETAIL",
    "dba": "Cookies",
    "total": 694853.82,
    "adultUse": 650009.43,
    "medical": 44844.39,
    "city": "Sunland Park",
    "address": "1500 Appaloosa St Suite B"
  },
  {
    "month": "2026-01",
    "licensee": "CHADCOR HOLDINGS NM, LLC",
    "dba": "Dark Matter",
    "total": 999067.49,
    "adultUse": 963522.23,
    "medical": 35545.26,
    "city": "Sunland Park",
    "address": "1615 Appaloosa Dr"
  },
  {
    "month": "2026-01",
    "licensee": "DISPENSARY NEAR ME SUNLAND PARK LLC- MCNUTT RETAIL/CONSUMPTION",
    "dba": "Dispensary Near Me",
    "total": 67659.06,
    "adultUse": 64337.31,
    "medical": 3321.75,
    "city": "Sunland Park",
    "address": "1290 McNutt Rd"
  },
  {
    "month": "2026-01",
    "licensee": "NEBRO, LLC",
    "dba": "Elevation 3789",
    "total": 80478.27,
    "adultUse": 78176.77,
    "medical": 2301.5,
    "city": "Sunland Park",
    "address": "1999 Futurity Drive Unit A"
  },
  {
    "month": "2026-01",
    "licensee": "J AND J LOAN COMPANY- MCNUTT RETAIL",
    "dba": "Empire Garden",
    "total": 49825.18,
    "adultUse": 49485.68,
    "medical": 339.5,
    "city": "Sunland Park",
    "address": "1144 McNutt"
  },
  {
    "month": "2026-01",
    "licensee": "EVEREST APOTHECARY",
    "dba": "Everest",
    "total": 76590.93,
    "adultUse": 71395.57,
    "medical": 5195.36,
    "city": "Sunland Park",
    "address": "1580 Appaloosa Dr Ste 320"
  },
  {
    "month": "2026-01",
    "licensee": "FIELDS OF DREAMS - SUNLAND PARK RETAIL",
    "dba": "Field of Dreams",
    "total": 1203805.61,
    "adultUse": 1193081.15,
    "medical": 10724.46,
    "city": "Sunland Park",
    "address": "159 Sunland Park Dr"
  },
  {
    "month": "2026-01",
    "licensee": "GANJIKA GARDENS LLC/ RETAIL RILEY WAY",
    "dba": "Ganjika Gardens",
    "total": 19653.6,
    "adultUse": 18099.72,
    "medical": 1553.88,
    "city": "Chaparral",
    "address": "1245 Riley Way"
  },
  {
    "month": "2026-01",
    "licensee": "GARDEN OF DREAMS CANNABIS LLC",
    "dba": "Garden of Dreams",
    "total": 35289.82,
    "adultUse": 31819.8,
    "medical": 3470.02,
    "city": "Santa Teresa",
    "address": "5300 Mcnutt Rd"
  },
  {
    "month": "2026-01",
    "licensee": "GREEN LABS CANNABIS COMPANY, LLC- DERBY RD RETAIL",
    "dba": "Green Labs",
    "total": 21570.64,
    "adultUse": 21465.59,
    "medical": 105.05,
    "city": "Sunland Park",
    "address": "245 Derby Rd"
  },
  {
    "month": "2026-01",
    "licensee": "GREEN THERAPY DISPENSARY, LLC",
    "dba": "Green Therapy",
    "total": 522266,
    "adultUse": 489640,
    "medical": 32626,
    "city": "Chaparral",
    "address": "460 County Line Drive, Space F"
  },
  {
    "month": "2026-01",
    "licensee": "NUVES LLC - RANCH ROAD RETAIL",
    "dba": "Greens",
    "total": 26313.06,
    "adultUse": 26227.25,
    "medical": 85.81,
    "city": "Sunland Park",
    "address": "101 Maguey Suite 4"
  },
  {
    "month": "2026-01",
    "licensee": "GROTH INDUSTRIES LLC - SCHNEBERGER DR RETIAL",
    "dba": "Groth",
    "total": 32974.06,
    "adultUse": 30734.62,
    "medical": 2239.44,
    "city": "Chaparral",
    "address": "140 Schneberger Dr"
  },
  {
    "month": "2026-01",
    "licensee": "HI LIFE DISPENSARY LLC - MCNUTT RD - RETAIL",
    "dba": "Hi Life",
    "total": 58146.33,
    "adultUse": 48893.58,
    "medical": 9252.75,
    "city": "Santa Teresa",
    "address": "5620 McNutt Rd"
  },
  {
    "month": "2026-01",
    "licensee": "STATELINE CANNABIS NM LLC - ARCH ANGEL WAY RETAILER/CONSUMPTION",
    "dba": "High Valley Cannabis",
    "total": 206363.74,
    "adultUse": 201707.39,
    "medical": 4656.35,
    "city": "Chaparral",
    "address": "100 Arch Angel Way"
  },
  {
    "month": "2026-01",
    "licensee": "HOUSE OF FLOWERS ON THE BORDER LLC - RETAIL",
    "dba": "House of Flowers",
    "total": 91354.47,
    "adultUse": 84920.52,
    "medical": 6433.95,
    "city": "Chaparral",
    "address": "1042 State Line"
  },
  {
    "month": "2026-01",
    "licensee": "KUSHOLOGY 101 LLC - OHARA RD, RETAIL",
    "dba": "Kushology 101 (1600 E OHara Rd)",
    "total": 9619.69,
    "adultUse": 9417.33,
    "medical": 202.36,
    "city": "Anthony",
    "address": "1600 E OHara Rd"
  },
  {
    "month": "2026-01",
    "licensee": "SUNLAND MCNUTT GROUP LLC- MCNUTT RD RETAIL",
    "dba": "Mango Cannabis",
    "total": 1110326.13,
    "adultUse": 1072896.34,
    "medical": 37429.79,
    "city": "Sunland Park",
    "address": "1051 McNutt Rd"
  },
  {
    "month": "2026-01",
    "licensee": "RH AND MC LLC - MILLER ST RETAIL",
    "dba": "Milla Cero",
    "total": 24241.16,
    "adultUse": 20386,
    "medical": 3855.16,
    "city": "Anthony",
    "address": "103 Miller St"
  },
  {
    "month": "2026-01",
    "licensee": "OBI WAN CANNABIS LLC",
    "dba": "Obi Wan Cannabis",
    "total": 16004.14,
    "adultUse": 14554.67,
    "medical": 1449.47,
    "city": "Sunland Park",
    "address": "2167 McNutt Rd suite A"
  },
  {
    "month": "2026-01",
    "licensee": "OLD GODS CANNABIS INC/ RETAIL APPALOOSA UNIT7",
    "dba": "Old Gods",
    "total": 132399.34,
    "adultUse": 128291.34,
    "medical": 4108,
    "city": "Sunland Park",
    "address": "1541 Appaloosa Unit 7"
  },
  {
    "month": "2026-01",
    "licensee": "PROHIBITION 37 - MCNUTT RD RETAIL",
    "dba": "Prohibition 37",
    "total": 104662.67,
    "adultUse": 93685.53,
    "medical": 10977.14,
    "city": "Sunland Park",
    "address": "871 McNutt Rd"
  },
  {
    "month": "2026-01",
    "licensee": "FRESHIES LLC/ RETAIL MCNUTT RD",
    "dba": "Public Affair",
    "total": 40889.19,
    "adultUse": 37979.44,
    "medical": 2909.75,
    "city": "Santa Teresa",
    "address": "5325 McNutt Rd"
  },
  {
    "month": "2026-01",
    "licensee": "MEDD LLC - PALOMA BLANCA RETAIL",
    "dba": "Pure Medd",
    "total": 60227.31,
    "adultUse": 57839.31,
    "medical": 2388,
    "city": "Chaparral",
    "address": "170 McCombs"
  },
  {
    "month": "2026-01",
    "licensee": "PURLIFE - 900 COUNTRY CLUB RD RETAIL",
    "dba": "PurLife",
    "total": 68924.63,
    "adultUse": 62695.63,
    "medical": 6229,
    "city": "Sunland Park",
    "address": "900 Country Club Rd"
  },
  {
    "month": "2026-01",
    "licensee": "R GREENLEAF ORGANICS INC/ RETAIL APPALOOSA UNIT 1,2",
    "dba": "R Greenleaf",
    "total": 93989.98,
    "adultUse": 88869.36,
    "medical": 5120.62,
    "city": "Sunland Park",
    "address": "1541 Appaloosas Unit 1, 2, Crossing Offices"
  },
  {
    "month": "2026-01",
    "licensee": "R R HEMPIRE LLC - ANGELINA BLVD RETAIL",
    "dba": "Richy Rich",
    "total": 4872.18,
    "adultUse": 4782.34,
    "medical": 89.84,
    "city": "Chaparral",
    "address": "101 Angelina Blvd"
  },
  {
    "month": "2026-01",
    "licensee": "RMC NM, INC - ANTHONY RETAIL",
    "dba": "Rocky Mountain Cannabis",
    "total": 90464.13,
    "adultUse": 79636.91,
    "medical": 10827.22,
    "city": "Anthony",
    "address": "816 Anthony Dr"
  },
  {
    "month": "2026-01",
    "licensee": "ROUND HOUSE RESERVE, LLC - MCNUTT DR RETAIL",
    "dba": "Round House Reserve",
    "total": 12557.42,
    "adultUse": 11402.33,
    "medical": 1155.09,
    "city": "Sunland Park",
    "address": "1165 McNutt Dr Unit C5"
  },
  {
    "month": "2026-01",
    "licensee": "SCORE 420 - MCNUTT RETAIL",
    "dba": "Score 420",
    "total": 49581.92,
    "adultUse": 46362.35,
    "medical": 3219.57,
    "city": "Sunland Park",
    "address": "2355 McNutt Road"
  },
  {
    "month": "2026-01",
    "licensee": "PECOS VALLEY PRODUCTION INC - APPALOOSA DR RETAIL",
    "dba": "Score 420 Appaloosa",
    "total": 39535.05,
    "adultUse": 37858.57,
    "medical": 1676.48,
    "city": "Sunland Park",
    "address": "1925 Appaloosa Dr"
  },
  {
    "month": "2026-01",
    "licensee": "ST CANAPA LLC - MCNUTT RD RETAIL",
    "dba": "St Canapa",
    "total": 13984.83,
    "adultUse": 13251.69,
    "medical": 733.14,
    "city": "Santa Teresa",
    "address": "5305 McNutt Rd"
  },
  {
    "month": "2026-01",
    "licensee": "STATELINE CANNABIS NM LLC-STEPHANIE RETAIL/CONS",
    "dba": "Stateline Cannabis",
    "total": 2566.14,
    "adultUse": 2545.18,
    "medical": 20.96,
    "city": "Chaparral",
    "address": "101 Stephanie"
  },
  {
    "month": "2026-01",
    "licensee": "STATELINE CANNABIS NM LLC- STEPHANIE RETAIL",
    "dba": "Stateline Cannabis (New License)",
    "total": 10335.81,
    "adultUse": 9364.12,
    "medical": 971.69,
    "city": "Chaparral",
    "address": "101 Stephanie"
  },
  {
    "month": "2026-01",
    "licensee": "NEWBERRY FARMS LLC - MCNUTT RD. RETAIL",
    "dba": "Sun City Grow Stand",
    "total": 5381.17,
    "adultUse": 4945.39,
    "medical": 435.78,
    "city": "Sunland Park",
    "address": "1845 McNutt Rd"
  },
  {
    "month": "2026-01",
    "licensee": "SUNSHINE ESSENTIALS/ RETAIL MCNUTT",
    "dba": "Sunshine Essentials",
    "total": 3677.39,
    "adultUse": 3279.85,
    "medical": 397.53,
    "city": "Sunland Park",
    "address": "267 Anapra Rd"
  },
  {
    "month": "2026-01",
    "licensee": "TOKE IT UP DISPENSARY AND LOUNGE LLC- FUTURITY DRIVE RETAIL",
    "dba": "Toke It Up",
    "total": 15430.78,
    "adultUse": 13716.44,
    "medical": 1714.34,
    "city": "Sunland Park",
    "address": "1999 Futurity Drive"
  },
  {
    "month": "2026-01",
    "licensee": "CHADCOR HOLDINGS NM- RETAIL",
    "dba": "Top Crop",
    "total": 282619.72,
    "adultUse": 268963.87,
    "medical": 13655.85,
    "city": "Sunland Park",
    "address": "1621 Appaloosa Dr"
  },
  {
    "month": "2026-01",
    "licensee": "TOP OF THE 8TH LLC - ANTHONY DRIVE RETAIL",
    "dba": "Top of the Eighth (401 Anthony Dr)",
    "total": 64674.26,
    "adultUse": 52938.48,
    "medical": 11735.78,
    "city": "Anthony",
    "address": "401 Anthony Dr Ste B"
  },
  {
    "month": "2026-01",
    "licensee": "575 CANNABIS LLC- RETAIL 305 S COUNTY LINE",
    "dba": "Uforia",
    "total": 6081.78,
    "adultUse": 5604.16,
    "medical": 477.62,
    "city": "Chaparral",
    "address": "305 S County Line Dr"
  },
  {
    "month": "2026-01",
    "licensee": "NEW MEXICO TOP ORGANICS ULTRA HEALTH INC  SUNLAND PARK RETAIL",
    "dba": "Ultra Health",
    "total": 30700.44,
    "adultUse": 25603.72,
    "medical": 5096.72,
    "city": "Sunland Park",
    "address": "1155 McNutt Road"
  },
  {
    "month": "2026-01",
    "licensee": "URBAN WELLNESS - APPALOOSA DR RETAILER",
    "dba": "Urban Wellness",
    "total": 110567.17,
    "adultUse": 104914.73,
    "medical": 5652.44,
    "city": "Sunland Park",
    "address": "1500 Appaloosa Dr Bldg A Ste 140"
  },
  {
    "month": "2026-02",
    "licensee": "APOGEE THERAPEUTICS LLC - RETAIL",
    "dba": "Apogee",
    "total": 30883.28,
    "adultUse": 29478.89,
    "medical": 1404.39,
    "city": "Sunland Park",
    "address": "1769 Victory Ln"
  },
  {
    "month": "2026-02",
    "licensee": "AREA 54 DISPENSARY LLC- ANGELINA BLVD RETAIL",
    "dba": "Area 54",
    "total": 24341.84,
    "adultUse": 20140.11,
    "medical": 4201.73,
    "city": "Chaparral",
    "address": "764 Angelina blvd"
  },
  {
    "month": "2026-02",
    "licensee": "ASTRO BUDS LLC - MCCOMBS RD RETAIL",
    "dba": "Astro Buds Dispensary",
    "total": 140280.66,
    "adultUse": 133738.46,
    "medical": 6542.2,
    "city": "Chaparral",
    "address": "308 McCombs Rd Spc 2"
  },
  {
    "month": "2026-02",
    "licensee": "ASTRO BUDS LLC - APPALOOSA DRIVE CONSUMPTION / RETAIL",
    "dba": "Astro Buds Dispensary & Lounge",
    "total": 160692.06,
    "adultUse": 152212.48,
    "medical": 8479.58,
    "city": "Sunland Park",
    "address": "1650 Appaloosa Drive"
  },
  {
    "month": "2026-02",
    "licensee": "BESOS LLC/ RETAIL FUTURITY DR",
    "dba": "Besos",
    "total": 37632.97,
    "adultUse": 36923.77,
    "medical": 709.2,
    "city": "Sunland Park",
    "address": "1805 Futurity Dr"
  },
  {
    "month": "2026-02",
    "licensee": "DIABLO BUDS GROW 1 LLC - APPALOOSA STE 6",
    "dba": "Black Sheep",
    "total": 3859.04,
    "adultUse": 3823.03,
    "medical": 36.01,
    "city": "Sunland Park",
    "address": "1925 Appaloosa Ste 6"
  },
  {
    "month": "2026-02",
    "licensee": "BLUE WHALE SUNLAND - APPALOOSA ST RETAIL",
    "dba": "Cookies",
    "total": 692110.95,
    "adultUse": 647802.1,
    "medical": 44308.85,
    "city": "Sunland Park",
    "address": "1500 Appaloosa St Suite B"
  },
  {
    "month": "2026-02",
    "licensee": "CHADCOR HOLDINGS NM, LLC",
    "dba": "Dark Matter",
    "total": 914582.34,
    "adultUse": 883715.39,
    "medical": 30866.95,
    "city": "Sunland Park",
    "address": "1615 Appaloosa Dr"
  },
  {
    "month": "2026-02",
    "licensee": "DISPENSARY NEAR ME SUNLAND PARK LLC- MCNUTT RETAIL/CONSUMPTION",
    "dba": "Dispensary Near Me",
    "total": 64234.1,
    "adultUse": 60381.19,
    "medical": 3852.91,
    "city": "Sunland Park",
    "address": "1290 McNutt Rd"
  },
  {
    "month": "2026-02",
    "licensee": "NEBRO, LLC",
    "dba": "Elevation 3789",
    "total": 64914.21,
    "adultUse": 63233.21,
    "medical": 1681,
    "city": "Sunland Park",
    "address": "1999 Futurity Drive Unit A"
  },
  {
    "month": "2026-02",
    "licensee": "J AND J LOAN COMPANY- MCNUTT RETAIL",
    "dba": "Empire Garden",
    "total": 45534.07,
    "adultUse": 44989.64,
    "medical": 544.43,
    "city": "Sunland Park",
    "address": "1144 McNutt"
  },
  {
    "month": "2026-02",
    "licensee": "EVEREST APOTHECARY",
    "dba": "Everest",
    "total": 67907.97,
    "adultUse": 63667.05,
    "medical": 4240.92,
    "city": "Sunland Park",
    "address": "1580 Appaloosa Dr Ste 320"
  },
  {
    "month": "2026-02",
    "licensee": "FIELDS OF DREAMS - SUNLAND PARK RETAIL",
    "dba": "Field of Dreams",
    "total": 1075152.01,
    "adultUse": 1062564.91,
    "medical": 12587.1,
    "city": "Sunland Park",
    "address": "159 Sunland Park Dr"
  },
  {
    "month": "2026-02",
    "licensee": "GANJIKA GARDENS LLC/ RETAIL RILEY WAY",
    "dba": "Ganjika Gardens",
    "total": 18207.08,
    "adultUse": 17248.56,
    "medical": 958.52,
    "city": "Chaparral",
    "address": "1245 Riley Way"
  },
  {
    "month": "2026-02",
    "licensee": "GARDEN OF DREAMS CANNABIS LLC",
    "dba": "Garden of Dreams",
    "total": 29640.08,
    "adultUse": 27512.76,
    "medical": 2127.32,
    "city": "Santa Teresa",
    "address": "5300 Mcnutt Rd"
  },
  {
    "month": "2026-02",
    "licensee": "GREEN LABS CANNABIS COMPANY, LLC- DERBY RD RETAIL",
    "dba": "Green Labs",
    "total": 6554.19,
    "adultUse": 6502.49,
    "medical": 51.7,
    "city": "Sunland Park",
    "address": "245 Derby Rd"
  },
  {
    "month": "2026-02",
    "licensee": "GREEN THERAPY DISPENSARY, LLC",
    "dba": "Green Therapy",
    "total": 462042,
    "adultUse": 435154,
    "medical": 26888,
    "city": "Chaparral",
    "address": "460 County Line Drive, Space F"
  },
  {
    "month": "2026-02",
    "licensee": "NUVES LLC - RANCH ROAD RETAIL",
    "dba": "Greens",
    "total": 23213.82,
    "adultUse": 23128.56,
    "medical": 85.26,
    "city": "Sunland Park",
    "address": "101 Maguey Suite 4"
  },
  {
    "month": "2026-02",
    "licensee": "GROTH INDUSTRIES LLC - SCHNEBERGER DR RETIAL",
    "dba": "Groth",
    "total": 34153.76,
    "adultUse": 31914.51,
    "medical": 2239.25,
    "city": "Chaparral",
    "address": "140 Schneberger Dr"
  },
  {
    "month": "2026-02",
    "licensee": "HI LIFE DISPENSARY LLC - MCNUTT RD - RETAIL",
    "dba": "Hi Life",
    "total": 59683.47,
    "adultUse": 51718.23,
    "medical": 7965.24,
    "city": "Santa Teresa",
    "address": "5620 McNutt Rd"
  },
  {
    "month": "2026-02",
    "licensee": "STATELINE CANNABIS NM LLC - ARCH ANGEL WAY RETAILER/CONSUMPTION",
    "dba": "High Valley Cannabis",
    "total": 194300.09,
    "adultUse": 190953.51,
    "medical": 3346.58,
    "city": "Chaparral",
    "address": "100 Arch Angel Way"
  },
  {
    "month": "2026-02",
    "licensee": "HOUSE OF FLOWERS ON THE BORDER LLC - RETAIL",
    "dba": "House of Flowers",
    "total": 90438.85,
    "adultUse": 85517.9,
    "medical": 4920.95,
    "city": "Chaparral",
    "address": "1042 State Line"
  },
  {
    "month": "2026-02",
    "licensee": "KUSHOLOGY 101 LLC - OHARA RD, RETAIL",
    "dba": "Kushology 101 (1600 E OHara Rd)",
    "total": 11410.1,
    "adultUse": 10983.69,
    "medical": 426.41,
    "city": "Anthony",
    "address": "1600 E OHara Rd"
  },
  {
    "month": "2026-02",
    "licensee": "SUNLAND MCNUTT GROUP LLC- MCNUTT RD RETAIL",
    "dba": "Mango Cannabis",
    "total": 1107677.98,
    "adultUse": 1065005.25,
    "medical": 42672.73,
    "city": "Sunland Park",
    "address": "1051 McNutt Rd"
  },
  {
    "month": "2026-02",
    "licensee": "RH AND MC LLC - MILLER ST RETAIL",
    "dba": "Milla Cero",
    "total": 16324.88,
    "adultUse": 14020.98,
    "medical": 2303.9,
    "city": "Anthony",
    "address": "103 Miller St"
  },
  {
    "month": "2026-02",
    "licensee": "MCMC - MILLER - RETAILER",
    "dba": "Milla Cero (New License)",
    "total": 5589.4,
    "adultUse": 4651.27,
    "medical": 938.13,
    "city": "Anthony",
    "address": "103 Miller Street"
  },
  {
    "month": "2026-02",
    "licensee": "OBI WAN CANNABIS LLC",
    "dba": "Obi Wan Cannabis",
    "total": 15162.46,
    "adultUse": 13980.12,
    "medical": 1182.34,
    "city": "Sunland Park",
    "address": "2167 McNutt Rd suite A"
  },
  {
    "month": "2026-02",
    "licensee": "OLD GODS CANNABIS INC/ RETAIL APPALOOSA UNIT7",
    "dba": "Old Gods",
    "total": 122611.45,
    "adultUse": 119253.45,
    "medical": 3358,
    "city": "Sunland Park",
    "address": "1541 Appaloosa Unit 7"
  },
  {
    "month": "2026-02",
    "licensee": "PROHIBITION 37 - MCNUTT RD RETAIL",
    "dba": "Prohibition 37",
    "total": 105149.02,
    "adultUse": 93086.67,
    "medical": 12062.35,
    "city": "Sunland Park",
    "address": "871 McNutt Rd"
  },
  {
    "month": "2026-02",
    "licensee": "FRESHIES LLC/ RETAIL MCNUTT RD",
    "dba": "Public Affair",
    "total": 38146.75,
    "adultUse": 34192.7,
    "medical": 3954.05,
    "city": "Santa Teresa",
    "address": "5325 McNutt Rd"
  },
  {
    "month": "2026-02",
    "licensee": "MEDD LLC - PALOMA BLANCA RETAIL",
    "dba": "Pure Medd",
    "total": 46299.93,
    "adultUse": 45110.59,
    "medical": 1189.34,
    "city": "Chaparral",
    "address": "170 McCombs"
  },
  {
    "month": "2026-02",
    "licensee": "PURLIFE - 900 COUNTRY CLUB RD RETAIL",
    "dba": "PurLife",
    "total": 76012,
    "adultUse": 68580,
    "medical": 7432,
    "city": "Sunland Park",
    "address": "900 Country Club Rd"
  },
  {
    "month": "2026-02",
    "licensee": "R GREENLEAF ORGANICS INC/ RETAIL APPALOOSA UNIT 1,2",
    "dba": "R Greenleaf",
    "total": 90309.77,
    "adultUse": 84659.24,
    "medical": 5650.53,
    "city": "Sunland Park",
    "address": "1541 Appaloosas Unit 1, 2, Crossing Offices"
  },
  {
    "month": "2026-02",
    "licensee": "R R HEMPIRE LLC - ANGELINA BLVD RETAIL",
    "dba": "Richy Rich",
    "total": 2930.12,
    "adultUse": 2921.76,
    "medical": 8.36,
    "city": "Chaparral",
    "address": "101 Angelina Blvd"
  },
  {
    "month": "2026-02",
    "licensee": "RMC NM, INC - ANTHONY RETAIL",
    "dba": "Rocky Mountain Cannabis",
    "total": 69282.02,
    "adultUse": 56095.38,
    "medical": 13186.64,
    "city": "Anthony",
    "address": "816 Anthony Dr"
  },
  {
    "month": "2026-02",
    "licensee": "ROUND HOUSE RESERVE, LLC - MCNUTT DR RETAIL",
    "dba": "Round House Reserve",
    "total": 14580.17,
    "adultUse": 13644.14,
    "medical": 936.03,
    "city": "Sunland Park",
    "address": "1165 McNutt Dr Unit C5"
  },
  {
    "month": "2026-02",
    "licensee": "SCORE 420 - MCNUTT RETAIL",
    "dba": "Score 420",
    "total": 47072.61,
    "adultUse": 43737.37,
    "medical": 3335.24,
    "city": "Sunland Park",
    "address": "2355 McNutt Road"
  },
  {
    "month": "2026-02",
    "licensee": "PECOS VALLEY PRODUCTION INC - APPALOOSA DR RETAIL",
    "dba": "Score 420 Appaloosa",
    "total": 35708.78,
    "adultUse": 33600.99,
    "medical": 2107.79,
    "city": "Sunland Park",
    "address": "1925 Appaloosa Dr"
  },
  {
    "month": "2026-02",
    "licensee": "ST CANAPA LLC - MCNUTT RD RETAIL",
    "dba": "St Canapa",
    "total": 12006.92,
    "adultUse": 11874.09,
    "medical": 132.83,
    "city": "Santa Teresa",
    "address": "5305 McNutt Rd"
  },
  {
    "month": "2026-02",
    "licensee": "STATELINE CANNABIS NM LLC- STEPHANIE RETAIL",
    "dba": "Stateline Cannabis",
    "total": 14669.88,
    "adultUse": 14025.7,
    "medical": 644.18,
    "city": "Chaparral",
    "address": "101 Stephanie"
  },
  {
    "month": "2026-02",
    "licensee": "NEWBERRY FARMS LLC - MCNUTT RD. RETAIL",
    "dba": "Sun City Grow Stand",
    "total": 6262.39,
    "adultUse": 5500.56,
    "medical": 761.83,
    "city": "Sunland Park",
    "address": "1845 McNutt Rd"
  },
  {
    "month": "2026-02",
    "licensee": "SUNSHINE ESSENTIALS/ RETAIL MCNUTT",
    "dba": "Sunshine Essentials",
    "total": 4449.01,
    "adultUse": 3790.93,
    "medical": 658.08,
    "city": "Sunland Park",
    "address": "267 Anapra Rd"
  },
  {
    "month": "2026-02",
    "licensee": "TOKE IT UP DISPENSARY AND LOUNGE LLC- FUTURITY DRIVE RETAIL",
    "dba": "Toke It Up",
    "total": 16773.59,
    "adultUse": 15771.81,
    "medical": 1001.78,
    "city": "Sunland Park",
    "address": "1999 Futurity Drive"
  },
  {
    "month": "2026-02",
    "licensee": "CHADCOR HOLDINGS NM- RETAIL",
    "dba": "Top Crop",
    "total": 261359.63,
    "adultUse": 250379.12,
    "medical": 10980.51,
    "city": "Sunland Park",
    "address": "1621 Appaloosa Dr"
  },
  {
    "month": "2026-02",
    "licensee": "TOP OF THE 8TH LLC - ANTHONY DRIVE RETAIL",
    "dba": "Top of the Eighth (401 Anthony Dr)",
    "total": 76443.8,
    "adultUse": 63716.14,
    "medical": 12727.66,
    "city": "Anthony",
    "address": "401 Anthony Dr Ste B"
  },
  {
    "month": "2026-02",
    "licensee": "575 CANNABIS LLC- RETAIL 305 S COUNTY LINE",
    "dba": "Uforia",
    "total": 5082.18,
    "adultUse": 4466.14,
    "medical": 616.04,
    "city": "Chaparral",
    "address": "305 S County Line Dr"
  },
  {
    "month": "2026-02",
    "licensee": "NEW MEXICO TOP ORGANICS ULTRA HEALTH INC  SUNLAND PARK RETAIL",
    "dba": "Ultra Health",
    "total": 28778.06,
    "adultUse": 24873.28,
    "medical": 3904.78,
    "city": "Sunland Park",
    "address": "1155 McNutt Road"
  },
  {
    "month": "2026-02",
    "licensee": "URBAN WELLNESS - APPALOOSA DR RETAILER",
    "dba": "Urban Wellness",
    "total": 92541.06,
    "adultUse": 87190.63,
    "medical": 5350.43,
    "city": "Sunland Park",
    "address": "1500 Appaloosa Dr Bldg A Ste 140"
  },
  {
    "month": "2026-03",
    "licensee": "APOGEE THERAPEUTICS LLC - RETAIL",
    "dba": "Apogee",
    "total": 33276.92,
    "adultUse": 31972.6,
    "medical": 1304.32,
    "city": "Sunland Park",
    "address": "1769 Victory Ln"
  },
  {
    "month": "2026-03",
    "licensee": "AREA 54 DISPENSARY LLC- ANGELINA BLVD RETAIL",
    "dba": "Area 54",
    "total": 27398.11,
    "adultUse": 22911.93,
    "medical": 4486.18,
    "city": "Chaparral",
    "address": "764 Angelina blvd"
  },
  {
    "month": "2026-03",
    "licensee": "ASTRO BUDS LLC - MCCOMBS RD RETAIL",
    "dba": "Astro Buds Dispensary",
    "total": 132269.2,
    "adultUse": 124035.96,
    "medical": 8233.24,
    "city": "Chaparral",
    "address": "308 McCombs Rd Spc 2"
  },
  {
    "month": "2026-03",
    "licensee": "ASTRO BUDS LLC - APPALOOSA DRIVE CONSUMPTION / RETAIL",
    "dba": "Astro Buds Dispensary & Lounge",
    "total": 277727.78,
    "adultUse": 265598.08,
    "medical": 12129.7,
    "city": "Sunland Park",
    "address": "1650 Appaloosa Drive"
  },
  {
    "month": "2026-03",
    "licensee": "BESOS LLC/ RETAIL FUTURITY DR",
    "dba": "Besos",
    "total": 41075.97,
    "adultUse": 39470.47,
    "medical": 1605.5,
    "city": "Sunland Park",
    "address": "1805 Futurity Dr"
  },
  {
    "month": "2026-03",
    "licensee": "DIABLO BUDS GROW 1 LLC - APPALOOSA STE 6",
    "dba": "Black Sheep",
    "total": 8848.69,
    "adultUse": 8842.69,
    "medical": 6,
    "city": "Sunland Park",
    "address": "1925 Appaloosa Ste 6"
  },
  {
    "month": "2026-03",
    "licensee": "BLUE WHALE SUNLAND - APPALOOSA ST RETAIL",
    "dba": "Cookies",
    "total": 731587.56,
    "adultUse": 679920.68,
    "medical": 51666.88,
    "city": "Sunland Park",
    "address": "1500 Appaloosa St Suite B"
  },
  {
    "month": "2026-03",
    "licensee": "CHADCOR HOLDINGS NM, LLC",
    "dba": "Dark Matter",
    "total": 943089.68,
    "adultUse": 910454.09,
    "medical": 32635.59,
    "city": "Sunland Park",
    "address": "1615 Appaloosa Dr"
  },
  {
    "month": "2026-03",
    "licensee": "DISPENSARY NEAR ME SUNLAND PARK LLC- MCNUTT RETAIL/CONSUMPTION",
    "dba": "Dispensary Near Me",
    "total": 67660.19,
    "adultUse": 64607.86,
    "medical": 3052.33,
    "city": "Sunland Park",
    "address": "1290 McNutt Rd"
  },
  {
    "month": "2026-03",
    "licensee": "NEBRO, LLC",
    "dba": "Elevation 3789",
    "total": 75869.33,
    "adultUse": 74321.33,
    "medical": 1548,
    "city": "Sunland Park",
    "address": "1999 Futurity Drive Unit A"
  },
  {
    "month": "2026-03",
    "licensee": "J AND J LOAN COMPANY- MCNUTT RETAIL",
    "dba": "Empire Garden",
    "total": 47797.49,
    "adultUse": 47474.49,
    "medical": 323,
    "city": "Sunland Park",
    "address": "1144 McNutt"
  },
  {
    "month": "2026-03",
    "licensee": "EVEREST APOTHECARY",
    "dba": "Everest",
    "total": 60396.65,
    "adultUse": 56226.02,
    "medical": 4170.63,
    "city": "Sunland Park",
    "address": "1580 Appaloosa Dr Ste 320"
  },
  {
    "month": "2026-03",
    "licensee": "VIREO HEALTH OF LC - APPALOOSA - RETAILER",
    "dba": "Everest (New License)",
    "total": 11585.95,
    "adultUse": 10900.75,
    "medical": 685.2,
    "city": "Sunland Park",
    "address": "1580 Appaloosa Dr., Suite 320"
  },
  {
    "month": "2026-03",
    "licensee": "VIREO OF SANTA FE - APPALOOSA - RETAIL",
    "dba": "Everyday Weed",
    "total": 15454.64,
    "adultUse": 14656.98,
    "medical": 797.66,
    "city": "Sunland Park",
    "address": "1541 Appaloosa Dr., Unit 2"
  },
  {
    "month": "2026-03",
    "licensee": "FIELDS OF DREAMS - SUNLAND PARK RETAIL",
    "dba": "Field of Dreams",
    "total": 1150122.19,
    "adultUse": 1137337.65,
    "medical": 12784.54,
    "city": "Sunland Park",
    "address": "159 Sunland Park Dr"
  },
  {
    "month": "2026-03",
    "licensee": "GANJIKA GARDENS LLC/ RETAIL RILEY WAY",
    "dba": "Ganjika Gardens",
    "total": 18723.38,
    "adultUse": 17207.22,
    "medical": 1516.16,
    "city": "Chaparral",
    "address": "1245 Riley Way"
  },
  {
    "month": "2026-03",
    "licensee": "GARDEN OF DREAMS CANNABIS LLC",
    "dba": "Garden of Dreams",
    "total": 34220.27,
    "adultUse": 31054.37,
    "medical": 3165.9,
    "city": "Santa Teresa",
    "address": "5300 Mcnutt Rd"
  },
  {
    "month": "2026-03",
    "licensee": "GREEN THERAPY DISPENSARY, LLC",
    "dba": "Green Therapy",
    "total": 509742,
    "adultUse": 483364,
    "medical": 26378,
    "city": "Chaparral",
    "address": "460 County Line Drive, Space F"
  },
  {
    "month": "2026-03",
    "licensee": "NUVES LLC - RANCH ROAD RETAIL",
    "dba": "Greens",
    "total": 22514.46,
    "adultUse": 22455.46,
    "medical": 59,
    "city": "Sunland Park",
    "address": "101 Maguey Suite 4"
  },
  {
    "month": "2026-03",
    "licensee": "GROTH INDUSTRIES LLC - SCHNEBERGER DR RETIAL",
    "dba": "Groth",
    "total": 30446.47,
    "adultUse": 27865.75,
    "medical": 2580.72,
    "city": "Chaparral",
    "address": "140 Schneberger Dr"
  },
  {
    "month": "2026-03",
    "licensee": "HI LIFE DISPENSARY LLC - MCNUTT RD - RETAIL",
    "dba": "Hi Life",
    "total": 73563.13,
    "adultUse": 61553.2,
    "medical": 12009.93,
    "city": "Santa Teresa",
    "address": "5620 McNutt Rd"
  },
  {
    "month": "2026-03",
    "licensee": "STATELINE CANNABIS NM LLC - ARCH ANGEL WAY RETAILER/CONSUMPTION",
    "dba": "High Valley Cannabis",
    "total": 214787.12,
    "adultUse": 211554.5,
    "medical": 3232.62,
    "city": "Chaparral",
    "address": "100 Arch Angel Way"
  },
  {
    "month": "2026-03",
    "licensee": "HOUSE OF FLOWERS ON THE BORDER LLC - RETAIL",
    "dba": "House of Flowers",
    "total": 99288.21,
    "adultUse": 92292.53,
    "medical": 6995.68,
    "city": "Chaparral",
    "address": "1042 State Line"
  },
  {
    "month": "2026-03",
    "licensee": "KUSHOLOGY 101 LLC - OHARA RD, RETAIL",
    "dba": "Kushology 101 (1600 E OHara Rd)",
    "total": 11989.73,
    "adultUse": 11717.56,
    "medical": 272.17,
    "city": "Anthony",
    "address": "1600 E OHara Rd"
  },
  {
    "month": "2026-03",
    "licensee": "SUNLAND MCNUTT GROUP LLC- MCNUTT RD RETAIL",
    "dba": "Mango Cannabis",
    "total": 1204312.91,
    "adultUse": 1164850.06,
    "medical": 39462.84,
    "city": "Sunland Park",
    "address": "1051 McNutt Rd"
  },
  {
    "month": "2026-03",
    "licensee": "MCMC - MILLER - RETAILER",
    "dba": "Milla Cero",
    "total": 26668.34,
    "adultUse": 23476.61,
    "medical": 3191.73,
    "city": "Anthony",
    "address": "103 Miller Street"
  },
  {
    "month": "2026-03",
    "licensee": "OBI WAN CANNABIS LLC",
    "dba": "Obi Wan Cannabis",
    "total": 19769.55,
    "adultUse": 18179.17,
    "medical": 1590.38,
    "city": "Sunland Park",
    "address": "2167 McNutt Rd suite A"
  },
  {
    "month": "2026-03",
    "licensee": "OLD GODS CANNABIS INC/ RETAIL APPALOOSA UNIT7",
    "dba": "Old Gods",
    "total": 129728.88,
    "adultUse": 125708.88,
    "medical": 4020,
    "city": "Sunland Park",
    "address": "1541 Appaloosa Unit 7"
  },
  {
    "month": "2026-03",
    "licensee": "PROHIBITION 37 - MCNUTT RD RETAIL",
    "dba": "Prohibition 37",
    "total": 120299.01,
    "adultUse": 105957.34,
    "medical": 14341.67,
    "city": "Sunland Park",
    "address": "871 McNutt Rd"
  },
  {
    "month": "2026-03",
    "licensee": "FRESHIES LLC/ RETAIL MCNUTT RD",
    "dba": "Public Affair",
    "total": 46172.34,
    "adultUse": 43550.04,
    "medical": 2622.3,
    "city": "Santa Teresa",
    "address": "5325 McNutt Rd"
  },
  {
    "month": "2026-03",
    "licensee": "MEDD LLC - PALOMA BLANCA RETAIL",
    "dba": "Pure Medd",
    "total": 26345,
    "adultUse": 25986.4,
    "medical": 358.6,
    "city": "Chaparral",
    "address": "170 McCombs"
  },
  {
    "month": "2026-03",
    "licensee": "PURLIFE - 900 COUNTRY CLUB RD RETAIL",
    "dba": "PurLife",
    "total": 46690.5,
    "adultUse": 43311.5,
    "medical": 3379,
    "city": "Sunland Park",
    "address": "900 Country Club Rd"
  },
  {
    "month": "2026-03",
    "licensee": "R GREENLEAF ORGANICS INC/ RETAIL APPALOOSA UNIT 1,2",
    "dba": "R Greenleaf",
    "total": 74117.9,
    "adultUse": 69652.27,
    "medical": 4465.63,
    "city": "Sunland Park",
    "address": "1541 Appaloosas Unit 1, 2, Crossing Offices"
  },
  {
    "month": "2026-03",
    "licensee": "R R HEMPIRE LLC - ANGELINA BLVD RETAIL",
    "dba": "Richy Rich",
    "total": 2395.8,
    "adultUse": 2369.04,
    "medical": 26.76,
    "city": "Chaparral",
    "address": "101 Angelina Blvd"
  },
  {
    "month": "2026-03",
    "licensee": "RMC NM, INC - ANTHONY RETAIL",
    "dba": "Rocky Mountain Cannabis",
    "total": 75586.76,
    "adultUse": 62259.95,
    "medical": 13326.81,
    "city": "Anthony",
    "address": "816 Anthony Dr"
  },
  {
    "month": "2026-03",
    "licensee": "ROUND HOUSE RESERVE, LLC - MCNUTT DR RETAIL",
    "dba": "Round House Reserve",
    "total": 14487.79,
    "adultUse": 13523.01,
    "medical": 964.78,
    "city": "Sunland Park",
    "address": "1165 McNutt Dr Unit C5"
  },
  {
    "month": "2026-03",
    "licensee": "SCORE 420 - MCNUTT RETAIL",
    "dba": "Score 420",
    "total": 37576.03,
    "adultUse": 35111.88,
    "medical": 2464.15,
    "city": "Sunland Park",
    "address": "2355 McNutt Road"
  },
  {
    "month": "2026-03",
    "licensee": "PECOS VALLEY PRODUCTION INC - APPALOOSA DR RETAIL",
    "dba": "Score 420 Appaloosa",
    "total": 36920.13,
    "adultUse": 34825.67,
    "medical": 2094.46,
    "city": "Sunland Park",
    "address": "1925 Appaloosa Dr"
  },
  {
    "month": "2026-03",
    "licensee": "ST CANAPA LLC - MCNUTT RD RETAIL",
    "dba": "St Canapa",
    "total": 3676.42,
    "adultUse": 3586.79,
    "medical": 89.63,
    "city": "Santa Teresa",
    "address": "5305 McNutt Rd"
  },
  {
    "month": "2026-03",
    "licensee": "STATELINE CANNABIS NM LLC- STEPHANIE RETAIL",
    "dba": "Stateline Cannabis",
    "total": 24560.19,
    "adultUse": 23439.66,
    "medical": 1120.53,
    "city": "Chaparral",
    "address": "101 Stephanie"
  },
  {
    "month": "2026-03",
    "licensee": "NEWBERRY FARMS LLC - MCNUTT RD. RETAIL",
    "dba": "Sun City Grow Stand",
    "total": 10846.56,
    "adultUse": 9114.56,
    "medical": 1732,
    "city": "Sunland Park",
    "address": "1845 McNutt Rd"
  },
  {
    "month": "2026-03",
    "licensee": "SUNSHINE ESSENTIALS/ RETAIL MCNUTT",
    "dba": "Sunshine Essentials",
    "total": 4867.42,
    "adultUse": 3913.4,
    "medical": 954.01,
    "city": "Sunland Park",
    "address": "267 Anapra Rd"
  },
  {
    "month": "2026-03",
    "licensee": "TOKE IT UP DISPENSARY AND LOUNGE LLC- FUTURITY DRIVE RETAIL",
    "dba": "Toke It Up",
    "total": 17867.4,
    "adultUse": 17268.75,
    "medical": 598.65,
    "city": "Sunland Park",
    "address": "1999 Futurity Drive"
  },
  {
    "month": "2026-03",
    "licensee": "CHADCOR HOLDINGS NM- RETAIL",
    "dba": "Top Crop",
    "total": 292510.85,
    "adultUse": 280033.28,
    "medical": 12477.57,
    "city": "Sunland Park",
    "address": "1621 Appaloosa Dr"
  },
  {
    "month": "2026-03",
    "licensee": "TOP OF THE 8TH LLC - ANTHONY DRIVE RETAIL",
    "dba": "Top of the Eighth (401 Anthony Dr)",
    "total": 76961.49,
    "adultUse": 65039.17,
    "medical": 11922.32,
    "city": "Anthony",
    "address": "401 Anthony Dr Ste B"
  },
  {
    "month": "2026-03",
    "licensee": "575 CANNABIS LLC- RETAIL 305 S COUNTY LINE",
    "dba": "Uforia",
    "total": 3489.12,
    "adultUse": 2545.08,
    "medical": 944.04,
    "city": "Chaparral",
    "address": "305 S County Line Dr"
  },
  {
    "month": "2026-03",
    "licensee": "NEW MEXICO TOP ORGANICS ULTRA HEALTH INC  SUNLAND PARK RETAIL",
    "dba": "Ultra Health",
    "total": 29968.19,
    "adultUse": 25677.19,
    "medical": 4291,
    "city": "Sunland Park",
    "address": "1155 McNutt Road"
  },
  {
    "month": "2026-03",
    "licensee": "URBAN WELLNESS - APPALOOSA DR RETAILER",
    "dba": "Urban Wellness",
    "total": 101377.81,
    "adultUse": 96220.57,
    "medical": 5157.24,
    "city": "Sunland Park",
    "address": "1500 Appaloosa Dr Bldg A Ste 140"
  },
  {
    "month": "2026-04",
    "licensee": "APOGEE THERAPEUTICS LLC - RETAIL",
    "dba": "Apogee",
    "total": 40107.62,
    "adultUse": 36749.13,
    "medical": 3358.49,
    "city": "Sunland Park",
    "address": "1769 Victory Ln"
  },
  {
    "month": "2026-04",
    "licensee": "AREA 54 DISPENSARY LLC- ANGELINA BLVD RETAIL",
    "dba": "Area 54",
    "total": 31269.64,
    "adultUse": 26755.78,
    "medical": 4513.86,
    "city": "Chaparral",
    "address": "764 Angelina blvd"
  },
  {
    "month": "2026-04",
    "licensee": "ASTRO BUDS LLC - MCCOMBS RD RETAIL",
    "dba": "Astro Buds Dispensary",
    "total": 157266.14,
    "adultUse": 147904.54,
    "medical": 9361.6,
    "city": "Chaparral",
    "address": "308 McCombs Rd Spc 2"
  },
  {
    "month": "2026-04",
    "licensee": "ASTRO BUDS LLC - APPALOOSA DRIVE CONSUMPTION / RETAIL",
    "dba": "Astro Buds Dispensary & Lounge",
    "total": 293587.51,
    "adultUse": 280435.57,
    "medical": 13151.94,
    "city": "Sunland Park",
    "address": "1650 Appaloosa Drive"
  },
  {
    "month": "2026-04",
    "licensee": "BESOS LLC/ RETAIL FUTURITY DR",
    "dba": "Besos",
    "total": 47952.72,
    "adultUse": 46824.35,
    "medical": 1128.37,
    "city": "Sunland Park",
    "address": "1805 Futurity Dr"
  },
  {
    "month": "2026-04",
    "licensee": "DIABLO BUDS GROW 1 LLC - APPALOOSA STE 6",
    "dba": "Black Sheep",
    "total": 10877.89,
    "adultUse": 10776.89,
    "medical": 101,
    "city": "Sunland Park",
    "address": "1925 Appaloosa Ste 6"
  },
  {
    "month": "2026-04",
    "licensee": "HEAVENLY SCENT - ANTHONY DR - RETAIL",
    "dba": "Calidad Cannabis",
    "total": 8150.27,
    "adultUse": 7127.33,
    "medical": 1022.94,
    "city": "Anthony",
    "address": "138 Anthony Dr."
  },
  {
    "month": "2026-04",
    "licensee": "BLUE WHALE SUNLAND - APPALOOSA ST RETAIL",
    "dba": "Cookies",
    "total": 748086.17,
    "adultUse": 700529.11,
    "medical": 47557.06,
    "city": "Sunland Park",
    "address": "1500 Appaloosa St Suite B"
  },
  {
    "month": "2026-04",
    "licensee": "CHADCOR HOLDINGS NM, LLC",
    "dba": "Dark Matter",
    "total": 1009100.94,
    "adultUse": 972335.64,
    "medical": 36765.3,
    "city": "Sunland Park",
    "address": "1615 Appaloosa Dr"
  },
  {
    "month": "2026-04",
    "licensee": "DISPENSARY NEAR ME SUNLAND PARK LLC- MCNUTT RETAIL/CONSUMPTION",
    "dba": "Dispensary Near Me",
    "total": 66145.04,
    "adultUse": 61671.53,
    "medical": 4473.51,
    "city": "Sunland Park",
    "address": "1290 McNutt Rd"
  },
  {
    "month": "2026-04",
    "licensee": "NEBRO 2 LLC-  FUTURITY DRIVE RETAIL",
    "dba": "Elevation 3789",
    "total": 72723.2,
    "adultUse": 71186.7,
    "medical": 1536.5,
    "city": "Sunland Park",
    "address": "1999 Futurity Drive"
  },
  {
    "month": "2026-04",
    "licensee": "J AND J LOAN COMPANY- MCNUTT RETAIL",
    "dba": "Empire Garden",
    "total": 38838.52,
    "adultUse": 38545.24,
    "medical": 293.28,
    "city": "Sunland Park",
    "address": "1144 McNutt"
  },
  {
    "month": "2026-04",
    "licensee": "VIREO HEALTH OF LC - APPALOOSA - RETAILER",
    "dba": "Everest",
    "total": 69125.07,
    "adultUse": 63254.48,
    "medical": 5870.59,
    "city": "Sunland Park",
    "address": "1580 Appaloosa Dr., Suite 320"
  },
  {
    "month": "2026-04",
    "licensee": "VIREO OF SANTA FE - APPALOOSA - RETAIL",
    "dba": "Everyday Weed",
    "total": 89355.87,
    "adultUse": 83423.18,
    "medical": 5932.69,
    "city": "Sunland Park",
    "address": "1541 Appaloosa Dr., Unit 2"
  },
  {
    "month": "2026-04",
    "licensee": "FIELDS OF DREAMS - SUNLAND PARK RETAIL",
    "dba": "Field of Dreams",
    "total": 1181559.3,
    "adultUse": 1170217.42,
    "medical": 11341.88,
    "city": "Sunland Park",
    "address": "159 Sunland Park Dr"
  },
  {
    "month": "2026-04",
    "licensee": "GANJIKA GARDENS LLC/ RETAIL RILEY WAY",
    "dba": "Ganjika Gardens",
    "total": 18020.33,
    "adultUse": 17043.9,
    "medical": 976.43,
    "city": "Chaparral",
    "address": "1245 Riley Way"
  },
  {
    "month": "2026-04",
    "licensee": "GARDEN OF DREAMS CANNABIS LLC",
    "dba": "Garden of Dreams",
    "total": 32358.07,
    "adultUse": 29628.47,
    "medical": 2729.6,
    "city": "Santa Teresa",
    "address": "5300 Mcnutt Rd"
  },
  {
    "month": "2026-04",
    "licensee": "GARDEN OF DREAMS CANNABIS LLC- MCNUTT MANUFACTURER",
    "dba": "Garden of Dreams (Manufacturing)",
    "total": 28.06,
    "adultUse": 0,
    "medical": 28.06,
    "city": "Santa Teresa",
    "address": "5300 McNutt Suite 12"
  },
  {
    "month": "2026-04",
    "licensee": "GREEN THERAPY DISPENSARY, LLC",
    "dba": "Green Therapy",
    "total": 525637,
    "adultUse": 495656,
    "medical": 29981,
    "city": "Chaparral",
    "address": "460 County Line Drive, Space F"
  },
  {
    "month": "2026-04",
    "licensee": "NUVES LLC - RANCH ROAD RETAIL",
    "dba": "Greens",
    "total": 20815.18,
    "adultUse": 20667.68,
    "medical": 147.5,
    "city": "Sunland Park",
    "address": "101 Maguey Suite 4"
  },
  {
    "month": "2026-04",
    "licensee": "GROTH INDUSTRIES LLC - SCHNEBERGER DR RETIAL",
    "dba": "Groth",
    "total": 35087.77,
    "adultUse": 32203.3,
    "medical": 2884.47,
    "city": "Chaparral",
    "address": "140 Schneberger Dr"
  },
  {
    "month": "2026-04",
    "licensee": "HI LIFE DISPENSARY LLC - MCNUTT RD - RETAIL",
    "dba": "Hi Life",
    "total": 83591.5,
    "adultUse": 67037.07,
    "medical": 16554.43,
    "city": "Santa Teresa",
    "address": "5620 McNutt Rd"
  },
  {
    "month": "2026-04",
    "licensee": "STATELINE CANNABIS NM LLC - ARCH ANGEL WAY RETAILER/CONSUMPTION",
    "dba": "High Valley Cannabis",
    "total": 231206.6,
    "adultUse": 228689.56,
    "medical": 2517.04,
    "city": "Chaparral",
    "address": "100 Arch Angel Way"
  },
  {
    "month": "2026-04",
    "licensee": "ELEVATED SOCIETY LLC/ RETAIL APPALOOSA DR",
    "dba": "Hii Experience",
    "total": 3873.84,
    "adultUse": 3816.1,
    "medical": 57.74,
    "city": "Sunland Park",
    "address": "1920 Appaloosa Dr"
  },
  {
    "month": "2026-04",
    "licensee": "HOUSE OF FLOWERS ON THE BORDER LLC - RETAIL",
    "dba": "House of Flowers",
    "total": 92675.79,
    "adultUse": 85550.18,
    "medical": 7125.61,
    "city": "Chaparral",
    "address": "1042 State Line"
  },
  {
    "month": "2026-04",
    "licensee": "SUNLAND MCNUTT GROUP LLC- MCNUTT RD RETAIL",
    "dba": "Mango Cannabis",
    "total": 1392761.93,
    "adultUse": 1336690.03,
    "medical": 56071.9,
    "city": "Sunland Park",
    "address": "1051 McNutt Rd"
  },
  {
    "month": "2026-04",
    "licensee": "MCMC - MILLER - RETAILER",
    "dba": "Milla Cero",
    "total": 29690.65,
    "adultUse": 26848.17,
    "medical": 2842.48,
    "city": "Anthony",
    "address": "103 Miller Street"
  },
  {
    "month": "2026-04",
    "licensee": "OBI WAN CANNABIS LLC",
    "dba": "Obi Wan Cannabis",
    "total": 19496.98,
    "adultUse": 17701.02,
    "medical": 1795.96,
    "city": "Sunland Park",
    "address": "2167 McNutt Rd suite A"
  },
  {
    "month": "2026-04",
    "licensee": "OLD GODS CANNABIS INC/ RETAIL APPALOOSA UNIT7",
    "dba": "Old Gods",
    "total": 137577.37,
    "adultUse": 133630.37,
    "medical": 3947,
    "city": "Sunland Park",
    "address": "1541 Appaloosa Unit 7"
  },
  {
    "month": "2026-04",
    "licensee": "PROHIBITION 37 - MCNUTT RD RETAIL",
    "dba": "Prohibition 37",
    "total": 116116.9,
    "adultUse": 104804.82,
    "medical": 11312.08,
    "city": "Sunland Park",
    "address": "871 McNutt Rd"
  },
  {
    "month": "2026-04",
    "licensee": "FRESHIES LLC/ RETAIL MCNUTT RD",
    "dba": "Public Affair",
    "total": 49253.79,
    "adultUse": 44176.04,
    "medical": 5077.75,
    "city": "Santa Teresa",
    "address": "5325 McNutt Rd"
  },
  {
    "month": "2026-04",
    "licensee": "R R HEMPIRE LLC - ANGELINA BLVD RETAIL",
    "dba": "Richy Rich",
    "total": 682.74,
    "adultUse": 682.73,
    "medical": 0.01,
    "city": "Chaparral",
    "address": "101 Angelina Blvd"
  },
  {
    "month": "2026-04",
    "licensee": "RMC NM, INC - ANTHONY RETAIL",
    "dba": "Rocky Mountain Cannabis",
    "total": 74395.89,
    "adultUse": 62523.76,
    "medical": 11872.13,
    "city": "Anthony",
    "address": "816 Anthony Dr"
  },
  {
    "month": "2026-04",
    "licensee": "ROUND HOUSE RESERVE, LLC - MCNUTT DR RETAIL",
    "dba": "Round House Reserve",
    "total": 9488.56,
    "adultUse": 8763.07,
    "medical": 725.49,
    "city": "Sunland Park",
    "address": "1165 McNutt Dr Unit C5"
  },
  {
    "month": "2026-04",
    "licensee": "SCORE 420 - MCNUTT RETAIL",
    "dba": "Score 420",
    "total": 34290.45,
    "adultUse": 30735.33,
    "medical": 3555.12,
    "city": "Sunland Park",
    "address": "2355 McNutt Road"
  },
  {
    "month": "2026-04",
    "licensee": "PECOS VALLEY PRODUCTION INC - APPALOOSA DR RETAIL",
    "dba": "Score 420 Appaloosa",
    "total": 26698.22,
    "adultUse": 25105.62,
    "medical": 1592.6,
    "city": "Sunland Park",
    "address": "1925 Appaloosa Dr"
  },
  {
    "month": "2026-04",
    "licensee": "LEAFORO LLC- 5305 MCNUTT RETAIL",
    "dba": "St. Canapa",
    "total": 2181.46,
    "adultUse": 2181.46,
    "medical": 0,
    "city": "Santa Teresa",
    "address": "5305 McNutt Road"
  },
  {
    "month": "2026-04",
    "licensee": "STATELINE CANNABIS NM LLC- STEPHANIE RETAIL",
    "dba": "Stateline Cannabis",
    "total": 34552.25,
    "adultUse": 33501.4,
    "medical": 1050.85,
    "city": "Chaparral",
    "address": "101 Stephanie"
  },
  {
    "month": "2026-04",
    "licensee": "NEWBERRY FARMS LLC - MCNUTT RD. RETAIL",
    "dba": "Sun City Grow Stand",
    "total": 11012.62,
    "adultUse": 10636.75,
    "medical": 375.87,
    "city": "Sunland Park",
    "address": "1845 McNutt Rd"
  },
  {
    "month": "2026-04",
    "licensee": "SUNSHINE ESSENTIALS/ RETAIL MCNUTT",
    "dba": "Sunshine Essentials",
    "total": 4586.25,
    "adultUse": 3883.39,
    "medical": 702.86,
    "city": "Sunland Park",
    "address": "267 Anapra Rd"
  },
  {
    "month": "2026-04",
    "licensee": "TOKE IT UP DISPENSARY AND LOUNGE LLC- FUTURITY DRIVE RETAIL",
    "dba": "Toke It Up",
    "total": 20803.73,
    "adultUse": 19599.22,
    "medical": 1204.51,
    "city": "Sunland Park",
    "address": "1999 Futurity Drive"
  },
  {
    "month": "2026-04",
    "licensee": "CHADCOR HOLDINGS NM- RETAIL",
    "dba": "Top Crop",
    "total": 307492.77,
    "adultUse": 294210.73,
    "medical": 13282.04,
    "city": "Sunland Park",
    "address": "1621 Appaloosa Dr"
  },
  {
    "month": "2026-04",
    "licensee": "TOP OF THE 8TH LLC - ANTHONY DRIVE RETAIL",
    "dba": "Top of the Eighth (401 Anthony Dr)",
    "total": 76373.75,
    "adultUse": 64237.26,
    "medical": 12136.49,
    "city": "Anthony",
    "address": "401 Anthony Dr Ste B"
  },
  {
    "month": "2026-04",
    "licensee": "575 CANNABIS LLC- RETAIL 305 S COUNTY LINE",
    "dba": "Uforia",
    "total": 2326.46,
    "adultUse": 1135.51,
    "medical": 1190.95,
    "city": "Chaparral",
    "address": "305 S County Line Dr"
  },
  {
    "month": "2026-04",
    "licensee": "NEW MEXICO TOP ORGANICS ULTRA HEALTH INC  SUNLAND PARK RETAIL",
    "dba": "Ultra Health",
    "total": 28454.16,
    "adultUse": 23962.21,
    "medical": 4491.95,
    "city": "Sunland Park",
    "address": "1155 McNutt Road"
  },
  {
    "month": "2026-04",
    "licensee": "URBAN WELLNESS - APPALOOSA DR RETAILER",
    "dba": "Urban Wellness",
    "total": 108952.48,
    "adultUse": 102279.52,
    "medical": 6672.96,
    "city": "Sunland Park",
    "address": "1500 Appaloosa Dr Bldg A Ste 140"
  },
  {
    "month": "2026-05",
    "licensee": "APOGEE THERAPEUTICS LLC - RETAIL",
    "dba": "Apogee",
    "total": 40604.64,
    "adultUse": 37238.53,
    "medical": 3366.11,
    "city": "Sunland Park",
    "address": "1769 Victory Ln"
  },
  {
    "month": "2026-05",
    "licensee": "AREA 54 DISPENSARY LLC- ANGELINA BLVD RETAIL",
    "dba": "Area 54",
    "total": 34476.84,
    "adultUse": 28887.36,
    "medical": 5589.48,
    "city": "Chaparral",
    "address": "764 Angelina blvd"
  },
  {
    "month": "2026-05",
    "licensee": "ASTRO BUDS LLC - MCCOMBS RD RETAIL",
    "dba": "Astro Buds Dispensary",
    "total": 166492.72,
    "adultUse": 159557.85,
    "medical": 6934.87,
    "city": "Chaparral",
    "address": "308 McCombs Rd Spc 2"
  },
  {
    "month": "2026-05",
    "licensee": "ASTRO BUDS LLC - APPALOOSA DRIVE CONSUMPTION / RETAIL",
    "dba": "Astro Buds Dispensary & Lounge",
    "total": 265906.54,
    "adultUse": 256712.6,
    "medical": 9193.94,
    "city": "Sunland Park",
    "address": "1650 Appaloosa Drive"
  },
  {
    "month": "2026-05",
    "licensee": "BESOS LLC/ RETAIL FUTURITY DR",
    "dba": "Besos",
    "total": 31425.38,
    "adultUse": 30695.51,
    "medical": 729.87,
    "city": "Sunland Park",
    "address": "1805 Futurity Dr"
  },
  {
    "month": "2026-05",
    "licensee": "DIABLO BUDS GROW 1 LLC - APPALOOSA STE 6",
    "dba": "Black Sheep",
    "total": 10707.23,
    "adultUse": 10637.07,
    "medical": 70.16,
    "city": "Sunland Park",
    "address": "1925 Appaloosa Ste 6"
  },
  {
    "month": "2026-05",
    "licensee": "HEAVENLY SCENT - ANTHONY DR - RETAIL",
    "dba": "Calidad Cannabis",
    "total": 22629.91,
    "adultUse": 19911.77,
    "medical": 2718.14,
    "city": "Anthony",
    "address": "138 Anthony Dr."
  },
  {
    "month": "2026-05",
    "licensee": "BLUE WHALE SUNLAND - APPALOOSA ST RETAIL",
    "dba": "Cookies",
    "total": 792471.28,
    "adultUse": 736024.68,
    "medical": 56446.6,
    "city": "Sunland Park",
    "address": "1500 Appaloosa St Suite B"
  },
  {
    "month": "2026-05",
    "licensee": "COUTH FARMS LLC - ANTHONY DR RETAIL",
    "dba": "Couth",
    "total": 17.26,
    "adultUse": 17.26,
    "medical": 0,
    "city": "Anthony",
    "address": "132 Anthony Dr"
  },
  {
    "month": "2026-05",
    "licensee": "CHADCOR HOLDINGS NM, LLC",
    "dba": "Dark Matter",
    "total": 939909.25,
    "adultUse": 907075.9,
    "medical": 32833.35,
    "city": "Sunland Park",
    "address": "1615 Appaloosa Dr"
  },
  {
    "month": "2026-05",
    "licensee": "DISPENSARY NEAR ME SUNLAND PARK LLC- MCNUTT RETAIL/CONSUMPTION",
    "dba": "Dispensary Near Me",
    "total": 71853.53,
    "adultUse": 68362.89,
    "medical": 3490.64,
    "city": "Sunland Park",
    "address": "1290 McNutt Rd"
  },
  {
    "month": "2026-05",
    "licensee": "NEBRO 2 LLC-  FUTURITY DRIVE RETAIL",
    "dba": "Elevation 3789",
    "total": 66510.23,
    "adultUse": 65475.22,
    "medical": 1035.01,
    "city": "Sunland Park",
    "address": "1999 Futurity Drive"
  },
  {
    "month": "2026-05",
    "licensee": "J AND J LOAN COMPANY- MCNUTT RETAIL",
    "dba": "Empire Garden",
    "total": 40356.67,
    "adultUse": 40133.56,
    "medical": 223.11,
    "city": "Sunland Park",
    "address": "1144 McNutt"
  },
  {
    "month": "2026-05",
    "licensee": "VIREO HEALTH OF LC - APPALOOSA - RETAILER",
    "dba": "Everest",
    "total": 69392.64,
    "adultUse": 65653.9,
    "medical": 3738.74,
    "city": "Sunland Park",
    "address": "1580 Appaloosa Dr., Suite 320"
  },
  {
    "month": "2026-05",
    "licensee": "VIREO OF SANTA FE - APPALOOSA - RETAIL",
    "dba": "Everyday Weed",
    "total": 82127.83,
    "adultUse": 78015.99,
    "medical": 4111.84,
    "city": "Sunland Park",
    "address": "1541 Appaloosa Dr., Unit 2"
  },
  {
    "month": "2026-05",
    "licensee": "FIELDS OF DREAMS - SUNLAND PARK RETAIL",
    "dba": "Field of Dreams",
    "total": 1241104.47,
    "adultUse": 1227033.25,
    "medical": 14071.22,
    "city": "Sunland Park",
    "address": "159 Sunland Park Dr"
  },
  {
    "month": "2026-05",
    "licensee": "GANJIKA GARDENS LLC/ RETAIL RILEY WAY",
    "dba": "Ganjika Gardens",
    "total": 17233.07,
    "adultUse": 16527.75,
    "medical": 705.32,
    "city": "Chaparral",
    "address": "1245 Riley Way"
  },
  {
    "month": "2026-05",
    "licensee": "GARDEN OF DREAMS CANNABIS LLC",
    "dba": "Garden of Dreams",
    "total": 34797.01,
    "adultUse": 32459.06,
    "medical": 2337.95,
    "city": "Santa Teresa",
    "address": "5300 Mcnutt Rd"
  },
  {
    "month": "2026-05",
    "licensee": "GARDEN OF DREAMS CANNABIS LLC- MCNUTT MANUFACTURER",
    "dba": "Garden of Dreams (Manufacturing)",
    "total": 16.55,
    "adultUse": 0,
    "medical": 16.55,
    "city": "Santa Teresa",
    "address": "5300 McNutt Suite 12"
  },
  {
    "month": "2026-05",
    "licensee": "GREEN THERAPY DISPENSARY, LLC",
    "dba": "Green Therapy",
    "total": 519514,
    "adultUse": 491204,
    "medical": 28310,
    "city": "Chaparral",
    "address": "460 County Line Drive, Space F"
  },
  {
    "month": "2026-05",
    "licensee": "NUVES LLC - RANCH ROAD RETAIL",
    "dba": "Greens",
    "total": 19649.49,
    "adultUse": 19624.49,
    "medical": 25,
    "city": "Sunland Park",
    "address": "101 Maguey Suite 4"
  },
  {
    "month": "2026-05",
    "licensee": "GROTH INDUSTRIES LLC - SCHNEBERGER DR RETIAL",
    "dba": "Groth",
    "total": 31983.81,
    "adultUse": 29909.31,
    "medical": 2074.5,
    "city": "Chaparral",
    "address": "140 Schneberger Dr"
  },
  {
    "month": "2026-05",
    "licensee": "HI LIFE DISPENSARY LLC - MCNUTT RD - RETAIL",
    "dba": "Hi Life",
    "total": 87101.81,
    "adultUse": 68729.94,
    "medical": 18371.87,
    "city": "Santa Teresa",
    "address": "5620 McNutt Rd"
  },
  {
    "month": "2026-05",
    "licensee": "STATELINE CANNABIS NM LLC - ARCH ANGEL WAY RETAILER/CONSUMPTION",
    "dba": "High Valley Cannabis",
    "total": 233732.41,
    "adultUse": 230975.12,
    "medical": 2757.29,
    "city": "Chaparral",
    "address": "100 Arch Angel Way"
  },
  {
    "month": "2026-05",
    "licensee": "ELEVATED SOCIETY LLC/ RETAIL APPALOOSA DR",
    "dba": "Hii Experience",
    "total": 11623.47,
    "adultUse": 11283.29,
    "medical": 340.18,
    "city": "Sunland Park",
    "address": "1920 Appaloosa Dr"
  },
  {
    "month": "2026-05",
    "licensee": "HOUSE OF FLOWERS ON THE BORDER LLC - RETAIL",
    "dba": "House of Flowers",
    "total": 101777.68,
    "adultUse": 94693.02,
    "medical": 7084.66,
    "city": "Chaparral",
    "address": "1042 State Line"
  },
  {
    "month": "2026-05",
    "licensee": "SUNLAND MCNUTT GROUP LLC- MCNUTT RD RETAIL",
    "dba": "Mango Cannabis",
    "total": 1317467.37,
    "adultUse": 1268506.52,
    "medical": 48960.86,
    "city": "Sunland Park",
    "address": "1051 McNutt Rd"
  },
  {
    "month": "2026-05",
    "licensee": "MCMC - MILLER - RETAILER",
    "dba": "Milla Cero",
    "total": 27567.9,
    "adultUse": 25283.44,
    "medical": 2284.46,
    "city": "Anthony",
    "address": "103 Miller Street"
  },
  {
    "month": "2026-05",
    "licensee": "OBI WAN CANNABIS LLC",
    "dba": "Obi Wan Cannabis",
    "total": 21853.97,
    "adultUse": 19600.92,
    "medical": 2253.05,
    "city": "Sunland Park",
    "address": "2167 McNutt Rd suite A"
  },
  {
    "month": "2026-05",
    "licensee": "OLD GODS CANNABIS INC/ RETAIL APPALOOSA UNIT7",
    "dba": "Old Gods",
    "total": 130850.84,
    "adultUse": 128540.86,
    "medical": 2309.98,
    "city": "Sunland Park",
    "address": "1541 Appaloosa Unit 7"
  },
  {
    "month": "2026-05",
    "licensee": "PROHIBITION 37 - MCNUTT RD RETAIL",
    "dba": "Prohibition 37",
    "total": 112274.18,
    "adultUse": 99514.13,
    "medical": 12760.05,
    "city": "Sunland Park",
    "address": "871 McNutt Rd"
  },
  {
    "month": "2026-05",
    "licensee": "FRESHIES LLC/ RETAIL MCNUTT RD",
    "dba": "Public Affair",
    "total": 51098.92,
    "adultUse": 46783.49,
    "medical": 4315.43,
    "city": "Santa Teresa",
    "address": "5325 McNutt Rd"
  },
  {
    "month": "2026-05",
    "licensee": "R R HEMPIRE LLC - MCCOMBS RETAIL",
    "dba": "Richy Rich",
    "total": 2458.05,
    "adultUse": 2349.77,
    "medical": 108.28,
    "city": "Chaparral",
    "address": "100 Mccombs"
  },
  {
    "month": "2026-05",
    "licensee": "RMC NM, INC - ANTHONY RETAIL",
    "dba": "Rocky Mountain Cannabis",
    "total": 62334.36,
    "adultUse": 54282.61,
    "medical": 8051.75,
    "city": "Anthony",
    "address": "816 Anthony Dr"
  },
  {
    "month": "2026-05",
    "licensee": "ROUND HOUSE RESERVE, LLC - MCNUTT DR RETAIL",
    "dba": "Round House Reserve",
    "total": 8073.99,
    "adultUse": 7256.1,
    "medical": 817.89,
    "city": "Sunland Park",
    "address": "1165 McNutt Dr Unit C5"
  },
  {
    "month": "2026-05",
    "licensee": "SCORE 420 - MCNUTT RETAIL",
    "dba": "Score 420",
    "total": 31587.35,
    "adultUse": 29988.09,
    "medical": 1599.26,
    "city": "Sunland Park",
    "address": "2355 McNutt Road"
  },
  {
    "month": "2026-05",
    "licensee": "PECOS VALLEY PRODUCTION INC - APPALOOSA DR RETAIL",
    "dba": "Score 420 Appaloosa",
    "total": 22074.59,
    "adultUse": 20209.73,
    "medical": 1864.86,
    "city": "Sunland Park",
    "address": "1925 Appaloosa Dr"
  },
  {
    "month": "2026-05",
    "licensee": "LEAFORO LLC- 5305 MCNUTT RETAIL",
    "dba": "St. Canapa",
    "total": 3358.09,
    "adultUse": 3358.09,
    "medical": 0,
    "city": "Santa Teresa",
    "address": "5305 McNutt Road"
  },
  {
    "month": "2026-05",
    "licensee": "STATELINE CANNABIS NM LLC- STEPHANIE RETAIL",
    "dba": "Stateline Cannabis",
    "total": 45122.29,
    "adultUse": 43254.49,
    "medical": 1867.8,
    "city": "Chaparral",
    "address": "101 Stephanie"
  },
  {
    "month": "2026-05",
    "licensee": "NEWBERRY FARMS LLC - MCNUTT RD. RETAIL",
    "dba": "Sun City Grow Stand",
    "total": 9540.71,
    "adultUse": 9074.23,
    "medical": 466.48,
    "city": "Sunland Park",
    "address": "1845 McNutt Rd"
  },
  {
    "month": "2026-05",
    "licensee": "SUNSHINE ESSENTIALS/ RETAIL MCNUTT",
    "dba": "Sunshine Essentials",
    "total": 3577.69,
    "adultUse": 3168.44,
    "medical": 409.25,
    "city": "Sunland Park",
    "address": "267 Anapra Rd"
  },
  {
    "month": "2026-05",
    "licensee": "TOKE IT UP DISPENSARY AND LOUNGE LLC- FUTURITY DRIVE RETAIL",
    "dba": "Toke It Up",
    "total": 16712.8,
    "adultUse": 16378.18,
    "medical": 334.62,
    "city": "Sunland Park",
    "address": "1999 Futurity Drive"
  },
  {
    "month": "2026-05",
    "licensee": "CHADCOR HOLDINGS NM- RETAIL",
    "dba": "Top Crop",
    "total": 291296.87,
    "adultUse": 280219.15,
    "medical": 11077.72,
    "city": "Sunland Park",
    "address": "1621 Appaloosa Dr"
  },
  {
    "month": "2026-05",
    "licensee": "TOP OF THE 8TH LLC - ANTHONY DRIVE RETAIL",
    "dba": "Top of the Eighth (401 Anthony Dr)",
    "total": 71664.5,
    "adultUse": 60321.09,
    "medical": 11343.41,
    "city": "Anthony",
    "address": "401 Anthony Dr Ste B"
  },
  {
    "month": "2026-05",
    "licensee": "575 CANNABIS LLC- RETAIL 305 S COUNTY LINE",
    "dba": "Uforia",
    "total": 1256,
    "adultUse": 416,
    "medical": 840,
    "city": "Chaparral",
    "address": "305 S County Line Dr"
  },
  {
    "month": "2026-05",
    "licensee": "NEW MEXICO TOP ORGANICS ULTRA HEALTH INC  SUNLAND PARK RETAIL",
    "dba": "Ultra Health",
    "total": 26916.44,
    "adultUse": 23104.24,
    "medical": 3812.2,
    "city": "Sunland Park",
    "address": "1155 McNutt Road"
  },
  {
    "month": "2026-05",
    "licensee": "URBAN WELLNESS - APPALOOSA DR RETAILER",
    "dba": "Urban Wellness",
    "total": 110312.83,
    "adultUse": 102763.77,
    "medical": 7549.06,
    "city": "Sunland Park",
    "address": "1500 Appaloosa Dr Bldg A Ste 140"
  },
  {
    "month": "2026-06",
    "licensee": "APOGEE THERAPEUTICS LLC - RETAIL",
    "dba": "Apogee",
    "total": 35851.29,
    "adultUse": 33955.01,
    "medical": 1896.28,
    "city": "Sunland Park",
    "address": "1769 Victory Ln"
  },
  {
    "month": "2026-06",
    "licensee": "AREA 54 DISPENSARY LLC- ANGELINA BLVD RETAIL",
    "dba": "Area 54",
    "total": 29051.19,
    "adultUse": 25107.68,
    "medical": 3943.51,
    "city": "Chaparral",
    "address": "764 Angelina blvd"
  },
  {
    "month": "2026-06",
    "licensee": "ASTRO BUDS LLC - MCCOMBS RD RETAIL",
    "dba": "Astro Buds Dispensary",
    "total": 138946.9,
    "adultUse": 132157.1,
    "medical": 6789.8,
    "city": "Chaparral",
    "address": "308 McCombs Rd Spc 2"
  },
  {
    "month": "2026-06",
    "licensee": "ASTRO BUDS LLC - APPALOOSA DRIVE CONSUMPTION / RETAIL",
    "dba": "Astro Buds Dispensary & Lounge",
    "total": 249551.89,
    "adultUse": 237183.44,
    "medical": 12368.45,
    "city": "Sunland Park",
    "address": "1650 Appaloosa Drive"
  },
  {
    "month": "2026-06",
    "licensee": "BESOS LLC/ RETAIL FUTURITY DR",
    "dba": "Besos",
    "total": 28255.21,
    "adultUse": 27867.2,
    "medical": 388.01,
    "city": "Sunland Park",
    "address": "1805 Futurity Dr"
  },
  {
    "month": "2026-06",
    "licensee": "DIABLO BUDS GROW 1 LLC - APPALOOSA STE 6",
    "dba": "Black Sheep",
    "total": 9873.58,
    "adultUse": 9873.58,
    "medical": 0,
    "city": "Sunland Park",
    "address": "1925 Appaloosa Ste 6"
  },
  {
    "month": "2026-06",
    "licensee": "HEAVENLY SCENT - ANTHONY DR - RETAIL",
    "dba": "Calidad Cannabis",
    "total": 24231.02,
    "adultUse": 21614.15,
    "medical": 2616.87,
    "city": "Anthony",
    "address": "138 Anthony Dr."
  },
  {
    "month": "2026-06",
    "licensee": "BLUE WHALE SUNLAND - APPALOOSA ST RETAIL",
    "dba": "Cookies",
    "total": 694627.95,
    "adultUse": 654402.03,
    "medical": 40225.92,
    "city": "Sunland Park",
    "address": "1500 Appaloosa St Suite B"
  },
  {
    "month": "2026-06",
    "licensee": "COUTH FARMS LLC - ANTHONY DR RETAIL",
    "dba": "Couth",
    "total": 34.34,
    "adultUse": 34.34,
    "medical": 0,
    "city": "Anthony",
    "address": "132 Anthony Dr"
  },
  {
    "month": "2026-06",
    "licensee": "CHADCOR HOLDINGS NM, LLC",
    "dba": "Dark Matter",
    "total": 915751.32,
    "adultUse": 886298.7,
    "medical": 29452.62,
    "city": "Sunland Park",
    "address": "1615 Appaloosa Dr"
  },
  {
    "month": "2026-06",
    "licensee": "DISPENSARY NEAR ME SUNLAND PARK LLC- MCNUTT RETAIL/CONSUMPTION",
    "dba": "Dispensary Near Me",
    "total": 73352.19,
    "adultUse": 69933.42,
    "medical": 3418.77,
    "city": "Sunland Park",
    "address": "1290 McNutt Rd"
  },
  {
    "month": "2026-06",
    "licensee": "DISTRICT 2 LLC - RILEY WAY RETAILER",
    "dba": "District 2",
    "total": 9169.91,
    "adultUse": 8829.77,
    "medical": 340.14,
    "city": "Chaparral",
    "address": "1245 Riley Way"
  },
  {
    "month": "2026-06",
    "licensee": "NEBRO 2 LLC-  FUTURITY DRIVE RETAIL",
    "dba": "Elevation 3789",
    "total": 59907.19,
    "adultUse": 58987.19,
    "medical": 920,
    "city": "Sunland Park",
    "address": "1999 Futurity Drive"
  },
  {
    "month": "2026-06",
    "licensee": "J AND J LOAN COMPANY- MCNUTT RETAIL",
    "dba": "Empire Garden",
    "total": 37946.32,
    "adultUse": 37665.21,
    "medical": 281.11,
    "city": "Sunland Park",
    "address": "1144 McNutt"
  },
  {
    "month": "2026-06",
    "licensee": "VIREO HEALTH OF LC - APPALOOSA - RETAILER",
    "dba": "Everest",
    "total": 61588.97,
    "adultUse": 59254.83,
    "medical": 2334.14,
    "city": "Sunland Park",
    "address": "1580 Appaloosa Dr., Suite 320"
  },
  {
    "month": "2026-06",
    "licensee": "VIREO OF SANTA FE - APPALOOSA - RETAIL",
    "dba": "Everyday Weed",
    "total": 77015.56,
    "adultUse": 73281,
    "medical": 3734.56,
    "city": "Sunland Park",
    "address": "1541 Appaloosa Dr., Unit 2"
  },
  {
    "month": "2026-06",
    "licensee": "FIELDS OF DREAMS - SUNLAND PARK RETAIL",
    "dba": "Field of Dreams",
    "total": 1163388.99,
    "adultUse": 1151622.08,
    "medical": 11766.91,
    "city": "Sunland Park",
    "address": "159 Sunland Park Dr"
  },
  {
    "month": "2026-06",
    "licensee": "GARDEN OF DREAMS CANNABIS LLC",
    "dba": "Garden of Dreams",
    "total": 31731.78,
    "adultUse": 29916.06,
    "medical": 1815.72,
    "city": "Santa Teresa",
    "address": "5300 Mcnutt Rd"
  },
  {
    "month": "2026-06",
    "licensee": "GARDEN OF DREAMS CANNABIS LLC- MCNUTT MANUFACTURER",
    "dba": "Garden of Dreams (Manufacturing)",
    "total": 2.31,
    "adultUse": 0,
    "medical": 2.31,
    "city": "Santa Teresa",
    "address": "5300 McNutt Suite 12"
  },
  {
    "month": "2026-06",
    "licensee": "GREEN THERAPY DISPENSARY, LLC",
    "dba": "Green Therapy",
    "total": 565625.98,
    "adultUse": 534841.98,
    "medical": 30784,
    "city": "Chaparral",
    "address": "460 County Line Drive, Space F"
  },
  {
    "month": "2026-06",
    "licensee": "NUVES LLC - RANCH ROAD RETAIL",
    "dba": "Greens",
    "total": 18096.76,
    "adultUse": 18066.76,
    "medical": 30,
    "city": "Sunland Park",
    "address": "101 Maguey Suite 4"
  },
  {
    "month": "2026-06",
    "licensee": "GROTH INDUSTRIES LLC - SCHNEBERGER DR RETIAL",
    "dba": "Groth",
    "total": 30483.02,
    "adultUse": 28322.94,
    "medical": 2160.08,
    "city": "Chaparral",
    "address": "140 Schneberger Dr"
  },
  {
    "month": "2026-06",
    "licensee": "HI LIFE DISPENSARY LLC - MCNUTT RD - RETAIL",
    "dba": "Hi Life",
    "total": 72399.54,
    "adultUse": 59600.29,
    "medical": 12799.25,
    "city": "Santa Teresa",
    "address": "5620 McNutt Rd"
  },
  {
    "month": "2026-06",
    "licensee": "STATELINE CANNABIS NM LLC - ARCH ANGEL WAY RETAILER/CONSUMPTION",
    "dba": "High Valley Cannabis",
    "total": 224293.55,
    "adultUse": 221972.06,
    "medical": 2321.49,
    "city": "Chaparral",
    "address": "100 Arch Angel Way"
  },
  {
    "month": "2026-06",
    "licensee": "ELEVATED SOCIETY LLC/ RETAIL APPALOOSA DR",
    "dba": "Hii Experience",
    "total": 21222.84,
    "adultUse": 20734.72,
    "medical": 488.12,
    "city": "Sunland Park",
    "address": "1920 Appaloosa Dr"
  },
  {
    "month": "2026-06",
    "licensee": "HOUSE OF FLOWERS ON THE BORDER LLC - RETAIL",
    "dba": "House of Flowers",
    "total": 101089.62,
    "adultUse": 95376.33,
    "medical": 5713.29,
    "city": "Chapparal",
    "address": "1042 State Line"
  },
  {
    "month": "2026-06",
    "licensee": "SUNLAND MCNUTT GROUP LLC- MCNUTT RD RETAIL",
    "dba": "Mango Cannabis",
    "total": 1209759.16,
    "adultUse": 1162252.82,
    "medical": 47506.34,
    "city": "Sunland Park",
    "address": "1051 McNutt Rd"
  },
  {
    "month": "2026-06",
    "licensee": "MCMC - MILLER - RETAILER",
    "dba": "Milla Cero",
    "total": 25138.51,
    "adultUse": 22320.76,
    "medical": 2817.75,
    "city": "Anthony",
    "address": "103 Miller Street"
  },
  {
    "month": "2026-06",
    "licensee": "NRG LYFT LLC",
    "dba": "NRG LYFT",
    "total": 2157.26,
    "adultUse": 2120.26,
    "medical": 37,
    "city": "Sunland Park",
    "address": "875 McNutt Rd."
  },
  {
    "month": "2026-06",
    "licensee": "OBI WAN CANNABIS LLC",
    "dba": "Obi Wan Cannabis",
    "total": 19644.05,
    "adultUse": 18540.49,
    "medical": 1103.56,
    "city": "Sunland Park",
    "address": "2167 McNutt Rd suite A"
  },
  {
    "month": "2026-06",
    "licensee": "OLD GODS CANNABIS INC/ RETAIL APPALOOSA UNIT7",
    "dba": "Old Gods",
    "total": 130135.34,
    "adultUse": 126950.94,
    "medical": 3184.4,
    "city": "Sunland Park",
    "address": "1541 Appaloosa Unit 7"
  },
  {
    "month": "2026-06",
    "licensee": "PROHIBITION 37 - MCNUTT RD RETAIL",
    "dba": "Prohibition 37",
    "total": 105591.35,
    "adultUse": 95183.03,
    "medical": 10408.32,
    "city": "Sunland Park",
    "address": "871 McNutt Rd"
  },
  {
    "month": "2026-06",
    "licensee": "PSM LEGACY - MCCOMBS - RETAILER",
    "dba": "PSM Legacy",
    "total": 9527.24,
    "adultUse": 9477.24,
    "medical": 50,
    "city": "Chaparral",
    "address": "170 MCCOMBS DR"
  },
  {
    "month": "2026-06",
    "licensee": "FRESHIES LLC/ RETAIL MCNUTT RD",
    "dba": "Public Affair",
    "total": 56533.65,
    "adultUse": 52456.93,
    "medical": 4076.72,
    "city": "Santa Teresa",
    "address": "5325 McNutt Rd"
  },
  {
    "month": "2026-06",
    "licensee": "R R HEMPIRE LLC - MCCOMBS RETAIL",
    "dba": "Richy Rich",
    "total": 858.13,
    "adultUse": 851.93,
    "medical": 6.2,
    "city": "Chaparral",
    "address": "100 Mccombs"
  },
  {
    "month": "2026-06",
    "licensee": "RMC NM, INC - ANTHONY RETAIL",
    "dba": "Rocky Mountain Cannabis",
    "total": 56360.18,
    "adultUse": 49894.86,
    "medical": 6465.32,
    "city": "Anthony",
    "address": "816 Anthony Dr"
  },
  {
    "month": "2026-06",
    "licensee": "SCORE 420 - MCNUTT RETAIL",
    "dba": "Score 420",
    "total": 26964.86,
    "adultUse": 24786.89,
    "medical": 2177.97,
    "city": "Sunland Park",
    "address": "2355 McNutt Road"
  },
  {
    "month": "2026-06",
    "licensee": "SCORE 420 - APPALOOSA - RETAIL",
    "dba": "Score 420 Appaloosa",
    "total": 17392.64,
    "adultUse": 15911.1,
    "medical": 1481.54,
    "city": "Sunland Park",
    "address": "1925 Appaloosa Dr"
  },
  {
    "month": "2026-06",
    "licensee": "LEAFORO LLC- 5305 MCNUTT RETAIL",
    "dba": "St. Canapa",
    "total": 5622.72,
    "adultUse": 5622.72,
    "medical": 0,
    "city": "Santa Teresa",
    "address": "5305 McNutt Road"
  },
  {
    "month": "2026-06",
    "licensee": "STATELINE CANNABIS NM LLC- STEPHANIE RETAIL",
    "dba": "Stateline Cannabis",
    "total": 49304.26,
    "adultUse": 47087.75,
    "medical": 2216.51,
    "city": "Chaparral",
    "address": "101 Stephanie"
  },
  {
    "month": "2026-06",
    "licensee": "NEWBERRY FARMS LLC - MCNUTT RD. RETAIL",
    "dba": "Sun City Grow Stand",
    "total": 8454.31,
    "adultUse": 7900.51,
    "medical": 553.8,
    "city": "Sunland Park",
    "address": "1845 McNutt Rd"
  },
  {
    "month": "2026-06",
    "licensee": "SUNSHINE ESSENTIALS/ RETAIL MCNUTT",
    "dba": "Sunshine Essentials",
    "total": 4754.67,
    "adultUse": 4137.59,
    "medical": 617.07,
    "city": "Sunland Park",
    "address": "267 Anapra Rd"
  },
  {
    "month": "2026-06",
    "licensee": "TOKE IT UP DISPENSARY AND LOUNGE LLC- FUTURITY DRIVE RETAIL",
    "dba": "Toke It Up",
    "total": 18265.78,
    "adultUse": 16423.95,
    "medical": 1841.83,
    "city": "Sunland Park",
    "address": "1999 Futurity Drive"
  },
  {
    "month": "2026-06",
    "licensee": "CHADCOR HOLDINGS NM- RETAIL",
    "dba": "Top Crop",
    "total": 281361.06,
    "adultUse": 270729.35,
    "medical": 10631.71,
    "city": "Sunland Park",
    "address": "1621 Appaloosa Dr"
  },
  {
    "month": "2026-06",
    "licensee": "TOP OF THE 8TH LLC - ANTHONY DRIVE RETAIL",
    "dba": "Top of the Eighth (401 Anthony Dr)",
    "total": 62266.21,
    "adultUse": 50845.75,
    "medical": 11420.46,
    "city": "Anthony",
    "address": "401 Anthony Dr Ste B"
  },
  {
    "month": "2026-06",
    "licensee": "NEW MEXICO TOP ORGANICS ULTRA HEALTH INC  SUNLAND PARK RETAIL",
    "dba": "Ultra Health",
    "total": 27070.05,
    "adultUse": 22755.61,
    "medical": 4314.44,
    "city": "Sunland Park",
    "address": "1155 McNutt Road"
  },
  {
    "month": "2026-06",
    "licensee": "URBAN WELLNESS - APPALOOSA DR RETAILER",
    "dba": "Urban Wellness",
    "total": 95281.67,
    "adultUse": 89678.3,
    "medical": 5603.37,
    "city": "Sunland Park",
    "address": "1500 Appaloosa Dr Bldg A Ste 140"
  },
  {
    "month": "2026-07",
    "licensee": "APOGEE THERAPEUTICS LLC - RETAIL",
    "dba": "Apogee",
    "total": 37395.03,
    "adultUse": 35530.09,
    "medical": 1864.94,
    "city": "Sunland Park",
    "address": "1769 Victory Ln"
  },
  {
    "month": "2026-07",
    "licensee": "AREA 54 DISPENSARY LLC- ANGELINA BLVD RETAIL",
    "dba": "Area 54",
    "total": 34298.21,
    "adultUse": 29842.33,
    "medical": 4455.88,
    "city": "Chaparral",
    "address": "764 Angelina blvd"
  },
  {
    "month": "2026-07",
    "licensee": "ASTRO BUDS LLC - MCCOMBS RD RETAIL",
    "dba": "Astro Buds Dispensary",
    "total": 127639.57,
    "adultUse": 122001.74,
    "medical": 5637.83,
    "city": "Chaparral",
    "address": "308 McCombs Rd Spc 2"
  },
  {
    "month": "2026-07",
    "licensee": "ASTRO BUDS LLC - APPALOOSA DRIVE CONSUMPTION / RETAIL",
    "dba": "Astro Buds Dispensary & Lounge",
    "total": 251854.67,
    "adultUse": 238114.14,
    "medical": 13740.53,
    "city": "Sunland Park",
    "address": "1650 Appaloosa Drive"
  },
  {
    "month": "2026-07",
    "licensee": "BESOS LLC/ RETAIL FUTURITY DR",
    "dba": "Besos",
    "total": 28963.34,
    "adultUse": 28309.73,
    "medical": 653.61,
    "city": "Sunland Park",
    "address": "1805 Futurity Dr"
  },
  {
    "month": "2026-07",
    "licensee": "DIABLO BUDS GROW 1 LLC - APPALOOSA STE 6",
    "dba": "Black Sheep",
    "total": 13761.34,
    "adultUse": 13558.5,
    "medical": 202.84,
    "city": "Sunland Park",
    "address": "1925 Appaloosa Ste 6"
  },
  {
    "month": "2026-07",
    "licensee": "HEAVENLY SCENT - ANTHONY DR - RETAIL",
    "dba": "Calidad Cannabis",
    "total": 27281.69,
    "adultUse": 24935.81,
    "medical": 2345.88,
    "city": "Anthony",
    "address": "138 Anthony Dr."
  },
  {
    "month": "2026-07",
    "licensee": "BLUE WHALE SUNLAND - APPALOOSA ST RETAIL",
    "dba": "Cookies",
    "total": 700943.33,
    "adultUse": 659587.68,
    "medical": 41355.65,
    "city": "Sunland Park",
    "address": "1500 Appaloosa St Suite B"
  },
  {
    "month": "2026-07",
    "licensee": "COUTH FARMS LLC - ANTHONY DR RETAIL",
    "dba": "Couth",
    "total": 11806.03,
    "adultUse": 11261.47,
    "medical": 544.56,
    "city": "Anthony",
    "address": "132 Anthony Dr"
  },
  {
    "month": "2026-07",
    "licensee": "CHADCOR HOLDINGS NM, LLC",
    "dba": "Dark Matter",
    "total": 1015314.46,
    "adultUse": 978961.75,
    "medical": 36352.71,
    "city": "Sunland Park",
    "address": "1615 Appaloosa Dr"
  },
  {
    "month": "2026-07",
    "licensee": "DISPENSARY NEAR ME SUNLAND PARK LLC- MCNUTT RETAIL/CONSUMPTION",
    "dba": "Dispensary Near Me",
    "total": 79584.25,
    "adultUse": 76506.41,
    "medical": 3077.84,
    "city": "Sunland Park",
    "address": "1290 McNutt Rd"
  },
  {
    "month": "2026-07",
    "licensee": "DISTRICT 2 LLC - RILEY WAY RETAILER",
    "dba": "District 2",
    "total": 5739.25,
    "adultUse": 5640.55,
    "medical": 98.7,
    "city": "Chaparral",
    "address": "1245 Riley Way"
  },
  {
    "month": "2026-07",
    "licensee": "NEBRO 2 LLC-  FUTURITY DRIVE RETAIL",
    "dba": "Elevation 3789",
    "total": 61114.1,
    "adultUse": 59684.1,
    "medical": 1430,
    "city": "Sunland Park",
    "address": "1999 Futurity Drive"
  },
  {
    "month": "2026-07",
    "licensee": "J AND J LOAN COMPANY- MCNUTT RETAIL",
    "dba": "Empire Garden",
    "total": 38990.4,
    "adultUse": 38303.49,
    "medical": 686.91,
    "city": "Sunland Park",
    "address": "1144 McNutt"
  },
  {
    "month": "2026-07",
    "licensee": "VIREO HEALTH OF LC - APPALOOSA - RETAILER",
    "dba": "Everest",
    "total": 67243.77,
    "adultUse": 64166.91,
    "medical": 3076.86,
    "city": "Sunland Park",
    "address": "1580 Appaloosa Dr., Suite 320"
  },
  {
    "month": "2026-07",
    "licensee": "VIREO OF SANTA FE - APPALOOSA - RETAIL",
    "dba": "Everyday Weed",
    "total": 75454.36,
    "adultUse": 72275.36,
    "medical": 3179,
    "city": "Sunland Park",
    "address": "1541 Appaloosa Dr., Unit 2"
  },
  {
    "month": "2026-07",
    "licensee": "FIELDS OF DREAMS - SUNLAND PARK RETAIL",
    "dba": "Field of Dreams",
    "total": 1198777.68,
    "adultUse": 1185734.09,
    "medical": 13043.59,
    "city": "Sunland Park",
    "address": "159 Sunland Park Dr"
  },
  {
    "month": "2026-07",
    "licensee": "GARDEN OF DREAMS CANNABIS LLC",
    "dba": "Garden of Dreams",
    "total": 33434.42,
    "adultUse": 31753.41,
    "medical": 1681.01,
    "city": "Santa Teresa",
    "address": "5300 Mcnutt Rd"
  },
  {
    "month": "2026-07",
    "licensee": "GREEN THERAPY DISPENSARY, LLC",
    "dba": "Green Therapy",
    "total": 638428.93,
    "adultUse": 606010.93,
    "medical": 32418,
    "city": "Chaparral",
    "address": "460 County Line Drive, Space F"
  },
  {
    "month": "2026-07",
    "licensee": "NUVES LLC - RANCH ROAD RETAIL",
    "dba": "Greens",
    "total": 17315.87,
    "adultUse": 17203.97,
    "medical": 111.9,
    "city": "Sunland Park",
    "address": "101 Maguey Suite 4"
  },
  {
    "month": "2026-07",
    "licensee": "GROTH INDUSTRIES LLC - SCHNEBERGER DR RETIAL",
    "dba": "Groth",
    "total": 32416.1,
    "adultUse": 30090.47,
    "medical": 2325.63,
    "city": "Chaparral",
    "address": "140 Schneberger Dr"
  },
  {
    "month": "2026-07",
    "licensee": "HI LIFE DISPENSARY LLC - MCNUTT RD - RETAIL",
    "dba": "Hi Life",
    "total": 80528.98,
    "adultUse": 65372.86,
    "medical": 15156.12,
    "city": "Santa Teresa",
    "address": "5620 McNutt Rd"
  },
  {
    "month": "2026-07",
    "licensee": "STATELINE CANNABIS NM LLC - ARCH ANGEL WAY RETAILER/CONSUMPTION",
    "dba": "High Valley Cannabis",
    "total": 225137.07,
    "adultUse": 224042.98,
    "medical": 1094.09,
    "city": "Chaparral",
    "address": "100 Arch Angel Way"
  },
  {
    "month": "2026-07",
    "licensee": "ELEVATED SOCIETY LLC/ RETAIL APPALOOSA DR",
    "dba": "Hii Experience",
    "total": 20947.07,
    "adultUse": 20140.12,
    "medical": 806.95,
    "city": "Sunland Park",
    "address": "1920 Appaloosa Dr"
  },
  {
    "month": "2026-07",
    "licensee": "HOUSE OF FLOWERS ON THE BORDER LLC - RETAIL",
    "dba": "House of Flowers",
    "total": 105047.29,
    "adultUse": 98748.69,
    "medical": 6298.6,
    "city": "Chapparal",
    "address": "1042 State Line"
  },
  {
    "month": "2026-07",
    "licensee": "SUNLAND MCNUTT GROUP LLC- MCNUTT RD RETAIL",
    "dba": "Mango Cannabis",
    "total": 1341563.29,
    "adultUse": 1291272.17,
    "medical": 50291.13,
    "city": "Sunland Park",
    "address": "1051 McNutt Rd"
  },
  {
    "month": "2026-07",
    "licensee": "MCMC - MILLER - RETAILER",
    "dba": "Milla Cero",
    "total": 24823.19,
    "adultUse": 22382.17,
    "medical": 2441.02,
    "city": "Anthony",
    "address": "103 Miller Street"
  },
  {
    "month": "2026-07",
    "licensee": "NRG LYFT LLC",
    "dba": "NRG LYFT",
    "total": 6642.55,
    "adultUse": 6601.25,
    "medical": 41.3,
    "city": "Sunland Park",
    "address": "875 McNutt Rd."
  },
  {
    "month": "2026-07",
    "licensee": "OBI WAN CANNABIS LLC",
    "dba": "Obi Wan Cannabis",
    "total": 16766.93,
    "adultUse": 16675.93,
    "medical": 91,
    "city": "Sunland Park",
    "address": "2167 McNutt Rd suite A"
  },
  {
    "month": "2026-07",
    "licensee": "OLD GODS CANNABIS INC/ RETAIL APPALOOSA UNIT7",
    "dba": "Old Gods",
    "total": 129350.28,
    "adultUse": 125841.25,
    "medical": 3509.03,
    "city": "Sunland Park",
    "address": "1541 Appaloosa Unit 7"
  },
  {
    "month": "2026-07",
    "licensee": "PROHIBITION 37 - MCNUTT RD RETAIL",
    "dba": "Prohibition 37",
    "total": 102985.9,
    "adultUse": 93130.28,
    "medical": 9855.62,
    "city": "Sunland Park",
    "address": "871 McNutt Rd"
  },
  {
    "month": "2026-07",
    "licensee": "PSM LEGACY - MCCOMBS - RETAILER",
    "dba": "PSM Legacy",
    "total": 21758.54,
    "adultUse": 21109.03,
    "medical": 649.51,
    "city": "Chaparral",
    "address": "170 MCCOMBS DR"
  },
  {
    "month": "2026-07",
    "licensee": "FRESHIES LLC/ RETAIL MCNUTT RD",
    "dba": "Public Affair",
    "total": 54171.6,
    "adultUse": 49725.45,
    "medical": 4446.15,
    "city": "Santa Teresa",
    "address": "5325 McNutt Rd"
  },
  {
    "month": "2026-07",
    "licensee": "R R HEMPIRE LLC - MCCOMBS RETAIL",
    "dba": "Richy Rich",
    "total": 13421.48,
    "adultUse": 13134.57,
    "medical": 286.91,
    "city": "Chaparral",
    "address": "100 Mccombs"
  },
  {
    "month": "2026-07",
    "licensee": "RMC NM, INC - ANTHONY RETAIL",
    "dba": "Rocky Mountain Cannabis",
    "total": 52102.97,
    "adultUse": 44566.19,
    "medical": 7536.78,
    "city": "Anthony",
    "address": "816 Anthony Dr"
  },
  {
    "month": "2026-07",
    "licensee": "SCORE 420 - MCNUTT RETAIL",
    "dba": "Score 420",
    "total": 27927.09,
    "adultUse": 26028.58,
    "medical": 1898.51,
    "city": "Sunland Park",
    "address": "2355 McNutt Road"
  },
  {
    "month": "2026-07",
    "licensee": "SCORE 420 - APPALOOSA - RETAIL",
    "dba": "Score 420 Appaloosa",
    "total": 7967.43,
    "adultUse": 7641.93,
    "medical": 325.5,
    "city": "Sunland Park",
    "address": "1925 Appaloosa Dr"
  },
  {
    "month": "2026-07",
    "licensee": "LEAFORO LLC- 5305 MCNUTT RETAIL",
    "dba": "St. Canapa",
    "total": 7028.78,
    "adultUse": 6919.01,
    "medical": 109.77,
    "city": "Santa Teresa",
    "address": "5305 McNutt Road"
  },
  {
    "month": "2026-07",
    "licensee": "STATELINE CANNABIS NM LLC- STEPHANIE RETAIL",
    "dba": "Stateline Cannabis",
    "total": 51182.27,
    "adultUse": 49449.04,
    "medical": 1733.23,
    "city": "Chaparral",
    "address": "101 Stephanie"
  },
  {
    "month": "2026-07",
    "licensee": "NEWBERRY FARMS LLC - MCNUTT RD. RETAIL",
    "dba": "Sun City Grow Stand",
    "total": 8339.23,
    "adultUse": 7982.23,
    "medical": 357,
    "city": "Sunland Park",
    "address": "1845 McNutt Rd"
  },
  {
    "month": "2026-07",
    "licensee": "SUNSHINE ESSENTIALS/ANAPRA RD RETAIL",
    "dba": "Sunshine Essentials",
    "total": 4273.27,
    "adultUse": 3829.45,
    "medical": 443.82,
    "city": "Sunland Park",
    "address": "267 Anapra Rd"
  },
  {
    "month": "2026-07",
    "licensee": "TOKE IT UP DISPENSARY AND LOUNGE LLC- FUTURITY DRIVE RETAIL",
    "dba": "Toke It Up",
    "total": 18563.66,
    "adultUse": 17608.17,
    "medical": 955.49,
    "city": "Sunland Park",
    "address": "1999 Futurity Drive"
  },
  {
    "month": "2026-07",
    "licensee": "CHADCOR HOLDINGS NM- RETAIL",
    "dba": "Top Crop",
    "total": 328752.92,
    "adultUse": 314282.47,
    "medical": 14470.45,
    "city": "Sunland Park",
    "address": "1621 Appaloosa Dr"
  },
  {
    "month": "2026-07",
    "licensee": "TOP OF THE 8TH LLC - ANTHONY DRIVE RETAIL",
    "dba": "Top of the Eighth (401 Anthony Dr)",
    "total": 63426.83,
    "adultUse": 53015.7,
    "medical": 10411.13,
    "city": "Anthony",
    "address": "401 Anthony Dr Ste B"
  },
  {
    "month": "2026-07",
    "licensee": "NEW MEXICO TOP ORGANICS ULTRA HEALTH INC  SUNLAND PARK RETAIL",
    "dba": "Ultra Health",
    "total": 25890.89,
    "adultUse": 20948.29,
    "medical": 4942.6,
    "city": "Sunland Park",
    "address": "1155 McNutt Road"
  },
  {
    "month": "2026-07",
    "licensee": "URBAN WELLNESS - APPALOOSA DR RETAILER",
    "dba": "Urban Wellness",
    "total": 102157.35,
    "adultUse": 94149.31,
    "medical": 8008.04,
    "city": "Sunland Park",
    "address": "1500 Appaloosa Dr Bldg A Ste 140"
  },
  {
    "month": "2026-08",
    "licensee": "APOGEE THERAPEUTICS LLC - RETAIL",
    "dba": "Apogee",
    "total": 37984.08,
    "adultUse": 36601.58,
    "medical": 1382.5,
    "city": "Sunland Park",
    "address": "1769 Victory Ln"
  },
  {
    "month": "2026-08",
    "licensee": "AREA 54 DISPENSARY LLC- ANGELINA BLVD RETAIL",
    "dba": "Area 54",
    "total": 30993.12,
    "adultUse": 26603.3,
    "medical": 4389.82,
    "city": "Chaparral",
    "address": "764 Angelina blvd"
  },
  {
    "month": "2026-08",
    "licensee": "ASTRO BUDS LLC - MCCOMBS RD RETAIL",
    "dba": "Astro Buds Dispensary",
    "total": 111926.46,
    "adultUse": 106795.31,
    "medical": 5131.15,
    "city": "Chaparral",
    "address": "308 McCombs Rd Spc 2"
  },
  {
    "month": "2026-08",
    "licensee": "ASTRO BUDS LLC - APPALOOSA DRIVE CONSUMPTION / RETAIL",
    "dba": "Astro Buds Dispensary & Lounge",
    "total": 235958.91,
    "adultUse": 223203.73,
    "medical": 12755.18,
    "city": "Sunland Park",
    "address": "1650 Appaloosa Drive"
  },
  {
    "month": "2026-08",
    "licensee": "DIABLO BUDS GROW 1 LLC - APPALOOSA STE 6",
    "dba": "Black Sheep",
    "total": 12586.95,
    "adultUse": 12537.95,
    "medical": 49.0,
    "city": "Sunland Park",
    "address": "1925 Appaloosa Ste 6"
  },
  {
    "month": "2026-08",
    "licensee": "HEAVENLY SCENT - ANTHONY DR - RETAIL",
    "dba": "Calidad Cannabis",
    "total": 26803.88,
    "adultUse": 24133.18,
    "medical": 2670.7,
    "city": "Anthony",
    "address": "138 Anthony Dr."
  },
  {
    "month": "2026-08",
    "licensee": "BLUE WHALE SUNLAND - APPALOOSA ST RETAIL",
    "dba": "Cookies",
    "total": 729500.29,
    "adultUse": 680315.42,
    "medical": 49184.87,
    "city": "Sunland Park",
    "address": "1500 Appaloosa St Suite B"
  },
  {
    "month": "2026-08",
    "licensee": "COUTH FARMS LLC - ANTHONY DR RETAIL",
    "dba": "Couth",
    "total": 12446.83,
    "adultUse": 10861.94,
    "medical": 1584.89,
    "city": "Anthony",
    "address": "132 Anthony Dr"
  },
  {
    "month": "2026-08",
    "licensee": "CHADCOR HOLDINGS NM, LLC",
    "dba": "Dark Matter",
    "total": 750090.99,
    "adultUse": 723018.74,
    "medical": 27072.25,
    "city": "Sunland Park",
    "address": "1615 Appaloosa Dr"
  },
  {
    "month": "2026-08",
    "licensee": "DISPENSARY NEAR ME SUNLAND PARK LLC- MCNUTT RETAIL/CONSUMPTION",
    "dba": "Dispensary Near Me",
    "total": 77881.77,
    "adultUse": 71892.64,
    "medical": 5989.13,
    "city": "Sunland Park",
    "address": "1290 McNutt Rd"
  },
  {
    "month": "2026-08",
    "licensee": "DISTRICT 2 LLC - RILEY WAY RETAILER",
    "dba": "District 2",
    "total": 10217.99,
    "adultUse": 9221.04,
    "medical": 996.95,
    "city": "Chaparral",
    "address": "1245 Riley Way"
  },
  {
    "month": "2026-08",
    "licensee": "NEBRO 2 LLC-  FUTURITY DRIVE RETAIL",
    "dba": "Elevation 3789",
    "total": 59527.88,
    "adultUse": 58021.38,
    "medical": 1506.5,
    "city": "Sunland Park",
    "address": "1999 Futurity Drive"
  },
  {
    "month": "2026-08",
    "licensee": "J AND J LOAN COMPANY- MCNUTT RETAIL",
    "dba": "Empire Garden",
    "total": 35066.74,
    "adultUse": 34717.8,
    "medical": 348.94,
    "city": "Sunland Park",
    "address": "1144 McNutt"
  },
  {
    "month": "2026-08",
    "licensee": "VIREO HEALTH OF LC - APPALOOSA - RETAILER",
    "dba": "Everest",
    "total": 54478.46,
    "adultUse": 51923.49,
    "medical": 2554.97,
    "city": "Sunland Park",
    "address": "1580 Appaloosa Dr., Suite 320"
  },
  {
    "month": "2026-08",
    "licensee": "VIREO OF SANTA FE - APPALOOSA - RETAIL",
    "dba": "Everyday Weed",
    "total": 86027.57,
    "adultUse": 81097.72,
    "medical": 4929.85,
    "city": "Sunland Park",
    "address": "1541 Appaloosa Dr., Unit 2"
  },
  {
    "month": "2026-08",
    "licensee": "FIELDS OF DREAMS - SUNLAND PARK RETAIL",
    "dba": "Field of Dreams",
    "total": 1137141.31,
    "adultUse": 1125125.41,
    "medical": 12015.9,
    "city": "Sunland Park",
    "address": "159 Sunland Park Dr"
  },
  {
    "month": "2026-08",
    "licensee": "GARDEN OF DREAMS CANNABIS LLC",
    "dba": "Garden of Dreams",
    "total": 37484.41,
    "adultUse": 32793.77,
    "medical": 4690.64,
    "city": "Santa Teresa",
    "address": "5300 Mcnutt Rd"
  },
  {
    "month": "2026-08",
    "licensee": "GREEN THERAPY DISPENSARY, LLC",
    "dba": "Green Therapy",
    "total": 633633.97,
    "adultUse": 594958.97,
    "medical": 38675.0,
    "city": "Chaparral",
    "address": "460 County Line Drive, Space F"
  },
  {
    "month": "2026-08",
    "licensee": "NUVES LLC - RANCH ROAD RETAIL",
    "dba": "Greens",
    "total": 18993.53,
    "adultUse": 18977.53,
    "medical": 16.0,
    "city": "Sunland Park",
    "address": "101 Maguey Suite 4"
  },
  {
    "month": "2026-08",
    "licensee": "GROTH INDUSTRIES LLC - SCHNEBERGER DR RETIAL",
    "dba": "Groth",
    "total": 39508.71,
    "adultUse": 36718.48,
    "medical": 2790.23,
    "city": "Chaparral",
    "address": "140 Schneberger Dr"
  },
  {
    "month": "2026-08",
    "licensee": "HI LIFE DISPENSARY LLC - MCNUTT RD - RETAIL",
    "dba": "Hi Life",
    "total": 81031.24,
    "adultUse": 68629.21,
    "medical": 12402.03,
    "city": "Santa Teresa",
    "address": "5620 McNutt Rd"
  },
  {
    "month": "2026-08",
    "licensee": "STATELINE CANNABIS NM LLC - ARCH ANGEL WAY RETAILER/CONSUMPTION",
    "dba": "High Valley Cannabis",
    "total": 216114.46,
    "adultUse": 212684.23,
    "medical": 3430.23,
    "city": "Chaparral",
    "address": "100 Arch Angel Way"
  },
  {
    "month": "2026-08",
    "licensee": "ELEVATED SOCIETY LLC/ RETAIL APPALOOSA DR",
    "dba": "Hii Experience",
    "total": 22204.87,
    "adultUse": 21855.48,
    "medical": 349.39,
    "city": "Sunland Park",
    "address": "1920 Appaloosa Dr"
  },
  {
    "month": "2026-08",
    "licensee": "HOUSE OF FLOWERS ON THE BORDER LLC - RETAIL",
    "dba": "House of Flowers",
    "total": 110580.79,
    "adultUse": 104425.71,
    "medical": 6155.08,
    "city": "Chapparal",
    "address": "1042 State Line"
  },
  {
    "month": "2026-08",
    "licensee": "SUNLAND MCNUTT GROUP LLC- MCNUTT RD RETAIL",
    "dba": "Mango Cannabis",
    "total": 1213770.25,
    "adultUse": 1167069.66,
    "medical": 46700.59,
    "city": "Sunland Park",
    "address": "1051 McNutt Rd"
  },
  {
    "month": "2026-08",
    "licensee": "MCMC - MILLER - RETAILER",
    "dba": "Milla Cero",
    "total": 20684.79,
    "adultUse": 19171.34,
    "medical": 1513.45,
    "city": "Anthony",
    "address": "103 Miller Street"
  },
  {
    "month": "2026-08",
    "licensee": "NRG LYFT LLC",
    "dba": "NRG LYFT",
    "total": 8545.08,
    "adultUse": 8460.08,
    "medical": 85.0,
    "city": "Sunland Park",
    "address": "875 McNutt Rd."
  },
  {
    "month": "2026-08",
    "licensee": "OBI WAN CANNABIS LLC",
    "dba": "Obi Wan Cannabis",
    "total": 16386.1,
    "adultUse": 15976.8,
    "medical": 409.3,
    "city": "Sunland Park",
    "address": "2167 McNutt Rd suite A"
  },
  {
    "month": "2026-08",
    "licensee": "OLD GODS CANNABIS INC/ RETAIL APPALOOSA UNIT7",
    "dba": "Old Gods",
    "total": 128885.69,
    "adultUse": 125333.69,
    "medical": 3552.0,
    "city": "Sunland Park",
    "address": "1541 Appaloosa Unit 7"
  },
  {
    "month": "2026-08",
    "licensee": "PROHIBITION 37 - MCNUTT RD RETAIL",
    "dba": "Prohibition 37",
    "total": 97586.94,
    "adultUse": 87039.61,
    "medical": 10547.33,
    "city": "Sunland Park",
    "address": "871 McNutt Rd"
  },
  {
    "month": "2026-08",
    "licensee": "PSM LEGACY - MCCOMBS - RETAILER",
    "dba": "PSM Legacy",
    "total": 19852.54,
    "adultUse": 19003.54,
    "medical": 849.0,
    "city": "Chaparral",
    "address": "170 MCCOMBS DR"
  },
  {
    "month": "2026-08",
    "licensee": "FRESHIES LLC/ RETAIL MCNUTT RD",
    "dba": "Public Affair",
    "total": 54959.11,
    "adultUse": 50228.36,
    "medical": 4730.75,
    "city": "Santa Teresa",
    "address": "5325 McNutt Rd"
  },
  {
    "month": "2026-08",
    "licensee": "R R HEMPIRE LLC - MCCOMBS RETAIL",
    "dba": "Richy Rich",
    "total": 23301.87,
    "adultUse": 22856.43,
    "medical": 445.44,
    "city": "Chaparral",
    "address": "100 Mccombs"
  },
  {
    "month": "2026-08",
    "licensee": "RMC NM, INC - ANTHONY RETAIL",
    "dba": "Rocky Mountain Cannabis",
    "total": 49800.51,
    "adultUse": 42208.38,
    "medical": 7592.13,
    "city": "Anthony",
    "address": "816 Anthony Dr"
  },
  {
    "month": "2026-08",
    "licensee": "SCORE 420 - MCNUTT RETAIL",
    "dba": "Score 420",
    "total": 25154.74,
    "adultUse": 23194.01,
    "medical": 1960.73,
    "city": "Sunland Park",
    "address": "2355 McNutt Road"
  },
  {
    "month": "2026-08",
    "licensee": "SCORE 420 - APPALOOSA - RETAIL",
    "dba": "Score 420 Appaloosa",
    "total": 10204.84,
    "adultUse": 9468.0,
    "medical": 736.84,
    "city": "Sunland Park",
    "address": "1925 Appaloosa Dr"
  },
  {
    "month": "2026-08",
    "licensee": "LEAFORO LLC- 5305 MCNUTT RETAIL",
    "dba": "St. Canapa",
    "total": 5721.24,
    "adultUse": 5721.24,
    "medical": 0.0,
    "city": "Santa Teresa",
    "address": "5305 McNutt Road"
  },
  {
    "month": "2026-08",
    "licensee": "STATELINE CANNABIS NM LLC- STEPHANIE RETAIL",
    "dba": "Stateline Cannabis",
    "total": 43099.79,
    "adultUse": 41312.63,
    "medical": 1787.16,
    "city": "Chaparral",
    "address": "101 Stephanie"
  },
  {
    "month": "2026-08",
    "licensee": "NEWBERRY FARMS LLC - MCNUTT RD. RETAIL",
    "dba": "Sun City Grow Stand",
    "total": 10117.96,
    "adultUse": 9346.43,
    "medical": 771.53,
    "city": "Sunland Park",
    "address": "1845 McNutt Rd"
  },
  {
    "month": "2026-08",
    "licensee": "SUNSHINE ESSENTIALS/ANAPRA RD RETAIL",
    "dba": "Sunshine Essentials",
    "total": 3604.86,
    "adultUse": 3155.06,
    "medical": 449.8,
    "city": "Sunland Park",
    "address": "267 Anapra Rd"
  },
  {
    "month": "2026-08",
    "licensee": "TOKE IT UP DISPENSARY AND LOUNGE LLC- FUTURITY DRIVE RETAIL",
    "dba": "Toke It Up",
    "total": 23147.91,
    "adultUse": 20927.83,
    "medical": 2220.08,
    "city": "Sunland Park",
    "address": "1999 Futurity Drive"
  },
  {
    "month": "2026-08",
    "licensee": "CHADCOR HOLDINGS NM- RETAIL",
    "dba": "Top Crop",
    "total": 242912.33,
    "adultUse": 233329.62,
    "medical": 9582.71,
    "city": "Sunland Park",
    "address": "1621 Appaloosa Dr"
  },
  {
    "month": "2026-08",
    "licensee": "TOP OF THE 8TH LLC - ANTHONY DRIVE RETAIL",
    "dba": "Top of the Eighth (401 Anthony Dr)",
    "total": 62540.68,
    "adultUse": 51669.04,
    "medical": 10871.64,
    "city": "Anthony",
    "address": "401 Anthony Dr Ste B"
  },
  {
    "month": "2026-08",
    "licensee": "NEW MEXICO TOP ORGANICS ULTRA HEALTH INC  SUNLAND PARK RETAIL",
    "dba": "Ultra Health",
    "total": 24473.88,
    "adultUse": 19885.81,
    "medical": 4588.07,
    "city": "Sunland Park",
    "address": "1155 McNutt Road"
  },
  {
    "month": "2026-08",
    "licensee": "URBAN WELLNESS - APPALOOSA DR RETAILER",
    "dba": "Urban Wellness",
    "total": 101165.77,
    "adultUse": 93786.01,
    "medical": 7379.76,
    "city": "Sunland Park",
    "address": "1500 Appaloosa Dr Bldg A Ste 140"
  },
  {
    "month": "2026-09",
    "licensee": "APOGEE THERAPEUTICS LLC - 1769 VICTORY LN",
    "dba": "Apogee",
    "total": 37504.94,
    "adultUse": 36239.63,
    "medical": 1265.31,
    "city": "Sunland Park",
    "address": "1769 VICTORY LN"
  },
  {
    "month": "2026-09",
    "licensee": "AREA 54 DISPENSARY LLC - 764 ANGELINA BLVD SUITE E",
    "dba": "Area 54",
    "total": 33579.12,
    "adultUse": 29489.08,
    "medical": 4090.04,
    "city": "Chaparral",
    "address": "764 ANGELINA BLVD SUITE E"
  },
  {
    "month": "2026-09",
    "licensee": "ASTRO BUDS LLC - 308 MCCOMBS RD SPACE 2",
    "dba": "Astro Buds Dispensary",
    "total": 87105.48,
    "adultUse": 83095.18,
    "medical": 4010.3,
    "city": "Chaparral",
    "address": "308 MCCOMBS RD SPACE 2"
  },
  {
    "month": "2026-09",
    "licensee": "ASTRO BUDS LLC - 1650 APPALOOSA DRIVE",
    "dba": "Astro Buds Dispensary & Lounge",
    "total": 194968.31,
    "adultUse": 184116.11,
    "medical": 10852.2,
    "city": "Sunland Park",
    "address": "1650 APPALOOSA DRIVE"
  },
  {
    "month": "2026-09",
    "licensee": "DIABLO BUDS GROW 1, L.L.C - 1925 APPALOOSA SUITE 6",
    "dba": "Black Sheep",
    "total": 2585.97,
    "adultUse": 2546.97,
    "medical": 39.0,
    "city": "Sunland Park",
    "address": "1925 APPALOOSA SUITE 6"
  },
  {
    "month": "2026-09",
    "licensee": "HEAVENLY SCENT, LLC - 138 ANTHONY DR.",
    "dba": "Calidad Cannabis",
    "total": 29354.54,
    "adultUse": 27528.03,
    "medical": 1826.51,
    "city": "Anthony",
    "address": "138 ANTHONY DR."
  },
  {
    "month": "2026-09",
    "licensee": "BLUE WHALE SUNLAND - 1500 APPALOOSA ST SUITE B",
    "dba": "Cookies",
    "total": 462350.58,
    "adultUse": 431019.93,
    "medical": 31330.65,
    "city": "Sunland Park",
    "address": "1500 APPALOOSA ST SUITE B"
  },
  {
    "month": "2026-09",
    "licensee": "COUTH FARMS LLC - 132 ANTHONY DR",
    "dba": "Couth",
    "total": 10648.6,
    "adultUse": 9574.97,
    "medical": 1073.63,
    "city": "Anthony",
    "address": "132 ANTHONY DR"
  },
  {
    "month": "2026-09",
    "licensee": "CHADCOR HOLDINGS NM, LLC - 1615 APPALOOSA DR",
    "dba": "Dark Matter",
    "total": 650216.62,
    "adultUse": 632752.33,
    "medical": 17464.29,
    "city": "Sunland Park",
    "address": "1615 APPALOOSA DR"
  },
  {
    "month": "2026-09",
    "licensee": "DISPENSARY NEAR ME SUNLAND PARK LLC - 1290 MCNUTT RD",
    "dba": "Dispensary Near Me",
    "total": 46102.16,
    "adultUse": 43247.15,
    "medical": 2855.01,
    "city": "Sunland Park",
    "address": "1290 MCNUTT RD"
  },
  {
    "month": "2026-09",
    "licensee": "DISTRICT 2, LLC - 1245 RILEY WAY",
    "dba": "District 2",
    "total": 6230.11,
    "adultUse": 5814.35,
    "medical": 415.76,
    "city": "Chaparral",
    "address": "1245 RILEY WAY"
  },
  {
    "month": "2026-09",
    "licensee": "NEBRO 2 LLC - 1999 FUTURITY DR",
    "dba": "Elevation 3789",
    "total": 56123.41,
    "adultUse": 54938.7,
    "medical": 1184.71,
    "city": "Sunland Park",
    "address": "1999 FUTURITY DR"
  },
  {
    "month": "2026-09",
    "licensee": "J AND J LOAN COMPANY - 1144 MCNUTT",
    "dba": "Empire Garden",
    "total": 22664.04,
    "adultUse": 22053.03,
    "medical": 611.01,
    "city": "Sunland Park",
    "address": "1144 MCNUTT"
  },
  {
    "month": "2026-09",
    "licensee": "VIREO HEALTH OF LAS CRUCES LLC - 1580 APPALOOSA DR., SUITE 320",
    "dba": "Everest",
    "total": 23025.48,
    "adultUse": 22125.1,
    "medical": 900.38,
    "city": "Sunland Park",
    "address": "1580 APPALOOSA DR., SUITE 320"
  },
  {
    "month": "2026-09",
    "licensee": "VIREO HEALTH OF SANTA FE LLC - 1541 APPALOOSA DR., UNIT 2",
    "dba": "Everyday Weed",
    "total": 121482.38,
    "adultUse": 115955.83,
    "medical": 5526.55,
    "city": "Sunland Park",
    "address": "1541 APPALOOSA DR., UNIT 2"
  },
  {
    "month": "2026-09",
    "licensee": "FIELDS OF DREAMS - 159 SUNLAND PARK",
    "dba": "Field of Dreams",
    "total": 795027.17,
    "adultUse": 786872.39,
    "medical": 8154.78,
    "city": "Sunland Park",
    "address": "159 SUNLAND PARK"
  },
  {
    "month": "2026-09",
    "licensee": "GARDEN OF DREAMS CANNABIS LLC - 5300 MCNUTT RD, SUITE 12",
    "dba": "Garden of Dreams",
    "total": 29027.77,
    "adultUse": 25212.48,
    "medical": 3815.29,
    "city": "Santa Teresa",
    "address": "5300 MCNUTT RD, SUITE 12"
  },
  {
    "month": "2026-09",
    "licensee": "GREEN THERAPY DISPENSARY, LLC - 460 S COUNTY LINE DR STE F",
    "dba": "Green Therapy",
    "total": 217320.81,
    "adultUse": 204999.47,
    "medical": 12321.34,
    "city": "Chaparral",
    "address": "460 S COUNTY LINE DR STE F"
  },
  {
    "month": "2026-09",
    "licensee": "NUVES, LLC - 101 MAGUEY CT. SUITE 4",
    "dba": "Greens",
    "total": 10552.82,
    "adultUse": 10471.76,
    "medical": 81.06,
    "city": "Sunland Park",
    "address": "101 MAGUEY CT. SUITE 4"
  },
  {
    "month": "2026-09",
    "licensee": "GROTH INDUSTRIES LLC - 140 SCHNEBERGER",
    "dba": "Groth",
    "total": 20351.6,
    "adultUse": 19253.7,
    "medical": 1097.9,
    "city": "Chaparral",
    "address": "140 SCHNEBERGER"
  },
  {
    "month": "2026-09",
    "licensee": "HI LIFE DISPENSARY LLC - 5620 MCNUTT",
    "dba": "Hi Life",
    "total": 7838.55,
    "adultUse": 5836.96,
    "medical": 2001.59,
    "city": "Santa Teresa",
    "address": "5620 MCNUTT"
  },
  {
    "month": "2026-09",
    "licensee": "STATELINE CANNABIS NM LLC - 100 ARCH ANGEL WAY",
    "dba": "High Valley Cannabis",
    "total": 186686.77,
    "adultUse": 185618.66,
    "medical": 1068.11,
    "city": "Chaparral",
    "address": "100 ARCH ANGEL WAY"
  },
  {
    "month": "2026-09",
    "licensee": "ELEVATED SOCIETY LLC - 1920 APPALOOSA DR",
    "dba": "Hii Experience",
    "total": 29056.53,
    "adultUse": 28694.25,
    "medical": 362.28,
    "city": "Sunland Park",
    "address": "1920 APPALOOSA DR"
  },
  {
    "month": "2026-09",
    "licensee": "HOUSE OF FLOWERS ON THE BORDER LLC - 1042 STATE LINE DRIVE",
    "dba": "House of Flowers",
    "total": 112725.85,
    "adultUse": 108952.37,
    "medical": 3773.48,
    "city": "Chaparral",
    "address": "1042 STATE LINE DRIVE"
  },
  {
    "month": "2026-09",
    "licensee": "SUNLAND MCNUTT GROUP LLC - 1051 MCNUTT ROAD",
    "dba": "Mango Cannabis",
    "total": 961336.23,
    "adultUse": 925609.38,
    "medical": 35726.85,
    "city": "Sunland Park",
    "address": "1051 MCNUTT ROAD"
  },
  {
    "month": "2026-09",
    "licensee": "MCMC LLC - 103 MILLER STREET",
    "dba": "Milla Cero",
    "total": 19833.29,
    "adultUse": 17703.44,
    "medical": 2129.85,
    "city": "Anthony",
    "address": "103 MILLER STREET"
  },
  {
    "month": "2026-09",
    "licensee": "NRG LYFT - 875 MCNUTT ROAD",
    "dba": "NRG LYFT",
    "total": 9001.86,
    "adultUse": 8907.86,
    "medical": 94.0,
    "city": "Sunland Park",
    "address": "875 MCNUTT ROAD"
  },
  {
    "month": "2026-09",
    "licensee": "OBI WAN CANNABIS LLC - 2167 MCNUTT RD",
    "dba": "Obi Wan Cannabis",
    "total": 12538.89,
    "adultUse": 12512.89,
    "medical": 26.0,
    "city": "Sunland Park",
    "address": "2167 MCNUTT RD"
  },
  {
    "month": "2026-09",
    "licensee": "OLD GOD'S CANNABIS INC - 1541 APPALOOSA UNIT 7",
    "dba": "Old Gods",
    "total": 87285.36,
    "adultUse": 85944.45,
    "medical": 1340.91,
    "city": "Sunland Park",
    "address": "1541 APPALOOSA UNIT 7"
  },
  {
    "month": "2026-09",
    "licensee": "PROHIBITION 37 - 871 MCNUTT RD",
    "dba": "Prohibition 37",
    "total": 91445.63,
    "adultUse": 81568.03,
    "medical": 9877.6,
    "city": "Sunland Park",
    "address": "871 MCNUTT RD"
  },
  {
    "month": "2026-09",
    "licensee": "PSM LEGACY LLC - 170 MCCOMBS DR",
    "dba": "PSM Legacy",
    "total": 18567.63,
    "adultUse": 17825.35,
    "medical": 742.28,
    "city": "Chaparral",
    "address": "170 MCCOMBS DR"
  },
  {
    "month": "2026-09",
    "licensee": "FRESHIES LLC - 5323 MC NUTT RD",
    "dba": "Public Affair",
    "total": 43195.32,
    "adultUse": 39589.8,
    "medical": 3605.52,
    "city": "Santa Teresa",
    "address": "5323 MC NUTT RD"
  },
  {
    "month": "2026-09",
    "licensee": "PURLIFE HOLDINGS LLC - 900 COUNTRY CLUB RD",
    "dba": "PurLife",
    "total": 9.0,
    "adultUse": 9.0,
    "medical": 0.0,
    "city": "Santa Teresa",
    "address": "900 COUNTRY CLUB RD"
  },
  {
    "month": "2026-09",
    "licensee": "RR HEMPIRE LLC - 100 MC COMBS",
    "dba": "Richy Rich",
    "total": 23287.99,
    "adultUse": 22936.79,
    "medical": 351.2,
    "city": "Chaparral",
    "address": "100 MC COMBS"
  },
  {
    "month": "2026-09",
    "licensee": "RMC NM, INC. - 816 ANTHONY DRIVE",
    "dba": "Rocky Mountain Cannabis",
    "total": 49479.6,
    "adultUse": 42475.88,
    "medical": 7003.72,
    "city": "Anthony",
    "address": "816 ANTHONY DRIVE"
  },
  {
    "month": "2026-09",
    "licensee": "SCORE 420 - 2355 MCNUTT ROAD",
    "dba": "Score 420",
    "total": 23050.75,
    "adultUse": 21409.75,
    "medical": 1641.0,
    "city": "Sunland Park",
    "address": "2355 MCNUTT ROAD"
  },
  {
    "month": "2026-09",
    "licensee": "SCORE 420 - 1925 APPALOOSA DR",
    "dba": "Score 420 Appaloosa",
    "total": 12814.42,
    "adultUse": 12252.37,
    "medical": 562.05,
    "city": "Sunland Park",
    "address": "1925 APPALOOSA DR"
  },
  {
    "month": "2026-09",
    "licensee": "LEAFORO LLC - 5305 MCNUTT ROAD",
    "dba": "St. Canapa",
    "total": 4677.88,
    "adultUse": 4677.88,
    "medical": 0.0,
    "city": "Santa Teresa",
    "address": "5305 MCNUTT ROAD"
  },
  {
    "month": "2026-09",
    "licensee": "STATELINE CANNABIS NM LLC - 101 STEPHANIE",
    "dba": "Stateline Cannabis",
    "total": 19178.85,
    "adultUse": 19054.15,
    "medical": 124.7,
    "city": "Chaparral",
    "address": "101 STEPHANIE"
  },
  {
    "month": "2026-09",
    "licensee": "NEWBERRY FARMS, LLC - 1845 MCNUTT RD",
    "dba": "Sun City Grow Stand",
    "total": 4829.52,
    "adultUse": 4645.91,
    "medical": 183.61,
    "city": "Sunland Park",
    "address": "1845 MCNUTT RD"
  },
  {
    "month": "2026-09",
    "licensee": "SUNSHINE ESSENTIALS - 267 ANAPRA RD",
    "dba": "Sunshine Essentials",
    "total": 1834.97,
    "adultUse": 1413.67,
    "medical": 421.3,
    "city": "Sunland Park",
    "address": "267 ANAPRA RD"
  },
  {
    "month": "2026-09",
    "licensee": "TOKE IT UP DISPENSARY AND LOUNGE LLC - 1999 FUTURITY DRIVE",
    "dba": "Toke It Up",
    "total": 1927.29,
    "adultUse": 1815.83,
    "medical": 111.46,
    "city": "Sunland Park",
    "address": "1999 FUTURITY DRIVE"
  },
  {
    "month": "2026-09",
    "licensee": "CHADCOR HOLDINGS NM, LLC - 1621 APPALOOSA DR",
    "dba": "Top Crop",
    "total": 209053.2,
    "adultUse": 203285.82,
    "medical": 5767.38,
    "city": "Sunland Park",
    "address": "1621 APPALOOSA DR"
  },
  {
    "month": "2026-09",
    "licensee": "TOP OF THE 8TH LLC - 401 ANTHONY DR STE B",
    "dba": "Top of the Eighth (401 Anthony Dr)",
    "total": 30871.95,
    "adultUse": 26356.02,
    "medical": 4515.93,
    "city": "Anthony",
    "address": "401 ANTHONY DR STE B"
  },
  {
    "month": "2026-09",
    "licensee": "TWISTED CANNABIS - 1979 VICTORY DR STE 9",
    "dba": "Twisted Cannabis",
    "total": 9799.46,
    "adultUse": 9770.96,
    "medical": 28.5,
    "city": "Sunland Park",
    "address": "1979 VICTORY DR STE 9"
  },
  {
    "month": "2026-09",
    "licensee": "NEW MEXICO TOP ORGANICS ULTRA HEALTH INC - 1155 MCNUTT BUILDING II SUITE 106 & 107",
    "dba": "Ultra Health",
    "total": 23024.35,
    "adultUse": 19285.36,
    "medical": 3738.99,
    "city": "Sunland Park",
    "address": "1155 MCNUTT BUILDING II SUITE 106 & 107"
  },
  {
    "month": "2026-09",
    "licensee": "URBAN WELLNESS - 1500 APPALOOSA DR. BUILDING A, STE 140",
    "dba": "Urban Wellness",
    "total": 117144.85,
    "adultUse": 110503.23,
    "medical": 6641.62,
    "city": "Sunland Park",
    "address": "1500 APPALOOSA DR. BUILDING A, STE 140"
  },
  {
    "month": "2026-09",
    "licensee": "WAX HOUSE LLC - 1165 MCNUTT ROAD SUITE C4",
    "dba": "Wax House",
    "total": 1607.13,
    "adultUse": 1420.07,
    "medical": 187.06,
    "city": "Sunland Park",
    "address": "1165 MCNUTT ROAD SUITE C4"
  },
  {
    "month": "2026-10",
    "licensee": "APOGEE THERAPEUTICS LLC - 1769 VICTORY LN",
    "dba": "Apogee",
    "total": 48024.22,
    "adultUse": 46343.33,
    "medical": 1680.89,
    "city": "Sunland Park",
    "address": "1769 VICTORY LN"
  },
  {
    "month": "2026-10",
    "licensee": "AREA 54 DISPENSARY LLC - 764 ANGELINA BLVD SUITE E",
    "dba": "Area 54",
    "total": 37504.29,
    "adultUse": 34338.94,
    "medical": 3165.35,
    "city": "Chaparral",
    "address": "764 ANGELINA BLVD SUITE E"
  },
  {
    "month": "2026-10",
    "licensee": "ASTRO BUDS LLC - 308 MCCOMBS RD SPACE 2",
    "dba": "Astro Buds Dispensary",
    "total": 98316.91,
    "adultUse": 94498.72,
    "medical": 3818.19,
    "city": "Chaparral",
    "address": "308 MCCOMBS RD SPACE 2"
  },
  {
    "month": "2026-10",
    "licensee": "ASTRO BUDS LLC - 1650 APPALOOSA DRIVE",
    "dba": "Astro Buds Dispensary & Lounge",
    "total": 207421.76,
    "adultUse": 195282.0,
    "medical": 12139.76,
    "city": "Sunland Park",
    "address": "1650 APPALOOSA DRIVE"
  },
  {
    "month": "2026-10",
    "licensee": "DIABLO BUDS GROW 1, L.L.C - 1925 APPALOOSA SUITE 6",
    "dba": "Black Sheep",
    "total": 5120.57,
    "adultUse": 5039.57,
    "medical": 81.0,
    "city": "Sunland Park",
    "address": "1925 APPALOOSA SUITE 6"
  },
  {
    "month": "2026-10",
    "licensee": "HEAVENLY SCENT, LLC - 138 ANTHONY DR.",
    "dba": "Calidad Cannabis",
    "total": 42368.82,
    "adultUse": 38943.8,
    "medical": 3425.02,
    "city": "Anthony",
    "address": "138 ANTHONY DR."
  },
  {
    "month": "2026-10",
    "licensee": "BLUE WHALE SUNLAND - 1500 APPALOOSA ST SUITE B",
    "dba": "Cookies",
    "total": 522738.22,
    "adultUse": 489593.37,
    "medical": 33144.85,
    "city": "Sunland Park",
    "address": "1500 APPALOOSA ST SUITE B"
  },
  {
    "month": "2026-10",
    "licensee": "COUTH FARMS LLC - 132 ANTHONY DR",
    "dba": "Couth",
    "total": 19422.8,
    "adultUse": 18152.82,
    "medical": 1269.98,
    "city": "Anthony",
    "address": "132 ANTHONY DR"
  },
  {
    "month": "2026-10",
    "licensee": "CHADCOR HOLDINGS NM, LLC - 1615 APPALOOSA DR",
    "dba": "Dark Matter",
    "total": 744377.12,
    "adultUse": 720706.24,
    "medical": 23670.88,
    "city": "Sunland Park",
    "address": "1615 APPALOOSA DR"
  },
  {
    "month": "2026-10",
    "licensee": "DISPENSARY NEAR ME SUNLAND PARK LLC - 1290 MCNUTT RD",
    "dba": "Dispensary Near Me",
    "total": 71798.06,
    "adultUse": 67878.36,
    "medical": 3919.7,
    "city": "Sunland Park",
    "address": "1290 MCNUTT RD"
  },
  {
    "month": "2026-10",
    "licensee": "DISTRICT 2, LLC - 1245 RILEY WAY",
    "dba": "District 2",
    "total": 17768.24,
    "adultUse": 15706.63,
    "medical": 2061.61,
    "city": "Chaparral",
    "address": "1245 RILEY WAY"
  },
  {
    "month": "2026-10",
    "licensee": "NEBRO 2 LLC - 1999 FUTURITY DR",
    "dba": "Elevation 3789",
    "total": 48288.16,
    "adultUse": 47341.81,
    "medical": 946.35,
    "city": "Sunland Park",
    "address": "1999 FUTURITY DR"
  },
  {
    "month": "2026-10",
    "licensee": "J AND J LOAN COMPANY - 1144 MCNUTT",
    "dba": "Empire Garden",
    "total": 30445.38,
    "adultUse": 30149.58,
    "medical": 295.8,
    "city": "Sunland Park",
    "address": "1144 MCNUTT"
  },
  {
    "month": "2026-10",
    "licensee": "VIREO HEALTH OF SANTA FE LLC - 1541 APPALOOSA DR., UNIT 2",
    "dba": "Everyday Weed",
    "total": 151196.95,
    "adultUse": 145756.63,
    "medical": 5440.32,
    "city": "Sunland Park",
    "address": "1541 APPALOOSA DR., UNIT 2"
  },
  {
    "month": "2026-10",
    "licensee": "FIELDS OF DREAMS - 159 SUNLAND PARK",
    "dba": "Field of Dreams",
    "total": 1167999.9,
    "adultUse": 1156476.11,
    "medical": 11523.79,
    "city": "Sunland Park",
    "address": "159 SUNLAND PARK"
  },
  {
    "month": "2026-10",
    "licensee": "GARDEN OF DREAMS CANNABIS LLC - 5300 MCNUTT RD, SUITE 12",
    "dba": "Garden of Dreams",
    "total": 37689.06,
    "adultUse": 34570.47,
    "medical": 3118.59,
    "city": "Santa Teresa",
    "address": "5300 MCNUTT RD, SUITE 12"
  },
  {
    "month": "2026-10",
    "licensee": "GREEN THERAPY DISPENSARY, LLC - 460 S COUNTY LINE DR STE F",
    "dba": "Green Therapy",
    "total": 204223.17,
    "adultUse": 193144.63,
    "medical": 11078.54,
    "city": "Chaparral",
    "address": "460 S COUNTY LINE DR STE F"
  },
  {
    "month": "2026-10",
    "licensee": "NUVES, LLC - 101 MAGUEY CT. SUITE 4",
    "dba": "Greens",
    "total": 14286.67,
    "adultUse": 14075.51,
    "medical": 211.16,
    "city": "Sunland Park",
    "address": "101 MAGUEY CT. SUITE 4"
  },
  {
    "month": "2026-10",
    "licensee": "GROTH INDUSTRIES LLC - 140 SCHNEBERGER",
    "dba": "Groth",
    "total": 39194.31,
    "adultUse": 36357.23,
    "medical": 2837.08,
    "city": "Chaparral",
    "address": "140 SCHNEBERGER"
  },
  {
    "month": "2026-10",
    "licensee": "HI LIFE DISPENSARY LLC - 5620 MCNUTT",
    "dba": "Hi Life",
    "total": 134.4,
    "adultUse": 134.4,
    "medical": 0.0,
    "city": "Santa Teresa",
    "address": "5620 MCNUTT"
  },
  {
    "month": "2026-10",
    "licensee": "STATELINE CANNABIS NM LLC - 100 ARCH ANGEL WAY",
    "dba": "High Valley Cannabis",
    "total": 191278.28,
    "adultUse": 188536.93,
    "medical": 2741.35,
    "city": "Chaparral",
    "address": "100 ARCH ANGEL WAY"
  },
  {
    "month": "2026-10",
    "licensee": "ELEVATED SOCIETY LLC - 1920 APPALOOSA DR",
    "dba": "Hii Experience",
    "total": 33950.38,
    "adultUse": 32825.21,
    "medical": 1125.17,
    "city": "Sunland Park",
    "address": "1920 APPALOOSA DR"
  },
  {
    "month": "2026-10",
    "licensee": "HOUSE OF FLOWERS ON THE BORDER LLC - 1042 STATE LINE DRIVE",
    "dba": "House of Flowers",
    "total": 125673.91,
    "adultUse": 120720.32,
    "medical": 4953.59,
    "city": "Chaparral",
    "address": "1042 STATE LINE DRIVE"
  },
  {
    "month": "2026-10",
    "licensee": "SUNLAND MCNUTT GROUP LLC - 1051 MCNUTT ROAD",
    "dba": "Mango Cannabis",
    "total": 969960.86,
    "adultUse": 937841.81,
    "medical": 32119.05,
    "city": "Sunland Park",
    "address": "1051 MCNUTT ROAD"
  },
  {
    "month": "2026-10",
    "licensee": "MCMC LLC - 103 MILLER STREET",
    "dba": "Milla Cero",
    "total": 27876.57,
    "adultUse": 25473.89,
    "medical": 2402.68,
    "city": "Anthony",
    "address": "103 MILLER STREET"
  },
  {
    "month": "2026-10",
    "licensee": "NRG LYFT - 875 MCNUTT ROAD",
    "dba": "NRG LYFT",
    "total": 8465.2,
    "adultUse": 8432.8,
    "medical": 32.4,
    "city": "Sunland Park",
    "address": "875 MCNUTT ROAD"
  },
  {
    "month": "2026-10",
    "licensee": "OBI WAN CANNABIS LLC - 2167 MCNUTT RD",
    "dba": "Obi Wan Cannabis",
    "total": 24013.51,
    "adultUse": 23957.51,
    "medical": 56.0,
    "city": "Sunland Park",
    "address": "2167 MCNUTT RD"
  },
  {
    "month": "2026-10",
    "licensee": "OLD GOD'S CANNABIS INC - 1541 APPALOOSA UNIT 7",
    "dba": "Old Gods",
    "total": 102130.37,
    "adultUse": 101024.81,
    "medical": 1105.56,
    "city": "Sunland Park",
    "address": "1541 APPALOOSA UNIT 7"
  },
  {
    "month": "2026-10",
    "licensee": "PROHIBITION 37 - 871 MCNUTT RD",
    "dba": "Prohibition 37",
    "total": 88466.38,
    "adultUse": 80517.7,
    "medical": 7948.68,
    "city": "Sunland Park",
    "address": "871 MCNUTT RD"
  },
  {
    "month": "2026-10",
    "licensee": "PSM LEGACY LLC - 170 MCCOMBS DR",
    "dba": "PSM Legacy",
    "total": 15365.84,
    "adultUse": 15070.13,
    "medical": 295.71,
    "city": "Chaparral",
    "address": "170 MCCOMBS DR"
  },
  {
    "month": "2026-10",
    "licensee": "FRESHIES LLC - 5323 MC NUTT RD",
    "dba": "Public Affair",
    "total": 45729.37,
    "adultUse": 42071.54,
    "medical": 3657.83,
    "city": "Santa Teresa",
    "address": "5323 MC NUTT RD"
  },
  {
    "month": "2026-10",
    "licensee": "RR HEMPIRE LLC - 100 MC COMBS",
    "dba": "Richy Rich",
    "total": 37915.1,
    "adultUse": 37148.62,
    "medical": 766.48,
    "city": "Chaparral",
    "address": "100 MC COMBS"
  },
  {
    "month": "2026-10",
    "licensee": "RMC NM, INC. - 816 ANTHONY DRIVE",
    "dba": "Rocky Mountain Cannabis",
    "total": 1037.94,
    "adultUse": 600.35,
    "medical": 437.59,
    "city": "Anthony",
    "address": "816 ANTHONY DRIVE"
  },
  {
    "month": "2026-10",
    "licensee": "SCORE 420 - 2355 MCNUTT ROAD",
    "dba": "Score 420",
    "total": 25526.72,
    "adultUse": 24139.0,
    "medical": 1387.72,
    "city": "Sunland Park",
    "address": "2355 MCNUTT ROAD"
  },
  {
    "month": "2026-10",
    "licensee": "SCORE 420 - 1925 APPALOOSA DR",
    "dba": "Score 420 Appaloosa",
    "total": 13809.27,
    "adultUse": 13395.29,
    "medical": 413.98,
    "city": "Sunland Park",
    "address": "1925 APPALOOSA DR"
  },
  {
    "month": "2026-10",
    "licensee": "LEAFORO LLC - 5305 MCNUTT ROAD",
    "dba": "St. Canapa",
    "total": 3805.97,
    "adultUse": 3757.91,
    "medical": 48.06,
    "city": "Santa Teresa",
    "address": "5305 MCNUTT ROAD"
  },
  {
    "month": "2026-10",
    "licensee": "STATELINE CANNABIS NM LLC - 101 STEPHANIE",
    "dba": "Stateline Cannabis",
    "total": 40844.56,
    "adultUse": 40104.77,
    "medical": 739.79,
    "city": "Chaparral",
    "address": "101 STEPHANIE"
  },
  {
    "month": "2026-10",
    "licensee": "NEWBERRY FARMS, LLC - 1845 MCNUTT RD",
    "dba": "Sun City Grow Stand",
    "total": 9474.61,
    "adultUse": 8922.15,
    "medical": 552.46,
    "city": "Sunland Park",
    "address": "1845 MCNUTT RD"
  },
  {
    "month": "2026-10",
    "licensee": "SUNSHINE ESSENTIALS - 267 ANAPRA RD",
    "dba": "Sunshine Essentials",
    "total": 1680.86,
    "adultUse": 1289.98,
    "medical": 390.88,
    "city": "Sunland Park",
    "address": "267 ANAPRA RD"
  },
  {
    "month": "2026-10",
    "licensee": "CHADCOR HOLDINGS NM, LLC - 1621 APPALOOSA DR",
    "dba": "Top Crop",
    "total": 251503.63,
    "adultUse": 242326.48,
    "medical": 9177.15,
    "city": "Sunland Park",
    "address": "1621 APPALOOSA DR"
  },
  {
    "month": "2026-10",
    "licensee": "TOP OF THE 8TH LLC - 401 ANTHONY DR STE B",
    "dba": "Top of the Eighth (401 Anthony Dr)",
    "total": 68726.44,
    "adultUse": 58719.23,
    "medical": 10007.21,
    "city": "Anthony",
    "address": "401 ANTHONY DR STE B"
  },
  {
    "month": "2026-10",
    "licensee": "TWISTED CANNABIS - 1979 VICTORY DR STE 9",
    "dba": "Twisted Cannabis",
    "total": 14308.63,
    "adultUse": 14308.63,
    "medical": 0.0,
    "city": "Sunland Park",
    "address": "1979 VICTORY DR STE 9"
  },
  {
    "month": "2026-10",
    "licensee": "NEW MEXICO TOP ORGANICS ULTRA HEALTH INC - 1155 MCNUTT BUILDING II SUITE 106 & 107",
    "dba": "Ultra Health",
    "total": 21559.89,
    "adultUse": 17795.12,
    "medical": 3764.77,
    "city": "Sunland Park",
    "address": "1155 MCNUTT BUILDING II SUITE 106 & 107"
  },
  {
    "month": "2026-10",
    "licensee": "URBAN WELLNESS - 1500 APPALOOSA DR. BUILDING A, STE 140",
    "dba": "Urban Wellness",
    "total": 123493.23,
    "adultUse": 114874.91,
    "medical": 8618.32,
    "city": "Sunland Park",
    "address": "1500 APPALOOSA DR. BUILDING A, STE 140"
  },
  {
    "month": "2026-10",
    "licensee": "WAX HOUSE LLC - 1165 MCNUTT ROAD SUITE C4",
    "dba": "Wax House",
    "total": 15036.76,
    "adultUse": 14047.99,
    "medical": 988.77,
    "city": "Sunland Park",
    "address": "1165 MCNUTT ROAD SUITE C4"
  }
];
const salesTotalsByMonth = [
  {
    "month": "2025-01",
    "total": 6359113.16,
    "locations": 49
  },
  {
    "month": "2025-02",
    "total": 5850576.29,
    "locations": 49
  },
  {
    "month": "2025-03",
    "total": 6461263.11,
    "locations": 50
  },
  {
    "month": "2025-04",
    "total": 6621254.99,
    "locations": 48
  },
  {
    "month": "2025-05",
    "total": 6683773.59,
    "locations": 48
  },
  {
    "month": "2025-06",
    "total": 6332878.97,
    "locations": 45
  },
  {
    "month": "2025-07",
    "total": 6471860.59,
    "locations": 46
  },
  {
    "month": "2025-08",
    "total": 6632800.54,
    "locations": 44
  },
  {
    "month": "2025-09",
    "total": 6294957.08,
    "locations": 44
  },
  {
    "month": "2025-10",
    "total": 6731437.92,
    "locations": 43
  },
  {
    "month": "2025-11",
    "total": 6917295.38,
    "locations": 45
  },
  {
    "month": "2025-12",
    "total": 7222501.37,
    "locations": 46
  },
  {
    "month": "2026-01",
    "total": 6866559.26,
    "locations": 47
  },
  {
    "month": "2026-02",
    "total": 6562992.8,
    "locations": 48
  },
  {
    "month": "2026-03",
    "total": 7066631.51,
    "locations": 48
  },
  {
    "month": "2026-04",
    "total": 7394629.45,
    "locations": 46
  },
  {
    "month": "2026-05",
    "total": 7300815.46,
    "locations": 47
  },
  {
    "month": "2026-06",
    "total": 6885932.32,
    "locations": 47
  },
  {
    "month": "2026-07",
    "total": 7338513.66,
    "locations": 46
  },
  {
    "month": "2026-08",
    "total": 6754102.09,
    "locations": 45
  },
  {
    "month": "2026-09",
    "total": 4968325.03,
    "locations": 48
  },
  {
    "month": "2026-10",
    "total": 5769953.29,
    "locations": 45
  }
];
const brandTransitions = [
  {
    "month": "2026-09",
    "city": "Sunland Park",
    "from": "Round House Reserve",
    "to": "Wax House",
    "address": "1165 McNutt Rd"
  },
  {
    "month": "2026-06",
    "city": "Chaparral",
    "from": "Ganjika Gardens",
    "to": "District 2",
    "address": "1245 Riley Way"
  },
  {
    "month": "2026-06",
    "city": "Sunland Park",
    "from": "R Greenleaf",
    "to": "Everyday Weed",
    "address": "1541 Appaloosas Unit 1, 2, Crossing Offices"
  },
  {
    "month": "2025-07",
    "city": "Sunland Park",
    "from": "Pecos Valley Production",
    "to": "Score 420 Appaloosa",
    "address": "1925 Appaloosa Dr"
  }
];
