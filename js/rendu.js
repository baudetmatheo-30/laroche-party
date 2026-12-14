/* Le moteur de rendu : matières photographiées, ciel, eau, modèles scannés, ombres de contact.
   Matières et modèles : Poly Haven (CC0). Feuillages : EZ-Tree (MIT). Vagues : three.js (MIT). */
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import {Pass, FullScreenQuad} from 'three/addons/postprocessing/Pass.js';

const PH = 'https://dl.polyhaven.org/file/ph-assets/', CD = 'https://cdn.jsdelivr.net/';
export const FEUILLES = CD + 'npm/@dgreenheck/ez-tree@1.0.0/src/lib/assets/', VAGUES = CD + 'gh/mrdoob/three.js@r160/examples/textures/waternormals.jpg';

/* ---------- Chargement : on compte ce qui reste, pour le rideau ---------- */
let enCours = 0, total = 0, faits = 0; const ecoute = new Set();
const debut = () => { enCours++; total++; }, fin = () => { enCours--; faits++; ecoute.forEach(f => f()); if (!enCours) total = faits = 0; };
export const avance = () => total ? faits / total : 1;
/* Attend que tout soit arrivé, sans jamais bloquer la partie plus de max millisecondes */
export const pret = (max = 14000, suivi) => new Promise(ok => { const t0 = performance.now(), h = setInterval(() => { suivi?.(avance()); if (!enCours || performance.now() - t0 > max) { clearInterval(h); ok(); } }, 120); });

const TEX = new Map(), TL = new T.TextureLoader(); TL.setCrossOrigin('anonymous');
export function image(url, {srgb = true, rep = true, secours = [128, 128, 128, 255]} = {}) {
  if (TEX.has(url)) return TEX.get(url);
  /* un pixel uni en attendant (et si le réseau lâche) */
  const t = new T.Texture(); const c = document.createElement('canvas'); c.width = c.height = 4; const g = c.getContext('2d'); g.fillStyle = `rgb(${secours.slice(0, 3)})`; g.fillRect(0, 0, 4, 4); t.image = c; t.needsUpdate = true;
  t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; TEX.set(url, t); debut();
  TL.load(url, x => { t.dispose(); t.image = x.image; t.needsUpdate = true; fin(); }, undefined, fin); return t;
}
const GRIS = {h: [96, 112, 58]};
export const tx = (n, k = 'diff', secours) => image(`${PH}Textures/jpg/1k/${n}/${n}_${k}_1k.jpg`, {srgb: k === 'diff', secours: k === 'diff' ? secours || [140, 130, 115] : k === 'arm' ? [255, 200, 0] : [128, 128, 255]});

/* Éclairage d'ambiance : une vraie photo à 360° */
const ENV = {}; let pm = null;
export const preparerEnv = R => { pm = new T.PMREMGenerator(R); };
export function env(n, cb) { if (ENV[n]) return cb(ENV[n]); debut(); new RGBELoader().load(`${PH}HDRIs/hdr/1k/${n}_1k.hdr`, t => { t.mapping = T.EquirectangularReflectionMapping; ENV[n] = pm.fromEquirectangular(t).texture; t.dispose(); cb(ENV[n]); fin(); }, undefined, fin); }

