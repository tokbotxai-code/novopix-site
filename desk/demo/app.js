/* NovoPix Desk demo: one app for a business and its customers.
   Static demo: all data lives in this browser (localStorage). No trackers, no network calls. */
(function () {
  "use strict";

  // ---------- tiny helpers ----------
  const $ = (s, r = document) => r.querySelector(s);
  const app = $("#app");
  const KEY = "npdesk-v1";
  const PATH_PL = /^\/pl\//.test(location.pathname);
  const BASE_EN = "/desk/demo/";
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseISO = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parseISO(s); d.setDate(d.getDate() + n); return iso(d); };
  const today = () => iso(new Date());
  const nowHM = () => { const d = new Date(); return pad(d.getHours()) + ":" + pad(d.getMinutes()); };
  const toMin = (hm) => { const [h, m] = hm.split(":").map(Number); return h * 60 + m; };
  const fromMin = (m) => pad(Math.floor(m / 60)) + ":" + pad(m % 60);
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- icons (inline SVG, no libraries) ----------
  const sv = (d, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
  const I = {
    quote: sv('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>'),
    cal: sv('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>'),
    card: sv('<rect x="2" y="5" width="20" height="14" rx="3"/><circle cx="8" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="16" cy="12" r="1.6"/>'),
    jobs: sv('<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1.2 1.2L7 5M3.5 12l1.2 1.2L7 11M3.5 18l1.2 1.2L7 17"/>'),
    gear: sv('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    store: sv('<path d="M3 9 4.5 4h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6"/>'),
    user: sv('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
    phone: sv('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>'),
    clock: sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    check: sv('<path d="m5 12.5 4.5 4.5L19 7.5"/>', 'stroke-width="3"'),
    star: sv('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" fill="currentColor"/>'),
    chev: sv('<path d="m9 6 6 6-6 6"/>'),
    left: sv('<path d="m15 6-6 6 6 6"/>'),
    sun: sv('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
    moon: sv('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
    out: sv('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>'),
    plus: sv('<path d="M12 5v14M5 12h14"/>'),
    trash: sv('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>'),
    dl: sv('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>'),
    img: sv('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>'),
    info: sv('<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v4h1"/>'),
    gift: sv('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>'),
    mail: sv('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),
    search: sv('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  };
  const NP_LOGO = `<svg viewBox="0 0 60 60" aria-hidden="true"><rect x="1" y="1" width="10" height="10" rx="2.4" fill="#ffc233"/>${[[49,1],[1,13],[13,13],[49,13],[1,25],[25,25],[49,25],[1,37],[37,37],[49,37],[1,49],[49,49]].map(([x,y]) => `<rect x="${x}" y="${y}" width="10" height="10" rx="2.4" fill="currentColor"/>`).join("")}</svg>`;

  // ---------- i18n ----------
  const DICT = window.NPDESK_I18N;
  let lang = "en";
  const t = (k, v) => {
    let s = (DICT[lang] && DICT[lang][k]) ?? DICT.en[k] ?? k;
    if (v) for (const p in v) s = s.split("{" + p + "}").join(v[p]);
    return s;
  };
  /** Text stored as a translation key (field+"K") is shown in the current language; user text as typed. */
  const tx = (o, f) => (o && o[f + "K"] ? t(o[f + "K"], o[f + "V"] && f === "note" && o.noteV.amount != null ? { ...o.noteV, amount: money(o.noteV.amount) } : o[f + "V"]) : (o ? o[f] : ""));
  const loc = () => (lang === "pl" ? "pl-PL" : "en-GB");
  const money = (n) => new Intl.NumberFormat(loc(), { style: "currency", currency: "GBP", currencyDisplay: "narrowSymbol" }).format(n);
  const fDate = (s, o = { weekday: "short", day: "numeric", month: "short" }) => new Intl.DateTimeFormat(loc(), o).format(parseISO(s));
  const fStamp = (ms) => new Intl.DateTimeFormat(loc(), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(ms));
  function pickLang(view) {
    const saved = localStorage.getItem("npdesk-lang-" + view);
    if (saved === "en" || saved === "pl") return saved;
    if (view === "cv" && db && db.biz.clientLang !== "auto") return db.biz.clientLang;
    if (PATH_PL) return "pl";
    return (navigator.language || "en").toLowerCase().startsWith("pl") ? "pl" : "en";
  }

  // ---------- data ----------
  let db = null;
  function seed() {
    const d0 = today();
    const goal = 6;
    const nextWork = (n) => { let d = d0, c = 0; while (true) { d = addDays(d, 1); const w = parseISO(d).getDay(); if (w >= 1 && w <= 5 && ++c === n) return d; } };
    const b1 = nextWork(1), b2 = nextWork(2);
    const quotes = [
      { id: uid(), no: 1002, name: "Priya Shah", contact: "07700 900412", descK: "seed.q2", desc: "", photo: "", status: "new", amount: null, reply: "", created: Date.now() - 3 * 3600e3 },
      { id: uid(), no: 1001, name: "Tom Hughes", contact: "tom.hughes@example.com", descK: "seed.q1", desc: "", photo: "", status: "sent", amount: 240, replyK: "seed.q1r", reply: "", created: Date.now() - 26 * 3600e3 },
    ];
    const bookings = [
      { id: uid(), no: 501, date: b1, time: "09:00", dur: 60, name: "Mark Ellis", phone: "07700 900128", noteK: "seed.b1", note: "", status: "booked", created: Date.now() - 50 * 3600e3 },
      { id: uid(), no: 502, date: b2, time: "13:00", dur: 60, name: "Joan Price", phone: "07700 900733", note: "", status: "booked", created: Date.now() - 20 * 3600e3 },
    ];
    const jobs = [
      { id: uid(), titleK: "seed.j1", title: "", customer: "Mark Ellis", contact: "07700 900128", date: b1, time: "09:00", status: "booked", note: "", bookingId: bookings[0].id, created: Date.now() - 50 * 3600e3 },
      { id: uid(), titleK: "seed.j2", title: "", customer: "Joan Price", contact: "07700 900733", date: b2, time: "13:00", status: "booked", note: "", bookingId: bookings[1].id, created: Date.now() - 20 * 3600e3 },
      { id: uid(), titleK: "seed.j3", title: "", customer: "Ann Clarke", contact: "07700 900555", date: d0, time: "", status: "progress", noteK: "seed.j3n", note: "", created: Date.now() - 72 * 3600e3 },
      { id: uid(), titleK: "seed.j4", title: "", customer: "Dev Patel", contact: "07700 900901", date: addDays(d0, -2), time: "", status: "done", note: "", created: Date.now() - 120 * 3600e3 },
    ];
    const cards = [
      { id: uid(), code: "BS-2741", name: "Sarah Collins", phone: "07700 900321", stamps: 5, redeemed: 1, created: Date.now() - 90 * 864e5 },
      { id: uid(), code: "BS-5108", name: "Ian Brooks", phone: "07700 900654", stamps: 2, redeemed: 0, created: Date.now() - 30 * 864e5 },
    ];
    return {
      v: 1, authed: false, seededLang: lang,
      biz: {
        name: "Bright Spark Electrical", logo: "/desk/demo/bright-spark.svg", color: "#f5a524", clientLang: "auto",
        modules: { quotes: true, bookings: true, loyalty: true, jobs: true },
        hours: { days: [1, 2, 3, 4, 5], start: "08:00", end: "17:00", slot: 60 },
        stampsGoal: goal, rewardK: "seed.reward", reward: "",
      },
      quotes, bookings, jobs, cards, nextQuote: 1003, nextBooking: 503,
      me: { quotes: [], bookings: [], card: null },
    };
  }
  function load() {
    try { db = JSON.parse(localStorage.getItem(KEY) || "null"); } catch { db = null; }
    if (!db || db.v !== 1 || !db.biz) { lang = pickLang("pn"); db = seed(); save(); }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); return true; }
    catch { toast(t("err.storage")); return false; }
  }

  // ---------- theme & brand ----------
  const sysDark = matchMedia("(prefers-color-scheme: dark)");
  const theme = () => localStorage.getItem("npdesk-theme") || (sysDark.matches ? "dark" : "light");
  function hexToRgb(h) { const m = /^#?([0-9a-f]{6})$/i.exec(h || ""); if (!m) return [245, 165, 36]; const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const toHex = (c) => "#" + c.map((v) => pad(Math.round(v).toString(16)).slice(-2)).join("");
  /** Shift a colour towards black or white until it reads on the given background. */
  function readable(rgb, bg) {
    let c = rgb.slice(); const target = lum(bg) > 0.5 ? [0, 0, 0] : [255, 255, 255];
    for (let i = 0; i < 20 && contrast(c, bg) < 4.5; i++) c = c.map((v, j) => v + (target[j] - v) * 0.12);
    return toHex(c);
  }
  function applyBrand() {
    const rgb = hexToRgb(db.biz.color), r = document.documentElement.style, dark = theme() === "dark";
    r.setProperty("--brand", toHex(rgb));
    r.setProperty("--brand-ink", contrast(rgb, [0, 0, 0]) >= contrast(rgb, [255, 255, 255]) ? "#111111" : "#ffffff");
    r.setProperty("--brand-soft", `rgba(${rgb.join(",")},${dark ? 0.2 : 0.14})`);
    r.setProperty("--brand-txt", readable(rgb, dark ? [27, 28, 34] : [255, 255, 255]));
  }

  // ---------- favicon from the business logo ----------
  let lastIconKey = "";
  function setIcons(view) {
    const key = view + "|" + db.biz.logo + "|" + db.biz.color + "|" + db.biz.name;
    if (key === lastIconKey) return; lastIconKey = key;
    const links = [$("link[rel=icon]"), $("link[rel=apple-touch-icon]")];
    if (view !== "cv") { links[0].href = "/favicon.svg?v=2"; links[1].href = "/favicon.png?v=2"; return; }
    const c = document.createElement("canvas"); c.width = c.height = 180; const g = c.getContext("2d");
    const done = () => { try { const u = c.toDataURL("image/png"); links[0].href = u; links[1].href = u; } catch { /* tainted canvas: keep default */ } };
    const fallback = () => { g.fillStyle = db.biz.color; g.fillRect(0, 0, 180, 180); g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--brand-ink") || "#fff"; g.font = "800 84px Figtree, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(initials(db.biz.name), 90, 96); done(); };
    if (!db.biz.logo) return fallback();
    const img = new Image(); img.crossOrigin = "anonymous";
    img.onload = () => { g.fillStyle = "#fff"; g.fillRect(0, 0, 180, 180); const s = Math.min(150 / img.width, 150 / img.height) || 1; const w = img.width * s, h = img.height * s; try { g.drawImage(img, (180 - w) / 2, (180 - h) / 2, w, h); done(); } catch { fallback(); } };
    img.onerror = fallback; img.src = db.biz.logo;
  }
  const initials = (n) => (n || "?").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";
  const logoTile = () => db.biz.logo ? `<img src="${esc(db.biz.logo)}" alt="" width="44" height="44">` : `<span>${esc(initials(db.biz.name))}</span>`;

  // ---------- toast ----------
  let toastT;
  function toast(msg) { const el = $("#toast"); el.textContent = msg; el.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("show"), 2600); }

  // ---------- bookings: free slots ----------
  function slotsFor(date) {
    const h = db.biz.hours, w = parseISO(date).getDay();
    if (!h.days.includes(w)) return [];
    const out = [], end = toMin(h.end), isToday = date === today(), now = toMin(nowHM());
    for (let m = toMin(h.start); m + h.slot <= end; m += h.slot) {
      if (isToday && m <= now) continue;
      const hm = fromMin(m);
      const taken = db.bookings.some((b) => b.status !== "cancelled" && b.date === date && overlaps(b, m, h.slot));
      if (!taken) out.push(hm);
    }
    return out;
  }
  const overlaps = (b, m, len) => { const s = toMin(b.time), e = s + (b.dur || 60); return m < e && s < m + len; };
  const bookDays = () => Array.from({ length: 14 }, (_, i) => addDays(today(), i));

  // ---------- jobs ----------
  const JOB_ST = ["new", "booked", "progress", "done"];
  function jobFromQuote(q) {
    if (db.jobs.some((j) => j.quoteId === q.id)) return;
    db.jobs.unshift({ id: uid(), title: tx(q, "desc").split("\n")[0].slice(0, 70), customer: q.name, contact: q.contact, date: "", time: "", status: "new", note: "", noteK: "job.fromQuote", noteV: { no: q.no, amount: q.amount || 0 }, quoteId: q.id, created: Date.now() });
  }
  function jobFromBooking(b) {
    db.jobs.unshift({ id: uid(), title: b.note ? b.note.slice(0, 70) : "", titleK: b.note ? "" : "job.visit", customer: b.name, contact: b.phone, date: b.date, time: b.time, status: "booked", note: "", bookingId: b.id, created: Date.now() });
  }
  function cancelBooking(id) {
    const b = db.bookings.find((x) => x.id === id); if (!b || b.status === "cancelled") return false;
    b.status = "cancelled";
    db.jobs = db.jobs.filter((j) => !(j.bookingId === id && (j.status === "booked" || j.status === "new")));
    return true;
  }

  // ---------- UI state (not saved) ----------
  const ui = { jobFilter: "all", quoteFilter: "open", calDate: today(), bookDate: null, bookSlot: null, lastBooking: null, quoteSent: null, found: null, errors: {} };

  // ---------- routing ----------
  const route = () => (location.hash.replace(/^#/, "") || "/").replace(/\/+$/, "") || "/";
  const go = (h) => { if (location.hash !== "#" + h) location.hash = h; else render(); };
  const enabledTabs = () => ["jobs", "quotes", "bookings", "loyalty"].filter((m) => db.biz.modules[m]).concat("settings");
  const TAB_ICON = { jobs: I.jobs, quotes: I.quote, bookings: I.cal, loyalty: I.card, settings: I.gear };

  let lastRoute = "";
  function render() {
    const r = route();
    const view = r.startsWith("/b") ? "pn" : r.startsWith("/c") ? "cv" : "pn";
    lang = pickLang(view);
    document.documentElement.lang = lang;
    document.documentElement.dataset.theme = theme();
    document.body.className = view;
    applyBrand();
    setIcons(view);
    let html, title;
    if (r === "/") { html = vStart(); title = t("start.title"); }
    else if (r.startsWith("/c")) { [html, title] = vCustomer(r); }
    else if (r.startsWith("/b")) { [html, title] = vPanel(r); }
    else { go("/"); return; }
    app.innerHTML = html;
    document.title = title + (view === "cv" ? " | " + db.biz.name : " | NovoPix Desk");
    $("meta[name=theme-color]").content = view === "cv" ? db.biz.color : (theme() === "dark" ? "#0b0a26" : "#f4f3fb");
    if (r !== lastRoute) {
      const main = $("#main"); if (main) main.classList.add("view-enter");
      if (lastRoute) { scrollTo(0, 0); const h = $("h1"); if (h) h.focus({ preventScroll: true }); }
      lastRoute = r;
    }
  }

  // ---------- shared bits ----------
  const langSwitch = (view) => `<div class="lsw" role="group" aria-label="${t("ui.language")}"><button type="button" data-act="lang" data-view="${view}" data-lang="en" lang="en" aria-pressed="${lang === "en"}">EN</button><button type="button" data-act="lang" data-view="${view}" data-lang="pl" lang="pl" aria-pressed="${lang === "pl"}">PL</button></div>`;
  const themeBtn = () => `<button type="button" class="icon-btn" data-act="theme" aria-label="${theme() === "dark" ? t("ui.light") : t("ui.dark")}">${theme() === "dark" ? I.sun : I.moon}</button>`;
  const npLogo = (href) => `<a class="np" href="${href}" aria-label="NovoPix Desk">${NP_LOGO}<span class="wm">Novo<b>Pix</b></span><span class="desk">Desk</span></a>`;
  const badge = (st) => `<span class="badge b-${st}">${t("st." + st)}</span>`;
  const empty = (icon, title, text, action = "") => `<div class="empty">${icon}<b>${title}</b><span>${text}</span>${action}</div>`;
  const fieldErr = (k) => ui.errors[k] ? `<span class="err" id="e-${k}">${esc(ui.errors[k])}</span>` : "";
  const inv = (k) => ui.errors[k] ? ` aria-invalid="true" aria-describedby="e-${k}"` : "";
  const offerHref = () => (lang === "pl" ? "/pl/desk/" : "/desk/");
  const telHref = (s) => "tel:" + String(s).replace(/[^\d+]/g, "");
  const contactLink = (c) => /@/.test(c) ? `<a href="mailto:${esc(c)}">${esc(c)}</a>` : `<a href="${esc(telHref(c))}">${esc(c)}</a>`;

  // ---------- start screen ----------
  function vStart() {
    return `<div class="start" id="main"><div class="box">
      <div class="start-top">${npLogo("#/")}<div class="row">${themeBtn()}${langSwitch("pn")}</div></div>
      <span class="tag">${I.info.replace("<svg", '<svg width="16" height="16"')} ${t("start.tag")}</span>
      <h1 tabindex="-1">${t("start.h1")}</h1>
      <p class="lead">${t("start.lead")}</p>
      <div class="choose">
        <a class="choice" href="#/c"><span class="ic">${I.user}</span><span><b>${t("start.cv")}</b><span class="mut">${t("start.cvText")}</span></span><span class="go">${I.chev}</span></a>
        <a class="choice" href="#/b"><span class="ic">${I.store}</span><span><b>${t("start.pn")}</b><span class="mut">${t("start.pnText")}</span></span><span class="go">${I.chev}</span></a>
      </div>
      <p class="note">${t("start.note")} <a href="${offerHref()}">${t("start.about")}</a></p>
    </div></div>`;
  }

  // ---------- customer app ----------
  function cvShell(inner, back) {
    return `<a class="skip" href="#main">${t("ui.skip")}</a>
    <header class="cv-top"><a class="brand" href="#/c"><span class="lg">${logoTile()}</span><span><b>${esc(db.biz.name)}</b><small>${t("cv.example")}</small></span></a><span class="sp"></span>${themeBtn()}${langSwitch("cv")}</header>
    <main class="cv-main" id="main">${back ? `<a class="back" href="#/c">${I.left}${t("ui.back")}</a>` : ""}${inner}</main>
    <footer class="cv-foot"><p>${t("cv.powered")} <a href="https://novopix.uk/?utm_source=desk&amp;utm_medium=app&amp;utm_campaign=desk-poweredby" target="_blank" rel="noopener">NovoPix</a></p><p style="margin-top:8px"><a href="#/b">${t("cv.toPanel")}</a> · <a href="#/">${t("cv.toStart")}</a></p></footer>`;
  }
  function vCustomer(r) {
    const m = db.biz.modules;
    const sub = r.split("/")[2] || "";
    const off = (k) => [cvShell(`<div class="card">${empty(I.info, t("cv.offTitle"), t("cv.offText"), `<a class="btn sec" href="#/c">${t("ui.back")}</a>`)}</div><h1 class="sr" tabindex="-1">${t("cv.offTitle")}</h1>`, true), t("cv.offTitle")];
    if (sub === "quote") return m.quotes ? [cvShell(cvQuote(), true), t("cv.quoteH")] : off();
    if (sub === "book") return m.bookings ? [cvShell(cvBook(), true), t("cv.bookH")] : off();
    if (sub === "card") return m.loyalty ? [cvShell(cvCard(), true), t("cv.cardH")] : off();
    const tiles = [
      m.quotes && ["quote", I.quote, t("cv.tQuote"), t("cv.tQuoteText")],
      m.bookings && ["book", I.cal, t("cv.tBook"), t("cv.tBookText")],
      m.loyalty && ["card", I.card, t("cv.tCard"), db.me.card ? t("cv.tCardHave", { n: cardOf().stamps, goal: db.biz.stampsGoal }) : t("cv.tCardText")],
    ].filter(Boolean);
    const body = `<section class="hero-c"><h1 tabindex="-1">${t("cv.hi")}</h1><p>${t("cv.heroText")}</p></section>
      ${tiles.length ? `<nav class="tiles" aria-label="${t("cv.menu")}">${tiles.map(([h, ic, b, s]) => `<a class="tile" href="#/c/${h}"><span class="ic">${ic}</span><span><b>${b}</b><span class="mut">${s}</span></span><span class="go">${I.chev}</span></a>`).join("")}</nav>`
        : `<div class="card">${empty(I.info, t("cv.noneTitle"), t("cv.noneText"))}</div>`}`;
    return [cvShell(body, false), t("cv.home")];
  }
  const cardOf = () => db.cards.find((c) => c.id === db.me.card) || null;

  function cvQuote() {
    const mine = db.me.quotes.map((id) => db.quotes.find((q) => q.id === id)).filter(Boolean).sort((a, b) => b.created - a.created);
    const sent = ui.quoteSent && db.quotes.find((q) => q.id === ui.quoteSent);
    const form = sent ? `<div class="card done-box"><div class="ok">${I.check}</div><h2>${t("cv.qDone")}</h2><p class="mut" style="margin:8px 0 18px">${t("cv.qDoneText", { no: sent.no })}</p><button class="btn sec" type="button" data-act="quote-again">${t("cv.qAgain")}</button></div>`
      : `<form class="card pad fg" data-form="quote" novalidate>
        <div><label class="f" for="q-name">${t("f.name")}</label><input class="in" id="q-name" name="name" autocomplete="name" required${inv("name")}>${fieldErr("name")}</div>
        <div><label class="f" for="q-contact">${t("f.contact")}<span class="hint">${t("f.contactHint")}</span></label><input class="in" id="q-contact" name="contact" autocomplete="tel" inputmode="email" required${inv("contact")}>${fieldErr("contact")}</div>
        <div><label class="f" for="q-desc">${t("f.desc")}<span class="hint">${t("f.descHint")}</span></label><textarea class="in" id="q-desc" name="desc" required${inv("desc")}></textarea>${fieldErr("desc")}</div>
        <div><span class="f" id="q-ph-l">${t("f.photo")}<span class="hint">${t("f.photoHint")}</span></span>
          <div class="file"><label class="btn sec sm" for="q-photo">${I.img}${t("f.addPhoto")}</label><input type="file" id="q-photo" name="photo" accept="image/*" aria-labelledby="q-ph-l" data-change="photo"><span class="mut small" id="q-photo-name">${t("f.noPhoto")}</span></div>
          <img id="q-photo-prev" class="photo" alt="" hidden></div>
        <button class="btn pri wide" type="submit">${t("cv.qSend")}</button>
      </form>`;
    const list = mine.length ? `<h2 style="margin:26px 0 12px">${t("cv.qMine")}</h2><div class="list">${mine.map((q) => `<article class="card item">
        <div class="item-top"><h3>${t("q.no", { no: q.no })}</h3>${badge(q.status)}</div>
        <p class="desc">${esc(tx(q, "desc"))}</p>
        ${q.status === "sent" || q.status === "accepted" ? `<div class="sep"></div><p><b>${t("cv.qPrice")}: ${money(q.amount)}</b></p>${tx(q, "reply") ? `<p class="desc mut">${esc(tx(q, "reply"))}</p>` : ""}` : ""}
        ${q.status === "sent" ? `<div class="row" style="margin-top:14px"><button class="btn pri sm" type="button" data-act="c-accept" data-id="${q.id}">${t("cv.qAccept")}</button><button class="btn sec sm" type="button" data-act="c-decline" data-id="${q.id}">${t("cv.qDecline")}</button></div>` : ""}
        ${q.status === "new" ? `<p class="mut small" style="margin-top:10px">${t("cv.qWaiting")}</p>` : ""}
      </article>`).join("")}</div>` : "";
    return `<div class="cv-h"><h1 tabindex="-1">${t("cv.quoteH")}</h1><p class="mut">${t("cv.quoteText")}</p></div>${form}${list}`;
  }

  function cvBook() {
    if (ui.lastBooking) {
      const b = db.bookings.find((x) => x.id === ui.lastBooking);
      if (b) return `<h1 class="sr" tabindex="-1">${t("cv.bookH")}</h1><div class="card done-box"><div class="ok">${I.check}</div><h2>${t("cv.bDone")}</h2>
        <p style="margin:10px 0 4px;font-size:18px"><b>${fDate(b.date, { weekday: "long", day: "numeric", month: "long" })}, ${b.time}</b></p>
        <p class="mut" style="margin-bottom:18px">${t("cv.bDoneText", { name: esc(db.biz.name) })}</p>
        <div class="row" style="justify-content:center"><button class="btn pri" type="button" data-act="ics" data-id="${b.id}">${I.dl}${t("cv.bIcs")}</button><button class="btn sec" type="button" data-act="book-again">${t("cv.bAgain")}</button></div></div>${myBookings()}`;
    }
    const days = bookDays();
    if (!ui.bookDate || !days.includes(ui.bookDate) || !slotsFor(ui.bookDate).length) ui.bookDate = days.find((d) => slotsFor(d).length) || null;
    const slots = ui.bookDate ? slotsFor(ui.bookDate) : [];
    if (ui.bookSlot && !slots.includes(ui.bookSlot)) ui.bookSlot = null;
    const dateBtns = days.map((d) => { const free = slotsFor(d).length; const dt = parseISO(d);
      return `<button type="button" class="date" data-act="b-date" data-d="${d}" aria-pressed="${d === ui.bookDate}" ${free ? "" : "disabled"} aria-label="${fDate(d, { weekday: "long", day: "numeric", month: "long" })}${free ? "" : ", " + t("cv.bFull")}"><small>${new Intl.DateTimeFormat(loc(), { weekday: "short" }).format(dt)}</small><b>${dt.getDate()}</b><small>${new Intl.DateTimeFormat(loc(), { month: "short" }).format(dt)}</small></button>`; }).join("");
    const pick = ui.bookDate ? `<h2 style="margin:18px 0 10px">${fDate(ui.bookDate, { weekday: "long", day: "numeric", month: "long" })}</h2>
      <div class="slots" role="group" aria-label="${t("cv.bTimes")}">${slots.map((s) => `<button type="button" class="slot" data-act="b-slot" data-t="${s}" aria-pressed="${s === ui.bookSlot}">${s}</button>`).join("")}</div>`
      : `<div class="card">${empty(I.cal, t("cv.bNone"), t("cv.bNoneText"))}</div>`;
    const form = ui.bookSlot ? `<form class="card pad fg" data-form="book" novalidate style="margin-top:18px">
        <p><b>${fDate(ui.bookDate, { weekday: "long", day: "numeric", month: "long" })}, ${ui.bookSlot}</b> · <span class="mut">${t("cv.bLen", { n: db.biz.hours.slot })}</span></p>
        <div><label class="f" for="b-name">${t("f.name")}</label><input class="in" id="b-name" name="name" autocomplete="name" required${inv("name")}>${fieldErr("name")}</div>
        <div><label class="f" for="b-phone">${t("f.phone")}</label><input class="in" id="b-phone" name="phone" type="tel" autocomplete="tel" required${inv("phone")}>${fieldErr("phone")}</div>
        <div><label class="f" for="b-note">${t("f.note")}<span class="hint">${t("f.optional")}</span></label><input class="in" id="b-note" name="note" maxlength="140"></div>
        <button class="btn pri wide" type="submit">${t("cv.bConfirm")}</button></form>` : (ui.bookDate ? `<p class="mut small" style="margin-top:12px">${t("cv.bPick")}</p>` : "");
    return `<div class="cv-h"><h1 tabindex="-1">${t("cv.bookH")}</h1><p class="mut">${t("cv.bookText")}</p></div>
      <div class="dates" role="group" aria-label="${t("cv.bDays")}">${dateBtns}</div>${pick}${form}${myBookings()}`;
  }
  function myBookings() {
    const mine = db.me.bookings.map((id) => db.bookings.find((b) => b.id === id)).filter((b) => b && b.status !== "cancelled" && b.date >= today()).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    if (!mine.length) return "";
    return `<h2 style="margin:26px 0 12px">${t("cv.bMine")}</h2><div class="list">${mine.map((b) => `<article class="card item"><div class="item-top"><div><h3>${fDate(b.date, { weekday: "long", day: "numeric", month: "long" })}, ${b.time}</h3><p class="mut small">${t("cv.bLen", { n: b.dur })}</p></div>${badge("booked")}</div>
      <div class="row" style="margin-top:12px"><button class="btn sec sm" type="button" data-act="ics" data-id="${b.id}">${I.dl}${t("cv.bIcs")}</button><button class="btn danger sm" type="button" data-act="c-cancel" data-id="${b.id}">${t("cv.bCancel")}</button></div></article>`).join("")}</div>`;
  }

  function cvCard() {
    const c = cardOf(), goal = db.biz.stampsGoal;
    if (!c) {
      return `<div class="cv-h"><h1 tabindex="-1">${t("cv.cardH")}</h1><p class="mut">${t("cv.cardText", { goal, reward: esc(tx(db.biz, "reward")) })}</p></div>
      <form class="card pad fg" data-form="card-new" novalidate>
        <div><label class="f" for="c-name">${t("f.name")}</label><input class="in" id="c-name" name="name" autocomplete="name" required${inv("name")}>${fieldErr("name")}</div>
        <div><label class="f" for="c-phone">${t("f.phone")}<span class="hint">${t("cv.cPhoneHint")}</span></label><input class="in" id="c-phone" name="phone" type="tel" autocomplete="tel" required${inv("phone")}>${fieldErr("phone")}</div>
        <button class="btn pri wide" type="submit">${t("cv.cCreate")}</button></form>
      <form class="card pad fg" data-form="card-find" novalidate style="margin-top:14px"><h2>${t("cv.cHave")}</h2>
        <div><label class="f" for="c-find">${t("f.phone")}</label><input class="in" id="c-find" name="phone" type="tel" autocomplete="tel" required${inv("find")}>${fieldErr("find")}</div>
        <button class="btn sec wide" type="submit">${t("cv.cFind")}</button></form>`;
    }
    const full = c.stamps >= goal;
    const stamps = Array.from({ length: goal }, (_, i) => `<i class="${i < c.stamps ? "on" : ""}">${i < c.stamps ? I.star : ""}</i>`).join("");
    return `<div class="cv-h"><h1 tabindex="-1">${t("cv.cardH")}</h1><p class="mut">${t("cv.cShow")}</p></div>
      <section class="lcard" aria-label="${t("cv.cardH")}"><div class="top"><div><p style="font-weight:800;opacity:.85">${esc(db.biz.name)}</p><p style="margin-top:4px">${esc(c.name)}</p></div><div style="text-align:right"><p style="font-size:12px;font-weight:800;opacity:.8;letter-spacing:.08em;text-transform:uppercase">${t("cv.cCode")}</p><p class="code">${esc(c.code)}</p></div></div>
      <div class="stamps" style="--n:${Math.min(goal, 6)}" role="img" aria-label="${t("cv.cStamps", { n: c.stamps, goal })}">${stamps}</div>
      <p class="rw">${full ? t("cv.cReady", { reward: esc(tx(db.biz, "reward")) }) : t("cv.cLeft", { n: goal - c.stamps, reward: esc(tx(db.biz, "reward")) })}</p></section>
      <div class="card pad" style="margin-top:14px;text-align:center"><div class="qr" id="qr" aria-label="${t("cv.cQr")}" role="img">${qrSvg(c.code)}</div><p class="mut small" style="margin-top:10px">${t("cv.cQrText")}</p></div>
      <p style="text-align:center;margin-top:14px"><button class="btn ghost sm" type="button" data-act="card-forget">${t("cv.cForget")}</button></p>`;
  }
  function qrSvg(text) {
    try { const q = window.qrcode(0, "M"); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
    catch { return ""; }
  }

  // ---------- business panel ----------
  function pnShell(tab, inner) {
    const tabs = enabledTabs();
    const counts = { quotes: db.quotes.filter((q) => q.status === "new").length };
    const link = (k, cls) => `<a href="#/b/${k}" ${k === tab ? 'aria-current="page"' : ""}>${TAB_ICON[k]}<span>${t("tab." + k)}</span>${counts[k] ? `<span class="cnt" aria-label="${t("ui.newCount", { n: counts[k] })}">${counts[k]}</span>` : ""}</a>`;
    return `<a class="skip" href="#main">${t("ui.skip")}</a>
    <header class="pn-top">${npLogo("#/")}<span class="sp"></span>
      <a class="btn sec sm" href="#/c">${I.user}<span>${t("pn.cv")}</span></a>${themeBtn()}${langSwitch("pn")}
      <button type="button" class="icon-btn" data-act="logout" aria-label="${t("pn.logout")}">${I.out}</button></header>
    <div class="pn-body"><nav class="side" aria-label="${t("pn.menu")}">${tabs.map((k) => link(k)).join("")}<p class="foot">${t("pn.demoNote")}</p></nav>
      <main class="pn-main" id="main">${inner}</main></div>
    <nav class="tabbar" aria-label="${t("pn.menu")}">${tabs.map((k) => link(k)).join("")}</nav>`;
  }
  function vPanel(r) {
    if (!db.authed) return [vLogin(), t("pn.loginH")];
    let tab = r.split("/")[2] || "";
    const tabs = enabledTabs();
    if (!tabs.includes(tab)) { tab = tabs[0]; history.replaceState(null, "", "#/b/" + tab); }
    const views = { jobs: pJobs, quotes: pQuotes, bookings: pBookings, loyalty: pLoyalty, settings: pSettings };
    return [pnShell(tab, views[tab]()), t("tab." + tab)];
  }
  function vLogin() {
    return `<div class="start" id="main"><div class="box">
      <div class="start-top">${npLogo("#/")}<div class="row">${themeBtn()}${langSwitch("pn")}</div></div>
      <form class="card pad fg" data-form="login" novalidate style="margin-top:28px;text-align:left">
        <h1 tabindex="-1">${t("pn.loginH")}</h1><p class="mut">${t("pn.loginText")}</p>
        <div><label class="f" for="l-user">${t("pn.user")}</label><input class="in" id="l-user" name="user" autocomplete="username" maxlength="40" required value="${esc(ui.loginUser || "")}"></div><div><label class="f" for="l-code">${t("pn.code")}<span class="hint">${t("pn.codeHint")}</span></label><input class="in" id="l-code" name="code" type="password" autocomplete="current-password" maxlength="40" required${inv("code")}>${fieldErr("code")}</div>
        <button class="btn pri wide" type="submit">${t("pn.login")}</button>
        <a class="btn ghost" href="#/">${I.left}${t("ui.back")}</a></form></div></div>`;
  }
  const head = (title, text, action = "") => `<div class="pn-head"><div><h1 tabindex="-1">${title}</h1>${text ? `<p class="mut">${text}</p>` : ""}</div>${action}</div>`;

  function pJobs() {
    if (!db.biz.modules.jobs) return "";
    const counts = Object.fromEntries(JOB_ST.map((s) => [s, db.jobs.filter((j) => j.status === s).length]));
    const list = db.jobs.filter((j) => ui.jobFilter === "all" || j.status === ui.jobFilter)
      .sort((a, b) => JOB_ST.indexOf(a.status) - JOB_ST.indexOf(b.status) || (a.date || "9999").localeCompare(b.date || "9999") || b.created - a.created);
    const kpi = (n, label) => `<div class="card kpi"><span>${label}</span><b>${n}</b></div>`;
    const ready = db.cards.filter((c) => c.stamps >= db.biz.stampsGoal).length;
    const todayN = db.bookings.filter((b) => b.status !== "cancelled" && b.date === today()).length;
    const kpis = `<div class="kpis">${kpi(db.quotes.filter((q) => q.status === "new").length, t("k.quotes"))}${kpi(todayN, t("k.today"))}${kpi(counts.progress, t("k.progress"))}${kpi(ready, t("k.rewards"))}</div>`;
    const chips = `<div class="chips" role="group" aria-label="${t("j.filter")}">${["all", ...JOB_ST].map((s) => `<button type="button" class="chip" data-act="j-filter" data-f="${s}" aria-pressed="${ui.jobFilter === s}">${s === "all" ? t("j.all") : t("st." + s)} <span class="n">${s === "all" ? db.jobs.length : counts[s]}</span></button>`).join("")}</div>`;
    const add = `<details class="card pad" style="margin-bottom:16px" ${ui.errors.jtitle ? "open" : ""}><summary style="cursor:pointer;font-weight:800;min-height:28px">${t("j.add")}</summary>
      <form class="fg" data-form="job" novalidate style="margin-top:14px">
        <div><label class="f" for="j-title">${t("j.title")}</label><input class="in" id="j-title" name="title" required${inv("jtitle")}>${fieldErr("jtitle")}</div>
        <div class="g2 st"><div><label class="f" for="j-cust">${t("j.customer")}</label><input class="in" id="j-cust" name="customer"></div><div><label class="f" for="j-date">${t("j.date")}</label><input class="in" id="j-date" name="date" type="date"></div></div>
        <button class="btn pri" type="submit">${I.plus}${t("j.addBtn")}</button></form></details>`;
    const items = list.length ? `<div class="list">${list.map((j) => `<article class="card item" data-job="${j.id}">
        <div class="item-top"><h3>${esc(tx(j, "title"))}</h3>${badge(j.status)}</div>
        <div class="meta">${j.customer ? `<span>${I.user}${esc(j.customer)}</span>` : ""}${j.contact ? `<span>${I.phone}${contactLink(j.contact)}</span>` : ""}${j.date ? `<span>${I.cal}${fDate(j.date)}${j.time ? ", " + j.time : ""}</span>` : ""}${j.quoteId ? `<span>${I.quote}${t("j.fromQuote")}</span>` : ""}${j.bookingId ? `<span>${I.clock}${t("j.fromBooking")}</span>` : ""}</div>
        <div class="g2 st" style="margin-top:14px"><div><label class="f" for="js-${j.id}">${t("j.status")}</label><select class="in" id="js-${j.id}" data-change="job-status" data-id="${j.id}">${JOB_ST.map((s) => `<option value="${s}" ${s === j.status ? "selected" : ""}>${t("st." + s)}</option>`).join("")}</select></div>
        <div><label class="f" for="jn-${j.id}">${t("j.note")}</label><input class="in" id="jn-${j.id}" data-change="job-note" data-id="${j.id}" value="${esc(tx(j, "note"))}" placeholder="${t("j.notePh")}"></div></div>
        <div class="row end" style="margin-top:10px"><button class="btn ghost sm" type="button" data-act="job-del" data-id="${j.id}">${I.trash}${t("ui.delete")}</button></div>
      </article>`).join("")}</div>` : `<div class="card">${empty(I.jobs, t("j.emptyH"), t("j.emptyText"))}</div>`;
    return head(t("tab.jobs"), t("j.lead")) + kpis + add + chips + items;
  }

  function pQuotes() {
    const open = (q) => q.status === "new" || q.status === "sent";
    const list = db.quotes.filter((q) => (ui.quoteFilter === "open" ? open(q) : !open(q))).sort((a, b) => b.created - a.created);
    const chips = `<div class="chips" role="group" aria-label="${t("j.filter")}">${[["open", t("q.open")], ["closed", t("q.closed")]].map(([k, l]) => `<button type="button" class="chip" data-act="q-filter" data-f="${k}" aria-pressed="${ui.quoteFilter === k}">${l} <span class="n">${db.quotes.filter((q) => (k === "open" ? open(q) : !open(q))).length}</span></button>`).join("")}</div>`;
    const items = list.length ? `<div class="list">${list.map((q) => `<article class="card item">
      <div class="item-top"><div><h3>${t("q.no", { no: q.no })} · ${esc(q.name)}</h3><div class="meta"><span>${I.phone}${contactLink(q.contact)}</span><span>${I.clock}${fStamp(q.created)}</span></div></div>${badge(q.status)}</div>
      <p class="desc">${esc(tx(q, "desc"))}</p>${q.photo ? `<img class="photo" src="${esc(q.photo)}" alt="${t("q.photoAlt")}">` : ""}
      ${q.status === "new" ? `<form class="fg" data-form="reply" data-id="${q.id}" novalidate style="margin-top:16px">
        <div class="g2 st"><div><label class="f" for="qa-${q.id}">${t("q.amount")}</label><input class="in" id="qa-${q.id}" name="amount" inputmode="decimal" placeholder="250" required${inv("amount-" + q.id)}>${fieldErr("amount-" + q.id)}</div>
        <div><label class="f" for="qm-${q.id}">${t("q.msg")}<span class="hint">${t("f.optional")}</span></label><input class="in" id="qm-${q.id}" name="reply" maxlength="300"></div></div>
        <div class="row"><button class="btn pri sm" type="submit">${I.mail}${t("q.send")}</button><button class="btn ghost sm" type="button" data-act="q-status" data-id="${q.id}" data-s="declined">${t("q.decline")}</button></div></form>`
      : `<div class="sep"></div><p><b>${t("cv.qPrice")}: ${money(q.amount || 0)}</b></p>${tx(q, "reply") ? `<p class="desc mut">${esc(tx(q, "reply"))}</p>` : ""}
        ${q.status === "sent" ? `<div class="row" style="margin-top:12px"><button class="btn pri sm" type="button" data-act="q-status" data-id="${q.id}" data-s="accepted">${t("q.markAcc")}</button><button class="btn sec sm" type="button" data-act="q-status" data-id="${q.id}" data-s="declined">${t("q.markDec")}</button></div><p class="mut small" style="margin-top:8px">${t("q.sentHint")}</p>` : ""}
        ${q.status === "accepted" ? `<p class="mut small" style="margin-top:8px">${t("q.accHint")} <a href="#/b/jobs">${t("tab.jobs")}</a></p>` : ""}`}
    </article>`).join("")}</div>` : `<div class="card">${empty(I.quote, ui.quoteFilter === "open" ? t("q.emptyOpen") : t("q.emptyClosed"), t("q.emptyText"))}</div>`;
    return head(t("tab.quotes"), t("q.lead")) + chips + items;
  }

  function pBookings() {
    const d = ui.calDate, h = db.biz.hours, works = h.days.includes(parseISO(d).getDay());
    const booked = db.bookings.filter((b) => b.status !== "cancelled" && b.date === d).sort((a, b) => a.time.localeCompare(b.time));
    let rows = [];
    if (works) for (let m = toMin(h.start); m + h.slot <= toMin(h.end); m += h.slot) {
      const b = booked.find((x) => toMin(x.time) === m) || booked.find((x) => overlaps(x, m, h.slot));
      if (b && rows.some((r) => r.b === b)) continue;
      rows.push({ time: fromMin(m), b });
    }
    booked.forEach((b) => { if (!rows.some((r) => r.b === b)) rows.push({ time: b.time, b }); });
    rows.sort((a, b) => a.time.localeCompare(b.time));
    const nav = `<div class="daynav"><button class="icon-btn" type="button" data-act="cal" data-n="-1" aria-label="${t("b.prev")}">${I.left}</button><p class="d" aria-live="polite">${fDate(d, { weekday: "long", day: "numeric", month: "long" })}</p><button class="icon-btn" type="button" data-act="cal" data-n="1" aria-label="${t("b.next")}">${I.chev}</button></div>
      <div class="row" style="margin:-4px 0 14px;justify-content:center"><button class="btn ghost sm" type="button" data-act="cal" data-n="0">${t("b.today")}</button></div>`;
    const body = rows.length ? `<div class="slots-day">${rows.map(({ time, b }) => b ? `<div class="sd"><time>${b.time}</time><div class="who"><b>${esc(b.name)}</b><span class="mut small">${contactLink(b.phone)}${tx(b, "note") ? " · " + esc(tx(b, "note")) : ""}</span></div><button class="btn danger sm" type="button" data-act="p-cancel" data-id="${b.id}">${t("b.cancel")}</button></div>`
      : `<div class="sd free"><time>${time}</time><span>${t("b.free")}</span></div>`).join("")}</div>`
      : `<div class="card">${empty(I.cal, t("b.closed"), t("b.closedText"))}</div>`;
    const upcoming = db.bookings.filter((b) => b.status !== "cancelled" && b.date >= today()).length;
    return head(t("tab.bookings"), t("b.lead", { n: upcoming })) + nav + body;
  }

  function pLoyalty() {
    const goal = db.biz.stampsGoal, f = ui.found && db.cards.find((c) => c.id === ui.found);
    const stampRow = (c) => `<div class="stamps" style="--stamp:#7a4bff">${Array.from({ length: goal }, (_, i) => `<i class="${i < c.stamps ? "on" : ""}">${i < c.stamps ? I.star : ""}</i>`).join("")}</div>`;
    const found = f ? `<div class="card pad" style="margin-top:14px" aria-live="polite"><div class="item-top"><div><h3>${esc(f.name)}</h3><p class="mut small">${esc(f.code)} · ${esc(f.phone)}</p></div><span class="badge b-${f.stamps >= goal ? "done" : "booked"}">${f.stamps}/${goal}</span></div>
      <div style="margin:14px 0">${stampRow(f)}</div>
      ${f.stamps >= goal ? `<p style="font-weight:700;margin-bottom:12px">${t("l.ready", { reward: esc(tx(db.biz, "reward")) })}</p><button class="btn pri" type="button" data-act="redeem" data-id="${f.id}">${I.gift}${t("l.redeem")}</button>`
        : `<button class="btn pri" type="button" data-act="stamp" data-id="${f.id}">${I.plus}${t("l.add")}</button>`}</div>` : "";
    const cards = [...db.cards].sort((a, b) => b.stamps - a.stamps);
    const list = cards.length ? `<div class="list">${cards.map((c) => `<button type="button" class="card item" data-act="pick-card" data-id="${c.id}" style="text-align:left;cursor:pointer;width:100%;border:1px solid var(--line)">
      <div class="item-top"><div><h3>${esc(c.name)}</h3><p class="mut small">${esc(c.code)}${c.redeemed ? " · " + t("l.redeemed", { n: c.redeemed }) : ""}</p></div><span class="badge b-${c.stamps >= goal ? "done" : "booked"}">${c.stamps}/${goal}</span></div>
      <div class="prog"><i style="width:${Math.min(100, (c.stamps / goal) * 100)}%"></i></div></button>`).join("")}</div>` : `<div class="card">${empty(I.card, t("l.emptyH"), t("l.emptyText"))}</div>`;
    return head(t("tab.loyalty"), t("l.lead")) + `<div class="grid-2"><div>
      <form class="card pad fg" data-form="lookup" novalidate><h2>${t("l.find")}</h2>
        <div><label class="f" for="l-q">${t("l.codeOrPhone")}<span class="hint">${t("l.codeHint")}</span></label><input class="in" id="l-q" name="q" autocomplete="off" required${inv("lookup")}>${fieldErr("lookup")}</div>
        <button class="btn pri" type="submit">${I.search}${t("l.findBtn")}</button></form>${found}
      <form class="card pad fg" data-form="card-settings" novalidate style="margin-top:14px"><h2>${t("l.settings")}</h2>
        <div class="g2 st"><div><label class="f" for="l-goal">${t("l.goal")}</label><select class="in" id="l-goal" name="goal">${[4, 5, 6, 8, 10, 12].map((n) => `<option ${n === goal ? "selected" : ""}>${n}</option>`).join("")}</select></div>
        <div><label class="f" for="l-reward">${t("l.reward")}</label><input class="in" id="l-reward" name="reward" maxlength="60" value="${esc(tx(db.biz, "reward"))}" required${inv("reward")}>${fieldErr("reward")}</div></div>
        <button class="btn sec" type="submit">${t("ui.save")}</button></form></div>
      <div><h2 style="margin-bottom:12px">${t("l.cards", { n: cards.length })}</h2>${list}</div></div>`;
  }

  const PRESETS = ["#f5a524", "#e5484d", "#2f7d4f", "#1f6feb", "#7a4bff", "#111827", "#d6409f", "#0e9aa7"];
  const DAYS = [1, 2, 3, 4, 5, 6, 0];
  function pSettings() {
    const b = db.biz, h = b.hours;
    const times = Array.from({ length: 33 }, (_, i) => fromMin(360 + i * 30)); // 06:00 to 22:00
    const dayName = (w) => new Intl.DateTimeFormat(loc(), { weekday: "short" }).format(new Date(2024, 0, 7 + w));
    const mod = (k) => `<div class="toggle"><span><b>${t("m." + k)}</b><span class="mut small">${t("m." + k + "Text")}</span></span><span class="sw"><input type="checkbox" role="switch" data-change="module" data-k="${k}" ${b.modules[k] ? "checked" : ""} aria-label="${t("m." + k)}"><i></i></span></div>`;
    return head(t("tab.settings"), t("s.lead"), `<a class="btn sec sm" href="#/c">${I.user}${t("pn.cv")}</a>`) + `<div class="grid-2"><div class="stack">
      <section class="card pad fg"><h2>${t("s.brand")}</h2>
        <div><label class="f" for="s-name">${t("s.name")}</label><input class="in" id="s-name" data-change="biz-name" value="${esc(b.name)}" maxlength="40"></div>
        <div><span class="f">${t("s.logo")}</span><div class="logo-prev"><span class="brand"><span class="lg">${logoTile()}</span></span>
          <label class="btn sec sm" for="s-logo">${I.img}${t("s.upload")}</label><input class="sr" type="file" id="s-logo" accept="image/*" data-change="logo-file">
          ${b.logo ? `<button class="btn ghost sm" type="button" data-act="logo-remove">${t("s.remove")}</button>` : ""}</div></div>
        <div><label class="f" for="s-logo-url">${t("s.logoUrl")}<span class="hint">${t("s.logoUrlHint")}</span></label><input class="in" id="s-logo-url" type="url" inputmode="url" data-change="logo-url" placeholder="https://" value="${b.logo && !b.logo.startsWith("data:") ? esc(b.logo) : ""}"></div>
        <div><span class="f" id="s-col-l">${t("s.color")}</span><div class="swatches" role="group" aria-labelledby="s-col-l">${PRESETS.map((c) => `<button type="button" class="swatch" style="background:${c}" data-act="color" data-c="${c}" aria-pressed="${c === b.color}" aria-label="${c}"></button>`).join("")}<input class="in" type="color" data-change="color" value="${esc(b.color)}" aria-label="${t("s.colorCustom")}"></div></div>
      </section>
      <section class="card pad"><h2>${t("s.modules")}</h2><p class="mut small" style="margin:4px 0 6px">${t("s.modulesText")}</p>${["quotes", "bookings", "loyalty", "jobs"].map(mod).join("")}</section>
      </div><div class="stack">
      <section class="card pad fg"><h2>${t("s.hours")}</h2>
        <div><span class="f" id="s-days-l">${t("s.days")}</span><div class="days" role="group" aria-labelledby="s-days-l">${DAYS.map((w) => `<label><input type="checkbox" data-change="day" data-w="${w}" ${h.days.includes(w) ? "checked" : ""}><span>${dayName(w)}</span></label>`).join("")}</div></div>
        <div class="g2"><div><label class="f" for="s-start">${t("s.start")}</label><select class="in" id="s-start" data-change="hours" data-k="start">${times.map((x) => `<option ${x === h.start ? "selected" : ""}>${x}</option>`).join("")}</select></div>
        <div><label class="f" for="s-end">${t("s.end")}</label><select class="in" id="s-end" data-change="hours" data-k="end">${times.map((x) => `<option ${x === h.end ? "selected" : ""}>${x}</option>`).join("")}</select></div></div>
        <div><label class="f" for="s-slot">${t("s.slot")}</label><select class="in" id="s-slot" data-change="hours" data-k="slot">${[30, 45, 60, 90, 120].map((n) => `<option value="${n}" ${n === h.slot ? "selected" : ""}>${t("s.min", { n })}</option>`).join("")}</select></div>
      </section>
      <section class="card pad fg"><h2>${t("s.lang")}</h2>
        <div><label class="f" for="s-clang">${t("s.clang")}</label><select class="in" id="s-clang" data-change="clang"><option value="auto" ${b.clientLang === "auto" ? "selected" : ""}>${t("s.auto")}</option><option value="en" ${b.clientLang === "en" ? "selected" : ""}>English</option><option value="pl" ${b.clientLang === "pl" ? "selected" : ""}>Polski</option></select></div></section>
      <section class="card pad fg"><h2>${t("s.data")}</h2><p class="mut small">${t("s.dataText")}</p>
        <div class="row"><button class="btn sec sm" type="button" data-act="export">${I.dl}${t("s.export")}</button><button class="btn danger sm" type="button" data-act="reset">${t("s.reset")}</button></div></section>
      <section class="card pad"><h2>${t("s.own")}</h2><p class="mut small" style="margin:6px 0 12px">${t("s.ownText")}</p><a class="btn pri sm" href="${offerHref()}">${t("s.ownBtn")}</a></section>
      </div></div>`;
  }

  // ---------- validation ----------
  const PHONE = /^[+()\d\s-]{7,20}$/;
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function fail(errs) { ui.errors = errs; render(); const k = Object.keys(errs)[0]; const el = document.querySelector(`[aria-describedby="e-${k}"]`); if (el) el.focus(); }
  const val = (f, n) => (f.elements[n] ? f.elements[n].value.trim() : "");

  // ---------- image helpers ----------
  function readImage(file, max, cb) {
    if (!file || !/^image\//.test(file.type)) return toast(t("err.image"));
    if (file.size > 15e6) return toast(t("err.big"));
    const fr = new FileReader();
    fr.onload = () => { const img = new Image(); img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
      cb(c.toDataURL("image/jpeg", 0.78));
    }; img.onerror = () => toast(t("err.image")); img.src = fr.result; };
    fr.readAsDataURL(file);
  }
  let pendingPhoto = "";

  // ---------- forms ----------
  const forms = {
    login(f) {
      ui.loginUser = val(f, "user");
      if (val(f, "user").toLowerCase() !== "admin" || val(f, "code") !== "demo") return fail({ code: t("err.code") });
      ui.errors = {}; db.authed = true; save(); go("/b/" + enabledTabs()[0]); toast(t("pn.welcome"));
    },
    quote(f) {
      const name = val(f, "name"), contact = val(f, "contact"), desc = val(f, "desc"), e = {};
      if (name.length < 2) e.name = t("err.name");
      if (!PHONE.test(contact) && !EMAIL.test(contact)) e.contact = t("err.contact");
      if (desc.length < 10) e.desc = t("err.desc");
      if (Object.keys(e).length) { const keep = pendingPhoto; fail(e); restore(f.dataset.form, { name, contact, desc }); pendingPhoto = keep; showPhoto(); return; }
      const q = { id: uid(), no: db.nextQuote++, name, contact, desc, photo: pendingPhoto, status: "new", amount: null, reply: "", created: Date.now() };
      db.quotes.unshift(q); db.me.quotes.push(q.id);
      if (!save()) { db.quotes.shift(); db.me.quotes.pop(); db.nextQuote--; q.photo = ""; return; }
      pendingPhoto = ""; ui.errors = {}; ui.quoteSent = q.id; render(); toast(t("cv.qDone"));
    },
    book(f) {
      const name = val(f, "name"), phone = val(f, "phone"), note = val(f, "note"), e = {};
      if (name.length < 2) e.name = t("err.name");
      if (!PHONE.test(phone)) e.phone = t("err.phone");
      if (Object.keys(e).length) { fail(e); restore("book", { name, phone, note }); return; }
      if (!slotsFor(ui.bookDate).includes(ui.bookSlot)) { ui.bookSlot = null; render(); return toast(t("err.slot")); }
      const b = { id: uid(), no: db.nextBooking++, date: ui.bookDate, time: ui.bookSlot, dur: db.biz.hours.slot, name, phone, note, status: "booked", created: Date.now() };
      db.bookings.push(b); db.me.bookings.push(b.id); if (db.biz.modules.jobs || true) jobFromBooking(b); save();
      ui.errors = {}; ui.lastBooking = b.id; ui.bookSlot = null; render(); toast(t("cv.bDone"));
    },
    "card-new"(f) {
      const name = val(f, "name"), phone = val(f, "phone"), e = {};
      if (name.length < 2) e.name = t("err.name");
      if (!PHONE.test(phone)) e.phone = t("err.phone");
      else if (db.cards.some((c) => norm(c.phone) === norm(phone))) e.phone = t("err.cardExists");
      if (Object.keys(e).length) { fail(e); restore("card-new", { name, phone }); return; }
      const c = { id: uid(), code: newCode(), name, phone, stamps: 0, redeemed: 0, created: Date.now() };
      db.cards.push(c); db.me.card = c.id; save(); ui.errors = {}; render(); toast(t("cv.cCreated"));
    },
    "card-find"(f) {
      const phone = val(f, "phone"), c = db.cards.find((x) => norm(x.phone) === norm(phone) && norm(phone).length >= 7);
      if (!c) { fail({ find: t("err.noCard") }); restore("card-find", { phone }); return; }
      db.me.card = c.id; save(); ui.errors = {}; render(); toast(t("cv.cFound"));
    },
    reply(f) {
      const q = db.quotes.find((x) => x.id === f.dataset.id); if (!q) return;
      const raw = val(f, "amount").replace(/[£\s,]/g, "").replace(/(\d)\.(?=\d{3}\b)/g, "$1"), amount = Number(raw.replace(",", "."));
      if (!raw || !isFinite(amount) || amount <= 0 || amount > 1e6) { fail({ ["amount-" + q.id]: t("err.amount") }); return; }
      q.amount = Math.round(amount * 100) / 100; q.reply = val(f, "reply"); q.status = "sent"; save(); ui.errors = {}; render(); toast(t("q.sentToast", { name: q.name }));
    },
    job(f) {
      const title = val(f, "title");
      if (title.length < 2) { fail({ jtitle: t("err.title") }); return; }
      db.jobs.unshift({ id: uid(), title, customer: val(f, "customer"), contact: "", date: val(f, "date"), time: "", status: "new", note: "", created: Date.now() });
      save(); ui.errors = {}; ui.jobFilter = "all"; render(); toast(t("j.added"));
    },
    lookup(f) {
      const q = val(f, "q").toUpperCase(), n = norm(q);
      const c = db.cards.find((x) => x.code.toUpperCase() === q || x.code.toUpperCase().replace("-", "") === q.replace(/[-\s]/g, "") || (n.length >= 4 && norm(x.phone).endsWith(n)));
      if (!c) { ui.found = null; fail({ lookup: t("err.noCard") }); restore("lookup", { q: val(f, "q") }); return; }
      ui.errors = {}; ui.found = c.id; render();
    },
    "card-settings"(f) {
      const reward = val(f, "reward");
      if (reward.length < 2) { fail({ reward: t("err.reward") }); return; }
      db.biz.stampsGoal = Number(val(f, "goal")) || 6; db.biz.reward = reward; delete db.biz.rewardK; save(); ui.errors = {}; render(); toast(t("ui.saved"));
    },
  };
  const norm = (p) => String(p).replace(/\D/g, "");
  function newCode() {
    const pre = (initials(db.biz.name) || "NP").slice(0, 2).padEnd(2, "X");
    let code; do { code = pre + "-" + String(1000 + Math.floor(Math.random() * 9000)); } while (db.cards.some((c) => c.code === code));
    return code;
  }
  function restore(form, values) {
    const f = document.querySelector(`form[data-form="${form}"]`); if (!f) return;
    for (const k in values) if (f.elements[k]) f.elements[k].value = values[k];
  }
  function showPhoto() {
    const img = $("#q-photo-prev"), name = $("#q-photo-name"); if (!img) return;
    if (pendingPhoto) { img.src = pendingPhoto; img.hidden = false; name.textContent = t("f.photoAdded"); }
  }

  // ---------- click actions ----------
  const actions = {
    lang(el) { localStorage.setItem("npdesk-lang-" + el.dataset.view, el.dataset.lang); if (el.dataset.view === "pn") localStorage.setItem("npdesk-lang-cv", el.dataset.lang); render(); },
    theme() { localStorage.setItem("npdesk-theme", theme() === "dark" ? "light" : "dark"); render(); },
    logout() { db.authed = false; save(); go("/"); },
    "quote-again"() { ui.quoteSent = null; ui.errors = {}; render(); },
    "c-accept"(el) { const q = db.quotes.find((x) => x.id === el.dataset.id); if (!q || q.status !== "sent") return; q.status = "accepted"; jobFromQuote(q); save(); render(); toast(t("cv.qAccepted")); },
    "c-decline"(el) { const q = db.quotes.find((x) => x.id === el.dataset.id); if (!q || q.status !== "sent") return; q.status = "declined"; save(); render(); toast(t("cv.qDeclined")); },
    "b-date"(el) { ui.bookDate = el.dataset.d; ui.bookSlot = null; ui.errors = {}; render(); },
    "b-slot"(el) { ui.bookSlot = el.dataset.t; ui.errors = {}; render(); const n = $("#b-name"); if (n) n.focus(); },
    "book-again"() { ui.lastBooking = null; render(); },
    "c-cancel"(el) { if (!confirm(t("cv.bCancelQ"))) return; if (cancelBooking(el.dataset.id)) { save(); if (ui.lastBooking === el.dataset.id) ui.lastBooking = null; render(); toast(t("cv.bCancelled")); } },
    ics(el) {
      const b = db.bookings.find((x) => x.id === el.dataset.id); if (!b) return;
      const dt = (d, hm) => d.replace(/-/g, "") + "T" + hm.replace(":", "") + "00";
      const end = fromMin(toMin(b.time) + (b.dur || 60));
      const e = (s) => String(s).replace(/[\\,;]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
      const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
      const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//NovoPix//Desk//EN", "BEGIN:VEVENT", `UID:${b.id}@desk.novopix.uk`, `DTSTAMP:${stamp}`, `DTSTART:${dt(b.date, b.time)}`, `DTEND:${dt(b.date, end)}`, `SUMMARY:${e(db.biz.name)}`, `DESCRIPTION:${e(t("cv.icsDesc", { name: db.biz.name }))}`, "BEGIN:VALARM", "TRIGGER:-PT2H", "ACTION:DISPLAY", `DESCRIPTION:${e(db.biz.name)}`, "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "booking.ics"; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    },
    "card-forget"() { if (!confirm(t("cv.cForgetQ"))) return; db.me.card = null; save(); render(); },
    "j-filter"(el) { ui.jobFilter = el.dataset.f; render(); },
    "q-filter"(el) { ui.quoteFilter = el.dataset.f; render(); },
    "q-status"(el) {
      const q = db.quotes.find((x) => x.id === el.dataset.id); if (!q) return;
      q.status = el.dataset.s; if (q.status === "accepted") jobFromQuote(q); save(); render();
      toast(q.status === "accepted" ? t("q.accToast") : t("q.decToast"));
    },
    "job-del"(el) { if (!confirm(t("j.delQ"))) return; db.jobs = db.jobs.filter((j) => j.id !== el.dataset.id); save(); render(); toast(t("j.deleted")); },
    cal(el) { const n = Number(el.dataset.n); ui.calDate = n === 0 ? today() : addDays(ui.calDate, n); render(); },
    "p-cancel"(el) { if (!confirm(t("b.cancelQ"))) return; if (cancelBooking(el.dataset.id)) { save(); render(); toast(t("b.cancelled")); } },
    "pick-card"(el) { ui.found = el.dataset.id; ui.errors = {}; render(); const s = $('[data-act="stamp"],[data-act="redeem"]'); if (s) s.focus(); },
    stamp(el) {
      const c = db.cards.find((x) => x.id === el.dataset.id); if (!c || c.stamps >= db.biz.stampsGoal) return;
      c.stamps++; save(); render(); toast(c.stamps >= db.biz.stampsGoal ? t("l.fullToast", { name: c.name }) : t("l.stampToast", { n: c.stamps, goal: db.biz.stampsGoal }));
      const s = $('[data-act="stamp"],[data-act="redeem"]'); if (s) s.focus();
    },
    redeem(el) { const c = db.cards.find((x) => x.id === el.dataset.id); if (!c) return; c.stamps = 0; c.redeemed++; save(); render(); toast(t("l.redeemToast")); },
    color(el) { db.biz.color = el.dataset.c; save(); render(); toast(t("ui.saved")); },
    "logo-remove"() { db.biz.logo = ""; save(); render(); toast(t("ui.saved")); },
    export() {
      const rows = [["type", "number", "date", "time", "name", "contact", "details", "status", "amount"]];
      db.quotes.forEach((q) => rows.push(["quote", q.no, new Date(q.created).toISOString().slice(0, 10), "", q.name, q.contact, tx(q, "desc"), q.status, q.amount ?? ""]));
      db.bookings.forEach((b) => rows.push(["booking", b.no, b.date, b.time, b.name, b.phone, tx(b, "note"), b.status, ""]));
      db.jobs.forEach((j) => rows.push(["job", "", j.date, j.time, j.customer, j.contact, tx(j, "title") + (tx(j, "note") ? " | " + tx(j, "note") : ""), j.status, ""]));
      db.cards.forEach((c) => rows.push(["loyalty", c.code, new Date(c.created).toISOString().slice(0, 10), "", c.name, c.phone, `${c.stamps}/${db.biz.stampsGoal}`, "", ""]));
      const csv = "﻿" + rows.map((r) => r.map((v) => { let s = String(v ?? ""); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }).join(",")).join("\r\n");
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "novopix-desk-export.csv"; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      toast(t("s.exported"));
    },
    reset() { if (!confirm(t("s.resetQ"))) return; const keepAuth = db.authed; lang = pickLang("pn"); db = seed(); db.authed = keepAuth; save(); Object.assign(ui, { jobFilter: "all", quoteFilter: "open", calDate: today(), bookDate: null, bookSlot: null, lastBooking: null, quoteSent: null, found: null, errors: {} }); lastIconKey = ""; render(); toast(t("s.resetDone")); },
  };

  // ---------- change handlers (settings save instantly) ----------
  const changes = {
    photo(el) { readImage(el.files[0], 1200, (u) => { pendingPhoto = u; showPhoto(); }); },
    "job-status"(el) { const j = db.jobs.find((x) => x.id === el.dataset.id); if (!j) return; j.status = el.value; save(); render(); toast(t("j.statusToast", { s: t("st." + j.status) })); },
    "job-note"(el) { const j = db.jobs.find((x) => x.id === el.dataset.id); if (!j) return; j.note = el.value.trim().slice(0, 300); delete j.noteK; delete j.noteV; save(); toast(t("ui.saved")); },
    module(el) { db.biz.modules[el.dataset.k] = el.checked; save(); render(); toast(el.checked ? t("s.on", { m: t("m." + el.dataset.k) }) : t("s.off", { m: t("m." + el.dataset.k) })); const s = document.querySelector(`[data-k="${el.dataset.k}"]`); if (s) s.focus(); },
    "biz-name"(el) { const v = el.value.trim(); if (v.length < 2) { el.value = db.biz.name; return toast(t("err.bizName")); } db.biz.name = v.slice(0, 40); save(); render(); toast(t("ui.saved")); },
    "logo-file"(el) { readImage(el.files[0], 256, (u) => { db.biz.logo = u; if (save()) { render(); toast(t("ui.saved")); } }); },
    "logo-url"(el) {
      const v = el.value.trim(); if (!v) return;
      if (!/^https:\/\/[^\s"'<>]+$/i.test(v)) { toast(t("err.url")); return; }
      const img = new Image(); img.onload = () => { db.biz.logo = v; save(); render(); toast(t("ui.saved")); }; img.onerror = () => toast(t("err.urlLoad")); img.src = v;
    },
    color(el) { if (/^#[0-9a-f]{6}$/i.test(el.value)) { db.biz.color = el.value.toLowerCase(); save(); render(); toast(t("ui.saved")); } },
    day(el) { const w = Number(el.dataset.w), d = new Set(db.biz.hours.days); el.checked ? d.add(w) : d.delete(w); db.biz.hours.days = [...d]; save(); toast(t("ui.saved")); },
    hours(el) {
      const h = { ...db.biz.hours, [el.dataset.k]: el.dataset.k === "slot" ? Number(el.value) : el.value };
      if (toMin(h.end) - toMin(h.start) < h.slot) { render(); return toast(t("err.hours")); }
      db.biz.hours = h; save(); toast(t("ui.saved"));
    },
    clang(el) { db.biz.clientLang = el.value; localStorage.removeItem("npdesk-lang-cv"); save(); toast(t("ui.saved")); },
  };

  // ---------- wiring ----------
  document.addEventListener("click", (e) => { const el = e.target.closest("[data-act]"); if (el && actions[el.dataset.act]) { e.preventDefault(); actions[el.dataset.act](el, e); } });
  document.addEventListener("submit", (e) => { const f = e.target.closest("form[data-form]"); if (f && forms[f.dataset.form]) { e.preventDefault(); forms[f.dataset.form](f); } });
  document.addEventListener("change", (e) => { const el = e.target.closest("[data-change]"); if (el && changes[el.dataset.change]) changes[el.dataset.change](el); });
  addEventListener("hashchange", () => { $("#toast").classList.remove("show"); ui.errors = {}; ui.quoteSent = null; ui.lastBooking = null; ui.found = null; pendingPhoto = ""; render(); });
  addEventListener("storage", (e) => { if (e.key === KEY) { load(); render(); } });
  sysDark.addEventListener?.("change", () => { if (!localStorage.getItem("npdesk-theme")) render(); });

  load();
  render();
})();
