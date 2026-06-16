import './style.css';

// ── Design tokens ────────────────────────────────────────────────────────────

const C = {
  gold:   '#F5C84A',
  rose:   '#F07A8A',
  coral:  '#F0855A',
  silver: '#C8D8F0',
};

// ── Note content ─────────────────────────────────────────────────────────────

const NOTE = [
  { t: 'line',  s: 'Lessgooo, Demo Day is finally done.' },
  { t: 'line',  s: "I've been looking forward to saying that for so long." },
  { t: 'blank' },
  { t: 'line',  s: "I'm really proud of you. Not because of today specifically," },
  { t: 'line',  s: "but because I've seen how much work, energy and work" },
  { t: 'line',  s: "you've put into everything leading up to it." },
  { t: 'line',  s: 'Getting to watch you go through all of it' },
  { t: 'line',  s: 'has honestly been really special.' },
  { t: 'line',  s: 'You always give things your all,' },
  { t: 'line',  s: "and it's one of the things I admire most about you." },
  { t: 'blank' },
  { t: 'line',  s: "I'm just very, very proud of you." },
  { t: 'line',  s: 'Love you pilkusiiiii', last: true },
];

// ── Canvas ───────────────────────────────────────────────────────────────────

const canvas = document.getElementById('canvas');
const ctx    = canvas.getContext('2d');
let W = 0, H = 0;

function resize() {
  W = canvas.width  = window.innerWidth;
  H = canvas.height = window.innerHeight;
}
resize();
window.addEventListener('resize', resize);

// ── Helpers ──────────────────────────────────────────────────────────────────

const wait  = (ms) => new Promise((r) => setTimeout(r, ms));
const rand  = (a, b) => a + Math.random() * (b - a);
const randI = (a, b) => Math.floor(rand(a, b + 1));

function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 0xff},${n & 0xff},${a.toFixed(3)})`;
}

// ── Ambient particle field (cosmic stars) ─────────────────────────────────────
// Each particle twinkling at its own rate, with subtle colour variation.

const dust = [];
let frameCount = 0;

function initDust() {
  for (let i = 0; i < 90; i++) {
    const large = i < 4;                          // 4 larger foreground motes
    const spd   = large ? rand(0.02, 0.08) : rand(0.05, 0.24);
    const ang   = rand(0, Math.PI * 2);

    // Subtle colour variation: mostly silver, some warm, some cool
    const v = Math.random();
    let cr, cg, cb;
    if (v < 0.68) {
      cr = Math.round(rand(188, 215)); cg = Math.round(rand(210, 238)); cb = Math.round(rand(235, 255));
    } else if (v < 0.88) {
      cr = Math.round(rand(215, 240)); cg = Math.round(rand(208, 228)); cb = Math.round(rand(178, 205));
    } else {
      cr = Math.round(rand(170, 196)); cg = Math.round(rand(196, 222)); cb = Math.round(rand(245, 255));
    }

    const baseA = large ? rand(0.08, 0.18) : rand(0.10, 0.42);

    dust.push({
      x:  rand(0, W),
      y:  rand(0, H),
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd,
      r:  large ? rand(2.4, 4.0) : rand(0.4, 2.2),
      baseA,
      a:  baseA,
      cr, cg, cb,
      twinkleFreq:  rand(0.006, 0.030),
      twinklePhase: rand(0, Math.PI * 2),
    });
  }
}

function tickDust() {
  for (const p of dust) {
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < 0)      p.x = W;
    else if (p.x > W) p.x = 0;
    if (p.y < 0)      p.y = H;
    else if (p.y > H) p.y = 0;
    // Each star breathes at its own pace
    p.a = p.baseA * (0.68 + 0.32 * Math.sin(frameCount * p.twinkleFreq + p.twinklePhase));
  }
}

function drawDust() {
  for (const p of dust) {
    // Soft halo for the larger foreground motes
    if (p.r > 2.0) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 3.2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.cr},${p.cg},${p.cb},${(p.a * 0.10).toFixed(3)})`;
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${p.cr},${p.cg},${p.cb},${p.a.toFixed(3)})`;
    ctx.fill();
  }
}

// ── Shooting stars ────────────────────────────────────────────────────────────

const shootingStars = [];
let nextShot = 240;   // first one fires around frame 240 (~4s in)

function tickShootingStars() {
  if (frameCount >= nextShot) {
    const fromLeft = Math.random() > 0.5;
    const ang = fromLeft ? rand(-0.18, 0.28) : Math.PI + rand(-0.28, 0.18);
    const spd = rand(11, 17);
    shootingStars.push({
      x:     fromLeft ? -30 : W + 30,
      y:     rand(H * 0.04, H * 0.52),
      vx:    Math.cos(ang) * spd,
      vy:    Math.sin(ang) * spd + rand(-1.2, 1.2),
      trail: [],
    });
    nextShot = frameCount + randI(260, 480);  // next in ~4–8 s
  }

  for (let i = shootingStars.length - 1; i >= 0; i--) {
    const s = shootingStars[i];
    s.trail.push({ x: s.x, y: s.y });
    if (s.trail.length > 24) s.trail.shift();
    s.x += s.vx;
    s.y += s.vy;
    if (s.x < -100 || s.x > W + 100 || s.y < -100 || s.y > H + 100)
      shootingStars.splice(i, 1);
  }
}

function drawShootingStars() {
  for (const s of shootingStars) {
    for (let t = 0; t < s.trail.length; t++) {
      const frac = (t + 1) / s.trail.length;
      ctx.beginPath();
      ctx.arc(s.trail[t].x, s.trail[t].y, frac * 1.4, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(210,228,255,${(frac * 0.65).toFixed(3)})`;
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(s.x, s.y, 1.8, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(225,240,255,0.95)';
    ctx.fill();
  }
}

