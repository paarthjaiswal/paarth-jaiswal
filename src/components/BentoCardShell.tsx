import { ReactNode, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  GitCommitHorizontal,
  Github,
} from 'lucide-react';
import type { ProjectItem } from '../types/portfolio';
import { getSafeHref } from '../services/portfolioApi';

interface BentoCardShellProps {
  project: ProjectItem;
  isExpanded: boolean;
  canExpand: boolean;
  onToggleExpand: () => void;
  isHighlighted: boolean;
  isDimmed: boolean;
  isLiveActive?: boolean;
  className?: string;
  children: (detailed: boolean) => ReactNode;
}

export function BentoCardShell({
  project,
  isExpanded,
  canExpand,
  onToggleExpand,
  isHighlighted,
  isDimmed,
  isLiveActive = false,
  className = '',
  children,
}: BentoCardShellProps) {
  const cardRef = useRef<HTMLElement | null>(null);
  const [coords, setCoords] = useState({ x: -300, y: -300, hovering: false });

  const safeGithubUrl = project.githubUrl ? getSafeHref(project.githubUrl) : '#';
  const safeLiveUrl = project.liveUrl ? getSafeHref(project.liveUrl) : '#';

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      hovering: true,
    });
  };

  const handleMouseLeave = () => {
    setCoords((prev) => ({ ...prev, hovering: false }));
  };

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`group relative flex w-full min-w-0 flex-col justify-between overflow-hidden rounded-2xl border-[1.5px] bg-[#16200d]/90 p-7 shadow-lg shadow-black/40 backdrop-blur-md transition-[opacity,border-color,transform] duration-200 sm:p-8 ${
        isDimmed
          ? 'border-[#606c38]/30 opacity-30'
          : isLiveActive || isHighlighted
          ? 'border-[#dda15e] ring-1 ring-[#dda15e]/45 opacity-100'
          : 'border-[#82934e]/65 hover:border-[#dda15e] opacity-100'
      } ${className}`}
    >
      {/* Warm ochre 1px cursor border illumination */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-200"
        style={{
          opacity: coords.hovering && !isDimmed ? 1 : 0,
          background: `radial-gradient(340px circle at ${coords.x}px ${coords.y}px, rgba(221, 161, 94, 0.25), transparent 65%)`,
          WebkitMask:
            'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
          padding: '1px',
        }}
      />

      {/* Top Header: Category Label + Title + Concise 2-Sentence Impact Summary */}
      <div className="relative z-10 space-y-3">
        {(project.subtitle || project.timeframe || project.techSpec.repoCommit) && (
          <div className="flex items-center justify-between gap-4">
            <span className="font-mono text-xs font-medium tracking-wide text-[#dda15e]">
              {project.subtitle}
            </span>
            {isExpanded ? (
              project.techSpec.repoCommit && (
                <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-[#dda15e] tabular-nums">
                  <GitCommitHorizontal className="h-3.5 w-3.5" />
                  {project.techSpec.repoCommit}
                </span>
              )
            ) : (
              project.timeframe && (
                <span className="font-mono text-xs text-[#fefae0]/65 tabular-nums">
                  {project.timeframe}
                </span>
              )
            )}
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <h3 className="text-xl font-semibold tracking-tight text-[#fefae0] sm:text-2xl">
            {project.title}
          </h3>
          {canExpand && (
            <button
              type="button"
              onClick={onToggleExpand}
              aria-expanded={isExpanded}
              className={`inline-flex shrink-0 items-center gap-1 rounded-md border-[1.5px] px-2.5 py-1 font-mono text-[11px] font-medium transition-colors whitespace-nowrap ${
                isExpanded
                  ? 'border-[#dda15e] bg-[#dda15e] text-[#0d1407]'
                  : 'border-[#82934e]/75 bg-[#0d1407]/85 text-[#fefae0]/90 hover:border-[#dda15e] hover:text-[#dda15e]'
              }`}
            >
              {isExpanded ? (
                <>
                  Hide Specs
                  <ChevronUp className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  Specs
                  <ChevronDown className="h-3.5 w-3.5 text-[#dda15e]" />
                </>
              )}
            </button>
          )}
        </div>

        {project.descriptionBlocks.length > 0 && (
          <div className="my-4 space-y-3.5">
            {project.descriptionBlocks.map((block, idx) => (
              <div
                key={`${block.label ?? 'block'}-${idx}`}
                className={`space-y-1.5 border-l-2 pl-3 ${
                  idx % 2 === 0
                    ? 'border-[#82934e]/60'
                    : 'border-[#dda15e]/60'
                }`}
              >
                {block.label && (
                  <div className="font-mono text-[10px] font-semibold tracking-wider uppercase text-[#dda15e]/85">
                    {block.label}
                  </div>
                )}
                {block.text && (
                  <p className="text-sm leading-relaxed text-[#fefae0]/85 whitespace-pre-line">
                    {block.text}
                  </p>
                )}
                {block.bullets && block.bullets.length > 0 && (
                  <ul className="list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-[#fefae0]/85">
                    {block.bullets.map((bullet, bIdx) => (
                      <li key={`${bIdx}-${bullet.slice(0, 16)}`}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Interactive Preview / Progressive Disclosure Playground + Floating Top-Left Links */}
      <div className="relative z-10 my-6 w-full shrink-0">
        {(safeGithubUrl !== '#' || safeLiveUrl !== '#') && (
          <div className="absolute top-2.5 left-2.5 z-20 flex flex-wrap items-center gap-1.5">
            {safeGithubUrl !== '#' && (
              <a
                href={safeGithubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-black/70 px-2 py-1 text-[11px] font-medium text-white backdrop-blur-sm transition-colors hover:bg-black/90 whitespace-nowrap shrink-0"
              >
                <Github className="h-3 w-3 text-[#dda15e]" />
                GitHub
                <ArrowUpRight className="h-3 w-3 text-white/75" />
              </a>
            )}
            {safeLiveUrl !== '#' && (
              <a
                href={safeLiveUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-black/70 px-2 py-1 text-[11px] font-medium text-white backdrop-blur-sm transition-colors hover:bg-black/90 whitespace-nowrap shrink-0"
              >
                Live Demo
                <ArrowUpRight className="h-3 w-3 text-[#dda15e]" />
              </a>
            )}
          </div>
        )}
        {children(isExpanded)}
      </div>

      {/* Technical Architecture Disclosure (Only in Deep Spec or Expanded Demo) */}
      <AnimatePresence initial={false}>
        {isExpanded &&
          (project.techSpec.architectureFlow.length > 0 ||
            project.techSpec.schemaSnippet ||
            project.techSpec.benchmarks.length > 0) && (
            <motion.div
              key="tech-details"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 mb-5 space-y-3 border-t-[1.5px] border-[#82934e]/45 pt-5"
            >
              {/* Architecture Node Flow */}
              {project.techSpec.architectureFlow.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-[#fefae0]/90">
                  {project.techSpec.architectureFlow.map((node, idx) => (
                    <span
                      key={`${node}-${idx}`}
                      className="inline-flex items-center gap-1.5"
                    >
                      <span className="rounded-md border-[1.5px] border-[#82934e]/65 bg-[#0d1407]/95 px-2.5 py-1 text-[#fefae0]">
                        {node}
                      </span>
                      {idx < project.techSpec.architectureFlow.length - 1 && (
                        <ArrowRight className="h-3 w-3 text-[#dda15e]" />
                      )}
                    </span>
                  ))}
                </div>
              )}

              {/* Schema / Struct Snippet */}
              {project.techSpec.schemaSnippet && (
                <div className="overflow-x-auto rounded-lg border-[1.5px] border-[#82934e]/60 bg-[#0d1407]/95 px-3 py-2.5 font-mono text-[11px] leading-relaxed text-[#fefae0]/85">
                  <code>{project.techSpec.schemaSnippet}</code>
                </div>
              )}

              {/* Benchmarks */}
              {project.techSpec.benchmarks.length > 0 && (
                <div className="flex flex-wrap items-center gap-5 pt-0.5 text-xs">
                  {project.techSpec.benchmarks.map((b, idx) => (
                    <div
                      key={b._key ?? `${b.label}-${idx}`}
                      className="flex items-baseline gap-1.5"
                    >
                      <span className="text-[#fefae0]/65">{b.label}:</span>
                      <span className="font-mono font-medium text-[#dda15e] tabular-nums">
                        {b.value}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
      </AnimatePresence>

      {/* Card Footer: Up to 4 clean stack tags */}
      <div className="relative z-10 flex flex-wrap items-center gap-2 border-t-[1.5px] border-[#82934e]/45 pt-4">
        {project.stackTags.slice(0, 4).map((tag) => (
          <span
            key={tag}
            className="rounded-md border-[1.5px] border-[#82934e]/75 bg-[#606c38]/35 px-2.5 py-1 font-mono text-[11px] text-[#fefae0]/95"
          >
            {tag}
          </span>
        ))}
      </div>
    </article>
  );
}
