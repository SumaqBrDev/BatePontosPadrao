export type ClassificacaoDia = 'nao_laboral' | 'falta' | 'parcial' | 'irregular' | 'completo';

export type RegistroParaClassificacao = {
  horaEntrada?: Date | null;
  saidaAlmoco?: Date | null;
  retornoAlmoco?: Date | null;
  horaSaida?: Date | null;
  totalTrabalhado?: string | null;
  faltou?: boolean;
  feriado?: boolean;
};

function isoWeekday(data: Date): number {
  const weekday = data.getUTCDay();
  return weekday === 0 ? 7 : weekday;
}

export function horasDoContratoNoDia(diasConfig: Record<string, number>, data: Date): number {
  const horas = Number(diasConfig[String(isoWeekday(data))] ?? 0);
  return Number.isFinite(horas) && horas > 0 ? horas : 0;
}

export function calcularHorasMensuais(diasConfig: Record<string, number>): number {
  const horasPorDia = (dia: string) => Number(diasConfig[dia] ?? 0);
  const corresponde = (esperado: Record<string, number>) =>
    Object.keys(esperado).every((dia) => horasPorDia(dia) === esperado[dia])
    && Object.entries(diasConfig).every(([dia, horas]) => {
      const numero = Number(horas);
      return Number.isFinite(numero) && numero >= 0 && (esperado[dia] ?? 0) === numero;
    });

  // These are explicit business ceilings, rather than a 4.33-week estimate.
  if (corresponde({ '1': 8, '2': 8, '3': 8, '4': 8, '5': 8, '6': 4 })) return 176;
  if (corresponde({ '1': 4, '2': 4, '3': 4, '4': 4, '5': 4, '6': 2 })) return 88;

  const horasSemana = Object.values(diasConfig).reduce((total, horas) => {
    const numero = Number(horas);
    return total + (Number.isFinite(numero) && numero > 0 ? numero : 0);
  }, 0);
  return Math.round(horasSemana * 4.33);
}

export function temDireitoAlmoco(diasConfig: Record<string, number>, data: Date): boolean {
  return horasDoContratoNoDia(diasConfig, data) >= 8;
}

function tempoParaMinutos(valor: string | null | undefined): number {
  if (!valor) return 0;
  const [horas = 0, minutos = 0] = String(valor).split(':').map(Number);
  return (Number.isFinite(horas) ? horas : 0) * 60 + (Number.isFinite(minutos) ? minutos : 0);
}

function intervaloEmMinutos(inicio: Date | null | undefined, fim: Date | null | undefined): number {
  if (!inicio || !fim) return 0;
  const intervalo = fim.getTime() - inicio.getTime();
  return Number.isFinite(intervalo) && intervalo > 0 ? Math.floor(intervalo / 60_000) : 0;
}

export function classificarDia(
  registro: RegistroParaClassificacao,
  diasConfig: Record<string, number>,
  data: Date,
  toleranciaMinutos = 10,
): ClassificacaoDia {
  const horasContrato = horasDoContratoNoDia(diasConfig, data);
  if (horasContrato === 0 || registro.feriado) return 'nao_laboral';
  if (registro.faltou) return 'falta';

  const temAlmocoObrigatorio = horasContrato >= 8;
  const temMarcacoesObrigatorias = Boolean(registro.horaEntrada && registro.horaSaida)
    && (!temAlmocoObrigatorio || Boolean(registro.saidaAlmoco && registro.retornoAlmoco));
  if (!temMarcacoesObrigatorias) return 'parcial';

  if (temAlmocoObrigatorio && intervaloEmMinutos(registro.saidaAlmoco, registro.retornoAlmoco) < 60) {
    return 'irregular';
  }

  // A tolerância continua compatível com a API, mas não reduz a jornada mínima para completo.
  void toleranciaMinutos;
  return tempoParaMinutos(registro.totalTrabalhado) >= horasContrato * 60
    ? 'completo'
    : 'irregular';
}
