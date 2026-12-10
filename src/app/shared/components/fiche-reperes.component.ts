import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Produit, Repere } from '../../models/produit.model';

interface RepereAffiche extends Repere {
  readonly longueur: number;
  readonly ordre: number;
}

const MARGE_BORD = 5;
const LONGUEUR_MAX = 24;

/**
 * Le moment signature : la photo du produit annotée comme une fiche technique d'usine.
 * Chaque repère pointe une zone (dessus, doublure, semelle) et la nomme.
 */
@Component({
  selector: 'app-fiche-reperes',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fiche-reperes.component.html',
  styleUrl: './fiche-reperes.component.scss',
})
export class FicheReperesComponent {
  readonly produit = input.required<Produit>();
  readonly image = input<string | null>(null);
  readonly afficherReperes = input(true);

  protected readonly source = computed(() => this.image() ?? this.produit().image);
  protected readonly reperes = computed<RepereAffiche[]>(() =>
    this.produit().reperes.map((repere, ordre) => ({
      ...repere,
      ordre,
      longueur:
        repere.cote === 'gauche'
          ? Math.min(repere.x - MARGE_BORD, LONGUEUR_MAX)
          : Math.min(100 - MARGE_BORD - repere.x, LONGUEUR_MAX),
    })),
  );
}
