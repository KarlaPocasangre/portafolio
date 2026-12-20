# Karla Pocasangre — Portafolio

Portafolio personal de **Karla Estefany Hernández Pocasangre**, desarrolladora full-stack con formación en ciberseguridad en El Salvador. Publicado en [karlapocasangre.dev](https://karlapocasangre.dev).

Sitio estático con HTML, CSS y JavaScript (módulos ES), sin frameworks ni paso de compilación. La única dependencia externa es Three.js (por CDN) para el Tux en 3D.

## Características

- Interfaz de terminal con la paleta Tokyo Night Moon, tema claro y oscuro, y Tux como mascota.
- Prompt con comandos (`help`, `cd`, `less`, `ssh cv`…) y atajos de teclado estilo Vim, pero todo se puede usar con clic.
- Secciones: experiencia, proyectos con detalle y visor de capturas, stack, formación, reconocimientos, writeups, sobre mí y contacto.
- Español e inglés, diseño responsivo y soporte para `prefers-reduced-motion`.
- CV en PDF (formato Harvard) que se descarga en el idioma de la página.
- Formulario de contacto con Web3Forms.

## Estructura

```
├── index.html          # estructura de la página y metadatos
├── favicon.ico / .svg  # ícono de la pestaña (Tux)
├── css/                # un archivo por sección; hero.css tiene los tokens y piezas comunes
├── js/
│   ├── hero.js         # entrada: inicio, navegación, prompt y atajos
│   ├── <sección>.js    # una por sección (proyectos, stack, writeups…)
│   ├── sprite.js, logos.js, tux-poses.js, tux3d.js…  # pixel art y Tux
│   └── data/           # contenido de cada sección, en español e inglés
├── cv/es, cv/en        # CV en PDF
├── cv/src              # fuente LaTeX del CV
└── img/                # retrato, ícono para iPhone e imagen para compartir
```

## Ejecutar en local

```bash
python3 -m http.server 5173
```

Luego abre `http://localhost:5173`.

## Editar contenido

- **Textos y datos:** los archivos de `js/data/`.
- **Writeups:** después de editar `js/data/writeups-data.js`, corre `node scripts/gen-writeups.mjs`. Regenera las páginas estáticas de cada writeup (`writeups/<slug>/` y `en/writeups/<slug>/`, para compartir e indexar), `rss.xml`, `en/rss.xml`, `sitemap.xml` y `robots.txt`.
- **Proyectos:** cada proyecto tiene su página propia en `proyectos/<slug>/` (la pinta `js/caso.js` con los mismos datos del inicio). Si añades o renombras un proyecto en `js/data/proyectos-data.js`, corre `node scripts/gen-proyectos.mjs` y luego `node scripts/gen-writeups.mjs` para actualizar el sitemap.
- **Cabeceras de seguridad:** están en `vercel.json`. La CSP permite los dos `<script>` en línea de `index.html` (tema y `importmap`) por su hash: si editas cualquiera de los dos, recalcula los hashes y reemplázalos en `script-src`, o el navegador los bloqueará. Para recalcularlos:
  `python3 -c "import re,hashlib,base64;[print(\"'sha256-\"+base64.b64encode(hashlib.sha256(m.encode()).digest()).decode()+\"'\") for m in re.findall(r'<script(?![^>]*src=)[^>]*>(.*?)</script>',open('index.html',encoding='utf-8').read(),re.S)]"`
  Si agregas imágenes, fuentes o APIs de otro dominio, añade ese dominio a la directiva que corresponda (`img-src`, `font-src`, `connect-src`).
- **CV:** edita `cv/src/cv-es.tex` o `cv/src/cv-en.tex`, compílalo con `pdflatex` y copia el PDF a `cv/es/` o `cv/en/` con el nombre `KarlaEstefanyHernandezPocasangre2026.pdf`.

## Contacto

- GitHub: [@KarlaPocasangre](https://github.com/KarlaPocasangre)
- LinkedIn: [karlapocasangre](https://www.linkedin.com/in/karlapocasangre/)
- Correo: karlahernandezpocasangre@gmail.com
