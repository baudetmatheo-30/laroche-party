/* Les rôles du Loup-garou : noms, textes et pouvoirs de la maison.
   s = camp (v village, l loups, s solitaire), min = joueurs au minimum, x = places prises, a = nom dit par le conteur, q = ce qu'il dit au réveil */
export const ROLES = {
  villageois: {s: 'v', n: 'Villageois', c: '#a5752a', d: 'Aucun pouvoir, à part sa langue. Il observe, il accuse, il vote.'},
  voyante: {s: 'v', n: 'Voyante', a: 'La voyante', c: '#8a4fe0', q: 'Qui veut-elle démasquer ?', d: 'Chaque nuit, elle découvre le vrai rôle d\'un joueur.'},
  sorciere: {s: 'v', n: 'Sorcière', a: 'La sorcière', c: '#2f9e44', q: 'Va-t-elle utiliser une de ses potions ?', d: 'Deux potions, une seule fois chacune : une pour sauver la victime, une pour tuer.'},
  chasseur: {s: 'v', n: 'Chasseur', a: 'Le chasseur', c: '#d9600a', d: 'S\'il meurt, il emporte quelqu\'un avec lui.'},
  cupidon: {s: 'v', n: 'Cupidon', a: 'Cupidon', c: '#e0366a', min: 6, q: 'Il choisit deux joueurs, qui tomberont amoureux.', d: 'La première nuit, il rend deux joueurs amoureux. Si l\'un meurt, l\'autre aussi.'},
  salvateur: {s: 'v', n: 'Protectrice', a: 'La protectrice', c: '#1c7ed6', q: 'Qui veut-elle protéger cette nuit ?', d: 'Chaque nuit, elle protège un joueur des attaques. Jamais le même deux fois de suite.'},
  barman: {s: 'v', n: 'Barman', a: 'Le barman', c: '#b5572a', q: 'À qui offre-t-il la tournée de trop ?', d: 'Chaque nuit, il saoule un joueur : son pouvoir ne marche pas, même si c\'est un loup.'},
  commere: {s: 'v', n: 'Commère', a: 'La commère', c: '#d0468a', q: 'Sur quels voisins veut-elle tout savoir ?', d: 'Chaque nuit, elle compare deux joueurs : sont-ils dans le même camp ?'},
  guetteuse: {s: 'v', n: 'Guetteuse', a: 'La guetteuse', c: '#2a8f88', q: 'Quelle porte veut-elle surveiller ?', d: 'Chaque nuit, elle surveille un joueur et sait s\'il est sorti de chez lui.'},
  costaud: {s: 'v', n: 'Costaud', a: 'Le costaud', c: '#6b7280', d: 'Il survit à la première attaque des loups. Pas à la deuxième.'},
  mairesse: {s: 'v', n: 'Mairesse', a: 'La mairesse', c: '#23478a', d: 'Son vote compte double. Personne ne sait que c\'est elle, jusqu\'au premier vote.'},
  avocat: {s: 'v', n: 'Avocat', a: 'L\'avocat', c: '#3b3550', d: 'Une fois dans la partie, il annule le vote du village.'},
  braconnier: {s: 'v', n: 'Braconnier', a: 'Le braconnier', c: '#6f7f2a', min: 5, q: 'Devant quelle porte pose-t-il son piège ?', d: 'Il pose un piège devant une maison. Si les loups y vont, l\'un d\'eux y reste.'},
  detective: {s: 'v', n: 'Détective', a: 'Le détective', c: '#9a6a2a', min: 5, q: 'L\'enquête va-t-elle commencer ce soir ?', d: 'Une fois dans la partie, l\'enquête porte sur trois joueurs : combien de loups parmi eux ?'},
  jumeau: {s: 'v', n: 'Jumeaux', a: 'Les jumeaux', c: '#2fa8a0', min: 6, x: 2, d: 'Ils sont deux, ils se connaissent, et ils savent qu\'ils peuvent se faire confiance.'},
  revenant: {s: 'v', n: 'Revenant', a: 'Le revenant', c: '#7d8fb8', min: 5, d: 'Même mort, il continue de voter.'},
  sonneur: {s: 'v', n: 'Sonneur', a: 'Le sonneur de cloches', c: '#c08a1a', q: 'Va-t-il sonner toute la nuit ?', d: 'Une fois dans la partie, il sonne les cloches : personne ne peut être attaqué cette nuit-là.'},
  jeanmi: {s: 'v', n: 'Jean-Mi', a: 'Jean-Mi', c: '#7a8a1f', d: 'Il pue tellement que les loups qui le mangent sont malades : ils sautent la nuit suivante.'},
  lila: {s: 'v', n: 'Lila la truie', a: 'Lila', c: '#e06a8a', q: 'Devant quelle porte va-t-elle ronfler ?', d: 'Chaque nuit, elle s\'endort devant une porte. Ce joueur est coincé : il ne vote pas le lendemain.'},
  loup: {s: 'l', n: 'Loup-garou', a: 'Le loup-garou', c: '#c92a2a', d: 'Chaque nuit, il dévore quelqu\'un avec les autres loups. Le jour, il ment.'},
  alpha: {s: 'l', n: 'Grand méchant loup', a: 'Le grand méchant loup', c: '#8a1220', min: 7, q: 'Va-t-il mordre, au lieu de dévorer ?', d: 'Une fois dans la partie, il transforme la victime en loup au lieu de la dévorer.'},
  louveteau: {s: 'l', n: 'Louveteau', a: 'Le louveteau', c: '#c07a3a', min: 7, d: 'S\'il meurt, les loups se vengent : deux victimes la nuit suivante.'},
  masque: {s: 'l', n: 'Loup déguisé', a: 'Le loup déguisé', c: '#8f8a7a', d: 'Pour la voyante, la commère et le détective, il a l\'air d\'un simple villageois.'},
  flaireur: {s: 'l', n: 'Loup flaireur', a: 'Le loup flaireur', c: '#a5602a', min: 6, q: 'Qui va-t-il renifler ?', d: 'Après la chasse, il renifle un joueur et découvre son rôle.'},
  traitre: {s: 'l', n: 'Traître', a: 'Le traître', c: '#6a2a4a', min: 6, d: 'Un villageois vendu aux loups. Il les connaît, eux non. Il gagne avec eux.'},
  clown: {s: 's', n: 'Clown', a: 'Le clown', c: '#e0402a', min: 5, d: 'Il veut se faire éliminer par le vote. S\'il y arrive, il marque ses points et la partie continue.'},
  boucher: {s: 's', n: 'Boucher', a: 'Le boucher', c: '#7a1a1a', min: 7, q: 'Qui passe à la découpe ?', d: 'Il tue seul, chaque nuit. Il gagne s\'il est le dernier debout.'},
  pyromane: {s: 's', n: 'Pyromane', a: 'Le pyromane', c: '#ff6a13', min: 7, q: 'De l\'essence, ou l\'allumette ?', d: 'Chaque nuit, il arrose une maison d\'essence… ou il met le feu à toutes celles déjà arrosées.'},
  parieur: {s: 's', n: 'Parieur', a: 'Le parieur', c: '#1f7a4a', min: 6, q: 'Sur qui mise-t-il ?', d: 'La première nuit, il mise sur un joueur. Si le village l\'élimine par un vote, il empoche ses points.'}
};
export const CAMPS = {v: 'Le village', l: 'Les loups', s: 'En solo'};
export const LOUPS = ['loup', 'alpha', 'louveteau', 'masque', 'flaireur'], SOLOS = ['clown', 'boucher', 'pyromane', 'parieur'];
