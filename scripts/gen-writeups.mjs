// Genera páginas estáticas de cada writeup (para compartir e indexar), el RSS y el sitemap.
// El sitio sigue sin paso de compilación: esto se corre a mano después de editar js/data/writeups-data.js
//   node scripts/gen-writeups.mjs
// Salida: writeups/<slug>/index.html (es), en/writeups/<slug>/index.html (en), rss.xml, en/rss.xml, sitemap.xml
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { POSTS } from '../js/data/writeups-data.js';
import { PROJECTS } from '../js/data/proyectos-data.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://karlapocasangre.dev';
const OG = `${SITE}/img/og-karla.png?v=2`;
const AUTHOR = 'Karla Estefany Hernández Pocasangre';

const T = {
  es: {
    months: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
    back: '← volver al portafolio', open: 'Abrir en el portafolio interactivo', from: 'del proyecto', min: 'min de lectura',
    feed: 'Writeups de Karla Pocasangre', feedDesc: 'Lo que aprendí construyendo mis proyectos: seguridad, backend e IA.',
    base: '', other: 'en', otherLabel: 'Read in English',
  },
  en: {
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    back: '← back to the portfolio', open: 'Open in the interactive portfolio', from: 'from the project', min: 'min read',
    feed: 'Karla Pocasangre’s writeups', feedDesc: 'What I learned building my projects: security, backend and AI.',
    base: '/en', other: 'es', otherLabel: 'Leer en español',
  },
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const md = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
const plain = (s) => String(s).replace(/`([^`]+)`/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1');
const words = (x) => x.body.reduce((n, b) => n + [].concat(b[1]).join(' ').split(/\s+/).length, 0);
const fmtDate = (s, t) => { const [y, m] = s.split('-').map(Number); return `${t.months[m - 1]} ${y}`; };
const pathOf = (lang, slug) => `${T[lang].base}/writeups/${slug}/`;

function body(x) {
  return x.body.map((b) => {
    if (b[0] === 'h') return `<h2>${esc(b[1])}</h2>`;
    if (b[0] === 'ul') return `<ul>${b[1].map((li) => `<li>${md(li)}</li>`).join('')}</ul>`;
    if (b[0] === 'code') return `<pre>${esc(b[1])}</pre>`;
    if (b[0] === 'note') return `<p class="note">${md(b[1])}</p>`;
    return `<p>${md(b[1])}</p>`;
  }).join('\n      ');
}

function page(p, lang) {
  const t = T[lang], x = p[lang], url = SITE + pathOf(lang, p.slug), desc = plain(x.sum);
  const interactive = `${SITE}${lang === 'en' ? '/?lang=en&' : '/?'}writeup=${p.slug}`;
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(x.title)} — Karla Pocasangre</title>
  <meta name="description" content="${esc(desc)}" />
  <meta name="author" content="${AUTHOR}" />
  <link rel="canonical" href="${url}" />
  <link rel="alternate" hreflang="${lang}" href="${url}" />
  <link rel="alternate" hreflang="${t.other}" href="${SITE + pathOf(t.other, p.slug)}" />
  <link rel="alternate" type="application/rss+xml" title="${esc(t.feed)}" href="${SITE}${t.base}/rss.xml" />
  <link rel="icon" href="/favicon.ico" sizes="32x32" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="Karla Pocasangre" />
  <meta property="og:title" content="${esc(x.title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${OG}" />
  <meta property="article:published_time" content="${p.date}-01" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(x.title)}" />
  <meta name="twitter:description" content="${esc(desc)}" />
  <meta name="twitter:image" content="${OG}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet" />
  <style>
    :root { --bg: #222436; --surface: #1e2030; --line: #3b4261; --fg: #c8d3f5; --muted: #939bd0; --blue: #82aaff; --green: #c3e88d; --yellow: #ffc777; color-scheme: dark; }
    @media (prefers-color-scheme: light) { :root { --bg: #eef0f7; --surface: #fff; --line: #c9cde0; --fg: #2a3052; --muted: #525a84; --blue: #2a5bc8; --green: #4a6128; --yellow: #7a5814; color-scheme: light; } }
    * { box-sizing: border-box; }
    body { margin: 0; background: var(--bg); color: var(--fg); font: 400 17px/1.7 Geist, system-ui, sans-serif; }
    main { max-width: 720px; margin: 0 auto; padding: 32px 20px 64px; }
    a { color: var(--blue); }
    .top { display: flex; justify-content: space-between; gap: 12px; font: 500 13px/1.4 "JetBrains Mono", monospace; }
    .meta { margin: 28px 0 4px; font: 400 13px/1.5 "JetBrains Mono", monospace; color: var(--muted); }
    h1 { margin: 0 0 12px; font: 600 30px/1.25 "JetBrains Mono", monospace; }
    h2 { margin: 36px 0 8px; font: 600 20px/1.3 "JetBrains Mono", monospace; }
    .lead { font-size: 19px; color: var(--muted); }
    .tags { display: flex; flex-wrap: wrap; gap: 6px; margin: 0; padding: 0; list-style: none; }
    .tags li { padding: 0 8px; border: 1px solid var(--line); border-radius: 4px; font: 400 12.5px/24px "JetBrains Mono", monospace; color: var(--muted); }
    code { padding: 1px 5px; border-radius: 4px; background: var(--surface); font: 400 .9em "JetBrains Mono", monospace; }
    pre { overflow-x: auto; padding: 14px 16px; border: 1px solid var(--line); border-radius: 6px; background: var(--surface); color: var(--green); font: 400 14px/1.5 "JetBrains Mono", monospace; }
    .note { padding: 10px 14px; border-left: 3px solid var(--yellow); background: var(--surface); font-size: 15px; }
    .cta { display: inline-block; margin-top: 32px; padding: 10px 16px; border: 1px solid var(--line); border-radius: 6px; text-decoration: none; font: 500 14px/1.4 "JetBrains Mono", monospace; }
  </style>
</head>
<body>
  <main>
    <nav class="top"><a href="${SITE}${lang === 'en' ? '/?lang=en' : '/'}">${t.back}</a><a href="${pathOf(t.other, p.slug)}" hreflang="${t.other}">${t.otherLabel}</a></nav>
    <article>
      <p class="meta">${fmtDate(p.date, t)} · ${Math.max(1, Math.round(words(x) / 200))} ${t.min} · ${t.from} ${esc(p.project)}</p>
      <h1>${esc(x.title)}</h1>
      <ul class="tags">${p.tags.map((g) => `<li>${esc(g)}</li>`).join('')}</ul>
      <p class="lead">${md(x.sum)}</p>
      ${body(x)}
    </article>
    <a class="cta" href="${interactive}">${t.open} →</a>
  </main>
</body>
</html>
`;
}

