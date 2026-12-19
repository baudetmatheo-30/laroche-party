/* Répliques de films et de séries, pour le blind test : réplique | qui la dit | d'où elle vient. Pas de son, on lit et on trouve. */
{
const B = window.BLIND, lot = (n, t) => ({n, txt: 1, l: t.trim().split('\n').map(x => { const [q, a, w] = x.split('|'); return ['r' + q.slice(0, 40), q, a, w]; })});
B.repfr = lot('Répliques de films français', `
T'as d'beaux yeux, tu sais.|Jean Gabin|Le Quai des brumes
Atmosphère, atmosphère ! Est-ce que j'ai une gueule d'atmosphère ?|Arletty|Hôtel du Nord
Les cons, ça ose tout.|Lino Ventura|Les Tontons flingueurs
Touche pas au grisbi, salope !|Francis Blanche|Les Tontons flingueurs
J'ai connu une Polonaise qui en prenait au petit déjeuner.|Monsieur Fernand|Les Tontons flingueurs
C'est du brutal !|Bernard Blier|Les Tontons flingueurs
But… alors… you are French ?|Louis de Funès|La Grande Vadrouille
Y a pas d'hélice, hélas.|Bourvil|La Grande Vadrouille
Elle va marcher beaucoup moins bien, forcément.|Bourvil|Le Corniaud
Comment, Salomon, vous êtes juif ?|Louis de Funès|Les Aventures de Rabbi Jacob
Il est l'or, monseignor.|Yves Montand|La Folie des grandeurs
Okay !|Jacquouille|Les Visiteurs
Mais qu'est-ce que c'est que ce binz ?|Jacquouille|Les Visiteurs
Jour, nuit, jour, nuit !|Jacquouille|Les Visiteurs
Il s'appelle Juste Leblanc.|François Pignon|Le Dîner de cons
Il n'a pas de prénom ?|François Pignon|Le Dîner de cons
Il est méchant, monsieur Brochant.|François Pignon|Le Dîner de cons
Quand te reverrai-je, pays merveilleux ?|Michel Blanc|Les Bronzés font du ski
Vous savez que vous avez un joli petit camping-car ? Non : « Je sens que je vais conclure. »|Jean-Claude Dusse|Les Bronzés font du ski
Oublie que t'as aucune chance, vas-y, fonce !|Bernard à Jean-Claude Dusse|Les Bronzés font du ski
C'est fin, c'est très fin, ça se mange sans faim.|Monsieur Preskovitch|Le Père Noël est une ordure
C'est cela, oui.|Thierry Lhermitte|Le Père Noël est une ordure
Je n'aime pas dire du mal des gens, mais effectivement, elle est gentille.|Anémone|Le Père Noël est une ordure
Une serpillière ! C'est formidable, Thérèse !|Pierre|Le Père Noël est une ordure
Jusqu'ici tout va bien.|Hubert|La Haine
C'est à moi que tu parles ?|Vincent Cassel, devant son miroir|La Haine
Les temps sont durs pour les rêveurs.|La vendeuse|Le Fabuleux Destin d'Amélie Poulain
Sans toi, les émotions d'aujourd'hui ne seraient que la peau morte des émotions d'autrefois.|Hipolito|Le Fabuleux Destin d'Amélie Poulain
Comment est votre blanquette ?|Hubert Bonisseur de La Bath|OSS 117 : Le Caire, nid d'espions
J'aime le bruit blanc de l'eau.|Le contact|OSS 117 : Le Caire, nid d'espions
J'ai été réveillé par un type qui hurlait dans sa tour !|Hubert Bonisseur de La Bath|OSS 117 : Le Caire, nid d'espions
Vous savez, moi je ne crois pas qu'il y ait de bonne ou de mauvaise situation.|Otis|Astérix et Obélix : Mission Cléopâtre
C'est trop calme. J'aime pas trop beaucoup ça.|Le pirate|Astérix et Obélix : Mission Cléopâtre
Pas de pierre, pas de construction. Pas de construction, pas de palais.|Numérobis|Astérix et Obélix : Mission Cléopâtre
Cassé !|Jean Dujardin|Brice de Nice
Pas de bras, pas de chocolat.|Driss|Intouchables
Alors, on attend pas Patrick ?|Les copains du camping|Camping
Quand un étranger vient dans le Nord, il braie deux fois.|Dany Boon|Bienvenue chez les Ch'tis
Qu'est-ce que je peux faire ? Je sais pas quoi faire.|Anna Karina|Pierrot le Fou
Et mes fesses, tu les aimes, mes fesses ?|Brigitte Bardot|Le Mépris
Qu'est-ce que c'est, dégueulasse ?|Jean Seberg|À bout de souffle
Si vous n'aimez pas la mer, si vous n'aimez pas la montagne… allez vous faire foutre !|Jean-Paul Belmondo|À bout de souffle
C'est ma mère, m'sieur… Elle est morte !|Antoine Doinel, en excuse à l'école|Les Quatre Cents Coups
Tu me fends le cœur !|César|Marius
`);
B.repus = lot('Répliques de films étrangers', `
Je vais lui faire une offre qu'il ne pourra pas refuser.|Don Corleone|Le Parrain
Que la Force soit avec toi.|Les Jedi|Star Wars
Non, je suis ton père.|Dark Vador|Star Wars, L'Empire contre-attaque
Je t'aime. Je sais.|Leia et Han Solo|Star Wars, L'Empire contre-attaque
Hasta la vista, baby.|Arnold Schwarzenegger|Terminator 2
Je reviendrai.|Arnold Schwarzenegger|Terminator
Je suis le roi du monde !|Jack|Titanic
Dessine-moi comme une de tes Françaises.|Rose|Titanic
La vie, c'est comme une boîte de chocolats.|Forrest|Forrest Gump
Cours, Forrest, cours !|Jenny|Forrest Gump
E.T. téléphone maison.|E.T.|E.T., l'extra-terrestre
On va avoir besoin d'un plus gros bateau.|Le chef Brody|Les Dents de la mer
Houston, on a un problème.|Tom Hanks|Apollo 13
Je vois des gens qui sont morts.|Cole|Sixième Sens
La première règle est de ne pas en parler.|Tyler Durden|Fight Club
Les choses que l'on possède finissent par nous posséder.|Tyler Durden|Fight Club
C'est à moi que tu parles ?|Robert De Niro|Taxi Driver
J'adore l'odeur du napalm au petit matin.|Le colonel Kilgore|Apocalypse Now
Voici Johnny !|Jack Nicholson|Shining
Vous ne passerez pas !|Gandalf|Le Seigneur des anneaux
Mon précieux…|Gollum|Le Seigneur des anneaux
Fuyez, pauvres fous !|Gandalf|Le Seigneur des anneaux
Un magicien n'est jamais en retard.|Gandalf|Le Seigneur des anneaux
Say hello to my little friend!|Tony Montana|Scarface
Pourquoi cet air si sérieux ?|Le Joker|The Dark Knight
Un grand pouvoir implique de grandes responsabilités.|Oncle Ben|Spider-Man
Je suis inévitable.|Thanos|Avengers : Endgame
Je s'appelle Groot.|Groot|Les Gardiens de la Galaxie
On ne met pas Bébé dans un coin.|Johnny|Dirty Dancing
Franchement, ma chère, c'est le cadet de mes soucis.|Rhett Butler|Autant en emporte le vent
Nous aurons toujours Paris.|Rick|Casablanca
Personne n'est parfait.|La dernière réplique|Certains l'aiment chaud
On n'est plus au Kansas.|Dorothy|Le Magicien d'Oz
Rien ne vaut son chez-soi.|Dorothy|Le Magicien d'Oz
Choisis la pilule bleue ou la pilule rouge.|Morpheus|Matrix
La cuillère n'existe pas.|L'enfant|Matrix
Vous savez comment on appelle un Quarter Pounder à Paris ?|Vincent Vega|Pulp Fiction
Je suis Winston Wolf. Je résous les problèmes.|Harvey Keitel|Pulp Fiction
J'ai dégusté son foie avec des fèves au beurre et un excellent chianti.|Hannibal Lecter|Le Silence des agneaux
Qu'est-ce qu'il y a dans la boîte ?|Brad Pitt|Seven
Mon nom est Maximus Decimus Meridius.|Russell Crowe|Gladiator
Force et honneur !|Maximus|Gladiator
This is Sparta!|Léonidas|300
Le mercredi, on s'habille en rose.|Karen|Lolita malgré moi
Elle ne va même pas ici !|Damian|Lolita malgré moi
Des fleurs ? Au printemps ? Révolutionnaire.|Miranda Priestly|Le diable s'habille en Prada
Salut Barbie ! Salut Ken !|Toute la plage|Barbie
Moi, c'est juste Ken.|Ryan Gosling|Barbie
Le rose va si bien avec le vert.|Glinda à Elphaba|Wicked
Tu es un sorcier, Harry.|Hagrid|Harry Potter à l'école des sorciers
Wingardium Leviosa, pas Leviosaaa.|Hermione|Harry Potter à l'école des sorciers
Maître a donné une chaussette à Dobby.|Dobby|Harry Potter et la Chambre des secrets
Toujours.|Severus Rogue|Harry Potter et les Reliques de la Mort
Je me porte volontaire !|Katniss|Hunger Games
Puisse le sort vous être favorable.|Effie Trinket|Hunger Games
Alors le lion s'éprit de l'agneau.|Edward|Twilight
Vers l'infini et au-delà !|Buzz l'Éclair|Toy Story
Tu es un jouet !|Woody|Toy Story
Nage droit devant toi.|Dory|Le Monde de Nemo
À moi ! À moi ! À moi !|Les mouettes|Le Monde de Nemo
Hakuna matata !|Timon et Pumbaa|Le Roi lion
Longue vie au roi.|Scar|Le Roi lion
Souviens-toi de qui tu es.|Mufasa|Le Roi lion
Les ogres, c'est comme les oignons.|Shrek|Shrek
Pas les boutons ! Pas mes boutons en sucre !|Ti Biscuit|Shrek
On est bientôt arrivés ?|L'Âne|Shrek 2
Miroir magique au mur…|La Reine|Blanche-Neige et les Sept Nains
Nom de Zeus !|Doc|Retour vers le futur
Là où on va, on n'a pas besoin de route.|Doc|Retour vers le futur
Ils ne prendront jamais notre liberté !|William Wallace|Braveheart
Yippee-ki-yay, pauvre con !|John McClane|Piège de cristal
Je suis trop vieux pour ces conneries.|Roger Murtaugh|L'Arme fatale
Adrienne !|Rocky, le visage en compote|Rocky
Ça, c'est un couteau.|Mick|Crocodile Dundee
Mon nom est Bond.|Devinez|James Bond
Au shaker, pas à la cuillère.|007|James Bond
La vie trouve toujours un chemin.|Ian Malcolm|Jurassic Park
Dans l'espace, personne ne vous entend crier.|L'affiche du film|Alien
Surtout, ne jamais les nourrir après minuit.|La règle numéro trois|Gremlins
Je veux jouer à un jeu.|Le tueur au puzzle|Saw
C'est quoi, ton film d'horreur préféré ?|La voix au téléphone|Scream
Ici, tout le monde flotte.|Le clown|Ça
Rosebud.|Le premier mot du film|Citizen Kane
Je suis votre plus grande admiratrice.|Annie Wilkes|Misery
Il est vivant !|Le docteur|Frankenstein
Ô capitaine, mon capitaine !|Les élèves, debout sur les tables|Le Cercle des poètes disparus
Show me the money!|Cuba Gooding Jr.|Jerry Maguire
Ils sont là…|La petite fille devant la télé|Poltergeist
Il ne peut en rester qu'un.|Les immortels|Highlander
Déshonneur sur toi, déshonneur sur ta vache !|Mushu|Mulan
`);
B.repser = lot('Répliques de séries', `
C'est pas faux.|Perceval|Kaamelott
On en a gros !|Perceval et Karadoc|Kaamelott
Le gras, c'est la vie.|Karadoc|Kaamelott
Moi, j'ai appris à lire, eh ben je souhaite ça à personne.|Léodagan|Kaamelott
Faut arrêter ces conneries de nord et de sud !|Perceval|Kaamelott
Elle est où, la poulette ?|Kadoc|Kaamelott
C'est systématiquement débile, mais c'est toujours inattendu.|Arthur, sur Perceval|Kaamelott
L'hiver vient.|La devise des Stark|Game of Thrones
Tu ne sais rien, Jon Snow.|Ygritte|Game of Thrones
Un Lannister paie toujours ses dettes.|Les Lannister|Game of Thrones
Hodor.|Hodor|Game of Thrones
Honte ! Honte ! Honte !|La septa à la cloche|Game of Thrones
Que fait-on pour l'amour…|Jaime, juste avant de pousser un enfant|Game of Thrones
Dracarys.|Daenerys|Game of Thrones
Quand on joue à ce jeu, on gagne ou on meurt.|Cersei|Game of Thrones
C'est moi, celui qui frappe à la porte.|Walter White|Breaking Bad
Dis mon nom.|Heisenberg|Breaking Bad
Yeah, science!|Jesse Pinkman|Breaking Bad
Better call Saul!|La publicité de l'avocat|Breaking Bad
On faisait un break !|Ross|Friends
Joey ne partage pas la nourriture !|Joey|Friends
Comment ça va, toi ?|Joey|Friends
Pivote ! Pivote !|Ross, dans l'escalier|Friends
Tu pues, le chat.|Phoebe, en chanson|Friends
Ça va être légen… attends un peu… daire !|Barney|How I Met Your Mother
Les enfants, en 2030…|Ted du futur|How I Met Your Mother
Bazinga !|Sheldon|The Big Bang Theory
Toc toc toc, Penny !|Sheldon|The Big Bang Theory
Ce n'est jamais un lupus.|Le docteur House|Dr House
Tout le monde ment.|Le docteur House|Dr House
Les amis ne mentent pas.|Eleven|Stranger Things
La vérité est ailleurs.|Le générique|X-Files
Ah, encore une petite chose…|Le lieutenant à l'imperméable|Columbo
Telle est la voie.|Le chasseur de primes casqué|The Mandalorian
Longue vie et prospérité.|Spock|Star Trek
Qu'est-ce que tu me racontes, Willy ?|Arnold|Arnold et Willy
J'adore quand un plan se déroule sans accroc.|Hannibal Smith|L'Agence tous risques
Bonjour, Charlie !|Les trois enquêtrices, au téléphone|Drôles de dames
Qui a tué Laura Palmer ?|Toute la ville|Twin Peaks
Élémentaire, mon cher Watson.|Sherlock Holmes|Sherlock Holmes
Sauvez la cheerleader, sauvez le monde.|Hiro|Heroes
Il faut qu'on y retourne !|Jack, avec une barbe|Lost
Nous sommes les survivants du vol 815.|Le point de départ|Lost
D'oh !|Homer|Les Simpson
Excellent…|Monsieur Burns|Les Simpson
Ha ha !|Nelson|Les Simpson
Oh mon Dieu, ils ont tué Kenny !|Stan|South Park
Espèces d'enfoirés !|Kyle, juste après|South Park
Je suis prêt ! Je suis prêt !|Bob|Bob l'éponge
Attrapez-les tous !|Le générique|Pokémon
Le roi des pirates, ce sera moi !|Luffy|One Piece
Hey hey hey !|Bokuto|Haikyuu!!
Je suis juste un héros par loisir.|Saitama|One Punch Man
Chouchou ! Loulou !|Jean et Alexandra|Un gars, une fille
`);
}
