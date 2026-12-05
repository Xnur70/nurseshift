// Case data and scenario checks. Usage: node tests/cases.test.cjs
const assert = require('assert');
const { CASES, SIM } = require('./load.cjs')();
let n = 0; const check = (cond, msg) => { n++; assert.ok(cond, msg); };
const AR = /[؀-ۿ]/;
const pair = (p, where) => { check(Array.isArray(p) && p.length >= 2 && (AR.test(p[0]) || (p[0] === '«…»' && p[2])) && !AR.test(p[1]), `${where}: Arabic line + English gloss`); };

check(CASES.length === 12, '12 cases');
check(new Set(CASES.map(c => c.id)).size === 12, 'unique ids');
for (const d of ['er', 'peds', 'medsurg', 'women']) check(CASES.filter(c => c.dept === d).length === 3, `3 cases in ${d}`);
for (const l of [1, 2, 3]) check(CASES.some(c => c.lv === l), `level ${l} present`);

// NANDA-I 2024–2026 labels used by the cases (checked against the 2024–2026 list, 2026-12-04; faculty to confirm)
const NANDA = new Set(['Acute confusion', 'Acute pain', 'Chronic pain', 'Decreased activity tolerance', 'Excessive anxiety', 'Excessive fatigue burden',
  'Hyperthermia', 'Impaired gas exchange', 'Impaired gastrointestinal motility', 'Impaired physical mobility', 'Impaired skin integrity', 'Impaired swallowing',
  'Impaired urinary elimination', 'Inadequate fluid volume', 'Inadequate health knowledge', 'Inadequate nutritional intake', 'Ineffective airway clearance',
  'Ineffective breathing pattern', 'Ineffective chestfeeding', 'Ineffective infant feeding dynamics', 'Ineffective nausea self-management',
  'Ineffective peripheral tissue perfusion', 'Ineffective sleep pattern', 'Labor pain', 'Risk for adult falls', 'Risk for aspiration',
  'Risk for decreased cardiac output', 'Risk for excessive bleeding', 'Risk for impaired maternal-fetal dyad', 'Risk for impaired skin integrity',
  'Risk for inadequate fluid volume', 'Risk for ineffective blood glucose pattern self-management', 'Risk for ineffective cerebral tissue perfusion', 'Risk for shock']);
