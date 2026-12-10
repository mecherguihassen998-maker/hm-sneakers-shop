import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Bandeau obligatoire sur toutes les pages, jamais refermable. */
@Component({
  selector: 'app-bandeau',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="bandeau" role="note">
      <strong>Site pédagogique — aucun paiement réel.</strong>
      <span class="bandeau__projet">Projet M1 E-commerce &amp; Cybernétique.</span>
    </p>
  `,
  styles: `
    .bandeau {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: var(--s-3);
      min-height: var(--banner-h);
      padding: var(--s-1) var(--gutter);
      background: var(--c-inv-ground);
      color: var(--c-inv-ink);
      font-family: var(--font-spec);
      font-stretch: var(--wd-spec);
      font-size: var(--t-micro);
      letter-spacing: var(--tr-micro);
      text-transform: uppercase;
      text-align: center;
    }
    strong { font-weight: var(--w-medium); }
    .bandeau__projet { color: var(--c-inv-muted); }
    @media (max-width: 560px) { .bandeau__projet { display: none; } }
  `,
})
export class BandeauComponent {}
