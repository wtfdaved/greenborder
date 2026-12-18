/* ═══════════════════════════════════════════════════════════════════
   "How much can I buy?" — /how-much-can-i-buy.html

   Every figure below was checked against the state's own pages on
   Dec 18, 2026. Change them only from those pages, and update
   tools/check-tools-data.mjs in the same commit (it holds the same
   figures so a stray edit fails `npm test`).

   Limits — NM Regulation and Licensing Department, Cannabis Control
   Division FAQ (https://www.rld.nm.gov/cannabis/cannabis-in-new-mexico/faqs/):
   adults 21+ may buy and carry up to 2 ounces of cannabis, 16 grams of
   cannabis extract and 800 milligrams of edible cannabis at one time.

   Excise tax — NM Taxation and Revenue Department, "Cannabis Excise
   Tax: Businesses" (https://www.tax.newmexico.gov/businesses/?p=9137):
   14% of the price from July 1, 2026, 15% from July 1, 2027. Medical
   cannabis sales are exempt.

   Left out on purpose: the local gross receipts tax. It differs by town
   and changes each January and July, and we could not confirm every
   town's current rate from a state schedule, so the page says it is
   added at the register instead of guessing a number. Medical patient
   limits are also left out; the page links to the state instead.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const RULES = {
    checked: '2026-12-18',
    limits: { flowerOz: 2, concentrateG: 16, ediblesMg: 800 },
    gramsPerOunce: 28.3495,
    exciseRates: [
      { from: '2026-07-01', rate: 0.14 },
      { from: '2027-07-01', rate: 0.15 },
    ],
  };
  window.TGB_NM_RULES = RULES;
  if (typeof document === 'undefined') return;

  const $ = (id) => document.getElementById(id);

  // The Spanish page (/es/cuanto-puedo-comprar.html) runs this same
  // script; it reads <html lang> and takes its words from T.
  const ES = document.documentElement.lang === 'es';
  const T = ES
    ? {
        locale: 'es-MX',
        of: ' de ',
        names: { flower: 'cannabis', concentrate: 'extracto', edibles: 'comestibles' },
        and: ' y ',
        over: (w) => 'Eso pasa el límite de uso adulto en ' + w + '. Una tienda no debería venderlo en una sola visita, y llevarlo encima supera la cantidad legal.',
        within: 'Eso está dentro de los límites de uso adulto de Nuevo México.',
        medicalTax: 'Impuesto especial (las compras medicinales están exentas)',
        tax: (p) => 'Impuesto especial al cannabis (' + p + '%)',
        next: (p, d) => 'El impuesto especial sube a ' + p + '% el ' + d + '.',
      }
    : {
        locale: 'en-US',
        of: ' of ',
        names: { flower: 'flower', concentrate: 'concentrate', edibles: 'edibles' },
        and: ' and ',
        over: (w) => 'That’s over the adult-use limit for ' + w + '. A shop shouldn’t sell it in one visit, and carrying it is over the legal amount.',
        within: 'That’s within New Mexico’s adult-use limits.',
        medicalTax: 'Excise tax (medical purchases are exempt)',
        tax: (p) => 'Cannabis excise tax (' + p + '%)',
        next: (p, d) => 'The excise tax goes to ' + p + '% on ' + d + '.',
      };
  const todayIso = () => {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };
  const rateFor = (iso) => {
    let r = null;
    for (const x of RULES.exciseRates) if (iso >= x.from) r = x;
    return r;
  };
  const money = (n) => '$' + (Math.round(n * 100) / 100).toFixed(2);
  const num = (el) => {
    const v = parseFloat(String(el.value).replace(/[^\d.]/g, ''));
    return Number.isFinite(v) && v > 0 ? v : 0;
  };
  const fmt = (n, digits) => (Math.round(n * 10 ** digits) / 10 ** digits).toLocaleString(T.locale);

  const flowerEl = $('calc-flower');
  const flowerUnit = $('calc-flower-unit');
  const concEl = $('calc-conc');
  const edEl = $('calc-edibles');
  const priceEl = $('calc-price');
  const medicalEl = $('calc-medical');

  const flowerGrams = () => {
    const v = num(flowerEl);
    return flowerUnit.value === 'oz' ? v * RULES.gramsPerOunce : v;
  };

  function meter(key, used, max, label) {
    const pct = max ? (used / max) * 100 : 0;
    $('meter-' + key + '-val').textContent = label;
    const bar = $('meter-' + key + '-bar');
    bar.firstElementChild.style.width = Math.min(pct, 100) + '%';
    bar.classList.toggle('is-over', used > max + 1e-9);
    bar.setAttribute('aria-valuenow', String(Math.round(pct)));
    return used > max + 1e-9;
  }

  function render() {
    const medical = medicalEl.checked;
    const L = RULES.limits;
    const maxFlowerG = L.flowerOz * RULES.gramsPerOunce;
    const g = flowerGrams();

    $('calc-limits').hidden = medical;
    $('calc-medical-note').hidden = !medical;

    const over = [
      meter('flower', g, maxFlowerG, fmt(g, 1) + ' g' + T.of + fmt(maxFlowerG, 1) + ' g (2 oz)') && T.names.flower,
      meter('conc', num(concEl), L.concentrateG, fmt(num(concEl), 1) + ' g' + T.of + L.concentrateG + ' g') && T.names.concentrate,
      meter('edibles', num(edEl), L.ediblesMg, fmt(num(edEl), 0) + ' mg' + T.of + L.ediblesMg + ' mg THC') && T.names.edibles,
    ].filter(Boolean);

    const v = $('calc-verdict');
    if (!medical) {
      v.classList.toggle('is-over', over.length > 0);
      v.textContent = over.length
        ? T.over(over.join(T.and))
        : T.within;
    }

    const price = num(priceEl);
    const iso = todayIso();
    const r = rateFor(iso);
    const rate = medical ? 0 : r ? r.rate : 0;
    const excise = price * rate;
    $('calc-rate-label').textContent = medical
      ? T.medicalTax
      : T.tax(Math.round(rate * 100));
    $('calc-sub').textContent = money(price);
    $('calc-excise').textContent = money(excise);
    $('calc-total').textContent = money(price + excise);

    const next = RULES.exciseRates.find((x) => x.from > iso);
    $('calc-next').textContent =
      !medical && next
        ? T.next(Math.round(next.rate * 100),
            new Date(next.from + 'T12:00:00').toLocaleDateString(T.locale, { month: 'long', day: 'numeric', year: 'numeric' }))
        : '';
  }

  document.querySelectorAll('[data-add-flower]').forEach((b) =>
    b.addEventListener('click', () => {
      const add = parseFloat(b.dataset.addFlower);
      const cur = flowerGrams();
      flowerUnit.value = 'g';
      flowerEl.value = String(Math.round((cur + add) * 10) / 10);
      render();
    })
  );
  $('calc-reset').addEventListener('click', () => {
    [flowerEl, concEl, edEl, priceEl].forEach((el) => (el.value = ''));
    flowerUnit.value = 'g';
    render();
  });
  [flowerEl, flowerUnit, concEl, edEl, priceEl, medicalEl].forEach((el) => {
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  });

  render();
})();
