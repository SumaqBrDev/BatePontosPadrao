const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient({ log: ['query', 'error'] });

async function t() {
  try {
    const epochDate = new Date();
    epochDate.setUTCFullYear(1970, 0, 1); // Forçar 1970-01-01

    const result = await prisma.registroPonto.updateMany({
      where: { usuarioId: 'b0db1501-3f4d-46b1-a88c-8e9c44a83803' },
      data: { horaEntrada: epochDate }
    });
    console.log('Sucesso!', result);
  } catch(e) {
    console.error('ERRO REAL:', e);
  } finally {
    await prisma.$disconnect();
  }
}
t();
