import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NotificationService } from '../core/notification.service';
import { IconeComponent } from '../shared/components/icone.component';

@Component({
  selector: 'app-notifications',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, IconeComponent],
  template: `
    <div class="pile" aria-live="polite" aria-atomic="false">
      @for (n of service.notifications(); track n.id) {
        <div class="toast" role="status" animate.enter="toast--entre" animate.leave="toast--sort">
          <div class="toast__texte">
            <p class="toast__titre">{{ n.titre }}</p>
            @if (n.texte) { <p class="toast__detail">{{ n.texte }}</p> }
          </div>
          @if (n.lien) {
            <a class="toast__lien" [routerLink]="n.lien.route" (click)="service.fermer(n.id)">{{ n.lien.libelle }}</a>
          }
          @if (n.action) {
            <button type="button" class="toast__lien" (click)="n.action.executer(); service.fermer(n.id)">
              {{ n.action.libelle }}</button>
          }
          <button type="button" class="toast__fermer" aria-label="Fermer le message" (click)="service.fermer(n.id)">
            <app-icone nom="fermer" [taille]="16" />
          </button>
        </div>
      }
    </div>
  `,
  styleUrl: './notifications.component.scss',
})
export class NotificationsComponent {
  protected readonly service = inject(NotificationService);
}
