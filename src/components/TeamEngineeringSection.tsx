import { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import type { AboutContent } from '../data/siteContent';
import {
  MaskedReveal,
  RACE_EASE,
  renderBoldDrivers,
  ScrollDepthStage,
} from './MotionPrimitives';

interface TeamEngineeringSectionProps {
  about: AboutContent;
}

export function TeamEngineeringSection({ about }: TeamEngineeringSectionProps) {
  const prefersReduced = useReducedMotion();
  const emblemRef = useRef<HTMLDivElement | null>(null);

  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const smoothX = useSpring(pointerX, { stiffness: 200, damping: 24 });
  const smoothY = useSpring(pointerY, { stiffness: 200, damping: 24 });
  const rotateY = useTransform(smoothX, [0, 1], [-8, 8]);
  const rotateX = useTransform(smoothY, [0, 1], [6, -6]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || !emblemRef.current) return;
    const rect = emblemRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerX.set((e.clientX - rect.left) / rect.width);
    pointerY.set((e.clientY - rect.top) / rect.height);
  };

  const handlePointerLeave = () => {
    pointerX.set(0.5);
    pointerY.set(0.5);
  };

  return (
    <section
      id="team"
      className="relative overflow-hidden border-b border-white/10 bg-[#07070A]/92 py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -left-24 h-80 w-80 -translate-y-1/2 rounded-full bg-[#D91E2A]/12 blur-[120px]"
      />
      <div className="relative z-10 mx-auto max-w-[1320px] px-6">
        <ScrollDepthStage>
          <div className="relative grid grid-cols-1 items-stretch gap-8 overflow-hidden border border-white/12 surface-gradient-card p-8 sm:p-10 lg:grid-cols-12">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 left-0 h-[2px] bg-gradient-racing-bar opacity-80"
            />

            {/* Left: Official Team Emblem Block with 3D Tilt & Precision Rings */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.48, ease: RACE_EASE }}
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              ref={emblemRef}
              className="group relative flex flex-col justify-between overflow-hidden border border-white/10 bg-black/90 p-8 [perspective:900px] lg:col-span-5"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="font-mono text-xs font-semibold text-gradient-racing uppercase">
                  {about.locationBadge}
                </span>
                <span className="font-mono text-xs text-zinc-400">{about.sanctionBadge}</span>
              </div>

              <div className="relative my-8 flex items-center justify-center py-6">
                {!prefersReduced && (
                  <motion.svg
                    aria-hidden="true"
                    viewBox="0 0 220 220"
                    className="pointer-events-none absolute h-52 w-52 text-white/15 transition-colors duration-300 group-hover:text-rose-500/55"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 38, repeat: Infinity, ease: 'linear' }}
                  >
                    <circle
                      cx="110"
                      cy="110"
                      r="98"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1"
                      strokeDasharray="6 10"
                    />
                    <circle
                      cx="110"
                      cy="110"
                      r="82"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="0.75"
                      strokeDasharray="24 14"
                    />
                  </motion.svg>
                )}

                <motion.div
                  style={prefersReduced ? undefined : { rotateX, rotateY }}
                  whileHover={prefersReduced ? undefined : { scale: 1.05 }}
                  transition={{ duration: 0.25, ease: RACE_EASE }}
                  className="relative z-10 flex h-36 w-56 items-center justify-center border border-white/20 bg-white p-5 shadow-[0_20px_50px_-18px_rgba(249,115,22,0.35),0_12px_32px_-14px_rgba(217,30,42,0.55)] transition-colors duration-300 group-hover:border-[#D91E2A]"
                >
                  <img
                    src="/logo.png"
                    alt="Trimoorty Racing Team Logo"
                    className="h-full w-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                </motion.div>
              </div>

              <div className="space-y-2 border-t border-white/10 pt-4 font-mono text-xs text-zinc-400">
                {about.metaRows.map((row) => (
                  <div key={row.id} className="flex justify-between gap-4">
                    <span className="shrink-0">{row.label}</span>
                    <span className="text-right text-zinc-200">
                      {renderBoldDrivers(row.value)}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Right: Fully Admin-Editable About Us Content */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.08, ease: RACE_EASE }}
              className="flex flex-col justify-between lg:col-span-7 lg:pl-4"
            >
              <div>
                <p className="font-mono text-xs font-semibold tracking-[0.18em] text-gradient-racing uppercase">
                  {about.eyebrow}
                </p>
                <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight uppercase sm:text-5xl">
                  <MaskedReveal className="text-gradient-steel">{about.headline}</MaskedReveal>
                </h2>

                <p className="mt-5 text-base leading-relaxed text-zinc-200">
                  {renderBoldDrivers(about.leadParagraph)}
                </p>
                {about.bodyParagraphs.map((para, idx) => (
                  <p key={idx} className="mt-4 text-sm leading-relaxed text-zinc-400">
                    {renderBoldDrivers(para)}
                  </p>
                ))}
              </div>

              {about.pillars.length > 0 && (
                <div className="mt-8 grid grid-cols-1 gap-4 border-t border-white/10 pt-6 sm:grid-cols-3">
                  {about.pillars.map((item, idx) => (
                    <motion.div
                      key={item.id}
                      initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{ duration: 0.36, delay: 0.14 + idx * 0.06, ease: RACE_EASE }}
                      className="group/item relative pt-3"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute top-0 right-0 left-0 h-[2px] origin-left scale-x-0 bg-gradient-racing-bar transition-transform duration-300 ease-out group-hover/item:scale-x-100"
                      />
                      <div
                        className={`font-display text-2xl font-bold uppercase ${
                          item.accent ? 'text-gradient-racing' : 'text-white'
                        }`}
                      >
                        {item.title}
                      </div>
                      <div className="mt-0.5 font-mono text-xs text-zinc-400">
                        {item.subtitle}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        </ScrollDepthStage>
      </div>
    </section>
  );
}
