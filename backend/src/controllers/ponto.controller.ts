import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { ValidationError, NotFoundError, ForbiddenError } from '../utils/errors';
import { z } from 'zod';
import { Prisma, RegistroPonto } from '@prisma/client';
import {
  agoraEm,
  cargaHorariaDiariaDaEmpresa,
  dataLocalString,
  fusoHorarioDaEmpresa,
  offsetMinutosDoFuso,
  toTimeTzString,
  toUTCNoon,
} from '../utils/timezone';
import { calcularTotal } from '../utils/calcularTotal';
import { temDireitoAlmoco } from '../utils/contratoUtils';

// Tipos de marcação esperados em sequência
const SEQUENCIA_MARCACOES = ['hora_entrada', 'saida_almoco', 'retorno_almoco', 'hora_saida'] as const;
type TipoMarcacao = typeof SEQUENCIA_MARCACOES[number];

type CamposHorarioRegistro = Pick<
  RegistroPonto,
  'horaEntrada' | 'saidaAlmoco' | 'retornoAlmoco' | 'horaSaida'
>;

// Mapeia tipo da marcação para o campo do model
const CAMPO_MAP: Record<TipoMarcacao, keyof Pick<
  RegistroPonto,
  'horaEntrada' | 'saidaAlmoco' | 'retornoAlmoco' | 'horaSaida'
>> = {
  hora_entrada:   'horaEntrada',
  saida_almoco:   'saidaAlmoco',
  retorno_almoco: 'retornoAlmoco',
  hora_saida:     'horaSaida',
};

// Sábado: só aceita entrada e saída
const MARCACOES_SABADO: TipoMarcacao[] = ['hora_entrada', 'hora_saida'];

/** Returns whether the company uses the legacy two-punch Saturday flow. */
async function sabadoSimplificadoDaEmpresa(empresaId: string | null | undefined): Promise<boolean> {
  if (!empresaId) return true;
  const config = await prisma.configuracaoEmpresa.findUnique({
    where: { empresaId },
    select: { sabadoSimplificado: true },
  });
  return config?.sabadoSimplificado ?? true;
}

async function toleranciaMinutosDaEmpresa(empresaId: string | null | undefined): Promise<number> {
  if (!empresaId) return 10;
  const config = await prisma.configuracaoEmpresa.findUnique({
    where: { empresaId },
    select: { toleranciaMinutos: true },
  });
  return config?.toleranciaMinutos ?? 10;
}

async function descontoAlmocoDoUsuario(usuarioId: string, data: Date, cargaHorariaDiaria: number): Promise<boolean> {
  const usuario = await prisma.usuario.findUnique({
    where: { id: usuarioId },
    select: { tipoContrato: { select: { diasConfig: true } } },
  });
  if (!usuario?.tipoContrato) return cargaHorariaDiaria >= 480;
  return temDireitoAlmoco(usuario.tipoContrato.diasConfig as Record<string, number>, data);
}

const editarPontoSchema = z.object({
  horaEntrada:    z.string().optional().nullable(),
  saidaAlmoco:    z.string().optional().nullable(),
  retornoAlmoco:  z.string().optional().nullable(),
  horaSaida:      z.string().optional().nullable(),
  justificativa:  z.string().min(10, 'Justificativa deve ter ao menos 10 caracteres.'),
  feriado:        z.boolean().optional(),
});

const marcarFaltouSchema = z.object({
  faltou: z.boolean(),
  justificativa: z.string().min(10).optional(),
});

/**
 * Converte string HH:mm para objeto Date com base na data do registro,
 * usando o offset do fuso da empresa (ex.: -03:00 SP, -05:00 Lima).
 */
function parseHoraParaDate(
  horaStr: string | null | undefined,
  dataBase: Date,
  fuso: string
): Date | null {
  if (!horaStr) return null;
  const [hh, mm] = horaStr.split(':').map(Number);
  const yyyy = dataBase.getUTCFullYear();
  const m = String(dataBase.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dataBase.getUTCDate()).padStart(2, '0');
  const offsetMin = offsetMinutosDoFuso(fuso, dataBase);
  const sign = offsetMin >= 0 ? '+' : '-';
  const abs = Math.abs(offsetMin);
  const off = `${sign}${String(Math.floor(abs / 60)).padStart(2, '0')}:${String(abs % 60).padStart(2, '0')}`;
  return new Date(`${yyyy}-${m}-${d}T${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:00${off}`);
}

