import { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { MaskedReveal, RACE_EASE, ScrollDepthStage } from './MotionPrimitives';

export function TeamEngineeringSection() {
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
      className="relative border-b border-white/10 bg-[#07070A]/90 py-24"
    >
      <div className="mx-auto max-w-[1320px] px-6">
        <ScrollDepthStage>
          <div className="grid grid-cols-1 items-stretch gap-8 border border-white/10 bg-[#0B0B10] p-8 sm:p-10 lg:grid-cols-12">
            {/* Left: Official Team Emblem Block with 3D Tilt & Precision Rings */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.48, ease: RACE_EASE }}
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              ref={emblemRef}
              className="group relative flex flex-col justify-between overflow-hidden border border-white/10 bg-black p-8 [perspective:900px] lg:col-span-5"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <span className="font-mono text-xs font-medium text-[#D91E2A] uppercase">
                  Pune, Maharashtra
                </span>
                <span className="font-mono text-xs text-zinc-400">FMSCI Motorsport</span>
              </div>

              <div className="relative my-8 flex items-center justify-center py-6">
                {!prefersReduced && (
                  <motion.svg
                    aria-hidden="true"
                    viewBox="0 0 220 220"
                    className="pointer-events-none absolute h-52 w-52 text-white/15 transition-colors duration-300 group-hover:text-[#D91E2A]/60"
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
                  className="relative z-10 flex h-36 w-56 items-center justify-center border border-white/15 bg-white p-5 shadow-[0_20px_45px_-18px_rgba(217,30,42,0.45)] transition-colors duration-300 group-hover:border-[#D91E2A]"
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
                <div className="flex justify-between gap-4">
                  <span>Drivers</span>
                  <span className="text-right text-zinc-300">
                    <strong className="font-bold text-white">Aditya Mahale</strong> ·{' '}
                    <strong className="font-bold text-white">Vineet Mane</strong>
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span>Disciplines</span>
                  <span className="font-medium text-white">Rally · Sprint · Formula · Drag</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span>Tuner Trophy</span>
                  <span className="font-medium text-white">Late M.R. Rajkumar Memorial</span>
                </div>
              </div>
            </motion.div>

            {/* Right: About The Team */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.08, ease: RACE_EASE }}
              className="flex flex-col justify-between lg:col-span-7 lg:pl-4"
            >
              <div>
                <p className="font-mono text-xs tracking-[0.18em] text-[#D91E2A] uppercase">
                  04. About The Team
                </p>
                <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-white uppercase sm:text-5xl">
                  <MaskedReveal>Pune Motorsport Operations &amp; Tuning</MaskedReveal>
                </h2>

                <p className="mt-5 text-base leading-relaxed text-zinc-300">
                  Trimoorty Racing Team operates out of Pune, Maharashtra—competing across FMSCI
                  rallies, hill climbs, autocross, tarmac sprints, off-road dirt drags, and national
                  open-wheel Formula LGBF1300 grids.
                </p>
                <p className="mt-4 text-sm leading-relaxed text-zinc-400">
                  Recognized as <strong className="font-bold text-white">3× INRC Champions</strong>{' '}
                  and winners of The Late M.R. Rajkumar Memorial Tuner Trophy at Precision Play II in
                  Pune (with <strong className="font-bold text-white">Aditya Mahale</strong> sweeping
                  Fastest Overall 4W), the team actively campaigns the CTR JK Tyre FMSCI INCRC
                  Novice Cup 1300 at Kari Motor Speedway alongside Delta Speeds—fielding #24{' '}
                  <strong className="font-bold text-white">Vineet Mane</strong> under mentor Ankur
                  Mirkale, running Trimoorty Racing Team Media × Delta Speeds, and serving as the
                  official &ldquo;Powered By&rdquo; partner for Dirt Drag 2026 at Aamby Valley Air
                  Strip.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-4 border-t border-white/10 pt-6 sm:grid-cols-3">
                {[
                  {
                    title: 'Performance Tuning',
                    sub: 'INAC 3 · Stage 2 · Tuner Trophy',
                    accent: false,
                  },
                  {
                    title: 'Delta Speeds · F1300',
                    sub: 'INCRC Novice Cup 1300 & Media',
                    accent: false,
                  },
                  {
                    title: 'Dirt Drag & FMSCI',
                    sub: 'Aamby Valley · Kari · Khadakwasla',
                    accent: true,
                  },
                ].map((item, idx) => (
                  <motion.div
                    key={item.title}
                    initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.36, delay: 0.14 + idx * 0.06, ease: RACE_EASE }}
                    className="group/item relative pt-2"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute top-0 right-0 left-0 h-[2px] origin-left scale-x-0 bg-[#D91E2A] transition-transform duration-300 ease-out group-hover/item:scale-x-100"
                    />
                    <div
                      className={`font-display text-2xl font-bold uppercase ${
                        item.accent ? 'text-[#D91E2A]' : 'text-white'
                      }`}
                    >
                      {item.title}
                    </div>
                    <div className="mt-0.5 font-mono text-xs text-zinc-400">{item.sub}</div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </ScrollDepthStage>
      </div>
    </section>
  );
}
