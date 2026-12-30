// ============================================================================
// CHANTIER 3D AU SCROLL — AM Engineering
// Une villa R+1 se construit, phase après phase, au rythme du défilement :
// topographie → implantation → fondations → structure BA → maçonnerie →
// charpente & couverture → façades & menuiseries → finitions & mise en lumière.
// Tout est une fonction pure de la progression p ∈ [0,1] : réversible, fluide.
// ============================================================================
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Chronologie générale (P ∈ [0,1], celle du scroll). La construction proprement dite
// garde sa propre échelle « o » (0 → 0,86 = du terrain aux façades, 0,86 → 0,99 = extérieurs
// et nuit) ; toOld() fait la correspondance et insère la vue en coupe et le lever du jour.
export const PHASES = [
  { id: 'terrain', t0: 0.0, t1: 0.084, title: 'Lecture du terrain', text: "Avant le premier trait, nous lisons le sol : relief, nature du terrain, écoulement des eaux. Un levé précis évite les mauvaises surprises en fondation." },
  { id: 'plan', t0: 0.084, t1: 0.167, title: 'Implantation', text: "Le plan quitte l'écran pour se poser sur la parcelle, puis se dresse en murs : on visualise la maison avant de couler le premier béton." },
  { id: 'fondations', t0: 0.167, t1: 0.276, title: 'Fondations', text: "La toupie arrive, les semelles et longrines sont coulées. Ferraillages contrôlés avant chaque coulage, soubassement surélevé contre les eaux de pluie." },
  { id: 'structure', t0: 0.276, t1: 0.419, title: 'Structure béton armé', text: "La grue se dresse, le squelette s'élève : poteaux, poutres et dalles calculés aux Eurocodes. Béton C25/30 minimum, éprouvettes testées à 28 jours." },
  { id: 'maconnerie', t0: 0.419, t1: 0.519, title: 'Maçonnerie', text: "Rang après rang, les murs montent en agglos, même sous l'averse de juin : bâchage, pompage et planning calé sur les saisons des pluies." },
  { id: 'toiture', t0: 0.519, t1: 0.62, title: 'Charpente & toiture', text: "La grue dépose les fermes une à une, puis les pannes et la couverture. Débords de toit généreux : ombre l'après-midi, abri sous l'averse." },
  { id: 'facade', t0: 0.62, t1: 0.72, title: 'Façades & menuiseries', text: "Enduits, menuiseries aluminium, grandes baies vitrées et brise-soleil en bois : la maison est hors d'eau, hors d'air, et elle prend son caractère." },
  { id: 'coupe', t0: 0.72, t1: 0.8, title: 'Sous la peau', text: "Ce que vous ne verrez plus jamais : compteurs, eau froide et chaude, évacuations, électricité. Chaque réseau est tracé en 3D et contrôlé avant d'être enfoui dans les murs." },
  { id: 'livraison', t0: 0.8, t1: 0.9, title: 'Remise des clés', text: "Piscine, jardin, éclairage : la nuit tombe, la maison s'allume et le quartier prend vie. La voiture remonte l'allée, l'architecte vous attend avec les clés." },
  { id: 'aube', t0: 0.9, t1: 1.0, title: 'Le premier matin', text: "Le soleil se lève sur votre nouvelle rue. Une maison pensée pour sa lumière : fraîche le matin, ombragée l'après-midi." },
];

export const toOld = (P: number) => {
  if (P <= 0.72) return (P * 0.86) / 0.72;
  if (P <= 0.8) return 0.86;
  if (P <= 0.9) return 0.86 + ((P - 0.8) / 0.1) * 0.13;
  return 0.99;
};

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type V2 = [number, number];
type Wall = { a: V2; b: V2; y0: number; h: number; o: [number, number, number, number][]; t?: number };

const FL0 = 0.55; // niveau fini RDC
const FL1 = 3.75; // niveau fini R+1
const ROOF = 6.95; // dessus dalle haute
const GX = [-7, -2.33, 2.33, 7];
const GZ = [-5, 0, 5];
const GX1 = [-7, -2.33, 2.33];

const WALLS_GF: Wall[] = [
  { a: [-7, 5], b: [7, 5], y0: FL0, h: 2.55, o: [[1.5, 6.2, 0, 2.45], [7.6, 8.8, 0, 2.3], [10.2, 13, 0.95, 2.3]] },
  { a: [7, -5], b: [-7, -5], y0: FL0, h: 2.55, o: [[1.5, 4, 1.0, 2.3], [6, 7.2, 1.4, 2.3], [9.5, 12.5, 1.0, 2.3]] },
  { a: [-7, -5], b: [-7, 5], y0: FL0, h: 2.55, o: [[3, 7, 0.9, 2.4]] },
  { a: [7, 5], b: [7, -5], y0: FL0, h: 2.55, o: [[2, 4.2, 1.0, 2.3], [6, 8, 1.0, 2.3]] },
];
const WALLS_FF: Wall[] = [
  { a: [-7, 5], b: [2.33, 5], y0: FL1, h: 2.55, o: [[0.8, 4.4, 0, 2.4], [5.4, 8.4, 0.5, 2.4]] },
  { a: [2.33, -5], b: [-7, -5], y0: FL1, h: 2.55, o: [[1.5, 3.5, 1.1, 2.2], [5, 8, 0.9, 2.2]] },
  { a: [-7, -5], b: [-7, 5], y0: FL1, h: 2.55, o: [[3.2, 6.8, 0.8, 2.3]] },
  { a: [2.33, 5], b: [2.33, -5], y0: FL1, h: 2.55, o: [[2, 6, 0, 2.35]] },
  { a: [7, -5], b: [2.33, -5], y0: FL1, h: 1.0, o: [] },
  { a: [7, 5], b: [7, -5], y0: FL1, h: 1.0, o: [] },
];

// ---------------------------------------------------------------------------
function noiseTexture(base: number, spread: number, size = 256, repeat = 4) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const v = base + (Math.random() - 0.5) * spread + (Math.random() < 0.004 ? -40 : 0);
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function stripeTexture() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 4;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, 64, 0);
  g.addColorStop(0, '#3a3d42'); g.addColorStop(0.45, '#4b4f55'); g.addColorStop(0.5, '#25272b'); g.addColorStop(1, '#3a3d42');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 4);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function woodTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#7a4a2e'; ctx.fillRect(0, 0, 256, 64);
  for (let i = 0; i < 60; i++) {
    ctx.strokeStyle = `rgba(${40 + Math.random() * 40},${20 + Math.random() * 20},10,${0.15 + Math.random() * 0.2})`;
    ctx.beginPath(); const y = Math.random() * 64; ctx.moveTo(0, y);
    for (let x = 0; x < 256; x += 16) ctx.lineTo(x, y + Math.sin(x * 0.05 + i) * 2);
    ctx.stroke();
  }
  for (let x = 0; x < 256; x += 32) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x, 0, 1.5, 64); }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Goudron (enrobé bitumineux) généré dans le navigateur : fond gris anthracite, gravillons clairs et
