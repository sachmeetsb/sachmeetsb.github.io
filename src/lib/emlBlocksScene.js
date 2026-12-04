// Lightweight Three.js motion engine for the Kartar Labs feature.
// Engineered for low GPU/CPU overhead:
//  - 36 instanced blocks with fast Lambert shading (no heavy PBR/PointLights)
//  - Capped 30fps render loop + pixel cap (<= 1.25 DPR)
//  - Automatically pauses when offscreen, tab-hidden, or reduced-motion

import * as THREE from 'three';

const BLOCK_COUNT = 36;
const EDGE_COUNT = 42;
const FRAME_INTERVAL_MS = 1000 / 30; // Smooth 30fps cap to keep GPU cool

const PALETTE = {
  saffron: new THREE.Color('#FF5E0E'),
  gold: new THREE.Color('#FFAA70'),
  teal: new THREE.Color('#00BFA5'),
  indigo: new THREE.Color('#7C5CFF'),
};

function hash(i) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function computeFormation(mode) {
  const targets = new Array(BLOCK_COUNT);

  for (let i = 0; i < BLOCK_COUNT; i++) {
    let x = 0;
    let y = 0;
    let z = 0;
    let s = 0.28;
    let col = PALETTE.saffron;

    if (mode === 'substrate') {
      const level = Math.floor(Math.log2(i + 1)); // 0..5
      const posInLevel = i - ((1 << level) - 1);
      const countInLevel = 1 << level;
      const angle = (posInLevel / Math.max(1, countInLevel)) * Math.PI * 2 + level * 0.45;
      const radius = level === 0 ? 0 : 0.78 * level;
      x = Math.cos(angle) * radius;
      z = Math.sin(angle) * radius;
      y = 1.8 - level * 0.78;
      s = level === 0 ? 0.46 : Math.max(0.17, 0.36 - level * 0.04);
      col = level === 0 ? PALETTE.saffron : level % 2 === 1 ? PALETTE.gold : PALETTE.indigo;
    } else if (mode === 'certify') {
      const t = (i / (BLOCK_COUNT - 1)) * 2 - 1;
      const isBox = i % 2 === 1;
      x = t * 3.1;
      y = Math.tanh(t * 2.2) * 1.45 + Math.sin(t * 4.2) * 0.14;
      z = isBox ? 0 : Math.cos(t * 3.0) * 0.3;
      s = isBox ? 0.34 : 0.19;
      col = isBox ? PALETTE.teal : PALETTE.gold;
    } else if (mode === 'bilinear') {
      // 3x3x4 tensor compressing: 18 active rank blocks glow forward
      const ix = i % 3;
      const iy = Math.floor(i / 3) % 3;
      const iz = Math.floor(i / 9);
      const active = i < 18;
      const spread = active ? 0.82 : 1.15;
      x = (ix - 1.0) * spread + (active ? -0.45 : 0.65);
      y = (iy - 1.0) * spread;
      z = (iz - 1.5) * spread * 0.85;
      s = active ? 0.35 : 0.16;
      col = active ? (i % 3 === 0 ? PALETTE.saffron : PALETTE.teal) : PALETTE.indigo;
    } else if (mode === 'integrators') {
      const ring = i % 3;
      const idx = Math.floor(i / 3);
      const theta = (idx / 12) * Math.PI * 2;
      const a = 1.35 + ring * 0.68;
      const b = a * 0.76;
      const tilt = (ring - 1) * 0.42;
      x = Math.cos(theta) * a - 0.3;
      const rz = Math.sin(theta) * b;
      y = rz * Math.sin(tilt) + (ring - 1) * 0.24;
      z = rz * Math.cos(tilt);
      s = ring === 0 ? 0.32 : 0.23;
      col = ring === 0 ? PALETTE.saffron : ring === 1 ? PALETTE.teal : PALETTE.gold;
    } else if (mode === 'qec') {
      // 6x6 rotated surface-code stabilizer checkerboard
      const row = Math.floor(i / 6);
      const colIdx = i % 6;
      const gx = (colIdx - 2.5) * 0.78;
      const gz = (row - 2.5) * 0.78;
      const c45 = Math.SQRT1_2;
      x = (gx - gz) * c45;
      z = (gx + gz) * c45;
      const checker = (row + colIdx) % 2 === 0;
      y = checker ? 0.15 : -0.15;
      s = 0.30;
      col = checker ? PALETTE.saffron : PALETTE.teal;
    } else if (mode === 'quantum') {
      if (i < 20) {
        const rail = i % 4;
        const step = Math.floor(i / 4);
        x = (step - 2.0) * 1.1;
        y = (rail - 1.5) * 0.76;
        z = -0.35;
        s = (step === 1 || step === 3) ? 0.35 : 0.22;
        col = (step === 1 || step === 3) ? PALETTE.teal : PALETTE.gold;
      } else {
        const k = i - 20;
        const phi = (k / 16) * Math.PI * 2;
        x = Math.cos(phi) * 2.15;
        y = Math.sin(phi) * 2.15;
        z = 0.65 + Math.sin(phi * 3) * 0.25;
        s = 0.19;
        col = PALETTE.indigo;
      }
    } else if (mode === 'chips') {
      const row = Math.floor(i / 6);
      const colIdx = i % 6;
      x = (colIdx - 2.5) * 0.78;
      z = (row - 2.5) * 0.68;
      const isCore = row >= 1 && row <= 4 && colIdx >= 1 && colIdx <= 4;
      y = isCore ? 0.30 : -0.05;
      s = isCore ? 0.32 : 0.23;
      col = isCore ? PALETTE.saffron : PALETTE.indigo;
    } else if (mode === 'safety') {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / BLOCK_COUNT);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const anomaly = i < 8;
      const r = anomaly ? 0.85 : 2.1;
      x = r * Math.sin(phi) * Math.cos(theta);
      y = r * Math.cos(phi);
      z = r * Math.sin(phi) * Math.sin(theta);
      s = anomaly ? 0.35 : 0.21;
      col = anomaly ? PALETTE.saffron : i < 16 ? PALETTE.teal : PALETTE.indigo;
    } else {
      const arm = i % 6;
      const idx = Math.floor(i / 6);
      const t = (idx / 6) * Math.PI * 2;
      const baseAngle = (arm / 6) * Math.PI * 2;
      const R = 1.85;
      const r = 0.65;
      x = (R + r * Math.cos(t)) * Math.cos(baseAngle + t * 0.35);
      z = (R + r * Math.cos(t)) * Math.sin(baseAngle + t * 0.35);
      y = r * Math.sin(t) * 1.4;
      s = 0.26;
      col = arm % 2 === 0 ? PALETTE.gold : PALETTE.indigo;
    }

    targets[i] = {
      pos: new THREE.Vector3(x, y, z),
      scale: s,
      color: col.clone(),
      phase: hash(i) * Math.PI * 2,
    };
  }
  return targets;
}