// Helper: retorna o dia da semana (0=Dom, 6=Sab) para uma data string
function diaDaSemana(dataStr: string): number {
  return new Date(dataStr + 'T12:00:00Z').getUTCDay();
}

function isPrismaErrorCode(error: unknown, code: string): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError
      ? error.code === code
      : typeof error === 'object' && error !== null && 'code' in error && (error as { code?: string }).code === code
  );
}

function mensagemConflitoMarcacao(tipo: TipoMarcacao): string {
  return `A marcação "${tipo.replace(/_/g, ' ')}" já foi registrada por outra solicitação. Recarregue o dia antes de tentar novamente.`;
}

function resolverHorarioFinal(
  valorBody: string | null | undefined,
  valorParseado: Date | null,
  valorAtual: Date | null
): Date | null {
  if (valorBody === undefined) return valorAtual;
  if (valorBody === null) return null;
  return valorParseado;
}

function validarSequenciaDeHorarios(horarios: CamposHorarioRegistro) {
  if (horarios.horaEntrada && horarios.saidaAlmoco && horarios.horaEntrada >= horarios.saidaAlmoco) {
    throw new ValidationError('Entrada deve ser antes da saída para o almoço.');
  }
  if (horarios.saidaAlmoco && horarios.retornoAlmoco && horarios.saidaAlmoco >= horarios.retornoAlmoco) {
    throw new ValidationError('Saída almoço deve ser antes do retorno.');
  }
  if (horarios.retornoAlmoco && horarios.horaSaida && horarios.retornoAlmoco >= horarios.horaSaida) {
    throw new ValidationError('Retorno almoço deve ser antes da saída final.');
  }
  if (horarios.horaEntrada && horarios.horaSaida && horarios.horaEntrada >= horarios.horaSaida) {
    throw new ValidationError('Entrada deve ser antes da saída final.');
  }
}

/** Calcula status, total trabalhado, tempo de almoço e excedente diário. */
export function calcularTotaisERegistro(
  registro: RegistroPonto,
  dow: number,
  fuso: string,
  sabadoSimplificado = true,
  cargaHorariaMinutos = 480,
  descontaAlmoco = true,
  toleranciaMinutos = 10,
): {
  status: 'verde' | 'amarelo' | 'vermelho' | 'incompleto';
  totalTrabalhado: string | null;
  tempoAlmoco: string | null;
  horasExtras: string | null;
} {
  const paraMinutos = (valor: string | null): number => {
    if (!valor) return 0;
    const [h = 0, m = 0] = String(valor).split(':').map(Number);
    return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
  };

  const paraHHMM = (minutos: number): string | null => {
    if (minutos <= 0) return null;
    const h = Math.floor(minutos / 60);
    const m = minutos % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };

  // Domingo
  if (dow === 0) {
    return { status: 'incompleto', totalTrabalhado: null, tempoAlmoco: null, horasExtras: null };
  }

  // Helper para diff em HH:mm
  const diffHoras = (ini: Date | null, fim: Date | null): string | null => {
    if (!ini || !fim) return null;
    const diffMs = fim.getTime() - ini.getTime();
    if (diffMs <= 0) return null;
    const h = Math.floor(diffMs / 3600000);
    const m = Math.floor((diffMs % 3600000) / 60000);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };

  // Saturday and short-contract days require only entry and final exit.
  if ((dow === 6 && sabadoSimplificado) || !descontaAlmoco) {
    const temEntrada = !!registro.horaEntrada;
    const temSaida = !!registro.horaSaida;

    if (!temEntrada || !temSaida) {
      return { status: 'incompleto', totalTrabalhado: null, tempoAlmoco: null, horasExtras: null };
    }
    const total = calcularTotal(
      registro.horaEntrada,
      registro.saidaAlmoco,
      registro.retornoAlmoco,
      registro.horaSaida,
      fuso,
      false,
    );
    const minutos = paraMinutos(total);
    // Mantido por compatibilidade de API; não reduz a jornada mínima para status verde.
    void toleranciaMinutos;
    const status = minutos >= cargaHorariaMinutos ? 'verde' : 'amarelo';
    return { status, totalTrabalhado: total, tempoAlmoco: null, horasExtras: paraHHMM(minutos - cargaHorariaMinutos) };
  }

  // Segunda a Sexta: 4 marcações
  const totalTrabalhado = calcularTotal(
    registro.horaEntrada,
    registro.saidaAlmoco,
    registro.retornoAlmoco,
    registro.horaSaida,
    fuso
  );
  const minutosTrabalhados = paraMinutos(totalTrabalhado);

  const marcasRequeridas = descontaAlmoco ? 4 : 2;
  const marcasPresentes = descontaAlmoco
    ? [registro.horaEntrada, registro.saidaAlmoco, registro.retornoAlmoco, registro.horaSaida].filter(Boolean).length
    : [registro.horaEntrada, registro.horaSaida].filter(Boolean).length;

  const almoco = diffHoras(registro.saidaAlmoco, registro.retornoAlmoco);
  let status: 'verde' | 'amarelo' | 'vermelho' | 'incompleto' = 'incompleto';
  if (marcasPresentes === 0) {
    status = 'incompleto';
  } else if (marcasPresentes < marcasRequeridas) {
    status = 'vermelho';
  } else if (descontaAlmoco && paraMinutos(almoco) < 60) {
    status = 'amarelo';
  } else {
    status = minutosTrabalhados >= cargaHorariaMinutos ? 'verde' : 'amarelo';
  }

  return {
    status,
    totalTrabalhado,
    tempoAlmoco: almoco,
    horasExtras: paraHHMM(minutosTrabalhados - cargaHorariaMinutos),
  };
}

