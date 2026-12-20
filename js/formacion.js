// Sección Formación: inventario en una rueda estilo terminal. Los estudios son el equipo y las certificaciones, los objetos.
// La rueda gira para dejar el elegido bajo el marcador; Tux, al centro, lo mira. Íconos pixel art (wheel-icons.js).
import { EDUCATION, CERTS } from './data/formacion-data.js';
import { raster } from './logos.js';
import { AWAKE, drawSprite } from './sprite.js';
import { pxIcon } from './wheel-icons.js';
import { renderFicha, FL, SG } from './formacion-ficha.js';

let ctx = null; // { lang, motionOn, toast }
let selId = null;
let booted = false; // la animación de arranque solo corre una vez
let scrambleTimer = 0;
let rot = 0; // giro acumulado de la rueda (se conserva al cambiar de idioma)
let blinkT = 0;
let wheelOpen = false; // la rueda arranca plegada; se recuerda al cambiar de idioma
let certArea = 'all'; // filtro de certificaciones por área (se conserva al cambiar de idioma)

const L = {
  es: {
    title: 'Formación y certificaciones', intro: 'Estudios y certificaciones, con la ciberseguridad primero.',
    listEdu: 'estudios', listCerts: 'certificaciones', listSec: 'seguridad', wheelToggle: 'ver como inventario (rueda interactiva)',
    all: 'todo', filter: 'Filtrar certificaciones por área', liNew: '(credencial en LinkedIn, abre en otra pestaña)', star: 'destacada',
    featured: 'destacada', char: 'personaje', equipped: 'equipado', inventory: 'inventario', details: 'detalles',
    lv: 'nv', cls: 'clase', xp: 'xp',
    main: 'estudio principal', slots: ['cabeza', 'torso', 'accesorio', 'mochila'], rar: { mythic: 'mítico ★', legend: 'legendario', epic: 'épico', rare: 'raro', common: 'común' },
    k: { type: 'tipo', fx: 'efecto', life: 'vigencia', forge: 'forja', issuer: 'emisor', serial: 'serie', period: 'periodo', school: 'institución', status: 'estado' },
    item: 'objeto', gear: 'equipo',
    area: { cloud: 'cloud', seguridad: 'seguridad', redes: 'redes', gestion: 'gestión', dev: 'desarrollo' },
    stats: { seguridad: ['+3 Defensa', '+2 Blue Team'], cloud: ['+3 Cloud', '+2 Infraestructura'], redes: ['+2 Linux', '+1 Terminal'], dev: ['+3 Desarrollo', '+2 Resolución de problemas'], gestion: ['+2 Gestión', '+1 Agilidad'], edu: ['+5 Fundamentos', '+3 Lógica'] },
    forever: 'permanente ∞', broken: 'vencida', soon: 'vence pronto', now: 'hoy', next: 'siguiente nivel',
    keys: [['←↑↓→', 'mover'], ['enter', 'ver'], ['v', 'ver en LinkedIn']],
    verify: 'ver en LinkedIn', verifying: 'abriendo LinkedIn…', verified: 'OK',
    wheel: 'Rueda de objetos: flechas, h/l o la rueda del ratón para girar', study: 'estudio',
    st: { edu: 'equipado', progress: 'forjando', ok: 'vigente', forever: 'sin vencimiento', soon: 'vence pronto', expired: 'vencida' },
    wkeys: [['h l', '← →'], 'girar', 'scroll', 'clic en un objeto'],
    y: 'a', m: 'm', empty: 'vacío',
    months: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
  },
  en: {
    title: 'Education & certifications', intro: 'Degrees and certifications, cybersecurity first.',
    listEdu: 'education', listCerts: 'certifications', listSec: 'security', wheelToggle: 'view as inventory (interactive wheel)',
    all: 'all', filter: 'Filter certifications by area', liNew: '(credential on LinkedIn, opens in a new tab)', star: 'featured',
    featured: 'featured', char: 'character', equipped: 'equipped', inventory: 'inventory', details: 'details',
    lv: 'lv', cls: 'class', xp: 'xp',
    main: 'main degree', slots: ['head', 'body', 'trinket', 'backpack'], rar: { mythic: 'mythic ★', legend: 'legendary', epic: 'epic', rare: 'rare', common: 'common' },
    k: { type: 'type', fx: 'effect', life: 'validity', forge: 'forge', issuer: 'issuer', serial: 'serial', period: 'period', school: 'school', status: 'status' },
    item: 'item', gear: 'gear',
    area: { cloud: 'cloud', seguridad: 'security', redes: 'networking', gestion: 'management', dev: 'development' },
    stats: { seguridad: ['+3 Defense', '+2 Blue Team'], cloud: ['+3 Cloud', '+2 Infrastructure'], redes: ['+2 Linux', '+1 Terminal'], dev: ['+3 Development', '+2 Problem solving'], gestion: ['+2 Management', '+1 Agility'], edu: ['+5 Fundamentals', '+3 Logic'] },
    forever: 'lifetime ∞', broken: 'expired', soon: 'expires soon', now: 'now', next: 'next level',
    keys: [['←↑↓→', 'move'], ['enter', 'open'], ['v', 'view on LinkedIn']],
    wheel: 'Item wheel: arrows, h/l or mouse wheel to rotate', study: 'study',
    st: { edu: 'equipped', progress: 'forging', ok: 'valid', forever: 'no expiry', soon: 'expires soon', expired: 'expired' },
    wkeys: [['h l', '← →'], 'rotate', 'scroll', 'click an item'],
    verify: 'view on LinkedIn', verifying: 'opening LinkedIn…', verified: 'OK',
    y: 'y', m: 'mo', empty: 'empty',
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  },
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NOW = new Date();
const monthsTo = (s) => { const [y, m] = s.split('-').map(Number); return (y - NOW.getFullYear()) * 12 + (m - (NOW.getMonth() + 1)); };
const fmt = (s, t) => { const [y, m] = s.split('-').map(Number); return `${t.months[m - 1]} ${y}`; };
const span = (n, t) => (n < 12 ? `${n} ${t.m}` : `${Math.floor(n / 12)} ${t.y}${n % 12 ? ` ${n % 12} ${t.m}` : ''}`);
// barra de texto: [██████░░░░]
const tbar = (p, w = 12) => { const f = Math.round((Math.max(0, Math.min(100, p)) / 100) * w); return `<span class="tb">[<span class="tb-f">${'█'.repeat(f)}</span><span class="tb-e">${'░'.repeat(w - f)}</span>]</span>`; };

function status(c) {
  if (c.progress != null) return 'progress';
  if (!c.expires) return 'forever';
  const n = monthsTo(c.expires);
  return n < 0 ? 'expired' : n <= 6 ? 'soon' : 'ok';
}

/* ── modelo ── */
const GEAR = EDUCATION.map((e, i) => ({ kind: 'edu', id: e.id || `estudio-${i}`, slot: i, e }));
const ITEMS = CERTS.map((c) => ({ kind: 'cert', id: c.id, c, st: status(c) }));
const ALL = [...GEAR, ...ITEMS];
const rarity = (x) => (x.kind === 'edu' ? (x.e.featured ? 'mythic' : 'legend') : x.c.featured ? 'epic' : x.c.area === 'seguridad' || x.c.area === 'cloud' ? 'rare' : 'common');
const nameOf = (x) => (x.kind === 'edu' ? x.e[ctx.lang].title : x.c.name);
const fileOf = (x) => `${x.id}.${x.kind === 'edu' ? 'md' : x.st === 'progress' ? 'pem.part' : 'pem'}`;

/* ── dibujo con medios bloques: cada carácter son 2 píxeles verticales ── */
function blocks(g) {
  const rows = [];
  for (let y = 0; y < g.length; y += 2) {
    let s = '';
    for (let x = 0; x < g[y].length; x++) {
      const t = g[y][x]; const b = g[y + 1]?.[x] ?? null;
      s += !t && !b ? ' ' : `<span style="--t:${t || 'transparent'};--b:${b || 'transparent'}">▀</span>`;
    }
    rows.push(s);
  }
  return `<pre class="blk" aria-hidden="true">${rows.join('\n')}</pre>`;
}
const poly = (pts) => (c) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
const circ = (x, y, r) => (c) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
const rect = (x, y, w, h) => (c) => c.fillRect(x, y, w, h);
// colores por área con variables del tema, para que el dibujo siga a claro/oscuro
const AREA_C = { cloud: 'var(--blue)', seguridad: 'var(--green)', redes: 'var(--cyan)', gestion: 'var(--yellow)', dev: 'var(--orange)' };
const HOLE = 'var(--surface)';
const ICON = {
  dev: (c) => [{ color: c, draw: poly([[6, 4], [7.4, 5.2], [4.4, 8], [7.4, 10.8], [6, 12], [1.8, 8]]) }, { color: c, draw: poly([[10, 4], [14.2, 8], [10, 12], [8.6, 10.8], [11.6, 8], [8.6, 5.2]]) }],
  cloud: (c) => [{ color: c, draw: circ(6, 9, 2.6) }, { color: c, draw: circ(9.5, 7.6, 3.2) }, { color: c, draw: rect(3.6, 9.2, 9.4, 3) }],
  seguridad: (c) => [{ color: c, draw: poly([[8, 2.5], [13, 4.5], [12.5, 9.5], [8, 13.5], [3.5, 9.5], [3, 4.5]]) }, { color: HOLE, draw: poly([[6, 7.6], [7.4, 9.2], [10.4, 5.8], [11.2, 6.6], [7.4, 10.8], [5.2, 8.4]]) }],
  redes: (c) => [{ color: c, draw: rect(6, 2.5, 4, 3.5) }, { color: c, draw: rect(2, 10, 4, 3.5) }, { color: c, draw: rect(10, 10, 4, 3.5) }, { color: c, draw: rect(7.4, 6, 1.2, 2.6) }, { color: c, draw: rect(3.4, 7.8, 9.2, 1.2) }, { color: c, draw: rect(3.4, 7.8, 1.2, 2.4) }, { color: c, draw: rect(11.4, 7.8, 1.2, 2.4) }],
  gestion: (c) => [{ color: c, draw: rect(3.5, 2.5, 9, 11.5) }, { color: HOLE, draw: rect(5.2, 5, 5.6, 1.2) }, { color: HOLE, draw: rect(5.2, 7.6, 5.6, 1.2) }, { color: HOLE, draw: rect(5.2, 10.2, 3.6, 1.2) }],
};
const CAP = () => [
  { color: 'var(--magenta)', draw: poly([[8, 3], [15, 6.5], [8, 10], [1, 6.5]]) },
  { color: 'var(--magenta)', draw: poly([[4.4, 8.4], [11.6, 8.4], [11.6, 12], [8, 13.6], [4.4, 12]]) },
  { color: 'var(--yellow)', draw: rect(13.2, 6.6, 1, 5.4) }, { color: 'var(--yellow)', draw: rect(12.6, 11.6, 2.2, 2) },
];
const ART = new Map();
function art(x) {
  if (!ART.has(x.id)) ART.set(x.id, blocks(raster(x.kind === 'edu' ? CAP() : ICON[x.c.area](x.st === 'progress' ? 'var(--comment)' : AREA_C[x.c.area]))));
  return ART.get(x.id);
}
// Tux en bloques, con los colores del tema
const TUX_C = { K: 'var(--tux-body)', W: 'var(--tux-belly)', Y: 'var(--tux-beak)' };
const TUX = blocks([...AWAKE, '.'.repeat(16)].map((r) => [...r].map((ch) => TUX_C[ch] || null)));

/* ── panel de detalles ── */
// modelo común para la ficha (formacion-ficha.js): institución + web + estado + datos
function model(x, t) {
  const r = rarity(x), f = FL[ctx.lang];
  if (x.kind === 'edu') {
    const e = x.e, c = e[ctx.lang];
    const plain = ['en curso', 'completado', 'in progress', 'completed'].includes(c.status);
    return {
      kind_: 'edu', id: x.id, r, icon: ico(x), title: c.title, file: fileOf(x), featured: !!e.featured,
      inst: { name: e.schoolFull || e.school, short: e.school, url: e.web || null },
      state: e.state || (e.end ? 'fin' : 'curso'), note: plain ? '' : c.status.replace(/^(egresada|completed) · /, ''),
      period: e.start > NOW.getFullYear() ? `${f.starts} ${e.start}` : `${e.start} — ${e.end ?? t.now}`,
      rows: c.extra.map(([k, v]) => [esc(k), esc(v)]),
      kind: `${t.gear} ${t.rar[r]} · ${t.slots[x.slot]}`, fx: t.stats.edu, li: null,
    };
  }
  const c = x.c, prog = x.st === 'progress';
  return {
    kind_: 'cert', id: c.id, r, icon: ico(x), title: c.name, file: fileOf(x), featured: false,
    inst: { name: c.issuer, short: '', url: c.web || null },
    state: prog ? 'forja' : 'cert', note: prog ? `${c.progress}%` : '',
    issued: c.issued ? fmt(c.issued, t) : '—', life: prog ? '' : c.expires ? `${f.until} ${fmt(c.expires, t)}` : f.never,
    rows: c.serial && c.serial !== '—' ? [[f.serial, `<span class="serial">${esc(c.serial)}</span>`]] : [],
    kind: `${t.item} ${t.rar[r]} · ${t.area[c.area]}`, fx: t.stats[c.area], li: prog ? null : c.li,
  };
}
const details = (x, t) => renderFicha(model(x, t), t, ctx.lang);

// cabecera de detalles: ícono grande en bloques + nombre (que se "descifra" al cambiar)
const ico = (x) => pxIcon(x.id, { dim: x.st === 'progress' });
const head = (x, r, name) => `<div class="inv-dh r-${r}"><span class="inv-big">${ico(x)}</span><p class="inv-name" data-name="${esc(name)}">${esc(name)}</p></div>`;
const pane = (n, title, body, cls = '') => `<section class="inv-p ${cls}" data-pane="${n}"><h3 class="inv-pt"><span class="n">[${n}]</span> ${title}</h3>${body}</section>`;
const LOOK_UP = AWAKE.map((r, k) => (k === 3 ? '...KKWKKKWKKK...' : k === 4 ? '...KKWWKKWWKK...' : r));
const BLINK = AWAKE.map((r, k) => (k === 3 ? '...KKKKKKKKKK...' : k === 4 ? '...KKWWKKWWKK...' : r));
const SEG = 360 / ALL.length;
const pad = (n) => String(n).padStart(2, '0');
const stOf = (x, t) => (x.kind === 'edu' ? [t.st.edu, 'ok'] : [x.st === 'progress' ? `${t.st.progress} ${x.c.progress}%` : t.st[x.st], x.st]);


/* ── vista por defecto: línea de tiempo de estudios + certificaciones agrupadas por área ──
   Se lee sin interactuar; la rueda queda como extra opcional. Solo usa datos de formacion-data.js. */
const AREA_ORDER = ['seguridad', 'cloud', 'dev', 'gestion', 'redes'];
// el área no se codifica con color (lo dicen la etiqueta y el filtro): todos los grupos usan el mismo tono
const AREA_CSS = { seguridad: 'var(--fg)', cloud: 'var(--fg)', dev: 'var(--fg)', gestion: 'var(--fg)', redes: 'var(--fg)' };
// línea de tiempo: lo más reciente arriba (por año de inicio), como un git log
// por relevancia, no por fecha: lo terminado/en curso más reciente arriba (el TSU en Ciberseguridad encabeza),
// luego lo próximo y al final lo ya completado hace tiempo
const EDU_RANK = { egresada: 0, curso: 1, prox: 2, fin: 3 };
const eduSorted = () => [...EDUCATION].sort((a, b) => (EDU_RANK[a.state] ?? 9) - (EDU_RANK[b.state] ?? 9) || b.start - a.start);
const certsIn = (area) => CERTS.filter((c) => c.area === area).sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.issued.localeCompare(a.issued));
const areasUsed = () => AREA_ORDER.filter((a) => CERTS.some((c) => c.area === a));

