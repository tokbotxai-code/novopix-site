/* NovoPix: anonymous page-view counter. No cookies, no stored IP addresses, only daily totals. Respects Do Not Track. */
(function () {
  try {
    var n = navigator, d = document;
    if (n.webdriver || n.doNotTrack === '1' || window.doNotTrack === '1' || n.globalPrivacyControl) return;
    if (!/(^|\.)novopix\.uk$/.test(location.hostname)) return;
    /* Source of the visit (UTM or external referrer), kept in this browser only and sent with the contact form the visitor submits. */
    try {
      var q = new URLSearchParams(location.search), u = q.get('utm_source'), src = '';
      if (u) src = (u + '/' + (q.get('utm_medium') || '-') + '/' + (q.get('utm_campaign') || '-')).slice(0, 100);
      else if (d.referrer) { var h = new URL(d.referrer).hostname.replace(/^www\./, ''); if (h && !/(^|\.)novopix\.uk$/.test(h)) src = 'ref/' + h.slice(0, 80); }
      if (src) localStorage.setItem('np_src', src);
      d.addEventListener('submit', function (e) {
        var f = e.target;
        if (!f || !f.action || !/\/contact\.php$/.test(f.action)) return;
        var v = localStorage.getItem('np_src') || '';
        var i = f.querySelector('input[name=src]');
        if (!i) { i = d.createElement('input'); i.type = 'hidden'; i.name = 'src'; f.appendChild(i); }
        i.value = v;
      }, true);
    } catch (e) {}
    /* Campaign label from this page's own URL only (utm_source/utm_medium/utm_campaign), counted as a daily total. Nothing is stored in the browser for it. */
    var utm = '';
    try { var uq = new URLSearchParams(location.search), us = uq.get('utm_source'); if (us) utm = (us + '/' + (uq.get('utm_medium') || '-') + '/' + (uq.get('utm_campaign') || '-')).slice(0, 100); } catch (e) {}
    var body = JSON.stringify({ path: location.pathname, ref: d.referrer || '', lang: (d.documentElement.lang || '').slice(0, 2), src: utm });
    var url = 'https://scanner.novopix.uk/api/hit';
    if (!(n.sendBeacon && n.sendBeacon(url, body))) fetch(url, { method: 'POST', body: body, keepalive: true, mode: 'cors', credentials: 'omit' }).catch(function () {});
  } catch (e) {}
})();
