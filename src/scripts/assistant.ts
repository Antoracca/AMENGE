// ============================================================================
// AMI — Assistant AM+ : moteur conversationnel local (aucune clé requise).
// Si PUBLIC_AI_ENDPOINT est défini (ex. une fonction serverless qui appelle
// l'API Claude), les questions hors base de connaissance y sont envoyées.
// ============================================================================
import { estimate, mfcfa, STANDING, type Standing } from './estimate';

export const WELCOME = `<p>Bonjour 👋 Je suis <strong>AMI</strong>, l'assistant d'AM+Engineering.</p>
<p>Décrivez-moi votre projet en une phrase — par exemple <em>« villa R+1, 4 chambres, haut standing à Cocody avec piscine »</em> — et je vous donne une estimation, un délai et les étapes.</p>`;

export const QUICK = ['Estimer ma villa', 'Permis de construire', 'Je vis à l’étranger', 'Délais de construction', 'Prendre rendez-vous', 'Fissures dans mon mur'];

type R = { html: string; quick?: string[] };

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, ' ');
const has = (t: string, ...k: string[]) => k.some((w) => t.includes(w));

const CTA = (...links: [string, string][]) => `<div class="cta-row">${links.map(([h, l]) => `<a href="${h}">${l}</a>`).join('')}</div>`;

function parseProject(t: string) {
  const out: { surface?: number; rooms?: number; floors?: number; standing?: Standing; city?: string; pool?: boolean; solar?: boolean } = {};
  const s = t.match(/(\d{2,4})\s*(m2|m²|metres? carres?|mètres|m\b)/);
  if (s) out.surface = +s[1];
  const r = t.match(/(\d{1,2})\s*(chambres?|ch\b|pieces?)/);
  if (r) out.rooms = +r[1];
  const rp = t.match(/r\s*\+\s*(\d)/);
  if (rp) out.floors = +rp[1] + 1;
  else if (has(t, 'duplex', 'etage')) out.floors = 2;
  else if (has(t, 'triplex')) out.floors = 3;
  else if (has(t, 'plain pied', 'plain-pied', 'plainpied', 'rez de chaussee')) out.floors = 1;
  if (has(t, 'luxe', 'prestige', 'exception')) out.standing = 'luxe';
  else if (has(t, 'haut standing', 'standing', 'moderne', 'contemporain')) out.standing = 'haut';
  else if (has(t, 'econom', 'simple', 'petit budget', 'basique', 'social')) out.standing = 'eco';
  const cities: [string[], string][] = [
    [['cocody', 'angre', 'deux plateaux', '2 plateaux', 'riviera golf'], 'Abidjan — Cocody'],
    [['riviera', 'bingerville', 'faya'], 'Abidjan — Riviera / Bingerville'],
    [['marcory', 'zone 4', 'koumassi', 'treichville'], 'Abidjan — Marcory / Zone 4'],
    [['yopougon', 'abobo', 'anyama', 'songon'], 'Abidjan — Yopougon / Abobo'],
    [['bassam', 'assinie'], 'Grand-Bassam / Assinie'],
    [['yamoussoukro', 'yakro'], 'Yamoussoukro'],
    [['bouake'], 'Bouaké'],
    [['san pedro', 'san-pedro'], 'San-Pédro'],
  ];
  for (const [k, v] of cities) if (has(t, ...k)) { out.city = v; break; }
  if (has(t, 'piscine')) out.pool = true;
  if (has(t, 'solaire', 'panneau')) out.solar = true;
  return out;
}

function estimateReply(t: string): R | null {
  const p = parseProject(t);
  const wants = has(t, 'prix', 'cout', 'combien', 'budget', 'estim', 'tarif', 'devis', 'construire', 'villa', 'maison', 'duplex');
  if (!(p.surface || p.rooms) || !wants) return null;
  const floors = p.floors ?? (p.rooms && p.rooms >= 4 ? 2 : 1);
  const surface = p.surface ?? Math.round((p.rooms! * 38 + 70) / 10) * 10;
  const standing = p.standing ?? 'standard';
  const e = estimate({ surface, floors, standing, city: p.city, pool: p.pool, solar: p.solar });
  const params = new URLSearchParams({ s: String(surface), f: String(floors), st: standing, ...(p.pool ? { pool: '1' } : {}) });
  return {
    html: `<p>Voici une première estimation pour votre projet :</p>
<ul>
<li><strong>${surface} m²</strong>${p.surface ? '' : ' (déduits de ' + p.rooms + ' chambres)'} · ${floors === 1 ? 'plain-pied' : 'R+' + (floors - 1)}</li>
<li>Standing : <strong>${STANDING[standing].label}</strong>${p.city ? ' · ' + p.city : ''}</li>
${p.pool ? '<li>Avec piscine</li>' : ''}${p.solar ? '<li>Avec solaire</li>' : ''}
</ul>
<div class="est"><span class="micro">Fourchette indicative</span><b>${mfcfa(e.low)} – ${mfcfa(e.high)}</b><span class="micro">≈ ${e.months} mois de chantier · ${Math.round(e.perM2 / 1000)} k FCFA/m²</span></div>
<p style="margin-top:10px">Visualisez-la en 3D et affinez chaque option, ou demandez un devis détaillé gratuit.</p>
${CTA([`/configurateur?${params}`, 'Voir en 3D'], ['/devis', 'Devis détaillé'], ['/rendez-vous', 'Rendez-vous'])}`,
    quick: ['Et en haut standing ?', 'Quelles étapes ?', 'Délais de construction', 'Financer mon projet'],
  };
}