/* Modèles scannés : un chargement, autant de copies qu'on veut */
const MOD = {}, GL = new Map();
export function scan(n) {
  return MOD[n] ||= new Promise(ok => { debut(); const m = new T.LoadingManager(); m.setURLModifier(u => { const f = u.split('/').pop(); return /\.gltf$/.test(u) || /^(blob|data):/.test(u) ? u : /\.bin$/.test(u) ? `${PH}Models/gltf/4k/${n}/${f}` : `${PH}Models/jpg/1k/${n}/${f}`; });
    new GLTFLoader(m).load(`${PH}Models/gltf/1k/${n}/${n}_1k.gltf`, g => { const b = new T.Box3().setFromObject(g.scene); g.scene.userData.b = b; g.scene.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.material.envMapIntensity = 1; } }); ok(g.scene); fin(); }, undefined, () => { ok(null); fin(); }); });
}
/* Pose un modèle dans g. h = hauteur voulue ; le modèle est posé au sol et centré */
export function poserScan(g, n, x, y, z, {ry = 0, h = 0, l = 0, s = 0, teinte = null, cb = null, sol = true} = {}) {
  const o = new T.Group(); o.position.set(x, y, z); o.rotation.y = ry; g.add(o);
  scan(n).then(m => { if (!m) return; const b = m.userData.b, t = b.getSize(new T.Vector3()), c = b.getCenter(new T.Vector3()), k = s || (h ? h / t.y : l ? l / Math.max(t.x, t.z) : 1), q = m.clone(); q.scale.setScalar(k); q.position.set(-c.x * k, sol ? -b.min.y * k : 0, -c.z * k); if (teinte) q.traverse(e => { if (e.isMesh) { e.material = e.material.clone(); e.material.color.set(teinte); } }); o.add(q); cb?.(o, q); }); return o;
}
/* Beaucoup de copies du même modèle : instances fusionnées. L : [{x, y, z, r, s}] */
export function semerScan(g, n, L, h) {
  if (!L.length) return; scan(n).then(m => { if (!m) return; const b = m.userData.b, t = b.getSize(new T.Vector3()), k = h / t.y, d = new T.Object3D(), M4 = new T.Matrix4(); m.updateMatrixWorld(true);
    m.traverse(e => { if (!e.isMesh) return; const o = new T.InstancedMesh(e.geometry, e.material, L.length); L.forEach((p, i) => { d.position.set(p.x, p.y, p.z); d.rotation.set(0, p.r || 0, 0); d.scale.setScalar(k * (p.s || 1)); d.updateMatrix(); M4.makeTranslation(0, -b.min.y, 0).multiply(e.matrixWorld); o.setMatrixAt(i, M4.premultiply(d.matrix)); }); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; g.add(o); }); });
}

/* ---------- Bruit commun ---------- */
export const U = {uT: {value: 0}, uB: {value: null}, uH: {value: null}};
const TRI = `vec3 poidsTri(vec3 n) { vec3 w = pow(abs(n), vec3(6.)); return w / (w.x + w.y + w.z); }`;
const VUE_N = 'normalize((viewMatrix * vec4(nM, 0.)).xyz)';

/* ---------- Matière photographiée pour murs, toits, bois, pierre ----------
   plan : projection droite sur chaque face (bâtiments). tri : projection sur trois axes (rochers, formes rondes). */
