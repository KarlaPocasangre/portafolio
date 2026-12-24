// Página propia de cada proyecto (/proyectos/<slug>/), con forma de buffer de terminal:
// cabecera de archivo + ficha (neofetch) + líneas de log, índice como split lateral (pestañas tipo tmux en móvil),
// secciones en orden de lectura técnica (problema → arquitectura → decisiones → evidencia → interfaces → stack → writeups),
// pliegues (<details>) para lo largo, línea de estado fija y atajos de teclado.
// Los datos salen de los mismos archivos que usa el inicio: nada se escribe dos veces ni se inventa.
import { PROJECTS } from './data/proyectos-data.js';
import { DETAILS, ARCH, STACK } from './data/proyectos-detalle-data.js';
import { POSTS } from './data/writeups-data.js';
import { reveal } from './reveal.js';

const L = {
  es: {
    secs: { readme: 'readme', arquitectura: 'arquitectura', decisiones: 'decisiones', evidencia: 'evidencia', interfaces: 'interfaces', stack: 'stack', writeups: 'writeups' },
    toc: 'en esta página', back: '~/proyectos', home: 'volver al portafolio',
    client: 'cliente', role: 'rol', time: 'fecha', type: 'tipo', sheet: 'ficha del proyecto',
    problem: 'el problema', after: 'cómo lo resolví', more: (n) => `${n} más`,
    metric: 'métrica', was: 'antes', now: 'después', value: 'valor', results: 'resultados',
    tests: 'pruebas', proof: (n) => `cómo se midió: ${n} writeup${n === 1 ? '' : 's'} en # writeups`,
    decision: 'decisión', why: 'por qué',
    prev: 'anterior', next: 'siguiente', others: 'otros proyectos', min: 'min',
    layers: 'capas', flow: 'flujo de una petición',
    techs: (n, g) => `${n} tecnología${n === 1 ? '' : 's'} · ${g} área${g === 1 ? '' : 's'}`,
    open: { case: ['case-study', 'documentación y capturas'], repo: ['repo', 'código fuente en GitHub'], demo: ['demo', 'versión desplegada'], video: ['video', '3 minutos en YouTube'] },
    noLinks: 'proyecto privado: sin repositorio ni demo públicos', noArch: 'diagrama de arquitectura pendiente', empty: '(vacío)',
    zoom: 'Ver captura en grande', zback: '‹ volver al proyecto', zprev: 'captura anterior', znext: 'captura siguiente', zhint: '←/→ captura · esc volver', zfull: 'abrir original ↗',
    loading: 'cargando', imgErr: '[ERR] imagen no disponible', fig: 'fig.',
    theme: ['Cambiar a tema claro', 'Cambiar a tema oscuro'], lang: 'Switch to English', copy: 'copiar enlace', copied: ':yank → enlace copiado',
    missing: 'Ese proyecto no existe.', all: 'ver todos los proyectos',
    help: 'atajos', helpBtn: 'ayuda', keys: [['1 – 7', 'ir a una sección'], ['[  ]', 'proyecto anterior / siguiente'], ['g  G', 'inicio / final de la página'], ['esc  q', 'volver a ~/proyectos'], ['?', 'mostrar u ocultar esta ayuda']],
    hint: '[ ] proyecto · ? ayuda',
  },
  en: {
    secs: { readme: 'readme', arquitectura: 'architecture', decisiones: 'decisions', evidencia: 'evidence', interfaces: 'screens', stack: 'stack', writeups: 'writeups' },
    toc: 'on this page', back: '~/projects', home: 'back to the portfolio',
    client: 'client', role: 'role', time: 'dates', type: 'type', sheet: 'project sheet',
    problem: 'the problem', after: 'how I solved it', more: (n) => `${n} more`,
    metric: 'metric', was: 'before', now: 'after', value: 'value', results: 'results',
    tests: 'testing', proof: (n) => `how it was measured: ${n} writeup${n === 1 ? '' : 's'} in # writeups`,
    decision: 'decision', why: 'why',
    prev: 'previous', next: 'next', others: 'other projects', min: 'min',
    layers: 'layers', flow: 'request flow',
    techs: (n, g) => `${n} technolog${n === 1 ? 'y' : 'ies'} · ${g} area${g === 1 ? '' : 's'}`,
    open: { case: ['case-study', 'documentation and screenshots'], repo: ['repo', 'source code on GitHub'], demo: ['demo', 'deployed version'], video: ['video', '3 minutes on YouTube'] },
    noLinks: 'private project: no public repository or demo', noArch: 'architecture diagram still to come', empty: '(empty)',
    zoom: 'View screenshot full size', zback: '‹ back to the project', zprev: 'previous screenshot', znext: 'next screenshot', zhint: '←/→ screenshot · esc back', zfull: 'open original ↗',
    loading: 'loading', imgErr: '[ERR] image not available', fig: 'fig.',
    theme: ['Switch to light theme', 'Switch to dark theme'], lang: 'Cambiar a español', copy: 'copy link', copied: ':yank → link copied',
    missing: 'That project does not exist.', all: 'see all projects',
    help: 'shortcuts', helpBtn: 'help', keys: [['1 – 7', 'jump to a section'], ['[  ]', 'previous / next project'], ['g  G', 'top / bottom of the page'], ['esc  q', 'back to ~/projects'], ['?', 'show or hide this help']],
    hint: '[ ] project · ? help',
  },
};
const TYPE = { es: { cliente: 'cliente real', freelance: 'freelance', academico: 'académico', personal: 'personal', hackaton: 'hackatón' }, en: { cliente: 'real client', freelance: 'freelance', academico: 'academic', personal: 'personal', hackaton: 'hackathon' } };
const SOLUTION_OPEN = 3; // viñetas de «cómo lo resolví» visibles antes del pliegue

