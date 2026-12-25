// رسم كل إطار كدالة في الزمن: draw(t, timing)
const cv = document.getElementById('c'); let g = cv.getContext('2d');
const S = Math.sin, PI = Math.PI, INK = '#3b2233';
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ez = x => { x = cl(x); return x * x * (3 - 2 * x); };
const back = x => { x = cl(x); return 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2; };
const lerp = (a, b, k) => a + (b - a) * k;
const rnd = i => { const v = S(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const at = (x, y, s, r, f) => { g.save(); g.translate(x, y); g.rotate(r || 0); Array.isArray(s) ? g.scale(...s) : g.scale(s, s); f(); g.restore(); };
const el = (x, y, a, b, c, r = 0, line = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fillStyle = c; g.fill(); if (line) stroke(line); };
const stroke = (w = 5, c = INK) => { g.lineWidth = w; g.strokeStyle = c; g.lineJoin = g.lineCap = 'round'; g.stroke(); };
const path = (d, c, line = 5) => { const p = new Path2D(d); if (c) { g.fillStyle = c; g.fill(p); } if (line) { g.lineWidth = line; g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round'; g.stroke(p); } };
const limb = (x1, y1, cx, cy, x2, y2, w, c) => { for (const [ww, cc] of [[w + 9, INK], [w, c]]) { g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo(cx, cy, x2, y2); stroke(ww, cc); } };
const glow = (x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, 'rgba(255,220,120,0)'); g.save(); g.globalAlpha *= a; g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); };
function starPath(r, r2 = r * .55) {
  const p = []; for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, q = i % 2 ? r2 : r; p.push([Math.cos(a) * q, S(a) * q]); }
  g.beginPath(); for (let i = 0; i < 10; i++) { const a = p[i], b = p[(i + 1) % 10], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; i ? 0 : g.moveTo((p[9][0] + a[0]) / 2, (p[9][1] + a[1]) / 2); g.quadraticCurveTo(a[0], a[1], m[0], m[1]); } g.closePath();
}
const blinkAt = (t, o) => { const k = (t + o) % 3.4; return k < .14 ? .1 : 1; };
function eyes(dx, y, a, b, t, o, look = [0, 0], iris = '#4a2a1a') {
  const k = blinkAt(t, o);
  for (const s of [-1, 1]) {
    if (k < .5) { g.beginPath(); g.arc(s * dx, y, a * .8, .15 * PI, .85 * PI); stroke(6); continue; }
    el(s * dx, y, a, b, '#fff', 0, 4.5);
    el(s * dx + look[0] * a * .3, y + look[1] * b * .3, a * .66, b * .7, iris);
    el(s * dx + look[0] * a * .3 + a * .2, y + look[1] * b * .3 - b * .28, a * .24, b * .22, '#fff');
    el(s * dx + look[0] * a * .3 - a * .22, y + look[1] * b * .3 + b * .26, a * .11, b * .1, '#fff');
  }
}
function mouth(y, w, m, mood = 1) {
  const shape = () => { g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y + 6, w, y); g.bezierCurveTo(w, y + 14 + 48 * m, -w, y + 14 + 48 * m, -w, y); };
  if (m > .12) { shape(); g.save(); g.fillStyle = '#7a1f35'; g.fill(); g.clip(); el(0, y + 16 + 40 * m, w * .7, 16, '#ff7f8f'); g.restore(); shape(); stroke(5); }
  else { g.beginPath(); g.moveTo(-w, y + (mood < 0 ? 10 : 0)); g.quadraticCurveTo(0, y + 16 * mood, w, y + (mood < 0 ? 10 : 0)); stroke(5); }
}
// ————— الشخصيات (الأصل عند القدمين) —————
function bunduq(t, o = {}) {
  const { m = 0, mood = 1, look = [0, 0], arm = 0, arm2 = arm, sq = 0, walk = 0 } = o, br = S(t * 2.6) * .012;
  const F = '#e8833a', D = '#c9622a', C = '#ffe6c2';
  g.save(); g.scale(1 + sq - br, 1 - sq + br);
  g.save(); g.translate(60, -60); g.rotate(S(t * 1.9) * .06);           // الذيل
  path('M0 40 C120 60 200 -20 185 -130 C175 -230 70 -260 40 -190 C25 -145 75 -120 95 -150 C100 -90 50 -50 -10 -30Z', D, 6);
  path('M60 10 C130 0 165 -60 155 -130 C148 -185 100 -205 75 -190', null, 0);
  g.beginPath(); g.moveTo(60, 5); g.bezierCurveTo(130, -10, 160, -70, 145, -140); stroke(16, '#f3a463'); g.restore();
  el(-38 + walk * 16, -8 - Math.max(0, walk) * 20, 36, 17, D, 0, 5); el(38 - walk * 16, -8 - Math.max(0, -walk) * 20, 36, 17, D, 0, 5);
  limb(-52, -118, -92 - 10 * arm, -90 - 40 * arm, -78 - 42 * arm, -62 - 130 * arm, 24, F);
  limb(52, -118, 92 + 10 * arm2, -90 - 40 * arm2, 78 + 42 * arm2, -62 - 130 * arm2, 24, F);
  path('M-62 -30 C-80 -90 -60 -150 0 -150 C60 -150 80 -90 62 -30 C50 0 -50 0 -62 -30Z', F, 6);
  el(0, -66, 40, 52, C);
  g.save(); g.translate(0, -232); g.rotate(S(t * 1.5) * .025 + look[0] * .04);     // الرأس
  for (const s of [-1, 1]) { g.save(); g.scale(s, 1); path('M34 -72 C40 -130 66 -168 84 -172 C102 -140 108 -90 92 -44Z', F, 6); path('M56 -76 C60 -112 72 -134 82 -142 C90 -118 92 -88 84 -60Z', '#ffb9a0', 0); g.restore(); }
  path('M0 -96 C82 -96 124 -46 120 8 C116 66 62 92 0 92 C-62 92 -116 66 -120 8 C-124 -46 -82 -96 0 -96Z', F, 6);
  path('M-16 -92 C-10 -66 -4 -58 0 -50 C4 -58 10 -66 16 -92Z', D, 0);
  el(-40, 42, 52, 40, C); el(40, 42, 52, 40, C); el(0, 54, 40, 32, C);
  el(-84, 38, 20, 13, 'rgba(255,110,100,.55)'); el(84, 38, 20, 13, 'rgba(255,110,100,.55)');
  eyes(46, -4, 28, 35, t, 0, look);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 66, -56 + (mood < 0 ? 6 : 0)); g.quadraticCurveTo(s * 46, -66, s * 28, -56 - (mood < 0 ? 12 : 0)); stroke(7, '#8a3f1c'); }
  mouth(42, 22, m, mood); if (mood > 0) { g.fillStyle = '#fff'; g.fillRect(-9, 47, 18, 11); g.beginPath(); g.rect(-9, 47, 18, 11); stroke(2.5); g.beginPath(); g.moveTo(0, 47); g.lineTo(0, 58); stroke(2); }
  el(0, 26, 12, 9, '#5a2a2a'); el(-3, 23, 4, 2.5, '#fff');
  g.restore();
  path('M-66 -152 C-30 -128 30 -128 66 -152 C72 -138 68 -126 58 -120 C20 -102 -20 -102 -58 -120 C-68 -126 -72 -138 -66 -152Z', '#2fae8f', 5);  // الوشاح
  path('M-34 -116 L-58 -62 L-26 -56 L-14 -110Z', '#25957a', 5);
  g.restore();
}
function nejma(t, o = {}) {
  const { m = 0, mood = 1, look = [0, 0], lit = 1 } = o; glow(0, 0, 260, '#ffe98a', .55 * lit + .06 * S(t * 4));
  g.save(); g.rotate(S(t * 2) * .07);
  starPath(104, 66); const q = g.createLinearGradient(0, -90, 0, 90); q.addColorStop(0, '#fff3a6'); q.addColorStop(1, '#ffc53d'); g.fillStyle = q; g.fill(); stroke(6, '#a8620f');
  el(-46, 20, 13, 9, 'rgba(255,120,90,.6)'); el(46, 20, 13, 9, 'rgba(255,120,90,.6)');
  eyes(23, -4, 14, 19, t, 1.3, look); mouth(22, 12, m * .7, mood);
  if (mood < 0) el(-34, 22 + (t * 30) % 26, 5, 8, '#7fd0ff', 0, 2);
  g.restore();
}
function owl(t, o = {}) {
  const { m = 0, look = [0, 0] } = o, F = '#8b6bb5', D = '#6a4b94', C = '#e9dbf7';
  el(-26, -4, 20, 10, '#f5a623', 0, 4); el(26, -4, 20, 10, '#f5a623', 0, 4);
  path('M0 -250 C90 -250 112 -180 108 -110 C104 -36 60 -6 0 -6 C-60 -6 -104 -36 -108 -110 C-112 -180 -90 -250 0 -250Z', F, 6);
  path('M-84 -210 L-104 -286 L-34 -246Z', F, 6); path('M84 -210 L104 -286 L34 -246Z', F, 6); path('M-80 -214 C-40 -262 40 -262 80 -214 L60 -190 L-60 -190Z', F, 0);
  el(0, -72, 62, 60, C); for (let r = 0; r < 3; r++) for (let i = -1; i <= 1; i++) { g.beginPath(); g.arc(i * 34 + (r % 2 ? 0 : 0), -98 + r * 26, 11, .1 * PI, .9 * PI); stroke(4, '#b79bd6'); }
  const w = S(t * 3) * .05 + m * .25;
  for (const s of [-1, 1]) { g.save(); g.scale(s, 1); g.translate(94, -150); g.rotate(-w - .05); path('M0 -10 C44 20 40 90 4 118 C-18 80 -18 20 0 -10Z', D, 6); g.restore(); }
  el(-42, -176, 47, 47, C, 0, 0); el(42, -176, 47, 47, C, 0, 0); eyes(42, -176, 30, 32, t, 2.1, look, '#7a4a10');
  if (!o.bare) { const c = o.frame || ['#d9a520', '#d9a520'], w = o.frame ? 10 : 6; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 42, -176, 41, 0, 7); stroke(w, c[s > 0 ? 1 : 0]); } g.beginPath(); g.moveTo(-6, -178); g.lineTo(6, -178); stroke(w, c[0]); }
  path(`M-15 -150 Q0 -160 15 -150 L0 ${-128}Z`, '#f5a623', 5); if (m > .12) path(`M-11 -138 Q0 ${-130 + 26 * m} 11 -138 L0 -128Z`, '#c97b12', 4);
}
function turtle(t, o = {}) {
  const G = '#8fd06a';
  for (const x of [-92, 92]) path(`M${x - 28} -50 L${x - 28} -8 Q${x} 6 ${x + 28} -8 L${x + 28} -50Z`, '#6fb34d', 6);
  path('M-120 -70 Q-160 -56 -168 -36 Q-138 -36 -112 -46Z', G, 5);
  g.save(); g.translate(168, -112); g.rotate(S(t * 1.8) * .05); path('M-56 60 C-40 20 -40 0 -40 -20 L30 30 C10 50 -20 74 -56 76Z', G, 6); el(0, -22, 58, 52, G, 0, 6); el(30, -2, 13, 8, 'rgba(255,110,100,.5)');
  g.save(); g.translate(8, 0); eyes(22, -34, 15, 20, t, .7, o.look); mouth(-2, 14, (o.m || 0) * .6, o.mood ?? 1); if (o.cry) for (const k of [0, .5]) { const q = (t * 1.1 + k) % 1; g.globalAlpha *= 1 - q; el(k ? 46 : 0, -10 + q * 62, 6, 10, '#6cc8ff', 0, 2.5); g.globalAlpha /= 1 - q; } g.restore(); g.restore();
  path('M-136 -48 C-132 -160 -70 -196 0 -196 C70 -196 132 -160 136 -48 Q0 -24 -136 -48Z', '#4a9a78', 6);
  for (const [x, y, r] of [[0, -128, 34], [-74, -98, 24], [74, -98, 24], [-34, -74, 16], [36, -74, 16]]) el(x, y, r, r * .85, '#6fbd97', 0, 4);
  path('M-138 -58 Q0 -30 138 -58 L134 -36 Q0 -8 -134 -36Z', '#f0d58a', 5);
}
function rabbit(t, o = {}) {
  const F = '#f4f1fa', P = '#ffb7c9', { look = [0, 0], arm = 0, m = 0, mood = 1 } = o;
  el(70, -46, 24, 24, '#fff', 0, 5); el(-34, -8, 40, 16, F, 0, 5); el(34, -8, 40, 16, F, 0, 5);
  limb(-42, -104, -84, -90 - 40 * arm, -74 - 20 * arm, -56 - 120 * arm, 20, F); limb(42, -104, 84, -90 - 40 * arm, 74 + 20 * arm, -56 - 120 * arm, 20, F);
  path('M-54 -28 C-68 -84 -48 -132 0 -132 C48 -132 68 -84 54 -28 C40 0 -40 0 -54 -28Z', '#7cb8f2', 6);
  for (const s of [-1, 1]) { g.save(); g.scale(s, 1); g.translate(34, -238); g.rotate(.5 + S(t * 2.3 + s) * .06); path('M-20 0 C-30 -60 -16 -112 4 -112 C24 -112 34 -60 20 0Z', F, 6); path('M-8 -8 C-14 -56 -4 -90 4 -90 C12 -90 18 -56 10 -8Z', P, 0); g.restore(); }
  path('M0 -262 C62 -262 90 -226 88 -186 C86 -142 46 -124 0 -124 C-46 -124 -86 -142 -88 -186 C-90 -226 -62 -262 0 -262Z', F, 6);
  el(-60, -164, 15, 10, P); el(60, -164, 15, 10, P); g.save(); g.translate(0, -196); eyes(34, 0, 20, 26, t, 2.7, look, '#3c5a8a'); mouth(36, 14, m * .6, mood); el(0, 26, 8, 6, '#ff8fa8'); g.restore();
}
function bird(t, o = {}) {
  const f = S(t * 22) * .8; path('M40 6 L104 -16 L98 14 L108 34 L44 26Z', '#2f7fd6', 5);
  el(0, 0, 60, 54, '#58aef5', 0, 6); el(-12, 20, 34, 28, '#fff4d6'); path('M-54 -4 L-92 8 L-52 22Z', '#ffb52e', 5);
  g.save(); g.translate(-22, -10); eyes(17, 0, 13, 17, t, .3, o.look); g.restore();
  g.save(); g.translate(18, -2); g.rotate(f); path('M0 0 C20 -70 70 -80 84 -60 C76 -20 40 14 0 0Z', '#3b8fe6', 5); g.restore();
  path('M-6 -50 Q-14 -84 10 -80 Q2 -66 8 -52', '#58aef5', 5);
}
// ————— الخلفية —————
function tree(x, y, s, tint, i) {
  at(x, y, s, 0, () => { g.fillStyle = tint[1]; g.beginPath(); g.moveTo(-34, 0); g.quadraticCurveTo(-14, -120, -22, -300); g.lineTo(22, -300); g.quadraticCurveTo(14, -120, 40, 0); g.fill();
    const sw = S(T * .8 + i) * 6; for (const [a, b, r] of [[-90, -330, 105], [90, -330, 105], [0, -420, 135], [0, -310, 110]]) el(a + sw, b, r, r * .9, tint[0]); el(-36 + sw, -460, 58, 40, tint[2]); });
}
let T = 0, V = null; // V: إطار العرض العمودي {cx, w, moon} أو null للأفقي
function sky(t, W = 1920, H = 1080, n = 120) {
  const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#1d1b57'); q.addColorStop(.5, '#4a3b94'); q.addColorStop(.85, '#c46aa0'); q.addColorStop(1, '#ff9d86'); g.fillStyle = q; g.fillRect(-300, -1800, W + 600, H + 3000);
  if (V) for (let i = 0; i < 160; i++) { g.globalAlpha = .45 + .5 * S(t * (1 + rnd(i) * 2) + i) ** 2; const q = 1.5 + rnd(i + 70) * 3; el(rnd(i + 1200) * W, -1100 * rnd(i + 1500), q, q, '#fffbe0'); }
  for (let i = 0; i < n; i++) { const x = rnd(i) * W * 1.1 - W * .05, y = rnd(i + 500) * H * .62, r = 1.5 + rnd(i + 900) * 3; g.globalAlpha = .45 + .5 * S(t * (1 + rnd(i) * 2) + i) ** 2; el(x, y, r, r, '#fffbe0'); } g.globalAlpha = 1;
}
function cloud(x, y, s, a = .22) { g.globalAlpha = a; for (const [p, q, r] of [[0, 0, 60], [70, 10, 48], [-70, 12, 46], [30, -34, 48], [-28, -26, 42]]) el(x + p * s, y + q * s, r * s * 1.2, r * s * .8, '#fff'); g.globalAlpha = 1; }
function moon(x, y, s = 1) { glow(x, y, 330 * s, '#fff2c0', .5); el(x, y, 95 * s, 95 * s, '#fff3cf'); el(x - 30 * s, y - 20 * s, 18 * s, 16 * s, '#f1dfae'); el(x + 34 * s, y + 24 * s, 24 * s, 20 * s, '#f1dfae'); el(x + 20 * s, y - 44 * s, 10 * s, 9 * s, '#f1dfae'); }
function forest(t, px = 0) {
  T = t; sky(t); V ? moon(V.cx + V.w * V.moon, -110) : moon(1560 + px * .1, 210); cloud((t * 9 + 300) % 2300 - 200, 190, 1.5); cloud((t * 6 + 1400) % 2300 - 200, 330, 1.1, .16);
  g.fillStyle = '#5b4a9c'; g.beginPath(); g.moveTo(-300, 1100); g.lineTo(-300, 720); g.bezierCurveTo(200, 560, 500, 760, 900, 660); g.bezierCurveTo(1300, 560, 1600, 740, 2220, 620); g.lineTo(2220, 1100); g.fill();
  for (let i = 0; i < 9; i++) tree(-60 + i * 260 + px * .3, 800 + rnd(i) * 30, .62 + rnd(i + 3) * .2, ['#4b5aa6', '#3b3a7c', '#5b6cba'], i);
  g.fillStyle = '#2f7d6d'; g.beginPath(); g.moveTo(-300, 2600); g.lineTo(-300, 830); g.bezierCurveTo(300, 760, 700, 860, 1100, 800); g.bezierCurveTo(1500, 750, 1800, 850, 2220, 790); g.lineTo(2220, 2600); g.fill();
  tree(130 + px * .6, 900, 1.35, ['#2c8a6c', '#4d3350', '#3da37f'], 3); tree(1830 + px * .6, 890, 1.2, ['#2c8a6c', '#4d3350', '#3da37f'], 5);
  const q = g.createLinearGradient(0, 850, 0, 1080); q.addColorStop(0, '#4fae6f'); q.addColorStop(1, '#2d8361'); g.fillStyle = q; g.beginPath(); g.moveTo(-300, 2600); g.lineTo(-300, 900); g.quadraticCurveTo(960, 830, 2220, 900); g.lineTo(2220, 2600); g.fill();
  for (let i = 0; i < 46; i++) { const x = rnd(i + 50) * 2100 - 90, y = 900 + rnd(i + 77) * 170, w = S(t * 1.6 + i) * 5; g.beginPath(); g.moveTo(x - 9, y); g.quadraticCurveTo(x - 8, y - 18, x - 14 + w, y - 30); g.moveTo(x, y); g.lineTo(x + w, y - 38); g.moveTo(x + 9, y); g.quadraticCurveTo(x + 8, y - 18, x + 15 + w, y - 28); stroke(5, '#6cca83'); }
  for (let i = 0; i < 9; i++) { const x = rnd(i + 21) * 1900, y = 930 + rnd(i + 31) * 130, c = ['#ffd45c', '#ff8fb0', '#fff'][i % 3]; for (let k = 0; k < 5; k++) el(x + Math.cos(k * 1.257) * 11, y + S(k * 1.257) * 11, 8, 8, c); el(x, y, 6, 6, '#ff9d3c'); }
  if (V) for (let i = 0; i < 60; i++) { const x = rnd(i + 250) * 2100 - 90, y = 1090 + rnd(i + 277) * 600; if (i % 3) { g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x - 14, y - 30); g.moveTo(x, y); g.lineTo(x, y - 40); g.moveTo(x + 9, y); g.lineTo(x + 15, y - 28); stroke(5, '#58b57a'); } else { for (let k = 0; k < 5; k++) el(x + Math.cos(k * 1.257) * 13, y + S(k * 1.257) * 13, 9, 9, ['#ffd45c', '#ff8fb0', '#fff'][i % 9 / 3]); el(x, y, 7, 7, '#ff9d3c'); } }
  for (let i = 0; i < 14; i++) { const x = rnd(i + 11) * 1900 + S(t * .7 + i * 2) * 60, y = 560 + rnd(i + 41) * 380 + Math.cos(t * .9 + i) * 40; glow(x, y, 26, '#f6ff9a', .5 + .5 * S(t * 2 + i)); }
}
function shadow(x, y, w, a = .28) { g.globalAlpha = a; el(x, y, w, w * .17, '#123b33'); g.globalAlpha = 1; }
function cam(z, x, y, f) { if (V) return f(); g.save(); g.translate(960, 540); g.scale(z, z); g.translate(-x, -y); f(); g.restore(); }
function text(s, x, y, size, fill, line, lw, wt = 800) { g.font = `${wt} ${size}px B`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'; if (lw) { g.lineWidth = lw; g.lineJoin = 'round'; g.strokeStyle = line; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); }
function title(s, x, y, size) { text(s, x, y + size * .06, size, '#7a2d12', '#7a2d12', size * .2); text(s, x, y, size, '#ffd23f', '#fff', size * .11); text(s, x, y, size, '#ff8a1f', '#fff', 0); g.save(); const q = g.createLinearGradient(0, y - size * .5, 0, y + size * .4); q.addColorStop(0, '#ffd84a'); q.addColorStop(1, '#ff7a1a'); text(s, x, y, size, q); g.restore(); }
function burst(x, y, k, n = 12, R = 220) { if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; at(x + Math.cos(a) * R * ez(k), y + S(a) * R * ez(k), (1 - k) * .22, k * 4, () => { starPath(90); g.fillStyle = i % 2 ? '#fff3a6' : '#ffc53d'; g.fill(); }); } }
// ————— المشاهد —————
const GY = 960;
const SC = {
  title(t, d, m) { forest(t); g.fillStyle = 'rgba(25,20,80,.25)'; g.fillRect(-300, -1800, 2600, 4400);
    const k = back((t - .3) / .7); at(960, 390, Math.max(.001, k), S(t * 1.3) * .015, () => { title('حكايات بندق', 0, 0, 260); });
    const j = back((t - .8) / .6); at(960, 1000 + 500 * (1 - j), 1.25, 0, () => bunduq(t, { m: m.b, arm: .5 + .5 * S(t * 7), arm2: .1 })); at(1480, 640 + S(t * 2) * 14, Math.max(.001, back((t - 1.2) / .6)), 0, () => nejma(t)); burst(960, 390, (t - .5) / 1.1, 16, 640); },
  count(t, d, m, L) { const z = lerp(1.0, 1.28, ez(t / d)); const say = L.find(l => l.who == 'b'); const k = say ? (t - say.t0) : -1;
    cam(z, 960, lerp(540, 600, ez(t / d)), () => { forest(t, -30 * t / d); el(800, 965, 190, 60, '#7d7aa6', 0, 6); el(770, 945, 120, 26, '#9a97c4');
      const c = [[1060, 330], [1190, 260], [1310, 350]]; c.forEach((p, i) => { const on = cl((k - i * .62) * 5), s = .24 + .17 * back(on) + .015 * S(t * 4 + i); glow(p[0], p[1], 110, '#ffe98a', .3 + .6 * on); at(p[0], p[1], s, S(t + i) * .1, () => { starPath(100); g.fillStyle = '#ffe27a'; g.fill(); }); if (on > 0) text('١٢٣'[i], p[0], p[1] + 85, 64 * on + 1, '#fff'); });
      at(800, 935, 1.05, 0, () => bunduq(t, { m: m.b, look: [.7, -.8], arm: 0, arm2: k > 0 && k < 2.4 ? .85 + .1 * S(t * 12) : .1 })); }); },
  fall(t, d, m, L) { const f = cl((t - .3) / 1.5), land = t > 1.8, sh = land ? Math.exp(-(t - 1.8) * 5) * 14 * S(t * 60) : 0, sp = L.find(l => l.who == 'b'), up = sp && t > sp.t0;
    cam(lerp(1, 1.22, ez((t - 2) / 2)), lerp(960, 1000, ez((t - 2) / 2)), 540 + sh + 70 * ez((t - 2) / 2), () => { forest(t); const x = lerp(300, 1230, f), y = lerp(40, 880, f * f);
      if (f < 1 && f > 0) for (let i = 1; i < 22; i++) { const q = Math.max(0, f - i * .016); g.globalAlpha = 1 - i / 22; el(lerp(300, 1230, q), lerp(40, 880, q * q), 34 * (1 - i / 22), 34 * (1 - i / 22), i % 2 ? '#fff3a6' : '#ffc53d'); } g.globalAlpha = 1;
      const near = ez((t - 2.6) / 1.2), bx = lerp(620, 890, near), hop = near > 0 && near < 1 ? Math.abs(S(near * PI * 3)) * 40 : 0; shadow(bx, GY, 110); at(bx, GY - hop, 1.05, 0, () => bunduq(t, { m: m.b, look: land ? [.8, .3] : [lerp(-.8, .8, f), lerp(-.9, .3, f)], mood: 1, arm: !land && f > 0 ? .8 : 0, arm2: up ? .45 : !land && f > 0 ? .8 : 0 }));
      if (land) shadow(1230, GY, 80); if (f > 0) at(x, y, 1, land ? .1 : f * 14, () => nejma(t, { m: m.s, mood: up ? 1 : -1, look: [-.7, -.3], lit: up ? 1 : .6 })); burst(1230, 900, (t - 1.8) / .8, 12, 260); }); },
  try(t, d, m, L) { const sp = L.find(l => l.who == 'b'), tired = t > sp.t0 - .3; let h = 0, sq = 0; const p = (t - .5) / 1.1, i = Math.floor(p), k = (p - i) * 1.1 / .8; if (p >= 0 && i < 4 && !tired) { if (k < 1) h = (170 + 60 * i) * 4 * k * (1 - k); else sq = .16 * S((k - 1) / .375 * PI); }
    cam(1.08, 960, 570, () => { forest(t); shadow(830, GY, 115 - h * .12); at(830, GY - h, 1.1, h ? S(t * 8) * .05 : 0, () => bunduq(t, { m: m.b, sq, look: tired ? [.3, .2] : [.4, -.9], arm: h ? 1 : 0, arm2: h ? 1 : 0, mood: tired ? -1 : 1 })); shadow(1240, GY, 80); at(1240, 880, 1, 0, () => nejma(t, { look: [-.7, tired ? 0 : -h / 260], mood: tired ? -1 : 1, lit: .7 }));
      if (tired) for (let j = 0; j < 3; j++) { const q = (t * .8 + j / 3) % 1; g.globalAlpha = 1 - q; el(700 - q * 40, 640 + j * 30 + q * 40, 7, 11, '#8fd8ff', .5, 3); g.globalAlpha = 1; } }); },
  owl(t, d, m, L) { const k = ez(t / 1.6), sp = L.find(l => l.who == 'o'), happy = L.filter(l => l.who == 'b')[0]; cam(1.12, 960, 560, () => { forest(t);
      path('M2100 610 C1800 590 1500 640 1290 628 C1270 640 1280 660 1300 664 C1500 680 1800 660 2100 700Z', '#5d3f5c', 6); for (const [x, y] of [[1300, 610], [1700, 600], [1580, 690]]) el(x, y, 34, 18, '#3da37f', -.5, 4);
      at(lerp(2150, 1450, k), lerp(200, 636, k) + (k < 1 ? S(t * 18) * 14 : 0), 1.1, 0, () => owl(t, { m: m.o, look: [-.7, .5] })); shadow(760, GY, 115); const y = happy && t > happy.t0; at(760, GY - (y ? Math.abs(S((t - happy.t0) * 6)) * 34 : 0), 1.1, 0, () => bunduq(t, { m: m.b, look: [.8, -.7], mood: t < sp.t0 ? -1 : 1, arm: y ? .9 : 0, arm2: y ? .9 : .1 })); shadow(1040, GY, 70); at(1040, 890, .85, 0, () => nejma(t, { look: [.6, -.7], lit: .8 })); }); },
  lift(t, d, m, L) { const st = L[1].t0, up = d - 2.3, a = (s, w = 1) => ez((t - s) / w), tu = a(.6, 1.6), ra = a(1.5, 1.4), bi = a(2.6, 1.4), s1 = back((t - st) / .7), s2 = back((t - st - .8) / .7), s3 = back((t - st - 1.5) / .6), u = ez((t - up) / 2);
    cam(1, 960, 540 - 60 * u, () => { forest(t); const cx = 940, sway = S(t * 2.4) * 8 * cl(t - st); shadow(cx, GY + 15, 180); const hop = (k, n) => k > 0 && k < 1 ? Math.abs(S(k * PI * n)) * 50 : 0;
      at(lerp(-250, cx, tu), GY + 15, 1.15, 0, () => turtle(t, { look: [.4, -.4] })); const rx = lerp(2150, 1330, ra), ry = GY - hop(ra, 4), T1 = GY + 15 - 215, T2 = T1 - 228;
      at(lerp(rx, cx + sway * .4, cl(s1)), lerp(ry, T1, s1) - 130 * S(cl(s1) * PI), .92, 0, () => rabbit(t, { look: [-.3, -.6], arm: s1 > .9 ? 1 : 0 }));
      at(lerp(560, cx + sway, cl(s2)), lerp(GY, T2, s2) - 130 * S(cl(s2) * PI), .72, 0, () => bunduq(t, { m: m.b, look: [.3, -.8], arm: s3 > .5 ? 1 : .1, arm2: s3 > .5 ? 1 : .1 }));
      const hx = cx + sway + 10, hy = T2 - 330, sx = lerp(lerp(330, hx, cl(s3)), 1290, u), sy = lerp(lerp(885, hy, s3), -420, u) - 160 * S(cl(s3) * PI); if (u > 0) for (let i = 0; i < 18; i++) { const q = i / 18; g.globalAlpha = (1 - q) * .8; at(sx - 70 * q * u + S(i * 3 + t * 9) * 30 * q, sy + 90 + q * 420 * u, .16 * (1 - q) + .02, t * 3 + i, () => { starPath(90); g.fillStyle = '#ffe27a'; g.fill(); }); } g.globalAlpha = 1;
      at(sx, sy, .74, 0, () => nejma(t, { look: [0, -.6], lit: 1 })); const b0x = lerp(2100, 1430, bi), b0y = lerp(100, 400, bi) + S(t * 5) * 14; const c = ez((t - st - 1.6) / .9); at(lerp(b0x, sx + 100, c), lerp(b0y, sy - 60, c), .8, 0, () => bird(t, { look: [-.6, .3] })); }); },
  sky(t, d, m, L) { const w = ez((t - L[1].t0 + .5) / 1.6), y0 = lerp(0, 1, w); g.save(); g.translate(0, 0); cam(1, 960, 540, () => { forest(t);
      const f = (x, s, fn, i) => { shadow(x, GY, 100 * s); at(x, GY - Math.abs(S(t * 3 + i)) * 16 * w, s, 0, fn); }; f(430, .95, () => turtle(t, { look: [.3, -.9] }), 0); f(790, .9, () => bunduq(t, { m: m.b, look: [.3, -.9], arm: .2, arm2: .7 + .2 * S(t * 7) }), 1); f(1110, .95, () => rabbit(t, { look: [.1, -.9], arm: .8 }), 2); at(1400, 700 + S(t * 4) * 14, .85, 0, () => bird(t, { look: [-.4, -.8] })); f(1620, .8, () => owl(t, { look: [-.5, -.8] }), 3);
      const z = 1.15; at(960, 270 + S(t * 1.6) * 12, z * back((t + .3) / .8), 0, () => { glow(0, 0, 420, '#ffe98a', .5); nejma(t, { m: m.s, look: [0, .6] }); }); for (let i = 0; i < 10; i++) { const q = (t * .25 + i / 10) % 1; g.globalAlpha = S(q * PI); at(960 + S(i * 5) * 420, 330 + q * 420, .09, t + i, () => { starPath(90); g.fillStyle = '#fff3a6'; g.fill(); }); } g.globalAlpha = 1; }); g.restore(); },
  bye(t, d, m) { forest(t); g.fillStyle = 'rgba(25,20,80,.2)'; g.fillRect(-300, -1800, 2600, 4400); at(960, 230, Math.max(.001, back(t / .7)), 0, () => title('إلى اللقاء!', 0, 0, 200)); shadow(960, 1000, 150); at(960, 1000, 1.35, 0, () => bunduq(t, { m: m.b, arm: .1, arm2: .75 + .25 * S(t * 9) })); at(480, 720 + S(t * 2) * 16, 1.1, 0, () => nejma(t, { look: [.4, 0] })); at(1470, 690 + S(t * 3) * 16, 1.1, 0, () => bird(t)); },
};
window.draw = (t, J, subs = true) => {
  const VT = !!J.vertical, [CW, CH] = VT ? [1080, 1920] : [1920, 1080]; if (cv.width != CW) { cv.width = CW; cv.height = CH; }
  g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const s = J.scenes.find(s => t < s.t1) || J.scenes.at(-1), i = J.scenes.indexOf(s), l = J.lines.find(l => t >= l.t0 && t < l.t1 + .2), v = J.mouth[Math.min(J.mouth.length - 1, Math.round(t * J.fps))] || 0, m = { b: 0, s: 0, o: 0, n: 0, t: 0, r: 0 }; if (l) m[l.who] = v;
  const lt = t - s.t0, d = s.t1 - s.t0; V = VT ? VIEW[s.id] : null; g.save(); if (V) { const k = 1080 / V.w; g.translate(540, 1290); g.scale(k, k); g.translate(-V.cx, -960); } SC[s.id](lt, d, m, J.lines.filter(l => l.scene == i).map(l => ({ ...l, t0: l.t0 - s.t0, t1: l.t1 - s.t0 }))); g.restore();
  if (J.vignette) foreground(t, CW, CH, !s.id.startsWith('title'));
  if (VT && t < 3.2 && J.hook && !s.id.startsWith('title')) { g.save(); g.globalAlpha = cl((3.2 - t) / .3); wrap(J.hook, 800, 130).forEach((x, i) => at(540, 330 + i * 165, .8 + .2 * back(t / .4 + .3), 0, () => title(x, 0, 0, 130))); g.restore(); }
  // انتقال دائري بين المشاهد
  const e = Math.min(i ? lt / .4 : 1, i < J.scenes.length - 1 ? (d - lt) / .4 : 1); if (e < 1) { g.beginPath(); g.rect(0, 0, CW, CH); g.moveTo(CW / 2 + 1150 * ez(e), VT ? 1000 : 560); g.arc(CW / 2, VT ? 1000 : 560, 1150 * ez(e), 0, 2 * PI, true); g.fillStyle = '#1d1b57'; g.fill('evenodd'); }
  if (i == J.scenes.length - 1 && d - lt < .8) { g.globalAlpha = 1 - (d - lt) / .8; g.fillStyle = '#1d1b57'; g.fillRect(0, 0, CW, CH); g.globalAlpha = 1; }
  if (VT && l) return caption(l.sub, 540, 1450, 74, 860);
  if (subs && l && !['title', 'bye', 'bye2'].includes(s.id)) caption(l.sub, 960, 1000, 60, 1650);
};
// ————— مشاهد المقاطع العمودية —————
SC.ask = (t, d, m) => { forest(t); at(960, 60, Math.max(.001, back((t - .2) / .6)), S(t * 2) * .02, () => title('ماذا يفعل بندق؟', 0, 0, 125)); shadow(850, GY, 130); at(850, GY, 1.25, S(t * 2) * .02, () => bunduq(t, { m: m.b, look: [.1, 0], arm: .2, arm2: .5 + .15 * S(t * 4) })); shadow(1270, GY, 80); at(1270, 870, 1.05, 0, () => nejma(t, { mood: -1, look: [-.6, -.1], lit: .7 })); };
SC.five = (t, d, m, L) => { forest(t); const P = [[640, 250], [810, 60], [1010, -20], [1210, 60], [1340, 250]], all = t > L[6].t0;
  P.forEach((p, i) => { const k = cl((t - L[i + 1].t0) / .5), on = back(k), y = p[1] + (all ? S(t * 8 + i) * 14 : 0); glow(p[0], y, 170, '#ffe98a', .15 + .6 * k); at(p[0], y, .4 + .42 * (k > 0 ? on : 0) + .02 * S(t * 4 + i), 0, () => { if (k > 0) nejma(t + i, { look: [0, .5] }); else { starPath(100, 64); g.fillStyle = '#8f86c9'; g.fill(); stroke(6, '#6a60a8'); } }); if (k > 0) text('١٢٣٤٥'[i], p[0], y + 150, 110 * Math.max(.01, on), '#fff', '#2a1a4a', 22); burst(p[0], y, (t - L[i + 1].t0) / .7, 10, 170); });
  const h = L.slice(1, 6).reduce((a, l) => a + (t > l.t0 && t < l.t0 + .45 ? S((t - l.t0) / .45 * PI) * 60 : 0), all ? Math.abs(S(t * 6)) * 40 : 0); shadow(960, GY, 140 - h * .4); at(960, GY - h, 1.35, 0, () => bunduq(t, { m: m.b, look: [0, t < L[1].t0 ? 0 : -.7], arm: all ? .9 : .1, arm2: all ? .9 : t > L[1].t0 - .3 ? .85 : .2 })); };
