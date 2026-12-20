// Escenas del footer: una al azar en cada visita (como el puntero).
import { AWAKE, SLEEP, drawSprite } from './sprite.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let motion = () => true;

const TXT = {
  es: {
    wake: 'Despertar a Tux', phrases: 'frases', another: 'otra', again: 'otra vez',
    igSay: ['¡Ah! Hola. Gracias por llegar hasta el final.', '¿Ya viste los writeups? Karla escribe buenos.', 'Si buscas backend o DevOps, Karla responde en 48 h.', 'Cinco minutos más… zzz'],
    fortunes: [
      'Hay 10 tipos de personas: las que entienden binario y las que no.',
      'Funciona en mi máquina. Por eso ahora todo va en contenedores.',
      'rm -rf no se deshace. Los backups sí te salvan.',
      'Un buen log vale más que mil console.log.',
      'No es un bug: es un comportamiento no documentado.',
      'El mejor momento para hacer un backup fue ayer. El segundo mejor es ahora.',
      'Si funciona, no lo toques. Si no funciona, revisa los logs.',
      'La seguridad no es un producto, es un proceso. Y un poco de paranoia.',
    ],
    walkCmd: 'pasear', walkHint: 'clic en Tux para que salte', fish: 'peces', steps: 'pasos', yum: 'ñam',
    wkSay: ['¡Hola! Ya llegaste al final.', 'Pescado fresco, como el código recién desplegado.', '¿Buscas a alguien para backend? Karla.', 'sigo caminando, no hay 404 aquí abajo'],
    fishCmd: 'pescar', fishHint: 'clic para recoger el hilo', nothing: 'nada todavía… paciencia', last: 'último', toBucket: 'directo a la cubeta',
    bucket: 'cubeta', fishes: 'peces', bugsCaught: 'bugs atrapados antes de llegar a prod',
    commits: ['fix: cache de sesiones', 'feat: rate limit en /api', 'chore: actualizar imagen base', 'fix: timeout del healthcheck', 'feat: logs estructurados'],
    inProd: 'en producción', errors: 'errores',
    rainLabel: 'Tux que se arma con caracteres que caen', rainHint: 'clic para volver a armarlo',
    surfLabel: 'Tux surfeando una ola en ASCII al atardecer', surfHint: 'clic para que Tux salte la ola',
  },
  en: {
    wake: 'Wake Tux up', phrases: 'quotes', another: 'another', again: 'again',
    igSay: ['Oh! Hi. Thanks for making it to the end.', 'Seen the writeups yet? Karla writes good ones.', 'Looking for backend or DevOps? Karla replies within 48 h.', 'Five more minutes… zzz'],
    fortunes: [
      'There are 10 kinds of people: those who understand binary and those who don’t.',
      'It works on my machine. That’s why everything ships in containers now.',
      'rm -rf can’t be undone. Backups can save you.',
      'One good log beats a thousand console.logs.',
      'It’s not a bug, it’s undocumented behavior.',
      'The best time to make a backup was yesterday. The second best is now.',
      'If it works, don’t touch it. If it doesn’t, read the logs.',
      'Security is not a product, it’s a process. And a bit of paranoia.',
    ],
    walkCmd: 'walk', walkHint: 'click Tux to make him jump', fish: 'fish', steps: 'steps', yum: 'yum',
    wkSay: ['Hi! You made it to the end.', 'Fresh fish, like freshly deployed code.', 'Need someone for backend? Karla.', 'still walking, no 404s down here'],
    fishCmd: 'fish', fishHint: 'click to reel in', nothing: 'nothing yet… patience', last: 'last', toBucket: 'straight into the bucket',
    bucket: 'bucket', fishes: 'fish', bugsCaught: 'bugs caught before reaching prod',
    commits: ['fix: session cache', 'feat: rate limit on /api', 'chore: bump base image', 'fix: healthcheck timeout', 'feat: structured logs'],
    inProd: 'live in production', errors: 'errors',
    rainLabel: 'Tux assembling himself from falling characters', rainHint: 'click to build him again',
    surfLabel: 'Tux surfing an ASCII wave at sunset', surfHint: 'click to make Tux jump the wave',
  },
};
let T = TXT.es;

