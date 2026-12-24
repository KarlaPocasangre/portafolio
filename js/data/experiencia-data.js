// Experiencia real (fuente: LinkedIn y caso de estudio de Fisher Aquarium, dic 2026).
// start/end en formato AAAA-MM; end: null = puesto actual (HEAD).
// kind: empleo | cliente | freelance | pasantia  → se muestra como "tag:" del commit.

const USO = '<a class="ev-link" href="https://www.usonsonate.edu.sv" target="_blank" rel="noopener">Universidad de Sonsonate</a>';

export const JOBS = [
  {
    // las cifras (pruebas, cobertura, concurrencia) viven solo en la tarjeta del proyecto: aquí, el rol y un enlace al caso
    hash: 'f15a2c6', start: '2026-07', end: '2026-12', kind: 'cliente', project: 'fisher-aquarium',
    company: 'Fisher Aquarium & Pet Shop', place: { es: 'Sonsonate', en: 'Sonsonate' },
    es: {
      role: 'Líder técnica full-stack',
      sum: `Sitio web, panel de administración y app Android para una tienda de mascotas, con un equipo de 5. Proyecto con cliente real a través de la ${USO}: <b>aceptado por el cliente</b> y reconocido por la universidad.`,
      diff: ['Arquitectura, API, pagos, seguridad y entrega; la mayor parte del sitio', 'Checkout validado en el servidor: la API recalcula precio, stock y envío'],
    },
    en: {
      role: 'Full-stack technical lead',
      sum: `Website, admin panel and Android app for a pet shop, with a team of 5. Real client project through ${USO}: <b>accepted by the client</b> and recognized by the university.`,
      diff: ['Architecture, API, payments, security and delivery; most of the website', 'Server-side checkout validation: the API recalculates price, stock and delivery'],
    },
    tags: ['Next.js', 'NestJS', 'PostgreSQL', 'Kotlin', 'Playwright'],
  },
  {
    hash: '3c0d8e1', start: '2023-03', end: '2024-01', kind: 'empleo',
    company: 'LiLi App', place: { es: 'Remoto', en: 'Remote' },
    es: {
      role: 'Desarrolladora Frontend',
      sum: 'Desarrollo de interfaces responsivas en React para una <b>plataforma web del sector salud</b>, a jornada parcial.',
      diff: ['Componentes frontend con React.js', 'Implementación en código de diseños y funcionalidades visuales', 'Adaptación de la interfaz a distintos dispositivos', 'Trabajo en equipo con metodologías colaborativas'],
    },
    en: {
      role: 'Frontend Developer',
      sum: 'Responsive interface development in React for a <b>healthcare web platform</b>, part-time.',
      diff: ['Frontend components with React.js', 'Implementation of designs and visual features in code', 'Interface adapted to different devices', 'Teamwork with collaborative methodologies'],
    },
    tags: ['React', 'JavaScript', 'CSS'],
  },
];
