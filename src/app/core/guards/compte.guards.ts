import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { LIBELLES_ROLE, Role } from '../../models/compte.model';
import { CompteService } from '../compte.service';
import { NotificationService } from '../notification.service';

/**
 * Seulement un chemin interne (« /commande », pas « //site.example » ni « https://… ») :
 * la page de connexion ne doit jamais renvoyer vers un autre site (redirection ouverte).
 */
export function retourSur(url: string | null | undefined): string | null {
  if (!url || !url.startsWith('/') || url.startsWith('//') || url.startsWith('/\\')) return null;
  return url;
}

function versLaConnexion(router: Router, url: string, message: string): UrlTree {
  inject(NotificationService).afficher({ titre: message });
  return router.createUrlTree(['/connexion'], { queryParams: { retour: url } });
}

/**
 * Page réservée à un rôle. Sans connexion : page de connexion, puis retour ici.
 * Avec un autre rôle : retour à son propre espace (un livreur ne voit pas l'atelier).
 */
export function roleRequis(role: Role, messageConnexion: string): CanActivateFn {
  return (_route, etat) => {
    const comptes = inject(CompteService);
    const router = inject(Router);
    const profil = comptes.profil();
    if (!profil) return versLaConnexion(router, etat.url, messageConnexion);
    if (profil.role === role) return true;
    inject(NotificationService).afficher({
      titre: `Cette page est réservée à l’espace ${LIBELLES_ROLE[role].toLowerCase()}.`,
      texte: `Vous êtes connecté avec un compte ${LIBELLES_ROLE[profil.role].toLowerCase()}.`,
    });
    return router.createUrlTree([comptes.pageDAccueil(profil.role)]);
  };
}

export const clientRequis = roleRequis('client', 'Connectez-vous pour commander et suivre vos commandes.');
export const livreurRequis = roleRequis('livreur', 'Connectez-vous avec votre compte livreur.');
export const adminRequis = roleRequis('admin', 'Connectez-vous avec le compte de l’atelier.');

/** Déjà connecté : pas de page de connexion ni d'inscription, on va directement à son espace. */
export const invitesSeulement: CanActivateFn = () => {
  const comptes = inject(CompteService);
  const role = comptes.role();
  return role ? inject(Router).createUrlTree([comptes.pageDAccueil(role)]) : true;
};

/** Panier : visiteurs et clients seulement. L'atelier et les livreurs ne commandent pas. */
export const acheteursSeulement: CanActivateFn = () => {
  const comptes = inject(CompteService);
  const role = comptes.role();
  if (comptes.peutAcheter() || !role) return true;
  inject(NotificationService).afficher({
    titre: 'Le panier est réservé aux clients.',
    texte: `Vous êtes connecté avec un compte ${LIBELLES_ROLE[role].toLowerCase()}.`,
  });
  return inject(Router).createUrlTree([comptes.pageDAccueil(role)]);
};