function rss(lang) {
  const t = T[lang];
  const items = [...POSTS].sort((a, b) => b.date.localeCompare(a.date)).map((p) => {
    const url = SITE + pathOf(lang, p.slug);
    const [y, m] = p.date.split('-').map(Number);
    return `    <item>
      <title>${esc(p[lang].title)}</title>
      <link>${url}</link>
      <guid>${url}</guid>
      <pubDate>${new Date(Date.UTC(y, m - 1, 1)).toUTCString()}</pubDate>
      <description>${esc(plain(p[lang].sum))}</description>
    </item>`;
  }).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(t.feed)}</title>
    <link>${SITE}${t.base}/</link>
    <description>${esc(t.feedDesc)}</description>
    <language>${lang}</language>
    <atom:link href="${SITE}${t.base}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
}

const write = (rel, text) => { const f = join(ROOT, rel); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, text); };

for (const p of POSTS) for (const lang of ['es', 'en']) write(`${pathOf(lang, p.slug).slice(1)}index.html`, page(p, lang));
write('rss.xml', rss('es'));
write('en/rss.xml', rss('en'));
const urls = [`${SITE}/`, ...PROJECTS.map((p) => `${SITE}/proyectos/${p.slug}/`), ...POSTS.flatMap((p) => ['es', 'en'].map((l) => SITE + pathOf(l, p.slug)))];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>
`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`${POSTS.length} writeups × 2 idiomas, rss.xml, en/rss.xml, sitemap.xml, robots.txt`);
