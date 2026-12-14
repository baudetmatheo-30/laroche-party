/* Les six cartes : textes, épreuves, événements et passages secrets. {p} = le joueur concerné.
   Un événement : [texte, cases, mouvement, objet, effet]. Mouvements : percute, porte, trou, poursuite, ecrase, catapulte, tornade, danse, bulle.
   Effets : pique (perd un objet), des (gagne un dé bonus), objet, lent (dé divisé par deux), turbo (dé doublé), ivre (un dé avance, un dé recule), geant (écrase ceux qu'il double), prison. « p:Nom » = un personnage.
   Les responsables politiques sont des caricatures : leurs répliques sont inventées, et la carte affiche « Parodie ». */
const M = ['q', 'bon', 'tous', '?', 'q', 'duel', 'coffre', 'mal', 'q', 'swap', 'bon', 'q', 'lila', 'mini', '?', 'q', 'bon', 'mal', 'tous', 'q'];
export const casesDe = P => { let c = 0; return [...Array(80).keys()].map(i => { if (!i) return 'dep'; if (P[i]) return 'porte'; if (i === 33 || i === 66) return 'son'; const m = M[(i - 1) % M.length]; return m === 'q' ? (c++ * 5) % 6 : m; }); };
export const CN = {0: 'GÉO', 1: 'SPECT', 2: 'HISTOIRE', 3: 'ARTS', 4: 'SCIENCES', 5: 'SPORT', bon: 'CHANCE', mal: 'AÏE', duel: 'DUEL', '?': 'LA ROUE', tous: 'TOUS', swap: 'ÉCHANGE', secret: 'SECRET', lila: 'LILA', mini: 'MINI-JEU', son: 'BLIND TEST', coffre: 'COFFRES', porte: 'ÉPREUVE', dep: 'DÉPART'};
export const CC = {0: '#1c8dff', 1: '#ff2f92', 2: '#ffb400', 3: '#b4562a', 4: '#1fc24d', 5: '#ff6a13', bon: '#00c9a7', mal: '#f01f36', duel: '#1b1d2a', '?': '#7b2dff', tous: '#00a8e0', swap: '#e84fd0', secret: '#3a2390', lila: '#a678ff', mini: '#ff8a00', son: '#e0317f', coffre: '#b0641c', porte: '#ffa200', dep: '#22303a'};

