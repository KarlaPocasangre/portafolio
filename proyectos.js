// Sección Proyectos: ventanas flotantes (estilo LazyVim) en una fila con desplazamiento horizontal.
import { TYPES, PROJECTS } from './proyectos-data.js';
import { DETAILS } from './proyectos-detalle-data.js';
import { tuxSvg, pose } from './tux-poses.js';
import { openDetail } from './proyectos-detalle.js';

let state = { type: 'todos' };
let ctx = null; // { lang, motionOn, toast }

const L = {
  es: { group: 'Filtrar proyectos por tipo', results: (n) => `${n} resultado${n === 1 ? '' : 's'}`, more: 'ver detalles', case: 'case study', repo: 'repo', demo: 'demo', sample: 'contenido de ejemplo', soon: 'Case study de ejemplo: esta página aún no existe.', pending: 'Los detalles de este proyecto llegan pronto.', prev: 'Proyecto anterior', next: 'Proyecto siguiente', list: 'Proyectos', intro: 'Un proyecto con cliente real, trabajos de la universidad, una hackatón con integración de IA y lo que construyo por gusto. Filtra por tipo o escribe el comando.' },
  en: { group: 'Filter projects by type', results: (n) => `${n} result${n === 1 ? '' : 's'}`, more: 'view details', case: 'case study', repo: 'repo', demo: 'demo', sample: 'sample content', soon: 'Sample case study: this page does not exist yet.', pending: 'Details for this project are coming soon.', prev: 'Previous project', next: 'Next project', list: 'Projects', intro: 'A real client project, university work, a hackathon with AI integration and what I build for fun. Filter by type or type the command.' },
};
const typeName = (id) => TYPES.find((t) => t.id === id)?.[ctx.lang] ?? id;
// un proyecto entra en su tipo y en sus etiquetas extra (p. ej. «ia»)
const inType = (p, id) => id === 'todos' || p.type === id || (p.also ?? []).includes(id);
const count = (id) => PROJECTS.filter((p) => inType(p, id)).length;
const $ = (s, r = document) => r.querySelector(s);
// color de la captura de cada proyecto: rota por la paleta (ya desaturada en la sección) para dar variedad sin chocar con el color del tipo
const SHOT = ['green', 'cyan', 'yellow', 'orange', 'teal', 'magenta', 'blue', 'pink', 'green'];

/* ── normaliza "hackatón", "hackathon", "academic"… ── */
const ALIAS = { hackathon: 'hackaton', 'hackatón': 'hackaton', academic: 'academico', 'académico': 'academico', all: 'todos', ai: 'ia', 'i.a.': 'ia', inteligencia: 'ia', client: 'cliente', clientes: 'cliente', freelance: 'cliente', real: 'cliente' };
export function normType(s = '') {
  const v = s.toLowerCase().replace(/^--?tipo=|^--?type=/, '').trim();
  const id = ALIAS[v] ?? v;
  return TYPES.some((t) => t.id === id) ? id : null;
}

