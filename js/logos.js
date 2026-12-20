// Logos simplificados dibujados a mano (formas propias, no los SVG oficiales) y pasados a una rejilla de 16×16.
// Cada logo es una lista de capas; cada capa pinta las celdas que cubre en más de ~45 %. La última capa gana.
import { AWAKE } from './sprite.js';

export const N = 16;
const SS = 8; // supermuestreo por celda

/* fuente de píxeles para letras */
const F35 = {
  T: ['111', '010', '010', '010', '010'],
  S: ['111', '100', '111', '001', '111'],
  A: ['010', '101', '111', '101', '101'],
  N: ['110', '101', '101', '101', '101'],
  O: ['111', '101', '101', '101', '111'],
  W: ['101', '101', '111', '111', '101'],
  M: ['101', '111', '111', '101', '101'],
  Z: ['111', '001', '010', '100', '111'],
  J: ['001', '001', '001', '101', '111'],
  E: ['111', '100', '110', '100', '111'],
  X: ['101', '101', '010', '101', '101'],
  Y: ['101', '101', '010', '010', '010'],
  Q: ['111', '101', '101', '111', '001'],
  L: ['100', '100', '100', '100', '111'],
};
const F57 = {
  G: ['.111.', '1...1', '1....', '1.111', '1...1', '1...1', '.111.'],
  O: ['.111.', '1...1', '1...1', '1...1', '1...1', '1...1', '.111.'],
  5: ['11111', '1....', '1111.', '....1', '....1', '1...1', '.111.'],
  3: ['1111.', '....1', '....1', '.111.', '....1', '....1', '1111.'],
};
const text = (font, str, x, y, color) => ({ color, px: [...str].flatMap((ch, k) => font[ch].flatMap((row, j) => [...row].map((c, i) => (c === '1' ? [x + k * (font[ch][0].length + 1) + i, y + j] : null)).filter(Boolean))) });
const sprite = (grid, map, dx = 0, dy = 0) => Object.entries(map).map(([ch, color]) => ({ color, px: grid.flatMap((row, y) => [...row].map((c, x) => (c === ch ? [x + dx, y + dy] : null)).filter(Boolean)) }));

