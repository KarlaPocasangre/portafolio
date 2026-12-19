// Sección Stack como buscador fzf: lista filtrable a la izquierda y ficha (preview) a la derecha.
import { CATS, LEVELS, STACK } from './stack-data.js';
import { logoSvg } from './logos.js';

let ctx = null; // { lang, motionOn }
let state = { cat: 'todo', q: '' };
let sel = 0; // índice en STACK de la tecnología seleccionada
let view = []; // resultados visibles [{ s, pos }]

const L = {
  es: {
    title: 'Stack', intro: 'Lo que uso para construir, desplegar y proteger. Escribe para filtrar, muévete con ↑↓ o elige un área.',
    group: 'Filtrar el stack por área', search: 'Buscar tecnología', ph: 'escribe para filtrar: docker, react…', clear: 'Limpiar búsqueda',
    list: 'Tecnologías', area: 'área', level: 'nivel', since: 'desde', years: (n) => (n < 1 ? 'menos de un año' : `${n} año${n === 1 ? '' : 's'}`),
    proj: 'proyectos', projN: (n) => (n ? `usado en ${n} proyecto${n === 1 ? '' : 's'}` : 'aún sin proyectos publicados'),
    same: 'misma área', none: (q) => `sin coincidencias para "${q}"`, reset: 'ver todo', sample: 'contenido de ejemplo',
    keys: 'moverse', esc: 'limpiar', tap: 'toca una tecnología para ver su ficha',
  },
  en: {
    title: 'Stack', intro: 'What I use to build, ship and secure. Type to filter, move with ↑↓ or pick an area.',
    group: 'Filter the stack by area', search: 'Search technology', ph: 'type to filter: docker, react…', clear: 'Clear search',
    list: 'Technologies', area: 'area', level: 'level', since: 'since', years: (n) => (n < 1 ? 'under a year' : `${n} year${n === 1 ? '' : 's'}`),
    proj: 'projects', projN: (n) => (n ? `used in ${n} project${n === 1 ? '' : 's'}` : 'no published projects yet'),
    same: 'same area', none: (q) => `no matches for "${q}"`, reset: 'show all', sample: 'sample content',
    keys: 'move', esc: 'clear', tap: 'tap a technology to see its card',
  },
};

