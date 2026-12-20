// Página propia de cada proyecto (/proyectos/<slug>/): reemplaza al popup del detalle.
// Misma información que tenía el popup (readme · interfaces · arquitectura · stack), en una sola página con índice lateral,
// barra propia (volver, tema, idioma), portada, capturas ampliables y navegación al proyecto anterior/siguiente.
// Los datos salen de los mismos archivos que usa el inicio: nada se escribe dos veces.
import { logoSvg } from './logos.js';
import { PROJECTS } from './data/proyectos-data.js';
import { DETAILS, ARCH, STACK } from './data/proyectos-detalle-data.js';
import { POSTS } from './data/writeups-data.js';

const L = {
  es: {
    secs: ['readme', 'interfaces', 'arquitectura', 'stack'], toc: 'en esta página', back: '~/proyectos', home: 'volver al portafolio',
    client: 'cliente', role: 'rol', time: 'duración', status: 'estado', results: 'resultados', type: 'tipo', sheet: 'ficha del proyecto',
    problem: 'el problema', after: 'cómo lo resolví', was: 'antes', now: 'después', prev: 'anterior', next: 'siguiente', others: 'otros proyectos',
    writeups: 'writeups de este proyecto', min: 'min de lectura',
    layers: 'capas', flow: 'flujo de una petición', why: 'decisiones técnicas',
    techs: (n, g) => `${n} tecnología${n === 1 ? '' : 's'} · ${g} área${g === 1 ? '' : 's'}`,
    code: 'código fuente', codeSub: 'repositorio en GitHub', live: 'demo en vivo', liveSub: 'versión desplegada',
    case: 'caso de estudio', caseSub: 'documentación y capturas', video: 'video demo', videoSub: '3 minutos en YouTube',
    noLinks: 'Proyecto privado: sin repositorio ni demo públicos.', noArch: 'Diagrama de arquitectura pendiente.',
    zoom: 'Ver captura en grande', zback: '‹ volver al proyecto', zprev: 'captura anterior', znext: 'captura siguiente', zhint: '←/→ captura · esc volver', zfull: 'abrir original ↗',
    theme: ['Cambiar a tema claro', 'Cambiar a tema oscuro'], lang: 'Switch to English', copy: 'copiar enlace', copied: 'enlace copiado',
    missing: 'Ese proyecto no existe.', all: 'ver todos los proyectos',
  },
  en: {
    secs: ['readme', 'screens', 'architecture', 'stack'], toc: 'on this page', back: '~/projects', home: 'back to the portfolio',
    client: 'client', role: 'role', time: 'duration', status: 'status', results: 'results', type: 'type', sheet: 'project sheet',
    problem: 'the problem', after: 'how I solved it', was: 'before', now: 'after', prev: 'previous', next: 'next', others: 'other projects',
    writeups: 'writeups from this project', min: 'min read',
    layers: 'layers', flow: 'request flow', why: 'technical decisions',
    techs: (n, g) => `${n} technolog${n === 1 ? 'y' : 'ies'} · ${g} area${g === 1 ? '' : 's'}`,
    code: 'source code', codeSub: 'GitHub repository', live: 'live demo', liveSub: 'deployed version',
    case: 'case study', caseSub: 'documentation and screenshots', video: 'demo video', videoSub: '3 minutes on YouTube',
    noLinks: 'Private project: no public repository or demo.', noArch: 'Architecture diagram still to come.',
    zoom: 'View screenshot full size', zback: '‹ back to the project', zprev: 'previous screenshot', znext: 'next screenshot', zhint: '←/→ screenshot · esc back', zfull: 'open original ↗',
    theme: ['Switch to light theme', 'Switch to dark theme'], lang: 'Cambiar a español', copy: 'copy link', copied: 'link copied',
    missing: 'That project does not exist.', all: 'see all projects',
  },
};
const IDS = ['readme', 'interfaces', 'arquitectura', 'stack'];
const TYPE = { es: { cliente: 'cliente real', freelance: 'freelance', academico: 'académico', personal: 'personal', hackaton: 'hackatón' }, en: { cliente: 'real client', freelance: 'freelance', academico: 'academic', personal: 'personal', hackaton: 'hackathon' } };

