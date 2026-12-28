// ============================================================
// PIXEL ART AND EFFECTS
// One room is 216 pixels high. The floor is at y = 172.
// DRESS[i] paints what never moves (once). LIVE[i] draws what moves (every frame).
// ============================================================

const FLOOR = 172, ROOM_H = 216, TAU = Math.PI * 2;

function box(g, x, y, w, h, color) {
  g.fillStyle = color;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function disc(g, x, y, r, color) { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
function shape(g, color, points) { g.fillStyle = color; g.beginPath(); points.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.fill(); }
function line(g, color, points, width) { g.strokeStyle = color; g.lineWidth = width || 1; g.beginPath(); points.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); }

// Draws a picture from text. Each letter is one pixel, "." is empty.
function sprite(g, rows, x, y, colors, flip) {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const c = colors[row[i]];
      if (c) box(g, x + (flip ? row.length - 1 - i : i), y + j, 1, 1, c);
    }
  });
}
function newCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// Soft light, added on top of the picture
const glowCache = {};
function glow(g, x, y, r, color, power) {
  const key = color + r;
  if (!glowCache[key]) {
    const c = newCanvas(r * 2, r * 2), q = c.getContext('2d'), s = q.createRadialGradient(r, r, 0, r, r, r);
    s.addColorStop(0, color); s.addColorStop(.35, color + '66'); s.addColorStop(1, color + '00');
    q.fillStyle = s; q.fillRect(0, 0, r * 2, r * 2);
    glowCache[key] = c;
  }
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = Math.max(0, Math.min(1, power));
  g.drawImage(glowCache[key], Math.round(x - r), Math.round(y - r));
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}

// Neon lettering: crisp pixel text with a halo
const neonCache = {};
function neon(g, text, x, y, size, color, power) {
  const key = text + size + color;
  if (!neonCache[key]) {
    const font = `${size}px "Jersey 10", monospace`, m = newCanvas(4, 4).getContext('2d');
    m.font = font;
    const w = Math.ceil(m.measureText(text).width) + 24, h = size + 20;
    const c = newCanvas(w, h), q = c.getContext('2d', { willReadFrequently: true });
    q.font = font; q.textBaseline = 'top'; q.fillStyle = '#fff'; q.fillText(text, 12, 10);
    const d = q.getImageData(0, 0, w, h);
    for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0;
    q.putImageData(d, 0, 0);
    const on = newCanvas(w, h), o = on.getContext('2d');
    o.shadowColor = color; o.shadowBlur = 9; o.drawImage(c, 0, 0); o.drawImage(c, 0, 0);
    const off = newCanvas(w, h), f = off.getContext('2d');
    f.drawImage(c, 0, 0); f.globalCompositeOperation = 'source-in'; f.fillStyle = '#2b2446'; f.fillRect(0, 0, w, h);
    neonCache[key] = { on, off, w };
  }
  const n = neonCache[key];
  g.drawImage(n.off, Math.round(x - 12), Math.round(y - 10));
  if (power > 0) { g.globalAlpha = Math.min(1, power); g.drawImage(n.on, Math.round(x - 12), Math.round(y - 10)); g.globalAlpha = 1; }
  return n.w - 24;
}

// ---------- Particles ----------
let bits = [];
function spark(x, y, vx, vy, life, color, size, fall) { if (bits.length < 260) bits.push({ x, y, vx, vy, life, max: life, color, size: size || 1, fall: fall || 0 }); }
function moveBits(dt) {
  bits.forEach((b) => { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += b.fall * dt; b.life -= dt; if (b.fall && b.y > FLOOR) { b.y = FLOOR; b.vy *= -.35; b.vx *= .6; } });
  bits = bits.filter((b) => b.life > 0);
}
function drawBits(g, camX, oy) {
  g.globalCompositeOperation = 'lighter';
  bits.forEach((b) => { g.globalAlpha = Math.min(1, b.life / b.max * 1.5); box(g, b.x - camX, b.y + oy, b.size, b.size, b.color); });
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
const rnd = (a, b) => a + Math.random() * (b - a);
const PARTY = ['#6ff2e4', '#ffe3b0', '#ff8f7a', '#c4a8ff', '#854ce6'];
function firework(x, y) { const c = PARTY[Math.floor(rnd(0, 5))]; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, v = rnd(24, 52); spark(x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(.7, 1.3), i % 4 ? c : '#ffffff', 1, 26); } }

// ---------- The pilot and the drone ----------
const PILOT_COLORS = { o: '#1b1430', w: '#f0ecff', g: '#b0a5d2', v: '#854ce6', c: '#6ff2e4', d: '#2c9aa6', p: '#6a5a9c', l: '#ffffff' };
const PILOT_BODY = [
  '....oooooo....', '...owwwwwwo...', '..owwwoooooo..', '..owwocccccdo.', '..owwoclccddo.', '..owwoclcccdo.', '..owwocccccdo.', '..oggwoooooo..',
  '...oggggggo...', '..oovvvvvoo...', '.opowwwwwwo...', '.opowwvvwwgo..', '.opowwwwwwgo..', '.opogwwwwggo..', '..oowwwwwgo...', '....owwggo....'
];
const PILOT_LEGS = {
  stand: ['....owoowo....', '....owoowo....', '....owoogo....', '....oppopp....', '....oooooo....'],
  walk1: ['....owowo.....', '...owo.owo....', '..owo...ogo...', '..opp...opp...', '..ooo...ooo...'],
  walk2: ['.....owwo.....', '.....owgo.....', '....owogo.....', '....oppopo....', '....oooo......']
};
function drawPilot(g, x, y, pose, faceLeft, time) {
  const bob = pose === 'walk2' ? 1 : pose === 'stand' && Math.sin(time * 2.6) > .6 ? 1 : 0;
  sprite(g, PILOT_LEGS[pose], x, y + 16, PILOT_COLORS, faceLeft);
  sprite(g, PILOT_BODY, x, y + bob, PILOT_COLORS, faceLeft);
}
function drawDrone(g, x, y, faceLeft, time) {
  sprite(g, ['..ooooo..', '.owwwwwo.', 'owwocccwo', 'ogwocccgo', '.ogggggo.', '..ooooo..'], x, y, PILOT_COLORS, faceLeft);
  const f = Math.floor(time * 24) % 2;
  box(g, x - 2 + f, y - 2, 5, 1, '#c4a8ff'); box(g, x + 6 - f, y - 2, 5, 1, '#c4a8ff');
}

