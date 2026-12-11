import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { MOT_DE_PASSE_DEMO } from '../data/comptes-demo.data';
import { PRODUITS } from '../data/produits.data';
import { Commande, ModePaiement } from '../models/commande.model';
import { CommandeService } from './commande.service';
import { CompteService } from './compte.service';
import { PanierService } from './panier.service';
import { ProduitService } from './produit.service';

/** Le parcours après la commande, comme chez Darna : atelier (appels, préparation, expédition) puis livreur. */
describe('Atelier et livreur', () => {
  let comptes: CompteService;
  let commandes: CommandeService;
  let produits: ProduitService;

  const seConnecter = async (email: string) => {
    comptes.deconnecter();
    const resultat = await comptes.connecter(email, MOT_DE_PASSE_DEMO);
    if (!resultat.ok) throw new Error(resultat.message);
    return resultat.profil;
  };

  const commander = async (mode: ModePaiement): Promise<Commande> => {
    await seConnecter('client@hm-sneakers.example');
    commandes.enregistrerAdresse({ nomComplet: 'Ines Gharbi', adresse: '3 rue d’Alger', ville: 'Tunis', telephone: '22123456' });
    TestBed.inject(PanierService).ajouter(PRODUITS.find((p) => p.id === 'runner-08')!, 42, 1);
    return commandes.creerDepuisLePanier(mode);
  };

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    comptes = TestBed.inject(CompteService);
    commandes = TestBed.inject(CommandeService);
    produits = TestBed.inject(ProduitService);
    await comptes.pret;
  });

  it('rattache la commande au client connecté, et à lui seul', async () => {
    const commande = await commander('livraison');
    expect(commande.clientId).toBe(comptes.profil()!.id);
    expect(commandes.commandesDuClient().length).toBe(1);
    await seConnecter('atelier@hm-sneakers.example');
    expect(commandes.commandesDuClient().length).toBe(0);
  });

  it('paiement à la livraison : appel confirmé, expédiée, livrée et encaissée', async () => {
    const commande = await commander('livraison');
    await seConnecter('atelier@hm-sneakers.example');
    expect(commandes.noterAppel(commande.id, 'confirme').statut).toBe('EN_PREPARATION');
    const karim = comptes.livreurs().find((l) => l.prenom === 'Karim')!;
    commandes.expedier(commande.id, karim.id);

    await seConnecter('livreur.karim@hm-sneakers.example');
    expect(commandes.tournee().map((c) => c.id)).toEqual([commande.id]);
    const livree = commandes.enregistrerPassage(commande.id, 'livre', commande.total);
    expect(livree.statut).toBe('LIVREE');
    expect(livree.passages[0]).toMatchObject({ montantAttendu: commande.total, montantEncaisse: commande.total });
    expect(livree.historique.at(-1)!.par).toBe('Livreur · Karim Ben Salah');
    expect(produits.stockDe('runner-08')).toBe(6); // la paire est partie pour de bon
  });

  it('trois appels sans réponse annulent la commande et remettent la paire en stock', async () => {
    const commande = await commander('livraison');
    await seConnecter('atelier@hm-sneakers.example');
    commandes.noterAppel(commande.id, 'injoignable');
    commandes.noterAppel(commande.id, 'injoignable');
    expect(commandes.trouver(commande.id)!.statut).toBe('A_CONFIRMER');
    expect(commandes.noterAppel(commande.id, 'injoignable').statut).toBe('ANNULEE');
    expect(produits.stockDe('runner-08')).toBe(7);
  });

  it('un autre livreur ne peut pas noter un passage sur ce colis', async () => {
    const commande = await commander('livraison');
    await seConnecter('atelier@hm-sneakers.example');
    commandes.noterAppel(commande.id, 'confirme');
    commandes.expedier(commande.id, comptes.livreurs().find((l) => l.prenom === 'Karim')!.id);
    await seConnecter('livreur.sami@hm-sneakers.example');
    expect(commandes.tournee().length).toBe(0);
    expect(() => commandes.enregistrerPassage(commande.id, 'livre', commande.total)).toThrow(
      'Ce colis n’est plus dans votre tournée',
    );
  });

  it('trois absences renvoient le colis à l’atelier ; rien à encaisser sur une commande payée par carte', async () => {
    const commande = await commander('carte');
    commandes.changerStatut(commande.id, 'PAYEE');
    await seConnecter('atelier@hm-sneakers.example');
    commandes.mettreEnPreparation(commande.id);
    commandes.expedier(commande.id, comptes.livreurs()[0].id);
    await seConnecter(comptes.livreurs()[0].email);
    expect(commandes.montantAEncaisser(commandes.trouver(commande.id)!)).toBe(0);
    commandes.enregistrerPassage(commande.id, 'absent');
    commandes.enregistrerPassage(commande.id, 'absent');
    expect(commandes.enregistrerPassage(commande.id, 'absent').statut).toBe('RETOURNEE');
    expect(produits.stockDe('runner-08')).toBe(7);
  });

  it('refuse d’expédier sans livreur ou de livrer une commande non expédiée', async () => {
    const commande = await commander('livraison');
    await seConnecter('atelier@hm-sneakers.example');
    commandes.noterAppel(commande.id, 'confirme');
    expect(() => commandes.expedier(commande.id, comptes.profil()!.id)).toThrow('Choisissez un livreur');
    expect(() => commandes.changerStatut(commande.id, 'LIVREE')).toThrow('« En préparation »');
  });

  it('un livreur ou l’atelier ne peut ni remplir un panier ni commander', async () => {
    await seConnecter('livreur.karim@hm-sneakers.example');
    const panier = TestBed.inject(PanierService);
    const produit = PRODUITS.find((p) => p.id === 'court-01')!;
    expect(() => panier.ajouter(produit, 42, 1)).toThrow('ne passent pas de commande');
    expect(() => commandes.creerDepuisLePanier('livraison')).toThrow('Seul un compte client');
    await seConnecter('atelier@hm-sneakers.example');
    expect(() => panier.ajouter(produit, 42, 1)).toThrow('ne passent pas de commande');
  });

  it('vide le panier d’un visiteur quand un livreur se connecte', async () => {
    comptes.deconnecter();
    const panier = TestBed.inject(PanierService);
    panier.ajouter(PRODUITS.find((p) => p.id === 'court-01')!, 42, 1);
    expect(panier.estVide()).toBe(false);
    await seConnecter('livreur.sami@hm-sneakers.example');
    TestBed.tick();
    expect(panier.estVide()).toBe(true);
  });

  it('un client ne fait pas le travail de l’atelier ni du livreur', async () => {
    const commande = await commander('livraison');
    expect(() => commandes.noterAppel(commande.id, 'confirme')).toThrow('réservée à l’atelier');
    expect(() => commandes.annulerParLAtelier(commande.id)).toThrow('réservée à l’atelier');
    expect(() => commandes.enregistrerPassage(commande.id, 'livre', commande.total)).toThrow('réservée au livreur');
    await seConnecter('livreur.karim@hm-sneakers.example');
    expect(() => commandes.mettreEnPreparation(commande.id)).toThrow('réservée à l’atelier');
    expect(() => commandes.annuler(commande.id)).toThrow('Seul un compte client');
  });

  it('un client n’annule pas la commande d’un autre client', async () => {
    const commande = await commander('livraison');
    comptes.deconnecter();
    await comptes.inscrire({ prenom: 'Sonia', nom: 'Mrad', email: 'sonia@exemple.tn', telephone: '98123456', motDePasse: 'semelle2026' });
    expect(() => commandes.annuler(commande.id)).toThrow();
    expect(commandes.trouver(commande.id)!.statut).toBe('A_CONFIRMER');
  });
});
