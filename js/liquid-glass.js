/* ═══════════════════════════════════════════════════════════════════
   The Green Border — Liquid Glass shared behaviors
   Scroll reveals, count-up stats, pointer specular, header state.
   Safe to include on every page; no dependencies.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── Scroll reveal ─────────────────────────────────────────────── */
  // Auto-tag top-level content blocks so individual pages need no markup edits.
  const REVEAL_SELECTORS = [
    'main > section',
    'main > div',
    '.city-section',
    '.kpi-card',
    '.chart-container',
    '.tgb-footer-card'
  ].join(', ');

  function initReveals() {
    if (reducedMotion || !('IntersectionObserver' in window)) return;

    const candidates = Array.from(document.querySelectorAll(REVEAL_SELECTORS))
      // Skip overlays/modals, hidden elements, and already-tagged blocks.
      .filter((el) => !el.classList.contains('lg-reveal') &&
        !el.closest('[id*="modal"], [id*="overlay"], .hidden'));

    if (!candidates.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      // threshold 0: tall sections (one-column mobile grids) may never have
      // 6% of their height inside a small viewport, which left them stuck at
      // opacity 0 — any visible pixel should reveal the block.
      { rootMargin: '0px 0px -8% 0px', threshold: 0 }
    );

    candidates.forEach((el, i) => {
      el.classList.add('lg-reveal');
      // Small stagger between siblings revealed in the same scroll burst.
      el.style.setProperty('--lg-delay', `${Math.min(i % 4, 3) * 0.07}s`);
      observer.observe(el);
    });

    // Anything already above the fold reveals immediately.
    requestAnimationFrame(() => {
      candidates.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.9) el.classList.add('is-visible');
      });
    });

    // Fail-safe: never leave content invisible if the observer misfires.
    setTimeout(() => {
      candidates.forEach((el) => el.classList.add('is-visible'));
    }, 1500);
  }

  /* ── Hand-authored reveals (`.reveal` → `.visible`) ─────────────── */
  // Four pages (the home page and the three hand-built dispensary
  // profiles) mark their own blocks with `.reveal` rather than relying
  // on the auto-tagging above. Each used to carry its own copy of an
  // observer built with `{ threshold: 0.12 }` and no fail-safe, which
  // has two failure modes that both end with content the reader never
  // sees: a block taller than the viewport may never reach 12% visible,
  // and any jump that skips past a block — an in-page anchor, a restored
  // scroll position, a reduced-motion instant scroll — can leave it
  // stranded at opacity 0 permanently. Measured on the home page, that
  // was up to 19 of 23 blocks, including the whole education section.
  //
  // This is the same mechanism as initReveals(), with the same
  // guarantees, owned once here instead of copy-pasted per page.
  function initMarkedReveals() {
    const marked = Array.from(document.querySelectorAll('.reveal'));
    if (!marked.length) return;

    // With motion suppressed there is nothing to animate; the content
    // simply is. Doing this first means a reduced-motion reader never
    // depends on an observer firing at all.
    if (reducedMotion || !('IntersectionObserver' in window)) {
      marked.forEach((el) => el.classList.add('visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      // threshold 0 + a rootMargin that reaches ahead of the viewport:
      // a block reveals as soon as any part of it is near, whatever its
      // height.
      { rootMargin: '120px 0px -5% 0px', threshold: 0 }
    );

    marked.forEach((el) => observer.observe(el));

    // Anything already on screen at load reveals without waiting.
    requestAnimationFrame(() => {
      marked.forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.95) {
          el.classList.add('visible');
        }
      });
    });

    // Fail-safe: content is never left invisible. A block the reader has
    // scrolled to has already revealed on its own well before this.
    setTimeout(() => marked.forEach((el) => el.classList.add('visible')), 2500);
  }

  /* ── Count-up numbers ──────────────────────────────────────────── */
  // Animates an element's numeric text from 0 to its value when it
  // scrolls into view. Preserves prefixes/suffixes like $, %, +, ★
  // and thousands separators. Usage: lgCountUp(el) after setting text.
  function animateValue(el) {
    const text = el.textContent.trim();
    const match = text.match(/^([^0-9]*)([\d,]+(?:\.\d+)?)(.*)$/);
    if (!match) return;

    const prefix = match[1];
    const suffix = match[3];
    const target = parseFloat(match[2].replace(/,/g, ''));
    if (!isFinite(target)) return;

    const decimals = (match[2].split('.')[1] || '').length;
    const useCommas = match[2].includes(',');
    const duration = 1100;
    const start = performance.now();

    function frame(now) {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      let value = (target * eased).toFixed(decimals);
      if (useCommas) value = Number(value).toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      });
      el.textContent = prefix + value + suffix;
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  const countQueue = new Set();
  let countObserver = null;

  function lgCountUp(el) {
    if (!el) return;
    if (reducedMotion || !('IntersectionObserver' in window)) return;
    if (countQueue.has(el)) return;
    countQueue.add(el);

    if (!countObserver) {
      countObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateValue(entry.target);
              countObserver.unobserve(entry.target);
              countQueue.delete(entry.target);
            }
          });
        },
        { threshold: 0.4 }
      );
    }
    countObserver.observe(el);
  }
  window.lgCountUp = lgCountUp;

  /* ── Pointer specular hotspot on glass cards ───────────────────── */
  function initSpecular() {
    if (reducedMotion || !window.matchMedia('(pointer: fine)').matches) return;

    document.addEventListener(
      'pointermove',
      (e) => {
        const card = e.target.closest && e.target.closest('.lg-sheen');
        if (!card) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
        card.style.setProperty('--my', `${((e.clientY - rect.top) / rect.height) * 100}%`);
      },
      { passive: true }
    );
  }

  /* ── Header scroll state (rAF-throttled) ───────────────────────── */
  function initHeaderState() {
    let ticking = false;
    function update() {
      document.body.classList.toggle('scrolled', window.scrollY > 100);
      ticking = false;
    }
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }

  /* ── Mobile chrome: bottom nav + back-to-top ───────────────────── */
  // One standardized thumb-reach bottom nav for every page. Replaces the
  // per-page hardcoded variants (which were missing on the dispensary
  // detail pages entirely). Hides on scroll-down, returns on scroll-up,
  // and is safe-area aware for notched phones.
  const NAV_ITEMS = [
    {
      href: '/', label: 'Home', match: ['/', '/index.html'],
      icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M3 12l9-9 9 9M5 10v10a1 1 0 001 1h4v-6h4v6h4a1 1 0 001-1V10"/>'
    },
    {
      // The directory lives on the homepage now. Home owns '/' as the
      // current page, so Shops claims only the store profile pages —
      // two items marked aria-current="page" would be a lie.
      href: '/#dispensaries', label: 'Shops',
      match: ['/astro-buds.html', '/old-gods.html', '/mango-cannabis.html'],
      icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>'
    },
    {
      href: '/data.html', label: 'Data', match: ['/data.html'],
      icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M3 3v16a2 2 0 002 2h16"/><path stroke-linecap="round" stroke-linejoin="round" d="M7 14l4-4 3 3 5-6"/>'
    },
    {
      href: '/news.html', label: 'News', match: ['/news.html'],
      icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"/>'
    },
    {
      href: '/#education', label: 'Learn', match: [],
      icon: '<path stroke-linecap="round" stroke-linejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>'
    }
  ];

  function initMobileChrome() {
    // Retire any legacy per-page nav markup so there is exactly one nav.
    document.querySelectorAll('.tgb-mobile-nav').forEach((el) => el.remove());

    const path = (location.pathname.replace(/\/+$/, '') || '/').toLowerCase();

    const nav = document.createElement('nav');
    nav.className = 'tgb-mobile-nav';
    nav.id = 'tgb-mobile-menu';
    nav.setAttribute('aria-label', 'Site navigation');
    nav.innerHTML = NAV_ITEMS.map((item) => {
      const active = item.match.includes(path);
      return (
        '<a href="' + item.href + '" class="tgb-nav-item' + (active ? ' active' : '') + '"' +
        (active ? ' aria-current="page"' : '') + '>' +
        '<span class="tgb-nav-icon"><svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24" aria-hidden="true">' +
        item.icon + '</svg></span><span>' + item.label + '</span></a>'
      );
    }).join('');
    document.body.appendChild(nav);

    // Back-to-top button on every page (long directory/data pages need it).
    let scrollBtn = document.getElementById('tgb-scroll-btn');
    if (!scrollBtn) {
      scrollBtn = document.createElement('button');
      scrollBtn.id = 'tgb-scroll-btn';
      scrollBtn.type = 'button';
      scrollBtn.setAttribute('aria-label', 'Back to top');
      scrollBtn.innerHTML = '<div id="tgb-scroll-arrow" aria-hidden="true"></div>';
      document.body.appendChild(scrollBtn);
    }
    scrollBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });

    // The dashboard has its own floating action button pinned to the same
    // corner at the same offset, so back-to-top landed exactly on top of
    // it and swallowed the tap. Flag the page and let CSS stack them.
    if (document.querySelector('#fab-container')) {
      document.body.classList.add('has-corner-fab');
    }

    // Hide nav on scroll-down, reveal on scroll-up / near page edges.
    let lastY = window.scrollY;
    let ticking = false;
    function update() {
      const y = window.scrollY;
      const delta = y - lastY;
      const nearBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 120;
      if (y < 80 || nearBottom || delta < -6) {
        nav.classList.remove('nav-hidden');
      } else if (delta > 6) {
        nav.classList.add('nav-hidden');
      }
      scrollBtn.classList.toggle('show', y > 500);
      lastY = y;
      ticking = false;
    }
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }

  /* ── Footer year ───────────────────────────────────────────────── */
  // The footer is generated from partials/footer.html into every page,
  // so the one line that fills its year belongs here rather than being
  // pasted into 28 inline scripts.
  function initFooterYear() {
    const el = document.getElementById('tgb-year');
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ── Cookie choices ────────────────────────────────────────────── */
  // Google Analytics starts with cookies off for visitors in the EEA, the
  // UK and Switzerland (Consent Mode defaults in the tracking block, see
  // tools/sync-tracking.mjs). This banner asks those visitors once, and the
  // footer's "Cookie choices" button reopens it for anyone. The answer is
  // kept in localStorage under "tgb-consent" and sent to Google as a
  // consent update. Timezone is only a hint for who to ask: Google itself
  // decides by region who starts with cookies off, so a wrong guess here
  // never turns cookies on without a yes.
  function initCookieChoices() {
    const KEY = 'tgb-consent';
    const es = (document.documentElement.lang || '').toLowerCase().startsWith('es');
    const T = es
      ? {
          title: 'Opciones de cookies',
          text: 'Usamos Google Analytics para contar visitas. En el Espacio Económico Europeo, el Reino Unido y Suiza solo guarda cookies si dices que sí; en otros lugares está activado a menos que lo rechaces aquí. No hay anuncios en este sitio.',
          more: 'Política de privacidad',
          yes: 'Aceptar cookies de análisis',
          no: 'Rechazar',
          region: 'Opciones de cookies',
        }
      : {
          title: 'Cookie choices',
          text: 'We use Google Analytics to count visits. In the European Economic Area, the UK and Switzerland it only sets cookies if you say yes; everywhere else it is on unless you turn it off here. There are no ads on this site.',
          more: 'Privacy Policy',
          yes: 'Accept analytics cookies',
          no: 'Decline',
          region: 'Cookie choices',
        };

    let saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}

    function apply(choice) {
      try { localStorage.setItem(KEY, choice); } catch (e) {}
      if (typeof window.gtag === 'function') window.gtag('consent', 'update', { analytics_storage: choice });
    }

    let banner = null;
    let opener = null;
    function close() {
      if (!banner) return;
      banner.hidden = true;
      if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
      opener = null;
    }
    function open(fromButton) {
      if (!banner) {
        banner = document.createElement('section');
        banner.className = 'tgb-cookie-banner';
        banner.setAttribute('role', 'region');
        banner.setAttribute('aria-label', T.region);
        banner.innerHTML =
          '<h2>' + T.title + '</h2>' +
          '<p>' + T.text + ' <a href="/privacy.html#cookies">' + T.more + '</a></p>' +
          '<div class="tgb-cookie-actions">' +
          '<button type="button" class="tgb-cookie-accept">' + T.yes + '</button>' +
          '<button type="button" class="tgb-cookie-decline">' + T.no + '</button>' +
          '</div>';
        banner.querySelector('.tgb-cookie-accept').addEventListener('click', () => { apply('granted'); close(); });
        banner.querySelector('.tgb-cookie-decline').addEventListener('click', () => { apply('denied'); close(); });
        banner.addEventListener('keydown', (e) => { if (e.key === 'Escape' && opener) close(); });
        document.body.appendChild(banner);
      }
      banner.hidden = false;
      if (fromButton) {
        opener = fromButton;
        banner.querySelector('.tgb-cookie-accept').focus({ preventScroll: true });
      }
    }

    document.querySelectorAll('[data-cookie-choices]').forEach((btn) =>
      btn.addEventListener('click', () => open(btn))
    );

    if (saved === 'granted' || saved === 'denied') return;
    let tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    const european = /^Europe\//.test(tz) || /^Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)$/.test(tz);
    if (european) open(null);
  }

  /* ── Boot ──────────────────────────────────────────────────────── */
  function boot() {
    initReveals();
    initMarkedReveals();
    initSpecular();
    initHeaderState();
    initMobileChrome();
    initAgeGateFocus();
    initFooterYear();
    initCookieChoices();

    // Static stat values opt in to count-up with a data attribute.
    document.querySelectorAll('[data-lg-count]').forEach(lgCountUp);

    // Dynamic content (directory cards render after data load): re-scan once.
    let rescans = 0;
    const rescan = new MutationObserver(() => {
      if (rescans++ > 4) { rescan.disconnect(); return; }
      clearTimeout(rescan._t);
      rescan._t = setTimeout(initReveals, 250);
    });
    const grid = document.getElementById('dispensary-grid-by-city');
    if (grid) rescan.observe(grid, { childList: true });
  }

  /* ── Age gate focus containment ─────────────────────────────────── */
  // The gate is a blocking aria-modal dialog, but nothing moved focus into
  // it, so a keyboard or screen-reader user landed on the page behind the
  // overlay and could tab straight through the content it exists to gate.
  // Escape deliberately does nothing — this is a legal wall, not a dismissible
  // dialog — so the trap has no escape hatch other than answering it.
  function initAgeGateFocus() {
    const overlay = document.getElementById('tgb-age-overlay');
    if (!overlay) return;

    const focusables = () =>
      Array.from(
        overlay.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      ).filter((el) => el.offsetParent !== null);

    const isOpen = () => getComputedStyle(overlay).display !== 'none';

    function focusFirst() {
      const yes = overlay.querySelector('.tgb-age-btn-yes') || focusables()[0];
      if (yes) yes.focus({ preventScroll: true });
    }

    // The page's own script flips display to open the gate, so watch for it.
    if (isOpen()) {
      focusFirst();
    } else {
      const watch = new MutationObserver(() => {
        if (isOpen()) { focusFirst(); watch.disconnect(); }
      });
      watch.observe(overlay, { attributes: true, attributeFilter: ['style', 'class'] });
      // Nothing to guard once the visitor has already been let through.
      setTimeout(() => watch.disconnect(), 5000);
    }

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab' || !isOpen()) return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;

      if (!overlay.contains(active)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus({ preventScroll: true });
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus({ preventScroll: true });
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus({ preventScroll: true });
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
