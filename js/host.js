/* La régie : l'écran commun. Il tient les règles ; les téléphones ne font qu'afficher et répondre. */
import * as A from './scene.js?v=3';
import {MONDES, BOSS, PERDU, LILA} from './mondes.js?v=3';
import {portrait, clean, hasard, SKINS} from './perso.js?v=3';

const $ = s => document.querySelector(s), esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd = n => Math.floor(Math.random() * n), mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }, pick = a => a[rnd(a.length)];
const pl = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;
const LS = {get(k, d) { try { return JSON.parse(localStorage.getItem('lp2-' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('lp2-' + k, JSON.stringify(v)); } catch (e) {} }};

/* ---------- Questions ---------- */
const CATS = [{n: 'GÉOGRAPHIE', l: 'Géographie', c: '#2f8fff'}, {n: 'SPECTACLE', l: 'Spectacle', c: '#ff4f9a'}, {n: 'HISTOIRE', l: 'Histoire', c: '#ffbf1f'}, {n: 'ARTS', l: 'Arts et livres', c: '#8f5a36'}, {n: 'SCIENCES', l: 'Sciences et nature', c: '#27a35a'}, {n: 'LOISIRS', l: 'Sport et loisirs', c: '#ff7a1f'}];
const DE = {geo: 0, cinema: 1, musique: 1, pop: 1, histoire: 2, arts: 3, sciences: 4, nature: 4, sport: 5, bouffe: 5};
const Q = [];
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return h; };
const deja = new Set(), ajouter = (cat, lv, l) => { const [q, ...a] = l; if (deja.has(q)) return; deja.add(q); Q.push({cat, lv, q, a, h: hash(q + a[0])}); };
for (const [t, o] of Object.entries(window.QUIZ)) o.niveaux.forEach((s, lv) => s.trim().split('\n').forEach(l => ajouter(DE[t], lv, l.split('|'))));
(window.PLUS || []).forEach(x => ajouter(...x));
let vus = new Set(LS.get('vus', []));
function question(cat, niv) {
  const [a, b] = [[0, 1], [0, 3], [2, 4], [1, 2], [3, 4]][niv]; let p = Q.filter(q => (cat == null || q.cat === cat) && q.lv >= a && q.lv <= b), f = p.filter(q => !vus.has(q.h));
  if (!f.length) { p.forEach(q => vus.delete(q.h)); f = p; }
  const lv = pick([...new Set(f.map(q => q.lv))]), q = pick(f.filter(x => x.lv === lv)); vus.add(q.h); LS.set('vus', [...vus]);
  return {...q, o: mix([0, 1, 2, 3])};
}

/* ---------- Joueurs ---------- */
const COUL = ['#e8452c', '#1f7de0', '#1f9d57', '#c0379a', '#d98200', '#6b46d9', '#0c8f99', '#8a5a3a', '#4d5b66', '#b3203a'];
const BASE = {
  nyna: {nom: 'Nyna', look: {peau: 1, coupe: 4, cheveux: 1, yeux: 1, iris: 1, bouche: 1, tenue: 7, haut: 7, bas: 1}}, mina: {nom: 'Mina', look: {peau: 2, coupe: 9, cheveux: 0, yeux: 0, iris: 0, bouche: 5, tenue: 3, haut: 4, acc: 0}},
  matheo: {nom: 'Mathéo', look: {peau: 1, coupe: 12, cheveux: 2, yeux: 0, iris: 3, bouche: 0, tenue: 5, haut: 9, bas: 0, acc: 0}}, mathis: {nom: 'Mathis', look: {peau: 2, coupe: 1, cheveux: 1, yeux: 2, iris: 2, bouche: 1, tenue: 1, haut: 1, bas: 1, acc: 3}},
  clementine: {nom: 'Clémentine', look: {peau: 0, coupe: 2, cheveux: 6, yeux: 1, iris: 2, bouche: 0, tenue: 4, haut: 2, bas: 0, acc: 1}}
};
let profils = LS.get('profils', null) || structuredClone(BASE);
const garder = () => LS.set('profils', profils);
/* Les robots : ils répondent tout seuls, avec un délai et des erreurs */
const sk = n => ({skin: SKINS.findIndex(x => x.n.startsWith(n))}), ROBOTS = {bot1: {nom: 'Boulon', look: sk('Boulon')}, bot2: {nom: 'Galet', look: sk('Galet')}, bot3: {nom: 'Gérard', look: sk('Gérard')}}; let nivBot = .58;
function robot(p, s, sec) {
  const n = s.n, max = (sec || 8) * 800; let v = 1, d = 700 + rnd(900);
  if (s.piege) { if (Math.random() > .07) return; } if (s.vite) d = 260 + rnd(600) / (nivBot + .3);
  if (s.k === 'btns') { const b = s.b.map(x => x.i), bon = s.bon != null && (s.sur || Math.random() < nivBot); v = bon ? s.bon : pick(s.bon != null && b.length > 1 ? b.filter(x => String(x) !== String(s.bon)) : b); d = s.bon != null && !s.sur ? 1800 + rnd(5200) * (1.3 - nivBot) : 900 + rnd(1400); }
  if (s.k === 'tap') { v = Math.round(sec * (3.5 + nivBot * 4 + Math.random())); d = sec * 1000; }
  setTimeout(() => { if (p.scr?.n === n) p.res?.(String(v)); }, s.k === 'tap' ? d : Math.min(d, max));
}
let J = [], conns = new Set(), jeu = null, phase = 'lobby', imgs = {};
const img = p => { const k = JSON.stringify(p.look); return imgs[k] ||= portrait(p.look); };
const tete = (p, s = '', x = '') => `<div class="tete ${x}" style="--c:${p.c}"><img alt="" src="${img(p)}">${esc(p.nom)}${s ? `<small>${s}</small>` : ''}</div>`;
const J1 = id => J.find(p => p.id === id);
function asseoir(id, o = {}) {
  const f = profils[id] || ROBOTS[id]; let p = J1(id);
  if (!p) { if (J.length >= 10) return null; p = {id, c: COUL.find(c => !J.some(j => j.c === c)) || COUL[0], n: 0}; J.push(p); }
  Object.assign(p, {nom: f.nom, look: clean(f.look)}, o); return p;
}
function entrer(conn, d) {
  const nom = String(d.nom || '').trim().slice(0, 12); if (!nom) return;
  let id = Object.hasOwn(profils, String(d.id)) ? d.id : Object.keys(profils).find(k => profils[k].nom.toLowerCase() === nom.toLowerCase()) || 'j' + Date.now().toString(36);
  const deja = J1(id); if (deja?.conn && deja.conn !== conn) { try { deja.conn.send({t: 'scr', n: -1, k: 'wait', t2: 'Ce joueur est passé sur un autre téléphone'}); deja.conn.joueur = null; } catch (e) {} }
  if (conn.joueur && conn.joueur !== id) { const v = J1(conn.joueur); if (v) v.conn = null; }
  profils[id] = {...profils[id], nom, look: clean(d.look)}; garder();
  const p = asseoir(id, {conn, local: false, vu: Date.now()}); if (!p) return conn.send({t: 'scr', n: -1, k: 'wait', t2: 'La table est pleine', s: '10 joueurs au maximum.'});
  conn.joueur = id; conn.send({t: 'ok', id, nom, look: p.look, c: p.c}); son('entre');
  maj(); pousser(p); salle();
}
function partir(conn) { conns.delete(conn); const p = J.find(j => j.conn === conn); if (p) { p.conn = null; if (phase === 'lobby') setTimeout(() => { if (phase === 'lobby' && !p.conn && !p.local) { J = J.filter(j => j !== p); maj(); } }, 8000); maj(); } }
const salle = () => { const m = {t: 'salle', profils: Object.entries(profils).map(([id, p]) => ({id, nom: p.nom, look: p.look, la: !!J1(id)?.conn}))}; conns.forEach(c => { if (!c.joueur) c.send(m); }); };

/* ---------- Connexion ---------- */
let peer = null, code = '';
function ouvrir() {
  if (!window.Peer) { $('#etat').textContent = 'Pas de connexion : jouez sans téléphone, ou rechargez la page.'; return; }
  const al = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; code = sessionStorage.getItem('lp2-code') || Array.from({length: 4}, () => al[rnd(al.length)]).join('');
  peer = new window.Peer('laroche-party-' + code);
  peer.on('open', () => {
    sessionStorage.setItem('lp2-code', code); const url = new URL('manette.html', location.href); url.search = ''; url.hash = code; const q = window.qrcode(0, 'M'); q.addData(url.href); q.make();
    $('#qrs').innerHTML = q.createSvgTag({scalable: true, margin: 2}); $('#code').textContent = $('#code2').textContent = code; $('#etat').textContent = url.host + url.pathname;
  });
  peer.on('connection', c => { c.on('open', () => { conns.add(c); c.send({t: 'salle', profils: []}); salle(); }); c.on('data', d => recu(c, d)); c.on('close', () => partir(c)); c.on('error', () => partir(c)); });
  peer.on('disconnected', () => setTimeout(() => { if (peer && !peer.destroyed && peer.disconnected) peer.reconnect(); }, 1500));
  peer.on('error', e => { if (e.type === 'unavailable-id') { sessionStorage.removeItem('lp2-code'); peer.destroy(); setTimeout(ouvrir, 400); } else if (!$('#qrs').innerHTML) { $('#etat').textContent = 'Salon injoignable. Nouvel essai…'; peer.destroy(); setTimeout(ouvrir, 4000); } });
}
function recu(c, d) {
  if (!d || typeof d !== 'object') return; const p = J1(c.joueur); if (p) p.vu = Date.now();
  if (d.t === 'qui') salle(); if (d.t === 'hello') entrer(c, d);
  if (d.t === 'in' && p) { if (p.res && d.n === p.scr.n) repondre(p, d.v); else if (phase === 'lobby' && JEUX[d.v]) choisir(d.v, p); }
}
setInterval(() => { conns.forEach(c => { try { c.send({t: 'ping'}); } catch (e) {} }); J.forEach(p => { if (p.conn && Date.now() - p.vu > 12000) { const c = p.conn; partir(c); try { c.close(); } catch (e) {} } }); }, 3000);
const envoyer = (p, m) => { try { p.conn?.send(m); } catch (e) {} };
function pousser(p) { const s = p.scr || p.idle; if (!s) return; const {fin, bon, sur, piege, vite, ...m} = s; if (fin) m.sec = Math.max(1, Math.ceil((fin - Date.now()) / 1000)); envoyer(p, {t: 'scr', n: 0, ...m}); }

/* ---------- Demander quelque chose à un joueur ---------- */
const STOP = Symbol('stop'); let pend = new Set(), run = 0, seq = 0;
const P = f => new Promise((ok, ko) => { const e = {ko}; pend.add(e); f(v => { pend.delete(e); ok(v); }); });
const dodo = ms => P(ok => setTimeout(ok, ms));
const G = async x => { const r = run; let v; try { v = await x; } catch (e) { throw r !== run ? STOP : e; } if (r !== run) throw STOP; return v; };
function repondre(p, v) { const s = p.scr; if (s.b && !s.b.some(b => String(b.i) === String(v))) return; if (s.k === 'tap') v = Math.min(+v || 0, (s.dur || 5) * 15); p.res(v); }
function ask(p, scr, sec = 0) {
  p.res?.(null);
  return P(ok => { let tm; p.scr = {...scr, n: ++seq, sec, dur: sec, fin: sec ? Date.now() + sec * 1000 : 0}; p.res = v => { clearTimeout(tm); p.res = p.scr = null; dessLocal(); ok(v); }; if (sec) tm = setTimeout(() => p.res?.(null), sec * 1000 + 900); pousser(p); dessLocal(); if (p.bot) robot(p, p.scr, sec); });
}
const boutons = (t2, b, o = {}) => ({k: 'btns', t2, b: b.map(x => Array.isArray(x) ? {i: x[0], l: x[1], k: x[2]} : x), ...o});
const tous = async (ps, f, sec, cb) => Object.fromEntries(await Promise.all(ps.map(async p => { const v = await ask(p, f(p), sec); cb?.(p, v); if (v == null) attendre(p, 'Temps écoulé'); return [p.id, v]; })));
const annuler = ps => ps.forEach(p => { if (p.res) { p.res(null); attendre(p); } });
async function premier(ps, f, sec) { return P(ok => { let n = ps.length, fini = false; ps.forEach(p => ask(p, f(p), sec).then(v => { n--; if (fini) return; if (v != null) { fini = true; annuler(ps.filter(x => x !== p)); ok([p, v]); } else if (!n) { fini = true; ok([null, null]); } }, () => {})); }); }
function attendre(p, t2 = 'Regarde l\'écran', s = '') { p.idle = {k: 'wait', t2, s}; if (!p.scr) pousser(p); }
const calme = (t, s) => J.forEach(p => attendre(p, t, s));
/* Bouton « suite » : sur l'écran et sur tous les téléphones */
async function suite(l = 'Continuer', sec = 0, ps = J) {
  const b = document.createElement('button'); b.className = 'b r'; b.style.marginTop = '20px'; b.textContent = l; ($('#scene .carte') || $('#scene')).append(b);
  const tel = ps.filter(p => p.conn); await P(ok => { let f = false; const go = () => { if (!f) { f = true; annuler(tel); ok(); } }; b.onclick = go; if (sec) setTimeout(go, sec * 1000); tel.forEach(p => ask(p, {k: 'big', l, c: 'j', ap: 'C\'est parti'}).then(v => { if (v != null) go(); }, () => {})); }); b.remove();
}
/* Joueurs sans téléphone : leurs boutons s'affichent sur l'écran */
let locTap = {};
function dessLocal() {
  $('#local').innerHTML = J.filter(p => p.scr && !p.conn && !p.bot && !(p.scr.k === 'big' && p.scr.c === 'j' && p.scr.ap === 'C\'est parti')).map(p => { const s = p.scr; return `<div class="bl"><b>${esc(p.nom)}${s.t2 ? ' : ' + esc(s.t2) : ''}</b><div class="rang">${s.k === 'btns' ? s.b.map(b => `<button class="b s" data-p="${p.id}" data-v="${esc(b.i)}">${esc(b.l)}</button>`).join('') : s.k === 'big' ? `<button class="b s r" data-p="${p.id}" data-v="1">${esc(s.l)}</button>` : s.k === 'tap' ? `<button class="b s r" data-p="${p.id}" data-tap="1">${locTap[p.id] || 0}</button>` : s.k === 'mot' ? `<span class="t" style="font-size:26px">${esc(s.mot)}</span><button class="b s j" data-p="${p.id}" data-v="ok">Trouvé</button><button class="b s" data-p="${p.id}" data-v="pass">Passer</button>` : `<button class="b s" data-p="${p.id}" data-mot="1">Voir mon mot</button><button class="b s" data-p="${p.id}" data-v="1">C'est vu</button>`}</div></div>`; }).join('');
}
$('#local').onclick = e => { const b = e.target.closest('[data-p]'), p = b && J1(b.dataset.p); if (!p?.scr) return; if (b.dataset.mot) { b.textContent = p.scr.mot; setTimeout(() => { b.textContent = 'Voir mon mot'; }, 2500); } else if (b.dataset.tap) { b.textContent = locTap[p.id] = (locTap[p.id] || 0) + 1; } else repondre(p, b.dataset.v); };

/* ---------- Affichage ---------- */
const tv = (h = '', c = '') => { const s = $('#scene'); s.className = c; s.innerHTML = h; };
const typo = s => String(s ?? '').replace(/-(?=t-|ce\b|il\b|elle\b|on\b|tu\b|vous\b|je\b|là\b)/g, '-\u2060').replace(/ (?=[?!:;»])/g, '\u00a0').replace(/« /g, '«\u00a0');
const carte = (sur, t, p = '', plus = '', c = '#0f4a5c') => tv(`<div class="carte">${sur ? `<span class="sur t" style="--c:${c}">${esc(sur)}</span>` : ''}<h2>${typo(t)}</h2>${p ? `<p>${typo(p)}</p>` : ''}${plus}</div>`);
const bandeau = (t, pos = 'hautp') => tv(`<div class="bandeau t">${typo(esc(t))}</div>`, pos);
const barre = s => s ? `<div class="chrono"><i style="animation-duration:${s}s"></i></div>` : '';
const camem = (l, n = 6) => `<svg viewBox="-21 -21 42 42" aria-label="${l.length} parts"><circle r="20.500" fill="#0b2a38"/>${CATS.map((c, k) => { const a = k * Math.PI / 3, b = a + Math.PI / 3; return `<path d="M0 0L${Math.sin(a) * 18} ${-Math.cos(a) * 18}A18 18 0 0 1 ${Math.sin(b) * 18} ${-Math.cos(b) * 18}Z" fill="${l.includes(k) ? c.c : '#31505d'}" stroke="#0b2a38" stroke-width="1.500"/>`; }).join('')}</svg>`;
let info = null, actif = null, okIds = new Set();
function hud() { document.body.classList.toggle('salon', phase === 'lobby'); $('#hud').innerHTML = J.map(p => `<div class="jo ${actif === p.id ? 'on' : ''} ${!p.conn && !p.local ? 'off' : ''}" style="--c:${p.c}"><img alt="" src="${img(p)}"><b>${esc(p.nom)}</b><span>${info ? info(p) : `Niveau ${niveau(profils[p.id]?.xp)}${p.bot ? '' : p.local ? ', sans tél.' : ''}`}</span>${okIds.has(p.id) ? '<i class="ok"></i>' : ''}</div>`).join(''); }
const niveau = xp => Math.floor((1 + Math.sqrt(1 + (xp || 0) / 12.5)) / 2);
const cocher = p => { okIds.add(p.id); son('tic'); hud(); };
function maj() { hud(); salle(); if (phase === 'lobby') { A.salon(J); menu(); } else A.joueurs(J); dessLocal(); }

/* ---------- Sons et musique ---------- */
let ac = null, muet = false, gFx = null, gMu = null; const vol = {mus: .45, fx: .8, ext: .9, ...LS.get('vol', {})};
const niveaux = () => { if (gFx) { gFx.gain.value = muet ? 0 : vol.fx; gMu.gain.value = muet ? 0 : vol.mus * 1.3; } au.volume = muet ? 0 : vol.ext; LS.set('vol', {mus: vol.mus, fx: vol.fx, ext: vol.ext}); };
const audio = () => { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); gFx = ac.createGain(); gMu = ac.createGain(); gFx.connect(ac.destination); gMu.connect(ac.destination); niveaux(); if (!mode) musique(phase === 'lobby' ? 'salon' : 'jeu'); } ac.resume(); return ac; };
function note(f, t, d, v = .16, w = 'triangle', gl = 0, out = gFx, abs = 0) { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), s = abs || ac.currentTime + t; o.type = w; o.frequency.setValueAtTime(f, s); if (gl) o.frequency.exponentialRampToValueAtTime(gl, s + d); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .01); g.gain.exponentialRampToValueAtTime(.001, s + d); o.connect(g).connect(out); o.start(s); o.stop(s + d + .02); return o; }
const son = n => { ({entre: () => [523, 784].forEach((f, i) => note(f, i * .09, .2)), tic: () => note(1200, 0, .05, .07), saut: () => note(320, 0, .14, .12, 'sine', 620), de: () => { for (let i = 0; i < 7; i++) note(150 + rnd(120), i * .13, .06, .14, 'square'); }, oui: () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * .08, .25)), non: () => note(220, 0, .5, .16, 'sawtooth', 90), part: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => note(f, i * .09, .4, .15)), fin: () => [523, 523, 523, 659, 784, 784, 1047].forEach((f, i) => note(f, i * .14, .4, .16)), buzz: () => note(440, 0, .25, .2, 'square', 880), piece: () => [988, 1319].forEach((f, i) => note(f, i * .07, .25, .12, 'square'))})[n]?.(); };
/* Musique de fond originale, jouée en direct : marimba, basse et shaker sur quatre accords */
const MUS = {salon: {bpm: 96, ac: [[53, 57, 60, 64], [50, 53, 57, 60], [46, 53, 58, 62], [48, 55, 58, 64]], me: [72, -1, 69, 72, -1, 74, -1, 72, 69, -1, 67, -1, 65, 67, -1, -1]}, jeu: {bpm: 116, ac: [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62]], me: [69, -1, 72, -1, 76, -1, 74, 72, -1, 69, -1, 72, 67, -1, -1, 64]}};
let mode = null, pasM = 0, quand = 0, bruit = null;
const musique = m => { if (m !== mode) { mode = m; pasM = 0; quand = ac ? ac.currentTime + .15 : 0; } }, hz = n => 440 * 2 ** ((n - 69) / 12);
setInterval(() => {
  if (!ac || !mode || muet || !vol.mus || ac.state !== 'running') return; const M = MUS[mode], d = 60 / M.bpm / 4; if (quand < ac.currentTime) quand = ac.currentTime + .05;
  while (quand < ac.currentTime + .3) {
    const i = pasM % 16, me = Math.floor(pasM / 16), A4 = M.ac[me % 4], sec = Math.floor(me / 4) % 4; if (i === 0 || i === 6 || i === 11) note(hz(A4[0] - 12), 0, d * 3.5, .3, 'triangle', 0, gMu, quand); if ([0, 3, 6, 10, 13].includes(i)) note(hz(A4[1 + (i % 3)] + 12), 0, .35, .11, 'sine', 0, gMu, quand); if ([2, 8, 12].includes(i)) A4.slice(1).forEach(n => note(hz(n), 0, .22, .05, 'triangle', 0, gMu, quand));
    if (sec) { const n = M.me[(i + sec * 4 * (me % 2)) % 16]; if (n > 0) { note(hz(n), 0, .5, .13, 'sine', 0, gMu, quand); note(hz(n + 12), 0, .18, .04, 'sine', 0, gMu, quand); } }
    if (!bruit) { bruit = ac.createBuffer(1, 2400, ac.sampleRate); const b = bruit.getChannelData(0); for (let k = 0; k < 2400; k++) b[k] = (Math.random() * 2 - 1) * (1 - k / 2400) ** 3; } if (i % 2 === 0) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = bruit; g.gain.value = i % 4 ? .07 : .035; s.connect(g).connect(gMu); s.start(quand); }
    quand += d; pasM++;
  }
}, 100);
const couper = () => { au.pause(); if (phase !== 'lobby') musique('jeu'); };
addEventListener('pointerdown', () => { if (!ac) audio(); }, {once: true});
$('#bson').onclick = () => { audio(); const d = $('#dlg'); d.className = ''; d.innerHTML = `<h2>Le son</h2>${[['mus', 'Musique de fond'], ['fx', 'Effets'], ['ext', 'Extraits du blind test']].map(([k, l]) => `<label class="cur">${l}<input type="range" min="0" max="100" value="${Math.round(vol[k] * 100)}" data-v="${k}"><output>${Math.round(vol[k] * 100)}</output></label>`).join('')}<div class="rang" style="margin-top:22px"><button class="b" id="mu">${muet ? 'Remettre le son' : 'Tout couper'}</button><button class="b r" id="dno">Fermer</button></div>`; d.onclick = null; d.oninput = e => { const i = e.target; if (!i.dataset.v) return; vol[i.dataset.v] = i.value / 100; i.nextElementSibling.textContent = i.value; niveaux(); }; d.onchange = e => { if (e.target.dataset.v === 'fx') son('oui'); }; $('#mu').onclick = () => { muet = !muet; niveaux(); $('#mu').textContent = muet ? 'Remettre le son' : 'Tout couper'; $('#bson').textContent = muet ? 'Son coupé' : 'Son'; }; $('#dno').onclick = () => d.close(); d.showModal(); };
$('#bplein').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); };

