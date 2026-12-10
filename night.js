/* NurseShift · Night shift (Beta). An Undertale-style pixel mode: walk a night ward, meet patients in
   encounter screens, choose ASSESS / ACT / ITEM / LEAVE, call the doctor, and get feedback at the end.
   Everything (art, light, music) is drawn or synthesised in code: no files or requests from outside.
   Needs night-art.js. Exposes window.NightShift = { mount(el, lang), unmount() }. Saves only ns.night. */
(function () {
'use strict';
const A = window.NightArt;
const W = 320, H = 240, T = 16, MW = 40, MH = 24, START = 23 * 60, LENGTH = 90;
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
    title: 'نوبة الليل', ward: 'الجناح ٤ · ١١ مساءً',
    intro: 'ثلاثة مرضى ونوبة طويلة. امشِ في الجناح، قابل مرضاك، قيّم، وبلّغ في الوقت الصح. كل خطوة تاخذ وقت، والمرضى يتغيّرون وأنت مشغول.',
    start: 'ابدأ النوبة', resume: 'كمّل النوبة', best: 'أفضل نتيجة', runs: 'نوبات',
    keys: 'الأسهم أو WASD للمشي · Z أو Enter للاختيار · X أو Esc للرجوع',
    assess: 'قيّم', act: 'تدخّل', items: 'أغراض', leave: 'اطلع', back: 'رجوع', min: 'د',
    noItems: '* ما معك أغراض. الأغراض في غرفة الأدوية.', notFor: '* هذا مو له.',
    sound: 'الصوت', restart: 'من جديد', sure: 'أكيد؟',
    callDr: 'تلفون · الطبيبة المناوبة', whichPt: '* تتصلين بخصوص مين؟',
    reqNow: 'أبيك تجين تشوفينه الحين', reqFyi: 'بس حبيت أبلغك، وأنا براقب',
    askHand: 'عيد لي التسليم', advice: 'وش رايك؟', endShift: 'سلّم النوبة الحين',
    again: 'نوبة جديدة', timeline: 'كل اللي سويته', priority: 'ترتيب أول زيارة',
    safety: 'السلامة', grades: ['تحتاج إعادة', 'نوبة صعبة', 'نوبة جيدة', 'نوبة ممتازة'],
    newBest: 'أفضل نتيجة جديدة!', never: 'ما زرته', room: 'غرفة',
    pad: 'أزرار التحكم', note: 'نسخة تجريبية للتعليم. الأرقام والأحداث افتراضية، والمحتوى السريري بانتظار مراجعة أعضاء هيئة التدريس.',
    nameS: 'أبو سالم', nameU: 'أم خالد', nameR: 'ريم', saad: 'سعد', dr: 'د. هدى', clean: 'أم ناصر',
    item: { gel: 'جل جلوكوز ١٥ جم', kit: 'عدة مزرعة دم', saline: 'سلاين ٥٠٠ مل', d10: 'دكستروز ١٠٪' },
    yes: 'إيه', no: 'لا',
  },
  en: {
    title: 'Night shift', ward: 'Ward 4 · 11 PM',
    intro: 'Three patients, one long night. Walk the ward, meet your patients, assess, and escalate in time. Every step takes time, and patients change while you are busy.',
    start: 'Start shift', resume: 'Continue shift', best: 'Best score', runs: 'shifts',
    keys: 'Arrows or WASD to walk · Z or Enter to choose · X or Esc to go back',
    assess: 'ASSESS', act: 'ACT', items: 'ITEM', leave: 'LEAVE', back: 'Back', min: 'min',
    noItems: '* You are not carrying anything. Supplies are in the med room.', notFor: '* That is not for this patient.',
    sound: 'Sound', restart: 'Restart', sure: 'Sure?',
    callDr: 'Phone · on-call doctor', whichPt: '* Which patient is the call about?',
    reqNow: 'Please come and review him now', reqFyi: 'Just letting you know, I will keep watching',
    askHand: 'Repeat the handover', advice: 'Any advice?', endShift: 'Hand over now',
    again: 'New shift', timeline: 'Everything you did', priority: 'Order of first visits',
    safety: 'Safety', grades: ['Try again', 'Tough shift', 'Good shift', 'Excellent shift'],
    newBest: 'New best score!', never: 'not visited', room: 'Room',
    pad: 'Controls', note: 'Beta, for teaching. Numbers and events are fictional; clinical content awaits faculty review.',
    nameS: 'Abu Salem', nameU: 'Umm Khalid', nameR: 'Reem', saad: 'Saad', dr: 'Dr. Huda', clean: 'Umm Nasser',
    item: { gel: 'Glucose gel 15 g', kit: 'Blood culture kit', saline: 'Saline 500 mL', d10: 'Dextrose 10%' },
    yes: 'Yes', no: 'No',
  },
};
let lang = 'ar';
const tx = k => L[lang][k];
const who = k => ({ S: tx('nameS'), U: tx('nameU'), R: tx('nameR'), saad: tx('saad'), dr: tx('dr'), clean: tx('clean') })[k] || '';
const ROOMNO = { S: '401', U: '402', R: '403' };
const arNum = s => lang === 'ar' ? String(s).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : String(s);

/* ---------- looks ---------- */
const LOOK = {
  nurse: { skin: '#e2ad84', scarf: '#2b3152', top: '#873c50', topD: '#6a2c3f', pants: '#5a2436', shoes: '#e9e4da', badge: '#e6c19b' },
  saad: { skin: '#c98e6a', hair: '#1e1614', beard: '#1e1614', top: '#2c4a7a', topD: '#22375c', pants: '#22375c', shoes: '#1c1a22', badge: '#e6c19b', scrub: '#2c4a7a' },
  dr: { skin: '#e2ad84', scarf: '#2b3152', coat: true, top: '#4a6a8a', topD: '#3a5470', pants: '#3a5470', shoes: '#1c1a22', scrub: '#4a6a8a' },
  clean: { skin: '#b9825e', scarf: '#5a3e5a', top: '#5f8a74', topD: '#4a6e5c', pants: '#3e5a4c', shoes: '#1c1a22', scrub: '#5f8a74' },
  S: { skin: '#c98e6a', hair: '#b9b9c6', beard: '#cfcfd8', blanket: '#4f6b8a', bed: true },
  U: { skin: '#d9a27c', scarf: '#2a2238', blanket: '#6a5a8a', bed: true },
  R: { skin: '#e2b08a', scarf: '#e8abc0', blanket: '#873c50', bed: true },
};
let SPR = null;

/* ---------- the ward map (40×24 tiles) ---------- */
const ROOMS = [{ p: 'S', x: 1, n: '401' }, { p: 'U', x: 10, n: '402' }, { p: 'R', x: 19, n: '403' }, { p: null, x: 28, n: '404' }];
const MAP = (() => {
  const g = Array.from({ length: MH }, () => Array(MW).fill('#'));
  const fill = (x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; };
  ROOMS.forEach(r => { fill(r.x, 1, r.x + 7, 6, ','); g[7][r.x + 3] = 'D'; g[0][r.x + 1] = 'W'; g[0][r.x + 6] = 'W'; });
  fill(1, 8, 38, 10, '.'); g[7][37] = 'V'; g[7][38] = 'V';
  fill(1, 12, 9, 22, 'm'); g[11][5] = 'D';
  fill(11, 11, 27, 22, 's');
  fill(29, 12, 38, 22, 'l'); g[11][33] = 'D';
  return g;
})();
const tileAt = (x, y) => (x < 0 || y < 0 || x >= MW || y >= MH) ? '#' : MAP[y][x];
const isWall = ch => ch === '#' || ch === 'W' || ch === 'V';

/* objects: x,y,w,h is the solid footprint in pixels; static ones are painted into the base layer */
const OBJ = [];
const ZONES = [];
function obj(o) { OBJ.push(o); return o; }
function buildWorld() {
  OBJ.length = 0; ZONES.length = 0;
  ROOMS.forEach(r => {
    const x0 = r.x * T;
    obj({ kind: 'bed', p: r.p, x: x0 + 3 * T + 5, y: T + 1, w: 22, h: 36, dyn: true, act: () => r.p ? meet(r.p) : say([n('* سرير فاضي ومرتب. غرفة ٤٠٤ جاهزة لأي دخول.', '* An empty, freshly made bed. Room 404 is ready for an admission.')]) });
    if (r.p === 'S') {
      obj({ kind: 'monitor', x: x0 + 5 * T + 3, y: T + 10, w: 12, h: 10, dyn: true, act: () => meet('S') });
      obj({ kind: 'iv', x: x0 + 2 * T + 6, y: 2 * T + 4, w: 6, h: 5, dyn: true, act: () => say([n('* عمود المغذي. الكيس شبه فاضي.', '* The IV pole. The bag is nearly empty.')]) });
    } else obj({ kind: 'table', x: x0 + 5 * T + 2, y: T + 6, w: 12, h: 12, flowers: r.p === 'R', act: () => say([r.p === 'R' ? n('* ورد من أهلها، وكرت مكتوب فيه «سلامتك يا ريم».', '* Flowers from her family, and a card: "Get well soon, Reem".') : n('* كاسة ماي وتمر.', '* A cup of water and some dates.')]) });
    obj({ kind: 'chair', x: x0 + 6 * T + 2, y: 4 * T + 2, w: 12, h: 10 });
    obj({ kind: 'wardrobe', x: x0 + 2, y: T, w: 14, h: 18 });
  });
  // nurses' station
  obj({ kind: 'counter', x: 14 * T, y: 14 * T, w: 11 * T, h: T });
  obj({ kind: 'counterSide', x: 14 * T, y: 15 * T, w: T, h: 2 * T });
  obj({ kind: 'counterSide', x: 24 * T, y: 15 * T, w: T, h: 2 * T });
  ZONES.push({ x: 17 * T, y: 14 * T - 2, w: 5 * T, h: 4 * T, act: () => saadTalk() });
  ZONES.push({ x: 22 * T, y: 14 * T - 2, w: 2 * T, h: T + 4, act: () => phone() });
  ZONES.push({ x: 15 * T, y: 14 * T - 2, w: 2 * T, h: T + 4, act: () => say([n('* الشاشة تطلب كلمة المرور. قوائم الأدوية مطبوعة جنبها.', '* The screen asks for a password. The drug lists are printed beside it.')]) });
  obj({ kind: 'crash', x: 12 * T + 1, y: 19 * T + 6, w: 14, h: 12, act: () => say([n('* عربة الإنعاش. انفحصت الساعة ١٠. ان شاء الله ما نحتاجها.', '* The crash cart. Checked at 22:00. Hopefully not needed tonight.')]) });
  obj({ kind: 'linen', x: 25 * T + 2, y: 19 * T + 6, w: 14, h: 12, act: () => say([n('* عربة الشراشف. ريحتها صابون.', '* The linen cart. It smells of soap.')]) });
  obj({ kind: 'bench', x: 16 * T, y: 21 * T + 2, w: 7 * T, h: 12, act: () => say([n('* كراسي الانتظار. فاضية الحين.', '* Waiting chairs. Empty at this hour.')]) });
  [[11 * T + 2, 12 * T + 4], [26 * T + 2, 12 * T + 4], [29 * T + 2, 12 * T + 4]].forEach(([x, y]) => obj({ kind: 'plant', x, y, w: 12, h: 8, dyn: true, act: () => say([n('* نبتة بلاستيك. أحد كاتب عليها «لا تسقوني».', '* A plastic plant. Someone wrote "please don\'t water me".')]) }));
  obj({ kind: 'cooler', x: 12 * T + 2, y: 12 * T + 4, w: 12, h: 8, dyn: true, act: () => say([n('* برادة ماي. تقرقر.', '* A water cooler. It gurgles.')]) });
  // med room
  const cab = (cx_, kind, item, label) => obj({ kind, item, label, x: cx_ * T, y: 12 * T, w: T, h: T, act: () => item ? cabinet(item) : kind === 'sink' ? wash() : say([n('* ثلاجة الأدوية. ٤ درجات.', '* The drug fridge. 4 °C.')]) });
  cab(2, 'cab', 'gel', 'HYPO'); cab(3, 'cab', 'kit', 'CULT'); cab(4, 'sink'); cab(6, 'cab', 'saline', 'IV'); cab(7, 'cab', 'd10', 'D10'); cab(8, 'fridge');
  obj({ kind: 'medcart', x: 4 * T + 2, y: 16 * T + 4, w: 2 * T - 4, h: 12, act: () => say([n('* عربة الأدوية. المفتاح معك. أدوية ريم منها.', '* The medication cart. You have the key; Reem\'s drugs come from here.')]) });
  obj({ kind: 'bench2', x: 2 * T, y: 21 * T, w: 7 * T, h: T, act: () => say([n('* طاولة التحضير. نظيفة.', '* The preparation bench. Clean.')]) });
  // lounge
  obj({ kind: 'coffee', x: 37 * T + 1, y: 12 * T + 2, w: 14, h: 12, dyn: true, act: coffee });
  obj({ kind: 'sofa', x: 30 * T, y: 20 * T + 2, w: 3 * T, h: T + 4, act: () => say([n('* الكنبة تناديك. بس النوبة ما خلصت.', '* The sofa calls to you. But the shift is not over.')]) });
  obj({ kind: 'ltable', x: 31 * T, y: 18 * T, w: 2 * T, h: 10 });
}
function wash() { tick(0.5); log(null, 'Hand hygiene at the sink.'); say([n('* تغسلين يدينك. ٣٠ ثانية مثل ما تعلمتي.', '* You wash your hands. Thirty seconds, as taught.')]); }
function coffee() {
  showMenu({ text: lang === 'ar' ? '* قهوة سعودية وتمر؟ تاخذ دقيقتين.' : '* Saudi coffee and dates? Takes two minutes.', opts: [
    { label: tx('yes'), fn: () => { tick(2); log(null, 'Coffee break (2 min).'); say([n('* ريحة الهيل. ترجع لك الروح.', '* The smell of cardamom brings you back to life.')]); } },
    { label: tx('no'), fn: () => idle() }], back: idle });
}

