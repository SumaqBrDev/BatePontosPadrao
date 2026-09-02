import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import AppShell from '../components/AppShell';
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

  return (
    <AppShell title="Diário do Professor" subtitle="Acompanhe o progresso das suas turmas">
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
          turmas.map(t => (
            <Card
              key={t.id}
              className="p-5 hover:shadow-sm hover:border-slate-300 transition-all cursor-pointer"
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
                <div className="flex items-center gap-4 min-w-0">
                  <div className="size-11 rounded-xl bg-primary/10 border border-primary/25 flex items-center justify-center text-primary flex-shrink-0">
                    <GraduationCap size={20} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-slate-900 truncate">{t.nome}</p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">
                      {t.curso?.nome || 'Curso'}
                      {t.diaSemana >= 0 && t.diaSemana <= 6 && ` · ${DIAS_SEMANA[t.diaSemana]}`}
                      {t.horarioInicio && ` · ${String(t.horarioInicio).slice(0, 5)}`}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-xs font-medium text-slate-500">
                      <span>{t.aulasConcluidas} de {t.totalAulas} aulas concluídas</span>
                      <StatusPill tone={pct(t) === 100 ? 'green' : 'primary'}>
                        {pct(t)}%
                      </StatusPill>
                    </div>
                  </div>
                </div>
                <ChevronRight size={16} className="text-slate-300 flex-shrink-0 mt-2" />
              </div>

              {/* Progress bar */}
              <div className="mt-4 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${pct(t)}%` }}
                />
              </div>
            </Card>
          ))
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
