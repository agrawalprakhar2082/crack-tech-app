// One tall page -> <outdir>/<name>.png (full page), <name>.pdf (a single page the same size) and <name>-N.png (1080x1350 pages for DMs), e.g. cheat sheets sent by DM.
// Usage: NODE_PATH=$(npm root -g) node sheet.js <abs html> <outdir> <name>   (the page's content lives in #p, 1080 px wide)
const { chromium } = require('playwright'); const { execFileSync } = require('child_process');
const [file, outdir, name] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1080, height: 1350 } });
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, async r => { const u = r.request().url(); const body = execFileSync('curl', ['-sS', '-A', 'Mozilla/5.0 Chrome/120', u]); await r.fulfill({ body, contentType: u.includes('googleapis') ? 'text/css' : 'font/woff2', headers: { 'access-control-allow-origin': '*' } }); });
  const p = await ctx.newPage(); await p.goto('file://' + file); await p.evaluate(() => document.fonts.ready);
  const h = await p.evaluate(() => Math.ceil(document.getElementById('p').getBoundingClientRect().height));
  await p.locator('#p').screenshot({ path: `${outdir}/${name}.png` });
  await p.pdf({ path: `${outdir}/${name}.pdf`, width: '1080px', height: `${h}px`, printBackground: true, pageRanges: '1' });
  // phone-sized pages for DMs (Instagram DMs take photos, not PDFs): cut between top-level blocks, at most 1350 px each
  const cuts = await p.evaluate(() => { const r = document.getElementById('p').getBoundingClientRect(); return [...document.getElementById('p').children].map(el => { const q = el.getBoundingClientRect(); return [Math.floor(q.top - r.top), Math.ceil(q.bottom - r.top)]; }); });
  const pages = []; let start = 0, last = 0;
  for (const [t, bt] of cuts) { if (bt + 14 - start > 1350 && last > start) { pages.push([start, last]); start = t - 14; } last = Math.min(h, bt + 14); }
  pages.push([start, h]);
  pages.forEach(([a, z], i) => execFileSync('convert', [`${outdir}/${name}.png`, '-crop', `1080x${z - a}+0+${a}`, '+repage', '-background', '#070a10', '-gravity', 'north', '-extent', '1080x1350', `${outdir}/${name}-${i + 1}.png`]));
  console.log('height', h, 'pages', pages.length); await b.close(); })();
