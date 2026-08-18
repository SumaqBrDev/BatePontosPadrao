import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { CookieConsentProvider } from './contexts/CookieConsentContext';
import CookieBanner from './components/CookieBanner';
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

// LGPD (PER-18) — páginas legais públicas
import TermosPage           from './pages/TermosPage';
import PrivacidadePage      from './pages/PrivacidadePage';
import CookiesPage          from './pages/CookiesPage';

// LGPD (PER-18) — re-consentimento e central de privacidade (autenticadas)
import ReconsentimentoPage  from './pages/ReconsentimentoPage';
import ConsentimentosPage   from './pages/ConsentimentosPage';

// Lazy loaded pages
const SuperAdminDashboard = lazy(() => import('./pages/SuperAdminDashboard'));
const SuperAdminEmpresaForm = lazy(() => import('./pages/SuperAdminEmpresaForm'));
const SuperAdminEmpresaDetail = lazy(() => import('./pages/SuperAdminEmpresaDetail'));
const CursosPage = lazy(() => import('./pages/CursosPage'));
const TurmasPage = lazy(() => import('./pages/TurmasPage'));
const AulasPage = lazy(() => import('./pages/AulasPage'));
const CargosPage = lazy(() => import('./pages/CargosPage'));
const ProfessorTurmasPage = lazy(() => import('./pages/ProfessorTurmasPage'));
const ProfessorTurmaDetailPage = lazy(() => import('./pages/ProfessorTurmaDetailPage'));

// Stripe pages (lazy loaded)
const SolicitarAssinaturaPage = lazy(() => import('./pages/SolicitarAssinaturaPage'));
const SubscriptionPage = lazy(() => import('./pages/SubscriptionPage'));
const FinancialDashboardPage = lazy(() => import('./pages/FinancialDashboardPage'));

function Spinner() {
  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <CookieConsentProvider>
        <AuthProvider>
          <Routes>
            {/* Rota pública */}
            <Route path="/login" element={<LoginPage />} />

            {/* Rotas para colaborador, professor e administrador (preserva capacidade original) */}
            <Route element={<ProtectedRoute allowedRoles={['colaborador', 'professor', 'administrador']} />}>
              <Route path="/dashboard"   element={<DashboardColaborador />} />
              <Route path="/espelho"     element={<EspelhoPage />} />
            </Route>

            {/* Rota de utilidade: qualquer perfil autenticado (whitelist) */}
            <Route element={<ProtectedRoute whitelist={['/trocar-senha']} />}>
              <Route path="/trocar-senha" element={<TrocaSenhaPage />} />
            </Route>

            {/* Rotas exclusivas do Professor — Diário (D8, WU4 backend) */}
            <Route element={<ProtectedRoute allowedRoles={['professor']} />}>
              <Route path="/professor"            element={<Suspense fallback={<Spinner />}><ProfessorTurmasPage /></Suspense>} />
              <Route path="/professor/turmas/:id" element={<Suspense fallback={<Spinner />}><ProfessorTurmaDetailPage /></Suspense>} />
            </Route>

            {/* Rotas exclusivas do Administrador */}
            <Route element={<ProtectedRoute allowedRoles={['administrador']} />}>
              <Route path="/admin"              element={<DashboardAdmin />} />
              <Route path="/admin/usuarios"     element={<GestaoUsuariosPage />} />
              <Route path="/admin/relatorio"    element={<RelatorioDetalhadoPage />} />
              <Route path="/admin/empresa/config" element={<EmpresaConfigPage />} />
              <Route path="/admin/cursos"       element={<Suspense fallback={<Spinner />}><CursosPage /></Suspense>} />
              <Route path="/admin/cursos/:id"   element={<Suspense fallback={<Spinner />}><AulasPage /></Suspense>} />
              <Route path="/admin/turmas"       element={<Suspense fallback={<Spinner />}><TurmasPage /></Suspense>} />
              <Route path="/admin/cargos"       element={<Suspense fallback={<Spinner />}><CargosPage /></Suspense>} />
            </Route>

            {/* Rotas do Super Admin */}
            <Route element={<ProtectedRoute allowedRoles={['super_admin']} />}>
              <Route path="/super" element={<Suspense fallback={<Spinner />}><SuperAdminDashboard /></Suspense>} />
              <Route path="/super/empresas/nova" element={<Suspense fallback={<Spinner />}><SuperAdminEmpresaForm /></Suspense>} />
              <Route path="/super/empresas/:id" element={<Suspense fallback={<Spinner />}><SuperAdminEmpresaDetail /></Suspense>} />
              <Route path="/super/financiero" element={<Suspense fallback={<Spinner />}><FinancialDashboardPage /></Suspense>} />
            </Route>

            {/* Rotas Públicas - Stripe */}
            <Route path="/solicitar-assinatura" element={<Suspense fallback={<Spinner />}><SolicitarAssinaturaPage /></Suspense>} />

            {/* Rotas Públicas - Documentos Legais (LGPD/PER-18) */}
            <Route path="/termos"      element={<TermosPage />} />
            <Route path="/privacidade" element={<PrivacidadePage />} />
            <Route path="/cookies"     element={<CookiesPage />} />

            {/* Rotas LGPD autenticadas (PER-18) */}
            {/* Re-consentimento: rota de RECUPERAÇÃO — pula o gate de consentimento,
                mas continua exigindo autenticação (logout/legal/status permanecem livres). */}
            <Route element={<ProtectedRoute skipConsentGate />}>
              <Route path="/privacidade/reconsentimento" element={<ReconsentimentoPage />} />
            </Route>
            {/* Central de Privacidade: qualquer perfil autenticado com consentimento vigente. */}
            <Route element={<ProtectedRoute />}>
              <Route path="/privacidade/consentimentos" element={<ConsentimentosPage />} />
            </Route>

            {/* Rotas Admin - Assinatura */}
            <Route element={<ProtectedRoute allowedRoles={['administrador']} />}>
              <Route path="/admin/assinatura" element={<Suspense fallback={<Spinner />}><SubscriptionPage /></Suspense>} />
            </Route>

            {/* Redirecionamentos */}
            <Route path="/"  element={<Navigate to="/login" replace />} />
            <Route path="*"  element={<Navigate to="/login" replace />} />
          </Routes>
        </AuthProvider>
        <CookieBanner />
      </CookieConsentProvider>
    </BrowserRouter>
  );
}
