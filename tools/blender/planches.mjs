// Feuilles posées sur le bureau dans les rendus : plan, façade, carnet, dossier.
// Usage : node tools/blender/planches.mjs <dossier de sortie>
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
const out = process.argv[2]; mkdirSync(out, { recursive: true });
const ink = '#1c2a40';
const svg = (w, h, bg, body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="100%" height="100%" fill="${bg}"/>${body}</svg>`);
const L = (x1, y1, x2, y2, w = 2, c = ink, d = '') => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" fill="none" ${d && `stroke-dasharray="${d}"`}/>`;
const R = (x, y, w, h, s = 2, f = 'none') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" stroke="${ink}" stroke-width="${s}" fill="${f}"/>`;
const T = (x, y, t, s = 26, a = 'middle', f = 'Arial') => `<text x="${x}" y="${y}" font-family="${f}" font-size="${s}" fill="${ink}" text-anchor="${a}">${t}</text>`;
const door = (x, y, r, a, b) => `<path d="M${x} ${y}l${a * r} 0A${r} ${r} 0 0 ${a * b > 0 ? 1 : 0} ${x} ${y + b * r}z" stroke="${ink}" stroke-width="2" fill="#fff"/>`;
const frame = (w, h, title) => R(40, 40, w - 80, h - 80, 4) + R(w - 560, h - 220, 520, 180, 3) + T(w - 300, h - 150, 'AM ENGINEERING', 36) + T(w - 300, h - 95, title, 28);

// Plan du rez-de-chaussée : 100 px = 1 m, villa de 14 x 9 m
{
  const W = 2400, H = 1700, x = 420, y = 330, m = 110; let b = frame(W, H, 'Plan du rez-de-chaussée');
  const wall = (a, c, w, h) => `<rect x="${x + a * m}" y="${y + c * m}" width="${w * m}" height="${h * m}" fill="${ink}"/>`;
  const e = 0.2;
  b += wall(0, 0, 14, e) + wall(0, 9 - e, 14, e) + wall(0, 0, e, 9) + wall(14 - e, 0, e, 9);
  b += wall(5, 0, .14, 3.6) + wall(9, 0, .14, 9) + wall(0, 3.6, 3.6, .14) + wall(4.6, 3.6, 3, .14) + wall(9, 4.4, 5, .14) + wall(11.6, 0, .14, 4.4);
  const gap = (a, c, w, h) => `<rect x="${x + a * m - 1}" y="${y + c * m - 1}" width="${w * m + 2}" height="${h * m + 2}" fill="#fff" stroke="${ink}" stroke-width="2"/>`;
  b += gap(.8, 9 - e, 3.6, e) + gap(5.2, 9 - e, 1.1, e) + gap(10, 9 - e, 2.8, e) + gap(1.4, 0, 2, e) + gap(6, 0, 1.6, e) + gap(12.2, 0, 1.2, e) + gap(14 - e, 5.6, e, 2) + gap(0, 5, e, 2.4);
  b += door(x + 5.2 * m, y + (9 - e) * m, 1.05 * m, 1, -1) + door(x + 9 * m, y + 5 * m, .9 * m, -1, 1);
  b += R(x + 1 * m, y + 6.2 * m, 2.6 * m, .9 * m) + R(x + 1.6 * m, y + 4.9 * m, 1.3 * m, .7 * m) + R(x + 6.2 * m, y + 5.4 * m, 1.8 * m, 1 * m);
  for (let i = 0; i < 4; i++) b += R(x + (6.3 + i * .45) * m, y + 4.95 * m, .32 * m, .32 * m) + R(x + (6.3 + i * .45) * m, y + 6.5 * m, .32 * m, .32 * m);
  b += R(x + 10 * m, y + 5.2 * m, 2 * m, 1.9 * m) + R(x + .4 * m, y + .4 * m, 4.2 * m, .65 * m) + R(x + 9.4 * m, y + .4 * m, 1.7 * m, .8 * m);
  for (let i = 0; i < 12; i++) b += L(x + (5.6 + i * .27) * m, y + 2.3 * m, x + (5.6 + i * .27) * m, y + 3.5 * m);
  b += T(x + 2.4 * m, y + 8 * m, 'Séjour', 34) + T(x + 7.2 * m, y + 7.6 * m, 'Repas', 34) + T(x + 11.5 * m, y + 8 * m, 'Chambre', 34) + T(x + 2.4 * m, y + 2.4 * m, 'Cuisine', 34) + T(x + 12.8 * m, y + 2.6 * m, 'Bain', 30);
  for (const [k, t] of [[0, 'A'], [4.5, 'B'], [9, 'C'], [14, 'D']]) b += L(x + k * m, y - 130, x + k * m, y + 10 * m, 1.5, '#a33', '26 10 5 10') + `<circle cx="${x + k * m}" cy="${y - 160}" r="30" fill="#fff" stroke="#a33" stroke-width="3"/>` + T(x + k * m, y - 148, t, 34);
  b += L(x, y - 70, x + 14 * m, y - 70); for (const k of [0, 4.5, 9, 14]) b += L(x + k * m - 10, y - 60, x + k * m + 10, y - 80, 4);
  b += T(x + 2.25 * m, y - 80, '4,50') + T(x + 6.75 * m, y - 80, '4,50') + T(x + 11.5 * m, y - 80, '5,00');
  b += L(x - 80, y, x - 80, y + 9 * m) + `<g transform="translate(${x - 95} ${y + 4.5 * m}) rotate(-90)">${T(0, 0, '9,00')}</g>`;
  await sharp(svg(W, H, '#fbfaf6', b)).png().toFile(join(out, 'plan.png'));
}
// Façade
{
  const W = 2400, H = 1700, x = 420, g = 1150, m = 110; let b = frame(W, H, 'Façade principale');
  const r = (a, c, w, h, s = 3, f = '#fff') => R(x + a * m, g - (c + h) * m, w * m, h * m, s, f);
  b += L(150, g, W - 150, g, 7) + r(0, 0, 14, 3.2) + r(-.4, 3.2, 14.8, .3) + r(0, 3.5, 9, 3) + r(-.6, 6.5, 10.2, .3) + r(9, 3.5, 5, 1, 2);
  for (const [a, c, w, h, n] of [[.8, 0, 3.6, 2.5, 3], [10, .9, 2.8, 1.6, 2], [.8, 3.6, 3, 2.4, 2], [6.6, 4.4, 1.8, 1.5, 1]]) { b += r(a, c, w, h); for (let i = 1; i < n; i++) b += L(x + (a + i * w / n) * m, g - c * m, x + (a + i * w / n) * m, g - (c + h) * m); }
  b += r(5.2, 0, 1.1, 2.4); for (let i = 0; i < 16; i++) b += L(x + (4.4 + i * .12) * m, g - 3.6 * m, x + (4.4 + i * .12) * m, g - 6.4 * m, 2);
  for (const [z, t] of [[0, '± 0,00'], [3.5, '+ 3,50'], [6.8, '+ 6,80']]) b += L(x + 14.6 * m, g - z * m, x + 16 * m, g - z * m) + T(x + 15.4 * m, g - z * m - 12, t, 28);
  await sharp(svg(W, H, '#fbfaf6', b)).png().toFile(join(out, 'facade.png'));
}
// Carnet : croquis et notes à la main
{
  const W = 1200, H = 1700; let b = ''; const pen = '#22304a';
  for (let i = 0; i < 60; i++) for (let j = 0; j < 42; j++) b += `<circle cx="${30 + j * 28}" cy="${30 + i * 28}" r="1.7" fill="#b9b5aa"/>`;
  const j = (n) => (Math.sin(n * 12.9898) * 43758.5453 % 1) * 5;
  let n = 1; const S = (x1, y1, x2, y2, w = 4) => { let p = ''; for (let k = 0; k < 2; k++) { n++; p += `<path d="M${x1 + j(n)} ${y1 + j(n + 7)}Q${(x1 + x2) / 2 + j(n + 3) * 1.6} ${(y1 + y2) / 2 + j(n + 5) * 1.6} ${x2 + j(n + 9)} ${y2 + j(n + 11)}" stroke="${pen}" stroke-width="${w * (k ? .5 : 1)}" fill="none" stroke-linecap="round"/>`; } return p; };
  const B = (x, y, w, h, s = 4) => S(x, y, x + w, y, s) + S(x + w, y, x + w, y + h, s) + S(x + w, y + h, x, y + h, s) + S(x, y + h, x, y, s);
  b += S(80, 760, 1120, 760, 5) + B(170, 540, 820, 220) + B(170, 320, 540, 210) + S(130, 312, 760, 306, 7) + S(140, 536, 1030, 532, 6) + B(230, 590, 230, 168) + S(305, 590, 305, 758) + S(382, 590, 382, 758) + B(510, 600, 80, 158) + B(760, 600, 160, 90) + B(230, 370, 180, 150) + B(560, 380, 100, 90);
  for (let i = 0; i < 9; i++) b += S(440 + i * 12, 330, 440 + i * 12, 520, 2);
  for (let i = 0; i < 26; i++) b += S(170 + i * 21, 755, 190 + i * 21, 700, 1.4);
  b += S(1060, 760, 1050, 480, 6); for (let i = 0; i < 9; i++) { const a = Math.PI * (i / 8); b += `<path d="M1050 480Q${1050 + Math.cos(a) * 80} ${470 - Math.sin(a) * 90 - 20} ${1050 + Math.cos(a) * 130} ${500 - Math.sin(a) * 70}" stroke="${pen}" stroke-width="3.4" fill="none"/>`; }
  const N = (x, y, t, s = 62) => `<text x="${x}" y="${y}" font-family="Ink Free, Segoe Print" font-size="${s}" fill="${pen}">${t}</text>`;
  b += N(90, 180, 'Votre projet', 96) + S(90, 205, 560, 200, 5) + N(110, 930, '- la famille, les habitudes') + N(110, 1030, '- lumière du matin, vent') + N(110, 1130, '- terrasse à l’étage') + N(110, 1230, '- le terrain, l’accès') + N(110, 1330, '- budget et délais') + S(140, 1355, 560, 1350, 5);
  await sharp(svg(W, H, '#f7f3e8', b)).png().toFile(join(out, 'carnet.png'));
}
// Couverture du dossier de permis
{
  const W = 1200, H = 1700;
  await sharp(svg(W, H, '#fbfaf6', R(60, 60, W - 120, H - 120, 4) + T(W / 2, 330, 'DOSSIER DE PERMIS', 82) + T(W / 2, 440, 'DE CONSTRUIRE', 82) + L(300, 520, 900, 520, 5, '#b8862f') + T(W / 2, 620, 'Pièces écrites et graphiques', 44)
    + ['Plan de situation', 'Plan de masse', 'Plans des niveaux', 'Coupes et façades', 'Étude de structure'].map((t, i) => R(230, 800 + i * 110, 44, 44, 4) + `<path d="M238 ${822 + i * 110}l14 14 30-38" stroke="#b8862f" stroke-width="8" fill="none"/>` + T(320, 838 + i * 110, t, 46, 'start')).join('') + T(W / 2, 1540, 'AM ENGINEERING', 46))).png().toFile(join(out, 'dossier.png'));
}
