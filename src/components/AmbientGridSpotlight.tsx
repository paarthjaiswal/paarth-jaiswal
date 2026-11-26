import { useEffect, useState } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'motion/react';

export function AmbientGridSpotlight() {
  const [reducedMotion, setReducedMotion] = useState(false);
  const rawX = useMotionValue(-600);
  const rawY = useMotionValue(-600);

  const springConfig = { stiffness: 150, damping: 25, mass: 0.5 };
  const smoothX = useSpring(rawX, springConfig);
  const smoothY = useSpring(rawY, springConfig);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(media.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    media.addEventListener('change', onChange);

    let rafId = 0;
    let latestX = -600;
    let latestY = -600;

    const handleMouseMove = (e: MouseEvent) => {
      latestX = e.clientX;
      latestY = e.clientY;
      if (!rafId) {
        rafId = window.requestAnimationFrame(() => {
          rawX.set(latestX);
          rawY.set(latestY);
          rafId = 0;
        });
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      media.removeEventListener('change', onChange);
      window.removeEventListener('mousemove', handleMouseMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [rawX, rawY]);

  const maskImage = useMotionTemplate`radial-gradient(500px circle at ${smoothX}px ${smoothY}px, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.35) 45%, rgba(0, 0, 0, 0) 80%)`;
  const glowBackground = useMotionTemplate`radial-gradient(500px circle at ${smoothX}px ${smoothY}px, rgba(221, 161, 94, 0.08), rgba(96, 108, 56, 0.04), transparent 80%)`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-gradient-to-b from-[#18220f] via-[#1c2812] to-[#283618]/85"
    >
      {/* Subtle olive architectural 1px grid */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(96, 108, 56, 0.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(96, 108, 56, 0.09) 1px, transparent 1px)',
          backgroundSize: '96px 96px',
        }}
      />

      {/* Base low-opacity dot matrix */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.14]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="dot-matrix-base"
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="1" cy="1" r="0.85" fill="#606c38" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dot-matrix-base)" />
      </svg>

      {/* Cursor-masked illuminated dot matrix & warm golden-ochre glow */}
      {!reducedMotion && (
        <>
          <motion.div
            className="absolute inset-0"
            style={{
              WebkitMaskImage: maskImage,
              maskImage,
            }}
          >
            <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern
                  id="dot-matrix-active"
                  width="24"
                  height="24"
                  patternUnits="userSpaceOnUse"
                >
                  <circle cx="1" cy="1" r="1.05" fill="#dda15e" />
                </pattern>
              </defs>
              <rect
                width="100%"
                height="100%"
                fill="url(#dot-matrix-active)"
                opacity="0.35"
              />
            </svg>
          </motion.div>

          <motion.div
            className="absolute inset-0"
            style={{ background: glowBackground }}
          />
        </>
      )}
    </div>
  );
}
