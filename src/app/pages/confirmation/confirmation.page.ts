import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommandeService } from '../../core/commande.service';
import { CompteService } from '../../core/compte.service';
import { LIBELLES_STATUT } from '../../models/commande.model';
import { EtapesCommandeComponent } from '../../shared/components/etapes-commande.component';
import { TndPipe } from '../../shared/pipes/tnd.pipe';

@Component({
  selector: 'app-confirmation',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TndPipe, DatePipe, EtapesCommandeComponent],
  templateUrl: './confirmation.page.html',
  styleUrl: './confirmation.page.scss',
})
export class ConfirmationPage {
  private readonly commandes = inject(CommandeService);
  private readonly comptes = inject(CompteService);
  readonly commandeId = input.required<string>();

  protected readonly libelles = LIBELLES_STATUT;
  /** Seulement une commande du compte connecté : un lien partagé ne montre pas l'adresse d'un autre. */
  protected readonly commande = computed(() => {
    const commande = this.commandes.trouver(this.commandeId());
    return commande && commande.clientId === this.comptes.profil()?.id ? commande : undefined;
  });
  protected readonly derniersChiffres = computed(
    () => this.commande()?.tentatives.at(-1)?.derniersChiffres ?? '',
  );
  protected readonly telephone = computed(() =>
    (this.commande()?.adresse.telephone ?? '').replace(/(\d{2})(\d{3})(\d{3})/, '$1 $2 $3'),
  );
}
