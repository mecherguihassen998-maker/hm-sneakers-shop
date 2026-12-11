import { inject } from '@angular/core';
import { DonneesDeLaBase, StockageService } from './stockage.service';

/** Au-delà, on démarre sans la base plutôt que de faire attendre le visiteur. */
const DELAI_MAX_MS = 1500;

/**
 * Lancé une fois au démarrage (provideAppInitializer dans app.config.ts),
 * avant que la première page s'affiche.
 *
 * Si le serveur SQLite répond (`npm run serveur`), ses données sont chargées et chaque
 * changement y sera enregistré. Sinon (serveur arrêté, site statique sur Render),
 * l'application démarre comme avant, avec le localStorage seul.
 */
export async function brancherLaBaseDeDonnees(): Promise<void> {
  const stockage = inject(StockageService);
  const donnees = await chargerDonnees();
  if (donnees) stockage.brancherBase(donnees);
}

async function chargerDonnees(): Promise<DonneesDeLaBase | null> {
  try {
    const reponse = await fetch('/api/donnees', {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(DELAI_MAX_MS),
    });
    // Sur Render, /api/donnees renvoie la page index.html : ce n'est pas du JSON, on l'ignore.
    const estDuJson = reponse.headers.get('content-type')?.includes('application/json') ?? false;
    if (!reponse.ok || !estDuJson) return null;
    const donnees: unknown = await reponse.json();
    return donnees && typeof donnees === 'object' && !Array.isArray(donnees)
      ? (donnees as DonneesDeLaBase)
      : null;
  } catch {
    return null;
  }
}
