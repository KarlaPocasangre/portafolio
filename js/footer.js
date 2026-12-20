// Footer: arriba una escena al azar por visita (aurora, iglú, cowsay, paseo, pesca, deploy, Tux de caracteres, surf);
// abajo, siempre el mismo bloque: marca, navegación y contacto. `exit` escribe el cierre de sesión.
import { AWAKE, drawSprite } from './sprite.js';
import { mountScene, stopScene } from './footer-scenes.js';

let ctx = null; // { lang, motionOn, go, sections, links, toast, scene? }
let raf = 0, visible = false, t0 = performance.now(), cleanup = null;

/* Escena de arriba: una al azar por visita (distinta de la anterior), como el puntero. */
export const SCENE_KINDS = ['aurora', 'iglu', 'fortune', 'paseo', 'pesca', 'deploy', 'tux-ascii', 'surf'];
const KEY = 'kp-footer';
let scene = null, host = null;
function pick() {
  let last = null;
  try { last = localStorage.getItem(KEY); } catch {}
  const pool = SCENE_KINDS.filter((k) => k !== last);
  const k = pool[(Math.random() * pool.length) | 0];
  try { localStorage.setItem(KEY, k); } catch {}
  return k;
}
export const footerScene = () => scene;
/** Cambia la escena: un nombre de SCENE_KINDS o 'random'. */
export function setFooterScene(k) {
  scene = k === 'random' || !SCENE_KINDS.includes(k) ? pick() : k;
  if (host) mountFooter(host, { ...ctx, scene });
  return scene;
}

const L = {
  es: {
    tag: {
      aurora: 'Desarrollo web full-stack y seguro desde El Salvador. Escribe «exit» en la terminal para cerrar sesión.',
      iglu: 'Fin del recorrido. Tux ya se fue a dormir; si lo despiertas, te saluda.',
      paseo: 'Fin del recorrido. Tux sigue paseando por aquí abajo; si le haces clic, salta.',
      pesca: 'Fin del recorrido. Mientras tanto, Tux pesca bugs para que no lleguen a producción.',
      deploy: 'Fin del recorrido. Tux se queda de guardia: el deploy de viernes es suyo.',
      surf: 'Fin del recorrido. Tux se fue a surfear a El Tunco; vuelve el lunes.',
    },
    nav: 'navegar', links: 'contacto', top: 'volver arriba',
    eyebrow: 'logout', bye1: 'Gracias por', bye2: 'llegar hasta aquí', copyBtn: 'copiar', copied: 'copiado ✓', keep: 'para tenerme a mano',
    copy: (y) => `© ${y} Karla Pocasangre · hecho en El Salvador`,
    bye: ['logout', 'Guardando la sesión…', 'Connection to karla-pocasangre.vercel.app closed.'],
    tux: ['houston, tenemos un segfault', 'aquí no hay gravedad ni merge conflicts', 'sudo apt install oxígeno', '¿alguien vio mi iglú?', 'ping tierra… 64 bytes, 1.3 s', 'gracias por scrollear hasta aquí'],
  },
  en: {
    tag: {
      aurora: 'Secure full-stack web development from El Salvador. Type «exit» in the terminal to log out.',
      iglu: 'End of the tour. Tux already went to sleep; wake him up and he’ll say hi.',
      paseo: 'End of the tour. Tux keeps walking around down here; click him and he jumps.',
      pesca: 'End of the tour. Meanwhile, Tux fishes out bugs before they reach production.',
      deploy: 'End of the tour. Tux stays on call: the Friday deploy is his.',
      surf: 'End of the tour. Tux went surfing at El Tunco; back on Monday.',
    },
    nav: 'navigate', links: 'contact', top: 'back to top',
    eyebrow: 'logout', bye1: 'Thanks for', bye2: 'making it this far', copyBtn: 'copy', copied: 'copied ✓', keep: 'to keep me close',
    copy: (y) => `© ${y} Karla Pocasangre · made in El Salvador`,
    bye: ['logout', 'Saving session…', 'Connection to karla-pocasangre.vercel.app closed.'],
    tux: ['houston, we have a segfault', 'no gravity and no merge conflicts up here', 'sudo apt install oxygen', 'has anyone seen my igloo?', 'ping earth… 64 bytes, 1.3 s', 'thanks for scrolling all the way down'],
  },
};

