// Insignias en pixel art de los reconocimientos (motor de ../hero/logos.js). Las usa la sección Reconocimientos y las páginas de opciones.
import { AWARDS } from './premios-data.js';
import { raster, toSvg } from './logos.js';

const place = (a) => +(/^(\d)\./.exec(a.es.title)?.[1] ?? 0);
/* ─────────────────────────── insignias en pixel art (reusa el motor de logos) ─────────────────────────── */
const DIG = { 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '111', '001', '111'] };
const digit = (d, x, y, color) => ({ color, px: DIG[d].flatMap((r, j) => [...r].map((c, i) => (c === '1' ? [x + i, y + j] : null)).filter(Boolean)) });
const poly = (pts) => (c) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
const circle = (x, y, r) => (c) => { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); };
const star = (cx, cy, R, r) => poly(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, k = i % 2 ? r : R; return [cx + k * Math.cos(a), cy + k * Math.sin(a)]; }));
const METAL = { 1: ['#ffd25e', '#c9971c'], 2: ['#d5dbeb', '#8e96b3'], 3: ['#e3995a', '#9c5a24'] };
function badgeLayers(a) {
  const p = place(a);
  if (a.kind === 'premio' && p) {
    const [m, d] = METAL[p];
    return [
      { color: '#c53b53', draw: poly([[3, 0], [6.5, 0], [9, 6], [6, 7]]) },
      { color: '#3e68d7', draw: poly([[9.5, 0], [13, 0], [10, 7], [7, 6]]) },
      { color: d, draw: circle(8, 10.5, 5.5) },
      { color: m, draw: circle(8, 10.5, 4.4) },
      digit(p, 7, 8, d),
    ];
  }
  if (a.kind === 'premio') return [
    { color: '#c9971c', draw: (c) => { c.beginPath(); c.moveTo(3, 1); c.lineTo(13, 1); c.lineTo(12.5, 6); c.quadraticCurveTo(12, 9.5, 8, 10); c.quadraticCurveTo(4, 9.5, 3.5, 6); c.closePath(); c.fill(); c.lineWidth = 1.3; c.beginPath(); c.arc(3, 4.5, 2.2, Math.PI * 0.5, Math.PI * 1.5); c.stroke(); c.beginPath(); c.arc(13, 4.5, 2.2, -Math.PI * 0.5, Math.PI * 0.5); c.stroke(); } },
    { color: '#ffd25e', draw: poly([[4.2, 1.8], [11.8, 1.8], [11.4, 6], [8, 9], [4.6, 6]]) },
    { color: '#c9971c', draw: poly([[7, 9.5], [9, 9.5], [9, 12.5], [7, 12.5]]) },
    { color: '#8e96b3', draw: poly([[4, 12.5], [12, 12.5], [12.5, 15.5], [3.5, 15.5]]) },
  ];
  if (a.kind === 'beca') return [
    { color: '#7a4fd0', draw: poly([[8, 0.5], [14.5, 4.2], [14.5, 11.8], [8, 15.5], [1.5, 11.8], [1.5, 4.2]]) },
    { color: '#c099ff', draw: poly([[8, 2.4], [12.8, 5.2], [12.8, 10.8], [8, 13.6], [3.2, 10.8], [3.2, 5.2]]) },
    { color: '#ffffff', draw: poly([[3.5, 7], [8, 4.5], [12.5, 7], [8, 9.5]]) },
    { color: '#ffffff', px: [[5, 9], [5, 10], [11, 8], [11, 9], [11, 10]] },
  ];
  if (a.kind === 'ranking') return [
    { color: '#2f62c8', draw: poly([[8, 0.5], [14.5, 2.8], [14, 9], [8, 15.5], [2, 9], [1.5, 2.8]]) },
    { color: '#ffffff', px: [[4, 10], [4, 11], [6, 8], [6, 9], [6, 10], [6, 11], [8, 6], [8, 7], [8, 8], [8, 9], [8, 10], [8, 11], [10, 4], [10, 5], [10, 6], [10, 7], [10, 8], [10, 9], [10, 10], [10, 11]] },
  ];
  return [
    { color: '#1f9e8a', draw: star(8, 8.6, 7.8, 3.6) },
    { color: '#4fd6be', draw: star(8, 8.6, 5.6, 2.6) },
  ];
}
/* ─────────────────── insignias dibujadas a mano, una por reconocimiento (16×16, paleta Tokyo Night) ─────────────────── */
const ART = {
  // diploma con sello y listón: Universidad de Sonsonate
  'uso-fisher': { pal: { P: '#c8d3f5', d: '#828bb8', l: '#636da6', Y: '#ffc777', y: '#c9971c', R: '#ff757f', r: '#c53b53' }, map: [
    '................',
    '.dPPPPPPPPPPPPd.',
    '.PPPPPPPPPPPPPP.',
    '.PPllllllllllPP.',
    '.PPPPPPPPPPPPPP.',
    '.PPllllllllPPPP.',
    '.PPPPPPPPPPPPPP.',
    '.PPllllllPPPPPP.',
    '.PPPPPPPPPYYYPP.',
    '.PPlllllPYYyYYP.',
    '.PPPPPPPPYyYyYP.',
    '.dPPPPPPPYYyYYd.',
    '.........rYYYr..',
    '.........rR.Rr..',
    '.........R...R..',
    '................'] },
  // birrete con borla: beca
  'beca-irsi': { pal: { M: '#c099ff', m: '#9d7cd8', D: '#7a4fd0', Y: '#ffc777', y: '#c9971c' }, map: [
    '................',
    '................',
    '.......MM.......',
    '.....MMmmMM.....',
    '...MMmmmmmmMM...',
    '.MMmmmmmmmmmmMM.',
    '...MMmmmmmmMMY..',
    '.....MMmmMM..Y..',
    '...D...MM...DY..',
    '...DDD....DDDY..',
    '...DDDDDDDDDDYY.',
    '...DDDDDDDDDDYY.',
    '....DDDDDDDD.yy.',
    '................',
    '................',
    '................'] },
  // trofeo: finalista
  'bachiller-emprendedor': { pal: { Y: '#ffc777', y: '#c9971c', W: '#fff0c8', G: '#828bb8', g: '#636da6' }, map: [
    '................',
    '..YYYYYYYYYYYY..',
    'yyYWYYYYYYYYYYyy',
    'y.YWYYYYYYYYYY.y',
    'y.YWYYYYYYYYYY.y',
    '.y.YWYYYYYYYY.y.',
    '..yyYYYYYYYYyy..',
    '....yYYYYYYy....',
    '......yYYy......',
    '.......YY.......',
    '.......yy.......',
    '.....yYYYYy.....',
    '....GGGGGGGG....',
    '....GggggggG....',
    '....GGGGGGGG....',
    '................'] },
  // chip con «AI»: #AIForImpact
  'naufest-ai': { pal: { T: '#4fd6be', t: '#1f4f52', c: '#41a6b5', W: '#c3e88d' }, map: [
    '................',
    '....c.c..c.c....',
    '....c.c..c.c....',
    '..TTTTTTTTTTTT..',
    '..TttttttttttT..',
    'ccTttttttttttTcc',
    '..TttWtttWWWtT..',
    '..TtWtWtttWttT..',
    'ccTtWWWtttWttTcc',
    '..TtWtWtttWttT..',
    '..TtWtWttWWWtT..',
    'ccTttttttttttTcc',
    '..TTTTTTTTTTTT..',
    '....c.c..c.c....',
    '....c.c..c.c....',
    '................'] },
  // portátil con </>: hackatón
  'meta-hackathon': { pal: { B: '#82aaff', k: '#1e2030', C: '#c3e88d', L: '#828bb8', l: '#636da6' }, map: [
    '................',
    '................',
    '..BBBBBBBBBBBB..',
    '..BkkkkkkkkkkB..',
    '..BkkkkkCkkkkB..',
    '..BkCkkkCkkCkB..',
    '..BCkkkCkkkkCB..',
    '..BkCkkCkkkCkB..',
    '..BkkkCkkkkkkB..',
    '..BkkkkkkkkkkB..',
    '..BBBBBBBBBBBB..',
    'LLLLLLLLLLLLLLLL',
    '.llllllllllllll.',
    '................',
    '................',
    '................'] },
  // medalla con estrella: desempeño sobresaliente
  'sonzacate-sobresaliente': { pal: { R: '#ff757f', B: '#82aaff', Y: '#ffc777', y: '#c9971c', W: '#fff0c8' }, map: [
    '..RRR......BBB..',
    '...RRR....BBB...',
    '....RRR..BBB....',
    '.....RRRBBB.....',
    '......RRBB......',
    '.....yYYYYy.....',
    '....yYYYYYYy....',
    '...yYYYWYYYYy...',
    '...yYYWWWYYYy...',
    '...yYWWWWWYYy...',
    '...yYYWWWYYYy...',
    '...yYYWYWYYYy...',
    '....yYYYYYYy....',
    '.....yyyyyy.....',
    '................',
    '................'] },
};
const fromMap = ({ pal, map }) => map.map((row) => [...row].map((ch) => pal[ch] || null));

export const BADGE = Object.fromEntries(AWARDS.map((a) => [a.id, toSvg(ART[a.id] ? fromMap(ART[a.id]) : raster(badgeLayers(a)))]));
