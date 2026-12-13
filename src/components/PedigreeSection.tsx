import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  PEDIGREE_HONORS,
  RECENT_MILESTONES,
  type PedigreeHonor,
} from '../data/fleetData';
import {
  MaskedReveal,
  RACE_EASE,
  renderBoldDrivers,
  ScrollDepthStage,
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
            <p className="font-mono text-xs tracking-[0.18em] text-[#D91E2A] uppercase">
              03. Championship Pedigree
            </p>
            <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-white uppercase sm:text-5xl">
              <MaskedReveal>Proven Across Indian Motorsport</MaskedReveal>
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
                      className="absolute inset-0 bg-[#D91E2A]"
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
                className="group relative flex flex-col justify-between overflow-hidden border border-white/10 bg-[#0B0B10] p-7 transition-colors duration-300 hover:border-white/25 hover:bg-black"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-0 right-0 left-0 h-[2px] origin-left scale-x-0 bg-[#D91E2A] transition-transform duration-300 ease-out group-hover:scale-x-100"
                />
                <div>
                  <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-4">
                    <span className="inline-block font-display text-4xl font-extrabold text-[#D91E2A] italic tabular-nums transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:scale-105">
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

        {/* Scroll-linked 3D 2025-2026 Verified Season Race Log */}
        <ScrollDepthStage className="mt-14">
          <div className="border border-white/10 bg-[#0B0B10]">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-black px-6 py-4 sm:px-8">
              <div>
                <span className="font-mono text-xs tracking-[0.16em] text-[#D91E2A] uppercase">
                  2025 – 2026 Race &amp; Paddock Log
                </span>
                <h3 className="mt-0.5 font-display text-2xl font-extrabold tracking-tight text-white uppercase">
                  Recent Milestones &amp; Event Dispatches
                </h3>
              </div>
              <a
                href="https://www.instagram.com/trimoortyracingteam/"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap font-mono text-xs font-semibold text-zinc-200 transition-colors hover:text-[#D91E2A]"
              >
                <span>Follow @trimoortyracingteam</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#D91E2A] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>

            <div className="divide-y divide-white/10">
              {RECENT_MILESTONES.map((item, idx) => (
                <motion.div
                  key={item.event}
                  initial={prefersReduced ? false : { opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.38, delay: idx * 0.06, ease: RACE_EASE }}
                  className="group grid grid-cols-1 gap-3 px-6 py-5 transition-colors hover:bg-white/[0.03] sm:px-8 lg:grid-cols-12 lg:items-center lg:gap-6"
                >
                  <div className="font-mono text-xs font-semibold text-[#D91E2A] tabular-nums lg:col-span-2">
                    {item.date}
                  </div>
                  <div className="lg:col-span-4">
                    <div className="font-display text-xl font-bold text-white uppercase transition-colors group-hover:text-[#D91E2A]">
                      {item.event}
                    </div>
                    <div className="mt-0.5 font-mono text-xs text-zinc-400">{item.venue}</div>
                  </div>
                  <div className="text-sm text-zinc-300 lg:col-span-3">
                    {renderBoldDrivers(item.highlight)}
                  </div>
                  <div className="font-mono text-xs font-medium text-zinc-200 tabular-nums lg:col-span-3 lg:text-right">
                    {item.result}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </ScrollDepthStage>
      </div>
    </section>
  );
}
