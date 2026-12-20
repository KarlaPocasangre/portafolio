// Sección Reconocimientos con el diseño de inventario de Formación (la rueda de formacion-rueda.js):
// los reconocimientos van en una rueda que gira hasta dejar el elegido bajo el marcador, con Tux al centro,
// y a la derecha la ficha de detalles al estilo del dashboard de LazyVim. Reusa los estilos de css/formacion-rueda.css.
// Arriba de la ventana, Tux empuja la barra de carga: es el arranque del inventario (una vez por visita, con animaciones).
import { AWARDS } from './data/premios-data.js';
import { tuxSvg, pose } from './tux-poses.js';
import { AWAKE, drawSprite } from './sprite.js';
import { BADGE } from './premios-badges.js';

let ctx = null; // { lang, motionOn, openProjects }
let root = null;
let played = false;
let autoPlayed = false, autoIO = null;
let selId = null;
let rot = 0; // giro acumulado de la rueda (se conserva al cambiar de idioma)
let timers = [];
let unwalk = () => {};
let ro = null;
let scrambleTimer = 0;
const hist = [];

const L = {
  es: {
    title: 'Reconocimientos', dir: 'reconocimientos',
    intro: 'Becas, reconocimientos y competencias. Los tres que más me importan llevan ★.',
    kinds: { premio: 'premio', beca: 'beca', mencion: 'mención', ranking: 'ranking' },
    loading: 'cargando el inventario…', loaded: (n) => `${n} reconocimientos en el inventario`,
    by: 'otorgado por', year: 'año', kind: 'tipo', see: 'ver proyecto', seeEdu: 'ver en Formación', top: 'destacado',
    details: 'detalles', wheel: 'Rueda de reconocimientos: flechas, h/l o la rueda del ratón para girar',
    wkeys: ['girar', 'scroll', 'clic en un objeto'], replay: 'reiniciar',
  },
  en: {
    title: 'Awards', dir: 'awards',
    intro: 'Scholarships, recognitions and competitions. The three that matter most to me carry a ★.',
    kinds: { premio: 'award', beca: 'scholarship', mencion: 'mention', ranking: 'ranking' },
    loading: 'loading the inventory…', loaded: (n) => `${n} awards in the inventory`,
    by: 'issued by', year: 'year', kind: 'type', see: 'see project', seeEdu: 'see in Education', top: 'featured',
    details: 'details', wheel: 'Awards wheel: arrows, h/l or mouse wheel to rotate',
    wkeys: ['rotate', 'scroll', 'click an item'], replay: 'replay',
  },
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// del más reciente al más antiguo; dentro del año, los destacados primero
const ALL = [...AWARDS].sort((a, b) => b.year - a.year || (a.top || 9) - (b.top || 9));
const SEG = 360 / ALL.length;
const STEP = 190; // ms por reconocimiento en la barra
const pad = (n) => String(n).padStart(2, '0');
// color en la rueda: los destacados usan el marco dorado con ★ de los estudios principales; el resto, el azul
const rarity = (a) => (a.top ? 'mythic' : 'rare');
const fileOf = (a) => `${a.id}.txt`;
const ico = (a) => `<span class="aw-ico">${BADGE[a.id]}</span>`;
const LOOK_UP = AWAKE.map((r, k) => (k === 3 ? '...KKWKKKWKKK...' : k === 4 ? '...KKWWKKWWKK...' : r));

const clear = () => { unwalk(); unwalk = () => {}; timers.forEach((x) => (x && x.interval ? clearInterval(x.interval) : clearTimeout(x))); timers = []; };
const later = (fn, ms) => timers.push(setTimeout(fn, ms));

export function mountAwards(section, { lang, motionOn, openProjects }) {
  ctx = { lang, motionOn, openProjects };
  root = section;
  clear();
  const t = L[lang];
  if (!selId) selId = ALL[0].id;
  section.className = 'awd';
  section.innerHTML = `<div class="awd-in">
    <header class="tx-sec-head">
      <span class="tx-eyebrow"><span class="num">05 ──</span> ~/${t.dir}</span>
      <h2 class="tx-h2" id="h-premios">${t.title}</h2>
      <p class="awd-intro">${t.intro}</p>
    </header>
    <div class="inv-wrap">
      <div class="inv-head aw-boot">
        <p class="aw-msg"></p>
        <div class="aw-track">${tuxSvg('awd-tux')}<p class="aw-load" role="progressbar" aria-valuemin="0" aria-valuemax="${ALL.length}" aria-label="${t.title}"></p></div>
        <button type="button" class="aw-replay" data-replay><kbd>r</kbd> ${t.replay}</button>
      </div>
      <div class="inv-win">
        <div class="inv-bar"><span class="dot r"></span><span class="dot y"></span><span class="dot g"></span><span class="inv-title">inventory — ~/${t.dir}</span></div>
        <div class="whl" role="group" aria-labelledby="h-premios">
          <div class="wh-stage">
            <div class="wh-ring" tabindex="0" aria-label="${t.wheel}" style="--rot:${rot}deg">
              <span class="wh-dial" aria-hidden="true"></span>
              <span class="wh-hand" aria-hidden="true"></span>
              <div class="wh-rot">
                ${ALL.map((a, i) => `<span class="wh-pos" data-n="${i}" style="--a:${i * SEG}deg"><button type="button" class="wh-s r-${rarity(a)}" data-item="${a.id}" aria-pressed="false" aria-label="${esc(a[lang].title)}${a.top ? ` (${t.top})` : ''}" aria-controls="awdTip">${ico(a)}<span class="wh-i">${pad(i + 1)}</span></button></span>`).join('')}
              </div>
              <span class="wh-pointer" aria-hidden="true">[ <b>▾</b> ]</span>
              <div class="wh-center"><span class="wh-ct">preview</span><span class="wh-float"></span><svg class="tx-tux wh-tux" viewBox="0 0 18 19" shape-rendering="crispEdges" aria-hidden="true"></svg></div>
            </div>
            <p class="wh-sl" aria-live="polite"><span class="m">AWD</span><span class="f"></span><span class="a"></span><span class="s"></span><span class="n"></span></p>
            <pre class="wh-log" aria-hidden="true"></pre>
            <p class="wh-keys"><kbd>h</kbd><kbd>l</kbd> / <kbd>←</kbd><kbd>→</kbd> ${t.wkeys[0]} · <kbd>${t.wkeys[1]}</kbd> · ${t.wkeys[2]}</p>
          </div>
          <section class="inv-p inv-det act" data-pane="1"><h3 class="inv-pt"><span class="n">[1]</span> ${t.details} <span class="dim inv-file"></span></h3><div class="inv-tip" id="awdTip" aria-live="polite"></div></section>
        </div>
      </div>
    </div>
  </div>`;
  hist.length = 0;
  drawSprite(section.querySelector('.wh-tux'), LOOK_UP);

  if (!section.dataset.awdBound) {
    section.dataset.awdBound = '1';
    section.addEventListener('click', onClick);
    section.addEventListener('keydown', onKey);
    let acc = 0;
    section.addEventListener('wheel', (e) => {
      if (!e.target.closest('.wh-ring')) return;
      e.preventDefault(); acc += e.deltaY;
      if (Math.abs(acc) > 40) { move(Math.sign(acc)); acc = 0; }
    }, { passive: false });
  }

  const willAuto = !autoPlayed && ctx.motionOn() && 'IntersectionObserver' in window;
  played = !willAuto; // si el arranque va a reproducirse, la barra empieza vacía y la rueda sin objetos
  paintBoot();
  select(selId, { fx: false, log: played });
  if (willAuto) {
    autoIO?.disconnect();
    autoIO = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      autoIO.disconnect(); autoIO = null;
      if (autoPlayed || !ctx.motionOn()) return;
      autoPlayed = true; run();
    }, { threshold: 0.35 });
    autoIO.observe(root.querySelector('.inv-win') ?? section);
  }
}

