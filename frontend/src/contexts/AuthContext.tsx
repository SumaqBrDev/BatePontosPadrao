import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { applyPalette, resetPalette } from '../utils/palette';

export interface UsuarioLogado {
  id: string;
  nome: string;
  email: string;
  tipo: 'super_admin' | 'administrador' | 'colaborador';
  trocarSenha: boolean;
  empresaId: string | null;
  empresaSlug?: string | null;
  subscriptionStatus?: string;
  trialEndsAt?: string | null;
  daysRemaining?: number | null;
  currentPeriodEnd?: string | null;
  currentPeriodStart?: string | null;
  cancelAtPeriodEnd?: boolean;
  canceledAt?: string | null;
  periodEnd?: string | null;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string | null;
}

export interface EmpresaBranding {
  nome: string;
  slug: string;
  logoUrl: string | null;
  corPrimaria: string;
}

type AuthState = 
  | { status: 'INICIAL'; isLoading: true }
  | { status: 'NO_AUTH'; isLoading: false }
  | { status: 'RESTORING'; isLoading: true; usuario: UsuarioLogado }
  | { status: 'AUTH_ADMIN'; isLoading: false; usuario: UsuarioLogado; empresaBranding: EmpresaBranding | null }
  | { status: 'AUTH_COLABORADOR'; isLoading: false; usuario: UsuarioLogado; empresaBranding: EmpresaBranding | null }
  | { status: 'AUTH_SUPER_ADMIN'; isLoading: false; usuario: UsuarioLogado };

interface AuthContextType {
  usuario: UsuarioLogado | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  empresaBranding: EmpresaBranding | null;
  login: (email: string, senha: string) => Promise<void>;
  logout: () => Promise<void>;
  loadEmpresaBranding: () => Promise<void>;
  loadSubscriptionStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({ status: 'INICIAL', isLoading: true });
  const navigate = useNavigate();

  // Derived values for backward compatibility
  const usuario = authState.status === 'NO_AUTH' ? null :
    authState.status === 'INICIAL' ? null :
    'usuario' in authState ? authState.usuario : null;
  
  const isLoading = authState.isLoading;
  const isAuthenticated = !!usuario;
  
  const empresaBranding = 
    authState.status === 'AUTH_ADMIN' || authState.status === 'AUTH_COLABORADOR' 
      ? authState.empresaBranding 
      : null;

  // Aplica full palette de cores via CSS custom properties
  const aplicarBranding = useCallback((branding: EmpresaBranding) => {
    applyPalette(branding.corPrimaria);
    const root = document.documentElement;
    if (branding.logoUrl) {
      root.style.setProperty('--logo-url', `url(${branding.logoUrl})`);
    }
  }, []);

  const resetarBranding = useCallback(() => {
    resetPalette();
    const root = document.documentElement;
    root.style.removeProperty('--logo-url');
  }, []);

  const loadSubscriptionStatus = useCallback(async () => {
    if (!usuario || usuario.tipo !== 'administrador') return;
    try {
      const { data } = await api.get('/stripe/status');
      if (data.sucesso && data.dados) {
        // Update the usuario object with subscription data
        setAuthState(prev => {
          if (prev.status === 'AUTH_ADMIN' || prev.status === 'AUTH_COLABORADOR' || prev.status === 'AUTH_SUPER_ADMIN') {
            return {
              ...prev,
              usuario: {
                ...prev.usuario,
                subscriptionStatus: data.dados.status,
                trialEndsAt: data.dados.trialEndsAt,
                daysRemaining: data.dados.daysRemaining,
                currentPeriodEnd: data.dados.currentPeriodEnd,
                stripeCustomerId: data.dados.stripeCustomerId,
                stripeSubscriptionId: data.dados.stripeSubscriptionId,
              },
            };
          }
          return prev;
        });
      }
    } catch {
      // Silencioso
    }
  }, [usuario]);

