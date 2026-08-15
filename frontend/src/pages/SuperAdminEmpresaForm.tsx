import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../services/api';
import BrandMark from '../components/BrandMark';
import { ArrowLeft, Save, Upload, Trash2 } from 'lucide-react';
import { validarCPF } from '../utils/cpf';

const MAX_LOGO_SIZE_BYTES = 2 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];

const novaEmpresaSchema = z.object({
  nome: z.string().min(2, 'Nome deve ter ao menos 2 caracteres.'),
  slug: z.string().min(2, 'Slug deve ter ao menos 2 caracteres.').regex(/^[a-z0-9-]+$/, 'Slug: apenas letras minúsculas, números e hífen.'),
  adminNome: z.string().min(3, 'Nome do admin deve ter ao menos 3 caracteres.'),
  adminEmail: z.string().email('E-mail inválido.'),
  adminCpf: z.string().length(11, 'CPF deve ter 11 dígitos.').regex(/^\d+$/, 'Apenas dígitos.').refine(validarCPF, { message: 'CPF inválido. Verifique os dígitos verificadores.' }),
  adminSenha: z.string().min(8, 'Senha deve ter ao menos 8 caracteres.'),
  logoUrl: z.string().optional(),
  corPrimaria: z.string().optional(),
  cargaHorariaDiaria: z.number().min(120).max(600),
  tempoAlmocoMaximo: z.number().min(0).max(180),
});
type NovaEmpresaForm = z.infer<typeof novaEmpresaSchema>;

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function SuperAdminEmpresaForm() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState('');
  const [corPreview, setCorPreview] = useState('#1e4fd6');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<NovaEmpresaForm>({
    mode: 'onChange',
    resolver: zodResolver(novaEmpresaSchema),
    defaultValues: {
      nome: '',
      slug: '',
      adminNome: '',
      adminEmail: '',
      adminCpf: '',
      adminSenha: '',
      logoUrl: '',
      corPrimaria: '#1e4fd6',
      cargaHorariaDiaria: 480,
      tempoAlmocoMaximo: 60,
    },
  });

  const logoUrl = watch('logoUrl');
  const nomeWatch = watch('nome');
  const cargaWatch = watch('cargaHorariaDiaria');
  const almocoWatch = watch('tempoAlmocoMaximo');

  const handleNomeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setValue('nome', val);
    // Auto-slugify only if slug is empty or matches the previous auto-generated slug
    const currentSlug = watch('slug');
    const autoSlug = slugify(val);
    if (!currentSlug || currentSlug === slugify(val.replace(/.$/, '')) || currentSlug === '') {
      setValue('slug', autoSlug);
    }
  };

  const processFile = (file: File) => {
    setErro('');
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setErro('Formato de imagem não suportado. Use JPEG, PNG, GIF, WebP ou SVG.');
      return;
    }
    if (file.size > MAX_LOGO_SIZE_BYTES) {
      setErro(`Arquivo muito grande (${(file.size / 1024 / 1024).toFixed(1)}MB). Máximo: 2MB.`);
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setValue('logoUrl', dataUrl);
    };
    reader.onerror = () => { setErro('Erro ao ler o arquivo.'); };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const removerLogo = () => {
    setValue('logoUrl', '');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const formatMinutes = (mins: number): string => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h}h${m > 0 ? m.toString().padStart(2, '0') : '00'}`;
  };

  const onSubmit = async (data: NovaEmpresaForm) => {
    try {
      setErro('');
      setSaving(true);
      await api.post('/super/empresas', {
        nome: data.nome.trim(),
        slug: data.slug.trim(),
        admin: {
          nome: data.adminNome.trim(),
          email: data.adminEmail.trim(),
          cpf: data.adminCpf,
          senha: data.adminSenha,
        },
        logoUrl: (data.logoUrl || '').trim() || null,
        corPrimaria: data.corPrimaria || null,
        cargaHorariaDiaria: data.cargaHorariaDiaria,
        tempoAlmocoMaximo: data.tempoAlmocoMaximo,
      });
      navigate('/super');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { mensagem?: string } } })?.response?.data?.mensagem;
      setErro(msg || 'Erro ao criar empresa.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(30,79,214,0.16),transparent_28%),linear-gradient(180deg,#06101d_0%,#0a1427_100%)] text-white pb-12">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#101b33]/90 backdrop-blur border-b border-white/10 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/super')} className="text-primary hover:scale-110 transition-transform">
              <ArrowLeft size={22} />
            </button>
            <BrandMark variant="horizontal" tone="dark" className="h-5" />
          </div>
          <button
            onClick={handleSubmit(onSubmit)}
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

      <form onSubmit={handleSubmit(onSubmit)} className="max-w-2xl mx-auto p-4 pt-6 space-y-6">
        {erro && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs font-bold">
            {erro}
          </div>
        )}

        {/* Preview Card */}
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
                onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
              />
            ) : (
              <div
                className="h-10 w-10 rounded-lg flex items-center justify-center text-black font-black text-xs flex-shrink-0"
                style={{ backgroundColor: corPreview }}
              >
                {nomeWatch.split(' ').map(n => n[0]).slice(0, 2).join('') || '??'}
              </div>
            )}
            <div>
              <p className="font-black text-lg">{nomeWatch || 'Nome da Empresa'}</p>
              <p className="text-[10px] text-slate-500 uppercase tracking-wider">
                Admin · Super Admin
              </p>
            </div>
          </div>
        </div>

        {/* Dados da Empresa */}
        <div className="bg-[#161616] rounded-2xl border border-white/5 p-6 space-y-5">
          <h2 className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-slate-400">
            <Building2Icon /> Dados da Empresa
          </h2>

          <div>
            <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Nome</label>
            <input
              value={nomeWatch}
              onChange={handleNomeChange}
              placeholder="Ex: Escola Municipal Bela Vista"
              className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-700 outline-none transition-all"
              onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary-ring)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
            />
            {errors.nome && <p className="mt-1 text-xs text-red-400">{errors.nome.message}</p>}
          </div>

          <div>
            <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Slug</label>
            <input
              {...register('slug')}
              placeholder="escola-municipal-bela-vista"
              className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-700 outline-none transition-all font-mono"
              onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary-ring)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
            />
            {errors.slug && <p className="mt-1 text-xs text-red-400">{errors.slug.message}</p>}
          </div>
        </div>

        {/* Admin */}
        <div className="bg-[#161616] rounded-2xl border border-white/5 p-6 space-y-5">
          <h2 className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-slate-400">
            <ShieldIcon /> Administrador Inicial
          </h2>

          {[
            { id: 'adminNome' as const, label: 'Nome Completo', placeholder: 'João da Silva', type: 'text' },
            { id: 'adminEmail' as const, label: 'E-mail', placeholder: 'joao@escola.com.br', type: 'email' },
            { id: 'adminCpf' as const, label: 'CPF (só números)', placeholder: '00000000000', type: 'text' },
            { id: 'adminSenha' as const, label: 'Senha Inicial', placeholder: 'Mínimo 8 caracteres', type: 'password' },
          ].map(({ id, label, placeholder, type }) => (
            <div key={id}>
              <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">{label}</label>
              <input
                {...register(id)}
                type={type}
                placeholder={placeholder}
                {...(id === 'adminCpf' ? {
                  onInput: (e) => {
                    const val = (e.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 11);
                    (e.target as HTMLInputElement).value = val;
                  }
                } : {})}
                className="w-full px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-700 outline-none transition-all"
                onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary-ring)'; }}
                onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
              />
              {errors[id] && <p className="mt-1 text-xs text-red-400">{errors[id].message}</p>}
            </div>
          ))}
        </div>

        {/* Marca & Aparência */}
        <div className="bg-[#161616] rounded-2xl border border-white/5 p-6 space-y-5">
          <h2 className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-slate-400">
            <PaletteIcon /> Marca & Aparência
          </h2>

          {/* Logo */}
          <div>
            <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Logo da Empresa</label>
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
              <p className="font-bold text-xs">Clique ou arraste uma imagem</p>
              <p className="text-[9px] text-slate-700 mt-1">JPEG, PNG, GIF, WebP ou SVG · Máx 2MB</p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest flex-shrink-0">OU URL:</span>
              <input
                value={logoUrl || ''}
                onChange={e => setValue('logoUrl', e.target.value)}
                placeholder="https://exemplo.com/logo.png"
                className="flex-1 px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-700 outline-none transition-all"
                onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary-ring)'; }}
                onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
              />
            </div>

            {logoUrl && (
              <div className="mt-3 flex items-center gap-3 p-3 rounded-xl bg-[#0a0a0a] border border-white/5">
                <img
                  src={logoUrl}
                  alt="Logo preview"
                  className="h-10 w-auto max-w-[80px] rounded-lg object-contain bg-white/5"
                  onError={(e) => { (e.currentTarget as HTMLImageElement).style.opacity = '0.3'; }}
                />
                <span className="text-[10px] text-slate-500 flex-1 truncate">
                  {logoUrl.startsWith('data:') ? '📎 Imagem carregada' : '🔗 ' + logoUrl}
                </span>
                <button
                  type="button"
                  onClick={removerLogo}
                  className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            )}
          </div>

          {/* Cor Primária */}
          <div>
            <label className="block text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1.5">Cor Primária</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={corPreview}
                onChange={e => { setCorPreview(e.target.value); setValue('corPrimaria', e.target.value); }}
                className="h-10 w-16 rounded-xl border border-white/10 cursor-pointer bg-transparent"
              />
              <input
                value={corPreview}
                onChange={e => { setCorPreview(e.target.value); setValue('corPrimaria', e.target.value); }}
                placeholder="#1e4fd6"
                className="flex-1 px-4 py-3 bg-[#0a0a0a] border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-700 outline-none transition-all font-mono"
                onFocus={(e) => { e.target.style.borderColor = 'var(--color-primary-ring)'; }}
                onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; }}
              />
              <div className="size-10 rounded-xl border border-white/10 flex-shrink-0" style={{ backgroundColor: corPreview }} />
            </div>
          </div>
        </div>

        {/* Jornada & Horários */}
        <div className="bg-[#161616] rounded-2xl border border-white/5 p-6 space-y-5">
          <h2 className="flex items-center gap-2 text-sm font-black uppercase tracking-widest text-slate-400">
            <ClockIcon /> Jornada & Horários
          </h2>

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
                value={cargaWatch}
                onChange={e => setValue('cargaHorariaDiaria', Number(e.target.value))}
                className="flex-1 accent-primary"
              />
              <span className="text-sm font-black text-white min-w-[70px] text-right">
                {formatMinutes(cargaWatch)}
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
                value={almocoWatch}
                onChange={e => setValue('tempoAlmocoMaximo', Number(e.target.value))}
                className="flex-1 accent-primary"
              />
              <span className="text-sm font-black text-white min-w-[70px] text-right">
                {almocoWatch === 0 ? 'Sem pausa' : `${almocoWatch}min`}
              </span>
            </div>
            <div className="flex justify-between text-[9px] text-slate-600 mt-1">
              <span>0min</span>
              <span>3h</span>
            </div>
          </div>
        </div>

        {/* Cancel */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => navigate('/super')}
            className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-all"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}

/* Inline icons to avoid extra lucide imports for icon-only labels */
function Building2Icon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" /><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" /><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" /><path d="M10 6h4" /><path d="M10 10h4" /><path d="M10 14h4" /><path d="M10 18h4" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
    </svg>
  );
}

function PaletteIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="13.5" cy="6.5" r="0.5" fill="currentColor" /><circle cx="17.5" cy="10.5" r="0.5" fill="currentColor" /><circle cx="8.5" cy="7.5" r="0.5" fill="currentColor" /><circle cx="6.5" cy="12.5" r="0.5" fill="currentColor" /><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1.01-.23-.26-.38-.61-.38-1 0-.83.67-1.5 1.5-1.5H16c3.31 0 6-2.69 6-6 0-4.97-4.48-9-10-9Z" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
