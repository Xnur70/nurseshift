/* NurseShift · Night shift (pixel mode).
   A small top-down ward drawn on a 320×192 canvas. Everything is drawn in code: no images, sounds or
   requests from outside. Patient speech is Saudi Arabic with an English gloss; clinical text is English.
   Exposes window.NightShift = { mount(el, lang), unmount() }. Only the best score is kept (ns.night). */
(function () {
'use strict';
const W = 320, H = 192, TS = 16, COLS = 20, ROWS = 12, START = 23 * 60, LENGTH = 90;
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const reduce = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ---------- saved data: best score, runs, sound (validated on read) ---------- */
function loadSave() {
  let o = null; try { o = JSON.parse(localStorage.getItem('ns.night')); } catch (e) {}
  const ok = o && typeof o === 'object' && !Array.isArray(o);
  const int = (v, max) => Number.isInteger(v) && v >= 0 && v <= max ? v : 0;
  return { best: ok ? int(o.best, 100) : 0, runs: ok ? int(o.runs, 99999) : 0, mute: ok ? o.mute === true : false };
}
function writeSave(s) { try { localStorage.setItem('ns.night', JSON.stringify({ v: 1, best: s.best, runs: s.runs, mute: s.mute })); } catch (e) {} }
let saved = loadSave();

/* ---------- interface text ---------- */
const L = {
  ar: {
    title: 'نوبة الليل', ward: 'الجناح ٤ · الساعة ١١ مساءً',
    intro: 'ثلاثة مرضى ونوبة طويلة. امشِ بين الغرف، قيّم، رتّب أولوياتك، وبلّغ في الوقت الصح. كل خطوة تاخذ وقت، والمرضى يتغيّرون وأنت مشغول.',
    start: 'ابدأ النوبة', resume: 'كمّل النوبة', best: 'أفضل نتيجة', runs: 'عدد النوبات',
    keys: 'الأسهم أو WASD للمشي · Z أو Enter للتفاعل · X أو Esc للرجوع',
    assess: 'قيّم', act: 'تدخّل', leave: 'اطلع', back: 'رجوع', min: 'د',
    idle: 'امشِ لسرير مريض أو لسعد عند المحطة واضغط Z.',
    carry: 'معك', none: 'لا شيء', sound: 'الصوت', restart: 'من جديد', sure: 'أكيد؟ اضغط مرة ثانية',
    callDr: 'اتصل بالطبيبة المناوبة', whichPt: 'تتصل بخصوص مين؟',
    reqNow: 'أبيك تجين تشوفينه الحين', reqFyi: 'بس حبيت أبلغك، وأنا براقب',
    askHand: 'عيد لي التسليم', endShift: 'سلّم النوبة الحين',
    resTitle: 'نهاية النوبة', score: 'النتيجة', again: 'نوبة جديدة', timeline: 'ماذا فعلت', priority: 'ترتيب الزيارات',
    safety: 'السلامة', outcome: 'حالة المريض', grades: ['تحتاج إعادة', 'نوبة صعبة', 'نوبة جيدة', 'نوبة ممتازة'],
    newBest: 'أفضل نتيجة جديدة!', firstSeen: 'أول زيارة', never: 'ما زرته', bell: 'جرس', alarm: 'إنذار',
    pad: 'أزرار التحكم', a: 'تفاعل', b: 'رجوع', clock: 'الساعة', note: 'نموذج تجريبي للتعليم فقط، الأرقام والسيناريو افتراضية.',
    nameS: 'أبو سالم', nameU: 'أم خالد', nameR: 'ريم', saad: 'سعد', dr: 'د. هدى', you: 'أنت',
    item: { gel: 'جل جلوكوز ١٥ جرام', kit: 'عدة مزرعة دم', saline: 'محلول ملحي ٥٠٠ مل', d10: 'دكستروز ١٠٪' },
  },
  en: {
    title: 'Night shift', ward: 'Ward 4 · 11 PM',
    intro: 'Three patients, one long night. Walk the ward, assess, set your priorities and escalate in time. Every step takes time, and patients change while you are busy.',
    start: 'Start shift', resume: 'Continue shift', best: 'Best score', runs: 'Shifts played',
    keys: 'Arrows or WASD to walk · Z or Enter to interact · X or Esc to go back',
    assess: 'ASSESS', act: 'ACT', leave: 'LEAVE', back: 'Back', min: 'min',
    idle: 'Walk up to a bed, or to Saad at the station, and press Z.',
    carry: 'Carrying', none: 'nothing', sound: 'Sound', restart: 'Restart', sure: 'Sure? Press again',
    callDr: 'Call the on-call doctor', whichPt: 'Which patient is the call about?',
    reqNow: 'Please come and review him now', reqFyi: 'Just letting you know, I will keep watching',
    askHand: 'Repeat the handover', endShift: 'Hand over now',
    resTitle: 'End of shift', score: 'Score', again: 'New shift', timeline: 'What you did', priority: 'Order of first visits',
    safety: 'Safety', outcome: 'Patient', grades: ['Try again', 'Tough shift', 'Good shift', 'Excellent shift'],
    newBest: 'New best score!', firstSeen: 'First visit', never: 'not visited', bell: 'call bell', alarm: 'alarm',
    pad: 'Controls', a: 'Interact', b: 'Back', clock: 'Time', note: 'Teaching prototype; all numbers and events are fictional.',
    nameS: 'Abu Salem', nameU: 'Umm Khalid', nameR: 'Reem', saad: 'Saad', dr: 'Dr. Huda', you: 'You',
    item: { gel: 'Glucose gel 15 g', kit: 'Blood culture kit', saline: 'Saline 0.9% 500 mL', d10: 'Dextrose 10%' },
  },
};
let lang = 'ar';
const tx = k => L[lang][k];
const who = k => ({ S: tx('nameS'), U: tx('nameU'), R: tx('nameR'), saad: tx('saad'), dr: tx('dr') })[k] || '';

/* ---------- map ---------- */
// # wall · corridor , room floor  D door  B bed  M monitor  S desk  T phone  C cabinet  K sink  P plant  W window
const MAP = (() => {
  const g = Array.from({ length: ROWS }, () => Array(COLS).fill('#'));
  const fill = (x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; };
  fill(1, 1, 5, 3, ','); fill(7, 1, 12, 3, ','); fill(14, 1, 18, 3, ',');
  [3, 10, 16].forEach(x => { g[4][x] = 'D'; g[1][x] = 'B'; g[2][x] = 'B'; g[1][x + 1] = 'M'; });
  [1, 5, 8, 12, 14, 18].forEach(x => { g[0][x] = 'W'; });
  fill(1, 5, 18, 6, '.'); fill(1, 7, 12, 10, '.'); fill(14, 8, 18, 10, ',');
  g[7][16] = 'D'; fill(2, 9, 5, 9, 'S'); g[9][6] = 'T';
  g[10][14] = 'C'; g[10][15] = 'C'; g[10][16] = 'K'; g[10][17] = 'C'; g[10][18] = 'C';
  g[7][1] = 'P'; g[10][9] = 'P'; g[10][12] = 'P';
  return g;
})();
const SOLID = new Set(['#', 'W', 'B', 'M', 'S', 'T', 'C', 'K', 'P']);
const tileAt = (tx_, ty) => (tx_ < 0 || ty < 0 || tx_ >= COLS || ty >= ROWS) ? '#' : MAP[ty][tx_];
const SAAD = { x: 3, y: 8 };
const ROOM_OF = x => x <= 5 ? 'S' : x <= 12 ? 'U' : 'R';
const DOOR = { S: 3, U: 10, R: 16 };
const CABINET = { 14: 'gel', 15: 'kit', 17: 'saline', 18: 'd10' };

/* ---------- pixel sprites ---------- */
function sprite(rows, pal) {
  const c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length;
  const x = c.getContext('2d');
  rows.forEach((r, y) => [...r].forEach((ch, i) => { if (pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(i, y, 1, 1); } }));
  return c;
}
function mirror(src) {
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const x = c.getContext('2d'); x.translate(src.width, 0); x.scale(-1, 1); x.drawImage(src, 0, 0); return c;
}
const PAL = { k: '#120c1c', h: '#2b3152', s: '#e2ad84', e: '#120c1c', r: '#873c50', R: '#6a2c3f', w: '#f4efe6', p: '#5a2436', b: '#241a26',
  H: '#2a1d18', D: '#3b2a22', N: '#2c4a7a', n: '#22375c', G: '#b9b9c6', K: '#1c1a22', o: '#e8abc0', q: '#d9d9e2' };
const BODY_D = ['.kRrrwwrrRk.', 'kRrrrrrrrrRk', 'ksRrrrrrrRsk', '.kRrrrrrrRk.', '..kppppppk..', '..kppkkppk..'];
const LEGS = [['..kpk..kpk..', '..kbk..kbk..'], ['.kpk....kpk.', '.kbk....kbk.'], ['..kpk..kpk..', '..kbk..kbk..'], ['...kpk..kpk.', '...kbk..kbk.']];
const HEAD_D = ['....kkkk....', '..kkhhhhkk..', '.khhhhhhhhk.', '.khsssssshk.', '.khsesseshk.', '.khsssssshk.', '.khhsssshhk.', '..khhhhhhk..'];
const HEAD_U = ['....kkkk....', '..kkhhhhkk..', '.khhhhhhhhk.', '.khhhhhhhhk.', '.khhhhhhhhk.', '.khhhhhhhhk.', '.khhhhhhhhk.', '..khhhhhhk..'];
const HEAD_S = ['....kkkk....', '...khhhhkk..', '..khhhhhhhk.', '..khhhssssk.', '..khhhssesk.', '..khhhsssssk', '..khhhssssk.', '...khhhhhk..'];
const BODY_S = ['...kRrrwrk..', '..kRrrrrrrk.', '..kRrrsrrrk.', '..kRrrrrrrk.', '...kppppk...', '...kpkkpk...'];
const LEGS_S = [['...kpk.kpk..', '...kbk.kbk..'], ['....kppk....', '....kbbk....']];
const nurse = {};
function buildSprites() {
  for (let f = 0; f < 4; f++) {
    nurse['d' + f] = sprite(HEAD_D.concat(BODY_D, LEGS[f]), PAL);
    nurse['u' + f] = sprite(HEAD_U.concat(BODY_D.map(r => r.replace(/ww/, 'rr')), LEGS[f]), PAL);
    nurse['r' + f] = sprite(HEAD_S.concat(BODY_S, LEGS_S[f % 2]), PAL);
    nurse['l' + f] = mirror(nurse['r' + f]);
  }
  nurse.saad = sprite(['............', '...kkkkkk...', '..kHHHHHHk..', '.kHHssssHHk.', '.kHsessesHk.', '.kssssssssk.', '..kssDDssk..', '...kssssk...',
    '.kNNNwwNNNk.', 'kNNNNNNNNNNk', 'ksNNNNNNNNsk', '.kNNNNNNNNk.', '..knnnnnnk..', '..knnkknnk..', '..knk..knk..', '..kbk..kbk..'], PAL);
  const head = (cloth, extra) => sprite(['..kkkk..', '.kcccck.', 'kcssssck', 'kcesseck', 'kcssssck', extra, '..kkkk..'], Object.assign({}, PAL, { c: cloth }));
  nurse.headS = head('#b9b9c6', '.kqssqk.');
  nurse.headU = head('#1c1a22', '.kcccck.');
  nurse.headR = head('#e8abc0', '.kcccck.');
}

/* ---------- sound: tiny square/triangle synth, no files ---------- */
let ac = null, nextNote = 0, noteIx = 0;
function audio() {
  if (saved.mute) return null;
  if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; try { ac = new A(); } catch (e) { return null; } }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  return ac;
}
function tone(freq, dur, type, vol, when) {
  const a = audio(); if (!a) return;
  const t0 = when || a.currentTime, o = a.createOscillator(), g = a.createGain();
  o.type = type || 'square'; o.frequency.value = freq; g.gain.setValueAtTime(vol || 0.035, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.02);
}
const VOICE = { S: 150, U: 260, R: 400, saad: 200, dr: 330, n: 520, you: 460 };
const SONG = [57, 60, 64, 60, 53, 57, 60, 57, 48, 52, 55, 52, 55, 59, 62, 59];
const midi = n => 440 * Math.pow(2, (n - 69) / 12);
function music() {
  if (!ac || saved.mute || !G || G.mode === 'title' || G.mode === 'end' || document.hidden) return;
  while (nextNote < ac.currentTime + 0.15) {
    if (nextNote < ac.currentTime) nextNote = ac.currentTime + 0.05;
    const n = SONG[noteIx % SONG.length];
    tone(midi(n), 0.24, 'triangle', 0.018, nextNote);
    if (noteIx % 4 === 0) tone(midi(n - 12), 0.5, 'square', 0.008, nextNote);
    noteIx++; nextNote += 0.3;
  }
}

/* ---------- game state ---------- */
let G = null;
function fresh() {
  return {
    mode: 'title', t: 0, walked: 0, px: 3 * TS + 8, py: 8 * TS - 1, dir: 'd', frame: 0, fAcc: 0,
    items: {}, orders: {}, queue: [], log: [], fired: {}, first: {}, bells: { R: false, U: false }, harms: [],
    S: { s: 0, vit: [], calls: [], cultAt: null, fluidAt: null, abxAt: null, drDue: null, team: false, urine: false, wound: false },
    U: { g: 80, cbg: [], gelAt: [], snackAt: null, d10At: null, mar: false, team: false, insulin: false, alertTreat: false },
    R: { p: 6, painAt: null, marAt: null, ibuAt: null, repoAt: null, paraAt: null },
  };
}
const clock = t => { const m = Math.floor(START + t) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const log = (p, en) => G.log.push({ t: G.t, p, en });

/* ---------- patient models (all deterministic) ---------- */
const fluidsOn = t => G.S.fluidAt != null && t - G.S.fluidAt < 20;
function stepPatients(dt) {
  const S = G.S, U = G.U, R = G.R, t = G.t;
  // Abu Salem: post-op sepsis, severity 0 → 1.15
  let rate = 1 / 42;
  if (fluidsOn(t)) rate = -0.03; else if (S.abxAt != null) rate = -0.004; else if (S.fluidAt != null) rate = 1 / 90;
  S.s = clamp(S.s + rate * dt, S.fluidAt != null ? 0.15 : 0, 1.15);
  // Umm Khalid: falling glucose after insulin with poor intake
  let dg = -1.1;
  const gel = U.gelAt.some(a => t - a >= 0 && t - a < 15);
  if (gel) dg = 3; else if (U.d10At != null && t - U.d10At < 5) dg = 12;
  else if (U.snackAt != null) dg = 0; else if (U.gelAt.length || U.d10At != null) dg = -0.45;
  U.g = clamp(U.g + dg * dt, 28, 160);
  // Reem: post-op pain
  let dp = 1 / 30;
  if (R.ibuAt != null && t - R.ibuAt < 20) dp = -0.15; else if (R.ibuAt != null) dp = 0;
  R.p = clamp(R.p + dp * dt, 2, 8);
}
function vitS() {
  const s = G.S.s, sc = Math.min(s, 1);
  return { hr: Math.round(98 + 36 * s), sbp: Math.round(118 - 36 * s), dbp: Math.round(72 - 18 * s), rr: Math.round(19 + 10 * s),
    spo2: Math.round(96 - 4 * s), temp: +(38 + 0.9 * sc).toFixed(1), avpu: s > 0.72 ? 'New confusion' : 'Alert' };
}
function vitU() {
  const g = G.U.g, low = Math.max(0, 70 - g);
  return { hr: Math.round(86 + low * 0.7), sbp: 134, dbp: 80, rr: 17, spo2: 97, temp: 36.7, avpu: g < 45 ? 'Responds to voice only' : g < 54 ? 'New confusion' : 'Alert' };
}
function vitR() { const p = G.R.p; return { hr: Math.round(80 + p * 2), sbp: 124 + Math.round(p), dbp: 80, rr: 18, spo2: 98, temp: 37.2, avpu: 'Alert' }; }
const VIT = { S: vitS, U: vitU, R: vitR };
function news2(v) {
  const rr = v.rr <= 8 ? 3 : v.rr <= 11 ? 1 : v.rr <= 20 ? 0 : v.rr <= 24 ? 2 : 3;
  const sp = v.spo2 <= 91 ? 3 : v.spo2 <= 93 ? 2 : v.spo2 <= 95 ? 1 : 0;
  const bp = v.sbp <= 90 ? 3 : v.sbp <= 100 ? 2 : v.sbp <= 110 ? 1 : v.sbp <= 219 ? 0 : 3;
  const hr = v.hr <= 40 ? 3 : v.hr <= 50 ? 1 : v.hr <= 90 ? 0 : v.hr <= 110 ? 1 : v.hr <= 130 ? 2 : 3;
  const cv = v.avpu === 'Alert' ? 0 : 3;
  const tp = v.temp <= 35 ? 3 : v.temp <= 36 ? 1 : v.temp <= 38 ? 0 : v.temp <= 39 ? 1 : 2;
  const parts = [rr, sp, bp, hr, cv, tp];
  return { total: parts.reduce((a, b) => a + b, 0), three: parts.includes(3), parts };
}
const alarmS = () => vitS().hr > 110 && !fluidsOn(G.t) && G.S.abxAt == null;
const swallow = () => G.U.g >= 45;

/* ---------- time and ward events ---------- */
function tick(min) {
  let left = min;
  while (left > 1e-6 && G.mode !== 'end') {
    const dt = Math.min(0.5, left); G.t += dt; left -= dt; stepPatients(dt); events();
  }
}
function once(k) { if (G.fired[k]) return false; G.fired[k] = true; return true; }
function events() {
  const t = G.t, S = G.S, U = G.U;
  if (t >= 2 && once('bellR') && G.R.ibuAt == null) { G.bells.R = true; ding(); G.queue.push(n('* يرن جرس الغرفة ٤٠٣. ضوء أصفر فوق باب ريم.', '* The call bell rings in room 403. A yellow light blinks over Reem\'s door.')); }
  if (t >= 10 && once('bellU') && !U.gelAt.length && U.d10At == null) { G.bells.U = true; ding(); G.queue.push(n('* جرس الغرفة ٤٠٢. أم خالد تنادي.', '* Call bell in room 402. Umm Khalid is calling.')); }
  if (alarmS() && once('alarmS')) { beep(); G.queue.push(n('* إنذار من شاشة أبو سالم في الغرفة ٤٠١. ضوء أحمر.', '* Abu Salem\'s monitor alarms in room 401. A red light flashes.')); }
  if (S.drDue != null && t >= S.drDue && once('drArrive')) {
    S.abxAt = t; log('S', 'Dr. Huda reviewed Abu Salem and gave the first antibiotic dose (sepsis pathway).');
    G.queue.push(s('dr', 'شفته. غالباً عنده إنتان من البطن. عطيته أول جرعة مضاد، وبنطلب له صورة. الله يعطيك العافية، بلّغتي بوقت.', 'I\'ve seen him. Likely an abdominal sepsis. I gave the first antibiotic dose and we\'ll get imaging. Thank you, you called in time.'));
    if (S.cultAt == null) G.queue.push(c('Blood cultures were not taken before the first antibiotic dose. Cultures taken after antibiotics are less likely to grow the organism.'));
  }
  if (S.s >= 1 && S.drDue == null && once('rrt')) {
    S.team = true; S.drDue = null; S.fluidAt = t; S.abxAt = t + 3;
    log('S', 'Saad called the rapid response team for Abu Salem (systolic BP in the 80s, new confusion).');
    G.queue.push(s('saad', 'أبو سالم ضغطه طايح ومو معنا! ناديت فريق الاستجابة السريعة، وهم معه الحين.', 'Abu Salem\'s pressure has dropped and he\'s not with us! I called the rapid response team; they\'re with him now.'));
  }
  if (U.g < 40 && U.d10At == null && once('teamU')) {
    U.team = true; U.d10At = t; log('U', 'Saad found Umm Khalid unresponsive; the doctor gave IV dextrose.');
    G.queue.push(s('saad', 'أم خالد ما ترد! فحصت السكر ٣٨. كلمت الدكتورة وعطيناها دكستروز بالوريد.', 'Umm Khalid isn\'t responding! Her sugar was 38. I called the doctor and we gave IV dextrose.'));
  }
  if (t >= LENGTH && once('end')) { G.queue.push(n('* الساعة ١٢:٣٠. سعد يجي يستلم منك.', '* It is 00:30. Saad comes to take over from you.')); G.endAfter = true; }
}

/* ---------- dialogue pages ---------- */
const n = (ar, en) => ({ k: 'n', ar, en });
const s = (w, ar, en) => ({ k: 's', w, ar, en });
const c = (en, w) => ({ k: 'c', en, w });
const v = (p, vit) => ({ k: 'v', p, vit });

/* ---------- DOM ---------- */
let root = null, cv = null, cx = null, base = null, box = null, raf = 0, last = 0, held = [], keyFn = null, upFn = null, visFn = null;
let dlg = null, menu = null;

function mount(el, language) {
  unmount();
  lang = language === 'en' ? 'en' : 'ar';
  if (!nurse.d0) buildSprites();
  if (!G) G = fresh();
  root = el;
  root.innerHTML = `<section class="nx" aria-label="${esc(tx('title'))}">
    <div class="nx-frame">
      <div class="nx-hud"><span class="nx-clock" aria-label="${esc(tx('clock'))}"></span><span class="nx-calls"></span><span class="nx-items"></span>
        <span class="nx-tools"><button type="button" class="nx-tb" data-nx="sound" aria-pressed="${!saved.mute}">♪ ${esc(tx('sound'))}</button><button type="button" class="nx-tb" data-nx="restart">${esc(tx('restart'))}</button></span></div>
      <div class="nx-stage"><canvas width="${W}" height="${H}" role="img" aria-label="${esc(tx('title'))}"></canvas><div class="nx-over" hidden></div></div>
      <div class="nx-box" aria-live="polite"></div>
      <div class="nx-pad" aria-label="${esc(tx('pad'))}">
        <div class="nx-dpad"><button type="button" data-nk="up" aria-label="up">▲</button><button type="button" data-nk="left" aria-label="left">◀</button><button type="button" data-nk="right" aria-label="right">▶</button><button type="button" data-nk="down" aria-label="down">▼</button></div>
        <div class="nx-ab"><button type="button" data-nk="back">${esc(tx('b'))}</button><button type="button" data-nk="ok">${esc(tx('a'))}</button></div>
      </div>
      <p class="nx-keys">${esc(tx('keys'))}</p>
    </div><p class="nx-note">${esc(tx('note'))}</p></section>`;
  cv = root.querySelector('canvas'); cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
  box = root.querySelector('.nx-box');
  base = drawBase();
  root.addEventListener('click', onClick);
  root.querySelectorAll('[data-nk]').forEach(b => {
    const k = b.dataset.nk;
    b.addEventListener('pointerdown', e => { e.preventDefault(); if (['up', 'down', 'left', 'right'].includes(k)) press(k); else input(k); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => release(k)));
  });
  keyFn = onKey; upFn = e => { const k = keyOf(e); if (k) release(k); };
  visFn = () => { held = []; };
  window.addEventListener('keydown', keyFn); window.addEventListener('keyup', upFn); window.addEventListener('blur', visFn);
  if (G.mode === 'end') showEnd(); else if (G.mode === 'title' || !G.started) showTitle(); else { G.mode = 'walk'; idle(); }
  last = performance.now(); raf = requestAnimationFrame(loop);
}
function unmount() {
  if (raf) cancelAnimationFrame(raf); raf = 0;
  if (keyFn) { window.removeEventListener('keydown', keyFn); window.removeEventListener('keyup', upFn); window.removeEventListener('blur', visFn); }
  keyFn = upFn = visFn = null; held = []; dlg = null; menu = null;
  if (G && (G.mode === 'dialog' || G.mode === 'menu')) G.mode = 'walk';
  if (G && G.mode === 'walk') G.queue = G.queue || [];
  root = cv = cx = box = null;
}

/* ---------- input ---------- */
function keyOf(e) {
  const k = e.key;
  if (k === 'ArrowUp' || k === 'w' || k === 'W') return 'up';
  if (k === 'ArrowDown' || k === 's' || k === 'S') return 'down';
  if (k === 'ArrowLeft' || k === 'a' || k === 'A') return 'left';
  if (k === 'ArrowRight' || k === 'd' || k === 'D') return 'right';
  if (k === 'z' || k === 'Z' || k === 'Enter' || k === ' ') return 'ok';
  if (k === 'x' || k === 'X' || k === 'Escape' || k === 'Backspace') return 'back';
  return null;
}
function onKey(e) {
  if (!root || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = keyOf(e); if (!k) return;
  if (e.target.tagName === 'BUTTON' && k === 'ok' && e.key !== 'z' && e.key !== 'Z') return; // Enter/Space on a focused button: its own click
  if (G.mode === 'end') return;
  if (G.mode === 'title') { if (k === 'ok') { e.preventDefault(); input('ok'); } return; }
  e.preventDefault();
  if (['up', 'down', 'left', 'right'].includes(k)) { if (e.repeat && G.mode === 'walk') return; press(k); }
  else if (!e.repeat) input(k);
}
function press(k) {
  if (G.mode === 'walk') { held = held.filter(x => x !== k); held.push(k); return; }
  if (G.mode === 'menu' && menu) moveSel(k);
}
function release(k) { held = held.filter(x => x !== k); }
function input(k) {
  audio();
  if (G.mode === 'title' && k === 'ok') { begin(); return; }
  if (G.mode === 'walk' && k === 'ok') { interact(); return; }
  if (G.mode === 'dialog' && dlg) { if (dlg.typing) { dlg.typing = false; renderPage(true); } else nextPage(); return; }
  if (G.mode === 'menu' && menu) { if (k === 'ok') { const o = menu.opts[menu.sel]; if (o && !o.off) o.fn(); else tone(110, 0.08); } else if (menu.back) menu.back(); }
}
function onClick(e) {
  const b = e.target.closest('button'); if (!b || !root) return;
  audio();
  const a = b.dataset.nx;
  if (a === 'sound') { saved.mute = !saved.mute; writeSave(saved); b.setAttribute('aria-pressed', !saved.mute); if (saved.mute && ac) { ac.suspend().catch(() => {}); } return; }
  if (a === 'restart') { if (b.dataset.sure) { G = fresh(); G.mode = 'title'; showTitle(); delete b.dataset.sure; b.textContent = tx('restart'); } else { b.dataset.sure = 1; b.textContent = tx('sure'); } return; }
  if (a === 'start') { begin(); return; }
  if (a === 'again') { G = fresh(); begin(); return; }
  if (b.dataset.opt != null && G.mode === 'menu' && menu) { const o = menu.opts[+b.dataset.opt]; menu.sel = +b.dataset.opt; if (o && !o.off) o.fn(); return; }
  if (b.dataset.nxnext != null && G.mode === 'dialog') { input('ok'); }
}

/* ---------- dialogue box ---------- */
function dialog(pages, then) {
  pages = pages.filter(Boolean);
  if (!pages.length) { if (then) then(); else idle(); return; }
  G.mode = 'dialog'; held = []; menu = null;
  dlg = { pages, i: 0, then, typed: 0, typing: true };
  renderPage();
}
function nextPage() {
  if (!dlg) return;
  dlg.i++;
  if (dlg.i < dlg.pages.length) { dlg.typed = 0; dlg.typing = true; renderPage(); return; }
  const then = dlg.then; dlg = null;
  if (G.queue.length) { const q = G.queue.splice(0); dialog(q, then); return; }
  if (G.endAfter) { finish(); return; }
  if (then) then(); else idle();
}
function mainText(p) { return p.k === 'n' ? (lang === 'ar' ? p.ar : p.en) : p.k === 's' ? p.ar : ''; }
function renderPage(full) {
  if (!box || !dlg) return;
  const p = dlg.pages[dlg.i];
  const typeable = p.k === 'n' || p.k === 's';
  if (!typeable || reduce()) dlg.typing = false;
  const txt = mainText(p), shown = dlg.typing && !full ? txt.slice(0, dlg.typed) : txt;
  let html = '';
  if (p.k === 'n') html = `<p class="nx-say nx-narr">${esc(shown)}</p>`;
  else if (p.k === 's') html = `<p class="nx-name">${esc(who(p.w))}</p><p class="nx-say" lang="ar" dir="rtl">«${esc(shown)}»</p>${dlg.typing ? '' : `<p class="nx-gloss" lang="en" dir="ltr">“${esc(p.en)}”</p>`}`;
  else if (p.k === 'c') html = `${p.w ? `<p class="nx-name">${esc(who(p.w))}</p>` : ''}<div class="nx-clin" lang="en" dir="ltr">${p.en.split('\n').map(l => `<p>${esc(l)}</p>`).join('')}</div>`;
  else if (p.k === 'v') html = vitalsHtml(p.p, p.vit);
  box.innerHTML = `<div class="nx-page">${html}</div><button type="button" class="nx-next" data-nxnext="1" aria-label="next">${dlg.typing ? '…' : '▼'}</button>`;
}
function vitalsHtml(p, vt) {
  if (vt.cbg != null) return `<p class="nx-name">${esc(who(p))}</p><div class="nx-clin" lang="en" dir="ltr"><p>Capillary blood glucose: <b class="${vt.cbg < 54 ? 'bad' : vt.cbg < 70 ? 'warn' : 'ok'}">${vt.cbg} mg/dL</b>${vt.cbg < 54 ? ' (level 2 hypoglycaemia)' : vt.cbg < 70 ? ' (hypoglycaemia)' : ''}</p></div>`;
  const ns = news2(vt), band = ns.total >= 7 ? 'high: emergency response' : ns.total >= 5 ? 'medium: urgent review' : ns.three ? 'low-medium: single red score' : 'low';
  const f = (lab, val, sc) => `<span class="nx-v ${sc >= 3 ? 'bad' : sc >= 1 ? 'warn' : 'ok'}"><i>${lab}</i>${val}</span>`;
  const P = ns.parts;
  return `<p class="nx-name">${esc(who(p))} · ${clock(G.t)}</p><div class="nx-clin" lang="en" dir="ltr"><p class="nx-vrow">${f('HR', vt.hr, P[3])}${f('BP', vt.sbp + '/' + vt.dbp, P[2])}${f('RR', vt.rr, P[0])}${f('SpO₂', vt.spo2 + '% air', P[1])}${f('T', vt.temp.toFixed(1) + ' °C', P[5])}${f('ACVPU', vt.avpu, P[4])}</p>
    <p>NEWS2 <b class="${ns.total >= 7 ? 'bad' : ns.total >= 5 || ns.three ? 'warn' : 'ok'}">${ns.total}</b> (${band})</p></div>`;
}

/* ---------- menus ---------- */
function showMenu(m) {
  G.mode = 'menu'; held = []; dlg = null;
  menu = Object.assign({ sel: 0 }, m);
  renderMenu();
}
function renderMenu() {
  if (!box || !menu) return;
  const m = menu;
  const opts = m.opts.map((o, i) => `<button type="button" data-opt="${i}" class="${i === m.sel ? 'sel' : ''}${o.off ? ' off' : ''}" aria-disabled="${!!o.off}"><span>${esc(o.label)}</span>${o.min ? `<small>${o.min} ${esc(tx('min'))}</small>` : ''}</button>`).join('');
  box.innerHTML = `${m.title ? `<p class="nx-name">${esc(m.title)}</p>` : ''}${m.text ? `<p class="nx-say nx-narr">${esc(m.text)}</p>` : ''}<div class="nx-menu ${m.row ? 'nx-row' : ''}" role="menu">${opts}</div>`;
}
function moveSel(k) {
  const m = menu, rtl = lang === 'ar';
  let d = 0;
  if (m.row) { if (k === 'left') d = rtl ? 1 : -1; if (k === 'right') d = rtl ? -1 : 1; }
  else { if (k === 'up') d = -1; if (k === 'down') d = 1; }
  if (!d) return;
  m.sel = (m.sel + d + m.opts.length) % m.opts.length; tone(660, 0.04, 'square', 0.02); renderMenu();
}
function idle() {
  G.mode = 'walk'; menu = null; dlg = null;
  if (G.queue.length) { dialog(G.queue.splice(0)); return; }
  if (G.endAfter) { finish(); return; }
  if (box) box.innerHTML = `<p class="nx-say nx-narr nx-dim">* ${esc(tx('idle'))}</p>`;
}

/* ---------- starting ---------- */
function showTitle() {
  const o = root.querySelector('.nx-over'); o.hidden = false; o.parentNode.classList.add('covered');
  o.innerHTML = `<div class="nx-title"><h2>${esc(tx('title'))}</h2><p class="nx-ward">${esc(tx('ward'))}</p><p>${esc(tx('intro'))}</p>
    <button type="button" class="nx-start" data-nx="start">♥ ${esc(G.started ? tx('resume') : tx('start'))}</button>
    ${saved.runs ? `<p class="nx-best">${esc(tx('best'))}: <b>${saved.best}</b> · ${esc(tx('runs'))}: ${saved.runs}</p>` : ''}</div>`;
  box.innerHTML = '';
  root.querySelector('.nx-pad').hidden = false;
  G.mode = 'title';
}
function begin() {
  if (root) root.querySelector('.nx-pad').hidden = false;
  const o = root && root.querySelector('.nx-over'); if (o) { o.hidden = true; o.innerHTML = ''; o.parentNode.classList.remove('covered'); }
  if (G.started) { idle(); return; }
  G.started = true; G.mode = 'walk';
  nextNote = 0; noteIx = 0;
  dialog(handover(), () => idle());
}
function handover() {
  return [
    s('saad', 'مساك الله بالخير! هذا التسليم، عندك ثلاث مرضى الليلة.', 'Good evening! Here\'s the handover, you have three patients tonight.'),
    c('Room 401 · Abu Salem, 68 M · Day 1 after bowel resection.\n22:00 obs: HR 96, BP 120/74, RR 19, T 37.9 °C. "A bit quiet, says he\'s cold."\nUrine since 20:00: not measured yet.', 'saad'),
    c('Room 402 · Umm Khalid, 58 F · Type 2 diabetes, admitted with leg cellulitis.\nInsulin aspart 8 units with dinner at 18:00; glargine 20 units at 21:00. Ate about a quarter of her dinner.', 'saad'),
    c('Room 403 · Reem, 29 F · Laparoscopic appendectomy this afternoon.\nParacetamol 1 g IV given at 22:30. Wants to sleep, "pain is OK".', 'saad'),
    s('saad', 'التلفون جنبي لو احتجتي الدكتورة هدى. الأغراض في غرفة الأدوية تحت يمين. الله يعينك!', 'The phone\'s next to me if you need Dr. Huda. Supplies are in the med room, bottom right. Good luck!'),
  ];
}

/* ---------- interaction in the ward ---------- */
function facing() {
  const d = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] }[G.dir];
  const fx = Math.floor((G.px + d[0] * 11) / TS), fy = Math.floor((G.py - 4 + d[1] * 11) / TS);
  return { x: fx, y: fy, ch: tileAt(fx, fy) };
}
function target() {
  const f = facing();
  if (f.x === SAAD.x && f.y === SAAD.y) return { k: 'saad' };
  if (f.ch === 'B' || f.ch === 'M') return { k: 'pt', p: ROOM_OF(f.x) };
  if (f.ch === 'T') return { k: 'phone' };
  if (f.ch === 'S') return { k: 'saad' };
  if (f.ch === 'C') return { k: 'cab', item: CABINET[f.x] };
  if (f.ch === 'K') return { k: 'sink' };
  if (f.ch === 'P') return { k: 'plant' };
  if (f.ch === 'W') return { k: 'window' };
  return null;
}
function interact() {
  const tg = target(); if (!tg) return;
  tone(880, 0.05, 'square', 0.025);
  if (tg.k === 'pt') return openPatient(tg.p);
  if (tg.k === 'saad') return saadMenu();
  if (tg.k === 'phone') return phoneMenu();
  if (tg.k === 'cab') return cabinet(tg.item);
  if (tg.k === 'sink') { tick(0.5); return dialog([n('* تغسلين يدينك. ثلاثون ثانية، مثل ما تعلمتي.', '* You wash your hands. Thirty seconds, as taught.')]); }
  if (tg.k === 'plant') return dialog([n('* نبتة بلاستيك. أحد كاتب عليها «لا تسقوني».', '* A plastic plant. Someone wrote "do not water" on the pot.')]);
  if (tg.k === 'window') return dialog([n('* الرياض نايمة. السماء صافية.', '* Riyadh is asleep. The sky is clear.')]);
}
function saadMenu() {
  showMenu({ title: who('saad'), text: '', opts: [
    { label: tx('askHand'), fn: () => dialog(handover().slice(1, 4), saadMenu) },
    { label: tx('endShift'), fn: () => { G.endAfter = true; dialog([s('saad', 'خلاص؟ تمام، أستلم منك.', 'Done already? OK, I\'ll take over.')]); } },
    { label: tx('back'), fn: idle },
  ], back: idle });
}
function cabinet(item) {
  const name = L[lang].item[item];
  if (G.items[item]) return dialog([n('* معك ' + name + ' من قبل.', '* You already have the ' + name + '.')]);
  if ((item === 'kit' && !G.orders.cultures) || (item === 'saline' && !G.orders.saline) || (item === 'd10' && !G.orders.d10)) {
    return dialog([n('* ' + name + ': يحتاج طلب من الطبيبة أول.', '* ' + name + ': needs a doctor\'s order first.')]);
  }
  tick(1); G.items[item] = true; tone(523, 0.08); tone(784, 0.12, 'square', 0.03, ac ? ac.currentTime + 0.08 : 0);
  log(null, 'Collected: ' + L.en.item[item] + '.');
  dialog([n('* أخذتي ' + name + '.', '* You take the ' + name + '.')]);
}

/* ---------- patient encounters ---------- */
function look(p) {
  if (p === 'S') { const sv = G.S.s;
    return sv > 0.72 ? n('* أبو سالم يتلفت حوله، يشد اللحاف، وتنفسه سريع.', '* Abu Salem looks around, pulling at the sheet. He is breathing fast.')
      : sv > 0.35 ? n('* أبو سالم يرجف تحت البطانية. جلده دافي ورطب.', '* Abu Salem is shivering under the blanket. His skin is warm and clammy.')
      : n('* أبو سالم مستلقي وعيونه نص مفتوحة.', '* Abu Salem lies still, eyes half closed.'); }
  if (p === 'U') { const g = G.U.g;
    return g < 45 ? n('* أم خالد ما تفتح عيونها. تتمتم لما تنادينها.', '* Umm Khalid does not open her eyes. She mumbles when you call her name.')
      : g < 70 ? n('* أم خالد شاحبة وجبينها عرقان.', '* Umm Khalid is pale and her forehead is sweaty.')
      : n('* أم خالد قاعدة تقلب في جوالها.', '* Umm Khalid is scrolling on her phone.'); }
  return G.R.p >= 5 ? n('* ريم ماسكة بطنها ومتكورة على جنبها.', '* Reem is curled on her side, holding her abdomen.') : n('* ريم مرتاحة أكثر، عيونها تغمض.', '* Reem looks more comfortable; her eyes are closing.');
}
function openPatient(p) {
  if (G.first[p] == null) { G.first[p] = G.t; log(p, 'First visit.'); }
  if (p !== 'S') G.bells[p] = false;
  dialog([look(p)], () => patientMenu(p));
}
function patientMenu(p) {
  showMenu({ title: who(p) + ' · ' + clock(G.t), row: true, opts: [
    { label: tx('assess'), fn: () => subMenu(p, 'assess') },
    { label: tx('act'), fn: () => subMenu(p, 'act') },
    { label: tx('leave'), fn: idle },
  ], back: idle });
}
function subMenu(p, kind) {
  const list = (kind === 'assess' ? ASSESS : ACT)[p];
  showMenu({ title: who(p) + ' · ' + tx(kind), opts: list.map(o => ({ label: o.label[lang === 'ar' ? 0 : 1], min: o.min, off: o.need && !o.need(), fn: () => run(p, o) }))
    .concat([{ label: tx('back'), fn: () => patientMenu(p) }]), back: () => patientMenu(p) });
}
function run(p, o) {
  tick(o.min);
  const pages = [].concat(o.fn() || []);
  dialog(pages.concat(G.queue.splice(0)), () => (G.endAfter ? finish() : patientMenu(p)));
}
function talk(p) {
  if (p === 'S') { const sv = G.S.s;
    if (G.S.fluidAt != null && sv < 0.5) return s('S', 'الحمدلله، أحسن من قبل شوي.', 'Thank God, a little better than before.');
    if (sv > 0.72) return s('S', 'وين أنا؟... وش الساعة؟ أبي أروح البيت.', 'Where am I?... What time is it? I want to go home.');
    if (sv > 0.35) return s('S', 'والله مو مرتاح... جسمي يرجف وأحس بعطش.', 'Honestly, I\'m not comfortable... I\'m shivering and thirsty.');
    return s('S', 'ما فيني شي يا بنتي، بس حاس بتعب وبرد شوي.', 'I\'m fine, dear, just tired and a little cold.'); }
  if (p === 'U') { const g = G.U.g;
    if (g < 45) return n('* ما تجاوب. تتمتم كلام مو مفهوم.', '* No answer. She mumbles words you can\'t make out.');
    if (g < 54) return s('U', 'ها؟... وش قلتي؟... راسي ثقيل.', 'Huh?... What did you say?... My head feels heavy.');
    if (g < 70) return s('U', 'أحس بدوخة وعرق... وقلبي يدق بسرعة.', 'I feel dizzy and sweaty... and my heart is racing.');
    if (G.U.gelAt.length || G.U.d10At != null) return s('U', 'الحين أحسن، الله يعطيك العافية.', 'Better now, God give you health.');
    return s('U', 'الحمدلله تمام، بس ما أكلت عشاي زين، ما كان لي نفس.', 'I\'m OK, thank God, but I didn\'t eat my dinner well. No appetite.'); }
  if (G.R.ibuAt != null && G.R.p < 5) return s('R', 'خف الألم الحمدلله، بحاول أنام.', 'The pain has eased, thank God. I\'ll try to sleep.');
  return s('R', 'يا سستر، الجرح يعورني مرة، ما قدرت أنام. ما فيه إبرة ثانية زي اللي أخذتها قبل؟', 'Nurse, the wound really hurts, I couldn\'t sleep. Isn\'t there another shot like the one I had before?');
}
function vitals(p) {
  const vt = VIT[p](); const ns = news2(vt);
  if (p === 'S') G.S.vit.push({ t: G.t, news: ns.total });
  log(p, `Vital signs: HR ${vt.hr}, BP ${vt.sbp}/${vt.dbp}, RR ${vt.rr}, SpO2 ${vt.spo2}%, T ${vt.temp} °C, ${vt.avpu} (NEWS2 ${ns.total}).`);
  if (p === 'R') G.R.vitAt = G.t;
  if (p === 'U') G.U.vitAt = G.t;
  return v(p, vt);
}
const ASSESS = {
  S: [
    { label: ['العلامات الحيوية', 'Vital signs'], min: 3, fn: () => vitals('S') },
    { label: ['كلّميه', 'Talk to him'], min: 1, fn: () => talk('S') },
    { label: ['الجرح والدرنقة', 'Wound and drain'], min: 2, fn: () => { G.S.wound = true; log('S', 'Checked wound and drain.'); return c('Dressing dry and intact. Drain: 40 mL serous since 18:00. Abdomen tender around the wound, soft.'); } },
    { label: ['كمية البول', 'Urine output'], min: 1, fn: () => { G.S.urine = true; log('S', 'Checked urine output: 30 mL in 2 h.'); return c('Catheter bag: 30 mL since 21:00, dark and concentrated.\nThat is about 0.2 mL/kg/h for 75 kg (target at least 0.5).'); } },
  ],
  U: [
    { label: ['فحص السكر', 'Blood glucose'], min: 2, fn: () => { const g = Math.round(G.U.g); G.U.cbg.push({ t: G.t, g }); log('U', `Capillary blood glucose ${g} mg/dL.`); return v('U', { cbg: g }); } },
    { label: ['كلّميها', 'Talk to her'], min: 1, fn: () => talk('U') },
    { label: ['العلامات الحيوية', 'Vital signs'], min: 3, fn: () => vitals('U') },
    { label: ['سجل الأدوية', 'Medication record'], min: 1, fn: () => { G.U.mar = true; log('U', 'Checked the medication record.'); return c('18:00 insulin aspart 8 units SC (given) · 21:00 insulin glargine 20 units SC (given).\nHypoglycaemia protocol: if CBG below 70 and able to swallow, 15 g fast glucose by mouth, recheck in 15 min.\nIf unable to swallow: call doctor, IV dextrose per order. Nothing by mouth.'); } },
  ],
  R: [
    { label: ['تقييم الألم', 'Pain assessment'], min: 2, fn: () => { G.R.painAt = G.t; const p = Math.round(G.R.p); log('R', `Pain assessed: ${p}/10.`); return c(`Pain ${p}/10, sharp, at the port sites, worse when moving. Wound sites clean and dry, abdomen soft.`); } },
    { label: ['كلّميها', 'Talk to her'], min: 1, fn: () => talk('R') },
    { label: ['سجل الأدوية', 'Medication record'], min: 1, fn: () => { G.R.marAt = G.t; log('R', 'Checked the medication record.'); return c('Paracetamol 1 g IV every 6 h: last given 22:30, next due 04:30.\nIbuprofen 400 mg PO every 8 h as needed for pain: last given 14:00.'); } },
    { label: ['العلامات الحيوية', 'Vital signs'], min: 3, fn: () => vitals('R') },
  ],
};
const ACT = {
  S: [
    { label: ['سحب مزرعة دم', 'Draw blood cultures'], min: 3, need: () => G.items.kit, fn: () => { if (G.S.cultAt != null) return n('* سحبتي المزرعة من قبل.', '* Cultures are already done.');
      G.S.cultAt = G.t; log('S', G.S.abxAt == null ? 'Blood cultures drawn (before antibiotics).' : 'Blood cultures drawn (after antibiotics).'); return c('Two sets of blood cultures taken and labelled.'); } },
    { label: ['ابدئي محلول ٥٠٠ مل', 'Start 500 mL saline bolus'], min: 2, need: () => G.items.saline, fn: () => { if (G.S.fluidAt != null) return n('* المحلول شغال.', '* The bolus is already running.');
      G.S.fluidAt = G.t; G.S.fluidMine = true; log('S', 'Started 500 mL 0.9% saline bolus over 15 min.'); return c('0.9% saline 500 mL running over 15 minutes. Recheck observations after the bolus.'); } },
    { label: ['ارفعي راسه وطمنيه', 'Sit him up and reassure'], min: 1, fn: () => { log('S', 'Sat him up and reassured him.'); return s('S', 'الله يجزاك خير يا بنتي.', 'God reward you, dear.'); } },
    { label: ['زيديه بطانية', 'Add another blanket'], min: 1, fn: () => { log('S', 'Added a blanket.'); return c('He is shivering (rigors). A blanket helps comfort, but rigors with fever are a sign to check observations and escalate, not only to warm him.'); } },
  ],
  U: [
    { label: ['جل جلوكوز بالفم', 'Glucose gel by mouth'], min: 1, need: () => G.items.gel, fn: () => {
      if (!swallow()) { G.harms.push('U-aspiration'); log('U', 'Gave glucose gel by mouth while she could not swallow safely (aspiration risk).'); return c('She cannot swallow safely: oral glucose risks aspiration and did not help. Call the doctor for IV dextrose.'); }
      const lastG = G.U.cbg.filter(x => G.t - x.t <= 20).pop();
      if (!lastG) return c('Check her capillary glucose first: the hypoglycaemia protocol starts from a measured value.');
      if (lastG.g >= 70 && G.U.g >= 70) return c(`Her last reading was ${lastG.g} mg/dL: not below 70, so no treatment yet. With insulin and a poor dinner, recheck soon.`);
      G.U.gelAt.push(G.t); G.items.gel = false; if (G.U.g < 70) G.U.alertTreat = true; log('U', `Gave 15 g glucose gel by mouth (glucose then about ${Math.round(G.U.g)}).`);
      return [c('15 g glucose gel given. Recheck capillary glucose in 15 minutes.'), s('U', 'حلو مرة... مشكورة.', 'Very sweet... thank you.')]; } },
    { label: ['وجبة خفيفة', 'Give a snack'], min: 1, fn: () => {
      if (!swallow()) { G.harms.push('U-aspiration'); log('U', 'Offered food while she could not swallow safely.'); return c('She is too drowsy to eat safely.'); }
      const g = Math.round(G.U.g); log('U', `Gave a snack (glucose about ${g}).`);
      if (g < 70) { G.U.snackEarly = true; return c('A sandwich raises glucose too slowly while she is below 70. Fast glucose first, then a snack once she is above 70.'); }
      G.U.snackAt = G.t; return c('Sandwich and milk given. This keeps the glucose up overnight after a hypo.'); } },
    { label: ['دكستروز ١٠٪ بالوريد', 'IV dextrose 10%'], min: 3, need: () => G.items.d10, fn: () => { G.U.d10At = G.t; log('U', 'Gave IV dextrose 10% per order.'); return c('IV dextrose 10% given per order. Recheck glucose in 10 minutes.'); } },
    { label: ['أنسولين تصحيحي', 'Correction insulin'], min: 1, fn: () => { if (G.U.g < 140) { G.harms.push('U-insulin'); G.U.insulin = true; G.U.g -= 10; log('U', 'Gave correction insulin while glucose was low or unknown (harm).'); return c('Insulin lowers glucose further. She had poor intake after insulin: this makes the hypoglycaemia worse.'); } } },
  ],
  R: [
    { label: ['تعديل الوضعية ومخدة على الجرح', 'Reposition, pillow splint'], min: 2, fn: () => { if (G.R.repoAt == null) G.R.p = clamp(G.R.p - 1, 2, 8); G.R.repoAt = G.t; log('R', 'Repositioned and showed pillow splinting.'); return s('R', 'كذا أريح شوي، مشكورة.', 'That\'s a bit more comfortable, thanks.'); } },
    { label: ['بروفين ٤٠٠ ملغ (عند اللزوم)', 'Ibuprofen 400 mg PRN'], min: 2, fn: () => { if (G.R.ibuAt != null) return n('* أخذت البروفين من شوي.', '* She had the ibuprofen a short while ago.');
      G.R.ibuAt = G.t; G.R.ibuChecked = G.R.marAt != null; G.R.ibuAssessed = G.R.painAt != null; log('R', 'Gave ibuprofen 400 mg PO (PRN).' + (G.R.marAt == null ? ' Medication record not checked first.' : '')); return c('Ibuprofen 400 mg by mouth given with water. Reassess pain in 30–60 minutes.'); } },
    { label: ['باراسيتامول ١ جم الحين', 'Paracetamol 1 g IV now'], min: 2, fn: () => { G.R.paraAt = G.t; G.harms.push('R-double'); log('R', 'Gave paracetamol 1 g at ' + clock(G.t) + ' although the last dose was at 22:30 (harm).');
      return c('The last dose was at 22:30, so the next is due at 04:30. An extra 1 g now risks exceeding the safe daily dose and liver injury. Always check the record before giving a "repeat".'); } },
  ],
};

/* ---------- phone: SBAR call ---------- */
function phoneMenu() {
  showMenu({ title: tx('callDr'), text: tx('whichPt'), opts: [
    { label: who('S'), fn: () => call('S') }, { label: who('U'), fn: () => call('U') }, { label: who('R'), fn: () => call('R') }, { label: tx('back'), fn: idle },
  ], back: idle });
}
function call(p) {
  if (p === 'S') {
    const recent = G.S.vit.filter(x => G.t - x.t <= 10).pop();
    if (!recent) { tick(2); G.S.calls.push({ t: G.t, data: false, now: false });
      log('S', 'Called the doctor about Abu Salem without recent observations.');
      return dialog([s('dr', 'طيب، كم علاماته الحيوية الحين؟', 'OK, what are his vital signs right now?'), n('* ما عندك أرقام جديدة.', '* You have no recent numbers.'), s('dr', 'قيسيها وكلميني على طول.', 'Measure them and call me straight back.')].concat(G.queue.splice(0)), idle); }
    const vt = vitS();
    const sbar = c(`S: Abu Salem, 68, room 401, day 1 after bowel resection. I am worried he is deteriorating.\nB: Temperature 37.9 at 22:00, said he felt cold.\nA: NEWS2 ${recent.news}. ${G.S.urine ? 'Urine 30 mL in 2 h. ' : ''}${vt.avpu !== 'Alert' ? 'New confusion. ' : ''}`, 'you');
    showMenu({ title: who('dr'), text: '', opts: [
      { label: tx('reqNow'), fn: () => { tick(3); G.S.calls.push({ t: G.t, data: true, now: true, news: recent.news });
        if (G.S.drDue == null) { G.S.drDue = G.t + 12; G.orders.cultures = true; G.orders.saline = true; }
        log('S', `Called Dr. Huda with SBAR (NEWS2 ${recent.news}) and asked for review now.`);
        dialog([sbar, s('dr', 'تمام، جايتك خلال ربع ساعة. اسحبي مزرعة دم قبل المضاد، وابدئي نص لتر سلاين بولس، وعيدي العلامات بعده.', 'OK, I\'ll be there in 15 minutes. Draw blood cultures before the antibiotic, start a 500 mL saline bolus, and repeat his obs after it.'),
          c('New orders: blood cultures × 2 · 0.9% saline 500 mL bolus. Collect them from the med room.')].concat(G.queue.splice(0)), idle); } },
      { label: tx('reqFyi'), fn: () => { tick(3); G.S.calls.push({ t: G.t, data: true, now: false, news: recent.news }); log('S', `Called Dr. Huda (NEWS2 ${recent.news}) "just to let you know".`);
        dialog([sbar, s('dr', 'طيب، راقبيه وكلميني لو تغيّر.', 'OK, keep watching him and call me if anything changes.')].concat(G.queue.splice(0)), idle); } },
    ], back: idle });
    return;
  }
  tick(3);
  if (p === 'U') {
    const known = G.U.cbg.length && G.t - G.U.cbg[G.U.cbg.length - 1].t <= 15;
    log('U', 'Called the doctor about Umm Khalid.');
    if (!known) return dialog([s('dr', 'كم السكر عندها؟ افحصيه وكلميني.', 'What\'s her sugar? Check it and call me.')].concat(G.queue.splice(0)), idle);
    if (!swallow()) { G.orders.d10 = true; G.U.called = G.t; return dialog([s('dr', 'لا تعطينها شي بالفم! عطيها دكستروز ١٠٪ بالوريد حسب البروتوكول، وعيدي السكر بعد عشر دقايق.', 'Nothing by mouth! Give IV dextrose 10% per protocol and recheck the sugar in 10 minutes.'), c('New order: dextrose 10% IV. Collect it from the med room.')].concat(G.queue.splice(0)), idle); }
    return dialog([s('dr', 'اتبعي بروتوكول الهبوط: ١٥ جرام سكر سريع بالفم، وعيدي الفحص بعد ربع ساعة. وخففوا جرعة الأنسولين بكرة.', 'Follow the hypo protocol: 15 g fast glucose by mouth, recheck in 15 minutes. We\'ll reduce her insulin tomorrow.')].concat(G.queue.splice(0)), idle);
  }
  log('R', 'Called the doctor about Reem\'s pain.');
  dialog([s('dr', 'عندها بروفين عند اللزوم بالجدول، عطيها إذا ما أخذته، وطمنيني.', 'She has PRN ibuprofen on her chart; give it if she hasn\'t had it, and let me know.')].concat(G.queue.splice(0)), idle);
}

/* ---------- scoring ---------- */
function score() {
  const S = G.S, U = G.U, R = G.R, out = { S: [], U: [], R: [], X: [] };
  const add = (p, got, max, en) => out[p].push({ got, max, en });
  // Abu Salem 40
  const v1 = S.vit.length ? S.vit[0].t : null;
  add('S', v1 == null ? 0 : v1 <= 20 ? 8 : v1 <= 30 ? 4 : 1, 8, v1 == null ? 'His observations were never measured. Fever, cold feeling and HR 96 on day 1 after bowel surgery are early sepsis cues.'
    : `First full set of observations at ${clock(v1)}.${v1 > 20 ? ' Earlier is better: the handover already hinted at sepsis.' : ' Good: early numbers turned a vague "quiet" into a NEWS2 score.'}`);
  const good = S.calls.find(x => x.now && x.data), any = S.calls[0];
  let esc_ = 0, why = 'The doctor was not called. A rising NEWS2 (5+ urgent, 7+ emergency) needs escalation, not just more watching.';
  if (S.team) { esc_ = good ? 3 : 0; why = 'Saad had to call the rapid response team after his blood pressure fell. Escalate when NEWS2 reaches 5–7, before the crash.'; }
  else if (good) { esc_ = good.t <= 25 ? 12 : good.t <= 40 ? 7 : 3; why = `SBAR call at ${clock(good.t)} with NEWS2 ${good.news}, asking for review now.${good.t > 25 ? ' Earlier escalation gives the team more time.' : ''}`; }
  else if (any) { esc_ = any.data ? 2 : 1; why = any.data ? 'You called "just to let you know". With a NEWS2 this high, ask clearly for review now (the R in SBAR).' : 'You called without fresh observations: the doctor needs numbers to judge urgency.'; }
  add('S', esc_, 12, why);
  add('S', S.cultAt != null && (S.abxAt == null || S.cultAt <= S.abxAt) ? 6 : S.cultAt != null ? 2 : 0, 6, S.cultAt != null && (S.abxAt == null || S.cultAt <= S.abxAt) ? 'Blood cultures before the first antibiotic dose.' : 'Blood cultures should be taken before antibiotics, when it does not delay them.');
  const fl = S.fluidMine ? S.fluidAt - (good ? good.t : S.fluidAt) : null;
  add('S', fl == null ? 0 : fl <= 10 ? 8 : 4, 8, fl == null ? 'No fluid bolus from you. Hypotension and low urine output in sepsis need fluids as ordered.' : `Bolus started ${Math.round(fl)} min after the order.`);
  const re = S.fluidMine && S.vit.some(x => x.t >= S.fluidAt + 5);
  add('S', re ? 6 : 0, 6, re ? 'You rechecked his observations after the bolus to see if it worked.' : 'Recheck observations after a fluid bolus: response decides the next step.');
  // Umm Khalid 30
  const g1 = U.cbg.length ? U.cbg[0] : null;
  add('U', !g1 ? 0 : g1.t <= 15 ? 8 : g1.t <= 25 ? 5 : 2, 8, !g1 ? 'Her glucose was never checked. Insulin plus poor dinner is a classic night-time hypo risk.' : `First glucose check at ${clock(g1.t)} (${g1.g} mg/dL).`);
  const fix = U.alertTreat ? 10 : (U.d10At != null && !U.team ? 6 : 0);
  add('U', fix, 10, U.alertTreat ? 'Fast glucose by mouth while she could still swallow: the right first step.' : U.d10At != null && !U.team ? 'IV dextrose by order once she could not swallow. Treating earlier, by mouth, avoids the IV route.' : U.team ? 'Saad found her unresponsive: the hypo was not treated in time.' : 'Her hypoglycaemia was not treated.');
  const tAt = U.gelAt.length ? U.gelAt[0] : U.d10At != null && !U.team ? U.d10At : null;
  const rc = tAt != null && U.cbg.find(x => x.t > tAt);
  add('U', rc ? (rc.t - tAt >= 10 && rc.t - tAt <= 25 ? 7 : 4) : 0, 7, rc ? `Glucose rechecked ${Math.round(rc.t - tAt)} min after treatment (${rc.g} mg/dL).` : 'Recheck glucose about 15 minutes after treatment, and repeat treatment if still below 70.');
  add('U', U.snackAt != null ? 5 : 0, 5, U.snackAt != null ? 'Snack once glucose was above 70, so it stays up overnight.' : 'After recovery, a snack with long-acting carbohydrate prevents a second hypo.');
  // Reem 20
  add('R', R.painAt != null ? 5 : 0, 5, R.painAt != null ? 'You assessed her pain (score, site, character) before acting.' : 'Assess pain (score, site, character) before treating it.');
  const medFirst = (R.ibuAt != null || R.paraAt != null);
  const marOk = R.marAt != null && (!medFirst || R.marAt <= Math.min(R.ibuAt == null ? 1e9 : R.ibuAt, R.paraAt == null ? 1e9 : R.paraAt));
  add('R', marOk ? 5 : 0, 5, marOk ? 'You checked the medication record before giving anything.' : 'Check the medication record before giving a drug: she asked for "another shot" of a drug given at 22:30.');
  add('R', R.ibuAt != null && R.marAt != null && R.marAt <= R.ibuAt ? 5 : R.ibuAt != null ? 2 : 0, 5, R.ibuAt != null ? 'Ibuprofen (PRN, not given since 14:00) was the analgesic actually available.' : 'She had ibuprofen available as needed; it was not given.');
  add('R', R.repoAt != null ? 5 : 0, 5, R.repoAt != null ? 'Non-drug comfort: position and pillow splinting.' : 'Non-drug measures (position, pillow splinting) help post-op pain.');
  // safety 10
  const hm = G.harms.length;
  add('X', Math.max(0, 10 - hm * 5), 10, hm ? G.harms.map(h => ({ 'R-double': 'Extra paracetamol 1 g long before the next dose was due.', 'U-aspiration': 'Something by mouth while Umm Khalid could not swallow safely.', 'U-insulin': 'Insulin given to a patient with low glucose.' })[h]).join(' ') : 'No unsafe actions.');
  const sum = k => out[k].reduce((a, b) => a + b.got, 0);
  const total = clamp(sum('S') + sum('U') + sum('R') + sum('X'), 0, 100);
  return { out, total, sums: { S: sum('S'), U: sum('U'), R: sum('R'), X: sum('X') } };
}
function outcome(p) {
  if (p === 'S') return G.S.team ? 'Deteriorated; rapid response team called' : G.S.abxAt != null ? (G.S.s < 0.5 ? 'Improving after fluids and antibiotics' : 'Treated; still unwell') : G.S.s > 0.72 ? 'Deteriorating' : 'Not yet treated';
  if (p === 'U') return G.U.team ? 'Severe hypoglycaemia; rescued by the team' : G.U.g >= 70 ? `Recovered (glucose ~${Math.round(G.U.g)})` : `Still low (glucose ~${Math.round(G.U.g)})`;
  return G.R.p < 5 ? `Comfortable (pain ~${Math.round(G.R.p)}/10)` : `Still in pain (~${Math.round(G.R.p)}/10)`;
}

/* ---------- end of shift ---------- */
function finish() {
  G.endAfter = false; G.mode = 'end'; dlg = null; menu = null;
  const r = score(); G.result = r;
  saved.runs++; G.newBest = r.total > saved.best || saved.runs === 1; saved.best = Math.max(saved.best, r.total); writeSave(saved);
  tone(523, 0.15); tone(659, 0.15, 'square', 0.03, ac ? ac.currentTime + 0.15 : 0); tone(784, 0.3, 'square', 0.03, ac ? ac.currentTime + 0.3 : 0);
  showEnd();
}
function showEnd() {
  if (!root) return;
  root.querySelector('.nx-pad').hidden = true;
  const r = G.result, gi = r.total >= 85 ? 3 : r.total >= 65 ? 2 : r.total >= 40 ? 1 : 0;
  const sec = (p, title, max) => `<section class="nx-sec"><h3>${esc(title)} <span>${r.sums[p]} / ${max}</span></h3>${p !== 'X' ? `<p class="nx-out" lang="en" dir="ltr">${esc(outcome(p))}</p>` : ''}
    <ul lang="en" dir="ltr">${r.out[p].map(x => `<li class="${x.got >= x.max ? 'ok' : x.got > 0 ? 'part' : 'miss'}"><b>${x.got}/${x.max}</b> ${esc(x.en)}</li>`).join('')}</ul></section>`;
  const firsts = ['S', 'U', 'R'].map(p => ({ p, t: G.first[p] })).sort((a, b) => (a.t == null ? 1e9 : a.t) - (b.t == null ? 1e9 : b.t));
  const o = root.querySelector('.nx-over'); o.hidden = false; o.parentNode.classList.add('covered');
  o.innerHTML = `<div class="nx-end"><h2>${esc(tx('resTitle'))}</h2>
    <p class="nx-big"><b>${r.total}</b><span>/100</span></p><p class="nx-grade">${esc(tx('grades')[gi])}${G.newBest && saved.runs > 1 ? ' · ' + esc(tx('newBest')) : ''}</p>
    <button type="button" class="nx-start" data-nx="again">♥ ${esc(tx('again'))}</button></div>`;
  box.innerHTML = `<div class="nx-res">
    <section class="nx-sec"><h3>${esc(tx('priority'))}</h3><ol>${firsts.map(f => `<li>${esc(who(f.p))} · <span dir="ltr">${f.t == null ? esc(tx('never')) : clock(f.t)}</span></li>`).join('')}</ol>
      <p class="nx-tip" lang="en" dir="ltr">Reem's bell rang first, but her problem (pain, stable observations) was the least dangerous. Abu Salem (fever and rising heart rate after surgery) and Umm Khalid (insulin with little dinner) carried the hidden, time-critical risks. A call bell is not a priority score.</p></section>
    ${sec('S', who('S'), 40)}${sec('U', who('U'), 30)}${sec('R', who('R'), 20)}${sec('X', tx('safety'), 10)}
    <details class="nx-sec"><summary>${esc(tx('timeline'))}</summary><ul class="nx-log" lang="en" dir="ltr">${G.log.map(l => `<li><span>${clock(l.t)}</span> ${l.p ? esc(L.en['name' + l.p]) + ': ' : ''}${esc(l.en)}</li>`).join('')}</ul></details></div>`;
}

/* ---------- drawing ---------- */
const COL = { cor: '#1b2638', corL: '#223049', room: '#2a2438', roomB: '#2e283e', wallTop: '#10151f', wall: '#33405e', wallCap: '#46577d', base: '#873c50', wood: '#5a3e33', woodT: '#7a5646' };
function drawBase() {
  const b = document.createElement('canvas'); b.width = W; b.height = H; const x = b.getContext('2d');
  for (let ty = 0; ty < ROWS; ty++) for (let tx_ = 0; tx_ < COLS; tx_++) drawTile(x, tx_, ty, MAP[ty][tx_]);
  // beds (two tiles tall) with patients
  [['S', 3, '#4f6b8a'], ['U', 10, '#6a5a8a'], ['R', 16, '#873c50']].forEach(([p, bx, blanket]) => drawBed(x, bx * TS, TS, blanket, nurse['head' + p]));
  // wall clock and hand gel on the corridor wall
  x.fillStyle = '#e9e4da'; x.fillRect(7 * TS + 4, 4 * TS + 3, 8, 8); x.fillStyle = '#120c1c'; x.fillRect(7 * TS + 7, 4 * TS + 4, 1, 4); x.fillRect(7 * TS + 8, 4 * TS + 7, 2, 1);
  x.fillStyle = '#9fd3e0'; x.fillRect(13 * TS + 6, 4 * TS + 4, 4, 7); x.fillStyle = '#e9e4da'; x.fillRect(13 * TS + 7, 4 * TS + 2, 2, 2);
  // med room label stripe
  x.fillStyle = '#e6c19b'; x.fillRect(14 * TS + 2, 7 * TS + 6, 3, 3); x.fillRect(18 * TS + 11, 7 * TS + 6, 3, 3);
  return b;
}
function wallBelow(tx_, ty) { const b = tileAt(tx_, ty + 1); return !(b === '#' || b === 'W'); }
function drawTile(x, tx_, ty, ch) {
  const X = tx_ * TS, Y = ty * TS;
  const floor = (room) => {
    x.fillStyle = room ? ((tx_ + ty) % 2 ? COL.room : COL.roomB) : COL.cor; x.fillRect(X, Y, TS, TS);
    if (!room) { x.fillStyle = COL.corL; x.fillRect(X, Y, TS, 1); x.fillRect(X, Y, 1, TS); }
  };
  const roomy = ty <= 3 || (tx_ >= 14 && ty >= 8);
  if (ch === '#' || ch === 'W') {
    if (wallBelow(tx_, ty) || ch === 'W') {
      x.fillStyle = COL.wall; x.fillRect(X, Y, TS, TS); x.fillStyle = COL.wallCap; x.fillRect(X, Y, TS, 3);
      x.fillStyle = COL.base; x.fillRect(X, Y + TS - 2, TS, 2);
      if (ch === 'W') { x.fillStyle = '#8a97b8'; x.fillRect(X + 2, Y + 3, 12, 10); x.fillStyle = '#0b1430'; x.fillRect(X + 3, Y + 4, 10, 8);
        x.fillStyle = '#f4efe6'; x.fillRect(X + 5 + (tx_ % 3), Y + 6, 1, 1); x.fillRect(X + 10, Y + 5 + (tx_ % 2), 1, 1);
        if (tx_ === 12) { x.fillStyle = '#e6c19b'; x.fillRect(X + 9, Y + 6, 3, 3); x.fillStyle = '#0b1430'; x.fillRect(X + 10, Y + 6, 2, 2); }
        x.fillStyle = '#8a97b8'; x.fillRect(X + 7, Y + 4, 1, 8); }
    } else { x.fillStyle = COL.wallTop; x.fillRect(X, Y, TS, TS); x.fillStyle = '#18202e'; x.fillRect(X, Y, TS, 1); }
    return;
  }
  floor(roomy && ch !== '.');
  if (ch === 'D') { x.fillStyle = '#5b4a6a'; x.fillRect(X, Y, 2, TS); x.fillRect(X + TS - 2, Y, 2, TS); x.fillStyle = COL.room; x.fillRect(X + 2, Y, TS - 4, TS); }
  if (ch === 'M') { x.fillStyle = '#5c6680'; x.fillRect(X + 7, Y + 9, 2, 7); x.fillStyle = '#8892a8'; x.fillRect(X + 2, Y + 1, 12, 9); x.fillStyle = '#061008'; x.fillRect(X + 3, Y + 2, 10, 7); }
  if (ch === 'S' || ch === 'T') { x.fillStyle = COL.wood; x.fillRect(X, Y + 2, TS, TS - 2); x.fillStyle = COL.woodT; x.fillRect(X, Y + 2, TS, 4); x.fillStyle = '#3e2a23'; x.fillRect(X, Y + TS - 2, TS, 2);
    if (ch === 'S' && tx_ === 2) { x.fillStyle = '#e9e4da'; x.fillRect(X + 3, Y + 3, 6, 3); }
    if (ch === 'S' && tx_ === 4) { x.fillStyle = '#e6c19b'; x.fillRect(X + 4, Y - 3, 2, 6); x.fillRect(X + 2, Y - 4, 6, 2); }
    if (ch === 'T') { x.fillStyle = '#1c1a22'; x.fillRect(X + 3, Y + 1, 10, 5); x.fillStyle = '#3a3a48'; x.fillRect(X + 4, Y, 8, 2); x.fillStyle = '#ff4a6a'; x.fillRect(X + 11, Y + 3, 1, 1); } }
  if (ch === 'C') { x.fillStyle = '#c9cfd8'; x.fillRect(X + 1, Y, 14, TS); x.fillStyle = '#9aa3b2'; x.fillRect(X + 1, Y + 7, 14, 1); x.fillRect(X + 7, Y, 1, TS);
    x.fillStyle = ({ 14: '#e8abc0', 15: '#ff6b7a', 17: '#7fb2ff', 18: '#f3d27a' })[tx_]; x.fillRect(X + 3, Y + 3, 3, 2); x.fillRect(X + 10, Y + 3, 3, 2); }
  if (ch === 'K') { x.fillStyle = '#c9cfd8'; x.fillRect(X + 1, Y + 4, 14, 12); x.fillStyle = '#6b7890'; x.fillRect(X + 3, Y + 6, 10, 6); x.fillStyle = '#e9e4da'; x.fillRect(X + 7, Y + 1, 2, 5); }
  if (ch === 'P') { x.fillStyle = '#873c50'; x.fillRect(X + 4, Y + 10, 8, 6); x.fillStyle = '#3f7a5a'; x.fillRect(X + 3, Y + 2, 4, 8); x.fillRect(X + 8, Y + 1, 5, 9); x.fillStyle = '#5fa37a'; x.fillRect(X + 6, Y + 4, 4, 6); }
}
function drawBed(x, X, Y, blanket, head) {
  x.fillStyle = '#5c6680'; x.fillRect(X, Y, TS, 4); x.fillStyle = '#8892a8'; x.fillRect(X + 1, Y + 3, 14, 28);
  x.fillStyle = '#e9e4da'; x.fillRect(X + 2, Y + 4, 12, 26); x.fillStyle = '#ffffff'; x.fillRect(X + 3, Y + 5, 10, 6);
  x.drawImage(head, X + 4, Y + 4);
  x.fillStyle = blanket; x.fillRect(X + 2, Y + 13, 12, 17); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(X + 2, Y + 13, 12, 2);
  x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(X + 7, Y + 17, 2, 12);
}
function drawDynamic(now) {
  // monitors
  [['S', 4], ['U', 11], ['R', 17]].forEach(([p, mx]) => {
    const X = mx * TS + 3, Y = TS + 2, alarm = p === 'S' && alarmS(), hr = VIT[p]().hr;
    cx.fillStyle = alarm && Math.floor(now / 300) % 2 ? '#3a0a12' : '#061008'; cx.fillRect(X, Y, 10, 7);
    const ph = (now / 1000) * hr / 60;
    cx.fillStyle = alarm ? '#ff6b7a' : '#5fe39a';
    for (let i = 0; i < 10; i++) { const q = (ph - i / 10) % 1; const yy = q < 0.08 ? (q < 0.04 ? -3 : 2) : 0; cx.fillRect(X + i, Y + 4 + yy, 1, 1); }
  });
  // call lights above doors
  [['S', DOOR.S], ['U', DOOR.U], ['R', DOOR.R]].forEach(([p, dx]) => {
    const on = p === 'S' ? alarmS() : G.bells[p];
    const X = dx * TS + 5, Y = 4 * TS - 1;
    cx.fillStyle = '#1c1a22'; cx.fillRect(X, Y, 6, 3);
    if (on && Math.floor(now / 400) % 2) { cx.fillStyle = p === 'S' ? '#ff4a6a' : '#ffd54a'; cx.fillRect(X + 1, Y, 4, 2); }
  });
  // people, sorted by feet position
  const people = [{ y: SAAD.y * TS + 15, draw: () => cx.drawImage(nurse.saad, SAAD.x * TS + 2, SAAD.y * TS - 1) },
    { y: G.py, draw: () => cx.drawImage(nurse[G.dir + (G.moving ? G.frame : 0)], Math.round(G.px - 6), Math.round(G.py - 15) - (G.moving && G.frame % 2 ? 1 : 0)) }];
  people.sort((a, b) => a.y - b.y).forEach(p => p.draw());
  // night light
  cx.save(); cx.globalAlpha = 1;
  const lamp = (lx, ly, r, a) => { const gr = cx.createRadialGradient(lx, ly, 0, lx, ly, r); gr.addColorStop(0, `rgba(230,193,155,${a})`); gr.addColorStop(1, 'rgba(230,193,155,0)'); cx.fillStyle = gr; cx.fillRect(lx - r, ly - r, r * 2, r * 2); };
  cx.globalCompositeOperation = 'source-over'; cx.fillStyle = 'rgba(4,6,18,0.32)'; cx.fillRect(0, 0, W, H);
  cx.globalCompositeOperation = 'lighter'; lamp(4 * TS + 5, 9 * TS - 3, 42, 0.12); lamp(G.px, G.py - 8, 34, 0.08);
  cx.restore();
  // interaction hint above the player
  if (G.mode === 'walk' && target()) { const X = Math.round(G.px) - 3, Y = Math.round(G.py) - 25 + (Math.floor(now / 300) % 2);
    cx.fillStyle = '#fff'; cx.fillRect(X, Y, 7, 7); cx.fillStyle = '#000'; cx.fillRect(X + 1, Y + 1, 5, 5); cx.fillStyle = '#ffd54a'; cx.fillRect(X + 3, Y + 2, 1, 2); cx.fillRect(X + 3, Y + 5, 1, 1); }
}

/* ---------- movement ---------- */
function blocked(px, py) {
  const pts = [[px - 5, py - 4], [px + 5, py - 4], [px - 5, py], [px + 5, py]];
  return pts.some(([a, b]) => {
    const tx_ = Math.floor(a / TS), ty = Math.floor(b / TS);
    if (SOLID.has(tileAt(tx_, ty))) return true;
    return tx_ === SAAD.x && ty === SAAD.y;
  });
}
function update(dt) {
  if (G.mode !== 'walk' || !held.length) { G.moving = false; return; }
  const k = held[held.length - 1];
  const d = { up: [0, -1, 'u'], down: [0, 1, 'd'], left: [-1, 0, 'l'], right: [1, 0, 'r'] }[k];
  G.dir = d[2];
  const sp = 75 * dt / 1000;
  const nx = G.px + d[0] * sp, ny = G.py + d[1] * sp;
  let moved = 0;
  if (!blocked(nx, ny)) { G.px = nx; G.py = ny; moved = sp; }
  else if (d[0] === 0) { // slide around corners when walking into a doorway
    const off = ((G.px % TS) + TS) % TS - 8; const nudge = clamp(-off, -sp, sp);
    if (Math.abs(off) < 7 && !blocked(G.px + nudge, ny)) { G.px += nudge; moved = Math.abs(nudge); }
  } else {
    const off = ((G.py - 8) % TS + TS) % TS - 8; const nudge = clamp(-off, -sp, sp);
    if (Math.abs(off) < 7 && !blocked(nx, G.py + nudge)) { G.py += nudge; moved = Math.abs(nudge); }
  }
  G.moving = moved > 0;
  if (G.moving) { G.fAcc += dt; if (G.fAcc > 140) { G.fAcc = 0; G.frame = (G.frame + 1) % 4; if (G.frame % 2) tone(90, 0.03, 'square', 0.01); } }
  G.walked += moved / TS * 0.12;
  if (G.walked >= 0.5) { const m = G.walked; G.walked = 0; tick(m); if (G.queue.length || G.endAfter) { held = []; G.moving = false; dialog(G.queue.splice(0)); } }
}
let typeAcc = 0, alarmAcc = 0;
function loop(now) {
  if (!cx) return;
  const dt = Math.min(50, now - last); last = now;
  update(dt);
  if (G.mode === 'walk' && (G.queue.length || G.endAfter)) idle();
  if (G.mode === 'dialog' && dlg && dlg.typing) {
    typeAcc += dt;
    const p = dlg.pages[dlg.i], txt = mainText(p);
    while (typeAcc > 28 && dlg.typing) { typeAcc -= 28; dlg.typed++; if (dlg.typed % 3 === 0 && txt[dlg.typed] !== ' ') tone(VOICE[p.w || 'n'] || 520, 0.03, 'square', 0.02); if (dlg.typed >= txt.length) dlg.typing = false; }
    renderPage();
  }
  if (G.mode !== 'title' && G.mode !== 'end' && alarmS()) { alarmAcc += dt; if (alarmAcc > 4000) { alarmAcc = 0; beep(); } }
  music();
  // small screens: follow the nurse at 2× so the sprites stay readable
  const z = cv.clientWidth && cv.clientWidth < 600 && G.mode !== 'title' && G.mode !== 'end' ? 2 : 1;
  const camX = clamp(G.px - W / (2 * z), 0, W - W / z), camY = clamp(G.py - 8 - H / (2 * z), 0, H - H / z);
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H);
  cx.setTransform(z, 0, 0, z, -Math.round(camX * z), -Math.round(camY * z));
  cx.drawImage(base, 0, 0); drawDynamic(now); cx.setTransform(1, 0, 0, 1, 0, 0); hud();
  raf = requestAnimationFrame(loop);
}
let hudKey = '';
function hud() {
  if (!root) return;
  const items = Object.keys(G.items).filter(k => G.items[k]).map(k => L[lang].item[k]);
  const calls = G.mode === 'end' || G.mode === 'title' ? [] : [G.bells.R && 'R', G.bells.U && 'U', alarmS() && 'S'].filter(Boolean);
  const key = clock(G.t) + items.join() + calls.join() + G.mode;
  if (key === hudKey) return; hudKey = key;
  root.querySelector('.nx-clock').textContent = clock(G.t);
  root.querySelector('.nx-items').textContent = tx('carry') + ': ' + (items.length ? items.join('، ') : tx('none'));
  root.querySelector('.nx-calls').innerHTML = calls.map(p => `<span class="nx-call ${p === 'S' ? 'red' : ''}">${esc(who(p))} · ${esc(p === 'S' ? tx('alarm') : tx('bell'))}</span>`).join('');
}
function ding() { tone(988, 0.12, 'square', 0.03); if (ac) tone(784, 0.18, 'square', 0.03, ac.currentTime + 0.13); }
function beep() { if (!ac) return; [0, 0.18, 0.36].forEach(d => tone(880, 0.1, 'square', 0.025, ac.currentTime + d)); }

window.NightShift = { mount, unmount, _test: { get G() { return G; }, tick, score, news2, vitS, reset() { G = fresh(); } } };
})();