/* ---------- Poser une question ---------- */
const K4 = ['#d6336c', '#1c7ed6', '#b86b00', '#2b8a3e'], ABC = 'ABCD';
async function poser(q, ps, sec, sur, sous = '') {
  okIds.clear(); const rep = {}, t0 = Date.now();
  const vue = (fin = false, plus = '') => carte(sur || CATS[q.cat].l, esc(q.q), sous, `<div class="rep">${q.o.map((o, i) => `<div style="--k:${K4[i]}" class="${fin ? o === 0 ? 'oui' : 'non' : ''}"><b>${ABC[i]}</b>${esc(q.a[o])}</div>`).join('')}</div>${fin ? plus + (q.fin || '') : barre(sec)}`, CATS[q.cat].c === '#ffbf1f' ? '#9a6b00' : CATS[q.cat].c);
  vue(); await tous(ps, () => boutons('', q.o.map((o, i) => [o, `${ABC[i]}. ${q.a[o]}`, K4[i]]), {s: q.q, bon: 0}), sec, (p, v) => { rep[p.id] = {ok: v != null && +v === 0, ms: Date.now() - t0, v}; cocher(p); });
  const bons = ps.filter(p => rep[p.id].ok).sort((a, b) => rep[a.id].ms - rep[b.id].ms); okIds.clear(); hud();
  vue(true, `<p style="color:var(--encre)">${bons.length ? 'Bonne réponse : ' + bons.map(p => esc(p.nom)).join(', ') : 'Personne n\'a trouvé'}</p>`); son(bons.length ? 'oui' : 'non'); bons.forEach(p => A.fete(p.id)); ps.forEach(p => attendre(p, rep[p.id].ok ? 'Bonne réponse !' : 'Raté', rep[p.id].ok ? '' : `C'était : ${q.a[0]}`));
  await dodo(q.fin ? 5200 : 3200); return {rep, bons};
}
let opts = {niv: 1, amb: 1}, soft = 0, force = 1, verres = {};
const gorg0 = n => soft ? pl(n, 'gage') : pl(n, 'gorgée'), gorg = n => gorg0(n * force), boit = (p, n) => { if (!p.bot) verres[p.id] = (verres[p.id] || 0) + n * force; };
const actifSet = p => { actif = p?.id ?? null; hud(); };

/* ---------- Fin de partie ---------- */
async function finir(nom, cl) {
  couper(); LS.set('partie', null); actif = null; okIds.clear(); info = p => { const r = cl.find(x => x.p === p); return r ? `+${r.xp} XP` : ''; };
  cl.forEach((r, i) => { const f = profils[r.p.id]; if (!f) return; f.xp = (f.xp || 0) + r.xp; f.parties = (f.parties || 0) + 1; if (r.win) f.wins = (f.wins || 0) + 1; }); garder();
  const w = cl.filter(r => r.win).map(r => r.p); A.podium(cl.map(r => r.p.id), J); son('fin'); cl.forEach(r => attendre(r.p, r.win ? 'Victoire !' : 'Partie terminée', `${r.txt}, +${r.xp} XP`)); hud();
  const v = Object.entries(verres).filter(([, n]) => n).sort((a, b) => b[1] - a[1]);
  tv(`<div class="bandeau t">${w.length ? `${esc(w.map(p => p.nom).join(' et '))} ${w.length > 1 ? 'gagnent' : 'gagne'} !` : esc(nom)}</div><p class="t" style="color:#fff;margin-top:12px;font-size:20px;text-shadow:0 2px 6px #000">${cl.map(r => `${esc(r.p.nom)} : ${esc(r.txt)}`).join('   ·   ')}</p>${v.length ? `<p style="color:#fff;margin-top:6px;text-shadow:0 2px 6px #000">${v.map(([id, n]) => `${esc(J1(id)?.nom)} ${gorg0(n)}`).join(', ')}.${soft ? '' : ' Pensez à boire de l\'eau.'}</p>` : ''}`, 'hautp');
  await suite('Retour au salon', 90);
}

