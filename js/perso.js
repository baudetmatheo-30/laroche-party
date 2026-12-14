/* Personnages en 3D : utilisés sur l'écran de jeu ET dans l'éditeur du téléphone. */
import * as T from 'three';

export const OPT = {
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
export const clean = l => Object.fromEntries(KEYS.map(k => [k, Math.abs(Math.trunc(+l?.[k] || 0)) % size(k)]));
export const hasard = () => { const l = Object.fromEntries(KEYS.map(k => [k, Math.floor(Math.random() * size(k))])); if (Math.random() < .65) l.barbe = 0; l.cheveux %= 8; return l; };

const V = (c, o = {}) => new T.MeshPhysicalMaterial({color: c, roughness: .42, clearcoat: .55, clearcoatRoughness: .25, ...o});
const mesh = (g, m, x = 0, y = 0, z = 0, s = 1) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); o.castShadow = true; return o; };
const ball = (r, n = 28) => new T.SphereGeometry(r, n, Math.round(n * .7));
const cap = (r, l) => new T.CapsuleGeometry(r, l, 8, 18);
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

export function makePerso(look0) {
  const look = clean(look0), g = new T.Group(), col = k => OPT[k].c[look[k]];
  const sk = V(col('peau'), {roughness: .5, clearcoat: .3}), ht = V(col('haut')), bs = V(col('bas')), noir = V('#15161c'), blanc = V('#ffffff');
  const body = new T.Group(); g.add(body);
  const add = (geo, m, x, y, z, s) => { const o = mesh(geo, m, x, y, z, s); body.add(o); return o; };
  const t = look.tenue, robe = t === 3;
  if (t === 5) ht.roughness = .25;
  if (t === 7) { ht.metalness = .75; ht.roughness = .22; ht.emissive = new T.Color(col('haut')); ht.emissiveIntensity = .18; }
  // jambes et chaussures
  for (const s of [-1, 1]) { add(cap(.13, .3), robe ? sk : bs, s * .18, .34, 0); add(ball(.17), t === 2 ? noir : blanc, s * .18, .1, .06, [.95, .62, 1.35]); }
  // buste
  const prof = robe ? [[0, .34], [.56, .36], [.5, .52], [.33, .86], [.31, 1.05], [.2, 1.2], [0, 1.24]] : [[0, .42], [.3, .44], [.37, .56], [.37, .8], [.33, 1.02], [.2, 1.2], [0, 1.24]];
  add(new T.LatheGeometry(new T.SplineCurve(prof.map(p => new T.Vector2(...p))).getPoints(30), 36), ht, 0, 0, 0, [1, 1, robe ? .95 : .82]);
  // bras
  const bras = [-1, 1].map(s => { const p = new T.Group(); p.position.set(s * .33, 1.06, 0); p.add(mesh(cap(.105, .3), t === 0 || robe ? sk : ht, 0, -.22, 0)); if (t === 0 || robe) p.add(mesh(cap(.125, .08), ht, 0, -.08, 0)); p.add(mesh(ball(.115), sk, 0, -.46, 0)); p.rotation.z = s * .42; body.add(p); return p; });
  if (t === 1) { const h = add(new T.TorusGeometry(.27, .1, 12, 28), ht, 0, 1.16, -.04); h.rotation.x = Math.PI / 2 - .25; for (const s of [-1, 1]) add(cap(.018, .2), blanc, s * .09, .98, .31); add(cap(.1, .22), V(new T.Color(col('haut')).multiplyScalar(.75)), 0, .66, .24, [1, 1, .6]).rotation.z = Math.PI / 2; }
  if (t === 2) { add(new T.ConeGeometry(.15, .42, 3), blanc, 0, 1.0, .235, [1, 1, .35]).rotation.x = Math.PI; add(cap(.035, .22), V(col('bas')), 0, .95, .3); for (const s of [-1, 1]) { const r = add(new T.BoxGeometry(.09, .44, .03), V(new T.Color(col('haut')).multiplyScalar(.7)), s * .14, .97, .28); r.rotation.z = s * -.3; } }
  if (t === 4) { add(new T.BoxGeometry(.38, .34, .06), bs, 0, .8, .29); add(new T.CylinderGeometry(.385, .36, .3, 30), bs, 0, .55, 0, [1, 1, .83]); for (const s of [-1, 1]) { const r = add(cap(.035, .3), bs, s * .17, 1.04, .22); r.rotation.x = -.5; add(ball(.04, 12), V('#ffc83d', {metalness: .8, roughness: .2}), s * .15, .92, .33); } }
  if (t === 5) { for (const s of [-1, 1]) { const r = add(new T.BoxGeometry(.13, .24, .04), ht, s * .13, 1.06, .25); r.rotation.z = s * .5; } add(new T.BoxGeometry(.025, .58, .02), V('#d7dbe2', {metalness: 1, roughness: .2}), 0, .76, .315); }
  if (t === 6) for (const y of [.58, .72, .86, 1]) { const r = .375 - Math.max(0, y - .8) * .27; add(new T.CylinderGeometry(r, r, .055, 36), V('#f5f3ee'), 0, y, 0, [1, 1, .83]); }
  if (robe) add(new T.CylinderGeometry(.35, .37, .07, 32), V('#ffffff'), 0, .84, 0, [1, 1, .95]);
  // tête
  add(cap(.13, .1), sk, 0, 1.24, 0);
  const head = new T.Group(); body.add(head);
  const ha = (geo, m, x, y, z, s) => { const o = mesh(geo, m, x, y, z, s); head.add(o); return o; };
  ha(ball(R, 44), sk, 0, Y, 0, [1, .97, .95]);
  for (const s of [-1, 1]) ha(ball(.13), sk, s * .62, Y - .05, -.02, [.6, 1, .8]);
  ha(ball(.07), sk, 0, Y - .07, .62);
  const joue = new T.MeshBasicMaterial({color: '#ff5a5a', transparent: true, opacity: .2}); for (const s of [-1, 1]) { const j = ha(new T.CircleGeometry(.1, 24), joue, s * .34, Y - .2, .515); j.rotation.y = s * .58; j.castShadow = false; }
  // yeux
  const ey = look.yeux, ir = V(col('iris'), {clearcoat: 1, roughness: .1}), poil = V(OPT.cheveux.c[look.cheveux], {clearcoat: 0, roughness: .8});
  const paupieres = [];
  for (const s of [-1, 1]) {
    const e = new T.Group(); e.position.set(s * .225, Y + .05, .545); e.rotation.y = s * .36; head.add(e); const put = (...a) => { const o = mesh(...a); o.castShadow = false; e.add(o); return o; };
    if (ey === 2 || (ey === 3 && s > 0)) { put(new T.TorusGeometry(.085, .022, 8, 20, Math.PI), noir, 0, -.02, .04); }
    else {
      const k = ey === 5 ? 1.2 : 1; put(ball(.125), blanc, 0, 0, 0, [k * .92, k * 1.08, .42]); put(ball(.083), ir, 0, 0, .035, [1, 1.1, .35]); put(ball(.048, 16), noir, 0, 0, .06, [1, 1.1, .3]); put(ball(.02, 10), blanc, .03, .04, .078);
      if (ey === 4) put(new T.SphereGeometry(.135, 24, 14, 0, Math.PI * 2, 0, 1.45), sk, 0, .005, 0, [1, 1.08, .56]);
      if (ey === 1) for (const i of [-1, 0, 1]) { const c = put(cap(.011, .07), noir, i * .065 + s * .03, .145 - Math.abs(i) * .02, .02); c.rotation.z = -i * .5 - s * .2; }
      paupieres.push(e);
    }
    const b = put(cap(.022, .13), poil, 0, ey === 5 ? .26 : .205, .03); b.rotation.z = Math.PI / 2 + s * (ey === 4 ? 0 : -.14);
  }
  // bouche
  const bo = look.bouche, rouge = V('#b3203a'), lip = V('#8a2b2b'); const arc = (m, r, w, a, x = 0) => { const o = ha(new T.TorusGeometry(r, w, 8, 24, a), m, x, Y - .2, .575); o.rotation.z = Math.PI + (Math.PI - a) / 2; o.castShadow = false; return o; };
  if (bo === 0) arc(lip, .13, .02, 2.4);
  if (bo === 1 || bo === 4) { const o = ha(new T.CircleGeometry(.15, 28, Math.PI, Math.PI), new T.MeshBasicMaterial({color: '#5b1220'}), 0, Y - .22, .605); o.rotation.x = .12; if (bo === 1) ha(new T.BoxGeometry(.24, .045, .02), blanc, 0, Y - .245, .605); else ha(ball(.07), V('#ff6b81'), .02, Y - .36, .6, [1, 1.2, .5]); }
  if (bo === 2) { const o = arc(lip, .12, .02, 1.7, .05); o.rotation.z += .35; }
  if (bo === 3) ha(cap(.018, .12), lip, 0, Y - .29, .575).rotation.z = Math.PI / 2;
  if (bo === 5) { const o = arc(rouge, .11, .038, 2.3); o.scale.set(1, .8, .7); }
  // barbe
  const ba = look.barbe;
  if (ba === 1 || ba === 3) for (const s of [-1, 1]) { const o = ha(cap(.045, .12), poil, s * .085, Y - .155, .61); o.rotation.z = Math.PI / 2 + s * .28; }
  if (ba === 2 || ba === 3) { const o = ha(new T.SphereGeometry(R + (ba === 3 ? .07 : .022), 36, 16, 0, Math.PI, 1.95, 1.2), poil, 0, Y, 0, [1, ba === 3 ? 1.12 : .98, .95]); o.material.side = T.DoubleSide; o.position.z = -.005; }
  if (ba === 4) ha(ball(.11), poil, 0, Y - .47, .47, [.9, 1.2, .7]);
  if ((ba === 2 || ba === 3)) { const s = head.children; }
  coiffer(head, look, V(col('cheveux'), {roughness: .5, clearcoat: .7}));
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
  let blink = 2 + Math.random() * 3, ph = Math.random() * 6;
  g.userData.tick = (time, joie = 0) => {
    body.position.y = joie ? Math.abs(Math.sin(time * 7 + ph)) * .35 : 0;
    body.scale.y = 1 + Math.sin(time * 2.4 + ph) * .012; head.rotation.z = Math.sin(time * 1.1 + ph) * .05; head.rotation.y = Math.sin(time * .7 + ph) * .14;
    bras.forEach((b, i) => { const s = i ? 1 : -1; b.rotation.z = joie ? s * (2.6 + Math.sin(time * 14 + i) * .25) : s * (.42 + Math.sin(time * 1.8 + ph + i) * .06); });
    if (time > blink + .13) blink = time + 2 + Math.random() * 3; const k = time > blink ? .1 : 1; paupieres.forEach(e => { e.scale.y = k; });
  };
  return g;
}

export function dispose(o) { o.traverse(x => { x.geometry?.dispose?.(); [].concat(x.material || []).forEach(m => { m.map?.dispose?.(); m.dispose?.(); }); }); o.removeFromParent(); }

export function lumieres(s) {
  s.add(new T.HemisphereLight('#ffffff', '#9a8a90', 2.2));
  const k = new T.DirectionalLight('#fff1dd', 3); k.position.set(2, 3, 6); s.add(k); const f = new T.DirectionalLight('#ffffff', 1.6); f.position.set(-2.5, 1, 5); s.add(f);
  const r = new T.DirectionalLight('#7fc7ff', 2); r.position.set(-4, 3, -3); s.add(r);
}
let pr = null;
export function portrait(look) {
  if (!pr) { const r = new T.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true}); r.setSize(220, 220); r.toneMapping = T.ACESFilmicToneMapping; const s = new T.Scene(); lumieres(s); const c = new T.PerspectiveCamera(24, 1, .1, 30); c.position.set(.5, 2, 5.1); c.lookAt(0, 1.75, 0); pr = {r, s, c}; }
  const p = makePerso(look); pr.s.add(p); pr.r.render(pr.s, pr.c); const u = pr.r.domElement.toDataURL('image/png'); dispose(p); return u;
}
