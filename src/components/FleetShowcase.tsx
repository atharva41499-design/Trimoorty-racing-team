import { useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { motion } from 'motion/react';
import { FLEET_MACHINES, type RaceMachine } from '../data/fleetData';
import { AnimatedCarGraphic } from './AnimatedCarGraphic';

interface FleetShowcaseProps {
  onSelectMachineForBooking: (machineName: string) => void;
}

export function FleetShowcase({ onSelectMachineForBooking }: FleetShowcaseProps) {
  const [selectedId, setSelectedId] = useState<RaceMachine['id']>('esteem');

  const activeCar =
    FLEET_MACHINES.find((m) => m.id === selectedId) ?? FLEET_MACHINES[0];

  return (
    <section id="fleet" className="border-b border-zinc-200 bg-white py-24">
      <div className="mx-auto max-w-[1320px] px-6">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-zinc-200 pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.18em] text-[#D91E2A] uppercase">
              01. In The Cockpit
            </p>
            <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-[#111113] uppercase sm:text-5xl">
              Select A Race Machine
            </h2>
            <p className="mt-3 max-w-2xl text-base text-zinc-600">
              Switch between all four machines below—INAC 3 Spec Maruti Esteem, INAC 3 Spec Maruti
              Zen, Stage 2 Skoda Laura vRS, and Formula LGBF1300—to inspect build preparation and
              book your seat.
            </p>
          </div>

          <span className="font-mono text-xs text-zinc-500 uppercase">
            04 Machines Available
          </span>
        </div>

        {/* Interactive 4-Car Selector Tabs (All 4 explicitly present including INAC 3 Zen) */}
        <div
          className="mt-8 grid grid-cols-2 gap-2 border border-zinc-200 bg-[#F7F6F2] p-1.5 sm:grid-cols-4"
          role="tablist"
          aria-label="Select race machine"
        >
          {FLEET_MACHINES.map((car) => {
            const active = car.id === activeCar.id;
            return (
              <button
                key={car.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedId(car.id)}
                className={`relative cursor-pointer px-4 py-3 text-left transition-colors duration-150 ${
                  active ? 'text-white' : 'text-zinc-700 hover:text-[#111113]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="fleetStageSelector"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-sm bg-[#111113]"
                  />
                )}
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="truncate font-display text-base font-bold tracking-wide uppercase">
                    {car.filterLabel}
                  </span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? 'text-[#D91E2A]' : 'text-zinc-400'
                    }`}
                  >
                    {car.index}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Unified Single-Stage Split Showcase (Eliminates repetitive stacked 4-card list) */}
        <div className="mt-6 grid grid-cols-1 items-stretch overflow-hidden border border-zinc-200 bg-[#F7F6F2] lg:grid-cols-12">
          {/* Left Panel: Verified Car Details, Preparation & Booking */}
          <div className="flex flex-col justify-between p-8 sm:p-10 lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-4 font-mono text-xs text-zinc-500">
                <span>{activeCar.categoryLine}</span>
                <span className="font-semibold text-[#D91E2A]">{activeCar.availability}</span>
              </div>

              <h3 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-[#111113] uppercase sm:text-5xl">
                {activeCar.name}
              </h3>
              <p className="mt-1 font-mono text-xs text-zinc-500 uppercase">
                {activeCar.subtitle}
              </p>

              <p className="mt-4 text-base leading-relaxed text-zinc-700">{activeCar.summary}</p>

              <div className="mt-7 grid grid-cols-1 gap-4 border-t border-zinc-200 pt-5 sm:grid-cols-3">
                <div>
                  <div className="font-mono text-[11px] text-zinc-500 uppercase">Class</div>
                  <div className="mt-0.5 text-sm font-semibold text-[#111113]">
                    {activeCar.highlights.classSpec}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[11px] text-zinc-500 uppercase">Disciplines</div>
                  <div className="mt-0.5 text-sm font-semibold text-[#111113]">
                    {activeCar.highlights.primaryDisciplines}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[11px] text-zinc-500 uppercase">Standard</div>
                  <div className="mt-0.5 text-sm font-semibold text-[#111113]">
                    {activeCar.highlights.prepStandard}
                  </div>
                </div>
              </div>

              <div className="mt-7 grid grid-cols-1 gap-6 border-t border-zinc-200 pt-6 sm:grid-cols-2">
                <div>
                  <h4 className="font-mono text-xs font-semibold text-zinc-800 uppercase">
                    Build &amp; Prep
                  </h4>
                  <ul className="mt-3 space-y-2.5 text-sm text-zinc-600">
                    {activeCar.buildFocus.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#D91E2A]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-mono text-xs font-semibold text-zinc-800 uppercase">
                    Arrive &amp; Drive Included
                  </h4>
                  <ul className="mt-3 space-y-2.5 text-sm text-zinc-600">
                    {activeCar.includedSupport.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#D91E2A]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200 pt-6">
              <div className="flex items-center gap-2 font-mono text-xs text-zinc-500">
                <span>Machine {activeCar.index} of 04</span>
              </div>
              <button
                type="button"
                onClick={() => onSelectMachineForBooking(activeCar.bookingOption)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-[#D91E2A] px-6 py-3 font-display text-base font-bold tracking-wider text-white uppercase transition-colors duration-150 hover:bg-[#B81621] whitespace-nowrap shrink-0"
              >
                Book {activeCar.filterLabel}
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Right Panel: Flush Black Cutaway Stage (Matches 3:4 Half-Car Right-Cropped PNGs) */}
          <div className="relative flex min-h-[420px] items-end justify-end overflow-hidden bg-black lg:col-span-6 lg:min-h-[580px]">
            <AnimatedCarGraphic
              carKey={activeCar.id}
              src={activeCar.image}
              alt={activeCar.name}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