const PHOTO = {};
export function photo(n, {k = .35, teinte = '#ffffff', mode = 'plan', relief = 1, rug = 1, mousse = null, cote = T.FrontSide, lum = 0, clair = 1, sale = 0} = {}) {
  const cle = JSON.stringify([n, k, teinte, mode, relief, rug, mousse, cote, lum, clair, sale]); if (PHOTO[cle]) return PHOTO[cle];
  const m = new T.MeshStandardMaterial({color: teinte, roughness: 1, side: cote}), D = tx(n), N = tx(n, 'nor_gl'), A = tx(n, 'arm'); m.customProgramCacheKey = () => `photo${mode}${!!mousse}${!!sale}${!!lum}`;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, {uB: U.uB, pD: {value: D}, pN: {value: N}, pA: {value: A}, pK: {value: k}, pR: {value: relief}, pG: {value: rug}, pM: {value: new T.Color(mousse || '#000')}, pL: {value: lum}, pC: {value: clair}, pS: {value: sale}});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP0, vN0, vPm, vNm, vTm, vBm;').replace('#include <begin_vertex>', `#include <begin_vertex>
      mat4 mI = modelMatrix; \n#ifdef USE_INSTANCING\n mI = modelMatrix * instanceMatrix;\n#endif\n vec3 ec = vec3(length(mI[0].xyz), length(mI[1].xyz), length(mI[2].xyz)); vP0 = position * ec + fract(mI[3].xyz * .37) * 7.; vN0 = normalize(normal / ec); vPm = (mI * vec4(position, 1.)).xyz; mat3 ro = mat3(mI[0].xyz / ec.x, mI[1].xyz / ec.y, mI[2].xyz / ec.z); vNm = ro * vN0; vec3 t0 = abs(vN0.y) > .96 ? vec3(1., 0., 0.) : normalize(cross(vec3(0., 1., 0.), vN0)); vTm = ro * t0; vBm = ro * cross(vN0, t0);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP0, vN0, vPm, vNm, vTm, vBm; uniform sampler2D uB, pD, pN, pA; uniform float pK, pR, pG, pL, pC, pS; uniform vec3 pM; vec3 nM, arm; ${TRI}`)
      .replace('#include <map_fragment>', (mode === 'plan' ? `vec3 n0 = normalize(vN0), t0 = abs(n0.y) > .96 ? vec3(1., 0., 0.) : normalize(cross(vec3(0., 1., 0.), n0)); vec2 uv0 = vec2(dot(vP0, t0), dot(vP0, cross(n0, t0))) * pK; vec3 al = texture2D(pD, uv0).rgb; arm = texture2D(pA, uv0).rgb; vec3 nt = texture2D(pN, uv0).xyz * 2. - 1.; nM = normalize(normalize(vTm) * nt.x * pR + normalize(vBm) * nt.y * pR + normalize(vNm) * nt.z);`
        : `vec3 n0 = normalize(vNm), w = poidsTri(n0), q = vPm * pK; vec3 al = texture2D(pD, q.zy).rgb * w.x + texture2D(pD, q.xz).rgb * w.y + texture2D(pD, q.xy).rgb * w.z; arm = texture2D(pA, q.zy).rgb * w.x + texture2D(pA, q.xz).rgb * w.y + texture2D(pA, q.xy).rgb * w.z; vec3 a1 = texture2D(pN, q.zy).xyz * 2. - 1., a2 = texture2D(pN, q.xz).xyz * 2. - 1., a3 = texture2D(pN, q.xy).xyz * 2. - 1.; nM = normalize(n0 + (vec3(0., a1.y, a1.x) * w.x + vec3(a2.x, 0., a2.y) * w.y + vec3(a3.x, a3.y, 0.) * w.z) * pR);`)
        + ` float mac = texture2D(uB, vPm.xz * .05 + vPm.y * .03).r; al *= (.78 + mac * .44) * pC; ${mousse ? 'float mo = smoothstep(.35, .75, nM.y * .8 + (texture2D(uB, vPm.xz * .21).g - .5) * .9); al = mix(al, pM * (.55 + dot(al, vec3(.6))), mo);' : ''} ${sale ? 'al *= mix(1., .62, pS * smoothstep(.45, .8, texture2D(uB, vec2(dot(vP0, vec3(.25, 0., .25)), vP0.y * .035)).b));' : ''} diffuseColor.rgb *= al * mix(1., arm.r, .8);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(arm.g * pG, .06, 1.);')
      .replace('#include <normal_fragment_maps>', `normal = ${VUE_N}; \n#ifdef DOUBLE_SIDED\n normal *= faceDirection;\n#endif`)
      .replace('#include <emissivemap_fragment>', lum ? 'totalEmissiveRadiance += diffuseColor.rgb * pL;' : '');
  }; return PHOTO[cle] = m;
}

/* ---------- Matière du terrain : quatre sols photographiés, mélangés selon la pente et le tracé ----------
   o : {herbe, roche, chemin, autre}, chacun [nom, échelle, teinte]. Attribut « poids » : chemin, autre, occlusion, humidité. */
