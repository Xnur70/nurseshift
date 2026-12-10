/* NurseShift · Night shift: pixel art drawn in code (no image files).
   Bitmap font, outlined characters, patients in bed, encounter busts and small icons. window.NightArt */
(function () {
'use strict';
const A = {};
const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
A.cnv = cnv;
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
A.mix = (a, b, k) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };

// one-pixel dark outline around everything drawn on a canvas (gives the sprites their "drawn" look)
function outline(c, col) {
  const x = c.getContext('2d'), w = c.width, h = c.height, d = x.getImageData(0, 0, w, h), a = d.data, o = new Uint8ClampedArray(a), [r, g, b] = hex(col || '#0d0a16');
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) {
    const k = (y * w + i) * 4; if (a[k + 3]) continue;
    const near = (i > 0 && a[k - 1]) || (i < w - 1 && a[k + 7]) || (y > 0 && a[k - w * 4 + 3]) || (y < h - 1 && a[k + w * 4 + 3]);
    if (near) { o[k] = r; o[k + 1] = g; o[k + 2] = b; o[k + 3] = 255; }
  }
  d.data.set(o); x.putImageData(d, 0, 0); return c;
}
A.outline = outline;
function mirror(src) { const c = cnv(src.width, src.height), x = c.getContext('2d'); x.translate(src.width, 0); x.scale(-1, 1); x.drawImage(src, 0, 0); return c; }

/* ---------- 5×7 bitmap font (Latin capitals, digits, a few signs) ---------- */
const GL = {
  A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110', C: '01110 10001 10000 10000 10000 10001 01110',
  D: '11110 10001 10001 10001 10001 10001 11110', E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000',
  G: '01110 10001 10000 10111 10001 10001 01111', H: '10001 10001 10001 11111 10001 10001 10001', I: '01110 00100 00100 00100 00100 00100 01110',
  J: '00111 00010 00010 00010 00010 10010 01100', K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111',
  M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 10001 11001 10101 10011 10001 10001', O: '01110 10001 10001 10001 10001 10001 01110',
  P: '11110 10001 10001 11110 10000 10000 10000', Q: '01110 10001 10001 10001 10101 10010 01101', R: '11110 10001 10001 11110 10100 10010 10001',
  S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100', U: '10001 10001 10001 10001 10001 10001 01110',
  V: '10001 10001 10001 10001 10001 01010 00100', W: '10001 10001 10001 10101 10101 10101 01010', X: '10001 10001 01010 00100 01010 10001 10001',
  Y: '10001 10001 01010 00100 00100 00100 00100', Z: '11111 00001 00010 00100 01000 10000 11111',
  0: '01110 10001 10011 10101 11001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110', 2: '01110 10001 00001 00010 00100 01000 11111',
  3: '11111 00010 00100 00010 00001 10001 01110', 4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110',
  6: '00110 01000 10000 11110 10001 10001 01110', 7: '11111 00001 00010 00100 01000 01000 01000', 8: '01110 10001 10001 01110 10001 10001 01110',
  9: '01110 10001 10001 01111 00001 00010 01100', ':': '00000 01100 01100 00000 01100 01100 00000', '.': '00000 00000 00000 00000 00000 01100 01100',
  '/': '00001 00010 00010 00100 01000 01000 10000', '%': '11001 11010 00010 00100 01000 01011 10011', '-': '00000 00000 00000 11111 00000 00000 00000',
  '+': '00000 00100 00100 11111 00100 00100 00000', '!': '00100 00100 00100 00100 00100 00000 00100', '?': '01110 10001 00001 00010 00100 00000 00100',
  '*': '00000 10101 01110 11111 01110 10101 00000', '♥': '00000 01010 11111 11111 01110 00100 00000', '°': '01100 10010 10010 01100 00000 00000 00000',
  ' ': '00000 00000 00000 00000 00000 00000 00000', '#': '01010 11111 01010 01010 11111 01010 00000', '₂': '00000 00000 00000 01100 00010 00100 01110',
};
const GLYPH = {}; Object.keys(GL).forEach(k => { GLYPH[k] = GL[k].split(' ').map(r => [...r].map(Number)); });
A.textW = (s, sc = 1) => String(s).length * 6 * sc - sc;
A.text = (x, s, px, py, col, sc = 1, align, shadow) => {
  s = String(s).toUpperCase(); let X = Math.round(align === 'center' ? px - A.textW(s, sc) / 2 : align === 'right' ? px - A.textW(s, sc) : px);
  const draw = (ox, oy, c) => { x.fillStyle = c; let cx = X + ox; for (const ch of s) { const g = GLYPH[ch] || GLYPH['?']; for (let r = 0; r < 7; r++) for (let q = 0; q < 5; q++) if (g[r][q]) x.fillRect(cx + q * sc, py + oy + r * sc, sc, sc); cx += 6 * sc; } };
  if (shadow) draw(sc, sc, shadow); draw(0, 0, col);
};

