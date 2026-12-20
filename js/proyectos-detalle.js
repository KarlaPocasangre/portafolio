// Detalle de proyecto: popup estilo «tmux display-popup» con pestañas readme · interfaces · arquitectura · stack.
import { logoSvg } from './logos.js';
import { DETAILS, ARCH, STACK } from './data/proyectos-detalle-data.js';

const L = {
  es: { tabs: ['readme', 'interfaces', 'arquitectura', 'stack'], client: 'cliente', role: 'rol', time: 'duración', status: 'estado', problem: 'el problema', did: 'qué hice', learned: 'lo que aprendí', results: 'resultados', type: 'tipo', sheet: 'ficha del proyecto', before: 'antes', after: 'cómo lo resolví', repo: 'repositorio ↗', demo: 'demo en vivo ↗', prev: '‹ anterior', next: 'siguiente ›', close: 'Cerrar detalle', copy: 'copiar enlace', copied: 'Enlace del proyecto copiado.', hint: '1–4 pestañas · ←/→ proyecto · esc cerrar', pending: 'Caso de estudio de ejemplo pendiente: por ahora solo está la captura de la tarjeta.', noArch: 'Diagrama de arquitectura pendiente.', es: '', layers: 'capas', flow: 'flujo de una petición', why: 'decisiones técnicas', techs: (n, g) => `${n} tecnología${n === 1 ? '' : 's'} · ${g} área${g === 1 ? '' : 's'}`, code: 'código fuente', live: 'demo en vivo', codeSub: 'repositorio en GitHub', liveSub: 'versión desplegada', noLinks: 'Proyecto privado: sin repositorio ni demo públicos.', case: 'caso de estudio', caseSub: 'documentación y capturas', video: 'video demo', videoSub: '3 minutos en YouTube', noLearn: '', zoom: 'Ver captura en grande', zback: '‹ volver al proyecto', zprev: 'captura anterior', znext: 'captura siguiente', zhint: '←/→ captura · esc volver', zfull: 'abrir original ↗' },
  en: { tabs: ['readme', 'screens', 'architecture', 'stack'], client: 'client', role: 'role', time: 'duration', status: 'status', problem: 'the problem', did: 'what I did', learned: 'what I learned', results: 'results', type: 'type', sheet: 'project sheet', before: 'before', after: 'how I solved it', repo: 'repository ↗', demo: 'live demo ↗', prev: '‹ previous', next: 'next ›', close: 'Close details', copy: 'copy link', copied: 'Project link copied.', hint: '1–4 tabs · ←/→ project · esc close', pending: 'Sample case study still to write: for now there is only the card screenshot.', noArch: 'Architecture diagram still to come.', es: 'Sample case study, written in Spanish for now.', layers: 'layers', flow: 'request flow', why: 'technical decisions', techs: (n, g) => `${n} technolog${n === 1 ? 'y' : 'ies'} · ${g} area${g === 1 ? '' : 's'}`, code: 'source code', live: 'live demo', codeSub: 'GitHub repository', liveSub: 'deployed version', noLinks: 'Private project: no public repository or demo.', case: 'case study', caseSub: 'documentation and screenshots', video: 'demo video', videoSub: '3 minutes on YouTube', noLearn: '', zoom: 'View screenshot full size', zback: '‹ back to the project', zprev: 'previous screenshot', znext: 'next screenshot', zhint: '←/→ screenshot · esc back', zfull: 'open original ↗' },
};
const TYPE = { es: { cliente: 'cliente real', freelance: 'freelance', academico: 'académico', personal: 'personal', hackaton: 'hackatón' }, en: { cliente: 'real client', freelance: 'freelance', academico: 'academic', personal: 'personal', hackaton: 'hackathon' } };

let ctx = null, list = [], cur = -1, tab = 0, back = null, layer = null;
// enlace directo: ?proyecto=slug en la URL mientras el modal está abierto
const setParam = (k, v) => { const u = new URL(location.href); if (v) u.searchParams.set(k, v); else u.searchParams.delete(k); history.replaceState(null, '', u); };
const copyLink = (ok) => navigator.clipboard?.writeText(location.href).then(() => ctx.toast?.(ok), () => {});
let shots = [], zoom = -1; // capturas del proyecto abierto y la que se ve en grande (-1: ninguna)
let pushed = false; // ver writeups.js: «atrás» cierra el detalle en vez de salir del sitio
const pick = (es, en) => (ctx.lang === 'es' ? es : en);
const get = (tbl, slug) => tbl[slug]?.(pick);

