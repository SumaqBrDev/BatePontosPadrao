const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const empresaId = 'efece811-b240-4d6a-a869-d8ef55f35141';
  
  // Check if super_admin already exists
  const existing = await prisma.usuario.findFirst({
    where: { tipo: 'super_admin' }
  });
  
  if (existing) {
    console.log('✅ super_admin ya existe:', existing.email);
    return;
  }
  
  // Check if admin@escola.com.br exists
  const admin = await prisma.usuario.findUnique({
    where: { email: 'admin@escola.com.br' }
  });
  
  if (admin) {
    // Promote to super_admin
    const updated = await prisma.usuario.update({
      where: { id: admin.id },
      data: { tipo: 'super_admin', empresaId }
    });
    console.log('✅ Promovido a super_admin:', updated.email);
  } else {
    // Create new super_admin
    const hash = await bcrypt.hash('SuperAdmin@2025', 12);
    const created = await prisma.usuario.create({
      data: {
        nomeCompleto: 'Super Administrador',
        cpf: '00000000001',
        email: 'superadmin@batepontos.com',
        senhaHash: hash,
        tipo: 'super_admin',
        empresaId,
        ativo: true,
        trocarSenha: false
      }
    });
    console.log('✅ Creado super_admin:', created.email, '| password: SuperAdmin@2025');
  }
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());