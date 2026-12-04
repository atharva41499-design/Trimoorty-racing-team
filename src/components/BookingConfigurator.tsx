import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, MessageSquare, Phone } from 'lucide-react';
import { motion } from 'motion/react';

interface BookingConfiguratorProps {
  preselectedMachine: string;
}

const MACHINE_OPTIONS = [
  'INAC 3 Spec Maruti Esteem',
  'INAC 3 Spec Zen',
  'Stage 2 Skoda Laura VRS',
  'Formula LGBF1300',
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
  'Private Track Testing',
];

export function BookingConfigurator({ preselectedMachine }: BookingConfiguratorProps) {
  const [machine, setMachine] = useState(preselectedMachine || MACHINE_OPTIONS[0]);
  const [tier, setTier] = useState(SUPPORT_TIERS[1].id);
  const [eventTarget, setEventTarget] = useState(TARGET_EVENTS[0]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedSummary, setSubmittedSummary] = useState<string | null>(null);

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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanedName = name.trim();
    const cleanedPhone = phone.trim();
    if (cleanedName.length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (cleanedPhone.replace(/\D/g, '').length < 8) {
      setErrorMsg('Please enter a valid phone or WhatsApp number.');
      return;
    }
    setErrorMsg('');
    setSubmittedSummary(buildMessage());
  };

  return (
    <section id="contact" className="bg-white py-24">
      <div className="mx-auto max-w-[1320px] px-6">
        <div className="max-w-2xl">
          <p className="font-mono text-xs tracking-[0.18em] text-[#D91E2A] uppercase">
            05. Limited Seats · Register Today
          </p>
          <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-[#111113] uppercase sm:text-5xl">
            Book Your Seat Or Build
          </h2>
          <p className="mt-3 text-base text-zinc-600">
            Reach out directly by call, WhatsApp, or email to reserve a race car or schedule a
            tuning consultation.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Program & Event Selector + Direct Contact */}
          <div className="flex flex-col justify-between space-y-6 lg:col-span-6">
            <div className="border border-zinc-200 bg-[#F7F6F2] p-6 sm:p-7">
              <div className="border-b border-zinc-200 pb-3 font-mono text-xs text-zinc-500 uppercase">
                Step 1 · Select Support Tier
              </div>
              <div className="mt-4 space-y-2.5">
                {SUPPORT_TIERS.map((item) => {
                  const active = tier === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTier(item.id)}
                      className={`w-full cursor-pointer border p-4 text-left transition-colors ${
                        active
                          ? 'border-[#111113] bg-white'
                          : 'border-zinc-200 bg-white/60 hover:border-zinc-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-xl font-bold text-[#111113] uppercase">
                          {item.title}
                        </span>
                        <span
                          className={`font-mono text-xs ${
                            active ? 'font-semibold text-[#D91E2A]' : 'text-zinc-400'
                          }`}
                        >
                          {active ? 'Selected' : 'Select'}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-zinc-600">{item.detail}</p>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 border-t border-zinc-200 pt-5">
                <div className="font-mono text-xs text-zinc-500 uppercase">
                  Step 2 · Target Event / Venue
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {TARGET_EVENTS.map((ev) => (
                    <button
                      key={ev}
                      type="button"
                      onClick={() => setEventTarget(ev)}
                      className={`cursor-pointer border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        eventTarget === ev
                          ? 'border-[#111113] bg-[#111113] text-white'
                          : 'border-zinc-300 bg-white text-zinc-700 hover:border-zinc-500'
                      }`}
                    >
                      {ev}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 border border-zinc-200 bg-[#F7F6F2] p-6 sm:grid-cols-2">
              <div>
                <div className="flex items-center gap-2 font-mono text-xs font-medium text-[#D91E2A] uppercase">
                  <Phone className="h-3.5 w-3.5" /> Call / WhatsApp
                </div>
                <div className="mt-2 space-y-1 font-mono text-sm font-semibold text-[#111113] tabular-nums">
                  <a href="tel:+917745882845" className="block hover:text-[#D91E2A]">
                    +91 77458 82845
                  </a>
                  <a href="tel:+917498811455" className="block hover:text-[#D91E2A]">
                    +91 74988 11455
                  </a>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 font-mono text-xs font-medium text-[#D91E2A] uppercase">
                  <Mail className="h-3.5 w-3.5" /> Email &amp; Social
                </div>
                <div className="mt-2 space-y-1 text-sm text-zinc-800">
                  <a
                    href="mailto:trimoortyracingteam@gmail.com"
                    className="block truncate font-semibold hover:text-[#D91E2A]"
                  >
                    trimoortyracingteam@gmail.com
                  </a>
                  <a
                    href="https://www.instagram.com/trimoortyracingteam/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-xs font-medium text-zinc-600 underline decoration-[#D91E2A] underline-offset-4 hover:text-[#111113]"
                  >
                    @trimoortyracingteam
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Validated Booking Dispatch Form */}
          <div className="border border-zinc-200 bg-[#F7F6F2] p-6 sm:p-8 lg:col-span-6">
            <div className="border-b border-zinc-200 pb-4">
              <div className="font-mono text-xs text-zinc-500 uppercase">
                Step 3 · Driver &amp; Dispatch Details
              </div>
              <p className="mt-1 text-sm text-zinc-700">
                Selected: <strong className="text-[#111113]">{machine}</strong> ·{' '}
                <span className="text-zinc-500">{eventTarget}</span>
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
              <div>
                <label htmlFor="booking-machine" className="block text-xs font-semibold text-zinc-800">
                  Select Machine / Service
                </label>
                <select
                  id="booking-machine"
                  value={machine}
                  onChange={(e) => setMachine(e.target.value)}
                  className="mt-1.5 w-full border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-[#111113] focus:border-[#D91E2A] focus:outline-none"
                >
                  {MACHINE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="driver-name" className="block text-xs font-semibold text-zinc-800">
                    Your Name
                  </label>
                  <input
                    id="driver-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="mt-1.5 w-full border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-[#111113] placeholder:text-zinc-400 focus:border-[#D91E2A] focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="driver-phone" className="block text-xs font-semibold text-zinc-800">
                    Phone / WhatsApp Number
                  </label>
                  <input
                    id="driver-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 ..."
                    className="mt-1.5 w-full border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-[#111113] placeholder:text-zinc-400 focus:border-[#D91E2A] focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="driver-notes" className="block text-xs font-semibold text-zinc-800">
                  Event / Driving Details
                </label>
                <textarea
                  id="driver-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Event date (e.g., Precision Play), experience level, or tuning goals..."
                  className="mt-1.5 w-full border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-[#111113] placeholder:text-zinc-400 focus:border-[#D91E2A] focus:outline-none"
                />
              </div>

              {errorMsg && (
                <p
                  role="alert"
                  className="border border-[#D91E2A]/40 bg-red-50 px-3.5 py-2 text-xs text-red-800"
                >
                  {errorMsg}
                </p>
              )}

              <div className="flex flex-col gap-3 pt-1 sm:flex-row">
                <button
                  type="submit"
                  className="flex-1 cursor-pointer rounded-sm bg-[#D91E2A] px-5 py-3 font-display text-base font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#B81621]"
                >
                  Prepare Inquiry
                </button>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-sm border border-[#111113] bg-white px-5 py-3 font-display text-base font-bold tracking-wider text-[#111113] uppercase transition-colors hover:bg-[#111113] hover:text-white"
                >
                  <MessageSquare className="h-4 w-4 text-[#D91E2A]" />
                  Send on WhatsApp
                </a>
              </div>
            </form>

            {submittedSummary && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 border border-emerald-600/30 bg-emerald-50 p-5"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
                  <span>Inquiry Prepared — Ready to Send</span>
                </div>
                <pre className="mt-3 overflow-x-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-zinc-700">
                  {submittedSummary}
                </pre>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-sm bg-[#D91E2A] px-4 py-2 font-display text-sm font-bold tracking-wider text-white uppercase hover:bg-[#B81621]"
                  >
                    Send via WhatsApp
                  </a>
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center gap-2 rounded-sm border border-zinc-300 bg-white px-4 py-2 font-display text-sm font-bold tracking-wider text-[#111113] uppercase hover:border-zinc-500"
                  >
                    Send via Email
                  </a>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
