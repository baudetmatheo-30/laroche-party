/* Personnages sculptés : visage modelé, vrais yeux avec paupières, cheveux mèche par mèche, vêtements en tissu.
   Même interface que perso.js : un groupe avec userData.tete et userData.tick(temps, joie, marche). */
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {GESTES, HABITUDES, chef} from './gestes.js?v=10';
import {enAplats, encrer} from './fauve.js?v=10';
import {beteJoueur} from './lila.js?v=10';
import {creature} from './betes.js?v=10';
const PI = Math.PI, TAU = PI * 2, {sin, cos, abs, min, max, sqrt, exp} = Math, lis = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mel = (a, b, t) => a + (b - a) * t;
let gr = 1; const al = () => { gr = (gr * 16807) % 2147483647; return (gr - 1) / 2147483646; }, semer = n => { gr = (n * 7919 + 13) % 2147483646 + 1; }, entre = (a, b) => a + (b - a) * al();
const toile = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };

/* ---------- Matières ---------- */
const REL = {};
/* Relief d'un tissu : on dessine une carte de hauteur, on en tire une carte de normales */
function relief(k) {
  if (REL[k]) return REL[k]; const N = 256, H = new Float32Array(N * N), s = gr; semer(k.length * 31 + k.charCodeAt(0));
  const bruit = (g, f) => { const G = Array.from({length: g * g}, al); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N * g, v = y / N * g, i = u | 0, j = v | 0, a = u - i, b = v - j, e = (p, q) => G[(q % g) * g + p % g], A = a * a * (3 - 2 * a), B = b * b * (3 - 2 * b); H[y * N + x] += f * mel(mel(e(i, j), e(i + 1, j), A), mel(e(i, j + 1), e(i + 1, j + 1), A), B); } };
  const tiss = (f, p) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) H[y * N + x] += f * p(x / N * TAU, y / N * TAU); };
  if (k === 'lin') { tiss(.35, (x, y) => max(sin(x * 32) * cos(y * 16), sin(y * 32) * cos(x * 16))); bruit(5, 2.6); bruit(64, .4); }
  if (k === 'jean') { tiss(.5, (x, y) => sin(x * 40 + y * 40)); bruit(6, 2.2); bruit(90, .6); }
  if (k === 'laine') { tiss(1.5, (x, y) => abs(sin(x * 12)) * (.6 + .4 * sin(y * 24 + sin(x * 12) * 2))); bruit(5, 1.6); }
  if (k === 'cuir') { bruit(48, .9); bruit(24, .9); bruit(5, 2.6); }
  if (k === 'peau') { bruit(90, .5); bruit(48, .45); bruit(8, .5); }
  if (k === 'poil') { for (let i = 0; i < 2600; i++) { let x = al() * N, y = al() * N, h = al(); for (let j = 0; j < 22; j++) { H[((y + j | 0) % N) * N + ((x + sin(j * .1 + h * 6) * 2 + N | 0) % N)] += h * 1.6; } } }
  if (k === 'metal') { bruit(30, .25); bruit(7, .5); }
  const c = toile(N, N, g => { const d = g.createImageData(N, N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const q = (a, b) => H[((b + N) % N) * N + (a + N) % N], nx = q(x - 1, y) - q(x + 1, y), ny = q(x, y - 1) - q(x, y + 1), l = sqrt(nx * nx + ny * ny + 1), i = (y * N + x) * 4; d.data.set([(nx / l * .5 + .5) * 255, (-ny / l * .5 + .5) * 255, (1 / l * .5 + .5) * 255, 255], i); } g.putImageData(d, 0, 0); });
  gr = s; const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.userData.garder = 1; return REL[k] = t;
}
const MAT = {lin: [.92, .55, 3], jean: [.88, .5, 3], laine: [.95, .9, 3], cuir: [.42, .5, 3], soie: [.3, .25, 2, 'lin'], poil: [.9, 1, 3], metal: [.28, .18, 2], velours: [.8, .3, 3, 'lin'], brut: [.8, .2, 2, 'lin'], vernis: [.12, .05, 2, 'metal']};
export const matiere = (c, k = 'lin', o = {}) => { const [r, n, rep, src] = MAT[k] || MAT.lin, t = relief(src || k).clone(); t.repeat.set(rep, rep); t.needsUpdate = true; const mat = new T.MeshPhysicalMaterial({color: c, roughness: r, normalMap: t, normalScale: new T.Vector2(n, n), metalness: k === 'metal' ? .92 : 0, ...(k === 'velours' || k === 'laine' ? {sheen: 1, sheenRoughness: .5, sheenColor: new T.Color(c).lerp(new T.Color('#fff'), .4)} : {}), ...(k === 'vernis' ? {clearcoat: 1} : {}), ...o}); mat.userData.k = JSON.stringify([c, k, o]); return mat; };

/* ---------- Formes ---------- */
/* Une gaine : des anneaux [y, rayonX, rayonZ, décalageZ, carré, décalageX] reliés entre eux ; plis = ondulation du tissu */
export function gaine(R, {n = 28, plis = 0, np = 9, bas = 0, ouvert = 0, k = 4} = {}) {
  const L = []; for (let i = 0; i < R.length - 1; i++) { const p = R.map(r => [r[0], r[1], r[2], r[3] || 0, r[4] || 2, r[5] || 0]), a = p[max(0, i - 1)], b = p[i], c = p[i + 1], d = p[min(R.length - 1, i + 2)]; for (let j = 0; j < k; j++) { const t = j / k; L.push(b.map((_, q) => q === 4 ? mel(b[4], c[4], t) : .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); } } { const r = R.at(-1); L.push([r[0], r[1], r[2], r[3] || 0, r[4] || 2, r[5] || 0]); }
  const P = [], U = [], I = [], m = L.length; L.forEach(([y, rx, rz, dz, e, dx], i) => { const v = i / (m - 1); for (let j = 0; j <= n; j++) { const a = j / n * (TAU - ouvert) + ouvert / 2, s = sin(a), c = cos(a), q = 2 / e, pl = 1 + plis * cos(a * np + sin(v * 5) * .6) * (bas ? v * v : sin(v * PI)); P.push(Math.sign(s) * abs(s) ** q * max(0, rx) * pl + dx, y, Math.sign(c) * abs(c) ** q * max(0, rz) * pl + dz); U.push(j / n * 2, v); } });
  for (let i = 0; i < m - 1; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  if (R[0][0] < R.at(-1)[0]) for (let i = 0; i < I.length; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  if (!ouvert) { const N = g.attributes.normal; for (let i = 0; i < m; i++) { const a = i * (n + 1), b = a + n, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } }
  return g;
}
export const sph = (r, n = 14) => new T.SphereGeometry(r, n, Math.round(n * .7)), cyl = (a, b, h, n = 20) => new T.CylinderGeometry(a, b, h, n), cap = (r, l) => new T.CapsuleGeometry(r, l, 3, 9), box = (x, y, z) => new T.BoxGeometry(x, y, z), tor = (r, w, a = TAU) => new T.TorusGeometry(r, w, 6, 22, a), cone = (r, h, n = 14) => new T.ConeGeometry(r, h, n);
export const tube = (P, r, n = 8) => new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p => new T.Vector3(...p))), P.length * 5, r, n);

