// Experiencia real (fuente: LinkedIn y caso de estudio de Fisher Aquarium, dic 2026).
// start/end en formato AAAA-MM; end: null = puesto actual (HEAD).
// kind: empleo | cliente | freelance | pasantia  → se muestra como "tag:" del commit.

const USO = '<a class="ev-link" href="https://www.usonsonate.edu.sv" target="_blank" rel="noopener">Universidad de Sonsonate</a>';

export const JOBS = [
  {
    // las cifras (pruebas, cobertura, concurrencia) viven solo en la tarjeta del proyecto: aquí, el rol y un enlace al caso
    hash: 'f15a2c6', start: '2026-07', end: '2026-12', kind: 'cliente', project: 'fisher-aquarium',
    // empresa y negocio confirmados por Karla (dic 2026): el trabajo fue con Lili App para Fisher
    company: 'Lili App', client: 'Fisher Aquarium & Pet Shop', place: { es: 'Sonsonate', en: 'Sonsonate' },
    es: {
      role: 'Líder técnica full-stack',
      sum: `E-commerce web, panel administrativo y app Android para una tienda real de mascotas, con un equipo de 5. Proyecto con cliente real a través de la ${USO}: <b>aceptado por el cliente</b> y reconocido por la universidad.`,
      diff: ['Arquitectura, API, pagos, seguridad y entrega; la mayor parte del sitio', 'Compra que no confía en el cliente: precio, stock y envío se recalculan en la API'],
    },
    en: {
      role: 'Full-stack technical lead',
      sum: `Web store, admin panel and Android app for a real pet shop, with a team of 5. Real client project through ${USO}: <b>accepted by the client</b> and recognized by the university.`,
      diff: ['Architecture, API, payments, security and delivery; most of the website', 'Checkout that does not trust the client: price, stock and delivery recalculated by the API'],
    },
    tags: ['Next.js', 'NestJS', 'PostgreSQL', 'Kotlin', 'Playwright'],
  },
  {
    hash: '3c0d8e1', start: '2023-03', end: '2024-01', kind: 'empleo',
    company: 'LiLi App', place: { es: 'Remoto', en: 'Remote' },
    es: {
      role: 'Desarrolladora Frontend',
      sum: 'Interfaces modernas, intuitivas y responsivas para una <b>plataforma web del sector salud</b>, a jornada parcial.',
      diff: ['Componentes frontend con React.js', 'Diseños llevados a código y funcionalidades visuales', 'Interfaz optimizada para distintos dispositivos', 'Trabajo en equipo con metodologías colaborativas'],
    },
    en: {
      role: 'Frontend Developer',
      sum: 'Modern, intuitive and responsive interfaces for a <b>healthcare web platform</b>, part-time.',
      diff: ['Frontend components with React.js', 'Designs turned into code and visual features', 'Interface optimized for different devices', 'Teamwork with collaborative methodologies'],
    },
    tags: ['React', 'JavaScript', 'CSS'],
  },
];
