// Experiencia: «git log» con todos los trabajos completos. A la izquierda, un ascensor decorativo
// con Tux recorre en bucle un piso por trabajo (el más reciente arriba) y marca la tarjeta en la que se detiene.
import { JOBS } from './data/experiencia-data.js';
import { tuxSvg, pose } from './tux-poses.js';
import { logoSvg } from './logos.js';
import { openProject } from './proyectos.js';

let ctx = null; // { lang, motionOn }
let api = null; // { stop } del bucle del ascensor montado

const L = {
  es: {
    title: 'Experiencia', intro: 'Mis dos experiencias, la más reciente primero.',
    now: 'hoy', head: 'HEAD', kinds: { empleo: 'empresa', cliente: 'negocio', freelance: 'freelance', pasantia: 'pasantía' },
    sum: (n, y) => `${n} pisos · ${y}+ años`, hint: 'clic en un piso o <kbd>j</kbd>/<kbd>k</kbd> para subir y bajar', ground: 'PB · Sonsonate',
    oneHint: 'clic en una línea para ir a ese piso', caseLink: 'ver el caso: cifras, pruebas y decisiones →', cv: 'Descargar CV completo', y: 'a', m: 'm',
    months: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
  },
  en: {
    title: 'Experience', intro: 'My two roles, most recent first.',
    now: 'now', head: 'HEAD', kinds: { empleo: 'company', cliente: 'business', freelance: 'freelance', pasantia: 'internship' },
    sum: (n, y) => `${n} floors · ${y}+ years`, hint: 'click a floor or press <kbd>j</kbd>/<kbd>k</kbd> to go up and down', ground: 'G · Sonsonate',
    oneHint: 'click a line to go to that floor', caseLink: 'see the case: numbers, tests and decisions →', cv: 'Download full CV', y: 'y', m: 'mo',
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  },
};

const ym = (s) => { const [y, m] = s.split('-').map(Number); return { y, m }; };
const nowYm = () => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() + 1 }; };
const fmt = (s, t) => { const { y, m } = ym(s); return `${t.months[m - 1]} ${y}`; };
const name = (v) => (typeof v === 'string' ? v : v[ctx.lang]);
const floorOf = (j) => JOBS.length - JOBS.indexOf(j); // P1 = el primer trabajo
const fl = (n) => (ctx.lang === 'es' ? `P${n}` : `F${n}`);
const dates = (j, t) => `${fmt(j.start, t)} — ${j.end ? fmt(j.end, t) : t.now}`;
// cifras en negrita dentro de los logros (2175, 87 %, 28 a 0…): mismo texto de los datos, solo marcado
const nums = (s) => s.replace(/\d[\d.,]*(?:\s?%)?/g, (n) => `<b>${n}</b>`);

function detail(j, t) {
  const c = j[ctx.lang];
  return `<div class="ev-det k-${j.kind}${j.end ? '' : ' now'}">
    <h3 class="ev-role">${c.role} <span>@ ${name(j.company)}</span></h3>
    <p class="ev-meta"><span class="dt">${dates(j, t)}</span> · ${name(j.place)} · <span class="kd">${t.kinds[j.kind]}</span>${j.end ? '' : ` · <span class="hd">${t.head}</span>`} <span class="hash">${j.hash}</span></p>
    <p class="ev-sum">${c.sum}</p>
    <ul class="ev-diff">${c.diff.map((d) => `<li><span class="pl" aria-hidden="true">+</span>${nums(d)}</li>`).join('')}</ul>
    ${j.project ? `<p class="ev-case"><button type="button" class="ev-case-btn" data-case="${j.project}">${t.caseLink}</button></p>` : ''}
    <ul class="tx-tags ev-stack" aria-label="Stack">${j.tags.map((x) => `<li><span class="ev-ico" aria-hidden="true">${logoSvg(x) ?? `<i>${x[0]}</i>`}</span>${x}</li>`).join('')}</ul>
  </div>`;
}

