import { useState } from 'react';
import { ArtworkConfig } from '../types/music';

interface ArtworkProps {
  artwork: ArtworkConfig;
  alt: string;
  className?: string;
  roundedClass?: string;
  showMonogram?: boolean;
}

function GeometricMotif({ artwork, showMonogram }: { artwork: ArtworkConfig; showMonogram: boolean }) {
  const { motif, accent, monogram } = artwork;
  return (
    <div className="relative h-full w-full overflow-hidden">
      <svg
        viewBox="0 0 200 200"
        className="h-full w-full opacity-90"
        aria-hidden="true"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <radialGradient id={`glow-${monogram}-${motif}`} cx="70%" cy="28%" r="72%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.45" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="200" height="200" fill={`url(#glow-${monogram}-${motif})`} />

        {motif === 'rings' && (
          <g fill="none" stroke={accent} strokeOpacity="0.32" strokeWidth="1.2">
            <circle cx="100" cy="100" r="30" />
            <circle cx="100" cy="100" r="48" />
            <circle cx="100" cy="100" r="66" />
            <circle cx="100" cy="100" r="84" />
            <circle cx="100" cy="100" r="102" strokeOpacity="0.16" />
          </g>
        )}

        {motif === 'vinyl' && (
          <g>
            <circle cx="122" cy="104" r="76" fill="#090912" fillOpacity="0.55" />
            <g fill="none" stroke={accent} strokeOpacity="0.26" strokeWidth="1">
              <circle cx="122" cy="104" r="62" />
              <circle cx="122" cy="104" r="50" />
              <circle cx="122" cy="104" r="38" />
            </g>
            <circle cx="122" cy="104" r="21" fill={accent} fillOpacity="0.28" />
            <circle cx="122" cy="104" r="5" fill="#090912" />
          </g>
        )}

        {motif === 'wave' && (
          <g fill="none" stroke={accent} strokeWidth="1.6" strokeOpacity="0.38">
            <path d="M-10 120 Q 40 60 100 112 T 210 102" />
            <path d="M-10 136 Q 48 82 108 128 T 210 118" strokeOpacity="0.28" />
            <path d="M-10 152 Q 56 104 116 144 T 210 134" strokeOpacity="0.18" />
            <path d="M-10 104 Q 32 40 92 94 T 210 86" strokeOpacity="0.22" />
          </g>
        )}

        {motif === 'prism' && (
          <g fill="none" stroke={accent} strokeWidth="1.2" strokeOpacity="0.32">
            <polygon points="100,26 168,148 32,148" fill={accent} fillOpacity="0.08" />
            <polygon points="100,48 150,140 50,140" strokeOpacity="0.24" />
            <line x1="0" y1="120" x2="200" y2="68" strokeOpacity="0.26" />
          </g>
        )}

        {motif === 'horizon' && (
          <g>
            <circle cx="100" cy="108" r="44" fill={accent} fillOpacity="0.2" />
            <line x1="0" y1="118" x2="200" y2="118" stroke={accent} strokeOpacity="0.4" strokeWidth="1" />
            <line x1="0" y1="130" x2="200" y2="130" stroke={accent} strokeOpacity="0.26" strokeWidth="1" />
            <line x1="0" y1="145" x2="200" y2="145" stroke={accent} strokeOpacity="0.18" strokeWidth="1" />
            <line x1="0" y1="164" x2="200" y2="164" stroke={accent} strokeOpacity="0.12" strokeWidth="1" />
          </g>
        )}

        {motif === 'grid' && (
          <g stroke={accent} strokeOpacity="0.2" strokeWidth="1">
            <line x1="40" y1="0" x2="40" y2="200" />
            <line x1="80" y1="0" x2="80" y2="200" />
            <line x1="120" y1="0" x2="120" y2="200" />
            <line x1="160" y1="0" x2="160" y2="200" />
            <line x1="0" y1="50" x2="200" y2="50" />
            <line x1="0" y1="100" x2="200" y2="100" />
            <line x1="0" y1="150" x2="200" y2="150" />
            <rect x="80" y="50" width="80" height="50" fill={accent} fillOpacity="0.14" stroke="none" />
          </g>
        )}
      </svg>

      {showMonogram && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span
            className="font-display text-2xl font-semibold tracking-wider text-white/90 select-none"
            style={{ fontSize: 'clamp(1rem, 22%, 2.25rem)' }}
          >
            {monogram}
          </span>
        </div>
      )}
    </div>
  );
}

export function Artwork({
  artwork,
  alt,
  className = '',
  roundedClass = 'rounded-xl',
  showMonogram = true,
}: ArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const showImage = Boolean(artwork.image) && !imgFailed;

  return (
    <div
      className={`relative overflow-hidden select-none shrink-0 ${roundedClass} ${className}`}
      style={{
        background: `linear-gradient(145deg, ${artwork.gradientFrom} 0%, ${artwork.gradientTo} 100%)`,
      }}
    >
      {showImage ? (
        <img
          src={artwork.image}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        <GeometricMotif artwork={artwork} showMonogram={showMonogram} />
      )}
      <div
        className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/10"
        aria-hidden="true"
      />
    </div>
  );
}
