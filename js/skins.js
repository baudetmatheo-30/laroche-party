import {STARS2} from './stars.js?v=11';
import {GENS, JEANMIS} from './gens.js?v=11';
import {VEDETTES} from './vedettes.js?v=11';
import {CULTES} from './cultes.js?v=11';
import {OZ} from './oz.js?v=11';
/* Les skins tout faits : des personnages originaux. Chacun part d'un corps (humain ou bestiole) et ajoute ses pièces. */
import * as T from 'three';
const Y = 1.78, PI = Math.PI;
const sph = (r, n = 24) => new T.SphereGeometry(r, n, Math.round(n * .75)), cone = (r, h, n = 20) => new T.ConeGeometry(r, h, n), cyl = (a, b, h, n = 28) => new T.CylinderGeometry(a, b, h, n), tor = (r, w, a = PI * 2) => new T.TorusGeometry(r, w, 10, 36, a), box = (x, y, z) => new T.BoxGeometry(x, y, z), cap = (r, l) => new T.CapsuleGeometry(r, l, 6, 14);
const rot = (o, x = 0, y = 0, z = 0) => { o.rotation.set(x, y, z); return o; }, deux = f => { f(-1); f(1); };
const etoile = (r, e = .08) => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + PI / 2, q = i % 2 ? r * .46 : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } const g = new T.ExtrudeGeometry(s, {depth: e, bevelEnabled: true, bevelSize: r * .08, bevelThickness: e * .4, bevelSegments: 2}); g.center(); return g; };
const coeur = r => { const s = new T.Shape(); s.moveTo(0, -r); s.bezierCurveTo(-r * 1.7, 0, -r, r * 1.2, 0, r * .45); s.bezierCurveTo(r, r * 1.2, r * 1.7, 0, 0, -r); const g = new T.ExtrudeGeometry(s, {depth: .05, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2}); g.center(); return g; };
const or = a => a.V('#ffc83d', {metalness: .85, roughness: .22}), acier = a => a.V('#c9d3dc', {metalness: .9, roughness: .25}), brille = (a, c, f = .35) => a.V(c, {metalness: .6, roughness: .25, emissive: new T.Color(c), emissiveIntensity: f});
/* pièces réutilisées */
const jupe = (a, c, bas = .62, h = .12) => { const o = a.add(new T.LatheGeometry(new T.SplineCurve([[.31, .95], [.36, .72], [bas * .82, .38], [bas, h]].map(p => new T.Vector2(...p))).getPoints(20), 40), typeof c === 'string' ? a.V(c) : c); o.material.side = T.DoubleSide; return o; };
const cape = (a, c) => { const o = a.add(new T.CylinderGeometry(.3, .62, 1, 28, 1, true, PI * .62, PI * .76), a.V(c, {side: T.DoubleSide}), 0, .68, -.06); return o; };
const meches = (a, c, n = 9, l = .55) => { const m = a.V(c); for (let i = 0; i < n; i++) { const t = i / (n - 1) * PI - PI / 2, k = a.ha(cone(.21, l, 10), m, Math.sin(t) * .6, Y + .35 + Math.cos(t) * .33, -.12); rot(k, -.25, 0, -t * .95); } for (let i = 0; i < 5; i++) { const t = (i - 2) * .36, k = a.ha(cone(.15, .42, 8), m, Math.sin(t) * .5, Y + .42, Math.cos(t) * .5); rot(k, PI - .45, 0, -t * .9); } for (let i = 0; i < 6; i++) { const t = (i - 2.5) * .42, k = a.ha(cone(.2, .5, 8), m, Math.sin(t) * .52, Y - .05, -Math.cos(t) * .5); rot(k, -2, t, 0); } };
const tresses = (a, cs, n = 11, l = 5) => { for (let i = 0; i < n; i++) { const t = PI + (i / (n - 1) - .5) * 4.1; for (let j = 0; j < l; j++) a.ha(sph(.095, 10), a.V(cs[(i + (j > 2 ? 1 : 0)) % cs.length]), Math.sin(t) * .63, Y + .12 - j * .17, Math.cos(t) * .56, [1, 1.1, 1]); } };
const volume = (a, c, r = .34, h = 0, n = 34) => { const m = a.V(c, {roughness: .6}); for (let i = 0; i < n; i++) { const y = 1 - 1.5 * (i + .5) / n, t = i * 2.4, q = Math.sqrt(1 - y * y), x = Math.cos(t) * q, z = Math.sin(t) * q; if (z > .2 && y < .5) continue; a.ha(sph(r, 14), m, x * .66, Y + .12 + y * (.68 + h), z * .6 - .04); } };
const cascade = (a, c, bas = 4) => { const m = a.V(c, {roughness: .55}); deux(s => { for (let i = 0; i < bas; i++) a.ha(sph(.2 - i * .012, 14), m, s * (.6 + Math.sin(i * 1.6) * .07), Y - .12 - i * .23, .05 + Math.cos(i * 1.6) * .06, [.9, 1.05, .9]); }); for (let i = 0; i < 12; i++) a.ha(sph(.24, 12), m, (i % 4 - 1.5) * .27, Y - .25 - Math.floor(i / 4) * .28, -.46); };
const ailes = (a, c, r = .34, y = 1) => deux(s => { const o = a.add(sph(r), a.V(c, {transparent: true, opacity: .85}), s * .42, y, -.36, [.95, 1.3, .16]); rot(o, 0, s * -.5, s * -.5); a.bat?.push([o, s]); });
const nouer = (a, c, x, y, z, r = .16) => { const m = a.V(c); deux(s => rot(a.ha(cone(r, r * 1.7, 16), m, x + s * r * .85, y, z, [1, 1, .55]), 0, 0, s * PI / 2)); a.ha(sph(r * .42, 12), m, x, y, z + .03); };
const micro = a => { const p = a.bras[1], b = new T.Mesh(cyl(.035, .025, .24, 12), a.noir); b.position.set(0, -.46, .16); b.rotation.x = 1.2; const t = new T.Mesh(sph(.075, 14), acier(a)); t.position.set(0, -.42, .3); p.add(b, t); };
const lunettes = (a, c, m = null) => { deux(s => { rot(a.ha(tor(.175, .022), a.V(c), s * .225, Y + .03, .625), 0, s * .25, 0); rot(a.ha(new T.CircleGeometry(.17, 28), a.V(m || '#14151c', {roughness: .08}), s * .225, Y + .03, .63), 0, s * .25, 0); }); rot(a.ha(cap(.018, .06), a.V(c), 0, Y + .06, .66), 0, 0, PI / 2); };
const nageoire = (a, c, n = 5) => { for (let i = 0; i < n; i++) { const t = -.35 + i * .5; rot(a.ha(cone(.14, .34, 4), a.V(c), 0, Y + Math.cos(t) * .72, -Math.sin(t) * .72), -t, 0, 0); } };

