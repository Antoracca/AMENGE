// Carte interactive de la Côte d'Ivoire (composant CiMap.astro).
// - trame de points sur canvas : elle se dévoile depuis Abidjan, puis une onde en part régulièrement,
//   et les points s'allument sous le pointeur ;
// - villes : survol, clic, clavier (Entrée / Espace) ou puces → fiche ville (distance, cap, coordonnées),
//   liaison en arc mise en avant avec un point lumineux qui la parcourt depuis Abidjan ;
// - visite automatique des villes tant que le visiteur n'a pas touché la carte ;
// - coordonnées en direct sous la souris (pas de curseur en croix : préférence du client), légère inclinaison 3D.

type City = { id: string; name: string; region: string; role: string; x: number; y: number; km: number; cap: number; dir: string; coord: string; tier: number };

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

document.querySelectorAll<HTMLElement>('[data-cim]').forEach((root) => {
  const W = +root.dataset.w!, H = +root.dataset.h!;
  const K = +root.dataset.k!, C = +root.dataset.c!, LON0 = +root.dataset.lon0!, LAT1 = +root.dataset.lat1!;
  const cities: City[] = JSON.parse(root.dataset.cities!);
  const byId = new Map(cities.map((c) => [c.id, c]));
  const hq = cities[0];
  const raw = root.dataset.dots!.split(';');
  const N = raw.length;
  const dx = new Float32Array(N), dy = new Float32Array(N), dA = new Float32Array(N), base = new Float32Array(N);
  raw.forEach((s, i) => {
    const [x, y] = s.split(',');
    dx[i] = +x; dy[i] = +y;
    dA[i] = Math.hypot(dx[i] - hq.x, dy[i] - hq.y);
    base[i] = 0.12 + 0.22 * Math.exp(-dA[i] / 230);
  });
  root.removeAttribute('data-dots');

  const stage = root.querySelector<HTMLElement>('[data-cim-stage]')!;
  const tilt = root.querySelector<HTMLElement>('[data-cim-tilt]')!;
  const canvas = root.querySelector<HTMLCanvasElement>('[data-cim-dots]')!;
  const ctx = canvas.getContext('2d')!;
  const svgs = root.querySelectorAll<SVGSVGElement>('.cim-svg');
  const front = root.querySelector<SVGSVGElement>('.cim-front')!;
  const runner = root.querySelector<SVGCircleElement>('[data-cim-runner]')!;
  const live = root.querySelector<HTMLElement>('[data-cim-live]')!;
  const info = root.querySelector<HTMLElement>('[data-cim-info]')!;
  const field = (k: string) => info.querySelector<HTMLElement>(`[data-f="${k}"]`)!;
  const chips = root.querySelectorAll<HTMLButtonElement>('[data-pick]');
  const nodes = new Map<string, SVGGElement>();
  front.querySelectorAll<SVGGElement>('[data-city]').forEach((g) => nodes.set(g.dataset.city!, g));
  const arcs = new Map<string, SVGPathElement>();
  front.querySelectorAll<SVGPathElement>('[data-arc]').forEach((p) => arcs.set(p.dataset.arc!, p));

  // ---------- Taille : canvas net, textes SVG à taille constante à l'écran ----------
  let scale = 1, dpr = 1;
  const resize = () => {
    const w = tilt.clientWidth, h = tilt.clientHeight;
    if (!w) return;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    scale = w / W;
    const s = Math.min(2.2, Math.max(1, 1 / scale)).toFixed(3);
    svgs.forEach((el) => el.style.setProperty('--s', s));
    draw(performance.now());
  };

  // ---------- Trame de points ----------
  let t0 = 0;               // début du dévoilement
  let px = -999, py = -999; // pointeur, en unités carte
  let sel: City = hq;
  const BUCKETS = 10;
  const paths: Path2D[] = [];
  function draw(now: number) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!t0) return;
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
    const t = (now - t0) / 1000;
    const reveal = reduce ? 1e9 : t * 620;              // rayon dévoilé
    const wave = reduce ? -1e9 : ((t - 1.2) * 260) % 1500; // onde qui part d'Abidjan
    for (let b = 0; b < BUCKETS; b++) paths[b] = new Path2D();
    const big: number[] = [];
    for (let i = 0; i < N; i++) {
      const d = dA[i];
      if (d > reveal) continue;
      let a = base[i];
      const edge = reveal - d;
      if (edge < 70) a += (1 - edge / 70) * 0.5;        // front du dévoilement
      if (t > 1.2) { const w = (d - wave) / 34; a += Math.exp(-w * w) * 0.14; }
      if (px > -999) { const q = Math.hypot(dx[i] - px, dy[i] - py); if (q < 140) { const g = Math.exp(-((q / 62) ** 2)); a += g * 0.45; if (g > 0.5) big.push(i); } }
      if (sel !== hq) { const q = Math.hypot(dx[i] - sel.x, dy[i] - sel.y); if (q < 120) a += Math.exp(-((q / 52) ** 2)) * 0.35; }
      const b = Math.min(BUCKETS - 1, Math.floor(Math.min(a, 1) * BUCKETS));
      paths[b].rect(dx[i] - 1.4, dy[i] - 1.4, 2.8, 2.8);
    }
    for (let b = 0; b < BUCKETS; b++) {
      ctx.fillStyle = `rgba(70,68,64,${((b + 0.5) / BUCKETS * 0.7).toFixed(3)})`;
      ctx.fill(paths[b]);
    }
    if (big.length) {
      ctx.fillStyle = 'rgba(201,145,63,.75)';
      const p = new Path2D();
      big.forEach((i) => p.rect(dx[i] - 2.3, dy[i] - 2.3, 4.6, 4.6));
      ctx.fill(p);
    }
  }

  // ---------- Sélection d'une ville ----------
  let runStart = 0;
  const select = (id: string, user = false) => {
    const c = byId.get(id);
    if (!c) return;
    if (user) stopTour();
    if (c === sel && info.dataset.ready) return;
    sel = c;
    info.dataset.ready = '1';
    root.classList.toggle('has-sel', c !== hq);
    nodes.forEach((g, k) => g.classList.toggle('on', k === id));
    arcs.forEach((p, k) => p.classList.toggle('on', k === id));
    chips.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pick === id)));
    field('region').textContent = c.region;
    field('name').textContent = c.name;
    field('role').textContent = c.role;
    field('km').textContent = c === hq ? 'Point de départ' : `≈ ${c.km} km à vol d'oiseau`;
    field('cap').textContent = c === hq ? '—' : `${c.dir} · ${String(c.cap).padStart(3, '0')}°`;
    field('coord').textContent = c.coord;
    info.classList.remove('swap'); void info.offsetWidth; info.classList.add('swap');
    runStart = performance.now();
    runner.classList.toggle('on', c !== hq && !reduce);
    if (reduce) draw(performance.now());
  };

  // ---------- Visite automatique ----------
  const tourIds = cities.filter((c) => c.tier < 2).map((c) => c.id).slice(1).concat(['abidjan']);
  let tourTimer = 0, tourIdx = 0, touring = !reduce;
  function stopTour() { touring = false; clearInterval(tourTimer); }
  const startTour = () => {
    if (!touring || tourTimer) return;
    tourTimer = window.setInterval(() => { if (!hovering) select(tourIds[tourIdx++ % tourIds.length]); }, 3600);
  };

  // ---------- Interactions ----------
  nodes.forEach((g, id) => {
    g.addEventListener('click', () => select(id, true));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(id, true); } });
    if (fine) g.addEventListener('pointerenter', () => select(id, true));
  });
  chips.forEach((b) => b.addEventListener('click', () => select(b.dataset.pick!, true)));

  const toMap = (e: PointerEvent) => {
    const r = stage.getBoundingClientRect();
    return [(e.clientX - r.left - tilt.offsetLeft) / scale, (e.clientY - r.top - tilt.offsetTop) / scale];
  };
  const dms = (v: number, p: string, n: string) => {
    const a = Math.abs(v), d = Math.floor(a), m = Math.floor((a - d) * 60), s = Math.round(((a - d) * 60 - m) * 60) % 60;
    return `${d}°${String(m).padStart(2, '0')}′${String(s).padStart(2, '0')}″ ${v >= 0 ? p : n}`;
  };
  let hovering = false;
  if (fine) {
    stage.addEventListener('pointermove', (e) => {
      const [x, y] = toMap(e);
      px = x; py = y; hovering = true;
      root.classList.add('hover');
      const lon = x / (C * K) + LON0, lat = LAT1 - y / K;
      live.textContent = `${dms(lat, 'N', 'S')} · ${dms(lon, 'E', 'O')}`;
      if (!reduce) {
        tilt.style.setProperty('--rx', `${((0.5 - y / H) * 5).toFixed(2)}deg`);
        tilt.style.setProperty('--ry', `${((x / W - 0.5) * 6).toFixed(2)}deg`);
      } else draw(performance.now());
    });
    stage.addEventListener('pointerleave', () => {
      px = py = -999; hovering = false;
      root.classList.remove('hover');
      tilt.style.setProperty('--rx', '0deg'); tilt.style.setProperty('--ry', '0deg');
      if (reduce) draw(performance.now());
    });
  }

  // ---------- Boucle d'animation (seulement quand la carte est à l'écran) ----------
  let raf = 0, visible = false;
  const loop = (now: number) => {
    draw(now);
    const arc = arcs.get(sel.id);
    if (arc && sel !== hq) {
      const L = arc.getTotalLength();
      const k = ((now - runStart) / 1600) % 1;
      const e = 1 - Math.pow(1 - k, 3);
      const p = arc.getPointAtLength(e * L);
      runner.setAttribute('cx', p.x.toFixed(1)); runner.setAttribute('cy', p.y.toFixed(1));
      runner.style.opacity = k > 0.85 ? String((1 - k) / 0.15) : '';
    }
    raf = visible ? requestAnimationFrame(loop) : 0;
  };

  new ResizeObserver(resize).observe(tilt);
  new IntersectionObserver((entries) => entries.forEach((en) => {
    visible = en.isIntersecting;
    if (visible) {
      if (!t0) { t0 = performance.now(); root.classList.add('in'); select('abidjan'); setTimeout(startTour, 3200); }
      if (reduce) draw(performance.now());
      else if (!raf) raf = requestAnimationFrame(loop);
    }
  }), { threshold: 0.2 }).observe(root);
});
