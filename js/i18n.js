/* =========================================================
   IDIOMA — español (original en el HTML) / inglés
   - Los textos del HTML se traducen buscando cada fragmento en EN.
   - main.js usa I18N.t() para los textos que genera y
     los campos "en" de projects.js para los proyectos.
   ========================================================= */
(function () {
  'use strict';

  // Español → inglés. La clave es el fragmento de texto tal como aparece en el HTML.
  const EN = {
    // Navegación y barra lateral
    'Sobre mí': 'About',
    'Proyectos': 'Projects',
    'Experiencia': 'Experience',
    'Contacto': 'Contact',
    'Redes': 'Socials',
    'Correo': 'Email',
    'Saltar': 'Skip',
    'Entrar': 'Enter',
    'Portafolio 2026': 'Portfolio 2026',
    'Disponible': 'Available',
    'Estoy abierta a roles remotos frontend / full-stack y a colaboraciones.': 'Open to remote frontend / full-stack roles and collaborations.',
    'Hablemos': "Let's talk",

    // Hero
    'Full-stack · React · Node.js · Ciberseguridad': 'Full-stack · React · Node.js · Cybersecurity',
    'Construyo plataformas web seguras de punta a punta, del checkout al panel de administración. Desarrolladora full-stack y estudiante de ciberseguridad.':
      'I build secure web platforms end to end, from checkout to admin dashboard. Full-stack developer and cybersecurity student.',
    'Ver proyectos': 'See projects',
    'Descargar CV': 'Download CV',

    // Proyectos
    'Casos de estudio': 'Case studies',
    'Todos mis repositorios en GitHub ↗': 'All my repositories on GitHub ↗',
    'Problema': 'Problem',
    'Lo que hice': 'What I did',
    'Resultado': 'Outcome',
    'Seguridad': 'Security',
    'Ver caso completo': 'View full case',
    'Ver caso completo de': 'View full case study of',
    'Cliente': 'Client',
    'Rol': 'Role',
    'Duración': 'Duration',
    'Imágenes': 'Images',
    'Cerrar ✕': 'Close ✕',
    '← Anterior': '← Previous',
    'Siguiente →': 'Next →',

    // Hito y en curso
    'Último hito': 'Latest milestone',
    'criterios de aceptación aprobados por el cliente': 'acceptance criteria approved by the client',
    'Fisher Aquarium entregado': 'Fisher Aquarium delivered',
    'Noviembre 2026 · cliente real': 'November 2026 · real client',
    'En curso': 'In progress',
    'Certificación en Ciberseguridad — IRSI': 'Cybersecurity Certification — IRSI',
    'Becada · en curso': 'Scholarship · in progress',
    'Técnica Superior Universitaria en Ciberseguridad — ESIT': 'Associate Degree in Cybersecurity — ESIT',
    'En proceso de graduación': 'Graduating',
    'Ingeniería en Sistemas Computacionales — Universidad de Sonsonate': 'Computer Systems Engineering — Universidad de Sonsonate',
    '2023 — hoy': '2023 — present',

    // Sobre mí
    'Filtro': 'Filter',
    'Duotono': 'Duotone',
    'Puntos': 'Dots',
    'Vivo en Sonsonate, El Salvador, y estoy disponible para trabajo remoto.': 'I live in Sonsonate, El Salvador, and I am available for remote work.',
    'Idiomas': 'Languages',
    'Español — nativo': 'Spanish — native',
    'Inglés — básico': 'English — basic',
    'Soy Karla Estefany Hernández Pocasangre, desarrolladora web full-stack: construyo productos con':
      "I'm Karla Estefany Hernández Pocasangre, a full-stack web developer: I build products with",
    'y': 'and',
    ', con la seguridad como punto de partida.': ', with security as the starting point.',
    'Estudio Ingeniería en Sistemas Computacionales en la': 'I study Computer Systems Engineering at',
    'y estoy por graduarme como Técnica Superior Universitaria en Ciberseguridad en ESIT. Colaboré en':
      'and I am about to graduate with an Associate Degree in Cybersecurity from ESIT. I contributed to',
    ', una plataforma de salud en producción. En 2026 lideré la parte técnica de Fisher Aquarium, un e-commerce para un cliente real.':
      ', a healthcare platform in production. In 2026 I led the technical side of Fisher Aquarium, an e-commerce platform for a real client.',
    'Me interesa el desarrollo web seguro desde el diseño, la arquitectura de software, el código limpio con buenas pruebas y documentación, y aplicar la ciberseguridad a prevenir el fraude y proteger a las personas en entornos digitales.':
      "I'm interested in secure-by-design web development, software architecture, clean code with good tests and documentation, and applying cybersecurity to prevent fraud and protect people online.",
    'Lo que hago': 'What I do',
    '✦ Interfaces web responsivas y accesibles': '✦ Responsive, accessible web interfaces',
    '✦ APIs REST, autenticación y pagos': '✦ REST APIs, authentication and payments',
    '✦ Modelado de datos y migraciones': '✦ Data modeling and migrations',
    'Datos': 'Data',
    '✦ Pruebas unitarias, de integración y E2E': '✦ Unit, integration and E2E testing',
    '✦ Análisis de riesgos y seguridad aplicada': '✦ Risk analysis and applied security',
    '✦ Requerimientos y documentación técnica': '✦ Requirements and technical documentation',
    'Análisis': 'Analysis',

    // Experiencia
    'Jul — Dic 2026': 'Jul — Dec 2026',
    'Líder técnica full-stack · Fisher Aquarium': 'Full-stack tech lead · Fisher Aquarium',
    'Proyecto universitario con cliente real': 'University project with a real client',
    'Desarrolladora frontend · Lili App': 'Frontend developer · Lili App',
    'Jornada parcial · remoto · sector salud': 'Part-time · remote · healthcare',
    'Desarrolladora frontend · Cyber Med': 'Frontend developer · Cyber Med',
    'Finalista VII Bachiller Emprendedor': 'Finalist, 7th Bachiller Emprendedor competition',
    'Formación': 'Education',
    'Técnica Superior Universitaria en Ciberseguridad': 'Associate Degree in Cybersecurity',
    'Ingeniería en Sistemas Computacionales': 'Computer Systems Engineering',
    'Bachillerato Técnico en Desarrollo de Software': 'Technical High School Diploma in Software Development',
    'Certificaciones': 'Certifications',
    'Programa de Certificación en Ciberseguridad (becada)': 'Cybersecurity Certification Program (scholarship)',
    'Cisco: Intro a la Ciberseguridad, Defensa de Red, Seguridad de Terminales, Gestión de Amenazas':
      'Cisco: Introduction to Cybersecurity, Network Defense, Endpoint Security, Cyber Threat Management',
    'Introducción a la Infraestructura en la Nube con AWS': 'Introduction to Cloud Infrastructure with AWS',
    'Gobernanza de TI (ITIL)': 'IT Governance (ITIL)',
    'Java con Acceso a Datos, JSP, JSF y PrimeFaces': 'Java with Data Access, JSP, JSF and PrimeFaces',

    // Contacto y pie
    'Escríbeme': 'Message me',
    'Abre un chat de WhatsApp · +503 6117-9198': 'Opens a WhatsApp chat · +503 6117-9198',
    'Estoy abierta a trabajo remoto y colaboraciones. Escríbeme por el medio que prefieras; respondo rápido.':
      "I'm open to remote work and collaborations. Reach me however you prefer; I reply quickly.",
    'Currículum': 'Résumé',
    'Descargar CV en PDF': 'Download CV as PDF',
    'Desarrolladora web full-stack': 'Full-stack web developer',
    'Zona horaria': 'Time zone',
    'Volver arriba ↑': 'Back to top ↑',

    // Lámpara
    'tira ↓ modo oscuro': 'pull ↓ dark mode',
    'tira ↓ modo claro': 'pull ↓ light mode',
    'Apagar la lámpara': 'Turn off the lamp',
    'Encender la lámpara': 'Turn on the lamp',
    'Tirar del cordón: apagar la lámpara y cambiar a modo claro': 'Pull the cord: turn off the lamp and switch to light mode',
    'Tirar del cordón: encender la lámpara y cambiar a modo oscuro': 'Pull the cord: turn on the lamp and switch to dark mode',

    // Atributos (aria-label, data-tip)
    'Abrir menú': 'Open menu',
    'CV en PDF': 'CV as PDF',
    'Enviar correo': 'Send an email',
    'Escríbeme por WhatsApp al +503 6117-9198': 'Message me on WhatsApp at +503 6117-9198',
    'Filtro de retrato': 'Portrait filter',
    'Redes y contacto': 'Socials and contact',
    'Retrato de Karla Pocasangre': 'Portrait of Karla Pocasangre',
    'Tirar del cordón: cambiar a modo oscuro': 'Pull the cord: switch to dark mode'
  };

  const TITLE = { es: document.title, en: 'Karla Pocasangre — Full-stack web developer' };
  const WA_TEXT = { es: 'Hola%20Karla%2C%20vi%20tu%20portafolio', en: 'Hi%20Karla%2C%20I%20saw%20your%20portfolio' };
  const ATTRS = ['aria-label', 'data-tip', 'title'];
  const listeners = [];

  // Guarda cada fragmento traducible del HTML con su texto original
  const textNodes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => n.parentElement.closest('script, style, svg') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
  });
  for (let n; (n = walker.nextNode());) {
    const key = n.nodeValue.replace(/\s+/g, ' ').trim();
    if (key in EN) textNodes.push({ n, key, lead: /^\s/.test(n.nodeValue) ? ' ' : '', trail: /\s$/.test(n.nodeValue) ? ' ' : '' });
  }
  const attrNodes = [];
  document.querySelectorAll(ATTRS.map(a => `[${a}]`).join(',')).forEach(el => {
    ATTRS.forEach(a => { const v = el.getAttribute(a); if (v && v in EN) attrNodes.push({ el, a, key: v }); });
  });

  let lang = localStorage.getItem('lang') || ((navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en');

  function t(es) { return lang === 'en' && es in EN ? EN[es] : es; }

  function apply() {
    document.documentElement.lang = lang;
    document.title = TITLE[lang];
    textNodes.forEach(({ n, key, lead, trail }) => { n.nodeValue = lead + t(key) + trail; });
    attrNodes.forEach(({ el, a, key }) => el.setAttribute(a, t(key)));
    document.querySelectorAll('a[href*="wa.me/"][href*="text="]').forEach(a => {
      a.href = a.href.replace(/text=.*$/, 'text=' + WA_TEXT[lang]);
    });
    const btn = document.getElementById('langBtn');
    if (btn) {
      btn.dataset.lang = lang;
      btn.setAttribute('aria-label', lang === 'es' ? 'Switch to English' : 'Cambiar a español');
      btn.title = btn.getAttribute('aria-label');
    }
    listeners.forEach(fn => fn(lang));
  }

  function setLang(next) {
    if (next === lang) return;
    lang = next;
    localStorage.setItem('lang', lang);
    apply();
  }

  window.I18N = {
    t,
    get lang() { return lang; },
    setLang,
    onChange: (fn) => listeners.push(fn),
    // Campos del proyecto en el idioma activo
    project: (p) => (lang === 'en' && p.en ? { ...p, ...p.en } : p)
  };

  document.getElementById('langBtn')?.addEventListener('click', () => setLang(lang === 'es' ? 'en' : 'es'));
  if (lang !== 'es') apply(); else { const b = document.getElementById('langBtn'); if (b) { b.dataset.lang = 'es'; b.setAttribute('aria-label', 'Switch to English'); b.title = 'Switch to English'; } }
})();
