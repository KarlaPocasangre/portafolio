// Íconos pixel art 16×16 de la rueda: uno por objeto, con contorno, luz arriba y sombra abajo.
// Las formas se dibujan con el canvas de logos.js; luego cada píxel se sombrea según sus vecinos.
import { raster } from './logos.js';

const N = 16;
const poly = (...pts) => (c) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
const circ = (x, y, r) => (c) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
const ring = (x, y, r1, r2) => (c) => { c.beginPath(); c.arc(x, y, r1, 0, Math.PI * 2); c.arc(x, y, r2, 0, Math.PI * 2, true); c.fill('evenodd'); };
const rect = (x, y, w, h) => (c) => c.fillRect(x, y, w, h);
const rrect = (x, y, w, h, r) => (c) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const rot = (cx, cy, deg, f) => (c) => { c.save(); c.translate(cx, cy); c.rotate((deg * Math.PI) / 180); c.translate(-cx, -cy); f(c); c.restore(); };
const all = (...fs) => (c) => fs.forEach((f) => f(c));
const L = (tone, draw) => ({ color: tone, draw });
const ERASE = '_';

// tonos: a = color del objeto · y = oro · w = metal claro · p = pergamino · d = detalle oscuro · g = vidrio
const SHAPES = {
  'ingenieria-sistemas': [ // birrete
    L('d', poly([4.2, 8.2], [11.8, 8.2], [11.8, 12], [8, 13.6], [4.2, 12])),
    L('a', poly([8, 2.6], [15.2, 6.4], [8, 10.2], [0.8, 6.4])),
    L('y', all(rect(12.6, 6.4, 1.2, 5.2), rrect(12, 11.2, 2.4, 2.6, .6))),
    L('y', circ(8, 6.4, 1)),
  ],
  'tecnico-ciberseguridad': [ // escudo con cerradura
    L('a', poly([8, 1.4], [14, 3.6], [13.4, 9.4], [8, 14.6], [2.6, 9.4], [2, 3.6])),
    L('y', poly([8, 3.4], [12, 4.9], [11.6, 9], [8, 12.6], [4.4, 9], [4, 4.9])),
    L('d', all(circ(8, 6.9, 1.6), poly([7.2, 7.6], [8.8, 7.6], [9.3, 10.6], [6.7, 10.6]))),
  ],
  'diplomado-fullstack': [ // pergamino con sello
    L('p', rect(3, 3, 10.4, 10)),
    L('ps', all(rrect(1.6, 1.8, 12.8, 2.4, 1.2), rrect(1.6, 12, 12.8, 2.4, 1.2))),
    L('d', all(rect(4.6, 5.6, 6.4, .9), rect(4.6, 7.6, 4.4, .9))),
    L('a', circ(10.6, 10.2, 2.2)),
    L('a', poly([9.4, 11.8], [10.4, 11.8], [9.8, 14.6], [8.8, 14])),
  ],
  'aws-ccp': [ // nube con rayo
    L('a', all(circ(4.6, 9.6, 3), circ(8.6, 7, 4.4), circ(12, 9.4, 3), rrect(1.8, 9, 13, 4.4, 2))),
    L('w', all(rect(6.4, 4.6, 2, 1), rect(5.6, 5.6, 1, 1.4))),
  ],
  secplus: [ // escudo con cruz
    L('a', poly([8, 1.4], [14, 3.6], [13.4, 9.4], [8, 14.6], [2.6, 9.4], [2, 3.6])),
    L('w', all(rect(7, 4.4, 2, 7.2), rect(4.4, 7, 7.2, 2))),
  ],
  ejpt: [ // daga
    L('w', rot(8, 8, 45, poly([7.1, .6], [8.9, .6], [8.9, 10], [8, 11.4], [7.1, 10]))),
    L('y', rot(8, 8, 45, rrect(4.4, 9.6, 7.2, 1.8, .6))),
    L('a', rot(8, 8, 45, rect(7.2, 11.4, 1.6, 3.2))),
    L('y', rot(8, 8, 45, circ(8, 15, 1.1))),
  ],
  cka: [ // timón
    L('y', all(...[0, 45, 90, 135].map((d) => rot(8, 8, d, rrect(7, .4, 2, 15.2, 1))))),
    L('a', ring(8, 8, 6, 3.6)),
    L('a', circ(8, 8, 2.2)),
    L('d', circ(8, 8, .9)),
  ],
  itil: [ // engranaje
    L('a', all(circ(8, 8, 5.2), ...[0, 45, 90, 135].map((d) => rot(8, 8, d, rect(6.6, .8, 2.8, 14.4))))),
    L(ERASE, circ(8, 8, 1.9)),
  ],
  'google-cyber': [ // lupa
    L('d', rot(10.6, 10.6, 45, rrect(9.6, 9.4, 2.4, 6.4, .8))),
    L('g', circ(6.6, 6.6, 3.6)),
    L('a', ring(6.6, 6.6, 5.2, 3.6)),
  ],
  'ccna-itn': [ // router con antenas
    L('d', all(rot(4.6, 7, -12, rect(4, 1.4, 1.2, 6)), rot(11.4, 7, 12, rect(10.8, 1.4, 1.2, 6)))),
    L('a', rrect(1.4, 7.4, 13.2, 6, 1.4)),
    L('g', all(rect(3.6, 10, 1.2, 1.2), rect(6, 10, 1.2, 1.2))),
    L('y', rect(8.4, 10, 1.2, 1.2)),
    L('d', rect(10.8, 10, 2, 1.2)),
  ],
  scrum: [ // portapapeles
    L('a', rrect(2.6, 2.2, 10.8, 12.8, 1.2)),
    L('p', rect(4.2, 4.4, 7.6, 9.2)),
    L('y', rrect(5.6, 1.2, 4.8, 2.6, .8)),
    L('d', all(rect(7.4, 6, 3.4, .9), rect(7.4, 8.4, 3.4, .9), rect(7.4, 10.8, 2.4, .9))),
    L('g', all(rect(5.2, 5.8, 1.4, 1.3), rect(5.2, 8.2, 1.4, 1.3), rect(5.2, 10.6, 1.4, 1.3))),
  ],
};

