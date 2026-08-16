import { ValidationError } from './errors';

// WU5 — Atomic Excel lesson import: pure parsing/validation helpers.
//
// Source parity contract (jumper_bate_pontos @399bf54):
// - First worksheet of the .xlsx; first non-empty row is the header.
// - Header names: Volume | Aula | Título | Projeto | Página.
//   'Título'/'Titulo' → lesson title; 'Projeto'/'Descrição'/'Descricao' → description.
// - Course import: lesson numbers are ASSIGNED sequentially (row order 1..N),
//   so the Aula column of the file is ignored (source: "numbers are always
//   sequential ... handles Excel files where the Aula column resets per Volume").
// - Existing-course import: lesson numbers come from the 'Aula' column, which
//   may be numeric or alphanumeric ("Class 1" → 1); the first digit run wins.
// - Target hardening (whole-file rejection): ANY non-empty row that is
//   malformed (missing title, unparseable number) rejects the ENTIRE file.

export interface AulaImportada {
  numero: number;
  titulo: string;
  descricao: string | null;
}

export interface NormalizarOpcoes {
  /** true = course import (sequential numbers); false = explicit 'Aula' column */
  numeracaoSequencial: boolean;
}

/** Source parity: numbers pass through; strings yield their first digit run. */
export function extrairNumeroAula(valor: unknown): number {
  if (typeof valor === 'number') return valor;
  const match = String(valor ?? '').match(/\d+/);
  return match ? parseInt(match[0], 10) : NaN;
}

function celulaVazia(valor: unknown): boolean {
  return valor === null || valor === undefined || String(valor).trim() === '';
}

/**
 * Maps worksheet rows (as raw cell arrays, 1 row = 1 array) to header-keyed
 * records. The first non-empty row is the header; fully-empty rows are
 * skipped. Mirrors the source's `XLSX.utils.sheet_to_json` behavior.
 */
export function linhasParaRegistros(linhas: unknown[][]): Record<string, unknown>[] {
  const indiceCabecalho = linhas.findIndex((linha) => linha.some((c) => !celulaVazia(c)));
  if (indiceCabecalho === -1) return [];

  const cabecalho = (linhas[indiceCabecalho] ?? []).map((c) =>
    c === null || c === undefined ? '' : String(c).trim()
  );

  const registros: Record<string, unknown>[] = [];
  for (let i = indiceCabecalho + 1; i < linhas.length; i++) {
    const linha = linhas[i];
    if (!linha || linha.every((c) => celulaVazia(c))) continue;
    const registro: Record<string, unknown> = {};
    cabecalho.forEach((nome, idx) => {
      if (nome) registro[nome] = linha[idx];
    });
    registros.push(registro);
  }
  return registros;
}

/**
 * Validates every row and produces the normalized lesson list. Any malformed
 * row rejects the WHOLE file (spec: whole-file rejection). Empty input rejects.
 */
export function normalizarAulasImportacao(
  registros: Record<string, unknown>[],
  opcoes: NormalizarOpcoes
): AulaImportada[] {
  if (registros.length === 0) {
    throw new ValidationError('O arquivo Excel está vazio.');
  }

  return registros.map((registro, index) => {
    const linha = index + 2; // +1 header, +1 zero-based
    const tituloRaw = registro['Título'] ?? registro['Titulo'];
    const titulo = tituloRaw === null || tituloRaw === undefined ? '' : String(tituloRaw).trim();
    if (!titulo) {
      throw new ValidationError(`Linha ${linha}: título de aula ausente ou vazio.`);
    }

    const descricaoRaw = registro['Projeto'] ?? registro['Descrição'] ?? registro['Descricao'];
    const descricao =
      descricaoRaw === null || descricaoRaw === undefined || String(descricaoRaw).trim() === ''
        ? null
        : String(descricaoRaw).trim();

    let numero: number;
    if (opcoes.numeracaoSequencial) {
      numero = index + 1;
    } else {
      numero = extrairNumeroAula(registro['Aula']);
      if (!Number.isFinite(numero)) {
        throw new ValidationError(`Linha ${linha}: número de aula inválido.`);
      }
    }
    return { numero, titulo, descricao };
  });
}

/** Duplicate values, in first-appearance order. */
export function numerosDuplicados(numeros: number[]): number[] {
  const vistos = new Set<number>();
  const primeiraOcorrencia = new Map<number, number>();
  const duplicados = new Set<number>();
  numeros.forEach((n, idx) => {
    if (vistos.has(n)) {
      duplicados.add(n);
    } else {
      vistos.add(n);
      primeiraOcorrencia.set(n, idx);
    }
  });
  return [...duplicados].sort(
    (a, b) => (primeiraOcorrencia.get(a) ?? 0) - (primeiraOcorrencia.get(b) ?? 0)
  );
}

/** File numbers that already exist in the course, in file order (unique). */
export function numerosSobrepostos(numeros: number[], existentes: Set<number>): number[] {
  return [...new Set(numeros.filter((n) => existentes.has(n)))];
}
