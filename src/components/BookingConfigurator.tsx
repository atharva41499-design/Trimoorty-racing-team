import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, MessageSquare, Phone } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ButtonSheen,
  MaskedReveal,
  RACE_EASE,
  ScrollDepthStage,
} from './MotionPrimitives';

interface BookingConfiguratorProps {
  preselectedMachine: string;
  fleetOptions?: string[];
}

const DEFAULT_MACHINE_OPTIONS = [
  'INAC 3 Spec Maruti Esteem',
  'INAC 3 Spec Zen',
  'Stage 2 Skoda Laura VRS',
  'Formula LGBF1300',
];

const EXTRA_SERVICE_OPTIONS = [
  'Performance Tuning & Build',
  'Sponsorship / Partnership',
];

const SUPPORT_TIERS = [
  {
    id: 'arrive-drive',
    title: 'Arrive & Drive Seat',
    detail: 'Track-ready race vehicle + full pit management',
  },
  {
    id: 'testing-coaching',
    title: 'Arrive & Drive + Coaching',
    detail: 'Pre-event testing + driver coaching (Theory & Practical)',
  },
  {
    id: 'custom-tuning',
    title: 'Performance Tuning & Build',
    detail: 'Bespoke engine & Stage 2 calibration from championship tuners',
  },
];

const TARGET_EVENTS = [
  'Precision Play (Pune)',
  'INRC / FMSCI Sprint',
  'Kari Motor Speedway (LGB1300)',
  'The Valley Run',
  'Dirt Drag (Aamby Valley)',
  'Private Track Testing',
];

