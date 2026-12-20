// Sección Proyectos: ventanas flotantes (estilo LazyVim) en una cuadrícula; el proyecto destacado ocupa todo el ancho.
import { TYPES, PROJECTS } from './data/proyectos-data.js';
import { DETAILS } from './data/proyectos-detalle-data.js';
import { openDetail } from './proyectos-detalle.js';
import { POSTS } from './data/writeups-data.js';

let state = { type: 'todos' };
let ctx = null; // { lang, motionOn, toast, openPost }

const L = {
  es: { group: 'Filtrar proyectos por tipo', results: (n) => `${n} resultado${n === 1 ? '' : 's'}`, more: 'ver caso', role: 'rol', status: 'estado', key: 'clave', video: 'vídeo', posts: (n) => `${n} writeup${n > 1 ? 's' : ''}`, moreTags: (n) => `y ${n} más`, case: 'case study', repo: 'repo', demo: 'demo', sample: 'contenido de ejemplo', soon: 'Case study de ejemplo: esta página aún no existe.', pending: 'Los detalles de este proyecto llegan pronto.', metrics: 'Resultados', priv: 'código privado del cliente', list: 'Proyectos', intro: 'Un proyecto con cliente real, trabajos de la universidad, una hackatón con integración de IA y lo que construyo por gusto.' },
  en: { group: 'Filter projects by type', results: (n) => `${n} result${n === 1 ? '' : 's'}`, more: 'view case', role: 'role', status: 'status', key: 'key', video: 'video', posts: (n) => `${n} writeup${n > 1 ? 's' : ''}`, moreTags: (n) => `and ${n} more`, case: 'case study', repo: 'repo', demo: 'demo', sample: 'sample content', soon: 'Sample case study: this page does not exist yet.', pending: 'Details for this project are coming soon.', metrics: 'Results', priv: 'client code is private', list: 'Projects', intro: 'A real client project, university work, a hackathon with AI integration and what I build for fun.' },
};
const typeName = (id) => TYPES.find((t) => t.id === id)?.[ctx.lang] ?? id;
// un proyecto entra en su tipo y en sus etiquetas extra (p. ej. «ia»)
const inType = (p, id) => id === 'todos' || p.type === id || (p.also ?? []).includes(id);
const count = (id) => PROJECTS.filter((p) => inType(p, id)).length;
const $ = (s, r = document) => r.querySelector(s);

/* ── normaliza "hackatón", "hackathon", "academic"… ── */
const ALIAS = { hackathon: 'hackaton', 'hackatón': 'hackaton', academic: 'academico', 'académico': 'academico', all: 'todos', ai: 'ia', 'i.a.': 'ia', inteligencia: 'ia', client: 'cliente', clientes: 'cliente', freelance: 'cliente', real: 'cliente' };
export function normType(s = '') {
  const v = s.toLowerCase().replace(/^--?tipo=|^--?type=/, '').trim();
  const id = ALIAS[v] ?? v;
  return TYPES.some((t) => t.id === id) ? id : null;
}

export function mountProjects(section, { lang, motionOn, toast, openPost }) {
  ctx = { lang, motionOn, toast, openPost };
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
    <ul class="pf-row pf-grid" id="projGrid" aria-label="${t.list}"></ul>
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
    const more = e.target.closest('[data-detail]');
    if (more && !DETAILS[more.dataset.detail]) return ctx.toast(t.pending);
    if (more) return openDetail(more.dataset.detail, PROJECTS.filter((p) => inType(p, state.type)), ctx, more);
    const post = e.target.closest('[data-post]'); // «N writeups»: abre Writeups con el primero seleccionado
    if (post) return ctx.openPost?.(post.dataset.post);
  });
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

// rol y estado vienen del detalle (DETAILS), así la tarjeta no duplica datos
const detailOf = (slug) => DETAILS[slug]?.((es, en) => (ctx.lang === 'es' ? es : en));
const MAX_TAGS = 4;