/* ---------- small sprites ---------- */
function rows(rs, pal) { const c = cnv(rs[0].length, rs.length), x = c.getContext('2d'); rs.forEach((r, y) => [...r].forEach((ch, i) => { if (pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(i, y, 1, 1); } })); return c; }
A.heart = rows(['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'], { '#': '#ff2f55' });
A.heartW = rows(['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'], { '#': '#ffffff' });
A.bell = rows(['..#..', '.###.', '.###.', '#####', '#####', '..#..'], { '#': '#ffd54a' });
A.moon = rows(['..###.', '.##...', '##....', '##....', '.##...', '..###.'], { '#': '#f3e6c4' });
A.icons = {
  gel: outline(rows(['........', '.pppppp.', '.pwwwwp.', '.pppppp.', '..pppp..', '...pp...', '...kk...', '........'], { p: '#e8abc0', w: '#ffffff', k: '#7a3a50' })),
  kit: outline(rows(['........', '.r.r.r..', '.r.r.r..', '.r.r.r..', '.w.w.w..', '.w.w.w..', 'gggggg..', '........'], { r: '#ff4a6a', w: '#e9e4da', g: '#8892a8' })),
  saline: outline(rows(['...kk...', '.bbbbbb.', '.bwbbbb.', '.bwbbbb.', '.bbbbbb.', '..bbbb..', '...kk...', '...k....'], { b: '#8fc3ff', w: '#e9f4ff', k: '#5c6680' })),
  d10: outline(rows(['...kk...', '.yyyyyy.', '.ywyyyy.', '.ywyyyy.', '.yyyyyy.', '..yyyy..', '...kk...', '...k....'], { y: '#f3d27a', w: '#fff6d6', k: '#5c6680' })),
};