// ---------- CONTROLLERS ----------

export async function marcarPonto(req: Request, res: Response) {
  const usuarioId = req.usuario!.sub;
  const fuso = await fusoHorarioDaEmpresa(req.usuario!.empresaId);
  const hoje = dataLocalString(fuso);
  const dow = diaDaSemana(hoje);

  if (dow === 0) {
    console.warn(`[Ponto] Tentativa de registro no domingo: usuarioId=${usuarioId}`);
    throw new ValidationError('Não é possível registrar ponto aos domingos.');
  }

  const ehSabado = dow === 6;
  const cargaHorariaDiaria = await cargaHorariaDiariaDaEmpresa(req.usuario!.empresaId);
  const usarSabadoSimplificado = ehSabado
    ? await sabadoSimplificadoDaEmpresa(req.usuario!.empresaId)
    : false;
  console.info(`[Ponto] Marcando ponto: usuarioId=${usuarioId}, hoje=${hoje}, dow=${dow}, ehSabado=${ehSabado}`);

  // Busca ou cria registro do dia — usa noon UTC para evitar off-by-one de timezone
  const dataHoje = toUTCNoon(hoje);
  const descontaAlmoco = await descontoAlmocoDoUsuario(usuarioId, dataHoje, cargaHorariaDiaria);
  const toleranciaMinutos = await toleranciaMinutosDaEmpresa(req.usuario!.empresaId);
  const sequenciaPermitida = usarSabadoSimplificado || !descontaAlmoco
    ? MARCACOES_SABADO
    : [...SEQUENCIA_MARCACOES];

  let registro = await prisma.registroPonto.findUnique({
    where: { usuarioId_dataRegistro: { usuarioId, dataRegistro: dataHoje } },
  });

  // WU3 remediation — locked days (feriado/faltou) are non-working days: direct
  // marking must be rejected BEFORE any mutation. Only the admin-managed
  // editar/faltou endpoints can change these states.
  if (registro?.feriado === true) {
    throw new ValidationError('Não é possível marcar ponto: este dia está marcado como feriado.');
  }
  if (registro?.faltou === true) {
    throw new ValidationError('Não é possível marcar ponto: este dia está marcado como falta.');
  }

  // Determina próxima marcação disponível
  let proximaTipo: TipoMarcacao | null = null;
  for (const tipo of sequenciaPermitida) {
    const campo = CAMPO_MAP[tipo];
    if (!registro || registro[campo] === null) {
      proximaTipo = tipo;
      break;
    }
  }

  if (!proximaTipo) {
    console.warn(`[Ponto] Todas as marcações já registradas: usuarioId=${usuarioId}, data=${hoje}`);
    throw new ValidationError('Todas as marcações do dia já foram registradas.');
  }

  // Captura data e hora atual ajustada para o fuso da empresa
  const agora = toTimeTzString(fuso);
  const horarioAtual = new Date(agora);

  const campo = CAMPO_MAP[proximaTipo];

  if (!registro) {
    try {
      registro = await prisma.registroPonto.create({
        data: {
          usuarioId,
          dataRegistro: dataHoje,
          [campo]: agora,
        },
      });
    } catch (error) {
      if (isPrismaErrorCode(error, 'P2002')) {
        throw new ValidationError(mensagemConflitoMarcacao(proximaTipo));
      }
      throw error;
    }
  } else {
    const writeResult = await prisma.registroPonto.updateMany({
      where: {
        id: registro.id,
        [campo]: null,
      },
      data: { [campo]: agora },
    });

    if (writeResult.count === 0) {
      throw new ValidationError(mensagemConflitoMarcacao(proximaTipo));
    }

    registro = {
      ...registro,
      [campo]: horarioAtual,
    } as RegistroPonto;
  }

  // Recalcula status e totais (WU3: total via calcularTotal no fuso da empresa)
  const calculados = calcularTotaisERegistro(registro, dow, fuso, usarSabadoSimplificado, cargaHorariaDiaria, descontaAlmoco, toleranciaMinutos);
  registro = await prisma.registroPonto.update({
    where: { id: registro.id },
    data: {
      status: calculados.status,
      totalTrabalhado: calculados.totalTrabalhado,
      tempoAlmoco: calculados.tempoAlmoco,
    },
  });

  return res.status(201).json({
    sucesso: true,
    mensagem: `Marcação "${proximaTipo.replace(/_/g, ' ')}" registrada com sucesso.`,
    dados: {
      tipo: proximaTipo,
      horario: agora,
      registro,
    },
  });
}

