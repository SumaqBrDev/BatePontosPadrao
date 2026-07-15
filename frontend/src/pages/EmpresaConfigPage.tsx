import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { ArrowLeft, Save, Palette, Globe, Clock, Coffee } from 'lucide-react';

interface EmpresaConfig {
  id: string;
  nome: string;
  slug: string;
  logoUrl: string | null;
  corPrimaria: string | null;
  ativo: boolean;
  cargaHorariaDiaria: number;
  tempoAlmocoMaximo: number;
  fusoHorario: string;
}

export default function EmpresaConfigPage() {
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const [config, setConfig] = useState<EmpresaConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [erro, setErro] = useState('');

  // Form fields
  const [nome, setNome] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [corPrimaria, setCorPrimaria] = useState('#a6d63d');
  const [cargaHoraria, setCargaHoraria] = useState(480);
  const [tempoAlmoco, setTempoAlmoco] = useState(60);

  const carregar = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/empresa');
      const c = data.dados as EmpresaConfig;
      setConfig(c);
      setNome(c.nome);
      setLogoUrl(c.logoUrl || '');
      setCorPrimaria(c.corPrimaria || '#a6d63d');
      setCargaHoraria(c.cargaHorariaDiaria);
      setTempoAlmoco(c.tempoAlmocoMaximo);
    } catch {
      setErro('Erro ao carregar configurações da empresa.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  const salvar = async () => {
    try {
      setErro('');
      setSuccess(false);
      setSaving(true);
      await api.patch('/admin/empresa', {
        nome: nome.trim(),
        logoUrl: logoUrl.trim() || null,
        corPrimaria,
        cargaHorariaDiaria: cargaHoraria,
        tempoAlmocoMaximo: tempoAlmoco,
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem;
      setErro(msg || 'Erro ao salvar configurações.');
    } finally {
      setSaving(false);
    }
  };

  const formatMinutes = (mins: number): string => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h}h${m > 0 ? m.toString().padStart(2, '0') : '00'}`;
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white pb-12">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#161616]/95 backdrop-blur border-b border-white/5 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/admin')} className="text-[#a6d63d] hover:scale-110 transition-transform">
              <ArrowLeft size={22} />
            </button>
            <h1 className="font-black text-base uppercase tracking-widest">Config. da Empresa</h1>
          </div>
          <button
            onClick={salvar}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 bg-[#a6d63d] text-black rounded-xl text-[10px] font-black uppercase tracking-widest hover:brightness-110 transition-all active:scale-95 disabled:opacity-60"
          >
            {saving ? (
              <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : (
              <><Save size={14} /> Salvar</>
            )}
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-4 pt-6 space-y-6">
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-2 border-[#a6d63d] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* Success/Error */}
            {success && (
              <div className="p-3 bg-[#a6d63d]/10 border border-[#a6d63d]/20 rounded-xl text-[#a6d63d] text-xs font-bold">
                ✅ Configurações salvas com sucesso!
              </div>
            )}
            {erro && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-bold">
                {erro}
              </div>
            )}

            {/* Live Preview Card */}
            {config && (
              <div
                className="rounded-2xl border border-white/10 p-6 transition-all"
                style={{
                  backgroundColor: corPrimaria + '15',
                  borderColor: corPrimaria + '30',
                }}
              >
                <p className="text-[9px] font-black uppercase tracking-widest mb-3" style={{ color: corPrimaria }}>
                  🎨 Pré-visualização
                </p>
                <div className="flex items-center gap-4">
                  {logoUrl ? (
                    <img
                      src={logoUrl}
                      alt="Logo"
                      className="h-10 rounded-lg object-contain"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="h-10 w-10 rounded-lg flex items-center justify-center text-black font-black text-xs" style={{ backgroundColor: corPrimaria }}>
                      {nome.split(' ').map(n => n[0]).slice(0, 2).join('')}
                    </div>
                  )}
                  <div>
                    <p className="font-black text-lg">{nome}</p>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider">
                      {usuario?.nome} · Admin
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Branding Section */}
            <div className="bg-[#161616] rounded-2xl border border-white/5 p-6 space-y-5">
              <div className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-slate-400">
                <Palette size={16} />
                Marca & Aparência
              </div>

              <div>
                <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
                  Nome da Empresa
                </label>
                <input
                  value={nome}
                  onChange={e => setNome(e.target.value)}
                  placeholder="Nome da empresa"
                  className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-700 focus:border-[#a6d63d]/50 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
                  URL da Logo
                </label>
                <input
                  value={logoUrl}
                  onChange={e => setLogoUrl(e.target.value)}
                  placeholder="https://exemplo.com/logo.png"
                  className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-700 focus:border-[#a6d63d]/50 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
                  Cor Primária
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={corPrimaria}
                    onChange={e => setCorPrimaria(e.target.value)}
                    className="h-10 w-16 rounded-xl border border-white/10 cursor-pointer bg-transparent"
                  />
                  <input
                    value={corPrimaria}
                    onChange={e => setCorPrimaria(e.target.value)}
                    placeholder="#a6d63d"
                    className="flex-1 px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-700 focus:border-[#a6d63d]/50 outline-none transition-all font-mono"
                  />
                  <div
                    className="size-10 rounded-xl border border-white/10 flex-shrink-0"
                    style={{ backgroundColor: corPrimaria }}
                  />
                </div>
              </div>
            </div>

            {/* Config Section */}
            <div className="bg-[#161616] rounded-2xl border border-white/5 p-6 space-y-5">
              <div className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-slate-400">
                <Clock size={16} />
                Jornada & Horários
              </div>

              <div>
                <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
                  Carga Horária Diária (minutos)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={120}
                    max={600}
                    step={30}
                    value={cargaHoraria}
                    onChange={e => setCargaHoraria(Number(e.target.value))}
                    className="flex-1 accent-[#a6d63d]"
                  />
                  <span className="text-sm font-black text-white min-w-[70px] text-right">
                    {formatMinutes(cargaHoraria)}
                  </span>
                </div>
                <div className="flex justify-between text-[9px] text-slate-600 mt-1">
                  <span>2h</span>
                  <span>10h</span>
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
                  Tempo Máximo de Almoço (minutos)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={0}
                    max={180}
                    step={15}
                    value={tempoAlmoco}
                    onChange={e => setTempoAlmoco(Number(e.target.value))}
                    className="flex-1 accent-[#a6d63d]"
                  />
                  <span className="text-sm font-black text-white min-w-[70px] text-right">
                    {tempoAlmoco === 0 ? 'Sem pausa' : `${tempoAlmoco}min`}
                  </span>
                </div>
                <div className="flex justify-between text-[9px] text-slate-600 mt-1">
                  <span>0min</span>
                  <span>3h</span>
                </div>
              </div>
            </div>

            {/* Info */}
            <div className="bg-[#161616] rounded-2xl border border-white/5 p-6">
              <div className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-slate-400 mb-4">
                <Globe size={16} />
                Informações
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Slug</span>
                  <span className="font-mono text-[#a6d63d]">{config?.slug}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Fuso Horário</span>
                  <span>{config?.fusoHorario || 'America/Sao_Paulo'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">ID</span>
                  <span className="font-mono text-[10px] text-slate-600">{config?.id}</span>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
