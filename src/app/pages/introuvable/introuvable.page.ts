import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-introuvable',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <div class="wrap introuvable">
      <p class="spec muted">Erreur 404</p>
      <h1 class="t-display">Cette page a pris un autre chemin.</h1>
      <a routerLink="/" class="btn btn--large">Retour à l’accueil</a>
    </div>
  `,
  styles: `
    .introuvable { display: grid; justify-items: start; gap: var(--s-5); padding-block: var(--s-10); }
    h1 { max-width: 14ch; }
  `,
})
export class IntrouvablePage {}