/* ── barra de carga de terminal: spinner braille + bloques con octavos; Tux camina sobre la punta ── */
const SPIN = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';
const EIGHTHS = ' ▏▎▍▌▋▊▉';
const cells = () => (matchMedia('(max-width: 420px)').matches ? 12 : matchMedia('(max-width: 560px)').matches ? 16 : 26);
function loadBar(p, frame, done = false) {
  const n = cells();
  const x = Math.min(1, Math.max(0, p)) * n;
  const full = Math.floor(x);
  const k = full < n ? Math.floor((x - full) * 8) : 0;
  const fill = '█'.repeat(full) + (k ? EIGHTHS[k] : '');
  const empty = '░'.repeat(n - full - (k ? 1 : 0));
  const pct = String(Math.round(p * 100)).padStart(3, '\u00a0');
  return `<span class="ld-s${done ? ' ok' : ''}">${done ? '✓' : SPIN[frame % SPIN.length]}</span> [<span class="ld-f">${fill}</span><span class="ld-e">${empty}</span>] <span class="ld-n">${Math.round(p * ALL.length)}/${ALL.length}</span> <span class="ld-p">${pct}%</span>`;
}
function placeTux() {
  const tux = root?.querySelector('.awd-tux'), track = root?.querySelector('.aw-track');
  if (!tux || !track) return;
  const f = track.querySelector('.ld-f'), r = track.getBoundingClientRect();
  const x = f && f.textContent ? f.getBoundingClientRect().right - r.left : (track.querySelector('.ld-e')?.getBoundingClientRect().left ?? r.left) - r.left;
  tux.style.left = `${Math.max(0, x - tux.getBoundingClientRect().width / 2)}px`;
}
// estado de la barra y de la rueda según se haya cargado o no
function paintBoot() {
  const t = L[ctx.lang], done = played;
  root.querySelector('.aw-msg').textContent = done ? t.loaded(ALL.length) : t.loading;
  const bar = root.querySelector('.aw-load');
  bar.innerHTML = loadBar(done ? 1 : 0, 0, done);
  bar.setAttribute('aria-valuenow', done ? ALL.length : 0);
  root.querySelectorAll('.wh-pos').forEach((p) => p.classList.toggle('is-wait', !done));
  root.querySelector('.whl').classList.toggle('is-boot', !done);
  pose(root.querySelector('.awd-tux'), done ? 'front' : 'r0');
  placeTux();
  ro?.disconnect();
  if ('ResizeObserver' in window) {
    ro = new ResizeObserver(() => { if (played) root.querySelector('.aw-load').innerHTML = loadBar(1, 0, true); placeTux(); });
    ro.observe(root.querySelector('.aw-track'));
  }
}

