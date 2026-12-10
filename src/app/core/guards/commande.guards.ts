import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { CommandeService } from '../commande.service';
import { CompteService } from '../compte.service';
import { NotificationService } from '../notification.service';
import { PanierService } from '../panier.service';

/** Pas de formulaire de commande avec un panier vide. */
export const panierNonVideGuard: CanActivateFn = () => {
  if (!inject(PanierService).estVide()) return true;
  inject(NotificationService).afficher({
    titre: 'Votre panier est vide : ajoutez une paire avant de commander.',
  });
  return inject(Router).createUrlTree(['/panier']);
};

/** Pas de choix du paiement sans adresse de livraison. */
export const adresseRenseigneeGuard: CanActivateFn = () => {
  if (inject(CommandeService).adresse() !== null) return true;
  inject(NotificationService).afficher({
    titre: 'Renseignez d’abord votre adresse de livraison.',
  });
  return inject(Router).createUrlTree(['/commande']);
};

/** Pas de passerelle de paiement sans commande validée (en attente de paiement). */
export const commandeValideeGuard: CanActivateFn = (route) => {
  const commandes = inject(CommandeService);
  commandes.expirerLesCommandesEnRetard();
  const trouvee = commandes.trouver(route.paramMap.get('commandeId') ?? '');
  // Une commande d'un autre compte n'existe pas pour vous.
  const commande = trouvee && trouvee.clientId === inject(CompteService).profil()?.id ? trouvee : undefined;
  if (commande && commandes.estEnAttenteDePaiement(commande)) return true;
  if (commande) return inject(Router).createUrlTree(['/confirmation', commande.id]);
  inject(NotificationService).afficher({ titre: 'Aucune commande en attente de paiement.' });
  return inject(Router).createUrlTree(['/panier']);
};
