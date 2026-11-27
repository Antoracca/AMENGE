// Visite 360° en photos réelles : visionneuse Three.js maison.
// Une sphère, un shader qui lit les panoramas équirectangulaires pixel par pixel
// (pas de déformation), fondu jour/nuit en lumière linéaire, transition « pas en avant »
// par reprojection sphérique, comparaison écran partagé, gyroscope, WebXR et carton VR.
import * as THREE from 'three';
import { StereoEffect } from 'three/examples/jsm/effects/StereoEffect.js';

export type Link = { to: string; yaw: number; pitch: number; arrive?: number; dist?: number };
export type Poi = { yaw: number; pitch: number; title: string; text: string };
export type PanoScene = {
  id: string;
  label: string;
  go?: string; // « à la terrasse », « au séjour »… pour l'étiquette des traces de pas
  file: string; // nom de base dans /pano/
  alt?: string; // variante d'éclairage (nuit) prise au même point
  altYaw?: number; // décalage (degrés) de la variante si le trépied a légèrement tourné
  altLabel?: [string, string];
  yaw0: number; // regard initial (degrés, 0 = centre de l'image)
  radius?: number; // rayon approximatif de la pièce (m), pour la transition
  plan: [number, number]; // position sur le mini-plan (0..100)
  heading: number; // orientation de la photo sur le plan (degrés)
  links: Link[];
  pois: Poi[];
};

export type PanoApi = {
  go: (id: string) => void;
  setLight: (t: number) => void;
  setCompare: (on: boolean) => void;
  hold: (dir: 'left' | 'right' | 'up' | 'down' | 'in' | 'out', on: boolean) => void;
  setCompareStyle: (s: number) => void;
  setSplit: (x: number) => void;
  toggleGyro: () => Promise<boolean>;
  enterCardboard: () => Promise<void>;
  exitCardboard: () => void;
  xrSupported: () => Promise<boolean>;
  enterXR: () => Promise<void>;
  current: () => PanoScene;
  view: () => { yaw: number; pitch: number; fov: number };
};

const D2R = Math.PI / 180;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const dirOf = (yaw: number, pitch: number) => new THREE.Vector3(Math.sin(yaw * D2R) * Math.cos(pitch * D2R), Math.sin(pitch * D2R), -Math.cos(yaw * D2R) * Math.cos(pitch * D2R));
const angDiff = (a: number, b: number) => ((((a - b) % 360) + 540) % 360) - 180;

const VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww; // toujours au fond
}`;

const FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tCur, tCurAlt, tPrev, tPrevAlt;
uniform float curAlt, prevAlt, altShiftCur, altShiftPrev, light, fade, rotCur, rotPrev, radCur, radPrev;
uniform vec3 oCur, oPrev;
uniform float split, styleL, edgeK;
uniform vec2 texel;
varying vec3 vDir;
const float PI = 3.141592653589793;

// direction vue depuis une caméra décalée de o, vers une sphère de rayon R centrée sur la prise de vue
vec3 reproj(vec3 o, vec3 d, float R) {
  float b = dot(o, d);
  float c = dot(o, o) - R * R;
  float t = -b + sqrt(max(b * b - c, 0.0));
  return normalize(o + t * d);
}
vec2 uvOf(vec3 d, float rot) {
  float lon = atan(d.x, -d.z) + rot;
  float lat = asin(clamp(d.y, -1.0, 1.0));
  return vec2(fract(0.5 + lon / (2.0 * PI)), 0.5 - lat / PI);
}
vec3 samplePano(sampler2D a, sampler2D b, float hasAlt, float shift, vec2 uv) {
  vec3 c = texture2D(a, uv).rgb;
  if (hasAlt > 0.5) c = mix(c, texture2D(b, vec2(fract(uv.x + shift), uv.y)).rgb, light);
  return c;
}
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

// vue « esquisse » / « maquette » calculée à partir de la photo (démonstration du comparateur)
vec3 stylize(vec2 uv, vec3 col) {
  vec2 e = texel * edgeK;
  float tl = luma(texture2D(tCur, uv + vec2(-e.x, -e.y)).rgb), t = luma(texture2D(tCur, uv + vec2(0.0, -e.y)).rgb), tr = luma(texture2D(tCur, uv + vec2(e.x, -e.y)).rgb);
  float l = luma(texture2D(tCur, uv + vec2(-e.x, 0.0)).rgb), r = luma(texture2D(tCur, uv + vec2(e.x, 0.0)).rgb);
  float bl = luma(texture2D(tCur, uv + vec2(-e.x, e.y)).rgb), b = luma(texture2D(tCur, uv + vec2(0.0, e.y)).rgb), br = luma(texture2D(tCur, uv + vec2(e.x, e.y)).rgb);
  float gx = (tr + 2.0 * r + br) - (tl + 2.0 * l + bl);
  float gy = (bl + 2.0 * b + br) - (tl + 2.0 * t + tr);
  float g = sqrt(gx * gx + gy * gy);
  float y = pow(luma(col), 1.0 / 2.2);
  float ink = smoothstep(0.05, 0.22, g);
  if (styleL < 0.5) {
    vec3 paper = vec3(0.95, 0.94, 0.91);
    vec3 lines = vec3(0.12, 0.16, 0.24);
    vec3 s = mix(paper, lines, ink * 0.9);
    s = mix(s, s * (0.86 + 0.14 * y), 0.6);
    return pow(s, vec3(2.2));
  }
  float inkC = smoothstep(0.12, 0.34, g);
  vec3 clay = vec3(0.97, 0.95, 0.91) * (0.58 + 0.5 * smoothstep(0.04, 0.8, y));
  clay = mix(clay, vec3(0.36, 0.34, 0.32), inkC * 0.6);
  return pow(clay, vec3(2.2));
}

void main() {
  vec3 d = normalize(vDir);
  vec2 uvC = uvOf(reproj(oCur, d, radCur), rotCur);
  vec3 col = samplePano(tCur, tCurAlt, curAlt, altShiftCur, uvC);
  if (fade < 0.999) {
    vec2 uvP = uvOf(reproj(oPrev, d, radPrev), rotPrev);
    col = mix(samplePano(tPrev, tPrevAlt, prevAlt, altShiftPrev, uvP), col, fade);
  }
  if (split > 0.0) {
    if (gl_FragCoord.x < split) col = stylize(uvC, col);
    float lineW = 1.5;
    if (abs(gl_FragCoord.x - split) < lineW) col = vec3(0.92, 0.67, 0.32);
  }
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

type Tex = { tex: THREE.Texture; hi: boolean };

// Points d'information désactivés pour l'instant (les textes restent dans tour.ts)
const SHOW_POIS = false;
// Deux empreintes de pas, discrètes ; le CSS les couche au sol
const STEPS_SVG = `<svg viewBox="0 0 40 50" width="30" height="38"><g fill="currentColor"><path d="M10 25c-3.6 0-5.6 3.6-5.2 8.6.4 4.6 2.2 7.4 5 7.4s4.4-2.8 4.6-7.2c.2-5-1.2-8.8-4.4-8.8z"/><ellipse cx="9.8" cy="45.5" rx="3.4" ry="2.8"/><path d="M29 3c-3.6 0-5.6 3.6-5.2 8.6.4 4.6 2.2 7.4 5 7.4s4.4-2.8 4.6-7.2c.2-5-1.2-8.8-4.4-8.8z"/><ellipse cx="28.8" cy="23.5" rx="3.4" ry="2.8"/></g></svg>`;

export function initPano(canvas: HTMLCanvasElement, layer: HTMLElement, scenes: PanoScene[], opts: { onScene?: (s: PanoScene) => void; onView?: (yaw: number, fov: number) => void; onLoad?: (p: number) => void } = {}): PanoApi {
  const byId = new Map(scenes.map((s) => [s.id, s]));
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const gl = renderer.getContext();
  const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
  const coarse = matchMedia('(pointer: coarse)').matches || innerWidth < 900;
  const hiRes = maxTex >= 8192 && !coarse ? '8k' : '4k';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 100);
  camera.rotation.order = 'YXZ';
  scene.add(camera);

  const blank = new THREE.DataTexture(new Uint8Array([20, 20, 22, 255]), 1, 1);
  blank.needsUpdate = true;
  const uniforms = {
    tCur: { value: blank as THREE.Texture }, tCurAlt: { value: blank as THREE.Texture }, tPrev: { value: blank as THREE.Texture }, tPrevAlt: { value: blank as THREE.Texture },
    curAlt: { value: 0 }, prevAlt: { value: 0 }, altShiftCur: { value: 0 }, altShiftPrev: { value: 0 }, light: { value: 0 }, fade: { value: 1 },
    rotCur: { value: 0 }, rotPrev: { value: 0 }, radCur: { value: 6 }, radPrev: { value: 6 },
    oCur: { value: new THREE.Vector3() }, oPrev: { value: new THREE.Vector3() },
    split: { value: -1 }, styleL: { value: 0 }, edgeK: { value: 1.6 }, texel: { value: new THREE.Vector2(1 / 8192, 1 / 4096) },
  };
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, side: THREE.BackSide, depthWrite: false });
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(10, 64, 32), mat);
  sphere.frustumCulled = false;
  scene.add(sphere);

  // ——— chargement des textures (aperçu léger puis haute définition) ———
  const cache = new Map<string, Tex>();
  const pending = new Map<string, Promise<Tex>>();
  const makeTex = (bmp: ImageBitmap) => {
    const t = new THREE.Texture(bmp);
    t.flipY = false;
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.minFilter = THREE.LinearFilter;
    t.generateMipmaps = false;
    t.needsUpdate = true;
    return t;
  };
  const fetchBmp = async (url: string) => {
    const r = await fetch(url);
    if (!r.ok) throw new Error(url + ' ' + r.status);
    return createImageBitmap(await r.blob());
  };
  const load = (file: string, hi: boolean): Promise<Tex> => {
    const key = file + (hi ? '@hi' : '@lo');
    const done = cache.get(key);
    if (done) return Promise.resolve(done);
    const p0 = pending.get(key);
    if (p0) return p0;
    const p = fetchBmp(`/pano/${file}-${hi ? hiRes : '1k'}.jpg`).then((bmp) => {
      const t = { tex: makeTex(bmp), hi };
      renderer.initTexture(t.tex);
      cache.set(key, t);
      pending.delete(key);
      return t;
    });
    pending.set(key, p);
    return p;
  };
  const best = (file: string) => cache.get(file + '@hi') || cache.get(file + '@lo');
  // met le fichier HD en cache HTTP sans le décoder (survol d'une flèche)
  const warmed = new Set<string>();
  const warm = (file: string) => { if (warmed.has(file) || cache.has(file + '@hi')) return; warmed.add(file); fetch(`/pano/${file}-${hiRes}.jpg`).catch(() => {}); };
  // une texture 8K pèse ~130 Mo en mémoire graphique : on ne garde en HD que la pièce affichée
  const evict = (keep: string[]) => {
    for (const [key, t] of cache) {
      if (!key.endsWith('@hi') || keep.includes(key.slice(0, -3))) continue;
      if (uniforms.tCur.value === t.tex || uniforms.tCurAlt.value === t.tex || uniforms.tPrev.value === t.tex || uniforms.tPrevAlt.value === t.tex) continue;
      t.tex.dispose();
      (t.tex.image as ImageBitmap).close?.();
      cache.delete(key);
    }
  };
  const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
  // HD si elle arrive à temps, sinon l'aperçu (la HD remplacera l'aperçu à l'arrivée)
  const loadForTransition = (file: string): Promise<Tex> => {
    const b = best(file);
    if (b?.hi) return Promise.resolve(b);
    const hi = load(file, true);
    hi.catch(() => {});
    return Promise.race([hi, wait(380).then(() => load(file, false))]);
  };

  // ——— état de la vue ———
  let yaw = 0, pitch = 0, fov = coarse ? 82 : 75;
  let vYaw = 0, vPitch = 0;
  let cur = scenes[0];
  let busy = false;
  let booted = false; // la première pièce est affichée
  let idleSpin = false; // pas de rotation automatique : le visiteur garde la main
  let compare = false;
  let splitX = 0.5;
  let gyro = false;
  let gyroBase: number | null = null;
  const gyroQ = new THREE.Quaternion();
  let stereo: StereoEffect | null = null;
  // rotation du monde (degrés) : utilisée quand on ne peut pas tourner la caméra (gyroscope, casque)
  let worldRot = 0;
  const setWorldRot = (deg: number) => {
    worldRot = deg;
    sphere.rotation.y = worldRot * D2R;
    xrMarkers.rotation.y = worldRot * D2R;
  };

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    stereo?.setSize(w, h);
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  // ——— points chauds (HTML projeté) ———
  type Hot = { el: HTMLElement; dir: THREE.Vector3; kind: 'link' | 'poi'; link?: Link };
  let hots: Hot[] = [];
  const buildHots = () => {
    layer.innerHTML = '';
    hots = [];
    for (const l of cur.links) {
      const target = byId.get(l.to)!;
      const el = document.createElement('button');
      el.className = 'p-link';
      el.type = 'button';
      const goTxt = 'Aller ' + (target.go ?? 'vers ' + target.label.toLowerCase());
      el.innerHTML = `<span class="p-steps" aria-hidden="true">${STEPS_SVG}</span><span class="p-name">${goTxt}</span>`;
      el.setAttribute('aria-label', goTxt);
      el.addEventListener('click', (e) => { e.stopPropagation(); go(l.to, l); });
      el.addEventListener('mouseenter', () => { warm(target.file); if (target.alt) warm(target.alt); });
      layer.appendChild(el);
      hots.push({ el, dir: dirOf(l.yaw - worldRot, l.pitch), kind: 'link', link: l });
    }
    if (SHOW_POIS) for (const p of cur.pois) {
      const el = document.createElement('button');
      el.className = 'p-poi';
      el.type = 'button';
      el.innerHTML = `<span class="p-dot">+</span><span class="p-card"><b>${p.title}</b><em>${p.text}</em></span>`;
      el.addEventListener('click', (e) => { e.stopPropagation(); const open = el.classList.contains('open'); layer.querySelectorAll('.p-poi.open').forEach((x) => x.classList.remove('open')); el.classList.toggle('open', !open); });
      layer.appendChild(el);
      hots.push({ el, dir: dirOf(p.yaw - worldRot, p.pitch), kind: 'poi' });
    }
  };
  const v3 = new THREE.Vector3();
  const placeHots = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const show = !busy && !compare && !stereo;
    for (const hp of hots) {
      v3.copy(hp.dir);
      const inFront = v3.clone().applyMatrix4(camera.matrixWorldInverse).z < 0;
      v3.project(camera);
      const vis = show && inFront && Math.abs(v3.x) < 1.15 && Math.abs(v3.y) < 1.15;
      hp.el.style.opacity = vis ? '1' : '0';
      hp.el.style.pointerEvents = vis ? 'auto' : 'none';
      if (vis) hp.el.style.transform = `translate3d(${((v3.x + 1) / 2) * w}px, ${((1 - v3.y) / 2) * h}px, 0)`;
    }
  };

  // ——— affichage d'une scène ———
  const applyScene = (s: PanoScene) => {
    const t = best(s.file);
    uniforms.tCur.value = t ? t.tex : blank;
    const ta = s.alt ? best(s.alt) : undefined;
    uniforms.tCurAlt.value = ta ? ta.tex : blank;
    uniforms.curAlt.value = ta ? 1 : 0;
    uniforms.altShiftCur.value = (s.altYaw ?? 0) / 360;
    uniforms.radCur.value = s.radius ?? 6;
    if (t) uniforms.texel.value.set(1 / (t.tex.image as ImageBitmap).width, 1 / (t.tex.image as ImageBitmap).height);
  };
  const upgrade = (s: PanoScene) => {
    const files = [s.file, ...(s.alt ? [s.alt] : [])];
    Promise.all(files.map((f) => load(f, true))).then(() => { if (cur === s && !busy) applyScene(s); }).catch(() => {});
  };
  const prefetchNeighbours = (s: PanoScene) => {
    for (const l of s.links) { const t = byId.get(l.to)!; load(t.file, false).catch(() => {}); if (t.alt) load(t.alt, false).catch(() => {}); }
  };

  const start = async () => {
    const files = [cur.file, ...(cur.alt ? [cur.alt] : [])];
    await Promise.all(files.map((f) => load(f, false)));
    yaw = cur.yaw0;
    applyScene(cur);
    buildHots();
    opts.onScene?.(cur);
    opts.onLoad?.(1);
    canvas.classList.add('ready');
    booted = true;
    upgrade(cur);
    prefetchNeighbours(cur);
  };

  // ——— transition « pas en avant » ———
  function go(id: string, via?: Link) {
    const next = byId.get(id);
    if (!next || next === cur || busy || !booted) return;
    const link = via ?? cur.links.find((l) => l.to === id);
    busy = true;
    idleSpin = false;
    layer.querySelectorAll('.p-poi.open').forEach((x) => x.classList.remove('open'));
    const free = gyro || renderer.xr.isPresenting || !!stereo; // la tête pilote la caméra
    // linkYaw : direction de marche dans les coordonnées de la photo (le monde est tourné de worldRot)
    const linkYaw = link ? link.yaw : yaw + worldRot;
    const linkPitch = link ? clamp(link.pitch, -25, 10) : 0;
    const dist = link ? link.dist ?? 3 : 0;
    const arrive = link?.arrive ?? next.yaw0;
    const files = [next.file, ...(next.alt ? [next.alt] : [])];
    const ready = Promise.all(files.map(loadForTransition));
    const y0 = yaw, p0 = pitch, f0 = fov;
    const dy = angDiff(linkYaw - worldRot, yaw);
    const T_TURN = link && !free ? 420 : 0;
    const T_WALK = link ? 1150 : 650;
    const t0 = performance.now();
    let walkStart = 0;
    let started = false;
    ready.then(() => {
      // la scène suivante devient « courante », la précédente reste affichée en fondu
      uniforms.tPrev.value = uniforms.tCur.value;
      uniforms.tPrevAlt.value = uniforms.tCurAlt.value;
      uniforms.prevAlt.value = uniforms.curAlt.value;
      uniforms.altShiftPrev.value = uniforms.altShiftCur.value;
      uniforms.radPrev.value = uniforms.radCur.value;
      uniforms.rotPrev.value = 0;
      cur = next;
      applyScene(next);
      // la direction d'arrivée de la nouvelle photo s'aligne sur la direction de marche
      uniforms.rotCur.value = (arrive - linkYaw) * D2R;
      uniforms.fade.value = 0;
      started = true;
      walkStart = Math.max(performance.now(), t0 + T_TURN);
    }).catch((e) => { console.error(e); busy = false; });
    const fwd = dirOf(linkYaw, 0);
    const step = () => {
      if (!busy) return;
      const now = performance.now();
      if (!free) {
        const e = ease(T_TURN ? clamp((now - t0) / T_TURN, 0, 1) : 1);
        yaw = y0 + dy * e;
        pitch = p0 + (linkPitch * 0.4 - p0) * e;
      }
      if (started && now >= walkStart) {
        const k = clamp((now - walkStart) / T_WALK, 0, 1);
        const d = dist * ease(k);
        uniforms.oPrev.value.copy(fwd).multiplyScalar(Math.min(d, uniforms.radPrev.value * 0.8));
        uniforms.oCur.value.copy(fwd).multiplyScalar(-(dist - d));
        uniforms.fade.value = dist ? clamp((k - 0.25) / 0.55, 0, 1) : ease(k);
        if (!free) fov = f0 - Math.sin(k * Math.PI) * (dist ? 6 : 0);
        if (k >= 1) {
          // fin : on recale l'angle et on remet les décalages à zéro, sans saut visible
          const delta = arrive - linkYaw;
          if (free) setWorldRot(worldRot + delta);
          else { yaw += delta; fov = f0; }
          uniforms.rotCur.value = 0;
          uniforms.oCur.value.set(0, 0, 0);
          uniforms.oPrev.value.set(0, 0, 0);
          uniforms.fade.value = 1;
          uniforms.tPrev.value = blank;
          uniforms.tPrevAlt.value = blank;
          uniforms.prevAlt.value = 0;
          busy = false;
          evict([cur.file, ...(cur.alt ? [cur.alt] : [])]);
          buildHots();
          opts.onScene?.(cur);
          upgrade(cur);
          prefetchNeighbours(cur);
          return;
        }
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // ——— contrôles : souris (glisser), tactile, molette, pincement, clavier, boutons ———
  // Les déplacements sont écoutés sur la fenêtre : la rotation continue même si le pointeur
  // passe au-dessus d'un bouton ou sort de l'image pendant le glisser.
  const pointers = new Map<number, { x: number; y: number }>();
  let pinch0 = 0, fovPinch = fov, lastMove = 0;
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    canvas.focus({ preventScroll: true });
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { canvas.setPointerCapture(e.pointerId); } catch { /* */ }
    idleSpin = false;
    vYaw = vPitch = 0;
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinch0 = Math.hypot(a.x - b.x, a.y - b.y);
      fovPinch = fov;
    }
    canvas.classList.add('grab');
  });
  addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    if (pointers.size === 2) {
      p.x = e.clientX; p.y = e.clientY;
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch0 > 0) fov = clamp(fovPinch * (pinch0 / d), 35, 95);
      return;
    }
    // ~ 1,6 × l'angle de vue par hauteur d'écran : un geste sur toute la largeur fait plus d'un demi-tour
    const k = (fov / Math.max(300, canvas.clientHeight)) * 1.6;
    const dx = (e.clientX - p.x) * k, dy = (e.clientY - p.y) * k;
    p.x = e.clientX; p.y = e.clientY;
    if (gyro) { gyroBase = (gyroBase ?? 0) - dx; return; }
    yaw -= dx; pitch = clamp(pitch + dy, -85, 85);
    vYaw = -dx; vPitch = dy;
    lastMove = performance.now();
  });
  const up = (e: PointerEvent) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch0 = 0;
    if (!pointers.size) canvas.classList.remove('grab');
    if (performance.now() - lastMove > 60) vYaw = vPitch = 0;
  };
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  // Molette et pavé tactile :
  // - pincement (ctrl + molette) : zoom, partout ;
  // - en plein écran : glisser à deux doigts = tourner, molette de souris crantée = zoom ;
  // - hors plein écran : on laisse la page défiler normalement.
  const isFull = () => !!document.fullscreenElement && document.fullscreenElement.contains(canvas);
  canvas.addEventListener('wheel', (e) => {
    const scale = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
    const dx = e.deltaX * scale, dy = e.deltaY * scale;
    if (e.ctrlKey) { e.preventDefault(); fov = clamp(fov + dy * 0.12, 35, 95); idleSpin = false; return; }
    if (!isFull()) return;
    e.preventDefault();
    idleSpin = false;
    vYaw = vPitch = 0;
    const notchedMouse = dx === 0 && Math.abs(dy) >= 50 && Number.isInteger(dy);
    if (notchedMouse) { fov = clamp(fov + dy * 0.04, 35, 95); return; }
    const k = 0.11 * (fov / 75);
    if (gyro) { gyroBase = (gyroBase ?? 0) + dx * k; return; }
    yaw += dx * k;
    pitch = clamp(pitch - dy * k, -85, 85);
  }, { passive: false });
  canvas.tabIndex = 0;

  // rotation continue tant qu'une flèche (clavier ou bouton à l'écran) est maintenue
  type Dir = 'left' | 'right' | 'up' | 'down' | 'in' | 'out';
  const held = new Set<Dir>();
  const KEYS: Record<string, Dir> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', '+': 'in', '=': 'in', '-': 'out' };
  const tourOnScreen = () => { const r = canvas.getBoundingClientRect(); return r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5; };
  const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  addEventListener('keydown', (e) => {
    const dir = KEYS[e.key];
    if (!dir || e.ctrlKey || e.metaKey || e.altKey || typing(e.target) || !tourOnScreen()) return;
    e.preventDefault(); // pas de défilement de la page
    held.add(dir);
    idleSpin = false;
    vYaw = vPitch = 0;
  });
  addEventListener('keyup', (e) => { const dir = KEYS[e.key]; if (dir) held.delete(dir); });
  addEventListener('blur', () => held.clear());
  const applyHeld = (dt: number) => {
    if (!held.size) return;
    const sp = 70 * dt * (fov / 75); // degrés par seconde, plus lent quand on zoome
    if (held.has('left')) { if (gyro) gyroBase = (gyroBase ?? 0) - sp; else yaw -= sp; }
    if (held.has('right')) { if (gyro) gyroBase = (gyroBase ?? 0) + sp; else yaw += sp; }
    if (held.has('up') && !gyro) pitch = clamp(pitch + sp * 0.8, -85, 85);
    if (held.has('down') && !gyro) pitch = clamp(pitch - sp * 0.8, -85, 85);
    if (held.has('in')) fov = clamp(fov - 40 * dt, 35, 95);
    if (held.has('out')) fov = clamp(fov + 40 * dt, 35, 95);
  };
  canvas.addEventListener('click', () => layer.querySelectorAll('.p-poi.open').forEach((x) => x.classList.remove('open')));

  // ——— gyroscope (téléphone) ———
  const zee = new THREE.Vector3(0, 0, 1);
  const q1 = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5));
  const euler = new THREE.Euler();
  let orient = { a: 0, b: 90, g: 0 };
  const onOrient = (e: DeviceOrientationEvent) => { if (e.alpha == null) return; orient = { a: e.alpha, b: e.beta ?? 0, g: e.gamma ?? 0 }; };
  const screenAngle = () => ((screen.orientation && screen.orientation.angle) || (window as unknown as { orientation?: number }).orientation || 0) as number;
  const gyroQuat = () => {
    euler.set(orient.b * D2R, orient.a * D2R, -orient.g * D2R, 'YXZ');
    gyroQ.setFromEuler(euler);
    gyroQ.multiply(q1);
    gyroQ.multiply(new THREE.Quaternion().setFromAxisAngle(zee, -screenAngle() * D2R));
    return gyroQ;
  };
  const toggleGyro = async () => {
    if (gyro) { gyro = false; removeEventListener('deviceorientation', onOrient); syncFromCamera(); return false; }
    const DOE = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    if (typeof DOE.requestPermission === 'function') {
      const r = await DOE.requestPermission().catch(() => 'denied');
      if (r !== 'granted') return false;
    }
    addEventListener('deviceorientation', onOrient);
    gyro = true;
    gyroBase = null;
    idleSpin = false;
    return true;
  };
  const syncFromCamera = () => {
    const e = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
    yaw = -e.y / D2R;
    pitch = e.x / D2R;
  };

  // ——— VR : carton (écran partagé + gyroscope) et WebXR (casques) ———
  const reticle = new THREE.Mesh(new THREE.RingGeometry(0.018, 0.026, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthTest: false }));
  reticle.position.set(0, 0, -1);
  reticle.renderOrder = 10;
  reticle.visible = false;
  camera.add(reticle);
  const gazeFill = new THREE.Mesh(new THREE.CircleGeometry(0.016, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, depthTest: false }));
  gazeFill.position.set(0, 0, -1);
  gazeFill.renderOrder = 11;
  gazeFill.scale.setScalar(0.001);
  gazeFill.visible = false;
  camera.add(gazeFill);
  const xrMarkers = new THREE.Group();
  scene.add(xrMarkers);
  const ringTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d')!;
    x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 5; x.beginPath(); x.arc(64, 64, 52, 0, Math.PI * 2); x.stroke();
    x.fillStyle = 'rgba(255,255,255,.92)'; x.beginPath(); x.ellipse(52, 76, 9, 15, -0.15, 0, Math.PI * 2); x.fill(); x.beginPath(); x.ellipse(76, 50, 9, 15, -0.15, 0, Math.PI * 2); x.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const buildMarkers = () => {
    xrMarkers.clear();
    for (const l of cur.links) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTex, depthTest: false, transparent: true }));
      s.position.copy(dirOf(l.yaw, Math.min(l.pitch, -8))).multiplyScalar(4);
      s.scale.setScalar(0.45);
      s.userData.to = l.to;
      s.renderOrder = 5;
      xrMarkers.add(s);
    }
  };
  xrMarkers.visible = false;
  let gazeT = 0, gazeTarget: string | null = null;
  const gazeCheck = (dt: number) => {
    const f = new THREE.Vector3(0, 0, -1).applyQuaternion(renderer.xr.isPresenting ? renderer.xr.getCamera().quaternion : camera.quaternion);
    let hit: string | null = null;
    for (const m of xrMarkers.children) if (f.angleTo(m.getWorldPosition(new THREE.Vector3()).normalize()) < 6 * D2R) hit = m.userData.to;
    if (hit && hit === gazeTarget) gazeT += dt; else { gazeTarget = hit; gazeT = 0; }
    const k = clamp(gazeT / 1.4, 0, 1);
    gazeFill.scale.setScalar(Math.max(0.001, k));
    if (k >= 1 && gazeTarget && !busy) { const to = gazeTarget; gazeTarget = null; gazeT = 0; go(to); }
  };
  const enterCardboard = async () => {
    stereo = new StereoEffect(renderer);
    stereo.setEyeSeparation(0);
    stereo.setSize(canvas.clientWidth, canvas.clientHeight);
    reticle.visible = gazeFill.visible = xrMarkers.visible = true;
    buildMarkers();
    if (!gyro) await toggleGyro();
    try { await canvas.parentElement!.requestFullscreen(); await (screen.orientation as unknown as { lock?: (o: string) => Promise<void> }).lock?.('landscape'); } catch { /* */ }
  };
  const exitCardboard = () => {
    stereo = null;
    reticle.visible = gazeFill.visible = xrMarkers.visible = false;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    resize();
  };
  const xrSupported = async () => !!(navigator as Navigator & { xr?: { isSessionSupported: (m: string) => Promise<boolean> } }).xr && (await (navigator as unknown as { xr: { isSessionSupported: (m: string) => Promise<boolean> } }).xr.isSessionSupported('immersive-vr').catch(() => false));
  const enterXR = async () => {
    const xr = (navigator as unknown as { xr: { requestSession: (m: string, o: object) => Promise<XRSession> } }).xr;
    const session = await xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] });
    renderer.xr.enabled = true;
    renderer.xr.setReferenceSpaceType('local');
    await renderer.xr.setSession(session);
    reticle.visible = gazeFill.visible = xrMarkers.visible = true;
    buildMarkers();
    session.addEventListener('end', () => { renderer.xr.enabled = false; reticle.visible = gazeFill.visible = xrMarkers.visible = false; resize(); });
    // gâchette de la manette : aller vers le point visé
    const ctrl = renderer.xr.getController(0);
    scene.add(ctrl);
    ctrl.addEventListener('select', () => {
      const f = new THREE.Vector3(0, 0, -1).applyQuaternion(ctrl.quaternion);
      let bestTo: string | null = null, bestA = 12 * D2R;
      for (const m of xrMarkers.children) { const a = f.angleTo(m.getWorldPosition(new THREE.Vector3()).normalize()); if (a < bestA) { bestA = a; bestTo = m.userData.to; } }
      if (bestTo) go(bestTo);
    });
  };

  // ——— boucle ———
  let last = performance.now();
  let lastScene = '';
  renderer.setAnimationLoop(() => {
    const now = performance.now();
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!busy) applyHeld(dt);
    if (!busy && !pointers.size) {
      if (idleSpin) yaw += dt * 2.2;
      else if (Math.abs(vYaw) + Math.abs(vPitch) > 0.001) { yaw += vYaw; pitch = clamp(pitch + vPitch, -85, 85); vYaw *= 0.9; vPitch *= 0.9; }
    }
    if (gyro && !renderer.xr.isPresenting) {
      const q = gyroQuat();
      const e = new THREE.Euler().setFromQuaternion(q, 'YXZ');
      if (gyroBase === null) gyroBase = yaw + e.y / D2R;
      camera.quaternion.copy(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -(gyroBase) * D2R).multiply(q));
      const e2 = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
      yaw = -e2.y / D2R; pitch = e2.x / D2R;
    } else {
      camera.rotation.set(pitch * D2R, -yaw * D2R, 0);
    }
    camera.fov = fov;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    uniforms.split.value = compare && !stereo && !renderer.xr.isPresenting ? splitX * canvas.clientWidth * renderer.getPixelRatio() : -1;
    if (stereo || renderer.xr.isPresenting) gazeCheck(dt);
    if (renderer.xr.isPresenting) { if (lastScene !== cur.id) { buildMarkers(); lastScene = cur.id; } renderer.render(scene, camera); }
    else if (stereo) { if (lastScene !== cur.id) { buildMarkers(); lastScene = cur.id; } stereo.render(scene, camera); }
    else renderer.render(scene, camera);
    placeHots();
    opts.onView?.(yaw, fov);
  });

  start().catch((e) => console.error(e));

  return {
    go: (id) => go(id),
    setLight: (t) => { uniforms.light.value = clamp(t, 0, 1); },
    setCompare: (on) => { compare = on; idleSpin = false; },
    hold: (dir, on) => { if (on) { held.add(dir); idleSpin = false; vYaw = vPitch = 0; } else held.delete(dir); },
    setCompareStyle: (s) => { uniforms.styleL.value = s; },
    setSplit: (x) => { splitX = clamp(x, 0.04, 0.96); },
    toggleGyro,
    enterCardboard,
    exitCardboard,
    xrSupported,
    enterXR,
    current: () => cur,
    view: () => ({ yaw, pitch, fov }),
  };
}