const root = document.documentElement;
const slug = document.body.dataset.slug;
let lang = root.lang === 'en' ? 'en' : 'es';
let shots = [], zoom = -1, zlayer = null, spy = null, ids = [], current = '', msgT = 0;
const pick = (es, en) => (lang === 'es' ? es : en);
const get = (tbl, s) => tbl[s]?.(pick);
const home = () => `/${lang === 'en' ? '?lang=en' : ''}`;
const pagePath = (s) => `/proyectos/${s}/`;
const hm = (m = '##') => `<span class="hm" aria-hidden="true">${m}</span>`;
const plain = (s) => String(s).replace(/<[^>]+>/g, '');

/* ── capturas: marco de 1px con su título; texto de carga y de error en vez de un hueco vacío ── */
const pic = (s, i, t) => `<button type="button" class="dt-img" data-zoom="${i}" data-wait="${t.loading} ${s.src.split('/').pop()} ···" aria-label="${t.zoom}: ${s.t[0]}"><img src="${s.src}" alt="${s.alt}" loading="lazy" decoding="async"><span class="dt-zi" aria-hidden="true">⤢</span></button>`;
const frame = (s, i, t) => s.kind === 'img'
  ? `<div class="dt-frame"><div class="bar"><span class="url">${s.url}</span></div><div class="scr img">${pic(s, i, t)}</div></div>`
  : s.kind === 'phone-img' ? `<div class="dt-raw">${pic(s, i, t)}</div>`
  : s.kind === 'phone' ? `<div class="dt-phone"><i class="notch"></i><div class="scr">${s.body}</div></div>`
  : s.kind === 'term' ? `<div class="dt-frame term"><div class="bar"><span>bash</span></div><div class="scr">${s.body}</div></div>`
  : `<div class="dt-frame"><div class="bar"><span class="url">${s.url}</span></div><div class="scr">${s.body}</div></div>`;

/* ficha tipo neofetch: quién, para quién, cuándo (va en la cabecera, no repetida abajo) */
const sheet = (p, d, t) => `<aside class="nf-card cs-sheet" aria-label="${t.sheet}"><p class="nf-id"><b>karlapocasangre</b>@<b>${p.slug}</b></p><p class="nf-hr" aria-hidden="true">${'─'.repeat(22)}</p>
  <dl><div><dt>${t.role}</dt><dd>${d.role}</dd></div><div><dt>${t.client}</dt><dd>${d.client}</dd></div><div><dt>${t.type}</dt><dd>${TYPE[lang][p.type]}</dd></div><div><dt>${t.time}</dt><dd>${d.time}</dd></div></dl>
  <p class="nf-blk" aria-hidden="true">${'<i></i>'.repeat(8)}</p></aside>`;

