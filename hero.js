import { AWAKE, drawSprite } from './sprite.js';
import { mountProjects, setFilter, normType } from './proyectos.js';
import { mountExperience, setOneline, showCommit, jobHashes } from './experiencia.js';
import { mountStack, setCat, setQuery, normCat, focusStack } from './stack.js';
import { mountFormation, openInventory, ITEM_IDS } from './formacion.js';
import { mountAwards, showAwardsLog, replayAwards } from './premios.js';
import { mountAbout, setMode as setPhotoMode, enhance as enhancePhoto } from './sobre.js';
import { mountContact, focusMail } from './contacto.js';
import { LINKS } from './contacto-data.js';
import { mountFooter, playBye, SCENE_KINDS as FOOTERS, setFooterScene, footerScene } from './footer.js';
import { mountCursor, KINDS as CURSORS } from './cursor.js';
import { mountWriteups, openPost, openReader, setDir as setWuDir, postSlugs } from './writeups.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
// CV en PDF (formato Harvard), uno por idioma; se descarga con el nombre completo + año
const CV_FILE = 'KarlaEstefanyHernandezPocasangre2026.pdf';
const cvUrl = () => `cv/${lang}/${CV_FILE}`;
const motionOn = () => root.dataset.motion !== 'off';

/* ─────────────────────────── contenido ─────────────────────────── */
// nombre de la carpeta de cada sección en inglés (en español se usa el id)
const PATH_EN = { experiencia: 'experience', proyectos: 'projects', formacion: 'education', premios: 'awards', 'sobre-mi': 'about', contacto: 'contact' };
const SECTIONS = [
  { id: 'experiencia', key: 'e', icon: 'briefcase', es: 'Experiencia', en: 'Experience', cmd: 'git log --oneline', c: 'teal' },
  { id: 'proyectos', key: 'p', icon: 'folder', es: 'Proyectos', en: 'Projects', cmd: 'ls ~/proyectos --tipo=todos', cmdEn: 'ls ~/projects --type=all', c: 'blue' },
  { id: 'stack', key: 's', icon: 'layers', es: 'Stack', en: 'Stack', cmd: 'cat stack.yml', c: 'teal' },
  { id: 'formacion', key: 'f', icon: 'grad', es: 'Formación', en: 'Education', cmd: 'inventory --wheel', c: 'magenta' },
  { id: 'premios', key: 'r', icon: 'award', es: 'Reconocimientos', en: 'Awards', cmd: 'journalctl -b ~/premios', cmdEn: 'journalctl -b ~/awards', c: 'yellow' },
  { id: 'sobre-mi', key: 'a', icon: 'user', es: 'Sobre mí', en: 'About', cmd: 'finger karla', c: 'cyan' },
  { id: 'writeups', key: 'w', icon: 'pen', es: 'Writeups', en: 'Writeups', cmd: 'ls ~/writeups | head -3', c: 'magenta' },
  { id: 'contacto', key: 'c', icon: 'mail', es: 'Escríbeme', en: 'Contact', cmd: 'mail karla', c: 'pink' },
];

const T = {
  es: {
    skip: 'Saltar', motion: 'animaciones',
    motionTip: ['Animaciones activadas: clic para pausarlas (Tux, cursor, transiciones). Útil si te marean o el equipo va lento.', 'Animaciones pausadas: clic para activarlas de nuevo.'], commands: 'comandos', rolePrefix: 'rol --actual',
    hello: 'Construyo aplicaciones web de punta a punta (React, Node.js y PostgreSQL) y las diseño pensando en la seguridad desde el inicio.',
    loaded: 'portafolio cargado en', projects: 'proyectos', place: 'Sonsonate, SV · UTC−6',
    ph: 'Escribe un comando o haz clic en una sugerencia…', try: 'prueba:', help: 'ayuda',
    dragHint: 'arrastra · clic', shortcuts: 'atajos', close: 'cerrar', thisHelp: 'esta ayuda',
    roles: ['Full-stack', 'Frontend · React', 'Líder técnica', 'Ciberseguridad'], cv: 'Descargar CV', theme: ['☾ oscuro', '☀ claro'],
    awake: 'estado: despierta', asleep: 'estado: durmiendo', todo: 'Sección de relleno del prototipo: aquí irá el contenido real.',
  },
  en: {
    skip: 'Skip', motion: 'animations',
    motionTip: ['Animations on: click to pause them (Tux, cursor, transitions). Handy if motion bothers you or your device is slow.', 'Animations paused: click to turn them back on.'], commands: 'commands', rolePrefix: 'role --current',
    hello: 'I build web applications end to end (React, Node.js and PostgreSQL) and design them with security in mind from day one.',
    loaded: 'portfolio loaded in', projects: 'projects', place: 'Sonsonate, SV · UTC−6',
    ph: 'Type a command or click a suggestion…', try: 'try:', help: 'help',
    dragHint: 'drag · click', shortcuts: 'shortcuts', close: 'close', thisHelp: 'this help',
    roles: ['Full-stack', 'Frontend · React', 'Tech lead', 'Cybersecurity'], cv: 'Download CV', theme: ['☾ dark', '☀ light'],
    awake: 'state: awake', asleep: 'state: sleeping', todo: 'Prototype filler section: the real content goes here.',
  },
};
let lang = localStorage.getItem('kp-lang') === 'en' ? 'en' : 'es';
const t = (k) => T[lang][k];

