import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { IconeComponent } from './icone.component';

/** Sélecteur de quantité : reçoit la valeur (input) et annonce le changement (output). */
@Component({
  selector: 'app-selecteur-quantite',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconeComponent],
  template: `
    <div class="stepper" role="group" [attr.aria-label]="libelle()">
      <button type="button" class="stepper__btn" aria-label="Diminuer la quantité"
        [disabled]="valeur() <= min()" (click)="valeurChange.emit(valeur() - 1)">
        <app-icone nom="moins" [taille]="18" />
      </button>
      <output class="stepper__valeur num" aria-live="polite">{{ valeur() }}</output>
      <button type="button" class="stepper__btn" aria-label="Augmenter la quantité"
        [disabled]="valeur() >= max()" (click)="valeurChange.emit(valeur() + 1)">
        <app-icone nom="plus" [taille]="18" />
      </button>
    </div>
  `,
  styles: `
    .stepper {
      display: inline-flex;
      align-items: center;
      border: 1px solid var(--c-line-strong);
      border-radius: var(--r-pill);
      background: var(--c-raised);
    }
    .stepper__btn {
      display: grid;
      place-items: center;
      width: var(--tap);
      height: var(--tap);
      border: 0;
      border-radius: var(--r-pill);
      background: transparent;
      transition: background-color var(--dur-fast) var(--ease-out-quart),
        transform var(--dur-base) var(--ease-out-quart);
    }
    .stepper__btn:hover:not(:disabled) { background: rgb(10 10 10 / 0.06); }
    .stepper__btn:active:not(:disabled) {
      transform: scale(0.92);
      transition-duration: var(--dur-press);
    }
    .stepper__btn:disabled { color: var(--c-faint); cursor: not-allowed; }
    .stepper__valeur { min-width: 2.5ch; text-align: center; font-size: 0.9375rem; }
  `,
})
export class SelecteurQuantiteComponent {
  readonly valeur = input.required<number>();
  readonly min = input(1);
  readonly max = input(99);
  readonly libelle = input('Quantité');
  readonly valeurChange = output<number>();
}