export function matiereSol(o) {
  const m = new T.MeshStandardMaterial({color: '#fff', roughness: .95}), L = ['herbe', 'roche', 'chemin', 'autre'], def = o.herbe; m.customProgramCacheKey = () => 'terrain5' + (o.lave ? 1 : 0);
  m.onBeforeCompile = s => {
    s.uniforms.uB = U.uB; s.uniforms.uT = U.uT; L.forEach((k, i) => { const [n, e, t] = o[k] || def; s.uniforms['sD' + i] = {value: tx(n)}; s.uniforms['sN' + i] = {value: tx(n, 'nor_gl')}; s.uniforms['sK' + i] = {value: e}; s.uniforms['sT' + i] = {value: new T.Color(t || '#fff')}; }); s.uniforms.uPe = {value: new T.Vector2(...(o.pente || [.82, .66]))}; s.uniforms.uMa = {value: new T.Color(o.macro || '#fff')};
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW, vN2; varying vec4 vI; attribute vec4 poids;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vW = (modelMatrix * vec4(position, 1.)).xyz; vN2 = normal; vI = poids;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW, vN2; varying vec4 vI; uniform sampler2D uB, sD0, sD1, sD2, sD3, sN0, sN1, sN2, sN3; uniform float sK0, sK1, sK2, sK3, uT; uniform vec3 sT0, sT1, sT2, sT3, uMa; uniform vec2 uPe; vec3 nM; float mouille; ${TRI}
      vec3 deux(sampler2D t, vec2 p, float k, float q) { return mix(texture2D(t, p * k).rgb, texture2D(t, vec2(p.y, -p.x) * k * .41 + 3.7).rgb, q); } float lu(vec3 c) { return dot(c, vec3(.33)); }`)
      .replace('#include <map_fragment>', `vec3 n0 = normalize(vN2), w = poidsTri(n0); vec4 A = texture2D(uB, vW.xz * .021), B = texture2D(uB, vW.xz * .13); float q = smoothstep(.35, .65, A.g);
        vec3 h = deux(sD0, vW.xz, sK0, q) * sT0, c = deux(sD2, vW.xz, sK2, q * .6) * sT2, a = deux(sD3, vW.xz, sK3, q) * sT3, p1 = vW * sK1, r = (texture2D(sD1, p1.zy).rgb * w.x + texture2D(sD1, p1.xz).rgb * w.y + texture2D(sD1, p1.xy).rgb * w.z) * sT1;
        h *= mix(vec3(1.), uMa, smoothstep(.35, .75, B.r * .6 + A.b * .5)); h *= .75 + A.r * .5;
        float kr = smoothstep(uPe.x, uPe.y, n0.y + (B.g - .5) * .18 + (lu(r) - .3) * .12), kc = clamp(vI.x + (lu(c) - .25) * .5 * step(.01, vI.x) * step(vI.x, .99) + (B.b - .5) * .5 * step(.02, vI.x) * step(vI.x, .98), 0., 1.), ka = clamp(vI.y * 1.25 + (B.r - .5) * .7 * step(.02, vI.y) * step(vI.y, .98) - .1, 0., 1.); kc = smoothstep(.25, .75, kc); ka = smoothstep(.2, .8, ka);
        vec3 sol = mix(h, a, ka); sol = mix(sol, r, kr); sol = mix(sol, c, kc * (1. - kr * .5)); mouille = vI.w; sol *= mix(1., .5, mouille);
        vec3 tn = texture2D(sN0, vW.xz * sK0).xyz * (1. - ka) + texture2D(sN3, vW.xz * sK3).xyz * ka; tn = mix(tn, texture2D(sN2, vW.xz * sK2).xyz, kc) * 2. - 1.; vec3 a1 = texture2D(sN1, p1.zy).xyz * 2. - 1., a2 = texture2D(sN1, p1.xz).xyz * 2. - 1., a3 = texture2D(sN1, p1.xy).xyz * 2. - 1.; vec3 dr = vec3(0., a1.y, a1.x) * w.x + vec3(a2.x, 0., a2.y) * w.y + vec3(a3.x, a3.y, 0.) * w.z; float kk = kr * (1. - kc * .5); nM = normalize(n0 + mix(vec3(tn.x, 0., -tn.y), dr, kk) * 1.1);
        diffuseColor.rgb = sol * vI.z;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.94, .28, mouille);').replace('#include <normal_fragment_maps>', `normal = ${VUE_N};`)
      .replace('#include <emissivemap_fragment>', o.lave ? `float vl = texture2D(uB, vW.xz * .16 + vec2(0., uT * .004)).g * .6 + texture2D(uB, vW.xz * .05).a * .4, ve = smoothstep(.06, .0, abs(vl - .5)) * smoothstep(.75, 1., vI.y) * smoothstep(.0, .4, 1. - vI.x); totalEmissiveRadiance += vec3(3.4, .6, .06) * ve * (.8 + .3 * sin(uT * 1.3 + vW.x));` : '');
  }; return m;
}

