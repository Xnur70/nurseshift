/* NurseShift evolving-patient engine. Pure and deterministic: no DOM, no randomness, so a class
   sees the same patient and the Node tests can replay every case.

   Severity x: -1 = case.sim.anchors.better, 0 = the latest chart reading, 1 = anchors.worse, 2 = anchors.critical.
   Every simulated minute x moves by the case's drift (what happens with no effective care) plus the
   rate of each care effect that has started. Actions can also shift x at once (jump).
   Progress is stored as a list of commands and replayed, so a saved state is always consistent. */
(function (root) {
  'use strict';
  const NUM = ['spo2', 'rr', 'hr', 'bp', 'temp', 'glu'];
  const MONITOR = ['hr', 'spo2', 'rr']; // continuous on the bedside monitor; BP cycles every NIBP minutes; the rest update when observations are taken
  const NIBP = 5;
  const UNIVERSAL = { obs: 2, wait: 5 }; // minutes
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const r2 = v => Math.round(v * 1000) / 1000;

  function parseVal(v) {
    const m = String(v).match(/^(\d+(?:\.\d+)?)(?:\/(\d+))?/);
    return m ? (m[2] ? [+m[1], +m[2]] : +m[1]) : null;
  }
  // values at x = 0 come from the case's latest reading, so the scenario starts where the chart stops
  function nowAnchor(c) {
    const out = {}; const last = c.readings.length - 1;
    c.vitals.forEach(v => { if (v.key && NUM.includes(v.key)) { const p = parseVal(v.values[last]); if (p != null) out[v.key] = p; } });
    return out;
  }
  const lerp = (a, b, f) => Array.isArray(a) ? a.map((n, i) => n + (b[i] - n) * f) : a + (b - a) * f;
  function round(v) {
    const o = {};
    Object.keys(v).forEach(k => { o[k] = k === 'temp' ? Math.round(v[k] * 10) / 10 : Array.isArray(v[k]) ? v[k].map(Math.round) : Math.round(v[k]); });
    if (o.spo2 != null) o.spo2 = clamp(o.spo2, 50, 100);
    return o;
  }
  function vitalsAt(c, x, t) {
    const A = c.sim.anchors, now = nowAnchor(c);
    const [lo, hi, f] = x < 0 ? [A.better, now, x + 1] : x < 1 ? [now, A.worse, x] : [A.worse, A.critical, x - 1];
    const out = {};
    Object.keys(now).forEach(k => { out[k] = lerp(lo[k] != null ? lo[k] : now[k], hi[k] != null ? hi[k] : now[k], f); });
    if (t != null) { // a small, repeatable flicker so the monitor feels alive
      if (out.hr != null) out.hr += [0, 1, -1, 2, 0, -2, 1, -1][t % 8];
      if (out.spo2 != null && out.spo2 < 99) out.spo2 += [0, 0, 1, 0, -1, 0][t % 6];
    }
    return round(out);
  }
  function fmt(k, v) {
    if (v == null) return '–';
    return k === 'spo2' ? `${v}%` : k === 'rr' ? `${v}/min` : k === 'hr' ? (v > 0 ? `${v} bpm` : '–') : k === 'bp' ? `${v[0]}/${v[1]} mmHg` : k === 'temp' ? `${v.toFixed(1)} °C` : k === 'glu' ? `${v} mg/dL` : String(v);
  }
  const bucket = x => x <= -0.4 ? 'better' : x < 0.5 ? 'now' : x < 1.4 ? 'worse' : 'critical';
  const limitOf = c => c.sim.limit || 30;
  const startTime = c => c.sim.start || c.readings[c.readings.length - 1].time;
  function clock(c, t) {
    const [h, m] = startTime(c).split(':').map(Number); const all = (h * 60 + m + t) % 1440;
    return `${String(Math.floor(all / 60)).padStart(2, '0')}:${String(all % 60).padStart(2, '0')}`;
  }

  function start(c) {
    return { t: 0, x: 0, xs: [0], fx: [], log: [], fired: [], cmds: [], ended: false, last: { t: 0, v: vitalsAt(c, 0) }, prev: null };
  }

  /* ---------- results: reference ranges, flags and repeatable tests ---------- */
  const numOf = v => { const m = String(v).replace(/−/g, '-').match(/^[-+]?\d+(?:\.\d+)?$/); return m ? +m[0] : null; };
  // '7.35–7.45', '−2–2' or '0–5' → [lo, hi]; anything else (e.g. 'Negative') → null
  function refRange(ref) {
    const m = String(ref || '').replace(/−/g, '-').match(/^([-+]?\d+(?:\.\d+)?)\s*–\s*([-+]?\d+(?:\.\d+)?)$/);
    return m ? [+m[1], +m[2]] : null;
  }
  // H above range, L below, A abnormal (given in the data for results that are not numbers), '' within range
  function flagOf(value, ref, given) {
    if (given) return given;
    const v = numOf(value), r = refRange(ref);
    return v == null || !r ? '' : v > r[1] ? 'H' : v < r[0] ? 'L' : '';
  }
  const labOf = (c, id) => (c.sim.labs || []).find(l => l.id === id);
  // a repeatable test's values at severity x, interpolated between the four anchors like the vitals
  function labAt(c, lab, x) {
    const [i, f] = x < 0 ? [0, x + 1] : x < 1 ? [1, x] : [2, Math.min(1, x - 1)];
    return lab.rows.map(([test, unit, ref, v, dp]) => {
      const n = v[i] + (v[i + 1] - v[i]) * f, value = (Math.round(n * 10 ** dp) / 10 ** dp).toFixed(dp);
      return [test, value, unit, ref, flagOf(value, ref)];
    });
  }
  // blood pressure on the monitor: the last automatic cuff reading, every NIBP minutes
  const nibpAt = st => Math.floor(st.t / NIBP) * NIBP;
  const action = (c, id) => c.sim.actions.find(a => a.id === id);
  const did = (st, id) => st.log.some(e => e.kind === 'act' && e.id === id);
  function available(c, st, a) {
    return !st.ended && !did(st, a.id) && (a.requires || []).every(r => did(st, r));
  }
  function rateAt(c, st) {
    return (c.sim.drift || 0) + st.fx.reduce((sum, f) => sum + (st.t >= f.from && (f.until == null || st.t < f.until) ? f.rate : 0), 0);
  }
  function advance(c, st, minutes) {
    const frames = []; const limit = limitOf(c);
    for (let i = 0; i < minutes && st.t < limit; i++) {
      st.x = clamp(st.x + rateAt(c, st), -1, 2);
      st.t++;
      st.fx.forEach(f => { if (f.event && f.from === st.t) st.log.push({ t: st.t, kind: 'event', id: f.id }); });
      (c.sim.events || []).forEach(ev => {
        if (!st.fired.includes(ev.id) && st.x >= ev.atX) {
          st.fired.push(ev.id); st.x = clamp(st.x + (ev.jump || 0), -1, 2); st.log.push({ t: st.t, kind: 'alarm', id: ev.id });
        }
      });
      st.x = r2(st.x); st.xs.push(st.x);
      frames.push({ t: st.t, x: st.x });
    }
    if (st.t >= limit && !st.ended) { st.ended = true; st.log.push({ t: st.t, kind: 'end' }); }
    return frames;
  }
  // run one command: an action id, 'obs' (full set of observations), 'wait' or 'end'. Returns per-minute frames, or null if refused.
  function run(c, st, cmd) {
    if (st.ended || typeof cmd !== 'string') return null;
    const lab = cmd.slice(0, 4) === 'lab:' ? labOf(c, cmd.slice(4)) : null;
    if (cmd.slice(0, 4) === 'lab:' && !lab) return null;
    if (!lab && !['obs', 'wait', 'end'].includes(cmd)) { const a = action(c, cmd); if (!a || !available(c, st, a)) return null; }
    const prev = { t: st.t, x: st.x, cmd };
    let frames;
    if (cmd === 'obs') {
      st.log.push({ t: st.t, kind: 'obs-start' });
      frames = advance(c, st, UNIVERSAL.obs);
      st.last = { t: st.t, v: vitalsAt(c, st.x) };
      st.log.pop(); st.log.push({ t: st.t, kind: 'obs', v: st.last.v });
    } else if (cmd === 'wait') {
      st.log.push({ t: st.t, kind: 'wait' });
      frames = advance(c, st, UNIVERSAL.wait);
    } else if (lab) {
      frames = advance(c, st, lab.min || 2);
      st.log.push({ t: st.t, kind: 'lab', id: lab.id, x: st.x });
    } else if (cmd === 'end') {
      st.log.push({ t: st.t, kind: 'handover' });
      frames = advance(c, st, limitOf(c) - st.t);
    } else {
      const a = action(c, cmd);
      const unsafe = a.unsafeFrom != null && st.x >= a.unsafeFrom;
      const eff = unsafe ? (a.unsafe || {}) : a;
      st.log.push({ t: st.t, kind: 'act', id: a.id, unsafe });
      if (eff.jump) st.x = r2(clamp(st.x + eff.jump, -1, 2));
      if (eff.rate) {
        const from = st.t + (eff.delay || 0);
        st.fx.push({ id: a.id, from, until: eff.for ? from + eff.for : null, rate: eff.rate, event: !!eff.event && (eff.delay || 0) > 0 });
      }
      frames = advance(c, st, a.min || 1);
    }
    st.cmds.push(cmd); st.prev = prev;
    return frames;
  }
  function replay(c, cmds) {
    const st = start(c);
    (Array.isArray(cmds) ? cmds : []).slice(0, 200).forEach(cmd => run(c, st, cmd));
    return st;
  }

  /* ---------- debrief (simulation design choice, not a clinical standard) ----------
     45 priority actions, weighted by timing · 25 patient at the end · 15 re-evaluation · 15 safety */
  function outcome(c, st) {
    const limit = limitOf(c);
    const keys = c.sim.actions.filter(a => a.kind === 'key');
    const first = id => st.log.find(e => e.kind === 'act' && e.id === id);
    const timing = keys.map(a => {
      const e = first(a.id); const ideal = a.ideal != null ? a.ideal : 5;
      if (!e || e.unsafe) return { id: a.id, at: e ? e.t : null, credit: 0, late: false };
      const late = e.t > ideal;
      return { id: a.id, at: e.t, late, credit: late ? 1 - 0.6 * Math.min(1, (e.t - ideal) / Math.max(1, limit - ideal)) : 1 };
    });
    const key = Math.round(45 * timing.reduce((s, k) => s + k.credit, 0) / Math.max(1, keys.length));
    const patient = Math.round(25 * clamp((1 - st.x) / 1.4, 0, 1));
    const keyTimes = timing.filter(k => k.credit > 0).map(k => k.at);
    const firstKey = keyTimes.length ? Math.min(...keyTimes) : null;
    const obs = st.log.filter(e => e.kind === 'obs');
    const evaluation = firstKey != null && obs.some(e => e.t >= firstKey + 3) ? 15 : obs.length ? 6 : 0;
    const harms = st.log.filter(e => e.kind === 'act' && (e.unsafe || (action(c, e.id) || {}).kind === 'harm'));
    const acted = st.log.some(e => e.kind === 'act');
    const safety = acted ? Math.max(0, 15 - 8 * harms.length) : 0; // no credit for doing nothing
    return { key, patient, evaluation, safety, total: key + patient + evaluation + safety, status: bucket(st.x), timing, harms: harms.map(e => e.id) };
  }

  const api = { rateAt, start, run, replay, vitalsAt, nowAnchor, fmt, bucket, clock, outcome, available, did, action, MONITOR, NUM, UNIVERSAL, NIBP, limitOf, parseVal, refRange, flagOf, labOf, labAt, nibpAt };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.NS_SIM = api;
})(typeof window !== 'undefined' ? window : globalThis);
