import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CompteService } from '../../core/compte.service';
import { retourSur } from '../../core/guards/compte.guards';
import { NotificationService } from '../../core/notification.service';
import { IconeComponent } from '../../shared/components/icone.component';
import { telephoneTunisienValidator } from '../../shared/validators/carte.validators';

type Champ = 'prenom' | 'nom' | 'email' | 'telephone' | 'motDePasse' | 'confirmation' | 'conditions';

const MESSAGES: Record<Champ, Record<string, string>> = {
  prenom: { required: 'Indiquez votre prénom.' },
  nom: { required: 'Indiquez votre nom.' },
  email: {
    required: 'Indiquez votre adresse e-mail.',
    email: 'Cette adresse ne semble pas complète, par exemple nom@exemple.tn.',
    dejaPrise: 'Un compte existe déjà avec cette adresse. Connectez-vous plutôt.',
  },
  telephone: {
    required: 'Indiquez un numéro : le livreur vous appelle avant de passer.',
    telephone: 'Le numéro doit contenir 8 chiffres, par exemple 22 123 456.',
  },
  motDePasse: {
    required: 'Choisissez un mot de passe.',
    robustesse: 'Au moins 8 caractères, dont une lettre et un chiffre.',
  },
  confirmation: {
    required: 'Retapez le mot de passe.',
    different: 'Les deux mots de passe ne sont pas identiques.',
  },
  conditions: { required: 'Acceptez les conditions de vente pour créer un compte.' },
};

function motDePasseRobuste(): ValidatorFn {
  return (controle: AbstractControl<string>): ValidationErrors | null => {
    const valeur = controle.value ?? '';
    if (!valeur) return null;
    return valeur.length >= 8 && /[a-zA-Z]/.test(valeur) && /\d/.test(valeur) ? null : { robustesse: true };
  };
}

/** Création d'un compte client (les comptes livreur et atelier sont créés par l'équipe, jamais ici). */
@Component({
  selector: 'app-inscription',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, IconeComponent],
  templateUrl: './inscription.page.html',
})
export class InscriptionPage {
  readonly retour = input<string>();

  private readonly comptes = inject(CompteService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly formulaire = this.fb.group({
    prenom: ['', [Validators.required]],
    nom: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    telephone: ['', [Validators.required, telephoneTunisienValidator()]],
    motDePasse: ['', [Validators.required, motDePasseRobuste()]],
    confirmation: ['', [Validators.required]],
    conditions: [false, [Validators.requiredTrue]],
  });
  protected readonly resume = signal<string | null>(null);
  protected readonly envoiEnCours = signal(false);

  constructor() {
    const { motDePasse, confirmation } = this.formulaire.controls;
    const verifier = () => {
      const erreurs = { ...(confirmation.errors ?? {}) };
      delete erreurs['different'];
      if (confirmation.value && confirmation.value !== motDePasse.value) erreurs['different'] = true;
      confirmation.setErrors(Object.keys(erreurs).length ? erreurs : null);
    };
    motDePasse.valueChanges.subscribe(verifier);
    confirmation.valueChanges.subscribe(verifier);
  }

  protected erreur(champ: Champ): string | null {
    const controle = this.formulaire.controls[champ];
    if (!controle.invalid || !controle.touched) return null;
    const cle = Object.keys(controle.errors ?? {})[0];
    return MESSAGES[champ][cle] ?? null;
  }

  protected async creer(): Promise<void> {
    const email = this.formulaire.controls.email;
    if (email.valid && this.comptes.emailPris(email.value)) email.setErrors({ dejaPrise: true });
    if (this.formulaire.invalid) {
      this.formulaire.markAllAsTouched();
      const n = (Object.keys(MESSAGES) as Champ[]).filter((c) => this.formulaire.controls[c].invalid).length;
      this.resume.set(`Il reste ${n} champ${n > 1 ? 's' : ''} à corriger.`);
      queueMicrotask(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    this.envoiEnCours.set(true);
    const { prenom, nom, telephone, motDePasse } = this.formulaire.getRawValue();
    const resultat = await this.comptes.inscrire({ prenom, nom, email: email.value, telephone, motDePasse });
    this.envoiEnCours.set(false);
    if (!resultat.ok) {
      this.resume.set(resultat.message);
      return;
    }
    this.notifications.afficher({ titre: `Bienvenue chez HM Sneakers, ${prenom}. Votre compte est créé.` });
    void this.router.navigateByUrl(retourSur(this.retour()) ?? '/catalogue');
  }
}