for (const c of CASES) {
  c.diagnoses.forEach(d => {
    const risk = /^Risk for /.test(d.label);
    check(NANDA.has(d.label), `${c.id}: ${d.label} is a NANDA-I 2024–2026 label`);
    if (d.links.length && !risk) check(typeof d.rf === 'string' && d.rf.length > 8, `${c.id}: ${d.id} has a related factor for its statement`);
    else check(d.rf === undefined, `${c.id}: ${d.id} needs no related factor`);
  });
}
for (const c of CASES) {
  const ev = Object.keys(c.evidence), id = c.id;
  const sources = [...c.chart.evidence, ...c.readings.flatMap(r => r.evidence), ...c.questions.flatMap(q => [...q.evidence, ...(q.follow ? q.follow.evidence : [])]),
    ...(c.results || []).flatMap(r => r.evidence || []), ...c.sim.actions.flatMap(a => a.report ? a.report.evidence || [] : [])];
  sources.forEach(k => check(ev.includes(k), `${id}: evidence ${k} is defined`));
  c.diagnoses.forEach(d => d.links.forEach(k => check(sources.includes(k), `${id}: ${d.id} link ${k} can be discovered`)));
  check(c.diagnoses.find(d => d.id === c.first).links.length > 0, `${id}: first priority is supported`);
  check(c.diagnoses.filter(d => d.links.length).length >= 2 && c.diagnoses.some(d => !d.links.length), `${id}: has supported and unsupported diagnoses`);
  c.vitals.forEach(v => check(v.values.length === c.readings.length, `${id}: ${v.label} has a value per reading`));
  pair(c.greeting, id + ' greeting');
  c.questions.forEach(q => { pair(q.reply, `${id} ${q.id}`); if (q.follow) pair(q.follow.reply, `${id} ${q.id} follow`); });
  ['name', 'setting', 'level', 'summary'].forEach(k => check(Array.isArray(c[k]) && AR.test(c[k][0]), `${id}: ${k} in both languages`));
  check(c.sources.length >= 2 && c.sources.every(([t, u]) => t && /^https:\/\//.test(u)), `${id}: https sources`);
  check(!JSON.stringify(c).includes('<'), `${id}: no markup in case data`);
  check(/^art\/[a-z-]+\.jpg$/.test(c.image) && require('fs').existsSync(require('path').join(__dirname, '..', c.image)), `${id}: portrait file exists`);

  // scenario
  const s = c.sim, ids = s.actions.map(a => a.id);
  check(new Set(ids).size === ids.length && !ids.some(x => ['obs', 'wait', 'end'].includes(x)), `${id}: action ids unique and not reserved`);
  check(s.actions.every(a => ['key', 'good', 'neutral', 'harm'].includes(a.kind) && a.label && a.why && a.min >= 1), `${id}: actions complete`);
  check(s.actions.filter(a => a.kind === 'key').length >= 2 && s.actions.some(a => a.kind === 'harm'), `${id}: has priority and unsafe actions`);
  s.actions.forEach(a => (a.requires || []).forEach(r => check(ids.includes(r), `${id}: ${a.id} requires ${r}`)));
  s.actions.filter(a => a.event).forEach(a => check(a.delay > 0, `${id}: ${a.id} event has a delay`));
  s.actions.filter(a => a.unsafeFrom != null).forEach(a => check(a.unsafe && a.unsafe.why, `${id}: ${a.id} unsafe feedback`));
  ['better', 'now', 'worse', 'critical'].forEach(b => { check(typeof s.look[b] === 'string', `${id}: look ${b}`); pair(s.say[b], `${id} say ${b}`); });
  const now = SIM.nowAnchor(c);
  check(Object.keys(now).includes('hr'), `${id}: heart rate on the monitor`);
  ['better', 'worse', 'critical'].forEach(b => Object.keys(s.anchors[b]).forEach(k => check(k in now, `${id}: anchor ${b}.${k} matches a chart vital`)));

  const keys = s.actions.filter(a => a.kind === 'key').sort((a, b) => (a.ideal || 5) - (b.ideal || 5)).map(a => a.id);
  const none = SIM.replay(c, ['end']), best = SIM.replay(c, [...keys, 'obs', 'end']), late = SIM.replay(c, ['wait', 'wait', 'wait', ...keys, 'end']);
  check(none.x >= 1, `${id}: no care deteriorates (${none.x})`);
  check(best.x <= -0.1, `${id}: prompt priority care improves (${best.x})`);
  check(late.x > best.x && late.x < none.x, `${id}: late care lands in between`);
  const ob = SIM.outcome(c, best), on = SIM.outcome(c, none);
  check(ob.total >= 90 && on.total <= 15 && on.safety === 0, `${id}: scores order (${ob.total} vs ${on.total})`);
  check(JSON.stringify(SIM.replay(c, best.cmds)) === JSON.stringify(best), `${id}: replay is deterministic`);
  check(SIM.run(c, best, 'end') === null && SIM.run(c, SIM.start(c), 'nope') === null, `${id}: refuses invalid commands`);
  const v = SIM.vitalsAt(c, 0); Object.keys(now).forEach(k => check(JSON.stringify(v[k]) === JSON.stringify(now[k]), `${id}: scenario starts at the last chart reading (${k})`));
}
// lab, ECG and imaging results
for (const c of CASES) {
  const id = c.id, R = c.results || [];
  check(R.length >= 1, `${id}: has results`);
  check(new Set(R.map(r => r.id)).size === R.length && R.every(r => /^[a-z0-9]+$/.test(r.id)), `${id}: result ids unique and plain`);
  R.forEach(r => {
    check(['lab', 'ecg', 'img'].includes(r.kind) && r.name, `${id}/${r.id}: kind and name`);
    check(!!r.pending !== !!(r.rows || r.report), `${id}/${r.id}: either pending or has content`);
    check(r.after == null || [1, 2].includes(r.after), `${id}/${r.id}: after is 1 or 2`);
    (r.rows || []).forEach(([test, value, unit, ref, flag]) => {
      check(test && value != null && typeof unit === 'string' && typeof ref === 'string', `${id}/${r.id}/${test}: row complete`);
      const num = /^[-+−]?\d+(\.\d+)?$/.test(value);
      if (num && ref) check(SIM.refRange(ref) !== null, `${id}/${r.id}/${test}: numeric result has a numeric range`);
      if (!num) check(flag === undefined ? ref === '' || value === ref : flag === 'A' && value !== ref, `${id}/${r.id}/${test}: text result flagged only when abnormal`);
    });
  });
  (c.sim.labs || []).forEach(l => {
    check(/^[a-z0-9]+$/.test(l.id) && l.name && l.label && l.min >= 1, `${id}: sim lab ${l.id} complete`);
    l.rows.forEach(([test, unit, ref, v, dp]) => check(Array.isArray(v) && v.length === 4 && v.every(Number.isFinite) && SIM.refRange(ref) && Number.isInteger(dp), `${id}: sim lab ${l.id} ${test} has 4 anchors and a range`));
    const st = SIM.replay(c, ['lab:' + l.id, 'wait', 'lab:' + l.id]);
    check(st.log.filter(e => e.kind === 'lab').length === 2 && st.cmds.length === 3, `${id}: ${l.id} can be repeated`);
    const out = SIM.outcome(c, st), base = SIM.outcome(c, SIM.replay(c, ['wait', 'wait']));
    check(out.key === base.key && out.safety === base.safety, `${id}: ordering a test is not scored as an action`);
    // results follow the patient: the worst value is at 'critical', the best at 'better'
    const better = SIM.labAt(c, l, -1), crit = SIM.labAt(c, l, 2), now = SIM.labAt(c, l, 0);
    l.rows.forEach((row, i) => check(+now[i][1] === row[3][1] && +better[i][1] === row[3][0] && +crit[i][1] === row[3][3], `${id}: ${l.id} ${row[0]} anchors`));
  });
  check(SIM.run(c, SIM.start(c), 'lab:nope') === null, `${id}: unknown test refused`);
}
check(SIM.flagOf('7.31', '7.35–7.45') === 'L' && SIM.flagOf('−6', '−2–2') === 'L' && SIM.flagOf('148', '0–5') === 'H' && SIM.flagOf('4.0', '3.5–5.1') === '', 'flags follow the reference range');
// the last step's effect is recorded for the monitor
const nooraC = CASES.find(c => c.id === 'noora');
const o2 = SIM.replay(nooraC, ['upright', 'oxygen']);
check(o2.prev && o2.prev.cmd === 'oxygen' && o2.x < o2.prev.x && SIM.rateAt(nooraC, o2) < 0, 'noora: oxygen turns the trend around at once');
check(SIM.MONITOR.includes('rr') && SIM.nibpAt({ t: 13 }) === 10, 'monitor shows RR continuously and BP every 5 minutes');
// a timing-dependent action: oral glucose becomes unsafe once Fahad is too drowsy
const fahad = CASES.find(c => c.id === 'fahad');
const lateGlucose = SIM.replay(fahad, ['wait', 'wait', 'wait', 'wait', 'glucose']);
check(lateGlucose.log.find(e => e.id === 'glucose').unsafe === true, 'fahad: late oral glucose is flagged unsafe');
console.log(`cases.test: ${n} checks passed`);