// la captura es un botón: se abre en grande dentro del mismo popup (visor), sin salir de la página
const pic = (s, i) => `<button type="button" class="dt-img" data-zoom="${i}" aria-label="${L[ctx.lang].zoom}: ${s.t[0]}"><img src="${s.src}" alt="${s.alt}" loading="lazy" decoding="async"><span class="dt-zi" aria-hidden="true">⤢</span></button>`;
const frame = (s, i) => s.kind === 'img'
  ? `<div class="dt-frame"><div class="bar"><i></i><i></i><i></i><span class="url">${s.url}</span></div><div class="scr img">${pic(s, i)}</div></div>`
  : s.kind === 'phone-img'
    ? `<div class="dt-raw">${pic(s, i)}</div>` // la captura ya trae el marco del teléfono
    : s.kind === 'phone'
  ? `<div class="dt-phone"><i class="notch"></i><div class="scr">${s.body}</div></div>`
  : s.kind === 'term'
    ? `<div class="dt-frame term"><div class="bar"><i></i><i></i><i></i><span>bash</span></div><div class="scr">${s.body}</div></div>`
    : `<div class="dt-frame"><div class="bar"><i></i><i></i><i></i><span class="url">${s.url}</span></div><div class="scr">${s.body}</div></div>`;

const ico = (name) => { const hit = String(name).split(/[\s·]+/).map((w) => logoSvg(w)).find(Boolean) ?? logoSvg(name); return hit ?? `<i>${String(name)[0]}</i>`; };

function archView(a, t) {
  const tiers = a.tiers.map(([name, nodes, link], k) => `
    <div class="ar-tier"><span class="ar-lbl"><b>${String(k + 1).padStart(2, '0')}</b> ${name}</span>
      <div class="ar-nodes">${nodes.map(([n, tech, role]) => `<div class="ar-node"><span class="ar-ico" aria-hidden="true">${ico(tech)}</span><span class="ar-txt"><b>${n}</b><code>${tech}</code><em>${role}</em></span></div>`).join('')}</div></div>
    ${link ? `<div class="ar-link" aria-hidden="true"><span>${link}</span></div>` : ''}`).join('');
  return `<div class="ar">
    <section class="ar-diag" aria-label="${t.layers}"><h3><span class="hm" aria-hidden="true">##</span> ${t.layers}</h3>${tiers}</section>
    <div class="ar-side">
      <section><h3><span class="hm" aria-hidden="true">##</span> ${a.flowT ?? t.flow}</h3><ol class="ar-flow">${a.flow.map((x) => `<li>${x}</li>`).join('')}</ol></section>
      <section><h3><span class="hm" aria-hidden="true">##</span> ${t.why}</h3><div class="ar-why">${a.decisions.map(([q, r]) => `<div><b>${q}</b><p>${r}</p></div>`).join('')}</div></section>
    </div></div>`;
}

function stackView(p, t) {
  const groups = get(STACK, p.slug) ?? [[ctx.lang === 'es' ? 'tecnologías' : 'technologies', p.tags.map((x) => [x, ''])]];
  const n = groups.reduce((m, [, it]) => m + it.length, 0);
  const links = [p.links.case && ['code', t.case, t.caseSub, p.links.case], p.links.repo && ['code', t.code, t.codeSub, p.links.repo], p.links.demo && ['live', t.live, t.liveSub, p.links.demo], p.links.video && ['live', t.video, t.videoSub, p.links.video]].filter(Boolean);
  return `<p class="st-sum"><span class="tx-cmd">cat stack.yml</span><span>${t.techs(n, groups.length)}</span></p>
    <div class="st-groups">${groups.map(([g, items]) => `<section class="st-g"><h3><span>${g}</span>:</h3><ul>${items.map(([x, why]) => `<li><span class="st-ico" aria-hidden="true">${ico(x)}</span><span class="st-t"><b>${x}</b>${why ? `<em>${why}</em>` : ''}</span></li>`).join('')}</ul></section>`).join('')}</div>
    ${links.length ? `<div class="st-links">${links.map(([k, a, b, href]) => `<a href="${href}" target="_blank" rel="noopener" class="st-l ${k}"><span><b>${a}</b><em>${b}</em></span><i aria-hidden="true">↗</i></a>`).join('')}</div>` : `<p class="dt-note">${t.noLinks}</p>`}`;
}

