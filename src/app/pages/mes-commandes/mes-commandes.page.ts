import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommandeService } from '../../core/commande.service';
import { NotificationService } from '../../core/notification.service';
import { TransitionInterditeError } from '../../core/transitions';
import { Commande, LIBELLES_STATUT, StatutCommande } from '../../models/commande.model';
import { TimelineCommandeComponent } from '../../shared/components/timeline-commande.component';
import { TndPipe } from '../../shared/pipes/tnd.pipe';

const TON_DU_STATUT: Record<StatutCommande, string> = {
  PANIER: '',
  A_CONFIRMER: 'badge--warning',
  VALIDEE: 'badge--action',
  PAYEE: 'badge--success',
  REFUSEE: 'badge--error',
  EXPIREE: '',
  ANNULEE: '',
  EN_PREPARATION: 'badge--action',
  EXPEDIEE: 'badge--action',
  LIVREE: 'badge--success',
  RETOURNEE: 'badge--warning',
};

@Component({
  selector: 'app-mes-commandes',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DatePipe, TndPipe, TimelineCommandeComponent],
  templateUrl: './mes-commandes.page.html',
  styleUrl: './mes-commandes.page.scss',
})
export class MesCommandesPage {
  protected readonly commandes = inject(CommandeService);
  private readonly notifications = inject(NotificationService);

  protected readonly libelles = LIBELLES_STATUT;
  protected readonly tons = TON_DU_STATUT;
  protected readonly confirmationOuverte = signal<string | null>(null);

  constructor() {
    this.commandes.expirerLesCommandesEnRetard();
  }

  protected annuler(commande: Commande): void {
    try {
      this.commandes.annuler(commande.id);
      this.notifications.afficher({ titre: 'Commande annulée. Les articles ont été remis en stock.' });
    } catch (erreur) {
      if (!(erreur instanceof TransitionInterditeError)) throw erreur;
      this.notifications.afficher({ titre: erreur.message });
    }
    this.confirmationOuverte.set(null);
  }
}
