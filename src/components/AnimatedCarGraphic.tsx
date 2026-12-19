import { useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { FLEET_MACHINES, type RaceMachine } from '../data/fleetData';
import { RACE_EASE, SNAP_EASE } from './MotionPrimitives';

interface AnimatedCarGraphicProps {
  carKey: RaceMachine['id'];
  direction?: number;
  machines?: RaceMachine[];
}

export function AnimatedCarGraphic({
  carKey,
  direction = 1,
  machines = FLEET_MACHINES,
}: AnimatedCarGraphicProps) {
  const prefersReduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});
  const [isHovered, setIsHovered] = useState(false);

  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);

  const smoothX = useSpring(pointerX, { stiffness: 190, damping: 24, mass: 0.55 });
  const smoothY = useSpring(pointerY, { stiffness: 190, damping: 24, mass: 0.55 });

  const rotateY = useTransform(smoothX, [0, 1], [-5.5, 5.5]);
  const rotateX = useTransform(smoothY, [0, 1], [4, -4]);
  const parallaxX = useTransform(smoothX, [0, 1], [-12, 12]);
  const parallaxY = useTransform(smoothY, [0, 1], [-8, 8]);
  const spotX = useTransform(smoothX, [0, 1], ['15%', '85%']);
  const spotY = useTransform(smoothY, [0, 1], ['15%', '85%']);
  const spotlightGradient = useMotionTemplate`radial-gradient(300px circle at ${spotX} ${spotY}, rgba(217, 30, 42, 0.28), rgba(255, 255, 255, 0.09) 42%, transparent 74%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerX.set(Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1));
    pointerY.set(Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1));
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    pointerX.set(0.5);
    pointerY.set(0.5);
  };

  const list = machines.length > 0 ? machines : FLEET_MACHINES;
  const activeIdx = list.findIndex((m) => m.id === carKey);
  const dir = direction >= 0 ? 1 : -1;

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={handlePointerLeave}
      className="group relative flex h-full w-full items-end justify-end overflow-hidden bg-black [perspective:1200px]"
    >
      {/* Subtle studio grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30 transition-opacity duration-500 group-hover:opacity-55"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Ambient wind-tunnel aerodynamic streamlines */}
      {!prefersReduced && (
        <svg
          aria-hidden="true"
          viewBox="0 0 600 400"
          fill="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-30 transition-opacity duration-500 group-hover:opacity-65"
          preserveAspectRatio="none"
        >
          <motion.path
            d="M -40 115 C 120 110, 250 55, 620 40"
            stroke="url(#carAeroRed)"
            strokeWidth="1.2"
            strokeDasharray="120 260"
            animate={{ strokeDashoffset: [0, -380] }}
            transition={{ duration: 3.8, repeat: Infinity, ease: 'linear' }}
          />
          <motion.path
            d="M -60 210 C 150 205, 290 140, 640 125"
            stroke="url(#carAeroWhite)"
            strokeWidth="1"
            strokeDasharray="90 300"
            animate={{ strokeDashoffset: [0, -390] }}
            transition={{ duration: 3.1, repeat: Infinity, ease: 'linear', delay: 0.5 }}
          />
          <motion.path
            d="M -20 305 C 190 300, 340 275, 620 265"
            stroke="url(#carAeroRed)"
            strokeWidth="1"
            strokeDasharray="70 250"
            animate={{ strokeDashoffset: [0, -320] }}
            transition={{ duration: 2.7, repeat: Infinity, ease: 'linear', delay: 1.0 }}
          />
          <defs>
            <linearGradient id="carAeroRed" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(217,30,42,0)" />
              <stop offset="50%" stopColor="rgba(217,30,42,0.65)" />
              <stop offset="100%" stopColor="rgba(217,30,42,0)" />
            </linearGradient>
            <linearGradient id="carAeroWhite" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(255,255,255,0)" />
              <stop offset="50%" stopColor="rgba(255,255,255,0.35)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </linearGradient>
          </defs>
        </svg>
      )}

      {/* Ground contact shadow & red underglow reflection */}
      <motion.div
        aria-hidden="true"
        animate={
          prefersReduced
            ? undefined
            : {
                opacity: isHovered ? [0.5, 0.78, 0.5] : [0.3, 0.48, 0.3],
                scaleX: isHovered ? [0.98, 1.04, 0.98] : [0.96, 1, 0.96],
              }
        }
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute right-0 bottom-0 h-28 w-[92%]"
        style={{
          background:
            'radial-gradient(75% 85% at 72% 100%, rgba(217, 30, 42, 0.36), rgba(217, 30, 42, 0.08) 54%, transparent 82%)',
        }}
      />

      {/* Pointer spotlight */}
      {!prefersReduced && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 opacity-0 mix-blend-screen transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: spotlightGradient }}
        />
      )}

      {/* 3D Tilt Wrapper holding ALL 4 persistent GPU-composited car layers (never unmounts, zero reload) */}
      <motion.div
        style={
          prefersReduced
            ? undefined
            : {
                rotateX,
                rotateY,
                x: parallaxX,
                y: parallaxY,
              }
        }
        className="relative h-full w-full [transform-style:preserve-3d]"
      >
        {list.map((car, idx) => {
          const isActive = car.id === carKey;
          const relOffset = idx < activeIdx ? -1 : 1;
          const inactiveX = dir > 0 ? relOffset * -64 : relOffset * 64;

          return (
            <motion.div
              key={car.id}
              initial={false}
              animate={
                prefersReduced
                  ? {
                      opacity: isActive ? 1 : 0,
                    }
                  : isActive
                    ? {
                        opacity: 1,
                        x: 0,
                        scale: 1,
                        rotateY: 0,
                        filter: 'blur(0px) brightness(1)',
                      }
                    : {
                        opacity: 0,
                        x: inactiveX,
                        scale: 0.93,
                        rotateY: dir > 0 ? -7 : 7,
                        filter: 'blur(6px) brightness(0.45)',
                      }
              }
              transition={{
                duration: 0.56,
                ease: RACE_EASE,
                opacity: { duration: isActive ? 0.38 : 0.32, ease: 'easeOut' },
              }}
              style={{ zIndex: isActive ? 15 : 5 }}
              className={`absolute inset-0 flex h-full w-full items-end justify-end will-change-transform ${
                isActive ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
              aria-hidden={!isActive}
            >
              {failedIds[car.id] ? (
                <div className="flex h-full w-full flex-col items-center justify-center border border-white/10 bg-zinc-950 p-8 text-center">
                  <span className="font-mono text-xs tracking-widest text-[#D91E2A] uppercase">
                    {car.index} / {String(list.length).padStart(2, '0')}
                  </span>
                  <p className="mt-2 font-display text-2xl font-bold text-white uppercase">
                    {car.name}
                  </p>
                </div>
              ) : (
                <img
                  src={car.image}
                  alt={car.name}
                  decoding="sync"
                  loading="eager"
                  onError={() => setFailedIds((prev) => ({ ...prev, [car.id]: true }))}
                  className="h-full max-h-full w-full object-contain object-right select-none drop-shadow-[0_24px_38px_rgba(0,0,0,0.96)] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  referrerPolicy="no-referrer"
                />
              )}
            </motion.div>
          );
        })}
      </motion.div>

      {/* Triggered transition overlays (shutter blade + laser contour sweep) keyed only on the overlay */}
      {!prefersReduced && (
        <motion.div
          key={`sweep-${carKey}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30"
        >
          {/* Diagonal crimson/white shutter slash */}
          <motion.div
            initial={{ x: dir > 0 ? '115%' : '-115%', opacity: 0.9 }}
            animate={{ x: dir > 0 ? '-135%' : '135%', opacity: 0 }}
            transition={{ duration: 0.68, ease: SNAP_EASE }}
            className="absolute inset-y-0 w-24 -skew-x-12 mix-blend-screen"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(217,30,42,0.55) 42%, rgba(255,255,255,0.65) 50%, rgba(217,30,42,0.45) 58%, transparent 100%)',
            }}
          />

          {/* Precision laser contour scanner */}
          <motion.div
            initial={{ x: '-20%', opacity: 1 }}
            animate={{ x: '125%', opacity: [1, 1, 0] }}
            transition={{ duration: 0.95, delay: 0.08, ease: RACE_EASE }}
            className="absolute inset-y-0 left-0 w-36 mix-blend-screen"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(217,30,42,0.2) 65%, rgba(255,255,255,0.52) 96%, rgba(217,30,42,0.95) 100%)',
            }}
          >
            <div className="absolute inset-y-0 right-0 w-[2px] bg-white shadow-[0_0_16px_3px_rgba(217,30,42,0.95)]" />
          </motion.div>

          {/* Bottom crimson ignition line */}
          <motion.div
            initial={{ opacity: 0.85, scaleX: 0 }}
            animate={{ opacity: 0, scaleX: 1 }}
            transition={{ duration: 0.6, ease: RACE_EASE }}
            className="absolute right-0 bottom-0 left-0 h-[2px] origin-left bg-gradient-to-r from-[#D91E2A] via-white to-[#D91E2A]"
          />
        </motion.div>
      )}

      {/* Precision Corner Reticles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-4 z-30 h-3 w-3 border-t border-l border-white/25 transition-colors duration-300 group-hover:border-[#D91E2A]/80"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 left-4 z-30 h-3 w-3 border-b border-l border-white/25 transition-colors duration-300 group-hover:border-[#D91E2A]/80"
      />
    </div>
  );
}
