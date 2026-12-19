import { DIRS, POSTS } from './data/writeups-data.js';

let ctx = null; // { lang, motionOn, toast }
let state = { dir: 'todos', sel: POSTS[0].slug };

const L = {
  es: {
    title: 'Writeups', intro: 'Lo que aprendí construyendo mis proyectos, por escrito: seguridad, backend e IA, con los problemas reales y cómo los resolví. Navega como en un gestor de archivos o con clic.',
    dirs: 'Carpetas', files: 'Writeups', preview: 'Vista previa', toc: 'contenido', read: 'leer writeup', min: 'min de lectura',
    level: { easy: 'fácil', medium: 'media', hard: 'difícil' }, hint: '↑↓ / j k mover · ← → / h l cambiar de columna · enter abrir',
    empty: 'carpeta vacía', from: 'del proyecto', close: 'Cerrar writeup', back: 'q volver', copy: 'copiar enlace', copied: 'Enlace del writeup copiado.', pager: 'q / esc salir · ↑↓ / j k desplazar · espacio página',
    months: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
  },
  en: {
    title: 'Writeups', intro: 'What I learned building my projects, written down: security, backend and AI, with the real problems and how I solved them. Browse it like a file manager or just click.',
    dirs: 'Folders', files: 'Writeups', preview: 'Preview', toc: 'contents', read: 'read writeup', min: 'min read',
    level: { easy: 'easy', medium: 'medium', hard: 'hard' }, hint: '↑↓ / j k move · ← → / h l switch column · enter open',
    empty: 'empty folder', from: 'from the project', close: 'Close writeup', back: 'q back', copy: 'copy link', copied: 'Writeup link copied.', pager: 'q / esc quit · ↑↓ / j k scroll · space page',
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  },
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const date = (s, t) => { const [y, m] = s.split('-').map(Number); return `${t.months[m - 1]} ${y}`; };
// texto del artículo: `código` y **negrita** (todo lo demás se escapa)
const md = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
const plain = (b) => [].concat(b[1]).join(' ');
const words = (p) => p.body.reduce((n, b) => n + plain(b).split(/\s+/).length, 0);
const minutes = (p) => Math.max(1, Math.round(words(p[ctx.lang]) / 200));
const size = (p) => `${(new Blob([p.es.body.map(plain).join('\n')]).size / 1024).toFixed(1)}K`;
const toc = (x) => x.body.filter((b) => b[0] === 'h').map((b) => b[1]);
let reader = null, readerBack = null;
// historial: abrir el lector agrega una entrada, así el botón «atrás» del teléfono lo cierra en vez de salir del sitio
let pushed = false;
const urlWith = (k, v) => { const u = new URL(location.href); u.searchParams.set(k, v); return u; };
// enlace directo: ?writeup=slug en la URL mientras el modal está abierto
const setParam = (k, v) => { const u = new URL(location.href); if (v) u.searchParams.set(k, v); else u.searchParams.delete(k); history.replaceState(null, '', u); };
// se copia la página estática del writeup (scripts/gen-writeups.mjs): tiene su propia vista previa al compartir y Google la indexa
const copyLink = (ok, slug) => navigator.clipboard?.writeText(`${location.origin}${ctx.lang === 'en' ? '/en' : ''}/writeups/${slug}/`).then(() => ctx.toast?.(ok), () => {});
const inDir = (dir) => POSTS.filter((p) => dir === 'todos' || p.dir === dir);

export function mountWriteups(section, { lang, motionOn, toast }) {
  ctx = { lang, motionOn, toast };
  const t = L[lang];
  section.className = 'wu';
  section.innerHTML = `<div class="wu-in">
    <header class="tx-sec-head">
      <span class="tx-eyebrow"><span class="num">07 ──</span> ~/writeups</span>
      <h2 class="tx-h2" id="h-writeups">${t.title}</h2>
      <p class="wu-intro">${t.intro}</p>
    </header>
    <div class="wu-top"><span class="tx-cmd">lf ~/writeups</span></div>
    <div class="lf" id="lf">
      <div class="lf-bar"><span class="dot r"></span><span class="dot y"></span><span class="dot g"></span><span class="lf-path" id="lfPath"></span></div>
      <div class="lf-cols">
        <nav class="lf-col lf-dirs" aria-label="${t.dirs}"><ul id="lfDirs"></ul></nav>
        <div class="lf-col lf-files" aria-label="${t.files}" role="region"><ul id="lfFiles"></ul></div>
        <article class="lf-col lf-prev" id="lfPrev" aria-live="polite" aria-label="${t.preview}"></article>
      </div>
      <div class="lf-status"><span id="lfPerm"></span><span class="sp"></span><span class="lf-hint">${t.hint}</span><span id="lfPos"></span></div>
    </div>
  </div>`;

  const dirs = section.querySelector('#lfDirs');
  const files = section.querySelector('#lfFiles');
  dirs.addEventListener('click', (e) => { const b = e.target.closest('[data-dir]'); if (b) { setDir(b.dataset.dir); focusDir(); } });
  files.addEventListener('click', (e) => { const b = e.target.closest('[data-slug]'); if (b) {
    select(b.dataset.slug);
    focusFile();
    // en móvil la vista previa queda debajo: bajar hasta ella
    if (matchMedia('(max-width: 960px)').matches) section.querySelector('#lfPrev').scrollIntoView({ behavior: ctx.motionOn() ? 'smooth' : 'auto', block: 'start' });
  } });
  section.querySelector('#lfPrev').addEventListener('click', (e) => { const r = e.target.closest('[data-read]'); if (r) openReader(r.dataset.read); });

  // teclado estilo lf: los atajos solo actúan con el foco dentro del gestor
  dirs.addEventListener('keydown', (e) => {
    const k = e.key;
    if (['ArrowDown', 'j', 'ArrowUp', 'k'].includes(k)) {
      const ids = DIRS.map((d) => d.id);
      const i = ids.indexOf(state.dir) + (k === 'ArrowDown' || k === 'j' ? 1 : -1);
      if (ids[i]) { setDir(ids[i]); focusDir(); }
    } else if (['ArrowRight', 'l', 'Enter'].includes(k)) focusFile();
    else return;
    e.preventDefault(); e.stopPropagation();
  });
  files.addEventListener('keydown', (e) => {
    const k = e.key;
    const list = inDir(state.dir);
    const i = list.findIndex((p) => p.slug === state.sel);
    if (['ArrowDown', 'j'].includes(k)) { if (list[i + 1]) { select(list[i + 1].slug); focusFile(); } }
    else if (['ArrowUp', 'k'].includes(k)) { if (list[i - 1]) { select(list[i - 1].slug); focusFile(); } }
    else if (['ArrowLeft', 'h'].includes(k)) focusDir();
    else if (['ArrowRight', 'l', 'Enter'].includes(k)) section.querySelector('#lfPrev [data-read]')?.focus();
    else if (k === 'g' || k === 'G') { const p = k === 'g' ? list[0] : list.at(-1); if (p) { select(p.slug); focusFile(); } }
    else return;
    e.preventDefault(); e.stopPropagation();
  });
  section.querySelector('#lfPrev').addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'h'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); focusFile(); }
  });
  render();
}