const CARTES = k => [...new Set(window.PARTY[k].slice(0, (+opts.amb || 0) + 1).flatMap((s, i) => s.trim().split('\n').map(t => ({t, r: Math.random() + (i === +opts.amb ? 0 : .6)}))).sort((a, b) => a.r - b.r).map(x => x.t))];
let pioche = {}; const tirer = k => { if (!pioche[k]?.length) pioche[k] = CARTES(k); return pioche[k].shift(); };
let coqVus = new Set(LS.get('coqVus', [])); const COQ = (window.COQUIN || '').trim().split('\n').map(l => l.split('|'));
function coquine() { let L = COQ.filter(x => !coqVus.has(hash(x[0]))); if (!L.length) { coqVus.clear(); L = COQ; } const [q, ...a] = pick(L); coqVus.add(hash(q)); LS.set('coqVus', [...coqVus]); return {cat: 4, lv: 1, q, a, o: mix([0, 1, 2, 3])}; }
async function jamais(ps) {
  const t = tirer('jamais'); okIds.clear(); carte('Je n\'ai jamais', esc(t), 'Réponds en secret sur ton téléphone.', barre(20), '#c0307a'); const v = await tous(ps, () => boutons('', [['1', 'Déjà fait', '#c0307a'], ['0', 'Jamais', '#0f4a5c']], {s: t}), 20, cocher); okIds.clear(); const f = ps.filter(p => v[p.id] === '1'); f.forEach(p => boit(p, 1)); hud();
  carte('Je n\'ai jamais', esc(t), f.length ? `Déjà fait : ${gorg(1)} chacun` : 'Tout le monde est sage ici. Vraiment ?', f.length ? `<div class="tetes">${f.map(p => tete(p)).join('')}</div>` : '', '#c0307a'); son(f.length ? 'non' : 'oui'); return f;
}
async function vote(ps, sur, t, sous, sec = 25, parmi = ps, soi = true) {
  okIds.clear(); carte(sur, esc(t), sous, barre(sec), '#5b35c4'); const v = await tous(ps, p => boutons('', parmi.filter(x => soi || x !== p).map(x => [x.id, x.nom, x.c]), {s: t}), sec, cocher); okIds.clear(); const n = {}; Object.values(v).forEach(x => { if (x) n[x] = (n[x] || 0) + 1; }); const mx = Math.max(0, ...Object.values(n)), el = parmi.filter(p => mx && n[p.id] === mx);
  carte(sur, esc(t), '', `<div class="tetes">${parmi.filter(p => n[p.id]).sort((a, b) => n[b.id] - n[a.id]).map(p => tete(p, pl(n[p.id], 'voix').replace('voixs', 'voix'), el.includes(p) ? '' : 'x')).join('') || '<p>Aucun vote</p>'}</div>`, '#5b35c4'); son('buzz'); return el;
}
async function defi(p, ps) {
  okIds.clear(); carte('Défi', `${esc(p.nom)}, action ou vérité ?`, '', `<div class="tetes">${tete(p)}</div>`, '#c4500a'); const k = await ask(p, boutons('Action ou vérité ?', [['action', 'Action', '#c4500a'], ['verite', 'Vérité', '#1c7ed6']]), 30) || pick(['action', 'verite']), t = tirer(k);
  carte(k === 'action' ? 'Action' : 'Vérité', esc(t), `Pour ${esc(p.nom)}, ou ${gorg(2)}. Les autres jugent sur leur téléphone.`, '', '#c4500a'); attendre(p, t); const au = ps.filter(x => x !== p), v = await tous(au, () => boutons(`${p.nom} l'a fait ?`, [['1', 'Validé', '#2b8a3e'], ['0', 'Pas validé', '#c62a2a']], {s: t}), 120, cocher), o = Object.values(v).filter(x => x === '1').length, n = Object.values(v).filter(x => x === '0').length; okIds.clear(); const ok = o >= n;
  if (!ok) boit(p, 2); hud(); bandeau(ok ? `${p.nom} a assuré !` : `Raté : ${gorg(2)} pour ${p.nom}`, ''); son(ok ? 'oui' : 'non'); if (ok) A.fete(p.id); await dodo(1900); return ok;
}
/* Mini-jeux : renvoient les joueurs du meilleur au moins bon */
const MINI = {
  async reflexe(ps) {
    carte('Réflexe', 'Attendez le signal…', 'Le premier qui appuie gagne. Trop tôt : éliminé !'); await dodo(1500); const tot = new Set(), sec = 2 + Math.random() * 4; await tous(ps, () => ({k: 'big', t2: 'Attends…', l: 'PAS ENCORE', c: 'j', ap: 'Trop tôt !', piege: 1}), 0 + sec, (p, v) => { if (v != null) { tot.add(p.id); son('non'); } });
    const bon = ps.filter(p => !tot.has(p.id)), ord = []; if (bon.length) { tv('<div class="bandeau t" style="font-size:120px">MAINTENANT !</div>'); son('buzz'); await tous(bon, () => ({k: 'big', t2: '', l: 'MAINTENANT !', vib: 1, ap: 'Reçu !', vite: 1}), 4, (p, v) => { if (v != null) { ord.push(p); cocher(p); } }); okIds.clear(); } return [...ord, ...bon.filter(p => !ord.includes(p)), ...ps.filter(p => tot.has(p.id))];
  },
  async martele(ps) { carte('Mitraillette', 'Appuyez le plus vite possible !', 'Départ dans 3 secondes'); calme('Prépare ton pouce'); await dodo(3000); locTap = {}; tv(`<div class="carte"><h2>Tapez, tapez, tapez !</h2>${barre(6)}</div>`); const v = await tous(ps, () => ({k: 'tap', t2: 'Tape !'}), 6); ps.forEach(p => { if (!p.conn && locTap[p.id]) v[p.id] = locTap[p.id]; }); const r = [...ps].sort((a, b) => (v[b.id] || 0) - (v[a.id] || 0)); carte('Mitraillette', 'Résultat', '', `<div class="tetes">${r.map(p => tete(p, `${v[p.id] || 0} appuis`)).join('')}</div>`); await dodo(2800); return r; },
  async eclair(ps) { const {bons} = await poser(question(null, +opts.niv || 0), ps, 15, 'Question éclair', 'Le plus rapide à trouver gagne.'); return [...bons, ...mix(ps.filter(p => !bons.includes(p)))]; },
  async seul(ps) { const m = Math.max(4, ps.length + 1); carte('Le plus petit, tout seul', `Choisissez un nombre de 1 à ${m}`, 'Le plus petit nombre choisi par une seule personne gagne.', barre(15)); const v = await tous(ps, () => boutons('Ton nombre', [...Array(m)].map((_, i) => [i + 1, String(i + 1)])), 15, cocher); okIds.clear(); const n = {}; Object.values(v).forEach(x => { if (x) n[x] = (n[x] || 0) + 1; }); const sc = p => v[p.id] ? (n[v[p.id]] === 1 ? 0 : 50) + +v[p.id] : 99, r = [...ps].sort((a, b) => sc(a) - sc(b)); carte('Le plus petit, tout seul', sc(r[0]) < 50 ? `${esc(r[0].nom)} gagne avec le ${v[r[0].id]}` : 'Personne n\'est seul sur son nombre', '', `<div class="tetes">${r.map(p => tete(p, v[p.id] ? 'a mis ' + v[p.id] : 'rien', sc(p) < 50 ? '' : 'x')).join('')}</div>`); await dodo(3200); return r; },
  /* Patate chaude : la bombe passe de main en main, celui qui l'a à la fin est dernier */
  async bombe(ps) {
    if (ps.length < 3) return MINI.reflexe(ps);
    let k = pick(ps); const fin = Date.now() + 9000 + rnd(9000); carte('Patate chaude', 'Une bombe circule !', 'Envoie-la vite à quelqu\'un d\'autre sur ton téléphone.', '', '#c62a2a'); calme('Une bombe circule…'); await dodo(2200);
    while (Date.now() < fin) { okIds.clear(); hud(); carte('Patate chaude', `${esc(k.nom)} a la bombe`, '', `<div class="tetes">${ps.map(p => tete(p, p === k ? 'TIC TAC' : '', p === k ? '' : 'x')).join('')}</div>`, '#c62a2a'); son('tic'); const v = await ask(k, boutons('La bombe ! À qui ?', ps.filter(p => p !== k).map(p => [p.id, p.nom, p.c]), {vite: 1}), Math.max(.6, (fin - Date.now()) / 1000)); attendre(k, 'Ouf !'); if (v != null && Date.now() < fin) k = J1(v) || k; else break; }
    son('buzz'); carte('BOUM !', `La bombe explose sur ${esc(k.nom)}`, '', `<div class="tetes">${tete(k)}</div>`, '#c62a2a'); await dodo(2600); return [...mix(ps.filter(p => p !== k)), k];
  },
  /* Trois portes, Lila derrière l'une d'elles */
  async portes(ps) {
    let viv = [...ps]; const sortis = []; for (let i = 0; i < 4 && viv.length > 1; i++) { okIds.clear(); hud(); carte('Les trois portes', 'Derrière une porte, il y a Lila', 'Choisis ta porte. Si c\'est la sienne, tu es éliminé.', barre(12), '#6a3fd6'); const v = await tous(viv, () => boutons('Quelle porte ?', [[1, 'Porte rouge', '#c62a2a'], [2, 'Porte verte', '#2b8a3e'], [3, 'Porte bleue', '#1c7ed6']]), 12, cocher); okIds.clear(); const l = 1 + rnd(3), out = viv.filter(p => +(v[p.id] || l) === l); carte('Les trois portes', `Lila était derrière la porte ${['', 'rouge', 'verte', 'bleue'][l]} !`, out.length ? `Éliminé : ${esc(out.map(p => p.nom).join(', '))}` : 'Personne ne se fait surprendre.', '', '#6a3fd6'); son(out.length ? 'non' : 'oui'); if (out.length < viv.length) { sortis.unshift(...mix(out)); viv = viv.filter(p => !out.includes(p)); } await dodo(2800); }
    return [...mix(viv), ...sortis];
  }
};
/* ========== JEU 1 : LE GRAND PLATEAU ==========
   Six cartes, 80 cases. Les questions donnent de l'élan (un dé bonus), mais les pièces, les objets, les pièges et Lila redistribuent. */
