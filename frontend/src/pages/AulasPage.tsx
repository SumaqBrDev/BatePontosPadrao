import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/useAuth';
import api from '../services/api';
import AppShell from '../components/AppShell';
import { Card, Modal, Spinner, inputCls, labelCls, btnPrimary, btnOutline } from '../components/ui';
import { ArrowLeft, Plus, BookOpen, Pencil, Trash2, Save, Check, GraduationCap, FileSpreadsheet, Upload } from 'lucide-react';

interface Aula {
  id: number;
  numero: number;
  titulo: string;
  descricao: string | null;
}

interface CursoFull {
  id: number;
  nome: string;
  descricao: string | null;
  aulas: Aula[];
  turmas: { id: number; nome: string; professor: { id: string; nomeCompleto: string } }[];
}

interface Professor {
  id: string;
  nomeCompleto: string;
  email: string;
  tipo: string;
}

export default function AulasPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { empresaBranding } = useAuth();
  const primaria = empresaBranding?.corPrimaria || '#1e4fd6';
  const [curso, setCurso] = useState<CursoFull | null>(null);
  const [professores, setProfessores] = useState<Professor[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [modalAula, setModalAula] = useState<{ tipo: 'criar' | 'editar'; aula?: Aula } | null>(null);
  const [modalProf, setModalProf] = useState(false);
  const [modalImportar, setModalImportar] = useState(false);

  const carregar = useCallback(async () => {
    try {
      setErro('');
      const [cursoRes, profRes] = await Promise.all([
        api.get(`/admin/cursos/${id}`),
        api.get('/admin/professores').catch(() => ({ data: { dados: [] } })),
      ]);
      setCurso(cursoRes.data.dados);
      setProfessores(profRes.data.dados);
    } catch {
      setErro('Erro ao carregar curso.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { carregar(); }, [carregar]);

  const handleDeleteAula = async (aulaId: number) => {
    if (!confirm('Remover esta aula?')) return;
    try {
      await api.delete(`/admin/aulas/${aulaId}`);
      carregar();
    } catch { setErro('Erro ao remover aula.'); }
  };

  return (
    <AppShell
      title={curso?.nome || 'Aulas do Curso'}
      subtitle={curso ? `Curso · ${curso.aulas.length} aula${curso.aulas.length !== 1 ? 's' : ''}` : 'Carregando...'}
    >
      <div className="space-y-6">
        {/* Action row */}
        <div className="flex items-center justify-between gap-3">
          <button onClick={() => navigate('/admin/cursos')} className={btnOutline}>
            <ArrowLeft size={16} /> Voltar para Cursos
          </button>
          <div className="flex items-center gap-2">
            <button onClick={() => setModalImportar(true)} className={btnOutline}>
              <FileSpreadsheet size={16} /> Importar Excel
            </button>
            <button onClick={() => setModalAula({ tipo: 'criar' })} className={btnPrimary}>
              <Plus size={16} /> Nova Aula
            </button>
          </div>
        </div>

        {erro && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">{erro}</div>
        )}

        {loading ? (
          <div className="flex justify-center py-20"><Spinner /></div>
        ) : (
          <>
            {/* Professores atribuídos */}
            {curso && (
              <Card className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold text-slate-900">Professores</h2>
                  <button
                    onClick={() => setModalProf(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-hover transition-colors"
                  >
                    <Plus size={14} /> Atribuir
                  </button>
                </div>
                {curso.turmas.length === 0 ? (
                  <p className="text-slate-500 text-sm">Nenhum professor atribuído a este curso.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {curso.turmas.map(t => (
                      <div
                        key={t.id}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium"
                        style={{ backgroundColor: primaria + '12', color: primaria }}
                      >
                        <GraduationCap size={14} />
                        {t.professor.nomeCompleto}
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            )}

            {/* Lista de Aulas */}
            <Card className="overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200">
                <h2 className="text-sm font-semibold text-slate-900">
                  Aulas do Curso {curso && `(${curso.aulas.length})`}
                </h2>
              </div>

              {curso && curso.aulas.length === 0 ? (
                <div className="text-center py-16">
                  <BookOpen size={32} className="mx-auto mb-3 text-slate-300" />
                  <p className="text-slate-500 font-medium text-sm">Nenhuma aula cadastrada</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {curso?.aulas.map(aula => (
                    <div key={aula.id} className="flex items-center justify-between p-4 px-6 hover:bg-slate-50 transition-colors">
                      <div className="flex items-center gap-4 min-w-0">
                        <div
                          className="size-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0"
                          style={{ backgroundColor: primaria + '15', color: primaria }}
                        >
                          {String(aula.numero).padStart(2, '0')}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">{aula.titulo}</p>
                          {aula.descricao && <p className="text-xs text-slate-500 mt-0.5 truncate">{aula.descricao}</p>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          onClick={() => setModalAula({ tipo: 'editar', aula })}
                          className="size-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                          aria-label="Editar aula"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteAula(aula.id)}
                          className="size-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                          aria-label="Remover aula"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </>
        )}
      </div>

      {modalAula && <AulaModal tipo={modalAula.tipo} aula={modalAula.aula} cursoId={Number(id)} onClose={() => setModalAula(null)} onSaved={carregar} />}
      {modalProf && curso && <ProfessorModal cursoId={curso.id} professores={professores} onClose={() => setModalProf(false)} onSaved={carregar} />}
      {modalImportar && curso && <ImportarAulasModal cursoId={curso.id} nomeCurso={curso.nome} onClose={() => setModalImportar(false)} onSaved={carregar} />}
    </AppShell>
  );
}

function AulaModal({ tipo, aula, cursoId, onClose, onSaved }: {
  tipo: 'criar' | 'editar'; aula?: Aula; cursoId: number;
  onClose: () => void; onSaved: () => void;
}) {
  const [numero, setNumero] = useState(aula?.numero.toString() || '');
  const [titulo, setTitulo] = useState(aula?.titulo || '');
  const [descricao, setDescricao] = useState(aula?.descricao || '');
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState('');

  const salvar = async () => {
    setErro('');
    const num = parseInt(numero);
    if (isNaN(num) || num < 1) { setErro('Número da aula deve ser positivo.'); return; }
    if (titulo.length < 2) { setErro('Título deve ter ao menos 2 caracteres.'); return; }
    try {
      setSaving(true);
      const payload = { numero: num, titulo, descricao: descricao || null };
      if (tipo === 'criar') {
        await api.post(`/admin/cursos/${cursoId}/aulas`, payload);
      } else {
        await api.patch(`/admin/aulas/${aula!.id}`, payload);
      }
      onSaved();
      onClose();
    } catch (err: unknown) {
      setErro((err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem || 'Erro ao salvar aula.');
    } finally { setSaving(false); }
  };

  return (
    <Modal title={tipo === 'criar' ? 'Nova Aula' : 'Editar Aula'} onClose={onClose}>
      <div className="p-6 space-y-4">
        {erro && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">{erro}</div>}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Nº</label>
            <input type="number" min="1" value={numero} onChange={e => setNumero(e.target.value)} className={inputCls} placeholder="1" />
          </div>
          <div>
            <label className={labelCls}>Título</label>
            <input value={titulo} onChange={e => setTitulo(e.target.value)} className={inputCls} placeholder="Ex: Introdução" />
          </div>
        </div>
        <div>
          <label className={labelCls}>Descrição</label>
          <textarea value={descricao} onChange={e => setDescricao(e.target.value)} rows={2} className={`${inputCls} resize-none`} />
        </div>
        <button onClick={salvar} disabled={saving} className={`${btnPrimary} w-full`}>
          {saving ? <span className="size-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> : <Save size={14} />}
          {tipo === 'criar' ? 'Criar Aula' : 'Salvar'}
        </button>
      </div>
    </Modal>
  );
}

function ProfessorModal({ cursoId, professores, onClose, onSaved }: {
  cursoId: number; professores: Professor[];
  onClose: () => void; onSaved: () => void;
}) {
  const [profId, setProfId] = useState('');
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState('');

  const atribuir = async () => {
    if (!profId) return;
    try {
      setSaving(true);
      setErro('');
      await api.post(`/admin/professores/${profId}/cursos/${cursoId}`);
      onSaved();
      onClose();
    } catch (err: unknown) {
      setErro((err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem || 'Erro ao atribuir professor.');
    } finally { setSaving(false); }
  };

  return (
    <Modal title="Atribuir Professor" onClose={onClose}>
      <div className="p-6 space-y-4">
        {erro && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">{erro}</div>}
        <div>
          <label className={labelCls}>Professor</label>
          <select value={profId} onChange={e => setProfId(e.target.value)} className={inputCls}>
            <option value="">Selecione...</option>
            {professores.map(p => (
              <option key={p.id} value={p.id}>{p.nomeCompleto} ({p.email})</option>
            ))}
          </select>
        </div>
        <button onClick={atribuir} disabled={saving || !profId} className={`${btnPrimary} w-full`}>
          {saving ? <span className="size-4 border-2 border-current border-t-transparent rounded-full animate-spin" /> : <Check size={14} />}
          Atribuir
        </button>
      </div>
    </Modal>
  );
}

// WU6 — Importação atômica de aulas em curso existente via Excel (multipart `file`).
// Backend: POST /admin/cursos/:id/importar-excel. O arquivo é validado INTEIRO
// antes de qualquer escrita: números duplicados, sobreposição com aulas já
// existentes no curso ou linhas malformadas → 422 sem persistir nada.
function ImportarAulasModal({ cursoId, nomeCurso, onClose, onSaved }: {
  cursoId: number; nomeCurso: string;
  onClose: () => void; onSaved: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [importando, setImportando] = useState(false);
  const [erro, setErro] = useState('');
  const [ok, setOk] = useState('');

  const enviar = async () => {
    setErro('');
    setOk('');
    if (!file) { setErro('Selecione um arquivo Excel (.xlsx).'); return; }

    const formData = new FormData();
    formData.append('file', file);

    try {
      setImportando(true);
      const { data } = await api.post(`/admin/cursos/${cursoId}/importar-excel`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      });
      const n = data?.dados?.importadas ?? 0;
      setOk(`${n} aula${n !== 1 ? 's' : ''} importada${n !== 1 ? 's' : ''} com sucesso.`);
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
    <Modal title="Importar Aulas via Excel" onClose={onClose}>
      <div className="p-6 space-y-4">
        {erro && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">{erro}</div>}
        {ok && <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-700 text-xs font-medium">{ok}</div>}

        <p className="text-xs text-slate-500 leading-relaxed">
          Importa aulas para o curso <strong>{nomeCurso}</strong> a partir de uma planilha no modelo{' '}
          <strong>Folha Bate Pontos.xlsx</strong>. O arquivo é validado por inteiro antes de qualquer escrita:
          números de aula duplicados, números que já existem neste curso ou linhas malformadas rejeitam a
          importação sem gravar nada.
        </p>

        <div>
          <label className={labelCls}>Arquivo Excel</label>
          <label className="flex items-center justify-center gap-2 px-4 py-6 border-2 border-dashed border-slate-300 rounded-lg cursor-pointer hover:border-primary transition-colors">
            <Upload size={18} className="text-slate-400" />
            <span className="text-sm text-slate-600 font-medium">
              {file ? file.name : 'Clique para selecionar (.xlsx)'}
            </span>
            <input
              type="file"
              accept=".xlsx,.xls"
              className="hidden"
              onChange={e => setFile(e.target.files?.[0] ?? null)}
            />
          </label>
        </div>

        <button onClick={enviar} disabled={importando} className={`${btnPrimary} w-full`}>
          {importando ? <Spinner className="size-4" /> : <FileSpreadsheet size={14} />}
          Importar Aulas
        </button>
      </div>
    </Modal>
  );
}
