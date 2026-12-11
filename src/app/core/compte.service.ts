import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { COMPTES_DEMO } from '../data/comptes-demo.data';
import { Compte, Profil, Role } from '../models/compte.model';
import { HORLOGE } from './horloge';
import { StockageService } from './stockage.service';

/** Comme Darna : 5 échecs sur un compte en 15 minutes bloquent ce compte 15 minutes. */
export const ECHECS_MAX = 5;
export const FENETRE_ECHECS_MS = 15 * 60 * 1000;

export const MESSAGE_IDENTIFIANTS = 'Adresse e-mail ou mot de passe incorrect.';
export const MESSAGE_TROP_D_ESSAIS =
  'Trop de tentatives de connexion. Pour protéger ce compte, réessayez dans 15 minutes.';

export interface Inscription {
  readonly prenom: string;
  readonly nom: string;
  readonly email: string;
  readonly telephone: string;
  readonly motDePasse: string;
}

export type ResultatConnexion =
  | { readonly ok: true; readonly profil: Profil }
  | { readonly ok: false; readonly message: string };

export function normaliserEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Comptes, connexion et rôles, sans serveur : les comptes vivent dans le localStorage.
 * Le mot de passe n'est jamais stocké, seulement une empreinte SHA-256 salée (Web Crypto).
 * C'est une démonstration : un vrai site vérifie le mot de passe côté serveur.
 */
@Injectable({ providedIn: 'root' })
export class CompteService {
  private readonly stockage = inject(StockageService);
  private readonly maintenant = inject(HORLOGE);

  private readonly comptes = signal<readonly Compte[]>(this.stockage.lire<Compte[]>('comptes', []));
  private readonly sessionId = signal<string | null>(this.stockage.lire<string | null>('session', null));
  private readonly echecs = signal<Record<string, number[]>>(this.stockage.lire('echecs-connexion', {}));

  /** Le compte connecté, sans ses données secrètes. */
  readonly profil = computed<Profil | null>(() => {
    const compte = this.comptes().find((c) => c.id === this.sessionId());
    return compte ? sansSecret(compte) : null;
  });
  readonly connecte = computed(() => this.profil() !== null);
  readonly role = computed<Role | null>(() => this.profil()?.role ?? null);
  /** Un visiteur ou un client peut acheter ; l'atelier et les livreurs, jamais. */
  readonly peutAcheter = computed(() => {
    const role = this.role();
    return role === null || role === 'client';
  });
  readonly livreurs = computed(() =>
    this.comptes().filter((c) => c.role === 'livreur').map(sansSecret),
  );

  /** Les comptes de démonstration sont créés au premier lancement ; la connexion attend qu'ils soient prêts. */
  readonly pret: Promise<void> = this.creerLesComptesDeDemonstration();

  constructor() {
    effect(() => this.stockage.ecrire('comptes', this.comptes()));
    effect(() => this.stockage.ecrire('session', this.sessionId()));
    effect(() => this.stockage.ecrire('echecs-connexion', this.echecs()));
  }

  async connecter(email: string, motDePasse: string): Promise<ResultatConnexion> {
    await this.pret;
    const cle = normaliserEmail(email);
    if (this.estBloque(cle)) return { ok: false, message: MESSAGE_TROP_D_ESSAIS };
    const compte = this.comptes().find((c) => c.email === cle);
    // Même message que le compte existe ou non : on ne révèle pas qui est client.
    if (!compte || (await empreinte(compte.sel, motDePasse)) !== compte.empreinte) {
      this.compterEchec(cle);
      return { ok: false, message: this.estBloque(cle) ? MESSAGE_TROP_D_ESSAIS : MESSAGE_IDENTIFIANTS };
    }
    this.echecs.update(({ [cle]: _oublie, ...reste }) => reste);
    this.sessionId.set(compte.id);
    return { ok: true, profil: sansSecret(compte) };
  }

