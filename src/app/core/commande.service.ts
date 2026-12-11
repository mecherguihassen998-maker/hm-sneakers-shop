import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { LIBELLES_ROLE, Profil, Role, nomComplet } from '../models/compte.model';
import {
  AdresseLivraison,
  Commande,
  ModePaiement,
  ResultatAppel,
  ResultatPassage,
  StatutCommande,
  TracePaiement,
} from '../models/commande.model';
import { Millimes } from '../models/produit.model';
import { CompteService } from './compte.service';
import { HORLOGE } from './horloge';
import { PanierService } from './panier.service';
import { ProduitService } from './produit.service';
import { StockageService } from './stockage.service';
import { libereLeStock, verifierTransition } from './transitions';

const MESSAGES_ROLE: Readonly<Record<Role, string>> = {
  client: 'Seul un compte client peut commander ou annuler ses commandes.',
  admin: 'Action réservée à l’atelier.',
  livreur: 'Action réservée au livreur de ce colis.',
};

export const DELAI_PAIEMENT_CARTE_MS = 15 * 60 * 1000;
export const PLAFOND_PAIEMENT_LIVRAISON = 500_000;
const PREMIER_NUMERO = 42;
/** Règles reprises de Darna : 3 appels sans réponse annulent, 3 absences renvoient le colis à l'atelier. */
export const APPELS_SANS_REPONSE_MAX = 3;
export const ABSENCES_MAX = 3;

export class CommandeIntrouvableError extends Error {
  constructor(readonly commandeId: string) {
    super(`La commande « ${commandeId} » est introuvable.`);
  }
}

/**
 * Crée les commandes et fait évoluer leur statut.
 * Chaque changement passe par `changerStatut`, qui consulte la table des transitions.
 */
@Injectable({ providedIn: 'root' })
export class CommandeService {
  private readonly panier = inject(PanierService);
  private readonly produits = inject(ProduitService);
  private readonly stockage = inject(StockageService);
  private readonly comptes = inject(CompteService);
  private readonly maintenant = inject(HORLOGE);

  private readonly commandesSignal = signal<readonly Commande[]>(
    this.stockage.lire<Commande[]>('commandes', []).map(completer),
  );
  private readonly adresseSignal = signal<AdresseLivraison | null>(
    this.stockage.lire<AdresseLivraison | null>('adresse', null),
  );

  readonly commandes = computed(() =>
    [...this.commandesSignal()].sort((a, b) => b.creeLe - a.creeLe),
  );
  /** Les commandes du client connecté, et seulement les siennes. */
  readonly commandesDuClient = computed(() => {
    const id = this.comptes.profil()?.id;
    return id ? this.commandes().filter((c) => c.clientId === id) : [];
  });
  /** La tournée du livreur connecté : les colis expédiés qu'on lui a confiés. */
  readonly tournee = computed(() => {
    const id = this.comptes.profil()?.id;
    return this.commandes().filter((c) => c.statut === 'EXPEDIEE' && c.livreurId === id);
  });
  readonly adresse = this.adresseSignal.asReadonly();
  readonly paiementLivraisonPossible = computed(
    () => this.panier.total() <= PLAFOND_PAIEMENT_LIVRAISON,
  );

  constructor() {
    effect(() => this.stockage.ecrire('commandes', this.commandesSignal()));
    effect(() => this.stockage.ecrire('adresse', this.adresseSignal()));
    this.expirerLesCommandesEnRetard();
  }

  enregistrerAdresse(adresse: AdresseLivraison): void {
    this.adresseSignal.set(adresse);
  }

  /** À la déconnexion : la prochaine personne sur cet appareil ne voit pas cette adresse. */
  oublierAdresse(): void {
    this.adresseSignal.set(null);
  }

  trouver(id: string): Commande | undefined {
    return this.commandesSignal().find((commande) => commande.id === id);
  }