/* ── ficha de detalles (mismas clases que la ficha de Formación) ── */
function details(a, t) {
  const x = a[ctx.lang];
  const row = (ic, label, val, cls = '') => `<p class="db-row"><span class="db-i${cls}">${ic}</span><span class="db-d">${label}</span><span class="db-v">${val}</span><span class="db-k"></span></p>`;
  const go = a.project ? `<button type="button" class="db-row aw-go" data-project="${a.project}"><span class="db-i">→</span><span class="db-d">${t.see}</span><span class="db-v"></span><span class="db-k">↵</span></button>`
    : a.edu ? `<a class="db-row aw-go" href="#formacion"><span class="db-i">→</span><span class="db-d">${t.seeEdu}</span><span class="db-v"></span><span class="db-k">↵</span></a>` : '';
  return `<div class="fi db">
    <div class="db-hd"><span class="inv-big sm">${ico(a)}</span><p><span class="inv-name" data-name="${esc(x.title)}">${esc(x.title)}</span></p><p class="db-sub">${esc(x.line)}</p></div>
    <div class="db-menu">
      ${row('◆', t.by, esc(a.org))}
      ${row('◷', t.year, a.year)}
      ${row('●', t.kind, t.kinds[a.kind])}
      ${go}
    </div>
    ${a.top ? `<p class="db-ft"><span class="db-star">★</span> ${t.top}</p>` : ''}
  </div>`;
}

/* el nombre aparece "descifrándose": caracteres al azar que se fijan de izquierda a derecha */
function scramble(el) {
  clearInterval(scrambleTimer);
  if (!el || !ctx.motionOn()) return;
  const full = el.dataset.name, G = '▓▒░█#%&@$01<>/\\', steps = 14;
  let k = 0;
  scrambleTimer = setInterval(() => {
    k++;
    const fixed = Math.floor((k / steps) * full.length);
    el.textContent = full.slice(0, fixed) + [...full.slice(fixed)].map((ch) => (ch === ' ' ? ' ' : G[Math.floor(Math.random() * G.length)])).join('');
    if (k >= steps) { clearInterval(scrambleTimer); el.textContent = full; }
  }, 26);
}

