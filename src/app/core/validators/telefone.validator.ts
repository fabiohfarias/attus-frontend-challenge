import { AbstractControl, ValidationErrors } from '@angular/forms';

/**
 * Valida formato de telefone brasileiro.
 * Aceita: (XX) XXXXX-XXXX, (XX) XXXX-XXXX, ou somente dígitos (10-11).
 */
export function telefoneValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value as string;
  if (!value) return null;

  const digits = value.replace(/\D/g, '');

  if (digits.length < 10 || digits.length > 11) {
    return { telefone: 'Telefone deve conter 10 ou 11 dígitos' };
  }

  return null;
}
