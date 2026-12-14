/* Studio TV et plateaux en 3D. */
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {makePerso, dispose} from './perso.js';

const FONT = '"Titan One","Arial Black",sans-serif';
let R, S, C, comp, plateau, studio, pions = {}, anims = new Set(), marques = [], bulbs = [], clock = new T.Clock(), joie = new Set(), wall, beams = [], foule;
const cam = {p: new T.Vector3(0, 6, 20), l: new T.Vector3(0, 2, 0), P: new T.Vector3(0, 6, 20), L: new T.Vector3(0, 2, 0), suivi: null, tour: 0};
const wait = ms => new Promise(r => setTimeout(r, ms));
const std = (c, o = {}) => new T.MeshPhysicalMaterial({color: c, roughness: .3, clearcoat: .8, clearcoatRoughness: .15, ...o});

function anim(ms, fn) { const a = {t0: performance.now(), ms, fn}; anims.add(a); return wait(ms).then(() => { if (anims.delete(a)) fn(1); }); }
function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }

export function init(canvas) {
  R = new T.WebGLRenderer({canvas, antialias: true, powerPreference: 'high-performance'});
  R.setPixelRatio(Math.min(devicePixelRatio, 1.5)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1;
  S = new T.Scene(); S.background = new T.Color('#071a24'); S.fog = new T.Fog('#071a24', 34, 75);
  const pm = new T.PMREMGenerator(R); S.environment = pm.fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .3;
  C = new T.PerspectiveCamera(40, 1, .1, 140);
  comp = new EffectComposer(R); comp.addPass(new RenderPass(S, C)); comp.addPass(new UnrealBloomPass(new T.Vector2(512, 512), .2, .5, .97)); comp.addPass(new OutputPass());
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
  wall = new T.Mesh(new T.CylinderGeometry(27, 27, 17, 80, 1, true, Math.PI - 1.15, 2.3), new T.MeshBasicMaterial({side: T.BackSide, toneMapped: false, color: '#d8d8d8'})); wall.position.y = 8.2; studio.add(wall);
  const poser = () => { const t = tex(3072, 900, draw); t.wrapS = T.RepeatWrapping; t.repeat.x = -1; t.offset.x = 1; wall.material.map = t; wall.material.needsUpdate = true; };
  document.fonts.load(`40px ${FONT}`).then(poser, poser);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const p = new T.Mesh(new T.CylinderGeometry(.35, .35, 18, 20), new T.MeshStandardMaterial({color: '#fff', emissive: ['#ffc83d', '#ff4d2e', '#19c3c8'][i], emissiveIntensity: 1.2})); const a = s * (1.25 + i * .12); p.position.set(Math.sin(a) * 26, 7.6, -Math.cos(a) * 26); studio.add(p); }
  // projecteurs
  const key = new T.SpotLight('#fff0d8', 620, 60, .62, .5, 2); key.position.set(9, 23, 15); key.target.position.set(0, 0, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.camera.near = 8; key.shadow.camera.far = 50; studio.add(key, key.target);
  for (const [c, x, z] of [['#33d6ff', -17, 6], ['#ff5a3c', 17, -4], ['#ffd27a', 0, -16]]) { const l = new T.SpotLight(c, 300, 60, .7, .8, 2); l.position.set(x, 18, z); studio.add(l, l.target); }
  S.add(new T.HemisphereLight('#cfefff', '#2a1d1a', .55));
  const bt = tex(8, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); });
  for (let i = 0; i < 6; i++) { const geo = new T.ConeGeometry(2.6, 22, 32, 1, true); geo.translate(0, -11, 0); const b = new T.Mesh(geo, new T.MeshBasicMaterial({map: bt, color: ['#ffc83d', '#33d6ff', '#ff6a4d'][i % 3], transparent: true, opacity: .2, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false})); b.position.set((i - 2.5) * 7, 19, -15); b.userData.i = i; studio.add(b); beams.push(b); }
  // public
  const n = 130, dm = new T.Object3D(); foule = new T.InstancedMesh(new T.CapsuleGeometry(.55, .8, 4, 10), new T.MeshStandardMaterial({color: '#fff', roughness: .8}), n); foule.userData.p = [];
  for (let i = 0; i < n; i++) { const row = i % 3, a = -1.9 + (i / n) * 3.8, r = 20 + row * 2.2, x = Math.sin(a + Math.PI) * r, z = -Math.cos(a + Math.PI) * r * .95; foule.userData.p.push([x, -.9 + row * .55, z, Math.random() * 6]); dm.position.set(x, 0, z); dm.updateMatrix(); foule.setMatrixAt(i, dm.matrix); foule.setColorAt(i, new T.Color(['#123947', '#17485a', '#3b2a35', '#0f2c38'][i % 4])); }
  studio.add(foule);
}

