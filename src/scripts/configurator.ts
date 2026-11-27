// ============================================================================
// SIMULATEUR 3D — six types de construction paramétriques, héliodon d'Abidjan,
// score bioclimatique, commandes souris / pavé tactile / clavier / boutons.
// ============================================================================
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type HouseType = 'villa-basse' | 'duplex' | 'jumelee' | 'bande' | 'cour' | 'immeuble';
export type Roof = 'terrasse' | 'deux-pans' | 'quatre-pans';

export type Config = {
  type: HouseType;
  surface: number; // surface habitable totale (tous logements)
  floors: number; // 1 = plain-pied
  roof: Roof;
  facade: string;
  accent: 'bois' | 'pierre' | 'aucun';
  pool: boolean;
  solar: boolean;
  fence: boolean;
  shops: boolean; // immeuble : commerces au rez-de-chaussée
  orientation: number; // degrés, 0 = grande façade au sud
  month: number; // 1..12
  hour: number; // 5..19
};

// Typologies courantes en Côte d'Ivoire (villa basse avec cour, duplex, jumelés,
// maisons en bande, cour commune évolutive, immeuble d'appartements).
export const TYPES: Record<HouseType, { label: string; sub: string; floors: [number, number]; surface: [number, number, number]; factor: number; roof: Roof; pool: boolean }> = {
  'villa-basse': { label: 'Villa basse', sub: 'Plain-pied en L avec cour', floors: [1, 1], surface: [80, 420, 170], factor: 1.0, roof: 'quatre-pans', pool: true },
  duplex: { label: 'Villa duplex', sub: 'R+1 ou triplex R+2', floors: [2, 3], surface: [140, 700, 260], factor: 1.0, roof: 'quatre-pans', pool: true },
  jumelee: { label: 'Duplex jumelés', sub: '2 logements, mur mitoyen', floors: [1, 2], surface: [160, 600, 300], factor: 0.95, roof: 'quatre-pans', pool: false },
  bande: { label: 'Maisons en bande', sub: '4 logements alignés', floors: [1, 2], surface: [240, 900, 460], factor: 0.92, roof: 'deux-pans', pool: false },
  cour: { label: 'Cour commune', sub: 'Logements autour d’une cour', floors: [1, 2], surface: [200, 900, 380], factor: 0.86, roof: 'deux-pans', pool: false },
  immeuble: { label: 'Immeuble', sub: 'Appartements R+2 à R+5', floors: [3, 6], surface: [450, 3200, 1200], factor: 0.9, roof: 'terrasse', pool: false },
};

/** Nombre de logements et surface moyenne par logement. */
export function unitsOf(c: Pick<Config, 'type' | 'surface' | 'floors' | 'shops'>) {
  let n = 1;
  if (c.type === 'jumelee') n = 2;
  else if (c.type === 'bande') n = 4;
  else if (c.type === 'cour') n = 6;
  else if (c.type === 'immeuble') {
    const resFloors = c.shops ? c.floors - 1 : c.floors;
    const perFloor = Math.max(2, Math.round(c.surface / c.floors / 90));
    n = perFloor * Math.max(1, resFloors);
  }
  return { n, each: Math.round(c.surface / n) };
}

const LAT = 5.36 * (Math.PI / 180); // Abidjan

export function sunPosition(month: number, hour: number) {
  const N = Math.round((month - 1) * 30.4 + 15);
  const decl = 23.44 * (Math.PI / 180) * Math.sin(((2 * Math.PI) / 365) * (284 + N));
  const H = (hour - 12) * 15 * (Math.PI / 180);
  const sinEl = Math.sin(LAT) * Math.sin(decl) + Math.cos(LAT) * Math.cos(decl) * Math.cos(H);
  const el = Math.asin(sinEl);
  let az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(LAT) - Math.tan(decl) * Math.cos(LAT)) + Math.PI;
  az = (az + 2 * Math.PI) % (2 * Math.PI);
  const h0 = Math.acos(Math.max(-1, Math.min(1, -Math.tan(LAT) * Math.tan(decl))));
  const half = (h0 * 180) / Math.PI / 15;
  return { el, az, sunrise: 12 - half, sunset: 12 + half, decl };
}

