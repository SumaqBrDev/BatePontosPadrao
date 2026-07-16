import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import LoginPage           from './pages/LoginPage';
import DashboardColaborador from './pages/DashboardColaborador';
import DashboardAdmin       from './pages/DashboardAdmin';
import EspelhoPage          from './pages/EspelhoPage';
import TrocaSenhaPage       from './pages/TrocaSenhaPage';
import GestaoUsuariosPage   from './pages/GestaoUsuariosPage';
import RelatorioDetalhadoPage from './pages/RelatorioDetalhadoPage';
import EmpresaConfigPage from './pages/EmpresaConfigPage';

// Lazy loaded Super Admin pages
const SuperAdminDashboard = lazy(() => import('./pages/SuperAdminDashboard'));
const SuperAdminEmpresaForm = lazy(() => import('./pages/SuperAdminEmpresaForm'));
const SuperAdminEmpresaDetail = lazy(() => import('./pages/SuperAdminEmpresaDetail'));

function Spinner() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Rota pública */}
          <Route path="/login" element={<LoginPage />} />

          {/* Rotas para ambos os perfis */}
          <Route element={<ProtectedRoute allowedRoles={['colaborador', 'administrador']} />}>
            <Route path="/dashboard"   element={<DashboardColaborador />} />
            <Route path="/espelho"     element={<EspelhoPage />} />
            <Route path="/trocar-senha" element={<TrocaSenhaPage />} />
          </Route>

          {/* Rotas exclusivas do Administrador (inclui super_admin) */}
          <Route element={<ProtectedRoute allowedRoles={['administrador', 'super_admin']} />}>
            <Route path="/admin"              element={<DashboardAdmin />} />
            <Route path="/admin/usuarios"     element={<GestaoUsuariosPage />} />
            <Route path="/admin/relatorio"    element={<RelatorioDetalhadoPage />} />
            <Route path="/admin/empresa/config" element={<EmpresaConfigPage />} />
          </Route>

          {/* Rotas do Super Admin */}
          <Route element={<ProtectedRoute allowedRoles={['super_admin']} />}>
            <Route path="/super" element={<Suspense fallback={<Spinner />}><SuperAdminDashboard /></Suspense>} />
            <Route path="/super/empresas/nova" element={<Suspense fallback={<Spinner />}><SuperAdminEmpresaForm /></Suspense>} />
            <Route path="/super/empresas/:id" element={<Suspense fallback={<Spinner />}><SuperAdminEmpresaDetail /></Suspense>} />
          </Route>

          {/* Redirecionamentos */}
          <Route path="/"  element={<Navigate to="/login" replace />} />
          <Route path="*"  element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