// ---------- Hologram icons ----------
const ICONS = {
  pen:    ['.........##.', '........####', '.......####.', '......####..', '.....####...', '....####....', '...####.....', '..####......', '..###.......', '.##.........', '#...........'],
  banner: ['############', '#..........#', '#.##.####..#', '#.##.......#', '#.##.######.', '#..........#', '#.########.#', '#..........#', '############', '.....##.....', '.....##.....'],
  code:   ['............', '...#....#...', '..#....#.#..', '.#....#...#.', '#.....#....#', '#....#.....#', '#....#.....#', '.#..#.....#.', '..#.#....#..', '...#....#...', '............'],
  medal:  ['.##......##.', '..##....##..', '...##..##...', '....####....', '...######...', '..##....##..', '..#..##..#..', '..#..##..#..', '..##....##..', '...######...', '....####....'],
  cap:    ['............', '.....##.....', '...######...', '.##########.', '############', '.##########.', '..#.####.##.', '..##....#.#.', '..#######.#.', '...#####..#.', '............'],
  fish:   ['............', '............', '....#####..#', '..########.#', '.##.########', '############', '.###########', '..########.#', '....#####..#', '............', '............'],
  check:  ['..########..', '..#......#..', '..#.####.#..', '..#......#..', '..#.####.#..', '..#......#.#', '..#.##....##', '..#..#...##.', '..#...#.##..', '..####.##...', '............'],
  chart:  ['#...........', '#.......##..', '#.......##..', '#...##..##..', '#...##..##..', '#...##..##..', '#.#.##..##..', '#.#.##..##..', '#.#.##..##..', '#...........', '############'],
  coin:   ['....####....', '..##....##..', '.#...##...#.', '.#..####..#.', '#..##......#', '#...####...#', '#......##..#', '.#..####..#.', '.#...##...#.', '..##....##..', '....####....'],
  person: ['....####....', '...######...', '...######...', '...######...', '....####....', '............', '..########..', '.##########.', '############', '############', '############'],
  mail:   ['............', '############', '##........##', '#.#......#.#', '#..#....#..#', '#...####...#', '#..#....#..#', '#.#......#.#', '##........##', '############', '............'],
  list:   ['##.#########', '##.#########', '............', '##.#######..', '##.#######..', '............', '##.#########', '##.#########', '............', '##.#####....', '##.#####....']
};
// A small sign with a company logo; x is its centre, y its bottom edge
function drawLogo(g, art, x, y, active, on) {
  const w = art.width, h = art.height, l = x - Math.floor(w / 2), top = y - h;
  if (on > .02) glow(g, x, top + h / 2, 44, '#ffffff', on * .35);
  box(g, l - 2, top - 2, w + 4, h + 4, active ? '#6ff2e4' : '#120e22');
  g.drawImage(art, l, top);
}
function drawIcon(g, name, x, y, color) { sprite(g, ICONS[name], x, y, { '#': color }); }

// ---------- Rooms: size and colours ----------
const ROOMS = [
  { w: 360, wall: ['#231d42', '#2f2756', '#3b3269'], rib: '#1b1634', edge: '#6a5fa0', floor: '#1a1532', light: '#c4a8ff' },   // Airlock
  { w: 660, wall: ['#3d2274', '#54309a', '#6b41b8'], rib: '#2c1758', edge: '#9a72e6', floor: '#221245', light: '#ff8f7a' },   // Visual Studio
  { w: 820, wall: ['#0c343f', '#114a57', '#176270'], rib: '#08252d', edge: '#3fa9b5', floor: '#08222a', light: '#6ff2e4' },   // Simulator
  { w: 60 + SKILLS.length * 160, wall: null, rib: '#2b2550', edge: '#8d84ae', floor: '#17123080', light: '#c4a8ff' },                              // Star Bridge
  { w: 20 + PROJECTS.length * 262, wall: ['#3a1230', '#561b45', '#74295a'], rib: '#280b20', edge: '#b85a92', floor: '#240c1e', light: '#ffb45c' },  // Engine Room
  { w: 60 + (JOBS.length + MISSIONS.length) * 236, wall: ['#182a55', '#223b75', '#2e4f96'], rib: '#101d3d', edge: '#6b8fd8', floor: '#0f1935', light: '#ffcf6b' },  // Mission Dock
  { w: 930, wall: ['#21184a', '#2e2263', '#3d2e80'], rib: '#171036', edge: '#7a65cc', floor: '#150f30', light: '#6ff2e4' }    // Command Room
];

// Walls get darker towards the ceiling, with a dithered step between the bands
function paintWall(g, room) {
  const w = room.w, stops = [16, 62, 112, FLOOR];
  room.wall.forEach((c, i) => {
    box(g, 0, stops[i], w, stops[i + 1] - stops[i], c);
    if (i) for (let y = 0; y < 8; y++) for (let x = (y % 2) * 2; x < w; x += y < 4 ? 4 : 2) box(g, x + (y % 4 > 1 ? 1 : 0), stops[i] - 8 + y, 1, 1, c);
  });
  // arches every 160 pixels
  for (let x = 0; x < w; x += 160) {
    box(g, x - 7, 16, 14, FLOOR - 16, room.rib); box(g, x - 7, 16, 1, FLOOR - 16, room.edge); box(g, x - 4, 16, 1, FLOOR - 16, room.wall[1]);
    shape(g, room.rib, [[x - 34, 16], [x + 34, 16], [x + 7, 46], [x - 7, 46]]);
    box(g, x - 9, FLOOR - 14, 18, 14, room.rib); box(g, x - 9, FLOOR - 14, 18, 1, room.edge);
    for (let y = 60; y < 150; y += 22) box(g, x - 1, y, 2, 2, room.edge);
  }
  // panel lines
  for (let x = 40; x < w; x += 40) if (x % 160) { box(g, x, 26, 1, FLOOR - 42, room.wall[0]); box(g, x + 1, 26, 1, FLOOR - 42, room.wall[2]); }
  box(g, 0, FLOOR - 18, w, 18, room.wall[0]); box(g, 0, FLOOR - 18, w, 1, room.edge);
  for (let x = 6; x < w; x += 14) box(g, x, FLOOR - 11, 7, 2, room.rib);
}
function paintCeiling(g, room) {
  const w = room.w;
  box(g, 0, 0, w, 16, '#120e22'); box(g, 0, 0, w, 1, '#4c4570'); box(g, 0, 15, w, 1, room.edge);
  box(g, 0, 5, w, 3, '#2b2446'); box(g, 0, 5, w, 1, '#4a4172');
  for (let x = 12; x < w; x += 52) box(g, x, 3, 5, 7, '#3d3560');
}
function paintFloor(g, room) {
  const w = room.w;
  box(g, 0, FLOOR, w, 30, room.floor); box(g, 0, FLOOR, w, 1, room.edge); box(g, 0, FLOOR + 1, w, 1, '#ffffff22');
  for (let x = 0; x < w; x += 16) box(g, x, FLOOR + 2, 1, 3, room.edge + '88');
  box(g, 0, FLOOR + 30, w, 14, '#120e22'); box(g, 0, FLOOR + 30, w, 1, room.edge); box(g, 0, FLOOR + 36, w, 3, '#2b2446');
  for (let x = 20; x < w; x += 64) { box(g, x, FLOOR + 33, 10, 8, '#3d3560'); box(g, x, FLOOR + 33, 10, 1, '#6a5f96'); }
}
// A window is a hole: space is drawn behind the station
function cutWindow(g, x, y, w, h, room) {
  box(g, x - 6, y - 6, w + 12, h + 12, room.rib); box(g, x - 5, y - 5, w + 10, 1, room.edge); box(g, x - 5, y - 5, 1, h + 10, room.edge); box(g, x - 2, y + h + 2, w + 4, 1, room.edge);
  g.clearRect(x, y, w, h);
  g.fillStyle = 'rgba(200,180,255,.07)';
  for (let i = 0; i < w; i += 90) { g.beginPath(); g.moveTo(x + i + 30, y); g.lineTo(x + i + 48, y); g.lineTo(Math.max(x, x + i + 48 - h * .6), y + h); g.lineTo(Math.max(x, x + i + 30 - h * .6), y + h); g.fill(); }
}
function plant(g, x, y) {
  box(g, x, y - 9, 13, 9, '#d9d2f0'); box(g, x, y - 9, 13, 1, '#fff'); box(g, x + 9, y - 8, 4, 8, '#a99fcb');
  box(g, x + 5, y - 24, 2, 15, '#2f8f5f');
  [[-3, -20, 7], [6, -23, 8], [-1, -28, 6], [5, -31, 6], [2, -36, 5]].forEach(([a, b, w], i) => { box(g, x + a, y + b, w, 3, i % 2 ? '#46b87c' : '#5fd495'); box(g, x + a + 1, y + b + 3, w - 2, 1, '#2f8f5f'); });
}
function pedestal(g, x) {
  shape(g, '#1c1730', [[x - 6, FLOOR], [x - 1, FLOOR - 11], [x + 25, FLOOR - 11], [x + 30, FLOOR]]);
  box(g, x - 1, FLOOR - 12, 26, 2, '#8d84ae'); box(g, x + 3, FLOOR - 15, 18, 3, '#4a4172'); box(g, x + 5, FLOOR - 16, 14, 1, '#6ff2e4'); box(g, x + 2, FLOOR - 7, 20, 1, '#6ff2e4');
}