/* ---------- characters (16×24 box, drawn with rectangles, then outlined) ---------- */
// o: { skin, scarf | hair, beard, top, topD, pants, shoes, coat, badge, cart }
function drawPerson(c, o, dir, f) {
  const x = c.getContext('2d'); const R = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a + 1, b + 1, w, h); };
  const b = f % 2, skinD = A.mix(o.skin, '#000000', 0.18);
  const la = f === 1 ? 1 : f === 3 ? -1 : 0;
  // legs
  if (dir === 'r') {
    if (f % 2 === 0) { R(6, 19, 3, 4, o.pants); R(6, 23, 4, 1, o.shoes); }
    else { R(4, 19, 2, 4, o.pants); R(9, 19, 2, 3, o.pants); R(4, 23, 3, 1, o.shoes); R(9, 22, 3, 1, o.shoes); }
  } else {
    R(5, 19, 2, f === 3 ? 3 : 4, o.pants); R(9, 19, 2, f === 1 ? 3 : 4, o.pants);
    R(5, f === 3 ? 22 : 23, 2, 1, o.shoes); R(9, f === 1 ? 22 : 23, 2, 1, o.shoes);
  }
  // body
  if (dir === 'r') {
    R(5, 12 + b, 6, 7, o.coat ? '#eef0f4' : o.top); R(5, 12 + b, 1, 7, o.coat ? '#c9ced8' : o.topD);
    if (o.coat) R(5, 19 + b, 6, 2, '#eef0f4');
    R(7 + la, 13 + b, 2, 5, o.coat ? '#dde1e8' : o.topD); R(7 + la, 18 + b, 2, 1, o.skin);
  } else {
    R(4, 12 + b, 8, 7, o.coat ? '#eef0f4' : o.top); R(10, 12 + b, 2, 7, o.coat ? '#c9ced8' : o.topD);
    if (o.coat) { R(3, 19 + b, 10, 2, '#eef0f4'); if (dir === 'd') { R(7, 12 + b, 2, 5, o.top); R(5, 13 + b, 1, 4, '#2a2a38'); R(10, 13 + b, 1, 4, '#2a2a38'); R(5, 17 + b, 6, 1, '#2a2a38'); } }
    else if (dir === 'd') { R(7, 12 + b, 2, 1, o.skin); if (o.badge) R(5, 14 + b, 2, 2, o.badge); }
    const arm = o.coat ? '#e3e6ec' : o.top;
    R(2, 12 + b + la, 2, 6, arm); R(2, 18 + b + la, 2, 1, o.skin);
    R(12, 12 + b - la, 2, 6, arm); R(12, 18 + b - la, 2, 1, o.skin);
  }
  // head
  if (o.scarf) {
    const s = o.scarf;
    if (dir === 'd') { R(4, 1 + b, 8, 1, s); R(3, 2 + b, 10, 9, s); R(4, 11 + b, 8, 1, s); R(5, 4 + b, 6, 6, o.skin); R(6, 6 + b, 1, 2, '#1a1020'); R(9, 6 + b, 1, 2, '#1a1020'); R(5, 9 + b, 6, 1, skinD); R(3, 11 + b, 10, 2, s); }
    else if (dir === 'u') { R(4, 1 + b, 8, 1, s); R(3, 2 + b, 10, 10, s); R(3, 11 + b, 10, 2, s); R(5, 3 + b, 1, 7, A.mix(s, '#ffffff', 0.12)); }
    else { R(4, 1 + b, 7, 1, s); R(3, 2 + b, 9, 9, s); R(8, 4 + b, 4, 6, o.skin); R(12, 7 + b, 1, 1, o.skin); R(10, 6 + b, 1, 2, '#1a1020'); R(3, 11 + b, 8, 2, s); }
  } else {
    const h = o.hair;
    if (dir === 'd') { R(4, 2 + b, 8, 9, o.skin); R(3, 6 + b, 1, 2, skinD); R(12, 6 + b, 1, 2, skinD); R(4, 1 + b, 8, 3, h); R(3, 2 + b, 1, 4, h); R(12, 2 + b, 1, 4, h); R(6, 6 + b, 1, 2, '#1a1020'); R(9, 6 + b, 1, 2, '#1a1020');
      if (o.beard) { R(4, 9 + b, 8, 2, o.beard); R(5, 11 + b, 6, 1, o.beard); R(7, 9 + b, 2, 1, o.skin); } }
    else if (dir === 'u') { R(4, 2 + b, 8, 9, h); R(3, 3 + b, 1, 5, h); R(12, 3 + b, 1, 5, h); R(3, 6 + b, 1, 2, skinD); R(12, 6 + b, 1, 2, skinD); R(5, 10 + b, 6, 1, o.skin); }
    else { R(5, 2 + b, 7, 9, o.skin); R(12, 7 + b, 1, 1, o.skin); R(4, 1 + b, 8, 3, h); R(4, 2 + b, 3, 7, h); R(10, 6 + b, 1, 2, '#1a1020'); R(6, 6 + b, 2, 2, skinD); if (o.beard) { R(8, 9 + b, 4, 2, o.beard); } }
  }
  return outline(c);
}
A.person = o => {
  const s = {};
  for (let f = 0; f < 4; f++) {
    s['d' + f] = drawPerson(cnv(18, 26), o, 'd', f); s['u' + f] = drawPerson(cnv(18, 26), o, 'u', f);
    s['r' + f] = drawPerson(cnv(18, 26), o, 'r', f); s['l' + f] = mirror(s['r' + f]);
  }
  return s;
};

