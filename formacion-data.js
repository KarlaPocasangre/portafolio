// Formación real (fuente: LinkedIn, dic 2026).

// school: siglas · schoolFull: nombre completo · web: sitio oficial (null si no tiene) · state: curso | egresada | fin | prox
// Estudios. featured: true = estudios principales (rareza «mítica»: destacan en la rueda y se abren primero).
export const EDUCATION = [
  {
    id: 'ingenieria-sistemas',
    es: { title: 'Ingeniería en Sistemas Computacionales', status: 'en curso', extra: [['enfoque', 'desarrollo web, bases de datos e ingeniería de software']] },
    en: { title: 'B.S. in Computer Systems Engineering', status: 'in progress', extra: [['focus', 'web development, databases and software engineering']] },
    school: 'USO', schoolFull: 'Universidad de Sonsonate', web: 'https://www.usonsonate.edu.sv', state: 'curso', start: 2023, end: null, featured: true,
  },
  {
    id: 'tsu-ciberseguridad',
    es: { title: 'Técnico Superior Universitario en Ciberseguridad', status: 'egresada · en proceso de graduación', extra: [['proyecto final', 'matriz de riesgos y análisis de vulnerabilidades']] },
    en: { title: 'Associate Degree in Cybersecurity', status: 'completed · graduation in progress', extra: [['capstone', 'risk matrix and vulnerability assessment']] },
    school: 'ESIT', schoolFull: 'Escuela Superior de Innovación y Tecnología', web: 'https://esit.gob.sv', state: 'egresada', start: 2024, end: 2026, featured: true,
  },
  {
    id: 'bachillerato-software',
    es: { title: 'Bachillerato Técnico Vocacional en Desarrollo de Software', status: 'completado', extra: [] },
    en: { title: 'Technical High School Diploma in Software Development', status: 'completed', extra: [] },
    school: 'Instituto Nacional de Sonzacate', schoolFull: 'Instituto Nacional de Sonzacate', web: null, state: 'fin', start: 2020, end: 2022, featured: true,
  },
  {
    id: 'irsi-ciberseguridad',
    es: { title: 'Programa de Certificación en Ciberseguridad', status: 'becada · inicia en 2027 (9 meses)', extra: [] },
    en: { title: 'Cybersecurity Certification Program', status: 'scholarship · starts in 2027 (9 months)', extra: [] },
    school: 'IRSI', schoolFull: 'Information Risk and Security Institute · SISAP', web: 'https://irsi.education', state: 'prox', start: 2027, end: null,
  },
];

// Certificaciones. featured: true = de las más importantes (se ven siempre).
// expires: AAAA-MM, null = no vence. progress: 0–100 si está en curso. serial: ID de la credencial o «—».
// Cada certificado enlaza a su entrada en LinkedIn (li).
const LI = 'https://www.linkedin.com/in/karlapocasangre/';

export const CERTS = [
  { id: 'cisco-defensa-red', li: LI + 'overlay/Certifications/1922708533/treasury/', name: 'Defensa de la red', issuer: 'Cisco Networking Academy', web: 'https://www.netacad.com', issued: '2026-02', expires: null, serial: '—', area: 'seguridad', featured: true },
  { id: 'cisco-amenazas', li: LI + 'overlay/Certifications/1921949312/treasury/', name: 'Gestión de Amenazas Cibernéticas', issuer: 'Cisco Networking Academy', web: 'https://www.netacad.com', issued: '2026-02', expires: null, serial: '—', area: 'seguridad', featured: true },
  { id: 'aws-nube', li: LI + 'overlay/Certifications/1921670522/treasury/', name: 'Infraestructura en la Nube con AWS', issuer: 'ESIT · Secretaría de Innovación · AECID', web: 'https://esit.gob.sv', issued: '2026-02', expires: null, serial: '—', area: 'cloud', featured: true },
  { id: 'ai-for-impact', li: LI + 'overlay/Certifications/1372211187/treasury/', name: 'Challenge #AIForImpact · NAUFest 2026', issuer: 'Junior Achievement Américas · HP', web: 'https://www.jaamericas.org', issued: '2026-10', expires: null, serial: 'cec7510d-b55a-43a6', area: 'dev', featured: true },
  { id: 'cisco-terminales', li: LI + 'overlay/Certifications/1922060248/treasury/', name: 'Seguridad de Terminales', issuer: 'Cisco Networking Academy', web: 'https://www.netacad.com', issued: '2026-02', expires: null, serial: '—', area: 'seguridad' },
  { id: 'cisco-intro-ciber', li: LI + 'overlay/Certifications/1922179584/treasury/', name: 'Introducción a la Ciberseguridad', issuer: 'Cisco Networking Academy', web: 'https://www.netacad.com', issued: '2026-02', expires: null, serial: '—', area: 'seguridad' },
  { id: 'itil', li: LI + 'overlay/Certifications/1921468728/treasury/', name: 'Gobernanza de TI (ITIL)', issuer: 'ESIT · Secretaría de Innovación · AECID', web: 'https://esit.gob.sv', issued: '2026-02', expires: null, serial: '—', area: 'gestion' },
  { id: 'gobernanza-digital', li: LI + 'overlay/Certifications/1922552646/treasury/', name: 'Fundamentos de la Gobernanza en el Entorno Digital', issuer: 'ESIT · Secretaría de Innovación · AECID', web: 'https://esit.gob.sv', issued: '2026-02', expires: null, serial: '—', area: 'gestion' },
  { id: 'java-insaforp', li: LI + 'overlay/Certifications/1611460162/treasury/', name: 'Java con JSP, JSF y PrimeFaces', issuer: 'INSAFORP · Universidad de Sonsonate', web: 'https://www.insaforp.org.sv', issued: '2023-11', expires: null, serial: '—', area: 'dev' },
  { id: 'platzi-linux', li: LI + 'details/certifications/', name: 'Entorno de Desarrollo en Linux', issuer: 'Platzi', web: 'https://platzi.com', issued: '2022-05', expires: null, serial: 'a151e3ca-181d-44d4', area: 'redes' },
];
