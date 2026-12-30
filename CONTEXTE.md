# AM Engineering : contexte du projet

À lire en premier à chaque reprise. Ce fichier dit où on en est, ce qui est fait et ce qui reste, pour ne pas refaire deux fois le même travail.
Dernière mise à jour : 30 décembre 2026.

## Le projet
- **Client** : site vitrine d'AM Engineering (le « + » a été abandonné), cabinet BTP, construction et architecture en Côte d'Ivoire. Le fondateur est un ami de l'utilisateur, avec un double diplôme d'architecte et d'ingénieur d'État.
- **Vraies données** (depuis le 02/12/2026) : le client les a envoyées par mail (« Instructions », de la part d'Anthony). Les originaux sont dans `docs/client-2026-12-02/` : captures des pôles, référence du bouton WhatsApp, vidéo de la phase 2.
  - Numéro (téléphone et WhatsApp) : +225 07 67 71 26 44.
  - Encore inconnus :
    - l'adresse précise ;
    - l'email (`SITE.email` n'est plus affiché, la valeur reste à confirmer) ;
    - le RCCM et le CC (« communiqués sur demande ») ;
    - les réseaux sociaux (icônes masquées).
  - Portfolio du client : https://brourichard69-lab.github.io/KOFFI-RICHARD/ (dépôt GitHub public brourichard69-lab/KOFFI-RICHARD).
- **Technique** : Astro 7 (statique), TypeScript, Three.js 0.187, GSAP + ScrollTrigger, Lenis.
- **Design** : `DESIGN.md` (inspiré de SpaceX), plus des sections claires (`.light` / `.paper`) et un accent or `#eaab51` tiré du logo.
- **Logo** (28/11) : le client ne veut plus de « + ». Monogramme or `public/logo/am-mark.png` (tiré du logo client, + effacé) + logotype texte « AM Engineering / Architecture · Ingénierie BTP » composé dans `src/components/Logo.astro` (tons white / dark). Favicon et icône iPhone refaits sans le +. Anciennes images gardées dans `public/logo/`.
- **Développement** : `npm run dev`, l'aperçu tourne sur le port 4322. Build : `npx astro build` (35 pages).

## Pages (toutes construites)
- **Accueil** : `/`
- **Expertises** : `/services` et `/services/[slug]` (16 services)
- **Réalisations** : `/realisations` et `/realisations/[slug]` (14 projets)
- **Simulateur 3D** : `/configurateur`
- **Visite** :
  - `/visite` : visite 360° en photos réelles
  - `/visite/maquette` : ancienne maquette 3D, mise de côté
- **Formulaires et outils** : `/devis`, `/rendez-vous`, `/espace-client` (démo : AME-2026-0142 / 2026 ; `/suivi` y redirige), `/outils`, `/contact`, `/avis`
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

## Mise à jour du 02/12/2026 : vraies données du client (3 agents en parallèle)
- **Accueil, hero** :
  - fond blanc demandé par le client : ciel blanc, horizon gris perle, traits bleu nuit `#13233b`, or foncé `#b8862f` (`#8f6420` pour les petits textes) ;
  - les phases nuit et aube sont conservées ;
  - deux boutons : « Demander un devis » vers `/devis`, « Voir nos projets » vers `/realisations` ;
  - `/devis` s'ouvre sur « Démarrer mon projet. », sans promesses chiffrées.
- **Réalisations** (`src/data/projects.ts`) : 13 vrais projets.
  - Le quai de bateau d'Abatta (Abidjan) est mis en avant, avec 11 photos de chantier dans `public/img/projets/quai-abatta/`.
  - Les autres viennent du portfolio : CYPECAD, villa R+1, maison R+2, DIALux, salle de réunion, cabinet médical, CADEX Sénégal, structure mixte, étude économique, hangar Advance Steel, R+2 avec sous-sol, suivi de chantier R+18 à Casablanca.
  - Images optimisées dans `public/img/projets/<slug>/`, avec des vignettes dans `thumbs/`.
  - Les champs facultatifs restent vides : aucun budget, surface ni durée inventés.
