import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

const SLIDES = [
  {
    id: 'slide-donors',
    step: '01 · DONORS LIST',
    title: 'Surplus Food Listed in Seconds',
    desc: 'Restaurants, caterers, and households log fresh surplus meals with safe-to-eat windows.',
    accent: '#9ed0ac',
  },
  {
    id: 'slide-ngos',
    step: '02 · VERIFIED NGOS',
    title: 'Live GPS Pickup & Route Dispatch',
    desc: 'Verified NGOs accept nearby donations first-come, first-served and navigate straight to pickup.',
    accent: '#f3b183',
  },
  {
    id: 'slide-delivered',
    step: '03 · PEOPLE FED',
    title: 'Tracked Delivery to Communities',
    desc: 'Every meal is tracked from Listed to Delivered so good food reaches people in need.',
    accent: '#e7cda9',
  },
];

export default function RescueMotionSlides() {
  const [active, setActive] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % SLIDES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [reducedMotion]);

  const slide = SLIDES[active];

  return (
    <div className="relative overflow-hidden py-6 sm:py-8">
      {/* Running title marquee gliding behind/through the sliding text */}
      <div
        className="pointer-events-none select-none overflow-hidden whitespace-nowrap mb-3 opacity-20"
        aria-hidden="true"
      >
        <motion.div
          animate={reducedMotion ? {} : { x: ['0%', '-50%'] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
          className="inline-flex gap-8 font-display text-4xl sm:text-5xl font-extrabold uppercase tracking-wider text-white"
        >
          <span>FOODBRIDGE · DONORS · VERIFIED NGOS · PEOPLE FED ·</span>
          <span>FOODBRIDGE · DONORS · VERIFIED NGOS · PEOPLE FED ·</span>
        </motion.div>
      </div>

      {/* Frameless sliding text stage (no card) */}
      <div className="relative min-h-[175px] flex flex-col justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, x: 48 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -48 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-3"
          >
            <div className="flex items-center gap-3">
              <span
                className="h-0.5 w-8 rounded-full"
                style={{ backgroundColor: slide.accent }}
              />
              <span
                className="text-xs font-bold tracking-[0.2em] uppercase"
                style={{ color: slide.accent }}
              >
                {slide.step}
              </span>
            </div>

            <h2 className="font-display text-2xl sm:text-4xl font-bold text-white leading-tight drop-shadow-md">
              {slide.title}
            </h2>

            <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-md">
              {slide.desc}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Minimalist sliding text indicators (no card boxes) */}
      <div className="mt-6 flex items-center gap-5 text-xs font-semibold">
        {SLIDES.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setActive(idx)}
            className={`relative pb-1.5 transition-colors cursor-pointer ${
              idx === active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {idx === 0 ? 'Donors List' : idx === 1 ? 'Verified NGOs' : 'People Fed'}
            {idx === active && (
              <motion.span
                layoutId="slide-underline"
                className="absolute left-0 right-0 bottom-0 h-0.5 rounded-full"
                style={{ backgroundColor: s.accent }}
              />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