const root = document.documentElement;
const slug = document.body.dataset.slug;
let lang = root.lang === 'en' ? 'en' : 'es';
let shots = [], zoom = -1, zlayer = null, spy = null;
const pick = (es, en) => (lang === 'es' ? es : en);
const get = (tbl, s) => tbl[s]?.(pick);
const home = () => `/${lang === 'en' ? '?lang=en' : ''}`;
const pagePath = (s) => `/proyectos/${s}/`;

const ico = (name) => { const hit = String(name).split(/[\s·]+/).map((w) => logoSvg(w)).find(Boolean) ?? logoSvg(name); return hit ?? `<i>${String(name)[0]}</i>`; };
const hm = (m = '##') => `<span class="hm" aria-hidden="true">${m}</span>`;

/* ── capturas (mismo marco que el popup) ── */
const pic = (s, i) => `<button type="button" class="dt-img" data-zoom="${i}" aria-label="${L[lang].zoom}: ${s.t[0]}"><img src="${s.src}" alt="${s.alt}" loading="lazy" decoding="async"><span class="dt-zi" aria-hidden="true">⤢</span></button>`;
const frame = (s, i) => s.kind === 'img'
  ? `<div class="dt-frame"><div class="bar"><i></i><i></i><i></i><span class="url">${s.url}</span></div><div class="scr img">${pic(s, i)}</div></div>`
  : s.kind === 'phone-img' ? `<div class="dt-raw">${pic(s, i)}</div>`
  : s.kind === 'phone' ? `<div class="dt-phone"><i class="notch"></i><div class="scr">${s.body}</div></div>`
  : s.kind === 'term' ? `<div class="dt-frame term"><div class="bar"><i></i><i></i><i></i><span>bash</span></div><div class="scr">${s.body}</div></div>`
  : `<div class="dt-frame"><div class="bar"><i></i><i></i><i></i><span class="url">${s.url}</span></div><div class="scr">${s.body}</div></div>`;

function readme(p, d, t) {
  return `<div class="nf">
    <aside class="nf-card" aria-label="${t.sheet}"><p class="nf-id"><b>karlapocasangre</b>@<b>${p.slug}</b></p><p class="nf-hr" aria-hidden="true">${'─'.repeat(22)}</p>
      <dl><div><dt>${t.type}</dt><dd>${TYPE[lang][p.type]}</dd></div><div><dt>${t.client}</dt><dd>${d.client}</dd></div><div><dt>${t.role}</dt><dd>${d.role}</dd></div><div><dt>${t.time}</dt><dd>${d.time}</dd></div><div><dt>${t.status}</dt><dd><i class="dt-live">●</i> ${d.status}</dd></div></dl>
      <p class="nf-blk" aria-hidden="true">${'<i></i>'.repeat(8)}</p></aside>
    <div class="nf-story">
      <h3>${hm()} ${t.problem}</h3><p>${d.problem}</p>
      <h3>${hm()} ${t.after}</h3><ul class="dt-list">${d.solution.map((x) => `<li>${x}</li>`).join('')}</ul>
    </div>
  </div>`;
}

function screens(p, d) {
  shots = d.screens;
  return `<div class="dt-shots">${shots.map((s, i) => `<figure${s.wide ? ' class="wide"' : ''}>${frame(s, i)}<figcaption><b>${s.t[0]}</b> · ${s.t[1]}</figcaption></figure>`).join('')}</div>${d.shotsNote ? `<p class="dt-note">${d.shotsNote}</p>` : ''}`;
}