/* lista con pliegue: las primeras N visibles, el resto dentro de <details> */
function foldList(items, t) {
  const head = items.slice(0, SOLUTION_OPEN), rest = items.slice(SOLUTION_OPEN);
  const li = (x) => `<li>${x}</li>`;
  return `<ul class="dt-list">${head.map(li).join('')}</ul>${rest.length ? `<details class="cs-fold"><summary><span class="fo" aria-hidden="true">▸</span> ${t.more(rest.length)}</summary><ul class="dt-list">${rest.map(li).join('')}</ul></details>` : ''}`;
}

const readme = (p, d, t) => `<div class="cs-story">
  <h3>${hm()} ${t.problem}</h3><p>${d.problem}</p>
  <h3>${hm()} ${t.after}</h3>${foldList(d.solution, t)}
</div>`;

function arch(a, t) {
  if (!a) return `<p class="cs-cm">-- ${t.noArch}</p>`;
  const tiers = a.tiers.map(([name, nodes, link], k) => `
    <div class="ar-tier"><span class="ar-lbl"><b>${String(k + 1).padStart(2, '0')}</b> ${name}</span>
      <div class="ar-nodes">${nodes.map(([n, tech, role]) => `<div class="ar-node"><span class="ar-txt"><b>${n}</b><code>${tech}</code><em>${role}</em></span></div>`).join('')}</div></div>
    ${link ? `<div class="ar-link" aria-hidden="true"><span>${link}</span></div>` : ''}`).join('');
  return `<div class="ar cs-ar">
    <section class="ar-diag" aria-label="${t.layers}"><h3>${hm()} ${t.layers}</h3>${tiers}</section>
    <section class="ar-side"><h3>${hm()} ${a.flowT ?? t.flow}</h3><ol class="ar-flow">${a.flow.map((x) => `<li>${x}</li>`).join('')}</ol></section>
  </div>`;
}

/* decisiones: tabla decisión │ por qué (los datos no guardan la alternativa descartada: no se inventa) */
const decisions = (a, t) => `<div class="cs-tw"><table class="cs-tbl cs-dec">
  <thead><tr><th scope="col">${t.decision}</th><th scope="col">${t.why}</th></tr></thead>
  <tbody>${a.decisions.map(([q, r]) => `<tr><th scope="row">${q}</th><td>${r}</td></tr>`).join('')}</tbody></table></div>`;

/* evidencia: tabla de métricas (antes / después solo si alguna lo tiene) + las pruebas del stack + aviso de los writeups */
function evidence(p, d, t, posts) {
  const rows = d.metrics.map(([n, l]) => [l, ...(String(n).includes('→') ? String(n).split(/\s*→\s*/) : ['', n])]);
  const delta = rows.some((r) => r[1] !== '');
  const table = rows.length ? `<div class="cs-tw"><table class="cs-tbl cs-met"><caption class="sr-only">${t.results}</caption>
    <thead><tr><th scope="col">${t.metric}</th>${delta ? `<th scope="col" class="n">${t.was}</th><th scope="col" class="n">${t.now}</th>` : `<th scope="col" class="n">${t.value}</th>`}</tr></thead>
    <tbody>${rows.map(([l, a, b]) => `<tr><th scope="row">${l}</th>${delta ? `<td class="n was">${a || '—'}</td>` : ''}<td class="n now">${b}</td></tr>`).join('')}</tbody></table></div>` : '';
  const testGroups = (get(STACK, p.slug) ?? []).filter(([g]) => /prueba|test/i.test(g));
  const tests = testGroups.length ? `<h3>${hm()} ${t.tests}</h3><ul class="dt-list">${testGroups.flatMap(([, it]) => it.map(([x, why]) => `<li><b class="cs-k">${x}</b>${why ? ` — ${why}` : ''}</li>`)).join('')}</ul>` : '';
  const proof = posts.length ? `<p class="cs-cm"><a href="#writeups">-- ${t.proof(posts.length)}</a></p>` : '';
  return table || tests ? `${table}${tests}${proof}` : '';
}