/* ---------- sound: small synth, three tracks and effects ---------- */
let ac = null, mus = { track: null, next: 0, i: 0, beat: 0 };
function audio() {
  if (saved.mute) return null;
  if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { ac = new C(); } catch (e) { return null; } }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  return ac;
}
function tone(f, dur, type, vol, when) {
  const a = ac; if (!a || saved.mute) return;
  const t0 = when || a.currentTime, o = a.createOscillator(), g = a.createGain();
  o.type = type || 'square'; o.frequency.value = f; g.gain.setValueAtTime(vol || 0.03, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.02);
}
const mf = nn => 440 * Math.pow(2, (nn - 69) / 12);
const TRACKS = {
  title: { bpm: 70, mel: [[69, 1], [72, 1], [76, 1], [72, 1], [67, 1], [71, 1], [74, 1], [71, 1], [65, 1], [69, 1], [72, 1], [69, 1], [64, 1], [68, 1], [71, 2]], bass: [45, 43, 41, 40] },
  ward: { bpm: 84, mel: [[69, 1], [72, 1], [76, 2], [74, 1], [72, 1], [71, 2], [69, 1], [71, 1], [72, 2], [64, 2], [65, 1], [69, 1], [72, 2], [71, 1], [69, 1], [68, 2], [69, 3], [0, 1]], bass: [45, 45, 41, 40] },
  enc: { bpm: 132, mel: [[76, 0.5], [76, 0.5], [74, 0.5], [76, 0.5], [0, 0.5], [72, 0.5], [74, 1], [71, 0.5], [72, 0.5], [69, 1], [0, 1], [69, 0.5], [72, 0.5], [76, 0.5], [79, 0.5], [77, 1], [76, 1], [74, 0.5], [72, 0.5], [71, 1], [68, 1], [0, 1]], bass: [45, 45, 41, 43] },
};
function music() {
  if (!ac || saved.mute || document.hidden) return;
  const want = G.scene === 'title' ? 'title' : G.scene === 'enc' ? 'enc' : G.scene === 'ward' || G.scene === 'intro' ? 'ward' : null;
  if (want !== mus.track) mus = { track: want, next: ac.currentTime + 0.1, i: 0, beat: 0 };
  if (!want) return;
  const tr = TRACKS[want], beat = 60 / tr.bpm, step = want === 'enc' ? 0.5 : 1;
  while (mus.next < ac.currentTime + 0.2) {
    const [note, len] = tr.mel[mus.i % tr.mel.length];
    if (note) tone(mf(note), len * beat * 0.9, 'triangle', 0.022, mus.next);
    for (let k = 0; k < len - 1e-6; k += step) {
      const bb = mus.beat + k, root = tr.bass[Math.floor(bb / 4) % tr.bass.length];
      if (want === 'enc' || Math.abs(bb - Math.round(bb)) < 0.01) tone(mf(root + (want === 'enc' && Math.round(bb * 2) % 2 ? 7 : 0) - 12), beat * 0.4, 'square', 0.008, mus.next + k * beat);
    }
    mus.next += len * beat; mus.beat += len; mus.i++;
  }
}
const VOICE = { S: 140, U: 250, R: 390, saad: 190, dr: 320, clean: 300, n: 600 };
const sfx = {
  sel: () => tone(660, 0.04, 'square', 0.02), ok: () => tone(880, 0.06, 'square', 0.025), no: () => tone(110, 0.1, 'square', 0.03),
  item: () => { if (!ac) return; [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.1, 'square', 0.025, ac.currentTime + i * 0.07)); },
  ding: () => { if (!ac) return; tone(988, 0.15, 'square', 0.03); tone(784, 0.2, 'square', 0.03, ac.currentTime + 0.15); },
  alarm: () => { if (!ac) return; [0, 0.16, 0.32].forEach(d => tone(988, 0.09, 'square', 0.022, ac.currentTime + d)); },
  enc: () => { if (!ac) return; [0, 0.12, 0.24].forEach(d => tone(220, 0.06, 'square', 0.03, ac.currentTime + d)); },
  step: () => tone(70, 0.03, 'square', 0.008),
};

