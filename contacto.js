import { LINKS, TOPICS } from './contacto-data.js';

let ctx = null; // { lang, motionOn, toast }
const DRAFT = 'kp-mail-draft';
const MAX = 2000;

const L = {
  es: {
    title: 'Escríbeme', intro: 'Para ofertas, proyectos o solo para saludar. Escríbeme por el formulario o por donde prefieras.',
    links: 'Redes y contacto', copy: 'copiar', copied: 'Correo copiado al portapapeles.',
    wk: {
      title: 'which-key', press: 'pulsa una tecla', tap: 'toca una opción', leader: 'líder', copiedLine: 'correo copiado', opening: 'abriendo',
      rows: { g: ['GitHub', 'repos y proyectos'], l: ['LinkedIn', 'experiencia y recomendaciones'], m: ['Copiar correo', null], c: ['Descargar CV', 'PDF · 1 página'], i: ['Escribir mensaje', 'abre el formulario de al lado'] },
      help: 'dentro del panel, o tras <kbd>\\</kbd> en cualquier parte',
    },
    svAt: (h) => `${h} en Sonsonate`, up: 'despierta', down: 'durmiendo',
    avail: '¿quieres amigar?', dcSub: 'código, arte o música', dcGo: 'copiar usuario', dcCopied: (u) => `Usuario «${u}» copiado: búscame en Discord › Agregar amigo.`, reply: 'suelo responder en menos de 48 h',
    now: (h) => `en Sonsonate son las ${h}`, awake: 'probablemente estoy despierta', asleep: 'seguro estoy dormida (Tux también)',
    http: { win: 'httpie — POST /api/contacto', path: '/api/contacto', keys: { name: 'nombre', email: 'correo', topic: 'asunto', body: 'mensaje' }, enumv: { trabajo: 'trabajo', freelance: 'freelance', colaborar: 'colaborar', hola: 'hola' }, send: '▶ Enviar', res: 'Respuesta', idle: '// pulsa ▶ Enviar o ctrl + enter', sending: '// enviando…', errs: 'errores', reply: 'respuesta', thanks: (n) => `¡Gracias, ${n}! Te respondo pronto.`, proto: '// prototipo: este mensaje no se envió de verdad', fail: 'No se pudo enviar. Prueba de nuevo o escríbeme al correo.', net: 'sin conexión con el servidor', mailSubj: (n, tp) => `Portafolio · ${tp} · ${n}` },
    win: 'neomutt — nuevo mensaje', from: 'De', mailF: 'Correo', to: 'Para', subject: 'Asunto', body: 'Mensaje',
    phName: 'Tu nombre', phMail: 'tu@correo.com', phBody: 'Cuéntame en qué estás pensando…',
    send: ':wq enviar', hint: 'ctrl + enter para enviar', draft: 'borrador guardado', newMsg: 'escribir otro', sample: 'prototipo: el envío es simulado',
    err: { name: 'de: escribe tu nombre (mínimo 2 letras)', email: 'correo: el formato no es válido', body: (n) => `mensaje: muy corto, faltan ${n} caracteres`, max: 'mensaje: supera el límite de 2000 caracteres' },
    smtp: (n, e) => [
      ['c', '$ sendmail -t < mensaje.eml'],
      ['', '220 karlapocasangre.dev ESMTP listo'],
      ['', `250 remitente aceptado &lt;${e}&gt;`],
      ['', '250 destinataria aceptada &lt;karlapocasangre@portafolio&gt;'],
      ['', '354 enviando datos…'],
      ['ok', '250 OK: mensaje en cola'],
      ['ok big', `✓ ¡Gracias, ${n}! Te respondo pronto.`],
      ['m', '# prototipo: este mensaje no se envió de verdad'],
    ],
    invalid: (n) => `✗ ${n} error${n === 1 ? '' : 'es'}: revisa los campos marcados`,
  },
  en: {
    title: 'Write to me', intro: 'For offers, projects or just to say hi. Use the form or whatever channel you prefer.',
    links: 'Links and contact', copy: 'copy', copied: 'Email copied to clipboard.',
    wk: {
      title: 'which-key', press: 'press a key', tap: 'tap an option', leader: 'leader', copiedLine: 'email copied', opening: 'opening',
      rows: { g: ['GitHub', 'repos and projects'], l: ['LinkedIn', 'experience and recommendations'], m: ['Copy email', null], c: ['Download CV', 'PDF · 1 page'], i: ['Write a message', 'opens the form next to it'] },
      help: 'inside the panel, or after <kbd>\\</kbd> anywhere',
    },
    svAt: (h) => `${h} in Sonsonate`, up: 'awake', down: 'asleep',
    avail: 'want to be friends?', dcSub: 'code, art or music', dcGo: 'copy username', dcCopied: (u) => `Username “${u}” copied: find me in Discord › Add Friend.`, reply: 'I usually reply within 48 h',
    now: (h) => `it is ${h} in Sonsonate`, awake: "I'm probably awake", asleep: "I'm surely asleep (so is Tux)",
    http: { win: 'httpie — POST /api/contact', path: '/api/contact', keys: { name: 'name', email: 'email', topic: 'subject', body: 'message' }, enumv: { trabajo: 'job', freelance: 'freelance', colaborar: 'collab', hola: 'hi' }, send: '▶ Send', res: 'Response', idle: '// press ▶ Send or ctrl + enter', sending: '// sending…', errs: 'errors', reply: 'reply', thanks: (n) => `Thanks, ${n}! I'll get back to you soon.`, proto: '// prototype: this message was not really sent', fail: 'Could not send it. Try again or email me.', net: 'could not reach the server', mailSubj: (n, tp) => `Portfolio · ${tp} · ${n}` },
    win: 'neomutt — new message', from: 'From', mailF: 'Email', to: 'To', subject: 'Subject', body: 'Message',
    phName: 'Your name', phMail: 'you@email.com', phBody: "Tell me what you're thinking about…",
    send: ':wq send', hint: 'ctrl + enter to send', draft: 'draft saved', newMsg: 'write another', sample: 'prototype: sending is simulated',
    err: { name: 'from: type your name (at least 2 letters)', email: 'email: invalid format', body: (n) => `message: too short, ${n} more characters`, max: 'message: over the 2000 character limit' },
    smtp: (n, e) => [
      ['c', '$ sendmail -t < message.eml'],
      ['', '220 karlapocasangre.dev ESMTP ready'],
      ['', `250 sender accepted &lt;${e}&gt;`],
      ['', '250 recipient accepted &lt;karlapocasangre@portafolio&gt;'],
      ['', '354 sending data…'],
      ['ok', '250 OK: message queued'],
      ['ok big', `✓ Thanks, ${n}! I'll get back to you soon.`],
      ['m', '# prototype: this message was not really sent'],
    ],
    invalid: (n) => `✗ ${n} error${n === 1 ? '' : 's'}: check the highlighted fields`,
  },
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Enlace a Discord: pon aquí la URL de tu perfil o invitación (p. ej. https://discord.com/users/TU_ID)
// Web3Forms: pega aquí tu access key (https://web3forms.com). Vacía = envío simulado.
// La clave es pública por diseño: solo sirve para enviar a tu correo.
const WEB3FORMS_KEY = 'c8a7ab91-0f75-45a9-ace1-d8d862b80f1e';

const DISCORD = 'haruse8818'; // usuario de Discord (se copia al portapapeles: Discord no tiene enlace público por usuario)
// logo de Discord (Simple Icons)
const DC_PATH = 'M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.211.375-.445.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.058a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .078-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.009c.12.1.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z';

export function mountContact(section, { lang, motionOn, toast }) {
  ctx = { lang, motionOn, toast };
  const t = L[lang];
  section.className = 'ctc';
  section.innerHTML = `<div class="ctc-in">
    <header class="tx-sec-head">
      <span class="tx-eyebrow"><span class="num">08 ──</span> ~/${lang === 'en' ? 'contact' : 'contacto'}</span>
      <h2 class="tx-h2" id="h-contacto">${t.title}</h2>
      <p class="ctc-intro">${t.intro}</p>
    </header>
    <div class="ctc-body">
      <div class="ctc-side">
        <div class="wkp" id="wkPanel" tabindex="-1" aria-label="${t.links}">
          <p class="wkp-title"><span class="wkp-tt">${t.wk.title}</span><span class="wkp-ldr">&lt;${t.wk.leader}&gt; <kbd>\\</kbd></span></p>
          <ul class="wkp-list">${WK.map(([k, host, c], i) => {
            const l = host && LINKS.find((x) => x.host === host);
            const [name, sub] = t.wk.rows[k];
            return `<li style="--i:${i}"><a class="wkp-row c-${c}" data-wk="${k}" href="${l ? l.url.replace('{lang}', ctx.lang) : '#mailForm'}" ${l?.file ? `download="${l.file}"` : l && l.url.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}>
              <kbd class="wkp-key">${k}</kbd><span class="wkp-arr" aria-hidden="true">➜</span>
              <span class="wkp-ico" aria-hidden="true">${ICO[k]}</span>
              <span class="wkp-d"><b>${name}</b><small>${esc(sub ?? l.show)}</small></span>
              <span class="wkp-act" aria-hidden="true">${{ g: '↗', l: '↗', m: '⧉', c: '↓', i: '↵' }[k]}</span>
            </a></li>`;
          }).join('')}</ul>
          <p class="wkp-line" id="wkLine" aria-live="polite"></p>
          <p class="wkp-help">${t.wk.help}</p>
        </div>
        <p class="wkp-status">
          <button type="button" class="seg dc" data-dc aria-label="${t.avail} Discord: ${DISCORD}. ${t.dcGo}">
            <span class="dc-logo" aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="currentColor" d="${DC_PATH}"/></svg></span>
            <span class="dc-txt"><b>${t.avail}</b><small><span class="tx-comment">@</span>${DISCORD} <span class="dc-sep">·</span> ${t.dcSub}</small></span>
            <span class="dc-go">${t.dcGo} <span aria-hidden="true">⧉</span></span>
          </button>
          <span class="seg">${t.reply}</span>
          <span class="seg" id="ctcClock"></span>
        </p>
      </div>

      <form class="mutt http" id="mailForm" novalidate>
        <div class="mutt-bar"><span class="dot r"></span><span class="dot y"></span><span class="dot g"></span><span class="mutt-title">${t.http.win}</span></div>
        <p class="ht-req"><span class="ht-m">POST</span><span class="ht-u">https://karlapocasangre.dev${t.http.path}</span><button type="submit" class="ht-send" id="mailSend">${t.http.send}</button></p>
        <div class="ht-body">
          <p class="ht-h"><span class="k">Content-Type</span>: application/json</p>
          <p class="ht-h"><span class="k">Accept</span>: application/json</p>
          <div class="ht-json">
            <p>{</p>
            <p class="kv"><span class="k">"${t.http.keys.name}"</span>: <span class="q">"</span><input name="name" autocomplete="name" maxlength="80" placeholder="${t.phName}" aria-label="${t.from}" required /><span class="q">"</span>,</p>
            <p class="kv"><span class="k">"${t.http.keys.email}"</span>: <span class="q">"</span><input name="email" type="email" autocomplete="email" maxlength="120" placeholder="${t.phMail}" aria-label="${t.mailF}" required /><span class="q">"</span>,</p>
            <p class="kv"><span class="k">"${t.http.keys.topic}"</span>: <span class="ht-enum" role="radiogroup" aria-label="${t.subject}">${TOPICS.map((o, i) => `<label title="${o[lang]}"><input type="radio" name="topic" value="${o.id}" ${i === 0 ? 'checked' : ''} /><span>"${t.http.enumv[o.id]}"</span></label>`).join('<i aria-hidden="true">|</i>')}</span>,</p>
            <div class="kv ta"><span class="k">"${t.http.keys.body}"</span>: <span class="q">"</span><textarea name="body" rows="5" maxlength="${MAX + 200}" placeholder="${t.phBody}" aria-label="${t.body}" required></textarea><span class="q">"</span></div>
            <p>}</p>
          </div>
        </div>
        <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" />
        <div class="ht-res">
          <p class="ht-rt"><span>${t.http.res}</span><span class="mutt-info" id="mailInfo"></span><span class="sp"></span><span class="mutt-count" id="mailCount">0/${MAX}</span></p>
          <div class="mutt-log ht-log" id="mailLog" role="status" aria-live="polite"><p class="m">${t.http.idle}</p></div>
        </div>
      </form>
    </div>
    ${WEB3FORMS_KEY ? '' : `<p class="ctc-note tx-comment"># ${t.sample}</p>`}
  </div>`;

  const form = section.querySelector('#mailForm');
  // borrador: se guarda mientras escribes (como el swap de vim)
  try {
    const d = JSON.parse(sessionStorage.getItem(DRAFT) || 'null');
    if (d) for (const [k, v] of Object.entries(d)) { const f = form.elements[k]; if (f && k !== 'topic') f.value = v; else if (k === 'topic') form.querySelector(`[value="${v}"]`)?.click(); }
  } catch {}
  let saveT;
  form.addEventListener('input', (e) => {
    count();
    e.target.removeAttribute('aria-invalid');
    clearTimeout(saveT);
    saveT = setTimeout(() => {
      const data = Object.fromEntries(new FormData(form));
      delete data.website;
      try { sessionStorage.setItem(DRAFT, JSON.stringify(data)); } catch {}
      section.querySelector('#mailInfo').textContent = `[+] ${t.draft}`;
    }, 400);
  });
  form.addEventListener('focusin', (e) => { if (e.target.matches('input:not([type=radio]), textarea')) setMode(true); });
  form.addEventListener('focusout', () => setTimeout(() => { if (!form.contains(document.activeElement)) setMode(false); }, 0));
  form.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); form.requestSubmit(); }
  });
  form.addEventListener('submit', (e) => { e.preventDefault(); send(form); });

  section.querySelector('[data-dc]')?.addEventListener('click', async () => {
    const msg = L[ctx.lang].dcCopied(DISCORD);
    try { await navigator.clipboard.writeText(DISCORD); ctx.toast(msg); } catch { ctx.toast(`Discord: ${DISCORD}`); }
  });
  section.querySelector('#wkPanel').addEventListener('click', (e) => {
    const a = e.target.closest('[data-wk]');
    if (!a) return;
    if (a.dataset.wk === 'm' || a.dataset.wk === 'i') e.preventDefault();
    wkAct(a.dataset.wk, { fromClick: true });
  });
  wkIdle();
  count();
  clock();
  clearInterval(mountContact.timer);
  mountContact.timer = setInterval(clock, 30000);
}

/* ───── which-key: teclas dentro del panel o tras la tecla líder «\» en cualquier parte ───── */
const WK = [['g', 'github', 'fg'], ['l', 'linkedin', 'blue'], ['m', 'mail', 'teal'], ['c', 'cv', 'orange'], ['i', null, 'green']];
const ICO = {
  g: '<svg viewBox="0 0 16 16"><path fill="currentColor" d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.33c-2.22.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.71 1.22 1.87.87 2.33.66.07-.52.28-.87.5-1.07-1.77-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 8 0Z"/></svg>',
  l: '<svg viewBox="0 0 16 16"><path fill="currentColor" d="M0 1.15C0 .52.53 0 1.18 0h13.64C15.47 0 16 .52 16 1.15v13.7c0 .63-.53 1.15-1.18 1.15H1.18C.53 16 0 15.48 0 14.85zm4.94 12.24V6.17H2.54v7.22zM3.74 5.18c.84 0 1.36-.55 1.36-1.25-.02-.71-.52-1.25-1.34-1.25S2.4 3.22 2.4 3.93c0 .7.52 1.25 1.32 1.25zm4.9 8.21V9.36c0-.22.02-.43.08-.59.17-.43.57-.88 1.23-.88.87 0 1.21.66 1.21 1.63v3.87h2.4V9.25c0-2.22-1.18-3.25-2.76-3.25-1.27 0-1.84.7-2.16 1.19v.02h-.02l.02-.02V6.17h-2.4c.03.68 0 7.22 0 7.22z"/></svg>',
  m: '<svg viewBox="0 0 24 24"><use href="#i-mail"/></svg>',
  c: '<svg viewBox="0 0 24 24"><use href="#i-download"/></svg>',
  i: '<svg viewBox="0 0 24 24"><use href="#i-pen"/></svg>',
};
let leaderAt = 0, lineT = 0;
function wkLine(html, cls = '') {
  const el = document.getElementById('wkLine');
  if (!el) return;
  el.className = `wkp-line ${cls}`;
  el.innerHTML = html;
}
function wkIdle() {
  const t = L[ctx.lang];
  const touch = matchMedia('(hover: none)').matches;
  wkLine(`<span class="ldr">${touch ? '›' : '\\'}</span> <span class="tx-comment">${touch ? t.wk.tap : t.wk.press}</span><span class="cur" aria-hidden="true"></span>`);
}
async function wkAct(k, { fromClick = false } = {}) {
  const t = L[ctx.lang];
  const a = document.querySelector(`#wkPanel [data-wk="${k}"]`);
  if (!a) return false;
  a.classList.remove('hit'); void a.offsetWidth; a.classList.add('hit');
  clearTimeout(lineT);
  const name = t.wk.rows[k][0];
  if (k === 'm') {
    const mail = LINKS.find((x) => x.host === 'mail').copy;
    try { await navigator.clipboard.writeText(mail); ctx.toast(t.copied); } catch { ctx.toast(mail); }
    wkLine(`<span class="ldr">\\</span> <kbd>m</kbd> <span class="ok">✓ ${t.wk.copiedLine}</span>`, 'done');
  } else if (k === 'i') {
    wkLine(`<span class="ldr">\\</span> <kbd>i</kbd> <span class="ok">→ ${name.toLowerCase()}</span>`, 'done');
    focusMail();
  } else {
    wkLine(`<span class="ldr">\\</span> <kbd>${k}</kbd> <span class="ok">→ ${t.wk.opening} ${name}</span>`, 'done');
    if (!fromClick) { if (a.hasAttribute('download')) a.click(); else window.open(a.href, '_blank', 'noopener'); }
  }
  lineT = setTimeout(wkIdle, 2200);
  return true;
}
// un solo listener para toda la vida de la página (la sección se vuelve a montar al cambiar de idioma)
document.addEventListener('keydown', (e) => {
  const panel = document.getElementById('wkPanel');
  if (!panel || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, textarea, [contenteditable]')) return;
  if (e.key === '\\') {
    e.preventDefault(); e.stopPropagation();
    leaderAt = performance.now();
    clearTimeout(lineT);
    wkLine(`<span class="ldr">\\</span> <span class="tx-comment">…</span><span class="cur" aria-hidden="true"></span>`, 'pending');
    panel.classList.add('armed');
    lineT = setTimeout(() => { panel.classList.remove('armed'); wkIdle(); }, 1600);
    return;
  }
  const inPanel = !!e.target.closest?.('#wkPanel');
  if (inPanel && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
    e.preventDefault();
    const rows = [...panel.querySelectorAll('[data-wk]')];
    const i = rows.indexOf(document.activeElement);
    rows[(i + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length].focus();
    return;
  }
  const armed = performance.now() - leaderAt < 1600;
  if ((inPanel || armed) && WK.some(([k]) => k === e.key)) {
    e.preventDefault(); e.stopPropagation();
    leaderAt = 0;
    panel.classList.remove('armed');
    wkAct(e.key);
  }
}, true);

function setMode(insert) {
  const m = document.getElementById('mailMode');
  if (!m) return;
  m.textContent = insert ? 'INSERT' : 'NORMAL';
  m.classList.toggle('insert', insert);
}
function count() {
  const f = document.getElementById('mailForm');
  const n = f.elements.body.value.length;
  const el = document.getElementById('mailCount');
  el.textContent = `${n}/${MAX}`;
  el.classList.toggle('over', n > MAX);
}
function clock() {
  const el = document.getElementById('ctcClock');
  if (!el) return;
  const t = L[ctx.lang];
  const d = new Date();
  const hm = new Intl.DateTimeFormat('es-SV', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/El_Salvador' }).format(d);
  const h = +hm.slice(0, 2);
  el.innerHTML = `<span class="clk">${t.svAt(hm)}</span> · ${h >= 7 && h < 23 ? `<span class="ok">${t.up}</span>` : `<span class="zz">${t.down}</span>`}`;
}

/** Para el prompt: "mail karla" enfoca el formulario. */
export function focusMail() {
  const f = document.getElementById('mailForm');
  if (!f) return;
  f.scrollIntoView({ behavior: ctx.motionOn() ? 'smooth' : 'auto', block: 'center' });
  setTimeout(() => f.elements.name.focus({ preventScroll: true }), ctx.motionOn() ? 450 : 0);
}

function send(form) {
  const t = L[ctx.lang];
  const h = t.http;
  const log = document.getElementById('mailLog');
  const el = form.elements;
  if (el.website.value) return; // honeypot: un bot llenó el campo oculto
  const errs = [];
  const name = el.name.value.trim(), email = el.email.value.trim(), body = el.body.value.trim();
  if (name.length < 2) errs.push(['name', t.err.name]);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errs.push(['email', t.err.email]);
  if (body.length < 20) errs.push(['body', t.err.body(20 - body.length)]);
  if (body.length > MAX) errs.push(['body', t.err.max]);
  form.querySelectorAll('[aria-invalid]').forEach((x) => x.removeAttribute('aria-invalid'));
  const msg = (m) => esc(m.replace(/^[^:]+:\s*/, ''));
  if (errs.length) {
    errs.forEach(([k]) => el[k].setAttribute('aria-invalid', 'true'));
    log.innerHTML = [['err', 'HTTP/1.1 422 Unprocessable Entity'], ['', '{'], ['', `  <span class="k">"${h.errs}"</span>: {`],
      ...errs.map(([k, m], i) => ['', `    <span class="k">"${h.keys[k]}"</span>: <span class="s">"${msg(m)}"</span>${i < errs.length - 1 ? ',' : ''}`]), ['', '  }'], ['', '}']]
      .map(([c, x]) => `<p class="${c}">${x}</p>`).join('');
    el[errs[0][0]].focus();
    return;
  }
  const btn = document.getElementById('mailSend');
  btn.disabled = true;
  form.classList.add('sending');
  log.innerHTML = `<p class="m">${h.sending}</p>`;
  const topic = form.querySelector('[name="topic"]:checked')?.value || 'hola';
  const first = esc(name.split(' ')[0]);

  // escribe la respuesta línea a línea, como si llegara por la red
  const print = (lines, after) => {
    let i = 0;
    const step = () => {
      if (i === 0) log.innerHTML = '';
      const [cls, txt] = lines[i];
      log.insertAdjacentHTML('beforeend', `<p class="${cls}">${txt}</p>`);
      i++;
      if (i < lines.length) setTimeout(step, ctx.motionOn() ? 120 : 0);
      else after();
    };
    step();
  };
  const okLines = (id, real) => [
    ['ok', `HTTP/1.1 ${real ? '200 OK' : '201 Created'}`],
    ['m', `Date: ${new Date().toUTCString()}`],
    ['', '{'],
    ['', '  <span class="k">"ok"</span>: <span class="b">true</span>,'],
    ['', `  <span class="k">"id"</span>: <span class="s">"${esc(id)}"</span>,`],
    ['', `  <span class="k">"${h.reply}"</span>: <span class="s">"${h.thanks(first)}"</span>`],
    ['', '}'],
    ...(real ? [] : [['m', h.proto]]),
  ];
  const failLines = (status, detail) => [
    ['err', `HTTP/1.1 ${status}`],
    ['', '{'],
    ['', '  <span class="k">"ok"</span>: <span class="b">false</span>,'],
    ['', `  <span class="k">"error"</span>: <span class="s">"${esc(detail)}"</span>`],
    ['', '}'],
    ['m', `// ${h.fail}`],
  ];
  const finish = (ok) => {
    form.classList.remove('sending');
    btn.disabled = false;
    if (!ok) return; // si falla, el mensaje se queda escrito para reintentar
    try { sessionStorage.removeItem(DRAFT); } catch {}
    form.reset();
    count();
    document.getElementById('mailInfo').textContent = '';
    const again = document.createElement('button');
    again.type = 'button';
    again.className = 'tx-chip';
    again.textContent = t.newMsg;
    again.addEventListener('click', () => { log.innerHTML = `<p class="m">${h.idle}</p>`; el.name.focus(); });
    log.append(again);
  };

  // sin clave: envío simulado
  if (!WEB3FORMS_KEY) {
    setTimeout(() => print(okLines(`msg_${Math.random().toString(36).slice(2, 10)}`, false), () => finish(true)), ctx.motionOn() ? 450 : 0);
    return;
  }

  // envío real con Web3Forms
  const topicName = h.enumv[topic] || topic;
  fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      access_key: WEB3FORMS_KEY,
      subject: h.mailSubj(name, topicName),
      from_name: 'Portafolio · karlapocasangre',
      name, email, replyto: email, asunto: topicName, message: body,
      botcheck: '',
    }),
  })
    .then(async (r) => {
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.success) print(okLines(j.data?.id || `msg_${Date.now().toString(36)}`, true), () => finish(true));
      else print(failLines(`${r.status} ${r.statusText || 'Error'}`, j.message || h.fail), () => finish(false));
    })
    .catch(() => print(failLines('503 Service Unavailable', h.net), () => finish(false)));
}
