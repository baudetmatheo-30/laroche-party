/* Le téléphone : une manette. Il affiche ce que l'écran de jeu lui demande et renvoie les appuis. */
import * as T from 'three';
import {makePerso, dispose, lumieres, OPT, KEYS, SKINS, VITRINE, clean, hasard, portrait} from './perso.js?v=11';
import {ico} from './icones.js?v=11';
import {ROLES, CAMPS, AIDE, REGLES} from './roles.js?v=11';
const $ = s => document.querySelector(s), m = $('#m'), esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ls = {get(k) { try { return JSON.parse(localStorage.getItem('lpm-' + k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('lpm-' + k, JSON.stringify(v)); } catch (e) {} }};
let code = location.hash.slice(1).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4), peer, conn, moi = ls.get('moi'), salle = null, dernier = null, edit = false, vu = 0, essai = 0;
const loin = location.search.includes('loin') ? 1 : 0; if (location.search.includes('duo')) document.body.classList.add('duo2');
const send = o => { try { conn?.open && conn.send(o); } catch (e) {} };
const ecran = (h, c = '') => { if (v3) fermer3d(); m.className = c; m.innerHTML = h; m.scrollTop = 0; garde = Date.now() + 350; };
/* Un appui qui finit sur l'écran suivant ne compte pas : sans ça, la carte d'après sautait toute seule. Les buzzers et les jeux de vitesse, eux, répondent tout de suite. */
let garde = 0; const filtre = e => { if (Date.now() < garde) { e.preventDefault(); e.stopPropagation(); } }; m.addEventListener('pointerdown', filtre, true); m.addEventListener('click', filtre, true);

/* L'aide du Loup-garou : tous les rôles de la partie, consultables à tout moment */
let rolesJeu = null; const fermerAide = () => $('#aide')?.remove();
const boutonAide = () => { $('#baide')?.remove(); if (!rolesJeu) return; const b = document.createElement('button'); b.id = 'baide'; b.className = 'b s'; b.textContent = 'Les rôles'; b.onclick = () => aide(rolesJeu); $('#tete').append(b); };
function aide(L, titre = 'Dans cette partie') {
  fermerAide(); const d = document.createElement('div'); d.id = 'aide'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Les rôles');
  d.innerHTML = `<div class="ah"><h2>${titre}</h2><button class="b s r" id="fa">Fermer</button></div><div class="al"><details><summary>Comment on joue</summary><ol>${REGLES.map(x => `<li>${esc(x)}</li>`).join('')}</ol></details>${Object.entries(CAMPS).map(([c, n]) => { const K = L.filter(k => ROLES[k]?.s === c); return K.length ? `<h3>${n}</h3>${K.map(k => `<details style="--k:${ROLES[k].c}"><summary>${ico(k)}<span><b>${esc(ROLES[k].n)}</b><small>${esc(ROLES[k].d)}</small></span></summary><p>${esc(AIDE[k])}</p></details>`).join('')}` : ''; }).join('')}</div>`;
  document.body.append(d); $('#fa').onclick = fermerAide;
}
function demanderCode(msg = '') { ecran(`<h2>Le code affiché sur l'écran</h2>${msg ? `<p>${msg}</p>` : ''}<input id="k" maxlength="4" autocapitalize="characters" autocomplete="off" aria-label="Code du salon" value="${esc(code)}"><button class="b j" id="go">Rejoindre</button>${document.body.classList.contains('duo2') ? '' : '<a class="b s" style="text-decoration:none;display:grid;place-items:center" href="ecran.html">Je joue à distance, avec l\'écran ici</a>'}`); $('#go').onclick = () => { code = $('#k').value.toUpperCase().trim(); if (code.length === 4) { history.replaceState(null, '', '#' + code); connecter(); } }; }
function connecter() {
  clearTimeout(connecter.t); if (!window.Peer) return ecran('<h2>Pas de réseau</h2><p>Vérifie ta connexion, puis recharge la page.</p>');
  if (!dernier && !edit) ecran(`<h2>Connexion au salon ${esc(code)}…</h2>`);
  try { peer?.destroy(); } catch (e) {} peer = new window.Peer(); const p = peer; let ouvert = false;
  const retry = () => { if (p !== peer) return; clearTimeout(connecter.t); if (++essai > 3 && !moiOk) return demanderCode('Salon introuvable. Vérifie le code, et que l\'écran de jeu est ouvert.'); if (moiOk) bandeau('Reconnexion…'); connecter.t = setTimeout(connecter, 1500); };
  connecter.t = setTimeout(() => { if (!ouvert) retry(); }, 11000);
  p.on('error', retry);
  p.on('open', () => { const c = conn = p.connect('laroche-party-' + code, {reliable: true}); c.on('open', () => { ouvert = true; essai = 0; vu = Date.now(); clearTimeout(connecter.t); bandeau(''); if (moi && moi.code === code) send({t: 'hello', ...moi, loin}); else send({t: 'qui'}); }); c.on('data', recu); c.on('close', retry); });
}
let moiOk = false, batt = Date.now();
setInterval(() => { const t = Date.now(), gele = t - batt > 6000; batt = t; if (gele) vu = t; /* la page chargeait : ce n'est pas une coupure */ if (conn?.open && t - vu > 12000) { vu = Date.now(); conn.close(); connecter(); } }, 3000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { veille(); if (code.length === 4 && moiOk && (!conn?.open || Date.now() - vu > 7000)) connecter(); } });
const veille = () => navigator.wakeLock?.request('screen').catch(() => {});
function bandeau(t) { let b = $('#band'); if (!t) return b?.remove(); if (!b) { b = document.createElement('div'); b.id = 'band'; b.className = 'boite'; b.style.cssText = 'position:fixed;left:16px;right:16px;bottom:20px;text-align:center;z-index:9'; document.body.append(b); } b.textContent = t; }

