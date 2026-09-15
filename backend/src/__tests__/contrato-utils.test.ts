import { calcularTotal } from '../utils/calcularTotal';
import { calcularHorasMensuais, classificarDia, temDireitoAlmoco } from '../utils/contratoUtils';

const fulltime = { '1': 8, '2': 8, '3': 8, '4': 8, '5': 8, '6': 4 };
const meioPeriodo = { '1': 4, '2': 4, '3': 4, '4': 4, '5': 4, '6': 2 };

describe('contratoUtils', () => {
  it('calcula tetos mensais para contratos canônicos e customizados', () => {
    expect(calcularHorasMensuais(fulltime)).toBe(176);
    expect(calcularHorasMensuais(meioPeriodo)).toBe(88);
    expect(calcularHorasMensuais({ '1': 7, '2': 7, '3': 7, '4': 7, '5': 7 })).toBe(152);
  });

  it('exige almoço quando as horas contratuais são oito ou mais', () => {
    expect(temDireitoAlmoco({ '1': 8 }, new Date('2026-09-14T12:00:00Z'))).toBe(true);
    expect(temDireitoAlmoco({ '1': 9 }, new Date('2026-09-14T12:00:00Z'))).toBe(true);
    expect(temDireitoAlmoco({}, new Date('2026-09-14T12:00:00Z'))).toBe(false);
  });

  it('classifica dias não laborais, faltas, parciais, irregulares e completos', () => {
    const monday = new Date('2026-09-14T12:00:00Z');
    const completo = {
      horaEntrada: new Date('2026-09-14T08:00:00Z'),
      saidaAlmoco: new Date('2026-09-14T12:00:00Z'),
      retornoAlmoco: new Date('2026-09-14T13:00:00Z'),
      horaSaida: new Date('2026-09-14T17:00:00Z'),
      totalTrabalhado: '08:00',
      faltou: false,
    };
    expect(classificarDia(completo, {}, monday)).toBe('nao_laboral');
    expect(classificarDia({ ...completo, faltou: true }, fulltime, monday)).toBe('falta');
    expect(classificarDia({ ...completo, horaSaida: null }, fulltime, monday)).toBe('parcial');
    expect(classificarDia({ ...completo, totalTrabalhado: '06:00' }, fulltime, monday)).toBe('irregular');
    expect(classificarDia(completo, fulltime, monday)).toBe('completo');
  });

  it('classifica sete horas e cinquenta e nove minutos como irregular, sem aplicar tolerância ao completo', () => {
    const monday = new Date('2026-09-14T12:00:00Z');
    const registro = {
      horaEntrada: new Date('2026-09-14T08:00:00Z'),
      saidaAlmoco: new Date('2026-09-14T12:00:00Z'),
      retornoAlmoco: new Date('2026-09-14T13:00:00Z'),
      horaSaida: new Date('2026-09-14T17:00:00Z'),
      totalTrabalhado: '07:59',
      faltou: false,
    };

    expect(classificarDia(registro, fulltime, monday, 10)).toBe('irregular');
  });

  it('classifica almoço inferior a sessenta minutos como irregular mesmo com jornada suficiente', () => {
    const monday = new Date('2026-09-14T12:00:00Z');
    const registro = {
      horaEntrada: new Date('2026-09-14T08:00:00Z'),
      saidaAlmoco: new Date('2026-09-14T12:00:00Z'),
      retornoAlmoco: new Date('2026-09-14T12:59:00Z'),
      horaSaida: new Date('2026-09-14T17:59:00Z'),
      totalTrabalhado: '09:00',
      faltou: false,
    };

    expect(classificarDia(registro, fulltime, monday)).toBe('irregular');
  });

  it('permite classificação completa com almoço de exatamente sessenta minutos', () => {
    const monday = new Date('2026-09-14T12:00:00Z');
    const registro = {
      horaEntrada: new Date('2026-09-14T08:00:00Z'),
      saidaAlmoco: new Date('2026-09-14T12:00:00Z'),
      retornoAlmoco: new Date('2026-09-14T13:00:00Z'),
      horaSaida: new Date('2026-09-14T18:00:00Z'),
      totalTrabalhado: '09:00',
      faltou: false,
    };

    expect(classificarDia(registro, fulltime, monday)).toBe('completo');
  });

  it('does not subtract lunch when the contract does not require it', () => {
    const entrada = new Date('2026-09-14T08:00:00-03:00');
    const saidaAlmoco = new Date('2026-09-14T12:00:00-03:00');
    const retornoAlmoco = new Date('2026-09-14T13:00:00-03:00');
    const saida = new Date('2026-09-14T17:00:00-03:00');
    expect(calcularTotal(entrada, saidaAlmoco, retornoAlmoco, saida, 'America/Sao_Paulo', false)).toBe('09:00');
    expect(calcularTotal(entrada, saidaAlmoco, retornoAlmoco, saida, 'America/Sao_Paulo', true)).toBe('08:00');
  });
});
