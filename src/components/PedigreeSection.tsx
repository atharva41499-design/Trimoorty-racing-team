import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { type PedigreeHonor } from '../data/fleetData';
import { INITIAL_DIAL_STEPS, type OrbitalDialStep } from '../data/siteContent';
import { MaskedReveal, RACE_EASE, renderBoldDrivers } from './MotionPrimitives';

const DISCIPLINES: { key: PedigreeHonor['discipline']; label: string }[] = [
  { key: 'all', label: 'All Honors' },
  { key: 'rally', label: 'INRC Rally' },
  { key: 'circuit', label: 'Formula Circuit' },
  { key: 'tarmac', label: 'Precision Play & Dirt Drag' },
];

interface PedigreeSectionProps {
  dialSteps?: OrbitalDialStep[];
}

export function PedigreeSection({ dialSteps }: PedigreeSectionProps) {
  const [selectedDiscipline, setSelectedDiscipline] =
    useState<PedigreeHonor['discipline']>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const prefersReduced = useReducedMotion();

  const stepsSource = dialSteps && dialSteps.length > 0 ? dialSteps : INITIAL_DIAL_STEPS;

  const filteredSteps = useMemo(
    () =>
      selectedDiscipline === 'all'
        ? stepsSource
        : stepsSource.filter(
            (s) => s.discipline === selectedDiscipline || s.discipline === 'all'
          ),
    [stepsSource, selectedDiscipline]
  );

  return (
    <section
      id="records"
      className="relative border-b border-white/10 bg-[#050507]/90 py-24"
    >
      <div className="mx-auto max-w-[1320px] px-6">
        {/* Header + Filter Controls */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
            <span className="flex h-14 w-24 shrink-0 items-center justify-center overflow-hidden border border-white/20 bg-white p-2">
              <img
                src="/logo.png"
                alt="Trimoorty Racing Team"
                className="h-full w-full object-contain"
                referrerPolicy="no-referrer"
              />
            </span>
            <div>
              <p className="font-mono text-xs font-semibold tracking-[0.18em] text-gradient-racing uppercase">
                Championship Records
              </p>
              <h2 className="mt-1 font-display text-4xl font-extrabold tracking-tight text-white uppercase sm:text-5xl">
                <MaskedReveal>Proven Across Indian Motorsport</MaskedReveal>
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-zinc-400 sm:text-base">
                Verified championship honors, FMSCI podiums, and national finishes driven by{' '}
                <strong className="font-bold text-white">Aditya Mahale</strong> and{' '}
                <strong className="font-bold text-white">Vineet Mane</strong> across India.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 border border-white/10 bg-[#0B0B10] p-1">
            {DISCIPLINES.map((item) => {
              const active = selectedDiscipline === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setSelectedDiscipline(item.key);
                    setExpandedId(null);
                  }}
                  className={`relative shrink-0 cursor-pointer whitespace-nowrap px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active ? 'text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="recordsFilterActive"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 bg-gradient-racing"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Big Directly Visible 2-Column Honors Grid */}
        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredSteps.map((step, idx) => {
            const isExpanded = expandedId === step.id;
            return (
              <motion.button
                key={step.id}
                type="button"
                onClick={() =>
                  setExpandedId((prev) => (prev === step.id ? null : step.id))
                }
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.32, delay: Math.min(idx * 0.04, 0.16), ease: RACE_EASE }}
                className="border-top-gradient-racing group flex cursor-pointer flex-col justify-between overflow-hidden border border-white/10 bg-[#09090D] p-6 text-left transition-colors duration-200 hover:border-[#D91E2A]/60 hover:bg-[#0D0D13]"
              >
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-white/10 pb-3">
                    <span className="inline-block pr-2 font-display text-4xl font-extrabold text-gradient-racing italic tabular-nums sm:text-5xl">
                      {step.metricPrefix}
                      {step.metricNumber}
                      {step.metricSuffix}
                    </span>
                    <span className="font-mono text-[11px] text-zinc-400 uppercase">
                      {step.subtitle}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-2xl font-bold text-white uppercase">
                    {step.title}
                  </h3>

                  <p
                    className={`mt-2 text-sm leading-relaxed text-zinc-400 ${
                      isExpanded ? '' : 'line-clamp-2'
                    }`}
                  >
                    {renderBoldDrivers(step.detail)}
                  </p>
                </div>

                <div className="mt-4 font-mono text-[11px] text-zinc-500 uppercase transition-colors group-hover:text-zinc-200">
                  {isExpanded ? 'Show less' : 'Read full record'}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
