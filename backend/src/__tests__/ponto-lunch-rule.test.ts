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

  it('marks a day as irregular when required stamps exist but worked time is below tolerance', () => {
    const result = calcularTotaisERegistro(registro({
      horaSaida: new Date('2026-09-14T16:45:00-03:00'),
      saidaAlmoco: new Date('2026-09-14T12:00:00-03:00'),
      retornoAlmoco: new Date('2026-09-14T13:00:00-03:00'),
    }), 1, 'America/Sao_Paulo', false, 480, true, 10);

    expect(result.totalTrabalhado).toBe('07:45');
    expect(result.status).toBe('amarelo');
  });

  it('marks a day as complete when worked time is inside the configured tolerance', () => {
    const result = calcularTotaisERegistro(registro({
      horaSaida: new Date('2026-09-14T16:50:00-03:00'),
      saidaAlmoco: new Date('2026-09-14T12:00:00-03:00'),
      retornoAlmoco: new Date('2026-09-14T13:00:00-03:00'),
    }), 1, 'America/Sao_Paulo', false, 480, true, 10);

    expect(result.totalTrabalhado).toBe('07:50');
    expect(result.status).toBe('verde');
  });
});
