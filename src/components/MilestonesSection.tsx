import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Expand,
  MapPin,
  Trophy,
  X,
} from 'lucide-react';
import type { SeasonMilestoneEntry } from '../data/siteContent';
import { MaskedReveal, RACE_EASE, renderBoldDrivers } from './MotionPrimitives';

interface MilestonesSectionProps {
  milestones: SeasonMilestoneEntry[];
}

interface LightboxState {
  milestone: SeasonMilestoneEntry;
  photoIndex: number;
}

export function MilestonesSection({ milestones }: MilestonesSectionProps) {
  const prefersReduced = useReducedMotion();
  const [photoIndexes, setPhotoIndexes] = useState<Record<string, number>>({});
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  useEffect(() => {
    if (!lightbox) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightbox(null);
      } else if (e.key === 'ArrowRight' && lightbox.milestone.photos.length > 1) {
        setLightbox((prev) =>
          prev
            ? {
                ...prev,
                photoIndex: (prev.photoIndex + 1) % prev.milestone.photos.length,
              }
            : null
        );
      } else if (e.key === 'ArrowLeft' && lightbox.milestone.photos.length > 1) {
        setLightbox((prev) =>
          prev
            ? {
                ...prev,
                photoIndex:
                  (prev.photoIndex - 1 + prev.milestone.photos.length) %
                  prev.milestone.photos.length,
              }
            : null
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightbox]);

  const setMilestonePhoto = (id: string, nextIndex: number) => {
    setPhotoIndexes((prev) => ({ ...prev, [id]: nextIndex }));
  };

  const featured = milestones[0];
  const rest = milestones.slice(1);

  return (
    <section
      id="milestones"
      className="relative overflow-hidden border-b border-white/10 bg-[#050507]/85 pt-[104px] pb-24 sm:pt-[118px]"
    >
      <div id="top" className="sr-only" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-[1320px] px-6">
        {/* Opening Hero Header: Lead with Celebrations & Milestones */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: RACE_EASE }}
          className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end"
        >
          <div>
            <p className="font-mono text-xs font-semibold tracking-[0.18em] text-gradient-racing uppercase">
              Pune, Maharashtra · FMSCI Motorsport · Season Highlights
            </p>
            <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-white uppercase italic sm:text-5xl lg:text-6xl">
              <MaskedReveal>Recent Milestones &amp; Race Gallery</MaskedReveal>
            </h1>
            <p className="mt-3 max-w-2xl text-base text-zinc-300">
              Official celebrations, podium finishes, and track photography featuring{' '}
              <strong className="font-bold text-white">Vineet Mane</strong> &amp;{' '}
              <strong className="font-bold text-white">Aditya Mahale</strong> across national
              circuit rounds and Maharashtra motorsport events.
            </p>
          </div>
          <span className="shrink-0 font-mono text-xs text-zinc-400 uppercase tabular-nums">
            {String(milestones.length).padStart(2, '0')} Season Milestones
          </span>
        </motion.div>

        {/* Featured Lead Milestone (Big Full-Width Landscape Showcase) */}
        {featured && (
          <MilestoneCard
            milestone={featured}
            featured
            activePhotoIdx={
              (photoIndexes[featured.id] ?? 0) % Math.max(featured.photos.length, 1)
            }
            onSelectPhoto={(idx) => setMilestonePhoto(featured.id, idx)}
            onOpenLightbox={(idx) => setLightbox({ milestone: featured, photoIndex: idx })}
            prefersReduced={Boolean(prefersReduced)}
            index={0}
          />
        )}

        {/* Supporting Milestones Grid (All visible immediately without clicking tabs) */}
        {rest.length > 0 && (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
            {rest.map((item, idx) => (
              <MilestoneCard
                key={item.id}
                milestone={item}
                featured={false}
                activePhotoIdx={(photoIndexes[item.id] ?? 0) % Math.max(item.photos.length, 1)}
                onSelectPhoto={(pIdx) => setMilestonePhoto(item.id, pIdx)}
                onOpenLightbox={(pIdx) => setLightbox({ milestone: item, photoIndex: pIdx })}
                prefersReduced={Boolean(prefersReduced)}
                index={idx + 1}
              />
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {lightbox && lightbox.milestone.photos[lightbox.photoIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-lg sm:p-8"
            onClick={() => setLightbox(null)}
            role="dialog"
            aria-modal="true"
            aria-label={lightbox.milestone.title}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.24, ease: RACE_EASE }}
              className="relative w-full max-w-5xl overflow-hidden border border-white/20 bg-[#08080D]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="h-[3px] w-full bg-gradient-racing-bar" />
              <div className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6">
                <div className="min-w-0">
                  <div className="font-mono text-[11px] font-semibold text-gradient-racing uppercase">
                    {lightbox.milestone.date} · {lightbox.milestone.venue}
                  </div>
                  <h3 className="truncate font-display text-xl font-bold tracking-wide text-white uppercase sm:text-2xl">
                    {lightbox.milestone.title}
                  </h3>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="hidden h-9 w-16 items-center justify-center overflow-hidden border border-white/20 bg-white p-1 sm:flex">
                    <img
                      src="/logo.png"
                      alt="Trimoorty Racing Team"
                      className="h-full w-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                  </span>
                  <button
                    type="button"
                    onClick={() => setLightbox(null)}
                    aria-label="Close lightbox"
                    className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-white/20 bg-white/5 text-white transition-colors hover:border-[#E11D48] hover:bg-gradient-racing"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="relative aspect-video w-full bg-black">
                <img
                  src={lightbox.milestone.photos[lightbox.photoIndex].url}
                  alt={lightbox.milestone.photos[lightbox.photoIndex].caption}
                  className="h-full w-full object-cover object-center"
                  referrerPolicy="no-referrer"
                />
                {lightbox.milestone.photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightbox((prev) =>
                          prev
                            ? {
                                ...prev,
                                photoIndex:
                                  (prev.photoIndex - 1 + prev.milestone.photos.length) %
                                  prev.milestone.photos.length,
                              }
                            : null
                        )
                      }
                      aria-label="Previous photo"
                      className="absolute top-1/2 left-4 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center border border-white/25 bg-black/75 text-white backdrop-blur-sm transition-colors hover:border-[#E11D48] hover:bg-gradient-racing"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLightbox((prev) =>
                          prev
                            ? {
                                ...prev,
                                photoIndex: (prev.photoIndex + 1) % prev.milestone.photos.length,
                              }
                            : null
                        )
                      }
                      aria-label="Next photo"
                      className="absolute top-1/2 right-4 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center border border-white/25 bg-black/75 text-white backdrop-blur-sm transition-colors hover:border-[#E11D48] hover:bg-gradient-racing"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-3.5 sm:px-6">
                <p className="font-mono text-xs text-zinc-300">
                  {renderBoldDrivers(lightbox.milestone.photos[lightbox.photoIndex].caption)}
                </p>
                {lightbox.milestone.photos.length > 1 && (
                  <span className="font-mono text-xs text-zinc-500 tabular-nums">
                    {lightbox.photoIndex + 1} / {lightbox.milestone.photos.length}
                  </span>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

interface MilestoneCardProps {
  milestone: SeasonMilestoneEntry;
  featured: boolean;
  activePhotoIdx: number;
  onSelectPhoto: (idx: number) => void;
  onOpenLightbox: (idx: number) => void;
  prefersReduced: boolean;
  index: number;
}

function MilestoneCard({
  milestone,
  featured,
  activePhotoIdx,
  onSelectPhoto,
  onOpenLightbox,
  prefersReduced,
  index,
}: MilestoneCardProps) {
  const photos = milestone.photos ?? [];
  const activePhoto = photos[activePhotoIdx];
  const hasMultiple = photos.length > 1;

  const stepPhoto = (delta: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!photos.length) return;
    onSelectPhoto((activePhotoIdx + delta + photos.length) % photos.length);
  };

  return (
    <motion.article
      initial={prefersReduced ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.2), ease: RACE_EASE }}
      className={`border-top-gradient-racing group relative overflow-hidden border border-white/12 bg-[#09090D] transition-colors duration-200 hover:border-[#D91E2A]/60 ${
        featured ? 'mt-10 grid grid-cols-1 lg:grid-cols-12' : 'flex flex-col'
      }`}
    >
      {/* Landscape 16:9 Photo Frame */}
      <div
        className={`relative flex flex-col justify-between bg-black ${
          featured ? 'lg:col-span-7' : ''
        }`}
      >
        <div
          className="relative aspect-video w-full cursor-pointer overflow-hidden bg-zinc-950"
          onClick={() => activePhoto && onOpenLightbox(activePhotoIdx)}
        >
          {activePhoto ? (
            <AnimatePresence mode="wait" initial={false}>
              <motion.img
                key={activePhoto.url}
                src={activePhoto.url}
                alt={activePhoto.caption}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0.3, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0.25 }}
                transition={{ duration: 0.32, ease: RACE_EASE }}
                className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                referrerPolicy="no-referrer"
              />
            </AnimatePresence>
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-900 via-[#1a0b10] to-black font-mono text-xs text-zinc-500 uppercase">
              No Photo Uploaded
            </div>
          )}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
          />

          <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
            <span className="border border-white/15 bg-black/75 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-zinc-100 uppercase backdrop-blur-md">
              {milestone.category}
            </span>
          </div>

          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={(e) => stepPhoto(-1, e)}
                aria-label="Previous photo"
                className="absolute top-1/2 left-3 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center border border-white/25 bg-black/70 text-white backdrop-blur-md transition-colors hover:border-[#E11D48] hover:bg-gradient-racing"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={(e) => stepPhoto(1, e)}
                aria-label="Next photo"
                className="absolute top-1/2 right-3 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center border border-white/25 bg-black/70 text-white backdrop-blur-md transition-colors hover:border-[#E11D48] hover:bg-gradient-racing"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}

          <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between gap-2">
            <p className="truncate font-mono text-[11px] text-zinc-200 drop-shadow">
              {activePhoto ? activePhoto.caption : milestone.venue}
            </p>
            {activePhoto && (
              <span className="inline-flex shrink-0 items-center gap-1 border border-white/20 bg-black/75 px-2 py-1 font-mono text-[10px] font-semibold text-white uppercase backdrop-blur-md">
                <Expand className="h-3 w-3 text-zinc-300" />
                {hasMultiple ? `${activePhotoIdx + 1}/${photos.length}` : 'View'}
              </span>
            )}
          </div>
        </div>

        {/* Thumbnail Strip */}
        {hasMultiple && (
          <div className="grid grid-flow-col auto-cols-fr gap-1.5 border-t border-white/10 bg-[#07070B] p-2">
            {photos.map((photo, pIdx) => {
              const selected = pIdx === activePhotoIdx;
              return (
                <button
                  key={`${milestone.id}-thumb-${pIdx}`}
                  type="button"
                  onClick={() => onSelectPhoto(pIdx)}
                  aria-label={`View photo ${pIdx + 1}`}
                  className={`relative aspect-video w-full cursor-pointer overflow-hidden border transition-all ${
                    selected
                      ? 'border-[#E11D48] opacity-100'
                      : 'border-white/10 opacity-55 hover:opacity-90'
                  }`}
                >
                  <img
                    src={photo.url}
                    alt=""
                    aria-hidden="true"
                    className="h-full w-full object-cover object-center"
                    referrerPolicy="no-referrer"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Content Panel */}
      <div
        className={`flex flex-1 flex-col justify-between p-6 sm:p-7 ${
          featured ? 'border-t border-white/10 lg:col-span-5 lg:border-t-0 lg:border-l lg:p-8' : ''
        }`}
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-zinc-400">
            <span className="inline-flex items-center gap-1.5 text-zinc-300">
              <Calendar className="h-3.5 w-3.5 text-zinc-500" />
              {milestone.date}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-gradient-racing">
              <Trophy className="h-3.5 w-3.5 text-[#E11D48]" />
              {milestone.result}
            </span>
          </div>

          <h3
            className={`mt-4 font-display font-extrabold tracking-tight text-white uppercase ${
              featured ? 'text-3xl sm:text-4xl' : 'text-2xl'
            }`}
          >
            {milestone.title}
          </h3>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-zinc-400">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 text-[#E11D48]" />
              {milestone.venue}
            </span>
            <span>{renderBoldDrivers(milestone.driver)}</span>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-zinc-300">
            {renderBoldDrivers(milestone.summary)}
          </p>

          {milestone.highlights.length > 0 && (
            <ul className="mt-5 space-y-2 border-t border-white/10 pt-4">
              {milestone.highlights.slice(0, featured ? 4 : 2).map((point, pIdx) => (
                <li key={pIdx} className="flex items-start gap-2 text-xs leading-relaxed text-zinc-300">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E11D48]" />
                  <span>{renderBoldDrivers(point)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Session Telemetry Results Strip */}
        {milestone.sessionStats.length > 0 && (
          <div
            className={`mt-6 grid gap-2 border-t border-white/10 pt-5 ${
              milestone.sessionStats.length >= 4
                ? 'grid-cols-2 sm:grid-cols-4'
                : milestone.sessionStats.length === 3
                ? 'grid-cols-3'
                : 'grid-cols-2'
            }`}
          >
            {milestone.sessionStats.map((stat, sIdx) => (
              <div
                key={`${milestone.id}-stat-${sIdx}`}
                className="border border-white/10 bg-black/65 px-3 py-2.5"
              >
                <div className="font-mono text-[10px] tracking-wider text-zinc-500 uppercase">
                  {stat.label}
                </div>
                <div className="mt-0.5 font-display text-lg font-extrabold text-white italic tabular-nums">
                  {stat.value}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.article>
  );
}
