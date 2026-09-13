import { lazy, Suspense, type ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './contexts/useAuth';
import { CookieConsentProvider } from './contexts/CookieConsentContext';
import CookieBanner from './components/CookieBanner';
import { ChunkErrorBoundary } from './components/ChunkErrorBoundary';
import ProtectedRoute from './components/ProtectedRoute';
import { SessionTimeoutDialog } from './components/SessionTimeoutDialog';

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
const TiposContratoPage = lazy(() => import('./pages/TiposContratoPage'));
const SalariosJornadaPage = lazy(() => import('./pages/SalariosJornadaPage'));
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

function BrandingSkeleton() {
  return (
    <div className="min-h-screen bg-canvas p-6">
      <div className="mx-auto flex max-w-6xl gap-6">
        <aside className="hidden w-64 shrink-0 rounded-2xl border border-primary/10 bg-white p-5 shadow-sm md:block">
          <div className="h-10 w-36 rounded-xl bg-primary/10 animate-pulse" />
          <div className="mt-8 space-y-3">
            {[0, 1, 2, 3].map(item => (
              <div key={item} className="h-10 rounded-xl bg-primary/[0.08] animate-pulse" />
            ))}
          </div>
        </aside>
        <main className="flex-1 space-y-5">
          <div className="h-20 rounded-2xl border border-primary/10 bg-white p-5 shadow-sm">
            <div className="h-4 w-48 rounded bg-primary/10 animate-pulse" />
            <div className="mt-3 h-3 w-72 max-w-full rounded bg-primary/[0.08] animate-pulse" />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {[0, 1, 2].map(item => (
              <div key={item} className="h-28 rounded-2xl border border-primary/10 bg-white p-5 shadow-sm">
                <div className="h-4 w-20 rounded bg-primary/10 animate-pulse" />
                <div className="mt-5 h-7 w-24 rounded bg-primary/[0.08] animate-pulse" />
              </div>
            ))}
          </div>
          <div className="h-72 rounded-2xl border border-primary/10 bg-white p-5 shadow-sm">
            <div className="h-5 w-40 rounded bg-primary/10 animate-pulse" />
            <div className="mt-6 space-y-3">
              {[0, 1, 2, 3].map(item => (
                <div key={item} className="h-10 rounded-xl bg-primary/[0.06] animate-pulse" />
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function RuntimeGuards({ children }: { children: ReactNode }) {
  const {
    isLoading,
    brandingLoading,
    sessionWarning,
    sessionSecondsLeft,
    extenderSessao,
    logout,
  } = useAuth();

  if (isLoading || brandingLoading) return <BrandingSkeleton />;

  return (
    <>
      {sessionWarning && (
        <SessionTimeoutDialog
          totalSeconds={30}
          secondsLeft={sessionSecondsLeft}
          onStayActive={extenderSessao}
          onTimeout={() => void logout()}
        />
      )}
      {children}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <CookieConsentProvider>
        <AuthProvider>
          <ChunkErrorBoundary>
            <RuntimeGuards>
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
                  <Route path="/admin/contratos"    element={<Suspense fallback={<Spinner />}><TiposContratoPage /></Suspense>} />
                  <Route path="/admin/salarios"     element={<Suspense fallback={<Spinner />}><SalariosJornadaPage /></Suspense>} />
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
            </RuntimeGuards>
          </ChunkErrorBoundary>
        </AuthProvider>
        <CookieBanner />
      </CookieConsentProvider>
    </BrowserRouter>
  );
}
