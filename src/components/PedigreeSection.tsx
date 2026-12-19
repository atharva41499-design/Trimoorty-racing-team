import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { PEDIGREE_HONORS, type PedigreeHonor } from '../data/fleetData';
import {
  MaskedReveal,
  RACE_EASE,
  renderBoldDrivers,
} from './MotionPrimitives';

const DISCIPLINES: { key: PedigreeHonor['discipline']; label: string }[] = [
  { key: 'all', label: 'All Honors' },
  { key: 'rally', label: 'INRC Rally' },
  { key: 'circuit', label: 'Formula Circuit' },
  { key: 'tarmac', label: 'Precision Play & Dirt Drag' },
];

export function PedigreeSection() {
  const [selectedDiscipline, setSelectedDiscipline] =
    useState<PedigreeHonor['discipline']>('all');
  const prefersReduced = useReducedMotion();

  const filtered =
    selectedDiscipline === 'all'
      ? PEDIGREE_HONORS
      : PEDIGREE_HONORS.filter((h) => h.discipline === selectedDiscipline || h.discipline === 'all');

  return (
    <section
      id="pedigree"
      className="relative border-b border-white/10 bg-[#050507]/88 py-24"
    >
      <div className="mx-auto max-w-[1320px] px-6">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.48, ease: RACE_EASE }}
          className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end"
        >
          <div>
            <p className="font-mono text-xs font-semibold tracking-[0.18em] text-gradient-racing uppercase">
              03. Championship Pedigree
            </p>
            <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight uppercase sm:text-5xl">
              <MaskedReveal className="text-gradient-steel">
                Proven Across Indian Motorsport
              </MaskedReveal>
            </h2>
            <p className="mt-3 max-w-2xl text-base text-zinc-400">
              From Pune hill climbs and Dirt Drag 2026 at Aamby Valley Air Strip to national INRC
              rallies and Kari Motor Speedway Formula LGBF1300 grids with{' '}
              <strong className="font-bold text-white">Aditya Mahale</strong> and{' '}
              <strong className="font-bold text-white">Vineet Mane</strong>.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 border border-white/10 bg-[#0B0B10] p-1">
            {DISCIPLINES.map((item) => {
              const active = selectedDiscipline === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setSelectedDiscipline(item.key)}
                  className={`relative shrink-0 cursor-pointer whitespace-nowrap px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active ? 'text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="pedigreeFilterActive"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 bg-gradient-racing"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        <motion.div layout className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {filtered.map((honor, idx) => (
              <motion.div
                layout
                key={honor.id}
                initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -8 }}
                whileHover={prefersReduced ? undefined : { y: -4 }}
                transition={{
                  duration: 0.36,
                  delay: idx * 0.04,
                  ease: RACE_EASE,
                  layout: { type: 'spring', stiffness: 360, damping: 32 },
                }}
                className="group relative flex flex-col justify-between overflow-hidden border border-white/10 surface-gradient-card p-7 transition-colors duration-300 hover:border-rose-500/35"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-0 right-0 left-0 h-[2px] origin-left scale-x-0 bg-gradient-racing-bar transition-transform duration-300 ease-out group-hover:scale-x-100"
                />
                <div>
                  <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-4">
                    <span className="inline-block font-display text-4xl font-extrabold text-gradient-racing italic tabular-nums pr-2 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:scale-105">
                      {honor.code}
                    </span>
                    <span className="font-mono text-[11px] text-zinc-400 uppercase">
                      {honor.subtitle}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-bold text-white uppercase sm:text-3xl">
                    {honor.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                    {renderBoldDrivers(honor.detail)}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
