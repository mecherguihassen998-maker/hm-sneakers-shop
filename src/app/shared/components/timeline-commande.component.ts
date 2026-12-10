import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Commande, LIBELLES_STATUT, PHRASES_STATUT } from '../../models/commande.model';

/** Historique d'une commande : un trait par statut, plein pour le passé, teal pour l'actuel. */
@Component({
  selector: 'app-timeline-commande',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe],
  template: `
    <ol class="timeline" role="list">
      @for (etape of etapes(); track $index; let dernier = $last) {
        <li class="timeline__etape" [class.timeline__etape--actuelle]="dernier"
          [class.timeline__etape--finale]="dernier && finale()">
          <span class="timeline__trait" aria-hidden="true"></span>
          <div>
            <p class="timeline__statut">{{ libelles[etape.statut] }}</p>
            <p class="timeline__phrase muted">{{ phrases[etape.statut] }}</p>
          </div>
          <time class="num timeline__heure" [attr.datetime]="etape.le | date: 'yyyy-MM-ddTHH:mm'">
            {{ etape.le | date: 'HH:mm' }}</time>
        </li>
      }
    </ol>
  `,
  styleUrl: './timeline-commande.component.scss',
})
export class TimelineCommandeComponent {
  readonly commande = input.required<Commande>();
  protected readonly libelles = LIBELLES_STATUT;
  protected readonly phrases = PHRASES_STATUT;
  protected readonly etapes = computed(() =>
    this.commande().historique.filter((etape) => etape.statut !== 'PANIER'),
  );
  protected readonly finale = computed(() =>
    ['ANNULEE', 'EXPIREE', 'RETOURNEE'].includes(this.commande().statut),
  );
}