function arch(a, t) {
  if (!a) return `<p class="dt-note">${t.noArch}</p>`;
  const tiers = a.tiers.map(([name, nodes, link], k) => `
    <div class="ar-tier"><span class="ar-lbl"><b>${String(k + 1).padStart(2, '0')}</b> ${name}</span>
      <div class="ar-nodes">${nodes.map(([n, tech, role]) => `<div class="ar-node"><span class="ar-ico" aria-hidden="true">${ico(tech)}</span><span class="ar-txt"><b>${n}</b><code>${tech}</code><em>${role}</em></span></div>`).join('')}</div></div>
    ${link ? `<div class="ar-link" aria-hidden="true"><span>${link}</span></div>` : ''}`).join('');
  return `<div class="ar">
    <section class="ar-diag" aria-label="${t.layers}"><h3>${hm()} ${t.layers}</h3>${tiers}</section>
    <div class="ar-side">
      <section><h3>${hm()} ${a.flowT ?? t.flow}</h3><ol class="ar-flow">${a.flow.map((x) => `<li>${x}</li>`).join('')}</ol></section>
      <section><h3>${hm()} ${t.why}</h3><div class="ar-why">${a.decisions.map(([q, r]) => `<div><b>${q}</b><p>${r}</p></div>`).join('')}</div></section>
    </div></div>`;
}

const linksOf = (p, t) => [p.links.case && ['code', t.case, t.caseSub, p.links.case], p.links.repo && ['code', t.code, t.codeSub, p.links.repo], p.links.demo && ['live', t.live, t.liveSub, p.links.demo], p.links.video && ['live', t.video, t.videoSub, p.links.video]].filter(Boolean);

function stack(p, t) {
  const groups = get(STACK, p.slug) ?? [[lang === 'es' ? 'tecnologías' : 'technologies', p.tags.map((x) => [x, ''])]];
  const n = groups.reduce((m, [, it]) => m + it.length, 0);
  return `<p class="st-sum"><span class="tx-cmd">cat stack.yml</span><span>${t.techs(n, groups.length)}</span></p>
    <div class="st-groups">${groups.map(([g, items]) => `<section class="st-g"><h3><span>${g}</span>:</h3><ul>${items.map(([x, why]) => `<li><span class="st-ico" aria-hidden="true">${ico(x)}</span><span class="st-t"><b>${x}</b>${why ? `<em>${why}</em>` : ''}</span></li>`).join('')}</ul></section>`).join('')}</div>`;
}

/* cifra de resultados: primero qué se mide, luego el número; «A → B» se lee como antes / después */
function metric([n, l], t) {
  const ab = String(n).split(/\s*→\s*/);
  if (ab.length !== 2) return `<li><span class="lb">${l}</span><span class="v"><b>${n}</b></span></li>`;
  return `<li class="is-delta"><span class="lb">${l}</span>
    <span class="v" aria-hidden="true"><span class="pt was"><b>${ab[0]}</b><em>${t.was}</em></span><i>→</i><span class="pt"><b>${ab[1]}</b><em>${t.now}</em></span></span>
    <span class="sr-only">${t.was}: ${ab[0]}, ${t.now}: ${ab[1]}</span></li>`;
}

const minutes = (x) => Math.max(1, Math.round(x.body.reduce((n, b) => n + [].concat(b[1]).join(' ').split(/\s+/).length, 0) / 200));

