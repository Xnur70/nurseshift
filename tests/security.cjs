// Security checks (needs Playwright). Usage: NODE_PATH=$(npm root -g) node tests/security.cjs
// Serves the folder over http, then tries hostile stored progress and hostile links,
// and confirms nothing runs, nothing leaves the site and the security policy is not broken.
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };

const fails = [];
const ok = (cond, msg) => { if (!cond) fails.push('FAIL ' + msg); };

// static checks on the files that ship
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const shipped = ['index.html', 'app.js', 'sim.js', 'cases.js', 'cases-er.js', 'cases-peds.js', 'cases-women.js', 'night.js', 'night-art.js'];
const all = shipped.map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
ok(/^<!DOCTYPE html>/.test(html) && /<head>[\s\S]*Content-Security-Policy[\s\S]*<\/head>/.test(html), 'CSP meta sits in <head>');
ok(/script-src 'self';/.test(html) && !/unsafe-eval/.test(html), 'scripts only from the site, no eval');
ok(/connect-src 'none'/.test(html), 'no network calls allowed');
ok(!/<script>(?!\s*<\/script>)/.test(html) && !/\son[a-z]+=/i.test(html), 'no inline scripts or inline event handlers');
ok(!/googleapis|gstatic|cdn\.|unpkg/.test(html), 'no third-party loads');
ok(!/\beval\(|new Function|document\.write|fetch\(|XMLHttpRequest|sendBeacon|WebSocket/.test(all), 'no eval, network or document.write in code');
ok(!/(api[_-]?key|secret|token|password|bearer)\s*[:=]/i.test(all), 'no keys or secrets in code');
ok(!/archive\//.test(html), 'archive not referenced');

const server = http.createServer((req, res) => {
  const p = path.normalize(path.join(ROOT, decodeURIComponent(req.url.split(/[?#]/)[0]) || '/'));
  const f = p.endsWith(path.sep) ? path.join(p, 'index.html') : p;
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const BASE = `http://127.0.0.1:${server.address().port}/index.html`;
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  const outside = [];
  ctx.on('request', r => { if (!r.url().startsWith(`http://127.0.0.1:${server.address().port}/`) && !/^(data|blob):/.test(r.url())) outside.push(r.url()); });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror ' + e.message));
  page.on('dialog', d => { errors.push('DIALOG ' + d.message()); d.dismiss(); });
  page.on('console', m => { if (m.type() === 'error') errors.push('console ' + m.text()); });
  await page.addInitScript(() => {
    window.__pwned = 0; window.__csp = [];
    document.addEventListener('securitypolicyviolation', e => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI));
  });

  await page.goto(BASE + '#');
  await page.waitForTimeout(400);
  const fontsOk = await page.evaluate(async () => { await document.fonts.ready; return document.fonts.check('16px "IBM Plex Sans Arabic"', 'مرحبا') && [...document.fonts].some(f => f.family.includes('IBM') && f.status === 'loaded'); });
  ok(fontsOk, 'self-hosted Arabic font loads under the policy');

  // hostile saved progress: markup in text, prototype keys, wrong types
  const evil = '"><img src=x onerror="window.__pwned=1"><script>window.__pwned=2</script>';
  await page.evaluate(evil => {
    localStorage.setItem('ns.case.fahad', `{"__proto__":{"polluted":1},"constructor":{"prototype":{"polluted":1}},"v":2,"tab":5,"why":${JSON.stringify(evil)},"metric":${JSON.stringify(evil)},"openDx":${JSON.stringify(evil)},"order":[${JSON.stringify(evil)},"x"],"links":{"__proto__":[1]},"found":"nope","attempts":[{"total":50,"date":${JSON.stringify(evil)}}],"sim":[${JSON.stringify(evil)}],"chart":"yes","measured":99}`);
    localStorage.setItem('ns.case.amal', '{not json');
    localStorage.setItem('ns.case.noora', `{"v":3,"tab":3,"submitted":true,"order":["gas","activity"],"links":{"gas":["oxygen"],"activity":["activity"]},"found":["oxygen","activity"],"rt":{"gas":${JSON.stringify(evil)},"activity":7,"__proto__":{"polluted":1}}}`);
    localStorage.setItem('ns.filter', JSON.stringify({ dept: evil, lv: evil }));
    localStorage.setItem('ns.lang', JSON.stringify(evil));
  }, evil);
  for (const h of ['#', '#cases', '#case-fahad', '#case-amal', '#case-noora', '#class', '#class-fahad']) {
    await page.goto(BASE + h); await page.waitForTimeout(250);
    for (const t of [1, 2, 3]) { if (h === '#case-fahad' && await page.locator(`[data-tab="${t}"]`).count()) { await page.click(`[data-tab="${t}"]`); await page.waitForTimeout(150); } }
  }
  await page.goto(BASE + '#case-fahad'); await page.waitForTimeout(250);
  ok(await page.locator('#app img[src="x"]').count() === 0, 'stored markup is not rendered as HTML');
  await page.goto(BASE + '#case-noora'); await page.reload(); await page.waitForTimeout(250); // reload: the home page already cached a state for each case
  ok(await page.locator('#app img[src="x"]').count() === 0 && (await page.locator('#app').innerText()).includes('onerror'), 'stored "related to" text shows as text, not HTML');
  await page.click('#revise'); await page.waitForTimeout(150);
  ok(await page.locator('#app img[src="x"]').count() === 0 && (await page.inputValue('[data-rt="gas"]')).includes('<img'), 'related-to box keeps hostile text inert');
  ok(await page.evaluate(() => ({}).polluted === undefined && Object.prototype.polluted === undefined), 'no prototype pollution');

  // hostile links
  for (const h of ['#case-<img src=x onerror=window.__pwned=3>', '#class-"><svg onload=window.__pwned=4>', '#javascript:window.__pwned=5', '#case-__proto__', '#case-constructor', '#class-toString']) {
    await page.goto(BASE + h); await page.waitForTimeout(200);
  }
  ok(await page.locator('#app').count() === 1 && (await page.locator('#app').innerText()).length > 20, 'app still renders after hostile links');

  // external links stay safe
  await page.goto(BASE + '#case-fahad');
  const pwned = await page.evaluate(() => window.__pwned);
  ok(pwned === 0, 'no injected code ran (got ' + pwned + ')');
  const csp = await page.evaluate(() => window.__csp);
  ok(csp.length === 0, 'no policy violations: ' + csp.join(', '));
  ok(outside.length === 0, 'no requests outside the site: ' + outside.slice(0, 3).join(', '));

  await browser.close(); server.close();
  const all2 = fails.concat(errors);
  if (all2.length) { console.log(all2.join('\n')); process.exit(1); }
  console.log('security: all checks passed');
})().catch(e => { console.error(e); server.close(); process.exit(1); });
