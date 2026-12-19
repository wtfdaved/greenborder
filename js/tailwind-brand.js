/* ═══════════════════════════════════════════════════════════════════
   The Green Border — shared Tailwind (Play CDN) theme
   One config for every page. Load it immediately AFTER the CDN script:

     <script src="https://cdn.tailwindcss.com"></script>
     <script src="/js/tailwind-brand.js"></script>

   The palette mirrors /css/brand.css (After Dark). Tailwind's stock
   warm/green families (green, teal, lime, amber, yellow) are remapped
   onto the two brand scales, mint and coral, so a stray
   `text-amber-400` in some page can't drift off-palette.

   Historic `emerald-*` / `gold-*` class names are kept — ~30 files use
   them — they now resolve to mint and coral.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  // After Dark. Standard light-to-dark scales (50 lightest, 900
  // darkest) because the pages' Tailwind classes were written that way:
  // `text-emerald-400` is a bright accent on a dark ground.
  var green = {
    50: '#ecfff6',
    100: '#d3fcec',
    200: '#a6f5d5',
    300: '#8df3cb',
    400: '#7ef0c0', // BRAND mint
    500: '#5fe0aa',
    600: '#3fbf8a',
    700: '#2e8f6e',
    800: '#1f5c49',
    900: '#163b34',
  };

  var coral = {
    50: '#fff1ec',
    100: '#ffe2da',
    200: '#ffc9bb',
    300: '#ffb09c',
    400: '#ff8e72', // BRAND coral (the star on the mountain)
    500: '#f57656',
    600: '#d95c3e',
    700: '#b44a31',
    800: '#8a3826',
    900: '#5e271b',
  };

  var config = {
    theme: {
      extend: {
        colors: {
          brand: green,
          sand: coral,
          coral: coral,
          emerald: green,
          green: green,
          teal: green,
          lime: green,
          gold: coral,
          amber: coral,
          yellow: coral,
          // Decorative families the pages picked up along the way. They
          // carry no meaning, so they fold into the two brand hues.
          // (rose/red stay stock — they encode decline and destructive
          // actions, which must not read as brand decoration.)
          blue: green,
          sky: green,
          cyan: green,
          indigo: coral,
          violet: coral,
          purple: coral,
          charcoal: {
            900: '#0b0d26',
            800: '#0f1130',
            700: '#171a44',
            600: '#20245a',
            500: '#2a2f6e',
          },
        },
        fontFamily: {
          sans: ['Instrument Sans', 'system-ui', 'sans-serif'],
          display: ['Big Shoulders Display', 'Arial Narrow', 'Impact', 'sans-serif'],
        },
        backgroundImage: {
          'hero-grid':
            "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%237ef0c0' fill-opacity='0.04'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
        },
        animation: {
          'fade-up': 'fadeUp 0.6s ease-out forwards',
          'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        },
        keyframes: {
          fadeUp: {
            '0%': { opacity: '0', transform: 'translateY(24px)' },
            '100%': { opacity: '1', transform: 'translateY(0)' },
          },
        },
      },
    },
  };

  // Browser first: a page that happens to define a global `module`
  // (some UMD bundles do) must still get its Tailwind theme.
  // Tolerate the CDN failing to load too — the page then renders with
  // its own stylesheet instead of throwing on an undefined global.
  if (typeof window !== 'undefined' && window.document) {
    window.tailwind = window.tailwind || {};
    window.tailwind.config = config;
    return;
  }

  // Node (tailwind.config.js / build:css) reads the same object, so the
  // CDN theme and the built stylesheet can never drift apart.
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = config;
  }
})();
