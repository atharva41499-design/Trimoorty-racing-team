import { motion } from 'motion/react';

export function ProgramsSection() {
  return (
    <section id="programs" className="border-b border-zinc-200 bg-[#F7F6F2] py-24">
      <div className="mx-auto max-w-[1320px] px-6">
        <div className="max-w-2xl">
          <p className="font-mono text-xs tracking-[0.18em] text-[#D91E2A] uppercase">
            02. What Can You Expect
          </p>
          <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-[#111113] uppercase sm:text-5xl">
            Arrive, Drive &amp; Dominate The Hill
          </h2>
          <p className="mt-3 text-base text-zinc-600">
            This isn&apos;t just a car rental—we bring race-spec machines built to perform and a
            complete pit crew behind you.
          </p>
        </div>

        {/* Asymmetric 12-column editorial layout */}
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between border border-zinc-200 bg-white p-8 lg:col-span-7"
          >
            <div>
              <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
                <span className="font-mono text-xs text-zinc-500">01. Race-Ready Vehicles</span>
                <span className="font-mono text-xs font-medium text-[#D91E2A]">
                  FMSCI &amp; INAC Specs
                </span>
              </div>
              <h3 className="mt-6 font-display text-3xl font-bold text-[#111113] uppercase sm:text-4xl">
                Turn-Key Competition Cars
              </h3>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-600 sm:text-base">
                Competition cars prepped to FMSCI &amp; INAC specs—sorted suspension, safety cages,
                and race calibration ready for tarmac &amp; hill climbs with zero prep hassle.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 border-t border-zinc-200 pt-6 sm:grid-cols-3">
              <div>
                <div className="font-mono text-xs text-zinc-500 uppercase">Spec</div>
                <div className="mt-1 text-sm font-semibold text-[#111113]">INAC 3 &amp; Stage 2</div>
              </div>
              <div>
                <div className="font-mono text-xs text-zinc-500 uppercase">Readiness</div>
                <div className="mt-1 text-sm font-semibold text-[#111113]">Track Tested</div>
              </div>
              <div>
                <div className="font-mono text-xs text-zinc-500 uppercase">Operations</div>
                <div className="mt-1 text-sm font-semibold text-[#111113]">Zero Prep Hassle</div>
              </div>
            </div>
          </motion.div>

          <div className="flex flex-col gap-6 lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1 border border-zinc-200 bg-white p-7"
            >
              <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
                <span className="font-mono text-xs text-zinc-500">02. Coaching &amp; Testing</span>
                <span className="font-mono text-xs text-zinc-500">Theory · Practical</span>
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold text-[#111113] uppercase">
                Driver Coaching &amp; Pre-Track Testing
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
                Includes Driver Coaching (Theory &amp; Practical) plus dedicated testing before
                hitting the track so you dial in braking points and lines early.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.4, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1 border border-zinc-200 bg-white p-7"
            >
              <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
                <span className="font-mono text-xs text-zinc-500">
                  03. Full Pit &amp; Tuning Support
                </span>
                <span className="font-mono text-xs text-zinc-500">Championship Tuners</span>
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold text-[#111113] uppercase">
                Mechanics, Management &amp; Stage 2 Tuning
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
                Dedicated professional mechanics, team &amp; driver management at the event, plus
                bespoke engine &amp; Stage 2 tuning from championship tuners.
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
