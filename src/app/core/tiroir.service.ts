import { Injectable, signal } from '@angular/core';

/** État du tiroir panier, partagé entre le header, la fiche produit et le tiroir lui-même. */
@Injectable({ providedIn: 'root' })
export class TiroirService {
  private readonly ouvertSignal = signal(false);
  readonly ouvert = this.ouvertSignal.asReadonly();

  ouvrir(): void {
    this.ouvertSignal.set(true);
  }

  fermer(): void {
    this.ouvertSignal.set(false);
  }
}
