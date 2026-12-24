// Proyectos reales (fuente: LinkedIn, GitHub y casos de estudio, dic 2026).
// Cada proyecto: slug, tipo (+ also: filtros extra), año, título/resultado en ES y EN, tags, enlaces (URL o null), una "captura" en ASCII
// y, si existe, img: captura real que reemplaza al ASCII en la tarjeta.
// Los detalles del popup están en proyectos-detalle-data.js.
// Tarjeta (rediseño): sum = problema → qué es (1–2 líneas) · key = decisión clave (sacada de DETAILS.solution)
// keySec: la decisión es de seguridad (⛨) o de arquitectura (◆) · short: título corto para la tarjeta
// role: rol corto para la línea superior de la tarjeta (el completo está en DETAILS.role)
// metricsPick: qué cifras de metrics van en la tarjeta destacada. Rol y estado se leen de DETAILS.

export const TYPES = [
  { id: 'todos', es: 'Todos', en: 'All' },
  { id: 'cliente', es: 'Cliente real', en: 'Real client' },
  { id: 'academico', es: 'Académico', en: 'Academic' },
  { id: 'hackaton', es: 'Hackatón', en: 'Hackathon' },
  { id: 'personal', es: 'Personal', en: 'Personal' },
  { id: 'ia', es: 'Integración de IA', en: 'AI integration' },
];

const GH = 'https://github.com/KarlaPocasangre';

