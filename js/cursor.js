// Puntero del sitio: en cada visita aparece uno de cuatro al azar (nunca el mismo que la visita anterior).
// Solo con ratón y con el movimiento activado; en táctil o con movimiento apagado se usa el nativo.
import { AWAKE, SLEEP, drawSprite } from './sprite.js';

export const KINDS = ['bloque', 'corchetes', 'tux', 'rastro'];
const KEY = 'kp-cursor-last';
const fine = matchMedia('(hover: hover) and (pointer: fine)');
const html = document.documentElement;
const lerp = (a, b, k) => a + (b - a) * k;
const put = (n, x, y, extra = '') => { n.style.transform = `translate(${x}px, ${y}px)${extra}`; };

let layer, canvas, kind = null, api = {}, raf = 0, opts = null;
const st = { x: -100, y: -100, box: null, hot: false, pressed: false, seen: false };

/** Elemento clicable bajo el puntero, si tiene un tamaño razonable para enmarcarlo. */
function target(t) {
  const b = t?.closest?.('a, button, input, textarea, select, label, [data-cmd], [role="button"], .tx-chip');
  if (!b) return null;
  const r = b.getBoundingClientRect();
  return r.width > 560 || r.height > 160 ? null : b;
}

const MAKERS = {
  // el original: bloque cian de terminal con rastro de puntos; anillo sobre lo clicable
  bloque() {
    html.classList.add('kp-nocur');
    const b = add('kp-block');
    let last = 0;
    return {
      move() {
        put(b, st.x, st.y);
        b.classList.toggle('ring', !!st.box);
        const now = performance.now();
        if (!st.box && now - last > 45) {
          last = now;
          const d = add('kp-dot', '·');
          put(d, st.x + 1, st.y + 2);
          d.addEventListener('animationend', () => d.remove());
        }
      },
      destroy() { html.classList.remove('kp-nocur'); },
    };
  },

  corchetes() {
    html.classList.add('kp-nocur');
    const cs = ['tl', 'tr', 'bl', 'br'].map((k) => add(`kp-corner ${k}`));
    const pt = add('kp-pt');
    const box = { x: st.x - 12, y: st.y - 12, w: 24, h: 24 };
    return {
      frame() {
        put(pt, st.x, st.y);
        let tx = st.x - 12, ty = st.y - 12, tw = 24, th = 24;
        if (st.box) { const b = st.box.getBoundingClientRect(); tx = b.left - 5; ty = b.top - 5; tw = b.width + 10; th = b.height + 10; }
        if (st.pressed) { tx += tw * 0.05; ty += th * 0.05; tw *= 0.9; th *= 0.9; }
        const k = st.box ? 0.25 : 0.3;
        box.x = lerp(box.x, tx, k); box.y = lerp(box.y, ty, k); box.w = lerp(box.w, tw, k); box.h = lerp(box.h, th, k);
        put(cs[0], box.x, box.y); put(cs[1], box.x + box.w - 9, box.y);
        put(cs[2], box.x, box.y + box.h - 9); put(cs[3], box.x + box.w - 9, box.y + box.h - 9);
      },
      destroy() { html.classList.remove('kp-nocur'); },
    };
  },

  tux() {
    const w = add('kp-tux', '<span class="say"></span><svg viewBox="0 0 18 19" shape-rendering="crispEdges" class="tx-tux"></svg>');
    const svg = w.querySelector('svg'), say = w.querySelector('.say');
    drawSprite(svg, AWAKE);
    let x = st.x, y = st.y, idle = performance.now(), asleep = false;
    const wake = () => { if (asleep) { asleep = false; drawSprite(svg, AWAKE); } idle = performance.now(); };
    return {
      move() { wake(); say.textContent = st.box ? '!' : ''; say.className = `say${st.box ? ' on' : ''}`; },
      down() { wake(); w.classList.remove('jump'); void w.offsetWidth; w.classList.add('jump'); },
      frame(now) {
        const tx = st.x + 14, ty = st.y + 16;
        if (Math.abs(tx - x) > 2) w.classList.toggle('flip', tx < x);
        x = lerp(x, tx, 0.08); y = lerp(y, ty, 0.08);
        put(w, x, y);
        if (!asleep && now - idle > 4000) { asleep = true; drawSprite(svg, SLEEP); say.textContent = 'z'; say.className = 'say on z'; }
      },
    };
  },

  rastro() {
    canvas.hidden = false;
    const g = canvas.getContext('2d');
    const GL = '01{}/#*<>$+';
    const COL = ['#4fd6be', '#c3e88d', '#86e1fc', '#c099ff', '#fca7ea'];
    const LIGHT = ['#0b6e5d', '#4a6128', '#006580', '#7038cc', '#9a2f8f'];
    let ps = [], lx = null, ly = null, n = 0;
    const resize = () => { const d = Math.min(2, devicePixelRatio || 1); canvas.width = innerWidth * d; canvas.height = innerHeight * d; g.setTransform(d, 0, 0, d, 0, 0); };
    resize(); addEventListener('resize', resize);
    const MAX = 10; // rastro corto: como mucho 10 símbolos detrás del puntero (sale el más viejo)
    const spawn = (x, y, vx = 0, vy = 0.4, burst = false) => {
      const pal = html.dataset.theme === 'light' ? LIGHT : COL;
      if (!burst) { const trail = ps.filter((p) => !p.burst); if (trail.length >= MAX) ps.splice(ps.indexOf(trail[0]), 1); }
      ps.push({ x, y, vx, vy, life: 1, burst, ch: GL[(Math.random() * GL.length) | 0], c: pal[(n++ >> 2) % pal.length] });
    };
    return {
      move() {
        if (lx === null) { lx = st.x; ly = st.y; }
        const d = Math.hypot(st.x - lx, st.y - ly);
        for (let i = 14; i < d; i += 14) spawn(lerp(lx, st.x, i / d), lerp(ly, st.y, i / d));
        if (d >= 14) { lx = st.x; ly = st.y; }
      },
      down() { for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.28; spawn(st.x, st.y, Math.cos(a) * 2.2, Math.sin(a) * 2.2, true); } },
      frame() {
        g.clearRect(0, 0, innerWidth, innerHeight);
        if (!ps.length) return;
        g.font = '600 13px "JetBrains Mono", monospace';
        ps = ps.filter((p) => (p.life -= 0.025) > 0);
        for (const p of ps) { p.x += p.vx; p.y += p.vy; p.vx *= 0.94; p.vy = p.vy * 0.94 + 0.05; g.globalAlpha = p.life; g.fillStyle = p.c; g.fillText(p.ch, p.x, p.y); }
        g.globalAlpha = 1;
      },
      destroy() { removeEventListener('resize', resize); g.clearRect(0, 0, innerWidth, innerHeight); canvas.hidden = true; },
    };
  },
};