/* arte en pixeles a partir de filas de texto */
function pix(rows, pal, cls = '') {
  let out = '';
  rows.forEach((r, y) => {
    for (let x = 0; x < r.length; x++) {
      const c = r[x];
      if (c === '.' || !pal[c]) continue;
      out += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${pal[c]}"/>`;
    }
  });
  return `<svg class="${cls}" viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges" aria-hidden="true">${out}</svg>`;
}

let live = [];
const later = (fn, ms) => { const t = setTimeout(fn, ms); live.push(() => clearTimeout(t)); return t; };
const every = (fn, ms) => { const t = setInterval(fn, ms); live.push(() => clearInterval(t)); };
function loop(fn, fps = 20) {
  let id = 0, last = 0;
  const step = (t) => { id = requestAnimationFrame(step); if (t - last < 1000 / fps) return; last = t; fn(t); };
  id = requestAnimationFrame(step);
  live.push(() => cancelAnimationFrame(id));
}
function onView(el, fn, threshold = 0.3) {
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); } }, { threshold });
  io.observe(el); live.push(() => io.disconnect());
}

/* ════════════ 3 · iglú y fogata ════════════ */
const IGLOO = [
  '.......WWWWWW.......',
  '....WWWWLWWWWWWW....',
  '..WWWWWWWWWWLWWWWW..',
  '.WWLWWWWWWWWWWWWLWW.',
  '.WWWWWWLWWWWWWWWWWW.',
  'WWWWWWWWWWWWLWWWWWWW',
  'WWLWWWWWWKKKWWWWWLWW',
  'WWWWWWWWKKKKKWWWWWWW',
  'WWWWWLWWKKKKKWWLWWWW',
  'WWWWWWWWKKKKKWWWWWWW',
];
const IGLOO_P = { W: '#dfe6ff', L: '#9aa5d6', K: '#141523' };
const FIRE = [
  ['...Y...', '..YOY..', '..OYO..', '.ORYRO.', '.RROORR', 'BBBBBBB', '.B.B.B.'],
  ['..Y....', '...YO..', '..OYYO.', '.OROYR.', 'RRORRO.', 'BBBBBBB', '.B.B.B.'],
];
const FIRE_P = { Y: '#ffe08a', O: '#ff966c', R: '#ff5370', B: '#7a4e2d' };
const vIgloo = {
  html: () => `<div class="fo-scene fo-ig">
    <span class="ig-stars" aria-hidden="true"></span>
    <div class="ig-row">
      ${pix(IGLOO, IGLOO_P, 'ig-igloo')}
      <button type="button" class="ig-tux" aria-label="${T.wake}"><span class="ig-bub" aria-live="polite"></span><svg class="tx-tux" viewBox="0 0 18 19" aria-hidden="true"></svg><span class="ig-z" aria-hidden="true"><i>z</i><i>z</i><i>Z</i></span></button>
      <span class="ig-fire">${pix(FIRE[0], FIRE_P, 'f0')}${pix(FIRE[1], FIRE_P, 'f1')}<span class="ig-glow"></span></span>
    </div>
    <span class="ig-snow" aria-hidden="true"></span>
  </div>`,
  init(root) {
    const svg = $('.ig-tux svg', root), bub = $('.ig-bub', root), btn = $('.ig-tux', root);
    drawSprite(svg, SLEEP);
    const SAY = T.igSay;
    let n = 0;
    btn.addEventListener('click', () => {
      drawSprite(svg, AWAKE);
      btn.classList.add('awake');
      bub.textContent = SAY[n++ % SAY.length];
      clearTimeout(btn.t);
      btn.t = later(() => { drawSprite(svg, SLEEP); btn.classList.remove('awake'); bub.textContent = ''; }, 3800);
    });
  },
};

