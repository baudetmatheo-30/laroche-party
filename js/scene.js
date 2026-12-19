/* Studio TV et plateaux en 3D. */
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {preparerEnv, env, pret, Finition} from './rendu.js?v=11';
import {creerStudio, logo3D} from './studio.js?v=11';
import {peupler} from './foule.js?v=11';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {makePerso, dispose, SKINS} from './perso.js?v=11';
import {creerCarte, activer} from './cartes.js?v=11';
import {modele, piece} from './objets.js?v=11';
import {icoURL} from './icones.js?v=11';
import {village} from './village.js?v=11';

const FONT = '"Bricolage Grotesque","Arial Black",sans-serif';
let R, S, C, comp, plateau, studio, pions = {}, anims = new Set(), marques = [], bulbs = [], ambiance, clock = new T.Clock(), joie = new Set(), wall, beams = [], foule;
let fini, ENVS; export const interne = () => ({S, C, cam, R, fini, comp, get mer() { return mer; }, pions});
const cam = {p: new T.Vector3(0, 6, 20), l: new T.Vector3(0, 2, 0), P: new T.Vector3(0, 6, 20), L: new T.Vector3(0, 2, 0), suivi: null, tour: 0, fov: 40};
const wait = ms => new Promise(r => setTimeout(r, ms));
const std = (c, o = {}) => new T.MeshPhysicalMaterial({color: c, roughness: .3, clearcoat: .8, clearcoatRoughness: .15, ...o});

function anim(ms, fn) { const a = {t0: performance.now(), ms, fn}; anims.add(a); return wait(ms).then(() => { if (anims.delete(a)) fn(1); }); }
function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }

export function init(canvas) {
  R = new T.WebGLRenderer({canvas, antialias: true, powerPreference: 'high-performance'});
  R.setPixelRatio(plafond()); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1;
  S = new T.Scene(); S.background = new T.Color('#071a24'); S.fog = new T.Fog('#071a24', 34, 75);
  const pm = new T.PMREMGenerator(R); ENVS = S.environment = pm.fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .75; preparerEnv(R);
  C = new T.PerspectiveCamera(40, 1, .2, 900);
  const rt = new T.WebGLRenderTarget(4, 4, {type: T.HalfFloatType, samples: 4}); rt.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType); comp = new EffectComposer(R, rt); comp.addPass(new RenderPass(S, C)); fini = new Finition(); fini.cam = C; comp.addPass(fini); comp.addPass(new UnrealBloomPass(new T.Vector2(512, 512), .28, .6, 1.1)); comp.addPass(new OutputPass());
  const fit = () => { const w = innerWidth, h = innerHeight; R.setPixelRatio(Math.min(plafond(), rMax)); R.setSize(w, h, false); comp.setPixelRatio(R.getPixelRatio()); comp.setSize(w, h); C.aspect = w / h; C.fov = w < h ? 62 : 40; C.updateProjectionMatrix(); }; addEventListener('resize', fit); fit();
  construireStudio();
  R.setAnimationLoop(boucle);
}

let ST;
function construireStudio() {
  ST = creerStudio(); studio = ST.g; S.add(studio); foule = ST.gr; ambiance = new T.HemisphereLight('#d6dcff', '#2a1638', .55); S.add(ambiance);
}
/* L'écran géant : ambiance (logo, jeu, bon, faux, suspense, musique, nuit) et titre */
export const ecran = (k = 'logo', s = '', t = '') => ST?.titre(k, s, t);
export const pouls = v => ST?.E.pouls(v);
export const rejouerLogo = () => ST?.L3.userData.rejouer();

/* Si la machine peine, on baisse la définition plutôt que la fluidité */
let rT = 0;
/* Netteté : on part de la définition de l'écran, on ne descend que si ça rame vraiment, et on remonte dès que possible */
const plafond = () => Math.min(devicePixelRatio || 1, 2, Math.max(1, Math.sqrt(3.2e6 / (innerWidth * innerHeight || 1))));
let rV = 0, rD = [], rBien = 0, rMax = 9;
const definir = r => { R.setPixelRatio(r); comp.setPixelRatio(r); comp.setSize(innerWidth, innerHeight); R.setSize(innerWidth, innerHeight, false); };
function regler(now) {
  if (document.hidden) { rT = 0; return; } const d = rT ? now - rT : 0; rT = now; if (!d || d > 600) return; rD.push(d); if (rD.length < 60) return; rD.sort((a, b) => a - b); const ms = rD[36], r = R.getPixelRatio(), haut = Math.min(plafond(), rMax); rD = []; /* la durée médiane : un à-coup isolé ne compte pas */
  if (ms > 23) { rBien = 0; if (++rV < 2 && ms < 30) return; rV = 0; if (r > 1.01) { rMax = r * .92; definir(Math.max(1, r * (ms > 34 ? .7 : .84))); } else if (fini.actif) fini.actif = false; else if (ms > 30 && r > .85) definir(.85); return; }
  rV = 0; if (ms < 18.5 && r < haut - .02 && ++rBien >= 5) { rBien = 0; definir(Math.min(haut, r * 1.1)); } else if (ms < 18.5 && r >= haut - .02 && rMax < plafond() && ++rBien >= 12) { rBien = 0; rMax *= 1.15; } /* on retente plus net de temps en temps */
}
const tmp = new T.Object3D(), v1 = new T.Vector3(), v2 = new T.Vector3();
let temps = 0, av0 = performance.now();
function boucle() {
  const now = performance.now(), dt = Math.min(.1, (now - av0) / 1000), t = temps += dt * allure; av0 = now;
  for (const a of anims) { const k = Math.min(1, (now - a.t0) / a.ms); a.fn(k); if (k >= 1) anims.delete(a); }
  for (const id in pions) pions[id].g.userData.tick(t, joie.has(id) ? 1 : 0, pions[id].marche);
  if (mer) { animerEffets(t); animerDe(t); } else animerShow(t);
  if (studio.visible) ST.tick(t, joie.size || TV?.amb > .5 ? 1 : 0);
  plateau?.userData.tourne?.forEach(o => { o.rotation.y = t * (o.userData.v || 1); if (o.userData.y != null) o.position.y = o.userData.y + Math.sin(t * 2 + o.position.x) * .12; });
  if (mer) mer.tick(t); if (vil) vil.tick(t, S, R);
  marques.forEach(m => { m.position.y = m.userData.y + Math.sin(t * 4) * .12; });
  if (cam.suivi && pions[cam.suivi]) {
    const p = pions[cam.suivi]; p.g.getWorldPosition(v1);
    if (mer && p.dir) { const d = p.vd ||= p.dir.clone(); d.lerp(p.dir, 1 - .95 ** (dt * 60)).normalize(); if (cam.chasse) { cam.P.copy(v1).addScaledVector(cam.chasse, 7.4); cam.P.y += 3; cam.L.copy(v1).addScaledVector(cam.chasse, -1.2); cam.L.y += innerWidth > innerHeight ? .5 : -.3; } else if (cam.face) { cam.P.copy(v1).addScaledVector(d, 3.5); cam.P.x -= d.z * 1.5; cam.P.z += d.x * 1.5; cam.P.y += 1.55; cam.L.copy(v1); cam.L.y += 1; } else if (chef?.userData.oeil) { /* face au boss : on recule assez pour le voir en entier */ cam.P.copy(chef.userData.oeil); cam.L.copy(chef.userData.b); cam.L.y += chef.userData.h * .24; } else { cam.P.copy(v1).addScaledVector(d, -6.2); cam.P.y += 3.5; cam.L.copy(v1).addScaledVector(d, 3.4); cam.L.y += .9; } cam.P.y = Math.max(cam.P.y, mer.hauteur(cam.P.x, cam.P.z) + 2.5); if (mer.mur && !(chef && !cam.face && !cam.chasse)) eviter(v1); }
    else { cam.P.set(v1.x * .82, v1.y + 7.6, v1.z + 9.6); cam.L.copy(v1).add(v2.set(0, .5, -.6)); }
  } else if (cam.orbite) { const a = t * .05 + cam.orbite; cam.P.set(Math.cos(a) * 84, 42, Math.sin(a) * 84); }
  else if (cam.tour) { cam.P.x = Math.sin(t * .16) * cam.tour + (cam.dx || 0); }
  if (cam.coupe || (mer && cam.p.distanceTo(cam.P) > 26)) { cam.coupe = 0; cam.p.copy(cam.P); cam.l.copy(cam.L); }
  if (cam.film) cam.film(now); else cam.p.lerp(cam.P, 1 - (cam.chasse ? .8 : .94) ** (dt * 60)); if (!cam.film) cam.l.lerp(cam.L, 1 - (cam.chasse ? .8 : .925) ** (dt * 60)); if (!cam.film && innerWidth > innerHeight && Math.abs(C.fov - cam.fov) > .05) { C.fov += (cam.fov - C.fov) * (1 - .92 ** (dt * 60)); C.updateProjectionMatrix(); } C.position.copy(cam.p); if (secousse > .004) { C.position.x += (Math.random() - .5) * secousse; C.position.y += (Math.random() - .5) * secousse; secousse *= .92; } C.lookAt(cam.l); if (mer?.degager && cam.suivi && pions[cam.suivi]) mer.degager(cam.p, chef?.userData.b || pions[cam.suivi].g.getWorldPosition(v1), dt);
  if (mer) mer.lumieres?.(cam.suivi ? v1 : cam.L); if (mer) mer.ombre(cam.orbite ? v2.set(0, 4, 0) : cam.suivi ? v1 : v2.set(0, 2, 36), cam.orbite ? 64 : cam.suivi ? 24 : 34);
  regler(now);
  R.shadowMap.autoUpdate = false; if (!plateau || (boucle.n = (boucle.n | 0) + 1) % 2) R.shadowMap.needsUpdate = true; const net = DES?.vol && !cam.film ? 3 : .2; if (C.near !== net) { C.near = net; C.updateProjectionMatrix(); } comp.render();
  if (DES) { C.near = .2; C.updateProjectionMatrix(); R.autoClear = false; R.shadowMap.needsUpdate = true; R.clearDepth(); R.render(SD, C); R.autoClear = true; C.near = net; C.updateProjectionMatrix(); }
  if ((boucle.n2 = (boucle.n2 | 0) + 1) % 30 === 0) garderProg(); /* on garde les matières déjà calculées : sinon, une saccade à chaque lancer */
}
const garderProg = () => R.info.programs?.forEach(p => { if (!p.garde) { p.garde = 1; p.usedTimes++; } });
/* Tout ce qui servira plus tard est préparé derrière le rideau */
export async function chauffer() { try { const g = new T.Group(); [{max: 6}, {max: 6, truque: 1}, {max: 10, c: '#d99a00'}, {max: 4, c: '#2f8fff'}].forEach(o => g.add(fabriquer(o).g)); g.add(fairePiste(2), sprTxt('6', '#ffffff')); couche().add(g); R.shadowMap.needsUpdate = true; R.autoClear = false; R.render(SD, C); R.autoClear = true; garderProg(); jeter(g); const av = R.getRenderTarget(); R.setRenderTarget(comp.renderTarget1); const pr = R.compileAsync(S, C); R.setRenderTarget(av); await pr; garderProg(); } catch (e) {} }

/* La caméra se rapproche plutôt que de passer derrière un mur */
function eviter(a) { for (let i = 1; i <= 14; i++) { const q = i / 14, x = a.x + (cam.P.x - a.x) * q, z = a.z + (cam.P.z - a.z) * q; if (mer.mur(x, z)) { const k = Math.max(.3, (i - 1.6) / 14); cam.P.x = a.x + (cam.P.x - a.x) * k; cam.P.z = a.z + (cam.P.z - a.z) * k; cam.P.y = Math.max(cam.P.y - 1.2 * (1 - k), a.y + 1.7); return; } } }
/* ---------- Plateaux ---------- */
function vider() { if (FILM) finFilm(); if (chef) { dispose(chef); chef = null; } if (mer) mer.g.visible = false; mer = null; if (vil) finVillage(); Object.keys(pions).forEach(id => etats(id)); ambiance.visible = studio.visible = true; S.background = new T.Color('#071a24'); S.fog = new T.Fog('#071a24', 34, 75); S.environment = ENVS; S.environmentIntensity = .75; R.toneMappingExposure = 1; TV = null; if (plateau) { Object.values(pions).forEach(p => S.add(p.g)); dispose(plateau); } plateau = new T.Group(); plateau.userData.tourne = []; S.add(plateau); marquer([]); }
const label = (txt, c = '#fff', bg = null) => tex(512, 256, (g, w, h) => { g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 150; g.font = `800 ${s}px ${FONT}`; while (g.measureText(txt).width > w - 40) { s -= 6; g.font = `800 ${s}px ${FONT}`; } if (bg) { g.lineWidth = 26; g.lineJoin = 'round'; g.strokeStyle = bg; g.strokeText(txt, w / 2, h / 2); } g.fillStyle = c; g.fillText(txt, w / 2, h / 2); });
function poserTexte(txt, x, y, z, w, rot = 0, c = '#fff') { const m = new T.Mesh(new T.PlaneGeometry(w, w / 2), new T.MeshBasicMaterial({map: label(txt, c), transparent: true, depthWrite: false})); m.rotation.set(-Math.PI / 2, 0, rot); m.position.set(x, y, z); plateau.add(m); return m; }