// sombres, taches d'usure et fines fissures. Raccord sans couture (motif répétable).
// Renvoie la texture de couleur et une carte de relief tirée du même grain.
function asphaltTextures(size = 1024) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  // dessine une forme à ses 9 positions pour que le motif se raccorde sur les bords
  const wrap = (draw: (ox: number, oy: number) => void) => { for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) draw(ox, oy); };

  ctx.fillStyle = '#7d7f82';
  ctx.fillRect(0, 0, size, size);
  // usure : grandes taches plus claires (soleil) et plus sombres (huile, réparations)
  for (let i = 0; i < 46; i++) {
    const x = rnd() * size, y = rnd() * size, r = size * (0.05 + rnd() * 0.16);
    const dark = rnd() < 0.55, a = 0.05 + rnd() * 0.08;
    wrap((ox, oy) => {
      const g = ctx.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r);
      g.addColorStop(0, dark ? `rgba(40,42,46,${a})` : `rgba(200,200,196,${a})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(x + ox - r, y + oy - r, r * 2, r * 2);
    });
  }
  // grain fin pixel par pixel
  const img = ctx.getImageData(0, 0, size, size), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rnd() - 0.5) * 34;
    d[i] += n; d[i + 1] += n; d[i + 2] += n * 1.04;
  }
  ctx.putImageData(img, 0, 0);
  // gravillons : petits éclats clairs (granulats) et sombres (bitume)
  const chips = Math.round(size * size * 0.012);
  for (let i = 0; i < chips; i++) {
    const x = rnd() * size, y = rnd() * size, s = 0.6 + rnd() * rnd() * 2.6, l = rnd();
    const v = l < 0.45 ? 150 + rnd() * 70 : 25 + rnd() * 35;
    ctx.fillStyle = `rgba(${v},${v},${v - 4},${0.55 + rnd() * 0.4})`;
    ctx.beginPath(); ctx.ellipse(x, y, s, s * (0.6 + rnd() * 0.4), rnd() * Math.PI, 0, Math.PI * 2); ctx.fill();
  }
  // fissures fines (marche aléatoire)
  ctx.lineCap = 'round';
  for (let k = 0; k < 5; k++) {
    let x = rnd() * size, y = rnd() * size, a = rnd() * Math.PI * 2;
    const pts: [number, number][] = [[x, y]];
    const len = 30 + rnd() * 90;
    for (let j = 0; j < len; j++) { a += (rnd() - 0.5) * 0.7; x += Math.cos(a) * 3; y += Math.sin(a) * 3; pts.push([x, y]); }
    const w = 0.8 + rnd() * 1.2;
    wrap((ox, oy) => {
      ctx.strokeStyle = 'rgba(22,22,24,.55)'; ctx.lineWidth = w;
      ctx.beginPath(); pts.forEach(([px, py], j) => (j ? ctx.lineTo(px + ox, py + oy) : ctx.moveTo(px + ox, py + oy))); ctx.stroke();
    });
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  // relief : même dessin, en données (pas de conversion sRGB)
  const bump = new THREE.CanvasTexture(c);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  return { map, bump };
}

function bubble(text: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(64, 64, 52, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 62px "Barlow Condensed", Arial Narrow, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 64, 68);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false }));
  s.scale.set(1.3, 1.3, 1);
  return s;
}

// Boîte orientée entre deux points (barres de charpente, aciers…)
function barGeo(a: THREE.Vector3, b: THREE.Vector3, t: number) {
  const len = a.distanceTo(b);
  const g = new THREE.BoxGeometry(t, t, len);
  const m = new THREE.Matrix4().lookAt(a, b, new THREE.Vector3(0, 1, 0).applyAxisAngle(new THREE.Vector3(1, 0, 0), 0.0001));
  m.setPosition(a.clone().add(b).multiplyScalar(0.5));
  g.applyMatrix4(m);
  return g;
}

function wallFrame(w: Wall) {
  const ax = w.a[0], az = w.a[1];
  const dx = w.b[0] - ax, dz = w.b[1] - az;
  const len = Math.hypot(dx, dz);
  const d = new THREE.Vector2(dx / len, dz / len);
  const angle = Math.atan2(dz, dx);
  const mid = new THREE.Vector2(ax + dx / 2, az + dz / 2);
  let n = new THREE.Vector2(-d.y, d.x);
  if (n.dot(new THREE.Vector2(-mid.x, -mid.y)) < 0) n.multiplyScalar(-1); // normale intérieure
  const at = (u: number) => new THREE.Vector2(ax + d.x * u, az + d.y * u);
  return { len, d, angle, n, at };
}

function wallPieces(w: Wall, thick: number) {
  const f = wallFrame(w);
  const geos: THREE.BufferGeometry[] = [];
  const box = (u0: number, u1: number, v0: number, v1: number) => {
    if (u1 - u0 < 0.01 || v1 - v0 < 0.01) return;
    const g = new THREE.BoxGeometry(u1 - u0, v1 - v0, thick);
    const c = f.at((u0 + u1) / 2);
    g.rotateY(-f.angle);
    g.translate(c.x, w.y0 + (v0 + v1) / 2, c.y);
    geos.push(g);
  };
  const os = [...w.o].sort((a, b) => a[0] - b[0]);
  let cur = 0;
  for (const [u0, u1, v0, v1] of os) {
    box(cur, u0, 0, w.h);
    box(u0, u1, 0, v0);
    box(u0, u1, v1, w.h);
    cur = u1;
  }
  box(cur, f.len, 0, w.h);
  return geos;
}

function wallBlocks(w: Wall, out: { m: THREE.Matrix4; y: number; u: number }[]) {
  const f = wallFrame(w);
  const BL = 0.4, BH = 0.2, J = 0.012;
  const rows = Math.floor(w.h / (BH + J));
  const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -f.angle);
  for (let r = 0; r < rows; r++) {
    const v = r * (BH + J) + BH / 2;
    let u = r % 2 ? -BL / 2 : 0;
    while (u < f.len) {
      const s = Math.max(0, u), e = Math.min(f.len, u + BL);
      u += BL + J;
      if (e - s < 0.05) continue;
      const uc = (s + e) / 2;
      if (w.o.some(([u0, u1, v0, v1]) => uc > u0 && uc < u1 && v > v0 && v < v1)) continue;
      const c = f.at(uc);
      const m = new THREE.Matrix4().compose(new THREE.Vector3(c.x, w.y0 + v, c.y), q, new THREE.Vector3((e - s) / BL, 1, 1));
      out.push({ m, y: v + w.y0, u: uc });
    }
  }
}

// ---------------------------------------------------------------------------
export function initConstruction(canvas: HTMLCanvasElement, onFrame?: (p: number, o: number) => void) {
  const small = innerWidth < 760;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', alpha: false });
  // Puce graphique intégrée (Intel UHD / Iris…) ou rendu logiciel : c'est le nombre de pixels
  // à calculer qui coûte. On part directement en définition 1 avec des ombres plus légères,
  // au lieu d'attendre que la qualité adaptative le découvre en pleine animation.
  const gpuName = (() => {
    const gl = renderer.getContext();
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    return String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
  })();
  const lowGpu = /intel|uhd|iris|hd graphics|swiftshader|llvmpipe|software|microsoft basic/i.test(gpuName);
  const maxDpr = Math.min(devicePixelRatio, small ? 1.25 : lowGpu ? 1 : 1.5); // téléphone : écran 3x, 1,25 suffit et allège beaucoup
  renderer.setPixelRatio(maxDpr);
  renderer.shadowMap.enabled = !small;
  renderer.shadowMap.type = THREE.PCFShadowMap; // PCFSoft coûte nettement plus cher pour un gain à peine visible
  // l'ombre n'est recalculée qu'une image sur deux (une sur trois en qualité réduite) : c'est la passe la plus coûteuse
  renderer.shadowMap.autoUpdate = false;
  let shadowEvery = lowGpu ? 3 : 2, shadowTick = 0;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  // palette : ciel blanc → horizon gris perle, sol clair, traits bleu nuit, accents or soutenu (couleurs du logo)
  scene.background = new THREE.Color(0xffffff);
  scene.fog = new THREE.Fog(0xffffff, 46, 150);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  (scene as any).environmentIntensity = 0.35;

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 400);

  // ---------- Lumières ----------
  const hemi = new THREE.HemisphereLight(0xf2f6fb, 0xd9d6cf, 0.8);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0dc, 2.6);
  sun.position.set(20, 28, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(lowGpu ? 1024 : 2048, lowGpu ? 1024 : 2048);
  const sc = sun.shadow.camera as THREE.OrthographicCamera;
  sc.left = -22; sc.right = 22; sc.top = 22; sc.bottom = -22; sc.near = 1; sc.far = 80;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);
  const moon = new THREE.DirectionalLight(0x7f9cff, 0);
  moon.position.set(-18, 20, 10);
  scene.add(moon);
  const warm = new THREE.PointLight(0xffa860, 0, 30, 1.6);
  warm.position.set(-2, 2.2, 3);
  scene.add(warm);
  const warm2 = new THREE.PointLight(0xffa860, 0, 24, 1.6);
  warm2.position.set(-3, 5.3, 2);
  scene.add(warm2);

  // ---------- Matériaux ----------
  const concreteTex = noiseTexture(150, 26, 256, 3);
  // sol en goudron (enrobé) au lieu d'un fond uni : texture répétée tous les ~4,5 m
  const asphalt = asphaltTextures(small ? 512 : 1024);
  for (const t of [asphalt.map, asphalt.bump]) { t.repeat.set(70, 70); t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); }
  const MAT = {
    ground: new THREE.MeshStandardMaterial({ color: 0xffffff, map: asphalt.map, bumpMap: asphalt.bump, bumpScale: 1.4, roughness: 0.94 }),
    earth: new THREE.MeshStandardMaterial({ color: 0x3a2516, roughness: 1, transparent: true, opacity: 0 }),
    concrete: new THREE.MeshStandardMaterial({ color: 0xb9b6b0, map: concreteTex, roughness: 0.92 }),
    block: new THREE.MeshStandardMaterial({ color: 0x9d9a94, map: noiseTexture(140, 50, 128, 1), roughness: 0.97 }),
    render: new THREE.MeshStandardMaterial({ color: 0xf1eee8, roughness: 0.85 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x4a4f57, metalness: 0.65, roughness: 0.45 }),
    rebar: new THREE.LineBasicMaterial({ color: 0xd2784a, transparent: true, opacity: 0.95 }),
    line: new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }),
    signal: new THREE.MeshBasicMaterial({ color: 0xeaab51 }),
    alu: new THREE.MeshStandardMaterial({ color: 0x1c1e22, metalness: 0.7, roughness: 0.35 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x9fbfd2, metalness: 0.15, roughness: 0.04, transparent: true, opacity: 0, envMapIntensity: 2.2, side: THREE.DoubleSide, depthWrite: false }),
    glow: new THREE.MeshBasicMaterial({ color: 0xffb46e, transparent: true, opacity: 0, toneMapped: false, side: THREE.DoubleSide }),
    wood: new THREE.MeshStandardMaterial({ color: 0xc18a62, map: woodTexture(), roughness: 0.75 }),
    roof: new THREE.MeshStandardMaterial({ color: 0xffffff, map: stripeTexture(), metalness: 0.45, roughness: 0.5 }),
    water: new THREE.MeshStandardMaterial({ color: 0x1fa6c9, emissive: 0x0b7fa0, emissiveIntensity: 0, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0, envMapIntensity: 2 }),
    coping: new THREE.MeshStandardMaterial({ color: 0xeeeae2, roughness: 0.7 }),
    lawn: new THREE.MeshStandardMaterial({ color: 0x1d3a22, roughness: 1, transparent: true, opacity: 0 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x2f5a2c, roughness: 0.8, side: THREE.DoubleSide }),
    trunk: new THREE.MeshStandardMaterial({ color: 0x6b5442, roughness: 1 }),
    lamp: new THREE.MeshBasicMaterial({ color: 0xffd29a, transparent: true, opacity: 0, toneMapped: false }),
  };

  // Matériau révélé par un plan de coupe (coulage qui monte, dalle qui avance…)
  const reveal = (base: THREE.Material, normal: THREE.Vector3) => {
    const plane = new THREE.Plane(normal.clone(), -1e4);
    const mat = base.clone() as THREE.MeshStandardMaterial;
    mat.clippingPlanes = [plane];
    mat.clipShadows = true;
    return { mat, set: (c: number) => (plane.constant = c) };
  };
  const UP = new THREE.Vector3(0, -1, 0); // garde y <= c
  const ALONG_X = new THREE.Vector3(-1, 0, 0); // garde x <= c

  const shadow = (o: THREE.Object3D) => o.traverse((c) => { if ((c as THREE.Mesh).isMesh) { c.castShadow = true; c.receiveShadow = true; } });

  // ---------- Sol, grille, parcelle ----------
  MAT.ground.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      vec2 macroUv = vMapUv * 0.091 + vec2(0.37, 0.11);
      float macro = texture2D(map, macroUv).r * 0.6 + texture2D(map, vMapUv * 0.023 + 0.5).r * 0.4;
      diffuseColor.rgb *= mix(0.72, 1.25, smoothstep(0.32, 0.62, macro));`);
  };
  const ground = new THREE.Mesh(new THREE.CircleGeometry(160, 64), MAT.ground);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const grid = new THREE.GridHelper(84, 84, 0xf4f1ea, 0xe9e6df);
  (grid.material as THREE.Material).transparent = true;
  const GRID_OP = 0.12; // tracé à la craie, à peine visible sur le goudron
  grid.position.y = 0.004;
  scene.add(grid);

  const plotPts = [[-15, -12], [15, -12], [15, 14], [-15, 14], [-15, -12]].map(([x, z]) => new THREE.Vector3(x, 0.02, z));
  const plot = new THREE.Line(new THREE.BufferGeometry().setFromPoints(plotPts), new THREE.LineDashedMaterial({ color: 0xb8862f, dashSize: 0.6, gapSize: 0.4, transparent: true, opacity: 0 }));
  plot.computeLineDistances();
  scene.add(plot);

  // ---------- 00 · Courbes de niveau + balayage laser ----------
  const contours = new THREE.Group();
  const contourMat = new THREE.LineBasicMaterial({ color: 0x5b6b82, transparent: true, opacity: 0 });
  const contourLines: THREE.Line[] = [];
  for (let k = 0; k < 9; k++) {
    const pts: THREE.Vector3[] = [];
    const r = 4 + k * 3.2;
    for (let i = 0; i <= 160; i++) {
      const a = (i / 160) * Math.PI * 2;
      const rr = r * (1 + 0.12 * Math.sin(a * 3 + k) + 0.07 * Math.cos(a * 5 - k * 0.6));
      pts.push(new THREE.Vector3(Math.cos(a) * rr * 1.25 + 3, 0.012, Math.sin(a) * rr - 2));
    }
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), contourMat);
    contourLines.push(l);
    contours.add(l);
  }
  scene.add(contours);
  const laser = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 60), new THREE.MeshBasicMaterial({ color: 0xb8862f, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }));
  laser.rotation.x = -Math.PI / 2;
  laser.position.y = 0.03;
  scene.add(laser);
  const laserGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 60), new THREE.MeshBasicMaterial({ color: 0xeaab51, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }));
  laserGlow.rotation.x = -Math.PI / 2;
  laserGlow.position.y = 0.025;
  scene.add(laserGlow);

  // ---------- 01 · Plan au sol, axes, piquets ----------
  const planPts: THREE.Vector3[] = [];
  for (const w of [...WALLS_GF]) {
    const f = wallFrame(w);
    const t = 0.1;
    const p = (u: number, s: number) => { const c = f.at(u); return new THREE.Vector3(c.x + f.n.x * s, 0.02, c.y + f.n.y * s); };
    planPts.push(p(0, -t), p(f.len, -t), p(0, t), p(f.len, t));
    for (const [u0, u1] of w.o) {
      planPts.push(p(u0, -t), p(u0, t), p(u1, -t), p(u1, t));
      // arc d'ouverture de porte / baie (symbolique)
      const steps = 10;
      for (let i = 0; i < steps; i++) {
        const a0 = (i / steps) * Math.PI / 2, a1 = ((i + 1) / steps) * Math.PI / 2;
        const r = Math.min(1.2, u1 - u0);
        const q = (a: number) => { const c = f.at(u0 + Math.cos(a) * r); return new THREE.Vector3(c.x + f.n.x * Math.sin(a) * r, 0.02, c.y + f.n.y * Math.sin(a) * r); };
        planPts.push(q(a0), q(a1));
      }
    }
  }
  // cloisons intérieures dessinées
  [[[-2.33, -5], [-2.33, 1.5]], [[-7, 0], [-4, 0]], [[2.33, -5], [2.33, -1]], [[2.33, -1], [7, -1]]].forEach(([a, b]) => {
    planPts.push(new THREE.Vector3(a[0], 0.02, a[1]), new THREE.Vector3(b[0], 0.02, b[1]));
  });
  const planGeo = new THREE.BufferGeometry().setFromPoints(planPts);
  const planMat = new THREE.LineBasicMaterial({ color: 0x13233b, transparent: true, opacity: 0.9 });
  const plan = new THREE.LineSegments(planGeo, planMat);
  planGeo.setDrawRange(0, 0);
  scene.add(plan);
  const planCount = planPts.length;

  const axes = new THREE.Group();
  const axisMat = new THREE.LineDashedMaterial({ color: 0x13233b, dashSize: 0.5, gapSize: 0.25, transparent: true, opacity: 0 });
  const labels: THREE.Sprite[] = [];
  GX.forEach((x, i) => {
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, 0.015, -8.5), new THREE.Vector3(x, 0.015, 8.5)]), axisMat);
    l.computeLineDistances(); axes.add(l);
    const s = bubble(String(i + 1)); s.position.set(x, 0.05, 9.4); labels.push(s); axes.add(s);
  });
  GZ.forEach((z, i) => {
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-10.5, 0.015, z), new THREE.Vector3(10.5, 0.015, z)]), axisMat);
    l.computeLineDistances(); axes.add(l);
    const s = bubble('ABC'[i]); s.position.set(-11.4, 0.05, z); labels.push(s); axes.add(s);
  });
  // axes numérotés (1-2-3-4, A-B-C) retirés à la demande du client : jugés superflus

  const stakes: THREE.Group[] = [];
  for (const x of GX) for (const z of GZ) {
    const g = new THREE.Group();
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.7, 0.06), MAT.wood);
    post.position.y = 0.35;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.08), MAT.signal);
    cap.position.y = 0.72;
    g.add(post, cap);
    g.position.set(x + 0.35, 0, z + 0.35);
    g.scale.y = 0;
    stakes.push(g);
    scene.add(g);
  }

  // ---------- 02 · Fondations ----------
  const pits: THREE.Mesh[] = [];
  const footR = reveal(MAT.concrete, UP);
  const footings: THREE.Mesh[] = [];
  const footRebar: THREE.LineSegments[] = [];
  for (const x of GX) for (const z of GZ) {
    const pit = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.8), MAT.earth);
    pit.rotation.x = -Math.PI / 2; pit.position.set(x, 0.008, z);
    pits.push(pit); scene.add(pit);
    const f = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.45, 1.3), footR.mat);
    f.position.set(x, 0.2, z);
    shadow(f); footings.push(f); scene.add(f);
    const rb = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.2, 0.4, 1.2)), MAT.rebar);
    rb.position.set(x, 0.2, z); rb.scale.y = 0;
    footRebar.push(rb); scene.add(rb);
  }
  const lgR = reveal(MAT.concrete, ALONG_X);
  const longrineGeos: THREE.BufferGeometry[] = [];
  for (const z of GZ) { const g = new THREE.BoxGeometry(14.25, 0.42, 0.25); g.translate(0, 0.33, z); longrineGeos.push(g); }
  for (const x of GX) { const g = new THREE.BoxGeometry(0.25, 0.42, 10.25); g.translate(x, 0.33, 0); longrineGeos.push(g); }
  const longrines = new THREE.Mesh(mergeGeometries(longrineGeos), lgR.mat);
  shadow(longrines); scene.add(longrines);
  const dallageR = reveal(MAT.concrete, ALONG_X);
  const dallage = new THREE.Mesh(new THREE.BoxGeometry(14.3, 0.14, 10.3), dallageR.mat);
  dallage.position.set(0, FL0 - 0.07, 0);
  shadow(dallage); scene.add(dallage);

  // ---------- 03 · Structure béton armé ----------
  const mkColumns = (xs: number[], y0: number, h: number) => {
    const r = reveal(MAT.concrete, UP);
    const geos: THREE.BufferGeometry[] = [];
    const rebarPts: THREE.Vector3[] = [];
    for (const x of xs) for (const z of GZ) {
      const g = new THREE.BoxGeometry(0.28, h, 0.28); g.translate(x, y0 + h / 2, z); geos.push(g);
      const o = 0.09;
      for (const [dx, dz] of [[-o, -o], [o, -o], [o, o], [-o, o]]) rebarPts.push(new THREE.Vector3(x + dx, y0, z + dz), new THREE.Vector3(x + dx, y0 + h + 0.5, z + dz));
      for (let y = y0 + 0.1; y < y0 + h; y += 0.22) {
        const c = [[-o, -o], [o, -o], [o, o], [-o, o], [-o, -o]];
        for (let i = 0; i < 4; i++) rebarPts.push(new THREE.Vector3(x + c[i][0], y, z + c[i][1]), new THREE.Vector3(x + c[i + 1][0], y, z + c[i + 1][1]));
      }
    }
    const mesh = new THREE.Mesh(mergeGeometries(geos), r.mat);
    shadow(mesh); scene.add(mesh);
    const rebar = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(rebarPts), MAT.rebar);
    rebar.scale.y = 0.001; rebar.position.y = 0;
    const holder = new THREE.Group(); holder.add(rebar); holder.position.y = y0; rebar.position.y = -y0;
    scene.add(holder);
    return { mesh, r, holder, y0, h };
  };
  const colsGF = mkColumns(GX, FL0, 3.0);
  const colsFF = mkColumns(GX1, FL1, 3.0);

  const mkBeams = (xs: number[], y: number, xMin: number, xMax: number) => {
    const r = reveal(MAT.concrete, ALONG_X);
    const geos: THREE.BufferGeometry[] = [];
    for (const z of GZ) { const g = new THREE.BoxGeometry(xMax - xMin + 0.28, 0.45, 0.25); g.translate((xMin + xMax) / 2, y, z); geos.push(g); }
    for (const x of xs) { const g = new THREE.BoxGeometry(0.25, 0.45, 10.28); g.translate(x, y, 0); geos.push(g); }
    const m = new THREE.Mesh(mergeGeometries(geos), r.mat); shadow(m); scene.add(m);
    return r;
  };
  const beamsGF = mkBeams(GX, FL1 - 0.2 - 0.225, -7, 7);
  const beamsFF = mkBeams(GX1, ROOF - 0.2 - 0.225, -7, 2.33);
  const slab1R = reveal(MAT.concrete, ALONG_X);
  const slab1 = new THREE.Mesh(new THREE.BoxGeometry(14.7, 0.2, 10.7), slab1R.mat);
  slab1.position.set(0, FL1 - 0.1, 0); shadow(slab1); scene.add(slab1);
  const slab2R = reveal(MAT.concrete, ALONG_X);
  const slab2 = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.2, 11.2), slab2R.mat);
  slab2.position.set(-2.335, ROOF - 0.1, 0); shadow(slab2); scene.add(slab2);

  // étais (props) sous les dalles pendant le coulage
  const propsGeo: THREE.BufferGeometry[] = [];
  for (let x = -6.5; x <= 6.5; x += 1.3) for (let z = -4.5; z <= 4.5; z += 1.5) { const g = new THREE.CylinderGeometry(0.025, 0.025, FL1 - 0.2 - FL0, 5); g.translate(x, (FL1 - 0.2 + FL0) / 2, z); propsGeo.push(g); }
  const props = new THREE.Mesh(mergeGeometries(propsGeo), new THREE.MeshStandardMaterial({ color: 0xd8a03a, metalness: 0.5, roughness: 0.5 }));
  props.visible = false; scene.add(props);

  // ---------- 04 · Maçonnerie (instanced) ----------
  const mkBlocks = (walls: Wall[]) => {
    const list: { m: THREE.Matrix4; y: number; u: number }[] = [];
    walls.forEach((w) => wallBlocks(w, list));
    list.sort((a, b) => a.y - b.y || a.u - b.u);
    const geo = new THREE.BoxGeometry(0.4, 0.2, 0.15);
    const mesh = new THREE.InstancedMesh(geo, MAT.block, list.length);
    list.forEach((b, i) => mesh.setMatrixAt(i, b.m));
    mesh.count = 0;
    mesh.castShadow = true; mesh.receiveShadow = true;
    scene.add(mesh);
    return { mesh, total: list.length };
  };
  const blocksGF = mkBlocks(WALLS_GF);
  const blocksFF = mkBlocks(WALLS_FF);

  // ---------- 06 · Enduits (murs lisses) ----------
  const renderR = reveal(MAT.render, UP);
  const renderGeos = [...WALLS_GF, ...WALLS_FF].flatMap((w) => wallPieces(w, 0.24));
  const renderWalls = new THREE.Mesh(mergeGeometries(renderGeos), renderR.mat);
  shadow(renderWalls); scene.add(renderWalls);
  // bandeau de dalle (nez de dalle) enduit
  const edgeR = reveal(MAT.render, UP);
  const edges = new THREE.Mesh(mergeGeometries([
    (() => { const g = new THREE.BoxGeometry(14.8, 0.5, 10.8); g.translate(0, FL1 - 0.25, 0); return g; })(),
    (() => { const g = new THREE.BoxGeometry(10.6, 0.5, 11.3); g.translate(-2.335, ROOF - 0.25, 0); return g; })(),
  ]), edgeR.mat);
  shadow(edges); scene.add(edges);

  // ---------- Menuiseries : vitrages, cadres, lueurs ----------
  const glassGeos: THREE.BufferGeometry[] = [];
  const frameGeos: THREE.BufferGeometry[] = [];
  const glowGeos: THREE.BufferGeometry[] = [];
  for (const w of [...WALLS_GF, ...WALLS_FF]) {
    const f = wallFrame(w);
    for (const [u0, u1, v0, v1] of w.o) {
      const c = f.at((u0 + u1) / 2);
      const W = u1 - u0, H = v1 - v0, yc = w.y0 + (v0 + v1) / 2;
      const g = new THREE.PlaneGeometry(W, H); g.rotateY(-f.angle); g.translate(c.x, yc, c.y); glassGeos.push(g);
      const gl = new THREE.PlaneGeometry(W * 0.96, H * 0.94); gl.rotateY(-f.angle); gl.translate(c.x + f.n.x * 0.5, yc, c.y + f.n.y * 0.5); glowGeos.push(gl);
      const t = 0.06;
      const parts: [number, number, number, number][] = [[0, H / 2 - t / 2, W, t], [0, -H / 2 + t / 2, W, t], [-W / 2 + t / 2, 0, t, H], [W / 2 - t / 2, 0, t, H]];
      if (W > 2) parts.push([0, 0, t * 0.8, H]);
      for (const [px, py, pw, ph] of parts) {
        const b = new THREE.BoxGeometry(pw, ph, 0.12);
        b.translate(px, py, 0); b.rotateY(-f.angle); b.translate(c.x, yc, c.y);
        frameGeos.push(b);
      }
    }
  }
  // garde-corps vitré de la terrasse
  { const g = new THREE.PlaneGeometry(4.67, 1.0); g.translate((2.33 + 7) / 2, FL1 + 0.5, 5.05); glassGeos.push(g); const b = new THREE.BoxGeometry(4.67, 0.06, 0.08); b.translate((2.33 + 7) / 2, FL1 + 1.02, 5.05); frameGeos.push(b); }
  const glass = new THREE.Mesh(mergeGeometries(glassGeos), MAT.glass);
  glass.renderOrder = 2; scene.add(glass);
  const framesR = reveal(MAT.alu, UP);
  const frames = new THREE.Mesh(mergeGeometries(frameGeos), framesR.mat); shadow(frames); scene.add(frames);
  const glow = new THREE.Mesh(mergeGeometries(glowGeos), MAT.glow); scene.add(glow);

  // brise-soleil bois (façade R+1)
  const fins = new THREE.Group();
  {
    const f = wallFrame(WALLS_FF[0]);
    for (let u = 5.3; u <= 8.5; u += 0.2) {
      const c = f.at(u);
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.8, 0.22), MAT.wood);
      fin.position.set(c.x, FL1 + 1.4, c.y + 0.4);
      shadow(fin); fins.add(fin);
    }
    // habillage bois du volume d'entrée
    const clad = new THREE.Mesh(new THREE.BoxGeometry(1.3, 2.55, 0.08), MAT.wood);
    clad.position.set(2.5, FL0 + 1.275, 5.16);
    shadow(clad); fins.add(clad);
  }
  fins.scale.y = 0; fins.position.y = 0; scene.add(fins);

  // ---------- 05 · Charpente métallique & couverture ----------
  const SPAN = 6.2, RISE = 1.6;
  const yTop = (z: number) => RISE * (1 - Math.abs(z) / SPAN);
  const trussGeo = (() => {
    const V = (z: number, y: number) => new THREE.Vector3(0, y, z);
    const b = 0.15;
    const members: [THREE.Vector3, THREE.Vector3][] = [
      [V(-SPAN, 0), V(0, RISE)], [V(0, RISE), V(SPAN, 0)],
      [V(-5.5, b), V(5.5, b)],
      [V(0, b), V(0, RISE)],
      [V(-2.75, b), V(-2.75, yTop(2.75))], [V(2.75, b), V(2.75, yTop(2.75))],
      [V(-2.75, b), V(0, RISE * 0.55)], [V(2.75, b), V(0, RISE * 0.55)],
      [V(-5.5, b), V(-2.75, yTop(2.75))], [V(5.5, b), V(2.75, yTop(2.75))],
    ];
    return mergeGeometries(members.map(([a, c]) => barGeo(a, c, 0.07)));
  })();
  const trusses: THREE.Mesh[] = [];
  for (let x = -7.55; x <= 2.9; x += 1.045) {
    const t = new THREE.Mesh(trussGeo, MAT.steel);
    t.position.set(x, ROOF, 0);
    t.castShadow = true;
    t.visible = false;
    trusses.push(t); scene.add(t);
  }
  const purlinGeos: THREE.BufferGeometry[] = [];
  for (const z of [-5.9, -4.6, -3.3, -2, -0.7, 0.7, 2, 3.3, 4.6, 5.9]) {
    const g = new THREE.BoxGeometry(11.0, 0.08, 0.1); g.translate(-2.33, ROOF + yTop(z) + 0.07, z); purlinGeos.push(g);
  }
  const purlins = new THREE.Mesh(mergeGeometries(purlinGeos), MAT.steel);
  purlins.castShadow = true; purlins.scale.x = 0; purlins.position.x = -2.33;
  purlins.geometry.translate(2.33, 0, 0);
  scene.add(purlins);
  const roofR = reveal(MAT.roof, ALONG_X);
  (roofR.mat.map as THREE.Texture).repeat.set(26, 1);
  const slopeLen = Math.hypot(SPAN + 0.35, RISE + 0.09);
  const ang = Math.atan2(RISE, SPAN);
  const sheets = new THREE.Group();
  for (const s of [1, -1]) {
    const g = new THREE.BoxGeometry(11.6, 0.05, slopeLen);
    const m = new THREE.Mesh(g, roofR.mat);
    m.rotation.x = s * ang;
    m.position.set(-2.33, ROOF + RISE / 2 + 0.16, (s * (SPAN + 0.35)) / 2);
    shadow(m); sheets.add(m);
  }
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.12, 0.4), roofR.mat);
  ridge.position.set(-2.33, ROOF + RISE + 0.2, 0); sheets.add(ridge);
  scene.add(sheets);

  // ---------- 07 · Extérieurs ----------
  const deckR = reveal(MAT.wood, ALONG_X);
  (deckR.mat.map as THREE.Texture).repeat.set(10, 3);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(14.3, FL0, 2.6), deckR.mat);
  deck.position.set(0, FL0 / 2, 6.45); shadow(deck); scene.add(deck);

  const pool = new THREE.Group();
  const copingGeo = mergeGeometries([
    (() => { const g = new THREE.BoxGeometry(8.6, 0.12, 0.4); g.translate(0, 0.06, -2.1); return g; })(),
    (() => { const g = new THREE.BoxGeometry(8.6, 0.12, 0.4); g.translate(0, 0.06, 2.1); return g; })(),
    (() => { const g = new THREE.BoxGeometry(0.4, 0.12, 4.6); g.translate(-4.1, 0.06, 0); return g; })(),
    (() => { const g = new THREE.BoxGeometry(0.4, 0.12, 4.6); g.translate(4.1, 0.06, 0); return g; })(),
  ]);
  const coping = new THREE.Mesh(copingGeo, MAT.coping); shadow(coping);
  const waterGeo = new THREE.PlaneGeometry(7.8, 3.8, 40, 20);
  const waterBase = Float32Array.from(waterGeo.attributes.position.array as Float32Array);
  const water = new THREE.Mesh(waterGeo, MAT.water);
  water.rotation.x = -Math.PI / 2; water.position.y = 0.06;
  const poolLight = new THREE.PointLight(0x37c6ff, 0, 12, 1.5); poolLight.position.set(0, 0.6, 0);
  pool.add(coping, water, poolLight);
  pool.position.set(2.6, 0, 10.4);
  pool.scale.set(1, 1, 0.001);
  scene.add(pool);

  const lawns: THREE.Mesh[] = [];
  for (const [x, z, w, d] of [[-9.5, 9.5, 8, 7], [10.5, 3, 7, 14], [-11.5, -2, 6, 14], [0, -9.5, 28, 4]] as const) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), MAT.lawn);
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0.006, z); m.receiveShadow = true;
    lawns.push(m); scene.add(m);
  }

  const mkPalm = (h: number, lean: number) => {
    const g = new THREE.Group();
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(lean * 0.3, h * 0.4, 0), new THREE.Vector3(lean, h, 0)]);
    const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.13, 6, false), MAT.trunk);
    trunk.castShadow = true; g.add(trunk);
    const top = curve.getPoint(1);
    for (let i = 0; i < 9; i++) {
      const leaf = new THREE.PlaneGeometry(2.6, 0.5, 10, 1);
      const pos = leaf.attributes.position as THREE.BufferAttribute;
      for (let k = 0; k < pos.count; k++) {
        const x = pos.getX(k) + 1.3; const t = x / 2.6;
        pos.setY(k, pos.getY(k) * (1 - t * 0.85));
        pos.setZ(k, -t * t * 1.1);
        pos.setX(k, x);
      }
      leaf.computeVertexNormals();
      const m = new THREE.Mesh(leaf, MAT.leaf);
      m.rotation.order = 'YXZ';
      m.rotation.y = (i / 9) * Math.PI * 2;
      m.rotation.x = -Math.PI / 2 + 0.25;
      m.position.copy(top);
      m.castShadow = true;
      g.add(m);
    }
    return g;
  };
  const palms: THREE.Group[] = [];
  for (const [x, z, h, l] of [[-9.5, 8, 6.5, 0.8], [-11, 4.5, 5.2, -0.5], [9.5, 8.8, 7, -0.9], [11, -3, 5.6, 0.6], [-10.5, -6, 6.2, 0.4]] as const) {
    const p = mkPalm(h, l); p.position.set(x, 0, z); p.scale.setScalar(0.001); palms.push(p); scene.add(p);
  }
  const lampGeos: THREE.BufferGeometry[] = [];
  for (let x = -6; x <= 6; x += 2) { const g = new THREE.SphereGeometry(0.07, 8, 8); g.translate(x, 0.12, 8.0); lampGeos.push(g); }
  for (let z = -4; z <= 4; z += 2) { const g = new THREE.SphereGeometry(0.07, 8, 8); g.translate(8.5, 0.12, z); lampGeos.push(g); }
  const lamps = new THREE.Mesh(mergeGeometries(lampGeos), MAT.lamp); scene.add(lamps);

  // ---------- Fantôme : la villa finie en fil de fer (hero) ----------
  scene.updateMatrixWorld(true);
  const ghostSrc: THREE.Mesh[] = [renderWalls, edges, slab1, slab2, dallage, deck, coping, colsGF.mesh, colsFF.mesh, ...(sheets.children as THREE.Mesh[])];
  const ghostGeos = ghostSrc.map((m) => {
    const g = new THREE.EdgesGeometry(m.geometry, 25);
    g.applyMatrix4(m.matrixWorld);
    return g;
  });
  ghostGeos.push(...[...WALLS_GF, ...WALLS_FF].flatMap((w) => {
    const f = wallFrame(w);
    return w.o.map(([u0, u1, v0, v1]) => {
      const c = f.at((u0 + u1) / 2);
      const g = new THREE.EdgesGeometry(new THREE.PlaneGeometry(u1 - u0, v1 - v0));
      g.rotateY(-f.angle); g.translate(c.x, w.y0 + (v0 + v1) / 2, c.y);
      return g;
    });
  }));
  const ghostMat = new THREE.LineBasicMaterial({ color: 0x13233b, transparent: true, opacity: 0.6, fog: true });
  const ghost = new THREE.LineSegments(mergeGeometries(ghostGeos), ghostMat);
  scene.add(ghost);
  const ghostAccent = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(14, 0.01, 10)), new THREE.LineBasicMaterial({ color: 0xb8862f, transparent: true, opacity: 0.9 }));
  ghostAccent.position.y = 0.03;
  scene.add(ghostAccent);

  // =========================================================================
  // EXTRAS : ciel, soleil levant, hologramme, chantier vivant, pluie, coupe, voiture
  // =========================================================================
  const C = (h: number) => new THREE.Color(h);

  // ---- Ciel en dôme (dégradé + halo solaire) ----
  const skyU = {
    top: { value: C(0x000000) }, horizon: { value: C(0x000000) }, bottom: { value: C(0x000000) },
    sunDir: { value: new THREE.Vector3(-0.55, 0.05, -0.83).normalize() }, glowCol: { value: C(0xffb35c) }, glow: { value: 0 },
  };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(320, 32, 16), new THREE.ShaderMaterial({
    uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform vec3 top; uniform vec3 horizon; uniform vec3 bottom; uniform vec3 sunDir; uniform vec3 glowCol; uniform float glow; varying vec3 vP;
      void main(){ float h = vP.y; vec3 c = h > 0.0 ? mix(horizon, top, pow(min(h * 2.2, 1.0), 0.55)) : mix(horizon, bottom, pow(min(-h * 4.0, 1.0), 0.6));
      float s = max(dot(normalize(vP), normalize(sunDir)), 0.0); c += glowCol * (pow(s, 6.0) * 0.55 + pow(s, 120.0) * 1.2) * glow; gl_FragColor = vec4(c, 1.0); }`,
  }));
  sky.renderOrder = -1;
  scene.add(sky);

  // ---- Étoiles ----
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(1600 * 3);
  for (let i = 0; i < 1600; i++) {
    const th = Math.random() * Math.PI * 2, ph = Math.acos(Math.random() * 0.9 + 0.08);
    starPos.set([Math.sin(ph) * Math.cos(th) * 280, Math.cos(ph) * 280, Math.sin(ph) * Math.sin(th) * 280], i * 3);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // ---- Soleil levant ----
  const sunTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d')!;
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    r.addColorStop(0, 'rgba(255,250,235,1)'); r.addColorStop(0.18, 'rgba(255,224,160,1)'); r.addColorStop(0.32, 'rgba(255,180,90,.55)'); r.addColorStop(1, 'rgba(255,140,40,0)');
    g.fillStyle = r; g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const sunDisk = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTex, transparent: true, fog: false, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  sunDisk.scale.set(46, 46, 1);
  scene.add(sunDisk);
  const SUN_H = new THREE.Vector3(-0.55, 0, -0.835).normalize();

  // ---- 01b · Le plan se dresse en murs (hologramme) ----
  const holoR = reveal(new THREE.MeshBasicMaterial({ color: 0x3f74b4, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }), UP);
  const holoGeos = WALLS_GF.flatMap((w) => wallPieces({ ...w, y0: 0.02, h: 3.0 }, 0.04));
  const holo = new THREE.Mesh(mergeGeometries(holoGeos), holoR.mat);
  scene.add(holo);
  const holoEdgeMat = new THREE.LineBasicMaterial({ color: 0xb8862f, transparent: true, opacity: 0 });
  (holoEdgeMat as any).clippingPlanes = holoR.mat.clippingPlanes;
  const holoEdges = new THREE.LineSegments(new THREE.EdgesGeometry(holo.geometry, 30), holoEdgeMat);
  scene.add(holoEdges);

  // ---- Grue à tour ----
  const YEL = new THREE.MeshStandardMaterial({ color: 0xf2b705, metalness: 0.35, roughness: 0.5 });
  const CRANE_POS = new THREE.Vector3(-13.5, 0, -8.5);
  const MAST = 18;
  const crane = new THREE.Group();
  crane.position.copy(CRANE_POS);
  {
    const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    const s = 0.45, bars: THREE.BufferGeometry[] = [];
    for (const [x, z] of [[-s, -s], [s, -s], [s, s], [-s, s]]) bars.push(barGeo(V(x, 0, z), V(x, MAST, z), 0.1));
    for (let y = 0; y < MAST; y += 1.5) {
      const f: [number, number, number, number][] = [[-s, -s, s, -s], [s, -s, s, s], [s, s, -s, s], [-s, s, -s, -s]];
      f.forEach(([x1, z1, x2, z2], k) => bars.push(barGeo(V(x1, y + (k % 2 ? 1.5 : 0), z1), V(x2, y + (k % 2 ? 0 : 1.5), z2), 0.05)));
      f.forEach(([x1, z1, x2, z2]) => bars.push(barGeo(V(x1, y, z1), V(x2, y, z2), 0.05)));
    }
    const mast = new THREE.Mesh(mergeGeometries(bars), YEL); mast.castShadow = true; crane.add(mast);
    const base = new THREE.Mesh(new THREE.BoxGeometry(3, 0.6, 3), MAT.concrete); base.position.y = 0.3; crane.add(base);
  }
  const slew = new THREE.Group(); slew.position.y = MAST; crane.add(slew);
  {
    const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
    const bars: THREE.BufferGeometry[] = [];
    const L = 23, CJ = -7.5, w = 0.45, hgt = 1.3;
    bars.push(barGeo(V(CJ, 0, -w), V(L, 0, -w), 0.09), barGeo(V(CJ, 0, w), V(L, 0, w), 0.09), barGeo(V(CJ, hgt, 0), V(L, hgt * 0.4, 0), 0.08));
    for (let x = CJ; x < L; x += 1.5) {
      const yt = hgt + ((hgt * 0.4 - hgt) * (x - CJ)) / (L - CJ);
      bars.push(barGeo(V(x, 0, -w), V(x + 0.75, yt, 0), 0.04), barGeo(V(x, 0, w), V(x + 0.75, yt, 0), 0.04), barGeo(V(x, 0, -w), V(x, 0, w), 0.04));
    }
    bars.push(barGeo(V(-0.5, 0, 0), V(0, 4.2, 0), 0.12), barGeo(V(0, 4.2, 0), V(L * 0.6, hgt * 0.7, 0), 0.03), barGeo(V(0, 4.2, 0), V(CJ, 0.2, 0), 0.03));
    const jib = new THREE.Mesh(mergeGeometries(bars), YEL); jib.castShadow = true; slew.add(jib);
    const cw = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.6, 1.6), MAT.concrete); cw.position.set(CJ + 1.4, -0.6, 0); cw.castShadow = true; slew.add(cw);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.5, 1.4), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })); cab.position.set(1.4, -0.9, 0.95); slew.add(cab);
  }
  const trolley = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 1.0), YEL); trolley.position.y = -0.2; slew.add(trolley);
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 4), new THREE.MeshBasicMaterial({ color: 0x222222 })); slew.add(cable);
  const hook = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.6, 0.45), new THREE.MeshStandardMaterial({ color: 0xd9a400, metalness: 0.6, roughness: 0.35 })); slew.add(hook);
  scene.add(crane);
  let slewTarget = 0.6, trolleyTarget = 12, hookYTarget = 6;

  // ---- Toupie béton ----
  const mixer = new THREE.Group();
  const drum = new THREE.Group();
  {
    const dark = new THREE.MeshStandardMaterial({ color: 0x24262a, roughness: 0.6, metalness: 0.4 });
    const white = new THREE.MeshStandardMaterial({ color: 0xeeeae2, roughness: 0.5 });
    const orange = new THREE.MeshStandardMaterial({ color: 0xeaab51, roughness: 0.5 });
    const add = (m: THREE.Mesh, x: number, y: number, z: number) => { m.position.set(x, y, z); m.castShadow = true; mixer.add(m); return m; };
    add(new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.45, 2.2), dark), 0, 0.85, 0);
    add(new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.0, 2.3), white), 2.6, 1.9, 0);
    add(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.8, 2.0), new THREE.MeshStandardMaterial({ color: 0x15181c, metalness: 0.9, roughness: 0.1 })), 3.52, 2.3, 0);
    for (const [x, z] of [[2.4, 1.05], [2.4, -1.05], [-0.8, 1.05], [-0.8, -1.05], [-2.2, 1.05], [-2.2, -1.05]]) {
      const w = add(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 16), dark), x, 0.5, z); w.rotation.x = Math.PI / 2;
    }
    const d1 = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.2, 3.6, 18), white);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.06, 1.12, 0.5, 18), orange);
    band.position.y = 0.4;
    d1.castShadow = true; drum.add(d1, band);
    drum.rotation.z = Math.PI / 2 - 0.25; drum.position.set(-0.9, 2.35, 0);
    mixer.add(drum);
  }
  mixer.visible = false;
  scene.add(mixer);
  const MIX_A = new THREE.Vector3(-38, 0, 16.5), MIX_B = new THREE.Vector3(-15.5, 0, 10.2);

  // ---- Ouvriers et encadrement : silhouettes articulées, géométries et matériaux partagés ----
  // Rôles : walk / carry (se déplacent), hammer (frappe), shovel (pellette), point (donne des consignes),
  // plan (architecte qui lit le plan), tablet (conducteur de travaux), idle.
  type Role = 'walk' | 'carry' | 'hammer' | 'shovel' | 'point' | 'plan' | 'tablet' | 'idle' | 'kneel' | 'lay' | 'signal' | 'inspect' | 'scripted' | 'keys';
  const WG = {
    leg: new THREE.CylinderGeometry(0.075, 0.062, 0.82, 8).translate(0, -0.41, 0),
    boot: new THREE.BoxGeometry(0.13, 0.08, 0.25).translate(0, -0.82, 0.04),
    torso: new THREE.CapsuleGeometry(0.19, 0.34, 4, 10),
    band: new THREE.BoxGeometry(0.4, 0.045, 0.3),
    arm: new THREE.CylinderGeometry(0.055, 0.048, 0.6, 8).translate(0, -0.3, 0),
    hand: new THREE.SphereGeometry(0.055, 8, 6).translate(0, -0.62, 0),
    head: new THREE.SphereGeometry(0.12, 12, 10),
    hat: new THREE.SphereGeometry(0.15, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    brim: new THREE.CylinderGeometry(0.19, 0.19, 0.02, 14),
    plan: new THREE.PlaneGeometry(0.62, 0.44),
    tablet: new THREE.BoxGeometry(0.26, 0.02, 0.19),
    handle: new THREE.CylinderGeometry(0.018, 0.018, 0.34, 6),
    hammerHead: new THREE.BoxGeometry(0.14, 0.05, 0.05),
    shovel: new THREE.CylinderGeometry(0.018, 0.018, 1.1, 6),
    blade: new THREE.BoxGeometry(0.22, 0.02, 0.26),
    block: new THREE.BoxGeometry(0.4, 0.2, 0.2),
  };
  const matCache = new Map<number, THREE.MeshStandardMaterial>();
  const WM = (color: number, rough = 0.7) => {
    if (!matCache.has(color)) matCache.set(color, new THREE.MeshStandardMaterial({ color, roughness: rough }));
    return matCache.get(color)!;
  };
  const bandMat = new THREE.MeshBasicMaterial({ color: 0xe8e8e8, toneMapped: false });
  const paperMat = new THREE.MeshStandardMaterial({ color: 0xf2f4f6, roughness: 0.9, side: THREE.DoubleSide });
  type Worker = { root: THREE.Group; body: THREE.Group; legL: THREE.Group; legR: THREE.Group; armL: THREE.Group; armR: THREE.Group; role: Role; a: number; b: number; path?: THREE.Vector3[]; s: number; speed: number; ry: number; base: THREE.Vector3; seed: number; look?: THREE.Vector3; bend: number; win?: [number, number]; scale: number };
  const workers: Worker[] = [];
  const mkWorker = (o: { vest?: number; helmet?: number; shirt?: number; pants?: number; skin?: number; hair?: boolean; prop?: 'plan' | 'tablet' | 'hammer' | 'shovel' | 'block' }) => {
    const root = new THREE.Group();
    const hip = 0.86;
    const pants = WM(o.pants ?? 0x23314a, 0.85), boot = WM(0x2a1c12, 0.9), skin = WM(o.skin ?? 0x5a3a26, 0.8);
    const top = WM(o.vest ?? 0xff7a1a, 0.6);
    const mesh = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D, x = 0, y = 0, z = 0) => { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); k.castShadow = true; parent.add(k); return k; };
    const leg = (x: number) => { const p = new THREE.Group(); p.position.set(x, hip, 0); mesh(WG.leg, pants, p); mesh(WG.boot, boot, p); root.add(p); return p; };
    const legL = leg(-0.1), legR = leg(0.1);
    const body = new THREE.Group(); body.position.y = hip; root.add(body);
    mesh(WG.torso, top, body, 0, 0.2);
    if (!o.shirt) mesh(WG.band, bandMat, body, 0, 0.14);
    mesh(WG.head, skin, body, 0, 0.64);
    const hatM = WM(o.helmet ?? 0xf6c90e, 0.35);
    if (o.hair) { const h = mesh(WG.hat, hatM, body, 0, 0.665); h.scale.set(0.82, 0.62, 0.82); }
    else { mesh(WG.hat, hatM, body, 0, 0.69); mesh(WG.brim, hatM, body, 0, 0.695); }
    const arm = (s: number) => { const p = new THREE.Group(); p.position.set(s * 0.255, 0.44, 0); p.rotation.z = s * 0.12; mesh(WG.arm, top, p); mesh(WG.hand, skin, p); body.add(p); return p; };
    const armL = arm(-1), armR = arm(1);
    if (o.prop === 'plan') { const pl = mesh(WG.plan, paperMat, armR, -0.24, -0.62, 0.05); pl.rotation.set(-1.2, 0, 0); }
    if (o.prop === 'tablet') mesh(WG.tablet, WM(0x1b1d22, 0.4), armR, 0, -0.64, 0.06);
    if (o.prop === 'hammer') { const h = mesh(WG.handle, WM(0x8a5a32), armR, 0, -0.7, 0.12); h.rotation.x = Math.PI / 2; mesh(WG.hammerHead, WM(0x3a3d42, 0.4), armR, 0, -0.7, 0.3); }
    if (o.prop === 'shovel') { const sh = mesh(WG.shovel, WM(0x8a5a32), armR, 0, -0.62, 0.1); sh.rotation.x = 0.4; mesh(WG.blade, WM(0x50545a, 0.5), armR, 0, -1.12, 0.32); }
    if (o.prop === 'block') mesh(WG.block, MAT.block, armR, -0.25, -0.62, 0.18);
    root.visible = false;
    scene.add(root);
    return { root, body, legL, legR, armL, armR };
  };
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const addWorker = (role: Role, a: number, b: number, pos: THREE.Vector3 | THREE.Vector3[], o: Parameters<typeof mkWorker>[0] = {}, ry = 0, look?: THREE.Vector3, bend = 0.35, win?: [number, number], scale = 1) => {
    const parts = mkWorker(o);
    const path = Array.isArray(pos) ? pos : undefined;
    const base = path ? path[0].clone() : (pos as THREE.Vector3).clone();
    parts.root.position.copy(base);
    parts.root.rotation.y = ry;
    workers.push({ ...parts, role, a, b, path, s: Math.random(), speed: role === 'carry' ? 0.9 : role === 'inspect' ? 0.7 : 1.15, ry, base, seed: Math.random() * 10, look, bend, win, scale });
  };
  const HOUSE = V(0, 1.6, 0);
  const ARCHI = { vest: 0xf4f4f2, shirt: 0xf4f4f2, helmet: 0xffffff, pants: 0x2c3540 };
  const CHEF = { vest: 0x1f4f8f, shirt: 0x1f4f8f, helmet: 0x1e6fd9, pants: 0x2b2b2b };
  const VY = 0xffd23a; // gilet jaune
  const RY = { px: Math.PI / 2, nx: -Math.PI / 2, pz: 0, nz: Math.PI }; // regarder vers +x, -x, +z, -z
  // Chaque geste vise un vrai élément : semelle, poteau, mur, ferme. Fenêtres (a, b) sur la chronologie du chantier.
  // — encadrement, du terrassement à la livraison
  addWorker('plan', 0.1, 0.845, V(11.2, 0, 10.4), { ...ARCHI, prop: 'plan' }, 0, HOUSE);
  addWorker('point', 0.14, 0.845, V(12.3, 0, 9.4), { ...CHEF }, 0, HOUSE);
  addWorker('tablet', 0.2, 0.84, V(13.6, 0, -0.6), { vest: VY, helmet: 0xffffff, prop: 'tablet' }, 0, HOUSE);
  // — terrassement : on creuse les fouilles des semelles
  addWorker('shovel', 0.18, 0.25, V(7.75, 0, 5.55), { prop: 'shovel' }, -2.35);
  addWorker('shovel', 0.18, 0.25, V(-2.33, 0, -5.8), { vest: VY, prop: 'shovel' }, RY.pz);
  // — ferraillage des semelles (à genoux devant les cages d'armatures)
  addWorker('kneel', 0.205, 0.27, V(-7.78, 0, -5), {}, RY.px);
  addWorker('kneel', 0.205, 0.27, V(2.33, 0, 5.78), { vest: VY }, RY.nz);
  addWorker('kneel', 0.21, 0.27, V(-2.33, 0, 0.78), {}, RY.nz);
  // — coulage : on étale le béton dans les semelles et les longrines
  addWorker('shovel', 0.235, 0.33, V(-7, 0, 5.78), { prop: 'shovel' }, RY.nz);
  addWorker('shovel', 0.26, 0.33, V(2.33, 0, -0.75), { vest: VY, prop: 'shovel' }, RY.pz);
  // — manœuvres : allers-retours entre le stock et le chantier (le parcours évite la toupie)
  addWorker('carry', 0.19, 0.5, [V(-8.6, 0, 5.4), V(-8.6, 0, -6.1), V(8.8, 0, -6.1), V(8.8, 0, 5.4)], { prop: 'block' });
  addWorker('carry', 0.2, 0.34, [V(-10.5, 0, 1.8), V(-7.9, 0, 0)], { vest: VY });
  // — structure : coffrage et ferraillage des poteaux, contrôle
  addWorker('hammer', 0.335, 0.4, V(-2.33, FL0, 0.62), { prop: 'hammer' }, RY.nz, undefined, 0.05);
  addWorker('hammer', 0.335, 0.4, V(2.33, FL0, -4.38), { vest: VY, prop: 'hammer' }, RY.nz, undefined, 0.05);
  addWorker('hammer', 0.42, 0.48, V(-7, FL1, -0.62), { prop: 'hammer' }, RY.pz, undefined, 0.05);
  addWorker('inspect', 0.33, 0.5, [V(-9.6, 0, 7.4), V(-9.6, 0, -7.2), V(9.6, 0, -7.2), V(9.6, 0, 7.4)], { vest: 0xf4f4f2, helmet: 0xff6a00, shirt: 0xf4f4f2, prop: 'tablet' });
  addWorker('walk', 0.4, 0.5, [V(-5.6, FL0, -3.4), V(5.6, FL0, -3.4), V(5.6, FL0, 3.4), V(-5.6, FL0, 3.4)], {});
  // — signaleur au pied de la grue, tant qu'elle travaille
  addWorker('signal', 0.31, 0.74, V(-10.2, 0, -5.4), { vest: 0x7ee04a, helmet: 0xffffff }, 0, HOUSE);
  // — maçonnerie : chaque maçon pose ses agglos face à son mur
  addWorker('lay', 0.5, 0.565, V(-6.35, FL0, -1.2), { prop: 'block' }, RY.nx);
  addWorker('lay', 0.5, 0.565, V(6.35, FL0, 1.4), { vest: VY, prop: 'block' }, RY.px);
  addWorker('lay', 0.5, 0.565, V(-3.4, FL0, -4.35), { prop: 'block' }, RY.nz);
  addWorker('carry', 0.5, 0.6, [V(-4.8, FL0, 2.6), V(4.8, FL0, 2.6)], { vest: VY, prop: 'block' });
  addWorker('lay', 0.545, 0.615, V(-6.35, FL1, 2.2), { prop: 'block' }, RY.nx);
  addWorker('lay', 0.545, 0.615, V(-0.8, FL1, -4.35), { vest: VY, prop: 'block' }, RY.nz);
  // — charpente : les charpentiers fixent les fermes à leur pied
  addWorker('hammer', 0.63, 0.72, V(-4.95, ROOF, -4.5), { prop: 'hammer' }, RY.px, undefined, 0.55);
  addWorker('hammer', 0.64, 0.72, V(-0.76, ROOF, 4.5), { vest: VY, prop: 'hammer' }, RY.nx, undefined, 0.55);
  addWorker('walk', 0.62, 0.7, [V(-5.4, ROOF, 0.4), V(1.4, ROOF, 0.4)], {});
  // — livraison : la famille descend de la voiture, l'architecte l'attend avec les clés
  addWorker('scripted', 0.0, 2, [V(9.9, 0, 6.1), V(7.6, 0, 7.4), V(6.9, FL0, 6.7), V(3.0, FL0, 6.4)], { vest: 0x2f6f8f, shirt: 0x2f6f8f, helmet: 0x1a1a1a, hair: true }, 0, undefined, 0, [0.889, 0.93]);
  addWorker('scripted', 0.0, 2, [V(10.3, 0, 5.2), V(8.0, 0, 6.8), V(7.2, FL0, 6.2), V(3.6, FL0, 5.9)], { vest: 0xc2463a, shirt: 0xc2463a, helmet: 0x1a1a1a, hair: true }, 0, undefined, 0, [0.892, 0.935], 1);
  addWorker('scripted', 0.0, 2, [V(10.0, 0, 5.6), V(7.8, 0, 7.1), V(7.0, FL0, 6.5), V(3.3, FL0, 6.9)], { vest: 0xeaab51, shirt: 0xeaab51, helmet: 0x1a1a1a, hair: true }, 0, undefined, 0, [0.895, 0.94], 0.62);
  addWorker('keys', 0.0, 2, V(1.7, FL0, 6.25), { ...ARCHI, helmet: 0x1a1a1a, hair: true }, Math.PI / 2 + 0.2, undefined, 0, [0.886, 2]);

  // ---- Installation de chantier : bungalow, panneau réglementaire, stocks de matériaux ----
  const siteGear = new THREE.Group();
  {
    const add = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, ry = 0) => { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); k.rotation.y = ry; k.castShadow = k.receiveShadow = true; siteGear.add(k); return k; };
    // bungalow de chantier (base vie)
    add(new THREE.BoxGeometry(6, 2.5, 2.4), WM(0xe9e6df, 0.6), 15.4, 1.35, -2.8, 0.25);
    add(new THREE.BoxGeometry(6.2, 0.12, 2.6), WM(0x6c7076, 0.5), 15.4, 2.66, -2.8, 0.25);
    add(new THREE.BoxGeometry(1.4, 0.8, 0.05), MAT.glass, 15.1, 1.7, -1.55, 0.25);
    add(new THREE.BoxGeometry(0.85, 1.95, 0.05), WM(0x1f4f8f, 0.5), 17.0, 1.1, -1.1, 0.25);
    add(new THREE.BoxGeometry(6.2, 0.1, 2.6), WM(0x55595e, 0.6), 15.4, 0.05, -2.8, 0.25);
    // panneau de chantier (obligatoire) face à la rue
    const c = document.createElement('canvas'); c.width = 512; c.height = 300;
    const x = c.getContext('2d')!;
    x.fillStyle = '#13233b'; x.fillRect(0, 0, 512, 300);
    x.fillStyle = '#eaab51'; x.fillRect(0, 0, 512, 10);
    x.font = '700 46px "Barlow Condensed", Arial'; x.fillStyle = '#ffffff'; x.fillText('AM ENGINEERING', 28, 70);
    x.font = '600 22px "Barlow Semi Condensed", Arial'; x.fillStyle = '#eaab51'; x.fillText('ARCHITECTURE · INGÉNIERIE BTP', 28, 102);
    x.font = '500 24px "Barlow", Arial'; x.fillStyle = '#dfe6ef';
    ['Construction d’une villa R+1 · 312 m²', 'Permis de construire n° 2026/xxx', 'Durée des travaux : 11 mois'].forEach((l, i) => x.fillText(l, 28, 160 + i * 38));
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const sign = add(new THREE.PlaneGeometry(2.6, 1.52), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }), 10.4, 2.05, 12.6, 0.35);
    void sign;
    for (const dx of [-1.1, 1.1]) add(new THREE.BoxGeometry(0.08, 2.8, 0.08), WM(0x6c7076, 0.5), 10.4 + dx * Math.cos(0.35), 1.4, 12.6 - dx * Math.sin(0.35) - 0.05, 0.35);
    // tas de sable, palettes de ciment et de parpaings, fers à béton
    const sand = add(new THREE.ConeGeometry(1.5, 1.1, 18), WM(0xd9b77e, 1), -10.6, 0.55, -7.2); void sand;
    for (let i = 0; i < 3; i++) { add(new THREE.BoxGeometry(1.1, 0.12, 1.1), WM(0x9a7448, 0.9), 10.5 + i * 1.3, 0.06, -7.6); add(new THREE.BoxGeometry(1.0, 0.7, 1.0), MAT.block, 10.5 + i * 1.3, 0.47, -7.6); }
    add(new THREE.BoxGeometry(1.1, 0.12, 1.1), WM(0x9a7448, 0.9), -11.2, 0.06, 1.8);
    add(new THREE.BoxGeometry(1.0, 0.5, 1.0), WM(0xd8d3c6, 0.95), -11.2, 0.37, 1.8);
    const bars: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 9; i++) bars.push(new THREE.CylinderGeometry(0.02, 0.02, 6, 5).rotateZ(Math.PI / 2).translate(-11.4, 0.1 + (i % 3) * 0.05, -2.2 + Math.floor(i / 3) * 0.06 + (i % 3) * 0.02));
    const reb = new THREE.Mesh(mergeGeometries(bars), WM(0x8a4a2a, 0.6)); reb.castShadow = true; siteGear.add(reb);
    // barrières de sécurité rouges et blanches
    for (const [bx, bz, r] of [[7.6, 9.4, 0], [5.2, 9.4, 0], [-8.6, 9.0, 0.2]] as const) {
      add(new THREE.BoxGeometry(2.2, 0.16, 0.05), WM(0xd8322b, 0.6), bx, 0.95, bz, r);
      add(new THREE.BoxGeometry(2.2, 0.16, 0.05), WM(0xf4f4f2, 0.6), bx, 0.62, bz, r);
      for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.06, 1.05, 0.06), WM(0x6c7076, 0.5), bx + s * 1.0, 0.52, bz, r);
    }
  }
  siteGear.visible = false;
  scene.add(siteGear);

  // ---- Averse tropicale ----
  const RAIN_N = innerWidth < 760 ? 1100 : 2600;
  const rainPos = new Float32Array(RAIN_N * 6);
  const rainSeed = new Float32Array(RAIN_N * 3);
  for (let i = 0; i < RAIN_N; i++) {
    const x = (Math.random() - 0.5) * 56, z = (Math.random() - 0.5) * 48 + 3, y = Math.random() * 32;
    rainSeed.set([x, y, z], i * 3);
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainMat = new THREE.LineBasicMaterial({ color: 0xbfd2ee, transparent: true, opacity: 0, depthWrite: false });
  const rain = new THREE.LineSegments(rainGeo, rainMat);
  rain.frustumCulled = false; rain.visible = false;
  scene.add(rain);
  let rainK = 0;

  const interior = new THREE.Group();
  {
    const fab = new THREE.MeshStandardMaterial({ color: 0xd9d0c0, roughness: 1 });
    const wd = new THREE.MeshStandardMaterial({ color: 0x8a5a3a, roughness: 0.6 });
    const blk = new THREE.MeshStandardMaterial({ color: 0x1a1b1e, roughness: 0.3, metalness: 0.4 });
    const wht = new THREE.MeshStandardMaterial({ color: 0xf4f2ee, roughness: 0.4 });
    const add = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; interior.add(o); };
    add(3.0, 0.45, 0.95, fab, 3.4, FL0, 3.6); add(3.0, 0.45, 0.22, fab, 3.4, FL0 + 0.45, 4.0); add(0.95, 0.45, 1.8, fab, 4.45, FL0, 2.4);
    add(1.2, 0.35, 0.7, wd, 3.2, FL0, 2.3);
    add(2.2, 0.75, 1.0, wd, -1.0, FL0, 1.8);
    add(2.8, 0.9, 1.0, blk, -4.6, FL0, -1.6); add(3.6, 0.9, 0.6, wht, -4.4, FL0, -4.55);
    add(2.0, 0.5, 2.2, fab, -4.6, FL1, -2.9); add(2.0, 0.9, 0.12, wd, -4.6, FL1, -4.0);
    add(1.8, 0.5, 2.0, fab, 0.0, FL1, -3.0); add(1.8, 0.9, 0.12, wd, 0.0, FL1, -4.0);
    add(1.6, 0.6, 0.8, wht, -6.0, FL1, 1.2); add(0.9, 0.85, 0.5, wht, -6.3, FL1, 3.6);
  }
  interior.visible = false;
  scene.add(interior);
  // ---- « Sous la peau » : la villa devient translucide, les réseaux apparaissent ----
  // Plan des réseaux (comme un plan d'exécution) :
  //  - eau : compteur SODECI en limite de lot → tranchée → réserve + surpresseur à l'arrière
  //    → colonne montante dans la gaine technique (angle arrière gauche) → cuisine, WC, salle de bain ;
  //    eau chaude depuis le chauffe-eau du cellier ;
  //  - évacuation : chute PVC le long du mur gauche → regard → fosse septique + puisard ;
  //  - électricité : coffret CIE sur pilier → câble enterré → tableau près de l'entrée
  //    → circuits éclairage (plafonds) et prises (murs), mise à la terre.
  const ghostMats = [...new Set<THREE.Material>([renderR.mat, edgeR.mat, framesR.mat, slab1R.mat, slab2R.mat, roofR.mat, colsGF.r.mat, colsFF.r.mat, beamsGF.mat, beamsFF.mat, MAT.steel, MAT.wood, MAT.block, MAT.alu, MAT.concrete])];
  const ghostBase = new Map(ghostMats.map((m) => [m, { t: m.transparent, o: m.opacity, d: m.depthWrite, c: ((m as THREE.MeshStandardMaterial).color ?? new THREE.Color(0xffffff)).clone() }]));
  const GHOST_TINT = new THREE.Color(0xa9c4e2);
  let ghostOn = false;
  const setGhost = (k: number) => {
    const on = k > 0.002;
    if (on !== ghostOn) {
      ghostOn = on;
      for (const m of ghostMats) {
        const b = ghostBase.get(m)!;
        m.transparent = on ? true : b.t;
        m.depthWrite = on ? false : b.d;
        if (!on) { m.opacity = b.o; (m as THREE.MeshStandardMaterial).color?.copy(b.c); }
        m.needsUpdate = true;
      }
    }
    if (!on) return;
    for (const m of ghostMats) {
      const b = ghostBase.get(m)!;
      const floor = m === edgeR.mat ? 0.3 : m === MAT.wood ? 0.14 : 0.07;
      m.opacity = lerp(b.o, Math.min(b.o, floor), k);
      (m as THREE.MeshStandardMaterial).color?.copy(b.c).lerp(GHOST_TINT, k);
    }
  };

  // tuyau rond : segments cylindriques + raccords aux coudes
  const tube = (pts: THREE.Vector3[], r: number) => {
    const out: THREE.BufferGeometry[] = [];
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const len = a.distanceTo(b);
      if (len < 1e-4) continue;
      const g = new THREE.CylinderGeometry(r, r, len, 10, 1, true);
      g.translate(0, len / 2, 0);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, b.clone().sub(a).normalize()));
      g.translate(a.x, a.y, a.z);
      out.push(g);
    }
    for (let i = 1; i < pts.length - 1; i++) { const s = new THREE.SphereGeometry(r * 1.3, 10, 8); s.translate(pts[i].x, pts[i].y, pts[i].z); out.push(s); }
    return out;
  };
  const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const flowTime = { value: 0 };
  const netMat = (color: number, emissive: number) => new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: 0.55, roughness: 0.3, metalness: 0.15 });
  const flowing = <R extends { mat: THREE.MeshStandardMaterial }>(r: R, speed: number, freq: number): R => {
    const sp = { value: speed }, fq = { value: freq };
    r.mat.onBeforeCompile = (sh) => {
      sh.uniforms.uFlowT = flowTime; sh.uniforms.uFlowS = sp; sh.uniforms.uFlowF = fq;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFlowP;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvFlowP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFlowP; uniform float uFlowT, uFlowS, uFlowF;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat fw = fract((vFlowP.x * 0.55 + vFlowP.y + vFlowP.z * 0.45) * uFlowF - uFlowT * uFlowS);\ntotalEmissiveRadiance *= 0.55 + 2.2 * smoothstep(0.78, 1.0, fw);');
    };
    r.mat.customProgramCacheKey = () => 'flow';
    return r;
  };
  const coldR = flowing(reveal(netMat(0x2f8cff, 0x0b46b8), UP), 0.9, 0.5);
  const hotR = flowing(reveal(netMat(0xe8493b, 0x8f1a10), UP), 0.9, 0.5);
  const drainR = flowing(reveal(netMat(0x7d8794, 0x2a3038), UP), -0.5, 0.35);
  const elecR = flowing(reveal(netMat(0xf5a524, 0x8a5200), UP), 1.8, 0.7);
  const earthR = reveal(netMat(0x9ccc3a, 0x3d5a10), UP);
  const climR = flowing(reveal(netMat(0x2bb3a3, 0x0d5d55), UP), 0.7, 0.45);

  const GW = -6.72; // face intérieure du mur gauche
  const GT = -4.25; // gaine technique (angle arrière gauche)
  // eau froide (PEHD enterré puis PER bleu)
  const cold = mergeGeometries([
    ...tube([V3(7.8, 0.12, 9.4), V3(7.8, 0.07, 8.0), V3(8.6, 0.07, 7.2), V3(8.6, 0.07, -6.2), V3(-8.4, 0.07, -6.2), V3(-8.4, 0.3, -4.3)], 0.045),
    ...tube([V3(-7.9, 0.45, -4.3), V3(-7.25, 0.45, GT), V3(GW + 0.12, 0.45, GT), V3(GW + 0.12, FL1 + 0.25, GT)], 0.04),
    ...tube([V3(GW + 0.12, FL0 + 0.25, GT), V3(GW + 0.12, FL0 + 0.25, -4.72), V3(-4.4, FL0 + 0.25, -4.72), V3(-4.4, FL0 + 0.95, -4.72)], 0.03),
    ...tube([V3(GW + 0.12, FL0 + 0.25, GT), V3(-6.3, FL0 + 0.25, GT), V3(-6.3, FL0 + 0.25, -3.4)], 0.03),
    ...tube([V3(GW + 0.12, FL0 + 0.25, GT), V3(GW, FL0 + 0.25, GT), V3(GW, FL0 + 0.25, 3.6), V3(-6.4, FL0 + 0.25, 3.6), V3(-6.4, FL0 + 0.5, 3.6)], 0.03),
    ...tube([V3(GW + 0.12, FL1 + 0.25, GT), V3(GW, FL1 + 0.25, GT), V3(GW, FL1 + 0.25, 3.6), V3(-6.3, FL1 + 0.25, 3.6), V3(-6.3, FL1 + 0.85, 3.6)], 0.03),
    ...tube([V3(GW, FL1 + 0.25, 1.2), V3(-6.1, FL1 + 0.25, 1.2), V3(-6.1, FL1 + 0.6, 1.2)], 0.025),
    ...tube([V3(GW, FL1 + 0.25, 2.4), V3(-6.4, FL1 + 0.25, 2.4), V3(-6.4, FL1 + 0.45, 2.4)], 0.025),
  ]);
  // eau chaude (PER rouge) depuis le chauffe-eau
  const hot = mergeGeometries([
    ...tube([V3(-6.3, FL0 + 1.15, -3.4), V3(-6.3, FL0 + 1.15, -4.05), V3(GW + 0.27, FL0 + 1.15, -4.05), V3(GW + 0.27, FL1 + 0.37, -4.05), V3(GW + 0.15, FL1 + 0.37, -4.05), V3(GW + 0.15, FL1 + 0.37, 3.6), V3(-6.18, FL1 + 0.37, 3.6), V3(-6.18, FL1 + 0.85, 3.6)], 0.028),
    ...tube([V3(GW + 0.15, FL1 + 0.37, 1.2), V3(-5.95, FL1 + 0.37, 1.2), V3(-5.95, FL1 + 0.6, 1.2)], 0.025),
    ...tube([V3(-6.3, FL0 + 0.37, -3.1), V3(-6.3, FL0 + 0.37, -4.6), V3(-4.25, FL0 + 0.37, -4.6), V3(-4.25, FL0 + 0.95, -4.6)], 0.028),
  ]);
  // évacuations (PVC gris Ø100 pour la chute, Ø50 pour les appareils)
  const SZ = 2.9; // position de la chute le long du mur gauche
  const drain = mergeGeometries([
    ...tube([V3(GW + 0.05, ROOF - 0.2, SZ), V3(GW + 0.05, 0.18, SZ), V3(-7.6, 0.18, SZ), V3(-8.3, 0.12, SZ)], 0.06),
    ...tube([V3(-6.1, FL1 + 0.12, 1.2), V3(GW + 0.05, FL1 + 0.1, 1.2), V3(GW + 0.05, FL1 + 0.06, SZ - 0.1)], 0.035),
    ...tube([V3(-6.4, FL1 + 0.12, 2.4), V3(GW + 0.05, FL1 + 0.08, 2.4), V3(GW + 0.05, FL1 + 0.06, SZ - 0.1)], 0.05),
    ...tube([V3(-6.3, FL1 + 0.45, 3.6), V3(-6.3, FL1 + 0.12, 3.6), V3(GW + 0.05, FL1 + 0.1, 3.6), V3(GW + 0.05, FL1 + 0.06, SZ + 0.1)], 0.035),
    ...tube([V3(-6.4, FL0 + 0.12, 3.6), V3(GW + 0.05, FL0 + 0.08, 3.6), V3(GW + 0.05, FL0 + 0.06, SZ + 0.1)], 0.05),
    ...tube([V3(-4.4, FL0 + 0.55, -4.62), V3(-4.4, 0.22, -4.62), V3(-4.4, 0.18, -5.6), V3(-8.3, 0.14, -5.6), V3(-8.3, 0.12, SZ)], 0.045),
    ...tube([V3(-8.3, 0.1, SZ), V3(-8.3, 0.08, 6.9), V3(-8.6, 0.08, 7.3)], 0.06),
    ...tube([V3(-8.6, 0.08, 8.7), V3(-8.6, 0.08, 9.8)], 0.05),
  ]);
  // électricité : branchement, distribution plafonds, prises, terre
  const EP = V3(2.35, FL0 + 1.35, 4.72); // tableau électrique, à côté de la porte d'entrée
  const L0 = FL1 - 0.22, L1 = ROOF - 0.22; // passages en plafond
  const elecGeos: THREE.BufferGeometry[] = [
    ...tube([V3(8.6, 0.65, 8.38), V3(8.6, 0.07, 8.2), V3(8.6, 0.07, 4.4), V3(7.3, 0.07, 4.4), V3(6.8, FL0 + 0.25, 4.4), V3(EP.x, FL0 + 0.25, 4.72), V3(EP.x, EP.y - 0.4, 4.72)], 0.035),
    ...tube([V3(EP.x, EP.y + 0.4, 4.72), V3(EP.x, L0, 4.72), V3(EP.x, L0, 0), V3(-6.3, L0, 0)], 0.022),
    ...tube([V3(EP.x, L0, 0), V3(6.4, L0, 0)], 0.022),
    ...tube([V3(EP.x + 0.15, EP.y + 0.4, 4.72), V3(EP.x + 0.15, L0 + 0.1, 4.72), V3(2.15, L0 + 0.1, 4.6), V3(2.15, L1, 4.6), V3(2.15, L1, 0), V3(-6.3, L1, 0)], 0.022),
    ...tube([V3(-6.3, L0, 0), V3(-6.3, L0, -3.4), V3(-6.3, FL0 + 1.6, -3.4)], 0.018),
  ];
  const lights: [number, number, number][] = [];
  for (const x of [-4.6, 0, 4.6]) for (const z of [-2.5, 2.5]) {
    elecGeos.push(...tube([V3(x, L0, 0), V3(x, L0, z)], 0.018)); lights.push([x, FL1 - 0.06, z]);
    if (x < 2) { elecGeos.push(...tube([V3(x, L1, 0), V3(x, L1, z)], 0.018)); lights.push([x, ROOF - 0.06, z]); }
  }
  const sockets: [number, number, number, number][] = []; // x, y, z, orientation
  const socketRun = (pts: THREE.Vector3[], at: THREE.Vector3[], rot: number) => { elecGeos.push(...tube(pts, 0.016)); for (const p of at) sockets.push([p.x, p.y, p.z, rot]); };
  socketRun([V3(6.4, L0, 0), V3(6.72, L0, 0), V3(6.72, FL0 + 0.3, 0), V3(6.72, FL0 + 0.3, -4.0), V3(-3.0, FL0 + 0.3, -4.72)], [V3(6.72, FL0 + 0.3, -2.5), V3(6.72, FL0 + 0.3, 0), V3(4.0, FL0 + 0.3, -4.72), V3(1.0, FL0 + 0.3, -4.72), V3(-2.0, FL0 + 0.3, -4.72)], 0);
  socketRun([V3(-4.6, L0, 0), V3(-4.6, L0, -1.6), V3(-4.6, FL0 + 0.9, -1.6)], [V3(-4.6, FL0 + 0.9, -1.6)], 0);
  socketRun([V3(0, L1, 0), V3(0, L1, -4.72), V3(0, FL1 + 0.3, -4.72), V3(-6.0, FL1 + 0.3, -4.72)], [V3(-1.0, FL1 + 0.3, -4.72), V3(1.0, FL1 + 0.3, -4.72), V3(-3.6, FL1 + 0.3, -4.72), V3(-5.6, FL1 + 0.3, -4.72)], 0);
  const electric = mergeGeometries(elecGeos);
  const earth = mergeGeometries([...tube([V3(EP.x - 0.12, EP.y - 0.4, 4.72), V3(EP.x - 0.12, 0.07, 4.85), V3(8.1, 0.07, 6.2), V3(8.1, -0.6, 6.2)], 0.014)]);

  // climatisation : 4 splits (séjour, cuisine, 2 chambres) reliés aux groupes extérieurs posés contre le mur arrière
  const SPLITS = [V3(1.5, FL1 - 0.45, -4.62), V3(-3.4, FL1 - 0.45, -4.62), V3(-2.4, ROOF - 0.45, -4.62), V3(1.0, ROOF - 0.45, -4.62)];
  const clim = mergeGeometries(SPLITS.flatMap((p, i) => {
    const ox = 3.6 + i * 1.05;
    return tube([V3(p.x + 0.3, p.y, -4.72), V3(p.x + 0.3, p.y, -5.12), V3(p.x + 0.3, 0.75 + (i % 2) * 0.05, -5.12), V3(ox, 0.75 + (i % 2) * 0.05, -5.12), V3(ox, 0.55, -5.35)], 0.02);
  }));
  const nets = new THREE.Group();
  nets.add(new THREE.Mesh(cold, coldR.mat), new THREE.Mesh(hot, hotR.mat), new THREE.Mesh(drain, drainR.mat), new THREE.Mesh(electric, elecR.mat), new THREE.Mesh(earth, earthR.mat), new THREE.Mesh(clim, climR.mat));
  nets.visible = false;
  scene.add(nets);

  // équipements : extérieur (pilier technique, regards, réserve d'eau) et intérieur (tableau, chauffe-eau, appareils)
  const eqOut = new THREE.Group();
  const eqIn = new THREE.Group();
  {
    const conc = new THREE.MeshStandardMaterial({ color: 0xbdb8b0, roughness: 0.95 });
    const white = new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: 0.4 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x24272c, roughness: 0.5, metalness: 0.3 });
    const blueT = new THREE.MeshStandardMaterial({ color: 0x2a6fb5, roughness: 0.55 });
    const glowW = new THREE.MeshBasicMaterial({ color: 0xfff3dc, toneMapped: false });
    const box = (g: THREE.Group, w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, ry = 0) => {
      const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; g.add(o); return o;
    };
    const cyl = (g: THREE.Group, r: number, h: number, m: THREE.Material, x: number, y: number, z: number) => {
      const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), m); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; g.add(o); return o;
    };
    // pilier technique en limite de lot : coffret compteur CIE + disjoncteur de branchement
    box(eqOut, 0.8, 1.6, 0.4, conc, 8.6, 0, 8.6);
    box(eqOut, 0.5, 0.62, 0.16, white, 8.6, 0.72, 8.36);
    box(eqOut, 0.22, 0.16, 0.02, dark, 8.6, 1.08, 8.27);
    // regard du compteur d'eau SODECI
    box(eqOut, 0.6, 0.12, 0.45, conc, 7.8, 0, 9.4);
    cyl(eqOut, 0.09, 0.05, blueT, 7.8, 0.12, 9.4);
    // réserve d'eau 1 000 L + surpresseur à l'arrière
    cyl(eqOut, 0.55, 1.35, blueT, -8.4, 0, -3.5);
    box(eqOut, 0.5, 0.35, 0.35, dark, -7.95, 0, -4.3);
    // regard de visite + fosse septique et puisard (enterrés, visibles pendant la radiographie)
    box(eqIn, 0.6, 0.1, 0.6, conc, -8.3, 0, SZ);
    box(eqIn, 1.2, 0.35, 2.2, conc, -8.6, -0.05, 8.0);
    cyl(eqIn, 0.55, 0.3, conc, -8.6, -0.05, 10.3);
    // tableau électrique et chauffe-eau
    box(eqIn, 0.55, 0.8, 0.12, white, EP.x, EP.y - 0.4, 4.78);
    box(eqIn, 0.45, 0.08, 0.02, dark, EP.x, EP.y + 0.05, 4.71);
    box(eqIn, 0.45, 0.08, 0.02, dark, EP.x, EP.y - 0.2, 4.71);
    cyl(eqIn, 0.28, 0.95, white, -6.3, FL0 + 0.25, -3.4);
    // appareils sanitaires : WC et lave-mains au rez-de-chaussée, WC à l'étage
    box(eqIn, 0.38, 0.42, 0.6, white, -6.4, FL0, 3.95);
    box(eqIn, 0.38, 0.42, 0.6, white, -6.4, FL1, 2.4);
    box(eqIn, 0.45, 0.12, 0.35, white, -6.45, FL0 + 0.75, 3.2);
    // baignoire, vasque, évier et plan de cuisine (le mobilier est masqué pendant la radiographie)
    box(eqIn, 1.6, 0.55, 0.75, white, -6.0, FL1, 1.2);
    box(eqIn, 0.9, 0.85, 0.5, white, -6.3, FL1, 3.6);
    box(eqIn, 3.6, 0.9, 0.62, white, -4.4, FL0, -4.45);
    box(eqIn, 0.6, 0.06, 0.42, dark, -4.4, FL0 + 0.9, -4.45);
    // climatisation : unités intérieures murales et groupes extérieurs
    for (const p of SPLITS) box(eqIn, 0.92, 0.3, 0.22, white, p.x, p.y - 0.15, -4.55);
    for (let i = 0; i < SPLITS.length; i++) {
      const ox = 3.6 + i * 1.05;
      box(eqOut, 0.82, 0.55, 0.32, white, ox, 0.2, -5.45);
      const fan = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), dark); fan.position.set(ox - 0.12, 0.47, -5.62); fan.rotation.y = Math.PI; eqOut.add(fan);
    }
    // points lumineux et prises
    for (const [x, y, z] of lights) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 20), glowW); d.position.set(x, y, z); eqIn.add(d); }
    for (const [x, y, z] of sockets) box(eqIn, Math.abs(z) > 4.5 ? 0.1 : 0.03, 0.1, Math.abs(z) > 4.5 ? 0.03 : 0.1, white, x, y - 0.05, z);
  }
  eqOut.visible = false; eqIn.visible = false;
  scene.add(eqOut, eqIn);

  // étiquettes (toujours lisibles à travers les murs)
  const leaderMat = new THREE.LineBasicMaterial({ color: 0x13233b, transparent: true, opacity: 0, depthTest: false });
  const leaders: THREE.Line[] = [];
  const labelSprite = (text: string, x: number, y: number, z: number, dot = '#eaab51', anchor?: THREE.Vector3, win: [number, number] = [0.745, 0.8]) => {
    const c = document.createElement('canvas');
    c.width = 640; c.height = 112;
    const g = c.getContext('2d')!;
    g.font = '600 44px "Barlow Semi Condensed", "Barlow", Arial, sans-serif';
    const w = Math.min(c.width - 4, g.measureText(text).width + 78);
    g.fillStyle = 'rgba(255,255,255,.94)';
    g.beginPath(); g.roundRect(2, 14, w, 84, 14); g.fill();
    g.strokeStyle = 'rgba(19,35,59,.6)'; g.lineWidth = 3; g.stroke();
    g.fillStyle = dot; g.beginPath(); g.roundRect(18, 30, 14, 52, 7); g.fill();
    g.fillStyle = '#13233b'; g.fillText(text, 50, 71);
    if (anchor) {
      const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([anchor, new THREE.Vector3(x, y, z)]), leaderMat.clone());
      l.renderOrder = 19; leaders.push(l);
      const pin = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: 0x13233b, depthTest: false, transparent: true }));
      pin.position.copy(anchor); pin.renderOrder = 19; l.add(pin);
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    // taille constante à l'écran, quelle que soit la distance de la caméra
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, opacity: 0, sizeAttenuation: false }));
    s.center.set(0.03, 0.5);
    s.scale.set(0.235, 0.235 * (c.height / c.width), 1);
    s.position.set(x, y, z);
    s.renderOrder = 20;
    s.userData.win = win;
    s.userData.leader = anchor ? leaders[leaders.length - 1] : null;
    return s;
  };
  const netLabels = new THREE.Group();
  netLabels.add(
    labelSprite('Compteur électrique CIE', 9.6, 3.2, 8.6, '#f5a524', V3(8.6, 1.05, 8.3), [0.742, 0.766]),
    labelSprite('Compteur d’eau SODECI', 7.6, 2.0, 11.0, '#2f8cff', V3(7.8, 0.15, 9.4), [0.742, 0.766]),
    labelSprite('Tableau électrique', 3.6, FL0 + 2.6, 6.2, '#f5a524', V3(EP.x, EP.y, 4.8), [0.745, 0.768]),
    labelSprite('Chauffe-eau 200 L', -8.6, FL0 + 2.4, -2.2, '#e8493b', V3(-6.3, FL0 + 0.9, -3.4), [0.758, 0.8]),
    labelSprite('Réserve 1 000 L + surpresseur', -11.8, 2.6, -4.2, '#2f8cff', V3(-8.4, 1.2, -3.5), [0.772, 0.8]),
    labelSprite('Chute eaux usées Ø100', -10.2, FL1 + 2.2, SZ + 1.2, '#7d8794', V3(GW, FL1 + 1.0, SZ), [0.754, 0.78]),
    labelSprite('Fosse septique + puisard', -12.0, 1.4, 9.6, '#7d8794', V3(-8.6, 0.3, 8.0), [0.754, 0.778]),
    labelSprite('Climatisation : 4 splits', 6.4, 2.4, -7.6, '#2bb3a3', V3(5.2, 0.6, -5.45), [0.774, 0.8]),
  );
  netLabels.add(...leaders);
  netLabels.visible = false;
  scene.add(netLabels);
  const scanMat = new THREE.MeshBasicMaterial({ color: 0xeaab51, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const scanPlane = new THREE.Mesh(new THREE.PlaneGeometry(16.5, 12.5), scanMat);
  scanPlane.rotation.x = -Math.PI / 2;
  const scanEdge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(16.5, 12.5)), new THREE.LineBasicMaterial({ color: 0xc8871f, transparent: true, opacity: 0 }));
  scanPlane.add(scanEdge);
  scanPlane.visible = false;
  scene.add(scanPlane);

  // ---- Fin : le quartier prend vie (villas voisines qui s'élèvent, rue, lampadaires) ----
  const nbGlow = new THREE.MeshBasicMaterial({ color: 0xffc983, transparent: true, opacity: 0, toneMapped: false });
  type Ring = { walls: THREE.BufferGeometry[]; roofs: THREE.BufferGeometry[]; wins: THREE.BufferGeometry[]; a: number; b: number };
  const rings: Ring[] = [{ walls: [], roofs: [], wins: [], a: 0.8, b: 0.835 }, { walls: [], roofs: [], wins: [], a: 0.815, b: 0.855 }, { walls: [], roofs: [], wins: [], a: 0.83, b: 0.875 }];
  const WALLC = [0xf1ece2, 0xe8d8bf, 0xdcc6a6, 0xf4efe6, 0xd3d9db, 0xe9dfd0];
  const ROOFC = [0x3b3f45, 0x8a4b32, 0x55595f, 0x7a4630];
  const tint = (g: THREE.BufferGeometry, hex: number) => {
    const c = new THREE.Color(hex), n = g.attributes.position.count, arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) arr.set([c.r, c.g, c.b], i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    return g;
  };
  const place = (g: THREE.BufferGeometry, x: number, y: number, z: number, ry: number) => { g.rotateY(ry); g.translate(x, y, z); return g; };
  const neighbour = (ring: number, x: number, z: number, ry: number, w: number, d: number, floors: number, k: number) => {
    const R = rings[ring], H = 3.1 * floors;
    R.walls.push(tint(place(new THREE.BoxGeometry(w, H, d).toNonIndexed(), x, 0.3 + H / 2, z, ry), WALLC[k % WALLC.length]));
    R.walls.push(tint(place(new THREE.BoxGeometry(w + 0.8, 0.3, d + 0.8).toNonIndexed(), x, 0.15, z, ry), 0xcfc7b8));
    const roof = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1).toNonIndexed();
    roof.rotateY(Math.PI / 4); roof.scale(w + 1.4, 2.2, d + 1.4);
    R.roofs.push(tint(place(roof, x, 0.3 + H + 1.1, z, ry), ROOFC[k % ROOFC.length]));
    for (let f = 0; f < floors; f++) for (let i = 0; i < Math.max(2, Math.floor(w / 2.6)); i++) {
      const n = Math.max(2, Math.floor(w / 2.6));
      const gx = -w / 2 + (w / n) * (i + 0.5);
      for (const sz of [1, -1]) R.wins.push(place(new THREE.BoxGeometry((w / n) * 0.5, 1.3, 0.06).toNonIndexed().translate(gx, 0, sz * (d / 2 + 0.03)), x, 0.3 + f * 3.1 + 1.6, z, ry));
    }
  };
  neighbour(0, -24, -2, 0.12, 10, 9, 2, 0); neighbour(0, 24.5, -4, -0.1, 11, 9, 2, 1); neighbour(0, -4, -26, 0, 12, 9, 2, 2);
  neighbour(1, -26, -22, 0.3, 10, 8, 1, 3); neighbour(1, 15, -27, -0.18, 10, 9, 2, 4); neighbour(1, 31, -21, -0.35, 9, 8, 1, 5);
  neighbour(2, -45, -6, 0.2, 11, 9, 2, 1); neighbour(2, -40, -32, 0.45, 10, 9, 2, 0); neighbour(2, 6, -46, 0.05, 12, 10, 2, 3); neighbour(2, 38, -40, -0.4, 10, 9, 1, 2); neighbour(2, 45, 2, -0.15, 11, 9, 2, 4);
  const nbMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
  const nbRoofMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.2 });
  const ringObjs = rings.map((R) => {
    const wr = reveal(nbMat, UP), rr = reveal(nbRoofMat, UP), gr = reveal(nbGlow, UP);
    const g = new THREE.Group();
    const walls = new THREE.Mesh(mergeGeometries(R.walls), wr.mat); walls.castShadow = walls.receiveShadow = true;
    const roofs = new THREE.Mesh(mergeGeometries(R.roofs), rr.mat); roofs.castShadow = true;
    const wins = new THREE.Mesh(mergeGeometries(R.wins), gr.mat);
    g.add(walls, roofs, wins); g.visible = false; scene.add(g);
    return { g, glow: gr.mat as unknown as THREE.MeshBasicMaterial, set: (c: number) => { wr.set(c); rr.set(c); gr.set(c); }, a: R.a, b: R.b };
  });
  // rue, marquage et lampadaires
  const street = new THREE.Group();
  {
    const road = new THREE.Mesh(new THREE.PlaneGeometry(130, 6.2), new THREE.MeshStandardMaterial({ color: 0x4a4d52, roughness: 0.95 }));
    road.rotation.x = -Math.PI / 2; road.position.set(0, 0.012, 15.6); road.receiveShadow = true; street.add(road);
    const dashes: THREE.BufferGeometry[] = [];
    for (let x = -62; x < 62; x += 4) dashes.push(new THREE.PlaneGeometry(2, 0.14).rotateX(-Math.PI / 2).translate(x, 0.016, 15.6));
    street.add(new THREE.Mesh(mergeGeometries(dashes), new THREE.MeshBasicMaterial({ color: 0xf2f0ea })));
    const poles: THREE.BufferGeometry[] = [], heads: THREE.BufferGeometry[] = [];
    for (let x = -48; x <= 48; x += 12) {
      if (x > -9 && x < 20) continue; // pas de mât devant la maison ni dans la piscine
      poles.push(new THREE.CylinderGeometry(0.07, 0.09, 5.6, 6).translate(x, 2.8, 12.4), new THREE.BoxGeometry(0.08, 0.08, 1.2).translate(x, 5.55, 12.95));
      heads.push(new THREE.BoxGeometry(0.5, 0.1, 0.28).translate(x, 5.48, 13.5));
    }
    const pm = new THREE.Mesh(mergeGeometries(poles), new THREE.MeshStandardMaterial({ color: 0x3c4047, metalness: 0.5, roughness: 0.4 })); pm.castShadow = true;
    street.add(pm, new THREE.Mesh(mergeGeometries(heads), nbGlow));
  }
  street.visible = false;
  scene.add(street);

  // ---- Charge suspendue au crochet de la grue (banches, armatures) ----
  const craneLoad = new THREE.Group();
  {
    const bundle = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.24, 0.55), MAT.wood); bundle.castShadow = true; craneLoad.add(bundle);
    for (const s of [-1, 1]) craneLoad.add(new THREE.Mesh(barGeo(new THREE.Vector3(0, 0.95, 0), new THREE.Vector3(s * 1.15, 0.12, 0), 0.025), new THREE.MeshBasicMaterial({ color: 0x2a2a2a })));
  }
  craneLoad.visible = false;
  slew.add(craneLoad);
  let loadOn = false;
  const STORE = new THREE.Vector3(-11.4, 0, -2.2);
  const LIFT_GF = [new THREE.Vector3(-2.33, FL0, 0), new THREE.Vector3(2.33, FL0, -5), new THREE.Vector3(7, FL0, 0)];
  const LIFT_FF = [new THREE.Vector3(-4.6, FL1, -2.5), new THREE.Vector3(0, FL1, 2.5), new THREE.Vector3(-7, FL1, 0)];
  const aimCrane = (p: THREE.Vector3, hookY: number) => {
    const dx = p.x - CRANE_POS.x, dz = p.z - CRANE_POS.z;
    slewTarget = Math.atan2(-dz, dx);
    trolleyTarget = Math.min(21.5, Math.max(4, Math.hypot(dx, dz)));
    hookYTarget = hookY;
  };

  // ---- Allée & voiture ----
  const gravel = new THREE.MeshStandardMaterial({ color: 0x3a3733, roughness: 1, transparent: true, opacity: 0 });
  for (const [x, z, w, d] of [[12.6, 13, 7.4, 3.4], [10.8, 7.6, 3.2, 10.8]] as const) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), gravel); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.01, z); m.receiveShadow = true; scene.add(m);
  }
  const car = new THREE.Group();
  const wheels: THREE.Mesh[] = [];
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfff6e0, toneMapped: false });
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xff2a2a, toneMapped: false });
  const beams: THREE.SpotLight[] = [];
  {
    const paint = new THREE.MeshStandardMaterial({ color: 0x23272d, metalness: 0.75, roughness: 0.28 });
    const tint = new THREE.MeshStandardMaterial({ color: 0x0c0e11, metalness: 0.9, roughness: 0.08 });
    const tyre = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
    const lower = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.78, 1.96), paint); lower.position.y = 0.72; lower.castShadow = true;
    const upper = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.66, 1.78), tint); upper.position.set(-0.25, 1.42, 0); upper.castShadow = true;
    const roofC = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.06, 1.7), paint); roofC.position.set(-0.3, 1.78, 0);
    car.add(lower, upper, roofC);
    for (const [x, z] of [[1.5, 0.92], [1.5, -0.92], [-1.5, 0.92], [-1.5, -0.92]]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 18), tyre); w.rotation.x = Math.PI / 2; w.position.set(x, 0.4, z); car.add(w); wheels.push(w);
    }
    for (const z of [0.68, -0.68]) {
      const h = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.42), headMat); h.position.set(2.36, 0.86, z); car.add(h);
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.46), tailMat); t.position.set(-2.36, 0.9, z); car.add(t);
      const sp = new THREE.SpotLight(0xfff0d0, 0, 26, 0.42, 0.55, 1.3);
      sp.position.set(2.4, 0.86, z); sp.target.position.set(12, 0, z * 2.5);
      car.add(sp, sp.target); beams.push(sp);
    }
  }
  car.visible = false;
  scene.add(car);
  const carPath = new THREE.CatmullRomCurve3([V3(36, 0, 13), V3(20, 0, 13), V3(13.6, 0, 12.2), V3(10.9, 0, 8.6), V3(10.8, 0, 4.2)], false, 'centripetal');
  const carLen = carPath.getLength();
  let carDist = 0;

  // ---- Fin interactive (glisser pour tourner, cliquer sur la maison) ----
  let orbit = 0, orbitS = 0, dragging = false, dragX = 0, moved = 0;
  const finalOn = () => current > 0.985;
  canvas.addEventListener('pointerdown', (e) => { if (!finalOn()) return; dragging = true; dragX = e.clientX; moved = 0; try { canvas.setPointerCapture(e.pointerId); } catch {} });
  canvas.addEventListener('pointermove', (e) => {
    canvas.style.cursor = finalOn() ? (dragging ? 'grabbing' : 'grab') : '';
    if (!dragging) return;
    const dx = e.clientX - dragX; dragX = e.clientX; moved += Math.abs(dx);
    orbit -= dx * 0.006;
  });
  const ray = new THREE.Raycaster();
  canvas.addEventListener('pointerup', (e) => {
    if (!dragging) return;
    dragging = false;
    if (moved < 6) {
      const r = canvas.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
      if (ray.intersectObjects([renderWalls, edges, glass, ...sheets.children], false).length) location.href = '/configurateur';
    }
  });

  // ---- Application des extras (fonction pure de P et o) ----
  let baseHemi = 0.8;
  const SKY = {
    dayTop: new THREE.Color(1.12, 1.12, 1.12) /* > 1 : le haut du ciel sature au blanc pur */, dayHor: C(0xfafafb), dayBot: C(0xf3f4f6),
    rainTop: C(0x7d8794), rainHor: C(0xb9bdc0), rainBot: C(0x9ea19f),
    nightTop: C(0x08111f), nightHor: C(0x1b2a44), nightBot: C(0x0d1420),
    dawnTop: C(0x14284a), dawnHor: C(0xf2a65a), dawnBot: C(0x3a2a1c),
    groundDay: C(0xb9bbbe), groundNight: C(0x1a2131), groundDawn: C(0x8f7458), groundTech: C(0xd3deea),
  };
  const applyExtras = (P: number, o: number) => {
    // hologramme : le plan se dresse en murs, puis s'efface
    const hu = seg(o, 0.15, 0.19), hd = seg(o, 0.2, 0.24);
    holoR.set(0.02 + 3.0 * ease(hu));
    (holoR.mat as unknown as THREE.MeshBasicMaterial).opacity = 0.16 * (1 - hd);
    holoEdgeMat.opacity = 0.85 * (hu > 0 ? 1 : 0) * (1 - hd);
    holo.visible = holoEdges.visible = hu > 0 && hd < 1;

    // grue : sort du sol, travaille, puis redescend
    const cIn = ease(seg(o, 0.27, 0.31)), cOut = ease(seg(o, 0.75, 0.79));
    crane.position.y = -MAST - 6 + (MAST + 6) * (cIn - cOut);
    crane.visible = cIn > 0 && cOut < 1;
    const active = trusses.findIndex((_, i) => { const k = seg(o, 0.62 + i * 0.0045, 0.645 + i * 0.0045); return k > 0 && k < 1; });
    if (active >= 0) {
      const t = trusses[active];
      const dx = t.position.x - CRANE_POS.x, dz = t.position.z - CRANE_POS.z;
      slewTarget = Math.atan2(-dz, dx);
      trolleyTarget = Math.min(21.5, Math.hypot(dx, dz));
      hookYTarget = t.position.y + RISE + 0.6;
      loadOn = false;
    } else if (o > 0.31 && o < 0.6) {
      // levages : on accroche au stock, on monte, on pivote vers un poteau, on pose, on repart à vide
      const cyc = ((o - 0.31) / 0.29) * 6, n = Math.floor(cyc), f = cyc - n;
      const list = o < 0.42 ? LIFT_GF : LIFT_FF;
      const T = list[n % list.length];
      if (f < 0.12) aimCrane(STORE, 1.5);
      else if (f < 0.45) aimCrane(T, 11);
      else if (f < 0.66) aimCrane(T, T.y + 1.4);
      else aimCrane(STORE, 11);
      loadOn = f < 0.62;
    } else {
      const k = seg(o, 0.6, 0.75);
      slewTarget = 0.35 + Math.sin(k * Math.PI * 2) * 0.5;
      trolleyTarget = 12;
      hookYTarget = 10;
      loadOn = false;
    }

    // toupie : arrive, coule, repart
    const mIn = easeOut(seg(o, 0.215, 0.25)), mOut = ease(seg(o, 0.315, 0.345));
    mixer.visible = mIn > 0 && mOut < 1;
    const mp = mIn * (1 - mOut);
    mixer.position.lerpVectors(MIX_A, MIX_B, mp);
    mixer.rotation.y = -Math.atan2(MIX_B.z - MIX_A.z, MIX_B.x - MIX_A.x);

    // ouvriers
    for (const w of workers) {
      if (w.win) { // famille et remise des clés : pilotées par le défilement
        const on = P >= w.win[0] && P < w.win[1] + 1 && dawnEndOK(P);
        w.root.visible = on; w.root.scale.setScalar(w.scale);
        if (w.path) w.s = seg(P, w.win[0], w.win[1]);
        continue;
      }
      const k = easeOut(seg(o, w.a, w.a + 0.012)) * (1 - seg(o, w.b - 0.012, w.b));
      w.root.scale.setScalar(k * w.scale + 0.001);
      w.root.visible = k > 0.01;
    }
    siteGear.visible = o > 0.1 && o < 0.86 && P < 0.722; // retiré avant la radiographie et l'aménagement

    // averse (pendant la maçonnerie)
    rainK = seg(o, 0.5, 0.52) * (1 - seg(o, 0.585, 0.605));
    rain.visible = rainK > 0.01;
    rainMat.opacity = 0.5 * rainK;
    sun.intensity *= 1 - 0.7 * rainK;
    hemi.intensity *= 1 - 0.35 * rainK;
    MAT.ground.roughness = lerp(0.94, 0.28, rainK);

    // « Sous la peau » : radiographie de la villa (pas de coupe : les murs deviennent translucides)
    const cIn2 = ease(seg(P, 0.722, 0.745)), cOut2 = ease(seg(P, 0.78, 0.8));
    const cutK = cIn2 * (1 - cOut2);
    setGhost(cutK);
    if ('intensity' in sun.shadow) (sun.shadow as unknown as { intensity: number }).intensity = 1 - 0.8 * cutK;
    sun.intensity *= 1 - 0.35 * cutK;
    interior.visible = false; // le mobilier brouille la lecture : seuls les appareils sanitaires restent
    nets.visible = cutK > 0.02;
    // trait de la maquette (fil de fer bleu nuit) pour lire les volumes à travers
    if (cutK > 0.002) { ghost.visible = true; ghostMat.opacity = Math.max(ghostMat.opacity, 0.42 * cutK); }
    // scanner : le plan doré monte du sol jusqu'au toit pendant que les réseaux apparaissent
    const scanK = seg(P, 0.73, 0.772);
    scanPlane.visible = scanK > 0 && scanK < 1 && cutK > 0.05;
    scanPlane.position.set(0, lerp(-0.2, ROOF + 1.2, ease(scanK)), 0);
    scanMat.opacity = 0.13 * Math.sin(scanK * Math.PI);
    (scanEdge.material as THREE.LineBasicMaterial).opacity = 0.9 * Math.sin(scanK * Math.PI);
    eqIn.visible = cutK > 0.02;
    eqOut.visible = P > 0.722;
    // les réseaux « poussent » depuis le sol : d'abord l'eau et l'évacuation, puis l'électricité
    const grow = (a: number, b: number) => lerp(-0.8, ROOF + 0.5, ease(seg(P, a, b)));
    coldR.set(grow(0.732, 0.758));
    hotR.set(grow(0.742, 0.765));
    drainR.set(grow(0.736, 0.762));
    elecR.set(grow(0.746, 0.772));
    earthR.set(grow(0.75, 0.772));
    climR.set(grow(0.752, 0.775));
    const lk = ease(seg(P, 0.74, 0.746)) * (1 - cOut2);
    netLabels.visible = lk > 0.01;
    // chaque étiquette n'apparaît que lorsque son équipement est face à la caméra
    for (const ch of netLabels.children) {
      const sp = ch as THREE.Sprite;
      if (!sp.isSprite) continue;
      const [wa, wb] = sp.userData.win as [number, number];
      const k = (lk > 0 ? 1 : 0) * ease(seg(P, wa, wa + 0.006)) * (1 - seg(P, wb - 0.006, wb)) * (1 - cOut2);
      (sp.material as THREE.SpriteMaterial).opacity = k;
      sp.visible = k > 0.01;
      const ld = sp.userData.leader as THREE.Line | null;
      if (ld) { (ld.material as THREE.LineBasicMaterial).opacity = 0.75 * k; ((ld.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = k; ld.visible = k > 0.01; }
    }

    // quartier : les villas voisines s'élèvent, la rue et les lampadaires apparaissent
    for (const r of ringObjs) {
      const k = ease(seg(P, r.a, r.b));
      r.g.visible = k > 0.001;
      r.set(lerp(-0.2, 9.5, k));
    }
    street.visible = P > 0.8;

    // allée & voiture
    gravel.opacity = seg(o, 0.87, 0.92);
    const cd = easeOut(seg(P, 0.84, 0.888));
    car.visible = P > 0.838;
    const cp = carPath.getPointAt(cd), ct = carPath.getTangentAt(Math.min(0.999, cd + 0.001));
    car.position.copy(cp);
    car.rotation.y = -Math.atan2(ct.z, ct.x);
    const dist = cd * carLen;
    carDist = dist;

    // nuit puis lever du jour
    const night = ease(seg(o, 0.92, 0.99));
    const dawn = ease(seg(P, 0.905, 0.985));
    skyU.top.value.copy(SKY.dayTop).lerp(SKY.rainTop, rainK * 0.85).lerp(SKY.nightTop, night).lerp(SKY.dawnTop, dawn);
    skyU.horizon.value.copy(SKY.dayHor).lerp(SKY.rainHor, rainK * 0.8).lerp(SKY.nightHor, night).lerp(SKY.dawnHor, dawn);
    skyU.bottom.value.copy(SKY.dayBot).lerp(SKY.rainBot, rainK * 0.8).lerp(SKY.nightBot, night).lerp(SKY.dawnBot, dawn);
    // sol et grille suivent la lumière (sable le jour, bleu nuit la nuit)
    MAT.ground.color.copy(SKY.groundDay).lerp(SKY.groundNight, Math.max(night * (1 - dawn), rainK * 0.35)).lerp(SKY.groundDawn, dawn).lerp(SKY.groundTech, cutK * 0.85);
    skyU.glow.value = dawn;
    starMat.opacity = 0.9 * night * (1 - dawn);
    nbGlow.opacity = Math.max(0.15, night) * (1 - dawn * 0.85) * (P > 0.8 ? 1 : 0);
    for (const r of ringObjs) r.glow.opacity = nbGlow.opacity;
    stars.visible = starMat.opacity > 0.01;
    const sunY = lerp(-14, 26, dawn);
    sunDisk.position.copy(SUN_H).multiplyScalar(150).setY(sunY);
    (sunDisk.material as THREE.SpriteMaterial).opacity = dawn > 0 ? Math.min(1, dawn * 3) : 0;
    sunDisk.visible = dawn > 0.001;
    skyU.sunDir.value.copy(sunDisk.position).normalize();
    if (dawn > 0) {
      sun.position.copy(SUN_H).multiplyScalar(40).setY(lerp(2, 18, dawn));
      sun.color.setRGB(1, lerp(0.62, 0.86, dawn), lerp(0.35, 0.66, dawn));
      sun.intensity = lerp(0.08, 2.6, dawn);
      hemi.intensity = lerp(0.12, 0.5, dawn);
      hemi.color.setRGB(1, 0.86, 0.72);
      moon.intensity *= 1 - dawn;
      MAT.glow.opacity *= 1 - dawn * 0.9;
      warm.intensity *= 1 - dawn; warm2.intensity *= 1 - dawn;
      poolLight.intensity *= 1 - dawn;
      MAT.water.emissiveIntensity *= 1 - dawn * 0.85;
      MAT.lamp.opacity *= 1 - dawn;
      (scene as any).environmentIntensity = lerp(0.12, 0.3, dawn);
    } else {
      sun.position.set(20, 28, 14);
      hemi.color.set(0xf2f6fb);
    }
    const headK = (P > 0.838 ? 1 : 0) * Math.max(night, 0.3) * (1 - dawn);
    headMat.color.setScalar(0.25 + 0.75 * headK);
    beams.forEach((b) => (b.intensity = 60 * headK));
    tailMat.color.setRGB(0.3 + 0.7 * headK, 0.05, 0.05);
    const fogC = (scene.fog as THREE.Fog).color;
    fogC.copy(skyU.horizon.value).multiplyScalar(0.9); // après l’ACES, le brouillard rejoint l’horizon gris perle
    (scene.background as THREE.Color).copy(skyU.horizon.value);
    renderer.toneMappingExposure = 1.0 + 0.1 * dawn;
    if (!finalOn()) orbit = 0;
    baseHemi = hemi.intensity;
  };

  // gestes des ouvriers : marche, port de charge, frappe, pellette, consignes, lecture de plan
  const tmpV = new THREE.Vector3();
  const dawnEndOK = (_P: number) => true;
  // position le long d'un parcours (0..1), aller simple
  const along = (pts: THREE.Vector3[], u: number, out: THREE.Vector3) => {
    const lens = pts.slice(1).map((p, i) => p.distanceTo(pts[i]));
    let d = u * lens.reduce((x, y) => x + y, 0), i = 0;
    while (i < lens.length - 1 && d > lens[i]) { d -= lens[i]; i++; }
    out.copy(pts[i]).lerp(pts[i + 1], lens[i] ? Math.min(1, d / lens[i]) : 0);
    return { from: pts[i], to: pts[i + 1] };
  };
  const animateWorkers = (t: number, dt: number) => {
    for (const w of workers) {
      if (!w.root.visible) continue;
      const ph = t + w.seed;
      let swing = 0;
      w.body.rotation.x = 0; w.body.position.y = 0.86;
      w.armL.rotation.x = 0; w.armR.rotation.x = 0; w.armL.rotation.z = -0.12; w.armR.rotation.z = 0.12;
      w.legL.position.y = w.legR.position.y = 0.86;
      if (w.role === 'scripted' && w.path) {
        // famille : avance selon le défilement, jambes en mouvement tant qu'elle marche
        const { from, to } = along(w.path, w.s, tmpV);
        w.root.position.copy(tmpV);
        if (w.s < 0.999) {
          w.root.rotation.y = Math.atan2(to.x - from.x, to.z - from.z);
          swing = Math.sin(ph * 7.5) * 0.5;
          w.armL.rotation.x = swing * 0.7; w.armR.rotation.x = -swing * 0.7;
        } else {
          w.root.rotation.y += (Math.atan2(1.7 - w.root.position.x, 6.25 - w.root.position.z) - w.root.rotation.y) * Math.min(1, dt * 3);
        }
      } else if (w.role === 'keys') {
        // l'architecte tend les clés quand la famille arrive
        w.armR.rotation.x = -1.25 + Math.sin(ph * 1.5) * 0.05;
        w.armL.rotation.x = Math.sin(ph * 0.8) * 0.1;
      } else if ((w.role === 'walk' || w.role === 'carry' || w.role === 'inspect') && w.path) {
        // pause si un véhicule passe à moins de 3 m
        const near = (mixer.visible && w.root.position.distanceTo(mixer.position) < 5.5) || (car.visible && w.root.position.distanceTo(car.position) < 4);
        if (near) { w.s = (w.s - (dt * w.speed) / 40 + 1) % 1; }
        // déplacement le long d'un parcours (aller-retour si 2 points, boucle sinon)
        const pts = w.path, loop = pts.length > 2;
        const segs = loop ? pts.length : 1;
        const lens: number[] = [];
        let total = 0;
        for (let i = 0; i < segs; i++) { const l = pts[i].distanceTo(pts[(i + 1) % pts.length]); lens.push(l); total += l; }
        const span = loop ? total : total * 2;
        w.s = (w.s + (dt * w.speed) / span) % 1;
        let d = w.s * span, dirSign = 1;
        if (!loop && d > total) { d = span - d; dirSign = -1; }
        let i = 0;
        while (i < segs - 1 && d > lens[i]) { d -= lens[i]; i++; }
        const p0 = pts[i], p1 = pts[(i + 1) % pts.length];
        tmpV.copy(p0).lerp(p1, lens[i] ? d / lens[i] : 0);
        w.root.position.copy(tmpV);
        const dx = (p1.x - p0.x) * dirSign, dz = (p1.z - p0.z) * dirSign;
        const want = Math.atan2(dx, dz);
        let diff = want - w.root.rotation.y; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
        w.root.rotation.y += diff * Math.min(1, dt * 8);
        swing = Math.sin(ph * 7.5) * 0.55;
        w.root.position.y = tmpV.y + Math.abs(Math.cos(ph * 7.5)) * 0.03;
        if (w.role === 'carry') { w.armL.rotation.x = -1.1; w.armR.rotation.x = -1.1; w.body.rotation.x = 0.08; }
        else if (w.role === 'inspect') { w.armR.rotation.x = -1.0; w.armL.rotation.x = swing * 0.5; }
        else { w.armL.rotation.x = swing * 0.8; w.armR.rotation.x = -swing * 0.8; }
        if (near) swing = 0;
      } else if (w.role === 'hammer') {
        // frappe sur l'élément devant lui (bend : 0 = à hauteur de poitrine, 0.55 = au sol)
        w.body.rotation.x = w.bend;
        const k = Math.sin(ph * 6.2);
        w.armR.rotation.x = -1.9 + Math.max(0, k) * 1.25 + w.bend * 0.6;
        w.armL.rotation.x = -1.05 + w.bend * 0.4;
      } else if (w.role === 'kneel') {
        // à genoux : ligature des armatures, mains qui s'activent
        w.root.position.y = w.base.y;
        w.legL.position.y = w.legR.position.y = 0.42;
        w.legL.rotation.x = -1.45; w.legR.rotation.x = 0.1;
        w.body.position.y = 0.5; w.body.rotation.x = 0.55;
        w.armR.rotation.x = -1.05 + Math.sin(ph * 9) * 0.12; w.armL.rotation.x = -1.0 + Math.cos(ph * 9) * 0.12;
        continue;
      } else if (w.role === 'lay') {
        // maçon : prend l'agglo à ses pieds, le pose sur le mur devant lui
        const c = (Math.sin(ph * 1.8) + 1) / 2;
        w.body.rotation.x = 0.7 * (1 - c) + 0.05;
        w.armR.rotation.x = -0.4 - c * 1.1; w.armL.rotation.x = -0.4 - c * 1.1;
      } else if (w.role === 'signal') {
        // signaleur : guide le grutier, bras levés en alternance
        w.armL.rotation.x = -2.6 + Math.sin(ph * 2.4) * 0.35; w.armR.rotation.x = -0.3 + Math.max(0, Math.sin(ph * 1.2)) * -1.4;
        if (w.look) w.root.rotation.y = Math.atan2(w.look.x - w.root.position.x, w.look.z - w.root.position.z) + Math.sin(ph * 0.3) * 0.5;
      } else if (w.role === 'shovel') {
        const k = (Math.sin(ph * 2.6) + 1) / 2;
        w.body.rotation.x = 0.15 + k * 0.45;
        w.armR.rotation.x = -0.7 - k * 0.5; w.armL.rotation.x = -0.9 - k * 0.4;
      } else if (w.role === 'point' || w.role === 'plan' || w.role === 'tablet') {
        // l'encadrement regarde le bâtiment, se tourne de temps en temps, gesticule
        if (w.look) {
          const base = Math.atan2(w.look.x - w.root.position.x, w.look.z - w.root.position.z);
          const glance = Math.sin(ph * 0.35) * 0.45 + (Math.sin(ph * 0.11) > 0.7 ? 1.2 : 0);
          let diff = base + glance - w.root.rotation.y; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
          w.root.rotation.y += diff * Math.min(1, dt * 1.6);
        }
        if (w.role === 'point') {
          const talk = Math.sin(ph * 0.6) > 0;
          w.armR.rotation.x = talk ? -1.45 + Math.sin(ph * 3) * 0.12 : -0.2;
          w.armL.rotation.x = Math.sin(ph * 2.2) * 0.15;
        } else if (w.role === 'plan') {
          w.armR.rotation.x = -0.95; w.armL.rotation.x = -0.95;
          w.body.rotation.x = 0.12 + Math.max(0, Math.sin(ph * 0.5)) * 0.12;
        } else {
          w.armR.rotation.x = -1.0; w.armL.rotation.x = -0.8 + Math.max(0, Math.sin(ph * 5)) * 0.25;
          w.body.rotation.x = 0.1;
        }
      } else {
        w.armL.rotation.x = Math.sin(ph) * 0.1; w.armR.rotation.x = -Math.sin(ph) * 0.1;
      }
      w.legL.rotation.x = swing; w.legR.rotation.x = -swing;
    }
  };

  // ---- Animations continues (temps réel, indépendantes du scroll) ----
  const animate = (t: number, dt: number) => {
    // vent dans les palmiers (plus fort sous la pluie)
    const wind = 1 + rainK * 2.5;
    palms.forEach((pm, i) => { pm.rotation.z = Math.sin(t * 0.9 + i * 1.7) * 0.03 * wind; pm.rotation.x = Math.cos(t * 0.7 + i) * 0.018 * wind; });
    // ondulation de la piscine
    if (pool.visible && MAT.water.opacity > 0.01) {
      const pos = waterGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const x = waterBase[i * 3], y = waterBase[i * 3 + 1];
        pos.setZ(i, Math.sin(x * 1.7 + t * 1.6) * 0.025 + Math.cos(y * 2.3 + t * 1.2) * 0.018);
      }
      pos.needsUpdate = true;
      waterGeo.computeVertexNormals();
    }
    // pluie qui tombe + éclairs
    if (rain.visible) {
      for (let i = 0; i < RAIN_N; i++) {
        let y = rainSeed[i * 3 + 1] - dt * 26;
        if (y < 0) y += 32;
        rainSeed[i * 3 + 1] = y;
        const x = rainSeed[i * 3], z = rainSeed[i * 3 + 2];
        rainPos.set([x, y, z, x - 0.08, y + 0.75, z], i * 6);
      }
      rainGeo.attributes.position.needsUpdate = true;
      const flash = rainK > 0.6 && (t % 5.3) < 0.12 ? 1.6 : 0;
      hemi.intensity = baseHemi + flash * rainK;
    }
    // grue : orientation, chariot et crochet lissés
    if (crane.visible) {
      const k = 1 - Math.exp(-dt * 2.2);
      slew.rotation.y += (slewTarget - slew.rotation.y) * k;
      trolley.position.x += (trolleyTarget - trolley.position.x) * k;
      const hy = (hook.userData.y ?? 8) + (hookYTarget - (hook.userData.y ?? 8)) * k;
      hook.userData.y = hy;
      const localHook = hy - MAST;
      hook.position.set(trolley.position.x, localHook, 0);
      const len = Math.max(0.1, -localHook - 0.4);
      cable.scale.y = len;
      cable.position.set(trolley.position.x, -0.35 - len / 2, 0);
      craneLoad.position.set(trolley.position.x, localHook - 1.3, 0);
      craneLoad.visible = loadOn;
    }
    if (nets.visible) flowTime.value = t;
    // toupie qui tourne
    if (mixer.visible) drum.rotateY(dt * 2.2);
    // ouvriers qui s'activent
    animateWorkers(t, dt);
    // fin interactive
    orbitS += (orbit - orbitS) * (1 - Math.exp(-dt * 6));
    void carDist;
  };

  // ---------- Caméra : trajectoire scénarisée (sur la chronologie P) ----------
  const keys: { t: number; p: [number, number, number]; l: [number, number, number] }[] = [
    { t: 0.0, p: [26, 13, 27], l: [-2, 3, 0] },
    { t: 0.0377, p: [8, 44, 16], l: [1, 0, -1] },
    { t: 0.0837, p: [0, 34, 20], l: [0, 0, 0] },
    { t: 0.1674, p: [16, 17, 21], l: [0, 1, 0] },
    { t: 0.2763, p: [24, 10.5, 18], l: [1, 1, 2] },
    { t: 0.339, p: [6, 15, 29], l: [-2, 3, -1] },
    { t: 0.4019, p: [-21, 12, 20], l: [0, 2.8, 0] },
    { t: 0.5107, p: [19, 8.5, 22], l: [0, 3, 0] },
    { t: 0.6195, p: [-22, 20, 19], l: [-2, 6.5, -1] },
    { t: 0.7, p: [15, 5.5, 26], l: [0, 3.2, 1] },
    { t: 0.737, p: [17, 12, 28], l: [1.5, 2.2, 2.5] },
    { t: 0.762, p: [-18, 9.5, 17.5], l: [-4, 2.6, 0] },
    { t: 0.786, p: [-23, 12.5, -7], l: [-2.5, 2.2, -1] },
    { t: 0.84, p: [17, 6, 28], l: [3, 2.5, 4] },
    { t: 0.89, p: [27, 5.5, 22], l: [6, 1.8, 5] },
    { t: 0.95, p: [22, 3.8, 29], l: [-2, 4.2, 0] },
    { t: 1.0, p: [18, 3, 31], l: [-3, 5, -2] },
  ];
  const posCurve = new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.p)), false, 'centripetal');
  const lookCurve = new THREE.CatmullRomCurve3(keys.map((k) => new THREE.Vector3(...k.l)), false, 'centripetal');
  const camU = (p: number) => {
    for (let i = 0; i < keys.length - 1; i++) {
      if (p <= keys[i + 1].t) {
        const lt = (p - keys[i].t) / (keys[i + 1].t - keys[i].t);
        return (i + lt) / (keys.length - 1);
      }
    }
    return 1;
  };

  // ---------- État en fonction de p ----------
  let target = 0;
  let current = 0;
  const mouse = new THREE.Vector2();
  const mouseS = new THREE.Vector2();
  const look = new THREE.Vector3();

  const apply = (p: number) => {
    // hero : villa fantôme
    const g0 = seg(p, 0.012, 0.06);
    ghostMat.opacity = 0.62 * (1 - g0);
    ghost.visible = g0 < 1;
    (ghostAccent.material as THREE.LineBasicMaterial).opacity = 0.9 * (1 - g0);
    ghostAccent.visible = g0 < 1;
    // 00 terrain
    const c0 = seg(p, 0.0, 0.08);
    contourMat.opacity = 0.45 * c0 * (1 - seg(p, 0.14, 0.24));
    contourLines.forEach((l, i) => l.geometry.setDrawRange(0, Math.floor(161 * clamp01(c0 * 1.6 - i * 0.07))));
    const ls = seg(p, 0.015, 0.1);
    laser.position.x = laserGlow.position.x = lerp(-22, 24, ease(ls));
    (laser.material as THREE.MeshBasicMaterial).opacity = Math.sin(ls * Math.PI) * 0.9;
    (laserGlow.material as THREE.MeshBasicMaterial).opacity = Math.sin(ls * Math.PI) * 0.12;
    (plot.material as THREE.LineDashedMaterial).opacity = 0.8 * seg(p, 0.03, 0.09) * (1 - seg(p, 0.86, 0.95) * 0.7);
    (grid.material as THREE.Material).opacity = GRID_OP * (1 - seg(p, 0.78, 0.92) * 0.85);

    // 01 implantation
    const pl = seg(p, 0.095, 0.185);
    planGeo.setDrawRange(0, Math.floor((planCount * ease(pl)) / 2) * 2);
    planMat.opacity = 0.95 * (1 - seg(p, 0.2, 0.27)); // le traçage s'efface quand les fouilles commencent
    axisMat.opacity = 0.55 * seg(p, 0.1, 0.15) * (1 - seg(p, 0.5, 0.58));
    labels.forEach((s) => ((s.material as THREE.SpriteMaterial).opacity = seg(p, 0.11, 0.16) * (1 - seg(p, 0.5, 0.58))));
    stakes.forEach((s, i) => {
      const k = seg(p, 0.14 + i * 0.004, 0.16 + i * 0.004);
      s.scale.y = easeOut(k) * (1 - seg(p, 0.22, 0.24)) + 0.0001;
      s.visible = s.scale.y > 0.01;
    });

    // 02 fondations
    MAT.earth.opacity = seg(p, 0.19, 0.22) * (1 - seg(p, 0.31, 0.34));
    footRebar.forEach((r) => { r.scale.y = easeOut(seg(p, 0.21, 0.24)) + 0.0001; r.visible = p > 0.21 && p < 0.29; });
    footR.set(lerp(-0.1, 0.45, ease(seg(p, 0.235, 0.27))));
    footings.forEach((f) => (f.visible = p > 0.235));
    lgR.set(lerp(-7.5, 7.5, ease(seg(p, 0.26, 0.3))));
    longrines.visible = p > 0.26;
    dallageR.set(lerp(-7.5, 7.5, ease(seg(p, 0.295, 0.33))));
    dallage.visible = p > 0.295;

    // 03 structure
    const colAnim = (c: typeof colsGF, a: number) => {
      const rb = seg(p, a, a + 0.03);
      c.holder.children[0].scale.y = easeOut(rb) + 0.001;
      c.holder.visible = rb > 0 && p < a + 0.075;
      c.r.set(c.y0 + c.h * ease(seg(p, a + 0.025, a + 0.06)));
      c.mesh.visible = p > a + 0.025;
    };
    colAnim(colsGF, 0.335);
    beamsGF.set(lerp(-7.5, 7.5, ease(seg(p, 0.385, 0.41))));
    slab1R.set(lerp(-7.6, 7.6, ease(seg(p, 0.4, 0.43))));
    slab1.visible = p > 0.4;
    props.visible = p > 0.38 && p < 0.5;
    colAnim(colsFF, 0.42);
    beamsFF.set(lerp(-7.5, 3, ease(seg(p, 0.465, 0.485))));
    slab2R.set(lerp(-7.7, 3.0, ease(seg(p, 0.475, 0.5))));
    slab2.visible = p > 0.475;

    // 04 maçonnerie
    blocksGF.mesh.count = Math.floor(blocksGF.total * seg(p, 0.5, 0.565));
    blocksFF.mesh.count = Math.floor(blocksFF.total * seg(p, 0.545, 0.615));

    // 05 toiture
    trusses.forEach((t, i) => {
      const k = seg(p, 0.62 + i * 0.0045, 0.645 + i * 0.0045);
      t.visible = k > 0;
      t.position.y = ROOF + (1 - easeOut(k)) * 7;
      t.rotation.y = (1 - easeOut(k)) * 0.5;
    });
    purlins.scale.x = ease(seg(p, 0.67, 0.695)) + 0.0001;
    purlins.visible = p > 0.67;
    roofR.set(lerp(-8.4, 3.6, ease(seg(p, 0.69, 0.74))));
    sheets.visible = p > 0.69;

    // 06 façades
    renderR.set(lerp(0, 7.2, ease(seg(p, 0.745, 0.8))));
    edgeR.set(lerp(3, 7.2, ease(seg(p, 0.76, 0.8))));
    renderWalls.visible = edges.visible = p > 0.745;
    blocksGF.mesh.visible = blocksFF.mesh.visible = p < 0.81;
    framesR.set(lerp(0, 7.2, ease(seg(p, 0.78, 0.82))));
    frames.visible = p > 0.78;
    MAT.glass.opacity = 0.42 * seg(p, 0.8, 0.84);
    glass.visible = p > 0.8;
    fins.scale.y = easeOut(seg(p, 0.82, 0.86)) + 0.0001;
    fins.visible = p > 0.82;

    // 07 livraison
    deckR.set(lerp(-7.5, 7.5, ease(seg(p, 0.86, 0.895))));
    deck.visible = p > 0.86;
    const pk = seg(p, 0.88, 0.91);
    pool.scale.z = easeOut(pk) + 0.001;
    pool.visible = pk > 0;
    MAT.water.opacity = 0.92 * seg(p, 0.9, 0.93);
    lawns.forEach((l, i) => (MAT.lawn.opacity = seg(p, 0.87, 0.92)));
    palms.forEach((pm, i) => pm.scale.setScalar(easeOut(seg(p, 0.885 + i * 0.008, 0.92 + i * 0.008)) + 0.001));

    // nuit qui tombe
    const night = ease(seg(p, 0.92, 0.99));
    sun.intensity = lerp(2.6, 0.08, night);
    sun.color.setHSL(lerp(0.09, 0.05, night), lerp(0.4, 0.9, night), 0.75);
    hemi.intensity = lerp(0.8, 0.12, night);
    moon.intensity = 0.55 * night;
    MAT.glow.opacity = 0.95 * seg(p, 0.93, 0.98);
    warm.intensity = warm2.intensity = 28 * seg(p, 0.93, 0.98);
    MAT.water.emissiveIntensity = 1.4 * night;
    poolLight.intensity = 14 * night;
    MAT.lamp.opacity = night;
    (scene as any).environmentIntensity = lerp(0.35, 0.12, night);
  };

  // ---------- Boucle ----------
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 52 : 36;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  addEventListener('pointermove', (e) => mouse.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1));

  let visible = true;
  new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(canvas);

  let lastApplied = -1;
  let prevT = performance.now();
  let fCount = 0, frameSum = 0, level = 0; // 0 = qualité max, 1 = résolution réduite, 2 = sans ombres
  let lastMove = performance.now(), skip = false;
  const degrade = () => {
    level++;
    if (level === 1) renderer.setPixelRatio(Math.min(maxDpr, lowGpu ? 0.85 : 1.15));
    // niveau 2 : sans recompiler les shaders (couper les ombres figeait l'écran plusieurs secondes)
    if (level === 2) { renderer.setPixelRatio(1); shadowEvery = 4; }
    resize();
  };
  const loop = () => {
    requestAnimationFrame(loop);
    const now = performance.now();
    const dt = Math.min(0.25, (now - prevT) / 1000);
    prevT = now;
    if (!visible || document.hidden) return;
    // à l'arrêt (ni défilement ni glisser depuis 1,5 s) : une image sur deux suffit pour les petites animations
    const moving = Math.abs(target - current) > 0.0004 || Math.abs(orbit - orbitS) > 0.001;
    if (moving) lastMove = now;
    if (now - lastMove > 1500) { skip = !skip; if (skip) return; }
    // qualité adaptative : moyenne sur 90 images, on allège si on reste sous ~38 images/s
    if (dt > 0 && dt < 0.2 && moving) {
      fCount++; frameSum += dt;
      if (fCount >= 90) {
        if (level < 2 && frameSum / fCount > 0.026) degrade();
        fCount = 0; frameSum = 0;
      }
    }
    current += (target - current) * (1 - Math.exp(-dt * 5.5));
    if (Math.abs(target - current) < 0.00005) current = target;
    mouseS.lerp(mouse, 0.05);
    const u = camU(current);
    posCurve.getPoint(u, camera.position);
    lookCurve.getPoint(u, look);
    const portrait = camera.aspect < 0.8 ? 1.35 : 1;
    camera.position.sub(look).multiplyScalar(portrait);
    const idle = 1 - seg(current, 0, 0.03);
    if (idle > 0) camera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.sin(performance.now() * 0.00018) * 0.35 * idle);
    if (Math.abs(orbitS) > 0.0005) camera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), orbitS);
    camera.position.add(look);
    camera.position.x += mouseS.x * 1.2;
    camera.position.y += -mouseS.y * 0.6;
    camera.lookAt(look);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const shift = camera.aspect > 1.1 ? lerp(0.16, 0.07, seg(current, 0.02, 0.1)) * (1 - seg(current, 0.95, 1) * 0.5) : 0;
    // portrait : la maquette descend dans la moitié basse, sous le bandeau de texte
    const vshift = camera.aspect < 0.8 ? -h * 0.15 : 0;
    camera.setViewOffset(w, h, -w * shift, vshift, w, h);
    if (Math.abs(current - lastApplied) > 0.00002 || lastApplied < 0) {
      const o = toOld(current);
      apply(o);
      applyExtras(current, o);
      muteHiddenLights();
      lastApplied = current;
      onFrame?.(current, o);
    }
    animate(now / 1000, dt);
    syncLights();
    if (++shadowTick >= shadowEvery) { shadowTick = 0; renderer.shadowMap.needsUpdate = true; }
    renderer.render(scene, camera);
  };
  // ---------- Fluidité : rien ne doit se compiler ni s'envoyer au GPU pendant l'animation ----------
  // 1) Nombre de lumières constant. Three.js recompile TOUS les shaders éclairés dès que ce nombre
  //    change ; or les phares de la voiture et la lumière de la piscine apparaissaient avec leur
  //    groupe (12 à 13 recompilations d'un coup à la tombée de la nuit, soit plusieurs secondes de
  //    blocage sur un portable). Ces lumières sont sorties de leur groupe, posées directement dans
  //    la scène, suivent leur groupe à chaque image et s'éteignent (intensité 0) quand il est caché.
  const hosted: { l: THREE.Light; host: THREE.Object3D; local: THREE.Vector3 }[] = [];
  scene.traverse((o) => { if ((o as THREE.Light).isLight && o.parent && o.parent !== scene) hosted.push({ l: o as THREE.Light, host: o.parent, local: o.position.clone() }); });
  hosted.forEach(({ l }) => scene.add(l));
  const shown = (o: THREE.Object3D) => { for (let x: THREE.Object3D | null = o; x && x !== scene; x = x.parent) if (!x.visible) return false; return true; };
  const syncLights = () => {
    for (const h of hosted) { h.host.updateWorldMatrix(true, false); h.l.position.copy(h.local).applyMatrix4(h.host.matrixWorld); }
  };
  const muteHiddenLights = () => { for (const h of hosted) if (!shown(h.host)) h.l.intensity = 0; };
  // 2) Les petites pièces (mains, casques, outils, détails) ne projettent plus d'ombre :
  //    autant d'appels de dessin en moins dans la passe d'ombre, sans différence visible.
  const sph = new THREE.Sphere();
  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !m.castShadow || (m as unknown as THREE.InstancedMesh).isInstancedMesh) return;
    if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
    sph.copy(m.geometry.boundingSphere!);
    const sc3 = o.getWorldScale(new THREE.Vector3());
    if (sph.radius * Math.max(sc3.x, sc3.y, sc3.z) < 0.28) m.castShadow = false;
  });
  apply(0);
  applyExtras(0, 0);
  {
    // 3) Tout est compilé et envoyé au GPU avant la première image : shaders (y compris la
    //    variante « translucide » de l'étape Sous la peau), textures et géométries.
    const hidden: THREE.Object3D[] = [];
    const culled: THREE.Object3D[] = [];
    scene.traverse((o) => {
      if (!o.visible) { hidden.push(o); o.visible = true; }
      if (o.frustumCulled) { culled.push(o); o.frustumCulled = false; }
    });
    setGhost(1);
    renderer.compile(scene, camera);
    setGhost(0);
    renderer.compile(scene, camera);
    scene.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material & { map?: THREE.Texture } | undefined;
      if (m && m.map) renderer.initTexture(m.map);
    });
    const rt = new THREE.WebGLRenderTarget(4, 4);
    renderer.setRenderTarget(rt);
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    rt.dispose();
    hidden.forEach((o) => (o.visible = false));
    culled.forEach((o) => (o.frustumCulled = true));
    apply(0);
    applyExtras(0, 0);
    muteHiddenLights();
  }
  loop();
  requestAnimationFrame(() => { (window as any).__sceneReady = true; window.dispatchEvent(new Event('scene-ready')); });

  return {
    setProgress: (p: number) => (target = clamp01(p)),
    jump: (p: number) => { target = current = clamp01(p); },
    get progress() { return current; },
    get debug() { return { scene, renderer, camera }; },
  };
}
