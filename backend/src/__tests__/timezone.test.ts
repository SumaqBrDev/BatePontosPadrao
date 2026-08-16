import {
  FUSO_PADRAO,
  agoraEm,
  dataLocalString,
  offsetMinutosDoFuso,
  resolverFusoHorario,
  toTimeTzString,
  toUTCNoon,
} from '../utils/timezone';

// WU3 / task 3.1 — Company-Aware Timezone (spec: profile-timezone-total).
// Company ConfiguracaoEmpresa.fusoHorario drives day boundaries and time
// computations, falling back to America/Sao_Paulo (target legacy behavior).
describe('timezone — fuso da empresa com fallback America/Sao_Paulo', () => {
  afterEach(() => jest.useRealTimers());

  it('resolverFusoHorario cai para America/Sao_Paulo sem config', () => {
    expect(resolverFusoHorario(undefined)).toBe('America/Sao_Paulo');
    expect(resolverFusoHorario(null)).toBe('America/Sao_Paulo');
    expect(resolverFusoHorario('')).toBe('America/Sao_Paulo');
  });

  it('resolverFusoHorario preserva o fuso configurado na empresa', () => {
    expect(resolverFusoHorario('America/Lima')).toBe('America/Lima');
  });

  it('dataLocalString usa o fuso da empresa na fronteira de meia-noite', () => {
    // 2026-08-19T04:00:00Z → SP (UTC-3) 01:00 do dia 19; Lima (UTC-5) 23:00 do dia 18.
    jest.useFakeTimers().setSystemTime(new Date('2026-08-19T04:00:00Z'));
    expect(dataLocalString('America/Sao_Paulo')).toBe('2026-08-19');
    expect(dataLocalString('America/Lima')).toBe('2026-08-18');
  });

  it('agoraEm expõe o relógio local do fuso nos getters UTC', () => {
    jest.useFakeTimers().setSystemTime(new Date('2026-08-19T04:00:00Z'));
    const lima = agoraEm('America/Lima');
    expect(lima.getUTCFullYear()).toBe(2026);
    expect(lima.getUTCMonth()).toBe(7); // agosto
    expect(lima.getUTCDate()).toBe(18);
    expect(lima.getUTCHours()).toBe(23);
  });

  it('offsetMinutosDoFuso retorna offset fixo por fuso (SP -180, Lima -300)', () => {
    const instante = new Date('2026-08-19T04:00:00Z');
    expect(offsetMinutosDoFuso('America/Sao_Paulo', instante)).toBe(-180);
    expect(offsetMinutosDoFuso('America/Lima', instante)).toBe(-300);
  });

  it('toTimeTzString gera ISO com offset do fuso (SP -03:00, Lima -05:00)', () => {
    jest.useFakeTimers().setSystemTime(new Date('2026-08-19T04:00:00Z'));
    expect(toTimeTzString('America/Sao_Paulo')).toBe('2026-08-19T01:00:00-03:00');
    expect(toTimeTzString('America/Lima')).toBe('2026-08-18T23:00:00-05:00');
  });

  it('toTimeTzString sem argumento usa o fuso padrão America/Sao_Paulo', () => {
    jest.useFakeTimers().setSystemTime(new Date('2026-08-19T04:00:00Z'));
    expect(toTimeTzString()).toBe('2026-08-19T01:00:00-03:00');
  });

  it('toUTCNoon converte YYYY-MM-DD para meio-dia UTC (estável)', () => {
    expect(toUTCNoon('2026-08-19').toISOString()).toBe('2026-08-19T12:00:00.000Z');
    expect(FUSO_PADRAO).toBe('America/Sao_Paulo');
  });

  it('toUTCNoon rejeita formatos inválidos', () => {
    expect(() => toUTCNoon('19/08/2026')).toThrow(/YYYY-MM-DD/);
    expect(() => toUTCNoon('2026-8-19')).toThrow(/YYYY-MM-DD/);
  });

  // WU3 remediation — strict calendar-date validation (protects adicionar-dia).
  it('toUTCNoon rejeita datas de calendário impossíveis', () => {
    expect(() => toUTCNoon('2026-02-31')).toThrow(/calendar date/i);
    expect(() => toUTCNoon('2025-02-29')).toThrow(/calendar date/i); // não bissexto
    expect(() => toUTCNoon('2026-04-31')).toThrow(/calendar date/i);
    expect(() => toUTCNoon('2026-13-01')).toThrow(/calendar date/i);
    expect(() => toUTCNoon('2026-08-32')).toThrow(/calendar date/i);
    expect(() => toUTCNoon('2026-08-00')).toThrow(/calendar date/i);
  });

  it('toUTCNoon aceita dia bissexto válido (2024-02-29)', () => {
    expect(toUTCNoon('2024-02-29').toISOString()).toBe('2024-02-29T12:00:00.000Z');
  });

  it('toUTCNoon aceita o último dia de um mês de 31 dias (2026-08-31)', () => {
    expect(toUTCNoon('2026-08-31').toISOString()).toBe('2026-08-31T12:00:00.000Z');
  });
});
