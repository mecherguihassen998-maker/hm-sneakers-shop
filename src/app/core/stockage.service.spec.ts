import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StockageService } from './stockage.service';

describe('StockageService et la base SQLite', () => {
  let stockage: StockageService;
  let envois: { url: string; corps: unknown }[];

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    envois = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, options: RequestInit) => {
        envois.push({ url, corps: JSON.parse(String(options.body)) });
        return new Response('{"ok":true}');
      }),
    );
    TestBed.configureTestingModule({});
    stockage = TestBed.inject(StockageService);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('sans base, n’envoie rien et garde le localStorage', () => {
    stockage.ecrire('panier', [{ cle: 'a' }]);
    vi.runAllTimers();
    expect(stockage.baseActive).toBe(false);
    expect(envois).toEqual([]);
    expect(stockage.lire('panier', [])).toEqual([{ cle: 'a' }]);
  });

  it('les données de la base remplacent la copie locale', () => {
    stockage.ecrire('stock', { 'court-daim': 9 });
    stockage.brancherBase({ stock: { 'court-daim': 4 } });
    expect(stockage.lire('stock', {})).toEqual({ 'court-daim': 4 });
  });

  it('une base vide reçoit les données déjà présentes dans le navigateur', () => {
    stockage.ecrire('commandes', [{ id: 'c1' }]);
    stockage.brancherBase({ commandes: [] });
    vi.runAllTimers();
    expect(envois).toEqual([{ url: '/api/donnees/commandes', corps: [{ id: 'c1' }] }]);
  });

  it('une fois branchée, chaque écriture part dans la base, une seule fois par rafale', () => {
    stockage.brancherBase({});
    stockage.ecrire('panier', [{ cle: 'a' }]);
    stockage.ecrire('panier', [{ cle: 'a' }, { cle: 'b' }]);
    vi.runAllTimers();
    expect(envois).toEqual([{ url: '/api/donnees/panier', corps: [{ cle: 'a' }, { cle: 'b' }] }]);
  });

  it('la session reste dans ce navigateur', () => {
    stockage.brancherBase({ session: 'quelqu-un' });
    stockage.ecrire('session', 'compte-1');
    vi.runAllTimers();
    expect(envois).toEqual([]);
    expect(stockage.lire('session', null)).toBe('compte-1');
  });
});
