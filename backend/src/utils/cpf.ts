/**
 * CPF validation utility for backend
 * Brazilian CPF (Cadastro de Pessoas Físicas) check digit algorithm
 */

/**
 * Validates a Brazilian CPF number including check digits (DV1 and DV2)
 * Accepts raw digits string (11 characters).
 */
export function validarCPF(cpf: string): boolean {
  // Must be exactly 11 digits
  if (cpf.length !== 11) return false;
  
  // Reject all-equal sequences
  if (/^(\d)\1{10}$/.test(cpf)) return false;
  
  // Calculate first check digit (DV1)
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(cpf[i], 10) * (10 - i);
  }
  let dv1 = (sum * 10) % 11;
  if (dv1 === 10) dv1 = 0;
  
  // Calculate second check digit (DV2)
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(cpf[i], 10) * (11 - i);
  }
  let dv2 = (sum * 10) % 11;
  if (dv2 === 10) dv2 = 0;
  
  // Compare with actual digits
  return dv1 === parseInt(cpf[9], 10) && dv2 === parseInt(cpf[10], 10);
}
