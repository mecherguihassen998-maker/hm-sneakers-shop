import { describe, expect, it } from 'vitest';
import { StatutCommande } from '../models/commande.model';
import {
  TRANSITIONS,
  TransitionInterditeError,
  libereLeStock,
  transitionAutorisee,
  verifierTransition,
} from './transitions';

const TOUS_LES_STATUTS = Object.keys(TRANSITIONS) as StatutCommande[];

const AUTORISEES: ReadonlyArray<[StatutCommande, StatutCommande]> = [
  ['PANIER', 'A_CONFIRMER'],
  ['PANIER', 'VALIDEE'],
  ['VALIDEE', 'PAYEE'],
  ['VALIDEE', 'REFUSEE'],
  ['VALIDEE', 'EXPIREE'],
  ['REFUSEE', 'VALIDEE'],
  ['REFUSEE', 'EXPIREE'],
  ['A_CONFIRMER', 'EN_PREPARATION'],
  ['A_CONFIRMER', 'ANNULEE'],
  ['PAYEE', 'EN_PREPARATION'],
  ['PAYEE', 'ANNULEE'],
  ['EN_PREPARATION', 'EXPEDIEE'],
  ['EN_PREPARATION', 'ANNULEE'],
  ['EXPEDIEE', 'LIVREE'],
  ['EXPEDIEE', 'RETOURNEE'],
];

describe('Table des transitions', () => {
  it.each(AUTORISEES)('autorise %s → %s', (depuis, vers) => {
    expect(transitionAutorisee(depuis, vers)).toBe(true);
  });

  it('refuse toutes les autres combinaisons (121 paires testées)', () => {
    const estAutorisee = (d: StatutCommande, v: StatutCommande) =>
      AUTORISEES.some(([a, b]) => a === d && b === v);
    for (const depuis of TOUS_LES_STATUTS) {
      for (const vers of TOUS_LES_STATUTS) {
        expect(transitionAutorisee(depuis, vers)).toBe(estAutorisee(depuis, vers));
      }
    }
  });

  it('refuse de rembourser une commande expirée ou de payer une commande annulée', () => {
    expect(transitionAutorisee('EXPIREE', 'PAYEE')).toBe(false);
    expect(transitionAutorisee('ANNULEE', 'PAYEE')).toBe(false);
    expect(transitionAutorisee('A_CONFIRMER', 'PAYEE')).toBe(false);
  });

  it('lève une erreur lisible en français pour une transition interdite', () => {
    expect(() => verifierTransition('PAYEE', 'REFUSEE')).toThrow(TransitionInterditeError);
    expect(() => verifierTransition('PAYEE', 'REFUSEE')).toThrow(
      'Cette action n’est pas possible pour une commande « Payée ».',
    );
  });

  it('libère le stock seulement en quittant un statut qui le réserve', () => {
    expect(libereLeStock('VALIDEE', 'EXPIREE')).toBe(true);
    expect(libereLeStock('REFUSEE', 'EXPIREE')).toBe(true);
    expect(libereLeStock('PAYEE', 'ANNULEE')).toBe(true);
    expect(libereLeStock('A_CONFIRMER', 'ANNULEE')).toBe(true);
    expect(libereLeStock('VALIDEE', 'PAYEE')).toBe(false);
    expect(libereLeStock('VALIDEE', 'REFUSEE')).toBe(false);
  });

  it('garde le stock sorti quand le colis part et arrive, le rend quand il revient', () => {
    expect(libereLeStock('EN_PREPARATION', 'EXPEDIEE')).toBe(false);
    expect(libereLeStock('EXPEDIEE', 'LIVREE')).toBe(false);
    expect(libereLeStock('EXPEDIEE', 'RETOURNEE')).toBe(true);
  });

  it('refuse de livrer une commande qui n’est pas expédiée', () => {
    expect(transitionAutorisee('PAYEE', 'LIVREE')).toBe(false);
    expect(transitionAutorisee('A_CONFIRMER', 'EXPEDIEE')).toBe(false);
    expect(transitionAutorisee('LIVREE', 'ANNULEE')).toBe(false);
  });
});