function recu(d) {
  vu = Date.now(); if (!d) return; if (d.t === 'ping') return send({t: 'pong', h: d.h});
  if (d.t === 'pal' && attendPal && dernier?.k === 'lobby') { attendPal = false; palmares(d.l || []); }
  if (d.t === 'salle') { salle = d; if (!moiOk && !edit) choisirProfil(); }
  if (d.t === 'ok') { moiOk = true; moi = {id: d.id, nom: d.nom, look: clean(d.look), code}; ls.set('moi', moi); document.body.style.setProperty('--c', d.c); $('#tete').innerHTML = `<img alt="" src="${portrait(moi.look)}"><b>${esc(moi.nom)}</b><button class="b s" id="perso" style="width:auto;font-size:15px;min-height:44px">Mon skin</button>`; $('#perso').onclick = () => editeur(moi, true); boutonAide(); }
  if (d.t === 'scr') { dernier = d; document.body.classList.toggle('salon', d.k === 'lobby'); if (d.n === -1) edit = false; if (!edit || d.k !== 'wait' && d.k !== 'lobby') { edit = false; jouer(d); } }
}
/* ---------- Palmarès ---------- */
let attendPal = false;
function palmares(L) {
  const s = (n, x) => `${+n || 0} ${x}${n > 1 ? 's' : ''}`; ecran(`<h2>Palmarès</h2>${L.length ? `<div class="pal">${L.map((f, i) => `<div class="${f.id === moi?.id ? 'soi' : ''}"><em>${i + 1}</em><img alt="" data-p="${i}"><span><b>${esc(f.nom)}</b><small>${s(f.wins, 'victoire')}, ${s(f.parties, 'partie')}${f.parties ? `, ${Math.round(100 * (f.wins || 0) / f.parties)} %` : ''}</small></span><strong>Niv. ${+f.niv || 1}<br><small>${+f.xp || 0} XP</small></strong></div>`).join('')}</div>` : '<p>Aucune partie jouée pour l\'instant.</p>'}<div class="duo" style="grid-template-columns:1fr"><button class="b" id="ret">Retour</button></div>`, 'h');
  edit = true; $('#ret').onclick = () => { edit = false; jouer(dernier); }; const I = [...m.querySelectorAll('[data-p]')], un = () => { const e = I.shift(); if (!e?.isConnected) return; const l = clean(L[e.dataset.p].look); e.src = VIG[l.skin] ||= portrait(l); setTimeout(un, 12); }; un();
}
/* ---------- Choix du joueur ---------- */
function choisirProfil() {
  ecran(`<h2>Choisis ton nom</h2><p>C'est lui qui garde ta progression. Le skin se choisit juste après, et se change au salon.</p><div class="duo">${salle.profils.map((p, i) => `<button class="b" data-i="${i}">${esc(p.nom)}${p.la ? '<br><small>déjà là</small>' : ''}</button>`).join('')}</div><button class="b j" id="new">Quelqu'un d'autre</button>`, salle.profils.length > 8 ? 'h' : '');
  m.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => editeur(salle.profils[b.dataset.i]); }); $('#new').onclick = () => editeur({nom: '', look: hasard()});
}
/* ---------- Éditeur de personnage ---------- */
let v3 = null; const VIG = {};
function fermer3d() { if (!v3) return; v3.r.setAnimationLoop(null); dispose(v3.p); v3.r.dispose(); v3 = null; }
function editeur(p, dedans) {
  const e = {id: p.id, nom: p.nom, look: clean(p.look)}; ecran(`<canvas id="vue3d" aria-label="Ton personnage"></canvas><input id="nom" maxlength="12" placeholder="Ton prénom" aria-label="Prénom" value="${esc(e.nom)}"><div class="choix" id="ch"></div><div class="duo"><button class="b" id="has">Au hasard</button><button class="b r" id="ok">${dedans ? 'Enregistrer' : 'Je joue !'}</button></div>`, 'h');
  edit = true;
  const cv = $('#vue3d'), r = new T.WebGLRenderer({canvas: cv, antialias: true, alpha: true}), s = new T.Scene(), c = new T.PerspectiveCamera(26, 1, .1, 30); r.toneMapping = T.ACESFilmicToneMapping; r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(cv.clientWidth, cv.clientHeight, false); c.aspect = cv.clientWidth / cv.clientHeight; c.updateProjectionMatrix(); c.position.set(0, 1.85, 7.2); c.lookAt(0, 1.3, 0); lumieres(s);
  v3 = {r, p: null}; let rot = .3, glisse = null; const ck = new T.Clock();
  const maj = () => { if (v3.p) dispose(v3.p); v3.p = makePerso(e.look); s.add(v3.p); };
  cv.onpointerdown = ev => { glisse = ev.clientX; cv.setPointerCapture(ev.pointerId); }; cv.onpointermove = ev => { if (glisse != null) { rot += (ev.clientX - glisse) * .012; glisse = ev.clientX; } }; cv.onpointerup = () => { glisse = null; };
  r.setAnimationLoop(() => { if (!v3?.p) return; v3.p.rotation.y = rot; v3.p.userData.tick(ck.getElapsedTime()); r.render(s, c); });
  let file = 0; const paint = () => {
    if ($('#ch .skins')) { m.querySelectorAll('.skins button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === e.look.skin)); return; }
    $('#ch').innerHTML = `<div class="skins">${VITRINE.map(i => [SKINS[i], i]).map(([x, i]) => `<button data-v="${i}" aria-label="${esc(x.n)}" aria-pressed="${e.look.skin === i}"></button>`).join('')}</div>`;
    const moiF = ++file, L = [...m.querySelectorAll('.skins button')], un = () => { const b = L.shift(); if (!b || moiF !== file || !b.isConnected) return; const i = +b.dataset.v; VIG[i] ||= portrait({skin: i}); b.innerHTML = `<img alt="" src="${VIG[i]}">`; setTimeout(un, 12); }; un();
  };
  $('#ch').onclick = ev => { const b = ev.target.closest('[data-v]'); if (b) { e.look.skin = +b.dataset.v; maj(); paint(); } };
  $('#has').onclick = () => { e.look = hasard(); maj(); paint(); };
  $('#ok').onclick = () => { const nom = $('#nom').value.trim(); if (!nom) { $('#nom').focus(); return; } edit = false; veille(); moi = {id: e.id, nom, look: e.look, code}; send({t: 'hello', ...moi, loin}); if (dernier) jouer(dernier); else ecran('<h2>C\'est parti…</h2>'); };
  maj(); paint();
}
/* ---------- Écrans de jeu ---------- */
let taps = 0, fin = 0;
function jouer(d) {
  clearInterval(fin); const rep = v => { navigator.vibrate?.(25); send({t: 'in', n: d.n, v}); }, ch = d.sec ? `<div class="chrono"><i style="animation-duration:${d.sec}s"></i></div>` : '', tt = `${d.t2 ? `<h2>${esc(d.t2)}</h2>` : ''}${d.s ? `<p>${esc(d.s)}</p>` : ''}`;
  const rs = d.rs || d.role?.rs; if (rs && String(rs) !== String(rolesJeu)) { rolesJeu = rs; boutonAide(); } if (d.k === 'lobby' && rolesJeu) { rolesJeu = null; boutonAide(); } if (d.k !== 'wait' && d.k !== 'lobby') fermerAide();
  const large = v => { garde = v ? Date.now() + v : 0; }; if (d.vib) navigator.vibrate?.([60, 50, 60]);
  if (d.k === 'role' || d.role) { const r = d.role || {...d, n: d.n2}, dos = '<div class="dos"><b>?</b><span>Garde appuyé</span></div>', face = `<div class="face" style="--k:${r.c}">${r.po ? `<img class="ico" alt="" src="${r.po}">` : ico(r.i)}<h2>${esc(r.n)}</h2><p>${esc(r.d)}</p>${r.eq ? `<p><b>${esc(r.eq)}</b></p>` : ''}</div>`; ecran(`${d.role ? tt : '<h2>Ton rôle secret</h2>'}<div class="crole ${d.role ? 'pt' : ''}" id="cr">${dos}</div>${d.role ? '' : '<button class="b r" id="lu" disabled>C\'est vu</button>'}`); const e = $('#cr'), on = ev => { ev.preventDefault(); e.innerHTML = face; e.classList.add('vu'); }, off = () => { e.innerHTML = dos; e.classList.remove('vu'); const l = $('#lu'); if (l) l.disabled = false; }; e.onpointerdown = on; e.onpointerup = e.onpointerleave = e.onpointercancel = off; e.oncontextmenu = ev => ev.preventDefault(); if ($('#lu')) $('#lu').onclick = () => { rep(1); ecran('<h2>Garde le secret</h2><p>Attends les autres.</p>'); }; return; }
  if (d.k === 'wait') return ecran(tt);
  if (d.k === 'lobby') { ecran(`${tt}<button class="b j moi" id="skin"><img alt="" src="${portrait(moi.look)}">Changer de skin</button>${d.b.map(b => `<button class="b lob" style="--k:${b.k}" data-v="${esc(b.i)}">${esc(b.l)}</button>`).join('')}<div class="duo"><button class="b" id="pal">Palmarès</button><button class="b" id="tousr">Rôles du Loup-garou</button></div>`, d.b.length > 5 ? 'h' : ''); $('#pal').onclick = () => { attendPal = true; send({t: 'pal'}); }; $('#tousr').onclick = () => aide(Object.keys(ROLES), 'Tous les rôles'); m.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => { rep(b.dataset.v); b.classList.add('pris'); }; }); $('#skin').onclick = () => editeur(moi, true); return; }
  if (d.k === 'big') { ecran(`${tt}<button class="b gros ${d.c || 'r'}" id="g">${d.c === 'j' ? '<b>A</b>' : ''}${esc(d.l)}</button>${ch}`); large(d.c === 'j' ? 600 : 0); $('#g').onpointerdown = () => { rep(1); ecran(`<h2>${esc(d.ap || 'Envoyé !')}</h2>`); }; return; }
  if (d.k === 'tap') { taps = 0; ecran(`${tt}<button class="b gros" id="g">0</button>${ch}`); large(0); $('#g').onpointerdown = ev => { ev.preventDefault(); $('#g').textContent = ++taps; navigator.vibrate?.(8); }; fin = setTimeout(() => { rep(taps); ecran(`<h2>${taps} appuis !</h2>`); }, d.sec * 1000); return; }
  if (d.k === 'secret') { ecran(`${tt}<div class="boite"><h2 id="sec">••••</h2></div><button class="b j" id="voir">Garde appuyé pour voir</button><button class="b" id="lu">${esc(d.l || 'C\'est vu')}</button>`); const v = $('#voir'), on = () => { $('#sec').textContent = d.mot; }, off = () => { $('#sec').textContent = '••••'; }; v.onpointerdown = on; v.onpointerup = v.onpointerleave = v.onpointercancel = off; $('#lu').onclick = () => { rep(1); ecran(`<h2>Attends les autres</h2><p>Tu as oublié ? Garde appuyé.</p><div class="boite"><h2 id="sec">••••</h2></div><button class="b j" id="voir">Revoir mon mot</button>`); const w = $('#voir'); w.onpointerdown = on; w.onpointerup = w.onpointerleave = w.onpointercancel = off; }; return; }
  if (d.k === 'mot') { ecran(`${ch}<div class="boite"><p>${esc(d.s || '')}</p><h2>${esc(d.mot)}</h2></div><button class="b j" style="min-height:120px;font-size:32px" data-v="ok">Trouvé !</button>${d.pass ? '<button class="b" data-v="pass">Passer</button>' : ''}`); m.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => { m.querySelectorAll('button').forEach(x => { x.disabled = true; }); rep(b.dataset.v); }; }); return; }
  if (d.tuile) { ecran(`${tt}${ch}<div class="grl" style="--n:${d.b.length > 12 ? 3 : 2}">${d.b.map(b => `<button data-v="${esc(b.i)}">${esc(b.l)}</button>`).join('')}</div>`, 'h'); m.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => { rep(b.dataset.v); ecran('<h2>Envoyé !</h2><p>Regarde l\'écran.</p>'); }; }); return; }
  if (d.k === 'grille') {
    /* toutes les bonnes réponses : vert ou rouge tout de suite, une erreur bloque deux secondes */
    let n = 0, gel = 0; const tot = d.l.filter(x => x[1]).length; ecran(`<h2 class="pt">${esc(d.t2)}</h2>${ch}<div class="grl">${d.l.map(([t], i) => `<button data-i="${i}">${esc(t)}</button>`).join('')}</div>`, 'h'); const z = m.querySelector('.grl'); large(0);
    z.onpointerdown = e => { const b = e.target.closest('[data-i]'); if (!b || b.className || Date.now() < gel) return; if (d.l[b.dataset.i][1]) { b.className = 'oui'; n++; navigator.vibrate?.(15); send({t: 'live', n: d.n, v: n}); if (n === tot) { rep(n); ecran('<h2>Grille complète !</h2><p>Regarde les autres ramer.</p>'); } } else { b.className = 'non'; gel = Date.now() + 2000; navigator.vibrate?.([80, 40, 80]); z.classList.add('gel'); setTimeout(() => z.classList.remove('gel'), 2000); } }; fin = setTimeout(() => rep(n), d.sec * 1000); return;
  }
  if (d.k === 'rafale') {
    let n = 0, i = 0, gel = 0; const suiv = () => { const q = d.l[i % d.l.length]; $('#rq').textContent = q[0]; m.querySelectorAll('[data-r]').forEach((b, k) => { b.textContent = q[k + 1]; b.classList.remove('oui', 'non'); }); }; ecran(`<div class="boite"><b class="t" id="rn">0</b><h2 id="rq"></h2></div><button class="b k duel" style="--k:#d6336c" data-r="0"></button><button class="b k duel" style="--k:#1c7ed6" data-r="1"></button>${ch}`); suiv(); large(0);
    m.querySelectorAll('[data-r]').forEach(b => { b.onpointerdown = () => { if (Date.now() < gel) return; const ok = +b.dataset.r === d.l[i % d.l.length][3]; b.classList.add(ok ? 'oui' : 'non'); navigator.vibrate?.(ok ? 15 : [60, 40, 60]); if (ok) { $('#rn').textContent = ++n; send({t: 'live', n: d.n, v: n}); } gel = Date.now() + (ok ? 180 : 900); i++; setTimeout(() => $('#rq') && suiv(), ok ? 180 : 900); }; }); fin = setTimeout(() => { rep(n); ecran(`<h2>${n} bonnes réponses !</h2>`); }, d.sec * 1000); return;
  }
  if (d.k === 'num') { const f = v => (d.an ? String(v) : Number(v).toLocaleString('fr-FR')) + (d.u ? ' ' + d.u : ''), mi = Math.round((d.min + d.max) / 2 / d.pas) * d.pas; ecran(`${tt}<div class="boite"><h2 id="nv">${f(mi)}</h2></div><input type="range" id="nr" min="${d.min}" max="${d.max}" step="${d.pas}" value="${mi}" aria-label="Ta réponse"><div class="duo"><button class="b" id="nm">−</button><button class="b" id="np">+</button></div><button class="b r" id="nok">Valider</button>${ch}`); const r = $('#nr'), maj = () => { $('#nv').textContent = f(+r.value); }; r.oninput = maj; $('#nm').onclick = () => { r.stepDown(); maj(); }; $('#np').onclick = () => { r.stepUp(); maj(); }; $('#nok').onclick = () => { rep(r.value); ecran(`<h2>${f(+r.value)}</h2><p>C'est noté.</p>`); }; return; }
  if (d.k === 'ordre') { let o = []; ecran(`${tt}<p>Touche-les dans l'ordre.</p>${d.l.map(([i, l]) => `<button class="b s4" data-o="${i}"><em></em>${esc(l)}</button>`).join('')}<div class="duo"><button class="b" id="oe">Effacer</button><button class="b r" id="ook" disabled>Valider</button></div>${ch}`, 'h'); const maj = () => { m.querySelectorAll('[data-o]').forEach(b => { const k = o.indexOf(b.dataset.o); b.querySelector('em').textContent = k < 0 ? '' : k + 1; b.classList.toggle('mis', k >= 0); }); $('#ook').disabled = o.length < d.l.length; }; m.querySelectorAll('[data-o]').forEach(b => { b.onclick = () => { if (o.includes(b.dataset.o)) o = o.filter(x => x !== b.dataset.o); else o.push(b.dataset.o); maj(); }; }); $('#oe').onclick = () => { o = []; maj(); }; $('#ook').onclick = () => { rep(o.join(',')); ecran('<h2>Ordre envoyé</h2><p>Regarde l\'écran.</p>'); }; return; }
  // boutons
  const K = ['#d6336c', '#1c7ed6', '#c77700', '#2b8a3e', '#6741d9', '#0b7285', '#a61e4d', '#495057'];
  ecran(`${tt}${d.b.map((b, i) => `<button class="b k" style="--k:${b.k || K[i % 8]}" data-v="${esc(b.i)}">${b.ic ? ico(b.ic) : ''}<span>${esc(b.l)}</span></button>`).join('')}${ch}`, d.b.length > 5 ? 'h' : ''); if (d.enc) m.querySelector('h2').style.color = d.enc;
  m.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => { rep(b.dataset.v); ecran(`<h2>${esc(d.ap || 'Réponse envoyée')}</h2><p>Regarde l'écran.</p>`); }; });
}
if (code.length === 4) connecter(); else demanderCode();