/* ════════════ 4 · fortune | cowsay ════════════ */
function balloon(text, w = 34) {
  const words = text.split(' '), lines = [];
  let cur = '';
  for (const wd of words) { if ((cur + ' ' + wd).trim().length > w) { lines.push(cur); cur = wd; } else cur = (cur + ' ' + wd).trim(); }
  if (cur) lines.push(cur);
  const L = Math.max(...lines.map((l) => l.length));
  const body = lines.map((l, i) => {
    const [a, b] = lines.length === 1 ? ['<', '>'] : i === 0 ? ['/', '\\'] : i === lines.length - 1 ? ['\\', '/'] : ['|', '|'];
    return `${a} <span class="fw">${esc(l.padEnd(L))}</span> ${b}`;
  });
  return [` ${'_'.repeat(L + 2)}`, ...body, ` ${'-'.repeat(L + 2)}`, '        \\', '         \\'].join('\n');
}
const vFortune = {
  html: () => `<div class="fo-scene fo-fc">
    <p class="fc-cmd"><span class="p">$</span> fortune ~/.${T.phrases} | cowsay -f tux</p>
    <div class="fc-row"><pre class="fc-b" aria-live="polite"></pre></div>
    <div class="fc-tux"><svg class="tx-tux" viewBox="0 0 18 19" aria-hidden="true"></svg></div>
    <button type="button" class="fc-btn" data-more>$ fortune <span class="tx-comment"><span class="hm" aria-hidden="true">#</span> ${T.another}</span></button>
  </div>`,
  init(root) {
    drawSprite($('.tx-tux', root), AWAKE);
    const pre = $('.fc-b', root);
    let i = Math.floor(Math.random() * T.fortunes.length);
    const show = () => {
      const txt = T.fortunes[i++ % T.fortunes.length];
      if (!motion()) { pre.innerHTML = balloon(txt); return; }
      let k = 0;
      const tick = () => { k += 2; pre.innerHTML = balloon(txt.slice(0, k).padEnd(Math.min(txt.length, 34))); if (k < txt.length) later(tick, 22); else pre.innerHTML = balloon(txt); };
      tick();
    };
    show();
    $('[data-more]', root).addEventListener('click', show);
  },
};


/* ════════════ Tux en pixel art: poses (16×17, mismo formato que AWAKE) ════════════ */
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
const PX = {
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
const artHTML = (lines) => lines.map((l) => esc(l).replace(/\{([^}]*)\}/g, '<span class="ay">$1</span>').replace(/\[([^\]]*)\]/g, '<span class="aw">$1</span>')).join('\n');
const strip = (l) => l.replace(/[{}[\]]/g, '');
// Tux chico de perfil, para caminar y surfear
const T_SM = {
  r0: ['  .-. ', ' ( [o]{>}', ' /( )\\', '  {^ ^}'],
  r1: ['  .-. ', ' ( [o]{>}', ' /( )\\', '   {^^}'],
  l0: ['  .-. ', ' {<}[o] )', ' /( )\\', '  {^ ^}'],
  l1: ['  .-. ', ' {<}[o] )', ' /( )\\', '  {^^} '],
  up: [' \\.-./', '  ([o]{>}', '  ( )', '  {^ ^}'],
};
const tuxPre = (lines, cls = '') => `<pre class="atx ${cls}" aria-hidden="true">${artHTML(lines)}</pre>`;
const setArt = (pre, lines) => { pre.innerHTML = artHTML(lines); };

/* lienzo de caracteres: mide la celda y entrega put(x, y, chr, color, alpha) */
function charGrid(box, cv, px = 13) {
  const g = cv.getContext('2d');
  const G = { g, cols: 0, rows: 0, cw: 8, ch: px + 3 };
  G.resize = () => {
    const dpr = Math.min(2, devicePixelRatio || 1);
    const W = box.clientWidth, H = box.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; cv.style.width = `${W}px`; cv.style.height = `${H}px`;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.font = `500 ${px}px "JetBrains Mono", monospace`; g.textBaseline = 'top';
    G.cw = g.measureText('M').width; G.ch = px + 3;
    G.cols = Math.floor(W / G.cw); G.rows = Math.floor(H / G.ch);
    G.W = W; G.H = H;
  };
  G.clear = () => g.clearRect(0, 0, G.W, G.H);
  G.put = (x, y, chr, color, a = 1) => { g.globalAlpha = a; g.fillStyle = color; g.fillText(chr, x * G.cw, y * G.ch); g.globalAlpha = 1; };
  // dibuja arte con marcas {amarillo} [blanco]
  G.art = (lines, x0, y0, base = '#c8d3f5') => lines.forEach((l, y) => {
    let mode = base, x = 0;
    for (const c of l) {
      if (c === '{') { mode = '#ffc777'; continue; } if (c === '[') { mode = '#ffffff'; continue; }
      if (c === '}' || c === ']') { mode = base; continue; }
      if (c !== ' ') { g.fillStyle = '#1b1d2b'; g.fillRect((x0 + x) * G.cw, (y0 + y) * G.ch, G.cw + .5, G.ch); G.put(x0 + x, y0 + y, c, mode); }
      x++;
    }
  });
  G.resize();
  return G;
}

