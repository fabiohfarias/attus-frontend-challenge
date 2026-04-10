import { AbstractControl, ValidationErrors } from '@angular/forms';

/**
 * Valida formato de CPF (###.###.###-## ou ###########).
 * Verifica dígitos verificadores conforme algoritmo oficial.
 */
export function cpfValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value as string;
  if (!value) return null;

  const cpf = value.replace(/\D/g, '');

  if (cpf.length !== 11) {
    return { cpf: 'CPF deve conter 11 dígitos' };
  }

  if (/^(\d)\1{10}$/.test(cpf)) {
    return { cpf: 'CPF inválido' };
  }

  let soma = 0;
  for (let i = 0; i < 9; i++) {
    soma += parseInt(cpf.charAt(i), 10) * (10 - i);
  }
  let resto = (soma * 10) % 11;
  if (resto === 10) resto = 0;
  if (resto !== parseInt(cpf.charAt(9), 10)) {
    return { cpf: 'CPF inválido' };
  }

  soma = 0;
  for (let i = 0; i < 10; i++) {
    soma += parseInt(cpf.charAt(i), 10) * (11 - i);
  }
  resto = (soma * 10) % 11;
  if (resto === 10) resto = 0;
  if (resto !== parseInt(cpf.charAt(10), 10)) {
    return { cpf: 'CPF inválido' };
  }

  return null;
}