const HAUT = 79;
function mini(st, ps, PORTES) {
  const c = $('#mini'); c.hidden = !st; if (!st) return; const P = A.plan(), g = c.getContext('2d'), m = [0, 1].map(a => [Math.min(...P.map(p => p[a])), Math.max(...P.map(p => p[a]))]), k = Math.min((c.width - 56) / (m[0][1] - m[0][0]), (c.height - 56) / (m[1][1] - m[1][0])), X = p => c.width / 2 + (p[0] - (m[0][0] + m[0][1]) / 2) * k, Z = p => c.height / 2 + (p[1] - (m[1][0] + m[1][1]) / 2) * k; g.clearRect(0, 0, c.width, c.height); g.lineCap = g.lineJoin = 'round';
  for (const [w, s] of [[15, '#0b2a38'], [9, '#fff4d8']]) { g.lineWidth = w; g.strokeStyle = s; g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p), Z(p))); g.stroke(); }
  Object.keys(PORTES).forEach(i => { g.fillStyle = +i === HAUT ? '#e8452c' : '#e0a012'; g.beginPath(); g.arc(X(P[i]), Z(P[i]), +i === HAUT ? 12 : 8, 0, 7); g.fill(); }); st.mange.forEach(i => { g.fillStyle = '#0b2a38'; g.beginPath(); g.arc(X(P[i]), Z(P[i]), 6, 0, 7); g.fill(); });
  ps.forEach((p, i) => { const q = P[st.pos[p.id]], d = ps.filter((x, j) => j < i && st.pos[x.id] === st.pos[p.id]).length * 12; g.fillStyle = p.c; g.strokeStyle = '#fff'; g.lineWidth = 5; g.globalAlpha = st.pris[p.id] ? .45 : 1; g.beginPath(); g.arc(X(q) + d, Z(q), 13, 0, 7); g.fill(); g.stroke(); g.globalAlpha = 1; });
}
/* Boutique : [nom, prix, description, couleur] */
const OBJ = {
  or: ['Dé en or', 6, 'Un dé de 1 à 10 en plus', '#b07a00'], truque: ['Dé truqué', 5, 'Choisis ton résultat, de 1 à 6', '#6a3fd6'], vomi: ['Vomi surprise', 3, 'Piège ta case : le prochain glisse de 4 cases', '#5f8a1f'],
  slip: ['Slip pare-balles', 4, 'Bloque le prochain malheur', '#1c7ed6'], grappin: ['Grappin', 7, 'Rejoins le joueur juste devant toi', '#0f7c90'], lila: ['Appel à Lila', 6, 'Elle charge le joueur de ton choix', '#8a5fd0'], fee: ['Doigts de fée', 4, 'Vole 4 pièces à quelqu\'un', '#c0307a']
};
async function aventure(ps, o, sav) {
  let N, MD, PORTES, BO, TROU, EN; const T0 = (v = 0) => Object.fromEntries(ps.map(p => [p.id, typeof v === 'object' ? structuredClone(v) : v])), K = i => 'c' + i, av = String(o.carte).startsWith('av'), course = o.duree === 'course' || av, cles = Object.keys(MONDES);
  const neuf = dep => ({pos: T0(dep), pass: T0({}), des: T0(), bouc: T0(), lent: T0(), pris: T0(), pieges: {}, mange: [], tour: 0, manche: 1, ordre: mix(ps).map(p => p.id), phase: 0}), DEP = av ? 42 : 0;
  const st = sav || {...neuf(DEP), per: T0(), bons: T0(), pieces: T0(5), sac: T0([]), cartes: av ? mix(cles).slice(0, o.carte === 'av3' ? 3 : 6) : [o.carte === 'hasard' ? pick(cles) : o.carte], et: 0, reste: course ? 0 : o.duree * 60000, fin: 0}; let t0 = Date.now(), gagnant = null;
  const autres = p => ps.filter(x => x !== p), sc = p => st.per[p.id] * 1000 + st.pos[p.id], cl = () => [...ps].sort((a, b) => sc(b) - sc(a) || st.pieces[b.id] - st.pieces[a.id]), rang = p => ps.length < 2 ? .5 : cl().indexOf(p) / (ps.length - 1), tete1 = () => cl().find(p => !st.pris[p.id]) || cl()[0];
  const monter = () => { const k = st.cartes[st.et]; MD = MONDES[k]; PORTES = MD.portes; BO = BOSS[k]; [TROU, EN] = PERDU[k]; N = A.ile(k); A.joueurs(J); A.trous(st.mange, N); ps.forEach(p => A.placer(p.id, st.pris[p.id] ? 'perdu' : K(st.pos[p.id]), N)); maj2(); A.vue('large'); };
  const maj2 = () => { hud(); mini(st, ps, PORTES); }; info = p => st.pos[p.id] == null ? 'Spectateur' : `${st.per[p.id] ? `${av ? '★' : '<i class="per"></i>'}${st.per[p.id]} ` : ''}${st.pris[p.id] ? 'Perdu' : `Case ${st.pos[p.id]}`} · ${st.pieces[p.id]} €${st.sac[p.id].length ? ` · ${st.sac[p.id].length} obj.` : ''}`;
  const boire = (p, n) => { if (o.boire && !p.bot) { boit(p, n); return `, et ${gorg(n)}`; } return ''; }, dire = async (t, ms = 2100) => { bandeau(t); await dodo(ms); }, T = (t, p) => t.replace(/\{[px]\}/g, p.nom);
  const borne = p => +Object.keys(PORTES).find(g => +g > st.pos[p.id] && !st.pass[p.id][g]) || HAUT, ouvrir2 = (p, n) => { for (const g in PORTES) if (+g < n) st.pass[p.id][g] = 1; }, viser = (p, d) => d > 0 ? Math.min(st.pos[p.id] + d, borne(p)) : Math.max(0, st.pos[p.id] + d);
  const sauver = () => LS.set('partie', {jeu: 'aventure', o, st: {...st, reste: st.reste - (course ? 0 : Date.now() - t0)}, ps: ps.map(x => x.id)});
  const payer = (p, n) => { st.pieces[p.id] = Math.max(0, st.pieces[p.id] + n); if (n > 0) son('piece'); hud(); };
  const donner = (p, k = pick(Object.keys(OBJ))) => { if (st.sac[p.id].length >= 3) { payer(p, 3); return '3 pièces (sac plein)'; } st.sac[p.id].push(k); hud(); return OBJ[k][0]; };
  const bouger = async (p, d) => { if (st.pris[p.id]) return 0; const a = st.pos[p.id], b = viser(p, d); if (a === b) return 0; const L = []; for (let i = a; i !== b;) { i += b > a ? 1 : -1; L.push(K(i)); } son(d > 0 ? 'oui' : 'non'); await G(A.marcher(p.id, L, N, () => son('saut'))); st.pos[p.id] = b; maj2(); await dodo(300); return b - a; };
  const transporter = async (p, i) => { son('buzz'); st.pos[p.id] = i; await G(A.envoler(p.id, K(i), N)); maj2(); await dodo(300); };
  /* Événement joué en 3D : l'objet arrive et emporte, percute ou poursuit le joueur */
  const scene3 = async (p, d, mode, obj) => { if (st.pris[p.id]) return; const b = viser(p, d); son(d < 0 ? 'non' : 'buzz'); await G(A.happening(p.id, K(b), N, mode, obj)); st.pos[p.id] = b; maj2(); };
  const pare = async p => { if (!st.bouc[p.id]) return false; st.bouc[p.id] = 0; A.vue(p.id); son('oui'); await dire(`Le slip pare-balles de ${p.nom} encaisse tout !`); return true; };
  const perdre = async p => { st.pris[p.id] = 1; maj2(); await G(A.envoler(p.id, 'perdu', N)); A.vue(p.id); son('non'); carte('', `${esc(p.nom)} atterrit ici : ${TROU}`, EN, '', '#1f3f8f'); await dodo(3400); tv(); };
  const jouerEv = async (p, [t, d, mode, obj, ef]) => {
    const mal = d < 0 || ef === 'prison'; if (mal && await pare(p)) return; A.vue(p.id); bandeau(T(t, p)); await dodo(1500); await scene3(p, d, mode, obj);
    if (ef === 'vol') { const n = Math.min(3, st.pieces[p.id]); payer(p, -3); await dire(n ? `${p.nom} perd ${pl(n, 'pièce')}` : `${p.nom} n'avait même pas une pièce`, 1500); } if (ef === 'or') { payer(p, 3); await dire(`${p.nom} ramasse 3 pièces`, 1300); } if (ef === 'objet') await dire(`${p.nom} reçoit : ${donner(p)}`, 1700); if (ef === 'lent') st.lent[p.id] = 1; if (ef === 'prison') await perdre(p); else if (mal) { const b = boire(p, 1); if (b) await dire(`${p.nom}${b.replace(', et', ' :')}`, 1200); }
  };
  const LI = async (p, quoi, x) => { const t = T(pick(LILA[quoi]), x); if (quoi !== 'porte' && await pare(x)) return; A.vue(x.id); bandeau(t); await dodo(1300); if (quoi === 'assoit') { st.lent[x.id] = 1; await scene3(x, 0, 'percute', 'lila'); } else await scene3(x, quoi === 'porte' ? 6 : -5, quoi === 'porte' ? 'porte' : 'percute', 'lila'); };
  /* Sur l'île, Lila mange le chemin devant le premier */
  const festin = async () => { const f = Math.max(...ps.map(p => st.pos[p.id])), L = []; for (let i = f + 2; i < f + 9 && i < HAUT; i++) if (!PORTES[i] && !st.mange.includes(i)) L.push(i); if (!L.length || st.mange.length > 5) return false; const n = mix(L).slice(0, 2); bandeau('Lila a un petit creux…'); await dodo(1300); for (const i of n) { son('buzz'); await G(A.manger(i, N)); st.mange.push(i); } maj2(); await dire(pick(['Lila a mangé l\'île. Enfin, deux cases. Pour l\'instant', 'Et voilà, Lila mange toute l\'île. Qui tombe dans le trou recule de 4', 'Lila trouve que cette île manque de sel']), 2600); return true; };
  const tourLila = async p => { if (st.cartes[st.et] === 'ile' && Math.random() < .5 && await festin()) return; const c = cl().filter(x => !st.pris[x.id]), r = Math.random(); if (!c.length) return; if (r < .4) await LI(p, 'pousse', Math.random() < .6 ? c[0] : pick(ps)); else if (r < .8) await LI(p, 'porte', Math.random() < .6 ? c.at(-1) : p); else await LI(p, 'assoit', ps.length > 1 ? pick(autres(p)) : p); };
  const arriver = async p => { gagnant ||= p; A.vue('face:' + p.id); A.fete(p.id, 5000); son('part'); if (!av) st.per[p.id]++; maj2(); await dire(`${p.nom} ${MD.arrive} !`, 3600); if (!course) { st.pass[p.id] = {}; st.pos[p.id] = 0; payer(p, 4); bandeau(`Une perle et 4 pièces pour ${p.nom}, et on repart du début`); await G(A.envoler(p.id, K(0), N)); maj2(); await dodo(1200); } };
  /* Une épreuve : répondre juste pour passer. Chaque échec la rend plus facile. */
  const epreuve = async p => { const g = st.pos[p.id], [n, d] = PORTES[g], e = st.pass[p.id]['e' + g] || 0; await dire(n, 1300); if (e > 2) { st.pass[p.id][g] = 1; await dire(`Lila a pitié de ${p.nom} et défonce le passage`); return true; } const {rep} = await poser(question(null, [g === HAUT ? Math.min(2, o.niv + 1) : o.niv, 0, 0][Math.min(e, 2)]), [p], o.sec + 5, n, `${d} ${esc(p.nom)} joue seul.`); tv(); if (rep[p.id].ok) { st.bons[p.id]++; st.pass[p.id][g] = 1; A.fete(p.id, 1500); await dire(`${p.nom} passe l'épreuve !`, 1400); return true; } st.pass[p.id]['e' + g] = e + 1; await dire(`Raté ! ${p.nom} retentera au prochain tour${boire(p, 1)}`, 1900); return false; };
  const choisirJ = async (p, t, L) => { const x = J1(await ask(p, boutons(t, L.map(y => [y.id, `${y.nom} (case ${st.pos[y.id]}, ${st.pieces[y.id]} €)`, y.c])), 25)) || pick(L); attendre(p); return x; };
  const jeuMini = async (L, k) => MINI[k || pick(['reflexe', 'martele', 'seul', 'bombe', 'portes', 'eclair'])](L);
  /* Le coin chaud : défi, aveu collectif, vote ou culture G très personnelle */
  const chaud = async p => {
    const k = pick(ps.length > 2 ? ['defi', 'defi', 'jamais', 'vote', 'quiz', 'quiz'] : ['defi', 'quiz', 'quiz']);
    if (k === 'quiz' || ps.length < 2) { const q = coquine(), {rep, bons} = await poser(q, ps, o.sec + 4, 'Culture sexe', `${esc(p.nom)} gagne 3 cases si c'est juste.`); tv(); bons.forEach(x => { st.bons[x.id]++; payer(x, 2); }); if (rep[p.id].ok) { await dire(`${p.nom} connaît son sujet : +3 cases`, 1500); await bouger(p, 3); } else await dire(`${p.nom} a encore des choses à apprendre${boire(p, 1)}`, 1900); return; }
    if (k === 'defi') { const ok = await defi(p, ps); tv(); if (ok) { st.des[p.id] = Math.max(st.des[p.id], 5); payer(p, 3); await dire(`${p.nom} gagne 3 pièces et un dé bonus`, 1700); } else await bouger(p, -3); return; }
    if (k === 'jamais') { const f = await jamais(ps); await dodo(3200); tv(); f.forEach(x => payer(x, 2)); await dire(f.length ? `L'expérience paie : 2 pièces pour ${f.map(x => x.nom).join(', ')}` : 'Aucune expérience, aucune pièce'); return; }
    const el = await vote(ps, 'Qui de nous', tirer('quide'), 'Votez en secret. La personne choisie assume ou recule.'); await dodo(3200); tv(); for (const x of el.slice(0, 2)) { const a = await ask(x, boutons('C\'est toi. Tu assumes ?', [['1', 'J\'assume : +3 pièces et je raconte', '#2b8a3e'], ['0', 'Je nie : 3 cases en arrière', '#c62a2a']]), 20); attendre(x); if (a === '0') { await dire(`${x.nom} nie tout et recule`, 1400); await bouger(x, -3); } else { payer(x, 3); await dire(`${x.nom} assume. On veut les détails !`, 2600); } }
  };
  const boutique = async p => { const L = mix(Object.keys(OBJ)).slice(0, 4), pr = k => OBJ[k][1]; carte('Boutique', `${esc(p.nom)} a ${pl(st.pieces[p.id], 'pièce')}`, 'Choisis sur ton téléphone.', `<div class="rep">${L.map(k => `<div style="--k:${OBJ[k][3]}">${OBJ[k][0]}, ${OBJ[k][1]} €<br><small>${OBJ[k][2]}</small></div>`).join('')}</div>`, '#0f7a3a'); const ab = L.filter(k => pr(k) <= st.pieces[p.id] && st.sac[p.id].length < 3), v = await ask(p, boutons(`Boutique : tu as ${st.pieces[p.id]} €`, [...ab.map(k => [k, `${OBJ[k][0]} (${pr(k)} €) : ${OBJ[k][2]}`, OBJ[k][3]]), ['non', 'Je garde mes sous', '#495057']]), 30); attendre(p); tv(); if (OBJ[v]) { payer(p, -pr(v)); donner(p, v); await dire(`${p.nom} achète : ${OBJ[v][0]}`, 1600); } else await dire(`${p.nom} repart les mains vides`, 1300); };
  /* Surprises : le sort aide un peu plus les derniers */
  const surprise = async p => {
    const clem = ps.find(x => /^cl[ée]mentine/i.test(x.nom)), L = [
      ['Un cadeau tombe du ciel', async () => dire(`${p.nom} reçoit : ${donner(p)}`)],
      ['Pluie de pièces sur tout le monde', async () => { ps.forEach(x => payer(x, 3)); await dire('3 pièces pour chacun', 1500); }],
      [clem ? 'Roman arrive avec un bouquet pour Clémentine' : 'Roman cherche Clémentine partout, et tombe sur quelqu\'un d\'autre', async () => { const x = clem || p; A.vue(x.id); bandeau(clem ? `${x.nom} et Roman partent en week-end en amoureux` : `Roman donne quand même ses roses à ${x.nom}, qui en profite`); await dodo(1500); await scene3(x, 6, 'porte', 'p:PNJ roman'); }],
      ['Le monde à l\'envers', async () => { if (ps.length < 2) return bouger(p, 4); const c = cl(), a = c[0], b = c.at(-1); await dire(`${b.nom} avance de 6, ${a.nom} recule de 3`); await bouger(b, 6); if (!await pare(a)) await bouger(a, -3); }],
      ['Impôts surprise', async () => { const x = [...ps].sort((a, b) => st.pieces[b.id] - st.pieces[a.id])[0], n = Math.ceil(st.pieces[x.id] / 2); payer(x, -n); await dire(`${x.nom} était le plus riche : ${pl(n, 'pièce')} en moins`); }],
      ['Tout le monde échange son sac', async () => { const s = ps.map(x => st.sac[x.id]); ps.forEach((x, i) => { st.sac[x.id] = s[(i + 1) % s.length]; }); hud(); await dire('Les sacs passent au voisin'); }],
      [`Aller simple pour ${TROU}`, async () => { const x = ps.length > 1 ? pick(ps) : p; await dire(`Et le ticket est au nom de… ${x.nom}`, 1800); if (st.pris[x.id] || await pare(x)) return; await perdre(x); }],
      ['Lila passe dans le coin', () => tourLila(p)]], c = pick(L);
    carte('Surprise', c[0], '', '', '#5b35c4'); await dodo(2400); tv(); await c[1]();
  };
  const secret = async p => { const L = mix(MD.secret).slice(0, 3), R = mix([7, pick([4, 10]), -4]); carte('Passage secret', `${esc(p.nom)} trouve trois passages`, 'Deux font avancer. Le troisième, non.', '', '#3a2390'); const i = +(await ask(p, boutons('Par où ?', L.map((x, j) => [j, x, '#3a2390'])), 25) ?? rnd(3)); attendre(p); tv(); const d = R[i]; bandeau(L[i]); await dodo(1200); const b = viser(p, d); await G(A.happening(p.id, K(b), N, 'trou', 'boue')); st.pos[p.id] = b; maj2(); await dire(d > 0 ? `Bien vu : ${p.nom} ressort ${d} cases plus loin` : `Cul-de-sac ! ${p.nom} ressort 4 cases plus bas`, 1700); };
  /* Ce qui se passe en arrivant sur une case. Un effet peut en déclencher un autre, pas plus. */
  const atterrir = async (p, prof = 0) => {
    const i = st.pos[p.id], ty = N[K(i)]?.type, rejouer = async () => { if (prof < 1 && st.pos[p.id] !== i && !st.pris[p.id]) await atterrir(p, prof + 1); };
    if (st.mange.includes(i)) { st.mange = st.mange.filter(x => x !== i); await dire(`Lila avait mangé cette case. ${p.nom} tombe dans le trou`, 1600); await scene3(p, -4, 'trou', 'boue'); A.trous(st.mange, N); maj2(); return rejouer(); }
    if (st.pieges[i] && st.pieges[i] !== p.id) { const q = J1(st.pieges[i]); delete st.pieges[i]; if (!await pare(p)) { await dire(`${p.nom} glisse sur le vomi de ${q?.nom || 'quelqu\'un'}`, 1500); await scene3(p, -4, 'percute', 'boue'); return rejouer(); } }
    if (ty === 'porte' || ty === 'dep') return;
    if (ty === 'bon') { const r = rang(p); await jouerEv(p, r > .6 ? [...MD.bon].sort((a, b) => b[1] - a[1])[rnd(4)] : pick(MD.bon)); return rejouer(); }
    if (ty === 'mal') { const r = rang(p), L = r > .6 ? MD.mal.filter(x => x[1] > -5 && x[4] !== 'prison') : MD.mal; await jouerEv(p, pick(L)); return rejouer(); }
    if (ty === 'lila') { await tourLila(p); return rejouer(); }
    if (ty === 'secret') { await secret(p); return rejouer(); }
    if (ty === 'boutique') return boutique(p);
    if (ty === 'hot' && +o.hot >= 0) return chaud(p);
    if (ty === '?' || ty === 'hot') { await surprise(p); return; }
    if (ty === 'swap') { if (ps.length < 2) { await bouger(p, 3); return; } const x = pick(autres(p).filter(y => !st.pris[y.id])) || null; if (!x) return; carte('Échange', `${esc(p.nom)} échange sa place avec…`, '', `<div class="tetes">${autres(p).map(y => tete(y)).join('')}</div>`, '#b02a9a'); son('buzz'); await dodo(2200); tv(); await dire(`${x.nom} !`, 1200); const a = st.pos[p.id], b = st.pos[x.id]; ouvrir2(p, b); ouvrir2(x, a); await transporter(p, b); await transporter(x, a); return; }
    if (ty === 'mini') { if (ps.length < 2) { payer(p, 3); return dire('3 pièces au passage', 1200); } const r = await jeuMini(ps); tv(); payer(r[0], 4); if (r.length > 2) payer(r[1], 2); await dire(`${r[0].nom} gagne : 4 pièces et 2 cases`, 1800); await bouger(r[0], 2); return; }
    if (ty === 'duel') { if (ps.length < 2) { await bouger(p, 2); return; } const x = await choisirJ(p, 'Qui défies-tu ?', autres(p)), r = await jeuMini([p, x], pick(['reflexe', 'martele', 'eclair'])); tv(); await dire(`${r[0].nom} gagne : +3 cases. ${r[1].nom} recule de 3${boire(r[1], 1)}`); if (!st.pris[r[0].id]) await bouger(r[0], 3); if (!st.pris[r[1].id] && !await pare(r[1])) await bouger(r[1], -3); return; }
    if (ty === 'tous') { const {bons} = await poser(question(null, o.niv), ps, o.sec, 'Tout le monde joue', 'Chaque bonne réponse avance de 2 cases.'); tv(); for (const x of bons) { st.bons[x.id]++; if (!st.pris[x.id]) await bouger(x, 2); } return; }
    /* case question : on choisit son risque */
    const r = +(await ask(p, boutons(`${CATS[ty].l} : quel risque ?`, [[0, 'Tranquille : dé bonus de 1 à 3', '#2b8a3e'], [1, 'Corsé : dé bonus de 1 à 5, ou -2 cases', '#b86b00'], [2, 'Suicidaire : dé bonus de 1 à 8, ou -5 cases', '#c62a2a']]), 20) ?? 0); attendre(p);
    const {rep} = await poser(question(ty, [0, 3, 4][r]), ps, o.sec, CATS[ty].l, `${esc(p.nom)} joue un dé bonus de 1 à ${[3, 5, 8][r]}${r ? `, ou recule de ${[0, 2, 5][r]}` : ''}. ${ps.length > 1 ? 'Les autres : 1 pièce si c\'est juste.' : ''}`); tv(); ps.forEach(x => { if (rep[x.id].ok) { st.bons[x.id]++; if (x !== p) payer(x, 1); } });
    if (rep[p.id].ok) { st.des[p.id] = [3, 5, 8][r]; A.fete(p.id, 1500); await dire(`${p.nom} aura un deuxième dé au prochain tour, de 1 à ${[3, 5, 8][r]}`); } else if (r) { await dire(`${p.nom} recule de ${[0, 2, 5][r]} cases${boire(p, r)}`, 1500); await bouger(p, -[0, 2, 5][r]); } else await dire('Raté, mais sans conséquence', 1200);
  };
  /* Utiliser un objet avant de lancer. Renvoie un résultat de dé imposé, ou rien. */
  const objet = async (p, k) => {
    st.sac[p.id].splice(st.sac[p.id].indexOf(k), 1); hud(); son('part'); await dire(`${p.nom} utilise : ${OBJ[k][0]}`, 1300);
    if (k === 'or') st.des[p.id] = 10; if (k === 'slip') st.bouc[p.id] = 1; if (k === 'vomi') { st.pieges[st.pos[p.id]] = p.id; await dire(`Beurk. La case ${st.pos[p.id]} est piégée`, 1500); }
    if (k === 'truque') { const n = +(await ask(p, boutons('Tu veux faire combien ?', [1, 2, 3, 4, 5, 6].map(i => [i, String(i), '#6a3fd6'])), 20) ?? 6); attendre(p); return n; }
    if (k === 'grappin') { const x = ps.filter(y => st.pos[y.id] > st.pos[p.id] && !st.pris[y.id]).sort((a, b) => st.pos[a.id] - st.pos[b.id])[0]; if (!x) { await dire('Personne devant : le grappin te tire de 4 cases', 1400); await bouger(p, 4); } else { await dire(`${p.nom} s'accroche à ${x.nom}`, 1300); const b = st.pos[x.id]; ouvrir2(p, b); await scene3(p, b - st.pos[p.id], 'porte', 'liane'); } }
    if (k === 'lila') { const L = autres(p).filter(y => !st.pris[y.id]); if (L.length) await LI(p, 'pousse', await choisirJ(p, 'Lila charge qui ?', L)); else await LI(p, 'porte', p); }
    if (k === 'fee') { if (ps.length < 2) payer(p, 4); else { const x = await choisirJ(p, 'Tu voles qui ?', autres(p)), n = Math.min(4, st.pieces[x.id]); if (!await pare(x)) { payer(x, -n); payer(p, n); await dire(`${p.nom} fait les poches de ${x.nom} : ${pl(n, 'pièce')}`); } } }
  };
  /* Le méchant de la carte : toute la table contre lui */
  const combat = async () => {
    const p = tete1(); actifSet(null); A.vue(p.id); son('buzz'); await G(A.boss(p.id, BO.m, BO.s)); carte(BO.parodie ? 'Parodie' : 'Le méchant arrive', `${esc(BO.n[0].toUpperCase() + BO.n.slice(1))} débarque`, BO.t, '', '#7a1220'); await dodo(4200); let ok, det;
    if (Math.random() < .5) { const s = 7, but = Math.round(ps.length * s * 4.2); carte('Tous ensemble', `Il faut ${but} appuis à vous tous !`, 'Départ dans 3 secondes.', '', '#7a1220'); calme('Prépare ton pouce'); await dodo(3000); locTap = {}; tv(`<div class="carte"><h2>Tapez pour le faire fuir !</h2>${barre(s)}</div>`); const v = await tous(ps, () => ({k: 'tap', t2: 'Tape !'}), s); ps.forEach(x => { if (!x.conn && locTap[x.id]) v[x.id] = locTap[x.id]; }); const n = ps.reduce((a, x) => a + (+v[x.id] || 0), 0); ok = n >= but; det = `${n} appuis sur ${but}`; }
    else { const b = Math.ceil(ps.length / 2), {bons} = await poser(question(null, o.niv), ps, o.sec, 'Tous ensemble', `Il faut ${pl(b, 'bonne')} ${b > 1 ? 'réponses' : 'réponse'} pour le battre.`); bons.forEach(x => { st.bons[x.id]++; }); ok = bons.length >= b; det = `${bons.length} sur ${b}`; }
    tv(); if (ok) { son('part'); ps.forEach(x => { payer(x, 3); A.fete(x.id, 2000); }); await dire(`Gagné (${det}) ! Le méchant file, 3 pièces pour chacun`, 2800); await G(A.boss()); return; }
    const [t, e, glob] = pick(BO.peines), x = tete1(); await dire(`Perdu (${det})…`, 1500); await dire(T(t, x), 2600); await G(A.boss()); if (glob) { for (const y of ps) if (!st.pris[y.id]) await bouger(y, e); } else if (await pare(x)) return; else if (e === 'vol') { payer(x, -5); await dire(`${x.nom} perd jusqu'à 5 pièces`, 1400); } else if (e === 'lent') st.lent[x.id] = 1; else await scene3(x, e, 'percute', 'boulet');
  };

  monter();
  const intro = async () => { carte(av ? `Étape ${st.et + 1} sur ${st.cartes.length}` : '', esc(MD.n), av ? 'Le premier arrivé gagne 3 étoiles, puis 2, puis 1. On démarre à mi-chemin.' : course ? `Objectif : ${esc(MD.but.toLowerCase())}. Le premier arrivé gagne.` : `${o.duree} minutes pour aller le plus loin possible. Au bout, on gagne une perle et on repart.`, '<p>Une bonne réponse donne un deuxième dé. Les pièces achètent des coups bas. Méfiez-vous de Lila.</p>', MD.couleur); await suite('C\'est parti', 40); tv(); };
  if (!sav) await intro();
  for (;;) {
    for (;; st.manche++, st.tour = 0, st.phase = 0) {
      if (!st.phase) {
        actifSet(null); sauver(); A.vue('large'); bandeau(st.fin ? 'Dernière manche !' : `Manche ${st.manche}`, ''); calme(`Manche ${st.manche}`, 'Tout le monde joue.'); await dodo(2000);
        if (st.manche > 1 && st.manche % 3 === 0) await combat();
        else if (st.manche % 2 === 0 && ps.length > 1) { const r = await jeuMini(ps); tv(); r.slice(0, 3).forEach((x, i) => payer(x, [5, 3, 1][i])); st.ordre = [r[0].id, ...mix(r.slice(1)).map(x => x.id)]; await dire(`${r[0].nom} gagne 5 pièces et joue en premier`, 2300); }
        else { const {bons} = await poser(question(null, o.niv), ps, o.sec, `Manche ${st.manche}`, 'Bonne réponse : un deuxième dé ce tour-ci. Le plus rapide gagne aussi 2 pièces.'); tv(); bons.forEach((x, i) => { st.bons[x.id]++; st.des[x.id] = Math.max(st.des[x.id], i ? 3 : 5); if (!i) payer(x, 2); }); st.ordre = mix(ps).map(x => x.id); }
        st.phase = 1; sauver();
      }
      for (; st.tour < st.ordre.length; st.tour++) {
        const p = J1(st.ordre[st.tour]); if (!p) continue; sauver(); actifSet(p); A.vue('face:' + p.id); A.fete(p.id, 1400); const mn = Math.max(0, Math.ceil((st.reste - Date.now() + t0) / 60000)); bandeau(`${p.nom}, à toi !${course || st.fin ? '' : ` ${mn} min`}`); autres(p).forEach(x => attendre(x, `Tour de ${p.nom}`, 'Reste prêt, tu réponds aussi.')); await dodo(1500); A.vue(p.id);
        if (st.pris[p.id]) { const r = st.pieces[p.id] >= 4 ? await ask(p, boutons(`Perdu : ${TROU}`, [['de', 'Lancer le dé (4, 5 ou 6 pour sortir)', '#c4200a'], ['pay', 'Payer 4 € et sortir', '#2b8a3e']]), 30) : await ask(p, {k: 'big', t2: 'Perdu !', s: 'Fais 4, 5 ou 6 pour sortir', l: 'Lancer', ap: 'Le dé roule…', vib: 1}, 40); attendre(p); tv(); let ok = r === 'pay'; if (ok) payer(p, -4); else { const d = 1 + rnd(6); son('de'); await G(A.lancer(d, p.id)); ok = d > 3 || st.pris[p.id] > 1; } if (!ok) { st.pris[p.id]++; await dire(`${p.nom} reste coincé. Sortie garantie au prochain tour`); continue; } st.pris[p.id] = 0; await dire(`${p.nom} retrouve son chemin !`, 1300); await transporter(p, st.pos[p.id]); }
        if (PORTES[st.pos[p.id]] && !st.pass[p.id][st.pos[p.id]]) { if (!await epreuve(p)) { attendre(p); tv(); continue; } if (st.pos[p.id] === HAUT) { await arriver(p); if (course) break; tv(); continue; } }
        let d = 0, vu = 0; while (!d) { const S = st.sac[p.id], shop = !vu && S.length < 3 && st.pieces[p.id] >= 8, b = st.des[p.id], s = [b ? `Dé bonus de 1 à ${b}` : '', st.lent[p.id] ? 'Dé coupé en deux' : ''].filter(Boolean).join(' · '), v = S.length || shop ? await ask(p, boutons('À toi !', [['go', b ? `Lancer les dés (bonus 1 à ${b})` : 'Lancer le dé', '#c4200a'], ...[...new Set(S)].map(k => [k, `${OBJ[k][0]} : ${OBJ[k][2]}`, OBJ[k][3]]), ...(shop ? [['shop', `Boutique d'abord (tu as ${st.pieces[p.id]} €)`, '#0fae4a']] : [])], {s}), 40) : await ask(p, {k: 'big', t2: 'À toi !', s, l: 'Lancer', ap: 'Le dé roule…', vib: 1}, 40); attendre(p); tv(); if (v === 'shop') { vu = 1; await boutique(p); } else if (!OBJ[v]) d = 1 + rnd(6); else { d = await objet(p, v) || 0; A.vue(p.id); if (PORTES[st.pos[p.id]] && !st.pass[p.id][st.pos[p.id]]) break; } }
        if (d) {
          son('de'); await G(A.lancer(d, p.id)); let det = `${d}`; const b = st.des[p.id]; if (b) { const e = 1 + rnd(b); st.des[p.id] = 0; son('de'); await G(A.lancer(Math.min(e, 6), p.id)); if (e > 6) { son('de'); await G(A.lancer(e - 6, p.id)); } d += e; det += ` + ${e}`; } if (st.lent[p.id]) { st.lent[p.id] = 0; d = Math.max(1, Math.ceil(d / 2)); det += ', coupé en deux'; } await dire(det === `${d}` ? pl(d, 'case') : `${det} = ${pl(d, 'case')}`, 900);
          let bloque = false, arrive = false;
          while (d > 0 && !bloque) { d -= await bouger(p, d); const g = st.pos[p.id]; if (PORTES[g] && !st.pass[p.id][g]) { if (await epreuve(p)) { if (g === HAUT) { arrive = true; break; } } else bloque = true; } else break; }
          tv(); if (arrive) { await arriver(p); if (course) break; tv(); continue; } if (!bloque) await atterrir(p);
        }
        attendre(p); tv();
      }
      if (st.fin || (course && gagnant)) break; if (!course) { st.reste -= Date.now() - t0; t0 = Date.now(); if (st.reste <= 0) { st.fin = 1; son('buzz'); bandeau('Le temps est écoulé : dernière manche !', ''); await dodo(2400); } }
    }
    if (!av) break;
    const c = [gagnant, ...[...ps].filter(x => x !== gagnant).sort((a, b) => st.pos[b.id] - st.pos[a.id] || st.pieces[b.id] - st.pieces[a.id])]; c.slice(0, 3).forEach((p, i) => { st.per[p.id] += 3 - i; }); maj2(); carte(MD.n, `${esc(gagnant.nom)} gagne l'étape`, '', `<div class="tetes">${c.map((p, i) => tete(p, i < 3 ? pl(3 - i, 'étoile') : 'rien')).join('')}</div>`, MD.couleur); son('fin'); await dodo(5200); tv();
    if (++st.et >= st.cartes.length) break; Object.assign(st, neuf(DEP)); gagnant = null; sauver(); monter(); await intro();
  }
  mini(null); const sf = p => av ? st.per[p.id] * 1000 + st.pieces[p.id] : sc(p), c = [...ps].sort((a, b) => (b === gagnant && !av && course) - (a === gagnant && !av && course) || sf(b) - sf(a)), win = p => sf(p) === sf(c[0]) && (!course || av || p === gagnant);
  return finir(av ? 'Le mode aventure' : MD.n, c.map(p => ({p, win: win(p), txt: av ? pl(st.per[p.id], 'étoile') : course ? p === gagnant ? MD.but : `Case ${st.pos[p.id]} sur ${HAUT}` : `${pl(st.per[p.id], 'perle')}, case ${st.pos[p.id]}`, xp: 25 + (av ? st.per[p.id] * 15 : st.per[p.id] * 40) + Math.round(st.pos[p.id] / 2) + st.bons[p.id] * 4 + (win(p) ? 50 : 0)})));
}