const tmp = new T.Object3D(), v1 = new T.Vector3(), v2 = new T.Vector3();
function boucle() {
  const now = performance.now(), t = clock.getElapsedTime();
  for (const a of anims) { const k = Math.min(1, (now - a.t0) / a.ms); a.fn(k); if (k >= 1) anims.delete(a); }
  for (const id in pions) pions[id].g.userData.tick(t, joie.has(id) ? 1 : 0);
  bulbs.forEach((b, i) => { b.material.emissiveIntensity = (Math.floor(t * 6) + i) % 4 < 2 ? 2.4 : .5; });
  beams.forEach(b => { b.rotation.z = Math.sin(t * .5 + b.userData.i) * .35; b.rotation.x = .35 + Math.cos(t * .4 + b.userData.i * 2) * .2; });
  foule.userData.p.forEach((p, i) => { tmp.position.set(p[0], p[1] + Math.abs(Math.sin(t * (joie.size ? 6 : 1.6) + p[3])) * (joie.size ? .7 : .12), p[2]); tmp.updateMatrix(); foule.setMatrixAt(i, tmp.matrix); }); foule.instanceMatrix.needsUpdate = true;
  plateau?.userData.tourne?.forEach(o => { o.rotation.y = t * (o.userData.v || 1); if (o.userData.y != null) o.position.y = o.userData.y + Math.sin(t * 2 + o.position.x) * .12; });
  marques.forEach(m => { m.position.y = m.userData.y + Math.sin(t * 4) * .12; });
  if (cam.suivi && pions[cam.suivi]) { pions[cam.suivi].g.getWorldPosition(v1); cam.P.set(v1.x * .82, v1.y + 7.6, v1.z + 9.6); cam.L.copy(v1).add(v2.set(0, .5, -.6)); }
  else if (cam.tour) { cam.P.x = Math.sin(t * .16) * cam.tour + (cam.dx || 0); }
  cam.p.lerp(cam.P, .045); cam.l.lerp(cam.L, .06); C.position.copy(cam.p); C.lookAt(cam.l);
  comp.render();
}

/* ---------- Plateaux ---------- */
function vider() { if (plateau) { Object.values(pions).forEach(p => S.add(p.g)); dispose(plateau); } plateau = new T.Group(); plateau.userData.tourne = []; S.add(plateau); marquer([]); }
const label = (txt, c = '#fff', bg = null) => tex(512, 256, (g, w, h) => { g.textAlign = 'center'; g.textBaseline = 'middle'; let s = 150; g.font = `${s}px ${FONT}`; while (g.measureText(txt).width > w - 40) { s -= 6; g.font = `${s}px ${FONT}`; } if (bg) { g.lineWidth = 26; g.lineJoin = 'round'; g.strokeStyle = bg; g.strokeText(txt, w / 2, h / 2); } g.fillStyle = c; g.fillText(txt, w / 2, h / 2); });
function poserTexte(txt, x, y, z, w, rot = 0, c = '#fff') { const m = new T.Mesh(new T.PlaneGeometry(w, w / 2), new T.MeshBasicMaterial({map: label(txt, c), transparent: true, depthWrite: false})); m.rotation.set(-Math.PI / 2, 0, rot); m.position.set(x, y, z); plateau.add(m); return m; }

