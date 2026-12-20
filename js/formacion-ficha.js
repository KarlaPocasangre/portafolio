// Ficha de detalles de Formación, al estilo del dashboard de inicio de LazyVim:
// encabezado centrado y una lista de acciones con su tecla (w = sitio web, l = LinkedIn).
// Recibe el modelo común de model() en formacion.js. Color solo en texto, sin fondos de color.

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const host = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/.*$/, '');

export const FL = {
  es: {
    open: 'abrir', where: 'dónde estudié', issuer: 'emitido por', site: 'sitio web', noSite: 'sin sitio web',
    state: 'estado', period: 'periodo', issued: 'emitido', never: 'no vence', serial: 'credencial',
    until: 'hasta', starts: 'inicia en', li: 'ver en LinkedIn',
    chip: { curso: 'en curso', egresada: 'egresada', fin: 'finalizado', prox: 'próximo', cert: 'completado', forja: 'en curso' },
  },
  en: {
    open: 'open', where: 'where I studied', issuer: 'issued by', site: 'website', noSite: 'no website',
    state: 'status', period: 'period', issued: 'issued', never: 'no expiry', serial: 'credential',
    until: 'until', starts: 'starts in', li: 'view on LinkedIn',
    chip: { curso: 'in progress', egresada: 'graduate', fin: 'completed', prox: 'upcoming', cert: 'completed', forja: 'in progress' },
  },
};

// símbolo de cada estado
export const SG = { prox: '○', curso: '●', egresada: '◐', fin: '✓', cert: '✓', forja: '◌' };

const nameS = (m) => `<span class="inv-name" data-name="${esc(m.title)}">${esc(m.title)}</span>`;
const when = (m) => (m.kind_ === 'edu' ? m.period : `${m.issued}${m.life ? ` · ${m.life}` : ''}`);

// una fila del menú: símbolo · descripción · valor · tecla (enlace si lleva href)
function row(m, { ic, label, val, key = '', href = null, icCls = '', li = false }) {
  const inner = `<span class="db-i${icCls}">${ic}</span><span class="db-d${li ? ' lbl' : ''}">${label}</span><span class="db-v">${val}</span><span class="db-k">${key}</span>`;
  return href
    ? `<a class="db-row" href="${href}" target="_blank" rel="noopener"${li ? ` data-verify="${m.id}"` : ''}>${inner}</a>`
    : `<p class="db-row">${inner}</p>`;
}

export function renderFicha(m, t, lang) {
  const f = FL[lang];
  return `<div class="fi db">
    <div class="db-hd"><span class="inv-big sm">${m.icon}</span><p>${nameS(m)}</p><p class="db-sub">${esc(m.inst.name)}</p></div>
    <div class="db-menu">
      ${row(m, { ic: '◆', label: m.kind_ === 'edu' ? f.where : f.issuer, val: esc(m.inst.short || m.inst.name) })}
      ${m.inst.url
        ? row(m, { ic: '↗', label: `${f.open} ${f.site}`, val: host(m.inst.url), key: 'w', href: m.inst.url })
        : row(m, { ic: '↗', label: f.site, val: f.noSite })}
      ${row(m, { ic: SG[m.state], icCls: ` s-${m.state}`, label: f.state, val: `${f.chip[m.state]}${m.note ? ` · ${esc(m.note)}` : ''}` })}
      ${row(m, { ic: '◷', label: m.kind_ === 'edu' ? f.period : f.issued, val: when(m) })}
      ${m.rows.map(([k, v]) => row(m, { ic: '·', label: k, val: v })).join('')}
      ${m.li ? row(m, { ic: 'in', label: f.li, val: 'linkedin.com', key: 'l', href: m.li, li: true }) : ''}
    </div>
    <p class="db-ft">${m.featured ? `<span class="db-star">★</span> ${t.main} · ` : ''}${m.kind} · ${m.fx.join('  ')}</p>
  </div>`;
}
