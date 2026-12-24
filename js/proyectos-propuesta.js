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
// Textos de la tarjeta, contados en primera persona: what = qué es, res = qué se logró, key = una decisión técnica.
// Todos los hechos salen de proyectos-data.js y proyectos-detalle-data.js; «hicimos» donde fue trabajo de equipo.
const COPY = {
  'fisher-aquarium': {
    es: { what: 'Una tienda de mascotas quería vender en línea. En un equipo de 5 le hicimos la web, el panel para administrarla y la app Android.', res: 'Pasa 2175 pruebas automatizadas y el cliente aceptó el piloto.', key: 'El precio final lo calcula el servidor, nunca el navegador.' },
    en: { what: 'A pet shop wanted to sell online. As a team of 5, we built the website, the panel to run it and the Android app.', res: 'It passes 2,175 automated tests, and the client accepted the pilot.', key: 'The server works out the final price, never the browser.' },
  },
  'aegis-home': {
    es: { what: 'Le tomas una foto a una habitación y te dice dónde podría caerse un adulto mayor y cómo arreglarlo con materiales que se consiguen aquí.', res: 'La probé en 3 casas reales y encontró 13 peligros.', key: 'No guardo las fotos, y valido lo que responde la IA antes de usarlo.' },
    en: { what: 'You take a photo of a room and it tells you where an older adult could fall and how to fix it with materials you can get locally.', res: 'I tried it in 3 real homes and it found 13 hazards.', key: 'I don’t store the photos, and I validate what the AI returns before using it.' },
  },
  incubase: { // [resultado de uso por confirmar]: res cuenta una función, no un logro
    es: { what: 'En un vivero de tortugas marinas anotaban los nidos en papel. Hicimos una app para seguir cada uno, de la siembra a la liberación.', res: 'Avisa en 3 niveles cuando la temperatura de un nido es de riesgo.', key: 'Cada rol tiene sus permisos, y la sesión va en una cookie que JavaScript no puede leer.' },
    en: { what: 'A sea turtle hatchery kept its nests on paper. We built an app to follow each one, from planting to release.', res: 'It warns at 3 levels when a nest’s temperature becomes a risk.', key: 'Each role has its own permissions, and the session lives in a cookie JavaScript can’t read.' },
  },
  'matriz-riesgos': {
    es: { what: 'Revisé la red simulada de una institución educativa para decidir qué había que arreglar primero.', res: 'Encontré 10 riesgos, 4 de ellos extremos. Con los controles que propuse, ninguno queda en extremo.', key: 'A cada riesgo le puse una nota del 1 al 25: probabilidad × impacto.' },
    en: { what: 'I went through the simulated network of an educational institution to decide what had to be fixed first.', res: 'I found 10 risks, 4 of them extreme. With the controls I proposed, none stays extreme.', key: 'I scored each risk from 1 to 25: likelihood × impact.' },
  },
  mybookshelf: { // proyecto de práctica: sin resultado que mostrar
    es: { what: 'Una app para llevar una lista de libros y marcar los leídos y los favoritos. La hice para practicar full-stack de principio a fin.', key: 'Separé la API en capas para no terminar con todo en un solo archivo.' },
    en: { what: 'An app to keep a list of books and mark the ones you’ve read and your favorites. I built it to practice full-stack from start to finish.', key: 'I split the API into layers so it wouldn’t all end up in one file.' },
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