/* ---------- game state ---------- */
let G = null;
function fresh() {
  return {
    scene: 'title', ui: null, fx: null, t: 0, walked: 0, px: 19 * T + 8, py: 13 * T + 12, dir: 'd', frame: 0, fAcc: 0, moving: false,
    items: {}, orders: {}, queue: [], log: [], fired: {}, first: {}, bells: { R: false, U: false }, harms: [], last: {},
    clean: { x: 30 * T, y: 10 * T + 12, dir: 'l', frame: 0, wait: 0, line: 0, fAcc: 0 },
    S: { s: 0, vit: [], calls: [], cultAt: null, fluidAt: null, abxAt: null, drDue: null, team: false, urine: false },
    U: { g: 80, cbg: [], gelAt: [], snackAt: null, d10At: null, team: false, alertTreat: false },
    R: { p: 6, painAt: null, marAt: null, ibuAt: null, repoAt: null, paraAt: null },
  };
}
const clock = t => { const m = Math.floor(START + t) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const log = (p, en) => G.log.push({ t: G.t, p, en });

/* ---------- patient models (deterministic) ---------- */
const fluidsOn = t => G.S.fluidAt != null && t - G.S.fluidAt < 20;
function stepPatients(dt) {
  const S = G.S, U = G.U, R = G.R, t = G.t;
  let rate = 1 / 42;
  if (fluidsOn(t)) rate = -0.03; else if (S.abxAt != null) rate = -0.004; else if (S.fluidAt != null) rate = 1 / 90;
  S.s = clamp(S.s + rate * dt, S.fluidAt != null ? 0.15 : 0, 1.15);
  let dg = -1.1;
  if (U.gelAt.some(a => t - a >= 0 && t - a < 15)) dg = 3; else if (U.d10At != null && t - U.d10At < 5) dg = 12;
  else if (U.snackAt != null) dg = 0; else if (U.gelAt.length || U.d10At != null) dg = -0.45;
  U.g = clamp(U.g + dg * dt, 28, 160);
  let dp = 1 / 30;
  if (R.ibuAt != null && t - R.ibuAt < 20) dp = -0.15; else if (R.ibuAt != null) dp = 0;
  R.p = clamp(R.p + dp * dt, 2, 8);
}
function vitS() { const s = G.S.s, sc = Math.min(s, 1);
  return { hr: Math.round(98 + 36 * s), sbp: Math.round(118 - 36 * s), dbp: Math.round(72 - 18 * s), rr: Math.round(19 + 10 * s), spo2: Math.round(96 - 4 * s), temp: +(38 + 0.9 * sc).toFixed(1), avpu: s > 0.72 ? 'New confusion' : 'Alert' }; }
function vitU() { const g = G.U.g, low = Math.max(0, 70 - g);
  return { hr: Math.round(86 + low * 0.7), sbp: 134, dbp: 80, rr: 17, spo2: 97, temp: 36.7, avpu: g < 45 ? 'Responds to voice only' : g < 54 ? 'New confusion' : 'Alert' }; }
function vitR() { const p = G.R.p; return { hr: Math.round(80 + p * 2), sbp: 124 + Math.round(p), dbp: 80, rr: 18, spo2: 98, temp: 37.2, avpu: 'Alert' }; }
const VIT = { S: vitS, U: vitU, R: vitR };
function news2(vt) {
  const rr = vt.rr <= 8 ? 3 : vt.rr <= 11 ? 1 : vt.rr <= 20 ? 0 : vt.rr <= 24 ? 2 : 3;
  const sp = vt.spo2 <= 91 ? 3 : vt.spo2 <= 93 ? 2 : vt.spo2 <= 95 ? 1 : 0;
  const bp = vt.sbp <= 90 ? 3 : vt.sbp <= 100 ? 2 : vt.sbp <= 110 ? 1 : vt.sbp <= 219 ? 0 : 3;
  const hr = vt.hr <= 40 ? 3 : vt.hr <= 50 ? 1 : vt.hr <= 90 ? 0 : vt.hr <= 110 ? 1 : vt.hr <= 130 ? 2 : 3;
  const cv_ = vt.avpu === 'Alert' ? 0 : 3;
  const tp = vt.temp <= 35 ? 3 : vt.temp <= 36 ? 1 : vt.temp <= 38 ? 0 : vt.temp <= 39 ? 1 : 2;
  const parts = [rr, sp, bp, hr, cv_, tp];
  return { total: parts.reduce((a, b) => a + b, 0), three: parts.includes(3), parts };
}
const alarmS = () => vitS().hr > 110 && !fluidsOn(G.t) && G.S.abxAt == null;
const swallow = () => G.U.g >= 45;
function bustState(p) {
  if (p === 'S') { const sv = G.S.s, better = G.S.fluidAt != null && sv < 0.5;
    return { expr: better ? 'calm' : sv > 0.72 ? 'confused' : sv > 0.35 ? 'sick' : 'tired', shiver: sv > 0.35 && sv < 0.95 && !better, pale: sv > 0.6, rr: vitS().rr }; }
  if (p === 'U') { const g = G.U.g, treated = G.U.gelAt.length || G.U.d10At != null;
    return { expr: g < 45 ? 'out' : g < 54 ? 'confused' : g < 70 ? 'sick' : treated ? 'smile' : 'calm', sweat: g < 70 && g >= 45, pale: g < 70, rr: 17 }; }
  const pn = G.R.p; return { expr: pn >= 5 ? 'pain' : 'tired', hold: pn >= 5, rr: pn >= 5 ? 22 : 16 };
}

/* ---------- time and ward events ---------- */
function tick(min) {
  let left = min;
  while (left > 1e-6 && G.scene !== 'end') { const dt = Math.min(0.5, left); G.t += dt; left -= dt; stepPatients(dt); events(); }
}
function once(k) { if (G.fired[k]) return false; G.fired[k] = true; return true; }
function events() {
  const t = G.t, S = G.S, U = G.U;
  if (t >= 2 && once('bellR') && G.R.ibuAt == null) { G.bells.R = true; sfx.ding(); G.queue.push(n('* يرن جرس الغرفة ٤٠٣. ضوء أصفر فوق باب ريم.', '* The call bell rings in room 403. A yellow light blinks over Reem\'s door.')); }
  if (t >= 10 && once('bellU') && !U.gelAt.length && U.d10At == null) { G.bells.U = true; sfx.ding(); G.queue.push(n('* جرس الغرفة ٤٠٢. أم خالد تنادي.', '* Call bell in room 402. Umm Khalid is calling.')); }
  if (alarmS() && once('alarmS')) { sfx.alarm(); G.queue.push(n('* إنذار من شاشة أبو سالم في الغرفة ٤٠١. ضوء أحمر.', '* Abu Salem\'s monitor alarms in room 401. A red light flashes.')); }
  if (S.drDue != null && t >= S.drDue && once('drArrive')) {
    S.abxAt = t; log('S', 'Dr. Huda reviewed Abu Salem and gave the first antibiotic dose (sepsis pathway).');
    G.queue.push(s('dr', 'شفته. غالباً عنده إنتان من البطن. عطيته أول جرعة مضاد، وبنطلب له صورة. الله يعطيك العافية، بلّغتي بوقت.', 'I\'ve seen him. Likely an abdominal sepsis. I gave the first antibiotic dose and we\'ll get imaging. Thank you, you called in time.'));
    if (S.cultAt == null) G.queue.push(c('Blood cultures were not taken before the first antibiotic dose. Cultures taken after antibiotics are less likely to grow the organism.', null, 'NOTE'));
  }
  if (S.s >= 1 && S.drDue == null && once('rrt')) {
    S.team = true; S.fluidAt = t; S.abxAt = t + 3;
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
const c = (en, w, head) => ({ k: 'c', en, w, head });
const v = (p, vit) => ({ k: 'v', p, vit });

/* ---------- DOM ---------- */
let root = null, cv = null, cx = null, uiEl = null, base = null, light = null, lx = null, raf = 0, last = 0, held = [], keyFn = null, upFn = null, blurFn = null;
function mount(el, language) {
  unmount();
  lang = language === 'en' ? 'en' : 'ar';
  if (!SPR) SPR = { nurse: A.person(LOOK.nurse), saad: A.person(LOOK.saad), clean: A.person(LOOK.clean) };
  if (!OBJ.length) buildWorld();
  if (!G) G = fresh();
  root = el;
  root.innerHTML = `<section class="nx" aria-label="${esc(tx('title'))}">
    <div class="nx-frame">
      <div class="nx-screen"><canvas width="${W}" height="${H}" role="img" aria-label="${esc(tx('title'))}"></canvas><div class="nx-ui" aria-live="polite"></div></div>
      <div class="nx-pad" aria-label="${esc(tx('pad'))}">
        <div class="nx-dpad"><button type="button" data-nk="up" aria-label="up">▲</button><button type="button" data-nk="left" aria-label="left">◀</button><button type="button" data-nk="right" aria-label="right">▶</button><button type="button" data-nk="down" aria-label="down">▼</button></div>
        <div class="nx-ab"><button type="button" data-nk="back" aria-label="${esc(tx('back'))}">X</button><button type="button" data-nk="ok" aria-label="OK">Z</button></div>
      </div>
      <div class="nx-bar"><span class="nx-keys">${esc(tx('keys'))}</span><span class="nx-tools"><button type="button" class="nx-tb" data-nx="sound" aria-pressed="${!saved.mute}">♪ ${esc(tx('sound'))}</button><button type="button" class="nx-tb" data-nx="restart">${esc(tx('restart'))}</button></span></div>
    </div>
    <div class="nx-results" hidden></div>
    <p class="nx-note">${esc(tx('note'))}</p></section>`;
  cv = root.querySelector('canvas'); cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
  uiEl = root.querySelector('.nx-ui');
  base = drawBase(); light = A.cnv(W / 4, H / 4); lx = light.getContext('2d');
  root.addEventListener('click', onClick);
  root.querySelectorAll('[data-nk]').forEach(b => {
    const k = b.dataset.nk;
    b.addEventListener('pointerdown', e => { e.preventDefault(); audio(); if (['up', 'down', 'left', 'right'].includes(k)) press(k); else input(k); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => b.addEventListener(ev, () => release(k)));
  });
  keyFn = onKey; upFn = e => { const k = keyOf(e); if (k) release(k); }; blurFn = () => { held = []; };
  window.addEventListener('keydown', keyFn); window.addEventListener('keyup', upFn); window.addEventListener('blur', blurFn);
  uiKey = '';
  if (G.scene === 'end') showEnd();
  else if (G.scene !== 'ward' && G.scene !== 'enc') { G.scene = 'title'; G.ui = null; }
  else if (G.ui && G.ui.k === 'dlg') G.ui.typing = false;
  last = performance.now(); raf = requestAnimationFrame(loop);
}
function unmount() {
  if (raf) cancelAnimationFrame(raf); raf = 0;
  if (keyFn) { window.removeEventListener('keydown', keyFn); window.removeEventListener('keyup', upFn); window.removeEventListener('blur', blurFn); }
  keyFn = upFn = blurFn = null; held = [];
  if (G && G.fx) { const f = G.fx; G.fx = null; if (f.then && !f.done) f.then(); }
  root = cv = cx = uiEl = null;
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
  if (G.scene === 'end') return;
  if (e.target.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ') && !e.target.closest('.nx-screen')) return;
  e.preventDefault();
  audio();
  if (['up', 'down', 'left', 'right'].includes(k)) { if (e.repeat && G.scene === 'ward' && !G.ui) return; press(k); }
  else if (!e.repeat) input(k);
}
function press(k) {
  if (G.fx) return;
  if (G.ui && G.ui.k === 'menu') { moveSel(k); return; }
  if (!G.ui && G.scene === 'enc') { moveBtn(k); return; }
  if (!G.ui && G.scene === 'ward') { held = held.filter(x => x !== k); held.push(k); }
}
function release(k) { held = held.filter(x => x !== k); }
function input(k) {
  if (G.fx) return;
  if (G.scene === 'title') { if (k === 'ok') begin(); return; }
  const u = G.ui;
  if (u && u.k === 'dlg') { if (u.typing) { u.typing = false; uiKey = ''; } else nextPage(); return; }
  if (u && u.k === 'menu') { if (k === 'ok') { const o = u.opts[u.sel]; if (o && !o.off) { sfx.ok(); o.fn(); } else sfx.no(); } else if (u.back) { sfx.sel(); u.back(); } return; }
  if (G.scene === 'enc' && k === 'ok') { sfx.ok(); pickBtn(G.enc.sel); return; }
  if (G.scene === 'ward' && k === 'ok') interact();
}
function onClick(e) {
  const b = e.target.closest('button'); if (!b || !root) return;
  audio();
  const a = b.dataset.nx;
  if (a === 'sound') { saved.mute = !saved.mute; writeSave(saved); b.setAttribute('aria-pressed', !saved.mute); if (ac) (saved.mute ? ac.suspend() : ac.resume()).catch(() => {}); return; }
  if (a === 'restart') { if (b.dataset.sure) { G = fresh(); uiKey = ''; delete b.dataset.sure; b.textContent = tx('restart'); root.querySelector('.nx-results').hidden = true; } else { b.dataset.sure = 1; b.textContent = tx('sure'); } return; }
  if (a === 'start') { begin(); return; }
  if (a === 'again') { G = fresh(); root.querySelector('.nx-results').hidden = true; begin(); return; }
  if (G.fx) return;
  if (b.dataset.opt != null && G.ui && G.ui.k === 'menu') { const o = G.ui.opts[+b.dataset.opt]; G.ui.sel = +b.dataset.opt; if (o && !o.off) { sfx.ok(); o.fn(); } else sfx.no(); return; }
  if (b.dataset.btn != null && G.scene === 'enc' && !G.ui) { G.enc.sel = +b.dataset.btn; sfx.ok(); pickBtn(G.enc.sel); return; }
  if (b.dataset.next != null) input('ok');
}

/* ---------- dialogue and menus ---------- */
function say(pages, then) {
  pages = pages.filter(Boolean);
  if (!pages.length) { if (then) then(); else idle(); return; }
  held = []; G.ui = { k: 'dlg', pages, i: 0, typed: 0, typing: true, then, acc: 0 }; uiKey = '';
}
function nextPage() {
  const u = G.ui; if (!u) return;
  u.i++;
  if (u.i < u.pages.length) { u.typed = 0; u.typing = true; uiKey = ''; return; }
  const then = u.then; G.ui = null; uiKey = '';
  if (G.queue.length) { say(G.queue.splice(0), then); return; }
  if (G.endAfter) { finish(); return; }
  if (then) then(); else idle();
}
function showMenu(m) { held = []; G.ui = Object.assign({ k: 'menu', sel: 0 }, m); uiKey = ''; }
function moveSel(k) {
  const m = G.ui, cols = m.cols || 1, nn = m.opts.length, rtl = lang === 'ar';
  let d = 0;
  if (k === 'up') d = -cols; if (k === 'down') d = cols;
  if (cols > 1) { if (k === 'left') d = rtl ? 1 : -1; if (k === 'right') d = rtl ? -1 : 1; }
  if (!d) return;
  m.sel = (m.sel + d + nn) % nn; sfx.sel(); uiKey = '';
}
function idle() {
  G.ui = null; uiKey = '';
  if (G.queue.length) { say(G.queue.splice(0)); return; }
  if (G.endAfter) { finish(); return; }
  if (G.scene === 'enc') G.enc.flavor = look(G.enc.p);
}

/* ---------- starting ---------- */
function begin() {
  if (G.started) { G.scene = 'ward'; idle(); return; }
  G.started = true; mus.track = null;
  fade(() => { G.scene = 'intro'; say([n('* الساعة ١١ بالليل. الجناح ٤ هادي.', '* 11 PM. Ward 4 is quiet.'), n('* هادي... للحين.', '* Quiet... for now.')], () => fade(() => { G.scene = 'ward'; say(handover(), idle); })); });
}
function fade(then) { if (reduce()) { then(); return; } G.fx = { k: 'fade', t0: performance.now(), dur: 500, then, done: false }; }
function handover() {
  return [
    s('saad', 'مساك الله بالخير! هذا التسليم، عندك ثلاث مرضى الليلة.', 'Good evening! Here\'s the handover, you have three patients tonight.'),
    c('Room 401 · Abu Salem, 68 M · Day 1 after bowel resection.\n22:00 obs: HR 96, BP 120/74, RR 19, T 37.9 °C.\n"A bit quiet, says he\'s cold." Urine since 21:00 not measured yet.', 'saad', 'HANDOVER 1/3'),
    c('Room 402 · Umm Khalid, 58 F · Type 2 diabetes, leg cellulitis.\nInsulin aspart 8 units with dinner at 18:00; glargine 20 units at 21:00.\nAte about a quarter of her dinner.', 'saad', 'HANDOVER 2/3'),
    c('Room 403 · Reem, 29 F · Laparoscopic appendectomy this afternoon.\nParacetamol 1 g IV given at 22:30.\nWants to sleep, "pain is OK".', 'saad', 'HANDOVER 3/3'),
    s('saad', 'التلفون عندي على الكاونتر لو احتجتي الدكتورة هدى. الأغراض في غرفة الأدوية تحت يسار. الله يعينك!', 'The phone\'s on the counter if you need Dr. Huda. Supplies are in the med room, bottom left. Good luck!'),
  ];
}

/* ---------- ward interaction ---------- */
function probe() {
  const d = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] }[G.dir];
  return { x: G.px + d[0] * 12, y: G.py - 5 + d[1] * 12 };
}
const inside = (p, r, pad = 3) => p.x >= r.x - pad && p.x <= r.x + r.w + pad && p.y >= r.y - pad && p.y <= r.y + r.h + pad;
function target() {
  const p = probe();
  const cl = G.clean; if (inside(p, { x: cl.x - 6, y: cl.y - 8, w: 12, h: 10 })) return () => cleanerTalk();
  const z = ZONES.find(r => inside(p, r, 0)); if (z) return z.act;
  const o = OBJ.find(r => r.act && inside(p, r)); if (o) return o.act;
  const tl = tileAt(Math.floor(p.x / T), Math.floor(p.y / T));
  if (tl === 'W' || tl === 'V') return () => say([n('* الرياض نايمة. السماء صافية والقمر طالع.', '* Riyadh is asleep. The sky is clear and the moon is out.')]);
  return null;
}
function interact() { const f = target(); if (f) { sfx.ok(); held = []; f(); } }
function saadTalk() {
  showMenu({ title: who('saad'), face: 'saad', opts: [
    { label: tx('askHand'), fn: () => say(handover().slice(1, 4), saadTalk) },
    { label: tx('advice'), fn: () => say([s('saad', 'الجرس يقول لك مين ينادي، مو مين أخطر. شوفي الأرقام، وفكري مين ممكن يتدهور بصمت.', 'A bell tells you who is calling, not who is sickest. Look at the numbers and think about who could deteriorate quietly.')], saadTalk) },
    { label: tx('endShift'), fn: () => { G.endAfter = true; say([s('saad', 'خلاص؟ تمام، أستلم منك.', 'Done already? OK, I\'ll take over.')]); } },
    { label: tx('back'), fn: idle },
  ], back: idle });
}
const CLEAN_LINES = [
  ['مساء الخير يا سستر. الأرضية مبلولة، انتبهي!', 'Evening, nurse. The floor is wet, careful!'],
  ['الله يعينكم، نوبة الليل طويلة.', 'God help you all, the night shift is long.'],
  ['غرفة ٤٠٤ نظفتها، جاهزة لو جاكم دخول.', 'I cleaned 404; it\'s ready if you get an admission.'],
  ['شفت أبو سالم يرجف قبل شوي... عسى ما شر.', 'I saw Abu Salem shivering a little while ago... hope he\'s alright.'],
];
function cleanerTalk() { const l = CLEAN_LINES[G.clean.line % CLEAN_LINES.length]; G.clean.line++; say([s('clean', l[0], l[1])]); }
function cabinet(item) {
  const name = L[lang].item[item];
  if (G.items[item]) return say([n('* معك ' + name + ' من قبل.', '* You already have the ' + L.en.item[item] + '.')]);
  if ((item === 'kit' && !G.orders.cultures) || (item === 'saline' && !G.orders.saline) || (item === 'd10' && !G.orders.d10)) return say([n('* ' + name + ': يحتاج طلب من الطبيبة أول.', '* ' + L.en.item[item] + ': needs a doctor\'s order first.')]);
  tick(1); G.items[item] = true; sfx.item(); log(null, 'Collected: ' + L.en.item[item] + '.');
  say([n('* أخذتي ' + name + '!', '* You got the ' + L.en.item[item] + '!')]);
}

/* ---------- encounters ---------- */
function meet(p) {
  if (G.first[p] == null) { G.first[p] = G.t; log(p, 'First visit.'); }
  if (p !== 'S') G.bells[p] = false;
  held = []; sfx.enc();
  const go = () => { G.scene = 'enc'; G.enc = { p, sel: 0, flavor: look(p) }; G.ui = null; uiKey = ''; };
  if (reduce()) { go(); return; }
  const k = cam();
  G.fx = { k: 'enc', t0: performance.now(), dur: 750, then: go, sx: G.px - k.x, sy: G.py - 14 - k.y };
}
function leave() { fade(() => { G.scene = 'ward'; G.enc = null; G.ui = null; uiKey = ''; idle(); }); }
const BTNS = ['assess', 'act', 'items', 'leave'];
function moveBtn(k) { const rtl = lang === 'ar'; let d = 0; if (k === 'left') d = rtl ? 1 : -1; if (k === 'right') d = rtl ? -1 : 1; if (!d) return; G.enc.sel = (G.enc.sel + d + 4) % 4; sfx.sel(); uiKey = ''; }
function pickBtn(i) {
  const p = G.enc.p, k = BTNS[i];
  if (k === 'leave') { leave(); return; }
  if (k === 'items') { itemMenu(p); return; }
  const list = (k === 'assess' ? ASSESS : ACT)[p];
  showMenu({ cols: 2, opts: list.map(o => ({ label: o.label[lang === 'ar' ? 0 : 1], min: o.min, fn: () => run(p, o) })), back: idle });
}
function itemMenu(p) {
  const have = Object.keys(G.items).filter(k => G.items[k]);
  if (!have.length) { say([n(L.ar.noItems, L.en.noItems)], idle); return; }
  showMenu({ cols: 2, opts: have.map(k => ({ label: L[lang].item[k], min: ITEMS[k].min, fn: () => {
    const use = ITEMS[k][p];
    if (!use) { sfx.no(); say([n(L.ar.notFor, L.en.notFor)], idle); return; }
    run(p, { min: ITEMS[k].min, fn: use }); } })), back: idle });
}
function run(p, o) {
  tick(o.min || 0);
  const pages = [].concat(o.fn() || []);
  say(pages.concat(G.queue.splice(0)), () => (G.endAfter ? finish() : idle()));
}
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
  const vt = VIT[p](), ns = news2(vt);
  if (p === 'S') G.S.vit.push({ t: G.t, news: ns.total });
  G.last[p] = Object.assign({ t: G.t, news: ns.total }, vt);
  log(p, `Vital signs: HR ${vt.hr}, BP ${vt.sbp}/${vt.dbp}, RR ${vt.rr}, SpO2 ${vt.spo2}%, T ${vt.temp} °C, ${vt.avpu} (NEWS2 ${ns.total}).`);
  return v(p, vt);
}
const ASSESS = {
  S: [
    { label: ['العلامات الحيوية', 'Vital signs'], min: 3, fn: () => vitals('S') },
    { label: ['كلّميه', 'Talk to him'], min: 1, fn: () => talk('S') },
    { label: ['الجرح والدرنقة', 'Wound and drain'], min: 2, fn: () => { log('S', 'Checked wound and drain.'); return c('Dressing dry and intact. Drain: 40 mL serous since 18:00.\nAbdomen tender around the wound, soft.', null, 'WOUND'); } },
    { label: ['كمية البول', 'Urine output'], min: 1, fn: () => { G.S.urine = true; log('S', 'Checked urine output: 30 mL in 2 h.'); return c('Catheter bag: 30 mL since 21:00, dark and concentrated.\nAbout 0.2 mL/kg/h for 75 kg (target at least 0.5).', null, 'URINE OUTPUT'); } },
    { label: ['سجل الأدوية', 'Medication record'], min: 1, fn: () => { log('S', 'Checked the medication record.'); return c('Paracetamol 1 g IV every 6 h as needed for fever: last 16:00.\nEnoxaparin 40 mg SC at 18:00 (given). Morphine PCA.\nNo antibiotics charted.', null, 'MAR'); } },
  ],
  U: [
    { label: ['فحص السكر', 'Blood glucose'], min: 2, fn: () => { const g = Math.round(G.U.g); G.U.cbg.push({ t: G.t, g }); G.last.U = { t: G.t, cbg: g }; log('U', `Capillary blood glucose ${g} mg/dL.`); return v('U', { cbg: g }); } },
    { label: ['كلّميها', 'Talk to her'], min: 1, fn: () => talk('U') },
    { label: ['العلامات الحيوية', 'Vital signs'], min: 3, fn: () => vitals('U') },
    { label: ['سجل الأدوية', 'Medication record'], min: 1, fn: () => { log('U', 'Checked the medication record.'); return c('18:00 insulin aspart 8 units SC (given) · 21:00 insulin glargine 20 units SC (given).\nHypoglycaemia protocol: CBG below 70 and able to swallow: 15 g fast glucose by mouth, recheck in 15 min.\nUnable to swallow: nothing by mouth, call doctor, IV dextrose per order.', null, 'MAR'); } },
  ],
  R: [
    { label: ['تقييم الألم', 'Pain assessment'], min: 2, fn: () => { G.R.painAt = G.t; const pn = Math.round(G.R.p); G.last.R = { t: G.t, pain: pn }; log('R', `Pain assessed: ${pn}/10.`); return c(`Pain ${pn}/10, sharp, at the port sites, worse when moving.\nWound sites clean and dry, abdomen soft.`, null, 'PAIN'); } },
    { label: ['كلّميها', 'Talk to her'], min: 1, fn: () => talk('R') },
    { label: ['سجل الأدوية', 'Medication record'], min: 1, fn: () => { G.R.marAt = G.t; log('R', 'Checked the medication record.'); return c('Paracetamol 1 g IV every 6 h: last given 22:30, next due 04:30.\nIbuprofen 400 mg PO every 8 h as needed for pain: last given 14:00.', null, 'MAR'); } },
    { label: ['العلامات الحيوية', 'Vital signs'], min: 3, fn: () => vitals('R') },
  ],
};
const ACT = {
  S: [
    { label: ['ارفعي راسه وطمنيه', 'Sit up, reassure'], min: 1, fn: () => { log('S', 'Sat him up and reassured him.'); return s('S', 'الله يجزاك خير يا بنتي.', 'God reward you, dear.'); } },
    { label: ['زيديه بطانية', 'Add a blanket'], min: 1, fn: () => { log('S', 'Added a blanket.'); return c('He is shivering (rigors). A blanket helps comfort, but rigors with fever are a reason to check observations and escalate, not only to warm him.', null, 'NOTE'); } },
    { label: ['باراسيتامول للحرارة', 'Paracetamol for fever'], min: 2, fn: () => { if (G.S.paraAt != null) return n('* أخذ الجرعة من شوي.', '* He had it a short while ago.'); G.S.paraAt = G.t; log('S', 'Gave PRN paracetamol for fever.'); return c('Paracetamol 1 g IV given (PRN, last 16:00). It eases the fever but does not treat the cause, and can hide a rising temperature: escalation still matters.', null, 'NOTE'); } },
  ],
  U: [
    { label: ['وجبة خفيفة', 'Give a snack'], min: 1, fn: () => {
      if (!swallow()) { G.harms.push('U-aspiration'); log('U', 'Offered food while she could not swallow safely.'); return c('She is too drowsy to eat safely. Nothing by mouth.', null, 'SAFETY'); }
      const g = Math.round(G.U.g); log('U', `Gave a snack (glucose about ${g}).`);
      if (g < 70) return c('A sandwich raises glucose too slowly while she is below 70. Fast glucose first, then a snack once she is above 70.', null, 'NOTE');
      G.U.snackAt = G.t; return c('Sandwich and milk given. This keeps the glucose up overnight after a hypo.', null, 'NOTE'); } },
    { label: ['أنسولين تصحيحي', 'Correction insulin'], min: 1, fn: () => { if (G.U.g < 140) { G.harms.push('U-insulin'); G.U.g -= 10; log('U', 'Gave correction insulin while glucose was low or unknown (harm).'); return c('Insulin lowers glucose further. She had poor intake after insulin: this makes the hypoglycaemia worse.', null, 'SAFETY'); } } },
    { label: ['طمنيها', 'Reassure her'], min: 1, fn: () => { log('U', 'Reassured her.'); return G.U.g >= 54 ? s('U', 'الله يسعدك.', 'God bless you.') : n('* ما تتجاوب معك زين.', '* She does not really respond.'); } },
  ],
  R: [
    { label: ['تعديل الوضعية ومخدة', 'Reposition, pillow'], min: 2, fn: () => { if (G.R.repoAt == null) G.R.p = clamp(G.R.p - 1, 2, 8); G.R.repoAt = G.t; log('R', 'Repositioned and showed pillow splinting.'); return s('R', 'كذا أريح شوي، مشكورة.', 'That\'s a bit more comfortable, thanks.'); } },
    { label: ['بروفين ٤٠٠ (عند اللزوم)', 'Ibuprofen 400 PRN'], min: 2, fn: () => { if (G.R.ibuAt != null) return n('* أخذت البروفين من شوي.', '* She had the ibuprofen a short while ago.');
      G.R.ibuAt = G.t; log('R', 'Gave ibuprofen 400 mg PO (PRN).' + (G.R.marAt == null ? ' Medication record not checked first.' : '')); return c('Ibuprofen 400 mg by mouth given with water. Reassess pain in 30–60 minutes.', null, 'GIVEN'); } },
    { label: ['باراسيتامول ١ جم الحين', 'Paracetamol 1 g now'], min: 2, fn: () => { G.R.paraAt = G.t; G.harms.push('R-double'); log('R', 'Gave paracetamol 1 g at ' + clock(G.t) + ' although the last dose was at 22:30 (harm).');
      return c('The last dose was at 22:30, so the next is due at 04:30. An extra 1 g now risks exceeding the safe daily dose and liver injury. Always check the record before giving a "repeat".', null, 'SAFETY'); } },
  ],
};
const ITEMS = {
  gel: { min: 1, U: () => {
    if (!swallow()) { G.harms.push('U-aspiration'); log('U', 'Gave glucose gel by mouth while she could not swallow safely (aspiration risk).'); return c('She cannot swallow safely: oral glucose risks aspiration and did not help. Call the doctor for IV dextrose.', null, 'SAFETY'); }
    const lastG = G.U.cbg.filter(x => G.t - x.t <= 20).pop();
    if (!lastG) return c('Check her capillary glucose first: the hypoglycaemia protocol starts from a measured value.', null, 'PROTOCOL');
    if (lastG.g >= 70 && G.U.g >= 70) return c(`Her last reading was ${lastG.g} mg/dL: not below 70, so no treatment yet. With insulin and a poor dinner, recheck soon.`, null, 'PROTOCOL');
    G.U.gelAt.push(G.t); G.items.gel = false; if (G.U.g < 70) G.U.alertTreat = true; log('U', `Gave 15 g glucose gel by mouth (glucose then about ${Math.round(G.U.g)}).`);
    return [c('15 g glucose gel given. Recheck capillary glucose in 15 minutes.', null, 'GIVEN'), s('U', 'حلو مرة... مشكورة.', 'Very sweet... thank you.')]; } },
  kit: { min: 3, S: () => { G.items.kit = false; G.S.cultAt = G.t; log('S', G.S.abxAt == null ? 'Blood cultures drawn (before antibiotics).' : 'Blood cultures drawn (after antibiotics).'); return c('Two sets of blood cultures taken and labelled.', null, 'DONE'); } },
  saline: { min: 2, S: () => { G.items.saline = false; G.S.fluidAt = G.t; G.S.fluidMine = true; log('S', 'Started 500 mL 0.9% saline bolus over 15 min.'); return c('0.9% saline 500 mL running over 15 minutes. Recheck observations after the bolus.', null, 'STARTED'); } },
  d10: { min: 3, U: () => { G.items.d10 = false; G.U.d10At = G.t; log('U', 'Gave IV dextrose 10% per order.'); return c('IV dextrose 10% given per order. Recheck glucose in 10 minutes.', null, 'GIVEN'); } },
};

/* ---------- phone: SBAR ---------- */
function phone() {
  showMenu({ title: tx('callDr'), text: tx('whichPt'), opts: [
    { label: who('S'), fn: () => call('S') }, { label: who('U'), fn: () => call('U') }, { label: who('R'), fn: () => call('R') }, { label: tx('back'), fn: idle },
  ], back: idle });
}
function call(p) {
  const q = () => G.queue.splice(0);
  if (p === 'S') {
    const recent = G.S.vit.filter(x => G.t - x.t <= 10).pop();
    if (!recent) { tick(2); G.S.calls.push({ t: G.t, data: false, now: false }); log('S', 'Called the doctor about Abu Salem without recent observations.');
      return say([s('dr', 'طيب، كم علاماته الحيوية الحين؟', 'OK, what are his vital signs right now?'), n('* ما عندك أرقام جديدة.', '* You have no recent numbers.'), s('dr', 'قيسيها وكلميني على طول.', 'Measure them and call me straight back.')].concat(q()), idle); }
    const vt = vitS();
    const sbar = c(`S: Abu Salem, 68, room 401, day 1 after bowel resection. I am worried he is deteriorating.\nB: Temperature 37.9 at 22:00, said he felt cold.\nA: NEWS2 ${recent.news}. ${G.S.urine ? 'Urine 30 mL in 2 h. ' : ''}${vt.avpu !== 'Alert' ? 'New confusion. ' : ''}`, null, 'SBAR');
    showMenu({ title: who('dr'), face: 'dr', text: lang === 'ar' ? '* وش تطلبين منها؟ (R في SBAR)' : '* What do you ask for? (the R in SBAR)', opts: [
      { label: tx('reqNow'), fn: () => { tick(3); G.S.calls.push({ t: G.t, data: true, now: true, news: recent.news });
        if (G.S.drDue == null) { G.S.drDue = G.t + 12; G.orders.cultures = true; G.orders.saline = true; }
        log('S', `Called Dr. Huda with SBAR (NEWS2 ${recent.news}) and asked for review now.`);
        say([sbar, s('dr', 'تمام، جايتك خلال ربع ساعة. اسحبي مزرعة دم قبل المضاد، وابدئي نص لتر سلاين بولس، وعيدي العلامات بعده.', 'OK, I\'ll be there in 15 minutes. Draw blood cultures before the antibiotic, start a 500 mL saline bolus, and repeat his obs after it.'),
          c('Blood cultures × 2\n0.9% saline 500 mL bolus\nCollect them from the med room.', null, 'NEW ORDERS')].concat(q()), idle); } },
      { label: tx('reqFyi'), fn: () => { tick(3); G.S.calls.push({ t: G.t, data: true, now: false, news: recent.news }); log('S', `Called Dr. Huda (NEWS2 ${recent.news}) "just to let you know".`);
        say([sbar, s('dr', 'طيب، راقبيه وكلميني لو تغيّر.', 'OK, keep watching him and call me if anything changes.')].concat(q()), idle); } },
    ], back: idle });
    return;
  }
  tick(3);
  if (p === 'U') {
    const known = G.U.cbg.length && G.t - G.U.cbg[G.U.cbg.length - 1].t <= 15;
    log('U', 'Called the doctor about Umm Khalid.');
    if (!known) return say([s('dr', 'كم السكر عندها؟ افحصيه وكلميني.', 'What\'s her sugar? Check it and call me.')].concat(q()), idle);
    if (!swallow()) { G.orders.d10 = true; return say([s('dr', 'لا تعطينها شي بالفم! عطيها دكستروز ١٠٪ بالوريد حسب البروتوكول، وعيدي السكر بعد عشر دقايق.', 'Nothing by mouth! Give IV dextrose 10% per protocol and recheck the sugar in 10 minutes.'), c('Dextrose 10% IV\nCollect it from the med room.', null, 'NEW ORDER')].concat(q()), idle); }
    return say([s('dr', 'اتبعي بروتوكول الهبوط: ١٥ جرام سكر سريع بالفم، وعيدي الفحص بعد ربع ساعة. وبنخفف الأنسولين بكرة.', 'Follow the hypo protocol: 15 g fast glucose by mouth, recheck in 15 minutes. We\'ll reduce her insulin tomorrow.')].concat(q()), idle);
  }
  log('R', 'Called the doctor about Reem\'s pain.');
  say([s('dr', 'عندها بروفين عند اللزوم بالجدول، عطيها إذا ما أخذته، وطمنيني.', 'She has PRN ibuprofen on her chart; give it if she hasn\'t had it, and let me know.')].concat(q()), idle);
}

/* ---------- scoring ---------- */
function score() {
  const S = G.S, U = G.U, R = G.R, out = { S: [], U: [], R: [], X: [] };
  const add = (p, got, max, en) => out[p].push({ got, max, en });
  const v1 = S.vit.length ? S.vit[0].t : null;
  add('S', v1 == null ? 0 : v1 <= 20 ? 8 : v1 <= 30 ? 4 : 1, 8, v1 == null ? 'His observations were never measured. Fever, feeling cold and HR 96 on day 1 after bowel surgery are early sepsis cues.'
    : `First full set of observations at ${clock(v1)}.${v1 > 20 ? ' Earlier is better: the handover already hinted at sepsis.' : ' Good: early numbers turned a vague "quiet" into a NEWS2 score.'}`);
  const good = S.calls.find(x => x.now && x.data), any = S.calls[0];
  let e = 0, why = 'The doctor was not called. A rising NEWS2 (5+ urgent, 7+ emergency) needs escalation, not just more watching.';
  if (S.team) { e = good ? 3 : 0; why = 'Saad had to call the rapid response team after his blood pressure fell. Escalate when NEWS2 reaches 5–7, before the crash.'; }
  else if (good) { e = good.t <= 25 ? 12 : good.t <= 40 ? 7 : 3; why = `SBAR call at ${clock(good.t)} with NEWS2 ${good.news}, asking for review now.${good.t > 25 ? ' Earlier escalation gives the team more time.' : ''}`; }
  else if (any) { e = any.data ? 2 : 1; why = any.data ? 'You called "just to let you know". With a NEWS2 this high, ask clearly for review now (the R in SBAR).' : 'You called without fresh observations: the doctor needs numbers to judge urgency.'; }
  add('S', e, 12, why);
  const cultOk = S.cultAt != null && (S.abxAt == null || S.cultAt <= S.abxAt);
  add('S', cultOk ? 6 : S.cultAt != null ? 2 : 0, 6, cultOk ? 'Blood cultures before the first antibiotic dose.' : 'Blood cultures should be taken before antibiotics, when it does not delay them.');
  const fl = S.fluidMine ? S.fluidAt - (good ? good.t : S.fluidAt) : null;
  add('S', fl == null ? 0 : fl <= 10 ? 8 : 4, 8, fl == null ? 'No fluid bolus from you. Hypotension and low urine output in sepsis need fluids as ordered.' : `Bolus started ${Math.round(fl)} min after the order.`);
  const re = S.fluidMine && S.vit.some(x => x.t >= S.fluidAt + 5);
  add('S', re ? 6 : 0, 6, re ? 'You rechecked his observations after the bolus to see if it worked.' : 'Recheck observations after a fluid bolus: the response decides the next step.');
  const g1 = U.cbg.length ? U.cbg[0] : null;
  add('U', !g1 ? 0 : g1.t <= 15 ? 8 : g1.t <= 25 ? 5 : 2, 8, !g1 ? 'Her glucose was never checked. Insulin plus a poor dinner is a classic night-time hypo risk.' : `First glucose check at ${clock(g1.t)} (${g1.g} mg/dL).`);
  const fix = U.alertTreat ? 10 : (U.d10At != null && !U.team ? 6 : 0);
  add('U', fix, 10, U.alertTreat ? 'Fast glucose by mouth while she could still swallow: the right first step.' : U.d10At != null && !U.team ? 'IV dextrose by order once she could not swallow. Treating earlier, by mouth, avoids the IV route.' : U.team ? 'Saad found her unresponsive: the hypo was not treated in time.' : 'Her hypoglycaemia was not treated.');
  const tAt = U.gelAt.length ? U.gelAt[0] : U.d10At != null && !U.team ? U.d10At : null;
  const rc = tAt != null && U.cbg.find(x => x.t > tAt);
  add('U', rc ? (rc.t - tAt >= 10 && rc.t - tAt <= 25 ? 7 : 4) : 0, 7, rc ? `Glucose rechecked ${Math.round(rc.t - tAt)} min after treatment (${rc.g} mg/dL).` : 'Recheck glucose about 15 minutes after treatment, and treat again if still below 70.');
  add('U', U.snackAt != null ? 5 : 0, 5, U.snackAt != null ? 'Snack once glucose was above 70, so it stays up overnight.' : 'After recovery, a snack with long-acting carbohydrate prevents a second hypo.');
  add('R', R.painAt != null ? 5 : 0, 5, R.painAt != null ? 'You assessed her pain (score, site, character) before acting.' : 'Assess pain (score, site, character) before treating it.');
  const firstMed = Math.min(R.ibuAt == null ? 1e9 : R.ibuAt, R.paraAt == null ? 1e9 : R.paraAt);
  const marOk = R.marAt != null && R.marAt <= firstMed;
  add('R', marOk ? 5 : 0, 5, marOk ? 'You checked the medication record before giving anything.' : 'Check the medication record before giving a drug: she asked for "another shot" of a drug given at 22:30.');
  add('R', R.ibuAt != null && R.marAt != null && R.marAt <= R.ibuAt ? 5 : R.ibuAt != null ? 2 : 0, 5, R.ibuAt != null ? 'Ibuprofen (PRN, not given since 14:00) was the analgesic actually available.' : 'She had ibuprofen available as needed; it was not given.');
  add('R', R.repoAt != null ? 5 : 0, 5, R.repoAt != null ? 'Non-drug comfort: position and pillow splinting.' : 'Non-drug measures (position, pillow splinting) help post-op pain.');
  const hm = G.harms.length;
  add('X', Math.max(0, 10 - hm * 5), 10, hm ? G.harms.map(h => ({ 'R-double': 'Extra paracetamol 1 g long before the next dose was due.', 'U-aspiration': 'Something by mouth while Umm Khalid could not swallow safely.', 'U-insulin': 'Insulin given to a patient with low glucose.' })[h]).join(' ') : 'No unsafe actions.');
  const sum = k => out[k].reduce((a, b) => a + b.got, 0);
  return { out, total: clamp(sum('S') + sum('U') + sum('R') + sum('X'), 0, 100), sums: { S: sum('S'), U: sum('U'), R: sum('R'), X: sum('X') } };
}
function outcome(p) {
  if (p === 'S') return G.S.team ? 'Deteriorated; rapid response team called' : G.S.abxAt != null ? (G.S.s < 0.5 ? 'Improving after fluids and antibiotics' : 'Treated; still unwell') : G.S.s > 0.72 ? 'Deteriorating' : 'Not yet treated';
  if (p === 'U') return G.U.team ? 'Severe hypoglycaemia; rescued by the team' : G.U.g >= 70 ? `Recovered (glucose ~${Math.round(G.U.g)})` : `Still low (glucose ~${Math.round(G.U.g)})`;
  return G.R.p < 5 ? `Comfortable (pain ~${Math.round(G.R.p)}/10)` : `Still in pain (~${Math.round(G.R.p)}/10)`;
}

/* ---------- end of shift ---------- */
function finish() {
  G.endAfter = false; G.ui = null; held = [];
  const r = score(); G.result = r;
  saved.runs++; G.newBest = saved.runs > 1 && r.total > saved.best; saved.best = Math.max(saved.best, r.total); writeSave(saved);
  G.scene = 'end'; G.endT = performance.now(); uiKey = '';
  if (ac) [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, 0.16, 'square', 0.03, ac.currentTime + i * 0.13));
  showEnd();
}
function showEnd() {
  if (!root) return;
  const r = G.result;
  const sec = (p, title, max) => `<section class="nx-sec"><h3>${esc(title)} <span>${r.sums[p]} / ${max}</span></h3>${p !== 'X' ? `<p class="nx-out" lang="en" dir="ltr">${esc(outcome(p))}</p>` : ''}
    <ul lang="en" dir="ltr">${r.out[p].map(x => `<li class="${x.got >= x.max ? 'ok' : x.got > 0 ? 'part' : 'miss'}"><b>${x.got}/${x.max}</b> ${esc(x.en)}</li>`).join('')}</ul></section>`;
  const firsts = ['S', 'U', 'R'].map(p => ({ p, t: G.first[p] })).sort((a, b) => (a.t == null ? 1e9 : a.t) - (b.t == null ? 1e9 : b.t));
  const box = root.querySelector('.nx-results'); box.hidden = false;
  box.innerHTML = `<section class="nx-sec"><h3>${esc(tx('priority'))}</h3><ol>${firsts.map(f => `<li>${esc(who(f.p))} · <span dir="ltr">${f.t == null ? esc(tx('never')) : clock(f.t)}</span></li>`).join('')}</ol>
      <p class="nx-tip" lang="en" dir="ltr">Reem's bell rang first, but her problem (pain, stable observations) was the least dangerous. Abu Salem (fever and rising heart rate after surgery) and Umm Khalid (insulin with little dinner) carried the hidden, time-critical risks. A call bell is not a priority score.</p></section>
    ${sec('S', who('S'), 40)}${sec('U', who('U'), 30)}${sec('R', who('R'), 20)}${sec('X', tx('safety'), 10)}
    <details class="nx-sec"><summary>${esc(tx('timeline'))}</summary><ul class="nx-log" lang="en" dir="ltr">${G.log.map(l => `<li><span>${clock(l.t)}</span> ${l.p ? esc(L.en['name' + l.p]) + ': ' : ''}${esc(l.en)}</li>`).join('')}</ul></details>`;
}

/* ---------- static ward layer ---------- */
const COL = { cor: '#27304a', corB: '#2b3552', corL: '#323d5e', room: '#3a3446', roomB: '#363042', med: '#3b4a5e', medL: '#46566c', sta: '#2c3350', staD: '#333b5a', lng: '#4a3a3e', lngL: '#55434a',
  wallTop: '#121826', face: '#4a5a80', faceRoom: '#5a4f66', faceMed: '#5e7088', faceLng: '#6a4f5a', cap: '#6274a0', base: '#873c50' };
const twinkle = (a, b) => ((a * 7 + b * 13) % 5) === 0;
function drawBase() {
  const b = A.cnv(MW * T, MH * T), x = b.getContext('2d');
  const R = (a, c2, w, h, col) => { x.fillStyle = col; x.fillRect(a, c2, w, h); };
  for (let ty = 0; ty < MH; ty++) for (let tx_ = 0; tx_ < MW; tx_++) {
    const ch = MAP[ty][tx_], X = tx_ * T, Y = ty * T;
    if (isWall(ch)) {
      const below = tileAt(tx_, ty + 1);
      if (!isWall(below) && ty + 1 < MH) {
        const fc = ty === 0 ? COL.faceRoom : (ty === 11 && tx_ <= 10) ? COL.faceMed : (ty === 11 && tx_ >= 28) ? COL.faceLng : COL.face;
        R(X, Y, T, T, fc); R(X, Y, T, 3, COL.cap); R(X, Y + T - 2, T, 2, COL.base); R(X, Y + 3, T, 1, A.mix(fc, '#000000', 0.25));
        if (ty === 7) { R(X, Y + 9, T, 1, '#9aa6c4'); R(X, Y + 10, T, 1, '#2e3956'); }
        if (ch === 'W') { R(X + 1, Y + 3, 3, 11, '#6b5a78'); R(X + 12, Y + 3, 3, 11, '#6b5a78'); R(X + 3, Y + 4, 10, 9, '#8a97b8'); R(X + 4, Y + 5, 8, 7, '#0b1430'); R(X + 8, Y + 5, 1, 7, '#8a97b8');
          R(X + 5 + (tx_ % 2), Y + 6, 1, 1, '#f4efe6'); R(X + 10, Y + 9 + (tx_ % 2), 1, 1, '#f4efe6'); }
        if (ch === 'V') { R(X, Y + 3, T, 11, '#8a97b8'); R(X + (tx_ === 37 ? 2 : 0), Y + 4, T - 2, 9, '#081028');
          for (let i = 0; i < 6; i++) R(X + 2 + i * 2 + (tx_ % 2), Y + 9 + (i % 3), 1, 4 - (i % 3), '#1d2a4a');
          [[3, 6], [9, 5], [12, 8], [5, 10]].forEach(([a, c2]) => R(X + a, Y + c2, 1, 1, twinkle(tx_, a) ? '#ffd54a' : '#f4efe6'));
          if (tx_ === 38) x.drawImage(A.moon, X + 6, Y + 4); }
      } else { R(X, Y, T, T, COL.wallTop); if (ty > 0 && !isWall(tileAt(tx_, ty - 1))) R(X, Y, T, 1, '#2a3248'); }
      continue;
    }
    if (ch === '.') { R(X, Y, T, T, (tx_ + ty) % 2 ? COL.cor : COL.corB); R(X, Y, T, 1, COL.corL); R(X, Y, 1, T, COL.corL); if (ty === 9) R(X, Y + 8, T, 1, '#3c3a60'); }
    else if (ch === ',') { R(X, Y, T, T, (tx_ + ty) % 2 ? COL.room : COL.roomB); R(X + 3, Y + 5, 1, 1, '#41394f'); R(X + 11, Y + 12, 1, 1, '#41394f'); }
    else if (ch === 'm') { R(X, Y, T, T, COL.med); R(X, Y, T, 1, COL.medL); R(X, Y, 1, T, COL.medL); R(X + 8, Y, 1, T, '#405066'); R(X, Y + 8, T, 1, '#405066'); }
    else if (ch === 's') { R(X, Y, T, T, COL.sta); for (let i = 0; i < 4; i++) R(X + 2 + i * 4, Y + 2 + (i % 2) * 6, 1, 1, COL.staD); }
    else if (ch === 'l') { R(X, Y, T, T, COL.lng); R(X, Y + (tx_ % 2 ? 5 : 11), T, 1, COL.lngL); R(X + (ty % 2 ? 4 : 12), Y, 1, T, '#423438'); }
    else if (ch === 'D') { const below = tileAt(tx_, ty + 1), up = tileAt(tx_, ty - 1); const fl = up === ',' ? COL.room : below === 'm' ? COL.med : below === 'l' ? COL.lng : COL.cor;
      R(X, Y, T, T, fl); R(X, Y, 2, T, '#2e2638'); R(X + T - 2, Y, 2, T, '#2e2638'); R(X + 2, Y + T - 2, T - 4, 2, '#5c6680'); }
  }
  ROOMS.forEach(r => { const X = (r.x + 4) * T, Y = 7 * T; R(X + 1, Y + 2, 19, 9, '#0d0a16'); R(X + 2, Y + 3, 17, 7, '#e9e4da'); A.text(x, r.n, X + 3, Y + 3, '#2b3152'); });
  R(12 * T + 3, 7 * T + 3, 10, 9, '#9fd3e0'); R(12 * T + 5, 7 * T + 1, 6, 2, '#e9e4da');
  R(25 * T + 2, 7 * T + 3, 12, 8, '#e9e4da'); R(25 * T + 4, 7 * T + 5, 8, 1, '#873c50'); R(25 * T + 4, 7 * T + 7, 6, 1, '#873c50');
  R(30 * T + 1, 11 * T + 4, 28, 9, '#101018'); R(30 * T + 2, 11 * T + 5, 26, 7, '#1a2030');
  R(2 * T + 7, 11 * T + 3, 27, 9, '#e9e4da'); A.text(x, 'MEDS', 2 * T + 8, 11 * T + 4, '#873c50');
  OBJ.filter(o => !o.dyn).forEach(o => drawObj(x, o, 0));
  return b;
}
function drawObj(x, o, t) {
  const R = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(o.x + a, o.y + b, w, h); };
  const K = '#0d0a16';
  switch (o.kind) {
    case 'bed': A.bedTop(x, o.x, o.y, o.p ? Object.assign({}, LOOK[o.p], bustState(o.p)) : null, t); break;
    case 'monitor': { R(5, 0, 2, 10, '#5c6680'); R(-1, -14, 16, 14, K); R(0, -13, 14, 12, '#8892a8'); R(1, -12, 12, 10, '#061008');
      const al = alarmS(); if (al && Math.floor(t / 300) % 2) R(1, -12, 12, 10, '#3a0a12');
      const ph = t / 1000 * vitS().hr / 60; x.fillStyle = al ? '#ff6b7a' : '#5fe39a';
      for (let i = 0; i < 12; i++) { const q = ((ph - i / 12) % 1 + 1) % 1; x.fillRect(o.x + 1 + i, o.y - 7 + (q < 0.06 ? -3 : q < 0.1 ? 2 : 0), 1, 1); } break; }
    case 'iv': { R(2, -26, 1, 30, '#9aa3b2'); R(0, 3, 6, 2, '#5c6680'); R(-1, -26, 8, 1, '#9aa3b2'); R(-2, -25, 5, 8, K); R(-1, -24, 3, 6, '#cfe6ff'); R(-1, -20, 3, 2, '#8fc3ff');
      R(0, -17, 1, 12, '#6a7c96'); const d = Math.floor(t / 200) % 5; R(0, -16 + d, 1, 1, '#cfe6ff'); break; }
    case 'table': { R(-1, -1, 14, 14, K); R(0, 0, 12, 12, '#7a5646'); R(0, 0, 12, 3, '#9a7060'); if (o.flowers) { R(4, -6, 4, 6, '#3f7a5a'); R(2, -8, 3, 3, '#e8abc0'); R(7, -9, 3, 3, '#ffd54a'); R(5, -10, 2, 2, '#ff6b7a'); } else { R(2, -3, 3, 4, '#cfe6ff'); R(7, -1, 3, 2, '#6a3e2a'); } break; }
    case 'chair': { R(-1, -6, 14, 17, K); R(0, -5, 12, 6, '#5a4f66'); R(0, 1, 12, 9, '#6f6380'); break; }
    case 'wardrobe': { R(-1, -1, 16, 20, K); R(0, 0, 14, 18, '#7a5646'); R(7, 1, 1, 16, '#5a3e33'); R(5, 8, 1, 2, '#e6c19b'); R(9, 8, 1, 2, '#e6c19b'); break; }
    case 'counter': { R(-1, -1, o.w + 2, o.h + 2, K); R(0, 0, o.w, 9, '#9a7060'); R(0, 9, o.w, 7, '#6a4a3e'); R(0, 9, o.w, 1, '#4a3228');
      [1, 2].forEach(i => { R(i * T + 2, -8, 12, 9, K); R(i * T + 3, -7, 10, 7, '#1c2a44'); R(i * T + 4, -6, 6, 1, '#5fe39a'); R(i * T + 4, -4, 4, 1, '#8fc3ff'); });
      R(5 * T + 2, 2, 8, 5, '#e9e4da'); R(6 * T + 4, 1, 6, 6, '#e9e4da'); R(6 * T + 5, 3, 4, 1, '#8892a8');
      R(8 * T + 6, 0, 10, 6, K); R(8 * T + 7, 1, 8, 4, '#2a2a38'); R(8 * T + 6, -1, 10, 2, '#3a3a48'); R(8 * T + 14, 2, 1, 1, '#ff4a6a');
      R(7 * T + 4, -10, 2, 10, '#6a6a78'); R(7 * T + 1, -12, 8, 3, '#e6c19b'); break; }
    case 'counterSide': { R(-1, -1, o.w + 2, o.h + 2, K); R(0, 0, o.w, o.h - 7, '#9a7060'); R(0, o.h - 7, o.w, 7, '#6a4a3e'); break; }
    case 'crash': { R(-1, -5, 16, 18, K); R(0, -4, 14, 16, '#c8303e'); R(0, 0, 14, 1, '#8a1f2a'); R(0, 5, 14, 1, '#8a1f2a'); R(5, -3, 4, 2, '#f4efe6'); break; }
    case 'linen': { R(-1, -5, 16, 18, K); R(0, -4, 14, 16, '#8892a8'); R(1, -4, 12, 5, '#e9e4da'); R(3, -5, 8, 2, '#c9d3e6'); break; }
    case 'bench': { for (let i = 0; i < 6; i++) { R(i * 18 - 1, -5, 16, 17, K); R(i * 18, -4, 14, 6, '#4a6a8a'); R(i * 18, 2, 14, 8, '#5d7fa0'); } break; }
    case 'plant': { R(2, 1, 9, 8, K); R(3, 2, 7, 6, '#873c50'); R(0, -10, 13, 13, K); R(1, -9, 4, 9, '#3f7a5a'); R(7, -10, 5, 10, '#3f7a5a'); R(4, -7, 5, 8, '#5fa37a'); break; }
    case 'cooler': { R(-1, -12, 14, 21, K); R(0, -11, 12, 19, '#c9cfd8'); R(2, -15, 8, 5, K); R(3, -14, 6, 4, '#8fc3ff'); R(5, -3, 2, 2, '#5c6680'); if (Math.floor(t / 900) % 4 === 0) R(5, -12, 1, 1, '#ffffff'); break; }
    case 'cab': { R(-1, -13, 18, 30, K); R(0, -12, 16, 28, '#c9cfd8'); R(0, 2, 16, 1, '#9aa3b2'); R(7, 3, 1, 13, '#9aa3b2'); R(1, -9, 14, 9, '#f4efe6'); x.drawImage(A.icons[o.item], o.x + 3, o.y - 10); R(1, -11, 14, 1, ({ gel: '#c24d73', kit: '#c8303e', saline: '#3a6fc8', d10: '#b08a20' })[o.item]); break; }
    case 'sink': { R(-1, -5, 18, 22, K); R(0, -4, 16, 20, '#c9cfd8'); R(2, -1, 12, 7, '#6b7890'); R(7, -8, 2, 5, '#e9e4da'); R(10, -6, 3, 4, '#9fd3e0'); break; }
    case 'fridge': { R(-1, -13, 18, 30, K); R(0, -12, 16, 28, '#e9eef4'); R(0, -2, 16, 1, '#9aa3b2'); R(12, -9, 1, 5, '#5c6680'); R(12, 1, 1, 6, '#5c6680'); R(2, -9, 6, 3, '#5fe39a'); break; }
    case 'medcart': { R(-1, -9, o.w + 2, 22, K); R(0, -8, o.w, 20, '#5a7fa8'); R(0, -8, o.w, 3, '#7a9fc8'); [0, 5, 10].forEach(y => R(2, -4 + y, o.w - 4, 1, '#3a5a80')); break; }
    case 'bench2': { R(-1, -9, o.w + 2, o.h + 10, K); R(0, -8, o.w, 9, '#c9cfd8'); R(0, 1, o.w, o.h - 1, '#9aa3b2'); R(10, -6, 6, 3, '#8fc3ff'); R(30, -6, 4, 4, '#f4efe6'); break; }
    case 'coffee': { R(-1, -14, 16, 26, K); R(0, -13, 14, 24, '#2a2a38'); R(2, -11, 10, 5, '#3f4a5e'); R(3, -10, 2, 1, Math.floor(t / 500) % 2 ? '#5fe39a' : '#2a6a4a'); R(4, -2, 6, 6, '#f4efe6'); if (Math.floor(t / 300) % 3 === 0) R(6, -5, 1, 2, '#c9cfd8'); break; }
    case 'sofa': { R(-1, -9, o.w + 2, o.h + 10, K); R(0, -8, o.w, 9, '#6a4f7a'); R(0, 1, o.w, o.h - 1, '#7f5f90'); R(0, -8, 5, o.h + 8, '#6a4f7a'); R(o.w - 5, -8, 5, o.h + 8, '#6a4f7a'); R(16, 3, 1, 12, '#6a4f7a'); break; }
    case 'ltable': { R(-1, -1, o.w + 2, o.h + 2, K); R(0, 0, o.w, o.h, '#7a5646'); R(0, 0, o.w, 3, '#9a7060'); R(8, -2, 4, 3, '#f4efe6'); R(16, 1, 6, 3, '#6a3e2a'); break; }
  }
}

