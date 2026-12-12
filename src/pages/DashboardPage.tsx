import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Car, Clock, Layers, ShieldCheck, Sliders, User } from 'lucide-react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { VantaCarImage } from '../components/VantaCarImage';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import type { SavedConfiguration, UserProfile, Vehicle } from '../types/vanta';
import { formatCurrency } from '../utils/vantaAssets';

export function DashboardPage() {
  const { user, setUserProfile } = useAuth();
  const [configs, setConfigs] = useState<SavedConfiguration[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<{ user: UserProfile }>('/api/users/me'),
      apiRequest<{ configurations: SavedConfiguration[] }>('/api/configurations'),
    ])
      .then(([meRes, cfgRes]) => {
        if (!active) return;
        setUserProfile(meRes.user);
        setConfigs(cfgRes.configurations);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [setUserProfile]);

  const recentConfigs = configs.slice(0, 3);
  const activities = user?.recentActivities || [];

  return (
    <div className="min-h-screen bg-[#070505] text-white flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 md:px-12 py-14 space-y-12">
        {/* Welcome Header */}
        <section className="border-b border-[#2a2424] pb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#c42a2a] mb-2">
              Private Client Atelier
            </p>
            <h1 className="text-[clamp(2rem,3.5vw,3rem)] font-light tracking-[-0.02em]">
              Welcome back, {user?.name}.
            </h1>
            <p className="text-[14px] font-light text-[#a89c9c] mt-2">
              Review your saved vehicle commissions, resume bespoke specifications, or explore the Series I lineup.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/configurator"
              className="h-11 px-6 bg-[#c42a2a] hover:bg-[#a92222] text-white text-[12px] font-medium uppercase tracking-[0.08em] inline-flex items-center gap-2.5 transition-colors"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Configure New Build</span>
            </Link>
            <Link
              to="/configurations"
              className="h-11 px-6 border border-[#342c2c] hover:border-white text-[#e8e2e0] text-[12px] uppercase tracking-[0.08em] inline-flex items-center gap-2 transition-colors"
            >
              <span>My Configurations</span>
            </Link>
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className="h-11 px-6 bg-[#2a2525] hover:bg-[#342c2c] text-white text-[12px] uppercase tracking-[0.08em] inline-flex items-center gap-2 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#c42a2a]" />
                <span>Admin Console</span>
              </Link>
            )}
          </div>
        </section>

        {/* Overview KPI Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#120e0e] border border-[#2a2424] p-7">
            <div className="flex items-center justify-between text-[#a89c9c] mb-4">
              <span className="text-[11px] uppercase tracking-[0.14em]">Saved Builds</span>
              <Layers className="w-4 h-4 text-[#c42a2a]" />
            </div>
            <p className="text-[34px] font-light tabular-nums">
              {loading ? '—' : configs.length}
            </p>
            <Link
              to="/configurations"
              className="inline-flex items-center gap-1.5 text-[12px] text-[#a89c9c] hover:text-white mt-3"
            >
              <span>Manage garage</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-[#120e0e] border border-[#2a2424] p-7">
            <div className="flex items-center justify-between text-[#a89c9c] mb-4">
              <span className="text-[11px] uppercase tracking-[0.14em]">Account Tier</span>
              <User className="w-4 h-4 text-[#c42a2a]" />
            </div>
            <p className="text-[28px] font-light capitalize">
              {user?.role === 'admin' ? 'Atelier Administrator' : 'Private Client'}
            </p>
            <Link
              to="/profile"
              className="inline-flex items-center gap-1.5 text-[12px] text-[#a89c9c] hover:text-white mt-4"
            >
              <span>Edit profile & security</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-[#120e0e] border border-[#2a2424] p-7">
            <div className="flex items-center justify-between text-[#a89c9c] mb-4">
              <span className="text-[11px] uppercase tracking-[0.14em]">Latest Commission</span>
              <Car className="w-4 h-4 text-[#c42a2a]" />
            </div>
            {recentConfigs[0] ? (
              <>
                <p className="text-[20px] font-light truncate">{recentConfigs[0].title}</p>
                <p className="text-[14px] text-[#c42a2a] tabular-nums mt-1">
                  {formatCurrency(recentConfigs[0].totalPrice)}
                </p>
                <Link
                  to={`/configurator/edit/${recentConfigs[0]._id}`}
                  className="inline-flex items-center gap-1.5 text-[12px] text-[#a89c9c] hover:text-white mt-3"
                >
                  <span>Resume build</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            ) : (
              <>
                <p className="text-[18px] font-light text-[#a89c9c]">No saved builds yet</p>
                <Link
                  to="/configurator"
                  className="inline-flex items-center gap-1.5 text-[12px] text-[#c42a2a] hover:text-white mt-4"
                >
                  <span>Start first commission</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>
        </section>

        {/* Saved Builds Preview & Recent Activity */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 space-y-5">
            <div className="flex items-center justify-between border-b border-[#2a2424] pb-3">
              <h2 className="text-[18px] font-light">Saved Vehicle Configurations</h2>
              <Link
                to="/configurations"
                className="text-[12px] uppercase tracking-[0.1em] text-[#a89c9c] hover:text-white"
              >
                View All
              </Link>
            </div>

            {loading ? (
              <div className="bg-[#120e0e] border border-[#2a2424] p-10 text-[13px] text-[#a89c9c]">
                Loading your garage...
              </div>
            ) : recentConfigs.length === 0 ? (
              <div className="bg-[#120e0e] border border-[#2a2424] p-10 space-y-4">
                <p className="text-[16px] font-light">
                  Your private garage is currently empty.
                </p>
                <p className="text-[13px] text-[#a89c9c] font-light">
                  Commission a VANTA R, VANTA R GT, or VANTA R Apex to store paint, wheel, and interior specifications here.
                </p>
                <Link
                  to="/configurator"
                  className="inline-flex h-10 px-6 bg-[#c42a2a] text-white text-[12px] uppercase tracking-[0.08em] items-center gap-2"
                >
                  <span>Open Configurator</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {recentConfigs.map((cfg) => {
                  const veh =
                    typeof cfg.vehicleId === 'object' ? (cfg.vehicleId as Vehicle) : null;
                  return (
                    <div
                      key={cfg._id}
                      className="bg-[#120e0e] border border-[#2a2424] flex flex-col justify-between"
                    >
                      <VantaCarImage
                        assetId={cfg.selectedColour.side}
                        alt={cfg.title}
                        width={1200}
                        tone={cfg.selectedColour.tone}
                        mode="side"
                        className="w-full aspect-[16/9]"
                      />
                      <div className="p-6 space-y-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-[11px] uppercase tracking-[0.14em] text-[#a89c9c]">
                              {veh?.name || 'VANTA R'}
                            </p>
                            <h3 className="text-[17px] font-light mt-1">{cfg.title}</h3>
                          </div>
                          <span className="text-[15px] font-normal tabular-nums text-white shrink-0">
                            {formatCurrency(cfg.totalPrice)}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 text-[12px] text-[#a89c9c]">
                          <span
                            className="w-3 h-3 rounded-full border border-white/20 shrink-0"
                            style={{ backgroundColor: cfg.selectedColour.dot }}
                          />
                          <span className="truncate">
                            {cfg.selectedColour.name} · {cfg.selectedWheel.name} ·{' '}
                            {cfg.selectedInterior.name}
                          </span>
                        </div>

                        <div className="pt-3 border-t border-[#2a2424] flex items-center justify-between">
                          <Link
                            to={`/configurator/edit/${cfg._id}`}
                            className="text-[12px] uppercase tracking-[0.08em] text-[#c42a2a] hover:text-white transition-colors"
                          >
                            Edit Build
                          </Link>
                          <Link
                            to="/configurations"
                            className="text-[12px] text-[#a89c9c] hover:text-white transition-colors"
                          >
                            Compare
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Activity Timeline */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center justify-between border-b border-[#2a2424] pb-3">
              <h2 className="text-[18px] font-light">Recent Activity</h2>
              <Clock className="w-4 h-4 text-[#a89c9c]" />
            </div>

            <div className="bg-[#120e0e] border border-[#2a2424] divide-y divide-[#2a2424]">
              {activities.length === 0 ? (
                <div className="p-6 text-[13px] text-[#a89c9c]">
                  Recent session events and saved builds will appear here.
                </div>
              ) : (
                activities.slice(0, 8).map((item, idx) => (
                  <div key={`${item.action}-${idx}`} className="p-4 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] font-medium text-white">
                        {item.action}
                      </span>
                      <span className="text-[11px] text-[#a89c9c] tabular-nums">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-[12px] font-light text-[#a89c9c]">{item.detail}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
