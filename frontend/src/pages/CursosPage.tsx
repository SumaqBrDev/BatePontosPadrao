import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';
import api from '../services/api';
import AppShell from '../components/AppShell';
import { PageHeader } from '../components/ui';
import { BackButton, Card, Modal, Spinner, inputCls, labelCls, btnPrimary, btnOutline } from '../components/ui';
import { Plus, BookOpen, ChevronRight, Pencil, Save, FileSpreadsheet, Upload, Trash2 } from 'lucide-react';

interface Curso {
  id: number;
  nome: string;
  descricao: string | null;
  ativo: boolean;
  _count: { aulas: number; turmas: number };
}

export default function CursosPage() {
  const navigate = useNavigate();
  const { empresaBranding } = useAuth();
  const primaria = empresaBranding?.corPrimaria || '#1e4fd6';
  const [cursos, setCursos] = useState<Curso[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [modal, setModal] = useState<{ tipo: 'criar' | 'editar'; curso?: Curso } | null>(null);
  const [showImport, setShowImport] = useState(false);
  const [cursoParaEliminar, setCursoParaEliminar] = useState<Curso | null>(null);

  const carregar = useCallback(async () => {
    try {
      setErro('');
      const { data } = await api.get('/admin/cursos');
      setCursos(data.dados);
    } catch {
      setErro('Erro ao carregar cursos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  const eliminarCurso = async (curso: Curso) => {
    try {
      setErro('');
      await api.delete(`/admin/cursos/${curso.id}`);
      await carregar();
      setCursoParaEliminar(null);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem;
      setErro(msg || 'Erro ao eliminar curso.');
    }
  };

  return (
    <AppShell title="Cursos" subtitle="Cadastro de cursos e aulas">
      <PageHeader title="Cursos" description="Cadastro de cursos e aulas." />
      <div className="space-y-4">
        <BackButton to="/admin" label="Voltar ao Dashboard" />

        {/* Action row */}
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-slate-500">{cursos.length} curso{cursos.length !== 1 ? 's' : ''} cadastrado{cursos.length !== 1 ? 's' : ''}</p>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowImport(true)} className={btnOutline}>
              <FileSpreadsheet size={16} /> Importar Excel
            </button>
            <button onClick={() => setModal({ tipo: 'criar' })} className={btnPrimary}>
              <Plus size={16} /> Novo Curso
            </button>
          </div>
        </div>

        {erro && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">{erro}</div>
        )}

        {loading ? (
          <div className="flex justify-center py-20"><Spinner /></div>
        ) : cursos.length === 0 ? (
          <Card className="text-center py-16">
            <BookOpen size={40} className="mx-auto mb-4 text-slate-300" />
            <p className="text-slate-500 font-semibold text-sm">Nenhum curso cadastrado</p>
            <p className="text-xs text-slate-400 mt-2 max-w-sm mx-auto">
              Os cursos, turmas e aulas são gerenciados diretamente aqui.
              Clique em <strong>Novo Curso</strong> para começar.
            </p>
            <button
              type="button"
              onClick={() => setModal({ tipo: 'criar' })}
              className={`${btnPrimary} mt-4 mx-auto`}
            >
              <Plus size={16} /> Novo Curso
            </button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {cursos.map(curso => (
              <Card key={curso.id} className="p-5 border-primary/20 hover:-translate-y-0.5 hover:shadow-md transition-all">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div
                      className="size-11 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                      style={{ backgroundColor: primaria }}
                    >
                      {curso.nome.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-slate-900">{curso.nome}</p>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">{curso.descricao || 'Sem descrição'}</p>
                      <div className="flex flex-wrap gap-2 mt-2">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-600 text-white">
                          {curso._count.aulas} aula{curso._count.aulas !== 1 ? 's' : ''}
                        </span>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-violet-600 text-white">
                          {curso._count.turmas} turma{curso._count.turmas !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => setModal({ tipo: 'editar', curso })}
                      className="size-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                      aria-label="Editar curso"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => setCursoParaEliminar(curso)}
                      className="size-8 flex items-center justify-center rounded-lg text-red-500/70 hover:text-red-600 hover:bg-red-50 transition-colors"
                      aria-label="Eliminar curso"
                      title="Eliminar curso"
                    >
                      <Trash2 size={14} />
                    </button>
                    <button
                      onClick={() => navigate(`/admin/cursos/${curso.id}`)}
                      className="size-8 flex items-center justify-center rounded-lg text-slate-300 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                      aria-label={`Abrir curso ${curso.nome}`}
                      title="Ver detalhes"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Modal Criar/Editar */}
      {modal && <CursoModal tipo={modal.tipo} curso={modal.curso} onClose={() => setModal(null)} onSaved={carregar} />}

      {/* Modal Importar Excel (WU5/WU6 — POST /admin/cursos/importar-excel) */}
      {showImport && <ImportarCursoModal onClose={() => setShowImport(false)} onSaved={carregar} />}

      {cursoParaEliminar && (
        <Modal title="Eliminar Curso" onClose={() => setCursoParaEliminar(null)}>
          <div className="p-6 space-y-4">
            <p className="text-sm text-slate-600">
              Tem certeza que deseja eliminar o curso{' '}
              <span className="font-semibold text-slate-900">"{cursoParaEliminar.nome}"</span>?
              {cursoParaEliminar._count.turmas > 0 && (
                <span className="block mt-2 text-amber-700 font-medium">
                  Este curso possui {cursoParaEliminar._count.turmas} turma{cursoParaEliminar._count.turmas !== 1 ? 's' : ''} associada{cursoParaEliminar._count.turmas !== 1 ? 's' : ''}.
                  Desative as turmas antes se o servidor rejeitar a eliminação.
                </span>
              )}
            </p>
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setCursoParaEliminar(null)}
                className="px-4 py-2 text-slate-500 hover:text-slate-700 text-xs font-semibold transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => void eliminarCurso(cursoParaEliminar)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 active:scale-[0.99] transition-all"
              >
                <Trash2 size={14} /> Eliminar
              </button>
            </div>
          </div>
        </Modal>
      )}
    </AppShell>
  );
}

// WU5/WU6 — Importação atômica de curso + aulas via Excel (multipart `file`).
// O backend valida o arquivo INTEIRO antes de qualquer escrita: duplicatas,
// linhas malformadas ou nome de curso já existente → 422 sem persistir nada.
function ImportarCursoModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [importando, setImportando] = useState(false);
  const [erro, setErro] = useState('');
  const [ok, setOk] = useState('');

  const enviar = async () => {
    setErro('');
    setOk('');
    if (nome.trim().length < 2) { setErro('Informe o nome do curso.'); return; }
    if (!file) { setErro('Selecione um arquivo Excel (.xlsx).'); return; }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('nomeCurso', nome.trim());
    if (descricao.trim()) formData.append('descricao', descricao.trim());

    try {
      setImportando(true);
      const { data } = await api.post('/admin/cursos/importar-excel', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      });
      const n = data?.dados?.aulasImportadas ?? 0;
      setOk(`Curso "${nome.trim()}" importado com ${n} aula${n !== 1 ? 's' : ''}.`);
      onSaved();
      setTimeout(onClose, 1500);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem;
      setErro(msg || 'Erro ao importar o arquivo. Nenhum dado foi gravado.');
    } finally {
      setImportando(false);
    }
  };

  return (
    <Modal title="Importar Curso via Excel" onClose={onClose}>
      <div className="p-6 space-y-4">
        {erro && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium" role="alert" aria-live="assertive" aria-atomic="true">{erro}</div>}
        {ok && <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-700 text-xs font-medium" role="status" aria-live="polite" aria-atomic="true">{ok}</div>}

        <p className="text-xs text-slate-500 leading-relaxed">
          Envie uma planilha no modelo <strong>Folha Bate Pontos.xlsx</strong>. O curso e todas as aulas são
          criados em uma única transação: se qualquer linha for inválida ou o nome já existir, nada é gravado.
        </p>

        <div>
          <label htmlFor="importar-curso-nome" className={labelCls}>Nome do Curso</label>
          <input
            id="importar-curso-nome"
            value={nome}
            onChange={e => setNome(e.target.value)}
            className={inputCls}
            placeholder="Ex: Inglês Básico"
          />
        </div>

        <div>
          <label htmlFor="importar-curso-descricao" className={labelCls}>Descrição (opcional)</label>
          <input
            id="importar-curso-descricao"
            value={descricao}
            onChange={e => setDescricao(e.target.value)}
            className={inputCls}
            placeholder="Descrição opcional"
          />
        </div>

        <div>
          <label htmlFor="importar-curso-arquivo" className={labelCls}>Arquivo Excel</label>
          <label htmlFor="importar-curso-arquivo" className="flex items-center justify-center gap-2 px-4 py-6 border-2 border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-primary transition-colors">
            <Upload size={18} className="text-slate-400" />
            <span className="text-sm text-slate-600 font-medium">
              {file ? file.name : 'Clique para selecionar (.xlsx)'}
            </span>
            <input
              id="importar-curso-arquivo"
              type="file"
              accept=".xlsx,.xls"
              className="hidden"
              onChange={e => setFile(e.target.files?.[0] ?? null)}
            />
          </label>
        </div>

        <button onClick={enviar} disabled={importando} className={`${btnPrimary} w-full`}>
          {importando ? <Spinner className="size-4" /> : <FileSpreadsheet size={14} />}
          Importar Curso e Aulas
        </button>
      </div>
    </Modal>
  );
}

function CursoModal({ tipo, curso, onClose, onSaved }: {
  tipo: 'criar' | 'editar'; curso?: Curso;
  onClose: () => void; onSaved: () => void;
}) {
  const [nome, setNome] = useState(curso?.nome || '');
  const [descricao, setDescricao] = useState(curso?.descricao || '');
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState('');

  const salvar = async () => {
    setErro('');
    if (nome.length < 2) { setErro('Nome deve ter ao menos 2 caracteres.'); return; }
    try {
      setSaving(true);
      if (tipo === 'criar') {
        await api.post('/admin/cursos', { nome, descricao: descricao || null });
      } else {
        await api.patch(`/admin/cursos/${curso!.id}`, { nome, descricao: descricao || null });
      }
      onSaved();
      onClose();
    } catch (err: unknown) {
      setErro((err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem || 'Erro ao salvar curso.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={tipo === 'criar' ? 'Novo Curso' : 'Editar Curso'} onClose={onClose}>
      <div className="p-6 space-y-4">
        {erro && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium" role="alert" aria-live="assertive" aria-atomic="true">{erro}</div>}
        <div>
          <label htmlFor="curso-nome" className={labelCls}>Nome do Curso</label>
          <input
            id="curso-nome"
            value={nome}
            onChange={e => setNome(e.target.value)}
            className={inputCls}
            placeholder="Ex: Inglês Básico"
            autoFocus
          />
        </div>
        <div>
          <label htmlFor="curso-descricao" className={labelCls}>Descrição</label>
          <textarea
            id="curso-descricao"
            value={descricao}
            onChange={e => setDescricao(e.target.value)}
            rows={3}
            className={`${inputCls} resize-none`}
            placeholder="Descrição opcional do curso"
          />
        </div>
        <button onClick={salvar} disabled={saving} className={`${btnPrimary} w-full`}>
          {saving ? <span className="size-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> : <Save size={14} />}
          {tipo === 'criar' ? 'Criar Curso' : 'Salvar Alterações'}
        </button>
      </div>
    </Modal>
  );
}