  /** Transforme le panier en commande, réserve le stock, puis vide le panier. */
  creerDepuisLePanier(mode: ModePaiement): Commande {
    this.exigerRole('client');
    const adresse = this.adresseSignal();
    if (!adresse) throw new Error('Adresse de livraison manquante.');
    if (mode === 'livraison' && !this.paiementLivraisonPossible()) {
      throw new Error('Paiement à la livraison indisponible au-dessus de 500 DT.');
    }
    const brouillon = this.brouillon(adresse, mode);
    this.produits.reserver(brouillon.lignes);
    const vers: StatutCommande = mode === 'livraison' ? 'A_CONFIRMER' : 'VALIDEE';
    const commande = this.avecStatut(brouillon, vers);
    this.commandesSignal.update((liste) => [...liste, commande]);
    this.panier.vider();
    return commande;
  }

  changerStatut(id: string, vers: StatutCommande, par?: string): Commande {
    const commande = this.exiger(id);
    verifierTransition(commande.statut, vers);
    if (libereLeStock(commande.statut, vers)) this.produits.liberer(commande.lignes);
    const misAJour = this.avecStatut(commande, vers, par);
    this.remplacer(misAJour);
    return misAJour;
  }

  // ---------- Atelier (admin) -------------------------------------------------------------

  /** Appel de confirmation d'une commande à payer à la livraison. */
  noterAppel(id: string, resultat: ResultatAppel): Commande {
    this.exigerRole('admin');
    const commande = this.exiger(id);
    if (commande.statut !== 'A_CONFIRMER') {
      throw new Error('Seule une commande « À confirmer » reçoit un appel de confirmation.');
    }
    const par = this.acteur() ?? 'Atelier';
    const avecAppel = { ...commande, appels: [...commande.appels, { resultat, le: this.maintenant(), par }] };
    this.remplacer(avecAppel);
    if (resultat === 'confirme') return this.changerStatut(id, 'EN_PREPARATION', par);
    const sansReponse = avecAppel.appels.filter((a) => a.resultat === 'injoignable').length;
    if (resultat === 'annule' || sansReponse >= APPELS_SANS_REPONSE_MAX) {
      return this.changerStatut(id, 'ANNULEE', par);
    }
    return avecAppel;
  }

  mettreEnPreparation(id: string): Commande {
    this.exigerRole('admin');
    return this.changerStatut(id, 'EN_PREPARATION', this.acteur());
  }

  expedier(id: string, livreurId: string): Commande {
    this.exigerRole('admin');
    if (this.comptes.trouver(livreurId)?.role !== 'livreur') {
      throw new Error('Choisissez un livreur pour ce colis.');
    }
    const commande = this.changerStatut(id, 'EXPEDIEE', this.acteur());
    const confiee = { ...commande, livreurId };
    this.remplacer(confiee);
    return confiee;
  }

  annulerParLAtelier(id: string): Commande {
    this.exigerRole('admin');
    return this.changerStatut(id, 'ANNULEE', this.acteur());
  }

  // ---------- Livreur ---------------------------------------------------------------------

  /** Ce que le livreur doit encaisser : le total si le client paie à la livraison, rien s'il a payé par carte. */
  montantAEncaisser(commande: Commande): Millimes {
    return commande.modePaiement === 'livraison' ? commande.total : 0;
  }

  /**
   * Un passage chez le client. « Livré » termine la commande ; un refus ou une troisième absence
   * renvoie le colis à l'atelier. Le montant encaissé est noté tel que déclaré : un écart est visible
   * dans l'atelier, il ne change jamais le total de la commande.
   */
  enregistrerPassage(id: string, resultat: ResultatPassage, montantEncaisse: Millimes = 0): Commande {
    const livreurId = this.exigerRole('livreur').id;
    const commande = this.exiger(id);
    if (commande.statut !== 'EXPEDIEE' || commande.livreurId !== livreurId) {
      throw new Error('Ce colis n’est plus dans votre tournée : demandez à l’atelier.');
    }
    const passage = {
      resultat,
      le: this.maintenant(),
      livreurId,
      montantAttendu: this.montantAEncaisser(commande),
      montantEncaisse: resultat === 'livre' ? Math.max(0, Math.round(montantEncaisse)) : 0,
    };
    const avecPassage = { ...commande, passages: [...commande.passages, passage] };
    this.remplacer(avecPassage);
    const par = this.acteur();
    if (resultat === 'livre') return this.changerStatut(id, 'LIVREE', par);
    const absences = avecPassage.passages.filter((p) => p.resultat === 'absent').length;
    if (resultat === 'refus' || absences >= ABSENCES_MAX) return this.changerStatut(id, 'RETOURNEE', par);
    return avecPassage;
  }