const ALIAS = { all: 'todo', todos: 'todo', web: 'web', frontend: 'web', front: 'web', back: 'backend', cloud: 'devops', 'devops/cloud': 'devops', security: 'seguridad', mobile: 'movil', 'móvil': 'movil', android: 'movil', ciberseguridad: 'seguridad', sec: 'seguridad', tools: 'herramientas' };
export function normCat(s = '') {
  const v = s.toLowerCase().replace(/^--?(cat|area|área)=/, '').trim();
  const id = ALIAS[v] ?? v;
  return CATS.some((c) => c.id === id) ? id : null;
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const YEAR = new Date().getFullYear();
const slug = (s) => norm(s.name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Coincidencia difusa como fzf: las letras de q en orden. Devuelve posiciones y puntaje (menor = mejor), o null. */
function fuzzy(name, q) {
  const n = norm(name), k = norm(q).replace(/\s+/g, '');
  if (!k) return { pos: [], score: 0 };
  const sub = n.indexOf(k);
  if (sub >= 0) return { pos: [...Array(k.length)].map((_, i) => sub + i), score: sub };
  const pos = [];
  let j = 0;
  for (let i = 0; i < n.length && j < k.length; i++) if (n[i] === k[j]) { pos.push(i); j++; }
  if (j < k.length) return null;
  return { pos, score: 100 + (pos.at(-1) - pos[0]) };
}
function hl(name, pos) {
  if (!pos.length) return esc(name);
  const set = new Set(pos);
  return [...name].map((ch, i) => (set.has(i) ? `<mark>${esc(ch)}</mark>` : esc(ch))).join('');
}

export function mountStack(section, { lang, motionOn }) {
  ctx = { lang, motionOn };
  const fromUrl = normCat(new URLSearchParams(location.search).get('stack') ?? '');
  if (fromUrl) state.cat = fromUrl;
  const t = L[lang];
  const count = (id) => (id === 'todo' ? STACK.length : STACK.filter((s) => s.cat === id).length);
  const touch = !matchMedia('(hover: hover)').matches;
  section.className = 'stk';
  section.innerHTML = `<div class="stk-in">
    <header class="tx-sec-head">
      <span class="tx-eyebrow"><span class="num">03 ──</span> ~/stack</span>
      <h2 class="tx-h2" id="h-stack">${t.title}</h2>
      <p class="stk-intro">${t.intro}</p>
    </header>
    <div class="stk-bar">
      <div class="tx-pills tm-tabs" data-tm="stack" role="group" aria-label="${t.group}">
        ${CATS.map((c) => `<button type="button" class="tx-pill cat-${c.id}" data-cat="${c.id}" aria-pressed="false">${c[lang]} <span class="n">${count(c.id)}</span></button>`).join('')}
      </div>
    </div>
    <div class="fz">
      <div class="fz-bar"><span class="dot r"></span><span class="dot y"></span><span class="dot g"></span><span class="fz-cmd" id="stkCmd"></span></div>
      <div class="fz-body">
        <div class="fz-left">
          <label class="fz-prompt">
            <span class="p" aria-hidden="true">&gt;</span>
            <span class="sr-only">${t.search}</span>
            <input type="text" id="stkQ" role="combobox" aria-expanded="true" aria-controls="stkList" aria-autocomplete="list" placeholder="${t.ph}" autocomplete="off" spellcheck="false" />
            <button type="button" class="x" id="stkClear" aria-label="${t.clear}" hidden>×</button>
          </label>
          <div class="fz-count"><span id="stkCount" aria-live="polite"></span><span class="ln"></span></div>
          <ul class="fz-list" id="stkList" role="listbox" aria-label="${t.list}"></ul>
        </div>
        <div class="fz-prev" id="stkPrev" aria-live="polite"></div>
      </div>
      <p class="fz-help">${touch ? t.tap : `<span class="tx-key">↑</span><span class="tx-key">↓</span> ${t.keys} · <span class="tx-key">Esc</span> ${t.esc}`}</p>
    </div>
  </div>`;

  section.querySelectorAll('.tx-pill').forEach((b) => b.addEventListener('click', () => setCat(b.dataset.cat)));
  section.querySelector('.tx-pills').addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    const list = [...section.querySelectorAll('.tx-pill')];
    const i = list.indexOf(document.activeElement);
    list[(i + (e.key === 'ArrowRight' ? 1 : -1) + list.length) % list.length].focus();
  });

  const q = section.querySelector('#stkQ');
  q.value = state.q;
  q.addEventListener('input', () => { state.q = q.value; render({ keepSel: false }); });
  q.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); move(e.key === 'ArrowDown' ? 1 : -1); }
    else if (e.key === 'Escape' && q.value) { e.stopPropagation(); setQuery(''); }
  });
  section.querySelector('#stkClear').addEventListener('click', () => { setQuery(''); q.focus(); });

  const list = section.querySelector('#stkList');
  list.addEventListener('click', (e) => { const r = e.target.closest('[data-i]'); if (r) select(STACK[+r.dataset.i]); });
  if (!touch) list.addEventListener('pointermove', (e) => { const r = e.target.closest('[data-i]'); if (r && +r.dataset.i !== sel) select(STACK[+r.dataset.i], { scroll: false }); });
  section.querySelector('#stkPrev').addEventListener('click', (e) => {
    const r = e.target.closest('[data-pick]');
    if (!r) return;
    const s = STACK[+r.dataset.pick];
    if (!view.some((v) => v.s === s)) { state = { cat: 'todo', q: '' }; q.value = ''; syncUrl(); render({ keepSel: true }); }
    select(s);
  });
  section.addEventListener('click', (e) => { if (e.target.closest('[data-reset]')) { state = { cat: 'todo', q: '' }; q.value = ''; render({ keepSel: true }); syncUrl(); } });
  render({ keepSel: true });
}

export function setCat(cat, { scroll = false } = {}) {
  const id = normCat(cat);
  if (!id || !ctx) return false;
  state.cat = id;
  render({ keepSel: false });
  syncUrl();
  if (scroll) document.getElementById('stack')?.scrollIntoView({ behavior: ctx.motionOn() ? 'smooth' : 'auto' });
  return true;
}
export function setQuery(q, { scroll = false, all = false } = {}) {
  if (!ctx) return 0;
  state.q = q;
  if (all) { state.cat = 'todo'; syncUrl(); }
  const input = document.getElementById('stkQ');
  if (input) input.value = q;
  const n = render({ keepSel: false });
  if (scroll) document.getElementById('stack')?.scrollIntoView({ behavior: ctx.motionOn() ? 'smooth' : 'auto' });
  return n;
}
/** Lleva el foco al prompt del fzf (comando `fzf`). */
export function focusStack() {
  document.getElementById('stkQ')?.focus({ preventScroll: true });
}
function syncUrl() {
  const url = new URL(location.href);
  if (state.cat === 'todo') url.searchParams.delete('stack'); else url.searchParams.set('stack', state.cat);
  history.replaceState(null, '', url);
}

