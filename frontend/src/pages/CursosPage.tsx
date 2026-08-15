import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import AppShell from '../components/AppShell';
import { Card, Modal, Spinner, inputCls, labelCls, btnPrimary } from '../components/ui';
import { Plus, BookOpen, ChevronRight, Pencil, Save } from 'lucide-react';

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

  return (
    <AppShell title="Cursos" subtitle="Cadastro de cursos e aulas">
      <div className="space-y-4">
        {/* Action row */}
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-slate-500">{cursos.length} curso{cursos.length !== 1 ? 's' : ''} cadastrado{cursos.length !== 1 ? 's' : ''}</p>
          <button onClick={() => setModal({ tipo: 'criar' })} className={btnPrimary}>
            <Plus size={16} /> Novo Curso
          </button>
        </div>

        {erro && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">{erro}</div>
        )}

        {loading ? (
          <div className="flex justify-center py-20"><Spinner /></div>
        ) : cursos.length === 0 ? (
          <Card className="text-center py-20">
            <BookOpen size={40} className="mx-auto mb-4 text-slate-300" />
            <p className="text-slate-500 font-semibold text-sm">Nenhum curso cadastrado</p>
            <p className="text-xs text-slate-400 mt-1">Crie o primeiro curso para começar.</p>
          </Card>
        ) : (
          cursos.map(curso => (
            <Card
              key={curso.id}
              className="p-5 hover:shadow-sm hover:border-slate-300 transition-all cursor-pointer"
              onClick={() => navigate(`/admin/cursos/${curso.id}`)}
            >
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
                    <div className="flex gap-4 mt-2 text-xs font-medium text-slate-500">
                      <span>{curso._count.aulas} aula{curso._count.aulas !== 1 ? 's' : ''}</span>
                      <span>{curso._count.turmas} turma{curso._count.turmas !== 1 ? 's' : ''}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={e => { e.stopPropagation(); setModal({ tipo: 'editar', curso }); }}
                    className="size-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                    aria-label="Editar curso"
                  >
                    <Pencil size={14} />
                  </button>
                  <ChevronRight size={16} className="text-slate-300" />
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Modal Criar/Editar */}
      {modal && <CursoModal tipo={modal.tipo} curso={modal.curso} onClose={() => setModal(null)} onSaved={carregar} />}
    </AppShell>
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
    } catch (err: any) {
      setErro(err?.response?.data?.mensagem || 'Erro ao salvar curso.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={tipo === 'criar' ? 'Novo Curso' : 'Editar Curso'} onClose={onClose}>
      <div className="p-6 space-y-4">
        {erro && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">{erro}</div>}
        <div>
          <label className={labelCls}>Nome do Curso</label>
          <input
            value={nome}
            onChange={e => setNome(e.target.value)}
            className={inputCls}
            placeholder="Ex: Inglês Básico"
            autoFocus
          />
        </div>
        <div>
          <label className={labelCls}>Descrição</label>
          <textarea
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
