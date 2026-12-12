import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { apiRequest } from '../services/api';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [previewToken, setPreviewToken] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setPreviewToken(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{
        message: string;
        previewResetToken?: string;
      }>('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim() }),
      });
      setMessage(res.message);
      if (res.previewResetToken) {
        setPreviewToken(res.previewResetToken);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to request password reset.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070505] text-white flex flex-col">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-[460px] bg-[#120e0e] border border-[#2a2424] p-8 md:p-10">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] hover:text-white mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Sign In
          </Link>

          <p className="text-[11px] uppercase tracking-[0.2em] text-[#c42a2a] mb-2">
            Credential Recovery
          </p>
          <h1 className="text-[28px] font-light tracking-[-0.02em] mb-2">
            Reset Password
          </h1>
          <p className="text-[13px] font-light text-[#a89c9c] mb-8">
            Enter your client email address to generate a time-limited 15-minute recovery token.
          </p>

          {error && (
            <div className="mb-6 px-4 py-3 border border-[#c42a2a] bg-[#1a0809] text-[13px] text-[#f0ece9]">
              {error}
            </div>
          )}

          {message && (
            <div className="mb-6 px-4 py-4 border border-[#342c2c] bg-[#1a1515] text-[13px] text-[#f0ece9] space-y-3">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#c42a2a] mt-0.5 shrink-0" />
                <span>{message}</span>
              </div>
              {previewToken && (
                <div className="pt-2 border-t border-[#2a2424]">
                  <p className="text-[11px] uppercase tracking-[0.12em] text-[#a89c9c] mb-2">
                    Recovery Token Ready
                  </p>
                  <Link
                    to={`/reset-password?token=${encodeURIComponent(previewToken)}`}
                    className="inline-flex items-center gap-2 text-[12px] text-[#c42a2a] hover:text-white uppercase tracking-[0.08em]"
                  >
                    <span>Proceed to Reset Password</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label
                htmlFor="forgot-email"
                className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2"
              >
                Registered Email
              </label>
              <input
                id="forgot-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="client@domain.com"
                className="w-full h-11 px-4 bg-[#1a1515] border border-[#2a2424] focus:border-[#c42a2a] outline-none text-[14px] text-white transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 bg-[#c42a2a] hover:bg-[#a92222] disabled:opacity-60 text-white text-[12px] font-medium uppercase tracking-[0.1em] flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
            >
              <span>{submitting ? 'Generating Token...' : 'Request Reset Link'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#2a2424] text-[12px] text-[#a89c9c]">
            Already have a reset token?{' '}
            <Link
              to="/reset-password"
              className="text-white hover:text-[#c42a2a] transition-colors"
            >
              Enter token manually
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
