import { ArrowUpRight } from 'lucide-react';
import type {
  CertificationColumn,
  CertificationsApiResponse,
  CredentialItem,
} from '../types/portfolio';

interface CredentialsVaultProps {
  certificationsData: CertificationsApiResponse | null;
  activeSkill: string | null;
  loading: boolean;
  onVerify: (credential: CredentialItem) => void;
}

export function CredentialsVault({
  certificationsData,
  activeSkill,
  loading,
  onVerify,
}: CredentialsVaultProps) {
  const columns = certificationsData?.columns ?? [];
  const credentials = certificationsData?.items ?? [];

  const renderCell = (col: CertificationColumn, cred: CredentialItem) => {
    switch (col.key) {
      case 'credential': {
        const cell = cred.columns.credential;
        return (
          <div key={col.key} className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] text-[#fefae0]/45 tabular-nums">
                {cell.code}
              </span>
              <span aria-hidden="true" className="text-[#606c38]">
                ·
              </span>
              <span
                className={`font-mono text-[11px] ${
                  cell.status === 'In Progress'
                    ? 'text-[#bc6c25]'
                    : 'text-[#dda15e]'
                }`}
              >
                {cell.status}
              </span>
            </div>
            <h3 className="text-sm font-medium text-[#fefae0] sm:text-[15px]">
              {cell.title}
            </h3>
          </div>
        );
      }

      case 'issuerAndSkills': {
        const cell = cred.columns.issuerAndSkills;
        return (
          <div key={col.key} className="space-y-1.5">
            <div className="text-xs text-[#fefae0]/75">{cell.issuer}</div>
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-[#fefae0]/45">
              {cell.skills.map((sk, idx) => (
                <span
                  key={sk}
                  className={`inline-flex items-center gap-1.5 ${
                    activeSkill === sk ? 'text-[#dda15e]' : ''
                  }`}
                >
                  <span>{sk}</span>
                  {idx < cell.skills.length - 1 && (
                    <span aria-hidden="true">·</span>
                  )}
                </span>
              ))}
            </div>
          </div>
        );
      }

      case 'issueDate':
        return (
          <div
            key={col.key}
            className="font-mono text-xs tabular-nums text-[#fefae0]/65"
          >
            {cred.columns.issueDate}
          </div>
        );

      case 'action': {
        const cell = cred.columns.action;
        return (
          <div key={col.key} className="flex justify-start lg:justify-end">
            <button
              type="button"
              onClick={() => onVerify(cred)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#606c38]/55 bg-[#18220f]/75 px-3.5 py-1.5 text-xs font-medium text-[#fefae0] transition-colors hover:border-[#dda15e] hover:text-[#dda15e] whitespace-nowrap shrink-0"
            >
              {cell.label}
              <ArrowUpRight className="h-3.5 w-3.5 text-[#dda15e]" />
            </button>
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <section
      id="credentials"
      aria-labelledby="credentials-heading"
      className="scroll-mt-24 py-20"
    >
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-[#dda15e]">
            {certificationsData?.section.eyebrow ??
              'Verified Credentials & Milestones Ledger'}
          </p>
          <h2
            id="credentials-heading"
            className="mt-1.5 text-2xl font-semibold tracking-tight text-[#fefae0] sm:text-3xl"
          >
            {certificationsData?.section.heading ??
              'Certifications & Engineering Milestones'}
          </h2>
        </div>

        <span className="font-mono text-xs tabular-nums text-[#fefae0]/45">
          {certificationsData?.section.recordCountLabel ??
            `${credentials.length} verified records`}
        </span>
      </div>

      {/* Dynamic 4-Column Tabular Ledger driven by /api/certifications */}
      <div className="overflow-hidden rounded-2xl border border-[#606c38]/35 bg-[#283618]/75 backdrop-blur-md">
        {columns.length > 0 && (
          <div className="hidden grid-cols-[1.6fr_1.1fr_0.85fr_auto] items-center gap-6 border-b border-[#606c38]/35 bg-[#18220f]/60 px-6 py-3.5 font-mono text-[11px] text-[#fefae0]/50 lg:grid">
            {columns.map((col) => (
              <span
                key={col.key}
                className={col.align === 'right' ? 'text-right' : 'text-left'}
              >
                {col.label}
              </span>
            ))}
          </div>
        )}

        {loading ? (
          <div className="divide-y divide-[#606c38]/25">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-20 animate-pulse bg-[#283618]/40 px-6 py-5"
              />
            ))}
          </div>
        ) : credentials.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-[#fefae0]/65">
            No certifications returned from{' '}
            <code className="font-mono text-[#dda15e]">/api/certifications</code>.
          </div>
        ) : (
          <div className="divide-y divide-[#606c38]/25">
            {credentials.map((cred) => {
              const matches =
                !activeSkill || cred.skills.includes(activeSkill);

              return (
                <div
                  key={cred.id}
                  className={`grid grid-cols-1 items-center gap-4 px-6 py-4 transition-opacity duration-200 sm:py-5 lg:grid-cols-[1.6fr_1.1fr_0.85fr_auto] lg:gap-6 ${
                    matches ? 'opacity-100 hover:bg-[#606c38]/15' : 'opacity-25'
                  }`}
                >
                  {columns.map((col) => renderCell(col, cred))}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