/* ─────────────────────────── nombre ASCII ─────────────────────────── */
const GLYPH = {
  K: ['██╗  ██╗', '██║ ██╔╝', '█████╔╝ ', '██╔═██╗ ', '██║  ██╗', '╚═╝  ╚═╝'],
  A: [' █████╗ ', '██╔══██╗', '███████║', '██╔══██║', '██║  ██║', '╚═╝  ╚═╝'],
  R: ['██████╗ ', '██╔══██╗', '██████╔╝', '██╔══██╗', '██║  ██║', '╚═╝  ╚═╝'],
  L: ['██╗     ', '██║     ', '██║     ', '██║     ', '███████╗', '╚══════╝'],
};
const NAME = [0, 1, 2, 3, 4, 5].map((r) => [...'KARLA'].map((c) => GLYPH[c][r]).join('')).join('\n');

function decrypt(el, text) {
  if (!motionOn()) { el.textContent = text; return; }
  const noise = '#%&@$*+=?<>/\\';
  const cols = text.split('\n')[0].length;
  const start = performance.now();
  const dur = 1100;
  const frame = (now) => {
    const p = Math.min(1, (now - start) / dur);
    const edge = p * (cols + 8);
    el.textContent = text.split('\n').map((line) => [...line].map((ch, x) => {
      if (ch === ' ') return ' ';
      if (x < edge - 8) return ch;
      if (x < edge) return noise[(Math.random() * noise.length) | 0];
      return ' ';
    }).join('')).join('\n');
    if (p < 1) requestAnimationFrame(frame);
    else el.textContent = text;
  };
  requestAnimationFrame(frame);
}

/* ─────────────────────────── roles que se reescriben ─────────────────────────── */
let roleTimer;
function startRoles() {
  clearTimeout(roleTimer);
  const el = $('#role');
  let i = 0;
  el.textContent = t('roles')[0];
  if (!motionOn()) return;
  const next = () => {
    const from = el.textContent;
    const to = t('roles')[(i = (i + 1) % t('roles').length)];
    let s = from;
    const del = () => {
      if (s.length) { s = s.slice(0, -1); el.textContent = s; roleTimer = setTimeout(del, 45); }
      else typ(0);
    };
    const typ = (n) => {
      el.textContent = to.slice(0, n);
      if (n < to.length) roleTimer = setTimeout(() => typ(n + 1), 70);
      else roleTimer = setTimeout(next, 2600);
    };
    del();
  };
  roleTimer = setTimeout(next, 2600);
}

/* ─────────────────────────── letras que esquivan el cursor ─────────────────────────── */
function buildHello() {
  const p = $('#hello');
  const text = t('hello');
  p.setAttribute('aria-label', text);
  p.innerHTML = text.split(' ').map((w) => `<span class="w" aria-hidden="true" style="white-space:nowrap">${[...w].map((c) => `<span class="ch">${c}</span>`).join('')}</span>`).join(' ');
}
let chars = [];
let dodgeRaf = 0;
function dodge(x, y) {
  if (!motionOn()) return;
  cancelAnimationFrame(dodgeRaf);
  dodgeRaf = requestAnimationFrame(() => {
    if (!chars.length) chars = $$('#hello .ch');
    const R = 70;
    for (const c of chars) {
      const b = c.getBoundingClientRect();
      const dx = b.left + b.width / 2 - x;
      const dy = b.top + b.height / 2 - y;
      const d = Math.hypot(dx, dy);
      if (d < R) {
        const f = ((R - d) / R) * 16;
        c.style.transform = `translate(${(dx / (d || 1)) * f}px, ${(dy / (d || 1)) * f}px) rotate(${(dx / R) * 8}deg)`;
      } else if (c.style.transform) c.style.transform = '';
    }
  });
}

