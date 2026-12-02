// ============================================================================
// AM ENGINEERING — Données du site
// Contenu réel transmis par le client le 02/12/2026. Ne rien inventer (noms, chiffres, dates, avis).
// Les photos Unsplash (IMG) servent uniquement d'illustrations.
// ============================================================================

export const img = (id: string, w = 1600, q = 78) =>
  id.startsWith('/') || id.startsWith('http') ? id :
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
  name: 'AM Engineering',
  short: 'AM',
  tagline: 'Concevoir. Calculer. Construire.',
  description:
    "AM Engineering, entreprise ivoirienne d'ingénierie, de génie civil, de bâtiment, d'architecture et de construction basée à Abidjan : études, conception, réalisation et suivi de vos projets.",
  // numéro réel transmis par le client le 02/12/2026 (téléphone et WhatsApp)
  phone: '+225 07 67 71 26 44',
  phoneHref: 'tel:+2250767712644',
  mobile: '+225 07 67 71 26 44',
  whatsapp: 'https://wa.me/2250767712644',
  email: 'contact@am-engineering.ci', // à confirmer par le client (n'est plus affiché nulle part)
  city: 'Abidjan, Côte d’Ivoire',
  // Adresse postale, horaires, RCCM, CC, date de création : non communiqués par le client, ne rien afficher.
  // Réseaux sociaux : laisser vide tant qu'il n'y a pas de vrai lien (les icônes vides sont masquées).
  socials: {
    linkedin: '',
    instagram: '',
    facebook: '',
    youtube: '',
  },
};

/** Message pré-rempli par défaut pour WhatsApp. */
export const WA_MESSAGE = 'Bonjour AM Engineering, je souhaite des informations sur un projet.';
/** Lien WhatsApp avec message pré-rempli (encodé). */
export const waLink = (text: string = WA_MESSAGE) => `${SITE.whatsapp}?text=${encodeURIComponent(text)}`;

export const NAV = [
  { href: '/services', label: 'Expertises' },
  { href: '/realisations', label: 'Réalisations' },
  { href: '/configurateur', label: 'Simulateur 3D' },
  { href: '/visite', label: 'Visite immersive' },
  { href: '/outils', label: 'Outils' },
  { href: '/a-propos', label: 'L’entreprise' },
];

// ----------------------------------------------------------------------------
// Les 6 pôles d'AM Engineering (organisation transmise par le client le 02/12/2026)
// ----------------------------------------------------------------------------
export type Service = {
  slug: string;
  n: string;
  /** Intitulé complet du pôle, tel que le client l'a donné. */
  pole: string;
  /** Titre court (bandeau défilant, pied de page, titres). */
  title: string;
  short: string;
  intro: string;
  image: string;
  /** Contenu d'un SVG 24 × 24 au trait (stroke = currentColor). */
  icon: string;
  prestations: string[];
  deliverables: string[];
  steps: { t: string; d: string }[];
  /** Anciens intitulés de services encore utilisés dans projects.ts (champ `services`), rattachés à ce pôle. */
  aliases: string[];
};