/* La Roue : 42 cases sur l'anneau, 6 rayons de 5 cases, un centre. */
export function roue(cats) {
  vider(); const N = {}, E = new T.ExtrudeGeometry(new T.Shape(), {}); E.dispose();
  const sect = (r0, r1, a0, a1, h, color, o = {}) => { const s = new T.Shape(); s.absarc(0, 0, r1, a0, a1, false); s.absarc(0, 0, r0, a1, a0, true); const g = new T.ExtrudeGeometry(s, {depth: h, bevelEnabled: true, bevelSize: .05, bevelThickness: .07, bevelSegments: 3, curveSegments: 10}); const m = new T.Mesh(g, std(color, o)); m.rotation.x = -Math.PI / 2; m.castShadow = m.receiveShadow = true; plateau.add(m); return m; };
  const base = new T.Mesh(new T.CylinderGeometry(11.4, 11.7, .5, 96), std('#fff3d6', {roughness: .35})); base.position.y = .1; base.receiveShadow = true; plateau.add(base);
  const creux = new T.Mesh(new T.CylinderGeometry(11, 11, .06, 96), std('#123f50')); creux.position.y = .38; creux.receiveShadow = true; plateau.add(creux);
  const bord = new T.Mesh(new T.TorusGeometry(11.35, .13, 12, 120), std('#ffc83d', {metalness: 1, roughness: .18})); bord.rotation.x = Math.PI / 2; bord.position.y = .38; plateau.add(bord);
  const pas = Math.PI * 2 / 42, pos = (r, a, y = .86) => new T.Vector3(Math.cos(a) * r, y, -Math.sin(a) * r);
  for (let i = 0; i < 42; i++) {
    const a = i * pas + Math.PI / 2, k = Math.floor(i / 7), j = i % 7, qg = j === 0, type = qg ? k : [null, (k + 1) % 6, 'R', (k + 2) % 6, (k + 3) % 6, 'R', (k + 4) % 6][j];
    sect(7.95, qg ? 10.6 : 9.95, a - pas * .47, a + pas * .47, qg ? .42 : .34, type === 'R' ? '#f7f4ec' : cats[type].c).position.y = .4;
    if (type === 'R') { const p = pos(8.95, a, .84); poserTexte('RELANCE', p.x, p.y, p.z, 1.3, a - Math.PI / 2, '#0b2a38'); }
    N['a' + i] = {p: pos(qg ? 9.3 : 8.95, a, qg ? .9 : .84), type, qg, v: ['a' + (i + 1) % 42, 'a' + (i + 41) % 42]};
    if (qg) {
      N['a' + i].v.push('r' + k + '4'); const part = new T.Group(), q = pos(9.9, a, 2.1), g = new T.Mesh(new T.CylinderGeometry(.62, .62, .34, 24, 1, false, 0, Math.PI / 3), std(cats[k].c, {emissive: cats[k].c, emissiveIntensity: .35})); g.position.set(-.18, 0, -.32); part.add(g); part.position.copy(q); part.userData = {v: 1.4, y: 2.1}; plateau.add(part); plateau.userData.tourne.push(part);
      const t = pos(11.55, a, 1.02), b = new T.Mesh(new RoundedBoxGeometry(3.3, .72, .2, 4, .1), std('#071a24')); b.position.copy(t); const f = new T.Mesh(new T.PlaneGeometry(3.1, .78 * 1.98), new T.MeshBasicMaterial({map: label(cats[k].n, cats[k].c), transparent: true, depthWrite: false})); f.position.copy(t); f.position.z += .12; if (t.z > -2) { b.position.z += .5; f.position.z += .5; } plateau.add(b, f);
    }
  }
  for (let k = 0; k < 6; k++) { const a = k * 7 * pas + Math.PI / 2; for (let j = 0; j < 5; j++) { const r = 2.62 + j * 1.14, type = (k + j + 2) % 6, m = new T.Mesh(new RoundedBoxGeometry(1.28, .42, 1.04, 4, .08), std(cats[type].c)); m.position.copy(pos(r, a, .62)); m.rotation.y = a - Math.PI / 2; m.castShadow = m.receiveShadow = true; plateau.add(m); N['r' + k + j] = {p: pos(r, a, .84), type, v: [j ? 'r' + k + (j - 1) : 'c', j < 4 ? 'r' + k + (j + 1) : 'a' + k * 7]}; } }
  const ce = new T.Mesh(new T.CylinderGeometry(1.85, 1.98, .55, 6), std('#ffc83d', {metalness: .9, roughness: .2})); ce.position.y = .65; ce.rotation.y = 0; ce.castShadow = true; plateau.add(ce); poserTexte('LP', 0, .95, 0, 2.6, 0, '#0b2a38');
  N.c = {p: new T.Vector3(0, .95, 0), type: 'C', v: [0, 1, 2, 3, 4, 5].map(k => 'r' + k + '0')};
  // décor entre les rayons
  for (let k = 0; k < 6; k++) { const a = (k + .5) * 7 * pas + Math.PI / 2, p = pos(5.3, a, .42), d = new T.Mesh(new T.CylinderGeometry(1.35, 1.5, .12, 48), std(cats[k].c, {roughness: .5})); d.position.copy(p); d.receiveShadow = true; plateau.add(d); const o = objet(k); o.position.copy(p); o.position.y = .5; o.rotation.y = -.2; plateau.add(o); }
  return N;
}
/* Un objet par catégorie : globe, clap, colonne, livre, atome, ballon */
function objet(k) {
  const g = new T.Group(), A = (geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; }, or = std('#ffc83d', {metalness: .9, roughness: .2}), bl = std('#fff8ea'), no = std('#15222b');
  if (k === 0) { A(new T.SphereGeometry(.72, 32, 24), std('#2f9bff'), 0, 1.25); for (const [x, y, z, s] of [[.35, 1.5, .5, .32], [-.4, 1.2, .5, .36], [.1, .85, .55, .24], [-.1, 1.8, .3, .22]]) A(new T.SphereGeometry(s, 16, 12), std('#49c16b'), x, y, z * .75).scale.z = .55; const r = A(new T.TorusGeometry(.86, .05, 10, 40, Math.PI * 1.1), or, 0, 1.25); r.rotation.z = -1.4; A(new T.CylinderGeometry(.35, .5, .16, 32), or, 0, .1); A(new T.CylinderGeometry(.06, .06, .4, 12), or, 0, .34); }
  if (k === 1) { A(new RoundedBoxGeometry(1.7, 1.05, .16, 3, .05), no, 0, .75); for (let i = 0; i < 5; i++) { const b = A(new T.BoxGeometry(.2, .24, .18), i % 2 ? no : bl, -.68 + i * .34, 1.42); b.rotation.z = -.3; } const t = A(new RoundedBoxGeometry(1.74, .26, .17, 3, .05), no, 0, 1.62, 0); t.rotation.z = .22; for (let i = 0; i < 3; i++) { const b = A(new T.BoxGeometry(.2, .27, .19), bl, -.5 + i * .5, 1.51 + i * .11); b.rotation.z = .22; } }
  if (k === 2) { A(new T.BoxGeometry(1.3, .2, 1.3), bl, 0, .12); A(new T.CylinderGeometry(.36, .44, 1.5, 12), bl, 0, .95).material.flatShading = true; A(new T.BoxGeometry(1.2, .22, 1.1), bl, 0, 1.78); for (const s of [-1, 1]) A(new T.TorusGeometry(.2, .09, 10, 24), or, s * .52, 1.66, .4); }
  if (k === 3) { for (const [y, c, r, w] of [[.18, '#c62a47', .1, 1.5], [.5, '#17a7a8', -.18, 1.35], [.8, '#ffc83d', .16, 1.2]]) { const b = A(new RoundedBoxGeometry(w, .28, 1.05, 3, .05), std(c), 0, y); b.rotation.y = r; const p = A(new T.BoxGeometry(w - .08, .2, 1.07), bl, .05, y); p.rotation.y = r; } const q = A(new T.CylinderGeometry(.03, .05, 1.3, 10), bl, .2, 1.5); q.rotation.z = -.4; const f = A(new T.SphereGeometry(.2, 16, 12), bl, .42, 1.98); f.scale.set(.5, 2, .25); f.rotation.z = -.4; }
  if (k === 4) { A(new T.SphereGeometry(.26, 20, 16), std('#ff4d2e', {emissive: '#ff4d2e', emissiveIntensity: .6}), 0, 1.15); for (let i = 0; i < 3; i++) { const r = A(new T.TorusGeometry(.85, .035, 8, 60), bl, 0, 1.15); r.rotation.set(Math.PI / 2.4, i * Math.PI / 3, 0); r.scale.y = 1; const e = A(new T.SphereGeometry(.1, 12, 10), or, Math.cos(i * 2.1) * .85, 1.15 + (i - 1) * .25, Math.sin(i * 2.1) * .85); } A(new T.CylinderGeometry(.3, .42, .14, 30), no, 0, .08); }
  if (k === 5) { A(new T.CylinderGeometry(.12, .34, .6, 24), or, 0, .5); A(new T.CylinderGeometry(.5, .55, .22, 32), no, 0, .12); const c = A(new T.LatheGeometry([[.1, 0], [.3, .08], [.58, .5], [.62, .9], [.55, .9], [.5, .5], [0, .12]].map(p => new T.Vector2(...p)), 36), or, 0, .78); c.material.side = T.DoubleSide; for (const s of [-1, 1]) A(new T.TorusGeometry(.24, .05, 10, 24), or, s * .7, 1.36); A(new T.SphereGeometry(.4, 24, 18), bl, 0, 1.85); }
  g.scale.setScalar(.92); return g;
}