export function BookingConfigurator({
  preselectedMachine,
  fleetOptions,
}: BookingConfiguratorProps) {
  const MACHINE_OPTIONS = Array.from(
    new Set([
      ...(fleetOptions && fleetOptions.length > 0 ? fleetOptions : DEFAULT_MACHINE_OPTIONS),
      ...EXTRA_SERVICE_OPTIONS,
    ])
  );
  const [machine, setMachine] = useState(preselectedMachine || MACHINE_OPTIONS[0]);
  const [tier, setTier] = useState(SUPPORT_TIERS[1].id);
  const [eventTarget, setEventTarget] = useState(TARGET_EVENTS[0]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [errorNonce, setErrorNonce] = useState(0);
  const [submittedSummary, setSubmittedSummary] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'error' | null>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (preselectedMachine) {
      setMachine(preselectedMachine);
    }
  }, [preselectedMachine]);

  const activeTierObj = SUPPORT_TIERS.find((t) => t.id === tier) ?? SUPPORT_TIERS[0];

  const buildMessage = () => {
    return [
      'Hi Trimoorty Racing Team!',
      '',
      `Name: ${name.trim() || 'Prospective Driver'}`,
      `Phone: ${phone.trim() || 'Not provided'}`,
      `Interested In: ${machine}`,
      `Program: ${activeTierObj.title}`,
      `Event / Venue: ${eventTarget}`,
      `Details: ${notes.trim() || 'Requesting availability and booking details.'}`,
    ].join('\n');
  };

  const whatsappHref = `https://wa.me/917745882845?text=${encodeURIComponent(buildMessage())}`;
  const mailtoHref = `mailto:trimoortyracingteam@gmail.com?subject=${encodeURIComponent(
    `Website Inquiry: ${machine} — ${eventTarget}`
  )}&body=${encodeURIComponent(buildMessage())}`;

  const trackContactClick = (channel: 'whatsapp' | 'email') => {
    fetch('/api/analytics/contact-click', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ channel }),
      keepalive: true,
    }).catch(() => {
      // Non-blocking analytics ping
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanedName = name.trim();
    const cleanedPhone = phone.trim();
    if (cleanedName.length < 2) {
      setErrorMsg('Please enter your full name.');
      setErrorNonce((n) => n + 1);
      return;
    }
    if (cleanedPhone.replace(/\D/g, '').length < 8) {
      setErrorMsg('Please enter a valid phone or WhatsApp number.');
      setErrorNonce((n) => n + 1);
      return;
    }
    setErrorMsg('');
    setSubmittedSummary(buildMessage());
    setSubmitting(true);
    setSaveStatus(null);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanedName,
          phone: cleanedPhone,
          machine,
          program: activeTierObj.title,
          eventTarget,
          notes: notes.trim(),
          channel: 'form',
        }),
      });
      setSaveStatus(res.ok ? 'saved' : 'error');
    } catch {
      setSaveStatus('error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="relative bg-[#050507]/92 py-24">
      <div className="mx-auto max-w-[1320px] px-6">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: RACE_EASE }}
          className="max-w-2xl"
        >
          <p className="font-mono text-xs font-semibold tracking-[0.18em] text-gradient-racing uppercase">
            Direct Inquiries
          </p>
          <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-white uppercase sm:text-5xl">
            <MaskedReveal>Book Your Seat Or Build</MaskedReveal>
          </h2>
          <p className="mt-3 text-base text-zinc-400">
            Reach out directly by call, WhatsApp, or email to reserve a race car or schedule a
            tuning consultation.
          </p>
        </motion.div>

        <ScrollDepthStage className="mt-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left: Program & Event Selector + Direct Contact */}
            <div className="flex flex-col justify-between space-y-6 lg:col-span-6">
              <div className="border-top-gradient-racing border border-white/10 bg-[#0A0A0E] p-6 sm:p-7">
                <div className="border-b border-white/10 pb-3 font-mono text-xs text-zinc-400 uppercase">
                  Support Tier
                </div>
                <div className="mt-4 space-y-2.5">
                  {SUPPORT_TIERS.map((item) => {
                    const active = tier === item.id;
                    return (
                      <motion.button
                        key={item.id}
                        type="button"
                        whileTap={prefersReduced ? undefined : { scale: 0.99 }}
                        onClick={() => setTier(item.id)}
                        className={`relative w-full cursor-pointer border p-4 text-left transition-colors ${
                          active
                            ? 'border-[#E11D48] bg-black'
                            : 'border-white/10 bg-black/50 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-xl font-bold text-white uppercase">
                            {item.title}
                          </span>
                          <span
                            className={`font-mono text-xs transition-colors ${
                              active ? 'font-semibold text-gradient-racing' : 'text-zinc-500'
                            }`}
                          >
                            {active ? 'Selected' : 'Select'}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-zinc-400">{item.detail}</p>
                      </motion.button>
                    );
                  })}
                </div>

                <div className="mt-6 border-t border-white/10 pt-5">
                  <div className="font-mono text-xs text-zinc-400 uppercase">
                    Event / Venue
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {TARGET_EVENTS.map((ev) => {
                      const selected = eventTarget === ev;
                      return (
                        <motion.button
                          key={ev}
                          type="button"
                          whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                          onClick={() => setEventTarget(ev)}
                          className={`relative shrink-0 cursor-pointer whitespace-nowrap border px-3 py-1.5 text-xs font-medium transition-colors ${
                            selected
                              ? 'border-[#E11D48] text-white'
                              : 'border-white/15 bg-black/70 text-zinc-300 hover:border-white/35'
                          }`}
                        >
                          {selected && (
                            <motion.span
                              layoutId="bookingEventBg"
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className="absolute inset-0 bg-gradient-racing"
                            />
                          )}
                          <span className="relative z-10">{ev}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="border-top-gradient-racing border border-white/10 bg-[#0B0B10] p-6">
                <div className="mb-5 flex items-center justify-between gap-4 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-16 shrink-0 items-center justify-center overflow-hidden border border-white/20 bg-white p-1">
                      <img
                        src="/logo.png"
                        alt="Trimoorty Racing Team"
                        className="h-full w-full object-contain"
                        referrerPolicy="no-referrer"
                      />
                    </span>
                    <span className="font-display text-lg font-extrabold tracking-wider text-gradient-racing uppercase">
                      Trimoorty Racing
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-zinc-400">
                    Pune · Direct Desk
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <div className="flex items-center gap-2 font-mono text-xs font-medium text-[#E11D48] uppercase">
                      <Phone className="h-3.5 w-3.5" /> Call / WhatsApp
                    </div>
                    <div className="mt-2 space-y-1 font-mono text-sm font-semibold text-white tabular-nums">
                      <a
                        href="tel:+917745882845"
                        className="block transition-colors hover:text-[#F43F5E]"
                      >
                        +91 77458 82845
                      </a>
                      <a
                        href="tel:+917498811455"
                        className="block transition-colors hover:text-[#F43F5E]"
                      >
                        +91 74988 11455
                      </a>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 font-mono text-xs font-medium text-[#E11D48] uppercase">
                      <Mail className="h-3.5 w-3.5" /> Email &amp; Social
                    </div>
                    <div className="mt-2 space-y-1 text-sm text-zinc-200">
                      <a
                        href="mailto:trimoortyracingteam@gmail.com"
                        onClick={() => trackContactClick('email')}
                        className="block truncate font-semibold transition-colors hover:text-[#F43F5E]"
                      >
                        trimoortyracingteam@gmail.com
                      </a>
                      <a
                        href="https://www.instagram.com/trimoortyracingteam/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block text-xs font-medium text-zinc-400 underline decoration-[#E11D48] underline-offset-4 hover:text-white"
                      >
                        @trimoortyracingteam
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Full Validated Booking Form */}
            <div className="border border-white/10 bg-[#0B0B10] p-6 sm:p-8 lg:col-span-6">
              <div className="border-b border-white/10 pb-4">
                <div className="font-mono text-xs text-zinc-400 uppercase">
                  Driver Details
                </div>
                <p className="mt-1 text-sm text-zinc-300">
                  Selected: <strong className="text-white">{machine}</strong> ·{' '}
                  <span className="text-zinc-400">{eventTarget}</span>
                </p>
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
                <div>
                  <label
                    htmlFor="booking-machine"
                    className="block text-xs font-semibold text-zinc-200"
                  >
                    Select Machine / Service
                  </label>
                  <select
                    id="booking-machine"
                    value={machine}
                    onChange={(e) => setMachine(e.target.value)}
                    className="mt-1.5 w-full border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white transition-colors focus:border-[#E11D48] focus:outline-none"
                  >
                    {MACHINE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt} className="bg-[#0B0B10] text-white">
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="driver-name"
                      className="block text-xs font-semibold text-zinc-200"
                    >
                      Your Name
                    </label>
                    <input
                      id="driver-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className="mt-1.5 w-full border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 transition-colors focus:border-[#E11D48] focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="driver-phone"
                      className="block text-xs font-semibold text-zinc-200"
                    >
                      Phone / WhatsApp Number
                    </label>
                    <input
                      id="driver-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 ..."
                      className="mt-1.5 w-full border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 transition-colors focus:border-[#E11D48] focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="driver-notes"
                    className="block text-xs font-semibold text-zinc-200"
                  >
                    Event / Driving Details
                  </label>
                  <textarea
                    id="driver-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Event date (e.g., Precision Play), experience level, or tuning goals..."
                    className="mt-1.5 w-full border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 transition-colors focus:border-[#E11D48] focus:outline-none"
                  />
                </div>

                <AnimatePresence mode="wait">
                  {errorMsg && (
                    <motion.p
                      key={`err-${errorNonce}`}
                      role="alert"
                      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -6 }}
                      animate={
                        prefersReduced
                          ? { opacity: 1 }
                          : { opacity: 1, x: [0, -6, 6, -4, 4, 0] }
                      }
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.35 }}
                      className="border border-[#E11D48]/60 bg-[#E11D48]/15 px-3.5 py-2 text-xs text-red-200"
                    >
                      {errorMsg}
                    </motion.p>
                  )}
                </AnimatePresence>

                <div className="flex flex-col gap-3 pt-1 sm:flex-row">
                  <motion.button
                    type="submit"
                    disabled={submitting}
                    whileHover={prefersReduced ? undefined : { y: -1 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                    className="group relative flex-1 cursor-pointer overflow-hidden whitespace-nowrap rounded-sm bg-gradient-racing px-5 py-3 font-display text-base font-bold tracking-wider text-white uppercase transition-opacity disabled:opacity-60"
                  >
                    <ButtonSheen />
                    <span className="relative z-10">
                      {submitting ? 'Sending...' : 'Prepare Inquiry'}
                    </span>
                  </motion.button>

                  <motion.a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackContactClick('whatsapp')}
                    whileHover={prefersReduced ? undefined : { y: -1 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.98 }}
                    className="inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-sm border border-white/25 bg-black px-5 py-3 font-display text-base font-bold tracking-wider text-white uppercase transition-colors hover:border-[#E11D48] hover:bg-gradient-racing"
                  >
                    <MessageSquare className="h-4 w-4 text-[#E11D48]" />
                    Send on WhatsApp
                  </motion.a>
                </div>
              </form>

              <AnimatePresence>
                {submittedSummary && (
                  <motion.div
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.35, ease: RACE_EASE }}
                    className="mt-6 border border-emerald-500/40 bg-emerald-950/50 p-5"
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      <span>
                        {saveStatus === 'saved'
                          ? 'Saved to Team Inbox — Ready to Send'
                          : saveStatus === 'error'
                            ? 'Prepared — Send via WhatsApp or Email Below'
                            : 'Inquiry Prepared — Ready to Send'}
                      </span>
                    </div>
                    <pre className="mt-3 overflow-x-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-zinc-300">
                      {submittedSummary}
                    </pre>
                    <div className="mt-4 flex flex-wrap gap-3">
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackContactClick('whatsapp')}
                        className="inline-flex items-center gap-2 rounded-sm bg-gradient-racing px-4 py-2 font-display text-sm font-bold tracking-wider text-white uppercase transition-opacity"
                      >
                        Send via WhatsApp
                      </a>
                      <a
                        href={mailtoHref}
                        onClick={() => trackContactClick('email')}
                        className="inline-flex items-center gap-2 rounded-sm border border-white/25 bg-black px-4 py-2 font-display text-sm font-bold tracking-wider text-white uppercase transition-colors hover:border-white/50"
                      >
                        Send via Email
                      </a>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </ScrollDepthStage>
      </div>
    </section>
  );
}