// Welding robots stand between the dock windows
const robotSpots = (w) => { const list = []; for (let x = 404; x < w - 200; x += 370) list.push(x); return list; };

const DRESS = [
  // 0. Airlock
  (g, r) => {
    [[52, '#120e22'], [48, '#8d84ae'], [45, '#4c4570'], [40, '#2b2446'], [30, '#3d3560'], [28, '#231d42']].forEach(([s, c]) => disc(g, 72, 112, s, c));
    for (let i = 0; i < 12; i++) disc(g, 72 + Math.cos(i / 12 * TAU) * 42.5, 112 + Math.sin(i / 12 * TAU) * 42.5, 1.6, '#d8d1ee');
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI; line(g, '#8d84ae', [[72 - Math.cos(a) * 24, 112 - Math.sin(a) * 24], [72 + Math.cos(a) * 24, 112 + Math.sin(a) * 24]], 4); }
    disc(g, 72, 112, 9, '#854ce6'); disc(g, 72, 112, 5, '#c4a8ff');
    box(g, 14, 158, 116, 14, '#120e22'); for (let x = 16; x < 128; x += 10) box(g, x, 160, 5, 3, '#ffcf6b');
    // suits hanging in lockers
    for (let i = 0; i < 3; i++) { const x = 268 + i * 27; box(g, x, 88, 23, 84, '#120e22'); box(g, x, 88, 23, 1, r.edge); box(g, x + 2, 91, 19, 78, '#2f2756'); sprite(g, PILOT_BODY, x + 4, 100, i === 1 ? Object.assign({}, PILOT_COLORS, { v: '#ff8f7a', c: '#ffe3b0', d: '#c9964f' }) : PILOT_COLORS); sprite(g, PILOT_LEGS.stand, x + 4, 116, PILOT_COLORS); box(g, x + 4, 140, 15, 10, '#4a4172'); box(g, x + 4, 154, 15, 10, '#4a4172'); }
  },
  // 1. Visual Studio
  (g, r) => {
    cutWindow(g, 22, 44, 96, 62, r);
    // gallery wall
    [[206, 60, 34, 46, '#ffe3b0', 0], [246, 50, 44, 30, '#6ff2e4', 1], [246, 86, 44, 30, '#ff8f7a', 2], [296, 60, 34, 46, '#1c1730', 3]].forEach(([x, y, w, h, c, k]) => {
      box(g, x - 2, y - 2, w + 4, h + 4, '#120e22'); box(g, x, y, w, h, c);
      if (k === 0) { disc(g, x + 17, y + 18, 11, '#854ce6'); box(g, x + 5, y + 36, 24, 3, '#1c1730'); }
      if (k === 1) for (let i = 0; i < 5; i++) box(g, x + 4 + i * 8, y + 5 + i * 4, 6, 20 - i * 4, i % 2 ? '#854ce6' : '#1c1730');
      if (k === 2) { shape(g, '#ffe3b0', [[x + 22, y + 4], [x + 38, y + 26], [x + 6, y + 26]]); }
      if (k === 3) { disc(g, x + 17, y + 23, 13, '#ff8f7a'); disc(g, x + 22, y + 19, 11, '#1c1730'); }
    });
    // drafting table
    box(g, 356, 140, 5, 32, '#120e22'); box(g, 392, 140, 5, 32, '#120e22'); box(g, 344, 169, 64, 3, '#120e22');
    shape(g, '#e9e4fa', [[336, 146], [404, 118], [410, 124], [342, 152]]); shape(g, '#b0a5d2', [[342, 152], [410, 124], [410, 127], [342, 155]]);
    line(g, '#854ce6', [[352, 142], [366, 134], [372, 138], [392, 126]], 1.5);
    box(g, 402, 78, 3, 48, '#120e22'); box(g, 376, 78, 28, 3, '#120e22'); shape(g, '#ff8f7a', [[368, 90], [374, 78], [384, 78], [390, 90]]);
    // big printer
    box(g, 580, 112, 58, 60, '#2b2446'); box(g, 580, 112, 58, 3, '#8d84ae'); box(g, 584, 120, 50, 8, '#0b0913'); box(g, 632, 115, 6, 57, '#1c1730'); box(g, 586, 116, 6, 2, '#6ff2e4'); box(g, 595, 116, 3, 2, '#ff8f7a');
    // paint buckets under the taps
    ['#ff8f7a', '#ffe3b0', '#6ff2e4'].forEach((c, i) => { const x = 30 + i * 32; box(g, x, 154, 18, 18, '#d9d2f0'); box(g, x + 13, 154, 5, 18, '#a99fcb'); box(g, x, 152, 18, 3, c); box(g, x + 3, 155, 4, 5 + i * 3, c); });
  },
  // 2. Simulator
  (g, r) => {
    // glass panels for the code rain
    [[34, 90], [226, 104], [600, 110]].forEach(([x, w]) => { box(g, x - 4, 36, w + 8, 104, r.rib); box(g, x - 3, 37, w + 6, 1, r.edge); box(g, x, 40, w, 96, '#04161b'); });
    // training pod
    g.fillStyle = '#e9e4fa'; g.beginPath(); g.ellipse(415, 126, 36, 45, 0, 0, TAU); g.fill();
    g.fillStyle = '#9d92c4'; g.beginPath(); g.ellipse(424, 130, 27, 39, 0, 0, TAU); g.fill();
    g.fillStyle = '#04161b'; g.beginPath(); g.ellipse(412, 120, 26, 33, 0, 0, TAU); g.fill();
    box(g, 402, 128, 22, 20, '#854ce6'); box(g, 402, 106, 7, 26, '#6b36c8'); box(g, 402, 106, 2, 26, '#a87bf3');
    box(g, 384, 164, 62, 8, '#08252d'); box(g, 384, 164, 62, 1, r.edge);
    // server racks
    [130, 160, 730, 760].forEach((x) => { box(g, x, 66, 26, 106, '#08252d'); box(g, x, 66, 26, 1, r.edge); for (let j = 0; j < 11; j++) { box(g, x + 3, 71 + j * 9, 20, 6, '#114a57'); box(g, x + 5, 73 + j * 9, 7, 2, '#04161b'); } });
    plant(g, 456, FLOOR); plant(g, 568, FLOOR);
  },
  // 3. Star Bridge: only glass, ribs and a thin floor
  (g, r) => {
    for (let x = 0; x <= r.w; x += 108) { g.strokeStyle = '#1c1730'; g.lineWidth = 7; g.beginPath(); g.moveTo(x, FLOOR); g.lineTo(x, 60); g.quadraticCurveTo(x, 14, x + 26, 14); g.moveTo(x, 60); g.quadraticCurveTo(x, 14, x - 26, 14); g.stroke(); line(g, '#8d84ae', [[x - 3, FLOOR], [x - 3, 62]], 1); box(g, x - 7, FLOOR - 10, 14, 10, '#1c1730'); box(g, x - 1, 90, 2, 2, '#6ff2e4'); box(g, x - 1, 120, 2, 2, '#6ff2e4'); }
    g.fillStyle = 'rgba(180,160,255,.05)'; g.fillRect(0, 16, r.w, FLOOR - 16);
    for (let x = 20; x < r.w; x += 108) shape(g, 'rgba(220,210,255,.06)', [[x + 40, 16], [x + 58, 16], [x + 4, FLOOR], [x - 14, FLOOR]]);
    box(g, 0, FLOOR - 26, r.w, 2, '#6a5fa0'); box(g, 0, FLOOR - 26, r.w, 1, '#d8d1ee');
    for (let x = 12; x < r.w; x += 18) box(g, x, FLOOR - 24, 1, 24, '#4c4570');
  },
  // 4. Engine Room
  (g, r) => {
    [[24, '#b0683a'], [40, '#8d84ae']].forEach(([y, c]) => { box(g, 0, y, r.w, 11, c); box(g, 0, y + 1, r.w, 2, '#ffffff66'); box(g, 0, y + 8, r.w, 3, '#00000066'); for (let x = 60; x < r.w; x += 132) { box(g, x, y - 2, 10, 15, '#1c1730'); box(g, x + 1, y - 2, 1, 15, '#8d84ae'); } });
    for (let i = 0; i < PROJECTS.length; i++) {
      const x = 40 + i * 262;
      box(g, x - 9, 51, 8, 121, '#8d84ae'); box(g, x - 8, 51, 2, 121, '#d8d1ee'); box(g, x - 11, 100, 12, 6, '#1c1730');
      disc(g, x + 22, 82, 12, '#1c1730'); disc(g, x + 22, 82, 10, '#f0ecff'); for (let a = 3; a < 10; a++) box(g, x + 22 + Math.cos(a * .5 + 2) * 8, 82 + Math.sin(a * .5 + 2) * 8, 1, 1, '#1c1730');
      box(g, x + 14, 140, 24, 32, '#7a3f28'); box(g, x + 14, 140, 24, 2, '#e09a62'); box(g, x + 14, 154, 24, 2, '#4f2415'); box(g, x + 32, 142, 6, 30, '#4f2415'); box(g, x + 18, 146, 6, 5, '#ffcf6b');
    }
  },
  // 5. Mission Dock
  (g, r) => {
    for (let x = 50; x + 350 <= r.w; x += 370) { cutWindow(g, x, 36, 330, 104, r); box(g, x + 108, 32, 4, 112, r.rib); box(g, x + 220, 32, 4, 112, r.rib); }
    box(g, 0, 20, r.w, 6, '#ffcf6b'); for (let x = 0; x < r.w; x += 14) shape(g, '#1c1730', [[x, 26], [x + 6, 20], [x + 11, 20], [x + 5, 26]]);
    for (let x = 0; x < r.w; x += 14) shape(g, '#ffcf6b', [[x, FLOOR + 5], [x + 4, FLOOR + 2], [x + 9, FLOOR + 2], [x + 5, FLOOR + 5]]);
    // fuel barrels
    [22, ...robotSpots(r.w).map((x) => x - 8), r.w - 90].forEach((x, i) => { box(g, x, 146, 16, 26, i % 2 ? '#d9694f' : '#58b39a'); box(g, x + 11, 146, 5, 26, '#00000044'); box(g, x, 151, 16, 2, '#1c1730'); box(g, x, 164, 16, 2, '#1c1730'); box(g, x, 146, 16, 1, '#ffffffaa'); });
  },
  // 6. Command Room
  (g, r) => {
    // panoramic dome
    const dome = () => { g.beginPath(); g.moveTo(70, 134); g.lineTo(70, 78); g.quadraticCurveTo(80, 24, 190, 22); g.lineTo(510, 22); g.quadraticCurveTo(620, 24, 630, 78); g.lineTo(630, 134); g.closePath(); };
    g.save(); dome(); g.lineWidth = 14; g.strokeStyle = r.rib; g.stroke(); g.lineWidth = 2; g.strokeStyle = r.edge; g.stroke();
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fill(); g.restore();
    [230, 350, 470].forEach((x) => { box(g, x, 22, 4, 112, r.rib); box(g, x, 22, 1, 112, r.edge); });
    // console
    shape(g, '#171036', [[96, FLOOR], [108, 142], [592, 142], [604, FLOOR]]); box(g, 100, 138, 500, 5, '#8d84ae'); box(g, 100, 138, 500, 1, '#f0ecff');
    for (let i = 0; i < 24; i++) box(g, 116 + i * 20, 148, 14, 8, '#0c1a26');
    plant(g, 34, FLOOR); plant(g, 660, FLOOR);
    paintPortal(g, r);
  }
];