/* ════════════ 4 · paseo ════════════ */
const vWalk = {
  html: () => `<div class="fo-scene fo-wk">
    <p class="wk-hd"><span class="p">$</span> tux --${T.walkCmd} <span class="tx-comment"><span class="hm" aria-hidden="true">#</span> ${T.walkHint}</span></p>
    <div class="wk-world"><span class="wk-fish" aria-hidden="true">&lt;&gt;&lt;</span><span class="wk-sign" aria-hidden="true">.------.\n| EOF  |\n'------'\n   ||</span>
      <button type="button" class="wk-tux" aria-label="Tux"><span class="wk-bub" aria-live="polite"></span>${pxTux()}</button>
      <pre class="wk-ground" aria-hidden="true"></pre></div>
    <p class="wk-st tx-comment">${T.fish}: <b class="wk-n">0</b> · ${T.steps}: <b class="wk-s">0</b></p>
  </div>`,
  init(root) {
    const world = $('.wk-world', root), btn = $('.wk-tux', root), svg = $('.wk-tux svg', root), fish = $('.wk-fish', root), bub = $('.wk-bub', root);
    const probe = document.createElement('span'); probe.className = 'atx'; probe.textContent = 'M'.repeat(10); probe.style.cssText = 'position:absolute;visibility:hidden'; world.append(probe);
    const cw = probe.getBoundingClientRect().width / 10; probe.remove();
    let cols = Math.floor(world.clientWidth / cw), x = 4, dir = 1, f = 0, pause = 0, fishX = 0, eaten = 0, steps = 0, jump = 0;
    const ground = () => { const r = (i) => '_.,_\'__._,__'[(i * 7) % 12]; $('.wk-ground', root).textContent = Array.from({ length: cols }, (_, i) => r(i)).join(''); };
    const placeFish = () => { fishX = 6 + Math.floor(Math.random() * Math.max(4, cols - 22)); fish.style.left = `${fishX * cw}px`; fish.hidden = false; };
    const SAY = T.wkSay;
    let said = 0;
    ground(); placeFish();
    const draw = () => {
      const fr = jump > 0 ? PX.yay : pause > 0 ? (pause % 9 === 0 ? PX.blink : PX.front) : PX[`${dir > 0 ? 'r' : 'l'}${f % 2}`];
      if (fr !== svg._g) { drawSprite(svg, fr); svg._g = fr; }
      btn.style.transform = `translate(${x * cw}px, ${jump > 0 ? -Math.sin((jump / 8) * Math.PI) * 26 : 0}px)`;
    };
    const tick = () => {
      if (jump > 0) { jump--; draw(); return; }
      if (pause > 0) { pause--; if (pause === 0 && Math.random() < 0.4) dir *= -1; draw(); return; }
      x += dir * 0.5; if (steps % 2 === 0) f++; steps++;
      $('.wk-s', root).textContent = steps;
      if (x > cols - 15) dir = -1; // el cartel EOF
      if (x < 1) dir = 1;
      if (!fish.hidden && Math.abs(x + 3 - fishX) < 1.5) { fish.hidden = true; eaten++; $('.wk-n', root).textContent = eaten; pause = 8; bub.textContent = T.yum; later(() => { bub.textContent = ''; placeFish(); }, 1600); }
      else if (Math.random() < 0.012) pause = 10 + Math.floor(Math.random() * 14);
      draw();
    };
    btn.addEventListener('click', () => { jump = 8; bub.textContent = SAY[said++ % SAY.length]; clearTimeout(btn.t); btn.t = later(() => { bub.textContent = ''; }, 2600); if (!motion()) { jump = 0; draw(); } });
    const ro = new ResizeObserver(() => { cols = Math.floor(world.clientWidth / cw); ground(); x = Math.min(x, cols - 14); }); ro.observe(world); live.push(() => ro.disconnect());
    draw();
    if (motion()) loop(tick, 10);
  },
};

