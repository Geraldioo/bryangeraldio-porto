// ============================================================
// THE READING VERSION, and small pieces of HTML shared with the walk
// ============================================================

const tags = (list) => `<ul class="tags">${list.map((x, i) => `<li style="--i:${i}">${x}</li>`).join('')}</ul>`;
const out = (url, text, cls) => `<a class="btn ${cls || ''}" href="${url}" target="_blank" rel="noopener">${text}</a>`;
const mailRow = () => `<div class="mail"><a href="mailto:${PROFILE.email}">${PROFILE.email}</a><button type="button" data-copy>${L().copy}</button></div>`;
const linkRow = () => PROFILE.links.map((l) => out(l.url, l.name)).join('');
const certList = () => `<ul class="certs">${CERTS.map((c, i) => `<li style="--i:${i}"><a href="https://www.hackerrank.com/certificates/${c.code}" target="_blank" rel="noopener"><span>${c.name}</span><span aria-hidden="true">↗</span></a></li>`).join('')}</ul>`;
const shot = (p) => `<div class="shot">${p.img ? `<img src="${p.img}" alt="${p.title}">` : '<canvas width="30" height="14" data-poster></canvas>'}</div>`;
// The company logo on a white plate, or the pixel icon when there is no logo
const mark = (o) => (o.logo ? `<div class="logo"><img src="${o.logo}" alt="Logo ${o.title}"></div>` : `<canvas width="14" height="13" data-icon="${o.icon}"></canvas>`);
function paintPosters(root) {
  root.querySelectorAll('[data-poster]').forEach((c) => { const g = c.getContext('2d'); box(g, 0, 0, 30, 14, '#3a1d74'); box(g, 6, 0, 18, 14, '#ffe3b0'); drawIcon(g, 'list', 9, 2, '#854ce6'); });
}
// A heading whose letters can move one by one. Screen readers get the whole word.
function letters(text) {
  let n = 0;
  return `<span class="sr">${text}</span><span aria-hidden="true" class="letters">${text.split(' ').map((w) => `<span class="word">${[...w].map((c) => `<b style="--i:${n++}">${c}</b>`).join('')}</span>`).join(' ')}</span>`;
}

let watcher = null, readerRun = 0;
function renderReader() {
  if ($('reader').hidden) return;
  const x = L(), ids = ['projects', 'work', 'background', 'contact'];
  $('reader').innerHTML = `
  <div class="bar"><div class="bar-in">
    <nav>${ids.map((id, i) => `<a href="#${id}">${x.nav[i]}</a>`).join('')}</nav>
    <div class="row"><button type="button" data-lang>${save.lang === 'en' ? 'Indonesia' : 'English'}</button><button type="button" class="main" data-game>${x.playShort}</button></div></div>
    <div class="track"><i></i><canvas id="walker" width="17" height="11"></canvas></div>
  </div>
  <header class="hero"><canvas class="sky" id="sky"></canvas><div class="a"><h1>${letters(PROFILE.name)}</h1><p class="rise" style="--i:4"><strong>${tr(PROFILE.role)}</strong></p><p class="rise" style="--i:6">${tr(PROFILE.about)}</p><div class="row rise" style="--i:8">${out(PROFILE.links[1].url, 'GitHub', 'main')}${out(PROFILE.links[0].url, 'LinkedIn', 'main')}</div></div><div class="me"><img src="${PROFILE.photo}" alt="${PROFILE.name}"></div></header>
  <section id="projects"><h2 class="a">${letters(x.hProjects)}</h2><div class="works">${[...PROJECTS].reverse().map((p) => `<article class="a">${shot(p)}<div class="txt"><h3>${p.title}</h3><p class="when">${tr(p.date)}</p><p>${tr(p.text)}</p>${tags(p.tech)}${p.url ? out(p.url, tr(p.link)) : ''}</div></article>`).join('')}</div></section>
  <section id="work"><h2 class="a">${letters(x.hWork)}</h2>${[...JOBS].reverse().map((j) => `<div class="a lead">${j.logo ? mark(j) : ''}<p><strong>${j.title}</strong><br><span class="when">${tr(j.sub)}</span></p><p>${tr(j.text)}</p></div>`).join('')}<div class="jobs">${[...MISSIONS].reverse().map((m, i) => `<article class="a" style="--c:${['#58b39a', '#e0a845', '#5f8fe0', '#d9694f'][i % 4]}">${mark(m)}<h3>${m.title}</h3><p class="when">${tr(m.role)}, ${tr(m.date)}</p><p>${tr(m.text)}</p>${tags(m.tech)}</article>`).join('')}</div></section>
  <section id="background"><h2 class="a">${letters(x.hBack)}</h2><ol class="steps a">${['grafika', 'andika', 'hacktiv8', 'unpam'].map((k, i) => `<li style="--i:${i}">${mark(STORY[k])}<h3>${STORY[k].title}</h3><p class="when">${tr(STORY[k].sub)}</p><p>${tr(STORY[k].text)}</p></li>`).join('')}</ol>
  <div class="split"><div class="a"><h3>${x.hSkills}</h3><dl class="skillset">${SKILLS.map((s) => `<dt>${tr(s.name)}</dt><dd>${tags(s.items)}</dd>`).join('')}</dl></div><div class="a"><h3>${x.hCerts}</h3><p class="when">${x.certNote}</p>${certList()}</div></div></section>
  <footer id="contact" class="a"><h2>${letters(x.hContact)}</h2>${mailRow()}<div class="row">${linkRow()}</div><canvas class="ground" id="ground"></canvas></footer>`;
  paintPosters($('reader'));
  $('reader').querySelectorAll('[data-icon]').forEach((c) => drawIcon(c.getContext('2d'), c.dataset.icon, 1, 1, '#ffffff'));
  animateReader();
}