function gear(g, cx, cy, r, teeth, a, color, inner) {
  g.fillStyle = color; g.beginPath();
  for (let i = 0; i < teeth; i++) [[0, r], [.28, r], [.4, r * 1.16], [.72, r * 1.16], [.84, r]].forEach(([p, q]) => { const t = a + (i + p) / teeth * TAU; g.lineTo(cx + Math.cos(t) * q, cy + Math.sin(t) * q); });
  g.fill();
  disc(g, cx, cy, r * .72, inner);
  for (let i = 0; i < 4; i++) { const t = a + i / 4 * TAU; line(g, color, [[cx, cy], [cx + Math.cos(t) * r * .8, cy + Math.sin(t) * r * .8]], r * .16); }
  disc(g, cx, cy, r * .24, color); disc(g, cx, cy, r * .1, inner);
}

// Moving things. x = left edge of the room on screen, y = top, p = 0..1 power, s = seconds, rx = room start in the world
const LIVE = [
  // 0. Airlock: name in neon, warning light, steam from the hatch
  (g, x, y, p, s, rx) => {
    const flick = Math.sin(s * 31) > .96 ? .3 : 1;
    neon(g, 'BRYAN', x + 142, y + 40, 40, '#854ce6', flick);
    neon(g, 'GERALDIO', x + 142, y + 72, 40, '#6ff2e4', Math.sin(s * 23 + 2) > .97 ? .2 : 1);
    glow(g, x + 200, y + 78, 90, '#854ce6', .35);
    const a = s * 3; box(g, x + 68, y + 48, 8, 6, '#ff5a6e'); glow(g, x + 72 + Math.cos(a) * 10, y + 50, 34, '#ff5a6e', .5 + Math.sin(a) * .3);
    if (Math.random() < .35) spark(rx + rnd(30, 114), FLOOR - 4, rnd(-14, 14), rnd(-22, -8), rnd(.6, 1.4), '#6a5fa0', 2);
  },
  // 1. Visual Studio: dripping paint, hanging mobile, a mural that paints itself, the printer
  (g, x, y, p, s, rx) => {
    neon(g, TEXT[save.lang].rooms[1], x + 140, y + 24, 20, '#ff8f7a', p);
    ['#ff8f7a', '#ffe3b0', '#6ff2e4'].forEach((c, i) => {
      const px = x + 38 + i * 32, k = (s * .8 + i * .37) % 1;
      box(g, px - 2, y + 16, 7, 6, '#8d84ae'); box(g, px - 1, y + 22, 5, 3, c);
      box(g, px, y + 25 + k * k * 124, 3, 5, c);
      if (k > .97) for (let n = 0; n < 4; n++) spark(rx + 39 + i * 32, 150, rnd(-26, 26), rnd(-46, -18), .5, c, 1, 160);
    });
    // mobile
    [[150, 0], [430, 2], [552, 4]].forEach(([mx, o]) => { const q = Math.sin(s * .9 + o); box(g, x + mx, y + 16, 1, 22, '#c4a8ff'); line(g, '#e9e4fa', [[x + mx - 26 * Math.cos(q), y + 40], [x + mx + 26 * Math.cos(q), y + 40]], 1.5);
      disc(g, x + mx - 26 * Math.cos(q), y + 52, 6, '#ff8f7a'); box(g, x + mx - 26 * Math.cos(q), y + 40, 1, 7, '#e9e4fa'); box(g, x + mx + 26 * Math.cos(q) - 5, y + 50, 10, 10, '#6ff2e4'); box(g, x + mx + 26 * Math.cos(q), y + 40, 1, 10, '#e9e4fa'); });
    // mural
    box(g, x + 440, y + 72, 110, 58, '#120e22'); box(g, x + 442, y + 74, 106, 54, '#f0ecff');
    if (planetArt) { const w = Math.round(106 * Math.min(1, p * (.55 + .45 * Math.sin(s * .4 - 1.5) + .45))); if (w > 1) { g.drawImage(muralArt(), 0, 0, w, 54, x + 442, y + 74, w, 54); box(g, x + 440 + w, y + 70, 3, 62, '#854ce6'); box(g, x + 438 + w, y + 90 + Math.sin(s * 9) * 18, 7, 9, '#ff8f7a'); } }
    // printed banner
    for (let i = 0; i < 9; i++) { const k = ((i * 6 + s * 9) % 54); box(g, x + 588, y + 126 + k * .85, 42, 5, ['#6ff2e4', '#ffe3b0', '#ff8f7a', '#854ce6'][i % 4]); }
    glow(g, x + 379, y + 96, 44, '#ffe3b0', p * .5);
    if (p > .5 && Math.random() < .12) spark(rx + rnd(20, 640), rnd(60, 160), rnd(-4, 4), rnd(-9, -3), 3, PARTY[Math.floor(rnd(0, 5))], 2);
  },
  // 2. Simulator: code rain, wire globe, robot arms
  (g, x, y, p, s) => {
    neon(g, TEXT[save.lang].rooms[2], x + 246, y + 22, 20, '#6ff2e4', p);
    [[34, 90], [226, 104], [600, 110]].forEach(([rx2, w], n) => {
      for (let c = 0; c < w / 6; c++) {
        const speed = 26 + (c * 37 + n * 11) % 40, head = (s * speed + c * 53) % 150;
        for (let k = 0; k < 9; k++) { const cy = Math.floor((head - k * 6) / 6) * 6; if (cy >= 0 && cy < 94) { g.globalAlpha = p * (1 - k / 9); const v = (c * 7 + cy + Math.floor(s * 6) * (k === 0)) % 5; box(g, x + rx2 + c * 6 + 1, y + 41 + cy, v > 2 ? 3 : 1, 1, k ? '#3fd6c6' : '#f0ecff'); box(g, x + rx2 + c * 6 + (v % 2 ? 1 : 3), y + 43 + cy, v > 1 ? 1 : 2, 2, k ? '#3fd6c6' : '#f0ecff'); } }
      }
      g.globalAlpha = 1; glow(g, x + rx2 + w / 2, y + 88, 70, '#6ff2e4', p * .22);
    });
    // globe above the pod
    if (p > .1) for (let a = 0; a < 7; a++) for (let b = 0; b < 16; b++) { const la = (a - 3) * .42, lo = b / 16 * TAU + s * .7, z = Math.cos(la) * Math.sin(lo); g.globalAlpha = p * (z > 0 ? 1 : .3); box(g, x + 412 + Math.cos(la) * Math.cos(lo) * 24, y + 54 + Math.sin(la) * 24, 1 + (z > .5), 1, '#6ff2e4'); }
    g.globalAlpha = 1; glow(g, x + 412, y + 54, 50, '#6ff2e4', p * .3);
    box(g, x + 402, y + 100, 22, 4, '#6ff2e4'); glow(g, x + 412, y + 112, 26, '#6ff2e4', p * .4);
    // arms working on the ceiling
    [[196, 0], [560, 2.4]].forEach(([ax, o]) => { const q = Math.sin(s * 1.4 + o) * .7, x1 = x + ax + Math.sin(q) * 34, y1 = y + 18 + Math.cos(q) * 34, q2 = q + Math.sin(s * 2 + o) * .8, x2 = x1 + Math.sin(q2) * 26, y2 = y1 + Math.cos(q2) * 26;
      line(g, '#120e22', [[x + ax, y + 16], [x1, y1], [x2, y2]], 8); line(g, '#ffcf6b', [[x + ax, y + 16], [x1, y1]], 5); line(g, '#d8d1ee', [[x1, y1], [x2, y2]], 4); disc(g, x1, y1, 4, '#854ce6'); disc(g, x2, y2, 3, '#ff8f7a'); });
    for (let k = 0; k < 44; k++) box(g, x + [130, 160, 730, 760][k % 4] + 17, y + 73 + Math.floor(k / 4) * 9, 3, 2, p > .4 && Math.sin(s * 5 + k * 2.3) > -.3 ? (k % 5 ? '#6ff2e4' : '#ffcf6b') : '#04161b');
  },
  // 3. Star Bridge: a constellation for every skill group
  (g, x, y, p, s, rx) => {
    THINGS.filter((t) => t.look === 'star').forEach((t) => {
      const cx = x + t.x + 8, reach = Math.max(0, Math.min(1, t.glow));
      const n = SKILLS[t.n].items.length + 1, pts = [];
      for (let i = 0; i < n; i++) { const a = i * 2.4 + t.n * 1.3, r = 20 + (i * 31 + t.n * 17) % 34; pts.push([cx + Math.cos(a) * r * 1.35, y + 76 + Math.sin(a) * r * .9]); }
      if (reach > .02) { g.globalAlpha = reach * .8; const upto = Math.ceil(reach * (n - 1)); line(g, '#c4a8ff', pts.slice(0, upto + 1), 1); g.globalAlpha = 1; }
      pts.forEach((q, i) => { const tw = Math.sin(s * 3 + i * 2) > 0; box(g, q[0] - 1, q[1] - 1, 3, 3, reach > .2 ? '#fff' : '#8d84ae'); if (reach > .2) { box(g, q[0] - (tw ? 3 : 2), q[1], tw ? 7 : 5, 1, '#6ff2e4'); box(g, q[0], q[1] - (tw ? 3 : 2), 1, tw ? 7 : 5, '#6ff2e4'); } });
      glow(g, cx, y + 76, 80, '#854ce6', reach * .5);
      box(g, cx - 9, y + FLOOR - 3, 18, 3, '#1c1730'); box(g, cx - 7, y + FLOOR - 4, 14, 1, reach > .2 ? '#6ff2e4' : '#8d84ae');
      if (reach > .5 && Math.random() < .2) spark(rx + t.x + rnd(-40, 56), rnd(40, 150), 0, rnd(-10, -3), 1.4, '#c4a8ff', 1);
    });
  },
  // 4. Engine Room: gears, running energy, steam and embers
  (g, x, y, p, s, rx, W) => {
    neon(g, TEXT[save.lang].rooms[4], x + 26, y + 58, 20, '#ffb45c', p);
    for (let i = 0; i < PROJECTS.length; i++) {
      const gx = x + 262 + i * 262 - 30;
      if (gx < -80 || gx > W + 80) continue;
      const on = THINGS.find((t) => t.look === 'reactor' && t.n === i).glow > .1 ? 1 : .12;
      gear(g, gx, y + 96, 30, 12, s * .8 * on * (i % 2 ? -1 : 1), '#c98a4a', '#3a1230'); gear(g, gx + 45, y + 124, 17, 8, -s * 1.4 * on * (i % 2 ? -1 : 1) + .2, '#e0b46a', '#3a1230');
      if (Math.random() < .1) spark(rx + 36 + i * 262, 102, rnd(8, 26), rnd(-18, -6), 1, '#d8d1ee', 2);
    }
    // bright pulses run along the upper pipe
    for (let i = 0; i < 9; i++) { const q = x + ((s * 130 + i * 150) % ROOMS[4].w); if (q > -20 && q < W + 20) { box(g, q, y + 43, 18, 3, '#fff6dc'); glow(g, q + 9, y + 44, 22, '#ffb45c', p); } }
    if (p > .3 && Math.random() < .5) spark(rx + rnd(0, ROOMS[4].w), FLOOR - 2, rnd(-6, 6), rnd(-40, -14), rnd(1, 2.4), Math.random() < .5 ? '#ff8f3d' : '#ffcf6b', 1);
  },
  // 5. Mission Dock: crane, landing lights, welding robot
  (g, x, y, p, s, rx, W) => {
    neon(g, TEXT[save.lang].rooms[5], x + 20, y + 146, 14, '#ffcf6b', p);
    const cx = x + ROOMS[5].w / 2 + Math.sin(s * .35) * (ROOMS[5].w / 2 - 100), len = 26 + Math.sin(s * .8) * 8;
    box(g, cx - 12, y + 24, 24, 8, '#8d84ae'); box(g, cx - 12, y + 24, 24, 1, '#fff'); box(g, cx - 5, y + 32, 1, len, '#d8d1ee'); box(g, cx + 5, y + 32, 1, len, '#d8d1ee');
    box(g, cx - 14, y + 32 + len, 28, 18, '#d9694f'); box(g, cx - 14, y + 32 + len, 28, 2, '#ffb09c'); box(g, cx - 2, y + 32 + len, 5, 18, '#a4452f'); box(g, cx + 9, y + 34 + len, 5, 16, '#a4452f');
    const lamps = Math.floor(ROOMS[5].w / 52); for (let i = 0; i < lamps; i++) { const on = Math.floor(s * 10) % lamps === i, q = x + 26 + i * 52; box(g, q, y + FLOOR + 8, 8, 2, on ? '#fff6dc' : '#6b5a2e'); if (on) glow(g, q + 4, y + FLOOR + 8, 26, '#ffcf6b', p); }
    robotSpots(ROOMS[5].w).forEach((bx, i) => { const q = x + bx, a = Math.sin(s * 1.7 + i * 2) * 4; if (q < -40 || q > W + 40) return;
      line(g, '#120e22', [[q, y + 146], [q + 10, y + 124], [q - 10 + a, y + 116]], 6); line(g, '#58b39a', [[q, y + 146], [q + 10, y + 124], [q - 10 + a, y + 116]], 3);
      if (Math.sin(s * 2.2 + i * 3) > .1) { glow(g, q - 12 + a, y + 116, 26, '#9ffaf0', .9); if (Math.random() < .8) spark(rx + bx - 12 + a, 116, rnd(-50, 30), rnd(-50, 10), .7, Math.random() < .5 ? '#fff6dc' : '#6ff2e4', 1, 190); } });
  },
  // 6. Command Room: star map, console lights, the portrait
  (g, x, y, p, s, rx) => {
    drawPortal(g, x, y, s, p, rx);
    neon(g, TEXT[save.lang].rooms[6], x + 14, y + 28, 14, '#6ff2e4', p);
    for (let i = 0; i < 24; i++) { const q = x + 118 + i * 20; box(g, q, y + 150, 2 + (i * 5 + Math.floor(s * 3)) % 9, 1, i % 3 ? '#6ff2e4' : '#ffe3b0'); box(g, q, y + 153, 2 + (i * 7 + Math.floor(s * 2)) % 7, 1, '#c4a8ff'); box(g, q, y + 161, 4, 3, Math.sin(s * 4 + i * 1.7) > 0 ? ['#ff8f7a', '#6ff2e4', '#ffcf6b'][i % 3] : '#2b2446'); }
    // turning galaxy on the desk
    for (let i = 0; i < 110; i++) { const r = 4 + i * .32, a = i * .5 + s * .8 + (i % 2) * Math.PI; g.globalAlpha = p; box(g, x + 351 + Math.cos(a) * r, y + 118 + Math.sin(a) * r * .3, 1, 1, i % 5 ? '#6ff2e4' : '#ffe3b0'); }
    g.globalAlpha = 1; glow(g, x + 351, y + 118, 46, '#6ff2e4', p * .4);
  }
];
const REACH = 62; // how close the pilot must be to wake something up

