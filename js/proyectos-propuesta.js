// PROPUESTA (rama propuesta-tarjetas): copia de proyectos.js con la nueva anatomía de tarjeta. La carga propuesta-tarjetas.html.
// Sección Proyectos: ventanas flotantes (estilo LazyVim) en una cuadrícula; todas las tarjetas miden lo mismo.
import { TYPES, PROJECTS } from './data/proyectos-data.js';

let state = { type: 'todos' };
let ctx = null; // { lang, motionOn, toast, openPost }

const L = {
  es: { group: 'Filtrar proyectos por tipo', results: (n) => `${n} resultado${n === 1 ? '' : 's'}`, more: 'ver caso', role: 'rol', status: 'estado', key: 'clave', video: 'vídeo', posts: (n) => `${n} writeup${n > 1 ? 's' : ''}`, moreTags: (n) => `y ${n} más`, case: 'repo del caso', repo: 'repo', demo: 'demo', sample: 'contenido de ejemplo', soon: 'Case study de ejemplo: esta página aún no existe.', pending: 'Los detalles de este proyecto llegan pronto.', metrics: 'Resultados', priv: 'código privado del cliente', list: 'Proyectos', intro: 'Un proyecto con cliente real, trabajos de la universidad, una hackatón con integración de IA y lo que construyo por gusto.' },
  en: { group: 'Filter projects by type', results: (n) => `${n} result${n === 1 ? '' : 's'}`, more: 'view case', role: 'role', status: 'status', key: 'key', video: 'video', posts: (n) => `${n} writeup${n > 1 ? 's' : ''}`, moreTags: (n) => `and ${n} more`, case: 'case repo', repo: 'repo', demo: 'demo', sample: 'sample content', soon: 'Sample case study: this page does not exist yet.', pending: 'Details for this project are coming soon.', metrics: 'Results', priv: 'client code is private', list: 'Projects', intro: 'A real client project, university work, a hackathon with AI integration and what I build for fun.' },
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
  // la captura ASCII se "descifra" al entrar con el cursor o el foco
  const hit = (e) => { const c = e.target.closest('.pc'); if (c && !c.contains(e.relatedTarget)) scramble(c.querySelector('.shot-ascii')); };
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

// Tarjeta en tres grupos, en orden de lectura:
//   1 identidad (título → rol · tipo · año → qué hace) · 2 prueba (✓ resultado, # decisión técnica, ✓ reconocimiento) · 3 stack y enlaces
// Textos de la tarjeta, en tono técnico y directo: what = qué es, res = qué se logró, key = una decisión técnica.
// Todos los hechos salen de proyectos-data.js y proyectos-detalle-data.js; plural donde fue trabajo de equipo.
const COPY = {
  'fisher-aquarium': {
    es: { what: 'Tienda en línea, panel de administración y app Android sobre una sola API en NestJS. Lideré un equipo de 5 para un cliente real.', res: '2175 pruebas automatizadas en CI; piloto aceptado por el cliente.', key: 'La API recalcula precio, stock y envío antes de crear el pedido.' },
    en: { what: 'Online store, admin panel and Android app on a single NestJS API. I led a team of 5 for a real client.', res: '2,175 automated tests in CI; pilot accepted by the client.', key: 'The API recalculates price, stock and delivery before creating the order.' },
  },
  'aegis-home': {
    es: { what: 'Analiza la foto de una habitación con Muse Spark y SAM 3.1, detecta riesgos de caída para adultos mayores y genera un plan de corrección.', res: 'Probada en 3 hogares reales: 13 peligros detectados.', key: 'Las fotos se procesan en memoria y la salida del modelo se valida con Zod.' },
    en: { what: 'Analyzes a photo of a room with Muse Spark and SAM 3.1, detects fall risks for older adults and generates a plan to fix them.', res: 'Tested in 3 real homes: 13 hazards detected.', key: 'Photos are processed in memory and model output is validated with Zod.' },
  },
  incubase: { // [resultado de uso por confirmar]: res cuenta una función, no un logro
    es: { what: 'Sistema web para un vivero de tortugas marinas que reemplaza el registro en papel: sigue cada nido desde la siembra hasta la liberación.', res: 'Alertas automáticas de temperatura en 3 niveles: media, alta y crítica.', key: 'Sesión con JWT en cookie httpOnly y permisos por rol.' },
    en: { what: 'Web system for a sea turtle hatchery that replaces paper records: it tracks each nest from planting to release.', res: 'Automatic temperature alerts at 3 levels: medium, high and critical.', key: 'JWT sessions in an httpOnly cookie, with role-based permissions.' },
  },
  'matriz-riesgos': {
    es: { what: 'Análisis de vulnerabilidades de la red de una institución educativa, simulada en Packet Tracer, para priorizar qué corregir primero.', res: '10 riesgos evaluados; los extremos bajan de 4 a 0 con los controles propuestos.', key: 'Matriz 5 × 5 (probabilidad × impacto), aplicada antes y después de mitigar.' },
    en: { what: 'Vulnerability analysis of an educational institution’s network, simulated in Packet Tracer, to prioritize what to fix first.', res: '10 risks assessed; extreme ones drop from 4 to 0 with the proposed controls.', key: '5 × 5 matrix (likelihood × impact), applied before and after mitigation.' },
  },
  mybookshelf: { // proyecto de práctica: sin resultado que mostrar
    es: { what: 'CRUD full-stack para gestionar libros por estado y favoritos, con frontend en React y API REST en Express. Proyecto de práctica.', key: 'API separada en rutas, controladores, servicios y acceso a datos con Prisma.' },
    en: { what: 'Full-stack CRUD to manage books by status and favorites, with a React frontend and an Express REST API. Practice project.', key: 'API split into routes, controllers, services and data access with Prisma.' },
  },
};
const RECOG = { es: 'Reconocido por la Universidad de Sonsonate', en: 'Recognized by Universidad de Sonsonate' };
const TX = {
  es: { result: 'Resultado', key: 'Decisión técnica', end: 'proyectos', more: 'más código en GitHub' },
  en: { result: 'Result', key: 'Technical decision', end: 'projects', more: 'more code on GitHub' },
};
const GH_ICO = '<svg class="pc-gh" aria-hidden="true" viewBox="0 0 16 16"><path fill="currentColor" stroke="none" d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.33c-2.22.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.71 1.22 1.87.87 2.33.66.07-.52.28-.87.5-1.07-1.77-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 8 0Z"/></svg>'; // mismo icono que la barra superior
const MAX_TAGS = 4;

function card(p, i) {
  const c = p[ctx.lang], t = L[ctx.lang];
  const kicker = [c.role, `<span class="ty">${typeName(p.type).toLowerCase()}</span>`, p.year].filter(Boolean).join(' · ');
  const extra = p.tags.length - MAX_TAGS;
  const stack = p.tags.slice(0, MAX_TAGS).map((g) => g.replaceAll(' ', '&nbsp;')).join(' · ') + (extra > 0 ? ` <span aria-hidden="true">+${extra}</span><span class="sr-only">${t.moreTags(extra)}</span>` : '');
  // demo y repo si existen; el case study solo cuando no hay ninguno de los dos
  const exts = [[p.links.demo, t.demo], [p.links.repo, t.repo]].filter(([u]) => u);
  if (!exts.length && p.links.case) exts.push([p.links.case, t.case]);
  const extLink = exts.map(([u, n]) => `<a class="pc-ext" href="${u}" target="_blank" rel="noopener" aria-label="${n}: ${c.title}">${u.includes('github.com') ? GH_ICO : ''}${n} <span aria-hidden="true">↗</span></a>`).join('');
  const x = TX[ctx.lang], own = COPY[p.slug]?.[ctx.lang] ?? {};
  const line = (cls, ic, label, txt) => (txt ? `<p class="pc-ev ${cls}"><span class="ic" aria-hidden="true">${ic}</span><span><span class="sr-only">${label}: </span>${txt}</span></p>` : '');
  const open = `<a class="pc-open" href="/proyectos/${p.slug}/" data-detail="${p.slug}" aria-label="${t.more}: ${c.title}">${t.more} <span aria-hidden="true">→</span></a>`;
  // portada: captura real si existe; si no, el ASCII del proyecto (nunca una imagen inventada)
  const media = p.img
    ? `<div class="pc-media"><img src="${p.img.src}" alt="${p.img[ctx.lang] ?? p.img.es}" loading="lazy" decoding="async"></div>`
    : `<div class="pc-media is-ascii" aria-hidden="true"><pre class="shot-ascii">${p.shot.join('\n')}</pre></div>`;
  const recog = c.recog ? `<p class="pc-ev is-res pc-recog"><span class="ic" aria-hidden="true">✓</span><a href="#premios"><span class="tx">${RECOG[ctx.lang]}</span></a></p>` : '';
  const proof = line('is-res', '✓', x.result, own.res) + line('is-key', '#', x.key, own.key ?? c.key) + recog;
  return `<li class="pc${p.type === 'cliente' ? ' is-client' : ''}" style="view-transition-name: pj-${p.slug}; --i:${i}">
    ${media}
    <div class="pc-id">
      <h3 class="pc-t">${c.short ?? c.title}</h3>
      <p class="pc-kick">${kicker}</p>
    </div>
    <p class="pc-sum">${own.what ?? c.about ?? c.sum ?? c.out}</p>
    ${proof ? `<div class="pc-proof">${proof}</div>` : ''}
    <div class="pc-end">
      <p class="pc-stack">${stack}</p>
      <div class="pc-foot">${extLink}${open}</div>
    </div>
  </li>`;
}

// en «todos», con un número impar de tarjetas, la última celda cierra la lista en vez de quedar vacía (solo con dos columnas)
const tail = (n) => {
  const x = TX[ctx.lang];
  return `<li class="pc-tail"><p><span class="pr" aria-hidden="true">$</span> ls ~/${x.end} <span class="m">| wc -l</span></p><p class="out">${n}</p><a href="https://github.com/KarlaPocasangre" target="_blank" rel="noopener">${GH_ICO}${x.more} <span aria-hidden="true">↗</span></a></li>`;
};

const row = () => document.getElementById('projGrid');

function render(animate) {
  const sec = document.getElementById('proyectos');
  const t = L[ctx.lang];
  const list = PROJECTS.filter((p) => inType(p, state.type));

  const apply = () => {
    sec.querySelectorAll('.tx-pill').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.type === state.type)));
    sec.querySelector('#projCount').textContent = t.results(list.length);
    row().innerHTML = list.map(card).join('') + (state.type === 'todos' && list.length % 2 ? tail(list.length) : '');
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

/** Lleva a la página propia del proyecto (/proyectos/<slug>/). Devuelve false si no existe. */
export function openProject(slug) {
  if (!PROJECTS.some((p) => p.slug === slug)) return false;
  location.href = `/proyectos/${slug}/`;
  return true;
}