/* ========== JEU 2 : LE GRAND SHOW ========== */
async function show(ps, o) {
  const s = Object.fromEntries(ps.map(p => [p.id, 0])); info = p => `${s[p.id] ?? 0} pts`; A.lobby(J); A.vue('fond'); hud(); const rang = () => [...ps].sort((a, b) => s[b.id] - s[a.id]), hum = ps.filter(p => !p.bot);
  const R = {
    vitesse: ['Vitesse', '5 questions. Plus tu réponds vite, plus tu marques.', async m => { const g = {}; for (let i = 0; i < 5; i++) { const {rep, bons} = await poser(question(null, o.niv), ps, 12, `Vitesse ${i + 1} sur 5`); bons.forEach(p => { g[p.id] = (g[p.id] || 0) + Math.round((10 + 10 * Math.max(0, 1 - rep[p.id].ms / 12000)) * m); }); } return g; }],
    mise: ['Les mises', 'On t\'annonce le thème, tu mises. Juste, tu gagnes ta mise. Faux, tu en perds la moitié.', async m => { const g = {}; for (let i = 0; i < 3; i++) { const c = rnd(6); okIds.clear(); carte(`Mise ${i + 1} sur 3`, `Thème : ${CATS[c].l}`, 'Combien tu mises ?', barre(15), '#a87400'); const v = await tous(ps, () => boutons(`Thème : ${CATS[c].l}`, [10, 25, 40].map((x, j) => [x * m, `${x * m} points`, ['#2b8a3e', '#b86b00', '#c62a2a'][j]])), 15, cocher), {rep} = await poser(question(c, o.niv), ps, 15, CATS[c].l); ps.forEach(p => { const b = +(v[p.id] || 10 * m); g[p.id] = (g[p.id] || 0) + (rep[p.id].ok ? b : -Math.round(b / 2)); }); } return g; }],
    survie: ['La survie', 'Une erreur et tu sors. Chaque question passée rapporte.', async m => { const g = {}; let viv = [...ps]; for (let i = 0; i < 7 && viv.length; i++) { const {bons} = await poser(question(null, i < 2 ? 0 : i < 5 ? 1 : 2), viv, 12, `Survie, question ${i + 1}`, `Encore en vie : ${esc(viv.map(p => p.nom).join(', '))}`); viv = bons; viv.forEach(p => { g[p.id] = (g[p.id] || 0) + 15 * m; }); if (ps.length > 1 && viv.length === 1) { g[viv[0].id] += 20 * m; bandeau(`${viv[0].nom} est le dernier survivant !`, ''); await dodo(2000); break; } } return g; }],
    vol: ['Les pirates', 'Le plus rapide à répondre juste vole des points à la personne de son choix.', async m => { for (let i = 0; i < 3; i++) { const {bons} = await poser(question(null, o.niv), ps, 14, `Pirates ${i + 1} sur 3`, `${30 * m} points à voler`), p = bons[0]; if (!p) continue; bandeau(`${p.nom} vole qui ?`, ''); const x = J1(await ask(p, boutons(`À qui voles-tu ${30 * m} points ?`, rang().filter(y => y !== p).map(y => [y.id, `${y.nom} (${s[y.id]})`, y.c])), 20)) || rang().find(y => y !== p); attendre(p); s[x.id] -= 15 * m; s[p.id] += 30 * m; hud(); son('piece'); A.fete(p.id); bandeau(`${p.nom} pille ${x.nom} !`, ''); await dodo(1900); } return {}; }, 2],
    mini: ['Pouces en feu', 'Deux épreuves de rapidité sur ton téléphone.', async m => { const g = {}; for (const k of mix(['reflexe', 'martele', 'seul']).slice(0, 2)) { const r = await MINI[k](ps); r.forEach((p, i) => { g[p.id] = (g[p.id] || 0) + Math.max(0, 45 - i * 15) * m; }); bandeau(`${r[0].nom} gagne l'épreuve`, ''); await dodo(1800); } return g; }, 2],
    foule: ['L\'avis de la foule', 'Vote comme la majorité pour marquer.', async m => { const g = {}; for (let i = 0; i < 3; i++) { const t = tirer('quide'); okIds.clear(); carte(`Qui de nous ${i + 1} sur 3`, esc(t), 'Vote comme la majorité.', barre(25), '#5b35c4'); const v = await tous(ps, () => boutons('', ps.map(x => [x.id, x.nom, x.c]), {s: t}), 25, cocher), n = {}; okIds.clear(); Object.values(v).forEach(x => { if (x) n[x] = (n[x] || 0) + 1; }); const mx = Math.max(0, ...Object.values(n)); ps.forEach(p => { if (v[p.id] && n[v[p.id]] === mx && mx > 1) { g[p.id] = (g[p.id] || 0) + 25 * m; A.fete(p.id); } }); carte('La foule a parlé', esc(t), '', `<div class="tetes">${ps.filter(p => n[p.id]).sort((a, b) => n[b.id] - n[a.id]).map(p => tete(p, `${n[p.id]} voix`, n[p.id] === mx ? '' : 'x')).join('')}</div>`, '#5b35c4'); son('buzz'); await dodo(3600); } return g; }, 3],
    musique: ['Blind test', '4 extraits à reconnaître, le plus vite possible.', async m => { const g = {}, L = await tirage('tout', 4).catch(() => []); for (let i = 0; i < L.length; i++) { const {rep, bons} = await ecouter(L[i], hum, 18, `Extrait ${i + 1} sur ${L.length}`); bons.forEach(p => { g[p.id] = (g[p.id] || 0) + Math.round((15 + 10 * Math.max(0, 1 - rep[p.id].ms / 18000)) * m); }); } couper(); return g; }]
  };
  const ok = k => ps.length >= (R[k][3] || 1) && (k !== 'foule' || hum.length >= 3) && (k !== 'musique' || BT), base = Object.keys(R).filter(ok), L = ['vitesse']; while (L.length < o.rounds - 1) { const c = base.filter(k => k !== L.at(-1)), min = Math.min(...c.map(k => L.filter(x => x === k).length)); L.push(pick(c.filter(k => L.filter(x => x === k).length === min))); }
  carte('Le Grand Show', `${o.rounds} rounds, et les points grimpent à chaque fois`, 'Le dernier round vaut très cher : rien n\'est joué avant la fin.'); await suite('Que le show commence', 25);
  for (let i = 0; i < L.length; i++) {
    const [n, d, f] = R[L[i]], m = i + 1; A.vue('fond'); carte(`Round ${i + 1} sur ${o.rounds}`, n, d, `<p class="t mult">Points x${m}</p>`, '#c4200a'); son('part'); calme(`Round ${i + 1} : ${n}`, d); await suite('C\'est parti', 12);
    const g = await f(m); Object.entries(g).forEach(([id, v]) => { s[id] += v; }); hud(); const cl = rang(), der = cl.at(-1);
    let t = ''; if (o.boire && !der.bot && ps.length > 1) { boit(der, 2); t = `${gorg(2)} pour ${esc(der.nom)}`; } carte(`Après ${pl(i + 1, 'round')}`, `${esc(cl[0].nom)} est en tête`, t, `<div class="tetes">${cl.map(p => tete(p, `${s[p.id]} pts${g[p.id] ? ` (${g[p.id] > 0 ? '+' : ''}${g[p.id]})` : ''}`)).join('')}</div>`, '#0f4a5c'); calme('Le classement', 'Regarde l\'écran.'); await suite('Round suivant', 15);
  }
  const c = rnd(6), M = Math.max(100, 40 * o.rounds); carte(`Round final`, `Thème : ${CATS[c].l}`, 'Misez une part de vos points. Juste, vous la gagnez. Faux, vous la perdez.', barre(25), '#c4200a'); okIds.clear(); const val = (p, k) => Math.round(Math.max(M, s[p.id]) * k), v = await tous(ps, p => boutons(`Finale : ${CATS[c].l}`, [[0, 'Rien', '#495057'], [.25, `Un quart : ${val(p, .25)}`, '#2b8a3e'], [.5, `La moitié : ${val(p, .5)}`, '#b86b00'], [1, `Tout : ${val(p, 1)}`, '#c62a2a']]), 25, cocher), {rep} = await poser(question(c, o.niv ? 2 : 1), ps, 25, 'La grande finale'); ps.forEach(p => { s[p.id] += (rep[p.id].ok ? 1 : -1) * val(p, +(v[p.id] || 0)); }); hud();
  const cl = rang(); return finir('Le Grand Show', cl.map(p => ({p, win: s[p.id] === s[cl[0].id] && s[p.id] > 0, txt: `${s[p.id]} points`, xp: 20 + 5 * o.rounds + (p === cl[0] ? 50 : 0)})));
}

