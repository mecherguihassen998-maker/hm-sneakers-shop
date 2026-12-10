import { LignePanier } from './panier.model';
import { Millimes } from './produit.model';

export type StatutCommande =
  | 'PANIER'
  | 'A_CONFIRMER'
  | 'VALIDEE'
  | 'PAYEE'
  | 'REFUSEE'
  | 'EXPIREE'
  | 'ANNULEE';

export type ModePaiement = 'livraison' | 'carte';

export interface AdresseLivraison {
  readonly nomComplet: string;
  readonly adresse: string;
  readonly ville: string;
  readonly telephone: string;
}

/** Ce que l'on garde d'un paiement par carte : jamais le numéro, seulement le résultat. */
export interface TracePaiement {
  readonly derniersChiffres: string;
  readonly resultat: 'acceptee' | 'refusee';
  readonly le: number;
}

export interface EtapeHistorique {
  readonly statut: StatutCommande;
  readonly le: number;
}

export interface Commande {
  readonly id: string;
  readonly numero: string;
  readonly creeLe: number;
  readonly statut: StatutCommande;
  readonly lignes: readonly LignePanier[];
  readonly adresse: AdresseLivraison;
  readonly sousTotal: Millimes;
  readonly livraison: Millimes;
  readonly total: Millimes;
  readonly modePaiement: ModePaiement | null;
  readonly tentatives: readonly TracePaiement[];
  readonly expireLe: number | null;
  readonly historique: readonly EtapeHistorique[];
}

export const LIBELLES_STATUT: Record<StatutCommande, string> = {
  PANIER: 'Panier',
  A_CONFIRMER: 'À confirmer',
  VALIDEE: 'Validée',
  PAYEE: 'Payée',
  REFUSEE: 'Refusée',
  EXPIREE: 'Expirée',
  ANNULEE: 'Annulée',
};

export const PHRASES_STATUT: Record<StatutCommande, string> = {
  PANIER: 'Articles dans le panier.',
  A_CONFIRMER: 'Commande reçue. Nous vous appelons pour confirmer.',
  VALIDEE: 'Commande validée, articles réservés. En attente du paiement.',
  PAYEE: 'Paiement reçu. Votre paire est préparée à l’atelier.',
  REFUSEE: 'Paiement refusé. Vous pouvez réessayer.',
  EXPIREE: 'Délai de paiement dépassé. Articles remis en stock.',
  ANNULEE: 'Commande annulée. Articles remis en stock.',
};
