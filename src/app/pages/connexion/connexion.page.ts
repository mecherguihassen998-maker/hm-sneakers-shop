import { ChangeDetectionStrategy, Component, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CompteService } from '../../core/compte.service';
import { retourSur } from '../../core/guards/compte.guards';
import { mouvementReduit } from '../../core/mouvement';
import { NotificationService } from '../../core/notification.service';
import { COMPTES_DEMO, CompteDemo } from '../../data/comptes-demo.data';
import { LIBELLES_ROLE, nomComplet } from '../../models/compte.model';
import { IconeComponent } from '../../shared/components/icone.component';

/** Connexion par e-mail, comme chez Darna. Chaque rôle arrive dans son propre espace. */
@Component({
  selector: 'app-connexion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, IconeComponent],
  templateUrl: './connexion.page.html',
})
export class ConnexionPage {
  /** Page demandée avant la connexion (?retour=/commande). */
  readonly retour = input<string>();

  private readonly comptes = inject(CompteService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly formulaire = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    motDePasse: ['', [Validators.required]],
  });
  protected readonly erreur = signal<string | null>(null);
  protected readonly envoiEnCours = signal(false);
  protected readonly comptesDemo = COMPTES_DEMO;
  protected readonly libellesRole = LIBELLES_ROLE;
  protected readonly nomComplet = nomComplet;

  private readonly fiche = viewChild.required<ElementRef<HTMLElement>>('fiche');

  protected remplir(demo: CompteDemo): void {
    this.formulaire.setValue({ email: demo.email, motDePasse: demo.motDePasse });
    this.erreur.set(null);
  }

  protected async connecter(): Promise<void> {
    if (this.formulaire.invalid) {
      this.formulaire.markAllAsTouched();
      this.signalerErreur('Indiquez votre adresse e-mail et votre mot de passe.');
      return;
    }
    this.envoiEnCours.set(true);
    const { email, motDePasse } = this.formulaire.getRawValue();
    const resultat = await this.comptes.connecter(email, motDePasse);
    this.envoiEnCours.set(false);
    if (!resultat.ok) {
      this.formulaire.controls.motDePasse.reset();
      this.signalerErreur(resultat.message);
      return;
    }
    this.notifications.afficher({ titre: `Bonjour ${resultat.profil.prenom}, vous êtes connecté.` });
    const demandee = retourSur(this.retour());
    const accueil = this.comptes.pageDAccueil(resultat.profil.role);
    // Un client revient à la page demandée ; l'équipe va dans son espace.
    void this.router.navigateByUrl(resultat.profil.role === 'client' && demandee ? demandee : accueil);
  }

  /**
   * Retour d'erreur : la fiche fait « non » de la tête, une seule fois, puis le message s'affiche.
   * Rare (une erreur de saisie), donc une animation est permise ; supprimée en mouvement réduit.
   */
  private signalerErreur(message: string): void {
    this.erreur.set(message);
    if (mouvementReduit()) return;
    this.fiche().nativeElement.animate(
      { transform: ['translateX(0)', 'translateX(-6px)', 'translateX(5px)', 'translateX(-3px)', 'translateX(0)'] },
      { duration: 320, easing: 'cubic-bezier(0.25, 1, 0.5, 1)' },
    );
  }
}
