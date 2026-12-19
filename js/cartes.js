/* Les sept cartes, construites à la demande */
import {U} from './decor.js?v=11';
import {habiller} from './vie.js?v=11';
import {ile} from './c_ile.js?v=11';
import {paris, besancon} from './c_villes.js?v=11';
import {manoir} from './c_manoir.js?v=11';
import {montagne, chine} from './c_monde.js?v=11';
import {wicked} from './c_wicked.js?v=11';
const CONSTR = {ile, paris, besancon, manoir, montagne, chine, wicked};
/* Rangées par carte, construites une seule fois */
const FAITES = {};
export function creerCarte(k) { if (!CONSTR[k]) k = 'ile'; return FAITES[k] ||= habiller(CONSTR[k]()); }
export const activer = W => { U.uH.value = W.ht; };
