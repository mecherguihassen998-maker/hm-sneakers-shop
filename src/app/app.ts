import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { BandeauComponent } from './layout/bandeau.component';
import { EnteteComponent } from './layout/entete.component';
import { NotificationsComponent } from './layout/notifications.component';
import { PiedDePageComponent } from './layout/pied-de-page.component';
import { TiroirPanierComponent } from './layout/tiroir-panier.component';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterOutlet,
    BandeauComponent,
    EnteteComponent,
    PiedDePageComponent,
    TiroirPanierComponent,
    NotificationsComponent,
  ],
  template: `
    <a class="lien-evitement" href="#contenu">Aller au contenu</a>
    <app-bandeau />
    @if (!surLaPasserelle()) { <app-entete /> }
    <main id="contenu" tabindex="-1">
      <router-outlet />
    </main>
    @if (!surLaPasserelle()) { <app-pied-de-page /> }
    <app-tiroir-panier />
    <app-notifications />
  `,
  styles: `
    .lien-evitement {
      position: absolute;
      left: var(--s-4);
      top: var(--s-2);
      z-index: calc(var(--z-toast) + 1);
      padding: var(--s-2) var(--s-4);
      border-radius: var(--r-sm);
      background: var(--c-raised);
      color: var(--c-ink);
      transform: translateY(-200%);
    }
    .lien-evitement:focus { transform: none; }
    /* Le pied de page reste sous la ligne de flottaison pendant que la page arrive :
       sans cette hauteur réservée, il apparaît en haut puis saute vers le bas (CLS). */
    main { display: block; outline: none; min-height: 100svh; }
  `,
})
export class App {
  private readonly url = toSignal(
    inject(Router).events.pipe(
      filter((evenement) => evenement instanceof NavigationEnd),
      map((evenement) => evenement.urlAfterRedirects),
    ),
    { initialValue: '' },
  );

  /** La passerelle simule un autre site : ni header ni footer de la boutique, seul le bandeau reste. */
  protected readonly surLaPasserelle = computed(() => this.url().startsWith('/passerelle'));
}
