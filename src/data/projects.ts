// Réalisations d’AM Engineering (séparées de site.ts).
// Sources : portfolio de l’équipe (études 2024 – 2026), photos du quai d’Abatta,
// et photos envoyées par le client le 09/12/2026 (dalle à Ebimpé, réhabilitation à Abatta).
// Règle : aucun chiffre inventé. Les champs inconnus restent vides et ne s’affichent pas.

export type Category =
  | 'Ouvrage maritime'
  | 'Gros œuvre'
  | 'Réhabilitation'
  | 'Structure'
  | 'Conception'
  | 'Étude économique'
  | 'Électricité'
  | 'Rendu 3D'
  | 'Charpente métallique'
  | 'Suivi de chantier';

/** Une image de la galerie (chemin local, dimensions réelles du fichier). */
export type Shot = { src: string; w: number; h: number; caption?: string };

/** Une étape du récit de chantier. */
export type Step = { title: string; text: string; shots: number[] };

export type Project = {
  slug: string;
  title: string;
  category: Category;
  place?: string;
  year?: number;
  /** Période précise, quand elle est connue (prioritaire sur l’année à l’affichage). */
  period?: string;
  /** Projet mis en avant (chantier réalisé). */
  featured?: boolean;
  cover: string;
  gallery: Shot[];
  summary: string;
  body?: string[];
  steps?: Step[];
  services: string[];
  tools?: string[];
  surface?: string;
  duration?: string;
  budget?: string;
  challenge?: string;
  solution?: string;
  quote?: { text: string; who: string };
};

const BASE = '/img/projets';

/** Vignette 800 px d’une image de /img/projets (les autres chemins sont rendus tels quels). */
export const thumb = (src: string) =>
  src.startsWith(`${BASE}/`) ? src.replace(/\/([^/]+)$/, '/thumbs/$1') : src;

/** Fabrique la galerie : [fichier, largeur, hauteur, légende?]. */
const shots = (slug: string, list: [string, number, number, string?][]): Shot[] =>
  list.map(([f, w, h, caption]) => ({ src: `${BASE}/${slug}/${f}`, w, h, caption }));

/** Fichiers numérotés 01.jpg, 02.jpg… */
const n = (i: number) => `${String(i).padStart(2, '0')}.jpg`;

const QUAI = shots('quai-abatta', [
  ['01-pieux.jpg', 1280, 960, 'Pieux en tubes PVC remplis de béton, début de l’ossature'],
  ['02-ossature.jpg', 960, 1280, 'Ossature bois et pose des premières lames'],
  ['03-platelage.jpg', 960, 1280, 'Pose du platelage, lame après lame'],
  ['04-platelage-villas.jpg', 960, 1280, 'Platelage en cours, les villas en fond'],
  ['05-lasure-bordures.jpg', 960, 1280, 'Ponton lasuré rouge, pose des bordures en parpaings'],
  ['06-escalier-beton.jpg', 960, 1280, 'Réalisation de l’escalier en béton'],
  ['07-escalier-quai.jpg', 960, 1280, 'L’escalier en béton rejoint le ponton'],
  ['08-carrelage.jpg', 960, 1280, 'Pose du carrelage sur les marches'],
  ['09-ponton-fini.jpg', 960, 1280, 'Le ponton terminé, rives protégées par des cornières'],
  ['10-vue-finale.jpg', 960, 1280, 'Vue finale : escalier carrelé et ponton sur la lagune'],
  ['11-escalier-fini.jpg', 960, 1280, 'L’escalier terminé, vers les villas'],
]);