function screens(p, d, t) {
  shots = d.screens;
  const figs = shots.map((s, i) => `<figure${s.wide ? ' class="wide"' : ''}>${frame(s, i, t)}<figcaption><span class="cs-fig">${t.fig} ${i + 1}</span> <b>${s.t[0]}</b> · ${s.t[1]}</figcaption></figure>`);
  // con varias pantallas de teléfono, van aparte en una cuadrícula más estrecha (en los datos van siempre al final)
  const first = shots.findIndex((s) => s.kind === 'phone-img'), cut = first >= 0 && shots.length - first >= 4 ? first : shots.length;
  const grid = (list, cls = '') => (list.length ? `<div class="dt-shots${cls}">${list.join('')}</div>` : '');
  return `${grid(figs.slice(0, cut))}${grid(figs.slice(cut), ' is-phones')}${d.shotsNote ? `<p class="cs-cm">-- ${d.shotsNote}</p>` : ''}`;
}

/* stack como stack.yml de verdad: claves en color, valores normales, comentarios en gris; plegado por defecto */
function stack(p, t) {
  const groups = get(STACK, p.slug) ?? [[lang === 'es' ? 'tecnologías' : 'technologies', p.tags.map((x) => [x, ''])]];
  const n = groups.reduce((m, [, it]) => m + it.length, 0);
  const w = Math.max(...groups.flatMap(([, it]) => it.map(([x]) => plain(x).length))) + 2;
  const yml = groups.map(([g, items]) => `<span class="yk">${g}</span>:\n${items.map(([x, why]) => `  - <span class="yv">${x}</span>${why ? `${' '.repeat(Math.max(1, w - plain(x).length))}<span class="yc"># ${why}</span>` : ''}`).join('\n')}`).join('\n');
  return `<details class="cs-fold cs-yml"><summary><span class="fo" aria-hidden="true">▸</span> <span class="tx-cmd">cat stack.yml</span> <span class="cs-dim">-- ${t.techs(n, groups.length)}</span></summary><pre class="cs-code">${yml}</pre></details>`;
}

