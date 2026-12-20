// Reconocimientos reales (fuente: LinkedIn, dic 2026).
// kind: premio | beca | mencion | ranking · top: posición en los destacados (1–3) · project: tipo en Proyectos al que enlaza.

export const AWARDS = [
  {
    id: 'uso-fisher', year: 2026, kind: 'mencion', top: 1, project: 'cliente', art: 'scroll', badge: 'USO',
    org: 'Universidad de Sonsonate',
    es: { title: 'Diploma de Reconocimiento · Universidad de Sonsonate', line: 'Por el diseño, desarrollo e implementación del sistema de ventas en línea de Fisher Aquarium & Pet Shop.' },
    en: { title: 'Certificate of Recognition · Universidad de Sonsonate', line: 'For designing, building and deploying the online sales system for Fisher Aquarium & Pet Shop.' },
  },
  {
    id: 'beca-irsi', edu: true, year: 2026, kind: 'beca', top: 2, art: 'scroll', badge: 'BECA',
    org: 'IRSI',
    es: { title: 'Beca · Programa de Certificación en Ciberseguridad', line: 'Aceptada con beca en el programa de 9 meses de IRSI, que inicia en 2027.' },
    en: { title: 'Scholarship · Cybersecurity Certification Program', line: 'Accepted with a scholarship into IRSI’s 9-month program, starting in 2027.' },
  },
  {
    id: 'bachiller-emprendedor', year: 2022, kind: 'premio', top: 3, project: 'academico', art: 'medal', badge: 'FINAL',
    org: 'ESEN · SAE',
    es: { title: 'Finalista · VIII Competencia Bachiller Emprendedor', line: 'Cyber Med: plataforma web y app móvil de venta de medicamentos para farmacias.' },
    en: { title: 'Finalist · 8th Bachiller Emprendedor Competition', line: 'Cyber Med: web platform and mobile app for selling medicine to pharmacies.' },
  },
  {
    id: 'naufest-ai', edu: true, year: 2026, kind: 'mencion', org: 'Junior Achievement Américas · HP',
    es: { title: 'Challenge #AIForImpact · NAUFest 2026', line: 'Propuesta de solución a un problema real usando inteligencia artificial.' },
    en: { title: 'Challenge #AIForImpact · NAUFest 2026', line: 'A proposed solution to a real problem using artificial intelligence.' },
  },
  {
    id: 'meta-hackathon', year: 2026, kind: 'mencion', project: 'hackaton', org: 'Meta',
    es: { title: 'Participante · Meta Global AI Developer Hackathon 2026', line: 'Aegis Home, en la categoría Indie Developer.' },
    en: { title: 'Participant · Meta Global AI Developer Hackathon 2026', line: 'Aegis Home, in the Indie Developer track.' },
  },
  {
    id: 'sonzacate-sobresaliente', year: 2023, kind: 'mencion', org: 'Instituto Nacional de Sonzacate',
    es: { title: 'Desempeño sobresaliente · Bachillerato en Desarrollo de Software', line: 'Reconocimiento académico al tercer año del bachillerato técnico.' },
    en: { title: 'Outstanding performance · Software Development High School', line: 'Academic recognition for the third year of technical high school.' },
  },
];
