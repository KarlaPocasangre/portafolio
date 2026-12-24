// Detalle real de cada proyecto (fuentes: README públicos de GitHub, caso de estudio de Fisher y contenido-real.md, dic 2026).
// Cada entrada es una función del idioma: L('texto en español', 'English text') devuelve el que toca.
// Capturas: imágenes reales, de los repositorios públicos (raw.githubusercontent.com) o de img/proyectos/<slug>/; la matriz
// no tiene capturas publicadas, así que se muestra con los datos reales de su documento.

const RAW = (repo, path) => `https://raw.githubusercontent.com/KarlaPocasangre/${repo}/main/${path}`;
const img = (src, url, alt) => ({ kind: 'img', src, url, alt });
const phoneImg = (src, alt) => ({ kind: 'phone-img', src, alt });
const term = (lines) => ({ kind: 'term', body: `<pre>${lines.join('\n')}</pre>` });

/* ── matriz de riesgos: datos reales de «Matriz de Gestión de Riesgos» (ESIT, 2026) ──
   [id, riesgo es, riesgo en, departamento, probabilidad pre, impacto pre, probabilidad post, impacto post, control es, control en] */
const RISKS = [
  ['RD-01', 'Acceso no autorizado al sistema de gestión académica', 'Unauthorized access to the academic management system', 'Gestión Académica / TI', 5, 5, 3, 4, 'autenticación robusta, roles y permisos, revisión periódica de usuarios', 'strong authentication, roles and permissions, periodic user reviews'],
  ['RD-02', 'Exposición o pérdida de datos en bases de datos institucionales', 'Exposure or loss of data in institutional databases', 'Servidores / Sistemas', 4, 5, 3, 4, 'cifrado, respaldos periódicos y acceso restringido', 'encryption, periodic backups and restricted access'],
  ['RD-03', 'Compromiso de servidores por configuraciones inseguras', 'Server compromise through insecure configurations', 'Servidores / Sistemas', 5, 5, 3, 4, 'hardening, actualizaciones y gestión formal de cambios', 'hardening, updates and formal change management'],
  ['RD-04', 'Fallas del firewall que permitan tráfico no autorizado', 'Firewall failures allowing unauthorized traffic', 'Infraestructura / Seguridad', 4, 4, 2, 4, 'reglas documentadas y denegación por defecto', 'documented rules and default deny'],
  ['RD-05', 'Errores de configuración en dispositivos de red', 'Configuration errors in network devices', 'Infraestructura / Red', 4, 3, 2, 3, 'configuraciones estándar y acceso administrativo limitado', 'standard configurations and limited admin access'],
  ['RD-06', 'Explotación de vulnerabilidades en el portal web institucional', 'Exploitation of vulnerabilities in the institutional web portal', 'DMZ / Seguridad', 5, 5, 3, 4, 'portal actualizado y menos servicios expuestos en la DMZ', 'updated portal and fewer services exposed in the DMZ'],
  ['RD-07', 'Interrupción de servicios por mala segmentación de red', 'Service disruption due to poor network segmentation', 'Infraestructura / Red', 3, 4, 2, 4, 'segmentación documentada y servicios críticos separados', 'documented segmentation and isolated critical services'],
  ['RD-08', 'Uso indebido de estaciones de trabajo por usuarios internos', 'Misuse of workstations by internal users', 'Usuarios finales / TI', 3, 3, 2, 3, 'políticas de uso, capacitación y menos privilegios', 'acceptable-use policies, training and fewer privileges'],
  ['RD-09', 'Falta de detección de incidentes por ausencia de monitoreo y logs', 'Undetected incidents due to missing monitoring and logs', 'Seguridad (Blue Team)', 5, 5, 3, 4, 'registro de eventos, revisión de logs y alertas', 'event logging, log review and alerts'],
  ['RD-10', 'Gestión ineficiente de vulnerabilidades que mantenga riesgos activos', 'Inefficient vulnerability management keeping risks active', 'Seguridad / TI', 3, 4, 3, 3, 'proceso formal de gestión de vulnerabilidades', 'formal vulnerability management process'],
];
// nivel según el producto probabilidad × impacto (escala de la matriz 5 × 5 del documento)
const LEVEL = { 1: 'mb', 2: 'mb', 3: 'b', 4: 'm', 5: 'm', 6: 'm', 8: 'm', 9: 'm', 10: 'a', 12: 'a', 15: 'ma', 16: 'ma', 20: 'x', 25: 'x' };
const LVL_NAME = { es: { mb: 'Muy bajo', b: 'Bajo', m: 'Medio', a: 'Alto', ma: 'Muy alto', x: 'Extremo' }, en: { mb: 'Very low', b: 'Low', m: 'Medium', a: 'High', ma: 'Very high', x: 'Extreme' } };
const lvl = (p, i) => LEVEL[p * i];
const htmlShot = (url, body) => ({ kind: 'html', url, body });
function heat(L, when) {
  const lang = L('es', 'en');
  const P = L(['Muy improbable', 'No es probable', 'Posible', 'Probable', 'Muy probable'], ['Very unlikely', 'Unlikely', 'Possible', 'Likely', 'Very likely']);
  const I = L(['Insignificante', 'Menor', 'Significativo', 'Mayor', 'Severo'], ['Insignificant', 'Minor', 'Significant', 'Major', 'Severe']);
  const IS = L(['Insig.', 'Menor', 'Signif.', 'Mayor', 'Severo'], ['Insig.', 'Minor', 'Signif.', 'Major', 'Severe']);
  const at = (p, i) => RISKS.filter((r) => (when === 'pre' ? r[4] === p && r[5] === i : r[6] === p && r[7] === i)).map((r) => r[0].slice(3));
  let rows = '';
  for (let p = 5; p >= 1; p--) {
    rows += `<span class="mx-p">${P[p - 1]} <b>${p}</b></span>`;
    for (let i = 1; i <= 5; i++) {
      const ids = at(p, i), lv = lvl(p, i);
      rows += `<span class="mx-c lv-${lv}${ids.length ? ' hit' : ''}" title="${LVL_NAME[lang][lv]} ${p * i}"><em>${p * i}</em>${ids.length ? `<b>${ids.join(' ')}</b>` : ''}</span>`;
    }
  }
  return `<div class="mx"><span class="mx-axis">${L('probabilidad ↓ · impacto →', 'likelihood ↓ · impact →')}</span>${I.map((x, k) => `<span class="mx-i" title="${x}">${IS[k]}<b>${k + 1}</b></span>`).join('')}${rows}</div>`;
}
function register(L) {
  const lang = L('es', 'en');
  const tag = (p, i) => `<span class="mx-lv lv-${lvl(p, i)}">${LVL_NAME[lang][lvl(p, i)]} ${p * i}</span>`;
  return `<div class="mx-reg"><p class="mx-rh"><span>ID</span><span>${L('riesgo', 'risk')}</span><span>${L('antes', 'before')}</span><span>${L('control', 'control')}</span><span>${L('después', 'after')}</span></p>${RISKS.map((r) => `<p><span class="mx-id">${r[0]}</span><span>${L(r[1], r[2])}<em>${r[3]}</em></span>${tag(r[4], r[5])}<span class="mx-ctl">${L(r[8], r[9])}</span>${tag(r[6], r[7])}</p>`).join('')}</div>`;
}

