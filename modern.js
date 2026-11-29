/* NovoPix modern layer: scroll reveal, header depth, pointer spotlight. No dependencies; does nothing for reduced-motion users. */
(function () {
  try {
    var d = document, rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function sc() { d.body.classList.toggle('scrolled', (window.scrollY || 0) > 8); }
    sc(); addEventListener('scroll', sc, { passive: true });
    /* Sticky contact bar on phones (pages without the home-page dock). */
    try {
      if (innerWidth <= 820 && !d.querySelector('.dock') && !d.getElementById('np-cta') && !/\/(crm|games|apps|demo|dostepnosc|accessibility-check)(\/|$)/.test(location.pathname)) {
        var pl = (d.documentElement.getAttribute('lang') || 'en').slice(0, 2) === 'pl';
        var bar = d.createElement('div'); bar.id = 'np-cta'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', pl ? 'Kontakt' : 'Contact');
        var a1 = d.createElement('a'); a1.href = (pl ? '/pl/' : '/') + '#contact'; a1.textContent = pl ? 'Napisz do nas' : 'Get a quote'; a1.className = 'c1';
        var a2 = d.createElement('a'); a2.href = 'tel:+447435532408'; a2.textContent = pl ? 'Zadzwoń' : 'Call'; a2.className = 'c2';
        bar.appendChild(a1); bar.appendChild(a2); d.body.appendChild(bar); d.body.classList.add('has-cta');
      }
    } catch (e) {}
    if (rm) return;
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('mi'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      var sel = 'main .card, main .faq details, main .k > div, main h2, main .note, main .chips, main .tcard, main section > p.lead, main li.cd';
      var n = 0;
      d.querySelectorAll(sel).forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < innerHeight * 0.92 && r.bottom > 0) return; /* already on screen: never hide it */
        el.classList.add('mr'); el.style.transitionDelay = Math.min((n++ % 4) * 70, 210) + 'ms'; io.observe(el);
      });
      setTimeout(function () { d.querySelectorAll('.mr:not(.mi)').forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < innerHeight) el.classList.add('mi'); }); }, 2500);
    }
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      d.addEventListener('pointermove', function (e) {
        var c = e.target && e.target.closest ? e.target.closest('.cd') : null; if (!c) return;
        var r = c.getBoundingClientRect(); c.style.setProperty('--mx2', (e.clientX - r.left) + 'px'); c.style.setProperty('--my2', (e.clientY - r.top) + 'px');
      }, { passive: true });
    }
  } catch (e) {}
})();
