/**
 * Ressorts de la bibliothèque Motion, lus dans les variables CSS de `_tokens.scss`
 * (`--spring-bump: 0.35 0.35` = rebond, durée en secondes).
 * Une seule source pour CSS et JS ; en « mouvement réduit », les tokens passent
 * d'eux-mêmes à un ressort sans rebond.
 */
export interface Ressort {
  readonly type: 'spring';
  readonly bounce: number;
  readonly duration: number;
}

export type NomRessort = 'default' | 'snappy' | 'drawer' | 'bump';

export function ressort(nom: NomRessort): Ressort {
  const valeur = getComputedStyle(document.documentElement).getPropertyValue(`--spring-${nom}`).trim();
  const [rebond, duree] = valeur.split(/\s+/).map(Number);
  return {
    type: 'spring',
    bounce: Number.isFinite(rebond) ? rebond : 0,
    duration: Number.isFinite(duree) ? duree : 0.3,
  };
}

export function mouvementReduit(): boolean {
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Où un geste lancé s'arrêterait (formule de décélération d'Apple, WWDC 2018) :
 * on choisit la position d'arrivée d'après cette projection, pas d'après le point de lâcher.
 */
export function projeter(vitessePxParSeconde: number, deceleration = 0.998): number {
  return ((vitessePxParSeconde / 1000) * deceleration) / (1 - deceleration);
}

/**
 * Motion n'est utile qu'au premier ajout ou au premier geste : on le charge à ce moment-là
 * (import dynamique, un fichier à part), pas au démarrage du site.
 */
let motion: Promise<typeof import('motion')> | null = null;
export function chargerMotion(): Promise<typeof import('motion')> {
  motion ??= import('motion');
  return motion;
}
