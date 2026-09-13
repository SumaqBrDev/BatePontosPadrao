import { classificarDia, horasDoContratoNoDia, RegistroParaClassificacao } from './contratoUtils';

export type ContratoParaSalario = {
  tipoBase: 'fulltime' | 'meio_periodo' | 'por_horas';
  horasMensuais: number;
  diasConfig: Record<string, number>;
};

export type RegistroParaSalario = RegistroParaClassificacao & { dataRegistro: Date };

export type ResumoSalario = {
  horasContratoMes: number;
  horasNormaisMin: number;
  horasExtrasMin: number;
  horasTotaisMin: number;
  horasEfetivasMin: number;
  horasExcedenteMin: number;
  valorHora: number;
  pagamentoNormal: number;
  pagamentoExtras: number;
  pagamentoTotal: number;
  valorExcedente: number;
  diasCompletos: number;
  diasParciais: number;
  diasIrregulares: number;
  diasFalta: number;
  diasNaoLaborais: number;
};

function minutos(valor: string | null | undefined): number {
  if (!valor) return 0;
  const [h, m] = valor.split(':').map(Number);
  return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
}

function arredondar(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

export function calcularResumoSalario({
  salarioBase,
  contrato,
  registros,
}: {
  salarioBase: number;
  contrato: ContratoParaSalario;
  registros: RegistroParaSalario[];
}): ResumoSalario {
  let horasNormaisMin = 0;
  let horasExtrasMin = 0;
  const classificacoes = { completo: 0, parcial: 0, irregular: 0, falta: 0, nao_laboral: 0 };

  for (const registro of registros) {
    const reais = minutos(registro.totalTrabalhado);
    const horasDia = horasDoContratoNoDia(contrato.diasConfig, registro.dataRegistro);
    // Hourly contracts without a schedule still count all recorded time as normal.
    const limiteDia = contrato.tipoBase === 'por_horas' && horasDia === 0 ? reais : horasDia * 60;
    horasNormaisMin += Math.min(reais, limiteDia);
    horasExtrasMin += Math.max(0, reais - limiteDia);
    classificacoes[classificarDia(registro, contrato.diasConfig, registro.dataRegistro)] += 1;
  }

  const horasTotaisMin = horasNormaisMin + horasExtrasMin;
  const temTeto = contrato.horasMensuais > 0;
  const tetoMin = contrato.horasMensuais * 60;
  const horasEfetivasMin = temTeto ? Math.min(horasTotaisMin, tetoMin) : horasTotaisMin;
  const horasExcedenteMin = temTeto ? Math.max(0, horasTotaisMin - tetoMin) : 0;
  const divisor = contrato.horasMensuais > 0 ? contrato.horasMensuais : horasEfetivasMin / 60;
  const valorHora = divisor > 0 ? salarioBase / divisor : 0;
  const normaisPagas = Math.min(horasNormaisMin, horasEfetivasMin);
  const extrasPagas = Math.min(horasExtrasMin, Math.max(0, horasEfetivasMin - normaisPagas));
  const pagamentoNormal = arredondar((normaisPagas / 60) * valorHora);
  const pagamentoExtras = arredondar((extrasPagas / 60) * valorHora);

  return {
    horasContratoMes: contrato.horasMensuais,
    horasNormaisMin,
    horasExtrasMin,
    horasTotaisMin,
    horasEfetivasMin,
    horasExcedenteMin,
    valorHora: arredondar(valorHora),
    pagamentoNormal,
    pagamentoExtras,
    pagamentoTotal: arredondar(pagamentoNormal + pagamentoExtras),
    valorExcedente: arredondar((horasExcedenteMin / 60) * valorHora),
    diasCompletos: classificacoes.completo,
    diasParciais: classificacoes.parcial,
    diasIrregulares: classificacoes.irregular,
    diasFalta: classificacoes.falta,
    diasNaoLaborais: classificacoes.nao_laboral,
  };
}