const VIEW = { fall: { cx: 890, w: 1060, moon: .3 }, try: { cx: 1030, w: 900, moon: .28 }, ask: { cx: 1000, w: 960, moon: -.3 }, owl: { cx: 1095, w: 1060, moon: -.28 }, lift: { cx: 880, w: 1320, moon: -.3 }, sky: { cx: 1010, w: 1520, moon: .3 }, five: { cx: 990, w: 980, moon: 9 }, bye: { cx: 975, w: 1260, moon: .28 } };
function wrap(s, max, size) { g.font = `800 ${size}px B`; const n = Math.ceil(g.measureText(s).width / max); if (n < 2) return [s]; const out = [''], tot = g.measureText(s).width / n; for (const w of s.split(' ')) { const c = (out.at(-1) + ' ' + w).trim(); if (out.at(-1) && g.measureText(c).width > Math.max(tot * 1.12, 0) && out.length < n) out.push(w); else out[out.length - 1] = c; } return out; }
// كتابة الحوار داخل شريط داكن لتبقى واضحة فوق أي خلفية
function caption(s, x, y, size, max) {
  const L = wrap(s, max, size), lh = size * 1.35; g.font = `800 ${size}px B`; const w = Math.max(...L.map(a => g.measureText(a).width)) + size * 1.3, h = lh * L.length + size * .45;
  g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, size * .5); g.fillStyle = 'rgba(28,18,60,.82)'; g.fill(); L.forEach((a, i) => text(a, x, y + (i - (L.length - 1) / 2) * lh + size * .06, size, '#fff'));
}
// ————— صور القناة —————
window.art = {
  logo() { cv.width = cv.height = 800; g = cv.getContext('2d'); g.save(); g.scale(800 / 1080, 800 / 1080); g.translate(-420, 0); T = 2; sky(2, 1920, 1080, 160); glow(960, 560, 620, '#ffe98a', .55); g.restore(); at(385, 890, 2.05, 0, () => bunduq(1, { m: .55, arm: 0, arm2: 0, look: [.2, -.1] })); at(655, 160, .95, .15, () => nejma(1)); },
  banner() { cv.width = 2560; cv.height = 1440; g = cv.getContext('2d'); g.save(); g.scale(4 / 3, 4 / 3); g.translate(0, -170); forest(6); g.restore(); // المنطقة الآمنة 1546×423 في الوسط
    title('حكايات بندق', 1340, 680, 165); text('حكاية جديدة، وقيمة جميلة', 1340, 830, 58, '#fff', '#2a1a4a', 14); at(715, 905, .88, 0, () => bunduq(1, { m: .5, arm: .2, arm2: .9 })); at(1890, 700, .95, 0, () => nejma(1)); at(330, 1130, 1.25, 0, () => turtle(1, {})); at(2150, 1130, 1.25, 0, () => rabbit(1, { arm: 1 })); at(2330, 700, 1.2, 0, () => bird(1)); },
  thumb() { cv.width = 1280; cv.height = 720; g = cv.getContext('2d'); g.save(); g.scale(2 / 3, 2 / 3); forest(3); at(560, 1040, 1.95, 0, () => bunduq(1, { m: .8, look: [.8, -.1], arm: .9, arm2: .6 })); at(1370, 720, 2.2, 0, () => nejma(1, { mood: -1, look: [-.7, -.1] })); title('النجمة الضائعة', 1180, 200, 215); g.restore(); },
};
