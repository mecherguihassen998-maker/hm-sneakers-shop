import { Role } from '../models/compte.model';

/**
 * Comptes de démonstration, créés au premier lancement (comme la commande
 * `creer_livreurs_demo` de Darna). Site pédagogique : ces mots de passe sont
 * publics et ne protègent rien de réel. Ils ne sont stockés que sous forme d'empreinte.
 */
export interface CompteDemo {
  readonly email: string;
  readonly prenom: string;
  readonly nom: string;
  readonly telephone: string;
  readonly role: Role;
  readonly motDePasse: string;
}

export const MOT_DE_PASSE_DEMO = 'Atelier2026';

export const COMPTES_DEMO: readonly CompteDemo[] = [
  { email: 'atelier@hm-sneakers.example', prenom: 'Hassen', nom: 'Mechergui', telephone: '71123456', role: 'admin', motDePasse: MOT_DE_PASSE_DEMO },
  { email: 'livreur.karim@hm-sneakers.example', prenom: 'Karim', nom: 'Ben Salah', telephone: '20111222', role: 'livreur', motDePasse: MOT_DE_PASSE_DEMO },
  { email: 'livreur.sami@hm-sneakers.example', prenom: 'Sami', nom: 'Trabelsi', telephone: '20333444', role: 'livreur', motDePasse: MOT_DE_PASSE_DEMO },
  { email: 'client@hm-sneakers.example', prenom: 'Ines', nom: 'Gharbi', telephone: '22123456', role: 'client', motDePasse: MOT_DE_PASSE_DEMO },
];
