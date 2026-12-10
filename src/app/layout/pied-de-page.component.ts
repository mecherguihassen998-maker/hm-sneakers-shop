import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-pied-de-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  templateUrl: './pied-de-page.component.html',
  styleUrl: './pied-de-page.component.scss',
})
export class PiedDePageComponent {}
