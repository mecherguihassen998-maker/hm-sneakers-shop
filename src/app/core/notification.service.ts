import { Injectable, signal } from '@angular/core';

export interface Notification {
  readonly id: number;
  readonly titre: string;
  readonly texte?: string;
  readonly lien?: { readonly libelle: string; readonly route: string };
  readonly action?: { readonly libelle: string; readonly executer: () => void };
}

const DUREE_AFFICHAGE_MS = 4_000;

/** Les messages courts (« Ajouté au panier », « Article retiré ») affichés en bas d'écran. */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private compteur = 0;
  private readonly liste = signal<readonly Notification[]>([]);
  readonly notifications = this.liste.asReadonly();

  afficher(notification: Omit<Notification, 'id'>): void {
    const id = ++this.compteur;
    this.liste.update((liste) => [...liste.slice(-2), { ...notification, id }]);
    setTimeout(() => this.fermer(id), DUREE_AFFICHAGE_MS);
  }

  fermer(id: number): void {
    this.liste.update((liste) => liste.filter((n) => n.id !== id));
  }
}