- **6 pôles** (liste du client) : ils remplacent les 16 services fictifs (`/services/<slug>`).
  - Slugs : `etudes-ingenierie`, `architecture-conception`, `construction-genie-civil`, `industrie-lots-techniques`, `immobilier-promotion`, `conseil-expertise-formation`.
- **Entreprise** :
  - présentation raccourcie ;
  - équipe de 11 personnes, par fonction et sans noms (`TEAM` dans `site.ts`) ;
  - valeurs : rigueur, qualité, innovation, maîtrise technique ;
  - chiffres affichés : 11 ingénieurs et techniciens, 6 pôles, 12+ projets.
- **Supprimé** : faux avis, fausses statistiques, adresse, horaires, RCCM, « depuis 2016 », carte, KPI inventés, et le « + » dans tous les textes.
- **Badge WhatsApp** (`src/components/WhatsApp.astro`, sur toutes les pages) :
  - il se soulève au-dessus des éléments du bas : bandeau cookies, compteur du chantier, commandes de la visite ;
  - sur `/configurateur`, il passe en bas à gauche.
- **Formulaires** : toujours sans envoi réel. Les demandes ne partent que si `PUBLIC_FORM_ENDPOINT` est défini.

## Phase 2 : section « Nos prestations » (faite le 02/12/2026)
- **Référence** : la vidéo du client (`docs/client-2026-12-02/video/reference-prestations.mp4`, gardée en local, hors Git). Même principe, avec notre propre style.
- **Composant `src/components/Poles.astro`**, placé dans la section « Six pôles, une seule entreprise » de l'accueil (sous-titre « Nos prestations · 6 pôles »).
- **Depuis le 30/12**, les fiches ci-dessous sont remplacées par une pyramide de losanges (voir « Deuxième série de retours »). Le panneau de détail est inchangé.
- **Fiches (ancienne version)** : photo en bichromie bleu nuit qui passe en couleur au survol, pastille ronde blanche avec l'icône (Phosphor Icons duotone, MIT, paquet `@phosphor-icons/core`, composant `PoleIcon.astro` ; plan, compas, grue, usine, immeuble, poignée de main), « Pôle d'expertise », titre, texte court, trois prestations, « Voir le détail ». Des repères d'angle dorés apparaissent au survol.
  - Ordinateur : 3 colonnes.
  - Tablette : 2 colonnes.
  - Téléphone : carrousel à faire glisser, avec points et flèches ; la liste des prestations y est masquée.
- **Panneau de détail** (`<dialog>`) : il glisse depuis la droite sur ordinateur et monte du bas sur téléphone, où on peut le glisser vers le bas pour le fermer.
  - Contenu : en-tête photo, introduction, « Nos expertises » (coches), « Ce que vous recevez », « Comment nous travaillons ».
  - Boutons : « Demander un devis » (`/devis?service=<slug>`, pôle présélectionné), WhatsApp avec un message propre au pôle, lien vers la page du pôle.
  - Navigation : flèches pour passer d'un pôle à l'autre, aussi avec ← → au clavier.
  - Fermeture : Échap, clic sur le fond ou bouton.
  - Le défilement Lenis est mis en pause pendant l'ouverture.
- **Plus aucune numérotation**, à la demande de l'utilisateur. Retirée partout : fiches et panneau des pôles, menu hamburger (01 à 11), méthode, innovations (A à H), étapes et galerie des réalisations, pages des pôles, `/services`.
  - Restent les nombres qui sont des quantités : chiffres clés, effectifs de l'équipe, nombre de photos, compteurs du chantier 3D, échelle de 0 à 10 de `/avis`.

