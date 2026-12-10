import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Validateur personnalisé du numéro de carte : 16 chiffres, puis la clé de Luhn,
 * le calcul que font les vraies passerelles pour repérer une faute de frappe.
 */
export function numeroCarteValidator(): ValidatorFn {
  return (control: AbstractControl<string>): ValidationErrors | null => {
    const chiffres = (control.value ?? '').replace(/\s/g, '');
    if (chiffres === '') return null;
    if (!/^\d{16}$/.test(chiffres)) return { longueurCarte: true };
    return respecteLuhn(chiffres) ? null : { luhn: true };
  };
}

export function respecteLuhn(chiffres: string): boolean {
  let somme = 0;
  for (let i = 0; i < chiffres.length; i++) {
    let chiffre = Number(chiffres[chiffres.length - 1 - i]);
    if (i % 2 === 1) {
      chiffre *= 2;
      if (chiffre > 9) chiffre -= 9;
    }
    somme += chiffre;
  }
  return somme % 10 === 0;
}

/** MM/AA, et pas dans le passé (une carte reste valable jusqu'à la fin de son mois). */
export function expirationValidator(maintenant: () => number): ValidatorFn {
  return (control: AbstractControl<string>): ValidationErrors | null => {
    const valeur = (control.value ?? '').trim();
    if (valeur === '') return null;
    const correspondance = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(valeur);
    if (!correspondance) return { formatExpiration: true };
    const finDuMois = new Date(2000 + Number(correspondance[2]), Number(correspondance[1]), 1);
    return finDuMois.getTime() > maintenant() ? null : { carteExpiree: true };
  };
}

export function cvvValidator(): ValidatorFn {
  return (control: AbstractControl<string>): ValidationErrors | null => {
    const valeur = (control.value ?? '').trim();
    if (valeur === '') return null;
    return /^\d{3}$/.test(valeur) ? null : { formatCvv: true };
  };
}

/** Téléphone tunisien : 8 chiffres, espaces tolérés (22 123 456). */
export function telephoneTunisienValidator(): ValidatorFn {
  return (control: AbstractControl<string>): ValidationErrors | null => {
    const chiffres = (control.value ?? '').replace(/\s/g, '');
    if (chiffres === '') return null;
    return /^\d{8}$/.test(chiffres) ? null : { telephone: true };
  };
}

/** Regroupe les chiffres par 4 pendant la saisie : 4242424242424242 → 4242 4242 4242 4242. */
export function grouperParQuatre(saisie: string): string {
  return saisie.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
}