/* ════════════ 5 · pescando bugs ════════════ */
const CATCH = [
  ['fish', '<°)))><'], ['fish', '><(((°>'], ['fish', '<°)><'],
  ['bug', 'segfault'], ['bug', 'off-by-one'], ['bug', 'race condition'], ['bug', 'NaN'], ['bug', 'CORS'], ['bug', 'memory leak'],
];
const vFish = {
  html: () => `<div class="fo-scene fo-pe">
    <p class="wk-hd"><span class="p">$</span> tux --${T.fishCmd} /dev/prod <span class="tx-comment"><span class="hm" aria-hidden="true">#</span> ${T.fishHint}</span></p>
    <div class="pe-world">
      <div class="pe-tux">${pxTux()}</div>
      <pre class="pe-rod" aria-hidden="true">       ,
      /|
     / |
    /  |
   /   |
  /    |</pre>
      <span class="pe-float" aria-hidden="true">o</span>
      <span class="pe-fly" aria-hidden="true"></span>
      <pre class="pe-ice" aria-hidden="true"></pre>
      <pre class="pe-water" aria-hidden="true"></pre>
      <pre class="pe-bucket" aria-hidden="true">\\_____/</pre>
    </div>
    <p class="pe-log" aria-live="polite"><span class="tx-comment">${T.bucket}:</span> <b class="pe-nf">0</b> ${T.fishes} · <b class="pe-nb">0</b> ${T.bugsCaught} <span class="pe-last"></span></p>
  </div>`,
  init(root) {
    const w = $('.pe-world', root), flt = $('.pe-float', root), fly = $('.pe-fly', root), tuxPreEl = $('.pe-tux svg', root);
    drawSprite(tuxPreEl, PX.front);
    const cwOf = () => { const s = document.createElement('span'); s.className = 'atx'; s.textContent = 'M'.repeat(10); s.style.cssText = 'position:absolute;visibility:hidden'; w.append(s); const v = s.getBoundingClientRect().width / 10; s.remove(); return v; };
    const cw = cwOf();
    w.style.setProperty("--cw", `${cw}px`);
    let cols = 0, t = 0, biting = 0, busy = false, nf = 0, nb = 0;
    const HOLE = 20; // columna del agujero (a la derecha de Tux)
    const swim = [{ x: 3, d: 1, s: '><>' }, { x: 40, d: -1, s: '<><' }];
    const draw = () => {
      cols = Math.max(40, Math.floor(w.clientWidth / cw));
      $('.pe-ice', root).textContent = Array.from({ length: cols }, (_, i) => (i >= HOLE - 2 && i <= HOLE + 2 ? ' ' : '▀')).join('');
      const rows = [0, 1, 2].map((r) => Array.from({ length: cols }, (_, i) => (Math.sin(i * 0.5 + t * 0.25 * (r + 1) + r) > 0.55 ? (r ? '-' : '~') : ' ')));
      for (const f of swim) { f.x += f.d * 0.15; if (f.x > cols) f.x = -3; if (f.x < -3) f.x = cols; const xi = Math.round(f.x); [...f.s].forEach((c, k) => { if (rows[2][xi + k] !== undefined) rows[2][xi + k] = c; }); }
      $('.pe-water', root).innerHTML = rows.map((r, i) => `<span class="w${i}">${esc(r.join(''))}</span>`).join('\n');
      const bob = biting ? (t % 2 ? 6 : 2) : Math.sin(t * 0.3) * 2;
      flt.textContent = biting ? '!' : 'o';
      flt.classList.toggle('bite', !!biting);
      flt.style.transform = `translateY(${bob}px)`;
      if (!busy) { if (t % 30 === 0) drawSprite(tuxPreEl, PX.blink); else if (t % 30 === 2) drawSprite(tuxPreEl, PX.front); }
    };
    const reel = () => {
      if (busy) return;
      if (!biting) { $('.pe-last', root).innerHTML = `<span class="tx-comment">· ${T.nothing}</span>`; return; }
      busy = true; biting = 0;
      const [k, label] = CATCH[Math.floor(Math.random() * CATCH.length)];
      fly.textContent = k === 'bug' ? `bug: ${label}` : label;
      fly.className = `pe-fly on ${k}`;
      drawSprite(tuxPreEl, PX.yay);
      later(() => {
        fly.className = 'pe-fly';
        if (k === 'bug') nb++; else nf++;
        $('.pe-nf', root).textContent = nf; $('.pe-nb', root).textContent = nb;
        $('.pe-last', root).innerHTML = k === 'bug' ? `· ${T.last}: <span class="bad">${esc(label)}</span> → ${T.toBucket}` : `· ${T.last}: <span class="good">${esc(label)}</span>`;
        drawSprite(tuxPreEl, PX.front); busy = false;
      }, motion() ? 1300 : 0);
    };
    w.addEventListener('click', () => { if (!biting && !busy) biting = 1; reel(); });
    const tick = () => {
      t++;
      if (!biting && !busy && Math.random() < 0.012) { biting = 1; later(() => { if (biting) { biting = 0; } }, 2600); }
      if (biting && Math.random() < 0.05) reel();
      draw();
    };
    draw();
    if (motion()) loop(tick, 10);
  },
};

