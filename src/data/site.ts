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
  /** Contenu d'un SVG 256 × 256 Phosphor Icons duotone (remplissage currentColor, calque .duo doré). */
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
    icon: '<path d="M232,64V200H48a24,24,0,0,1,0-48H64V64Z" class="duo"/><path d="M232,56H72V40a8,8,0,0,0-8-8H48A32,32,0,0,0,16,64V176a32,32,0,0,0,32,32H232a8,8,0,0,0,8-8V64A8,8,0,0,0,232,56ZM32,64A16,16,0,0,1,48,48h8v96H48a31.82,31.82,0,0,0-16,4.29ZM224,192H48a16,16,0,0,1,0-32H64a8,8,0,0,0,8-8V72H224ZM104,136a8,8,0,0,0,0,16h16v8a8,8,0,0,0,16,0v-8h24v8a8,8,0,0,0,16,0v-8h16a8,8,0,0,0,0-16H176V120h16a8,8,0,0,0,0-16H176V96a8,8,0,0,0-16,0v8H136V96a8,8,0,0,0-16,0v8H104a8,8,0,0,0,0,16h16v16Zm32-16h24v16H136Z"/>', // Phosphor Icons « blueprint » (MIT)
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
    icon: '<path d="M160,80a32,32,0,1,1-32-32A32,32,0,0,1,160,80Z" class="duo"/><path d="M215.12,123.64a8,8,0,1,0-14.24-7.28,79.58,79.58,0,0,1-33.08,33.5l-16.58-37.32A40,40,0,0,0,136,40.8V24a8,8,0,0,0-16,0V40.8a40,40,0,0,0-15.22,71.74L56.69,220.75a8,8,0,1,0,14.62,6.5l25.14-56.56A95.48,95.48,0,0,0,128,176a99.13,99.13,0,0,0,31.6-5.21l25.09,56.46a8,8,0,0,0,14.62-6.5l-25-56.25A95.81,95.81,0,0,0,215.12,123.64ZM128,56a24,24,0,1,1-24,24A24,24,0,0,1,128,56Zm0,104a79.52,79.52,0,0,1-25-4l16.42-36.94a39.81,39.81,0,0,0,17.2,0l16.48,37.06A83.21,83.21,0,0,1,128,160Z"/>', // Phosphor Icons « compass-tool » (MIT)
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
    icon: '<path d="M104,88V216H48V40H80Z" class="duo"/><path d="M240,80H108.94L87.16,36.42A8,8,0,0,0,80,32H48a8,8,0,0,0-8,8V80H24a8,8,0,0,0,0,16H40V208H24a8,8,0,0,0,0,16H128a8,8,0,0,0,0-16H112V96h96v88H192v-8a8,8,0,0,0-16,0v8a16,16,0,0,0,16,16h16a16,16,0,0,0,16-16V96h16a8,8,0,0,0,0-16ZM56,48H75.06l16,32H56Zm0,160V160H96v48Zm40-64H56V96H96Z"/>', // Phosphor Icons « crane-tower » (MIT)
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
    icon: '<path d="M216,136v80H40V88l64,48V88l64,48Z" class="duo"/><path d="M116,176a8,8,0,0,1-8,8H80a8,8,0,0,1,0-16h28A8,8,0,0,1,116,176Zm60-8H148a8,8,0,0,0,0,16h28a8,8,0,0,0,0-16Zm64,48a8,8,0,0,1-8,8H24a8,8,0,0,1,0-16h8V88a8,8,0,0,1,12.8-6.4L96,120V88a8,8,0,0,1,12.8-6.4l38.74,29.05L159.1,29.74A16.08,16.08,0,0,1,174.94,16h18.12A16.08,16.08,0,0,1,208.9,29.74l15,105.13s.08.78.08,1.13v72h8A8,8,0,0,1,240,216Zm-77.86-94.4,8.53,6.4h36.11L193.06,32H174.94ZM48,208H208V144H168a8,8,0,0,1-4.8-1.6l-14.4-10.8,0,0L112,104v32a8,8,0,0,1-12.8,6.4L48,104Z"/>', // Phosphor Icons « factory » (MIT)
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
    icon: '<path d="M224,72V216H144V168H112v48H32V104H80V40h96V72Z" class="duo"/><path d="M240,208h-8V72a8,8,0,0,0-8-8H184V40a8,8,0,0,0-8-8H80a8,8,0,0,0-8,8V96H32a8,8,0,0,0-8,8V208H16a8,8,0,0,0,0,16H240a8,8,0,0,0,0-16ZM40,112H80a8,8,0,0,0,8-8V48h80V72a8,8,0,0,0,8,8h40V208H152V168a8,8,0,0,0-8-8H112a8,8,0,0,0-8,8v40H40Zm96,96H120V176h16ZM112,72a8,8,0,0,1,8-8h16a8,8,0,0,1,0,16H120A8,8,0,0,1,112,72Zm0,32a8,8,0,0,1,8-8h16a8,8,0,0,1,0,16H120A8,8,0,0,1,112,104Zm56,0a8,8,0,0,1,8-8h16a8,8,0,0,1,0,16H176A8,8,0,0,1,168,104ZM88,136a8,8,0,0,1-8,8H64a8,8,0,0,1,0-16H80A8,8,0,0,1,88,136Zm0,32a8,8,0,0,1-8,8H64a8,8,0,0,1,0-16H80A8,8,0,0,1,88,168Zm24-32a8,8,0,0,1,8-8h16a8,8,0,0,1,0,16H120A8,8,0,0,1,112,136Zm56,0a8,8,0,0,1,8-8h16a8,8,0,0,1,0,16H176A8,8,0,0,1,168,136Zm0,32a8,8,0,0,1,8-8h16a8,8,0,0,1,0,16H176A8,8,0,0,1,168,168Z"/>', // Phosphor Icons « building-apartment » (MIT)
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
    icon: '<path d="M200,152l-40,40L96,176,40,136,72.68,70.63,128,56l55.32,14.63L183.6,72H144L98.34,116.29a8,8,0,0,0,1.38,12.42C117.23,139.9,141,139.13,160,120Z" class="duo"/><path d="M254.3,107.91,228.78,56.85a16,16,0,0,0-21.47-7.15L182.44,62.13,130.05,48.27a8.14,8.14,0,0,0-4.1,0L73.56,62.13,48.69,49.7a16,16,0,0,0-21.47,7.15L1.7,107.9a16,16,0,0,0,7.15,21.47l27,13.51,55.49,39.63a8.06,8.06,0,0,0,2.71,1.25l64,16a8,8,0,0,0,7.6-2.1l55.07-55.08,26.42-13.21a16,16,0,0,0,7.15-21.46Zm-54.89,33.37L165,113.72a8,8,0,0,0-10.68.61C136.51,132.27,116.66,130,104,122L147.24,80h31.81l27.21,54.41ZM41.53,64,62,74.22,36.43,125.27,16,115.06Zm116,119.13L99.42,168.61l-49.2-35.14,28-56L128,64.28l9.8,2.59-45,43.68-.08.09a16,16,0,0,0,2.72,24.81c20.56,13.13,45.37,11,64.91-5L188,152.66Zm62-57.87-25.52-51L214.47,64,240,115.06Zm-87.75,92.67a8,8,0,0,1-7.75,6.06,8.13,8.13,0,0,1-1.95-.24L80.41,213.33a7.89,7.89,0,0,1-2.71-1.25L51.35,193.26a8,8,0,0,1,9.3-13l25.11,17.94L126,208.24A8,8,0,0,1,131.82,217.94Z"/>', // Phosphor Icons « handshake » (MIT)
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