function card(p, i) {
  const c = p[ctx.lang], t = L[ctx.lang], d = detailOf(p.slug), feat = !!p.featured;
  const posts = POSTS.filter((w) => w.project === p.slug);
  const ext = (url, cls, label) => `<a href="${url}" class="${cls}" target="_blank" rel="noopener">${label} ↗</a>`;
  const links = [
    p.links.demo && ext(p.links.demo, 'demo', t.demo),
    p.links.repo && ext(p.links.repo, 'repo', t.repo),
    p.links.case && ext(p.links.case, 'case', t.case),
    p.links.video && ext(p.links.video, 'video', t.video),
    posts.length && `<button type="button" class="wu" data-post="${posts[0].slug}">${t.posts(posts.length)}</button>`,
    p.links.case && !p.links.repo && `<span class="priv">${t.priv}</span>`,
  ].filter(Boolean).join('<span class="sep" aria-hidden="true"> · </span>');
  const extra = p.tags.length - MAX_TAGS;
  const tags = p.tags.slice(0, MAX_TAGS).map((x) => `<li>${x}</li>`).join('') + (extra > 0 ? `<li class="more"><span aria-hidden="true">+${extra}</span><span class="sr-only">${t.moreTags(extra)}</span></li>` : '');
  const metrics = feat && p.metrics ? `<ul class="pf-metrics" aria-label="${t.metrics}">${(p.metricsPick ?? [0, 1]).map((k) => p.metrics[ctx.lang][k]).map(([v, l]) => `<li><b>${v}</b><span>${l}</span></li>`).join('')}</ul>` : '';
  // solo la destacada lleva captura; en las demás va en el detalle
  const shot = !feat ? '' : p.img
    ? `<div class="pf-shot pf-shot-img"><img src="${p.img.src}" alt="${p.img[ctx.lang] ?? p.img.es}" loading="lazy" decoding="async"></div>`
    : `<div class="pf-shot" aria-hidden="true"><pre class="shot-ascii">${p.shot.join('\n')}</pre></div>`;
  const facts = d ? `<dl class="pf-facts">
      <dt>${t.role}</dt><dd>${d.role}</dd>
      <dt>${t.status}</dt><dd>${d.status}</dd>
      ${c.key ? `<dt>${t.key}</dt><dd><span class="ic" aria-hidden="true">${p.keySec ? '⛨' : '◆'}</span>${c.key}</dd>` : ''}
    </dl>` : '';
  return `<li class="pf-card ${p.type}${feat ? ' featured' : ''}" style="view-transition-name: pj-${p.slug}; --i:${i}">
    <span class="pf-t pf-tl"> ${p.slug} </span><span class="pf-t pf-tr"> ${[p.type, ...(p.also ?? [])].map((x) => typeName(x).toLowerCase()).join(' · ')} </span>
    ${shot}
    <div class="pf-body">
      <h3><span>${c.short ?? c.title}</span> <span class="yr">${p.year}</span></h3>
      <p class="pf-sum">${c.sum ?? c.out}</p>
      ${facts}
      ${metrics}
      <ul class="tx-tags" aria-label="Stack">${tags}</ul>
      <div class="pf-cta">
        <button type="button" class="pf-more" data-detail="${p.slug}" aria-haspopup="dialog" aria-label="${t.more}: ${c.title}"><span class="pr" aria-hidden="true">$</span> ${t.more} <span class="ar" aria-hidden="true">→</span></button>
        ${links ? `<p class="pf-links">${links}</p>` : ''}
      </div>
    </div>
  </li>`;
}

const row = () => document.getElementById('projGrid');

function render(animate) {
  const sec = document.getElementById('proyectos');
  const t = L[ctx.lang];
  const list = PROJECTS.filter((p) => inType(p, state.type));

  const apply = () => {
    sec.querySelectorAll('.tx-pill').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.type === state.type)));
    sec.querySelector('#projCount').textContent = t.results(list.length);
    row().innerHTML = list.map(card).join('');
  };

  if (animate && ctx.motionOn() && document.startViewTransition) document.startViewTransition(apply);
  else apply();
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

/** Abre el detalle de un proyecto por su slug (enlace directo ?proyecto=slug). */
export function openProject(slug) {
  if (!ctx || !DETAILS[slug]) return false;
  openDetail(slug, PROJECTS.filter((p) => inType(p, state.type)), ctx, null);
  return true;
}
