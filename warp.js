// ============================================================
// THE PORTAL at the end of the walk, and the fall through the wormhole
// ============================================================

const PORTAL = { room: 6, x: 806, y: FLOOR - 54, r: 44 }; // middle of the portal inside its room
const WARP = { suck: .9, open: 5.2, end: 6 };            // seconds
let warpT = -1;                                          // below 0 = not falling
let arrivedAt = 0;                                       // when the pilot dropped into the reading version

// The ring that never moves (painted once with the room)
function paintPortal(g, room) {
  const { x, y, r } = PORTAL;
  shape(g, '#120e22', [[x - 74, FLOOR], [x - 58, FLOOR - 10], [x + 58, FLOOR - 10], [x + 74, FLOOR]]);
  box(g, x - 58, FLOOR - 11, 116, 1, room.edge); box(g, x - 66, FLOOR - 5, 132, 1, '#6ff2e4');
  [[r + 12, '#120e22'], [r + 10, '#8d84ae'], [r + 8, '#4c4570'], [r + 2, '#1c1730']].forEach(([s, c]) => disc(g, x, y, s, c));
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU + .39, cx = x + Math.cos(a) * (r + 8), cy = y + Math.sin(a) * (r + 8);
    disc(g, cx, cy, 8, '#120e22'); disc(g, cx, cy, 6, '#d8d1ee'); disc(g, cx, cy, 4, '#854ce6');
  }
  // cables to the ceiling
  [-30, 0, 30].forEach((d) => { box(g, x + d - 3, 16, 6, y - r - 24 + Math.abs(d) * .3, '#120e22'); box(g, x + d - 2, 16, 1, y - r - 24 + Math.abs(d) * .3, room.edge); });
}

// The swirl, drawn every frame
function drawPortal(g, x, y, s, power, rx) {
  const { r } = PORTAL, cx = x + PORTAL.x, cy = y + PORTAL.y;
  disc(g, cx, cy, r, '#150a33');
  for (let arm = 0; arm < 5; arm++) for (let i = 0; i < 62; i++) {
    const q = i / 62 * r, a = arm / 5 * TAU + i * .085 - s * 2.6, w = 1 + i / 17;
    box(g, cx + Math.cos(a) * q - w / 2, cy + Math.sin(a) * q - w / 2, w, w, i < 14 ? '#ffffff' : i < 28 ? '#9ffaf0' : i < 44 ? '#a87bf3' : '#6b36c8');
  }
  glow(g, cx, cy, 30, '#ffffff', .55 + Math.sin(s * 4) * .15);
  glow(g, cx, cy, 110, '#854ce6', .75 * power + .2);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .39, on = Math.floor(s * 8) % 8 === i; box(g, cx + Math.cos(a) * (r + 8) - 2, cy + Math.sin(a) * (r + 8) - 2, 4, 4, on ? '#ffffff' : '#6ff2e4'); if (on) glow(g, cx + Math.cos(a) * (r + 8), cy + Math.sin(a) * (r + 8), 18, '#6ff2e4', .9); }
  // dust is pulled in
  if (Math.random() < .6) { const a = rnd(0, TAU), d = rnd(70, 110), v = rnd(60, 95); spark(rx + PORTAL.x + Math.cos(a) * d, PORTAL.y + Math.sin(a) * d * .8, -Math.cos(a) * v, -Math.sin(a) * v * .8, d / v * .85, PARTY[Math.floor(rnd(0, 5))], 1); }
  const label = L().portal, half = label.length * 3.6;
  neon(g, label, cx - half, y + 24, 20, '#6ff2e4', power);
}

