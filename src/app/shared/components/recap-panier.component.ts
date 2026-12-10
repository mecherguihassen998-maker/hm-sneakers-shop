import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { PanierService } from '../../core/panier.service';
import { TndPipe } from '../pipes/tnd.pipe';

/** Récapitulatif des montants, recalculé en direct (computed signals du PanierService). */
@Component({
  selector: 'app-recap-panier',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TndPipe],
  template: `
    <section class="recap panel" aria-labelledby="recap-titre">
      <h2 id="recap-titre" class="recap__titre">{{ titre() }}</h2>
      @if (afficherLignes()) {
        <ul class="recap__lignes" role="list">
          @for (ligne of panier.lignes(); track ligne.cle) {
            <li>
              <img [src]="ligne.image" alt="" width="56" height="70" loading="lazy" />
              <span>{{ ligne.nom }}@if (ligne.taille) {<span class="muted"> · {{ ligne.taille }}</span>}
                <span class="muted"> × {{ ligne.quantite }}</span></span>
              <span class="num">{{ ligne.prixUnitaire * ligne.quantite | tnd }}</span>
            </li>
          }
        </ul>
      }
      <dl class="recap__montants">
        <div><dt>Sous-total</dt><dd class="num">{{ panier.sousTotal() | tnd }}</dd></div>
        <div>
          <dt>Livraison</dt>
          <dd class="num">{{ panier.livraisonOfferte() ? 'Offerte' : (panier.fraisLivraison() | tnd) }}</dd>
        </div>
        <div class="recap__total"><dt>Total</dt><dd class="num">{{ panier.total() | tnd }}</dd></div>
      </dl>
      @if (panier.livraisonOfferte()) {
        <p class="recap__note recap__note--ok">La livraison est offerte.</p>
      } @else {
        <p class="recap__note">Plus que <span class="num">{{ panier.resteAvantLivraisonOfferte() | tnd }}</span>
          pour la livraison offerte.</p>
        <div class="recap__jauge" aria-hidden="true">
          <span [style.transform]="'scaleX(' + panier.sousTotal() / 400000 + ')'"></span>
        </div>
      }
      <ng-content />
    </section>
  `,
  styleUrl: './recap-panier.component.scss',
})
export class RecapPanierComponent {
  protected readonly panier = inject(PanierService);
  readonly titre = input('Récapitulatif');
  readonly afficherLignes = input(false);
}