const minutes = (x) => Math.max(1, Math.round(x.body.reduce((n, b) => n + [].concat(b[1]).join(' ').split(/\s+/).length, 0) / 200));
const writeups = (posts, t) => posts.length
  ? `<ul class="cs-posts">${posts.map((w) => `<li><a href="${lang === 'en' ? '/en' : ''}/writeups/${w.slug}/"><span class="wa" aria-hidden="true">→</span><b>${w[lang].title}</b><em>${minutes(w[lang])} ${t.min}</em></a><p>${w[lang].sum.replace(/\*\*|`/g, '')}</p></li>`).join('')}</ul>`
  : `<p class="cs-cm">-- ${t.empty}</p>`;

function render() {
  const t = L[lang], i = PROJECTS.findIndex((x) => x.slug === slug), p = PROJECTS[i], d = p && get(DETAILS, p.slug);
  root.lang = lang;
  const bar = `<header class="cs-top">
    <a class="cs-back" href="${home()}#proyectos"><span aria-hidden="true">←</span> ${t.back}</a>
    <p class="cs-path" aria-hidden="true"><b>karlapocasangre</b>@portafolio:<span>~/proyectos/${p ? p.slug : '?'}</span></p>
    <div class="cs-ctl">
      ${p ? `<button type="button" class="cs-b" data-copy>${t.copy}</button><button type="button" class="cs-b" data-help aria-expanded="false" aria-controls="csHelp">? ${t.helpBtn}</button>` : ''}
      <button type="button" class="cs-b cs-theme" data-theme-btn aria-label="${t.theme[root.dataset.theme === 'light' ? 1 : 0]}"><svg viewBox="0 0 24 24" aria-hidden="true">${root.dataset.theme === 'light' ? '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>' : '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'}</svg></button>
      <button type="button" class="cs-b cs-lang" data-lang-btn aria-label="${t.lang}"><b${lang === 'es' ? ' class="on"' : ''}>ES</b> · <b${lang === 'en' ? ' class="on"' : ''}>EN</b></button>
    </div>
  </header>`;
  if (!p || !d) {
    document.title = 'Karla Pocasangre';
    document.body.innerHTML = `${bar}<main class="cs-miss"><p><span class="cs-err">E404</span> ${t.missing}</p><a href="${home()}#proyectos">${t.all} →</a></main>`;
    return;
  }
  const c = p[lang], a = get(ARCH, p.slug);
  document.title = `${c.title} — Karla Pocasangre`;
  const posts = POSTS.filter((w) => w.project === p.slug);
  const prev = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length], next = PROJECTS[(i + 1) % PROJECTS.length];
  const links = ['case', 'repo', 'demo', 'video'].filter((k) => p.links[k]);
  const logs = [d.status, c.recog].filter(Boolean);

  // secciones en orden de lectura técnica; las que no tienen datos no se muestran
  const parts = [
    ['readme', readme(p, d, t)],
    ['arquitectura', arch(a, t)],
    a?.decisions?.length && ['decisiones', decisions(a, t)],
    ['evidencia', evidence(p, d, t, posts)],
    d.screens?.length && ['interfaces', screens(p, d, t)],
    ['stack', stack(p, t)],
    ['writeups', writeups(posts, t)],
  ].filter((x) => x && x[1]);
  ids = parts.map(([id]) => id);

  document.body.innerHTML = `${bar}
  <main class="dt-layer v-pagina cs ${p.type}" id="main">
    <section class="cs-head">
      <div class="cs-head-txt">
        <p class="cs-file" aria-hidden="true">${p.slug}/README.md</p>
        <h1 class="cs-h1">${c.title}</h1>
        <p class="lead">${c.sum ?? c.out}</p>
        <ul class="cs-logs">${logs.map((x) => `<li><span class="tag" aria-hidden="true">[<b>  OK  </b>]</span> ${x}</li>`).join('')}</ul>
        ${links.length
          ? `<ul class="cs-open">${links.map((k) => `<li><a href="${p.links[k]}" target="_blank" rel="noopener"><span class="pr" aria-hidden="true">:</span>open ${t.open[k][0]} <span aria-hidden="true">↗</span></a><span class="cs-dim"> -- ${t.open[k][1]}</span></li>`).join('')}</ul>`
          : `<p class="cs-cm">-- ${t.noLinks}</p>`}
      </div>
      ${sheet(p, d, t)}
    </section>
    <div class="cs-body">
      <nav class="cs-toc" aria-label="${t.toc}">
        <p class="cs-toc-h">${t.toc}</p>
        <ol>${ids.map((id, k) => `<li><a href="#${id}"><b>${k + 1}</b><span class="sep" aria-hidden="true">:</span>${t.secs[id]}</a></li>`).join('')}</ol>
      </nav>
      <div class="cs-main">
        ${parts.map(([id, html]) => `<section class="cs-sec" id="${id}" aria-labelledby="h-${id}"><h2 class="cs-h2" id="h-${id}">${hm('#')} ${t.secs[id]}</h2>${html}</section>`).join('')}
        <nav class="cs-pn" aria-label="${t.others}">
          <a href="${pagePath(prev.slug)}" rel="prev"><kbd>[</kbd> <span class="cs-dim">${t.prev}:</span> ${prev[lang].short ?? prev[lang].title}</a>
          <a href="${pagePath(next.slug)}" rel="next"><span class="cs-dim">${t.next}:</span> ${next[lang].short ?? next[lang].title} <kbd>]</kbd></a>
        </nav>
      </div>
    </div>
  </main>
  <footer class="cs-foot"><a href="${home()}">← ${t.home}</a><span>karlapocasangre.dev</span></footer>
  <div class="cs-help" id="csHelp" role="dialog" aria-label="${t.help}" hidden><p class="cs-help-h">:help ${t.help}</p><dl>${t.keys.map(([k, v]) => `<div><dt><kbd>${k}</kbd></dt><dd>${v}</dd></div>`).join('')}</dl></div>
  <footer class="cs-status" aria-hidden="true"><span class="md">NORMAL</span><span class="fp">~/proyectos/${p.slug}</span><span class="sc" data-sec></span><span class="ps" data-pos></span><span class="msg" data-msg></span><span class="rt">${t.hint}</span><span class="lg">${lang.toUpperCase()}</span></footer>
  <p class="sr-only" role="status" aria-live="polite" data-live></p>`;
  watchToc();
}

/* índice: marca la sección que se está leyendo y la refleja en la línea de estado */
function setCurrent(id) {
  current = id;
  document.querySelectorAll('.cs-toc a').forEach((a) => (a.getAttribute('href') === `#${id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  const k = ids.indexOf(id), sec = document.querySelector('[data-sec]'), pos = document.querySelector('[data-pos]');
  if (sec) sec.textContent = L[lang].secs[id] ?? '';
  if (pos) pos.textContent = k >= 0 ? `${k + 1}/${ids.length}` : '';
  // en móvil la fila de pestañas se desplaza sola para dejar la activa a la vista (sin mover la página)
  const tab = document.querySelector('.cs-toc a[aria-current]'), row = tab?.closest('ol');
  if (row && row.scrollWidth > row.clientWidth) row.scrollTo({ left: tab.offsetLeft - row.clientWidth / 2 + tab.offsetWidth / 2 });
}
function watchToc() {
  spy?.disconnect();
  const seen = new Map();
  spy = new IntersectionObserver((es) => {
    es.forEach((e) => seen.set(e.target.id, e.isIntersecting));
    const on = ids.find((id) => seen.get(id));
    if (on && on !== current) setCurrent(on);
  }, { rootMargin: '-30% 0px -60% 0px' });
  document.querySelectorAll('.cs-sec').forEach((s) => spy.observe(s));
  setCurrent(ids[0]);
}
// al llegar al final, la última sección es la actual aunque no alcance la franja del observador
addEventListener('scroll', () => {
  if (ids.length && innerHeight + scrollY >= document.documentElement.scrollHeight - 4 && current !== ids.at(-1)) setCurrent(ids.at(-1));
}, { passive: true });