export const MONDES = {
  ile: {n: 'L\'île Laroche', but: 'Le phare', arrive: 'atteint le phare', couleur: '#12a5b5', d: 'Plage, lave et marécages', lila: 'Collier de fleurs, humeur de bulldozer.',
    portes: {13: ['Le pont de la cascade', 'Traverse le pont suspendu au-dessus du gouffre.'], 27: ['La tortue de pierre', 'La tortue géante ne laisse passer que les malins.'], 41: ['La coulée de lave', 'Saute de rocher en rocher au pied du volcan.'], 59: ['Le col des vents', 'Le vent souffle fort, accroche-toi.'], 79: ['La porte du phare', 'Une dernière question et le phare est à toi.']},
    bon: [['{p} attrape une liane et s\'envole en hurlant', 6, 'porte', 'liane'], ['Un perroquet obèse prend {p} en stop', 5, 'porte', 'perroquet'], ['{p} se prend un singe dans le dos : ça propulse', 1, 'catapulte', 'singe', 'turbo'], ['Un geyser explose pile sous les fesses de {p}', 7, 'catapulte', 'boue'], ['{p} surfe sur un tonneau de rhum vide. Enfin, presque vide', 5, 'porte', 'tonneau'], ['Un pirate ivre confond {p} avec son trésor et l\'invite à danser', 2, 'danse', 'p:PNJ pirate', 'objet'], ['La marée monte : {p} chevauche un requin', 6, 'porte', 'requin']],
    mal: [['Coulée de lave ! {p} recule en fumant légèrement', -6, 'poursuite', 'lave'], ['Marécage. {p} s\'enfonce, ça fait un bruit dégueulasse', -4, 'trou', 'boue'], ['Un crabe s\'accroche à un endroit très personnel de {p}', -1, 'tornade', 'crabe', 'lent'], ['Noix de coco pleine tête. {p} voit des étoiles et perd une dent', 0, 'ecrase', 'noixcoco', 'ivre'], ['Un requin recrache {p} : trop d\'alcool', -5, 'bulle', 'requin'], ['Le singe vole un objet à {p} et s\'enfuit avec', -1, 'poursuite', 'singe', 'pique'], ['{p} prend le pédalo pour « juste cinq minutes »', 0, 'percute', 'requin', 'prison'], ['{p} a mangé un champignon inconnu et voit tout en très grand', 0, 'danse', 'tortue', 'ivre']],
    secret: ['La grotte qui pue', 'Le toboggan de lianes', 'L\'épave du Rhum-Runner', 'Le trou du crabe']},
  manoir: {n: 'Le manoir Laroche', but: 'La chambre forte', arrive: 'ouvre la chambre forte', couleur: '#5b2a86', d: 'Onze pièces, zéro survivant', lila: 'Fantôme depuis 1887, toujours invitée à dîner.',
    portes: {10: ['Le majordome', 'Il faut répondre pour entrer. Il a déjà mangé le facteur.'], 28: ['La salle à manger', 'Le plat du jour, ça pourrait être toi.'], 43: ['La bibliothèque', 'Un livre te fixe. Il veut une réponse.'], 60: ['Le laboratoire', 'Le docteur cherche un volontaire. Réponds vite.'], 79: ['La chambre forte', 'Dernière serrure avant le trésor des Laroche.']},
    bon: [['Un fantôme amoureux porte {p} dans ses bras', 2, 'danse', 'fantome', 'objet'], ['{p} tombe dans la trappe à linge sale et ressort plus loin', 7, 'trou', 'cercueil'], ['Une armure éternue : {p} décolle', 4, 'catapulte', 'armure'], ['Nuée de chauves-souris : elles adorent l\'odeur de {p}', 4, 'tornade', 'chauvesouris', 'des'], ['{p} fait du cercueil comme on fait de la luge', 6, 'porte', 'cercueil'], ['Le lustre balance {p} à l\'autre bout de la pièce', 5, 'porte', 'lustre']],
    mal: [['Le lustre tombe. {p} perd trois litres de sang et un peu de dignité', -2, 'ecrase', 'lustre', 'lent'], ['La plante de Mémé mord {p} à la cuisse', -1, 'tornade', 'plante', 'pique'], ['Une hache vole. Elle visait quelqu\'un d\'autre, mais bon', -4, 'percute', 'hache'], ['{p} réveille un mort qui avait la gueule de bois', -5, 'poursuite', 'cercueil'], ['Les rats ont voté : {p} dégage', -3, 'poursuite', 'rat'], ['L\'armure met un coup de pied au cul à {p}', -6, 'catapulte', 'armure'], ['Ténébra hypnotise {p} avec sa boule de cristal', 0, 'danse', 'p:PNJ tenebra', 'ivre'], ['{p} signe un papier du comte sans le lire. C\'était un bail pour les oubliettes', 0, 'trou', 'cercueil', 'prison'], ['{p} ouvre la porte des toilettes. C\'était occupé. Depuis 1902', -3, 'poursuite', 'fantome']],
    secret: ['Le miroir qui ricane', 'L\'escalier de la cave', 'Le tableau aux yeux mobiles', 'La cheminée éteinte']},
  besancon: {n: 'Besançon', but: 'La Citadelle', arrive: 'prend la Citadelle', couleur: '#1f7a8c', d: 'Tram, comté et Citadelle', lila: 'Elle a mangé tout le comté du marché. Tout.',
    portes: {12: ['Le pont Battant', 'Le Doubs est froid et tu le sais.'], 30: ['Le palais Granvelle', 'Le gardien adore les questions pièges.'], 46: ['La Porte Noire', 'Deux mille ans qu\'elle attend ta réponse.'], 60: ['L\'horloge astronomique', 'Trente mille pièces, et il en manque une : ton cerveau.'], 79: ['La Citadelle', 'Vauban a tout prévu, sauf toi.']},
    bon: [['{p} saute dans le tram sans valider', 7, 'porte', 'tram'], ['Une meule de comté roule, {p} est dessus', 5, 'porte', 'comte'], ['Une Montbéliarde charge et embarque {p}', 6, 'porte', 'vache'], ['{p} descend la Grande Rue sur une saucisse de Morteau', 5, 'porte', 'saucisse'], ['Le canon de la Citadelle tire {p} comme un boulet', 8, 'catapulte', 'boulet'], ['Un train entre en gare de Laroche-Migennes et klaxonne : {p} détale', 4, 'poursuite', 'tram'], ['Momo reconnaît {p} : entrée VIP au QG Club, sortie par le toit', 6, 'porte', 'p:Momo le videur'], ['{p} danse sur la table du 8 Clos et toute la salle suit', 3, 'danse', 'boule', 'des'], ['Gégé met {p} échec et mat en quatre coups, puis lui file un objet, par pitié', 1, 'danse', 'p:PNJ gege', 'objet']],
    mal: [['Le tram passe. {p} regardait son téléphone', -6, 'percute', 'tram'], ['Meule de comté de 40 kilos dans la tronche de {p}', -1, 'ecrase', 'comte', 'lent'], ['Contrôleurs ! {p} repart en courant', -4, 'poursuite', 'trottinette'], ['{p} tombe dans le Doubs. Un canard se moque', -4, 'bulle', 'canard'], ['{p} a fini le vin jaune de toute la table', 0, 'danse', 'tonneau', 'ivre'], ['Momo refuse {p} au QG Club : « pas avec ces chaussures »', -5, 'catapulte', 'p:Momo le videur'], ['Un pickpocket en costume fait les poches de {p} dans la Grande Rue', 0, 'tornade', 'p:PNJ voleur', 'pique'], ['Six heures du matin : {p} sort du 8 Clos et monte dans le mauvais train', 0, 'percute', 'tram', 'prison'], ['L\'horloge comtoise tombe du troisième étage', -3, 'ecrase', 'horloge'], ['Correspondance ratée à Laroche-Migennes : quatre heures d\'attente', -5, 'poursuite', 'tram']],
    secret: ['Une traboule mal éclairée', 'Les souterrains de Vauban', 'La gare de Laroche-Migennes', 'La cave à comté']},
  paris: {n: 'Paris', but: 'La tour Eiffel', arrive: 'monte sur la tour Eiffel', couleur: '#d6337c', d: 'Métro, pigeons et Red Bar', lila: 'Elle a pris le métro. Tout le métro.',
    portes: {11: ['Le bouquiniste', 'Il ne te laissera pas passer sans un peu de culture.'], 27: ['Le Red Bar', 'La reine du comptoir pose une question. Réponds ou paie ta tournée.'], 41: ['Montmartre', 'Deux cents marches et un mime. Courage.'], 60: ['L\'Arc de Triomphe', 'Traverse le rond-point. Personne n\'a la priorité.'], 79: ['La tour Eiffel', 'L\'ascenseur est en panne, il reste ton cerveau.']},
    bon: [['{p} gruge le métro et gagne six stations', 7, 'porte', 'metro'], ['Au Red Bar, {p} glisse sur la boule à facettes et traverse la piste', 4, 'danse', 'boule', 'turbo'], ['{p} vole une trottinette avec quelqu\'un dessus', 5, 'porte', 'trottinette'], ['Un vol de pigeons soulève {p}. Ça sent fort', 5, 'tornade', 'pigeon'], ['Un taxi accepte {p}. Un miracle', 6, 'porte', 'taxi'], ['La Reine Paillette adore {p} et l\'invite sur scène au Red Bar', 2, 'danse', 'p:Reine Paillette du Red Bar', 'des'], ['Catapulte à baguette : {p} traverse l\'arrondissement', 5, 'catapulte', 'baguette']],
    mal: [['Trottinette à pleine vitesse. {p} fait trois tours', -2, 'tornade', 'trottinette', 'ivre'], ['{p} marche dans une crotte et glisse jusqu\'au coin de la rue', -3, 'poursuite', 'pigeon'], ['Grève. {p} fait demi-tour, comme tout le monde', -5, 'poursuite', 'metro'], ['Un mime enferme {p} dans une boîte invisible', 0, 'bulle', 'mime', 'lent'], ['Un rat de 12 kilos rackette {p}', -1, 'poursuite', 'rat', 'pique'], ['Le taxi recule. {p} était derrière', -5, 'percute', 'taxi'], ['{p} a commandé un café à 14 euros et s\'évanouit', -4, 'trou', 'mime'], ['{p} s\'endort dans la ligne 13', 0, 'percute', 'metro', 'prison']],
    secret: ['Les catacombes', 'La ligne 13 abandonnée', 'L\'arrière-salle du Red Bar', 'Les égouts']},
  montagne: {n: 'Le mont Laroche', but: 'Le sommet', arrive: 'plante son drapeau au sommet', couleur: '#3f7fd0', d: 'Lacs, neige et yéti', lila: 'Elle skie. Personne ne l\'a jamais doublée.',
    portes: {12: ['La passerelle du lac', 'L\'eau est à quatre degrés. Réponds juste.'], 28: ['La grotte du yéti', 'Il dort. Ou il fait semblant.'], 44: ['Le télésiège en panne', 'Vingt mètres de vide, une question.'], 61: ['L\'arête', 'À gauche le vide. À droite aussi.'], 79: ['Le sommet', 'Plus qu\'une réponse et tu domines tout le monde.']},
    bon: [['Le télésiège repart d\'un coup avec {p} au bout', 7, 'porte', 'telesiege'], ['{p} monte un bouquetin. Le bouquetin n\'a pas eu le choix', 5, 'porte', 'bouquetin'], ['Un aigle prend {p} pour une marmotte', 6, 'porte', 'aigle', 'objet'], ['Un skieur hors de contrôle emporte {p}', 5, 'porte', 'skieur'], ['Le yéti lance {p} pour s\'amuser', 8, 'catapulte', 'yeti'], ['Fondue trop chaude : {p} court chercher de l\'eau', 1, 'poursuite', 'marmotte', 'turbo']],
    mal: [['Avalanche ! On retrouvera {p} au printemps', -6, 'poursuite', 'avalanche'], ['{p} tombe dans le lac gelé et en ressort en glaçon', -4, 'bulle', 'canard'], ['L\'ours n\'avait pas fini sa sieste', -5, 'poursuite', 'ours'], ['Un skieur plante son bâton dans la fesse gauche de {p}', -3, 'tornade', 'skieur'], ['Coup de corne de bouquetin, pile là où il faut pas', -5, 'catapulte', 'bouquetin'], ['{p} lèche une barre gelée pour un pari et y laisse la langue', 0, 'ecrase', 'telesiege', 'lent'], ['{p} suit une trace de ski. C\'était celle de Lila', 0, 'percute', 'skieur', 'prison'], ['Troisième génépi. {p} voit deux sommets', 0, 'danse', 'tonneau', 'ivre']],
    secret: ['La grotte de glace', 'Le tunnel des marmottes', 'Le refuge abandonné', 'La crevasse']},
  chine: {n: 'La Chine', but: 'La grande pagode', arrive: 'entre dans la grande pagode', couleur: '#d8202c', d: 'Muraille, pandas et pétards', lila: 'Invitée d\'honneur du Nouvel An. Elle a cassé le pont.',
    portes: {13: ['Le pont de pierre', 'Deux lions de pierre surveillent. Ils te jugent.'], 27: ['La forêt de bambous', 'Le panda bloque le passage et mâche.'], 43: ['La Grande Muraille', 'Le garde veut une bonne réponse, pas une photo.'], 61: ['Le temple aux mille marches', 'Le moine pose sa question très calmement.'], 79: ['La grande pagode', 'Sept étages, une seule question.']},
    bon: [['Le dragon du Nouvel An emporte {p}', 7, 'porte', 'dragon'], ['{p} s\'assoit sur une fusée. C\'était une mauvaise idée, mais rapide', 8, 'catapulte', 'fusee'], ['Un panda fait rouler {p} en bas de la pente', 4, 'tornade', 'panda'], ['Une lanterne géante soulève {p}', 5, 'bulle', 'lanterne'], ['Une grue porte {p} avec élégance', 5, 'porte', 'grue'], ['{p} avale un bol de nouilles magiques', 1, 'danse', 'nouilles', 'geant']],
    mal: [['Un pétard explose dans la poche arrière de {p}', -5, 'catapulte', 'fusee'], ['Un lion de pierre prend vie et mord {p}', -5, 'poursuite', 'lion'], ['Sauce pimentée niveau 10. {p} court partout, la bouche en feu', -2, 'poursuite', 'nouilles', 'turbo'], ['Le panda s\'assoit sur {p}. Longtemps', 0, 'ecrase', 'panda', 'lent'], ['{p} dégringole de la Muraille en faisant un selfie', -6, 'trou', 'lanterne'], ['Le dragon a faim et {p} sent le canard', -5, 'poursuite', 'dragon'], ['{p} demande son chemin au panda', 0, 'percute', 'panda', 'prison'], ['{p} perd un concours de shots contre une mamie', 0, 'danse', 'tonneau', 'ivre']],
    secret: ['Le tunnel sous la Muraille', 'La chambre du thé', 'Le passage des lanternes', 'La cave du temple']}
};
/* Méchants (une épreuve commune toutes les trois manches) et lieux où on se retrouve perdu */
export const BOSS = {
  ile: {n: 'le pirate Barbe-Molle', m: 'p:PNJ pirate', s: 1.65, t: 'Il réclame un droit de passage sur toute l\'île !', parodie: 0, peines: [['Barbe-Molle fouille le sac de {x}', 'pique'], ['{x} passe à la planche', -5], ['Tournée de rhum obligatoire pour tout l\'équipage', 'ivre', 1]]},
  manoir: {n: 'le comte Laroche', m: 'p:PNJ comte', s: 1.65, t: 'Il a soif, et ce n\'est pas d\'eau.', parodie: 0, peines: [['Le comte goûte {x}. Verdict : un peu corsé', -5], ['Le comte garde un souvenir de {x}', 'pique'], ['Les bougies s\'éteignent, tout le monde marche à tâtons', 'lent', 1]]},
  besancon: {n: 'Ludovic Fagaut', m: 'p:PNJ maire', s: 1.65, t: 'Le maire de l\'ordre lance un grand contrôle de la soirée !', parodie: 1, peines: [['Couvre-feu pour {x}, qui rentre se coucher', -5], ['Stationnement gênant sur une case : un objet de {x} part à la fourrière', 'pique'], ['Un arbre est replanté pile sur {x}', -4], ['Zone 30 partout : tout le monde ralentit', 'lent', 1]]},
  paris: {n: 'Sarah Knafo', m: 'p:PNJ candidate', s: 1.65, t: 'Sarah Knafo veut remettre des voitures partout, même sur le plateau !', parodie: 1, peines: [['Les quais rouvrent aux voitures. {x} était dessus', -5], ['{x} devient une place de parking : stationnement deux heures minimum', 'lent'], ['Embouteillage géant : plus personne n\'avance', 'lent', 1]]},
  montagne: {n: 'le yéti', m: 'yeti', s: 1.7, t: 'Il voulait juste dormir. Vous avez chanté.', parodie: 0, peines: [['Le yéti fait une boule de neige avec {x}', -6], ['Le yéti vide le sac de {x}', 'pique'], ['Avalanche : tout le monde a de la neige jusqu\'au cou', 'lent', 1]]},
  chine: {n: 'le dragon du Nouvel An', m: 'dragon', s: 1.5, t: 'Il a faim, et le buffet, c\'est vous.', parodie: 0, peines: [['Le dragon éternue du feu sur {x}', -6], ['Le dragon croque un objet de {x}', 'pique'], ['Souffle du dragon : tout le monde a la tête qui tourne', 'ivre', 1]]}
};
export const PERDU = {
  ile: ['l\'île de Laroche-Migennes', 'Il n\'y a qu\'un palmier, et le prochain train est dans quatre heures.'],
  manoir: ['les oubliettes', 'Humide, sombre, et le colocataire est un squelette.'],
  besancon: ['la gare de Laroche-Migennes', 'Correspondance ratée. Le distributeur est en panne.'],
  paris: ['la ligne 13', 'Aucun train avant un moment. Aucun siège non plus.'],
  montagne: ['le refuge paumé', 'Pas de réseau, une seule raclette, aucun pain.'],
  chine: ['le labyrinthe de bambous', 'À gauche, des bambous. À droite, des bambous.']
};
/* Lila : {x} = la victime ou l'élu */
export const LILA = {
  pousse: ['Lila charge {x} sans même le voir', 'Lila sort de sa flaque et charge {x}. Le sol tremble', 'Lila se secoue : {x} reçoit douze kilos de boue', 'GROUIIIK ! Lila a vu un gland derrière {x}', 'Lila éternue : {x} part en arrière, couvert de morve', 'Lila gratte le sol avec son sabot. {x} aurait dû courir'],
  porte: ['Lila embroche {x} par le slip et part au galop', 'Lila prend {x} pour une truffe et file', 'Lila a un faible pour {x} : tour gratuit sur son dos, puces comprises'],
  danse: ['Lila invite {x} à danser. On ne refuse pas', 'Lila met de la musique et fait tourner {x}', 'Slow avec Lila : {x} sent la bave jusqu\'à demain'],
  assoit: ['Lila s\'assoit sur {x}. Ça fait un bruit de ballon', 'Lila cherche un pouf. Elle a trouvé {x}', 'Lila fait une sieste. Sur {x}']
};

