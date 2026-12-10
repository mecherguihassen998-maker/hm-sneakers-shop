import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type EtapeCommande = 'panier' | 'livraison' | 'paiement' | 'confirmation';

const ETAPES: ReadonlyArray<{ id: EtapeCommande; libelle: string }> = [
  { id: 'panier', libelle: 'Panier' },
  { id: 'livraison', libelle: 'Livraison' },
  { id: 'paiement', libelle: 'Paiement' },
  { id: 'confirmation', libelle: 'Confirmation' },
];

/** Les quatre étapes du tunnel : l'ordre informe, donc ici la numérotation a un sens. */
@Component({
  selector: 'app-etapes-commande',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav aria-label="Étapes de la commande">
      <ol class="etapes" role="list">
        @for (etape of etapes; track etape.id; let i = $index) {
          <li class="etape" [class.etape--faite]="i < rang()" [class.etape--active]="i === rang()"
            [attr.aria-current]="i === rang() ? 'step' : null">
            <span class="etape__trait" aria-hidden="true"></span>
            <span class="etape__texte"><span class="num">0{{ i + 1 }}</span> {{ etape.libelle }}</span>
          </li>
        }
      </ol>
      <p class="etapes__mobile num" aria-hidden="true">Étape {{ rang() + 1 }} sur 4 · {{ etapes[rang()].libelle }}</p>
    </nav>
  `,
  styles: `
    .etapes { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: var(--s-2); margin: 0; }
    .etape { display: grid; gap: var(--s-2); color: var(--c-muted); font-size: var(--t-small); }
    .etape__trait { height: 2px; border-top: 2px dashed var(--c-line-strong); }
    .etape--faite .etape__trait { border-top-style: solid; border-color: var(--c-ink); }
    .etape--faite { color: var(--c-ink); }
    .etape--active { color: var(--c-accent-text); font-weight: var(--w-medium); }
    .etape--active .etape__trait { border-top-style: solid; border-color: var(--c-action); }
    .num { font-size: var(--t-micro); margin-right: 2px; }
    .etapes__mobile { display: none; }
    @media (max-width: 520px) {
      .etape__texte { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
      .etapes__mobile {
        display: block;
        margin-top: var(--s-2);
        font-size: 0.75rem;
        color: var(--c-accent-text);
      }
    }
  `,
})
export class EtapesCommandeComponent {
  readonly etape = input.required<EtapeCommande>();
  protected readonly etapes = ETAPES;
  protected readonly rang = computed(() => ETAPES.findIndex((e) => e.id === this.etape()));
}