export function mountProjects(section, { lang, motionOn, toast }) {
  ctx = { lang, motionOn, toast };
  const fromUrl = normType(new URLSearchParams(location.search).get('tipo') ?? '');
  if (fromUrl) state.type = fromUrl;
  const t = L[lang];
  section.className = 'projects';
  section.innerHTML = `<div class="projects-in">
    <header class="tx-sec-head">
      <span class="tx-eyebrow"><span class="num">02 ──</span> ~/${lang === 'en' ? 'projects' : 'proyectos'}</span>
      <h2 class="tx-h2" id="h-proyectos">${lang === 'es' ? 'Proyectos' : 'Projects'}</h2>
      <p class="projects-intro">${t.intro}</p>
    </header>
    <div class="projects-bar">
      <div class="tx-pills tm-tabs" data-tm="proyectos" role="group" aria-label="${t.group}">
        ${TYPES.map((ty) => `<button type="button" class="tx-pill ${ty.id === 'todos' ? 'all' : ty.id}" data-type="${ty.id}" aria-pressed="false">${ty[lang]} <span class="n">${count(ty.id)}</span></button>`).join('')}
      </div>
    </div>
    <p class="sr-only" id="projCount" aria-live="polite"></p>
    <ul class="pf-row" id="projGrid" aria-label="${t.list}"></ul>
    <div class="pf-nav pf-sl">
      <span class="m" id="projMode" aria-hidden="true">NORMAL</span>
      <button type="button" data-nav="-1" aria-label="${t.prev}">‹ <kbd>h</kbd></button>
      <span class="pf-road" aria-hidden="true"><span class="pf-trail"></span>${tuxSvg('pf-tux')}</span>
      <button type="button" data-nav="1" aria-label="${t.next}"><kbd>l</kbd> ›</button>
      <span class="pf-pos" id="projPos"></span>
      <span class="pf-pct" id="projPct" aria-hidden="true"></span>
    </div>
  </div>`;

  const row = $('#projGrid', section);
  const pills = section.querySelectorAll('.tx-pill');
  pills.forEach((b) => b.addEventListener('click', () => setFilter(b.dataset.type)));
  // flechas para moverse entre píldoras
  section.querySelector('.tx-pills').addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const list = [...pills];
    const i = list.indexOf(document.activeElement);
    const n = e.key === 'Home' ? 0 : e.key === 'End' ? list.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + list.length) % list.length;
    list[n].focus();
  });
  section.addEventListener('click', (e) => {
    const nav = e.target.closest('[data-nav]');
    if (nav) return go(+nav.dataset.nav);
    const more = e.target.closest('[data-detail]');
    if (more && !DETAILS[more.dataset.detail]) return ctx.toast(t.pending);
    if (more) return openDetail(more.dataset.detail, PROJECTS.filter((p) => inType(p, state.type)), ctx, more);
    const a = e.target.closest('a[data-sample]');
    if (!a) return;
    e.preventDefault();
    ctx.toast(t.soon);
  });
  // h / l y ← → recorren la fila (y no cambian el idioma ni otras teclas globales)
  section.addEventListener('keydown', (e) => {
    if (!e.target.closest('#projGrid, .pf-nav')) return;
    const d = { ArrowLeft: -1, h: -1, ArrowRight: 1, l: 1 }[e.key];
    if (!d) return;
    e.preventDefault(); e.stopPropagation(); go(d);
  });
  // rueda vertical → desplazamiento horizontal, hasta llegar a un extremo
  row.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const max = row.scrollWidth - row.clientWidth;
    if ((e.deltaY < 0 && row.scrollLeft <= 0) || (e.deltaY > 0 && row.scrollLeft >= max - 1)) return;
    e.preventDefault(); row.scrollLeft += e.deltaY;
  }, { passive: false });
  let tm;
  row.addEventListener('scroll', () => { walkTux(); clearTimeout(tm); tm = setTimeout(sync, 60); });
  dragToScroll(row);
  pose(section.querySelector('.pf-tux'), 'front');
  if ('ResizeObserver' in window) new ResizeObserver(() => placeTux()).observe(section.querySelector('.pf-road'));
  // la captura ASCII se "descifra" al entrar con el cursor o el foco
  const hit = (e) => { const c = e.target.closest('.pf-card'); if (c && !c.contains(e.relatedTarget)) scramble(c.querySelector('.shot-ascii')); };
  row.addEventListener('pointerover', hit);
  row.addEventListener('focusin', hit);
  render(false);
}

export function setFilter(type, { scroll = false } = {}) {
  const id = normType(type);
  if (!id || !ctx) return false;
  state = { type: id };
  render(true);
  const url = new URL(location.href);
  if (id === 'todos') url.searchParams.delete('tipo'); else url.searchParams.set('tipo', id);
  history.replaceState(null, '', url);
  if (scroll) document.getElementById('proyectos')?.scrollIntoView({ behavior: ctx.motionOn() ? 'smooth' : 'auto' });
  return true;
}