/* ─────────────────────────── dashboard, workspaces y secciones ─────────────────────────── */
const ico = (n) => `<svg class="tx-ico" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const NAV_ICO = {
  github: '<svg class="tx-ico" aria-hidden="true" viewBox="0 0 16 16"><path fill="currentColor" stroke="none" d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.33c-2.22.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.71 1.22 1.87.87 2.33.66.07-.52.28-.87.5-1.07-1.77-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 8 0Z"/></svg>',
  linkedin: '<svg class="tx-ico" aria-hidden="true" viewBox="0 0 16 16"><path fill="currentColor" stroke="none" d="M0 1.15C0 .52.53 0 1.18 0h13.64C15.47 0 16 .52 16 1.15v13.7c0 .63-.53 1.15-1.18 1.15H1.18C.53 16 0 15.48 0 14.85zm4.94 12.24V6.17H2.54v7.22zM3.74 5.18c.84 0 1.36-.55 1.36-1.25-.02-.71-.52-1.25-1.34-1.25S2.4 3.22 2.4 3.93c0 .7.52 1.25 1.32 1.25zm4.9 8.21V9.36c0-.22.02-.43.08-.59.17-.43.57-.88 1.23-.88.87 0 1.21.66 1.21 1.63v3.87h2.4V9.25c0-2.22-1.18-3.25-2.76-3.25-1.27 0-1.84.7-2.16 1.19v.02h-.02l.02-.02V6.17h-2.4c.03.68 0 7.22 0 7.22z"/></svg>',
  cv: '<svg class="tx-ico" aria-hidden="true"><use href="#i-download"/></svg>',
};
const SEEN = new Set();
function renderNav() {
  $('#dash').innerHTML = SECTIONS.map((s) => `<a href="#${s.id}">${ico(s.icon)}<span>${s[lang]}</span><span class="k">${s.key}</span></a>`).join('')
    + `<a href="${cvUrl()}" class="is-cv" download="${CV_FILE}">${ico('download')}<span>${t('cv')}</span><span class="k">d</span></a>`;
  $('#wbLinks').innerHTML = [
    ['https://github.com/KarlaPocasangre', 'github', 'GitHub', lang === 'es' ? 'GitHub · mi código' : 'GitHub · my code'],
    ['https://www.linkedin.com/in/karlapocasangre/', 'linkedin', 'LinkedIn', lang === 'es' ? 'LinkedIn · trayectoria' : 'LinkedIn · career'],
    [cvUrl(), 'cv', 'CV', lang === 'es' ? 'CV · descargar el PDF' : 'CV · download the PDF'],
  ].map(([href, k, name, tip]) => `<a class="wb-link wb-tip is-${k}" href="${href}" ${k === 'cv' ? `download="${CV_FILE}"` : 'target="_blank" rel="noopener"'} aria-label="${name}" data-tip="${tip}">${NAV_ICO[k]}${k === 'cv' ? '<span>CV</span>' : ''}</a>`).join('');
  $('#workspaces').innerHTML = SECTIONS.map((s, i) => `<a href="#${s.id}" data-ws="${s.id}" data-tip="${s[lang]}" data-kh="${lang === 'es' ? 'tecla' : 'key'} ${i + 1}" aria-label="${i + 1} · ${s[lang]}"><b>${i + 1}</b><span>${s[lang].toLowerCase()}</span></a>`).join('');
  $('#sections').innerHTML = SECTIONS.map((s, i) => `<section class="stub" id="${s.id}" aria-labelledby="h-${s.id}"><div>
      <span class="tx-eyebrow"><span class="num">${String(i + 1).padStart(2, '0')} ──</span> ~/${lang === 'en' ? (PATH_EN[s.id] ?? s.id) : s.id}</span>
      <h2 class="tx-h2" id="h-${s.id}">${s[lang]}</h2>
      <span class="tx-cmd">${lang === 'en' ? (s.cmdEn ?? s.cmd) : s.cmd}</span>
      <p class="todo">${t('todo')}</p></div></section>`).join('');
  mountProjects($('#proyectos'), { lang, motionOn, toast });
  mountExperience($('#experiencia'), { lang, motionOn, cvUrl: cvUrl(), cvFile: CV_FILE });
  mountStack($('#stack'), { lang, motionOn });
  mountFormation($('#formacion'), { lang, motionOn, toast });
  mountWriteups($('#writeups'), { lang, motionOn, toast });
  mountAbout($('#sobre-mi'), { lang, motionOn, cvUrl: cvUrl(), cvFile: CV_FILE, go });
  mountContact($('#contacto'), { lang, motionOn, toast });
  mountFooter($('#footer'), { lang, motionOn, go, sections: SECTIONS, links: LINKS, toast });
  mountAwards($('#premios'), { lang, motionOn, openProjects: (tipo) => setFilter(tipo, { scroll: true }) });
  $('#wkGrid').innerHTML = [
    ...SECTIONS.map((s) => [s.key, s[lang], () => go(s.id)]),
    ['d', t('cv'), () => openCV()],
    ['1–8', lang === 'es' ? '+secciones' : '+sections', () => go(SECTIONS[0].id)],
    ['/', lang === 'es' ? 'Escribir un comando' : 'Type a command', () => focusPrompt()],
    ['t', lang === 'es' ? 'Cambiar tema' : 'Toggle theme', () => toggleTheme()],
    ['l', 'ES / EN', () => toggleLang()],
    ['m', lang === 'es' ? 'Movimiento on/off' : 'Motion on/off', () => toggleMotion()],
    ['g g', lang === 'es' ? 'Volver arriba' : 'Back to top', () => go('inicio')],
  ].map(([k, d], i) => `<button type="button" data-i="${i}"><span class="k">${k}</span><span class="a">→</span><span class="d">${d}</span></button>`).join('');
  wkActions = [
    ...SECTIONS.map((s) => () => go(s.id)), openCV, () => go(SECTIONS[0].id), focusPrompt, toggleTheme, toggleLang, toggleMotion, () => go('inicio'),
  ];
  observeSections();
}
let wkActions = [];

function go(id) {
  closeWK();
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: motionOn() ? 'smooth' : 'auto' });
  history.replaceState(null, '', `#${id}`);
}
function openCV() { closeWK(); const a = Object.assign(document.createElement('a'), { href: cvUrl(), download: CV_FILE }); document.body.append(a); a.click(); a.remove(); }