/* La Tournée : boucle de 32 cases et un raccourci par le bar. */
export function tournee(types, noms, cols) {
  vider(); const N = {}, pos = i => { const a = i / 32 * Math.PI * 2 + Math.PI / 2, r = 9 + Math.cos(a * 4) * 1.15; return new T.Vector3(Math.cos(a) * r * 1.1, .75 + .3 * Math.sin(a * 3), -Math.sin(a) * r); };
  const sol = new T.Mesh(new T.CylinderGeometry(12.3, 12.5, .35, 96), std('#17a7a8', {roughness: .45})); sol.position.y = .12; sol.receiveShadow = true; plateau.add(sol);
  const ile = new T.Mesh(new T.CylinderGeometry(6.2, 6.8, .4, 64), std('#fff3d6', {roughness: .6})); ile.position.y = .42; ile.receiveShadow = true; plateau.add(ile);
  const pts = [...Array(32).keys()].map(pos), tube = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => p.clone().setY(p.y - .28)), true), 240, .22, 10, true), std('#fff')); tube.castShadow = tube.receiveShadow = true; plateau.add(tube);
  const raw = [0, 1, 2, 3, 4].map(j => pts[4].clone().lerp(pts[20], (j + 1) / 6).setY(.95)); const t2 = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([pts[4], ...raw, pts[20]].map(p => p.clone().setY(p.y - .28))), 80, .18, 10), std('#ffc83d')); t2.castShadow = true; plateau.add(t2);
  const tile = (id, p, ty, v) => { const m = new T.Mesh(new T.CylinderGeometry(.86, .93, .34, 40), std(cols[ty])); m.position.copy(p); m.castShadow = m.receiveShadow = true; plateau.add(m); const a = new T.Mesh(new T.TorusGeometry(.86, .06, 8, 44), std('#fff')); a.rotation.x = Math.PI / 2; a.position.copy(p); a.position.y += .17; plateau.add(a); poserTexte(noms[ty], p.x, p.y + .185, p.z, 1.6); N[id] = {p: p.clone().setY(p.y + .18), type: ty, v}; };
  pts.forEach((p, i) => tile('t' + i, p, types[i], i === 4 ? ['t5', 's0'] : ['t' + (i + 1) % 32])); raw.forEach((p, j) => tile('s' + j, p, types[32 + j], [j < 4 ? 's' + (j + 1) : 't20']));
  // décor : gobelet géant, platine, dés, cartes
  const cup = new T.Group(), cr = new T.Mesh(new T.CylinderGeometry(1.5, 1.1, 2.9, 48), std('#f23d3d')); cr.position.y = 1.45; cr.castShadow = true; const cb = new T.Mesh(new T.TorusGeometry(1.5, .12, 12, 50), std('#fff')); cb.rotation.x = Math.PI / 2; cb.position.y = 2.9; const cl = new T.Mesh(new T.CircleGeometry(1.42, 40), std('#ffc83d', {emissive: '#ff9d1f', emissiveIntensity: .3})); cl.rotation.x = -Math.PI / 2; cl.position.y = 2.75; cup.add(cr, cb, cl); cup.position.set(2.9, .6, -2.4); plateau.add(cup);
  const vin = new T.Group(); [[1.6, .1, '#15161c', 0], [.55, .12, '#ff4d2e', .01]].forEach(([r, h, c, y]) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, h, 60), std(c)); m.position.y = y; m.castShadow = true; vin.add(m); }); const tr = new T.Mesh(new T.BoxGeometry(.9, .02, .14), std('#fff')); tr.position.y = .08; vin.add(tr); vin.position.set(-3.1, 1, 2.6); vin.userData.v = 1.6; plateau.add(vin); plateau.userData.tourne.push(vin); const pl = new T.Mesh(new RoundedBoxGeometry(3.9, .5, 3.7, 4, .12), std('#7a3b2a')); pl.position.set(-3.1, .68, 2.6); pl.castShadow = true; plateau.add(pl);
  for (let i = 0; i < 3; i++) { const c = new T.Mesh(new RoundedBoxGeometry(1.35, 1.95, .07, 3, .03), std(['#fff', '#2f7bff', '#ffc83d'][i])); c.position.set(2.2 + i * .75, 1.5, 2.9 - i * .2); c.rotation.set(-.2, -.2, .25 - i * .25); c.castShadow = true; plateau.add(c); }
  return N;
}
let etoile = null;
export function placerEtoile(n) {
  if (!etoile || !etoile.parent) { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? .38 : .85; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } etoile = new T.Mesh(new T.ExtrudeGeometry(s, {depth: .22, bevelEnabled: true, bevelSize: .08, bevelThickness: .1, bevelSegments: 4}), new T.MeshPhysicalMaterial({color: '#ffc83d', metalness: .8, roughness: .2, emissive: '#ffb31f', emissiveIntensity: .7})); etoile.geometry.center(); etoile.castShadow = true; plateau.add(etoile); plateau.userData.tourne.push(etoile); }
  etoile.position.copy(n.p); etoile.userData = {v: 2, y: n.p.y + 2.6};
}