function body(p, d, t) {
  const lead = `<p class="lead">${p[ctx.lang].out}</p>`;
  const screens = d ? d.screens : [{ kind: 'term', t: [p.slug, p[ctx.lang].title], body: `<pre>${p.shot.join('\n')}</pre>` }];
  shots = screens;
  const shotsHtml = `<div class="dt-shots">${screens.map((s, i) => `<figure${s.wide ? ' class="wide"' : ''}>${frame(s, i)}<figcaption><b>${s.t[0]}</b> · ${s.t[1]}</figcaption></figure>`).join('')}</div>${d?.shotsNote ? `<p class="dt-note">${d.shotsNote}</p>` : ''}`;
  const arch = get(ARCH, p.slug);
  if (!d) return [`${lead}<p class="dt-note">${t.pending}</p>`, shotsHtml, `<p class="dt-note">${t.noArch}</p>`, stackView(p, t)][tab];
  return [
    `<div class="nf">
      <aside class="nf-card" aria-label="${t.sheet}"><p class="nf-id"><b>karlapocasangre</b>@<b>${p.slug}</b></p><p class="nf-hr" aria-hidden="true">${'─'.repeat(22)}</p>
        <dl><div><dt>${t.type}</dt><dd>${TYPE[ctx.lang][p.type]}</dd></div><div><dt>${t.client}</dt><dd>${d.client}</dd></div><div><dt>${t.role}</dt><dd>${d.role}</dd></div><div><dt>${t.time}</dt><dd>${d.time}</dd></div><div><dt>${t.status}</dt><dd><i class="dt-live">●</i> ${d.status}</dd></div></dl>
        ${d.metrics.length ? `<ul class="nf-num" aria-label="${t.results}">${d.metrics.map(([n, l]) => `<li><b>${n}</b><span>${l}</span></li>`).join('')}</ul>` : ''}
        <p class="nf-blk" aria-hidden="true">${'<i></i>'.repeat(8)}</p></aside>
      <div class="nf-story">${lead}
        <h3><span class="hm" aria-hidden="true">##</span> ${t.problem}</h3><p>${d.problem}</p>
        <h3><span class="hm" aria-hidden="true">##</span> ${t.after}</h3><ul class="dt-list">${d.solution.map((x) => `<li>${x}</li>`).join('')}</ul>
</div>
    </div>`,
    shotsHtml,
    arch ? archView(arch, t) : `<p class="dt-note">${t.noArch}</p>`,
    stackView(p, t),
  ][tab];
}

function paint(focusSel) {
  zoom = -1;
  const p = list[cur], d = get(DETAILS, p.slug), t = L[ctx.lang];
  layer.innerHTML = `<div class="dt-scrim" data-close></div>
    <div class="dt-pop ${p.type}" role="dialog" aria-modal="true" aria-labelledby="pjT">
      <div class="dt-pop-b"><span class="ttl" id="pjT"> ${p.slug} — ${p[ctx.lang].title} </span><span class="dt-acts"><button type="button" class="dt-x" data-copy>${t.copy}</button><button type="button" class="dt-x" data-close aria-label="${t.close}">q <kbd>esc</kbd></button></span></div>
      <div class="dt-tabs" role="tablist" aria-label="${p[ctx.lang].title}">${t.tabs.map((x, k) => `<button type="button" role="tab" id="pjTab${k}" aria-controls="pjPanel" data-tab="${k}" aria-selected="${k === tab}" tabindex="${k === tab ? 0 : -1}"><b>${k + 1}</b>:${x}${k === tab ? '*' : ''}</button>`).join('')}</div>
      <div class="dt-pop-in" role="tabpanel" id="pjPanel" aria-labelledby="pjTab${tab}" tabindex="0">${body(p, d, t)}</div>
      <div class="dt-pop-f"><span>${TYPE[ctx.lang][p.type]} · ${p.year} · ${t.hint}</span><div class="dt-pn"><button type="button" data-go="-1" ${cur === 0 ? 'disabled' : ''}>${t.prev}</button><span>${cur + 1}/${list.length}</span><button type="button" data-go="1" ${cur === list.length - 1 ? 'disabled' : ''}>${t.next}</button></div></div>
    </div>`;
  setParam('proyecto', p.slug);
  // el fondo (.dt-scrim) también lleva data-close pero no recibe foco: se apunta al botón
  (layer.querySelector(focusSel) ?? layer.querySelector('button[data-close]')).focus();
}

/* visor de capturas: se pinta encima del popup; Esc o «volver» regresa al proyecto */
const zoomable = () => shots.map((s, i) => (s.src ? i : -1)).filter((i) => i >= 0);
function openZoom(i) {
  zoom = i;
  layer.querySelector('.dt-zoom')?.remove();
  const s = shots[i], t = L[ctx.lang], ids = zoomable(), k = ids.indexOf(i);
  layer.insertAdjacentHTML('beforeend', `<div class="dt-zoom" role="dialog" aria-modal="true" aria-label="${s.t[0]}">
    <div class="dt-zoom-b"><button type="button" class="dt-zb" data-zclose>${t.zback}</button><span class="dt-zt"><b>${s.t[0]}</b> · ${s.t[1]}</span><a class="dt-zf" href="${s.src}" target="_blank" rel="noopener">${t.zfull}</a></div>
    <div class="dt-zoom-in" data-zclose><img src="${s.src}" alt="${s.alt}"></div>
    <div class="dt-zoom-f"><button type="button" data-zgo="-1" aria-label="${t.zprev}" ${k <= 0 ? 'disabled' : ''}>‹</button><span>${k + 1}/${ids.length} · ${t.zhint}</span><button type="button" data-zgo="1" aria-label="${t.znext}" ${k >= ids.length - 1 ? 'disabled' : ''}>›</button></div>
  </div>`);
  layer.querySelector('.dt-zb').focus();
}
function closeZoom() {
  const i = zoom; zoom = -1;
  layer.querySelector('.dt-zoom')?.remove();
  layer.querySelector(`[data-zoom="${i}"]`)?.focus({ preventScroll: true });
}
function stepZoom(d) { const ids = zoomable(), k = ids.indexOf(zoom) + d; if (k >= 0 && k < ids.length) openZoom(ids[k]); }

