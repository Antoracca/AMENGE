// Fond de la page Réalisations en WebGL : un seul shader, sept transitions différentes,
// toutes orientées du bas vers le haut, avec des accents or (#eaab51).
// Si WebGL n’est pas disponible, PageHead garde la version CSS en lamelles.

export const FX_NAMES = ['lamelles', 'vague liquide', 'braise dorée', 'iris', 'mosaïque', 'glitch', 'poussée'];

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uFrom, uTo;
uniform vec2 uFromSize, uToSize, uRes, uMouse;
uniform float uP, uTime, uFromZoom, uToZoom;
uniform int uFx;

const vec3 GOLD = vec3(0.918, 0.671, 0.318);

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
float ease(float t) { t = clamp(t, 0.0, 1.0); return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0; }

// Cadrage « cover » + zoom lent + léger décalage souris.
vec2 cover(vec2 uv, vec2 img, float z) {
  float rs = uRes.x / uRes.y, ri = img.x / img.y;
  vec2 s = rs > ri ? vec2(1.0, ri / rs) : vec2(rs / ri, 1.0);
  uv = (uv - 0.5) / z + 0.5 + uMouse * 0.012;
  return (uv - 0.5) * s + 0.5;
}
vec3 grade(vec3 c) {
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(vec3(l), c, 0.78);
  c = (c - 0.5) * 1.1 + 0.5;
  return c * 0.5;
}
vec3 from(vec2 uv) { return grade(texture2D(uFrom, clamp(cover(uv, uFromSize, uFromZoom), 0.001, 0.999)).rgb); }
vec3 to(vec2 uv)   { return grade(texture2D(uTo,   clamp(cover(uv, uToSize,   uToZoom),   0.001, 0.999)).rgb); }
float glow(float d, float w) { return exp(-abs(d) / w); }

