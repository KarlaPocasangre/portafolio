// Poses de Tux en pixel art (copiadas de footer-scenes.js, mismo formato 16×17 que AWAKE).
import { AWAKE, SLEEP, drawSprite } from './sprite.js';
const row = (g, i, r) => g.map((x, k) => (k === i ? r : x));
const SIDE = [
  '......KKKKK.....',
  '.....KKKKKKK....',
  '....KKKKKKWWK...',
  '....KKKKKKWKK...',
  '....KKKKKKKYYY..',
  '....KKKKKKKYY...',
  '...KKKKKWWWKK...',
  '...KKKKWWWWWK...',
  '..KKKKKWWWWWWK..',
  '..KKKKWWWWWWWK..',
  '..KKKKWWWWWWWK..',
  '..KKKKWWWWWWWK..',
  '...KKKWWWWWWK...',
  '...KKKKWWWWKK...',
  '....KKKKKKKK....',
];
const flip = (g) => g.map((r) => [...r].reverse().join(''));
export const PX = {
  front: AWAKE,
  blink: SLEEP,
  // de perfil, dos cuadros de pasos
  r0: [...SIDE, '....YYY..YYY....', '...YYYY..YYYY...'],
  r1: [...SIDE, '......YYYY......', '.....YYYYYY.....'],
  // brazos arriba y ojos felices
  yay: [
    '.....KKKKKK.....',
    'K...KKKKKKKK...K',
    'KK.KKKKKKKKKK.KK',
    '.KKKKWKKKKWKKKK.',
    '..KKWKWKKWKWKK..',
    ...AWAKE.slice(5, 11),
    '.KKWWWWWWWWWWKK.',
    ...AWAKE.slice(12),
  ],
  // tecleando: una aleta adelante y la otra atrás, mirando la pantalla
  t0: row(row(row(AWAKE, 3, '...KKKKKKKKKK...'), 10, 'KKKWWWWWWWWWWKK.'), 11, '.KKWWWWWWWWWWKKK'),
  t1: row(row(row(AWAKE, 3, '...KKKKKKKKKK...'), 10, '.KKWWWWWWWWWWKKK'), 11, 'KKKWWWWWWWWWWKK.'),
};
PX.l0 = flip(PX.r0); PX.l1 = flip(PX.r1);
const pxTux = (cls = '') => `<svg class="tx-tux ${cls}" viewBox="0 0 18 19" shape-rendering="crispEdges" aria-hidden="true"></svg>`;

/* ════════════ Tux en ASCII: piezas comunes ════════════ */
// {…} = amarillo (pico, patas) · […] = blanco (ojos) · el resto en gris azulado
export const tuxSvg = (cls = '') => `<svg class="tx-tux ${cls}" viewBox="0 0 18 19" shape-rendering="crispEdges" aria-hidden="true"></svg>`;
export const pose = (svg, name) => { if (svg && svg.dataset.pose !== name) { svg.dataset.pose = name; drawSprite(svg, PX[name]); } };
