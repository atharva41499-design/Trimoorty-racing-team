import { useEffect, useRef, useState } from 'react';
import { ArrowDownRight, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { FLEET_MACHINES } from '../data/fleetData';
import { AnimatedCarGraphic } from './AnimatedCarGraphic';
import { ButtonSheen, CountUpValue, RACE_EASE } from './MotionPrimitives';

interface HeroSectionProps {
  onExploreFleet: () => void;
  onConfigureSeat: () => void;
}

const KPI_METRICS = [
  {
    numeric: 100,
    suffix: '+',
    label: 'FMSCI Podiums',
    sub: 'Rally · Sprint · Circuit',
  },
  {
    numeric: 3,
    suffix: '×',
    label: 'INRC Champion',
    sub: 'Indian National Rally',
  },
  {
    text: 'LGB1300',
    label: 'Formula Circuit Class',
    sub: 'Kari Motor Speedway · #24',
  },
  {
    text: 'Best Tuner',
    label: 'Precision Play Trophy',
    sub: 'Late M.R. Rajkumar Memorial',
  },
];

export function HeroSection({ onExploreFleet, onConfigureSeat }: HeroSectionProps) {
  const [[activeIndex, direction], setCarState] = useState<[number, number]>([0, 1]);
  const [isPaused, setIsPaused] = useState(false);
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  // Scroll-linked 3D perspective & depth motion
  const stageParallaxY = useTransform(scrollYProgress, [0, 1], [0, 56]);
  const stageRotateX = useTransform(scrollYProgress, [0, 1], [0, 6]);
  const stageScale = useTransform(scrollYProgress, [0, 1], [1, 0.94]);
  const copyParallaxY = useTransform(scrollYProgress, [0, 1], [0, 28]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.45]);

  const selectCar = (nextIdx: number) => {
    setCarState(([prev]) => {
      if (nextIdx === prev) return [prev, 1];
      const len = FLEET_MACHINES.length;
      const forwardDist = (nextIdx - prev + len) % len;
      const dir = forwardDist <= len / 2 ? 1 : -1;
      return [nextIdx, dir];
    });
  };

  const stepCar = (delta: number) => {
    setCarState(([prev]) => {
      const len = FLEET_MACHINES.length;
      const next = (prev + delta + len) % len;
      return [next, delta >= 0 ? 1 : -1];
    });
  };

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setCarState(([prev]) => [(prev + 1) % FLEET_MACHINES.length, 1]);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const activeCar = FLEET_MACHINES[activeIndex];

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative overflow-hidden border-b border-white/10 bg-gradient-to-b from-[#050507]/35 via-[#09060A]/60 to-[#050507]/92 pt-[68px]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 left-1/4 h-[28rem] w-[28rem] rounded-full bg-[#D91E2A]/14 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-1/4 bottom-20 h-72 w-72 rounded-full bg-amber-500/8 blur-[120px]"
      />
      <div className="relative mx-auto grid max-w-[1320px] grid-cols-1 items-stretch gap-10 px-6 py-12 [perspective:1400px] lg:grid-cols-12 lg:py-16">
        {/* Left: Crisp Dark Editorial Typography over Live 3D WebGL Track */}
        <motion.div
          style={prefersReduced ? undefined : { y: copyParallaxY, opacity: copyOpacity }}
          className="flex flex-col justify-between lg:col-span-6 lg:py-4"
        >
          <div>
            <motion.p
              initial={prefersReduced ? false : { opacity: 0, x: -14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, ease: RACE_EASE }}
              className="mb-4 font-mono text-xs tracking-[0.16em] text-zinc-400 uppercase"
            >
              Pune, Maharashtra <span className="mx-2 text-[#D91E2A]">·</span> FMSCI Motorsport{' '}
              <span className="mx-2 text-[#D91E2A]">·</span> Formula LGBF1300
            </motion.p>

            <h1 className="font-display text-balance text-5xl leading-[0.92] font-extrabold tracking-tight text-white uppercase italic sm:text-6xl lg:text-[5.25rem]">
              <span className="block overflow-hidden">
                <motion.span
                  className="block"
                  initial={prefersReduced ? false : { y: '108%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.62, ease: RACE_EASE }}
                >
                  Fastest Driver.
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  className="block text-zinc-200"
                  initial={prefersReduced ? false : { y: '108%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.62, delay: 0.08, ease: RACE_EASE }}
                >
                  Best Tuner.
                </motion.span>
              </span>
              <span className="relative block overflow-hidden">
                <motion.span
                  className="inline-block pr-2 text-gradient-racing"
                  initial={prefersReduced ? false : { y: '108%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.65, delay: 0.16, ease: RACE_EASE }}
                >
                  No Mercy.
                  <motion.span
                    aria-hidden="true"
                    initial={prefersReduced ? false : { scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.55, delay: 0.45, ease: RACE_EASE }}
                    className="mt-1 block h-[3px] w-full origin-left bg-gradient-racing-bar"
                  />
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: RACE_EASE, delay: 0.24 }}
              className="mt-6 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg"
            >
              Backed by <strong className="font-bold text-white">100+ FMSCI Podiums</strong>,{' '}
              <strong className="font-bold text-white">3× INRC Championships</strong>, and drivers{' '}
              <strong className="font-bold text-white">Aditya Mahale</strong> &amp;{' '}
              <strong className="font-bold text-white">Vineet Mane</strong>, Trimoorty Racing Team
              brings race-spec machines, full pit management, and driver coaching straight to the
              grid.
            </motion.p>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: RACE_EASE, delay: 0.3 }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <motion.button
                type="button"
                onClick={onExploreFleet}
                whileHover={prefersReduced ? undefined : { y: -2 }}
                whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                transition={{ duration: 0.16, ease: RACE_EASE }}
                className="group relative inline-flex shrink-0 cursor-pointer items-center gap-2.5 overflow-hidden whitespace-nowrap rounded-sm bg-gradient-racing px-7 py-3.5 font-display text-lg font-bold tracking-wider text-white uppercase shadow-[0_14px_34px_-12px_rgba(217,30,42,0.85)] transition-opacity duration-150 hover:opacity-95"
              >
                <ButtonSheen />
                <span className="relative z-10">Explore 4-Car Fleet</span>
                <ArrowRight className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </motion.button>

              <motion.button
                type="button"
                onClick={onConfigureSeat}
                whileHover={prefersReduced ? undefined : { y: -2 }}
                whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                transition={{ duration: 0.16, ease: RACE_EASE }}
                className="group inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-sm border border-white/20 bg-black/75 px-6 py-3.5 font-display text-lg font-bold tracking-wider text-white uppercase transition-colors duration-150 hover:border-[#D91E2A] hover:bg-black"
              >
                <span>Book Arrive &amp; Drive</span>
                <ArrowDownRight className="h-4 w-4 text-[#D91E2A] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </motion.button>
            </motion.div>
          </div>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.36, ease: RACE_EASE }}
            className="mt-10 border-t border-white/10 pt-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-display text-sm font-bold tracking-[0.18em] text-[#D91E2A] uppercase">
                Rent · Race · Repeat
              </span>
              <span className="font-mono text-xs text-zinc-400">
                Limited Seats · Register Today
              </span>
            </div>
            <p className="mt-2 text-sm text-zinc-400">
              Race-ready INAC 3 Esteem &amp; Zen, Stage 2 Skoda Laura vRS, and Formula LGBF1300
              with driver coaching (Theory &amp; Practical) and pre-event track testing.
            </p>
          </motion.div>
        </motion.div>

        {/* Right: Seamless Pure Black Half-Car Stage with Zero-Reload Layers */}
        <motion.div
          style={
            prefersReduced
              ? undefined
              : { y: stageParallaxY, rotateX: stageRotateX, scale: stageScale }
          }
          initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.12, ease: RACE_EASE }}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="flex flex-col justify-between overflow-hidden border border-white/15 bg-black shadow-[0_30px_80px_-20px_rgba(0,0,0,0.95)] lg:col-span-6"
        >
          {/* Stage Top Bar */}
          <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#08080B] px-5 py-3.5">
            <div className="min-w-0 flex-1 overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeCar.id}
                  initial={prefersReduced ? false : { opacity: 0, y: direction > 0 ? 10 : -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: direction > 0 ? -10 : 10 }}
                  transition={{ duration: 0.24, ease: RACE_EASE }}
                  className="flex items-center gap-3"
                >
                  <span className="shrink-0 font-mono text-xs font-semibold text-[#D91E2A] tabular-nums">
                    {activeCar.index} / 04
                  </span>
                  <span className="truncate font-display text-lg font-bold tracking-wide text-white uppercase">
                    {activeCar.name}
                  </span>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span className="mr-2 hidden font-mono text-[11px] text-zinc-400 sm:inline">
                {activeCar.availability}
              </span>
              <button
                type="button"
                onClick={() => stepCar(-1)}
                aria-label="Previous machine"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center border border-white/15 bg-white/5 text-zinc-300 transition-colors hover:border-[#D91E2A] hover:text-white"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => stepCar(1)}
                aria-label="Next machine"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center border border-white/15 bg-white/5 text-zinc-300 transition-colors hover:border-[#D91E2A] hover:text-white"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="relative h-[380px] w-full flex-1 bg-black sm:h-[440px]">
            <AnimatedCarGraphic carKey={activeCar.id} direction={direction} />
          </div>

          {/* 4-Machine Selector Strip */}
          <div className="grid grid-cols-2 border-t border-white/15 bg-[#09090D] sm:grid-cols-4">
            {FLEET_MACHINES.map((car, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={car.id}
                  type="button"
                  onClick={() => selectCar(idx)}
                  className={`relative cursor-pointer overflow-hidden border-r border-b border-white/10 px-3.5 py-3 text-left transition-colors last:border-r-0 sm:border-b-0 ${
                    selected ? 'bg-black text-white' : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="heroActiveBar"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute top-0 right-0 left-0 h-[2px] bg-[#D91E2A]"
                    />
                  )}
                  {selected && !isPaused && !prefersReduced && (
                    <motion.span
                      key={`timer-${activeCar.id}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 4.5, ease: 'linear' }}
                      className="absolute right-0 bottom-0 left-0 h-[2px] origin-left bg-white/30"
                    />
                  )}
                  <div className="font-mono text-[10px] text-zinc-500 tabular-nums">
                    {car.index}
                  </div>
                  <div className="mt-0.5 truncate font-display text-sm font-bold tracking-wide uppercase">
                    {car.filterLabel}
                  </div>
                </button>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Full-Width 4-Column Dark Obsidian KPI Strip */}
      <div className="relative border-t border-white/10 bg-[#08080C]/90">
        <div className="mx-auto grid max-w-[1320px] grid-cols-2 divide-y divide-white/10 md:grid-cols-4 md:divide-x md:divide-y-0">
          {KPI_METRICS.map((item, idx) => (
            <motion.div
              key={item.label}
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.45, delay: idx * 0.06, ease: RACE_EASE }}
              className="group relative px-6 py-6 transition-colors hover:bg-white/[0.03]"
            >
              <span
                aria-hidden="true"
                className="absolute top-0 right-0 left-0 h-[2px] origin-left scale-x-0 bg-[#D91E2A] transition-transform duration-300 ease-out group-hover:scale-x-100"
              />
              <div className="font-display text-3xl font-extrabold tracking-tight text-white italic tabular-nums sm:text-4xl">
                {item.numeric !== undefined ? (
                  <CountUpValue target={item.numeric} suffix={item.suffix} />
                ) : (
                  item.text
                )}
              </div>
              <div className="mt-1 text-sm font-semibold text-zinc-200">{item.label}</div>
              <div className="mt-0.5 font-mono text-xs text-zinc-400">{item.sub}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
