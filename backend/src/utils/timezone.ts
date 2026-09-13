import prisma from './prisma';

// utils/timezone.ts — Single source of truth for company-aware timezone ops.
// The company timezone comes from ConfiguracaoEmpresa.fusoHorario; when no
// company config exists the system falls back to America/Sao_Paulo (legacy
// target behavior). All helpers are pure and deterministic (formatToParts,
// hourCycle h23) so day boundaries and time computations are stable.

export const FUSO_PADRAO = 'America/Sao_Paulo';

/** Resolves a company timezone string, falling back to America/Sao_Paulo. */
export function resolverFusoHorario(fuso?: string | null): string {
  return fuso && typeof fuso === 'string' && fuso.trim().length > 0 ? fuso.trim() : FUSO_PADRAO;
}

/** Wall-clock parts (local time) of `data` in the given timezone. */
function partesLocais(data: Date, fuso: string): Record<string, string> {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: fuso,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  return fmt.formatToParts(data).reduce<Record<string, string>>((acc, part) => {
    if (part.type !== 'literal') acc[part.type] = part.value;
    return acc;
  }, {});
}

/**
 * Current instant's wall-clock in the given timezone, as a Date whose UTC
 * getters reflect the local wall-clock (deterministic — no locale parsing).
 */
export function agoraEm(fuso: string = FUSO_PADRAO): Date {
  const tz = resolverFusoHorario(fuso);
  const p = partesLocais(new Date(), tz);
  return new Date(Date.UTC(
    Number(p.year),
    Number(p.month) - 1,
    Number(p.day),
    Number(p.hour),
    Number(p.minute),
    Number(p.second)
  ));
}

/** Current date in the given timezone as 'YYYY-MM-DD'. */
export function dataLocalString(fuso: string = FUSO_PADRAO): string {
  const tz = resolverFusoHorario(fuso);
  const p = partesLocais(new Date(), tz);
  return `${p.year}-${p.month}-${p.day}`;
}

/**
 * UTC offset (minutes) of the given timezone at `data`.
 * America/Sao_Paulo → -180; America/Lima → -300.
 */
export function offsetMinutosDoFuso(fuso: string = FUSO_PADRAO, data: Date = new Date()): number {
  const tz = resolverFusoHorario(fuso);
  const p = partesLocais(data, tz);
  const localComoUTC = Date.UTC(
    Number(p.year),
    Number(p.month) - 1,
    Number(p.day),
    Number(p.hour),
    Number(p.minute),
    Number(p.second)
  );
  return Math.round((localComoUTC - data.getTime()) / 60000);
}

function formatarOffset(offsetMin: number): string {
  const sign = offsetMin >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMin);
  const hh = String(Math.floor(abs / 60)).padStart(2, '0');
  const mm = String(abs % 60).padStart(2, '0');
  return `${sign}${hh}:${mm}`;
}

/** Current time in the given timezone as 'YYYY-MM-DDTHH:MM:SS±HH:MM' ISO. */
export function toTimeTzString(fuso: string = FUSO_PADRAO): string {
  const tz = resolverFusoHorario(fuso);
  const p = partesLocais(new Date(), tz);
  const offset = formatarOffset(offsetMinutosDoFuso(tz, new Date()));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}${offset}`;
}

/**
 * Converts a local date string ('YYYY-MM-DD') to a UTC Date at noon
 * (T12:00:00Z) so the UTC date components match the local calendar date.
 * Invariant relied upon by parseHoraParaDate and month boundaries.
 */
export function toUTCNoon(dataStr: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dataStr)) {
    throw new Error('Invalid date string format: YYYY-MM-DD expected');
  }
  const [ano, mes, dia] = dataStr.split('-').map(Number);
  const data = new Date(`${dataStr}T12:00:00Z`);
  // Strict calendar-date validation: the Date constructor silently normalizes
  // impossible dates (2026-02-31 → 2026-03-03) and yields Invalid Date for
  // out-of-range month/day values; reject both so callers never persist or
  // compute on a different date than the one sent.
  if (
    Number.isNaN(data.getTime()) ||
    data.getUTCFullYear() !== ano ||
    data.getUTCMonth() + 1 !== mes ||
    data.getUTCDate() !== dia
  ) {
    throw new Error(`Invalid calendar date: ${dataStr}`);
  }
  return data;
}

/** Company-aware timezone lookup with legacy fallback for missing config. */
export async function fusoHorarioDaEmpresa(empresaId: string | null | undefined): Promise<string> {
  if (!empresaId) return FUSO_PADRAO;
  const config = await prisma.configuracaoEmpresa.findUnique({ where: { empresaId } });
  return resolverFusoHorario(config?.fusoHorario);
}

/** Daily work target in minutes, with the legacy 8h fallback. */
export async function cargaHorariaDiariaDaEmpresa(empresaId: string | null | undefined): Promise<number> {
  if (!empresaId) return 480;
  const config = await prisma.configuracaoEmpresa.findUnique({ where: { empresaId } });
  return config?.cargaHorariaDiaria ?? 480;
}