/* ---------- Ciel ---------- */
const VS = 'varying vec3 vP; void main() { vP = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
export function ciel(g, SOL, c = {}) {
  const o = new T.Mesh(new T.SphereGeometry(620, 48, 28), new T.ShaderMaterial({side: T.BackSide, depthWrite: false, fog: false, uniforms: {...U, uS: {value: SOL}, uH1: {value: new T.Color(c.bas || '#a9d0ea')}, uH2: {value: new T.Color(c.haut || '#1b5fbf')}, uHo: {value: new T.Color(c.horizon || '#f3ead8')}, uSo: {value: new T.Color(c.lueur || '#ffd9a0')}, uNu: {value: c.nuages ?? .9}, uEt: {value: c.etoiles || 0}}, vertexShader: VS, fragmentShader: `varying vec3 vP; uniform sampler2D uB; uniform float uT, uNu, uEt; uniform vec3 uS, uH1, uH2, uHo, uSo;
    float fb(vec2 q) { return texture2D(uB, q).r * .5 + texture2D(uB, q * 2.3 + .31).g * .25 + texture2D(uB, q * 5.1 + .7).b * .14 + texture2D(uB, q * 11.7 + .2).a * .08 + texture2D(uB, q * 25.).r * .04; }
    void main() { vec3 d = normalize(vP - vec3(cameraPosition.x, 0., cameraPosition.z) * .0); float y = max(d.y, 0.), so = max(dot(d, uS), 0.); vec3 c = mix(uH1, uH2, pow(y, .5)); c = mix(c, uHo, pow(1. - y, 9.) * .75); c += uSo * (pow(so, 8.) * .16 + pow(so, 90.) * .35) * (1. - uEt * .6);
      if (uEt > 0.) { vec3 q = floor(d * 230.); float e = fract(sin(dot(q, vec3(12.99, 78.23, 37.7))) * 43758.5); c += vec3(.9, .95, 1.) * step(.9972, e) * (.5 + .5 * sin(uT * 2. + e * 900.)) * smoothstep(.0, .25, d.y) * 1.2; vec3 lu = normalize(uS); float dl = dot(d, lu), di = smoothstep(.9962, .9968, dl); vec2 lp = vec2(dot(d, normalize(cross(lu, vec3(0., 1., 0.)))), d.y - lu.y) * 9.; c = mix(c, vec3(1.35, 1.3, 1.15) * (.72 + .4 * texture2D(uB, lp + .3).r), di); c += vec3(.35, .4, .6) * pow(max(dl, 0.), 70.) * .7; } else c += vec3(6., 5.2, 3.8) * smoothstep(.9994, .9998, so);
      if (d.y > .0) { vec2 q = d.xz / (d.y + .10) * .036 + uT * .00045; float n = fb(q), l = fb(q + uS.xz * .011), k = smoothstep(.50, .66, n) * smoothstep(.0, .14, d.y); float om = clamp((n - l) * 5. + .55, 0., 1.), ep = smoothstep(.55, .85, n); vec3 cl = mix(mix(uH1 * .62, uHo * .75, .4), vec3(1.12, 1.08, 1.02) * mix(vec3(1.), uSo, .35), om) * (1. - ep * .22); cl = mix(cl, uH1 * .9 + vec3(.12, .12, .2) * om, uEt); cl += uSo * pow(so, 12.) * .5 * (1. - ep); c = mix(c, cl, k * uNu); } gl_FragColor = vec4(c, 1.); }`}));
  o.renderOrder = -10; g.add(o); return o;
}

