import { useState } from 'react';
import { CornerDownLeft, Database, BarChart3 } from 'lucide-react';

interface McpPreset {
  id: string;
  prompt: string;
  pipeline: string;
  rows: { col1: string; col2: string; col3: string }[];
  headers: [string, string, string];
}

interface McpEvalPlaygroundProps {
  detailed: boolean;
}

const MCP_PRESETS: McpPreset[] = [
  {
    id: 'low-stock',
    prompt: 'Show SKUs with inventory < 15 units',
    pipeline: `db.inventory.aggregate([{ $match: { stock: { $lt: 15 } } }, { $sort: { stock: 1 } }, { $limit: 3 }])`,
    headers: ['SKU', 'Category', 'Stock'],
    rows: [
      { col1: 'SKU-4092', col2: 'Compute Node', col3: '4 units' },
      { col1: 'SKU-1184', col2: 'NVMe Array', col3: '9 units' },
      { col1: 'SKU-7731', col2: 'Edge Gateway', col3: '12 units' },
    ],
  },
  {
    id: 'q4-rev',
    prompt: 'Top Q4 categories by net order volume',
    pipeline: `db.orders.aggregate([{ $match: { quarter: "Q4" } }, { $group: { _id: "$category", total: { $sum: "$net" } } }])`,
    headers: ['Category', 'Orders', 'Net Volume'],
    rows: [
      { col1: 'Workstations', col2: '418', col3: '$142,800' },
      { col1: 'Networking', col2: '692', col3: '$94,150' },
      { col1: 'Peripherals', col2: '1,104', col3: '$61,420' },
    ],
  },
  {
    id: 'dispatch',
    prompt: 'Orders pending dispatch > 24 hours',
    pipeline: `db.orders.aggregate([{ $match: { status: "PACKED", ageHrs: { $gt: 24 } } }, { $limit: 3 }])`,
    headers: ['Order ID', 'Region', 'Wait'],
    rows: [
      { col1: 'ORD-9821', col2: 'ap-south-1', col3: '29.4h' },
      { col1: 'ORD-9840', col2: 'us-east-1', col3: '26.1h' },
      { col1: 'ORD-9855', col2: 'eu-west-1', col3: '24.8h' },
    ],
  },
];

const EVALIQ_COHORTS = [
  { module: 'Operating Systems', mastery: 84, delta: '+11%' },
  { module: 'Database Internals', mastery: 91, delta: '+14%' },
  { module: 'Distributed Systems', mastery: 78, delta: '+9%' },
  { module: 'Algorithmic Complexity', mastery: 88, delta: '+12%' },
];

