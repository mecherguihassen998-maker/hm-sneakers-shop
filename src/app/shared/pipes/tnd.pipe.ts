import { Pipe, PipeTransform } from '@angular/core';
import { Millimes } from '../../models/produit.model';

const ESPACE_FINE = '\u202f';
const ESPACE_INSECABLE = '\u00a0';

/**
 * Formate un montant en millimes à la tunisienne : 24500 → « 24,500 DT »,
 * 1289000 → « 1 289,000 DT ». Trois décimales, virgule, milliers séparés.
 */
@Pipe({ name: 'tnd' })
export class TndPipe implements PipeTransform {
  transform(millimes: Millimes | null | undefined): string {
    if (millimes === null || millimes === undefined) return '';
    return formaterTnd(millimes);
  }
}

export function formaterTnd(millimes: Millimes): string {
  const signe = millimes < 0 ? '-' : '';
  const absolu = Math.abs(Math.round(millimes));
  const dinars = Math.floor(absolu / 1000).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ESPACE_FINE);
  const reste = String(absolu % 1000).padStart(3, '0');
  return `${signe}${dinars},${reste}${ESPACE_INSECABLE}DT`;
}
