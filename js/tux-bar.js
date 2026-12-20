// Barra de carga de terminal con Tux caminando sobre la punta del relleno (spinner braille + bloques con octavos).
// La usa Formación (carga de certificaciones). Se anima una vez por visita al entrar en pantalla y solo con animaciones activadas.
import { tuxSvg, pose } from './tux-poses.js';

const SPIN = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';
const EIGHTHS = ' ▏▎▍▌▋▊▉';
const played = new Set(); // claves ya animadas en esta visita
const cells = () => (matchMedia('(max-width: 420px)').matches ? 12 : matchMedia('(max-width: 560px)').matches ? 16 : 22);

function bar(p, total, frame, done = false) {
  const n = cells();
  const x = Math.min(1, Math.max(0, p)) * n;
  const full = Math.floor(x);
  const k = full < n ? Math.floor((x - full) * 8) : 0;
  const fill = '█'.repeat(full) + (k ? EIGHTHS[k] : '');
  const empty = '░'.repeat(n - full - (k ? 1 : 0));
  const pct = String(Math.round(p * 100)).padStart(3, '\u00a0');
  return `<span class="ld-s${done ? ' ok' : ''}">${done ? '✓' : SPIN[frame % SPIN.length]}</span> [<span class="ld-f">${fill}</span><span class="ld-e">${empty}</span>] <span class="ld-n">${Math.round(p * total)}/${total}</span> <span class="ld-p">${pct}%</span>`;
}

export const tuxBarHtml = (label, total) => `<div class="txb">${tuxSvg('txb-tux')}<p class="txb-load" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${total}" aria-label="${label}"></p></div>`;

// host: el .txb ya pintado. key: para animar una sola vez por visita aunque la sección se vuelva a montar (cambio de idioma).
export function mountTuxBar(host, { total, key, motionOn, step = 160 }) {
  const load = host.querySelector('.txb-load'), tux = host.querySelector('.txb-tux');
  let timers = [];
  const stop = () => { timers.forEach((x) => clearInterval(x)); timers = []; };
  const place = () => {
    if (!host.isConnected) return;
    const f = load.querySelector('.ld-f'), r = host.getBoundingClientRect();
    const x = f && f.textContent ? f.getBoundingClientRect().right - r.left : (load.querySelector('.ld-e')?.getBoundingClientRect().left ?? r.left) - r.left;
    tux.style.left = `${Math.max(0, x - tux.getBoundingClientRect().width / 2)}px`;
  };
  const finish = () => { stop(); load.innerHTML = bar(1, total, 0, true); load.setAttribute('aria-valuenow', total); pose(tux, 'front'); place(); };
  const play = () => {
    stop();
    let shown = 0, frame = 0, n = 0, s = 0;
    load.setAttribute('aria-valuenow', 0);
    timers.push(setInterval(() => pose(tux, (s = 1 - s) ? 'r1' : 'r0'), 170));
    timers.push(setInterval(() => { if (n < total) load.setAttribute('aria-valuenow', ++n); }, step));
    timers.push(setInterval(() => {
      if (!host.isConnected) return stop();
      frame++;
      shown += Math.min(0.05, Math.max(0, n / total - shown));
      load.innerHTML = bar(shown, total, frame);
      place();
      if (n >= total && shown >= 1) { finish(); pose(tux, 'yay'); setTimeout(() => host.isConnected && pose(tux, 'front'), 1300); }
    }, 45));
  };

  const willAuto = !played.has(key) && motionOn() && 'IntersectionObserver' in window;
  if (willAuto) { load.innerHTML = bar(0, total, 0); load.setAttribute('aria-valuenow', 0); pose(tux, 'r0'); requestAnimationFrame(place); }
  else finish();
  if ('ResizeObserver' in window) new ResizeObserver(() => { if (!timers.length) load.innerHTML = bar(1, total, 0, true); place(); }).observe(host);
  if (willAuto) {
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      io.disconnect();
      if (played.has(key)) return finish();
      played.add(key);
      motionOn() ? play() : finish();
    }, { threshold: 0.6 });
    io.observe(host);
  }
  return { play, finish };
}
