// utils/calcularTotal.ts — work duration with lunch subtraction.
// Port of jumper_bate_pontos @399bf54 calcularTotal, adapted:
//  - company-aware timezone for local time extraction (spec: Total Calculation)
//  - 'HH:mm' output, consistent with existing target totals (frontend
//    consumers slice(0,5)); the source returned 'HH:mm:ss'.
// Returns null when the day is incomplete or the times are incoherent.

import { FUSO_PADRAO, resolverFusoHorario } from './timezone';

function minutosDePartes(p: Record<string, string>): number {
  return Number(p.hour) * 60 + Number(p.minute);
}

/**
 * Total trabalhado = (saída − entrada) − almoço, em 'HH:mm'.
 * @param entradaVal   hora de entrada (Date TimeTz ou string ISO)
 * @param saidaAlmoco  saída para o almoço (opcional)
 * @param retornoAlmoco retorno do almoço (opcional)
 * @param horaSaidaVal hora de saída final
 * @param fuso         fuso da empresa (padrão America/Sao_Paulo)
 * @param descontaAlmoco se false, ignora integralmente as marcações de almoço
 */
export function calcularTotal(
  entradaVal: unknown,
  saidaAlmocoVal: unknown,
  retornoAlmocoVal: unknown,
  horaSaidaVal: unknown,
  fuso: string = FUSO_PADRAO,
  descontaAlmoco: boolean = true
): string | null {
  const tz = resolverFusoHorario(fuso);

  const getLocalTimeStr = (d: unknown): string | null => {
    if (!d) return null;
    if (d instanceof Date) {
      const fmt = new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23',
      });
      const p = fmt.formatToParts(d).reduce<Record<string, string>>((acc, part) => {
        if (part.type !== 'literal') acc[part.type] = part.value;
        return acc;
      }, {});
      return `${p.hour}:${p.minute}:${p.second}`;
    }
    const s = String(d);
    if (s.includes('T')) {
      const timePart = s.split('T')[1];
      return timePart ? timePart.slice(0, 8) : null;
    }
    return s.slice(0, 8);
  };

  const ent = getLocalTimeStr(entradaVal);
  const sai = getLocalTimeStr(horaSaidaVal);

  if (!ent || !sai) return null;

  const entradaMin = minutosDePartes({
    hour: ent.slice(0, 2),
    minute: ent.slice(3, 5),
    second: ent.slice(6, 8),
  });
  const saidaMin = minutosDePartes({
    hour: sai.slice(0, 2),
    minute: sai.slice(3, 5),
    second: sai.slice(6, 8),
  });

  if (saidaMin <= entradaMin) return null;

  let diff = saidaMin - entradaMin;

  const almSaida = getLocalTimeStr(saidaAlmocoVal);
  const almRetorno = getLocalTimeStr(retornoAlmocoVal);

  if (descontaAlmoco && almSaida && almRetorno) {
    const almSaidaMin = minutosDePartes({
      hour: almSaida.slice(0, 2),
      minute: almSaida.slice(3, 5),
      second: almSaida.slice(6, 8),
    });
    const almRetornoMin = minutosDePartes({
      hour: almRetorno.slice(0, 2),
      minute: almRetorno.slice(3, 5),
      second: almRetorno.slice(6, 8),
    });
    if (almRetornoMin > almSaidaMin) {
      diff -= almRetornoMin - almSaidaMin;
    }
  }

  if (diff <= 0) return null;

  const hh = String(Math.floor(diff / 60)).padStart(2, '0');
  const mm = String(diff % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}
