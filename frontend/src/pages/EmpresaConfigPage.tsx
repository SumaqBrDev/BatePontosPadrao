import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import AppShell from '../components/AppShell';
import { Card, inputCls, labelCls, btnPrimary, Spinner } from '../components/ui';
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
  fusoHorario: string;
}

const MAX_LOGO_SIZE_BYTES = 2 * 1024 * 1024; // 2MB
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
      setErro(`Arquivo muito grande (${(file.size / 1024 / 1024).toFixed(1)}MB). Máximo permitido: 2MB.`);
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
      <div className="space-y-6">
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
              <div className="p-3 rounded-lg text-xs font-medium bg-emerald-50 border border-emerald-200 text-emerald-700">
                Configurações salvas com sucesso!
              </div>
            )}
            {erro && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium">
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
                    <label className={labelCls}>Nome da Empresa</label>
                    <input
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
                    <label className={labelCls}>Logo da Empresa</label>
                    <div
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full px-4 py-6 bg-slate-50 border-2 border-dashed border-slate-300 rounded-lg text-sm text-slate-500 text-center cursor-pointer hover:border-primary transition-colors mb-3"
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept={ACCEPTED_IMAGE_TYPES.join(',')}
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      <Upload size={24} className="mx-auto mb-2 opacity-50" />
                      <p className="font-medium text-xs">Clique ou arraste uma imagem para enviar</p>
                      <p className="text-xs text-slate-400 mt-1">JPEG, PNG, GIF, WebP ou SVG · Máx 2MB</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-500 flex-shrink-0">OU URL:</span>
                      <input
                        value={logoUrl}
                        onChange={e => setLogoUrl(e.target.value)}
                        placeholder="https://exemplo.com/logo.png"
                        className={inputCls}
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
                          onClick={removerLogo}
                          className="p-2 rounded-lg text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors"
                          title="Remover logo"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className={labelCls}>Cor Primária</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={corPrimaria}
                        onChange={e => setCorPrimaria(e.target.value)}
                        className="h-10 w-16 rounded-lg border border-slate-300 cursor-pointer bg-white"
                      />
                      <input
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
                  <label className={labelCls}>Carga Horária Diária (minutos)</label>
                  <div className="flex items-center gap-3">
                    <input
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

                <div>
                  <label className={labelCls}>Tempo Máximo de Almoço (minutos)</label>
                  <div className="flex items-center gap-3">
                    <input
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

            <div className="flex justify-end">
              <button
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