/* ───────────────────────────── readme + interfaces ───────────────────────────── */
export const DETAILS = {
  'fisher-aquarium': (L) => ({
    client: L('Fisher Aquarium & Pet Shop · Sonsonate', 'Fisher Aquarium & Pet Shop · Sonsonate'),
    role: L('Líder técnica full-stack · equipo de 5', 'Full-stack technical lead · team of 5'),
    time: L('jul – dic 2026 · Implantación de Sistemas, USO', 'Jul – Dec 2026 · Systems Implementation, USO'),
    status: L('piloto: aceptado por el cliente', 'pilot: accepted by the client'),
    problem: L(
      'Una tienda física de mascotas necesitaba vender en línea y centralizar catálogo, pedidos, pagos y solicitudes de servicio. Los requisitos críticos eran impedir la doble venta de la última unidad, aceptar tarjeta, transferencia y Nequi, y excluir los animales vivos, cuya venta en línea es ilegal.',
      'A physical pet store needed to sell online and centralize its catalog, orders, payments and service requests. The critical requirements were preventing the last unit from being sold twice, accepting cards, bank transfers and Nequi, and excluding live animals, which are illegal to sell online.'),
    solution: L([
      'Sitio web, panel de administración y app Android sobre una sola API en NestJS: 69 páginas, 149 manejadores HTTP y 39 modelos de datos.',
      'Checkout validado en el servidor: la API recalcula precio, stock y envío, y responde 409 con una nueva cotización si algún valor cambió.',
      'Reserva de stock con una escritura condicional, dentro de la misma transacción que crea el pedido.',
      'Pagos con tarjeta verificados con la firma del webhook y una consulta a la pasarela; las transferencias pasan por una cola de revisión manual.',
      'Máquina de estados para los pedidos, patrón outbox para no perder correos si falla el envío y segundo factor obligatorio para el personal.',
    ], [
      'Website, admin panel and Android app on a single NestJS API: 69 pages, 149 HTTP handlers and 39 data models.',
      'Server-side checkout validation: the API recalculates price, stock and delivery, and returns 409 with a new quote if any value changed.',
      'Stock reservation with a conditional write, inside the same transaction that creates the order.',
      'Card payments verified with the webhook signature and a lookup at the gateway; bank transfers go through a manual review queue.',
      'State machine for orders, outbox pattern so emails are not lost when a send fails, and mandatory two-factor authentication for staff.',
    ]),
    metrics: L(
      [['2,175', 'pruebas automatizadas en CI'], ['5 → 1', 'pedidos creados al enviar la misma solicitud 5 veces'], ['28 → 0', 'errores por deadlocks'], ['14', 'criterios de aceptación cumplidos']],
      [['2,175', 'automated tests in CI'], ['5 → 1', 'orders created when the same request is sent 5 times'], ['28 → 0', 'deadlock errors'], ['14', 'acceptance criteria met']]),
    screens: [
      { t: L(['Catálogo', 'filtros por mascota, categoría y marca'], ['Catalog', 'filter by pet, category and brand']), ...img(RAW('fisher-aquarium-case-study', 'assets/screenshots/catalog.png'), L('tienda · catálogo', 'store · catalog'), L('Catálogo de productos con filtros', 'Product catalog with filters')) },
      { t: L(['Checkout', 'una página, tres métodos de pago'], ['Checkout', 'one page, three payment methods']), ...img(RAW('fisher-aquarium-case-study', 'assets/screenshots/checkout.png'), L('tienda · pago', 'store · checkout'), L('Checkout con tarjeta, transferencia y Nequi', 'Checkout with card, bank transfer and Nequi')) },
      { t: L(['Revisión de pagos', 'el personal aprueba transferencias desde una cola'], ['Payment review', 'staff approve transfers from a queue']), ...img(RAW('fisher-aquarium-case-study', 'assets/screenshots/admin-payments.png'), L('panel · pagos', 'panel · payments'), L('Cola de transferencias por verificar', 'Queue of transfers awaiting review')) },
      { t: L(['Pedidos', 'búsqueda, filtros y exportación a CSV'], ['Orders', 'search, filters and CSV export']), ...img(RAW('fisher-aquarium-case-study', 'assets/screenshots/admin-orders.png'), L('panel · pedidos', 'panel · orders'), L('Lista de pedidos con estados', 'Order list with statuses')) },
      { t: L(['App Android: catálogo', 'búsqueda, especie y categoría'], ['Android app: catalog', 'search, species and category']), ...phoneImg('/img/proyectos/fisher-aquarium/app-catalogo.webp', L('Catálogo de la app con productos y filtros', 'App catalog with products and filters')) },
      { t: L(['App Android: producto', 'disponibilidad, precio y reseñas'], ['Android app: product', 'availability, price and reviews']), ...phoneImg('/img/proyectos/fisher-aquarium/app-producto.webp', L('Ficha de un producto en la app', 'Product page in the app')) },
      { t: L(['App Android: carrito', 'cantidades y resumen del pedido'], ['Android app: cart', 'quantities and order summary']), ...phoneImg('/img/proyectos/fisher-aquarium/app-carrito.webp', L('Carrito de la app con dos artículos', 'App cart with two items')) },
      { t: L(['App Android: pago', 'transferencia, tarjeta o Nequi'], ['Android app: payment', 'bank transfer, card or Nequi']), ...phoneImg('/img/proyectos/fisher-aquarium/app-pago.webp', L('Paso de pago de la app con tres métodos y el resumen', 'App payment step with three methods and the summary')) },
      { t: L(['App Android: pedido recibido', 'monto exacto y plazo para pagar'], ['Android app: order received', 'exact amount and time left to pay']), ...phoneImg('/img/proyectos/fisher-aquarium/app-pedido.webp', L('Pedido confirmado, pendiente de verificación', 'Confirmed order, pending verification')) },
      { t: L(['App Android: seguimiento', 'cada estado del pedido con su fecha'], ['Android app: tracking', 'each order status with its date']), ...phoneImg('/img/proyectos/fisher-aquarium/app-seguimiento.webp', L('Línea de tiempo con los estados de un pedido', 'Timeline with an order’s statuses')) },
      { t: L(['App Android: servicios', 'guardería, pecera hospital y acuarios'], ['Android app: services', 'pet daycare, hospital tank and aquariums']), ...phoneImg('/img/proyectos/fisher-aquarium/app-servicios.webp', L('Lista de servicios que se pueden solicitar', 'List of services that can be requested')) },
      { t: L(['App Android: adopción', 'adoptar o entregar una mascota'], ['Android app: adoption', 'adopt a pet or give one up']), ...phoneImg('/img/proyectos/fisher-aquarium/app-adopcion.webp', L('Mascotas en adopción dentro de la app', 'Pets up for adoption in the app')) },
    ],
    shotsNote: L('Pedidos, personas y cifras de las capturas son ficticios.', 'Orders, people and figures in the screenshots are fictitious.'),
  }),

  'aegis-home': (L) => ({
    client: L('Meta Global AI Developer Hackathon 2026 · Indie Developer', 'Meta Global AI Developer Hackathon 2026 · Indie Developer'),
    role: L('Individual: idea, diseño, código y pruebas', 'Solo: idea, design, code and testing'),
    time: L('27 oct – 4 nov 2026 · 9 días', 'Oct 27 – Nov 4, 2026 · 9 days'),
    status: L('MVP en línea', 'live MVP'),
    problem: L(
      'Las caídas son la segunda causa mundial de muerte por lesiones no intencionales, y muchas ocurren en casa. Pocas familias de Centroamérica pueden costear una evaluación profesional del hogar, y las herramientas digitales están en inglés y recomiendan productos que no se venden en la región.',
      'Falls are the second leading cause of unintentional injury deaths worldwide, and many happen at home. Few families in Central America can afford a professional home assessment, and the digital tools are in English and recommend products not sold in the region.'),
    solution: L([
      'Análisis de la foto con Muse Spark: identifica los peligros visibles y propone una corrección para cada uno con materiales locales de bajo costo.',
      'Segmentación con SAM 3.1: traza el contorno de cada peligro sobre la foto y calcula el porcentaje del piso visible que ocupa.',
      'Plan de acción ordenado por urgencia, con materiales, costo aproximado y un enlace privado para la familia.',
      'Las fotos no se almacenan: se procesan en memoria y sin metadatos EXIF ni GPS. La salida del modelo se valida con Zod, como cualquier entrada externa.',
      'Interfaz y respuestas del modelo disponibles en español, portugués e inglés.',
    ], [
      'Photo analysis with Muse Spark: it identifies the visible hazards and proposes a fix for each one with low-cost, local materials.',
      'Segmentation with SAM 3.1: it traces each hazard’s outline on the photo and calculates the share of visible floor it covers.',
      'Action plan sorted by urgency, with materials, an estimated cost and a private link for the family.',
      'Photos are not stored: they are processed in memory, without EXIF or GPS metadata. Model output is validated with Zod, like any external input.',
      'Interface and model responses available in Spanish, Portuguese and English.',
    ]),
    metrics: L(
      [['13', 'peligros detectados en 3 hogares reales'], ['8', 'corregidos después'], ['124', 'pruebas automatizadas'], ['0', 'fotos guardadas']],
      [['13', 'hazards found in 3 real homes'], ['8', 'fixed afterwards'], ['124', 'automated tests'], ['0', 'photos stored']]),
    screens: [
      { t: L(['Inicio', 'qué hace la app, con un ejemplo'], ['Home', 'what the app does, with an example']), ...img('/img/proyectos/aegis-home/inicio.jpg', 'aegishome.vercel.app', L('Página de inicio de Aegis Home', 'Aegis Home landing page')) },
      { t: L(['Analizar una habitación', 'una foto propia o una de ejemplo'], ['Analyze a room', 'your own photo or a sample one']), ...img('/img/proyectos/aegis-home/analizar.webp', 'aegishome.vercel.app', L('Formulario para elegir la habitación y la foto', 'Form to choose the room and the photo')) },
      { t: L(['Análisis en curso', 'la app avisa mientras busca los peligros'], ['Analysis in progress', 'the app shows it is looking for hazards']), ...img('/img/proyectos/aegis-home/analizando.webp', 'aegishome.vercel.app', L('Foto de una sala mientras se analiza', 'Living room photo while it is analyzed')) },
      { t: L(['Peligros detectados', 'resumen y contornos sobre la foto'], ['Hazards found', 'summary and outlines on the photo']), ...img('/img/proyectos/aegis-home/peligros.webp', 'aegishome.vercel.app', L('Sala con seis peligros numerados', 'Living room with six numbered hazards')) },
      { t: L(['Detalle por peligro', 'piso que ocupa, qué hacer y costo'], ['Detail per hazard', 'floor covered, what to do and cost']), ...img('/img/proyectos/aegis-home/detalle-peligros.webp', 'aegishome.vercel.app', L('Lista de peligros con prioridad, solución y costo', 'List of hazards with priority, fix and cost')) },
      { t: L(['Plan de acción', 'ordenado por prioridad, con avance'], ['Action plan', 'sorted by priority, with progress']), ...img('/img/proyectos/aegis-home/plan.webp', 'aegishome.vercel.app', L('Plan de acción con los arreglos pendientes', 'Action plan with the pending fixes')) },
      { t: L(['Configuración', 'idioma, tema, enlace familiar y borrado de datos'], ['Settings', 'language, theme, family link and data deletion']), ...img('/img/proyectos/aegis-home/configuracion.webp', 'aegishome.vercel.app', L('Pantalla de configuración; el enlace privado está oculto', 'Settings screen; the private link is hidden')) },
      { t: L(['Hogar 1 analizado', 'SAM marca botas, alfombra, silla y ventilador'], ['Home 1 analyzed', 'SAM outlines boots, rug, chair and fan']), ...img(RAW('aegis-home', 'docs/images/home-1.jpg'), 'aegishome.vercel.app', L('Habitación con los peligros marcados', 'Room with hazards outlined')) },
      { t: L(['Antes y después', 'lo que la familia corrigió'], ['Before and after', 'what the family fixed']), ...img(RAW('aegis-home', 'docs/images/home-1-before-after.jpg'), 'aegishome.vercel.app', L('Comparación antes y después del hogar 1', 'Home 1 before and after')) },
      { t: L(['En el teléfono', 'contornos y botón para contactar a un familiar'], ['On a phone', 'outlines and a button to contact a relative']), ...phoneImg(RAW('aegis-home', 'docs/images/mobile-plan.jpg'), L('Vista en el teléfono', 'Phone view')) },
    ],
  }),

  incubase: (L) => ({
    client: L('Vivero de tortugas marinas · Los Cóbanos', 'Sea turtle hatchery · Los Cóbanos'),
    role: L('Líder técnica y full-stack · equipo de 5', 'Technical lead and full-stack · team of 5'),
    time: L('mar – jun 2026 · Análisis de Sistemas, USO', 'Mar – Jun 2026 · Systems Analysis, USO'),
    status: L('proyecto académico entregado', 'delivered academic project'),
    problem: L(
      'Los viveros de conservación llevan sus registros en papel o en hojas de cálculo dispersas. Eso dificulta la trazabilidad de cada nido, la detección temprana de temperaturas de riesgo y el cálculo de estadísticas confiables de eclosión.',
      'Conservation hatcheries keep their records on paper or in scattered spreadsheets. This hinders the traceability of each nest, the early detection of risky temperatures and the calculation of reliable hatching statistics.'),
    solution: L([
      'Cuadrícula de 6 × 8 sectores por corral, con código automático por nido (NID-0001) y validación del protocolo de llenado.',
      'Registro de temperatura por profundidad, con alertas automáticas en 3 niveles: media, alta y crítica.',
      'Tarea programada a las 06:00 que identifica los nidos próximos a eclosionar (40 días) y genera su alerta.',
      'Registro de eclosiones, liberaciones según la marea y exhumaciones, con exportación a PDF y Excel.',
      'Roles de Administrador y Técnico, sesión con JWT en cookie httpOnly, contraseñas con bcrypt y recuperación mediante código por correo.',
    ], [
      'A grid of 6 × 8 sectors per pen, with an automatic code per nest (NID-0001) and fill-protocol validation.',
      'Temperature logging by depth, with automatic alerts at 3 levels: medium, high and critical.',
      'Scheduled job at 06:00 that identifies nests close to hatching (40 days) and generates their alert.',
      'Records of hatchings, tide-based releases and exhumations, with PDF and Excel export.',
      'Admin and Technician roles, JWT sessions in an httpOnly cookie, bcrypt-hashed passwords and recovery by emailed code.',
    ]),
    metrics: L(
      [['6 × 8', 'sectores por corral'], ['3', 'niveles de alerta de temperatura'], ['06:00', 'revisión diaria automática'], ['2', 'roles con permisos distintos']],
      [['6 × 8', 'sectors per pen'], ['3', 'temperature alert levels'], ['06:00', 'automatic daily check'], ['2', 'roles with different permissions']]),
    screens: [
      { t: L(['Dashboard del administrador', 'nidos por estado y alertas por nivel'], ['Admin dashboard', 'nests by status and alerts by level']), ...img('/img/proyectos/incubase/dashboard.webp', L('incubase · dashboard', 'incubase · dashboard'), L('Dashboard con indicadores, nidos por estado y alertas por nivel', 'Dashboard with indicators, nests by status and alerts by level')) },
      { t: L(['Vista de corral', 'cuadrícula de 6 × 8 con la fase de cada nido'], ['Pen view', 'a 6 × 8 grid with each nest’s stage']), ...img('/img/proyectos/incubase/corral.webp', L('incubase · corrales', 'incubase · pens'), L('Cuadrícula de un corral con nidos en distintas fases', 'Pen grid with nests at different stages')) },
      { t: L(['Registro de un nido', 'datos del nido y posición en el corral'], ['Nest registration', 'nest data and position in the pen']), ...img('/img/proyectos/incubase/registro-nido.webp', L('incubase · registro de nidos', 'incubase · nest registration'), L('Formulario de registro con selección de posición', 'Registration form with position picker')) },
      { t: L(['Detalle de un nido', 'huevos, días de incubación y temperatura'], ['Nest details', 'eggs, days of incubation and temperature']), ...img('/img/proyectos/incubase/nido.webp', L('incubase · corrales · nido', 'incubase · pens · nest'), L('Detalle de un nido con huevos, días de incubación y temperatura', 'Nest details with eggs, days of incubation and temperature')) },
      { t: L(['Historial de temperatura', 'promedio por corral y aviso fuera de rango'], ['Temperature history', 'average per pen and out-of-range flag']), ...img('/img/proyectos/incubase/temperatura.webp', L('incubase · temperatura', 'incubase · temperature'), L('Historial de mediciones por corral', 'Measurement history by pen')) },
      { t: L(['Centro de alertas', 'filtros por estado, nivel y tipo'], ['Alert center', 'filters by status, level and type']), ...img('/img/proyectos/incubase/alertas.webp', L('incubase · alertas', 'incubase · alerts'), L('Centro de alertas con filtros y alertas pendientes', 'Alert center with filters and pending alerts')) },
      { t: L(['Registro de nacimientos', 'neonatos vivos y muertos, liberación y marea'], ['Hatching record', 'live and dead hatchlings, release and tide']), ...img('/img/proyectos/incubase/nacimientos.webp', L('incubase · nacimientos', 'incubase · hatchings'), L('Formulario de nacimientos con totales calculados', 'Hatching form with calculated totals')) },
      { t: L(['Reportes', 'vista previa y exportación a PDF o Excel'], ['Reports', 'preview and export to PDF or Excel']), ...img('/img/proyectos/incubase/reportes.webp', L('incubase · reportes', 'incubase · reports'), L('Centro de reportes con filtros y opciones de exportación', 'Report center with filters and export options')) },
      { t: L(['En el teléfono', 'la vista de corral en pantalla pequeña'], ['On a phone', 'the pen view on a small screen']), ...phoneImg('/img/proyectos/incubase/corral-movil.webp', L('Vista de corral en un teléfono', 'Pen view on a phone')) },
    ],
    shotsNote: L('Capturas reales de la app, del repositorio. Los registros, personas y cifras que se ven son ficticios.', 'Real screenshots of the app, from the repository. The records, people and figures shown are fictional.'),
  }),

  'matriz-riesgos': (L) => ({
    client: L('Institución educativa (red simulada) · estancia profesional ESIT', 'Educational institution (simulated network) · ESIT internship'),
    role: L('Análisis de vulnerabilidades y gestión de riesgos', 'Vulnerability analysis and risk management'),
    time: '2026',
    status: L('entregado: los 10 riesgos quedan aceptables', 'delivered: all 10 risks end up acceptable'),
    problem: L(
      'La red simulada de una institución educativa incluía activos críticos (gestión académica, bases de datos, servidores, firewall y un portal web en la DMZ) sin una evaluación formal de riesgos. El trabajo consistió en identificar, analizar y evaluar sus vulnerabilidades para priorizar los controles.',
      'The simulated network of an educational institution included critical assets (academic management, databases, servers, firewall and a web portal in the DMZ) with no formal risk assessment. The work consisted of identifying, analyzing and evaluating its vulnerabilities to prioritize the controls.'),
    solution: L([
      'Escenario simulado en Cisco Packet Tracer, con los activos clasificados por departamento.',
      '10 riesgos documentados (RD-01 a RD-10), desde el acceso no autorizado al sistema académico hasta la falta de monitoreo y logs.',
      'Cada riesgo valorado en una matriz 5 × 5: probabilidad (1–5) × impacto (1–5), de «Muy bajo» a «Extremo».',
      'Controles preventivos, detectivos y correctivos, y una segunda valoración de cada riesgo después de mitigar.',
      'Objetivo: fortalecer la confidencialidad, la integridad y la disponibilidad de la información.',
    ], [
      'Scenario simulated in Cisco Packet Tracer, with assets classified by department.',
      '10 risks documented (RD-01 to RD-10), from unauthorized access to the academic system to missing monitoring and logs.',
      'Each risk rated on a 5 × 5 matrix: likelihood (1–5) × impact (1–5), from “Very low” to “Extreme”.',
      'Preventive, detective and corrective controls, and a second rating of each risk after mitigation.',
      'Goal: strengthen the confidentiality, integrity and availability of information.',
    ]),
    metrics: L(
      [['10', 'riesgos evaluados'], ['4 → 0', 'riesgos extremos'], ['181 → 94', 'suma del nivel de riesgo (−48 %)'], ['10/10', 'aceptables tras mitigar']],
      [['10', 'risks assessed'], ['4 → 0', 'extreme risks'], ['181 → 94', 'total risk score (−48%)'], ['10/10', 'acceptable after mitigation']]),
    screens: [
      { t: L(['Antes de mitigar', 'dónde caen los 10 riesgos en la matriz 5 × 5'], ['Before mitigation', 'where the 10 risks fall on the 5 × 5 matrix']), ...htmlShot('matriz-riesgos.xlsx · pre', heat(L, 'pre')) },
      { t: L(['Después de mitigar', 'ningún riesgo queda en «Muy alto» ni «Extremo»'], ['After mitigation', 'no risk stays at “Very high” or “Extreme”']), ...htmlShot('matriz-riesgos.xlsx · post', heat(L, 'post')) },
      { t: L(['Registro de riesgos', 'nivel antes → después de cada control'], ['Risk register', 'level before → after each control']), wide: true, ...htmlShot('matriz-riesgos.xlsx · registro', register(L)) },
    ],
    shotsNote: L('Datos reales de la matriz entregada; aquí se muestran con la paleta del sitio.', 'Real data from the delivered matrix, shown here in the site’s palette.'),
  }),

  mybookshelf: (L) => ({
    client: L('Proyecto personal', 'Personal project'),
    role: L('Individual: frontend, API y base de datos', 'Solo: frontend, API and database'),
    time: '2026',
    status: L('código abierto en GitHub', 'open source on GitHub'),
    problem: L(
      'Proyecto de práctica para desarrollar una aplicación full-stack completa, con responsabilidades separadas y una estructura que admita nuevas funciones.',
      'Practice project to build a complete full-stack application, with separate responsibilities and a structure that allows new features.'),
    solution: L([
      'CRUD de libros con confirmación al eliminar, marcas de leído y favorito, y filtros por estado.',
      'API REST en Express dividida en capas: rutas, controladores, servicios y acceso a datos con Prisma.',
      'Frontend en React con hooks propios y una capa de servicios que consume la API.',
      'Persistencia en PostgreSQL con un modelo Book y migraciones de Prisma.',
    ], [
      'Book CRUD with delete confirmation, read and favorite flags, and filters by status.',
      'Express REST API split into layers: routes, controllers, services and data access with Prisma.',
      'React frontend with custom hooks and a service layer that consumes the API.',
      'PostgreSQL persistence with a Book model and Prisma migrations.',
    ]),
    metrics: L(
      [['5', 'endpoints REST'], ['4', 'capas en la API'], ['2', 'apps: client y server']],
      [['5', 'REST endpoints'], ['4', 'API layers'], ['2', 'apps: client and server']]),
    screens: [
      { t: L(['La aplicación', 'libros por estado'], ['The app', 'books by status']), ...img('https://github.com/user-attachments/assets/30b92518-5ebf-4be9-8f9c-7d7bc9628968', 'localhost:5173', L('Interfaz de MyBookShelf', 'MyBookShelf interface')) },
      { t: L(['La API', 'endpoints de /api/books'], ['The API', '/api/books endpoints']), ...term([
        ' GET     /api/books       ' + L('lista', 'list'),
        ' GET     /api/books/:id   ' + L('uno', 'one'),
        ' POST    /api/books       ' + L('crear', 'create'),
        ' PUT     /api/books/:id   ' + L('actualizar', 'update'),
        ' DELETE  /api/books/:id   ' + L('eliminar', 'delete')]) },
    ],
  }),
};

