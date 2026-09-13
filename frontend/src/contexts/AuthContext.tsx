import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { applyPalette, resetPalette } from '../utils/palette';
import { AuthContext } from './useAuth';

const LOGIN_RETRY_DELAY_MS = 1500;
const LOGIN_TIMEOUT_MS = 30000;
const LOGIN_MAX_ATTEMPTS = 3;

function wait(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function isTransientLoginError(error: unknown) {
  const err = error as {
    code?: string;
    response?: { status?: number };
  };

  if (err.code === 'ECONNABORTED') return true;
  const status = err.response?.status;
  return typeof status === 'number' && status >= 500;
}

export interface UsuarioLogado {
  id: string;
  nome: string;
  email: string;
  tipo: 'super_admin' | 'administrador' | 'colaborador' | 'professor';
  professor?: boolean;
  inhabilitado?: boolean;
  telefone?: string | null;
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
  alerta?: {
    tipo: 'grace_period_admin' | 'grace_period_colaborador';
    gracePeriodEndsAt: string;
    diasRestantes: number;
  } | null;
}

// D1 — sessão absoluta de 10 minutos espelhando o backend (SESSAO_MAX_MS).
// O loginAt é cunhado no login e NUNCA desliza: expirou → sessão encerrada.
export const SESSAO_MAX_MS = 10 * 60 * 1000;
export const SESSAO_CHECK_INTERVAL_MS = 15 * 1000;
export const SESSAO_AVISO_MS = 30 * 1000;
export const SESSAO_COUNTDOWN_TOTAL = 30;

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

export interface AuthContextType {
  usuario: UsuarioLogado | null;
  isLoading: boolean;
  brandingLoading: boolean;
  isAuthenticated: boolean;
  empresaBranding: EmpresaBranding | null;
  /** PER-18 — usuário autenticado sem evidência vigente de documentos obrigatórios. */
  consentimentoPendente: boolean;
  /** false enquanto o status de consentimento ainda não foi carregado/verificado. */
  consentStatusCarregado: boolean;
  login: (email: string, senha: string) => Promise<void>;
  logout: () => Promise<void>;
  loadEmpresaBranding: () => Promise<void>;
  loadSubscriptionStatus: () => Promise<void>;
  /** PER-18 — consulta GET /auth/consentimentos/status e atualiza o gate. */
  loadConsentStatus: () => Promise<void>;
  /** Atualiza o usuário autenticado no estado vivo e no localStorage. */
  updateUsuario: (patch: Partial<UsuarioLogado>) => void;
  sessionWarning: boolean;
  sessionSecondsLeft: number;
  extenderSessao: () => void;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({ status: 'INICIAL', isLoading: true });
  const [brandingLoading, setBrandingLoading] = useState(false);
  const [sessionWarning, setSessionWarning] = useState(false);
  const [sessionSecondsLeft, setSessionSecondsLeft] = useState(SESSAO_COUNTDOWN_TOTAL);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // PER-18 (LGPD) — gate de re-consentimento. Fail-open na UI: se o status não
  // carregar, não bloqueamos a navegação (o backend ainda responde 403
  // CONSENT_REQUIRED nas APIs protegidas). super_admin é isento (backend).
  const [consentimentoPendente, setConsentimentoPendente] = useState(false);
  const [consentStatusCarregado, setConsentStatusCarregado] = useState(false);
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

  /**
   * PER-18 (LGPD) — carrega o status de consentimento do usuário autenticado.
   * Fail-open: se a consulta falhar, marca como carregado com pendência falsa
   * para não prender a navegação (o backend continua exigindo nas APIs).
   * super_admin é isento (mesma política do middleware backend).
   * `tipoUsuario` opcional: usado pelo login() antes do estado atualizar.
   */
  const loadConsentStatus = useCallback(async (tipoUsuario?: string) => {
    const tipo = tipoUsuario ?? usuario?.tipo;
    if (!tipo || tipo === 'super_admin' || tipo === 'administrador') {
      setConsentimentoPendente(false);
      setConsentStatusCarregado(true);
      return;
    }
    try {
      const { data } = await api.get('/auth/consentimentos/status');
      setConsentimentoPendente(data?.dados?.consentimentoObrigatorioPendente === true);
    } catch {
      setConsentimentoPendente(false);
    } finally {
      setConsentStatusCarregado(true);
    }
  }, [usuario]);

  const updateUsuario = useCallback((patch: Partial<UsuarioLogado>) => {
    setAuthState(prev => {
      if (!('usuario' in prev)) return prev;

      const updatedUsuario = { ...prev.usuario, ...patch };
      localStorage.setItem('usuario', JSON.stringify(updatedUsuario));
      return { ...prev, usuario: updatedUsuario };
    });
  }, []);

  const loadEmpresaBranding = useCallback(async (usuarioOverride?: UsuarioLogado) => {
    const usuarioAtual = usuarioOverride ?? usuario;
    if (!usuarioAtual) return;
    setBrandingLoading(true);
    try {
      let data;
      if (usuarioAtual.tipo === 'administrador') {
        const response = await api.get('/admin/empresa');
        data = response.data.dados;
      } else if (usuarioAtual.tipo === 'colaborador' || usuarioAtual.tipo === 'professor') {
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
    } finally {
      setBrandingLoading(false);
    }
  }, [aplicarBranding, usuario]);

  // Força tema BatePontosApp (verde padrão) — usado exclusivamente em LoginPage

  // Restaura sessão do localStorage ao recarregar a página.
  // D1 — fail closed: loginAt ausente OU sessão com mais de 10 minutos é
  // tratada como expirada (nada de restauração parcial nem timer pendente).
  useEffect(() => {
    const user = localStorage.getItem('usuario');
    const token = localStorage.getItem('accessToken');
    const loginAt = Number(localStorage.getItem('loginAt') || 0);

    if (user && token) {
      try {
        if (!loginAt || !Number.isFinite(loginAt) || Date.now() - loginAt >= SESSAO_MAX_MS) {
          localStorage.clear();
          setAuthState({ status: 'NO_AUTH', isLoading: false });
          return;
        }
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

      // PER-18 — somente colaboradores/professores passam pelo gate de consentimento.
      if (user.tipo === 'colaborador' || user.tipo === 'professor') {
        void loadConsentStatus();
      } else {
        setConsentimentoPendente(false);
        setConsentStatusCarregado(true);
      }

      if (user.tipo === 'super_admin') {
        resetarBranding();
        setAuthState({ status: 'AUTH_SUPER_ADMIN', isLoading: false, usuario: user });
      } else if (user.tipo === 'administrador') {
        setAuthState({ status: 'AUTH_ADMIN', isLoading: false, usuario: user, empresaBranding: null });
        loadEmpresaBranding(user);
      } else {
        setAuthState({ status: 'AUTH_COLABORADOR', isLoading: false, usuario: user, empresaBranding: null });
        loadEmpresaBranding(user);
      }
    }
  }, [authState, loadConsentStatus, loadEmpresaBranding, resetarBranding]);

  const login = useCallback(async (email: string, senha: string) => {
    let lastError: unknown;

    for (let attempt = 1; attempt <= LOGIN_MAX_ATTEMPTS; attempt += 1) {
      try {
        const { data } = await api.post('/auth/login', { email, senha }, { timeout: LOGIN_TIMEOUT_MS });
        const { accessToken, refreshToken, usuario: user } = data.dados;

        // D1 — cunha o loginAt no momento do login; o timer absoluto de 10 min
        // usa exatamente este valor (nunca desliza com refresh).
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', refreshToken);
        localStorage.setItem('loginAt', String(Date.now()));
        localStorage.setItem('usuario', JSON.stringify(user));

        // PER-18 — verifica se o usuário precisa re-consentir os documentos
        // obrigatórios (gate CONSENT_REQUIRED). super_admin/admin são isentos.
        setConsentimentoPendente(false);
        setConsentStatusCarregado(user.tipo === 'super_admin' || user.tipo === 'administrador');

        if (user.tipo === 'super_admin') {
          resetarBranding();
          setAuthState({ status: 'AUTH_SUPER_ADMIN', isLoading: false, usuario: user });
        } else if (user.tipo === 'administrador') {
          setAuthState({ status: 'AUTH_ADMIN', isLoading: false, usuario: user, empresaBranding: null });
          loadEmpresaBranding(user);
          loadSubscriptionStatus();
        } else {
          setAuthState({ status: 'AUTH_COLABORADOR', isLoading: false, usuario: user, empresaBranding: null });
          loadEmpresaBranding(user);
          void loadConsentStatus(user.tipo);
        }

        // Se o backend sinalizar que deve trocar a senha, redireciona imediatamente
        if (user.trocarSenha && (user.tipo === 'colaborador' || user.tipo === 'professor')) {
          navigate('/trocar-senha', { replace: true });
        }
        return;
      } catch (error) {
        lastError = error;
        if (!isTransientLoginError(error) || attempt === LOGIN_MAX_ATTEMPTS) {
          throw error;
        }
        await wait(LOGIN_RETRY_DELAY_MS * attempt);
      }
    }

    throw lastError;
  }, [loadConsentStatus, loadEmpresaBranding, loadSubscriptionStatus, navigate, resetarBranding]);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout', { refreshToken: localStorage.getItem('refreshToken') });
    } finally {
      localStorage.clear();
      resetarBranding();
      setSessionWarning(false);
      setSessionSecondsLeft(SESSAO_COUNTDOWN_TOTAL);
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
        countdownRef.current = null;
      }
      setConsentimentoPendente(false);
      setConsentStatusCarregado(false);
      setAuthState({ status: 'NO_AUTH', isLoading: false });
    }
  }, [resetarBranding]);

  const extenderSessao = useCallback(() => {
    localStorage.setItem('loginAt', String(Date.now()));
    setSessionWarning(false);
    setSessionSecondsLeft(SESSAO_COUNTDOWN_TOTAL);
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
  }, []);

  // D1 — timer absoluto de 10 minutos (espelha o backend). Enquanto houver
  // sessão, verifica a idade do loginAt a cada 15s; ao expirar, encerra a
  // sessão SEM mutação de dados e redireciona para o login. O cleanup do
  // effect garante que nenhum timer órfão sobreviva ao logout/unmount.
  useEffect(() => {
    if (!isAuthenticated) return;

    const forcarLogout = () => {
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
        countdownRef.current = null;
      }
      setSessionWarning(false);
      localStorage.clear();
      resetarBranding();
      setAuthState({ status: 'NO_AUTH', isLoading: false });
      navigate('/login', { replace: true });
    };

    const verificarSessao = () => {
      const loginAt = Number(localStorage.getItem('loginAt') || 0);
      if (!loginAt || !Number.isFinite(loginAt)) {
        forcarLogout();
        return;
      }

      const elapsed = Date.now() - loginAt;
      if (elapsed >= SESSAO_MAX_MS) {
        forcarLogout();
        return;
      }

      if (elapsed >= SESSAO_MAX_MS - SESSAO_AVISO_MS && !countdownRef.current) {
        const remaining = Math.max(1, Math.ceil((SESSAO_MAX_MS - elapsed) / 1000));
        setSessionSecondsLeft(remaining);
        setSessionWarning(true);
        countdownRef.current = setInterval(() => {
          setSessionSecondsLeft(prev => {
            if (prev <= 1) {
              forcarLogout();
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }
    };

    const id = setInterval(verificarSessao, SESSAO_CHECK_INTERVAL_MS);
    verificarSessao();
    return () => {
      clearInterval(id);
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
        countdownRef.current = null;
      }
    };
  }, [isAuthenticated, navigate, resetarBranding]);

  return (
    <AuthContext.Provider value={{
      usuario,
      isLoading,
      brandingLoading,
      isAuthenticated,
      empresaBranding,
      consentimentoPendente,
      consentStatusCarregado,
      login,
      logout,
      loadEmpresaBranding,
      loadSubscriptionStatus,
      loadConsentStatus,
      updateUsuario,
      sessionWarning,
      sessionSecondsLeft,
      extenderSessao,
    }}>
      {children}
    </AuthContext.Provider>
  );
}
