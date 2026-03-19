import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { ValidationError, NotFoundError, ForbiddenError } from '../utils/errors';
import { z } from 'zod';
import { Prisma, RegistroPonto } from '@prisma/client';

// Tipos de marcação esperados em sequência
const SEQUENCIA_MARCACOES = ['hora_entrada', 'saida_almoco', 'retorno_almoco', 'hora_saida'] as const;
type TipoMarcacao = typeof SEQUENCIA_MARCACOES[number];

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

const editarPontoSchema = z.object({
  horaEntrada:    z.string().optional().nullable(),
  saidaAlmoco:    z.string().optional().nullable(),
  retornoAlmoco:  z.string().optional().nullable(),
  horaSaida:      z.string().optional().nullable(),
  justificativa:  z.string().min(10, 'Justificativa deve ter ao menos 10 caracteres.'),
});

// Helper: retorna data local do Brasil como string YYYY-MM-DD
function hojeLocal(): string {
  return new Date().toLocaleDateString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric', month: '2-digit', day: '2-digit',
  }).split('/').reverse().join('-');
}

// Helper: retorna o dia da semana (0=Dom, 6=Sab) para uma data string
function diaDaSemana(dataStr: string): number {
  return new Date(dataStr + 'T12:00:00Z').getUTCDay();
}

// ---------- CONTROLLERS ----------

export async function marcarPonto(req: Request, res: Response) {
  const usuarioId = req.usuario!.sub;
  const hoje = hojeLocal();
  const dow = diaDaSemana(hoje);

  if (dow === 0) {
    throw new ValidationError('Não é possível registrar ponto aos domingos.');
  }

  const ehSabado = dow === 6;
  const sequenciaPermitida = ehSabado ? MARCACOES_SABADO : [...SEQUENCIA_MARCACOES];

  // Busca ou cria registro do dia — usa noon UTC para evitar off-by-one de timezone
  const dataHoje = new Date(hoje + 'T12:00:00Z');
  let registro = await prisma.registroPonto.findUnique({
    where: { usuarioId_dataRegistro: { usuarioId, dataRegistro: dataHoje } },
  });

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
    throw new ValidationError('Todas as marcações do dia já foram registradas.');
  }

  // Captura hora atual do servidor (BRT) no formato HH:mm
  const agora = new Date().toLocaleTimeString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit', minute: '2-digit',
  });

  const campo = CAMPO_MAP[proximaTipo];

  if (!registro) {
    registro = await prisma.registroPonto.create({
      data: {
        usuarioId,
        dataRegistro: dataHoje,
        [campo]: agora,
      },
    });
  } else {
    registro = await prisma.registroPonto.update({
      where: { id: registro.id },
      data: { [campo]: agora },
    });
  }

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
  const hoje = hojeLocal();
  const dataHoje = new Date(hoje + 'T12:00:00Z');

  const registro = await prisma.registroPonto.findUnique({
    where: { usuarioId_dataRegistro: { usuarioId, dataRegistro: dataHoje } },
  });

  return res.json({
    sucesso: true,
    dados: registro ?? null,
  });
}

export async function obterEspelho(req: Request, res: Response) {
  const usuarioId = req.usuario!.sub;
  const { mes, ano } = req.query as { mes?: string; ano?: string };

  const nowBRT = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
  const m = mes ? parseInt(mes) - 1 : nowBRT.getMonth();
  const a = ano ? parseInt(ano) : nowBRT.getFullYear();

  // Usar noon UTC para garantir que os limites do mês não sofram off-by-one
  const mm = String(m + 1).padStart(2, '0');
  const lastDay = new Date(a, m + 1, 0).getDate();
  const inicio = new Date(`${a}-${mm}-01T12:00:00Z`);
  const fim = new Date(`${a}-${mm}-${String(lastDay).padStart(2, '0')}T12:00:00Z`);

  const registros = await prisma.registroPonto.findMany({
    where: {
      usuarioId,
      dataRegistro: { gte: inicio, lte: fim },
    },
    orderBy: { dataRegistro: 'asc' },
  });

  return res.json({ sucesso: true, dados: registros });
}

// Colaborador pode adicionar um dia faltante SOMENTE do mês atual
export async function adicionarDia(req: Request, res: Response) {
  const usuarioId = req.usuario!.sub;
  const { data } = req.body as { data: string }; // formato YYYY-MM-DD

  if (!data || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    throw new ValidationError('Data inválida. Use o formato YYYY-MM-DD.');
  }

  const dt = new Date(data + 'T12:00:00Z');
  const dow = dt.getUTCDay();
  if (dow === 0) throw new ValidationError('Não é possível registrar pontos aos domingos.');

  // Só permite dias do mês atual (GMT-3)
  const nowBRT = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
  const mesAtual = nowBRT.getMonth() + 1;
  const anoAtual = nowBRT.getFullYear();
  const mesDia = dt.getUTCMonth() + 1;
  const anoDia = dt.getUTCFullYear();

  if (anoDia !== anoAtual || mesDia !== mesAtual) {
    throw new ValidationError('Colaboradores só podem adicionar dias do mês em curso.');
  }

  // Não permite datas futuras
  const diaAtualBRT = nowBRT.getDate();
  if (dt.getUTCDate() > diaAtualBRT && mesDia === mesAtual && anoDia === anoAtual) {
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

  const ponto = await prisma.registroPonto.findUnique({ where: { id } });
  if (!ponto) throw new NotFoundError('Registro de ponto');

  // Apenas administradores ou dono do ponto podem editar
  const ehAdmin = req.usuario!.tipo === 'administrador';
  const ehDono = ponto.usuarioId === editorId;

  if (!ehAdmin && !ehDono) {
    throw new ForbiddenError('Você não tem permissão para editar este registro.');
  }

  // Salva snapshot para auditoria
  const snapshotAnterior = { ...ponto };

  const pontoAtualizado = await prisma.registroPonto.update({
    where: { id },
    data: {
      horaEntrada:    body.horaEntrada   ?? ponto.horaEntrada,
      saidaAlmoco:    body.saidaAlmoco   ?? ponto.saidaAlmoco,
      retornoAlmoco:  body.retornoAlmoco ?? ponto.retornoAlmoco,
      horaSaida:      body.horaSaida     ?? ponto.horaSaida,
      editado:        true,
    },
  });

  // Registra histórico de auditoria
  await prisma.historicoEdicao.create({
    data: {
      pontoId:         id,
      editorId,
      snapshotAnterior: snapshotAnterior as unknown as Prisma.InputJsonValue,
      snapshotNovo:    pontoAtualizado  as unknown as Prisma.InputJsonValue,
      justificativa:   body.justificativa,
    },
  });

  return res.json({
    sucesso: true,
    mensagem: 'Registro atualizado e auditoria salva.',
    dados: pontoAtualizado,
  });
}

export async function exportarEspelho(req: Request, res: Response) {
  const usuarioId = req.usuario!.sub;
  const { mes, ano } = req.query as { mes?: string; ano?: string };

  const now = new Date();
  const m = mes ? parseInt(mes) - 1 : now.getMonth();
  const a = ano ? parseInt(ano) : now.getFullYear();

  const inicio = new Date(a, m, 1);
  const fim = new Date(a, m + 1, 0);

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
