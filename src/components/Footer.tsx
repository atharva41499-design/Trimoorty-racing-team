export function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-[#F7F6F2] py-10">
      <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-6 px-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-zinc-300 bg-white p-1">
            <img
              src="/logo.png"
              alt="Trimoorty Racing Team"
              className="h-full w-full object-contain"
              referrerPolicy="no-referrer"
            />
          </span>
          <div>
            <div className="font-display text-base font-bold tracking-wider text-[#111113] uppercase">
              Trimoorty Racing Team
            </div>
            <div className="font-mono text-xs text-zinc-600">
              Fastest Driver · Best Tuner · No Mercy · Pune, Maharashtra
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 font-mono text-xs text-zinc-600">
          <a href="#fleet" className="hover:text-[#111113]">
            Fleet
          </a>
          <a href="#programs" className="hover:text-[#111113]">
            Programs
          </a>
          <a href="#pedigree" className="hover:text-[#111113]">
            Results
          </a>
          <a
            href="https://www.instagram.com/trimoortyracingteam/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#D91E2A]"
          >
            Instagram
          </a>
          <a href="tel:+917745882845" className="hover:text-[#D91E2A]">
            +91 77458 82845
          </a>
        </div>
      </div>
    </footer>
  );
}
