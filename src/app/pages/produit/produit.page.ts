import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { NotificationService } from '../../core/notification.service';
import { MESSAGE_ACHAT_RESERVE, PanierService } from '../../core/panier.service';
import { CompteService } from '../../core/compte.service';
import { ProduitService } from '../../core/produit.service';
import { TiroirService } from '../../core/tiroir.service';
import {
  PAIRES_PAR_SERIE,
  TAILLES_SNEAKERS,
  Taille,
  estUneSneaker,
} from '../../models/produit.model';
import { CarteProduitComponent } from '../../shared/components/carte-produit.component';
import { EtiquetteStockComponent } from '../../shared/components/etiquette-stock.component';
import { FicheReperesComponent } from '../../shared/components/fiche-reperes.component';
import { IconeComponent } from '../../shared/components/icone.component';
import { SelecteurQuantiteComponent } from '../../shared/components/selecteur-quantite.component';
import { TndPipe } from '../../shared/pipes/tnd.pipe';

const DUREE_CONFIRMATION_AJOUT_MS = 1_500;

/** Fiche produit : /produit/:id. Le paramètre de route arrive comme input `id`. */
@Component({
  selector: 'app-produit',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    TndPipe,
    FicheReperesComponent,
    SelecteurQuantiteComponent,
    EtiquetteStockComponent,
    CarteProduitComponent,
    IconeComponent,
  ],
  templateUrl: './produit.page.html',
  styleUrl: './produit.page.scss',
})
export class ProduitPage {
  private readonly produits = inject(ProduitService);
  private readonly panier = inject(PanierService);
  protected readonly peutAcheter = inject(CompteService).peutAcheter;
  protected readonly messageAchatReserve = MESSAGE_ACHAT_RESERVE;
  private readonly tiroir = inject(TiroirService);
  private readonly notifications = inject(NotificationService);
  private readonly titre = inject(Title);

  readonly id = input.required<string>();

  protected readonly tailles = TAILLES_SNEAKERS;
  protected readonly pairesParSerie = PAIRES_PAR_SERIE;
  protected readonly produit = computed(() => this.produits.trouver(this.id()));
  protected readonly sneaker = computed(() => {
    const produit = this.produit();
    return produit ? estUneSneaker(produit) : false;
  });
  protected readonly categorie = computed(() =>
    this.produits.categories.find((c) => c.id === this.produit()?.categorie),
  );
  protected readonly disponible = computed(() => {
    const produit = this.produit();
    if (!produit) return 0;
    return Math.max(0, this.produits.stockDe(produit.id) - this.panier.quantiteDuProduit(produit.id));
  });
  protected readonly epuise = computed(
    () => !!this.produit() && this.produits.estEpuise(this.produit()!.id),
  );
  protected readonly similaires = computed(() =>
    this.produits.produits
      .filter((p) => p.categorie === this.produit()?.categorie && p.id !== this.produit()?.id)
      .slice(0, 3),
  );

  protected readonly taille = signal<Taille | null>(null);
  protected readonly quantite = signal(1);
  protected readonly erreurTaille = signal(false);
  protected readonly vientDAjouter = signal(false);
  protected readonly vueDetail = signal(false);

  constructor() {
    effect(() => {
      const produit = this.produit();
      this.titre.setTitle(
        produit ? `${produit.nom} — ${produit.accroche} — HM Sneakers Shop` : 'Modèle introuvable',
      );
    });
  }

  protected choisirTaille(taille: Taille): void {
    this.taille.set(taille);
    this.erreurTaille.set(false);
  }

  protected ajouterAuPanier(): void {
    const produit = this.produit();
    if (!produit) return;
    if (this.sneaker() && this.taille() === null) {
      this.erreurTaille.set(true);
      return;
    }
    const resultat = this.panier.ajouter(produit, this.taille(), this.quantite());
    if (resultat.limiteeParLeStock) {
      this.notifications.afficher({
        titre: `Il ne reste que ${this.produits.stockDe(produit.id)} ${this.sneaker() ? 'paires' : 'pièces'} de ce modèle.`,
      });
    }
    if (resultat.quantiteAjoutee === 0) return;
    this.quantite.set(1);
    this.vientDAjouter.set(true);
    setTimeout(() => this.vientDAjouter.set(false), DUREE_CONFIRMATION_AJOUT_MS);
    this.tiroir.ouvrir();
  }
}