function add(cls, inner = '') { const d = document.createElement('div'); d.className = cls; if (inner) d.innerHTML = inner; layer.append(d); return d; }
const enabled = () => fine.matches && opts.motionOn();

function apply() {
  api.destroy?.();
  api = {};
  layer.innerHTML = '';
  cancelAnimationFrame(raf);
  if (!enabled() || !kind || kind === 'nativo') return;
  api = MAKERS[kind]();
  layer.style.opacity = st.seen ? 1 : 0;
  const loop = (now) => { api.frame?.(now); raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop);
}

/** Elige uno al azar distinto del anterior. */
function pick() {
  let last = null;
  try { last = localStorage.getItem(KEY); } catch {}
  const pool = KINDS.filter((k) => k !== last);
  const k = pool[(Math.random() * pool.length) | 0];
  try { localStorage.setItem(KEY, k); } catch {}
  return k;
}

export function mountCursor(o) {
  opts = o;
  layer = document.createElement('div'); layer.className = 'kp-layer'; layer.setAttribute('aria-hidden', 'true');
  canvas = document.createElement('canvas'); canvas.className = 'kp-trail'; canvas.hidden = true; canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas, layer);
  kind = pick();

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    st.x = e.clientX; st.y = e.clientY; st.box = target(e.target);
    if (!st.seen) { st.seen = true; layer.style.opacity = 1; }
    api.move?.();
  }, { passive: true });
  addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') { st.pressed = true; api.down?.(); } });
  addEventListener('pointerup', () => { st.pressed = false; });
  document.addEventListener('pointerleave', () => { layer.style.opacity = 0; st.seen = false; });
  new MutationObserver(apply).observe(html, { attributes: true, attributeFilter: ['data-motion'] });
  fine.addEventListener?.('change', apply);
  apply();
  return {
    get kind() { return kind; },
    get active() { return enabled(); },
    set(k) { kind = k === 'random' ? pick() : k; apply(); return kind; },
  };
}