/* La grande île est construite une seule fois puis réutilisée (salon et jeu de plateau). */
let mer = null, N0 = null;
function nature(k = 'ile') { mer = creerCarte(k); activer(mer); if (!mer.g.parent) S.add(mer.g); mer.g.visible = true; studio.visible = false; ambiance.visible = false; S.background = null; S.fog = new T.Fog(...(mer.fog || ['#8fc0dc', 90, 420])); { const [n, f] = mer.env, W = mer; S.environmentIntensity = f; env(n, t => { if (mer === W) S.environment = t; }); R.toneMappingExposure = mer.img.expo || 1; const u = fini.c.uniforms; u.uSat.value = mer.img.sat || 1.12; u.uCon.value = mer.img.con || 1.05; u.uTe.value.set(mer.img.teinte || '#fff'); } N0 = mer.N; }
export function ile(k = 'ile') { if (plateau?.userData.type !== 'ile' || mer?.k !== k) { vider(); nature(k); plateau.userData.type = 'ile'; } return mer.N; }
export {pret};
export const plan = () => mer.plan;
/* Emprunter un passage secret : le sol s'ouvre, on disparaît, on ressort plus loin */
export async function raccourci(id, {i, j}, N) {
  const p = pions[id], key = 'c' + j; if (!p) return; vue(id); const a = p.g.position.clone(), b = N[key].p, trou = v => { const t = new T.Mesh(new T.CircleGeometry(.95, 40), new T.MeshBasicMaterial({color: '#050409'})), r = new T.Mesh(new T.TorusGeometry(.95, .07, 10, 44), new T.MeshStandardMaterial({color: '#8f5bff', emissive: '#7a3ff0', emissiveIntensity: 2})), g = new T.Group(); g.add(t, r); g.rotation.x = -PIx / 2; g.position.copy(v); g.position.y += .07; g.scale.setScalar(.01); S.add(g); return g; };
  const t1 = trou(a); secousse = .3; await anim(450, q => { t1.scale.setScalar(Math.max(.01, q)); p.g.position.y = a.y + Math.sin(q * PIx) * .5; }); eclats(a, {c: ['#8f5bff', '#ffd23d', '#ffffff'], n: 40, v: 3, haut: 3}); await anim(750, q => { p.g.position.y = a.y - q * q * 2.8; p.g.rotation.y += .3; p.g.scale.setScalar(ech(p) * (1 - q * .7)); }); p.g.visible = false; jeter(t1); await wait(300);
  p.g.position.copy(b); p.dir = N[key].dir.clone(); cam.coupe = 1; const t2 = trou(b); await anim(500, q => t2.scale.setScalar(Math.max(.01, q))); p.g.visible = true; p.g.scale.setScalar(ech(p)); eclats(b, {c: ['#8f5bff', '#ffd23d', '#ffffff'], n: 50, v: 3.4, haut: 3.6}); await anim(800, q => { p.g.position.set(b.x, b.y - 2 * (1 - q) + Math.sin(q * PIx) * 2.4, b.z); p.g.rotation.y += .2 * (1 - q); }); await anim(250, q => t2.scale.setScalar(Math.max(.01, 1 - q))); jeter(t2);
  placer(id, key, N);
}
/* Un événement à l'écran : l'objet arrive, et le joueur part avec, devant ou dans le sol */
let happ = null, cri = 'AAAAAAAH !'; export const crier = t => { cri = t; };
export async function happening(id, key, N, mode, nom) {
  const p = pions[id], c = N[key], a = p.g.position.clone(), d = (p.dir || c.dir).clone(), o = modele(nom, mer.k), gros = {tram: .55, metro: .55, lila: .8, yeti: .8, avalanche: .9, dragon: .9, taxi: .75, lave: .8, 'p:Jean-Mi': .9}[nom] || (nom.startsWith('p:PNJ') ? .68 : nom.startsWith('p:') ? .85 : .95), ec0 = ech(p); S.add(o); o.scale.setScalar(gros); if (nom === 'lila' && mer.lila) mer.lila.visible = false; if (nom === 'lila') o.userData.barrit = 1; if (nom === 'p:Jean-Mi') { if (mer.jeanmi) mer.jeanmi.visible = false; const c = new T.Sprite(new T.SpriteMaterial({map: label(cri, '#fff36b', '#7a1208'), depthTest: false, toneMapped: false, transparent: true})); c.renderOrder = 20; o.add(c); const k0 = o.userData.tick; o.userData.tick = (a, b) => { k0(a, b); const e = 1 + Math.sin(a * 26) * .09; c.scale.set(3.4 * e, 1.7 * e, 1); c.position.set(Math.sin(a * 31) * .09, 3.55, 0); }; }
  const t = () => clock.getElapsedTime(), cote = new T.Vector3(-d.z, 0, d.x), b = c.p.clone(), tete = h => o.rotation.set(0, Math.atan2(h.x, h.z), 0), arc = 2.6 + a.distanceTo(b) * .24; vue(id); happ = id;
  /* l'entrée de star : les basses font trembler tout le plateau */
  if (nom.startsWith('p:Sarah')) (async () => { for (let i = 0; i < 9 && o.parent; i++) { secousse = Math.max(secousse, .42); eclats(o.position.clone(), {c: ['#ff2f92', '#d4ff12', '#ffffff'], n: 18, v: 3.2, haut: 1.2}); await new Promise(r => setTimeout(r, 430)); } })();
  try {
    if (mode === 'trou') {
      o.position.copy(a); o.scale.setScalar(.01); await anim(500, q => { o.scale.setScalar(gros * Math.max(.01, q)); o.userData.tick(t(), 0); }); await anim(1300, q => { p.g.position.y = a.y - q * q * 2.4; p.g.rotation.y += .12; p.g.position.x = a.x + Math.sin(q * 26) * .08; }); await anim(250, q => { o.scale.setScalar(gros * Math.max(.01, 1 - q)); });
      placer(id, key, N); cam.coupe = 1; const y = p.g.position.y; await anim(900, q => { p.g.position.y = y + (1 - q * q) * 9; p.g.rotation.x = (1 - q) * 6; }); p.g.rotation.x = 0; return;
    }
    if (mode === 'poursuite') {
      const L = 1.15, fuite = b.clone().sub(a).setY(0); if (fuite.lengthSq() < .1) fuite.copy(d).negate(); fuite.normalize(); cam.chasse = fuite.clone(); cam.coupe = 1; const s = a.clone().addScaledVector(fuite, -9); s.y = Math.max(a.y, mer.hauteur(s.x, s.z)); tete(fuite); const ec = nom.startsWith('p:') && !nom.startsWith('p:PNJ') ? new T.Vector3(-fuite.z, 0, fuite.x).multiplyScalar(1.15) : new T.Vector3(); await anim(1100, q => { o.position.lerpVectors(s, a, q * .86).add(ec); o.position.y += Math.abs(Math.sin(q * 12)) * .12; if (['lave', 'avalanche', 'tonneau', 'comte', 'noixcoco'].includes(nom)) o.rotation.x = q * 9; o.userData.tick(t(), 1.4); });
      p.marche = 1.6; const A = Math.atan2(fuite.x, fuite.z); await anim(1700, q => { p.g.position.lerpVectors(a, b, q); p.g.position.y += Math.abs(Math.sin(q * PIx * 7)) * .55; p.g.rotation.y = A; o.position.copy(p.g.position).addScaledVector(fuite, -1.9 - q * L + (ec.x || ec.z ? .7 : 0)).add(ec); o.position.y = Math.max(mer.hauteur(o.position.x, o.position.z), p.g.position.y - .6); o.userData.tick(t(), 1.6); }); p.marche = 0; placer(id, key, N); await anim(600, q => { o.position.addScaledVector(fuite, -.12); o.scale.setScalar(gros * Math.max(.01, 1 - q)); }); return;
    }
    if (mode === 'porte') {
      const s = a.clone().addScaledVector(d, -11).addScaledVector(cote, 2.5); s.y = a.y + .4; const h = a.clone().sub(s); tete(h); await anim(1150, q => { o.position.lerpVectors(s, a, 1 - (1 - q) ** 2); o.userData.tick(t(), 1.4); });
      const v = b.clone().sub(a).setY(0).normalize(), bx = new T.Box3().setFromObject(o), dos = nom === 'liane' || nom === 'telesiege' || nom === 'lustre' || nom === 'lanterne' || nom === 'grue' || nom === 'aigle' || nom === 'perroquet' || nom === 'pigeon' || nom === 'chauvesouris' ? -.2 : Math.min(nom === 'lila' ? 3.1 : 2.4, (bx.max.y - o.position.y) * .8); if (dos < 0) { o.position.y += 1.1; if (['aigle', 'perroquet', 'pigeon', 'chauvesouris', 'grue'].includes(nom)) o.scale.setScalar(2.4); }
      tete(v); joie.add(id); await anim(1900, q => { const e = q * q * (3 - 2 * q), y = Math.sin(e * PIx) * arc; p.g.position.lerpVectors(a, b, e); p.g.position.y += y + Math.max(0, dos) * Math.min(1, q * 8) * Math.min(1, (1 - q) * 8); p.g.rotation.y = o.rotation.y; o.position.lerpVectors(a, b, e); o.position.y += y + (dos < 0 ? 1.15 : 0); o.userData.tick(t(), 1.5); }); joie.delete(id);
      placer(id, key, N); await anim(900, q => { o.position.addScaledVector(v, .16); o.position.y += dos < 0 ? .12 : .02; o.scale.setScalar(o.scale.x * .965); o.userData.tick(t(), 1.5); }); return;
    }
    /* Ça tombe du ciel : le joueur finit plat comme une crêpe, puis se regonfle */
    if (mode === 'ecrase') {
      const h = a.y + 13; o.position.set(a.x, h, a.z); tete(d); const om = new T.Mesh(new T.CircleGeometry(1, 32), new T.MeshBasicMaterial({color: '#000', transparent: true, opacity: 0, depthWrite: false})); om.rotation.x = -PIx / 2; om.position.copy(a); om.position.y += .06; S.add(om);
      await anim(1300, q => { om.material.opacity = q * .5; om.scale.setScalar(.3 + q * 1.5); p.g.rotation.z = Math.sin(q * 40) * .05; }); await anim(330, q => { o.position.y = h + (a.y - h) * q * q; o.userData.tick(t(), 1); }); secousse = .7; eclats(a, {c: ['#e9dfc8', '#ffffff', '#b9a98a'], n: 46, v: 4.6, haut: 3}); p.g.scale.set(ec0 * 1.7, ec0 * .1, ec0 * 1.7); await wait(650);
      await anim(700, q => { o.position.y = a.y + Math.sin(q * PIx / 2) * 9; o.position.addScaledVector(d, .16); o.userData.tick(t(), 1.5); }); jeter(om); await wait(250); await anim(900, q => { const k = 1 + Math.sin(q * PIx * 4) * (1 - q) * .45; p.g.scale.set(ec0 * (1.7 - .7 * q), ec0 * Math.max(.1, q * k), ec0 * (1.7 - .7 * q)); }); p.g.scale.setScalar(ec0);
      if (b.distanceTo(a) > .3) await anim(1000, q => { p.g.position.lerpVectors(a, b, q); p.g.position.y += Math.abs(Math.sin(q * PIx * 3)) * .9; }); placer(id, key, N); return;
    }
    /* Propulsé hors de l'écran, on le retrouve là où il retombe */
    if (mode === 'catapulte') {
      const c0 = a.clone().addScaledVector(d, -1.5); o.position.copy(c0); tete(d); await anim(600, q => { o.scale.setScalar(gros * Math.max(.01, q)); o.userData.tick(t(), 0); }); await anim(700, q => { p.g.scale.set(ec0 * (1 + q * .3), ec0 * (1 - q * .45), ec0 * (1 + q * .3)); o.position.y = c0.y - q * .1; p.g.rotation.z = Math.sin(q * 50) * .04; }); secousse = .5; eclats(a, {c: ['#ffd23d', '#ff8a1f', '#ffffff'], n: 50, v: 3.4, haut: 5});
      await anim(650, q => { p.g.scale.set(ec0 * .85, ec0 * 1.3, ec0 * .85); p.g.position.copy(a).addScaledVector(d, q * 5); p.g.position.y = a.y + q * 15; p.g.rotation.x = q * 9; }); jeter(o); placer(id, key, N); const y = p.g.position.y; cam.coupe = 1; p.g.visible = false; await wait(550); p.g.visible = true; await anim(620, q => { p.g.position.y = y + (1 - q * q) * 13; p.g.rotation.x = (1 - q) * 8; }); p.g.rotation.x = 0; secousse = .5; eclats(b, {c: ['#e9dfc8', '#ffffff'], n: 40, v: 4.2, haut: 2.6}); await anim(450, q => { const k = Math.sin(q * PIx); p.g.scale.set(ec0 * (1 + k * .4), ec0 * (1 - k * .5), ec0 * (1 + k * .4)); }); return;
    }
    /* L'objet tourne de plus en plus vite autour du joueur et l'emporte */
    if (mode === 'tornade') {
      let w = 0; const y0 = p.g.rotation.y; await anim(2300, q => { w += .05 + q * .22; const r = 2.6 - q * 1.5; o.position.set(a.x + Math.cos(w) * r, a.y + .2 + q * 1.3, a.z + Math.sin(w) * r); o.rotation.y = -w; p.g.rotation.y = y0 + w * 1.2; p.g.position.y = a.y + q * q * 1.6; o.userData.tick(t(), 1.5); if (Math.random() < .1) eclats(p.g.position, {c: ['#ffffff', '#cfe9ff'], n: 8, v: 2, haut: 2}); });
      await anim(1500, q => { const e = q * q * (3 - 2 * q); w += .27; p.g.position.lerpVectors(a, b, e); p.g.position.y += 1.6 * (1 - q) + Math.sin(q * PIx) * 1.6; p.g.rotation.y = y0 + w * 1.2; o.position.copy(p.g.position); o.position.x += Math.cos(w) * 1.1; o.position.z += Math.sin(w) * 1.1; o.rotation.y = -w; o.userData.tick(t(), 1.5); }); placer(id, key, N); await anim(1100, q => { p.g.rotation.z = Math.sin(q * 16) * .25 * (1 - q); o.position.y += .12; o.scale.setScalar(gros * Math.max(.01, 1 - q)); }); return;
    }
    /* Petite chorégraphie à deux, puis on repart en sautillant */
    if (mode === 'danse') { /* Lila prend toute la piste */
      const l = nom === 'lila' ? a.clone().addScaledVector(cote, .9).addScaledVector(d, -3.9) : a.clone().addScaledVector(cote, 1.5), s = l.clone().addScaledVector(d, nom === 'lila' ? -7 : 8); tete(nom === 'lila' ? d : d.clone().negate()); await anim(1100, q => { o.position.lerpVectors(s, l, q); o.userData.tick(t(), 1.3); }); vue('face:' + id); joie.add(id); const y0 = p.g.rotation.y; let z = 0;
      await anim(2900, q => { const w = q * 24; o.position.copy(l); o.position.y += Math.abs(Math.sin(w)) * .55; o.rotation.y = Math.sin(w / 2) * 1.1 + Math.atan2(d.x, d.z); p.g.position.copy(a).addScaledVector(cote, Math.sin(w / 2) * .3); p.g.rotation.y = y0 + Math.sin(w / 2) * .9; o.userData.tick(t(), 1); if (q > z) { z += .12; eclats(a.clone().setY(a.y + 2.2), {c: ['#ff2fa0', '#ffd23d', '#19c8ff', '#8f5bff'], n: 16, v: 3, haut: 2.4}); } }); joie.delete(id); vue(id);
      if (b.distanceTo(a) > .3) { p.marche = 1.4; await anim(1300, q => { p.g.position.lerpVectors(a, b, q); p.g.position.y += Math.abs(Math.sin(q * PIx * 4)) * .7; o.scale.setScalar(gros * Math.max(.01, 1 - q * 1.6)); }); } else await anim(500, q => o.scale.setScalar(gros * Math.max(.01, 1 - q))); placer(id, key, N); return;
    }
    /* Une bulle soulève le joueur, l'objet la perce à l'arrivée */
    if (mode === 'bulle') {
      const bu = new T.Mesh(new T.SphereGeometry(1.25, 28, 20), new T.MeshPhysicalMaterial({color: '#bff0ff', transparent: true, opacity: .3, roughness: .03, clearcoat: 1, depthWrite: false, emissive: '#6fd6ff', emissiveIntensity: .4})); S.add(bu); o.visible = false; await anim(700, q => { bu.position.copy(a); bu.position.y += .95; bu.scale.setScalar(Math.max(.01, q)); });
      await anim(2600, q => { const e = q * q * (3 - 2 * q); p.g.position.lerpVectors(a, b, e); p.g.position.y += Math.sin(e * PIx) * 4.2 + (q > .95 ? 0 : 1.1 * Math.min(1, q * 6)); p.g.position.addScaledVector(cote, Math.sin(q * 11) * .5); p.g.rotation.z = Math.sin(q * 7) * .5; bu.position.copy(p.g.position); bu.position.y += .95; bu.scale.set(1 + Math.sin(q * 20) * .05, 1 - Math.sin(q * 20) * .05, 1); }); o.visible = true; const f0 = p.g.position.clone(); await anim(420, q => { o.position.copy(f0).addScaledVector(d, 5 * (1 - q)); o.position.y = f0.y + .4; }); eclats(bu.position, {c: ['#bff0ff', '#ffffff'], n: 40, v: 3.4}); jeter(bu); placer(id, key, N); const y = p.g.position.y; await anim(420, q => { p.g.position.y = y + (1 - q * q) * 1.1; p.g.rotation.z = 0; o.scale.setScalar(gros * Math.max(.01, 1 - q)); }); secousse = .2; return;
    }
    /* De grands bonds, comme sur un trampoline : l'objet rebondit avec lui */
    if (mode === 'rebond') {
      o.position.copy(a).addScaledVector(cote, 2.2); tete(cote.clone().negate()); await anim(500, q => { o.scale.setScalar(gros * Math.max(.01, q)); o.userData.tick(t(), 1); }); await anim(380, q => { p.g.scale.set(ec0 * (1 + q * .35), ec0 * (1 - q * .5), ec0 * (1 + q * .35)); }); const n = Math.max(3, Math.min(6, Math.round(a.distanceTo(b) / 2.6))); let der = -1; joie.add(id); tete(b.clone().sub(a).lengthSq() > .1 ? b.clone().sub(a) : d);
      await anim(560 * n, q => { const w = q * n, k = w % 1, h = Math.sin(k * PIx), v = k < .14 || k > .9 ? .72 : 1.12; if ((w | 0) !== der) { der = w | 0; secousse = .16; eclats(p.g.position.clone(), {c: ['#ffd23d', '#ff5fa2', '#ffffff'], n: 14, v: 2.6, haut: 1.6}); } p.g.position.lerpVectors(a, b, q); p.g.position.y += h * 3.4; p.g.scale.set(ec0 * (2 - v), ec0 * v, ec0 * (2 - v)); p.g.rotation.x = w < n - 1 ? k * PIx * 2 : 0; o.position.lerpVectors(a, b, q).addScaledVector(cote, 2.2); o.position.y = Math.max(o.position.y, mer.hauteur(o.position.x, o.position.z)) + Math.abs(Math.sin((k + .5) * PIx)) * 2; o.userData.tick(t(), 1.6); }); joie.delete(id); placer(id, key, N); await anim(500, q => o.scale.setScalar(gros * Math.max(.01, 1 - q))); return;
    }
    /* Sur les fesses, en tournant comme une toupie */
    if (mode === 'glisse') {
      const s = a.clone().addScaledVector(d, -7); tete(d); await anim(650, q => { o.position.lerpVectors(s, a, q * .82); o.userData.tick(t(), 1.6); }); secousse = .3; eclats(a, {c: ['#ffffff', '#ffe08a'], n: 26, v: 3, haut: 2}); const y0 = p.g.rotation.y;
      await anim(1900, q => { const e = 1 - (1 - q) ** 2.2; p.g.position.lerpVectors(a, b, e); p.g.position.y += .22 + Math.abs(Math.sin(q * 34)) * .07 * (1 - q); p.g.rotation.x = -1.25 * Math.min(1, q * 9) * Math.min(1, (1 - q) * 7); p.g.rotation.y = y0 + e * PIx * 8; if (Math.random() < .35) eclats(p.g.position.clone(), {c: ['#ffffff', '#d9c9a0'], n: 5, v: 1.8, haut: 1}); o.userData.tick(t(), .6); }); p.g.rotation.x = 0; placer(id, key, N); await anim(700, q => { p.g.rotation.z = Math.sin(q * 20) * .22 * (1 - q); o.scale.setScalar(gros * Math.max(.01, 1 - q)); }); return;
    }
    /* Une grappe de ballons l'emmène très haut, puis l'objet les crève un par un */
    if (mode === 'ballons') {
      const gr = new T.Group(), BL = ['#e8452c', '#ffd23d', '#1f7de0', '#1f9d57', '#c0379a', '#ff8a1f', '#6b46d9'].map((c, i) => { const m = new T.Mesh(new T.SphereGeometry(.42, 20, 16), new T.MeshPhysicalMaterial({color: c, roughness: .18, clearcoat: 1})), w = i * 2.4; m.scale.y = 1.2; m.position.set(Math.cos(w) * (i ? .55 : 0), 3.3 + (i % 3) * .4, Math.sin(w) * (i ? .55 : 0)); m.castShadow = true; const f = new T.Mesh(new T.CylinderGeometry(.008, .008, m.position.y - 1.9, 4), new T.MeshBasicMaterial({color: '#ffffff'})); f.position.set(m.position.x * .5, 1.9 + (m.position.y - 1.9) / 2, m.position.z * .5); f.rotation.set(m.position.z * .28, 0, -m.position.x * .28); gr.add(m, f); return m; }); S.add(gr); o.visible = false; gr.position.copy(a); await anim(700, q => { gr.position.copy(a); gr.scale.setScalar(Math.max(.01, q)); });
      const vol = q => { const e = q * q * (3 - 2 * q); p.g.position.lerpVectors(a, b, e); p.g.position.y += Math.min(1, q * 2.2) * 4.4 + Math.sin(q * 14) * .16; p.g.position.addScaledVector(cote, Math.sin(q * 8) * .5 * (1 - q)); p.g.rotation.z = Math.sin(q * 9) * .14; gr.position.copy(p.g.position); gr.rotation.y = q * 2; }; await anim(2900, vol); o.visible = true; const haut = p.g.position.clone(), s = haut.clone().addScaledVector(cote, 6); s.y += 2.6; tete(cote.clone().negate()); let k = 0; await anim(1100, q => { o.position.copy(s).lerp(haut.clone().setY(haut.y + 2.6), Math.min(1, q * 1.7)); o.userData.tick(t(), 1.6); const n = q < .5 ? 0 : Math.ceil((q - .5) * 2 * BL.length); while (k < n) { const m = BL[k++]; m.visible = false; eclats(m.getWorldPosition(new T.Vector3()), {c: [m.material.color.getHex() ? '#' + m.material.color.getHexString() : '#fff'], n: 12, v: 2.6, haut: 1}); } p.g.position.y = haut.y - n * .07; gr.position.y = p.g.position.y; });
      jeter(gr); const y1 = p.g.position.y; placer(id, key, N); const y = p.g.position.y; await anim(480, q => { p.g.position.y = y + (y1 - y) * (1 - q * q); p.g.rotation.x = q * PIx * 2; }); p.g.rotation.x = 0; secousse = .4; eclats(b, {c: ['#e9dfc8', '#ffffff'], n: 34, v: 3.6, haut: 2}); await anim(450, q => { const z = Math.sin(q * PIx); p.g.scale.set(ec0 * (1 + z * .4), ec0 * (1 - z * .5), ec0 * (1 + z * .4)); o.scale.setScalar(gros * Math.max(.01, 1 - q)); }); return;
    }
    /* Attaché à une fusée qui part n'importe où */
    if (mode === 'fusee') {
      o.position.copy(a).addScaledVector(d, -.9); tete(d); const feu = () => eclats(p.g.position.clone().addScaledVector(d, -.8), {c: ['#ffd23d', '#ff6a1f', '#ffffff', '#8a8f96'], n: 9, v: 1.8, haut: .6}); await anim(1000, q => { o.scale.setScalar(gros * Math.max(.01, Math.min(1, q * 2))); secousse = q * .12; p.g.position.x = a.x + Math.sin(q * 70) * .05; if (Math.random() < .4) feu(); o.userData.tick(t(), 1); }); const y0 = p.g.rotation.y;
      await anim(2300, q => { const e = q * q * (3 - 2 * q), env = Math.sin(q * PIx); p.g.position.lerpVectors(a, b, e); p.g.position.addScaledVector(cote, Math.sin(q * 13) * 2.3 * env); p.g.position.y += env * 5 + Math.sin(q * 22) * .7 * env; p.g.rotation.y = y0 + Math.cos(q * 13) * .9 * env; p.g.rotation.z = Math.sin(q * 11) * 1.2 * env; p.g.rotation.x = env * 1.1; o.position.copy(p.g.position).addScaledVector(d, -.8); o.rotation.y = p.g.rotation.y; o.userData.tick(t(), 1.5); if (Math.random() < .55) feu(); }); p.g.rotation.x = p.g.rotation.z = 0; placer(id, key, N); secousse = .55; eclats(b, {c: ['#ffd23d', '#ff6a1f', '#ffffff', '#ff2fa0'], n: 60, v: 5, haut: 4}); await anim(400, q => o.scale.setScalar(gros * Math.max(.01, 1 - q))); return;
    }
    /* percute */
    const s = nom === 'lustre' || nom === 'horloge' || nom === 'noixcoco' ? a.clone().add(new T.Vector3(0, 9, 0)) : a.clone().addScaledVector(d, 11).addScaledVector(cote, 2), h = a.clone().sub(s); h.y = 0; if (h.lengthSq() > 1) tete(h); await anim(nom === 'lila' ? 1500 : 950, q => { o.position.lerpVectors(s, a, q * q * (h.lengthSq() > 1 ? .9 : .93)); if (['comte', 'noixcoco', 'hache', 'baguette', 'boulet'].includes(nom)) o.rotation.x = q * 14; o.userData.tick(t(), 1.6); if (nom === 'lila') secousse = .1; }); secousse = .35;
    const tr = b.distanceTo(a) < .3; await anim(1350, q => { p.g.position.lerpVectors(a, b, q); p.g.position.y += Math.sin(q * PIx) * (tr ? 2 : arc); p.g.rotation.x = -q * PIx * 4; p.g.rotation.z = Math.sin(q * 9) * .3; o.userData.tick(t(), 1); }); p.g.rotation.x = p.g.rotation.z = 0; placer(id, key, N); secousse = .2; await anim(650, q => { o.position.addScaledVector(h.lengthSq() > 1 ? h.clone().normalize() : d, .14); o.scale.setScalar(gros * Math.max(.01, 1 - q * q)); });
  } finally { if (cam.chasse) { cam.chasse = null; cam.coupe = 1; } happ = null; p.marche = 0; p.g.rotation.x = p.g.rotation.z = 0; dispose(o); if (mer?.lila) mer.lila.visible = true; if (mer?.jeanmi) mer.jeanmi.visible = true; p.g.scale.setScalar(ec0); p.g.visible = true; }
}
/* Le meilleur angle pour voir le boss en entier : on essaie plusieurs places et on garde la plus dégagée */
function angle(b, a, h, pr) {
  const n = b.clone().sub(a).setY(0).normalize(), L = (Math.max(9, Math.min(17, h * 2.7)) + pr) * (innerWidth > innerHeight ? 1 : 1.5), M = [], R0 = new T.Raycaster(); mer.g.updateMatrixWorld(); mer.g.traverseVisible(o => { if (o.isMesh && !(o.isInstancedMesh && o.count > 500)) M.push(o); }); let top = null;
  for (const [g, k, up = .45] of [[.2, 1], [-.2, 1], [0, 1], [.5, 1], [-.5, 1], [.2, .78], [-.2, .78], [.85, .95], [-.85, .95], [1.2, .95], [-1.2, .95], [1.6, .95], [-1.6, .95], [2.2, 1], [-2.2, 1], [3, 1], [0, 1, 1], [.4, 1, 1], [-.4, 1, 1], [.8, 1, 1], [-.8, 1, 1], [0, .6, .7], [.4, .6, .7], [-.4, .6, .7]]) {
    const c = Math.cos(g), s = Math.sin(g), p = new T.Vector3(-(n.x * c - n.z * s), 0, -(n.x * s + n.z * c)).multiplyScalar(L * k).add(b); p.y = Math.max(a.y, b.y) + h * up + 1.2; p.y = Math.max(p.y, mer.hauteur(p.x, p.z) + 2.2); if (mer.mur?.(p.x, p.z)) continue; let note = -Math.abs(g) * .12 - (1 - k) * .5 - (up - .45) * .2;
    const lat = n.clone().set(p.z - b.z, 0, b.x - p.x).normalize(); for (const [e, k2, z] of [[0, .3, 1], [0, .85, 1.5], [.3, .55, 1], [-.3, .55, 1], [.15, .7, .7], [-.15, .7, .7]]) { const q = b.clone().addScaledVector(lat, e * h); q.y += h * k2; const d = q.clone().sub(p), l = d.length(), fin = Math.max(1, l - 1.2); R0.near = .05; R0.far = fin; R0.set(p, d.divideScalar(l)); let t = R0.intersectObjects(M, false)[0]; if (!t) { R0.set(p.clone().addScaledVector(d, fin), d.clone().negate()); t = R0.intersectObjects(M, false)[0]; } note += t ? 0 : z / 3.1; } if (!top || note > top.note) top = {note, p}; if (note > 1.92) break;
  } return top?.p || a.clone().addScaledVector(n, -4).setY(a.y + 4);
}
/* Le méchant de la carte se plante devant un joueur ; rappeler avec null pour le renvoyer */
let chef = null;
const decorBoss = v => { for (const i in BAR) BAR[i].g.visible = v; const o = mer?.g.getObjectByName('cache-boss'); if (o) o.visible = v; };
export async function boss(id, nom, s = 1.9) {
  if (chef) { const c = chef; chef = null; decorBoss(true); await anim(700, q => { c.position.y -= .12; c.scale.setScalar(Math.max(.01, c.userData.s * (1 - q))); }); dispose(c); const p = pions[id] || Object.values(pions).find(x => x.vers); if (p?.vers) { p.dir = p.vers; p.vers = null; p.vd = null; p.g.rotation.y = Math.atan2(p.dir.x, p.dir.z); } } if (!nom || !mer) return;
  /* Il se pose sur le chemin, qui est toujours dégagé : jamais dans une maison. Devant s'il y a la place, sinon derrière, et le joueur se retourne. */
  const p = pions[id], N = mer.N, i = +String(p.n || 'c0').slice(1), a = p.g.position.clone(), loin = 5 + s * .9, libre = (k, large = 1) => { const c = N['c' + k]; if (!c || c.p.distanceTo(a) < loin) return false; for (let q = .2; q <= 1; q += .1) { const x = a.x + (c.p.x - a.x) * q, z = a.z + (c.p.z - a.z) * q; const ex = (c.p.z - a.z) / c.p.distanceTo(a) * 2.4, ez = -(c.p.x - a.x) / c.p.distanceTo(a) * 2.4; if (mer.mur?.(x, z) || (large && mer.mur && (mer.mur(x + ex, z + ez) || mer.mur(x - ex, z - ez))) || mer.hauteur(x, z) > Math.max(a.y, c.p.y) + 1.4) return false; } return true; }, PL = [3, 4, 5, 6, -2, -3, -4, -5, -6, -7].map(x => i + x), k = PL.find(x => libre(x)) ?? PL.find(x => libre(x, 0)) ?? [4, -4].map(x => i + x).find(x => N['c' + x]), b = N['c' + k].p.clone(), d = b.clone().sub(a).setY(0).normalize(), o = modele(nom, mer.k);
  p.vers ||= p.dir.clone(); p.dir = d.clone(); p.vd = null; p.g.rotation.y = Math.atan2(d.x, d.z); if (nom === 'lila' && mer.lila) mer.lila.visible = false;
  o.userData.s = s; o.scale.setScalar(s); o.rotation.y = Math.atan2(-d.x, -d.z); o.position.copy(b); o.updateMatrixWorld(true); decorBoss(false); { const q = new T.Box3().setFromObject(o); o.userData.h = Math.max(3.2, Math.min(8, q.max.y - b.y)); o.userData.pr = Math.max(0, Math.abs(d.x) * (q.max.x - q.min.x) / 2 + Math.abs(d.z) * (q.max.z - q.min.z) / 2 - 1.5); o.userData.b = b; o.userData.oeil = angle(b, a, o.userData.h, o.userData.pr); } S.add(o); chef = o; vue(id); cam.coupe = 1; await anim(900, q => { o.position.copy(b); o.position.y += (1 - q) ** 2 * 12; o.userData.tick(clock.getElapsedTime(), 0); }); secousse = .5 + s * .1; eclats(b, {c: ['#e9dfc8', '#ffffff', '#b9a98a'], n: 50, v: 4, haut: 2});
  const f = () => { if (chef === o) { o.userData.tick(clock.getElapsedTime(), 0); requestAnimationFrame(f); } else if (nom === 'lila' && mer?.lila) mer.lila.visible = true; }; f();
}
/* Lila mange des cases : elles disparaissent jusqu'à ce que quelqu'un tombe dans le trou */
export async function manger(i, N) {
  const c = N['c' + i], d = c.dir, o = modele('lila', mer.k), v = new T.Vector3(-d.z, 0, d.x), a = c.p.clone().addScaledVector(v, 10), s = .78, h = p => Math.max(c.p.y, mer.hauteur(p.x, p.z)); if (mer.lila) mer.lila.visible = false; o.scale.setScalar(s); o.rotation.y = Math.atan2(-v.x, -v.z); S.add(o);
  cam.suivi = null; cam.orbite = cam.tour = cam.face = 0; cam.coupe = 1; cam.P.copy(c.p).addScaledVector(d, -7).addScaledVector(v, -3); cam.P.y = Math.max(c.p.y, mer.hauteur(cam.P.x, cam.P.z)) + 4; cam.L.copy(c.p); cam.L.y += 1;
  await anim(1500, q => { o.position.copy(a).addScaledVector(v, -q * 8); o.position.y = h(o.position); o.userData.tick(clock.getElapsedTime(), 1.2); secousse = .06; }); const y = c.m.position.y; await anim(900, q => { o.rotation.x = Math.sin(q * PIx) * .35; c.m.scale.setScalar(Math.max(.01, 1 - q)); c.m.position.y = y + q * .9; }); c.m.visible = false; c.m.position.y = y; c.m.scale.setScalar(1); secousse = .4;
  await anim(1200, q => { o.position.addScaledVector(v, .09); o.position.y = h(o.position); o.scale.setScalar(s * (1 + q * .12)); o.userData.tick(clock.getElapsedTime(), 1); }); dispose(o); if (mer?.lila) mer.lila.visible = true;
}
/* Le boss encaisse un coup : il recule, rougit et perd une vie. « mort » : il s'écroule. */
export async function frapper(mort = 0) {
  const o = chef; if (!o) return; const s = o.userData.s, p0 = o.position.clone(), d = new T.Vector3(Math.sin(o.rotation.y), 0, Math.cos(o.rotation.y)); secousse = mort ? .9 : .5; eclats(p0.clone().setY(p0.y + s), {c: ['#ff3b30', '#ffd23d', '#ffffff'], n: mort ? 90 : 45, v: 5, haut: 4});
  await anim(650, q => { const z = Math.sin(q * PIx); o.position.copy(p0).addScaledVector(d, -z * 1.1); o.position.y = p0.y + z * .5; o.rotation.z = Math.sin(q * 22) * .18 * (1 - q); o.scale.set(s * (1 + z * .12), s * (1 - z * .16), s * (1 + z * .12)); }); o.scale.setScalar(s); o.rotation.z = 0;
  if (mort) await anim(1100, q => { o.rotation.x = -q * q * 1.5; o.position.y = p0.y + Math.sin(q * PIx) * .6; });
}
/* Le boss se moque du joueur et l'envoie balader */
export async function narguer() { const o = chef; if (!o) return; const s = o.userData.s, y = o.position.y; await anim(1300, q => { const z = Math.abs(Math.sin(q * PIx * 4)); o.position.y = y + z * .5 * s * .4; o.scale.set(s * (1 - z * .06), s * (1 + z * .1), s * (1 - z * .06)); o.rotation.z = Math.sin(q * PIx * 4) * .09; if (z < .1) secousse = .2; }); o.position.y = y; o.scale.setScalar(s); o.rotation.z = 0; }
export const trous = (L, N) => { for (const k in N) if (N[k].m) N[k].m.visible = !L.includes(N[k].i); };
let secousse = 0; const PIx = Math.PI;
/* Le salon : la bande sur la scène, sous le logo et devant l'écran géant */
export function salon(list) {
  if (plateau?.userData.type !== 'salon') { vider(); plateau.userData.type = 'salon'; foule.visible = true; ecran('logo'); rejouerLogo(); } joueurs(list); const n = list.length;
  list.forEach((p, i) => { const o = pions[p.id], k = i - (n - 1) / 2, e = Math.min(2.5, 15 / Math.max(n, 1)); o.g.position.set(k * e - 1.6, .1, 5.2 - Math.abs(k) * .3); o.g.rotation.y = -k * .05; o.g.scale.setScalar(1.35); o.n = null; o.socle(true); });
  joie.clear(); vue('salon');
}
export const logoPret = () => !!ST?.L3.userData.pret;