/* accessoires des trash : objet tenu en main, taches, tablier */
const outil = (a, main, f) => { const p = a.bras[main], h = new T.Group(); h.position.set(0, -.52, .12); h.scale.setScalar(1.6); p.add(h); f((geo, c, x, y, z, metal = 0, s = null) => { const o = new T.Mesh(geo, a.V(c, metal ? {metalness: .85, roughness: .28} : {roughness: .6})); o.position.set(x, y, z); if (s) o.scale.set(...s); o.castShadow = true; h.add(o); return o; }); };
const sang = (a, n, bas = 0) => { const m = a.V("#8f0f18", {roughness: .18, clearcoat: 1}); for (let i = 0; i < n; i++) { const t = ((i * .754 + .3) % 1 - .5) * 1.9, y = .5 + ((i * .618) % 1) * .58, r = .02 + ((i * .37) % 1) * .05; if (bas && i % 2) a.add(sph(r * 1.3, 10), m, Math.sin(t) * .62, .2 + y * .25, Math.cos(t) * .6, [1, 1.5, .5]); else a.add(sph(r, 10), m, Math.sin(t) * .36, y, Math.cos(t) * .335 + .02, [1, 1.3, .28]); if (i < 4) a.ha(sph(r * .8, 8), m, Math.sin(t * 1.2) * .58, Y - .05 + (i % 3 - 1) * .2, Math.cos(t * 1.2) * .58, [1, 1.3, .5]); } };
const tablier = (a, c) => { const m = a.V(c, {side: T.DoubleSide, roughness: .85}); a.add(new T.CylinderGeometry(.385, .46, .62, 24, 1, true, -1, 2), m, 0, .55, .02, [1, 1, .9]); a.add(box(.36, .34, .03), m, 0, .95, .31).rotation.x = -.12; };