/* ─────────────────────────── scroll: workspace activo, ruta y % ─────────────────────────── */
let io;
function observeSections() {
  io?.disconnect();
  io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['inicio', ...SECTIONS.map((s) => s.id)].forEach((id) => io.observe(document.getElementById(id)));
}
let activeId = 'inicio';
function setActive(id) {
  activeId = id;
  SEEN.add(id);
  $$('#workspaces a').forEach((a) => { a.classList.toggle('is-on', a.dataset.ws === id); a.classList.toggle('seen', SEEN.has(a.dataset.ws)); });
  $$('#workspaces a').forEach((a) => (a.dataset.ws === id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  const dir = lang === 'en' ? (PATH_EN[id] ?? id) : id;
  const path = id === 'inicio' ? '~' : `~/${dir}`;
  $('#winPath').textContent = path;
  $('#statusPath').textContent = id === 'inicio' ? (lang === 'en' ? '~/home' : '~/inicio') : path;
}
function updatePct() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const p = max > 0 ? Math.round((scrollY / max) * 100) : 0;
  $('#pct').textContent = p <= 0 ? 'top' : p >= 100 ? 'bot' : `${p}%`;
}
addEventListener('scroll', updatePct, { passive: true });

/* ─────────────────────────── tema, idioma, movimiento ─────────────────────────── */
function toggleTheme() {
  const light = root.dataset.theme !== 'light';
  root.dataset.theme = light ? 'light' : 'dark';
  try { localStorage.setItem('kp-theme', root.dataset.theme); } catch {}
  syncLabels();
  print(`<span class="ok">✓</span> ${lang === 'es' ? 'tema' : 'theme'}: ${root.dataset.theme}`);
}
function toggleMotion() {
  const off = motionOn();
  if (off) root.dataset.motion = 'off'; else delete root.dataset.motion;
  try { localStorage.setItem('kp-motion', off ? 'off' : 'on'); } catch {}
  $('#motionBtn').setAttribute('aria-pressed', String(!off));
  syncLabels();
  chars.forEach((c) => (c.style.transform = ''));
  startRoles();
  dispatchEvent(new CustomEvent('motionchange', { detail: !off }));
}
function toggleLang() {
  lang = lang === 'es' ? 'en' : 'es';
  try { localStorage.setItem('kp-lang', lang); } catch {}
  applyLang();
}
function applyLang() {
  root.lang = lang;
  $$('[data-i18n]').forEach((el) => { if (el.id !== 'hello') el.textContent = t(el.dataset.i18n); });
  $$('[data-i18n-ph]').forEach((el) => (el.placeholder = t(el.dataset.i18nPh)));
  $('#langBtn').setAttribute('aria-label', lang === 'es' ? 'Switch to English' : 'Cambiar a español');
  buildHello();
  chars = [];
  renderNav();
  tick();
  startRoles();
  syncLabels();
  if ($('#winPath')) setActive(activeId); // la ruta de la ventana también cambia de idioma
  syncCV();
  dispatchEvent(new CustomEvent('langchange'));
}
// las secciones se pintan una vez: al cambiar de idioma, todos los enlaces del CV pasan a la versión del idioma actual
function syncCV() { $$(`a[download="${CV_FILE}"]`).forEach((a) => a.setAttribute('href', cvUrl())); }
function syncLabels() {
  $('#statusLang').textContent = lang;
  $('#statusTheme').textContent = t('theme')[root.dataset.theme === 'light' ? 1 : 0];
  const light = root.dataset.theme === 'light';
  $('#themeBtn').setAttribute('aria-checked', String(light));
  $('#themeBtn').setAttribute('aria-label', lang === 'es' ? 'Luz (tema claro)' : 'Lights (light theme)');
  $('#motionTip').textContent = t('motionTip')[motionOn() ? 0 : 1];
}
$('#themeBtn').addEventListener('click', toggleTheme);
$('#motionBtn').addEventListener('click', toggleMotion);
$('#langBtn').addEventListener('click', toggleLang);
$('#motionBtn').setAttribute('aria-pressed', String(motionOn()));

/* ─────────────────────────── WhichKey ─────────────────────────── */
let lastFocus = null;
function openWK() {
  lastFocus = document.activeElement;
  $('#wkBackdrop').hidden = false;
  $('#wkGrid button')?.focus();
}
function closeWK() {
  if ($('#wkBackdrop').hidden) return;
  $('#wkBackdrop').hidden = true;
  lastFocus?.focus?.();
}
$('#cmdBtn').addEventListener('click', openWK);
$('#wkBackdrop').addEventListener('click', (e) => { if (e.target.id === 'wkBackdrop') closeWK(); });
$('#wkGrid').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) wkActions[+b.dataset.i]?.();
});
$('#wk').addEventListener('keydown', (e) => {
  if (e.key !== 'Tab') return;
  const f = $$('#wk button');
  if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
  else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
});

/* ─────────────────────────── prompt y comandos ─────────────────────────── */
const out = $('#out');
const input = $('#prompt');
function print(html, cls = '') {
  const d = document.createElement('div');
  if (cls) d.className = cls;
  d.innerHTML = html;
  out.append(d);
  out.scrollTop = out.scrollHeight;
}
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cmdBtn = (c) => `<button type="button" class="c" data-cmd="${c}">${c}</button>`;

