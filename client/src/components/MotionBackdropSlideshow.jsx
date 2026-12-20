import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export default function MotionBackdropSlideshow({
  images = [],
  intervalMs = 6000,
  className = '',
  overlayClassName = 'bg-gradient-to-b from-[#15120f]/80 via-[#15120f]/75 to-[#15120f]/95',
}) {
  const [index, setIndex] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (images.length <= 1 || reducedMotion) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [images.length, intervalMs, reducedMotion]);

  if (!images.length) return null;

  const current = images[index];

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
      aria-hidden="true"
    >
      <AnimatePresence mode="sync">
        <motion.img
          key={current.src}
          src={current.src}
          alt={current.alt || ''}
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 1.08 }}
          animate={
            reducedMotion
              ? { opacity: 1, scale: 1 }
              : {
                  opacity: 0.52,
                  scale: [1.08, 1.02],
                  x: [0, -10],
                }
          }
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{
            opacity: { duration: 1.3, ease: 'easeInOut' },
            scale: { duration: intervalMs / 1000 + 1.5, ease: 'linear' },
            x: { duration: intervalMs / 1000 + 1.5, ease: 'linear' },
          }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </AnimatePresence>

      {/* Deep earth vignette + sage/terracotta atmospheric glow for razor-sharp text legibility */}
      <div className={`absolute inset-0 ${overlayClassName}`} />
      <div
        className="absolute inset-0 opacity-45"
        style={{
          background:
            'radial-gradient(60% 50% at 20% 25%, rgba(91, 140, 105, 0.24), transparent 70%), radial-gradient(50% 45% at 80% 70%, rgba(217, 119, 66, 0.2), transparent 70%)',
        }}
      />
    </div>
  );
}