// ── Firework sparks ───────────────────────────────────────────────────────────

const sparks = [];

function burst(x, y, color, count) {
  flashAt(x, y, color);   // radial flash at origin
  for (let i = 0; i < count; i++) {
    const ang = rand(0, Math.PI * 2);
    const spd = rand(2.5, 7.0);
    sparks.push({
      x, y,
      vx:    Math.cos(ang) * spd,
      vy:    Math.sin(ang) * spd,
      color,
      a:     1,
      r:     rand(1.2, 3.2),
      decay: rand(0.009, 0.016),
      trail: [],
    });
  }
}

function tickSparks() {
  for (let i = sparks.length - 1; i >= 0; i--) {
    const p = sparks[i];
    p.trail.push({ x: p.x, y: p.y });
    if (p.trail.length > 4) p.trail.shift();
    p.vy += 0.06;
    p.x  += p.vx;
    p.y  += p.vy;
    p.a  -= p.decay;
    if (p.a <= 0) sparks.splice(i, 1);
  }
}

function drawSparks() {
  for (const p of sparks) {
    for (let t = 0; t < p.trail.length; t++) {
      const ta = p.a * ((t + 1) / p.trail.length) * 0.32;
      ctx.beginPath();
      ctx.arc(p.trail[t].x, p.trail[t].y, p.r * 0.52, 0, Math.PI * 2);
      ctx.fillStyle = rgba(p.color, ta);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = rgba(p.color, p.a);
    ctx.fill();
  }
}

// ── Burst flash ───────────────────────────────────────────────────────────────

const flashes = [];

function flashAt(x, y, color) {
  flashes.push({ x, y, color, a: 0.70, r: 10 });
}

function tickFlashes() {
  for (let i = flashes.length - 1; i >= 0; i--) {
    const f = flashes[i];
    f.r += 6;
    f.a -= 0.048;
    if (f.a <= 0) flashes.splice(i, 1);
  }
}

function drawFlashes() {
  for (const f of flashes) {
    const n = parseInt(f.color.slice(1), 16);
    const r = n >> 16, g = (n >> 8) & 0xff, b = n & 0xff;
    const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
    grad.addColorStop(0,   `rgba(${r},${g},${b},${f.a.toFixed(3)})`);
    grad.addColorStop(0.4, `rgba(${r},${g},${b},${(f.a * 0.28).toFixed(3)})`);
    grad.addColorStop(1,   `rgba(${r},${g},${b},0)`);
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
  }
}

// ── Render loop ───────────────────────────────────────────────────────────────

function frame() {
  frameCount++;
  ctx.clearRect(0, 0, W, H);
  tickDust();
  drawDust();
  tickShootingStars();
  drawShootingStars();
  tickSparks();
  drawSparks();
  tickFlashes();
  drawFlashes();
  requestAnimationFrame(frame);
}

// ── Heart constellation ───────────────────────────────────────────────────────

/*
 * Parametric heart: x = 16sin³(t), y = 13cos(t) − 5cos(2t) − 2cos(3t) − cos(4t)
 * Y range: lobes ≈ +11.5, bottom ≈ −17  →  total height ≈ 28.5 units
 * Desktop scale 7.7 → ≈220px  |  Mobile scale 5.5 → ≈157px
 */
function heartPoints(n) {
  const mobile = W < 768;
  const scale  = mobile ? 5.5 : 7.7;
  const cx = W * 0.50;
  const cy = H * 0.47;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t  = (i / n) * Math.PI * 2;
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    pts.push({ x: cx + hx * scale, y: cy - hy * scale });
  }
  return pts;
}

