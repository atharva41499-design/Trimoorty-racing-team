import { useState } from 'react';
import { ArrowUpRight, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { FLEET_MACHINES, type RaceMachine } from '../data/fleetData';
import { AnimatedCarGraphic } from './AnimatedCarGraphic';
import {
  ButtonSheen,
  MaskedReveal,
  RACE_EASE,
  ScrollDepthStage,
} from './MotionPrimitives';

interface FleetShowcaseProps {
  customFleet?: RaceMachine[];
  onSelectMachineForBooking: (machineName: string) => void;
}

export function FleetShowcase({ customFleet, onSelectMachineForBooking }: FleetShowcaseProps) {
  const [[selectedIndex, direction], setSelection] = useState<[number, number]>([0, 1]);
  const prefersReduced = useReducedMotion();

  const machines = customFleet && customFleet.length > 0 ? customFleet : FLEET_MACHINES;
  const safeIndex = selectedIndex < machines.length ? selectedIndex : 0;
  const activeCar = machines[safeIndex] ?? machines[0];

  const selectById = (id: RaceMachine['id']) => {
    const nextIdx = machines.findIndex((m) => m.id === id);
    if (nextIdx === -1) return;
    setSelection(([prev]) => {
      if (nextIdx === prev) return [prev, 1];
      return [nextIdx, nextIdx > prev ? 1 : -1];
    });
  };

  const stepMachine = (delta: number) => {
    setSelection(([prev]) => {
      const len = machines.length;
      const next = (prev + delta + len) % len;
      return [next, delta >= 0 ? 1 : -1];
    });
  };

  return (
    <section
      id="fleet"
      className="relative border-b border-white/10 bg-[#050507]/88 py-24"
    >
      <div className="mx-auto max-w-[1320px] px-6">
        {/* Section Header */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: RACE_EASE }}
          className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end"
        >
          <div>
            <p className="font-mono text-xs font-semibold tracking-[0.18em] text-gradient-racing uppercase">
              01. In The Cockpit
            </p>
            <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight uppercase sm:text-5xl">
              <MaskedReveal className="text-gradient-steel">Select A Race Machine</MaskedReveal>
            </h2>
            <p className="mt-3 max-w-2xl text-base text-zinc-400">
              Instant-switch across all race-prepped builds—INAC 3 Spec Maruti Esteem, INAC 3 Spec
              Maruti Zen, Stage 2 Skoda Laura vRS, Formula LGBF1300, and any newly added fleet
              entries.
            </p>
          </div>

          <span className="font-mono text-xs text-zinc-400 uppercase tabular-nums">
            {String(machines.length).padStart(2, '0')} Machines Ready
          </span>
        </motion.div>

        {/* 4-Bay Pit-Lane Thumbnail Selector Deck */}
        <div
          className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
          role="tablist"
          aria-label="Select race machine"
        >
          {machines.map((car) => {
            const active = car.id === activeCar.id;
            return (
              <motion.button
                key={car.id}
                type="button"
                role="tab"
                aria-selected={active}
                whileHover={prefersReduced ? undefined : { y: -2 }}
                whileTap={prefersReduced ? undefined : { scale: 0.985 }}
                onClick={() => selectById(car.id)}
                className={`group relative flex h-28 cursor-pointer items-stretch justify-between overflow-hidden border text-left transition-colors duration-200 ${
                  active
                    ? 'border-[#D91E2A] bg-black shadow-[0_12px_34px_-14px_rgba(217,30,42,0.55)]'
                    : 'border-white/10 bg-[#0B0B10] hover:border-white/30 hover:bg-black'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="fleetBayActive"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute top-0 right-0 left-0 z-20 h-[2px] bg-[#D91E2A]"
                  />
                )}

                <div className="relative z-10 flex flex-col justify-between p-4 pr-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-mono text-[11px] font-bold tabular-nums transition-colors ${
                        active ? 'text-[#D91E2A]' : 'text-zinc-500'
                      }`}
                    >
                      {car.index}
                    </span>
                    <span className="font-mono text-[10px] tracking-wider text-zinc-500 uppercase">
                      {car.highlights.classSpec}
                    </span>
                  </div>
                  <div>
                    <div className="font-display text-lg font-extrabold tracking-wide text-white uppercase">
                      {car.filterLabel}
                    </div>
                    <div className="mt-0.5 truncate font-mono text-[10px] text-zinc-400">
                      {car.availability}
                    </div>
                  </div>
                </div>

                {/* Persistent Miniature Half-Car Bay Preview */}
                <div className="relative w-28 shrink-0 overflow-hidden bg-black">
                  <img
                    src={car.image}
                    alt=""
                    aria-hidden="true"
                    className={`h-full w-full object-contain object-right transition-all duration-300 ${
                      active
                        ? 'scale-105 opacity-100'
                        : 'opacity-60 group-hover:scale-105 group-hover:opacity-90'
                    }`}
                    referrerPolicy="no-referrer"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-[#0B0B10] via-[#0B0B10]/50 to-transparent group-hover:from-black"
                  />
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Scroll-Driven 3D Unified Pure-Black Showroom Stage */}
        <ScrollDepthStage className="mt-6">
          <div className="relative grid grid-cols-1 items-stretch overflow-hidden border border-white/15 bg-black shadow-[0_32px_90px_-25px_rgba(0,0,0,0.95)] lg:grid-cols-12">
            {/* Left Panel: Instant-Morph Spec Sheet */}
            <div className="relative z-10 flex flex-col justify-between bg-[#09090D] p-8 sm:p-10 lg:col-span-6">
              <div className="overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={activeCar.id}
                    initial={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, y: direction > 0 ? 10 : -10 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReduced
                        ? { opacity: 0 }
                        : { opacity: 0, y: direction > 0 ? -10 : 10 }
                    }
                    transition={{ duration: 0.24, ease: RACE_EASE }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4 font-mono text-xs text-zinc-400">
                      <span>{activeCar.categoryLine}</span>
                      <span className="font-semibold text-[#D91E2A]">{activeCar.availability}</span>
                    </div>

                    <h3 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-white uppercase sm:text-5xl">
                      {activeCar.name}
                    </h3>
                    <p className="mt-1 font-mono text-xs text-zinc-400 uppercase">
                      {activeCar.subtitle}
                    </p>

                    <p className="mt-4 text-base leading-relaxed text-zinc-300">
                      {activeCar.summary}
                    </p>

                    <div className="mt-7 grid grid-cols-1 gap-4 border-t border-white/10 pt-5 sm:grid-cols-3">
                      <div>
                        <div className="font-mono text-[11px] text-zinc-500 uppercase">Class</div>
                        <div className="mt-0.5 text-sm font-semibold text-white">
                          {activeCar.highlights.classSpec}
                        </div>
                      </div>
                      <div>
                        <div className="font-mono text-[11px] text-zinc-500 uppercase">
                          Disciplines
                        </div>
                        <div className="mt-0.5 text-sm font-semibold text-white">
                          {activeCar.highlights.primaryDisciplines}
                        </div>
                      </div>
                      <div>
                        <div className="font-mono text-[11px] text-zinc-500 uppercase">
                          Standard
                        </div>
                        <div className="mt-0.5 text-sm font-semibold text-white">
                          {activeCar.highlights.prepStandard}
                        </div>
                      </div>
                    </div>

                    <div className="mt-7 grid grid-cols-1 gap-6 border-t border-white/10 pt-6 sm:grid-cols-2">
                      <div>
                        <h4 className="font-mono text-xs font-semibold text-zinc-200 uppercase">
                          Build &amp; Prep
                        </h4>
                        <ul className="mt-3 space-y-2.5 text-sm text-zinc-400">
                          {activeCar.buildFocus.map((item) => (
                            <li key={item} className="flex items-start gap-2.5">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#D91E2A]" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-mono text-xs font-semibold text-zinc-200 uppercase">
                          Arrive &amp; Drive Included
                        </h4>
                        <ul className="mt-3 space-y-2.5 text-sm text-zinc-400">
                          {activeCar.includedSupport.map((item) => (
                            <li key={item} className="flex items-start gap-2.5">
                              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#D91E2A]" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                <div className="flex items-center gap-3 font-mono text-xs text-zinc-400 tabular-nums">
                  <span>
                    Machine {activeCar.index} of {String(machines.length).padStart(2, '0')}
                  </span>
                </div>
                <motion.button
                  type="button"
                  onClick={() => onSelectMachineForBooking(activeCar.bookingOption)}
                  whileHover={prefersReduced ? undefined : { y: -1 }}
                  whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                  className="group relative inline-flex shrink-0 cursor-pointer items-center gap-2 overflow-hidden whitespace-nowrap rounded-sm bg-gradient-racing px-6 py-3 font-display text-base font-bold tracking-wider text-white uppercase shadow-[0_12px_28px_-12px_rgba(217,30,42,0.75)] transition-opacity duration-150 hover:opacity-95"
                >
                  <ButtonSheen />
                  <span className="relative z-10">Book {activeCar.filterLabel}</span>
                  <ArrowUpRight className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </motion.button>
              </div>
            </div>

            {/* Right Panel: Seamless Pure Black Zero-Reload Stage */}
            <div className="relative flex min-h-[420px] items-end justify-end overflow-hidden bg-black lg:col-span-6 lg:min-h-[580px]">
              {/* Soft black left edge bleed into the spec sheet */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 z-20 hidden w-16 bg-gradient-to-r from-[#09090D] to-transparent lg:block"
              />

              <AnimatedCarGraphic
                carKey={activeCar.id}
                direction={direction}
                machines={machines}
              />

              {/* Quick Cycle Controls */}
              <div className="absolute top-4 right-4 z-30 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => stepMachine(-1)}
                  aria-label="Previous race machine"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-white/20 bg-black/85 text-zinc-200 transition-colors hover:border-[#D91E2A] hover:text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepMachine(1)}
                  aria-label="Next race machine"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-white/20 bg-black/85 text-zinc-200 transition-colors hover:border-[#D91E2A] hover:text-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </ScrollDepthStage>
      </div>
    </section>
  );
}
