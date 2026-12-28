// ============================================================
// STATION G-07: walk left and right, and the station wakes up
// ============================================================

// Every stop on the walk. room = index in ROOMS, x = position inside that room
const THINGS = [
  { id: 'grafika', room: 1, x: 176, w: 24, look: 'pedestal', icon: 'pen', style: 'holo' },
  { id: 'andika', room: 1, x: 500, w: 24, look: 'pedestal', icon: 'banner', style: 'holo' },
  { id: 'hacktiv8', room: 2, x: 262, w: 24, look: 'pedestal', icon: 'code', style: 'term' },
  { id: 'certs', room: 2, x: 500, w: 24, look: 'pedestal', icon: 'medal', style: 'term' },
  { id: 'unpam', room: 2, x: 676, w: 24, look: 'pedestal', icon: 'cap', style: 'term' },
  { id: 'about', room: 6, x: 178, w: 24, look: 'pedestal', style: 'holo' },
  { id: 'contact', room: 6, x: 494, w: 24, look: 'pedestal', icon: 'mail', style: 'holo' }
];
SKILLS.forEach((s, i) => THINGS.push({ id: 'skill' + i, room: 3, x: 92 + i * 160, w: 16, look: 'star', style: 'stars', n: i }));
PROJECTS.forEach((p, i) => THINGS.push({ id: p.id, room: 4, x: 118 + i * 262, w: 40, look: 'reactor', style: 'crt', n: i }));
const CRATE_COLORS = [['#b08af5', '#7a50cc'], ['#d9694f', '#a4452f'], ['#5f8fe0', '#3d63ad'], ['#e0a845', '#a87625'], ['#58b39a', '#357d69']];
JOBS.map((j, i) => ({ id: 'job' + i, icon: 'person', job: j })).concat(MISSIONS).forEach((m, i) => THINGS.push({ id: m.id, room: 5, x: 118 + i * 236, w: 50, look: 'crate', icon: m.icon, job: m.job, style: 'cargo', color: CRATE_COLORS[i % 5][0], shade: CRATE_COLORS[i % 5][1] }));

// Where each room starts in the world
let total = 0;
ROOMS.forEach((r) => { r.start = total; total += r.w; });
THINGS.forEach((t) => { t.wx = ROOMS[t.room].start + t.x; t.mid = t.wx + t.w / 2; t.glow = 0; });
THINGS.sort((a, b) => a.wx - b.wx);

const $ = (id) => document.getElementById(id);
const canvas = $('game'), ctx = canvas.getContext('2d'), card = $('card');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(pointer: coarse)').matches;

// ---------- Saved progress ----------
let save = { lang: 'en', sound: true, front: 0, x: 150 };
try { save = Object.assign(save, JSON.parse(localStorage.getItem('g07walk') || '{}')); } catch (e) { /* storage is blocked, walk without saving */ }
function store() { try { save.x = pilot.x; save.front = front; localStorage.setItem('g07walk', JSON.stringify(save)); } catch (e) { /* ignore */ } }
const L = () => TEXT[save.lang];
const tr = (v) => (typeof v === 'string' ? v : v[save.lang]);

// ---------- Sound ----------
let audio = null, hum = null;
function beep(freq, len, type, loud) {
  if (!save.sound || !audio) return;
  const o = audio.createOscillator(), v = audio.createGain();
  o.type = type || 'triangle'; o.frequency.value = freq;
  v.gain.setValueAtTime(loud || .05, audio.currentTime);
  v.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + len);
  o.connect(v).connect(audio.destination);
  o.start(); o.stop(audio.currentTime + len);
}
const chord = (root) => [1, 1.25, 1.5, 2].forEach((k, i) => setTimeout(() => beep(root * k, .7), i * 90));
const ROOTS = [110, 131, 147, 165, 98, 123, 147];
function startAudio() {
  try {
    audio = audio || new AudioContext();
    if (hum) return;
    // a quiet pad under everything; its note changes with the room
    const f = audio.createBiquadFilter(), v = audio.createGain();
    f.type = 'lowpass'; f.frequency.value = 320; v.gain.value = save.sound ? .03 : 0;
    hum = { v, os: [1, 1.503, 2.01].map((k) => { const o = audio.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 110 * k; o.connect(f); o.start(); return { o, k }; }) };
    f.connect(v).connect(audio.destination);
  } catch (e) { audio = null; }
}