function render() {
  const t = L[lang], i = PROJECTS.findIndex((x) => x.slug === slug), p = PROJECTS[i], d = p && get(DETAILS, p.slug);
  root.lang = lang;
  const bar = `<header class="cs-top">
    <a class="cs-back" href="${home()}#proyectos"><span aria-hidden="true">←</span> ${t.back}</a>
    <p class="cs-path" aria-hidden="true"><b>karlapocasangre</b>@portafolio:<span>~/proyectos/${p ? p.slug : '?'}</span></p>
    <div class="cs-ctl">
      ${p ? `<button type="button" class="cs-b" data-copy>${t.copy}</button>` : ''}
      <button type="button" class="cs-b cs-theme" data-theme-btn aria-label="${t.theme[root.dataset.theme === 'light' ? 1 : 0]}"><svg viewBox="0 0 24 24" aria-hidden="true">${root.dataset.theme === 'light' ? '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>' : '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'}</svg></button>
      <button type="button" class="cs-b cs-lang" data-lang-btn aria-label="${t.lang}"><b${lang === 'es' ? ' class="on"' : ''}>ES</b> · <b${lang === 'en' ? ' class="on"' : ''}>EN</b></button>
    </div>
  </header>`;
  if (!p || !d) {
    document.title = 'Karla Pocasangre';
    document.body.innerHTML = `${bar}<main class="cs-miss"><p>${t.missing}</p><a href="${home()}#proyectos">${t.all} →</a></main>`;
    return;
  }
  const c = p[lang];
  document.title = `${c.title} — Karla Pocasangre`;
  const links = linksOf(p, t);
  const cover = p.img
    ? `<figure class="cs-cover"><img src="${p.img.src}" alt="${p.img[lang] ?? p.img.es}" decoding="async"></figure>`
    : `<figure class="cs-cover is-ascii" aria-hidden="true"><pre>${p.shot.join('\n')}</pre></figure>`;
  const posts = POSTS.filter((w) => w.project === p.slug);
  const prev = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length], next = PROJECTS[(i + 1) % PROJECTS.length];
  const secs = [readme(p, d, t), screens(p, d), arch(get(ARCH, p.slug), t), stack(p, t)];

  document.body.innerHTML = `${bar}
  <main class="dt-layer v-pagina cs ${p.type}" id="main">
    <section class="cs-hero">
      <div class="cs-hero-txt">
        <p class="cs-kick">${[c.role, TYPE[lang][p.type], p.year].filter(Boolean).join(' · ')} <span class="cs-st"><i aria-hidden="true">●</i> ${d.status}</span></p>
        <h1 class="cs-h1">${c.title}</h1>
        <p class="lead">${c.out}</p>
        ${d.metrics.length ? `<ul class="cs-nums" aria-label="${t.results}">${d.metrics.map((m) => metric(m, t)).join('')}</ul>` : ''}
        ${links.length ? `<div class="cs-links">${links.map(([k, a, b, href], j) => `<a href="${href}" target="_blank" rel="noopener" class="cs-l ${k}${j === 0 ? ' pri' : ''}"><b>${a}</b><em>${b}</em><i aria-hidden="true">↗</i></a>`).join('')}</div>` : `<p class="dt-note">${t.noLinks}</p>`}
      </div>
      ${cover}
    </section>
    <div class="cs-body">
      <nav class="cs-toc" aria-label="${t.toc}">
        <p class="cs-toc-h">${t.toc}</p>
        <ol>${t.secs.map((s, k) => `<li><a href="#${IDS[k]}"><b>${k + 1}</b>${s}</a></li>`).join('')}${posts.length ? `<li><a href="#writeups"><b>${IDS.length + 1}</b>writeups</a></li>` : ''}</ol>
      </nav>
      <div class="cs-main">
        ${secs.map((html, k) => `<section class="cs-sec" id="${IDS[k]}" aria-labelledby="h-${IDS[k]}"><h2 class="cs-h2" id="h-${IDS[k]}">${hm('#')} ${t.secs[k]}</h2>${html}</section>`).join('')}
        ${posts.length ? `<section class="cs-sec" id="writeups" aria-labelledby="h-writeups"><h2 class="cs-h2" id="h-writeups">${hm('#')} ${t.writeups}</h2>
          <ul class="cs-posts">${posts.map((w) => `<li><a href="${lang === 'en' ? '/en' : ''}/writeups/${w.slug}/"><b>${w[lang].title}</b><span>${w[lang].sum.replace(/\*\*|`/g, '')}</span><em>${minutes(w[lang])} ${t.min} →</em></a></li>`).join('')}</ul></section>` : ''}
      </div>
    </div>
    <nav class="cs-pn" aria-label="${t.others}">
      <a class="cs-pn-a prev" href="${pagePath(prev.slug)}" rel="prev"><em>← ${t.prev}</em><b>${prev[lang].short ?? prev[lang].title}</b></a>
      <a class="cs-pn-a next" href="${pagePath(next.slug)}" rel="next"><em>${t.next} →</em><b>${next[lang].short ?? next[lang].title}</b></a>
    </nav>
  </main>
  <footer class="cs-foot"><a href="${home()}">← ${t.home}</a><span>karlapocasangre.dev</span></footer>
  <p class="cs-toast" role="status" aria-live="polite"></p>`;
  watchToc();
}

/* índice lateral: marca la sección que se está leyendo */
function watchToc() {
  spy?.disconnect();
  const links = [...document.querySelectorAll('.cs-toc a')];
  const seen = new Map();
  spy = new IntersectionObserver((es) => {
    es.forEach((e) => seen.set(e.target.id, e.isIntersecting));
    const on = [...document.querySelectorAll('.cs-sec')].find((s) => seen.get(s.id));
    if (on) links.forEach((a) => (a.getAttribute('href') === `#${on.id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  }, { rootMargin: '-30% 0px -60% 0px' });
  document.querySelectorAll('.cs-sec').forEach((s) => spy.observe(s));
}

