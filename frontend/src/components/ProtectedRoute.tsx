import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface Props {
  allowedRoles?: ('super_admin' | 'administrador' | 'colaborador')[];
}

export default function ProtectedRoute({ allowedRoles }: Props) {
  const { isAuthenticated, isLoading, usuario } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a]">
        <div className="w-8 h-8 border-2 border-[#a6d63d] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (allowedRoles && usuario && !allowedRoles.includes(usuario.tipo)) {
    return <Navigate to={usuario.tipo === 'super_admin' ? '/super-admin' : usuario.tipo === 'administrador' ? '/admin' : '/dashboard'} replace />;
  }

  return <Outlet />;
}