  const loadEmpresaBranding = useCallback(async () => {
    if (!usuario) return;
    try {
      let data;
      if (usuario.tipo === 'administrador') {
        const response = await api.get('/admin/empresa');
        data = response.data.dados;
      } else if (usuario.tipo === 'colaborador') {
        const response = await api.get('/empresa/config');
        data = response.data.dados;
      } else {
        return;
      }
      const corPrimaria = data.corPrimaria || '#1e4fd6';
      const branding: EmpresaBranding = {
        nome: data.nome,
        slug: data.slug,
        logoUrl: data.logoUrl,
        corPrimaria,
      };
      
      // Atualiza estado baseado no tipo atual
      setAuthState(prev => {
        if (prev.status === 'AUTH_ADMIN' || prev.status === 'AUTH_COLABORADOR') {
          return { ...prev, empresaBranding: branding };
        }
        return prev;
      });
      
      aplicarBranding(branding);
    } catch {
      // Fallback: usar default branding
      const fallback: EmpresaBranding = {
        nome: 'Empresa',
        slug: 'default',
        logoUrl: null,
        corPrimaria: '#1e4fd6',
      };
      setAuthState(prev => {
        if (prev.status === 'AUTH_ADMIN' || prev.status === 'AUTH_COLABORADOR') {
          return { ...prev, empresaBranding: fallback };
        }
        return prev;
      });
      aplicarBranding(fallback);
    }
  }, [aplicarBranding, usuario]);

  // Força tema BatePontosApp (verde padrão) — usado exclusivamente em LoginPage

  // Restaura sessão do localStorage ao recarregar a página
  useEffect(() => {
    const user = localStorage.getItem('usuario');
    const token = localStorage.getItem('accessToken');
    
    if (user && token) {
      try {
        const parsedUser: UsuarioLogado = JSON.parse(user);
        setAuthState({ status: 'RESTORING', isLoading: true, usuario: parsedUser });
      } catch {
        localStorage.clear();
        setAuthState({ status: 'NO_AUTH', isLoading: false });
      }
    } else {
      setAuthState({ status: 'NO_AUTH', isLoading: false });
    }
  }, []);

  // Completa restauração e carrega branding se necessário
  useEffect(() => {
    if (authState.status === 'RESTORING') {
      const { usuario: user } = authState;
      
      if (user.tipo === 'super_admin') {
        resetarBranding();
        setAuthState({ status: 'AUTH_SUPER_ADMIN', isLoading: false, usuario: user });
      } else if (user.tipo === 'administrador') {
        setAuthState({ status: 'AUTH_ADMIN', isLoading: false, usuario: user, empresaBranding: null });
        loadEmpresaBranding();
      } else {
        setAuthState({ status: 'AUTH_COLABORADOR', isLoading: false, usuario: user, empresaBranding: null });
        loadEmpresaBranding();
      }
    }
  }, [authState, loadEmpresaBranding, resetarBranding]);

  const login = useCallback(async (email: string, senha: string) => {
    const { data } = await api.post('/auth/login', { email, senha });
    const { accessToken, refreshToken, usuario: user } = data.dados;

    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('usuario', JSON.stringify(user));

    if (user.tipo === 'super_admin') {
      resetarBranding();
      setAuthState({ status: 'AUTH_SUPER_ADMIN', isLoading: false, usuario: user });
    } else if (user.tipo === 'administrador') {
      setAuthState({ status: 'AUTH_ADMIN', isLoading: false, usuario: user, empresaBranding: null });
      loadEmpresaBranding();
      loadSubscriptionStatus();
    } else {
      setAuthState({ status: 'AUTH_COLABORADOR', isLoading: false, usuario: user, empresaBranding: null });
      loadEmpresaBranding();
    }

    // Se o backend sinalizar que deve trocar a senha, redireciona imediatamente
    if (user.trocarSenha) {
      navigate('/trocar-senha', { replace: true });
    }
  }, [loadEmpresaBranding, loadSubscriptionStatus, navigate, resetarBranding]);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout', { refreshToken: localStorage.getItem('refreshToken') });
    } finally {
      localStorage.clear();
      resetarBranding();
      setAuthState({ status: 'NO_AUTH', isLoading: false });
    }
  }, [resetarBranding]);

  return (
    <AuthContext.Provider value={{
      usuario,
      isLoading,
      isAuthenticated,
      empresaBranding,
      login,
      logout,
      loadEmpresaBranding,
      loadSubscriptionStatus,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>');
  return ctx;
}

// Função auxiliar para atualizar localStorage e disparar refresh no contexto
export function updateLocalUsuario(patch: Partial<UsuarioLogado>) {
  const user = localStorage.getItem('usuario');
  if (user) {
    const parsed = JSON.parse(user);
    localStorage.setItem('usuario', JSON.stringify({ ...parsed, ...patch }));
  }
}