import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileText,
  Settings,
  UserCog,
  BookOpen,
  GraduationCap,
  Briefcase,
  CreditCard,
  Fingerprint,
  CalendarDays,
  Building2,
  Plus,
  DollarSign,
  LogOut,
  Menu,
  ShieldCheck,
  ClipboardList,
  Banknote,
} from 'lucide-react';
import { useAuth } from '../contexts/useAuth';
import { Avatar, StatusPill } from './ui';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  section?: string;
}

function useNavItems(): NavItem[] {
  const { usuario } = useAuth();
  const role = usuario?.tipo;
  if (role === 'colaborador') {
    return [
      { to: '/dashboard', label: 'Ponto', icon: <Fingerprint size={18} /> },
      { to: '/espelho', label: 'Espelho', icon: <CalendarDays size={18} /> },
      { to: '/trocar-senha', label: 'Perfil', icon: <UserCog size={18} />, section: 'Conta' },
      { to: '/privacidade/consentimentos', label: 'Privacidade', icon: <ShieldCheck size={18} />, section: 'Conta' },
    ];
  }
  if (role === 'professor') {
    return [
      { to: '/dashboard', label: 'Ponto', icon: <Fingerprint size={18} /> },
      { to: '/espelho', label: 'Espelho', icon: <CalendarDays size={18} /> },
      { to: '/professor', label: 'Diário', icon: <BookOpen size={18} />, section: 'Pedagógico' },
      { to: '/trocar-senha', label: 'Perfil', icon: <UserCog size={18} />, section: 'Conta' },
      { to: '/privacidade/consentimentos', label: 'Privacidade', icon: <ShieldCheck size={18} />, section: 'Conta' },
    ];
  }
  if (role === 'super_admin') {
    return [
      { to: '/super', label: 'Empresas', icon: <Building2 size={18} /> },
      { to: '/super/empresas/nova', label: 'Nova Empresa', icon: <Plus size={18} /> },
      { to: '/super/financiero', label: 'Financeiro', icon: <DollarSign size={18} /> },
      { to: '/trocar-senha', label: 'Perfil', icon: <UserCog size={18} /> },
    ];
  }
  return [
    { to: '/admin', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { to: '/admin/usuarios', label: 'Equipe', icon: <Users size={18} /> },
    { to: '/admin/relatorio', label: 'Relatórios', icon: <FileText size={18} /> },
    { to: '/admin/salarios', label: 'Salários', icon: <Banknote size={18} /> },
    { to: '/admin/empresa/config', label: 'Configurações', icon: <Settings size={18} /> },
    { to: '/trocar-senha', label: 'Perfil', icon: <UserCog size={18} /> },
    { to: '/admin/cursos', label: 'Cursos', icon: <BookOpen size={18} />, section: 'Gestão' },
    { to: '/admin/turmas', label: 'Turmas', icon: <GraduationCap size={18} />, section: 'Gestão' },
    { to: '/admin/cargos', label: 'Cargos', icon: <Briefcase size={18} />, section: 'Gestão' },
    { to: '/admin/contratos', label: 'Tipos de Contrato', icon: <ClipboardList size={18} />, section: 'Gestão' },
    { to: '/admin/assinatura', label: 'Assinatura', icon: <CreditCard size={18} />, section: 'Conta' },
    { to: '/privacidade/consentimentos', label: 'Privacidade', icon: <ShieldCheck size={18} />, section: 'Conta' },
  ];
}

function isActive(pathname: string, to: string): boolean {
  if (to === '/admin') return pathname === '/admin';
  return pathname === to || pathname.startsWith(to + '/');
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { usuario, empresaBranding, logout } = useAuth();
  const items = useNavItems();

  const nome = empresaBranding?.nome || usuario?.nome || 'Educore360';
  const logoUrl = empresaBranding?.logoUrl;

  const go = (to: string) => {
    navigate(to);
    onNavigate?.();
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 border-r border-slate-700">
      {/* Company context */}
      <div
        className="px-4 py-4 border-b border-slate-700"
        style={{ background: 'linear-gradient(135deg, var(--color-primary) 0%, color-mix(in srgb, var(--color-primary) 70%, #0f172a) 100%)' }}
      >
        <button
          onClick={() => go(usuario?.tipo === 'super_admin' ? '/super' : usuario?.tipo === 'colaborador' ? '/dashboard' : usuario?.tipo === 'professor' ? '/professor' : '/admin')}
          className="flex items-center gap-3 w-full text-left"
        >
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={nome}
              className="size-10 rounded-xl object-contain bg-white/10 border-2 border-slate-700/80 shadow-sm"
              onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
            />
          ) : (
            <div className="size-10 rounded-xl bg-white/15 text-white border-2 border-white/20 flex items-center justify-center text-sm font-bold flex-shrink-0 shadow-sm">
              {nome.split(' ').map((n) => n[0]).filter(Boolean).slice(0, 2).join('').toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-bold text-white truncate">{nome}</p>
            <p className="text-xs text-white/70 capitalize">
              {usuario?.tipo === 'super_admin' ? 'Super Admin' : usuario?.tipo === 'administrador' ? 'Administrador' : usuario?.tipo === 'professor' ? 'Professor' : 'Colaborador'}
            </p>
          </div>
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Navegação principal">
        {items.map((item, index) => {
          const sectionChanged = index === 0 || items[index - 1]?.section !== item.section;
          const active = isActive(location.pathname, item.to);
          return (
            <React.Fragment key={item.to}>
              {sectionChanged && item.section && (
                <p className="px-3 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  {item.section}
                </p>
              )}
              <button
                onClick={() => go(item.to)}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                  active
                    ? 'bg-primary/20 text-primary font-semibold'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white font-medium'
                }`}
              >
                <span className={active ? 'text-primary' : 'text-slate-500'}>{item.icon}</span>
                {item.label}
              </button>
            </React.Fragment>
          );
        })}
      </nav>

      {/* User + logout */}
      <div className="px-4 py-4 border-t border-slate-700">
        <div className="flex items-center gap-3">
          <Avatar name={usuario?.nome || '?'} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white truncate">{usuario?.nome}</p>
            <p className="text-xs text-slate-400 truncate">{usuario?.email}</p>
          </div>
          <button
            onClick={logout}
            className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
            title="Sair"
            aria-label="Sair do sistema"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AppShell({
  title,
  subtitle,
  children,
}: {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { usuario } = useAuth();

  // Lock body scroll while the mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  // Close drawer on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="min-h-screen bg-canvas">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 z-30">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-xl">
            <SidebarContent onNavigate={() => setMenuOpen(false)} />
          </div>
        </div>
      )}

      {/* Main column */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Compact top utility row */}
        <header className="sticky top-0 z-20 bg-white/85 backdrop-blur border-b border-slate-200">
          <div className="flex items-center gap-3 px-4 sm:px-6 h-14">
            <button
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
              onClick={() => setMenuOpen(true)}
              aria-label="Abrir menu de navegação"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
            >
              <Menu size={20} />
            </button>
            <div className="min-w-0 flex-1">
              {title && (
                <h1 className="text-base font-semibold text-slate-900 truncate leading-tight">{title}</h1>
              )}
              {subtitle && <p className="text-xs text-slate-500 truncate">{subtitle}</p>}
            </div>
            <div className="hidden sm:flex items-center gap-2">
              <StatusPill tone="primary">{usuario?.tipo === 'super_admin' ? 'Super Admin' : usuario?.tipo === 'administrador' ? 'Admin' : usuario?.tipo === 'professor' ? 'Professor' : 'Colaborador'}</StatusPill>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-16">
          <div className="mx-auto w-full max-w-[1400px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
