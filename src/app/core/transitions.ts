import { LIBELLES_STATUT, StatutCommande } from '../models/commande.model';

/**
 * LA table des transitions : la seule source de vérité du cycle de vie d'une commande.
 * Tout changement de statut qui n'est pas écrit ici est refusé.
 *
 *   PANIER         → A_CONFIRMER (paiement à la livraison) | VALIDEE (carte)
 *   VALIDEE        → PAYEE | REFUSEE | EXPIREE
 *   REFUSEE        → VALIDEE (nouvel essai) | EXPIREE (le délai court toujours)
 *   A_CONFIRMER    → EN_PREPARATION (appel confirmé par l'atelier) | ANNULEE
 *   PAYEE          → EN_PREPARATION (atelier) | ANNULEE
 *   EN_PREPARATION → EXPEDIEE (confiée à un livreur) | ANNULEE
 *   EXPEDIEE       → LIVREE (livreur : livré, encaissé) | RETOURNEE (refus, 3 absences)
 *   EXPIREE, ANNULEE, LIVREE, RETOURNEE : états finaux.
 */
export const TRANSITIONS: Readonly<Record<StatutCommande, readonly StatutCommande[]>> = {
  PANIER: ['A_CONFIRMER', 'VALIDEE'],
  VALIDEE: ['PAYEE', 'REFUSEE', 'EXPIREE'],
  REFUSEE: ['VALIDEE', 'EXPIREE'],
  A_CONFIRMER: ['EN_PREPARATION', 'ANNULEE'],
  PAYEE: ['EN_PREPARATION', 'ANNULEE'],
  EN_PREPARATION: ['EXPEDIEE', 'ANNULEE'],
  EXPEDIEE: ['LIVREE', 'RETOURNEE'],
  EXPIREE: [],
  ANNULEE: [],
  LIVREE: [],
  RETOURNEE: [],
};

/**
 * Statuts où les articles sont sortis du stock disponible (réservés, puis partis chez le client).
 * Quitter cette liste (annulation, expiration, retour du colis) les remet en stock.
 */
export const STATUTS_RESERVANT_LE_STOCK: readonly StatutCommande[] = [
  'A_CONFIRMER',
  'VALIDEE',
  'REFUSEE',
  'PAYEE',
  'EN_PREPARATION',
  'EXPEDIEE',
  'LIVREE',
];

export class TransitionInterditeError extends Error {
  constructor(readonly depuis: StatutCommande, readonly vers: StatutCommande) {
    super(`Cette action n’est pas possible pour une commande « ${LIBELLES_STATUT[depuis]} ».`);
  }
}

export function transitionAutorisee(depuis: StatutCommande, vers: StatutCommande): boolean {
  return TRANSITIONS[depuis].includes(vers);
}

export function verifierTransition(depuis: StatutCommande, vers: StatutCommande): void {
  if (!transitionAutorisee(depuis, vers)) throw new TransitionInterditeError(depuis, vers);
}

export function libereLeStock(depuis: StatutCommande, vers: StatutCommande): boolean {
  return STATUTS_RESERVANT_LE_STOCK.includes(depuis) && !STATUTS_RESERVANT_LE_STOCK.includes(vers);
}