export function attachEmlBlocksScene(canvas, initialMode = 'substrate', { reduced = false } = {}) {
  if (!canvas) return () => {};

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: (window.devicePixelRatio || 1) <= 1.25,
      alpha: true,
      powerPreference: 'default',
    });
  } catch {
    return () => {};
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
  camera.position.set(0, 1.3, 6.6);
  camera.lookAt(0, 0, 0);

  // Fast 2-light Lambert rig (no expensive PointLight per-pixel PBR)
  const ambient = new THREE.AmbientLight('#9A8CD6', 1.15);
  const keyLight = new THREE.DirectionalLight('#FFAA70', 1.9);
  keyLight.position.set(4.5, 6.0, 5.0);
  scene.add(ambient, keyLight);

  const root = new THREE.Group();
  scene.add(root);

  const ringGeo = new THREE.RingGeometry(2.6, 2.63, 48);
  const ringMat = new THREE.MeshBasicMaterial({
    color: '#FFFFFF',
    transparent: true,
    opacity: 0.08,
    side: THREE.DoubleSide,
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.x = Math.PI * 0.42;
  root.add(ringMesh);

  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const boxMat = new THREE.MeshLambertMaterial({
    color: '#FFFFFF',
    emissive: '#1B1136',
    emissiveIntensity: 0.4,
  });
  const blocksMesh = new THREE.InstancedMesh(boxGeo, boxMat, BLOCK_COUNT);
  root.add(blocksMesh);

  const edgeGeo = new THREE.BufferGeometry();
  const edgePositions = new Float32Array(EDGE_COUNT * 2 * 3);
  edgeGeo.setAttribute('position', new THREE.BufferAttribute(edgePositions, 3));
  const edgeMat = new THREE.LineBasicMaterial({
    color: '#FFAA70',
    transparent: true,
    opacity: 0.2,
  });
  const edgeLines = new THREE.LineSegments(edgeGeo, edgeMat);
  root.add(edgeLines);

  let activeMode = initialMode;
  let targets = computeFormation(activeMode);
  const current = targets.map((t) => ({
    pos: t.pos.clone(),
    scale: t.scale,
    color: t.color.clone(),
    phase: t.phase,
  }));

  const dummy = new THREE.Object3D();
  const tmpColor = new THREE.Color();

  let dragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let userRotY = 0;
  let userRotX = 0;
  let paused = Boolean(reduced);
  let visible = true;
  let tabHidden = document.hidden;
  let disposed = false;
  let rafId = 0;

  function resize() {
    if (disposed) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width));
    const h = Math.max(1, Math.floor(rect.height));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    },
    { threshold: 0.02 },
  );
  io.observe(canvas);

  const onVisChange = () => {
    tabHidden = document.hidden;
  };
  document.addEventListener('visibilitychange', onVisChange);

  const onPointerMove = (e) => {
    if (!dragging) return;
    userRotY += (e.clientX - dragStartX) * 0.008;
    userRotX = Math.max(-0.9, Math.min(0.9, userRotX + (e.clientY - dragStartY) * 0.006));
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    if (paused) renderFrame(0.033);
  };
  const onPointerDown = (e) => {
    dragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
  };
  const onPointerUp = () => {
    dragging = false;
  };

  canvas.addEventListener('pointermove', onPointerMove, { passive: true });
  canvas.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });

  let elapsed = 0;
  let lastRenderTime = performance.now();

  function renderFrame(dt) {
    if (!paused) {
      elapsed += dt;
    }

    const lerpAlpha = Math.min(1, dt * 5.0);
    for (let i = 0; i < BLOCK_COUNT; i++) {
      const c = current[i];
      const t = targets[i];
      c.pos.lerp(t.pos, lerpAlpha);
      c.scale += (t.scale - c.scale) * lerpAlpha;
      c.color.lerp(t.color, lerpAlpha);

      const bob = paused ? 0 : Math.sin(elapsed * 1.3 + c.phase) * 0.06;
      dummy.position.set(c.pos.x, c.pos.y + bob, c.pos.z);
      dummy.rotation.set(elapsed * 0.22 + c.phase * 0.3, elapsed * 0.3 + c.phase * 0.2, 0);
      dummy.scale.set(c.scale, c.scale, c.scale);
      dummy.updateMatrix();
      blocksMesh.setMatrixAt(i, dummy.matrix);

      tmpColor.copy(c.color);
      blocksMesh.setColorAt(i, tmpColor);
    }
    blocksMesh.instanceMatrix.needsUpdate = true;
    if (blocksMesh.instanceColor) blocksMesh.instanceColor.needsUpdate = true;

    const posArr = edgeGeo.attributes.position.array;
    for (let e = 0; e < EDGE_COUNT; e++) {
      const aIdx = e < BLOCK_COUNT - 1 ? Math.floor(e / 2) : (e * 5) % BLOCK_COUNT;
      const bIdx = e < BLOCK_COUNT - 1 ? e + 1 : (aIdx + 1) % BLOCK_COUNT;
      const pa = current[aIdx].pos;
      const pb = current[bIdx].pos;
      const base = e * 6;
      posArr[base] = pa.x;
      posArr[base + 1] = pa.y;
      posArr[base + 2] = pa.z;
      posArr[base + 3] = pb.x;
      posArr[base + 4] = pb.y;
      posArr[base + 5] = pb.z;
    }
    edgeGeo.attributes.position.needsUpdate = true;

    const autoYaw = paused ? 0 : elapsed * 0.22;
    root.rotation.y += (autoYaw + userRotY - root.rotation.y) * Math.min(1, dt * 6);
    root.rotation.x += (userRotX - root.rotation.x) * Math.min(1, dt * 6);
    ringMesh.rotation.z = elapsed * 0.1;

    renderer.render(scene, camera);
  }

  function tick(now) {
    if (disposed) return;
    rafId = requestAnimationFrame(tick);
    if (!visible || tabHidden) return;
    const elapsedMs = now - lastRenderTime;
    if (elapsedMs < FRAME_INTERVAL_MS) return;
    lastRenderTime = now;
    const dt = Math.min(0.06, elapsedMs / 1000);
    renderFrame(dt);
  }

  renderFrame(0.033);
  rafId = requestAnimationFrame(tick);

  function dispose() {
    disposed = true;
    cancelAnimationFrame(rafId);
    ro.disconnect();
    io.disconnect();
    document.removeEventListener('visibilitychange', onVisChange);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointerup', onPointerUp);
    boxGeo.dispose();
    boxMat.dispose();
    ringGeo.dispose();
    ringMat.dispose();
    edgeGeo.dispose();
    edgeMat.dispose();
    renderer.dispose();
  }

  dispose.setMode = (nextMode) => {
    if (nextMode && nextMode !== activeMode) {
      activeMode = nextMode;
      targets = computeFormation(nextMode);
      if (paused) renderFrame(0.25);
    }
  };
  dispose.setPaused = (nextPaused) => {
    paused = Boolean(nextPaused);
  };

  return dispose;
}
