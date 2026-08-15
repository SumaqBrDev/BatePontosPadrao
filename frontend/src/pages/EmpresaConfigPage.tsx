import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import BrandMark from '../components/BrandMark';
import { ArrowLeft, Save, Palette, Globe, Clock, Upload, Trash2 } from 'lucide-react';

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

export default function EmpresaConfigPage() {
  const navigate = useNavigate();
  const { usuario, loadEmpresaBranding } = useAuth();
  const [config, setConfig] = useState<EmpresaConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [erro, setErro] = useState('');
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
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(30,79,214,0.16),transparent_28%),linear-gradient(180deg,#06101d_0%,#0a1427_100%)] text-white pb-12">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#101b33]/90 backdrop-blur border-b border-white/10 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/admin')} className="text-primary hover:scale-110 transition-transform">
              <ArrowLeft size={22} />
            </button>
            <BrandMark variant="horizontal" tone="dark" className="h-5" />
          </div>
          <button
            onClick={salvar}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 text-black rounded-xl text-[10px] font-black uppercase tracking-widest hover:brightness-110 transition-all active:scale-95 disabled:opacity-60"
            style={{ backgroundColor: 'var(--color-primary)' }}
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
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            {/* Success/Error */}
            {success && (
              <div className="p-3 rounded-xl text-xs font-bold"
                style={{
                  backgroundColor: 'var(--color-primary-bg)',
                  borderColor: 'var(--color-primary-border)',
                  color: 'var(--color-primary)',
                  borderWidth: 1,
                }}>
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
                className="rounded-2xl border p-6 transition-all"
                style={{
                  backgroundColor: 'var(--color-primary-bg)',
                  borderColor: 'var(--color-primary-border)',
                }}
              >
                <p className="text-[9px] font-black uppercase tracking-widest mb-3" style={{ color: 'var(--color-primary)' }}>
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
                    <div className="h-10 w-10 rounded-lg flex items-center justify-center text-black font-black text-xs"
                      style={{ backgroundColor: 'var(--color-primary)' }}>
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

              {/* Company Name */}
              <div>
                <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
                  Nome da Empresa
                </label>
                <input
                  value={nome}
                  onChange={e => setNome(e.target.value)}
                  disabled={usuario?.tipo !== 'super_admin'}
                  placeholder="Nome da empresa"
                  className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-700 outline-none transition-all"
                  onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary-ring)'; }}
                  onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
                />
                {usuario?.tipo !== 'super_admin' && (
                  <p className="mt-1 text-[9px] text-slate-600">Apenas super administradores podem alterar o nome da empresa.</p>
                )}
              </div>

              {/* Logo Upload + URL */}
              <div>
                <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
                  Logo da Empresa
                </label>

                {/* File Upload / Dropzone */}
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full px-4 py-6 bg-[#0a0a0a] border-2 border-dashed border-white/10 rounded-xl text-sm text-slate-500 text-center cursor-pointer hover:border-primary transition-all mb-3"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={ACCEPTED_IMAGE_TYPES.join(',')}
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <Upload size={24} className="mx-auto mb-2 opacity-50" />
                  <p className="font-bold text-xs">Clique ou arraste uma imagem para enviar</p>
                  <p className="text-[9px] text-slate-700 mt-1">JPEG, PNG, GIF, WebP ou SVG · Máx 2MB</p>
                </div>

                {/* URL Input */}
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest flex-shrink-0">OU URL:</span>
                  <input
                    value={logoUrl}
                    onChange={e => setLogoUrl(e.target.value)}
                    placeholder="https://exemplo.com/logo.png"
                    className="flex-1 px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-700 outline-none transition-all"
                    onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary-ring)'; }}
                    onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
                  />
                </div>

                {/* Logo Preview + Remove */}
                {logoUrl && (
                  <div className="mt-3 flex items-center gap-3 p-3 rounded-xl bg-[#0a0a0a] border border-white/5">
                    <img
                      src={logoUrl}
                      alt="Logo preview"
                      className="h-10 w-auto max-w-[80px] rounded-lg object-contain bg-white/5"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.opacity = '0.3';
                      }}
                    />
                    <span className="text-[10px] text-slate-500 flex-1 truncate">
                      {logoUrl.startsWith('data:') ? '📎 Imagem carregada' : '🔗 ' + logoUrl}
                    </span>
                    <button
                      onClick={removerLogo}
                      className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                      title="Remover logo"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                )}
              </div>

              {/* Primary Color */}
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
                    placeholder="#1e4fd6"
                    className="flex-1 px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-700 outline-none transition-all font-mono"
                    onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary-ring)'; }}
                    onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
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
                    className="flex-1 accent-primary"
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
                    className="flex-1 accent-primary"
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
                  <span className="font-mono text-primary">{config?.slug}</span>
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