/* ---------- Eau : vraies vagues, reflet du ciel, fond visible, écume au bord ---------- */
export function mer(g, SOL, dim, c = {}) {
  const N = image(VAGUES, {srgb: false, secours: [128, 128, 255]});
  const o = new T.Mesh(new T.CircleGeometry(600, 64), new T.ShaderMaterial({transparent: true, uniforms: {...U, uV: {value: N}, uS: {value: SOL}, uN: {value: c.y || 0}, uA: {value: new T.Color(c.clair || '#4fc7c0')}, uF: {value: new T.Color(c.fond || '#0a4468')}, uCi: {value: new T.Color(c.ciel || '#a9cfe8')}, uCh: {value: new T.Color(c.zenith || '#3f86c8')}, uE: {value: c.ecume ?? 1}, uC: {value: new T.Vector2(...(c.courant || [.02, .012]))}, uFo: {value: c.force ?? 1}}, vertexShader: VS, fragmentShader: `varying vec3 vP; uniform sampler2D uB, uH, uV; uniform float uT, uN, uE, uFo; uniform vec3 uS, uA, uF, uCi, uCh; uniform vec2 uC;
    vec3 vag(vec2 p) { return texture2D(uV, p).xyz * 2. - 1.; }
    void main() { vec2 q = vP.xz, uv = q / ${dim.toFixed(1)} + .5; float h = (uv.x < 0. || uv.y < 0. || uv.x > 1. || uv.y > 1.) ? -9. : texture2D(uH, uv).r, d = max(0., uN - h), L = distance(cameraPosition, vP); vec3 V = normalize(cameraPosition - vP);
      vec3 v = vag(q * .045 + uT * uC) + vag(q * .11 - uT * uC.yx * 1.3) * .8 + vag(q * .31 + uT * uC * 2.) * .5 + vag(q * .012 + uT * uC * .2) * .9; vec3 n = normalize(vec3(v.x * .20 * uFo, 1. + L * .006, v.y * .20 * uFo));
      float f = .03 + .97 * pow(1. - max(dot(V, n), 0.), 5.); vec3 r = reflect(-V, n); r.y = abs(r.y); vec3 re = mix(uCi, uCh, pow(r.y, .55)); float nu = texture2D(uB, r.xz / (r.y + .12) * .036 + uT * .00045).r; re = mix(re, vec3(1.05), smoothstep(.5, .72, nu) * .6 * smoothstep(0., .2, r.y));
      vec3 c = mix(uA, uF, 1. - exp(-d * .42)); c *= .8 + (v.x + v.y) * .10; c += uA * pow(max(0., dot(V, -uS) * .5 + .5), 3.) * .12; c = mix(c, re, clamp(f, 0., .85)); c += vec3(1., .86, .62) * (pow(max(dot(r, uS), 0.), 420.) * 5. + pow(max(dot(r, uS), 0.), 40.) * .14);
      float bo = texture2D(uB, q * .10 + uT * .008).r, fi = texture2D(uB, q * .55 + v.xy * .03).g, on = sin(uT * .8 + bo * 8.) * .2; float e = smoothstep(.55 + on, .03, d) * smoothstep(.32, .62, fi + .14); e += smoothstep(.07, .0, abs(fract(d * .36 + uT * .07 + bo * .4) - .5)) * smoothstep(3.2, .5, d) * smoothstep(.48, .7, fi) * .6; c = mix(c, vec3(.96, 1., 1.), clamp(e, 0., 1.) * uE);
      float a = clamp(1. - exp(-d * 1.5) * .8 + e * uE + f, 0., 1.) * smoothstep(.0, .05, d); c = mix(c, uCi, smoothstep(120., 560., L) * .85); gl_FragColor = vec4(c, a); }`})); o.rotation.x = -Math.PI / 2; o.position.y = c.y || 0; g.add(o); return o;
}