function card(p, i) {
  const c = p[ctx.lang];
  const t = L[ctx.lang];
  const links = [];
  const ext = (url, cls, label) => `<a href="${url}" class="${cls}" target="_blank" rel="noopener">${label} ↗</a>`;
  if (p.links.case) links.push(ext(p.links.case, 'case', t.case));
  if (p.links.repo) links.push(ext(p.links.repo, 'repo', t.repo));
  if (p.links.demo) links.push(ext(p.links.demo, 'demo', t.demo));
  return `<li class="pf-card ${p.type}" style="view-transition-name: pj-${p.slug}; --i:${i}; --s: var(--${SHOT[PROJECTS.indexOf(p) % SHOT.length]})">
    <span class="pf-t pf-tl"> ${p.slug} </span><span class="pf-t pf-tr"> ${[p.type, ...(p.also ?? [])].map((x) => typeName(x).toLowerCase()).join(' · ')} </span>
    ${p.img ? `<div class="pf-shot pf-shot-img"><img src="${p.img.src}" alt="${p.img[ctx.lang] ?? p.img.es}" loading="lazy" decoding="async"></div>` : `<div class="pf-shot" aria-hidden="true"><pre class="shot-ascii">${p.shot.join('\n')}</pre></div>`}
    <h3>${c.title}</h3>
    <p>${c.out}</p>
    <ul class="tx-tags" aria-label="Stack">${p.tags.map((tg) => `<li>${tg}</li>`).join('')}</ul>
    <button type="button" class="pf-more" data-detail="${p.slug}" aria-haspopup="dialog" aria-label="${t.more}: ${c.title}"><span class="pr" aria-hidden="true">$</span> ${t.more} <span class="ar" aria-hidden="true">→</span></button>
    <span class="pf-t pf-bl">${links.join('')}</span><span class="pf-t pf-br"> ${p.year} </span>
  </li>`;
}

/* ── fila horizontal ── */
const row = () => document.getElementById('projGrid');
const step = () => { const c = row()?.querySelector('.pf-card'); return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(row()).columnGap || 0) : 1; };
function go(d) { row().scrollBy({ left: d * step(), behavior: ctx.motionOn() ? 'smooth' : 'auto' }); }
/* ── Tux camina por la lualine según cuánto se ha deslizado la fila ── */
let lastX = 0, stopT = 0, stepT = 0, foot = 0;
const progress = (r) => { const max = r.scrollWidth - r.clientWidth; return max > 0 ? r.scrollLeft / max : 0; };
function placeTux() {
  const r = row(); const sec = document.getElementById('proyectos'); if (!r || !sec) return;
  const road = sec.querySelector('.pf-road'); const tux = sec.querySelector('.pf-tux'); if (!road || !tux) return;
  const p = progress(r);
  tux.style.left = `${p * Math.max(0, road.clientWidth - tux.getBoundingClientRect().width)}px`;
  road.style.setProperty('--p', `${p * 100}%`);
  sec.querySelector('#projPct').textContent = `${Math.round(p * 100)}%`;
}
function walkTux() {
  const r = row(); const sec = document.getElementById('proyectos'); const tux = sec?.querySelector('.pf-tux'); if (!r || !tux) return;
  placeTux();
  const d = r.scrollLeft - lastX; lastX = r.scrollLeft;
  if (!ctx.motionOn() || !d) return;
  const now = performance.now();
  if (now - stepT > 140) { stepT = now; foot = 1 - foot; pose(tux, `${d > 0 ? 'r' : 'l'}${foot}`); }
  sec.querySelector('#projMode').textContent = 'SCROLL'; sec.querySelector('.pf-sl').classList.add('moving');
  clearTimeout(stopT);
  stopT = setTimeout(() => { pose(tux, 'front'); sec.querySelector('#projMode').textContent = 'NORMAL'; sec.querySelector('.pf-sl').classList.remove('moving'); }, 220);
}