function focusDir() { document.querySelector(`#lfDirs [data-dir="${state.dir}"]`)?.focus(); }
function focusFile() { document.querySelector(`#lfFiles [data-slug="${state.sel}"]`)?.focus(); }

export function setDir(dir) {
  if (!ctx || !DIRS.some((d) => d.id === dir)) return false;
  state.dir = dir;
  const list = inDir(dir);
  if (!list.some((p) => p.slug === state.sel)) state.sel = list[0]?.slug ?? null;
  render();
  return true;
}
export function select(slug) {
  if (!ctx) return;
  state.sel = slug;
  render();
}
/** Para el prompt: "less jwt" → busca por inicio del slug o por texto del título. */
export function openPost(q, { scroll = false } = {}) {
  if (!ctx) return null;
  const v = String(q).toLowerCase().replace(/\.md$/, '');
  const p = POSTS.find((x) => x.slug.startsWith(v)) ?? POSTS.find((x) => x.slug.includes(v) || x[ctx.lang].title.toLowerCase().includes(v));
  if (!p) return null;
  state.dir = inDir(state.dir).includes(p) ? state.dir : 'todos';
  state.sel = p.slug;
  render();
  if (scroll) document.getElementById('lf')?.scrollIntoView({ behavior: ctx.motionOn() ? 'smooth' : 'auto', block: 'center' });
  return p;
}
export const postSlugs = () => POSTS.map((p) => p.slug);

