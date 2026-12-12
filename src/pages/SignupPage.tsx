import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

export function SignupPage() {
  const { user, signup } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath =
    (location.state as { from?: string } | null)?.from || '/dashboard';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      navigate(fromPath, { replace: true });
    }
  }, [user, navigate, fromPath]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (phone.trim().length < 7) {
      setError('Please enter a valid telephone number.');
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
      await signup({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        confirmPassword,
      });
      navigate(fromPath, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070505] text-white flex flex-col">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-[500px] bg-[#120e0e] border border-[#2a2424] p-8 md:p-10">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#c42a2a] mb-2">
            Private Registration
          </p>
          <h1 className="text-[28px] font-light tracking-[-0.02em] mb-2">
            Create VANTA R Account
          </h1>
          <p className="text-[13px] font-light text-[#a89c9c] mb-8">
            Save bespoke builds, compare track specifications, and request allocation slots.
          </p>

          {error && (
            <div className="mb-6 px-4 py-3 border border-[#c42a2a] bg-[#1a0809] text-[13px] text-[#f0ece9]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="signup-name"
                className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2"
              >
                Full Name
              </label>
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alexander Mercer"
                className="w-full h-11 px-4 bg-[#1a1515] border border-[#2a2424] focus:border-[#c42a2a] outline-none text-[14px] text-white transition-colors"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2"
                >
                  Email Address
                </label>
                <input
                  id="signup-email"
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
                <label
                  htmlFor="signup-phone"
                  className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2"
                >
                  Phone Number
                </label>
                <input
                  id="signup-phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+49 89 4120 9800"
                  className="w-full h-11 px-4 bg-[#1a1515] border border-[#2a2424] focus:border-[#c42a2a] outline-none text-[14px] text-white transition-colors"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="signup-password"
                className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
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
                htmlFor="signup-confirm"
                className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2"
              >
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="signup-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat your password"
                  className="w-full h-11 pl-4 pr-11 bg-[#1a1515] border border-[#2a2424] focus:border-[#c42a2a] outline-none text-[14px] text-white transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute right-0 top-0 h-11 w-11 flex items-center justify-center text-[#a89c9c] hover:text-white cursor-pointer"
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirm ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 mt-2 bg-[#c42a2a] hover:bg-[#a92222] disabled:opacity-60 text-white text-[12px] font-medium uppercase tracking-[0.1em] flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
            >
              <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-[#2a2424] text-[13px] font-light text-[#a89c9c]">
            Already registered with VANTA R?{' '}
            <Link to="/login" className="text-white hover:text-[#c42a2a] transition-colors">
              Sign in here
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