// ---------- State ----------
const pilot = { x: save.x, vx: 0, left: false, walk: 0 };
const drone = { x: save.x - 20, y: 120 };
const input = { left: false, right: false, hold: 0, wheel: 0 };
const door = ROOMS.map(() => 0);
let playing = false, roomArt = [], thumbs = {}, logos = {}, face = null;
let W = 0, H = 0, S = 1, dpr = 1, oy = 0, camX = 0, time = 0, front = save.front || 0;
let near = null, lastRoom = -1, travel = null, plates = [], shutter = front > ROOMS[6].start ? 1 : 0, lastStep = 0, party = 0, toldPortal = false;

function resize() {
  dpr = devicePixelRatio || 1;
  const w = innerWidth * dpr, h = innerHeight * dpr, tall = playing ? 212 : 300, wide = playing ? 190 : 262;
  S = Math.max(1, Math.floor(Math.min(h / tall, w / wide)));
  W = Math.ceil(w / S); H = Math.ceil(h / S);
  canvas.width = W; canvas.height = H;
  canvas.style.width = W * S / dpr + 'px'; canvas.style.height = H * S / dpr + 'px';
  // the station sits low, so the cards have the space above it
  oy = Math.max(H - ROOM_H, H - ROOM_H - Math.round((touch ? 84 : 0) * dpr / S));
}
const roomAt = (x) => { let i = 0; while (i < ROOMS.length - 1 && x >= ROOMS[i + 1].start) i++; return i; };

let captionTimer = 0;
function say(text) {
  if (!text) return;
  $('caption').textContent = text; $('caption').classList.add('on');
  clearTimeout(captionTimer);
  captionTimer = setTimeout(() => $('caption').classList.remove('on'), 2400 + text.length * 40);
}

