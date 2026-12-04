import { AnimatePresence, motion } from 'motion/react';

interface AnimatedCarGraphicProps {
  carKey: string;
  src: string;
  alt: string;
}

export function AnimatedCarGraphic({ carKey, src, alt }: AnimatedCarGraphicProps) {
  return (
    <div className="group relative flex h-full w-full items-end justify-end overflow-hidden bg-black">
      <AnimatePresence mode="wait">
        <motion.div
          key={carKey}
          initial={{ opacity: 0, x: 56, scale: 0.985 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 48, scale: 0.985 }}
          transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          className="relative flex h-full w-full items-end justify-end"
        >
          {/* Original half-car line-art anchored flush to the right edge */}
          <img
            src={src}
            alt={alt}
            className="h-full max-h-full w-full object-contain object-right select-none transition-transform duration-500 ease-out group-hover:scale-[1.02]"
            referrerPolicy="no-referrer"
          />

          {/* In-image light-beam reveal sweep across the car's bodywork when switching */}
          <motion.div
            aria-hidden="true"
            initial={{ x: '-100%', opacity: 0.85 }}
            animate={{ x: '130%', opacity: 0 }}
            transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12 mix-blend-screen"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.22) 45%, rgba(217,30,42,0.35) 65%, transparent 100%)',
            }}
          />

          {/* Subtle interactive hover headlight & contour warm-up on top of the car */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 mix-blend-screen transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background:
                'radial-gradient(60% 45% at 62% 52%, rgba(217, 30, 42, 0.16), transparent 75%)',
            }}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
