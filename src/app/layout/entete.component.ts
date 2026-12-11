import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommandeService } from '../core/commande.service';
import { CompteService } from '../core/compte.service';
import { NotificationService } from '../core/notification.service';
import { PanierService } from '../core/panier.service';
import { LIBELLES_ROLE, nomComplet } from '../models/compte.model';
import { chargerMotion, ressort } from '../core/mouvement';
import { TiroirService } from '../core/tiroir.service';
import { IconeComponent } from '../shared/components/icone.component';

@Component({
  selector: 'app-entete',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, IconeComponent],
  host: {
    '(document:click)': 'fermerSiDehors($event)',
    '(document:keydown.escape)': 'menuOuvert.set(false)',
  },
  template: `
    <header class="entete">
      <div class="wrap entete__barre">
        <a routerLink="/" class="marque" aria-label="HM Sneakers Shop, accueil">
          <span class="marque__sigle" aria-hidden="true">HM</span>
          <span class="marque__nom">Sneakers Shop</span>
        </a>
        <nav class="entete__nav" aria-label="Navigation principale">
          <a routerLink="/catalogue" routerLinkActive="actif" ariaCurrentWhenActive="page">Collection</a>
          @switch (comptes.role()) {
            @case ('admin') { <a routerLink="/atelier" routerLinkActive="actif" ariaCurrentWhenActive="page">Atelier</a> }
            @case ('livreur') { <a routerLink="/livreur" routerLinkActive="actif" ariaCurrentWhenActive="page">Ma tournée</a> }
            @default { <a routerLink="/commandes" routerLinkActive="actif" ariaCurrentWhenActive="page">Mes commandes</a> }
          }
        </nav>
        @if (comptes.profil(); as profil) {
          <div class="compte" #zoneCompte>
            <button type="button" class="compte__btn" [attr.aria-expanded]="menuOuvert()" aria-controls="menu-compte"
              [attr.aria-label]="'Mon compte, ' + nom()" (click)="menuOuvert.set(!menuOuvert())">
              <span class="compte__initiales" aria-hidden="true">{{ initiales() }}</span>
            </button>
            @if (menuOuvert()) {
              <div id="menu-compte" class="compte__menu" animate.enter="entree-menu" animate.leave="sortie-menu" role="group" aria-label="Mon compte">
                <p class="compte__nom">{{ nom() }}</p>
                <p class="compte__mail num">{{ profil.email }}</p>
                <span class="badge" [class.badge--action]="profil.role === 'admin'"
                  [class.badge--warning]="profil.role === 'livreur'">{{ libellesRole[profil.role] }}</span>
                <button type="button" class="btn btn--secondary btn--block compte__sortie" (click)="deconnecter()">
                  <app-icone nom="sortie" [taille]="18" /> Se déconnecter</button>
              </div>
            }
          </div>
        } @else {
          <a routerLink="/connexion" class="connexion" aria-label="Connexion" routerLinkActive="actif" ariaCurrentWhenActive="page">
            <app-icone nom="compte" [taille]="20" /><span class="connexion__texte">Connexion</span></a>
        }
        @if (comptes.peutAcheter()) {
          <button type="button" class="panier-btn" [attr.aria-label]="libellePanier()"
            (click)="tiroir.ouvrir()">
            <app-icone nom="sac" [taille]="22" />
            @if (panier.nombreArticles() > 0) {
              <span #compte class="panier-btn__compte num" animate.enter="entree-pastille" animate.leave="sortie-pastille" aria-hidden="true">{{ panier.nombreArticles() }}</span>
            }
          </button>
        }
      </div>
    </header>
  `,
  styleUrl: './entete.component.scss',
})
export class EnteteComponent {
  protected readonly panier = inject(PanierService);
  protected readonly tiroir = inject(TiroirService);
  protected readonly comptes = inject(CompteService);
  private readonly notifications = inject(NotificationService);
  private readonly commandes = inject(CommandeService);
  private readonly router = inject(Router);
  protected readonly libellesRole = LIBELLES_ROLE;
  protected readonly menuOuvert = signal(false);
  protected readonly nom = computed(() => {
    const profil = this.comptes.profil();
    return profil ? nomComplet(profil) : '';
  });
  protected readonly initiales = computed(() => {
    const profil = this.comptes.profil();
    return profil ? `${profil.prenom[0] ?? ''}${profil.nom[0] ?? ''}`.toUpperCase() : '';
  });
  private readonly zoneCompte = viewChild<ElementRef<HTMLElement>>('zoneCompte');
  protected readonly libellePanier = computed(() => {
    const n = this.panier.nombreArticles();
    if (n === 0) return 'Panier vide';
    return `Panier, ${n} article${n > 1 ? 's' : ''}`;
  });

  private readonly compte = viewChild<ElementRef<HTMLElement>>('compte');

  protected fermerSiDehors(evenement: MouseEvent): void {
    const zone = this.zoneCompte()?.nativeElement;
    if (this.menuOuvert() && zone && !zone.contains(evenement.target as Node)) this.menuOuvert.set(false);
  }

  protected deconnecter(): void {
    this.menuOuvert.set(false);
    this.comptes.deconnecter();
    this.commandes.oublierAdresse();
    this.notifications.afficher({ titre: 'Vous êtes déconnecté. À bientôt.' });
    void this.router.navigateByUrl('/');
  }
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
