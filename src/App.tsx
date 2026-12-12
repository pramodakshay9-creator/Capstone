import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminSetupPage } from './pages/AdminSetupPage';
import { ConfiguratorPage } from './pages/ConfiguratorPage';
import { ConfigurationsPage } from './pages/ConfigurationsPage';
import { ContactPage } from './pages/ContactPage';
import { DashboardPage } from './pages/DashboardPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { ModelDetailPage } from './pages/ModelDetailPage';
import { ModelsPage } from './pages/ModelsPage';
import { ProfilePage } from './pages/ProfilePage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { SignupPage } from './pages/SignupPage';

function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#070505] text-white flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-6 py-20 text-center">
        <div className="max-w-md space-y-5">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#c42a2a]">404</p>
          <h1 className="text-[36px] font-light tracking-[-0.02em]">Route Not Found</h1>
          <p className="text-[14px] font-light text-[#a89c9c]">
            The VANTA R page you requested does not exist or has been relocated.
          </p>
          <div className="pt-2 flex items-center justify-center gap-4">
            <Link
              to="/"
              className="h-11 px-6 bg-[#c42a2a] hover:bg-[#a92222] text-white text-[12px] uppercase tracking-[0.08em] inline-flex items-center transition-colors"
            >
              Return Home
            </Link>
            <Link
              to="/configurator"
              className="h-11 px-6 border border-[#342c2c] hover:border-white text-[#e8e2e0] text-[12px] uppercase tracking-[0.08em] inline-flex items-center transition-colors"
            >
              Open Configurator
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/models" element={<ModelsPage />} />
          <Route path="/models/:slug" element={<ModelDetailPage />} />

          <Route path="/configurator" element={<ConfiguratorPage />} />
          <Route path="/configurator/:modelSlug" element={<ConfiguratorPage />} />
          <Route
            path="/configurator/edit/:configId"
            element={
              <ProtectedRoute>
                <ConfiguratorPage />
              </ProtectedRoute>
            }
          />

          <Route path="/contact" element={<ContactPage />} />

          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/admin-setup" element={<AdminSetupPage />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/configurations"
            element={
              <ProtectedRoute>
                <ConfigurationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
