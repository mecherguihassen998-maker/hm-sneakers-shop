import { Injectable, computed, effect, inject, signal } from '@angular/core';
import {
  FRAIS_LIVRAISON,
  LignePanier,
  SEUIL_LIVRAISON_OFFERTE,
  cleDeLigne,
} from '../models/panier.model';
import { Millimes, Produit, Taille } from '../models/produit.model';
import { CompteService } from './compte.service';
import { ProduitService } from './produit.service';
import { StockageService } from './stockage.service';

export interface ResultatAjout {
  readonly quantiteAjoutee: number;
  readonly limiteeParLeStock: boolean;
}

export const MESSAGE_ACHAT_RESERVE = 'Les comptes atelier et livreur ne passent pas de commande.';

/**
 * Le panier est un signal : le compteur du header, les totaux et le tiroir
 * se recalculent seuls (computed) dès qu'une ligne change.
 */
@Injectable({ providedIn: 'root' })
export class PanierService {
  private readonly produits = inject(ProduitService);
  private readonly stockage = inject(StockageService);
  private readonly comptes = inject(CompteService);

  private readonly lignesSignal = signal<readonly LignePanier[]>(
    this.stockage.lire<LignePanier[]>('panier', []),
  );

  readonly lignes = this.lignesSignal.asReadonly();
  readonly estVide = computed(() => this.lignesSignal().length === 0);
  readonly nombreArticles = computed(() =>
    this.lignesSignal().reduce((total, ligne) => total + ligne.quantite, 0),
  );
  readonly sousTotal = computed<Millimes>(() =>
    this.lignesSignal().reduce((total, ligne) => total + ligne.prixUnitaire * ligne.quantite, 0),
  );
  readonly livraisonOfferte = computed(() => this.sousTotal() >= SEUIL_LIVRAISON_OFFERTE);
  readonly fraisLivraison = computed<Millimes>(() =>
    this.estVide() || this.livraisonOfferte() ? 0 : FRAIS_LIVRAISON,
  );
  readonly total = computed<Millimes>(() => this.sousTotal() + this.fraisLivraison());
  readonly resteAvantLivraisonOfferte = computed<Millimes>(() =>
    Math.max(0, SEUIL_LIVRAISON_OFFERTE - this.sousTotal()),
  );

  constructor() {
    effect(() => this.stockage.ecrire('panier', this.lignesSignal()));
    // Un compte atelier ou livreur qui se connecte ne garde pas le panier d'un visiteur.
    effect(() => {
      if (!this.comptes.peutAcheter()) this.lignesSignal.set([]);
    });
  }

  ajouter(produit: Produit, taille: Taille | null, quantite: number): ResultatAjout {
    if (!this.comptes.peutAcheter()) throw new Error(MESSAGE_ACHAT_RESERVE);
    const cle = cleDeLigne(produit.id, taille);
    const dejaDansLePanier = this.quantiteDuProduit(produit.id);
    const possible = Math.max(0, this.produits.stockDe(produit.id) - dejaDansLePanier);
    const quantiteAjoutee = Math.min(quantite, possible);
    if (quantiteAjoutee > 0) this.augmenterLigne(produit, taille, cle, quantiteAjoutee);
    return { quantiteAjoutee, limiteeParLeStock: quantiteAjoutee < quantite };
  }

  /** Change la quantité d'une ligne, sans jamais dépasser le stock du produit. */
  changerQuantite(cle: string, quantite: number): void {
    const ligne = this.lignesSignal().find((l) => l.cle === cle);
    if (!ligne) return;
    if (quantite <= 0) {
      this.retirer(cle);
      return;
    }
    const autresLignes = this.quantiteDuProduit(ligne.produitId) - ligne.quantite;
    const maximum = Math.max(1, this.produits.stockDe(ligne.produitId) - autresLignes);
    this.remplacerLigne({ ...ligne, quantite: Math.min(quantite, maximum) });
  }

  maximumPourLigne(cle: string): number {
    const ligne = this.lignesSignal().find((l) => l.cle === cle);
    if (!ligne) return 0;
    const autresLignes = this.quantiteDuProduit(ligne.produitId) - ligne.quantite;
    return Math.max(0, this.produits.stockDe(ligne.produitId) - autresLignes);
  }

  retirer(cle: string): LignePanier | undefined {
    const ligne = this.lignesSignal().find((l) => l.cle === cle);
    this.lignesSignal.update((lignes) => lignes.filter((l) => l.cle !== cle));
    return ligne;
  }

  restaurer(ligne: LignePanier): void {
    this.lignesSignal.update((lignes) => [...lignes, ligne]);
  }

  vider(): void {
    this.lignesSignal.set([]);
  }

  quantiteDuProduit(produitId: string): number {
    return this.lignesSignal()
      .filter((ligne) => ligne.produitId === produitId)
      .reduce((total, ligne) => total + ligne.quantite, 0);
  }

  private augmenterLigne(produit: Produit, taille: Taille | null, cle: string, quantite: number) {
    const existante = this.lignesSignal().find((l) => l.cle === cle);
    if (existante) {
      this.remplacerLigne({ ...existante, quantite: existante.quantite + quantite });
      return;
    }
    const nouvelle: LignePanier = {
      cle,
      produitId: produit.id,
      taille,
      quantite,
      prixUnitaire: produit.prix,
      nom: produit.nom,
      image: produit.image,
    };
    this.lignesSignal.update((lignes) => [...lignes, nouvelle]);
  }

  private remplacerLigne(ligne: LignePanier): void {
    this.lignesSignal.update((lignes) => lignes.map((l) => (l.cle === ligne.cle ? ligne : l)));
  }
}
