import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { VantaCarImage } from '../components/VantaCarImage';
import { apiRequest } from '../services/api';
import type { Vehicle } from '../types/vanta';
import { formatCurrency } from '../utils/vantaAssets';

export function ModelsPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    let active = true;
    apiRequest<{ vehicles: Vehicle[] }>('/api/vehicles')
      .then((res) => {
        if (active) setVehicles(res.vehicles);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load models.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered =
    filter === 'all'
      ? vehicles
      : vehicles.filter((v) => v.model.toLowerCase().includes(filter));

  return (
    <div className="min-h-screen bg-[#070505] text-white flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 md:px-12 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-[#2a2424]">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#c42a2a] mb-3">
              Model Range
            </p>
            <h1 className="text-[clamp(2rem,4vw,3.25rem)] font-light tracking-[-0.02em]">
              VANTA R Lineup
            </h1>
          </div>

          <div className="flex items-center bg-[#2a2525] p-1">
            {[
              { id: 'all', label: 'All Series' },
              { id: 'coupe', label: 'Coupe' },
              { id: 'tourer', label: 'Grand Tourer' },
              { id: 'track', label: 'Track Special' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-4 py-2 text-[11px] uppercase tracking-[0.08em] transition-colors cursor-pointer whitespace-nowrap ${
                  filter === tab.id
                    ? 'bg-[#f0ece9] text-[#1c1717] font-medium'
                    : 'text-[#e8e2e0] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-24 text-center text-[#a89c9c] text-sm tracking-[0.14em] uppercase">
            Loading Vehicle Lineup
          </div>
        ) : error ? (
          <div className="py-16 border border-[#c42a2a] bg-[#1a0809] p-8 text-center text-[#f0ece9]">
            {error}
          </div>
        ) : (
          <div className="space-y-12 mt-12">
            {filtered.map((car, index) => (
              <article
                key={car._id}
                className="grid grid-cols-1 lg:grid-cols-12 border border-[#2a2424] bg-[#0e0b0b]"
              >
                <div className="lg:col-span-7 flex items-center justify-center p-6 md:p-10"
                  style={{ backgroundColor: car.availableColours[0]?.tone || '#1a0809' }}
                >
                  <VantaCarImage
                    assetId={car.images.heroSide}
                    alt={car.name}
                    width={2000}
                    tone={car.availableColours[0]?.tone || '#1a0809'}
                    mode="side"
                    className="w-full aspect-[16/9]"
                  />
                </div>

                <div className="lg:col-span-5 p-8 md:p-10 flex flex-col justify-between gap-8">
                  <div>
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-[#a89c9c]">
                      <span>0{index + 1} · {car.model}</span>
                      <span className="tabular-nums text-[#f0ece9]">
                        From {formatCurrency(car.basePrice)}
                      </span>
                    </div>

                    <h2 className="text-[30px] font-light text-white mt-3">{car.name}</h2>
                    <p className="text-[14px] font-light text-[#a89c9c] leading-relaxed mt-3">
                      {car.description}
                    </p>

                    <div className="grid grid-cols-2 gap-4 mt-8 pt-6 border-t border-[#2a2424] tabular-nums">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.12em] text-[#786e6e]">
                          Output
                        </p>
                        <p className="text-[15px] text-white mt-1">
                          {car.specifications.horsepower}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.12em] text-[#786e6e]">
                          0–100 km/h
                        </p>
                        <p className="text-[15px] text-white mt-1">
                          {car.specifications.zeroToSixty}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.12em] text-[#786e6e]">
                          Top Speed
                        </p>
                        <p className="text-[15px] text-white mt-1">
                          {car.specifications.topSpeed}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.12em] text-[#786e6e]">
                          Range
                        </p>
                        <p className="text-[15px] text-white mt-1">
                          {car.specifications.range}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <Link
                      to={`/configurator/${car.slug}`}
                      className="flex-1 h-12 bg-[#c42a2a] hover:bg-[#a92222] text-white text-[12px] font-medium tracking-[0.08em] uppercase flex items-center justify-center gap-2 transition-colors"
                    >
                      <span>Configure Now</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      to={`/models/${car.slug}`}
                      className="h-12 px-6 border border-[#342c2c] hover:border-white text-[#e8e2e0] text-[12px] tracking-[0.06em] uppercase flex items-center justify-center transition-colors"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
