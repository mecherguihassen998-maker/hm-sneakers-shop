import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CompteService } from '../../core/compte.service';
import { ProduitService } from '../../core/produit.service';
import { Produit, estUneSneaker } from '../../models/produit.model';
import { TndPipe } from '../pipes/tnd.pipe';
import { EtiquetteStockComponent } from './etiquette-stock.component';

/**
 * Carte produit du catalogue. Input : le produit. Output : « ajouter », émis pour les
 * articles sans pointure ; une sneaker envoie vers sa fiche pour choisir la pointure.
 */
@Component({
  selector: 'app-carte-produit',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TndPipe, EtiquetteStockComponent],
  templateUrl: './carte-produit.component.html',
  styleUrl: './carte-produit.component.scss',
})
export class CarteProduitComponent {
  private readonly produits = inject(ProduitService);
  protected readonly peutAcheter = inject(CompteService).peutAcheter;
  readonly produit = input.required<Produit>();
  readonly prioritaire = input(false);
  readonly ajouter = output<Produit>();

  protected readonly epuise = computed(
    () => (this.produits.stockParProduit()[this.produit().id] ?? 0) === 0,
  );
  protected readonly sneaker = computed(() => estUneSneaker(this.produit()));
}