/* ---------- Pions ---------- */
export function joueurs(list) {
  const ids = list.map(p => p.id); for (const id in pions) if (!ids.includes(id)) { dispose(pions[id].g); delete pions[id]; }
  list.forEach(p => {
    const sig = JSON.stringify(p.look) + p.c; let o = pions[p.id]; if (o?.sig === sig) return;
    const g = makePerso(p.look), old = o?.g, so = new T.Mesh(new T.CylinderGeometry(.72, .8, .16, 48), std(p.c, {emissive: p.c, emissiveIntensity: .12})); so.position.y = -.08; so.castShadow = true; g.add(so);
    const bague = new T.Mesh(new T.TorusGeometry(.74, .04, 8, 48), std('#fff')); bague.rotation.x = Math.PI / 2; g.add(bague); g.userData.parts = {};
    if (old) { g.position.copy(old.position); g.rotation.copy(old.rotation); g.scale.copy(old.scale); dispose(old); }
    S.add(g); pions[p.id] = {g, sig, n: o?.n, dir: o?.dir, socle: v => { so.visible = bague.visible = v; }}; if (o?.n || mer) pions[p.id].socle(false);
  });
}
export function lobby(list) { vider(); rMax = 9; rV = 0; joueurs(list); Object.values(pions).forEach(p => { p.socle(true); }); const n = list.length; list.forEach((p, i) => { const g = pions[p.id].g, e = Math.min(2.5, 17 / Math.max(n, 1)); g.position.set((i - (n - 1) / 2) * e, .28, 3 - Math.abs(i - (n - 1) / 2) * .45); g.rotation.y = -(i - (n - 1) / 2) * .07; g.scale.setScalar(1.28); const t = new T.Mesh(new T.PlaneGeometry(2, 1), new T.MeshBasicMaterial({map: label(p.nom, '#fff', '#071a24'), transparent: true, depthWrite: false})); t.position.set(g.position.x, .42, g.position.z + 1.3); t.rotation.x = -.35; t.renderOrder = 5; plateau.add(t); pions[p.id].n = null; }); joie.clear(); vue('lobby'); }
export function podium(ids, all) { vider(); joueurs(all); Object.values(pions).forEach(p => p.socle(true)); const H = [2.5, 1.7, 1], X = [0, -3, 3]; ids.forEach((id, i) => { const g = pions[id]?.g; if (!g) return; if (i < 3) { const b = new T.Mesh(new RoundedBoxGeometry(2.7, H[i], 2.3, 4, .12), std(['#ffc83d', '#dfe6ea', '#e08a4f'][i], {metalness: .5})); b.position.set(X[i], H[i] / 2 + .1, 0); b.castShadow = b.receiveShadow = true; plateau.add(b); const t = new T.Mesh(new T.PlaneGeometry(2, 1), new T.MeshBasicMaterial({map: label(String(i + 1), '#0b2a38'), transparent: true})); t.position.set(X[i], H[i] / 2 + .1, 1.17); plateau.add(t); g.position.set(X[i], H[i] + .26, 0); g.scale.setScalar(1.2); } else { g.position.set((i - 3) * 2 - (ids.length - 4), .28, 3.4); g.scale.setScalar(.95); } g.rotation.y = 0; }); joie = new Set(ids.slice(0, 1)); vue('podium'); confettis(); }
const groupe = k => [[0, 0], [-.42, .25], [.42, .25], [-.25, -.42], [.3, -.42], [0, .55], [-.6, -.1], [.6, -.1]][k % 8];
function slot(id, key) { const o = Object.entries(pions).filter(([i, p]) => i !== id && p.n === key).length; return groupe(o); }
const decale = (k, d, e = 1.15) => new T.Vector3(-d.z * k[0] * e + d.x * k[1] * e, 0, d.x * k[0] * e + d.z * k[1] * e);
export function placer(id, key, N) { const p = pions[id]; if (!p || !mer) return; const k = slot(id, key), c = N[key]; p.n = key; p.dir = c.dir.clone(); p.vd = null; p.socle(false); p.g.scale.setScalar(ech(p)); p.g.position.copy(c.p).add(decale(k, c.dir)); p.g.rotation.y = Math.atan2(c.dir.x, c.dir.z); }
export async function marcher(id, chemin, N, pas) {
  const p = pions[id]; if (cam.suivi !== id || cam.face) vue(id); p.marche = 1; p.g.scale.setScalar(ech(p));
  for (let i = 0; i < chemin.length; i++) {
    const key = chemin[i], last = i === chemin.length - 1; if (last) p.n = null; const k = last ? slot(id, key) : [0, 0], c = N[key], a = p.g.position.clone(), b = c.p.clone().add(decale(k, c.dir)), r0 = p.g.rotation.y, r1 = Math.atan2(b.x - a.x, b.z - a.z), dr = Math.atan2(Math.sin(r1 - r0), Math.cos(r1 - r0)); p.n = last ? key : null; p.dir = c.dir.clone(); pas?.(chemin.length - i, key);
    await anim(chemin.length > 7 ? 300 : 430, q => { p.g.position.lerpVectors(a, b, q); p.g.rotation.y = r0 + dr * Math.min(1, q * 3); });
  }
  p.marche = 0; p.g.rotation.y = Math.atan2(p.dir.x, p.dir.z);
}
/* Plusieurs joueurs bougent en même temps : tous en sautillant, caméra un peu en retrait */
export async function ensemble(L, N) {
  const M = L.map(([id, key]) => ({id, key, p: pions[id], c: N[key]})).filter(x => x.p && x.c); if (!M.length) return; vue(M[0].id); await wait(250); M.forEach(x => { x.a = x.p.g.position.clone(); x.p.n = null; x.p.marche = 1.5; });
  await anim(1700, q => M.forEach((x, i) => { const e = q * q * (3 - 2 * q); x.p.g.position.lerpVectors(x.a, x.c.p, e); x.p.g.position.y += Math.abs(Math.sin(q * PIx * 5 + i * .4)) * .8 * Math.min(1, (1 - q) * 6); })); M.forEach(x => { x.p.marche = 0; placer(x.id, x.key, N); });
}
/* Tourbillon : emporte un joueur sur une autre case */
export async function envoler(id, key, N) { const p = pions[id], a = p.g.position.clone(); vue(id); await anim(1100, q => { p.g.position.y = a.y + q * q * 9; p.g.rotation.y += .35; }); placer(id, key, N); cam.coupe = 1; const b = p.g.position.y; await anim(900, q => { p.g.position.y = b + (1 - q) ** 2 * 8; p.g.rotation.y += (1 - q) * .3; }); p.g.rotation.y = Math.atan2(p.dir.x, p.dir.z); }
export function parts(id, liste, cats) { const g = pions[id]?.g; if (!g) return; liste.forEach(k => { if (g.userData.parts[k]) return; const m = new T.Mesh(new T.CylinderGeometry(1.02, 1.02, .2, 12, 1, false, k * Math.PI / 3, Math.PI / 3 - .07), std(cats[k].c, {emissive: cats[k].c, emissiveIntensity: .35})); m.position.y = -.08; m.castShadow = true; g.add(m); g.userData.parts[k] = m; }); }
export function fete(id, ms = 1800) { joie.add(id); setTimeout(() => joie.delete(id), ms); }