// ---------- One step (60 per second) ----------
function step() {
  let go = (input.right ? 1 : 0) - (input.left ? 1 : 0) || input.hold;
  if (!go && Math.abs(input.wheel) > .15) go = Math.max(-1.3, Math.min(1.3, input.wheel));
  input.wheel *= .93;
  if (go) travel = null;
  let speed = 1.75;
  if (travel !== null) { const d = travel - pilot.x; if (Math.abs(d) < 8) travel = null; else { go = Math.sign(d); speed = Math.min(26, 2 + Math.abs(d) * .05); } }
  pilot.vx += (go * speed - pilot.vx) * .14;
  if (go) pilot.left = go < 0;
  pilot.x = Math.max(20, Math.min(total - 40, pilot.x + pilot.vx));
  const mid = pilot.x + 7, toPortal = ROOMS[6].start + PORTAL.x - mid;
  // the portal pulls a little, then takes the pilot
  if (toPortal < 270 && !toldPortal) { toldPortal = true; say(L().portalSay); }
  if (toPortal < 60 && pilot.vx > .2) pilot.x += (60 - toPortal) * .03;
  if (toPortal < 12) return startWarp();
  pilot.walk = Math.abs(pilot.vx) > .25 ? pilot.walk + Math.min(.32, Math.abs(pilot.vx) * .085) : 0;

  // floor plates light up under the boots
  const plate = Math.floor(mid / 16);
  if (plate !== lastStep) { lastStep = plate; plates.push({ x: plate * 16, life: 1 }); beep(70 + (plate % 2) * 14, .05, 'square', .012); }
  plates.forEach((p) => { p.life -= .012; });
  plates = plates.filter((p) => p.life > 0);

  // the light travels ahead of the pilot
  const aim = mid + 150;
  if (aim > front) front += Math.min(26, (aim - front) * .07);
  drone.x += (pilot.x + (pilot.left ? 26 : -22) - drone.x) * .06;
  drone.y += (FLOOR - 46 + Math.sin(time * 2.2) * 5 - drone.y) * .08;
  if (Math.abs(pilot.vx) > .5 && Math.random() < .4) spark(drone.x + 4, drone.y + 6, rnd(-4, 4), rnd(4, 12), .8, '#c4a8ff', 1);

  ROOMS.forEach((r, i) => { const open = Math.abs(mid - (r.start + r.w)) < 60; door[i] += ((open ? 1 : 0) - door[i]) * .14; });
  const here = roomAt(mid);
  if (here !== lastRoom) {
    if (lastRoom >= 0) { say(L().say[here]); chord(ROOTS[here] * 2); for (let i = 0; i < 26; i++) spark(ROOMS[Math.max(here, lastRoom)].start + rnd(-6, 6), rnd(90, FLOOR), rnd(-50, 50), rnd(-20, 6), rnd(.5, 1.2), ROOMS[here].light, 2); }
    lastRoom = here; hud();
    if (hum) hum.os.forEach((n) => n.o.frequency.setTargetAtTime(ROOTS[here] * n.k, audio.currentTime, .8));
    store();
  }
  if (here === 6) shutter = Math.min(1, shutter + .012);

  // the closest stop wakes up
  let best = null, dist = REACH;
  THINGS.forEach((t) => {
    const d = Math.abs(t.mid - mid);
    if (d < dist) { best = t; dist = d; }
    const want = d < REACH ? 1 : t.seen ? (t.look === 'crate' ? 0 : .45) : 0;
    t.glow += (want - t.glow) * .07;
  });
  if (travel !== null && Math.abs(pilot.vx) > 5) best = null;
  if (best !== near) { near = best; showCard(); }
  if (near && near.id === 'contact' && !calm && (party += 1) % 34 === 0) firework(near.mid + rnd(-150, 150), rnd(36, 100));
  if (!calm) moveBits(1 / 60);
}

// ---------- Drawing ----------
function drawTitle() {
  const t = calm ? 0 : time, small = W < 340;
  drawSpace(ctx, W, H, 0, t, W * (small ? .72 : .66), H * (small ? .2 : .42));
  const lit = [1, 2, 4, 5, 6].map((i) => front > ROOMS[i].start + 200);
  if (!small) drawTraffic(ctx, W, H * .02, 0, t * .7);
  drawOutside(ctx, Math.round(small ? W / 2 - 137 : W - 300), Math.round(H * (small ? .28 : .44) + Math.sin(t * .7) * 3), lit, t);
}

