# AM+ Engineering : contexte du projet

À lire en premier à chaque reprise. Ce fichier dit où on en est, ce qui est fait et ce qui reste, pour ne pas refaire deux fois le même travail.
Dernière mise à jour : 28 novembre 2026.

## Le projet
- **Client** : site vitrine d'AM+ Engineering (le « + » est un symbole), cabinet BTP, construction et architecture en Côte d'Ivoire. Le fondateur est un ami de l'utilisateur, avec un double diplôme d'architecte et d'ingénieur d'État.
- **Données de démonstration** : numéros, adresse, RCCM, projets et avis sont fictifs, en attendant les vraies informations.
- **Technique** : Astro 7 (statique), TypeScript, Three.js 0.187, GSAP + ScrollTrigger, Lenis.
- **Design** : `DESIGN.md` (inspiré de SpaceX), plus des sections claires (`.light` / `.paper`) et un accent or `#eaab51` tiré du logo.
- **Logo** (28/11) : le client ne veut plus de « + ». Monogramme or `public/logo/am-mark.png` (tiré du logo client, + effacé) + logotype texte « AM Engineering / Architecture · Ingénierie BTP » composé dans `src/components/Logo.astro` (tons white / dark). Favicon et icône iPhone refaits sans le +. Anciennes images gardées dans `public/logo/`.
- **Développement** : `npm run dev`, l'aperçu tourne sur le port 4322. Build : `npx astro build` (41 pages).

## Pages (toutes construites)
- **Accueil** : `/`
- **Expertises** : `/services` et `/services/[slug]` (16 services)
- **Réalisations** : `/realisations` et `/realisations/[slug]` (9 projets)
- **Simulateur 3D** : `/configurateur`
- **Visite** :
  - `/visite` : visite 360° en photos réelles
  - `/visite/maquette` : ancienne maquette 3D, mise de côté
- **Formulaires et outils** : `/devis`, `/rendez-vous`, `/suivi` (démo : AME-2026-0142 / PIN 2026), `/outils`, `/contact`, `/avis`
- **Pages légales et institutionnelles** : `/a-propos`, `/mentions-legales`, `/confidentialite`, `404`

## Fait
- **Accueil, simulation de chantier au défilement** (`src/scripts/construction.ts`) :
  - les 10 étapes de construction, avec hologramme, toupie, ouvriers, grue, pluie, coupe « Sous la peau », voiture la nuit et lever de soleil ;
  - à la fin, on peut faire glisser pour tourner autour de la maison, et un clic ouvre le simulateur.
- **Visite 360°** (`src/scripts/pano.ts`, `src/data/tour.ts`, `src/pages/visite/index.astro`) :
  - 11 pièces en photos réelles Poly Haven (CC0, démo), en versions 8K, 4K, 1K et vignette dans `public/pano/` (29 Mo) ;
  - transition « pas en avant », mini-plan discret, curseur jour/éclairage sur l'étage en chantier (correction de 3,2° entre les deux photos) ;
  - comparateur « Conception / Réalisation » (esquisse ou maquette calculées depuis la photo) ;
  - gyroscope et mode VR carton sur téléphone, WebXR pour les casques ;
  - corrections du 27/11 :
    - points jaunes d'information masqués (`SHOW_POIS = false`, les textes restent dans `tour.ts`) ;
    - les flèches de passage remplacées par des traces de pas discrètes « Aller à la terrasse… » ;
    - plus de rotation automatique ;
    - glisser à la souris écouté sur toute la fenêtre et 1,6× plus rapide ;
    - flèches du clavier ↑ ↓ ← → et + / − (on maintient pour tourner) ;
    - pavé de boutons de rotation à l'écran pour les ordinateurs sans écran tactile.

- **Visite 360°, pavé tactile** : en plein écran, deux doigts tournent la vue et le pincement zoome. Hors plein écran, la page défile normalement ; on sort du plein écran avec Échap.
- **Accueil, étape finale « rendu réaliste »** (27/11) :
  - après « À votre tour », un rideau doré fait passer la maquette 3D à une photo réaliste générée par IA ;
  - l'image a été générée avec Canva à partir d'une capture de l'image finale ; le logo de la voiture est flouté ;
  - fichiers : `public/img/villa-rendu-ia.jpg` et `public/img/villa-rendu-ia-960.jpg` ;
  - le rideau est piloté par le défilement : une fois « À votre tour » atteint, continuer à défiler fait passer de la 3D à la photo, puis la photo reste affichée un moment avant la section suivante ;
  - la section `.build` fait 1800vh : 0 à 83 % pour le chantier (1500vh), 86 à 95,5 % pour le rideau, puis la pause sur la photo. L'utilisateur ne veut pas de déclenchement à la minuterie ;
  - un sélecteur « Rendu réaliste / Maquette 3D » permet de revenir à la 3D pour tourner autour de la maison ;
  - l'image IA ressemble à la maquette mais ne la superpose pas au pixel près. Si la maquette change, il faut régénérer l'image : capture finale, puis génération Canva avec la capture comme référence.

