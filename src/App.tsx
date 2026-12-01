import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  FileDown,
  Github,
  Linkedin,
  Mail,
  RefreshCw,
  X,
} from 'lucide-react';
import type {
  CredentialItem,
  PortfolioBundle,
  ProjectItem,
} from './types/portfolio';
import {
  fetchAllPortfolioSections,
  getSafeHref,
} from './services/portfolioApi';
import { generateAndDownloadResumePdf } from './utils/pdfGenerator';
import { AmbientGridSpotlight } from './components/AmbientGridSpotlight';
import { BentoCardShell } from './components/BentoCardShell';
import { ScaledIframePreview } from './components/ScaledIframePreview';
import { Chip8Playground } from './components/playgrounds/Chip8Playground';
import { RentsMapPlayground } from './components/playgrounds/RentsMapPlayground';
import { ShopFloorSparkline } from './components/playgrounds/ShopFloorSparkline';
import { CslrPosePlayground } from './components/playgrounds/CslrPosePlayground';
import { McpEvalPlayground } from './components/playgrounds/McpEvalPlayground';
import { SkillMatrix } from './components/SkillMatrix';
import { CredentialsVault } from './components/CredentialsVault';
import { CommandPalette } from './components/CommandPalette';
import { CredentialDrawer, TelemetryDrawer } from './components/Drawers';

const FALLBACK_HERO_PORTRAIT = '/assets/aistudio/fall1_0a9e5228.jpeg';

function hasExpandableSpecs(project: ProjectItem): boolean {
  const hasTechSpecs =
    project.techSpec.architectureFlow.length > 0 ||
    project.techSpec.benchmarks.length > 0 ||
    Boolean(project.techSpec.schemaSnippet.trim());
  const hasPlayground =
    project.previewType === 'playground' && Boolean(project.playgroundType);
  return hasTechSpecs || hasPlayground;
}

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 1024px)').matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const media = window.matchMedia('(min-width: 1024px)');
    setIsDesktop(media.matches);
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

function ProjectImagePreview({
  src,
  fallbackSrc,
  title,
}: {
  src?: string;
  fallbackSrc?: string;
  title: string;
}) {
  const [activeSrc, setActiveSrc] = useState<string | undefined>(
    src ?? fallbackSrc
  );

  useEffect(() => {
    setActiveSrc(src ?? fallbackSrc);
  }, [src, fallbackSrc]);

  const safeUrl = activeSrc ? getSafeHref(activeSrc) : '#';

  const handleError = () => {
    if (activeSrc === src && fallbackSrc && fallbackSrc !== src) {
      setActiveSrc(fallbackSrc);
      return;
    }
    setActiveSrc(undefined);
  };

  return (
    <div className="w-full shrink-0 aspect-[16/10] min-h-[220px] sm:min-h-[260px] overflow-hidden rounded-xl border-[1.5px] border-[#82934e]/60 bg-[#0d1407]">
      {safeUrl !== '#' ? (
        <img
          src={safeUrl}
          alt={title}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={handleError}
          className="h-full w-full object-cover object-top"
        />
      ) : (
        <div className="h-full w-full bg-gradient-to-br from-[#16200d] via-[#0d1407] to-[#1a2610]" />
      )}
    </div>
  );
}

type ProjectSegment =
  | { type: 'wide'; project: ProjectItem }
  | { type: 'masonry'; projects: ProjectItem[] };

