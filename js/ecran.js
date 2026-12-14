/* La porte d'entrée à distance : le code, puis le choix « téléphone » ou « tout ici ». Le jeu et la manette sont deux cadres côte à côte. */
const $ = s => document.querySelector(s), z = $('#etape'), jeu = $('#jeu'); let code = location.hash.slice(1).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4), vue = null, pad = null, pret = false, dedans = false;
function demander(msg = '') {
  z.innerHTML = `<h2>Rejoindre une partie</h2><p>Le code est affiché sur l'écran de ton pote.</p><form><input id="k" maxlength="4" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-label="Code de la partie" placeholder="CODE"><button class="b r">Rejoindre</button></form><p class="al" role="alert">${msg}</p><a href="./">Lancer ma propre partie</a>`;
  $('#k').value = code; $('#k').focus(); z.querySelector('form').onsubmit = e => { e.preventDefault(); code = $('#k').value.toUpperCase().replace(/[^A-Z]/g, ''); if (code.length !== 4) return; history.replaceState(null, '', '#' + code); ouvrir(); };
}
function ouvrir() {
  pret = false; vue?.remove(); vue = document.createElement('iframe'); vue.id = 'vue'; vue.title = 'La partie'; vue.allow = 'autoplay; fullscreen; screen-wake-lock'; vue.src = 'vue.html#' + code; jeu.prepend(vue);
  z.innerHTML = `<h2>Connexion à ${code}…</h2><p id="info" role="status">On cherche l'écran de ton pote.</p><button class="b s" id="ret">Changer de code</button>`; $('#ret').onclick = () => { vue.remove(); vue = null; demander(); };
}
const tactile = matchMedia('(pointer:coarse)').matches;
function choisir() {
  z.innerHTML = `<h2>Comment tu joues ?</h2><button class="b choixl" id="m1"><svg viewBox="0 0 64 48" aria-hidden="true"><rect x="2" y="5" width="42" height="31" rx="5" fill="#0b2a38"/><rect x="6" y="9" width="34" height="23" rx="2" fill="#4fc3d9"/><rect x="43" y="15" width="18" height="30" rx="4" fill="#0b2a38"/><rect x="46" y="19" width="12" height="21" rx="1.500" fill="#ffc83d"/></svg><b>Écran ici, téléphone en manette</b><span>Cet écran montre le jeu. Tu scannes le QR code avec ton téléphone.</span></button><button class="b choixl" id="m2"><svg viewBox="0 0 64 48" aria-hidden="true"><rect x="5" y="4" width="54" height="40" rx="6" fill="#0b2a38"/><rect x="9" y="8" width="31" height="32" rx="2" fill="#4fc3d9"/><rect x="42" y="8" width="13" height="32" rx="2" fill="#ffc83d"/></svg><b>Tout sur cet écran</b><span>Le jeu et tes boutons, côte à côte. Pas besoin de téléphone.</span></button>`;
  const go = d => { vue.contentWindow.debloquer?.(); dedans = true; document.body.classList.add('dedans'); duo(d); vue.focus(); };
  $('#m1').onclick = () => go(false); $('#m2').onclick = () => go(true); $(tactile ? '#m2' : '#m1').focus({preventScroll: true});
}
function duo(v) {
  if (v && !pad) { pad = document.createElement('iframe'); pad.id = 'pad'; pad.title = 'Ta manette'; pad.allow = 'screen-wake-lock'; pad.src = 'manette.html?loin&duo#' + code; jeu.append(pad); }
  document.body.classList.toggle('duo', v); vue.contentWindow.modeDuo?.(v);
}
addEventListener('message', e => {
  if (e.origin !== location.origin || e.source !== vue?.contentWindow || !e.data?.lp) return; const d = e.data; if ('duo' in d) return duo(d.duo); if (dedans) return;
  if (d.etat === 'ok') { if (!pret) { pret = true; choisir(); } return; }
  if (d.etat === 'absent') { vue.remove(); vue = null; return demander(`Aucune partie avec le code ${code}. Vérifie-le, et que l'écran de ton pote est bien ouvert.`); }
  const i = $('#info'); if (i) i.textContent = d.etat === 'bloque' ? 'La partie existe, mais ton réseau ou celui de ton pote bloque la connexion directe. Mettez-vous tous les deux en wifi (pas en 4G ni sur un wifi d\'entreprise), puis réessaie. On continue d\'essayer…' : 'Pas de réseau pour l\'instant. On réessaie…';
});
if (code.length === 4) ouvrir(); else demander();
