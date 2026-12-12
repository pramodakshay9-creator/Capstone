import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="bg-[#070505] border-t border-[#2a2424] text-[#a89c9c]">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-2 space-y-4">
          <div className="text-[18px] font-light tracking-[0.2em] text-white">VANTA R</div>
          <p className="text-[13px] font-light leading-relaxed max-w-md text-[#a89c9c]">
            Hand-assembled carbon-architecture grand tourers and track instruments. Engineered for zero compromise across continental distance and circuit precision.
          </p>
        </div>

        <div className="space-y-3">
          <p className="text-[10px] uppercase tracking-[0.14em] text-white font-medium">Atelier</p>
          <ul className="space-y-2 text-[13px] font-light">
            <li>
              <Link to="/models" className="hover:text-white transition-colors">
                Vehicle Lineup
              </Link>
            </li>
            <li>
              <Link to="/configurator" className="hover:text-white transition-colors">
                Bespoke Configurator
              </Link>
            </li>
            <li>
              <Link to="/configurations" className="hover:text-white transition-colors">
                My Saved Builds
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-white transition-colors">
                Concierge & Enquiries
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <p className="text-[10px] uppercase tracking-[0.14em] text-white font-medium">Private Client</p>
          <ul className="space-y-2 text-[13px] font-light">
            <li>
              <Link to="/login" className="hover:text-white transition-colors">
                Client Sign In
              </Link>
            </li>
            <li>
              <Link to="/signup" className="hover:text-white transition-colors">
                Commission Account
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="hover:text-white transition-colors">
                Client Dashboard
              </Link>
            </li>
            <li>
              <span className="text-[#786e6e]">concierge@vantar-automotive.com</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#1e1919] px-6 md:px-12 py-5 max-w-[1440px] mx-auto flex flex-col sm:flex-row justify-between items-center gap-3 text-[11px] font-light text-[#786e6e]">
        <span>© {new Date().getFullYear()} VANTA R Automotive Atelier. All rights reserved.</span>
        <span>Munich · Nardò · Geneva</span>
      </div>
    </footer>
  );
}