function onKey(e) {
  if (!layer) return;
  e.stopPropagation(); // que las teclas globales del hero (1–8, t, l, m…) no actúen detrás del popup
  if (zoom >= 0) { // con el visor abierto, las teclas son suyas
    if (e.key === 'Escape' || e.key === 'q' || e.key === 'Backspace') { e.preventDefault(); return closeZoom(); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); return stepZoom(e.key === 'ArrowRight' ? 1 : -1); }
    if (e.key === 'Tab') { const f = [...layer.querySelectorAll('.dt-zoom button:not([disabled]), .dt-zoom a')]; if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); } }
    return;
  }
  if (e.key === 'Escape' || e.key === 'q') { e.preventDefault(); return closeDetail(); }
  if (/^[1-4]$/.test(e.key)) { e.preventDefault(); tab = +e.key - 1; return paint(`#pjTab${tab}`); }
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    if (e.target.closest('[role="tablist"]')) { tab = (tab + (e.key === 'ArrowRight' ? 1 : 3)) % 4; return paint(`#pjTab${tab}`); }
    return step(e.key === 'ArrowRight' ? 1 : -1);
  }
  if (e.key === 'Tab') { // el foco no sale del popup
    const f = [...layer.querySelectorAll('button:not([disabled]):not([tabindex="-1"]), a, [tabindex="0"]')];
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
    else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
  }
}
function onClick(e) {
  if (zoom >= 0) {
    if (e.target.closest('[data-zgo]')) return stepZoom(+e.target.closest('[data-zgo]').dataset.zgo);
    if (e.target.closest('.dt-zoom-in img') || e.target.closest('.dt-zf')) return;
    if (e.target.closest('[data-zclose]')) return closeZoom();
    return;
  }
  const z = e.target.closest('[data-zoom]'); if (z) return openZoom(+z.dataset.zoom);
  if (e.target.closest('[data-copy]')) return copyLink(L[ctx.lang].copied);
  if (e.target.closest('[data-close]')) return closeDetail();
  const g = e.target.closest('[data-go]'); if (g) return step(+g.dataset.go);
  const b = e.target.closest('[data-tab]'); if (b) { tab = +b.dataset.tab; paint(`#pjTab${tab}`); }
}
function step(d) { const n = cur + d; if (n < 0 || n >= list.length) return; cur = n; tab = 0; paint('[data-go="' + d + '"]:not([disabled])'); }

/** Abre el detalle de `slug`. `projects` es la lista visible (respeta el filtro) para ←/→. */
export function openDetail(slug, projects, c, from, { fromHistory = false } = {}) {
  ctx = c; list = projects; cur = Math.max(0, list.findIndex((p) => p.slug === slug)); tab = 0; back = from ?? document.activeElement;
  if (!layer) {
    if (fromHistory) pushed = true;
    else { const u = new URL(location.href); u.searchParams.set('proyecto', slug); history.pushState({ kp: 'proyecto' }, '', u); pushed = true; }
    layer = document.createElement('div');
    layer.className = 'dt-layer pj-pop';
    layer.addEventListener('click', onClick);
    document.body.append(layer);
    addEventListener('keydown', onKey, true);
    document.documentElement.classList.add('pj-lock');
  }
  paint();
}
function closeDetail({ fromHistory = false } = {}) {
  if (!layer) return;
  zoom = -1;
  removeEventListener('keydown', onKey, true);
  layer.remove(); layer = null;
  if (fromHistory) pushed = false;
  else if (pushed) { pushed = false; history.back(); } // vuelve a la entrada sin ?proyecto
  else setParam('proyecto', null);
  document.documentElement.classList.remove('pj-lock');
  const p = list[cur];
  (document.querySelector(`[data-detail="${p?.slug}"]`) ?? back)?.focus({ preventScroll: false });
}

// «atrás» / «adelante» del navegador o del teléfono
addEventListener('popstate', () => {
  const slug = new URLSearchParams(location.search).get('proyecto');
  if (!slug && layer) closeDetail({ fromHistory: true });
  else if (slug && !layer && ctx && list.some((p) => p.slug === slug)) openDetail(slug, list, ctx, null, { fromHistory: true });
});
