import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, LogOut, Shield, User } from 'lucide-react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import type { UserProfile } from '../types/vanta';

export function ProfilePage() {
  const { user, setUserProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<string | null>(null);
  const [passwordErr, setPasswordErr] = useState<string | null>(null);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileErr(null);
    setProfileMsg(null);

    if (name.trim().length < 2) {
      setProfileErr('Full name must be at least 2 characters.');
      return;
    }
    if (phone.trim().length < 7) {
      setProfileErr('Please provide a valid telephone number.');
      return;
    }

    setSavingProfile(true);
    try {
      const res = await apiRequest<{ message: string; user: UserProfile }>(
        '/api/users/me',
        {
          method: 'PUT',
          body: JSON.stringify({ name: name.trim(), phone: phone.trim() }),
        }
      );
      setUserProfile(res.user);
      setProfileMsg(res.message);
    } catch (err) {
      setProfileErr(err instanceof Error ? err.message : 'Unable to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordErr(null);
    setPasswordMsg(null);

    if (!currentPassword) {
      setPasswordErr('Please enter your current password.');
      return;
    }
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      setPasswordErr('New password must be at least 8 characters and include a letter and a number.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordErr('New passwords do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/users/change-password', {
        method: 'PUT',
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      setPasswordMsg(res.message);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordErr(err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#070505] text-white flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[1180px] w-full mx-auto px-6 md:px-12 py-14 space-y-10">
        <div className="border-b border-[#2a2424] pb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#c42a2a] mb-2">
              Client Account
            </p>
            <h1 className="text-[clamp(2rem,3.5vw,3rem)] font-light tracking-[-0.02em]">
              Profile & Security
            </h1>
            <p className="text-[14px] font-light text-[#a89c9c] mt-2">
              Manage your VANTA R contact details, password credentials, and active session.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="h-11 px-6 border border-[#342c2c] hover:border-[#c42a2a] text-[#e8e2e0] hover:text-[#c42a2a] text-[12px] uppercase tracking-[0.08em] inline-flex items-center gap-2 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Edit Profile */}
          <section className="lg:col-span-6 bg-[#120e0e] border border-[#2a2424] p-8 space-y-6">
            <div className="flex items-center gap-3 border-b border-[#2a2424] pb-4">
              <User className="w-4 h-4 text-[#c42a2a]" />
              <h2 className="text-[18px] font-light">Personal Details</h2>
            </div>

            {profileErr && (
              <div className="px-4 py-3 border border-[#c42a2a] bg-[#1a0809] text-[13px] text-[#f0ece9]">
                {profileErr}
              </div>
            )}
            {profileMsg && (
              <div className="px-4 py-3 border border-[#342c2c] bg-[#1a1515] text-[13px] text-[#f0ece9] flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#c42a2a] shrink-0" />
                <span>{profileMsg}</span>
              </div>
            )}

            <form onSubmit={handleProfileSave} className="space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full h-11 px-4 bg-[#0c0909] border border-[#2a2424] text-[14px] text-[#a89c9c] cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2">
                  Account Role
                </label>
                <div className="h-11 px-4 bg-[#0c0909] border border-[#2a2424] flex items-center text-[13px] uppercase tracking-[0.12em] text-[#e8e2e0]">
                  {user?.role === 'admin' ? 'Administrator' : 'Private Client'}
                </div>
              </div>

              <div>
                <label
                  htmlFor="profile-name"
                  className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2"
                >
                  Full Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 px-4 bg-[#1a1515] border border-[#2a2424] focus:border-[#c42a2a] outline-none text-[14px] text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-phone"
                  className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2"
                >
                  Phone Number
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-11 px-4 bg-[#1a1515] border border-[#2a2424] focus:border-[#c42a2a] outline-none text-[14px] text-white"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="h-11 px-7 bg-[#c42a2a] hover:bg-[#a92222] disabled:opacity-60 text-white text-[12px] font-medium uppercase tracking-[0.08em] transition-colors cursor-pointer"
              >
                {savingProfile ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </section>

          {/* Change Password */}
          <section className="lg:col-span-6 bg-[#120e0e] border border-[#2a2424] p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-[#2a2424] pb-4">
              <div className="flex items-center gap-3">
                <Shield className="w-4 h-4 text-[#c42a2a]" />
                <h2 className="text-[18px] font-light">Change Password</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowPasswords((v) => !v)}
                className="text-[11px] uppercase tracking-[0.12em] text-[#a89c9c] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                {showPasswords ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Hide</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>Show</span>
                  </>
                )}
              </button>
            </div>

            {passwordErr && (
              <div className="px-4 py-3 border border-[#c42a2a] bg-[#1a0809] text-[13px] text-[#f0ece9]">
                {passwordErr}
              </div>
            )}
            {passwordMsg && (
              <div className="px-4 py-3 border border-[#342c2c] bg-[#1a1515] text-[13px] text-[#f0ece9] flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#c42a2a] shrink-0" />
                <span>{passwordMsg}</span>
              </div>
            )}

            <form onSubmit={handlePasswordSave} className="space-y-4">
              <div>
                <label
                  htmlFor="current-password"
                  className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2"
                >
                  Current Password
                </label>
                <input
                  id="current-password"
                  type={showPasswords ? 'text' : 'password'}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full h-11 px-4 bg-[#1a1515] border border-[#2a2424] focus:border-[#c42a2a] outline-none text-[14px] text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="new-password"
                  className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2"
                >
                  New Password
                </label>
                <input
                  id="new-password"
                  type={showPasswords ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min. 8 chars with letter & number"
                  className="w-full h-11 px-4 bg-[#1a1515] border border-[#2a2424] focus:border-[#c42a2a] outline-none text-[14px] text-white"
                />
              </div>

              <div>
                <label
                  htmlFor="confirm-new-password"
                  className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-2"
                >
                  Confirm New Password
                </label>
                <input
                  id="confirm-new-password"
                  type={showPasswords ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full h-11 px-4 bg-[#1a1515] border border-[#2a2424] focus:border-[#c42a2a] outline-none text-[14px] text-white"
                />
              </div>

              <button
                type="submit"
                disabled={savingPassword}
                className="h-11 px-7 bg-[#2a2525] hover:bg-[#342c2c] disabled:opacity-60 text-white text-[12px] font-medium uppercase tracking-[0.08em] transition-colors cursor-pointer"
              >
                {savingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