export async function obterHoje(req: Request, res: Response) {
  const usuarioId = req.usuario!.sub;
  const fuso = await fusoHorarioDaEmpresa(req.usuario!.empresaId);
  const hoje = dataLocalString(fuso);
  const dataHoje = toUTCNoon(hoje);

  const registro = await prisma.registroPonto.findUnique({
    where: { usuarioId_dataRegistro: { usuarioId, dataRegistro: dataHoje } },
  });

  const sabadoSimplificado = await sabadoSimplificadoDaEmpresa(req.usuario!.empresaId);
  return res.json({
    sucesso: true,
    dados: registro ?? null,
    metadata: { fusoHorario: fuso, sabadoSimplificado },
  });
}

export async function obterEspelho(req: Request, res: Response) {
  const usuarioId = req.usuario!.sub;
  const fuso = await fusoHorarioDaEmpresa(req.usuario!.empresaId);
  const { mes, ano } = req.query as { mes?: string; ano?: string };

  const agora = agoraEm(fuso);
  const m = mes ? parseInt(mes) - 1 : agora.getMonth();
  const a = ano ? parseInt(ano) : agora.getFullYear();

  // Usar noon UTC para garantir que os limites do mês não sofram off-by-one
  const mm = String(m + 1).padStart(2, '0');
  const lastDay = new Date(a, m + 1, 0).getDate();
  const inicio = toUTCNoon(`${a}-${mm}-01`);
  const fim = toUTCNoon(`${a}-${mm}-${String(lastDay).padStart(2, '0')}`);

  const registros = await prisma.registroPonto.findMany({
    where: {
      usuarioId,
      dataRegistro: { gte: inicio, lte: fim },
    },
    orderBy: { dataRegistro: 'asc' },
  });
  const usuario = await prisma.usuario.findUnique({
    where: { id: usuarioId },
    select: {
      salario: true,
      horasMensuais: true,
      tipoContrato: { select: { nome: true, diasConfig: true } },
    },
  });
  const sabadoSimplificado = await sabadoSimplificadoDaEmpresa(req.usuario!.empresaId);
  const cargaHorariaDiaria = await cargaHorariaDiariaDaEmpresa(req.usuario!.empresaId);
  const toleranciaMinutos = await toleranciaMinutosDaEmpresa(req.usuario!.empresaId);

  // WU3 — backfill idempotente de totais faltantes na leitura do espelho (D3):
  // apenas registros com entrada+saída e sem total são gravados; rerun não muda nada.
  const descontoParaData = (data: Date) => usuario?.tipoContrato
    ? temDireitoAlmoco(usuario.tipoContrato.diasConfig as Record<string, number>, data)
    : cargaHorariaDiaria >= 480;

  const sinTotal = registros.filter(r => !r.totalTrabalhado && r.horaEntrada && r.horaSaida);
  for (const r of sinTotal) {
    const total = calcularTotal(r.horaEntrada, r.saidaAlmoco, r.retornoAlmoco, r.horaSaida, fuso, descontoParaData(r.dataRegistro));
    if (total) {
      r.totalTrabalhado = total; // update in memory
      await prisma.registroPonto.update({
        where: { id: r.id },
        data: { totalTrabalhado: total },
      });
    }
  }

  const registrosConStatus = registros.map(r => {
    const dow = new Date(r.dataRegistro).getUTCDay();
    const calculados = calcularTotaisERegistro(r, dow, fuso, sabadoSimplificado, cargaHorariaDiaria, descontoParaData(r.dataRegistro), toleranciaMinutos);
    return {
      ...r,
      status: calculados.status,
      totalTrabalhado: calculados.totalTrabalhado ?? r.totalTrabalhado,
      tempoAlmoco: calculados.tempoAlmoco,
      horasExtras: calculados.horasExtras,
    };
  });
  return res.json({
    sucesso: true,
    dados: registrosConStatus,
    metadata: {
      usuario,
      cargaHorariaDiaria,
    },
  });
}