const KB: { k: string[]; r: () => R }[] = [
  {
    k: ['bonjour', 'salut', 'bonsoir', 'hello', 'coucou', 'yo '],
    r: () => ({ html: `<p>Bonjour ! Ravi de vous lire. Vous avez un projet de construction, de rénovation ou une question technique ?</p>`, quick: QUICK }),
  },
  {
    k: ['estimer', 'estimation', 'combien coute', 'prix', 'cout', 'budget', 'tarif'],
    r: () => ({
      html: `<p>Avec plaisir. Donnez-moi la <strong>surface</strong> (ou le nombre de chambres), le <strong>nombre de niveaux</strong>, le <strong>standing</strong> et la <strong>commune</strong>.</p><p>Exemple : <em>« duplex 300 m² haut standing à Cocody avec piscine »</em>.</p><p>Repères indicatifs à Abidjan : 185 k FCFA/m² (économique) · 265 k (standard) · 375 k (haut standing) · 520 k+ (prestige).</p>${CTA(['/configurateur', 'Simulateur 3D'], ['/devis', 'Devis'])}`,
      quick: ['Villa 4 chambres à Cocody', 'Duplex 300 m² haut standing', 'Maison 120 m² économique'],
    }),
  },
  {
    k: ['permis', 'autorisation', 'guichet'],
    r: () => ({
      html: `<p>Le permis de construire se dépose au <strong>guichet unique</strong>. Les pièces clés :</p><ul><li>Titre de propriété : <strong>ACD</strong> ou certificat foncier</li><li>Plans signés par un <strong>architecte agréé</strong> (situation, masse, niveaux, coupes, façades)</li><li>Notices descriptive et de sécurité</li><li>Selon le projet : étude de sol, note de structure, étude d'impact</li></ul><p>Notre double compétence architecte–ingénieur permet de livrer un dossier complet. Nous le déposons et le suivons pour vous.</p>${CTA(['/services/foncier-administratif', 'Notre accompagnement'], ['/rendez-vous', 'En parler'])}`,
      quick: ['Qu’est-ce que l’ACD ?', 'Combien de temps ?', 'Estimer ma villa'],
    }),
  },
  {
    k: ['acd', 'foncier', 'titre', 'terrain', 'lotissement', 'attestation villageoise'],
    r: () => ({
      html: `<p>L'<strong>ACD</strong> (Arrêté de Concession Définitive) est le titre qui sécurise la propriété d'un terrain urbain. Avant d'acheter ou de construire, nous vous conseillons :</p><ul><li>de vérifier le titre et le plan de lotissement auprès de l'administration compétente ;</li><li>de faire un <strong>bornage</strong> contradictoire par un géomètre ;</li><li>de demander un <strong>certificat d'urbanisme</strong> pour connaître les règles de construction.</li></ul><p>Nous accompagnons cette vérification avant tout engagement.</p>${CTA(['/services/foncier-administratif', 'Foncier & démarches'])}`,
    }),
  },
  {
    k: ['delai', 'combien de temps', 'duree', 'quand', 'planning', 'mois'],
    r: () => ({
      html: `<p>Ordres de grandeur, permis obtenu :</p><ul><li>Maison plain-pied 120–180 m² : <strong>5 à 7 mois</strong></li><li>Villa R+1 250–400 m² : <strong>8 à 12 mois</strong></li><li>Immeuble R+4 : <strong>14 à 20 mois</strong></li></ul><p>Point clé en Côte d'Ivoire : les <strong>saisons des pluies</strong> (avril–juillet, puis octobre–novembre dans le sud). Notre planificateur décale les terrassements et l'étanchéité pour éviter les mauvaises surprises.</p>${CTA(['/outils#planning', 'Planificateur saisons'], ['/devis', 'Mon planning'])}`,
    }),
  },
  {
    k: ['pluie', 'saison', 'meteo', 'climat', 'humidite', 'chaleur'],
    r: () => ({
      html: `<p>Dans le sud ivoirien, la <strong>grande saison des pluies</strong> va d'avril à mi-juillet et la <strong>petite saison</strong> d'octobre à novembre. Nous adaptons :</p><ul><li>les terrassements et fondations en saison sèche ;</li><li>l'étanchéité avant les grandes pluies ;</li><li>la conception : débords de toit, ventilation traversante, protection solaire.</li></ul>${CTA(['/outils#planning', 'Simuler mon planning'], ['/configurateur', 'Héliodon 3D'])}`,
    }),
  },
  {
    k: ['etranger', 'diaspora', 'distance', 'france', 'canada', 'usa', 'europe', 'montreal', 'paris'],
    r: () => ({
      html: `<p>C'est l'une de nos spécialités 🌍. Concrètement :</p><ul><li><strong>Espace de suivi en ligne</strong> : avancement, photos, budget, documents</li><li>Visio de chantier chaque semaine</li><li>Validation des choix sur maquette 3D</li><li>Paiements échelonnés uniquement sur situations de travaux vérifiées</li></ul>${CTA(['/suivi', 'Voir la démo du suivi'], ['/rendez-vous', 'Visio gratuite'])}`,
    }),
  },
  {
    k: ['etape', 'comment ca se passe', 'processus', 'deroulement', 'methode'],
    r: () => ({
      html: `<p>Notre méthode en 6 temps :</p><ol style="padding-left:18px;margin:6px 0"><li><strong>Écouter</strong> — terrain, besoins, budget</li><li><strong>Concevoir</strong> — esquisse et maquette 3D</li><li><strong>Calculer</strong> — structure, DQE, prix ferme</li><li><strong>Autoriser</strong> — permis de construire</li><li><strong>Construire</strong> — chantier suivi en ligne</li><li><strong>Livrer</strong> — réception, garanties, carnet numérique</li></ol>${CTA(['/a-propos#methode', 'En détail'])}`,
    }),
  },
  {
    k: ['fissure', 'lezarde', 'affaissement', 'humid', 'infiltration', 'expertise', 'diagnostic'],
    r: () => ({
      html: `<p>Une fissure n'est pas toujours grave, mais elle doit être <strong>qualifiée</strong> :</p><ul><li>Fissure fine (&lt; 0,2 mm), en surface : souvent un retrait d'enduit</li><li>Fissure en escalier, en biais depuis une ouverture, ou qui s'élargit : à faire expertiser <strong>rapidement</strong></li></ul><p>Astuce : collez un témoin en plâtre daté et prenez une photo avec une règle. Nous intervenons sous 72 h à Abidjan.</p>${CTA(['/services/expertise-diagnostic', 'Expertise'], ['/contact', 'Signaler'])}`,
    }),
  },
  {
    k: ['renov', 'extension', 'agrandir', 'surelev', 'rehabil'],
    r: () => ({ html: `<p>Extension, surélévation ou rénovation complète : tout commence par un <strong>diagnostic de l'existant</strong> (structure, fondations, réseaux). Nous vérifions que votre bâtiment peut porter le projet, puis nous le dessinons en 3D avant / après.</p>${CTA(['/services/renovation-rehabilitation', 'Rénovation'], ['/devis', 'Devis'])}` }),
  },
  {
    k: ['piscine'],
    r: () => ({ html: `<p>Une piscine béton 8×4 m à Abidjan se situe généralement entre <strong>15 et 35 M FCFA</strong> selon la finition (liner, carrelage, débordement) et l'équipement. Délai : environ <strong>8 semaines</strong>.</p>${CTA(['/services/exterieurs-piscines', 'Piscines & extérieurs'])}` }),
  },
  {
    k: ['solaire', 'energie', 'electricite', 'cie', 'facture', 'coupure'],
    r: () => ({ html: `<p>Une installation solaire de 5 à 6 kWc avec batteries peut couvrir l'essentiel d'une villa et vous protéger des délestages. Comptez à titre indicatif 8 à 12 M FCFA. Nous dimensionnons selon votre consommation réelle.</p>${CTA(['/services/fluides-energie', 'Énergie & domotique'])}` }),
  },
  {
    k: ['materiau', 'ciment', 'sable', 'gravier', 'agglo', 'parpaing', 'fer', 'beton', 'dosage'],
    r: () => ({ html: `<p>Repères : un béton de structure courant est dosé à <strong>350 kg de ciment par m³</strong> (environ 7 sacs de 50 kg), avec ~400 L de sable et ~800 L de gravier. Il faut environ <strong>12,5 agglos de 15</strong> par m² de mur.</p><p>Notre calculateur fait le détail pour vous :</p>${CTA(['/outils#materiaux', 'Calculateur matériaux'])}` }),
  },
  {
    k: ['financ', 'credit', 'banque', 'pret', 'mensualit'],
    r: () => ({ html: `<p>Nous fournissons aux banques le dossier technique attendu : plans, devis quantitatif et estimatif, planning et échéancier de décaissement. Le simulateur de mensualités vous donne un premier ordre de grandeur.</p>${CTA(['/outils#financement', 'Simuler un crédit'])}` }),
  },
  {
    k: ['rendez', 'rdv', 'rencontrer', 'visite', 'appel', 'rappel'],
    r: () => ({ html: `<p>Le premier rendez-vous est <strong>offert</strong> : au cabinet, en visio, ou directement sur votre terrain à Abidjan. Choisissez votre créneau en 30 secondes :</p>${CTA(['/rendez-vous', 'Choisir un créneau'], ['tel:+2252722000000', 'Appeler'])}` }),
  },
  {
    k: ['contact', 'telephone', 'adresse', 'whatsapp', 'mail', 'ou etes', 'horaire'],
    r: () => ({ html: `<p>📍 Rue des Jardins, Cocody Deux-Plateaux, Abidjan<br>📞 +225 27 22 00 00 00 · WhatsApp +225 07 00 00 00 00<br>✉️ contact@am-engineering.ci<br>🕗 Lun–Ven 8h–18h · Sam 9h–13h</p><p class="micro">Coordonnées de démonstration</p>${CTA(['/contact', 'Contact'], ['https://wa.me/2250700000000', 'WhatsApp'])}` }),
  },
  {
    k: ['service', 'faites vous', 'proposez', 'expertise', 'competence', 'que faites'],
    r: () => ({ html: `<p>Nous couvrons toute la chaîne du BTP :</p><ul><li>Architecture, intérieur, BIM & 3D</li><li>Ingénierie structure, études techniques</li><li>Construction clés en main, gros œuvre, second œuvre</li><li>Rénovation, expertise, VRD & génie civil</li><li>Énergie, domotique, piscines & extérieurs</li><li>Foncier, permis, promotion immobilière</li></ul>${CTA(['/services', 'Toutes nos expertises'])}` }),
  },
  {
    k: ['suivi', 'avancement', 'mon chantier', 'espace client'],
    r: () => ({ html: `<p>Chaque client dispose d'un espace de suivi : avancement par phase, journal photo, budget consommé, documents et messagerie. Essayez la démo avec le code <strong>AME-2026-0142</strong>.</p>${CTA(['/suivi', 'Ouvrir le suivi'])}` }),
  },
  {
    k: ['merci', 'super', 'parfait', 'genial', 'top'],
    r: () => ({ html: `<p>Avec plaisir ! Je reste là si besoin. Et si vous souhaitez aller plus loin, un ingénieur peut vous rappeler aujourd'hui.</p>${CTA(['/rendez-vous', 'Être rappelé'])}` }),
  },
];

