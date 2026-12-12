import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { apiRequest } from '../services/api';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [token, setToken] = useState(searchParams.get('token') || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (token.trim().length < 10) {
      setError('Please provide a valid recovery token.');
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
      const res = await apiRequest<{ message: string }>('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          token: token.trim(),
          password,
          confirmPassword,
        }),
      });
      setSuccess(res.message);
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reset password.');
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
            Credential Recovery
          </p>
          <h1 className="text-[28px] font-light tracking-[-0.02em] mb-2">
            Set New Password
          </h1>
          <p className="text-[13px] font-light text-[#a89c9c] mb-8">
            Confirm your recovery token and choose a new password for your VANTA R account.
          </p>

          {error && (
            <div className="mb-6 px-4 py-3 border border-[#c42a2a] bg-[#1a0809] text-[13px] text-[#f0ece9]">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-6 px-4 py-3 border border-[#342c2c] bg-[#1a1515] text-[13px] text-[#f0ece9] flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#c42a2a] shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="reset-token"
                className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2"
              >
                Recovery Token
              </label>
              <input
                id="reset-token"
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste your time-limited reset token"
                className="w-full h-11 px-4 bg-[#1a1515] border border-[#2a2424] focus:border-[#c42a2a] outline-none text-[13px] font-mono text-white transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="reset-password"
                className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2"
              >
                New Password
              </label>
              <div className="relative">
                <input
                  id="reset-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 chars with letter & number"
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

            <div>
              <label
                htmlFor="reset-confirm"
                className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2"
              >
                Confirm New Password
              </label>
              <input
                id="reset-confirm"
                type={showPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat new password"
                className="w-full h-11 px-4 bg-[#1a1515] border border-[#2a2424] focus:border-[#c42a2a] outline-none text-[14px] text-white transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 mt-2 bg-[#c42a2a] hover:bg-[#a92222] disabled:opacity-60 text-white text-[12px] font-medium uppercase tracking-[0.1em] flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
            >
              <span>{submitting ? 'Updating Password...' : 'Confirm Password Reset'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#2a2424] text-[12px] text-[#a89c9c]">
            Remembered your credentials?{' '}
            <Link to="/login" className="text-white hover:text-[#c42a2a] transition-colors">
              Return to Sign In
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
