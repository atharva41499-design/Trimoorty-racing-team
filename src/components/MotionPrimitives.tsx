import { Fragment, useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from 'motion/react';

export const RACE_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const SNAP_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const maskedLineVariants: Variants = {
  hidden: { y: '108%', opacity: 0 },
  visible: (delay = 0) => ({
    y: '0%',
    opacity: 1,
    transition: {
      duration: 0.65,
      delay,
      ease: RACE_EASE,
    },
  }),
};

interface MaskedRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

export function MaskedReveal({ children, delay = 0, className = '' }: MaskedRevealProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <span className={`block ${className}`}>{children}</span>;
  }

  return (
    <span className={`block overflow-hidden ${className}`}>
      <motion.span
        className="block"
        initial={{ y: '108%', opacity: 0 }}
        whileInView={{ y: '0%', opacity: 1 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.62, delay, ease: RACE_EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

interface ScrollDepthStageProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Scroll-linked 3D perspective container that tilts and scales smoothly
 * into alignment as the user scrolls through the viewport.
 */
export function ScrollDepthStage({ children, className = '' }: ScrollDepthStageProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'center center'],
  });

  const rotateX = useTransform(scrollYProgress, [0, 1], [7, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.95, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [32, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.35, 1], [0.35, 0.85, 1]);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className="[perspective:1300px]">
      <motion.div
        style={{ rotateX, scale, y, opacity }}
        className={`will-change-transform ${className}`}
      >
        {children}
      </motion.div>
    </div>
  );
}

interface CountUpValueProps {
  target: number;
  suffix?: string;
  durationMs?: number;
}

export function CountUpValue({ target, suffix = '', durationMs = 1100 }: CountUpValueProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(prefersReduced ? target : 0);

  useEffect(() => {
    if (!inView) return;
    if (prefersReduced) {
      setDisplay(target);
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      setDisplay(Math.round(eased * target));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, target, durationMs, prefersReduced]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

interface ButtonSheenProps {
  className?: string;
}

export function ButtonSheen({ className = '' }: ButtonSheenProps) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 -translate-x-full skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[180%] ${className}`}
    />
  );
}

/**
 * Safely renders driver names Aditya Mahale and Vineet Mane in bold
 * and supports simple **bold** inline emphasis without raw HTML.
 */
export function renderBoldDrivers(text?: string | null): React.ReactNode {
  if (typeof text !== 'string' || !text) return null;
  const tokens = text.split(/(\*\*[^*]+\*\*|Aditya Mahale|Vineet Mane)/g);
  return tokens.map((part, idx) => {
    if (part === 'Aditya Mahale' || part === 'Vineet Mane') {
      return (
        <strong key={idx} className="font-bold text-white">
          {part}
        </strong>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}
