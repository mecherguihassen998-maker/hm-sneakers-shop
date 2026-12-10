import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Pictogrammes au trait, dessinés pour la maison (aucun emoji, aucune police d'icônes). */
const TRACES = {
  sac: 'M5 8h14l-1 12H6L5 8Zm4 0V6a3 3 0 0 1 6 0v2',
  plus: 'M12 5v14M5 12h14',
  moins: 'M5 12h14',
  fermer: 'M6 6l12 12M18 6 6 18',
  fleche: 'M5 12h14m-5-5 5 5-5 5',
  retour: 'M19 12H5m5-5-5 5 5 5',
  coche: 'm5 12.5 4.5 4.5L19 7.5',
  alerte: 'M12 8v5m0 3.2v.3M10.3 3.9 2.6 17.2A2 2 0 0 0 4.3 20h15.4a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0Z',
  cadenas: 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z',
  recherche: 'm20 20-4.5-4.5M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z',
  compte: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0',
  camion: 'M3 6h11v10H3zM14 9h4l3 3.5V16h-7M7.5 18.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Zm11 0a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z',
  sortie: 'M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10',
  telephone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1Z',
} as const;

export type NomIcone = keyof typeof TRACES;

@Component({
  selector: 'app-icone',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', class: 'icone' },
  template: `
    <svg [attr.width]="taille()" [attr.height]="taille()" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" [attr.stroke-width]="epaisseur()" stroke-linecap="round" stroke-linejoin="round">
      <path [attr.d]="trace()" />
    </svg>
  `,
  styles: `:host { display: inline-flex; flex: none; }`,
})
export class IconeComponent {
  readonly nom = input.required<NomIcone>();
  readonly taille = input(20);
  readonly epaisseur = input(1.6);
  protected readonly trace = computed(() => TRACES[this.nom()]);
}
