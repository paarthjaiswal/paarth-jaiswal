import { ArrowUpRight, FileText } from 'lucide-react';
import type {
  CertificationColumn,
  CertificationsApiResponse,
  CredentialItem,
} from '../types/portfolio';
import { getSafeHref } from '../services/portfolioApi';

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
        const showCredentialCode =
          Boolean(cell.code) &&
          cred.proofType !== 'pdf' &&
          cred.proofType !== 'none';
        return (
          <div key={col.key} className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              {showCredentialCode && (
                <>
                  <span className="font-mono text-[11px] text-[#fefae0]/65 tabular-nums">
                    {cell.code}
                  </span>
                  <span aria-hidden="true" className="text-[#82934e]">
                    ·
                  </span>
                </>
              )}
              <span
                className={`font-mono text-[11px] ${
                  cell.status === 'In Progress' || cred.proofType === 'none'
                    ? 'text-[#bc6c25]'
                    : 'text-[#dda15e]'
                }`}
              >
                {cell.status}
              </span>
            </div>
            <h3 className="break-words text-sm font-medium leading-snug text-[#fefae0] sm:text-[15px]">
              {cell.title}
            </h3>
          </div>
        );
      }

      case 'issuerAndSkills': {
        const cell = cred.columns.issuerAndSkills;
        return (
          <div key={col.key} className="min-w-0 space-y-1.5">
            <div className="break-words text-xs text-[#fefae0]/85">
              {cell.issuer || '—'}
            </div>
            {cell.skills.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-[#fefae0]/65">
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
            )}
          </div>
        );
      }

      case 'issueDate':
        return (
          <div
            key={col.key}
            className="min-w-0 font-mono text-xs tabular-nums text-[#fefae0]/75"
          >
            {cred.columns.issueDate || '—'}
          </div>
        );

      case 'action': {
        const cell = cred.columns.action;
        const safeFileUrl = cred.fileUrl ? getSafeHref(cred.fileUrl) : '#';
        const safeVerifyUrl = cred.credentialUrl
          ? getSafeHref(cred.credentialUrl)
          : '#';

        const showPdfAction =
          safeFileUrl !== '#' &&
          (cred.proofType === 'pdf' || cred.proofType === 'both');
        const showVerifyAction =
          safeVerifyUrl !== '#' &&
          (cred.proofType === 'link' || cred.proofType === 'both');
        const showLegacyDrawerFallback =
          !cred.proofType &&
          !showPdfAction &&
          !showVerifyAction &&
          Boolean(cred.verificationDetails?.verificationSource);

        return (
          <div
            key={col.key}
            className="flex min-w-0 flex-wrap items-center justify-start gap-2 md:justify-self-end md:justify-end md:text-right"
          >
            {showPdfAction && (
              <a
                href={safeFileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border-[1.5px] border-[#82934e]/80 bg-[#0d1407]/90 px-3.5 py-1.5 text-xs font-medium text-[#fefae0] transition-colors hover:border-[#dda15e] hover:text-[#dda15e] whitespace-nowrap shrink-0"
              >
                <FileText className="h-3.5 w-3.5 text-[#dda15e]" />
                View PDF
                <ArrowUpRight className="h-3.5 w-3.5 text-[#dda15e]" />
              </a>
            )}
            {showVerifyAction && (
              <a
                href={safeVerifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border-[1.5px] border-[#82934e]/80 bg-[#0d1407]/90 px-3.5 py-1.5 text-xs font-medium text-[#fefae0] transition-colors hover:border-[#dda15e] hover:text-[#dda15e] whitespace-nowrap shrink-0"
              >
                Verify
                <ArrowUpRight className="h-3.5 w-3.5 text-[#dda15e]" />
              </a>
            )}
            {showLegacyDrawerFallback && (
              <button
                type="button"
                onClick={() => onVerify(cred)}
                className="inline-flex items-center gap-1 rounded-lg border-[1.5px] border-[#82934e]/80 bg-[#0d1407]/90 px-3.5 py-1.5 text-xs font-medium text-[#fefae0] transition-colors hover:border-[#dda15e] hover:text-[#dda15e] whitespace-nowrap shrink-0"
              >
                {cell.label}
                <ArrowUpRight className="h-3.5 w-3.5 text-[#dda15e]" />
              </button>
            )}
            {!showPdfAction &&
              !showVerifyAction &&
              !showLegacyDrawerFallback && (
                <span className="inline-flex items-center rounded-md border-[1.5px] border-[#bc6c25]/60 bg-[#bc6c25]/15 px-2.5 py-1 font-mono text-[11px] text-[#dda15e] whitespace-nowrap shrink-0">
                  {cred.issueDate || cred.status || 'In Progress'}
                </span>
              )}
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

        <span className="font-mono text-xs tabular-nums text-[#fefae0]/65">
          {certificationsData?.section.recordCountLabel ??
            `${credentials.length} verified records`}
        </span>
      </div>

      {/* Dynamic 4-Column Tabular Ledger driven by /api/certifications */}
      <div className="overflow-hidden rounded-2xl border-[1.5px] border-[#82934e]/65 bg-[#16200d]/90 shadow-lg shadow-black/40 backdrop-blur-md">
        {columns.length > 0 && (
          <div className="hidden md:grid md:grid-cols-[minmax(0,1.7fr)_minmax(0,1.15fr)_minmax(0,0.85fr)_150px] md:items-center md:gap-x-6 border-b-[1.5px] border-[#82934e]/50 bg-[#0d1407]/85 px-6 py-3.5 font-mono text-[11px] text-[#fefae0]/70">
            {columns.map((col) => (
              <span
                key={col.key}
                className={
                  col.align === 'right'
                    ? 'md:justify-self-end md:text-right'
                    : 'text-left'
                }
              >
                {col.label}
              </span>
            ))}
          </div>
        )}

        {loading ? (
          <div className="divide-y divide-[#82934e]/35">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-20 animate-pulse bg-[#16200d]/60 px-6 py-5"
              />
            ))}
          </div>
        ) : credentials.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-[#fefae0]/75">
            No certifications returned from{' '}
            <code className="font-mono text-[#dda15e]">/api/certifications</code>.
          </div>
        ) : (
          <div className="divide-y divide-[#82934e]/40">
            {credentials.map((cred) => {
              const matches =
                !activeSkill || cred.skills.includes(activeSkill);

              return (
                <div
                  key={cred.id}
                  className={`grid grid-cols-1 gap-4 px-6 py-4 transition-opacity duration-200 sm:py-5 md:grid-cols-[minmax(0,1.7fr)_minmax(0,1.15fr)_minmax(0,0.85fr)_150px] md:items-center md:gap-x-6 ${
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
