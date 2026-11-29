/* NovoPix quote calculator (pricing pages) and quote prefill for the contact form. Prices mirror the pricing pages. */
(function () {
  var pl = (document.documentElement.lang || 'en').slice(0, 2) === 'pl';
  var P = pl ? {
    web: [990, 1499, 2199], acc: [99, 590, 1790], speed: 499, care: [79, 149, 299],
    fmt: function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' zł'; },
    home: '/pl/#contact'
  } : {
    web: [349, 599, 1099], acc: [55, 280, 799], speed: 249, care: [29.99, 99, 175],
    fmt: function (n) { return '£' + (n % 1 ? n.toFixed(2) : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',')); },
    home: '/#contact'
  };
  var T = pl ? {
    h: 'Kalkulator wyceny', lead: 'Wybierz zakres i zobacz orientacyjną cenę z naszego cennika (netto).',
    pages: 'Ile podstron?', p1: '1 strona', p2: '2–5 podstron', p3: '6–10 podstron', p4: 'Ponad 10 podstron',
    extra: 'Drugi język lub integracje', acc: 'Przegląd dostępności', speed: 'Speed Sprint (szybkość)',
    care: 'Opieka miesięczna', none: 'Bez', once: 'Jednorazowo (netto)', month: 'Miesięcznie (netto)',
    custom: 'Ponad 10 podstron wyceniamy indywidualnie po rozmowie.', web: 'Strona', ask: 'Poproś o tę wycenę',
    note: 'Cena orientacyjna. Dokładny zakres i cenę potwierdzamy na piśmie przed pracą.', sum: 'Wycena ze strony: ', start: 'Start', pro: 'Pro', max: 'Max'
  } : {
    h: 'Quote calculator', lead: 'Pick the scope and see an estimate from our price list (ex VAT).',
    pages: 'How many pages?', p1: '1 page', p2: '2–5 pages', p3: '6–10 pages', p4: 'More than 10 pages',
    extra: 'Second language or integrations', acc: 'Accessibility review', speed: 'Speed Sprint',
    care: 'Monthly care', none: 'None', once: 'One-off (ex VAT)', month: 'Monthly (ex VAT)',
    custom: 'Sites with more than 10 pages are quoted after a short call.', web: 'Website', ask: 'Request this quote',
    note: 'An estimate only. We confirm the exact scope and price in writing before any work.', sum: 'Quote from the pricing page: ', start: 'Start', pro: 'Pro', max: 'Max'
  };
  var NAMES = [T.start, T.pro, T.max];

  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) { if (k === 'text') e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { e.appendChild(c); });
    return e;
  }

  var host = document.getElementById('qc');
  if (host) {
    var css = document.createElement('style');
    css.textContent = '.qc{padding:26px;display:grid;gap:18px}.qc .qf{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}.qc label{display:grid;gap:6px;font-weight:700;font-size:14px;color:var(--mut)}.qc select{font:500 16px Figtree,system-ui,sans-serif;color:#fff;background:rgba(6,5,24,.6);border:1px solid rgba(255,255,255,.34);border-radius:12px;padding:12px 14px;min-height:48px;width:100%}.qc .ck{display:flex;align-items:center;gap:10px;min-height:48px;font-weight:600;color:var(--ink)}.qc .ck input{width:22px;height:22px;accent-color:#7a4bff}.qc .qo{border-top:1px solid var(--line);padding-top:16px;display:grid;gap:6px}.qc .qo p{margin:0}.qc .big{font:800 clamp(28px,5vw,40px)/1.1 "Bricolage Grotesque",Figtree,sans-serif;color:#fff}.qc .qs{color:var(--mut);font-size:14px}.qc ul{margin:0;padding-left:20px;color:var(--mut);font-size:14.5px}';
    document.head.appendChild(css);
    var pages = el('select', { id: 'qp', name: 'pages' }, [['1', T.p1], ['2', T.p2], ['3', T.p3], ['4', T.p4]].map(function (o) { return el('option', { value: o[0], text: o[1] }); }));
    pages.value = '2';
    var extra = el('input', { type: 'checkbox', id: 'qe' });
    var acc = el('input', { type: 'checkbox', id: 'qa' });
    var spd = el('input', { type: 'checkbox', id: 'qs' });
    var care = el('select', { id: 'qcare' }, [el('option', { value: '-1', text: T.none })].concat(NAMES.map(function (n, i) { return el('option', { value: String(i), text: n + ' (' + P.fmt(P.care[i]) + (pl ? '/mies.' : '/mo') + ')' }); })));
    var out = el('div', { class: 'qo', 'aria-live': 'polite' });
    var btn = el('button', { type: 'button', class: 'btn pri', text: T.ask });
    var card = el('div', { class: 'card cd qc' }, [
      el('h2', { text: T.h }), el('p', { class: 'lead', text: T.lead }),
      el('div', { class: 'qf' }, [
        el('label', { for: 'qp' }, [el('span', { text: T.pages }), pages]),
        el('label', { for: 'qcare' }, [el('span', { text: T.care }), care])
      ]),
      el('div', { class: 'qf' }, [
        el('label', { class: 'ck', for: 'qe' }, [extra, el('span', { text: T.extra })]),
        el('label', { class: 'ck', for: 'qa' }, [acc, el('span', { text: T.acc })]),
        el('label', { class: 'ck', for: 'qs' }, [spd, el('span', { text: T.speed })])
      ]),
      out, btn
    ]);
    host.appendChild(card);
    var summary = '';
    var calc = function () {
      var p = +pages.value, lines = [], once = 0, custom = p === 4;
      var tier = p === 1 ? 0 : p === 2 ? 1 : 2;
      if (extra.checked && tier < 2) tier = 2;
      if (!custom) { once += P.web[tier]; lines.push(T.web + ' ' + NAMES[tier] + ': ' + P.fmt(P.web[tier])); }
      if (acc.checked) { var at = p === 1 ? 0 : p === 2 ? 1 : 2; once += P.acc[at]; lines.push(T.acc + ' ' + NAMES[at] + ': ' + P.fmt(P.acc[at])); }
      if (spd.checked) { once += P.speed; lines.push(T.speed + ': ' + P.fmt(P.speed)); }
      var c = +care.value, month = c >= 0 ? P.care[c] : 0;
      out.textContent = '';
      if (custom) out.appendChild(el('p', { class: 'qs', text: T.custom }));
      if (once) { out.appendChild(el('p', { class: 'qs', text: T.once })); out.appendChild(el('p', { class: 'big', text: P.fmt(Math.round(once * 100) / 100) })); }
      if (month) { out.appendChild(el('p', { class: 'qs', text: T.month })); out.appendChild(el('p', { class: 'big', text: P.fmt(month) })); }
      if (lines.length) out.appendChild(el('ul', {}, lines.map(function (l) { return el('li', { text: l }); })));
      out.appendChild(el('p', { class: 'qs', text: T.note }));
      var sel = pages.options[pages.selectedIndex].text;
      summary = T.sum + sel + (extra.checked ? ', ' + T.extra.toLowerCase() : '') + (lines.length ? '; ' + lines.join('; ') : '') + (month ? '; ' + T.care + ' ' + NAMES[c] + ': ' + P.fmt(month) : '') + (custom ? '; ' + T.custom : '') + '.';
    };
    [pages, care, extra, acc, spd].forEach(function (e) { e.addEventListener('change', calc); });
    btn.addEventListener('click', function () { try { localStorage.setItem('np_quote', summary); } catch (e) {} location.href = P.home; });
    calc();
  }

  try {
    var ta = document.querySelector('#cf textarea[name=message]'), q = localStorage.getItem('np_quote');
    if (ta && q && !ta.value) { ta.value = q; localStorage.removeItem('np_quote'); }
  } catch (e) {}
})();