function eduTimeline(t) {
  const f = FL[ctx.lang];
  return eduSorted().map((e) => {
    const c = e[ctx.lang];
    const st = e.state || (e.end ? 'fin' : 'curso');
    const when = e.start > NOW.getFullYear() ? `${f.starts} ${e.start}` : `${e.start} — ${e.end ?? t.now}`;
    const school = e.web ? `<a href="${esc(e.web)}" target="_blank" rel="noopener">${esc(e.schoolFull || e.school)}</a>` : esc(e.schoolFull || e.school);
    const extra = c.extra.map(([k, v]) => `<p class="fe-x"><span class="k">${esc(k)}</span> ${esc(v)}</p>`).join('');
    return `<li class="fe-it s-${st}">
      <span class="fe-dot" aria-hidden="true">${SG[st]}</span>
      <p class="fe-when">${st === 'prox' ? '' : `<span class="y">${esc(when)}</span> `}<span class="fe-st">${esc(c.status)}</span></p>
      <h4 class="fe-t">${esc(c.title)}</h4>
      <p class="fe-org">${school}</p>${extra}
    </li>`;
  }).join('');
}

function certGroups(t) {
  return areasUsed().map((area) => {
    const items = certsIn(area).map((c) => {
      const star = c.featured ? `<span class="fc-star" title="${t.star}">★<span class="sr-only"> ${t.star}</span></span>` : '';
      const body = `<span class="fc-n">${esc(c.name)}${star}</span><span class="fc-m">${esc(c.issuer)} · ${esc(fmt(c.issued, t))}</span>`;
      return `<li>${c.li
        ? `<a class="fc-it" href="${esc(c.li)}" target="_blank" rel="noopener">${body}<span class="fc-go" aria-hidden="true">↗</span><span class="sr-only"> ${t.liNew}</span></a>`
        : `<p class="fc-it">${body}</p>`}</li>`;
    }).join('');
    const hidden = certArea !== 'all' && certArea !== area ? ' hidden' : '';
    return `<section class="fc-g" data-area="${area}" style="--c:${AREA_CSS[area]}"${hidden} aria-labelledby="fc-${area}">
      <h4 class="fc-gh" id="fc-${area}">${esc(t.area[area])}/ <span class="ct">${certsIn(area).length}</span></h4>
      <ul class="fc-ul">${items}</ul>
    </section>`;
  }).join('');
}

