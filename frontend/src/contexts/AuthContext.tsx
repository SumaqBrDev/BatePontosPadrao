import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

export interface UsuarioLogado {
  id: string;
  nome: string;
  email: string;
  tipo: 'super_admin' | 'administrador' | 'colaborador';
  trocarSenha: boolean;
  empresaId: string;
  empresaSlug?: string;
}

export interface EmpresaBranding {
  nome: string;
  slug: string;
  logoUrl: string | null;
  corPrimaria: string;
}

interface AuthContextType {
  usuario: UsuarioLogado | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  empresaBranding: EmpresaBranding | null;
  login: (email: string, senha: string) => Promise<void>;
  logout: () => Promise<void>;
  loadEmpresaBranding: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioLogado | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [empresaBranding, setEmpresaBranding] = useState<EmpresaBranding | null>(null);

  // Aplica branding CSS variables no :root
  const aplicarBranding = useCallback((branding: EmpresaBranding) => {
    const root = document.documentElement;
    root.style.setProperty('--color-primary', branding.corPrimaria);
    root.style.setProperty('--color-primary-rgb', hexToRgb(branding.corPrimaria));
    if (branding.logoUrl) {
      root.style.setProperty('--logo-url', `url(${branding.logoUrl})`);
    }
  }, []);

  const hexToRgb = (hex: string): string => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
      : '166, 214, 61';
  };

  const loadEmpresaBranding = useCallback(async () => {
    try {
      const { data } = await api.get('/empresa/config');
      const branding: EmpresaBranding = {
        nome: data.dados.nome,
        slug: data.dados.slug,
        logoUrl: data.dados.logoUrl,
        corPrimaria: data.dados.corPrimaria || '#a6d63d',
      };
      setEmpresaBranding(branding);
      aplicarBranding(branding);
    } catch {
      // Fallback: usar default branding
      const fallback: EmpresaBranding = {
        nome: 'Empresa',
        slug: 'default',
        logoUrl: null,
        corPrimaria: '#a6d63d',
      };
      setEmpresaBranding(fallback);
      aplicarBranding(fallback);
    }
  }, [aplicarBranding]);

  // Restaura sessão do localStorage ao recarregar a página
  useEffect(() => {
    const user = localStorage.getItem('usuario');
    const token = localStorage.getItem('accessToken');
    if (user && token) {
      try {
        setUsuario(JSON.parse(user));
      } catch {
        localStorage.clear();
      }
    }
    setIsLoading(false);
  }, []);

  // Carrega branding quando usuário muda (login ou restore)
  useEffect(() => {
    if (usuario) {
      loadEmpresaBranding();
    }
  }, [usuario, loadEmpresaBranding]);

  const login = useCallback(async (email: string, senha: string) => {
    const { data } = await api.post('/auth/login', { email, senha });
    const { accessToken, refreshToken, usuario: user } = data.dados;

    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('usuario', JSON.stringify(user));

    setUsuario(user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout', { refreshToken: localStorage.getItem('refreshToken') });
    } finally {
      localStorage.clear();
      setUsuario(null);
      setEmpresaBranding(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{
      usuario,
      isLoading,
      isAuthenticated: !!usuario,
      empresaBranding,
      login,
      logout,
      loadEmpresaBranding,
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
