/* Personnages en 3D : utilisés sur l'écran de jeu ET dans l'éditeur du téléphone. */
import * as T from 'three';
import {SKINS, VITRINE} from './skins.js?v=10';
import {GESTES, chef} from './gestes.js?v=10';
import {makeHumain} from './humain.js?v=10';
export {SKINS, VITRINE};

export const OPT = {
  skin:    {nom: 'Skins', v: SKINS.map(s => s.n)},
  peau:    {nom: 'Peau',       c: ['#ffe0cc', '#f7c9a8', '#eab08a', '#d1925f', '#b0713f', '#8a5330', '#63391f', '#3f2415']},
  coupe:   {nom: 'Coiffure',   v: ['Court', 'Dégradé', 'Carré', 'Long', 'Long et frange', 'Queue de cheval', 'Chignon', 'Couettes', 'Bouclé', 'Boucles longues', 'Afro', 'Crête', 'Mèche', 'Rasé']},
  cheveux: {nom: 'Cheveux',    c: ['#17110f', '#3b2317', '#6a4023', '#9c6a38', '#d9a752', '#f2dc9b', '#b5432a', '#8f949c', '#ff6fae', '#3d8bff', '#7be0c3', '#8b3ff0']},
  yeux:    {nom: 'Regard',     v: ['Doux', 'Cils', 'Rieur', 'Clin d\'œil', 'Blasé', 'Surpris']},
  iris:    {nom: 'Yeux',       c: ['#2b1a12', '#6b4226', '#3f7d4e', '#3a78c9', '#7a8794', '#c08a2e']},
  bouche:  {nom: 'Bouche',     v: ['Sourire', 'Grand sourire', 'Malice', 'Neutre', 'Langue tirée', 'Rouge à lèvres']},
  barbe:   {nom: 'Pilosité',   v: ['Rien', 'Moustache', 'Barbe courte', 'Grande barbe', 'Bouc']},
  tenue:   {nom: 'Tenue',      v: ['T-shirt', 'Sweat à capuche', 'Costume', 'Robe', 'Salopette', 'Veste en cuir', 'Marinière', 'Paillettes']},
  haut:    {nom: 'Haut',       c: ['#f23d3d', '#ff8a1f', '#ffc83d', '#2fae66', '#17a7a8', '#2f7bff', '#7b4dff', '#ff5fa2', '#f5f3ee', '#23252e']},
  bas:     {nom: 'Bas',        c: ['#27406e', '#23252e', '#8b9099', '#c9b28a', '#7a3b2a', '#f5f3ee', '#b3203a', '#2c6b4c']},
  acc:     {nom: 'Accessoire', v: ['Rien', 'Lunettes rondes', 'Lunettes de soleil', 'Casquette', 'Bonnet', 'Couronne', 'Chapeau', 'Casque audio', 'Chapeau de fête', 'Fleurs', 'Oreilles de chat', 'Auréole']}
};
export const KEYS = Object.keys(OPT);
const size = k => (OPT[k].c || OPT[k].v).length;
/* Plus de personnage à fabriquer : sans skin choisi, on en reçoit un vrai */
const DEPART = ['Queen of the Apocalypse', 'Le Pigeon de gare', 'Renard Filou', 'Jean-Mi', 'Mamie Tronçonneuse', 'Bokuto', 'Rat Kebab', 'Brice Enclume', 'Lilas la lapine'].map(n => SKINS.findIndex(s => s.n === n)).filter(i => i > 0);
export const clean = l => { const r = Object.fromEntries(KEYS.map(k => [k, Math.abs(Math.trunc(+l?.[k] || 0)) % size(k)])); if (!r.skin || SKINS[r.skin]?.vide) r.skin = DEPART[(r.coupe * 3 + r.tenue + r.haut + r.cheveux) % DEPART.length]; return r; };
export const hasard = () => { const l = Object.fromEntries(KEYS.map(k => [k, Math.floor(Math.random() * size(k))])); l.skin = VITRINE[Math.floor(Math.random() * VITRINE.length)]; if (Math.random() < .65) l.barbe = 0; l.cheveux %= 8; return l; };

let _tissu; const tissu = () => { if (_tissu) return _tissu; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 128, 128); for (let y = 0; y < 128; y += 4) for (let x = 0; x < 128; x += 4) { const v = 95 + ((x / 4 + y / 4) % 2) * 60 + Math.random() * 40; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 3.4, 3.4); } _tissu = new T.CanvasTexture(c); _tissu.wrapS = _tissu.wrapT = T.RepeatWrapping; _tissu.repeat.set(7, 7); return _tissu; };
const V = (c, o = {}) => new T.MeshPhysicalMaterial({color: c, roughness: .7, clearcoat: .04, clearcoatRoughness: .6, ...o});
/* Proportions : les pièces sont dessinées sur un corps de référence, puis posées sur le vrai corps, plus grand et plus fin */
const HB = 1.16, KX = .84, monte = y => y < .42 ? y * HB / .42 : HB + (y - .42) * .88, TETE = 2.2;
const profilTete = (x, y, z) => { const v = y / .64, bas = v < 0 ? 1 - .2 * Math.min(1, -v) ** 1.7 : 1, jou = z > 0 ? 1 - .05 * Math.max(0, v) : 1; return [x * .88 * bas, y * 1.13 - (z > .3 && v < -.55 ? .012 : 0), z * .97 * (v < -.3 ? 1 + (-v - .3) * .05 : 1) * jou]; };
const former = (g, f) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...f(p.getX(i), p.getY(i), p.getZ(i))); g.computeVertexNormals(); return g; };