function plainList(t) {
  const tabs = [['all', t.all, CERTS.length], ...areasUsed().map((a) => [a, t.area[a], certsIn(a).length])]
    .map(([id, label, n]) => `<button type="button" data-farea="${id}" aria-pressed="${certArea === id}">${esc(label)} <span class="ct">${n}</span></button>`).join('');
  return `<div class="frm-list">
      <section class="fe" aria-labelledby="fl-edu">
        <h3 class="fl-h" id="fl-edu"><span class="tx-comment">$</span> ls ~/${t.listEdu} <span class="tx-comment">(${EDUCATION.length})</span></h3>
        <ol class="fe-tl">${eduTimeline(t)}</ol>
      </section>
      <section class="fc" aria-labelledby="fl-certs">
        <div class="fc-head">
          <h3 class="fl-h" id="fl-certs"><span class="tx-comment">$</span> tree ~/${t.listCerts} <span class="tx-comment">(${CERTS.length})</span></h3>
          <div class="tm-tabs tm-sm" data-tm="${t.listCerts}" role="group" aria-label="${t.filter}">${tabs}</div>
        </div>
        <div class="fc-groups">${certGroups(t)}</div>
      </section>
    </div>`;
}

/* filtro por área: muestra solo ese grupo (todo = todos) */
function setArea(sec, area) {
  certArea = area;
  sec.querySelectorAll('[data-farea]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.farea === area)));
  sec.querySelectorAll('.fc-g').forEach((g) => { g.hidden = area !== 'all' && g.dataset.area !== area; });
  sec.querySelector('.fc-groups').classList.toggle('one', area !== 'all');
}

export function mountFormation(section, { lang, motionOn, toast }) {
  ctx = { lang, motionOn, toast };
  const t = L[lang];
  if (!selId) selId = (GEAR.find((x) => x.e.featured) || ITEMS.find((x) => x.c.featured) || ITEMS[0]).id;
  section.className = `frm${booted ? ' inv-on inv-ready' : ''}`;
  section.innerHTML = `<div class="frm-in">
    <header class="tx-sec-head">
      <span class="tx-eyebrow"><span class="num">04 ──</span> ~/${lang === 'en' ? 'education' : 'formacion'}</span>
      <h2 class="tx-h2" id="h-formacion">${t.title}</h2>
      <p class="frm-intro">${t.intro}</p>
    </header>
    ${plainList(t)}
    <details class="frm-wheel"${wheelOpen ? ' open' : ''}>
    <summary class="frm-wheel-sum">${t.wheelToggle}</summary>
    <div class="inv-wrap">
      <div class="inv-head"><p class="frm-cmd"><span class="tx-cmd" id="invCmd">inventory --wheel</span><span class="inv-caret" aria-hidden="true"></span></p></div>
      <div class="inv-win">
        <div class="inv-bar"><span class="dot r"></span><span class="dot y"></span><span class="dot g"></span><span class="inv-title">inventory — karlapocasangre@portafolio</span></div>
        <div class="whl" role="group" aria-labelledby="h-formacion">
          <div class="wh-stage">
            <div class="wh-ring" tabindex="0" aria-label="${t.wheel}" style="--rot:${rot}deg">
              <span class="wh-dial" aria-hidden="true"></span>
              <span class="wh-hand" aria-hidden="true"></span>
              <div class="wh-rot">
                ${ALL.map((x, i) => `<span class="wh-pos" style="--a:${i * SEG}deg"><button type="button" class="wh-s r-${rarity(x)}${x.st === 'progress' ? ' part' : ''}" data-item="${x.id}" aria-pressed="false" aria-label="${esc(nameOf(x))}" aria-controls="invTip">${ico(x)}<span class="wh-i">${pad(i + 1)}</span></button></span>`).join('')}
              </div>
              <span class="wh-pointer" aria-hidden="true">[ <b>▾</b> ]</span>
              <div class="wh-center"><span class="wh-ct">preview</span><span class="wh-float"></span><svg class="tx-tux wh-tux" viewBox="0 0 18 19" shape-rendering="crispEdges" aria-hidden="true"></svg></div>
            </div>
            <p class="wh-sl" aria-live="polite"><span class="m">INV</span><span class="f"></span><span class="a"></span><span class="s"></span><span class="n"></span></p>
            <pre class="wh-log" aria-hidden="true"></pre>
            <p class="wh-keys"><kbd>h</kbd><kbd>l</kbd> / <kbd>←</kbd><kbd>→</kbd> ${t.wkeys[1]} · <kbd>${t.wkeys[2]}</kbd> · ${t.wkeys[3]}</p>
          </div>
          ${pane(1, `${t.details} <span class="dim inv-file"></span>`, `<div class="inv-tip" id="invTip" aria-live="polite"></div>`, 'inv-det act')}
        </div>
      </div>
    </div>
    </details>
  </div>`;
  hist.length = 0;
  section.querySelector('.frm-wheel').addEventListener('toggle', (e) => { wheelOpen = e.target.open; });
  drawSprite(section.querySelector('.wh-tux'), LOOK_UP);
  select(selId, { fx: false });

  if (!section.dataset.invBound) {
    section.dataset.invBound = '1';
    section.addEventListener('click', (e) => {
      const v = e.target.closest('[data-verify]');
      if (v) { verify(v); return; } /* el enlace se abre solo en otra pestaña */
      const fa = e.target.closest('[data-farea]');
      if (fa) { setArea(section, fa.dataset.farea); return; }
      const s = e.target.closest('[data-item]');
      if (s) select(s.dataset.item);
    });
    section.addEventListener('keydown', onKey);
    let acc = 0;
    section.addEventListener('wheel', (e) => {
      if (!e.target.closest('.wh-ring')) return;
      e.preventDefault(); acc += e.deltaY;
      if (Math.abs(acc) > 40) { move(Math.sign(acc)); acc = 0; }
    }, { passive: false });
    new IntersectionObserver((ents, io) => {
      if (ents.some((en) => en.isIntersecting)) { io.disconnect(); boot(section); }
    }, { threshold: 0.2 }).observe(section);
    // Tux parpadea de vez en cuando
    const blink = () => {
      const tux = document.querySelector('#formacion .wh-tux');
      if (tux && ctx.motionOn()) { drawSprite(tux, BLINK); setTimeout(() => { const t2 = document.querySelector('#formacion .wh-tux'); if (t2) drawSprite(t2, LOOK_UP); }, 140); }
      blinkT = setTimeout(blink, 3000 + Math.random() * 3000);
    };
    clearTimeout(blinkT); blinkT = setTimeout(blink, 2500);
  }
}

/* arranque: el comando se teclea solo y luego se encienden paneles y objetos */
function boot(section) {
  if (booted) { section.classList.add('inv-on', 'inv-ready'); return; }
  booted = true;
  section.classList.add('inv-on');
  const cmd = section.querySelector('#invCmd');
  if (!ctx.motionOn() || !cmd) { section.classList.add('inv-ready'); return; }
  const full = cmd.textContent;
  let n = 0;
  cmd.textContent = '';
  section.classList.add('inv-typing');
  const tick = () => {
    const c = section.querySelector('#invCmd');
    if (!c) return;
    c.textContent = full.slice(0, ++n);
    if (n < full.length) setTimeout(tick, 28);
    else { section.classList.remove('inv-typing'); setTimeout(() => section.classList.add('inv-ready'), 180); }
  };
  setTimeout(tick, 250);
}

/* el nombre aparece "descifrándose": caracteres al azar que se fijan de izquierda a derecha */
function scramble(el) {
  clearInterval(scrambleTimer);
  if (!el || !ctx.motionOn()) return;
  const full = el.dataset.name;
  const G = '▓▒░█#%&@$01<>/\\';
  let k = 0;
  const steps = 14;
  scrambleTimer = setInterval(() => {
    k++;
    const fixed = Math.floor((k / steps) * full.length);
    el.textContent = full.slice(0, fixed) + [...full.slice(fixed)].map((ch) => (ch === ' ' ? ' ' : G[Math.floor(Math.random() * G.length)])).join('');
    if (k >= steps) { clearInterval(scrambleTimer); el.textContent = full; }
  }, 26);
}

const hist = [];
function select(id, { focus = false, fx = true } = {}) {
  const sec = document.getElementById('formacion');
  const x = ALL.find((y) => y.id === id);
  if (!sec || !x) return;
  const t = L[ctx.lang];
  const j = ALL.indexOf(x), r = rarity(x);
  selId = id;
  sec.querySelectorAll('[data-item]').forEach((b) => {
    const on = b.dataset.item === id;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
    if (on && focus) b.focus({ preventScroll: true });
  });
  // girar por el camino corto para dejar el objeto arriba, bajo el marcador
  rot += ((-j * SEG - rot) % 360 + 540) % 360 - 180;
  const ring = sec.querySelector('.wh-ring');
  ring.style.setProperty('--rot', `${rot}deg`);
  const stg = sec.querySelector('.wh-stage');
  stg.className = `wh-stage r-${r}`;
  sec.querySelector('.wh-float').innerHTML = ico(x);
  const sl = sec.querySelector('.wh-sl');
  const [stT, stC] = stOf(x, t);
  sl.querySelector('.f').textContent = fileOf(x);
  sl.querySelector('.a').textContent = x.kind === 'edu' ? t.study : t.area[x.c.area];
  sl.querySelector('.s').textContent = stT; sl.querySelector('.s').className = `s st-${stC}`;
  sl.querySelector('.n').textContent = `${pad(j + 1)}/${ALL.length}`;
  hist.push(`<span class="tx-comment">$</span> cat ${esc(fileOf(x))} <span class="tx-comment"><span class="hm" aria-hidden="true">#</span> ${esc(t.rar[r])}</span>`);
  sec.querySelector('.wh-log').innerHTML = hist.slice(-3).join('\n');
  sec.querySelector('#invTip').innerHTML = details(x, t);
  if (fx) scramble(sec.querySelector('#invTip .inv-name'));
  sec.querySelector('.inv-file').textContent = `─ ${fileOf(x)}`;
  sec.querySelector('.inv-det').classList.toggle('is-main', r === 'mythic'); /* solo los estudios principales llevan el marco azul */
}
const move = (d) => select(ALL[(ALL.findIndex((y) => y.id === selId) + d + ALL.length) % ALL.length].id);

/* en la rueda: ← → / h l (también ↑ ↓ / k j) giran; v abre el certificado en LinkedIn. No se propagan para no chocar con las teclas globales. */
function onKey(e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const sec = document.getElementById('formacion');
  if (!e.target.closest('.whl')) return;
  if (e.key === 'v') {
    const v = sec.querySelector('[data-verify]');
    if (v) { e.preventDefault(); e.stopPropagation(); v.click(); }
    return;
  }
  const fwd = ['ArrowRight', 'ArrowDown', 'l', 'j'].includes(e.key), back = ['ArrowLeft', 'ArrowUp', 'h', 'k'].includes(e.key);
  if (!fwd && !back) return;
  e.preventDefault(); e.stopPropagation();
  move(fwd ? 1 : -1);
  if (e.target.closest('[data-item]')) sec.querySelector(`[data-item="${selId}"]`)?.focus({ preventScroll: true });
}

/* al abrir el certificado en LinkedIn: un aviso breve en el botón mientras se abre la pestaña */
function verify(btn) {
  if (btn.dataset.busy) return;
  const t = L[ctx.lang];
  const lbl = btn.querySelector('.lbl');
  btn.dataset.busy = '1';
  lbl.textContent = t.verifying;
  setTimeout(() => {
    lbl.innerHTML = `<b class="ok">${t.verified}</b>`;
    btn.classList.add('done');
    setTimeout(() => { if (!btn.isConnected) return; lbl.textContent = t.verify; btn.classList.remove('done'); delete btn.dataset.busy; }, 2600);
  }, ctx.motionOn() ? 650 : 0);
}

/* para los comandos del prompt: `certs`, `ls ~/.certs`, `inventory [id]` */
export function openInventory(id, { scroll = true } = {}) {
  if (!ctx) return false;
  const sec = document.getElementById('formacion');
  if (id) {
    const x = ALL.find((y) => y.id === id || y.id.startsWith(id));
    if (!x) return false;
    const w = sec?.querySelector('.frm-wheel');
    if (w) { w.open = true; wheelOpen = true; }
    select(x.id);
  }
  if (scroll) sec?.scrollIntoView({ behavior: ctx.motionOn() ? 'smooth' : 'auto' });
  return true;
}
export const ITEM_IDS = ALL.map((x) => x.id);
