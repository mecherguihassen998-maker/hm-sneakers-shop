/** Montants en millimes (1 DT = 1000 millimes) : pas d'erreurs d'arrondi sur les totaux. */
export type Millimes = number;

export type CategorieId = 'basses' | 'montantes' | 'runners' | 'vetements' | 'entretien';

export interface Categorie {
  readonly id: CategorieId;
  readonly libelle: string;
  readonly banniere: string;
}

export interface LigneMatiere {
  readonly libelle: string;
  readonly valeur: string;
}

/** Repère dessiné sur la photo : position en % de l'image, côté où part la légende. */
export interface Repere {
  readonly libelle: string;
  readonly x: number;
  readonly y: number;
  readonly cote: 'gauche' | 'droite';
}

export interface Produit {
  readonly id: string;
  readonly nom: string;
  readonly categorie: CategorieId;
  readonly accroche: string;
  readonly description: string;
  readonly prix: Millimes;
  readonly stockInitial: number;
  readonly serie: number | null;
  readonly matieres: readonly LigneMatiere[];
  readonly image: string;
  readonly imageDetail: string | null;
  readonly reperes: readonly Repere[];
  readonly enAvant: boolean;
  readonly ordre: number;
}

export const TAILLES_SNEAKERS = [39, 40, 41, 42, 43, 44, 45] as const;
export type Taille = (typeof TAILLES_SNEAKERS)[number];

export const PAIRES_PAR_SERIE = 120;

export function estUneSneaker(produit: Produit): boolean {
  return produit.serie !== null;
}
