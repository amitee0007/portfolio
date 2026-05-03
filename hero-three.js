/**
 * Three.js hero: interactive geometry, particles, raycast hover, click pulse.
 * Respects prefers-reduced-motion.
 */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const container = document.getElementById('hero-canvas');
if (!container) {
  throw new Error('Missing #hero-canvas');
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 120);
camera.position.z = 14;

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x000000, 0);
container.appendChild(renderer.domElement);

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const mainGroup = new THREE.Group();
scene.add(mainGroup);

const ambient = new THREE.AmbientLight(0x6eb5ff, 0.35);
scene.add(ambient);
const key = new THREE.DirectionalLight(0x38bdf8, 1.1);
key.position.set(6, 8, 10);
scene.add(key);
const rim = new THREE.PointLight(0x818cf8, 0.9, 40);
rim.position.set(-8, -4, 6);
scene.add(rim);

function markInteractive(mesh, kind) {
  mesh.userData.interactive = true;
  mesh.userData.kind = kind;
  mesh.userData.hover = 0;
  return mesh;
}

// Wireframe "geospatial core"
const coreGeo = new THREE.IcosahedronGeometry(2.2, 2);
const coreMat = new THREE.MeshStandardMaterial({
  color: 0x0c4a6e,
  emissive: 0x0369a1,
  emissiveIntensity: 0.25,
  metalness: 0.6,
  roughness: 0.35,
  wireframe: false,
});
const core = markInteractive(new THREE.Mesh(coreGeo, coreMat), 'solid');
core.userData.baseEmissive = coreMat.emissiveIntensity;
mainGroup.add(core);

const wireGeo = new THREE.IcosahedronGeometry(2.35, 2);
const wireMat = new THREE.MeshBasicMaterial({
  color: 0x38bdf8,
  wireframe: true,
  transparent: true,
  opacity: 0.35,
});
const wireShell = markInteractive(new THREE.Mesh(wireGeo, wireMat), 'wire');
wireShell.userData.baseOpacity = wireMat.opacity;
mainGroup.add(wireShell);

// Orbital tori
function addTorus(color, scale, rx, ry, rz) {
  const g = new THREE.TorusGeometry(3.2 * scale, 0.04, 12, 128);
  const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55 });
  const mesh = markInteractive(new THREE.Mesh(g, m), 'ring');
  mesh.userData.baseOpacity = m.opacity;
  mesh.userData.baseColor = color;
  mesh.rotation.set(rx, ry, rz);
  mainGroup.add(mesh);
  return mesh;
}

const ringA = addTorus(0x38bdf8, 1, Math.PI / 2, 0, 0);
const ringB = addTorus(0x818cf8, 0.92, 0, Math.PI / 2, 0);
const ringC = addTorus(0x22d3ee, 0.85, Math.PI / 3, Math.PI / 4, Math.PI / 6);

// Extra orbit geometry — raycast targets for richer interaction
const orbitGroup = new THREE.Group();
mainGroup.add(orbitGroup);

const sharedSolid = {
  metalness: 0.75,
  roughness: 0.22,
  emissive: 0x075985,
  emissiveIntensity: 0.35,
};

const knot = markInteractive(
  new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.95, 0.22, 96, 12),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, ...sharedSolid })
  ),
  'solid'
);
knot.userData.baseEmissive = knot.material.emissiveIntensity;
knot.position.set(4.2, 1.1, 2.4);
orbitGroup.add(knot);

const octa = markInteractive(
  new THREE.Mesh(
    new THREE.OctahedronGeometry(0.65, 0),
    new THREE.MeshStandardMaterial({ color: 0x818cf8, ...sharedSolid })
  ),
  'solid'
);
octa.userData.baseEmissive = octa.material.emissiveIntensity;
octa.position.set(-3.8, -0.6, 3.2);
orbitGroup.add(octa);

const cone = markInteractive(
  new THREE.Mesh(
    new THREE.ConeGeometry(0.55, 1.1, 7),
    new THREE.MeshStandardMaterial({ color: 0x22d3ee, ...sharedSolid })
  ),
  'solid'
);
cone.userData.baseEmissive = cone.material.emissiveIntensity;
cone.position.set(2.2, -2.4, -3.5);
cone.rotation.z = Math.PI / 5;
orbitGroup.add(cone);

const boxWire = markInteractive(
  new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 1.15, 1.15),
    new THREE.MeshBasicMaterial({
      color: 0x94a3b8,
      wireframe: true,
      transparent: true,
      opacity: 0.5,
    })
  ),
  'wire'
);
boxWire.userData.baseOpacity = boxWire.material.opacity;
boxWire.position.set(-2.6, 2.1, -2.8);
orbitGroup.add(boxWire);

