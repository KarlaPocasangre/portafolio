// Sección Reconocimientos: dashboard de LazyVim donde Tux empuja la barra de carga.
// Debajo, cada reconocimiento se escribe como una línea de terminal ([ ⠋ ] → [ OK ]); al terminar, la lista pasa a un picker
// con los detalles al lado (pasar el cursor, Tab o ↑ ↓ para cambiar).
import { AWARDS } from './data/premios-data.js';
import { tuxSvg, pose } from './tux-poses.js';
import { BADGE } from './premios-badges.js';

let ctx = null; // { lang, motionOn, openProjects }
let root = null;
let played = false; // el arranque se anima una sola vez por visita
let autoPlayed = false, autoIO = null; // reproducción automática al entrar en pantalla
let verbose = false; // pantalla gráfica (false) o registro (true)
let open = null; // línea abierta en el registro
let timers = [];
let unwalk = () => {}; // detiene los pasos de Tux
let ro = null; // reubica a Tux si cambia el ancho
let pickId = null; // reconocimiento seleccionado en el picker

const L = {
  es: {
    title: 'Reconocimientos', intro: 'Becas, reconocimientos y competencias. Los tres que más me importan llevan ★.',
    kinds: { premio: 'premio', beca: 'beca', mencion: 'mención', ranking: 'ranking' },
    start: 'Iniciando…', meta: (n) => `~/reconocimientos · ${n} reconocimientos`, loaded: (n) => `${n} reconocimientos cargados`, all: (n) => `ver los ${n}`, back: 'volver a la pantalla gráfica',
    booting: 'KarlaOS — arrancando desde /dev/premios …', units: (n) => `${n} unidades`, see: 'ver proyecto', seeEdu: 'ver en Formación',
    top: 'Destacados', replay: 'reiniciar el arranque', allKey: (n) => `ver los ${n} reconocimientos`, log: 'premios.log', lazy: (n, m, s) => `KarlaOS cargó ${n}/${m} reconocimientos en ${s}`, info: (n) => `"~/premios" ${n} reconocimientos cargados`, dlg: 'Destacado', view: 'Ver', nf: { user: 'destacado', what: 'Logro', ev: 'Evento', year: 'Año', kind: 'Tipo' }, hint: 'clic en una línea para desplegarla · ★ destacado', escHint: 'Esc',
    pickHint: 'pasa el cursor o usa ↑ ↓ para ver cada uno · ★ destacado',
    by: 'otorgado por', results: 'reconocimientos', preview: 'detalles',
  },
  en: {
    title: 'Awards', intro: 'Scholarships, recognitions and competitions. The three that matter most to me carry a ★.',
    kinds: { premio: 'award', beca: 'scholarship', mencion: 'mention', ranking: 'ranking' },
    start: 'Starting…', meta: (n) => `~/awards · ${n} awards`, loaded: (n) => `${n} awards loaded`, all: (n) => `show all ${n}`, back: 'back to the graphical screen',
    booting: 'KarlaOS — booting from /dev/awards …', units: (n) => `${n} units`, see: 'see project', seeEdu: 'see in Education',
    top: 'Featured', replay: 'replay the boot', allKey: (n) => `show all ${n} awards`, log: 'awards.log', lazy: (n, m, s) => `KarlaOS loaded ${n}/${m} awards in ${s}`, info: (n) => `"~/awards" ${n} awards loaded`, dlg: 'Featured', view: 'See', nf: { user: 'featured', what: 'Award', ev: 'Event', year: 'Year', kind: 'Type' }, hint: 'click a line to unfold it · ★ featured', escHint: 'Esc',
    pickHint: 'hover or use ↑ ↓ to see each one · ★ featured',
    by: 'issued by', results: 'awards', preview: 'details',
  },
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// orden de arranque: del más reciente al más antiguo y, dentro del año, los destacados primero
const ASC = [...AWARDS].sort((a, b) => b.year - a.year || (a.top || 9) - (b.top || 9));
const YEARS = [...new Set(ASC.map((a) => a.year))];
const VERB = { premio: 'Started', beca: 'Granted', mencion: 'Logged', ranking: 'Ranked' };
const STEP = 190; // ms por reconocimiento en la barra

const clear = () => { unwalk(); unwalk = () => {}; timers.forEach((x) => (x && x.interval ? clearInterval(x.interval) : clearTimeout(x))); timers = []; };
const later = (fn, ms) => timers.push(setTimeout(fn, ms));

export function mountAwards(section, { lang, motionOn, openProjects }) {
  ctx = { lang, motionOn, openProjects };
  root = section;
  clear();
  const t = L[lang];
  section.className = 'awd';
  section.innerHTML = `<div class="awd-in">
    <header class="tx-sec-head">
      <span class="tx-eyebrow"><span class="num">05 ──</span> ~/${lang === 'en' ? 'awards' : 'reconocimientos'}</span>
      <h2 class="tx-h2" id="h-premios">${t.title}</h2>
      <p class="awd-intro">${t.intro}</p>
    </header>
    <div class="awd-win">
      <div class="awd-bar"><span class="awd-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="awd-title" id="awdTitle"></span></div>
      <div class="awd-screen" id="awdScreen"></div>
    </div>
  </div>`;

  // la sección puede montarse varias veces (cambio de idioma): los listeners, una sola vez por elemento
  if (!section.dataset.awdBound) {
    section.dataset.awdBound = '1';
    section.addEventListener('click', onClick);
    // en el picker, pasar el cursor (o enfocar con Tab) ya muestra los detalles
    section.addEventListener('mouseover', (e) => { const p = e.target.closest('[data-pick]'); if (p) pick(p.dataset.pick); });
    section.addEventListener('focusin', (e) => { const p = e.target.closest('[data-pick]'); if (p) pick(p.dataset.pick); });
    section.addEventListener('keydown', (e) => {
      if (e.target.closest('input, textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (!e.target.closest('.awd-win')) return;
      if (e.key === 'r') { e.stopPropagation(); ctx.motionOn() ? run() : setVerbose(false); }
      if (e.target.closest('.pk-list') && ['ArrowDown', 'ArrowUp', 'j', 'k'].includes(e.key)) {
        e.preventDefault(); e.stopPropagation();
        const i = ASC.findIndex((a) => a.id === pickId) + (e.key === 'ArrowDown' || e.key === 'j' ? 1 : -1);
        const a = ASC[(i + ASC.length) % ASC.length]; pick(a.id); root.querySelector(`[data-pick="${a.id}"]`)?.focus({ preventScroll: true });
      }
    });
  }

  // la pantalla sale ya cargada; el arranque animado se reproduce una vez por visita al entrar la sección en pantalla
  // (solo con animaciones activadas). Después sigue disponible con «r».
  const willAuto = !autoPlayed && ctx.motionOn() && 'IntersectionObserver' in window;
  played = !willAuto; // si el arranque va a reproducirse, la barra empieza vacía (sin saltar de 100 % a 0)
  render();
  if (willAuto) {
    autoIO?.disconnect();
    autoIO = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      autoIO.disconnect(); autoIO = null;
      if (autoPlayed || !ctx.motionOn()) return;
      autoPlayed = true; run();
    }, { threshold: 0.35 });
    autoIO.observe(root.querySelector('.awd-win') ?? section);
  }
}

function render() {
  const t = L[ctx.lang];
  const scr = root.querySelector('#awdScreen');
  root.querySelector('#awdTitle').textContent = `nvim — ${verbose ? t.log : 'KarlaOS'}`;
  const tab = (on, k, ico, name) => `<button type="button" class="nv-tab${on ? ' on' : ''}" ${k} role="tab" aria-selected="${on}"><span class="i" aria-hidden="true">${ico}</span>${name}${on ? '' : ''}</button>`;
  scr.innerHTML = `<div class="nv-tabs" role="tablist">${tab(true, 'data-tab="dash"', '▦', 'dashboard')}</div>
    <div class="nv-body">${verbose ? logView(t) : splashView(t)}</div>
    <div class="nv-sl" aria-hidden="true"><span class="m">NORMAL</span><span class="b">⎇ main</span><span class="c">${verbose ? t.log : 'dashboard'}</span><span class="sp"></span><span class="x">${verbose ? 'log' : 'snacks_dashboard'}</span><span class="y">${verbose ? 'Top' : 'All'}  1:1</span><span class="z" id="awdClock">${clock()}</span></div>
    <p class="nv-cmd" id="awdCmd">${played ? esc(t.info(AWARDS.length)) : ''}</p>`;
  scr.classList.toggle('is-log', verbose);
  const tux = scr.querySelector('.awd-tux');
  if (tux) { pose(tux, played ? 'front' : 'r0'); placeTux(); }
  ro?.disconnect();
  const track = scr.querySelector('.tpb-track');
  if (track && 'ResizeObserver' in window) { ro = new ResizeObserver(placeTux); ro.observe(track); }
}

// Tux se para en la punta del relleno de la barra
function placeTux() {
  const tux = root?.querySelector('.awd-tux'); const track = root?.querySelector('.tpb-track');
  if (!tux || !track) return;
  const f = track.querySelector('.ld-f'); const t = track.getBoundingClientRect();
  const x = f && f.textContent ? f.getBoundingClientRect().right - t.left : (track.querySelector('.ld-e')?.getBoundingClientRect().left ?? t.left) - t.left;
  tux.style.left = `${Math.max(0, x - tux.getBoundingClientRect().width / 2)}px`;
}

const clock = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const bootTime = () => `${((200 + ASC.length * STEP) / 1000).toFixed(2)}s`;

const OKS = new Set(['premio', 'beca']);
const status = (st, a, frame = 0) => st === 'ok'
  ? `[<span class="${OKS.has(a.kind) ? 'ok' : 'info'}">${OKS.has(a.kind) ? '  OK  ' : ' INFO '}</span>]`
  : st === 'run' ? `[<span class="run">  ${SPIN[frame % SPIN.length]}   </span>]` : '[<span class="wt">      </span>]';
function logLine(a, st, t, txt = null, frame = 0) {
  const title = esc(a[ctx.lang].title);
  const body = st === 'wait' ? `<span class="wt">${'·'.repeat(18)}</span>` : `<span class="vb">${VERB[a.kind]}</span> <span class="tt">${txt == null ? title : esc(txt)}</span>${st === 'ok' && a.top ? ' <span class="star" aria-label="★">★</span>' : ''}`;
  return `<button type="button" class="tpb-ln kind-${a.kind} is-${st}" disabled aria-label="${title}"><span class="st">${status(st, a, frame)}</span><span class="tx">${body}</span><span class="yr">${st === 'ok' ? a.year : ''}</span></button>`;
}

function splashView(t) {
  const done = played;
  return `<div class="spl tpb${done ? ' done' : ''}">
    <div class="tpb-in">
      <p class="tpb-head"><span class="spl-name">KarlaOS</span><span class="tpb-meta">${t.meta(AWARDS.length)}</span></p>
      <div class="tpb-track">${tuxSvg('awd-tux')}<p class="spl-load" role="progressbar" aria-valuemin="0" aria-valuemax="${ASC.length}" aria-valuenow="${done ? ASC.length : 0}" aria-label="${t.title}">${loadBar(done ? 1 : 0, 0, done)}</p></div>
      ${done ? viewPicker(t) : `<ol class="tpb-log" aria-label="${t.title}">${ASC.map((a) => `<li>${logLine(a, done ? 'ok' : 'wait', t)}</li>`).join('')}</ol>`}
      <p class="spl-msg" aria-live="polite">${done ? '' : `<span class="dim">${t.start}</span>`}</p>
      <div class="spl-actions nv-keys">
        <button type="button" class="nv-k" data-replay><span class="i" aria-hidden="true">⟲</span><span class="d">${t.replay}</span><kbd>r</kbd></button>
      </div>
    </div>
  </div>`;
}

/* ── lista ya cargada: picker (como Telescope / snacks.picker) ── */
const starS = (a) => (a.top ? ' <span class="star" aria-label="★">★</span>' : '');
const projBtn = (a, t) => (a.project ? `<button type="button" class="lg-link" data-project="${a.project}">${t.see} →</button>` : '');
// también aparece en Formación (beca, certificado): se enlaza en vez de repetir la ficha
const eduLink = (a, t) => (a.edu ? `<a class="lg-link" href="#formacion">${t.seeEdu} →</a>` : '');
// lista a la izquierda, detalles a la derecha
function pickPrev(a, t) {
  const x = a[ctx.lang];
  return `<div class="pk-hd kind-${a.kind}"><span class="tpb-badge" aria-hidden="true">${BADGE[a.id]}</span><div><p class="pk-t">${esc(x.title)}${starS(a)}</p><p class="pk-k">${t.kinds[a.kind]} · ${a.year}</p></div></div>
    <p class="pk-l">${esc(x.line)}</p>
    <dl class="pk-kv"><dt>${t.by}</dt><dd>${esc(a.org)}</dd><dt>${t.nf.year}</dt><dd>${a.year}</dd><dt>${t.nf.kind}</dt><dd class="kind-${a.kind}"><span class="k">${t.kinds[a.kind]}</span></dd></dl>
    ${projBtn(a, t)}${eduLink(a, t)}`;
}
function viewPicker(t) {
  if (!ASC.some((a) => a.id === pickId)) pickId = ASC[0].id;
  const cur = ASC.find((a) => a.id === pickId);
  return `<div class="awd-v pk">
    <div class="pk-col"><p class="pk-bar"><span>${t.results}</span><span class="pk-n">${ASC.length}</span></p>
      <div class="pk-list" role="listbox" aria-label="${t.title}">${ASC.map((a) => `<button type="button" role="option" class="pk-it kind-${a.kind}" data-pick="${a.id}" aria-selected="${a.id === pickId}"><span class="pk-c" aria-hidden="true">›</span><span class="tt">${esc(a[ctx.lang].title)}</span>${starS(a)}<span class="yr">${a.year}</span></button>`).join('')}</div></div>
    <div class="pk-col"><p class="pk-bar"><span>${t.preview}</span></p><div class="pk-prev" id="awdPrev" aria-live="polite">${pickPrev(cur, t)}</div></div>
  </div>`;
}
function pick(id) {
  if (id === pickId || !root.querySelector('.pk')) return;
  pickId = id;
  root.querySelectorAll('[data-pick]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.pick === id)));
  root.querySelector('#awdPrev').innerHTML = pickPrev(AWARDS.find((a) => a.id === id), L[ctx.lang]);
}


/* barra de carga de terminal: spinner braille + bloques con octavos para que avance suave */
const SPIN = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';
const EIGHTHS = ' ▏▎▍▌▋▊▉';
const cells = () => (matchMedia('(max-width: 420px)').matches ? 12 : matchMedia('(max-width: 560px)').matches ? 16 : 26);
function loadBar(p, frame, done = false) {
  const n = cells();
  const x = Math.min(1, Math.max(0, p)) * n;
  const full = Math.floor(x);
  const k = full < n ? Math.floor((x - full) * 8) : 0; // octavo de la celda que se está llenando
  const fill = '█'.repeat(full) + (k ? EIGHTHS[k] : '');
  const empty = '░'.repeat(n - full - (k ? 1 : 0));
  const pct = String(Math.round(p * 100)).padStart(3, '\u00a0');
  const count = `${Math.round(p * ASC.length)}/${ASC.length}`;
  return `<span class="ld-s${done ? ' ok' : ''}">${done ? '✓' : SPIN[frame % SPIN.length]}</span> [<span class="ld-f">${fill}</span><span class="ld-e">${empty}</span>] <span class="ld-n">${count}</span> <span class="ld-p">${pct}%</span>`;
}

function logView(t) {
  const OK = '<span class="ok">  OK  </span>';
  const INFO = '<span class="info"> INFO </span>';
  let out = `<p class="lg-dim">${t.booting}</p>`;
  YEARS.forEach((y) => {
    ASC.filter((a) => a.year === y).forEach((a) => {
      const tag = a.kind === 'premio' || a.kind === 'beca' ? OK : INFO;
      const on = a.id === open;
      out += `<div class="lg-ln"><button type="button" class="lg-btn${on ? ' on' : ''}" data-line="${a.id}" aria-expanded="${on}">[${tag}] ${VERB[a.kind]} <b>${esc(a[ctx.lang].title)}</b>${a.top ? ' <span class="star" aria-label="★">★</span>' : ''}</button></div>`;
      if (on) out += `<div class="lg-det kind-${a.kind}">${esc(a[ctx.lang].line)} <span class="lg-dim">— ${esc(a.org)} · ${a.year} · ${t.kinds[a.kind]}</span>${a.project ? ` <button type="button" class="lg-link" data-project="${a.project}">${t.see} →</button>` : ''}</div>`;
    });
    out += `<div class="lg-ln lg-tgt">[${OK}] Reached target <b>year-${y}.target</b>.</div>`;
  });
  out += `<div class="lg-ln lg-tgt">[${OK}] Reached target <b>${t.title}</b> (${t.units(AWARDS.length)}).</div>`;
  return `<div class="lg">${out}
    <div class="spl-actions lg-actions"><button type="button" class="spl-btn" data-log><kbd>${t.escHint}</kbd> ${t.back}</button><span class="lg-hint">${t.hint}</span></div>
  </div>`;
}

// la barra avanza nombrando cada reconocimiento; al final aparecen los destacados
function run() {
  clear();
  played = false;
  verbose = false;
  render();
  const t = L[ctx.lang];
  const bar = root.querySelector('.spl-load');
  const tux = root.querySelector('.awd-tux');
  const lines = [...root.querySelectorAll('.tpb-log li')];
  root.querySelector('.nv-sl .m').textContent = 'COMMAND'; root.querySelector('.nv-sl').classList.add('cmd');
  root.querySelector('#awdCmd').textContent = ':KarlaOS boot';
  // Tux camina mientras carga
  let step = 0;
  const walk = setInterval(() => pose(tux, (step = 1 - step) ? 'r1' : 'r0'), 170);
  unwalk = () => clearInterval(walk);
  let target = 0, shown = 0, frame = 0, cur = -1;
  // la barra persigue el objetivo con suavidad; el spinner gira en la barra y en la línea que se está escribiendo
  const tick = setInterval(() => {
    frame++;
    shown += Math.min(0.05, Math.max(0, target - shown));
    bar.innerHTML = loadBar(shown, frame);
    placeTux();
    const run = lines[cur]?.querySelector('.run'); if (run) run.textContent = `  ${SPIN[frame % SPIN.length]}   `;
  }, 45);
  timers.push({ interval: tick });
  // cada línea se escribe letra por letra, como en la terminal
  const typeLine = (i) => {
    const a = ASC[i]; const full = a[ctx.lang].title; let n = 0;
    lines[i].innerHTML = logLine(a, 'run', t, '', frame);
    const ty = setInterval(() => {
      n = Math.min(full.length, n + Math.ceil(full.length / 9));
      const tt = lines[i].querySelector('.tt'); if (tt) tt.innerHTML = `${esc(full.slice(0, n))}${n < full.length ? '<span class="cur">▌</span>' : ''}`;
      if (n >= full.length) clearInterval(ty);
    }, 16);
    timers.push({ interval: ty });
  };
  ASC.forEach((a, i) => later(() => {
    if (cur >= 0) lines[cur].innerHTML = logLine(ASC[cur], 'ok', t);
    cur = i;
    target = (i + 1) / ASC.length;
    bar.setAttribute('aria-valuenow', i + 1);
    typeLine(i);
  }, 200 + i * STEP));
  later(() => {
    clear();
    played = true;
    lines[cur].innerHTML = logLine(ASC[cur], 'ok', t);
    bar.innerHTML = loadBar(1, 0, true);
    placeTux();
    pose(tux, 'yay');
    later(() => pose(tux, 'front'), 1300);
    root.querySelector('.tpb-log').outerHTML = viewPicker(t); root.querySelector('.awd-v')?.classList.add('swap');
    root.querySelector('.spl-msg').textContent = ''; // sin pista al terminar: el selector se explica solo
    const cmd = root.querySelector('#awdCmd'); if (cmd) cmd.textContent = t.info(AWARDS.length);
    root.querySelector('.nv-sl .m').textContent = 'NORMAL'; root.querySelector('.nv-sl').classList.remove('cmd');
    root.querySelector('.spl').classList.add('done');
  }, 200 + ASC.length * STEP + 250);
}

function setVerbose(v, { focus = false } = {}) {
  clear();
  played = true;
  verbose = v;
  render();
  if (focus) root.querySelector('.tpb-ln:not([disabled])')?.focus({ preventScroll: true });
}

function onClick(e) {
  const t = e.target;
  const p = t.closest('[data-project]');
  if (p) return ctx.openProjects(p.dataset.project);
  const pk = t.closest('[data-pick]');
  if (pk) return pick(pk.dataset.pick);
  if (t.closest('[data-replay]')) return ctx.motionOn() ? run() : setVerbose(false);
  const tb = t.closest('[data-tab]');
  if (tb) return setVerbose(false);
  const o = t.closest('[data-open]');
  if (o) { open = o.dataset.open; setVerbose(true); root.querySelector(`[data-line="${open}"]`)?.focus({ preventScroll: true }); return; }
  const l = t.closest('[data-line]');
  if (l) {
    open = open === l.dataset.line ? null : l.dataset.line;
    render();
    root.querySelector(`[data-line="${l.dataset.line}"]`)?.focus({ preventScroll: true });
  }
}

/* para la terminal del hero: `journalctl` abre el registro, `plymouth` repite el arranque */
export function showAwardsLog() { if (root) setVerbose(false); } // el registro (premios.log) ya no existe: muestra el dashboard
export function replayAwards() { if (root) (ctx.motionOn() ? run() : setVerbose(false)); }
