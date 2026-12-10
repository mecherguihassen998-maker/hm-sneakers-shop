import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { MOT_DE_PASSE_DEMO } from '../data/comptes-demo.data';
import { retourSur } from './guards/compte.guards';
import {
  CompteService,
  ECHECS_MAX,
  FENETRE_ECHECS_MS,
  MESSAGE_IDENTIFIANTS,
  MESSAGE_TROP_D_ESSAIS,
} from './compte.service';
import { HORLOGE } from './horloge';

describe('CompteService', () => {
  let maintenant: number;
  let comptes: CompteService;

  beforeEach(async () => {
    localStorage.clear();
    maintenant = Date.UTC(2026, 11, 10, 10, 0);
    TestBed.configureTestingModule({ providers: [{ provide: HORLOGE, useValue: () => maintenant }] });
    comptes = TestBed.inject(CompteService);
    await comptes.pret;
  });

  it('crée les comptes de démonstration, sans jamais stocker un mot de passe en clair', () => {
    TestBed.tick();
    const brut = localStorage.getItem('hm-sneakers.v2.comptes') ?? '';
    expect(comptes.livreurs().length).toBe(2);
    expect(brut).toContain('atelier@hm-sneakers.example');
    expect(brut).not.toContain(MOT_DE_PASSE_DEMO);
  });

  it('connecte chaque rôle et l’envoie dans son espace', async () => {
    const admin = await comptes.connecter('Atelier@HM-Sneakers.example ', MOT_DE_PASSE_DEMO);
    expect(admin.ok && admin.profil.role).toBe('admin');
    expect(comptes.pageDAccueil('admin')).toBe('/atelier');
    expect(comptes.pageDAccueil('livreur')).toBe('/livreur');
    expect(comptes.pageDAccueil('client')).toBe('/commandes');
  });

  it('répond la même chose pour un compte inconnu et un mauvais mot de passe', async () => {
    const inconnu = await comptes.connecter('personne@exemple.tn', 'x');
    const mauvais = await comptes.connecter('client@hm-sneakers.example', 'faux-mot-de-passe');
    expect(inconnu).toEqual({ ok: false, message: MESSAGE_IDENTIFIANTS });
    expect(mauvais).toEqual({ ok: false, message: MESSAGE_IDENTIFIANTS });
    expect(comptes.connecte()).toBe(false);
  });

  it('bloque un compte après 5 échecs en 15 minutes, même avec le bon mot de passe', async () => {
    for (let i = 0; i < ECHECS_MAX; i++) await comptes.connecter('client@hm-sneakers.example', 'faux');
    const bloque = await comptes.connecter('client@hm-sneakers.example', MOT_DE_PASSE_DEMO);
    expect(bloque).toEqual({ ok: false, message: MESSAGE_TROP_D_ESSAIS });
    maintenant += FENETRE_ECHECS_MS + 1;
    const apres = await comptes.connecter('client@hm-sneakers.example', MOT_DE_PASSE_DEMO);
    expect(apres.ok).toBe(true);
  });

  it('inscrit un client, refuse une adresse déjà prise (quelle que soit la casse)', async () => {
    const nouveau = { prenom: 'Yasmine', nom: 'Ben Salah', email: 'yasmine@exemple.tn', telephone: '22 123 456', motDePasse: 'semelle2026' };
    const cree = await comptes.inscrire(nouveau);
    expect(cree.ok && cree.profil.role).toBe('client');
    expect(cree.ok && cree.profil.telephone).toBe('22123456');
    comptes.deconnecter();
    const doublon = await comptes.inscrire({ ...nouveau, email: 'YASMINE@exemple.tn' });
    expect(doublon.ok).toBe(false);
  });

  it('ne renvoie après connexion que vers une page du site (pas de redirection ouverte)', () => {
    expect(retourSur('/commande')).toBe('/commande');
    expect(retourSur('//pirate.example')).toBeNull();
    expect(retourSur('https://pirate.example')).toBeNull();
    expect(retourSur('/\\pirate.example')).toBeNull();
    expect(retourSur(undefined)).toBeNull();
  });
});
