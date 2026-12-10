import { Injectable } from '@angular/core';

/**
 * Seul point d'accès au localStorage : un service le remplace facilement en test,
 * et une donnée illisible ne fait jamais planter l'application.
 */
@Injectable({ providedIn: 'root' })
export class StockageService {
  // « v2 » : nouveaux noms de modèles et comptes. Les données de la v1 (anciens identifiants) sont ignorées.
  private readonly prefixe = 'hm-sneakers.v2.';

  lire<T>(cle: string, valeurParDefaut: T): T {
    try {
      const brut = localStorage.getItem(this.prefixe + cle);
      return brut === null ? valeurParDefaut : (JSON.parse(brut) as T);
    } catch {
      return valeurParDefaut;
    }
  }

  ecrire<T>(cle: string, valeur: T): void {
    try {
      localStorage.setItem(this.prefixe + cle, JSON.stringify(valeur));
    } catch {
      // Stockage plein ou désactivé (navigation privée) : l'application continue en mémoire.
    }
  }
}