/* ───────────── arquitectura por capas, flujo de una petición y decisiones técnicas ─────────────
   tiers: [nombre de la capa, [[nodo, tecnología, rol]], etiqueta de la conexión hacia la capa siguiente] */
export const ARCH = {
  'matriz-riesgos': (L) => ({
    tiers: [
      [L('activos', 'assets'), [[L('Gestión académica', 'Academic management'), L('sistema', 'system'), 'RD-01'], [L('Servidores y BD', 'Servers and DBs'), L('sistemas', 'systems'), 'RD-02 · RD-03'], [L('Red y firewall', 'Network and firewall'), 'Packet Tracer', 'RD-04 · RD-05 · RD-07'], [L('Portal web', 'Web portal'), 'DMZ', 'RD-06'], [L('Usuarios y monitoreo', 'Users and monitoring'), 'Blue Team', 'RD-08 · RD-09 · RD-10']], L('amenazas', 'threats')],
      [L('riesgos', 'risks'), [[L('10 riesgos', '10 risks'), 'RD-01 … RD-10', L('por departamento', 'by department')]], L('probabilidad × impacto', 'likelihood × impact')],
      [L('evaluación', 'assessment'), [[L('Matriz 5 × 5', '5 × 5 matrix'), L('escala 1–25', '1–25 scale'), L('4 extremos · 2 muy altos · 3 altos · 1 medio', '4 extreme · 2 very high · 3 high · 1 medium')]], L('controles', 'controls')],
      [L('tratamiento', 'treatment'), [[L('Preventivos', 'Preventive'), L('hardening · roles', 'hardening · roles'), L('evitan el incidente', 'stop the incident')], [L('Detectivos', 'Detective'), L('logs · alertas', 'logs · alerts'), L('lo detectan a tiempo', 'catch it in time')], [L('Correctivos', 'Corrective'), L('respaldos · parches', 'backups · patches'), L('reducen el daño', 'reduce the damage')]], null],
    ],
    flowT: L('cómo se hizo el análisis', 'how the analysis was done'),
    flow: L([
      'Clasificar los activos de la red simulada por departamento: gestión académica, servidores, infraestructura, DMZ, usuarios y Blue Team.',
      'Identificar las amenazas y documentar 10 riesgos (RD-01 a RD-10).',
      'Valorar cada riesgo con la matriz 5 × 5: probabilidad × impacto, de 1 (Muy bajo) a 25 (Extremo).',
      'Proponer controles para cada riesgo y valorarlo de nuevo después de mitigar: los 10 quedan en «se puede proceder».',
    ], [
      'Classify the simulated network’s assets by department: academic management, servers, infrastructure, DMZ, users and Blue Team.',
      'Identify threats and document 10 risks (RD-01 to RD-10).',
      'Rate each risk on the 5 × 5 matrix: likelihood × impact, from 1 (Very low) to 25 (Extreme).',
      'Propose controls for each risk and rate it again after mitigation: all 10 end up as “can proceed”.',
    ]),
    decisions: L([
      ['Prioridad a los 4 riesgos extremos (25)', 'acceso al sistema académico, servidores mal configurados, portal web en la DMZ y falta de logs: todos bajan a Alto (12).'],
      ['Denegación por defecto en el firewall', 'RD-04 pasa de Muy alto (16) a Medio (8) con reglas documentadas y revisadas.'],
      ['Monitoreo como control detectivo', 'sin logs no es posible detectar ni investigar un incidente: RD-09 baja de Extremo (25) a Alto (12).'],
      ['Reducir la probabilidad además del impacto', 'en 9 de 10 riesgos la mejora proviene de una menor probabilidad de incidente.'],
    ], [
      ['Priority to the 4 extreme risks (25)', 'academic system access, misconfigured servers, the DMZ web portal and missing logs: all drop to High (12).'],
      ['Default deny on the firewall', 'RD-04 goes from Very high (16) to Medium (8) with documented, reviewed rules.'],
      ['Monitoring as a detective control', 'without logs an incident cannot be detected or investigated: RD-09 drops from Extreme (25) to High (12).'],
      ['Reduce likelihood as well as impact', 'in 9 of 10 risks the improvement comes from a lower incident likelihood.'],
    ]),
  }),
  'fisher-aquarium': (L) => ({
    tiers: [
      [L('clientes', 'clients'), [[L('Sitio y panel', 'Website and panel'), 'Next.js', L('tienda y administración', 'store and admin')], ['App Android', 'Kotlin', 'Jetpack Compose']], 'HTTPS'],
      ['API', [['API', 'NestJS', L('pedidos, stock, pagos, auth', 'orders, stock, payments, auth')]], 'Prisma'],
      [L('datos', 'data'), [[L('Base de datos', 'Database'), 'PostgreSQL', L('datos, outbox e idempotencia', 'data, outbox and idempotency')]], null],
      [L('servicios', 'services'), [['Pagos', 'Wompi', L('tarjeta con webhook firmado', 'cards, signed webhook')], [L('Archivos', 'Files'), 'Cloudflare R2', L('imágenes', 'images')], ['Push', 'Firebase', L('notificaciones', 'notifications')], [L('Correo', 'Email'), 'Resend', L('avisos de pedidos', 'order notices')]], null],
    ],
    flow: L([
      'El cliente confirma el pedido desde el sitio o la app.',
      'La API recalcula precio, stock y envío; si algún valor cambió, responde 409 con una nueva cotización.',
      'Una sola transacción crea el pedido, reserva el stock y registra el correo en el outbox.',
      'El pago con tarjeta se confirma con el webhook firmado; las transferencias quedan pendientes de revisión manual.',
    ], [
      'The customer confirms the order on the website or the app.',
      'The API recalculates price, stock and delivery; if any value changed, it returns 409 with a new quote.',
      'A single transaction creates the order, reserves the stock and records the email in the outbox.',
      'Card payments are confirmed by the signed webhook; transfers stay pending until manual review.',
    ]),
    decisions: L([
      ['Monolito modular en lugar de microservicios', 'el pedido, el stock y el carrito se actualizan en una sola transacción.'],
      ['PostgreSQL para outbox e idempotencia', 'evita mantener Redis o una cola aparte en la operación de una tienda pequeña.'],
      ['Llamada a la pasarela fuera de la transacción', 'una respuesta lenta del proveedor no retiene conexiones de la base de datos.'],
      ['Contrato OpenAPI 3.1', 'los tipos del sitio se generan a partir del contrato; un cambio incompatible hace fallar el build.'],
    ], [
      ['Modular monolith instead of microservices', 'the order, the stock and the cart are updated in a single transaction.'],
      ['PostgreSQL for outbox and idempotency', 'avoids maintaining Redis or a separate queue to run a small store.'],
      ['Gateway call outside the transaction', 'a slow provider response does not hold database connections.'],
      ['OpenAPI 3.1 contract', 'the website’s types are generated from the contract; a breaking change fails the build.'],
    ]),
  }),
  'aegis-home': (L) => ({
    tiers: [
      [L('cliente', 'client'), [[L('Navegador', 'Browser'), 'React', L('foto, plan y familia', 'photo, plan and family')]], L('foto reducida', 'resized photo')],
      ['API', [['API', 'Express', L('límites de tasa y tope diario', 'rate limits and daily cap')], [L('Imagen en memoria', 'In-memory image'), 'sharp', L('sin EXIF, 1024 px', 'EXIF stripped, 1024 px')]], L('misma imagen', 'same image')],
      [L('modelos de IA', 'AI models'), [['Muse Spark 1.3', 'Meta', L('peligros en JSON con esquema', 'hazards as schema JSON')], ['SAM 3.1', 'Meta', L('contorno de cada peligro', 'outline of each hazard')]], 'Zod'],
      [L('datos', 'data'), [[L('Base de datos', 'Database'), 'PostgreSQL', L('Neon: texto y regiones, sin fotos', 'Neon: text and regions, no photos')]], null],
    ],
    flow: L([
      'El usuario sube la foto de una habitación; la imagen no se almacena.',
      'La API valida tipo, tamaño y bytes mágicos, elimina EXIF y GPS y reduce la imagen a 1024 px.',
      'Muse Spark devuelve hasta 8 peligros en JSON; SAM 3.1 traza el contorno de cada uno.',
      'Zod valida el resultado y solo se guardan el texto y las regiones; si el modelo falla, la app muestra un resultado de respaldo, identificado como tal.',
    ], [
      'The user uploads a photo of a room; the image is not stored.',
      'The API validates type, size and magic bytes, strips EXIF and GPS and resizes the image to 1024 px.',
      'Muse Spark returns up to 8 hazards as JSON; SAM 3.1 traces each one’s outline.',
      'Zod validates the result and only the text and regions are saved; if the model fails, the app shows a fallback result, labeled as such.',
    ]),
    decisions: L([
      ['Spark primero, SAM por etiqueta', 'cada llamada a SAM corresponde a un solo peligro, así que la relación entre máscara y peligro es directa.'],
      ['Fotos solo en memoria', 'elimina el almacenamiento de imágenes y el riesgo de filtrarlas.'],
      ['Token por hogar en lugar de cuentas', 'las familias acceden sin registrarse; el token es un UUID aleatorio.'],
      ['Tope diario de llamadas en la base de datos', 'el límite de gasto persiste entre reinicios; al alcanzarlo, la app reduce funciones en lugar de seguir consumiendo la API.'],
    ], [
      ['Spark first, then SAM by label', 'each SAM call maps to a single hazard, so the link between mask and hazard is direct.'],
      ['Photos only in memory', 'removes image storage and the risk of leaking them.'],
      ['One token per household instead of accounts', 'families get access without signing up; the token is a random UUID.'],
      ['Daily call cap stored in the database', 'the spending limit persists across restarts; once reached, the app reduces functionality instead of consuming more API calls.'],
    ]),
  }),
  incubase: (L) => ({
    tiers: [
      [L('cliente', 'client'), [['SPA', 'React', L('dashboards por rol', 'dashboards per role')]], L('HTTP + cookie JWT', 'HTTP + JWT cookie')],
      ['API', [['API REST', 'Express', L('rutas → middlewares → servicios', 'routes → middlewares → services')], [L('Tarea diaria', 'Daily job'), 'node-cron', L('nidos próximos a eclosión', 'nests close to hatching')]], 'Prisma'],
      [L('datos y servicios', 'data and services'), [[L('Base de datos', 'Database'), 'PostgreSQL', L('corrales, nidos, temperaturas', 'pens, nests, temperatures')], [L('Correo', 'Email'), 'Nodemailer', L('recuperar contraseña', 'password recovery')]], null],
    ],
    flow: L([
      'El técnico registra una temperatura desde la SPA.',
      'Los middlewares de la API verifican el token y el rol.',
      'El servicio calcula el promedio por profundidad y lo persiste con Prisma.',
      'Si el promedio está fuera del rango seguro, genera una alerta media, alta o crítica.',
    ], [
      'The technician records a temperature from the SPA.',
      'The API middlewares verify the token and the role.',
      'The service calculates the average by depth and persists it with Prisma.',
      'If the average is outside the safe range, it generates a medium, high or critical alert.',
    ]),
    decisions: L([
      ['JWT en cookie httpOnly', 'el token no es accesible desde JavaScript en el navegador.'],
      ['Anulación lógica en lugar de borrado', 'los nidos anulados conservan su historial para las estadísticas.'],
      ['Servicios divididos en consultas, creación, edición y validaciones', 'cada regla del protocolo del vivero se define en un único módulo.'],
    ], [
      ['JWT in an httpOnly cookie', 'the token is not accessible from JavaScript in the browser.'],
      ['Soft void instead of delete', 'voided nests keep their history for statistics.'],
      ['Services split into queries, create, update and validations', 'each hatchery protocol rule is defined in a single module.'],
    ]),
  }),
  mybookshelf: (L) => ({
    tiers: [
      [L('cliente', 'client'), [['App', 'React', L('Vite, hooks y servicios', 'Vite, hooks and services')]], 'REST · Axios'],
      ['API', [[L('Rutas y controladores', 'Routes and controllers'), 'Express', L('HTTP y validación', 'HTTP and validation')], [L('Servicios', 'Services'), 'Node.js', L('lógica de negocio', 'business logic')]], 'Prisma'],
      [L('datos', 'data'), [[L('Base de datos', 'Database'), 'PostgreSQL', L('modelo Book', 'Book model')]], null],
    ],
    flow: L([
      'El usuario marca un libro como leído en React.',
      'Un servicio del frontend llama a PUT /api/books/:id con Axios.',
      'La ruta invoca al controlador, que delega la operación en el servicio.',
      'El servicio actualiza el libro con Prisma en PostgreSQL y devuelve el resultado.',
    ], [
      'The user marks a book as read in React.',
      'A frontend service calls PUT /api/books/:id with Axios.',
      'The route calls the controller, which delegates the operation to the service.',
      'The service updates the book with Prisma in PostgreSQL and returns the result.',
    ]),
    decisions: L([
      ['API dividida en capas', 'los cambios en la base de datos o en las reglas de negocio no afectan a las rutas.'],
      ['Prisma como ORM', 'esquema tipado y migraciones versionadas.'],
    ], [
      ['Layered API', 'changes to the database or the business rules do not affect the routes.'],
      ['Prisma as the ORM', 'a typed schema and versioned migrations.'],
    ]),
  }),
};