// Particle field
const COUNT = reducedMotion ? 900 : 3200;
const positions = new Float32Array(COUNT * 3);
const basePositions = new Float32Array(COUNT * 3);
const colors = new Float32Array(COUNT * 3);
const c1 = new THREE.Color(0x38bdf8);
const c2 = new THREE.Color(0x6366f1);
const c3 = new THREE.Color(0x94a3b8);
for (let i = 0; i < COUNT; i++) {
  const r = 8 + Math.random() * 22;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  const x = r * Math.sin(phi) * Math.cos(theta);
  const y = r * Math.sin(phi) * Math.sin(theta);
  const z = r * Math.cos(phi);
  positions[i * 3] = x;
  positions[i * 3 + 1] = y;
  positions[i * 3 + 2] = z;
  basePositions[i * 3] = x;
  basePositions[i * 3 + 1] = y;
  basePositions[i * 3 + 2] = z;
  const mix = Math.random();
  const col =
    mix < 0.33 ? c1.clone().lerp(c2, Math.random()) : mix < 0.66 ? c2.clone().lerp(c3, Math.random()) : c3.clone();
  colors[i * 3] = col.r;
  colors[i * 3 + 1] = col.g;
  colors[i * 3 + 2] = col.b;
}
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
const pMat = new THREE.PointsMaterial({
  size: reducedMotion ? 0.045 : 0.038,
  vertexColors: true,
  transparent: true,
  opacity: 0.85,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const points = new THREE.Points(pGeo, pMat);
mainGroup.add(points);

// Floating shards
const shardGroup = new THREE.Group();
mainGroup.add(shardGroup);
const shardGeo = new THREE.TetrahedronGeometry(0.35, 0);
const shardMat = new THREE.MeshStandardMaterial({
  color: 0x38bdf8,
  metalness: 0.8,
  roughness: 0.2,
  emissive: 0x075985,
  emissiveIntensity: 0.4,
});
const shardMeshes = [];
for (let i = 0; i < 28; i++) {
  const mesh = markInteractive(new THREE.Mesh(shardGeo, shardMat.clone()), 'solid');
  mesh.userData.baseEmissive = mesh.material.emissiveIntensity;
  const a = (i / 28) * Math.PI * 2;
  mesh.position.set(Math.cos(a) * 5.5, Math.sin(a * 2) * 1.8, Math.sin(a) * 5.5);
  mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
  mesh.userData.phase = Math.random() * Math.PI * 2;
  mesh.userData.speed = 0.4 + Math.random() * 0.6;
  shardGroup.add(mesh);
  shardMeshes.push(mesh);
}

const interactiveRoots = [core, wireShell, ringA, ringB, ringC, knot, octa, cone, boxWire, ...shardMeshes];

let targetRotX = 0;
let targetRotY = 0;
let pointerInside = false;
let pulse = 0;
let pulseVel = 0;

function onPointerMove(e) {
  const rect = container.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  pointer.x = x;
  pointer.y = y;
  targetRotY = x * 0.45;
  targetRotX = y * 0.28;
  pointerInside = true;
}

function onPointerLeave() {
  pointerInside = false;
  targetRotX *= 0.5;
  targetRotY *= 0.5;
}

function onPointerDown() {
  pulseVel = reducedMotion ? 0.06 : 0.14;
}

container.addEventListener('pointermove', onPointerMove);
container.addEventListener('pointerleave', onPointerLeave);
container.addEventListener('pointerdown', onPointerDown);

const colorTmp = new THREE.Color();
const ringHoverColor = new THREE.Color(0xffffff);

function applyHover(mesh, t) {
  const u = mesh.userData;
  if (!u.interactive) return;
  if (u.kind === 'solid' && mesh.material.emissiveIntensity !== undefined) {
    const base = u.baseEmissive ?? 0.35;
    mesh.material.emissiveIntensity = base + t * 1.1;
  }
  if (u.kind === 'wire') {
    mesh.material.opacity = (u.baseOpacity ?? 0.35) + t * 0.45;
  }
  if (u.kind === 'ring') {
    mesh.material.opacity = (u.baseOpacity ?? 0.55) + t * 0.35;
    colorTmp.setHex(u.baseColor);
    colorTmp.lerp(ringHoverColor, t * 0.55);
    mesh.material.color.copy(colorTmp);
  }
  if (u.kind !== 'ring') {
    const s = 1 + t * 0.12;
    mesh.scale.setScalar(s);
  } else {
    mesh.scale.setScalar(1);
  }
}

let hoveredObject = null;

function updateRaycast() {
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactiveRoots, false);
  const next = hits.length > 0 ? hits[0].object : null;

  if (next !== hoveredObject) {
    if (hoveredObject) {
      hoveredObject.userData.hover = 0;
      applyHover(hoveredObject, 0);
    }
    hoveredObject = next;
    if (hoveredObject) hoveredObject.userData.hover = 0;
  }

  if (hoveredObject) {
    const target = 1;
    hoveredObject.userData.hover += (target - hoveredObject.userData.hover) * 0.18;
    applyHover(hoveredObject, hoveredObject.userData.hover);
  }

  interactiveRoots.forEach((m) => {
    if (m === hoveredObject) return;
    if (m.userData.hover > 0.001) {
      m.userData.hover *= 0.85;
      applyHover(m, m.userData.hover);
    } else if (m.userData.hover !== 0) {
      m.userData.hover = 0;
      applyHover(m, 0);
    }
  });

  container.style.cursor = hoveredObject ? 'pointer' : 'default';
}

function resize() {
  const w = container.clientWidth;
  const h = container.clientHeight;
  if (w === 0 || h === 0) return;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}
resize();
window.addEventListener('resize', resize);
if ('ResizeObserver' in window) {
  new ResizeObserver(resize).observe(container);
}

const clock = new THREE.Clock();
let scrollY = window.scrollY;
window.addEventListener(
  'scroll',
  () => {
    scrollY = window.scrollY;
  },
  { passive: true }
);

const attractor = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  const heroEl = document.getElementById('home');
  const heroH = heroEl ? heroEl.offsetHeight : 1;
  const scrollFactor = Math.min(scrollY / heroH, 1);

  attractor.set(pointer.x * 7, pointer.y * 5, 0);
  if (pointerInside) {
    const posAttr = pGeo.attributes.position;
    const arr = posAttr.array;
    for (let i = 0; i < COUNT; i++) {
      const ix = i * 3;
      const bx = basePositions[ix];
      const by = basePositions[ix + 1];
      const bz = basePositions[ix + 2];
      const dx = attractor.x - bx;
      const dy = attractor.y - by;
      const dz = attractor.z - bz;
      const len = Math.sqrt(dx * dx + dy * dy + dz * dz) + 0.001;
      const pull = reducedMotion ? 0.03 : 0.085;
      arr[ix] = bx + (dx / len) * pull * (8 / len);
      arr[ix + 1] = by + (dy / len) * pull * (8 / len);
      arr[ix + 2] = bz + (dz / len) * pull * (8 / len);
    }
    posAttr.needsUpdate = true;
  } else {
    const posAttr = pGeo.attributes.position;
    const arr = posAttr.array;
    for (let i = 0; i < COUNT; i++) {
      const ix = i * 3;
      arr[ix] += (basePositions[ix] - arr[ix]) * 0.06;
      arr[ix + 1] += (basePositions[ix + 1] - arr[ix + 1]) * 0.06;
      arr[ix + 2] += (basePositions[ix + 2] - arr[ix + 2]) * 0.06;
    }
    posAttr.needsUpdate = true;
  }

  if (!reducedMotion) {
    core.rotation.y += 0.0022;
    core.rotation.x += 0.0006;
    wireShell.rotation.y -= 0.0014;
    wireShell.rotation.x += 0.0009;
    points.rotation.y += 0.00035;
    ringA.rotation.z = t * 0.12;
    ringB.rotation.x = t * 0.09;
    ringC.rotation.y = t * 0.11;

    knot.rotation.x = t * 0.31;
    knot.rotation.y = t * 0.22;
    octa.rotation.y = t * 0.45;
    octa.rotation.x = Math.sin(t * 0.5) * 0.2;
    cone.rotation.y -= 0.018;
    boxWire.rotation.x = t * 0.25;
    boxWire.rotation.y = t * 0.19;

    orbitGroup.rotation.y = Math.sin(t * 0.08) * 0.12;

    shardGroup.children.forEach((m) => {
      const ph = m.userData.phase;
      const sp = m.userData.speed;
      m.position.y += Math.sin(t * sp + ph) * 0.002;
      m.rotation.x += 0.008 * sp;
      m.rotation.z += 0.006 * sp;
    });
  }

  pulseVel *= 0.88;
  pulse += pulseVel;
  pulse *= 0.92;
  mainGroup.rotation.z = pulse * 0.04;

  const ease = reducedMotion ? 0.08 : 0.06;
  if (!pointerInside) {
    targetRotY += Math.sin(t * 0.25) * 0.002;
    targetRotX += Math.cos(t * 0.2) * 0.0015;
  }
  const px = targetRotX + pulse * 0.06 * Math.sin(t * 3);
  const py = targetRotY + pulse * 0.05 * Math.cos(t * 2.5);
  mainGroup.rotation.y += (py - mainGroup.rotation.y) * ease;
  mainGroup.rotation.x += (px - mainGroup.rotation.x) * ease;

  camera.position.z = 14 + scrollFactor * 6;
  camera.position.y = scrollFactor * 1.2;

  updateRaycast();

  renderer.render(scene, camera);
}

animate();