let mural = null;
function muralArt() {
  if (mural) return mural;
  mural = newCanvas(106, 54); const g = mural.getContext('2d');
  ['#2c1a55', '#5f2f9c', '#b94aa0', '#ff8f7a', '#ffe3b0'].forEach((c, i) => box(g, 0, i * 9, 106, 12, c));
  disc(g, 74, 27, 13, '#fff6dc');
  shape(g, '#432478', [[0, 54], [0, 38], [22, 24], [44, 42], [62, 32], [106, 48], [106, 54]]); shape(g, '#1c1730', [[0, 54], [0, 47], [30, 40], [70, 50], [106, 44], [106, 54]]);
  box(g, 28, 34, 3, 9, '#6ff2e4'); box(g, 27, 32, 5, 3, '#f0ecff');
  return mural;
}

function paintRooms() {
  return ROOMS.map((room, i) => {
    const c = newCanvas(room.w, ROOM_H), g = c.getContext('2d');
    if (room.wall) paintWall(g, room);
    paintFloor(g, room);
    DRESS[i](g, room);
    paintCeiling(g, room);
    THINGS.forEach((t) => { if (t.room === i && t.look === 'pedestal') pedestal(g, t.x); });
    return c;
  });
}

// ---------- Things that wake up. on = 0..1 ----------
function drawReactor(g, x, base, on, time, W) {
  shape(g, '#1c0c1a', [[x - 12, base], [x - 4, base - 12], [x + 44, base - 12], [x + 52, base]]); box(g, x - 4, base - 12, 48, 1, '#b85a92');
  box(g, x + 2, base - 62, 36, 50, '#120e22'); box(g, x - 1, base - 66, 42, 6, '#8d84ae'); box(g, x - 1, base - 66, 42, 1, '#f0ecff'); box(g, x + 14, base - 172 + 40, 10, 66, '#5b5286'); box(g, x + 15, base - 172 + 40, 2, 66, '#b0a5d2');
  box(g, x + 5, base - 59, 30, 46, on > .3 ? '#8a2d16' : '#33172c');
  if (on > .02) {
    for (let i = 0; i < 10; i++) { const h = (22 + Math.sin(time * 7 + i * 1.9) * 10 + Math.sin(time * 13 + i) * 5) * on; box(g, x + 5 + i * 3, base - 13 - h, 3, h, '#ff6a2a'); box(g, x + 5 + i * 3, base - 13 - h * .7, 3, h * .7, '#ffb03d'); box(g, x + 5 + i * 3, base - 13 - h * .35, 3, h * .35, '#fff6dc'); }
    glow(g, x + 20, base - 34, 90, '#ff8f3d', on * (.55 + Math.sin(time * 9) * .06));
  } else if (Math.sin(time * 4) > 0) box(g, x + 17, base - 40, 6, 6, '#ffcf6b');
  box(g, x + 8, base - 57, 2, 42, '#ffffff44');
}
function drawCrate(g, x, base, color, shade, on, time) {
  const lift = Math.round(on * 13);
  if (on > .02) { shape(g, `rgba(255,243,200,${on * .35})`, [[x + 4, base - 30], [x + 46, base - 30], [x + 66, base - 84], [x - 16, base - 84]]); glow(g, x + 25, base - 34, 60, '#ffe3b0', on * .7); }
  box(g, x, base - 30, 50, 30, color); box(g, x + 41, base - 30, 9, 30, shade); box(g, x + 4, base - 24, 33, 1, shade); box(g, x + 4, base - 5, 33, 1, shade); box(g, x + 17, base - 30, 9, 30, shade); box(g, x, base - 30, 50, on > .05 ? 3 : 1, on > .05 ? '#fff6dc' : '#ffffff88');
  box(g, x - 2, base - 37 - lift, 54, 8, color); box(g, x - 2, base - 37 - lift, 54, 2, '#ffffff77'); box(g, x + 43, base - 35 - lift, 9, 6, shade); box(g, x + 19, base - 36 - lift, 5, 6, '#ffe3b0');
  if (on > .5) box(g, x + 6 + (time * 30) % 36, base - 27, 2, 2, '#fff');
}

