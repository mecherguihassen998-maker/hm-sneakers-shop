import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PanierService } from '../../core/panier.service';
import { ProduitService } from '../../core/produit.service';
import { CarteProduitComponent } from '../../shared/components/carte-produit.component';
import { Produit } from '../../models/produit.model';
import { NotificationService } from '../../core/notification.service';
import { IconeComponent } from '../../shared/components/icone.component';

interface RepereHero {
  readonly libelle: string;
  readonly x: number;
  readonly y: number;
  readonly vers: 'haut' | 'bas';
  readonly longueur: number;
}

@Component({
  selector: 'app-accueil',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, CarteProduitComponent, IconeComponent],
  templateUrl: './accueil.page.html',
  styleUrl: './accueil.page.scss',
})
export class AccueilPage {
  private readonly produits = inject(ProduitService);
  private readonly panier = inject(PanierService);
  private readonly notifications = inject(NotificationService);

  protected readonly modelesDuMoment = this.produits.produitsEnAvant;
  protected readonly categories = this.produits.categories.map((categorie) => ({
    ...categorie,
    nombre: this.produits.produits.filter((p) => p.categorie === categorie.id).length,
  }));

  /** Repères posés sur la photo de l'atelier (en % de l'image 16:9). */
  protected readonly reperesHero: readonly RepereHero[] = [
    { libelle: 'Cuir pleine fleur', x: 58, y: 64, vers: 'haut', longueur: 19 },
    { libelle: 'Gomme cousue', x: 50, y: 72, vers: 'bas', longueur: 12 },
    { libelle: 'Forme en hêtre', x: 87, y: 63, vers: 'haut', longueur: 22 },
  ];

  protected ajouter(produit: Produit): void {
    const resultat = this.panier.ajouter(produit, null, 1);
    if (resultat.quantiteAjoutee > 0) {
      this.notifications.afficher({
        titre: 'Ajouté au panier',
        texte: `${produit.nom} · Qté 1`,
        lien: { libelle: 'Voir le panier', route: '/panier' },
      });
    }
  }
}
