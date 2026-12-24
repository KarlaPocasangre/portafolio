// Textos reales (fuente: LinkedIn y respuestas de Karla, dic 2026). La foto es el retrato real del sitio actual (img/retrato.jpg).

export const PHOTO = {
  src: 'img/retrato.jpg',
  // recorte de la foto original (599×798) centrado en el rostro y los hombros
  crop: { x: 170, y: 80, w: 340, h: 420 },
};

export const ABOUT = {
  es: {
    hello: 'Hola, soy Karla.',
    // La bio ya no repite lo que dicen el hero (rol), Experiencia (líder técnica) ni karla.toml (busco).
    // PENDIENTE (Karla): añadir aquí algo que no esté en otra sección: por qué te interesa la seguridad,
    // cómo trabajas en equipo, qué te gustaría construir. No se redactó para no inventar.
    bio: [
      'En mis proyectos me encargo del desarrollo y también de la seguridad: verificación de pagos, roles y permisos, y manejo de datos personales.',
    ],
    config: [
      ['ubicacion', '"Sonsonate, El Salvador"'],
      ['zona_horaria', '"UTC−6"'],
      ['idiomas', '["español (nativo)", "inglés técnico de lectura y escritura; conversación en progreso"]'],
      ['ahora_mismo', '"aprendiendo Ubuntu Server"'],
      ['busco', '"full-stack con enfoque en seguridad (AppSec) · remoto"'],
      ['voluntariado', '"socorrista · Cruz Roja Salvadoreña"'],
    ],
    since: 2022,
  },
  en: {
    hello: "Hi, I'm Karla.",
    bio: [
      'In my projects I handle development and also security: payment verification, roles and permissions, and personal data handling.',
    ],
    config: [
      ['location', '"Sonsonate, El Salvador"'],
      ['timezone', '"UTC−6"'],
      ['languages', '["Spanish (native)", "technical English for reading and writing; conversation in progress"]'],
      ['right_now', '"learning Ubuntu Server"'],
      ['looking_for', '"full-stack with a security focus (AppSec) · remote"'],
      ['volunteering', '"first aider · Salvadoran Red Cross"'],
    ],
    since: 2022,
  },
};
