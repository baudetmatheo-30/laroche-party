/* Jouer en ligne, côté hôte : chaque ordre donné à la 3D et chaque changement de texte est répété aux écrans à distance, qui le rejouent chez eux. */
const RACINES = ['codeb', 'ordre', 'mini', 'accueil', 'scene', 'hud'], ICI = new Set(['init', 'chauffer', 'logoPret', 'animateur', 'interne', 'plan', 'pret']);
const E = new Set(); let S3, N = null, noeuds = new Map();
export const distants = () => E.size;
export const ecrans = m => { if (!E.size) return; const s = JSON.stringify(m); E.forEach(c => poster(c, m, s)); };

/* Les images ne voyagent qu'une fois par écran */
const IMG = new Map(), CLE = new Map();
const image = v => { if (!v.startsWith('data:') || v.length < 400) return v; let k = CLE.get(v); if (!k) { k = '§' + CLE.size + '§'; CLE.set(v, k); IMG.set(k, v); } return k; };
function poster(c, m, s = JSON.stringify(m)) {
  try { for (const [k] of s.matchAll(/§\d+§/g)) if (!c.im.has(k) && IMG.has(k)) { c.im.add(k); c.send({t: 'im', k, v: IMG.get(k)}); } c.send(m); } catch (e) {}
}

/* ---------- La 3D ---------- */
const coder = v => {
  if (v === N && N) return {$N: 1}; if (typeof v === 'function' || v === undefined || typeof v === 'symbol') return null; if (!v || typeof v !== 'object') return v;
  if (noeuds.has(v)) return {$n: noeuds.get(v)}; if (Array.isArray(v)) return v.map(coder); if (v.look && v.id) return {id: v.id, nom: v.nom, look: v.look, c: v.c}; /* jamais le rôle ni la question secrète d'un joueur */
  const p = Object.getPrototypeOf(v); return p === Object.prototype || p === null ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, coder(x)])) : null;
};
/* Le journal : de quoi remettre dans l'état du moment un écran qui arrive en cours de route */
const DECORS = ['salon', 'lobby', 'podium', 'film', 'plateauTV', 'villageLG', 'ile'], ETATS = {joueurs: 'j', trous: 'tr', barrieres: 'ba', objetsSol: 'so', flaques: 'fl', ecran: 'ec', vue: 'v', vueTV: 'v', vueLG: 'v', nuitLG: 'nu', loupsLG: 'lo', marquer: 'm', pancarteLG: 'm', compteur: 'co', dePret: 'de'};
let D = {f: 'salon', a: [[]], m: new Map()}; const lieu = {};
function noter(f, a) {
  if (DECORS.includes(f)) { if (f === 'ile' && D.f === 'ile' && D.a[0] === a[0]) return; if (f === 'ile') for (const k in lieu) delete lieu[k]; D = {f, a, m: new Map()}; return; }
  const m = D.m; if (f === 'vue' && typeof a[0] === 'string' && a[0].startsWith('face:')) return m.set('v', ['vue', [a[0].slice(5)]]);
  if (ETATS[f]) { m.delete(ETATS[f]); return m.set(ETATS[f], [f, a]); }
  if (f === 'etats') m.set('e:' + a[0], [f, a]); else if (f === 'tomber') m.set('t:' + a[0], [f, a]); else if (f === 'pupitre') { const {plus, ...o} = a[1] || {}; m.set('p:' + a[0], [f, [a[0], {...m.get('p:' + a[0])?.[1][1], ...o}]]); }
  else if (f === 'marcher') lieu[a[0]] = a[1][a[1].length - 1]; else if (f === 'placer' || f === 'envoler') lieu[a[0]] = a[1];
  else if (f === 'ouvrir') { const b = m.get('ba'); if (b) b[1] = [b[1][0].filter(i => i !== a[0]), ...b[1].slice(1)]; }
  else if (f === 'effacerLG') m.delete('m'); else if (f === 'finDe' || f === 'lancer') m.delete('de'); else if (f === 'rentrer') m.set('r', [f, a]); else if (f === 'sortir') m.delete('r');
}
function journal() {
  const L = [[D.f, D.a]], P = S3.interne().pions, m = [...D.m], vue = m.filter(([k]) => k === 'v');
  m.filter(([k]) => k === 'j').forEach(([, x]) => L.push(x)); if (D.f === 'ile') for (const id in P) { const k = P[id].n || lieu[id]; if (k) L.push(['placer', [id, k, N]]); }
  m.filter(([k]) => k !== 'v' && k !== 'j').forEach(([, x]) => L.push(x)); vue.forEach(([, x]) => L.push(x)); return L.map(([f, a]) => [f, a.map(coder)]);
}
export function brancher(scene) {
  S3 = scene; const A = {};
  for (const [k, f] of Object.entries(scene)) A[k] = typeof f !== 'function' || ICI.has(k) ? f : (...a) => {
    if (k === 'ile') { N = f(...a); noeuds = new Map(Object.entries(N).filter(([, v]) => v && typeof v === 'object').map(([c, v]) => [v, c])); noter(k, a); ecrans({t: 'a', f: k, a: a.map(coder)}); return N; }
    noter(k, a); if (E.size) ecrans({t: 'a', f: k, a: a.map(coder)}); const d = D, r = f(...a); if (k === 'film') r?.then?.(() => { if (D === d) D.f = 'podium'; }); return r;
  };
  return A;
}

