import { ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ButtonSheen,
  MaskedReveal,
  RACE_EASE,
  ScrollDepthStage,
} from './MotionPrimitives';

const REVD_MODULES = [
  {
    index: '01',
    title: 'Engines',
    subtitle: 'Aspiration · Torque Curves · RPM',
    detail:
      'Explore naturally aspirated and turbocharged architectures, stroke dynamics, and how power bands behave under race load.',
  },
  {
    index: '02',
    title: 'Transmissions',
    subtitle: 'Gear Ratios · Shift Logic · Final Drive',
    detail:
      'Visualize gear multiplication, close-ratio spacing, and why heel-and-toe downshifts keep the chassis settled.',
  },
  {
    index: '03',
    title: 'Drivetrains',
    subtitle: 'FWD · RWD · AWD Balance',
    detail:
      'See how traction, weight transfer, and differential lock shape corner entry, apex rotation, and exit grip.',
  },
];

const REVD_URL = 'https://rev-d.vercel.app/';

export function RevDSection() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="revd"
      className="relative border-b border-white/10 bg-[#050507]/90 py-24"
    >
      <div className="mx-auto max-w-[1320px] px-6">
        <ScrollDepthStage>
          <div className="relative overflow-hidden border border-white/15 bg-gradient-to-br from-[#0F1724] via-[#0B111A] to-[#12090D] p-8 sm:p-12">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 left-0 h-[2px] bg-gradient-racing-bar opacity-80"
            />
            {/* Subtle rotating mechanical gear-ring geometry in top-right backdrop */}
            {!prefersReduced && (
              <motion.svg
                aria-hidden="true"
                viewBox="0 0 260 260"
                animate={{ rotate: 360 }}
                transition={{ duration: 64, repeat: Infinity, ease: 'linear' }}
                className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 text-white/[0.04]"
              >
                <circle
                  cx="130"
                  cy="130"
                  r="112"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeDasharray="10 12"
                />
                <circle
                  cx="130"
                  cy="130"
                  r="82"
                  fill="none"
                  stroke="#D91E2A"
                  strokeOpacity="0.35"
                  strokeWidth="1"
                  strokeDasharray="22 14"
                />
                <circle
                  cx="130"
                  cy="130"
                  r="48"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                />
              </motion.svg>
            )}

            <div className="relative z-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
              {/* Left: Official REV'D Brand Lockup + Editorial Intro */}
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5, ease: RACE_EASE }}
                className="lg:col-span-5"
              >
                <p className="font-mono text-xs font-semibold tracking-[0.18em] text-gradient-racing uppercase">
                  05. Curating Motorsport Passion
                </p>

                {/* Official REV'D Logo Lockup blended seamlessly */}
                <a
                  href={REVD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-block transition-opacity hover:opacity-90"
                  aria-label="REV'D — Let Curiosity Drive"
                >
                  <img
                    src="/assets/aistudio/Screenshot_20261213-185643_963b0237.png"
                    alt="REV'D. Let Curiosity Drive."
                    className="h-24 w-auto object-contain sm:h-28"
                    referrerPolicy="no-referrer"
                  />
                </a>

                <h2 className="sr-only">
                  <MaskedReveal>REV&apos;D — Curating Motorsport Passion</MaskedReveal>
                </h2>

                <p className="mt-5 text-base leading-relaxed text-zinc-300">
                  Built for drivers and enthusiasts who want more than surface specs—
                  <strong className="font-bold text-white">REV&apos;D</strong> is an interactive
                  infotainment platform dedicated to helping you deeply understand{' '}
                  <strong className="font-bold text-white">engines</strong>,{' '}
                  <strong className="font-bold text-white">transmissions</strong>, and{' '}
                  <strong className="font-bold text-white">drivetrains</strong>.
                </p>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  Learn the mechanical principles behind throttle response, gearing, and traction
                  before strapping into the cockpit.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <motion.a
                    href={REVD_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={prefersReduced ? undefined : { y: -2 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                    transition={{ duration: 0.16, ease: RACE_EASE }}
                    className="group relative inline-flex shrink-0 items-center gap-2.5 overflow-hidden whitespace-nowrap rounded-sm bg-gradient-racing px-7 py-3.5 font-display text-lg font-bold tracking-wider text-white uppercase shadow-[0_12px_28px_-12px_rgba(217,30,42,0.75)] transition-opacity duration-150 hover:opacity-95"
                  >
                    <ButtonSheen />
                    <span className="relative z-10">Open REV&apos;D Platform</span>
                    <ArrowUpRight className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </motion.a>
                </div>
              </motion.div>

              {/* Right: 3 Mechanical Breakdown Modules */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
                {REVD_MODULES.map((mod, idx) => (
                  <motion.a
                    key={mod.index}
                    href={REVD_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    whileHover={prefersReduced ? undefined : { y: -4 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.42, delay: idx * 0.07, ease: RACE_EASE }}
                    className="group relative flex flex-col justify-between overflow-hidden border border-white/10 bg-[#05080E] p-6 transition-colors duration-300 hover:border-white/30 hover:bg-black"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute top-0 right-0 left-0 h-[2px] origin-left scale-x-0 bg-[#D91E2A] transition-transform duration-300 ease-out group-hover:scale-x-100"
                    />
                    <div>
                      <div className="flex items-center justify-between border-b border-white/10 pb-3">
                        <span className="font-mono text-xs font-bold text-[#D91E2A] tabular-nums">
                          {mod.index}
                        </span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                      </div>
                      <h3 className="mt-4 font-display text-2xl font-bold text-white uppercase">
                        {mod.title}
                      </h3>
                      <div className="mt-1 font-mono text-[11px] text-zinc-400">
                        {mod.subtitle}
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                        {mod.detail}
                      </p>
                    </div>
                  </motion.a>
                ))}
              </div>
            </div>
          </div>
        </ScrollDepthStage>
      </div>
    </section>
  );
}
