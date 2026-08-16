import { calcularTotal } from '../utils/calcularTotal';

// WU3 / task 3.1 — Total Calculation (spec: profile-timezone-total).
// Work duration = (saída − entrada) − almoço, company-aware timezone, and
// 'HH:mm' output consistent with existing target totals (frontend slices(0,5)).
describe('calcularTotal — duração de trabalho com desconto de almoço', () => {
  const asTimeTz = (iso: string) => new Date(iso);

  it('dia completo: (saída − entrada) − almoço = 9h', () => {
    // 08:00 → 12:00 almoço 13:00 → 18:00 ⇒ 10h − 1h = 09:00
    expect(
      calcularTotal(
        asTimeTz('2026-08-19T08:00:00-03:00'),
        asTimeTz('2026-08-19T12:00:00-03:00'),
        asTimeTz('2026-08-19T13:00:00-03:00'),
        asTimeTz('2026-08-19T18:00:00-03:00')
      )
    ).toBe('09:00');
  });

  it('sábado sem almoço: apenas entrada e saída', () => {
    expect(
      calcularTotal(
        asTimeTz('2026-08-15T08:00:00-03:00'),
        null,
        null,
        asTimeTz('2026-08-15T12:00:00-03:00')
      )
    ).toBe('04:00');
  });

  it('sem hora de saída → null (dia incompleto não totaliza)', () => {
    expect(
      calcularTotal(
        asTimeTz('2026-08-19T08:00:00-03:00'),
        asTimeTz('2026-08-19T12:00:00-03:00'),
        null,
        null
      )
    ).toBeNull();
  });

  it('saída antes da entrada → null', () => {
    expect(
      calcularTotal(
        asTimeTz('2026-08-19T18:00:00-03:00'),
        null,
        null,
        asTimeTz('2026-08-19T08:00:00-03:00')
      )
    ).toBeNull();
  });

  it('minutos corretos com padStart (9h05)', () => {
    expect(
      calcularTotal(
        asTimeTz('2026-08-19T07:55:00-03:00'),
        null,
        null,
        asTimeTz('2026-08-19T17:00:00-03:00')
      )
    ).toBe('09:05');
  });

  it('aceita strings ISO e extrai o trecho de hora', () => {
    expect(
      calcularTotal('2026-08-19T08:00:00-03:00', null, null, '2026-08-19T17:00:00-03:00')
    ).toBe('09:00');
  });

  it('fuso é aceito e mantém o cálculo estável para os mesmos instantes', () => {
    const entrada = asTimeTz('2026-08-19T11:00:00-03:00'); // 14:00Z
    const saida = asTimeTz('2026-08-19T19:00:00-03:00'); // 22:00Z
    expect(calcularTotal(entrada, null, null, saida, 'America/Sao_Paulo')).toBe('08:00');
    expect(calcularTotal(entrada, null, null, saida, 'America/Lima')).toBe('08:00');
  });

  it('almoço sem retorno não desconta', () => {
    expect(
      calcularTotal(
        asTimeTz('2026-08-19T08:00:00-03:00'),
        asTimeTz('2026-08-19T12:00:00-03:00'),
        null,
        asTimeTz('2026-08-19T17:00:00-03:00')
      )
    ).toBe('09:00');
  });
});
