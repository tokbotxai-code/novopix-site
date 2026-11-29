// Weekly check of the live site: every sitemap URL must answer 200.
const sm = await (await fetch('https://novopix.uk/sitemap.xml')).text();
const urls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const bad = [];
let i = 0;
await Promise.all(Array.from({ length: 6 }, async () => {
  while (i < urls.length) {
    const u = urls[i++];
    try { const r = await fetch(u, { redirect: 'follow' }); if (r.status !== 200) bad.push(`${r.status} ${u}`); }
    catch (e) { bad.push(`ERR ${u}`); }
  }
}));
console.log(`checked ${urls.length} URLs`);
bad.forEach(b => console.log('BAD', b));
process.exit(bad.length ? 1 : 0);
