/**
 * Tux en vóxeles: el sprite de 16×17 extruido con una panza redondeada, sobre un bloque de hielo.
 * La cabeza sigue al cursor, se gira arrastrando, salta con un clic y se duerme tras 20 s sin actividad.
 */
import {
  WebGLRenderer, Scene, PerspectiveCamera, HemisphereLight, DirectionalLight, Group, Color, Object3D,
  BoxGeometry, CylinderGeometry, CircleGeometry, InstancedMesh, MeshStandardMaterial, MeshBasicMaterial, Mesh,
} from 'three';
import { AWAKE } from './sprite.js';

const COL = { K: '#262840', W: '#f4f4f8', Y: '#ffb547' };
const NECK = 7; // filas 0–6 = cabeza
const IDLE_MS = 20000;

export function mountTux({ canvas, stage, motionOn, t }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 1, 200);

  scene.add(new HemisphereLight('#c8d3f5', '#1e2030', 1.6));
  const key = new DirectionalLight('#ffffff', 2.4);
  key.position.set(-14, 22, 20);
  scene.add(key);
  const rim = new DirectionalLight('#82aaff', 2.2);
  rim.position.set(14, 10, -16);
  scene.add(rim);

  /* ── Tux ── */
  const tux = new Group();
  const head = new Group();
  const body = new Group();
  head.position.y = 17 - NECK; // pivote en el cuello
  tux.add(body, head);

  const geo = new BoxGeometry(0.94, 0.94, 0.94);
  const mat = new MeshStandardMaterial({ roughness: 0.55, metalness: 0.05 });
  const cells = { head: [], body: [] };
  const eyeIdx = []; // [índice, fila, col, z] de los vóxeles frontales de los ojos
  const W = AWAKE[0].length;
  const cx = (W - 1) / 2;

  AWAKE.forEach((row, y) => {
    [...row].forEach((c, x) => {
      if (c === '.') return;
      const a = Math.max(0, 1 - ((x - cx) / (cx + 1.2)) ** 2);
      const feet = y >= 15;
      const hz = feet ? 1 : 1 + Math.round(3 * Math.sqrt(a));
      const z0 = feet ? -1 : -hz;
      const front = feet ? hz + 1 : hz + (c === 'W' && y > NECK ? 1 : 0);
      const isHead = y < NECK;
      for (let z = z0; z <= front; z++) {
        const color = z === front || c === 'Y' ? COL[c] : COL.K;
        const pos = [x - cx, 17 - y - (isHead ? 17 - NECK : 0), z];
        const list = isHead ? cells.head : cells.body;
        if (isHead && z === front && (y === 3 || y === 4) && [5, 6, 9, 10].includes(x)) eyeIdx.push([list.length, y, x]);
        list.push({ pos, color });
      }
      // el pico sobresale
      if (c === 'Y' && y >= 5 && y <= 6 && x >= 6 && x <= 9) {
        cells.head.push({ pos: [x - cx, 17 - y - (17 - NECK), front + 1], color: COL.Y });
      }
    });
  });

  function build(list, group) {
    const mesh = new InstancedMesh(geo, mat, list.length);
    const o = new Object3D();
    const col = new Color();
    list.forEach((v, i) => {
      o.position.set(...v.pos);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      mesh.setColorAt(i, col.set(v.color));
    });
    group.add(mesh);
    return mesh;
  }
  const headMesh = build(cells.head, head);
  build(cells.body, body);

  function setEyes(open) {
    const col = new Color();
    for (const [i, y, x] of eyeIdx) {
      const awake = AWAKE[y][x] === 'W';
      const closed = y === 4; // ojos cerrados: una línea blanca en la fila 4
      headMesh.setColorAt(i, col.set(open ? (awake ? COL.W : COL.K) : (closed ? COL.W : COL.K)));
    }
    headMesh.instanceColor.needsUpdate = true;
  }

  /* ── hielo ── */
  const ice = new Group();
  const floe = new Mesh(new CylinderGeometry(9.5, 8.4, 2.2, 7), new MeshStandardMaterial({ color: '#cfeaf7', roughness: 0.25, metalness: 0, flatShading: true }));
  floe.position.y = -1.1;
  const top = new Mesh(new CylinderGeometry(9.5, 9.5, 0.2, 7), new MeshStandardMaterial({ color: '#eef8fd', roughness: 0.4, flatShading: true }));
  top.position.y = 0.05;
  const shadow = new Mesh(new CircleGeometry(5.2, 24), new MeshBasicMaterial({ color: '#0b0c14', transparent: true, opacity: 0.18, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.17;
  ice.add(floe, top, shadow);
  tux.position.y = 0.6;

  const world = new Group();
  world.add(ice, tux);
  world.position.y = -8.5;
  scene.add(world);

  /* ── estado ── */
  const BASE_YAW = -0.45;
  let yaw = BASE_YAW, yawVel = 0, dragging = false, dragX = 0, downX = 0, downY = 0;
  let lookX = 0, lookY = 0, headYaw = 0, headPitch = 0;
  let jumpT = -1, asleep = false, lastActive = performance.now();
  const zzz = document.getElementById('zzz');
  const stateEl = document.getElementById('tuxState');
  const coords = document.getElementById('coords');

  function setSleep(v) {
    if (asleep === v) return;
    asleep = v;
    setEyes(!v);
    zzz.classList.toggle('on', v);
    stateEl.textContent = t(v ? 'asleep' : 'awake');
  }
  setEyes(true);
  stateEl.textContent = t('awake');
  addEventListener('langchange', () => (stateEl.textContent = t(asleep ? 'asleep' : 'awake')));
  const activity = () => { lastActive = performance.now(); if (asleep) setSleep(false); };

  addEventListener('pointermove', (e) => {
    activity();
    const r = canvas.getBoundingClientRect();
    lookX = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width * 0.9)));
    lookY = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * 0.42)) / (r.height * 0.9)));
    coords.textContent = `x ${lookX.toFixed(2)} · y ${(-lookY).toFixed(2)}`;
    if (dragging) {
      const dx = e.clientX - dragX;
      dragX = e.clientX;
      yaw += dx * 0.012;
      yawVel = dx * 0.012;
    }
  }, { passive: true });
  addEventListener('keydown', activity);
  addEventListener('scroll', activity, { passive: true });

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    dragX = downX = e.clientX;
    downY = e.clientY;
    canvas.classList.add('is-drag');
    canvas.setPointerCapture(e.pointerId);
  });
  const release = (e) => {
    if (!dragging) return;
    dragging = false;
    canvas.classList.remove('is-drag');
    if (Math.hypot(e.clientX - downX, e.clientY - downY) < 5) jumpT = 0;
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.tabIndex = 0;
  canvas.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.stopPropagation(); jumpT = 0; } });

  /* ── tamaño ── */
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const dist = 55 / Math.min(1, camera.aspect * 1.05); // más cerca = Tux un poco más grande (antes 62)
    camera.position.set(0, 9, dist);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  /* ── bucle (solo mientras se ve) ── */
  let visible = true, raf = 0, prev = performance.now();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop(); }).observe(stage);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) loop(); });

  function loop() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(frame);
  }
  function frame(now) {
    const dt = Math.min(0.05, (now - prev) / 1000);
    prev = now;
    const moving = motionOn();
    if (!asleep && now - lastActive > IDLE_MS) setSleep(true);

    // giro: inercia y vuelta suave a la pose de 3/4
    if (!dragging) {
      yaw += yawVel;
      yawVel *= 0.92;
      if (Math.abs(yawVel) < 0.001) yaw += (BASE_YAW - yaw) * Math.min(1, dt * 1.2);
    }
    tux.rotation.y = yaw;
    ice.rotation.y = yaw * 0.35;

    // cabeza: mira al cursor (o se inclina dormida)
    const ty = asleep ? 0 : lookX * 0.7;
    const tp = asleep ? 0.32 : lookY * 0.35;
    headYaw += (ty - headYaw) * Math.min(1, dt * 6);
    headPitch += (tp - headPitch) * Math.min(1, dt * 6);
    head.rotation.set(headPitch, headYaw, asleep ? 0.12 : 0);

    // flotar
    const t = now / 1000;
    world.position.y = -8.5 + (moving ? Math.sin(t * 1.4) * 0.35 : 0);
    world.rotation.z = moving ? Math.sin(t * 0.9) * 0.015 : 0;

    // salto con un clic
    if (jumpT >= 0) {
      jumpT += dt / (moving ? 0.7 : 0.35);
      const p = Math.min(1, jumpT);
      const hgt = Math.sin(p * Math.PI) * 6;
      tux.position.y = 0.6 + hgt;
      const squash = p < 0.12 ? 1 - p * 1.6 : 1 + Math.sin(p * Math.PI) * 0.06;
      tux.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
      if (moving) tux.rotation.y = yaw + p * Math.PI * 2;
      shadow.scale.setScalar(1 - hgt / 12);
      if (p >= 1) { jumpT = -1; tux.position.y = 0.6; tux.scale.set(1, 1, 1); shadow.scale.setScalar(1); }
      activity();
    }

    renderer.render(scene, camera);
    if (visible && !document.hidden) raf = requestAnimationFrame(frame);
  }
  loop();
}
