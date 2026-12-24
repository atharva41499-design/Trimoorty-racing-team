import { motion, useReducedMotion } from 'motion/react';
import { MaskedReveal, RACE_EASE, ScrollDepthStage } from './MotionPrimitives';

export function ProgramsSection() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="programs"
      className="relative border-b border-white/10 bg-[#07070A]/90 py-24"
    >
      <div className="mx-auto max-w-[1320px] px-6">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.48, ease: RACE_EASE }}
          className="max-w-2xl"
        >
          <p className="font-mono text-xs font-semibold tracking-[0.18em] text-gradient-racing uppercase">
            Arrive &amp; Drive
          </p>
          <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-white uppercase sm:text-5xl">
            <MaskedReveal>Arrive, Drive &amp; Dominate The Hill</MaskedReveal>
          </h2>
          <p className="mt-3 text-base text-zinc-400">
            This isn&apos;t just a car rental—we bring race-spec machines built to perform and a
            complete pit crew behind you.
          </p>
        </motion.div>

        {/* Scroll-linked 3D asymmetric 12-column layout (All 3 pillars visible immediately) */}
        <ScrollDepthStage className="mt-12">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={prefersReduced ? undefined : { y: -4 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.48, ease: RACE_EASE }}
              className="border-top-gradient-racing surface-gradient-card group relative flex flex-col justify-between overflow-hidden border border-white/12 p-8 transition-colors duration-200 hover:border-[#D91E2A]/60 lg:col-span-7"
            >
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <span className="font-mono text-xs text-zinc-400">Race-Ready Vehicles</span>
                  <span className="font-mono text-xs font-semibold text-gradient-racing">
                    FMSCI &amp; INAC Specs
                  </span>
                </div>
                <h3 className="mt-6 font-display text-3xl font-bold text-white uppercase sm:text-4xl">
                  Turn-Key Competition Cars
                </h3>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
                  Competition cars prepped to FMSCI &amp; INAC specs—sorted suspension, safety cages,
                  and race calibration ready for tarmac &amp; hill climbs with zero prep hassle.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-4 border-t border-white/10 pt-6 sm:grid-cols-3">
                {[
                  { label: 'Spec', val: 'INAC 3 & Stage 2' },
                  { label: 'Readiness', val: 'Track Tested' },
                  { label: 'Operations', val: 'Zero Prep Hassle' },
                ].map((spec, idx) => (
                  <motion.div
                    key={spec.label}
                    initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.35, delay: 0.1 + idx * 0.06, ease: RACE_EASE }}
                  >
                    <div className="font-mono text-xs text-zinc-500 uppercase">{spec.label}</div>
                    <div className="mt-1 text-sm font-semibold text-white">{spec.val}</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <div className="flex flex-col gap-6 lg:col-span-5">
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={prefersReduced ? undefined : { y: -4 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.48, delay: 0.08, ease: RACE_EASE }}
                className="group relative flex-1 overflow-hidden border border-white/10 bg-[#0A0A0E] p-7 transition-colors duration-200 hover:border-[#E11D48]/50"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="font-mono text-xs text-zinc-400">Coaching &amp; Testing</span>
                  <span className="font-mono text-xs text-zinc-400">Theory · Practical</span>
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold text-white uppercase">
                  Driver Coaching &amp; Pre-Track Testing
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                  Includes Driver Coaching (Theory &amp; Practical) plus dedicated testing before
                  hitting the track so you dial in braking points and lines early.
                </p>
              </motion.div>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={prefersReduced ? undefined : { y: -4 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.48, delay: 0.16, ease: RACE_EASE }}
                className="group relative flex-1 overflow-hidden border border-white/10 bg-[#0A0A0E] p-7 transition-colors duration-200 hover:border-[#E11D48]/50"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="font-mono text-xs text-zinc-400">
                    Pit &amp; Tuning Support
                  </span>
                  <span className="font-mono text-xs text-zinc-400">Championship Tuners</span>
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold text-white uppercase">
                  Mechanics, Management &amp; Stage 2 Tuning
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                  Dedicated professional mechanics, team &amp; driver management at the event, plus
                  bespoke engine &amp; Stage 2 tuning from championship tuners.
                </p>
              </motion.div>
            </div>
          </div>
        </ScrollDepthStage>
      </div>
    </section>
  );
}