// Colaborador pode adicionar um dia faltante SOMENTE do mês atual
export async function adicionarDia(req: Request, res: Response) {
  const usuarioId = req.usuario!.sub;
  const fuso = await fusoHorarioDaEmpresa(req.usuario!.empresaId);
  const { data } = req.body as { data: string }; // formato YYYY-MM-DD

  if (!data || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    throw new ValidationError('Data inválida. Use o formato YYYY-MM-DD.');
  }

  // WU3 remediation — strict calendar validation lives in toUTCNoon; surface
  // impossible dates (e.g. 2026-02-31) as a 422 VALIDATION_ERROR instead of
  // letting the Date constructor normalize them into a different day.
  let dt: Date;
  try {
    dt = toUTCNoon(data);
  } catch {
    throw new ValidationError('Data inválida. A data informada não existe no calendário.');
  }
  const dow = dt.getUTCDay();
  if (dow === 0) throw new ValidationError('Não é possível registrar pontos aos domingos.');

  // Só permite dias do mês atual (fuso da empresa)
  const agora = agoraEm(fuso);
  const mesAtual = agora.getMonth() + 1;
  const anoAtual = agora.getFullYear();
  const mesDia = dt.getUTCMonth() + 1;
  const anoDia = dt.getUTCFullYear();

  if (anoDia !== anoAtual || mesDia !== mesAtual) {
    throw new ValidationError('Colaboradores só podem adicionar dias do mês em curso.');
  }

  // Não permite datas futuras
  const diaAtual = agora.getDate();
  if (dt.getUTCDate() > diaAtual && mesDia === mesAtual && anoDia === anoAtual) {
    throw new ValidationError('Não é possível adicionar datas futuras.');
  }

  // Verifica se já existe
  const existente = await prisma.registroPonto.findUnique({
    where: { usuarioId_dataRegistro: { usuarioId, dataRegistro: dt } },
  });
  if (existente) throw new ValidationError('Já existe um registro para esta data.');

  const registro = await prisma.registroPonto.create({
    data: { usuarioId, dataRegistro: dt, status: 'incompleto' },
  });

  return res.status(201).json({ sucesso: true, dados: registro });
}