## Hero 3D : sol en goudron (fait le 02/12/2026)
- Le fond « feuille de papier » du début du hero est remplacé par un **vrai sol en enrobé**, à la demande de l'utilisateur.
- `asphaltTextures()` dans `src/scripts/construction.ts` dessine la texture sur un canvas : grain, gravillons clairs et sombres, taches d'usure, quelques fissures. Elle se raccorde sans couture et sert aussi de relief (`bumpMap`).
- Un mélange à grande échelle dans le shader (`onBeforeCompile`) casse la répétition du motif.
- La grille n'est plus qu'un léger tracé à la craie (opacité 0.12).
- Sous la pluie, le goudron devient mouillé et brillant (rugosité de 0.94 à 0.28).
- Le voile blanc derrière le texte du hero est élargi (`.vignette` dans `index.astro`) pour que le texte reste lisible sur le sol plus sombre.

## Nouveau logo (02/12/2026)
- Logo officiel fourni par l'utilisateur (`docs/client-2026-12-02/logo-original.jpg`) : monogramme or « AM » avec immeubles, « AM ENGINEERING », « Architecture • Ingénierie • BTP ».
- Détouré en PNG transparent : `public/logo/logo-am-engineering.png` (texte noir, fonds clairs) et `logo-am-engineering-light.png` (texte blanc, fonds sombres). `Logo.astro` affiche l'un ou l'autre selon `tone`.
- Favicon, icône Apple et `am-mark.png` refaits à partir du monogramme.

## Retours du client (03/12/2026)
- **Menu mobile** : sur téléphone (iPhone 14 Pro Max notamment), le numéro était coupé en bas. Le menu tient maintenant dans l'écran visible (`dvh`), le contact (numéro + WhatsApp) est collé en bas avec la marge de sécurité de l'iPhone, et le menu défile au doigt si besoin (`data-lenis-prevent`). Vérifié en 430×740 et 360×560.
- **Réalisations** : le suivi de chantier R+18 à Casablanca est supprimé (fiche et photos). Il reste 12 projets.
- **Animation des photos** (`[data-pr]`, CSS dans `global.css`, script dans `ui.ts`) : rideau qui s'ouvre de bas en haut, léger zoom arrière et liseré or, au défilement. Grille, photo vedette et galeries des fiches. Seulement clip-path et transform ; l'image est attendue au plus 700 ms avant le dévoilement ; désactivé en mouvement réduit. La visionneuse fait un fondu à chaque photo et n'affiche plus de numéro.

## Carte interactive de la Côte d'Ivoire (20/12/2026)
- **Où** : accueil, section « L'entreprise », à la place de l'ancienne rangée de 4 chiffres. À gauche le titre « Ancrés à Abidjan. Ouverts sur tout le pays. » et les 3 chiffres (11, 6, 12+) ; à droite la carte. La 4e case « Abidjan » de `STATS` n'est plus affichée sur l'accueil (elle reste sur `/a-propos`).
- **Fichiers** : `src/components/CiMap.astro` (carte, villes, styles), `src/scripts/ci-map.ts` (interactions), `src/data/civ-map.ts` (fond de carte généré), `tools/civ-map.py` (générateur, Natural Earth, domaine public, nécessite shapely).
- **Ce qu'elle fait** :
  - le contour du pays se dessine en or, puis une trame de points se dévoile depuis Abidjan, et une onde en repart régulièrement ;
  - pointeur doré sur Abidjan (« Siège · AM Engineering ») avec des ondes discrètes, et des liaisons en arc vers 11 grandes villes (Yamoussoukro, Bouaké, San-Pédro, Korhogo, Daloa, Man, Gagnoa, Abengourou, Bondoukou, Odienné, Grand-Bassam) ;
  - survol, clic, clavier ou puces sous la carte : fiche de la ville (région, rôle, distance à vol d'oiseau depuis Abidjan, cap, coordonnées), arc en surbrillance parcouru par un point lumineux ;
  - tant que le visiteur ne touche à rien, la carte passe d'elle-même d'une grande ville à l'autre ;
  - à la souris : les points s'allument autour du pointeur, coordonnées en direct en haut à droite, légère inclinaison 3D. Pas de curseur en croix (préférence de l'utilisateur) ;
  - fleuves (Comoé, Bandama, Sassandra…), lacs de Kossou et de Buyo, pays voisins, graticule, échelle 100 km, Nord, golfe de Guinée ;
  - sur téléphone, les petites villes n'ont pas d'étiquette (sauf celle choisie) et les puces défilent sur une ligne.