const SKY = (t) => `
    <div class="ft-sky" id="ftSky">
      <canvas id="ftCanvas" aria-hidden="true"></canvas>
      <button type="button" class="ft-tux" id="ftTux" aria-label="Tux">
        <span class="ft-bubble" id="ftBubble" role="status" aria-live="polite"></span>
        <svg class="tx-tux" viewBox="0 0 18 19" shape-rendering="crispEdges" aria-hidden="true"></svg>
        <span class="ft-jet" aria-hidden="true"><i>^</i><i>^</i></span>
      </button>
    </div>`;

export function mountFooter(el, opts) {
  ctx = opts; host = el;
  if (opts.scene) scene = opts.scene;
  if (!scene) scene = pick();
  const t = L[opts.lang];
  const lang = opts.lang;
  stopScene();
  cleanup?.(); cleanup = null;
  cancelAnimationFrame(raf);
  el.classList.add('ft');
  SCENE_KINDS.forEach((k) => el.classList.toggle(`ft-${k}`, k === scene));
  el.dataset.scene = scene;
  el.innerHTML = `${scene === 'aurora' ? SKY(t) : '<div class="ft-scene"></div>'}
    <div class="ft-in">
      <div class="ft-cta">
        <div class="ft-cta-txt">
          <p class="ft-eye"><span class="pr">$</span> ${t.eyebrow}</p>
          <h2 class="ft-big">${t.bye1} <span>${t.bye2}</span></h2>
          <p class="ft-tag">${t.tag[scene] || t.tag.aurora}</p>
          <pre class="ft-bye" id="ftBye" aria-live="polite"></pre>
        </div>
        <div class="ft-cta-act" aria-label="${t.links}">
          <p class="ft-h"><span class="hm" aria-hidden="true">#</span> ${t.keep}</p>
          ${(() => { const m = opts.links.find((l) => l.copy); return m ? `<button type="button" class="ft-mail" data-copy="${m.copy}"><span class="pr">@</span><span class="m">${m.copy}</span><span class="c">${t.copyBtn}</span></button>` : ''; })()}
          <div class="ft-links">${opts.links.filter((l) => !l.copy).map((l) => `<a href="${l.url.replace('{lang}', lang)}" ${l.file ? `download="${l.file}"` : 'target="_blank" rel="noopener"'}><b>${l.label} ${l.file ? '↓' : '↗'}</b><span>${l.show}</span></a>`).join('')}</div>
        </div>
      </div>
      <nav class="ft-nav" aria-label="${t.nav}">${opts.sections.map((s) => `<a href="#${s.id}" data-go="${s.id}"><span class="tx-key">${s.key}</span>${s[lang] ?? s.es}</a>`).join('')}</nav>
      <div class="ft-bar">
        <span><a class="ft-home" href="#inicio" data-go="inicio"><span class="u">karlapocasangre</span><span class="at">@</span>portafolio</a> · ${t.copy(new Date().getFullYear())}</span>
        <button type="button" class="ft-top" data-go="inicio"><span class="tx-key">gg</span> ${t.top} ↑</button>
      </div>
    </div>`;

  if (!el._ftBound) {
    el._ftBound = true;
    el.addEventListener('click', (e) => {
      const cp = e.target.closest('[data-copy]');
      if (cp) {
        navigator.clipboard?.writeText(cp.dataset.copy).catch(() => {});
        const c = cp.querySelector('.c'), tt = L[ctx.lang];
        c.textContent = tt.copied; cp.classList.add('ok');
        clearTimeout(cp.t); cp.t = setTimeout(() => { c.textContent = tt.copyBtn; cp.classList.remove('ok'); }, 1600);
        return;
      }
      const a = e.target.closest('[data-go]');
      if (!a) return;
      e.preventDefault();
      if (a.dataset.go === 'inicio') window.scrollTo({ top: 0, behavior: ctx.motionOn() ? 'smooth' : 'auto' });
      else ctx.go(a.dataset.go);
    });
  }

  if (scene !== 'aurora') { mountScene(el.querySelector('.ft-scene'), scene, { lang, motionOn: opts.motionOn }); return; }

  drawSprite(el.querySelector('.ft-tux svg'), AWAKE);
  // Tux: cada clic dice algo distinto
  let said = -1;
  const bubble = el.querySelector('#ftBubble');
  el.querySelector('#ftTux').addEventListener('click', () => {
    said = (said + 1) % t.tux.length;
    bubble.textContent = t.tux[said];
    bubble.classList.add('on');
    clearTimeout(bubble.t);
    bubble.t = setTimeout(() => bubble.classList.remove('on'), 3200);
  });

  // Tux sigue el cursor con un poco de inercia
  const sky = el.querySelector('#ftSky');
  const tux = el.querySelector('#ftTux');
  let tx = 0, ty = 0;
  sky.addEventListener('pointermove', (e) => {
    const r = sky.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  sky.addEventListener('pointerleave', () => { tx = 0; ty = 0; });
  let cx = 0, cy = 0;
  sky._follow = () => {
    cx += (tx - cx) * 0.04; cy += (ty - cy) * 0.04;
    tux.style.setProperty('--fx', `${cx * 40}px`);
    tux.style.setProperty('--fy', `${cy * 18}px`);
    tux.style.setProperty('--fr', `${cx * 10}deg`);
  };
  cleanup = setupSky(sky, el.querySelector('#ftCanvas'));
}

/** Escribe el cierre de sesión, como al salir de un ssh. */
export function playBye(pre = document.getElementById('ftBye')) {
  if (!pre) return;
  const [cmd, saving, closed] = L[ctx.lang].bye;
  const motion = ctx.motionOn();
  pre.innerHTML = '';
  const line = (html) => { const s = document.createElement('span'); s.innerHTML = html; pre.append(s); return s; };
  const p = line('<span class="pr">karlapocasangre@portafolio:~$</span> <span class="c"></span><span class="cur">█</span>');
  const c = p.querySelector('.c');
  if (!motion) {
    c.textContent = cmd;
    p.querySelector('.cur').remove();
    line(`<span class="m">${saving}</span>`); line(`<span class="ok">${closed}</span>`);
    return;
  }
  let i = 0;
  clearInterval(playBye.t);
  playBye.t = setInterval(() => {
    c.textContent = cmd.slice(0, ++i);
    if (i < cmd.length) return;
    clearInterval(playBye.t);
    setTimeout(() => { p.querySelector('.cur').remove(); line(`<span class="m">${saving}</span>`); }, 350);
    setTimeout(() => { line(`<span class="ok">${closed}</span>`); line('<span class="cur blink">█</span>'); }, 1100);
  }, 90);
}

/* ─────────────────────────── cielo ASCII ─────────────────────────── */
const AUR = ['#4fd6be', '#c3e88d', '#86e1fc', '#c099ff', '#fca7ea'];
const RAMP = ' .,:;|!I';
function setupSky(sky, cv) {
  const g = cv.getContext('2d');
  let W = 0, H = 0, cw = 8.4, ch = 15, cols = 0, rows = 0, stars = [], shoot = null, dpr = 1;
  const resize = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = sky.clientWidth; H = sky.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cv.style.width = `${W}px`; cv.style.height = `${H}px`;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.font = '500 13px "JetBrains Mono", monospace';
    g.textBaseline = 'top';
    cw = g.measureText('M').width; ch = 15;
    cols = Math.ceil(W / cw); rows = Math.ceil(H / ch);
    // estrellas fijas con su fase de parpadeo
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    stars = Array.from({ length: Math.round(cols * rows * 0.035) }, () => ({ x: (rnd() * cols) | 0, y: (rnd() * rows) | 0, p: rnd() * 6.28, s: 0.5 + rnd() * 2, b: rnd() }));
    draw(performance.now());
  };

  const draw = (now) => {
    const tt = (now - t0) / 1000;
    const motion = ctx.motionOn();
    const time = motion ? tt : 4;
    g.clearRect(0, 0, W, H);

    // estrellas
    for (const s of stars) {
      const tw = motion ? 0.5 + 0.5 * Math.sin(time * s.s + s.p) : 0.7;
      const chr = s.b > 0.93 ? (tw > 0.6 ? '*' : '+') : s.b > 0.7 ? '·' : '.';
      g.fillStyle = `rgba(200,211,245,${0.25 + tw * 0.6})`;
      g.fillText(chr, s.x * cw, s.y * ch);
    }

    // aurora: cortinas que cuelgan de una línea ondulada
    const bands = [
      { base: 0.14, amp: 0.11, f: 0.035, sp: 0.3, len: 0.42, c: 0 },
      { base: 0.24, amp: 0.08, f: 0.06, sp: -0.22, len: 0.3, c: 3 },
    ];
    for (const b of bands) {
      for (let x = 0; x < cols; x++) {
        const wave = Math.sin(x * b.f + time * b.sp) + 0.5 * Math.sin(x * b.f * 2.3 - time * b.sp * 1.7);
        const top = (b.base + b.amp * wave) * rows;
        // rayos verticales: cada columna cuelga más o menos según dos ondas cruzadas
        const ray = (0.5 + 0.5 * Math.sin(x * 0.53 + time * 0.9)) * (0.4 + 0.6 * (0.5 + 0.5 * Math.sin(x * 0.11 - time * 0.35)));
        const shimmer = 0.35 + 0.65 * ray;
        const len = b.len * rows * (0.25 + 0.95 * ray);
        const col = AUR[(b.c + Math.floor((x / cols) * 3 + Math.sin(time * 0.2) * 0.5 + 3)) % AUR.length];
        for (let y = Math.max(0, Math.floor(top)); y < Math.min(rows, top + len); y++) {
          const k = 1 - (y - top) / len; // intenso arriba, se desvanece hacia abajo
          const v = k * shimmer;
          if (v < 0.08) continue;
          const chr = y === Math.floor(top) ? (v > 0.5 ? '~' : '-') : RAMP[Math.min(RAMP.length - 1, Math.floor(v * RAMP.length))];
          if (chr === ' ') continue;
          g.globalAlpha = Math.min(0.9, 0.15 + v * 0.8);
          g.fillStyle = col;
          g.fillText(chr, x * cw, y * ch);
        }
      }
    }
    g.globalAlpha = 1;

    // luna en ASCII
    const moon = ['  _..._  ', ' .:::::. ', ':::::::::', ':::::::::', " `:::::' ", '   `"`   '];
    const mx = Math.floor(cols * 0.9), my = Math.max(3, Math.round(rows * 0.5));
    g.fillStyle = '#1b1d2b';
    g.fillRect((mx - 5) * cw, (my - 0.5) * ch, 11 * cw, 7 * ch);
    g.fillStyle = 'rgba(255,199,119,.8)';
    moon.forEach((r, i) => g.fillText(r, (mx - 4) * cw, (my + i) * ch));

    // estrella fugaz de vez en cuando
    if (motion) {
      if (!shoot && Math.random() < 0.004) shoot = { x: Math.random() * cols * 0.7, y: Math.random() * rows * 0.25, life: 0 };
      if (shoot) {
        shoot.life += 1;
        for (let i = 0; i < 8; i++) {
          g.globalAlpha = (1 - i / 8) * (1 - shoot.life / 50);
          g.fillStyle = '#c8d3f5';
          g.fillText(i === 0 ? '*' : '\\', (shoot.x + shoot.life * 0.9 - i) * cw, (shoot.y + shoot.life * 0.45 - i * 0.5) * ch);
        }
        g.globalAlpha = 1;
        if (shoot.life > 50) shoot = null;
      }
    }
    sky._follow?.();
  };

  let last = 0;
  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    if (now - last < 50) return; // ~20 fps basta para ASCII
    last = now;
    draw(now);
  };
  const start = () => { cancelAnimationFrame(raf); if (visible && ctx.motionOn()) raf = requestAnimationFrame(loop); else draw(performance.now()); };
  const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; start(); });
  const ro = new ResizeObserver(resize);
  const mo = new MutationObserver(start);
  io.observe(sky); ro.observe(sky);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
  document.fonts?.ready.then(resize);
  return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); mo.disconnect(); };
}