/* ---------- Les textes ---------- */
let cles = new WeakMap(), no = 100, obs = null, tm = 0; const salis = new Set(), attrs = new Map(), textes = new Set();
const garde = n => n.nodeType === 1 ? !/^(script|iframe|object|embed)$/i.test(n.tagName) : n.nodeType === 3;
const attr = (k, v) => k === 'src' ? image(v) : v, prive = n => n.parentElement?.closest?.('#qrs') || n.id === 'qrs';
function arbre(n) {
  let i = cles.get(n); if (!i) cles.set(n, i = ++no); if (n.nodeType === 3) return [i, n.data];
  return [i, n.localName, n.namespaceURI.endsWith('svg') ? 1 : 0, Object.fromEntries([...n.attributes].filter(a => !/^on/i.test(a.name)).map(a => [a.name, attr(a.name, a.value)])), n.id === 'qrs' ? [] : [...n.childNodes].filter(garde).map(arbre)];
}
const oublier = n => { cles.delete(n); n.childNodes?.forEach(oublier); };
function lire(L) {
  for (const r of L) {
    if (prive(r.target)) continue;
    if (r.type === 'childList') { r.removedNodes.forEach(n => { if (!n.isConnected) oublier(n); }); salis.add(r.target); }
    else if (r.type === 'attributes') { if (!attrs.has(r.target)) attrs.set(r.target, new Set()); attrs.get(r.target).add(r.attributeName); } else textes.add(r.target);
  }
  if (!tm) tm = setTimeout(vider, 40);
}
function vider() {
  clearTimeout(tm); tm = 0; if (obs) { const L = obs.takeRecords(); if (L.length) { lire(L); clearTimeout(tm); tm = 0; } } const e = [], x = [], t = []; let corps = null;
  for (const n of salis) if (n.isConnected && cles.has(n)) e.push([cles.get(n), [...n.childNodes].filter(garde).map(c => cles.has(c) ? cles.get(c) : arbre(c))]);
  for (const [n, K] of attrs) { if (n === document.body) { corps = n.className; continue; } if (n.isConnected && cles.has(n)) for (const k of K) { const v = n.getAttribute(k); x.push([cles.get(n), k, v == null ? null : attr(k, v)]); } }
  for (const n of textes) if (n.isConnected && cles.has(n)) t.push([cles.get(n), n.data]);
  salis.clear(); attrs.clear(); textes.clear(); if (e.length || x.length || t.length || corps != null) ecrans({t: 'd', e, x, v: t, b: corps});
}
/* La petite carte est dessinée : on l'envoie en image quand elle change */
let carte = ''; const photo = () => { const c = document.querySelector('#mini'); if (!c || c.hidden) return null; return c.toDataURL('image/webp', .85); };
setInterval(() => { if (!E.size) return; const p = photo(); if (p && p !== carte) { carte = p; ecrans({t: 'mini', v: p}); } }, 600);

/* ---------- Les écrans ---------- */
export function accueillir(c, son) {
  if (!obs) { obs = new MutationObserver(lire); const o = {childList: true, subtree: true, attributes: true, characterData: true}; RACINES.forEach((id, i) => { const n = document.getElementById(id); cles.set(n, i + 1); obs.observe(n, o); }); obs.observe(document.body, {attributes: true, attributeFilter: ['class']}); }
  vider(); c.im ||= new Set(); c.vuE = Date.now(); E.add(c); carte = photo() || '';
  poster(c, {t: 'tout', r: RACINES.map(id => [id, arbre(document.getElementById(id))]), b: document.body.className, a: journal(), mini: carte, son});
}
export function congedier(c) { const y = E.delete(c); if (!E.size && obs) { obs.disconnect(); obs = null; cles = new WeakMap(); salis.clear(); attrs.clear(); textes.clear(); } return y; }
export const endormis = () => [...E].filter(c => Date.now() - c.vuE > 35000);