/* ---------- drawing a frame ---------- */
const cam = () => ({ x: Math.round(clamp(G.px - W / 2, 0, MW * T - W)), y: Math.round(clamp(G.py - 12 - H / 2, 0, MH * T - H)) });
const LIGHTS = [[5, 9, 44], [11, 9, 44], [17, 9, 44], [23, 9, 44, 'flicker'], [29, 9, 44], [35, 9, 44], [37.5, 8.5, 40, 'moon'], [19.5, 14.5, 72], [5, 16, 64], [33.5, 16, 50],
  [5, 2, 30], [14, 2, 30], [23, 2, 40, 'reem'], [2, 1.2, 22, 'moon'], [7, 1.2, 22, 'moon'], [11, 1.2, 22, 'moon'], [16, 1.2, 22, 'moon'], [20, 1.2, 22, 'moon'], [25, 1.2, 22, 'moon'], [29, 1.2, 22, 'moon'], [34, 1.2, 22, 'moon']];
function drawWard(now) {
  const k = cam();
  cx.drawImage(base, -k.x, -k.y);
  cx.save(); cx.translate(-k.x, -k.y);
  [['S', 1], ['U', 10], ['R', 19]].forEach(([p, rx]) => {
    const on = p === 'S' ? alarmS() : G.bells[p], X = (rx + 2) * T + 5, Y = 7 * T + 2;
    cx.fillStyle = '#0d0a16'; cx.fillRect(X - 1, Y - 1, 8, 5); cx.fillStyle = '#3a3a48'; cx.fillRect(X, Y, 6, 3);
    if (on && Math.floor(now / 350) % 2) { cx.fillStyle = p === 'S' ? '#ff4a6a' : '#ffd54a'; cx.fillRect(X, Y, 6, 3); }
  });
  const list = OBJ.filter(o => o.dyn && o.x + o.w > k.x - 32 && o.x < k.x + W + 32 && o.y + o.h > k.y - 40 && o.y < k.y + H + 40).map(o => ({ y: o.y + o.h, d: () => drawObj(cx, o, now) }));
  const fr = G.moving ? G.frame : 0;
  list.push({ y: G.py, d: () => cx.drawImage(SPR.nurse[G.dir + fr], Math.round(G.px - 9), Math.round(G.py - 25)) });
  const sd = Math.floor(now / 4000) % 3 === 2 ? 'd' : 'u';
  list.push({ y: 16 * T + 10, d: () => cx.drawImage(SPR.saad[sd + '0'], 19 * T - 1, 16 * T + 10 - 25) });
  const cl = G.clean;
  list.push({ y: cl.y, d: () => { cx.drawImage(SPR.clean[cl.dir + (cl.wait > 0 ? 0 : cl.frame)], Math.round(cl.x - 9), Math.round(cl.y - 25));
    const bx = Math.round(cl.dir === 'l' ? cl.x - 24 : cl.x + 9); cx.fillStyle = '#0d0a16'; cx.fillRect(bx - 1, cl.y - 13, 16, 14); cx.fillStyle = '#5c8aa8'; cx.fillRect(bx, cl.y - 12, 14, 12); cx.fillStyle = '#ffd54a'; cx.fillRect(bx + 3, cl.y - 17, 2, 7); cx.fillStyle = '#e9e4da'; cx.fillRect(bx + 8, cl.y - 14, 4, 3); } });
  list.sort((a, b) => a.y - b.y).forEach(o => o.d());
  cx.restore();
  // chunky night lighting: a quarter-resolution dark layer with light holes, scaled up without smoothing
  lx.globalCompositeOperation = 'source-over'; lx.clearRect(0, 0, W / 4, H / 4); lx.fillStyle = 'rgba(6,8,26,0.62)'; lx.fillRect(0, 0, W / 4, H / 4);
  lx.globalCompositeOperation = 'destination-out';
  const hole = (wx, wy, r, a) => { const X = (wx - k.x) / 4, Y = (wy - k.y) / 4, rr = r / 4; if (X < -rr || Y < -rr || X > W / 4 + rr || Y > H / 4 + rr) return; const g = lx.createRadialGradient(X, Y, 0, X, Y, rr); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); lx.fillStyle = g; lx.fillRect(X - rr, Y - rr, rr * 2, rr * 2); };
  LIGHTS.forEach(([tx_, ty, r, kind]) => { let a = kind === 'moon' ? 0.45 : 0.95; if (kind === 'flicker') a = (Math.floor(now / 90) % 23 === 0 || Math.floor(now / 70) % 41 === 0) ? 0.2 : 0.9; if (kind === 'reem' && G.R.p < 5) a = 0.35; hole(tx_ * T, ty * T, r, a); });
  if (alarmS() && Math.floor(now / 350) % 2) hole(3.5 * T, 7 * T + 4, 26, 0.7);
  hole(G.px, G.py - 10, 34, 0.55);
  cx.drawImage(light, 0, 0, W / 4, H / 4, 0, 0, W, H);
  if (!G.ui && !G.fx && target()) { const X = Math.round(G.px - k.x) - 4, Y = Math.round(G.py - k.y) - 36 + (Math.floor(now / 300) % 2);
    cx.fillStyle = '#0d0a16'; cx.fillRect(X - 1, Y - 1, 11, 11); cx.fillStyle = '#ffffff'; cx.fillRect(X, Y, 9, 9); cx.fillStyle = '#0d0a16'; cx.fillRect(X + 1, Y + 1, 7, 7); A.text(cx, '!', X + 2, Y + 1, '#ffd54a'); }
  hudWard(now);
}
function hudWard(now) {
  const frame = (X, Y, w, h, col) => { cx.fillStyle = '#000'; cx.fillRect(X, Y, w, h); cx.fillStyle = col || '#fff'; cx.fillRect(X, Y, w, 1); cx.fillRect(X, Y + h - 1, w, 1); cx.fillRect(X, Y, 1, h); cx.fillRect(X + w - 1, Y, 1, h); };
  frame(4, 4, 52, 15); cx.drawImage(A.moon, 8, 8); A.text(cx, clock(G.t), 17, 8, '#ffd54a');
  const calls = [G.bells.R && ['R', '403'], G.bells.U && ['U', '402'], alarmS() && ['S', '401']].filter(Boolean);
  let X = W - 4;
  calls.forEach(([p, no]) => { X -= 34; const on = Math.floor(now / 400) % 2, col = p === 'S' ? '#ff4a6a' : '#ffd54a'; frame(X, 4, 32, 15, on ? col : '#3a3a48'); cx.drawImage(A.bell, X + 4, 8); A.text(cx, no, X + 11, 8, p === 'S' ? '#ff8d9b' : '#ffd54a'); X -= 2; });
  const its = Object.keys(G.items).filter(k => G.items[k]);
  if (its.length) { frame(4, H - 22, its.length * 14 + 6, 18); its.forEach((k, i) => cx.drawImage(A.icons[k], 8 + i * 14, H - 19)); }
}
function drawEnc(now) {
  const p = G.enc.p;
  cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H);
  cx.fillStyle = '#0b1430'; cx.fillRect(20, 16, 40, 30); cx.fillStyle = '#26304a'; cx.fillRect(20, 16, 40, 2); cx.fillRect(20, 44, 40, 2); cx.fillRect(20, 16, 2, 30); cx.fillRect(58, 16, 2, 30); cx.fillRect(39, 16, 2, 30);
  cx.drawImage(A.moon, 46, 21); cx.fillStyle = '#f4efe6'; [[25, 22], [33, 30], [27, 38], [52, 36]].forEach(([a, b], i) => { if ((Math.floor(now / 600) + i) % 3) cx.fillRect(a, b, 1, 1); });
  cx.fillStyle = '#16203a'; for (let i = 0; i < 14; i++) cx.fillRect(i * 24, 116, 12, 1);
  const bimg = A.bust(LOOK[p], bustState(p), now);
  cx.drawImage(bimg, 0, 0, 66, 50, Math.round(W / 2 - 66), 14, 132, 100);
  if (p === 'S') {
    const X = 244, Y = 30, al = alarmS(), vt = vitS();
    cx.fillStyle = '#0d0a16'; cx.fillRect(X - 1, Y - 1, 64, 50); cx.fillStyle = '#8892a8'; cx.fillRect(X, Y, 62, 48); cx.fillStyle = al && Math.floor(now / 300) % 2 ? '#2a0810' : '#061008'; cx.fillRect(X + 2, Y + 2, 58, 30);
    const ph = now / 1000 * vt.hr / 60; cx.fillStyle = al ? '#ff6b7a' : '#5fe39a';
    for (let i = 0; i < 56; i++) { const q = ((ph - i / 28) % 1 + 1) % 1; cx.fillRect(X + 3 + i, Y + 20 + (q < 0.04 ? -9 : q < 0.07 ? 5 : 0), 1, 1); }
    A.text(cx, 'HR', X + 3, Y + 4, al ? '#ff8d9b' : '#5fe39a'); A.text(cx, String(vt.hr), X + 58, Y + 4, al ? '#ff8d9b' : '#5fe39a', 1, 'right');
    A.text(cx, 'SPO2 ' + vt.spo2, X + 3, Y + 37, '#0d1020'); cx.fillStyle = '#5c6680'; cx.fillRect(X + 28, Y + 48, 6, 20);
  }
  const l = G.last[p];
  let line1 = 'NO OBS YET', col = '#8892a8', line2 = '', ratio = 1;
  if (l && l.cbg != null) { line1 = 'CBG ' + l.cbg + ' MG/DL  ' + clock(l.t); col = l.cbg < 54 ? '#ff6b7a' : l.cbg < 70 ? '#ffd54a' : '#5fe39a'; ratio = clamp((l.cbg - 30) / 70, 0.05, 1); }
  else if (l && l.pain != null) { line1 = 'PAIN ' + l.pain + '/10  ' + clock(l.t); col = l.pain >= 5 ? '#ffd54a' : '#5fe39a'; ratio = clamp(1 - l.pain / 10, 0.05, 1); }
  else if (l) { line1 = 'NEWS2 ' + l.news + '  ' + clock(l.t); col = l.news >= 7 ? '#ff6b7a' : l.news >= 5 ? '#ffd54a' : '#5fe39a'; ratio = clamp(1 - l.news / 12, 0.05, 1); line2 = 'HR ' + l.hr + '  BP ' + l.sbp + '/' + l.dbp + '  RR ' + l.rr + '  T ' + l.temp.toFixed(1); }
  A.text(cx, clock(G.t), 8, 121, '#ffffff');
  const bw = 110, bx = W - 8 - bw;
  A.text(cx, 'OBS', bx - 22, 121, '#ffffff'); cx.fillStyle = '#5a1020'; cx.fillRect(bx, 120, bw, 9); cx.fillStyle = l ? col : '#3a3a48'; cx.fillRect(bx, 120, Math.round(bw * (l ? ratio : 1)), 9);
  A.text(cx, line1, W / 2, 132, col, 1, 'center');
  if (line2) A.text(cx, line2, W / 2, 141, '#c9d3e6', 1, 'center');
}
function drawTitle(now) {
  for (let i = 0; i < 18; i++) { cx.fillStyle = A.mix('#05081a', '#2a1d3e', i / 17); cx.fillRect(0, i * 14, W, 14); }
  for (let i = 0; i < 44; i++) { const x = (i * 97) % W, y = (i * 53) % 140; if ((Math.floor(now / 400) + i) % 5) { cx.fillStyle = i % 7 ? '#c9d3e6' : '#ffd54a'; cx.fillRect(x, y, 1, 1); } }
  cx.drawImage(A.moon, 276, 18);
  cx.fillStyle = '#0d1020'; cx.fillRect(40, 168, 240, 72); cx.fillRect(120, 138, 80, 40); cx.fillRect(0, 214, W, 26);
  for (let r = 0; r < 4; r++) for (let q = 0; q < 14; q++) { const lit = ((q * 3 + r * 5) % 7) < 3; cx.fillStyle = lit ? (q === 6 && r === 1 && Math.floor(now / 700) % 2 ? '#ffe9a8' : '#e6c19b') : '#1a2034'; cx.fillRect(50 + q * 16, 176 + r * 12, 8, 6); }
  cx.fillStyle = '#ff2f55'; cx.fillRect(156, 142, 8, 24); cx.fillRect(148, 150, 24, 8);
  A.text(cx, 'NURSESHIFT', W / 2, 18, '#ffffff', 3, 'center', '#873c50');
  A.text(cx, 'NIGHT SHIFT', W / 2 - 18, 48, '#ffd54a', 2, 'center', '#3a2a10');
  const bx = W / 2 - 18 + A.textW('NIGHT SHIFT', 2) / 2 + 6; cx.fillStyle = '#ff2f55'; cx.fillRect(bx, 48, 29, 13); A.text(cx, 'BETA', bx + 3, 51, '#ffffff');
}
function drawEnd(now) {
  cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H);
  const r = G.result; if (!r) return;
  A.text(cx, 'SHIFT COMPLETE', W / 2, 14, '#ffffff', 2, 'center');
  const shown = Math.min(r.total, Math.floor((now - (G.endT || now)) / 25));
  A.text(cx, String(shown), W / 2, 38, '#ffd54a', 6, 'center', '#873c50');
  A.text(cx, '/100', W / 2, 92, '#8892a8', 1, 'center');
  ['S', 'U', 'R', 'X'].forEach((k, i) => { const max = { S: 40, U: 30, R: 20, X: 10 }[k], y = 106 + i * 11, w = 120;
    A.text(cx, { S: '401', U: '402', R: '403', X: 'SAFE' }[k], 70, y, '#c9d3e6'); cx.fillStyle = '#3a3a48'; cx.fillRect(110, y, w, 7); cx.fillStyle = r.sums[k] >= max * 0.8 ? '#5fe39a' : r.sums[k] >= max * 0.4 ? '#ffd54a' : '#ff6b7a'; cx.fillRect(110, y, Math.round(w * r.sums[k] / max), 7);
    A.text(cx, r.sums[k] + '/' + max, 236, y, '#ffffff'); });
}
function drawFx(now) {
  const f = G.fx, k = (now - f.t0) / f.dur;
  if (f.k === 'fade') { const a = k < 0.5 ? k * 2 : 2 - k * 2; if (k >= 0.5 && !f.done) { f.done = true; f.then(); } cx.fillStyle = `rgba(0,0,0,${clamp(a, 0, 1)})`; cx.fillRect(0, 0, W, H); }
  else if (f.k === 'enc') {
    cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H);
    if (k < 0.55) { if (Math.floor(k * 10) % 2 === 0) cx.drawImage(A.heart, Math.round(f.sx - 3), Math.round(f.sy)); }
    else { const q = (k - 0.55) / 0.45, X = f.sx + (W * 0.1 - f.sx) * q, Y = f.sy + (H * 0.93 - f.sy) * q; cx.drawImage(A.heart, Math.round(X - 3), Math.round(Y)); }
  }
  if (k >= 1 && G.fx === f) { G.fx = null; if (f.k === 'enc' && !f.done) { f.done = true; f.then(); } uiKey = ''; }
}

