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
    /* Framer-style extras: word-by-word h1, card tilt, magnetic primary buttons. */
    try {
      var h = d.querySelector('main h1, .hero h1');
      if (h && !h.dataset.sp) {
        h.dataset.sp = 1; var wi = 0;
        (function walk(node) {
          Array.prototype.slice.call(node.childNodes).forEach(function (c) {
            if (c.nodeType === 3) {
              var parts = c.textContent.split(/(\s+)/), f = d.createDocumentFragment();
              parts.forEach(function (t) {
                if (!t) return;
                if (/^\s+$/.test(t)) { f.appendChild(d.createTextNode(t)); return; }
                var s = d.createElement('span'); s.className = 'mw'; s.style.animationDelay = (wi++ * 60) + 'ms'; s.textContent = t; f.appendChild(s);
              });
              c.parentNode.replaceChild(f, c);
            } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
          });
        })(h);
        h.classList.add('msp');
      }
    } catch (e) {}
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      d.addEventListener('pointermove', function (e) {
        var t = e.target && e.target.closest;
        var c = t ? e.target.closest('.grid .cd') : null;
        if (c) { var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg'); c.style.setProperty('--ry', (x * 6).toFixed(2) + 'deg'); }
        var b = t ? e.target.closest('.btn.pri') : null;
        if (b) { var q = b.getBoundingClientRect(); b.style.setProperty('--bx', ((e.clientX - q.left - q.width / 2) * .18).toFixed(1) + 'px'); b.style.setProperty('--by', ((e.clientY - q.top - q.height / 2) * .25).toFixed(1) + 'px'); }
      }, { passive: true });
      d.addEventListener('pointerout', function (e) {
        var c = e.target.closest && e.target.closest('.grid .cd, .btn.pri');
        if (c && !c.contains(e.relatedTarget)) { ['--rx', '--ry', '--bx', '--by'].forEach(function (v) { c.style.removeProperty(v); }); }
      }, { passive: true });
    }
  } catch (e) {}
})();