/* ---------- Ombres de contact, étalonnage des couleurs, vignette ---------- */
export class Finition extends Pass {
  constructor() {
    super(); this.q = new FullScreenQuad(); this.rt = new T.WebGLRenderTarget(4, 4, {type: T.UnsignedByteType}); this.actif = true; const V = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
    this.a = new T.ShaderMaterial({depthTest: false, depthWrite: false, uniforms: {tP: {value: null}, uI: {value: new T.Matrix4()}, uK: {value: new T.Vector2()}, uR: {value: .95}}, vertexShader: V, fragmentShader: `varying vec2 vUv; uniform sampler2D tP; uniform mat4 uI; uniform vec2 uK; uniform float uR;
      vec3 P(vec2 u) { vec4 q = uI * vec4(vec3(u, texture2D(tP, u).r) * 2. - 1., 1.); return q.xyz / q.w; }
      void main() { vec3 p = P(vUv); if (p.z < -130.) { gl_FragColor = vec4(1.); return; } vec3 n = normalize(cross(dFdx(p), dFdy(p))); vec2 e = uK * uR / -p.z; e = min(e, vec2(.16)); float g = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832, o = 0.;
        for (int i = 0; i < 14; i++) { float r = (float(i) + .6) / 14., t = g + float(i) * 2.39996; vec3 v = P(vUv + vec2(cos(t), sin(t)) * r * e) - p; float d = dot(v, v); o += max(0., dot(v, n) / sqrt(d + 1e-5) - .12) * smoothstep(uR * uR * 1.6, 0., d); }
        float a = clamp(1. - o / 14. * 2.1, 0., 1.); gl_FragColor = vec4(mix(a, 1., smoothstep(60., 130., -p.z))); }`});
    this.c = new T.ShaderMaterial({depthTest: false, depthWrite: false, uniforms: {tD: {value: null}, tA: {value: null}, uPx: {value: new T.Vector2()}, uAo: {value: 1}, uSat: {value: 1.12}, uCon: {value: 1.06}, uTe: {value: new T.Color('#fff')}, uVi: {value: .32}}, vertexShader: V, fragmentShader: `varying vec2 vUv; uniform sampler2D tD, tA; uniform vec2 uPx; uniform float uAo, uSat, uCon, uVi; uniform vec3 uTe;
      void main() { vec3 c = texture2D(tD, vUv).rgb; { vec2 p = uPx * .5; vec3 h = texture2D(tD, vUv + vec2(p.x, 0.)).rgb, b = texture2D(tD, vUv - vec2(p.x, 0.)).rgb, e = texture2D(tD, vUv + vec2(0., p.y)).rgb, f = texture2D(tD, vUv - vec2(0., p.y)).rgb, mi = min(c, min(min(h, b), min(e, f))), ma = max(c, max(max(h, b), max(e, f))); c = clamp(c + (c * 4. - h - b - e - f) * .22, mi * .92, ma * 1.06); } float a = 1.; if (uAo > 0.) { a = 0.; for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) a += texture2D(tA, vUv + (vec2(i, j) - 1.5) * uPx).r; a /= 16.; a = mix(1., a, uAo); } c *= mix(vec3(a), vec3(1.), vec3(.05, .03, .0)) * uTe; float l = dot(c, vec3(.2126, .7152, .0722)); c = max(vec3(0.), mix(vec3(l), c, uSat)); c = pow(c / .18, vec3(uCon)) * .18; vec2 v = vUv - .5; c *= 1. - uVi * smoothstep(.12, .62, dot(v, v) * 1.5); gl_FragColor = vec4(c, 1.); }`});
  }
  setSize(w, h) { this.rt.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1)); this.c.uniforms.uPx.value.set(2 / w, 2 / h); }
  render(R, W, I) {
    const C = this.cam; if (this.actif && C) { this.a.uniforms.tP.value = I.depthTexture; this.a.uniforms.uI.value.copy(C.projectionMatrixInverse); const p = C.projectionMatrix.elements; this.a.uniforms.uK.value.set(p[0] * .5, p[5] * .5); R.setRenderTarget(this.rt); this.q.material = this.a; this.q.render(R); }
    this.c.uniforms.uAo.value = this.actif ? 1 : 0; this.c.uniforms.tD.value = I.texture; this.c.uniforms.tA.value = this.rt.texture; R.setRenderTarget(this.renderToScreen ? null : W); this.q.material = this.c; this.q.render(R);
  }
}