export const SERVICES: Service[] = [
  {
    slug: 'etudes-ingenierie',
    n: '01',
    pole: 'Pôle Études et Ingénierie',
    title: 'Études et Ingénierie',
    short: 'Conception et calcul des structures, études préliminaires et d’exécution, plans et dossiers techniques.',
    intro:
      "Avant de construire, il faut calculer juste. Nos ingénieurs conçoivent et dimensionnent les structures en béton armé et en charpente métallique, puis produisent les plans et les dossiers techniques dont le chantier a besoin, des études préliminaires jusqu'à l'exécution.",
    image: IMG.architectPlans,
    icon: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 9v12M13 13h5M13 17h3"/>',
    prestations: [
      'Conception et calcul de structures',
      'Études de béton armé',
      'Études de charpentes métalliques',
      'Études préliminaires et d’exécution',
      'Études de voirie et réseaux divers (VRD)',
      'Plans et dossiers techniques',
    ],
    deliverables: [
      'Notes de calcul',
      'Plans de coffrage et de ferraillage',
      'Plans de charpente métallique',
      'Plans d’exécution',
      'Métrés et estimations',
      'Dossiers techniques',
    ],
    steps: [
      { t: 'Données', d: 'Programme, terrain, contraintes et documents existants.' },
      { t: 'Avant-projet', d: 'Choix des systèmes constructifs et prédimensionnement.' },
      { t: 'Calculs', d: 'Dimensionnement des ouvrages et vérifications.' },
      { t: 'Exécution', d: 'Plans et dossiers prêts pour le chantier.' },
    ],
    aliases: ['Ingénierie structure', 'Études techniques'],
  },
  {
    slug: 'architecture-conception',
    n: '02',
    pole: 'Pôle Architecture et Conception',
    title: 'Architecture et Conception',
    short: 'Études architecturales, de l’esquisse aux plans d’exécution, avec visualisation et animations 3D.',
    intro:
      "Un projet réussi commence par un plan juste. Nous menons les études architecturales de vos bâtiments, de la première esquisse au dossier de permis et aux plans d'exécution, en lien direct avec nos ingénieurs : l'architecture et la structure avancent ensemble.",
    image: IMG.whiteArchi,
    icon: '<circle cx="12" cy="5" r="2"/><path d="M12 3V1.5M11 6.8 5 21M13 6.8 19 21M7.2 15.5h9.6"/>',
    prestations: [
      'Études architecturales',
      'Esquisse, avant-projet et projet',
      'Dossier de permis de construire',
      'Plans d’exécution architecturaux',
      'Conception de projets de réhabilitation',
      'Visualisation et animations 3D',
    ],
    deliverables: [
      'Esquisse',
      'Avant-projet sommaire (APS)',
      'Avant-projet détaillé (APD)',
      'Dossier de permis de construire',
      'Plans d’exécution',
      'Perspectives et animations 3D',
    ],
    steps: [
      { t: 'Écoute', d: 'Vos besoins, votre terrain, votre budget.' },
      { t: 'Esquisse', d: 'Premières intentions, plans et volumes.' },
      { t: 'Avant-projet', d: 'Plans, coupes, façades et choix des matériaux.' },
      { t: 'Dossiers', d: 'Permis de construire et plans d’exécution.' },
    ],
    aliases: ['Architecture & conception', 'BIM & visualisation 3D', 'Architecture d’intérieur'],
  },
  {
    slug: 'construction-genie-civil',
    n: '03',
    pole: 'Pôle Construction et Génie Civil',
    title: 'Construction et Génie Civil',
    short: 'Construction et réhabilitation de bâtiments, gros œuvre, VRD, ponts, dalots et ouvrages d’art.',
    intro:
      "Nous construisons et réhabilitons des bâtiments, des fondations au gros œuvre, et réalisons des ouvrages de génie civil : voiries et réseaux divers, ponts, dalots et ouvrages d'art. Ingénieurs et techniciens travaux suivent le chantier au quotidien.",
    image: IMG.slabAerial,
    icon: '<path d="M3 21h18M5 21V10l7-5 7 5v11"/><path d="M9.5 21v-6h5v6"/>',
    prestations: [
      'Construction de bâtiments',
      'Bâtiments industriels en béton armé',
      'Fondations et gros œuvre',
      'Réhabilitation de bâtiments',
      'Travaux de voirie et réseaux divers (VRD)',
      'Ponts, dalots et ouvrages d’art',
    ],
    deliverables: [
      'Planning des travaux',
      'Suivi et rapports de chantier',
      'Contrôles en cours d’exécution',
      'Procès-verbaux de réception',
      'Dossier des ouvrages exécutés',
    ],
    steps: [
      { t: 'Préparation', d: 'Installation du chantier, implantation et planning.' },
      { t: 'Gros œuvre', d: 'Terrassements, fondations, structure.' },
      { t: 'Second œuvre', d: 'Réseaux, lots techniques et finitions.' },
      { t: 'Réception', d: 'Contrôles, levée des réserves, remise des documents.' },
    ],
    aliases: ['Génie civil & VRD', 'Gros œuvre', 'Second œuvre & finitions', 'Construction clés en main', 'Rénovation & réhabilitation', 'Paysage, piscines & extérieurs'],
  },
  {
    slug: 'industrie-lots-techniques',
    n: '04',
    pole: 'Pôle Industrie et Lots Techniques',
    title: 'Industrie et Lots Techniques',
    short: 'Structures métalliques, chaudronnerie, tuyauterie industrielle, lots techniques et fourniture d’équipements.',
    intro:
      "Pour les sites industriels comme pour les bâtiments, nous concevons et réalisons les charpentes et structures métalliques, la chaudronnerie et la tuyauterie industrielle, et prenons en charge les lots techniques. Nous vous aidons aussi à choisir et à fournir les équipements adaptés.",
    image: IMG.steelFrame,
    icon: '<path d="M2 21h20M4 21V11l5 3v-3l5 3V4h4v17"/><path d="M7.5 17.5h1.5M11.5 17.5H13"/>',
    prestations: [
      'Charpentes et structures métalliques',
      'Chaudronnerie : cuves, réservoirs, silos',
      'Tuyauterie industrielle',
      'Soudure TIG, MIG et SAEE conforme ISO',
      'Lots techniques du bâtiment',
      'Fourniture d’équipements industriels et BTP',
    ],
    deliverables: [
      'Plans de fabrication',
      'Notes de calcul des ouvrages',
      'Sélection technique des matériels',
      'Fiches techniques des équipements',
      'Essais et mise en service',
    ],
    steps: [
      { t: 'Besoin', d: 'Cahier des charges, contraintes du site et de l’exploitation.' },
      { t: 'Conception', d: 'Plans, calculs et choix des matériels.' },
      { t: 'Fabrication', d: 'Fabrication, soudure et montage.' },
      { t: 'Mise en service', d: 'Essais, réglages et remise des documents.' },
    ],
    aliases: ['Fluides, énergie & domotique'],
  },
  {
    slug: 'immobilier-promotion',
    n: '05',
    pole: 'Pôle Immobilier et Promotion',
    title: 'Immobilier et Promotion',
    short: 'Promotion immobilière et accompagnement de vos opérations, de la faisabilité à la livraison.',
    intro:
      "Particuliers, entreprises, promoteurs ou institutions : nous vous accompagnons dans vos projets immobiliers, de l'étude de faisabilité à la livraison, en réunissant la conception, les études techniques et la construction au sein d'une même entreprise.",
    image: IMG.apartments,
    icon: '<path d="M2 21h20M4 21V8l6-4v17M10 21V10h10v11"/><path d="M13 13.5h1M16.5 13.5h1M13 17h1M16.5 17h1"/>',
    prestations: [
      'Promotion immobilière',
      'Études de faisabilité',
      'Conception des programmes',
      'Estimation et planification de l’opération',
      'Réalisation et suivi jusqu’à la livraison',
    ],
    deliverables: [
      'Étude de faisabilité',
      'Programme et esquisse',
      'Estimation du coût de l’opération',
      'Planning de l’opération',
      'Suivi de réalisation',
    ],
    steps: [
      { t: 'Faisabilité', d: 'Ce que le terrain permet, contraintes et budget.' },
      { t: 'Conception', d: 'Programme, plans et estimation.' },
      { t: 'Réalisation', d: 'Études d’exécution et construction.' },
      { t: 'Livraison', d: 'Réception et remise de l’ouvrage.' },
    ],
    aliases: ['Promotion & investissement'],
  },
  {
    slug: 'conseil-expertise-formation',
    n: '06',
    pole: 'Pôle Conseil, Expertise et Formation',
    title: 'Conseil, Expertise et Formation',
    short: 'Assistance à maîtrise d’ouvrage, OPC, expertise, audit de conformité, contrôle qualité et formation.',
    intro:
      "Un regard technique à chaque étape de votre projet : assistance à maîtrise d'ouvrage, ordonnancement, pilotage et coordination du chantier (OPC), expertise, audit de conformité, contrôle qualité, assistance technique et formation.",
    image: IMG.worker,
    icon: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.5h6V4"/><path d="m9 13 2 2 4-4"/>',
    prestations: [
      'Assistance à maîtrise d’ouvrage (AMO)',
      'Ordonnancement, pilotage et coordination (OPC)',
      'Expertise et diagnostic technique',
      'Audit de conformité et contrôle qualité',
      'Assistance technique',
      'Formation',
    ],
    deliverables: [
      'Rapports d’expertise',
      'Rapports d’audit et de contrôle',
      'Plannings et comptes rendus de chantier',
      'Recommandations techniques',
      'Supports de formation',
    ],
    steps: [
      { t: 'Écoute', d: 'Votre besoin, votre projet, vos enjeux.' },
      { t: 'Analyse', d: 'Visite, documents, vérifications techniques.' },
      { t: 'Rapport', d: 'Constats, recommandations, plan d’action.' },
      { t: 'Suivi', d: 'Accompagnement dans la durée.' },
    ],
    aliases: ['Maîtrise d’œuvre & OPC', 'Expertise & diagnostic', 'Foncier & démarches'],
  },
];

