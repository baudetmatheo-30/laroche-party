/* Les six cartes, construites à la demande */
import {U} from './decor.js?v=8';
import {habiller} from './vie.js?v=8';
import {ile} from './c_ile.js?v=8';
import {paris, besancon} from './c_villes.js?v=8';
import {manoir} from './c_manoir.js?v=8';
import {montagne, chine} from './c_monde.js?v=8';
const CONSTR = {ile, paris, besancon, manoir, montagne, chine};
/* Rangées par carte, construites une seule fois */
const FAITES = {};
export function creerCarte(k) { if (!CONSTR[k]) k = 'ile'; return FAITES[k] ||= habiller(CONSTR[k]()); }
export const activer = W => { U.uH.value = W.ht; };
