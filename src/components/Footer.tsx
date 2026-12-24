import { motion, useReducedMotion } from 'motion/react';
import { RACE_EASE } from './MotionPrimitives';

export function Footer() {
  const prefersReduced = useReducedMotion();

  return (
    <footer className="border-top-gradient-racing relative bg-[#050507]/95 py-10">
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.45, ease: RACE_EASE }}
        className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center"
      >
        <div className="flex items-center gap-3">
          <a
            href="#top"
            className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/20 bg-white p-1 transition-colors hover:border-[#E11D48]"
            aria-label="Trimoorty Racing Team Home"
          >
            <img
              src="/logo.png"
              alt="Trimoorty Racing Team"
              className="h-full w-full object-contain"
              referrerPolicy="no-referrer"
            />
          </a>
          <div>
            <div className="font-display text-lg font-extrabold tracking-wider text-gradient-racing uppercase">
              Trimoorty Racing Team
            </div>
            <div className="font-mono text-xs text-zinc-400">
              Fastest Driver · Best Tuner · No Mercy · Pune, Maharashtra
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 font-mono text-xs text-zinc-400">
          {[
            { href: '#milestones', label: 'Milestones' },
            { href: '#team', label: 'About' },
            { href: '#records', label: 'Records' },
            { href: '#programs', label: 'Programs' },
            { href: '#fleet', label: 'Fleet' },
          ].map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative py-0.5 transition-colors hover:text-white"
            >
              {link.label}
              <span className="absolute right-0 bottom-0 left-0 h-[1.5px] origin-left scale-x-0 bg-gradient-racing-bar transition-transform duration-200 group-hover:scale-x-100" />
            </a>
          ))}
          <a
            href="https://rev-d.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[#F43F5E]"
          >
            REV&apos;D
          </a>
          <a
            href="https://www.instagram.com/trimoortyracingteam/"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[#F43F5E]"
          >
            Instagram
          </a>
          <a href="tel:+917745882845" className="transition-colors hover:text-[#F43F5E]">
            +91 77458 82845
          </a>
        </div>
      </motion.div>
    </footer>
  );
}
