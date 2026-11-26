import { useState } from 'react';
import { Crosshair, MapPin } from 'lucide-react';

interface SpatialPin {
  id: string;
  label: string;
  x: number;
  y: number;
  lat: string;
  lng: string;
  queryMs: number;
  matches: number;
}

interface RentsMapPlaygroundProps {
  detailed: boolean;
}

const PINS: SpatialPin[] = [
  {
    id: 'indiranagar',
    label: 'Indiranagar Sector',
    x: 72,
    y: 34,
    lat: '12.9784° N',
    lng: '77.6408° E',
    queryMs: 14.2,
    matches: 38,
  },
  {
    id: 'koramangala',
    label: 'Koramangala 4th',
    x: 58,
    y: 66,
    lat: '12.9352° N',
    lng: '77.6245° E',
    queryMs: 11.8,
    matches: 44,
  },
  {
    id: 'hsr',
    label: 'HSR Layout Zone',
    x: 68,
    y: 79,
    lat: '12.9121° N',
    lng: '77.6446° E',
    queryMs: 12.6,
    matches: 51,
  },
  {
    id: 'cbd',
    label: 'MG Road Central',
    x: 41,
    y: 41,
    lat: '12.9756° N',
    lng: '77.6066° E',
    queryMs: 15.9,
    matches: 27,
  },
  {
    id: 'whitefield',
    label: 'Whitefield Tech Park',
    x: 86,
    y: 48,
    lat: '12.9698° N',
    lng: '77.7500° E',
    queryMs: 13.4,
    matches: 63,
  },
];

export function RentsMapPlayground({ detailed }: RentsMapPlaygroundProps) {
  const [activePin, setActivePin] = useState<SpatialPin>(PINS[0]);
  const [radiusKm, setRadiusKm] = useState<1 | 3 | 5>(3);

  const radiusScale = radiusKm === 1 ? 14 : radiusKm === 3 ? 22 : 30;
  const adjustedLatency = (activePin.queryMs + (radiusKm - 3) * 0.9).toFixed(1);
  const adjustedMatches = Math.round(activePin.matches * (radiusKm / 3));

  return (
    <div className="rounded-xl border border-[#606c38]/35 bg-[#18220f] p-3">
      {detailed && (
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-mono text-[11px] text-[#fefae0]/70">
            <Crosshair className="h-3.5 w-3.5 text-[#dda15e]" />
            <span className="tabular-nums">
              {activePin.lat} · {activePin.lng}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {([1, 3, 5] as const).map((km) => (
              <button
                key={km}
                type="button"
                onClick={() => setRadiusKm(km)}
                className={`rounded-md px-2 py-0.5 font-mono text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                  radiusKm === km
                    ? 'bg-[#606c38] text-[#fefae0]'
                    : 'text-[#fefae0]/55 hover:text-[#fefae0]'
                }`}
              >
                {km}km bbox
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Interactive Geospatial Map */}
      <div className="relative h-40 w-full overflow-hidden rounded-lg border border-[#606c38]/30 bg-[#18220f]">
        <svg className="h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path
            d="M0 22 L100 28 M0 52 L100 48 M0 78 L100 82 M24 0 L28 100 M52 0 L48 100 M78 0 L82 100"
            stroke="rgba(96, 108, 56, 0.28)"
            strokeWidth="0.6"
            fill="none"
          />
          <path
            d="M12 10 Q 45 36, 88 22 M 18 85 Q 55 58, 92 64"
            stroke="rgba(96, 108, 56, 0.45)"
            strokeWidth="0.8"
            fill="none"
          />
          <rect
            x={Math.max(2, activePin.x - radiusScale)}
            y={Math.max(4, activePin.y - radiusScale)}
            width={radiusScale * 2}
            height={radiusScale * 2}
            fill="rgba(221, 161, 94, 0.08)"
            stroke="rgba(221, 161, 94, 0.55)"
            strokeWidth="0.6"
            strokeDasharray="2 1.5"
          />
        </svg>

        {PINS.map((pin) => {
          const isSelected = pin.id === activePin.id;
          return (
            <button
              key={pin.id}
              type="button"
              onMouseEnter={() => setActivePin(pin)}
              onClick={() => setActivePin(pin)}
              style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
              aria-label={`Inspect ${pin.label}`}
              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-md border px-2 py-0.5 font-mono text-[10px] transition-transform ${
                isSelected
                  ? 'z-20 scale-105 border-[#dda15e] bg-[#283618] text-[#fefae0]'
                  : 'z-10 border-[#606c38]/45 bg-[#18220f]/90 text-[#fefae0]/70 hover:border-[#dda15e]/70 hover:text-[#fefae0]'
              }`}
            >
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <MapPin className={`h-2.5 w-2.5 ${isSelected ? 'text-[#dda15e]' : 'text-[#606c38]'}`} />
                {pin.label.split(' ')[0]}
              </span>
            </button>
          );
        })}

        <div className="pointer-events-none absolute bottom-2 left-2 right-2 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#606c38]/40 bg-[#18220f]/90 px-2.5 py-1.5 font-mono text-[11px] tabular-nums backdrop-blur-sm">
          <span className="text-[#fefae0]/85">
            {activePin.label} · {adjustedMatches} listings
          </span>
          <span className="text-[#dda15e]">
            {detailed ? `PostGIS GIST: ${adjustedLatency}ms` : `${adjustedLatency}ms spatial query`}
          </span>
        </div>
      </div>
    </div>
  );
}
