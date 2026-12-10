// Night shift (pixel mode) checks. Usage: NODE_PATH=$(npm root -g) node tests/night.cjs [shots dir]
// Plays a good shift and a poor shift through the real page and checks scoring, errors and the policy.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), SHOTS = process.argv[2];
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const fails = []; const ok = (c, m) => { if (!c) fails.push('FAIL ' + m); };
const server = http.createServer((req, res) => {
  const p = path.normalize(path.join(ROOT, decodeURIComponent(req.url.split(/[?#]/)[0]) || '/'));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
});
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const BASE = `http://127.0.0.1:${server.address().port}/index.html`;
  const browser = await chromium.launch();
  for (const [lang, vp] of [['ar', { width: 1280, height: 900 }], ['en', { width: 390, height: 844 }]]) {
    const ctx = await browser.newContext({ viewport: vp, reducedMotion: 'reduce', hasTouch: vp.width < 500 });
    const page = await ctx.newPage(); const errs = [], outside = [];
    page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    page.on('request', r => { if (!r.url().startsWith(BASE.replace('/index.html', ''))) outside.push(r.url()); });
    await page.addInitScript(l => localStorage.setItem('ns.lang', JSON.stringify(l)), lang);
    await page.goto(BASE + '#night'); await page.waitForSelector('.nx-start');
    ok(await page.locator('.mainnav a[href="#night"].on').count() === 1, lang + ': nav link active');
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/night-title-${lang}.png` });
    await page.click('.nx-start');
    const G = f => page.evaluate(f);
    const adv = async () => { for (let i = 0; i < 60 && await G(() => { const g = NightShift._test.G; return g.ui && g.ui.k === 'dlg'; }); i++) await page.keyboard.press('z'); };
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/night-handover-${lang}.png` });
    await adv();
    ok(await G(() => NightShift._test.G.scene) === 'ward', lang + ': in the ward after the handover');
    const x0 = await G(() => NightShift._test.G.px);
    await page.keyboard.down('ArrowRight'); await sleep(500); await page.keyboard.up('ArrowRight');
    ok(await G(() => NightShift._test.G.px) !== x0, lang + ': nurse walks');
    const go = async (tx, ty, dir) => { await page.evaluate(([tx, ty, dir]) => { const g = NightShift._test.G; g.scene = 'ward'; g.px = tx * 16 + 8; g.py = ty * 16 + 12; g.dir = dir; }, [tx, ty, dir]); await adv(); await page.keyboard.press('z'); await sleep(30); };
    const btn = async i => { await page.click(`.nx-btns button[data-btn="${i}"]`); };
    const opt = async i => { await page.click(`.nx-menu button[data-opt="${i}"]`); };
    const item = async k => { const i = await page.evaluate(k => Object.keys(NightShift._test.G.items).filter(x => NightShift._test.G.items[x]).indexOf(k), k); await btn(2); await opt(i); await adv(); };
    const meet = async p => { await go({ S: 4, U: 13, R: 22 }[p], 3, 'u'); await adv(); ok(await G(() => NightShift._test.G.scene) === 'enc', lang + ': encounter with ' + p); };
    const leave = async () => { await adv(); await btn(3); await sleep(30); };
    const T = m => page.evaluate(m => { const g = NightShift._test.G; if (g.t < m) NightShift._test.tick(m - g.t); }, m);
    const mode = () => G(() => NightShift._test.G.scene);
    if (lang === 'ar') {
      await go(2, 13, 'u'); await adv(); // glucose gel from the med room
      ok(await G(() => NightShift._test.G.items.gel === true), 'gel collected');
      await meet('U'); await btn(0); await opt(0); await adv(); await leave(); // early glucose (normal)
      await meet('S'); if (SHOTS) await page.screenshot({ path: `${SHOTS}/night-enc-${lang}.png` });
      await btn(0); await opt(0); await adv(); await leave(); // obs
      await go(22, 13, 'd'); await opt(0); await opt(0); await adv(); // phone, Abu Salem, review now
      ok(await G(() => NightShift._test.G.orders.saline === true), 'doctor ordered fluids');
      await go(3, 13, 'u'); await adv(); await go(6, 13, 'u'); await adv(); // culture kit, saline
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/night-ward-${lang}.png` });
      await meet('S'); await item('kit'); await item('saline'); await leave();
      await T(22);
      await meet('U'); await btn(0); await opt(0); await adv(); await item('gel'); await leave();
      const gelT = await G(() => NightShift._test.G.t);
      await meet('R'); await btn(0); await opt(2); await adv(); await btn(0); await opt(0); await adv(); await btn(1); await opt(1); await adv(); await btn(1); await opt(0); await adv(); await leave();
      await T(gelT + 15);
      await meet('U'); await btn(0); await opt(0); await adv(); await btn(1); await opt(0); await adv(); await leave();
      await meet('S'); await btn(0); await opt(0); await adv(); await leave();
      await go(19, 13, 'd'); await opt(2); await adv();
    } else {
      await meet('R'); await btn(1); await opt(2); await adv(); await leave();
      await page.evaluate(() => NightShift._test.tick(95)); await sleep(100); await adv();
    }
    for (let i = 0; i < 10 && await mode() !== 'end'; i++) await adv();
    ok(await mode() === 'end', lang + ': shift ends');
    const r = await page.evaluate(() => NightShift._test.G.result);
    console.log(lang, 'score', r && r.total, JSON.stringify(r && r.sums), JSON.stringify(r.out.U.map(x=>x.got)));
    if (lang === 'ar') ok(r && r.total >= 95, 'good shift scores 85+ (got ' + (r && r.total) + ')');
    else { ok(r && r.total <= 25, 'poor shift scores low (got ' + (r && r.total) + ')'); ok(r.sums.X === 5, 'paracetamol harm counted'); }
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('ns.night')));
    ok(saved && saved.runs === 1 && saved.best === r.total, lang + ': best score saved');
    if (SHOTS) { await page.screenshot({ path: `${SHOTS}/night-end-${lang}.png`, fullPage: true }); }
    // leaving the mode stops the game loop and listeners
    await page.goto(BASE + '#cases'); await sleep(200);
    ok(await page.locator('.nx').count() === 0, lang + ': unmounts');
    // hostile saved data is ignored
    await page.evaluate(() => localStorage.setItem('ns.night', '{"best":"<img src=x onerror=alert(1)>","runs":-4,"__proto__":{"x":1}}'));
    await page.goto(BASE + '#night'); await page.reload(); await page.waitForSelector('.nx-start');
    ok(!(await page.content()).includes('onerror=alert'), lang + ': stored data not rendered raw');
    ok(errs.length === 0, lang + ': no page errors ' + errs.join(' | '));
    ok(outside.length === 0, lang + ': no outside requests ' + outside.join(' '));
    await ctx.close();
  }
  await browser.close(); server.close();
  console.log(fails.length ? fails.join('\n') : 'night: all checks passed');
  process.exit(fails.length ? 1 : 0);
})();