// ----------------------------------------------------------------------------
// Équipe permanente (fonctions transmises par le client, sans noms)
// ----------------------------------------------------------------------------
export const TEAM_INTRO =
  "AM Engineering dispose d'une équipe expérimentée et diplômée, capable de réaliser des ouvrages de haut niveau dans les délais imposés.";

export const TEAM = [
  { n: 1, r: 'Gérant', d: 'Ingénieur génie civil et architectural' },
  { n: 1, r: 'Directeur technique', d: 'Ingénieur génie civil' },
  { n: 3, r: 'Ingénieurs génie civil', d: 'Collaborateurs' },
  { n: 1, r: 'Ingénieur travaux', d: 'Conduite des chantiers' },
  { n: 2, r: 'Techniciens travaux', d: 'Suivi des chantiers' },
  { n: 1, r: 'Technicien projeteur', d: 'Plans et dossiers techniques' },
  { n: 1, r: 'Technicien génie industriel', d: 'Industrie et lots techniques' },
  { n: 1, r: 'Ingénieur marketing', d: 'Marketing et transformation digitale' },
];

export const VALUES = [
  { t: 'Rigueur', d: 'Des études soignées et des chantiers suivis de près, dans le respect des normes applicables.' },
  { t: 'Qualité', d: 'Des ouvrages durables et performants, contrôlés à chaque étape.' },
  { t: 'Innovation', d: 'Des outils numériques et des solutions techniques adaptées à chaque projet.' },
  { t: 'Maîtrise technique', d: 'Une équipe pluridisciplinaire attentive aux délais et aux budgets.' },
];

