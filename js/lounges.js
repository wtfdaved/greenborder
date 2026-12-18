/* Consumption lounge hub (/consumption-lounges.html and the Spanish
   /es/salones-de-consumo.html).
   The lounge cards are written into the page so search engines see them.
   This only moves shops on the paid sponsor package (window.TGB_SPONSORS,
   data/sponsors.js) to the top of the list and adds a Sponsor badge. */
(function () {
  if (typeof document === 'undefined') return;
  const sponsors = new Set(window.TGB_SPONSORS || []);
  if (!sponsors.size) return;
  const list = document.getElementById('lounge-list');
  if (!list) return;
  const cards = Array.from(list.querySelectorAll('[data-shop]')).filter((c) => sponsors.has(c.dataset.shop));
  cards.reverse().forEach((card) => {
    card.classList.add('is-sponsor');
    const shop = card.querySelector('.tl-deal-shop');
    if (shop && !card.querySelector('.tl-badge-sponsor')) {
      const b = document.createElement('span');
      b.className = 'tl-badge tl-badge-sponsor';
      b.textContent = document.documentElement.lang === 'es' ? 'Patrocinador' : 'Sponsor';
      shop.appendChild(b);
    }
    list.prepend(card);
  });
})();
