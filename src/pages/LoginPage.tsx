import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

export function LoginPage() {
  const { user, login, logoutNotice, clearLogoutNotice } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath =
    (location.state as { from?: string } | null)?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsAdminSetup, setNeedsAdminSetup] = useState(false);

  useEffect(() => {
    if (user) {
      navigate(fromPath, { replace: true });
    }
  }, [user, navigate, fromPath]);

  useEffect(() => {
    let active = true;
    apiRequest<{ needsAdminSetup: boolean }>('/api/auth/admin-status')
      .then((res) => {
        if (active) setNeedsAdminSetup(res.needsAdminSetup);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    clearLogoutNotice();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password, remember });
      navigate(fromPath, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070505] text-white flex flex-col">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-[460px] bg-[#120e0e] border border-[#2a2424] p-8 md:p-10">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#c42a2a] mb-2">
            Client Atelier
          </p>
          <h1 className="text-[28px] font-light tracking-[-0.02em] mb-2">
            Sign in to VANTA R
          </h1>
          <p className="text-[13px] font-light text-[#a89c9c] mb-8">
            Access your commissioned builds, saved configurations, and private specifications.
          </p>

          {logoutNotice && (
            <div className="mb-6 px-4 py-3 border border-[#342c2c] bg-[#1a1515] text-[13px] text-[#f0ece9] flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#c42a2a] shrink-0" />
              <span>{logoutNotice}</span>
            </div>
          )}

          {error && (
            <div className="mb-6 px-4 py-3 border border-[#c42a2a] bg-[#1a0809] text-[13px] text-[#f0ece9]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2"
              >
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="client@domain.com"
                className="w-full h-11 px-4 bg-[#1a1515] border border-[#2a2424] focus:border-[#c42a2a] outline-none text-[14px] text-white transition-colors"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="login-password"
                  className="text-[11px] uppercase tracking-[0.14em] text-[#a89c9c]"
                >
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-[11px] text-[#a89c9c] hover:text-white transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full h-11 pl-4 pr-11 bg-[#1a1515] border border-[#2a2424] focus:border-[#c42a2a] outline-none text-[14px] text-white transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-0 top-0 h-11 w-11 flex items-center justify-center text-[#a89c9c] hover:text-white cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-3 cursor-pointer select-none pt-1">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="w-4 h-4 accent-[#c42a2a]"
              />
              <span className="text-[13px] font-light text-[#a89c9c]">
                Keep my session active for 30 days
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 bg-[#c42a2a] hover:bg-[#a92222] disabled:opacity-60 text-white text-[12px] font-medium uppercase tracking-[0.1em] flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
            >
              <span>{submitting ? 'Authenticating...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-[#2a2424] flex flex-col gap-3 text-[13px]">
            <p className="text-[#a89c9c] font-light">
              New to VANTA R?{' '}
              <Link to="/signup" className="text-white hover:text-[#c42a2a] transition-colors">
                Create a client account
              </Link>
            </p>

            {needsAdminSetup && (
              <Link
                to="/admin-setup"
                className="flex items-center gap-2 text-[12px] text-[#c42a2a] hover:text-white transition-colors pt-1"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Claim initial administrator account</span>
              </Link>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