function drawGame() {
  const t = calm ? 1 : time, mid = pilot.x + 7;
  const look = Math.max(-40, Math.min(total + 40 - W, mid - W / 2 + pilot.vx * 7));
  camX += (look - camX) * (Math.abs(look - camX) > W ? 1 : .16);
  const cam = Math.round(camX);
  // the planet drifts in from the right and fills the window of the last room
  drawSpace(ctx, W, H, cam, t, W / 2 + (ROOMS[6].start + 260 - W / 2 - cam) * .1 + 20, oy + 74);
  const first = roomAt(cam), last = roomAt(cam + W);
  drawTraffic(ctx, W, oy, cam, t);

  for (let i = first; i <= last; i++) ctx.drawImage(roomArt[i], ROOMS[i].start - cam, oy);
  if (last === 6 && shutter < 1) {
    const h = 114 * (1 - shutter), x = ROOMS[6].start - cam;
    box(ctx, x + 72, oy + 22, 557, h, '#2b2160'); for (let y = 0; y < h; y += 9) box(ctx, x + 72, oy + 22 + y, 557, 1, '#6a55b3'); box(ctx, x + 72, oy + 20 + h, 557, 3, '#ffcf6b');
  }
  // lamps switch on one by one as the light arrives
  for (let i = first; i <= last; i++) {
    const r = ROOMS[i];
    if (i !== 3) for (let q = 80; q < r.w; q += 160) {
      const x = r.start + q - cam, p = Math.max(0, Math.min(1, (front - r.start - q) / 50)), f = p > 0 && p < 1 ? (Math.sin(t * 50) > 0 ? 1 : .2) : p;
      box(ctx, x - 18, oy + 15, 36, 4, '#120e22'); box(ctx, x - 15, oy + 17, 30, 2, f > .5 ? '#fff6dc' : '#4a4172');
      if (f > 0) {
        ctx.globalCompositeOperation = 'lighter';
        [[34, .05], [60, .045]].forEach(([half, a]) => shape(ctx, `rgba(255,232,190,${a * f})`, [[x - 14, oy + 19], [x + 14, oy + 19], [x + half, oy + FLOOR], [x - half, oy + FLOOR]]));
        ctx.globalCompositeOperation = 'source-over';
      }
    }
    LIVE[i](ctx, r.start - cam, oy, Math.max(0, Math.min(1, (front - r.start - 60) / 120)), t, r.start, W);
  }

  THINGS.forEach((o) => {
    const x = o.wx - cam, y = oy + FLOOR;
    if (x < -120 || x > W + 120) return;
    if (o.look === 'reactor') {
      drawReactor(ctx, x, y, o.glow, t);
      // small wall screen next to each engine
      box(ctx, x + 52, oy + 62, 70, 36, '#120e22'); box(ctx, x + 52, oy + 62, 70, 1, '#b85a92');
      if (o.glow > .1 && thumbs[o.id]) { ctx.globalAlpha = Math.min(1, o.glow * 2); ctx.drawImage(thumbs[o.id], x + 54, oy + 64); ctx.globalAlpha = 1; box(ctx, x + 54, oy + 64 + (t * 14) % 32, 66, 1, '#ffffff44'); }
    }
    if (o.look === 'crate') drawCrate(ctx, x, y, o.color, o.shade, o.glow, t);
    if (o.look === 'pedestal') {
      const c = Math.round(x + 12), e = o.glow;
      if (e > .02) { shape(ctx, `rgba(111,242,228,${.2 * e})`, [[c - 6, y - 16], [c + 6, y - 16], [c + 26, y - 66], [c - 26, y - 66]]); glow(ctx, c, y - 34, 40, '#6ff2e4', e * .6); }
      if (Math.random() < e * .25) spark(o.mid + rnd(-8, 8), FLOOR - 18, 0, rnd(-34, -16), 1, '#6ff2e4', 1);
    }
    if (logos[o.id]) drawLogo(ctx, logos[o.id], Math.round(x + o.w / 2), Math.round(y - (o.look === 'crate' ? 41 + o.glow * 14 : 25) + Math.sin(t * 2.4 + o.wx) * 2), near === o, o.glow);
    else if (o.icon) {
      const lift = o.look === 'crate' ? 44 + o.glow * 16 : 36, bob = Math.round(Math.sin(t * 2.4 + o.wx) * 2), ix = Math.round(x + o.w / 2 - 6), iy = Math.round(y - lift + bob);
      drawIcon(ctx, o.icon, ix + 1, iy + 1, '#0b0913'); drawIcon(ctx, o.icon, ix, iy, near === o ? '#ffffff' : '#6ff2e4');
    }
    if (o.id === 'about' && face) {
      // the portrait flickers like a bad transmission
      const e = Math.max(.25, o.glow), top = y - 78;
      for (let j = 0; j < face.height; j++) { const slip = Math.sin(t * 3 + j * .15) > .97 ? 3 : Math.sin(t * 9 + j) > .985 ? -2 : 0; ctx.globalAlpha = e * (j % 2 ? .95 : .7); ctx.drawImage(face, 0, j, face.width, 1, Math.round(x + 12 - face.width / 2 + slip), top + j, face.width, 1); }
      ctx.globalAlpha = 1;
    }
  });

  // walls and doors between the rooms
  for (let i = 0; i < ROOMS.length; i++) {
    const x = ROOMS[i].start + ROOMS[i].w - cam, end = i === ROOMS.length - 1;
    if (x < -20 || x > W + 20) continue;
    box(ctx, x - 8, oy, 16, end ? FLOOR + 44 : 112, '#120e22'); box(ctx, x - 8, oy + 16, 1, 96, '#8d84ae'); box(ctx, x + 7, oy + 16, 1, 96, '#3d3560');
    if (end) continue;
    const c = ROOMS[i + 1].light;
    box(ctx, x - 11, oy + 106, 22, 7, '#8d84ae'); box(ctx, x - 11, oy + 106, 22, 1, '#fff');
    for (let k = 0; k < 4; k++) box(ctx, x - 2, oy + 30 + k * 18, 4, 10, Math.floor(t * 5) % 4 === k ? c : '#2b2446');
    glow(ctx, x, oy + 68, 34, c, .5);
    const h = 59 * (1 - door[i]);
    box(ctx, x - 4, oy + 113, 8, h, '#b0a5d2'); box(ctx, x - 4, oy + 113, 2, h, '#f0ecff'); if (h > 8) box(ctx, x - 4, oy + 109 + h, 8, 4, c);
  }

  plates.forEach((p) => { const c = ROOMS[roomAt(p.x)].light; ctx.globalAlpha = p.life; box(ctx, p.x + 1 - cam, oy + FLOOR, 14, 2, c); ctx.globalAlpha = 1; glow(ctx, p.x + 8 - cam, oy + FLOOR, 18, c, p.life * .5); });

  // the dark in front of the light
  const edge = Math.round(front - cam);
  if (edge < W && !(first === 3 && last === 3)) {
    const shade = (x, w, a) => { for (let i = first; i <= last; i++) { if (i === 3) continue; const l = Math.max(x, ROOMS[i].start - cam), r = Math.min(x + w, ROOMS[i].start + ROOMS[i].w - cam); if (r > l) { ctx.fillStyle = `rgba(6,4,12,${a})`; ctx.fillRect(l, oy, r - l, ROOM_H); } } };
    for (let k = 0; k < 8; k++) shade(edge + k * 9, 9, .1 + k * .1);
    shade(edge + 72, W, .9);
    for (let k = 0; k < 4; k++) glow(ctx, edge + rnd(0, 20), oy + rnd(20, 170), 14, '#ffe3b0', .25);
  }

  drawBits(ctx, cam, oy);
  const px = Math.round(pilot.x) - cam, py = oy + FLOOR - 21;
  if (Math.abs(pilot.vx) > 4) for (let k = 1; k < 5; k++) { ctx.globalAlpha = .3 - k * .06; drawPilot(ctx, Math.round(px - pilot.vx * k * 1.6), py, 'walk1', pilot.left, t); ctx.globalAlpha = 1; }
  // drone with its lamp
  const dx = Math.round(drone.x) - cam, dy = Math.round(drone.y) + oy, dir = pilot.left ? -1 : 1;
  ctx.globalCompositeOperation = 'lighter';
  shape(ctx, 'rgba(196,168,255,.13)', [[dx + 4, dy + 5], [dx + 4 + dir * 86, oy + FLOOR - 26], [dx + 4 + dir * 72, oy + FLOOR], [dx + 4 + dir * 14, oy + FLOOR]]);
  ctx.globalCompositeOperation = 'source-over';
  box(ctx, px + 2, oy + FLOOR, 10, 1, '#0b0913');
  if (warpT < 0) drawPilot(ctx, px, py, pilot.walk ? ['walk1', 'stand', 'walk2', 'stand'][Math.floor(pilot.walk) % 4] : 'stand', pilot.left, t);
  drawDrone(ctx, dx, dy, pilot.left, t); glow(ctx, dx + 4, dy + 3, 16, '#c4a8ff', .6);

  // shiny floor: the picture above it, upside down
  ctx.save(); ctx.globalAlpha = .34; ctx.translate(0, (oy + FLOOR) * 2 + 3); ctx.scale(1, -1);
  ctx.drawImage(canvas, 0, oy + FLOOR - 26, W, 26, 0, oy + FLOOR - 26, W, 26);
  ctx.restore();
  drawFront(ctx, W, oy, cam, total, t);
  placeCard(cam);
}

