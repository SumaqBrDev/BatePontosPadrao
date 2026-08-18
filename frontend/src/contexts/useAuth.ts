import { createContext, useContext } from 'react';
import type { AuthContextType, UsuarioLogado } from './AuthContext';

// Contexto criado em módulo sem componentes para preservar Fast Refresh
// (regra react-refresh/only-export-components: arquivo de componente só exporta componentes).
export const AuthContext = createContext<AuthContextType | undefined>(undefined);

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
