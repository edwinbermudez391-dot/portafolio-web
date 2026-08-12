/* =============================================================
   Portfolio · Three.js background scene
   - Partículas geométricas + icosaedro flotante
   - Reacción suave al movimiento del mouse
   - Limpieza completa: resize listener + rAF + unload
   ============================================================= */

import * as THREE from 'three';

// ---------- Configuración ----------
const PARTICLE_COUNT = 1200;
const PARTICLE_RADIUS = 18;

// Estado compartido (necesario para cleanup)
const state = {
  scene: null,
  camera: null,
  renderer: null,
  particles: null,
  particlesGeometry: null,
  icosahedron: null,
  mouse: { x: 0, y: 0, tx: 0, ty: 0 },
  rafId: null,
  resizeHandler: null,
  visibilityHandler: null,
  beforeUnloadHandler: null
};

// ---------- Bootstrap ----------
function init() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) {
    console.warn('[bg] canvas no encontrado, abortando escena 3D.');
    return;
  }

  try {
    setupScene(canvas);
    setupEventListeners();
    animate();
  } catch (err) {
    console.error('[bg] error inicializando escena 3D:', err);
    cleanup();
  }
}

// ---------- Setup escena ----------
function setupScene(canvas) {
  const { scene, camera, renderer } = createCore(canvas);
  state.scene = scene;
  state.camera = camera;
  state.renderer = renderer;

  state.particlesGeometry = createParticles();
  state.particles = new THREE.Points(
    state.particlesGeometry.geo,
    state.particlesGeometry.mat
  );
  scene.add(state.particles);

  state.icosahedron = createIcosahedron();
  scene.add(state.icosahedron);

  // Posición inicial de cámara
  camera.position.set(0, 0, 30);
  camera.lookAt(0, 0, 0);
}

// ---------- Núcleo three.js ----------
function createCore(canvas) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x020617, 0.035);

  const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'low-power'      // ahorra batería en laptops
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.setClearColor(0x000000, 0);

  // Luces mínimas (materiales sin luces también funcionan)
  scene.add(new THREE.AmbientLight(0xffffff, 0.6));
  const dir = new THREE.DirectionalLight(0x22d3ee, 1);
  dir.position.set(5, 5, 5);
  scene.add(dir);

  return { scene, camera, renderer };
}

// ---------- Partículas (esfera de puntos) ----------
function createParticles() {
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const colors    = new Float32Array(PARTICLE_COUNT * 3);

  const c1 = new THREE.Color(0x22d3ee); // cyan
  const c2 = new THREE.Color(0xa78bfa); // violet
  const c3 = new THREE.Color(0xf472b6); // pink

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    // Distribución esférica uniforme
    const r = PARTICLE_RADIUS * Math.cbrt(Math.random());
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    positions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);

    // Color interpolado entre neones
    const t = Math.random();
    const color = t < 0.5
      ? c1.clone().lerp(c2, t * 2)
      : c2.clone().lerp(c3, (t - 0.5) * 2);
    colors[i * 3]     = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color',    new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.08,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    sizeAttenuation: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  return { geo, mat };
}

// ---------- Icosaedro central ----------
function createIcosahedron() {
  const geo = new THREE.IcosahedronGeometry(4, 1);
  const mat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    wireframe: true,
    transparent: true,
    opacity: 0.35,
    emissive: 0x22d3ee,
    emissiveIntensity: 0.25
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, 0, 0);
  return mesh;
}

// ---------- Listeners ----------
function setupEventListeners() {
  // Mouse → objetivo suavizado
  window.addEventListener('mousemove', onMouseMove, { passive: true });

  // Resize con throttle simple via rAF
  state.resizeHandler = onResize;
  window.addEventListener('resize', state.resizeHandler);

  // Pausa cuando la pestaña no es visible (ahorra CPU/GPU)
  state.visibilityHandler = () => {
    if (document.hidden) {
      if (state.rafId !== null) {
        cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }
    } else if (state.rafId === null) {
      animate();
    }
  };
  document.addEventListener('visibilitychange', state.visibilityHandler);

  // Cleanup al cerrar
  state.beforeUnloadHandler = cleanup;
  window.addEventListener('beforeunload', state.beforeUnloadHandler);
}

function onMouseMove(e) {
  state.mouse.tx = (e.clientX / window.innerWidth)  * 2 - 1;
  state.mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
}

function onResize() {
  if (!state.renderer || !state.camera) return;
  state.camera.aspect = window.innerWidth / window.innerHeight;
  state.camera.updateProjectionMatrix();
  state.renderer.setSize(window.innerWidth, window.innerHeight, false);
}

// ---------- Loop ----------
function animate() {
  state.rafId = requestAnimationFrame(animate);

  // Suavizar movimiento del mouse (lerp)
  state.mouse.x += (state.mouse.tx - state.mouse.x) * 0.05;
  state.mouse.y += (state.mouse.ty - state.mouse.y) * 0.05;

  // Partículas: rotación lenta + parallax por mouse
  if (state.particles) {
    state.particles.rotation.y += 0.0008;
    state.particles.rotation.x += 0.0003;
    state.particles.rotation.y += state.mouse.x * 0.0008;
    state.particles.rotation.x += state.mouse.y * 0.0008;
  }

  // Icosaedro: orbita + tilt reactivo
  if (state.icosahedron) {
    const t = performance.now() * 0.0006;
    state.icosahedron.rotation.x = t;
    state.icosahedron.rotation.y = t * 1.3;
    state.icosahedron.rotation.z = state.mouse.x * 0.4;
    state.icosahedron.position.x = state.mouse.x * 2;
    state.icosahedron.position.y = -state.mouse.y * 2;
  }

  // Cámara: leve parallax
  if (state.camera) {
    state.camera.position.x += (state.mouse.x * 3 - state.camera.position.x) * 0.03;
    state.camera.position.y += (-state.mouse.y * 2 - state.camera.position.y) * 0.03;
    state.camera.lookAt(0, 0, 0);
  }

  state.renderer.render(state.scene, state.camera);
}

// ---------- Cleanup completo (anti memory-leaks) ----------
function cleanup() {
  if (state.rafId !== null) {
    cancelAnimationFrame(state.rafId);
    state.rafId = null;
  }

  if (state.resizeHandler) {
    window.removeEventListener('resize', state.resizeHandler);
    state.resizeHandler = null;
  }
  if (state.visibilityHandler) {
    document.removeEventListener('visibilitychange', state.visibilityHandler);
    state.visibilityHandler = null;
  }
  if (state.beforeUnloadHandler) {
    window.removeEventListener('beforeunload', state.beforeUnloadHandler);
    state.beforeUnloadHandler = null;
  }
  window.removeEventListener('mousemove', onMouseMove);

  if (state.particles) {
    state.scene?.remove(state.particles);
    state.particlesGeometry?.geo?.dispose();
    state.particlesGeometry?.mat?.dispose();
    state.particles = null;
  }
  if (state.icosahedron) {
    state.scene?.remove(state.icosahedron);
    state.icosahedron.geometry?.dispose();
    state.icosahedron.material?.dispose();
    state.icosahedron = null;
  }

  if (state.renderer) {
    state.renderer.dispose();
    state.renderer.forceContextLoss?.();
    state.renderer = null;
  }

  state.scene = null;
  state.camera = null;
}

// ---------- Arranque cuando el DOM esté listo ----------
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}

// Año dinámico footer
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
