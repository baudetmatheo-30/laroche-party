/* Les petites animations : de temps en temps, chacun fait un geste à lui.
   g et d : bras gauche et droit [avant, côté, coude, torsion]. tete : [x, y, z]. y : petit saut, tour : pivot du corps, pli : buste penché. */
const {sin, cos, abs, max, PI} = Math;
export const GESTES = {
  salut: t => ({d: [-.25, 2.35, -.35, sin(t * 10) * .45], tete: [0, -.1, .1]}),
  rire: t => ({g: [-.75, .12, -1.35], d: [-.75, .12, -1.35], tete: [-.24 + sin(t * 20) * .06, 0, sin(t * 10) * .04], y: abs(sin(t * 10)) * .022}),
  gratte: t => ({d: [-2.35 + sin(t * 16) * .06, .42, -1.95], tete: [.08, .12, .16]}),
  flex: t => ({g: [0, 1.5, 0, -1.75 + sin(t * 6) * .14], d: [0, 1.5, 0, 1.75 - sin(t * 6) * .14], tete: [-.05, sin(t * 2) * .5, 0]}),
  danse: t => ({g: [-1.1 + sin(t * 7) * .4, .35, -1.3], d: [-1.1 - sin(t * 7) * .4, .35, -1.3], tete: [sin(t * 14) * .06, 0, sin(t * 7) * .12], y: abs(sin(t * 7)) * .04, tour: sin(t * 3.5) * .3, hanche: sin(t * 7) * .1}),
  boit: (t, u) => ({d: [-1.5, .02, -1.75 - sin(u * PI) * .25], tete: [-.2, 0, 0]}),
  regarde: (t, u) => ({tete: [.02, sin(u * PI * 4) * .85, 0], tour: sin(u * PI * 4) * .12}),
  montre: t => ({d: [-1.5 + sin(t * 8) * .04, .1, -.06], tete: [0, .08, -.05]}),
  bisou: (t, u) => u < .5 ? {d: [-1.75, .02, -2.1], tete: [.06, 0, .1]} : {d: [-1.4, .45, -.35], tete: [-.08, .15, -.08]},
  soupir: (t, u) => ({g: [.05, .08, -.05], d: [.05, .08, -.05], tete: [.34, 0, sin(u * PI * 2) * .1], y: -.012}),
  renifle: t => ({tete: [-.14 + sin(t * 17) * .05, sin(t * 2.4) * .4, 0], pli: .08}),
  rugit: t => ({g: [-.85, .55, -1.25], d: [-.85, .55, -1.25], tete: [-.3 + sin(t * 34) * .025, sin(t * 3) * .12, 0], pli: -.06}),
  salue: (t, u) => ({d: [-.8, .02, -1.5], g: [.3, .5, -.2], tete: [.25, 0, 0], pli: .42}),
  etire: t => ({g: [-.1, 2.85, -.25], d: [-.1, 2.85, -.25], tete: [-.3, 0, sin(t * 2) * .1], y: .015}),
  hausse: t => ({g: [-.35, .42, -1.45, -.5], d: [-.35, .42, -1.45, .5], tete: [0, 0, .2]}),
  couronne: t => ({g: [-.55, 2.45 + sin(t * 3) * .05, -1.75, .2], d: [-.55, 2.45 + sin(t * 3) * .05, -1.75, -.2], tete: [-.12, sin(t * 2) * .22, sin(t * 4) * .05], hanche: sin(t * 4) * .06}),
  ajuste: t => ({g: [-1.15, -.02, -1.75 + sin(t * 5) * .06, .25], d: [-1.15, -.02, -1.75 - sin(t * 5) * .06, -.25], tete: [-.07, sin(t * 2) * .16, .06]}),
  boxe: t => ({g: [-1.25 - max(0, sin(t * 11)) * .3, .04, -1.9 + max(0, sin(t * 11)) * 1.8], d: [-1.25 - max(0, -sin(t * 11)) * .3, .04, -1.9 + max(0, -sin(t * 11)) * 1.8], tete: [.1, sin(t * 11) * .12, 0], tour: sin(t * 11) * .16, y: abs(sin(t * 11)) * .02}),
  chant: t => ({g: [-.45 + sin(t * 3) * .12, 1.35, -.35], d: [-1.4, .02, -1.85], tete: [-.2, sin(t * 2.2) * .15, sin(t * 4.4) * .07], hanche: sin(t * 4.4) * .05}),
  pouce: () => ({d: [-1.15, .12, -.75], tete: [.08, .12, .1]}),
  miam: (t, u) => ({tete: [.16 + sin(t * 15) * .07, sin(u * 6) * .15, sin(t * 7) * .05], y: abs(sin(t * 7.5)) * .02}),
  montre2: t => ({tete: [.1, sin(t * 2) * .3, 0], pli: .1}),
  magnifaik: (t, u) => ({g: [-.4, 1.5 + sin(t * 5) * .15, -.9, -.6], d: [-.4, 1.5 - sin(t * 5) * .15, -.9, .6], tete: [-.16, sin(t * 2.5) * .25, .14], hanche: sin(t * 5) * .12, tour: sin(t * 2.5) * .3}),
  siffle: t => ({g: [-1.5, 1.2, -.05], d: [-1.5, .02, -.2 + sin(t * 9) * .05], tete: [0, sin(t * 3) * .4, 0]}),
  guette: (t, u) => ({g: [-1.75, .2, -.4], d: [-1.2 + sin(t * 3) * .05, .1, -.35, 0], tete: [.12, 0, .35], pli: .22}),
  boude: t => ({g: [-.75, -.1, -1.5, .5], d: [-.75, -.1, -1.5, -.5], tete: [.06, sin(t * 1.5) > 0 ? .5 : -.5, 0], pli: -.04}),
  prie: t => ({g: [-.95, -.06, -1.3, .35], d: [-.95, -.06, -1.3, -.35], tete: [.28, 0, 0]}),
  selfie: t => ({d: [-1.55, .3, -.25], tete: [-.05, .28, .18 + sin(t * 3) * .06], tour: -.12}),
  zombie: t => ({g: [-1.5 + sin(t * 3) * .08, .04, -.12], d: [-1.42 - sin(t * 3) * .08, .04, -.12], tete: [.1, 0, .34], hanche: sin(t * 3) * .08}),
  choregraphie: (t, u) => { const k = Math.floor(u * 8) % 4, s = sin(t * 12) * .06; return [{g: [-1.5, .1, -.1], d: [0, 1.5, 0, .1]}, {g: [0, 1.5, 0, -.1], d: [-1.5, .1, -.1]}, {g: [-.3, 2.5, -.2], d: [-.3, 2.5, -.2]}, {g: [-.9, .1, -1.7], d: [-.9, .1, -1.7]}].map(x => ({...x, tete: [s, (k - 1.5) * .18, s], y: abs(sin(t * 8)) * .05, hanche: sin(t * 8) * .12, tour: sin(t * 4) * .35}))[k]; },
  sabre: (t, u) => ({d: u < .45 ? [-2.7, .15, -.5] : [-.7, .05, -.25], g: [-.5, .15, -.9], tete: [.05, 0, 0], tour: u < .45 ? .25 : -.3, pli: u < .45 ? -.05 : .14}),
  robot: (t, u) => ({g: [-1.5 * (Math.floor(u * 6) % 2), .25, 0], d: [-1.5 * (1 - Math.floor(u * 6) % 2), .25, 0], tete: [0, u * PI * 4, 0]}),
  magie: t => ({d: [-.5, 2.2 + sin(t * 7) * .25, -.25, cos(t * 7) * .3], g: [-.3, .9, -.5], tete: [-.12, .1, .12], y: abs(sin(t * 3.5)) * .05, tour: sin(t * 3.5) * .25})
};
/* Qui fait quoi chez ceux qui existaient déjà */
export const HABITUDES = {
  'Gaston le paysan': 'regarde', 'Zaïda l\'extralucide': 'magie regarde', 'Mémé Ciguë': 'rire renifle', 'Roger Chevrotine': 'regarde renifle', 'Valentin Coupdefoudre': 'bisou danse', 'Dame Bouclier': 'salue regarde', 'Dédé la Tournée': 'boit rire', 'Josiane Radio-Trottoir': 'rire regarde', 'Lucie Nuit-Blanche': 'regarde etire', 'Brice Enclume': 'flex', 'Madame la Mairesse': 'salut montre', 'Maître Blabla': 'montre hausse', 'Momo Collet': 'regarde gratte', 'Inspecteur Loupe': 'renifle montre', 'Les Jumeaux Copié-Collé': 'danse salut', 'Feu Papy Marcel': 'soupir zombie', 'Frère Ding-Dong': 'prie danse', 'Lila la truie': 'renifle danse rire', 'Loup des bois': 'rugit renifle', 'Croc-Majeur': 'rugit', 'P\'tit Croc': 'gratte danse', 'L\'Agneau Louche': 'regarde hausse', 'Truffe-Fine': 'renifle', 'Firmin Double-Jeu': 'regarde hausse', 'Zigoto le clown': 'rire danse', 'Monsieur Hachis': 'rire regarde', 'Flamme Allumette': 'rire danse', 'Lucky Magouille': 'pouce hausse', 'Inès, reine de la nuit': 'danse bisou', 'Enzo, survêt et sacoche': 'pouce montre', 'Awa, styliste': 'montre danse', 'Théo, surfeur grillé': 'salut etire', 'Léa, punk à chienne': 'danse rugit', 'Capitaine Ferraille': 'montre rire', 'Comtesse Canine': 'regarde rire', 'Sensei Wasabi': 'salue prie'
};
const doux = x => { x = Math.min(1, max(0, x)); return x * x * (3 - 2 * x); };
/* Un chef d'orchestre par personnage : dit quel geste faire, et à quelle force */
export function chef(noms) {
  const L = noms.filter(n => GESTES[n]), G = {w: 0, u: 0, nom: '', force: null}; let debut = 2 + Math.random() * 6, i = Math.floor(Math.random() * 9), duree = 2.4, av = 0;
  return (t, occupe) => { if (!L.length) return G; if (t < av - 1 || t > debut + duree + 12) debut = t + 1 + Math.random() * 4; av = t; if (occupe) { G.w = 0; if (t > debut) debut = t + 2.5 + Math.random() * 4; return G; } if (t < debut) { G.w = 0; return G; } if (t > debut + duree) { debut = t + 3.5 + Math.random() * 6; i++; G.w = 0; return G; } G.nom = L[i % L.length]; G.u = (t - debut) / duree; G.w = doux(G.u / .24) * doux((1 - G.u) / .26); return G; };
}
