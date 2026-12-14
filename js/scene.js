/* Studio TV et plateaux en 3D. */
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {makePerso, dispose} from './perso.js?v=3';
import {creerCarte, activer} from './cartes.js?v=3';
import {modele} from './objets.js?v=3';

const FONT = '"Titan One","Arial Black",sans-serif';
let R, S, C, comp, plateau, studio, pions = {}, anims = new Set(), marques = [], bulbs = [], ambiance, clock = new T.Clock(), joie = new Set(), wall, beams = [], foule;
const cam = {p: new T.Vector3(0, 6, 20), l: new T.Vector3(0, 2, 0), P: new T.Vector3(0, 6, 20), L: new T.Vector3(0, 2, 0), suivi: null, tour: 0, fov: 40};
const wait = ms => new Promise(r => setTimeout(r, ms));
const std = (c, o = {}) => new T.MeshPhysicalMaterial({color: c, roughness: .3, clearcoat: .8, clearcoatRoughness: .15, ...o});

function anim(ms, fn) { const a = {t0: performance.now(), ms, fn}; anims.add(a); return wait(ms).then(() => { if (anims.delete(a)) fn(1); }); }
function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }

export function init(canvas) {
  R = new T.WebGLRenderer({canvas, antialias: true, powerPreference: 'high-performance'});
  R.setPixelRatio(Math.min(devicePixelRatio, 1.5)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1;
  S = new T.Scene(); S.background = new T.Color('#071a24'); S.fog = new T.Fog('#071a24', 34, 75);
  const pm = new T.PMREMGenerator(R); S.environment = pm.fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .3;
  C = new T.PerspectiveCamera(40, 1, .2, 900);
  comp = new EffectComposer(R, new T.WebGLRenderTarget(4, 4, {type: T.HalfFloatType, samples: 4})); comp.addPass(new RenderPass(S, C)); comp.addPass(new UnrealBloomPass(new T.Vector2(512, 512), .2, .5, .97)); comp.addPass(new OutputPass());
  const fit = () => { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); comp.setPixelRatio(R.getPixelRatio()); comp.setSize(w, h); C.aspect = w / h; C.fov = w < h ? 62 : 40; C.updateProjectionMatrix(); }; addEventListener('resize', fit); fit();
  construireStudio();
  R.setAnimationLoop(boucle);
}