/* Trois barrières suffisent : deux en route, et celle de l'arrivée */
for (const k in MONDES) Object.keys(MONDES[k].portes).forEach((i, n) => { if (n === 0 || n === 2) delete MONDES[k].portes[i]; });
/* Les persos du Loup-garou en vadrouille : ils passent sur toutes les cartes, de temps en temps */
export const INVITES = {
  mal: [
    ['Monsieur Hachis cherche de la viande fraîche. Il a regardé {p} un peu trop longtemps', -5, 'poursuite', 'p:Monsieur Hachis'],
    ['Croc-Majeur a faim. {p} a surtout l\'air à point', -6, 'poursuite', 'p:Croc-Majeur'],
    ['Le Loup des bois renifle {p}, hésite, et court quand même', -4, 'poursuite', 'p:Loup des bois'],
    ['P\'tit Croc mord les fesses de {p}. C\'est mignon, mais ça saigne', -2, 'tornade', 'p:P\'tit Croc', 'lent'],
    ['Mémé Ciguë fait goûter sa soupe à {p}. Il y avait un œil dedans', 0, 'danse', 'p:Mémé Ciguë', 'ivre'],
    ['Dédé la Tournée offre un dernier verre à {p}. C\'était le huitième dernier', 0, 'danse', 'p:Dédé la Tournée', 'ivre'],
    ['Flamme Allumette demande du feu à {p}. Puis en rend beaucoup trop', -5, 'catapulte', 'p:Flamme Allumette'],
    ['Lucky Magouille propose un pari à {p}. Le pari était truqué, le sac est plus léger', 0, 'danse', 'p:Lucky Magouille', 'pique'],
    ['Roger Chevrotine confond {p} avec un sanglier', -4, 'poursuite', 'p:Roger Chevrotine'],
    ['Maître Blabla fait un procès à {p}. Huit heures de plaidoirie', 0, 'danse', 'p:Maître Blabla', 'lent'],
    ['Firmin Double-Jeu indique un raccourci à {p}. C\'était un rallongi', -4, 'tornade', 'p:Firmin Double-Jeu']
  ],
  bon: [
    ['Zigoto le clown met {p} dans son canon. « Tu vas voir, c\'est rigolo »', 6, 'catapulte', 'p:Zigoto le clown'],
    ['Brice Enclume soulève {p} d\'une main et court. Sans forcer', 6, 'porte', 'p:Brice Enclume'],
    ['Valentin Coupdefoudre a un faible pour {p} et l\'emporte dans les airs', 5, 'porte', 'p:Valentin Coupdefoudre'],
    ['Feu Papy Marcel traverse {p}. Ça glace, mais ça fait avancer', 4, 'tornade', 'p:Feu Papy Marcel'],
    ['Josiane Radio-Trottoir raconte sa vie à {p}. {p} court plus vite que jamais', 4, 'danse', 'p:Josiane Radio-Trottoir', 'turbo'],
    ['Frère Ding-Dong danse sur ses cloches avec {p} et vide ses poches', 2, 'danse', 'p:Frère Ding-Dong', 'objet'],
    ['Zaïda a vu l\'avenir de {p}. Il est six cases plus loin', 6, 'tornade', 'p:Zaïda l\'extralucide']
  ]
};
/* Jean-Mi squatte toutes les cartes */
for (const k in MONDES) {
  MONDES[k].mal.push(['JEAN-MI ! Il hurle, il pue, et il fonce droit sur {p}', -5, 'poursuite', 'p:Jean-Mi'], ['Jean-Mi fait un gros câlin à {p}. L\'odeur restera au moins deux tours', -1, 'tornade', 'p:Jean-Mi', 'lent'], ['Jean-Mi HURLE dans l\'oreille de {p}. Les mouches changent de propriétaire', 0, 'danse', 'p:Jean-Mi', 'ivre']);
  MONDES[k].bon.push(['Jean-Mi prend {p} sur ses genoux. Ça colle, ça sent le munster, mais ça roule', 6, 'porte', 'p:Jean-Mi']);
}
export const JEANMI = {
  cri: ['AAAAAAAAH !', 'VIENS LÀÀÀÀ !', 'J\'AI RIEN FAAAIT !', 'QUI A PRIS MON FROMAGE ?!', 'GROUUUAAAAH !', 'FAIS-MOI UN BISOU !'],
  arrive: ['{x} a croisé son regard. Grosse erreur', 'Il a senti {x} de loin. {x} aussi l\'a senti', 'Il veut montrer un truc à {x}. Personne ne veut voir ce truc', 'Les mouches ont choisi leur cible : {x}', 'Il n\'a pas vu une douche depuis 2009, et il tend les bras vers {x}'],
  rate: ['Jean-Mi percute un mur et hurle dessus', 'Jean-Mi s\'arrête net : il a perdu une mouche', 'Jean-Mi crie dans le vide, très longtemps'],
  touche: ['{x} est couvert d\'un liquide. On ne posera pas de question', '{x} récupère trois mouches et une odeur', 'Jean-Mi essuie son nez sur {x}, puis repart en hurlant']
};