const mesh = (g, m, x = 0, y = 0, z = 0, s = 1) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); o.castShadow = true; return o; };
const ball = (r, n = 28) => new T.SphereGeometry(r, n, Math.round(n * .7));
const PI = Math.PI, cap = (r, l) => new T.CapsuleGeometry(r, l, 8, 18);
const Y = 1.78, R = .64;

function coiffer(g, look, m) {
  const c = look.coupe, add = (...a) => { const o = mesh(...a); g.add(o); return o; };
  const shell = (r, th, tilt) => { const o = add(new T.SphereGeometry(r, 36, 24, 0, Math.PI * 2, 0, th), m, 0, Y, 0); o.rotation.x = tilt; return o; };
  const rideau = (r, th, sy, gap = .85) => add(new T.SphereGeometry(r, 40, 24, Math.PI / 2 + gap, Math.PI * 2 - gap * 2, 0, th + .25), m, 0, Y + .02, 0, [1, sy, 1]);
  const frange = (n = 5) => { for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * .29; const o = add(ball(.19, 16), m, Math.sin(a) * .56, Y + .4 - Math.abs(a) * .1, Math.cos(a) * .5, [1, .85, .62]); o.rotation.y = a; } };
  const boules = (r, spread, low, n) => { for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, a = i * 2.39996, q = Math.sqrt(1 - y * y), x = Math.cos(a) * q, z = Math.sin(a) * q; if (y < low || (z > .25 && y < .42)) continue; add(ball(r * (.85 + (i % 3) * .12), 12), m, x * spread, Y + .03 + y * spread, z * spread); } };
  m.side = T.DoubleSide;
  if (c === 13) { const o = shell(R + .012, 1.45, -.42); o.material = V(m.color, {roughness: .95, clearcoat: 0, transparent: true, opacity: .55}); return; }
  if (c === 0) { shell(R + .06, 1.62, -.5); frange(5); }
  if (c === 1) { const s = shell(R + .025, 1.72, -.45); s.material = V(m.color, {roughness: .9, clearcoat: 0}); add(ball(.52), m, 0, Y + .36, -.02, [1.02, .62, 1]); add(ball(.24), m, .14, Y + .56, .28, [1.5, .7, .9]); }
  if (c === 2) { shell(R + .085, 1.45, -.42).scale.y = 1.08; rideau(R + .09, 1.95, 1.06); frange(4); }
  if (c === 3 || c === 4) { shell(R + .075, 1.45, -.42).scale.y = 1.13; rideau(R + .08, 1.8, 1.1); add(ball(.6), m, 0, Y - .5, -.27, [1.02, 1.15, .62]); for (const s of [-1, 1]) add(cap(.14, .62), m, s * .56, Y - .42, .12); if (c === 4) frange(6); }
  if (c === 5) { shell(R + .06, 1.6, -.5); add(ball(.15), m, 0, Y + .42, -.6); const q = add(cap(.17, .7), m, 0, Y - .02, -.86); q.rotation.x = .28; g.userData.queue = q; }
  if (c === 6) { shell(R + .06, 1.6, -.5); add(ball(.29), m, 0, Y + .74, -.16); frange(3); }
  if (c === 7) { shell(R + .06, 1.55, -.45); for (const s of [-1, 1]) { add(ball(.14), m, s * .64, Y + .22, -.08); const q = add(cap(.16, .42), m, s * .82, Y - .12, -.05); q.rotation.z = s * .28; } frange(5); }
  if (c === 8) { shell(R + .04, 1.55, -.5); boules(.2, .63, -.05, 70); }
  if (c === 9) { shell(R + .05, 1.5, -.45); boules(.21, .66, -.45, 80); for (let i = 0; i < 16; i++) { const a = Math.PI + (i % 8) / 7 * Math.PI; add(ball(.19, 12), m, Math.cos(a) * .58, Y - .5 - Math.floor(i / 8) * .28, Math.sin(a) * .42 - .04); } }
  if (c === 10) boules(.3, .8, -.3, 90);
  if (c === 11) { const s = shell(R + .012, 1.5, -.42); s.material = V(m.color, {roughness: .95, clearcoat: 0}); for (let i = 0; i < 7; i++) { const a = -.5 + i * .33, o = add(new T.ConeGeometry(.15, .5, 14), m, 0, Y + Math.cos(a) * .82, -Math.sin(a) * .82 + .03); o.rotation.x = -a; } }
  if (c === 12) { shell(R + .06, 1.6, -.5); const o = add(ball(.4), m, .16, Y + .46, .3, [1.25, .55, .8]); o.rotation.z = -.35; add(ball(.22), m, .46, Y + .24, .42, [.8, 1.1, .6]); }
}

