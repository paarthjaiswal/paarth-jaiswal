import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';

interface StationConfig {
  id: string;
  label: string;
  targetSec: number;
  baseSamples: number[];
  oee: string;
}

interface ShopFloorSparklineProps {
  detailed: boolean;
}

const STATIONS: StationConfig[] = [
  {
    id: 'cnc',
    label: 'A1 · CNC',
    targetSec: 42.0,
    baseSamples: [41.2, 40.8, 42.4, 41.0, 39.7, 40.5, 41.8, 40.2, 41.1, 39.9, 40.6, 41.3],
    oee: '96.4%',
  },
  {
    id: 'asm',
    label: 'B2 · Asm',
    targetSec: 36.0,
    baseSamples: [35.4, 36.8, 35.1, 34.9, 36.2, 35.7, 35.0, 37.1, 35.3, 34.8, 35.5, 35.2],
    oee: '94.8%',
  },
  {
    id: 'qa',
    label: 'C4 · QA',
    targetSec: 28.0,
    baseSamples: [27.1, 26.8, 27.5, 28.2, 26.9, 27.0, 26.5, 27.3, 26.7, 27.1, 26.8, 26.6],
    oee: '98.1%',
  },
];

export function ShopFloorSparkline({ detailed }: ShopFloorSparklineProps) {
  const [stationIdx, setStationIdx] = useState(0);
  const [live, setLive] = useState(true);
  const [samples, setSamples] = useState<number[]>(STATIONS[0].baseSamples);

  const station = STATIONS[stationIdx];

  useEffect(() => {
    setSamples(STATIONS[stationIdx].baseSamples);
  }, [stationIdx]);

  useEffect(() => {
    if (!live) return;
    const timer = window.setInterval(() => {
      setSamples((prev) => {
        const last = prev[prev.length - 1];
        const delta = (Math.random() - 0.52) * 1.4;
        const next = Math.max(
          station.targetSec - 4,
          Math.min(station.targetSec + 3, Number((last + delta).toFixed(1)))
        );
        return [...prev.slice(1), next];
      });
    }, 1300);
    return () => window.clearInterval(timer);
  }, [live, station.targetSec]);

  const min = Math.min(...samples, station.targetSec) - 1.5;
  const max = Math.max(...samples, station.targetSec) + 1.5;
  const range = max - min || 1;

  const points = samples
    .map((val, idx) => {
      const x = (idx / (samples.length - 1)) * 220;
      const y = 56 - ((val - min) / range) * 48;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const targetY = 56 - ((station.targetSec - min) / range) * 48;
  const currentVal = samples[samples.length - 1];
  const isOverTarget = currentVal > station.targetSec;

  return (
    <div className="rounded-xl border border-[#606c38]/35 bg-[#18220f] p-3.5">
      {detailed && (
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {STATIONS.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStationIdx(idx)}
                className={`rounded-md px-2 py-0.5 font-mono text-[10px] transition-colors whitespace-nowrap shrink-0 ${
                  idx === stationIdx
                    ? 'bg-[#606c38] text-[#fefae0]'
                    : 'text-[#fefae0]/55 hover:text-[#fefae0]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setLive((v) => !v)}
            aria-label={live ? 'Pause telemetry stream' : 'Resume telemetry stream'}
            className="rounded-md border border-[#606c38]/45 bg-[#283618] p-1 text-[#fefae0]/75 transition-colors hover:border-[#dda15e] hover:text-[#fefae0]"
          >
            {live ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          </button>
        </div>
      )}

      {/* Clean SVG Sparkline */}
      <div className="rounded-lg border border-[#606c38]/30 bg-[#18220f] p-3">
        <svg viewBox="0 0 220 62" className="h-16 w-full overflow-visible">
          <line
            x1="0"
            x2="220"
            y1={targetY}
            y2={targetY}
            stroke="rgba(96, 108, 56, 0.55)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <polyline
            fill="none"
            stroke={isOverTarget ? '#bc6c25' : '#dda15e'}
            strokeWidth="1.85"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={points}
          />
        </svg>
        <div className="mt-2 flex items-center justify-between font-mono text-[11px] tabular-nums">
          <span className={isOverTarget ? 'text-[#bc6c25]' : 'text-[#dda15e]'}>
            Cycle: {currentVal.toFixed(1)}s / {station.targetSec.toFixed(0)}s
          </span>
          <span className="text-[#fefae0]/65">Shift OEE: {station.oee}</span>
        </div>
      </div>
    </div>
  );
}