/* ---------- patient seen from above, in bed (22×36) ---------- */
A.bedTop = (x, X, Y, o, t) => {
  const R = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(X + a, Y + b, w, h); };
  R(-1, 0, 24, 37, '#0d0a16'); R(0, 0, 22, 36, '#7d879e'); R(0, 0, 22, 4, '#5c6680'); R(2, 3, 18, 31, '#e9e4da'); R(0, 34, 22, 2, '#5c6680');
  R(1, 36, 2, 1, '#0d0a16'); R(19, 36, 2, 1, '#0d0a16');
  if (!o) { R(4, 4, 14, 6, '#ffffff'); R(2, 13, 18, 20, '#c9d3e6'); R(2, 13, 18, 2, '#e3e9f4'); return; }
  const j = o.shiver ? (Math.floor(t / 90) % 2) : 0, br = Math.sin(t / 1000 * Math.PI * 2 * (o.rr || 16) / 60) > 0 ? 1 : 0;
  R(4, 4, 14, 7, '#ffffff');
  const hx = 7 + j, hy = 5;
  if (o.scarf) { R(hx - 1, hy - 1, 10, 9, o.scarf); R(hx + 1, hy + 1, 6, 6, o.skin); R(hx + 2, hy + 3, 1, 1, '#1a1020'); R(hx + 5, hy + 3, 1, 1, '#1a1020'); }
  else { R(hx, hy, 8, 8, o.skin); R(hx, hy - 1, 8, 3, o.hair); R(hx + 2, hy + 3, 1, 1, '#1a1020'); R(hx + 5, hy + 3, 1, 1, '#1a1020'); if (o.beard) R(hx + 1, hy + 6, 6, 1, o.beard); }
  R(2 + j, 13 - br, 18, 21 + br, o.blanket); R(2 + j, 13 - br, 18, 2, A.mix(o.blanket, '#ffffff', 0.3)); R(9 + j, 17, 1, 14, A.mix(o.blanket, '#000000', 0.2));
  R(3 + j, 15 - br, 3, 7, '#9fc3d9'); R(16 + j, 15 - br, 3, 7, '#9fc3d9'); R(3 + j, 22 - br, 3, 1, o.skin); R(16 + j, 22 - br, 3, 1, o.skin);
  if (o.sweat && Math.floor(t / 400) % 3 === 0) { R(hx - 2, hy + 2, 1, 2, '#9fd3ff'); }
};

