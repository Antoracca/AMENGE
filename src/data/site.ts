// ============================================================================
// AM+ENGINEERING — Données du site
// ⚠️ Coordonnées, adresses, projets et avis : FICTIFS (à remplacer).
// ============================================================================

export const img = (id: string, w = 1600, q = 78) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=${q}`;

export const IMG = {
  craneTower: '1429497419816-9ca5cfb4571a',
  glassTowers: '1486406146926-c627a92ad1ab',
  whiteArchi: '1487958449943-2429e8be8625',
  houseDusk: '1494526585095-c41746248156',
  office: '1497366216548-37526070297c',
  architectPlans: '1503387762-592deb58ef4e',
  rebarWorkers: '1504307651254-35680f356dfd',
  villaWhitePool: '1512917774080-9991f1c4c750',
  earthworks: '1517089596392-fb9a9033e05b',
  whiteHouse: '1523217582562-09d0def993a6',
  scaffold: '1531834685032-c34bf0d84c77',
  craneSunset: '1535732759880-bbd5c7265e3f',
  slabAerial: '1541888946425-d81bb19240f5',
  apartments: '1545324418-cc1a3fa10c00',
  tropicalPool: '1564013799919-ab600027ffc6',
  villaPool: '1580587771525-78b9dba3b914',
  villaPool2: '1582268611958-ebfd161ef9cf',
  steelFrame: '1590069261209-f8e9b8642343',
  sunsetJacuzzi: '1599809275671-b5942cabc7a2',
  modernHouse: '1600047509807-ba8f99d2cdde',
  livingRoom: '1600210492486-724fe5c67fb0',
  modernHouse2: '1600566753190-17f0baa2a6c3',
  stairsPool: '1600573472550-8090b5e0745e',
  houseNight: '1600585154340-be6161a56a0c',
  facadeNight: '1600585154526-990dced4db0d',
  whiteVillaPool: '1600596542815-ffad4c1539a9',
  livingRoom2: '1600607687939-ce8a6c25118c',
  villaGlass: '1613490493576-7fde63acd811',
  worker: '1621905251189-08b45d6a269e',
} as const;

export const SITE = {
  name: 'AM+ENGINEERING',
  short: 'AM+',
  tagline: "Concevoir. Calculer. Construire.",
  description:
    "AM+Engineering — cabinet d'architecture et d'ingénierie BTP basé à Abidjan, Côte d'Ivoire. Conception, études structure, construction clés en main, rénovation, VRD et suivi de chantier.",
  phone: '+225 27 22 00 00 00',
  phoneHref: 'tel:+2252722000000',
  mobile: '+225 07 00 00 00 00',
  whatsapp: 'https://wa.me/2250700000000',
  email: 'contact@am-engineering.ci',
  address: 'Rue des Jardins, Cocody Deux-Plateaux',
  city: 'Abidjan, Côte d’Ivoire',
  po: '01 BP 0000 Abidjan 01',
  hours: 'Lun – Ven · 08h00 – 18h00 · Sam · 09h00 – 13h00',
  rccm: 'CI-ABJ-00-0000-B00-00000',
  cc: '0000000 A',
  founded: 2016,
  socials: {
    linkedin: '#',
    instagram: '#',
    facebook: '#',
    youtube: '#',
  },
};

export const NAV = [
  { href: '/services', label: 'Expertises' },
  { href: '/realisations', label: 'Réalisations' },
  { href: '/configurateur', label: 'Simulateur 3D' },
  { href: '/visite', label: 'Visite immersive' },
  { href: '/outils', label: 'Outils' },
  { href: '/a-propos', label: 'Le cabinet' },
];

export type Service = {
  slug: string;
  n: string;
  title: string;
  short: string;
  intro: string;
  image: string;
  family: 'Concevoir' | 'Calculer' | 'Construire' | 'Valoriser';
  deliverables: string[];
  steps: { t: string; d: string }[];
  kpi: { v: string; l: string }[];
};

export const SERVICES: Service[] = [
  {
    slug: 'architecture-conception',
    n: '01',
    title: 'Architecture & conception',
    short: "De l'esquisse au permis : des plans pensés pour le climat, le budget et le terrain.",
    intro:
      "Chaque projet commence par une écoute : votre manière de vivre, votre parcelle, votre budget. Nous dessinons ensuite une architecture tropicale contemporaine — ventilée, lumineuse, protégée des pluies — de l'esquisse jusqu'au dossier de consultation des entreprises.",
    image: IMG.architectPlans,
    family: 'Concevoir',
    deliverables: ['Esquisse & intentions', 'Avant-projet sommaire (APS)', 'Avant-projet détaillé (APD)', 'Dossier de permis de construire', 'Plans d’exécution', 'Dossier de consultation (DCE)'],
    steps: [
      { t: 'Programme', d: 'Analyse du site, des usages et du budget cible.' },
      { t: 'Esquisse', d: '2 à 3 variantes d’implantation, maquette 3D.' },
      { t: 'APS / APD', d: 'Plans, coupes, façades, choix des matériaux.' },
      { t: 'Permis', d: 'Montage et dépôt du dossier au guichet unique.' },
    ],
    kpi: [{ v: '3D', l: 'Maquette livrée dès l’esquisse' }, { v: '21 j', l: 'Esquisse moyenne' }],
  },
  {
    slug: 'ingenierie-structure',
    n: '02',
    title: 'Ingénierie structure',
    short: 'Béton armé, charpente métallique, fondations : le calcul qui rend l’audace possible.',
    intro:
      "Ingénieur d'État et architecte dans un même cabinet : la structure n'est jamais un compromis imposé après coup. Nous dimensionnons fondations, poteaux, poutres, dalles et charpentes selon les Eurocodes et le BAEL, avec des notes de calcul complètes.",
    image: IMG.rebarWorkers,
    family: 'Calculer',
    deliverables: ['Notes de calcul (Eurocodes / BAEL)', 'Plans de coffrage & ferraillage', 'Charpente métallique & bois', 'Étude des fondations', 'Renforcement de structure', 'Modélisation BIM'],
    steps: [
      { t: 'Hypothèses', d: 'Charges, sol, usage, réglementation.' },
      { t: 'Modélisation', d: 'Calcul aux éléments finis, descente de charges.' },
      { t: 'Plans', d: 'Coffrage, ferraillage, nomenclatures d’aciers.' },
      { t: 'Contrôle', d: 'Visites de réception des armatures avant coulage.' },
    ],
    kpi: [{ v: '0', l: 'Sinistre structurel déclaré' }, { v: '100 %', l: 'Ferraillages contrôlés avant coulage' }],
  },
  {
    slug: 'construction-cles-en-main',
    n: '03',
    title: 'Construction clés en main',
    short: 'Un seul interlocuteur, un prix ferme, un planning tenu — de la fouille à la remise des clés.',
    intro:
      "Villas, duplex, immeubles R+n, bâtiments tertiaires : nous prenons en charge l'intégralité de l'opération. Prix global et forfaitaire, planning contractuel, rapport hebdomadaire et accès à votre espace de suivi en ligne.",
    image: IMG.villaWhitePool,
    family: 'Construire',
    deliverables: ['Prix global & forfaitaire', 'Planning contractuel', 'Coordination de tous les corps d’état', 'Suivi en ligne 24/7', 'Réception & levée des réserves', 'Garanties de parfait achèvement'],
    steps: [
      { t: 'Étude & prix', d: 'DQE détaillé, devis ferme sous 10 jours.' },
      { t: 'Gros œuvre', d: 'Fondations, structure, maçonnerie, toiture.' },
      { t: 'Second œuvre', d: 'Réseaux, menuiseries, revêtements, peinture.' },
      { t: 'Livraison', d: 'Réception, dossier des ouvrages exécutés, clés.' },
    ],
    kpi: [{ v: '94 %', l: 'Chantiers livrés dans les délais' }, { v: '1', l: 'Interlocuteur unique' }],
  },
  {
    slug: 'gros-oeuvre',
    n: '04',
    title: 'Gros œuvre',
    short: 'Terrassement, fondations, élévation, dalles : le squelette solide de votre bâtiment.',
    intro:
      "Le gros œuvre met votre bâtiment hors d'eau et hors d'air. Implantation au théodolite, fouilles, semelles, longrines, poteaux, poutres, dalles pleines ou à corps creux, maçonnerie en agglos : chaque étape est contrôlée et documentée.",
    image: IMG.slabAerial,
    family: 'Construire',
    deliverables: ['Implantation topographique', 'Terrassement & fouilles', 'Fondations superficielles & profondes', 'Élévation béton armé', 'Dalles & planchers', 'Maçonnerie & chaînages'],
    steps: [
      { t: 'Implantation', d: 'Piquetage, axes, niveaux de référence.' },
      { t: 'Fondations', d: 'Fouilles, béton de propreté, semelles.' },
      { t: 'Structure', d: 'Poteaux, poutres, dalles coulées en place.' },
      { t: 'Maçonnerie', d: 'Élévation des murs, linteaux, chaînages.' },
    ],
    kpi: [{ v: 'C25/30', l: 'Béton minimum garanti' }, { v: '28 j', l: 'Éprouvettes testées' }],
  },
  {
    slug: 'second-oeuvre-finitions',
    n: '05',
    title: 'Second œuvre & finitions',
    short: 'Menuiseries, étanchéité, carrelage, plafonds, peinture : là où le bâtiment devient lieu de vie.',
    intro:
      "Le second œuvre transforme une structure en maison. Nous sélectionnons des artisans qualifiés et des matériaux adaptés au climat humide — étanchéité renforcée, menuiseries aluminium, revêtements résistants — pour des finitions qui durent.",
    image: IMG.livingRoom,
    family: 'Construire',
    deliverables: ['Étanchéité toiture & terrasse', 'Menuiseries alu, bois, vitrages', 'Carrelage, marbre, parquet', 'Faux plafonds & staff', 'Peinture & enduits', 'Serrurerie & garde-corps'],
    steps: [
      { t: 'Hors d’eau', d: 'Étanchéité, couverture, menuiseries extérieures.' },
      { t: 'Réseaux', d: 'Électricité, plomberie, climatisation encastrées.' },
      { t: 'Revêtements', d: 'Sols, murs, plafonds.' },
      { t: 'Finitions', d: 'Peinture, appareillages, nettoyage de fin de chantier.' },
    ],
    kpi: [{ v: '10 ans', l: 'Garantie étanchéité' }, { v: '40+', l: 'Artisans partenaires' }],
  },
  {
    slug: 'renovation-rehabilitation',
    n: '06',
    title: 'Rénovation & réhabilitation',
    short: 'Extension, surélévation, mise aux normes, renforcement : donner une seconde vie au bâti.',
    intro:
      "Une maison qui fissure, un immeuble à moderniser, une villa à agrandir ? Nous diagnostiquons l'existant, vérifions sa capacité portante, puis concevons l'extension, la surélévation ou la réhabilitation complète — en site occupé si nécessaire.",
    image: IMG.scaffold,
    family: 'Valoriser',
    deliverables: ['Diagnostic de l’existant', 'Extension & surélévation', 'Renforcement (fibres carbone, chemisage)', 'Réhabilitation lourde', 'Rénovation énergétique', 'Travaux en site occupé'],
    steps: [
      { t: 'Diagnostic', d: 'Relevé, sondages, pathologies.' },
      { t: 'Faisabilité', d: 'Vérification structurelle et réglementaire.' },
      { t: 'Projet', d: 'Plans avant / après en 3D.' },
      { t: 'Travaux', d: 'Phasage maîtrisé, nuisances réduites.' },
    ],
    kpi: [{ v: '+40 %', l: 'Valeur moyenne après rénovation*' }, { v: '3D', l: 'Avant / après visualisé' }],
  },
  {
    slug: 'genie-civil-vrd',
    n: '07',
    title: 'Génie civil & VRD',
    short: 'Voiries, réseaux, assainissement, drainage, ouvrages : l’infrastructure qui relie.',
    intro:
      "Voirie et réseaux divers, assainissement des eaux pluviales, dalots, murs de soutènement, clôtures, plateformes : nous concevons et réalisons les infrastructures de lotissements, d'équipements et de sites industriels, avec un soin particulier pour la gestion des eaux en saison des pluies.",
    image: IMG.earthworks,
    family: 'Construire',
    deliverables: ['Voirie & chaussées', 'Assainissement & drainage', 'Dalots & ouvrages hydrauliques', 'Murs de soutènement', 'Adduction d’eau & électrification', 'Viabilisation de lotissements'],
    steps: [
      { t: 'Topographie', d: 'Levé, profils en long et en travers.' },
      { t: 'Hydrologie', d: 'Bassins versants, dimensionnement des ouvrages.' },
      { t: 'Terrassements', d: 'Déblais, remblais, compactage contrôlé.' },
      { t: 'Ouvrages', d: 'Chaussées, caniveaux, réseaux.' },
    ],
    kpi: [{ v: '12 km', l: 'Voiries réalisées*' }, { v: '98 %', l: 'Compactage OPM visé' }],
  },
  {
    slug: 'maitrise-oeuvre-opc',
    n: '08',
    title: "Maîtrise d'œuvre & OPC",
    short: 'Ordonnancement, pilotage, coordination : nous défendons vos intérêts sur le chantier.',
    intro:
      "Vous avez déjà une entreprise ? Nous devenons vos yeux et votre expertise sur le chantier : contrôle de conformité, vérification des situations de travaux, planning, réunions hebdomadaires, comptes rendus et réception.",
    image: IMG.worker,
    family: 'Calculer',
    deliverables: ['Direction de l’exécution des travaux', 'Ordonnancement, pilotage, coordination', 'Contrôle qualité & conformité', 'Vérification des situations', 'Comptes rendus hebdomadaires', 'Assistance aux opérations de réception'],
    steps: [
      { t: 'Consultation', d: 'Analyse des offres, mise au point des marchés.' },
      { t: 'Pilotage', d: 'Planning, réunions, comptes rendus.' },
      { t: 'Contrôle', d: 'Qualité, quantités, sécurité.' },
      { t: 'Réception', d: 'Réserves, levée, DOE.' },
    ],
    kpi: [{ v: '−12 %', l: 'Dépassements évités en moyenne*' }, { v: '52', l: 'Comptes rendus / an / chantier' }],
  },
  {
    slug: 'etudes-techniques',
    n: '09',
    title: 'Études techniques',
    short: 'Topographie, géotechnique, métrés, DQE : décider sur des chiffres, pas sur des suppositions.',
    intro:
      "Avant de construire, il faut savoir. Levés topographiques, études de sol, avant-métrés, devis quantitatifs et estimatifs, études de faisabilité : des données fiables pour un budget maîtrisé.",
    image: IMG.architectPlans,
    family: 'Calculer',
    deliverables: ['Levé topographique', 'Étude géotechnique (G1 à G2)', 'Avant-métré & DQE', 'Étude de faisabilité', 'Estimation prévisionnelle', 'Analyse de la valeur'],
    steps: [
      { t: 'Terrain', d: 'Levé, sondages, essais.' },
      { t: 'Analyse', d: 'Rapport de sol, contraintes admissibles.' },
      { t: 'Quantités', d: 'Métrés détaillés par lot.' },
      { t: 'Budget', d: 'DQE et scénarios d’optimisation.' },
    ],
    kpi: [{ v: '±5 %', l: 'Précision visée sur le DQE' }, { v: '7 j', l: 'Délai moyen d’un levé' }],
  },
  {
    slug: 'fluides-energie',
    n: '10',
    title: 'Fluides, énergie & domotique',
    short: 'Électricité, plomberie, climatisation, solaire, domotique : un bâtiment qui fonctionne.',
    intro:
      "Les lots techniques représentent jusqu'à un tiers du budget. Nous les concevons pour réduire votre facture : solaire photovoltaïque avec stockage, climatisation inverter, récupération des eaux de pluie, éclairage LED et domotique pilotable depuis votre téléphone.",
    image: IMG.facadeNight,
    family: 'Construire',
    deliverables: ['Électricité courants forts & faibles', 'Plomberie & sanitaires', 'Climatisation & ventilation (CVC)', 'Solaire photovoltaïque & stockage', 'Récupération des eaux pluviales', 'Domotique & sécurité'],
    steps: [
      { t: 'Bilan', d: 'Besoins, puissances, consommation cible.' },
      { t: 'Conception', d: 'Schémas, bilans thermiques, dimensionnement.' },
      { t: 'Installation', d: 'Réseaux encastrés, équipements.' },
      { t: 'Mise en service', d: 'Essais, réglages, formation.' },
    ],
    kpi: [{ v: '−60 %', l: 'Facture électrique visée avec solaire*' }, { v: 'App', l: 'Pilotage à distance' }],
  },
  {
    slug: 'architecture-interieur',
    n: '11',
    title: "Architecture d'intérieur",
    short: 'Espaces, matières, lumière, mobilier sur mesure : l’intérieur à la hauteur de l’enveloppe.',
    intro:
      "Nous concevons des intérieurs qui mêlent savoir-faire ivoirien et design contemporain : bois locaux, pierres, textiles tissés, lumière naturelle maîtrisée. Planches de tendance, rendus photoréalistes et suivi des artisans.",
    image: IMG.livingRoom2,
    family: 'Valoriser',
    deliverables: ['Aménagement & space planning', 'Planches matières', 'Rendus 3D photoréalistes', 'Mobilier sur mesure', 'Conception lumière', 'Décoration & home staging'],
    steps: [
      { t: 'Moodboard', d: 'Ambiances, matières, références.' },
      { t: 'Plans', d: 'Aménagement, calepinage, éclairage.' },
      { t: 'Rendus', d: 'Images 3D et visite virtuelle.' },
      { t: 'Réalisation', d: 'Commandes, pose, mise en scène.' },
    ],
    kpi: [{ v: '360°', l: 'Visite virtuelle avant travaux' }, { v: 'Local', l: 'Artisans & bois ivoiriens' }],
  },
  {
    slug: 'exterieurs-piscines',
    n: '12',
    title: 'Paysage, piscines & extérieurs',
    short: 'Jardins tropicaux, piscines, pergolas, clôtures : vivre dehors, toute l’année.',
    intro:
      "Le climat ivoirien invite à vivre dehors. Piscines béton à débordement, terrasses ombragées, pergolas bioclimatiques, jardins de plantes locales peu gourmandes en eau, éclairage paysager et clôtures sécurisées.",
    image: IMG.tropicalPool,
    family: 'Valoriser',
    deliverables: ['Piscines béton & débordement', 'Jardins & paysagisme tropical', 'Pergolas & carports', 'Terrasses & deck', 'Clôtures & portails', 'Éclairage extérieur'],
    steps: [
      { t: 'Plan masse', d: 'Ensoleillement, vues, circulations.' },
      { t: 'Conception', d: 'Piscine, plantations, ouvrages.' },
      { t: 'Réalisation', d: 'Terrassement, béton, étanchéité.' },
      { t: 'Plantation', d: 'Végétaux, arrosage, éclairage.' },
    ],
    kpi: [{ v: '8 sem.', l: 'Piscine type livrée' }, { v: '100 %', l: 'Essences adaptées au climat' }],
  },
  {
    slug: 'expertise-diagnostic',
    n: '13',
    title: 'Expertise & diagnostic',
    short: 'Fissures, humidité, affaissements, expertise avant achat : un avis indépendant et argumenté.',
    intro:
      "Avant d'acheter, après un sinistre ou face à une fissure inquiétante : nous intervenons comme expert indépendant. Inspection, sondages, carottages si nécessaire, rapport illustré et préconisations chiffrées.",
    image: IMG.steelFrame,
    family: 'Calculer',
    deliverables: ['Expertise avant achat', 'Diagnostic de fissures', 'Pathologies d’humidité', 'Expertise après sinistre', 'Audit de conformité', 'Rapport & préconisations'],
    steps: [
      { t: 'Visite', d: 'Inspection visuelle et relevés.' },
      { t: 'Sondages', d: 'Mesures, carottages, scléromètre.' },
      { t: 'Analyse', d: 'Causes, gravité, évolution.' },
      { t: 'Rapport', d: 'Préconisations et estimation des travaux.' },
    ],
    kpi: [{ v: '72 h', l: 'Intervention d’urgence' }, { v: 'PDF', l: 'Rapport illustré' }],
  },
  {
    slug: 'foncier-administratif',
    n: '14',
    title: 'Foncier & démarches',
    short: 'ACD, certificat d’urbanisme, permis de construire : nous débloquons l’administratif.',
    intro:
      "Le titre foncier et le permis de construire sont les deux portes d'entrée de tout projet. Nous vous accompagnons dans la vérification du foncier, la constitution du dossier et son suivi jusqu'à l'obtention du permis.",
    image: IMG.office,
    family: 'Concevoir',
    deliverables: ['Vérification foncière', 'Certificat d’urbanisme', 'Dossier de permis de construire', 'Suivi au guichet unique', 'Déclaration d’ouverture de chantier', 'Certificat de conformité'],
    steps: [
      { t: 'Vérification', d: 'Titre, bornage, servitudes.' },
      { t: 'Montage', d: 'Plans signés, notices, études.' },
      { t: 'Dépôt', d: 'Guichet unique, suivi du dossier.' },
      { t: 'Obtention', d: 'Permis, affichage, ouverture de chantier.' },
    ],
    kpi: [{ v: 'A→Z', l: 'Dossier complet monté' }, { v: '1', l: 'Suivi centralisé' }],
  },
  {
    slug: 'bim-visualisation',
    n: '15',
    title: 'BIM & visualisation 3D',
    short: 'Maquette numérique, rendus, visites virtuelles : voir votre projet avant qu’il existe.',
    intro:
      "Nous modélisons chaque projet en maquette numérique. Résultat : moins d'erreurs de chantier, des quantités exactes, et pour vous la possibilité de visiter votre maison avant la première pelletée de terre.",
    image: IMG.houseNight,
    family: 'Concevoir',
    deliverables: ['Maquette BIM', 'Rendus photoréalistes', 'Visite virtuelle interactive', 'Détection de conflits', 'Extraction des quantités', 'Jumeau numérique'],
    steps: [
      { t: 'Modélisation', d: 'Architecture, structure, réseaux.' },
      { t: 'Synthèse', d: 'Détection et résolution des conflits.' },
      { t: 'Rendus', d: 'Images et animations.' },
      { t: 'Jumeau', d: 'Maquette remise pour l’exploitation.' },
    ],
    kpi: [{ v: 'LOD 300', l: 'Niveau de détail standard' }, { v: '−30 %', l: 'Reprises de chantier visées*' }],
  },
  {
    slug: 'promotion-investissement',
    n: '16',
    title: 'Promotion & investissement',
    short: 'Étude de marché, montage, bilan promoteur : faire de la pierre un actif performant.',
    intro:
      "Investisseurs, diaspora, entreprises : nous vous aidons à transformer un terrain en programme rentable. Étude de capacité, bilan promoteur, conception optimisée et pilotage complet — même à distance.",
    image: IMG.apartments,
    family: 'Valoriser',
    deliverables: ['Étude de capacité', 'Bilan promoteur', 'Programmation', 'Accompagnement diaspora', 'Gestion de projet à distance', 'Commercialisation sur plan (3D)'],
    steps: [
      { t: 'Capacité', d: 'Ce que votre terrain permet.' },
      { t: 'Bilan', d: 'Coûts, recettes, rentabilité.' },
      { t: 'Conception', d: 'Typologies optimisées.' },
      { t: 'Pilotage', d: 'Reporting à distance, en temps réel.' },
    ],
    kpi: [{ v: 'Diaspora', l: 'Suivi 100 % à distance' }, { v: 'TRI', l: 'Calculé dès l’étude' }],
  },
];

export type Project = {
  slug: string;
  title: string;
  place: string;
  year: number;
  category: 'Résidentiel' | 'Collectif' | 'Tertiaire' | 'Équipement' | 'Infrastructure' | 'Rénovation';
  surface: string;
  duration: string;
  budget: string;
  cover: string;
  gallery: string[];
  summary: string;
  challenge: string;
  solution: string;
  services: string[];
  quote?: { text: string; who: string };
};

export const PROJECTS: Project[] = [
  {
    slug: 'villa-lumiere-cocody',
    title: 'Villa Lumière',
    place: 'Cocody Riviera 3, Abidjan',
    year: 2025,
    category: 'Résidentiel',
    surface: '420 m²',
    duration: '11 mois',
    budget: '≈ 285 M FCFA',
    cover: IMG.villaPool,
    gallery: [IMG.villaPool, IMG.livingRoom, IMG.stairsPool, IMG.houseNight],
    summary: "Villa R+1 de 5 chambres organisée autour d'un patio ventilé et d'une piscine à débordement.",
    challenge: "Un terrain en pente de 2,4 m, une exposition plein ouest et le souhait d'immenses baies vitrées sans surchauffe.",
    solution: "Implantation en demi-niveaux, débords de toiture de 1,6 m calculés à l'héliodon, brise-soleil verticaux en bois iroko et ventilation traversante nord-sud.",
    services: ['Architecture', 'Structure', 'Clés en main', 'Intérieur'],
    quote: { text: "Ils ont vu ce que nous ne savions pas encore imaginer. Et ils ont tenu le budget.", who: 'Famille K., propriétaires' },
  },
  {
    slug: 'residence-les-fromagers',
    title: 'Résidence Les Fromagers',
    place: 'Marcory Zone 4, Abidjan',
    year: 2024,
    category: 'Collectif',
    surface: '2 850 m²',
    duration: '18 mois',
    budget: '≈ 1,4 Md FCFA',
    cover: IMG.apartments,
    gallery: [IMG.apartments, IMG.slabAerial, IMG.craneSunset, IMG.livingRoom2],
    summary: 'Immeuble R+5 de 18 appartements avec parking en sous-sol et toiture-terrasse végétalisée.',
    challenge: 'Nappe phréatique à 2,1 m sous le terrain naturel et parcelle mitoyenne sur trois côtés.',
    solution: 'Radier général étanche, cuvelage, parois berlinoises et phasage en site urbain dense.',
    services: ['Structure', 'Gros œuvre', 'OPC', 'Fluides'],
    quote: { text: 'Un chantier propre, des comptes rendus chaque vendredi, zéro surprise.', who: 'SCI Les Fromagers' },
  },
  {
    slug: 'siege-ebene-plateau',
    title: 'Siège Ébène',
    place: 'Le Plateau, Abidjan',
    year: 2025,
    category: 'Rénovation',
    surface: '2 400 m²',
    duration: '9 mois',
    budget: '≈ 760 M FCFA',
    cover: IMG.glassTowers,
    gallery: [IMG.glassTowers, IMG.office, IMG.whiteArchi, IMG.steelFrame],
    summary: "Réhabilitation lourde d'un immeuble de bureaux des années 80 en siège social basse consommation.",
    challenge: 'Structure existante sous-dimensionnée pour les nouvelles charges et bâtiment occupé à 40 %.',
    solution: 'Renforcement par fibres de carbone, double peau vitrée, solaire en toiture et travaux par plateaux.',
    services: ['Diagnostic', 'Structure', 'Réhabilitation', 'Énergie'],
  },
  {
    slug: 'villa-lagune-assinie',
    title: 'Villa Lagune',
    place: 'Assinie-Mafia',
    year: 2024,
    category: 'Résidentiel',
    surface: '310 m²',
    duration: '10 mois',
    budget: '≈ 210 M FCFA',
    cover: IMG.tropicalPool,
    gallery: [IMG.tropicalPool, IMG.sunsetJacuzzi, IMG.villaPool2, IMG.livingRoom],
    summary: 'Villa balnéaire entre lagune et océan, pensée pour les embruns et les vents dominants.',
    challenge: 'Air salin, sol sableux et accès difficile pour les engins.',
    solution: "Béton à enrobage renforcé, aciers protégés, fondations sur pieux courts et menuiseries aluminium anodisé marine.",
    services: ['Architecture', 'Structure', 'Clés en main', 'Piscine'],
    quote: { text: 'La maison respire. On n’allume presque jamais la climatisation.', who: 'M. & Mme D.' },
  },
  {
    slug: 'groupe-scolaire-bouake',
    title: 'Groupe scolaire Lumière du Savoir',
    place: 'Bouaké',
    year: 2023,
    category: 'Équipement',
    surface: '1 150 m²',
    duration: '7 mois',
    budget: '≈ 320 M FCFA',
    cover: IMG.whiteArchi,
    gallery: [IMG.whiteArchi, IMG.whiteHouse, IMG.scaffold, IMG.earthworks],
    summary: '6 salles de classe, bibliothèque et préau, en ventilation naturelle intégrale.',
    challenge: 'Budget public serré, chaleur intense et délai calé sur la rentrée scolaire.',
    solution: 'Double toiture ventilée, briques de terre comprimée locales, préfabrication des charpentes.',
    services: ['Architecture', 'Structure', 'Maîtrise d’œuvre'],
  },
  {
    slug: 'vrd-bingerville',
    title: 'Voiries du lotissement Éden',
    place: 'Bingerville',
    year: 2024,
    category: 'Infrastructure',
    surface: '1,8 km',
    duration: '6 mois',
    budget: '≈ 540 M FCFA',
    cover: IMG.earthworks,
    gallery: [IMG.earthworks, IMG.slabAerial, IMG.worker, IMG.craneTower],
    summary: 'Viabilisation complète de 120 lots : voiries, caniveaux, dalots, éclairage public.',
    challenge: 'Ravinement important lors des fortes pluies de juin.',
    solution: 'Étude hydrologique par bassin versant, 4 dalots cadres et caniveaux dimensionnés pour une pluie décennale.',
    services: ['Topographie', 'VRD', 'Hydraulique'],
  },
  {
    slug: 'clinique-akwaba-yamoussoukro',
    title: 'Centre médical Akwaba',
    place: 'Yamoussoukro',
    year: 2025,
    category: 'Équipement',
    surface: '1 680 m²',
    duration: '14 mois',
    budget: '≈ 890 M FCFA',
    cover: IMG.modernHouse2,
    gallery: [IMG.modernHouse2, IMG.office, IMG.facadeNight, IMG.whiteArchi],
    summary: 'Centre de santé de 24 lits avec bloc opératoire, imagerie et laboratoire.',
    challenge: 'Exigences sanitaires élevées et continuité électrique absolue.',
    solution: 'Circulations propres / sales séparées, traitement d’air dédié, solaire + groupe + onduleurs.',
    services: ['Architecture', 'Fluides', 'Clés en main'],
  },
  {
    slug: 'heritage-grand-bassam',
    title: 'Maison Héritage',
    place: 'Grand-Bassam',
    year: 2023,
    category: 'Rénovation',
    surface: '260 m²',
    duration: '8 mois',
    budget: '≈ 140 M FCFA',
    cover: IMG.whiteHouse,
    gallery: [IMG.whiteHouse, IMG.livingRoom2, IMG.scaffold, IMG.stairsPool],
    summary: "Restauration d'une maison de style colonial et transformation en maison d'hôtes.",
    challenge: 'Planchers bois dégradés, murs en briques anciennes et contraintes patrimoniales.',
    solution: 'Relevé détaillé, consolidation à la chaux, planchers mixtes bois-béton et restitution des façades.',
    services: ['Diagnostic', 'Réhabilitation', 'Intérieur'],
    quote: { text: "Ils ont sauvé l'âme de la maison tout en la rendant moderne.", who: 'Mme A., gérante' },
  },
  {
    slug: 'duplex-angre',
    title: 'Duplex Jumeaux Angré',
    place: 'Cocody Angré, Abidjan',
    year: 2025,
    category: 'Résidentiel',
    surface: '2 × 240 m²',
    duration: '9 mois',
    budget: '≈ 330 M FCFA',
    cover: IMG.modernHouse,
    gallery: [IMG.modernHouse, IMG.villaGlass, IMG.livingRoom, IMG.rebarWorkers],
    summary: "Deux duplex jumelés pour un investisseur de la diaspora, suivis 100 % à distance.",
    challenge: 'Client basé à Montréal, décisions à prendre sans visite physique.',
    solution: 'Visites vidéo hebdomadaires, espace de suivi en ligne, validation des choix sur maquette 3D.',
    services: ['Architecture', 'Clés en main', 'Suivi à distance'],
    quote: { text: 'Depuis Montréal, je voyais mon chantier avancer chaque semaine. Bluffant.', who: 'M. S., investisseur' },
  },
];

export const TESTIMONIALS = [
  { text: 'Ils ont vu ce que nous ne savions pas encore imaginer. Et ils ont tenu le budget au franc près.', who: 'Famille K.', role: 'Villa Lumière, Cocody', score: 5 },
  { text: "Depuis Montréal, je voyais mon chantier avancer chaque semaine sur l'espace de suivi. Bluffant.", who: 'M. S.', role: 'Investisseur diaspora', score: 5 },
  { text: 'Un double regard architecte-ingénieur, ça change tout : jamais de « ce n’est pas faisable ».', who: 'Mme T.', role: 'Promotrice, Marcory', score: 5 },
  { text: 'La maison respire. On n’allume presque jamais la climatisation, même en mars.', who: 'M. & Mme D.', role: 'Villa Lagune, Assinie', score: 5 },
  { text: 'Diagnostic clair, rapport illustré, et une solution de renforcement deux fois moins chère que prévu.', who: 'Syndic Horizon', role: 'Immeuble R+4, Treichville', score: 4 },
  { text: 'Des comptes rendus chaque vendredi, un chantier propre et zéro surprise sur la facture.', who: 'SCI Les Fromagers', role: 'Résidence R+5', score: 5 },
];

export const PROCESS = [
  { n: '01', t: 'Écouter', d: 'Rencontre, visite du terrain, programme et budget cible. Gratuit et sans engagement.' },
  { n: '02', t: 'Concevoir', d: 'Esquisse, maquette 3D, visite immersive. Vous validez avant de construire.' },
  { n: '03', t: 'Calculer', d: 'Structure, quantités, DQE au franc près, prix ferme et planning contractuel.' },
  { n: '04', t: 'Autoriser', d: 'Foncier, permis de construire, assurances : nous montons tout le dossier.' },
  { n: '05', t: 'Construire', d: 'Chantier piloté, contrôles qualité, suivi en ligne et rapport chaque semaine.' },
  { n: '06', t: 'Livrer', d: 'Réception, levée des réserves, carnet numérique du bâtiment, garanties.' },
];

export const STATS = [
  { v: 148, s: '+', l: 'Projets livrés*' },
  { v: 96, s: '%', l: 'Clients qui nous recommandent*' },
  { v: 62, s: 'k', l: 'm² conçus et construits*' },
  { v: 10, s: 'ans', l: "D'expérience terrain*" },
];

export const FAQ = [
  { q: 'Combien coûte une maison en Côte d’Ivoire ?', a: "Cela dépend surtout du standing et de la surface. À titre indicatif, comptez de 180 000 à 450 000 FCFA/m² pour une construction neuve à Abidjan selon les finitions. Notre simulateur 3D vous donne une première estimation en 2 minutes, et nous établissons un devis détaillé gratuit après visite." },
  { q: 'Quels documents faut-il pour un permis de construire ?', a: "Principalement un titre de propriété (ACD ou certificat foncier), des plans signés par un architecte agréé, un plan de situation et un plan de masse, des notices et, selon le projet, une étude de sol et une note de structure. Nous montons et suivons le dossier pour vous." },
  { q: 'Combien de temps dure la construction d’une villa ?', a: "Pour une villa R+1 de 250 à 400 m², comptez en général 8 à 12 mois de chantier après obtention du permis. Notre planificateur tient compte des saisons des pluies pour fiabiliser le planning." },
  { q: 'Je vis à l’étranger. Puis-je faire construire à distance ?', a: "Oui. C'est même l'une de nos spécialités : espace de suivi en ligne, photos et vidéos hebdomadaires, visios de chantier, validation des choix sur maquette 3D et paiements échelonnés sur situations vérifiées." },
  { q: 'Faites-vous uniquement des villas ?', a: "Non : immeubles, bureaux, écoles, centres de santé, voiries et réseaux, rénovations, extensions et expertises. Nous intervenons partout en Côte d'Ivoire." },
  { q: 'Le premier rendez-vous est-il payant ?', a: "Non. Le premier échange (au cabinet, en visio ou sur votre terrain à Abidjan) est offert et sans engagement." },
];