/* Visage dessiné sur un canevas : yeux façon animé, sourcils, joues, bouche */
function visage(o, ferme) {
  const c = document.createElement('canvas'); c.width = 640; c.height = 480; const g = c.getContext('2d'), E = o.creature ? 118 : 112, ey = o.yeux, fonce = '#2a1a1f', trait = (w, col) => { g.lineWidth = w; g.strokeStyle = col; g.lineCap = g.lineJoin = 'round'; };
  const el = (x, y, a, b, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
  for (const s of [-1, 1]) {
    const x = 320 + s * E, y = 238, j = g.createRadialGradient(320 + s * 150, 308, 4, 320 + s * 150, 308, 44); j.addColorStop(0, o.creature ? 'rgba(255,90,100,.4)' : 'rgba(225,70,70,.20)'); j.addColorStop(1, 'rgba(255,90,100,0)'); g.fillStyle = j; g.fillRect(0, 230, 640, 160);
    g.save(); g.translate(x, y); o.creature ? g.scale(1.08, 1.04) : g.scale(1.06, .9); g.translate(-x, -y);
    if (o.tache) { g.save(); g.translate(x + s * 6, y + 6); g.rotate(s * -.5); el(0, 0, 64, 80, o.tache); g.restore(); }
    if (o.fard && !ferme) { g.globalAlpha = .75; el(x + s * 4, y - 22, 54, 50, o.fard); g.globalAlpha = 1; }
    if (o.borgne && s < 0) { g.restore(); continue; }
    if (ferme || ey === 2 || (ey === 3 && s > 0)) { trait(11, o.tache ? '#fff' : fonce); g.beginPath(); ey === 2 ? g.arc(x, y + 22, 40, Math.PI * 1.12, Math.PI * 1.88) : g.arc(x, y - 18, 42, Math.PI * .15, Math.PI * .85); g.stroke(); }
    else {
      const k = ey === 5 ? 1.16 : 1, w = 42 * k, h = 56 * k, haut = ey === 4 ? y - 18 : y - 80; g.save(); g.beginPath(); g.rect(x - 80, haut, 160, 200); g.clip(); g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 7); g.clip(); g.fillStyle = o.sclera || '#fff'; g.fillRect(x - 70, y - 80, 140, 160);
      const ir = g.createLinearGradient(0, y - 46, 0, y + 50), cc = new T.Color(o.iris); ir.addColorStop(0, '#' + cc.clone().multiplyScalar(.35).getHexString()); ir.addColorStop(1, '#' + cc.clone().lerp(new T.Color('#fff'), .25).getHexString()); el(x - s * 4, y + 5, ey === 5 ? 27 : 34, ey === 5 ? 36 : 47, ir); el(x - s * 4, y + 3, 16, 24, '#120c12'); g.fillStyle = 'rgba(20,10,20,.22)'; g.fillRect(x - 70, haut, 140, y - 40 - haut > 0 ? y - 40 - haut : 12);
      el(x + 10, y - (ey === 4 ? 2 : 19), 11, ey === 4 ? 9 : 14, '#fff'); el(x - 14, y + 24, 6, 7, 'rgba(255,255,255,.85)'); g.restore();
      trait(ey === 4 ? 12 : 10, fonce); g.beginPath(); if (ey === 4) { g.moveTo(x - 43, y - 18); g.lineTo(x + 43, y - 18); } else g.ellipse(x, y, w, h, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      if (ey === 1) { trait(9, fonce); for (const q of [0, 1, 2]) { const a = -1.15 + q * .42, px = x + s * Math.cos(a) * w, py = y + Math.sin(a) * h; g.beginPath(); g.moveTo(px, py); g.lineTo(px + s * (9 + q * 5), py - 20 + q * 5); g.stroke(); } }
    }
    if (!o.creature) { const d = ey === 4 ? 14 : 0; trait(13, o.sourcil); g.beginPath(); g.moveTo(x - s * 34, y - 80 + d); g.quadraticCurveTo(x, y - (ey === 5 ? 116 : 100) + d, x + s * 38, y - 80 + d * .7); g.stroke(); }
    if (o.larme && s > 0) el(x + 8, y + 72, 7, 12, 'rgba(140,200,255,.9)');
    g.restore();
  }
  const b = o.bouche, my = o.creature ? 340 : 358, L = '#7a2230'; if (!o.creature) { g.translate(320, my); g.scale(1.08, .98); g.translate(-320, -my); } trait(9, L); g.beginPath();
  if (b === 0) { g.arc(320, my - 26, 38, Math.PI * .18, Math.PI * .82); g.stroke(); }
  if (b === 1 || b === 4) { g.moveTo(270, my - 12); g.quadraticCurveTo(320, my, 370, my - 12); g.quadraticCurveTo(364, my + 46, 320, my + 48); g.quadraticCurveTo(276, my + 46, 270, my - 12); g.fillStyle = '#6b1626'; g.fill(); g.stroke(); g.save(); g.clip(); if (b === 1) { g.fillStyle = '#fff'; g.fillRect(260, my - 20, 120, 24); } el(320, my + 44, 30, 20, '#ff7d8c'); g.restore(); if (b === 4) el(326, my + 46, 20, 24, '#ff7d8c'); }
  if (b === 2) { g.moveTo(284, my + 4); g.quadraticCurveTo(330, my + 18, 362, my - 16); g.stroke(); }
  if (b === 3) { g.moveTo(296, my); g.lineTo(344, my); g.stroke(); }
  if (b === 5) { g.fillStyle = '#c2203f'; g.moveTo(280, my - 4); g.quadraticCurveTo(302, my - 24, 320, my - 12); g.quadraticCurveTo(338, my - 24, 360, my - 4); g.quadraticCurveTo(322, my + 36, 280, my - 4); g.fill(); trait(4, '#7a1026'); g.beginPath(); g.moveTo(286, my - 4); g.quadraticCurveTo(320, my + 6, 354, my - 4); g.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function makePerso(look0) {
  const choix = clean(look0), S = SKINS[choix.skin] || SKINS[0]; if (S.o || S.crea) return makeHumain(S); const cr = S.cr, look = choix.skin ? clean({...(cr ? {tenue: 1, acc: 0, barbe: 0} : {}), ...S.l}) : choix, g = new T.Group(), SURC = {haut: cr ? cr[0] : S.ht, bas: cr ? cr[0] : S.bs, cheveux: S.hair, peau: cr?.[0] || S.peau}, col = k => (choix.skin && SURC[k]) || OPT[k].c[look[k]];
  const visu = {yeux: look.yeux, iris: S.iris || col('iris'), bouche: look.bouche, sourcil: S.brow || col('cheveux'), creature: !!cr, ...(choix.skin ? S.v : {})};
  const sk = V(col('peau'), {roughness: .7, clearcoat: 0, ...(S.metal ? {metalness: .6, roughness: .35} : {})}), ht = V(col('haut')), bs = V(col('bas')), noir = V('#15161c'), blanc = V('#ffffff');
  const body = new T.Group(); g.add(body);
  const add = (geo, m, x, y, z, s) => { const o = mesh(geo, m, x, y, z, s); body.add(o); return o; };
  const t = cr ? -1 : look.tenue, robe = t === 3, assis = S.assis;
  if (t === 5) ht.roughness = .25;
  if (t === 7) { ht.metalness = .75; ht.roughness = .22; ht.emissive = new T.Color(col('haut')); ht.emissiveIntensity = .18; }
  const legs = []; let bras = [];
  { const fils = []; body.userData.pieces = fils; }
  const corps = (geo, m, x, y, z, sc) => { const o = mesh(geo, m, x, y, z, sc); o.userData.vrai = 1; body.add(o); return o; };
  const jambe = s => {
    const L = new T.Group(); L.position.set(s * (cr ? .19 : .15), HB + .02, 0); body.add(L); const G = new T.Group(); G.position.y = -.53; const gros = cr ? 1.35 : 1, pe = robe || cr ? sk : bs;
    L.add(mesh(new T.LatheGeometry(new T.SplineCurve([[.06, -.62], [.1, -.55], [.118, -.45], [.132, -.22], [.152, -.02], [.14, .08], [0, .12]].map(p => new T.Vector2(p[0] * gros, p[1]))).getPoints(14), 20), pe));
    G.add(mesh(new T.LatheGeometry(new T.SplineCurve((pe === bs ? [[0, -.57], [.1, -.55], [.1, -.42], [.112, -.2], [.112, 0], [.06, .07]] : [[0, -.56], [.066, -.53], [.072, -.42], [.104, -.2], [.1, 0], [.06, .07]]).map(p => new T.Vector2(p[0] * gros, p[1]))).getPoints(14), 20), pe)); L.add(G);
    if (cr) { const f = mesh(ball(.17), sk, 0, -.56, .06, [1, .6, 1.4]); G.add(f); } else { const ch = t === 2 || t === 5 || robe ? noir : blanc, f = mesh(cap(.082, .17), ch, 0, -.555, .075, [1, 1, .95]); f.rotation.x = PI / 2; const ta = mesh(ball(.09), ch, 0, -.51, -.01, [.95, 1, 1.05]), se = mesh(new T.BoxGeometry(.165, .035, .36), ch === noir ? V('#3a3d45') : V('#c9ccd2'), 0, -.615, .07); G.add(f, ta, se); }
    L.userData.g = G; legs.push(L);
  };
  if (assis) { for (const s of [-1, 1]) { const m = s > 0 ? bs : bs; corps(cap(.11, .36), m, s * .16, .56, .3).rotation.x = PI / 2; if (s > 0) { corps(cap(.09, .3), m, .16, .32, .56); corps(cap(.08, .16), blanc, .16, .12, .64).rotation.x = PI / 2; } } } else { jambe(-1); jambe(1); }
  // buste
  const prof = cr ? [[0, .3], [.34, .34], [.46, .55], [.45, .8], [.36, 1.04], [.2, 1.2], [0, 1.24]] : robe && choix.skin ? [[0, .4], [.36, .41], [.38, .5], [.34, .72], [.35, .92], [.34, 1.06], [.26, 1.16], [.13, 1.21], [0, 1.24]] : robe ? [[0, .34], [.56, .36], [.5, .5], [.36, .72], [.35, .92], [.32, 1.1], [.16, 1.2], [0, 1.24]] : [[0, .46], [.3, .465], [.352, .5], [.342, .7], [.38, .9], [.375, 1.04], [.3, 1.14], [.14, 1.21], [0, 1.24]];
  add(new T.LatheGeometry(new T.SplineCurve(prof.map(p => new T.Vector2(...p))).getPoints(30), 36), ht, 0, 0, 0, [1, 1, robe ? .85 : cr ? .86 : .72]);
  if (cr) add(ball(.36), V(cr[1], {clearcoat: 0}), 0, .74, .13, [.9, 1.05, .82]);
  if (t >= 0 && t !== 3 && !assis) corps(new T.LatheGeometry(new T.SplineCurve([[0, -.12], [.12, -.11], [.245, -.04], [.288, .05], [.29, .12], [.27, .15]].map(p => new T.Vector2(...p))).getPoints(18), 32), bs, 0, HB, 0, [1, 1, .76]);
  // bras : épaule, coude, main
  const yE = (assis ? .6 : HB) + (1.08 - .42) * .88, K = cr ? 1.3 : 1;
  bras = [-1, 1].map(s => { const p = new T.Group(), nu = t === 0 || robe; p.position.set(s * (cr ? .31 : .3), yE, 0); const b1 = mesh(cap((cr ? .074 : .079) * K, .28), nu ? sk : ht, 0, -.15, 0), b2 = mesh(cap(.062 * K, .23), nu ? sk : ht, 0, -.48, .03); b2.rotation.x = -.14; p.add(b1, b2); if (cr) p.add(mesh(ball(.112), ht, 0, -.015, 0)); if (nu) p.add(mesh(cap(.098, .16), ht, 0, -.1, 0)); if (!nu && !cr) p.add(mesh(new T.CylinderGeometry(.07, .072, .05, 16), V(new T.Color(col('haut')).multiplyScalar(.75)), 0, -.62, .05)); const ma = new T.Group(); ma.position.set(0, -.7, .06); ma.add(mesh(ball(.07 * K), sk, 0, 0, 0, [.62, 1.05, .95])); if (!cr) { for (let i = 0; i < 4; i++) ma.add(mesh(cap(.0175, .07), sk, 0, -.095, (i - 1.5) * .034)); const po = mesh(cap(.02, .055), sk, -s * .02, -.03, .075); po.rotation.x = -.7; ma.add(po); } p.add(ma); p.userData.n = p.children.length; p.rotation.z = s * .2; body.add(p); return p; });
  if (t === 1) { const h = add(new T.TorusGeometry(.22, .075, 12, 28), ht, 0, 1.15, -.05); h.rotation.x = Math.PI / 2 - .3; for (const s of [-1, 1]) add(cap(.013, .2), blanc, s * .07, .98, .285); add(cap(.085, .22), V(new T.Color(col('haut')).multiplyScalar(.78)), 0, .64, .2, [1, 1, .6]).rotation.z = Math.PI / 2; }
  if (t === 2) { add(new T.ConeGeometry(.13, .42, 3), blanc, 0, 1.0, .215, [1, 1, .35]).rotation.x = Math.PI; add(cap(.026, .24), V('#8f1d2c'), 0, .93, .275); for (const s of [-1, 1]) { const r = add(new T.BoxGeometry(.08, .44, .03), V(new T.Color(col('haut')).multiplyScalar(.7)), s * .13, .96, .255); r.rotation.z = s * -.3; } }
  if (t === 4) { add(new T.BoxGeometry(.36, .34, .05), bs, 0, .82, .265); add(new T.CylinderGeometry(.375, .385, .3, 30), bs, 0, .56, 0, [1, 1, .74]); for (const s of [-1, 1]) { const r = add(cap(.03, .3), bs, s * .16, 1.06, .235); r.rotation.x = -.42; add(ball(.032, 12), V('#ffc83d', {metalness: .8, roughness: .2}), s * .14, .94, .3); } }
  if (t === 5) { for (const s of [-1, 1]) { const r = add(new T.BoxGeometry(.13, .24, .035), ht, s * .12, 1.05, .24); r.rotation.z = s * .5; } add(new T.BoxGeometry(.018, .6, .02), V('#d7dbe2', {metalness: 1, roughness: .2}), 0, .76, .275); }
  if (t === 6) for (const y of [.58, .72, .86, 1]) { const r = y > .95 ? .376 : y > .8 ? .37 : .355; add(new T.CylinderGeometry(r, r, .05, 36), V('#f5f3ee'), 0, y, 0, [1, 1, .73]); }
  if (robe) add(new T.CylinderGeometry(.362, .375, .06, 32), V('#ffffff'), 0, .74, 0, [1, 1, .86]);
  // tête
  const hy = assis ? TETE - .56 : TETE - (cr ? .04 : 0), EC = cr ? .5 : .415; corps(new T.CylinderGeometry(cr ? .12 : .085, cr ? .15 : .105, .26, 18), sk, 0, hy - (cr ? .3 : .34), -.01);
  const head = new T.Group(); body.add(head); const HF = (x, y, z) => cr ? [x, y, z] : profilTete(x, y, z);
  const ha = (geo, m, x, y, z, s) => { const o = mesh(geo, m, x, y, z, s); head.add(o); return o; };
  ha(former(ball(R, 52), HF), sk, 0, Y, 0, [1, .97, .95]);
  if (!cr) { for (const s of [-1, 1]) { ha(ball(.12), sk, s * .555, Y - .04, -.04, [.42, 1.15, .8]).rotation.z = s * -.12; ha(ball(.05, 12), sk, s * .04, Y - .165, .585, [.75, .6, .8]); } ha(cap(.042, .15), sk, 0, Y - .06, .592, [1, 1, .9]).rotation.x = -.2; ha(ball(.062), sk, 0, Y - .155, .615, [1, .85, 1]); }
  // visage dessiné, posé comme un film sur la tête
  const poil = V(S.brow || col('cheveux'), {clearcoat: 0, roughness: .8}), fgeo = former(new T.SphereGeometry(R * 1.012, 48, 36, Math.PI / 2 - 1, 2, .85, 1.5), HF);
  const fm = [false, true].map(f => { const o = new T.Mesh(fgeo, new T.MeshStandardMaterial({map: visage(visu, f), transparent: true, depthWrite: false, roughness: .55, polygonOffset: true, polygonOffsetFactor: -2})); o.position.set(0, Y, 0); o.scale.set(1, .97, .95); o.renderOrder = 1; o.visible = !f; head.add(o); return o; });
  // barbe
  const ba = look.barbe;
  if (ba === 1 || ba === 3) for (const s of [-1, 1]) { const o = ha(cap(.045, .12), poil, s * .085, Y - .155, .61); o.rotation.z = Math.PI / 2 + s * .28; }
  if (ba === 2 || ba === 3) { const o = ha(new T.SphereGeometry(R + (ba === 3 ? .07 : .022), 36, 16, 0, Math.PI, 1.95, 1.2), poil, 0, Y, 0, [1, ba === 3 ? 1.12 : .98, .95]); o.material.side = T.DoubleSide; o.position.z = -.005; }
  if (ba === 4) ha(ball(.11), poil, 0, Y - .47, .47, [.9, 1.2, .7]);
  if ((ba === 2 || ba === 3)) { const s = head.children; }
  if (!cr && !(choix.skin && S.l.coupe == null)) coiffer(head, look, V(col('cheveux'), {roughness: .55, clearcoat: .2}));
  if (S.assis) bras[0].userData.n += 0;
  if (choix.skin) S.f({add, ha, V, bras, body, head, noir, blanc, sk});
  // les pièces du corps de référence sont déformées vers le vrai corps
  body.updateMatrixWorld(true);
  [...body.children].forEach(o => { if (!o.isMesh || o.userData.vrai) return; o.updateMatrix(); const g0 = o.geometry.clone().applyMatrix4(o.matrix); g0.computeBoundingBox(); const b = g0.boundingBox, cy = (b.min.y + b.max.y) / 2, petit = b.max.y - b.min.y < .46, sol = petit && cy < .46 && b.min.x > .38; const my = y => assis ? (y > .55 && Math.abs((b.min.x + b.max.x) / 2) < .2 && b.max.x - b.min.x < .9 && b.max.z > -.2 ? .6 + (y - .42) * .88 : y) : monte(y); const p = g0.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = assis && b.max.x - b.min.x > .9 ? 1 : KX; p.setXYZ(i, p.getX(i) * k, sol ? y : petit ? my(cy) + (y - cy) * .88 : my(y), p.getZ(i) * k); } if (!petit) g0.computeVertexNormals(); o.geometry = g0; o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrix(); });
  bras.forEach(p => p.children.slice(p.userData.n).forEach(o => { o.position.y -= .24; o.position.z += .04; o.scale.multiplyScalar(.8); }));
  const TA = choix.skin && S.t || 1, TT = EC * (TA < .9 ? 1.16 : 1); body.scale.setScalar(TA); head.scale.setScalar(TT); head.position.y = hy - Y * TT + (TT - EC) * .5; g.userData.tete = hy * TA;
  // accessoires
  const a = look.acc, or = V('#ffc83d', {metalness: .9, roughness: .18}), ac = V(col('haut'));
  if (a === 1 || a === 2) { const m = a === 1 ? V('#2a1d14') : noir; for (const s of [-1, 1]) { const o = ha(new T.TorusGeometry(.165, .02, 10, 32), m, s * .225, Y + .05, .62); o.rotation.y = s * .25; const v = ha(new T.CircleGeometry(.16, 28), a === 1 ? new T.MeshPhysicalMaterial({color: '#fff', transparent: true, opacity: .14}) : V('#0c0d12', {roughness: .05, clearcoat: 1}), s * .225, Y + .05, .625); v.rotation.y = s * .25; const b = ha(cap(.014, .5), m, s * .53, Y + .07, .32); b.rotation.x = Math.PI / 2; b.rotation.z = s * -.35; } ha(cap(.014, .08), m, 0, Y + .08, .65).rotation.z = Math.PI / 2; }
  if (a === 3) { const s = ha(new T.SphereGeometry(R + .13, 36, 18, 0, Math.PI * 2, 0, 1.42), ac, 0, Y + .12, -.02); s.rotation.x = -.12; const v = ha(new T.CylinderGeometry(.46, .5, .05, 32, 1, false, -Math.PI / 2, Math.PI), ac, 0, Y + .25, .56, [1, 1, .95]); v.rotation.x = .16; ha(ball(.06, 12), blanc, 0, Y + .9, 0); }
  if (a === 4) { ha(new T.SphereGeometry(R + .13, 36, 18, 0, Math.PI * 2, 0, 1.4), ac, 0, Y + .12, -.03, [1, 1.12, 1]); const b = ha(new T.TorusGeometry(R + .08, .095, 14, 40), V(new T.Color(col('haut')).multiplyScalar(.78)), 0, Y + .27, -.03); b.rotation.x = Math.PI / 2; ha(ball(.17), blanc, 0, Y + 1.02, -.03); }
  if (a === 5) { const k = new T.Group(); k.position.set(0, Y + .7, 0); k.rotation.x = -.08; head.add(k); k.add(mesh(new T.CylinderGeometry(.38, .35, .16, 32, 1, true), Object.assign(or.clone(), {side: T.DoubleSide}))); for (let i = 0; i < 7; i++) { const q = i / 7 * Math.PI * 2; k.add(mesh(new T.ConeGeometry(.1, .24, 4), or, Math.cos(q) * .37, .18, Math.sin(q) * .37), mesh(ball(.045, 12), V(i % 2 ? '#f23d3d' : '#2f7bff', {roughness: .05}), Math.cos(q) * .37, .32, Math.sin(q) * .37)); } }
  if (a === 6) { const n = V('#23252e', {roughness: .7, clearcoat: 0}); ha(new T.CylinderGeometry(.78, .78, .05, 40), n, 0, Y + .46, -.03).rotation.x = -.06; ha(new T.CylinderGeometry(.42, .5, .5, 40), n, 0, Y + .72, -.05); ha(new T.CylinderGeometry(.505, .51, .1, 40), ac, 0, Y + .54, -.04); }
  if (a === 7) { const b = ha(new T.TorusGeometry(R + .13, .05, 12, 40, Math.PI), noir, 0, Y + .05, -.02); for (const s of [-1, 1]) { const c = ha(new T.CylinderGeometry(.2, .2, .15, 28), ac, s * .74, Y - .03, -.02); c.rotation.z = Math.PI / 2; } }
  if (a === 8) { const k = ha(new T.ConeGeometry(.33, .74, 32), ac, .1, Y + .93, 0); k.rotation.z = -.14; for (const y of [.14, .36]) { const r = ha(new T.TorusGeometry(.3 - y * .42, .028, 8, 30), blanc, .03 + y * .14, Y + .66 + y, 0); r.rotation.x = Math.PI / 2; r.rotation.y = .14; } ha(ball(.1), blanc, .155, Y + 1.31, 0); }
  if (a === 9) for (let i = 0; i < 7; i++) { const q = (i / 6 - .5) * 2.4, x = Math.sin(q) * .66, y = Y + .38 + Math.cos(q) * .16, z = Math.cos(q) * .42 + .05; const c = ['#ff5fa2', '#ffffff', '#ffc83d'][i % 3]; for (let j = 0; j < 5; j++) ha(ball(.05, 10), V(c), x + Math.cos(j * 1.257) * .07, y + Math.sin(j * 1.257) * .07, z); ha(ball(.042, 10), V('#ff8a1f'), x, y, z + .05); }
  if (a === 10) { const cm = V(col('cheveux')); for (const s of [-1, 1]) { const o = ha(new T.ConeGeometry(.2, .36, 4), cm, s * .36, Y + .67, .02, [1, 1, .6]); o.rotation.z = s * -.3; const i = ha(new T.ConeGeometry(.12, .23, 4), V('#ff9ab8'), s * .36, Y + .65, .09, [1, 1, .4]); i.rotation.z = s * -.3; } }
  if (a === 11) { const o = ha(new T.TorusGeometry(.36, .045, 12, 40), new T.MeshStandardMaterial({color: '#ffe9a0', emissive: '#ffc83d', emissiveIntensity: 1.6}), 0, Y + .98, 0); o.rotation.x = Math.PI / 2 - .2; }
  const geste = chef(S.robot ? ['robot', 'salut'] : ['salut', 'regarde', 'danse', 'hausse']); let blink = 2 + Math.random() * 3, ph = Math.random() * 6;
  g.userData.tick = (time, joie = 0, marche = 0) => {
    const w = time * 9.5 + ph, bal = Math.sin(w); body.position.y = joie && !assis ? Math.abs(Math.sin(time * 6.5 + ph)) * .3 : marche ? Math.abs(Math.cos(w)) * .05 : 0; body.rotation.x = marche ? .06 : 0; body.rotation.y = marche ? bal * .07 : 0; body.scale.x = body.scale.z = TA;
    body.scale.y = TA + Math.sin(time * 2.2 + ph) * .004; head.rotation.z = Math.sin(time * 1.1 + ph) * .035; head.rotation.y = Math.sin(time * .6 + ph) * .2;
    legs.forEach((l, i) => { const q = i ? 1 : -1; l.rotation.x = marche ? -bal * q * .62 : joie ? -.12 : 0; l.userData.g.rotation.x = marche ? Math.max(0, Math.cos(w) * q) * .95 + .08 : joie ? Math.abs(Math.cos(time * 6.5 + ph)) * .35 : 0; });
    bras.forEach((b, i) => { const q = i ? 1 : -1; b.rotation.z = joie ? q * (2.65 + Math.sin(time * 12 + i) * .22) : q * ((cr ? .34 : .2) + Math.sin(time * 1.7 + ph + i) * .025); b.rotation.x = marche ? bal * q * .6 : 0; });
    const G = geste(time, joie || marche); if (G.w) { const q = GESTES[G.nom](time, G.u), m = G.w; if (q.tete) { head.rotation.x = q.tete[0] * m; head.rotation.y += q.tete[1] * m; head.rotation.z += q.tete[2] * m; } else head.rotation.x = 0; if (!assis) { body.position.y += (q.y || 0) * m; body.rotation.y += (q.tour || 0) * m; } [q.g, q.d].forEach((P, i) => { if (!P) return; const b = bras[i], z = (i ? 1 : -1) * P[1]; b.rotation.x += (P[0] * .9 - b.rotation.x) * m; b.rotation.z += (z + (P[3] || 0) * .4 - b.rotation.z) * m; }); } else head.rotation.x = 0;
    if (time > blink + .13) blink = time + 2 + Math.random() * 3; const k = time > blink; fm[0].visible = !k; fm[1].visible = k;
  };
  return g;
}

export function dispose(o) { o.traverse(x => { x.geometry?.dispose?.(); [].concat(x.material || []).forEach(m => { m.map?.dispose?.(); m.dispose?.(); }); }); o.removeFromParent(); }

export function lumieres(s) {
  s.add(new T.HemisphereLight('#ffffff', '#9a8a90', 1.9));
  const k = new T.DirectionalLight('#fff1dd', 2.3); k.position.set(2, 3, 6); s.add(k); const f = new T.DirectionalLight('#ffffff', 1); f.position.set(-2.5, 1, 5); s.add(f);
  const r = new T.DirectionalLight('#7fc7ff', 2); r.position.set(-4, 3, -3); s.add(r);
}
let pr = null;
export function portrait(look) {
  if (!pr) { const r = new T.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true}); r.setSize(340, 340); r.toneMapping = T.ACESFilmicToneMapping; const s = new T.Scene(); lumieres(s); const c = new T.PerspectiveCamera(24, 1, .1, 30); c.position.set(.3, 2.3, 2.85); pr = {r, s, c}; }
  const p = makePerso(look); pr.s.add(p); const h = p.userData.tete, z = p.userData.zoom || 1; p.userData.tick(.4); pr.c.position.set(.3 * z, h + .12 * z, 2.85 * z + (p.userData.humain ? .1 : 0)); pr.c.lookAt(0, h + (p.userData.humain ? .0 : -.03), 0); pr.r.render(pr.s, pr.c); const u = pr.r.domElement.toDataURL('image/png'); dispose(p); return u;
}
