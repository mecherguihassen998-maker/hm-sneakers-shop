import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NotificationService } from '../../core/notification.service';
import { PanierService } from '../../core/panier.service';
import { ProduitService } from '../../core/produit.service';
import { LignePanier } from '../../models/panier.model';
import { EtapesCommandeComponent } from '../../shared/components/etapes-commande.component';
import { RecapPanierComponent } from '../../shared/components/recap-panier.component';
import { SelecteurQuantiteComponent } from '../../shared/components/selecteur-quantite.component';
import { TndPipe } from '../../shared/pipes/tnd.pipe';

@Component({
  selector: 'app-panier',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TndPipe, SelecteurQuantiteComponent, RecapPanierComponent, EtapesCommandeComponent],
  templateUrl: './panier.page.html',
  styleUrl: './panier.page.scss',
})
export class PanierPage {
  protected readonly panier = inject(PanierService);
  private readonly produits = inject(ProduitService);
  private readonly notifications = inject(NotificationService);

  protected accroche(ligne: LignePanier): string {
    return this.produits.trouver(ligne.produitId)?.accroche ?? '';
  }

  protected changerQuantite(ligne: LignePanier, quantite: number): void {
    const maximum = this.panier.maximumPourLigne(ligne.cle);
    if (quantite > maximum) {
      this.notifications.afficher({
        titre: `Stock ajusté : il ne reste que ${maximum} ${ligne.taille ? 'paires' : 'pièces'} de ce modèle.`,
      });
    }
    this.panier.changerQuantite(ligne.cle, quantite);
  }

  protected retirer(ligne: LignePanier): void {
    const retiree = this.panier.retirer(ligne.cle);
    if (!retiree) return;
    this.notifications.afficher({
      titre: 'Article retiré.',
      action: { libelle: 'Annuler', executer: () => this.panier.restaurer(retiree) },
    });
  }
}
