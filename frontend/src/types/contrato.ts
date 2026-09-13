export type TipoContratoBase = 'fulltime' | 'meio_periodo' | 'por_horas';

export interface TipoContrato {
  id: number;
  nome: string;
  tipoBase: TipoContratoBase;
  horasMensuais: number;
  diasConfig: Record<string, number>;
  ativo: boolean;
}

export interface SalarioMensalColaborador {
  usuarioId: string;
  nome: string;
  tipoContrato: string | null;
  tipoBase: TipoContratoBase | null;
  horasContratoMes: number;
  horasNormaisMin: number;
  horasExtrasMin: number;
  horasTotaisMin: number;
  horasExcedenteMin: number;
  salarioBase: number;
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
}

export type ClassificacaoDia = 'completo' | 'parcial' | 'irregular' | 'falta' | 'nao_laboral';
