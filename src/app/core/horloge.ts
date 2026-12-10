import { InjectionToken } from '@angular/core';

/** L'heure courante passe par un jeton : les tests peuvent « avancer le temps ». */
export const HORLOGE = new InjectionToken<() => number>('HORLOGE', {
  providedIn: 'root',
  factory: () => () => Date.now(),
});