export function mountExperience(section, { lang, motionOn }) {
  api?.stop();
  ctx = { lang, motionOn };
  const t = L[lang];
  section.className = 'exp';
  section.innerHTML = `<div class="exp-in">
    <header class="tx-sec-head">
      <span class="tx-eyebrow"><span class="num">01 ──</span> ~/${lang === 'en' ? 'experience' : 'experiencia'}</span>
      <h2 class="tx-h2" id="h-experiencia">${t.title}</h2>
      <p class="exp-intro">${t.intro}</p>
    </header>
    <div class="exp-one" id="expOne">
      <div class="ev-lift" aria-hidden="true">
        <div class="ev-shaft" style="--n:${JOBS.length}">
          <div class="ev-cab open" id="evCab"><span class="ev-led" id="evLed">${fl(floorOf(JOBS[0]))}</span><div class="ev-in">${tuxSvg('ev-tux')}</div><span class="ev-door l"></span><span class="ev-door r"></span></div>
          ${JOBS.map((j, i) => `<span class="ev-mark" style="--i:${i}">${fl(floorOf(j))}</span>`).join('')}
        </div>
        <div class="ev-ground"></div>
      </div>
      <ol class="ev-log">${JOBS.map((j) => `<li class="ev-log-item" data-log="${j.hash}">${detail(j, t)}</li>`).join('')}</ol>
    </div>
  </div>`;

  if (!section.dataset.caseBound) { // la sección persiste entre montajes (cambio de idioma): un solo listener
    section.dataset.caseBound = '1';
    section.addEventListener('click', (e) => { const c = e.target.closest('[data-case]'); if (c && !openProject(c.dataset.case)) location.hash = 'proyectos'; });
  }
  api = lift(section);
}

/* Bucle del ascensor: baja y sube piso a piso; en cada parada abre puertas y marca la tarjeta.
   Solo corre con la sección a la vista y con las animaciones activadas; si no, queda quieto en el puesto actual. */
function lift(section) {
  const cab = section.querySelector('#evCab'); const tux = section.querySelector('.ev-tux'); const led = section.querySelector('#evLed');
  const items = [...section.querySelectorAll('.ev-log-item')];
  const n = JOBS.length; const order = n > 1 ? [...Array(n).keys(), ...Array.from({ length: n - 2 }, (_, k) => n - 2 - k)] : [0];
  let step = 0; let at = 0; let timer = null; let visible = false; let dead = false;
  const mark = (i) => { items.forEach((el, k) => el.classList.toggle('is-here', k === i)); led.textContent = fl(floorOf(JOBS[i])); cab.style.setProperty('--i', i); };
  pose(tux, 'front'); mark(0);
  const wait = (ms, fn) => { clearTimeout(timer); timer = setTimeout(fn, ms); };
  const next = () => {
    if (dead) return;
    if (!visible || !ctx.motionOn()) { mark(0); at = 0; step = 0; cab.classList.add('open'); pose(tux, 'front'); return; }
    step = (step + 1) % order.length; const to = order[step];
    cab.classList.remove('open'); pose(tux, to < at ? 'yay' : 'front');
    wait(420, () => {
      cab.style.setProperty('--i', to);
      wait(1100, () => {
        at = to; mark(to); cab.classList.add('open'); pose(tux, 'yay');
        wait(700, () => { pose(tux, 'front'); wait(2600, next); });
      });
    });
  };
  const io = new IntersectionObserver(([e]) => {
    const was = visible; visible = e.isIntersecting;
    if (visible && !was) wait(1200, next); else if (!visible) { clearTimeout(timer); next(); }
  }, { threshold: 0.25 });
  io.observe(section.querySelector('#expOne'));
  return { stop: () => { dead = true; clearTimeout(timer); io.disconnect(); } };
}

/** Lleva a la tarjeta de un trabajo (desde el prompt: git show <hash>). Acepta el hash completo o su inicio. */
export function showCommit(prefix, { scroll = false } = {}) {
  const job = JOBS.find((j) => j.hash.startsWith(String(prefix).toLowerCase()));
  if (!job) return null;
  const el = document.querySelector(`#expOne [data-log="${job.hash}"]`);
  if (scroll) el?.scrollIntoView({ behavior: ctx.motionOn() ? 'smooth' : 'auto', block: 'center' });
  return job;
}
export const jobHashes = () => JOBS.map((j) => j.hash);

