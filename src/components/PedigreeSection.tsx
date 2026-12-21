import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { type PedigreeHonor } from '../data/fleetData';
import { INITIAL_DIAL_STEPS, type OrbitalDialStep } from '../data/siteContent';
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

interface PedigreeSectionProps {
  dialSteps?: OrbitalDialStep[];
}

function SportyWheelIllustration({
  rotate,
}: {
  rotate: ReturnType<typeof useTransform<number, number>> | number;
}) {
  // 5 aggressive split Y-spokes (10 sculpted forged arms) + machined lip pockets
  const mainAngles = [0, 72, 144, 216, 288];

  const pt = (r: number, deg: number) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return {
      x: 130 + r * Math.cos(rad),
      y: 130 + r * Math.sin(rad),
    };
  };

  return (
    <div className="relative h-48 w-48 sm:h-56 sm:w-56 select-none">
      {/* Subtle fixed red brake caliper perched on rotor upper-left (does not spin with wheel) */}
      <svg viewBox="0 0 260 260" className="h-full w-full overflow-visible" aria-hidden="true">
        <defs>
          <radialGradient id="sportTireGrad" cx="50%" cy="50%" r="50%">
            <stop offset="68%" stopColor="#08080C" />
            <stop offset="90%" stopColor="#17171F" />
            <stop offset="100%" stopColor="#0A0A0F" />
          </radialGradient>
          <linearGradient id="sportSpokeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F4F4F5" />
            <stop offset="45%" stopColor="#A1A1AA" />
            <stop offset="85%" stopColor="#52525B" />
            <stop offset="100%" stopColor="#D4D4D8" />
          </linearGradient>
          <linearGradient id="sportRedGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#B91C1C" />
          </linearGradient>
        </defs>

        {/* Stationary Multi-Piston Caliper Silhouette at 10 o'clock */}
        <path
          d="M 55 82 A 84 84 0 0 1 82 55 L 92 68 A 66 66 0 0 0 68 92 Z"
          fill="url(#sportRedGrad)"
          opacity="0.85"
        />

        {/* Rotating Tire + Forged Y-Spoke Alloy */}
        <motion.g
          style={{ rotate, transformOrigin: '130px 130px' }}
        >
          {/* Low-profile Slick Tire */}
          <circle
            cx="130"
            cy="130"
            r="122"
            fill="url(#sportTireGrad)"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="2"
          />

          {/* Angled Track Tread Notches */}
          <circle
            cx="130"
            cy="130"
            r="116"
            fill="none"
            stroke="rgba(255,255,255,0.09)"
            strokeWidth="5"
            strokeDasharray="2 11"
          />

          {/* Racing Red Outer Lip Accent */}
          <circle
            cx="130"
            cy="130"
            r="99"
            fill="none"
            stroke="url(#sportRedGrad)"
            strokeWidth="2.2"
            strokeDasharray="82 22 44 22"
            strokeLinecap="round"
          />

          {/* Deep Concave Machined Rim Barrel */}
          <circle
            cx="130"
            cy="130"
            r="94"
            fill="#07070A"
            stroke="url(#sportSpokeGrad)"
            strokeWidth="3.2"
          />
          <circle
            cx="130"
            cy="130"
            r="88"
            fill="none"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1"
          />

          {/* Slotted & Cross-Drilled Brake Disc */}
          <circle
            cx="130"
            cy="130"
            r="72"
            fill="none"
            stroke="rgba(161,161,170,0.22)"
            strokeWidth="16"
          />
          <circle
            cx="130"
            cy="130"
            r="72"
            fill="none"
            stroke="#060609"
            strokeWidth="2.5"
            strokeDasharray="2 8"
          />

          {/* Sharp Forged Split-Y Rim Spokes */}
          {mainAngles.map((ang) => {
            // Root Y neck splitting outward into twin sharp tapered rim tips
            const hubL = pt(26, ang - 4.5);
            const hubR = pt(26, ang + 4.5);
            const splitL = pt(45, ang - 6.5);
            const splitR = pt(45, ang + 6.5);
            const tipOuterL1 = pt(91, ang - 21);
            const tipOuterL2 = pt(91, ang - 14.5);
            const tipOuterR1 = pt(91, ang + 14.5);
            const tipOuterR2 = pt(91, ang + 21);
            const crutch = pt(56, ang);

            return (
              <g key={ang}>
                {/* Crisp split-Y forged blade polygon */}
                <polygon
                  points={`
                    ${hubL.x.toFixed(1)},${hubL.y.toFixed(1)}
                    ${splitL.x.toFixed(1)},${splitL.y.toFixed(1)}
                    ${tipOuterL1.x.toFixed(1)},${tipOuterL1.y.toFixed(1)}
                    ${tipOuterL2.x.toFixed(1)},${tipOuterL2.y.toFixed(1)}
                    ${crutch.x.toFixed(1)},${crutch.y.toFixed(1)}
                    ${tipOuterR1.x.toFixed(1)},${tipOuterR1.y.toFixed(1)}
                    ${tipOuterR2.x.toFixed(1)},${tipOuterR2.y.toFixed(1)}
                    ${splitR.x.toFixed(1)},${splitR.y.toFixed(1)}
                    ${hubR.x.toFixed(1)},${hubR.y.toFixed(1)}
                  `}
                  fill="url(#sportSpokeGrad)"
                  stroke="rgba(255,255,255,0.35)"
                  strokeWidth="0.6"
                  strokeLinejoin="round"
                />
                {/* Machined pocket rib edge */}
                <line
                  x1={pt(28, ang).x}
                  y1={pt(28, ang).y}
                  x2={crutch.x}
                  y2={crutch.y}
                  stroke="#09090D"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </g>
            );
          })}

          {/* Track Wheel Center Hub & 5 Recessed Lug Bolts */}
          <circle
            cx="130"
            cy="130"
            r="26"
            fill="#121218"
            stroke="rgba(255,255,255,0.2)"
            strokeWidth="1.5"
          />
          {mainAngles.map((ang) => {
            const lug = pt(19, ang + 36);
            return (
              <circle
                key={`bolt-${ang}`}
                cx={lug.x}
                cy={lug.y}
                r="2.4"
                fill="#E4E4E7"
                stroke="#09090D"
                strokeWidth="0.8"
              />
            );
          })}
          <circle
            cx="130"
            cy="130"
            r="10.5"
            fill="#0A0A0F"
            stroke="url(#sportRedGrad)"
            strokeWidth="2.4"
          />
          <circle cx="130" cy="130" r="3.5" fill="#EF4444" />
        </motion.g>
      </svg>
    </div>
  );
}

