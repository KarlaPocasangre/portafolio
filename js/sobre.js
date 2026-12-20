import { PHOTO, ABOUT } from './data/sobre-data.js';

let ctx = null; // { lang, motionOn, cvUrl, go }

/* ── visor «enhance»: la foto como pixel art que gana resolución ── */
const LEVELS = [6, 10, 16, 26, 42, 68, 110, 0]; // columnas; 0 = foto completa
const DEFAULT = LEVELS.length - 1; // resolución máxima (se llega paso a paso en la intro)
const PAL = {
  tokyo: ['#1b1d2b', '#2f334d', '#444a73', '#636da6', '#82aaff', '#86e1fc', '#c8d3f5'],
  gameboy: ['#0f380f', '#306230', '#8bac0f', '#9bbc0f'],
  fosforo: ['#04140a', '#0e4d24', '#1fa64a', '#5dff8f'],
  original: null,
};
const PAL_KEYS = { tokyo: 'tokyo', gameboy: 'gb', fosforo: 'crt', original: 'rgb' };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.5);
let lvl = DEFAULT, pal = 'tokyo', log = [], introDone = false;
let img = null, cv = null, box = null;

const L = {
  es: {
    title: 'Sobre mí', alt: 'Retrato de Karla Pocasangre sentada en un sofá, con lentes y camiseta rosada, en pixel art.',
    pal: 'Paleta', res: 'resolución', enhance: 'enhance',
    hint: 'pulsa «enhance» o arrastra la barra para cambiar la resolución; arriba, la paleta',
    full: 'resolución completa. ya no hay más píxeles que inventar', palLog: (p, n) => `paleta: ${p}${n ? ` (${n} colores, dither bayer 4×4)` : ' (color real)'}`,
    uptime: (y) => `programando desde ${y} · uptime ${new Date().getFullYear() - y} años`, cv: 'Descargar CV', write: 'Escríbeme',
  },
  en: {
    title: 'About me', alt: 'Pixel-art portrait of Karla Pocasangre sitting on a sofa, wearing glasses and a pink t-shirt.',
    pal: 'Palette', res: 'resolution', enhance: 'enhance',
    hint: 'press «enhance» or drag the slider to change the resolution; palette up top',
    full: 'full resolution. no more pixels left to invent', palLog: (p, n) => `palette: ${p}${n ? ` (${n} colours, 4×4 bayer dither)` : ' (true colour)'}`,
    uptime: (y) => `coding since ${y} · uptime ${new Date().getFullYear() - y} years`, cv: 'Download CV', write: 'Write to me',
  },
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const size = (n) => (LEVELS[n] ? `${LEVELS[n]}x${Math.round(LEVELS[n] * PHOTO.crop.h / PHOTO.crop.w)}` : '100%');

export function mountAbout(section, { lang, motionOn, cvUrl, cvFile, go }) {
  ctx = { lang, motionOn, cvUrl, go };
  const t = L[lang];
  const a = ABOUT[lang];
  if (!log.length) log = [`$ convert retrato.jpg -scale ${size(lvl)} -dither ordered`];
  section.className = 'abt';
  section.innerHTML = `<div class="abt-in">
    <header class="tx-sec-head">
      <span class="tx-eyebrow"><span class="num">06 ──</span> ~/${lang === 'en' ? 'about' : 'sobre-mi'}</span>
      <h2 class="tx-h2" id="h-sobre-mi">${t.title}</h2>
    </header>
    <div class="abt-body">
      <figure class="abt-photo">
        <div class="abt-win">
          <div class="abt-bar"><span class="dot r"></span><span class="dot y"></span><span class="dot g"></span><span class="abt-file">retrato.jpg</span>
            <div class="abt-seg tm-tabs tm-sm" role="group" aria-label="${t.pal}">${Object.entries(PAL_KEYS).map(([k, v]) => `<button type="button" data-pal="${k}" aria-pressed="${k === pal}">${v}</button>`).join('')}</div>
          </div>
          <div class="abt-stage" id="abtStage">
            <canvas id="abtCanvas" role="img" aria-label="${t.alt}"></canvas>
            <span class="abt-sweep" aria-hidden="true"></span>
          </div>
          <div class="abt-ctl">
            <label class="abt-res">${t.res} <input type="range" id="abtRes" min="0" max="${LEVELS.length - 1}" step="1" value="${lvl}"></label>
            <button type="button" class="abt-go" id="abtGo"><span class="tx-comment">$</span> ${t.enhance}</button>
          </div>
        </div>
      </figure>
      <div class="abt-txt">
        <p class="tx-cmd">finger karla</p>
        <h3>${esc(a.hello)}</h3>
        <p class="abt-p">${esc(a.bio[0])}</p>
        <div class="abt-conf">
          <div class="abt-conf-bar"><span class="dot r" aria-hidden="true"></span><span class="dot y" aria-hidden="true"></span><span class="dot g" aria-hidden="true"></span><span class="ttl">~/.config/karla.toml</span></div>
          <pre><span class="sec">[karla]</span>
${a.config.map(([k, v], _i, all) => `<span class="k">${k.padEnd(Math.max(...all.map(([x]) => x.length)) + 2)}</span><span class="eq">=</span> ${hlVal(v)}`).join('\n')}</pre>
        </div>
        <div class="abt-cta">
          <a class="tx-btn tx-btn--primary" href="#contacto" data-go="contacto"><svg class="tx-ico" aria-hidden="true"><use href="#i-mail"/></svg>${t.write} <span class="tx-key">c</span></a>
        </div>
      </div>
    </div>
  </div>`;

  section.querySelector('.abt-seg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-pal]');
    if (b) setMode(b.dataset.pal);
  });
  section.querySelector('#abtRes').addEventListener('input', (e) => { rampId++; setLevel(+e.target.value); });
  // paleta y barra de resolución plegadas hasta que la persona pulsa «$ enhance»
  section.querySelector('#abtGo').addEventListener('click', () => { section.querySelector('.abt-win').classList.add('is-open'); enhance(); });
  section.querySelector('[data-go]').addEventListener('click', (e) => { e.preventDefault(); ctx.go('contacto'); });
  initCanvas(section);
}

