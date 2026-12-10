import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { PRODUITS } from '../data/produits.data';
import { Produit } from '../models/produit.model';
import { PanierService } from './panier.service';
import { ProduitService } from './produit.service';

const produit = (id: string): Produit => PRODUITS.find((p) => p.id === id)!;

describe('PanierService', () => {
  let panier: PanierService;
  let produits: ProduitService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    panier = TestBed.inject(PanierService);
    produits = TestBed.inject(ProduitService);
  });

  it('commence vide, sans frais de livraison', () => {
    expect(panier.estVide()).toBe(true);
    expect(panier.nombreArticles()).toBe(0);
    expect(panier.total()).toBe(0);
  });

  it('additionne les quantités d’une même pointure sur une seule ligne', () => {
    panier.ajouter(produit('court-daim'), 42, 1);
    panier.ajouter(produit('court-daim'), 42, 1);
    expect(panier.lignes().length).toBe(1);
    expect(panier.nombreArticles()).toBe(2);
  });

  it('crée deux lignes pour deux pointures du même modèle', () => {
    panier.ajouter(produit('court-daim'), 41, 1);
    panier.ajouter(produit('court-daim'), 43, 1);
    expect(panier.lignes().length).toBe(2);
  });

  it('ajoute 7,000 DT de livraison sous 400 DT (Court Daim + lacets = 296 DT)', () => {
    panier.ajouter(produit('court-daim'), 42, 1);
    panier.ajouter(produit('lacets-cires'), null, 1);
    expect(panier.sousTotal()).toBe(290_000);
    expect(panier.fraisLivraison()).toBe(7_000);
    expect(panier.total()).toBe(297_000);
    expect(panier.resteAvantLivraisonOfferte()).toBe(110_000);
  });

  it('offre la livraison à partir de 400 DT', () => {
    panier.ajouter(produit('atelier-mid'), 42, 1);
    panier.ajouter(produit('tee-semelle'), null, 1);
    expect(panier.sousTotal()).toBe(428_000);
    expect(panier.livraisonOfferte()).toBe(true);
    expect(panier.total()).toBe(428_000);
  });

  it('ne dépasse jamais le stock, toutes pointures confondues', () => {
    const ripstop = produit('ripstop-09'); // 2 paires en stock
    const premier = panier.ajouter(ripstop, 41, 2);
    const second = panier.ajouter(ripstop, 44, 1);
    expect(premier.quantiteAjoutee).toBe(2);
    expect(second).toEqual({ quantiteAjoutee: 0, limiteeParLeStock: true });
    expect(panier.quantiteDuProduit('ripstop-09')).toBe(2);
  });

  it('refuse d’ajouter un produit épuisé', () => {
    const resultat = panier.ajouter(produit('court-noir'), 42, 1);
    expect(resultat.quantiteAjoutee).toBe(0);
    expect(panier.estVide()).toBe(true);
  });

  it('plafonne une quantité modifiée au stock disponible', () => {
    panier.ajouter(produit('duo-high'), 42, 1); // 3 en stock
    panier.changerQuantite('duo-high-42', 10);
    expect(panier.nombreArticles()).toBe(3);
  });

  it('retire une ligne quand sa quantité passe à 0, puis peut la restaurer', () => {
    panier.ajouter(produit('court-daim'), 42, 1);
    const retiree = panier.retirer('court-daim-42')!;
    expect(panier.estVide()).toBe(true);
    panier.restaurer(retiree);
    expect(panier.nombreArticles()).toBe(1);
  });

  it('conserve le panier dans le localStorage', () => {
    panier.ajouter(produit('runner-08'), 42, 1);
    TestBed.tick();
    const enregistre = JSON.parse(localStorage.getItem('hm-sneakers.v2.panier')!);
    expect(enregistre[0].produitId).toBe('runner-08');
    expect(produits.stockDe('runner-08')).toBe(7);
  });
});