function animateReader() {
  const root = $('reader'), run = ++readerRun;
  // each block plays its animation when it scrolls into view
  if (watcher) watcher.disconnect();
  root.classList.toggle('anim', !calm && 'IntersectionObserver' in window);
  watcher = 'IntersectionObserver' in window ? new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); watcher.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' }) : null;
  if (watcher) root.querySelectorAll('.a').forEach((n) => watcher.observe(n));

  // screenshots tilt towards the mouse
  if (!calm) root.querySelectorAll('.works .shot').forEach((n) => {
    n.onpointermove = (e) => { const r = n.getBoundingClientRect(); n.style.transform = `perspective(900px) rotateY(${((e.clientX - r.left) / r.width - .5) * 14}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * 12}deg) scale(1.03)`; };
    n.onpointerleave = () => { n.style.transform = ''; };
  });

  // moving pictures: sky behind the hero, drone on the progress line, pilot in the footer
  const sky = $('sky'), walker = $('walker'), ground = $('ground'), wg = walker.getContext('2d');
  let lastY = scrollY, back = false;
  const size = (c) => { const w = Math.ceil(c.clientWidth / 3), h = Math.ceil(c.clientHeight / 3); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c.getContext('2d'); };
  const seen = (c) => { const r = c.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
  const draw = (now) => {
    if (run !== readerRun || $('reader').hidden) return;
    const s = calm ? 1 : now / 1000, max = Math.max(1, document.documentElement.scrollHeight - innerHeight), k = Math.min(1, scrollY / max), d = scrollY - lastY;
    lastY = scrollY;
    if (Math.abs(d) > .5) back = d < 0;
    walker.parentElement.style.setProperty('--k', k);
    wg.clearRect(0, 0, 17, 11);
    drawDrone(wg, 3, 3 + (Math.sin(s * 3) > 0 ? 1 : 0), back, s);
    if (seen(sky)) {
      const g = size(sky), w = sky.width, h = sky.height;
      g.clearRect(0, 0, w, h);
      if (!planetArt) planetArt = makePlanet(70);
      g.drawImage(planetArt, Math.round(w * (w > 270 ? .76 : .5) - 140 + Math.sin(s * .3) * 4), Math.round(h * (w > 270 ? .5 : .72) - 74 + Math.sin(s * .5) * 3 + scrollY * .06));
      STARS.forEach((q, i) => { if (i % 2) return; const tw = Math.sin(s * 2 + i); if (tw > -.6) box(g, ((q.x - s * q.d * 90) % w + w) % w, q.y % h, q.s + (tw > .8), q.s + (tw > .8), i % 4 ? '#e6d8ff' : '#6ff2e4'); });
      const fx = (s * 26) % (w + 120) - 60; for (let n = 1; n < 12; n++) { g.globalAlpha = 1 - n / 12; box(g, fx - n * 4, h * .04 + 5, 4, 2, '#ffe3b0'); } g.globalAlpha = 1; drawArrival(g, w, h, now); sprite(g, SHIP, fx, h * .04 + Math.sin(s * 2) * 2, SHIP_COLORS[1]);
    }
    if (seen(ground)) {
      const g = size(ground), w = ground.width, h = ground.height;
      g.clearRect(0, 0, w, h);
      box(g, 0, h - 6, w, 6, '#08201f'); for (let i = 0; i < w; i += 12) box(g, i, h - 4, 6, 1, '#2c9aa6');
      const px = (s * 24) % (w + 60) - 30;
      drawPilot(g, Math.round(px), h - 27, ['walk1', 'stand', 'walk2', 'stand'][Math.floor(s * 7) % 4], false, s);
      drawDrone(g, Math.round(px - 22), Math.round(h - 44 + Math.sin(s * 3) * 3), false, s);
      for (let i = 0; i < 14; i++) { const q = (s * .4 + i / 14) % 1; box(g, (i * 97) % w, (h - 10) * (1 - q), 2, 2, ['#08201f', '#854ce6', '#ffffff'][i % 3]); }
    }
    if (!calm) requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}
