import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import {
  ApplicationConfig,
  LOCALE_ID,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  PreloadAllModules,
  provideRouter,
  withComponentInputBinding,
  withInMemoryScrolling,
  withPreloading,
  withViewTransitions,
} from '@angular/router';
import { routes } from './app.routes';
import { brancherLaBaseDeDonnees } from './core/base-de-donnees';

registerLocaleData(localeFr);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: LOCALE_ID, useValue: 'fr-FR' },
    // Base SQLite si le serveur tourne (npm run serveur), sinon localStorage seul, comme avant.
    provideAppInitializer(brancherLaBaseDeDonnees),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'top', anchorScrolling: 'enabled' }),
      // Les pages restent chargées à la demande, puis préchargées une fois l’accueil affiché :
      // le passage paiement → confirmation ne dépend pas du réseau.
      withPreloading(PreloadAllModules),
      // Passage d'une page à l'autre en fondu, et la photo d'une carte qui devient celle de la fiche
      // (même `view-transition-name`). Sauté en mouvement réduit (voir styles.scss).
      withViewTransitions({ skipInitialTransition: true }),
    ),
  ],
};
