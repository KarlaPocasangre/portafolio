// Experiencia: «Tux en el ascensor». Un piso por trabajo (el primero abajo, el actual arriba).
// Tux viaja en el ascensor; al llegar se abren las puertas y la ficha del trabajo aparece al lado.
// La pestaña «git log» (por defecto) muestra todos los trabajos completos como lista de texto.
import { JOBS } from './data/experiencia-data.js';
import { tuxSvg, pose } from './tux-poses.js';
import { logoSvg } from './logos.js';
import { openProject } from './proyectos.js';

let ctx = null; // { lang, motionOn }
let view = 'log'; // 'log' (lista completa, por defecto) | 'ev' (ascensor)
let cur = JOBS[0].hash;
let api = null; // { go, stop } del ascensor montado

const L = {
  es: {
    title: 'Experiencia', intro: 'Mis dos experiencias, la más reciente primero. Si prefieres algo más lúdico, cambia a la vista de ascensor.',
    tabs: ['git log', 'ascensor'], view: 'Vista de la experiencia', bld: 'Edificio: un piso por trabajo', floor: 'Piso',
    now: 'hoy', head: 'HEAD', kinds: { empleo: 'empleo', cliente: 'cliente real · universidad', freelance: 'freelance', pasantia: 'pasantía' },
    sum: (n, y) => `${n} pisos · ${y}+ años`, hint: 'clic en un piso o <kbd>j</kbd>/<kbd>k</kbd> para subir y bajar', ground: 'PB · Sonsonate',
    oneHint: 'clic en una línea para ir a ese piso', caseLink: 'ver el caso: cifras, pruebas y decisiones →', cv: 'Descargar CV completo', y: 'a', m: 'm',
    months: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
  },
  en: {
    title: 'Experience', intro: 'My two roles, most recent first. For something more playful, switch to the elevator view.',
    tabs: ['git log', 'elevator'], view: 'Experience view', bld: 'Building: one floor per job', floor: 'Floor',
    now: 'now', head: 'HEAD', kinds: { empleo: 'job', cliente: 'real client · university', freelance: 'freelance', pasantia: 'internship' },
    sum: (n, y) => `${n} floors · ${y}+ years`, hint: 'click a floor or press <kbd>j</kbd>/<kbd>k</kbd> to go up and down', ground: 'G · Sonsonate',
    oneHint: 'click a line to go to that floor', caseLink: 'see the case: numbers, tests and decisions →', cv: 'Download full CV', y: 'y', m: 'mo',
    months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  },
};

const ym = (s) => { const [y, m] = s.split('-').map(Number); return { y, m }; };
const nowYm = () => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() + 1 }; };
const fmt = (s, t) => { const { y, m } = ym(s); return `${t.months[m - 1]} ${y}`; };
function span(job, t) {
  const a = ym(job.start); const b = job.end ? ym(job.end) : nowYm();
  const total = (b.y - a.y) * 12 + (b.m - a.m) + 1; const yrs = Math.floor(total / 12), mos = total % 12;
  return [yrs && `${yrs} ${t.y}`, mos && `${mos} ${t.m}`].filter(Boolean).join(' ');
}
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

export function mountExperience(section, { lang, motionOn, cvUrl, cvFile }) {
  api?.stop();
  ctx = { lang, motionOn };
  const t = L[lang];
  const years = nowYm().y - ym(JOBS.at(-1).start).y;
  section.className = 'exp';
  section.innerHTML = `<div class="exp-in">
    <header class="tx-sec-head">
      <span class="tx-eyebrow"><span class="num">01 ──</span> ~/${lang === 'en' ? 'experience' : 'experiencia'}</span>
      <h2 class="tx-h2" id="h-experiencia">${t.title}</h2>
      <p class="exp-intro">${t.intro}</p>
    </header>
    <div class="exp-bar">
      <div class="exp-seg tm-tabs" data-tm="experiencia" role="group" aria-label="${t.view}">
        <button type="button" data-view="log">${t.tabs[0]}</button>
        <button type="button" data-view="ev">${t.tabs[1]}</button>
      </div>
    </div>
    <div class="ev" id="expEv">
      <div class="ev-bld" role="group" aria-label="${t.bld}">
        <div class="ev-roof" aria-hidden="true"><span class="ant"></span><span class="sg">KARLA TOWER</span></div>
        <div class="ev-body">
          <div class="ev-shaft" aria-hidden="true"><div class="ev-cab" id="evCab"><span class="ev-led" id="evLed">${fl(floorOf(JOBS.find((j) => j.hash === cur)))}</span><div class="ev-in">${tuxSvg('ev-tux')}</div><span class="ev-door l"></span><span class="ev-door r"></span></div></div>
          <ol class="ev-floors">${JOBS.map((j) => `<li><button type="button" class="ev-fl k-${j.kind}" data-h="${j.hash}" aria-label="${t.floor} ${floorOf(j)}: ${j[lang].role} @ ${name(j.company)}"><span class="ev-n">${fl(floorOf(j))}</span><span class="ev-plate"><b>${name(j.company)}</b><small>${j[lang].role} · ${j.start.slice(0, 4)}</small></span><span class="ev-win" aria-hidden="true">${'<i></i>'.repeat(4)}</span></button></li>`).join('')}</ol>
        </div>
        <div class="ev-ground" aria-hidden="true"></div>
      </div>
      <div class="ev-side"><p class="ev-panel" aria-hidden="true">${JOBS.map((j) => `<span data-key="${j.hash}">${floorOf(j)}</span>`).join('')}</p><div id="evDet" aria-live="polite"></div><p class="tx-comment ev-hint">${t.hint}</p></div>
    </div>
    <div class="exp-one" id="expOne" hidden>
      <ol class="ev-log">${JOBS.map((j) => `<li class="ev-log-item" data-log="${j.hash}">${detail(j, t)}</li>`).join('')}</ol>
    </div>
    <div class="exp-end"><a class="tx-btn" href="${cvUrl}" download="${cvFile}"><svg class="tx-ico" aria-hidden="true"><use href="#i-download"/></svg>${t.cv}</a></div>
  </div>`;

  section.querySelector('.exp-seg').addEventListener('click', (e) => { const b = e.target.closest('[data-view]'); if (b) setView(b.dataset.view); });
  if (!section.dataset.caseBound) { // la sección persiste entre montajes (cambio de idioma): un solo listener
    section.dataset.caseBound = '1';
    section.addEventListener('click', (e) => { const c = e.target.closest('[data-case]'); if (c && !openProject(c.dataset.case)) location.hash = 'proyectos'; });
  }
  api = elevator(section, t);
  setView(view);
}

