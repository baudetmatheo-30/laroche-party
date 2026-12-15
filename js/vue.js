/* L'écran à distance : il reçoit les ordres de l'écran de jeu et les rejoue ici, avec sa propre 3D et son propre son. */
import * as A from './scene.js?v=10';
import {bruitages, mettrePiste, PISTES} from './son.js?v=10';
const $ = s => document.querySelector(s), code = location.hash.slice(1).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4), dehors = m => { if (parent !== window) parent.postMessage({lp: 1, ...m}, location.origin); };
document.body.classList.add('miroir');

/* ---------- Son ---------- */
let ac = null, gFx = null, muet = false, air = null, piste = null, ex = null; const VOL = {mus: .22, fx: .7, ext: .9};
const mu = new Audio(), au = new Audio(); mu.loop = true; au.preload = 'auto'; const {note, son} = bruitages(() => ({ac, gFx}));
let refus = false; const alerte = () => { $('#sonko').hidden = muet || !!ac && ac.state === 'running' && !refus; };
const lire = e => e.play().then(() => { refus = false; alerte(); }, x => { if (x.name === 'NotAllowedError') { refus = true; alerte(); } });
function musique(k) { air = k; if (!k || !PISTES[k]) return mu.pause(); if (piste !== k) { piste = k; mettrePiste(mu, k, () => { if (ac) lire(mu); }); } mu.volume = VOL.mus; mu.muted = muet; if (ac && mu.getAttribute('src')) lire(mu); }
function extrait(d) { ex = d && {...d, recu: performance.now()}; if (!d?.u || !d.j) return au.pause(); if (au.src !== d.u) au.src = d.u; au.volume = VOL.ext; au.muted = muet; const caler = () => { const p = d.p + (performance.now() - ex.recu) / 1000; if (Math.abs(au.currentTime - p) > .6) try { au.currentTime = p; } catch (e) {} }; if (au.readyState) caler(); else au.addEventListener('loadedmetadata', caler, {once: true}); if (ac) lire(au); }
/* Les tablettes n'autorisent le son qu'après un appui : on réveille tout d'un coup à ce moment-là */
const RIEN = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
function debloquer() {
  if (!ac || ac.state === 'closed') { ac = new (window.AudioContext || window.webkitAudioContext)(); gFx = ac.createGain(); gFx.gain.value = muet ? 0 : VOL.fx; gFx.connect(ac.destination); ac.onstatechange = alerte; }
  if (ac.state !== 'running') ac.resume().then(alerte, alerte); refus = false;
  if (!au.src) { au.src = RIEN; au.play().catch(() => {}); } if (ex?.j && au.paused) extrait(ex); if (air) { if (mu.paused) musique(air); } else if (!mu.src) { mu.src = RIEN; mu.play().then(() => { if (!air) mu.pause(); }, () => {}); }
  setTimeout(alerte, 500);
}
window.debloquer = debloquer; for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, () => { if (!ac || ac.state !== 'running' || refus) debloquer(); }, {capture: true, passive: true});
$('#bson').onclick = () => { muet = !muet; if (gFx) gFx.gain.value = muet ? 0 : VOL.fx; mu.muted = au.muted = muet; if (muet) window.speechSynthesis?.cancel(); $('#bson').textContent = muet ? 'Son coupé' : 'Son'; alerte(); };
function dire(t) {
  const L = (window.speechSynthesis?.getVoices() || []).filter(v => /^fr/i.test(v.lang)), v = L.find(v => /premium|enhanced|natural/i.test(v.name)) || L.find(v => /thomas|audrey|google/i.test(v.name)) || L[0]; if (!v || muet || !ac) return;
  const u = dire.u = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = v.lang; u.rate = .96; u.pitch = .82; mu.volume = VOL.mus * .3; u.onend = u.onerror = () => { mu.volume = VOL.mus; }; speechSynthesis.cancel(); speechSynthesis.speak(u);
}

/* ---------- Textes ---------- */
const IM = new Map(), NO = new Map(), SVG = 'http://www.w3.org/2000/svg';
const poser = (n, k, v) => { if (v == null) return n.removeAttribute(k); if (/^on/i.test(k) || /^\s*javascript:/i.test(v)) return; n.setAttribute(k, k === 'src' && IM.has(v) ? IM.get(v) : v); };
function naitre(a) {
  let n; if (a.length === 2) n = document.createTextNode(a[1]);
  else { const t = /^(script|iframe|object|embed)$/i.test(a[1]) ? 'span' : a[1]; n = a[2] ? document.createElementNS(SVG, t) : document.createElement(t); for (const k in a[3]) poser(n, k, a[3][k]); n.append(...a[4].map(naitre)); }
  NO.set(a[0], n); return n;
}
const oublier = () => { for (const [k, n] of NO) if (!n.isConnected) NO.delete(k); };
const corps = c => { const g = ['miroir', 'l3'].filter(x => document.body.classList.contains(x)); document.body.className = c.split(/\s+/).filter(x => x && x !== 'clic' && x !== 'l3').concat(g, sansTel ? 'duo' : []).join(' '); };
function qr() { const z = $('#qrs'); if (!z || z.childElementCount || !window.qrcode) return; const u = new URL('manette.html', location.href); u.search = '?loin'; u.hash = code; const q = window.qrcode(0, 'M'); q.addData(u.href); q.make(); z.innerHTML = q.createSvgTag({scalable: true, margin: 2}); $('#qr p') && ($('#qr p').textContent = 'Scanne avec ton téléphone'); }
let sansTel = false; window.modeDuo = v => { sansTel = v; document.body.classList.toggle('duo', v); $('#bduo').textContent = v ? 'Cacher la manette' : 'Jouer sur cet écran'; };
$('#bduo').onclick = () => dehors({duo: !sansTel}); $('#bduo').hidden = parent === window;
const petite = v => { if (!v) return; const i = new Image(); i.onload = () => { const c = $('#mini'), g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); }; i.src = v; };