const DALLE = shots('dalle-ebimpe', [
  ['01-coffrage.jpg', 1020, 471, 'Coffrage bois posé sur les murs en agglos'],
  ['02-coffrage-murs.jpg', 1080, 499, 'Coffrage des poutres et attentes des poteaux'],
  ['03-hourdis.jpg', 1020, 471, 'Pose des hourdis entre les poutrelles'],
  ['04-ferraillage-gaines.jpg', 1020, 471, 'Treillis soudé et gaines électriques sur les hourdis'],
  ['05-reservations.jpg', 1020, 471, 'Réservations en PVC et réseaux avant le coulage'],
  ['06-escalier.jpg', 499, 1080, 'Escalier en béton coulé avec la dalle'],
  ['07-dalle-coulee.jpg', 1020, 471, 'La dalle coulée, attentes prêtes pour le niveau suivant'],
]);

const REHAB = shots('rehabilitation-abatta', [
  ['01-tranchee.jpg', 471, 1020, 'Dépose de l’ancien revêtement le long du mur'],
  ['02-tranchee-mur.jpg', 471, 1020, 'Tranchée ouverte au pied de la façade'],
  ['03-herisson.jpg', 471, 1020, 'Hérisson de pierres en fond de tranchée'],
  ['04-herisson-angle.jpg', 471, 1020, 'Hérisson en angle de bâtiment'],
  ['05-chape-mur.jpg', 471, 1020, 'Chape coulée le long du mur'],
  ['06-forme-sable.jpg', 1020, 471, 'Forme en sable avant la chape de l’allée'],
  ['07-chape-allee.jpg', 471, 1020, 'Chape de l’allée centrale'],
  ['08-pose-bande.jpg', 471, 1020, 'Début de la pose de la bande en carreaux'],
  ['09-carrelage-mur.jpg', 471, 1020, 'Carrelage posé le long de la façade'],
  ['10-carrelage-joints.jpg', 471, 1020, 'Carrelage neuf raccordé à l’existant'],
  ['11-bande-finie.jpg', 471, 1020, 'Bande en carreaux terminée'],
  ['12-bande-entree.jpg', 471, 1020, 'L’allée d’entrée terminée'],
  ['13-peinture-portes.jpg', 1020, 471, 'Reprise des façades et des portes'],
  ['14-protection-portes.jpg', 471, 1020, 'Encadrements protégés pendant la peinture'],
  ['15-portes-reprise.jpg', 471, 1020, 'Portes en cours de reprise'],
  ['16-cour-protections.jpg', 471, 1020, 'La cour pendant les finitions'],
  ['17-cour-lumiere.jpg', 471, 1020, 'Façades repeintes côté cour'],
  ['18-facade-fenetre.jpg', 471, 1020, 'Façade repeinte et sol carrelé'],
  ['19-facade-pignon.jpg', 471, 1020, 'Pignon repeint'],
  ['20-allee-laterale.jpg', 471, 1020, 'Allée latérale terminée'],
  ['21-cour-arriere.jpg', 471, 1020, 'Cour arrière carrelée'],
]);

