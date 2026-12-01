import { useEffect, useRef, useState } from 'react';
import { Loader2, MousePointerClick, X } from 'lucide-react';
import { getSafeHref } from '../services/portfolioApi';

interface ScaledIframePreviewProps {
  src: string;
  title: string;
  posterUrl?: string;
  fallbackPosterUrl?: string;
  isActive?: boolean;
  onActivate?: () => void;
  onDeactivate?: () => void;
}

const VIEWPORT_WIDTH = 1440;
const VIEWPORT_HEIGHT = 900;

export function ScaledIframePreview({
  src,
  title,
  posterUrl,
  fallbackPosterUrl,
  isActive,
  onActivate,
  onDeactivate,
}: ScaledIframePreviewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.35);
  const [internalActive, setInternalActive] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [activePosterSrc, setActivePosterSrc] = useState<string | undefined>(
    posterUrl ?? fallbackPosterUrl
  );

  const safeSrc = getSafeHref(src);
  const safePosterUrl = activePosterSrc ? getSafeHref(activePosterSrc) : '#';
  const hasPoster = safePosterUrl !== '#';
  const active = isActive !== undefined ? isActive : internalActive;

  useEffect(() => {
    setActivePosterSrc(posterUrl ?? fallbackPosterUrl);
  }, [posterUrl, fallbackPosterUrl]);

  const handlePosterError = () => {
    if (
      activePosterSrc === posterUrl &&
      fallbackPosterUrl &&
      fallbackPosterUrl !== posterUrl
    ) {
      setActivePosterSrc(fallbackPosterUrl);
      return;
    }
    setActivePosterSrc(undefined);
  };

  useEffect(() => {
    if (!active) {
      setIframeLoaded(false);
    }
  }, [active]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = (width: number) => {
      if (width > 0) {
        setScale(width / VIEWPORT_WIDTH);
      }
    };

    updateScale(el.getBoundingClientRect().width);

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        updateScale(entry.contentRect.width);
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (safeSrc === '#') return null;

  const handleActivate = () => {
    setIframeLoaded(false);
    if (isActive === undefined) {
      setInternalActive(true);
    }
    onActivate?.();
  };

  const handleDeactivate = () => {
    setIframeLoaded(false);
    if (isActive === undefined) {
      setInternalActive(false);
    }
    onDeactivate?.();
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full shrink-0 aspect-[16/10] min-h-[220px] sm:min-h-[260px] overflow-hidden rounded-xl border-[1.5px] bg-[#0d1407] transition-[border-color,box-shadow] duration-200 ${
        active
          ? 'border-[#dda15e] ring-1 ring-[#dda15e]/45'
          : 'border-[#82934e]/60'
      }`}
    >
      {active ? (
        <>
          <iframe
            src={safeSrc}
            title={title}
            onLoad={() => setIframeLoaded(true)}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            className="border-0 pointer-events-auto"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: `${VIEWPORT_WIDTH}px`,
              height: `${VIEWPORT_HEIGHT}px`,
              transformOrigin: 'top left',
              transform: `scale(${scale})`,
            }}
          />

          <div
            aria-hidden={iframeLoaded}
            className={`absolute inset-0 z-10 transition-opacity duration-300 ${
              iframeLoaded ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
          >
            {hasPoster ? (
              <img
                src={safePosterUrl}
                alt={`${title} desktop preview`}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={handlePosterError}
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-[#16200d] via-[#0d1407] to-[#1a2610]" />
            )}
            <div className="absolute inset-0 flex items-center justify-center bg-[#0d1407]/50 backdrop-blur-[1px]">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/75 px-3 py-1.5 font-mono text-[11px] font-medium text-[#fefae0] shadow-lg">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#dda15e]" />
                Loading live demo...
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDeactivate}
            aria-label={`Close ${title} live demo`}
            className="absolute top-2.5 right-2.5 z-20 inline-flex items-center gap-1 rounded-md border border-white/15 bg-black/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm transition-colors hover:bg-black/90 cursor-pointer"
          >
            <X className="h-3 w-3 text-[#dda15e]" />
            Close Demo
          </button>
        </>
      ) : (
        <>
          {hasPoster ? (
            <img
              src={safePosterUrl}
              alt={`${title} desktop preview`}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={handlePosterError}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#16200d] via-[#0d1407] to-[#1a2610] p-6 text-center">
              <span className="font-mono text-xs uppercase tracking-widest text-[#dda15e]/80">
                Live Interactive Preview
              </span>
              <span className="mt-1.5 text-sm font-medium text-[#fefae0]/70">
                {title}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={handleActivate}
            aria-label={`Interact with ${title} live preview`}
            className="group/overlay absolute inset-0 z-10 flex items-start justify-end bg-gradient-to-b from-[#0d1407]/45 via-transparent to-transparent p-2.5 transition-colors hover:from-[#0d1407]/60 cursor-pointer"
          >
            <span className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-black/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm transition-colors group-hover/overlay:bg-black/90">
              <MousePointerClick className="h-3 w-3 text-[#dda15e]" />
              Click to interact
            </span>
          </button>
        </>
      )}
    </div>
  );
}