function construireStudio() {
  studio = new T.Group(); S.add(studio);
  const sol = new T.Mesh(new T.CircleGeometry(60, 64), std('#0b2a38', {roughness: .22, metalness: .5})); sol.rotation.x = -Math.PI / 2; sol.position.y = -1.25; sol.receiveShadow = true; studio.add(sol);
  for (const [r, h, y, c] of [[14.6, .5, -1, '#ff4d2e'], [13.6, .55, -.5, '#fff3d6'], [12.8, .5, -.05, '#0f4a5c']]) { const m = new T.Mesh(new T.CylinderGeometry(r, r + .25, h, 96), std(c)); m.position.y = y - .2; m.receiveShadow = true; m.castShadow = true; studio.add(m); }
  for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2, b = new T.Mesh(new T.SphereGeometry(.17, 12, 10), new T.MeshStandardMaterial({color: '#fff2c4', emissive: '#ffbe3d', emissiveIntensity: 2})); b.position.set(Math.cos(a) * 14.15, -.66, Math.sin(a) * 14.15); studio.add(b); bulbs.push(b); }
  const draw = (g, w, h) => {
    g.fillStyle = '#0d5c70'; g.fillRect(0, 0, w, h);
    g.save(); g.translate(w / 2, h * .62); for (let i = 0; i < 36; i++) { g.rotate(Math.PI / 18); g.fillStyle = i % 2 ? '#ff4d2e' : '#ff7a2e'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, -w * .0875); g.lineTo(w, w * .0875); g.fill(); } g.restore();
    const gr = g.createRadialGradient(w / 2, h * .6, 50, w / 2, h * .6, w * .52); gr.addColorStop(0, 'rgba(255,200,61,.95)'); gr.addColorStop(.35, 'rgba(255,140,40,.35)'); gr.addColorStop(1, 'rgba(7,26,36,.92)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.font = `230px ${FONT}`;
    [['LAROCHE', h * .37], ['PARTY', h * .7]].forEach(([s, y]) => { g.lineWidth = 56; g.strokeStyle = '#071a24'; g.strokeText(s, w / 2, y + 12); g.lineWidth = 34; g.strokeStyle = '#fff'; g.strokeText(s, w / 2, y); g.fillStyle = s === 'PARTY' ? '#ffc83d' : '#ff4d2e'; g.fillText(s, w / 2, y); });
  };
  wall = new T.Mesh(new T.CylinderGeometry(27, 27, 17, 80, 1, true, Math.PI - 1.15, 2.3), new T.MeshBasicMaterial({side: T.BackSide, toneMapped: false, color: '#ffffff'})); wall.position.y = 8.2; studio.add(wall);
  const poser = () => { const t = tex(3072, 900, draw); t.wrapS = T.RepeatWrapping; t.repeat.x = -1; t.offset.x = 1; wall.material.map = t; wall.material.needsUpdate = true; };
  document.fonts.load(`40px ${FONT}`).then(poser, poser);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const p = new T.Mesh(new T.CylinderGeometry(.35, .35, 18, 20), new T.MeshStandardMaterial({color: '#fff', emissive: ['#ffc83d', '#ff4d2e', '#19c3c8'][i], emissiveIntensity: 1.2})); const a = s * (1.25 + i * .12); p.position.set(Math.sin(a) * 26, 7.6, -Math.cos(a) * 26); studio.add(p); }
  // projecteurs
  const key = new T.SpotLight('#fff0d8', 620, 60, .62, .5, 2); key.position.set(9, 23, 15); key.target.position.set(0, 0, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.camera.near = 8; key.shadow.camera.far = 50; studio.add(key, key.target);
  for (const [c, x, z] of [['#33d6ff', -17, 6], ['#ff5a3c', 17, -4], ['#ffd27a', 0, -16]]) { const l = new T.SpotLight(c, 300, 60, .7, .8, 2); l.position.set(x, 18, z); studio.add(l, l.target); }
  ambiance = new T.HemisphereLight('#cfefff', '#2a1d1a', .55); S.add(ambiance);
  const bt = tex(8, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
  for (let i = 0; i < 6; i++) { const geo = new T.ConeGeometry(2.6, 22, 32, 1, true); geo.translate(0, -11, 0); const b = new T.Mesh(geo, new T.MeshBasicMaterial({map: bt, color: ['#ffc83d', '#33d6ff', '#ff6a4d'][i % 3], transparent: true, opacity: .2, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false})); b.position.set((i - 2.5) * 7, 19, -15); b.userData.i = i; studio.add(b); beams.push(b); }
  // public
  const n = 130, dm = new T.Object3D(); foule = new T.InstancedMesh(new T.CapsuleGeometry(.55, .8, 4, 10), new T.MeshStandardMaterial({color: '#fff', roughness: .8}), n); foule.userData.p = [];
  for (let i = 0; i < n; i++) { const row = i % 3, a = -1.9 + (i / n) * 3.8, r = 20 + row * 2.2, x = Math.sin(a + Math.PI) * r, z = -Math.cos(a + Math.PI) * r * .95; foule.userData.p.push([x, -.9 + row * .55, z, Math.random() * 6]); dm.position.set(x, 0, z); dm.updateMatrix(); foule.setMatrixAt(i, dm.matrix); foule.setColorAt(i, new T.Color(['#123947', '#17485a', '#3b2a35', '#0f2c38'][i % 4])); }
  studio.add(foule);
}

/* Si la machine peine, on baisse la définition plutôt que la fluidité */
let rT = 0, rN = 0;
function regler(now) { if (document.hidden) { rT = 0; return; } if (!rT) { rT = now; rN = 0; return; } if (++rN < 90) return; const ms = (now - rT) / rN, r = R.getPixelRatio(); rT = now; rN = 0; if (ms > 34 && ms < 400 && r > .7) { R.setPixelRatio(Math.max(.7, r * .8)); comp.setPixelRatio(R.getPixelRatio()); comp.setSize(innerWidth, innerHeight); R.setSize(innerWidth, innerHeight, false); } }
const tmp = new T.Object3D(), v1 = new T.Vector3(), v2 = new T.Vector3();
function boucle() {
  const now = performance.now(), t = clock.getElapsedTime();
  for (const a of anims) { const k = Math.min(1, (now - a.t0) / a.ms); a.fn(k); if (k >= 1) anims.delete(a); }
  for (const id in pions) pions[id].g.userData.tick(t, joie.has(id) ? 1 : 0, pions[id].marche);
  bulbs.forEach((b, i) => { b.material.emissiveIntensity = (Math.floor(t * 6) + i) % 4 < 2 ? 2.4 : .5; });
  beams.forEach(b => { b.rotation.z = Math.sin(t * .5 + b.userData.i) * .35; b.rotation.x = .35 + Math.cos(t * .4 + b.userData.i * 2) * .2; });
  foule.userData.p.forEach((p, i) => { tmp.position.set(p[0], p[1] + Math.abs(Math.sin(t * (joie.size ? 6 : 1.6) + p[3])) * (joie.size ? .7 : .12), p[2]); tmp.updateMatrix(); foule.setMatrixAt(i, tmp.matrix); }); foule.instanceMatrix.needsUpdate = true;
  plateau?.userData.tourne?.forEach(o => { o.rotation.y = t * (o.userData.v || 1); if (o.userData.y != null) o.position.y = o.userData.y + Math.sin(t * 2 + o.position.x) * .12; });
  if (mer) mer.tick(t);
  marques.forEach(m => { m.position.y = m.userData.y + Math.sin(t * 4) * .12; });
  if (cam.suivi && pions[cam.suivi]) {
    const p = pions[cam.suivi]; p.g.getWorldPosition(v1);
    if (mer && p.dir) { const d = p.vd ||= p.dir.clone(); d.lerp(p.dir, .05).normalize(); if (cam.face) { cam.P.copy(v1).addScaledVector(d, 3.5); cam.P.x -= d.z * 1.5; cam.P.z += d.x * 1.5; cam.P.y += 1.55; cam.L.copy(v1); cam.L.y += 1; } else { cam.P.copy(v1).addScaledVector(d, -6.2); cam.P.y += 3.5; cam.L.copy(v1).addScaledVector(d, 3.4); cam.L.y += .9; } cam.P.y = Math.max(cam.P.y, mer.hauteur(cam.P.x, cam.P.z) + 1.1); }
    else { cam.P.set(v1.x * .82, v1.y + 7.6, v1.z + 9.6); cam.L.copy(v1).add(v2.set(0, .5, -.6)); }
  } else if (cam.orbite) { const a = t * .05 + cam.orbite; cam.P.set(Math.cos(a) * 84, 42, Math.sin(a) * 84); }
  else if (cam.tour) { cam.P.x = Math.sin(t * .16) * cam.tour + (cam.dx || 0); }
  if (cam.coupe || (mer && cam.p.distanceTo(cam.P) > 26)) { cam.coupe = 0; cam.p.copy(cam.P); cam.l.copy(cam.L); }
  cam.p.lerp(cam.P, .06); cam.l.lerp(cam.L, .075); if (innerWidth > innerHeight && Math.abs(C.fov - cam.fov) > .05) { C.fov += (cam.fov - C.fov) * .08; C.updateProjectionMatrix(); } C.position.copy(cam.p); if (secousse > .004) { C.position.x += (Math.random() - .5) * secousse; C.position.y += (Math.random() - .5) * secousse; secousse *= .92; } C.lookAt(cam.l);
  if (mer) mer.ombre(cam.orbite ? v2.set(0, 4, 0) : cam.suivi ? v1 : v2.set(0, 2, 36), cam.orbite ? 64 : cam.suivi ? 24 : 34);
  regler(now);
  comp.render();
}

/* ---------- Plateaux ---------- */
function vider() { if (chef) { dispose(chef); chef = null; } if (mer) mer.g.visible = false; mer = null; ambiance.visible = studio.visible = true; S.background = new T.Color('#071a24'); S.fog = new T.Fog('#071a24', 34, 75); S.environmentIntensity = .3; if (plateau) { Object.values(pions).forEach(p => S.add(p.g)); dispose(plateau); } plateau = new T.Group(); plateau.userData.tourne = []; S.add(plateau); marquer([]); }
const label = (txt, c = '#fff', bg = null) => tex(512, 256, (g, w, h) => { g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 150; g.font = `${s}px ${FONT}`; while (g.measureText(txt).width > w - 40) { s -= 6; g.font = `${s}px ${FONT}`; } if (bg) { g.lineWidth = 26; g.lineJoin = 'round'; g.strokeStyle = bg; g.strokeText(txt, w / 2, h / 2); } g.fillStyle = c; g.fillText(txt, w / 2, h / 2); });
function poserTexte(txt, x, y, z, w, rot = 0, c = '#fff') { const m = new T.Mesh(new T.PlaneGeometry(w, w / 2), new T.MeshBasicMaterial({map: label(txt, c), transparent: true, depthWrite: false})); m.rotation.set(-Math.PI / 2, 0, rot); m.position.set(x, y, z); plateau.add(m); return m; }

/* La grande île est construite une seule fois puis réutilisée (salon et jeu de plateau). */
let mer = null, N0 = null;
function nature(k = 'ile') { mer = creerCarte(k); activer(mer); if (!mer.g.parent) S.add(mer.g); mer.g.visible = true; studio.visible = false; ambiance.visible = false; S.background = null; S.fog = new T.Fog(...(mer.fog || ['#8fc0dc', 90, 420])); S.environmentIntensity = .22; N0 = mer.N; }
export function ile(k = 'ile') { if (plateau?.userData.type !== 'ile' || mer?.k !== k) { vider(); nature(k); plateau.userData.type = 'ile'; } return mer.N; }
export const plan = () => mer.plan;
/* Un événement à l'écran : l'objet arrive, et le joueur part avec, devant ou dans le sol */
let happ = null;
export async function happening(id, key, N, mode, nom) {
  const p = pions[id], c = N[key], a = p.g.position.clone(), d = (p.dir || c.dir).clone(), o = modele(nom, mer.k), gros = {tram: .55, metro: .55, lila: .8, yeti: .8, avalanche: .9, dragon: .9, taxi: .75, lave: .8}[nom] || (nom.startsWith('p:') ? .68 : .95), ech = p.g.scale.x; S.add(o); o.scale.setScalar(gros); if (nom === 'lila' && mer.lila) mer.lila.visible = false; if (nom === 'lila') o.userData.barrit = 1;
  const t = () => clock.getElapsedTime(), cote = new T.Vector3(-d.z, 0, d.x), b = c.p.clone(), tete = h => o.rotation.set(0, Math.atan2(h.x, h.z), 0), arc = 2.6 + a.distanceTo(b) * .24; vue(id); happ = id;
  try {
    if (mode === 'trou') {
      o.position.copy(a); o.scale.setScalar(.01); await anim(500, q => { o.scale.setScalar(gros * Math.max(.01, q)); o.userData.tick(t(), 0); }); await anim(1300, q => { p.g.position.y = a.y - q * q * 2.4; p.g.rotation.y += .12; p.g.position.x = a.x + Math.sin(q * 26) * .08; }); await anim(250, q => { o.scale.setScalar(gros * Math.max(.01, 1 - q)); });
      placer(id, key, N); cam.coupe = 1; const y = p.g.position.y; await anim(900, q => { p.g.position.y = y + (1 - q * q) * 9; p.g.rotation.x = (1 - q) * 6; }); p.g.rotation.x = 0; return;
    }
    if (mode === 'poursuite') {
      const L = 1.15, fuite = b.clone().sub(a).setY(0); if (fuite.lengthSq() < .1) fuite.copy(d).negate(); fuite.normalize(); const s = a.clone().addScaledVector(fuite, -9); s.y = Math.max(a.y, mer.hauteur(s.x, s.z)); tete(fuite); await anim(1100, q => { o.position.lerpVectors(s, a, q * .86); o.position.y += Math.abs(Math.sin(q * 12)) * .12; if (['lave', 'avalanche', 'tonneau', 'comte', 'noixcoco'].includes(nom)) o.rotation.x = q * 9; o.userData.tick(t(), 1.4); });
      p.marche = 1.6; const A = Math.atan2(fuite.x, fuite.z); await anim(1700, q => { p.g.position.lerpVectors(a, b, q); p.g.position.y += Math.abs(Math.sin(q * PIx * 7)) * .55; p.g.rotation.y = A; o.position.copy(p.g.position).addScaledVector(fuite, -1.9 - q * L); o.position.y = Math.max(mer.hauteur(o.position.x, o.position.z), p.g.position.y - .6); o.userData.tick(t(), 1.6); }); p.marche = 0; placer(id, key, N); await anim(600, q => { o.position.addScaledVector(fuite, -.12); o.scale.setScalar(gros * Math.max(.01, 1 - q)); }); return;
    }
    if (mode === 'porte') {
      const s = a.clone().addScaledVector(d, -11).addScaledVector(cote, 2.5); s.y = a.y + .4; const h = a.clone().sub(s); tete(h); await anim(1150, q => { o.position.lerpVectors(s, a, 1 - (1 - q) ** 2); o.userData.tick(t(), 1.4); });
      const v = b.clone().sub(a).setY(0).normalize(), bx = new T.Box3().setFromObject(o), dos = nom === 'liane' || nom === 'telesiege' || nom === 'lustre' || nom === 'lanterne' || nom === 'grue' || nom === 'aigle' || nom === 'perroquet' || nom === 'pigeon' || nom === 'chauvesouris' ? -.2 : Math.min(2.4, (bx.max.y - o.position.y) * .8); if (dos < 0) { o.position.y += 1.1; if (['aigle', 'perroquet', 'pigeon', 'chauvesouris', 'grue'].includes(nom)) o.scale.setScalar(2.4); }
      tete(v); joie.add(id); await anim(1900, q => { const e = q * q * (3 - 2 * q), y = Math.sin(e * PIx) * arc; p.g.position.lerpVectors(a, b, e); p.g.position.y += y + Math.max(0, dos) * Math.min(1, q * 8) * Math.min(1, (1 - q) * 8); p.g.rotation.y = o.rotation.y; o.position.lerpVectors(a, b, e); o.position.y += y + (dos < 0 ? 1.15 : 0); o.userData.tick(t(), 1.5); }); joie.delete(id);
      placer(id, key, N); await anim(900, q => { o.position.addScaledVector(v, .16); o.position.y += dos < 0 ? .12 : .02; o.scale.setScalar(o.scale.x * .965); o.userData.tick(t(), 1.5); }); return;
    }
    /* percute */
    const s = nom === 'lustre' || nom === 'horloge' || nom === 'noixcoco' ? a.clone().add(new T.Vector3(0, 9, 0)) : a.clone().addScaledVector(d, 11).addScaledVector(cote, 2), h = a.clone().sub(s); h.y = 0; if (h.lengthSq() > 1) tete(h); await anim(nom === 'lila' ? 1500 : 950, q => { o.position.lerpVectors(s, a, q * q * (h.lengthSq() > 1 ? .9 : .93)); if (['comte', 'noixcoco', 'hache', 'baguette', 'boulet'].includes(nom)) o.rotation.x = q * 14; o.userData.tick(t(), 1.6); if (nom === 'lila') secousse = .1; }); secousse = .35;
    const tr = b.distanceTo(a) < .3; await anim(1350, q => { p.g.position.lerpVectors(a, b, q); p.g.position.y += Math.sin(q * PIx) * (tr ? 2 : arc); p.g.rotation.x = -q * PIx * 4; p.g.rotation.z = Math.sin(q * 9) * .3; o.userData.tick(t(), 1); }); p.g.rotation.x = p.g.rotation.z = 0; placer(id, key, N); secousse = .2; await anim(650, q => { o.position.addScaledVector(h.lengthSq() > 1 ? h.clone().normalize() : d, .14); o.scale.setScalar(gros * Math.max(.01, 1 - q * q)); });
  } finally { happ = null; p.marche = 0; p.g.rotation.x = p.g.rotation.z = 0; dispose(o); if (mer?.lila) mer.lila.visible = true; p.g.scale.setScalar(ech); }
}
/* Le méchant de la carte se plante devant un joueur ; rappeler avec null pour le renvoyer */
let chef = null;
export async function boss(id, nom, s = 1.9) {
  if (chef) { const c = chef; chef = null; await anim(700, q => { c.position.y -= .12; c.scale.setScalar(Math.max(.01, c.userData.s * (1 - q))); }); dispose(c); } if (!nom || !mer) return;
  const p = pions[id], d = p.dir.clone().setY(0).normalize(), o = modele(nom, mer.k), b = p.g.position.clone().addScaledVector(d, 7.4); b.y = Math.max(p.g.position.y, mer.hauteur(b.x, b.z)); o.userData.s = s; o.scale.setScalar(s); o.rotation.y = Math.atan2(-d.x, -d.z); S.add(o); chef = o; vue(id); await anim(900, q => { o.position.copy(b); o.position.y += (1 - q) ** 2 * 12; o.userData.tick(clock.getElapsedTime(), 0); }); secousse = .5;
  const f = () => { if (chef === o) { o.userData.tick(clock.getElapsedTime(), 0); requestAnimationFrame(f); } }; f();
}
/* Lila mange des cases : elles disparaissent jusqu'à ce que quelqu'un tombe dans le trou */
export async function manger(i, N) {
  const c = N['c' + i], d = c.dir, o = modele('lila', mer.k), v = new T.Vector3(-d.z, 0, d.x), a = c.p.clone().addScaledVector(v, 10), s = .78, h = p => Math.max(c.p.y, mer.hauteur(p.x, p.z)); if (mer.lila) mer.lila.visible = false; o.scale.setScalar(s); o.rotation.y = Math.atan2(-v.x, -v.z); S.add(o);
  cam.suivi = null; cam.orbite = cam.tour = cam.face = 0; cam.coupe = 1; cam.P.copy(c.p).addScaledVector(d, -7).addScaledVector(v, -3); cam.P.y = Math.max(c.p.y, mer.hauteur(cam.P.x, cam.P.z)) + 4; cam.L.copy(c.p); cam.L.y += 1;
  await anim(1500, q => { o.position.copy(a).addScaledVector(v, -q * 8); o.position.y = h(o.position); o.userData.tick(clock.getElapsedTime(), 1.2); secousse = .06; }); const y = c.m.position.y; await anim(900, q => { o.rotation.x = Math.sin(q * PIx) * .35; c.m.scale.setScalar(Math.max(.01, 1 - q)); c.m.position.y = y + q * .9; }); c.m.visible = false; c.m.position.y = y; c.m.scale.setScalar(1); secousse = .4;
  await anim(1200, q => { o.position.addScaledVector(v, .09); o.position.y = h(o.position); o.scale.setScalar(s * (1 + q * .12)); o.userData.tick(clock.getElapsedTime(), 1); }); dispose(o); if (mer?.lila) mer.lila.visible = true;
}
export const trous = (L, N) => { for (const k in N) if (N[k].m) N[k].m.visible = !L.includes(N[k].i); };
let secousse = 0; const PIx = Math.PI;
/* Le salon : la bande sur la plage, devant la montagne */
export function salon(list) {
  if (plateau?.userData.type !== 'salon') { vider(); nature(); plateau.userData.type = 'salon'; } plateau.userData.noms?.forEach(dispose); plateau.userData.noms = []; joueurs(list); const n = list.length;
  list.forEach((p, i) => { const o = pions[p.id], k = i - (n - 1) / 2, e = Math.min(1.5, 9.5 / Math.max(n, 1)), dec = n > 6 && i % 2 ? -1.3 : 0, x = k * e - 1.1, z = 49.5 - Math.abs(k) * .16 + dec; o.g.position.set(x, mer.hauteur(x, z) + .02, z); o.g.rotation.y = -k * .06 + .08; o.g.scale.setScalar(.95); o.n = null; o.socle(false); const t = new T.Sprite(new T.SpriteMaterial({map: label(p.nom, '#fff', '#0b2a38'), depthTest: false})); t.scale.set(1.3, .65, 1); t.position.set(x, o.g.position.y - .12 + (dec ? .15 : 0), z + .6); t.renderOrder = 8; t.visible = false; plateau.add(t); plateau.userData.noms.push(t); });
  joie.clear(); vue('salon');
}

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
export function lobby(list) { vider(); joueurs(list); Object.values(pions).forEach(p => { p.socle(true); }); const n = list.length; list.forEach((p, i) => { const g = pions[p.id].g, e = Math.min(2.5, 17 / Math.max(n, 1)); g.position.set((i - (n - 1) / 2) * e, .28, 3 - Math.abs(i - (n - 1) / 2) * .45); g.rotation.y = -(i - (n - 1) / 2) * .07; g.scale.setScalar(1.28); const t = new T.Mesh(new T.PlaneGeometry(2, 1), new T.MeshBasicMaterial({map: label(p.nom, '#fff', '#071a24'), transparent: true, depthWrite: false})); t.position.set(g.position.x, .42, g.position.z + 1.3); t.rotation.x = -.35; t.renderOrder = 5; plateau.add(t); pions[p.id].n = null; }); joie.clear(); vue('lobby'); }
export function podium(ids, all) { vider(); joueurs(all); Object.values(pions).forEach(p => p.socle(true)); const H = [2.5, 1.7, 1], X = [0, -3, 3]; ids.forEach((id, i) => { const g = pions[id]?.g; if (!g) return; if (i < 3) { const b = new T.Mesh(new RoundedBoxGeometry(2.7, H[i], 2.3, 4, .12), std(['#ffc83d', '#dfe6ea', '#e08a4f'][i], {metalness: .5})); b.position.set(X[i], H[i] / 2 + .1, 0); b.castShadow = b.receiveShadow = true; plateau.add(b); const t = new T.Mesh(new T.PlaneGeometry(2, 1), new T.MeshBasicMaterial({map: label(String(i + 1), '#0b2a38'), transparent: true})); t.position.set(X[i], H[i] / 2 + .1, 1.17); plateau.add(t); g.position.set(X[i], H[i] + .26, 0); g.scale.setScalar(1.2); } else { g.position.set((i - 3) * 2 - (ids.length - 4), .28, 3.4); g.scale.setScalar(.95); } g.rotation.y = 0; }); joie = new Set(ids.slice(0, 1)); vue('podium'); confettis(); }
const groupe = k => [[0, 0], [-.42, .25], [.42, .25], [-.25, -.42], [.3, -.42], [0, .55], [-.6, -.1], [.6, -.1]][k % 8];
function slot(id, key) { const o = Object.entries(pions).filter(([i, p]) => i !== id && p.n === key).length; return groupe(o); }
const decale = (k, d, e = 1.15) => new T.Vector3(-d.z * k[0] * e + d.x * k[1] * e, 0, d.x * k[0] * e + d.z * k[1] * e);
export function placer(id, key, N) { const p = pions[id]; if (!p || !mer) return; const k = slot(id, key), c = N[key]; p.n = key; p.dir = c.dir.clone(); p.vd = null; p.socle(false); p.g.scale.setScalar(.6); p.g.position.copy(c.p).add(decale(k, c.dir)); p.g.rotation.y = Math.atan2(c.dir.x, c.dir.z); }
export async function marcher(id, chemin, N, pas) {
  const p = pions[id]; if (cam.suivi !== id || cam.face) vue(id); p.marche = 1; p.g.scale.setScalar(.6);
  for (let i = 0; i < chemin.length; i++) {
    const key = chemin[i], last = i === chemin.length - 1; if (last) p.n = null; const k = last ? slot(id, key) : [0, 0], c = N[key], a = p.g.position.clone(), b = c.p.clone().add(decale(k, c.dir)), r0 = p.g.rotation.y, r1 = Math.atan2(b.x - a.x, b.z - a.z), dr = Math.atan2(Math.sin(r1 - r0), Math.cos(r1 - r0)); p.n = last ? key : null; p.dir = c.dir.clone(); pas?.();
    await anim(chemin.length > 7 ? 300 : 430, q => { p.g.position.lerpVectors(a, b, q); p.g.rotation.y = r0 + dr * Math.min(1, q * 3); });
  }
  p.marche = 0; p.g.rotation.y = Math.atan2(p.dir.x, p.dir.z);
}
/* Tourbillon : emporte un joueur sur une autre case */
export async function envoler(id, key, N) { const p = pions[id], a = p.g.position.clone(); vue(id); await anim(1100, q => { p.g.position.y = a.y + q * q * 9; p.g.rotation.y += .35; }); placer(id, key, N); cam.coupe = 1; const b = p.g.position.y; await anim(900, q => { p.g.position.y = b + (1 - q) ** 2 * 8; p.g.rotation.y += (1 - q) * .3; }); p.g.rotation.y = Math.atan2(p.dir.x, p.dir.z); }
export function parts(id, liste, cats) { const g = pions[id]?.g; if (!g) return; liste.forEach(k => { if (g.userData.parts[k]) return; const m = new T.Mesh(new T.CylinderGeometry(1.02, 1.02, .2, 12, 1, false, k * Math.PI / 3, Math.PI / 3 - .07), std(cats[k].c, {emissive: cats[k].c, emissiveIntensity: .35})); m.position.y = -.08; m.castShadow = true; g.add(m); g.userData.parts[k] = m; }); }
export function fete(id, ms = 1800) { joie.add(id); setTimeout(() => joie.delete(id), ms); }

/* ---------- Dé, marques, caméra ---------- */
let de = null; const FACE = {1: [0, 0, Math.PI / 2], 6: [0, 0, -Math.PI / 2], 2: [0, 0, 0], 5: [Math.PI, 0, 0], 3: [-Math.PI / 2, 0, 0], 4: [Math.PI / 2, 0, 0]};
export async function lancer(n, id) {
  if (!de) { const pip = k => new T.MeshPhysicalMaterial({roughness: .2, clearcoat: 1, map: tex(256, 256, (g, w) => { g.fillStyle = '#ff4d2e'; g.fillRect(0, 0, w, w); g.fillStyle = '#fff'; const P = {1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [0, 2], [2, 0], [2, 2]], 5: [[0, 0], [0, 2], [2, 0], [2, 2], [1, 1]], 6: [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]]}; P[k].forEach(([x, y]) => { g.beginPath(); g.arc(58 + x * 70, 58 + y * 70, 25, 0, 7); g.fill(); }); })}); const g = new RoundedBoxGeometry(1.5, 1.5, 1.5, 5, .2); de = new T.Mesh(g, [1, 6, 2, 5, 3, 4].map(pip)); de.castShadow = true; S.add(de); }
  de.visible = true; de.scale.setScalar(mer ? .62 : 1); de.rotation.order = 'YXZ'; const q = pions[id]?.g.position.clone() || new T.Vector3(), D = mer && pions[id]?.dir, e = D ? q.clone().add(new T.Vector3(D.x * 2.6 - D.z * 1.1, 1.5, D.z * 2.6 + D.x * 1.1)) : q.clone().add(new T.Vector3(q.x > 0 ? -2.1 : 2.1, .85, 1.4)), ra = D ? Math.atan2(-D.x, -D.z) : 0, [x, y, z] = FACE[n], tours = 2 + Math.floor(Math.random() * 2);
  await anim(1150, k => { const r = 1 - k, b = Math.abs(Math.cos(k * k * Math.PI * 2.5)) * r * r * 7; D ? de.position.set(e.x - D.x * r * 4, e.y + b * .6, e.z - D.z * r * 4) : de.position.set(e.x - r * 4, e.y + b, e.z + r * 3); de.rotation.set(x + r * tours * 6.283, y + ra + r * 4, z + r * tours * 6.283); });
  await wait(650); setTimeout(() => { if (de) de.visible = false; }, 900);
}
export function marquer(list) {
  marques.forEach(m => dispose(m)); marques = [];
  list.forEach(({n, t, c}) => { const s = new T.Sprite(new T.SpriteMaterial({map: tex(256, 256, (g, w) => { g.beginPath(); g.arc(128, 128, 108, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 22; g.strokeStyle = c || '#ff4d2e'; g.stroke(); g.fillStyle = '#0b2a38'; g.font = `140px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 128, 136); }), depthTest: false})); s.scale.setScalar(1.35); s.position.copy(n.p); s.userData.y = n.p.y + 1.5; s.renderOrder = 9; S.add(s); marques.push(s); });
}
export function vue(v) {
  cam.suivi = null; cam.tour = 0; cam.dx = 0; cam.orbite = 0; cam.face = 0; cam.fov = 40;
  if (v === 'lobby') { cam.P.set(0, 4.6, 17.5); const d = innerWidth > 760 ? 1.9 : 0; cam.P.y = 4.2; cam.L.set(d, 2.2, 0); cam.dx = d; cam.tour = 1.2; }
  else if (v === 'salon') { const d = innerWidth > 900; cam.P.set(0, 2.5, d ? 63 : 67); cam.L.set(d ? .5 : 0, d ? 3.95 : 3, 48); cam.dx = d ? .5 : 0; cam.tour = .8; cam.fov = 54; }
  else if (v === 'podium') { cam.P.set(0, 4.2, 14); cam.L.set(0, 3.2, 0); cam.tour = 3; }
  else if (v === 'large') { cam.orbite = Math.PI * .5 - clock.getElapsedTime() * .05; cam.L.set(0, 6, 0); cam.coupe = 1; }
  else if (v.startsWith('face:')) { cam.suivi = v.slice(5); cam.face = 1; cam.coupe = 1; }
  else if (v === 'fond') { cam.P.set(0, 7, 23); cam.L.set(0, 5, 0); cam.tour = 4; }
  else cam.suivi = v;
}
export function confettis() {
  const n = 260, m = new T.InstancedMesh(new T.PlaneGeometry(.22, .34), new T.MeshBasicMaterial({side: T.DoubleSide}), n), d = [...Array(n)].map((_, i) => { m.setColorAt(i, new T.Color(['#ffc83d', '#ff4d2e', '#33d6ff', '#fff', '#ff5fa2'][i % 5])); return [(Math.random() - .5) * 24, 9 + Math.random() * 12, (Math.random() - .5) * 12, Math.random() * 6, 2 + Math.random() * 2]; }); S.add(m);
  anim(6000, k => { d.forEach((p, i) => { tmp.position.set(p[0] + Math.sin(k * 14 + p[3]), p[1] - k * 6 * p[4], p[2]); tmp.rotation.set(k * 20 + p[3], k * 14, p[3]); tmp.updateMatrix(); m.setMatrixAt(i, tmp.matrix); }); tmp.rotation.set(0, 0, 0); m.instanceMatrix.needsUpdate = true; if (k >= 1) { m.geometry.dispose(); m.material.dispose(); m.removeFromParent(); } });
}