export async function reply(text: string, history: { role: string; html: string }[]): Promise<R> {
  const t = ' ' + norm(text) + ' ';
  if (has(t, 'haut standing') && history.length) {
    const lastProject = [...history].reverse().find((m) => m.role === 'me' && /\d/.test(m.html));
    if (lastProject) { const e = estimateReply(norm(lastProject.html + ' haut standing prix')); if (e) return e; }
  }
  const est = estimateReply(t);
  if (est) return est;
  if (has(t, 'villa 4 chambres')) return estimateReply(' villa 4 chambres prix cocody ')!;
  let best: { score: number; r: () => R } | null = null;
  for (const item of KB) {
    const score = item.k.reduce((a, k) => a + (t.includes(k) ? k.length : 0), 0);
    if (score && (!best || score > best.score)) best = { score, r: item.r };
  }
  if (best) return best.r();

  const endpoint = (import.meta as any).env?.PUBLIC_AI_ENDPOINT as string | undefined;
  if (endpoint) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...history.slice(-10), { role: 'me', html: text }].map((m) => ({ role: m.role === 'me' ? 'user' : 'assistant', content: m.html.replace(/<[^>]+>/g, ' ') })) }),
      });
      if (res.ok) { const j = await res.json(); if (j.reply) return { html: `<p>${String(j.reply).replace(/\n/g, '<br>')}</p>` }; }
    } catch {}
  }
  return {
    html: `<p>Bonne question — je préfère qu'un de nos ingénieurs vous réponde précisément. Laissez-nous un message ou écrivez-nous sur WhatsApp, réponse sous 24 h ouvrées.</p>${CTA(['/contact', 'Écrire'], ['https://wa.me/2250700000000', 'WhatsApp'], ['/rendez-vous', 'Rendez-vous'])}`,
    quick: QUICK,
  };
}
