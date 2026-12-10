import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { map, takeWhile, timer } from 'rxjs';
import { CommandeService } from '../../core/commande.service';
import { HORLOGE } from '../../core/horloge';
import { PaiementService } from '../../core/paiement.service';
import { Commande } from '../../models/commande.model';
import { IconeComponent } from '../../shared/components/icone.component';
import { TndPipe } from '../../shared/pipes/tnd.pipe';
import {
  cvvValidator,
  expirationValidator,
  grouperParQuatre,
  numeroCarteValidator,
} from '../../shared/validators/carte.validators';

type EtatPaiement = 'saisie' | 'verification' | 'acceptee' | 'refusee' | 'expiree';
type ChampCarte = 'numero' | 'expiration' | 'cvv';

const SEUIL_URGENCE_MS = 2 * 60 * 1000;
const DELAI_RETOUR_BOUTIQUE_MS = 1_600;

const MESSAGES: Record<ChampCarte, Record<string, string>> = {
  numero: {
    required: 'Saisissez le numéro de votre carte.',
    longueurCarte: 'Le numéro doit contenir 16 chiffres.',
    luhn: 'Ce numéro de carte n’est pas valide. Vérifiez les chiffres.',
  },
  expiration: {
    required: 'Saisissez la date d’expiration.',
    formatExpiration: 'Utilisez le format MM/AA, par exemple 08/28.',
    carteExpiree: 'Cette carte est expirée.',
  },
  cvv: {
    required: 'Saisissez le cryptogramme au dos de la carte.',
    formatCvv: 'Le cryptogramme contient 3 chiffres.',
  },
};

/**
 * « Atlas Pay », passerelle simulée sur sa propre route.
 * Compte à rebours de 15 minutes construit sur un timer RxJS ;
 * à zéro, la commande passe en « Expirée » et le stock est libéré.
 */
@Component({
  selector: 'app-passerelle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, TndPipe, IconeComponent],
  templateUrl: './passerelle.page.html',
  styleUrl: './passerelle.page.scss',
})
export class PasserellePage {
  private readonly commandes = inject(CommandeService);
  private readonly paiement = inject(PaiementService);
  private readonly router = inject(Router);
  private readonly maintenant = inject(HORLOGE);
  private readonly fb = inject(FormBuilder).nonNullable;

  readonly commandeId = input.required<string>();

  protected readonly commande = computed<Commande | undefined>(() =>
    this.commandes.trouver(this.commandeId()),
  );

  protected readonly etat = signal<EtatPaiement>('saisie');
  protected readonly derniersChiffres = signal('');
  protected readonly dejaEnCours = signal(false);

  protected readonly formulaire = this.fb.group({
    numero: ['', [Validators.required, numeroCarteValidator()]],
    expiration: ['', [Validators.required, expirationValidator(this.maintenant)]],
    cvv: ['', [Validators.required, cvvValidator()]],
  });

  /** Millisecondes restantes, recalculées chaque seconde par un timer RxJS. */
  protected readonly restant = toSignal(
    timer(0, 1_000).pipe(
      map(() => Math.max(0, (this.commande()?.expireLe ?? 0) - this.maintenant())),
      takeWhile((ms) => ms > 0, true),
    ),
    { initialValue: 15 * 60 * 1000 },
  );
  protected readonly urgent = computed(() => this.restant() < SEUIL_URGENCE_MS);
  protected readonly minuteur = computed(() => {
    const secondes = Math.ceil(this.restant() / 1000);
    return `${Math.floor(secondes / 60)}:${String(secondes % 60).padStart(2, '0')}`;
  });

  constructor() {
    effect(() => {
      if (this.commande()?.statut === 'REFUSEE' && this.etat() === 'saisie') this.etat.set('refusee');
    });
    effect(() => {
      if (this.restant() > 0) return;
      const commande = this.commande();
      if (commande && this.commandes.estEnAttenteDePaiement(commande)) {
        this.commandes.changerStatut(commande.id, 'EXPIREE');
      }
      this.etat.set('expiree');
    });
  }

  protected erreur(champ: ChampCarte): string | null {
    const controle = this.formulaire.controls[champ];
    if (!controle.invalid || !controle.touched) return null;
    return MESSAGES[champ][Object.keys(controle.errors ?? {})[0]] ?? null;
  }

  protected formaterNumero(evenement: Event): void {
    const champ = evenement.target as HTMLInputElement;
    this.formulaire.controls.numero.setValue(grouperParQuatre(champ.value));
  }

  protected formaterExpiration(evenement: Event): void {
    const chiffres = (evenement.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 4);
    const valeur = chiffres.length > 2 ? `${chiffres.slice(0, 2)}/${chiffres.slice(2)}` : chiffres;
    this.formulaire.controls.expiration.setValue(valeur);
  }

  protected async payer(): Promise<void> {
    const commande = this.commande();
    if (!commande) return;
    if (this.paiement.estEnCours(commande)) {
      this.dejaEnCours.set(true);
      return;
    }
    if (this.formulaire.invalid) {
      this.formulaire.markAllAsTouched();
      return;
    }
    this.etat.set('verification');
    const resultat = await this.paiement.payer(commande, this.formulaire.getRawValue());
    this.formulaire.reset();
    this.dejaEnCours.set(false);

    if (resultat.statut === 'expiree') {
      this.etat.set('expiree');
      return;
    }
    this.derniersChiffres.set(resultat.derniersChiffres);
    this.etat.set(resultat.statut);
    if (resultat.statut === 'acceptee') {
      setTimeout(() => this.router.navigate(['/confirmation', commande.id]), DELAI_RETOUR_BOUTIQUE_MS);
    }
  }

  protected reessayer(): void {
    this.paiement.reessayer(this.commandeId());
    this.etat.set('saisie');
  }
}