  async inscrire(inscription: Inscription): Promise<ResultatConnexion> {
    await this.pret;
    const email = normaliserEmail(inscription.email);
    if (this.emailPris(email)) {
      return {
        ok: false,
        message: 'Un compte existe déjà avec cette adresse. Connectez-vous plutôt.',
      };
    }
    const compte = await this.creer({ ...inscription, email, role: 'client' });
    this.comptes.update((liste) => [...liste, compte]);
    this.sessionId.set(compte.id);
    return { ok: true, profil: sansSecret(compte) };
  }

  deconnecter(): void {
    this.sessionId.set(null);
  }

  emailPris(email: string): boolean {
    const cle = normaliserEmail(email);
    return this.comptes().some((c) => c.email === cle);
  }

  trouver(id: string | null): Profil | null {
    const compte = this.comptes().find((c) => c.id === id);
    return compte ? sansSecret(compte) : null;
  }

  /** Où arrive chaque rôle après la connexion, quand aucune page n'était demandée. */
  pageDAccueil(role: Role): string {
    if (role === 'admin') return '/atelier';
    if (role === 'livreur') return '/livreur';
    return '/commandes';
  }

  private estBloque(email: string): boolean {
    const limite = this.maintenant() - FENETRE_ECHECS_MS;
    return (this.echecs()[email] ?? []).filter((le) => le > limite).length >= ECHECS_MAX;
  }

  private compterEchec(email: string): void {
    const limite = this.maintenant() - FENETRE_ECHECS_MS;
    this.echecs.update((tous) => ({
      ...tous,
      [email]: [...(tous[email] ?? []).filter((le) => le > limite), this.maintenant()],
    }));
  }

  private async creerLesComptesDeDemonstration(): Promise<void> {
    this.mettreAJourLesNomsDeDemonstration();
    const manquants = COMPTES_DEMO.filter((demo) => !this.emailPris(demo.email));
    if (manquants.length === 0) return;
    const crees = await Promise.all(manquants.map((demo) => this.creer(demo)));
    this.comptes.update((liste) => [...liste, ...crees]);
  }

  /** Un compte de démonstration déjà enregistré reprend le prénom et le nom de la liste (rien d'autre). */
  private mettreAJourLesNomsDeDemonstration(): void {
    const noms = new Map(COMPTES_DEMO.map((demo) => [normaliserEmail(demo.email), demo]));
    const aRenommer = (compte: Compte) => {
      const demo = noms.get(compte.email);
      return demo && (demo.prenom !== compte.prenom || demo.nom !== compte.nom) ? demo : undefined;
    };
    if (!this.comptes().some(aRenommer)) return;
    this.comptes.update((liste) =>
      liste.map((compte) => {
        const demo = aRenommer(compte);
        return demo ? { ...compte, prenom: demo.prenom, nom: demo.nom } : compte;
      }),
    );
  }

  private async creer(
    donnees: Omit<Inscription, 'motDePasse'> & { readonly role: Role; readonly motDePasse: string },
  ): Promise<Compte> {
    const sel = aleatoireHex(16);
    return {
      id: crypto.randomUUID(),
      email: normaliserEmail(donnees.email),
      prenom: donnees.prenom.trim(),
      nom: donnees.nom.trim(),
      telephone: donnees.telephone.replace(/\s/g, ''),
      role: donnees.role,
      sel,
      empreinte: await empreinte(sel, donnees.motDePasse),
      creeLe: this.maintenant(),
    };
  }
}

function sansSecret({ sel: _sel, empreinte: _empreinte, ...profil }: Compte): Profil {
  return profil;
}

function aleatoireHex(octets: number): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(octets)), versHex).join('');
}

async function empreinte(sel: string, motDePasse: string): Promise<string> {
  const donnees = new TextEncoder().encode(`${sel}:${motDePasse}`);
  const resume = await crypto.subtle.digest('SHA-256', donnees);
  return Array.from(new Uint8Array(resume), versHex).join('');
}

function versHex(octet: number): string {
  return octet.toString(16).padStart(2, '0');
}
