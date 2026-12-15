/* =========================================================
   PORTAFOLIO — interacción
   ========================================================= */
(function () {
  'use strict';

  // ---------- Configuración rápida ----------
  const CONFIG = {
    timeZone: 'America/El_Salvador',  // zona horaria del reloj lateral
    introYears: 'Portafolio 2026',
    introStepMs: 1100,                 // tiempo por proyecto en la intro
    showIntroOncePerSession: true
  };

  // Solo se muestran los proyectos con featured: true (los demás quedan guardados en projects.js)
  const P = (window.PROJECTS || []).filter(p => p.featured);
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = (n) => String(n).padStart(2, '0');
  // Idioma: textos generados (t) y proyectos (L) en el idioma activo
  const t = (es) => (window.I18N ? I18N.t(es) : es);
  const L = (p) => (window.I18N ? I18N.project(p) : p);

  // ---------- Imagen: real o generada ----------
  function artBg(p, variant = 0) {
    if (p.img) return `url("${p.img}")`;
    const h = (p.hue + variant * 37) % 360;
    const h2 = (h + 40) % 360;
    const x = 20 + ((variant * 29 + p.hue) % 60);
    const y = 25 + ((variant * 17 + p.hue) % 50);
    return [
      `radial-gradient(ellipse 30% 45% at ${x}% ${y}%, hsl(${h} 95% 72% / .95), transparent 70%)`,
      `radial-gradient(ellipse 60% 40% at ${100 - x}% ${100 - y / 2}%, hsl(${h2} 90% 50% / .7), transparent 70%)`,
      `repeating-linear-gradient(${90 + variant * 20}deg, rgba(255,255,255,.05) 0 1px, transparent 1px 22px)`,
      `linear-gradient(${140 + variant * 30}deg, hsl(${h} 60% 8%), hsl(${h2} 70% 18%) 60%, #050505)`
    ].join(',');
  }
  function artEl(p, variant = 0, withFill = false) {
    const bg = artBg(p, variant);
    const inner = withFill ? `<span class="fill" style='background:${bg};background-size:cover;background-position:center'></span>` : '';
    return `<div class="art" style='background-image:${bg}'>${inner}</div>`;
  }

  // =========================================================
  // INTRO (reel 3D)
  // =========================================================
  const intro = $('#intro');
  let introTimer = null;

  function buildIntro() {
    const ring = $('#introRing');
    const list = $('#introList');
    const n = P.length;
    const cardW = window.innerWidth < 800 ? 200 : 260;
    const radius = Math.max(Math.round(cardW / 2 / Math.tan(Math.PI / Math.max(n, 3))) + 40, cardW);
    ring.innerHTML = P.map((p, i) =>
      `<div class="intro-card" style='background-image:${artBg(p)};transform:rotateY(${(360 / n) * i}deg) translateZ(${radius}px)'></div>`
    ).join('');
    ring.dataset.radius = radius;
    list.innerHTML = P.map(p => `<li>${p.title}</li>`).join('');
    $('#introTotal').textContent = pad(n);
  }

  function setTitle(text) {
    const el = $('#introTitle');
    el.innerHTML = [...text].map((c, i) =>
      `<span class="ch" style="animation-delay:${i * 18}ms">${c === ' ' ? '&nbsp;' : c}</span>`
    ).join('');
  }

  function playIntro() {
    clearInterval(introTimer); clearTimeout(introTimer);
    document.body.classList.add('is-locked');
    intro.classList.remove('is-out');
    intro.hidden = false;
    const ring = $('#introRing');
    const cards = $$('.intro-card', ring);
    const items = $$('li', $('#introList'));
    const bar = $('#introBar');
    const skip = $('#introSkip');
    const n = P.length;
    const radius = ring.dataset.radius;
    let i = 0;
    skip.textContent = t('Saltar');

    function step() {
      if (i >= n) {
        clearInterval(introTimer);
        setTitle(t(CONFIG.introYears));
        skip.textContent = t('Entrar');
        cards.forEach(c => c.classList.remove('is-on'));
        // se cierra sola: no bloquea la entrada al sitio
        introTimer = setTimeout(closeIntro, reduceMotion ? 300 : 900);
        return;
      }
      ring.style.transform = `translateZ(-${radius}px) rotateY(${-(360 / n) * i}deg)`;
      cards.forEach((c, k) => c.classList.toggle('is-on', k === i));
      items.forEach((li, k) => li.classList.toggle('is-on', k === i));
      $('#introNum').textContent = pad(i + 1);
      setTitle(P[i].title);
      bar.style.transition = 'none';
      bar.style.width = `${(i / n) * 100}%`;
      requestAnimationFrame(() => {
        bar.style.transition = `width ${CONFIG.introStepMs}ms linear`;
        bar.style.width = `${((i + 1) / n) * 100}%`;
      });
      i++;
    }
    step();
    introTimer = setInterval(step, reduceMotion ? 600 : CONFIG.introStepMs);
  }

  function closeIntro() {
    clearInterval(introTimer); clearTimeout(introTimer);
    intro.classList.add('is-out');
    document.body.classList.remove('is-locked');
    sessionStorage.setItem('introSeen', '1');
  }

  buildIntro();
  $('#introSkip').addEventListener('click', closeIntro);
  $('#replayIntro')?.addEventListener('click', playIntro);
  document.addEventListener('keydown', (e) => {
    if (!intro.classList.contains('is-out') && (e.key === 'Escape' || e.key === 'Enter')) closeIntro();
  });
  if (CONFIG.showIntroOncePerSession && sessionStorage.getItem('introSeen')) {
    intro.classList.add('is-out');
  } else {
    playIntro();
  }

  // =========================================================
  // TEMA
  // =========================================================
  // Lámpara colgante: tirar del cordón cambia el tema.
  // Modo claro = de día, lámpara apagada. Modo oscuro = lámpara encendida.
  const lamp = $('#lamp');
  const lampBtn = $('#lampBtn');
  const cordLine = $('#cordLine');
  const cordBeads = $('#cordBeads');
  const cordHandle = $('#cordHandle');
  const lampLabel = $('#lampLabel');
  const ANCHOR = { x: 98, y: 112 };   // punto donde nace el cordón (coordenadas del SVG)
  const REST = 56;                    // largo en reposo
  const MAX_PULL = 70;                // estiramiento máximo
  const THRESHOLD = 26;               // cuánto hay que tirar para cambiar
  let len = REST, ang = 0, vLen = 0, vAng = 0;
  let dragging = false, startX = 0, startY = 0, pulled = 0, moved = false, raf = null;
  let hintSeen = localStorage.getItem('lampHint') === '1';   // la pista desaparece tras el primer tirón

  function isDark() { return document.documentElement.dataset.theme === 'dark'; }
  function syncLamp() {
    lamp.dataset.on = String(isDark());
    lampBtn.setAttribute('aria-label', t(isDark() ? 'Tirar del cordón: apagar la lámpara y cambiar a modo claro' : 'Tirar del cordón: encender la lámpara y cambiar a modo oscuro'));
    lampBtn.title = t(isDark() ? 'Apagar la lámpara' : 'Encender la lámpara');
    lampLabel.textContent = t(isDark() ? 'tira ↓ modo claro' : 'tira ↓ modo oscuro');
  }
  function setTheme(next) {
    document.documentElement.dataset.theme = next;
    localStorage.setItem('theme', next);
    if (!hintSeen) { hintSeen = true; localStorage.setItem('lampHint', '1'); }
    syncLamp();
    lamp.classList.remove('is-switching');
    if (next === 'dark') {               // parpadeo solo al encender
      void lamp.offsetWidth; lamp.classList.add('is-switching');
      setTimeout(() => lamp.classList.remove('is-switching'), 600);
    }
  }
  function toggleTheme() { setTheme(isDark() ? 'light' : 'dark'); }

  function drawCord() {
    const ex = ANCHOR.x + Math.sin(ang) * len;
    const ey = ANCHOR.y + Math.cos(ang) * len;
    cordLine.setAttribute('d', `M${ANCHOR.x} ${ANCHOR.y} L${ex.toFixed(2)} ${ey.toFixed(2)}`);
    // cuentas a lo largo del cordón
    let beads = '';
    for (let d = 9; d < len - 8; d += 8) {
      beads += `<circle cx="${(ANCHOR.x + Math.sin(ang) * d).toFixed(2)}" cy="${(ANCHOR.y + Math.cos(ang) * d).toFixed(2)}" r="1.9"/>`;
    }
    cordBeads.innerHTML = beads;
    // tirador: gota redondeada orientada con el cordón
    const deg = -ang * 180 / Math.PI;
    cordHandle.setAttribute('d', 'M0 0 C -2 4, -9 12, -9 17 A 9 9 0 0 0 9 17 C 9 12, 2 4, 0 0 Z');
    cordHandle.setAttribute('transform', `translate(${ex.toFixed(2)} ${ey.toFixed(2)}) rotate(${deg.toFixed(2)})`);
    // botón y etiqueta siguen al tirador
    const scale = lamp.getBoundingClientRect().width / 140;
    const hx = (ex + Math.sin(ang) * 14) * (140 / 140), hy = (ey + Math.cos(ang) * 14);
    lampBtn.style.transform = `translate(${hx}px, ${hy}px)`;
    lampLabel.style.transform = `translate(${ex - 10}px, ${ey + 32}px) rotate(${deg}deg)`;
    lampLabel.style.opacity = (dragging || hintSeen) ? 0 : 1;
    return scale;
  }

  function springLoop() {
    // resorte amortiguado para el largo y péndulo para el ángulo
    vLen += (-0.22 * (len - REST)) ; vLen *= 0.72; len += vLen;
    vAng += (-0.035 * ang); vAng *= 0.94; ang += vAng;
    drawCord();
    if (Math.abs(len - REST) > 0.05 || Math.abs(vLen) > 0.05 || Math.abs(ang) > 0.002 || Math.abs(vAng) > 0.002) {
      raf = requestAnimationFrame(springLoop);
    } else { len = REST; ang = 0; drawCord(); raf = null; }
  }
  function release(kick) {
    vAng += kick;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(springLoop);
  }

  lampBtn.addEventListener('pointerdown', (e) => {
    dragging = true; moved = false; pulled = 0;
    startX = e.clientX; startY = e.clientY;
    cancelAnimationFrame(raf); raf = null;
    lampBtn.setPointerCapture(e.pointerId);
    lamp.classList.add('is-hover');
  });
  lampBtn.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const scale = lamp.getBoundingClientRect().width / 140;
    const dy = Math.max(0, (e.clientY - startY) / scale);
    const dx = (e.clientX - startX) / scale;
    if (Math.abs(dx) + dy > 3) moved = true;
    pulled = MAX_PULL * (1 - Math.exp(-dy / MAX_PULL));      // resistencia creciente
    len = REST + pulled;
    ang = Math.max(-0.5, Math.min(0.5, Math.atan2(dx, len) * 0.7));
    drawCord();
  });
  function endDrag() {
    if (!dragging) return;
    dragging = false;
    lamp.classList.remove('is-hover');
    if (!moved) { pullOnce(); return; }                       // un clic también tira
    if (pulled >= THRESHOLD) toggleTheme();
    release(ang * -0.02);
  }
  lampBtn.addEventListener('pointerup', endDrag);
  lampBtn.addEventListener('pointercancel', endDrag);
  lampBtn.addEventListener('mouseenter', () => lamp.classList.add('is-hover'));
  lampBtn.addEventListener('mouseleave', () => { if (!dragging) lamp.classList.remove('is-hover'); });
  lampBtn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pullOnce(); }
  });
  lampBtn.addEventListener('click', (e) => e.preventDefault());

  // Animación de un tirón (clic o teclado)
  function pullOnce() {
    cancelAnimationFrame(raf);
    if (reduceMotion) { toggleTheme(); return; }
    const from = len, to = REST + 40, t0 = performance.now();
    (function down(now) {
      const t = Math.min(1, (now - t0) / 140);
      len = from + (to - from) * (1 - Math.pow(1 - t, 3));
      drawCord();
      if (t < 1) raf = requestAnimationFrame(down);
      else { toggleTheme(); release(0.05); }
    })(t0);
  }

  // Pequeño balanceo de invitación al cargar
  syncLamp();
  drawCord();
  if (!reduceMotion) setTimeout(() => release(0.06), 900);

  // =========================================================
  // RELOJ
  // =========================================================
  const tFmt = new Intl.DateTimeFormat('es-SV', { timeZone: CONFIG.timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const dFmt = new Intl.DateTimeFormat('es-SV', { timeZone: CONFIG.timeZone, weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  function tick() {
    const now = new Date();
    $('#clockTime').textContent = tFmt.format(now);
    $('#clockDate').textContent = dFmt.format(now).replace(/\./g, '');
  }
  if ($('#clockTime')) { tick(); setInterval(tick, 1000); }
  $('#year').textContent = new Date().getFullYear();

  // =========================================================
  // PROYECTOS: casos de estudio
  // =========================================================
  const CV_ICON = (n) => `<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const row = (k, v) => v ? `<div class="case-row"><dt>${k}</dt><dd>${v}</dd></div>` : '';
  function renderCases() {
  $('#cases').innerHTML = P.map((p0, i) => {
    const p = L(p0);
    const main = (p.links || [])[0];
    return `
    <article class="case">
      <a class="case-art" href="#p/${p.id}" data-open="${p.id}" aria-label="${t('Ver caso completo de')} ${p.title}">
        <div class="art" style='background-image:${artBg(p)}'></div>
      </a>
      <div class="case-body">
        <p class="case-kicker"><span class="mono">${pad(i + 1)}</span> ${p.type} · ${p.year} · ${p.client}</p>
        <h3 class="case-title">${p.title}</h3>
        <p class="case-summary">${p.summary || p.text[0]}</p>
        <dl class="case-rows">
          ${row(t('Problema'), p.problem)}
          ${row(t('Lo que hice'), p.solution)}
          ${row(t('Resultado'), p.result)}
          ${row(t('Seguridad'), p.security)}
        </dl>
        <ul class="case-stack">${p.tools.map(t => `<li>${t}</li>`).join('')}</ul>
        <div class="case-actions">
          <a class="pill pill--solid" href="#p/${p.id}" data-open="${p.id}">${t('Ver caso completo')}</a>
          ${main ? `<a class="pill" href="${main[1]}" target="_blank" rel="noopener">${main[0]} ${CV_ICON('arrow')}</a>` : ''}
        </div>
      </div>
    </article>`;
  }).join('');
  }
  renderCases();

  // =========================================================
  // BARRA DE REDES (móvil): se oculta al bajar y vuelve al subir
  // =========================================================
  const dock = $('.dock');
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    const nearEnd = innerHeight + y > document.documentElement.scrollHeight - 160;
    if (dock) dock.classList.toggle('is-away', y > lastY && y > 240 && !nearEnd);
    lastY = y;
  }, { passive: true });

  // =========================================================
  // FICHA DE PROYECTO
  // =========================================================
  const sheet = $('#sheet');
  let current = -1;
  let lastFocus = null;

  function openProject(id) {
    const idx = P.findIndex(p => p.id === id);
    if (idx < 0) return;
    current = idx;
    const p = L(P[idx]);
    $('#sheetKicker').textContent = `${p.year} · ${p.type} · ${p.client}`;
    $('#sheetTitle').textContent = p.title;
    $('#sheetText').innerHTML = p.text.map(t => `<p>${t}</p>`).join('');
    $('#sheetMeta').innerHTML = `
      <dt>${t('Cliente')}</dt><dd>${p.client}</dd>
      <dt>${t('Rol')}</dt><dd>${p.role}</dd>
      <dt>${t('Duración')}</dt><dd>${p.duration}</dd>
      <dt>Stack</dt><dd>${p.tools.join('<br>')}</dd>`;
    $('#sheetLinks').innerHTML = (p.links || []).map(([t, u]) =>
      `<a class="pill" href="${u}" target="_blank" rel="noopener">${t} ↗</a>`).join('');
    const gallery = (p.gallery && p.gallery.length)
      ? p.gallery.map(src => artEl({ ...p, img: src }))
      : [0, 1, 2].map(v => artEl(p, v));
    $('#sheetGallery').innerHTML = gallery.join('');
    if (sheet.hidden) lastFocus = document.activeElement;
    sheet.hidden = false;
    document.body.classList.add('is-locked');
    $('.sheet-panel').scrollTop = 0;
    // reinicia la animación de entrada
    const panel = $('.sheet-panel'); panel.style.animation = 'none'; panel.offsetHeight; panel.style.animation = '';
    $('#sheetClose').focus();
  }
  function closeProject() {
    sheet.hidden = true;
    document.body.classList.remove('is-locked');
    if (location.hash.startsWith('#p/')) history.replaceState(null, '', location.pathname + location.search);
    if (lastFocus) lastFocus.focus();
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-open]');
    if (!a) return;
    e.preventDefault();
    history.replaceState(null, '', `#p/${a.dataset.open}`);
    openProject(a.dataset.open);
  });
  $('#sheetClose').addEventListener('click', closeProject);
  sheet.addEventListener('click', (e) => { if (e.target === sheet) closeProject(); });
  const go = (d) => {
    const p = P[(current + d + P.length) % P.length];
    history.replaceState(null, '', `#p/${p.id}`);
    openProject(p.id);
  };
  $('#sheetPrev').addEventListener('click', () => go(-1));
  $('#sheetNext').addEventListener('click', () => go(1));
  document.addEventListener('keydown', (e) => {
    if (sheet.hidden) return;
    if (e.key === 'Escape') closeProject();
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
  });
  if (location.hash.startsWith('#p/')) {
    closeIntro();
    openProject(location.hash.slice(3));
  }

  // =========================================================
  // RETRATO: filtros
  // =========================================================
  $$('[data-pf]').forEach(b => b.addEventListener('click', () => {
    $$('[data-pf]').forEach(x => x.classList.toggle('is-on', x === b));
    $('#portrait').dataset.filter = b.dataset.pf;
  }));

  // =========================================================
  // NAVEGACIÓN: menú móvil, desplegable, enlace activo
  // =========================================================
  const nav = $('#nav');
  const menuBtn = $('#menuBtn');
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) { nav.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  });
  const drop = $('.drop');
  $('.drop-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    const open = drop.classList.toggle('is-open');
    e.currentTarget.setAttribute('aria-expanded', open);
  });
  document.addEventListener('click', () => drop.classList.remove('is-open'));

  const navLinks = $$('.nav > a');
  const secObs = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === `#${en.target.id}`));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  navLinks.forEach(a => { const s = $(a.getAttribute('href')); if (s) secObs.observe(s); });

  // Borde de la cabecera al hacer scroll
  const topbar = $('.topbar');
  const onScroll = () => {
    topbar.classList.toggle('is-scrolled', scrollY > 8);
    if (scrollY < innerHeight * 0.5) navLinks.forEach(a => a.classList.remove('is-active'));
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#contacto'));
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // =========================================================
  // APARICIÓN AL HACER SCROLL
  // =========================================================
  const revObs = new IntersectionObserver((entries) => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-in'); revObs.unobserve(en.target); } });
  }, { threshold: 0.08 });
  $$('.reveal').forEach(el => revObs.observe(el));

  // Al cambiar de idioma: rehacer lo que genera este archivo
  window.I18N?.onChange(() => {
    renderCases();
    syncLamp();
    if (!sheet.hidden && current >= 0) openProject(P[current].id);
  });

  // =========================================================
  // ESFERA DE PUNTOS (fondo de Contacto: trabajo remoto, desde cualquier lugar)
  // =========================================================
  const cv = $('#globe');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const N = 900;
  const pts = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = golden * i;
    pts.push([Math.cos(t) * r, y, Math.sin(t) * r]);
  }
  let rot = 0, tiltX = 0.35, targetTilt = 0.35, spinBoost = 0;
  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = cv.clientWidth, h = cv.clientHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  size();
  addEventListener('resize', size);
  document.addEventListener('mousemove', (e) => {
    targetTilt = 0.35 + (e.clientY / innerHeight - 0.5) * 0.5;
    spinBoost = (e.clientX / innerWidth - 0.5) * 0.004;
  });
  function hexToRgb(h) {
    const m = h.replace('#', '').match(/.{2}/g) || ['6f', '6d', 'e9'];
    return m.map(x => parseInt(x, 16));
  }
  function draw() {
    const w = cv.clientWidth, h = cv.clientHeight;
    const R = Math.min(w, h) * 0.44;
    const cs = getComputedStyle(document.documentElement);
    const ca = hexToRgb(cs.getPropertyValue('--globe-a').trim() || '#6f6de9');
    const cb = hexToRgb(cs.getPropertyValue('--globe-b').trim() || '#9e23b2');
    ctx.clearRect(0, 0, w, h);
    tiltX += (targetTilt - tiltX) * 0.05;
    const cr = Math.cos(rot), sr = Math.sin(rot), ct = Math.cos(tiltX), st = Math.sin(tiltX);
    for (const [x, y, z] of pts) {
      const x1 = x * cr - z * sr, z1 = x * sr + z * cr;
      const y2 = y * ct - z1 * st, z2 = y * st + z1 * ct;
      const depth = (z2 + 1) / 2;
      ctx.globalAlpha = 0.08 + depth * 0.62;
      ctx.fillStyle = `rgb(${Math.round(ca[0] + (cb[0] - ca[0]) * depth)},${Math.round(ca[1] + (cb[1] - ca[1]) * depth)},${Math.round(ca[2] + (cb[2] - ca[2]) * depth)})`;
      const s = 0.9 + depth * 1.9;
      ctx.fillRect(w / 2 + x1 * R, h / 2 + y2 * R, s, s);
    }
    ctx.globalAlpha = 1;
    rot += 0.0018 + spinBoost;
    if (!reduceMotion && globeVisible) requestAnimationFrame(draw);
    else globeRunning = false;
  }
  // solo se anima cuando la sección está en pantalla
  let globeVisible = false, globeRunning = false;
  new IntersectionObserver(([en]) => {
    globeVisible = en.isIntersecting;
    if (globeVisible && !globeRunning) { globeRunning = true; size(); draw(); }
  }).observe(cv);
  draw();
})();