- **Accueil, étape « Sous la peau »** (27/11) :
  - la villa n'est plus découpée : elle devient translucide ;
  - les réseaux poussent depuis le sol :
    - eau : compteur SODECI dans un regard en limite de lot, tranchée, réserve 1 000 L + surpresseur à l'arrière, colonne montante dans la gaine technique, cuisine, WC et salle de bain, eau chaude depuis le chauffe-eau ;
    - évacuation : chute PVC, regard, fosse septique et puisard ;
    - électricité : coffret CIE sur pilier, câble enterré, tableau près de l'entrée, éclairage au plafond, prises, terre ;
  - des étiquettes nomment chaque équipement ;
  - code : bloc « Sous la peau » de `src/scripts/construction.ts` (`setGhost`, `tube`, `eqOut` / `eqIn`, `netLabels`) ;
  - caméra recadrée aux clés 0.755 et 0.79.

- **Simulateur 3D** (`/configurateur`, 27/11) :
  - six types de construction, inspirés des typologies ivoiriennes, chacun généré en 3D avec ses propres réglages (surface, niveaux, toiture par défaut) :
    - villa basse en L avec cour et pergola ;
    - villa duplex ou triplex ;
    - duplex jumelés (2 logements, mur mitoyen) ;
    - maisons en bande (4 logements décalés) ;
    - cour commune (6 logements autour d'une cour arborée, coursive si R+1) ;
    - immeuble R+2 à R+5 (balcons, commerces au RDC en option, cage d'escalier, ascenseur dès R+4, parking) ;
  - estimation : coefficient par type (`typeFactor`), ascenseur, nombre de logements et prix par logement ;
  - le soleil (heure, mois, animation) est passé dans le panneau de droite : l'image est dégagée ;
  - commandes : glisser à la souris, deux doigts sur le pavé tactile pour tourner, pincer ou molette pour zoomer, flèches du clavier, pavé de boutons ↑ ↓ ← → + − en bas à droite. Pas de plein écran (choix de l'utilisateur). La boussole suit la caméra ;
  - lien partageable : paramètre `t` pour le type, `sh` pour les commerces.

## À faire plus tard (demandé par l'utilisateur)
- **Maquette 3D** (`/visite/maquette`) : on la laisse telle quelle pour l'instant, à retravailler plus tard.
- **Performance** : la simulation de l'accueil rame ou bugue quand on défile très vite, sur le portable de l'utilisateur (Intel UHD 620).
  - Pistes : comparer avec la version de production (`npx astro build && npx astro preview`), mesurer images/seconde et mémoire, alléger les ombres, la pluie et les instances, limiter le pixel ratio.
  - Le serveur de développement est plus lent que la production, mais la 3D elle-même consomme aussi.
- **Assistant IA** : code conservé dans `src/components/Assistant.astro` et `src/scripts/assistant.ts`, retiré du site jusqu'à la fin du projet.
- **Visite 360°** :
  - remplacer les photos de démo par les vraies photos du cabinet (caméra 360° HDR, jour + nuit au même trépied), puis replacer les traces de pas dans `tour.ts` ;
  - Gaussian Splatting pour un mode « marcher librement » (option) ;
  - tester gyroscope et VR sur un vrai téléphone, ce qui demande un site en HTTPS, donc en ligne.
- **Vraies données** : téléphones, adresse, RCCM, projets, équipe, nom du fondateur.

## Préférences de l'utilisateur
- **Langue** : il écrit en français et veut des réponses en français.
- **Lumière** : il n'aime pas les sites trop sombres et préfère alterner sombre et clair.
- **Interface** : ni curseur en croix, ni écran de chargement, ni points jaunes clignotants. Il veut une interface discrète, qui ne cache pas l'image.
- **Contrôles** : tout doit marcher à la souris et au clavier, pas seulement au tactile.
- **Mémoire** : il oublie facilement, d'où ce fichier à tenir à jour à la fin de chaque session.
