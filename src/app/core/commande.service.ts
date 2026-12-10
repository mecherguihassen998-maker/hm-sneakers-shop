import { Injectable, computed, effect, inject, signal } from '@angular/core';
import {
  AdresseLivraison,
  Commande,
  ModePaiement,
  StatutCommande,
  TracePaiement,
} from '../models/commande.model';
import { HORLOGE } from './horloge';
import { PanierService } from './panier.service';
import { ProduitService } from './produit.service';
import { StockageService } from './stockage.service';
import { libereLeStock, verifierTransition } from './transitions';

export const DELAI_PAIEMENT_CARTE_MS = 15 * 60 * 1000;
export const PLAFOND_PAIEMENT_LIVRAISON = 500_000;
const PREMIER_NUMERO = 42;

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
  private readonly maintenant = inject(HORLOGE);

  private readonly commandesSignal = signal<readonly Commande[]>(
    this.stockage.lire<Commande[]>('commandes', []),
  );
  private readonly adresseSignal = signal<AdresseLivraison | null>(
    this.stockage.lire<AdresseLivraison | null>('adresse', null),
  );

  readonly commandes = computed(() =>
    [...this.commandesSignal()].sort((a, b) => b.creeLe - a.creeLe),
  );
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

  trouver(id: string): Commande | undefined {
    return this.commandesSignal().find((commande) => commande.id === id);
  }

  /** Transforme le panier en commande, réserve le stock, puis vide le panier. */
  creerDepuisLePanier(mode: ModePaiement): Commande {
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

  changerStatut(id: string, vers: StatutCommande): Commande {
    const commande = this.exiger(id);
    verifierTransition(commande.statut, vers);
    if (libereLeStock(commande.statut, vers)) this.produits.liberer(commande.lignes);
    const misAJour = this.avecStatut(commande, vers);
    this.remplacer(misAJour);
    return misAJour;
  }

  enregistrerTentative(id: string, trace: TracePaiement): void {
    const commande = this.exiger(id);
    this.remplacer({ ...commande, tentatives: [...commande.tentatives, trace] });
  }

  annuler(id: string): Commande {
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
    };
  }

  private avecStatut(commande: Commande, statut: StatutCommande): Commande {
    return {
      ...commande,
      statut,
      historique: [...commande.historique, { statut, le: this.maintenant() }],
    };
  }

  private prochainNumero(creeLe: number): string {
    const annee = new Date(creeLe).getFullYear();
    const rang = PREMIER_NUMERO + this.commandesSignal().length;
    return `HM-${annee}-${String(rang).padStart(4, '0')}`;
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