/* ---------- 3D ---------- */
let N = null; const lireV = v => !v || typeof v !== 'object' ? v : v.$N ? N : v.$n ? N?.[v.$n] : Array.isArray(v) ? v.map(lireV) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, lireV(x)]));
function ordre(f, a) { if (!Object.hasOwn(A, f) || typeof A[f] !== 'function' || f === 'init') return; try { const r = A[f](...a.map(lireV).map(x => x === null ? undefined : x)); if (f === 'ile') N = r; else r?.catch?.(() => {}); } catch (e) { (window.__ko ||= []).push(f + ' ' + e); } }

/* ---------- Réception ---------- */
let peer, conn, vu = 0, essai = 0, entre = false;
function recu(d) {
  vu = Date.now(); if (!d) return; if (d.t === 'ping') return conn.send({t: 'pong', h: d.h});
  if (d.t === 'im') IM.set(d.k, d.v);
  else if (d.t === 'a') ordre(d.f, d.a);
  else if (d.t === 'd') {
    for (const [i, L] of d.e) { const n = NO.get(i); if (!n) continue; const C = L.map(x => Array.isArray(x) ? naitre(x) : NO.get(x)).filter(Boolean), S = new Set(C); [...n.childNodes].forEach(x => { if (!S.has(x)) x.remove(); }); C.forEach((x, k) => { if (n.childNodes[k] !== x) n.insertBefore(x, n.childNodes[k] || null); }); }
    for (const [i, k, v] of d.x) { const n = NO.get(i); if (n) poser(n, k, v); } for (const [i, v] of d.v) { const n = NO.get(i); if (n) n.data = v; } if (d.b != null) corps(d.b); if (NO.size > 4000) oublier();
  }
  else if (d.t === 'son') son(d.n); else if (d.t === 'note') note(...d.a); else if (d.t === 'mu') musique(d.k); else if (d.t === 'au') extrait(d); else if (d.t === 'dit') dire(d.x); else if (d.t === 'mini') petite(d.v);
  else if (d.t === 'tout') {
    NO.clear(); corps(d.b); for (const [id, a] of d.r) { const n = document.getElementById(id); NO.set(a[0], n); for (const x of [...n.attributes]) if (x.name !== 'id') n.removeAttribute(x.name); for (const k in a[3]) poser(n, k, a[3][k]); n.replaceChildren(...a[4].map(naitre)); }
    qr(); petite(d.mini); d.a.forEach(([f, a]) => ordre(f, a)); musique(d.son.k); extrait(d.son.au); entre = true; essai = 0; etat(''); dehors({etat: 'ok'});
  }
}
function etat(t) { const b = $('#etatv'); b.hidden = !t; b.textContent = t; }
/* Trois cas bien distincts : code faux, réseau qui refuse le lien direct, ou simple coupure */
function connecter() {
  clearTimeout(connecter.t); if (!window.Peer) return dehors({etat: 'reseau'}); try { peer?.destroy(); } catch (e) {}
  const p = peer = new window.Peer(undefined, {config: {iceServers: [{urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun.cloudflare.com:3478']}]}}); let ouvert = false, absent = false, serveur = false;
  const rater = () => { if (p !== peer || rater.n) return; rater.n = 1; clearTimeout(connecter.t); essai++; if (entre) etat('Connexion perdue, on réessaie…'); else if (absent) { dehors({etat: 'absent'}); if (essai > 2) return; } else if (essai > 1) dehors({etat: serveur ? 'bloque' : 'reseau'}); connecter.t = setTimeout(connecter, 2000); };
  connecter.t = setTimeout(() => { if (!ouvert) rater(); }, 14000);
  p.on('error', e => { if (ouvert && e.type !== 'peer-unavailable') return; absent = e.type === 'peer-unavailable'; rater(); });
  p.on('open', () => { serveur = true; const c = conn = p.connect('laroche-party-' + code, {reliable: true}); c.on('open', () => { ouvert = true; vu = Date.now(); clearTimeout(connecter.t); c.send({t: 'ecran'}); }); c.on('data', recu); c.on('close', rater); });
}
let batt = Date.now(); setInterval(() => { const t = Date.now(), gele = t - batt > 6000; batt = t; if (gele) vu = t; if (conn?.open && t - vu > 12000) { vu = Date.now(); connecter(); } }, 3000);
let cache = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) { cache = Date.now(); return; } navigator.wakeLock?.request('screen').catch(() => {}); if (ac) ac.resume().then(alerte, alerte); if (entre && Date.now() - cache > 4000) { if (conn?.open && Date.now() - vu < 7000) conn.send({t: 'ecran'}); else connecter(); } });
navigator.wakeLock?.request('screen').catch(() => {});
$('#bplein').onclick = () => { const d = parent === window ? document : parent.document, e = d.documentElement; if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen).call(d); else (e.requestFullscreen || e.webkitRequestFullscreen)?.call(e); };
if (!document.documentElement.requestFullscreen && !document.documentElement.webkitRequestFullscreen) $('#bplein').hidden = true;

A.init($('#c')); A.salon([]); { const h = setInterval(() => { if (A.logoPret()) { document.body.classList.add('l3'); clearInterval(h); } }, 200); }
if (code.length === 4) connecter(); else dehors({etat: 'absent'});
window.VUE = {au, mu, get conn() { return conn; }};
