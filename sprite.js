// Tux en pixel art (16×17), el mismo de la guía visual. K negro · W blanco · Y pico/patas.
export const AWAKE = [
  '.....KKKKKK.....',
  '....KKKKKKKK....',
  '...KKKKKKKKKK...',
  '...KKWWKKWWKK...',
  '...KKWKKKWKKK...',
  '...KKYYYYYYKK...',
  '...KKKYYYYKKK...',
  '..KKKWWWWWWKKK..',
  '..KKWWWWWWWWKK..',
  '.KKWWWWWWWWWWKK.',
  '.KKWWWWWWWWWWKK.',
  'KKKWWWWWWWWWWKKK',
  '.KKWWWWWWWWWWKK.',
  '..KKWWWWWWWWKK..',
  '..KKKWWWWWWKKK..',
  '...YYYKKKKYYY...',
  '..YYYY....YYYY..',
];
export const SLEEP = AWAKE.map((r, i) => (i === 3 ? '...KKKKKKKKKK...' : i === 4 ? '...KKWWKKWWKK...' : r));

const CLS = { K: 'tk', W: 'tw', Y: 'ty', O: 'to' };

/** Añade 1px de contorno alrededor de la silueta. */
function outlined(grid) {
  const w = grid[0].length + 2;
  const g = ['.'.repeat(w), ...grid.map((r) => `.${r}.`), '.'.repeat(w)];
  return g.map((row, y) => [...row].map((c, x) => {
    if (c !== '.') return c;
    const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => 'KWY'.includes(g[y + dy]?.[x + dx] ?? '.'));
    return near ? 'O' : '.';
  }).join(''));
}

/** Rellena un <svg viewBox="0 0 18 19"> con el sprite. */
export function drawSprite(svg, grid = AWAKE) {
  const g = outlined(grid);
  let out = '';
  g.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const c = row[x];
      if (c === '.') { x++; continue; }
      let x2 = x;
      while (row[x2] === c) x2++;
      out += `<rect class="${CLS[c]}" x="${x}" y="${y}" width="${x2 - x}" height="1"/>`;
      x = x2;
    }
  });
  svg.innerHTML = out;
}