/* ---------- the text layer over the canvas ---------- */
let uiKey = '', faceCv = null, faceAt = 0;
function renderUI(now) {
  if (!uiEl) return;
  const u = G.ui;
  let key = G.scene + '|' + (G.fx ? 'fx' : '') + '|' + lang;
  if (u && u.k === 'dlg') key += '|d' + u.i + (u.typing ? 't' : 'f');
  if (u && u.k === 'menu') key += '|m' + u.sel + '/' + u.opts.length + (u.title || '') + (u.text || '');
  if (G.scene === 'enc' && G.enc) key += '|e' + G.enc.sel + (u ? '' : (G.enc.flavor && G.enc.flavor.en));
  if (G.scene === 'ward' && u) key += '|y' + boxPos();
  if (key !== uiKey) { uiKey = key; uiEl.innerHTML = buildUI(); faceCv = uiEl.querySelector('canvas.nx-face'); faceAt = 0; }
  if (u && u.k === 'dlg') {
    const pg = u.pages[u.i], el = uiEl.querySelector('.nx-type');
    if (el && (pg.k === 'n' || pg.k === 's')) {
      const full = pg.k === 'n' ? (lang === 'ar' ? pg.ar : pg.en) : pg.ar;
      if (u.typing && !reduce()) { u.acc += 16; while (u.acc > 26 && u.typed < full.length) { u.acc -= 26; u.typed++; if (u.typed % 2 === 0 && full[u.typed] !== ' ') tone(VOICE[pg.w || 'n'] || 520, 0.03, 'square', 0.018); } }
      else u.typed = full.length;
      if (el.textContent.length !== u.typed) el.textContent = full.slice(0, u.typed);
      if (u.typed >= full.length && u.typing) { u.typing = false; uiKey = ''; }
    }
  }
  if (faceCv && now - faceAt > 120) { faceAt = now; const w = faceCv.dataset.who, look = LOOK[w]; if (look) { const fx = faceCv.getContext('2d'); fx.clearRect(0, 0, 34, 34); fx.drawImage(A.portrait(look, 'SUR'.includes(w) ? bustState(w) : { expr: 'calm', rr: 14 }, now), 0, 0); } }
}
function boxPos() { return G.scene === 'ward' && G.py - cam().y > H * 0.55 ? 'top' : 'bottom'; }
function buildUI() {
  const u = G.ui, sc = G.scene;
  if (sc === 'title') return `<div class="nx-titleui"><p class="nx-sub">${esc(tx('title'))} <span class="nx-beta">Beta</span></p><p class="nx-intro">${esc(tx('intro'))}</p>
    <button type="button" class="nx-start" data-nx="start">♥ ${esc(G.started ? tx('resume') : tx('start'))}</button>${saved.runs ? `<p class="nx-best">${esc(tx('best'))}: ${arNum(saved.best)} · ${arNum(saved.runs)} ${esc(tx('runs'))}</p>` : ''}</div>`;
  if (sc === 'end') return `<div class="nx-endui"><p class="nx-grade">${esc(tx('grades')[G.result.total >= 85 ? 3 : G.result.total >= 65 ? 2 : G.result.total >= 40 ? 1 : 0])}${G.newBest ? ' · ' + esc(tx('newBest')) : ''}</p><button type="button" class="nx-start" data-nx="again">♥ ${esc(tx('again'))}</button></div>`;
  if (G.fx) return '';
  let html = '';
  if (sc === 'enc' && G.enc) {
    const p = G.enc.p;
    html += `<p class="nx-encname">${esc(who(p))} · ${esc(tx('room'))} ${esc(arNum(ROOMNO[p]))}</p>`;
    html += `<div class="nx-btns">${BTNS.map((b, i) => `<button type="button" data-btn="${i}" class="${!u && G.enc.sel === i ? 'sel' : ''}">${esc(tx(b))}</button>`).join('')}</div>`;
  }
  const pos = sc === 'enc' ? 'enc' : boxPos();
  if (u && u.k === 'dlg') {
    const pg = u.pages[u.i];
    if (pg.k === 'c' || pg.k === 'v') return html + paper(pg);
    const next = u.typing ? '' : '<button type="button" class="nx-next" data-next="1" aria-label="next">▼</button>';
    if (pg.k === 's') return html + `<div class="nx-box ${pos} has-face"><canvas class="nx-face" width="34" height="34" data-who="${esc(pg.w)}"></canvas><div class="nx-txt"><p class="nx-name">${esc(who(pg.w))}</p><p class="nx-say" lang="ar" dir="rtl">«<span class="nx-type"></span>»</p>${u.typing ? '' : `<p class="nx-gloss" lang="en" dir="ltr">“${esc(pg.en)}”</p>`}</div>${next}</div>`;
    return html + `<div class="nx-box ${pos}"><p class="nx-say"><span class="nx-type"></span></p>${next}</div>`;
  }
  if (u && u.k === 'menu') {
    const face = u.face ? `<canvas class="nx-face" width="34" height="34" data-who="${esc(u.face)}"></canvas>` : '';
    return html + `<div class="nx-box ${pos}${face ? ' has-face' : ''}">${face}<div class="nx-txt">${u.title ? `<p class="nx-name">${esc(u.title)}</p>` : ''}${u.text ? `<p class="nx-say">${esc(u.text)}</p>` : ''}
      <div class="nx-menu${u.cols > 1 ? ' two' : ''}" role="menu">${u.opts.map((o, i) => `<button type="button" role="menuitem" data-opt="${i}" class="${i === u.sel ? 'sel' : ''}"><span>* ${esc(o.label)}</span>${o.min ? `<small>${arNum(o.min)} ${esc(tx('min'))}</small>` : ''}</button>`).join('')}</div></div></div>`;
  }
  if (sc === 'enc' && G.enc && G.enc.flavor) { const f = G.enc.flavor; return html + `<div class="nx-box enc"><p class="nx-say">${esc(lang === 'ar' ? f.ar : f.en)}</p></div>`; }
  return html;
}
function paper(pg) {
  const next = '<button type="button" class="nx-next dark" data-next="1" aria-label="next">▼</button>';
  if (pg.k === 'v') {
    const vt = pg.vit; let body;
    if (vt.cbg != null) body = `<p class="nx-bigv ${vt.cbg < 54 ? 'bad' : vt.cbg < 70 ? 'warn' : 'ok'}">${vt.cbg} <small>mg/dL</small></p><p>Capillary blood glucose${vt.cbg < 54 ? ': level 2 hypoglycaemia' : vt.cbg < 70 ? ': hypoglycaemia' : ''}.</p>`;
    else { const ns = news2(vt), P = ns.parts, band = ns.total >= 7 ? 'high: emergency response' : ns.total >= 5 ? 'medium: urgent review' : ns.three ? 'low-medium: single red score' : 'low';
      const f = (lab, val, sc2) => `<span class="nx-v ${sc2 >= 3 ? 'bad' : sc2 >= 1 ? 'warn' : 'ok'}"><i>${lab}</i>${esc(val)}</span>`;
      body = `<p class="nx-vrow">${f('HR', vt.hr, P[3])}${f('BP', vt.sbp + '/' + vt.dbp, P[2])}${f('RR', vt.rr, P[0])}${f('SpO₂', vt.spo2 + '%', P[1])}${f('T', vt.temp.toFixed(1) + '°', P[5])}${f('ACVPU', vt.avpu, P[4])}</p>
        <p class="nx-news ${ns.total >= 7 ? 'bad' : ns.total >= 5 || ns.three ? 'warn' : 'ok'}">NEWS2 <b>${ns.total}</b> · ${band}</p>`; }
    return `<div class="nx-paper"><div class="nx-clip"></div><p class="nx-ph" lang="en" dir="ltr">${esc(L.en['name' + pg.p])} · ${clock(G.t)} · ${vt.cbg != null ? 'GLUCOSE' : 'OBSERVATIONS'}</p><div class="nx-pbody" lang="en" dir="ltr">${body}</div>${next}</div>`;
  }
  return `<div class="nx-paper"><div class="nx-clip"></div><p class="nx-ph" lang="en" dir="ltr">${esc(pg.head || 'NOTE')}${pg.w ? ' · ' + esc(L.en[pg.w] || L.en.saad) : ''} · ${clock(G.t)}</p><div class="nx-pbody" lang="en" dir="ltr">${pg.en.split('\n').map(l => `<p>${esc(l)}</p>`).join('')}</div>${next}</div>`;
}

