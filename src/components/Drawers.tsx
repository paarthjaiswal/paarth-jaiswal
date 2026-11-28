import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  Copy,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { CredentialItem, PortfolioBundle } from '../types/portfolio';
import { getSafeHref } from '../services/portfolioApi';

interface TelemetryDrawerProps {
  open: boolean;
  onClose: () => void;
  portfolio: PortfolioBundle | null;
  onRefresh: () => void;
  refreshing: boolean;
}

export function TelemetryDrawer({
  open,
  onClose,
  portfolio,
  onRefresh,
  refreshing,
}: TelemetryDrawerProps) {
  const [copied, setCopied] = useState(false);

  const payload = portfolio
    ? {
        schema: portfolio.telemetry.schema,
        commit: portfolio.telemetry.commitHash,
        syncedAt: portfolio.telemetry.syncedAt,
        fetchedAt: portfolio.fetchedAt,
        pipeline: portfolio.telemetry.pipeline,
        endpoints: portfolio.telemetry.endpoints,
        webhooks: portfolio.telemetry.webhookSources,
        indexedEntities: {
          skillCategories: portfolio.skills.categories.length,
          projects: portfolio.projects.items.map((p) => ({
            id: p.id,
            commit: p.techSpec.repoCommit,
            skills: p.skills,
          })),
          certifications: {
            columns: portfolio.certifications.columns.map((c) => c.key),
            items: portfolio.certifications.items.map((c) => ({
              id: c.id,
              code: c.credentialCode,
              status: c.status,
            })),
          },
        },
      }
    : { status: 'loading' };

  const jsonString = JSON.stringify(payload, null, 2);

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(jsonString);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Live Telemetry Payload Inspector"
          className="fixed inset-0 z-50 flex justify-end"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0d1407]/85 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full max-w-lg flex-col border-l-2 border-[#82934e]/70 bg-[#16200d]/95 backdrop-blur-md"
          >
            <div className="flex items-center justify-between border-b-[1.5px] border-[#82934e]/50 px-6 py-4">
              <div>
                <div className="font-mono text-[11px] text-[#dda15e]">
                  ● LIVE API · COMMIT {portfolio?.telemetry.commitHash ?? '---'}
                </div>
                <h3 className="mt-0.5 text-base font-semibold text-[#fefae0]">
                  Dynamic API &amp; Webhook Payload
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="rounded-md p-1.5 text-[#fefae0]/65 hover:bg-[#606c38]/35 hover:text-[#fefae0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-6">
              <div className="rounded-lg border-[1.5px] border-[#82934e]/60 bg-[#0d1407]/90 p-3.5 text-xs text-[#fefae0]/85">
                All sections (profile, skills, projects, and 4-column certifications) are dynamically fetched from the backend REST API endpoints below.
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-[#fefae0]/75">
                  Live JSON Snapshot
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onRefresh}
                    disabled={refreshing}
                    className="inline-flex items-center gap-1.5 rounded-md border-[1.5px] border-[#82934e]/75 bg-[#0d1407]/90 px-2.5 py-1 font-mono text-[11px] text-[#fefae0] transition-colors hover:border-[#dda15e] disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-3 w-3 ${refreshing ? 'animate-spin' : ''}`}
                    />
                    Re-sync
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyJson}
                    className="inline-flex items-center gap-1.5 rounded-md border-[1.5px] border-[#82934e]/75 bg-[#0d1407]/90 px-2.5 py-1 font-mono text-[11px] text-[#fefae0] transition-colors hover:border-[#dda15e]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3 w-3 text-[#dda15e]" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy JSON
                      </>
                    )}
                  </button>
                </div>
              </div>

              <pre className="overflow-x-auto rounded-lg border-[1.5px] border-[#82934e]/60 bg-[#0d1407] p-4 font-mono text-[11px] leading-relaxed text-[#fefae0]/90">
                <code>{jsonString}</code>
              </pre>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

interface CredentialDrawerProps {
  credential: CredentialItem | null;
  onClose: () => void;
}