let before = performance.now(), rest = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.1, (now - before) / 1000);
  before = now;
  if (document.body.classList.contains('reading')) return;
  time += dt;
  if (!playing) return drawTitle();
  if (warpT >= 0) {
    warpT += dt;
    if (warpT >= WARP.end) finishWarp(); else drawWarp();
    return;
  }
  rest += dt;
  while (rest >= 1 / 60 && warpT < 0) { step(); rest -= 1 / 60; }
  if (!document.body.classList.contains('reading')) drawGame();
}

// ---------- Information cards ----------
const words = (text) => { let n = 0; return text.split(' ').map((w) => `<span style="--i:${n++}">${w}</span>`).join(' '); };
function cardHtml(t) {
  if (t.look === 'reactor') {
    const p = PROJECTS[t.n];
    return `${shot(p)}<div class="in"><h2>${p.title}</h2><p class="sub">${tr(p.date)}</p><p>${tr(p.text)}</p>${tags(p.tech)}${p.url ? out(p.url, tr(p.link), 'main') : ''}</div>`;
  }
  if (t.look === 'star') return `<div class="in"><h2>${tr(SKILLS[t.n].name)}</h2><ul>${SKILLS[t.n].items.map((s, i) => `<li style="--i:${i}">${s}</li>`).join('')}</ul></div>`;
  if (t.id === 'certs') return `<div class="in"><h2>${L().certs}</h2><p class="sub">${L().certNote}</p>${certList()}</div>`;
  if (t.id === 'about') return `<div class="in"><h2>${L().about}</h2><p class="sub">${tr(PROFILE.role)}</p><p>${words(tr(PROFILE.about))}</p></div>`;
  if (t.id === 'contact') return `<div class="in"><h2>${L().endT}</h2><p>${L().endD}</p>${mailRow()}<div class="row">${linkRow()}</div><button type="button" class="quiet" data-restart>${L().restart}</button></div>`;
  if (t.look === 'crate' && !t.job) { const m = MISSIONS.find((q) => q.id === t.id); return `${m.logo ? mark(m) : ''}<div class="in"><h2>${m.title}</h2><p class="sub">${tr(m.role)}, ${tr(m.date)}</p><p>${tr(m.text)}</p>${tags(m.tech)}</div>`; }
  const s = t.job || STORY[t.id];
  return `${s.logo ? mark(s) : ''}<div class="in"><h2>${s.title}</h2><p class="sub">${tr(s.sub)}</p><p>${words(tr(s.text))}</p></div>`;
}
let shown = null;
function showCard() {
  if (near === shown) return;
  shown = near;
  card.hidden = !near;
  if (!near) return;
  if (!near.seen) { near.seen = true; chord(ROOTS[near.room] * 4); for (let i = 0; i < 22; i++) spark(near.mid, FLOOR - 40, rnd(-60, 60), rnd(-80, -10), rnd(.5, 1.2), ROOMS[near.room].light, i % 3 ? 1 : 2, 60); }
  card.className = near.style;
  card.innerHTML = `<div class="sheet">${cardHtml(near)}</div>`;
  card.style.setProperty('--glow', near.color || ROOMS[near.room].light);
  paintPosters(card);
}
function placeCard(cam) {
  if (!shown) return;
  const k = S / dpr, w = card.offsetWidth, h = card.offsetHeight, up = shown.id === 'about' ? 86 : shown.look === 'star' ? 30 : logos[shown.id] ? (shown.look === 'crate' ? 62 : 32) + logos[shown.id].height : 74;
  const bottom = Math.min((oy + FLOOR - up) * k, innerHeight - 20), top = Math.max(innerWidth <= 640 ? 112 : 64, bottom - h);
  const x = Math.max(10, Math.min(innerWidth - w - 10, (shown.mid - cam) * k - w / 2));
  card.style.transform = `translate(${Math.round(x)}px, ${Math.round(top)}px)`;
}