/* ───────────── stack agrupado: [grupo, [[tecnología, para qué la usé]]] ───────────── */
export const STACK = {
  'fisher-aquarium': (L) => [
    ['frontend', [['Next.js', L('sitio y panel; tipos generados del contrato OpenAPI', 'website and panel; types generated from the OpenAPI contract')], ['React', L('React 19 con TypeScript', 'React 19 with TypeScript')], ['Tailwind', L('estilos (Tailwind 4)', 'styles (Tailwind 4)')]]],
    ['backend', [['NestJS', L('API modular: pedidos, stock, pagos y auth', 'modular API: orders, stock, payments and auth')], ['Prisma', L('modelo de 39 entidades', '39-entity data model')]]],
    [L('datos', 'data'), [['PostgreSQL', L('datos, outbox de correos y claves de idempotencia', 'data, email outbox and idempotency keys')]]],
    [L('móvil', 'mobile'), [['Kotlin', L('app Android con Jetpack Compose, Hilt y Retrofit', 'Android app with Jetpack Compose, Hilt and Retrofit')]]],
    [L('pruebas', 'testing'), [['Playwright', L('117 pruebas con navegador real contra la API real', '117 real-browser tests against the real API')]]],
    [L('infraestructura', 'infrastructure'), [['Docker', L('API en contenedor', 'containerized API')], ['Vercel', L('sitio y panel', 'website and panel')], ['Railway', 'API']]],
    [L('servicios', 'services'), [['Wompi', L('pagos con tarjeta', 'card payments')], ['Cloudflare R2', L('imágenes', 'images')], ['Firebase', L('notificaciones push', 'push notifications')], ['Resend', L('correo', 'email')], ['Sentry', L('errores', 'errors')]]],
  ],
  'aegis-home': (L) => [
    ['frontend', [['React', L('React 19 con Vite y TypeScript', 'React 19 with Vite and TypeScript')], ['Tailwind', L('estilos y temas claro/oscuro', 'styles and light/dark themes')]]],
    ['backend', [['Express', L('API con helmet, límites de tasa y tope diario', 'API with helmet, rate limits and a daily cap')], ['Zod', L('validar subidas y salida del modelo', 'validate uploads and model output')], ['Prisma', L('hogar → evaluación → habitación → peligro', 'household → assessment → room → hazard')]]],
    [L('datos', 'data'), [['PostgreSQL', L('en Neon; solo texto y regiones', 'on Neon; only text and regions')]]],
    [L('IA', 'AI'), [['Muse Spark', L('detecta peligros y escribe las soluciones', 'finds hazards and writes the fixes')], ['SAM 3.1', L('contornos y porcentaje del piso', 'outlines and floor share')]]],
    [L('pruebas y CI', 'testing and CI'), [['Vitest', L('124 pruebas; PGlite como Postgres en memoria', '124 tests; PGlite as in-memory Postgres')], ['GitHub Actions', L('tipos, lint, pruebas y gitleaks', 'types, lint, tests and gitleaks')]]],
    [L('infraestructura', 'infrastructure'), [['Vercel', 'frontend'], ['Render', 'API']]],
  ],
  incubase: (L) => [
    ['frontend', [['React', L('React 19, Vite y React Router 7', 'React 19, Vite and React Router 7')], ['Tailwind', L('estilos (Tailwind 4)', 'styles (Tailwind 4)')], ['Recharts', L('gráficos de los dashboards', 'dashboard charts')]]],
    ['backend', [['Express', L('API REST en capas', 'layered REST API')], ['Prisma', L('modelo y migraciones', 'data model and migrations')], ['node-cron', L('revisión diaria de nidos', 'daily nest check')], ['Nodemailer', L('códigos de recuperación', 'recovery codes')]]],
    [L('datos', 'data'), [['PostgreSQL', L('corrales, nidos, temperaturas y alertas', 'pens, nests, temperatures and alerts')]]],
    [L('reportes', 'reports'), [['jsPDF', L('exportar a PDF', 'PDF export')], ['ExcelJS', L('exportar a Excel', 'Excel export')]]],
  ],
  'matriz-riesgos': (L) => [
    [L('redes', 'networking'), [['Cisco Packet Tracer', L('red simulada del análisis', 'simulated network for the analysis')]]],
    [L('seguridad', 'security'), [[L('Gestión de riesgos', 'Risk management'), L('matriz impacto × probabilidad', 'impact × likelihood matrix')], [L('Análisis de vulnerabilidades', 'Vulnerability assessment'), L('activos y amenazas de la red', 'network assets and threats')]]],
  ],
  mybookshelf: (L) => [
    ['frontend', [['React', L('Vite, React Router, hooks y servicios', 'Vite, React Router, hooks and services')], ['Bootstrap', L('estilos e íconos', 'styles and icons')]]],
    ['backend', [['Express', L('API en capas', 'layered API')], ['Prisma', L('modelo Book y migraciones', 'Book model and migrations')]]],
    [L('datos', 'data'), [['PostgreSQL', L('persistencia de los libros', 'book storage')]]],
  ],
};