  enregistrerTentative(id: string, trace: TracePaiement): void {
    const commande = this.exiger(id);
    this.remplacer({ ...commande, tentatives: [...commande.tentatives, trace] });
  }

  /** Annulation par le client, seulement pour une de ses commandes. */
  annuler(id: string): Commande {
    const client = this.exigerRole('client');
    if (this.exiger(id).clientId !== client.id) throw new CommandeIntrouvableError(id);
    return this.changerStatut(id, 'ANNULEE');
  }

  peutEtreAnnulee(commande: Commande): boolean {
    return commande.statut === 'A_CONFIRMER' || commande.statut === 'PAYEE';
  }

  estEnAttenteDePaiement(commande: Commande): boolean {
    return commande.statut === 'VALIDEE' || commande.statut === 'REFUSEE';
  }

  delaiDepasse(commande: Commande): boolean {
    return commande.expireLe !== null && this.maintenant() >= commande.expireLe;
  }

  /** Au chargement et à chaque visite : une session de carte dépassée passe en « Expirée ». */
  expirerLesCommandesEnRetard(): void {
    for (const commande of this.commandesSignal()) {
      if (this.estEnAttenteDePaiement(commande) && this.delaiDepasse(commande)) {
        this.changerStatut(commande.id, 'EXPIREE');
      }
    }
  }

  private brouillon(adresse: AdresseLivraison, mode: ModePaiement): Commande {
    const creeLe = this.maintenant();
    return {
      id: crypto.randomUUID(),
      numero: this.prochainNumero(creeLe),
      creeLe,
      statut: 'PANIER',
      lignes: this.panier.lignes(),
      adresse,
      sousTotal: this.panier.sousTotal(),
      livraison: this.panier.fraisLivraison(),
      total: this.panier.total(),
      modePaiement: mode,
      tentatives: [],
      expireLe: mode === 'carte' ? creeLe + DELAI_PAIEMENT_CARTE_MS : null,
      historique: [{ statut: 'PANIER', le: creeLe }],
      clientId: this.comptes.profil()?.id ?? null,
      livreurId: null,
      appels: [],
      passages: [],
    };
  }

  private avecStatut(commande: Commande, statut: StatutCommande, par?: string): Commande {
    const etape = par ? { statut, le: this.maintenant(), par } : { statut, le: this.maintenant() };
    return { ...commande, statut, historique: [...commande.historique, etape] };
  }

  /** « Atelier · Hassen Mechergui » : qui a fait l'action, pour le journal de la commande. */
  private acteur(): string | undefined {
    const profil = this.comptes.profil();
    if (!profil || profil.role === 'client') return undefined;
    return `${LIBELLES_ROLE[profil.role]} · ${nomComplet(profil)}`;
  }

  private prochainNumero(creeLe: number): string {
    const annee = new Date(creeLe).getFullYear();
    const rang = PREMIER_NUMERO + this.commandesSignal().length;
    return `HM-${annee}-${String(rang).padStart(4, '0')}`;
  }

  /**
   * Chaque action vérifie le rôle de la personne connectée, pas seulement la page :
   * un livreur ne commande pas, un client ne touche pas à l'atelier.
   */
  private exigerRole(role: Role): Profil {
    const profil = this.comptes.profil();
    if (profil?.role !== role) throw new Error(MESSAGES_ROLE[role]);
    return profil;
  }

  private exiger(id: string): Commande {
    const commande = this.trouver(id);
    if (!commande) throw new CommandeIntrouvableError(id);
    return commande;
  }

  private remplacer(commande: Commande): void {
    this.commandesSignal.update((liste) => liste.map((c) => (c.id === commande.id ? commande : c)));
  }
}

/** Une commande enregistrée avant l'arrivée des comptes reçoit des valeurs vides. */
function completer(commande: Commande): Commande {
  return {
    ...commande,
    clientId: commande.clientId ?? null,
    livreurId: commande.livreurId ?? null,
    appels: commande.appels ?? [],
    passages: commande.passages ?? [],
  };
}
