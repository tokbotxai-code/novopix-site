// Static checks for the NovoPix site: internal links, assets, JSON-LD, sitemap, one h1 per page.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
const root = resolve(process.argv[2] || '.');
const skip = new Set(['.git', '.github', 'node_modules', 'docs']);
const files = [];
(function walk(d) { for (const n of readdirSync(d)) { if (skip.has(n)) continue; const p = join(d, n); statSync(p).isDirectory() ? walk(p) : files.push(p); } })(root);
const htmls = files.filter(f => f.endsWith('.html'));
const errors = [];
const exists = (urlPath) => {
  let p = decodeURIComponent(urlPath.split('#')[0].split('?')[0]);
  if (!p) return true;
  const abs = join(root, p);
  if (existsSync(abs) && statSync(abs).isFile()) return true;
  if (p.endsWith('/') || !/\.[a-z0-9]+$/i.test(p)) return existsSync(join(abs, 'index.html'));
  return false;
};
for (const f of htmls) {
  const rel = f.slice(root.length);
  const s = readFileSync(f, 'utf8');
  const h1 = (s.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1 && !/^\/(demo|templates|lab)\//.test(rel) && !/http-equiv="refresh"/.test(s)) errors.push(`${rel}: ${h1} h1 elements`);
  for (const m of s.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) { try { JSON.parse(m[1]); } catch (e) { errors.push(`${rel}: invalid JSON-LD`); } }
  for (const m of s.matchAll(/(?:href|src)="([^"#][^"]*)"/g)) {
    const u = m[1];
    if (/[+'{]/.test(u)) continue;
    if (/^(https?:|mailto:|tel:|data:|javascript:|\/\/)/i.test(u)) { if (/^https?:\/\/(www\.)?novopix\.uk\//.test(u) && !exists(u.replace(/^https?:\/\/(www\.)?novopix\.uk/, ''))) errors.push(`${rel}: broken absolute link ${u}`); continue; }
    const target = u.startsWith('/') ? u : '/' + join(dirname(rel), u).replace(/\\/g, '/').replace(/^\//, '');
    if (!exists(target)) errors.push(`${rel}: broken link ${u}`);
  }
}
const sm = join(root, 'sitemap.xml');
if (existsSync(sm)) for (const m of readFileSync(sm, 'utf8').matchAll(/<loc>https?:\/\/[^/]+(\/[^<]*)<\/loc>/g)) if (!exists(m[1])) errors.push(`sitemap: missing ${m[1]}`);
console.log(`checked ${htmls.length} pages`);
errors.slice(0, 60).forEach(e => console.log('ERROR', e));
if (errors.length > 60) console.log(`... and ${errors.length - 60} more`);
process.exit(errors.length ? 1 : 0);
