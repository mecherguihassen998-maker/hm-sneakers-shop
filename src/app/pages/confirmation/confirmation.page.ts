import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommandeService } from '../../core/commande.service';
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
  readonly commandeId = input.required<string>();

  protected readonly libelles = LIBELLES_STATUT;
  protected readonly commande = computed(() => this.commandes.trouver(this.commandeId()));
  protected readonly derniersChiffres = computed(
    () => this.commande()?.tentatives.at(-1)?.derniersChiffres ?? '',
  );
  protected readonly telephone = computed(() =>
    (this.commande()?.adresse.telephone ?? '').replace(/(\d{2})(\d{3})(\d{3})/, '$1 $2 $3'),
  );
}
