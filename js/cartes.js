/* Les six cartes, construites à la demande */
import {U} from './decor.js?v=5';
import {habiller} from './vie.js?v=5';
import {ile} from './c_ile.js?v=5';
import {paris, besancon} from './c_villes.js?v=5';
import {manoir} from './c_manoir.js?v=5';
import {montagne, chine} from './c_monde.js?v=5';
const CONSTR = {ile, paris, besancon, manoir, montagne, chine};
/* Rangées par carte, construites une seule fois */
const FAITES = {};
export function creerCarte(k) { if (!CONSTR[k]) k = 'ile'; return FAITES[k] ||= habiller(CONSTR[k]()); }
export const activer = W => { U.uH.value = W.ht; };
