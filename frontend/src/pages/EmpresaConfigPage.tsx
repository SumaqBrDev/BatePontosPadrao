import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../contexts/useAuth';
import api from '../services/api';
import AppShell from '../components/AppShell';
import { PageHeader } from '../components/ui';
import { BackButton, Card, inputCls, labelCls, btnPrimary, btnOutline, Spinner } from '../components/ui';
import { Save, Palette, Clock, Globe, Upload, Trash2 } from 'lucide-react';

interface EmpresaConfig {
  id: string;
  nome: string;
  slug: string;
  logoUrl: string | null;
  corPrimaria: string | null;
  ativo: boolean;
  cargaHorariaDiaria: number;
  tempoAlmocoMaximo: number;
  sabadoSimplificado: boolean;
  toleranciaMinutos: number;
  fusoHorario: string;
}

const MAX_LOGO_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];

type TabId = 'branding' | 'jornada' | 'info';

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'branding', label: 'Branding & Appearance', icon: <Palette size={15} /> },
  { id: 'jornada', label: 'Work Hours & Shifts', icon: <Clock size={15} /> },
  { id: 'info', label: 'General Info', icon: <Globe size={15} /> },
];

export default function EmpresaConfigPage() {
  const { usuario, loadEmpresaBranding } = useAuth();
  const [config, setConfig] = useState<EmpresaConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [erro, setErro] = useState('');
  const [tab, setTab] = useState<TabId>('branding');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form fields
  const [nome, setNome] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [corPrimaria, setCorPrimaria] = useState('#1e4fd6');
  const [cargaHoraria, setCargaHoraria] = useState(480);
  const [tempoAlmoco, setTempoAlmoco] = useState(60);
  const [sabadoSimplificado, setSabadoSimplificado] = useState(true);
  const [toleranciaMinutos, setToleranciaMinutos] = useState(10);

  const carregar = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/empresa');
      const c = data.dados as EmpresaConfig;
      setConfig(c);
      setNome(c.nome);
      setLogoUrl(c.logoUrl || '');
      setCorPrimaria(c.corPrimaria || '#1e4fd6');
      setCargaHoraria(c.cargaHorariaDiaria);
      setTempoAlmoco(c.tempoAlmocoMaximo);
      setSabadoSimplificado(c.sabadoSimplificado ?? true);
      setToleranciaMinutos(c.toleranciaMinutos ?? 10);
    } catch {
      setErro('Erro ao carregar configurações da empresa.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  const processFile = (file: File) => {
    setErro('');

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setErro('Formato de imagem não suportado. Use JPEG, PNG, GIF, WebP ou SVG.');
      return;
    }

    if (file.size > MAX_LOGO_SIZE_BYTES) {
      setErro(`Arquivo muito grande (${(file.size / 1024 / 1024).toFixed(1)}MB). Máximo permitido: 5MB.`);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setLogoUrl(dataUrl);
    };
    reader.onerror = () => {
      setErro('Erro ao ler o arquivo. Tente novamente.');
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    // Reset input so the same file can be re-selected
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const removerLogo = () => {
    setLogoUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCancel = () => {
    if (!config) return;
    setNome(config.nome);
    setLogoUrl(config.logoUrl || '');
    setCorPrimaria(config.corPrimaria || '#1e4fd6');
    setCargaHoraria(config.cargaHorariaDiaria);
    setTempoAlmoco(config.tempoAlmocoMaximo);
    setSabadoSimplificado(config.sabadoSimplificado ?? true);
    setToleranciaMinutos(config.toleranciaMinutos ?? 10);
    setErro('');
    setSuccess(false);
  };

  const salvar = async () => {
    try {
      setErro('');
      setSuccess(false);
      setSaving(true);
      const payload: Record<string, unknown> = {
        logoUrl: logoUrl.trim() || null,
        corPrimaria,
        cargaHorariaDiaria: cargaHoraria,
        tempoAlmocoMaximo: tempoAlmoco,
        sabadoSimplificado,
        toleranciaMinutos,
      };
      // Apenas super_admin pode enviar nome
      if (usuario?.tipo === 'super_admin') {
        payload.nome = nome.trim();
      }
      await api.patch('/admin/empresa', payload);
      setSuccess(true);
      await loadEmpresaBranding();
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
    <AppShell
      title="Configurações da Empresa"
      subtitle={config?.nome || 'Marca, horários e informações'}
    >
      <PageHeader title="Configurações da Empresa" description="Marca, horários e informações." />
      <div className="space-y-6 pb-24">
        <BackButton to="/admin" label="Voltar ao Dashboard" />

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-0">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-t-lg text-sm font-medium transition-colors border-b-2 -mb-px ${
                tab === t.id
                  ? 'text-primary border-primary bg-primary/5'
                  : 'text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><Spinner /></div>
        ) : (
          <>
            {/* Success/Error */}
            {success && (
              <div className="p-3 rounded-lg text-xs font-medium bg-emerald-50 border border-emerald-200 text-emerald-700" role="status" aria-live="polite" aria-atomic="true">
                Configurações salvas com sucesso!
              </div>
            )}
            {erro && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium" role="alert" aria-live="assertive" aria-atomic="true">
                {erro}
              </div>
            )}

            {tab === 'branding' && (
              <>
                {/* Live Preview Card */}
                {config && (
                  <Card className="p-6 border-l-4 border-l-primary hover:-translate-y-0.5 hover:shadow-md transition-all">
                    <p className="text-xs font-semibold mb-3" style={{ color: 'var(--color-primary)' }}>
                      Pré-visualização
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
                        <div className="h-10 w-10 rounded-lg flex items-center justify-center text-white font-semibold text-xs"
                          style={{ backgroundColor: 'var(--color-primary)' }}>
                          {nome.split(' ').map(n => n[0]).slice(0, 2).join('')}
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-slate-900 text-base">{nome}</p>
                        <p className="text-xs text-slate-500">
                          {usuario?.nome} · Admin
                        </p>
                      </div>
                    </div>
                  </Card>
                )}

                {/* Branding Section */}
                <Card className="p-6 space-y-5 border-l-4 border-l-primary hover:-translate-y-0.5 hover:shadow-md transition-all">
                  <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <Palette size={16} className="text-primary" />
                    Marca & Aparência
                  </h2>

                  <div>
                    <label htmlFor="empresa-nome" className={labelCls}>Nome da Empresa</label>
                    <input
                      id="empresa-nome"
                      value={nome}
                      onChange={e => setNome(e.target.value)}
                      disabled={usuario?.tipo !== 'super_admin'}
                      placeholder="Nome da empresa"
                      className={`${inputCls} disabled:bg-slate-50 disabled:text-slate-400`}
                    />
                    {usuario?.tipo !== 'super_admin' && (
                      <p className="mt-1 text-xs text-slate-400">Apenas super administradores podem alterar o nome da empresa.</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="empresa-logo-upload" className={labelCls}>Logo da Empresa</label>
                    <input
                      id="empresa-logo-upload"
                      ref={fileInputRef}
                      type="file"
                      accept={ACCEPTED_IMAGE_TYPES.join(',')}
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full px-4 py-6 bg-slate-50 border-2 border-dashed border-slate-300 rounded-lg text-sm text-slate-500 text-center cursor-pointer hover:border-primary transition-colors mb-3"
                      aria-describedby="empresa-logo-upload-hint"
                    >
                      <Upload size={24} className="mx-auto mb-2 opacity-50" />
                      <p className="font-medium text-xs">Clique ou arraste uma imagem para enviar</p>
                      <p id="empresa-logo-upload-hint" className="text-xs text-slate-400 mt-1">JPEG, PNG, GIF, WebP ou SVG · Máx 5MB</p>
                    </button>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-500 flex-shrink-0">OU URL:</span>
                      <input
                        id="empresa-logo-url"
                        value={logoUrl}
                        onChange={e => setLogoUrl(e.target.value)}
                        placeholder="https://exemplo.com/logo.png"
                        className={inputCls}
                        aria-label="URL da logo da empresa"
                      />
                    </div>

                    {logoUrl && (
                      <div className="mt-3 flex items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
                        <img
                          src={logoUrl}
                          alt="Logo preview"
                          className="h-10 w-auto max-w-[80px] rounded-lg object-contain bg-white"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).style.opacity = '0.3';
                          }}
                        />
                        <span className="text-xs text-slate-500 flex-1 truncate">
                          {logoUrl.startsWith('data:') ? 'Imagem carregada' : logoUrl}
                        </span>
                        <button
                          type="button"
                          onClick={removerLogo}
                          className="p-2 rounded-lg text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors"
                          title="Remover logo"
                          aria-label="Remover logo"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    )}
                  </div>

                  <div>
                    <label htmlFor="empresa-cor-primaria" className={labelCls}>Cor Primária</label>
                    <div className="flex items-center gap-3">
                      <input
                        id="empresa-cor-picker"
                        type="color"
                        value={corPrimaria}
                        onChange={e => setCorPrimaria(e.target.value)}
                        className="h-10 w-16 rounded-lg border border-slate-300 cursor-pointer bg-white"
                      />
                      <input
                        id="empresa-cor-primaria"
                        value={corPrimaria}
                        onChange={e => setCorPrimaria(e.target.value)}
                        placeholder="#1e4fd6"
                        className={`${inputCls} flex-1 font-mono`}
                      />
                      <div
                        className="size-10 rounded-lg border border-slate-200 flex-shrink-0"
                        style={{ backgroundColor: corPrimaria }}
                      />
                    </div>
                  </div>
                </Card>
              </>
            )}

            {tab === 'jornada' && (
              <Card className="p-6 space-y-5 border-l-4 border-l-emerald-500 hover:-translate-y-0.5 hover:shadow-md transition-all">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <Clock size={16} className="text-primary" />
                  Jornada & Horários
                </h2>

                <div>
                  <label htmlFor="empresa-carga-horaria" className={labelCls}>Carga Horária Diária (minutos)</label>
                  <div className="flex items-center gap-3">
                    <input
                      id="empresa-carga-horaria"
                      type="range"
                      min={120}
                      max={600}
                      step={30}
                      value={cargaHoraria}
                      onChange={e => setCargaHoraria(Number(e.target.value))}
                      className="flex-1 accent-primary"
                    />
                    <span className="text-sm font-semibold text-slate-900 min-w-[70px] text-right">
                      {formatMinutes(cargaHoraria)}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-400 mt-1">
                    <span>2h</span>
                    <span>10h</span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 py-4 border-y border-slate-100">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Sábado simplificado</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {sabadoSimplificado
                        ? 'Sábado aceita apenas Entrada e Saída (2 batidas).'
                        : 'Sábado funciona como dia normal: Entrada, Saída Almoço, Retorno e Saída (4 batidas).'}
                    </p>
                    <p className="text-xs text-amber-600 mt-1 font-medium">
                      Alterar este valor afeta como os pontos de sábado serão calculados.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={sabadoSimplificado}
                    aria-label="Sábado simplificado"
                    onClick={() => setSabadoSimplificado(value => !value)}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                      sabadoSimplificado ? 'bg-primary' : 'bg-slate-200'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                      sabadoSimplificado ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>

                <div>
                  <label htmlFor="empresa-tempo-almoco" className={labelCls}>Tempo Máximo de Almoço (minutos)</label>
                  <div className="flex items-center gap-3">
                    <input
                      id="empresa-tempo-almoco"
                      type="range"
                      min={0}
                      max={180}
                      step={15}
                      value={tempoAlmoco}
                      onChange={e => setTempoAlmoco(Number(e.target.value))}
                      className="flex-1 accent-primary"
                    />
                    <span className="text-sm font-semibold text-slate-900 min-w-[70px] text-right">
                      {tempoAlmoco === 0 ? 'Sem pausa' : `${tempoAlmoco}min`}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-400 mt-1">
                    <span>0min</span>
                    <span>3h</span>
                  </div>
                </div>

                <div>
                  <label htmlFor="empresa-tolerancia-minutos" className={labelCls}>Tolerância de Jornada (minutos)</label>
                  <div className="flex items-center gap-3">
                    <input
                      id="empresa-tolerancia-minutos"
                      type="number"
                      min={0}
                      max={60}
                      step={1}
                      value={toleranciaMinutos}
                      onChange={e => setToleranciaMinutos(Math.min(60, Math.max(0, Number(e.target.value) || 0)))}
                      className={inputCls}
                    />
                    <span className="text-sm font-semibold text-slate-900 min-w-[70px] text-right">
                      {toleranciaMinutos}min
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Margem para considerar um dia completo mesmo quando faltam poucos minutos. Padrão: 10 min.
                  </p>
                </div>
              </Card>
            )}

            {tab === 'info' && (
              <Card className="p-6 border-l-4 border-l-violet-500 hover:-translate-y-0.5 hover:shadow-md transition-all">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-4">
                  <Globe size={16} className="text-primary" />
                  Informações
                </h2>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Slug</span>
                    <span className="font-mono text-primary">{config?.slug}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Fuso Horário</span>
                    <span className="text-slate-900">{config?.fusoHorario || 'America/Sao_Paulo'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">ID</span>
                    <span className="font-mono text-xs text-slate-400">{config?.id}</span>
                  </div>
                </div>
              </Card>
            )}

            <div className="sticky bottom-0 z-20 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-white/95 backdrop-blur border-t border-slate-200 flex items-center justify-end gap-3 shadow-[0_-2px_8px_rgba(15,23,42,0.06)]">
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className={btnOutline}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={salvar}
                disabled={saving}
                className={btnPrimary}
              >
                {saving ? <Spinner className="size-4" /> : <><Save size={15} /> Salvar</>}
              </button>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
