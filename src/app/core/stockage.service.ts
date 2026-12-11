import { Injectable } from '@angular/core';

/** Les données envoyées par le serveur, rangées par clé (« comptes », « commandes »…). */
export type DonneesDeLaBase = Record<string, unknown>;

/**
 * Seul point d'accès au stockage : un service le remplace facilement en test,
 * et une donnée illisible ne fait jamais planter l'application.
 *
 * Deux niveaux :
 *  - le localStorage, toujours là, lu et écrit tout de suite (copie de secours) ;
 *  - la base SQLite (server/server.mjs), utilisée seulement si le serveur a répondu au
 *    démarrage (voir base-de-donnees.ts). Chaque écriture y est alors recopiée.
 */
@Injectable({ providedIn: 'root' })
export class StockageService {
  // « v2 » : nouveaux noms de modèles et comptes. Les données de la v1 (anciens identifiants) sont ignorées.
  private readonly prefixe = 'hm-sneakers.v2.';
  /** La session reste propre à chaque navigateur : elle ne part jamais dans la base. */
  private readonly clesLocales = new Set(['session']);
  /** Petite attente avant l'envoi : dix écritures rapprochées ne font qu'une requête. */
  private readonly delaiEnvoi = 300;

  private baseBranchee = false;
  private readonly envoisEnAttente = new Map<string, { minuteur: ReturnType<typeof setTimeout>; valeur: unknown }>();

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
    if (this.baseBranchee && !this.clesLocales.has(cle)) this.programmerEnvoi(cle, valeur);
  }

  /** Vrai quand les données sont aussi enregistrées dans la base SQLite. */
  get baseActive(): boolean {
    return this.baseBranchee;
  }

  /**
   * Appelé une seule fois au démarrage, avant que les services lisent leurs données.
   * Pour chaque clé : si la base a des données, elles remplacent la copie locale ;
   * si la base est vide mais que ce navigateur a des données, on les envoie à la base.
   * Ainsi rien n'est perdu au premier branchement.
   */
  brancherBase(donnees: DonneesDeLaBase): void {
    for (const [cle, valeurBase] of Object.entries(donnees)) {
      if (this.clesLocales.has(cle)) continue;
      if (aDuContenu(valeurBase)) {
        this.ecrire(cle, valeurBase);
      } else {
        const valeurLocale = this.lire<unknown>(cle, null);
        if (aDuContenu(valeurLocale)) this.envoyer(cle, valeurLocale);
      }
    }
    this.baseBranchee = true;
    // Avant de quitter la page, on envoie ce qui attend encore.
    globalThis.addEventListener?.('pagehide', () => this.envoyerTout());
  }

  private programmerEnvoi(cle: string, valeur: unknown): void {
    const enAttente = this.envoisEnAttente.get(cle);
    if (enAttente) clearTimeout(enAttente.minuteur);
    const minuteur = setTimeout(() => {
      this.envoisEnAttente.delete(cle);
      this.envoyer(cle, valeur);
    }, this.delaiEnvoi);
    this.envoisEnAttente.set(cle, { minuteur, valeur });
  }

  private envoyerTout(): void {
    for (const [cle, { minuteur, valeur }] of this.envoisEnAttente) {
      clearTimeout(minuteur);
      this.envoyer(cle, valeur);
    }
    this.envoisEnAttente.clear();
  }

  private envoyer(cle: string, valeur: unknown): void {
    const corps = JSON.stringify(valeur);
    fetch(`/api/donnees/${encodeURIComponent(cle)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: corps,
      // keepalive : la requête part même si la page se ferme (limité à 64 Ko par le navigateur).
      keepalive: corps.length < 60_000,
    }).catch(() => {
      // Serveur arrêté entre-temps : la copie locale reste à jour, rien n'est perdu.
    });
  }
}

/** Une collection vide (liste vide, objet vide, null) ne compte pas comme des données. */
function aDuContenu(valeur: unknown): boolean {
  if (valeur === null || valeur === undefined) return false;
  if (Array.isArray(valeur)) return valeur.length > 0;
  if (typeof valeur === 'object') return Object.keys(valeur).length > 0;
  return true;
}