const ALIAS = { projects: 'proyectos', experience: 'experiencia', education: 'formacion', awards: 'premios', reconocimientos: 'premios', about: 'sobre-mi', contact: 'contacto', help: 'ayuda', theme: 'tema', language: 'idioma', lang: 'idioma', motion: 'movimiento', 'formación': 'formacion', 'sobre mí': 'sobre-mi', clear: 'limpiar' };
const COMMANDS = {
  ayuda: { es: 'lista de comandos', en: 'list commands', run: () => {
    print(`<span class="h">${lang === 'es' ? 'secciones' : 'sections'}</span>  ${SECTIONS.map((s) => cmdBtn(s.id)).join('  ')}`);
    print(`<span class="h">${lang === 'es' ? 'acciones' : 'actions'}</span>   ${['cv', 'whoami', 'neofetch', 'tema', 'idioma', 'movimiento', 'limpiar'].map(cmdBtn).join('  ')}`);
    print(`<span class="tx-comment">// ${lang === 'es' ? 'también: ls, cd <sección>, echo, cowsay <texto>… y alguno escondido' : 'also: ls, cd <section>, echo, cowsay <text>… and a few hidden ones'}</span>`);
  } },
  certs: { es: 'ver certificaciones', en: 'see certifications', run: () => certsCmd() },
  'git log': { es: 'ver la experiencia', en: 'see experience', run: () => gitCmd('log') },
  ls: { es: 'listar secciones', en: 'list sections', run: (arg = '') => /certs/.test(arg) ? certsCmd() : arg.includes('proyectos') || /--tipo=/.test(arg) ? filterCmd(arg) : print(SECTIONS.map((s) => `<span class="c">${s.id}/</span>`).join('  ') + '  <span class="m">cv.pdf</span>') },
  cv: { es: 'abrir mi CV (PDF)', en: 'open my CV (PDF)', run: () => { print(`<span class="ok">✓</span> ${lang === 'es' ? 'abriendo cv.pdf en otra pestaña…' : 'opening cv.pdf in a new tab…'}`); openCV(); } },
  whoami: { es: 'quién soy', en: 'who am I', run: (arg = '') => {
    if (/--bio|--largo|--long|-l/.test(arg)) { print('<span class="ok">→</span> cd ~/sobre-mi'); return go('sobre-mi'); }
    print(`<span class="h">Karla Estefany Hernández Pocasangre</span> · ${lang === 'es' ? 'desarrolladora full-stack · desarrollo web seguro' : 'full-stack developer · secure web development'} · Sonsonate, SV (UTC−6) · ${cmdBtn('whoami --bio')}`);
  } },
  neofetch: { es: 'info del sistema', en: 'system info', run: () => print(`<pre><span class="c">   .--.   </span> <span class="h">karlapocasangre</span>@<span class="h">portafolio</span>
<span class="c">  |o_o |  </span> os: <span class="m">Portafolio GNU/Linux</span>
<span class="c">  |:_/ |  </span> shell: tux-sh 1.0
<span class="c"> //   \\ \\ </span> stack: React · Node.js · NestJS · PostgreSQL
<span class="c">(|     | )</span> tema: Tokyo Night Moon
<span class="c">/'\\_   _/\`\\</span> uptime: ${Math.round(performance.now() / 1000)}s
<span class="c">\\___)=(___/</span></pre>`) },
  tema: { es: 'cambiar tema', en: 'toggle theme', run: () => toggleTheme() },
  idioma: { es: 'ES / EN', en: 'ES / EN', run: () => toggleLang() },
  movimiento: { es: 'animaciones on/off', en: 'motion on/off', run: () => { toggleMotion(); print(`<span class="ok">✓</span> ${lang === 'es' ? 'movimiento' : 'motion'}: ${motionOn() ? 'on' : 'off'}`); } },
  limpiar: { es: 'limpiar la salida', en: 'clear output', run: () => { out.innerHTML = ''; } },
};
// filtros de proyectos: "proyectos --tipo=hackaton", "proyectos hackaton", "ls ~/proyectos --tipo=cliente"
function filterCmd(arg = '') {
  const word = arg.split(/\s+/).find((w) => normType(w));
  if (!word && /--tipo=/.test(arg)) return print(`<span class="err">✗</span> ${lang === 'es' ? 'tipo no válido. Usa' : 'invalid type. Use'} ${['todos', 'cliente', 'academico', 'hackaton', 'personal', 'ia'].map((x) => cmdBtn(`proyectos --tipo=${x}`)).join(' ')}`);
  const type = word ? normType(word) : 'todos';
  setFilter(type, { scroll: true });
  print(`<span class="ok">→</span> ls ~/proyectos --tipo=${type}`);
}
// experiencia: "git log", "git log --oneline", "git show <hash>"
function gitCmd(arg = '') {
  const [sub, ...rest] = arg.trim().split(/\s+/);
  if (sub === 'log') {
    const one = rest.includes('--oneline');
    setOneline(one);
    print(`<span class="ok">→</span> git log${one ? ' --oneline' : ''}`);
    return go('experiencia');
  }
  if (sub === 'show') {
    const job = rest[0] && showCommit(rest[0], { scroll: true });
    if (job) return print(`<span class="ok">→</span> git show <span class="h">${job.hash}</span>`);
    return print(`<span class="err">✗</span> ${lang === 'es' ? 'commit no encontrado. Prueba' : 'unknown commit. Try'} ${jobHashes().slice(0, 3).map((h) => cmdBtn(`git show ${h}`)).join(' ')}`);
  }
  if (sub === 'status') return print(`${lang === 'es' ? 'En la rama' : 'On branch'} <span class="c">main</span> · ${lang === 'es' ? 'disponible para nuevos proyectos' : 'open to new projects'} <span class="ok">✓</span>`);
  if (sub === 'blame') return print(`<span class="h">karla</span> ${lang === 'es' ? '— todo esto lo hice yo.' : '— I wrote all of this.'}`);
  if (sub === 'push' && rest.includes('--force')) return print(`<span class="err">✗</span> ${lang === 'es' ? 'aquí no se hace force push.' : 'no force pushes here.'}`);
  print(`${lang === 'es' ? 'uso' : 'usage'}: ${['git log', 'git log --oneline', `git show ${jobHashes()[0]}`, 'git status'].map(cmdBtn).join('  ')}`);
}
function certsCmd() {
  openInventory(null);
  print(`<span class="ok">→</span> inventory --wheel <span class="m"># ${lang === 'es' ? 'estudios = equipo · certificaciones = objetos' : 'education = gear · certifications = items'}</span>`);
}
/* `inventory [objeto]`, `equip <objeto>`: abre la ficha de ese objeto */
function inventoryCmd(arg = '') {
  const id = arg.replace(/--\S+(\s+\S+)?/g, '').trim().toLowerCase();
  if (!id) return certsCmd();
  if (openInventory(id)) return print(`<span class="ok">→</span> inventory --ver ${esc(id)}`);
  print(`<span class="err">✗</span> ${lang === 'es' ? 'no tengo ese objeto. Prueba:' : 'no such item. Try:'} ${ITEM_IDS.slice(3, 7).map((i) => cmdBtn(`inventory ${i}`)).join('  ')}`);
}
let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), 2800);
}
SECTIONS.forEach((s) => (COMMANDS[s.id] = { es: `ir a ${s.es}`, en: `go to ${s.en}`, run: () => { print(`<span class="ok">→</span> cd ~/${s.id}`); go(s.id); } }));
COMMANDS.writeups.run = (arg = '') => {
  const dir = arg.split(/\s+/)[0].replace(/\/$/, '');
  if (dir && setWuDir(dir)) print(`<span class="ok">→</span> lf ~/writeups/${dir}/`);
  else print('<span class="ok">→</span> cd ~/writeups');
  go('writeups');
};
COMMANDS.stack.run = (arg = '') => {
  if (!arg) { print('<span class="ok">→</span> cd ~/stack'); return go('stack'); }
  const cat = normCat(arg.split(/\s+/)[0]);
  if (!cat) return print(`<span class="err">✗</span> ${lang === 'es' ? 'área no válida. Usa' : 'invalid area. Use'} ${['web', 'backend', 'devops', 'seguridad', 'herramientas'].map((c) => cmdBtn(`stack ${c}`)).join(' ')}`);
  setCat(cat, { scroll: true });
  print(`<span class="ok">→</span> cat stack.yml | yq '.${cat}'`);
};
COMMANDS.proyectos.run = (arg = '') => (arg ? filterCmd(arg) : (print('<span class="ok">→</span> cd ~/proyectos'), go('proyectos')));

