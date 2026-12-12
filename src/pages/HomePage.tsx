
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { VantaCarImage } from '../components/VantaCarImage';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import type { Vehicle } from '../types/vanta';
import { formatCurrency } from '../utils/vantaAssets';

const fallbackPaint = {
  name: 'Crimson',
  finishType: 'Tri-Coat Metallic',
  dot: '#b3171d',
  tone: '#1a0809',
  side: '062437_2a8444f8-f6f6-4207-8a98-89a8abfe8f20',
  top: '062439_5628c6a1-be6d-4042-9ca3-4f1740da7b18',
  priceDelta: 0,
};

export function HomePage() {
  const { logoutNotice, clearLogoutNotice } = useAuth();

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [activeToneIdx, setActiveToneIdx] = useState(0);

  useEffect(() => {
    let active = true;

    apiRequest<{ vehicles: Vehicle[] }>('/api/vehicles')
      .then((res) => {
        if (active) {
          setVehicles(Array.isArray(res?.vehicles) ? res.vehicles : []);
        }
      })
      .catch((error) => {
        console.error('Failed to load vehicles:', error);
        if (active) setVehicles([]);
      });

    return () => {
      active = false;
    };
  }, []);

  const heroVehicle = vehicles[0];

  // Use fallback paint when the vehicle has no colours.
  const heroPaints =
    heroVehicle?.availableColours?.length > 0
      ? heroVehicle.availableColours
      : [fallbackPaint];

  // Prevent invalid colour indexes.
  const activePaint =
    heroPaints[activeToneIdx] ?? heroPaints[0] ?? fallbackPaint;

  return (
    <div className="min-h-screen bg-[#070505] text-white flex flex-col">
      <Navbar transparent />

      {logoutNotice && (
        <div className="fixed top-24 right-6 z-50 bg-[#1a1515] border border-[#342c2c] px-5 py-3.5 flex items-center gap-3 text-[13px] text-[#f0ece9]">
          <CheckCircle2 className="w-4 h-4 text-[#c42a2a] shrink-0" />
          <span>{logoutNotice}</span>
          <button
            type="button"
            onClick={clearLogoutNotice}
            className="text-[#a89c9c] hover:text-white ml-2 cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Hero Stage */}
      <section
        className="relative min-h-[92vh] flex flex-col justify-between pt-28 pb-12 px-6 md:px-12 overflow-hidden transition-colors duration-700"
        style={{ backgroundColor: activePaint.tone || '#1a0809' }}
      >
        <div className="max-w-[1440px] w-full mx-auto relative z-10 pt-6 md:pt-10 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="max-w-xl">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#a89c9c] mb-4">
              Series I Carbon Architecture
            </p>

            <h1 className="text-[clamp(2.5rem,5vw,4.5rem)] font-light tracking-[-0.02em] leading-[1.06] text-white [text-wrap:balance]">
              Sculpted in carbon. Calibrated for velocity.
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/configurator"
              className="h-12 px-8 bg-[#c42a2a] hover:bg-[#a92222] text-white text-[12px] font-medium tracking-[0.08em] uppercase inline-flex items-center gap-3 transition-colors"
            >
              <span>Configure Your VANTA R</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/models"
              className="h-12 px-7 border border-[#4a3e3e] hover:border-white text-[#e8e2e0] text-[12px] tracking-[0.08em] uppercase inline-flex items-center transition-colors"
            >
              Explore Models
            </Link>
          </div>
        </div>

        {/* Iconic Car Side Profile */}
        <div className="max-w-[1280px] w-full mx-auto my-auto py-4">
          <VantaCarImage
            assetId={activePaint.side || fallbackPaint.side}
            alt={`VANTA R in ${activePaint.name || 'Crimson'}`}
            width={2688}
            tone={activePaint.tone || fallbackPaint.tone}
            mode="side"
            className="w-full aspect-[16/9] max-h-[54vh]"
          />
        </div>

        {/* Bottom Hero Strip */}
        <div className="max-w-[1440px] w-full mx-auto relative z-10 border-t border-white/10 pt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-6 flex-wrap">
            <span className="text-[11px] uppercase tracking-[0.16em] text-[#a89c9c]">
              Atelier Finish
            </span>

            <div className="flex items-center gap-4">
              {heroPaints.map((p, idx) => (
                <button
                  key={`${p.name}-${idx}`}
                  type="button"
                  onClick={() => setActiveToneIdx(idx)}
                  className="flex items-center gap-2.5 group cursor-pointer"
                >
                  <span
                    className={`w-5 h-5 rounded-full transition-transform ${
                      activeToneIdx === idx
                        ? 'ring-2 ring-white ring-offset-2 ring-offset-[#070505] scale-110'
                        : 'opacity-70 group-hover:opacity-100'
                    }`}
                    style={{ backgroundColor: p.dot || '#b3171d' }}
                  />

                  <span
                    className={`text-[13px] ${
                      activeToneIdx === idx
                        ? 'text-white'
                        : 'text-[#a89c9c]'
                    }`}
                  >
                    {p.name || 'Crimson'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-8 md:gap-14 tabular-nums">
            <div>
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#a89c9c]">
                Peak Output
              </p>
              <p className="text-[20px] font-light text-white mt-1">
                {heroVehicle?.specifications?.horsepower || '1,020 hp'}
              </p>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#a89c9c]">
                0–100 km/h
              </p>
              <p className="text-[20px] font-light text-white mt-1">
                {heroVehicle?.specifications?.zeroToSixty || '2.1 s'}
              </p>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#a89c9c]">
                Starting At
              </p>
              <p className="text-[20px] font-light text-white mt-1">
                {formatCurrency(heroVehicle?.basePrice || 189000)}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Explore Models Section */}
      <section className="bg-[#0b0909] border-t border-[#2a2424] py-24 px-6 md:px-12">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#c42a2a] mb-3">
                The Collection
              </p>

              <h2 className="text-[clamp(1.75rem,3vw,2.75rem)] font-light tracking-[-0.01em] text-white">
                Three expressions of the VANTA R chassis.
              </h2>
            </div>

            <Link
              to="/models"
              className="text-[12px] uppercase tracking-[0.14em] text-[#a89c9c] hover:text-white inline-flex items-center gap-2 transition-colors"
            >
              <span>View Full Lineup</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {vehicles.map((car) => (
              <div
                key={car._id}
                className="bg-[#141010] border border-[#2a2424] flex flex-col justify-between group hover:border-[#4a3e3e] transition-colors"
              >
                <div>
                  <VantaCarImage
                    assetId={car.images?.heroSide || fallbackPaint.side}
                    alt={car.name || 'VANTA R'}
                    width={1600}
                    tone={
                      car.availableColours?.[0]?.tone ||
                      fallbackPaint.tone
                    }
                    mode="side"
                    className="w-full aspect-[16/10]"
                  />

                  <div className="p-7">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#a89c9c]">
                      {car.model}
                    </p>

                    <div className="flex items-baseline justify-between gap-4 mt-2">
                      <h3 className="text-[22px] font-light text-white">
                        {car.name}
                      </h3>

                      <span className="text-[16px] font-light text-[#f0ece9] tabular-nums">
                        {formatCurrency(car.basePrice)}
                      </span>
                    </div>

                    <p className="text-[13px] font-light text-[#a89c9c] leading-relaxed mt-3">
                      {car.tagline}
                    </p>

                    <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-[#2a2424] tabular-nums">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.12em] text-[#786e6e]">
                          Power
                        </p>
                        <p className="text-[13px] text-white mt-1">
                          {car.specifications?.horsepower || '—'}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] uppercase tracking-[0.12em] text-[#786e6e]">
                          Range
                        </p>
                        <p className="text-[13px] text-white mt-1">
                          {car.specifications?.range || '—'}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] uppercase tracking-[0.12em] text-[#786e6e]">
                          0–100
                        </p>
                        <p className="text-[13px] text-white mt-1">
                          {car.specifications?.zeroToSixty || '—'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-7 pb-7 flex items-center gap-3">
                  <Link
                    to={`/configurator/${car.slug}`}
                    className="flex-1 h-11 bg-[#f0ece9] hover:bg-white text-[#1c1717] text-[12px] font-medium tracking-[0.06em] flex items-center justify-center transition-colors"
                  >
                    Configure
                  </Link>

                  <Link
                    to={`/models/${car.slug}`}
                    className="h-11 px-5 border border-[#342c2c] hover:border-[#a89c9c] text-[#e8e2e0] text-[12px] flex items-center justify-center transition-colors"
                  >
                    Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Craftsmanship & Interior Materiality */}
      <section className="bg-[#f0ece9] text-[#342c2c] py-24 px-6 md:px-12">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-6">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#c42a2a] font-medium">
              Bespoke Craftsmanship
            </p>

            <h2 className="text-[clamp(1.85rem,3vw,2.75rem)] font-light leading-tight text-[#1c1717] [text-wrap:balance]">
              Every stitch, forged spoke, and carbon weave commissioned to order.
            </h2>

            <p className="text-[15px] font-light leading-relaxed text-[#5c524f]">
              Choose from five tactile cabin environments—from autoclave
              racing carbon buckets to hand-selected Nappa leather and
              Alcantara track trims—paired with three forged aluminium
              wheel architectures.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="border border-[#dcd5d1] bg-[#f6f3f1] p-5">
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#8c827f]">
                  Chassis
                </p>
                <p className="text-[16px] text-[#342c2c] mt-1.5">
                  900V Carbon Monocoque
                </p>
              </div>

              <div className="border border-[#dcd5d1] bg-[#f6f3f1] p-5">
                <p className="text-[10px] uppercase tracking-[0.14em] text-[#8c827f]">
                  Braking
                </p>
                <p className="text-[16px] text-[#342c2c] mt-1.5">
                  420 mm Carbon Ceramic
                </p>
              </div>
            </div>

            <div className="pt-2">
              <Link
                to="/configurator"
                className="h-12 px-8 bg-[#c42a2a] hover:bg-[#a92222] text-white text-[12px] font-medium tracking-[0.08em] uppercase inline-flex items-center gap-3 transition-colors"
              >
                <span>Open Interactive Studio</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <VantaCarImage
              assetId="062440_a0501d36-5f4e-4989-a442-0e135e3a190c"
              alt="VANTA R Carbon Fibre Racing Cockpit"
              width={1600}
              tone="#141010"
              mode="interior"
              className="aspect-[4/3] sm:col-span-2"
            />

            <VantaCarImage
              assetId="062625_5d775aee-fd95-44ed-9bb3-0bcf480e6b33"
              alt="Nappa Leather Luxury Interior"
              width={1200}
              tone="#141010"
              mode="interior"
              className="aspect-[4/3]"
            />

            <VantaCarImage
              assetId="062546_1bcd073a-21dc-4136-8987-3b376b5aa645"
              alt="Alcantara Track Package Cabin"
              width={1200}
              tone="#141010"
              mode="interior"
              className="aspect-[4/3]"
            />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
