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
    const adv = async () => { for (let i = 0; i < 40 && await page.evaluate(() => NightShift._test.G.mode === 'dialog'); i++) await page.keyboard.press('z'); };
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/night-handover-${lang}.png` });
    await adv();
    // walk with real keys a little and make sure the nurse moves
    const x0 = await page.evaluate(() => NightShift._test.G.px);
    await page.keyboard.down('ArrowRight'); await sleep(500); await page.keyboard.up('ArrowRight');
    ok(await page.evaluate(x => NightShift._test.G.px !== x, x0), lang + ': nurse walks');
    // teleport helper: stand in front of a bed / object and face it, then press z
    const go = async (tx, ty, dir) => { await page.evaluate(([tx, ty, dir]) => { const G = NightShift._test.G; G.px = tx * 16 + 8; G.py = ty * 16 + 12; G.dir = dir; }, [tx, ty, dir]); await adv(); await page.keyboard.press('z'); };
    const pick = async (labelIndex) => { await page.evaluate(i => { document.querySelectorAll('.nx-menu button')[i].click(); }, labelIndex); };
    const mode = () => page.evaluate(() => NightShift._test.G.mode);
    if (lang === 'ar') {
      // good shift
      const T = m => page.evaluate(m => { const G = NightShift._test.G; if (G.t < m) NightShift._test.tick(m - G.t); G.queue = []; }, m);
      await go(14, 9, 'd'); await adv(); // take glucose gel
      await go(10, 3, 'u'); await adv(); await pick(0); await pick(0); await adv(); await pick(2); // early glucose check (normal)
      await go(3, 3, 'u'); await adv(); await pick(0); await pick(0); await adv(); await pick(2); // Abu Salem obs
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/night-ward-${lang}.png` });
      await go(6, 8, 'd'); await pick(0); await pick(0); await adv(); // phone > Abu Salem > review now
      await go(15, 9, 'd'); await adv(); await go(17, 9, 'd'); await adv(); // kit, saline
      await go(3, 3, 'u'); await adv(); await pick(1); await pick(0); await adv(); await pick(1); await pick(1); await adv(); await pick(2); // cultures, bolus
      await T(22);
      await go(10, 3, 'u'); await adv(); await pick(0); await pick(0); await adv(); await pick(1); await pick(0); await adv(); await pick(2); // glucose low > gel
      const gelT = await page.evaluate(() => NightShift._test.G.t);
      await go(16, 3, 'u'); await adv(); await pick(0); await pick(2); await adv(); await pick(0); await pick(0); await adv(); await pick(1); await pick(1); await adv(); await pick(1); await pick(0); await adv(); await pick(2); // MAR, pain, ibuprofen, reposition
      await T(gelT + 15);
      await go(10, 3, 'u'); await adv(); await pick(0); await pick(0); await adv(); await pick(1); await pick(1); await adv(); await pick(2); // recheck, snack
      await go(3, 3, 'u'); await adv(); await pick(0); await pick(0); await adv(); await pick(2); // recheck obs after bolus
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/night-menu-${lang}.png` });
      await go(3, 7, 'd'); await adv(); await pick(1); await adv();
    } else {
      // poor shift: answer the bell, give paracetamol, then wait
      await go(16, 3, 'u'); await adv(); await pick(1); await pick(2); await adv(); await pick(2);
      await page.evaluate(() => NightShift._test.tick(95)); await adv();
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
    await page.goto(BASE + '#night'); await page.reload(); await page.waitForSelector('.nx-title');
    ok(!(await page.content()).includes('onerror=alert'), lang + ': stored data not rendered raw');
    ok(errs.length === 0, lang + ': no page errors ' + errs.join(' | '));
    ok(outside.length === 0, lang + ': no outside requests ' + outside.join(' '));
    await ctx.close();
  }
  await browser.close(); server.close();
  console.log(fails.length ? fails.join('\n') : 'night: all checks passed');
  process.exit(fails.length ? 1 : 0);
})();
