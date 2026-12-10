import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  OnInit,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { NotificationService } from '../../core/notification.service';
import { PanierService } from '../../core/panier.service';
import { ProduitService, TriCatalogue } from '../../core/produit.service';
import { CategorieId, Produit } from '../../models/produit.model';
import { CarteProduitComponent } from '../../shared/components/carte-produit.component';
import { IconeComponent } from '../../shared/components/icone.component';

type FiltreCategorie = CategorieId | 'tout';

const TRIS: ReadonlyArray<{ valeur: TriCatalogue; libelle: string }> = [
  { valeur: 'nouveautes', libelle: 'Nouveautés' },
  { valeur: 'prix-croissant', libelle: 'Prix croissant' },
  { valeur: 'prix-decroissant', libelle: 'Prix décroissant' },
];

/**
 * Catalogue : recherche, filtre et tri sont des signaux.
 * Ils partent de l'URL (?categorie=…&q=…&tri=…) et y retournent : un lien filtré se partage.
 */
@Component({
  selector: 'app-catalogue',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CarteProduitComponent, IconeComponent],
  templateUrl: './catalogue.page.html',
  styleUrl: './catalogue.page.scss',
})
export class CataloguePage implements OnInit {
  private readonly produits = inject(ProduitService);
  private readonly panier = inject(PanierService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  /** Paramètres d'URL reçus comme inputs (withComponentInputBinding). */
  readonly categorie = input<string | undefined>();
  readonly q = input<string | undefined>();
  readonly tri = input<string | undefined>();

  protected readonly categories = this.produits.categories;
  protected readonly tris = TRIS;

  protected readonly categorieActive = linkedSignal<FiltreCategorie>(() =>
    this.estCategorie(this.categorie()) ? (this.categorie() as CategorieId) : 'tout',
  );
  /** La recherche ne relit pas l'URL après l'ouverture : la saisie rapide n'est jamais écrasée. */
  protected readonly recherche = signal('');
  protected readonly triActif = linkedSignal<TriCatalogue>(() =>
    TRIS.some((t) => t.valeur === this.tri()) ? (this.tri() as TriCatalogue) : 'nouveautes',
  );

  protected readonly resultats = computed(() =>
    this.produits.filtrer({
      recherche: this.recherche(),
      categorie: this.categorieActive(),
      tri: this.triActif(),
    }),
  );
  protected readonly compte = computed(() => {
    const n = this.resultats().length;
    return `${n} pièce${n > 1 ? 's' : ''}`;
  });
  protected readonly titreCategorie = computed(
    () => this.categories.find((c) => c.id === this.categorieActive())?.libelle ?? null,
  );

  constructor() {
    effect(() => {
      void this.router.navigate([], {
        queryParams: {
          categorie: this.categorieActive() === 'tout' ? null : this.categorieActive(),
          q: this.recherche().trim() || null,
          tri: this.triActif() === 'nouveautes' ? null : this.triActif(),
        },
        replaceUrl: true,
      });
    });
  }

  ngOnInit(): void {
    this.recherche.set(this.q() ?? '');
  }

  protected choisirCategorie(categorie: FiltreCategorie): void {
    this.categorieActive.set(categorie);
  }

  protected saisirRecherche(evenement: Event): void {
    this.recherche.set((evenement.target as HTMLInputElement).value);
  }

  protected choisirTri(evenement: Event): void {
    this.triActif.set((evenement.target as HTMLSelectElement).value as TriCatalogue);
  }

  protected toutAfficher(): void {
    this.recherche.set('');
    this.categorieActive.set('tout');
  }

  protected ajouter(produit: Produit): void {
    const resultat = this.panier.ajouter(produit, null, 1);
    if (resultat.quantiteAjoutee === 0) return;
    this.notifications.afficher({
      titre: 'Ajouté au panier',
      texte: `${produit.nom} · Qté 1`,
      lien: { libelle: 'Voir le panier', route: '/panier' },
    });
  }

  private estCategorie(valeur: string | undefined): boolean {
    return this.categories.some((c) => c.id === valeur);
  }
}
