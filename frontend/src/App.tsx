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

          {/* Redirecionamentos */}
          <Route path="/"  element={<Navigate to="/login" replace />} />
          <Route path="*"  element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