/* mensaje breve en la línea de estado (y para lectores de pantalla) */
function say(msg) {
  const el = document.querySelector('[data-msg]'), live = document.querySelector('[data-live]');
  if (live) live.textContent = msg;
  if (!el) return;
  el.textContent = msg; el.classList.add('on'); clearTimeout(msgT); msgT = setTimeout(() => el.classList.remove('on'), 1800);
}

/* visor de capturas */
const zoomable = () => shots.map((s, i) => (s.src ? i : -1)).filter((i) => i >= 0);
function openZoom(i) {
  zoom = i;
  const s = shots[i], t = L[lang], zs = zoomable(), k = zs.indexOf(i);
  if (!zlayer) { zlayer = document.createElement('div'); zlayer.className = 'dt-layer pj-pop cs-zl'; document.body.append(zlayer); root.classList.add('pj-lock'); }
  zlayer.innerHTML = `<div class="dt-zoom" role="dialog" aria-modal="true" aria-label="${s.t[0]}">
    <div class="dt-zoom-b"><button type="button" class="dt-zb" data-zclose>${t.zback}</button><span class="dt-zt"><b>${s.t[0]}</b> · ${s.t[1]}</span><a class="dt-zf" href="${s.src}" target="_blank" rel="noopener">${t.zfull}</a></div>
    <div class="dt-zoom-in" data-zclose><img src="${s.src}" alt="${s.alt}"></div>
    <div class="dt-zoom-f"><button type="button" data-zgo="-1" aria-label="${t.zprev}" ${k <= 0 ? 'disabled' : ''}>‹</button><span>${k + 1}/${zs.length} · ${t.zhint}</span><button type="button" data-zgo="1" aria-label="${t.znext}" ${k >= zs.length - 1 ? 'disabled' : ''}>›</button></div>
  </div>`;
  zlayer.querySelector('.dt-zb').focus();
}
function closeZoom() {
  const i = zoom; zoom = -1;
  zlayer?.remove(); zlayer = null; root.classList.remove('pj-lock');
  document.querySelector(`[data-zoom="${i}"]`)?.focus({ preventScroll: true });
}
const stepZoom = (dlt) => { const zs = zoomable(), k = zs.indexOf(zoom) + dlt; if (k >= 0 && k < zs.length) openZoom(zs[k]); };