function hlVal(v) {
  // colorea strings y arreglos estilo TOML
  return esc(v).replace(/&quot;([^&]*)&quot;/g, '<span class="s">"$1"</span>').replace(/([[\]])/g, '<span class="br">$1</span>');
}

/* comandos: tokyo | gameboy | fosforo | original; «foto» = color real a resolución completa */
export function setMode(m) {
  if (m === 'foto' || m === 'feh') { pal = 'original'; setLevel(LEVELS.length - 1, true); syncPal(); return true; }
  if (m === 'ascii' || m === 'chafa') m = 'tokyo';
  if (m === 'mono' || m === 'gb') m = 'gameboy';
  if (m === 'crt') m = 'fosforo';
  if (m === 'rgb') m = 'original';
  if (!(m in PAL)) return false;
  pal = m;
  syncPal();
  say(L[ctx.lang].palLog(m, PAL[m]?.length));
  draw();
  return true;
}
function syncPal() {
  document.querySelectorAll('#sobre-mi .abt-seg button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pal === pal)));
}

/* un paso de «enhance»; al llegar al máximo vuelve a empezar */
export function enhance() {
  // ya en el máximo: repetir el enhance progresivo desde el nivel más bajo
  if (lvl >= LEVELS.length - 1 && ctx.motionOn()) { ramp(0, LEVELS.length - 1); return 'full'; }
  setLevel(lvl >= LEVELS.length - 1 ? 0 : lvl + 1, true);
  return LEVELS[lvl] || 'full';
}

function setLevel(n, logIt = false) {
  lvl = Math.max(0, Math.min(LEVELS.length - 1, n));
  const r = document.querySelector('#abtRes');
  if (r) r.value = lvl;
  if (box && ctx.motionOn()) { box.classList.remove('go'); void box.offsetWidth; box.classList.add('go'); }
  draw();
  if (logIt) say(LEVELS[lvl] ? `→ enhance: ${LEVELS[lvl]}×${Math.round(LEVELS[lvl] * PHOTO.crop.h / PHOTO.crop.w)} px` : `→ enhance: ${L[ctx.lang].full}`);
}

function say(s) {
  log.push(s);
  log = log.slice(-3);
  const el = document.querySelector('#abtLog');
  if (el) el.textContent = log.join('\n');
}

/* ───────── canvas ───────── */
function initCanvas(section) {
  box = section.querySelector('#abtStage');
  cv = section.querySelector('#abtCanvas');
  { const lg = section.querySelector('#abtLog'); if (lg) lg.textContent = log.join('\n'); }
  const ready = () => { draw(); playIntro(); };
  if (img?.complete && img.naturalWidth) ready();
  else {
    img = new Image();
    img.src = PHOTO.src;
    img.onload = ready;
  }
  new ResizeObserver(() => draw()).observe(box);
}

/** Sube de `from` a `to` nivel por nivel, cada paso un poco más lento. */
let rampId = 0;
function ramp(from, to, delay = 120) {
  const id = ++rampId;
  let k = from;
  setLevel(k);
  const step = () => { if (id !== rampId || ++k > to) return; setLevel(k, k === to); setTimeout(step, 70 + k * 18); };
  setTimeout(step, delay);
}

/* la primera vez que se ve: «enhance» progresivo desde el nivel más bajo hasta la resolución máxima */
function playIntro() {
  if (introDone || !ctx.motionOn()) { introDone = true; return; }
  const target = lvl;
  lvl = 0; draw();
  const r = document.querySelector('#abtRes'); if (r) r.value = 0;
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    introDone = true;
    ramp(0, target, 200);
  }, { threshold: 0.35 });
  io.observe(cv);
}