function move(d) {
  if (!view.length) return;
  const i = view.findIndex((v) => STACK.indexOf(v.s) === sel);
  select(view[(i + d + view.length) % view.length].s);
}
function select(s, { scroll = true } = {}) {
  if (!s) return;
  sel = STACK.indexOf(s);
  const sec = document.getElementById('stack');
  sec.querySelectorAll('.fz-row').forEach((r) => {
    const on = +r.dataset.i === sel;
    r.classList.toggle('sel', on);
    r.setAttribute('aria-selected', String(on));
    r.querySelector('.pt').textContent = on ? '▌' : ' ';
    if (on && scroll) scrollRow(r);
  });
  sec.querySelector('#stkQ').setAttribute('aria-activedescendant', `stk-o-${sel}`);
  preview();
}
/** Desplaza solo la lista (no la página) para que la fila quede visible. */
function scrollRow(r) {
  const list = r.parentElement;
  if (r.offsetTop < list.scrollTop) list.scrollTop = r.offsetTop;
  else if (r.offsetTop + r.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = r.offsetTop + r.offsetHeight - list.clientHeight;
}

function preview() {
  const t = L[ctx.lang];
  const box = document.getElementById('stkPrev');
  const s = STACK[sel];
  if (!view.length || !s) { box.className = 'fz-prev'; box.innerHTML = ''; return; }
  const cat = CATS.find((c) => c.id === s.cat);
  const yrs = Math.max(0, YEAR - s.since);
  const same = STACK.filter((x) => x.cat === s.cat && x !== s);
  box.className = `fz-prev cat-${s.cat}`;
  box.innerHTML = `
    <div class="pv-h">${logoSvg(s.name) ? `<span class="mono logo" aria-hidden="true">${logoSvg(s.name)}</span>` : `<span class="mono" aria-hidden="true">${esc(s.mono)}</span>`}<div><p class="nm">${esc(s.name)}</p><p class="path">~/stack/${s.cat}/${slug(s)}.yml</p></div></div>
    <dl class="pv-dl">
      <dt>${t.area}</dt><dd>${cat[ctx.lang]}</dd>
      <dt>${t.level}</dt><dd><i class="lv lv-${s.level}" aria-hidden="true"></i>${LEVELS[s.level][ctx.lang]}</dd>
      <dt>${t.since}</dt><dd>${s.since} <span class="tx-comment">· ${t.years(yrs)}</span></dd>
      <dt>${t.proj}</dt><dd><span class="pbar" aria-hidden="true"><i style="width:${Math.min(100, Math.round((s.projects / 5) * 100))}%"></i></span>${t.projN(s.projects)}</dd>
    </dl>
    <div class="pv-same"><p class="tx-comment"># ${t.same}</p><div>${same.map((x) => `<button type="button" class="pv-chip" data-pick="${STACK.indexOf(x)}">${esc(x.name)}</button>`).join('')}</div></div>`;
}

function render({ keepSel }) {
  const sec = document.getElementById('stack');
  if (!sec?.querySelector('#stkList')) return 0;
  const t = L[ctx.lang];
  const q = state.q.trim();
  view = STACK.filter((s) => state.cat === 'todo' || s.cat === state.cat)
    .map((s) => ({ s, m: fuzzy(s.name, q) }))
    .filter((v) => v.m)
    .sort((a, b) => a.m.score - b.m.score || STACK.indexOf(a.s) - STACK.indexOf(b.s))
    .map(({ s, m }) => ({ s, pos: m.pos }));
  if (!keepSel || !view.some((v) => STACK.indexOf(v.s) === sel)) sel = view.length ? STACK.indexOf(view[0].s) : -1;

  sec.querySelectorAll('.tx-pill').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === state.cat)));
  sec.querySelector('#stkClear').hidden = !state.q;
  sec.querySelector('#stkCmd').textContent = `yq '${state.cat === 'todo' ? '.[]' : `.${state.cat}[]`}' stack.yml | fzf --preview${q ? ` -q "${q}"` : ''}`;
  sec.querySelector('#stkCount').textContent = `${view.length}/${STACK.length}`;
  const list = sec.querySelector('#stkList');
  list.innerHTML = view.length
    ? view.map(({ s, pos }) => {
      const i = STACK.indexOf(s);
      return `<li class="fz-row cat-${s.cat}${i === sel ? ' sel' : ''}" id="stk-o-${i}" role="option" aria-selected="${i === sel}" data-i="${i}"><span class="pt" aria-hidden="true">${i === sel ? '▌' : ' '}</span><span class="li" aria-hidden="true">${logoSvg(s.name) ?? ''}</span><span class="nm">${hl(s.name, pos)}</span><i class="lv lv-${s.level}" aria-hidden="true"></i><span class="ct">${s.cat}</span></li>`;
    }).join('')
    : `<li class="fz-empty"><span class="err">✗</span> ${esc(t.none(q))} <button type="button" class="tx-chip" data-reset>${t.reset}</button></li>`;
  const input = sec.querySelector('#stkQ');
  if (sel >= 0) input.setAttribute('aria-activedescendant', `stk-o-${sel}`); else input.removeAttribute('aria-activedescendant');
  list.scrollTop = 0;
  const r = list.querySelector('.fz-row.sel');
  if (r) scrollRow(r);
  preview();
  return view.length;
}