/* ── arrastrar la fila con el ratón (en táctiles ya se desliza con el dedo) ── */
function dragToScroll(r) {
  let x0 = 0, s0 = 0, moved = false, on = false, vx = 0, lx = 0, lt = 0;
  r.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    on = true; moved = false; x0 = lx = e.clientX; s0 = r.scrollLeft; lt = performance.now(); vx = 0;
  });
  r.addEventListener('pointermove', (e) => {
    if (!on) return;
    const dx = e.clientX - x0;
    if (!moved && Math.abs(dx) < 6) return;
    if (!moved) { moved = true; r.setPointerCapture(e.pointerId); r.classList.add('dragging'); }
    const now = performance.now(); vx = (e.clientX - lx) / Math.max(1, now - lt); lx = e.clientX; lt = now;
    r.scrollLeft = s0 - dx;
  });
  const end = () => {
    if (!on) return; on = false;
    if (!moved) return;
    r.classList.remove('dragging');
    // se acomoda en la tarjeta más cercana, con un empujón hacia donde iba el gesto
    const st = step(); const fling = Math.abs(vx) > 0.4 ? -Math.sign(vx) * 0.35 : 0;
    const i = Math.max(0, Math.round(r.scrollLeft / st + fling));
    r.scrollTo({ left: i * st, behavior: ctx.motionOn() ? 'smooth' : 'auto' });
    setTimeout(() => { moved = false; }, 0); // el clic que sigue al soltar llega antes
  };
  r.addEventListener('pointerup', end);
  r.addEventListener('pointercancel', end);
  // si hubo arrastre, el clic que sigue no abre enlaces
  r.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  r.addEventListener('dragstart', (e) => e.preventDefault());
}

function sync() {
  const r = row(); if (!r) return;
  const n = r.children.length;
  const i = Math.min(Math.round(r.scrollLeft / step()), n - 1);
  const sec = document.getElementById('proyectos');
  $('#projPos', sec).textContent = `${i + 1}/${n}`;
  sec.querySelector('[data-nav="-1"]').disabled = r.scrollLeft < 4;
  sec.querySelector('[data-nav="1"]').disabled = r.scrollLeft + r.clientWidth > r.scrollWidth - 4;
  r.querySelectorAll('.pf-card').forEach((c, k) => c.classList.toggle('act', k === i));
}

function render(animate) {
  const sec = document.getElementById('proyectos');
  const t = L[ctx.lang];
  const list = PROJECTS.filter((p) => inType(p, state.type));

  const apply = () => {
    sec.querySelectorAll('.tx-pill').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.type === state.type)));
    sec.querySelector('#projCount').textContent = t.results(list.length);
    row().innerHTML = list.map(card).join('');
    row().scrollLeft = 0; lastX = 0;
    sync(); placeTux();
  };

  if (animate && ctx.motionOn() && document.startViewTransition) document.startViewTransition(apply);
  else apply();
  requestAnimationFrame(sync);
}

/* ── efecto de descifrado sobre la captura ASCII ── */
const NOISE = '░▒▓#%&@$*+=<>/\\';
function scramble(pre) {
  if (!pre || !ctx.motionOn() || pre.dataset.busy) return;
  const text = pre.dataset.text ?? (pre.dataset.text = pre.textContent);
  pre.dataset.busy = '1';
  const cols = Math.max(...text.split('\n').map((l) => l.length));
  const start = performance.now();
  const frame = (now) => {
    const p = Math.min(1, (now - start) / 550);
    const edge = p * (cols + 6);
    pre.textContent = text.split('\n').map((line) => [...line].map((ch, x) => (ch === ' ' || x < edge - 6 ? ch : NOISE[(Math.random() * NOISE.length) | 0])).join('')).join('\n');
    if (p < 1) requestAnimationFrame(frame);
    else { pre.textContent = text; delete pre.dataset.busy; }
  };
  requestAnimationFrame(frame);
}
