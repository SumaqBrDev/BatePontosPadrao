const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // 1. Create Empresa
  const empresa = await prisma.empresa.upsert({
    where: { slug: 'bate-pontos-app' },
    update: {},
    create: {
      nome: 'BatePontosApp',
      slug: 'bate-pontos-app',
      ativo: true,
      logoUrl: null,
      corPrimaria: '#a6d63d'
    }
  });
  console.log('✅ Empresa:', empresa.nome, '-', empresa.id);

  // 2. Create ConfiguracaoEmpresa
  const config = await prisma.configuracaoEmpresa.upsert({
    where: { empresaId: empresa.id },
    update: {},
    create: {
      empresaId: empresa.id,
      cargaHorariaDiaria: 480,
      tempoAlmocoMaximo: 60,
      fusoHorario: 'America/Sao_Paulo'
    }
  });
  console.log('✅ Config empresa:', config.empresaId);

  // 3. Create super_admin
  const superAdminHash = await bcrypt.hash('SuperAdmin@2025', 12);
  const superAdmin = await prisma.usuario.upsert({
    where: { email: 'superadmin@batepontos.com' },
    update: {},
    create: {
      empresaId: empresa.id,
      nomeCompleto: 'Super Administrador',
      cpf: '00000000001',
      email: 'superadmin@batepontos.com',
      senhaHash: superAdminHash,
      tipo: 'super_admin',
      ativo: true,
      trocarSenha: false
    }
  });
  console.log('✅ Super Admin:', superAdmin.email);

  // 4. Create admin@escola.com.br (admin empresa)
  const adminHash = await bcrypt.hash('Admin@2025', 12);
  const admin = await prisma.usuario.upsert({
    where: { email: 'admin@escola.com.br' },
    update: {},
    create: {
      empresaId: empresa.id,
      nomeCompleto: 'Administrador do Sistema',
      cpf: '00000000000',
      email: 'admin@escola.com.br',
      senhaHash: adminHash,
      tipo: 'administrador',
      ativo: true,
      trocarSenha: true
    }
  });
  console.log('✅ Admin empresa:', admin.email);

  // 5. Create some test colaboradores
  const colaboradorHash = await bcrypt.hash('Colab@2025', 12);
  const colab1 = await prisma.usuario.upsert({
    where: { email: 'joao@jumper.com' },
    update: {},
    create: {
      empresaId: empresa.id,
      nomeCompleto: 'João da Silva',
      cpf: '11111111111',
      email: 'joao@batepontos.com',
      senhaHash: colaboradorHash,
      tipo: 'colaborador',
      ativo: true,
      trocarSenha: true
    }
  });
  console.log('✅ Colaborador 1:', colab1.email);

  const colab2 = await prisma.usuario.upsert({
    where: { email: 'maria@jumper.com' },
    update: {},
    create: {
      empresaId: empresa.id,
      nomeCompleto: 'Maria Santos',
      cpf: '22222222222',
      email: 'maria@batepontos.com',
      senhaHash: colaboradorHash,
      tipo: 'colaborador',
      ativo: true,
      trocarSenha: true
    }
  });
  console.log('✅ Colaborador 2:', colab2.email);

  console.log('\n🎉 Seed completed!');
  console.log('\n--- Credenciales ---');
  console.log('Super Admin: superadmin@batepontos.com / SuperAdmin@2025');
  console.log('Admin Empresa: admin@escola.com.br / Admin@2025');
  console.log('Colaborador 1: joao@batepontos.com / Colab@2025');
  console.log('Colaborador 2: maria@batepontos.com / Colab@2025');
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());