import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { ProduitService } from '../../core/produit.service';
import { Produit, estUneSneaker } from '../../models/produit.model';

export const SEUIL_STOCK_FAIBLE = 3;

/** « Épuisé », « Plus que 2 paires » ou « En stock » (ce dernier seulement si demandé). */
@Component({
  selector: 'app-etiquette-stock',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (libelle(); as texte) {
      <span class="badge" [class.badge--error]="epuise()" [class.badge--warning]="!epuise() && faible()"
        [class.badge--success]="!epuise() && !faible()">{{ texte }}</span>
    }
  `,
})
export class EtiquetteStockComponent {
  private readonly produits = inject(ProduitService);
  readonly produit = input.required<Produit>();
  readonly afficherEnStock = input(false);

  private readonly stock = computed(() => this.produits.stockParProduit()[this.produit().id] ?? 0);
  protected readonly epuise = computed(() => this.stock() === 0);
  protected readonly faible = computed(() => this.stock() <= SEUIL_STOCK_FAIBLE);
  protected readonly libelle = computed(() => {
    const stock = this.stock();
    if (stock === 0) return 'Épuisé';
    if (stock <= SEUIL_STOCK_FAIBLE) return `Plus que ${stock} ${unite(this.produit(), stock)}`;
    return this.afficherEnStock() ? 'En stock' : null;
  });
}

function unite(produit: Produit, quantite: number): string {
  if (estUneSneaker(produit)) return quantite > 1 ? 'paires' : 'paire';
  return quantite > 1 ? 'pièces' : 'pièce';
}