// ---------- Text on screen ----------
function hud() {
  const here = Math.max(0, lastRoom);
  $('room').textContent = L().rooms[here];
  $('map').setAttribute('aria-label', L().map);
  $('map').innerHTML = ROOMS.map((r, i) => `<button type="button" data-room="${i}" aria-label="${L().rooms[i]}" title="${L().rooms[i]}" class="${i === here ? 'here' : front > r.start + 60 ? 'lit' : ''}"><i style="--c:${r.light}"></i></button>`).join('');
}
function applyLang() {
  document.documentElement.lang = save.lang;
  document.querySelectorAll('[data-t]').forEach((n) => { n.textContent = L()[n.dataset.t]; });
  $('startRole').textContent = tr(PROFILE.role);
  $('btnPlay').textContent = front > 700 ? L().resume : L().play;
  $('btnLang').textContent = save.lang === 'en' ? 'Indonesia' : 'English';
  $('btnSound').textContent = save.sound ? L().soundOn : L().soundOff;
  $('padL').setAttribute('aria-label', L().left); $('padR').setAttribute('aria-label', L().right);
  hud(); shown = null; showCard(); renderReader();
}
function switchLang() { save.lang = save.lang === 'en' ? 'id' : 'en'; store(); applyLang(); }

function showReader(on) {
  store();
  $('reader').hidden = !on;
  document.body.classList.toggle('reading', on);
  scrollTo(0, 0);
  if (hum) hum.v.gain.value = save.sound && !on ? .03 : 0;
  input.left = input.right = false; input.hold = 0;
  if (on) renderReader(); else { resize(); if (playing) canvas.focus(); }
}