// ---------- Space ----------
const STARS = Array.from({ length: 210 }, (_, i) => ({ x: Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1 * 1000, y: Math.abs(Math.sin(i * 78.233) * 12543.7) % 1 * 620, s: i % 11 === 0 ? 2 : 1, c: ['#fff', '#c4a8ff', '#6ff2e4', '#8d84ae'][i % 4], d: .02 + (i % 3) * .03 }));
let planetArt = null, nebulaArt = null;

function makeNebula() {
  const w = 640, h = 420, c = newCanvas(w, h), g = c.getContext('2d'), img = g.createImageData(w, h);
  const hash = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
  const noise = (x, y, wrap, tall) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), a = (p, q) => hash(p % wrap, q % tall); return (a(xi, yi) * (1 - u) + a(xi + 1, yi) * u) * (1 - v) + (a(xi, yi + 1) * (1 - u) + a(xi + 1, yi + 1) * u) * v; };
  const steps = [[11, 9, 19], [20, 14, 38], [35, 20, 64], [62, 28, 92], [104, 40, 118], [22, 44, 84]];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const n = noise(x / 80, y / 60, 8, 7) * .55 + noise(x / 32, y / 30, 20, 14) * .3 + noise(x / 16, y / 14, 40, 30) * .15;
    let k = Math.floor((n - .34) * 9.5 + ((x ^ y) & 1) * .5 + ((x >> 1 ^ y >> 1) & 1) * .25);
    k = Math.max(0, Math.min(4, k));
    if (k === 1 && n + noise(x / 40, y / 42, 16, 10) * .3 + ((x ^ y) & 1) * .1 + ((x >> 1 ^ y >> 1) & 1) * .05 > .78) k = 5;
    const i = (y * w + x) * 4; img.data[i] = steps[k][0]; img.data[i + 1] = steps[k][1]; img.data[i + 2] = steps[k][2]; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}
