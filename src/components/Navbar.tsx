import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, Settings, ShieldCheck, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Navbar({ transparent = false }: { transparent?: boolean }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const navLinks = [
    { to: '/models', label: 'Models' },
    { to: '/configurator', label: 'Configurator' },
    { to: '/configurations', label: 'My Builds' },
    { to: '/contact', label: 'Contact' },
    ...(user?.role === 'admin' ? [{ to: '/admin', label: 'Admin' }] : []),
  ];

  const handleLogout = async () => {
    setProfileMenuOpen(false);
    setMenuOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <header
      className={`w-full z-40 transition-colors ${
        transparent
          ? 'absolute top-0 left-0 right-0 bg-gradient-to-b from-[#070505]/90 via-[#070505]/50 to-transparent'
          : 'sticky top-0 bg-[#070505]/95 backdrop-blur-md border-b border-[#2a2424]'
      }`}
    >
      <div className="max-w-[1440px] mx-auto h-20 px-6 md:px-12 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          className="text-[20px] font-light tracking-[0.2em] text-white whitespace-nowrap shrink-0 hover:opacity-85 transition-opacity"
        >
          VANTA R
        </Link>

        {/* Zone 2: Single-line Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-[12px] tracking-[0.1em] uppercase text-[#a89c9c]">
          {navLinks.map((item) => {
            const active =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b ${
                  active
                    ? 'text-white border-[#c42a2a]'
                    : 'border-transparent hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Account & Primary Action */}
        <div className="hidden md:flex items-center gap-4 shrink-0">
          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="h-10 px-4 bg-[#2a2525] text-[#e8e2e0] text-[12px] flex items-center gap-2.5 hover:bg-[#342c2c] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <User className="w-3.5 h-3.5 text-[#c42a2a]" />
                <span className="max-w-[140px] truncate">{user.name}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#a89c9c]" />
              </button>

              {profileMenuOpen && (
                <div
                  className="absolute right-0 mt-2 w-56 bg-[#1a1515] border border-[#2a2424] py-2 z-50"
                  onMouseLeave={() => setProfileMenuOpen(false)}
                >
                  <div className="px-4 py-2 border-b border-[#2a2424]">
                    <p className="text-[11px] text-[#a89c9c] truncate">{user.email}</p>
                  </div>
                  <Link
                    to="/dashboard"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-[12px] text-[#e8e2e0] hover:bg-[#2a2525] transition-colors"
                  >
                    <Settings className="w-3.5 h-3.5 text-[#a89c9c]" />
                    Client Dashboard
                  </Link>
                  <Link
                    to="/configurations"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-[12px] text-[#e8e2e0] hover:bg-[#2a2525] transition-colors"
                  >
                    <span className="w-3.5 h-3.5 inline-flex items-center justify-center text-[#a89c9c]">·</span>
                    My Configurations
                  </Link>
                  <Link
                    to="/profile"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-[12px] text-[#e8e2e0] hover:bg-[#2a2525] transition-colors"
                  >
                    <User className="w-3.5 h-3.5 text-[#a89c9c]" />
                    Profile & Security
                  </Link>
                  {user.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-[12px] text-[#f0ece9] hover:bg-[#2a2525] transition-colors"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-[#c42a2a]" />
                      Admin Console
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-[12px] text-[#c42a2a] hover:bg-[#2a2525] transition-colors border-t border-[#2a2424] mt-1 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="text-[12px] tracking-[0.08em] uppercase text-[#e8e2e0] hover:text-white transition-colors whitespace-nowrap shrink-0 px-2"
            >
              Sign In
            </Link>
          )}

          <Link
            to="/configurator"
            className="h-10 px-6 border border-[#c42a2a] text-[#c42a2a] hover:bg-[#c42a2a] hover:text-white text-[12px] font-medium tracking-[0.06em] flex items-center justify-center transition-colors whitespace-nowrap shrink-0"
          >
            Configure
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          className="md:hidden p-2 text-white cursor-pointer"
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden bg-[#0e0a0a] border-t border-[#2a2424] px-6 py-5 space-y-4">
          <div className="flex flex-col gap-3">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className="text-[13px] tracking-[0.12em] uppercase text-[#e8e2e0] py-1.5"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="pt-4 border-t border-[#2a2424] flex flex-col gap-3">
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="text-[13px] text-[#a89c9c] py-1"
                >
                  Client Dashboard ({user.name})
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setMenuOpen(false)}
                  className="text-[13px] text-[#a89c9c] py-1"
                >
                  Profile & Security
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-left text-[13px] text-[#c42a2a] py-1 cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <div className="flex items-center gap-4">
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="h-10 px-5 bg-[#2a2525] text-white text-[12px] flex items-center"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMenuOpen(false)}
                  className="h-10 px-5 border border-[#c42a2a] text-[#c42a2a] text-[12px] flex items-center"
                >
                  Create Account
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
