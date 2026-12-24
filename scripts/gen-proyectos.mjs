// Genera la página propia de cada proyecto: proyectos/<slug>/index.html
// Es un esqueleto con título, descripción y vista previa para compartir; el contenido lo pinta js/caso.js
// con los mismos datos del inicio (js/data/proyectos-data.js y proyectos-detalle-data.js).
// El sitio sigue sin paso de compilación: correr a mano tras añadir o renombrar un proyecto.
//   node scripts/gen-proyectos.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROJECTS } from '../js/data/proyectos-data.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://karlapocasangre.dev';
const OG = `${SITE}/img/og-karla.png?v=2`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const plain = (s) => String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

function page(p) {
  const c = p.es, url = `${SITE}/proyectos/${p.slug}/`, desc = plain(c.sum ?? c.out), img = p.img ? new URL(p.img.src, SITE).href : OG; // las rutas propias (/img/…) van absolutas para la vista previa
  return `<!doctype html>
<html lang="es" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(c.title)} — Karla Pocasangre</title>
  <meta name="description" content="${esc(desc)}" />
  <meta name="author" content="Karla Estefany Hernández Pocasangre" />
  <meta name="theme-color" content="#222436" />
  <link rel="canonical" href="${url}" />
  <link rel="icon" href="/favicon.ico" sizes="32x32" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="Karla Pocasangre" />
  <meta property="og:title" content="${esc(c.title)} — Karla Pocasangre" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${esc(img)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(c.title)}" />
  <meta name="twitter:description" content="${esc(desc)}" />
  <meta name="twitter:image" content="${esc(img)}" />
  <script src="/js/theme-init.js"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500&family=JetBrains+Mono:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/css/hero.css" />
  <link rel="stylesheet" href="/css/proyectos-detalle.css" />
  <link rel="stylesheet" href="/css/caso.css" />
  <script type="module" src="/js/caso.js"></script>
</head>
<body class="cs-page" data-slug="${p.slug}">
  <noscript>
    <main style="max-width:720px;margin:48px auto;padding:0 24px">
      <p><a href="/#proyectos">← ~/proyectos</a></p>
      <h1>${esc(c.title)}</h1>
      <p>${esc(plain(c.out))}</p>
    </main>
  </noscript>
</body>
</html>
`;
}

for (const p of PROJECTS) {
  const f = join(ROOT, 'proyectos', p.slug, 'index.html');
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, page(p));
}
console.log(`${PROJECTS.length} páginas de proyecto en proyectos/<slug>/`);
