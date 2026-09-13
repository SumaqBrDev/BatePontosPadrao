import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../services/api';
import AppShell from '../components/AppShell';
import { BackButton, Card, inputCls, labelCls, btnPrimary, btnGhost } from '../components/ui';
import { Save, Upload, Trash2, Building2, ShieldCheck, Palette, Clock } from 'lucide-react';
import { validarCPF } from '../utils/cpf';

const MAX_LOGO_SIZE_BYTES = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];

const novaEmpresaSchema = z.object({
  nome: z.string().min(2, 'Nome deve ter ao menos 2 caracteres.'),
  slug: z.string().min(2, 'Slug deve ter ao menos 2 caracteres.').regex(/^[a-z0-9-]+$/, 'Slug: apenas letras minúsculas, números e hífen.'),
  adminNome: z.string().min(3, 'Nome do admin deve ter ao menos 3 caracteres.'),
  adminEmail: z.string().email('E-mail inválido.'),
  adminCpf: z.string().length(11, 'CPF deve ter 11 dígitos.').regex(/^\d+$/, 'Apenas dígitos.').refine(validarCPF, { message: 'CPF inválido. Verifique os dígitos verificadores.' }),
  adminSenha: z.string().min(8, 'Senha deve ter ao menos 8 caracteres.'),
  billingMode: z.enum(['stripe', 'free_forever']),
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
      billingMode: 'stripe',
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
      setErro(`Arquivo muito grande (${(file.size / 1024 / 1024).toFixed(1)}MB). Máximo: 5MB.`);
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
        billingMode: data.billingMode,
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

  const sectionHeader = 'text-sm font-semibold text-slate-900 flex items-center gap-2';

  return (
    <AppShell title="Nova Empresa" subtitle="Cadastro de empresa e administrador inicial">
      <form onSubmit={handleSubmit(onSubmit)} className="max-w-2xl space-y-6">
        <BackButton to="/super" label="Voltar às Empresas" />

        {/* Action row */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('/super')}
            className={btnGhost}
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className={btnPrimary}
          >
            {saving ? (
              <span className="size-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : (
              <><Save size={14} /> Salvar</>
            )}
          </button>
        </div>

        {erro && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-xs font-medium" role="alert" aria-live="assertive" aria-atomic="true">{erro}</div>
        )}

        {/* Preview Card */}
        <div className="rounded-xl border border-slate-200 p-6 bg-gradient-to-br from-primary/5 to-transparent">
          <p className="text-[11px] font-semibold uppercase tracking-wider mb-3 text-primary">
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
                className="h-10 w-10 rounded-lg flex items-center justify-center text-white font-bold text-xs flex-shrink-0"
                style={{ backgroundColor: corPreview }}
              >
                {nomeWatch.split(' ').map(n => n[0]).slice(0, 2).join('') || '??'}
              </div>
            )}
            <div>
              <p className="font-semibold text-lg text-slate-900">{nomeWatch || 'Nome da Empresa'}</p>
              <p className="text-xs text-slate-500">
                Admin · Super Admin
              </p>
            </div>
          </div>
        </div>

        {/* Dados da Empresa */}
        <Card className="p-6 space-y-5">
          <h2 className={`${sectionHeader} text-slate-700`}>
            <Building2 size={16} className="text-primary" /> Dados da Empresa
          </h2>

          <div>
            <label htmlFor="super-empresa-nome" className={labelCls}>Nome</label>
            <input
              id="super-empresa-nome"
              value={nomeWatch}
              onChange={handleNomeChange}
              placeholder="Ex: Escola Municipal Bela Vista"
              className={inputCls}
            />
            {errors.nome && <p className="mt-1 text-xs text-red-600">{errors.nome.message}</p>}
          </div>

          <div>
            <label htmlFor="super-empresa-slug" className={labelCls}>Slug</label>
            <input
              id="super-empresa-slug"
              {...register('slug')}
              placeholder="escola-municipal-bela-vista"
              className={`${inputCls} font-mono`}
            />
            {errors.slug && <p className="mt-1 text-xs text-red-600">{errors.slug.message}</p>}
          </div>
        </Card>

        {/* Faturamento */}
        <Card className="p-6 space-y-5">
          <h2 className={`${sectionHeader} text-slate-700`}>
            <Building2 size={16} className="text-primary" /> Faturamento
          </h2>

          <div>
            <label htmlFor="super-empresa-billing-mode" className={labelCls}>Modo de faturamento</label>
            <select id="super-empresa-billing-mode" {...register('billingMode')} className={inputCls}>
              <option value="stripe">Stripe (pago)</option>
              <option value="free_forever">Gratuito permanente</option>
            </select>
            <p className="mt-2 text-xs text-slate-500">
              Empresas gratuitas permanentes ignoram o bloqueio de assinatura até o superadmin migrar para Stripe.
            </p>
          </div>
        </Card>

        {/* Admin */}
        <Card className="p-6 space-y-5">
          <h2 className={`${sectionHeader} text-slate-700`}>
            <ShieldCheck size={16} className="text-primary" /> Administrador Inicial
          </h2>

          {[
            { id: 'adminNome' as const, label: 'Nome Completo', placeholder: 'João da Silva', type: 'text' },
            { id: 'adminEmail' as const, label: 'E-mail', placeholder: 'joao@escola.com.br', type: 'email' },
            { id: 'adminCpf' as const, label: 'CPF (só números)', placeholder: '00000000000', type: 'text' },
            { id: 'adminSenha' as const, label: 'Senha Inicial', placeholder: 'Mínimo 8 caracteres', type: 'password' },
          ].map(({ id, label, placeholder, type }) => (
            <div key={id}>
              <label htmlFor={id} className={labelCls}>{label}</label>
              <input
                id={id}
                {...register(id)}
                type={type}
                placeholder={placeholder}
                {...(id === 'adminCpf' ? {
                  onInput: (e) => {
                    const val = (e.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 11);
                    (e.target as HTMLInputElement).value = val;
                  }
                } : {})}
                className={inputCls}
              />
              {errors[id] && <p className="mt-1 text-xs text-red-600">{errors[id].message}</p>}
            </div>
          ))}
        </Card>

        {/* Marca & Aparência */}
        <Card className="p-6 space-y-5">
          <h2 className={`${sectionHeader} text-slate-700`}>
            <Palette size={16} className="text-primary" /> Marca & Aparência
          </h2>

          {/* Logo */}
          <div>
            <label htmlFor="super-empresa-logo-upload" className={labelCls}>Logo da Empresa</label>
            <input
              id="super-empresa-logo-upload"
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
              className="w-full px-4 py-6 bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl text-sm text-slate-500 text-center cursor-pointer hover:border-primary transition-all mb-3"
              aria-describedby="super-empresa-logo-upload-hint"
            >
              <Upload size={24} className="mx-auto mb-2 opacity-40" />
              <p className="font-semibold text-xs text-slate-600">Clique ou arraste uma imagem</p>
              <p id="super-empresa-logo-upload-hint" className="text-[11px] text-slate-400 mt-1">JPEG, PNG, GIF, WebP ou SVG · Máx 5MB</p>
            </button>

            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex-shrink-0">OU URL:</span>
              <input
                id="super-empresa-logo-url"
                value={logoUrl || ''}
                onChange={e => setValue('logoUrl', e.target.value)}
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
                  onError={(e) => { (e.currentTarget as HTMLImageElement).style.opacity = '0.3'; }}
                />
                <span className="text-xs text-slate-500 flex-1 truncate">
                  {logoUrl.startsWith('data:') ? '📎 Imagem carregada' : '🔗 ' + logoUrl}
                </span>
                <button
                  type="button"
                  onClick={removerLogo}
                  className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all"
                  aria-label="Remover logo"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            )}
          </div>

          {/* Cor Primária */}
          <div>
            <label htmlFor="super-empresa-cor-primaria" className={labelCls}>Cor Primária</label>
            <div className="flex items-center gap-3">
              <input
                id="super-empresa-cor-picker"
                type="color"
                value={corPreview}
                onChange={e => { setCorPreview(e.target.value); setValue('corPrimaria', e.target.value); }}
                className="h-10 w-16 rounded-lg border border-slate-300 cursor-pointer bg-white p-1"
              />
              <input
                id="super-empresa-cor-primaria"
                value={corPreview}
                onChange={e => { setCorPreview(e.target.value); setValue('corPrimaria', e.target.value); }}
                placeholder="#1e4fd6"
                className={`${inputCls} font-mono`}
              />
              <div className="size-10 rounded-lg border border-slate-200 flex-shrink-0" style={{ backgroundColor: corPreview }} />
            </div>
          </div>
        </Card>

        {/* Jornada & Horários */}
        <Card className="p-6 space-y-5">
          <h2 className={`${sectionHeader} text-slate-700`}>
            <Clock size={16} className="text-primary" /> Jornada & Horários
          </h2>

          <div>
            <label htmlFor="super-empresa-carga-horaria" className={labelCls}>
              Carga Horária Diária (minutos)
            </label>
            <div className="flex items-center gap-3">
              <input
                id="super-empresa-carga-horaria"
                type="range"
                min={120}
                max={600}
                step={30}
                value={cargaWatch}
                onChange={e => setValue('cargaHorariaDiaria', Number(e.target.value))}
                className="flex-1 accent-primary"
              />
              <span className="text-sm font-bold text-slate-900 min-w-[70px] text-right">
                {formatMinutes(cargaWatch)}
              </span>
            </div>
            <div className="flex justify-between text-[11px] text-slate-400 mt-1">
              <span>2h</span>
              <span>10h</span>
            </div>
          </div>

          <div>
            <label htmlFor="super-empresa-tempo-almoco" className={labelCls}>
              Tempo Máximo de Almoço (minutos)
            </label>
            <div className="flex items-center gap-3">
              <input
                id="super-empresa-tempo-almoco"
                type="range"
                min={0}
                max={180}
                step={15}
                value={almocoWatch}
                onChange={e => setValue('tempoAlmocoMaximo', Number(e.target.value))}
                className="flex-1 accent-primary"
              />
              <span className="text-sm font-bold text-slate-900 min-w-[70px] text-right">
                {almocoWatch === 0 ? 'Sem pausa' : `${almocoWatch}min`}
              </span>
            </div>
            <div className="flex justify-between text-[11px] text-slate-400 mt-1">
              <span>0min</span>
              <span>3h</span>
            </div>
          </div>
        </Card>
      </form>
    </AppShell>
  );
}