function launchStars() {
  const layer  = document.getElementById('stars-layer');
  layer.innerHTML = '';

  const pts    = heartPoints(30);
  const glyphs = ['✦', '✦', '•', '✦', '•'];

  pts.forEach((pt, i) => {
    const el = document.createElement('span');
    el.className   = 'star';
    el.textContent = glyphs[i % glyphs.length];

    // Bigger glyphs for stronger glow
    el.style.fontSize = (i % 3 === 0) ? '15px' : '9px';
    el.style.left     = `${pt.x}px`;
    el.style.top      = `${pt.y}px`;

    // Start off-screen at top with random drift
    const startX  = rand(W * 0.05, W * 0.95);
    const startY  = -24;
    const driftX  = rand(-35, 35);
    const initRot = rand(-45, 45);
    el.style.transform = `translate(${startX - pt.x + driftX}px, ${startY - pt.y}px) rotate(${initRot}deg)`;

    layer.appendChild(el);

    const duration = rand(0.85, 1.45);
    const stagger  = i * 215;

    setTimeout(() => {
      el.style.transition = `transform ${duration}s cubic-bezier(0.15, 0, 0.28, 1), opacity 0.5s ease`;
      el.style.opacity    = '0.9';
      el.style.transform  = 'translate(0, 0) rotate(0deg)';

      // Arrival twinkle → then start infinite shimmer
      setTimeout(() => {
        el.style.animation = 'twinkle 0.22s ease-in-out';
        el.addEventListener('animationend', () => {
          const dur = rand(1.8, 3.8).toFixed(1);
          const del = rand(0, 2.2).toFixed(1);
          el.style.animation = `star-shimmer ${dur}s ease-in-out ${del}s infinite`;
          el.style.opacity   = '0.9';
        }, { once: true });
      }, Math.round(duration * 1000) + 30);

    }, stagger);
  });

  return 29 * 215 + Math.round(1.45 * 1000) + 80;
}

// ── Heart pulse ───────────────────────────────────────────────────────────────

const GLOW_GOLD   = '0 0 3px rgba(245,200,74,1), 0 0 12px rgba(245,200,74,0.95), 0 0 28px rgba(245,200,74,0.65)';
const GLOW_ROSE   = '0 0 3px rgba(240,122,138,1), 0 0 12px rgba(240,122,138,0.95), 0 0 28px rgba(240,122,138,0.65)';
const GLOW_SILVER = '0 0 3px rgba(200,216,240,1), 0 0 10px rgba(200,216,240,0.9), 0 0 22px rgba(200,216,240,0.55), 0 0 44px rgba(200,216,240,0.22)';

function pulseHeart() {
  const layer = document.getElementById('stars-layer');
  const stars = layer.querySelectorAll('.star');

  layer.style.animation = 'heart-pulse-scale 1.8s ease-in-out';
  layer.addEventListener('animationend', () => {
    layer.style.animation = '';
  }, { once: true });

  function recolour(color, shadow) {
    stars.forEach((s) => {
      s.style.transition  = 'color 0.5s ease, text-shadow 0.5s ease';
      s.style.color       = color;
      s.style.textShadow  = shadow;
    });
  }

  recolour(C.gold,   GLOW_GOLD);
  setTimeout(() => recolour(C.rose,   GLOW_ROSE),   450);
  setTimeout(() => recolour(C.gold,   GLOW_GOLD),   900);
  setTimeout(() => recolour(C.silver, GLOW_SILVER), 1500);
}

