import { FormControl } from '@angular/forms';
import { describe, expect, it } from 'vitest';
import { expirationValidator, numeroCarteValidator, respecteLuhn } from './carte.validators';

describe('Validateurs de carte', () => {
  it('accepte les deux cartes de test (clé de Luhn correcte)', () => {
    expect(respecteLuhn('4242424242424242')).toBe(true);
    expect(respecteLuhn('4000000000000002')).toBe(true);
    expect(respecteLuhn('4242424242424241')).toBe(false);
  });

  it('signale un numéro trop court puis une faute de frappe', () => {
    const valider = numeroCarteValidator();
    expect(valider(new FormControl('4242 4242'))).toEqual({ longueurCarte: true });
    expect(valider(new FormControl('4242 4242 4242 4241'))).toEqual({ luhn: true });
    expect(valider(new FormControl('4242 4242 4242 4242'))).toBeNull();
  });

  it('refuse une carte expirée et un mauvais format de date', () => {
    const decembre2026 = () => new Date(2026, 11, 10).getTime();
    const valider = expirationValidator(decembre2026);
    expect(valider(new FormControl('11/26'))).toEqual({ carteExpiree: true });
    expect(valider(new FormControl('12/26'))).toBeNull();
    expect(valider(new FormControl('13/28'))).toEqual({ formatExpiration: true });
  });
});