export function bioScore(c: Config) {
  // Grandes façades nord/sud = moins d'exposition est/ouest (soleil rasant, surchauffe).
  const o = ((c.orientation % 180) + 180) % 180;
  const dev = Math.min(o, 180 - o); // 0 = idéal, 90 = pire
  const orient = 1 - dev / 90;
  const roof = c.roof === 'quatre-pans' ? 1 : c.roof === 'deux-pans' ? 0.85 : 0.6;
  const compactByType: Record<HouseType, number> = { 'villa-basse': 0.75, duplex: c.floors === 2 ? 1 : 0.85, jumelee: 1, bande: 1, cour: 0.9, immeuble: 0.95 };
  const compact = compactByType[c.type];
  const solar = c.solar ? 1 : 0.6;
  const score = Math.round(orient * 45 + roof * 20 + compact * 15 + solar * 12 + (c.accent === 'bois' ? 8 : 5));
  const tips: string[] = [];
  if (dev > 30) tips.push('Tournez le bâtiment pour orienter les grandes façades nord/sud : moins de soleil rasant le matin et l’après-midi.');
  if (c.roof === 'terrasse' && c.type !== 'immeuble') tips.push('Un toit à pans avec débords de 80 cm à 1,2 m protège mieux les murs de la pluie et du soleil.');
  if (c.roof === 'terrasse' && c.type === 'immeuble') tips.push('Toit-terrasse : prévoir une isolation et une étanchéité renforcées, idéalement végétalisées, pour le dernier étage.');
  if (!c.solar) tips.push('Le solaire photovoltaïque est rentabilisé en 5 à 7 ans et sécurise contre les délestages.');
  if (c.accent !== 'bois') tips.push('Des brise-soleil verticaux en bois sur la façade ouest réduisent nettement la surchauffe.');
  if (c.type === 'jumelee' || c.type === 'bande') tips.push('Le mur mitoyen réduit les surfaces exposées : jusqu’à 20 % de climatisation en moins par logement.');
  if (c.type === 'cour') tips.push('La cour centrale arborée crée un îlot de fraîcheur et une ventilation naturelle pour tous les logements.');
  if (!tips.length) tips.push('Excellente conception bioclimatique. Ventilation traversante nord-sud recommandée.');
  return { score: Math.min(100, score), tips };
}

const FACADES: Record<string, number> = { blanc: 0xf2efe9, sable: 0xe3d3b6, terre: 0xb8693f, anthracite: 0x4a4c50, ocre: 0xd49a4a };
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export type Dir = 'left' | 'right' | 'up' | 'down' | 'in' | 'out';

