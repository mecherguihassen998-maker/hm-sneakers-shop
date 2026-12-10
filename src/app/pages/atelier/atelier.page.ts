import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommandeService } from '../../core/commande.service';
import { CompteService } from '../../core/compte.service';
import { NotificationService } from '../../core/notification.service';
import { TransitionVueService } from '../../core/transition-vue.service';
import { nomComplet } from '../../models/compte.model';
import {
  Commande,
  LIBELLES_APPEL,
  LIBELLES_PASSAGE,
  LIBELLES_STATUT,
  ResultatAppel,
  StatutCommande,
} from '../../models/commande.model';
import { TndPipe } from '../../shared/pipes/tnd.pipe';

interface Colonne {
  readonly id: string;
  readonly titre: string;
  readonly aide: string;
  readonly statuts: readonly StatutCommande[];
  readonly limite?: number;
}

/** Le tableau suit le cycle de vie : une colonne par étape où l'atelier doit agir. */
const COLONNES: readonly Colonne[] = [
  { id: 'confirmer', titre: 'À confirmer', aide: 'Paiement à la livraison : appeler le client.', statuts: ['A_CONFIRMER'] },
  { id: 'preparer', titre: 'À préparer', aide: 'Payées par carte, prêtes à partir en préparation.', statuts: ['PAYEE'] },
  { id: 'preparation', titre: 'En préparation', aide: 'Contrôler la paire, puis la confier à un livreur.', statuts: ['EN_PREPARATION'] },
  { id: 'livreur', titre: 'Chez le livreur', aide: 'Le livreur note chaque passage depuis sa tournée.', statuts: ['EXPEDIEE'] },
  { id: 'terminees', titre: 'Terminées', aide: 'Les douze dernières.', statuts: ['LIVREE', 'RETOURNEE', 'ANNULEE', 'EXPIREE'], limite: 12 },
];

const TON: Partial<Record<StatutCommande, string>> = {
  LIVREE: 'badge--success',
  RETOURNEE: 'badge--warning',
  ANNULEE: '',
  EXPIREE: '',
};

/**
 * L'atelier (back-office de l'équipe), comme celui de Darna : appels de confirmation,
 * préparation, expédition vers un livreur, annulation. Chaque action passe par la table
 * des transitions ; une commande qui change d'étape traverse le tableau (View Transitions).
 */
@Component({
  selector: 'app-atelier',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, TndPipe],
  templateUrl: './atelier.page.html',
  styleUrl: './atelier.page.scss',
})
export class AtelierPage {
  protected readonly commandes = inject(CommandeService);
  protected readonly comptes = inject(CompteService);
  private readonly notifications = inject(NotificationService);
  private readonly transitions = inject(TransitionVueService);

  protected readonly colonnes = COLONNES;
  protected readonly libelles = LIBELLES_STATUT;
  protected readonly libellesAppel = LIBELLES_APPEL;
  protected readonly libellesPassage = LIBELLES_PASSAGE;
  protected readonly tons = TON;
  protected readonly nomComplet = nomComplet;

  /** Livreur choisi pour chaque commande en préparation (le premier par défaut). */
  private readonly choixLivreur = signal<Record<string, string>>({});
  protected readonly annulationOuverte = signal<string | null>(null);

  private readonly passees = computed(() => this.commandes.commandes().filter((c) => c.statut !== 'PANIER'));

  protected readonly parColonne = computed(() => {
    const toutes = this.passees();
    return Object.fromEntries(
      COLONNES.map((col) => {
        const liste = toutes.filter((c) => col.statuts.includes(c.statut));
        return [col.id, col.limite ? liste.slice(0, col.limite) : [...liste].reverse()];
      }),
    ) as Record<string, readonly Commande[]>;
  });

  protected readonly enAttenteDePaiement = computed(
    () => this.passees().filter((c) => this.commandes.estEnAttenteDePaiement(c)).length,
  );
  protected readonly encaisseParLesLivreurs = computed(() =>
    this.passees().reduce((somme, c) => somme + c.passages.reduce((s, p) => s + p.montantEncaisse, 0), 0),
  );
  protected readonly payeParCarte = computed(() =>
    this.passees()
      .filter((c) => c.modePaiement === 'carte' && c.historique.some((e) => e.statut === 'PAYEE'))
      .filter((c) => c.statut !== 'ANNULEE' && c.statut !== 'RETOURNEE')
      .reduce((somme, c) => somme + c.total, 0),
  );

  protected livreurChoisi(commande: Commande): string {
    return this.choixLivreur()[commande.id] ?? this.comptes.livreurs()[0]?.id ?? '';
  }

  protected choisirLivreur(commande: Commande, livreurId: string): void {
    this.choixLivreur.update((choix) => ({ ...choix, [commande.id]: livreurId }));
  }

  protected nomDuLivreur(commande: Commande): string {
    const livreur = this.comptes.trouver(commande.livreurId);
    return livreur ? nomComplet(livreur) : '—';
  }

  protected sansReponse(commande: Commande): number {
    return commande.appels.filter((a) => a.resultat === 'injoignable').length;
  }

  protected absences(commande: Commande): number {
    return commande.passages.filter((p) => p.resultat === 'absent').length;
  }

  protected encaisse(commande: Commande): number {
    return commande.passages.reduce((somme, p) => somme + p.montantEncaisse, 0);
  }

  protected nombreArticles(commande: Commande): number {
    return commande.lignes.reduce((n, l) => n + l.quantite, 0);
  }

  protected appeler(commande: Commande, resultat: ResultatAppel): void {
    this.agir(commande, () => this.commandes.noterAppel(commande.id, resultat), LIBELLES_APPEL[resultat]);
  }

  protected preparer(commande: Commande): void {
    this.agir(commande, () => this.commandes.mettreEnPreparation(commande.id), 'Mise en préparation');
  }

  protected expedier(commande: Commande): void {
    const livreurId = this.livreurChoisi(commande);
    this.agir(commande, () => this.commandes.expedier(commande.id, livreurId), `Confiée à ${this.nomDuLivreurId(livreurId)}`);
  }

  protected annuler(commande: Commande): void {
    this.agir(commande, () => this.commandes.annulerParLAtelier(commande.id), 'Annulée, articles remis en stock');
  }

  private nomDuLivreurId(id: string): string {
    const livreur = this.comptes.trouver(id);
    return livreur ? nomComplet(livreur) : 'un livreur';
  }

  /** Toute action : dans une transition de vue, avec un message, et un refus lisible si la table dit non. */
  private agir(commande: Commande, action: () => Commande, resume: string): void {
    this.transitions.executer(() => {
      try {
        const apres = action();
        this.annulationOuverte.set(null);
        this.notifications.afficher({
          titre: `${commande.numero} : ${resume}.`,
          texte: `Statut : ${LIBELLES_STATUT[apres.statut]}.`,
        });
      } catch (erreur) {
        if (!(erreur instanceof Error)) throw erreur;
        this.notifications.afficher({ titre: erreur.message });
      }
    });
  }
}
