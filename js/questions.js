/* Culture générale : 10 thèmes × 5 niveaux × 8 questions.
   Une ligne = Question|bonne réponse|fausse|fausse|fausse  (les réponses sont mélangées à l'affichage).
   On peut ajouter des lignes à la FIN d'un niveau sans perdre la progression. */
window.QUIZ = {
histoire:{nom:"Histoire",niveaux:[`
En quelle année a eu lieu la prise de la Bastille ?|1789|1792|1804|1715
Quel roi de France était surnommé le Roi-Soleil ?|Louis XIV|Louis XVI|François Ier|Henri IV
Qui a été sacré empereur des Français en 1804 ?|Napoléon Bonaparte|Louis-Philippe|Charles X|Robespierre
Quel peuple a construit les pyramides de Gizeh ?|Les Égyptiens|Les Romains|Les Mayas|Les Perses
En quelle année le mur de Berlin est-il tombé ?|1989|1979|1991|1968
Quel navigateur a atteint l'Amérique en 1492 ?|Christophe Colomb|Vasco de Gama|Jacques Cartier|Magellan
Quel paquebot a coulé en avril 1912 ?|Le Titanic|Le Lusitania|Le Normandie|Le France
Quel chef gaulois a affronté César à Alésia ?|Vercingétorix|Clovis|Charles Martel|Brennus`,`
Dans quelle ville Jeanne d'Arc a-t-elle été brûlée ?|Rouen|Orléans|Reims|Paris
Quel président français a fait abolir la peine de mort en 1981 ?|François Mitterrand|Valéry Giscard d'Estaing|Jacques Chirac|Georges Pompidou
En quelle année les Françaises ont-elles voté pour la première fois ?|1945|1918|1936|1958
Quelle dynastie égyptienne compte Cléopâtre VII parmi ses membres ?|Les Ptolémées|Les Ramsès|Les Séleucides|Les Sévères
Quelle bataille Napoléon a-t-il perdue en juin 1815 ?|Waterloo|Austerlitz|Iéna|Wagram
Qui était le président des États-Unis pendant la guerre de Sécession ?|Abraham Lincoln|George Washington|Thomas Jefferson|Ulysses Grant
Quelle ville antique a été ensevelie par le Vésuve en 79 ?|Pompéi|Carthage|Troie|Syracuse
Quel roi de France a été guillotiné en janvier 1793 ?|Louis XVI|Louis XV|Louis XVIII|Charles X`,`
Quel texte signé par Henri IV en 1598 accorde des droits aux protestants ?|L'édit de Nantes|Le traité de Verdun|Le Concordat|L'édit de Villers-Cotterêts
Qui a mené l'Inde vers l'indépendance par la non-violence ?|Gandhi|Nehru|Ambedkar|Tagore
En quelle année a été signé l'armistice de la Première Guerre mondiale ?|1918|1916|1919|1920
Quel empire avait pour capitale Tenochtitlan ?|L'empire aztèque|L'empire inca|L'empire maya|L'empire olmèque
Quelle bataille de 732 est associée à Charles Martel ?|Poitiers|Bouvines|Crécy|Tolbiac
Quel nom portait le plan américain d'aide à l'Europe après 1945 ?|Le plan Marshall|Le plan Truman|Le plan Monroe|Le plan Schuman
Qui fut le premier empereur romain ?|Auguste|Jules César|Néron|Tibère
Quelle reine d'Angleterre a donné son nom à l'ère allant de 1837 à 1901 ?|Victoria|Élisabeth Ire|Anne|Marie Ire`,`
Quel traité de 843 partage l'empire de Charlemagne ?|Le traité de Verdun|Le traité de Troyes|Le traité de Tordesillas|La paix d'Augsbourg
Quel mouvement social français a obtenu les premiers congés payés en 1936 ?|Les grèves du Front populaire|La Commune|Mai 68|La révolte des canuts
Quel événement déclenche directement la Première Guerre mondiale ?|L'attentat de Sarajevo|L'affaire Dreyfus|La dépêche d'Ems|Le coup d'Agadir
Qui dirigeait l'URSS pendant la crise des missiles de Cuba ?|Nikita Khrouchtchev|Joseph Staline|Léonid Brejnev|Mikhaïl Gorbatchev
Quel Carthaginois a traversé les Alpes avec des éléphants ?|Hannibal|Hamilcar|Hasdrubal|Scipion
Quel scandale provoque la démission de Richard Nixon ?|Le Watergate|L'Irangate|L'affaire Lewinsky|Le Teapot Dome
Quelle ville s'appelait Constantinople ?|Istanbul|Athènes|Le Caire|Damas
En quelle année Nelson Mandela est-il devenu président d'Afrique du Sud ?|1994|1990|1989|1999`,`
Quel souverain gagne la bataille de Bouvines en 1214 ?|Philippe Auguste|Saint Louis|Philippe le Bel|Louis VI
Quelle paix met fin à la guerre de Trente Ans en 1648 ?|Les traités de Westphalie|Le traité d'Utrecht|La paix de Nimègue|Le traité des Pyrénées
Quel est le nom de l'épée de Roland dans la chanson de geste ?|Durandal|Joyeuse|Excalibur|Hauteclaire
Quelle révolution porte le nom d'une fleur au Portugal en 1974 ?|La révolution des Œillets|La révolution des Roses|La révolution des Tulipes|La révolution du Jasmin
Quel fils de Pépin le Bref règne brièvement aux côtés de Charlemagne ?|Carloman|Lothaire|Childéric|Louis le Pieux
Quel code de lois babylonien date d'environ 1750 av. J.-C. ?|Le code de Hammurabi|Le code de Justinien|La loi salique|La loi des Douze Tables
Quelle bataille navale de 1571 oppose la Sainte Ligue aux Ottomans ?|Lépante|Trafalgar|Actium|Aboukir
Quel président français meurt à l'Élysée en 1899 ?|Félix Faure|Sadi Carnot|Paul Doumer|Émile Loubet`]},

geo:{nom:"Géographie",niveaux:[`
Quelle est la capitale de l'Italie ?|Rome|Milan|Venise|Naples
Quel est le plus grand océan du monde ?|L'océan Pacifique|L'océan Atlantique|L'océan Indien|L'océan Arctique
Quel fleuve traverse Paris ?|La Seine|La Loire|Le Rhône|La Garonne
Sur quel continent se trouve le désert du Sahara ?|L'Afrique|L'Asie|L'Océanie|L'Amérique
Quel pays a la forme d'une botte ?|L'Italie|La Grèce|Le Portugal|La Croatie
Quelle est la capitale de l'Espagne ?|Madrid|Barcelone|Séville|Valence
Quel est le plus haut sommet des Alpes ?|Le mont Blanc|Le Cervin|Le mont Rose|La Meije
Quel pays est le plus vaste du monde ?|La Russie|Le Canada|La Chine|Les États-Unis`,`
Quelle est la capitale de l'Australie ?|Canberra|Sydney|Melbourne|Perth
Quelle est la capitale du Canada ?|Ottawa|Toronto|Montréal|Vancouver
Quel détroit sépare l'Espagne du Maroc ?|Gibraltar|Le Bosphore|Messine|Béring
Dans quel pays se trouve le Machu Picchu ?|Le Pérou|La Bolivie|Le Mexique|Le Chili
Quelle ville française est surnommée la Ville rose ?|Toulouse|Montpellier|Bordeaux|Nîmes
Quelle langue parle-t-on au Brésil ?|Le portugais|L'espagnol|Le brésilien|Le français
Quelle mer borde la Côte d'Azur ?|La Méditerranée|L'Adriatique|La mer du Nord|La mer Noire
Quel pays a pour capitale Nairobi ?|Le Kenya|L'Ouganda|La Tanzanie|L'Éthiopie`,`
Quelle est la capitale de la Turquie ?|Ankara|Istanbul|Izmir|Antalya
Quelle est la plus grande île de la Méditerranée ?|La Sicile|La Sardaigne|La Corse|Chypre
Quel est le plus long fleuve de France ?|La Loire|Le Rhône|La Seine|La Garonne
Quel pays possède l'archipel des Açores ?|Le Portugal|L'Espagne|La France|Le Royaume-Uni
Dans quel océan se trouve Madagascar ?|L'océan Indien|L'océan Atlantique|L'océan Pacifique|L'océan Austral
Quelle chaîne de montagnes sépare la France de l'Espagne ?|Les Pyrénées|Les Alpes|Les Vosges|Le Jura
Quelle est la capitale de la Nouvelle-Zélande ?|Wellington|Auckland|Christchurch|Hamilton
Quel pays est entièrement entouré par l'Afrique du Sud ?|Le Lesotho|Le Botswana|La Namibie|Le Malawi`,`
Quelle est la capitale du Kazakhstan ?|Astana|Almaty|Tachkent|Bichkek
Quel est le lac le plus profond du monde ?|Le lac Baïkal|Le lac Tanganyika|Le lac Supérieur|Le lac Victoria
Combien de pays ont une frontière terrestre avec le Portugal ?|Un|Deux|Trois|Aucun
Quelle ville est à cheval sur l'Europe et l'Asie ?|Istanbul|Athènes|Tbilissi|Odessa
Quelle est la capitale du Maroc ?|Rabat|Casablanca|Marrakech|Fès
Quel est le point culminant de l'Afrique ?|Le Kilimandjaro|Le mont Kenya|Le Toubkal|Le Ras Dashen
Quel pays a pour capitale Reykjavik ?|L'Islande|La Finlande|Le Danemark|L'Estonie
Quelle mer fermée très salée borde la Jordanie ?|La mer Morte|La mer Rouge|La mer Caspienne|La mer d'Aral`,`
Quelle est la capitale du Bhoutan ?|Thimphou|Katmandou|Dacca|Vientiane
Quelle est la capitale du Burkina Faso ?|Ouagadougou|Bamako|Niamey|Lomé
Quel détroit sépare la Russie de l'Alaska ?|Le détroit de Béring|Le détroit de Davis|Le détroit de Magellan|Le détroit d'Ormuz
Dans quel pays se trouve la ville de Tombouctou ?|Le Mali|Le Niger|Le Tchad|La Mauritanie
Quel est le plus petit État d'Afrique continentale ?|La Gambie|Le Lesotho|Le Togo|La Guinée-Bissau
Quelle île partagent Haïti et la République dominicaine ?|Hispaniola|Cuba|La Jamaïque|Porto Rico
Quelle est la capitale du Suriname ?|Paramaribo|Georgetown|Cayenne|Asuncion
Quel est le seul pays d'Amérique centrale dont l'anglais est la langue officielle ?|Le Belize|Le Honduras|Le Panama|Le Nicaragua`]},

sciences:{nom:"Sciences",niveaux:[`
Quelle est la formule chimique de l'eau ?|H2O|CO2|O2|NaCl
Combien de planètes compte le système solaire ?|8|7|9|10
Quelle planète est surnommée la planète rouge ?|Mars|Vénus|Jupiter|Mercure
Quel organe pompe le sang ?|Le cœur|Le foie|Le poumon|Le rein
Quel gaz respirons-nous pour vivre ?|L'oxygène|L'hélium|L'hydrogène|Le méthane
À quelle température l'eau bout-elle au niveau de la mer ?|100 °C|90 °C|120 °C|80 °C
Quel est l'astre au centre du système solaire ?|Le Soleil|La Terre|La Lune|Jupiter
Combien de côtés a un hexagone ?|6|5|7|8`,`
Qui a formulé la théorie de la relativité ?|Albert Einstein|Isaac Newton|Niels Bohr|Galilée
Quel est le gaz le plus abondant dans l'air ?|L'azote|L'oxygène|Le dioxyde de carbone|L'argon
Quel est le plus grand organe du corps humain ?|La peau|Le foie|Le cerveau|L'intestin
Quelle est la plus grande planète du système solaire ?|Jupiter|Saturne|Neptune|Uranus
Qui a mis au point le vaccin contre la rage ?|Louis Pasteur|Alexander Fleming|Robert Koch|Edward Jenner
Quel métal a pour symbole Fe ?|Le fer|Le fluor|L'étain|Le plomb
Combien de degrés font les angles d'un triangle plat ?|180|90|360|270
Qui fut le premier homme à marcher sur la Lune ?|Neil Armstrong|Buzz Aldrin|Youri Gagarine|Michael Collins`,`
Combien d'os compte un squelette humain adulte, en général ?|206|186|226|256
Quel élément a pour symbole Au ?|L'or|L'argent|L'aluminium|Le cuivre
Quelle partie de la cellule contient l'essentiel de l'ADN ?|Le noyau|La membrane|Le ribosome|Le cytoplasme
Quelle unité mesure la résistance électrique ?|L'ohm|Le volt|L'ampère|Le watt
Combien de temps la lumière du Soleil met-elle pour atteindre la Terre ?|Environ 8 minutes|Environ 8 secondes|Environ 1 heure|Environ 1 jour
Quel scientifique a découvert la pénicilline ?|Alexander Fleming|Louis Pasteur|Marie Curie|Jonas Salk
Quel est le seul nombre premier pair ?|2|0|4|6
Quelle est la planète la plus chaude du système solaire ?|Vénus|Mercure|Mars|Jupiter`,`
Dans quelles disciplines Marie Curie a-t-elle reçu ses deux Nobel ?|Physique et chimie|Physique et médecine|Chimie et médecine|Chimie et paix
Quel est l'élément le plus abondant dans l'Univers ?|L'hydrogène|L'hélium|L'oxygène|Le carbone
Quel est le plus petit os du corps humain ?|L'étrier|Le marteau|L'enclume|Le coccyx
Quelle particule porte une charge négative ?|L'électron|Le proton|Le neutron|Le photon
Quelle hormone fait baisser la glycémie ?|L'insuline|Le glucagon|L'adrénaline|Le cortisol
Quel métal est liquide à température ambiante ?|Le mercure|Le zinc|Le plomb|Le sodium
Quelle échelle mesure l'acidité d'une solution ?|Le pH|L'échelle de Mohs|L'échelle de Beaufort|L'échelle de Scoville
Combien de chromosomes contient une cellule humaine ordinaire ?|46|23|48|44`,`
Quel est l'élément chimique de numéro atomique 1 ?|L'hydrogène|L'hélium|Le lithium|Le carbone
Quelle est la valeur approchée de la vitesse du son dans l'air à 20 °C ?|340 m/s|1 000 m/s|150 m/s|3 000 m/s
Quel savant a établi les lois du mouvement des planètes ?|Johannes Kepler|Tycho Brahe|Nicolas Copernic|Giordano Bruno
Quel paradoxe met en scène un chat à la fois mort et vivant ?|Celui de Schrödinger|Celui de Fermi|Celui d'Olbers|Celui de Zénon
Quelle lune de Saturne possède une atmosphère épaisse ?|Titan|Europe|Encelade|Io
Quel minéral occupe le rang 10 sur l'échelle de Mohs ?|Le diamant|Le corindon|Le quartz|La topaze
Comment s'appelle le passage direct de l'état solide à l'état gazeux ?|La sublimation|La fusion|La condensation|La vaporisation
Quelle mathématicienne a écrit un programme pour la machine de Babbage ?|Ada Lovelace|Sophie Germain|Emmy Noether|Grace Hopper`]},

cinema:{nom:"Ciné et séries",niveaux:[`
Comment s'appelle le lion héros du film Disney de 1994 ?|Simba|Mufasa|Scar|Nala
Dans quelle école Harry Potter étudie-t-il ?|Poudlard|Beauxbâtons|Durmstrang|Ilvermorny
Quel acteur joue Jack dans Titanic ?|Leonardo DiCaprio|Brad Pitt|Johnny Depp|Matt Damon
Quel poisson cherche-t-on dans un film Pixar de 2003 ?|Nemo|Dory|Marin|Polochon
Quel super-héros est l'alter ego de Bruce Wayne ?|Batman|Superman|Iron Man|Flash
Dans Toy Story, quel jouet est un ranger de l'espace ?|Buzz l'Éclair|Woody|Rex|Zigzag
Quel ogre vert vit dans un marais ?|Shrek|Hulk|Grinch|Yoda
Quel acteur joue Driss dans Intouchables ?|Omar Sy|Jamel Debbouze|François Cluzet|Kad Merad`,`
Qui a réalisé Jurassic Park ?|Steven Spielberg|James Cameron|George Lucas|Ridley Scott
Dans La Casa de Papel, quel peintre inspire les masques ?|Salvador Dalí|Pablo Picasso|Francisco de Goya|Joan Miró
Quel professeur de chimie devient fabricant de drogue dans Breaking Bad ?|Walter White|Jesse Pinkman|Saul Goodman|Hank Schrader
Dans Friends, quel est le café préféré du groupe ?|Le Central Perk|Le MacLaren's|Le Monk's|Le Luke's
Qui joue le capitaine Jack Sparrow ?|Johnny Depp|Orlando Bloom|Geoffrey Rush|Javier Bardem
Qui est le père de Luke Skywalker ?|Dark Vador|Obi-Wan Kenobi|Palpatine|Han Solo
Quelle actrice joue Amélie Poulain ?|Audrey Tautou|Marion Cotillard|Mélanie Laurent|Léa Seydoux
Dans Matrix, quelle pilule Neo choisit-il ?|La rouge|La bleue|La verte|La blanche`,`
Quel film a remporté la Palme d'or 2019 ?|Parasite|Roma|Joker|The Square
Qui a réalisé Pulp Fiction ?|Quentin Tarantino|Martin Scorsese|David Fincher|Joel Coen
Quelle ville fictive est protégée par Batman ?|Gotham City|Metropolis|Star City|Central City
Dans Stranger Things, comment s'appelle la dimension parallèle ?|Le Monde à l'envers|Le Néant|L'Autre Côté|Les Limbes
Quel film raconte un naufragé ami avec un ballon nommé Wilson ?|Seul au monde|L'Odyssée de Pi|The Revenant|Le Terminal
Quel studio a produit Le Voyage de Chihiro ?|Le studio Ghibli|Toei Animation|Madhouse|Pixar
Quelle famille règne sur Winterfell dans Game of Thrones ?|Les Stark|Les Lannister|Les Targaryen|Les Baratheon
Quel acteur incarne le Joker dans The Dark Knight ?|Heath Ledger|Joaquin Phoenix|Jack Nicholson|Jared Leto`,`
Quel réalisateur a signé Fenêtre sur cour et Psychose ?|Alfred Hitchcock|Orson Welles|Billy Wilder|Fritz Lang
Quel film français a remporté l'Oscar du meilleur film en 2012 ?|The Artist|Amour|Entre les murs|La Môme
Dans quel film entend-on « Je suis ton père » ?|L'Empire contre-attaque|Un nouvel espoir|Le Retour du Jedi|La Menace fantôme
Qui a composé la musique de Star Wars ?|John Williams|Hans Zimmer|Ennio Morricone|Danny Elfman
Qui a réalisé La Haine ?|Mathieu Kassovitz|Luc Besson|Jacques Audiard|Gaspar Noé
Quelle entreprise emploie Michael Scott dans The Office ?|Dunder Mifflin|Initech|Wernham Hogg|Vandelay
Quel hôtel sert de décor à Shining ?|L'Overlook|Le Bates Motel|Le Grand Budapest|Le Continental
Quel film de Christopher Nolan parle de rêves partagés ?|Inception|Interstellar|Tenet|Memento`,`
Qui a réalisé Les Quatre Cents Coups ?|François Truffaut|Jean-Luc Godard|Éric Rohmer|Claude Chabrol
Quel film muet de Fritz Lang date de 1927 ?|Metropolis|Nosferatu|Le Cabinet du docteur Caligari|Faust
Quel réalisateur japonais a signé Les Sept Samouraïs ?|Akira Kurosawa|Yasujiro Ozu|Kenji Mizoguchi|Takeshi Kitano
Quel nom mystérieux ouvre Citizen Kane ?|Rosebud|Xanadu|Rebecca|Laura
Quel film de Méliès montre une fusée dans l'œil de la Lune ?|Le Voyage dans la Lune|L'Homme à la tête en caoutchouc|À la conquête du pôle|Le Manoir du diable
Quelle réalisatrice a signé Cléo de 5 à 7 ?|Agnès Varda|Chantal Akerman|Marguerite Duras|Claire Denis
Quelle actrice a gagné quatre Oscars de la meilleure actrice ?|Katharine Hepburn|Meryl Streep|Ingrid Bergman|Bette Davis
Dans quelle ville se déroule la série The Wire ?|Baltimore|Chicago|Détroit|Philadelphie`]},

musique:{nom:"Musique",niveaux:[`
Combien de cordes a une guitare classique ?|6|4|5|8
Quel groupe comptait John, Paul, George et Ringo ?|Les Beatles|Les Rolling Stones|Queen|Les Beach Boys
Qui chante Billie Jean ?|Michael Jackson|Prince|Stevie Wonder|Lionel Richie
Quel chanteur belge interprète Papaoutai ?|Stromae|Damso|Roméo Elvis|Angèle
Quel instrument a des touches noires et blanches ?|Le piano|La harpe|Le violon|La flûte
Quel duo français portait des casques de robots ?|Daft Punk|Justice|Air|Cassius
Qui chante La Vie en rose en 1947 ?|Édith Piaf|Dalida|Barbara|Juliette Gréco
Quelle chanteuse est surnommée Queen B ?|Beyoncé|Rihanna|Britney Spears|Adele`,`
Qui était le chanteur du groupe Queen ?|Freddie Mercury|Brian May|David Bowie|Roger Daltrey
Quel compositeur devenu sourd a écrit la Neuvième Symphonie ?|Beethoven|Mozart|Bach|Chopin
Qui chante Rolling in the Deep ?|Adele|Amy Winehouse|Duffy|Dua Lipa
De quel pays vient le groupe ABBA ?|La Suède|La Norvège|Le Danemark|Les Pays-Bas
Quel chanteur jamaïcain a popularisé le reggae dans le monde ?|Bob Marley|Jimmy Cliff|Peter Tosh|Shaggy
Qui chante Je te promets et Allumer le feu ?|Johnny Hallyday|Eddy Mitchell|Renaud|Jean-Jacques Goldman
À quelle famille appartient le violon ?|Les cordes|Les bois|Les cuivres|Les percussions
Quel rappeur a pour vrai nom Marshall Mathers ?|Eminem|50 Cent|Drake|Jay-Z`,`
Quel groupe a sorti l'album The Dark Side of the Moon ?|Pink Floyd|Led Zeppelin|The Who|Genesis
Qui a composé La Flûte enchantée ?|Mozart|Haydn|Verdi|Rossini
Quel groupe marseillais chante Je danse le Mia ?|IAM|NTM|Fonky Family|Psy 4 de la rime
Quel groupe chante Smells Like Teen Spirit ?|Nirvana|Pearl Jam|Soundgarden|Radiohead
Combien de touches a un piano moderne standard ?|88|76|92|100
Qui a écrit et chanté Ne me quitte pas ?|Jacques Brel|Léo Ferré|Georges Brassens|Charles Aznavour
Quelle chanteuse a sorti l'album Back to Black ?|Amy Winehouse|Lily Allen|Adele|Joss Stone
Quel guitariste a brûlé sa guitare à Monterey en 1967 ?|Jimi Hendrix|Eric Clapton|Jimmy Page|Keith Richards`,`
Qui a composé Les Quatre Saisons ?|Vivaldi|Haendel|Bach|Corelli
Quel compositeur a écrit le Boléro ?|Maurice Ravel|Claude Debussy|Erik Satie|Gabriel Fauré
Quelle ville est le berceau du label Motown ?|Détroit|Memphis|Chicago|La Nouvelle-Orléans
Quel album de Michael Jackson est sorti en 1982 ?|Thriller|Bad|Off the Wall|Dangerous
Quel trompettiste a enregistré Kind of Blue ?|Miles Davis|Louis Armstrong|Chet Baker|Dizzy Gillespie
Quel opéra de Bizet se passe à Séville ?|Carmen|La Traviata|Tosca|Faust
Combien de lignes compte une portée ?|5|4|6|7
Quel groupe britannique chante Wonderwall ?|Oasis|Blur|Pulp|The Verve`,`
Quel compositeur a écrit les Gymnopédies ?|Erik Satie|Claude Debussy|Francis Poulenc|Camille Saint-Saëns
Quel ballet de Stravinsky fit scandale à Paris en 1913 ?|Le Sacre du printemps|L'Oiseau de feu|Petrouchka|Pulcinella
Quel saxophoniste a signé A Love Supreme ?|John Coltrane|Charlie Parker|Sonny Rollins|Stan Getz
Quel tempo est le plus lent ?|Largo|Allegro|Presto|Andante
Dans quelle ville Wagner a-t-il fait bâtir son théâtre ?|Bayreuth|Salzbourg|Leipzig|Dresde
Quelle note vaut la moitié d'une noire ?|La croche|La blanche|La ronde|La double croche
Qui a composé Le Carnaval des animaux ?|Camille Saint-Saëns|Georges Bizet|Jules Massenet|Hector Berlioz
Quel groupe allemand a sorti l'album Autobahn ?|Kraftwerk|Tangerine Dream|Can|Scorpions`]},

sport:{nom:"Sport",niveaux:[`
Combien de joueurs une équipe de foot aligne-t-elle sur le terrain ?|11|10|12|9
Dans quel sport Rafael Nadal est-il une légende ?|Le tennis|Le golf|Le football|La natation
De quelle couleur est le maillot du leader du Tour de France ?|Jaune|Vert|Rouge|Blanc
Quel pays a gagné la Coupe du monde de football 2018 ?|La France|La Croatie|La Belgique|Le Brésil
Combien de points vaut un panier marqué loin derrière l'arc au basket ?|3|2|4|1
Combien d'anneaux compte le logo olympique ?|5|4|6|7
Dans quel sport utilise-t-on un volant et une raquette ?|Le badminton|Le squash|Le tennis de table|Le padel
Quel sportif jamaïcain est surnommé « la foudre » ?|Usain Bolt|Yohan Blake|Asafa Powell|Carl Lewis`,`
Dans quelle ville se joue Roland-Garros ?|Paris|Lyon|Monaco|Nice
Qui a marqué deux buts de la tête en finale du Mondial 1998 ?|Zinédine Zidane|Thierry Henry|David Trezeguet|Lilian Thuram
Combien de joueurs compte une équipe de rugby à XV sur le terrain ?|15|13|11|14
Combien de sets faut-il gagner en Grand Chelem chez les hommes ?|3|2|4|5
Quel judoka français est multiple champion olympique en plus de 100 kg ?|Teddy Riner|David Douillet|Luka Mkheidze|Lucie Décosse
Quel art martial se pratique sur un tatami avec des ceintures et signifie « voie de la souplesse » ?|Le judo|Le karaté|Le taekwondo|L'aïkido
Quel boxeur se disait « le plus grand » et s'appelait Cassius Clay ?|Mohamed Ali|Mike Tyson|Joe Frazier|George Foreman
Quelle distance mesure un marathon ?|42,195 km|40 km|45,5 km|38,6 km`,`
Quelle ville a accueilli les Jeux d'été de 2016 ?|Rio de Janeiro|Londres|Pékin|Tokyo
Combien de trous compte un parcours de golf classique ?|18|9|12|21
Quel nageur a gagné 23 médailles d'or olympiques ?|Michael Phelps|Mark Spitz|Ian Thorpe|Ryan Lochte
Dans quel sport parle-t-on d'ippon ?|Le judo|L'escrime|La boxe|Le sumo
Quel pays a gagné la première Coupe du monde de football en 1930 ?|L'Uruguay|Le Brésil|L'Argentine|L'Italie
Combien de points rapporte un essai au rugby à XV ?|5|3|7|4
Quelle équipe de NBA a compté Michael Jordan pendant ses six titres ?|Les Chicago Bulls|Les Los Angeles Lakers|Les Boston Celtics|Les Washington Wizards
Sur quelle surface se joue Wimbledon ?|Le gazon|La terre battue|Le dur|La moquette`,`
Qui a été le premier à courir le 100 m en moins de 9,60 s ?|Usain Bolt|Tyson Gay|Maurice Greene|Justin Gatlin
Combien de joueurs une équipe de handball aligne-t-elle ?|7|6|8|5
Quel Français a remporté cinq Tours de France, dont le dernier en 1985 ?|Bernard Hinault|Jacques Anquetil|Laurent Fignon|Raymond Poulidor
Quelle escrime permet de toucher tout le corps ?|L'épée|Le fleuret|Le sabre|Le bâton
Quel pilote a remporté sept titres de F1, dont cinq avec Ferrari ?|Michael Schumacher|Lewis Hamilton|Ayrton Senna|Alain Prost
Quelle épreuve d'athlétisme réunit 10 disciplines ?|Le décathlon|L'heptathlon|Le pentathlon|Le triathlon
Dans quel pays est né le sumo ?|Le Japon|La Chine|La Corée du Sud|La Mongolie
Quelle gymnaste a obtenu le premier 10 parfait aux Jeux de 1976 ?|Nadia Comaneci|Olga Korbut|Simone Biles|Larissa Latynina`,`
Où ont eu lieu les premiers Jeux olympiques modernes en 1896 ?|Athènes|Paris|Londres|Rome
Quel joueur a marqué 13 buts lors du Mondial 1958 ?|Just Fontaine|Raymond Kopa|Pelé|Garrincha
Dans quelle ville se sont tenus les premiers Jeux d'hiver en 1924 ?|Chamonix|Saint-Moritz|Grenoble|Innsbruck
Quel mot désigne trois strikes d'affilée au bowling ?|Un turkey|Un spare|Un split|Un hook
Quel score met fin à une manche de fléchettes classique ?|Atteindre 0 en partant de 501|Atteindre 501|Atteindre 180|Atteindre 100
Quel sauteur a inventé une technique dorsale, gagnante aux Jeux de 1968 ?|Dick Fosbury|Bob Beamon|Javier Sotomayor|Jesse Owens
Quel sport désigne le mot « futevôlei » au Brésil ?|Un mélange de foot et de beach-volley|Un foot en salle|Un volley assis|Un foot à cheval
Quel Néerlandais a inspiré le football total des années 1970 ?|Johan Cruyff|Marco van Basten|Ruud Gullit|Dennis Bergkamp`]},

nature:{nom:"Animaux et nature",niveaux:[`
Quel est l'animal terrestre le plus rapide ?|Le guépard|Le lion|L'antilope|Le cheval
Combien de pattes a une araignée ?|8|6|10|4
Que mange principalement le panda géant ?|Du bambou|Des fruits|Du poisson|De l'eucalyptus
Quel est le plus grand animal du monde ?|La baleine bleue|L'éléphant d'Afrique|Le cachalot|Le requin-baleine
Comment s'appelle le petit de la vache ?|Le veau|L'agneau|Le poulain|Le chevreau
Quel insecte fabrique du miel ?|L'abeille|La guêpe|La fourmi|Le bourdon
Quel oiseau ne vole pas et vit surtout dans l'hémisphère Sud ?|Le manchot|Le pingouin torda|La mouette|Le pélican
Quel arbre donne des glands ?|Le chêne|Le hêtre|Le châtaignier|Le bouleau`,`
Quel mammifère est capable de voler activement ?|La chauve-souris|L'écureuil volant|Le phalanger|Le colugo
Comment appelle-t-on un animal qui mange de tout ?|Un omnivore|Un herbivore|Un carnivore|Un insectivore
Quel est le plus grand félin sauvage ?|Le tigre|Le lion|Le jaguar|Le puma
Où vivent les ours polaires ?|En Arctique|En Antarctique|En Patagonie|Au Groenland et en Antarctique
Que produit la photosynthèse en plus du sucre ?|De l'oxygène|Du méthane|De l'azote|Du sel
Quel animal peut changer la couleur de sa peau ?|Le caméléon|L'iguane|Le gecko|Le varan
Quel est le cri de la chouette hulotte ?|Le hululement|Le croassement|Le gazouillis|Le glapissement
Combien de cœurs a une pieuvre ?|3|1|2|8`,`
Quel mammifère pond des œufs ?|L'ornithorynque|Le koala|Le tatou|Le paresseux
Quel est l'oiseau le plus grand du monde ?|L'autruche|L'émeu|Le casoar|L'albatros
Comment s'appelle la femelle du sanglier ?|La laie|La biche|La hase|La truie
Comment s'appelle la femelle du cheval ?|La jument|La pouliche|L'ânesse|La mule
Quel champignon rouge à points blancs est toxique ?|L'amanite tue-mouches|Le cèpe|La girolle|Le bolet
Combien d'estomacs (poches) a une vache ?|4|1|2|3
Quel poisson remonte les rivières pour se reproduire ?|Le saumon|Le thon|La sardine|La sole
Quel arbre perd ses aiguilles en hiver ?|Le mélèze|Le sapin|L'épicéa|Le pin sylvestre`,`
Comment appelle-t-on un groupe de loups ?|Une meute|Une harde|Un essaim|Une nuée
Quel est le plus proche parent vivant de l'homme, avec le bonobo ?|Le chimpanzé|Le gorille|L'orang-outan|Le gibbon
Quel animal a les empreintes digitales très proches des nôtres ?|Le koala|Le raton laveur|Le panda roux|Le lémurien
Quel est le plus gros rongeur du monde ?|Le capybara|Le castor|Le ragondin|Le porc-épic
Comment s'appelle le petit du lièvre ?|Le levraut|Le lapereau|Le marcassin|Le faon
Quel oiseau est capable de voler en marche arrière ?|Le colibri|Le martinet|L'hirondelle|Le faucon
De quelle plante tire-t-on la vanille ?|Une orchidée|Un palmier|Un acacia|Une liane de poivre
Quel scientifique est l'auteur de L'Origine des espèces ?|Charles Darwin|Jean-Baptiste Lamarck|Gregor Mendel|Alfred Wallace`,`
Quel petit animal survit au vide spatial et au froid extrême ?|Le tardigrade|Le rotifère|L'acarien|Le krill
Quelle étude porte sur les champignons ?|La mycologie|L'ornithologie|L'entomologie|La malacologie
Quel requin vit plusieurs siècles ?|Le requin du Groenland|Le requin blanc|Le requin-marteau|Le requin-tigre
Quel animal produit des crottes en forme de cubes ?|Le wombat|Le kangourou|Le lama|Le tapir
Quel poisson vit avec les anémones ?|Le poisson-clown|Le poisson-lune|Le baliste|Le mérou
Quel est le seul arbre survivant de sa famille, aux feuilles en éventail ?|Le ginkgo|Le séquoia|Le baobab|L'araucaria
Quel cétacé porte une longue dent torsadée, comme une corne ?|Le narval|Le béluga|Le cachalot|L'orque
Chez l'hippocampe, qui porte les petits ?|Le mâle|La femelle|Les deux|Aucun des deux`]},

bouffe:{nom:"Cuisine",niveaux:[`
Quel fromage met-on traditionnellement sur une pizza margherita ?|La mozzarella|Le comté|Le roquefort|Le cheddar
Avec quel légume fait-on des frites ?|La pomme de terre|La carotte|Le navet|Le panais
De quel pays viennent les sushis ?|Le Japon|La Chine|La Corée|La Thaïlande
Quel fruit sert à faire le guacamole ?|L'avocat|Le kiwi|La courgette|Le citron
Quel ingrédient fait lever le pain ?|La levure|Le sel|Le beurre|L'huile
Avec quoi fait-on le vin ?|Du raisin|Des pommes|Du houblon|Des prunes
Quelle est la base du chocolat ?|Le cacao|Le café|La caroube|La noisette
Quel gâteau breton est très riche en beurre et caramélisé ?|Le kouign-amann|Le cannelé|Le baba|Le clafoutis`,`
De quelle ville vient la bouillabaisse ?|Marseille|Nice|Toulon|Sète
De quel lait est fait le roquefort ?|De brebis|De vache|De chèvre|De bufflonne
Quel plat espagnol est à base de riz et de safran ?|La paella|Le gazpacho|La tortilla|Les tapas
Quelle sauce est à base de jaune d'œuf, d'huile et de moutarde ?|La mayonnaise|La béchamel|La vinaigrette|Le ketchup
Quelle céréale sert à faire la polenta ?|Le maïs|Le blé|Le riz|L'orge
Quel pays a inventé la feta ?|La Grèce|La Turquie|L'Italie|La Bulgarie
Quelle spécialité mexicaine utilise une galette de maïs garnie ?|Le taco|L'empanada|L'arepa|Le falafel
Quelle pâte utilise-t-on pour un éclair ?|La pâte à choux|La pâte feuilletée|La pâte brisée|La pâte sablée`,`
Quelle ville est célèbre pour ses cannelés ?|Bordeaux|Lyon|Nantes|Lille
Quel est l'ingrédient principal du houmous ?|Le pois chiche|La lentille|Le haricot blanc|La fève
Quelle épice est la plus chère au poids ?|Le safran|La vanille|La cannelle|La cardamome
Que contient une sauce béchamel ?|Beurre, farine, lait|Œufs, huile, vinaigre|Crème, vin, échalote|Tomate, ail, basilic
Quel fromage utilise-t-on pour un tiramisu ?|Le mascarpone|La ricotta|La burrata|Le gorgonzola
Quelle région est célèbre pour la choucroute garnie ?|L'Alsace|La Bretagne|L'Auvergne|La Provence
Quel apéritif anisé est associé à Marseille ?|Le pastis|Le pineau|La suze|Le kir
Que signifie « al dente » ?|Ferme sous la dent|Très cuit|Sans sel|Servi froid`,`
Avec quoi prépare-t-on le tofu ?|Du soja|Du riz|Du blé|Du sésame
Quelle est la base d'un mojito ?|Du rhum|De la vodka|Du gin|De la tequila
Quel chef a écrit Le Guide culinaire en 1903 ?|Auguste Escoffier|Paul Bocuse|Antonin Carême|Joël Robuchon
Quelle partie du safran utilise-t-on ?|Les stigmates|Les racines|Les graines|Les feuilles
Quel plat coréen est fait de chou fermenté ?|Le kimchi|Le bibimbap|Le bulgogi|Le tteokbokki
Quelle pâte italienne ressemble à de petites oreilles ?|Les orecchiette|Les farfalle|Les conchiglie|Les penne
Quel fruit sert à faire le calvados ?|La pomme|La prune|La cerise|Le raisin
Quelle méthode cuit un aliment dans sa propre graisse, à feu doux ?|Le confit|Le flambage|Le pochage|Le blanchiment`,`
Quel champignon pousse au pied des chênes et vaut très cher ?|La truffe|La morille|La girolle|Le cèpe
Quel nom donne-t-on à la réaction qui dore la viande ?|La réaction de Maillard|La réaction de Haber|La gélification|L'émulsion
Quelle sauce ajoute de l'estragon à une base proche de la hollandaise ?|La béarnaise|La gribiche|La ravigote|La Mornay
De quel pays vient le ceviche comme plat national ?|Le Pérou|Le Chili|L'Argentine|Cuba
Quelle plante donne la tequila ?|L'agave|Le maïs|La canne à sucre|Le cactus cierge
Quelle échelle mesure la force des piments ?|L'échelle de Scoville|L'échelle de Mohs|L'échelle de Brix|L'échelle de Richter
Quel nom porte une coupe en très petits dés réguliers ?|La brunoise|La julienne|La chiffonade|Le sifflet
Quelle pâtisserie doit son nom à une course cycliste ?|Le Paris-Brest|Le saint-honoré|L'opéra|Le mille-feuille`]},

arts:{nom:"Arts et livres",niveaux:[`
Qui a peint La Joconde ?|Léonard de Vinci|Michel-Ange|Raphaël|Botticelli
Qui a écrit Les Misérables ?|Victor Hugo|Émile Zola|Alexandre Dumas|Gustave Flaubert
Dans quel musée se trouve La Joconde ?|Le Louvre|Le musée d'Orsay|Le Prado|Les Offices
Qui a écrit Le Petit Prince ?|Antoine de Saint-Exupéry|Marcel Pagnol|Jules Verne|Jacques Prévert
Quel peintre s'est coupé l'oreille ?|Vincent van Gogh|Paul Gauguin|Claude Monet|Edgar Degas
Comment s'appelle le chien de Tintin ?|Milou|Idéfix|Rantanplan|Pif
Quel ami d'Astérix est tombé dans la marmite ?|Obélix|Panoramix|Assurancetourix|Abraracourcix
Qui a écrit Roméo et Juliette ?|William Shakespeare|Molière|Charles Dickens|Goethe`,`
Qui a écrit Les Fables mettant en scène la cigale et la fourmi en vers français ?|Jean de La Fontaine|Charles Perrault|Molière|Boileau
Quel peintre a réalisé les Nymphéas ?|Claude Monet|Auguste Renoir|Édouard Manet|Paul Cézanne
Qui a écrit Vingt Mille Lieues sous les mers ?|Jules Verne|Victor Hugo|H. G. Wells|Jack London
Quel artiste a peint Guernica ?|Pablo Picasso|Salvador Dalí|Joan Miró|Henri Matisse
Quelle pièce de Molière parle d'un homme avare nommé Harpagon ?|L'Avare|Tartuffe|Le Misanthrope|Le Bourgeois gentilhomme
Quel détective habite au 221B Baker Street ?|Sherlock Holmes|Hercule Poirot|Arsène Lupin|Maigret
Qui a écrit Harry Potter ?|J. K. Rowling|Suzanne Collins|J. R. R. Tolkien|Philip Pullman
Qui a conçu la statue de la Liberté ?|Auguste Bartholdi|Auguste Rodin|Camille Claudel|Antoine Bourdelle`,`
Qui a sculpté Le Penseur ?|Auguste Rodin|Camille Claudel|Michel-Ange|Aristide Maillol
Qui a écrit L'Étranger ?|Albert Camus|Jean-Paul Sartre|André Malraux|Boris Vian
Quel mouvement regroupe Monet, Renoir et Pissarro ?|L'impressionnisme|Le cubisme|Le surréalisme|Le fauvisme
Qui a peint le plafond de la chapelle Sixtine ?|Michel-Ange|Léonard de Vinci|Le Caravage|Titien
Qui a écrit 1984 ?|George Orwell|Aldous Huxley|Ray Bradbury|Philip K. Dick
Quel roman suit Emma, mariée à un médecin normand ?|Madame Bovary|Nana|Bel-Ami|Thérèse Raquin
Quel peintre espagnol a peint des montres molles ?|Salvador Dalí|Pablo Picasso|Joan Miró|Diego Vélasquez
Quel prix littéraire est remis chaque automne chez Drouant, avec le Renaudot ?|Le prix Goncourt|Le prix Femina|Le prix Médicis|Le prix Interallié`,`
Qui a peint La Jeune Fille à la perle ?|Johannes Vermeer|Rembrandt|Frans Hals|Rubens
Quel auteur a écrit la série des Rougon-Macquart ?|Émile Zola|Honoré de Balzac|Guy de Maupassant|Stendhal
Qui a écrit Crime et Châtiment ?|Dostoïevski|Tolstoï|Tchekhov|Gogol
Quel artiste a peint des boîtes de soupe Campbell ?|Andy Warhol|Roy Lichtenstein|Keith Haring|Jackson Pollock
Quel architecte a conçu la Sagrada Família ?|Antoni Gaudí|Le Corbusier|Ricardo Bofill|Santiago Calatrava
Quelle autrice a publié Le Deuxième Sexe ?|Simone de Beauvoir|Marguerite Duras|Simone Weil|Colette
Qui a peint Le Cri ?|Edvard Munch|Gustav Klimt|Egon Schiele|Paul Klee
Quel poète a écrit Les Fleurs du mal ?|Charles Baudelaire|Paul Verlaine|Arthur Rimbaud|Stéphane Mallarmé`,`
Quel roman de Perec est écrit sans la lettre e ?|La Disparition|La Vie mode d'emploi|Les Choses|W ou le Souvenir d'enfance
Qui a peint Les Ménines ?|Diego Vélasquez|Francisco de Goya|Le Greco|Murillo
Quel artiste a présenté un urinoir intitulé Fontaine ?|Marcel Duchamp|Man Ray|René Magritte|Francis Picabia
Quel auteur colombien a écrit Cent ans de solitude ?|Gabriel García Márquez|Mario Vargas Llosa|Pablo Neruda|Jorge Luis Borges
Quel peintre a réalisé Le Radeau de la Méduse ?|Théodore Géricault|Eugène Delacroix|Jacques-Louis David|Gustave Courbet
Dans l'Odyssée, comment s'appelle l'épouse d'Ulysse ?|Pénélope|Circé|Calypso|Nausicaa
Quel auteur a refusé le prix Nobel de littérature en 1964 ?|Jean-Paul Sartre|Albert Camus|Samuel Beckett|François Mauriac
Quelle technique mêle pigments et enduit frais sur un mur ?|La fresque|La gouache|Le pastel|La lithographie`]},

pop:{nom:"Jeux et Internet",niveaux:[`
Quel plombier moustachu est la mascotte de Nintendo ?|Mario|Luigi|Wario|Link
Quel Pokémon accompagne Sacha ?|Pikachu|Salamèche|Carapuce|Bulbizarre
Dans quel jeu construit-on avec des blocs cubiques ?|Minecraft|Fortnite|Roblox|Terraria
Combien de cases a un échiquier ?|64|49|81|100
Quelle est la propriété la plus chère du Monopoly français classique ?|La rue de la Paix|L'avenue des Champs-Élysées|L'avenue Foch|La place Pigalle
Quel réseau social a pour logo un fantôme ?|Snapchat|Instagram|TikTok|Discord
Quelle couleur est le hérisson Sonic ?|Bleu|Rouge|Vert|Jaune
Combien de cartes contient un jeu classique sans les jokers ?|52|54|32|48`,`
Quelle entreprise fabrique la PlayStation ?|Sony|Microsoft|Nintendo|Sega
Quelle pièce d'échecs se déplace en L ?|Le cavalier|Le fou|La tour|La dame
Comment s'appelle la princesse de la série Zelda ?|Zelda|Peach|Link|Daisy
Qui a cofondé Apple avec Steve Wozniak ?|Steve Jobs|Bill Gates|Larry Page|Elon Musk
Quel jeu consiste à emboîter des pièces tombantes ?|Tetris|Pac-Man|Pong|Snake
Quel jeu de société demande de trouver le meurtrier, l'arme et la pièce ?|Cluedo|Risk|Mastermind|Le Loup-garou
Quel logiciel de Microsoft sert à faire des tableaux ?|Excel|Word|Outlook|PowerPoint
Que signifie LOL à l'origine ?|Laughing out loud|Lots of luck|Love of life|Living on line`,`
Que mange Pac-Man pour pouvoir manger les fantômes ?|Des super pastilles|Des champignons|Des étoiles|Des pièces
Quelle est la valeur de la lettre K au Scrabble français ?|10|8|5|4
Dans quel jeu incarne-t-on souvent un personnage qui vole des voitures à Los Santos ?|GTA V|Mafia|Saints Row|Watch Dogs
Quel site est une encyclopédie libre ?|Wikipédia|Reddit|Quora|Universalis
Quelle chasseuse de trésors est l'héroïne de Tomb Raider ?|Lara Croft|Samus Aran|Jill Valentine|Aloy
Quel jeu de société demande de conquérir le monde avec des armées ?|Risk|Catan|Carcassonne|Dixit
Quelle entreprise possède YouTube ?|Google|Meta|Amazon|Microsoft
Quel jeu de cartes fait crier son nom quand il reste une carte ?|Uno|Skyjo|Dobble|6 qui prend`,`
Quel créateur est à l'origine de Mario et Zelda ?|Shigeru Miyamoto|Hideo Kojima|Satoshi Tajiri|Masahiro Sakurai
Quelles ressources échange-t-on dans Catan ?|Bois, argile, laine, blé, minerai|Or, argent, bronze|Eau, feu, terre, air|Pétrole, gaz, charbon
Qui a inventé le World Wide Web ?|Tim Berners-Lee|Bill Gates|Vint Cerf|Linus Torvalds
Quel Pokémon porte le numéro 001 du Pokédex ?|Bulbizarre|Pikachu|Mew|Salamèche
Dans quel jeu combat-on Ganondorf ?|The Legend of Zelda|Final Fantasy|Dark Souls|Dragon Quest
Que signifie HTTP ?|HyperText Transfer Protocol|High Tech Text Program|Home Tool Transfer Page|Hyper Terminal Text Port
Quel studio polonais a créé The Witcher en jeu vidéo ?|CD Projekt|Ubisoft|Larian|Bethesda
Quelle couleur est la bille qu'il faut rentrer en dernier au billard américain ?|La noire|La blanche|La rouge|La jaune`,`
Quel jeu d'arcade de 1972 a lancé Atari ?|Pong|Space Invaders|Asteroids|Breakout
Quel ordinateur a battu Kasparov en 1997 ?|Deep Blue|AlphaGo|Watson|HAL
Quel jeu de plateau se joue avec des pierres noires et blanches sur 19 × 19 lignes ?|Le go|Les dames|L'awalé|Othello
Quel informaticien a créé le noyau Linux ?|Linus Torvalds|Richard Stallman|Dennis Ritchie|Ken Thompson
Quel langage porte le nom d'une troupe comique anglaise ?|Python|Ruby|Java|Perl
Quelle est la première console de salon, sortie en 1972 ?|La Magnavox Odyssey|L'Atari 2600|La NES|La ColecoVision
Dans Portal, quel dessert est promis à la joueuse ?|Un gâteau|Une glace|Une tarte|Un cookie
Quelle faction de Fallout porte des armures assistées ?|La Confrérie de l'Acier|Les Raiders|Les Minutemen|La Légion de César`]}
};