// The pilot as a picture, so it can be turned and scaled
const poseCache = {};
function pilotPicture(pose) {
  if (!poseCache[pose]) { const c = poseCache[pose] = newCanvas(16, 24); drawPilot(c.getContext('2d'), 1, 1, pose, false, 0); }
  return poseCache[pose];
}
function spinPilot(g, x, y, angle, size, pose) {
  g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); g.rotate(Math.round(angle * 12) / 12); g.scale(size, size);
  g.drawImage(pilotPicture(pose), -8, -12); g.restore();
}
const iconCache = {};
function iconPicture(name, color) {
  const key = name + color;
  if (!iconCache[key]) { const c = iconCache[key] = newCanvas(14, 13), g = c.getContext('2d'); drawIcon(g, name, 2, 2, '#1b1430'); drawIcon(g, name, 1, 1, color); }
  return iconCache[key];
}

// The inside of the wormhole. t = seconds since the fall began
const SHELLS = [['#2c1a55', '#3a1d74'], ['#3a1d74', '#5a2bb0'], ['#5a2bb0', '#854ce6'], ['#7a2f86', '#b94aa0'], ['#1f5f78', '#2c9aa6'], ['#2a1a66', '#4a36b0']];
function drawTunnel(g, w, h, t) {
  const N = 20, SIDES = 14, far = Math.hypot(w, h) * .62, p = t * 5.5 + t * t * .55;
  // the tunnel bends: deep parts swing more than near parts
  const bend = (z) => [w / 2 + Math.sin(t * 1.15 + (1 - z) * 2.2) * (1 - z) * w * .16, h / 2 + Math.cos(t * .9 + (1 - z) * 2.6) * (1 - z) * h * .15];
  const size = (z) => 5 + Math.pow(z, 2.3) * far;
  box(g, 0, 0, w, h, '#150a33');
  for (let k = N; k >= 0; k--) {
    const z = (k + p % 1) / N, id = k - Math.floor(p), z2 = Math.max(0, z - 1 / N), [x1, y1] = bend(z), [x2, y2] = bend(z2), r1 = size(z), r2 = size(z2), pair = SHELLS[((Math.floor(id / 2) % 6) + 6) % 6];
    for (let i = 0; i < SIDES; i++) {
      const tw = t * .9 + id * .16, a = i / SIDES * TAU + tw, b = (i + 1.04) / SIDES * TAU + tw;
      shape(g, pair[(i + id) & 1], [[x1 + Math.cos(a) * r1, y1 + Math.sin(a) * r1], [x1 + Math.cos(b) * r1, y1 + Math.sin(b) * r1], [x2 + Math.cos(b) * r2, y2 + Math.sin(b) * r2], [x2 + Math.cos(a) * r2, y2 + Math.sin(a) * r2]]);
    }
    // deeper means darker
    if (k < N - 1) { g.fillStyle = `rgba(13,6,34,${.05 + .035 * (1 - z)})`; g.beginPath(); g.arc(x1, y1, r1, 0, TAU); g.fill(); }
  }
  // streaks of light rushing past
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 64; i++) {
    const z = (i * .618 + t * (.55 + (i % 5) * .11)) % 1, a = i * 2.399 + t * .5, z2 = Math.max(0, z - .07), [x1, y1] = bend(z), [x2, y2] = bend(z2);
    g.globalAlpha = Math.min(1, z * 1.6);
    line(g, ['#ffffff', '#6ff2e4', '#c4a8ff', '#ffe3b0'][i % 4], [[x1 + Math.cos(a) * size(z) * .93, y1 + Math.sin(a) * size(z) * .93], [x2 + Math.cos(a) * size(z2) * .93, y2 + Math.sin(a) * size(z2) * .93]], 1 + z * 1.6);
  }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const [cx, cy] = bend(0);
  glow(g, cx, cy, 64, '#c4a8ff', .9); glow(g, cx, cy, 24, '#ffffff', 1);
  // pieces of the station fall along
  const names = Object.keys(ICONS);
  g.imageSmoothingEnabled = false;
  for (let i = 0; i < 13; i++) {
    const z = (i * .385 + t * .36) % 1, a = i * 1.9 + t * .7, [x, y] = bend(z), k = .3 + z * z * 5;
    g.save(); g.translate(x + Math.cos(a) * size(z) * .6, y + Math.sin(a) * size(z) * .6); g.rotate(t * (i % 2 ? 1.6 : -1.3) + i); g.scale(k, k);
    g.globalAlpha = Math.min(1, z * 4); g.drawImage(iconPicture(names[i % names.length], PARTY[i % 4]), -7, -6); g.restore();
  }
  g.globalAlpha = 1;
}