/* ---------- Pions ---------- */
export function joueurs(list) {
  const ids = list.map(p => p.id); for (const id in pions) if (!ids.includes(id)) { dispose(pions[id].g); delete pions[id]; }
  list.forEach(p => {
    const sig = JSON.stringify(p.look) + p.c; let o = pions[p.id]; if (o?.sig === sig) return;
    const g = makePerso(p.look), old = o?.g, so = new T.Mesh(new T.CylinderGeometry(.72, .8, .16, 48), std(p.c, {emissive: p.c, emissiveIntensity: .12})); so.position.y = -.08; so.castShadow = true; g.add(so); g.children[0].position.y = 0;
    const bague = new T.Mesh(new T.TorusGeometry(.74, .04, 8, 48), std('#fff')); bague.rotation.x = Math.PI / 2; g.add(bague); g.userData.parts = {};
    if (old) { g.position.copy(old.position); g.rotation.copy(old.rotation); g.scale.copy(old.scale); dispose(old); }
    S.add(g); pions[p.id] = {g, sig, n: o?.n};
  });
}
export function lobby(list) { vider(); joueurs(list); const n = list.length; list.forEach((p, i) => { const g = pions[p.id].g, e = Math.min(2.5, 17 / Math.max(n, 1)); g.position.set((i - (n - 1) / 2) * e, .28, 3 - Math.abs(i - (n - 1) / 2) * .45); g.rotation.y = -(i - (n - 1) / 2) * .07; g.scale.setScalar(1.28); const t = new T.Mesh(new T.PlaneGeometry(2, 1), new T.MeshBasicMaterial({map: label(p.nom, '#fff', '#071a24'), transparent: true, depthWrite: false})); t.position.set(g.position.x, .42, g.position.z + 1.3); t.rotation.x = -.35; t.renderOrder = 5; plateau.add(t); pions[p.id].n = null; }); joie.clear(); vue('lobby'); }
export function podium(ids, all) { vider(); joueurs(all); const H = [2.5, 1.7, 1], X = [0, -3, 3]; ids.forEach((id, i) => { const g = pions[id]?.g; if (!g) return; if (i < 3) { const b = new T.Mesh(new RoundedBoxGeometry(2.7, H[i], 2.3, 4, .12), std(['#ffc83d', '#dfe6ea', '#e08a4f'][i], {metalness: .5})); b.position.set(X[i], H[i] / 2 + .1, 0); b.castShadow = b.receiveShadow = true; plateau.add(b); const t = new T.Mesh(new T.PlaneGeometry(2, 1), new T.MeshBasicMaterial({map: label(String(i + 1), '#0b2a38'), transparent: true})); t.position.set(X[i], H[i] / 2 + .1, 1.17); plateau.add(t); g.position.set(X[i], H[i] + .26, 0); g.scale.setScalar(1.2); } else { g.position.set((i - 3) * 2 - (ids.length - 4), .28, 3.4); g.scale.setScalar(.95); } g.rotation.y = 0; }); joie = new Set(ids.slice(0, 1)); vue('podium'); confettis(); }
const groupe = k => [[0, 0], [-.42, .25], [.42, .25], [-.25, -.42], [.3, -.42], [0, .55], [-.6, -.1], [.6, -.1]][k % 8];
function slot(id, key) { const o = Object.entries(pions).filter(([i, p]) => i !== id && p.n === key).length; return groupe(o); }
export function placer(id, key, N) { const p = pions[id]; const [dx, dz] = slot(id, key); p.n = key; p.g.scale.setScalar(.66); p.g.position.copy(N[key].p).add(v1.set(dx, .1, dz)); p.g.rotation.y = 0; }
export async function marcher(id, chemin, N, pas) {
  const p = pions[id]; vue(id);
  for (let i = 0; i < chemin.length; i++) {
    const key = chemin[i], last = i === chemin.length - 1; if (last) p.n = null; const [dx, dz] = last ? slot(id, key) : [0, 0], a = p.g.position.clone(), b = N[key].p.clone().add(new T.Vector3(dx, .1, dz)); p.n = last ? key : null;
    p.g.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); pas?.();
    await anim(330, k => { p.g.position.lerpVectors(a, b, k); p.g.position.y += Math.sin(k * Math.PI) * 1.05; });
  }
  p.g.rotation.y = 0;
}
export function parts(id, liste, cats) { const g = pions[id]?.g; if (!g) return; liste.forEach(k => { if (g.userData.parts[k]) return; const m = new T.Mesh(new T.CylinderGeometry(1.02, 1.02, .2, 12, 1, false, k * Math.PI / 3, Math.PI / 3 - .07), std(cats[k].c, {emissive: cats[k].c, emissiveIntensity: .35})); m.position.y = -.08; m.castShadow = true; g.add(m); g.userData.parts[k] = m; }); }
export function fete(id, ms = 1800) { joie.add(id); setTimeout(() => joie.delete(id), ms); }

