import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommandeService } from '../../core/commande.service';
import { CompteService } from '../../core/compte.service';
import { NotificationService } from '../../core/notification.service';
import { TransitionVueService } from '../../core/transition-vue.service';
import { nomComplet } from '../../models/compte.model';
import { Commande, LIBELLES_PASSAGE, LIBELLES_STATUT, ResultatPassage } from '../../models/commande.model';
import { IconeComponent } from '../../shared/components/icone.component';
import { TndPipe } from '../../shared/pipes/tnd.pipe';

function memeJour(a: number, b: number): boolean {
  return new Date(a).toDateString() === new Date(b).toDateString();
}

/**
 * La tournée du livreur, pensée pour un téléphone : il ne voit que les colis qu'on lui a confiés,
 * appelle le client d'un geste et note chaque passage (livré, absent, refus).
 */
@Component({
  selector: 'app-livreur',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, TndPipe, IconeComponent],
  templateUrl: './livreur.page.html',
  styleUrl: './livreur.page.scss',
})
export class LivreurPage {
  protected readonly commandes = inject(CommandeService);
  private readonly comptes = inject(CompteService);
  private readonly notifications = inject(NotificationService);
  private readonly transitions = inject(TransitionVueService);

  protected readonly aujourdhui = Date.now();
  protected readonly libellesPassage = LIBELLES_PASSAGE;
  protected readonly libellesStatut = LIBELLES_STATUT;
  protected readonly nom = computed(() => {
    const profil = this.comptes.profil();
    return profil ? nomComplet(profil) : '';
  });
  /** Colis dont on demande confirmation avant de noter un refus (action sans retour). */
  protected readonly refusOuvert = signal<string | null>(null);

  protected readonly aEncaisser = computed(() =>
    this.commandes.tournee().reduce((somme, c) => somme + this.commandes.montantAEncaisser(c), 0),
  );

  /** Les passages du jour de ce livreur, du plus récent au plus ancien, avec la commande concernée. */
  protected readonly passagesDuJour = computed(() => {
    const moi = this.comptes.profil()?.id;
    return this.commandes
      .commandes()
      .flatMap((commande) => commande.passages.map((passage) => ({ commande, passage })))
      .filter(({ passage }) => passage.livreurId === moi && memeJour(passage.le, this.aujourdhui))
      .sort((a, b) => b.passage.le - a.passage.le);
  });
  protected readonly encaisseDuJour = computed(() =>
    this.passagesDuJour().reduce((somme, { passage }) => somme + passage.montantEncaisse, 0),
  );

  protected absences(commande: Commande): number {
    return commande.passages.filter((p) => p.resultat === 'absent').length;
  }

  protected articles(commande: Commande): string {
    return commande.lignes
      .map((l) => `${l.nom}${l.taille ? ' · ' + l.taille : ''} × ${l.quantite}`)
      .join(', ');
  }

  protected montantEnDinars(commande: Commande): string {
    return (this.commandes.montantAEncaisser(commande) / 1000).toFixed(3).replace('.', ',');
  }

  protected noter(commande: Commande, resultat: ResultatPassage, saisie?: string): void {
    const montant = Math.round(Number((saisie ?? '0').replace(',', '.')) * 1000);
    if (resultat === 'livre' && (!Number.isFinite(montant) || montant < 0)) {
      this.notifications.afficher({ titre: 'Indiquez le montant encaissé, par exemple 296,000.' });
      return;
    }
    // La mise à jour tourne dans la transition (plus tard) : elle gère elle-même ses refus.
    this.transitions.executer(() => {
      try {
        const apres = this.commandes.enregistrerPassage(commande.id, resultat, montant);
        this.refusOuvert.set(null);
        this.notifications.afficher({
          titre: `${commande.numero} : ${LIBELLES_PASSAGE[resultat].toLowerCase()}.`,
          texte: `Statut : ${LIBELLES_STATUT[apres.statut]}.`,
        });
      } catch (erreur) {
        if (!(erreur instanceof Error)) throw erreur;
        this.notifications.afficher({ titre: erreur.message });
      }
    });
  }
}
