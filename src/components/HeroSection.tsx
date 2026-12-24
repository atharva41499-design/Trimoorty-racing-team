import { useEffect, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { FLEET_MACHINES, type RaceMachine } from '../data/fleetData';
import { AnimatedCarGraphic } from './AnimatedCarGraphic';
import { ButtonSheen, CountUpValue, RACE_EASE } from './MotionPrimitives';

interface HeroSectionProps {
  fleetMachines?: RaceMachine[];
  onViewMilestones: () => void;
  onSelectMachineForBooking: (machineName: string) => void;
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

export function HeroSection({
  fleetMachines,
  onViewMilestones,
  onSelectMachineForBooking,
  onConfigureSeat,
}: HeroSectionProps) {
  const machines = fleetMachines && fleetMachines.length > 0 ? fleetMachines : FLEET_MACHINES;
  const [[activeIndex, direction], setCarState] = useState<[number, number]>([0, 1]);
  const [isPaused, setIsPaused] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);

  const safeIndex = activeIndex < machines.length ? activeIndex : 0;
  const activeCar = machines[safeIndex] ?? machines[0];

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const stageParallaxY = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const stageScale = useTransform(scrollYProgress, [0, 1], [1, 0.96]);
  const copyParallaxY = useTransform(scrollYProgress, [0, 1], [0, 24]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.45]);

  const selectCar = (nextIdx: number) => {
    setCarState(([prev]) => {
      if (nextIdx === prev) return [prev, 1];
      const len = machines.length;
      const forwardDist = (nextIdx - prev + len) % len;
      const dir = forwardDist <= len / 2 ? 1 : -1;
      return [nextIdx, dir];
    });
  };

  const stepCar = (delta: number) => {
    setCarState(([prev]) => {
      const len = machines.length;
      const next = (prev + delta + len) % len;
      return [next, delta >= 0 ? 1 : -1];
    });
  };

  useEffect(() => {
    if (isPaused || detailsOpen) return;
    const timer = window.setInterval(() => {
      setCarState(([prev]) => [(prev + 1) % machines.length, 1]);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isPaused, detailsOpen, machines.length]);

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative overflow-hidden border-b border-white/10 bg-[#050507]/72 pt-[68px]"
    >
      <div className="relative mx-auto grid max-w-[1320px] grid-cols-1 items-stretch gap-10 px-6 py-12 lg:grid-cols-12 lg:py-16">
        {/* Left: Crisp Editorial Typography */}
        <motion.div
          style={prefersReduced ? undefined : { y: copyParallaxY, opacity: copyOpacity }}
          className="flex flex-col justify-between lg:col-span-6 lg:py-4"
        >
          <div>
            <motion.p
              initial={prefersReduced ? false : { opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.48, ease: RACE_EASE }}
              className="mb-4 font-mono text-xs tracking-[0.16em] text-zinc-400 uppercase"
            >
              Pune, Maharashtra <span className="mx-2 font-bold text-gradient-racing">·</span> FMSCI Motorsport{' '}
              <span className="mx-2 font-bold text-gradient-racing">·</span> Formula LGBF1300
            </motion.p>

            <h1 className="font-display text-balance text-5xl leading-[0.92] font-extrabold tracking-tight text-white uppercase italic sm:text-6xl lg:text-[5.25rem]">
              <span className="block overflow-hidden">
                <motion.span
                  className="block"
                  initial={prefersReduced ? false : { y: '108%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.6, ease: RACE_EASE }}
                >
                  Fastest Driver.
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  className="block text-zinc-200"
                  initial={prefersReduced ? false : { y: '108%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.6, delay: 0.08, ease: RACE_EASE }}
                >
                  Best Tuner.
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  className="inline-block pr-2 text-gradient-racing"
                  initial={prefersReduced ? false : { y: '108%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.62, delay: 0.16, ease: RACE_EASE }}
                >
                  No Mercy.
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: RACE_EASE, delay: 0.22 }}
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
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: RACE_EASE, delay: 0.28 }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <motion.button
                type="button"
                onClick={onViewMilestones}
                whileHover={prefersReduced ? undefined : { y: -1 }}
                whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.16, ease: RACE_EASE }}
                className="group relative inline-flex shrink-0 cursor-pointer items-center gap-2.5 overflow-hidden whitespace-nowrap rounded-sm bg-gradient-racing px-7 py-3.5 font-display text-lg font-bold tracking-wider text-white uppercase transition-opacity duration-150"
              >
                <ButtonSheen />
                <span className="relative z-10">Season Milestones</span>
                <ArrowRight className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </motion.button>

              <motion.button
                type="button"
                onClick={onConfigureSeat}
                whileHover={prefersReduced ? undefined : { y: -1 }}
                whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                transition={{ duration: 0.16, ease: RACE_EASE }}
                className="group inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-sm border border-white/20 bg-black/75 px-6 py-3.5 font-display text-lg font-bold tracking-wider text-white uppercase transition-colors duration-150 hover:border-[#D91E2A] hover:bg-black"
              >
                <span>Book Arrive &amp; Drive</span>
                <ArrowDownRight className="h-4 w-4 text-[#D91E2A] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </motion.button>
            </motion.div>
          </div>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.34, ease: RACE_EASE }}
            className="mt-10 border-t border-white/10 pt-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-display text-base font-extrabold tracking-[0.18em] text-gradient-racing uppercase">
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

        {/* Right: 3D Dot-Matrix Fleet Stage + Compact Horizontal Details Dropdown */}
        <motion.div
          style={prefersReduced ? undefined : { y: stageParallaxY, scale: stageScale }}
          initial={prefersReduced ? false : { opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.1, ease: RACE_EASE }}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="flex flex-col justify-between overflow-hidden border border-white/15 bg-black lg:col-span-6"
        >
          {/* Stage Top Bar */}
          <div className="h-[2px] w-full bg-gradient-racing-bar" />
          <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#08080B] px-5 py-3.5">
            <div className="min-w-0 flex-1 overflow-hidden">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeCar.id}
                  initial={prefersReduced ? false : { opacity: 0, y: direction > 0 ? 8 : -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: direction > 0 ? -8 : 8 }}
                  transition={{ duration: 0.22, ease: RACE_EASE }}
                  className="flex items-center gap-3"
                >
                  <span className="shrink-0 font-mono text-xs font-semibold text-gradient-racing tabular-nums">
                    {activeCar.index} / {String(machines.length).padStart(2, '0')}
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

          <div className="relative h-[360px] w-full flex-1 bg-black sm:h-[420px]">
            <AnimatedCarGraphic
              carKey={activeCar.id}
              direction={direction}
              machines={machines}
              onCycleCar={() => stepCar(1)}
            />
            <span className="pointer-events-none absolute bottom-3.5 left-4 flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-white/25 bg-white p-1 opacity-90 select-none">
              <img
                src="/logo.png"
                alt=""
                aria-hidden="true"
                className="h-full w-full object-contain"
                referrerPolicy="no-referrer"
              />
            </span>
          </div>

          {/* 4-Machine Selector Strip */}
          <div className="grid grid-cols-2 border-t border-white/15 bg-[#09090D] sm:grid-cols-4">
            {machines.map((car, idx) => {
              const selected = idx === safeIndex;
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
                      className="absolute top-0 right-0 left-0 h-[2px] bg-gradient-racing-bar"
                    />
                  )}
                  {selected && !isPaused && !detailsOpen && !prefersReduced && (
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

          {/* Compact Dropdown Trigger & Horizontal Scrolling Specs Tray */}
          <div className="border-t border-white/10 bg-[#07070A]">
            <button
              type="button"
              onClick={() => setDetailsOpen((prev) => !prev)}
              aria-expanded={detailsOpen}
              className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-white/[0.03]"
            >
              <span className="truncate font-mono text-[11px] text-zinc-400">
                <span className="font-semibold text-zinc-200">{activeCar.subtitle}</span>
                <span className="mx-2 text-zinc-600">·</span>
                <span>{activeCar.highlights.classSpec}</span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-semibold uppercase">
                <span className="text-gradient-racing">
                  {detailsOpen ? 'Hide Specs' : 'Car Details'}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[#ea4235] transition-transform duration-200 ${
                    detailsOpen ? 'rotate-180' : ''
                  }`}
                />
              </span>
            </button>

            <AnimatePresence initial={false}>
              {detailsOpen && (
                <motion.div
                  initial={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={{ duration: 0.24, ease: RACE_EASE }}
                  className="overflow-hidden border-t border-white/10 bg-[#050507]"
                >
                  <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 py-3">
                    {/* Card 1: Overview */}
                    <div className="w-[240px] shrink-0 snap-start border border-white/10 bg-[#0A0A0E] p-3">
                      <div className="font-mono text-[10px] font-semibold text-gradient-racing uppercase">
                        Overview
                      </div>
                      <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-zinc-300">
                        {activeCar.summary}
                      </p>
                      <button
                        type="button"
                        onClick={() => onSelectMachineForBooking(activeCar.bookingOption)}
                        className="mt-2.5 inline-flex cursor-pointer items-center gap-1 font-mono text-[10px] font-semibold text-white uppercase underline decoration-[#D91E2A] underline-offset-4 hover:text-[#D91E2A]"
                      >
                        Book {activeCar.filterLabel}
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    </div>

                    {/* Card 2: Specifications */}
                    <div className="w-[220px] shrink-0 snap-start border border-white/10 bg-[#0A0A0E] p-3">
                      <div className="font-mono text-[10px] font-semibold text-zinc-400 uppercase">
                        Specification
                      </div>
                      <div className="mt-2 space-y-1.5 text-xs">
                        <div>
                          <span className="font-mono text-[10px] text-zinc-500 uppercase">
                            Class:{' '}
                          </span>
                          <span className="font-semibold text-zinc-100">
                            {activeCar.highlights.classSpec}
                          </span>
                        </div>
                        <div>
                          <span className="font-mono text-[10px] text-zinc-500 uppercase">
                            Focus:{' '}
                          </span>
                          <span className="text-zinc-200">
                            {activeCar.highlights.primaryDisciplines}
                          </span>
                        </div>
                        <div>
                          <span className="font-mono text-[10px] text-zinc-500 uppercase">
                            Prep:{' '}
                          </span>
                          <span className="text-zinc-200">{activeCar.highlights.prepStandard}</span>
                        </div>
                      </div>
                    </div>

                    {/* Card 3: Build & Setup */}
                    <div className="w-[245px] shrink-0 snap-start border border-white/10 bg-[#0A0A0E] p-3">
                      <div className="font-mono text-[10px] font-semibold text-zinc-400 uppercase">
                        Build &amp; Prep
                      </div>
                      <ul className="mt-1.5 space-y-1 text-[11px] leading-snug text-zinc-300">
                        {activeCar.buildFocus.slice(0, 3).map((item) => (
                          <li key={item} className="flex items-start gap-1.5">
                            <span className="mt-1 h-1 w-1 shrink-0 bg-[#D91E2A]" />
                            <span className="line-clamp-2">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Card 4: Arrive & Drive Included */}
                    <div className="w-[245px] shrink-0 snap-start border border-white/10 bg-[#0A0A0E] p-3">
                      <div className="font-mono text-[10px] font-semibold text-zinc-400 uppercase">
                        Arrive &amp; Drive Included
                      </div>
                      <ul className="mt-1.5 space-y-1 text-[11px] leading-snug text-zinc-300">
                        {activeCar.includedSupport.slice(0, 3).map((item) => (
                          <li key={item} className="flex items-start gap-1.5">
                            <Check className="mt-0.5 h-3 w-3 shrink-0 text-[#D91E2A]" />
                            <span className="line-clamp-2">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* Full-Width 4-Column Dark Obsidian KPI Strip */}
      <div className="relative border-t border-white/10 bg-[#08080C]/90">
        <div className="mx-auto grid max-w-[1320px] grid-cols-2 divide-y divide-white/10 md:grid-cols-4 md:divide-x md:divide-y-0">
          {KPI_METRICS.map((item, idx) => (
            <motion.div
              key={item.label}
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.42, delay: idx * 0.05, ease: RACE_EASE }}
              className="px-6 py-6 transition-colors hover:bg-white/[0.02]"
            >
              <div className="font-display text-3xl font-extrabold tracking-tight text-white italic tabular-nums sm:text-4xl">
                {item.numeric !== undefined ? (
                  <CountUpValue target={item.numeric} suffix={item.suffix} />
                ) : (
                  item.text
                )}
              </div>
              <div className="mt-1 text-sm font-semibold text-zinc-100">{item.label}</div>
              <div className="mt-0.5 font-mono text-xs text-zinc-400">{item.sub}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