function makePlanet(r) {
  const c = newCanvas(r * 4, r * 2 + 8), g = c.getContext('2d'), cx = r * 2, cy = r + 4;
  const bands = ['#ffb39a', '#ff8f7a', '#e0648a', '#b94aa0', '#8a3bb0', '#5f2f9c', '#432478', '#2c1a55'];
  const ring = (front) => { for (let k = 0; k < 3; k++) for (let a = 0; a < TAU; a += .004) { if ((Math.sin(a) > 0) !== front) continue; const q = r * (1.45 + k * .16); box(g, cx + Math.cos(a) * q, cy + Math.sin(a) * q * .2 - Math.cos(a) * r * .18, 2, 1, ['#ffe3b0', '#c4a8ff', '#8a6bc4'][k]); } };
  ring(false);
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    if (x * x + y * y > r * r) continue;
    // light comes from the top left, with a dithered step between the bands
    const v = (x * .75 + y * .85) / r * 3.1 + 3 + Math.sin(y * .22 + Math.sin(x * .05) * 2) * .7 + ((x + y) & 1) * .5;
    box(g, cx + x, cy + y, 1, 1, bands[Math.max(0, Math.min(7, Math.floor(v)))]);
  }
  ring(true);
  return c;
}
function drawSpace(g, w, h, camX, time, planetX, planetY) {
  if (!nebulaArt) nebulaArt = makeNebula();
  if (!planetArt) planetArt = makePlanet(70);
  const nx = -(((camX * .06 + time * 1.5) % 640) + 640) % 640;
  for (let x = Math.round(nx); x < w; x += 640) for (let y = 0; y < h; y += 420) g.drawImage(nebulaArt, x, y);
  STARS.forEach((s, i) => {
    const x = ((s.x - camX * s.d - time * s.d * 40) % (w + 20) + w + 20) % (w + 20);
    if (Math.sin(time * 1.5 + i) > -.9) box(g, x, s.y % h, s.s, s.s, s.c);
  });
  // shooting star
  const k = time % 4.2;
  if (k < .7) { const sx = ((Math.floor(time / 4.2) * 173) % w) + k * 190, sy = 20 + (Math.floor(time / 4.2) * 67) % (h * .4) + k * 70; for (let i = 0; i < 16; i++) { g.globalAlpha = 1 - i / 16; box(g, sx - i * 3, sy - i * 1.1, 2, 1, '#fff'); } g.globalAlpha = 1; }
  g.drawImage(planetArt, Math.round(planetX - 140), Math.round(planetY - 74));
}
const SHIP = ['.......oooooo.......', '.....oowwwwwwoo.....', '....owwwccccwwwo....', '...owwwccccccwwwo...', '..owwwwwwwwwwwwggo..', '.ovvvvvvvvvvvvvvvvo.', '.owwwwwwwwwwwwwgggo.', '.oggggggggggggggggo.', '..oooooooooooooooo..'];
const SHIP_COLORS = ['#854ce6', '#ff8f7a', '#58b39a', '#ffcf6b'].map((v) => ({ o: '#1b1430', w: '#f0ecff', g: '#a99fcb', v: v, c: '#6ff2e4' }));
function drawTraffic(g, w, oy, camX, time) {
  for (let i = 0; i < 4; i++) {
    const dir = i % 2 ? -1 : 1, span = w + 260, q = ((dir * time * (22 + i * 9) - camX * (.18 + i * .05) + i * 190) % span + span) % span - 130;
    const y = oy + 44 + i * 21 + Math.sin(time + i * 2) * 3;
    g.globalCompositeOperation = 'lighter';
    for (let k = 1; k < 14; k++) { g.globalAlpha = .7 * (1 - k / 14); box(g, q + (dir > 0 ? -k * 4 : 20 + k * 4), y + 5, 4, 2, k < 4 ? '#fff6dc' : '#ff8f3d'); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    sprite(g, SHIP, q, y, SHIP_COLORS[i], dir < 0);
  }
}

// Things close to the camera slide past faster than the room
function drawFront(g, W, oy, camX, total, time) {
  const c = '#07050d', shift = camX * 1.45;
  for (let i = 0; i * 236 < total * 1.45 + 400; i++) {
    const x = i * 236 + 120 - shift;
    if (x < -90 || x > W + 90) continue;
    const k = i % 4, b = oy + ROOM_H;
    if (k === 0) { const s = Math.sin(time * 1.3 + i) * 3, y = oy + 34 + (i * 7) % 12; line(g, c, [[x, oy], [x + s, y]], 2); box(g, x + s - 6, y, 13, 4, c); box(g, x + s - 5, y + 4, 11, 12, '#ffcf6b'); box(g, x + s - 5, y + 4, 2, 12, c); box(g, x + s, y + 4, 1, 12, c); box(g, x + s + 4, y + 4, 2, 12, c); box(g, x + s - 6, y + 16, 13, 3, c); glow(g, x + s, y + 10, 44, '#ffcf6b', .6); }
    if (k === 1) for (let n = 0; n < 7; n++) { const s = Math.sin(time * 1.1 + n) * 2, h = 24 + (n * 13) % 26; shape(g, c, [[x + n * 7, b], [x + n * 7 + 6, b], [x + n * 9 - 6 + s, b - h]]); }
    if (k === 2) for (let n = 0; n < 3; n++) { g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 60 + n * 16, oy); g.quadraticCurveTo(x + n * 6, oy + 42 + n * 12 + Math.sin(time + n) * 3, x + 60 - n * 8, oy); g.stroke(); }
    if (k === 3) { box(g, x - 34, b - 26, 68, 4, c); box(g, x - 34, b - 26, 68, 1, '#4c4570'); for (let n = 0; n < 5; n++) box(g, x - 32 + n * 15, b - 24, 3, 24, c); }
  }
}