const lumOf = (d, i) => (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
const hex2rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };

function draw() {
  if (!cv || !img?.naturalWidth || !cv.isConnected) return;
  const { x, y, w: cw, h: ch } = PHOTO.crop;
  const W = box.clientWidth;
  if (!W) return;
  const H = Math.round(W * (ch / cw));
  const dpr = Math.min(devicePixelRatio, 2);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  cv.style.height = `${H}px`;
  const g = cv.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const P = PAL[pal]?.map(hex2rgb);
  const cols = LEVELS[lvl] || Math.round(W * (P ? 1 : dpr));
  const rows = Math.round(cols * ch / cw);
  const off = document.createElement('canvas');
  off.width = cols; off.height = rows;
  const o = off.getContext('2d', { willReadFrequently: true });
  o.drawImage(img, x, y, cw, ch, 0, 0, cols, rows);
  if (P) {
    const data = o.getImageData(0, 0, cols, rows), d = data.data;
    // contraste normalizado (percentiles 3 % y 97 %) y poco dither cuando hay pocos píxeles
    const ls = new Float32Array(cols * rows);
    for (let i = 0; i < ls.length; i++) ls[i] = lumOf(d, i * 4);
    const so = Float32Array.from(ls).sort(), lo = so[Math.floor(so.length * 0.03)], hi = so[Math.floor(so.length * 0.97)];
    const amp = cols < 26 ? 0.1 : 0.32;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const k = r * cols + c;
      const v = Math.min(1, Math.max(0, (ls[k] - lo) / (hi - lo || 1))) + BAYER[(r % 4) * 4 + (c % 4)] * amp;
      const q = P[Math.max(0, Math.min(P.length - 1, Math.round(v * (P.length - 1))))];
      d[k * 4] = q[0]; d[k * 4 + 1] = q[1]; d[k * 4 + 2] = q[2];
    }
    o.putImageData(data, 0, 0);
  }
  g.imageSmoothingEnabled = !LEVELS[lvl] && !P;
  g.drawImage(off, 0, 0, W, H);
}