export function PedigreeSection({ dialSteps }: PedigreeSectionProps) {
  const [selectedDiscipline, setSelectedDiscipline] =
    useState<PedigreeHonor['discipline']>('all');
  const [revealedCount, setRevealedCount] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const prefersReduced = useReducedMotion();

  const trackRef = useRef<HTMLElement | null>(null);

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

  const stepCount = Math.max(filteredSteps.length, 1);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.5,
  });

  const wheelRotate = useTransform(
    smoothProgress,
    [0, 1],
    [0, 360 * Math.max(stepCount * 0.45, 1)]
  );

  // Reveal honors sequentially one-after-another in a cumulative stack as visitor scrolls
  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    if (prefersReduced || stepCount <= 1) return;
    // All items finish populating by ~82% of the scroll runway so all remain visible before leaving
    const progress = Math.min(Math.max(latest / 0.82, 0), 1);
    const nextCount = Math.min(stepCount, Math.max(1, Math.floor(progress * stepCount) + 1));
    setRevealedCount((prev) => (prev === nextCount ? prev : nextCount));
  });

  useEffect(() => {
    setRevealedCount(prefersReduced ? stepCount : 1);
    setExpandedId(null);
  }, [selectedDiscipline, prefersReduced, stepCount]);

  // Crisp progressive runway (~44vh per item + 44vh cushion) so items populate smoothly without boredom
  const trackHeightVh = prefersReduced ? undefined : Math.max(115, stepCount * 42 + 45);
  const visibleSteps = prefersReduced
    ? filteredSteps
    : filteredSteps.slice(0, Math.min(revealedCount, stepCount));

  return (
    <section
      ref={trackRef}
      id="pedigree"
      style={trackHeightVh ? { height: `${trackHeightVh}vh` } : undefined}
      className="relative border-b border-white/10 bg-[#050507]/90"
    >
      {/* Sticky full-viewport frame: viewport holds steady as wheel spins and milestones stack sequentially */}
      <div className="sticky top-0 flex min-h-screen w-full flex-col justify-center overflow-hidden py-20 lg:py-22">
        <div className="mx-auto w-full max-w-[1320px] px-6">
          {/* Header + Filter Controls */}
          <div className="flex flex-col justify-between gap-5 border-b border-white/10 pb-6 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-xs font-semibold tracking-[0.18em] text-[#D91E2A] uppercase">
                Track Record
              </p>
              <h2 className="mt-1.5 font-display text-4xl font-extrabold tracking-tight text-white uppercase sm:text-5xl">
                <MaskedReveal>Proven Across Indian Motorsport</MaskedReveal>
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-zinc-400 sm:text-base">
                Verified championship honors, FMSCI podiums, and national finishes driven by{' '}
                <strong className="font-bold text-white">Aditya Mahale</strong> and{' '}
                <strong className="font-bold text-white">Vineet Mane</strong> across India.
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
          </div>

          {/* Left Sporty Spinning Wheel + Right Sequential Cumulative Stack */}
          <div className="mt-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Left Wheel Illustration */}
            <div className="flex flex-col items-center lg:col-span-4 lg:items-start lg:pl-4">
              <SportyWheelIllustration rotate={prefersReduced ? 0 : wheelRotate} />
            </div>

            {/* Right Cumulative Line-by-Line Honors List (stays populated) */}
            <div className="lg:col-span-8">
              <div className="divide-y divide-white/10 border border-white/10 bg-[#08080D]/90">
                <AnimatePresence initial={false}>
                  {visibleSteps.map((step, idx) => {
                    const isExpanded = expandedId === step.id;
                    return (
                      <motion.button
                        key={step.id}
                        type="button"
                        onClick={() =>
                          setExpandedId((prev) => (prev === step.id ? null : step.id))
                        }
                        initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                        transition={{ duration: 0.32, ease: RACE_EASE }}
                        className="group relative flex w-full cursor-pointer flex-col border-l-2 border-l-transparent px-5 py-3.5 text-left transition-colors hover:border-l-[#D91E2A] hover:bg-white/[0.03] sm:px-6"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-3">
                          <div className="flex min-w-0 items-baseline gap-4">
                            <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="pr-1 font-display text-2xl font-extrabold text-[#D91E2A] italic tabular-nums sm:text-3xl">
                              {step.metricPrefix}
                              {step.metricNumber}
                              {step.metricSuffix}
                            </span>
                            <h3 className="truncate font-display text-lg font-bold text-white uppercase sm:text-xl">
                              {step.title}
                            </h3>
                          </div>

                          <span className="font-mono text-[11px] text-zinc-400 uppercase">
                            {step.subtitle}
                          </span>
                        </div>

                        <p
                          className={`mt-1.5 pl-8 text-xs leading-relaxed text-zinc-400 sm:text-sm ${
                            isExpanded ? '' : 'line-clamp-1'
                          }`}
                        >
                          {renderBoldDrivers(step.detail)}
                        </p>
                      </motion.button>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
