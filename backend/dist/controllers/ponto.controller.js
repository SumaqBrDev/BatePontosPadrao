"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.marcarPonto = marcarPonto;
exports.obterHoje = obterHoje;
exports.obterEspelho = obterEspelho;
exports.adicionarDia = adicionarDia;
exports.editarPonto = editarPonto;
exports.exportarEspelho = exportarEspelho;
const prisma_1 = __importDefault(require("../utils/prisma"));
const errors_1 = require("../utils/errors");
const zod_1 = require("zod");
// Tipos de marcação esperados em sequência
const SEQUENCIA_MARCACOES = ['hora_entrada', 'saida_almoco', 'retorno_almoco', 'hora_saida'];
// Mapeia tipo da marcação para o campo do model
const CAMPO_MAP = {
    hora_entrada: 'horaEntrada',
    saida_almoco: 'saidaAlmoco',
    retorno_almoco: 'retornoAlmoco',
    hora_saida: 'horaSaida',
};
// Sábado: só aceita entrada e saída
const MARCACOES_SABADO = ['hora_entrada', 'hora_saida'];
/**
 * Retorna string ISO com fuso -03:00 para o Prisma/Postgres
 */
function getAgoraSP() {
    const agora = new Date();
    const fmt = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Sao_Paulo',
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit',
        hour12: false
    });
    const p = fmt.formatToParts(agora).reduce((acc, part) => {
        acc[part.type] = part.value;
        return acc;
    }, {});
    return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}-03:00`;
}
/**
 * Converte string HH:mm para objeto Date com base na data do registro (fuso -03:00)
 */
function parseHoraParaDate(horaStr, dataBase) {
    if (!horaStr)
        return null;
    const [hh, mm] = horaStr.split(':').map(Number);
    const yyyy = dataBase.getUTCFullYear();
    const m = String(dataBase.getUTCMonth() + 1).padStart(2, '0');
    const d = String(dataBase.getUTCDate()).padStart(2, '0');
    return new Date(`${yyyy}-${m}-${d}T${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:00-03:00`);
}
const editarPontoSchema = zod_1.z.object({
    horaEntrada: zod_1.z.string().optional().nullable(),
    saidaAlmoco: zod_1.z.string().optional().nullable(),
    retornoAlmoco: zod_1.z.string().optional().nullable(),
    horaSaida: zod_1.z.string().optional().nullable(),
    justificativa: zod_1.z.string().min(10, 'Justificativa deve ter ao menos 10 caracteres.'),
});
// Helper: retorna data local do Brasil como string YYYY-MM-DD
function hojeLocal() {
    return new Date().toLocaleDateString('pt-BR', {
        timeZone: 'America/Sao_Paulo',
        year: 'numeric', month: '2-digit', day: '2-digit',
    }).split('/').reverse().join('-');
}
// Helper: retorna o dia da semana (0=Dom, 6=Sab) para uma data string
function diaDaSemana(dataStr) {
    return new Date(dataStr + 'T12:00:00Z').getUTCDay();
}
// ---------- CONTROLLERS ----------
async function marcarPonto(req, res) {
    const usuarioId = req.usuario.sub;
    const hoje = hojeLocal();
    const dow = diaDaSemana(hoje);
    if (dow === 0) {
        console.warn(`[Ponto] Tentativa de registro no domingo: usuarioId=${usuarioId}`);
        throw new errors_1.ValidationError('Não é possível registrar ponto aos domingos.');
    }
    const ehSabado = dow === 6;
    console.info(`[Ponto] Marcando ponto: usuarioId=${usuarioId}, hoje=${hoje}, dow=${dow}, ehSabado=${ehSabado}`);
    const sequenciaPermitida = ehSabado ? MARCACOES_SABADO : [...SEQUENCIA_MARCACOES];
    // Busca ou cria registro do dia — usa noon UTC para evitar off-by-one de timezone
    const dataHoje = new Date(hoje + 'T12:00:00Z');
    let registro = await prisma_1.default.registroPonto.findUnique({
        where: { usuarioId_dataRegistro: { usuarioId, dataRegistro: dataHoje } },
    });
    // Determina próxima marcação disponível
    let proximaTipo = null;
    for (const tipo of sequenciaPermitida) {
        const campo = CAMPO_MAP[tipo];
        if (!registro || registro[campo] === null) {
            proximaTipo = tipo;
            break;
        }
    }
    if (!proximaTipo) {
        console.warn(`[Ponto] Todas as marcações já registradas: usuarioId=${usuarioId}, data=${hoje}`);
        throw new errors_1.ValidationError('Todas as marcações do dia já foram registradas.');
    }
    // Captura data e hora atual do servidor ajustada para SP (GMT-3)
    const agora = getAgoraSP();
    const campo = CAMPO_MAP[proximaTipo];
    if (!registro) {
        registro = await prisma_1.default.registroPonto.create({
            data: {
                usuarioId,
                dataRegistro: dataHoje,
                [campo]: agora,
            },
        });
    }
    else {
        registro = await prisma_1.default.registroPonto.update({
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
async function obterHoje(req, res) {
    const usuarioId = req.usuario.sub;
    const hoje = hojeLocal();
    const dataHoje = new Date(hoje + 'T12:00:00Z');
    const registro = await prisma_1.default.registroPonto.findUnique({
        where: { usuarioId_dataRegistro: { usuarioId, dataRegistro: dataHoje } },
    });
    return res.json({
        sucesso: true,
        dados: registro ?? null,
    });
}
async function obterEspelho(req, res) {
    const usuarioId = req.usuario.sub;
    const { mes, ano } = req.query;
    const nowBRT = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
    const m = mes ? parseInt(mes) - 1 : nowBRT.getMonth();
    const a = ano ? parseInt(ano) : nowBRT.getFullYear();
    // Usar noon UTC para garantir que os limites do mês não sofram off-by-one
    const mm = String(m + 1).padStart(2, '0');
    const lastDay = new Date(a, m + 1, 0).getDate();
    const inicio = new Date(`${a}-${mm}-01T12:00:00Z`);
    const fim = new Date(`${a}-${mm}-${String(lastDay).padStart(2, '0')}T12:00:00Z`);
    const registros = await prisma_1.default.registroPonto.findMany({
        where: {
            usuarioId,
            dataRegistro: { gte: inicio, lte: fim },
        },
        orderBy: { dataRegistro: 'asc' },
    });
    return res.json({ sucesso: true, dados: registros });
}
// Colaborador pode adicionar um dia faltante SOMENTE do mês atual
async function adicionarDia(req, res) {
    const usuarioId = req.usuario.sub;
    const { data } = req.body; // formato YYYY-MM-DD
    if (!data || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
        throw new errors_1.ValidationError('Data inválida. Use o formato YYYY-MM-DD.');
    }
    const dt = new Date(data + 'T12:00:00Z');
    const dow = dt.getUTCDay();
    if (dow === 0)
        throw new errors_1.ValidationError('Não é possível registrar pontos aos domingos.');
    // Só permite dias do mês atual (GMT-3)
    const nowBRT = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
    const mesAtual = nowBRT.getMonth() + 1;
    const anoAtual = nowBRT.getFullYear();
    const mesDia = dt.getUTCMonth() + 1;
    const anoDia = dt.getUTCFullYear();
    if (anoDia !== anoAtual || mesDia !== mesAtual) {
        throw new errors_1.ValidationError('Colaboradores só podem adicionar dias do mês em curso.');
    }
    // Não permite datas futuras
    const diaAtualBRT = nowBRT.getDate();
    if (dt.getUTCDate() > diaAtualBRT && mesDia === mesAtual && anoDia === anoAtual) {
        throw new errors_1.ValidationError('Não é possível adicionar datas futuras.');
    }
    // Verifica se já existe
    const existente = await prisma_1.default.registroPonto.findUnique({
        where: { usuarioId_dataRegistro: { usuarioId, dataRegistro: dt } },
    });
    if (existente)
        throw new errors_1.ValidationError('Já existe um registro para esta data.');
    const registro = await prisma_1.default.registroPonto.create({
        data: { usuarioId, dataRegistro: dt, status: 'incompleto' },
    });
    return res.status(201).json({ sucesso: true, dados: registro });
}
async function editarPonto(req, res) {
    const { id } = req.params;
    const body = editarPontoSchema.parse(req.body);
    const editorId = req.usuario.sub;
    const empresaId = req.usuario.empresaId;
    const ehSuperAdmin = req.usuario.tipo === 'super_admin';
    const ponto = await prisma_1.default.registroPonto.findUnique({
        where: { id },
        include: { usuario: { select: { empresaId: true } } },
    });
    if (!ponto)
        throw new errors_1.NotFoundError('Registro de ponto');
    // Verificar se o ponto pertence à mesma empresa (exceto super_admin)
    if (!ehSuperAdmin && ponto.usuario.empresaId !== empresaId) {
        throw new errors_1.ForbiddenError('Este registro não pertence à sua empresa.');
    }
    // Apenas administradores ou dono do ponto podem editar
    const ehAdmin = req.usuario.tipo === 'administrador' || ehSuperAdmin;
    const ehDono = ponto.usuarioId === editorId;
    if (!ehAdmin && !ehDono) {
        throw new errors_1.ForbiddenError('Você não tem permissão para editar este registro.');
    }
    // Salva snapshot para auditoria
    const snapshotAnterior = { ...ponto };
    // Converte strings HH:mm para Date
    const hEntrada = parseHoraParaDate(body.horaEntrada, ponto.dataRegistro);
    const sAlmoco = parseHoraParaDate(body.saidaAlmoco, ponto.dataRegistro);
    const rAlmoco = parseHoraParaDate(body.retornoAlmoco, ponto.dataRegistro);
    const hSaida = parseHoraParaDate(body.horaSaida, ponto.dataRegistro);
    // Validação de Coerência
    if (hEntrada && sAlmoco && hEntrada >= sAlmoco)
        throw new errors_1.ValidationError('Entrada deve ser antes da saída para o almoço.');
    if (sAlmoco && rAlmoco && sAlmoco >= rAlmoco)
        throw new errors_1.ValidationError('Saída almoço deve ser antes do retorno.');
    if (rAlmoco && hSaida && rAlmoco >= hSaida)
        throw new errors_1.ValidationError('Retorno almoço deve ser antes da saída final.');
    if (hEntrada && hSaida && hEntrada >= hSaida)
        throw new errors_1.ValidationError('Entrada deve ser antes da saída final.');
    const pontoAtualizado = await prisma_1.default.registroPonto.update({
        where: { id },
        data: {
            horaEntrada: hEntrada ?? (body.horaEntrada === null ? null : ponto.horaEntrada),
            saidaAlmoco: sAlmoco ?? (body.saidaAlmoco === null ? null : ponto.saidaAlmoco),
            retornoAlmoco: rAlmoco ?? (body.retornoAlmoco === null ? null : ponto.retornoAlmoco),
            horaSaida: hSaida ?? (body.horaSaida === null ? null : ponto.horaSaida),
            editado: true,
        },
    });
    // Registra histórico de auditoria
    await prisma_1.default.historicoEdicao.create({
        data: {
            pontoId: id,
            editorId,
            snapshotAnterior: JSON.parse(JSON.stringify(snapshotAnterior)),
            snapshotNovo: JSON.parse(JSON.stringify(pontoAtualizado)),
            justificativa: body.justificativa,
        },
    });
    return res.json({
        sucesso: true,
        mensagem: 'Registro atualizado e auditoria salva.',
        dados: pontoAtualizado,
    });
}
async function exportarEspelho(req, res) {
    const usuarioId = req.usuario.sub;
    const { mes, ano } = req.query;
    const now = new Date();
    const m = mes ? parseInt(mes) - 1 : now.getMonth();
    const a = ano ? parseInt(ano) : now.getFullYear();
    const inicio = new Date(a, m, 1);
    const fim = new Date(a, m + 1, 0);
    const usuario = await prisma_1.default.usuario.findUnique({ where: { id: usuarioId } });
    const registros = await prisma_1.default.registroPonto.findMany({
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
