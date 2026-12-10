import { ApplicationRef, Injectable, inject } from '@angular/core';
import { mouvementReduit } from './mouvement';

type DocumentAvecTransitions = Document & {
  startViewTransition?: (miseAJour: () => void) => { finished: Promise<void> };
};

/**
 * Transition de vue autour d'un changement d'état (API View Transitions du navigateur).
 * Le navigateur photographie l'écran, on applique le changement, puis chaque élément nommé
 * (`view-transition-name`) glisse de son ancienne place à la nouvelle : une commande qui passe
 * de « À préparer » à « En préparation » traverse le tableau au lieu de disparaître.
 * Sans l'API, ou en mouvement réduit, le changement s'applique tout de suite.
 */
@Injectable({ providedIn: 'root' })
export class TransitionVueService {
  private readonly application = inject(ApplicationRef);

  executer(miseAJour: () => void): void {
    const doc = document as DocumentAvecTransitions;
    if (!doc.startViewTransition || mouvementReduit()) {
      miseAJour();
      return;
    }
    doc.startViewTransition(() => {
      miseAJour();
      // Le DOM doit être à jour avant la seconde photo : on lance la détection de changements tout de suite.
      this.application.tick();
    });
  }
}
