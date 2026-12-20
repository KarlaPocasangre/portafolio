// Aparición sutil al hacer scroll, común a todo el sitio: cada sección sube 12px y pasa de transparente a visible
// la primera vez que entra en pantalla. Reglas:
// - lo que ya está a la vista al cargar no se anima (sin parpadeo);
// - con las animaciones apagadas (data-motion="off", que también sigue a prefers-reduced-motion) no se hace nada,
//   y si se apagan a mitad de la visita, todo lo pendiente se muestra al instante;
// - sin JavaScript no hay clase .rv, así que el contenido se ve siempre.
const root = document.documentElement;
const on = () => root.dataset.motion !== 'off' && 'IntersectionObserver' in window;
let io = null;
const pending = new Set();

function show(el) { el.classList.add('rv-in'); pending.delete(el); io?.unobserve(el); }
function showAll() { [...pending].forEach(show); }

export function reveal(els) {
  if (!on()) return;
  io ??= new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && show(e.target)), { rootMargin: '0px 0px -8% 0px' });
  for (const el of els) {
    if (!el || el.classList.contains('rv')) continue;
    if (el.getBoundingClientRect().top < innerHeight * 0.92) continue; // ya visible: se queda como está
    el.classList.add('rv');
    pending.add(el);
    io.observe(el);
  }
}

new MutationObserver(() => { if (!on()) showAll(); }).observe(root, { attributes: true, attributeFilter: ['data-motion'] });

// red de seguridad: si el observador no avisa (pestañas en segundo plano, navegadores raros), al hacer scroll
// se revisa lo pendiente; nada se queda invisible
let tick = 0;
addEventListener('scroll', () => {
  if (!pending.size || tick) return;
  tick = setTimeout(() => { tick = 0; pending.forEach((el) => { if (el.getBoundingClientRect().top < innerHeight * 0.92) show(el); }); }, 120);
}, { passive: true });