function drawWarp() {
  const t = warpT, px = PORTAL.x + ROOMS[6].start - Math.round(camX), py = oy + PORTAL.y;
  if (t < WARP.suck) {
    // sucked into the middle of the portal, then darkness opens from there
    const k = t / WARP.suck, e = Math.min(1, k * 1.5);
    drawGame();
    const x0 = pilot.x + 7 - Math.round(camX), y0 = oy + FLOOR - 11, a = e * e * 9;
    if (e < 1) spinPilot(ctx, x0 + (px - x0) * e + Math.sin(a) * 26 * (1 - e), y0 + (py - y0) * e - Math.sin(e * Math.PI) * 16, a, 1 - e * .85, 'walk1');
    glow(ctx, px, py, 110, '#9ffaf0', k);
    if (k > .55) { const q = (k - .55) / .45; disc(ctx, px, py, q * q * Math.hypot(W, H), '#150a33'); disc(ctx, px, py, 4 + (1 - q) * 14, '#ffffff'); }
    return;
  }
  const f = t - WARP.suck, len = WARP.open - WARP.suck, k = Math.min(1, f / len);
  drawTunnel(ctx, W, H, f);
  // the pilot tumbles, big at first, then deeper and deeper
  const big = Math.min(W, H) / 200, s = (f < .5 ? .4 + f * 6 : 3.4 - k * k * 2.9) * big, r = (1 - k) * Math.min(W, H) * .16;
  const x = W / 2 + Math.sin(f * 2.1) * r, y = H / 2 + Math.cos(f * 1.7) * r * .8;
  glow(ctx, x, y, 70, '#6ff2e4', .4);
  for (let n = 3; n > 0; n--) { ctx.globalAlpha = .13 * (4 - n); spinPilot(ctx, x + Math.sin((f - n * .06) * 2.1) * 4, y + n * 5 * big, f * 2.3 - n * .16, s, 'walk1'); }
  ctx.globalAlpha = 1;
  spinPilot(ctx, x, y, f * 2.3, s, Math.floor(f * 9) % 2 ? 'walk1' : 'walk2');
  const da = f * 2.9; ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(x + Math.cos(da) * 30 * s / 2, y + Math.sin(da) * 24 * s / 2); ctx.rotate(-f * 3); ctx.scale(s * .8, s * .8); drawDrone(ctx, -4, -3, false, f); ctx.restore();
  // fade in from the dark, and out into the violet of the reading version
  if (f < .35) { ctx.globalAlpha = 1 - f / .35; box(ctx, 0, 0, W, H, '#150a33'); ctx.globalAlpha = 1; }
  if (t > WARP.open - .15) { const q = Math.min(1, (t - WARP.open + .15) / (WARP.end - WARP.open)), R = q * q * Math.hypot(W, H); disc(ctx, W / 2, H / 2, R * 1.12, '#c4a8ff'); disc(ctx, W / 2, H / 2, R, '#854ce6'); }
}

