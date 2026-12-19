/* Le Grand Show : listes, classements, pièges et chiffres. */
window.SHOW = {
/* Grilles : question | bonnes réponses | mauvaises réponses */
grilles: `
Les pays d'Europe|France,Espagne,Portugal,Italie,Grèce,Croatie,Slovénie,Estonie,Lettonie,Lituanie,Finlande,Norvège,Islande,Irlande,Moldavie,Albanie,Serbie,Monténégro,Malte,Andorre,Slovaquie,Roumanie|Maroc,Tunisie,Mongolie,Ouzbékistan,Pérou,Syrie,Népal,Liban,Yémen,Bolivie,Bénin,Oman
Les films avec Louis de Funès|La Grande Vadrouille,Le Corniaud,Rabbi Jacob,L'Aile ou la Cuisse,La Soupe aux choux,Hibernatus,Oscar,Le Grand Restaurant,Fantômas,Jo,La Folie des grandeurs,Le Gendarme de Saint-Tropez,Les Grandes Vacances,La Traversée de Paris,Pouic-Pouic,L'Avare,La Zizanie,Le Petit Baigneur,L'Homme-orchestre,Sur un arbre perché|Le Dîner de cons,La Chèvre,Les Visiteurs,Les Tontons flingueurs,Les Bronzés,Le Père Noël est une ordure,Les Compères,Le Grand Blond,Twist again à Moscou,Papy fait de la résistance
Les Pokémon|Pikachu,Salamèche,Bulbizarre,Carapuce,Rondoudou,Évoli,Ronflex,Psykokwak,Magicarpe,Léviator,Mewtwo,Ectoplasma,Miaouss,Dracaufeu,Métamorph,Lokhlass,Osselait,Taupiqueur,Abo,Lucario|Agumon,Totoro,Kirby,Sangoku,Yoshi,Patamon,Bomberman,Sonic,Crash,Gabumon,Doraemon,Stitch
Les fromages français|Comté,Morbier,Mont d'or,Roquefort,Camembert,Brie,Reblochon,Munster,Époisses,Cantal,Saint-Nectaire,Beaufort,Maroilles,Cancoillotte,Pont-l'évêque,Bleu de Gex,Livarot,Ossau-iraty,Langres,Neufchâtel|Gouda,Cheddar,Feta,Manchego,Parmesan,Gorgonzola,Emmental suisse,Halloumi,Stilton,Mozzarella,Edam,Mascarpone
Les films avec Leonardo DiCaprio|Titanic,Inception,The Revenant,Le Loup de Wall Street,Gatsby le Magnifique,Shutter Island,Django Unchained,Blood Diamond,Les Infiltrés,Gangs of New York,Aviator,Arrête-moi si tu peux,Once Upon a Time… in Hollywood,Don't Look Up,Roméo + Juliette,La Plage,Les Noces rebelles,Killers of the Flower Moon|Fight Club,Interstellar,Gladiator,Seven,Matrix,Forrest Gump,Ocean's Eleven,Avatar,Will Hunting,Troie,Drive,La La Land
Les personnages de Harry Potter|Hermione Granger,Ron Weasley,Drago Malefoy,Rubeus Hagrid,Albus Dumbledore,Severus Rogue,Sirius Black,Luna Lovegood,Neville Londubat,Minerva McGonagall,Dobby,Bellatrix Lestrange,Remus Lupin,Cho Chang,Cedric Diggory,Dolores Ombrage,Gilderoy Lockhart,Nymphadora Tonks,Hedwige,Argus Rusard|Gandalf,Frodon,Katniss Everdeen,Edward Cullen,Sauron,Saroumane,Percy Jackson,Aslan,Legolas,Eragon,Mary Poppins,Sabrina
Les os du corps humain|Fémur,Tibia,Péroné,Humérus,Radius,Cubitus,Omoplate,Clavicule,Sternum,Rotule,Sacrum,Coccyx,Mandibule,Métatarse,Scaphoïde,Vertèbre,Côte,Phalange,Étrier,Astragale|Biceps,Triceps,Quadriceps,Deltoïde,Trapèze,Cornée,Aorte,Pancréas,Rétine,Fessier,Luette,Mollet
Les personnages des films Disney et Pixar|Simba,Mulan,Elsa,Mushu,Stitch,Nemo,Woody,Ariel,Maléfique,Gaston,Baloo,Pocahontas,Raiponce,Olaf,Ratatouille,Dumbo,Pinocchio,Cruella,Hadès,Buzz l'Éclair|Shrek,Les Minions,Scrat,Astérix,Kirikou,Totoro,Kung Fu Panda,Fiona,Fievel,Garfield,Wallace,Titi
Les plats italiens|Risotto,Lasagnes,Gnocchi,Osso buco,Tiramisu,Panna cotta,Ravioli,Carbonara,Bruschetta,Minestrone,Focaccia,Polenta,Saltimbocca,Arancini,Carpaccio,Pizza,Cannoli,Vitello tonnato|Paella,Moussaka,Tzatziki,Goulasch,Houmous,Ceviche,Tajine,Pad thaï,Gaspacho,Feijoada,Chorizo,Falafel
Les cocktails|Mojito,Margarita,Cosmopolitan,Piña colada,Daïquiri,Caïpirinha,Spritz,Bloody Mary,Negroni,Moscow Mule,Sex on the Beach,Mai Tai,Tequila Sunrise,Long Island,White Russian,Manhattan,Bellini,Blue Lagoon,Punch,Dry Martini|Chartreuse,Muscadet,Gewurztraminer,Guinness,Orangina,Limoncello,Saké,Armagnac,Perrier,Macvin,Pontarlier,Schweppes
Les États des États-Unis|Texas,Californie,Floride,Nevada,Utah,Ohio,Alaska,Hawaï,Oregon,Montana,Kansas,Géorgie,Maine,Vermont,Colorado,Arizona,Iowa,Louisiane,Virginie,Tennessee|Chicago,Ontario,Los Angeles,Québec,Boston,Dallas,Manitoba,Miami,Porto Rico,Seattle,Détroit,Alberta
Les mammifères|Baleine,Dauphin,Chauve-souris,Orque,Kangourou,Ornithorynque,Koala,Hérisson,Phoque,Lamantin,Girafe,Taupe,Écureuil,Tatou,Loutre,Panda,Morse,Paresseux,Castor,Renne|Requin,Pingouin,Crocodile,Thon,Grenouille,Caméléon,Pieuvre,Hippocampe,Tortue,Autruche,Salamandre,Murène
Les jeux de société|Monopoly,Cluedo,Risk,Catan,Uno,Dixit,Scrabble,Pictionary,Trivial Pursuit,Les Aventuriers du Rail,Jungle Speed,Dobble,Skyjo,Codenames,Carcassonne,Docteur Maboul,Qui est-ce ?,Puissance 4,Time's Up,7 Wonders|Tetris,Fortnite,Among Us,Pac-Man,Minecraft,Pong,Candy Crush,Zelda,Les Sims,Mario Kart,Snake,Doom
Les marques françaises|Peugeot,Renault,Décathlon,Lacoste,Danone,L'Oréal,Michelin,Bic,Chanel,Hermès,Dior,Carrefour,Lu,Moulinex,Citroën,Tefal,Cartier,Petzl,Babolat,Maped|Nestlé,Zara,Ikea,Adidas,Puma,Lindt,Lego,Nutella,Seat,Rolex,Philips,Playmobil
Les villes de Franche-Comté|Besançon,Belfort,Montbéliard,Dole,Vesoul,Lons-le-Saunier,Pontarlier,Morteau,Saint-Claude,Ornans,Arbois,Salins-les-Bains,Luxeuil-les-Bains,Lure,Gray,Baume-les-Dames,Champagnole,Audincourt,Poligny,Maîche|Dijon,Beaune,Mulhouse,Auxerre,Nevers,Colmar,Mâcon,Bourg-en-Bresse,Épinal,Migennes,Langres,Annecy
Les instruments à cordes|Violon,Violoncelle,Contrebasse,Alto,Guitare,Harpe,Banjo,Ukulélé,Mandoline,Luth,Cithare,Balalaïka,Sitar,Kora,Lyre,Vielle à roue,Guitare basse,Bouzouki|Trompette,Hautbois,Clarinette,Djembé,Cor,Basson,Accordéon,Tuba,Cajón,Xylophone,Saxophone,Timbale
Les joueurs passés par l'équipe de France de foot|Zinédine Zidane,Kylian Mbappé,Thierry Henry,Michel Platini,Olivier Giroud,Antoine Griezmann,Didier Deschamps,Fabien Barthez,Lilian Thuram,Patrick Vieira,Franck Ribéry,Hugo Lloris,Paul Pogba,Karim Benzema,N'Golo Kanté,Robert Pirès,Just Fontaine,Bixente Lizarazu|Ronaldinho,Eden Hazard,Didier Drogba,Samuel Eto'o,Johan Cruyff,Zlatan Ibrahimović,Riyad Mahrez,Andrea Pirlo,Luka Modrić,Juninho,Neymar,Pauleta
`,
/* Classements, du plus au moins : question | réponse=valeur */
rangs: `
La montagne la plus haute ?|Everest=8 849 m,K2=8 611 m,Aconcagua=6 961 m,Denali=6 190 m,Kilimandjaro=5 895 m,Elbrouz=5 642 m,Mont Blanc=4 806 m,Mont Fuji=3 776 m,Etna=3 400 m environ,Puy de Dôme=1 465 m
Le pays le plus peuplé ?|Inde=1,45 milliard,Chine=1,41 milliard,États-Unis=345 millions,Indonésie=283 millions,Nigeria=233 millions,Brésil=212 millions,Japon=124 millions,France=68 millions,Canada=40 millions,Belgique=12 millions
Le pays le plus grand ?|Russie=17,1 millions de km²,Canada=10 millions de km²,Brésil=8,5 millions de km²,Australie=7,7 millions de km²,Inde=3,3 millions de km²,Algérie=2,4 millions de km²,Mexique=2 millions de km²,Égypte=1 million de km²,Espagne=506 000 km²,Suisse=41 000 km²
L'animal le plus rapide ?|Faucon pèlerin=plus de 300 km/h en piqué,Guépard=110 km/h,Antilope d'Amérique=88 km/h,Autruche=70 km/h,Girafe=55 km/h,Usain Bolt=44 km/h en pointe,Poule=15 km/h,Tortue terrestre=0,3 km/h,Escargot=quelques mètres par heure
L'animal le plus lourd ?|Baleine bleue=150 tonnes,Cachalot=45 tonnes,Éléphant d'Afrique=6 tonnes,Hippopotame=1.5 tonne,Ours polaire=450 kg,Lion=190 kg,Panda géant=100 kg,Loup=40 kg,Renard=6 kg,Hérisson=800 g
La ville de France la plus peuplée ?|Paris=2,1 millions,Marseille=870 000,Lyon=520 000,Nice=350 000,Nantes=325 000,Strasbourg=290 000,Lille=235 000,Dijon=160 000,Besançon=120 000,Belfort=45 000
Le cours d'eau le plus long ?|Nil=6 650 km,Yangtsé=6 300 km,Congo=4 700 km,Volga=3 530 km,Danube=2 850 km,Rhin=1 230 km,Loire=1 006 km,Seine=777 km,Doubs=453 km,Loue=120 km
La planète la plus grosse ?|Jupiter=142 984 km,Saturne=120 536 km,Uranus=51 118 km,Neptune=49 528 km,Terre=12 756 km,Vénus=12 104 km,Mars=6 792 km,Mercure=4 879 km
La planète la plus proche du Soleil ?|Mercure=1re,Vénus=2e,Terre=3e,Mars=4e,Jupiter=5e,Saturne=6e,Uranus=7e,Neptune=8e
Le monument le plus haut ?|Burj Khalifa=828 m,Tokyo Skytree=634 m,Empire State Building=443 m,Tour Eiffel=330 m,Tour Montparnasse=209 m,Pyramide de Khéops=139 m,Big Ben=96 m,Statue de la Liberté=93 m,Tour de Pise=56 m,Arc de Triomphe=50 m
Le film le plus ancien ?|Autant en emporte le vent=1939,Psychose=1960,Le Parrain=1972,Les Dents de la mer=1975,E.T.=1982,Pulp Fiction=1994,Titanic=1997,Avatar=2009,Intouchables=2011,Barbie=2023
Le Disney le plus ancien ?|Blanche-Neige=1937,Pinocchio=1940,Cendrillon=1950,Le Livre de la jungle=1967,La Petite Sirène=1989,Le Roi lion=1994,Mulan=1998,Lilo et Stitch=2002,La Reine des neiges=2013,Vaiana=2016
Le premier arrivé à l'Élysée ?|Charles de Gaulle=1959,Georges Pompidou=1969,Valéry Giscard d'Estaing=1974,François Mitterrand=1981,Jacques Chirac=1995,Nicolas Sarkozy=2007,François Hollande=2012,Emmanuel Macron=2017
L'invention la plus ancienne ?|La roue=plus de 5 000 ans,L'imprimerie de Gutenberg=vers 1450,Le téléphone=1876,Le cinéma=1895,L'avion=1903,La télévision=années 1920,Le micro-ondes=années 1940,Le Web=1989,L'iPhone=2007,ChatGPT=2022
Le réseau social le plus ancien ?|LinkedIn=2003,Facebook=2004,YouTube=2005,Twitter=2006,WhatsApp=2009,Instagram=2010,Snapchat=2011,TikTok=2016,Threads=2023
La console la plus ancienne ?|Atari 2600=1977,NES=1983,Game Boy=1989,PlayStation=1994,Nintendo 64=1996,PlayStation 2=2000,Wii=2006,PlayStation 4=2013,Switch=2017,PlayStation 5=2020
Le jeu vidéo le plus ancien ?|Pong=1972,Pac-Man=1980,Tetris=1984,Sonic=1991,Grand Theft Auto=1997,Les Sims=2000,World of Warcraft=2004,Minecraft=2011,Fortnite=2017,Elden Ring=2022
L'aliment le plus calorique, à poids égal ?|Huile d'olive=900 kcal,Beurre=750 kcal,Nutella=540 kcal,Comté=415 kcal,Frites=300 kcal,Blanc de poulet=120 kcal,Banane=90 kcal,Pomme=52 kcal,Concombre=12 kcal
La boisson la plus alcoolisée ?|Absinthe=jusqu'à 70°,Pastis=45°,Vodka=40°,Porto=20°,Vin rouge=13°,Bière blonde=5°,Cidre doux=3°,Kombucha=moins de 1°,Eau du robinet=0°
La capitale la plus au nord ?|Reykjavik=64° nord,Helsinki=60° nord,Copenhague=56° nord,Londres=51° nord,Paris=49° nord,Rome=42° nord,Athènes=38° nord,Le Caire=30° nord,Bangkok=14° nord,Nairobi=1° sud
La ville la plus loin de Paris ?|Sydney=17 000 km,Tokyo=9 700 km,New York=5 800 km,Moscou=2 500 km,Athènes=2 100 km,Madrid=1 050 km,Besançon=330 km,Lille=205 km,Versailles=17 km
Celui qui a le plus de pattes ?|Mille-pattes=des centaines,Crabe=10,Araignée=8,Fourmi=6,Vache=4,Pigeon=2,Serpent=aucune
La gestation la plus longue ?|Éléphant=22 mois,Girafe=15 mois,Cheval=11 mois,Humain=9 mois,Mouton=5 mois,Chien=2 mois,Lapin=1 mois,Hamster=16 jours
L'animal qui vit le plus longtemps ?|Requin du Groenland=plus de 250 ans,Tortue géante=plus de 150 ans,Éléphant=65 ans,Cheval=28 ans,Chat=15 ans,Lapin=9 ans,Souris=2 ans,Mouche=un mois
Le premier Harry Potter sorti ?|À l'école des sorciers=tome 1,La Chambre des secrets=tome 2,Le Prisonnier d'Azkaban=tome 3,La Coupe de feu=tome 4,L'Ordre du Phénix=tome 5,Le Prince de sang-mêlé=tome 6,Les Reliques de la Mort=tome 7
L'événement le plus ancien ?|La chute de Rome=476,Le sacre de Charlemagne=800,Christophe Colomb en Amérique=1492,La bataille de Marignan=1515,La prise de la Bastille=1789,La bataille de Waterloo=1815,L'inauguration de la tour Eiffel=1889,Le premier pas sur la Lune=1969,La chute du mur de Berlin=1989,Les pièces en euros=2002
L'île la plus grande ?|Groenland=2,16 millions de km²,Madagascar=587 000 km²,Grande-Bretagne=209 000 km²,Islande=103 000 km²,Sicile=25 700 km²,Corse=8 700 km²,La Réunion=2 500 km²,Île de Ré=85 km²,Île de la Cité=0.2 km²
La lettre qui rapporte le plus au Scrabble ?|Z=10 points,Q=8 points,F=4 points,B=3 points,M=2 points,S=1 point,Le joker=0 point
Le moyen de transport le plus rapide ?|Fusée en orbite=28 000 km/h,Concorde=2 180 km/h,Avion de ligne=900 km/h,TGV=320 km/h,Voiture sur autoroute=130 km/h,Vélo électrique=25 km/h,À pied=5 km/h,Tapis roulant de métro=3 km/h
Le plus chaud ?|La surface du Soleil=5 500 °C,La lave d'un volcan=1 100 °C,Un four à pizza=450 °C,L'eau bouillante=100 °C,Un sauna=80 °C,Le corps humain=37 °C,Un frigo=4 °C,Un congélateur=-18 °C
`,
/* Mort subite : question | bonne réponse | piège */
subite: `
Qui a peint la Joconde ?|Léonard de Vinci|Michel-Ange
Qui a peint « Le Cri » ?|Edvard Munch|Edgar Degas
Qui a peint « Les Nymphéas » ?|Claude Monet|Édouard Manet
Qui a écrit « Les Misérables » ?|Victor Hugo|Émile Zola
Qui a écrit « Germinal » ?|Émile Zola|Honoré de Balzac
Où est né Victor Hugo ?|Besançon|Paris
Quelle est la capitale de l'Australie ?|Canberra|Sydney
Quelle est la capitale de la Turquie ?|Ankara|Istanbul
Quelle est la capitale du Canada ?|Ottawa|Toronto
Quelle est la capitale de la Suisse ?|Berne|Genève
Quelle est la capitale du Brésil ?|Brasilia|Rio de Janeiro
Quelle est la capitale du Maroc ?|Rabat|Casablanca
Quelle est la capitale de la Slovaquie ?|Bratislava|Ljubljana
Quelle est la capitale de la Lettonie ?|Riga|Vilnius
Combien de cœurs a une pieuvre ?|Trois|Un
Combien d'os a un humain adulte ?|206|306
Quel gaz respire-t-on le plus ?|L'azote|L'oxygène
Quelle planète est la plus chaude ?|Vénus|Mercure
Une araignée est un insecte ?|Non|Oui
La tomate est, pour un botaniste…|Un fruit|Un légume
Qui a découvert la pénicilline ?|Alexander Fleming|Louis Pasteur
Qui a réalisé « Titanic » ?|James Cameron|Steven Spielberg
Qui a réalisé « Pulp Fiction » ?|Quentin Tarantino|Martin Scorsese
Qui joue Jack Sparrow ?|Johnny Depp|Orlando Bloom
Qui chante « Thriller » ?|Michael Jackson|Prince
Qui chante « Formidable » ?|Stromae|Orelsan
Qui chante « Bohemian Rhapsody » ?|Queen|The Rolling Stones
Dans quel pays est né Stromae ?|La Belgique|Le Rwanda
Dans quel pays est né Mozart ?|L'actuelle Autriche|L'Allemagne
En quelle année Louis XVI est-il guillotiné ?|1793|1789
Qui était roi de France à Marignan ?|François Ier|Henri IV
Qui a été sacré empereur en 1804 ?|Napoléon Ier|Napoléon III
En quelle année les femmes votent-elles pour la première fois en France ?|1945|1968
La Grande Muraille est visible à l'œil nu depuis la Lune ?|Faux|Vrai
Un éclair est plus chaud que la surface du Soleil ?|Vrai|Faux
Les chauves-souris sont aveugles ?|Faux|Vrai
Le mont d'or est un fromage au lait de…|Vache|Chèvre
Le comté est affiné au minimum…|4 mois|2 semaines
Dans quel département est Besançon ?|Le Doubs|Le Jura
Quel fleuve traverse Budapest ?|Le Danube|Le Rhin
Quel fleuve traverse Londres ?|La Tamise|La Severn
Quel est le plus petit pays du monde ?|Le Vatican|Monaco
Le Kilimandjaro est dans quel pays ?|La Tanzanie|Le Kenya
Machu Picchu est dans quel pays ?|Le Pérou|La Bolivie
Les temples d'Angkor sont…|Au Cambodge|En Thaïlande
Quel oiseau ne vole pas ?|Le manchot|Le pingouin torda
Comment s'appelle le petit du lièvre ?|Le levraut|Le lapereau
Comment s'appelle la femelle du sanglier ?|La laie|La truie
Que mange un panda géant ?|Surtout du bambou|Surtout de l'eucalyptus
Combien de temps dure un match de rugby ?|80 minutes|90 minutes
Combien de joueurs dans une équipe de handball sur le terrain ?|7|6
Au tennis, après 30 vient…|40|45
Quel pays a inventé le judo ?|Le Japon|La Chine
Quelle est la monnaie du Royaume-Uni ?|La livre sterling|L'euro
Quel ingrédient n'est pas dans la vraie carbonara ?|La crème|Le jaune d'œuf
Avec quoi fait-on le guacamole ?|L'avocat|Le concombre
Le saké est fait avec…|Du riz|Du soja
Quel alcool est dans le mojito ?|Le rhum|La vodka
Quel alcool est dans la margarita ?|La tequila|Le gin
Comment s'appelle le frère de Mario ?|Luigi|Wario
Dans Zelda, comment s'appelle le héros ?|Link|Zelda
Dans Star Wars, qui est le père de Luke ?|Dark Vador|Obi-Wan Kenobi
Dans Le Roi lion, qui est le père de Simba ?|Mufasa|Scar
Comment s'appelle l'âne de Shrek ?|L'Âne|Bourriquet
Quel dessinateur a créé Tintin ?|Hergé|Franquin
Qui a créé Astérix avec Uderzo ?|René Goscinny|Morris
Dans Friends, qui est paléontologue ?|Ross|Chandler
Dans Kaamelott, Perceval est…|Gallois|Breton
Combien de dents a un adulte, sagesse comprise ?|32|28
Le plus grand organe du corps humain est…|La peau|Le foie
Le sang est pompé par…|Le cœur|Les poumons
Quel métal est liquide à température ambiante ?|Le mercure|Le plomb
Quel est le symbole chimique de l'or ?|Au|Ag
Combien de zéros dans un milliard ?|9|12
Un carré est toujours un losange ?|Vrai|Faux
1 kilo de plumes ou 1 kilo de plomb ?|Pareil|Le plomb est plus lourd
Quelle heure est-il à Londres quand il est midi à Paris ?|11 heures|13 heures
`,
/* Chiffres : question | réponse | minimum | maximum | unité */
chiffres: `
Combien de marches pour monter au sommet de la tour Eiffel ?|1665|200|4000|marches
En quelle année la tour Eiffel a-t-elle été inaugurée ?|1889|1750|1950|
Quelle est la hauteur du mont Blanc ?|4806|2000|9000|m
Combien de kilomètres entre Paris et Marseille, à vol d'oiseau ?|660|200|1500|km
Combien de litres de lait pour un kilo de comté ?|10|1|40|litres
Combien pèse une meule de comté ?|40|5|120|kg
Combien d'habitants à Besançon ?|120000|20000|400000|habitants
En quelle année est né Victor Hugo ?|1802|1700|1900|
Combien de jours faut-il à la Terre pour faire le tour du Soleil ?|365|100|700|jours
Combien d'os dans un corps humain adulte ?|206|50|600|os
Combien de temps dure le film « Titanic » ?|194|80|300|minutes
En quelle année est sorti le premier « Star Wars » ?|1977|1950|2005|
En quelle année est sorti le premier iPhone ?|2007|1990|2020|
Combien de cases sur un échiquier ?|64|20|144|cases
Combien de touches sur un piano classique ?|88|30|150|touches
Combien de départements en France, outre-mer compris ?|101|50|150|départements
Quelle est la longueur d'un marathon ?|42|10|90|km
Combien pèse un éléphant d'Afrique mâle ?|6000|500|15000|kg
À quelle vitesse roule un TGV en service ?|320|100|600|km/h
Combien de pays sont membres de l'ONU ?|193|50|300|pays
Combien de cartes dans un jeu de Uno ?|108|40|200|cartes
Combien de dents a un adulte, sagesse comprise ?|32|10|60|dents
En quelle année l'homme a-t-il marché sur la Lune ?|1969|1920|2000|
Combien de minutes faut-il à la lumière du Soleil pour nous atteindre ?|8|1|60|minutes
À quelle température cuit-on une pizza dans un vrai four à bois ?|450|150|900|°C
Combien de kilomètres mesure le Doubs ?|453|50|1200|km
En quelle année a été créé Facebook ?|2004|1985|2018|
Combien de calories dans un litre de bière blonde ?|430|50|1500|kcal
Combien de pépins a une fraise, en moyenne ?|200|10|600|pépins
Combien de fois le cœur bat-il par jour ?|100000|10000|400000|fois
Quel âge avait Louis XIV en devenant roi ?|4|1|40|ans
Combien de pièces dans un puzzle classique pour adulte, la taille la plus vendue ?|1000|100|5000|pièces
`,
/* Le présentateur */
mots: {
  debut: ['Bonsoir mes chéris ! Ce soir c\'est glamour, c\'est chic, c\'est vous… enfin, presque.', 'Ma-gni-faïk ! Quel public ! Et vous, les candidats… on va y travailler.', 'Mes chéris, bienvenue ! J\'ai vu vos tenues. On va se concentrer sur les réponses.'],
  eclair: ['Le pouce, ma chérie, c\'est l\'accessoire de la saison. Plus vite, plus de points !', 'Pas de chichis : on lit, on tape, on est sublime.'],
  grille: ['Chacun son tour, mes chéris. Une réponse, une seule, et on passe le micro !', 'Attention aux fautes de goût : une erreur et tu rentres au vestiaire.'],
  chacun: ['Chacun son tour devant le portant ! Le dernier au score choisit en premier.', 'On vise la pièce forte, mes chéris. Après, il reste les soldes !'],
  subite: ['Deux réponses, une seule vie. Le stress, ça creuse les traits, alors on respire.', 'Une erreur et c\'est le banc. Le banc, ma chérie, c\'est jamais chic.'],
  chiffres: ['Donne-moi un chiffre. Pas ton âge, je ne veux pas savoir.', 'Le plus proche rafle tout. Comme moi aux ventes privées !'],
  ordre: ['On remet tout ça dans l\'ordre, mon chéri. On dirait ton armoire.', 'Du premier au dernier, et avec élégance, je te prie.'],
  intrus: ['Il y en a un qui n\'a rien à faire là. Je ne parle pas de toi, mon chéri.', 'Cherche la faute de goût dans la liste !'],
  musique: ['DJ, mon amour, monte le son ! On ferme les yeux, on ouvre les oreilles.', 'Si tu ne trouves pas, au moins danse bien.'],
  pouces: ['On échauffe les pouces, on garde le dos droit !', 'Plus besoin de cerveau. Ça en arrange certains, je les vois.'],
  foule: ['Le public a toujours raison. Sauf pour les sandales avec des chaussettes.', 'Vote comme les autres. Pour une fois, l\'originalité, non merci !'],
  finale: ['Le défilé ! Dix pas, des talons, et personne pour vous rattraper.', 'Dernier passage, mes chéris. On choisit sa chaussure, et on assume la chute !'],
  bon: ['Ma-gni-faïk !', 'Sublime, ma chérie !', 'Mais c\'est qu\'il y a quelque chose dans cette tête !', 'Le public est debout !', 'J\'ai des frissons, et pourtant j\'ai un manteau.'],
  rien: ['Personne ? Oh non, non, non, mes chéris.', 'C\'est comme un pantalon trop court : on voit tout, et ce n\'est pas beau.', 'On coupera au montage.', 'Même Lila le savait. Lila !'],
  tete: ['{p} est en tête, et ça lui va très bien au teint !', '{p} mène la danse. Les autres, on se redresse !', 'Devant, c\'est {p}. Derrière… on va dire que c\'est vintage.']
}};
