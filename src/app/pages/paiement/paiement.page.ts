import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommandeService, PLAFOND_PAIEMENT_LIVRAISON } from '../../core/commande.service';
import { NotificationService } from '../../core/notification.service';
import { PanierService } from '../../core/panier.service';
import { StockInsuffisantError } from '../../core/produit.service';
import { ModePaiement } from '../../models/commande.model';
import { EtapesCommandeComponent } from '../../shared/components/etapes-commande.component';
import { RecapPanierComponent } from '../../shared/components/recap-panier.component';
import { TndPipe } from '../../shared/pipes/tnd.pipe';

/** Choix du mode de paiement. La commande n'est créée (et le stock réservé) qu'ici. */
@Component({
  selector: 'app-paiement',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TndPipe, EtapesCommandeComponent, RecapPanierComponent],
  templateUrl: './paiement.page.html',
  styleUrl: './paiement.page.scss',
})
export class PaiementPage {
  protected readonly panier = inject(PanierService);
  protected readonly commandes = inject(CommandeService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly plafond = PLAFOND_PAIEMENT_LIVRAISON;
  protected readonly livraisonPossible = this.commandes.paiementLivraisonPossible;
  protected readonly mode = signal<ModePaiement>(this.livraisonPossible() ? 'livraison' : 'carte');
  protected readonly envoiEnCours = signal(false);
  protected readonly adresse = computed(() => this.commandes.adresse()!);

  protected valider(): void {
    if (this.envoiEnCours()) return;
    this.envoiEnCours.set(true);
    try {
      const commande = this.commandes.creerDepuisLePanier(this.mode());
      const route = commande.statut === 'VALIDEE' ? ['/passerelle', commande.id] : ['/confirmation', commande.id];
      void this.router.navigate(route);
    } catch (erreur) {
      this.envoiEnCours.set(false);
      const message =
        erreur instanceof StockInsuffisantError
          ? 'Un article vient d’être épuisé. Vérifiez votre panier.'
          : 'La commande n’a pas pu être créée. Réessayez.';
      this.notifications.afficher({ titre: message, lien: { libelle: 'Voir le panier', route: '/panier' } });
    }
  }
}
