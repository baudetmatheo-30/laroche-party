# Laroche Party

Site de jeux de soirée entre adultes : l'ordinateur (ou la télé) affiche le jeu, les téléphones scannent le QR code et servent de manettes.

Jeux : Le Grand Plateau (sept cartes), Le Grand Show, Quiz éclair, Blind test, Cartes de soirée, L'Imposteur, Loup-garou.

- `index.html` : l'écran de jeu
- `manette.html` : le téléphone
- `js/host.js` : règles des jeux, robots, sons et musique
- `js/mondes.js` : textes du plateau (événements, épreuves, méchants, Lila)
- `js/cartes.js`, `js/c_*.js` : décors des sept cartes
- `js/rendu.js`, `js/decor.js`, `js/bati.js`, `js/pieces.js`, `js/vie.js` : moteur de rendu, terrain, bâtiments, passants
- `js/studio.js`, `js/foule.js` : plateau télé, logo en relief, écran géant, public
- `js/village.js` : village du Loup-garou
- `js/objets.js` : animaux, véhicules et catastrophes
- `js/scene.js` : caméra, dé et animations
- `js/icones.js` : icônes des objets et des cases
- `js/show.js` : grilles, classements et questions du Grand Show
- `js/questions.js`, `js/plus.js`, `js/plus2.js` : les questions
- `js/soiree.js`, `js/soiree2.js`, `js/hot.js` : cartes, dilemmes, mots et questions pour adultes
- `js/blind.js` : liste des morceaux (extraits officiels du catalogue Apple, rien n'est hébergé ici)
- `img/` : vignettes des sept cartes
- `js/perso.js`, `js/skins.js` : personnages et skins
- `js/humain.js`, `js/gens.js` : personnages réalistes sculptés (dont ceux des rôles du Loup-garou)
- `js/oz.js` : personnages de la carte Wicked
- `js/vedettes.js` : animaux, stars parodiques, animés et persos trash
- `js/betes.js`, `js/cultes.js` : bêtes, invités parodiques et persos trash
- `ecran.html`, `js/ecran.js` : rejoindre une partie à distance (code, puis téléphone ou tout sur l'écran)
- `vue.html`, `js/vue.js` : l'écran à distance, qui rejoue la 3D, les textes et le son
- `js/miroir.js` : côté hôte, envoie tout aux écrans à distance
- `js/son.js` : bruitages et musiques
- `js/lila.js` : Lila, la bête du jeu (plateau et skin)
- `js/fauve.js` : outils de sculpture (pelage, yeux, tentacules, visages animés)
- `js/gestes.js` : les petites animations de chacun
- `js/roles.js` : les rôles du Loup-garou, leurs textes, leurs couleurs et le mode d'emploi lu sur le téléphone

Musique de fond : morceaux de Kevin MacLeod (incompetech.com), licence Creative Commons BY 3.0, lus depuis Wikimedia Commons. Sur la carte Wicked, extraits officiels de 30 secondes des chansons du film (catalogue Apple), rien n’est hébergé ici.

Les personnalités politiques et les célébrités du jeu sont des parodies : leurs scènes et leurs répliques sont inventées.

Crédits des décors : matières, ciels et objets scannés de Poly Haven (CC0), feuillages de EZ-Tree (MIT), three.js (MIT), police Titan One (OFL). Ils sont lus en ligne au moment de jouer.

La présentatrice est elle aussi une parodie : toutes ses répliques sont inventées.

Site statique, sans serveur à installer : il suffit d'activer GitHub Pages (Settings > Pages > branche `main`, dossier racine).
