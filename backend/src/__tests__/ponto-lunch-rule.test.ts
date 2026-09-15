import { calcularTotaisERegistro } from '../controllers/ponto.controller';

const registro = (horas: Partial<Record<'horaEntrada' | 'horaSaida' | 'saidaAlmoco' | 'retornoAlmoco', Date>> = {}) => ({
  horaEntrada: new Date('2026-09-14T08:00:00-03:00'),
  horaSaida: new Date('2026-09-14T17:00:00-03:00'),
  saidaAlmoco: null,
  retornoAlmoco: null,
  ...horas,
}) as any;

describe('ponto lunch rule', () => {
  it('does not deduct lunch for a four-hour contract without lunch stamps', () => {
    expect(calcularTotaisERegistro(registro(), 1, 'America/Sao_Paulo', false, 240, false).totalTrabalhado).toBe('09:00');
  });

  it('deducts lunch for a nine-hour contract', () => {
    expect(calcularTotaisERegistro(registro({ saidaAlmoco: new Date('2026-09-14T12:00:00-03:00'), retornoAlmoco: new Date('2026-09-14T13:00:00-03:00') }), 1, 'America/Sao_Paulo', false, 540, true).totalTrabalhado).toBe('08:00');
  });

  it('uses the company fallback decision when there is no contract', () => {
    const noLunch = calcularTotaisERegistro(registro(), 1, 'America/Sao_Paulo', false, 480, false);
    const withLunch = calcularTotaisERegistro(registro({
      saidaAlmoco: new Date('2026-09-14T12:00:00-03:00'),
      retornoAlmoco: new Date('2026-09-14T13:00:00-03:00'),
    }), 1, 'America/Sao_Paulo', false, 480, true);
    expect(noLunch.totalTrabalhado).toBe('09:00');
    expect(withLunch.totalTrabalhado).toBe('08:00');
  });

  it('marks a day as partial when required lunch stamps are missing for an eight-hour contract', () => {
    expect(calcularTotaisERegistro(registro(), 1, 'America/Sao_Paulo', false, 480, true).status).toBe('vermelho');
  });

  it('marks a day as irregular when required stamps exist but worked time is below contract minutes', () => {
    const result = calcularTotaisERegistro(registro({
      horaSaida: new Date('2026-09-14T16:45:00-03:00'),
      saidaAlmoco: new Date('2026-09-14T12:00:00-03:00'),
      retornoAlmoco: new Date('2026-09-14T13:00:00-03:00'),
    }), 1, 'America/Sao_Paulo', false, 480, true, 10);

    expect(result.totalTrabalhado).toBe('07:45');
    expect(result.status).toBe('amarelo');
  });

  it('marks seven hours and fifty-nine minutes as irregular without applying tolerance to complete status', () => {
    const result = calcularTotaisERegistro(registro({
      horaSaida: new Date('2026-09-14T16:59:00-03:00'),
      saidaAlmoco: new Date('2026-09-14T12:00:00-03:00'),
      retornoAlmoco: new Date('2026-09-14T13:00:00-03:00'),
    }), 1, 'America/Sao_Paulo', false, 480, true, 10);

    expect(result.totalTrabalhado).toBe('07:59');
    expect(result.status).toBe('amarelo');
  });

  it('marks a short lunch as irregular even when worked time exceeds the contract', () => {
    const result = calcularTotaisERegistro(registro({
      horaSaida: new Date('2026-09-14T18:59:00-03:00'),
      saidaAlmoco: new Date('2026-09-14T12:00:00-03:00'),
      retornoAlmoco: new Date('2026-09-14T12:59:00-03:00'),
    }), 1, 'America/Sao_Paulo', false, 480, true);

    expect(result.totalTrabalhado).toBe('10:00');
    expect(result.status).toBe('amarelo');
  });

  it('marks a day as complete with exactly sixty minutes of lunch and the contracted duration', () => {
    const result = calcularTotaisERegistro(registro({
      horaSaida: new Date('2026-09-14T17:00:00-03:00'),
      saidaAlmoco: new Date('2026-09-14T12:00:00-03:00'),
      retornoAlmoco: new Date('2026-09-14T13:00:00-03:00'),
    }), 1, 'America/Sao_Paulo', false, 480, true);

    expect(result.totalTrabalhado).toBe('08:00');
    expect(result.status).toBe('verde');
  });
});
