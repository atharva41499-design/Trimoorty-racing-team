import { useState } from 'react';
import { Lock, Menu, X } from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'motion/react';
import { ButtonSheen, RACE_EASE } from './MotionPrimitives';

interface TopBarProps {
  onBookClick: () => void;
  onAdminClick: () => void;
  introActive?: boolean;
}

const NAV_LINKS = [
  { href: '#milestones', label: 'Milestones' },
  { href: '#team', label: 'About' },
  { href: '#records', label: 'Records' },
  { href: '#programs', label: 'Programs' },
  { href: '#fleet', label: 'Fleet' },
  { href: '#revd', label: "REV'D" },
];

export function TopBar({ onBookClick, onAdminClick, introActive = false }: TopBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 34,
    restDelta: 0.001,
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    setScrolled(latest > 0.015);
  });

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-50 border-b transition-colors duration-300 ${
        scrolled
          ? 'border-white/15 bg-[#050507]/95 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.9)]'
          : 'border-white/10 bg-[#050507]/85 backdrop-blur-md'
      }`}
    >
      {/* Scroll progress bar */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: prefersReduced ? 0 : smoothProgress }}
        className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] origin-left bg-gradient-racing-bar"
      />

      <div className="mx-auto flex h-[68px] max-w-[1320px] items-center justify-between gap-8 px-6">
        {/* Zone 1: Original Logo + Gradient Brand Wordmark */}
        <motion.a
          href="#top"
          whileHover={prefersReduced ? undefined : { x: 2 }}
          transition={{ duration: 0.18, ease: RACE_EASE }}
          className="group flex shrink-0 items-center gap-3 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D91E2A]"
          aria-label="Trimoorty Racing Team Home"
        >
          <motion.span
            id="topbar-logo-target"
            whileHover={prefersReduced ? undefined : { rotate: -8, scale: 1.06 }}
            transition={{ type: 'spring', stiffness: 360, damping: 20 }}
            className={`flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/25 bg-white p-1 transition-all duration-150 group-hover:border-[#D91E2A] ${
              introActive ? 'opacity-0' : 'opacity-100'
            }`}
          >
            <img
              src="/logo.png"
              alt="Trimoorty Racing Team"
              className="h-full w-full object-contain"
              referrerPolicy="no-referrer"
            />
          </motion.span>
          <span className="inline-block pr-1 font-display text-2xl font-extrabold tracking-wider text-gradient-racing uppercase">
            Trimoorty Racing
          </span>
        </motion.a>

        {/* Zone 2: Clean Single-Line Smooth-Scroll Links */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative shrink-0 whitespace-nowrap py-1 text-sm font-semibold text-zinc-400 transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D91E2A]"
            >
              {link.label}
              <span className="absolute right-0 bottom-0 left-0 h-[2px] origin-left scale-x-0 bg-gradient-racing-bar transition-transform duration-200 ease-out group-hover:scale-x-100" />
            </a>
          ))}
        </nav>

        {/* Zone 3: Admin + Primary Action */}
        <div className="flex shrink-0 items-center gap-3">
          <motion.button
            type="button"
            onClick={onAdminClick}
            whileHover={prefersReduced ? undefined : { y: -1 }}
            whileTap={prefersReduced ? undefined : { scale: 0.97 }}
            transition={{ duration: 0.16, ease: RACE_EASE }}
            className="group relative hidden shrink-0 cursor-pointer items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-sm border border-white/15 bg-white/[0.03] px-3.5 py-2.5 font-mono text-xs font-semibold text-zinc-300 uppercase transition-colors duration-150 hover:border-white/35 hover:text-white md:inline-flex"
          >
            <Lock className="h-3.5 w-3.5 text-zinc-400 transition-colors group-hover:text-white" />
            <span>Admin</span>
          </motion.button>

          <motion.button
            type="button"
            onClick={onBookClick}
            whileHover={prefersReduced ? undefined : { y: -1 }}
            whileTap={prefersReduced ? undefined : { scale: 0.97 }}
            transition={{ duration: 0.16, ease: RACE_EASE }}
            className="group relative hidden shrink-0 cursor-pointer overflow-hidden whitespace-nowrap rounded-sm bg-gradient-racing px-5 py-2.5 font-display text-sm font-bold tracking-wider text-white uppercase transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D91E2A] md:inline-flex"
          >
            <ButtonSheen />
            <span className="relative z-10">Book Track Seat</span>
          </motion.button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-white/20 text-zinc-200 transition-colors hover:border-[#D91E2A] md:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: RACE_EASE }}
            className="border-t border-white/10 bg-[#08080B] px-6 py-5 md:hidden"
          >
            <nav className="flex flex-col gap-4" aria-label="Mobile Navigation">
              {NAV_LINKS.map((link, idx) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, delay: idx * 0.04, ease: RACE_EASE }}
                  onClick={() => setMobileOpen(false)}
                  className="py-1 text-base font-semibold text-zinc-300 transition-colors hover:text-white"
                >
                  {link.label}
                </motion.a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onAdminClick();
                }}
                className="mt-2 w-full cursor-pointer rounded-sm border border-white/20 bg-white/5 px-5 py-3 font-mono text-xs font-bold text-zinc-200 uppercase"
              >
                Admin Dashboard
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onBookClick();
                }}
                className="mt-1 w-full cursor-pointer rounded-sm bg-gradient-racing px-5 py-3 font-display text-base font-bold tracking-wider text-white uppercase"
              >
                Book Track Seat
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