document.addEventListener('click', (e) => {
  const hit = (q) => e.target.closest(q);
  const copy = hit('[data-copy]');
  if (copy) navigator.clipboard.writeText(PROFILE.email).then(() => { copy.textContent = L().copied; }).catch(() => {
    const range = document.createRange(); range.selectNode(copy.previousElementSibling); getSelection().removeAllRanges(); getSelection().addRange(range);
  });
  if (hit('[data-game]')) showReader(false);
  if (hit('[data-lang]')) switchLang();
  if (hit('[data-restart]')) { travel = 150; canvas.focus(); }
  if (hit('[data-room]')) { const i = +hit('[data-room]').dataset.room; travel = i ? ROOMS[i].start + 40 : 150; canvas.focus(); }
});

// ---------- Controls ----------
const KEYS = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
addEventListener('keydown', (e) => {
  if (warpT > .6 && (e.key === 'Escape' || e.key === 'Enter') && e.target.id !== 'btnSkip') return finishWarp();
  if (!playing || warpT >= 0 || document.body.classList.contains('reading') || !KEYS[e.key]) return;
  input[KEYS[e.key]] = true; e.preventDefault();
});
addEventListener('keyup', (e) => { if (KEYS[e.key]) input[KEYS[e.key]] = false; });
addEventListener('blur', () => { input.left = input.right = false; input.hold = 0; });
$('stage').addEventListener('wheel', (e) => { if (playing) { input.wheel = Math.max(-3, Math.min(3, input.wheel + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * .012)); e.preventDefault(); } }, { passive: false });
const holdTo = (e) => { const d = e.clientX - (pilot.x + 7 - camX) * S / dpr; input.hold = Math.abs(d) < 12 ? 0 : Math.sign(d); };
canvas.onpointerdown = (e) => { if (playing && warpT < 0) { canvas.setPointerCapture(e.pointerId); holdTo(e); } };
canvas.onpointermove = (e) => { if (input.hold && e.buttons) holdTo(e); };
canvas.onpointerup = canvas.onpointercancel = () => { input.hold = 0; };
[['padL', 'left'], ['padR', 'right']].forEach(([id, k]) => {
  $(id).onpointerdown = (e) => { e.preventDefault(); $(id).setPointerCapture(e.pointerId); input[k] = true; };
  $(id).onpointerup = $(id).onpointercancel = () => { input[k] = false; };
});
$('stage').oncontextmenu = (e) => { if (e.target.closest('#pad, #game')) e.preventDefault(); };
$('btnLang').onclick = () => { switchLang(); if (playing) canvas.focus(); };
$('btnSound').onclick = () => { save.sound = !save.sound; store(); $('btnSound').textContent = save.sound ? L().soundOn : L().soundOff; if (hum) hum.v.gain.value = save.sound ? .03 : 0; beep(440, .2); if (playing) canvas.focus(); };
$('btnRead').onclick = $('btnRead2').onclick = () => { arrivedAt = 0; showReader(true); };
$('btnSkip').onclick = finishWarp;
$('btnPlay').onclick = () => {
  playing = true;
  document.body.classList.remove('title');
  startAudio(); chord(220);
  resize(); camX = pilot.x - W / 2; lastRoom = roomAt(pilot.x + 7); hud(); canvas.focus();
  say(touch ? L().hintTouch : L().hint);
};
addEventListener('resize', resize);
addEventListener('pagehide', store);

