import { Injectable, InjectionToken, inject } from '@angular/core';
import { firstValueFrom, timer } from 'rxjs';
import { Commande } from '../models/commande.model';
import { CommandeService } from './commande.service';
import { HORLOGE } from './horloge';

/** Cartes de l'environnement de test, comme chez un vrai prestataire. */
export const CARTE_ACCEPTEE = '4242424242424242';
export const CARTE_REFUSEE = '4000000000000002';

export const DUREE_VERIFICATION_MS = new InjectionToken<number>('DUREE_VERIFICATION_MS', {
  providedIn: 'root',
  factory: () => 1_800,
});

export interface DonneesCarte {
  readonly numero: string;
  readonly expiration: string;
  readonly cvv: string;
}

export type ResultatPaiement =
  | { readonly statut: 'acceptee'; readonly derniersChiffres: string; readonly commande: Commande }
  | { readonly statut: 'refusee'; readonly derniersChiffres: string; readonly commande: Commande }
  | { readonly statut: 'expiree'; readonly commande: Commande };

/**
 * Passerelle de paiement simulée (« Atlas Pay »).
 *
 * - Idempotence : une clé par commande et par essai. Un deuxième clic sur « Payer »
 *   reçoit la même promesse au lieu de créer un deuxième paiement.
 * - Le numéro de carte ne quitte jamais cette méthode : seuls le résultat
 *   et les 4 derniers chiffres sont enregistrés.
 * - Limite assumée : tout se passe dans le navigateur. Une vraie boutique attendrait
 *   la confirmation du serveur de la passerelle (webhook) avant de marquer « Payée ».
 */
@Injectable({ providedIn: 'root' })
export class PaiementService {
  private readonly commandes = inject(CommandeService);
  private readonly maintenant = inject(HORLOGE);
  private readonly dureeVerification = inject(DUREE_VERIFICATION_MS);
  private readonly paiementsEnCours = new Map<string, Promise<ResultatPaiement>>();

  cleIdempotence(commande: Commande): string {
    return `${commande.id}#${commande.tentatives.length + 1}`;
  }

  estEnCours(commande: Commande): boolean {
    return this.paiementsEnCours.has(this.cleIdempotence(commande));
  }

  payer(commande: Commande, carte: DonneesCarte): Promise<ResultatPaiement> {
    const cle = this.cleIdempotence(commande);
    const dejaLance = this.paiementsEnCours.get(cle);
    if (dejaLance) return dejaLance;

    const paiement = this.traiter(commande.id, normaliserNumero(carte.numero)).finally(() =>
      this.paiementsEnCours.delete(cle),
    );
    this.paiementsEnCours.set(cle, paiement);
    return paiement;
  }

  /** Après un refus, le client peut réessayer tant que la session n'a pas expiré. */
  reessayer(commandeId: string): Commande {
    return this.commandes.changerStatut(commandeId, 'VALIDEE');
  }

  private async traiter(commandeId: string, numero: string): Promise<ResultatPaiement> {
    await firstValueFrom(timer(this.dureeVerification));
    const commande = this.commandes.trouver(commandeId)!;
    if (this.commandes.delaiDepasse(commande)) {
      return { statut: 'expiree', commande: this.commandes.changerStatut(commandeId, 'EXPIREE') };
    }
    const derniersChiffres = numero.slice(-4);
    const statut = numero === CARTE_ACCEPTEE ? 'acceptee' : 'refusee';
    this.commandes.enregistrerTentative(commandeId, {
      derniersChiffres,
      resultat: statut,
      le: this.maintenant(),
    });
    const vers = statut === 'acceptee' ? 'PAYEE' : 'REFUSEE';
    return { statut, derniersChiffres, commande: this.commandes.changerStatut(commandeId, vers) };
  }
}

export function normaliserNumero(numero: string): string {
  return numero.replace(/\D/g, '');
}
