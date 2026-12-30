// Moteur d'estimation partagé (simulateur 3D, devis, assistant IA).
// Ratios INDICATIFS pour Abidjan — à calibrer avec les prix réels du cabinet.

export type Standing = 'eco' | 'standard' | 'haut' | 'luxe';

export const STANDING: Record<Standing, { label: string; m2: number; desc: string }> = {
  eco: { label: 'Économique', m2: 185_000, desc: 'Finitions simples, carrelage standard, menuiseries bois/alu basiques.' },
  standard: { label: 'Standard', m2: 265_000, desc: 'Bon niveau : alu, faux plafonds, carrelage 60×60, sanitaires de qualité.' },
  haut: { label: 'Haut standing', m2: 375_000, desc: 'Grandes baies, marbre/grès cérame, domotique, climatisation gainable.' },
  luxe: { label: 'Prestige', m2: 520_000, desc: 'Matériaux nobles, sur-mesure, piscine à débordement, home cinéma.' },
};

export const CITY_FACTOR: Record<string, number> = {
  'Abidjan — Cocody': 1.06,
  'Abidjan — Riviera / Bingerville': 1.03,
  'Abidjan — Marcory / Zone 4': 1.05,
  'Abidjan — Yopougon / Abobo': 0.97,
  'Grand-Bassam / Assinie': 1.08,
  'Yamoussoukro': 0.95,
  'Bouaké': 0.94,
  'San-Pédro': 0.98,
  'Autre ville': 1.0,
};

export type EstimateInput = {
  surface: number;
  floors: number; // 1 = plain-pied
  standing: Standing;
  city?: string;
  pool?: boolean;
  solar?: boolean;
  basement?: boolean;
  roof?: 'terrasse' | 'deux-pans' | 'quatre-pans';
  fence?: boolean;
  typeFactor?: number; // typologie : mitoyenneté, collectif… (1 = maison individuelle)
  lift?: boolean; // immeuble à partir de R+4
  units?: number; // nombre de logements
};

/** Part du coût d'une construction neuve selon la nature du projet (devis, lanceur de l'accueil). */
export const PROJECT_FACTOR: Record<string, number> = { neuf: 1, renovation: 0.55, extension: 0.9, plans: 0.08 };

export const LOTS = [
  { k: 'Études & honoraires', p: 0.08 },
  { k: 'Terrassement & fondations', p: 0.12 },
  { k: 'Structure béton armé', p: 0.22 },
  { k: 'Maçonnerie & enduits', p: 0.11 },
  { k: 'Toiture & étanchéité', p: 0.08 },
  { k: 'Menuiseries', p: 0.1 },
  { k: 'Électricité & plomberie', p: 0.12 },
  { k: 'Revêtements & peinture', p: 0.13 },
  { k: 'Divers & aléas', p: 0.04 },
];

export function estimate(i: EstimateInput) {
  const base = STANDING[i.standing].m2;
  const city = CITY_FACTOR[i.city ?? 'Autre ville'] ?? 1;
  const floorFactor = i.floors >= 3 ? 1.07 : i.floors === 2 ? 1.03 : 1;
  const roofFactor = i.roof === 'quatre-pans' ? 1.03 : i.roof === 'deux-pans' ? 1.015 : 1;
  let total = i.surface * base * city * floorFactor * roofFactor * (i.typeFactor ?? 1);
  const extras: { k: string; v: number }[] = [];
  if (i.pool) extras.push({ k: 'Piscine (8×4 m)', v: i.standing === 'luxe' ? 32_000_000 : 18_000_000 });
  if (i.solar) extras.push({ k: 'Solaire 6 kWc + stockage', v: 9_500_000 });
  if (i.basement) extras.push({ k: 'Sous-sol / cuvelage', v: Math.round(i.surface * 0.35 * 210_000) });
  if (i.fence) extras.push({ k: 'Clôture & portail', v: 6_500_000 });
  if (i.lift) extras.push({ k: 'Ascenseur', v: 28_000_000 });
  const extrasTotal = extras.reduce((a, b) => a + b.v, 0);
  total += extrasTotal;
  const low = Math.round((total * 0.92) / 100_000) * 100_000;
  const high = Math.round((total * 1.1) / 100_000) * 100_000;
  const months = Math.max(5, Math.round(4 + i.surface / 55 + (i.floors - 1) * 1.5 + (i.pool ? 0.5 : 0)));
  const lots = LOTS.map((l) => ({ k: l.k, v: Math.round((total - extrasTotal) * l.p) }));
  return { total: Math.round(total), low, high, months, lots, extras, perM2: Math.round(total / i.surface) };
}

export const fcfa = (n: number) => new Intl.NumberFormat('fr-FR').format(Math.round(n)).replace(/ | /g, ' ') + ' FCFA';
export const mfcfa = (n: number) => {
  if (n >= 1_000_000_000) return (n / 1_000_000_000).toLocaleString('fr-FR', { maximumFractionDigits: 2 }) + ' Md FCFA';
  return (n / 1_000_000).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' M FCFA';
};