/* ════════════ 6 · deploy de viernes ════════════ */
const vDeploy = {
  html: () => `<div class="fo-scene fo-dp">
    <div class="dp-row">
      <div class="dp-tux">${pxTux()}<span class="dp-conf" aria-hidden="true"></span></div>
      <div class="dp-lap" aria-live="polite">
        <pre class="dp-scr"></pre>
      </div>
    </div>
    <button type="button" class="fc-btn dp-btn">$ sudo deploy <span class="tx-comment"><span class="hm" aria-hidden="true">#</span> ${T.again}</span></button>
  </div>`,
  init(root) {
    const scr = $('.dp-scr', root), pre = $('.dp-tux svg', root), conf = $('.dp-conf', root);
    const MSG = T.commits;
    let n = 0, run = 0;
    drawSprite(pre, PX.t0);
    const W = 33;
    const vis = (h) => h.replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '_').length;
    const box = (lines) => { scr.innerHTML = ['.' + '-'.repeat(W + 2) + '.', ...lines.map((l) => `| ${l} |`), ...Array(Math.max(0, 7 - lines.length)).fill(`| ${' '.repeat(W)} |`), "'" + '-'.repeat(W + 2) + "'", ' \\' + '_'.repeat(W + 2) + '\\'].join('\n'); };
    const pad = (h) => h + ' '.repeat(Math.max(0, W - vis(h)));
    const go = () => {
      const id = ++run;
      conf.classList.remove('on');
      conf.innerHTML = Array.from({ length: 14 }, (_, k) => `<i style="left:${(k * 37) % 100}%;top:${(k * 53) % 70}%;--d:${(k % 5) * 0.08}s;color:${['var(--yellow)', 'var(--magenta)', 'var(--teal)', 'var(--orange)'][k % 4]}">${'*+·°'[k % 4]}</i>`).join('');
      const msg = MSG[n++ % MSG.length];
      const L = [];
      const show = () => box(L.map(([h]) => pad(h)));
      const steps = [
        [`<span class="g">$</span> git commit -m "${esc(msg.length > 18 ? msg.slice(0, 17) + '…' : msg)}"`],
        ['<span class="g">$</span> git push origin main', 22],
        ['bar', 'tests'], ['bar', 'build'], ['bar', 'deploy'],
        [`<span class="ok">✓ ${T.inProd}</span> · 0 ${T.errors}`],
      ];
      let i = 0, typing = 0;
      const step = () => {
        if (id !== run) return;
        if (i >= steps.length) { drawSprite(pre, PX.yay); conf.classList.add('on'); later(() => { if (id === run) { drawSprite(pre, PX.t0); go(); } }, 4200); return; }
        const [a, b] = steps[i];
        if (a === 'bar') {
          const lbl = b.padEnd(7);
          const k = typing++;
          const fill = Math.min(14, k * 2);
          const html = `▶ ${lbl}[<span class="ok">${'#'.repeat(fill)}</span>${'.'.repeat(14 - fill)}] ${fill === 14 ? '<span class="ok">ok</span>' : '  '}`;
          L[i] = [html, 2 + 7 + 16 + 3];
          show();
          drawSprite(pre, k % 2 ? PX.t1 : PX.t0);
          if (fill === 14) { i++; typing = 0; }
          later(step, motion() ? 120 : 0);
          return;
        }
        L[i] = [a, b]; show(); i++;
        drawSprite(pre, i % 2 ? PX.t1 : PX.t0);
        later(step, motion() ? 650 : 0);
      };
      box([]);
      later(step, motion() ? 500 : 0);
    };
    onView($('.fo-dp', root), go);
    $('.dp-btn', root).addEventListener('click', go);
  },
};

