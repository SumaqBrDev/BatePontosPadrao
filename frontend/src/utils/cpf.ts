/**
 * CPF validation and formatting utilities
 * Brazilian CPF (Cadastro de Pessoas Físicas) algorithm
 */

/**
 * Validates a Brazilian CPF number including check digits (DV1 and DV2)
 * Accepts formatted (123.456.789-09) or raw (12345678909) strings
 */
export function validarCPF(cpf: string): boolean {
  const nums = cpf.replace(/\D/g, '');
  
  // Must be exactly 11 digits
  if (nums.length !== 11) return false;
  
  // Reject all-equal sequences (000.000.000-00, 111.111.111-11, etc.)
  if (/^(\d)\1{10}$/.test(nums)) return false;
  
  // Calculate first check digit (DV1)
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(nums[i], 10) * (10 - i);
  }
  let dv1 = (sum * 10) % 11;
  if (dv1 === 10) dv1 = 0;
  
  // Calculate second check digit (DV2)
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(nums[i], 10) * (11 - i);
  }
  let dv2 = (sum * 10) % 11;
  if (dv2 === 10) dv2 = 0;
  
  // Compare with actual digits
  return dv1 === parseInt(nums[9], 10) && dv2 === parseInt(nums[10], 10);
}

/**
 * Formats a CPF string into the standard format: 123.456.789-09
 * Strips non-digits first. Returns empty string if input is empty/null/undefined.
 */
export function formatarCPF(cpf: string): string {
  const nums = cpf.replace(/\D/g, '');
  if (nums.length === 0) return '';
  
  // Build formatted string progressively
  let formatted = '';
  for (let i = 0; i < nums.length && i < 11; i++) {
    if (i === 3 || i === 6) formatted += '.';
    if (i === 9) formatted += '-';
    formatted += nums[i];
  }
  
  return formatted;
}

/**
 * Zod refinement: use with z.string().refine(validarCPFRefinement, { message: '...' })
 * Ensures the CPF has check digits validated.
 */
export const cpfRefinement = (cpf: string): boolean => validarCPF(cpf);

/**
 * Progressive CPF mask for text inputs: 000.000.000-00.
 * Returns the masked string as the user types (max 11 digits). The form
 * value should keep ONLY the digits (normalize with `value.replace(/\D/g,'')`
 * on change); this mask is purely for display.
 */
export function maskCPFInput(value: string): string {
  const numbers = value.replace(/\D/g, '').slice(0, 11);
  if (numbers.length <= 3) return numbers;
  if (numbers.length <= 6) return `${numbers.slice(0, 3)}.${numbers.slice(3)}`;
  if (numbers.length <= 9) return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6)}`;
  return `${numbers.slice(0, 3)}.${numbers.slice(3, 6)}.${numbers.slice(6, 9)}-${numbers.slice(9)}`;
}