export const PROJECTS: Project[] = [
  {
    slug: 'quai-abatta',
    title: 'Construction d’un quai de bateau',
    category: 'Ouvrage maritime',
    place: 'Abatta, Abidjan',
    year: 2026,
    featured: true,
    cover: QUAI[9].src,
    gallery: QUAI,
    summary:
      'Un ponton en bois sur pieux et un escalier d’accès en béton armé, construits sur la berge de la lagune Ébrié, au pied de villas.',
    body: [
      'Le projet relie des villas à la lagune Ébrié. Il réunit deux ouvrages : un ponton en bois, posé sur pieux, qui avance sur l’eau, et un escalier en béton armé qui descend de la berge jusqu’au ponton.',
      'Les photos suivent le chantier dans l’ordre, des pieux plantés dans la lagune jusqu’aux dernières marches carrelées.',
    ],
    steps: [
      { title: 'Les pieux', text: 'Des tubes PVC remplis de béton servent de pieux. Plantés dans la lagune, ils portent tout l’ouvrage.', shots: [0] },
      { title: 'L’ossature', text: 'Une ossature en bois relie les pieux entre eux et reçoit les premières lames.', shots: [1] },
      { title: 'Le platelage', text: 'Les lames sont posées une à une, de la berge vers le large.', shots: [2, 3] },
      { title: 'La finition', text: 'Le bois reçoit une lasure rouge acajou et des cornières métalliques protègent les rives. À terre, des bordures en parpaings dessinent l’accès.', shots: [4, 8] },
      { title: 'L’escalier', text: 'Un escalier en béton armé, tenu par des murets latéraux, descend de la berge au ponton. Il est ensuite revêtu d’un carrelage grès gris clair.', shots: [5, 6, 7, 9, 10] },
    ],
    services: ['Génie civil & VRD', 'Gros œuvre', 'Second œuvre & finitions'],
  },
  {
    slug: 'dalle-ebimpe',
    title: 'Réalisation d’une dalle à hourdis',
    category: 'Gros œuvre',
    place: 'Ebimpé',
    cover: DALLE[4].src,
    gallery: DALLE,
    summary:
      'Coffrage, hourdis, ferraillage, réseaux et coulage d’une dalle en béton armé, escalier compris, sur un bâtiment en construction à Ebimpé.',
    body: [
      'Le chantier porte sur la dalle d’un bâtiment en construction. Elle est réalisée en hourdis, avec ses poutres, son escalier en béton et les réseaux noyés dans l’épaisseur.',
      'Les photos suivent le chantier dans l’ordre, du coffrage posé sur les murs jusqu’à la dalle coulée.',
    ],
    steps: [
      { title: 'Le coffrage', text: 'Un coffrage en bois est posé sur les murs en agglos. Il dessine les poutres et laisse dépasser les attentes des poteaux.', shots: [0, 1] },
      { title: 'Les hourdis', text: 'Les hourdis sont posés rang par rang entre les poutrelles, sur toute la surface du plancher.', shots: [2] },
      { title: 'Ferraillage et réseaux', text: 'Un treillis soudé couvre les hourdis. Les gaines électriques et les réservations en PVC sont placées avant le coulage.', shots: [3, 4] },
      { title: 'L’escalier', text: 'L’escalier en béton est coffré et coulé avec la dalle.', shots: [5] },
      { title: 'Le coulage', text: 'La dalle est coulée. Les attentes restent en place pour le niveau suivant.', shots: [6] },
    ],
    services: ['Gros œuvre', 'Génie civil & VRD'],
  },
  {
    slug: 'rehabilitation-abatta',
    title: 'Réfection des sols et des façades d’une résidence',
    category: 'Réhabilitation',
    place: 'Abatta, Abidjan',
    cover: REHAB[11].src,
    gallery: REHAB,
    summary:
      'Reprise des sols extérieurs, des façades et des portes d’une résidence à Abatta : tranchées, hérisson, chapes, carrelage et peinture.',
    body: [
      'Le chantier remet en état les abords et les façades d’une résidence. Les anciens revêtements sont déposés au pied des murs, le sol est refait couche par couche, puis carrelé. Les façades et les portes sont reprises.',
      'Les photos suivent le chantier dans l’ordre, de la dépose jusqu’aux allées terminées.',
    ],
    steps: [
      { title: 'La dépose', text: 'L’ancien revêtement est retiré au pied des façades. Une tranchée est ouverte le long des murs.', shots: [0, 1] },
      { title: 'Le hérisson', text: 'Un lit de pierres est mis en place au fond de la tranchée pour assainir et porter le nouveau sol.', shots: [2, 3] },
      { title: 'Les chapes', text: 'Une forme en sable puis une chape sont réalisées, le long des murs et dans l’allée centrale.', shots: [4, 5, 6] },
      { title: 'Le carrelage', text: 'Le carrelage neuf est posé et raccordé à l’existant. Une bande en carreaux façon brique marque l’allée d’entrée.', shots: [7, 8, 9, 10, 11] },
      { title: 'Façades et portes', text: 'Les façades sont repeintes. Les portes sont reprises, encadrements protégés pendant les travaux.', shots: [12, 13, 14, 15, 16, 17, 18, 19, 20] },
    ],
    services: ['Gros œuvre', 'Second œuvre & finitions'],
  },
  {
    slug: 'cypecad-dalles-post-tension',
    title: 'Dimensionnement CYPECAD — dalles post-tension et réticulées',
    category: 'Structure',
    cover: `${BASE}/cypecad-dalles-post-tension/${n(1)}`,
    gallery: shots('cypecad-dalles-post-tension', [
      [n(1), 931, 804, 'Modèle 3D de la structure'],
      [n(2), 1600, 794, 'Maquette filaire de l’ossature'],
      [n(3), 1600, 824, 'Câbles de post-tension dans la dalle'],
      [n(4), 1416, 952, 'Vue en plan de la dalle et des câbles'],
      [n(5), 1600, 747, 'Flèches de la dalle'],
      [n(6), 1600, 837, 'Cartographie de résultats sur la dalle'],
      [n(7), 1525, 274, 'Sections de ferraillage'],
    ]),
    summary:
      'Dimensionnement de bâtiments R+3 et R+4 avec sous-sol, sur dalles post-tensionnées et dalles réticulées alvéolaires, selon l’Eurocode 2.',
    body: [
      'L’étude porte sur deux bâtiments, l’un en R+3, l’autre en R+4, chacun avec un sous-sol. Les planchers associent deux techniques : la dalle post-tensionnée, armée de câbles mis en tension, et la dalle réticulée alvéolaire.',
      'La structure est modélisée et calculée sous CYPECAD, avec des vérifications conformes à l’Eurocode 2.',
    ],
    services: ['Ingénierie structure', 'Études techniques'],
    tools: ['CYPECAD 2025', 'Eurocode 2'],
  },
  {
    slug: 'villa-r1-sous-sol',
    title: 'Villa R+1 avec sous-sol — conception complète',
    category: 'Conception',
    cover: `${BASE}/villa-r1-sous-sol/${n(1)}`,
    gallery: shots('villa-r1-sous-sol', [
      [n(1), 1600, 756, 'Modèle de structure : poteaux et poutres'],
      [n(2), 1600, 749, 'Diagrammes d’efforts dans la structure'],
    ]),
    summary:
      'Conception architecturale, étude de structure, aménagement extérieur et lots techniques — plomberie et électricité — pour une villa R+1 avec sous-sol.',
    body: [
      'Le projet couvre toute la conception d’une villa : le dessin architectural, le bureau d’études structure, l’aménagement des extérieurs et les lots techniques de plomberie et d’électricité.',
      'Les vues ci-dessous montrent le modèle de structure et les efforts calculés dans les éléments porteurs.',
    ],
    services: ['Architecture & conception', 'Ingénierie structure', 'Paysage, piscines & extérieurs', 'Fluides, énergie & domotique'],
  },
  {
    slug: 'maison-r2-etude-3d',
    title: 'Maison individuelle R+2 — étude économique et 3D',
    category: 'Conception',
    cover: `${BASE}/maison-r2-etude-3d/${n(1)}`,
    gallery: shots('maison-r2-etude-3d', [
      [n(1), 1280, 720, 'Façade sur rue'],
      [n(2), 1280, 914, 'Perspective sur rue'],
      [n(3), 1280, 1227, 'Perspective d’angle'],
      [n(4), 1280, 929, 'Autre vue de la maison'],
      [n(5), 1280, 927, 'Vue plongeante sur l’entrée'],
      [n(6), 1215, 1280, 'Façade principale'],
    ]),
    summary:
      'Une maison R+2 étudiée du plan à l’image : modélisation 3D, plans d’exécution et étude économique complète.',
    body: [
      'Le projet réunit trois volets : la maquette 3D de la maison, ses plans d’exécution et une étude économique complète de l’ouvrage.',
      'Le travail a été mené avec Revit, SketchUp et AutoCAD.',
    ],
    services: ['Architecture & conception', 'BIM & visualisation 3D', 'Études techniques'],
    tools: ['Revit', 'SketchUp', 'AutoCAD'],
  },
  {
    slug: 'bilan-puissance-dialux',
    title: 'Bilan de puissance d’un bâtiment R+4 — DIALux',
    category: 'Électricité',
    cover: `${BASE}/bilan-puissance-dialux/${n(1)}`,
    gallery: shots('bilan-puissance-dialux', [
      [n(1), 1280, 771, 'Simulation de l’éclairage d’un étage'],
      [n(2), 1280, 806, 'Modèle du bâtiment sous DIALux'],
      [n(3), 1280, 782, 'Simulation du rez-de-chaussée'],
      [n(4), 1280, 787, 'Courbes d’éclairement en plan'],
      [n(5), 1280, 623, 'Plans d’implantation : rez-de-chaussée et étage courant'],
    ]),
    summary:
      'Étude d’éclairage et bilan de puissance électrique d’un bâtiment R+4, avec un dimensionnement des installations adapté aux besoins en lumière.',
    body: [
      'L’éclairage des espaces est simulé sous DIALux. Les résultats servent à dimensionner les installations selon les besoins en luminosité, puis à établir le bilan de puissance électrique du bâtiment.',
    ],
    services: ['Fluides, énergie & domotique', 'Études techniques'],
    tools: ['DIALux'],
  },
  {
    slug: 'salle-de-reunion',
    title: 'Salle de réunion — rendu photoréaliste',
    category: 'Rendu 3D',
    cover: `${BASE}/salle-de-reunion/${n(1)}`,
    gallery: shots('salle-de-reunion', [
      [n(1), 1280, 720, 'Vue d’ensemble de la salle'],
      [n(2), 1080, 756],
      [n(3), 960, 540],
      [n(4), 960, 540],
      [n(5), 1080, 572],
      [n(6), 1080, 625],
      [n(7), 1280, 805],
      [n(8), 1280, 720],
      [n(9), 960, 540],
    ]),
    summary:
      'Modélisation 3D et rendus photoréalistes d’une salle de réunion, avec un travail soigné sur la lumière et les matériaux.',
    body: [
      'Les rendus donnent à voir l’espace avant les travaux : mobilier, lumière, matériaux et ambiance générale.',
    ],
    services: ['Architecture d’intérieur', 'BIM & visualisation 3D'],
    tools: ['SketchUp', 'V-Ray', 'Enscape'],
  },
  {
    slug: 'cabinet-medical',
    title: 'Cabinet médical — rendu photoréaliste',
    category: 'Rendu 3D',
    cover: `${BASE}/cabinet-medical/${n(1)}`,
    gallery: shots('cabinet-medical', [
      [n(1), 1600, 900, 'Couloir et espace d’attente'],
      [n(2), 1600, 900, 'Coin attente vitré'],
      [n(3), 1600, 900, 'Salle de soins'],
      [n(4), 1600, 900, 'Bureau de consultation'],
    ]),
    summary:
      'Modélisation 3D et rendus d’un espace médical moderne, avec un soin particulier pour l’éclairage et l’ergonomie.',
    services: ['Architecture d’intérieur', 'BIM & visualisation 3D'],
    tools: ['SketchUp', 'Lumion', 'V-Ray'],
  },
  {
    slug: 'cadex-senegal',
    title: 'Projet CADEX — Sénégal',
    category: 'Structure',
    place: 'Sénégal',
    cover: `${BASE}/cadex-senegal/${n(1)}`,
    gallery: shots('cadex-senegal', [
      [n(1), 1048, 802, 'Modèle de structure : poteaux, poutres et semelles'],
      [n(2), 1057, 774, 'Ossature et semelles isolées'],
      [n(3), 866, 804, 'Structure sur deux niveaux'],
      [n(4), 1000, 728, 'Ossature à plusieurs travées'],
      [n(5), 1005, 710, 'Modèle à voiles et dalle'],
    ]),
    summary:
      'Étude technique présentée en planches : organisation de la structure et lecture des détails d’exécution, pour un projet au Sénégal.',
    services: ['Ingénierie structure', 'Études techniques'],
  },
  {
    slug: 'structure-mixte',
    title: 'Structure mixte',
    category: 'Structure',
    cover: `${BASE}/structure-mixte/${n(1)}`,
    gallery: shots('structure-mixte', [[n(1), 1179, 1554, 'Ossature en béton armé et charpente métallique']]),
    summary:
      'Une structure qui associe plusieurs systèmes porteurs pour optimiser la stabilité, la portée et la performance de l’ensemble.',
    body: [
      'Ici, une ossature en béton armé et une charpente métallique travaillent ensemble, chacune là où elle sert le mieux la stabilité et la portée.',
    ],
    services: ['Ingénierie structure', 'Études techniques'],
  },
  {
    slug: 'etude-economique-structure-mixte',
    title: 'Étude économique d’une structure mixte',
    category: 'Étude économique',
    cover: `${BASE}/etude-economique-structure-mixte/${n(1)}`,
    gallery: shots('etude-economique-structure-mixte', [
      [n(1), 905, 553, 'Modèle 3D de la structure'],
      [n(2), 506, 276, 'Ossature béton et charpente métallique'],
      [n(3), 1373, 388, 'Élévation du modèle'],
      [n(4), 1600, 851, 'Simulation au vent : cartographie des pressions'],
      [n(5), 1600, 773, 'Vérification des pièces métalliques'],
      [n(6), 1357, 676, 'Pied de poteau et ancrages'],
      [n(7), 1383, 718, 'Contraintes et déplacements'],
    ]),
    summary:
      'Comparaison technico-économique d’une structure mixte : options constructives, sections et impact sur le budget.',
    body: [
      'L’étude compare plusieurs façons de construire le même ouvrage. Le métré et l’analyse de coût montrent, option par option, ce que chaque choix de section change sur le budget.',
    ],
    services: ['Études techniques', 'Ingénierie structure'],
  },
  {
    slug: 'hangar-metallique',
    title: 'Hangar métallique sur Advance Steel',
    category: 'Charpente métallique',
    cover: `${BASE}/hangar-metallique/${n(1)}`,
    gallery: shots('hangar-metallique', [
      [n(1), 1548, 585, 'Vue d’ensemble de la charpente'],
      [n(2), 1162, 618, 'Maquette complète du hangar'],
      [n(3), 1600, 803, 'Couverture et portiques'],
      [n(4), 1600, 902, 'Pieds de poteaux et tiges d’ancrage'],
      [n(5), 1600, 807, 'Contreventements'],
      [n(6), 1600, 864, 'Détail de liaison'],
      [n(7), 1241, 786, 'Assemblage poutre-poteau'],
    ]),
    summary:
      'Modélisation et détaillage d’un hangar métallique : assemblages, vues de fabrication et documents techniques pour la production et le montage.',
    services: ['Ingénierie structure', 'BIM & visualisation 3D'],
    tools: ['Advance Steel'],
  },
  {
    slug: 'projet-r2-sous-sol',
    title: 'Projet R+2 avec sous-sol',
    category: 'Structure',
    cover: `${BASE}/projet-r2-sous-sol/${n(1)}`,
    gallery: shots('projet-r2-sous-sol', [[n(1), 1180, 890, 'Modèle de structure en béton armé']]),
    summary:
      'Étude d’un bâtiment R+2 avec sous-sol : organisation des niveaux, choix structurels et cohérence d’ensemble, en béton armé.',
    services: ['Ingénierie structure', 'Architecture & conception'],
  },
];
