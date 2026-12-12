import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';

export function ContactPage() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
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
    if (subject.trim().length < 3) {
      setError('Please provide an enquiry subject.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please share at least 10 characters in your message.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/contact', {
        method: 'POST',
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      setSuccess(res.message);
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send your enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070505] text-white flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 md:px-12 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#c42a2a] mb-3">
              Private Concierge
            </p>
            <h1 className="text-[clamp(2rem,3.5vw,3rem)] font-light tracking-[-0.02em]">
              Speak with the VANTA R Atelier.
            </h1>
            <p className="text-[14px] font-light text-[#a89c9c] leading-relaxed mt-4">
              Arrange a private viewing, discuss bespoke paint-to-sample commissions, or schedule a track engineering consultation with our specialists.
            </p>
          </div>

          <div className="space-y-4 border-t border-[#2a2424] pt-8">
            <div className="flex items-start gap-4">
              <Mail className="w-4 h-4 text-[#c42a2a] mt-1 shrink-0" />
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#a89c9c]">
                  Direct Email
                </p>
                <p className="text-[15px] font-light mt-1">concierge@vantar-automotive.com</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Phone className="w-4 h-4 text-[#c42a2a] mt-1 shrink-0" />
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#a89c9c]">
                  Atelier Telephone
                </p>
                <p className="text-[15px] font-light mt-1">+49 89 4120 9800</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <MapPin className="w-4 h-4 text-[#c42a2a] mt-1 shrink-0" />
              <div>
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#a89c9c]">
                  Flagship Commissioning Studio
                </p>
                <p className="text-[15px] font-light mt-1">
                  Maximilianstraße 48, 80539 Munich
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-[#120e0e] border border-[#2a2424] p-8 md:p-10">
          <h2 className="text-[20px] font-light mb-6">Submit an Enquiry</h2>

          {error && (
            <div className="mb-6 px-4 py-3 border border-[#c42a2a] bg-[#1a0809] text-[13px] text-[#f0ece9]">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-6 px-4 py-3 border border-[#3a3434] bg-[#1c1717] text-[13px] text-[#f0ece9] flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#c42a2a] shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 px-4 bg-[#1c1616] border border-[#2a2424] text-[14px] text-white focus:outline-none focus:border-[#c42a2a]"
                  placeholder="Alex Mercer"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 px-4 bg-[#1c1616] border border-[#2a2424] text-[14px] text-white focus:outline-none focus:border-[#c42a2a]"
                  placeholder="client@domain.com"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-11 px-4 bg-[#1c1616] border border-[#2a2424] text-[14px] text-white focus:outline-none focus:border-[#c42a2a]"
                  placeholder="+1 310 555 0194"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full h-11 px-4 bg-[#1c1616] border border-[#2a2424] text-[14px] text-white focus:outline-none focus:border-[#c42a2a]"
                  placeholder="Private Allocation / Test Drive"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2">
                Message
              </label>
              <textarea
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-4 bg-[#1c1616] border border-[#2a2424] text-[14px] text-white focus:outline-none focus:border-[#c42a2a] resize-none"
                placeholder="Share your preferred VANTA R model, commissioning timeline, or questions..."
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="h-12 px-8 bg-[#c42a2a] hover:bg-[#a92222] disabled:opacity-60 text-white text-[12px] font-medium tracking-[0.08em] uppercase transition-colors cursor-pointer"
            >
              {submitting ? 'Sending Enquiry...' : 'Send Concierge Enquiry'}
            </button>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
