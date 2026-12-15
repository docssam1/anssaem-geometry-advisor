// 30초 모션 그래픽 광고. 같은 코드로 첫 화면에서 재생하고 영상 파일(16:9·9:16)도 만든다.
// 시각 t(초)만 정해지면 화면이 똑같이 그려진다.
(root => {
'use strict';
const DURATION = 30;
const C = { ink: '#211d1b', muted: '#77706d', cream: '#fffdfb', navy: '#0b1540', pink: '#e9578b', orange: '#f28a2e', blue: '#2b6fd6', sky: '#22c3f3', yellow: '#ffd86b', red: '#d22d4f', green: '#2e9e7a', line: '#ebe4df' };
const SANS = '"Promo Sans","Apple SD Gothic Neo","Malgun Gothic",sans-serif', HAND = '"Promo Hand","Promo Sans",sans-serif';
const images = {};

// ── 도우미 ───────────────────────────────
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, p) => a + (b - a) * p;
const seg = (t, start, len) => clamp((t - start) / len);
const out = p => 1 - (1 - p) ** 3;
const inOut = p => p < .5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
const back = p => { const s = 1.7; return 1 + (s + 1) * (p - 1) ** 3 + s * (p - 1) ** 2; };
function box(ctx, x, y, w, h, r, fill, stroke, lw) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); }
}
function font(size, weight, family) { return `${weight} ${size}px ${family}`; }
function text(ctx, str, x, y, { size = 40, weight = 800, color = C.ink, align = 'center', family = SANS, alpha = 1, max } = {}) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha *= alpha; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.font = font(size, weight, family);
  if (max) { const width = ctx.measureText(str).width; if (width > max) ctx.font = font(size * max / width, weight, family); }
  ctx.fillText(str, x, y);
  ctx.restore();
}
// 아래에서 떠오르며 나타나는 글
function rise(ctx, str, x, y, p, opt = {}) { text(ctx, str, x, y + (1 - out(p)) * (opt.size || 40) * .6, { ...opt, alpha: out(p) * (opt.alpha ?? 1) }); }
function picture(ctx, key, cx, cy, w, { angle = 0, alpha = 1, shadow = false, radius = 0 } = {}) {
  const img = images[key];
  if (!img || alpha <= 0) return;
  const h = w * img.naturalHeight / img.naturalWidth;
  ctx.save();
  ctx.globalAlpha *= alpha; ctx.translate(cx, cy); ctx.rotate(angle);
  if (shadow) { ctx.shadowColor = '#0004'; ctx.shadowBlur = w * .09; ctx.shadowOffsetY = w * .05; box(ctx, -w / 2, -h / 2, w, h, radius || w * .02, '#fff'); ctx.shadowColor = 'transparent'; }
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
}
const hop = (t, phase = 0) => Math.abs(Math.sin(t * 4 + phase));
function background(ctx, W, H, color, grid, step) {
  ctx.fillStyle = color; ctx.fillRect(0, 0, W, H);
  if (!grid || !(step >= 1)) return;
  ctx.strokeStyle = grid; ctx.lineWidth = 1.5; ctx.beginPath();
  for (let x = 0; x <= W; x += step) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
  for (let y = 0; y <= H; y += step) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
  ctx.stroke();
}
// 꺾은선을 p 만큼만 긋는다(작도하는 느낌).
function trace(ctx, points, p) {
  if (p <= 0) return;
  const lengths = points.slice(1).map((q, i) => Math.hypot(q[0] - points[i][0], q[1] - points[i][1]));
  let rest = lengths.reduce((a, b) => a + b, 0) * clamp(p);
  ctx.beginPath(); ctx.moveTo(...points[0]);
  for (let i = 0; i < lengths.length && rest > 0; i++) {
    const k = Math.min(1, rest / lengths[i]);
    ctx.lineTo(lerp(points[i][0], points[i + 1][0], k), lerp(points[i][1], points[i + 1][1], k));
    rest -= lengths[i];
  }
  ctx.stroke();
}