function elevator(section, t) {
  const cab = section.querySelector('#evCab'); const tux = section.querySelector('.ev-tux'); const led = section.querySelector('#evLed');
  const floors = [...section.querySelectorAll('.ev-fl')];
  const timers = []; let busy = null; let dead = false;
  const motion = () => ctx.motionOn();
  pose(tux, 'front');
  const fOf = (h) => floors.find((x) => x.dataset.h === h);
  const place = (h) => { const f = fOf(h); cab.style.setProperty('--y', `${f.parentElement.offsetTop}px`); cab.style.setProperty('--hh', `${f.offsetHeight}px`); };
  const show = (h) => {
    floors.forEach((f) => { f.classList.toggle('on', f.dataset.h === h); f.setAttribute('aria-pressed', String(f.dataset.h === h)); });
    section.querySelectorAll('[data-key]').forEach((k) => { k.classList.toggle('on', k.dataset.key === h); k.classList.remove('pending'); });
    const j = JOBS.find((x) => x.hash === h); const el = section.querySelector('#evDet');
    el.innerHTML = detail(j, t);
  };
  const go = (h) => {
    if (dead) return;
    const job = JOBS.find((j) => j.hash === h); const from = floorOf(JOBS.find((j) => j.hash === cur)); const to = floorOf(job);
    if (h === cur) { if (!busy) { place(h); led.textContent = fl(to); cab.classList.add('open'); show(h); } return; }
    cur = h; clearTimeout(busy);
    section.querySelectorAll('[data-key]').forEach((k) => k.classList.toggle('pending', k.dataset.key === h));
    if (!motion()) { place(h); led.textContent = fl(to); cab.classList.add('open'); show(h); busy = null; return; }
    cab.classList.remove('open'); pose(tux, to > from ? 'yay' : 'front');
    const ms = 280 + Math.abs(to - from) * 320; cab.style.setProperty('--ms', `${ms}ms`);
    busy = setTimeout(() => {
      place(h); let n = from; const dir = Math.sign(to - from);
      const tick = setInterval(() => { if (n === to) return clearInterval(tick); n += dir; led.textContent = fl(n); }, ms / Math.max(1, Math.abs(to - from)));
      timers.push(tick);
      busy = setTimeout(() => {
        led.textContent = fl(to); cab.classList.add('open'); pose(tux, 'yay'); show(h);
        busy = setTimeout(() => { pose(tux, 'front'); busy = null; }, 700);
      }, ms);
    }, 240);
  };
  section.querySelector('.ev-floors').addEventListener('click', (e) => { const f = e.target.closest('.ev-fl'); if (f) go(f.dataset.h); });
  section.querySelector('#expEv').addEventListener('keydown', (e) => {
    const d = { k: -1, ArrowUp: -1, j: 1, ArrowDown: 1 }[e.key]; if (!d) return;
    e.preventDefault(); e.stopPropagation();
    const i = JOBS.findIndex((j) => j.hash === cur); const n = JOBS[Math.max(0, Math.min(JOBS.length - 1, i + d))];
    go(n.hash); fOf(n.hash).focus();
  });
  const ro = new ResizeObserver(() => place(cur));
  ro.observe(section.querySelector('.ev-floors'));
  requestAnimationFrame(() => { place(cur); cab.classList.add('open'); show(cur); });
  return { go, stop: () => { dead = true; clearTimeout(busy); timers.forEach(clearInterval); ro.disconnect(); } };
}

export function setView(v) {
  view = v === 'ev' ? 'ev' : 'log';
  const sec = document.getElementById('experiencia');
  if (!sec?.querySelector('#expEv')) return;
  sec.querySelector('#expEv').hidden = view !== 'ev';
  sec.querySelector('#expOne').hidden = view !== 'log';
  sec.querySelectorAll('.exp-seg button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
  if (view === 'ev') requestAnimationFrame(() => api && document.getElementById('evCab') && api.go(cur));
}

/** Va al piso de un trabajo (desde el prompt: git show <hash>). Acepta el hash completo o su inicio. */
export function showCommit(prefix, { scroll = false } = {}) {
  const job = JOBS.find((j) => j.hash.startsWith(String(prefix).toLowerCase()));
  if (!job) return null;
  if (view === 'log') {
    const el = document.querySelector(`#expOne [data-log="${job.hash}"]`);
    if (scroll) el?.scrollIntoView({ behavior: ctx.motionOn() ? 'smooth' : 'auto', block: 'center' });
    return job;
  }
  api?.go(job.hash);
  if (scroll) document.getElementById('expEv')?.scrollIntoView({ behavior: ctx.motionOn() ? 'smooth' : 'auto', block: 'center' });
  return job;
}
export const jobHashes = () => JOBS.map((j) => j.hash);