function run(raw) {
  const line = raw.trim().replace(/^\//, '');
  if (!line) return;
  print(esc(line), 'cmd');
  const [head, ...rest] = line.split(/\s+/);
  const arg = rest.join(' ');
  const name = ALIAS[head.toLowerCase()] ?? head.toLowerCase();
  if (COMMANDS[name]) return COMMANDS[name].run(arg);
  if (name === 'cd') { const id = ALIAS[arg] ?? arg.replace(/^~\//, '').replace(/\/$/, ''); return COMMANDS[id] ? COMMANDS[id].run() : (arg === '~' || !arg ? go('inicio') : print(`<span class="err">✗</span> cd: ${esc(arg)}: ${lang === 'es' ? 'no existe ese directorio' : 'no such directory'}`)); }
  if (name === 'git') return gitCmd(arg);
  if (['mail', 'mutt', 'neomutt', 'curl', 'http'].includes(name)) { print('<span class="ok">→</span> curl -X POST https://karlapocasangre.dev/api/contacto'); closeWK(); return focusMail(); }
  if (name === 'ssh') {
    const l = LINKS.find((x) => x.host === arg.trim().toLowerCase());
    if (!l) return print(`${lang === 'es' ? 'uso' : 'usage'}: ${LINKS.map((x) => cmdBtn(`ssh ${x.host}`)).join(' ')}`);
    print(`<span class="ok">→</span> ${lang === 'es' ? 'conectando con' : 'connecting to'} ${esc(l.show)}…`);
    if (l.file) return openCV();
    return window.open(l.url, l.url.startsWith('http') ? '_blank' : '_self', 'noopener');
  }
  if (name === 'cursor' || name === 'puntero') {
    const want = arg.trim().toLowerCase().replace(/^--/, '');
    const all = [...CURSORS, 'nativo'];
    if (want && !all.includes(want) && want !== 'random' && want !== 'azar') return print(`${lang === 'es' ? 'opciones' : 'options'}: ${[...all, 'random'].map((k) => cmdBtn(`cursor ${k}`)).join(' ')}`);
    if (want) pointer.set(want === 'azar' ? 'random' : want);
    const note = !pointer.active ? (lang === 'es' ? ' (inactivo: sin ratón o con movimiento apagado)' : ' (inactive: no mouse or motion off)') : '';
    return print(`<span class="ok">●</span> ${lang === 'es' ? 'puntero' : 'pointer'}: <span class="h">${pointer.kind}</span>${note} · ${cmdBtn('cursor random')}`);
  }
  if (name === 'footer' || name === 'pie') {
    const want = arg.trim().toLowerCase().replace(/^--/, '');
    if (want && !FOOTERS.includes(want) && want !== 'random' && want !== 'azar') return print(`${lang === 'es' ? 'opciones' : 'options'}: ${[...FOOTERS, 'random'].map((k) => cmdBtn(`footer ${k}`)).join(' ')}`);
    if (want) { setFooterScene(want === 'azar' ? 'random' : want); go('footer'); }
    return print(`<span class="ok">●</span> footer: <span class="h">${footerScene()}</span> <span class="m"># ${lang === 'es' ? 'una al azar en cada visita' : 'a random one on each visit'}</span> · ${cmdBtn('footer random')}`);
  }
  if (name === 'enhance') {
    const r = enhancePhoto();
    print(`<span class="ok">→</span> enhance ${r === 'full' ? (lang === 'es' ? '· resolución completa' : '· full resolution') : `· ${r} px`} · ${cmdBtn('enhance')}`);
    return go('sobre-mi');
  }
  if (name === 'chafa' || name === 'feh' || name === 'convert') {
    const m = name === 'feh' || /--foto|--photo/.test(arg) ? 'foto' : (arg.match(/\b(tokyo|gameboy|gb|crt|fosforo|rgb|original)\b/) || [, 'tokyo'])[1];
    setPhotoMode(m);
    print(`<span class="ok">→</span> ${m === 'foto' ? 'feh retrato.jpg' : `convert retrato.jpg --paleta ${m}`} · ${cmdBtn('enhance')}`);
    return go('sobre-mi');
  }
  if (name === 'lf' || name === 'ranger') { print('<span class="ok">→</span> lf ~/writeups'); return go('writeups'); }
  if (name === 'less' || name === 'more') {
    const p = arg && openPost(arg.replace(/^~?\/?writeups\//, ''), { scroll: true });
    if (p) { openReader(p.slug); return print(`<span class="ok">→</span> less <span class="h">${p.slug}.md</span>`); }
    return print(`<span class="err">✗</span> less: ${arg ? `${esc(arg)}: ${lang === 'es' ? 'no existe' : 'no such file'}` : lang === 'es' ? 'falta el archivo' : 'missing file'}. ${lang === 'es' ? 'Prueba' : 'Try'} ${postSlugs().slice(0, 2).map((x) => cmdBtn(`less ${x.split('-')[0]}`)).join(' ')}`);
  }
  if (name === 'grep' && /(^|\s)-r|premio|award|beca/i.test(arg)) { print('<span class="ok">→</span> grep -rn "premio" ~/'); return go('premios'); }
  if (name === 'journalctl' || name === 'dmesg') { showAwardsLog(); print(`<span class="ok">→</span> journalctl -b ~/premios <span class="m"># ${lang === 'es' ? 'registro de arranque' : 'boot log'}</span>`); return go('premios'); }
  if (name === 'plymouth' || name === 'reboot') { go('premios'); replayAwards(); return print(`<span class="ok">→</span> plymouth --show-splash <span class="m"># ${lang === 'es' ? 'arrancando de nuevo' : 'booting again'}</span>`); }
  if (name === 'fzf') {
    const term = arg.replace(/^(-q|--query)\s+/, '').replace(/^["']|["']$/g, '').trim();
    const n = setQuery(term, { scroll: true, all: true });
    focusStack();
    return print(term && !n ? `<span class="err">✗</span> fzf: ${lang === 'es' ? 'sin coincidencias para' : 'no matches for'} "${esc(term)}"` : `<span class="ok">→</span> fzf --preview${term ? ` -q "${esc(term)}"` : ''} <span class="m"># ${n}/${lang === 'es' ? 'tecnologías' : 'technologies'}</span>`);
  }
  if (name === 'grep') {
    const term = arg.replace(/^-i\s+/, '').replace(/^["']|["']$/g, '').trim();
    if (!term) return print(`${lang === 'es' ? 'uso' : 'usage'}: ${cmdBtn('grep docker')}`);
    const n = setQuery(term, { scroll: true, all: true });
    return print(n ? `<span class="ok">→</span> ${n} ${lang === 'es' ? 'coincidencia(s) en' : 'match(es) in'} ~/stack` : `<span class="err">✗</span> grep: ${lang === 'es' ? 'sin coincidencias para' : 'no matches for'} "${esc(term)}"`);
  }
  if (name === 'cat' && /formacion|formación/.test(arg)) return certsCmd();
  if (name === 'inventory' || name === 'inventario' || name === 'equip') return inventoryCmd(arg);
  if (name === 'cat' && /stack/.test(arg)) { setCat('todo'); setQuery(''); print('<span class="ok">→</span> cat stack.yml'); return go('stack'); }
  if (name === 'echo') return print(esc(arg));
  if (name === 'sudo') return print(`<span class="err">✗ ${lang === 'es' ? 'permiso denegado.' : 'permission denied.'}</span> ${lang === 'es' ? 'Tux te está mirando.' : 'Tux is watching you.'}`);
  if (name === 'rm') return print(`<span class="err">✗</span> ${lang === 'es' ? 'buen intento.' : 'nice try.'}`);
  if (name === 'exit' || name === 'logout') {
    print(`${lang === 'es' ? 'cerrando sesión… (aunque nunca te vas del todo)' : 'logging out… (though you never really leave)'}`);
    go('footer');
    return setTimeout(() => playBye(), motionOn() ? 700 : 0);
  }
  if (name === 'cowsay') { const m = esc(arg || 'Tux > *'); return print(`<pre> ${'_'.repeat(m.length + 2)}\n< ${m} >\n ${'-'.repeat(m.length + 2)}\n   \\\n    \\   <span class="c">.--.</span>\n        <span class="c">|o_o |</span>\n        <span class="c">|:_/ |</span></pre>`); }
  if (name === 'vim' || name === 'nvim') return print(`<span class="h">:q!</span> ${lang === 'es' ? '— ya estás dentro.' : '— you are already in.'}`);
  print(`<span class="err">✗</span> bash: ${esc(head)}: ${lang === 'es' ? 'comando no encontrado. Prueba' : 'command not found. Try'} ${cmdBtn('ayuda')}`);
}

// autocompletado
const sug = $('#suggest');
let sugIdx = -1;
function suggest() {
  const v = input.value.trim().replace(/^\//, '').toLowerCase();
  const list = Object.keys(COMMANDS).filter((k) => !v || k.startsWith(v)).slice(0, 7);
  if (!input.value.length || !list.length || (list.length === 1 && list[0] === v)) { sug.hidden = true; sugIdx = -1; return; }
  sugIdx = -1;
  sug.innerHTML = list.map((k) => `<li role="option" data-cmd="${k}">${k}<span>${COMMANDS[k][lang]}</span></li>`).join('');
  sug.hidden = false;
}
input.addEventListener('input', suggest);
input.addEventListener('keydown', (e) => {
  const items = $$('li', sug);
  if (!sug.hidden && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
    e.preventDefault();
    sugIdx = (sugIdx + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
    items.forEach((li, i) => li.setAttribute('aria-selected', String(i === sugIdx)));
  } else if (!sug.hidden && e.key === 'Tab' && items.length) {
    e.preventDefault();
    input.value = items[Math.max(0, sugIdx)].dataset.cmd;
    sug.hidden = true;
  } else if (e.key === 'Enter' && !sug.hidden && sugIdx >= 0) {
    input.value = items[sugIdx].dataset.cmd;
  } else if (e.key === 'Escape') {
    sug.hidden = true;
    input.blur();
  }
});
sug.addEventListener('mousedown', (e) => {
  const li = e.target.closest('li');
  if (!li) return;
  e.preventDefault();
  sug.hidden = true;
  input.value = '';
  run(li.dataset.cmd);
});
$('#promptForm').addEventListener('submit', (e) => {
  e.preventDefault();
  sug.hidden = true;
  const v = input.value;
  input.value = '';
  run(v);
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-cmd]');
  if (b && !b.closest('#suggest')) run(b.dataset.cmd);
});
function focusPrompt() { closeWK(); input.focus({ preventScroll: true }); $('#win').scrollIntoView({ block: 'nearest', behavior: motionOn() ? 'smooth' : 'auto' }); }
input.addEventListener('focus', () => { $('#mode').textContent = 'INSERT'; $('#mode').classList.add('insert'); });
input.addEventListener('blur', () => { $('#mode').textContent = 'NORMAL'; $('#mode').classList.remove('insert'); setTimeout(() => (sug.hidden = true), 120); });

/* ─────────────────────────── botones de la ventana ─────────────────────────── */
$('.tx-titlebar').addEventListener('click', (e) => {
  const b = e.target.closest('[data-win]');
  if (!b) return;
  const win = $('#win');
  if (b.dataset.win === 'min') { win.classList.toggle('is-min'); win.classList.remove('is-max'); }
  if (b.dataset.win === 'max') { win.classList.remove('is-min'); $('.hero-grid').classList.toggle('is-max'); dispatchEvent(new Event('resize')); }
  if (b.dataset.win === 'close') { win.classList.remove('is-min'); print(`<span class="h">tux</span>: ${lang === 'es' ? '¿cerrar la terminal? escribe' : 'close the terminal? type'} ${cmdBtn('exit')}`); }
});

/* ─────────────────────────── teclado global ─────────────────────────── */
let lastG = 0;
addEventListener('keydown', (e) => {
  const typing = e.target.closest?.('input, textarea, [contenteditable]');
  if (e.key === 'Escape') { if (!$('#boot').hidden) return endBoot(); closeWK(); return; }
  if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
  const wkOpen = !$('#wkBackdrop').hidden;
  const k = e.key;
  if (k === '?' || (k === ' ' && !e.target.closest('button, a'))) { e.preventDefault(); return wkOpen ? closeWK() : openWK(); }
  if (k === '/') { e.preventDefault(); return focusPrompt(); }
  const sec = SECTIONS.find((s) => s.key === k);
  if (sec) return go(sec.id);
  if (/^[1-8]$/.test(k)) return go(SECTIONS[+k - 1].id);
  if (k === 'd') return openCV();
  if (k === 't') return toggleTheme();
  if (k === 'l') return toggleLang();
  if (k === 'm') return toggleMotion();
  if (k === 'g') { if (performance.now() - lastG < 500) go('inicio'); lastG = performance.now(); }
  if (k === 'G') go(SECTIONS.at(-1).id);
});

/* ─────────────────────────── reloj ─────────────────────────── */
function tick() {
  $('#clock').textContent = new Intl.DateTimeFormat('es-SV', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/El_Salvador' }).format(new Date());
  $('#clockDate').textContent = new Intl.DateTimeFormat(lang === 'es' ? 'es' : 'en', { day: '2-digit', month: 'short', timeZone: 'America/El_Salvador' }).format(new Date()).replace('.', '');
}
tick();
setInterval(tick, 15000);

/* ─────────────────────────── arranque ─────────────────────────── */
let bootTimer;
function endBoot() {
  clearTimeout(bootTimer);
  const b = $('#boot');
  if (b.hidden) return;
  b.classList.add('out');
  setTimeout(() => { b.hidden = true; b.classList.remove('out'); }, 350);
  try { sessionStorage.setItem('kp-booted', '1'); } catch {}
  decrypt($('#asciiName'), NAME);
}
function boot() {
  let seen = false;
  try { seen = sessionStorage.getItem('kp-booted') === '1'; } catch {}
  if (seen || !motionOn()) { decrypt($('#asciiName'), NAME); return; }
  const lines = [
    '<span class="tux">tux-boot</span> 1.0 · karlapocasangre@portafolio',
    '[ <span class="ok">OK</span> ] Montando /proyectos',
    '[ <span class="ok">OK</span> ] Cargando tema tokyonight-moon',
    '[ <span class="ok">OK</span> ] Iniciando tux.service',
    '[ <span class="ok">OK</span> ] Abriendo terminal…',
  ];
  const b = $('#boot');
  b.hidden = false;
  let i = 0;
  const step = () => {
    $('#bootLog').innerHTML = lines.slice(0, ++i).join('\n');
    bootTimer = setTimeout(i < lines.length ? step : endBoot, i < lines.length ? 230 : 380);
  };
  step();
}
$('#bootSkip').addEventListener('click', endBoot);

/* ─────────────────────────── letras que esquivan y puntero aleatorio ─────────────────────────── */
const hero = $('.hero');
hero.addEventListener('pointermove', (e) => dodge(e.clientX, e.clientY));
hero.addEventListener('pointerleave', () => chars.forEach((c) => (c.style.transform = '')));
const pointer = mountCursor({ motionOn });

/* ─────────────────────────── Tux: mini, fallback y 3D ─────────────────────────── */
drawSprite($('#tuxMini'), AWAKE);
drawSprite($('#tuxFallback'), AWAKE);
function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}
if (hasWebGL()) {
  import('./tux3d.js').then((m) => m.mountTux({ canvas: $('#tux3d'), stage: $('#stage'), motionOn, t }))
    .catch((err) => { console.warn('Tux 3D no disponible:', err); $('#stage').classList.add('no-3d'); });
} else {
  $('#stage').classList.add('no-3d');
}

/* ─────────────────────────── inicio ─────────────────────────── */
applyLang();
updatePct();
boot();
addEventListener('load', () => { $('#loadMs').textContent = Math.round(performance.now()); });