// ── 장면 1: 고민 ─────────────────────────
function hook(ctx, t, W, H, u, tall) {
  background(ctx, W, H, C.navy, '#7fb2ff18', 72 * u);
  const shapes = [[.12, .2, 3, C.sky], [.86, .16, 0, C.yellow], [.8, .8, 4, '#ff8fb8'], [.16, .78, 0, '#8fd4ff'], [.62, .1, 4, '#8fd4ff'], [.34, .9, 3, C.yellow]];
  shapes.forEach(([px, py, sides, color], i) => {
    const r = (46 + i % 3 * 18) * u, x = px * W, y = py * H + Math.sin(t * 1.3 + i) * 18 * u;
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * (i % 2 ? .35 : -.3) + i); ctx.strokeStyle = color; ctx.lineWidth = 4 * u; ctx.globalAlpha = .7 * out(seg(t, i * .12, .6));
    ctx.beginPath();
    if (!sides) ctx.arc(0, 0, r, 0, Math.PI * 2);
    else for (let k = 0; k <= sides; k++) { const a = k / sides * Math.PI * 2; ctx[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
    ctx.stroke(); ctx.restore();
  });
  const cx = W / 2, cy = H / 2;
  rise(ctx, '열심히 푸는데', cx, cy - (tall ? 210 : 140) * u, seg(t, .35, .6), { size: 66 * u, weight: 600, color: '#c9d6ff' });
  const p = seg(t, 1.25, .7), size = (tall ? 108 : 112) * u;
  const mark = out(seg(t, 2.05, .5));
  if (tall) {
    ctx.fillStyle = C.yellow; ctx.fillRect(cx - 420 * u, cy + 8 * u, 840 * u * mark, 10 * u);
    rise(ctx, '어디가 약한지', cx, cy - 56 * u, p, { size, color: '#fff' });
    rise(ctx, '모르겠다면?', cx, cy + 90 * u, seg(t, 1.5, .7), { size, color: '#fff' });
  } else {
    ctx.fillStyle = C.yellow; ctx.fillRect(cx - 640 * u, cy + 80 * u, 640 * u * mark, 12 * u);
    rise(ctx, '어디가 약한지 모르겠다면?', cx, cy + 12 * u, p, { size, color: '#fff' });
  }
  const q = back(seg(t, 2.5, .6));
  if (q > 0) { ctx.save(); ctx.translate(cx, cy + (tall ? 380 : 250) * u); ctx.scale(q, q); ctx.rotate(Math.sin(t * 5) * .08); text(ctx, '?', 0, 0, { size: 220 * u, color: C.yellow }); ctx.restore(); }
}

// ── 장면 2: 세 권 ────────────────────────
function books(ctx, t, W, H, u, tall) {
  background(ctx, W, H, C.cream);
  [[C.orange, 0], [C.pink, 1], [C.sky, 2]].forEach(([color, i]) => {
    const p = out(seg(t, i * .1, .7));
    ctx.save(); ctx.translate(W / 2, H); ctx.rotate(-.12);
    ctx.fillStyle = color; ctx.globalAlpha = .13; ctx.fillRect(-W, -(tall ? 760 : 470) * u + i * 130 * u, 2 * W * p, 100 * u);
    ctx.restore();
  });
  const cx = W / 2;
  if (tall) {
    rise(ctx, '안쌤 경시사고력', cx, 250 * u, seg(t, .15, .6), { size: 78 * u });
    rise(ctx, '어드바이저', cx, 370 * u, seg(t, .35, .6), { size: 128 * u, color: C.pink });
  } else {
    const p = seg(t, .15, .6);
    ctx.font = font(92 * u, 800, SANS);
    const a = ctx.measureText('안쌤 경시사고력 ').width, b = ctx.measureText('어드바이저').width, x = cx - (a + b) / 2;
    rise(ctx, '안쌤 경시사고력 ', x, 150 * u, p, { size: 92 * u, align: 'left' });
    rise(ctx, '어드바이저', x + a, 150 * u, seg(t, .35, .6), { size: 92 * u, align: 'left', color: C.pink });
  }
  const cover = (tall ? 320 : 355) * u, gap = (tall ? 340 : 450) * u, cy = tall ? 900 * u : 545 * u;
  [['algebra', -1, -.07, 0, '대수'], ['geometry', 0, 0, 3, '기하＋조합'], ['problem', 1, .07, 6, '문제 해결력']].forEach(([key, at, angle, mascot, name], i) => {
    const p = seg(t, .55 + i * .22, .8), y = lerp(H + cover, cy + (at ? (tall ? 40 : 18) * u : 0) + Math.sin(t * 1.6 + i) * 6 * u, back(p));
    picture(ctx, key, cx + at * gap, y, cover * (at ? 1 : 1.07), { angle: angle * out(p), shadow: true });
    rise(ctx, name, cx + at * gap, cy + cover * .9 + (at ? (tall ? 40 : 18) * u : 0), seg(t, 1.5 + i * .15, .5), { size: (tall ? 40 : 34) * u, color: C.muted });
    picture(ctx, 'mascot' + mascot, cx + at * gap + cover * .42, y + cover * .5 - hop(t, i * 1.3) * 22 * u, 110 * u, { alpha: seg(t, 1.6 + i * .15, .3) });
  });
  const count = (to, start) => Math.round(to * out(seg(t, start, 1.1))), stats = [['교재', count(3, 1.9) + '권'], ['단원', count(28, 2) + '개'], ['문항', count(926, 2.1) + '']];
  const sy = tall ? 1520 * u : 965 * u, sw = (tall ? 300 : 330) * u;
  stats.forEach(([label, value], i) => {
    const p = back(seg(t, 1.9 + i * .12, .5)), x = cx + (i - 1) * (sw + 22 * u);
    if (p <= 0) return;
    ctx.save(); ctx.translate(x, sy); ctx.scale(p, p);
    box(ctx, -sw / 2, -58 * u, sw, 116 * u, 58 * u, C.ink);
    text(ctx, value, 24 * u, 0, { size: 62 * u, color: '#fff' });
    text(ctx, label, -sw / 2 + 62 * u, 2 * u, { size: 30 * u, weight: 600, color: '#ffb8d0' });
    ctx.restore();
  });
}

// ── 장면 3: 손글씨 풀이 ──────────────────
function hand(ctx, str, x, y, p, size, color, max) {
  if (p <= 0) return;
  ctx.save();
  ctx.font = font(size, 400, HAND);
  const width = Math.min(ctx.measureText(str).width, max), k = width < ctx.measureText(str).width ? width / ctx.measureText(str).width : 1;
  ctx.beginPath(); ctx.rect(x - 6, y - size, width * p + 6, size * 2); ctx.clip();
  text(ctx, str, x, y, { size: size * k, weight: 400, family: HAND, color, align: 'left' });
  ctx.restore();
}
function board(ctx, t, W, H, u, tall) {
  background(ctx, W, H, '#f4f8ff', '#2b6fd614', 60 * u);
  const cx = W / 2;
  rise(ctx, '막히면, 손글씨 풀이를 한 단계씩', cx, (tall ? 210 : 130) * u, seg(t, .1, .6), { size: (tall ? 58 : 70) * u, max: W * .92 });
  const card = tall ? { x: 70 * u, y: 330 * u, w: W - 140 * u, h: 1390 * u } : { x: 150 * u, y: 225 * u, w: W - 300 * u, h: 760 * u };
  const p = out(seg(t, .2, .6));
  ctx.save(); ctx.globalAlpha = p; ctx.translate(0, (1 - p) * 60 * u);
  ctx.shadowColor = '#1b2d5a22'; ctx.shadowBlur = 40 * u; ctx.shadowOffsetY = 18 * u; box(ctx, card.x, card.y, card.w, card.h, 34 * u, '#fff'); ctx.shadowColor = 'transparent';
  text(ctx, '색칠한 부분의 넓이는?', card.x + 60 * u, card.y + 78 * u, { size: 46 * u, align: 'left' });
  const s = (tall ? 520 : 430) * u, fx = tall ? cx - s / 2 : card.x + 130 * u, fy = card.y + (tall ? 180 : 190) * u;
  const A = [fx, fy], B = [fx + s, fy], D = [fx, fy + s], Cc = [fx + s, fy + s];
  const fill = out(seg(t, 1.45, .6));
  ctx.globalAlpha = p * fill; ctx.fillStyle = '#f9b4cc';
  ctx.beginPath(); ctx.moveTo(...A); ctx.lineTo(...D); ctx.lineTo(...Cc); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = p; ctx.strokeStyle = C.ink; ctx.lineWidth = 6 * u; ctx.lineJoin = 'round';
  trace(ctx, [A, B, Cc, D, A], seg(t, .5, .9));
  ctx.lineWidth = 4 * u; trace(ctx, [A, Cc], seg(t, 1.2, .4));
  text(ctx, '8 cm', fx + s / 2, fy + s + 44 * u, { size: 38 * u, weight: 600, alpha: seg(t, 1.3, .3) });
  const tx = tall ? card.x + 80 * u : fx + s + 120 * u, ty = tall ? fy + s + 170 * u : card.y + 240 * u, max = tall ? card.w - 140 * u : card.x + card.w - tx - 40 * u, size = (tall ? 62 : 60) * u, gap = (tall ? 112 : 116) * u;
  hand(ctx, '① 정사각형의 넓이  8 × 8 = 64', tx, ty, seg(t, 1.8, .8), size, C.ink, max);
  hand(ctx, '② 대각선은 넓이를 똑같이 둘로!', tx, ty + gap, seg(t, 2.6, .8), size, C.blue, max);
  hand(ctx, '③ 색칠한 넓이  64 ÷ 2 = 32', tx, ty + gap * 2, seg(t, 3.4, .8), size, C.ink, max);
  const a = back(seg(t, 4.1, .5));
  if (a > 0) {
    ctx.save(); ctx.translate(tx + 170 * u, ty + gap * 3.2); ctx.scale(a, a);
    box(ctx, -170 * u, -52 * u, 340 * u, 104 * u, 22 * u, '#fdeef1', C.red, 5 * u);
    text(ctx, '32 cm²', 0, 2 * u, { size: 58 * u, color: C.red });
    ctx.restore();
  }
  ctx.restore();
  picture(ctx, 'mascot1', card.x + card.w - 110 * u, card.y + card.h - 90 * u - hop(t) * 24 * u, 150 * u, { alpha: seg(t, .9, .4) });
}

// ── 장면 4: 유사문제 ─────────────────────
function similar(ctx, t, W, H, u, tall) {
  background(ctx, W, H, '#fff4e9');
  const cx = W / 2;
  rise(ctx, '틀리면, 숫자를 바꾼 유사문제로 다시', cx, (tall ? 220 : 135) * u, seg(t, .1, .6), { size: (tall ? 56 : 68) * u, max: W * .92 });
  const steps = [[8, 32, '쉬움'], [10, 50, '기준'], [14, 98, '어려움']];
  const at = Math.min(2, Math.floor(Math.max(0, t - .5) / 1.15)), local = Math.max(0, t - .5) - at * 1.15, flip = at ? out(clamp(local / .35)) : 1;
  const [side, answer, level] = steps[at];
  const w = (tall ? 760 : 700) * u, h = (tall ? 700 : 560) * u, x = tall ? cx : cx - 350 * u, y = tall ? 720 * u : 560 * u;
  for (let k = 2; k >= 1; k--) box(ctx, x - w / 2 + k * 18 * u, y - h / 2 + k * 18 * u, w, h, 30 * u, '#fff', '#f0d9c4', 3 * u);
  ctx.save(); ctx.translate(x, y); ctx.scale(lerp(.06, 1, flip), 1);
  box(ctx, -w / 2, -h / 2, w, h, 30 * u, '#fff', C.orange, 5 * u);
  box(ctx, -w / 2 + 40 * u, -h / 2 + 36 * u, 190 * u, 66 * u, 33 * u, C.orange);
  text(ctx, level, -w / 2 + 135 * u, -h / 2 + 70 * u, { size: 34 * u, color: '#fff' });
  const s = (tall ? 320 : 250) * u;
  ctx.fillStyle = '#ffd9ae'; ctx.beginPath(); ctx.moveTo(-s / 2, -s / 2 + 10 * u); ctx.lineTo(-s / 2, s / 2 + 10 * u); ctx.lineTo(s / 2, s / 2 + 10 * u); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 5 * u; ctx.strokeRect(-s / 2, -s / 2 + 10 * u, s, s);
  ctx.beginPath(); ctx.moveTo(-s / 2, -s / 2 + 10 * u); ctx.lineTo(s / 2, s / 2 + 10 * u); ctx.stroke();
  text(ctx, `${side} cm`, 0, s / 2 + 52 * u, { size: 40 * u, weight: 600 });
  text(ctx, `답  ${answer} cm²`, 0, h / 2 - 52 * u, { size: 46 * u, color: C.red });
  ctx.restore();
  const items = ['교재 926문항마다 유사문제', '난이도 3단계', '문제은행에서 학습지 인쇄·PDF'];
  items.forEach((label, i) => {
    const p = out(seg(t, 1 + i * .5, .6)), bw = (tall ? 760 : 660) * u, bx = tall ? cx - bw / 2 : cx + 80 * u, by = (tall ? 1190 : 385) * u + i * (tall ? 150 : 140) * u;
    ctx.save(); ctx.globalAlpha = p; ctx.translate((1 - p) * 120 * u, 0);
    box(ctx, bx, by, bw, 112 * u, 22 * u, '#fff', '#f0d9c4', 3 * u);
    box(ctx, bx + 26 * u, by + 28 * u, 56 * u, 56 * u, 28 * u, C.orange);
    text(ctx, '✓', bx + 54 * u, by + 58 * u, { size: 36 * u, color: '#fff' });
    text(ctx, label, bx + 112 * u, by + 58 * u, { size: 40 * u, align: 'left', max: bw - 140 * u });
    ctx.restore();
  });
  picture(ctx, 'mascot3', tall ? W - 140 * u : cx + 690 * u, (tall ? 1700 : 900) * u - hop(t, 1) * 24 * u, 160 * u, { alpha: seg(t, .8, .4) });
}

// ── 장면 5: 진단 테스트와 분석지 ─────────
function diagnose(ctx, t, W, H, u, tall) {
  background(ctx, W, H, '#f4f2ef');
  const cx = W / 2, move = inOut(seg(t, 3, .8));
  rise(ctx, move < .5 ? '진단 테스트: 틀린 번호만 톡!' : '약한 곳과 공부 순서가 바로', cx, (tall ? 210 : 125) * u, seg(t, .1, .5), { size: (tall ? 58 : 68) * u, max: W * .92, alpha: Math.abs(move - .5) * 2 });
  // 오답 체크 판
  const cell = (tall ? 150 : 140) * u, gap = 18 * u, gw = cell * 5 + gap * 4, gh = cell * .8 * 4 + gap * 3;
  const scale = lerp(1, tall ? .62 : .72, move), gx = lerp(cx, tall ? cx : cx - 520 * u, move), gy = lerp(tall ? 900 * u : 580 * u, tall ? 570 * u : 580 * u, move);
  const taps = { 3: 1, 9: 1.55, 10: 2.1 };
  ctx.save(); ctx.translate(gx, gy); ctx.scale(scale, scale);
  box(ctx, -gw / 2 - 40 * u, -gh / 2 - 40 * u, gw + 80 * u, gh + 80 * u, 30 * u, '#fff', C.line, 3 * u);
  for (let n = 1; n <= 20; n++) {
    const col = (n - 1) % 5, row = Math.floor((n - 1) / 5), x = -gw / 2 + col * (cell + gap), y = -gh / 2 + row * (cell * .8 + gap);
    const hit = taps[n] !== undefined && t >= taps[n], pop = hit ? 1 + Math.sin(seg(t, taps[n], .35) * Math.PI) * .12 : 1;
    const appear = out(seg(t, .2 + n * .025, .3));
    ctx.save(); ctx.translate(x + cell / 2, y + cell * .4); ctx.scale(pop, pop); ctx.globalAlpha = appear;
    box(ctx, -cell / 2, -cell * .4, cell, cell * .8, 22 * u, hit ? '#fdeef1' : '#fff', hit ? C.red : C.line, (hit ? 5 : 3) * u);
    text(ctx, String(n), 0, 3 * u, { size: 46 * u, color: hit ? C.red : C.ink });
    if (hit) text(ctx, '✕', cell * .3, -cell * .2, { size: 34 * u, color: C.red });
    ctx.restore();
    if (taps[n] !== undefined) {
      const ring = seg(t, taps[n] - .05, .5);
      if (ring > 0 && ring < 1) { ctx.beginPath(); ctx.arc(x + cell / 2, y + cell * .4, ring * 110 * u, 0, Math.PI * 2); ctx.strokeStyle = `rgba(210,45,79,${1 - ring})`; ctx.lineWidth = 8 * u; ctx.stroke(); }
    }
  }
  ctx.restore();
  // 분석지
  if (move > 0) {
    const w = (tall ? 900 : 900) * u, h = (tall ? 960 : 800) * u, x = tall ? cx - w / 2 : cx - 120 * u, y = (tall ? 850 : 220) * u;
    ctx.save(); ctx.globalAlpha = move; ctx.translate(tall ? 0 : (1 - move) * 500 * u, tall ? (1 - move) * 500 * u : 0);
    ctx.shadowColor = '#0002'; ctx.shadowBlur = 36 * u; ctx.shadowOffsetY = 14 * u; box(ctx, x, y, w, h, 18 * u, '#fff'); ctx.shadowColor = 'transparent';
    text(ctx, '진단 분석지', x + 56 * u, y + 76 * u, { size: 48 * u, align: 'left' });
    box(ctx, x + w - 250 * u, y + 36 * u, 196 * u, 84 * u, 14 * u, null, C.ink, 3 * u);
    text(ctx, '85점', x + w - 152 * u, y + 80 * u, { size: 46 * u });
    [['생물의 수', 1, C.ink], ['일의 양', 1 / 3, C.red], ['금액 계산', 1, C.ink], ['농도', .67, C.ink]].forEach(([label, rate, color], i) => {
      const by = y + (175 + i * 66) * u;
      text(ctx, label, x + 56 * u, by, { size: 32 * u, weight: 600, align: 'left', color });
      box(ctx, x + 280 * u, by - 13 * u, w - 440 * u, 26 * u, 13 * u, '#ece9e6');
      const k = out(seg(t, 3.7 + i * .12, .8)) * rate;
      if (k > 0) box(ctx, x + 280 * u, by - 13 * u, (w - 440 * u) * k, 26 * u, 13 * u, color);
      text(ctx, Math.round(k * 100) + '%', x + w - 60 * u, by, { size: 30 * u, align: 'right', color });
    });
    const a = back(seg(t, 4.6, .5));
    if (a > 0) {
      ctx.save(); ctx.translate(x + w / 2, y + 472 * u); ctx.scale(a, a);
      box(ctx, -w / 2 + 50 * u, -44 * u, w - 100 * u, 88 * u, 16 * u, '#fdeef1', C.red, 4 * u);
      text(ctx, '가장 약한 부분: 일의 양', 0, 2 * u, { size: 40 * u, color: C.red });
      ctx.restore();
    }
    [['1단계', '기초·약한 단원 먼저'], ['2단계', '대표 유형 다지기'], ['3단계', '어려움 도전']].forEach(([step, label], i) => {
      const p = out(seg(t, 5.1 + i * .25, .4)), sy = y + (556 + i * (tall ? 112 : 76)) * u;
      ctx.save(); ctx.globalAlpha = move * p; ctx.translate((1 - p) * 70 * u, 0);
      box(ctx, x + 56 * u, sy, 130 * u, 58 * u, 29 * u, i ? '#8a827e' : C.pink);
      text(ctx, step, x + 121 * u, sy + 31 * u, { size: 28 * u, color: '#fff' });
      text(ctx, label, x + 214 * u, sy + 31 * u, { size: 34 * u, weight: 600, align: 'left' });
      ctx.restore();
    });
    ctx.restore();
  }
}

// ── 장면 6: 마무리 ───────────────────────
function ending(ctx, t, W, H, u, tall) {
  background(ctx, W, H, C.pink, '#ffffff1c', 72 * u);
  const cx = W / 2, cy = H / 2;
  const p = back(seg(t, .15, .6));
  if (p > 0) {
    ctx.save(); ctx.translate(cx, cy - (tall ? 480 : 300) * u); ctx.scale(p, p);
    box(ctx, -340 * u, -76 * u, 680 * u, 152 * u, 76 * u, '#fff');
    picture(ctx, 'logo', 0, 0, 560 * u);
    ctx.restore();
  }
  if (tall) {
    rise(ctx, '진단하고,', cx, cy - 220 * u, seg(t, .4, .6), { size: 124 * u, color: '#fff' });
    rise(ctx, '약한 곳부터.', cx, cy - 70 * u, seg(t, .7, .6), { size: 124 * u, color: '#fff' });
  } else rise(ctx, '진단하고, 약한 곳부터.', cx, cy - 80 * u, seg(t, .4, .7), { size: 126 * u, color: '#fff' });
  rise(ctx, '안쌤 경시사고력 어드바이저', cx, cy + (tall ? 90 : 75) * u, seg(t, 1.1, .6), { size: (tall ? 62 : 60) * u, color: '#fff', weight: 600 });
  rise(ctx, '교재 · 손글씨 풀이 · 문제은행 · 진단 테스트', cx, cy + (tall ? 185 : 165) * u, seg(t, 1.4, .6), { size: 38 * u, color: '#ffe3ee', weight: 600, max: W * .9 });
  const q = back(seg(t, 1.8, .6));
  if (q > 0) {
    ctx.save(); ctx.translate(cx, cy + (tall ? 340 : 290) * u); ctx.scale(q, q);
    box(ctx, -470 * u, -54 * u, 940 * u, 108 * u, 54 * u, C.ink);
    text(ctx, 'docssam1.github.io/anssaem-geometry-advisor', 0, 2 * u, { size: 38 * u, color: '#fff', max: 880 * u });
    ctx.restore();
  }
  [0, 1, 3, 6, 7].forEach((m, i) => picture(ctx, 'mascot' + m, cx + (i - 2) * (tall ? 190 : 260) * u, H - (tall ? 190 : 110) * u - hop(t, i) * 40 * u, (tall ? 150 : 140) * u, { alpha: seg(t, 1.2 + i * .1, .4) }));
}

// ── 장면 잇기 ────────────────────────────
const SCENES = [[0, hook], [4.4, books], [9.4, board], [14.4, similar], [18.8, diagnose], [25.6, ending]];
function draw(ctx, t, W, H) {
  if (!(W > 0 && H > 0)) return; // 숨겨진 화면(폭 0)에서는 그리지 않는다
  t = clamp(t, 0, DURATION - 1e-3);
  const u = Math.min(W, H) / 1080, tall = H > W;
  let i = SCENES.length - 1;
  while (t < SCENES[i][0]) i--;
  const [start, scene] = SCENES[i], local = t - start, wipe = i ? inOut(seg(local, 0, .5)) : 1;
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  if (wipe < 1) {
    ctx.save(); SCENES[i - 1][1](ctx, start - SCENES[i - 1][0], W, H, u, tall); ctx.restore();
    const edge = wipe * (W + H * .3);
    ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(edge, 0); ctx.lineTo(edge - H * .3, H); ctx.lineTo(0, H); ctx.closePath(); ctx.clip();
    scene(ctx, local, W, H, u, tall); ctx.restore();
    ctx.strokeStyle = C.yellow; ctx.lineWidth = 14 * u; ctx.beginPath(); ctx.moveTo(edge, 0); ctx.lineTo(edge - H * .3, H); ctx.stroke();
  } else scene(ctx, local, W, H, u, tall);
  ctx.restore();
}

// ── 자료 읽기 ────────────────────────────
let ready;
function load(base = '') {
  return ready || (ready = (async () => {
    const fonts = [new FontFace('Promo Sans', `url(${base}fonts/pretendard-var.woff2)`, { weight: '100 900' }), new FontFace('Promo Hand', `url(${base}Gaegu-Regular.ttf)`)];
    await Promise.all(fonts.map(async f => { document.fonts.add(await f.load()); })).catch(() => {});
    const sources = { algebra: 'algebra.png', geometry: 'geometry.png', problem: 'problem.png', logo: 'info_logo.png' };
    for (const i of [0, 1, 3, 6, 7]) if (root.geoMascot) sources['mascot' + i] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(root.geoMascot(i).replace('<svg ', '<svg width="264" height="284" '));
    await Promise.all(Object.entries(sources).map(([key, src]) => new Promise(resolve => {
      const img = new Image();
      img.onload = () => { images[key] = img; resolve(); };
      img.onerror = () => resolve();
      img.src = src.startsWith('data:') ? src : base + src;
    })));
  })());
}

// ── 첫 화면 재생기 ───────────────────────
function player(figure) {
  const canvas = figure.querySelector('canvas'), ctx = canvas.getContext('2d');
  const toggle = figure.querySelector('[data-promo="toggle"]'), replay = figure.querySelector('[data-promo="replay"]'), bar = figure.querySelector('[data-promo="bar"]');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let t = still ? 8 : 0, playing = false, wanted = !still, visible = false, last = 0, frame = 0;
  const paint = () => { draw(ctx, t, canvas.width, canvas.height); bar.style.width = (t / DURATION * 100).toFixed(2) + '%'; };
  function size() {
    const tall = figure.clientWidth < 560, ratio = Math.min(2, devicePixelRatio || 1);
    figure.classList.toggle('tall', tall);
    const w = canvas.clientWidth || figure.clientWidth, h = w * (tall ? 16 / 9 : 9 / 16);
    if (!(w > 0)) return; // 첫 화면이 숨겨져 폭이 0이면 건드리지 않는다
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
    paint();
  }
  function tick(now) {
    if (!playing) return;
    t = (t + Math.min(.1, (now - last) / 1000)) % DURATION; last = now;
    paint();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    const should = wanted && visible && !document.hidden;
    toggle.textContent = wanted ? '❚❚ 일시정지' : '▶ 재생';
    if (should === playing) return;
    playing = should;
    cancelAnimationFrame(frame);
    if (playing) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }
  toggle.onclick = () => { wanted = !wanted; sync(); };
  canvas.onclick = toggle.onclick;
  replay.onclick = () => { t = 0; wanted = true; paint(); sync(); };
  load().then(() => {
    size();
    new ResizeObserver(size).observe(figure);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, { threshold: .35 }).observe(canvas);
    document.addEventListener('visibilitychange', sync);
    sync();
  });
}

root.PROMO = { DURATION, draw, load, player };
if (root.document) for (const figure of document.querySelectorAll('[data-promo-player]')) player(figure);
})(window);
