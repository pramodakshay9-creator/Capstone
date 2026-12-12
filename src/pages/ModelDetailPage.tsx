import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { VantaCarImage } from '../components/VantaCarImage';
import { apiRequest } from '../services/api';
import type { Vehicle } from '../types/vanta';
import { formatCurrency } from '../utils/vantaAssets';

export function ModelDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [selectedPaintIdx, setSelectedPaintIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    apiRequest<{ vehicle: Vehicle }>(`/api/vehicles/${slug}`)
      .then((res) => {
        if (active) setVehicle(res.vehicle);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Vehicle not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070505] text-white flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center text-[#a89c9c] text-xs tracking-[0.18em] uppercase">
          Loading Specifications
        </div>
      </div>
    );
  }

  if (error || !vehicle) {
    return (
      <div className="min-h-screen bg-[#070505] text-white flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center gap-4 p-8">
          <p className="text-[#a89c9c]">{error || 'Model not found.'}</p>
          <Link
            to="/models"
            className="px-6 py-3 border border-[#c42a2a] text-[#c42a2a] text-xs uppercase tracking-widest"
          >
            Back to Models
          </Link>
        </div>
      </div>
    );
  }

  const activePaint = vehicle.availableColours[selectedPaintIdx] || vehicle.availableColours[0];

  return (
    <div className="min-h-screen bg-[#070505] text-white flex flex-col">
      <Navbar />

      {/* Hero Vehicle View */}
      <section
        className="border-b border-[#2a2424] py-12 px-6 md:px-12 transition-colors duration-500"
        style={{ backgroundColor: activePaint.tone }}
      >
        <div className="max-w-[1440px] mx-auto">
          <Link
            to="/models"
            className="inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.12em] text-[#a89c9c] hover:text-white mb-8"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Models</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-6">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#c42a2a]">
                {vehicle.model}
              </p>
              <h1 className="text-[clamp(2.25rem,4vw,3.75rem)] font-light tracking-[-0.02em]">
                {vehicle.name}
              </h1>
              <p className="text-[15px] font-light text-[#d8d0d0] leading-relaxed">
                {vehicle.description}
              </p>

              <div className="pt-2">
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#a89c9c]">
                  Base Commission Price
                </p>
                <p className="text-[28px] font-light text-white tabular-nums mt-1">
                  {formatCurrency(vehicle.basePrice)}
                </p>
              </div>

              <div className="flex items-center gap-3 pt-2">
                {vehicle.availableColours.map((c, idx) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedPaintIdx(idx)}
                    title={c.name}
                    className={`w-7 h-7 rounded-full transition-transform cursor-pointer ${
                      selectedPaintIdx === idx
                        ? 'ring-2 ring-white ring-offset-2 ring-offset-[#070505] scale-110'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: c.dot }}
                  />
                ))}
                <span className="text-[12px] text-[#e8e2e0] ml-2">
                  {activePaint.name} · {activePaint.finishType}
                </span>
              </div>

              <div className="pt-4">
                <Link
                  to={`/configurator/${vehicle.slug}`}
                  className="h-12 px-8 bg-[#c42a2a] hover:bg-[#a92222] text-white text-[12px] font-medium tracking-[0.08em] uppercase inline-flex items-center gap-3 transition-colors"
                >
                  <span>Configure {vehicle.name}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <VantaCarImage
                assetId={activePaint.side}
                alt={`${vehicle.name} in ${activePaint.name}`}
                width={2688}
                tone={activePaint.tone}
                mode="side"
                className="w-full aspect-[16/9]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Technical Specifications */}
      <section className="max-w-[1440px] w-full mx-auto px-6 md:px-12 py-20">
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#c42a2a] mb-3">
          Engineering Data
        </p>
        <h2 className="text-[28px] font-light mb-10">Technical Specifications</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
          {[
            { label: 'Peak Power', value: vehicle.specifications.horsepower },
            { label: 'Combined Torque', value: vehicle.specifications.torque },
            { label: '0–100 km/h', value: vehicle.specifications.zeroToSixty },
            { label: 'Maximum Velocity', value: vehicle.specifications.topSpeed },
            { label: 'WLTP Est. Range', value: vehicle.specifications.range },
            { label: 'Drivetrain', value: vehicle.specifications.drivetrain },
            { label: 'Dry Curb Weight', value: vehicle.specifications.weight },
            { label: 'Architecture', value: vehicle.specifications.architecture },
          ].map((item) => (
            <div
              key={item.label}
              className="bg-[#141010] border border-[#2a2424] p-6"
            >
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#a89c9c]">
                {item.label}
              </p>
              <p className="text-[18px] font-light text-white mt-2">{item.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Top View & Available Customizations (Light Band) */}
      <section className="bg-[#f0ece9] text-[#342c2c] py-20 px-6 md:px-12">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5">
            <img
              src={`https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(
                `https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261205_${activePaint.top}.png`
              )}&w=2000&q=85`}
              alt={`${vehicle.name} overhead profile`}
              referrerPolicy="no-referrer"
              className="w-full object-contain"
              style={{
                WebkitMaskImage:
                  'radial-gradient(closest-side,#000 88%,transparent 100%)',
                maskImage: 'radial-gradient(closest-side,#000 88%,transparent 100%)',
              }}
            />
          </div>

          <div className="lg:col-span-7 space-y-8">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#c42a2a] font-medium mb-2">
                Commission Options
              </p>
              <h3 className="text-[28px] font-light text-[#1c1717]">
                Available Bespoke Equipment
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-[#dcd5d1] bg-[#f6f3f1] p-6">
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#8c827f] mb-3">
                  Powertrain Calibrations
                </p>
                <ul className="space-y-2.5 text-[14px]">
                  {vehicle.powerOptions.map((p) => (
                    <li key={p.name} className="flex justify-between gap-2">
                      <span>{p.name}</span>
                      <span className="text-[#8c827f] tabular-nums">
                        {p.priceDelta === 0 ? 'Base' : `+${formatCurrency(p.priceDelta)}`}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border border-[#dcd5d1] bg-[#f6f3f1] p-6">
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#8c827f] mb-3">
                  Forged Aluminium Wheels
                </p>
                <ul className="space-y-2.5 text-[14px]">
                  {vehicle.availableWheels.map((w) => (
                    <li key={w.name} className="flex justify-between gap-2">
                      <span>{w.name}</span>
                      <span className="text-[#8c827f] tabular-nums">
                        {w.priceDelta === 0 ? 'Base' : `+${formatCurrency(w.priceDelta)}`}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border border-[#dcd5d1] bg-[#f6f3f1] p-6 md:col-span-2">
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#8c827f] mb-3">
                  Engineering & Touring Packages
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
                  {vehicle.packages.map((pkg) => (
                    <div key={pkg.id} className="flex justify-between gap-3 border-b border-[#e4dfdc] pb-2">
                      <span>{pkg.name}</span>
                      <span className="text-[#8c827f] tabular-nums shrink-0">
                        +{formatCurrency(pkg.priceDelta)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
