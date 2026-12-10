import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { CATEGORIES, PRODUITS } from '../data/produits.data';
import { CategorieId, Produit } from '../models/produit.model';
import { StockageService } from './stockage.service';

export type TriCatalogue = 'nouveautes' | 'prix-croissant' | 'prix-decroissant';

export interface FiltresCatalogue {
  readonly recherche: string;
  readonly categorie: CategorieId | 'tout';
  readonly tri: TriCatalogue;
}

export interface QuantiteParProduit {
  readonly produitId: string;
  readonly quantite: number;
}

export class StockInsuffisantError extends Error {
  constructor(readonly produitId: string, readonly disponible: number, readonly demande: number) {
    super(`Stock insuffisant pour « ${produitId} » : ${disponible} disponible(s), ${demande} demandé(s).`);
  }
}

@Injectable({ providedIn: 'root' })
export class ProduitService {
  private readonly stockage = inject(StockageService);

  readonly produits: readonly Produit[] = PRODUITS;
  readonly categories = CATEGORIES;
  readonly produitsEnAvant = this.produits.filter((produit) => produit.enAvant);

  private readonly stock = signal<Record<string, number>>(this.chargerStock());

  /** Exposé en lecture seule : seul ce service modifie le stock. */
  readonly stockParProduit = this.stock.asReadonly();

  constructor() {
    effect(() => this.stockage.ecrire('stock', this.stock()));
  }

  trouver(id: string): Produit | undefined {
    return this.produits.find((produit) => produit.id === id);
  }

  stockDe(produitId: string): number {
    return this.stock()[produitId] ?? 0;
  }

  estEpuise(produitId: string): boolean {
    return this.stockDe(produitId) === 0;
  }

  filtrer(filtres: FiltresCatalogue): Produit[] {
    const recherche = normaliser(filtres.recherche.trim());
    const resultats = this.produits.filter(
      (produit) =>
        (filtres.categorie === 'tout' || produit.categorie === filtres.categorie) &&
        (recherche === '' || correspond(produit, recherche)),
    );
    return trier(resultats, filtres.tri);
  }

  /** Réserve le stock à la validation d'une commande ; tout ou rien. */
  reserver(quantites: readonly QuantiteParProduit[]): void {
    const totaux = additionnerParProduit(quantites);
    for (const [produitId, demande] of totaux) {
      const disponible = this.stockDe(produitId);
      if (demande > disponible) throw new StockInsuffisantError(produitId, disponible, demande);
    }
    this.stock.update((stock) => appliquer(stock, totaux, -1));
  }

  /** Remet en stock à l'expiration ou à l'annulation. */
  liberer(quantites: readonly QuantiteParProduit[]): void {
    this.stock.update((stock) => appliquer(stock, additionnerParProduit(quantites), +1));
  }

  private chargerStock(): Record<string, number> {
    const initial = Object.fromEntries(this.produits.map((p) => [p.id, p.stockInitial]));
    return { ...initial, ...this.stockage.lire<Record<string, number>>('stock', {}) };
  }
}

function normaliser(texte: string): string {
  return texte.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

function correspond(produit: Produit, recherche: string): boolean {
  const texte = normaliser(`${produit.nom} ${produit.accroche}`);
  return texte.includes(recherche);
}

function trier(produits: Produit[], tri: TriCatalogue): Produit[] {
  const copie = [...produits];
  if (tri === 'prix-croissant') return copie.sort((a, b) => a.prix - b.prix);
  if (tri === 'prix-decroissant') return copie.sort((a, b) => b.prix - a.prix);
  return copie.sort((a, b) => a.ordre - b.ordre);
}

function additionnerParProduit(quantites: readonly QuantiteParProduit[]): Map<string, number> {
  const totaux = new Map<string, number>();
  for (const { produitId, quantite } of quantites) {
    totaux.set(produitId, (totaux.get(produitId) ?? 0) + quantite);
  }
  return totaux;
}

function appliquer(stock: Record<string, number>, totaux: Map<string, number>, sens: 1 | -1) {
  const suivant = { ...stock };
  for (const [produitId, quantite] of totaux) {
    suivant[produitId] = Math.max(0, (suivant[produitId] ?? 0) + sens * quantite);
  }
  return suivant;
}