export const PROJECTS = [
  {
    slug: 'fisher-aquarium', type: 'cliente', year: 2026,
    keySec: true, metricsPick: [0, 2],
    es: { title: 'Fisher Aquarium & Pet Shop', role: 'Líder técnica', about: 'E-commerce, panel administrativo y app Android para gestionar las ventas de una tienda de mascotas.', recog: 'Proyecto reconocido por la Universidad de Sonsonate', sum: 'Plataforma de ventas para una tienda de mascotas: sitio web, panel de administración y app Android sobre una sola API, con reserva de stock transaccional.', key: 'checkout que no confía en el cliente', out: 'Sitio web, panel de administración y app Android para una tienda real: <b>2175</b> pruebas automatizadas y piloto aceptado por el cliente.' },
    en: { title: 'Fisher Aquarium & Pet Shop', role: 'Technical lead', about: 'An online store, admin panel and Android app to manage a pet shop’s sales.', recog: 'Project recognized by Universidad de Sonsonate', sum: 'Sales platform for a pet shop: website, admin panel and Android app on a single API, with transactional stock reservation.', key: 'a checkout that does not trust the client', out: 'Website, admin panel and Android app for a real shop: <b>2,175</b> automated tests and a pilot accepted by the client.' },
    tags: ['Next.js', 'NestJS', 'PostgreSQL', 'Kotlin'],
    metrics: {
      es: [['2175', 'pruebas automatizadas en CI'], ['87 %', 'de cobertura en el sitio'], ['28 → 0', 'errores por interbloqueo'], ['5 → 1', 'pedidos al enviar el mismo 5 veces']],
      en: [['2,175', 'automated tests in CI'], ['87%', 'coverage on the website'], ['28 → 0', 'deadlock errors'], ['5 → 1', 'orders when the same one is sent 5 times']],
    },
    links: { case: `${GH}/fisher-aquarium-case-study` },
    img: { src: 'https://raw.githubusercontent.com/KarlaPocasangre/fisher-aquarium-case-study/main/assets/screenshots/admin-payments.png', es: 'Panel de verificación de pagos', en: 'Payment verification panel' },
    shot: [
      ' POST /orders  ×5 a la vez',
      ' antes:  ▇▇▇▇▇  5 pedidos',
      ' ahora:  ▇      1 pedido   ✓',
      ' deadlocks: 28 → 0',
      ' tests: 2175 passed       ✓',
    ],
  },
  {
    slug: 'aegis-home', type: 'hackaton', also: ['ia'], year: 2026,
    keySec: true,
    es: { title: 'Aegis Home', role: 'Individual', sum: 'Aplicación web que analiza la foto de una habitación, identifica riesgos de caída para adultos mayores y propone correcciones con materiales locales.', key: 'las fotos nunca se guardan; la salida de la IA se valida como entrada no confiable', out: 'Analiza una habitación con Muse Spark y SAM 3.1 y genera un plan de prevención de caídas: <b>13</b> peligros detectados en 3 hogares reales.' },
    en: { title: 'Aegis Home', role: 'Solo', sum: 'Web app that analyzes a photo of a room, identifies fall risks for older adults and proposes fixes with local materials.', key: 'photos are never stored; AI output is validated as untrusted input', out: 'Analyzes a room with Muse Spark and SAM 3.1 and generates a fall-prevention plan: <b>13</b> hazards found in 3 real homes.' },
    tags: ['React', 'TypeScript', 'Muse Spark', 'SAM 3.1', 'Express'],
    links: { repo: `${GH}/aegis-home`, demo: 'https://aegishome.vercel.app', video: 'https://youtu.be/KUdrJavkCFU' },
    img: { src: '/img/proyectos/aegis-home/inicio.jpg', es: 'Página de inicio de Aegis Home, con una sala de ejemplo y sus peligros numerados', en: 'Aegis Home landing page, with a sample living room and its hazards numbered' },
    shot: [
      ' ┌──────────────────────────┐',
      ' │  ▓▓ alfombra    28 % ⚠   │',
      ' │        ▒ cable   9 % ⚠   │',
      ' │  ░ silla         14 %    │',
      ' └──────────────────────────┘',
    ],
  },
  {
    slug: 'incubase', type: 'academico', year: 2026,
    keySec: true,
    es: { title: 'IncuBase', role: 'Líder técnica', sum: 'Sistema web de gestión para un vivero de tortugas marinas: trazabilidad de cada nido, control de temperatura con alertas y reportes en PDF y Excel.', key: 'JWT en cookie httpOnly, bcrypt y dos roles con permisos distintos', out: 'Sigue cada nido de tortuga marina de la siembra a la liberación, con alertas de temperatura en <b>3</b> niveles.' },
    en: { title: 'IncuBase', role: 'Technical lead', sum: 'Web management system for a sea turtle hatchery: traceability of each nest, temperature monitoring with alerts, and PDF and Excel reports.', key: 'JWT in an httpOnly cookie, bcrypt and two roles with different permissions', out: 'Tracks every sea turtle nest from planting to release, with temperature alerts at <b>3</b> levels.' },
    tags: ['React', 'Express', 'Prisma', 'PostgreSQL'],
    links: { repo: `${GH}/IncuBase` },
    img: { src: '/img/proyectos/incubase/tarjeta.jpg', es: 'Vista de corral de IncuBase: cuadrícula con la fase de cada nido', en: 'IncuBase pen view: a grid with each nest’s stage' },
    shot: [
      // umbrales reales del sistema (DETAILS.incubase); antes había conteos y lecturas de ejemplo
      ' promedio (°C)        nivel',
      ' ≥ 35  o  ≤ 24       crítica ■',
      ' ≥ 33  o  ≤ 26       alta    ■',
      ' ≥ 32  o  ≤ 27       media   ■',
      ' corral: 6 × 8 sectores',
    ],
  },
  {
    slug: 'matriz-riesgos', type: 'academico', year: 2026,
    keySec: true,
    es: { title: 'Matriz de riesgos y análisis de vulnerabilidades', role: 'Análisis de riesgos', short: 'Matriz de riesgos de una red simulada', sum: 'Evaluación formal de 10 riesgos en la red simulada de una institución educativa: activos, amenazas, controles y nivel de riesgo antes y después de mitigar.', key: 'matriz 5 × 5 (probabilidad × impacto) con controles y una segunda valoración tras mitigar', out: 'Amenazas, activos y riesgos de una red simulada, valorados por <b>impacto × probabilidad</b> y con controles de mitigación.' },
    en: { title: 'Risk matrix and vulnerability assessment', role: 'Risk analysis', short: 'Risk matrix for a simulated network', sum: 'Formal assessment of 10 risks in the simulated network of an educational institution: assets, threats, controls and risk level before and after mitigation.', key: '5 × 5 matrix (likelihood × impact) with controls and a second rating after mitigation', out: 'Threats, assets and risks of a simulated network, rated by <b>impact × likelihood</b>, with mitigation controls.' },
    tags: ['Packet Tracer', 'Gestión de riesgos', 'Ciberseguridad'],
    links: {}, // [enlace por confirmar: documento o resumen publicable de la matriz]
    shot: [
      // esquema de la matriz 5 × 5 usada (solo bandas de nivel, sin colocar riesgos)
      ' prob →     1   2   3   4   5',
      ' impacto 5  ▒▒  ▓▓  ██  ██  ██',
      '         4  ░░  ▒▒  ▓▓  ██  ██',
      '         3  ░░  ▒▒  ▒▒  ▓▓  ██',
      '         2  ░░  ░░  ▒▒  ▒▒  ▓▓',
      '         1  ░░  ░░  ░░  ▒▒  ▒▒',
      ' riesgo = probabilidad × impacto',
    ],
  },
  {
    slug: 'mybookshelf', type: 'personal', year: 2026,
    es: { title: 'MyBookShelf', role: 'Individual', sum: 'Aplicación full-stack para gestionar libros por estado y favoritos, con frontend en React y API REST en capas.', key: 'API en capas: rutas → controladores → servicios → Prisma', out: 'CRUD full-stack para organizar libros por estado, con una API en <b>capas</b>: rutas, controladores y servicios.' },
    en: { title: 'MyBookShelf', role: 'Solo', sum: 'Full-stack application to manage books by status and favorites, with a React frontend and a layered REST API.', key: 'a layered API: routes → controllers → services → Prisma', out: 'Full-stack CRUD to organize books by status, with a <b>layered</b> API: routes, controllers and services.' },
    tags: ['React', 'Express', 'Prisma', 'PostgreSQL'],
    links: { repo: `${GH}/MyBookShelf` },
    img: { src: 'https://github.com/user-attachments/assets/30b92518-5ebf-4be9-8f9c-7d7bc9628968', es: 'Interfaz de MyBookShelf', en: 'MyBookShelf interface' },
    shot: [
      ' ┌─ leyendo ──┐ ┌─ leídos ───┐',
      ' │ ▌Dune      │ │ ▌1984      │',
      ' │ ▌El Hobbit │ │ ▌Ficciones │',
      ' └────────────┘ └────────────┘',
      ' [ + agregar libro ]',
    ],
  },
];

