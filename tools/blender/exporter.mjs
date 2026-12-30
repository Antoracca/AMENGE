// Convertit les rendus PNG en WebP légers pour le site.
// Usage : node tools/blender/exporter.mjs <dossier des rendus> [suffixe, 100 par défaut]
import sharp from 'sharp';
import { existsSync, mkdirSync, statSync } from 'node:fs';
const [, , dir, suf = '100'] = process.argv;
const jobs = ['ecouter', 'concevoir', 'calculer', 'autoriser', 'construire', 'livrer'].flatMap((k) => [720, 1280].map((w) => [k, `methode/${k}-${w}`, w]));
jobs.push(['equipe', 'equipe/casques-1200', 1200], ['equipe', 'equipe/casques-2400', 2400], ['equipe-mobile', 'equipe/casques-mobile', 1080]);
for (const d of ['methode', 'equipe']) mkdirSync(`public/img/${d}`, { recursive: true });
for (const [k, out, w] of jobs) {
  const src = `${dir}/${k}-${suf}.png`;
  if (!existsSync(src)) { console.log('absent :', src); continue; }
  await sharp(src).resize(w).webp({ quality: 80, effort: 6, smartSubsample: true }).toFile(`public/img/${out}.webp`);
  console.log(out, Math.round(statSync(`public/img/${out}.webp`).size / 1024), 'Ko');
}