// ── Falling hearts ────────────────────────────────────────────────────────────

function spawnFallingHeart() {
  const layer = document.getElementById('hearts-layer');
  const el    = document.createElement('span');
  el.className    = 'falling-heart';
  el.textContent  = '♥';
  el.style.left            = `${rand(4, 96)}%`;
  el.style.fontSize        = `${rand(11, 18)}px`;
  el.style.color           = Math.random() > 0.32 ? '#F07A8A' : '#F5C84A';
  el.style.animationDuration = `${rand(4.5, 7.5).toFixed(1)}s`;
  layer.appendChild(el);
  el.addEventListener('animationend', () => el.remove(), { once: true });
}

function startHeartRain() {
  let stopped = false;
  function loop() {
    if (stopped) return;
    spawnFallingHeart();
    setTimeout(loop, rand(370, 680));
  }
  loop();
  return () => { stopped = true; };
}

// ── Note — word-by-word reveal ────────────────────────────────────────────────

function buildNote() {
  const noteEl = document.getElementById('note');
  noteEl.innerHTML = '';
  const words = [];

  NOTE.forEach((item) => {
    if (item.t === 'blank') {
      const b = document.createElement('span');
      b.className = 'note-blank';
      noteEl.appendChild(b);
      return;
    }

    const lineEl = document.createElement('span');
    lineEl.className = 'note-line';

    item.s.split(' ').forEach((w, wi, arr) => {
      const span = document.createElement('span');
      span.className   = 'word';
      span.textContent = w + (wi < arr.length - 1 ? ' ' : '');
      lineEl.appendChild(span);
      words.push({ el: span, last: !!item.last });
    });

    noteEl.appendChild(lineEl);
  });

  return words;
}

function revealWords(words) {
  return new Promise((resolve) => {
    let ms = 0;
    let lastLineStarted = false;

    words.forEach((tok, i) => {
      if (tok.last && !lastLineStarted) {
        lastLineStarted = true;
        ms += 820;
      }
      const t = ms;
      setTimeout(() => {
        tok.el.classList.add('visible');
        if (i === words.length - 1) setTimeout(resolve, 600);
      }, t);
      ms += 120;
    });
  });
}

// ── Timeline ─────────────────────────────────────────────────────────────────

async function run() {

  // Phase 0 — arrival, particles alive
  initDust();
  requestAnimationFrame(frame);
  await wait(1200);

  // Phase 1 — all fireworks at once (6 bursts, 130ms stagger)
  const bx = [
    rand(W * 0.15, W * 0.38),  rand(W * 0.62, W * 0.85),
    rand(W * 0.35, W * 0.55),  rand(W * 0.20, W * 0.44),
    rand(W * 0.56, W * 0.80),  W * 0.50,
  ];
  const by = [
    rand(H * 0.12, H * 0.38),  rand(H * 0.12, H * 0.38),
    rand(H * 0.10, H * 0.30),  rand(H * 0.30, H * 0.52),
    rand(H * 0.30, H * 0.52),  H * 0.20,
  ];
  const bc = [C.gold, C.coral, C.rose, C.gold, C.coral, C.rose];
  const bn = [105, 110, 98, 108, 102, 155];

  bx.forEach((x, i) => setTimeout(() => burst(x, by[i], bc[i], bn[i]), i * 130));

  await wait(3500);   // let all sparks fade

  // Phase 2 — sky settles
  await wait(1500);

  // Phase 3 — stars fall into heart
  const starsSettleMs = launchStars();
  await wait(starsSettleMs);

  // Phase 4 — heart pulse
  pulseHeart();
  await wait(1800);

  // Dim heart so note can breathe
  const starsLayer = document.getElementById('stars-layer');
  starsLayer.style.transition = 'opacity 1.4s ease';
  starsLayer.style.opacity    = '0.3';
  await wait(1500);

  // Phase 5 — paper settles in, then note reveals word by word
  document.getElementById('note-paper').classList.add('visible');
  await wait(700);   // let the card finish sliding into place

  startHeartRain();
  const wordTokens = buildNote();
  await revealWords(wordTokens);

  // Phase 6 — made with love
  await wait(2000);
  document.getElementById('footer').style.opacity = '1';
}

run();