export function initConfigurator(canvas: HTMLCanvasElement, opts: { onCamera?: (azimuthDeg: number) => void } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050506);
  scene.fog = new THREE.Fog(0x050506, 80, 220);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  (scene as unknown as { environmentIntensity: number }).environmentIntensity = 0.3;

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 600);
  camera.position.set(28, 18, 30);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.rotateSpeed = 0.9;
  controls.maxPolarAngle = Math.PI / 2.08;
  controls.minDistance = 10;
  controls.maxDistance = 140;
  controls.target.set(0, 3, 0);

  const hemi = new THREE.HemisphereLight(0xdfe8ff, 0x202018, 0.5);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1dd, 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera as THREE.OrthographicCamera;
  sc.left = -32; sc.right = 32; sc.top = 32; sc.bottom = -32; sc.far = 180;
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
  scene.add(sun, sun.target);

  // Sol + grille + flèche du nord
  const ground = new THREE.Mesh(new THREE.CircleGeometry(160, 64), new THREE.MeshStandardMaterial({ color: 0x0f0f11, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const lawn = new THREE.Mesh(new THREE.CircleGeometry(42, 64), new THREE.MeshStandardMaterial({ color: 0x1b3320, roughness: 1 }));
  lawn.rotation.x = -Math.PI / 2; lawn.position.y = 0.005; lawn.receiveShadow = true; scene.add(lawn);
  const grid = new THREE.PolarGridHelper(46, 16, 6, 64, 0x2a2a30, 0x1a1a1f);
  grid.position.y = 0.01; scene.add(grid);
  const nArrow = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2.4, 3), new THREE.MeshBasicMaterial({ color: 0xeaab51 }));
  nArrow.rotation.x = -Math.PI / 2; nArrow.position.set(0, 0.05, -48); scene.add(nArrow);

  // Course du soleil (arc) + soleil
  const sunBall = new THREE.Mesh(new THREE.SphereGeometry(1.4, 24, 24), new THREE.MeshBasicMaterial({ color: 0xffc46b, toneMapped: false }));
  scene.add(sunBall);
  const pathMat = new THREE.LineDashedMaterial({ color: 0xeaab51, dashSize: 1, gapSize: 0.6, transparent: true, opacity: 0.8 });
  let pathLine: THREE.Line | null = null;

  const house = new THREE.Group();
  scene.add(house);

  const mats = {
    wall: new THREE.MeshStandardMaterial({ color: 0xf2efe9, roughness: 0.85 }),
    slab: new THREE.MeshStandardMaterial({ color: 0xdedad2, roughness: 0.8 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x8fb0c4, metalness: 0.3, roughness: 0.05, envMapIntensity: 2 }),
    rail: new THREE.MeshStandardMaterial({ color: 0xbcd6e2, metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.35, depthWrite: false }),
    glow: new THREE.MeshBasicMaterial({ color: 0xffb46e, toneMapped: false }),
    frame: new THREE.MeshStandardMaterial({ color: 0x1b1d20, metalness: 0.6, roughness: 0.4 }),
    roof: new THREE.MeshStandardMaterial({ color: 0x34373c, metalness: 0.4, roughness: 0.55, side: THREE.DoubleSide }),
    wood: new THREE.MeshStandardMaterial({ color: 0x9a6a46, roughness: 0.7 }),
    stone: new THREE.MeshStandardMaterial({ color: 0x8b8378, roughness: 0.95 }),
    water: new THREE.MeshStandardMaterial({ color: 0x1ea8cc, roughness: 0.05, emissive: 0x0a5f78, emissiveIntensity: 0.2 }),
    coping: new THREE.MeshStandardMaterial({ color: 0xeeeae2, roughness: 0.7 }),
    pv: new THREE.MeshStandardMaterial({ color: 0x12204a, metalness: 0.6, roughness: 0.25 }),
    fence: new THREE.MeshStandardMaterial({ color: 0xe8e4dc, roughness: 0.9 }),
    paving: new THREE.MeshStandardMaterial({ color: 0x6d6a64, roughness: 0.95 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x2f5a2c, roughness: 0.8 }),
    trunk: new THREE.MeshStandardMaterial({ color: 0x6b5442, roughness: 1 }),
    line: new THREE.MeshBasicMaterial({ color: 0xd8d8d8 }),
    shop: new THREE.MeshStandardMaterial({ color: 0x2a2d31, metalness: 0.5, roughness: 0.35 }),
  };
  // un même matériau partagé par les pignons (pas de clone par maison)
  const gableMat = mats.wall.clone();
  gableMat.side = THREE.DoubleSide;

  const add = (m: THREE.Mesh) => { m.castShadow = true; m.receiveShadow = true; house.add(m); return m; };
  const box = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z);
    return add(mesh);
  };

  let glowMeshes: THREE.Mesh[] = [];
  const H = 3.1; // hauteur d'étage
  const PL = 0.45; // soubassement

  // fenêtres d'une façade : axe 'x' (façade avant/arrière, normale z) ou 'z' (pignon, normale x)
  const facadeWindows = (cx: number, cz: number, len: number, axis: 'x' | 'z', sign: 1 | -1, y0: number, opt: { bays?: boolean; spacing?: number } = {}) => {
    const n = Math.max(1, Math.floor(len / (opt.spacing ?? 3.2)));
    for (let i = 0; i < n; i++) {
      const t = -len / 2 + (len / n) * (i + 0.5);
      const big = !!opt.bays && i % 2 === 0;
      const gw = (len / n) * (big ? 0.78 : 0.5), gh = big ? 2.3 : 1.4, gy = y0 + (big ? 1.2 : 1.55);
      const px = axis === 'x' ? cx + t : cx + sign * 0.01;
      const pz = axis === 'x' ? cz + sign * 0.01 : cz + t;
      const g = new THREE.Mesh(axis === 'x' ? new THREE.BoxGeometry(gw, gh, 0.08) : new THREE.BoxGeometry(0.08, gh, gw), mats.glass);
      g.position.set(px, gy, pz); house.add(g);
      const fr = new THREE.Mesh(axis === 'x' ? new THREE.BoxGeometry(gw + 0.12, gh + 0.12, 0.05) : new THREE.BoxGeometry(0.05, gh + 0.12, gw + 0.12), mats.frame);
      fr.position.set(axis === 'x' ? px : px - sign * 0.02, gy, axis === 'x' ? pz - sign * 0.02 : pz); house.add(fr);
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(gw * 0.95, gh * 0.95), mats.glow);
      gl.position.set(axis === 'x' ? px : px - sign * 0.3, gy, axis === 'x' ? pz - sign * 0.3 : pz);
      gl.rotation.y = axis === 'x' ? (sign < 0 ? Math.PI : 0) : sign * (Math.PI / 2);
      gl.visible = false; house.add(gl); glowMeshes.push(gl);
    }
  };

  type Sides = { front?: boolean; back?: boolean; left?: boolean; right?: boolean };
  // un niveau d'un volume : murs + dalle + fenêtres
  const storey = (x: number, z: number, w: number, d: number, y0: number, sides: Sides, bays = false, slab = true) => {
    box(w, H - 0.3, d, mats.wall, x, y0 + (H - 0.3) / 2, z);
    if (slab) box(w + 0.4, 0.3, d + 0.4, mats.slab, x, y0 + H - 0.15, z);
    if (sides.front !== false) facadeWindows(x, z + d / 2, w, 'x', 1, y0, { bays });
    if (sides.back !== false) facadeWindows(x, z - d / 2, w, 'x', -1, y0);
    if (sides.left) facadeWindows(x - w / 2, z, d, 'z', -1, y0, { spacing: 4.2 });
    if (sides.right) facadeWindows(x + w / 2, z, d, 'z', 1, y0, { spacing: 4.2 });
  };
  const accentOn = (c: Config, x: number, z: number, w: number, d: number, y0: number, side: 1 | -1 = 1) => {
    if (c.accent === 'aucun') return;
    if (c.accent === 'bois') {
      const n = Math.min(12, Math.floor(w * 0.5));
      for (let k = 0; k < n; k++) box(0.06, H - 0.4, 0.25, mats.wood, x + side * (w / 2 - 0.4 - k * 0.22), y0 + (H - 0.4) / 2, z + d / 2 + 0.3);
    } else box(w * 0.28, H - 0.3, 0.12, mats.stone, x - side * (w / 2 - w * 0.14), y0 + (H - 0.3) / 2, z + d / 2 + 0.07);
  };

  // toiture au-dessus d'un rectangle (faîtage parallèle au plus grand côté)
  const roofOver = (c: Config, x: number, z: number, w: number, d: number, yTop: number, kind: Roof = c.roof) => {
    if (kind === 'terrasse') {
      box(w + 0.4, 0.8, 0.2, mats.wall, x, yTop + 0.4, z + d / 2 + 0.1);
      box(w + 0.4, 0.8, 0.2, mats.wall, x, yTop + 0.4, z - d / 2 - 0.1);
      box(0.2, 0.8, d + 0.4, mats.wall, x + w / 2 + 0.1, yTop + 0.4, z);
      box(0.2, 0.8, d + 0.4, mats.wall, x - w / 2 - 0.1, yTop + 0.4, z);
      if (c.solar) for (let i = 0; i < Math.min(8, Math.floor(w / 1.2)); i++) for (let j = 0; j < 2; j++) {
        const p = box(1.0, 0.05, 1.6, mats.pv, x - (Math.min(8, Math.floor(w / 1.2)) * 1.1) / 2 + 0.55 + i * 1.1, yTop + 0.5, z - 1 + j * 2);
        p.rotation.x = -0.18;
      }
      return;
    }
    const rot = d > w; // faîtage selon z
    const L = rot ? d : w, S = rot ? w : d;
    const ov = 0.8;
    const rw = L + ov * 2, rd = S + ov * 2, rise = kind === 'quatre-pans' ? Math.min(2.2, rd * 0.22) : Math.min(2.0, rd * 0.2);
    const hw = rw / 2, hd = rd / 2;
    const ridge = kind === 'quatre-pans' ? Math.max(0.3, hw - hd) : hw;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-hw, 0, hd, hw, 0, hd, hw, 0, -hd, -hw, 0, -hd, -ridge, rise, 0, ridge, rise, 0], 3));
    g.setIndex([0, 1, 5, 0, 5, 4, 2, 3, 4, 2, 4, 5, 1, 2, 5, 3, 0, 4]);
    g.computeVertexNormals();
    const grp = new THREE.Group();
    grp.position.set(x, yTop + 0.05, z);
    if (rot) grp.rotation.y = Math.PI / 2;
    const r = new THREE.Mesh(g, mats.roof); r.castShadow = r.receiveShadow = true; grp.add(r);
    if (kind === 'deux-pans') {
      const tri = new THREE.BufferGeometry();
      tri.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, S / 2, 0, 0, -S / 2, 0, rise * (S / rd), 0], 3));
      tri.computeVertexNormals();
      for (const s of [1, -1]) { const m = new THREE.Mesh(tri, gableMat); m.position.set(s * L / 2, -0.05, 0); m.castShadow = true; grp.add(m); }
    }
    if (c.solar) {
      const slope = Math.atan2(rise, hd);
      const n = Math.min(6, Math.floor(L / 1.2));
      for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.05, 1.6), mats.pv);
        const zz = hd * 0.3 + j * 1.55;
        if (zz > hd - 0.6) continue;
        p.position.set(-(n * 1.1) / 2 + 0.55 + i * 1.1, 0.12 + rise * (1 - zz / hd), zz);
        p.rotation.x = slope; p.castShadow = true; grp.add(p);
      }
    }
    house.add(grp);
  };

  const tree = (x: number, z: number, s = 1) => {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * s, 0.2 * s, 2.4 * s, 8), mats.trunk);
    t.position.set(x, 1.2 * s, z); add(t);
    const f = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 * s, 1), mats.leaf);
    f.position.set(x, 3.1 * s, z); f.scale.y = 0.8; add(f);
  };
  const canopy = (x: number, z: number, w: number, y: number) => box(w, 0.12, 1.2, mats.slab, x, y, z + 0.6);
  const poolAt = (px: number, pz: number) => {
    box(8.6, 0.12, 0.4, mats.coping, px, 0.06, pz - 2.1);
    box(8.6, 0.12, 0.4, mats.coping, px, 0.06, pz + 2.1);
    box(0.4, 0.12, 4.6, mats.coping, px - 4.1, 0.06, pz);
    box(0.4, 0.12, 4.6, mats.coping, px + 4.1, 0.06, pz);
    const w = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 3.8), mats.water);
    w.rotation.x = -Math.PI / 2; w.position.set(px, 0.05, pz); house.add(w);
  };

  // ——— les six typologies ———
  const buildVillaBasse = (c: Config) => {
    const A = c.surface;
    const W = Math.max(9, Math.sqrt(A * 0.62 * 1.7)), D = Math.max(6.5, (A * 0.62) / W);
    const Dw = D * 1.55, ww = Math.max(4.5, (A * 0.38) / Dw);
    box(W + 1.2, PL, D + 1.2, mats.slab, 0, PL / 2, 0);
    storey(0, 0, W, D, PL, { left: true }, true, false);
    box(W + 0.5, 0.3, D + 0.5, mats.slab, 0, PL + H - 0.15, 0);
    accentOn(c, 0, 0, W, D, PL, -1);
    const wx = W / 2 + ww / 2, wz = -D / 2 + Dw / 2;
    box(ww + 1.0, PL, Dw + 1.0, mats.slab, wx, PL / 2, wz);
    storey(wx, wz, ww, Dw, PL, { right: true, back: true, left: false }, false, false);
    facadeWindows(wx - ww / 2, Dw / 2, Dw - D, 'z', -1, PL, { spacing: 2.6 });
    box(ww + 0.5, 0.3, Dw + 0.5, mats.slab, wx, PL + H - 0.15, wz);
    // pergola de la cour (entre l'aile et la façade principale)
    const pw = W * 0.45;
    box(pw, 0.12, 2.6, mats.wood, W / 2 - pw / 2, PL + H - 0.45, D / 2 + 1.3);
    for (const sx of [W / 2 - pw + 0.2, W / 2 - 0.2]) box(0.15, H - 0.45, 0.15, mats.wood, sx, PL + (H - 0.45) / 2, D / 2 + 2.5);
    roofOver(c, 0, 0, W, D, PL + H);
    roofOver(c, wx, wz, ww, Dw, PL + H);
    return { minX: -W / 2, maxX: W / 2 + ww, minZ: -D / 2, maxZ: -D / 2 + Dw, top: PL + H + 2.2 };
  };

  const buildDuplex = (c: Config) => {
    const floors = clamp(c.floors, 2, 3);
    const per = c.surface / floors;
    const W = Math.max(8, Math.sqrt(per * 1.55)), D = Math.max(6.5, per / W);
    box(W + 1.2, PL, D + 1.2, mats.slab, 0, PL / 2, 0);
    let topW = W, topD = D, topX = 0;
    for (let f = 0; f < floors; f++) {
      const shrink = f === 0 ? 1 : 0.82;
      const w = W * shrink, d = D * (f === 0 ? 1 : 0.92);
      const ox = f === 0 ? 0 : -(W - w) / 2;
      const y0 = PL + f * H;
      storey(ox, 0, w, d, y0, { left: true, right: true }, f === 0);
      accentOn(c, ox, 0, w, d, y0);
      if (f > 0) { // terrasse avec garde-corps vitré sur la partie non couverte
        const tw = W - w;
        box(tw, 1.0, 0.05, mats.rail, ox + w / 2 + tw / 2, y0 + 0.5, D / 2);
      }
      topW = w; topD = d; topX = ox;
    }
    canopy(-W / 4, D / 2, 3.2, PL + H - 0.3);
    roofOver(c, topX, 0, topW, topD, PL + floors * H);
    return { minX: -W / 2, maxX: W / 2, minZ: -D / 2, maxZ: D / 2, top: PL + floors * H + 2.2 };
  };

  const buildJumelee = (c: Config) => {
    const floors = clamp(c.floors, 1, 2);
    const fp = c.surface / 2 / floors;
    const uw = Math.max(6.5, Math.sqrt(fp * 0.85)), ud = Math.max(7, fp / uw);
    box(uw * 2 + 1.2, PL, ud + 1.2, mats.slab, 0, PL / 2, 0);
    for (const s of [-1, 1] as const) {
      const x = s * uw / 2;
      for (let f = 0; f < floors; f++) {
        const y0 = PL + f * H;
        storey(x, 0, uw, ud, y0, { left: s < 0, right: s > 0 }, f === 0);
        accentOn(c, x, 0, uw, ud, y0, s);
      }
      canopy(x - s * uw * 0.2, ud / 2, 2.2, PL + H - 0.3);
    }
    box(0.12, floors * H, ud + 0.02, mats.frame, 0, PL + (floors * H) / 2, 0); // joint mitoyen
    box(0.15, 1.0, 5, mats.fence, 0, 0.5, ud / 2 + 3); // muret entre les deux jardins
    roofOver(c, 0, 0, uw * 2, ud, PL + floors * H);
    return { minX: -uw, maxX: uw, minZ: -ud / 2, maxZ: ud / 2, top: PL + floors * H + 2.2 };
  };

  const buildBande = (c: Config) => {
    const floors = clamp(c.floors, 1, 2);
    const n = 4;
    const fp = c.surface / n / floors;
    const uw = clamp(Math.sqrt(fp * 0.6), 5.5, 8.5), ud = Math.max(7, fp / uw);
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * uw;
      const z = i % 2 ? 0.6 : -0.6; // léger décalage pour rythmer la rue
      box(uw + (i === 0 || i === n - 1 ? 0.6 : 0), PL, ud + 1.2, mats.slab, x, PL / 2, z);
      for (let f = 0; f < floors; f++) {
        const y0 = PL + f * H;
        storey(x, z, uw, ud, y0, { left: i === 0, right: i === n - 1 }, f === 0);
        if (i % 2 === 0) accentOn(c, x, z, uw, ud, y0);
      }
      canopy(x, z + ud / 2, 1.8, PL + H - 0.3);
      if (i > 0) box(0.15, 1.0, 4.5, mats.fence, x - uw / 2, 0.5, ud / 2 + 2.9);
      roofOver(c, x, z, uw, ud, PL + floors * H);
    }
    return { minX: -(n / 2) * uw, maxX: (n / 2) * uw, minZ: -ud / 2 - 0.6, maxZ: ud / 2 + 0.6, top: PL + floors * H + 2.2 };
  };

  const buildCour = (c: Config) => {
    const floors = clamp(c.floors, 1, 2);
    const dw = 6; // profondeur des ailes
    const fpTot = c.surface / floors;
    const C = clamp((fpTot / dw - 2 * dw) / 3, 7, 22); // côté de la cour
    const wings = [
      { x: 0, z: -(C / 2 + dw / 2), w: C + 2 * dw, d: dw, inner: 'front' as const },
      { x: -(C / 2 + dw / 2), z: 0, w: dw, d: C, inner: 'right' as const },
      { x: C / 2 + dw / 2, z: 0, w: dw, d: C, inner: 'left' as const },
    ];
    box(C + 2 * dw + 1.2, PL, C + dw + 1.2, mats.slab, 0, PL / 2, -dw / 2);
    box(C, 0.06, C, mats.paving, 0, PL + 0.03, 0);
    for (const wg of wings) {
      for (let f = 0; f < floors; f++) {
        const y0 = PL + f * H;
        const sides: Sides = wg.inner === 'front' ? { front: true, back: true } : { front: false, back: false, left: true, right: true };
        storey(wg.x, wg.z, wg.w, wg.d, y0, sides, f === 0 && wg.inner === 'front');
      }
      roofOver(c, wg.x, wg.z, wg.w, wg.d, PL + floors * H);
    }
    // pilastres qui séparent les logements, côté cour
    box(0.25, floors * H, 0.25, mats.frame, 0, PL + (floors * H) / 2, -C / 2 + 0.1);
    for (const s of [-1, 1]) box(0.25, floors * H, 0.25, mats.frame, s * (C / 2 - 0.1), PL + (floors * H) / 2, 0);
    if (floors > 1) for (const wg of wings) { // coursive de l'étage côté cour
      if (wg.inner === 'front') box(wg.w - 2 * dw, 0.15, 1.4, mats.slab, 0, PL + H, wg.z + dw / 2 + 0.7);
      else box(1.4, 0.15, C - 1.4, mats.slab, wg.x + (wg.inner === 'right' ? 1 : -1) * (dw / 2 + 0.7), PL + H, 0.7);
    }
    // mur d'entrée et portail
    for (const s of [-1, 1]) box(C / 2 - 1.6, 2.0, 0.25, mats.wall, s * (C / 4 + 0.8), PL + 1.0, C / 2 + 0.1);
    box(3.2, 0.25, 0.3, mats.wood, 0, PL + 2.6, C / 2 + 0.1);
    tree(0, 0, 1.2);
    return { minX: -(C / 2 + dw), maxX: C / 2 + dw, minZ: -(C / 2 + dw), maxZ: C / 2, top: PL + floors * H + 2.2 };
  };

  const buildImmeuble = (c: Config) => {
    const floors = clamp(c.floors, 3, 6);
    const fp = c.surface / floors;
    const W = Math.max(14, Math.sqrt(fp * 1.9)), D = Math.max(10, fp / W);
    box(W + 1.2, PL, D + 1.2, mats.slab, 0, PL / 2, 0);
    const units = Math.max(2, Math.round(W / 7));
    for (let f = 0; f < floors; f++) {
      const y0 = PL + f * H;
      if (f === 0 && c.shops) {
        box(W, H - 0.3, D, mats.wall, 0, y0 + (H - 0.3) / 2, 0);
        box(W + 0.4, 0.3, D + 0.4, mats.slab, 0, y0 + H - 0.15, 0);
        for (let i = 0; i < units * 2; i++) { // vitrines
          const x = -W / 2 + (W / (units * 2)) * (i + 0.5);
          box((W / (units * 2)) * 0.86, 2.4, 0.08, mats.glass, x, y0 + 1.3, D / 2 + 0.02);
          box((W / (units * 2)) * 0.86 + 0.1, 0.35, 0.12, mats.shop, x, y0 + 2.7, D / 2 + 0.05);
        }
        box(W + 1.6, 0.15, 2.2, mats.slab, 0, y0 + H - 0.4, D / 2 + 1.1); // auvent
        continue;
      }
      storey(0, 0, W, D, y0, { left: true, right: true }, true);
      if (f > 0) for (let i = 0; i < units; i++) { // balcons filants par appartement
        const bw = (W / units) * 0.7, x = -W / 2 + (W / units) * (i + 0.5);
        box(bw, 0.18, 1.5, mats.slab, x, y0 + 0.09, D / 2 + 0.75);
        box(bw, 1.0, 0.05, mats.rail, x, y0 + 0.68, D / 2 + 1.48);
      }
      if (f % 2 === 1) accentOn(c, 0, 0, W, D, y0);
    }
    const yTop = PL + floors * H;
    // cage d'escalier émergente (+ machinerie d'ascenseur à partir de R+4)
    box(3.4, 2.6, 4.0, mats.wall, -W / 2 + 3, yTop + 1.3, -D / 2 + 2.4);
    if (floors >= 5) box(2.2, 3.4, 2.4, mats.wall, -W / 2 + 6.2, yTop + 1.7, -D / 2 + 1.6);
    roofOver(c, 0, 0, W, D, yTop);
    // places de stationnement devant l'immeuble
    if (!c.pool) for (let i = 0; i <= Math.floor(W / 2.6); i++) box(0.12, 0.02, 5, mats.line, -W / 2 + i * 2.6, 0.02, D / 2 + 6);
    return { minX: -W / 2, maxX: W / 2, minZ: -D / 2, maxZ: D / 2, top: yTop + 3.5 };
  };

  const BUILDERS: Record<HouseType, (c: Config) => { minX: number; maxX: number; minZ: number; maxZ: number; top: number }> = {
    'villa-basse': buildVillaBasse, duplex: buildDuplex, jumelee: buildJumelee, bande: buildBande, cour: buildCour, immeuble: buildImmeuble,
  };

  let lastType: HouseType | null = null;
  const disposeHouse = () => {
    house.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.geometry.dispose(); });
    house.clear();
  };

  const build = (c: Config) => {
    disposeHouse();
    glowMeshes = [];
    mats.wall.color.setHex(FACADES[c.facade] ?? FACADES.blanc);
    gableMat.color.copy(mats.wall.color);
    const b = BUILDERS[c.type](c);
    const cx = (b.minX + b.maxX) / 2, cz = (b.minZ + b.maxZ) / 2;
    const span = Math.max(b.maxX - b.minX, b.maxZ - b.minZ);
    if (c.pool) poolAt(cx + (b.maxX - b.minX) / 4, b.maxZ + 5);
    if (c.fence) {
      const m = 7;
      const x0 = b.minX - m, x1 = b.maxX + m, z0 = b.minZ - m, z1 = b.maxZ + (c.pool ? 10 : m);
      box(x1 - x0, 1.9, 0.2, mats.fence, (x0 + x1) / 2, 0.95, z0);
      box(0.2, 1.9, z1 - z0, mats.fence, x0, 0.95, (z0 + z1) / 2);
      box(0.2, 1.9, z1 - z0, mats.fence, x1, 0.95, (z0 + z1) / 2);
      const gate = 4.5, gx = cx;
      box(gx - gate / 2 - x0, 1.9, 0.2, mats.fence, (x0 + gx - gate / 2) / 2, 0.95, z1);
      box(x1 - (gx + gate / 2), 1.9, 0.2, mats.fence, (x1 + gx + gate / 2) / 2, 0.95, z1);
      box(gate, 1.6, 0.08, mats.frame, gx, 0.8, z1);
    }
    // centre la maison sur la grille, puis l'oriente
    house.children.forEach((o) => { o.position.x -= cx; o.position.z -= cz; });
    house.rotation.y = -c.orientation * (Math.PI / 180);
    // ombres et cadrage adaptés à la taille du bâtiment
    const half = Math.max(32, span * 0.9);
    sc.left = -half; sc.right = half; sc.top = half; sc.bottom = -half; sc.updateProjectionMatrix();
    controls.maxDistance = Math.max(90, span * 4);
    const ty = b.top * 0.42;
    if (c.type !== lastType) {
      lastType = c.type;
      controls.target.set(0, ty, 0);
      const dist = Math.max(36, span * 1.9 + b.top * 1.1);
      const dir = new THREE.Vector3(0.68, 0.42, 0.72).normalize();
      camera.position.copy(controls.target).addScaledVector(dir, dist);
    } else controls.target.y = ty;
  };

  const setSun = (c: Config) => {
    const s = sunPosition(c.month, c.hour);
    const R = 75;
    const dir = (el: number, az: number) => new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
    const d = dir(s.el, s.az);
    sun.position.copy(d.clone().multiplyScalar(R));
    sunBall.position.copy(d.clone().multiplyScalar(R * 0.78));
    const day = Math.max(0, Math.sin(s.el));
    const dusk = Math.max(0, 1 - Math.abs(s.el) / 0.25);
    sun.intensity = s.el > 0 ? 0.4 + 2.4 * Math.min(1, day * 2.2) : 0;
    sun.color.setHSL(0.08, 0.6 + dusk * 0.3, 0.6 + day * 0.25);
    hemi.intensity = 0.08 + 0.45 * Math.min(1, day * 2 + 0.1);
    sunBall.visible = s.el > -0.05;
    const night = s.el < 0.02;
    glowMeshes.forEach((g) => (g.visible = night || s.el < 0.12));
    mats.water.emissiveIntensity = night ? 1.2 : 0.15;
    (scene.background as THREE.Color).setHSL(0.6, 0.15, 0.02 + day * 0.03);
    if (pathLine) { scene.remove(pathLine); pathLine.geometry.dispose(); }
    const pts: THREE.Vector3[] = [];
    for (let h = s.sunrise; h <= s.sunset + 0.01; h += 0.25) { const p = sunPosition(c.month, h); pts.push(dir(p.el, p.az).multiplyScalar(R * 0.78)); }
    pathLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), pathMat);
    pathLine.computeLineDistances();
    scene.add(pathLine);
    return s;
  };

  // ——— commandes : glisser (OrbitControls), pavé tactile, clavier, boutons ———
  const off = new THREE.Vector3();
  const sph = new THREE.Spherical();
  const rotate = (dTheta: number, dPhi: number) => {
    off.copy(camera.position).sub(controls.target);
    sph.setFromVector3(off);
    sph.theta += dTheta;
    sph.phi = clamp(sph.phi + dPhi, 0.12, controls.maxPolarAngle);
    off.setFromSpherical(sph);
    camera.position.copy(controls.target).add(off);
  };
  const dolly = (f: number) => {
    off.copy(camera.position).sub(controls.target);
    off.setLength(clamp(off.length() * f, controls.minDistance, controls.maxDistance));
    camera.position.copy(controls.target).add(off);
  };
  // molette : pincement (ctrl) ou molette crantée = zoom, glisser à deux doigts = tourner.
  // Écouté en phase de capture sur le parent pour passer avant OrbitControls et le défilement de la page.
  const host = canvas.parentElement!;
  host.addEventListener('wheel', (e) => {
    if (e.target !== canvas) return;
    e.preventDefault();
    e.stopPropagation();
    const k = e.deltaMode === 1 ? 16 : 1;
    const dx = e.deltaX * k, dy = e.deltaY * k;
    if (e.ctrlKey) { dolly(Math.exp(dy * 0.01)); return; }
    const notched = dx === 0 && Math.abs(dy) >= 50 && Number.isInteger(dy);
    if (notched) { dolly(Math.exp(dy * 0.0015)); return; }
    rotate(dx * 0.006, dy * 0.004);
  }, { passive: false, capture: true });
  controls.enableZoom = true; // pincement tactile sur mobile

  const held = new Set<Dir>();
  const KEYS: Record<string, Dir> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', '+': 'in', '=': 'in', '-': 'out' };
  const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  const onScreen = () => { const r = canvas.getBoundingClientRect(); return r.bottom > innerHeight * 0.3 && r.top < innerHeight * 0.7; };
  addEventListener('keydown', (e) => {
    const d = KEYS[e.key];
    if (!d || e.ctrlKey || e.metaKey || e.altKey || typing(e.target) || !onScreen()) return;
    e.preventDefault();
    held.add(d);
  });
  addEventListener('keyup', (e) => { const d = KEYS[e.key]; if (d) held.delete(d); });
  addEventListener('blur', () => held.clear());

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  let vis = true;
  new IntersectionObserver(([e]) => (vis = e.isIntersecting)).observe(canvas);
  let last = performance.now();
  let lastAz = NaN;
  const loop = () => {
    requestAnimationFrame(loop);
    const now = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!vis) return;
    if (held.size) {
      const sp = 1.4 * dt;
      if (held.has('left')) rotate(-sp, 0);
      if (held.has('right')) rotate(sp, 0);
      if (held.has('up')) rotate(0, -sp * 0.7);
      if (held.has('down')) rotate(0, sp * 0.7);
      if (held.has('in')) dolly(1 - dt * 0.9);
      if (held.has('out')) dolly(1 + dt * 0.9);
    }
    controls.update();
    renderer.render(scene, camera);
    if (opts.onCamera) {
      off.copy(camera.position).sub(controls.target);
      const az = (Math.atan2(off.x, off.z) * 180) / Math.PI;
      if (!(Math.abs(az - lastAz) <= 0.2)) { lastAz = az; opts.onCamera(az); }
    }
  };
  loop();

  return {
    update(c: Config) { build(c); return setSun(c); },
    sun(c: Config) { return setSun(c); },
    hold(d: Dir, on: boolean) { if (on) held.add(d); else held.delete(d); },
    snapshot() { renderer.render(scene, camera); return canvas.toDataURL('image/jpeg', 0.9); },
  };
}
