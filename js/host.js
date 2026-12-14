/* La régie : l'écran commun. Il tient les règles ; les téléphones ne font qu'afficher et répondre. */
import * as A from './scene.js';
import {portrait, clean, hasard} from './perso.js';

const $ = s => document.querySelector(s), esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd = n => Math.floor(Math.random() * n), mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }, pick = a => a[rnd(a.length)];
const pl = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;
const LS = {get(k, d) { try { return JSON.parse(localStorage.getItem('lp2-' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('lp2-' + k, JSON.stringify(v)); } catch (e) {} }};

/* ---------- Questions ---------- */
const CATS = [{n: 'GÉOGRAPHIE', l: 'Géographie', c: '#2f8fff'}, {n: 'SPECTACLE', l: 'Spectacle', c: '#ff4f9a'}, {n: 'HISTOIRE', l: 'Histoire', c: '#ffbf1f'}, {n: 'ARTS', l: 'Arts et livres', c: '#8f5a36'}, {n: 'SCIENCES', l: 'Sciences et nature', c: '#27a35a'}, {n: 'LOISIRS', l: 'Sport et loisirs', c: '#ff7a1f'}];
const DE = {geo: 0, cinema: 1, musique: 1, pop: 1, histoire: 2, arts: 3, sciences: 4, nature: 4, sport: 5, bouffe: 5};
const Q = [];
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return h; };
const ajouter = (cat, lv, l) => { const [q, ...a] = l; Q.push({cat, lv, q, a, h: hash(q + a[0])}); };
for (const [t, o] of Object.entries(window.QUIZ)) o.niveaux.forEach((s, lv) => s.trim().split('\n').forEach(l => ajouter(DE[t], lv, l.split('|'))));
(window.PLUS || []).forEach(x => ajouter(...x));
let vus = new Set(LS.get('vus', []));
function question(cat, niv) {
  const [a, b] = [[0, 1], [0, 3], [2, 4]][niv]; let p = Q.filter(q => (cat == null || q.cat === cat) && q.lv >= a && q.lv <= b), f = p.filter(q => !vus.has(q.h));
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
let J = [], conns = new Set(), jeu = null, phase = 'lobby', imgs = {};
const img = p => { const k = JSON.stringify(p.look); return imgs[k] ||= portrait(p.look); };
const tete = (p, s = '', x = '') => `<div class="tete ${x}" style="--c:${p.c}"><img alt="" src="${img(p)}">${esc(p.nom)}${s ? `<small>${s}</small>` : ''}</div>`;
const J1 = id => J.find(p => p.id === id);
function asseoir(id, o = {}) {
  const f = profils[id]; let p = J1(id);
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
function pousser(p) { const s = p.scr || p.idle; if (!s) return; const {fin, ...m} = s; if (fin) m.sec = Math.max(1, Math.ceil((fin - Date.now()) / 1000)); envoyer(p, {t: 'scr', n: 0, ...m}); }

/* ---------- Demander quelque chose à un joueur ---------- */
const STOP = Symbol('stop'); let pend = new Set(), run = 0, seq = 0;
const P = f => new Promise((ok, ko) => { const e = {ko}; pend.add(e); f(v => { pend.delete(e); ok(v); }); });
const dodo = ms => P(ok => setTimeout(ok, ms));
const G = async x => { const r = run; const v = await x; if (r !== run) throw STOP; return v; };
function repondre(p, v) { const s = p.scr; if (s.b && !s.b.some(b => String(b.i) === String(v))) return; if (s.k === 'tap') v = Math.min(+v || 0, (s.dur || 5) * 15); p.res(v); }
function ask(p, scr, sec = 0) {
  p.res?.(null);
  return P(ok => { let tm; p.scr = {...scr, n: ++seq, sec, dur: sec, fin: sec ? Date.now() + sec * 1000 : 0}; p.res = v => { clearTimeout(tm); p.res = p.scr = null; dessLocal(); ok(v); }; if (sec) tm = setTimeout(() => p.res?.(null), sec * 1000 + 900); pousser(p); dessLocal(); });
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
  $('#local').innerHTML = J.filter(p => p.scr && !p.conn && !(p.scr.k === 'big' && p.scr.c === 'j' && p.scr.ap === 'C\'est parti')).map(p => { const s = p.scr; return `<div class="bl"><b>${esc(p.nom)}${s.t2 ? ' : ' + esc(s.t2) : ''}</b><div class="rang">${s.k === 'btns' ? s.b.map(b => `<button class="b s" data-p="${p.id}" data-v="${esc(b.i)}">${esc(b.l)}</button>`).join('') : s.k === 'big' ? `<button class="b s r" data-p="${p.id}" data-v="1">${esc(s.l)}</button>` : s.k === 'tap' ? `<button class="b s r" data-p="${p.id}" data-tap="1">${locTap[p.id] || 0}</button>` : s.k === 'mot' ? `<span class="t" style="font-size:26px">${esc(s.mot)}</span><button class="b s j" data-p="${p.id}" data-v="ok">Trouvé</button><button class="b s" data-p="${p.id}" data-v="pass">Passer</button>` : `<button class="b s" data-p="${p.id}" data-mot="1">Voir mon mot</button><button class="b s" data-p="${p.id}" data-v="1">C'est vu</button>`}</div></div>`; }).join('');
}
$('#local').onclick = e => { const b = e.target.closest('[data-p]'), p = b && J1(b.dataset.p); if (!p?.scr) return; if (b.dataset.mot) { b.textContent = p.scr.mot; setTimeout(() => { b.textContent = 'Voir mon mot'; }, 2500); } else if (b.dataset.tap) { b.textContent = locTap[p.id] = (locTap[p.id] || 0) + 1; } else repondre(p, b.dataset.v); };

/* ---------- Affichage ---------- */
const tv = (h = '', c = '') => { const s = $('#scene'); s.className = c; s.innerHTML = h; };
const carte = (sur, t, p = '', plus = '', c = '#0f4a5c') => tv(`<div class="carte">${sur ? `<span class="sur t" style="--c:${c}">${esc(sur)}</span>` : ''}<h2>${t}</h2>${p ? `<p>${p}</p>` : ''}${plus}</div>`);
const bandeau = (t, pos = 'hautp') => tv(`<div class="bandeau t">${esc(t)}</div>`, pos);
const barre = s => s ? `<div class="chrono"><i style="animation-duration:${s}s"></i></div>` : '';
const camem = (l, n = 6) => `<svg viewBox="-21 -21 42 42" aria-label="${l.length} parts"><circle r="20.500" fill="#0b2a38"/>${CATS.map((c, k) => { const a = k * Math.PI / 3, b = a + Math.PI / 3; return `<path d="M0 0L${Math.sin(a) * 18} ${-Math.cos(a) * 18}A18 18 0 0 1 ${Math.sin(b) * 18} ${-Math.cos(b) * 18}Z" fill="${l.includes(k) ? c.c : '#31505d'}" stroke="#0b2a38" stroke-width="1.500"/>`; }).join('')}</svg>`;
let info = null, actif = null, okIds = new Set();
function hud() { document.body.classList.toggle('salon', phase === 'lobby'); $('#hud').innerHTML = J.map(p => `<div class="jo ${actif === p.id ? 'on' : ''} ${!p.conn && !p.local ? 'off' : ''}" style="--c:${p.c}"><img alt="" src="${img(p)}"><b>${esc(p.nom)}</b><span>${info ? info(p) : `Niveau ${niveau(profils[p.id]?.xp)}${p.local ? ', sans tél.' : ''}`}</span>${okIds.has(p.id) ? '<i class="ok"></i>' : ''}</div>`).join(''); }
const niveau = xp => Math.floor((1 + Math.sqrt(1 + (xp || 0) / 12.5)) / 2);
const cocher = p => { okIds.add(p.id); son('tic'); hud(); };
function maj() { hud(); salle(); if (phase === 'lobby') { A.lobby(J); menu(); } else A.joueurs(J); dessLocal(); }

/* ---------- Sons ---------- */
let ac = null, muet = true, voix = [];
const audio = () => { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); if (muet) { muet = false; $('#bson').textContent = 'Couper le son'; } return ac; };
function note(f, t, d, v = .16, w = 'triangle', gl = 0) { if (!ac || muet) return; const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = w; o.frequency.setValueAtTime(f, s); if (gl) o.frequency.exponentialRampToValueAtTime(gl, s + d); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .01); g.gain.exponentialRampToValueAtTime(.001, s + d); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + d + .02); return o; }
const son = n => { ({entre: () => [523, 784].forEach((f, i) => note(f, i * .09, .2)), tic: () => note(1200, 0, .05, .07), saut: () => note(320, 0, .14, .12, 'sine', 620), de: () => { for (let i = 0; i < 7; i++) note(150 + rnd(120), i * .13, .06, .14, 'square'); }, oui: () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * .08, .25)), non: () => note(220, 0, .5, .16, 'sawtooth', 90), part: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => note(f, i * .09, .4, .15)), fin: () => [523, 523, 523, 659, 784, 784, 1047].forEach((f, i) => note(f, i * .14, .4, .16)), buzz: () => note(440, 0, .25, .2, 'square', 880), piece: () => [988, 1319].forEach((f, i) => note(f, i * .07, .25, .12, 'square'))})[n]?.(); };
const SEMI = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11};
function jouerAir(a) { audio(); couper(); const bt = 60 / a[2]; let t = .1; a[3].split(' ').forEach(s => { const [n, d = 1] = s.split(':'), m = n.match(/^([A-G])([#b]?)(\d)$/); if (m) { const f = 440 * 2 ** ((SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12 - 69) / 12); voix.push(note(f, t, d * bt * .97, .32), note(f * 2, t, d * bt * .8, .07, 'sine')); } t += d * bt; }); return t * 1000; }
const couper = () => { voix.forEach(o => { try { o?.stop(); } catch (e) {} }); voix = []; };
addEventListener('pointerdown', () => { if (!ac) audio(); }, {once: true});
$('#bson').onclick = () => { if (!ac || muet) { muet = true; audio(); } else { muet = true; couper(); $('#bson').textContent = 'Activer le son'; } };
$('#bplein').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); };

/* ---------- Poser une question ---------- */
const K4 = ['#d6336c', '#1c7ed6', '#b86b00', '#2b8a3e'], ABC = 'ABCD';
async function poser(q, ps, sec, sur, sous = '') {
  okIds.clear(); const rep = {}, t0 = Date.now();
  const vue = (fin = false, plus = '') => carte(sur || CATS[q.cat].l, esc(q.q), sous, `<div class="rep">${q.o.map((o, i) => `<div style="--k:${K4[i]}" class="${fin ? o === 0 ? 'oui' : 'non' : ''}"><b>${ABC[i]}</b>${esc(q.a[o])}</div>`).join('')}</div>${fin ? plus : barre(sec)}`, CATS[q.cat].c === '#ffbf1f' ? '#9a6b00' : CATS[q.cat].c);
  vue(); await tous(ps, () => boutons('', q.o.map((o, i) => [o, `${ABC[i]}. ${q.a[o]}`, K4[i]]), {s: q.q}), sec, (p, v) => { rep[p.id] = {ok: v != null && +v === 0, ms: Date.now() - t0, v}; cocher(p); });
  const bons = ps.filter(p => rep[p.id].ok).sort((a, b) => rep[a.id].ms - rep[b.id].ms); okIds.clear(); hud();
  vue(true, `<p style="color:var(--encre)">${bons.length ? 'Bonne réponse : ' + bons.map(p => esc(p.nom)).join(', ') : 'Personne n\'a trouvé'}</p>`); son(bons.length ? 'oui' : 'non'); bons.forEach(p => A.fete(p.id)); ps.forEach(p => attendre(p, rep[p.id].ok ? 'Bonne réponse !' : 'Raté', rep[p.id].ok ? '' : `C'était : ${q.a[0]}`));
  await dodo(3400); return {rep, bons};
}
let opts = LS.get('opts', {}), soft = 0, verres = {};
const gorg = n => soft ? pl(n, 'gage') : pl(n, 'gorgée'), boit = (p, n) => { verres[p.id] = (verres[p.id] || 0) + n; };
const actifSet = p => { actif = p?.id ?? null; hud(); };

/* ---------- Fin de partie ---------- */
async function finir(nom, cl) {
  couper(); LS.set('partie', null); actif = null; okIds.clear(); info = p => { const r = cl.find(x => x.p === p); return r ? `+${r.xp} XP` : ''; };
  cl.forEach((r, i) => { const f = profils[r.p.id]; if (!f) return; f.xp = (f.xp || 0) + r.xp; f.parties = (f.parties || 0) + 1; if (r.win) f.wins = (f.wins || 0) + 1; }); garder();
  const w = cl.filter(r => r.win).map(r => r.p); A.podium(cl.map(r => r.p.id), J); son('fin'); cl.forEach(r => attendre(r.p, r.win ? 'Victoire !' : 'Partie terminée', `${r.txt}, +${r.xp} XP`)); hud();
  const v = Object.entries(verres).filter(([, n]) => n).sort((a, b) => b[1] - a[1]);
  tv(`<div class="bandeau t">${w.length ? `${esc(w.map(p => p.nom).join(' et '))} ${w.length > 1 ? 'gagnent' : 'gagne'} !` : esc(nom)}</div><p class="t" style="color:#fff;margin-top:12px;font-size:20px;text-shadow:0 2px 6px #000">${cl.map(r => `${esc(r.p.nom)} : ${esc(r.txt)}`).join('   ·   ')}</p>${v.length ? `<p style="color:#fff;margin-top:6px;text-shadow:0 2px 6px #000">${v.map(([id, n]) => `${esc(J1(id)?.nom)} ${gorg(n)}`).join(', ')}. Pensez à boire de l'eau.</p>` : ''}`, 'hautp');
  await suite('Retour au salon', 90);
}

/* ========== JEU 1 : LA ROUE ========== */
async function roue(ps, o, sav) {
  const N = A.roue(CATS); A.joueurs(J); const need = o.duree ? 6 : 4, st = sav || {pos: Object.fromEntries(ps.map(p => [p.id, 'c'])), parts: Object.fromEntries(ps.map(p => [p.id, []])), bons: {}, tour: rnd(ps.length)};
  ps.forEach(p => { A.placer(p.id, st.pos[p.id], N); A.parts(p.id, st.parts[p.id], CATS); }); info = p => st.parts[p.id] ? camem(st.parts[p.id]) + `${st.parts[p.id].length}/${need}` : 'Spectateur'; hud(); A.vue('large');
  if (!sav) { carte('La Roue', o.duree ? 'Gagnez les 6 parts, puis revenez au centre' : 'Gagnez 4 parts, puis revenez au centre', o.duree ? 'Une part se gagne sur les grandes cases du bord.' : 'Chaque bonne réponse donne la part de sa couleur.'); await suite('Commencer', 25); }
  const portee = (id, d) => { const fini = st.parts[id].length >= need, R = new Map(), rec = (n, prev, ch) => { if (fini && n === 'c' && ch.length) return void (R.has('c') || R.set('c', ch)); if (ch.length === d) return void (R.has(n) || R.set(n, ch)); N[n].v.forEach(x => { if (x !== prev) rec(x, n, [...ch, x]); }); }; rec(st.pos[id], null, []); return R; };
  for (;;) {
    const p = ps[st.tour % ps.length]; let suiteN = 0; LS.set('partie', {jeu: 'roue', o, st, ps: ps.map(x => x.id)});
    for (;;) {
      actifSet(p); A.vue(p.id); bandeau(`À ${p.nom} de jouer`); ps.forEach(x => x !== p && attendre(x, `Tour de ${p.nom}`, 'Prépare-toi, tu réponds aussi.'));
      await ask(p, {k: 'big', t2: 'À toi !', l: 'Lancer le dé', ap: 'Le dé roule…', vib: 1}, 45); attendre(p);
      const d = 1 + rnd(6); tv(); son('de'); await G(A.lancer(d, p.id)); const R = [...portee(p.id, d)]; let ch = R[0];
      if (R.length > 1) {
        A.vue('large'); A.marquer(R.map(([n], i) => ({n: N[n], t: 'ABCDEFGHIJKL'[i], c: typeof N[n].type === 'number' ? CATS[N[n].type].c : '#0b2a38'}))); bandeau(`${d} : où va ${p.nom} ?`);
        const nom = n => { const t = N[n].type; return t === 'C' ? 'Centre' : t === 'R' ? 'Relance le dé' : CATS[t].l + (N[n].qg ? ' ★' : '') + ((o.duree ? N[n].qg : 1) && !st.parts[p.id].includes(t) ? ' (part à gagner)' : ''); };
        const v = await ask(p, boutons(`Tu as fait ${d}`, R.map(([n], i) => [i, `${'ABCDEFGHIJKL'[i]}. ${nom(n)}`, N[n].type === 'R' || N[n].type === 'C' ? '#0b2a38' : CATS[N[n].type].c === '#ffbf1f' ? '#a87400' : CATS[N[n].type].c])), 40); ch = R[v ?? rnd(R.length)]; attendre(p); A.marquer([]);
      }
      tv(); await G(A.marcher(p.id, ch[1], N, () => son('saut'))); st.pos[p.id] = ch[0]; const c = N[ch[0]]; await dodo(350);
      if (c.type === 'R') { bandeau('Relance !'); await dodo(1000); continue; }
      const plein = st.parts[p.id].length >= need; let cat = c.type, q;
      if (c.type === 'C') {
        const au = plein ? ps.filter(x => x !== p) : [p], B = t => boutons(t, CATS.map((k, i) => [i, k.l, k.c === '#ffbf1f' ? '#a87400' : k.c]));
        bandeau(plein ? `Question finale pour ${p.nom} ! Les autres choisissent le thème` : `${p.nom} choisit son thème`); const v = await tous(au.length ? au : [p], () => B(plein ? `Le thème le plus dur pour ${p.nom}` : 'Choisis ton thème'), 18), t = {}; Object.values(v).forEach(x => { if (x != null) t[x] = (t[x] || 0) + 1; }); const b = Object.entries(t).sort((a, z) => z[1] - a[1])[0]; cat = b ? +b[0] : rnd(6);
      }
      q = question(cat, plein && c.type === 'C' ? 2 : o.niv); const {rep} = await poser(q, ps, o.sec, CATS[cat].l, `${esc(p.nom)} joue. Les autres répondent pour des XP.`);
      ps.forEach(x => { if (rep[x.id].ok) st.bons[x.id] = (st.bons[x.id] || 0) + 1; }); if (!rep[p.id].ok) break;
      if (plein && c.type === 'C') { LS.set('partie', null); const cl = [...ps].sort((a, b) => (b === p) - (a === p) || st.parts[b.id].length - st.parts[a.id].length || (st.bons[b.id] || 0) - (st.bons[a.id] || 0)); return finir('La Roue', cl.map(x => ({p: x, win: x === p, txt: `${pl(st.parts[x.id].length, 'part')}, ${st.bons[x.id] || 0} bonnes réponses`, xp: 20 + 10 * st.parts[x.id].length + 5 * (st.bons[x.id] || 0) + (x === p ? 50 : 0)}))); }
      if ((o.duree ? c.qg : true) && !st.parts[p.id].includes(cat) && !plein) { st.parts[p.id].push(cat); hud(); A.vue(p.id); A.parts(p.id, [cat], CATS); A.fete(p.id, 2500); son('part'); bandeau(st.parts[p.id].length >= need ? `${p.nom} a toutes ses parts ! Direction le centre` : `${p.nom} gagne la part ${CATS[cat].l}`); await dodo(2400); }
      if (++suiteN >= 3) { bandeau('Trois de suite, on passe la main'); await dodo(1300); break; }
    }
    st.tour++;
  }
}

/* ========== JEU 2 : LA TOURNÉE ========== */
const TN = {plus: '+3', moins: '-3', quiz: 'QUIZ', jamais: 'JAMAIS', quide: 'VOTE', defi: 'DÉFI', duel: 'DUEL', chance: 'CHANCE', bar: 'BAR'}, TC = {plus: '#2f8fff', moins: '#e02f2f', quiz: '#27a35a', jamais: '#ff4f9a', quide: '#7a52e0', defi: '#ff7a1f', duel: '#15222b', chance: '#d99a00', bar: '#8f3d22'};
const CARTES = k => window.PARTY[k].slice(0, (+opts.amb || 0) + 1).flatMap((s, i) => s.trim().split('\n').map(t => ({t, r: Math.random() + (i === +opts.amb ? 0 : .5)}))).sort((a, b) => a.r - b.r).map(x => x.t);
let pioche = {}; const tirer = k => { if (!pioche[k]?.length) pioche[k] = CARTES(k); return pioche[k].shift(); };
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
  carte(k === 'action' ? 'Action' : 'Vérité', esc(t), `Pour ${esc(p.nom)}. Les autres jugent sur leur téléphone.`, '', '#c4500a'); attendre(p, t); const au = ps.filter(x => x !== p), v = await tous(au, () => boutons(`${p.nom} l'a fait ?`, [['1', 'Validé', '#2b8a3e'], ['0', 'Pas validé', '#c62a2a']], {s: t}), 120, cocher), o = Object.values(v).filter(x => x === '1').length, n = Object.values(v).filter(x => x === '0').length; okIds.clear(); const ok = o >= n;
  if (!ok) boit(p, 2); hud(); bandeau(ok ? `${p.nom} a assuré !` : `Raté : ${gorg(2)} pour ${p.nom}`, ''); son(ok ? 'oui' : 'non'); if (ok) A.fete(p.id); await dodo(1900); return ok;
}
/* Mini-jeux : renvoient les joueurs du meilleur au moins bon */
const MINI = {
  async reflexe(ps) {
    carte('Réflexe', 'Attendez le signal…', 'Le premier qui appuie gagne. Trop tôt : éliminé !'); await dodo(1500); const tot = new Set(), sec = 2 + Math.random() * 4; await tous(ps, () => ({k: 'big', t2: 'Attends…', l: 'PAS ENCORE', c: 'j', ap: 'Trop tôt !'}), 0 + sec, (p, v) => { if (v != null) { tot.add(p.id); son('non'); } });
    const bon = ps.filter(p => !tot.has(p.id)), ord = []; if (bon.length) { tv('<div class="bandeau t" style="font-size:120px">MAINTENANT !</div>'); son('buzz'); await tous(bon, () => ({k: 'big', t2: '', l: 'MAINTENANT !', vib: 1, ap: 'Reçu !'}), 4, (p, v) => { if (v != null) { ord.push(p); cocher(p); } }); okIds.clear(); } return [...ord, ...bon.filter(p => !ord.includes(p)), ...ps.filter(p => tot.has(p.id))];
  },
  async martele(ps) { carte('Mitraillette', 'Appuyez le plus vite possible !', 'Départ dans 3 secondes'); calme('Prépare ton pouce'); await dodo(3000); locTap = {}; tv(`<div class="carte"><h2>Tapez, tapez, tapez !</h2>${barre(6)}</div>`); const v = await tous(ps, () => ({k: 'tap', t2: 'Tape !'}), 6); ps.forEach(p => { if (!p.conn && locTap[p.id]) v[p.id] = locTap[p.id]; }); const r = [...ps].sort((a, b) => (v[b.id] || 0) - (v[a.id] || 0)); carte('Mitraillette', 'Résultat', '', `<div class="tetes">${r.map(p => tete(p, `${v[p.id] || 0} appuis`)).join('')}</div>`); await dodo(2800); return r; },
  async eclair(ps) { const {bons} = await poser(question(null, +opts.niv || 0), ps, 15, 'Question éclair', 'Le plus rapide à trouver gagne.'); return [...bons, ...mix(ps.filter(p => !bons.includes(p)))]; },
  async seul(ps) { const m = Math.max(4, ps.length + 1); carte('Le plus petit, tout seul', `Choisissez un nombre de 1 à ${m}`, 'Le plus petit nombre choisi par une seule personne gagne.', barre(15)); const v = await tous(ps, () => boutons('Ton nombre', [...Array(m)].map((_, i) => [i + 1, String(i + 1)])), 15, cocher); okIds.clear(); const n = {}; Object.values(v).forEach(x => { if (x) n[x] = (n[x] || 0) + 1; }); const sc = p => v[p.id] ? (n[v[p.id]] === 1 ? 0 : 50) + +v[p.id] : 99, r = [...ps].sort((a, b) => sc(a) - sc(b)); carte('Le plus petit, tout seul', sc(r[0]) < 50 ? `${esc(r[0].nom)} gagne avec le ${v[r[0].id]}` : 'Personne n\'est seul sur son nombre', '', `<div class="tetes">${r.map(p => tete(p, v[p.id] ? 'a mis ' + v[p.id] : 'rien', sc(p) < 50 ? '' : 'x')).join('')}</div>`); await dodo(3200); return r; }
};
async function tournee(ps, o, sav) {
  const suiteT = 'plus quiz jamais defi plus quide moins quiz duel plus chance jamais quiz moins defi plus quide quiz duel chance plus jamais moins quiz defi plus quide chance quiz moins duel jamais bar duel bar chance bar'.split(' '), N = A.tournee(suiteT, TN, TC); A.joueurs(J);
  const st = sav || {pos: Object.fromEntries(ps.map(p => [p.id, 't0'])), or: Object.fromEntries(ps.map(p => [p.id, 6])), et: Object.fromEntries(ps.map(p => [p.id, 0])), manche: 1, tour: 0, star: 't12'}; ps.forEach(p => A.placer(p.id, st.pos[p.id], N)); A.placerEtoile(N[st.star]); verres = st.verres || {};
  info = p => st.or[p.id] == null ? 'Spectateur' : `${pl(st.et[p.id], 'étoile')}, ${st.or[p.id]} or`; hud(); A.vue('large');
  const or = (p, n) => { st.or[p.id] = Math.max(0, st.or[p.id] + n); if (n > 0) { son('piece'); A.fete(p.id, 1200); } else son('non'); hud(); };
  if (!sav) { carte('La Tournée', `${o.tours} manches pour décrocher le plus d'étoiles`, 'Une étoile coûte 10 pièces d\'or. Chaque case a son épreuve, et chaque manche finit par un mini-jeu.'); await suite('Commencer', 25); }
  const CH = [['trouve 5 pièces par terre', p => or(p, 5)], ['perd 4 pièces dans le canapé', p => or(p, -4)], ['offre 1 pièce à chacun', p => ps.forEach(x => x !== p && st.or[p.id] > 0 && (or(p, -1), or(x, 1)))], ['reçoit 2 pièces de chacun', p => ps.forEach(x => { if (x !== p) { const k = Math.min(2, st.or[x.id]); or(x, -k); or(p, k); } })], ['offre la tournée : tout le monde boit', () => ps.forEach(x => boit(x, 1))], ['fait déménager l\'étoile', () => { st.star = pick(Object.keys(N).filter(n => n !== st.star && n[0] === 't')); A.placerEtoile(N[st.star]); A.vue('large'); }], ['distribue 3 gorgées', async p => { const v = await ask(p, boutons(`À qui donnes-tu ${gorg(3)} ?`, ps.filter(x => x !== p).map(x => [x.id, x.nom, x.c])), 25); const x = J1(v) || pick(ps.filter(y => y !== p)); boit(x, 3); bandeau(`${gorg(3)} pour ${x.nom}`); await dodo(1800); }]];
  for (; st.manche <= o.tours; st.manche++, st.tour = 0) {
    for (; st.tour < ps.length; st.tour++) {
      const p = ps[st.tour]; LS.set('partie', {jeu: 'tournee', o, st: {...st, verres}, ps: ps.map(x => x.id)}); actifSet(p); A.vue(p.id); bandeau(`Manche ${st.manche} sur ${o.tours} : ${p.nom}`); ps.forEach(x => x !== p && attendre(x, `Tour de ${p.nom}`));
      await ask(p, {k: 'big', t2: 'À toi !', l: 'Lancer le dé', ap: 'Le dé roule…', vib: 1}, 45); attendre(p); let d = 1 + rnd(6); tv(); son('de'); await G(A.lancer(d, p.id));
      while (d > 0) {
        const v = N[st.pos[p.id]].v; let n = v[0]; if (v.length > 1) { bandeau('Quel chemin ?'); n = await ask(p, boutons('Quel chemin ?', [['t5', 'Rester sur la boucle', '#1c7ed6'], ['s0', 'Raccourci par le bar', '#8f3d22']]), 20) || 't5'; attendre(p); tv(); }
        await G(A.marcher(p.id, [n], N, () => son('saut'))); st.pos[p.id] = n; d--;
        if (n === st.star) { if (st.or[p.id] >= 10) { bandeau('Une étoile pour 10 pièces ?'); const a = await ask(p, boutons('Acheter l\'étoile pour 10 pièces ?', [['1', 'Oui, je la veux', '#a87400'], ['0', 'Non, je garde mon or', '#495057']]), 20); attendre(p); if (a !== '0') { st.or[p.id] -= 10; st.et[p.id]++; hud(); son('part'); A.fete(p.id, 2600); bandeau(`${p.nom} décroche une étoile !`); await dodo(2400); st.star = pick(Object.keys(N).filter(x => x[0] === 't' && x !== n)); A.placerEtoile(N[st.star]); } tv(); } else { bandeau(`Il faut 10 pièces, ${p.nom} en a ${st.or[p.id]}`); await dodo(1500); tv(); } }
      }
      const ty = N[st.pos[p.id]].type; await dodo(350);
      if (ty === 'plus') { or(p, 3); bandeau(`${p.nom} gagne 3 pièces`); await dodo(1500); }
      if (ty === 'moins') { or(p, -3); bandeau(`${p.nom} perd 3 pièces`); await dodo(1500); }
      if (ty === 'quiz') { const {rep} = await poser(question(null, o.niv), ps, 20, null, `5 pièces pour ${esc(p.nom)}, 2 pour les autres`); ps.forEach(x => { if (rep[x.id].ok) or(x, x === p ? 5 : 2); }); }
      if (ty === 'jamais') { await jamais(ps); await suite('Continuer', 20); }
      if (ty === 'quide') { const e = await vote(ps, 'Qui de nous', tirer('quide'), 'Votez sur votre téléphone.'); e.forEach(x => boit(x, 2)); if (e.length) { const t = document.createElement('p'); t.textContent = `${gorg(2)} pour ${e.map(x => x.nom).join(' et ')}`; $('#scene .carte')?.append(t); } await suite('Continuer', 20); }
      if (ty === 'defi') { if (await defi(p, ps)) or(p, 4); }
      if (ty === 'bar') { boit(p, 2); bandeau(`Pause au bar : ${gorg(2)} pour ${p.nom}, et 2 pièces de pourboire`); or(p, 2); await dodo(2200); }
      if (ty === 'chance') { const c = pick(CH); carte('Chance', `${esc(p.nom)} ${soft ? c[0].replace('gorgées', 'gages').replace('boit', 'prend un gage') : c[0]}`, '', '', '#8a6200'); await dodo(2200); await c[1](p); hud(); await dodo(900); }
      if (ty === 'duel') { bandeau(`${p.nom} défie qui ?`); const x = J1(await ask(p, boutons('Qui défies-tu ?', ps.filter(y => y !== p).map(y => [y.id, y.nom, y.c])), 25)) || pick(ps.filter(y => y !== p)), r = await MINI[pick(['reflexe', 'martele', 'eclair'])]([p, x]), k = Math.min(4, st.or[r[1].id]); or(r[1], -k); or(r[0], k); bandeau(`${r[0].nom} gagne le duel et prend ${pl(k, 'pièce')}`); await dodo(2200); }
      attendre(p); tv();
    }
    actifSet(null); A.vue('large'); bandeau('Mini-jeu pour tout le monde !', ''); calme('Mini-jeu !', 'Garde ton téléphone en main.'); await dodo(1700); const r = await MINI[pick(Object.keys(MINI))](ps), g = [6, 3, 1]; r.forEach((p, i) => { if (g[i]) st.or[p.id] += g[i]; }); hud(); son('piece'); A.fete(r[0].id, 2500); bandeau(`${r[0].nom} gagne le mini-jeu : 6 pièces`, ''); await dodo(2500);
  }
  const s = p => st.et[p.id] * 1000 + st.or[p.id], cl = [...ps].sort((a, b) => s(b) - s(a)); return finir('La Tournée', cl.map(p => ({p, win: s(p) === s(cl[0]), txt: `${pl(st.et[p.id], 'étoile')}, ${st.or[p.id]} or`, xp: 25 + st.et[p.id] * 25 + st.or[p.id] + (s(p) === s(cl[0]) ? 50 : 0)})));
}

/* ========== JEU 3 : QUIZ ÉCLAIR ========== */
async function eclair(ps, o) {
  const s = {}; info = p => `${s[p.id] || 0} pts`; A.lobby(J); A.vue('fond'); hud();
  for (let i = 0; i < o.nb; i++) { const {rep, bons} = await poser(question(o.cat < 0 ? null : o.cat, o.niv), ps, o.sec, `Question ${i + 1} sur ${o.nb}`); bons.forEach(p => { s[p.id] = (s[p.id] || 0) + Math.round(500 + 500 * Math.max(0, 1 - rep[p.id].ms / (o.sec * 1000))); }); hud(); if (i % 5 === 4 && i + 1 < o.nb) { const cl = [...ps].sort((a, b) => (s[b.id] || 0) - (s[a.id] || 0)); carte('', 'Le classement', '', `<div class="tetes">${cl.map(p => tete(p, `${s[p.id] || 0} pts`)).join('')}</div>`); await suite('On continue', 12); } }
  const cl = [...ps].sort((a, b) => (s[b.id] || 0) - (s[a.id] || 0)); return finir('Quiz éclair', cl.map(p => ({p, win: !!s[p.id] && s[p.id] === s[cl[0].id], txt: `${s[p.id] || 0} points`, xp: 10 + Math.round((s[p.id] || 0) / 100)})));
}
/* ========== JEU 4 : CARTES DE SOIRÉE ========== */
async function cartes(ps, o) {
  A.lobby(J); A.vue('fond'); info = p => gorg(verres[p.id] || 0); hud(); let t = rnd(ps.length); const K = {mix: ['jamais', 'quide', 'defi', 'tournee'], jamais: ['jamais'], quide: ['quide'], defi: ['defi'], tournee: ['tournee']}[o.paquet];
  for (let i = 0; i < o.nb; i++) {
    const k = K[i % K.length];
    if (k === 'jamais') { await jamais(ps); await suite(); }
    if (k === 'quide') { const e = await vote(ps, 'Qui de nous', tirer('quide'), 'Votez sur votre téléphone.'); e.forEach(x => boit(x, 2)); hud(); await suite(); }
    if (k === 'defi') await defi(ps[t++ % ps.length], ps);
    if (k === 'tournee') { const [a, b] = mix(ps), n = 1 + rnd(3); carte('La carte du sort', esc(tirer('tournee').replaceAll('{A}', a.nom).replaceAll('{B}', b.nom).replaceAll('{n}', gorg(n)).replace(/^La prochaine/, 'La prochaine')), '', '', '#8f3d22'); calme('Regarde l\'écran'); await dodo(1500); await suite('Carte suivante'); }
    if (!soft && i % 10 === 9 && i + 1 < o.nb) { carte('Pause', 'Tout le monde boit un verre d\'eau'); await suite('C\'est fait'); }
  }
  return finir('Fin des cartes', ps.map(p => ({p, win: false, txt: gorg(verres[p.id] || 0), xp: 10 + o.nb})));
}
/* ========== JEU 5 : BLIND TEST ========== */
async function blind(ps, o) {
  const s = {}; info = p => pl(s[p.id] || 0, 'point'); A.lobby(J); A.vue('fond'); hud(); const L = o.mode ? mix(window.DJ) : mix(window.AIRS.map((_, i) => i));
  for (let i = 0; i < o.nb; i++) {
    const dj = o.mode ? ps[i % ps.length] : null, air = dj ? null : window.AIRS[L[i]]; let en = ps.filter(p => p !== dj), bad = [], gagne = null; const op = dj ? [] : mix([L[i], ...mix(L.filter(x => x !== L[i])).slice(0, 3)]);
    if (dj) { actifSet(dj); carte(`DJ ${dj.nom}`, esc(L[i % L.length]), 'Le DJ lance un morceau depuis son téléphone ou une enceinte.'); calme('Le DJ prépare son morceau'); await ask(dj, {k: 'big', t2: L[i % L.length], s: 'Lance ton morceau, puis appuie.', l: 'C\'est lancé', ap: 'Écoute bien'}); attendre(dj, 'Tu juges les réponses'); }
    while (en.length && !gagne) {
      carte(`Morceau ${i + 1} sur ${o.nb}`, dj ? esc(L[i % L.length]) : 'Écoutez bien…', 'Le premier qui buzze a la main.', barre(dj ? 90 : 32)); if (air) jouerAir(air); const [p] = await premier(en, () => ({k: 'big', t2: '', l: 'BUZZ !', ap: 'Tu as buzzé !', vib: 0}), dj ? 90 : 32); couper(); if (!p) break;
      actifSet(p); son('buzz'); let ok;
      if (dj) { bandeau(`${p.nom} répond à voix haute`, ''); attendre(p, 'Réponds à voix haute !'); ok = await ask(dj, boutons(`${p.nom} a bon ?`, [['1', 'Bonne réponse', '#2b8a3e'], ['0', 'Raté', '#c62a2a']]), 60) === '1'; attendre(dj, 'Tu juges les réponses'); }
      else { const r = op.filter(x => !bad.includes(x)); carte(p.nom, 'a la main !', '', `<div class="rep">${r.map((x, j) => `<div style="--k:${K4[j]}"><b>${ABC[j]}</b>${esc(window.AIRS[x][0])}</div>`).join('')}</div>${barre(12)}`, p.c); const v = await ask(p, boutons('C\'est quoi ?', r.map((x, j) => [x, window.AIRS[x][0], K4[j]])), 12); ok = v != null && +v === L[i]; if (v != null && !ok) bad.push(+v); }
      if (ok) { gagne = p; s[p.id] = (s[p.id] || 0) + 2; A.fete(p.id); son('oui'); } else { en = en.filter(x => x !== p); son('non'); bandeau(`Raté, ${p.nom} est éliminé de ce morceau`, ''); attendre(p, 'Raté !', 'Attends le morceau suivant.'); await dodo(1400); }
    }
    actifSet(null); carte(gagne ? `${gagne.nom} marque 2 points` : 'Personne n\'a trouvé', air ? esc(air[0]) : gagne ? 'Bien joué !' : 'Le DJ donne la réponse', air ? esc(air[1]) : ''); calme(gagne ? `${gagne.nom} a trouvé` : 'Personne n\'a trouvé'); if (air) jouerAir(air); await suite('Morceau suivant', 20); couper();
  }
  const cl = [...ps].sort((a, b) => (s[b.id] || 0) - (s[a.id] || 0)); return finir('Blind test', cl.map(p => ({p, win: !!s[p.id] && s[p.id] === s[cl[0].id], txt: pl(s[p.id] || 0, 'point'), xp: 10 + 8 * (s[p.id] || 0)})));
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
/* ========== JEU 7 : 30 SECONDES ========== */
async function trente(ps, o) {
  const e = mix(ps), h = Math.ceil(e.length / 2), T = [{n: 'Les Rouges', p: e.slice(0, h), s: 0, i: 0}, {n: 'Les Bleus', p: e.slice(h), s: 0, i: 0}], eq = p => T.find(t => t.p.includes(p)); info = p => eq(p) ? `${eq(p).n} : ${eq(p).s}` : 'Spectateur'; A.lobby(J); A.vue('fond'); hud(); const mots = mix(window.MOTS).slice(0, o.nb), M = [['Décrivez sans dire le mot', 'Tout est permis sauf le mot.'], ['Un seul mot', 'Un seul mot pour faire deviner.'], ['Mimez', 'Pas un bruit.']]; let t = rnd(2);
  carte('30 secondes', 'Les équipes', '', T.map(x => `<h3 style="margin-top:16px">${x.n}</h3><div class="tetes" style="margin-top:8px">${x.p.map(p => tete(p)).join('')}</div>`).join('')); await suite('C\'est parti');
  for (let m = 0; m < 3; m++) { let pq = mix(mots); carte(`Manche ${m + 1}`, M[m][0], M[m][1]); await suite('Commencer');
    while (pq.length) {
      const q = T[t], p = q.p[q.i++ % q.p.length]; actifSet(p); carte(q.n, `${esc(p.nom)} fait deviner`, `${M[m][0]}. Il reste ${pl(pq.length, 'mot')}.`); calme(eq(p) ? `${p.nom} fait deviner` : ''); await ask(p, {k: 'big', t2: M[m][0], l: 'Je suis prêt', ap: 'Go !'}); const fin = Date.now() + 30000; let n = 0; const voir = () => tv(`<div class="carte"><h2>${esc(p.nom)} fait deviner</h2><p>${pl(n, 'mot')} pour ${q.n}</p><div class="chrono"><i style="animation-duration:30s;animation-delay:${(fin - Date.now() - 30000) / 1000}s"></i></div></div>`); voir();
      while (pq.length && Date.now() < fin - 400) { const r = await ask(p, {k: 'mot', s: M[m][0], mot: pq[0], pass: pq.length > 1}, Math.max(1, (fin - Date.now()) / 1000 - .9)); if (r === 'ok') { pq.shift(); n++; q.s++; son('oui'); hud(); voir(); } else if (r === 'pass') pq.push(pq.shift()); else break; }
      attendre(p); actifSet(null); son('buzz'); bandeau(`${pl(n, 'mot')} pour ${q.n}`, ''); pq = mix(pq); t = 1 - t; await dodo(2200);
    } }
  const w = T[0].s === T[1].s ? null : T[0].s > T[1].s ? T[0] : T[1]; return finir('30 secondes', [...ps].sort((a, b) => eq(b).s - eq(a).s).map(p => ({p, win: eq(p) === w, txt: `${eq(p).n}, ${pl(eq(p).s, 'mot')}`, xp: 15 + eq(p).s + (eq(p) === w ? 25 : 0)})));
}

/* ---------- Menu ---------- */
const NIV = {k: 'niv', l: 'Difficulté des questions', v: [[0, 'Facile'], [1, 'Mélangé'], [2, 'Costaud']], d: 1}, AMB = {k: 'amb', l: 'Ambiance des cartes', v: [[0, 'Sage'], [1, 'Corsé'], [2, 'Sans pitié']], d: 0}, SOFT = {k: 'soft', l: 'On compte en', v: [[0, 'Gorgées'], [1, 'Gages, sans alcool']], d: 0};
const JEUX = {
  roue: {n: 'La Roue', d: 'Le grand plateau de culture générale, parts de couleur à gagner.', min: 1, f: roue, o: [{k: 'duree', l: 'Durée', v: [[0, 'Express, 4 parts'], [1, 'Classique, 6 parts']], d: 0}, NIV, {k: 'sec', l: 'Temps par question', v: [[15, '15 s'], [25, '25 s'], [45, '45 s']], d: 25}]},
  tournee: {n: 'La Tournée', d: 'Plateau de soirée : pièces, étoiles, duels, défis et mini-jeux.', min: 2, f: tournee, o: [{k: 'tours', l: 'Manches', v: [[5, '5, court'], [8, '8, normal'], [12, '12, long']], d: 8}, AMB, SOFT, NIV]},
  eclair: {n: 'Quiz éclair', d: 'Tout le monde répond en même temps, la vitesse compte.', min: 1, f: eclair, o: [{k: 'nb', l: 'Questions', v: [[10, '10'], [20, '20'], [30, '30']], d: 10}, {k: 'cat', l: 'Thème', v: [[-1, 'Tous'], ...CATS.map((c, i) => [i, c.l])], d: -1}, NIV, {k: 'sec', l: 'Temps par question', v: [[10, '10 s'], [15, '15 s'], [25, '25 s']], d: 15}]},
  cartes: {n: 'Cartes de soirée', d: 'Je n\'ai jamais, Qui de nous, Action ou vérité. Votes secrets.', min: 2, f: cartes, o: [{k: 'paquet', l: 'Paquet', v: [['mix', 'Mélangé'], ['jamais', 'Je n\'ai jamais'], ['quide', 'Qui de nous'], ['defi', 'Action ou vérité'], ['tournee', 'Cartes du sort']], d: 'mix'}, AMB, SOFT, {k: 'nb', l: 'Cartes', v: [[12, '12'], [24, '24'], [40, '40']], d: 24}]},
  blind: {n: 'Blind test', d: 'Votre téléphone devient un buzzer.', min: 2, f: blind, o: [{k: 'mode', l: 'Musique', v: [[0, 'Mélodies du site'], [1, 'Mode DJ, vos morceaux']], d: 0}, {k: 'nb', l: 'Morceaux', v: [[6, '6'], [10, '10'], [16, '16']], d: 10}]},
  imposteur: {n: 'L\'Imposteur', d: 'Un mot secret sur chaque téléphone. Un seul est différent.', min: 3, f: imposteur, o: [{k: 'manches', l: 'Manches', v: [[1, '1'], [3, '3'], [5, '5']], d: 3}]},
  trente: {n: '30 secondes', d: 'Deux équipes : décrire, un seul mot, mimer.', min: 4, f: trente, o: [{k: 'nb', l: 'Mots', v: [[12, '12'], [20, '20'], [30, '30']], d: 20}]}
};
const DESC = {t2: 'Choisis un jeu', s: 'N\'importe qui peut lancer.'};
function menu() {
  const sv = LS.get('partie', null), n = J.length; $('#jeux').innerHTML = Object.entries(JEUX).map(([k, g]) => `<button data-j="${k}" ${n < g.min ? 'disabled' : ''}><b>${g.n}</b>${g.d}${n < g.min ? `<span>Dès ${pl(g.min, 'joueur')}</span>` : ''}</button>`).join('') + (sv && JEUX[sv.jeu] ? `<button data-j="reprise"><b>Reprendre</b>${JEUX[sv.jeu].n}, avec ${sv.ps.map(id => esc(profils[id]?.nom)).join(', ')}</button>` : '');
  J.forEach(p => { p.idle = {k: 'lobby', t2: DESC.t2, s: DESC.s, b: Object.entries(JEUX).filter(([, g]) => n >= g.min).map(([k, g], i) => ({i: k, l: g.n, c: i === 0 ? 'j' : i === 1 ? 'r' : ''}))}; if (!p.scr) pousser(p); });
}
$('#jeux').onclick = e => { const b = e.target.closest('[data-j]'); if (!b) return; audio(); if (b.dataset.j === 'reprise') { const s = LS.get('partie', null); s.ps.forEach(id => { if (profils[id] && !J1(id)) asseoir(id, {local: true}); }); const ps = s.ps.map(J1).filter(Boolean); if (ps.length) lancer(s.jeu, s.o, ps, s.st); } else reglages(b.dataset.j); };
const val = o => { const c = opts[o.k]; return o.v.some(x => x[0] === c) ? c : o.d; };
function reglages(k) {
  const g = JEUX[k], d = $('#dlg'), o = Object.fromEntries(g.o.map(x => [x.k, val(x)])), paint = () => { d.innerHTML = `<h2>${g.n}</h2>${g.o.map(x => `<h3>${x.l}</h3><div class="op">${x.v.map(([v, l], i) => `<button data-k="${x.k}" data-i="${i}" aria-pressed="${o[x.k] === v}">${l}</button>`).join('')}</div>`).join('')}<div class="rang" style="margin-top:26px"><button class="b r" id="dgo">Lancer</button><button class="b" id="dno">Retour</button></div>`; $('#dgo').onclick = () => { d.close(); lancer(k, o); }; $('#dno').onclick = () => d.close(); };
  d.onclick = e => { const b = e.target.closest('[data-k]'); if (b) { o[b.dataset.k] = g.o.find(x => x.k === b.dataset.k).v[b.dataset.i][0]; paint(); } }; paint(); d.showModal();
}
/* Réglages depuis un téléphone */
let enChoix = false;
async function choisir(k, p) {
  if (enChoix || J.length < JEUX[k].min) return; enChoix = true; const g = JEUX[k], o = {}; J.forEach(x => x !== p && attendre(x, `${p.nom} prépare ${g.n}`));
  try { for (const x of g.o) { const i = await ask(p, boutons(x.l, x.v.map(([, l], j) => [j, l]), {s: g.n, ap: 'OK'}), 40); if (i == null) { enChoix = false; return menu(); } o[x.k] = x.v[i][0]; } enChoix = false; $('#dlg').close(); lancer(k, o); } catch (e) { enChoix = false; }
}
async function lancer(k, o, ps = [...J], sav = null) {
  if (phase !== 'lobby') return; const moi = ++run; phase = 'jeu'; jeu = k; opts = {...opts, ...o}; LS.set('opts', opts); soft = +o.soft || 0; verres = {}; pioche = {}; okIds.clear(); $('#accueil').hidden = true; $('#bstop').hidden = $('#codeb').hidden = false; calme(JEUX[k].n, 'La partie commence.');
  try { await JEUX[k].f(ps, o, sav); } catch (e) { if (e !== STOP) { console.error(e); window.__err = String(e?.stack || e); } }
  if (moi === run) salon();
}
function salon() { run++; const a = [...pend]; pend.clear(); a.forEach(e => e.ko(STOP)); couper(); J.forEach(p => { p.res = p.scr = null; }); phase = 'lobby'; jeu = null; info = null; actif = null; okIds.clear(); A.marquer([]); J = J.filter(p => p.conn || p.local); tv(); $('#accueil').hidden = false; $('#bstop').hidden = $('#codeb').hidden = true; maj(); }
$('#bstop').onclick = e => { const b = e.currentTarget; if (b.dataset.s) { delete b.dataset.s; b.textContent = 'Arrêter la partie'; return salon(); } b.dataset.s = 1; b.textContent = 'Vraiment arrêter ?'; setTimeout(() => { delete b.dataset.s; b.textContent = 'Arrêter la partie'; }, 3000); };
/* Joueurs sans téléphone, palmarès, sauvegarde */
$('#bsans').onclick = () => { const d = $('#dlg'), paint = () => { d.innerHTML = `<h2>Jouer sans téléphone</h2><p style="margin:8px 0 14px">Leurs boutons s'affichent sur cet écran.</p>${Object.entries(profils).map(([id, f]) => { const p = J1(id); return `<div class="lig"><img alt="" src="${img({look: clean(f.look)})}"><b>${esc(f.nom)}</b><button class="b s" data-l="${id}" ${p?.conn ? 'disabled' : ''}>${p?.conn ? 'Sur téléphone' : p ? 'Retirer' : 'Ajouter'}</button><button class="b s" data-x="${id}" aria-label="Oublier ${esc(f.nom)}">Oublier</button></div>`; }).join('')}<form class="rang" style="margin-top:16px;flex-wrap:nowrap"><input id="nn" maxlength="12" placeholder="Autre prénom" aria-label="Autre prénom" style="flex:1;min-height:48px;font:inherit;border:3px solid #dccfb4;border-radius:13px;padding:8px 14px"><button class="b s">Ajouter</button></form><div class="rang" style="margin-top:18px"><button class="b r" id="dno">Fermer</button></div>`; $('#dno').onclick = () => d.close(); d.querySelector('form').onsubmit = e => { e.preventDefault(); const nom = $('#nn').value.trim(); if (!nom) return; const id = 'j' + Date.now().toString(36); profils[id] = {nom, look: hasard()}; garder(); asseoir(id, {local: true}); maj(); paint(); }; };
  d.onclick = e => { const l = e.target.closest('[data-l]')?.dataset.l, x = e.target.closest('[data-x]'); if (l) { const p = J1(l); if (p) J = J.filter(q => q !== p); else asseoir(l, {local: true}); maj(); paint(); } if (x) { if (!x.dataset.s) { x.dataset.s = 1; x.textContent = 'Sûr ?'; return; } const id = x.dataset.x; J = J.filter(q => q.id !== id); delete profils[id]; garder(); maj(); paint(); } }; paint(); d.showModal(); };
$('#bpal').onclick = () => { const d = $('#dlg'); d.onclick = null; d.innerHTML = `<h2>Palmarès</h2><div style="margin-top:12px">${Object.values(profils).sort((a, b) => (b.xp || 0) - (a.xp || 0)).map(f => `<div class="lig"><img alt="" src="${img({look: clean(f.look)})}"><div><b>${esc(f.nom)}</b><br><span style="font-size:15px;color:var(--doux)">${pl(f.parties || 0, 'partie')}, ${pl(f.wins || 0, 'victoire')}</span></div><b>${f.xp || 0} XP</b><span class="t" style="font-size:24px">Niv. ${niveau(f.xp)}</span></div>`).join('')}</div><p style="margin-top:14px;font-size:16px;color:var(--doux)">${Q.length} questions, dont ${Math.min(vus.size, Q.length)} déjà posées. La progression est gardée dans ce navigateur.</p><div class="rang" style="margin-top:16px"><button class="b s" id="exp">Exporter</button><label class="b s" style="cursor:pointer">Importer<input type="file" id="imp" accept=".json" hidden></label><button class="b r s" id="dno">Fermer</button></div>`; $('#dno').onclick = () => d.close(); $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({profils, vus: [...vus]})], {type: 'application/json'})); a.download = 'laroche-party.json'; a.click(); }; $('#imp').onchange = async e => { try { const x = JSON.parse(await e.target.files[0].text()); if (!x.profils || typeof x.profils !== 'object') throw 0; profils = Object.fromEntries(Object.entries(x.profils).filter(([, f]) => f && typeof f.nom === 'string').map(([id, f]) => [id.replace(/[^\w-]/g, ''), {nom: f.nom.slice(0, 12), look: clean(f.look), xp: +f.xp || 0, parties: +f.parties || 0, wins: +f.wins || 0}])); vus = new Set(x.vus || []); garder(); LS.set('vus', [...vus]); d.close(); maj(); } catch (er) { d.querySelector('h2').textContent = 'Ce fichier n\'est pas une sauvegarde Laroche Party'; } }; d.showModal(); };

A.init($('#c')); maj(); ouvrir();
window.LP = {get J() { return J; }, get phase() { return phase; }, Q, recu, conns};
