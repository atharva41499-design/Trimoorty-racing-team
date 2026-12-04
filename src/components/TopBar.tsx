import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface TopBarProps {
  onBookClick: () => void;
}

const NAV_LINKS = [
  { href: '#fleet', label: 'Fleet' },
  { href: '#programs', label: 'Programs' },
  { href: '#pedigree', label: 'Results' },
  { href: '#team', label: 'Team' },
];

export function TopBar({ onBookClick }: TopBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-zinc-200 bg-[#F7F6F2]/92 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-[1320px] items-center justify-between gap-8 px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="flex shrink-0 items-center gap-3 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D91E2A]"
          aria-label="Trimoorty Racing Team Home"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-zinc-300 bg-white p-1">
            <img
              src="/logo.png"
              alt="Trimoorty Racing Team"
              className="h-full w-full object-contain"
              referrerPolicy="no-referrer"
            />
          </span>
          <span className="font-display text-xl font-extrabold tracking-wider text-[#111113] uppercase">
            Trimoorty Racing
          </span>
        </a>

        {/* Zone 2: 4 Concise Single-Line Nav Links */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary Navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative shrink-0 whitespace-nowrap py-1 text-sm font-semibold text-zinc-600 transition-colors duration-150 hover:text-[#111113] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D91E2A]"
            >
              {link.label}
              <span className="absolute bottom-0 left-0 h-[2px] w-0 bg-[#D91E2A] transition-all duration-200 group-hover:w-full" />
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onBookClick}
            className="hidden shrink-0 cursor-pointer whitespace-nowrap rounded-sm bg-[#111113] px-5 py-2.5 font-display text-sm font-bold tracking-wider text-white uppercase transition-colors duration-150 hover:bg-[#D91E2A] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D91E2A] md:inline-flex"
          >
            Book Track Seat
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-zinc-300 text-zinc-800 transition-colors hover:border-zinc-500 md:hidden"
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
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="border-t border-zinc-200 bg-[#F7F6F2] px-6 py-5 md:hidden"
          >
            <nav className="flex flex-col gap-4" aria-label="Mobile Navigation">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-1 text-base font-semibold text-zinc-700 transition-colors hover:text-[#111113]"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onBookClick();
                }}
                className="mt-2 w-full cursor-pointer rounded-sm bg-[#D91E2A] px-5 py-3 font-display text-base font-bold tracking-wider text-white uppercase"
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
