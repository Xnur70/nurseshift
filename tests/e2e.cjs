// Browser smoke test (needs Playwright). Usage: node tests/e2e.cjs <screenshots dir>
const { chromium } = require('playwright');
const path = require('path');
const BASE = 'file://' + path.join(__dirname, '..', 'index.html');
const out = process.argv[2] || '.';
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/fonts|ERR_FAILED/.test(m.text())) errors.push('console ' + m.text()); });
  page.on('dialog', d => { errors.push('DIALOG ' + d.message()); d.dismiss(); });
  const go = async h => { await page.goto(BASE + h); await page.waitForTimeout(300); };
  const shot = n => page.screenshot({ path: `${out}/${n}.png`, fullPage: false });
  const click = async sel => { await page.click(sel); await page.waitForTimeout(120); };
  const ok = (cond, msg) => { if (!cond) errors.push('FAIL ' + msg); };

  await go('#'); await shot('01-home-ar');
  ok(await page.locator('.home .case-card').count() === 6, 'home shows six case cards');
  await page.screenshot({ path: `${out}/01b-home-full.png`, fullPage: true });
  await go('#cases');
  ok(await page.locator('.case-card').count() === 12, '12 case cards');
  await shot('02-cases-ar');
  await click('[data-fdept="peds"]');
  ok(await page.locator('.case-card').count() === 3, 'peds filter shows 3');
  await click('[data-flv="3"]');
  ok(await page.locator('.case-card').count() === 1, 'peds + advanced shows 1');
  await shot('03-filter');
  await click('[data-fdept="all"]'); await click('[data-flv="all"]');

  // full run of a new case
  await go('#case-fahad');
  ok(await page.locator('.station .panel').count() === 5, 'station shows handover, chart, interview, results and observations together');
  ok(await page.locator('[data-lab="ketone"]').count() === 0 && await page.locator('.p-lab .lcard.locked').count() === 1, 'point-of-care result waits for the first observations');
  ok(await page.locator('[data-go="1"]').isDisabled(), 'respond locked until observations');
  await click('#openChart');
  await click('[data-q="meal"]'); await click('[data-q="swallow"]');
  await click('#measure'); await click('#measure');
  await click('[data-lab="ketone"]');
  ok(await page.locator('.p-lab .lres').count() === 1 && (await page.locator('.nb').innerText()).includes('Blood ketones 0.3'), 'opened result adds its finding to the notebook');
  ok(await page.locator('.p-chart.done, .p-talk.done, .p-obs.done, .p-lab.done').count() === 4, 'station panels marked done');
  await shot('04-station');
  await page.screenshot({ path: `${out}/04b-station-full.png`, fullPage: true });
  await click('[data-go="1"]');
  ok(await page.locator('.monitor').count() === 1, 'monitor shown');
  ok(await page.locator('.monitor canvas.wv').count() === 3, 'monitor draws ECG, pleth and resp waves');
  await shot('05-respond-start');
  await click('[data-sim="glucose"]');
  ok(await page.locator('#since .dch').count() >= 3 && await page.locator('#tile-rr .spark').count() === 1 && await page.locator('#nibp-t').count() === 1, 'monitor shows the change since the last step, live RR and automatic BP');
  await click('[data-sim="escalate"]');
  ok(await page.locator('.since-help').count() === 1, 'help due time shown after escalating');
  await page.waitForTimeout(200);
  await click('[data-sim="wait"]'); await click('[data-sim="obs"]');
  await shot('06-respond-mid');
  await click('[data-sim="end"]');
  ok(await page.locator('.res-top.care').count() === 1, 'debrief shown');
  const total = await page.locator('.res-top.care .dial b').textContent();
  await page.screenshot({ path: `${out}/07-debrief.png`, fullPage: true });
  await click('[data-go="2"]');
  for (const id of ['glucose', 'fluid', 'knowledge']) await click(`[data-add="${id}"]`);
  const chips = page.locator('[data-link="glucose"]');
  await chips.nth(0).click(); await page.locator('[data-link="fluid"]').nth(1).click(); await page.locator('[data-link="knowledge"]').nth(0).click();
  ok(await page.locator('[data-rt="glucose"]').count() === 0 && await page.locator('[data-rt="knowledge"]').count() === 1, 'related-to box only on problem-focused diagnoses');
  ok((await page.locator('.nanda[data-st="glucose"]').innerText()).includes('as evidenced by risk factors'), 'risk statement uses risk factors');
  await page.fill('[data-rt="knowledge"]', 'not knowing how to adjust insulin for exercise');
  ok((await page.locator('.nanda[data-st="knowledge"] .rf').textContent()) === 'not knowing how to adjust insulin for exercise', 'statement preview shows related to');
  await page.fill('#why', 'Glucose is low and falling.');
  await page.waitForTimeout(100);
  ok(!(await page.locator('#submit').isDisabled()), 'submit enabled');
  await click('#submit');
  await page.screenshot({ path: `${out}/08-result.png`, fullPage: true });
  ok(await page.locator('.care-h').count() === 1, 'result has patient response');
  ok(await page.locator('.nanda.ref').count() >= 3 && (await page.locator('.rvs').first().innerText()).includes('not knowing how to adjust insulin'), 'result shows reference NANDA-I statements and the student\'s related to');

  // persistence: reload keeps the scenario
  await page.reload(); await page.waitForTimeout(300);
  ok(await page.locator('.tab.on .tab-name').textContent() === 'النتيجة', 'result step restored after reload');
  await click('[data-tab="1"]');
  ok(await page.locator('.res-top.care .dial b').textContent() === total, 'scenario restored after reload');

  // repeat tests follow the patient (Noora: blood gas before and after oxygen)
  await page.evaluate(() => localStorage.removeItem('ns.case.noora'));
  await go('#case-noora'); await click('#measure'); await click('[data-lab="cxr"]');
  await click('[data-tab="1"]');
  await click('[data-sim="lab:abg"]'); await click('[data-sim="upright"]'); await click('[data-sim="oxygen"]'); await click('[data-sim="wait"]'); await click('[data-sim="lab:abg"]');
  const pao2 = await page.locator('.sim-res tbody tr').nth(2).locator('td.lv b').allTextContents();
  ok(pao2.length === 2 && +pao2[1] > +pao2[0], 'PaO2 rises on the repeat gas after oxygen (' + pao2.join(' → ') + ')');
  ok(await page.locator('.tl .tl-lab').count() === 2 && await page.locator('#tile-spo2 .spark .mk').count() === 2, 'tests in the timeline and actions marked on the trend');
  await shot('06b-noora-gas');
  // Hind: the ECG done in Respond becomes evidence
  await go('#case-hind'); await click('#measure'); await click('[data-tab="1"]'); await click('[data-sim="ecg"]');
  ok((await page.locator('.sim-res').innerText()).includes('ST depression') && (await page.locator('.nb').innerText()).includes('12-lead ECG: new ST depression'), 'ECG result shown and added to the notebook');
  await page.evaluate(() => localStorage.removeItem('ns.case.hind'));

  // English, infant case with drawn art
  await click('#lang');
  await go('#case-lama');
  await shot('09-lama-en');
  await click('#measure');
  await click('[data-tab="1"]'); await click('[data-sim="finish"]');
  await shot('10-lama-harm');

  // old saved state (before the Respond tab) migrates
  await page.evaluate(() => localStorage.setItem('ns.case.noora', JSON.stringify({ tab: 5, submitted: false, measured: 1, chart: true })));
  await go('#case-noora'); await page.reload(); await page.waitForTimeout(300);
  ok(await page.locator('.tab.on .tab-name').textContent() === 'Result', 'old tab index migrated');
  await page.evaluate(() => localStorage.setItem('ns.case.mariam', JSON.stringify({ v: 2, tab: 4, measured: 1, chart: true })));
  await go('#case-mariam'); await page.reload(); await page.waitForTimeout(300);
  ok(await page.locator('.tab.on .tab-name').textContent() === 'Respond', 'v2 Respond tab maps to the Respond step');

  // classroom live scenario
  await go('#class-saud');
  await click('#next');
  ok(await page.locator('.sl-lab .lcard').count() === 2, 'chart slide shows the results');
  await shot('11a-class-results');
  for (let i = 0; i < 3; i++) await click('#next');
  await click('[data-sim="escalate"]');
  await shot('11-class-respond');
  await click('#next');
  ok(await page.locator('#next').isDisabled(), 'summary is the last slide');
  ok(await page.locator('.sl-sum .rv').count() === 0 && await page.locator('[data-reveal]').count() === 2, 'summary starts hidden');
  await click('[data-reveal="rank"]'); await click('[data-reveal="acts"]');
  const saud = await page.evaluate(() => window.NS_CASES.find(c => c.id === 'saud'));
  ok(await page.locator('.sl-sum ol.rvs > li').count() === saud.diagnoses.filter(d => d.links.length).length, 'summary lists the reference ranking');
  ok(await page.locator('.sl-sum ol.rvs > li').first().textContent().then(x => x.includes(saud.diagnoses.find(d => d.id === saud.first).label)), 'first priority leads the summary');
  ok(await page.locator('.sl-sum li.k-key').count() === saud.sim.actions.filter(a => a.kind === 'key').length, 'summary lists the priority actions');
  ok(await page.locator('#tallyIn, [href^="#vote-"], [href^="#tally-"]').count() === 0, 'no answer counting left');
  await shot('11b-class-summary');

  // mobile
  await page.setViewportSize({ width: 390, height: 844 });
  await click('#lang');
  await go('#case-dalal'); await page.locator('#measure').scrollIntoViewIfNeeded(); await click('#measure');
  await shot('12a-mobile-station-ar');
  await click('[data-tab="1"]');
  await shot('12-mobile-respond-ar');
  await go('#cases'); await shot('13-mobile-cases');
  await go('#'); await shot('14-mobile-home');

  // tampered storage is ignored safely
  await page.evaluate(() => localStorage.setItem('ns.case.hind', JSON.stringify({ sim: ['<img src=x onerror=alert(1)>', 'ecg', 42], tab: '9', found: ['x'], order: [1] })));
  await go('#case-hind'); await page.reload(); await page.waitForTimeout(300);
  ok(await page.locator('.tab.on').count() === 1, 'tampered tab clamped');

  console.log(errors.length ? errors.join('\n') : 'E2E OK');
  await browser.close();
  process.exit(errors.length ? 1 : 0);
})();