const tour = (a, m, P) => { const o = a.add(new T.LatheGeometry(new T.SplineCurve(P.map(p => new T.Vector2(...p))).getPoints(34), 40), m, 0, 0, 0, [1, 1, .84]); o.material.side = T.DoubleSide; return o; };
const verres = (a, c) => { deux(s => { rot(a.ha(tor(.185, .028), a.V(c), s * .225, Y + .03, .625), 0, s * .25, 0); rot(a.ha(new T.CircleGeometry(.17, 28), new T.MeshPhysicalMaterial({color: '#dff3ff', transparent: true, opacity: .22, roughness: .05}), s * .225, Y + .03, .63), 0, s * .25, 0); }); rot(a.ha(cap(.02, .06), a.V(c), 0, Y + .06, .66), 0, 0, PI / 2); };
export const SKINS = [
  {n: 'Mon perso', g: 'Perso'},
  /* --- Les héros --- */
  {n: 'Princesse Dahlia', vide: 1, x: 1, l: {}},
  {n: 'Sire Brindille', vide: 1, x: 1, l: {}},
  {n: 'Sorcière Mirabelle', vide: 1, x: 1, l: {}},
  {n: 'Capitaine Sardine', vide: 1, x: 1, l: {}},
  {n: 'Astro Nova', vide: 1, x: 1, l: {}},
  /* --- Les bestioles --- */
  {n: 'Rocco le dino', vide: 1, x: 1, l: {}},
  {n: 'Bulle l\'axolotl', vide: 1, x: 1, l: {}},
  {n: 'Galet le golem', vide: 1, x: 1, l: {}},
  {n: 'Frelot l\'abeille', vide: 1, x: 1, l: {}},
  {n: 'Poulpi', vide: 1, x: 1, l: {}},
  {n: 'Renard Filou', vide: 1, x: 1, l: {}},
  {n: 'Citrouillard', vide: 1, x: 1, l: {}},
  /* --- Les kawaii --- */
  {n: 'Vesper la chauve-souris', vide: 1, x: 1, l: {}},
  {n: 'Mochi le panda', vide: 1, x: 1, l: {}},
  {n: 'Guimauve la brebis', vide: 1, x: 1, l: {}},
  {n: 'Lilas la lapine', vide: 1, x: 1, l: {}},
  {n: 'Nimbus le nuage', vide: 1, x: 1, l: {}},
  /* --- Style animé --- */
  {n: 'Kaen l\'enflammé', vide: 1, x: 1, l: {}},
  {n: 'Yuki la ninja', vide: 1, x: 1, l: {}},
  {n: 'Hoshi l\'étoilée', vide: 1, x: 1, l: {}},
  {n: 'Ryō le bretteur', vide: 1, x: 1, l: {}},
  {n: 'Mecha-Pilote Zéro', vide: 1, x: 1, l: {}},
  /* --- Les stars --- */
  {n: 'Diva Solène', vide: 1, x: 1, l: {}},
  {n: 'Zélie Tropikala', vide: 1, x: 1, l: {}},
  {n: 'MC Parpaing', vide: 1, x: 1, l: {}},
  {n: 'Lord Drizzle', vide: 1, x: 1, l: {}},
  {n: 'Le Buteur', vide: 1, x: 1, l: {}},
  {n: 'Miss Paillette', vide: 1, x: 1, l: {}},
  {n: 'Reine Rosabelle', vide: 1, x: 1, l: {}},
  {n: 'Min-Jun l\'idole', vide: 1, x: 1, l: {}},
  {n: 'Violette Rage', vide: 1, x: 1, l: {}},
  /* --- Les dingos --- */
  {n: 'Jean-Mi', vide: 1, x: 1, l: {}},
  {n: 'Boulon le robot', g: 'Les dingos', cr: ['#7fb7c9', '#e8f4f8'], metal: 1, robot: 1, v: {yeux: 5, iris: '#ff8a1f', bouche: 3}, f: a => { const m = acier(a); rot(a.ha(cap(.025, .3), m, 0, Y + .78, 0)); a.ha(sph(.1), brille(a, '#ff4d2e', 1.2), 0, Y + 1, 0); deux(s => { a.ha(cyl(.17, .17, .14), a.V('#ff8a1f'), s * .68, Y, 0).rotation.z = PI / 2; }); a.add(box(.36, .24, .06), a.V('#15222b'), 0, .84, .36); [0, 1, 2].forEach(i => a.add(sph(.035, 8), brille(a, ['#ff4d2e', '#ffc83d', '#39d98a'][i], 1), -.1 + i * .1, .84, .4)); }},
  {n: 'Gérard le requin', vide: 1, x: 1, l: {}},
  {n: 'Oscar le squelette', vide: 1, x: 1, l: {}},
  {n: 'Tata Monique', vide: 1, x: 1, l: {}},
  /* --- Les trash --- */
  {n: 'Mamie Tronçonneuse', vide: 1, x: 1, l: {}},
  {n: 'Le Boucher', vide: 1, x: 1, l: {}},
  {n: 'Kévin le zombie', vide: 1, x: 1, l: {}},
  {n: 'Poupée Maudite', vide: 1, x: 1, l: {}},
  {n: 'Rigolo le clown', vide: 1, x: 1, l: {}},
  {n: 'Sœur Baston', vide: 1, x: 1, l: {}},
  {n: 'Papy Pastis', vide: 1, x: 1, l: {}},
  {n: 'La Faucheuse en claquettes', vide: 1, x: 1, l: {}},
  {n: 'Diablotin des RH', vide: 1, x: 1, l: {}},
  {n: 'La Mariée en cavale', vide: 1, x: 1, l: {}},
  {n: 'Le Pigeon de gare', vide: 1, x: 1, l: {}},
  {n: 'Rat Kebab', vide: 1, x: 1, l: {}},
  {n: 'Jean-Cuite', vide: 1, x: 1, l: {}},
  {n: 'Dédé Barbeuc', vide: 1, x: 1, l: {}},
  {n: 'Momie Papier-Toilette', vide: 1, x: 1, l: {}},
  {n: 'Nounours Éventré', vide: 1, x: 1, l: {}},
  /* --- Les gens --- */
  {n: 'La Diva Fatale', vide: 1, x: 1, l: {}},
  {n: 'Eudes le binoclard', vide: 1, x: 1, l: {}},
  {n: 'Princesse Ombrelle', vide: 1, x: 1, l: {}},
  {n: 'Jacky Mulet', vide: 1, x: 1, l: {}},
  {n: 'Krystal l\'influenceuse', vide: 1, x: 1, l: {}},
  {n: 'Brutus Protéine', vide: 1, x: 1, l: {}},
  {n: 'Tata Léopard', vide: 1, x: 1, l: {}},
  {n: 'Reine Paillette du Red Bar', vide: 1, x: 1, l: {}},
  {n: 'Momo le videur', vide: 1, x: 1, l: {}},
  {n: 'DJ Tympan', vide: 1, x: 1, l: {}},
  {n: 'Chantal la contrôleuse', vide: 1, x: 1, l: {}},
  {n: 'Hervé Métal', vide: 1, x: 1, l: {}},
  {n: 'Bernard en vacances', vide: 1, x: 1, l: {}},
  {n: 'Super Samira', vide: 1, x: 1, l: {}},
  /* --- Seconds rôles : ils apparaissent pendant les parties, on ne peut pas les choisir (x: 1) --- */
  /* La présentatrice : parodie affectueuse d'une papesse de la mode, coupe garçonne et grain de folie */
  {n: 'PNJ anim', g: 'PNJ', x: 1, t: 1.08, l: {peau: 2, coupe: 0, cheveux: 0, yeux: 1, iris: 1, bouche: 1, tenue: 3}, v: {fard: '#c9458f'}, ht: '#e5197f', hair: '#1d120e', f: a => { const m = a.V('#e5197f', {roughness: .3, clearcoat: .6}), d = or(a), n = a.V('#14101a', {roughness: .25}), ch = a.V('#1d120e', {roughness: .45, clearcoat: .4}); tour(a, m, [[.47, .3], [.45, .42], [.4, .56], [.31, .72], [.3, .8], [.36, .96], [.33, 1.08]]); a.add(new T.CylinderGeometry(.375, .395, .15, 30), n, 0, .75, 0, [1, 1, .86]); a.add(tor(.085, .025), d, 0, .75, .33); deux(s => { rot(a.add(sph(.2), m, s * .37, 1.1, 0, [1.25, .85, .95]), 0, 0, s * .5); rot(a.add(box(.15, .4, .04), n, s * .13, .97, .27), 0, 0, s * -.36); a.ha(tor(.13, .022), d, s * .6, Y - .33, .03); a.ha(sph(.045, 10), d, s * .6, Y - .17, .03); rot(a.ha(cap(.12, .28), ch, s * .55, Y + .06, -.02), 0, 0, s * .12); }); for (let i = 0; i < 9; i++) { const t = (i - 4) * .22; rot(a.ha(cone(.16, .5, 10), ch, Math.sin(t) * .42 + .06, Y + .62 + Math.cos(t * 2) * .07, .16 - (i % 2) * .22), -.35 + (i % 3) * .2, 0, -t * 1.1 - .25); } for (let i = 0; i < 5; i++) rot(a.ha(cone(.13, .46, 10), ch, -.22 + i * .14, Y + .4 - i * .03, .52 - Math.abs(i - 2) * .05), 1.9, 0, 1.15 - i * .16); for (let i = 0; i < 13; i++) { const t = (i - 6) * .24; a.add(sph(.052, 10), d, Math.sin(t) * .25, 1.17 - Math.cos(t) * .1, .12 + Math.cos(t) * .17); } const e = brille(a, '#ffd23d', .3); a.add(etoile(.075), e, -.22, 1.0, .33); a.bras.forEach(b => { for (let k = 0; k < 3; k++) { const o = new T.Mesh(tor(.085, .018), k % 2 ? n : d); o.position.y = -.3 - k * .05; o.rotation.x = PI / 2; b.add(o); } }); micro(a); }},
  {n: 'PNJ maire', g: 'PNJ', x: 1, l: {peau: 1, coupe: 1, cheveux: 1, yeux: 4, iris: 3, bouche: 2, tenue: 2}, ht: '#1d2b4f', bs: '#1d2b4f', f: a => { [['#2340a8', .06], ['#ffffff', 0], ['#d8202c', -.06]].forEach(([c, d]) => { const o = a.add(tor(.46, .032), a.V(c), 0, .84 + d, .02, [1, 1, 1.4]); o.rotation.set(PI / 2, .72, 0); }); a.add(cyl(.05, .05, .02, 16), or(a), .34, .52, .28).rotation.x = PI / 2; a.ha(cyl(.3, .34, .16, 26), or(a), 0, Y + .74, 0); for (let i = 0; i < 6; i++) a.ha(cone(.08, .2, 4), or(a), Math.cos(i * PI / 3) * .3, Y + .9, Math.sin(i * PI / 3) * .3); outil(a, 1, g => { g(cone(.2, .4, 20), '#f3f0e8', 0, .06, .3).rotation.x = -PI / 2; g(cyl(.05, .05, .14, 12), '#d8202c', 0, .06, .05).rotation.x = PI / 2; }); outil(a, 0, g => { g(box(.3, .4, .03), '#fff', 0, .06, .1); g(box(.22, .07, .035), '#d8202c', 0, .18, .1); for (let i = 0; i < 3; i++) g(box(.2, .02, .035), '#4a525c', 0, .07 - i * .07, .1); }); }},
  {n: 'PNJ bilal', g: 'PNJ', x: 1, l: {peau: 1, coupe: 3, cheveux: 1, yeux: 1, iris: 1, bouche: 2, tenue: 2}, ht: '#23408f', bs: '#23252e', f: a => { deux(s => a.add(sph(.15), a.V('#f2a0b8'), 0, 0, 0, [.01, .01, .01])); a.add(box(.1, .1, .02), a.V('#ffd23d'), .2, .98, .31); outil(a, 1, g => { g(tor(.26, .04), '#23252e', 0, .1, .2); g(box(.46, .05, .04), '#23252e', 0, .1, .2); g(cyl(.07, .07, .06, 16), '#c8242c', 0, .1, .2).rotation.x = PI / 2; }); outil(a, 0, g => { g(cyl(.02, .02, .7, 8), '#8d98a5', 0, .2, .08); g(box(.42, .42, .03), '#1f5fd0', 0, .68, .08); g(box(.07, .26, .035), '#fff', -.05, .68, .085); g(tor(.07, .025), '#fff', .01, .75, .09); }); }},
  {n: 'PNJ roman', g: 'PNJ', x: 1, l: {peau: 1, coupe: 8, cheveux: 1, yeux: 2, iris: 1, bouche: 0, tenue: 2}, ht: '#7a1f3a', bs: '#2b2530', f: a => { for (let i = 0; i < 3; i++) a.ha(coeur(.1 + i * .02), a.V('#ff3b60', {emissive: new T.Color('#ff3b60'), emissiveIntensity: .5}), (i - 1) * .5, Y + .95 + (i % 2) * .22, 0); outil(a, 1, g => { for (let i = 0; i < 7; i++) { const x = Math.cos(i * 2.4) * .11 * (i ? 1 : 0), z = .1 + Math.sin(i * 2.4) * .11 * (i ? 1 : 0); g(cyl(.012, .012, .34, 6), '#2f7a3a', x * .5, .05, z); g(sph(.075, 12), '#d8122f', x, .26, z); } g(cone(.16, .3, 16), '#fff3f6', 0, .04, .1).rotation.x = PI; }); }},
  {n: 'PNJ gege', g: 'PNJ', x: 1, l: {peau: 2, coupe: 9, cheveux: 7, yeux: 2, iris: 3, bouche: 1, barbe: 3, tenue: 5}, ht: '#4f6a4a', bs: '#5a4a3a', f: a => { a.ha(new T.SphereGeometry(.78, 30, 16, 0, PI * 2, 0, 1.35), a.V('#c8462c'), 0, Y + .1, -.02); a.ha(sph(.12), a.V('#ffd23d'), 0, Y + .92, 0); a.add(tor(.27, .08), a.V('#ffb400'), 0, 1.14, 0).rotation.x = PI / 2; a.add(box(.14, .5, .05), a.V('#ffb400'), .14, .9, .34); verres(a, '#8a5a2c'); outil(a, 1, g => { g(box(.36, .03, .36), '#f3ead2', 0, 0, .18); for (let i = 0; i < 8; i++) g(box(.085, .032, .085), '#3a2416', (i % 4 - 1.5) * .09, .001, .05 + Math.floor(i / 4) * .18 + (i % 2) * .09); g(cyl(.03, .045, .14, 12), '#fff', .06, .09, .2); g(cyl(.03, .045, .18, 12), '#23252e', -.08, .1, .14); }); }},
  {n: 'PNJ voleur', g: 'PNJ', x: 1, t: .95, l: {peau: 1, coupe: 13, cheveux: 0, yeux: 4, iris: 0, bouche: 2, tenue: 6}, ht: '#23252e', bs: '#23252e', f: a => { a.ha(new T.SphereGeometry(.78, 30, 16, 0, PI * 2, 0, 1.3), a.V('#23252e'), 0, Y + .1, -.02); deux(s => { const o = a.ha(tor(.2, .06), a.V('#16171d'), s * .22, Y + .03, .6, [1.1, .9, .6]); o.rotation.y = s * .25; }); const b = a.add(sph(.4), a.V('#c9a56a'), -.3, .9, -.46, [1, 1.15, .9]); outil(a, 1, g => { g(box(.24, .16, .06), '#8a5a2c', 0, .04, .12); for (let i = 0; i < 4; i++) g(box(.2, .1, .008), '#5fb06a', .02, .12 + i * .015, .1 + i * .015).rotation.z = .1 * i; }); }},
  {n: 'PNJ tenebra', g: 'PNJ', x: 1, l: {peau: 0, coupe: 4, cheveux: 0, yeux: 4, iris: 4, bouche: 3, tenue: 3}, peau: '#f1ece8', v: {fard: '#2a1a3a'}, ht: '#1a1522', f: a => { jupe(a, '#1a1522', .6, .1); cape(a, '#3a1f5a'); a.add(tor(.2, .03), a.noir, 0, 1.17, .05).rotation.x = 1.3; a.add(box(.03, .16, .02), acier(a), 0, 1, .33); a.add(box(.1, .03, .02), acier(a), 0, 1.03, .33); outil(a, 1, g => { g(cyl(.012, .012, .5, 6), '#16171d', 0, .3, .08); g(new T.SphereGeometry(.55, 12, 8, 0, PI * 2, 0, 1), '#1a1522', 0, .12, .08).material.side = T.DoubleSide; }); }},
  {n: 'PNJ comte', g: 'PNJ', x: 1, t: 1.1, l: {peau: 0, coupe: 1, cheveux: 0, yeux: 4, iris: 1, bouche: 2, tenue: 2}, iris: '#d8202c', peau: '#cfd6dc', ht: '#23202e', bs: '#16141f', f: a => { cape(a, '#8f0f1d'); deux(s => { const o = a.add(box(.04, .5, .34), a.V('#8f0f1d'), s * .3, 1.2, -.16); o.rotation.set(0, s * .5, s * -.3); a.ha(cone(.03, .13, 8), a.blanc, s * .08, Y - .38, .62).rotation.x = PI; a.ha(cone(.09, .34, 8), a.sk, s * .6, Y + .14, -.02).rotation.z = s * -.4; }); outil(a, 1, g => { g(cyl(.014, .014, .18, 8), '#dff3ff', 0, -.05, .08); g(sph(.13), '#8f0f1d', 0, .12, .08, 0, [1, .9, 1]); }); }},
  {n: 'PNJ pirate', g: 'PNJ', x: 1, t: 1.05, l: {peau: 2, coupe: 9, cheveux: 0, yeux: 4, iris: 1, bouche: 1, barbe: 3, tenue: 5}, ht: '#8f1d2c', bs: '#3a2416', v: {borgne: 1}, f: a => { const n = a.V('#1a1620'); a.ha(new T.SphereGeometry(.8, 30, 16, 0, PI * 2, 0, 1.3), n, 0, Y + .16, 0); a.ha(tor(.8, .12), n, 0, Y + .42, 0, [1.25, .75, 1]).rotation.x = PI / 2 - .12; a.ha(sph(.13), a.blanc, 0, Y + .68, .74, [1, .95, .4]); deux(s => a.ha(sph(.035, 8), a.noir, s * .05, Y + .69, .8)); a.ha(cyl(.17, .17, .05, 20), a.noir, -.23, Y + .03, .6).rotation.x = PI / 2; outil(a, 1, g => { g(box(.035, .9, .12), '#c9d3dc', 0, .5, .08, 1); g(box(.06, .06, .3), '#ffc83d', 0, .04, .08, 1); }); outil(a, 0, g => { g(cyl(.1, .1, .3, 16), '#5a3a1f', 0, 0, .08); g(cyl(.04, .05, .14, 12), '#5a3a1f', 0, .2, .08); g(box(.16, .12, .02), '#f3ead2', 0, 0, .18); }); }},
];
/* Les personnages sculptés s'ajoutent à la fin : les anciens choix gardent leur numéro. Jean-Mi prend la place de l'ancien. */
[...GENS, ...VEDETTES, ...CULTES, ...OZ, ...STARS2, ...JEANMIS].forEach(x => { const i = SKINS.findIndex(y => y.n === x.n); if (i >= 0) SKINS[i] = x; else SKINS.push(x); });
/* Retirés du choix parce que trop ordinaires : ils continuent de jouer les seconds rôles dans les parties */
['Mon perso', 'Awa, styliste', 'Enzo, survêt et sacoche', 'Théo, surfeur grillé', 'Inès, reine de la nuit', 'Sensei Wasabi', 'Lord Drizzle', 'Le Buteur', 'Lucie Nuit-Blanche', 'Madame la Mairesse', 'Inspecteur Loupe', 'Firmin Double-Jeu', 'Josiane Radio-Trottoir', 'Gaston le paysan', 'Roger Chevrotine', 'Dédé la Tournée', 'Krystal l\'influenceuse'].forEach(n => { const x = SKINS.find(y => y.n === n); if (x) x.x = 1; });
/* L'ordre d'affichage, sans titres de rayon */
const RAYONS = ['stars', 'Les dingos', 'animaux', 'anime', 'Les réalistes', 'dingos', 'Le village'];
export const VITRINE = SKINS.map((x, i) => i).filter(i => !SKINS[i].x).sort((a, b) => (a ? 1 + RAYONS.indexOf(SKINS[a].g) : 0) - (b ? 1 + RAYONS.indexOf(SKINS[b].g) : 0) || a - b);