/* ---------- Marques, caméra ---------- */
export function marquer(list) {
  marques.forEach(m => dispose(m)); marques = [];
  list.forEach(({n, t, c}) => { const s = new T.Sprite(new T.SpriteMaterial({map: tex(256, 256, (g, w) => { g.beginPath(); g.arc(128, 128, 108, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 22; g.strokeStyle = c || '#ff4d2e'; g.stroke(); g.fillStyle = '#0b2a38'; g.font = `800 140px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 128, 136); }), depthTest: false})); s.scale.setScalar(1.35); s.position.copy(n.p); s.userData.y = n.p.y + 1.5; s.renderOrder = 9; S.add(s); marques.push(s); });
}
export function vue(v) {
  cam.suivi = null; cam.tour = 0; cam.dx = 0; cam.orbite = 0; cam.face = 0; cam.fov = 40;
  if (v === 'lobby') { cam.P.set(0, 4.6, 17.5); const d = innerWidth > 760 ? 1.9 : 0; cam.P.y = 4.2; cam.L.set(d, 2.2, 0); cam.dx = d; cam.tour = 1.2; }
  else if (v === 'salon') { const d = innerWidth > 900; cam.dx = d ? .4 : 0; cam.P.set(cam.dx, 4.4, d ? 23 : 34); cam.L.set(d ? 1.5 : 0, d ? 1.7 : 1.2, -4); cam.tour = 1.6; cam.fov = 44; }
  else if (v === 'podium') { cam.P.set(0, 4.2, 14); cam.L.set(0, 3.2, 0); cam.tour = 3; }
  else if (v === 'large') { cam.orbite = Math.PI * .5 - temps * .05; cam.L.set(0, 6, 0); cam.coupe = 1; }
  else if (v.startsWith('face:')) { cam.suivi = v.slice(5); cam.face = 1; cam.coupe = 1; }
  else if (v === 'fond') { cam.P.set(0, 7, 23); cam.L.set(0, 5, 0); cam.tour = 4; }
  else cam.suivi = v;
}
export function confettis() {
  const n = 260, m = new T.InstancedMesh(new T.PlaneGeometry(.22, .34), new T.MeshBasicMaterial({side: T.DoubleSide}), n), d = [...Array(n)].map((_, i) => { m.setColorAt(i, new T.Color(['#ffc83d', '#ff4d2e', '#33d6ff', '#fff', '#ff5fa2'][i % 5])); return [(Math.random() - .5) * 24, 9 + Math.random() * 12, (Math.random() - .5) * 12, Math.random() * 6, 2 + Math.random() * 2]; }); S.add(m);
  anim(6000, k => { d.forEach((p, i) => { tmp.position.set(p[0] + Math.sin(k * 14 + p[3]), p[1] - k * 6 * p[4], p[2]); tmp.rotation.set(k * 20 + p[3], k * 14, p[3]); tmp.updateMatrix(); m.setMatrixAt(i, tmp.matrix); }); tmp.rotation.set(0, 0, 0); m.instanceMatrix.needsUpdate = true; if (k >= 1) { m.geometry.dispose(); m.material.dispose(); m.removeFromParent(); } });
}

/* ---------- Effets du plateau : particules, icônes, états, barrières, objets au sol ---------- */
const TI = {}, SPH = new T.SphereGeometry(1, 10, 7), TAU = Math.PI * 2, alea = (a, b) => a + Math.random() * (b - a), ech = p => p.ech || .6;
function icoTex(k) { if (TI[k]) return TI[k]; const c = document.createElement('canvas'); c.width = c.height = 256; const t = new T.CanvasTexture(c), im = new Image(); t.colorSpace = T.SRGBColorSpace; im.onload = () => { c.getContext('2d').drawImage(im, 0, 0, 256, 256); t.needsUpdate = true; }; im.src = icoURL(k); return TI[k] = t; }
function icone(k, s = 1, front = false) { const o = new T.Sprite(new T.SpriteMaterial({map: icoTex(k), transparent: true, depthTest: !front, depthWrite: false, toneMapped: false})); o.scale.setScalar(s); if (front) o.renderOrder = 20; return o; }
const jeter = o => { if (!o) return; o.traverse(x => { if (x.geometry && x.geometry !== SPH && !x.isSprite) x.geometry.dispose(); [].concat(x.material || []).forEach(m => m.dispose()); }); o.removeFromParent(); };
function eclats(p, {c = ['#ffffff'], n = 26, v = 3, haut = 3.4, g = 8, ms = 1000, t = .09, dir = null} = {}) {
  const m = new T.InstancedMesh(SPH, new T.MeshBasicMaterial({toneMapped: false}), n), L = [], o = p.clone(); m.frustumCulled = false;
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, r = v * alea(.25, 1); L.push([Math.cos(a) * r + (dir ? dir.x * v * 1.6 : 0), haut * alea(.4, 1.1), Math.sin(a) * r + (dir ? dir.z * v * 1.6 : 0), t * alea(.5, 1.4)]); m.setColorAt(i, new T.Color(c[i % c.length])); } S.add(m);
  return anim(ms, q => { const s = q * ms / 1000; L.forEach((e, i) => { tmp.position.set(o.x + e[0] * s, o.y + e[1] * s - g * s * s / 2, o.z + e[2] * s); tmp.rotation.set(0, 0, 0); tmp.scale.setScalar(e[3] * (1 - q * q) + 1e-4); tmp.updateMatrix(); m.setMatrixAt(i, tmp.matrix); }); tmp.scale.setScalar(1); m.instanceMatrix.needsUpdate = true; if (q >= 1) { m.material.dispose(); m.dispose(); m.removeFromParent(); } });
}
const haut = p => p.g.position.clone().add(new T.Vector3(0, 2.3 * ech(p) / .6 * .78, 0));
/* La case réagit quand on se pose dessus : elle s'enfonce, une onde et une colonne de lumière partent */
export function impact(key, N, c = '#ffffff', fort = 1) {
  const n = N[key]; if (!n?.m) return; const y = n.m.position.y, p = n.p; secousse = .1 * fort; anim(620, q => { n.m.position.y = y - Math.sin(q * PIx * 3) * .16 * (1 - q); const s = 1 + Math.sin(q * PIx) * .22; n.m.scale.set(s, 1, s); });
  for (let i = 0; i < 2; i++) { const r = new T.Mesh(new T.RingGeometry(.82, 1, 48), new T.MeshBasicMaterial({color: i ? '#ffffff' : c, transparent: true, side: T.DoubleSide, depthWrite: false, toneMapped: false})); r.rotation.x = -PIx / 2; r.position.copy(p); r.position.y += .12; S.add(r); r.visible = false; setTimeout(() => { r.visible = true; anim(800, q => { r.scale.setScalar(1 + q * 3.4 * fort); r.material.opacity = 1 - q; if (q >= 1) jeter(r); }); }, i * 170); }
  const b = new T.Mesh(new T.CylinderGeometry(.95, .95, 9, 32, 1, true), new T.MeshBasicMaterial({color: c, map: rayon(), transparent: true, opacity: .75, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide})); b.position.copy(p); b.position.y += 4.5; S.add(b); anim(1300, q => { b.material.opacity = .75 * (1 - q) * Math.min(1, q * 8); b.scale.set(1 - q * .5, 1, 1 - q * .5); if (q >= 1) jeter(b); });
  eclats(p, {c: [c, '#ffffff', c], n: 24 * fort, v: 3.2, haut: 4.6});
}
let RA = null; const rayon = () => RA ||= tex(8, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#000'); q.addColorStop(1, '#fff'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
/* Barrières des épreuves : on voit de loin qu'il faudra s'arrêter */
let BAR = {};
export function barrieres(L, N) {
  Object.values(BAR).forEach(b => jeter(b.g)); BAR = {};
  for (const i of L) {
    const c = N['c' + i], d = c.dir.clone().setY(0).normalize(), g = new T.Group(); g.position.copy(c.p).addScaledVector(d, 1.02); g.rotation.y = Math.atan2(d.x, d.z);
    const blanc = new T.MeshStandardMaterial({color: '#fff', roughness: .5}), rouge = new T.MeshStandardMaterial({color: '#ff2418', roughness: .5, emissive: '#ff1a10', emissiveIntensity: .35});
    for (const s of [-1, 1]) { const p = new T.Mesh(new T.CylinderGeometry(.1, .13, 1.25, 16), blanc); p.position.set(s * 1.15, .6, 0); p.castShadow = true; const q = new T.Mesh(new T.SphereGeometry(.15, 16, 12), new T.MeshStandardMaterial({color: '#ffb020', emissive: '#ff8a00', emissiveIntensity: 2})); q.position.set(s * 1.15, 1.32, 0); g.add(p, q); }
    const bras = new T.Group(); bras.position.set(-1.15, .92, 0); for (let k = 0; k < 8; k++) { const o = new T.Mesh(new T.BoxGeometry(.29, .2, .12), k % 2 ? blanc : rouge); o.position.x = .145 + k * .287; o.castShadow = true; bras.add(o); } g.add(bras);
    const s = icone('porte', .95); s.position.y = 2.15; g.add(s); plateau.add(g); BAR[i] = {g, bras, s};
  }
}
export async function ouvrir(i) { const b = BAR[i]; if (!b) return; eclats(b.g.position.clone().setY(b.g.position.y + 1), {c: ['#ffd23d', '#ffffff', '#2fd06a'], n: 30}); await anim(650, q => { b.bras.rotation.z = (1 - (1 - q) ** 3) * 1.45; b.s.material.opacity = 1 - q; }); setTimeout(() => anim(700, q => { b.bras.rotation.z = (1 - q) * 1.45; b.s.material.opacity = q; }), 4200); }
/* Objets posés sur le chemin, dans des bulles */
let SOL = {}, FLA = {};
export function objetsSol(L, N) {
  for (const i in SOL) if (!L[i] || SOL[i].k !== L[i] || !SOL[i].g.parent) { jeter(SOL[i].g); delete SOL[i]; }
  for (const i in L) if (!SOL[i]) { const g = new T.Group(), b = new T.Mesh(new T.SphereGeometry(.56, 24, 18), new T.MeshPhysicalMaterial({color: '#ffffff', transparent: true, opacity: .26, roughness: .05, clearcoat: 1, depthWrite: false, emissive: '#8fe6ff', emissiveIntensity: .35})), o = icone(L[i], .8); g.add(b, o); g.position.copy(N['c' + i].p); g.position.y += .95; plateau.add(g); SOL[i] = {g, k: L[i], y: g.position.y, b}; }
}
export async function ramasser(i, id) { const s = SOL[i], p = pions[id]; if (!s || !p) return; delete SOL[i]; const a = s.g.position.clone(); s.b.visible = false; eclats(a, {c: ['#8fe6ff', '#ffffff', '#ffd23d'], n: 22, v: 2.4, haut: 2.6}); await anim(520, q => { const h = haut(p); s.g.position.lerpVectors(a, h, q); s.g.position.y += Math.sin(q * PIx) * 1.1; s.g.scale.setScalar(1 + Math.sin(q * PIx) * .7 - q * .75); }); jeter(s.g); }
export function flaques(L, N) {
  for (const i in FLA) if (!L.includes(+i) || !FLA[i].parent) { jeter(FLA[i]); delete FLA[i]; }
  for (const i of L) if (!FLA[i]) { const g = new T.Group(), m = new T.MeshPhysicalMaterial({color: '#8fd11f', roughness: .12, clearcoat: 1, emissive: '#4f8a00', emissiveIntensity: .3}), r = new T.MeshStandardMaterial({color: '#ff8a2a'}); [[0, 0, .72], [.5, .2, .42], [-.45, .35, .4], [-.2, -.5, .44], [.4, -.42, .34], [.85, -.1, .16], [-.8, -.2, .18]].forEach(([x, z, s]) => { const o = new T.Mesh(SPH, m); o.position.set(x, .05, z); o.scale.set(s, .075, s * .9); g.add(o); }); [[.2, .1], [-.3, .3], [.1, -.4], [.5, .2]].forEach(([x, z]) => { const o = new T.Mesh(SPH, r); o.position.set(x, .12, z); o.scale.setScalar(.07); g.add(o); }); g.position.copy(N['c' + i].p); plateau.add(g); FLA[i] = g; }
}
/* États visibles sur le personnage : bulle du slip, feu du piment, taille, ivresse, menottes */
export function etats(id, e = {}) {
  const p = pions[id]; if (!p) return; const sig = JSON.stringify(e); if (p.sigE === sig && p.fx?.parent === p.g) return; p.sigE = sig; if (p.fx) jeter(p.fx); p.fx = new T.Group(); p.et = e; p.g.add(p.fx); const v = e.geant ? .98 : e.lent ? .38 : .6, a = p.g.scale.x; p.ech = v; if (Math.abs(a - v) > .01 && mer) anim(650, q => { p.g.scale.setScalar(a + (v - a) * (1 - Math.cos(q * PIx * 3) * (1 - q)) ); });
  const f = p.fx; f.userData = {feu: [], or: []};
  if (e.slip) { const b = new T.Mesh(new T.SphereGeometry(1.75, 28, 20), new T.MeshPhysicalMaterial({color: '#7fd0ff', transparent: true, opacity: .2, roughness: .05, clearcoat: 1, depthWrite: false, emissive: '#3fa0ff', emissiveIntensity: .5})); b.position.y = 1.35; f.add(b); f.userData.bulle = b; const s = icone('slip', .8); s.position.set(0, 3.4, 0); f.add(s); }
  if (e.turbo) for (let i = 0; i < 9; i++) { const o = new T.Mesh(SPH, new T.MeshBasicMaterial({color: ['#ff3b10', '#ff8a1f', '#ffd23d'][i % 3], transparent: true, opacity: .9, toneMapped: false})); f.add(o); f.userData.feu.push(o); }
  if (e.ivre) for (let i = 0; i < 4; i++) { const o = icone(i % 2 ? 'ivre' : 'magie', .42); f.add(o); f.userData.or.push(o); }
  if (e.lien) { const s = icone('menottes', .95); s.position.set(0, e.slip ? 4.3 : 3.4, 0); f.add(s); }
}
function animerEffets(t) {
  for (const i in SOL) { const s = SOL[i]; s.g.position.y = s.y + Math.sin(t * 2.4 + +i) * .13; }
  for (const i in BAR) BAR[i].s.scale.setScalar(.95 + Math.sin(t * 5) * .08);
  for (const id in pions) { const p = pions[id], u = p.fx?.userData; if (!u) continue; if (u.bulle) u.bulle.scale.setScalar(1 + Math.sin(t * 3) * .03); u.feu?.forEach((o, i) => { const q = (t * 1.6 + i / 9) % 1, a = i * 2.4; o.position.set(Math.cos(a) * .28 * (1 - q), .3 + q * 1.5, -.65 - q * .6 + Math.sin(a) * .2); o.scale.setScalar(.26 * (1 - q) + .02); }); u.or?.forEach((o, i) => { const a = t * 2.6 + i * 1.571; o.position.set(Math.cos(a) * .95, 2.95 + Math.sin(a * 2) * .12, Math.sin(a) * .95); }); if (p.et?.ivre && mer && happ !== id) p.g.rotation.z = Math.sin(t * 3.1) * .13; }
}
/* L'objet qu'on utilise grossit au-dessus de la tête, puis éclate */
export async function montrer(id, k, c = '#ffd23d') { const p = pions[id]; if (!p) return; vue('face:' + id); joie.add(id); const s = icone(k, .1, true); S.add(s); await anim(1250, q => { const r = q < .35 ? 1 - (1 - q / .35) ** 3 : 1, h = haut(p); s.position.copy(h); s.position.y += .42 + r * .12; s.scale.setScalar(.12 + r * .72 + Math.sin(q * 22) * .03); s.material.rotation = (1 - r) * 7; }); joie.delete(id); const a = s.position.clone(); jeter(s); eclats(a, {c: [c, '#ffffff', '#ffd23d'], n: 36, v: 3, haut: 2.6}); secousse = .12; await wait(260); }
/* Une icône s'envole d'un joueur et retombe sur un autre */
export async function voler(de, vers, k) { const a = pions[de], b = pions[vers]; if (!a || !b) return; vue(de); const s = icone(k, .9, true); S.add(s); await anim(800, q => { s.position.copy(haut(a)); s.position.y += q * q * 8; s.material.rotation = q * 6; }); vue('face:' + vers); await anim(750, q => { s.position.copy(haut(b)); s.position.y += (1 - q) ** 2 * 7 + .1; s.material.rotation = (1 - q) * 6; }); eclats(s.position, {c: ['#ffffff', '#ffd23d'], n: 24}); jeter(s); secousse = .15; await wait(350); }
export async function vomir(id, i, N) { const p = pions[id]; if (!p) return; vue('face:' + id); const d = p.dir; await anim(700, q => { p.g.rotation.x = -Math.sin(q * PIx * .5) * .25; p.g.rotation.z = Math.sin(q * 30) * .06; }); const jet = () => eclats(p.g.position.clone().add(new T.Vector3(d.x * .35, 1.15, d.z * .35)), {c: ['#8fd11f', '#b8e04a', '#6fa80f', '#ff8a2a'], n: 46, v: 1.1, haut: 1.6, g: 9, t: .11, ms: 900, dir: d}); for (let k = 0; k < 4; k++) setTimeout(jet, k * 260); await anim(1250, q => { p.g.rotation.x = .42 * Math.sin(q * PIx); p.g.rotation.z = 0; }); p.g.rotation.x = 0; flaques([...Object.keys(FLA).map(Number), i], N); await wait(700); }
export async function grappin(id, key, N, cible) {
  const p = pions[id]; if (!p) return; const a = p.g.position.clone(), b = N[key].p.clone(), m = new T.Mesh(new T.CylinderGeometry(.045, .045, 1, 8), new T.MeshStandardMaterial({color: '#b5793a'})), s = icone('grappin', .8), Y = new T.Vector3(0, 1, 0), but = cible && pions[cible] ? haut(pions[cible]) : b.clone().setY(b.y + 1); S.add(m, s); vue(id);
  const corde = (u, v) => { const d = v.clone().sub(u), l = d.length() || .01; m.position.copy(u).addScaledVector(d, .5); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(Y, d.divideScalar(l)); s.position.copy(v); };
  await anim(800, q => corde(haut(p), haut(p).lerp(but, q * q))); secousse = .2; const arc = 1.5 + a.distanceTo(b) * .14; joie.add(id); await anim(1500, q => { const e = q * q * (3 - 2 * q); p.g.position.lerpVectors(a, b, e); p.g.position.y += Math.sin(e * PIx) * arc; p.g.rotation.x = Math.sin(q * PIx) * .5; corde(haut(p), but); }); joie.delete(id); p.g.rotation.x = 0; jeter(m); jeter(s); placer(id, key, N); if (cible) eclats(haut(p), {c: ['#ffd23d', '#ffffff']});
}
export async function tourbillon(a, ka, b, kb, N) { const L = [a, b].map(i => pions[i]), Y0 = L.map(p => p?.g.position.y); if (!L[0] || !L[1]) return; const mon = async (k, id) => { vue(id); const p = L[k]; eclats(p.g.position, {c: ['#ff7ad9', '#5fd0ff', '#ffffff'], n: 40, v: 2.4, haut: 5, ms: 1200}); await anim(850, q => { p.g.position.y = Y0[k] + q * q * 8; p.g.rotation.y += .5; p.g.scale.setScalar(ech(p) * (1 - q * .7)); }); p.g.visible = false; }; await mon(0, a); await mon(1, b); placer(a, ka, N); placer(b, kb, N); for (const [k, id] of [[1, b], [0, a]]) { const p = L[k], y = p.g.position.y; p.g.visible = true; vue(id); cam.coupe = 1; await anim(750, q => { p.g.position.y = y + (1 - q) ** 2 * 7; p.g.scale.setScalar(ech(p) * (.3 + q * .7)); p.g.rotation.y = Math.atan2(p.dir.x, p.dir.z) + (1 - q) * 9; }); eclats(p.g.position, {c: ['#ff7ad9', '#5fd0ff'], n: 26}); await wait(350); } }
/* Compteur de cases au-dessus de la tête */
let CPT = null; const NT = {};
const numTex = (n, c = '#ff4d2e') => NT[n + c] ||= tex(256, 256, (g, w) => { const q = g.createLinearGradient(0, 0, 0, w); q.addColorStop(0, '#' + new T.Color(c).lerp(new T.Color('#fff'), .28).getHexString()); q.addColorStop(1, c); g.fillStyle = q; g.fillRect(0, 0, w, w); g.strokeStyle = '#ffffffcc'; g.lineWidth = 14; g.beginPath(); g.roundRect(22, 22, w - 44, w - 44, 34); g.stroke(); g.font = `800 ${String(n).length > 1 ? 128 : 160}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 24; g.strokeStyle = '#0b2a38'; g.strokeText(n, 128, 138); g.fillStyle = '#fff'; g.fillText(n, 128, 138); });
export function compteur(id, n) { if (CPT) { jeter(CPT.s); CPT = null; } if (n == null || n <= 0 || !pions[id]) return; const s = new T.Sprite(new T.SpriteMaterial({map: label(String(n), '#fff', '#0b2a38'), depthTest: false, toneMapped: false})); s.scale.set(1.7, .85, 1); s.renderOrder = 19; S.add(s); CPT = {s, id}; }
/* Dés : un dé classique à points, un dé bonus doré à dix faces, un dé de verre bleu pour l'ivresse.
   On les lance pour de vrai : ils rebondissent sur une piste, et les résultats s'additionnent en l'air. */
/* Les dés ont leur propre couche, dessinée après le décor : rien ne peut passer devant */
let SD = null, LD = null; const couche = () => { if (SD) return SD; SD = new T.Scene(); SD.environment = ENVS; SD.environmentIntensity = .9; LD = new T.DirectionalLight('#fff1dc', 2.6); LD.castShadow = true; LD.shadow.mapSize.set(1024, 1024); Object.assign(LD.shadow.camera, {left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 24}); LD.shadow.bias = -.002; SD.add(LD, LD.target, new T.HemisphereLight('#ffffff', '#4a6a78', .7)); return SD; };
let DES = null; const YY = new T.Vector3(0, 1, 0), sprTxt = (t, c, h = 1) => { const s = new T.Sprite(new T.SpriteMaterial({map: label(t, c, '#0b2a38'), depthTest: false, depthWrite: false, toneMapped: false, transparent: true})); s.scale.set(2 * h, h, 1); s.renderOrder = 21; return s; };
/* Repère d'une face : n = vers l'extérieur, u = haut du chiffre */
const repere = (n, u) => { const x = new T.Vector3().crossVectors(u, n).normalize(), v = new T.Vector3().crossVectors(n, x); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, v, n)); };
function fabriquer({max = 6, c = null, truque = 0}) {
  const g = new T.Group(), F = {};
  if (!c) {
    const corps = new T.Mesh(new RoundedBoxGeometry(1, 1, 1, 6, .17), new T.MeshPhysicalMaterial({color: truque ? '#7a3ff0' : '#fff8ea', roughness: .16, clearcoat: 1, clearcoatRoughness: .05})), pt = new T.MeshPhysicalMaterial({color: truque ? '#ffe36b' : '#e8281a', roughness: .25, clearcoat: 1}); g.add(corps);
    const V = [[0, 1, 0], [0, 0, 1], [1, 0, 0], [-1, 0, 0], [0, 0, -1], [0, -1, 0]], A = .25, D = {1: [[0, 0]], 2: [[-A, A], [A, -A]], 3: [[-A, A], [0, 0], [A, -A]], 4: [[-A, A], [A, A], [-A, -A], [A, -A]], 5: [[-A, A], [A, A], [-A, -A], [A, -A], [0, 0]], 6: [[-A, A], [A, A], [-A, 0], [A, 0], [-A, -A], [A, -A]]};
    V.forEach((v, i) => { const n = new T.Vector3(...v), u = Math.abs(n.y) > .5 ? new T.Vector3(0, 0, -1) : new T.Vector3(0, 1, 0), q = repere(n, u); F[i + 1] = q; D[i + 1].forEach(([x, y]) => { const o = new T.Mesh(SPH, pt), r = i ? .095 : .16; o.scale.set(r, r, .035); o.quaternion.copy(q); o.position.set(x, y, .492).applyQuaternion(q); g.add(o); }); });
  } else {
    const or = c !== '#2f8fff', k = or ? 5 : 4, h = or ? .78 : .82, R0 = or ? .74 : .72, P = [], haut0 = new T.Vector3(0, h, 0), bas0 = new T.Vector3(0, -h, 0), an = i => new T.Vector3(Math.cos(i / k * TAU) * R0, 0, Math.sin(i / k * TAU) * R0), T3 = [];
    for (let i = 0; i < k; i++) { const a = an(i), b = an(i + 1); T3.push([a, haut0, b]); T3.push([b, bas0, a]); } T3.forEach(t => t.forEach(v => P.push(v.x, v.y, v.z)));
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.computeVertexNormals(); g.add(new T.Mesh(geo, new T.MeshPhysicalMaterial(or ? {color: '#ffc21f', metalness: .35, roughness: .18, clearcoat: 1, emissive: '#e08a00', emissiveIntensity: .45} : {color: '#2f9bff', roughness: .05, clearcoat: 1, transparent: true, opacity: .82, emissive: '#0a5ad0', emissiveIntensity: .5})));
    g.add(new T.LineSegments(new T.EdgesGeometry(geo), new T.LineBasicMaterial({color: or ? '#fff2b8' : '#d8f0ff'})));
    /* Les numéros alternent dessus et dessous, comme sur un vrai dé */
    T3.forEach(([a, s, b], i) => { const m = a.clone().add(s).add(b).divideScalar(3), n = new T.Vector3().crossVectors(s.clone().sub(a), b.clone().sub(a)).normalize(); if (n.dot(m) < 0) n.negate(); const q = repere(n, s.clone().sub(m).normalize()), v = 1 + i % max, p = new T.Mesh(new T.PlaneGeometry(1.12, .56), new T.MeshBasicMaterial({map: label((or ? '' : '-') + v, or ? '#3a1c00' : '#ffffff'), transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2})); p.quaternion.copy(q); p.position.copy(m).addScaledVector(n, .012); g.add(p); F[v] ||= q; });
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.scale.setScalar(c ? .72 : .7); return {g, F};
}
const fairePiste = k => { const g = new T.Group(), fe = new T.Mesh(new T.CylinderGeometry(1.5 + k * .16, 1.4 + k * .16, .12, 56), new T.MeshStandardMaterial({color: '#0d5c70', roughness: .95})), bo = new T.Mesh(new T.TorusGeometry(1.5 + k * .16, .13, 14, 64), new T.MeshPhysicalMaterial({color: '#ffc83d', metalness: .75, roughness: .22, clearcoat: 1})); bo.rotation.x = PIx / 2; bo.position.y = .06; fe.receiveShadow = true; bo.castShadow = true; g.add(fe, bo); return g; };
export function dePret(id, L) { finDe(); if (!pions[id]) return; DES = {id, L: L.map(o => ({...fabriquer(o), max: o.max || 6, c: o.c}))}; DES.L.forEach(o => couche().add(o.g)); }
export function finDe() { if (!DES) return; DES.L.forEach(o => jeter(o.g)); if (DES.piste) jeter(DES.piste); DES.cache?.forEach(o => { o.visible = true; }); DES.T?.forEach(jeter); DES = null; }
function animerDe(t) {
  if (CPT && pions[CPT.id]) { CPT.s.position.copy(haut(pions[CPT.id])); CPT.s.position.y += .62; } if (!DES || DES.vol) return; const p = pions[DES.id]; if (!p) return finDe(); const h = haut(p), d = p.dir || new T.Vector3(0, 0, 1), k = DES.L.length;
  DES.L.forEach((o, i) => { const e = (i - (k - 1) / 2) * 1.12; o.g.position.set(h.x - d.z * e, h.y + .85 + Math.sin(t * 3 + i) * .07, h.z + d.x * e); o.g.rotation.set(t * 1.3 + i, t * 1.7 + i * 2, 0); });
}
/* R0 : [{n, max, c}] ; opt.mods : [[texte, couleur]], opt.total : résultat final */
export async function lancer(R0, id, tape, opt = {}) {
  const R1 = Array.isArray(R0) ? R0 : [{n: R0}], p = pions[id]; if (!p) return; if (!DES || DES.id !== id || DES.L.length !== R1.length) dePret(id, R1); const D = DES, d = (p.dir || new T.Vector3(0, 0, 1)).clone().setY(0).normalize(), cote = new T.Vector3(d.z, 0, -d.x), k = R1.length; D.vol = 1; D.T = [];
  const ce = p.g.position.clone().addScaledVector(d, 2.35); ce.y = p.g.position.y + .75; if (mer) for (const [x, z] of [[0, 0], [1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]]) ce.y = Math.max(ce.y, mer.hauteur(ce.x + x, ce.z + z) + .75);
  /* la piste */
  const g = fairePiste(k); g.position.copy(ce); couche().add(g); D.piste = g; D.cache = [...Object.values(SOL).map(s => s.g), ...Object.values(FLA), ...Object.values(BAR).map(b => b.g)].filter(o => o.visible && Math.hypot(o.position.x - ce.x, o.position.z - ce.z) < 3.2); D.cache.forEach(o => { o.visible = false; }); anim(320, q => g.scale.setScalar(Math.max(.01, 1 + Math.sin(q * PIx) * .16 - (1 - q) ** 2)));
  cam.suivi = null; cam.orbite = cam.tour = cam.face = 0; cam.fov = 40; cam.L.copy(ce); cam.L.y += .45; cam.L.addScaledVector(d, -.15); cam.P.copy(ce).addScaledVector(d, 2.9); cam.P.y += 5.3; LD.position.copy(ce).add(v2.set(3, 9, 2)); LD.target.position.copy(ce);
  const y = p.g.position.y; anim(420, q => { p.g.position.y = y + Math.sin(q * PIx) * .45; });
  const H = [[0, .4, 1.5], [.4, .66, .75], [.66, .84, .3], [.84, 1, .08]], LAND = ce.y + .06;
  await Promise.all(D.L.map(async (o, i) => {
    await wait(i * 170); const a = o.g.position.clone(), e = (i - (k - 1) / 2) * 1.12, b = ce.clone().addScaledVector(cote, e).addScaledVector(d, (i % 2 ? -.18 : .16) * (k > 1)), but = repere(YY, d.clone().negate()).multiply(o.F[R1[i].n].clone().invert()), ax = new T.Vector3(alea(-1, 1), alea(-.4, .4), alea(-1, 1)).normalize(), q0 = new T.Quaternion(), repos = LAND + (o.c ? .34 : .35); let reb = -1; const t0 = alea(15, 20);
    await anim(1250, q => { const j = Math.min(3, H.findIndex(x => q <= x[1])), [u, v, w] = H[j < 0 ? 3 : j], r = (q - u) / (v - u), s = 1 - (1 - q) ** 2.2; o.g.position.lerpVectors(a, b, s); o.g.position.y = j <= 0 && q < .4 ? a.y + (repos - a.y) * r * r + Math.sin(r * PIx) * .9 : repos + Math.sin(r * PIx) * w; q0.setFromAxisAngle(ax, t0 * (1 - q) ** 1.7); o.g.quaternion.copy(q0).multiply(but); if (j > reb) { if (j > 0) { tape?.(i); secousse = .12 / j; if (j === 1) eclats(b.clone().setY(LAND), {c: ['#ffffff', o.c || '#ffd23d'], n: 14, v: 2, haut: 1.6, ms: 600}); } reb = j; } });
  })); if (DES !== D) return;
  await wait(320); /* les chiffres sautent des dés, puis se rejoignent */
  const coul = o => o.c === '#2f8fff' ? '#7cc4ff' : o.c ? '#ffd23d' : '#ffffff', C1 = ce.clone().setY(ce.y + 2.05); const L = D.L.map((o, i) => { const s = sprTxt((i ? o.c === '#2f8fff' ? '- ' : '+ ' : '') + R1[i].n, coul(o), .8); couche().add(s); D.T.push(s); return {s, a: o.g.position.clone(), b: o.g.position.clone().setY(ce.y + 1.45)}; });
  const monte = q => { const e = 1 + 2.2 * (q - 1) ** 3 + 1.2 * (q - 1) ** 2; L.forEach(x => { x.s.position.lerpVectors(x.a, x.b, e); x.s.scale.set(1.6 * e, .8 * e, 1); }); }; await anim(380, monte); await wait(k > 1 ? 480 : 260); const tot = opt.total ?? R1[0].n; let vu = R1.reduce((a, r) => a + (r.c === '#2f8fff' ? -r.n : r.n), 0);
  if (k > 1 || opt.mods?.length) { await anim(300, q => L.forEach(x => { x.s.position.lerpVectors(x.b, C1, q * q); x.s.material.opacity = 1 - q * .4; })); if (DES !== D) return; L.forEach(x => { x.s.visible = false; }); let gr = sprTxt(String(vu), '#ffffff', 1.15); D.T.push(gr); gr.position.copy(C1); couche().add(gr); tape?.(0); eclats(C1, {c: ['#ffd23d', '#ffffff', '#ff4d2e'], n: 34, v: 3, haut: 1.6, ms: 800}); await anim(260, q => { const e = 1.15 * (1 + Math.sin(q * PIx) * .5); gr.scale.set(2 * e, e, 1); }); await wait(450);
    for (const [t, c] of opt.mods || []) { if (DES !== D) return; const m = sprTxt(t, c, 1); D.T.push(m); couche().add(m); await anim(420, q => { m.position.copy(C1).addScaledVector(cote, 3.4 * (1 - q * q)); m.position.y += .55; }); secousse = .22; tape?.(0); m.visible = false; eclats(C1, {c: [c, '#ffffff'], n: 40, v: 3.4, haut: 2}); if (t === 'x 2') vu *= 2; else vu = tot; gr.visible = false; gr = sprTxt(String(vu), c, 1.4); D.T.push(gr); gr.position.copy(C1); couche().add(gr); await wait(620); } }
  await wait(350); if (DES === D) finDe();
}

/* ---------- Plateau télé du Grand Show : pupitres, présentateur, public ---------- */
let TV = null;
const ANIM = {skin: -1};
export const animateur = () => ANIM.skin < 0 ? (ANIM.skin = SKINS.findIndex(x => x.n === 'PNJ anim')) : ANIM.skin;
export function plateauTV(list) {
  vider(); joueurs(list); const n = list.length, e = Math.min(2.75, 20 / Math.max(n, 1)), P = {}; foule.visible = false; plateau.userData.type = 'tv';
  list.forEach((p, i) => {
    const o = pions[p.id], k = i - (n - 1) / 2, x = k * e + 1, z = 1.2 - Math.abs(k) * .34, a = -k * .05, g = new T.Group(); o.g.position.set(x, .62, z); o.g.rotation.y = a; o.g.scale.setScalar(n > 7 ? .84 : 1); o.n = null; o.socle(false); g.position.set(x, .1, z + .95); g.rotation.y = a;
    const w = Math.min(2.2, e * .86), c = document.createElement('canvas'); c.width = 512; c.height = 384; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
    const corps = new T.Mesh(new RoundedBoxGeometry(w, 1.62, .62, 4, .12), std(p.c)), face = new T.Mesh(new T.PlaneGeometry(w * .9, w * .675), new T.MeshBasicMaterial({map: t, toneMapped: false})), top = new T.Mesh(new RoundedBoxGeometry(w + .18, .14, .86, 3, .06), std('#fff3d6')), neon = new T.Mesh(new RoundedBoxGeometry(w + .12, .09, .7, 3, .04), new T.MeshStandardMaterial({color: p.c, emissive: p.c, emissiveIntensity: 1.6})), est = new T.Mesh(new T.CylinderGeometry(.95, 1.05, .5, 32), std(p.c));
    corps.position.y = .81; top.position.y = 1.68; neon.position.y = .06; face.position.set(0, .86, .32); est.position.set(x, .34, z); corps.castShadow = top.castShadow = true; g.add(corps, face, top, neon); plateau.add(g, est); P[p.id] = {g, c, t, nom: p.nom, col: p.c, v: 0, vu: -1, etat: '', neon, x, z, w}; peindrePupitre(P[p.id]);
  });
  const pr = makePerso({skin: Math.max(0, animateur())}), px = -Math.min(11, (n - 1) / 2 * e + 2.6) + .4; pr.position.set(px, .28, 4.4); pr.rotation.y = .55; pr.scale.setScalar(1.12); plateau.add(pr);
  /* gradins : marches éclairées et vrai public */
  const L = []; for (const s of [-1, 1]) for (let r = 0; r < 4; r++) { const R0 = 16.2 + r * 1.75, ms = std(r % 2 ? '#1c1040' : '#150b30', {roughness: .5, side: T.DoubleSide}), de = s > 0 ? .55 : -1.95, b = new T.Mesh(new T.CylinderGeometry(R0 + 1.1, R0 + 1.1, .5 + r * .8, 48, 1, true, de, 1.4), ms), av = new T.Mesh(new T.CylinderGeometry(R0 - .72, R0 - .72, .82, 48, 1, true, de, 1.4), ms), ne = new T.Mesh(new T.CylinderGeometry(R0 - .75, R0 - .75, .07, 48, 1, true, de, 1.4), new T.MeshStandardMaterial({color: '#ff3d7a', emissive: ['#ff3d7a', '#ffb52e', '#3ad0ff', '#a06bff'][r], emissiveIntensity: 2, side: T.DoubleSide})), bt = new T.Mesh(new T.RingGeometry(R0 - .72, R0 + 1.1, 48, 1, de - PIx / 2, 1.4), ms); b.position.y = -1 + (.5 + r * .8) / 2; av.position.y = -.9 + r * .8; ne.position.y = -.55 + r * .8; bt.rotation.x = -PIx / 2; bt.position.y = -.5 + r * .8; plateau.add(b, av, ne, bt); for (let i = 0; i < 12 + r; i++) { const a = s * (.6 + i / (11 + r) * 1.26); L.push({x: Math.sin(a) * R0, y: -.5 + r * .8, z: Math.cos(a) * R0, r: a + PIx, s: 1.3 + Math.random() * .12}); } }
  for (let r = 0; r < 3; r++) for (let i = 0; i < 26; i++) { const a = PIx + (i / 25 - .5) * 2.1, R0 = 17.5 + r * 1.8; L.push({x: Math.sin(a) * R0, y: -.6 + r * .75, z: Math.cos(a) * R0, r: a + PIx, s: 1.3}); } for (let r = 0; r < 3; r++) { const m = new T.Mesh(new T.RingGeometry(16.7 + r * 1.8, 18.6 + r * 1.8, 48, 1, PIx / 2 - 1.1, 2.2), std('#1c1040', {side: T.DoubleSide})); m.rotation.x = -PIx / 2; m.position.y = -.6 + r * .75; plateau.add(m); }
  const pu = peupler(plateau, L, {ombre: false}); ecran('jeu');
  TV = {P, pr, pu, amb: .15, parle: 0, n, e, px}; joie.clear(); vueTV('large'); Object.values(P).forEach(p => setTimeout(() => peindrePupitre(p), 900));
}
function peindrePupitre(p) {
  const g = p.c.getContext('2d'), W = 512, H = 384, B = {bon: '#16a34a', faux: '#b3203a', out: '#26343c'}[p.etat] || '#0b2a38'; g.fillStyle = B; g.fillRect(0, 0, W, H); const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, 'rgba(255,255,255,.22)'); q.addColorStop(.5, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.strokeStyle = p.etat === 'pret' ? '#ffc83d' : p.col; g.lineWidth = 26; g.strokeRect(13, 13, W - 26, H - 26); g.textAlign = 'center'; g.textBaseline = 'middle';
  let s = 78; g.font = `800 ${s}px ${FONT}`; while (g.measureText(p.nom).width > 420) g.font = `800 ${s -= 4}px ${FONT}`; g.fillStyle = p.etat === 'out' ? '#8fa3ad' : '#fff'; g.fillText(p.nom, W / 2, 92); s = 170; const v = String(Math.round(p.v)); g.font = `800 ${s}px ${FONT}`; while (g.measureText(v).width > 430) g.font = `800 ${s -= 6}px ${FONT}`; g.fillStyle = p.etat === 'out' ? '#8fa3ad' : '#ffd23d'; g.fillText(v, W / 2, 242); p.t.needsUpdate = true;
}
/* Score qui grimpe, état du pupitre et points gagnés au-dessus de la tête */
export function pupitre(id, o) { const p = TV?.P[id]; if (!p) return; if (o.etat != null) { p.etat = o.etat; p.neon.material.emissiveIntensity = o.etat === 'out' ? .05 : o.etat ? 3 : 1.6; peindrePupitre(p); } if (o.v != null && o.v !== p.but) { const a = p.v, b = o.v; p.but = b; anim(950, q => { p.v = a + (b - a) * (1 - (1 - q) ** 3); peindrePupitre(p); }); } if (o.plus) { const s = new T.Sprite(new T.SpriteMaterial({map: label('+' + o.plus, '#ffd23d', '#0b2a38'), depthTest: false, toneMapped: false, transparent: true})); s.scale.set(2.3, 1.15, 1); s.renderOrder = 20; plateau.add(s); const a = pions[id].g.position; anim(1700, q => { s.position.set(a.x, a.y + 3 + (1 - (1 - q) ** 3) * 1.1, a.z + .6); s.material.opacity = q > .7 ? (1 - q) / .3 : 1; if (q >= 1) { s.material.map.dispose(); jeter(s); } }); eclats(a.clone().setY(a.y + 2.6), {c: [p.col, '#ffd23d', '#fff'], n: 22, v: 2.6}); } }
export const public_ = v => { if (TV) TV.amb = Math.max(TV.amb, v); };
export function parler(ms = 2600, geste = 0) { if (!TV) return; TV.parle = performance.now() + ms; TV.geste = geste ? performance.now() + 900 : 0; }
export function vueTV(v) {
  if (!TV) return; const l = innerWidth / innerHeight, rec = Math.max(1, 1.5 / l) * Math.max(1, (TV.n * TV.e) / 13.5); cam.suivi = null; cam.orbite = cam.face = 0; cam.fov = 40; cam.tour = 0; cam.dx = 0;
  if (v === 'large') { cam.dx = .2; cam.tour = 2.4; cam.P.set(.2, 6.4, 22.5 * rec); cam.L.set(.2, 3.7, 0); }
  else if (v === 'pres') { cam.P.set(TV.px + 2.2, 2.7, 9.6); cam.L.set(TV.px + 1.5, 1.95, 4); }
  else if (v === 'jeu') { cam.dx = -.2; cam.tour = .5; cam.P.set(-.2, 4.6, 17.5 * rec); cam.L.set(-.2, 5.1 * Math.min(1.25, rec), 0); }
  else if (TV.P[v]) { const p = TV.P[v]; cam.P.set(p.x * .8, 2.9, p.z + 6.6); cam.L.set(p.x, 2.2, p.z); }
}
function animerShow(t) {
  if (!TV || plateau?.userData.type !== 'tv') return; const now = performance.now(), pa = now < TV.parle; TV.pr.userData.tick(t, now < TV.geste ? 1 : 0, 0); TV.pr.rotation.y = .55 + (pa ? Math.sin(t * 2.2) * .16 : 0); TV.pr.position.y = .28 + (pa ? Math.abs(Math.sin(t * 8)) * .05 : 0); TV.amb += (.12 - TV.amb) * .006;
  TV.pu.maj(t, TV.amb);
}
/* ---------- Victoire au ralenti : sept plans, un vainqueur, des vaincus ---------- */
let allure = 1, FILM = null;
export function finFilm() { if (!FILM) return; const f = FILM; FILM = null; allure = 1; cam.film = null; cam.fov = 40; f.fin(); }
export function film(ids, all, surPlan) {
  podium(ids, all); const w = pions[ids[0]]; if (!w) return Promise.resolve(); const der = ids.slice(1).map(i => pions[i]).filter(Boolean), y0 = w.g.position.y, x0 = w.g.position.x, z0 = w.g.position.z, D0 = der.map(p => [p.g.position.clone(), p.g.rotation.y]), cx = new T.Vector3(x0, y0, z0); allure = .3; foule.visible = true; joie = new Set([ids[0]]);
  /* k = taille des personnages sur le podium ; le visage est à 2,2 k du sol */
  const k = 1.4;
  const e = q => q * q * (3 - 2 * q), P3 = (p, x, y, z) => p.set(x0 + x * k, y0 + y * k, z0 + z * k);
  const PL = [
    [3600, q => { P3(cam.p, -3 + q * 1.4, .5 + q * .5, 8 - q * 2.6); P3(cam.l, 0, 1.6, 0); }, 34], /* au ras du sol, on avance vers le gagnant */
    [3300, q => { const a = -1.1 + q * 1.5; P3(cam.p, Math.sin(a) * 4.2, 1.7, Math.cos(a) * 4.2); P3(cam.l, 0, 2, 0); }, 32], /* travelling */
    [3200, q => { P3(cam.p, .5 - q * .35, 2.25, 4.4 - q * 1.6); P3(cam.l, 0, 2.2, 0); }, 22], /* gros plan */
    der.length ? [3600, q => { const d = D0[0][0]; cam.p.set(d.x + (2.4 - q * 1.8) * k, d.y + 2.1 * k, d.z + 5.4 * k); cam.l.set(d.x * .8 + x0 * .2, d.y + 1.7 * k, d.z); }, 34, 'perdants'] : [3600, q => { P3(cam.p, 2.6 - q * 1.6, 2.6, 4.2); P3(cam.l, 0, 1.9, 0); }, 34],
    [3600, q => { P3(cam.p, 1.6 - q * 1.2, 2.7, -3.4 - q * .5); P3(cam.l, 0, 1.6, 4); }, 48, 'saut'], /* de dos, face au public */
    [3200, q => { P3(cam.p, -2.6 + q * .8, 1.3 + q * .4, 4.2); P3(cam.l, 0, 2.4, 0); }, 38, 'saut'],
    [4600, q => { P3(cam.p, Math.sin(q * .8 - .4) * 3, .9 + q * 1.8, 5.2 + q * 7); P3(cam.l, 0, 1.5, 0); }, 40]
  ];
  let i = -1, t0 = 0, feu = 0;
  return new Promise(fin => {
    FILM = {fin}; const suivant = now => { i++; t0 = now; if (!PL[i]) { finFilm(); der.forEach((p, k) => { p.g.position.copy(D0[k][0]); p.g.rotation.set(0, D0[k][1], 0); }); w.g.position.y = y0; w.g.rotation.set(0, 0, 0); vue('podium'); return; } C.fov = cam.fov = innerWidth > innerHeight ? PL[i][2] : PL[i][2] + 16; C.updateProjectionMatrix(); surPlan?.(i); confettis(); };
    cam.film = now => {
      if (i < 0 || now - t0 > PL[i][0]) suivant(now); if (!FILM) return; const [ms, f, , act] = PL[i], q = Math.min(1, (now - t0) / ms); f(e(q)); if (act === 'saut') { w.g.position.y = y0 + Math.sin(q * PIx) * 1.5; w.g.rotation.y = Math.sin(q * 2.4) * .5; } else { w.g.position.y = y0; w.g.rotation.y = 0; }
      if (act === 'perdants') der.forEach((p, k) => { p.g.rotation.x = e(q) * .62; p.g.position.y = D0[k][0].y - e(q) * .28; p.g.rotation.y = D0[k][1] + Math.sin(q * 7 + k) * .35; });
      if (now > feu) { feu = now + 420; const a = Math.random() * TAU; eclats(new T.Vector3(x0 + Math.cos(a) * alea(3, 7), alea(3.5, 8), -alea(2, 7)), {c: [['#ffd23d', '#ffffff'], ['#ff4d2e', '#ffd23d'], ['#33d6ff', '#ffffff'], ['#ff5fa2', '#ffd23d']][Math.floor(Math.random() * 4)], n: 42, v: 1.5, haut: 1.3, g: .5, ms: 2400, t: .07}); }
    };
  });
}

/* ========== Le village du Loup-garou ========== */
let vil = null, place = {}, liens = [];
function finVillage() { vil.g.visible = false; vil = null; liens.forEach(jeter); liens = []; Object.values(place).forEach(p => p.tombe && jeter(p.tombe)); place = {}; Object.values(pions).forEach(p => { p.g.visible = true; p.g.rotation.set(0, 0, 0); p.ombreNom && jeter(p.ombreNom); p.ombreNom = null; }); S.environmentIntensity = .75; }
export function villageLG(list) {
  vider(); plateau.userData.type = 'village'; vil = village(list.length); if (!vil.g.parent) S.add(vil.g); vil.g.visible = true; studio.visible = false; ambiance.visible = false; S.background = null; S.fog = new T.Fog('#b9d0dc', 40, 190); env(vil.env[0], x => { if (vil) S.environment = x; }); joueurs(list); vil.nuit(0); vil.E.vN = 0; vil.loups(0); vil.sortilege(null);
  const n = list.length, M = vil.portes.map((p, i) => ({...p, i, e: Math.abs(Math.atan2(Math.sin(p.a + PIx / 2), Math.cos(p.a + PIx / 2)))})).sort((a, b) => a.e - b.e).slice(0, n).map(p => ({...p, s: Math.atan2(Math.sin(p.a + PIx / 2), Math.cos(p.a + PIx / 2))})).sort((a, b) => a.s - b.s), ou = n > 8 ? 2.6 : Math.min(2.3, .52 * n);
  list.forEach((p, i) => { const a = -PIx / 2 + (n > 1 ? i / (n - 1) - .5 : 0) * ou, r = n > 8 ? 6.6 : 5.4, q = new T.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r * .8), o = pions[p.id]; place[p.id] = {q, porte: M[i], r: Math.atan2(-q.x * .55, 9 - q.z)}; o.g.position.copy(q); o.g.rotation.y = place[p.id].r; o.g.scale.setScalar(1.15); o.n = null; o.socle(false); o.g.visible = true;
    const e = new T.Sprite(new T.SpriteMaterial({map: tex(512, 128, (c, w, h) => { c.font = `800 70px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 18; c.lineJoin = 'round'; c.strokeStyle = '#0b1226'; c.strokeText(p.nom, w / 2, h / 2 + 4); c.fillStyle = p.c; c.fillText(p.nom, w / 2, h / 2 + 4); c.fillStyle = '#ffffff66'; c.fillText(p.nom, w / 2, h / 2 + 4); }), depthWrite: false, toneMapped: false})); e.scale.set(2.2, .55, 1); e.position.y = 2.95; o.g.add(e); o.ombreNom = e; });
  vueLG('place', 1);
}
export function vueLG(v, coupe) { cam.suivi = null; cam.orbite = 0; cam.face = 0; cam.tour = 0; cam.dx = 0; cam.fov = 40; const P = place[v?.split?.(':')[1]];
  if (v === 'place') { cam.P.set(0, 3.5, 9.6); cam.L.set(0, 1.15, -3); cam.tour = 1; }
  else if (v === 'haut') { cam.P.set(0, 13, 25); cam.L.set(0, 3, -8); cam.tour = 3; }
  else if (v === 'bois') { cam.P.set(0, 1.9, -2.6); cam.L.set(0, 2.6, -20); cam.tour = 1.4; cam.fov = 34; }
  else if (v === 'feu') { cam.P.set(0, 3.4, 10.5); cam.L.set(0, 3, 0); cam.tour = 1; }
  else if (v === 'lune') { cam.P.set(-3, 2.2, 12); cam.L.set(5.5, 8.6, -10); cam.fov = 48; }
  else if (v.startsWith('joueur:') && P) { cam.P.set(P.q.x * .62, 2.5, P.q.z + 5.6); cam.L.copy(P.q).setY(1.15); }
  else if (v.startsWith('maison:') && P) { const p = P.porte, l = Math.hypot(p.x, p.z); cam.P.set(p.x * (l - 7.5) / l, 2.9, p.z * (l - 7.5) / l); cam.L.set(p.x, 2, p.z); }
  if (coupe) cam.coupe = 1;
}
export const nuitLG = v => vil?.nuit(v), loupsLG = v => vil?.loups(v), sortLG = (k, c, u) => vil?.sortilege(k, c, u);
const trajet = async (p, a, b, ms) => { const r = Math.atan2(b.x - a.x, b.z - a.z); p.marche = 1; await anim(ms, q => { p.g.position.lerpVectors(a, b, q); p.g.rotation.y = r; }); p.marche = 0; };
/* Le soir chacun rentre chez soi ; au matin, ceux qui le peuvent ressortent */
export const rentrer = ids => Promise.all(ids.map(async (id, i) => { const p = pions[id], l = place[id]; if (!p || !l) return; await wait(i * 160); await trajet(p, p.g.position.clone(), new T.Vector3(l.porte.x, 0, l.porte.z), 1900); p.g.visible = false; }));
export const sortir = ids => Promise.all(ids.map(async (id, i) => { const p = pions[id], l = place[id]; if (!p || !l) return; await wait(i * 160); p.g.visible = true; await trajet(p, new T.Vector3(l.porte.x, 0, l.porte.z), l.q, 1900); p.g.rotation.y = l.r; }));
export async function tomber(id) {
  const p = pions[id], l = place[id]; if (!p || !l || l.tombe) return; p.g.visible = true; p.g.position.copy(l.q); p.g.rotation.y = l.r; const t = new T.Group(), m = new T.MeshStandardMaterial({color: '#8d95a0', roughness: .95}), f = new T.Shape(); f.moveTo(-.5, 0); f.lineTo(-.5, .9); f.absarc(0, .9, .5, Math.PI, 0, true); f.lineTo(.5, 0); const b = new T.Mesh(new T.ExtrudeGeometry(f, {depth: .2, bevelSize: .04, bevelThickness: .04, bevelSegments: 2, curveSegments: 16}), m); b.position.z = -.1; b.castShadow = true; t.add(b); const terre = new T.Mesh(new T.SphereGeometry(1, 20, 10), new T.MeshStandardMaterial({color: '#4a3626', roughness: 1})); terre.scale.set(.75, .2, 1); terre.position.z = .75; t.add(terre);
  const ic = new T.Mesh(new T.PlaneGeometry(.6, .6), new T.MeshBasicMaterial({map: new T.TextureLoader().load(icoURL('tombe')), transparent: true, opacity: 0})); ic.visible = false; t.add(ic); t.position.copy(l.q); t.position.y = -1.7; t.rotation.y = l.r; S.add(t); l.tombe = t;
  eclats(l.q, {c: ['#ffffff', '#b9c6ff'], n: 30, v: 2.4, haut: 3}); await anim(1500, q => { p.g.position.y = q * q * 5.5; p.g.rotation.y += .14; p.g.scale.setScalar(1.15 * Math.max(.02, 1 - q * q)); t.position.y = -1.7 * (1 - Math.min(1, q * 1.5)) ** 2; }); p.g.visible = false; secousse = .25;
}
/* Qui vote pour qui : une flèche part de chacun vers sa cible */
export async function flecheLG(de, vers, c) {
  const a = place[de], b = place[vers]; if (!a || !b) return; const A = a.q.clone().setY(2.05), B = b.q.clone().setY(1.75), k = liens.length, m = A.clone().lerp(B, .5); m.y += 1 + A.distanceTo(B) * .18 + (k % 3) * .22; m.z += 1.5; const cu = new T.QuadraticBezierCurve3(A, m, B.add(new T.Vector3((k % 4 - 1.5) * .17, (k % 3) * .16, .55))), g = new T.Group(), ma = new T.MeshBasicMaterial({color: c, toneMapped: false}), tu = new T.TubeGeometry(cu, 40, .055, 8), n = tu.index.count, ob = new T.Mesh(tu, ma), po = new T.Mesh(new T.ConeGeometry(.17, .4, 16), ma); g.add(ob, po); S.add(g); liens.push(g); const up = new T.Vector3(0, 1, 0);
  await anim(620, q => { tu.setDrawRange(0, Math.floor(n * q / 6) * 6); po.position.copy(cu.getPoint(q)); po.quaternion.setFromUnitVectors(up, cu.getTangent(Math.max(.01, q))); }); eclats(B, {c: [c, '#ffffff'], n: 10, v: 1.6, haut: 1.4, ms: 600});
}
export const pancarteLG = L => marquer(L.map(({id, t, c}) => ({n: {p: place[id].q.clone().setY(1.75)}, t, c})));
export function effacerLG() { liens.forEach(jeter); liens = []; marquer([]); }
