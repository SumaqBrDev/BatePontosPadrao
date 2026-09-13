/**
 * Seed Script — Bate Pontos Jumper
 * ───────────────────────────────────────────────
 * Popula o banco com dados iniciais para testes.
 *
 * SUPER ADMIN (permanente):
 *   - NÃO é removido pelo cleanup
 *   - Credenciais configuráveis via variáveis de ambiente
 *   - Em produção, `SEED_ADMIN_PASSWORD` é obrigatória.
 *
 * DADOS DE TESTE (removíveis pelo cleanup):
 *   - 1 Empresa: Jumper Pomerode
 *   - 1 Admin + 3 Colaboradores
 *   - 3 Cargos, 1 Curso, 1 Turma, 8 Aulas
 *   - Registros de ponto (últimos 5 dias úteis)
 *
 * Uso:
 *   npx prisma db seed
 *   ou
 *   npx ts-node prisma/seed.ts
 */

import { PrismaClient, TipoContratoBase, TipoUsuario } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { seedLegalDocs, seedLegalDocsMvp } from './seedLegalDocs';
import { garantirCargosProtegidos } from './seedCargos';

const prisma = new PrismaClient();

// ─── Helpers ─────────────────────────────────────────────────────────

function log(msg: string) {
  console.log(`[Seed] ${msg}`);
}

/** Retorna string ISO com offset -03:00 (America/Sao_Paulo) */
function isoSP(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  const h = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const s = String(date.getSeconds()).padStart(2, '0');
  return `${y}-${m}-${d}T${h}:${min}:${s}-03:00`;
}

/** Data como Date para dataRegistro (usa meio-dia UTC para evitar off-by-one) */
function dataDate(year: number, month: number, day: number): Date {
  return new Date(`${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T12:00:00Z`);
}

/** Gera hash bcrypt */
async function hashSenha(senha: string): Promise<string> {
  return bcrypt.hash(senha, 12);
}

// ─── Config via ENV ──────────────────────────────────────────────────

const ADMIN_EMAIL    = process.env.SEED_ADMIN_EMAIL    || 'admin@sistema.com.br';
const ADMIN_CPF      = process.env.SEED_ADMIN_CPF      || '00000000000';
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD;
if (!ADMIN_PASSWORD && process.env.NODE_ENV === 'production') {
  throw new Error('SEED_ADMIN_PASSWORD é obrigatória em produção — não é seguro usar a senha padrão pública documentada no repositório.');
}
const adminPassword = ADMIN_PASSWORD || 'Admin@123';

// ─── Main ────────────────────────────────────────────────────────────

