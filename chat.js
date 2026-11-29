/* NovoPix website assistant. Talks to the NovoPix panel (AI answers from a fixed fact sheet). Nothing is stored on our side beyond the request; the conversation stays in this tab (sessionStorage). */
(function () {
  try {
    var d = document, w = window;
    if (w.__npChat || !/(^|\.)novopix\.uk$/.test(location.hostname) && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
    w.__npChat = 1;
    var API = (w.NP_CHAT_API || 'https://panel.novopix.uk/api/chat');
    var lang = (d.documentElement.getAttribute('lang') || 'en').slice(0, 2).toLowerCase();
    if (lang !== 'pl' && lang !== 'es') lang = 'en';
    var T = {
      en: { open: 'Chat with us', title: 'NovoPix assistant', sub: 'AI assistant. A person replies by e-mail.', ph: 'Type your question…', send: 'Send', close: 'Close chat', hi: 'Hi! I\'m the NovoPix AI assistant. Ask me about websites, prices, accessibility checks or how to start.', err: 'Sorry, I can\'t answer right now. Please use the contact form or write to contact@novopix.uk.', priv: 'Please don\'t share passwords or sensitive data. Messages are processed by an AI service. ', pl: 'Privacy', thinking: 'Thinking…', q: ['How much does a website cost?', 'How do I start?', 'Free website check'], form: 'Contact form', leave: 'Leave a message', lname: 'Your name (optional)', lmail: 'Your e-mail', lmsg: 'What do you need?', lsend: 'Send message', lthanks: 'Thank you! We will reply by e-mail.', lerr: 'Could not send. Please e-mail contact@novopix.uk.' },
      pl: { open: 'Zapytaj asystenta', title: 'Asystent NovoPix', sub: 'Asystent AI. Człowiek odpowiada e-mailem.', ph: 'Napisz pytanie…', send: 'Wyślij', close: 'Zamknij czat', hi: 'Cześć! Jestem asystentem AI NovoPix. Zapytaj o strony, ceny, kontrolę dostępności albo jak zacząć.', err: 'Przepraszam, teraz nie mogę odpowiedzieć. Użyj formularza kontaktowego albo napisz na contact@novopix.uk.', priv: 'Nie podawaj haseł ani danych wrażliwych. Wiadomości przetwarza usługa AI. ', pl: 'Prywatność', thinking: 'Myślę…', q: ['Ile kosztuje strona?', 'Jak zacząć?', 'Darmowa kontrola strony'], form: 'Formularz kontaktowy', leave: 'Zostaw wiadomość', lname: 'Imię (opcjonalnie)', lmail: 'Twój e-mail', lmsg: 'W czym możemy pomóc?', lsend: 'Wyślij wiadomość', lthanks: 'Dziękujemy! Odpiszemy e-mailem.', lerr: 'Nie udało się wysłać. Napisz na contact@novopix.uk.' },
      es: { open: 'Escríbenos', title: 'Asistente NovoPix', sub: 'Asistente de IA. Una persona responde por e-mail.', ph: 'Escribe tu pregunta…', send: 'Enviar', close: 'Cerrar chat', hi: '¡Hola! Soy el asistente de IA de NovoPix. Pregunta por sitios web, precios, revisiones de accesibilidad o cómo empezar.', err: 'Lo siento, ahora no puedo responder. Usa el formulario de contacto o escribe a contact@novopix.uk.', priv: 'No compartas contraseñas ni datos sensibles. Los mensajes los procesa un servicio de IA. ', pl: 'Privacidad', thinking: 'Pensando…', q: ['¿Cuánto cuesta un sitio web?', '¿Cómo empiezo?', 'Revisión gratuita'], form: 'Formulario de contacto', leave: 'Deja un mensaje', lname: 'Tu nombre (opcional)', lmail: 'Tu e-mail', lmsg: '¿Qué necesitas?', lsend: 'Enviar mensaje', lthanks: '¡Gracias! Responderemos por e-mail.', lerr: 'No se pudo enviar. Escribe a contact@novopix.uk.' }
    }[lang];
    var privHref = lang === 'pl' ? '/polityka/' : '/privacy/';
    var contactHref = (lang === 'pl' ? '/pl/' : '/') + '#contact';
    var css = '#npc-b{position:fixed;left:16px;bottom:16px;z-index:80;display:flex;align-items:center;gap:8px;min-height:48px;padding:0 18px 0 14px;border:0;border-radius:99px;background:linear-gradient(135deg,#7a4bff,#5936f2);color:#fff;font:700 15px/1 Figtree,system-ui,sans-serif;cursor:pointer;box-shadow:0 12px 30px -10px rgba(110,70,255,.9),inset 0 1px 0 rgba(255,255,255,.28)}#npc-b svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}#npc-b:focus-visible,#npc-p button:focus-visible,#npc-p input:focus-visible,#npc-p a:focus-visible{outline:3px solid #62e0ff;outline-offset:2px}'
      + '#npc-p{position:fixed;left:16px;bottom:16px;z-index:90;width:min(380px,calc(100vw - 32px));height:min(560px,calc(100vh - 32px));height:min(560px,calc(100dvh - 32px));display:none;flex-direction:column;background:#0f0c2e;color:#f6f4ff;border:1px solid rgba(255,255,255,.2);border-radius:20px;box-shadow:0 30px 80px -20px rgba(0,0,0,.8);font:15px/1.5 Figtree,system-ui,sans-serif;overflow:hidden}#npc-p.open{display:flex}'
      + '#npc-h{display:flex;align-items:center;gap:10px;padding:12px 14px;background:rgba(122,75,255,.22);border-bottom:1px solid rgba(255,255,255,.14)}#npc-h div{flex:1;min-width:0}#npc-h b{display:block;font-size:16px}#npc-h span{display:block;font-size:12.5px;color:#c9c4ee}#npc-x{flex:none;width:44px;height:44px;border:0;border-radius:12px;background:rgba(255,255,255,.08);color:#fff;font-size:22px;cursor:pointer}'
      + '#npc-l{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;overscroll-behavior:contain}.npc-m{max-width:88%;padding:10px 13px;border-radius:16px;white-space:pre-wrap;overflow-wrap:anywhere}.npc-m a{color:#62e0ff;font-weight:700}.npc-a{align-self:flex-start;background:rgba(255,255,255,.1);border-bottom-left-radius:5px}.npc-u{align-self:flex-end;background:#5936f2;border-bottom-right-radius:5px}.npc-q{display:flex;flex-wrap:wrap;gap:8px}.npc-q button{min-height:44px;padding:0 14px;border-radius:99px;border:1px solid rgba(255,255,255,.34);background:rgba(255,255,255,.06);color:#fff;font:600 14px Figtree,system-ui,sans-serif;cursor:pointer}'
      + '#npc-f{display:flex;gap:8px;padding:10px 12px;border-top:1px solid rgba(255,255,255,.14)}#npc-f input{flex:1;min-width:0;min-height:48px;padding:0 14px;border-radius:12px;border:1px solid rgba(255,255,255,.34);background:rgba(6,5,24,.7);color:#fff;font:16px Figtree,system-ui,sans-serif}#npc-f input::placeholder{color:rgba(255,255,255,.6)}#npc-f button{flex:none;min-height:48px;padding:0 16px;border:0;border-radius:12px;background:#7a4bff;color:#fff;font:700 15px Figtree,system-ui,sans-serif;cursor:pointer}#npc-f button:disabled{opacity:.6}'
      + '#npc-n{padding:0 14px 10px;font-size:12px;color:#c9c4ee}#npc-n a{color:#fff;text-underline-offset:3px}'
      + '@media(max-width:820px){#npc-b{bottom:calc(68px + env(safe-area-inset-bottom))}#npc-p{left:8px;bottom:calc(64px + env(safe-area-inset-bottom));width:calc(100vw - 16px);height:min(560px,calc(100dvh - 140px))}}@media(prefers-reduced-motion:reduce){#npc-b{transition:none}}';
    var st = d.createElement('style'); st.textContent = css; d.head.appendChild(st);
    var btn = d.createElement('button'); btn.id = 'npc-b'; btn.type = 'button'; btn.setAttribute('aria-haspopup', 'dialog'); btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.3A8 8 0 1 1 21 12z"/></svg><span></span>'; btn.lastChild.textContent = T.open;
    var p = d.createElement('div'); p.id = 'npc-p'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', T.title);
    p.innerHTML = '<div id="npc-h"><div><b></b><span></span></div><button id="npc-x" type="button">×</button></div><div id="npc-l" role="log" aria-live="polite"></div><form id="npc-f" autocomplete="off"><input type="text" maxlength="500" enterkeyhint="send"><button type="submit"></button></form><div id="npc-n"></div>';
    d.body.appendChild(btn); d.body.appendChild(p);
    var $ = function (s) { return p.querySelector(s); };
    $('#npc-h b').textContent = T.title; $('#npc-h span').textContent = T.sub; $('#npc-x').setAttribute('aria-label', T.close);
    var inp = $('#npc-f input'), sendBtn = $('#npc-f button'), log = $('#npc-l'); inp.placeholder = T.ph; inp.setAttribute('aria-label', T.ph); sendBtn.textContent = T.send;
    var n = $('#npc-n'); n.appendChild(d.createTextNode(T.priv)); var pa = d.createElement('a'); pa.href = privHref; pa.textContent = T.pl; n.appendChild(pa); n.appendChild(d.createTextNode(' · ')); var ca = d.createElement('a'); ca.href = '#'; ca.textContent = T.leave; ca.addEventListener('click', function (e) { e.preventDefault(); showLead(); }); n.appendChild(ca);
    function showLead() {
      if (log.querySelector('.npc-lead')) { log.scrollTop = log.scrollHeight; return; }
      var f = d.createElement('form'); f.className = 'npc-m npc-a npc-lead'; f.style.cssText = 'display:grid;gap:8px;width:92%';
      function fld(ph, type, req) { var i = d.createElement('input'); i.type = type; i.placeholder = ph; i.setAttribute('aria-label', ph); i.required = !!req; i.style.cssText = 'min-height:44px;padding:0 12px;border-radius:10px;border:1px solid rgba(255,255,255,.34);background:rgba(6,5,24,.7);color:#fff;font:16px Figtree,system-ui,sans-serif'; return i; }
      var nm = fld(T.lname, 'text', false), em = fld(T.lmail, 'email', true), ms = d.createElement('textarea'); ms.placeholder = T.lmsg; ms.setAttribute('aria-label', T.lmsg); ms.required = true; ms.rows = 3; ms.maxLength = 1500; ms.style.cssText = 'padding:10px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.34);background:rgba(6,5,24,.7);color:#fff;font:16px Figtree,system-ui,sans-serif;resize:vertical';
      var hp = fld('', 'text', false); hp.tabIndex = -1; hp.setAttribute('aria-hidden', 'true'); hp.style.cssText = 'position:absolute;left:-9999px;opacity:0';
      var sb = d.createElement('button'); sb.type = 'submit'; sb.textContent = T.lsend; sb.style.cssText = 'min-height:46px;border:0;border-radius:10px;background:#7a4bff;color:#fff;font:700 15px Figtree,system-ui,sans-serif;cursor:pointer';
      var st = d.createElement('div'); st.setAttribute('role', 'status'); st.style.fontSize = '13px';
      [nm, em, ms, hp, sb, st].forEach(function (x) { f.appendChild(x); });
      f.addEventListener('submit', function (e) {
        e.preventDefault(); sb.disabled = true; st.textContent = '';
        fetch(API.replace(/\/chat$/, '/chat/lead'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: nm.value, email: em.value, message: ms.value, lang: lang, hp: hp.value }) })
          .then(function (r) { return r.json().catch(function () { return {}; }); })
          .then(function (j) { if (j && (j.success || j.ignored)) { f.innerHTML = ''; f.appendChild(d.createTextNode(T.lthanks)); } else { st.textContent = T.lerr; sb.disabled = false; } })
          .catch(function () { st.textContent = T.lerr; sb.disabled = false; });
      });
      log.appendChild(f); log.scrollTop = log.scrollHeight; em.focus();
    }
    var hist = []; try { hist = JSON.parse(sessionStorage.getItem('np_chat') || '[]').slice(-8); } catch (e) { hist = []; }
    function save() { try { sessionStorage.setItem('np_chat', JSON.stringify(hist.slice(-8))); } catch (e) {} }
    function linkify(el, text) {
      var re = /(https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.]+)/g, last = 0, m;
      while ((m = re.exec(text))) {
        el.appendChild(d.createTextNode(text.slice(last, m.index)));
        var a = d.createElement('a'), u = m[0].replace(/[.,;:!?]+$/, ''); re.lastIndex = m.index + u.length;
        if (u.indexOf('@') > 0 && u.indexOf('http') !== 0) a.href = 'mailto:' + u; else { a.href = u; if (!/^https:\/\/([a-z]+\.)?novopix\.uk(\/|$)/.test(u)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } }
        a.textContent = u; el.appendChild(a); last = m.index + u.length;
      }
      el.appendChild(d.createTextNode(text.slice(last)));
    }
    function add(role, text) { var m = d.createElement('div'); m.className = 'npc-m ' + (role === 'user' ? 'npc-u' : 'npc-a'); linkify(m, text); log.appendChild(m); log.scrollTop = log.scrollHeight; return m; }
    function quick() { var q = d.createElement('div'); q.className = 'npc-q'; T.q.forEach(function (t) { var b = d.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', function () { q.remove(); ask(t); }); q.appendChild(b); }); log.appendChild(q); }
    var busy = false;
    function ask(text) {
      text = (text || '').trim(); if (!text || busy) return; busy = true; sendBtn.disabled = true;
      var qq = log.querySelector('.npc-q'); if (qq) qq.remove();
      add('user', text); hist.push({ role: 'user', content: text }); save(); inp.value = '';
      var th = add('assistant', T.thinking);
      var ctl = new AbortController(), to = setTimeout(function () { ctl.abort(); }, 30000);
      fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: hist.slice(-8), lang: lang }), signal: ctl.signal })
        .then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (j) { th.remove(); if (j && j.ok && j.reply) { add('assistant', j.reply); hist.push({ role: 'assistant', content: j.reply }); save(); } else { add('assistant', T.err); hist.pop(); save(); } })
        .catch(function () { th.remove(); add('assistant', T.err); hist.pop(); save(); })
        .then(function () { clearTimeout(to); busy = false; sendBtn.disabled = false; inp.focus(); });
    }
    if (hist.length) { hist.forEach(function (m) { add(m.role, m.content); }); } else { add('assistant', T.hi); quick(); }
    function open() { p.classList.add('open'); btn.style.display = 'none'; btn.setAttribute('aria-expanded', 'true'); log.scrollTop = log.scrollHeight; inp.focus(); }
    function close() { p.classList.remove('open'); btn.style.display = ''; btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
    btn.addEventListener('click', open); $('#npc-x').addEventListener('click', close);
    p.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    $('#npc-f').addEventListener('submit', function (e) { e.preventDefault(); ask(inp.value); });
  } catch (e) {}
})();