// Textos de la tarjeta, en tono técnico y directo: what = qué es, res = qué se logró, key = una decisión técnica.
// Todos los hechos salen de PROJECTS y de proyectos-detalle-data.js; plural donde fue trabajo de equipo.
export const CARD_COPY = {
  'fisher-aquarium': {
    es: { what: 'Tienda en línea, panel de administración y app Android sobre una sola API en NestJS. Lideré un equipo de 5 para un cliente real.', res: '2175 pruebas automatizadas en CI; piloto aceptado por el cliente.', key: 'La API recalcula precio, stock y envío antes de crear el pedido.' },
    en: { what: 'Online store, admin panel and Android app on a single NestJS API. I led a team of 5 for a real client.', res: '2,175 automated tests in CI; pilot accepted by the client.', key: 'The API recalculates price, stock and delivery before creating the order.' },
  },
  'aegis-home': {
    es: { what: 'Analiza la foto de una habitación con Muse Spark y SAM 3.1, detecta riesgos de caída para adultos mayores y genera un plan de corrección.', res: 'Probada en 3 hogares reales: 13 peligros detectados.', key: 'Las fotos se procesan en memoria y la salida del modelo se valida con Zod.' },
    en: { what: 'Analyzes a photo of a room with Muse Spark and SAM 3.1, detects fall risks for older adults and generates a plan to fix them.', res: 'Tested in 3 real homes: 13 hazards detected.', key: 'Photos are processed in memory and model output is validated with Zod.' },
  },
  incubase: { // [resultado de uso por confirmar]: res cuenta una función, no un logro
    es: { what: 'Sistema web para un vivero de tortugas marinas, pensado para reemplazar el registro en papel: sigue cada nido desde la siembra hasta la liberación.', res: 'Alertas automáticas de temperatura en 3 niveles: media, alta y crítica.', key: 'Sesión con JWT en cookie httpOnly y permisos por rol.' },
    en: { what: 'Web system for a sea turtle hatchery, designed to replace paper records: it tracks each nest from planting to release.', res: 'Automatic temperature alerts at 3 levels: medium, high and critical.', key: 'JWT sessions in an httpOnly cookie, with role-based permissions.' },
  },
  'matriz-riesgos': {
    es: { what: 'Análisis de vulnerabilidades de la red de una institución educativa, simulada en Packet Tracer, para priorizar qué corregir primero.', res: '10 riesgos evaluados; los extremos bajan de 4 a 0 con los controles propuestos.', key: 'Matriz 5 × 5 (probabilidad × impacto), aplicada antes y después de mitigar.' },
    en: { what: 'Vulnerability analysis of an educational institution’s network, simulated in Packet Tracer, to prioritize what to fix first.', res: '10 risks assessed; extreme ones drop from 4 to 0 with the proposed controls.', key: '5 × 5 matrix (likelihood × impact), applied before and after mitigation.' },
  },
  mybookshelf: { // proyecto de práctica: sin resultado que mostrar
    es: { what: 'CRUD full-stack para gestionar libros por estado y favoritos, con frontend en React y API REST en Express. Proyecto de práctica.', key: 'API separada en rutas, controladores, servicios y acceso a datos con Prisma.' },
    en: { what: 'Full-stack CRUD to manage books by status and favorites, with a React frontend and an Express REST API. Practice project.', key: 'API split into routes, controllers, services and data access with Prisma.' },
  },
};
