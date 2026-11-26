import { useEffect, useState } from 'react';
import { Eye, Scan } from 'lucide-react';

interface CslrPosePlaygroundProps {
  detailed: boolean;
}

const GLOSS_SEQUENCE = [
  { gloss: 'SYSTEM', confidence: 96.8, latency: 27, phase: 0 },
  { gloss: 'BUILD', confidence: 94.2, latency: 29, phase: 1 },
  { gloss: 'DEPLOY', confidence: 97.4, latency: 26, phase: 2 },
  { gloss: 'VERIFY', confidence: 95.6, latency: 28, phase: 3 },
];

export function CslrPosePlayground({ detailed }: CslrPosePlaygroundProps) {
  const [showWireframe, setShowWireframe] = useState(true);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStep((s) => (s + 1) % GLOSS_SEQUENCE.length);
    }, 1800);
    return () => window.clearInterval(timer);
  }, []);

  const current = GLOSS_SEQUENCE[step];

  const handOffsetX = [0, 8, -7, 4][current.phase];
  const handOffsetY = [0, -6, 3, -4][current.phase];
  const spread = [1, 1.25, 0.85, 1.1][current.phase];

  const palmX = 112 + handOffsetX;
  const palmY = 46 + handOffsetY;

  const fingers = [
    { x: palmX - 12 * spread, y: palmY - 12 },
    { x: palmX - 5 * spread, y: palmY - 21 },
    { x: palmX + 2 * spread, y: palmY - 23 },
    { x: palmX + 9 * spread, y: palmY - 19 },
    { x: palmX + 15 * spread, y: palmY - 11 },
  ];

  return (
    <div className="rounded-xl border border-[#606c38]/35 bg-[#18220f] p-3.5">
      {detailed && (
        <div className="mb-2.5 flex items-center justify-between gap-2 text-xs">
          <span className="font-mono text-[11px] text-[#fefae0]/65">
            I3D + MediaPipe (543 pts)
          </span>
          <button
            type="button"
            onClick={() => setShowWireframe((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 font-mono text-[10px] transition-colors whitespace-nowrap shrink-0 ${
              showWireframe
                ? 'border-[#dda15e]/60 bg-[#283618] text-[#dda15e]'
                : 'border-[#606c38]/45 bg-[#283618]/50 text-[#fefae0]/75'
            }`}
          >
            {showWireframe ? <Scan className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
            {showWireframe ? 'Keypoints ON' : 'Silhouette'}
          </button>
        </div>
      )}

      {/* Pose Viewport */}
      <div className="relative overflow-hidden rounded-lg border border-[#606c38]/30 bg-[#18220f]">
        <svg viewBox="0 0 180 86" className="h-24 w-full">
          <path
            d="M0 43 L180 43 M90 0 L90 86"
            stroke="rgba(96, 108, 56, 0.25)"
            strokeWidth="0.75"
          />

          <path
            d="M42 86 C44 60, 56 48, 72 48 C88 48, 96 58, 100 86"
            fill={showWireframe ? 'rgba(254,250,224,0.04)' : 'rgba(254,250,224,0.12)'}
            stroke={showWireframe ? 'rgba(96,108,56,0.5)' : '#606c38'}
            strokeWidth="1"
          />
          <circle
            cx="72"
            cy="30"
            r="12"
            fill={showWireframe ? 'rgba(254,250,224,0.04)' : 'rgba(254,250,224,0.12)'}
            stroke={showWireframe ? 'rgba(96,108,56,0.5)' : '#606c38'}
            strokeWidth="1"
          />

          {showWireframe && (
            <g className="transition-all duration-300">
              <polyline
                points={`54,54 72,52 90,54 102,68 ${palmX},${palmY + 6}`}
                fill="none"
                stroke="#606c38"
                strokeWidth="1.2"
              />
              {[
                [54, 54],
                [72, 52],
                [90, 54],
                [102, 68],
                [palmX, palmY + 6],
              ].map(([kx, ky], idx) => (
                <circle key={idx} cx={kx} cy={ky} r="2.2" fill="#fefae0" />
              ))}

              {fingers.map((tip, idx) => (
                <g key={idx}>
                  <line
                    x1={palmX}
                    y1={palmY + 6}
                    x2={tip.x}
                    y2={tip.y}
                    stroke="#dda15e"
                    strokeWidth="1.15"
                  />
                  <circle
                    cx={(palmX + tip.x) / 2}
                    cy={(palmY + 6 + tip.y) / 2}
                    r="1.4"
                    fill="#bc6c25"
                  />
                  <circle cx={tip.x} cy={tip.y} r="1.8" fill="#fefae0" />
                </g>
              ))}
            </g>
          )}
        </svg>

        <div className="flex items-center justify-between border-t border-[#606c38]/30 bg-[#283618]/50 px-3 py-1.5 font-mono text-[11px] tabular-nums">
          <span className="text-[#fefae0]/85">
            {detailed ? (
              <>
                GLOSS: <strong className="font-medium text-[#dda15e]">{current.gloss}</strong>
              </>
            ) : (
              '93.4% sequence gloss accuracy'
            )}
          </span>
          <span className="text-[#dda15e]">
            {detailed ? `${current.confidence.toFixed(1)}% · ${current.latency}ms` : '28ms edge latency'}
          </span>
        </div>
      </div>
    </div>
  );
}
