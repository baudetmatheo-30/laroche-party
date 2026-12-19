/* Cartes de soirée, version 11 : on vote, on avoue, on fait n'importe quoi. Trois températures par paquet.
   Remplace les anciens paquets ; « {A} » et « {B} » = deux joueurs tirés au sort, « {n} » = la dose. */
{ const P = window.PARTY, vieux = {jamais: P.jamais, dilemme: P.dilemme, verite: P.verite}; for (const k of ['cite', 'regle', 'tous']) delete P[k];
P.quide = [`Qui est le plus radin au moment de partager l'addition ?
Qui finira par épouser quelqu'un rencontré il y a trois semaines ?
Qui mourrait en premier dans un film d'horreur, et en ayant vu venir le truc ?
Qui a le plus gros melon sans aucune raison valable ?
Qui serait capable de louper son propre mariage ?
Qui raconte toujours la même histoire en croyant que c'est la première fois ?
Qui ferait le pire colocataire ?
Qui appellerait sa mère pendant une garde à vue ?
Qui est le plus susceptible de rejoindre une secte, puis d'en devenir le chef ?
Qui tiendrait dix minutes en prison ?
Qui dit « j'arrive » en étant encore en caleçon ?
Qui a le pire goût musical, et l'impose à tout le monde ?
Qui pleurerait le plus fort à l'enterrement d'un hamster ?
Qui se ferait arnaquer par un faux conseiller bancaire ?
Qui serait éliminé en premier à Koh-Lanta parce que tout le monde en a marre ?
Qui a le plus de chances d'être viré pour un message envoyé au mauvais groupe ?
Qui mentirait sur son CV jusqu'à devenir chirurgien ?
Qui a la pire hygiène de vie mais donne des conseils santé ?
Qui serait le premier à manger les autres après un crash en montagne ?
Qui ferait un scandale au restaurant pour deux euros ?
Qui a les pieds les plus suspects ?
Qui vendrait un ami pour dix mille euros ? Et pour deux cents ?
Qui est le plus insupportable en vacances ?
Qui finira sa vie seul avec onze chats, et très heureux comme ça ?
Qui serait nul en parent mais génial en tonton ou tata bourré ?
Qui met le plus de temps à se préparer pour un résultat aussi moyen ?
Qui est le plus lourd quand il a raison ?
Qui partirait sans payer et dirait « je croyais que c'était toi » ?
Qui garderait un secret le moins longtemps ? Réponse en minutes.
Qui ferait semblant de ne pas te voir dans la rue ?`,
`Qui a le plus de dossiers sur les autres ?
Qui retournera avec son ex avant la fin du mois ?
Qui drague tout ce qui respire après deux verres ?
Qui a déjà stalké quelqu'un ici à deux heures du matin ?
Qui a envoyé le plus de messages qu'il regrette ?
Qui embrasserait un inconnu pour gagner un pari à cinq euros ?
Qui a le pire palmarès amoureux ?
Qui ment le plus sur son nombre de conquêtes ? Dans un sens ou dans l'autre.
Qui serait le pire premier rendez-vous ?
Qui se ferait ghoster par un fantôme ?
Qui coucherait avec quelqu'un juste pour son appartement ?
Qui a le plus de captures d'écran compromettantes dans son téléphone ?
Qui tomberait amoureux d'un profil manifestement faux ?
Qui finirait nu à un mariage, et ce ne serait pas le sien ?
Qui embrasse comme un aspirateur ? Intuition acceptée.
Qui parle de son ex au bout de quatre minutes ?
Qui dirait « je t'aime » par accident au livreur ?
Qui ferait une crise de jalousie pour un cœur sur une photo ?
Qui utiliserait un enterrement pour draguer ?
Qui a déjà simulé, et mérite un César ?
Qui serait le plus drôle à voir en rendez-vous avec {X} ?
Qui vomira en premier ce soir ?
Qui se réveillera demain avec le plus de honte ?
Qui est secrètement amoureux de quelqu'un dans cette pièce ?
Qui se vexera de cette question s'il n'a aucune voix ?`,
`Qui est le meilleur coup de la pièce, d'après la légende ?
Qui a l'historique internet le plus inquiétant ?
Qui se ferait surprendre dans les toilettes d'un mariage ?
Qui serait le plus à l'aise dans un club libertin ?
Qui fait le plus de bruit ?
Qui coucherait avec l'ex d'un ami, et l'annoncerait au brunch ?
Qui a déjà fait des choses sur ce canapé, ou un canapé qui lui ressemble ?
Qui accepterait un plan à trois par politesse ?
Qui a le tiroir de table de nuit le mieux équipé ?
Qui s'endormirait pendant ?
Qui donnerait une note à la fin ?
Qui ici passerait le mieux la nuit avec {X} ?
Qui vendrait des photos de ses pieds, et en vivrait bien ?
Qui a couché dans l'endroit le plus improbable ?
Qui dirait le mauvais prénom sans même s'en rendre compte ?
Qui serait surpris par ses parents, et continuerait la conversation ?
Qui a le fantasme le plus bizarre et le cache très mal ?
Qui tiendrait le moins longtemps sans rien faire : une semaine, un jour, une heure ?`];
P.verite = [`Quel est le pire cadeau que tu as reçu de quelqu'un ici, ou de quelqu'un que ces gens connaissent ?
Qui ici t'a le plus déçu cette année ? Développe.
Quelle est la dernière chose que tu as cherchée sur ton téléphone ? On veut voir.
Classe les gens ici du plus au moins beau. À voix haute.
Quel mensonge racontes-tu depuis si longtemps qu'il est devenu vrai ?
Quel est le truc le plus cher que tu as cassé sans jamais l'avouer ?
Qui ici n'inviterais-tu pas à ton mariage ?
Quelle est la chose la plus minable que tu as faite pour de l'argent ?
Quel ami ici a le pire caractère ? Donne un exemple.
Combien as-tu vraiment sur ton compte, à cent euros près ?
Quel est ton défaut que tout le monde connaît sauf toi, d'après toi ?
À l'enterrement de qui n'irais-tu pas ? Motif exigé.
Quelle est la dernière personne que tu as bloquée, et pourquoi ?
Quelle est la pire chose que tu as dite sur quelqu'un de cette pièce ?
Quelle est la honte qui te réveille encore la nuit ?
Si tu devais échanger ta vie avec quelqu'un ici, qui, et qui surtout pas ?`,
`Lis à voix haute le dernier message que tu as envoyé à ton crush ou à ton ex.
Qui ici embrasserais-tu, si demain personne ne s'en souvenait ?
Quel est le pire rencard de ta vie ? Tous les détails gênants.
Qui de tes ex rappellerais-tu ce soir si on te rendait ton téléphone ?
Quel est le message le plus humiliant que tu as envoyé à une heure pareille ?
As-tu déjà craqué pour le partenaire d'un ami ?
Quelle est la chose la plus folle que tu as faite pour plaire à quelqu'un ?
Quelle est la pire technique de drague que tu as essayée en vrai ?
Qui ici est le plus désirable, et qui se croit le plus désirable ?
Pourquoi ta dernière histoire s'est terminée ? La vraie raison.
Combien de personnes as-tu embrassées ? On arrondit, mais on répond.
As-tu déjà espionné le téléphone de quelqu'un ? Qu'as-tu trouvé ?
Quel compliment as-tu fait sans en penser un mot ?`, P.verite[2] || ''];
P.action = [`Laisse {B} envoyer un message de cinq mots à la personne de son choix depuis ton téléphone.
Appelle quelqu'un et chante-lui joyeux anniversaire. Si c'est vraiment son anniversaire, double dose pour les autres.
Imite {B} jusqu'à ce que tout le monde ait ri.
Montre la troisième photo de ta galerie. Sans tricher.
Fais la voix d'une hôtesse de l'air qui annonce que l'avion va s'écraser, avec le sourire.
Fais ton propre éloge funèbre en trente secondes.
Laisse {B} te recoiffer. Tu gardes ça jusqu'à la fin.
Vends ton dernier ex comme une voiture d'occasion.
Fais un discours de remerciement pour le prix du pire ami de l'année.
Poste une story choisie par {B}. Tu peux l'effacer dans dix minutes.
Défile comme si tu étais la mariée, et que le marié venait de partir avec ta mère.
Appelle un restaurant et demande poliment s'ils font encore des coquillettes au jambon.
Parle comme un présentateur du journal qui apprend en direct qu'il est viré.
Fais deviner un film à {B} uniquement avec ton visage.
Donne un surnom vexant à chaque personne ici. On les garde jusqu'à la fin.
Lis ton dernier vocal reçu en y mettant toute ta passion.
Fais la pub de ton propre pied gauche.
Excuse-toi auprès de {B} pour quelque chose que tu as vraiment fait.`,
`Envoie « il faut qu'on parle » à {B}, devant tout le monde, puis au dernier contact de ta liste.
Regarde {B} dans les yeux pendant une minute. Le premier qui rit boit.
Fais une déclaration d'amour à {B}. À genoux. Avec des larmes.
Laisse {B} fouiller ta galerie pendant trente secondes.
Drague {B} avec le métier de ton choix : notaire, proctologue ou conducteur de bus.
Montre ton dernier échange avec ton ex. Trois messages, pas un de moins.
Laisse le groupe écrire ta prochaine bio d'appli de rencontre.
Fais un slow avec {B}, sans musique, jusqu'à ce que ce soit gênant.
Masse les épaules de {B} en lui racontant ta journée de comptable.
Dis à {B} ce que tu penses vraiment de sa tenue.
Danse comme si {B} avait payé, et regrettait.
Chuchote quelque chose à l'oreille de {B}. {B} décide s'il le répète.`,
`Fais un bisou dans le cou à {B}, si {B} est d'accord. Sinon, vous buvez tous les deux.
Lis une recette de cuisine de la voix la plus sensuelle possible.
Enlève un vêtement. Une chaussette compte, mais tout le monde te jugera.
Simule le bruit que fait ton voisin du dessus. On sait tous lequel.
Donne une note sur dix à chacun, sur le critère que tu veux. Tu n'annonces pas le critère.
Raconte ta pire nuit comme un commentateur sportif.
Échange un vêtement avec {B}, si {B} est d'accord.
Mime ta position préférée avec deux objets de la table.
Laisse {B} choisir qui tu embrasses sur la joue.
Fais deviner ton fantasme au groupe, uniquement par oui ou par non.`];
P.tournee = [`Les célibataires boivent. Les autres aussi, ils sont juste moins honnêtes.
Le dernier arrivé ce soir boit {n}.
{A} distribue {n} à la personne qui l'a le plus énervé cette semaine.
Comptez vos messages non lus. Celui qui en a le plus boit {n}.
Celui qui a le moins de batterie boit {n}.
{A} et {B} : pierre, feuille, ciseaux. Le perdant boit {n}.
{A} choisit un compagnon de beuverie : quand l'un boit, l'autre aussi, jusqu'à la prochaine carte de ce type.
Tous ceux qui ont déjà dormi chez {A} boivent.
Le plus âgé boit {n}. Par respect, et parce que le temps presse.
Tout le monde montre {A} ou {B} du doigt. Celui qui en a le plus boit {n}.
Le dernier à toucher son nez boit {n}.
Tous ceux qui travaillent demain boivent. Courage.
{A} boit {n}. Sans raison. La vie est injuste.
Celui qui a ri en dernier boit {n}.`,
`{A} doit dire lequel de ses ex ferait le meilleur ami pour {B}. Refus : {n}.
Tous ceux qui ont déjà embrassé quelqu'un de cette pièce boivent.
Ceux qui ont encore une conversation avec un ex boivent {n}.
{A} et {B} disent ensemble, à trois, qui drague le plus mal ici. Même réponse : la personne boit {n}.
Ceux qui ont déjà dit « je t'aime » sans le penser boivent {n}.
Tous ceux qui ont une appli de rencontre sur leur téléphone boivent.
{A} boit autant de gorgées qu'il a eu d'histoires cette année. Zéro : il en boit {n}, par solidarité.`,
`Ceux qui ont fait l'amour cette semaine boivent de joie. Les autres boivent quand même.
Ceux qui ont déjà simulé boivent {n}.
Ceux qui ont déjà été surpris en plein élan boivent {n}.
{A} donne {n} à la personne qu'il imagine la plus coquine. Sans justification.
Ceux qui ont déjà envoyé une photo osée boivent {n}.`];
P.jamais = [`Je n'ai jamais fait semblant d'être au téléphone pour éviter quelqu'un
Je n'ai jamais jeté un cadeau le soir même
Je n'ai jamais dit du mal de quelqu'un présent ce soir
Je n'ai jamais volé quelque chose dans un hôtel, et pas juste le shampooing
Je n'ai jamais accusé le chien
Je n'ai jamais pleuré au travail dans les toilettes
Je n'ai jamais inventé un enterrement pour éviter une soirée
Je n'ai jamais fait semblant de dormir pour ne pas me lever
Je n'ai jamais espéré qu'une soirée soit annulée. Celle-ci, par exemple
Je n'ai jamais vomi dans un endroit que je n'ai jamais avoué
Je n'ai jamais cherché le salaire de quelqu'un ici
Je n'ai jamais mangé le repas d'un collègue dans le frigo
Je n'ai jamais envoyé la capture d'écran à la personne qui était dessus
Je n'ai jamais laissé quelqu'un se faire engueuler à ma place
Je n'ai jamais menti à un médecin sur ma consommation d'alcool
Je n'ai jamais mis « vu » par pure méchanceté`, vieux.jamais[1], vieux.jamais[2] || ''];
P.dilemme[0] = `Savoir la date de ta mort|Savoir celle de tous les gens ici
Avoir une tête de bébé sur ton corps|Avoir un corps de bébé sous ta tête
Transpirer de la mayonnaise|Pleurer du jus de thon
Que ta mère commente toutes tes stories|Que ton patron les like toutes à 3 h du matin
Rire à chaque enterrement|Pleurer à chaque orgasme
Sentir la raclette à vie|Que tout sente la raclette à vie
Avoir raison et que personne ne te croie|Avoir tort et que tout le monde te suive
Vivre un an avec la personne à ta gauche|Vivre un an avec la personne à ta droite
Un million, mais ton pire ennemi en reçoit deux|Rien, mais il perd tout
Dire tout ce que tu penses|Ne plus jamais parler
Te battre contre un canard de la taille d'un cheval|Contre cent chevaux de la taille d'un canard
Être célèbre pour un truc honteux|Être génial et que personne ne le sache
Que ton historique soit lu à ton enterrement|Que tes vocaux soient diffusés dans le métro
Manger un cafard mort|Embrasser un cafard vivant
`; }
