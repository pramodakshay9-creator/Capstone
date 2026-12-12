import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Edit3, GitCompare, Plus, Trash2, X } from 'lucide-react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { VantaCarImage } from '../components/VantaCarImage';
import { apiRequest } from '../services/api';
import type { SavedConfiguration, Vehicle } from '../types/vanta';
import { formatCurrency } from '../utils/vantaAssets';

export function ConfigurationsPage() {
  const [configs, setConfigs] = useState<SavedConfiguration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompare, setShowCompare] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest<{ configurations: SavedConfiguration[] }>('/api/configurations')
      .then((res) => {
        if (active) setConfigs(res.configurations);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load saved builds.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setError(null);
    try {
      await apiRequest(`/api/configurations/${id}`, { method: 'DELETE' });
      setConfigs((prev) => prev.filter((c) => c._id !== id));
      setCompareIds((prev) => prev.filter((cid) => cid !== id));
      setConfirmDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete configuration.');
    } finally {
      setDeletingId(null);
    }
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const comparedConfigs = configs.filter((c) => compareIds.includes(c._id));

  return (
    <div className="min-h-screen bg-[#070505] text-white flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 md:px-12 py-14 space-y-10">
        <div className="border-b border-[#2a2424] pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#c42a2a] mb-2">
              Private Garage
            </p>
            <h1 className="text-[clamp(2rem,3.5vw,3rem)] font-light tracking-[-0.02em]">
              My Configurations
            </h1>
            <p className="text-[14px] font-light text-[#a89c9c] mt-2">
              Inspect saved specifications, resume editing in the atelier configurator, or compare up to three builds side-by-side.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {compareIds.length >= 2 && (
              <button
                type="button"
                onClick={() => setShowCompare((v) => !v)}
                className="h-11 px-5 bg-[#2a2525] hover:bg-[#342c2c] text-white text-[12px] uppercase tracking-[0.08em] inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <GitCompare className="w-4 h-4 text-[#c42a2a]" />
                <span>
                  {showCompare ? 'Hide Comparison' : `Compare Builds (${compareIds.length})`}
                </span>
              </button>
            )}
            <Link
              to="/configurator"
              className="h-11 px-6 bg-[#c42a2a] hover:bg-[#a92222] text-white text-[12px] font-medium uppercase tracking-[0.08em] inline-flex items-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>New Commission</span>
            </Link>
          </div>
        </div>

        {error && (
          <div className="px-4 py-3 border border-[#c42a2a] bg-[#1a0809] text-[13px] text-[#f0ece9]">
            {error}
          </div>
        )}

        {/* Side-by-Side Comparison Matrix */}
        {showCompare && comparedConfigs.length >= 2 && (
          <section className="bg-[#120e0e] border border-[#342c2c] p-6 md:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-[#2a2424] pb-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#c42a2a]">
                  Specification Comparison
                </p>
                <h2 className="text-[20px] font-light mt-1">
                  Side-by-Side Build Analysis
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowCompare(false)}
                className="text-[#a89c9c] hover:text-white p-1 cursor-pointer"
                aria-label="Close comparison"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="border-b border-[#2a2424]">
                    <th className="py-3 pr-6 text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] font-normal w-44">
                      Specification
                    </th>
                    {comparedConfigs.map((c) => (
                      <th key={c._id} className="py-3 px-4 font-light text-[16px] text-white min-w-[220px]">
                        {c.title}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2a2424]">
                  <tr>
                    <td className="py-3.5 pr-6 text-[#a89c9c]">Model</td>
                    {comparedConfigs.map((c) => {
                      const v = typeof c.vehicleId === 'object' ? (c.vehicleId as Vehicle) : null;
                      return (
                        <td key={c._id} className="py-3.5 px-4 text-white">
                          {v?.name || 'VANTA R'}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-6 text-[#a89c9c]">Total Commission</td>
                    {comparedConfigs.map((c) => (
                      <td key={c._id} className="py-3.5 px-4 text-[#c42a2a] font-medium tabular-nums">
                        {formatCurrency(c.totalPrice)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-6 text-[#a89c9c]">Powertrain</td>
                    {comparedConfigs.map((c) => (
                      <td key={c._id} className="py-3.5 px-4 text-white">
                        {c.selectedPower?.name || 'Standard'} ({c.selectedPower?.output || '—'})
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-6 text-[#a89c9c]">Aero Calibration</td>
                    {comparedConfigs.map((c) => (
                      <td key={c._id} className="py-3.5 px-4 text-white">
                        {c.selectedAero?.name || 'Standard'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-6 text-[#a89c9c]">Exterior Paint</td>
                    {comparedConfigs.map((c) => (
                      <td key={c._id} className="py-3.5 px-4 text-white">
                        <span className="inline-flex items-center gap-2">
                          <span
                            className="w-3 h-3 rounded-full border border-white/25"
                            style={{ backgroundColor: c.selectedColour.dot }}
                          />
                          <span>
                            {c.selectedColour.name} ({c.selectedColour.finishType})
                          </span>
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-6 text-[#a89c9c]">Forged Wheels</td>
                    {comparedConfigs.map((c) => (
                      <td key={c._id} className="py-3.5 px-4 text-white">
                        {c.selectedWheel.name}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-6 text-[#a89c9c]">Cabin Material</td>
                    {comparedConfigs.map((c) => (
                      <td key={c._id} className="py-3.5 px-4 text-white">
                        {c.selectedInterior.name} ({c.selectedInteriorColour?.name || 'Obsidian'})
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3.5 pr-6 text-[#a89c9c]">Optional Packages</td>
                    {comparedConfigs.map((c) => (
                      <td key={c._id} className="py-3.5 px-4 text-[#e8e2e0]">
                        {c.selectedPackages?.length
                          ? c.selectedPackages.map((p) => p.name).join(', ')
                          : 'None'}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        )}

        {loading ? (
          <div className="bg-[#120e0e] border border-[#2a2424] p-12 text-center text-[13px] text-[#a89c9c] uppercase tracking-[0.14em]">
            Loading Saved Builds...
          </div>
        ) : configs.length === 0 ? (
          <div className="bg-[#120e0e] border border-[#2a2424] p-14 text-center space-y-5">
            <h2 className="text-[24px] font-light">No Saved Configurations</h2>
            <p className="text-[14px] font-light text-[#a89c9c] max-w-md mx-auto">
              Visit the VANTA R configurator to select paint finishes, forged alloy wheels, carbon interiors, and performance packages.
            </p>
            <Link
              to="/configurator"
              className="inline-flex h-12 px-8 bg-[#c42a2a] hover:bg-[#a92222] text-white text-[12px] uppercase tracking-[0.08em] items-center gap-2.5 transition-colors"
            >
              <span>Launch Configurator</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {configs.map((cfg) => {
              const veh =
                typeof cfg.vehicleId === 'object' ? (cfg.vehicleId as Vehicle) : null;
              const isSelectedForCompare = compareIds.includes(cfg._id);

              return (
                <article
                  key={cfg._id}
                  className={`bg-[#120e0e] border transition-colors ${
                    isSelectedForCompare ? 'border-[#c42a2a]' : 'border-[#2a2424]'
                  }`}
                >
                  <div className="relative">
                    <VantaCarImage
                      assetId={cfg.selectedColour.side}
                      alt={cfg.title}
                      width={1400}
                      tone={cfg.selectedColour.tone}
                      mode="side"
                      className="w-full aspect-[16/9]"
                    />
                    <button
                      type="button"
                      onClick={() => toggleCompare(cfg._id)}
                      className={`absolute top-4 right-4 h-8 px-3 text-[11px] uppercase tracking-[0.1em] flex items-center gap-1.5 border transition-colors cursor-pointer ${
                        isSelectedForCompare
                          ? 'bg-[#c42a2a] border-[#c42a2a] text-white'
                          : 'bg-[#070505]/85 border-[#342c2c] text-[#e8e2e0] hover:border-white'
                      }`}
                    >
                      {isSelectedForCompare && <Check className="w-3 h-3" />}
                      <span>{isSelectedForCompare ? 'In Comparison' : 'Compare'}</span>
                    </button>
                  </div>

                  <div className="p-7 space-y-6">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.16em] text-[#a89c9c]">
                          {veh?.name || 'VANTA R'} · Saved{' '}
                          {new Date(cfg.updatedAt).toLocaleDateString()}
                        </p>
                        <h2 className="text-[22px] font-light mt-1">{cfg.title}</h2>
                      </div>
                      <p className="text-[20px] font-light tabular-nums text-white shrink-0">
                        {formatCurrency(cfg.totalPrice)}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-y border-[#2a2424] py-4 text-[13px]">
                      <div>
                        <span className="block text-[11px] uppercase tracking-[0.12em] text-[#a89c9c]">
                          Exterior Paint
                        </span>
                        <span className="mt-1 inline-flex items-center gap-2 text-white">
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: cfg.selectedColour.dot }}
                          />
                          {cfg.selectedColour.name}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[11px] uppercase tracking-[0.12em] text-[#a89c9c]">
                          Forged Wheels
                        </span>
                        <span className="mt-1 block text-white">{cfg.selectedWheel.name}</span>
                      </div>
                      <div>
                        <span className="block text-[11px] uppercase tracking-[0.12em] text-[#a89c9c]">
                          Interior Trim
                        </span>
                        <span className="mt-1 block text-white">
                          {cfg.selectedInterior.name} ·{' '}
                          {cfg.selectedInteriorColour?.name || 'Obsidian Stitch'}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[11px] uppercase tracking-[0.12em] text-[#a89c9c]">
                          Power & Aero
                        </span>
                        <span className="mt-1 block text-white truncate">
                          {cfg.selectedPower?.name || 'Standard'} ·{' '}
                          {cfg.selectedAero?.name || 'Standard'}
                        </span>
                      </div>
                    </div>

                    {cfg.selectedPackages && cfg.selectedPackages.length > 0 && (
                      <div className="text-[12px] text-[#a89c9c]">
                        <span className="uppercase tracking-[0.12em] mr-2">Packages:</span>
                        <span className="text-[#e8e2e0]">
                          {cfg.selectedPackages.map((p) => p.name).join(' · ')}
                        </span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <Link
                        to={`/configurator/edit/${cfg._id}`}
                        className="h-10 px-5 bg-[#2a2525] hover:bg-[#342c2c] text-white text-[12px] uppercase tracking-[0.08em] inline-flex items-center gap-2 transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-[#c42a2a]" />
                        <span>Edit in Configurator</span>
                      </Link>

                      {confirmDeleteId === cfg._id ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={deletingId === cfg._id}
                            onClick={() => handleDelete(cfg._id)}
                            className="h-10 px-4 bg-[#c42a2a] hover:bg-[#a92222] text-white text-[11px] uppercase tracking-[0.08em] cursor-pointer"
                          >
                            {deletingId === cfg._id ? 'Removing...' : 'Confirm Remove'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="h-10 px-3 border border-[#2a2424] text-[#a89c9c] hover:text-white text-[11px] uppercase tracking-[0.08em] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(cfg._id)}
                          className="h-10 px-4 border border-[#2a2424] hover:border-[#c42a2a] text-[#a89c9c] hover:text-[#c42a2a] text-[12px] uppercase tracking-[0.08em] inline-flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