export function CredentialDrawer({
  credential,
  onClose,
}: CredentialDrawerProps) {
  return (
    <AnimatePresence>
      {credential && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Credential Verification Record"
          className="fixed inset-0 z-50 flex justify-end"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0d1407]/85 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l-2 border-[#82934e]/70 bg-[#16200d]/95 backdrop-blur-md"
          >
            <div className="flex items-center justify-between border-b-[1.5px] border-[#82934e]/50 px-6 py-4">
              <div className="flex items-center gap-2 font-mono text-xs text-[#dda15e]">
                <ShieldCheck className="h-4 w-4" />
                <span>{credential.credentialCode}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close credential verification"
                className="rounded-md p-1.5 text-[#fefae0]/65 hover:bg-[#606c38]/35 hover:text-[#fefae0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              <div>
                <p className="font-mono text-xs text-[#fefae0]/50">
                  {[credential.issuer, credential.issueDate]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
                <h3 className="mt-1.5 text-lg font-semibold text-[#fefae0]">
                  {credential.title}
                </h3>
                {credential.summary && (
                  <p className="mt-2.5 text-sm leading-relaxed text-[#fefae0]/75">
                    {credential.summary}
                  </p>
                )}
              </div>

              {(credential.verificationDetails.verificationSource ||
                credential.verificationDetails.digestSha256) && (
                <div className="space-y-2 rounded-lg border-[1.5px] border-[#82934e]/60 bg-[#0d1407]/90 p-4">
                  {credential.verificationDetails.verificationSource && (
                    <>
                      <div className="font-mono text-[11px] text-[#fefae0]/65">
                        Verification Ledger Source
                      </div>
                      <div className="text-xs text-[#fefae0]/95">
                        {credential.verificationDetails.verificationSource}
                      </div>
                    </>
                  )}
                  {credential.verificationDetails.digestSha256 && (
                    <>
                      <div className="pt-2 font-mono text-[11px] text-[#fefae0]/65">
                        Assertion Digest (SHA-256)
                      </div>
                      <div className="break-all font-mono text-[11px] text-[#dda15e]">
                        {credential.verificationDetails.digestSha256}
                      </div>
                    </>
                  )}
                </div>
              )}

              {credential.verificationDetails.deliverables.length > 0 && (
                <div>
                  <div className="mb-2 font-mono text-xs text-[#fefae0]/75">
                    Verified Engineering Deliverables
                  </div>
                  <ul className="space-y-2 text-sm text-[#fefae0]/90">
                    {credential.verificationDetails.deliverables.map(
                      (item, idx) => (
                        <li
                          key={`${item}-${idx}`}
                          className="rounded-md border-[1.5px] border-[#82934e]/55 bg-[#0d1407]/85 px-3 py-2.5 text-xs leading-relaxed"
                        >
                          {item}
                        </li>
                      )
                    )}
                  </ul>
                </div>
              )}

              {credential.fileUrl &&
                credential.proofType !== 'link' &&
                credential.proofType !== 'none' &&
                /\.(png|jpe?g|webp)(\?.*)?$/i.test(credential.fileUrl) && (
                  <div className="overflow-hidden rounded-lg border-[1.5px] border-[#82934e]/60 bg-[#0d1407]">
                    <img
                      src={credential.fileUrl}
                      alt={`${credential.title} certificate`}
                      className="max-h-64 w-full object-contain"
                    />
                  </div>
                )}

              <div className="space-y-2.5 pt-2">
                {credential.proofType !== 'pdf' &&
                  credential.proofType !== 'none' &&
                  getSafeHref(
                    credential.credentialUrl ||
                      credential.verificationDetails.issuerUrl
                  ) !== '#' && (
                    <a
                      href={getSafeHref(
                        credential.credentialUrl ||
                          credential.verificationDetails.issuerUrl
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg border-[1.5px] border-[#dda15e]/65 bg-[#bc6c25] px-4 py-2.5 text-xs font-semibold text-[#fefae0] transition-colors hover:bg-[#dda15e] hover:text-[#0d1407]"
                    >
                      Open Issuer Registry
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                {credential.fileUrl &&
                  credential.proofType !== 'link' &&
                  credential.proofType !== 'none' && (
                    <a
                      href={getSafeHref(credential.fileUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg border-[1.5px] border-[#82934e]/80 bg-[#0d1407]/90 px-4 py-2.5 text-xs font-semibold text-[#fefae0] transition-colors hover:border-[#dda15e] hover:text-[#dda15e]"
                    >
                      Open Certificate File
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#dda15e]" />
                    </a>
                  )}
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