/* ════════════ 7 · Tux de caracteres ════════════ */
const RAIN = '01{}<>/\\$#*;:=+';
const vRain = {
  html: () => `<div class="fo-scene fo-ar">
    <canvas class="ar-cv" aria-label="${T.rainLabel}"></canvas>
    <p class="pp-lbl ar-lbl"><span class="p">$</span> tux --render ascii <span class="tx-comment"><span class="hm" aria-hidden="true">#</span> ${T.rainHint}</span></p>
  </div>`,
  init(root) {
    const box = $('.fo-ar', root), cv = $('.ar-cv', root);
    const G = charGrid(box, cv, 13);
    const COL = { K: '#7a83b8', W: '#eef1ff', Y: '#ffc777' };
    let mask, drops, phase, hold, ox, oy;
    const rnd = () => RAIN[(Math.random() * RAIN.length) | 0];
    const setup = () => {
      G.resize();
      const mw = AWAKE[0].length * 2, mh = AWAKE.length;
      ox = Math.floor((G.cols - mw) / 2); oy = Math.max(0, Math.floor((G.rows - mh) / 2) - 1);
      mask = new Map();
      AWAKE.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.') for (const dx of [0, 1]) mask.set(`${ox + x * 2 + dx},${oy + y}`, { c: COL[c], ch: null, fall: 0 }); }));
      drops = Array.from({ length: G.cols }, () => ({ y: -Math.random() * G.rows * 2, v: 0.35 + Math.random() * 0.5 }));
      phase = 'build'; hold = 0;
    };
    const filled = () => { let n = 0; for (const m of mask.values()) if (m.ch) n++; return n / mask.size; };
    const frame = () => {
      G.clear();
      // lluvia
      if (phase !== 'hold') drops.forEach((d, x) => {
        d.y += d.v;
        if (d.y > G.rows + 6) { d.y = -Math.random() * 10; d.v = 0.35 + Math.random() * 0.5; }
        for (let k = 0; k < 6; k++) { const y = Math.floor(d.y) - k; if (y >= 0 && y < G.rows) G.put(x, y, rnd(), k ? '#4fd6be' : '#c3e88d', (1 - k / 6) * (phase === 'build' ? 0.55 : 0.3)); }
        const m = mask.get(`${x},${Math.floor(d.y)}`);
        if (phase === 'build' && m && !m.ch && Math.random() < 0.45) m.ch = rnd();
      });
      // celdas fijadas
      for (const [k, m] of mask) {
        if (!m.ch) continue;
        const [x, y] = k.split(',').map(Number);
        if (phase === 'melt') { m.fall += m.v || (m.v = 0.15 + Math.random() * 0.4); }
        if (phase === 'hold' && Math.random() < 0.01) m.ch = rnd();
        G.put(x, y + m.fall, m.ch, m.c, phase === 'melt' ? Math.max(0, 1 - m.fall / 14) : 1);
      }
      if (phase === 'build' && filled() > 0.97) { for (const m of mask.values()) m.ch ||= rnd(); phase = 'hold'; hold = 0; }
      else if (phase === 'hold' && ++hold > 80) phase = 'melt';
      else if (phase === 'melt' && [...mask.values()].every((m) => m.fall > 14)) { for (const m of mask.values()) { m.ch = null; m.fall = 0; m.v = 0; } phase = 'build'; }
    };
    setup();
    if (motion()) loop(frame, 20);
    else { for (const m of mask.values()) m.ch = rnd(); phase = 'hold'; frame(); }
    box.addEventListener('click', () => { if (phase === 'build') return; phase = 'melt'; if (!motion()) { setup(); for (const m of mask.values()) m.ch = rnd(); phase = 'hold'; frame(); } });
    const ro = new ResizeObserver(() => { setup(); if (!motion()) { for (const m of mask.values()) m.ch = rnd(); phase = 'hold'; frame(); } });
    ro.observe(box); live.push(() => ro.disconnect());
  },
};

