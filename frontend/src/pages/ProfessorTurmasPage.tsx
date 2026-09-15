import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import AppShell from '../components/AppShell';
import { PageHeader } from '../components/ui';
import { Card, Spinner, btnOutline, StatusPill } from '../components/ui';
import { BookOpen, ChevronRight, GraduationCap } from 'lucide-react';

// WU6 — Diário do Professor (WU4 backend): GET /professor/turmas
// retorna as turmas ABERTAS do professor (escopo empresa/professor via JWT)
// com {totalAulas, aulasConcluidas, curso: {id, nome}}.
interface TurmaDiario {
  id: number;
  nome: string;
  cursoId: number;
  professorId: string;
  diaSemana: number;
  horarioInicio: string;
  horarioFim: string | null;
  status: string;
  tipo: string;
  ativo: boolean;
  totalAulas: number;
  aulasConcluidas: number;
  curso: { id: number; nome: string } | null;
}

const DIAS_SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

export default function ProfessorTurmasPage() {
  const navigate = useNavigate();
  const [turmas, setTurmas] = useState<TurmaDiario[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');

  const carregar = useCallback(async () => {
    setLoading(true);
    setErro('');
    try {
      const { data } = await api.get('/professor/turmas');
      setTurmas(data.dados);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem;
      setErro(msg || 'Erro ao carregar o diário de turmas.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  const pct = (t: TurmaDiario) =>
    t.totalAulas === 0 ? 0 : Math.round((t.aulasConcluidas / t.totalAulas) * 100);

  const turmasPorDia = DIAS_SEMANA.map((nome, dia) => ({
    nome,
    dia,
    turmas: turmas
      .filter(turma => turma.diaSemana === dia)
      .sort((a, b) => a.horarioInicio.localeCompare(b.horarioInicio)),
  })).filter(grupo => grupo.turmas.length > 0);

  return (
    <AppShell title="Diário do Professor" subtitle="Acompanhe o progresso das suas turmas">
      <PageHeader title="Diário do Professor" description="Acompanhe o progresso das suas turmas." />
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-slate-500">
            {turmas.length} turma{turmas.length !== 1 ? 's' : ''} aberta{turmas.length !== 1 ? 's' : ''}
          </p>
          <button onClick={() => navigate('/espelho')} className={btnOutline}>
            Ver Espelho de Ponto
          </button>
        </div>

        {erro && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">{erro}</div>
        )}

        {loading ? (
          <div className="flex justify-center py-20"><Spinner /></div>
        ) : turmas.length === 0 ? (
          <Card className="text-center py-20">
            <BookOpen size={40} className="mx-auto mb-4 text-slate-300" />
            <p className="text-slate-500 font-semibold text-sm">Nenhuma turma aberta</p>
            <p className="text-xs text-slate-400 mt-1">Quando uma turma for atribuída a você, ela aparecerá aqui.</p>
          </Card>
        ) : (
          <div className="space-y-6">
            {turmasPorDia.map(grupo => (
              <section key={grupo.dia} aria-labelledby={`dia-prof-${grupo.dia}`}>
                <div className="mb-3 flex items-center gap-3">
                  <span className="inline-flex size-7 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <GraduationCap size={14} />
                  </span>
                  <h2 id={`dia-prof-${grupo.dia}`} className="text-xs font-bold uppercase tracking-widest text-primary">
                    {grupo.nome}
                    <span className="ml-2 font-normal normal-case tracking-normal text-slate-400">
                      {grupo.turmas.length} turma{grupo.turmas.length !== 1 ? 's' : ''}
                    </span>
                  </h2>
                  <div className="h-px flex-1 bg-primary/15" />
                </div>

                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                  {grupo.turmas.map(t => (
                    <Card
                      key={t.id}
                      className="cursor-pointer border-primary/20 p-5 transition-all hover:border-primary/30 hover:shadow-sm"
                      onClick={() => navigate(`/professor/turmas/${t.id}`)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          navigate(`/professor/turmas/${t.id}`);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-label={`Abrir turma ${t.nome}`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex size-10 flex-shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
                            <GraduationCap size={18} />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900">{t.nome}</p>
                            <p className="mt-0.5 truncate text-xs text-slate-500">
                              {t.curso?.nome || 'Curso'}
                              {t.horarioInicio && ` · ${String(t.horarioInicio).slice(0, 5)}`}
                              {t.horarioFim && `-${String(t.horarioFim).slice(0, 5)}`}
                            </p>
                            <div className="mt-2 flex items-center gap-3 text-xs font-medium text-slate-500">
                              <span>{t.aulasConcluidas} de {t.totalAulas} aulas concluídas</span>
                              <StatusPill tone={pct(t) === 100 ? 'green' : 'primary'}>
                                {pct(t)}%
                              </StatusPill>
                            </div>
                          </div>
                        </div>
                        <ChevronRight size={16} className="mt-1 flex-shrink-0 text-slate-300" />
                      </div>

                      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-primary transition-all"
                          style={{ width: `${pct(t)}%` }}
                        />
                      </div>
                    </Card>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {!loading && turmas.length > 0 && (
          <p className="text-center text-xs text-slate-400 font-medium">
            Clique em uma turma para registrar o progresso das aulas
          </p>
        )}
      </div>
    </AppShell>
  );
}