let whoosh = null;
function startWarp() {
  if (warpT >= 0) return;
  if (calm) return finishWarp(); // less motion: go straight to the page
  warpT = 0; near = null; showCard();
  $('caption').classList.remove('on');
  document.body.classList.add('warping');
  input.left = input.right = false; input.hold = 0; input.wheel = 0;
  if (audio && save.sound) {
    const o = audio.createOscillator(), f = audio.createBiquadFilter(), v = audio.createGain(), n = audio.currentTime;
    o.type = 'sawtooth'; f.type = 'lowpass'; f.Q.value = 7;
    o.frequency.setValueAtTime(240, n); o.frequency.exponentialRampToValueAtTime(46, n + WARP.open); o.frequency.exponentialRampToValueAtTime(190, n + WARP.end);
    f.frequency.setValueAtTime(300, n); f.frequency.linearRampToValueAtTime(1500, n + 1.4); f.frequency.linearRampToValueAtTime(260, n + WARP.end);
    v.gain.setValueAtTime(.0001, n); v.gain.exponentialRampToValueAtTime(.06, n + .7); v.gain.exponentialRampToValueAtTime(.0001, n + WARP.end);
    o.connect(f).connect(v).connect(audio.destination); o.start(); o.stop(n + WARP.end); whoosh = o;
  }
}
function finishWarp() {
  warpT = -1;
  if (whoosh) { try { whoosh.stop(); } catch (e) { /* already stopped */ } whoosh = null; }
  document.body.classList.remove('warping');
  // when the visitor comes back, the pilot stands in front of the portal
  pilot.x = ROOMS[6].start + PORTAL.x - 120; pilot.vx = 0; pilot.left = true; drone.x = pilot.x + 26;
  arrivedAt = performance.now();
  showReader(true);
  chord(330);
}

// In the reading version: the pilot drops out of a closing portal and lands in the hero
function drawArrival(g, w, h, now) {
  if (!arrivedAt) return;
  const t = calm ? 9 : (now - arrivedAt) / 1000 - .25, wide = w > 270, x = w * (wide ? .53 : .87), top = wide ? 34 : 24,
    ground = Math.round(Math.min(h - 12, (innerHeight * (wide ? 1 : .74) - 66) / 3 - (wide ? 14 : 0))); // always inside the first screen
  if (t < 0) return;
  const open = Math.max(0, t < .3 ? t / .3 : 1 - (t - 1) / .4);
  if (open > 0 && open <= 1 && t < 1.4) for (let a = 0; a < 5; a++) for (let i = 0; i < 26; i++) { const an = a / 5 * TAU + i * .16 - t * 7, q = i * .9 * open; box(g, x + Math.cos(an) * q, top + Math.sin(an) * q * .5, 2, 2, i < 8 ? '#fff' : i < 17 ? '#9ffaf0' : '#2c1a55'); }
  // a small floating platform catches him
  const pw = Math.round(Math.min(1, t * 2) * 17);
  box(g, x - pw, ground, pw * 2, 4, '#1b1430'); box(g, x - pw, ground, pw * 2, 1, '#6ff2e4'); box(g, x - pw + 5, ground + 4, Math.max(0, pw * 2 - 10), 2, '#2b2446'); for (let i = 0; i < 3; i++) box(g, x - 9 + i * 8, ground + 6, 2, 2 + Math.floor(t * 12 + i) % 3, '#ffe3b0');
  const fall = Math.max(0, t - .35), land = Math.sqrt((ground - top - 12) / 190);
  if (fall <= 0) return;
  if (fall < land) { spinPilot(g, x, top + 190 * fall * fall, fall / land * TAU * 2, 1, Math.floor(fall * 14) % 2 ? 'walk1' : 'walk2'); return; }
  const after = fall - land, hop = after < .5 ? Math.abs(Math.sin(after / .5 * Math.PI)) * 9 : 0;
  if (after < .8) for (let i = 0; i < 12; i++) { const d = (i - 5.5) * after * 13; g.globalAlpha = 1 - after / .8; box(g, x + d, ground - 2 - Math.sin(after * 3.6) * (4 + i % 4 * 3), 2, 2, i % 2 ? '#e6d8ff' : '#6ff2e4'); }
  g.globalAlpha = 1;
  drawPilot(g, Math.round(x - 7), Math.round(ground - 21 - hop), 'stand', false, t);
  const back = Math.min(1, after / 1.2); drawDrone(g, Math.round(x - 24), Math.round(top + (ground - 44 - top) * back + Math.sin(t * 2.6) * 3), false, t);
}
