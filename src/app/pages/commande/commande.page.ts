import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommandeService } from '../../core/commande.service';
import { CompteService } from '../../core/compte.service';
import { nomComplet } from '../../models/compte.model';
import { EtapesCommandeComponent } from '../../shared/components/etapes-commande.component';
import { IconeComponent } from '../../shared/components/icone.component';
import { RecapPanierComponent } from '../../shared/components/recap-panier.component';
import { telephoneTunisienValidator } from '../../shared/validators/carte.validators';

type Champ = 'nomComplet' | 'adresse' | 'ville' | 'telephone';

const MESSAGES: Record<Champ, Record<string, string>> = {
  nomComplet: {
    required: 'Indiquez votre nom complet.',
    minlength: 'Votre nom doit contenir au moins 3 caractères.',
  },
  adresse: {
    required: 'Indiquez l’adresse de livraison.',
    minlength: 'Ajoutez le numéro et la rue pour que le livreur vous trouve.',
  },
  ville: { required: 'Indiquez votre ville.' },
  telephone: {
    required: 'Indiquez un numéro pour que le livreur puisse vous appeler.',
    telephone: 'Le numéro doit contenir 8 chiffres, par exemple 22 123 456.',
  },
};

/** Formulaire réactif de livraison, avec des messages d'erreur en français sous chaque champ. */
@Component({
  selector: 'app-commande',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, RecapPanierComponent, EtapesCommandeComponent, IconeComponent],
  templateUrl: './commande.page.html',
  styleUrl: './commande.page.scss',
})
export class CommandePage {
  private readonly commandes = inject(CommandeService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly formulaire = this.fb.group({
    nomComplet: ['', [Validators.required, Validators.minLength(3)]],
    adresse: ['', [Validators.required, Validators.minLength(8)]],
    ville: ['', [Validators.required]],
    telephone: ['', [Validators.required, telephoneTunisienValidator()]],
  });

  protected readonly resumeErreurs = signal<string | null>(null);

  constructor() {
    const adresse = this.commandes.adresse();
    const profil = inject(CompteService).profil();
    if (adresse) this.formulaire.setValue({ ...adresse });
    // Premier achat : le nom et le téléphone du compte sont déjà connus, on ne les redemande pas.
    else if (profil) this.formulaire.patchValue({ nomComplet: nomComplet(profil), telephone: profil.telephone });
  }

  protected erreur(champ: Champ): string | null {
    const controle = this.formulaire.controls[champ];
    if (!controle.invalid || !controle.touched) return null;
    const cle = Object.keys(controle.errors ?? {})[0];
    return MESSAGES[champ][cle] ?? null;
  }

  protected continuer(): void {
    if (this.formulaire.invalid) {
      this.formulaire.markAllAsTouched();
      const n = (Object.keys(MESSAGES) as Champ[]).filter((c) => this.formulaire.controls[c].invalid).length;
      this.resumeErreurs.set(`Il reste ${n} champ${n > 1 ? 's' : ''} à corriger.`);
      document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    const valeur = this.formulaire.getRawValue();
    this.commandes.enregistrerAdresse({ ...valeur, telephone: valeur.telephone.replace(/\s/g, '') });
    void this.router.navigateByUrl('/paiement');
  }
}
