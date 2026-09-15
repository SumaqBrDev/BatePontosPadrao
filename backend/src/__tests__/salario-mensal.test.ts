import { calcularResumoSalario } from '../utils/salarioMensal';

const contrato = { tipoBase: 'fulltime' as const, horasMensuais: 176, diasConfig: { '1': 8 } };
const registro = (totalTrabalhado: string, data = '2026-09-14') => ({
  dataRegistro: new Date(`${data}T12:00:00Z`),
  totalTrabalhado,
  horaEntrada: new Date(`${data}T08:00:00Z`),
  horaSaida: new Date(`${data}T17:00:00Z`),
  saidaAlmoco: new Date(`${data}T12:00:00Z`),
  retornoAlmoco: new Date(`${data}T13:00:00Z`),
  faltou: false,
  feriado: false,
});

describe('calcularResumoSalario', () => {
  it('separates normal, overtime, and ceiling excess amounts', () => {
    const resumo = calcularResumoSalario({ salarioBase: 1760, contrato, registros: [registro('10:00')] });
    expect(resumo.horasNormaisMin).toBe(480);
    expect(resumo.horasExtrasMin).toBe(120);
    expect(resumo.pagamentoNormal).toBeCloseTo(80);
    expect(resumo.pagamentoExtras).toBeCloseTo(20);
    expect(resumo.diasCompletos).toBe(1);
  });

  it('does not cap por_horas contracts without a monthly ceiling', () => {
    const resumo = calcularResumoSalario({
      salarioBase: 1000,
      contrato: { tipoBase: 'por_horas', horasMensuais: 0, diasConfig: {} },
      registros: [registro('10:00')],
    });
    expect(resumo.horasExcedenteMin).toBe(0);
    expect(resumo.horasEfetivasMin).toBe(600);
    expect(resumo.valorHora).toBeCloseTo(100);
    expect(resumo.pagamentoTotal).toBeCloseTo(1000);
  });
});
