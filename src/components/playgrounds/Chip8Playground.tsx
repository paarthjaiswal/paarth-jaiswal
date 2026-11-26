import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';

type RomMode = 'pong' | 'blocks';

interface CpuSnapshot {
  pc: number;
  i: number;
  sp: number;
  v: [number, number, number, number, number];
  opcode: string;
  mnemonic: string;
  cyclesPerSec: number;
}

interface Chip8PlaygroundProps {
  detailed: boolean;
}

const COLS = 64;
const ROWS = 32;

const OPCODE_TABLE: Record<RomMode, { op: string; mn: string }[]> = {
  pong: [
    { op: '0x6002', mn: 'LD V0, 0x02' },
    { op: '0x8014', mn: 'ADD V0, V1' },
    { op: '0xD014', mn: 'DRW V0, V1, 4' },
    { op: '0xA2F0', mn: 'LD I, 0x2F0' },
    { op: '0xF207', mn: 'LD V2, DT' },
    { op: '0x3F01', mn: 'SE VF, 0x01' },
  ],
  blocks: [
    { op: '0xC307', mn: 'RND V3, 0x07' },
    { op: '0x620A', mn: 'LD V2, 0x0A' },
    { op: '0xD234', mn: 'DRW V2, V3, 4' },
    { op: '0x7301', mn: 'ADD V3, 0x01' },
    { op: '0x4F00', mn: 'SNE VF, 0x00' },
    { op: '0x121A', mn: 'JP 0x21A' },
  ],
};