// The station from outside, for the title screen
function drawOutside(g, x, y, lit, time) {
  g.save(); g.translate(x, y);
  const mods = [[0, 10, 36, 26], [44, 2, 44, 40], [96, -10, 66, 60], [170, 0, 50, 44], [228, 6, 46, 30]];
  box(g, 20, 20, 230, 6, '#3d3560'); box(g, 20, 20, 230, 1, '#8d84ae');
  [[108, -58], [108, 62]].forEach(([px, py]) => {
    box(g, px + 18, py > 0 ? 48 : -20, 4, 16, '#8d84ae');
    for (let i = 0; i < 2; i++) { const sx = px - 34 + i * 58; box(g, sx, py, 50, 34, '#1c1730'); for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) { const shine = Math.floor(time * 6) % 26 === a + b + i * 5; box(g, sx + 2 + a * 9.6, py + 2 + b * 10.6, 8, 9, shine ? '#c4a8ff' : '#3a2f9c'); box(g, sx + 2 + a * 9.6, py + 2 + b * 10.6, 8, 1, '#7d74e0'); } }
    box(g, px - 34, py + 16, 108, 2, '#8d84ae');
  });
  mods.forEach(([mx, my, w, h], i) => {
    box(g, mx, my, w, h, '#4a4172'); box(g, mx, my, w, 2, '#d8d1ee'); box(g, mx, my + 2, w, 4, '#6a5f96'); box(g, mx, my + h - 8, w, 8, '#2b2446'); box(g, mx, my, 1, h, '#8d84ae'); box(g, mx + w - 4, my + 2, 4, h - 2, '#2b2446');
    const n = Math.floor((w - 8) / 10);
    for (let k = 0; k < n; k++) { const on = lit[i] || Math.sin(time * 1.3 + i * 4 + k * 9) > .93; box(g, mx + 5 + k * 10, my + h / 2 - 4, 6, 6, on ? '#ffe3b0' : '#15112a'); }
    if (lit[i]) glow(g, mx + w / 2, my + h / 2, 40, '#ffe3b0', .3);
  });
  box(g, 128, -28, 2, 18, '#8d84ae');
  if (Math.sin(time * 4) > 0) { box(g, 127, -31, 4, 3, '#ff5a6e'); glow(g, 129, -30, 18, '#ff5a6e', .8); }
  g.restore();
}