/* visor de capturas */
const zoomable = () => shots.map((s, i) => (s.src ? i : -1)).filter((i) => i >= 0);
function openZoom(i) {
  zoom = i;
  const s = shots[i], t = L[lang], ids = zoomable(), k = ids.indexOf(i);
  if (!zlayer) { zlayer = document.createElement('div'); zlayer.className = 'dt-layer pj-pop cs-zl'; document.body.append(zlayer); root.classList.add('pj-lock'); }
  zlayer.innerHTML = `<div class="dt-zoom" role="dialog" aria-modal="true" aria-label="${s.t[0]}">
    <div class="dt-zoom-b"><button type="button" class="dt-zb" data-zclose>${t.zback}</button><span class="dt-zt"><b>${s.t[0]}</b> · ${s.t[1]}</span><a class="dt-zf" href="${s.src}" target="_blank" rel="noopener">${t.zfull}</a></div>
    <div class="dt-zoom-in" data-zclose><img src="${s.src}" alt="${s.alt}"></div>
    <div class="dt-zoom-f"><button type="button" data-zgo="-1" aria-label="${t.zprev}" ${k <= 0 ? 'disabled' : ''}>‹</button><span>${k + 1}/${ids.length} · ${t.zhint}</span><button type="button" data-zgo="1" aria-label="${t.znext}" ${k >= ids.length - 1 ? 'disabled' : ''}>›</button></div>
  </div>`;
  zlayer.querySelector('.dt-zb').focus();
}
function closeZoom() {
  const i = zoom; zoom = -1;
  zlayer?.remove(); zlayer = null; root.classList.remove('pj-lock');
  document.querySelector(`[data-zoom="${i}"]`)?.focus({ preventScroll: true });
}
const stepZoom = (dlt) => { const ids = zoomable(), k = ids.indexOf(zoom) + dlt; if (k >= 0 && k < ids.length) openZoom(ids[k]); };

function toast(msg) {
  const el = document.querySelector('.cs-toast'); if (!el) return;
  el.textContent = msg; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 1800);
}

document.addEventListener('click', (e) => {
  if (zoom >= 0) {
    const g = e.target.closest('[data-zgo]'); if (g) return stepZoom(+g.dataset.zgo);
    if (e.target.closest('.dt-zoom-in img, .dt-zf')) return;
    if (e.target.closest('[data-zclose]')) return closeZoom();
    return;
  }
  const z = e.target.closest('[data-zoom]'); if (z) return openZoom(+z.dataset.zoom);
  if (e.target.closest('[data-copy]')) { navigator.clipboard?.writeText(location.origin + location.pathname).then(() => toast(L[lang].copied), () => {}); return; }
  if (e.target.closest('[data-theme-btn]')) {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('kp-theme', root.dataset.theme); } catch {}
    return render();
  }
  if (e.target.closest('[data-lang-btn]')) {
    lang = lang === 'es' ? 'en' : 'es';
    try { localStorage.setItem('kp-lang', lang); } catch {}
    const u = new URL(location.href); u.searchParams.delete('lang'); history.replaceState(null, '', u);
    const y = scrollY; render(); scrollTo(0, y);
  }
});
document.addEventListener('keydown', (e) => {
  if (zoom < 0) return;
  if (e.key === 'Escape' || e.key === 'q' || e.key === 'Backspace') { e.preventDefault(); closeZoom(); }
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); stepZoom(e.key === 'ArrowRight' ? 1 : -1); }
  else if (e.key === 'Tab') {
    const f = [...zlayer.querySelectorAll('button:not([disabled]), a')];
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
    else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
  }
});

render();
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
