import { useState } from 'react';
import { vantaImageUrl } from '../utils/vantaAssets';

export function VantaCarImage({
  assetId,
  alt,
  width = 2000,
  tone = '#1a0809',
  mode = 'side',
  className = '',
}: {
  assetId: string;
  alt: string;
  width?: number;
  tone?: string;
  mode?: 'side' | 'top' | 'interior';
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !assetId) {
    return (
      <div
        className={`flex items-center justify-center border border-[#2a2424] text-[#a89c9c] text-xs tracking-[0.18em] uppercase ${className}`}
        style={{ backgroundColor: tone }}
      >
        VANTA R
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ backgroundColor: tone }}
    >
      <img
        src={vantaImageUrl(assetId, width)}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${
          mode === 'side' ? 'mix-blend-screen' : ''
        }`}
        style={
          mode === 'side'
            ? {
                WebkitMaskImage:
                  'linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent),linear-gradient(transparent,#000 24%,#000 82%,transparent)',
                maskImage:
                  'linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent),linear-gradient(transparent,#000 24%,#000 82%,transparent)',
                WebkitMaskComposite: 'source-in',
                maskComposite: 'intersect',
              }
            : mode === 'top'
              ? {
                  WebkitMaskImage:
                    'radial-gradient(closest-side,#000 86%,transparent 100%)',
                  maskImage:
                    'radial-gradient(closest-side,#000 86%,transparent 100%)',
                }
              : undefined
        }
      />
    </div>
  );
}