/* ---------- Tête sculptée (rayon ~ .23, centre à l'origine, regard vers +z) ---------- */
const g2 = (x, y, a, b) => exp(-(x * x) / (a * a) - (y * y) / (b * b));
const OX = .078, OY = .022; /* position des yeux */
function sculpter(v, o) {
  /* v : direction unitaire → point de la peau */
  let {x, y, z} = v; const f = lis(-.1, .45, z), gros = o.gros || 0, fin = o.fin || 0, age = o.age || 0, masc = o.masc ?? .5;
  let px = x * .188, py = y * .25, pz = z * .222; if (z < 0) pz *= 1.05;
  const bas = lis(.1, -.95, y), joue = 1 - bas * (.36 - masc * .1 - gros * .16 + fin * .05); px *= joue; pz *= 1 - bas * .1 * (1 - f); if (y > .2) px *= 1 + .05 * lis(.2, .7, y); py += y < -.55 ? -.012 * masc * f : 0;
  const X = px, Y = py, sX = abs(X); let d = 0;
  d += f * (.014 + masc * .009) * g2(sX - .065, Y - .062, .06, .021); /* arcade */
  d -= f * .029 * g2(sX - OX, Y - OY, .036, .026); /* orbite */
  d -= f * .010 * g2(sX - .03, Y - .03, .016, .03);
  d += f * (.013 + fin * .006) * g2(sX - .105, Y + .035, .038, .028); /* pommette */
  d -= f * (.009 + fin * .012 - gros * .03) * g2(sX - .098, Y + .095, .035, .038); /* creux de joue */
  d += f * gros * .02 * g2(sX - .08, Y + .075, .06, .05);
  const nl = o.nez ?? 1, nt = lis(.065, -.04, Y) * lis(-.085, -.048, Y); d += f * nl * (.052 * nt * exp(-(X * X) / (.0155 + .01 * nt) ** 2) + .012 * g2(X, Y + .046, .024, .018) + .019 * g2(sX - .021, Y + .052, .011, .012)); /* nez, narines */
  d += f * .011 * g2(X, Y + .108, .062, .036); /* bouche */
  const le = o.levres ?? .6, ym = Y + .107; d += f * le * (.012 * g2(sX - .012, ym - .0095, .026, .0075) + .015 * g2(X, ym + .0115, .027, .0095)) - f * .011 * exp(-(ym * ym) / .0032 ** 2) * lis(.052, .035, sX); d -= f * .004 * g2(X, Y + .079, .006, .012);
  d -= f * .006 * g2(X, Y + .145, .035, .009); d += f * (.014 + masc * .009) * g2(X, Y + .182, .04, .028); d += masc * .010 * f * g2(sX - .085, Y + .155, .035, .035); /* menton, mâchoire */
  if (age) { d -= f * age * .006 * g2(sX - .058 - (Y + .07) * -.35, Y + .078, .006, .035); d -= f * age * .0045 * g2(sX - OX, Y + .012, .034, .005); d += age * f * .002 * sin(Y * 420) * lis(.085, .11, Y) * lis(.12, .05, sX); }
  if (o.ouvre) { const b = f * o.ouvre * exp(-(((X) / .036) ** 4) - (((Y + .118) / .036) ** 4)); d -= b * .075; }
  const n = Math.hypot(x * 1.15, y, z); return new T.Vector3(px + d * x * .55 / n, py + d * y * .25 / n, pz + d * max(.3, z) / n);
}
export const peauA = (o, x, y, z) => { const v = new T.Vector3(x, y, z).normalize(); return sculpter(v, o); };
function tete(o) {
  const nx = 66, ny = 66, P = [], U = [], I = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, a0 = (u - .5) * 2, a = Math.sign(a0) * abs(a0) ** 1.35 * PI, t = j / ny * PI, q = new T.Vector3(sin(a) * sin(t), cos(t), cos(a) * sin(t)), p = sculpter(q, o); P.push(p.x, p.y, p.z); U.push(.5 + Math.sign(a0) * .5 * abs(a0) ** 1.35, 1 - j / ny); } /* plus de points devant que derrière */
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
/* La peau est peinte dans l'espace du visage : X, Y en mètres → pixels */
const inv = (X, Y) => { /* direction approchée d'un point du visage */ const y = max(-.98, min(.98, Y / .25)), bas = lis(.1, -.95, y), x = X / (.188 * (1 - bas * .3)), s = sqrt(1 - y * y); return [.5 + Math.asin(max(-1, min(1, x / s))) / TAU, 1 - Math.acos(y) / PI]; };
function teint(o) {
  const W = 1024, H = 1024, c0 = new T.Color(o.peau), hx = (c, k, m = null) => { const q = c.clone(); if (m) q.lerp(new T.Color(m), .35); q.multiplyScalar(k); return '#' + q.getHexString(); };
  const c = toile(W, H, g => {
    g.fillStyle = o.peau; g.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { g.globalAlpha = .05; g.fillStyle = hx(c0, i % 2 ? .82 : 1.12); g.beginPath(); g.arc(al() * W, al() * H, entre(6, 40), 0, 7); g.fill(); } for (let i = 0; i < 5000; i++) { g.globalAlpha = .08; g.fillStyle = i % 2 ? '#000' : '#fff'; g.fillRect(al() * W, al() * H, 1.4, 1.4); } g.globalAlpha = 1;
    const pt = (X, Y) => { const [u, v] = inv(X, Y); return [u * W, (1 - v) * H]; }, ech = W / (TAU * .19), flou = (X, Y, rx, ry, col, a = 1) => { const [x, y] = pt(X, Y); g.save(); g.translate(x, y); g.scale(rx * ech, ry * H / (PI * .25)); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, col); q.addColorStop(1, col.slice(0, 7) + '00'); g.globalAlpha = a; g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); };
    const ro = o.rose || '#d9483b', sang = .16 + (o.couperose || 0) * .35; for (const s of [-1, 1]) { flou(s * .098, -.045, .055, .04, ro, sang); flou(s * OX, OY, .05, .034, o.cernes || hx(c0, .55, '#5a2a30'), o.fatigue ? .5 : .28); flou(s * .18, -.0, .03, .05, ro, .2); } flou(0, -.048, .03, .022, ro, sang + .06); flou(0, .13, .1, .05, hx(c0, 1.15), .25); flou(0, -.185, .05, .03, ro, .1);
    if (o.fard) for (const s of [-1, 1]) { flou(s * OX, OY + .018, .046, .024, o.fard, .85); flou(s * (OX + .02), OY + .018, .03, .02, o.fard, .6); }
    if (o.blush) for (const s of [-1, 1]) flou(s * .1, -.035, .045, .028, o.blush, .5);
    /* lèvres */
    { const L = o.rouge || hx(c0, .78, '#b0303a'), k = o.rouge ? .92 : .5; g.save(); g.globalAlpha = k; g.fillStyle = L; g.beginPath(); const q = [[-.045, -.107], [-.02, -.0955], [-.007, -.0935], [0, -.0965], [.007, -.0935], [.02, -.0955], [.045, -.107], [.024, -.123], [0, -.127], [-.024, -.123]].map(p => pt(...p)); g.moveTo(...q[0]); for (let i = 1; i <= q.length; i++) { const a = q[i % q.length], b = q[(i + 1) % q.length]; g.quadraticCurveTo(...a, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } g.filter = 'blur(1.5px)'; g.fill(); g.restore(); g.strokeStyle = hx(c0, .28, '#401018'); g.lineWidth = 3.4; g.lineCap = 'round'; g.globalAlpha = .85; g.beginPath(); const so = o.sourire ?? .4; [[-.047, -.1065 + so * .007], [-.022, -.1075], [0, -.106], [.022, -.1075], [.047, -.1065 + so * .007]].map(p => pt(...p)).forEach((p, i, A) => { i ? g.quadraticCurveTo(...A[i], ...(A[i + 1] ? [(p[0] + A[i + 1][0]) / 2, (p[1] + A[i + 1][1]) / 2] : p)) : g.moveTo(...p); }); g.stroke(); g.globalAlpha = 1; }
    /* sourcils : des poils, un par un */
    if (o.sourcils !== 0) { const ep = o.sourcils || 1, fa = o.fache || 0; for (const s of [-1, 1]) for (let i = 0; i < 190; i++) { const t = al(), e = (1 - t * .55) * .0085 * ep, X = .036 + t * .078, Y = .061 + sin(t * PI * .75) * .013 - t * .004 + (al() - .5) * e * 1.6 - fa * (1 - t) * .016, p = pt(s * X, Y), q = pt(s * (X + .012), Y + .006 * (1 - t * 1.6)); g.strokeStyle = o.sourcil || o.cheveux || '#3a2417'; g.globalAlpha = .75; g.lineWidth = 1.7; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } }
    if (o.ombre) { const b = o.barbeC || o.cheveux || '#2a1c14'; for (let i = 0; i < 9000; i++) { const X = (al() - .5) * .36, Y = -.06 - al() * .2, m = Y > -.092 ? (abs(X) < .05 && Y < -.066) || abs(X) > .12 : !(abs(X) < .04 && Y > -.128); if (!m) continue; const [x, y] = pt(X, Y); g.globalAlpha = .5 * o.ombre; g.fillStyle = b; g.fillRect(x, y, 1.5, 2.4); } }
    if (o.taches) for (let i = 0; i < 130; i++) { const [x, y] = pt((al() - .5) * .25, -.07 + al() * .1); g.globalAlpha = .4; g.fillStyle = '#9a5a32'; g.beginPath(); g.arc(x, y, entre(1, 2.8), 0, 7); g.fill(); }
    if (o.crasse) for (let i = 0; i < 70 * o.crasse; i++) { const [x, y] = pt((al() - .5) * .5, (al() - .6) * .42); g.globalAlpha = entre(.05, .24); g.fillStyle = ['#3a2c14', '#54461e', '#2a2010', '#5a6a2a'][i % 4]; g.beginPath(); g.ellipse(x, y, entre(6, 48), entre(5, 22), al() * 3, 0, 7); g.fill(); }
    if (o.cicatrice) { const [a, b] = [pt(.045, .09), pt(.11, -.06)]; g.globalAlpha = .8; g.strokeStyle = '#a8433c'; g.lineWidth = 6; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2 + 12, (a[1] + b[1]) / 2, ...b); g.stroke(); g.strokeStyle = '#f0c8b8'; g.lineWidth = 2; g.stroke(); }
    o.peindre?.(g, pt, flou);
  }); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
