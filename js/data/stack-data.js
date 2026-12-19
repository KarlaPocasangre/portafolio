// Stack real (fuente: README de GitHub, LinkedIn y proyectos, dic 2026).
// level: 3 = uso diario · 2 = con soltura · 1 = aprendiendo (estimado a partir de los proyectos: confirmar).
// since = año en que empecé a usarlo · projects = proyectos del portafolio que lo usan.
// mono = monograma de 2 letras que hace de ícono cuando no hay logo.

export const CATS = [
  { id: 'todo', es: 'Todo', en: 'All' },
  { id: 'web', es: 'Desarrollo web', en: 'Web development' },
  { id: 'backend', es: 'Backend', en: 'Backend' },
  { id: 'movil', es: 'Móvil', en: 'Mobile' },
  { id: 'devops', es: 'DevOps / Cloud', en: 'DevOps / Cloud' },
  { id: 'seguridad', es: 'Seguridad de aplicaciones', en: 'Application security' },
  { id: 'herramientas', es: 'Herramientas', en: 'Tools' },
];

export const LEVELS = {
  3: { es: 'uso diario', en: 'daily use' },
  2: { es: 'con soltura', en: 'proficient' },
  1: { es: 'aprendiendo', en: 'learning' },
};

export const STACK = [
  // web
  { name: 'React', mono: 'Re', cat: 'web', level: 3, since: 2022, projects: 4 },
  { name: 'TypeScript', mono: 'TS', cat: 'web', level: 3, since: 2025, projects: 2 },
  { name: 'JavaScript', mono: 'JS', cat: 'web', level: 3, since: 2022, projects: 3 },
  { name: 'Next.js', mono: 'Nx', cat: 'web', level: 2, since: 2026, projects: 1 },
  { name: 'Tailwind CSS', mono: 'Tw', cat: 'web', level: 3, since: 2025, projects: 3 },
  { name: 'HTML y CSS', mono: '<>', cat: 'web', level: 3, since: 2022, projects: 5 },
  // backend
  { name: 'Node.js', mono: 'No', cat: 'backend', level: 3, since: 2024, projects: 4 },
  { name: 'Express', mono: 'Ex', cat: 'backend', level: 3, since: 2024, projects: 3 },
  { name: 'NestJS', mono: 'Ns', cat: 'backend', level: 2, since: 2026, projects: 1 },
  { name: 'Prisma', mono: 'Pr', cat: 'backend', level: 3, since: 2025, projects: 4 },
  { name: 'PostgreSQL', mono: 'Pg', cat: 'backend', level: 3, since: 2025, projects: 4 },
  { name: 'MySQL', mono: 'My', cat: 'backend', level: 2, since: 2023, projects: 0 },
  { name: 'SQL Server', mono: 'SQ', cat: 'backend', level: 2, since: 2024, projects: 0 },
  { name: 'Java', mono: 'Jv', cat: 'backend', level: 2, since: 2023, projects: 0 },
  // móvil
  { name: 'Kotlin', mono: 'Kt', cat: 'movil', level: 2, since: 2026, projects: 1 },
  { name: 'Jetpack Compose', mono: 'JC', cat: 'movil', level: 2, since: 2026, projects: 1 },
  { name: 'React Native', mono: 'RN', cat: 'movil', level: 1, since: 2022, projects: 0 },
  // devops / nube
  { name: 'Git', mono: 'Gt', cat: 'devops', level: 3, since: 2022, projects: 5 },
  { name: 'GitHub Actions', mono: 'GA', cat: 'devops', level: 2, since: 2026, projects: 2 },
  { name: 'Docker', mono: 'Dk', cat: 'devops', level: 2, since: 2026, projects: 1 },
  { name: 'Vercel', mono: 'Vc', cat: 'devops', level: 3, since: 2025, projects: 2 },
  { name: 'Railway', mono: 'Rw', cat: 'devops', level: 2, since: 2026, projects: 1 },
  { name: 'Linux', mono: 'Lx', cat: 'devops', level: 2, since: 2022, projects: 5 },
  // seguridad (prácticas AppSec usadas en los proyectos; cada una está documentada en un writeup o en el detalle del proyecto)
  { name: 'Zod', mono: 'Zd', cat: 'seguridad', level: 2, since: 2026, projects: 1 },
  { name: 'JWT (httpOnly)', mono: 'JW', cat: 'seguridad', level: 2, since: 2026, projects: 1 },
  { name: 'bcrypt', mono: 'Bc', cat: 'seguridad', level: 2, since: 2026, projects: 1 },
  { name: 'Webhook signature', mono: 'Wh', cat: 'seguridad', level: 2, since: 2026, projects: 1 },
  { name: 'Helmet · CSP · rate limiting', mono: 'Hm', cat: 'seguridad', level: 2, since: 2026, projects: 1 },
  { name: 'Packet Tracer', mono: 'PT', cat: 'seguridad', level: 2, since: 2024, projects: 1 },
  // herramientas
  { name: 'Vitest', mono: 'Vt', cat: 'herramientas', level: 2, since: 2026, projects: 1 },
  { name: 'Playwright', mono: 'Pw', cat: 'herramientas', level: 2, since: 2026, projects: 1 },
  { name: 'Sentry', mono: 'Se', cat: 'herramientas', level: 2, since: 2026, projects: 1 },
  { name: 'Postman', mono: 'Pm', cat: 'herramientas', level: 2, since: 2024, projects: 3 },
  { name: 'Figma', mono: 'Fg', cat: 'herramientas', level: 2, since: 2022, projects: 2 },
];
