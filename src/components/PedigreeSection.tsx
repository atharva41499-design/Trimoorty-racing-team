import { useState } from 'react';
import { motion } from 'motion/react';
import { PEDIGREE_HONORS, type PedigreeHonor } from '../data/fleetData';

const DISCIPLINES: { key: PedigreeHonor['discipline']; label: string }[] = [
  { key: 'all', label: 'All Honors' },
  { key: 'rally', label: 'INRC Rally' },
  { key: 'circuit', label: 'Formula Circuit' },
  { key: 'tarmac', label: 'Precision Play & Valley Run' },
];

export function PedigreeSection() {
  const [selectedDiscipline, setSelectedDiscipline] =
    useState<PedigreeHonor['discipline']>('all');

  const filtered =
    selectedDiscipline === 'all'
      ? PEDIGREE_HONORS
      : PEDIGREE_HONORS.filter((h) => h.discipline === selectedDiscipline || h.discipline === 'all');

  return (
    <section id="pedigree" className="border-b border-zinc-200 bg-white py-24">
      <div className="mx-auto max-w-[1320px] px-6">
        <div className="flex flex-col justify-between gap-6 border-b border-zinc-200 pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.18em] text-[#D91E2A] uppercase">
              03. Championship Pedigree
            </p>
            <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-[#111113] uppercase sm:text-5xl">
              Proven Across Indian Motorsport
            </h2>
            <p className="mt-3 max-w-2xl text-base text-zinc-600">
              From Pune hill climbs and The Valley Run at Aamby Valley airstrip to national INRC
              rallies and Kari Motor Speedway circuit grids.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 border border-zinc-200 bg-[#F7F6F2] p-1">
            {DISCIPLINES.map((item) => {
              const active = selectedDiscipline === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setSelectedDiscipline(item.key)}
                  className={`cursor-pointer px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active ? 'bg-[#111113] text-white' : 'text-zinc-600 hover:text-[#111113]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {filtered.map((honor, idx) => (
            <motion.div
              key={honor.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.38, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col justify-between border border-zinc-200 bg-[#F7F6F2] p-7"
            >
              <div>
                <div className="flex items-baseline justify-between gap-4 border-b border-zinc-200 pb-4">
                  <span className="font-display text-4xl font-extrabold text-[#D91E2A] italic tabular-nums">
                    {honor.code}
                  </span>
                  <span className="font-mono text-[11px] text-zinc-500 uppercase">
                    {honor.subtitle}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold text-[#111113] uppercase sm:text-3xl">
                  {honor.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">{honor.detail}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
