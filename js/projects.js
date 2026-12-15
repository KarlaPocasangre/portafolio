/* =========================================================
   PROYECTOS — Karla Pocasangre
   - img:      imagen de portada (si está vacía se genera una abstracta con "hue")
   - gallery:  imágenes de la ficha
   - links:    botones de la ficha [texto, url]
   - featured: true → portada y barra lateral
   ========================================================= */
(function () {
  const FISHER = 'https://raw.githubusercontent.com/KarlaPocasangre/fisher-aquarium-case-study/main/assets/screenshots/';
  const AEGIS = 'https://raw.githubusercontent.com/KarlaPocasangre/aegis-home/main/docs/images/';
  const INCU = 'https://raw.githubusercontent.com/KarlaPocasangre/IncuBase/main/client/src/assets/';

  window.PROJECTS = [
    {
      summary: 'E-commerce completo para una tienda de mascotas real: sitio web, panel administrativo, app Android y la API que los conecta.',
      problem: 'Una tienda física necesitaba vender en línea y manejar catálogo, pedidos, pagos y solicitudes de servicio en un solo lugar.',
      solution: 'Lideré la parte técnica de un equipo de cinco: arquitectura, API, pagos y entrega. Sitio en Next.js, API en NestJS y app nativa en Kotlin.',
      result: '14/14 criterios de aceptación aprobados por el cliente. 149 endpoints, 69 páginas y más de 2,175 pruebas automatizadas (87% de cobertura).',
      security: 'Checkout que recalcula precio y stock en el servidor, webhooks de pago con firma verificada, 2FA obligatorio y bitácora de auditoría para el personal.',
      id: 'fisher-aquarium',
      title: 'Fisher Aquarium',
      client: 'Fisher Aquarium & Pet Shop',
      type: 'Full-stack',
      year: 2026,
      role: 'Líder técnica full-stack',
      duration: 'Jul — Dic 2026 · proyecto universitario con cliente real (Implantación de Sistemas)',
      tools: ['Next.js 16 · React 19', 'NestJS · Prisma', 'PostgreSQL', 'Kotlin · Jetpack Compose', 'Playwright'],
      hue: 200,
      img: 'img/covers/fisher-aquarium.webp',
      gallery: ['img/covers/fisher-aquarium.webp', FISHER + 'home.png', FISHER + 'catalog.png', FISHER + 'checkout.png', FISHER + 'admin-payments.png', FISHER + 'admin-orders.png'],
      links: [['Caso de estudio', 'https://github.com/KarlaPocasangre/fisher-aquarium-case-study']],
      featured: true,
      text: [
        'Plataforma de e-commerce para una tienda de mascotas real de Sonsonate: sitio web, panel administrativo, app Android y la API que los conecta. Lideré la parte técnica de un equipo de cinco personas.',
        'Diseñé un checkout que no confía en el cliente (la API recalcula precio, stock y envío), pagos con tarjeta vía Wompi, transferencia y Nequi con webhooks verificados, máquina de estados de pedidos y 2FA obligatorio para el personal.',
        '69 páginas, 149 endpoints, 39 modelos de datos y más de 2,175 pruebas automatizadas con 87% de cobertura en el sitio web. El cliente lo aceptó contra 14 criterios en noviembre de 2026.'
      ]
    },
    {
      summary: 'Con una foto de la casa de un adulto mayor, genera un plan visual y de bajo costo para prevenir caídas.',
      problem: 'Las caídas son la segunda causa de muerte por lesiones no intencionales en el mundo, y revisar una casa a ojo pasa por alto riesgos.',
      solution: 'Proyecto individual: integré Muse Spark para detectar y explicar cada riesgo, y SAM 3.1 para delimitarlo sobre la foto y medir cuánto bloquea el paso. En español, portugués e inglés.',
      result: 'Probado en 3 hogares reales de El Salvador: 13 riesgos detectados y 8 corregidos. Análisis en unos 20 segundos y 124 pruebas automatizadas.',
      security: 'La salida del modelo se trata como entrada no confiable y se valida con Zod. Subidas verificadas por tipo y tamaño, límites de uso y las fotos nunca se guardan.',
      id: 'aegis-home',
      title: 'Aegis Home',
      client: 'Meta AI Hackathon 2026',
      type: 'IA',
      year: 2026,
      role: 'Proyecto individual · full-stack',
      duration: 'Hackathon',
      tools: ['React 19 · TypeScript', 'Express 5 · Prisma 7', 'PostgreSQL', 'Muse Spark · SAM 3.1'],
      hue: 160,
      img: 'img/covers/aegis-home.webp',
      gallery: ['img/covers/aegis-home.webp', AEGIS + 'hero.jpg', AEGIS + 'home-1-before-after.jpg', AEGIS + 'mobile-plan.jpg', AEGIS + 'mobile-pet.jpg'],
      links: [['Demo en vivo', 'https://aegishome.vercel.app'], ['Video (3 min)', 'https://youtu.be/KUdrJavkCFU'], ['Repositorio', 'https://github.com/KarlaPocasangre/aegis-home']],
      featured: true,
      text: [
        'Con una foto de la casa de un adulto mayor, Aegis Home genera un plan visual y priorizado de bajo costo para corregir riesgos de caída, en español, portugués e inglés.',
        'Integré Muse Spark para detectar y explicar cada riesgo, y SAM 3.1 para delimitarlo sobre la foto y medir cuánto bloquea el paso. Las fotos nunca se guardan. Lo probé en tres hogares reales de El Salvador.'
      ]
    },
    {
      summary: 'Sistema web que centraliza todo el ciclo de incubación en viveros de conservación de tortugas marinas.',
      problem: 'Los viveros llevaban sus registros en papel y hojas de cálculo dispersas, sin forma de detectar a tiempo temperaturas de riesgo.',
      solution: 'Lideré el desarrollo con React, Express y PostgreSQL: corrales, nidos, temperaturas, eclosiones, exhumaciones y reportes en un solo lugar.',
      result: 'Las 6 etapas del ciclo, de la siembra a la liberación, en un sistema con alertas automáticas de temperatura y reportes en PDF y Excel.',
      security: 'JWT en cookie httpOnly, contraseñas con bcrypt, recuperación por código de un solo uso con vencimiento y roles de Administrador y Técnico.',
      id: 'incubase',
      title: 'IncuBase',
      client: 'Conservación de tortugas marinas',
      type: 'Full-stack',
      year: 2026,
      role: 'Líder técnica y desarrolladora full-stack',
      duration: 'Mar — Jun 2026 · proyecto universitario (Análisis de Sistemas)',
      tools: ['React 19 · Vite', 'Express 5', 'Prisma · PostgreSQL', 'Tailwind CSS 4', 'Recharts'],
      hue: 30,
      img: 'img/covers/incubase.webp',
      gallery: ['img/covers/incubase.webp', INCU + 'baula.jpg', INCU + 'prieta.jpg', INCU + 'carey.webp'],
      links: [['Repositorio', 'https://github.com/KarlaPocasangre/IncuBase']],
      featured: true,
      text: [
        'Lideré el desarrollo de un sistema web para gestionar viveros de incubación de tortugas marinas: corrales, nidos, temperaturas, eclosiones, exhumaciones y reportes en un solo lugar.',
        'Implementé autenticación con JWT en cookie httpOnly, roles de Administrador y Técnico, alertas automáticas de temperatura, una tarea diaria con node-cron y reportes exportables a PDF y Excel.'
      ]
    },
    {
      id: 'lili-app',
      title: 'Lili App',
      client: 'Lili App · sector salud',
      type: 'Frontend',
      year: 2024,
      role: 'Desarrolladora frontend · jornada parcial',
      duration: '2023 — 2024',
      tools: ['React.js', 'HTML5 · CSS3', 'Bootstrap'],
      hue: 330,
      img: '',
      links: [['Sitio en producción', 'https://liliapptecuida.com']],
      text: [
        'Plataforma del sector salud que hoy está en producción. Diseñé e implementé interfaces responsivas y componentes reutilizables que aceleraron el desarrollo de nuevas funciones.',
        'Trabajé de forma remota con el equipo en las interfaces para la digitalización de procesos del área médica.'
      ]
    },
    {
      id: 'mybookshelf',
      title: 'MyBookShelf',
      client: 'Proyecto personal',
      type: 'Full-stack',
      year: 2026,
      role: 'Desarrollo full-stack',
      duration: 'Proyecto personal',
      tools: ['React · Vite', 'Node.js · Express', 'Prisma · PostgreSQL', 'Bootstrap'],
      hue: 265,
      img: '',
      links: [['Repositorio', 'https://github.com/KarlaPocasangre/MyBookShelf']],
      text: [
        'Desarrollé una aplicación CRUD full-stack para gestionar una biblioteca personal: crear, editar, marcar como leído o favorito y filtrar por estado.',
        'Organicé el backend por capas (rutas, controladores, servicios y base de datos) y armé un frontend modular con hooks y servicios propios.'
      ]
    },
    {
      id: 'cyber-med',
      title: 'Cyber Med',
      client: 'Sector farmacéutico',
      type: 'Móvil',
      year: 2022,
      role: 'Desarrollo frontend',
      duration: 'Ene — Nov 2022',
      tools: ['React.js', 'React Native', 'HTML · CSS'],
      hue: 110,
      img: '',
      links: [],
      text: [
        'Desarrollé el frontend de una app móvil y un sistema web para digitalizar procesos del sector farmacéutico, con interfaces pensadas para cada flujo del sistema.',
        'Proyecto finalista de la VII Competencia Bachiller Emprendedor, organizada por ESEN y SAE.'
      ]
    }
  ];
})();
