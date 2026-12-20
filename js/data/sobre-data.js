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
      'Veo cada producto desde dos lados: cómo se construye y cómo se protege.',
    ],
    config: [
      ['ubicacion', '"Sonsonate, El Salvador"'],
      ['zona_horaria', '"UTC−6"'],
      ['idiomas', '["español (nativo)", "inglés técnico de lectura y escritura; conversación en progreso"]'],
      ['ahora_mismo', '"aprendiendo Ubuntu Server"'],
      ['busco', '"full-stack con enfoque en seguridad (AppSec) · remoto"'],
      ['voluntariado', '"socorrista · Cruz Roja Salvadoreña"'],
      ['fuera_del_teclado', '["artes plásticas", "música"]'],
    ],
    since: 2022,
  },
  en: {
    hello: "Hi, I'm Karla.",
    bio: [
      'I look at every product from two sides: how it is built and how it is protected.',
    ],
    config: [
      ['location', '"Sonsonate, El Salvador"'],
      ['timezone', '"UTC−6"'],
      ['languages', '["Spanish (native)", "technical English for reading and writing; conversation in progress"]'],
      ['right_now', '"learning Ubuntu Server"'],
      ['looking_for', '"full-stack with a security focus (AppSec) · remote"'],
      ['volunteering', '"first aider · Salvadoran Red Cross"'],
      ['away_from_keyboard', '["visual arts", "music"]'],
    ],
    since: 2022,
  },
};