- **Version sombre conservée** (30/12, demande de l'utilisateur) : une version claire a été essayée le 20/12 (commit 4aa4fce), puis abandonnée ; la carte reste sur fond noir.
- **À valider** : les phrases de chaque ville sont volontairement sobres (pas de chiffres de population). Ajouter une ville : une ligne dans `CITIES` de `CiMap.astro` (nom, latitude, longitude, région, rôle, décalage de l'étiquette).

## Deux nouveaux chantiers (09/12/2026)
- Photos envoyées par mail par le client (« Images réalisation »), ajoutées dans `src/data/projects.ts`, juste après le quai :
  - **Dalle à hourdis à Ebimpé** (`/realisations/dalle-ebimpe`, catégorie « Gros œuvre ») : 7 photos, 5 étapes (coffrage, hourdis, ferraillage et réseaux, escalier, coulage).
  - **Réfection des sols et des façades d'une résidence à Abatta** (`/realisations/rehabilitation-abatta`, catégorie « Réhabilitation ») : 21 photos, 5 étapes (dépose, hérisson, chapes, carrelage, façades et portes).
- Images dans `public/img/projets/<slug>/` (originaux du mail, de 1020 à 1080 px, recompressés) avec vignettes dans `thumbs/`.
- Les textes décrivent seulement ce que montrent les photos. Année, surface, durée et budget restent vides.
- Une fiche avec des étapes (`steps`) compte maintenant ses images en « photos » et non en « vues ».
- Il y a désormais 14 réalisations.

- **À faire valider par le client** :
  - les titres et textes des deux nouveaux chantiers (Ebimpé, Abatta) ;
  - la villa R+1 et la maison R+2 sont des projets d'école (HESTIM) dans son portfolio ;
- **Nettoyage** : `assistant.ts` et `Assistant.astro` (inutilisés) contiennent encore d'anciennes données fictives.

## Hero 3D : plus de défilement bloqué (20/12/2026)
- **Retour du client** : devoir défiler jusqu'au bout de l'animation (section de 1800vh) avant de voir la suite gâche l'expérience de ceux qui passent vite.
- **Mode retenu par le client (30/12)** : l'animation se joue seule comme une vidéo, le hero tient dans un écran et la page défile librement. Pause automatique hors écran ou onglet caché. Mouvement réduit : maison terminée affichée directement. Les modes `?hero=video`, `fond` et `defilement` ont été supprimés du code.
- **Durées du lecteur** (`index.astro`) : titre 4,6 s, chantier 46 s, « À votre tour » 2,6 s, rideau vers la photo 2,4 s. Le rideau se déclenche donc au temps dans ces modes.

## Hero 3D : fluidité (20/12/2026)
- **Cause des blocages de quelques secondes** : des shaders recompilés en pleine animation. Mesuré : 25 recompilations, dont 12 à 13 d'un coup à la tombée de la nuit, quand les phares de la voiture et la lumière de la piscine apparaissaient avec leur groupe (Three.js recompile tous les matériaux éclairés si le nombre de lumières change). Aussi : la bascule « translucide » de « Sous la peau », la qualité adaptative qui coupait les ombres (recompilation de tout) et des géométries envoyées au GPU à leur première apparition.
- **Corrigé** (`construction.ts`, bloc « Fluidité ») :
  - nombre de lumières constant : ces lumières sont posées dans la scène, suivent leur groupe et passent à 0 quand il est caché ;
  - tout est compilé et envoyé au GPU avant la première image (les deux variantes de « Sous la peau » comprises) ;
  - la qualité adaptative ne recompile plus rien (niveau 2 : définition 1 et ombres moins souvent) ;
  - ombres en PCF au lieu de PCFSoft, recalculées une image sur deux (une sur trois sur puce Intel), et les petites pièces n'en projettent plus ;
  - puce Intel / rendu logiciel détectés au démarrage : définition 1 et ombre 1024 d'emblée.
- **Résultat mesuré** (Chromium, rendu logiciel) : 0 recompilation et 0 envoi au GPU pendant toute l'animation, temps de rendu 3D −60 %, pire image divisée par deux, appels de dessin −25 %. Le JavaScript ne coûte que quelques ms par image.
- Pour mesurer : `window.__build.debug` donne `scene`, `renderer` et `camera`.

## Réalisations : fond qui défile (20/12/2026)
- Demande du client : l'arrière-plan de l'en-tête de `/realisations` change avec les images des projets, en entrant et sortant de bas en haut.
- Deuxième et troisième retours du même jour : trop lent, pas assez créatif, il veut des présentations différentes qui impressionnent. Version actuelle :
  - **moteur WebGL** (`src/scripts/slides-gl.ts`, un seul shader) avec **7 transitions qui s'enchaînent**, toutes du bas vers le haut et avec des accents or : lamelles en vague, vague liquide, braise dorée (la photo brûle), iris doré qui s'ouvre depuis le bas, mosaïque de carreaux, glitch (bandes et couleurs décalées), poussée avec flou de mouvement ;
  - **une photo toutes les 2,6 s**, transition de 1,1 s ; zoom lent et léger suivi de la souris ;
  - le nom du projet s'écrit lettre par lettre (lettres or qui montent) ;
  - sans WebGL ou en mouvement réduit : l'ancienne version CSS en 8 lamelles reste en secours ;
  - contrôle visuel : `document.querySelector('[data-slides]').__gl.freeze(photo, effet, avancement)` fige une transition.
- `PageHead.astro` accepte `slides` (photo, nom du projet, lien) : avec au moins deux photos, il affiche ce fond ; sinon il garde l'image fixe (`image`). Seule `/realisations` l'utilise. Réglages `HOLD` et `DUR` dans le script de `PageHead.astro`, effets dans `slides-gl.ts`.
- Une photo par projet (14) : la couverture, ou la première photo en paysage si la couverture est en portrait.
- En bas à droite : le nom du projet, avec un trait or qui se remplit jusqu'à la photo suivante ; un clic ouvre la fiche.
- Les photos sont chargées une à une avant d'être affichées (variable CSS `--img`) ; pause hors écran ou onglet caché ; arrêt en mouvement réduit.
- **Grille** : sur ordinateur, les photos s'inclinent en 3D en suivant la souris, avec un reflet doré.

## Écran de chargement (20/12/2026, demande du client)
- Composant `src/components/Loader.astro`, inclus en tête de `<body>` dans `Base.astro` (toutes les pages).
- Fond blanc à fine grille de plan, monogramme or qui « se construit » de bas en haut (copie grise en dessous, copie or dévoilée par `clip-path` selon la progression), logotype complet, barre or fine, pourcentage et étape de chantier (Fondations, Structure, Second œuvre, Finitions, Livraison).
- Progression fictive calculée sur le temps écoulé : au moins 2,6 s, palier vers 88 % tant que la page n'a pas fini de charger, puis 100 % ; sécurité à 7 s. Sortie : le contenu remonte, puis le panneau se lève vers le haut avec un liseré or.
- Affiché une fois par session (`sessionStorage` `am-loader`). Ajouter `?loader` à l'adresse pour le revoir (démo au client).
- Défilement bloqué pendant le chargement (`html.am-loading`, `__lenis.stop()`). À la fin, `body.loaded` déclenche l'apparition des titres du hero de l'accueil.
- Images légères dédiées et préchargées : `public/logo/loader-mark.webp`, `public/logo/loader-text.webp`. Mouvement réduit : version courte en fondu.

## Améliorations et nouveautés (30/12/2026, demande du client)
Le client voulait voir des améliorations dans toutes les sections de l'accueil. L'utilisateur a laissé le choix libre.
- **Couleurs** : le noir pur devient un bleu nuit profond (`--night` dans `global.css`), le texte des sections claires passe en bleu nuit. La carte reste noire (demande de l'utilisateur).
- **Accueil, un composant par section** : `Launcher`, `Film`, `Lab`, `ClientSpace`, `Works`, `Method`, `Engagement`, `Team`, et `House.astro` (maison au trait, `data-stage` de 0 à 6, réutilisée partout).
- **Améliorations** :
  - titre du hero qui change de mot (liste `words` dans `index.astro`, seulement des mots féminins à cause de « on **la** bâtit ») ;
  - menu qui prend la couleur de la section dessous, trait or de progression ; bandeau cookies réduit, affiché après le premier défilement ou 15 s ;
  - vraies photos de chantier dans « L'entreprise » et « Notre engagement » ;
  - laboratoire en tuiles animées ; réalisations en panneaux qui s'ouvrent, **sans défilement épinglé** ; méthode et équipe en images réalistes (voir « Rendus Blender » plus bas) ; ville au trait dans le pied de page.
- **Nouveautés** :
  - lanceur de projet sous le hero (`--launch-h` lui réserve la place), qui ouvre `/devis` prérempli (`type`, `s`, `f`, `c`, `st`) ;
  - film du chantier : photos et textes tirés des `steps` de `projects.ts` ;
  - budget express, calculé par `estimate.ts` (ratios indicatifs, **à calibrer avec les vrais prix du cabinet**) ;
  - espace client `/espace-client` ; heure d'Abidjan et de la ville du client à l'étranger ;
  - recherche rapide (`Search.astro`, loupe, Ctrl + K ou « / ») ; transitions entre les pages en CSS (`@view-transition`).
- **Espace client : c'est une démonstration.** Aucun compte réel, rien n'est envoyé, le prénom et les choix restent dans le navigateur (`localStorage`, clé `am-client-demo`). Aucun mot de passe n'est demandé à la création. Pour de vrais comptes, il faut : un service de comptes et une base de données (par exemple Supabase), l'envoi de SMS ou d'e-mails, un écran où l'équipe saisit photos, étapes et documents, et une politique de confidentialité adaptée.

## Deuxième série de retours (30/12/2026)
- **Listes de choix** : `src/scripts/select.ts` et `src/styles/select.css` remplacent l'apparence de tous les `<select>` du site (chargés dans `Base.astro`). Le vrai `<select>` reste caché et garde la valeur, donc les formulaires ne changent pas. Réglages : `data-title`, `data-cols`, `data-slider`, `data-w`, `data-btn`, et sur les options `data-svg`, `data-d`, `data-t`.
- **« Les différentes étapes du chantier »** (`Film.astro`, ancien « film du chantier ») : boucle sans fin, sans bouton pause, une couleur par étape. Photos légères dans `public/img/film/` (webp, version `-s` pour téléphone et connexion lente), aperçus flous dans `src/data/film-blur.json`. La lecture attend que la photo suivante soit prête. **Si une photo d'une étape change dans `projects.ts`, régénérer ses deux webp et son aperçu.**
- **Cache** : `vercel.json` garde `/img` et `/pano` 30 jours dans le navigateur. Pour remplacer une image, lui donner un nouveau nom.
- **Six pôles** : pyramide de losanges (1, 2, 3), en quinconce sur téléphone. Le choix avance seul, un clic sur le losange choisi ouvre le panneau de détail.
- **« Voir votre projet avant de bâtir »** : `Tour360.astro`, grande visite à 360° qui tourne seule et change de pièce (WebGL direct, sans Three.js). Dessous, `Lab.astro` refait : simulateur 3D et budget express, puis planning des pluies, matériaux, rendez-vous. Tuile « Héliodon » retirée de l'accueil.
- **« Des études aux chantiers »** : un panneau toutes les 2 secondes, en boucle ; le survol garde la main.
- **« Votre chantier dans votre poche »** (`ClientSpace.astro`) : cadre `public/img/iphone-17-pro.webp`, tiré du PNG transparent de James Jingyi (https://github.com/jamesjingyi/mockup-device-frames), que l'auteur dit libre d'usage pour des maquettes. Point vert, réseau, 5G, batterie pleine, onglets ; l'heure est celle d'Abidjan, en direct. À la demande de l'utilisateur, aucun texte « démonstration » ou « exemple » dans cette section. La page `/espace-client` garde ses mentions, car aucun compte réel n'est créé.

## Rendus Blender : « Six temps » et « Onze ingénieurs et techniciens » (30/12/2026)
- **Retour de l'utilisateur** : la maison au trait et les bonshommes n'étaient pas beaux ; il veut du réaliste, et plus de ligne jaune ni de points à côté des étapes.
- **Six temps** (`Method.astro`) : une image par étape, en fondu quand on lit, survole ou touche une étape. Il ne reste que les textes. La même villa se suit partout : croquis dans le carnet, maquette, ossature, dossier de permis, chantier, villa livrée. Sur connexion lente, l'image précédente reste affichée tant que la suivante n'est pas prête.
- **Équipe** (`Team.astro`) : onze casques avec le logo, un par personne, dans l'ordre de `TEAM` ; survoler ou toucher une fonction éclaire ses casques. Pas de personnes générées : elles passeraient pour la vraie équipe. À remplacer par de vraies photos si le client en envoie.
- **Aucune 3D dans le navigateur** : ce sont des WebP dans `public/img/methode/` et `public/img/equipe/`.
- **Refaire une image** (Blender 4.5, scripts dans `tools/blender/`) :
  1. `node tools/blender/planches.mjs <dossier textures>` (plan, façade, carnet, dossier) ;
  2. `blender --background --python tools/blender/scenes.py -- <scène> <dossier textures> <sortie.png> 100 48` (scènes : ecouter, concevoir, calculer, autoriser, construire, livrer, equipe, equipe-mobile) ;
  3. `node tools/blender/exporter.mjs <dossier des rendus>` (fichiers nommés `<scène>-100.png`).
  - Pour un essai rapide : 40 % et 12 échantillons au lieu de 100 et 48.
  - Si le cadrage des casques change, reporter la ligne `POSITIONS` affichée par le script dans `Team.astro` (`WIDE`, `TALL`).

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
- **Données encore manquantes** : adresse, email, RCCM, réseaux sociaux, éventuellement les noms et photos de l'équipe.

## Préférences de l'utilisateur
- **Langue** : il écrit en français et veut des réponses en français.
- **Lumière** : il n'aime pas les sites trop sombres et préfère alterner sombre et clair.
- **Interface** : ni curseur en croix, ni points jaunes clignotants. L'écran de chargement, d'abord refusé, a été demandé par le client le 20/12 (voir plus haut). Il veut une interface discrète, qui ne cache pas l'image.
- **Contrôles** : tout doit marcher à la souris et au clavier, pas seulement au tactile.
- **Pas de numérotation** (02/12) : aucune liste ni carte numérotée (01, 02… ou A, B…). Utiliser des icônes, des puces ou des traits.
- **Style des sections** (30/12) : épuré, réaliste, de vraies photos ; pas trop de couleurs ni de détails, pas de grilles de cartes banales, pas de listes déroulantes natives, pas de bouton pause sur les défilements (boucle continue).
- **Mémoire** : il oublie facilement, d'où ce fichier à tenir à jour à la fin de chaque session.
