/* =========================================================
   ESTRELLAS AL HACER CLIC
   Cada clic lanza un estallido de estrellas alrededor del cursor.
   ========================================================= */
(function () {
  'use strict';

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COLORS_LIGHT = ['#6e189b', '#9e23b2', '#6f6de9', '#8e9be0', '#c04fd6'];
  const COLORS_DARK = ['#fbe6ed', '#c04fd6', '#8e9be0', '#6f6de9', '#f9d7e5'];
  const COUNT = reduceMotion ? 6 : 16;   // estrellas por clic
  const GRAVITY = 0.12;
  const FRICTION = 0.965;

  const canvas = document.createElement('canvas');
  canvas.className = 'stars-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let w = 0, h = 0, dpr = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  addEventListener('resize', resize);

  const stars = [];
  let running = false;

  // Estrella de n puntas centrada en 0,0
  function starPath(points, outer, inner) {
    ctx.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (Math.PI / points) * i - Math.PI / 2;
      i === 0 ? ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
  }

  function burst(x, y) {
    const dark = document.documentElement.dataset.theme === 'dark';
    const palette = dark ? COLORS_DARK : COLORS_LIGHT;
    const offset = Math.random() * Math.PI * 2;
    for (let i = 0; i < COUNT; i++) {
      const angle = offset + (Math.PI * 2 * i) / COUNT + (Math.random() - 0.5) * 0.5;
      const speed = reduceMotion ? 1.5 : 2.5 + Math.random() * 4.5;
      const size = 4 + Math.random() * 7;
      stars.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (reduceMotion ? 0 : 1.6),
        size,
        points: Math.random() < 0.7 ? 5 : 4,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.25,
        color: palette[(Math.random() * palette.length) | 0],
        life: 1,
        decay: 0.012 + Math.random() * 0.014,
        twinkle: Math.random() * Math.PI * 2
      });
    }
    // destello central
    stars.push({ flash: true, x, y, r: 2, life: 1 });
    if (!running) { running = true; requestAnimationFrame(tick); }
  }

  function tick() {
    ctx.clearRect(0, 0, w, h);
    for (let i = stars.length - 1; i >= 0; i--) {
      const s = stars[i];
      if (s.flash) {
        s.r += 2.6; s.life -= 0.07;
        if (s.life <= 0) { stars.splice(i, 1); continue; }
        ctx.globalAlpha = s.life * 0.6;
        ctx.strokeStyle = document.documentElement.dataset.theme === 'dark' ? '#fbe6ed' : '#9e23b2';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.stroke();
        continue;
      }
      s.vx *= FRICTION; s.vy = s.vy * FRICTION + GRAVITY;
      s.x += s.vx; s.y += s.vy;
      s.rot += s.vr;
      s.life -= s.decay;
      s.twinkle += 0.3;
      if (s.life <= 0) { stars.splice(i, 1); continue; }

      const scale = Math.min(1, s.life * 1.6) * (0.85 + Math.sin(s.twinkle) * 0.15);
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);
      ctx.scale(scale, scale);
      ctx.globalAlpha = Math.min(1, s.life * 1.4);
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 8;
      ctx.fillStyle = s.color;
      starPath(s.points, s.size, s.size * (s.points === 4 ? 0.38 : 0.45));
      ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    if (stars.length) requestAnimationFrame(tick);
    else { running = false; ctx.clearRect(0, 0, w, h); }
  }

  // pointerdown responde al instante en ratón y en pantallas táctiles
  document.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    burst(e.clientX, e.clientY);
  }, { passive: true });
})();