/* ---------- busts for the encounter screen and dialogue portraits (64×48, outlined) ---------- */
// o: { skin, scarf | hair, beard, gown, blanket, bed, coat, scrub }; st: { expr, shiver, sweat, rr, pale }
A.bust = (o, st, t) => {
  const c = cnv(66, 50), x = c.getContext('2d');
  const R = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a + 1, b + 1, w, h); };
  const j = st.shiver ? (Math.floor(t / 80) % 2 ? 1 : -1) : 0;
  const br = Math.sin(t / 1000 * Math.PI * 2 * (st.rr || 14) / 60) > 0.2 ? -1 : 0;
  const skin = st.pale ? A.mix(o.skin, '#d8e0d0', 0.45) : o.skin, skinD = A.mix(skin, '#000000', 0.16);
  if (o.bed) { R(6, 4, 52, 5, '#5c6680'); R(6, 4, 52, 1, '#8892a8'); R(13, 9, 38, 14, '#f4f2ee'); R(13, 21, 38, 2, '#d6d2cc'); }
  // shoulders
  const top = o.coat ? '#eef0f4' : o.scrub || o.gown || '#9fc3d9';
  R(14 + j, 29 + br, 36, 12, top);
  if (!o.coat && !o.scrub) for (let i = 0; i < 9; i++) R(16 + i * 4 + j, 31 + (i % 2) * 3 + br, 1, 1, '#7fa6c2');
  if (o.coat) { R(29 + j, 29 + br, 6, 7, o.scrub || '#2c4a7a'); R(22 + j, 30 + br, 1, 8, '#2a2a38'); R(41 + j, 30 + br, 1, 8, '#2a2a38'); R(22 + j, 38 + br, 20, 1, '#2a2a38'); R(44 + j, 33 + br, 3, 3, '#c9ced8'); }
  if (o.scrub && !o.coat) { R(29 + j, 29 + br, 6, 3, skin); R(40 + j, 32 + br, 4, 3, '#e6c19b'); }
  R(28 + j, 26 + br, 8, 4, skin);
  // head
  const hx = j, hy = br;
  R(24 + hx, 10 + hy, 16, 17, skin); R(25 + hx, 27 + hy, 14, 1, skin); R(24 + hx, 22 + hy, 1, 4, skinD); R(39 + hx, 22 + hy, 1, 4, skinD);
  if (o.scarf) { const s = o.scarf, sl = A.mix(s, '#ffffff', 0.15);
    R(23 + hx, 7 + hy, 18, 4, s); R(21 + hx, 9 + hy, 4, 20, s); R(39 + hx, 9 + hy, 4, 20, s); R(23 + hx, 26 + hy, 18, 3, s); R(19 + hx, 28 + hy, 26, 4, s); R(25 + hx, 8 + hy, 6, 1, sl); }
  else { const h = o.hair; R(24 + hx, 8 + hy, 16, 4, h); R(23 + hx, 10 + hy, 2, 7, h); R(39 + hx, 10 + hy, 2, 7, h); R(22 + hx, 16 + hy, 2, 4, skinD); R(40 + hx, 16 + hy, 2, 4, skinD);
    if (o.beard) { R(25 + hx, 22 + hy, 14, 5, o.beard); R(27 + hx, 27 + hy, 10, 1, o.beard); R(29 + hx, 23 + hy, 6, 1, skin); } }
  // face
  const e = st.expr || 'ok', E = '#1a1020', blink = Math.floor(t / 160) % 22 === 0;
  const eyes = (kind) => {
    if (kind === 'open' && !blink) { R(28 + hx, 17 + hy, 2, 2, E); R(35 + hx, 17 + hy, 2, 2, E); R(28 + hx, 17 + hy, 1, 1, '#ffffff'); R(35 + hx, 17 + hy, 1, 1, '#ffffff'); }
    else if (kind === 'look') { const d = Math.floor(t / 700) % 2 ? 1 : 0; R(27 + d + hx, 17 + hy, 2, 2, E); R(34 + d + hx, 17 + hy, 2, 2, E); }
    else if (kind === 'half') { R(27 + hx, 18 + hy, 3, 1, E); R(34 + hx, 18 + hy, 3, 1, E); R(27 + hx, 17 + hy, 3, 1, skinD); R(34 + hx, 17 + hy, 3, 1, skinD); }
    else if (kind === 'squint') { R(27 + hx, 18 + hy, 3, 1, E); R(34 + hx, 18 + hy, 3, 1, E); R(27 + hx, 15 + hy, 1, 1, E); R(28 + hx, 16 + hy, 2, 1, E); R(34 + hx, 16 + hy, 2, 1, E); R(36 + hx, 15 + hy, 1, 1, E); }
    else { R(27 + hx, 18 + hy, 3, 1, E); R(34 + hx, 18 + hy, 3, 1, E); }
  };
  const brow = () => { R(27 + hx, 15 + hy, 3, 1, A.mix(E, skin, 0.3)); R(34 + hx, 15 + hy, 3, 1, A.mix(E, skin, 0.3)); };
  if (e === 'ok') { eyes('open'); brow(); R(30 + hx, 23 + hy, 4, 1, '#7a3a40'); R(29 + hx, 22 + hy, 1, 1, '#7a3a40'); R(34 + hx, 22 + hy, 1, 1, '#7a3a40'); }
  else if (e === 'calm') { eyes('open'); brow(); R(30 + hx, 23 + hy, 4, 1, '#7a3a40'); }
  else if (e === 'tired') { eyes('half'); R(30 + hx, 23 + hy, 4, 1, '#7a3a40'); }
  else if (e === 'pain') { eyes('squint'); R(29 + hx, 23 + hy, 1, 1, '#7a3a40'); R(30 + hx, 22 + hy, 1, 1, '#7a3a40'); R(31 + hx, 23 + hy, 1, 1, '#7a3a40'); R(32 + hx, 22 + hy, 1, 1, '#7a3a40'); R(33 + hx, 23 + hy, 1, 1, '#7a3a40'); R(34 + hx, 22 + hy, 1, 1, '#7a3a40'); }
  else if (e === 'sick') { eyes('half'); R(27 + hx, 20 + hy, 3, 1, '#b48a78'); R(34 + hx, 20 + hy, 3, 1, '#b48a78'); R(31 + hx, 23 + hy, 2, 2, '#5a2a2a'); }
  else if (e === 'confused') { eyes('look'); R(29 + hx, 23 + hy, 3, 1, '#7a3a40'); R(32 + hx, 24 + hy, 2, 1, '#7a3a40'); }
  else if (e === 'out') { eyes('closed'); R(31 + hx, 23 + hy, 2, 1, '#5a2a2a'); }
  else if (e === 'smile') { eyes('closed'); R(29 + hx, 22 + hy, 1, 1, '#7a3a40'); R(30 + hx, 23 + hy, 4, 1, '#7a3a40'); R(34 + hx, 22 + hy, 1, 1, '#7a3a40'); R(26 + hx, 21 + hy, 2, 1, '#e79a9a'); R(36 + hx, 21 + hy, 2, 1, '#e79a9a'); }
  // blanket and hands
  if (o.bed) { const bl = o.blanket; R(4, 38, 56, 10, bl); R(4, 38, 56, 2, A.mix(bl, '#ffffff', 0.3)); R(17 + j, 37, 5, 3, skin); R(42 + j, 37, 5, 3, skin);
    if (st.hold) { R(26 + j, 36, 6, 3, skin); R(30 + j, 35, 6, 3, skin); } }
  outline(c);
  // effects drawn after the outline
  if (st.sweat) { const p = Math.floor(t / 120) % 12; x.fillStyle = '#9fd3ff'; x.fillRect(22 + hx, 12 + p + hy, 1, 2); x.fillRect(44 + hx, 16 + ((p + 6) % 12) + hy, 1, 2); }
  if (e === 'confused' && Math.floor(t / 500) % 2) A.text(x, '?', 46, 3, '#ffd54a');
  if (e === 'out') { const z = Math.floor(t / 600) % 3; A.text(x, 'Z', 46 + z, 6 - z * 2, '#8fa6c8'); }
  if (st.shiver) { x.fillStyle = '#cfe3ff'; if (Math.floor(t / 120) % 2) { x.fillRect(12, 30, 1, 3); x.fillRect(53, 30, 1, 3); } }
  return c;
};
// 32×32 portrait cut from a bust
A.portrait = (o, st, t) => { const b = A.bust(Object.assign({}, o, { bed: false }), st, t), c = cnv(34, 34); c.getContext('2d').drawImage(b, 15, 4, 34, 34, 0, 0, 34, 34); return c; };

window.NightArt = A;
})();