/* ════════════ 8 · surf en El Tunco ════════════ */
const SUN = [String.raw`  \ | /  `, String.raw`-- ( ) --`, String.raw`  / | \  `];
const vSurf = {
  html: () => `<div class="fo-scene fo-sf">
    <canvas class="sf-cv" aria-label="${T.surfLabel}"></canvas>
    <p class="pp-lbl sf-lbl"><b>El Tunco</b>, La Libertad · <span class="tx-comment">${T.surfHint}</span></p>
  </div>`,
  init(root) {
    const box = $('.fo-sf', root), cv = $('.sf-cv', root);
    const G = charGrid(box, cv, 13);
    let jump = 0, birds = [{ x: 10, y: 2 }, { x: 14, y: 3 }];
    const surf = (x, t) => G.rows * 0.5 + Math.sin(x * 0.09 - t * 1.4) * 3.2 + Math.sin(x * 0.04 + t * 0.6) * 1.4;
    const frame = (now) => {
      const t = motion() ? now / 1000 : 2;
      G.clear();
      // cielo: sol y pájaros
      SUN.forEach((l, i) => [...l].forEach((c, k) => { if (c !== ' ') G.put(G.cols - 14 + k, 1 + i, c, '#ff966c', 0.9); }));
      for (const b of birds) { if (motion()) b.x += 0.05; if (b.x > G.cols) b.x = -2; G.put(Math.round(b.x), b.y, Math.floor(t * 3 + b.x) % 2 ? 'v' : '^', '#828bb8'); }
      // reflejo del sol
      for (let y = Math.ceil(G.rows * 0.55) + 2; y < G.rows; y++) G.put(G.cols - 11 + ((y + Math.floor(t * 4)) % 3) - 1, y, '=', '#ff966c', 0.35);
      // mar
      for (let x = 0; x < G.cols; x++) {
        const s = surf(x, t), sl = surf(x + 1, t) - surf(x - 1, t);
        const top = Math.round(s);
        G.put(x, top, Math.abs(sl) > 1.3 ? (sl > 0 ? '\\' : '/') : sl < -0.6 ? '^' : '~', '#eef1ff', 0.95);
        if (sl < -1.2 && motion() && Math.random() < 0.3) G.put(x + 1, top - 1, '°', '#eef1ff', 0.6);
        for (let y = top + 1; y < G.rows; y++) {
          const d = y - top;
          const h = (x * 7 + y * 13 + Math.floor(t * 3 + y)) % 6;
          if (d > 1 && h > (d < 4 ? 2 : 0)) continue; // el agua se aclara hacia el fondo
          const c = d === 1 ? '≈' : d < 4 ? '~' : '.';
          G.put(x, y, c, d < 3 ? '#86e1fc' : d < 6 ? '#82aaff' : '#3e68d7', Math.max(0.3, 0.95 - d * 0.08));
        }
      }
      // Tux con tabla
      const tx = Math.round(G.cols * 0.3);
      const sl = surf(tx + 3, t) - surf(tx - 1, t);
      let ty = Math.round(surf(tx + 2, t)) - 5;
      if (jump > 0) { ty -= Math.round(Math.sin((jump / 18) * Math.PI) * 4); if (motion()) jump--; }
      G.art(jump > 9 ? T_SM.up : T_SM.r0, tx, ty);
      const board = sl > 0.8 ? '{\\=====>}' : sl < -0.8 ? '{<=====/}' : '{<======>}';
      G.art([board], tx - 1, ty + 4);
    };
    if (motion()) loop(frame, 15); else frame(0);
    box.addEventListener('click', () => { jump = 18; if (!motion()) { jump = 12; frame(0); jump = 0; } });
    const ro = new ResizeObserver(() => { G.resize(); if (!motion()) frame(0); }); ro.observe(box); live.push(() => ro.disconnect());
  },
};


/* ════════════ catálogo ════════════ */
const SCENES = { iglu: vIgloo, fortune: vFortune, paseo: vWalk, pesca: vFish, deploy: vDeploy, 'tux-ascii': vRain, surf: vSurf };

/** Pinta la escena `name` dentro de `host` (detiene la anterior). */
export function mountScene(host, name, { lang = 'es', motionOn } = {}) {
  stopScene();
  T = TXT[lang] || TXT.es;
  if (motionOn) motion = motionOn;
  const v = SCENES[name];
  host.innerHTML = v.html();
  v.init(host);
}
export function stopScene() { live.forEach((f) => f()); live = []; }