function render() {
  const sec = document.getElementById('writeups');
  if (!sec?.querySelector('#lf')) return;
  const t = L[ctx.lang];
  const list = inDir(state.dir);
  const p = POSTS.find((x) => x.slug === state.sel);

  sec.querySelector('#lfDirs').innerHTML = DIRS.map((d) => `<li><button type="button" data-dir="${d.id}" class="${d.id === state.dir ? 'on' : ''}" aria-pressed="${d.id === state.dir}" tabindex="${d.id === state.dir ? 0 : -1}">
      <span class="ic" aria-hidden="true">${d.id === state.dir ? '▾' : '▸'}</span><span class="nm">${d[ctx.lang]}/</span><span class="ct">${inDir(d.id).length}</span></button></li>`).join('');

  sec.querySelector('#lfFiles').innerHTML = list.length ? list.map((x) => `<li><button type="button" data-slug="${x.slug}" class="dir-${x.dir} ${x.slug === state.sel ? 'on' : ''}" aria-current="${x.slug === state.sel}" tabindex="${x.slug === state.sel ? 0 : -1}">
      <span class="ic" aria-hidden="true">≡</span><span class="nm">${x.slug}.md</span><span class="dt">${x.date.slice(2)}</span></button></li>`).join('')
    : `<li class="empty">${t.empty}</li>`;

  sec.querySelector('#lfPrev').innerHTML = p ? `<div class="pv-file">${esc(p.slug)}.md</div>
      <h3>${esc(p[ctx.lang].title)}</h3>
      <p class="pv-meta"><span>${date(p.date, t)}</span><span>${minutes(p)} ${t.min}</span><span class="pv-from">${t.from} ${p.project}</span></p>
      <ul class="tx-tags">${p.tags.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      <p class="pv-sum">${esc(p[ctx.lang].sum)}</p>
      <p class="pv-h">## ${t.toc}</p>
      <ol class="pv-toc">${toc(p[ctx.lang]).map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
      <button type="button" class="tx-btn pv-read" data-read="${p.slug}"><span class="tx-comment">$</span> less ${esc(p.slug)}.md <span class="go">→ ${t.read}</span></button>` : '';

  sec.querySelector('#lfPath').innerHTML = `~/writeups/${state.dir === 'todos' ? '' : `${state.dir}/`}<b>${p ? `${p.slug}.md` : ''}</b>`;
  sec.querySelector('#lfPerm').textContent = p ? `-rw-r--r-- karla ${size(p).padStart(5)} ${p.date}` : '';
  const i = list.findIndex((x) => x.slug === state.sel);
  sec.querySelector('#lfPos').textContent = `${list.length ? i + 1 : 0}/${list.length}`;
}