export async function editarPonto(req: Request, res: Response) {
  const { id } = req.params;
  const body = editarPontoSchema.parse(req.body);
  const editorId = req.usuario!.sub;
  const empresaId = req.usuario!.empresaId;
  const ehSuperAdmin = req.usuario!.tipo === 'super_admin';

  const ponto = await prisma.registroPonto.findUnique({
    where: { id },
    include: { usuario: { select: { empresaId: true, tipoContrato: { select: { diasConfig: true } } } } },
  });
  if (!ponto) throw new NotFoundError('Registro de ponto');

  // Verificar se o ponto pertence à mesma empresa (exceto super_admin)
  if (!ehSuperAdmin && ponto.usuario.empresaId !== empresaId) {
    throw new ForbiddenError('Este registro não pertence à sua empresa.');
  }

  // Apenas administradores ou dono do ponto podem editar
  const ehAdmin = req.usuario!.tipo === 'administrador' || ehSuperAdmin;
  const ehDono = ponto.usuarioId === editorId;

  if (!ehAdmin && !ehDono) {
    throw new ForbiddenError('Você não tem permissão para editar este registro.');
  }

  // Colaborador não pode editar dia marcado como Faltou pelo admin
  if (ponto.faltou && !ehAdmin) {
    throw new ForbiddenError('Este dia foi bloqueado pelo administrador e não pode ser editado.');
  }

  // Se feriado=true → limpar todos os horários e total (com justificativa)
  if (body.feriado === true) {
    const snapshotAnterior = { ...ponto };
    const pontoAtualizado = await prisma.registroPonto.update({
      where: { id },
      data: {
        feriado: true,
        horaEntrada: null,
        saidaAlmoco: null,
        retornoAlmoco: null,
        horaSaida: null,
        totalTrabalhado: null,
        tempoAlmoco: null,
        status: 'incompleto',
        editado: true,
      },
    });
    await prisma.historicoEdicao.create({
      data: {
        pontoId: id,
        editorId,
        snapshotAnterior: JSON.parse(JSON.stringify(snapshotAnterior)) as Prisma.InputJsonValue,
        snapshotNovo: JSON.parse(JSON.stringify(pontoAtualizado)) as Prisma.InputJsonValue,
        justificativa: body.justificativa,
      },
    });
    return res.json({ sucesso: true, mensagem: 'Dia marcado como feriado.', dados: pontoAtualizado });
  }

  // Se feriado=false → desmarcar feriado e prosseguir com edição normal
  const feriadoUpdate = body.feriado === false ? { feriado: false } : {};

  // Fuso da empresa do dono do ponto (cross-company já bloqueado acima)
  const fuso = await fusoHorarioDaEmpresa(ponto.usuario.empresaId);
  const sabadoSimplificado = await sabadoSimplificadoDaEmpresa(ponto.usuario.empresaId);
  const cargaHorariaDiaria = await cargaHorariaDiariaDaEmpresa(ponto.usuario.empresaId);
  const toleranciaMinutos = await toleranciaMinutosDaEmpresa(ponto.usuario.empresaId);

  // Salva snapshot para auditoria
  const snapshotAnterior = { ...ponto };

  // Converte strings HH:mm para Date (offset do fuso da empresa)
  const hEntrada = parseHoraParaDate(body.horaEntrada, ponto.dataRegistro, fuso);
  const sAlmoco  = parseHoraParaDate(body.saidaAlmoco, ponto.dataRegistro, fuso);
  const rAlmoco  = parseHoraParaDate(body.retornoAlmoco, ponto.dataRegistro, fuso);
  const hSaida    = parseHoraParaDate(body.horaSaida, ponto.dataRegistro, fuso);

  const horariosFinais: CamposHorarioRegistro = {
    horaEntrada: resolverHorarioFinal(body.horaEntrada, hEntrada, ponto.horaEntrada),
    saidaAlmoco: resolverHorarioFinal(body.saidaAlmoco, sAlmoco, ponto.saidaAlmoco),
    retornoAlmoco: resolverHorarioFinal(body.retornoAlmoco, rAlmoco, ponto.retornoAlmoco),
    horaSaida: resolverHorarioFinal(body.horaSaida, hSaida, ponto.horaSaida),
  };

  validarSequenciaDeHorarios(horariosFinais);

  const pontoAtualizado = await prisma.registroPonto.update({
    where: { id },
    data: {
      ...feriadoUpdate,
      ...horariosFinais,
      editado:        true,
    },
  });

  // Recalcula status e total (WU3: total via calcularTotal no fuso da empresa)
  const dowEdit = diaDaSemana(pontoAtualizado.dataRegistro.toISOString().split('T')[0]);
  const descontaAlmoco = ponto.usuario.tipoContrato
    ? temDireitoAlmoco(ponto.usuario.tipoContrato.diasConfig as Record<string, number>, pontoAtualizado.dataRegistro)
    : cargaHorariaDiaria >= 480;
  const calculadosEdit = calcularTotaisERegistro(pontoAtualizado, dowEdit, fuso, sabadoSimplificado, cargaHorariaDiaria, descontaAlmoco, toleranciaMinutos);

  const pontoFinal = await prisma.registroPonto.update({
    where: { id: pontoAtualizado.id },
    data: {
      status: calculadosEdit.status as any,
      totalTrabalhado: calculadosEdit.totalTrabalhado,
      tempoAlmoco: calculadosEdit.tempoAlmoco,
    },
  });

  // Registra histórico de auditoria
  await prisma.historicoEdicao.create({
    data: {
      pontoId:         id,
      editorId,
      snapshotAnterior: JSON.parse(JSON.stringify(snapshotAnterior)) as Prisma.InputJsonValue,
      snapshotNovo:    JSON.parse(JSON.stringify(pontoFinal)) as Prisma.InputJsonValue,
      justificativa:   body.justificativa,
    },
  });

  return res.json({
    sucesso: true,
    mensagem: 'Registro atualizado e auditoria salva.',
    dados: pontoFinal,
  });
}

