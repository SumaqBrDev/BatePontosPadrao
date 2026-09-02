import request from 'supertest';
import ExcelJS from 'exceljs';

type LoadAppOptions = {
  corsOrigins?: string;
};

async function arquivoXlsxValido(): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Aulas');
  ws.addRow(['Volume', 'Aula', 'Título', 'Projeto', 'Página']);
  ws.addRow(['Vol 1', 1, 'Introdução', 'Projeto A', 'p. 5']);
  return Buffer.from(await wb.xlsx.writeBuffer());
}

async function loadApp(options: LoadAppOptions = {}) {
  jest.resetModules();

  process.env.NODE_ENV = 'test';
  process.env.JWT_ACCESS_SECRET = 'wu4-access-secret';
  process.env.JWT_REFRESH_SECRET = 'wu4-refresh-secret';
  process.env.CORS_ORIGINS = options.corsOrigins ?? '';

  const importarCursoExcel = jest.fn((req, res) => {
    res.status(201).json({
      sucesso: true,
      dados: {
        rota: 'curso',
        originalname: req.file?.originalname ?? null,
      },
    });
  });

  const importarAulasExcel = jest.fn((req, res) => {
    res.status(201).json({
      sucesso: true,
      dados: {
        rota: 'aulas',
        originalname: req.file?.originalname ?? null,
      },
    });
  });

  const passThrough = (_req: unknown, _res: unknown, next: () => void) => next();

  jest.doMock('../middlewares/auth', () => ({
    autenticar: passThrough,
    exigirAdmin: passThrough,
    exigirProfessor: passThrough,
    exigirSuperAdmin: passThrough,
    exigirHabilitado: passThrough,
  }));
  jest.doMock('../middlewares/consentimento', () => ({ exigirConsentimentoVigente: passThrough }));
  jest.doMock('../middlewares/assinatura', () => ({ exigirAssinaturaAtiva: passThrough }));
  jest.doMock('../controllers/excel.controller', () => ({
    exportarExcelAdmin: jest.fn((_req, res) => res.status(204).end()),
    exportarExcelEmpresa: jest.fn((_req, res) => res.status(204).end()),
    exportarExcelColaborador: jest.fn((_req, res) => res.status(204).end()),
    importarCursoExcel,
    importarAulasExcel,
  }));
  jest.doMock('../utils/prisma', () => ({
    __esModule: true,
    default: {
      usuario: { findUnique: jest.fn(), findFirst: jest.fn(), update: jest.fn() },
      registroPonto: { findMany: jest.fn(), findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
      sessao: { create: jest.fn(), updateMany: jest.fn(), findFirst: jest.fn() },
      assinatura: { findUnique: jest.fn() },
      empresa: { findUnique: jest.fn() },
      documentoLegal: { findMany: jest.fn().mockResolvedValue([]) },
      consentimento: { findMany: jest.fn().mockResolvedValue([]) },
      $disconnect: jest.fn(),
    },
  }));

  const { default: app } = await import('../server');
  return { app, importarCursoExcel, importarAulasExcel };
}

async function loadAppWithRealExcelController(options: LoadAppOptions = {}) {
  jest.resetModules();

  process.env.NODE_ENV = 'test';
  process.env.JWT_ACCESS_SECRET = 'wu4-access-secret';
  process.env.JWT_REFRESH_SECRET = 'wu4-refresh-secret';
  process.env.CORS_ORIGINS = options.corsOrigins ?? '';

  const autenticarComoAdmin = (req: any, _res: unknown, next: () => void) => {
    req.usuario = {
      id: 'admin-1',
      tipo: 'administrador',
      nome: 'Admin Teste',
      empresaId: 'emp-1',
      inhabilitado: false,
    };
    next();
  };
  const passThrough = (_req: unknown, _res: unknown, next: () => void) => next();

  jest.doMock('../middlewares/auth', () => ({
    autenticar: autenticarComoAdmin,
    exigirAdmin: passThrough,
    exigirProfessor: passThrough,
    exigirSuperAdmin: passThrough,
    exigirHabilitado: passThrough,
  }));
  jest.doMock('../middlewares/consentimento', () => ({ exigirConsentimentoVigente: passThrough }));
  jest.doMock('../middlewares/assinatura', () => ({ exigirAssinaturaAtiva: passThrough }));
  jest.dontMock('../controllers/excel.controller');
  jest.doMock('../utils/prisma', () => {
    const prismaMock = {
      usuario: { findUnique: jest.fn(), findFirst: jest.fn(), update: jest.fn() },
      registroPonto: { findMany: jest.fn(), findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
      sessao: { create: jest.fn(), updateMany: jest.fn(), findFirst: jest.fn() },
      assinatura: { findUnique: jest.fn() },
      empresa: { findUnique: jest.fn() },
      documentoLegal: { findMany: jest.fn().mockResolvedValue([]) },
      consentimento: { findMany: jest.fn().mockResolvedValue([]) },
      curso: { findFirst: jest.fn(), create: jest.fn() },
      aula: { findMany: jest.fn(), createMany: jest.fn() },
      $transaction: jest.fn(),
      $disconnect: jest.fn(),
    };

    (prismaMock.$transaction as jest.Mock).mockImplementation(async (fn: any) => fn(prismaMock));

    return {
      __esModule: true,
      default: prismaMock,
    };
  });

  const [{ default: app }, { default: prisma }] = await Promise.all([
    import('../server'),
    import('../utils/prisma'),
  ]);

  return { app, prisma };
}

describe('WU-4 perimeter and upload hardening', () => {
  afterEach(() => {
    jest.clearAllMocks();
    jest.resetModules();
    delete process.env.CORS_ORIGINS;
  });

  it('denies anonymous trycloudflare origins', async () => {
    const { app } = await loadApp({ corsOrigins: '' });

    const response = await request(app)
      .get('/health')
      .set('Origin', 'https://anon-wu4.trycloudflare.com');

    expect(response.status).toBe(403);
    expect(response.body.codigo).toBe('CORS_NOT_ALLOWED');
    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('allows an explicitly approved tunnel origin from configuration', async () => {
    const approvedOrigin = 'https://approved-wu4.trycloudflare.com';
    const { app } = await loadApp({ corsOrigins: approvedOrigin });

    const response = await request(app)
      .get('/health')
      .set('Origin', approvedOrigin);

    expect(response.status).toBe(200);
    expect(response.headers['access-control-allow-origin']).toBe(approvedOrigin);
  });

  it('preserves localhost fallback access when production origins are unset', async () => {
    const { app } = await loadApp({ corsOrigins: '' });

    const response = await request(app)
      .get('/health')
      .set('Origin', 'http://localhost:5173');

    expect(response.status).toBe(200);
    expect(response.headers['access-control-allow-origin']).toBe('http://localhost:5173');
  });

  it('rejects a non-xlsx upload before the course-import controller executes', async () => {
    const { app, importarCursoExcel } = await loadApp();

    const response = await request(app)
      .post('/api/admin/cursos/importar-excel')
      .field('nomeCurso', 'Curso X')
      .attach('file', Buffer.from('plain text is not xlsx'), 'cursos.txt');

    expect(response.status).toBe(422);
    expect(response.body.codigo).toBe('VALIDATION_ERROR');
    expect(response.body.mensagem).toMatch(/\.xlsx/i);
    expect(importarCursoExcel).not.toHaveBeenCalled();
  });

  it('rejects a non-xlsx upload before the append-aulas controller executes', async () => {
    const { app, importarAulasExcel } = await loadApp();

    const response = await request(app)
      .post('/api/admin/cursos/10/importar-excel')
      .attach('file', Buffer.from('plain text is not xlsx'), 'aulas.csv');

    expect(response.status).toBe(422);
    expect(response.body.codigo).toBe('VALIDATION_ERROR');
    expect(response.body.mensagem).toMatch(/\.xlsx/i);
    expect(importarAulasExcel).not.toHaveBeenCalled();
  });

  it('keeps valid .xlsx uploads processable through the real controller path', async () => {
    const { app, prisma } = await loadAppWithRealExcelController();

    (prisma.curso.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.curso.create as jest.Mock).mockResolvedValue({ id: 1, nome: 'Curso X', empresaId: 'emp-1' });
    (prisma.aula.createMany as jest.Mock).mockResolvedValue({ count: 1 });

    const response = await request(app)
      .post('/api/admin/cursos/importar-excel')
      .field('nomeCurso', 'Curso X')
      .attach('file', await arquivoXlsxValido(), 'cursos.xlsx');

    expect(response.status).toBe(201);
    expect(response.body.dados).toEqual(
      expect.objectContaining({
        aulasImportadas: 1,
        curso: expect.objectContaining({ nome: 'Curso X', empresaId: 'emp-1' }),
      })
    );
    expect(prisma.curso.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ nome: 'Curso X', empresaId: 'emp-1', ativo: true }),
      })
    );
    expect(prisma.aula.createMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: [
          expect.objectContaining({ numero: 1, titulo: 'Introdução', empresaId: 'emp-1' }),
        ],
      })
    );
  });
});