// ---------- Start ----------
function loadPictures() {
  PROJECTS.forEach((p) => {
    const c = thumbs[p.id] = newCanvas(66, 32), g = c.getContext('2d');
    if (!p.img) { box(g, 0, 0, 66, 32, '#3a1d74'); drawIcon(g, 'list', 27, 10, '#ffe3b0'); return; }
    const im = new Image(); im.onload = () => g.drawImage(im, 0, 0, im.width, im.width * 32 / 66, 0, 0, 66, 32); im.src = p.img;
  });
  // company logos, scaled down to small signs for the walk
  THINGS.forEach((t) => {
    const from = t.job || MISSIONS.find((m) => m.id === t.id) || STORY[t.id];
    if (!from || !from.logo) return;
    const im = new Image();
    im.onload = () => {
      const k = Math.min(48 / im.width, 24 / im.height), w = Math.max(1, Math.round(im.width * k)), h = Math.max(1, Math.round(im.height * k));
      const c = newCanvas(w + 6, h + 6), g = c.getContext('2d');
      box(g, 0, 0, w + 6, h + 6, '#ffffff'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 3, 3, w, h);
      logos[t.id] = c;
    };
    im.src = from.logo;
  });
  const me = new Image();
  me.onload = () => {
    const c = newCanvas(54, 59), g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(me, 0, 0, 54, 59);
    const d = g.getImageData(0, 0, 54, 59), tone = [[10, 52, 66], [24, 108, 122], [62, 178, 178], [130, 240, 228], [226, 255, 250]];
    for (let i = 0; i < d.data.length; i += 4) { const v = (d.data[i] * .4 + d.data[i + 1] * .45 + d.data[i + 2] * .15) / 255, k = tone[Math.min(4, Math.floor(v * 5.6))]; d.data[i] = k[0]; d.data[i + 1] = k[1]; d.data[i + 2] = k[2]; d.data[i + 3] = d.data[i + 3] > 120 ? 255 : 0; }
    g.putImageData(d, 0, 0); face = c;
  };
  me.src = PROFILE.photo;
}
THINGS.forEach((t) => { t.seen = t.mid < front - 160; t.glow = t.seen && t.look !== 'crate' ? .45 : 0; });
roomArt = paintRooms();
loadPictures();
resize();
applyLang();
const begin = () => requestAnimationFrame(frame);
if (document.fonts) document.fonts.load('20px "Jersey 10"').then(begin, begin); else begin();