void main() {
  vec2 uv = vUv;
  float p = uP;
  float asp = uRes.x / uRes.y;
  vec3 col;

  if (p <= 0.0) { gl_FragColor = vec4(from(uv), 1.0); return; }
  if (p >= 1.0) { gl_FragColor = vec4(to(uv), 1.0); return; }

  if (uFx == 0) {
    // Lamelles qui montent en vague, liseré or en tête.
    float n = 10.0, c = floor(uv.x * n);
    float d = c / n * 0.32 + mod(c, 2.0) * 0.1;
    float e = ease((p - d) / 0.58);
    if (uv.y < e) col = to(vec2(uv.x, uv.y + (1.0 - e) * 0.6));
    else col = from(vec2(uv.x, uv.y - e * 0.6)) * (1.0 - e * 0.6);
    col += GOLD * glow(uv.y - e, 0.004) * step(0.001, e) * step(e, 0.999) * 1.4;
  } else if (uFx == 1) {
    // Vague liquide : front ondulant, image déformée autour du front.
    float h = p * 1.35 - 0.18 + sin(uv.x * 9.0 + uTime * 2.0) * 0.045 + sin(uv.x * 23.0 - uTime * 3.0) * 0.015;
    float d = uv.y - h;
    vec2 off = vec2(0.0, sin(d * 40.0 - uTime * 6.0) * 0.012 * glow(d, 0.12));
    col = d < 0.0 ? to(uv + off) : from(uv + off);
    col += GOLD * glow(d, 0.008) * 0.9;
    col += vec3(1.0) * glow(d, 0.0025) * 0.35;
  } else if (uFx == 2) {
    // Braise dorée : la photo brûle du bas vers le haut.
    float n = fbm(uv * vec2(asp, 1.0) * 3.5 + uTime * 0.15);
    float f = uv.y * 0.72 + n * 0.28;
    float t = p * 1.25 - 0.12;
    float d = t - f;
    col = d > 0.0 ? to(uv) : from(uv);
    float ember = smoothstep(0.06, 0.0, abs(d));
    col = mix(col, GOLD * 1.6 + vec3(0.25, 0.05, 0.0) * fbm(uv * 30.0 + uTime), ember * 0.85);
    col += vec3(1.0, 0.85, 0.55) * smoothstep(0.012, 0.0, abs(d)) * 0.8;
  } else if (uFx == 3) {
    // Iris : un cercle s’ouvre depuis le bas, cerclé d’or.
    vec2 q = (uv - vec2(0.5, -0.05)) * vec2(asp, 1.0);
    float r = length(q), R = ease(p) * (asp * 0.7 + 1.2);
    vec2 zoomed = vec2(0.5, -0.05) + (uv - vec2(0.5, -0.05)) * (0.85 + 0.15 * ease(p));
    col = r < R ? to(zoomed) : from(uv) * (1.0 - p * 0.5);
    col += GOLD * glow(r - R, 0.006) * 1.3;
    col += GOLD * glow(r - R * 0.92, 0.003) * 0.4;
  } else if (uFx == 4) {
    // Mosaïque : des carreaux grandissent du bas vers le haut.
    vec2 g = vec2(16.0, 16.0 / asp);
    vec2 cell = floor(uv * g), f = fract(uv * g);
    float d = cell.y / g.y * 0.5 + hash(cell) * 0.3;
    float e = ease((p - d) / 0.2);
    vec2 m = abs(f - 0.5);
    float inside = step(max(m.x, m.y), e * 0.5 + 0.001);
    col = inside > 0.5 ? to(uv) : from(uv) * (1.0 - p * 0.3);
    float edge = step(max(m.x, m.y), e * 0.5 + 0.02) - inside;
    col = mix(col, GOLD, edge * step(e, 0.98) * 0.9);
  } else if (uFx == 5) {
    // Glitch : bandes horizontales qui basculent, couleurs décalées.
    float band = floor(uv.y * 26.0 + hash(vec2(floor(uTime * 12.0), 0.0)) * 2.0);
    float d = (band / 26.0) * 0.6 + hash(vec2(band, 3.0)) * 0.25;
    float e = step(d, p * 1.15 - 0.05);
    float shake = (hash(vec2(band, floor(uTime * 30.0))) - 0.5) * 0.08 * sin(p * 3.14159);
    vec2 u2 = uv + vec2(shake, 0.0);
    float ca = 0.012 * sin(p * 3.14159);
    if (e > 0.5) col = vec3(to(u2 + vec2(ca, 0.0)).r, to(u2).g, to(u2 - vec2(ca, 0.0)).b);
    else col = vec3(from(u2 - vec2(ca, 0.0)).r, from(u2).g, from(u2 + vec2(ca, 0.0)).b);
    col += GOLD * step(0.985, hash(vec2(band, floor(uTime * 20.0)))) * sin(p * 3.14159) * 0.6;
  } else {
    // Poussée : la nouvelle photo pousse l’ancienne vers le haut, avec flou de mouvement.
    float e = ease(p);
    float blur = sin(p * 3.14159) * 0.04;
    vec3 acc = vec3(0.0);
    for (int i = 0; i < 6; i++) {
      float o = (float(i) / 5.0 - 0.5) * blur;
      float y = uv.y + o;
      acc += y < e ? to(vec2(uv.x, y + 1.0 - e)) : from(vec2(uv.x, y - e)) * (1.0 - e * 0.5);
    }
    col = acc / 6.0;
    col += GOLD * glow(uv.y - e, 0.006) * step(0.001, e) * 1.1;
  }
  gl_FragColor = vec4(col, 1.0);
}`;

type Tex = { tex: WebGLTexture; w: number; h: number };

export function createSlidesGL(canvas: HTMLCanvasElement, srcs: string[]) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;

  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
    return s;
  };
  const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const U = (n: string) => gl.getUniformLocation(prog, n);
  const u = {
    from: U('uFrom'), to: U('uTo'), fromSize: U('uFromSize'), toSize: U('uToSize'), res: U('uRes'), mouse: U('uMouse'),
    p: U('uP'), time: U('uTime'), fromZoom: U('uFromZoom'), toZoom: U('uToZoom'), fx: U('uFx'),
  };
  gl.uniform1i(u.from, 0);
  gl.uniform1i(u.to, 1);

  const texs = new Map<number, Promise<Tex>>();
  const load = (i: number) => {
    if (!texs.has(i)) texs.set(i, new Promise<Tex>((res, rej) => {
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => {
        const tex = gl.createTexture()!;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        res({ tex, w: im.naturalWidth, h: im.naturalHeight });
      };
      im.onerror = rej;
      im.src = srcs[i];
    }));
    return texs.get(i)!;
  };

  // État affiché
  let A: Tex | null = null, B: Tex | null = null;
  let p = 0, fx = 0, shownAt = performance.now(), prevAt = performance.now();
  let mx = 0, my = 0, tmx = 0, tmy = 0;
  const t0 = performance.now();

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  const draw = (now: number) => {
    if (!A) return;
    resize();
    mx += (tmx - mx) * 0.06; my += (tmy - my) * 0.06;
    const kb = (since: number) => 1.04 + Math.min(since / 9000, 1) * 0.08; // zoom lent
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.tex);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, (B ?? A).tex);
    gl.uniform2f(u.fromSize, A.w, A.h);
    gl.uniform2f(u.toSize, (B ?? A).w, (B ?? A).h);
    gl.uniform2f(u.res, canvas.width, canvas.height);
    gl.uniform2f(u.mouse, mx, my);
    gl.uniform1f(u.p, B ? p : 0);
    gl.uniform1f(u.time, (now - t0) / 1000);
    gl.uniform1f(u.fromZoom, kb(now - (B ? prevAt : shownAt)));
    gl.uniform1f(u.toZoom, kb(now - shownAt));
    gl.uniform1i(u.fx, fx);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  let raf = 0, running = false;
  const loop = (now: number) => { draw(now); raf = running ? requestAnimationFrame(loop) : 0; };

  return {
    load,
    async show(i: number) { A = await load(i); shownAt = prevAt = performance.now(); },
    /** Lance la transition vers la photo i avec l’effet k ; se résout à la fin. */
    async transition(i: number, k: number, dur: number) {
      const next = await load(i);
      B = next; fx = k % FX_NAMES.length; p = 0;
      prevAt = shownAt; shownAt = performance.now();
      const start = performance.now();
      await new Promise<void>((done) => {
        const step = () => {
          p = Math.min(1, (performance.now() - start) / dur);
          if (p < 1) requestAnimationFrame(step); else done();
        };
        requestAnimationFrame(step);
      });
      A = next; B = null; p = 0;
    },
    /** Fige une transition (contrôle visuel) : effet k à l’avancement q, vers la photo i. */
    async freeze(i: number, k: number, q: number) {
      B = await load(i); fx = k; p = q; this.stop(); draw(performance.now());
    },
    mouse(x: number, y: number) { tmx = x; tmy = y; },
    start() { if (!running) { running = true; raf = requestAnimationFrame(loop); } },
    stop() { running = false; cancelAnimationFrame(raf); raf = 0; },
  };
}
