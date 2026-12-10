import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  inject,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { chargerMotion, mouvementReduit, projeter, ressort } from '../core/mouvement';
import { PanierService } from '../core/panier.service';
import { TiroirService } from '../core/tiroir.service';
import { IconeComponent } from '../shared/components/icone.component';
import { SelecteurQuantiteComponent } from '../shared/components/selecteur-quantite.component';
import { TndPipe } from '../shared/pipes/tnd.pipe';

/**
 * Tiroir panier : un <dialog> natif (focus piégé, Échap, fond inerte),
 * ouvert depuis le header ou après un ajout.
 */
@Component({
  selector: 'app-tiroir-panier',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconeComponent, SelecteurQuantiteComponent, TndPipe],
  templateUrl: './tiroir-panier.component.html',
  styleUrl: './tiroir-panier.component.scss',
})
export class TiroirPanierComponent {
  protected readonly panier = inject(PanierService);
  protected readonly tiroir = inject(TiroirService);
  private readonly router = inject(Router);
  private readonly dialogue = viewChild.required<ElementRef<HTMLDialogElement>>('dialogue');
  private readonly feuille = viewChild.required<ElementRef<HTMLElement>>('feuille');

  /** Geste en cours sur la feuille (mobile) : point de départ et derniers échantillons. */
  private geste: { depart: number; echantillons: { y: number; t: number }[] } | null = null;

  constructor() {
    effect(() => {
      const element = this.dialogue().nativeElement;
      if (this.tiroir.ouvert() && !element.open) element.showModal();
      if (!this.tiroir.ouvert() && element.open) element.close();
    });
  }

  protected fermer(): void {
    this.tiroir.fermer();
  }

  protected clicSurLeFond(evenement: MouseEvent): void {
    if (evenement.target === this.dialogue().nativeElement) this.fermer();
  }

  /* ---------- Glisser pour fermer (feuille du bas, téléphone) ----------
     La feuille suit le doigt 1:1 en partant de l'endroit saisi. Au lâcher, on projette
     l'élan : si la feuille « irait » au-delà de 40 % de sa hauteur, elle se ferme,
     sinon elle revient. Le ressort reprend la vitesse du doigt : pas de cassure. */

  protected debutGlisser(evenement: PointerEvent): void {
    const cible = evenement.target as HTMLElement;
    const surLaPrise = cible.closest('.tiroir__poignee, .tiroir__entete') && !cible.closest('button');
    if (!surLaPrise || !matchMedia('(max-width: 560px)').matches) return;
    const feuille = this.feuille().nativeElement;
    feuille.setPointerCapture(evenement.pointerId);
    feuille.style.transition = 'none';
    void chargerMotion(); // prêt avant le lâcher
    this.geste = { depart: evenement.clientY, echantillons: [{ y: 0, t: evenement.timeStamp }] };
  }

  protected glisser(evenement: PointerEvent): void {
    if (!this.geste) return;
    const brut = evenement.clientY - this.geste.depart;
    // Vers le haut, la feuille résiste au lieu de s'arrêter net.
    const y = brut >= 0 ? brut : -elastique(-brut, this.feuille().nativeElement.offsetHeight);
    this.feuille().nativeElement.style.transform = `translateY(${y}px)`;
    this.geste.echantillons = [...this.geste.echantillons.slice(-4), { y, t: evenement.timeStamp }];
  }

  protected finGlisser(evenement: PointerEvent): void {
    if (!this.geste) return;
    const feuille = this.feuille().nativeElement;
    const { echantillons } = this.geste;
    this.geste = null;
    const dernier = echantillons.at(-1)!;
    const premier = echantillons[0];
    const duree = Math.max(dernier.t - premier.t, 1);
    const vitesse = ((dernier.y - premier.y) / duree) * 1000; // px/s
    const hauteur = feuille.offsetHeight;
    const fermer = dernier.y + projeter(vitesse) > hauteur * 0.4;
    const reglage = mouvementReduit() ? { duration: 0.2 } : { ...ressort('drawer'), velocity: vitesse };

    if (feuille.hasPointerCapture(evenement.pointerId)) feuille.releasePointerCapture(evenement.pointerId);
    void chargerMotion()
      .then(({ animate }) => animate(feuille, { y: [dernier.y, fermer ? hauteur : 0] }, reglage))
      .then(() => {
      if (fermer) this.fermer();
      // On rend la main aux transitions CSS une fois la feuille fermée ou revenue.
        requestAnimationFrame(() => {
          feuille.style.transform = '';
          feuille.style.transition = '';
        });
      });
  }

  protected aller(route: string): void {
    this.fermer();
    void this.router.navigateByUrl(route);
  }
}

/** Résistance progressive au-delà d'une limite (rubber-band, comme iOS). */
function elastique(depassement: number, dimension: number, constante = 0.55): number {
  return (depassement * dimension * constante) / (dimension + constante * depassement);
}
