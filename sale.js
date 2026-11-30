/* Promo bar (replaces the Black Friday script, 30.11.2026): a few free websites, customer pays hosting only. */
(function(){
if(document.documentElement.dataset.promoDone)return;document.documentElement.dataset.promoDone='1';
var pl=(document.documentElement.lang||'en').slice(0,2)==='pl';
var here=location.pathname;if(/free-websites|darmowe-strony/.test(here))return;
var css=document.createElement('style');
css.textContent='.promo-bar{position:fixed;top:0;left:0;right:0;z-index:70;height:36px;display:flex;align-items:center;justify-content:center;gap:12px;padding:0 12px;background:linear-gradient(90deg,#62e0ff,#7a4bff 60%,#bda6ff);color:#0b0a28;font:700 13px/1.2 Figtree,system-ui,sans-serif;text-align:center}.promo-bar a{color:inherit;text-decoration:underline;white-space:nowrap}body{padding-top:36px!important}header{top:36px!important}@media(max-width:520px){.promo-bar{font-size:11.5px;gap:8px}}';
document.head.appendChild(css);
var bar=document.createElement('div');bar.className='promo-bar';bar.setAttribute('role','region');bar.setAttribute('aria-label',pl?'Promocja':'Promotion');
bar.innerHTML=pl?'<span>Do 30 stron za darmo: płacisz tylko za hosting</span><a href="/pl/darmowe-strony/">Szczegóły</a>':'<span>Up to 30 websites built for free: you pay only for hosting</span><a href="/free-websites/">Details</a>';
document.body.insertBefore(bar,document.body.firstChild);
})();