/* ========== JEU 5 : BLIND TEST ========== */
/* Les morceaux viennent des extraits officiels de 30 secondes d'Apple : rien n'est hébergé ici. */
const BT = window.BLIND, au = new Audio(); au.preload = 'auto'; let heard = LS.get('entendus', []);
async function tirage(cat, nb) {
  const P = (cat === 'tout' ? Object.entries(BT) : [[cat, BT[cat]]]).flatMap(([k, c]) => c.l.map(x => ({k, id: x[0], t: x[1], a: x[2], w: x[3]}))), h = new Set(heard); let f = P.filter(x => !h.has(x.id)); if (f.length < nb * 2) { const ids = new Set(P.map(x => x.id)); heard = heard.filter(i => !ids.has(i)); f = P; }
  let L = []; if (cat === 'tout') { const g = {}; mix(f).forEach(x => (g[x.k] ||= []).push(x)); for (let i = 0; L.length < nb * 2 && i < 60; i++) mix(Object.keys(g)).forEach(k => g[k][i] && L.push(g[k][i])); } else L = mix(f); L = L.slice(0, Math.ceil(nb * 1.5) + 2);
  const r = await G(fetch(`https://itunes.apple.com/lookup?country=FR&id=${L.map(x => x.id).join(',')}`).then(x => x.json())), U = Object.fromEntries(r.results.map(x => [x.trackId, x])); L = L.filter(x => U[x.id]?.previewUrl).slice(0, nb).map(x => ({...x, u: U[x.id].previewUrl, lien: U[x.id].trackViewUrl, y: (U[x.id].releaseDate || '').slice(0, 4), im: U[x.id].artworkUrl100})); heard.push(...L.map(x => x.id)); LS.set('entendus', heard.slice(-900)); return L;
}
const nomX = x => x.w || `${x.t}, ${x.a}`;
function jouerExtrait(x) { musique(null); au.src = x.u; au.volume = muet ? 0 : vol.ext; return au.play().catch(() => { if (!$('#clic')) { const d = document.createElement('div'); d.id = 'clic'; d.className = 'bandeau t'; d.textContent = 'Clique ici pour activer le son'; $('#scene').prepend(d); d.onclick = () => { audio(); d.remove(); au.volume = vol.ext; au.play(); }; } }); }
const finX = x => `<div class="pochette"><img alt="" src="${esc(x.im?.replace('100x100', '300x300') || '')}"><div><b>${esc(x.w || x.t)}</b><span>${x.w ? esc(x.t) + ', ' : ''}${esc(x.a)}${!x.w && x.y ? `, ${x.y}` : ''}</span><a href="${esc(x.lien)}" target="_blank" rel="noopener">Extrait fourni par Apple Music</a></div></div>`;
async function ecouter(x, ps, sec, sur) { const a = [nomX(x)], S = mix(BT[x.k].l); for (const y of S) { const n = nomX({t: y[1], a: y[2], w: y[3]}); if (!a.includes(n)) a.push(n); if (a.length === 4) break; } jouerExtrait(x); return poser({cat: 1, q: x.w ? 'D\'où vient cette musique ?' : 'Quel est ce morceau ?', a, o: mix([0, 1, 2, 3]), fin: finX(x)}, ps, sec, sur, BT[x.k].n); }
async function blind(ps, o) {
  const s = {}; info = p => `${s[p.id] || 0} pts`; A.lobby(J); A.vue('fond'); hud(); carte('Blind test', o.cat === 'tout' ? 'Tous les styles' : BT[o.cat].n, 'Préparation des extraits…'); let L; try { L = await tirage(o.cat, o.nb); } catch (e) { if (e === STOP) throw e; L = []; } if (!L.length) { carte('Blind test', 'Les extraits ne répondent pas', 'Vérifie la connexion internet, puis réessaie.'); await suite('Retour au salon'); return; }
  for (let i = 0; i < L.length; i++) {
    const x = L[i], sur = `Morceau ${i + 1} sur ${L.length}`;
    if (!o.mode || ps.length < 2) { const {rep, bons} = await ecouter(x, ps, o.sec, sur); bons.forEach((p, j) => { s[p.id] = (s[p.id] || 0) + Math.round(500 + 500 * Math.max(0, 1 - rep[p.id].ms / (o.sec * 1000))) + (j || ps.length < 2 ? 0 : 100); }); hud(); }
    else {
      let en = [...ps], gagne = null; jouerExtrait(x); while (en.length && !gagne) {
        carte(sur, x.w ? 'D\'où vient cette musique ?' : 'Titre ou artiste ?', `${esc(BT[x.k].n)}. Le premier qui buzze répond à voix haute.`, barre(30)); au.play().catch(() => {}); const [p] = await premier(en, () => ({k: 'big', l: 'BUZZ !', ap: 'Tu as buzzé !'}), 30); au.pause(); if (!p) break; actifSet(p); son('buzz'); attendre(p, 'Réponds à voix haute !'); const ju = ps.filter(y => y !== p); bandeau(`${p.nom} répond à voix haute`, ''); await dodo(2500); carte('La réponse est', esc(nomX(x)), `${esc(p.nom)} avait bon ?`, finX(x));
        const [, v] = await premier(ju, () => boutons(`${p.nom} avait bon ?`, [['1', 'Oui', '#2b8a3e'], ['0', 'Non', '#c62a2a']], {s: nomX(x)}), 30); gagne = v === '1' ? p : 0; if (gagne) { s[p.id] = (s[p.id] || 0) + 1000; A.fete(p.id); son('oui'); } else { s[p.id] = Math.max(0, (s[p.id] || 0) - 300); son('non'); } hud(); break; }
      actifSet(null); carte(gagne ? `${gagne.nom} marque 1000 points` : 'Pas de point', esc(nomX(x)), '', finX(x)); au.play().catch(() => {}); calme(gagne ? `${gagne.nom} a trouvé` : 'Raté', nomX(x)); await suite('Morceau suivant', 12);
    }
    if (i % 5 === 4 && i + 1 < L.length && ps.length > 1) { couper(); const cl = [...ps].sort((a, b) => (s[b.id] || 0) - (s[a.id] || 0)); carte('', 'Le classement', '', `<div class="tetes">${cl.map(p => tete(p, `${s[p.id] || 0} pts`)).join('')}</div>`); await suite('On continue', 10); }
  }
  const cl = [...ps].sort((a, b) => (s[b.id] || 0) - (s[a.id] || 0)); return finir('Blind test', cl.map(p => ({p, win: !!s[p.id] && s[p.id] === s[cl[0].id], txt: `${s[p.id] || 0} points`, xp: 10 + Math.round((s[p.id] || 0) / 100)})));
}
/* ========== JEU 4 : CARTES DE SOIRÉE ========== */
async function dilemme(ps) {
  const [a, b] = tirer('dilemme').split('|'), t = `${a} ou ${b.charAt(0).toLowerCase() + b.slice(1)} ?`; okIds.clear(); carte('Tu préfères', 'Choisis ton camp', '', `<div class="rep"><div style="--k:#c0307a"><b>A</b>${esc(a)}</div><div style="--k:#1c7ed6"><b>B</b>${esc(b)}</div></div>${barre(25)}`, '#c0307a'); const v = await tous(ps, () => boutons('Tu préfères…', [['A', a, '#c0307a'], ['B', b, '#1c7ed6']]), 25, cocher); okIds.clear();
  const g = k => ps.filter(p => v[p.id] === k), x = g('A'), y = g('B'), pe = x.length === y.length ? ps : !x.length || !y.length ? [] : x.length < y.length ? x : y; pe.forEach(p => boit(p, 1)); hud(); carte('Tu préfères', pe.length ? pe === ps ? `Égalité : ${gorg(1)} pour tout le monde` : `La minorité boit : ${gorg(1)}` : 'Tous d\'accord, personne ne boit', '', `<div class="rep">${[[a, x, '#c0307a'], [b, y, '#1c7ed6']].map(([l, m, c]) => `<div class="camp" style="--k:${c}">${esc(l)}<span class="tetes">${m.map(p => tete(p)).join('') || 'Personne'}</span></div>`).join('')}</div>`, '#c0307a'); son('buzz');
}
async function cartes(ps, o) {
  A.lobby(J); A.vue('fond'); info = p => gorg0(verres[p.id] || 0); hud(); let t = rnd(ps.length); const K = {mix: ['jamais', 'dilemme', 'quide', 'defi', 'tournee'], jamais: ['jamais'], quide: ['quide'], defi: ['defi'], dilemme: ['dilemme'], tournee: ['tournee']}[o.paquet];
  carte('Cartes de soirée', ['Olé olé', 'Très chaud', 'Sans limite'][o.amb], 'Entre adultes, et chacun ses limites : on peut toujours refuser une carte contre quelques gorgées.'); await suite('On y va', 20);
  for (let i = 0; i < o.nb; i++) {
    const k = K[i % K.length];
    if (k === 'jamais') { await jamais(ps); await suite(); }
    if (k === 'dilemme') { await dilemme(ps); await suite(); }
    if (k === 'quide') { const e = await vote(ps, 'Qui de nous', tirer('quide'), 'Votez sur votre téléphone.'); e.forEach(x => boit(x, 2)); if (e.length) $('#scene .carte')?.insertAdjacentHTML('beforeend', `<p>${gorg(2)} pour ${esc(e.map(x => x.nom).join(' et '))}</p>`); hud(); await suite(); }
    if (k === 'defi') await defi(ps[t++ % ps.length], ps);
    if (k === 'tournee') { const [a, b] = mix(ps), n = 1 + rnd(2); carte('La carte du sort', esc(tirer('tournee').replaceAll('{A}', a.nom).replaceAll('{B}', b.nom).replaceAll('{n}', gorg(n))), '', '', '#8f3d22'); calme('Regarde l\'écran'); await dodo(1500); await suite('Carte suivante'); }
    if (!soft && i % 10 === 9 && i + 1 < o.nb) { carte('Pause', 'Tout le monde boit un verre d\'eau'); await suite('C\'est fait'); }
  }
  return finir('Fin des cartes', ps.map(p => ({p, win: false, txt: gorg0(verres[p.id] || 0), xp: 10 + o.nb})));
}
/* ========== JEU 3 : QUIZ ÉCLAIR ========== */
async function eclair(ps, o) {
  const s = {}; info = p => `${s[p.id] || 0} pts`; A.lobby(J); A.vue('fond'); hud();
  for (let i = 0; i < o.nb; i++) { const {rep, bons} = await poser(question(o.cat < 0 ? null : o.cat, o.niv), ps, o.sec, `Question ${i + 1} sur ${o.nb}`); bons.forEach(p => { s[p.id] = (s[p.id] || 0) + Math.round(500 + 500 * Math.max(0, 1 - rep[p.id].ms / (o.sec * 1000))); }); hud(); if (i % 5 === 4 && i + 1 < o.nb) { const cl = [...ps].sort((a, b) => (s[b.id] || 0) - (s[a.id] || 0)); carte('', 'Le classement', '', `<div class="tetes">${cl.map(p => tete(p, `${s[p.id] || 0} pts`)).join('')}</div>`); await suite('On continue', 12); } }
  const cl = [...ps].sort((a, b) => (s[b.id] || 0) - (s[a.id] || 0)); return finir('Quiz éclair', cl.map(p => ({p, win: !!s[p.id] && s[p.id] === s[cl[0].id], txt: `${s[p.id] || 0} points`, xp: 10 + Math.round((s[p.id] || 0) / 100)})));
}
/* ========== JEU 6 : L'IMPOSTEUR ========== */
async function imposteur(ps, o) {
  const s = {}; info = p => pl(s[p.id] || 0, 'point'); A.lobby(J); A.vue('fond'); hud();
  for (let m = 1; m <= o.manches; m++) {
    const mots = mix(pick(window.PAIRES)), imp = mix(ps).slice(0, ps.length > 5 ? 2 : 1); let viv = [...ps], gag = null; okIds.clear(); carte(`Manche ${m} sur ${o.manches}`, 'Regardez votre mot en secret', `${imp.length > 1 ? 'Deux joueurs ont' : 'Un joueur a'} un mot presque pareil, sans le savoir.`); await tous(ps, p => ({k: 'secret', t2: 'Ton mot secret', mot: mots[imp.includes(p) ? 1 : 0]}), 60, cocher); okIds.clear();
    while (!gag) {
      const or = mix(viv); carte('Un indice chacun', `${esc(or[0].nom)} commence`, 'Un seul mot à voix haute, ni trop précis ni trop vague. Puis débattez.', `<div class="tetes">${or.map((p, i) => tete(p, `${i + 1}`)).join('')}</div>`); await dodo(3000); await suite('Passer au vote');
      const e = await vote(viv, 'Le vote', 'Qui est l\'imposteur ?', 'Votez en secret.', 45, viv, false); await dodo(2600); if (e.length !== 1) { bandeau('Égalité, personne ne sort', ''); await dodo(1900); continue; }
      viv = viv.filter(x => x !== e[0]); const ri = viv.filter(x => imp.includes(x)).length, rc = viv.length - ri; bandeau(`${e[0].nom} était ${imp.includes(e[0]) ? 'un imposteur !' : 'un civil…'}`, ''); son(imp.includes(e[0]) ? 'oui' : 'non'); await dodo(2300); if (!ri) gag = 'c'; else if (rc <= ri) gag = 'i';
    }
    ps.forEach(p => { if (gag === 'i' ? imp.includes(p) : !imp.includes(p)) { s[p.id] = (s[p.id] || 0) + (gag === 'i' ? 4 : 2); A.fete(p.id); } }); hud(); carte('', gag === 'i' ? 'L\'imposteur l\'emporte !' : 'Imposteur démasqué !', `Civils : ${esc(mots[0])}. Imposteur : ${esc(mots[1])}.`, `<div class="tetes">${imp.map(p => tete(p, 'imposteur')).join('')}</div>`); await suite(m < o.manches ? 'Manche suivante' : 'Voir le podium');
  }
  const cl = [...ps].sort((a, b) => (s[b.id] || 0) - (s[a.id] || 0)); return finir('L\'Imposteur', cl.map(p => ({p, win: !!s[p.id] && s[p.id] === s[cl[0].id], txt: pl(s[p.id] || 0, 'point'), xp: 10 + 8 * (s[p.id] || 0)})));
}
/* ---------- Menu ---------- */
const NIV = {k: 'niv', l: 'Difficulté des questions', v: [[0, 'Facile'], [1, 'Mélangé'], [2, 'Costaud']], d: 1}, BOTS3 = [{k: 'bots', l: 'Joueurs robots', v: [[0, 'Aucun'], [1, '1 robot'], [2, '2 robots'], [3, '3 robots']], d: 0}, {k: 'bn', l: 'Niveau des robots', v: [[0, 'Nul'], [1, 'Moyen'], [2, 'Fort']], d: 1}], BOIRE = {k: 'boire', l: 'Boisson', v: [[0, 'Sans'], [1, 'Avec des gorgées']], d: 0};
const I = d => `<svg viewBox="0 0 64 64" aria-hidden="true">${d}</svg>`;
const JEUX = {
  aventure: {n: 'Le Grand Plateau', k: '#0f8f9e', ic: I('<path d="M6 48c8-9 44-9 52 0z" fill="#f6d38a"/><path d="M33 44c-1-11 0-17 4-24" stroke="#8a5330" stroke-width="4.500" fill="none" stroke-linecap="round"/><path d="M37 20c-10-7-19-2-21 5 7-4 14-4 21-5zm0 0c8-9 18-5 20 2-7-3-13-2-20-2zm0 0c-5 5-6 12-3 17 3-5 4-11 3-17z" fill="#5fd07a"/><circle cx="18" cy="43" r="5" fill="#fff"/>'), d: 'Six cartes, des coups bas, et Lila au milieu du chemin.', r: ['Lance le dé et avance : pièges, boutique, duels, passages secrets.', 'Une bonne réponse te donne un deuxième dé au tour suivant.', 'Achète des objets pour pourrir les autres, et battez le méchant tous ensemble.'], min: 1, f: aventure, o: [{k: 'carte', l: 'Carte', v: [...Object.entries(MONDES).map(([k, m]) => [k, m.n]), ['hasard', 'Au hasard'], ['av3', 'Aventure : 3 cartes, 30 min à 1 h'], ['av6', 'Aventure : 6 cartes, toute la soirée']], d: 'ile'}, {k: 'duree', l: 'But de la partie (hors aventure)', v: [['course', 'Premier arrivé'], [15, '15 min'], [30, '30 min'], [45, '45 min'], [60, '1 heure']], d: 'course'}, {k: 'hot', l: 'Cases coquines (pour adultes)', v: [[-1, 'Sans'], [0, 'Olé olé'], [1, 'Très chaud'], [2, 'Sans limite']], d: 1}, NIV, {k: 'sec', l: 'Temps par question', v: [[12, '12 s'], [20, '20 s'], [35, '35 s']], d: 20}, ...BOTS3, BOIRE]},
  show: {n: 'Le Grand Show', k: '#d63a1c', ic: I('<path d="M32 6l7.600 15.800 17.400 2.300-12.700 12 3.200 17.200L32 44.900l-15.500 8.400 3.200-17.200L7 24.100l17.400-2.300z" fill="#ffd34d"/>'), d: 'Plein de rounds différents, des points qui grimpent.', r: ['Chaque round est un jeu différent : vitesse, mises, survie, pirates, blind test…', 'Les points sont multipliés à chaque round.', 'À la finale, tu mises tes points : tout peut basculer.'], min: 1, f: show, o: [{k: 'rounds', l: 'Durée', v: [[5, '5 rounds, 20 min'], [8, '8 rounds, 35 min'], [12, '12 rounds, 1 h']], d: 5}, NIV, ...BOTS3, BOIRE]},
  eclair: {n: 'Quiz éclair', k: '#6a3fd6', ic: I('<path d="M37 4L13 36h15l-4 24 27-34H35z" fill="#ffd34d"/>'), d: 'Tout le monde répond en même temps, la vitesse compte.', r: ['Quatre réponses sur ton téléphone, une seule est bonne.', 'Plus tu es rapide, plus tu marques.'], min: 1, f: eclair, o: [{k: 'nb', l: 'Questions', v: [[10, '10'], [20, '20'], [30, '30'], [50, '50']], d: 10}, {k: 'cat', l: 'Thème', v: [[-1, 'Tous'], ...CATS.map((c, i) => [i, c.l])], d: -1}, NIV, {k: 'sec', l: 'Temps par question', v: [[10, '10 s'], [15, '15 s'], [25, '25 s']], d: 15}, ...BOTS3]},
  ...(BT ? {blind: {n: 'Blind test', k: '#c92a72', ic: I('<path d="M24 46V14l28-6v32" stroke="#fff" stroke-width="5" fill="none" stroke-linejoin="round"/><ellipse cx="17" cy="47" rx="9" ry="7" fill="#ffd34d"/><ellipse cx="45" cy="41" rx="9" ry="7" fill="#ffd34d"/>'), d: 'De vraies chansons, par décennie ou par thème.', r: ['Écoute l\'extrait et trouve le morceau, le film, la série ou la pub.', 'Réponse rapide : quatre choix, marche aussi tout seul.', 'Buzzer : le premier qui buzze répond à voix haute, les autres jugent.'], min: 1, f: blind, o: [{k: 'cat', l: 'Catégorie', v: [['tout', 'Tout mélangé'], ...Object.entries(BT).map(([k, c]) => [k, c.n])], d: 'tout'}, {k: 'mode', l: 'Façon de jouer', v: [[0, 'Réponse rapide'], [1, 'Buzzer, à voix haute']], d: 0}, {k: 'nb', l: 'Morceaux', v: [[10, '10'], [15, '15'], [25, '25']], d: 10}, {k: 'sec', l: 'Temps pour répondre', v: [[10, '10 s'], [20, '20 s'], [28, '28 s']], d: 20}]}} : {}),
  cartes: {n: 'Cartes de soirée', k: '#a8201f', ic: I('<rect x="12" y="12" width="26" height="38" rx="5" fill="#fff" transform="rotate(-12 25 31)"/><rect x="27" y="13" width="26" height="38" rx="5" fill="#ffe3ea" transform="rotate(10 40 32)"/><path d="M40 41c-9-6-8-14-3-14 2 0 3 1.500 3.500 3 .5-1.500 2-3 4-3 5 .5 5 8.500-4.500 14z" fill="#e0264a"/>'), d: 'Olé olé, dilemmes, votes secrets. Pour adultes.', r: ['Je n\'ai jamais, Tu préfères, Qui de nous, Action ou vérité, cartes du sort.', 'Les réponses partent de ton téléphone, en secret.', 'On peut toujours refuser une carte contre quelques gorgées.'], min: 2, f: cartes, o: [{k: 'amb', l: 'Température', v: [[0, 'Olé olé'], [1, 'Très chaud'], [2, 'Sans limite']], d: 1}, {k: 'paquet', l: 'Cartes', v: [['mix', 'Tout mélangé'], ['jamais', 'Je n\'ai jamais'], ['dilemme', 'Tu préfères'], ['quide', 'Qui de nous'], ['defi', 'Action ou vérité'], ['tournee', 'Cartes du sort']], d: 'mix'}, {k: 'nb', l: 'Nombre de cartes', v: [[15, '15'], [30, '30'], [50, '50']], d: 30}, {k: 'force', l: 'Dose par carte', v: [[1, 'Légère'], [2, 'Double'], [3, 'Triple']], d: 1}, {k: 'soft', l: 'On compte en', v: [[0, 'Gorgées'], [1, 'Gages, sans alcool']], d: 0}]},
  imposteur: {n: 'L\'Imposteur', k: '#1f5fb0', ic: I('<path d="M8 22c14-9 34-9 48 0 2 18-9 26-17 24-4-1-4-6-7-6s-3 5-7 6C17 48 6 40 8 22z" fill="#fff"/><ellipse cx="22" cy="29" rx="6" ry="4" fill="#1f5fb0"/><ellipse cx="42" cy="29" rx="6" ry="4" fill="#1f5fb0"/>'), d: 'Un mot secret sur chaque téléphone. Un seul est différent.', r: ['Regarde ton mot en secret.', 'Chacun donne un indice d\'un seul mot, à voix haute.', 'Votez pour démasquer celui dont le mot est différent.'], min: 3, f: imposteur, o: [{k: 'manches', l: 'Manches', v: [[1, '1'], [3, '3'], [5, '5']], d: 3}]}
};
function menu() {
  const sv = LS.get('partie', null), n = J.length; $('#jeux').innerHTML = Object.entries(JEUX).map(([k, g]) => `<button data-j="${k}" style="--k:${g.k}" ${n < g.min ? 'class="att"' : ''}>${g.ic}<b>${g.n}</b><span>${n < g.min ? `À partir de ${pl(g.min, 'joueur')}` : g.d}</span></button>`).join('');
  $('#bande').innerHTML = J.map(p => `<button class="pu" data-p="${p.id}" style="--c:${p.c}" title="Retirer ou voir ${esc(p.nom)}"><img alt="" src="${img(p)}"><span>${esc(p.nom)}<small>Niveau ${niveau(profils[p.id]?.xp)}</small></span></button>`).join('') + (sv && JEUX[sv.jeu] ? `<button class="b s j" id="reprise">Reprendre ${JEUX[sv.jeu].n}</button>` : '') + (n ? '' : '<p class="vide">Scannez le QR code, ou ajoutez un joueur sur cet écran.</p>');
  J.forEach(p => { p.idle = {k: 'lobby', t2: 'Choisis un jeu', s: 'N\'importe qui peut lancer.', b: Object.entries(JEUX).filter(([, g]) => n >= g.min).map(([k, g]) => ({i: k, l: g.n, k: g.k}))}; if (!p.scr) pousser(p); });
}
$('#bande').onclick = e => { if (e.target.closest('#reprise')) { audio(); const s = LS.get('partie', null); s.ps.forEach(id => { if (!J1(id) && (profils[id] || ROBOTS[id])) asseoir(id, ROBOTS[id] ? {local: true, bot: true} : {local: true}); }); const ps = s.ps.map(J1).filter(Boolean); if (ps.length === s.ps.length) lancer(s.jeu, s.o, ps, s.st); else { LS.set('partie', null); maj(); } } else if (e.target.closest('[data-p]')) $('#bsans').click(); };
$('#jeux').onclick = e => { const b = e.target.closest('[data-j]'); if (!b) return; audio(); reglages(b.dataset.j); };
const reg = LS.get('reglages', {}), val = (g, x) => { const c = reg[g]?.[x.k]; return x.v.some(y => y[0] === c) ? c : x.d; };
function reglages(k) {
  const g = JEUX[k], d = $('#dlg'), o = Object.fromEntries(g.o.map(x => [x.k, val(k, x)])); d.className = 'regl';
  const paint = () => { const man = g.min - J.length, y = d.querySelector('.dr')?.scrollTop || 0; d.innerHTML = `<div class="ga" style="--k:${g.k}">${g.ic}<h2>${g.n}</h2><p>${g.d}</p><ol>${g.r.map(x => `<li>${x}</li>`).join('')}</ol></div><div class="dr">${g.o.filter(x => x.k !== 'bn' || o.bots).map(x => `<h3>${x.l}</h3><div class="op">${x.v.map(([v, l], i) => `<button data-k="${x.k}" data-i="${i}" aria-pressed="${o[x.k] === v}">${l}</button>`).join('')}</div>`).join('')}</div><div class="bas"><button class="b" id="dno">Retour</button><button class="b r" id="dgo" ${man > 0 ? 'disabled' : ''}>${man > 0 ? `Encore ${pl(man, 'joueur')}` : 'Jouer'}</button></div>`; d.querySelector('.dr').scrollTop = y; $('#dgo').onclick = () => { d.close(); lancer(k, o); }; $('#dno').onclick = () => d.close(); };
  d.onclick = e => { const b = e.target.closest('[data-k]'); if (b) { const kk = b.dataset.k, i = b.dataset.i; o[kk] = g.o.find(x => x.k === kk).v[i][0]; paint(); d.querySelector(`[data-k="${kk}"][data-i="${i}"]`)?.focus(); } }; paint(); d.showModal();
}
/* Réglages depuis un téléphone */
let enChoix = false;
async function choisir(k, p) {
  if (enChoix || J.length < JEUX[k].min) return; enChoix = true; const g = JEUX[k], o = Object.fromEntries(g.o.map(x => [x.k, val(k, x)])); J.forEach(x => x !== p && attendre(x, `${p.nom} prépare ${g.n}`));
  try {
    for (;;) { const L = g.o.filter(x => x.k !== 'bn' || o.bots), i = await ask(p, boutons(g.n, [['go', 'Jouer !', '#c4200a'], ...L.map(x => [x.k, `${x.l} : ${x.v.find(y => y[0] === o[x.k])[1]}`, '#0f4a5c']), ['no', 'Retour', '#495057']], {ap: 'OK'}), 90); if (i == null || i === 'no') { enChoix = false; return menu(); } if (i === 'go') break; const x = g.o.find(y => y.k === i), j = await ask(p, boutons(x.l, x.v.map(([, l], n) => [n, l]), {ap: 'OK'}), 60); if (j != null) o[i] = x.v[j][0]; }
    enChoix = false; $('#dlg').close(); lancer(k, o);
  } catch (e) { enChoix = false; }
}
async function lancer(k, o, ps = null, sav = null) {
  if (phase !== 'lobby') return; const moi = ++run; phase = 'jeu'; jeu = k; opts = {niv: 1, amb: 1, ...o}; if (o.hot != null) { opts.amb = Math.max(0, +o.hot); opts.soft = +o.boire ? 0 : 1; } reg[k] = o; LS.set('reglages', reg); soft = +opts.soft || 0; force = +o.force || 1; verres = {}; pioche = {}; okIds.clear(); nivBot = [.3, .58, .84][o.bn ?? 1];
  if (!ps) { for (let i = 1; i <= (+o.bots || 0); i++) asseoir('bot' + i, {local: true, bot: true}); ps = [...J]; }
  $('#accueil').hidden = true; $('#bstop').hidden = $('#codeb').hidden = false; calme(JEUX[k].n, 'La partie commence.'); musique('jeu');
  try { await JEUX[k].f(ps, o, sav); } catch (e) { if (e !== STOP) { console.error(e); window.__err = String(e?.stack || e); } }
  if (moi === run) salon();
}
function salon() { run++; const a = [...pend]; pend.clear(); a.forEach(e => e.ko(STOP)); couper(); J.forEach(p => { p.res = p.scr = null; }); phase = 'lobby'; jeu = null; info = null; actif = null; okIds.clear(); A.marquer([]); J = J.filter(p => !p.bot && (p.conn || p.local)); $('#mini').hidden = true; tv(); $('#accueil').hidden = false; $('#bstop').hidden = $('#codeb').hidden = true; maj(); musique('salon'); }
$('#bstop').onclick = e => { const b = e.currentTarget; if (b.dataset.s) { delete b.dataset.s; b.textContent = 'Arrêter la partie'; return salon(); } b.dataset.s = 1; b.textContent = 'Vraiment arrêter ?'; setTimeout(() => { delete b.dataset.s; b.textContent = 'Arrêter la partie'; }, 3000); };
/* Joueurs sans téléphone, palmarès, sauvegarde */
$('#bsans').onclick = () => { const d = $('#dlg'); d.className = ''; const paint = () => { d.innerHTML = `<h2>Jouer sans téléphone</h2><p style="margin:8px 0 14px">Leurs boutons s'affichent sur cet écran.</p>${Object.entries(profils).map(([id, f]) => { const p = J1(id); return `<div class="lig"><img alt="" src="${img({look: clean(f.look)})}"><b>${esc(f.nom)}</b><button class="b s" data-l="${id}" ${p?.conn ? 'disabled' : ''}>${p?.conn ? 'Sur téléphone' : p ? 'Retirer' : 'Ajouter'}</button><button class="b s" data-x="${id}" aria-label="Oublier ${esc(f.nom)}">Oublier</button></div>`; }).join('')}<form class="rang" style="margin-top:16px;flex-wrap:nowrap"><input id="nn" maxlength="12" placeholder="Autre prénom" aria-label="Autre prénom" style="flex:1;min-height:48px;font:inherit;border:3px solid #dccfb4;border-radius:13px;padding:8px 14px"><button class="b s">Ajouter</button></form><div class="rang" style="margin-top:18px"><button class="b r" id="dno">Fermer</button></div>`; $('#dno').onclick = () => d.close(); d.querySelector('form').onsubmit = e => { e.preventDefault(); const nom = $('#nn').value.trim(); if (!nom) return; const id = 'j' + Date.now().toString(36); profils[id] = {nom, look: hasard()}; garder(); asseoir(id, {local: true}); maj(); paint(); }; };
  d.onclick = e => { const l = e.target.closest('[data-l]')?.dataset.l, x = e.target.closest('[data-x]'); if (l) { const p = J1(l); if (p) J = J.filter(q => q !== p); else asseoir(l, {local: true}); maj(); paint(); } if (x) { if (!x.dataset.s) { x.dataset.s = 1; x.textContent = 'Sûr ?'; return; } const id = x.dataset.x; J = J.filter(q => q.id !== id); delete profils[id]; garder(); maj(); paint(); } }; paint(); d.showModal(); };
