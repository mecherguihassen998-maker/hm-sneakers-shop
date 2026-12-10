import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  viewChild,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { PanierService } from '../core/panier.service';
import { chargerMotion, ressort } from '../core/mouvement';
import { TiroirService } from '../core/tiroir.service';
import { IconeComponent } from '../shared/components/icone.component';

@Component({
  selector: 'app-entete',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, IconeComponent],
  template: `
    <header class="entete">
      <div class="wrap entete__barre">
        <a routerLink="/" class="marque" aria-label="HM Sneakers Shop, accueil">
          <span class="marque__sigle" aria-hidden="true">HM</span>
          <span class="marque__nom">Sneakers Shop</span>
        </a>
        <nav class="entete__nav" aria-label="Navigation principale">
          <a routerLink="/catalogue" routerLinkActive="actif" ariaCurrentWhenActive="page">Collection</a>
          <a routerLink="/commandes" routerLinkActive="actif" ariaCurrentWhenActive="page">Mes commandes</a>
        </nav>
        <button type="button" class="panier-btn" [attr.aria-label]="libellePanier()"
          (click)="tiroir.ouvrir()">
          <app-icone nom="sac" [taille]="22" />
          @if (panier.nombreArticles() > 0) {
            <span #compte class="panier-btn__compte num" aria-hidden="true">{{ panier.nombreArticles() }}</span>
          }
        </button>
      </div>
    </header>
  `,
  styleUrl: './entete.component.scss',
})
export class EnteteComponent {
  protected readonly panier = inject(PanierService);
  protected readonly tiroir = inject(TiroirService);
  protected readonly libellePanier = computed(() => {
    const n = this.panier.nombreArticles();
    if (n === 0) return 'Panier vide';
    return `Panier, ${n} article${n > 1 ? 's' : ''}`;
  });

  private readonly compte = viewChild<ElementRef<HTMLElement>>('compte');
  private dernierNombre = this.panier.nombreArticles();

  constructor() {
    // Retour visuel d'un ajout : le compteur grossit puis revient avec un ressort.
    // Un ressort repart de la valeur affichée : trois ajouts rapides ne « sautent » pas.
    afterRenderEffect(() => {
      const nombre = this.panier.nombreArticles();
      const element = this.compte()?.nativeElement;
      if (element && nombre > this.dernierNombre) {
        void chargerMotion().then(({ animate }) => animate(element, { scale: [1.35, 1] }, ressort('bump')));
      }
      this.dernierNombre = nombre;
    });
  }
}