/* ayuda de atajos */
const helpEl = () => document.getElementById('csHelp');
function toggleHelp(force) {
  const h = helpEl(), b = document.querySelector('[data-help]'); if (!h) return;
  const on = force ?? h.hidden;
  h.hidden = !on; b?.setAttribute('aria-expanded', String(on));
}

/* capturas: al cargar se quita el texto de espera; si fallan, se dice */
document.addEventListener('load', (e) => { if (e.target.tagName === 'IMG') e.target.closest('.dt-img')?.classList.add('is-ok'); }, true);
document.addEventListener('error', (e) => {
  const b = e.target.tagName === 'IMG' && e.target.closest('.dt-img');
  if (b) { b.classList.add('is-err'); b.dataset.wait = L[lang].imgErr; }
}, true);

document.addEventListener('click', (e) => {
  if (zoom >= 0) {
    const g = e.target.closest('[data-zgo]'); if (g) return stepZoom(+g.dataset.zgo);
    if (e.target.closest('.dt-zoom-in img, .dt-zf')) return;
    if (e.target.closest('[data-zclose]')) return closeZoom();
    return;
  }
  const z = e.target.closest('[data-zoom]'); if (z) return openZoom(+z.dataset.zoom);
  if (e.target.closest('[data-help]')) return toggleHelp();
  if (!e.target.closest('#csHelp')) toggleHelp(false);
  if (e.target.closest('[data-copy]')) { navigator.clipboard?.writeText(location.origin + location.pathname).then(() => say(L[lang].copied), () => {}); return; }
  if (e.target.closest('[data-theme-btn]')) {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('kp-theme', root.dataset.theme); } catch {}
    return rerender();
  }
  if (e.target.closest('[data-lang-btn]')) {
    lang = lang === 'es' ? 'en' : 'es';
    try { localStorage.setItem('kp-lang', lang); } catch {}
    const u = new URL(location.href); u.searchParams.delete('lang'); history.replaceState(null, '', u);
    rerender();
  }
});

/* volver a dibujar sin perder el sitio: misma sección y misma distancia dentro de ella */
function rerender() {
  const id = current, sec = document.getElementById(id), off = sec ? scrollY - sec.offsetTop : 0, y = scrollY;
  render();
  const again = document.getElementById(id);
  scrollTo(0, again ? again.offsetTop + off : y);
  if (again) setCurrent(id);
}

document.addEventListener('keydown', (e) => {
  if (zoom >= 0) {
    if (e.key === 'Escape' || e.key === 'q' || e.key === 'Backspace') { e.preventDefault(); closeZoom(); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); stepZoom(e.key === 'ArrowRight' ? 1 : -1); }
    else if (e.key === 'Tab') {
      const f = [...zlayer.querySelectorAll('button:not([disabled]), a')];
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
    }
    return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, select, [contenteditable]')) return;
  const help = helpEl();
  if (e.key === '?') { e.preventDefault(); return toggleHelp(); }
  if (e.key === 'Escape' && help && !help.hidden) { e.preventDefault(); return toggleHelp(false); }
  if (/^[1-9]$/.test(e.key)) {
    const id = ids[+e.key - 1]; if (!id) return;
    e.preventDefault();
    const s = document.getElementById(id), h = s.querySelector('h2');
    s.scrollIntoView(); history.replaceState(null, '', `#${id}`);
    h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
    return;
  }
  if (e.key === '[' || e.key === ']') { const a = document.querySelector(`.cs-pn a[rel="${e.key === '[' ? 'prev' : 'next'}"]`); if (a) location.href = a.href; return; }
  if (e.key === 'g') return scrollTo(0, 0);
  if (e.key === 'G') return scrollTo(0, document.documentElement.scrollHeight);
  if (e.key === 'Escape' || e.key === 'q') location.href = `${home()}#proyectos`;
});

render();
reveal(document.querySelectorAll('.cs-sec, .cs-pn')); // solo en la primera carga: al cambiar idioma o tema no se vuelve a animar
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