/* ---------- Dé, marques, caméra ---------- */
let de = null; const FACE = {1: [0, 0, Math.PI / 2], 6: [0, 0, -Math.PI / 2], 2: [0, 0, 0], 5: [Math.PI, 0, 0], 3: [-Math.PI / 2, 0, 0], 4: [Math.PI / 2, 0, 0]};
export async function lancer(n, id) {
  if (!de) { const pip = k => new T.MeshPhysicalMaterial({roughness: .2, clearcoat: 1, map: tex(256, 256, (g, w) => { g.fillStyle = '#ff4d2e'; g.fillRect(0, 0, w, w); g.fillStyle = '#fff'; const P = {1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [0, 2], [2, 0], [2, 2]], 5: [[0, 0], [0, 2], [2, 0], [2, 2], [1, 1]], 6: [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]]}; P[k].forEach(([x, y]) => { g.beginPath(); g.arc(58 + x * 70, 58 + y * 70, 25, 0, 7); g.fill(); }); })}); const g = new RoundedBoxGeometry(1.5, 1.5, 1.5, 5, .2); de = new T.Mesh(g, [1, 6, 2, 5, 3, 4].map(pip)); de.castShadow = true; S.add(de); }
  de.visible = true; const q = pions[id]?.g.position.clone() || new T.Vector3(), e = q.clone().add(new T.Vector3(q.x > 0 ? -2.1 : 2.1, .85, 1.4)), [x, y, z] = FACE[n], tours = 2 + Math.floor(Math.random() * 2);
  await anim(1150, k => { const r = 1 - k, b = Math.abs(Math.cos(k * k * Math.PI * 2.5)) * r * r * 7; de.position.set(e.x - r * 4, e.y + b, e.z + r * 3); de.rotation.set(x + r * tours * 6.283, y + r * 4, z + r * tours * 6.283); });
  await wait(650); setTimeout(() => { if (de) de.visible = false; }, 900);
}
export function marquer(list) {
  marques.forEach(m => dispose(m)); marques = [];
  list.forEach(({n, t, c}) => { const s = new T.Sprite(new T.SpriteMaterial({map: tex(256, 256, (g, w) => { g.beginPath(); g.arc(128, 128, 108, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 22; g.strokeStyle = c || '#ff4d2e'; g.stroke(); g.fillStyle = '#0b2a38'; g.font = `140px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 128, 136); }), depthTest: false})); s.scale.setScalar(1.35); s.position.copy(n.p); s.userData.y = n.p.y + 1.5; s.renderOrder = 9; S.add(s); marques.push(s); });
}
export function vue(v) {
  cam.suivi = null; cam.tour = 0; cam.dx = 0;
  if (v === 'lobby') { cam.P.set(0, 4.6, 17.5); const d = innerWidth > 760 ? 1.9 : 0; cam.P.y = 4.2; cam.L.set(d, 2.2, 0); cam.dx = d; cam.tour = 1.2; }
  else if (v === 'podium') { cam.P.set(0, 4.2, 14); cam.L.set(0, 3.2, 0); cam.tour = 3; }
  else if (v === 'large') { cam.P.set(0, 17.5, 18.5); cam.L.set(0, .2, 1); }
  else if (v === 'fond') { cam.P.set(0, 7, 23); cam.L.set(0, 5, 0); cam.tour = 4; }
  else cam.suivi = v;
}
export function confettis() {
  const n = 260, m = new T.InstancedMesh(new T.PlaneGeometry(.22, .34), new T.MeshBasicMaterial({side: T.DoubleSide}), n), d = [...Array(n)].map((_, i) => { m.setColorAt(i, new T.Color(['#ffc83d', '#ff4d2e', '#33d6ff', '#fff', '#ff5fa2'][i % 5])); return [(Math.random() - .5) * 24, 9 + Math.random() * 12, (Math.random() - .5) * 12, Math.random() * 6, 2 + Math.random() * 2]; }); S.add(m);
  anim(6000, k => { d.forEach((p, i) => { tmp.position.set(p[0] + Math.sin(k * 14 + p[3]), p[1] - k * 6 * p[4], p[2]); tmp.rotation.set(k * 20 + p[3], k * 14, p[3]); tmp.updateMatrix(); m.setMatrixAt(i, tmp.matrix); }); tmp.rotation.set(0, 0, 0); m.instanceMatrix.needsUpdate = true; if (k >= 1) { m.geometry.dispose(); m.material.dispose(); m.removeFromParent(); } });
}
