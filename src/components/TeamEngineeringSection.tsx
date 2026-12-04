import { motion } from 'motion/react';

export function TeamEngineeringSection() {
  return (
    <section id="team" className="border-b border-zinc-200 bg-[#F7F6F2] py-24">
      <div className="mx-auto max-w-[1320px] px-6">
        <div className="grid grid-cols-1 items-stretch gap-8 border border-zinc-200 bg-white p-8 sm:p-10 lg:grid-cols-12">
          {/* Left: Official Team Emblem Block */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between border border-zinc-200 bg-[#F7F6F2] p-8 lg:col-span-5"
          >
            <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
              <span className="font-mono text-xs font-medium text-[#D91E2A] uppercase">
                Pune, Maharashtra
              </span>
              <span className="font-mono text-xs text-zinc-500">FMSCI Motorsport</span>
            </div>

            <div className="my-8 flex items-center justify-center py-4">
              <motion.div
                whileHover={{ scale: 1.03 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="flex h-36 w-56 items-center justify-center border border-zinc-200 bg-white p-5"
              >
                <img
                  src="/logo.png"
                  alt="Trimoorty Racing Team Logo"
                  className="h-full w-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </motion.div>
            </div>

            <div className="space-y-2 border-t border-zinc-200 pt-4 font-mono text-xs text-zinc-600">
              <div className="flex justify-between gap-4">
                <span>Disciplines</span>
                <span className="font-medium text-[#111113]">Rally · Sprint · Formula · Drag</span>
              </div>
              <div className="flex justify-between gap-4">
                <span>Tuner Trophy</span>
                <span className="font-medium text-[#111113]">Late M.R. Rajkumar Memorial</span>
              </div>
            </div>
          </motion.div>

          {/* Right: About The Team */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-7 lg:pl-4"
          >
            <div>
              <p className="font-mono text-xs tracking-[0.18em] text-[#D91E2A] uppercase">
                04. About The Team
              </p>
              <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-[#111113] uppercase sm:text-5xl">
                Pune Motorsport Operations &amp; Tuning
              </h2>

              <p className="mt-5 text-base leading-relaxed text-zinc-700">
                Trimoorty Racing Team operates out of Pune, Maharashtra—competing across FMSCI
                rallies, hill climbs, autocross, tarmac sprints, drag events, and open-wheel
                circuit grids.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-zinc-600">
                Recognized as winners of The Late M.R. Rajkumar Memorial Tuner Trophy at Precision
                Play in Pune and 3× INRC Champions, the team fields INAC 3 sprint cars, Stage 2
                builds, and Formula LGBF1300 campaigns with complete pit crew and driver coaching
                support.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 border-t border-zinc-200 pt-6 sm:grid-cols-3">
              <div>
                <div className="font-display text-2xl font-bold text-[#111113] uppercase">
                  Performance Tuning
                </div>
                <div className="mt-0.5 font-mono text-xs text-zinc-500">
                  INAC 3 &amp; Stage 2 Builds
                </div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-[#111113] uppercase">
                  Pit &amp; Driver Ops
                </div>
                <div className="mt-0.5 font-mono text-xs text-zinc-500">
                  Mechanics · Testing · Coaching
                </div>
              </div>
              <div>
                <div className="font-display text-2xl font-bold text-[#D91E2A] uppercase">
                  All-India FMSCI
                </div>
                <div className="mt-0.5 font-mono text-xs text-zinc-500">
                  Circuits, Stages &amp; Hill Climbs
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