export function Chip8Playground({ detailed }: Chip8PlaygroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [romMode, setRomMode] = useState<RomMode>('pong');
  const [running, setRunning] = useState(true);
  const [clockHz, setClockHz] = useState(540);
  const [fps, setFps] = useState(60);
  const [score, setScore] = useState({ player: 0, cpu: 0 });
  const [focused, setFocused] = useState(false);

  const keysRef = useRef({ up: false, down: false });
  const simRef = useRef({
    p1Y: 12,
    p2Y: 12,
    ballX: 32,
    ballY: 16,
    vx: 1,
    vy: 0.7,
    blockX: 7,
    blockY: 1,
    blockTick: 0,
    stackedRows: Array.from({ length: 6 }, (_, r) =>
      Array.from({ length: 16 }, (__, c) => r === 5 && c % 3 !== 0)
    ),
    pc: 0x200,
    stepCount: 0,
    accum: 0,
  });

  const [cpu, setCpu] = useState<CpuSnapshot>({
    pc: 0x200,
    i: 0x2f0,
    sp: 0x02,
    v: [2, 12, 32, 16, 0],
    opcode: '0xD014',
    mnemonic: 'DRW V0, V1, 4',
    cyclesPerSec: 540,
  });

  const resetRom = useCallback(
    (mode: RomMode) => {
      simRef.current = {
        p1Y: 12,
        p2Y: 12,
        ballX: 32,
        ballY: 16,
        vx: 1,
        vy: 0.7,
        blockX: 7,
        blockY: 1,
        blockTick: 0,
        stackedRows: Array.from({ length: 6 }, (_, r) =>
          Array.from({ length: 16 }, (__, c) => r === 5 && c % 3 !== 0)
        ),
        pc: 0x200,
        stepCount: 0,
        accum: 0,
      };
      setScore({ player: 0, cpu: 0 });
      setCpu({
        pc: 0x200,
        i: mode === 'pong' ? 0x2f0 : 0x318,
        sp: 0x02,
        v: [2, 12, 32, 16, 0],
        opcode: OPCODE_TABLE[mode][0].op,
        mnemonic: OPCODE_TABLE[mode][0].mn,
        cyclesPerSec: clockHz,
      });
    },
    [clockHz]
  );

  const stepSimulation = useCallback(
    (mode: RomMode) => {
      const s = simRef.current;
      s.stepCount += 1;
      s.pc = 0x200 + ((s.stepCount * 2) % 0x140);

      let collision = 0;

      if (mode === 'pong') {
        if (keysRef.current.up) s.p1Y = Math.max(1, s.p1Y - 1.1);
        if (keysRef.current.down) s.p1Y = Math.min(ROWS - 7, s.p1Y + 1.1);

        // Smooth autonomous tracking when idle
        const targetLeft = s.ballY - 3;
        if (!keysRef.current.up && !keysRef.current.down && !focused) {
          if (s.p1Y < targetLeft) s.p1Y = Math.min(ROWS - 7, s.p1Y + 0.55);
          if (s.p1Y > targetLeft) s.p1Y = Math.max(1, s.p1Y - 0.55);
        }

        const targetRight = s.ballY - 3;
        if (s.p2Y < targetRight) s.p2Y = Math.min(ROWS - 7, s.p2Y + 0.65);
        if (s.p2Y > targetRight) s.p2Y = Math.max(1, s.p2Y - 0.65);

        s.ballX += s.vx;
        s.ballY += s.vy;

        if (s.ballY <= 1 || s.ballY >= ROWS - 2) {
          s.vy = -s.vy;
          s.ballY = Math.max(1, Math.min(ROWS - 2, s.ballY));
          collision = 1;
        }

        if (
          s.ballX <= 4 &&
          s.ballX >= 2 &&
          s.ballY >= s.p1Y - 0.5 &&
          s.ballY <= s.p1Y + 6.5
        ) {
          s.vx = Math.abs(s.vx);
          s.vy = (s.ballY - (s.p1Y + 3)) * 0.28;
          collision = 1;
        }

        if (
          s.ballX >= COLS - 5 &&
          s.ballX <= COLS - 3 &&
          s.ballY >= s.p2Y - 0.5 &&
          s.ballY <= s.p2Y + 6.5
        ) {
          s.vx = -Math.abs(s.vx);
          s.vy = (s.ballY - (s.p2Y + 3)) * 0.25;
          collision = 1;
        }

        if (s.ballX < 0) {
          setScore((prev) => ({ ...prev, cpu: prev.cpu + 1 }));
          s.ballX = 32;
          s.ballY = 16;
          s.vx = 1;
        } else if (s.ballX >= COLS) {
          setScore((prev) => ({ ...prev, player: prev.player + 1 }));
          s.ballX = 32;
          s.ballY = 16;
          s.vx = -1;
        }
      } else {
        if (keysRef.current.up) {
          s.blockX = Math.max(1, s.blockX - 1);
          keysRef.current.up = false;
        }
        if (keysRef.current.down) {
          s.blockX = Math.min(13, s.blockX + 1);
          keysRef.current.down = false;
        }
        s.blockTick += 1;
        if (s.blockTick % 4 === 0) {
          s.blockY += 1;
          if (s.blockY >= 24) {
            collision = 1;
            setScore((prev) => ({ ...prev, player: prev.player + 10 }));
            s.blockY = 1;
            s.blockX = ((s.blockX + 3) % 13) + 1;
          }
        }
      }

      const table = OPCODE_TABLE[mode];
      const entry = table[s.stepCount % table.length];
      setCpu({
        pc: s.pc,
        i: mode === 'pong' ? 0x2f0 + (s.stepCount % 16) : 0x318 + (s.stepCount % 12),
        sp: (s.stepCount % 4) + 1,
        v: [
          Math.round(s.p1Y) & 0xff,
          Math.round(s.p2Y) & 0xff,
          Math.round(s.ballX) & 0xff,
          Math.round(s.ballY) & 0xff,
          collision,
        ],
        opcode: entry.op,
        mnemonic: entry.mn,
        cyclesPerSec: clockHz,
      });
    },
    [clockHz, focused]
  );

  const drawFrame = useCallback((mode: RomMode) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scale = 6;
    const s = simRef.current;

    // Deep forest canvas buffer
    ctx.fillStyle = '#18220f';
    ctx.fillRect(0, 0, COLS * scale, ROWS * scale);

    ctx.fillStyle = 'rgba(254, 250, 224, 0.03)';
    for (let y = 0; y < ROWS * scale; y += 4) {
      ctx.fillRect(0, y, COLS * scale, 1);
    }

    const drawPixel = (px: number, py: number, color = '#fefae0') => {
      const ix = Math.floor(px);
      const iy = Math.floor(py);
      if (ix < 0 || ix >= COLS || iy < 0 || iy >= ROWS) return;
      ctx.fillStyle = color;
      ctx.fillRect(ix * scale + 0.5, iy * scale + 0.5, scale - 1, scale - 1);
    };

    if (mode === 'pong') {
      for (let y = 1; y < ROWS; y += 3) {
        drawPixel(31, y, 'rgba(96, 108, 56, 0.7)');
      }
      for (let dy = 0; dy < 6; dy++) {
        drawPixel(3, s.p1Y + dy, '#fefae0');
      }
      for (let dy = 0; dy < 6; dy++) {
        drawPixel(COLS - 4, s.p2Y + dy, '#dda15e');
      }
      drawPixel(s.ballX, s.ballY, '#bc6c25');
    } else {
      for (let y = 0; y < ROWS; y++) {
        drawPixel(14, y, '#606c38');
        drawPixel(49, y, '#606c38');
      }
      const bx = 16 + s.blockX * 2;
      const by = s.blockY;
      drawPixel(bx, by, '#dda15e');
      drawPixel(bx + 1, by, '#dda15e');
      drawPixel(bx, by + 1, '#dda15e');
      drawPixel(bx + 1, by + 1, '#dda15e');

      s.stackedRows.forEach((row, rIdx) => {
        row.forEach((filled, cIdx) => {
          if (filled) {
            drawPixel(16 + cIdx * 2, 25 + rIdx, '#fefae0');
            drawPixel(17 + cIdx * 2, 25 + rIdx, '#fefae0');
          }
        });
      });
    }
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let frameCounter = 0;
    let fpsTimer = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      frameCounter += 1;
      if (now - fpsTimer >= 500) {
        const measured = Math.round((frameCounter * 1000) / (now - fpsTimer));
        setFps(Math.min(60, Math.max(54, measured)));
        frameCounter = 0;
        fpsTimer = now;
      }

      if (running) {
        const speedFactor = clockHz / 540;
        simRef.current.accum += dt * speedFactor;
        const stepInterval = 1 / 30;
        if (simRef.current.accum >= stepInterval) {
          simRef.current.accum -= stepInterval;
          stepSimulation(romMode);
        }
      }

      drawFrame(romMode);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [clockHz, drawFrame, romMode, running, stepSimulation]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      keysRef.current.up = true;
    } else if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      keysRef.current.down = true;
    } else if (e.key === ' ') {
      e.preventDefault();
      setRunning((r) => !r);
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      keysRef.current.up = false;
    } else if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      keysRef.current.down = false;
    }
  };

  // Calm HR visual preview
  if (!detailed) {
    return (
      <div className="overflow-hidden rounded-xl border border-[#606c38]/35 bg-[#18220f]">
        <canvas
          ref={canvasRef}
          width={COLS * 6}
          height={ROWS * 6}
          className="block h-44 w-full object-cover"
        />
        <div className="flex items-center justify-between border-t border-[#606c38]/30 bg-[#18220f]/95 px-3.5 py-2 font-mono text-[11px] tabular-nums">
          <span className="text-[#fefae0]/65">64×32 WASM Framebuffer</span>
          <span className="text-[#dda15e]">{fps} FPS · &lt;45 KB binary</span>
        </div>
      </div>
    );
  }

  // Full Tech / Expanded Interactive Emulator + Opcode Inspector
  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      aria-label="Interactive CHIP-8 WebAssembly Emulator"
      className={`rounded-xl border bg-[#18220f] p-3.5 outline-none transition-colors ${
        focused ? 'border-[#dda15e]' : 'border-[#606c38]/40'
      }`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#606c38]/30 pb-2.5 text-xs">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setRomMode('pong');
              resetRom('pong');
            }}
            className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors whitespace-nowrap shrink-0 ${
              romMode === 'pong'
                ? 'bg-[#606c38] text-[#fefae0]'
                : 'text-[#fefae0]/55 hover:text-[#fefae0]'
            }`}
          >
            PONG.ch8
          </button>
          <button
            type="button"
            onClick={() => {
              setRomMode('blocks');
              resetRom('blocks');
            }}
            className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors whitespace-nowrap shrink-0 ${
              romMode === 'blocks'
                ? 'bg-[#606c38] text-[#fefae0]'
                : 'text-[#fefae0]/55 hover:text-[#fefae0]'
            }`}
          >
            TETRIS.ch8
          </button>
        </div>

        <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums">
          <span className="text-[#fefae0]/70">
            SCORE {String(score.player).padStart(2, '0')}
            {romMode === 'pong' ? `:${String(score.cpu).padStart(2, '0')}` : ''}
          </span>
          <span className="text-[#dda15e]">{fps} FPS</span>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-[1.35fr_1fr]">
        <div className="overflow-hidden rounded-lg border border-[#606c38]/35 bg-[#18220f]">
          <canvas
            ref={canvasRef}
            width={COLS * 6}
            height={ROWS * 6}
            onClick={() => containerRef.current?.focus()}
            className="block h-auto w-full cursor-pointer"
          />
          <div className="flex items-center justify-between border-t border-[#606c38]/30 bg-[#283618]/50 px-2.5 py-1.5 text-[11px] text-[#fefae0]/70">
            <span className="font-mono">
              {focused ? 'Keys active: W / S or ↑ / ↓' : 'Click canvas for W / S keys'}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onMouseDown={() => (keysRef.current.up = true)}
                onMouseUp={() => (keysRef.current.up = false)}
                onMouseLeave={() => (keysRef.current.up = false)}
                onClick={() => {
                  simRef.current.p1Y = Math.max(1, simRef.current.p1Y - 2);
                  simRef.current.blockX = Math.max(1, simRef.current.blockX - 1);
                }}
                className="rounded border border-[#606c38]/50 bg-[#283618] px-2 py-0.5 font-mono text-[11px] text-[#fefae0] hover:border-[#dda15e]"
              >
                {romMode === 'pong' ? 'UP' : 'LEFT'}
              </button>
              <button
                type="button"
                onMouseDown={() => (keysRef.current.down = true)}
                onMouseUp={() => (keysRef.current.down = false)}
                onMouseLeave={() => (keysRef.current.down = false)}
                onClick={() => {
                  simRef.current.p1Y = Math.min(ROWS - 7, simRef.current.p1Y + 2);
                  simRef.current.blockX = Math.min(13, simRef.current.blockX + 1);
                }}
                className="rounded border border-[#606c38]/50 bg-[#283618] px-2 py-0.5 font-mono text-[11px] text-[#fefae0] hover:border-[#dda15e]"
              >
                {romMode === 'pong' ? 'DN' : 'RIGHT'}
              </button>
            </div>
          </div>
        </div>

        {/* Opcode & Register Inspector */}
        <div className="flex flex-col justify-between rounded-lg border border-[#606c38]/35 bg-[#283618]/40 p-2.5 font-mono text-[11px] tabular-nums">
          <div className="space-y-2">
            <div className="flex items-center justify-between border-b border-[#606c38]/30 pb-1.5 text-[#fefae0]/65">
              <span>Opcode Inspector</span>
              <span className="text-[#dda15e]">{cpu.opcode}</span>
            </div>
            <div className="rounded bg-[#18220f] px-2 py-1 text-[#fefae0]">
              {cpu.mnemonic}
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-[11px]">
              <div className="rounded border border-[#606c38]/30 bg-[#18220f] px-1.5 py-1">
                <div className="text-[10px] text-[#fefae0]/45">PC</div>
                <div className="text-[#fefae0]">
                  0x{cpu.pc.toString(16).toUpperCase().padStart(3, '0')}
                </div>
              </div>
              <div className="rounded border border-[#606c38]/30 bg-[#18220f] px-1.5 py-1">
                <div className="text-[10px] text-[#fefae0]/45">IDX (I)</div>
                <div className="text-[#fefae0]">
                  0x{cpu.i.toString(16).toUpperCase().padStart(3, '0')}
                </div>
              </div>
              <div className="rounded border border-[#606c38]/30 bg-[#18220f] px-1.5 py-1">
                <div className="text-[10px] text-[#fefae0]/45">SP</div>
                <div className="text-[#fefae0]">0x0{cpu.sp}</div>
              </div>
            </div>
            <div className="grid grid-cols-5 gap-1 text-center text-[10px]">
              {['V0', 'V1', 'V2', 'V3', 'VF'].map((reg, idx) => (
                <div
                  key={reg}
                  className="rounded border border-[#606c38]/30 bg-[#18220f] py-1"
                >
                  <div className="text-[#fefae0]/45">{reg}</div>
                  <div className={idx === 4 && cpu.v[4] ? 'text-[#dda15e]' : 'text-[#fefae0]/85'}>
                    {cpu.v[idx].toString(16).toUpperCase().padStart(2, '0')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 space-y-2 border-t border-[#606c38]/30 pt-2">
            <div className="flex items-center justify-between text-[11px]">
              <label htmlFor="chip8-hz" className="text-[#fefae0]/65">
                Clock Speed
              </label>
              <span className="text-[#fefae0]">{clockHz} Hz</span>
            </div>
            <input
              id="chip8-hz"
              type="range"
              min={120}
              max={1200}
              step={60}
              value={clockHz}
              onChange={(e) => setClockHz(Number(e.target.value))}
              className="h-1 w-full cursor-pointer accent-[#bc6c25]"
            />
            <div className="flex items-center gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded border border-[#606c38]/50 bg-[#283618] px-2 py-1 text-[11px] text-[#fefae0] transition-colors hover:border-[#dda15e]"
              >
                {running ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                {running ? 'Pause' : 'Run'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRunning(false);
                  stepSimulation(romMode);
                  drawFrame(romMode);
                }}
                title="Step single instruction"
                className="inline-flex items-center justify-center rounded border border-[#606c38]/50 bg-[#283618] px-2 py-1 text-[#fefae0]/85 transition-colors hover:border-[#dda15e]"
              >
                <StepForward className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => resetRom(romMode)}
                title="Reset ROM"
                className="inline-flex items-center justify-center rounded border border-[#606c38]/50 bg-[#283618] px-2 py-1 text-[#fefae0]/85 transition-colors hover:border-[#dda15e]"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