export default function App() {
  const isDesktop = useIsDesktop();
  const [portfolio, setPortfolio] = useState<PortfolioBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeSkill, setActiveSkill] = useState<string | null>(null);
  const [activeIframeProjectId, setActiveIframeProjectId] = useState<
    string | null
  >(null);
  const [expandedProjectIds, setExpandedProjectIds] = useState<Set<string>>(
    () => new Set()
  );
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [isTelemetryOpen, setIsTelemetryOpen] = useState(false);
  const [verifyingCredential, setVerifyingCredential] =
    useState<CredentialItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [heroPhotoFailed, setHeroPhotoFailed] = useState(false);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  const loadPortfolio = useCallback(
    async (isManualRefresh = false) => {
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setLoadError(null);

      try {
        const bundle = await fetchAllPortfolioSections();
        setPortfolio(bundle);
        if (isManualRefresh) {
          showToast('Synced latest data from portfolio API');
        }
      } catch (err) {
        setLoadError(
          err instanceof Error
            ? err.message
            : 'Unable to load portfolio data from API.'
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError(null);

    fetchAllPortfolioSections(controller.signal)
      .then((bundle) => {
        setPortfolio(bundle);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setLoadError(
          err instanceof Error
            ? err.message
            : 'Unable to load portfolio data from API.'
        );
      })
      .finally(() => {
        setLoading(false);
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const profile = portfolio?.profile ?? null;
  const telemetry = portfolio?.telemetry ?? null;
  const projectsList = portfolio?.projects.items ?? [];
  const credentialsList = portfolio?.certifications.items ?? [];

  useEffect(() => {
    if (
      activeIframeProjectId &&
      !projectsList.some((project) => project.id === activeIframeProjectId)
    ) {
      setActiveIframeProjectId(null);
    }
  }, [activeIframeProjectId, projectsList]);

  useEffect(() => {
    if (!activeIframeProjectId) return;

    const hasOpenModal =
      isCommandOpen || isTelemetryOpen || Boolean(verifyingCredential);
    if (hasOpenModal) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveIframeProjectId(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeIframeProjectId,
    isCommandOpen,
    isTelemetryOpen,
    verifyingCredential,
  ]);

  const availableSkills = useMemo(() => {
    if (!portfolio) return [];
    const seen = new Set<string>();
    const list: string[] = [];
    for (const cat of portfolio.skills.categories) {
      for (const skill of cat.skills) {
        if (!seen.has(skill)) {
          seen.add(skill);
          list.push(skill);
        }
      }
    }
    return list;
  }, [portfolio]);

  const expandableProjectIds = useMemo(
    () => projectsList.filter(hasExpandableSpecs).map((p) => p.id),
    [projectsList]
  );

  const projectSegments = useMemo<ProjectSegment[]>(() => {
    const segments: ProjectSegment[] = [];
    let currentMasonry: ProjectItem[] = [];

    for (const project of projectsList) {
      if (project.span === '2x1' || project.span === '2x2') {
        if (currentMasonry.length > 0) {
          segments.push({ type: 'masonry', projects: currentMasonry });
          currentMasonry = [];
        }
        segments.push({ type: 'wide', project });
      } else {
        currentMasonry.push(project);
      }
    }

    if (currentMasonry.length > 0) {
      segments.push({ type: 'masonry', projects: currentMasonry });
    }

    return segments;
  }, [projectsList]);

  const allProjectsExpanded =
    expandableProjectIds.length > 0 &&
    expandableProjectIds.every((id) => expandedProjectIds.has(id));

  const toggleProjectSpecs = useCallback((projectId: string) => {
    setExpandedProjectIds((prev) => {
      const next = new Set(prev);
      if (next.has(projectId)) {
        next.delete(projectId);
      } else {
        next.add(projectId);
      }
      return next;
    });
  }, []);

  const toggleAllProjectSpecs = useCallback(() => {
    setExpandedProjectIds(() =>
      allProjectsExpanded ? new Set() : new Set(expandableProjectIds)
    );
  }, [allProjectsExpanded, expandableProjectIds]);

  const heroPhotoUrl =
    profile?.defaultHeroPortraitUrl || FALLBACK_HERO_PORTRAIT;

  const heroPhotoAlt =
    profile?.heroPhotoAlt ||
    `${profile?.name || 'Paarth Jaiswal'} in front of a misty forest waterfall`;

  const handleDownloadResume = useCallback(() => {
    if (!portfolio) {
      showToast('Portfolio data is still loading...');
      return;
    }
    const displayName = portfolio.profile?.name || 'Paarth Jaiswal';
    if (portfolio.profile?.resumeUrl) {
      const safeUrl = getSafeHref(portfolio.profile.resumeUrl);
      if (safeUrl !== '#') {
        window.open(safeUrl, '_blank', 'noopener,noreferrer');
        showToast(`Opened ${displayName.replace(/\s+/g, '_')}_Resume.pdf`);
        return;
      }
    }
    generateAndDownloadResumePdf(portfolio);
    showToast(`Downloaded ${displayName.replace(/\s+/g, '_')}_Resume.pdf`);
  }, [portfolio, showToast]);

  const handleCopyEmail = useCallback(async () => {
    if (!profile) return;
    try {
      await navigator.clipboard.writeText(profile.email);
      showToast(`Copied ${profile.email}`);
    } catch {
      showToast(`Email: ${profile.email}`);
    }
  }, [profile, showToast]);

  const handleJumpTo = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const renderPlayground = (type: string | null, detailed: boolean) => {
    switch (type) {
      case 'chip8':
        return <Chip8Playground detailed={detailed} />;
      case 'rents':
        return <RentsMapPlayground detailed={detailed} />;
      case 'shopfloor':
        return <ShopFloorSparkline detailed={detailed} />;
      case 'cslr':
        return <CslrPosePlayground detailed={detailed} />;
      case 'mcp_evaliq':
        return <McpEvalPlayground detailed={detailed} />;
      default:
        return null;
    }
  };

  const renderProjectPreview = (
    project: PortfolioBundle['projects']['items'][number],
    detailed: boolean
  ) => {
    if (
      project.previewType === 'image' &&
      (project.previewImageUrl || project.fallbackPreviewImageUrl)
    ) {
      return (
        <ProjectImagePreview
          src={project.previewImageUrl}
          fallbackSrc={project.fallbackPreviewImageUrl}
          title={project.title}
        />
      );
    }
    if (project.previewType === 'iframe' && project.liveUrl) {
      return (
        <ScaledIframePreview
          src={project.liveUrl}
          title={project.title}
          posterUrl={project.previewImageUrl}
          fallbackPosterUrl={project.fallbackPreviewImageUrl}
          isActive={activeIframeProjectId === project.id}
          onActivate={() => setActiveIframeProjectId(project.id)}
          onDeactivate={() =>
            setActiveIframeProjectId((curr) =>
              curr === project.id ? null : curr
            )
          }
        />
      );
    }
    return renderPlayground(project.playgroundType, detailed);
  };

  return (
    <div className="relative min-h-screen bg-[#0d1407] text-[#fefae0]">
      <AmbientGridSpotlight />

      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b-2 border-[#82934e]/55 bg-[#16200d]/90 backdrop-blur-md shadow-md shadow-black/35">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-5 py-3.5 sm:px-8">
          {/* Zone 1: Single-line Wordmark */}
          <a
            href="#top"
            className="text-base font-semibold tracking-tight text-[#fefae0] whitespace-nowrap shrink-0"
          >
            {profile?.name || 'Paarth Jaiswal'}
          </a>

          {/* Zone 2: 4 Single-line Nav Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-7 text-sm text-[#fefae0]/70 md:flex"
          >
            <a
              href="#skills"
              className="transition-colors hover:text-[#dda15e] whitespace-nowrap shrink-0"
            >
              Skills
            </a>
            <a
              href="#projects"
              className="transition-colors hover:text-[#dda15e] whitespace-nowrap shrink-0"
            >
              Projects
            </a>
            <a
              href="#credentials"
              className="transition-colors hover:text-[#dda15e] whitespace-nowrap shrink-0"
            >
              Credentials
            </a>
            <a
              href="#contact"
              className="transition-colors hover:text-[#dda15e] whitespace-nowrap shrink-0"
            >
              Contact
            </a>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleDownloadResume}
              disabled={!portfolio}
              className="inline-flex items-center gap-2 rounded-lg bg-[#bc6c25] px-4 py-2 text-xs font-semibold text-[#fefae0] transition-colors hover:bg-[#dda15e] hover:text-[#18220f] disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <FileDown className="h-3.5 w-3.5" />
              Download Resume
            </button>
          </div>
        </div>
      </header>

      {/* API Error Recovery Banner */}
      {loadError && (
        <div className="relative z-20 mx-auto mt-6 max-w-6xl px-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#bc6c25]/70 bg-[#283618]/90 px-5 py-4 text-sm text-[#fefae0]">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-4 w-4 shrink-0 text-[#dda15e]" />
              <span>{loadError}</span>
            </div>
            <button
              type="button"
              onClick={() => loadPortfolio(false)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#bc6c25] px-3.5 py-1.5 text-xs font-semibold text-[#fefae0] hover:bg-[#dda15e] hover:text-[#18220f]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry API Fetch
            </button>
          </div>
        </div>
      )}

      {/* Atmospheric Blended Hero Portrait Section */}
      <section
        id="top"
        className="relative z-10 flex min-h-[82vh] items-center overflow-hidden border-b-2 border-[#82934e]/45"
      >
        {/* Right-Aligned Blended Portrait Container with Multi-Edge Feathering */}
        <div
          className="pointer-events-none relative h-80 w-full select-none z-10 hidden lg:block lg:absolute lg:right-0 lg:top-0 lg:h-full lg:w-[55%]"
          style={{
            maskImage:
              'radial-gradient(ellipse 72% 78% at 62% 45%, rgba(0,0,0,1) 30%, rgba(0,0,0,0.55) 65%, transparent 95%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 72% 78% at 62% 45%, rgba(0,0,0,1) 30%, rgba(0,0,0,0.55) 65%, transparent 95%)',
          }}
        >
          {!heroPhotoFailed ? (
            <img
              src={heroPhotoUrl}
              alt={heroPhotoAlt}
              referrerPolicy="no-referrer"
              onError={() => setHeroPhotoFailed(true)}
              className="h-full w-full object-cover object-[42%_68%] sepia-[12%] contrast-[1.04] brightness-[0.92]"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-[#16200d] via-[#606c38]/40 to-[#0d1407]" />
          )}

          {/* Edge Feathering Overlays */}
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#0d1407] via-[#0d1407]/80 to-transparent" />
          <div className="absolute inset-y-0 left-0 w-36 bg-gradient-to-r from-[#0d1407] via-[#0d1407]/65 to-transparent" />
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#0d1407]/85 via-[#0d1407]/30 to-transparent" />
          <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#0d1407]/85 via-[#0d1407]/30 to-transparent" />
        </div>

        {/* Calm Floating Callouts Around Faded Portrait Edges */}
        {profile && (
          <>
            {profile.heroCallouts?.topRight && (
              <div className="pointer-events-none absolute right-8 top-20 z-20 hidden rounded-lg border-[1.5px] border-[#82934e]/75 bg-[#16200d]/90 px-4 py-2 font-mono text-xs text-[#fefae0] shadow-lg shadow-black/40 backdrop-blur-md lg:block">
                {profile.heroCallouts.topRight}
              </div>
            )}
            {profile.heroCallouts?.bottomRight && (
              <div className="pointer-events-none absolute bottom-12 right-8 z-20 hidden rounded-lg border-[1.5px] border-[#82934e]/75 bg-[#16200d]/90 px-4 py-2 font-mono text-xs text-[#fefae0] shadow-lg shadow-black/40 backdrop-blur-md lg:block">
                {profile.heroCallouts.bottomRight}
              </div>
            )}
          </>
        )}

        {/* Hero Foreground Content */}
        <div className="relative z-20 mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
          <div className="max-w-xl space-y-6">
            {loading && !profile ? (
              <div className="space-y-4">
                <div className="h-4 w-64 animate-pulse rounded bg-[#16200d]" />
                <div className="h-14 w-80 animate-pulse rounded bg-[#16200d]" />
                <div className="h-24 w-full animate-pulse rounded bg-[#16200d]/80" />
              </div>
            ) : (
              <>
                <div className="inline-flex items-center gap-2 font-mono text-xs tracking-wide text-[#dda15e]">
                  <span aria-hidden="true">●</span>
                  <span>
                    {profile?.availabilityBanner ||
                      'AVAILABLE FOR FULL-STACK, SYSTEMS & CLOUD/AI ROLES'}
                  </span>
                </div>

                <div className="space-y-3">
                  <h1
                    className="text-4xl font-semibold tracking-tight text-[#fefae0] sm:text-6xl"
                    style={{ textWrap: 'balance' }}
                  >
                    {profile?.name || 'Paarth Jaiswal'}
                  </h1>
                  <p className="text-lg font-medium leading-snug text-[#dda15e] sm:text-xl">
                    {profile?.tagline ||
                      'Building resilient cloud architectures, low-level systems, and human-centric software.'}
                  </p>
                </div>

                <p className="text-lg leading-relaxed text-[#fefae0]/85">
                  {profile?.summaryHr || ''}
                </p>

                {/* Direct Hero Contact & Social Links: Email, GitHub, LinkedIn */}
                {profile && (profile.email || profile.githubUrl || profile.linkedinUrl) && (
                  <div
                    aria-label="Direct contact and social profiles"
                    className="flex flex-wrap items-center gap-x-5 gap-y-2.5 border-y-[1.5px] border-[#82934e]/55 py-3.5 text-sm"
                  >
                    {profile.email && (
                      <a
                        href={getSafeHref(`mailto:${profile.email}`)}
                        className="inline-flex items-center gap-2 font-mono text-xs text-[#fefae0]/95 transition-colors hover:text-[#dda15e] whitespace-nowrap shrink-0"
                      >
                        <Mail className="h-3.5 w-3.5 text-[#dda15e]" />
                        <span>{profile.email}</span>
                      </a>
                    )}
                    {profile.email && profile.githubUrl && (
                      <span aria-hidden="true" className="hidden text-[#82934e] sm:inline">
                        ·
                      </span>
                    )}
                    {profile.githubUrl && (
                      <a
                        href={getSafeHref(profile.githubUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-mono text-xs text-[#fefae0]/95 transition-colors hover:text-[#dda15e] whitespace-nowrap shrink-0"
                      >
                        <Github className="h-3.5 w-3.5 text-[#dda15e]" />
                        <span>GitHub</span>
                        <ArrowUpRight className="h-3 w-3 text-[#fefae0]/65" />
                      </a>
                    )}
                    {(profile.email || profile.githubUrl) && profile.linkedinUrl && (
                      <span aria-hidden="true" className="hidden text-[#82934e] sm:inline">
                        ·
                      </span>
                    )}
                    {profile.linkedinUrl && (
                      <a
                        href={getSafeHref(profile.linkedinUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-mono text-xs text-[#fefae0]/95 transition-colors hover:text-[#dda15e] whitespace-nowrap shrink-0"
                      >
                        <Linkedin className="h-3.5 w-3.5 text-[#dda15e]" />
                        <span>LinkedIn</span>
                        <ArrowUpRight className="h-3 w-3 text-[#fefae0]/65" />
                      </a>
                    )}
                  </div>
                )}

                {/* Mobile Portrait Preview */}
                <div
                  className="relative h-64 w-full overflow-hidden rounded-2xl lg:hidden"
                  style={{
                    maskImage:
                      'radial-gradient(ellipse 85% 85% at 50% 45%, rgba(0,0,0,1) 45%, transparent 98%)',
                    WebkitMaskImage:
                      'radial-gradient(ellipse 85% 85% at 50% 45%, rgba(0,0,0,1) 45%, transparent 98%)',
                  }}
                >
                  {!heroPhotoFailed && (
                    <img
                      src={heroPhotoUrl}
                      alt={heroPhotoAlt}
                      referrerPolicy="no-referrer"
                      onError={() => setHeroPhotoFailed(true)}
                      className="h-full w-full object-cover object-[42%_68%] sepia-[12%] contrast-[1.04] brightness-[0.92]"
                    />
                  )}
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0d1407] to-transparent" />
                </div>

                {/* Clean Action Row */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleDownloadResume}
                    disabled={!portfolio}
                    className="inline-flex items-center gap-1.5 rounded-lg border-[1.5px] border-[#dda15e]/65 bg-[#bc6c25] px-5 py-2.5 text-sm font-semibold text-[#fefae0] shadow-md shadow-black/30 transition-colors hover:bg-[#dda15e] hover:text-[#0d1407] disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    Download Resume
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleJumpTo('projects')}
                    className="inline-flex items-center gap-2 rounded-lg border-[1.5px] border-[#82934e]/85 bg-[#16200d]/90 px-4 py-2.5 text-sm font-medium text-[#fefae0] backdrop-blur-md transition-colors hover:border-[#dda15e] hover:text-[#dda15e] whitespace-nowrap shrink-0"
                  >
                    Explore Work
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    disabled={!profile}
                    className="inline-flex items-center gap-2 rounded-lg border-[1.5px] border-[#82934e]/75 bg-[#16200d]/75 px-4 py-2.5 text-sm font-medium text-[#fefae0]/95 backdrop-blur-md transition-colors hover:border-[#dda15e] hover:text-[#fefae0] disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <Copy className="h-3.5 w-3.5 text-[#dda15e]" />
                    Copy Email
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <main className="relative z-10 mx-auto max-w-6xl px-5 pb-24 sm:px-8">
        {/* Interactive Skill-to-Proof Matrix (Dynamic from /api/skills) */}
        <SkillMatrix
          skillsData={portfolio?.skills ?? null}
          projects={projectsList}
          credentials={credentialsList}
          activeSkill={activeSkill}
          loading={loading}
          onSelectSkill={setActiveSkill}
        />

        {/* Decluttered 2-Column Project Bento Grid (Dynamic from /api/projects) */}
        <section
          id="projects"
          aria-labelledby="projects-heading"
          className="scroll-mt-24 py-20"
        >
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs text-[#dda15e]">
                {portfolio?.projects.section.eyebrow ??
                  'Interactive Systems & Product Architecture'}
              </p>
              <h2
                id="projects-heading"
                className="mt-1.5 text-2xl font-semibold tracking-tight text-[#fefae0] sm:text-3xl"
              >
                {portfolio?.projects.section.heading ??
                  'Flagship Engineering Work'}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {activeSkill && (
                <button
                  type="button"
                  onClick={() => setActiveSkill(null)}
                  className="inline-flex items-center gap-1.5 rounded-lg border-[1.5px] border-[#dda15e] bg-[#16200d] px-3.5 py-1.5 font-mono text-xs text-[#dda15e] transition-colors hover:bg-[#606c38]/40"
                >
                  Active Filter: {activeSkill}
                  <X className="h-3.5 w-3.5" />
                </button>
              )}

              {expandableProjectIds.length > 0 && (
                <button
                  type="button"
                  onClick={toggleAllProjectSpecs}
                  aria-expanded={allProjectsExpanded}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-md border-[1.5px] px-3 py-1.5 font-mono text-[11px] font-medium transition-colors whitespace-nowrap ${
                    allProjectsExpanded
                      ? 'border-[#dda15e] bg-[#dda15e] text-[#0d1407]'
                      : 'border-[#82934e]/75 bg-[#0d1407]/85 text-[#fefae0]/90 hover:border-[#dda15e] hover:text-[#dda15e]'
                  }`}
                >
                  {allProjectsExpanded ? (
                    <>
                      Collapse All Specs
                      <ChevronUp className="h-3.5 w-3.5" />
                    </>
                  ) : (
                    <>
                      Expand All Specs
                      <ChevronDown className="h-3.5 w-3.5 text-[#dda15e]" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-80 animate-pulse rounded-2xl border-[1.5px] border-[#82934e]/45 bg-[#16200d]/70 p-8"
                />
              ))}
            </div>
          ) : projectsList.length === 0 ? (
            <div className="rounded-2xl border-[1.5px] border-[#82934e]/60 bg-[#16200d]/85 p-8 text-center text-sm text-[#fefae0]/75">
              No projects returned from{' '}
              <code className="font-mono text-[#dda15e]">/api/projects</code>.
            </div>
          ) : (
            <div className="flex flex-col gap-8">
              {projectSegments.map((segment, segIndex) => {
                const renderCard = (project: ProjectItem) => {
                  const isMatch =
                    !activeSkill || project.skills.includes(activeSkill);
                  const isHighlighted = Boolean(activeSkill && isMatch);
                  const isDimmed = Boolean(activeSkill && !isMatch);
                  const canExpand = hasExpandableSpecs(project);
                  const isExpanded = expandedProjectIds.has(project.id);

                  return (
                    <BentoCardShell
                      key={project.id}
                      project={project}
                      isExpanded={isExpanded}
                      canExpand={canExpand}
                      onToggleExpand={() => toggleProjectSpecs(project.id)}
                      isHighlighted={isHighlighted}
                      isDimmed={isDimmed}
                      isLiveActive={activeIframeProjectId === project.id}
                    >
                      {(detailed) => renderProjectPreview(project, detailed)}
                    </BentoCardShell>
                  );
                };

                if (segment.type === 'wide') {
                  return (
                    <div key={`wide-${segment.project.id}`} className="w-full">
                      {renderCard(segment.project)}
                    </div>
                  );
                }

                if (!isDesktop) {
                  return (
                    <div
                      key={`masonry-mobile-${segIndex}`}
                      className="flex flex-col gap-8"
                    >
                      {segment.projects.map(renderCard)}
                    </div>
                  );
                }

                const leftProjects = segment.projects.filter(
                  (_, idx) => idx % 2 === 0
                );
                const rightProjects = segment.projects.filter(
                  (_, idx) => idx % 2 === 1
                );

                return (
                  <div
                    key={`masonry-desktop-${segIndex}`}
                    className="grid grid-cols-2 items-start gap-8"
                  >
                    <div className="flex min-w-0 flex-col gap-8">
                      {leftProjects.map(renderCard)}
                    </div>
                    <div className="flex min-w-0 flex-col gap-8">
                      {rightProjects.map(renderCard)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Verifiable Credentials & Milestones Vault (Dynamic 4-Column API from /api/certifications) */}
        <CredentialsVault
          certificationsData={portfolio?.certifications ?? null}
          activeSkill={activeSkill}
          loading={loading}
          onVerify={(cred) => setVerifyingCredential(cred)}
        />

        {/* Contact & Footer Section */}
        <footer
          id="contact"
          className="scroll-mt-24 rounded-2xl border-[1.5px] border-[#82934e]/65 bg-[#16200d]/90 p-7 shadow-xl shadow-black/40 backdrop-blur-md sm:p-10"
        >
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="space-y-2">
              <p className="font-mono text-xs text-[#dda15e]">
                {profile?.footer?.eyebrow || 'Direct Engineering Inquiry'}
              </p>
              <h2 className="text-xl font-semibold tracking-tight text-[#fefae0] sm:text-2xl">
                {profile?.footer?.heading ||
                  'Ready for Full-Stack, Systems & Cloud/AI Roles'}
              </h2>
              <p className="text-sm text-[#fefae0]/80">
                {profile?.footer?.description || (
                  <>
                    Reach out directly at{' '}
                    <span className="font-mono text-[#fefae0]">
                      {profile?.email || 'emailforpaarth69@gmail.com'}
                    </span>{' '}
                    or download the verified PDF dossier.
                  </>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {profile?.email && (
                <a
                  href={getSafeHref(`mailto:${profile.email}`)}
                  className="inline-flex items-center gap-2 rounded-lg border-[1.5px] border-[#82934e]/80 bg-[#0d1407]/90 px-4 py-2.5 text-xs font-medium text-[#fefae0] transition-colors hover:border-[#dda15e] whitespace-nowrap shrink-0"
                >
                  <Mail className="h-3.5 w-3.5 text-[#dda15e]" />
                  Email {profile.name ? profile.name.split(' ')[0] : 'Me'}
                </a>
              )}
              <button
                type="button"
                onClick={handleCopyEmail}
                disabled={!profile?.email}
                className="inline-flex items-center gap-2 rounded-lg border-[1.5px] border-[#82934e]/80 bg-[#0d1407]/90 px-4 py-2.5 text-xs font-medium text-[#fefae0] transition-colors hover:border-[#dda15e] disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <Copy className="h-3.5 w-3.5 text-[#dda15e]" />
                Copy Email
              </button>
              <button
                type="button"
                onClick={handleDownloadResume}
                disabled={!portfolio}
                className="inline-flex items-center gap-2 rounded-lg border-[1.5px] border-[#dda15e]/65 bg-[#bc6c25] px-4 py-2.5 text-xs font-semibold text-[#fefae0] transition-colors hover:bg-[#dda15e] hover:text-[#0d1407] disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <FileDown className="h-3.5 w-3.5" />
                Resume PDF
              </button>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t-[1.5px] border-[#82934e]/45 pt-5 text-xs text-[#fefae0]/70">
            <div className="flex items-center gap-5">
              <span>
                {profile?.footer?.copyrightText ||
                  `© 2026 ${profile?.name || 'Paarth Jaiswal'}`}
              </span>
              {profile?.githubUrl && (
                <a
                  href={getSafeHref(profile.githubUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#fefae0]/85 transition-colors hover:text-[#dda15e]"
                >
                  <Github className="h-3.5 w-3.5" />
                  GitHub
                </a>
              )}
              {profile?.linkedinUrl && (
                <a
                  href={getSafeHref(profile.linkedinUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#fefae0]/85 transition-colors hover:text-[#dda15e]"
                >
                  <Linkedin className="h-3.5 w-3.5" />
                  LinkedIn
                </a>
              )}
            </div>
            <button
              type="button"
              onClick={() => setIsTelemetryOpen(true)}
              className="font-mono text-[11px] text-[#fefae0]/80 transition-colors hover:text-[#dda15e]"
            >
              Inspect Live API JSON ({telemetry?.commitHash ?? '---'})
            </button>
          </div>
        </footer>
      </main>

      {/* Command Palette (Cmd/Ctrl + K) */}
      <CommandPalette
        open={isCommandOpen}
        onClose={() => setIsCommandOpen(false)}
        activeSkill={activeSkill}
        profileName={profile?.name || 'Paarth Jaiswal'}
        profileEmail={profile?.email || 'emailforpaarth69@gmail.com'}
        commitHash={telemetry?.commitHash ?? '---'}
        availableSkills={availableSkills}
        onDownloadResume={handleDownloadResume}
        onCopyEmail={handleCopyEmail}
        onSelectSkill={setActiveSkill}
        onOpenTelemetry={() => setIsTelemetryOpen(true)}
        onJumpTo={handleJumpTo}
      />

      {/* Drawers */}
      <TelemetryDrawer
        open={isTelemetryOpen}
        onClose={() => setIsTelemetryOpen(false)}
        portfolio={portfolio}
        onRefresh={() => loadPortfolio(true)}
        refreshing={refreshing}
      />
      <CredentialDrawer
        credential={verifyingCredential}
        onClose={() => setVerifyingCredential(null)}
      />

      {/* Non-blocking Toast Confirmation */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-lg border-[1.5px] border-[#dda15e]/75 bg-[#16200d]/95 px-4 py-2.5 font-mono text-xs text-[#fefae0] shadow-xl backdrop-blur-md"
          >
            <Check className="h-3.5 w-3.5 text-[#dda15e]" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
