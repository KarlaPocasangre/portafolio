// Sección Formación y certificaciones (rediseño desde cero).
//   1. Estudios: una fila por título, con periodo, institución y estado.
//   2. Certificaciones destacadas (featured en los datos): tarjetas grandes, siempre visibles.
//   3. «Ver las N restantes»: lista compacta opcional, plegada por defecto.
//   4. «ver como inventario»: la rueda RPG anterior, opcional y plegada (formacion-rueda.js).
// Todo sale de data/formacion-data.js; aquí no se añade ningún dato.
import { EDUCATION, CERTS } from './data/formacion-data.js';
import { logoSvg } from './logos.js';
import { mountWheel, openWheel } from './formacion-rueda.js';

let ctx = null; // { lang, motionOn, toast }
let showRest = false; // «ver las restantes»: se recuerda al cambiar de idioma

const L = {
  es: {
    title: 'Formación y certificaciones', intro: 'Estudios y certificaciones, con la ciberseguridad primero.',
    edu: 'Estudios', certs: 'Certificaciones destacadas', rest: 'Otras certificaciones',
    count: (f, n) => `${f} destacadas de ${n}`,
    more: (n) => `ver las ${n} restantes`, less: 'ocultar las restantes', wheel: 'ver como inventario (rueda interactiva)',
    cred: 'ver credencial', newTab: '(LinkedIn, abre en otra pestaña)', issued: 'emitida', serial: 'id',
    now: 'actualidad', web: 'sitio oficial',
    area: { cloud: 'cloud', seguridad: 'seguridad', redes: 'redes · linux', gestion: 'gestión de TI', dev: 'desarrollo' },
    months: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
  },
  en: {
    title: 'Education & certifications', intro: 'Degrees and certifications, cybersecurity first.',
    edu: 'Education', certs: 'Key certifications', rest: 'Other certifications',
    count: (f, n) => `${f} featured of ${n}`,
    more: (n) => `show the other ${n}`, less: 'hide the others', wheel: 'view as inventory (interactive wheel)',
    cred: 'view credential', newTab: '(LinkedIn, opens in a new tab)', issued: 'issued', serial: 'id',
    now: 'present', web: 'official site',
    area: { cloud: 'cloud', seguridad: 'security', redes: 'networking · linux', gestion: 'IT management', dev: 'development' },
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  },
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = (s, t) => { const [y, m] = s.split('-').map(Number); return `${t.months[m - 1]} ${y}`; };
// orden de los estudios: lo terminado más reciente y lo que está en curso primero
const EDU_RANK = { egresada: 0, curso: 1, prox: 2, fin: 3 };
// signos de estado, como los de diagnóstico en la columna de signos de LazyVim
const SIGN = { curso: '●', egresada: '✓', prox: '○', fin: '✓' };
const EDU = [...EDUCATION].sort((a, b) => EDU_RANK[a.state] - EDU_RANK[b.state]);
const byDate = (a, b) => b.issued.localeCompare(a.issued);
const FEATURED = CERTS.filter((c) => c.featured);
const REST = CERTS.filter((c) => !c.featured).sort(byDate);
// logos pixel que ya existen en logos.js; el resto usa el glifo de su área
const LOGO = { 'cisco-defensa-red': 'Defensa de redes', 'cisco-terminales': 'Seguridad de terminales', 'aws-nube': 'AWS', 'platzi-linux': 'Linux', 'java-insaforp': 'Java' };
const GLYPH = { seguridad: '⛨', cloud: '☁', redes: '⌘', gestion: '◇', dev: '◆' };
const badge = (c) => `<span class="fc2-ico" aria-hidden="true">${(LOGO[c.id] && logoSvg(LOGO[c.id])) || `<b>${GLYPH[c.area] ?? '◆'}</b>`}</span>`;
const credLink = (c, t, cls, label) => `<a class="${cls}" href="${c.li}" target="_blank" rel="noopener">${label}<span class="sr-only"> ${t.newTab}</span> <span aria-hidden="true">↗</span></a>`;

function eduRow(e, t) {
  const x = e[ctx.lang];
  const years = `${e.start} — ${e.end ?? (e.state === 'prox' ? '' : t.now)}`.replace(/ — $/, '');
  const school = e.web ? `<a href="${e.web}" target="_blank" rel="noopener">${esc(e.schoolFull)}<span class="sr-only"> (${t.web})</span></a>` : esc(e.schoolFull);
  return `<li class="fe2 s-${e.state}" id="fm-${e.id}" tabindex="-1">
    <span class="fe2-y">${years}</span>
    <div class="fe2-b">
      <h4>${esc(x.title)}</h4>
      <p class="fe2-s">${school}</p>
    </div>
    <span class="fe2-st"><span class="sg" aria-hidden="true">${SIGN[e.state] ?? '·'}</span><span class="tx">${esc(x.status)}</span></span>
  </li>`;
}

function featCard(c, t) {
  return `<li class="fc2 a-${c.area}" id="fm-${c.id}" tabindex="-1">
    ${badge(c)}
    <p class="fc2-k">${t.area[c.area]} · ${fmt(c.issued, t)}</p>
    <h4 class="fc2-t">${esc(c.name)}</h4>
    <p class="fc2-i">${esc(c.issuer)}</p>
    ${credLink(c, t, 'fc2-go', t.cred)}
  </li>`;
}

function restRow(c, t) {
  return `<li class="fr2" id="fm-${c.id}" tabindex="-1">
    <span class="fr2-n">${esc(c.name)}</span>
    <span class="fr2-i">${esc(c.issuer)}</span>
    <span class="fr2-d">${fmt(c.issued, t)}</span>
    ${credLink(c, t, 'fr2-go', `<span class="sr-only">${t.cred}: ${esc(c.name)}</span>`)}
  </li>`;
}

export function mountFormation(section, { lang, motionOn, toast }) {
  ctx = { lang, motionOn, toast };
  const t = L[lang];
  section.className = 'frm2';
  section.innerHTML = `<div class="frm2-in">
    <header class="tx-sec-head">
      <span class="tx-eyebrow"><span class="num">04 ──</span> ~/${lang === 'en' ? 'education' : 'formacion'}</span>
      <h2 class="tx-h2" id="h-formacion">${t.title}</h2>
      <p class="frm-intro">${t.intro}</p>
    </header>

    <section class="frm2-blk" aria-labelledby="fm-h-edu">
      <h3 class="frm2-h" id="fm-h-edu"><span class="hm" aria-hidden="true">##</span> ${t.edu}</h3>
      <ol class="fe2-list">${EDU.map((e) => eduRow(e, t)).join('')}</ol>
    </section>

    <section class="frm2-blk" aria-labelledby="fm-h-certs">
      <h3 class="frm2-h" id="fm-h-certs"><span class="hm" aria-hidden="true">##</span> ${t.certs} <span class="frm2-n">${t.count(FEATURED.length, CERTS.length)}</span></h3>
      <ul class="fc2-grid">${FEATURED.map((c) => featCard(c, t)).join('')}</ul>
      <div class="frm2-acts">
        ${REST.length ? `<button type="button" class="frm2-more" aria-expanded="${showRest}" aria-controls="fm-rest">
          <span class="pr" aria-hidden="true">${showRest ? '−' : '+'}</span> <span class="lb">${showRest ? t.less : t.more(REST.length)}</span>
        </button>` : ''}
        <button type="button" class="frm2-inv" aria-expanded="false" aria-controls="fm-whost"><span class="pr" aria-hidden="true">▸</span> <span class="lb">${t.wheel}</span></button>
      </div>
      ${REST.length ? `<div class="frm2-rest" id="fm-rest" ${showRest ? '' : 'hidden'}>
        <h4 class="sr-only">${t.rest}</h4>
        <ul class="fr2-list">${REST.map((c) => restRow(c, t)).join('')}</ul>
      </div>` : ''}
    </section>
    <div class="frm-whost" id="fm-whost"></div>
  </div>`;

  section.querySelector('.frm2-more')?.addEventListener('click', () => setRest(!showRest));
  mountWheel(section.querySelector('.frm-whost'), { lang, motionOn, toast });
  // el botón de la fila de acciones abre/cierra el desplegable de la rueda (su summary queda oculto)
  const inv = section.querySelector('.frm2-inv'); const det = section.querySelector('.frm-wheel');
  const syncInv = () => { inv.setAttribute('aria-expanded', String(det.open)); inv.querySelector('.pr').textContent = det.open ? '▾' : '▸'; };
  inv.addEventListener('click', () => { det.open = !det.open; if (det.open && ctx.motionOn()) setTimeout(() => det.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60); });
  det.addEventListener('toggle', syncInv);
  syncInv();
}

function setRest(open) {
  const sec = document.getElementById('formacion');
  const btn = sec?.querySelector('.frm2-more'); const box = sec?.querySelector('#fm-rest');
  if (!btn || !box) return;
  const t = L[ctx.lang];
  showRest = open;
  btn.setAttribute('aria-expanded', String(open));
  btn.querySelector('.pr').textContent = open ? '−' : '+';
  btn.querySelector('.lb').textContent = open ? t.less : t.more(REST.length);
  box.hidden = !open;
}

/* para los comandos del prompt: `certs`, `ls ~/.certs`, `inventory [id]`: lleva a la sección y resalta el elemento */
export function openInventory(id, { scroll = true } = {}) {
  if (!ctx) return false;
  const sec = document.getElementById('formacion');
  if (!id) {
    openWheel(null);
    if (scroll) (sec?.querySelector('.frm-whost') ?? sec)?.scrollIntoView({ behavior: ctx.motionOn() ? 'smooth' : 'auto', block: 'start' });
    return true;
  }
  const x = [...EDUCATION, ...CERTS].find((y) => y.id === id || y.id.startsWith(id));
  if (!x) return false;
  if (REST.includes(x)) setRest(true);
  if (sec?.querySelector('.frm-wheel')?.open) openWheel(x.id);
  const el = document.getElementById(`fm-${x.id}`);
  if (!el) return false;
  el.classList.remove('is-hl'); void el.offsetWidth; el.classList.add('is-hl');
  if (scroll) el.scrollIntoView({ behavior: ctx.motionOn() ? 'smooth' : 'auto', block: 'center' });
  el.focus({ preventScroll: true });
  return true;
}
export const ITEM_IDS = [...EDUCATION, ...CERTS].map((x) => x.id);