export const PROCESS = [
  { n: '01', t: 'Écouter', d: 'Échange sur votre besoin, visite du site, programme et budget.' },
  { n: '02', t: 'Concevoir', d: 'Esquisse, études architecturales et maquette 3D : vous validez avant de construire.' },
  { n: '03', t: 'Calculer', d: 'Études de structure, plans d’exécution, quantités et estimation détaillée.' },
  { n: '04', t: 'Autoriser', d: 'Constitution du dossier de permis de construire et des pièces techniques.' },
  { n: '05', t: 'Construire', d: 'Réalisation des travaux, coordination des intervenants et contrôles qualité.' },
  { n: '06', t: 'Livrer', d: 'Réception des ouvrages, levée des réserves et remise des documents.' },
];

/** Chiffres vrais uniquement. `v` = valeur animée ; `text` = valeur affichée telle quelle. */
export type Stat = { v?: number; s?: string; text?: string; l: string };

export const STATS: Stat[] = [
  { v: 11, l: 'Ingénieurs et techniciens' },
  { v: 6, l: 'Pôles d’expertise' },
  { v: 12, s: '+', l: 'Projets d’études et de chantier' },
  { text: 'Abidjan', l: 'Côte d’Ivoire' },
];

export const FAQ = [
  { q: 'Combien coûte une construction ?', a: "Le coût dépend de la surface, du standing, du terrain et des choix techniques. Notre simulateur 3D donne un premier ordre de grandeur, à titre indicatif. Un devis détaillé est établi après étude de votre projet." },
  { q: 'Quels documents faut-il pour un permis de construire ?', a: "En général, un titre de propriété (ACD ou certificat foncier), les plans du projet (situation, masse, niveaux, coupes, façades), des notices et, selon le projet, une étude de sol et une note de structure. Nous pouvons constituer le dossier avec vous." },
  { q: 'Combien de temps dure un chantier ?', a: "Cela dépend de la taille du projet, du terrain, des délais administratifs et des saisons des pluies. Nous établissons un planning prévisionnel dès l'étude et vous tenons informé de l'avancement tout au long des travaux." },
  { q: 'Je vis à l’étranger. Puis-je faire construire à distance ?', a: "Oui. Nous échangeons par téléphone, WhatsApp ou visio, vous validez les choix sur plans et maquette 3D, et vous recevez des points d'avancement réguliers avec photos." },
  { q: 'Intervenez-vous uniquement sur des maisons ?', a: "Non. Nous intervenons sur des bâtiments résidentiels, tertiaires et industriels, en voirie et réseaux divers, sur des ouvrages de génie civil, en charpente métallique, en chaudronnerie et en tuyauterie industrielle, ainsi qu'en conseil, expertise et formation." },
  { q: 'Comment vous joindre ?', a: `Le plus simple est de nous appeler ou de nous écrire sur WhatsApp au ${SITE.phone}. Vous pouvez aussi passer par le formulaire de devis ou de rendez-vous du site.` },
];

/** Vrai si un projet (champ `services` de projects.ts) relève de ce pôle. */
export const projectInPole = (services: string[] = [], s: Service) =>
  services.some((x) => x === s.title || x === s.pole || s.aliases.includes(x));
