import { LignePanier } from './panier.model';
import { Millimes } from './produit.model';

export type StatutCommande =
  | 'PANIER'
  | 'A_CONFIRMER'
  | 'VALIDEE'
  | 'PAYEE'
  | 'REFUSEE'
  | 'EXPIREE'
  | 'ANNULEE'
  | 'EN_PREPARATION'
  | 'EXPEDIEE'
  | 'LIVREE'
  | 'RETOURNEE';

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
  /** Qui a fait le changement (« Atelier · Hassen Mechergui », « Livreur · Karim »…), absent pour le client. */
  readonly par?: string;
}

/** Appel de confirmation d'une commande payée à la livraison (comme chez Darna : 3 « injoignable » = annulation). */
export type ResultatAppel = 'confirme' | 'injoignable' | 'annule';

export interface AppelConfirmation {
  readonly resultat: ResultatAppel;
  readonly le: number;
  readonly par: string;
}

/** Passage du livreur chez le client. Le montant encaissé est celui qu'il déclare. */
export type ResultatPassage = 'livre' | 'absent' | 'refus';

export interface PassageLivreur {
  readonly resultat: ResultatPassage;
  readonly le: number;
  readonly livreurId: string;
  readonly montantAttendu: Millimes;
  readonly montantEncaisse: Millimes;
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
  /** Compte client qui a passé la commande. */
  readonly clientId: string | null;
  /** Livreur à qui l'atelier a confié le colis. */
  readonly livreurId: string | null;
  readonly appels: readonly AppelConfirmation[];
  readonly passages: readonly PassageLivreur[];
}

export const LIBELLES_STATUT: Record<StatutCommande, string> = {
  PANIER: 'Panier',
  A_CONFIRMER: 'À confirmer',
  VALIDEE: 'Validée',
  PAYEE: 'Payée',
  REFUSEE: 'Refusée',
  EXPIREE: 'Expirée',
  ANNULEE: 'Annulée',
  EN_PREPARATION: 'En préparation',
  EXPEDIEE: 'Expédiée',
  LIVREE: 'Livrée',
  RETOURNEE: 'Retournée',
};

export const PHRASES_STATUT: Record<StatutCommande, string> = {
  PANIER: 'Articles dans le panier.',
  A_CONFIRMER: 'Commande reçue. Nous vous appelons pour confirmer.',
  VALIDEE: 'Commande validée, articles réservés. En attente du paiement.',
  PAYEE: 'Paiement reçu. Commande transmise à l’atelier.',
  REFUSEE: 'Paiement refusé. Vous pouvez réessayer.',
  EXPIREE: 'Délai de paiement dépassé. Articles remis en stock.',
  ANNULEE: 'Commande annulée. Articles remis en stock.',
  EN_PREPARATION: 'Votre paire est préparée et contrôlée à l’atelier.',
  EXPEDIEE: 'Confiée au livreur. Il vous appelle avant de passer.',
  LIVREE: 'Livrée. Bonne route avec votre paire.',
  RETOURNEE: 'Colis revenu à l’atelier. Articles remis en stock.',
};

export const LIBELLES_APPEL: Record<ResultatAppel, string> = {
  confirme: 'Confirmée par téléphone',
  injoignable: 'Client injoignable',
  annule: 'Annulée par le client',
};

export const LIBELLES_PASSAGE: Record<ResultatPassage, string> = {
  livre: 'Livré',
  absent: 'Client absent',
  refus: 'Refus du colis',
};