// color base por objeto (todo viene del tema)
const HUE = {
  'ingenieria-sistemas': 'var(--magenta)', 'tecnico-ciberseguridad': 'var(--orange)', 'diplomado-fullstack': 'var(--red)',
  'aws-ccp': 'var(--blue)', secplus: 'var(--green)', ejpt: 'var(--red)', cka: 'var(--blue)',
  itil: 'var(--yellow)', 'google-cyber': 'var(--teal)', 'ccna-itn': 'var(--cyan)', scrum: 'var(--orange)',
};
const mix = (c, pct, to) => `color-mix(in srgb, ${c} ${pct}%, ${to})`;
const TONES = {
  a: (c) => [mix(c, 55, '#fff'), c, mix(c, 55, '#000')],
  y: () => ['#fff2b8', '#ffc777', '#c27a2c'],
  w: () => ['#ffffff', '#d7def5', '#8a93b8'],
  p: () => ['#fbf1d2', '#ead7a4', '#b99a5c'],
  ps: () => ['#f3e2b0', '#cdb27a', '#8f7444'],
  d: (c) => [mix(c, 45, '#222'), mix(c, 30, '#151622'), mix(c, 20, '#0b0c12')],
  g: () => ['#e8fbff', '#a6ecff', '#6ab8d6'],
};
const OUT = '#13141d';

function grid(id) {
  const g = raster(SHAPES[id]);
  const out = Array.from({ length: N }, () => Array(N).fill(null));
  const tone = (x, y) => (g[y]?.[x] && g[y][x] !== ERASE ? g[y][x] : null);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const t = tone(x, y);
    if (!t) continue;
    // luz desde arriba a la izquierda: borde superior/izq claro, inferior/der oscuro
    const up = tone(x, y - 1) === t, lf = tone(x - 1, y) === t, dn = tone(x, y + 1) === t, rt = tone(x + 1, y) === t;
    out[y][x] = [t, !up || !lf ? 0 : !dn || !rt ? 2 : 1];
  }
  // contorno exterior de 1 px
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (out[y][x]) continue;
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => out[y + dy]?.[x + dx] && out[y + dy][x + dx] !== 'o')) out[y][x] = 'o';
  }
  return out;
}

const CACHE = new Map();
/** SVG del ícono; `dim` lo pasa a gris (certificación en curso). */
// estudios y certificaciones reales → dibujo existente que mejor los representa
const ALIAS = {
  'tsu-ciberseguridad': 'ingenieria-sistemas', 'irsi-ciberseguridad': 'diplomado-fullstack', 'bachillerato-software': 'ingenieria-sistemas',
  'cisco-defensa-red': 'secplus', 'cisco-amenazas': 'google-cyber', 'cisco-terminales': 'tecnico-ciberseguridad', 'cisco-intro-ciber': 'secplus',
  'aws-nube': 'aws-ccp', 'ai-for-impact': 'cka', 'gobernanza-digital': 'scrum', 'java-insaforp': 'diplomado-fullstack', 'platzi-linux': 'ccna-itn',
};
export function pxIcon(id, { dim = false } = {}) {
  id = ALIAS[id] ?? id;
  const key = id + dim;
  if (CACHE.has(key)) return CACHE.get(key);
  if (!SHAPES[id]) return '';
  const c = dim ? 'var(--comment)' : HUE[id];
  const g = grid(id);
  let rects = '';
  g.forEach((row, y) => {
    let x = 0;
    while (x < N) {
      const v = row[x];
      if (!v) { x++; continue; }
      const fill = v === 'o' ? OUT : (dim && v[0] !== 'a' ? TONES.w() : TONES[v[0]](c))[v[1]];
      let x2 = x + 1;
      while (x2 < N && JSON.stringify(row[x2]) === JSON.stringify(v)) x2++;
      rects += `<rect x="${x}" y="${y}" width="${x2 - x}" height="1" style="fill:${dim && v !== 'o' ? mix(fill, 35, 'var(--comment)') : fill}"/>`;
      x = x2;
    }
  });
  const svg = `<svg class="px-ico" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
  CACHE.set(key, svg);
  return svg;
}
