import { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { FLEET_MACHINES } from '../data/fleetData';
import { AnimatedCarGraphic } from './AnimatedCarGraphic';

interface HeroSectionProps {
  onExploreFleet: () => void;
  onConfigureSeat: () => void;
}

const KPI_METRICS = [
  { value: '100+', label: 'FMSCI Podiums', sub: 'Rally · Sprint · Circuit' },
  { value: '3×', label: 'INRC Champion', sub: 'Indian National Rally' },
  { value: 'LGB1300', label: 'Formula Circuit Class', sub: 'Kari Motor Speedway' },
  { value: 'Best Tuner', label: 'Precision Play Trophy', sub: 'Late M.R. Rajkumar Memorial' },
];

export function HeroSection({ onExploreFleet, onConfigureSeat }: HeroSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % FLEET_MACHINES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const activeCar = FLEET_MACHINES[activeIndex];

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-zinc-200 bg-[#F7F6F2] pt-[68px]"
    >
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-stretch gap-10 px-6 py-12 lg:grid-cols-12 lg:py-16">
        {/* Left: Crisp Light Editorial Typography */}
        <div className="flex flex-col justify-between lg:col-span-6 lg:py-4">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="mb-4 font-mono text-xs tracking-[0.16em] text-zinc-600 uppercase"
            >
              Pune, Maharashtra <span className="mx-2 text-[#D91E2A]">·</span> FMSCI Motorsport{' '}
              <span className="mx-2 text-[#D91E2A]">·</span> Formula LGBF1300
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
              className="font-display text-balance text-5xl leading-[0.92] font-extrabold tracking-tight text-[#111113] uppercase italic sm:text-6xl lg:text-[5rem]"
            >
              Fastest Driver.
              <br />
              Best Tuner.
              <br />
              <span className="text-[#D91E2A]">No Mercy.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1], delay: 0.12 }}
              className="mt-6 max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg"
            >
              Backed by <strong className="text-[#111113]">100+ FMSCI Podiums</strong> and{' '}
              <strong className="text-[#111113]">3× INRC Championships</strong>, Trimoorty Racing
              Team brings race-spec machines, full pit management, and driver coaching straight to
              the grid.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1], delay: 0.18 }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <button
                type="button"
                onClick={onExploreFleet}
                className="inline-flex cursor-pointer items-center gap-2.5 rounded-sm bg-[#D91E2A] px-7 py-3.5 font-display text-lg font-bold tracking-wider text-white uppercase transition-colors duration-150 hover:bg-[#B81621] active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                Explore 4-Car Fleet
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onConfigureSeat}
                className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-zinc-300 bg-white px-6 py-3.5 font-display text-lg font-bold tracking-wider text-[#111113] uppercase transition-colors duration-150 hover:border-[#111113] whitespace-nowrap shrink-0"
              >
                Book Arrive &amp; Drive
                <ArrowDownRight className="h-4 w-4 text-[#D91E2A]" />
              </button>
            </motion.div>
          </div>

          <div className="mt-10 border-t border-zinc-300/80 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-display text-sm font-bold tracking-[0.18em] text-[#D91E2A] uppercase">
                Rent · Race · Repeat
              </span>
              <span className="font-mono text-xs text-zinc-500">
                Limited Seats · Register Today
              </span>
            </div>
            <p className="mt-2 text-sm text-zinc-600">
              Race-ready INAC 3 Esteem &amp; Zen, Stage 2 Skoda Laura vRS, and Formula LGBF1300
              with driver coaching (Theory &amp; Practical) and pre-event track testing.
            </p>
          </div>
        </div>

        {/* Right: Pure Black Half-Car Cutaway Showcase Flush Against Right Edge */}
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="flex flex-col justify-between overflow-hidden border border-zinc-900 bg-black lg:col-span-6"
        >
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-semibold text-[#D91E2A] tabular-nums">
                {activeCar.index} / 04
              </span>
              <span className="font-display text-lg font-bold tracking-wide text-white uppercase">
                {activeCar.name}
              </span>
            </div>
            <span className="hidden font-mono text-[11px] text-zinc-400 sm:inline">
              {activeCar.availability}
            </span>
          </div>

          {/* Portrait-proportioned black stage so right-cropped half-cars sit flush on the right edge */}
          <div className="relative h-[380px] w-full flex-1 bg-black sm:h-[440px]">
            <AnimatedCarGraphic
              carKey={activeCar.id}
              src={activeCar.image}
              alt={activeCar.name}
            />
          </div>

          {/* 4-Machine Interactive Selector Strip */}
          <div className="grid grid-cols-2 border-t border-white/15 bg-[#0D0D10] sm:grid-cols-4">
            {FLEET_MACHINES.map((car, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={car.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`relative cursor-pointer border-r border-b border-white/10 px-3.5 py-3 text-left transition-colors last:border-r-0 sm:border-b-0 ${
                    selected ? 'bg-black text-white' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="heroActiveBar"
                      className="absolute top-0 right-0 left-0 h-[2px] bg-[#D91E2A]"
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
        </div>
      </div>

      {/* Full-Width 4-Column KPI Strip */}
      <div className="border-t border-zinc-200 bg-white">
        <div className="mx-auto grid max-w-[1320px] grid-cols-2 divide-y divide-zinc-200 md:grid-cols-4 md:divide-x md:divide-y-0">
          {KPI_METRICS.map((item) => (
            <div key={item.label} className="px-6 py-6">
              <div className="font-display text-3xl font-extrabold tracking-tight text-[#111113] italic tabular-nums sm:text-4xl">
                {item.value}
              </div>
              <div className="mt-1 text-sm font-semibold text-zinc-800">{item.label}</div>
              <div className="mt-0.5 font-mono text-xs text-zinc-500">{item.sub}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