$('#bpal').onclick = () => { const d = $('#dlg'); d.className = ''; d.onclick = null; d.innerHTML = `<h2>Palmarès</h2><div style="margin-top:12px">${Object.values(profils).sort((a, b) => (b.xp || 0) - (a.xp || 0)).map(f => `<div class="lig"><img alt="" src="${img({look: clean(f.look)})}"><div><b>${esc(f.nom)}</b><br><span style="font-size:15px;color:var(--doux)">${pl(f.parties || 0, 'partie')}, ${pl(f.wins || 0, 'victoire')}</span></div><b>${f.xp || 0} XP</b><span class="t" style="font-size:24px">Niv. ${niveau(f.xp)}</span></div>`).join('')}</div><p style="margin-top:14px;font-size:16px;color:var(--doux)">${Q.length} questions, dont ${Math.min(vus.size, Q.length)} déjà posées. La progression est gardée dans ce navigateur.</p><div class="rang" style="margin-top:16px"><button class="b s" id="exp">Exporter</button><label class="b s" style="cursor:pointer">Importer<input type="file" id="imp" accept=".json" hidden></label><button class="b r s" id="dno">Fermer</button></div>`; $('#dno').onclick = () => d.close(); $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({profils, vus: [...vus]})], {type: 'application/json'})); a.download = 'laroche-party.json'; a.click(); }; $('#imp').onchange = async e => { try { const x = JSON.parse(await e.target.files[0].text()); if (!x.profils || typeof x.profils !== 'object') throw 0; profils = Object.fromEntries(Object.entries(x.profils).filter(([, f]) => f && typeof f.nom === 'string').map(([id, f]) => [id.replace(/[^\w-]/g, ''), {nom: f.nom.slice(0, 12), look: clean(f.look), xp: +f.xp || 0, parties: +f.parties || 0, wins: +f.wins || 0}])); vus = new Set(x.vus || []); garder(); LS.set('vus', [...vus]); d.close(); maj(); } catch (er) { d.querySelector('h2').textContent = 'Ce fichier n\'est pas une sauvegarde Laroche Party'; } }; d.showModal(); };

A.init($('#c')); maj(); ouvrir();
window.LP = {get J() { return J; }, get phase() { return phase; }, au, vol, get ac() { return ac; }, Q, recu, conns};