export function McpEvalPlayground({ detailed }: McpEvalPlaygroundProps) {
  const [tab, setTab] = useState<'mcp' | 'evaliq'>('mcp');
  const [selectedPreset, setSelectedPreset] = useState<McpPreset>(MCP_PRESETS[0]);
  const [customInput, setCustomInput] = useState(MCP_PRESETS[0].prompt);

  const handleRunCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const q = customInput.toLowerCase();
    if (q.includes('q4') || q.includes('rev') || q.includes('categor')) {
      setSelectedPreset(MCP_PRESETS[1]);
    } else if (q.includes('dispatch') || q.includes('pending') || q.includes('order')) {
      setSelectedPreset(MCP_PRESETS[2]);
    } else {
      setSelectedPreset(MCP_PRESETS[0]);
    }
  };

  // Calm HR visual summary (no pipeline logs or dense input controls)
  if (!detailed) {
    return (
      <div className="grid gap-3 rounded-xl border border-[#606c38]/35 bg-[#18220f] p-4 sm:grid-cols-3">
        <div className="rounded-lg border border-[#606c38]/25 bg-[#283618]/45 px-4 py-3">
          <div className="font-mono text-[11px] text-[#fefae0]/50">
            MCP Natural Language DB
          </div>
          <div className="mt-1 text-base font-semibold text-[#dda15e] tabular-nums">
            100% Read-Only
          </div>
          <div className="mt-0.5 text-xs text-[#fefae0]/65">
            AST-validated MongoDB queries
          </div>
        </div>
        <div className="rounded-lg border border-[#606c38]/25 bg-[#283618]/45 px-4 py-3">
          <div className="font-mono text-[11px] text-[#fefae0]/50">
            Operations Reporting
          </div>
          <div className="mt-1 text-base font-semibold text-[#fefae0] tabular-nums">
            4× Faster Insights
          </div>
          <div className="mt-0.5 text-xs text-[#fefae0]/65">
            Dockerized Node.js on AWS EC2
          </div>
        </div>
        <div className="rounded-lg border border-[#606c38]/25 bg-[#283618]/45 px-4 py-3">
          <div className="font-mono text-[11px] text-[#fefae0]/50">
            EvalIQ Analytics
          </div>
          <div className="mt-1 text-base font-semibold text-[#dda15e] tabular-nums">
            180+ Cohort Profiles
          </div>
          <div className="mt-0.5 text-xs text-[#fefae0]/65">
            Unified academic mastery tracking
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#606c38]/40 bg-[#18220f] p-3.5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#606c38]/30 pb-2.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTab('mcp')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors whitespace-nowrap shrink-0 ${
              tab === 'mcp'
                ? 'bg-[#606c38] text-[#fefae0]'
                : 'text-[#fefae0]/55 hover:text-[#fefae0]'
            }`}
          >
            <Database className="h-3 w-3" />
            MCP Query Console
          </button>
          <button
            type="button"
            onClick={() => setTab('evaliq')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors whitespace-nowrap shrink-0 ${
              tab === 'evaliq'
                ? 'bg-[#606c38] text-[#fefae0]'
                : 'text-[#fefae0]/55 hover:text-[#fefae0]'
            }`}
          >
            <BarChart3 className="h-3 w-3" />
            EvalIQ Cohort Telemetry
          </button>
        </div>

        <span className="font-mono text-[10px] text-[#fefae0]/50">
          {tab === 'mcp' ? 'Read-Only AST Guardrail' : '2025 CSE Cohort · n=180'}
        </span>
      </div>

      {tab === 'mcp' ? (
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {MCP_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setSelectedPreset(preset);
                  setCustomInput(preset.prompt);
                }}
                className={`rounded-md border px-2.5 py-1 font-mono text-[10px] transition-colors ${
                  selectedPreset.id === preset.id
                    ? 'border-[#dda15e]/70 bg-[#283618] text-[#dda15e]'
                    : 'border-[#606c38]/35 bg-[#283618]/40 text-[#fefae0]/65 hover:border-[#dda15e]/50 hover:text-[#fefae0]'
                }`}
              >
                {preset.prompt}
              </button>
            ))}
          </div>

          <form onSubmit={handleRunCustom} className="flex items-center gap-2">
            <input
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              aria-label="Natural language database query"
              placeholder="Ask MongoDB via MCP..."
              className="w-full rounded-md border border-[#606c38]/40 bg-[#283618]/50 px-3 py-1.5 font-mono text-[11px] text-[#fefae0] placeholder:text-[#fefae0]/40 focus:border-[#dda15e] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#bc6c25] px-3 py-1.5 font-mono text-[11px] font-medium text-[#fefae0] transition-colors hover:bg-[#dda15e] hover:text-[#18220f]"
            >
              Run
              <CornerDownLeft className="h-3 w-3" />
            </button>
          </form>

          <div className="overflow-x-auto rounded-md border border-[#606c38]/30 bg-[#283618]/35 px-3 py-2 font-mono text-[10px] text-[#dda15e]">
            <code>{selectedPreset.pipeline}</code>
          </div>

          <div className="overflow-hidden rounded-md border border-[#606c38]/30">
            <table className="w-full text-left font-mono text-[11px] tabular-nums">
              <thead className="border-b border-[#606c38]/30 bg-[#283618]/50 text-[10px] text-[#fefae0]/55">
                <tr>
                  {selectedPreset.headers.map((h) => (
                    <th key={h} className="px-3 py-1.5 font-medium">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#606c38]/20 text-[#fefae0]/80">
                {selectedPreset.rows.map((row) => (
                  <tr key={row.col1}>
                    <td className="px-3 py-1.5 text-[#fefae0]">{row.col1}</td>
                    <td className="px-3 py-1.5 text-[#fefae0]/65">{row.col2}</td>
                    <td className="px-3 py-1.5 text-[#dda15e]">{row.col3}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-2.5 rounded-lg border border-[#606c38]/30 bg-[#283618]/35 p-3.5">
          {EVALIQ_COHORTS.map((item) => (
            <div key={item.module} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#fefae0]/85">{item.module}</span>
                <span className="font-mono text-[11px] tabular-nums text-[#fefae0]/60">
                  {item.mastery}% avg ·{' '}
                  <span className="text-[#dda15e]">{item.delta}</span>
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-sm bg-[#18220f]">
                <div
                  className="h-full bg-[#dda15e] transition-all duration-300"
                  style={{ width: `${item.mastery}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