function select(id, { focus = false, fx = true, log = true } = {}) {
  const a = ALL.find((y) => y.id === id);
  if (!root || !a) return;
  const t = L[ctx.lang], j = ALL.indexOf(a);
  selId = id;
  root.querySelectorAll('[data-item]').forEach((b) => {
    const on = b.dataset.item === id;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
    if (on && focus) b.focus({ preventScroll: true });
  });
  // girar por el camino corto para dejar el elegido arriba, bajo el marcador
  rot += ((-j * SEG - rot) % 360 + 540) % 360 - 180;
  root.querySelector('.wh-ring').style.setProperty('--rot', `${rot}deg`);
  root.querySelector('.wh-stage').className = `wh-stage r-${rarity(a)}`;
  root.querySelector('.wh-float').innerHTML = ico(a);
  const sl = root.querySelector('.wh-sl');
  sl.querySelector('.f').textContent = fileOf(a);
  sl.querySelector('.a').textContent = t.kinds[a.kind];
  sl.querySelector('.s').textContent = a.year;
  sl.querySelector('.n').textContent = `${pad(j + 1)}/${ALL.length}`;
  if (log) {
    hist.push(`<span class="tx-comment">$</span> cat ${esc(fileOf(a))}${a.top ? ' <span class="tx-comment"><span class="hm" aria-hidden="true">#</span> ★</span>' : ''}`);
    root.querySelector('.wh-log').innerHTML = hist.slice(-3).join('\n');
  }
  root.querySelector('#awdTip').innerHTML = details(a, t);
  if (fx) scramble(root.querySelector('#awdTip .inv-name'));
  root.querySelector('.inv-file').textContent = `─ ${fileOf(a)}`;
  root.querySelector('.inv-det').classList.toggle('is-main', !!a.top);
}
const move = (d) => select(ALL[(ALL.findIndex((y) => y.id === selId) + d + ALL.length) % ALL.length].id);

/* arranque: Tux empuja la barra y los objetos se colocan en la rueda uno a uno */
function run() {
  clear();
  played = false;
  paintBoot();
  const t = L[ctx.lang];
  const bar = root.querySelector('.aw-load'), tux = root.querySelector('.awd-tux');
  const slots = [...root.querySelectorAll('.wh-pos')];
  let step = 0;
  const walk = setInterval(() => pose(tux, (step = 1 - step) ? 'r1' : 'r0'), 170);
  unwalk = () => clearInterval(walk);
  let target = 0, shown = 0, frame = 0;
  const tick = setInterval(() => { frame++; shown += Math.min(0.05, Math.max(0, target - shown)); bar.innerHTML = loadBar(shown, frame); placeTux(); }, 45);
  timers.push({ interval: tick });
  ALL.forEach((a, i) => later(() => {
    target = (i + 1) / ALL.length;
    bar.setAttribute('aria-valuenow', i + 1);
    slots[i].classList.remove('is-wait');
  }, 200 + i * STEP));
  later(() => {
    clear();
    played = true;
    bar.innerHTML = loadBar(1, 0, true);
    placeTux();
    pose(tux, 'yay');
    later(() => pose(tux, 'front'), 1300);
    root.querySelector('.aw-msg').textContent = t.loaded(ALL.length);
    root.querySelector('.whl').classList.remove('is-boot');
    select(selId);
  }, 200 + ALL.length * STEP + 250);
}
const finish = () => { clear(); played = true; paintBoot(); };

function onClick(e) {
  const t = e.target;
  const p = t.closest('[data-project]'); if (p) return ctx.openProjects(p.dataset.project);
  if (t.closest('[data-replay]')) return ctx.motionOn() ? run() : finish();
  const s = t.closest('[data-item]');
  if (s) { if (!played) finish(); select(s.dataset.item); }
}

/* en la rueda: ← → / h l (también ↑ ↓ / k j) giran; enter abre el proyecto o Formación; r repite el arranque */
function onKey(e) {
  if (e.ctrlKey || e.metaKey || e.altKey || !e.target.closest('.inv-wrap')) return;
  if (e.key === 'r') { e.stopPropagation(); return ctx.motionOn() ? run() : finish(); }
  if (!e.target.closest('.whl')) return;
  if (e.key === 'Enter' && e.target.closest('.wh-ring') && !e.target.closest('[data-item]')) {
    e.preventDefault(); root.querySelector('#awdTip .aw-go')?.click(); return;
  }
  const fwd = ['ArrowRight', 'ArrowDown', 'l', 'j'].includes(e.key), back = ['ArrowLeft', 'ArrowUp', 'h', 'k'].includes(e.key);
  if (!fwd && !back) return;
  e.preventDefault(); e.stopPropagation();
  if (!played) finish();
  move(fwd ? 1 : -1);
  if (e.target.closest('[data-item]')) root.querySelector(`[data-item="${selId}"]`)?.focus({ preventScroll: true });
}

/* para la terminal del hero: `journalctl` muestra el inventario ya cargado, `plymouth` repite el arranque */
export function showAwardsLog() { if (root) finish(); }
export function replayAwards() { if (root) (ctx.motionOn() ? run() : finish()); }
