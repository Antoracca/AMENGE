// Visite 360° de démonstration : photos réelles Poly Haven (CC0), pièces issues de plusieurs maisons.
// yaw : degrés, 0 = centre de la photo, positif vers la droite. pitch : positif vers le haut.
import type { PanoScene } from '../scripts/pano';

export const TOUR: PanoScene[] = [
  {
    id: 'jardin', go: 'au jardin', label: 'Jardin & piscine', file: 'pool', yaw0: 40, radius: 12, plan: [58, 87], heading: 180,
    links: [
      { to: 'terrasse', yaw: 88, pitch: -3, dist: 5, arrive: 125 },
      { to: 'cour', yaw: -92, pitch: -3, dist: 6, arrive: -60 },
    ],
    pois: [
      { yaw: 66, pitch: 9, title: 'Paillote', text: 'Charpente en bois et toit de chaume tressé : de l’ombre fraîche pour les fins d’après-midi.' },
      { yaw: 18, pitch: -32, title: 'Piscine 10 × 5 m', text: 'Filtration au sel, margelles en pierre reconstituée antidérapante, éclairage LED immergé.' },
      { yaw: -100, pitch: 24, title: 'Jardin tropical', text: 'Palmiers et massifs adaptés au climat, arrosage goutte-à-goutte programmé.' },
    ],
  },
  {
    id: 'terrasse', go: 'à la terrasse', label: 'Terrasse couverte', file: 'veranda', yaw0: 0, radius: 4, plan: [55, 72], heading: 180,
    links: [
      { to: 'jardin', yaw: 2, pitch: -12, dist: 5, arrive: 40 },
      { to: 'sejour', yaw: 150, pitch: -8, dist: 4, arrive: 10 },
    ],
    pois: [
      { yaw: -45, pitch: 6, title: 'Barbecue maçonné', text: 'Foyer en briques réfractaires intégré au mur, avec hotte et conduit de fumée.' },
      { yaw: -12, pitch: 50, title: 'Débord de dalle de 3 m', text: 'Il protège la terrasse du soleil de midi et des pluies battantes de la saison humide.' },
      { yaw: 45, pitch: -45, title: 'Grès cérame 60 × 60', text: 'Antidérapant, posé sur une chape avec une pente de 1,5 % vers le jardin.' },
    ],
  },
  {
    id: 'sejour', go: 'au séjour', label: 'Séjour', file: 'wooden_lounge', yaw0: 10, radius: 6, plan: [39, 50], heading: 0,
    links: [
      { to: 'terrasse', yaw: -95, pitch: -8, dist: 4, arrive: -30 },
      { to: 'repas', yaw: 72, pitch: -8, dist: 4, arrive: -10 },
      { to: 'chambre', yaw: -165, pitch: -8, dist: 4, arrive: 50 },
    ],
    pois: [
      { yaw: 34, pitch: 4, title: 'Mur en pierre sèche', text: 'Il intègre la cheminée et l’écran. La pierre garde la fraîcheur de la nuit dans la journée.' },
      { yaw: -2, pitch: 32, title: 'Plafond à claire-voie', text: 'Des lames de bois espacées cassent la réverbération et cachent l’éclairage.' },
      { yaw: -60, pitch: -40, title: 'Parquet chêne massif', text: 'Huilé, posé flottant sur une sous-couche acoustique.' },
    ],
  },
  {
    id: 'repas', go: 'à la salle à manger', label: 'Salle à manger', file: 'cayley_interior', yaw0: -10, radius: 5, plan: [68, 52], heading: 180,
    links: [
      { to: 'sejour', yaw: -152, pitch: -6, dist: 4, arrive: 10 },
      { to: 'cuisine', yaw: 172, pitch: -6, dist: 4, arrive: 0 },
      { to: 'jardin', yaw: 12, pitch: -14, dist: 6, arrive: 40 },
    ],
    pois: [
      { yaw: -30, pitch: 6, title: 'Baie aluminium', text: 'Rupture de pont thermique et double vitrage feuilleté : moins de chaleur, moins de bruit, plus de sécurité.' },
      { yaw: 48, pitch: 55, title: 'Plafond en lames cintrées', text: 'Bois traité contre les termites, posé sur une ossature légère suspendue.' },
      { yaw: 75, pitch: 2, title: 'Barbecue encastré', text: 'Avec hotte et tirage naturel : on grille à l’abri de la pluie.' },
      { yaw: -125, pitch: -24, title: 'Table de 8 couverts', text: 'Placée dans l’axe de la vue, à deux pas de la cuisine.' },
    ],
  },
  {
    id: 'cuisine', go: 'à la cuisine', label: 'Cuisine ouverte', file: 'brown_photostudio_02', yaw0: 170, radius: 5, plan: [89, 52], heading: 0,
    links: [
      { to: 'repas', yaw: -112, pitch: -10, dist: 4, arrive: -10 },
    ],
    pois: [
      { yaw: -152, pitch: -12, title: 'Îlot central', text: 'Plan de travail en bois massif, rangements des deux côtés.' },
      { yaw: -166, pitch: 20, title: 'Suspensions', text: 'Ampoules à filament LED au-dessus de l’îlot, sur variateur.' },
      { yaw: 135, pitch: -14, title: 'Niche électroménager', text: 'Prises dédiées et arrivée d’eau prévues dès le gros œuvre.' },
      { yaw: 40, pitch: 14, title: 'Verrière d’atelier', text: 'Grands châssis à petits bois : une lumière égale toute la journée.' },
      { yaw: -100, pitch: 52, title: 'Poutres apparentes', text: 'Structure métallique laissée visible, peinte en noir mat.' },
    ],
  },
  {
    id: 'entree', go: 'à l’entrée', label: 'Entrée', file: 'lebombo', yaw0: 15, radius: 4, plan: [46, 19], heading: 0,
    links: [
      { to: 'cour', yaw: -17, pitch: -10, dist: 4, arrive: -25 },
      { to: 'suite', yaw: -62, pitch: -8, dist: 4, arrive: 30 },
      { to: 'repas', yaw: -165, pitch: -8, dist: 4, arrive: -10 },
      { to: 'chantier', yaw: -126, pitch: -14, dist: 3, arrive: 0 },
    ],
    pois: [
      { yaw: 40, pitch: 6, title: 'Grande baie protégée', text: 'Orientée pour la lumière, sans le soleil direct de l’après-midi.' },
      { yaw: 98, pitch: 18, title: 'Pièce livrée nue', text: 'Murs, sols, éclairage et prises sont prêts. Elle peut être meublée virtuellement pour la visite.' },
      { yaw: 100, pitch: -40, title: 'Sol stratifié chêne clair', text: 'Résistant aux rayures, il reflète la lumière naturelle loin dans la pièce.' },
    ],
  },
  {
    id: 'suite', go: 'à la suite parentale', label: 'Suite parentale', file: 'hotel_room', yaw0: 60, radius: 4, plan: [68, 20], heading: 90,
    links: [
      { to: 'entree', yaw: -155, pitch: -10, dist: 4, arrive: 118 },
      { to: 'bain', yaw: 160, pitch: -8, dist: 3, arrive: -20 },
    ],
    pois: [
      { yaw: 100, pitch: -12, title: 'Tête de lit intégrée', text: 'Rangements et liseuses encastrés, éclairage indirect.' },
      { yaw: 30, pitch: 30, title: 'Corniche lumineuse', text: 'LED 2 700 K au-dessus des rideaux : le soir, la façade s’éclaire doucement.' },
      { yaw: -150, pitch: 30, title: 'Climatisation gainable', text: 'Bouches discrètes dans le faux plafond, une seule unité extérieure, silence total.' },
    ],
  },
  {
    id: 'bain', go: 'à la salle de bain', label: 'Salle de bain', file: 'modern_bathroom', yaw0: -20, radius: 3, plan: [89, 20], heading: 0,
    links: [
      { to: 'suite', yaw: 120, pitch: -10, dist: 3, arrive: -20 },
    ],
    pois: [
      { yaw: -150, pitch: -10, title: 'Douche à l’italienne', text: 'Receveur extra-plat, paroi fixe, caniveau linéaire : ni seuil, ni marche.' },
      { yaw: 25, pitch: 12, title: 'Fenêtre de toit', text: 'Lumière zénithale et ventilation naturelle : la pièce sèche vite.' },
      { yaw: 75, pitch: -30, title: 'WC suspendu', text: 'Bâti-support encastré : sol dégagé, entretien facile.' },
      { yaw: -60, pitch: -50, title: 'Grès effet pierre 60 × 120', text: 'Grands formats, joints fins, même carreau au sol et aux murs.' },
    ],
  },
  {
    id: 'chambre', go: 'à la chambre d’amis', label: 'Chambre d’amis', file: 'relax_inn_seaview_suite', yaw0: 50, radius: 4.5, plan: [13, 48], heading: 270,
    links: [
      { to: 'sejour', yaw: 172, pitch: -8, dist: 4, arrive: 60 },
    ],
    pois: [
      { yaw: 35, pitch: -4, title: 'Balcon vue mer', text: 'Baie coulissante sur balcon filant, garde-corps en acier galvanisé.' },
      { yaw: 82, pitch: 24, title: 'Lanterne en fer forgé', text: 'Fabriquée par un artisan local, sur variateur.' },
      { yaw: 116, pitch: 9, title: 'Climatiseur inverter', text: 'Il module sa puissance au lieu de s’arrêter et repartir : moins de bruit, moins de consommation.' },
      { yaw: -140, pitch: 4, title: 'Placards intégrés', text: 'Toute hauteur, en menuiserie sur mesure.' },
    ],
  },
  {
    id: 'cour', go: 'à la cour', label: 'Cour & garage', file: 'courtyard_night', yaw0: -20, radius: 10, plan: [20, 17], heading: 0,
    links: [
      { to: 'entree', yaw: 155, pitch: -6, dist: 5, arrive: 163 },
      { to: 'jardin', yaw: -72, pitch: -4, dist: 6, arrive: 40 },
    ],
    pois: [
      { yaw: 10, pitch: 2, title: 'Double garage', text: 'Portes sectionnelles motorisées, deux véhicules et un atelier.' },
      { yaw: -165, pitch: 9, title: 'Abri voiture', text: 'Charpente métallique et bac acier, eaux de pluie récupérées.' },
      { yaw: 40, pitch: -40, title: 'Pavés autobloquants', text: 'Ils laissent la pluie s’infiltrer et se remplacent un à un.' },
      { yaw: 122, pitch: 12, title: 'Éclairage de façade', text: 'Appliques basse consommation sur détecteur : la cour s’éclaire à votre arrivée.' },
    ],
  },
  {
    id: 'chantier', go: 'à l’étage', label: 'Étage en finition', file: 'unfinished_office', alt: 'unfinished_office_night', altYaw: -3.2, altLabel: ['Jour', 'Éclairage'], yaw0: -10, radius: 4, plan: [89, 87], heading: 0,
    links: [
      { to: 'entree', yaw: -127, pitch: -8, dist: 3, arrive: 15 },
    ],
    pois: [
      { yaw: 25, pitch: 60, title: 'Plafond tendu lumineux', text: 'Toile tendue rétroéclairée. Passez le curseur sur « Éclairage » pour la voir allumée.' },
      { yaw: 34, pitch: -6, title: 'Menuiserie posée', text: 'La porte-fenêtre garde son film de protection jusqu’à la réception des travaux.' },
      { yaw: 82, pitch: -20, title: 'Boîtiers électriques', text: 'Gaines tirées et boîtiers encastrés : tout est contrôlé avant de fermer les murs.' },
      { yaw: -60, pitch: 2, title: 'Enduit au plâtre', text: 'Murs dressés et enduits, prêts pour la peinture.' },
      { yaw: 0, pitch: -55, title: 'Chape brute', text: 'Chape ciment séchée. Un ragréage viendra avant la pose du carrelage.' },
    ],
  },
];

// Plan stylisé (viewBox 300 × 210)
export const PLAN_ROOMS = [
  { label: 'Cour', x: 8, y: 8, w: 104, h: 54, kind: 'out' },
  { label: 'Entrée', x: 112, y: 8, w: 54, h: 64, kind: '' },
  { label: 'Suite', x: 166, y: 8, w: 78, h: 70, kind: '' },
  { label: 'Bain', x: 244, y: 8, w: 48, h: 70, kind: '' },
  { label: 'Chambre', x: 8, y: 62, w: 62, h: 78, kind: '' },
  { label: 'Séjour', x: 70, y: 72, w: 96, h: 68, kind: '' },
  { label: 'Repas', x: 166, y: 78, w: 78, h: 62, kind: '' },
  { label: 'Cuisine', x: 244, y: 78, w: 48, h: 62, kind: '' },
  { label: 'Terrasse', x: 90, y: 140, w: 150, h: 22, kind: '' },
  { label: 'Jardin', x: 8, y: 162, w: 230, h: 40, kind: 'out' },
  { label: '', x: 120, y: 170, w: 100, h: 26, kind: 'water' },
  { label: 'Étage', x: 244, y: 162, w: 48, h: 40, kind: 'up' },
];