async function main() {
  log('Iniciando seed...');

  // ══════════════════════════════════════════════════════════════════════
  //  1. SUPER ADMIN (PERMANENTE)
  // ══════════════════════════════════════════════════════════════════════

  const senhaHash = await hashSenha(adminPassword);

  // Importante: o update também define tipo para 'super_admin' para
  // garantir que mesmo dados corrompidos de execuções anteriores sejam
  // corrigidos.
  const superAdmin = await prisma.usuario.upsert({
    where: { cpf: ADMIN_CPF },
    update: {
      senhaHash,
      nomeCompleto: 'Super Administrador',
      email: ADMIN_EMAIL,
      tipo: 'super_admin',
      ativo: true,
      trocarSenha: false,
      inhabilitado: false,
      deletedAt: null,
    },
    create: {
      nomeCompleto: 'Super Administrador',
      email: ADMIN_EMAIL,
      cpf: ADMIN_CPF,
      senhaHash,
      tipo: 'super_admin',
      ativo: true,
      trocarSenha: false,
    },
  });
  log(`✅ Super Admin: ${superAdmin.email} (${superAdmin.id})`);

  // ══════════════════════════════════════════════════════════════════════
  //  2. EMPRESA — Jumper Pomerode
  // ══════════════════════════════════════════════════════════════════════

  const empresa = await prisma.empresa.upsert({
    where: { slug: 'jumper-pomerode' },
    update: { ativo: true },
    create: {
      nome: 'Jumper Pomerode',
      slug: 'jumper-pomerode',
      ativo: true,
      logoUrl: null,
      corPrimaria: '#2563eb',
    },
  });
  log(`✅ Empresa: ${empresa.nome} (${empresa.id})`);

  // Configuração da empresa
  await prisma.configuracaoEmpresa.upsert({
    where: { empresaId: empresa.id },
    update: {},
    create: {
      empresaId: empresa.id,
      cargaHorariaDiaria: 480,
      tempoAlmocoMaximo: 60,
      fusoHorario: 'America/Sao_Paulo',
    },
  });
  log(`✅ Configuração da empresa criada`);

  // Tipos canônicos, idempotentes por empresa/nome. O seed não atualiza nem
  // remove contratos existentes para preservar configurações do administrador.
  await prisma.tipoContrato.createMany({
    data: [
      { empresaId: empresa.id, nome: 'Full Time', tipoBase: TipoContratoBase.fulltime, horasMensuais: 176, diasConfig: { '1': 8, '2': 8, '3': 8, '4': 8, '5': 8, '6': 4 } },
      { empresaId: empresa.id, nome: 'Meio Período', tipoBase: TipoContratoBase.meio_periodo, horasMensuais: 88, diasConfig: { '1': 4, '2': 4, '3': 4, '4': 4, '5': 4, '6': 2 } },
      { empresaId: empresa.id, nome: 'Por Horas', tipoBase: TipoContratoBase.por_horas, horasMensuais: 0, diasConfig: {} },
    ],
    skipDuplicates: true,
  });
  log('✅ Tipos de contrato base garantidos');

  // ══════════════════════════════════════════════════════════════════════
  //  3. USUÁRIOS DE TESTE
  // ══════════════════════════════════════════════════════════════════════

  type UsuarioSeed = {
    nome: string;
    email: string;
    cpf: string;
    tipo: 'administrador' | 'colaborador';
    senha: string;
  };

  const usuariosSeed: UsuarioSeed[] = [
    {
      nome: 'Administrador Jumper',
      email: 'admin@jumper.com.br',
      cpf: '11111111111',
      tipo: 'administrador',
      senha: 'Admin@123',
    },
    {
      nome: 'Maria Silva',
      email: 'maria@jumper.com.br',
      cpf: '22222222222',
      tipo: 'colaborador',
      senha: 'Colab@123',
    },
    {
      nome: 'João Santos',
      email: 'joao@jumper.com.br',
      cpf: '33333333333',
      tipo: 'colaborador',
      senha: 'Colab@123',
    },
    {
      nome: 'Ana Oliveira',
      email: 'ana@jumper.com.br',
      cpf: '44444444444',
      tipo: 'colaborador',
      senha: 'Colab@123',
    },
  ];

  const usuariosCriados: { id: string; nome: string; tipo: string }[] = [];

  for (const u of usuariosSeed) {
    const hash = await hashSenha(u.senha);
    const usuario = await prisma.usuario.upsert({
      where: { cpf: u.cpf },
      // update também define tipo para garantir consistência
      update: {
        nomeCompleto: u.nome,
        email: u.email,
        senhaHash: hash,
        tipo: u.tipo as TipoUsuario,
        empresaId: empresa.id,
        ativo: true,
        inhabilitado: false,
        deletedAt: null,
      },
      create: {
        empresaId: empresa.id,
        nomeCompleto: u.nome,
        email: u.email,
        cpf: u.cpf,
        senhaHash: hash,
        tipo: u.tipo as TipoUsuario,
        ativo: true,
        trocarSenha: false,
        inhabilitado: false,
      },
    });
    usuariosCriados.push({ id: usuario.id, nome: usuario.nomeCompleto, tipo: usuario.tipo });
  }
  log(`✅ ${usuariosCriados.length} usuários de teste criados`);

  // ══════════════════════════════════════════════════════════════════════
  //  4. CARGOS
  // ══════════════════════════════════════════════════════════════════════

  // 4a. Cargos protegidos (Professor, Coordenador) garantidos para TODAS as
  // empresas — idempotente: cria os ausentes e garante isProtegido=true sem
  // apagar ou degradar nada (ver seedCargos.ts).
  const cargosGarantidos = await garantirCargosProtegidos(prisma);
  log(`✅ Cargos protegidos garantidos: ${cargosGarantidos.empresas} empresa(s), ${cargosGarantidos.criados} criado(s), ${cargosGarantidos.protegidos} protegido(s)`);

  // 4b. Cargo não-protegido de teste para a empresa seed (Secretaria).
  // NÃO é removido nem alterado: apenas garantido na empresa de teste.
  const secretaria = await prisma.cargo.findFirst({
    where: { empresaId: empresa.id, nome: 'Secretaria' },
  });
  if (!secretaria) {
    await prisma.cargo.create({
      data: {
        empresaId: empresa.id,
        nome: 'Secretaria',
        descricao: 'Equipe administrativa',
        isProtegido: false,
      },
    });
  }
  log(`✅ Cargo Secretaria garantido na empresa de teste`);

  // Busca o cargo Professor diretamente no DB (evita problemas de encoding)
  const cargoProfessor = await prisma.cargo.findFirst({
    where: { empresaId: empresa.id, nome: 'Professor' },
  });
  if (!cargoProfessor) {
    throw new Error('Cargo "Professor" não encontrado após criação.');
  }

  // Busca o admin de empresa no DB
  const adminEmpresa = await prisma.usuario.findFirst({
    where: { empresaId: empresa.id, tipo: 'administrador' },
  });
  if (!adminEmpresa) {
    throw new Error('Admin de empresa não encontrado após criação.');
  }

  // Atribui cargo Professor aos colaboradores
  let cargosAtribuidos = 0;
  for (const usuario of usuariosCriados.filter((u) => u.tipo === 'colaborador')) {
    const jaExiste = await prisma.funcionarioCargo.findFirst({
      where: { funcionarioId: usuario.id, cargoId: cargoProfessor.id, ativo: true },
    });
    if (!jaExiste) {
      await prisma.funcionarioCargo.create({
        data: {
          empresaId: empresa.id,
          funcionarioId: usuario.id,
          cargoId: cargoProfessor.id,
          ativo: true,
          atribuidoPor: adminEmpresa.id,
        },
      });
      cargosAtribuidos++;
    }
  }
  log(`✅ ${cargosAtribuidos} cargos atribuídos aos colaboradores`);

  // ══════════════════════════════════════════════════════════════════════
  //  5. CURSO + TURMA + AULAS
  // ══════════════════════════════════════════════════════════════════════

  // Cria curso
  let curso = await prisma.curso.findFirst({
    where: { empresaId: empresa.id, nome: 'Inglês Básico' },
  });
  if (!curso) {
    curso = await prisma.curso.create({
      data: {
        empresaId: empresa.id,
        nome: 'Inglês Básico',
        descricao: 'Curso de inglês para iniciantes',
        ativo: true,
      },
    });
  }

  // Busca um colaborador para ser professor da turma
  const primeiroColaborador = await prisma.usuario.findFirst({
    where: { empresaId: empresa.id, tipo: 'colaborador' },
  });
  if (!primeiroColaborador) {
    throw new Error('Nenhum colaborador encontrado para ser professor da turma.');
  }

  // Cria turma
  let turma = await prisma.turma.findFirst({
    where: { empresaId: empresa.id, nome: 'Turma A — Seg/Qua' },
  });
  if (!turma) {
    turma = await prisma.turma.create({
      data: {
        empresaId: empresa.id,
        nome: 'Turma A — Seg/Qua',
        cursoId: curso.id,
        professorId: primeiroColaborador.id,
        diaSemana: 1, // Segunda
        horarioInicio: '08:00',
        horarioFim: '09:30',
        ativo: true,
      },
    });
  }

  // Aulas
  const aulasData = [
    { numero: 1, titulo: 'Apresentação e Alfabeto' },
    { numero: 2, titulo: 'Saudações e Apresentações' },
    { numero: 3, titulo: 'Números e Datas' },
    { numero: 4, titulo: 'Pronomes e Verbo To Be' },
    { numero: 5, titulo: 'Vocabulário: Família' },
    { numero: 6, titulo: 'Presente Simples' },
    { numero: 7, titulo: 'Vocabulário: Rotina Diária' },
    { numero: 8, titulo: 'Revisão e Exercícios' },
  ];

  let aulasCriadas = 0;
  for (const a of aulasData) {
    const aulaExistente = await prisma.aula.findFirst({
      where: { empresaId: empresa.id, cursoId: curso.id, numero: a.numero },
    });
    if (!aulaExistente) {
      await prisma.aula.create({
        data: {
          empresaId: empresa.id,
          cursoId: curso.id,
          numero: a.numero,
          titulo: a.titulo,
        },
      });
      aulasCriadas++;
    }
  }
  log(`✅ Curso + Turma + ${aulasCriadas} aulas criadas`);

  // ══════════════════════════════════════════════════════════════════════
  //  6. REGISTROS DE PONTO (últimos 5 dias úteis)
  // ══════════════════════════════════════════════════════════════════════

  const colaboradores = await prisma.usuario.findMany({
    where: { empresaId: empresa.id, tipo: 'colaborador' },
  });

  // Gera os últimos 5 dias úteis retroativos a partir de hoje
  const hoje = new Date();
  const diasUteis: Date[] = [];
  const cursor = new Date(hoje);
  cursor.setDate(cursor.getDate() - 1); // começa de ontem

  while (diasUteis.length < 5 && cursor > new Date(hoje.getFullYear(), hoje.getMonth(), 1)) {
    const dow = cursor.getDay();
    if (dow !== 0 && dow !== 6) {
      diasUteis.unshift(new Date(cursor)); // ordena cronologicamente
    }
    cursor.setDate(cursor.getDate() - 1);
  }

  let registrosCriados = 0;

  for (const colab of colaboradores) {
    for (const dia of diasUteis) {
      const y = dia.getFullYear();
      const m = dia.getMonth() + 1;
      const d = dia.getDate();
      const data = dataDate(y, m, d);

      // Verifica se já existe
      const existente = await prisma.registroPonto.findUnique({
        where: { usuarioId_dataRegistro: { usuarioId: colab.id, dataRegistro: data } },
      });
      if (existente) continue;

      // Horários realistas (GMT-3)
      const horaEntrada    = isoSP(new Date(y, m - 1, d, 8, 0, 0));
      const saidaAlmoco    = isoSP(new Date(y, m - 1, d, 12, 0, 0));
      const retornoAlmoco  = isoSP(new Date(y, m - 1, d, 13, 0, 0));
      const horaSaida      = isoSP(new Date(y, m - 1, d, 17, 0, 0));

      await prisma.registroPonto.create({
        data: {
          usuarioId: colab.id,
          dataRegistro: data,
          horaEntrada,
          saidaAlmoco,
          retornoAlmoco,
          horaSaida,
          totalTrabalhado: '08:00',
          tempoAlmoco: '01:00',
          status: 'verde',
        },
      });
      registrosCriados++;
    }
  }
  log(`✅ ${registrosCriados} registros de ponto criados`);

  // ══════════════════════════════════════════════════════════════════════
  //  7. DOCUMENTOS LEGAIS — LGPD (PER-18)
  // ══════════════════════════════════════════════════════════════════════
  // v1: placeholders de desenvolvimento (imutáveis). v2: conteúdo MVP para
  // teste de usuário (controlador, contatos, retenção, DPA, transferências),
  // ainda NÃO aprovado pelo jurídico/DPO. Ver docs/legal-approval-record.md —
  // produção permanece bloqueada até aprovação legal/DPO.
  const legal = await seedLegalDocs(prisma);
  const legalMvp = await seedLegalDocsMvp(prisma);
  log(`✅ Documentos legais v1 (dev): ${legal.criados} criados, ${legal.existentes} já existentes (placeholders de dev)`);
  log(`✅ Documentos legais v2 (MVP): ${legalMvp.criados} criados, ${legalMvp.existentes} já existentes (revisão jurídica pendente)`);

  // ══════════════════════════════════════════════════════════════════════
  //  RESUMO
  // ══════════════════════════════════════════════════════════════════════

  log('');
  log('═══════════════════════════════════════════════');
  log('  🚀  SEED COMPLETO');
  log('═══════════════════════════════════════════════');
  log('');
  log('  Super Admin (permanente):');
  log(`    Email: ${ADMIN_EMAIL}`);
  log(`    Senha: ${adminPassword}`);
  log('');
  log('  Admin de Empresa:');
  log('    Email: admin@jumper.com.br');
  log('    Senha: Admin@123');
  log('');
  log('  Colaboradores:');
  log('    maria@jumper.com.br / Colab@123');
  log('    joao@jumper.com.br  / Colab@123');
  log('    ana@jumper.com.br   / Colab@123');
  log('');
  log(`  Empresa: ${empresa.nome} (slug: ${empresa.slug})`);
  log(`  Colaboradores: ${colaboradores.length}`);
  log(`  Registros de ponto: ${registrosCriados}`);
  log('═══════════════════════════════════════════════');
}

main()
  .catch((e) => {
    console.error('[Seed] ❌ Erro:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