const poly = (pts) => (c) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
const rrect = (x, y, w, h, r) => (c) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const circle = (x, y, r) => (c) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
const ring = (x, y, r, w) => (c) => { c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke(); };
const ellipse = (x, y, rx, ry, rot, w) => (c) => { c.lineWidth = w; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.stroke(); };
const line = (pts, w) => (c) => { c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
const ngon = (cx, cy, r, n, rot = -Math.PI / 2) => poly(Array.from({ length: n }, (_, i) => [cx + r * Math.cos(rot + (i * 2 * Math.PI) / n), cy + r * Math.sin(rot + (i * 2 * Math.PI) / n)]));
const dia = (cx, cy, rx, ry) => poly([[cx - rx, cy], [cx, cy - ry], [cx + rx, cy], [cx, cy + ry]]);
/** Monograma en pixel art, para logos que no se reconocen a 16×16. */
const badge = (bg, letters, fg = '#ffffff') => [{ color: bg, draw: rrect(0.5, 0.5, 15, 15, 3) }, text(F35, letters, 8 - (letters.length * 4 - 1) / 2 | 0, 6, fg)];
const all = (...fs) => (c) => fs.forEach((f) => f(c));

const LOGOS = {
  // ── añadidos con el stack real ──
  JavaScript: [
    { color: '#f7df1e', draw: rrect(0, 0, 16, 16, 2) },
    text(F35, 'JS', 8, 9, '#1b1b1f'),
  ],
  CSS: [
    { color: '#1572b6', draw: poly([[1, 0.5], [15, 0.5], [13.7, 14], [8, 15.8], [2.3, 14]]) },
    { color: '#33a9dc', draw: poly([[8, 1.5], [14, 1.5], [12.9, 13.3], [8, 14.8]]) },
    text(F57, '3', 6, 4, '#ffffff'),
  ],
  Express: [
    { color: '#3c4048', draw: rrect(0.5, 0.5, 15, 15, 3) },
    { outline: '#7a83b8' },
    text(F35, 'EX', 4, 6, '#e8eaf2'),
  ],
  Prisma: [
    { color: '#5a67d8', draw: poly([[7.2, 0.6], [14.6, 12.6], [4.6, 15.4], [1.2, 10.6]]) },
    { color: '#c3c8f5', draw: line([[7.2, 1.6], [5.4, 14.6]], 1.1) },
  ],
  MySQL: [
    { color: '#00758f', draw: rrect(0, 0, 16, 16, 2.5) },
    text(F35, 'MY', 4, 3, '#ffffff'),
    { color: '#f29111', draw: line([[2.5, 12], [6, 10.5], [9.5, 12], [13.5, 10.2]], 1.3) },
  ],
  'SQL Server': [
    { color: '#a91d22', draw: rrect(0, 0, 16, 16, 2.5) },
    text(F35, 'SQ', 4, 3, '#ffffff'),
    { color: '#ffffff', draw: all(line([[3, 11], [13, 11]], 1), line([[3, 13.4], [13, 13.4]], 1)) },
  ],
  Java: [
    { color: '#e76f00', draw: all(line([[5.4, 0.8], [6.8, 2.6], [5.4, 4.2], [6.6, 5.8]], 1.4), line([[9.4, 1.4], [10.6, 3], [9.4, 4.8]], 1.4)) },
    { color: '#5382a1', draw: all(rrect(2.5, 7, 9.5, 6.5, 2), ring(12.6, 9.6, 1.6, 1.1)) },
    { color: '#5382a1', draw: rrect(1.5, 14.2, 12.5, 1.3, 0.6) },
  ],
  Kotlin: [
    { color: '#7f52ff', draw: poly([[0.5, 0.5], [15.5, 0.5], [8, 8], [15.5, 15.5], [0.5, 15.5]]) },
    { color: '#e44857', draw: poly([[0.5, 0.5], [8.5, 0.5], [0.5, 8.5]]) },
  ],
  'Jetpack Compose': [
    { color: '#3ddc84', draw: ngon(8, 8, 7.8, 6) },
    { color: '#073042', draw: ngon(8, 8, 5, 6) },
    { color: '#4285f4', draw: ngon(8, 8, 2.6, 6) },
  ],
  Vercel: [
    { color: '#f2f3f8', draw: poly([[8, 1.5], [15.2, 14], [0.8, 14]]) },
    { outline: '#7a83b8' },
  ],
  'Defensa de redes': [
    { color: '#4fd6be', draw: poly([[8, 0.5], [14.5, 3], [13.8, 9.5], [8, 15.5], [2.2, 9.5], [1.5, 3]]) },
    { color: '#13312d', draw: all(line([[8, 4], [4.6, 10]], 1.2), line([[8, 4], [11.4, 10]], 1.2), line([[4.6, 10], [11.4, 10]], 1.2)) },
    { color: '#ffffff', draw: all(circle(8, 4, 1.7), circle(4.6, 10, 1.7), circle(11.4, 10, 1.7)) },
  ],
  'Gestión de riesgos': [
    { color: '#ffc777', draw: poly([[8, 0.8], [15.5, 14.8], [0.5, 14.8]]) },
    { color: '#2a2210', draw: all(rrect(7, 5, 2, 5.5, 0.8), rrect(7, 11.8, 2, 1.8, 0.8)) },
  ],
  'Análisis de vulnerabilidades': [
    { color: '#ff757f', draw: all(ring(6.5, 6.5, 4.6, 1.8), line([[10, 10], [14.6, 14.6]], 2.4)) },
    { color: '#c3e88d', draw: all(circle(6.5, 6.8, 1.9), line([[4, 4.6], [5.4, 5.6]], 0.7), line([[9, 4.6], [7.6, 5.6]], 0.7)) },
  ],
  'Packet Tracer': [
    { color: '#049fd9', draw: all(rrect(1, 7, 1.6, 4, 0.8), rrect(4.2, 4.5, 1.6, 9, 0.8), rrect(7.2, 2, 1.6, 14, 0.8), rrect(10.2, 4.5, 1.6, 9, 0.8), rrect(13.4, 7, 1.6, 4, 0.8)) },
  ],
  'Seguridad de terminales': [
    { color: '#82aaff', draw: all(rrect(0.5, 1.5, 15, 10, 1.5), rrect(6.5, 12, 3, 2, 0), rrect(4, 14, 8, 1.5, 0.6)) },
    { color: '#1e2030', draw: rrect(2, 3, 12, 7, 0.5) },
    { color: '#ffc777', draw: all(rrect(6, 6, 4, 3.4, 0.6), ring(8, 5.8, 1.4, 0.9)) },
  ],
  Vitest: [
    { color: '#729b1b', draw: poly([[0.5, 2], [4, 2], [8, 11], [12, 2], [15.5, 2], [8, 15.5]]) },
    { color: '#fcc72b', draw: poly([[9.4, 0.5], [5.2, 8.4], [8, 8.4], [6.6, 13.2], [11, 6], [8.2, 6]]) },
  ],
  Railway: [
    { color: '#853bce', draw: circle(8, 8, 7.6) },
    { color: '#f2ecff', draw: all(rrect(1.2, 5, 6.5, 1.4, 0.6), rrect(0.6, 7.4, 8, 1.4, 0.6), rrect(1.2, 9.8, 6.5, 1.4, 0.6)) },
    { color: '#f2ecff', draw: (c) => { c.lineWidth = 1.4; c.beginPath(); c.arc(8, 8, 4.4, -Math.PI / 2.2, Math.PI / 2.2); c.stroke(); } },
  ],
  Sentry: [
    { color: '#362d59', draw: rrect(0, 0, 16, 16, 3) },
    { outline: '#7a83b8' },
    { color: '#b794f6', draw: all(line([[2.6, 12.6], [8, 3.2], [13.4, 12.6], [10.6, 12.6]], 1.5), line([[5.2, 12.6], [8, 7.8], [10.6, 12.6]], 1.5)) },
  ],
  Playwright: [
    { color: '#d65348', draw: ellipse(5.6, 8.5, 4.4, 5.6, -0.3, 2.6) },
    { color: '#d65348', draw: circle(5.6, 8.5, 3.6) },
    { color: '#2ead33', draw: circle(10.4, 7.5, 5) },
    { color: '#1b1d2b', draw: all(circle(8.6, 6.4, 0.9), circle(12.2, 6.4, 0.9), line([[8.4, 9.6], [10.4, 10.8], [12.4, 9.6]], 0.9)) },
  ],
  TypeScript: [
    { color: '#3178c6', draw: rrect(0, 0, 16, 16, 2) },
    text(F35, 'TS', 8, 9, '#ffffff'),
  ],
  React: [
    { color: '#61dafb', draw: all(ellipse(8, 8, 7.3, 2.6, 0, 1.15), ellipse(8, 8, 7.3, 2.6, Math.PI / 3, 1.15), ellipse(8, 8, 7.3, 2.6, -Math.PI / 3, 1.15), circle(8, 8, 1.6)) },
  ],
  'Node.js': [
    { color: '#5fa04e', draw: ngon(8, 8, 8, 6, -Math.PI / 2) },
    { color: null, draw: ngon(8, 8, 5.2, 6, -Math.PI / 2) },
    { color: '#5fa04e', draw: ngon(8, 8, 2.6, 6, -Math.PI / 2) },
  ],
  Python: [
    { color: '#3776ab', draw: all(rrect(4, 0.5, 7.5, 7, 2), rrect(0.5, 4, 8, 6.5, 2)) },
    { color: '#ffd43b', draw: all(rrect(4.5, 8.5, 7.5, 7, 2), rrect(7.5, 5.5, 8, 6.5, 2)) },
    { color: '#3776ab', draw: rrect(4, 4, 4.5, 4, 0) },
    { color: null, px: [[4, 7], [11, 8]] },
    { color: '#ffffff', px: [[6, 2], [10, 13]] },
  ],
  Go: [
    { color: '#00add8', px: [[0, 6], [1, 6], [2, 6], [1, 8], [2, 8], [3, 8], [0, 10], [1, 10], [2, 10]] },
    text(F57, 'GO', 4, 5, '#00add8'),
  ],
  Docker: [
    { color: '#2496ed', draw: all(poly([[0.5, 8.5], [14, 8.5], [15, 7], [16, 7.5], [15.2, 9.5], [13, 12.5], [9, 14.5], [4.5, 14.5], [1.5, 12]])) },
    { color: '#2496ed', px: [[2, 6], [3, 6], [5, 6], [6, 6], [8, 6], [9, 6], [11, 6], [12, 6], [2, 7], [3, 7], [5, 7], [6, 7], [8, 7], [9, 7], [11, 7], [12, 7], [5, 3], [6, 3], [8, 3], [9, 3], [5, 4], [6, 4], [8, 4], [9, 4], [8, 0], [9, 0], [8, 1], [9, 1]] },
    { color: '#ffffff', px: [[4, 11]] },
  ],
  Linux: [...sprite(AWAKE, { K: '#1b1d2b', W: '#f4f4f8', Y: '#ffb547' }), { outline: '#7a83b8' }],
  Git: [
    { color: '#f05032', draw: (c) => { c.save(); c.translate(8, 8); c.rotate(Math.PI / 4); c.beginPath(); c.roundRect(-5.4, -5.4, 10.8, 10.8, 1.2); c.fill(); c.restore(); } },
    { color: '#ffffff', draw: all(line([[5.2, 5.2], [8, 8], [8, 11.5]], 1.1), line([[8, 8], [11, 8]], 1.1), circle(8, 11.5, 1.3), circle(11, 8, 1.3)) },
  ],
  Neovim: [
    { color: '#57a143', draw: poly([[2, 3], [6, 0.5], [6, 15.5], [2, 13]]) },
    { color: '#4a90d9', draw: poly([[10, 0.5], [14, 3], [14, 13], [10, 15.5]]) },
    { color: '#2f8b67', draw: poly([[5.5, 1], [7.5, 1], [10.5, 15], [8.5, 15]]) },
  ],
  Kubernetes: [
    { color: '#326ce5', draw: ngon(8, 8.3, 8, 7) },
    { color: '#ffffff', draw: all(ring(8, 8.3, 3.1, 1.2), ...Array.from({ length: 7 }, (_, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 7; return line([[8, 8.3], [8 + 5.4 * Math.cos(a), 8.3 + 5.4 * Math.sin(a)]], 1); })) },
    { color: '#326ce5', draw: circle(8, 8.3, 1.1) },
  ],
  Redis: [
    { color: '#a41e11', draw: dia(8, 11.5, 7.6, 3.4) },
    { color: null, draw: dia(8, 9.9, 7.6, 3.4) },
    { color: '#c42b1c', draw: dia(8, 8.3, 7.6, 3.4) },
    { color: null, draw: dia(8, 6.7, 7.6, 3.4) },
    { color: '#dc382d', draw: dia(8, 5.1, 7.6, 3.4) },
    { color: '#ffffff', px: [[7, 5], [8, 5], [8, 4], [7, 6]] },
  ],
  'HTML y CSS': [
    { color: '#e34f26', draw: poly([[1, 0.5], [15, 0.5], [13.7, 14], [8, 15.8], [2.3, 14]]) },
    { color: '#f06529', draw: poly([[8, 1.5], [14, 1.5], [12.9, 13.3], [8, 14.8]]) },
    text(F57, '5', 6, 4, '#ffffff'),
  ],
  'Next.js': [
    { color: '#0a0a0a', draw: circle(8, 8, 7.2) },
    { outline: '#7a83b8' },
    { color: '#ffffff', draw: all(line([[5.5, 11.5], [5.5, 4.5], [11, 12]], 1.3), line([[10.6, 4.5], [10.6, 8.5]], 1.3)) },
  ],
  'Tailwind CSS': [
    { color: '#38bdf8', draw: (c) => {
      c.lineWidth = 2.3; c.lineCap = 'round';
      const wave = (dx, dy) => { c.beginPath(); c.moveTo(1 + dx, 6 + dy); c.bezierCurveTo(3 + dx, 2 + dy, 5.5 + dx, 2.5 + dy, 6.5 + dx, 5 + dy); c.bezierCurveTo(7.5 + dx, 7.5 + dy, 9.5 + dx, 8 + dy, 11 + dx, 4.5 + dy); c.stroke(); };
      wave(3.5, 0); wave(0, 6);
    } },
  ],
  Astro: [
    { color: '#17191e', draw: poly([[3.5, 12.5], [6.8, 1.5], [9.2, 1.5], [12.5, 12.5], [10.2, 11.2], [8, 5], [5.8, 11.2]]) },
    { outline: '#7a83b8' },
    { color: '#ff5d01', draw: poly([[6, 12], [10, 12], [9.2, 14], [8, 15.6], [6.8, 14]]) },
  ],
  'GitHub Actions': [
    { color: '#2088ff', draw: circle(8, 8, 7.6) },
    { color: '#ffffff', draw: poly([[5.8, 4.2], [12, 8], [5.8, 11.8]]) },
  ],
  AWS: [
    { color: '#232f3e', draw: rrect(0, 0, 16, 16, 2.5) },
    text(F35, 'AWS', 2, 3, '#ffffff'),
    { color: '#ff9900', draw: line([[2.5, 10.5], [8, 12.6], [13, 10.6]], 1.3) },
    { color: '#ff9900', px: [[12, 9], [13, 9], [14, 10]] },
  ],
  Nginx: [
    { color: '#009639', draw: ngon(8, 8, 8, 6) },
    { color: '#ffffff', draw: line([[5.5, 11.3], [5.5, 4.8], [10.5, 11.2], [10.5, 4.7]], 1.4) },
  ],
  Terraform: [
    { color: '#7b42bc', draw: all(poly([[1.5, 0.8], [4.8, 2.7], [4.8, 6.9], [1.5, 5]]), poly([[6.2, 3.4], [9.5, 5.3], [9.5, 9.5], [6.2, 7.6]]), poly([[6.2, 9.3], [9.5, 11.2], [9.5, 15.4], [6.2, 13.5]])) },
    { color: '#5c4ee5', draw: poly([[10.9, 5.3], [14.2, 3.4], [14.2, 7.6], [10.9, 9.5]]) },
  ],
  'Hardening CIS': [
    { color: '#2e9d78', draw: poly([[8, 0.5], [14.5, 2.8], [14, 9], [8, 15.5], [2, 9], [1.5, 2.8]]) },
    { color: '#ffffff', draw: line([[4.8, 8], [7, 10.3], [11.4, 5]], 1.6) },
  ],
  Wireshark: [
    { color: '#1679a7', draw: poly([[1.5, 13], [5, 8], [9.5, 3], [14.5, 0.8], [12.6, 6], [12.6, 13]]) },
    { color: '#1679a7', draw: line([[0.8, 15], [4, 14], [8, 15], [12, 14], [15.2, 15]], 1.1) },
  ],
  Ansible: [
    { color: '#ee0000', draw: circle(8, 8, 7.6) },
    { color: '#ffffff', draw: all(line([[4.6, 12], [8, 3.8], [11.6, 12]], 1.6), line([[6.8, 9], [11.4, 12]], 1.3)) },
  ],
  Postman: [
    { color: '#ff6c37', draw: circle(8, 8, 7.6) },
    { color: '#ffffff', draw: all(circle(9.6, 6.4, 2.3), line([[4.5, 11.5], [8, 8]], 1.5)) },
  ],
  Figma: [
    { color: '#f24e1e', draw: rrect(3, 0.5, 5.2, 5, [2.5, 0, 0, 2.5]) },
    { color: '#ff7262', draw: rrect(8, 0.5, 5, 5, [0, 2.5, 2.5, 0]) },
    { color: '#a259ff', draw: rrect(3, 5.5, 5.2, 5, [2.5, 0, 0, 2.5]) },
    { color: '#1abcfe', draw: circle(10.5, 8, 2.5) },
    { color: '#0acf83', draw: rrect(3, 10.5, 5.2, 5, [2.5, 0, 2.5, 2.5]) },
  ],
  PostgreSQL: [
    { color: '#336791', draw: all(rrect(2, 1, 11.5, 9.5, 4.5), line([[10.5, 8], [11, 12.5], [13.5, 14]], 2.2), rrect(4, 8, 3.2, 6.5, 1.2)) },
    { outline: '#e8eef6' },
    { color: '#ffffff', px: [[10, 4]] },
  ],
  RabbitMQ: [
    { color: '#ff6600', draw: all(rrect(0.5, 6, 15, 9.5, 1.5), rrect(0.5, 0.5, 4, 7, 1), rrect(6.5, 0.5, 4, 7, 1)) },
    { color: '#ffffff', draw: rrect(9.5, 9, 3.5, 3.5, 0.5) },
  ],
  'Burp Suite': [
    { color: '#ff6633', draw: rrect(0.5, 0.5, 15, 15, 3) },
    { color: '#ffffff', draw: poly([[9.4, 2], [4.4, 9], [7.6, 9], [6.4, 14], [11.6, 6.6], [8.4, 6.6]]) },
  ],
  NestJS: badge('#e0234e', 'NS'),
  'OWASP Top 10': badge('#2b2f45', 'OW', '#c8d3f5'),
  Nmap: badge('#0e4f8a', 'NM'),
  'Wazuh (SIEM)': badge('#3595f9', 'WZ'),
  // ── seguridad de aplicaciones: dibujos propios (no hay logo oficial o es una práctica, no un producto) ──
  // Zod: gema azul con una Z
  Zod: [
    { color: '#274d82', draw: poly([[4, 1.5], [12, 1.5], [15.5, 6], [8, 15], [0.5, 6]]) },
    { color: '#3e7ac6', draw: poly([[4, 1.5], [12, 1.5], [15.5, 6], [0.5, 6]]) },
    text(F35, 'Z', 7, 6, '#ffffff'),
  ],
  // JWT: las tres partes del token (cabecera · carga · firma) unidas por puntos
  'JWT (httpOnly)': [
    { color: '#2b2f45', draw: rrect(0.5, 0.5, 15, 15, 3) },
    { color: '#fb5b8b', draw: rrect(2, 3, 12, 2.6, 1) },
    { color: '#c77dff', draw: rrect(2, 6.7, 9, 2.6, 1) },
    { color: '#4cc9f0', draw: rrect(2, 10.4, 12, 2.6, 1) },
  ],
  // bcrypt: candado con almohadilla de hash
  bcrypt: [
    { color: '#9aa3c7', draw: line([[4.6, 8], [4.6, 5], [5.6, 2.6], [8, 1.6], [10.4, 2.6], [11.4, 5], [11.4, 8]], 1.8) },
    { color: '#e0a526', draw: rrect(1.5, 7, 13, 8.5, 1.5) },
    { color: '#3a2a05', draw: all(line([[6, 9], [6, 14]], 1), line([[10, 9], [10, 14]], 1), line([[3.6, 10.6], [12.4, 10.6]], 1), line([[3.6, 13], [12.4, 13]], 1)) },
  ],
  // firma de webhook: tres nodos conectados y una marca de verificada
  'Webhook signature': [
    { color: '#c73a63', draw: all(line([[8, 3], [2.8, 12.6]], 1.3), line([[2.8, 12.6], [13.2, 12.6]], 1.3), line([[13.2, 12.6], [8, 3]], 1.3)) },
    { color: '#e2557f', draw: all(circle(8, 2.8, 2.3), circle(2.6, 13, 2.3), circle(13.4, 13, 2.3)) },
    { color: '#4fd18b', draw: line([[5.6, 8.8], [7.4, 10.4], [10.6, 6.8]], 1.3) },
  ],
  // Helmet · CSP · rate limiting: escudo con un casco/visera
  'Helmet · CSP · rate limiting': [
    { color: '#2f8f6a', draw: poly([[8, 0.6], [15, 3], [14.2, 9.6], [8, 15.6], [1.8, 9.6], [1, 3]]) },
    { color: '#5fd3a1', draw: poly([[8, 0.6], [15, 3], [14.2, 9.6], [8, 15.6]]) },
    { color: '#0f2a20', draw: rrect(4, 6.2, 8, 2.4, 1) },
  ],
};

/** Rasteriza un logo a una matriz N×N de colores (o null). */
export function raster(layers) {
  const g = Array.from({ length: N }, () => Array(N).fill(null));
  const cv = document.createElement('canvas');
  cv.width = cv.height = N * SS;
  const c = cv.getContext('2d', { willReadFrequently: true });
  for (const L of layers) {
    if (L.outline) {
      const near = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => g[y + dy]?.[x + dx] && g[y + dy][x + dx] !== L.outline);
      const add = [];
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!g[y][x] && near(x, y)) add.push([x, y]);
      add.forEach(([x, y]) => (g[y][x] = L.outline));
      continue;
    }
    if (L.px) { L.px.forEach(([x, y]) => { if (x >= 0 && y >= 0 && x < N && y < N) g[y][x] = L.color; }); continue; }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, cv.width, cv.height);
    c.setTransform(SS, 0, 0, SS, 0, 0);
    c.fillStyle = c.strokeStyle = '#000';
    L.draw(c);
    const d = c.getImageData(0, 0, cv.width, cv.height).data;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      let a = 0;
      for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) a += d[(((y * SS + j) * N * SS) + x * SS + i) * 4 + 3];
      if (a / (SS * SS * 255) >= 0.45) g[y][x] = L.color;
    }
  }
  return g;
}

/** Pixel art: SVG con un rect por tramo horizontal del mismo color. */
export function toSvg(g) {
  let out = '';
  g.forEach((row, y) => {
    let x = 0;
    while (x < N) {
      const col = row[x];
      if (!col) { x++; continue; }
      let x2 = x;
      while (x2 < N && row[x2] === col) x2++;
      out += `<rect x="${x}" y="${y}" width="${x2 - x}" height="1" fill="${col}"/>`;
      x = x2;
    }
  });
  return `<svg viewBox="0 0 ${N} ${N}" shape-rendering="crispEdges" aria-hidden="true">${out}</svg>`;
}

/** Terminal: medio bloque ▀ por cada 2 píxeles verticales (como chafa/viu). 16×16 → 16 columnas × 8 filas. */

LOGOS['React Native'] = LOGOS.React; // mismo átomo

const cache = new Map();
/** SVG en pixel art del logo de una tecnología (o null si no hay). */
export function logoSvg(name) {
  if (!LOGOS[name]) return null;
  if (!cache.has(name)) cache.set(name, toSvg(raster(LOGOS[name])));
  return cache.get(name);
}