/* ---------- movement ---------- */
function blocked(px, py) {
  const box = { x: px - 5, y: py - 5, w: 10, h: 5 };
  if ([[box.x, box.y], [box.x + box.w, box.y], [box.x, box.y + box.h], [box.x + box.w, box.y + box.h]].some(([a, b]) => isWall(tileAt(Math.floor(a / T), Math.floor(b / T))))) return true;
  const hit = r => box.x < r.x + r.w && box.x + box.w > r.x && box.y < r.y + r.h && box.y + box.h > r.y;
  if (OBJ.some(hit)) return true;
  if (hit({ x: 19 * T + 2, y: 16 * T + 2, w: 12, h: 8 })) return true;
  const cl = G.clean; return hit({ x: cl.x - 5, y: cl.y - 5, w: 10, h: 5 });
}
function update(dt) {
  const cl = G.clean;
  if (G.scene === 'ward' && !G.fx && !G.ui) {
    if (cl.wait > 0) cl.wait -= dt;
    else { const sp = 22 * dt / 1000, nx = cl.x + (cl.dir === 'l' ? -sp : sp);
      const near = Math.abs(G.py - cl.y) < 12 && (cl.dir === 'l' ? G.px < cl.x && G.px > cl.x - 34 : G.px > cl.x && G.px < cl.x + 34);
      if (!near) { cl.x = nx; cl.fAcc += dt; if (cl.fAcc > 200) { cl.fAcc = 0; cl.frame = (cl.frame + 1) % 4; } }
      if (cl.x < 4 * T) { cl.dir = 'r'; cl.wait = 3000; } if (cl.x > 35 * T) { cl.dir = 'l'; cl.wait = 3000; } }
  }
  if (G.scene !== 'ward' || G.ui || G.fx || !held.length) { G.moving = false; return; }
  const k = held[held.length - 1];
  const d = { up: [0, -1, 'u'], down: [0, 1, 'd'], left: [-1, 0, 'l'], right: [1, 0, 'r'] }[k];
  G.dir = d[2];
  const sp = 80 * dt / 1000, nx = G.px + d[0] * sp, ny = G.py + d[1] * sp;
  let moved = 0;
  if (!blocked(nx, ny)) { G.px = nx; G.py = ny; moved = sp; }
  else if (d[0] === 0) { const off = ((G.px % T) + T) % T - 8, nudge = clamp(-off, -sp, sp); if (Math.abs(off) < 7 && off !== 0 && !blocked(G.px + nudge, G.py)) { G.px += nudge; moved = Math.abs(nudge); } }
  G.moving = moved > 0;
  if (G.moving) { G.fAcc += dt; if (G.fAcc > 130) { G.fAcc = 0; G.frame = (G.frame + 1) % 4; if (G.frame % 2) sfx.step(); } }
  G.walked += moved / T * 0.12;
  if (G.walked >= 0.5) { const m = G.walked; G.walked = 0; tick(m); if (G.queue.length || G.endAfter) { held = []; G.moving = false; idle(); } }
}
let alarmAcc = 0;
function loop(now) {
  if (!cx) return;
  const dt = Math.min(50, now - last); last = now;
  update(dt);
  if ((G.scene === 'ward' || G.scene === 'enc') && !G.ui && !G.fx && (G.queue.length || G.endAfter)) idle();
  if ((G.scene === 'ward' || G.scene === 'enc') && alarmS()) { alarmAcc += dt; if (alarmAcc > 5000) { alarmAcc = 0; sfx.alarm(); } }
  music();
  if (G.scene === 'title') drawTitle(now);
  else if (G.scene === 'intro') { cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H); }
  else if (G.scene === 'ward') drawWard(now);
  else if (G.scene === 'enc') drawEnc(now);
  else if (G.scene === 'end') drawEnd(now);
  if (G.fx) drawFx(now);
  renderUI(now);
  raf = requestAnimationFrame(loop);
}

window.NightShift = { mount, unmount, _test: { get G() { return G; }, tick, score, news2, vitS, meet, reset() { G = fresh(); } } };
})();
