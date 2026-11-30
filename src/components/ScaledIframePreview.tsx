import { useEffect, useRef, useState } from 'react';
import { Lock, MousePointerClick } from 'lucide-react';
import { getSafeHref } from '../services/portfolioApi';

interface ScaledIframePreviewProps {
  src: string;
  title: string;
  interactive?: boolean;
}

const VIEWPORT_WIDTH = 1440;
const VIEWPORT_HEIGHT = 900;

export function ScaledIframePreview({
  src,
  title,
  interactive = false,
}: ScaledIframePreviewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(0.35);
  const [unlocked, setUnlocked] = useState(false);

  const safeSrc = getSafeHref(src);
  const isInteractive = interactive || unlocked;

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

  return (
    <div
      ref={containerRef}
      className="relative w-full shrink-0 aspect-[16/10] min-h-[220px] sm:min-h-[260px] overflow-hidden rounded-xl border-[1.5px] border-[#82934e]/60 bg-[#0d1407]"
    >
      <iframe
        src={safeSrc}
        title={title}
        loading="lazy"
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        className={`border-0 ${
          isInteractive ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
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

      {!isInteractive ? (
        <button
          type="button"
          onClick={() => setUnlocked(true)}
          aria-label={`Interact with ${title} live preview`}
          className="group/overlay absolute inset-0 z-10 flex items-start justify-end bg-gradient-to-b from-[#0d1407]/45 via-transparent to-transparent p-2.5 transition-colors hover:from-[#0d1407]/60"
        >
          <span className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-black/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm transition-colors group-hover/overlay:bg-black/90">
            <MousePointerClick className="h-3 w-3 text-[#dda15e]" />
            Click to interact
          </span>
        </button>
      ) : (
        !interactive && (
          <button
            type="button"
            onClick={() => setUnlocked(false)}
            aria-label={`Lock scroll on ${title} live preview`}
            className="absolute top-2.5 right-2.5 z-20 inline-flex items-center gap-1 rounded-md border border-white/15 bg-black/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm transition-colors hover:bg-black/90"
          >
            <Lock className="h-3 w-3 text-[#dda15e]" />
            Lock scroll
          </button>
        )
      )}
    </div>
  );
}
