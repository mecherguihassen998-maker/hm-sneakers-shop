import { Routes } from '@angular/router';
import {
  adresseRenseigneeGuard,
  commandeValideeGuard,
  panierNonVideGuard,
} from './core/guards/commande.guards';

/** Chaque page est chargée à la demande (loadComponent) : le premier écran reste léger. */
export const routes: Routes = [
  {
    path: '',
    title: 'HM Sneakers Shop — Sneakers d’atelier dessinées à Tunis',
    loadComponent: () => import('./pages/accueil/accueil.page').then((m) => m.AccueilPage),
  },
  {
    path: 'catalogue',
    title: 'La collection — HM Sneakers Shop',
    loadComponent: () => import('./pages/catalogue/catalogue.page').then((m) => m.CataloguePage),
  },
  {
    path: 'produit/:id',
    title: 'Fiche produit — HM Sneakers Shop',
    loadComponent: () => import('./pages/produit/produit.page').then((m) => m.ProduitPage),
  },
  {
    path: 'panier',
    title: 'Votre panier — HM Sneakers Shop',
    loadComponent: () => import('./pages/panier/panier.page').then((m) => m.PanierPage),
  },
  {
    path: 'commande',
    title: 'Livraison — HM Sneakers Shop',
    canActivate: [panierNonVideGuard],
    loadComponent: () => import('./pages/commande/commande.page').then((m) => m.CommandePage),
  },
  {
    path: 'paiement',
    title: 'Paiement — HM Sneakers Shop',
    canActivate: [panierNonVideGuard, adresseRenseigneeGuard],
    loadComponent: () => import('./pages/paiement/paiement.page').then((m) => m.PaiementPage),
  },
  {
    path: 'passerelle/:commandeId',
    title: 'Atlas Pay — environnement de test',
    canActivate: [commandeValideeGuard],
    loadComponent: () =>
      import('./pages/passerelle/passerelle.page').then((m) => m.PasserellePage),
  },
  {
    path: 'confirmation/:commandeId',
    title: 'Confirmation — HM Sneakers Shop',
    loadComponent: () =>
      import('./pages/confirmation/confirmation.page').then((m) => m.ConfirmationPage),
  },
  {
    path: 'commandes',
    title: 'Mes commandes — HM Sneakers Shop',
    loadComponent: () =>
      import('./pages/mes-commandes/mes-commandes.page').then((m) => m.MesCommandesPage),
  },
  {
    path: '**',
    title: 'Page introuvable — HM Sneakers Shop',
    loadComponent: () =>
      import('./pages/introuvable/introuvable.page').then((m) => m.IntrouvablePage),
  },
];
