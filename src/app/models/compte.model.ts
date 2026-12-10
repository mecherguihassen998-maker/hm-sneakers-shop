/**
 * Trois rôles, comme chez Darna Pâtisserie :
 *  - client  : commande et suit ses commandes ;
 *  - livreur : ne voit que sa tournée (les colis qu'on lui a confiés) ;
 *  - admin   : l'atelier, qui confirme, prépare, expédie et annule.
 */
export type Role = 'client' | 'livreur' | 'admin';

export interface Compte {
  readonly id: string;
  /** Toujours en minuscules : « Ines@Gmail.com » et « ines@gmail.com » sont le même compte. */
  readonly email: string;
  readonly prenom: string;
  readonly nom: string;
  readonly telephone: string;
  readonly role: Role;
  /** Jamais le mot de passe : un sel aléatoire et l'empreinte SHA-256 de sel + mot de passe. */
  readonly sel: string;
  readonly empreinte: string;
  readonly creeLe: number;
}

/** Ce que le reste de l'application voit d'un compte : ni sel ni empreinte. */
export type Profil = Omit<Compte, 'sel' | 'empreinte'>;

export const LIBELLES_ROLE: Record<Role, string> = {
  client: 'Client',
  livreur: 'Livreur',
  admin: 'Atelier',
};

export function nomComplet(profil: Pick<Profil, 'prenom' | 'nom'>): string {
  return `${profil.prenom} ${profil.nom}`.trim();
}
