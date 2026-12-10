import { Millimes, Taille } from './produit.model';

export interface LignePanier {
  /** produitId, ou produitId-taille pour une sneaker : deux tailles = deux lignes. */
  readonly cle: string;
  readonly produitId: string;
  readonly taille: Taille | null;
  readonly quantite: number;
  readonly prixUnitaire: Millimes;
  readonly nom: string;
  readonly image: string;
}

export const FRAIS_LIVRAISON: Millimes = 7_000;
export const SEUIL_LIVRAISON_OFFERTE: Millimes = 400_000;

export function cleDeLigne(produitId: string, taille: Taille | null): string {
  return taille === null ? produitId : `${produitId}-${taille}`;
}
