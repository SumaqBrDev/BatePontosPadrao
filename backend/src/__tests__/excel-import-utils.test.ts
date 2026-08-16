import { ValidationError } from '../utils/errors';
import {
  extrairNumeroAula,
  linhasParaRegistros,
  normalizarAulasImportacao,
  numerosDuplicados,
  numerosSobrepostos,
} from '../utils/excelImport';

// WU5 / task 5.1 — pure validation helpers for the atomic Excel lesson import.
// These unit tests pin the source-parity parsing contract (399bf54):
// header row `Volume | Aula | Título | Projeto | Página`, digit extraction
// from alphanumeric aula strings, sequential numbering for course import,
// and whole-file rejection on malformed rows / duplicate numbers / overlap.

describe('WU5 — extrairNumeroAula (source parity)', () => {
  it('returns the value as-is when the cell is already a number', () => {
    expect(extrairNumeroAula(3)).toBe(3);
    expect(extrairNumeroAula(0)).toBe(0);
  });

  it('extracts the first digit run from an alphanumeric string', () => {
    expect(extrairNumeroAula('Class 1')).toBe(1);
    expect(extrairNumeroAula('Aula 42')).toBe(42);
    expect(extrairNumeroAula('Vol 2 - Aula 7')).toBe(2);
  });

  it('returns NaN for non-numeric values (drives whole-file rejection)', () => {
    expect(Number.isNaN(extrairNumeroAula('abc'))).toBe(true);
    expect(Number.isNaN(extrairNumeroAula(''))).toBe(true);
    expect(Number.isNaN(extrairNumeroAula(null))).toBe(true);
    expect(Number.isNaN(extrairNumeroAula(undefined))).toBe(true);
  });
});

describe('WU5 — linhasParaRegistros (header mapping)', () => {
  const cabecalho = ['Volume', 'Aula', 'Título', 'Projeto', 'Página'];

  it('maps the first non-empty row as header and later rows as records', () => {
    const registros = linhasParaRegistros([
      cabecalho,
      ['Vol 1', 1, 'Introdução', 'Projeto A', 'p. 5'],
      ['Vol 1', 2, 'Configuração', 'Projeto A', 'p. 10'],
    ]);
    expect(registros).toHaveLength(2);
    expect(registros[0]).toEqual({
      Volume: 'Vol 1', Aula: 1, Título: 'Introdução', Projeto: 'Projeto A', Página: 'p. 5',
    });
    expect(registros[1].Título).toBe('Configuração');
  });

  it('skips fully-empty rows between data rows', () => {
    const registros = linhasParaRegistros([
      cabecalho,
      ['Vol 1', 1, 'Introdução'],
      [],
      ['Vol 1', 2, 'Configuração'],
    ]);
    expect(registros).toHaveLength(2);
  });

  it('returns an empty list for a header-only sheet', () => {
    expect(linhasParaRegistros([cabecalho])).toHaveLength(0);
  });

  it('returns an empty list when no non-empty row exists', () => {
    expect(linhasParaRegistros([])).toHaveLength(0);
    expect(linhasParaRegistros([[], []])).toHaveLength(0);
  });

  it('handles cells missing from a data row (sparse row)', () => {
    const registros = linhasParaRegistros([
      cabecalho,
      ['Vol 1', 1, 'Introdução'], // no Projeto/Página columns
    ]);
    expect(registros[0].Projeto).toBeUndefined();
    expect(registros[0].Título).toBe('Introdução');
  });
});

describe('WU5 — normalizarAulasImportacao (whole-file row validation)', () => {
  it('assigns sequential numbers (row order) for course import', () => {
    const aulas = normalizarAulasImportacao(
      [
        { Título: 'Introdução', Projeto: 'Projeto A' },
        { Título: 'Configuração' },
        { Titulo: 'Avaliação', Descricao: 'Prova final' },
      ],
      { numeracaoSequencial: true }
    );
    expect(aulas).toHaveLength(3);
    expect(aulas[0]).toEqual({ numero: 1, titulo: 'Introdução', descricao: 'Projeto A' });
    expect(aulas[1]).toEqual({ numero: 2, titulo: 'Configuração', descricao: null });
    // 'Titulo'/'Descricao' header variants (source parity)
    expect(aulas[2]).toEqual({ numero: 3, titulo: 'Avaliação', descricao: 'Prova final' });
  });

  it('reads explicit aula numbers from the Aula column for existing-course import', () => {
    const aulas = normalizarAulasImportacao(
      [
        { Aula: 1, Título: 'Introdução' },
        { Aula: 'Class 3', Título: 'Aula 3' },
      ],
      { numeracaoSequencial: false }
    );
    expect(aulas).toHaveLength(2);
    expect(aulas[0].numero).toBe(1);
    expect(aulas[1].numero).toBe(3);
  });

  it('rejects the whole file when a row has no title', () => {
    expect(() =>
      normalizarAulasImportacao([{ Aula: 1, Título: '' }], { numeracaoSequencial: false })
    ).toThrow(ValidationError);
    expect(() =>
      normalizarAulasImportacao([{ Título: 'ok' }, { Título: '   ' }], { numeracaoSequencial: true })
    ).toThrow(ValidationError);
  });

  it('rejects the whole file when an aula number cannot be parsed', () => {
    expect(() =>
      normalizarAulasImportacao([{ Aula: 'abc', Título: 'X' }], { numeracaoSequencial: false })
    ).toThrow(ValidationError);
  });

  it('rejects an empty record list', () => {
    expect(() => normalizarAulasImportacao([], { numeracaoSequencial: true })).toThrow(ValidationError);
  });
});

describe('WU5 — numerosDuplicados / numerosSobrepostos', () => {
  it('finds duplicate numbers in file order', () => {
    expect(numerosDuplicados([1, 2, 2, 3, 1])).toEqual([1, 2]);
    expect(numerosDuplicados([5, 5, 5])).toEqual([5]);
    expect(numerosDuplicados([1, 2, 3])).toEqual([]);
    expect(numerosDuplicados([])).toEqual([]);
  });

  it('finds numbers that overlap existing course lessons', () => {
    expect(numerosSobrepostos([1, 2, 3], new Set([2, 4]))).toEqual([2]);
    expect(numerosSobrepostos([1, 1, 2], new Set([1]))).toEqual([1]);
    expect(numerosSobrepostos([4, 5], new Set([1, 2]))).toEqual([]);
    expect(numerosSobrepostos([], new Set([1]))).toEqual([]);
  });
});
