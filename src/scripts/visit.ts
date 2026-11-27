// ============================================================================
// VISITE IMMERSIVE — séjour d'une villa en 3D : points de vue, matériaux, jour/nuit
// ============================================================================
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { gsap } from 'gsap';

export const VIEWS = {
  sejour: { label: 'Séjour', pos: [5.2, 1.65, 4.6], target: [-1.5, 1.1, -1.5] },
  cuisine: { label: 'Cuisine', pos: [-1.2, 1.7, 3.6], target: [-4.6, 1.0, -2.2] },
  repas: { label: 'Salle à manger', pos: [3.8, 1.6, -0.6], target: [-2.5, 1.0, -3.0] },
  terrasse: { label: 'Vers la terrasse', pos: [-3.5, 1.6, -2.6], target: [3.0, 1.0, 6.5] },
  escalier: { label: 'Mezzanine', pos: [5.2, 4.2, -3.6], target: [-1.0, 0.4, 1.0] },
} as const;
export type ViewKey = keyof typeof VIEWS;

const tex = (draw: (c: CanvasRenderingContext2D, s: number) => void, size = 512, rep = 4) => {
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  draw(cv.getContext('2d')!, size);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
const noise = (c: CanvasRenderingContext2D, s: number, base: string, n = 18, a = 0.08) => {
  c.fillStyle = base; c.fillRect(0, 0, s, s);
  for (let i = 0; i < s * s / n; i++) { c.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`; c.fillRect(Math.random() * s, Math.random() * s, 2, 2); }
};

export const FLOORS = {
  marbre: { label: 'Marbre blanc', make: () => tex((c, s) => { noise(c, s, '#ecebe7', 30, 0.05); c.strokeStyle = 'rgba(120,120,130,.25)'; c.lineWidth = 1.2; for (let i = 0; i < 9; i++) { c.beginPath(); let x = Math.random() * s, y = 0; c.moveTo(x, y); while (y < s) { x += (Math.random() - .5) * 40; y += 20; c.lineTo(x, y); } c.stroke(); } c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 2; c.strokeRect(0, 0, s, s); }, 512, 6), rough: 0.12 },
  iroko: { label: 'Parquet iroko', make: () => tex((c, s) => { c.fillStyle = '#8a5a3a'; c.fillRect(0, 0, s, s); for (let r = 0; r < 8; r++) { const y = (r * s) / 8; const off = (r % 2) * s / 3; for (let k = -1; k < 3; k++) { const x = off + (k * s) / 1.5; c.fillStyle = `hsl(${22 + Math.random() * 6},${42 + Math.random() * 10}%,${30 + Math.random() * 8}%)`; c.fillRect(x, y + 1, s / 1.5 - 2, s / 8 - 2); for (let g = 0; g < 14; g++) { c.strokeStyle = 'rgba(0,0,0,.12)'; c.beginPath(); const gy = y + Math.random() * (s / 8); c.moveTo(x, gy); c.lineTo(x + s / 1.5, gy + (Math.random() - .5) * 4); c.stroke(); } } } }, 512, 3), rough: 0.55 },
  beton: { label: 'Béton ciré', make: () => tex((c, s) => { const g = c.createRadialGradient(s / 2, s / 2, 10, s / 2, s / 2, s); g.addColorStop(0, '#a7a5a0'); g.addColorStop(1, '#8f8d88'); c.fillStyle = g; c.fillRect(0, 0, s, s); noise(c, s, 'rgba(0,0,0,0)', 10, 0.06); }, 512, 2), rough: 0.35 },
  gres: { label: 'Grès anthracite', make: () => tex((c, s) => { noise(c, s, '#3a3b3e', 14, 0.07); c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 3; c.strokeRect(0, 0, s, s / 2); c.strokeRect(0, s / 2, s, s / 2); }, 512, 5), rough: 0.4 },
} as const;
export type FloorKey = keyof typeof FLOORS;

export const WALLS = { blanc: 0xf1eee8, lin: 0xe6dccb, argile: 0xc9a68a, vert: 0xa9b39c } as const;
export type WallKey = keyof typeof WALLS;

export const HOTSPOTS = [
  { p: [0, 1.6, 4.9], t: 'Baie coulissante 6 m', d: 'Aluminium à rupture de pont thermique, double vitrage contrôle solaire.' },
  { p: [-4.2, 1.0, -2.6], t: 'Îlot central', d: 'Plan en granit noir du Zimbabwe, 3,2 m, éclairage suspendu.' },
  { p: [-5.9, 2.0, 1.2], t: 'Mur en claustras', d: 'Ventilation naturelle en briques de terre cuite locales.' },
  { p: [2.6, 3.4, -4.2], t: 'Mezzanine', d: 'Garde-corps verre feuilleté, escalier à limon central acier.' },
  { p: [3.0, 0.4, 7.0], t: 'Piscine 10 × 4 m', d: 'Débordement, carrelage émaux de verre, éclairage LED.' },
];

export function initVisit(canvas: HTMLCanvasElement, hotLayer: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  (scene as any).environmentIntensity = 0.55;
  const skyDay = new THREE.Color(0xcfe3f0), skyNight = new THREE.Color(0x05070d);
  scene.background = skyDay.clone();

  const camera = new THREE.PerspectiveCamera(58, 1, 0.05, 200);
  camera.position.set(...(VIEWS.sejour.pos as [number, number, number]));
  const controls = new OrbitControls(camera, canvas);
  controls.target.set(...(VIEWS.sejour.target as [number, number, number]));
  controls.enableDamping = true; controls.dampingFactor = 0.07;
  controls.enablePan = false; controls.rotateSpeed = 0.45; controls.zoomSpeed = 0.6;
  controls.minDistance = 1.5; controls.maxDistance = 11; controls.maxPolarAngle = Math.PI * 0.62;

  // Lumières
  const hemi = new THREE.HemisphereLight(0xffffff, 0x8a7a66, 0.9); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0d8, 3.2);
  sun.position.set(6, 9, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera as THREE.OrthographicCamera; sc.left = -12; sc.right = 12; sc.top = 12; sc.bottom = -12;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
  scene.add(sun);
  const lamps: THREE.PointLight[] = [];

  const M = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(o);
  const floorMat = M({ map: FLOORS.marbre.make(), roughness: 0.12, metalness: 0 });
  const wallMat = M({ color: WALLS.blanc, roughness: 0.92 });
  const ceilMat = M({ color: 0xf6f4ef, roughness: 0.95 });
  const wood = M({ color: 0x8a5a3a, roughness: 0.6, map: FLOORS.iroko.make() });
  const fabric = M({ color: 0xd8cfc0, roughness: 1 });
  const fabric2 = M({ color: 0x5d6b5a, roughness: 1 });
  const black = M({ color: 0x18191b, roughness: 0.35, metalness: 0.5 });
  const granite = M({ color: 0x141416, roughness: 0.18, metalness: 0.1 });
  const brass = M({ color: 0xc89b55, roughness: 0.3, metalness: 1 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xdfefff, roughness: 0.02, transmission: 0.92, thickness: 0.02, transparent: true, opacity: 0.25, side: THREE.DoubleSide });
  const leaf = M({ color: 0x3f6b3a, roughness: 0.8 });
  const water = M({ color: 0x2bb3d6, roughness: 0.05, emissive: 0x0b6f8c, emissiveIntensity: 0.1 });
  const terrace = M({ color: 0xd9d2c3, roughness: 0.9 });
  const grass = M({ color: 0x4c7a3c, roughness: 1 });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xffe2b0, toneMapped: false });

  const add = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, cast = true) => {
    const mesh = new THREE.Mesh(g, m); mesh.position.set(x, y, z); mesh.castShadow = cast; mesh.receiveShadow = true; scene.add(mesh); return mesh;
  };
  const B = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);

  // Enveloppe : séjour double hauteur 12 × 10 m, baie au sud (z = +5)
  const W = 12, D = 10, H = 3.2, H2 = 6.2;
  add(B(W, 0.1, D), floorMat, 0, -0.05, 0, false);
  add(B(W, 0.2, D), ceilMat, 0, H2 + 0.1, 0, false);
  add(B(0.2, H2, D), wallMat, -W / 2 - 0.1, H2 / 2, 0);
  add(B(W, H2, 0.2), wallMat, 0, H2 / 2, -D / 2 - 0.1);
  add(B(0.2, H2, D), wallMat, W / 2 + 0.1, H2 / 2, 0);
  // façade vitrée sud + montants
  add(B(W, H2 - H, 0.2), wallMat, 0, H + (H2 - H) / 2, D / 2 + 0.1);
  const gl = add(B(W, H, 0.03), glass, 0, H / 2, D / 2 + 0.05, false); gl.receiveShadow = false;
  for (let x = -W / 2; x <= W / 2; x += 2) add(B(0.06, H, 0.12), black, x, H / 2, D / 2 + 0.05);
  add(B(W, 0.08, 0.14), black, 0, H, D / 2 + 0.05);
  // mezzanine (moitié nord, à 3,2 m)
  add(B(W, 0.25, 3.6), ceilMat, 0, H, -D / 2 + 1.8);
  const rail = add(B(W - 2.4, 1.0, 0.03), glass, 1.2, H + 0.6, -D / 2 + 3.6, false); rail.receiveShadow = false;
  add(B(W - 2.4, 0.05, 0.06), black, 1.2, H + 1.1, -D / 2 + 3.6);
  // escalier droit le long du mur est
  for (let i = 0; i < 16; i++) add(B(1.1, 0.05, 0.3), wood, W / 2 - 0.65, 0.2 * (i + 1), 1.4 - i * 0.28);
  add(B(0.08, 0.08, 4.8), black, W / 2 - 1.25, 1.75, -0.7).rotation.x = Math.atan2(3.2, 4.5);
  // claustras sur le mur ouest
  for (let y = 0.3; y < 3; y += 0.32) for (let z = -0.4; z < 3; z += 0.32) add(B(0.12, 0.26, 0.26), M({ color: 0xb8643e, roughness: 0.9 }), -W / 2 + 0.05, y, z);
  // mur TV en tasseaux bois
  for (let x = 0.4; x < 4.4; x += 0.12) add(B(0.06, 2.8, 0.05), wood, x, 1.4, -D / 2 + 3.62 + 0.03).position.z = -D / 2 + 0.05;
  add(B(1.8, 1.0, 0.05), black, 2.4, 1.5, -D / 2 + 0.1);
  add(B(3.2, 0.4, 0.45), wood, 2.4, 0.2, -D / 2 + 0.3);

  // Salon : canapé en L, table basse, tapis, fauteuil
  add(B(4.2, 0.02, 3.0), M({ color: 0xcfc6b5, roughness: 1 }), 2.2, 0.01, 0.3, false);
  add(B(3.2, 0.42, 0.95), fabric, 2.2, 0.21, 1.6); add(B(3.2, 0.5, 0.25), fabric, 2.2, 0.62, 2.0);
  add(B(0.95, 0.42, 2.0), fabric, 3.35, 0.21, 0.6); add(B(0.25, 0.5, 2.0), fabric, 3.95, 0.62, 0.6);
  for (const x of [1.2, 2.0, 2.8]) add(B(0.6, 0.15, 0.6), fabric2, x, 0.5, 1.55);
  add(new THREE.CylinderGeometry(0.6, 0.6, 0.06, 40), granite, 2.0, 0.38, 0.2); add(new THREE.CylinderGeometry(0.08, 0.12, 0.35, 16), brass, 2.0, 0.17, 0.2);
  add(B(0.8, 0.4, 0.8), fabric2, 0.3, 0.2, -0.6); add(B(0.8, 0.45, 0.15), fabric2, 0.3, 0.6, -0.95);

  // Cuisine : îlot + linéaire nord-ouest
  add(B(3.2, 0.92, 1.0), wood, -4.2, 0.46, -2.6); add(B(3.3, 0.05, 1.1), granite, -4.2, 0.95, -2.6);
  add(B(4.2, 0.9, 0.65), black, -3.8, 0.45, -D / 2 + 0.33); add(B(4.2, 0.05, 0.68), granite, -3.8, 0.92, -D / 2 + 0.34);
  add(B(4.2, 0.9, 0.4), wood, -3.8, 2.1, -D / 2 + 0.2);
  for (const x of [-5.1, -4.2, -3.3]) { add(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 20), black, x, 0.75, -1.85); add(new THREE.CylinderGeometry(0.02, 0.02, 0.75, 8), brass, x, 0.37, -1.85); }
  // Salle à manger
  add(B(2.4, 0.06, 1.0), wood, -1.5, 0.75, -0.2); add(B(0.08, 0.72, 0.8), black, -2.5, 0.36, -0.2); add(B(0.08, 0.72, 0.8), black, -0.5, 0.36, -0.2);
  for (const [x, z, r] of [[-2.1, -0.95, 0], [-1.1, -0.95, 0], [-2.1, 0.55, Math.PI], [-1.1, 0.55, Math.PI]] as const) {
    const ch = new THREE.Group(); ch.position.set(x, 0, z); ch.rotation.y = r;
    const s = new THREE.Mesh(B(0.45, 0.05, 0.45), fabric); s.position.y = 0.46; const bk = new THREE.Mesh(B(0.45, 0.45, 0.04), wood); bk.position.set(0, 0.7, -0.21);
    [s, bk].forEach((m) => { m.castShadow = true; ch.add(m); }); scene.add(ch);
  }
  // Suspensions (lampes) au-dessus de l'îlot et de la table
  const pendant = (x: number, y: number, z: number) => {
    add(new THREE.CylinderGeometry(0.005, 0.005, H2 - y, 4), black, x, y + (H2 - y) / 2, z, false);
    const shade = add(new THREE.SphereGeometry(0.17, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), brass, x, y, z); shade.rotation.x = Math.PI;
    add(new THREE.SphereGeometry(0.07, 16, 12), glowMat, x, y - 0.04, z, false);
    const l = new THREE.PointLight(0xffc98a, 0, 7, 1.8); l.position.set(x, y - 0.2, z); scene.add(l); lamps.push(l);
  };
  pendant(-4.9, 2.0, -2.6); pendant(-3.5, 2.0, -2.6); pendant(-1.5, 2.1, -0.2); pendant(2.0, 2.6, 0.4);
  // Plantes
  const plant = (x: number, z: number, h: number) => {
    add(new THREE.CylinderGeometry(0.22, 0.17, 0.45, 20), M({ color: 0xe8e1d4, roughness: 0.8 }), x, 0.22, z);
    for (let i = 0; i < 7; i++) { const s = add(new THREE.SphereGeometry(0.28 + Math.random() * 0.12, 10, 8), leaf, x + (Math.random() - .5) * 0.4, 0.5 + (i / 7) * h, z + (Math.random() - .5) * 0.4); s.scale.y = 1.4; }
  };
  plant(-5.3, 4.2, 1.6); plant(5.4, 4.3, 2.0); plant(-0.5, -4.4, 1.2);
  // Tableau
  add(B(1.6, 1.1, 0.04), M({ color: 0xc58a4a, roughness: 0.8 }), -5.88, 2.1, -2.8).rotation.y = Math.PI / 2;

  // Extérieur : terrasse, piscine, jardin, palmiers simplifiés
  add(B(16, 0.1, 6), terrace, 0, -0.05, 8, false);
  add(B(30, 0.05, 30), grass, 0, -0.12, 14, false);
  add(B(10, 0.02, 4), water, 3, 0.02, 8.2, false);
  for (let i = 0; i < 4; i++) {
    const x = -6 + i * 4.5, z = 12.5 + (i % 2) * 1.5;
    add(new THREE.CylinderGeometry(0.12, 0.18, 5, 8), M({ color: 0x6b5442, roughness: 1 }), x, 2.5, z);
    for (let k = 0; k < 8; k++) { const f = add(B(2.4, 0.04, 0.5), leaf, x, 5, z); f.rotation.set(0.4, (k / 8) * Math.PI * 2, -0.35); f.translateX(1.1); }
  }

  // Points d'intérêt (HTML projeté)
  const hots = HOTSPOTS.map((h, i) => {
    const el = document.createElement('button');
    el.className = 'hot'; el.type = 'button';
    el.innerHTML = `<span class="hot-dot">+</span><span class="hot-card"><b>${h.t}</b><em>${h.d}</em></span>`;
    el.addEventListener('click', () => el.classList.toggle('open'));
    hotLayer.appendChild(el);
    return { el, v: new THREE.Vector3(...(h.p as [number, number, number])) };
  });

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas); resize();

  const tmp = new THREE.Vector3();
  let vis = true;
  new IntersectionObserver(([e]) => (vis = e.isIntersecting)).observe(canvas);
  const loop = () => {
    requestAnimationFrame(loop);
    if (!vis) return;
    controls.update();
    renderer.render(scene, camera);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    for (const hs of hots) {
      tmp.copy(hs.v).project(camera);
      const behind = tmp.z > 1 || Math.abs(tmp.x) > 1.05 || Math.abs(tmp.y) > 1.05;
      hs.el.style.display = behind ? 'none' : '';
      hs.el.style.transform = `translate(${((tmp.x + 1) / 2) * w}px, ${((1 - tmp.y) / 2) * h}px)`;
    }
  };
  loop();

  return {
    goTo(k: ViewKey) {
      const v = VIEWS[k];
      gsap.to(camera.position, { x: v.pos[0], y: v.pos[1], z: v.pos[2], duration: 1.8, ease: 'power3.inOut' });
      gsap.to(controls.target, { x: v.target[0], y: v.target[1], z: v.target[2], duration: 1.8, ease: 'power3.inOut' });
    },
    setFloor(k: FloorKey) {
      floorMat.map?.dispose(); floorMat.map = FLOORS[k].make(); floorMat.roughness = FLOORS[k].rough; floorMat.needsUpdate = true;
    },
    setWall(k: WallKey) { wallMat.color.setHex(WALLS[k]); },
    setNight(night: boolean) {
      const o = { t: night ? 0 : 1 };
      gsap.to(o, {
        t: night ? 1 : 0, duration: 1.6, ease: 'power2.inOut',
        onUpdate: () => {
          const t = o.t;
          sun.intensity = 3.2 * (1 - t) + 0.05;
          hemi.intensity = 0.9 * (1 - t) + 0.08;
          (scene.background as THREE.Color).copy(skyDay).lerp(skyNight, t);
          lamps.forEach((l) => (l.intensity = 9 * t));
          (scene as any).environmentIntensity = 0.55 * (1 - t) + 0.08;
          water.emissiveIntensity = 0.1 + 1.4 * t;
        },
      });
    },
  };
}