/* ── lector estilo «less»: el artículo completo encima de la página; q / Esc vuelve al gestor ── */
function blocks(x) {
  return x.body.map((b, i) => {
    if (b[0] === 'h') return `<h4 id="wr-h${i}">## ${esc(b[1])}</h4>`;
    if (b[0] === 'ul') return `<ul>${b[1].map((li) => `<li>${md(li)}</li>`).join('')}</ul>`;
    if (b[0] === 'code') return `<pre class="wr-code">${esc(b[1])}</pre>`;
    if (b[0] === 'note') return `<p class="wr-note">${md(b[1])}</p>`;
    return `<p>${md(b[1])}</p>`;
  }).join('');
}
export function openReader(slug, { fromHistory = false } = {}) {
  const p = POSTS.find((x) => x.slug === slug);
  if (!p) return;
  const wasOpen = !!reader;
  const t = L[ctx.lang], x = p[ctx.lang];
  readerBack = document.activeElement;
  reader?.remove();
  reader = document.createElement('div');
  reader.className = 'wr-layer';
  reader.dataset.slug = p.slug;
  reader.innerHTML = `<div class="wr-scrim" data-wr-close></div>
    <article class="wr" role="dialog" aria-modal="true" aria-labelledby="wrT">
      <div class="wr-bar"><span class="wr-file">less ~/writeups/${p.dir}/<b>${p.slug}.md</b></span><span class="wr-acts"><button type="button" class="wr-x" data-wr-copy>${t.copy}</button><button type="button" class="wr-x" data-wr-close aria-label="${t.close}">${t.back}</button></span></div>
      <div class="wr-in" tabindex="0">
        <p class="wr-meta"><span>${date(p.date, t)}</span><span>${minutes(p)} ${t.min}</span><span>${t.from} ${p.project}</span></p>
        <h3 id="wrT">${esc(x.title)}</h3>
        <ul class="tx-tags">${p.tags.map((g) => `<li>${esc(g)}</li>`).join('')}</ul>
        <p class="wr-lead">${md(x.sum)}</p>
        ${blocks(x)}
        <p class="wr-end">(END)</p>
      </div>
      <div class="wr-sl"><span class="m">less</span><span class="f">${p.slug}.md</span><span class="sp"></span><span class="h">${t.pager}</span><span class="pc" id="wrPct">0%</span></div>
    </article>`;
  document.body.append(reader);
  document.documentElement.classList.add('pj-lock');
  const box = reader.querySelector('.wr-in');
  const pct = () => { const m = box.scrollHeight - box.clientHeight; reader.querySelector('#wrPct').textContent = `${m > 0 ? Math.round((box.scrollTop / m) * 100) : 100}%`; };
  box.addEventListener('scroll', pct); pct();
  reader.addEventListener('click', (e) => { if (e.target.closest('[data-wr-copy]')) return copyLink(t.copied, p.slug); if (e.target.closest('[data-wr-close]')) closeReader(); });
  if (fromHistory) pushed = true;
  else if (!wasOpen) { history.pushState({ kp: 'writeup' }, '', urlWith('writeup', p.slug)); pushed = true; }
  else setParam('writeup', p.slug);
  addEventListener('keydown', readerKey, true);
  box.focus();
}
function readerKey(e) {
  if (!reader) return;
  e.stopPropagation(); // las teclas globales del sitio no actúan detrás del lector
  const box = reader.querySelector('.wr-in');
  const k = e.key;
  if (k === 'Escape' || k === 'q') { e.preventDefault(); return closeReader(); }
  if (k === 'j') { e.preventDefault(); box.scrollBy(0, 40); }
  else if (k === 'k') { e.preventDefault(); box.scrollBy(0, -40); }
  else if (k === 'g') { e.preventDefault(); box.scrollTo(0, 0); }
  else if (k === 'G') { e.preventDefault(); box.scrollTo(0, box.scrollHeight); }
  else if (k === 'Tab') { // el foco recorre texto → copiar enlace → volver, sin salir del lector
    e.preventDefault();
    const f = [box, reader.querySelector('button[data-wr-copy]'), reader.querySelector('button[data-wr-close]')];
    const i = f.indexOf(document.activeElement);
    f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus();
  }
}
function closeReader({ fromHistory = false } = {}) {
  if (!reader) return;
  removeEventListener('keydown', readerKey, true);
  reader.remove(); reader = null;
  if (fromHistory) pushed = false;
  else if (pushed) { pushed = false; history.back(); } // vuelve a la entrada sin ?writeup
  else setParam('writeup', null);
  document.documentElement.classList.remove('pj-lock');
  readerBack?.focus({ preventScroll: true });
}

// «atrás» / «adelante» del navegador o del teléfono
addEventListener('popstate', () => {
  const slug = new URLSearchParams(location.search).get('writeup');
  if (!slug && reader) closeReader({ fromHistory: true });
  else if (slug && ctx && reader?.dataset.slug !== slug) openReader(slug, { fromHistory: true });
});
