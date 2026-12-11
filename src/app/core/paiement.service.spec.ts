import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { PRODUITS } from '../data/produits.data';
import { Commande } from '../models/commande.model';
import { MOT_DE_PASSE_DEMO } from '../data/comptes-demo.data';
import { CommandeService, DELAI_PAIEMENT_CARTE_MS } from './commande.service';
import { CompteService } from './compte.service';
import { HORLOGE } from './horloge';
import { DUREE_VERIFICATION_MS, PaiementService } from './paiement.service';
import { PanierService } from './panier.service';
import { ProduitService } from './produit.service';

const CARTE_OK = { numero: '4242 4242 4242 4242', expiration: '08/28', cvv: '123' };
const CARTE_KO = { numero: '4000 0000 0000 0002', expiration: '08/28', cvv: '123' };

describe('PaiementService', () => {
  let maintenant: number;
  let paiement: PaiementService;
  let commandes: CommandeService;
  let produits: ProduitService;
  let commande: Commande;

  beforeEach(async () => {
    localStorage.clear();
    maintenant = Date.UTC(2026, 11, 10, 10, 0);
    TestBed.configureTestingModule({
      providers: [
        { provide: HORLOGE, useValue: () => maintenant },
        { provide: DUREE_VERIFICATION_MS, useValue: 0 },
      ],
    });
    const comptes = TestBed.inject(CompteService);
    await comptes.pret;
    await comptes.connecter('client@hm-sneakers.example', MOT_DE_PASSE_DEMO);
    paiement = TestBed.inject(PaiementService);
    commandes = TestBed.inject(CommandeService);
    produits = TestBed.inject(ProduitService);
    commandes.enregistrerAdresse({
      nomComplet: 'Yasmine Ben Salah',
      adresse: '14 rue de Marseille',
      ville: 'Tunis',
      telephone: '22123456',
    });
    TestBed.inject(PanierService).ajouter(PRODUITS.find((p) => p.id === 'ripstop-09')!, 41, 2);
    commande = commandes.creerDepuisLePanier('carte');
  });

  it('un double clic ne crée qu’un seul paiement (même promesse, une seule tentative)', async () => {
    const premier = paiement.payer(commande, CARTE_OK);
    const second = paiement.payer(commande, CARTE_OK);
    expect(second).toBe(premier);
    await premier;
    expect(commandes.trouver(commande.id)!.tentatives.length).toBe(1);
  });

  it('accepte 4242… : la commande passe « Payée »', async () => {
    const resultat = await paiement.payer(commande, CARTE_OK);
    expect(resultat.statut).toBe('acceptee');
    expect(commandes.trouver(commande.id)!.statut).toBe('PAYEE');
  });

  it('refuse 4000…0002, puis permet de réessayer', async () => {
    await paiement.payer(commande, CARTE_KO);
    expect(commandes.trouver(commande.id)!.statut).toBe('REFUSEE');
    paiement.reessayer(commande.id);
    await paiement.payer(commandes.trouver(commande.id)!, CARTE_OK);
    expect(commandes.trouver(commande.id)!.statut).toBe('PAYEE');
  });

  it('ne garde jamais le numéro complet : seulement les 4 derniers chiffres', async () => {
    await paiement.payer(commande, CARTE_OK);
    expect(commandes.trouver(commande.id)!.tentatives[0].derniersChiffres).toBe('4242');
    expect(JSON.stringify(localStorage)).not.toContain('4242424242424242');
  });

  it('expire après 15 minutes et remet le stock en vente', async () => {
    expect(produits.stockDe('ripstop-09')).toBe(0);
    maintenant += DELAI_PAIEMENT_CARTE_MS + 1;
    const resultat = await paiement.payer(commande, CARTE_OK);
    expect(resultat.statut).toBe('expiree');
    expect(produits.stockDe('ripstop-09')).toBe(2);
  });
});