export const iris = (c, scl = '#f3efe9', fente = 0) => { const t = new T.CanvasTexture(toile(256, 256, g => { g.fillStyle = scl; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 26; i++) { g.strokeStyle = 'rgba(190,60,50,.22)'; g.lineWidth = 1; g.beginPath(); const a = al() * TAU; g.moveTo(128 + cos(a) * 125, 128 + sin(a) * 125); g.lineTo(128 + cos(a + .15) * 78, 128 + sin(a + .15) * 78); g.stroke(); } const b = new T.Color(c), q = g.createRadialGradient(128, 128, 14, 128, 128, 62); q.addColorStop(0, '#' + b.clone().lerp(new T.Color('#fff'), .28).getHexString()); q.addColorStop(.7, c); q.addColorStop(1, '#' + b.clone().multiplyScalar(.25).getHexString()); g.fillStyle = q; g.beginPath(); g.arc(128, 128, 62, 0, 7); g.fill(); for (let i = 0; i < 90; i++) { const a = al() * TAU; g.strokeStyle = i % 2 ? 'rgba(255,255,255,.2)' : 'rgba(0,0,0,.25)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(128 + cos(a) * 24, 128 + sin(a) * 24); g.lineTo(128 + cos(a) * 56, 128 + sin(a) * 56); g.stroke(); } g.fillStyle = '#060406'; g.beginPath(); fente ? g.ellipse(128, 128, 8, 40, 0, 0, 7) : g.arc(128, 128, 25, 0, 7); g.fill(); })); t.colorSpace = T.SRGBColorSpace; return t; };

/* ---------- Cheveux : des mèches qui suivent le crâne ---------- */
/* racines(v) dit si une mèche pousse là ; chemin(v) donne la direction de coiffage */
export function poils({o, n = 420, seg = 7, larg = .016, ep = .007, l = .2, grav = .5, racine, sens, boucle = 0, desordre = .12, colle = .012, fin = 0, graine = 3}) {
  n = Math.round(n * .98); larg *= .94; seg = min(seg, 6); semer(graine); const G = []; let i = 0, essais = 0; const or = new T.Vector3(), t1 = new T.Vector3(), no = new T.Vector3(), bi = new T.Vector3();
  while (i < n && essais++ < n * 14) {
    const y = 1 - 2 * al(), a = al() * TAU, s = sqrt(1 - y * y), v = new T.Vector3(sin(a) * s, y, cos(a) * s), pr = racine(v); if (!pr || al() > pr) continue; i++;
    const P = []; let p = sculpter(v, o), L = (typeof l === 'function' ? l(v) : l) * entre(.8, 1.15), h = colle * entre(.5, 1.5); or.copy(v); p.addScaledVector(v, h * .5); const dir = sens(v).clone(); dir.x += (al() - .5) * desordre * 2; dir.y += (al() - .5) * desordre * 2; dir.z += (al() - .5) * desordre * 2; dir.addScaledVector(v, -dir.dot(v) * .8).normalize(); const ph = al() * TAU;
    for (let j = 0; j <= seg; j++) { P.push(p.clone()); dir.y -= grav * .28; dir.normalize(); if (grav > 1 && p.y < .06) { dir.x *= .45; dir.z *= .45; dir.normalize(); } p = p.clone().addScaledVector(dir, L / seg); if (boucle) { p.x += cos(j * 1.9 + ph) * boucle; p.z += sin(j * 1.9 + ph) * boucle; p.y += sin(j * 1.3 + ph) * boucle * .5; } const q = p.clone(); if (q.y < -.2) { /* sous la mâchoire : on contourne le cou et les épaules */ const r = Math.hypot(q.x, q.z), m = q.y < -.3 ? mel(.13, .31, lis(-.3, -.42, q.y)) : .13; if (r < m && q.z < .06) { p.x *= m / max(.01, r); p.z *= m / max(.01, r); } continue; } q.normalize(); const sol = sculpter(q, o).length() + h * (j === seg ? .4 : 1); if (p.length() < sol) p.setLength(sol); }
    /* ruban épais, effilé au bout */
    const N = 3, V = [], U = [], I = [], NO = []; P.forEach((q, j) => { t1.copy(P[min(seg, j + 1)]).sub(P[max(0, j - 1)]).normalize(); no.copy(q).setY(q.y < -.15 ? 0 : q.y).normalize(); bi.crossVectors(t1, no).normalize(); no.crossVectors(bi, t1).normalize(); const f = j / seg, w = larg * (fin ? 1 - f * .92 : j === seg ? .12 : 1 - f * f * .45) * (j ? 1 : .6), e = ep * (j === seg ? .2 : 1); for (let k = 0; k <= N; k++) { const b = k / N * TAU; V.push(q.x + bi.x * cos(b) * w + no.x * sin(b) * e, q.y + bi.y * cos(b) * w + no.y * sin(b) * e, q.z + bi.z * cos(b) * w + no.z * sin(b) * e); U.push(k / N + ph, f); { const a = cos(b) * .55, c = .9 + sin(b) * .2; NO.push(bi.x * a + no.x * c, bi.y * a + no.y * c + .12, bi.z * a + no.z * c); } } });
    for (let j = 0; j < seg; j++) for (let k = 0; k < N; k++) { const A = j * (N + 1) + k, B = A + N + 1; I.push(A, A + 1, B, B, A + 1, B + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(NO, 3)); const te = mel(.72, 1.22, al()), C = new Float32Array(V.length); for (let k = 0; k < V.length / 3; k++) { const f = Math.floor(k / (N + 1)) / seg, c = te * mel(.62, 1.1, min(1, f * 2)); C.set([c, c, c], k * 3); } g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setIndex(I); G.push(g);
  } const g = mergeGeometries(G); G.forEach(x => x.dispose()); return g; /* chaque mèche prend la lumière du crâne : la chevelure reste douce */
}
let _cil; const strie = () => _cil ||= (() => { const t = new T.CanvasTexture(toile(128, 64, (g, W, H) => { g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${i % 2 ? '255,255,255' : '40,40,40'},.28)`; g.fillRect(al() * W, 0, 1, H); } })); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1, 1); t.userData.garder = 1; return t; })();
export const matPoil = (c, r = .5) => { const m = new T.MeshPhysicalMaterial({color: c, map: strie(), roughness: r + .12, vertexColors: true, side: T.DoubleSide, sheen: .5, sheenRoughness: .4, sheenColor: new T.Color(c).lerp(new T.Color('#fff'), .35)}); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); }; m.customProgramCacheKey = () => 'cheveux'; return m; };
const V3 = (x, y, z) => new T.Vector3(x, y, z), crane = (v, h = .30, t = -.05) => v.y > (v.z > 0 ? mel(t, h, lis(0, .62, v.z)) + lis(.55, .3, abs(v.x)) * .1 * lis(.2, .7, v.z) : mel(t, -.5, lis(0, -.6, v.z)));
export const COUPES = {
  court: o => ({n: 620, larg: .015, ep: .007, l: .085, grav: .12, racine: v => crane(v, .5) ? 1 : 0, sens: v => V3(v.x * .5 + .35, .25 - max(0, -v.z) * 1.2, v.z * .2 + .55 - v.y * .2), desordre: .24, colle: .014}),
  ras: o => ({n: 1100, larg: .006, ep: .004, l: .02, grav: .1, racine: v => crane(v, .52) ? 1 : 0, sens: v => V3(v.x, -.4, .4), desordre: .3, colle: .004, seg: 3}),
  arriere: o => ({n: 560, larg: .016, ep: .007, l: .17, grav: .25, racine: v => crane(v, .5) ? 1 : 0, sens: v => V3(v.x * .55, .25, -1), desordre: .07, colle: .016}),
  raie: o => ({n: 580, larg: .017, ep: .006, l: .14, grav: .55, racine: v => crane(v, .52) ? 1 : 0, sens: v => V3(v.x > -.32 ? 1 : -1, .15, -.15), desordre: .08, colle: .014}),
  long: o => ({n: 820, larg: .0145, ep: .006, l: v => .42 + max(0, v.y) * .2, grav: 1.5, racine: v => crane(v, .5, -.2) ? 1 : 0, sens: v => V3(v.x > .02 ? 1 : -1, v.y > .55 ? .2 : -2.4, -.35), desordre: .07, colle: .018, seg: 10}),
  ondule: o => ({n: 760, larg: .015, ep: .007, l: v => .38 + max(0, v.y) * .2, grav: 1.25, racine: v => crane(v, .5, -.2) ? 1 : 0, sens: v => V3(v.x > .05 ? 1 : -1, v.y > .55 ? .35 : -2, -.3), desordre: .14, colle: .026, boucle: .011, seg: 12}),
  carre: o => ({n: 780, larg: .0145, ep: .006, l: v => .17 + max(0, v.y) * .2, grav: 1.6, racine: v => crane(v, .5, -.1) ? 1 : 0, sens: v => V3(v.x > 0 ? 1 : -1, v.y > .55 ? .25 : -2.4, -.12), desordre: .05, colle: .021, seg: 8}),
  frange: o => ({n: 620, larg: .018, ep: .007, l: v => v.z > .3 && abs(v.x) < .5 ? .085 : .2 + max(0, v.y) * .2, grav: 1.4, racine: v => crane(v, .62, -.15) ? 1 : 0, sens: v => v.z > .25 ? V3(v.x * .3, .1, 1) : V3(v.x, v.y > .55 ? .2 : -2.4, v.z), desordre: .05, colle: .02, seg: 8}),
  boucles: o => ({n: 520, larg: .015, ep: .009, l: .13, grav: .2, racine: v => crane(v, .48, -.1) ? 1 : 0, sens: v => V3(v.x + .2, .3, v.z), desordre: .6, colle: .03, boucle: .02, seg: 9}),
  afro: o => ({n: 1300, larg: .012, ep: .009, l: .13, grav: -.02, racine: v => crane(v, .46, -.25) ? 1 : 0, sens: v => V3(v.x * 3, v.y * 3, v.z * 3), desordre: 1.2, colle: .03, boucle: .022, seg: 7}),
  sale: o => ({n: 330, larg: .011, ep: .006, l: v => .16 + max(0, v.y) * .12, grav: .45, racine: v => crane(v, .52) && (v.y < .72 || al() < .3) ? 1 : 0, sens: v => V3(v.x * 1.1, .1, v.z * .3 - .2), desordre: .4, colle: .012, boucle: .006, seg: 8}),
  couronne: o => ({n: 420, larg: .012, ep: .006, l: .08, grav: .35, racine: v => crane(v, .5) && v.y < .42 && v.z < .38 ? 1 : 0, sens: v => V3(v.x, .1, v.z - .3), desordre: .4, colle: .014}),
  mulet: o => ({n: 620, larg: .016, ep: .007, l: v => v.z < -.25 ? .36 : .08, grav: .4, racine: v => crane(v, .5) ? 1 : 0, sens: v => v.z < -.1 ? V3(v.x * .5, .1, -1) : V3(v.x * .6, .5, .5), desordre: .2, colle: .016, seg: 9}),
  pics: o => ({n: 230, larg: .026, ep: .015, l: .16, grav: -.03, racine: v => crane(v, .5) ? 1 : 0, sens: v => V3(v.x * 3, v.y * 3 + .6, v.z * 2 - .4), desordre: .35, colle: .01, fin: 1, seg: 4}),
  tire: o => ({n: 560, larg: .015, ep: .006, l: .24, grav: -.06, racine: v => crane(v, .5) ? 1 : 0, sens: v => V3(-v.x * .6, .42 - v.y * .5, -1), desordre: .03, colle: .012, seg: 7})
};
const BARBES = {
  courte: {n: 900, larg: .006, ep: .004, l: .03, grav: .4, seg: 3}, pleine: {n: 800, larg: .011, ep: .006, l: .09, grav: .5, seg: 5}, longue: {n: 820, larg: .014, ep: .008, l: .24, grav: .5, seg: 8, boucle: .004}, bouc: {n: 220, larg: .010, ep: .006, l: .1, grav: .5, seg: 5}, moustache: {n: 130, larg: .010, ep: .007, l: .07, grav: .28, seg: 5}, favoris: {n: 360, larg: .011, ep: .007, l: .06, grav: .35, seg: 4}
};
const zoneB = (k, v) => { const p = {x: abs(v.x) * .17, y: v.y * .25}, mou = v.z > .55 && p.y < -.066 && p.y > -.098 && p.x < .05, men = v.z > .2 && p.y < -.128 - (p.x < .04 ? .006 : -.03 * lis(.05, .12, p.x)) && v.y > -.95, jo = v.z > .1 && v.z < .85 && p.x > .085 && p.y < -.035 && v.y > -.85; return k === 'moustache' ? mou : k === 'bouc' ? (v.z > .6 && p.x < .035 && p.y < -.128 && v.y > -.93) || mou : k === 'favoris' ? jo && p.x > .1 : mou || men || jo; };

/* ---------- Le personnage ---------- */
/* Corps de référence : sol = 0, hanches 1.28, épaules 2.02, tête centrée à 2.42, sommet 2.68 */
export const HA = 1.26, EP = 1.99, TE = 2.355;
export function makeHumain(S) {
  if (S.groupe) return bande(S); if (S.bete) return beteJoueur(); if (S.crea) return creature(S);
  const o = {peau: '#e8b592', cheveux: '#3a2417', iris: '#5a7a4a', masc: .5, ...S.o}, g = new T.Group(), body = new T.Group(), tronc = new T.Group(), head = new T.Group(), anim = []; g.add(body); body.add(tronc); semer((S.n || 'x').length * 37 + (S.n || 'x').charCodeAt(2));
  const c = {large: 1, ventre: 0, poitrine: 0, taille: 1, ...S.corps}, lg = c.large, me = (geo, m, x = 0, y = 0, z = 0, s = 1, r = null) => { const q = new T.Mesh(geo, typeof m === 'string' ? matiere(m, 'brut') : m); q.position.set(x, y, z); Array.isArray(s) ? q.scale.set(...s) : q.scale.setScalar(s); if (r) q.rotation.set(...r); q.castShadow = true; return q; };
  const add = (...a) => { const q = me(...a); tronc.add(q); return q; }, ha = (...a) => { const q = me(...a); head.add(q); return q; }, au = (p, ...a) => { const q = me(...a); p.add(q); return q; };
  const pn = relief('peau').clone(); pn.repeat.set(5, 5); pn.needsUpdate = true; const peau = new T.MeshPhysicalMaterial({map: teint(o), roughness: o.luisant ? .34 : .56, normalMap: pn, normalScale: new T.Vector2(.22, .22), sheen: .35, sheenRoughness: .6, sheenColor: new T.Color('#ff9a80'), clearcoat: o.luisant ? .3 : 0, clearcoatRoughness: .4}), sk = new T.MeshPhysicalMaterial({color: o.peau, roughness: .58, normalMap: pn, normalScale: new T.Vector2(.3, .3), sheen: .3, sheenColor: new T.Color('#ff9a80')}), sale = o.crasse ? new T.Color(o.peau).lerp(new T.Color('#5a4a24'), .28) : null; if (sale) sk.color.copy(sale);
  const [hm, hk = 'lin'] = [].concat(S.haut || '#7a8a9a'), [bm, bk = 'jean'] = [].concat(S.bas || '#2c3a52'), [cm, ck = 'cuir'] = [].concat(S.pied || '#2a1c14'), H = matiere(hm, hk), B = matiere(bm, bk), C = matiere(cm, ck), semelle = matiere('#1c1712', 'brut'), or = matiere('#d9a93a', 'metal'), acier = matiere('#b9c2cb', 'metal');
  const assis = S.assis, ab = assis ? -.62 : 0; tronc.position.y = ab;
  /* buste */
  const V = c.ventre, p = c.poitrine, TQ = [[1.15, .222 * lg + V * .05, .16 + V * .05, 0, 2.3], [1.27, .219 * lg + V * .07, .155 + V * .09, V * .03, 2.3], [1.42, .188 * lg * c.taille + V * .09, .138 + V * .16, V * .08, 2.2], [1.56, .192 * lg * c.taille + V * .06, .136 + V * .11, V * .05, 2.2], [1.72, .225 * lg, .15 + p * .035, p * .022, 2.3], [1.86, .252 * lg, .146, 0, 2.35], [1.95, .232 * lg, .122, -.008, 2.1], [2.005, .165 * lg, .1, -.014, 2], [2.04, .105, .088, -.014, 2], [2.068, .084, .08, -.012, 2]];
  const gros = S.muscle || 1, torse = add(gaine(TQ, {n: 56, plis: .012, np: 11, k: 6}), S.torseNu ? sk : H); torse.receiveShadow = true;
  if (p || gros > 1.1) { const a = torse.geometry.attributes.position, m = p ? .062 * p : .022; for (let i = 0; i < a.count; i++) { const X = abs(a.getX(i)), Y = a.getY(i), Z = a.getZ(i); if (Z > 0) a.setZ(i, Z + m * exp(-(((X - .092 * lg) / .075) ** 2) - ((Y - 1.735 - (Y < 1.735 ? -.0 : .02)) / (Y < 1.735 ? .062 : .1)) ** 2)); } torse.geometry.computeVertexNormals(); }
  add(gaine([[1.11, .19 * lg, .135, 0, 2.4], [1.17, .214 * lg + V * .03, .152 + V * .03, 0, 2.3], [1.25, .205 * lg + V * .05, .148 + V * .06, V * .03, 2.3]], {n: 30}), S.jambesNues && !S.robe ? H : B);
  add(gaine([[1.96, .12, .1, -.012], [2.04, .084, .08, -.012], [2.12, .072, .074, -.004], [2.2, .076, .082, .004], [2.28, .084, .09, .01]], {n: 22}), sk);
  /* jambes */
  const legs = [], robe = S.robe, jambe = s => {
    const L = new T.Group(); L.position.set(s * .105 * lg, HA + ab, 0); body.add(L); const G = new T.Group(); G.position.y = -.58; L.add(G); const m = S.jambesNues ? sk : B, e = (S.jambesNues ? .78 : S.ample || 1);
    au(L, gaine([[.07, .085 * e, .105 * e], [-.05, .112 * e, .125 * e], [-.3, .094 * e, .102 * e, .006], [-.5, .074 * e, .08 * e, .004], [-.6, .072 * e, .078 * e]], {n: 20, plis: .02, np: 6}), m); au(G, gaine([[.06, .072 * e, .078 * e], [-.12, .07 * e, .08 * e, -.012], [-.35, .056 * e, .062 * e, -.004], [-.54, .058 * e, .066 * e, 0]], {n: 20, plis: .03, np: 5}), m);
    const bo = S.bottes; if (bo) au(G, gaine([[-.1 - (1 - bo) * .3, .085, .09, -.01], [-.35, .07, .078], [-.56, .068, .082]], {n: 20}), C); const q = gaine([[-.655, .062, .135, .065, 2.6], [-.63, .064, .14, .065, 2.6], [-.585, .058, .12, .045, 2.4], [-.545, .05, .07, .0, 2.2]], {n: 24}); au(G, q, C); au(G, gaine([[-.68, .066, .142, .065, 2.6], [-.65, .066, .142, .065, 2.6]], {n: 24}), semelle); au(G, sph(.06), C, 0, -.612, .135, [.98, .62, 1]); au(G, gaine([[-.68, .01, .01, .065], [-.679, .066, .142, .065, 2.6]], {n: 24}), semelle); L.userData.g = G; legs.push(L); return L;
  };
  if (!assis) { jambe(-1); jambe(1); } else S.jambes?.({g: body, me, au, B, C, sk, ab, gaine, sph, cyl, cap, box, tor});
  if (robe) { const [rm, rk = 'lin', long = 1, large = 1] = [].concat(robe), y = mel(.75, .07, long), R = matiere(rm, rk, {side: T.DoubleSide}), j = add(gaine([[1.5, .195 * lg * c.taille + V * .07, .142 + V * .1, V * .05], [1.32, .222 * lg + V * .08, .17 + V * .1, V * .04], [1.1, .262 * lg * large, .22 * large + V * .06, .01], [mel(1.1, y, .5), .31 * lg * large, .28 * large, .01], [y, .36 * lg * large, .34 * large, .01]], {n: 60, plis: .075, np: 12, bas: 1}), R); j.userData.jupe = 1; anim.push((t, joie, marche, bal) => { j.rotation.x = marche ? bal * .02 : 0; j.scale.x = 1 + (marche ? abs(bal) * .05 : 0); }); }
  /* bras */
  const bras = [-1, 1].map(s => {
    const P = new T.Group(); P.position.set(s * .226 * lg, EP - .085 + ab, -.005); body.add(P); const A = new T.Group(); A.position.y = -.37; const mu = S.manches === 0 || S.manches === .5 || S.torseNu ? sk : H, k = (mu === sk ? .86 : 1.08) * gros;
    au(P, sph(.074 * gros, 18), S.manches === 0 || S.torseNu ? sk : H, 0, 0, 0, [1.02, .98, 1.04]); au(P, gaine([[.02, .072 * k, .076 * k], [-.12, .066 * k, .072 * k, .004], [-.28, .053 * k, .057 * k], [-.39, .05 * k, .054 * k]], {n: 18, plis: .025, np: 5}), mu); if (S.manches === .5) au(P, gaine([[.03, .08 * gros, .084 * gros], [-.1, .083 * gros, .088 * gros], [-.17, .08 * gros, .086 * gros]], {n: 18, plis: .04, np: 5}), H);
    P.add(A); const re = S.retrousse, m2 = re ? sk : mu, k2 = re ? .86 * gros : k; au(A, gaine([[.04, .052 * k2, .056 * k2], [-.08, .053 * k2, .056 * k2, .004], [-.24, .039 * k2, .042 * k2], [-.3, .037 * k2 * (m2 === sk ? .9 : 1.1), .04 * k2 * (m2 === sk ? .9 : 1.1)]], {n: 18, plis: .025, np: 5}), m2); if (re) au(A, tor(.052 * gros, .014), H, 0, -.02, 0, [1, 1.1, 1.4], [PI / 2, 0, 0]);
    const M = new T.Group(); M.position.set(0, -.335, .004); A.add(M); const mg = S.gants ? matiere(...[].concat(S.gants)) : sk; au(M, gaine([[.04, .03, .032], [-.0, .027, .042], [-.05, .022, .048], [-.078, .018, .044]], {n: 16}), mg); for (let i = 0; i < 4; i++) { const l = [.062, .072, .068, .052][i], f = new T.Group(); f.position.set(0, -.07, (1.5 - i) * .0215); f.rotation.x = (i - 1.5) * .05; f.rotation.z = s * -.12; au(f, cap(.0115, l * .55), mg, 0, -l * .35, 0); const f2 = new T.Group(); f2.position.y = -l * .72; f2.rotation.z = s * -.35; au(f2, cap(.0102, l * .45), mg, 0, -l * .28, 0); f.add(f2); M.add(f); } const po = new T.Group(); po.position.set(s * -.008, -.01, .038); po.rotation.set(-.75, 0, s * -.25); au(po, cap(.0135, .045), mg, 0, -.03, 0); M.add(po);
    P.userData = {coude: A, main: M, s}; return P;
  });
  /* tête */
  head.position.y = TE + ab; body.add(head); const ET = S.tete || 1.16; head.scale.setScalar(ET);
  let pau = [], yx = [];
  if (S.animal) S.animal({g, head, ha, au, me, o, sk, poils, matPoil, matiere, sculpter, anim, pau, yx, iris, calotte, S, or});
  else {
    ha(tete(o), peau); const yo = iris(o.iris, o.sclere, o.fente);
    for (const s of [-1, 1]) {
      const pos = sculpter(V3(s * .43, .09, .9).normalize(), o), E = new T.Group(); E.position.set(s * OX, OY, pos.z - .021); head.add(E);
      if (o.borgne !== s) { const b = au(E, new T.SphereGeometry(.0305, 24, 18, PI / 2 - PI, PI, 0, PI), new T.MeshPhysicalMaterial({map: yo, roughness: .06, clearcoat: 1, clearcoatRoughness: .03, emissive: o.lueur || '#000', emissiveMap: o.lueur ? yo : null, emissiveIntensity: o.lueur ? .9 : 0})); b.geometry = new T.CircleGeometry(.0305, 30); { const p = b.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const r = min(1, Math.hypot(p.getX(i), p.getY(i)) / .0305); p.setZ(i, sqrt(max(0, 1 - r * r)) * .0305); } } b.geometry = calotte(.0305); yx.push(b); }
      const ou = o.oeil ?? 1, pm = sk.clone(); pm.color.set(o.fard || new T.Color(o.peau).multiplyScalar(.86)); if (sale && !o.fard) pm.color.copy(sale).multiplyScalar(.8); pm.side = T.DoubleSide;
      const hau = new T.Group(), ba = new T.Group(); E.add(hau, ba); au(hau, new T.SphereGeometry(.0338, 26, 12, 0, TAU, 0, PI / 2), pm); au(ba, new T.SphereGeometry(.0332, 26, 12, 0, TAU, PI / 2, PI / 2), pm);
      const cil = new T.MeshStandardMaterial({color: o.cils ? '#0c0708' : '#2a1a14', roughness: .8}), bo = au(hau, tor(.0338, o.cils ? .0022 : .0013, PI), cil); bo.rotation.x = PI / 2; if (o.cils) for (let i = 0; i < 13; i++) { const a = .25 + i / 12 * (PI - .5); au(hau, cone(.0013, .016 + (s > 0 ? PI - a : a) * .0022, 4), cil, cos(a) * .036, .001, sin(a) * .037, 1, [1.25, 0, 0]).rotation.set(PI / 2 - .5, 0, -(a - PI / 2) * .8); }
      const inc = (o.fache || 0) * .22 * -s; E.rotation.z = inc + s * -(o.amande ?? .06); const r0 = .30 * ou + .02, r1 = .34 * ou; ba.rotation.x = r1; pau.push({hau, r0, r1, f: o.borgne === s}); hau.rotation.x = -r0; if (o.borgne === s) { hau.rotation.x = .3; ba.rotation.x = -.1; }
    }
    for (const s of [-1, 1]) { const q = new T.Group(); q.position.set(s * .172, -.012, -.02); q.rotation.set(-.12, s * .45, s * -.1); head.add(q); const t = o.oreille || 1; au(q, sph(.034, 16), sk, 0, 0, 0, [.34, 1.15 * t, .72 * t]); au(q, tor(.029 * t, .0062, 4.6), sk, s * .007, .003, .002, [1, 1.28, 1], [0, PI / 2, 0]).rotation.set(0, s * PI / 2, .4); au(q, sph(.011, 10), sk, s * .004, -.033 * t, .006); if (o.boucle) au(q, o.boucle === 'anneau' ? tor(.02, .0032) : sph(.008, 10), or, s * .009, o.boucle === 'anneau' ? -.06 : -.044, .008, 1, [0, PI / 2, 0]); }
    if (o.ouvre) { const n = new T.MeshStandardMaterial({color: '#3a0a0c', roughness: .6}), e = matiere(o.dents || '#e8dcc0', 'brut', {roughness: .3}); ha(sph(.04, 18), n, 0, -.118, .138, [.95, .95 * o.ouvre, .5]); for (let i = 0; i < 7; i++) { const a = (i - 3) * .3; if (o.edente && [1, 4, 5].includes(i)) continue; ha(box(.0095, .014, .006), e, sin(a) * .034, -.093, .155 + cos(a) * .026); if (!o.edente || i % 2) ha(box(.009, .011, .006), e, sin(a) * .03, -.145, .15 + cos(a) * .022); } ha(sph(.024, 14), matiere('#c4504e', 'brut', {roughness: .25}), 0, -.14, .165, [1, .4, 1.1]); }
    if (o.barbe) { const b = BARBES[o.barbe]; ha(poils({o, ...b, racine: v => zoneB(o.barbe, v) ? 1 : 0, sens: v => o.barbe === 'moustache' || (v.y > -.4 && v.z > .55 && abs(v.x) < .35) ? V3(v.x > 0 ? 1 : -1, -.45, .15) : V3(v.x * .4, -1, v.z * .5), desordre: .22, colle: .008, graine: 9}), matPoil(o.barbeC || o.cheveux, .65)); }
  }
  if (S.coupe && COUPES[S.coupe]) { ha(poils({o, ...COUPES[S.coupe](o), ...S.coiffe}), matPoil(o.cheveux)); const b = new T.Mesh(tete({...o}), matPoil(o.cheveux, .8)); /* fond sombre sous les mèches, pour ne pas voir le crâne */ b.geometry.setAttribute('color', new T.BufferAttribute(new Float32Array(b.geometry.attributes.position.count * 3).fill(.5), 3)); const P = b.geometry.attributes.position, I = b.geometry.index.array, K = []; const ok = i => { const v = V3(P.getX(i) / .188, P.getY(i) / .25, P.getZ(i) / .222).normalize(), R = COUPES[S.coupe](o).racine; return S.coupe === 'sale' || S.coupe === 'couronne' ? crane(v, .58) && v.y < .4 && v.z < .3 : crane(v, .56, 0); }; for (let i = 0; i < I.length; i += 3) if (ok(I[i]) && ok(I[i + 1]) && ok(I[i + 2])) K.push(I[i], I[i + 1], I[i + 2]); b.geometry.setIndex(K); b.scale.setScalar(1.022); head.add(b); }
  const api = {g, body, tronc, head, bras, legs, add, ha, au, me, matiere, gaine, sph, cyl, cap, box, tor, cone, tube, sk, or, acier, H, B, C, o, c, lg, anim, poils, matPoil, sculpter, peauA: (x, y, z) => sculpter(V3(x, y, z).normalize(), o), tenir(i, f) { const h = new T.Group(); h.position.set(0, -.06, .0); bras[i].userData.main.add(h); f(h, (geo, m, ...r) => au(h, geo, typeof m === 'string' ? matiere(m, 'brut') : m, ...r)); bras[i].userData.tient = 1; return h; }};
  S.f?.(api);
  const taille = S.taille || 1; body.scale.setScalar(taille); g.userData.tete = (TE + ab) * taille; g.userData.zoom = .78; g.userData.humain = 1;
  const geste = chef(S.gestes || (HABITUDES[S.n] || 'regarde').split(' ')); let blink = 1.5 + Math.random() * 3; const ph = Math.random() * 6, pose = S.pose || [];
  const faire = g.userData.corps = (q, k) => { if (q.tete) { head.rotation.x += q.tete[0] * k; head.rotation.y = mel(head.rotation.y, q.tete[1], k); head.rotation.z += q.tete[2] * k; } [q.g, q.d].forEach((P, i) => { const b = bras[i], A = b.userData.coude, s = i ? 1 : -1; if (!P || (b.userData.tient && !S.libre)) return; b.rotation.x = mel(b.rotation.x, P[0], k); b.rotation.z = mel(b.rotation.z, s * P[1], k); A.rotation.x = mel(A.rotation.x, P[2], k); A.rotation.z = mel(A.rotation.z, P[3] || 0, k); }); if (!assis) { body.position.y += (q.y || 0) * k * taille; body.rotation.y += (q.tour || 0) * k; body.rotation.x += (q.pli || 0) * k; tronc.rotation.z += (q.hanche || 0) * k; } };
  g.userData.tick = (t, joie = 0, marche = 0) => {
    const w = t * 8.6 + ph, bal = sin(w), re = sin(t * 1.9 + ph); body.position.y = (assis ? 0 : joie ? abs(sin(t * 6.5 + ph)) * .26 : marche ? abs(cos(w)) * .045 : 0) * taille; body.rotation.x = marche && !assis ? .05 : 0; body.rotation.y = marche ? bal * .06 : 0; tronc.rotation.z = marche ? bal * .018 : re * .004; torse.scale.z = 1 + re * .012;
    head.rotation.set(sin(t * .7 + ph) * .04 + (S.penche || 0), sin(t * .55 + ph) * .18, sin(t * .9 + ph) * .03);
    legs.forEach((l, i) => { const q = i ? 1 : -1; l.rotation.x = marche ? -bal * q * .56 : joie ? -.1 : 0; l.userData.g.rotation.x = marche ? max(0, cos(w) * q) * .9 + .06 : joie ? abs(cos(t * 6.5 + ph)) * .3 : 0; l.rotation.z = marche ? 0 : q * .035; });
    bras.forEach((b, i) => { const q = i ? 1 : -1, P = pose[i], A = b.userData.coude; if (joie && !(b.userData.tient && S.calme)) { b.rotation.set(0, 0, q * (2.55 + sin(t * 11 + i) * .2)); A.rotation.x = -.35; } else if (P) { b.rotation.set(P[0] + (marche ? bal * q * .2 : 0), 0, q * P[1] + re * .01); A.rotation.x = P[2]; A.rotation.z = P[3] || 0; } else { b.rotation.set(marche ? bal * q * .55 : .04, 0, q * (.13 + re * .012)); A.rotation.x = marche ? -.45 : -.16; } });
    const G = geste(t, joie || marche); if (G.w) faire(GESTES[G.nom](t, G.u), G.w);
    if (t > blink + .13) blink = t + 2 + Math.random() * 3.4; const f = t > blink; pau.forEach(q => { if (!q.f) q.hau.rotation.x = f ? .3 : -q.r0; }); const rx = sin(t * .43 + ph) * .13, ry = sin(t * .31 + ph * 2) * .05; yx.forEach(y => y.rotation.set(ry, rx, 0)); anim.forEach(f2 => f2(t, joie, marche, bal, G));
  };
  if (S.toon) enAplats(g); souder(g); if (S.toon) encrer(g); g.updateMatrixWorld(true); const ec = new T.Vector3(); g.traverse(o => { if (!o.isMesh || !o.castShadow) return; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); o.getWorldScale(ec); if (o.geometry.boundingSphere.radius * Math.max(ec.x, ec.y, ec.z) < .085) o.castShadow = false; }); /* les petits détails n'ont pas besoin d'ombre */ return g;
}
/* Un groupe : plusieurs personnages en formation, qui dansent ensemble */
function bande(S) {
  const g = new T.Group(), L = S.groupe.map((q, i) => { const m = makeHumain({...q, n: S.n + i, gestes: []}), [x, z, e] = [[0, .12, .94], [-.52, -.34, .86], [.52, -.34, .86]][i]; m.position.set(x, 0, z); m.scale.setScalar(e); m.userData.x = x; g.add(m); return m; }), geste = chef(S.gestes); g.userData.tete = L[0].userData.tete * .94; g.userData.zoom = 1.05; g.userData.humain = 1; const B = L.map(m => m.userData.corps);
  g.userData.tick = (t, joie = 0, marche = 0) => { L.forEach((m, i) => m.userData.tick(t, joie, marche)); const G = geste(t, joie || marche); if (!G.w) return; const q = GESTES[G.nom](t, G.u); B.forEach(b => b(q, G.w)); };
  return g;
}
/* Tout ce qui ne bouge pas seul est soudé : dix fois moins d'objets à dessiner */
export function souder(g) {
  const M = []; g.traverse(o => { if (o.isMesh) M.push(o); }); const photo = o => [...o.position.toArray(), ...o.quaternion.toArray(), ...o.scale.toArray(), +o.visible, o.material.opacity, o.material.emissiveIntensity || 0, o.geometry.attributes.position.version].map(x => +x.toFixed(5)).join(), vu = new Map(), bouge = new Set();
  for (const [t, j, m] of [[0, 0, 0], [.31, 0, 0], [.83, 1, 0], [1.37, 0, 1], [2.9, 0, 0], [4.45, 0, 1]]) { g.userData.tick(t, j, m); M.forEach(o => { const p = photo(o); if (vu.has(o) && vu.get(o) !== p) bouge.add(o); vu.set(o, p); }); }
  const L = new Map(); M.forEach(o => { if (bouge.has(o) || o.children.length || o.material.transparent || !o.visible) return; let a = o.parent; const k = [a.uuid, o.material.userData.k || o.material.uuid, o.castShadow, Object.keys(o.geometry.attributes).filter(x => x !== 'uv1').sort()].join('|'); (L.get(k) || L.set(k, []).get(k)).push(o); });
  for (const l of L.values()) { if (l.length < 2) continue; const ix = l.every(o => o.geometry.index), G = l.map(o => { o.updateMatrix(); const q = (ix || !o.geometry.index ? o.geometry.clone() : o.geometry.toNonIndexed()).applyMatrix4(o.matrix); q.morphAttributes = {}; return q; }), f = mergeGeometries(G); if (!f) continue; const n = new T.Mesh(f, l[0].material); n.castShadow = l[0].castShadow; n.receiveShadow = l[0].receiveShadow; l[0].parent.add(n); l.forEach((o, i) => { o.removeFromParent(); o.geometry.dispose(); G[i].dispose(); if (i && o.material !== l[0].material) o.material.dispose(); }); }
}
/* Demi-globe avec l'iris bien de face */
export const calotte = r => { const g = new T.SphereGeometry(r, 26, 14, 0, TAU, 0, PI / 2).rotateX(PI / 2), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, .5 + p.getX(i) / r * .5, .5 + p.getY(i) / r * .5); return g; };
