// Tema, movimiento e idioma guardados, antes del primer pintado (páginas aparte: no pueden usar el script en línea del inicio por la CSP)
(function () {
  try {
    var r = document.documentElement;
    if (localStorage.getItem('kp-theme') === 'light') r.dataset.theme = 'light';
    var m = localStorage.getItem('kp-motion');
    if (m === 'off' || (m === null && matchMedia('(prefers-reduced-motion: reduce)').matches)) r.dataset.motion = 'off';
    var q = new URLSearchParams(location.search).get('lang');
    var l = q === 'en' || q === 'es' ? q : localStorage.getItem('kp-lang') === 'en' ? 'en' : 'es';
    r.lang = l;
  } catch (e) {}
})();