// ── MARCAR FALTOU (somente admin/super_admin) ────────────────────────────────
export async function marcarFaltou(req: Request, res: Response) {
  const ehAdmin = req.usuario!.tipo === 'administrador' || req.usuario!.tipo === 'super_admin';
  if (!ehAdmin) throw new ForbiddenError('Apenas administradores podem marcar ausências.');

  const { id } = req.params;
  const body = marcarFaltouSchema.parse(req.body);
  const editorId = req.usuario!.sub;
  const empresaId = req.usuario!.empresaId;
  const ehSuperAdmin = req.usuario!.tipo === 'super_admin';

  const ponto = await prisma.registroPonto.findUnique({
    where: { id },
    include: { usuario: { select: { empresaId: true, tipoContrato: { select: { diasConfig: true } } } } },
  });
  if (!ponto) throw new NotFoundError('Registro de ponto');

  // D3 — cross-company denied; no audit record is created.
  if (!ehSuperAdmin && ponto.usuario.empresaId !== empresaId) {
    throw new ForbiddenError('Este registro não pertence à sua empresa.');
  }

  const snapshotAnterior = { ...ponto };
  const data: Prisma.RegistroPontoUpdateInput = { faltou: body.faltou };

  // Ao marcar como faltou → limpar horários, total e tempo de almoço
  if (body.faltou) {
    data.horaEntrada = null;
    data.saidaAlmoco = null;
    data.retornoAlmoco = null;
    data.horaSaida = null;
    data.totalTrabalhado = null;
    data.tempoAlmoco = null;
    data.status = 'incompleto';
  }

  const pontoAtualizado = await prisma.registroPonto.update({ where: { id }, data });

  // Spec: toda mudança de status Feriado/Faltou gera auditoria (ator, alvo,
  // status anterior no snapshot e timestamp via dataEdicao).
  await prisma.historicoEdicao.create({
    data: {
      pontoId: id,
      editorId,
      snapshotAnterior: JSON.parse(JSON.stringify(snapshotAnterior)) as Prisma.InputJsonValue,
      snapshotNovo: JSON.parse(JSON.stringify(pontoAtualizado)) as Prisma.InputJsonValue,
      justificativa: body.justificativa ?? (body.faltou ? 'Marcado como faltou' : 'Dia desbloqueado'),
    },
  });

  return res.json({
    sucesso: true,
    mensagem: body.faltou ? 'Dia marcado como faltou.' : 'Dia desbloqueado.',
    dados: pontoAtualizado,
  });
}

export async function exportarEspelho(req: Request, res: Response) {
  const usuarioId = req.usuario!.sub;
  const fuso = await fusoHorarioDaEmpresa(req.usuario!.empresaId);
  const { mes, ano } = req.query as { mes?: string; ano?: string };

  const agora = agoraEm(fuso);
  const m = mes ? parseInt(mes) - 1 : agora.getMonth();
  const a = ano ? parseInt(ano) : agora.getFullYear();

  const mm = String(m + 1).padStart(2, '0');
  const lastDay = new Date(a, m + 1, 0).getDate();
  const inicio = toUTCNoon(`${a}-${mm}-01`);
  const fim = toUTCNoon(`${a}-${mm}-${String(lastDay).padStart(2, '0')}`);

  const usuario = await prisma.usuario.findUnique({ where: { id: usuarioId } });
  const registros = await prisma.registroPonto.findMany({
    where: { usuarioId, dataRegistro: { gte: inicio, lte: fim } },
    orderBy: { dataRegistro: 'asc' },
  });

  return res.json({
    sucesso: true,
    dados: {
      funcionario: usuario?.nomeCompleto,
      periodo: `${String(m + 1).padStart(2, '0')}/${a}`,
      registros,
    },
  });
}
