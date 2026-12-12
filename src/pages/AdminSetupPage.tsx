import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { apiRequest, setAccessToken } from '../services/api';
import type { UserProfile } from '../types/vanta';

export function AdminSetupPage() {
  const { setUserProfile } = useAuth();
  const navigate = useNavigate();

  const [checking, setChecking] = useState(true);
  const [needsAdminSetup, setNeedsAdminSetup] = useState(false);
  const [requiresSecret, setRequiresSecret] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [setupSecret, setSetupSecret] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiRequest<{ needsAdminSetup: boolean; requiresSecret: boolean }>(
      '/api/auth/admin-status'
    )
      .then((res) => {
        if (!active) return;
        setNeedsAdminSetup(res.needsAdminSetup);
        setRequiresSecret(res.requiresSecret);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Administrator name must be at least 2 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (phone.trim().length < 7) {
      setError('Please provide a valid phone number.');
      return;
    }
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Password must be at least 8 characters and include a letter and a number.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{
        accessToken: string;
        user: UserProfile;
      }>('/api/auth/setup-admin', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
          confirmPassword,
          ...(requiresSecret ? { setupSecret } : {}),
        }),
        skipAuthRefresh: true,
      });

      setAccessToken(res.accessToken);
      setUserProfile(res.user);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to claim admin account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070505] text-white flex flex-col">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-[500px] bg-[#120e0e] border border-[#2a2424] p-8 md:p-10">
          {checking ? (
            <p className="text-[13px] text-[#a89c9c] uppercase tracking-[0.14em]">
              Checking administrator status...
            </p>
          ) : !needsAdminSetup ? (
            <div className="space-y-5">
              <div className="w-10 h-10 bg-[#1a1515] border border-[#2a2424] flex items-center justify-center text-[#c42a2a]">
                <Lock className="w-5 h-5" />
              </div>
              <h1 className="text-[24px] font-light">Administrator Setup Locked</h1>
              <p className="text-[14px] font-light text-[#a89c9c] leading-relaxed">
                A primary administrator account already exists for this VANTA R instance. Please sign in with your administrator credentials or ask an existing admin to elevate your account.
              </p>
              <Link
                to="/login"
                className="inline-flex h-11 px-6 bg-[#c42a2a] hover:bg-[#a92222] text-white text-[12px] uppercase tracking-[0.08em] items-center gap-2 transition-colors"
              >
                <span>Go to Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2.5 text-[#c42a2a] text-[11px] uppercase tracking-[0.2em] mb-2">
                <ShieldCheck className="w-4 h-4" />
                <span>One-Time Bootstrap</span>
              </div>
              <h1 className="text-[28px] font-light tracking-[-0.02em] mb-2">
                Claim Primary Administrator
              </h1>
              <p className="text-[13px] font-light text-[#a89c9c] mb-8">
                Create the initial administrator account to manage VANTA R vehicles, pricing, client builds, and concierge enquiries.
              </p>

              {error && (
                <div className="mb-6 px-4 py-3 border border-[#c42a2a] bg-[#1a0809] text-[13px] text-[#f0ece9]">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Atelier Director"
                    className="w-full h-11 px-4 bg-[#1a1515] border border-[#2a2424] focus:border-[#c42a2a] outline-none text-[14px] text-white"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2">
                      Admin Email
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@vantar.com"
                      className="w-full h-11 px-4 bg-[#1a1515] border border-[#2a2424] focus:border-[#c42a2a] outline-none text-[14px] text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2">
                      Telephone
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+49 89 4120 9800"
                      className="w-full h-11 px-4 bg-[#1a1515] border border-[#2a2424] focus:border-[#c42a2a] outline-none text-[14px] text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 8 chars with letter & number"
                      className="w-full h-11 pl-4 pr-11 bg-[#1a1515] border border-[#2a2424] focus:border-[#c42a2a] outline-none text-[14px] text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-0 top-0 h-11 w-11 flex items-center justify-center text-[#a89c9c] hover:text-white cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2">
                    Confirm Password
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full h-11 px-4 bg-[#1a1515] border border-[#2a2424] focus:border-[#c42a2a] outline-none text-[14px] text-white"
                  />
                </div>

                {requiresSecret && (
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2">
                      Setup Passcode (ADMIN_SETUP_SECRET)
                    </label>
                    <input
                      type="password"
                      required
                      value={setupSecret}
                      onChange={(e) => setSetupSecret(e.target.value)}
                      placeholder="Enter configured setup secret"
                      className="w-full h-11 px-4 bg-[#1a1515] border border-[#2a2424] focus:border-[#c42a2a] outline-none text-[14px] text-white"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-12 mt-2 bg-[#c42a2a] hover:bg-[#a92222] disabled:opacity-60 text-white text-[12px] font-medium uppercase tracking-[0.1em] flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
                >
                  <span>
                    {submitting ? 'Provisioning Admin...' : 'Initialize Administrator'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
