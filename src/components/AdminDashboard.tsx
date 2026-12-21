import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Car,
  Check,
  Edit3,
  Eye,
  EyeOff,
  Gauge,
  Info,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  Settings,
  Trash2,
  Trophy,
  Upload,
  X,
} from 'lucide-react';
import { FLEET_MACHINES, type RaceMachine } from '../data/fleetData';
import {
  cropImageFileToLandscapeDataUrl,
  STORAGE_KEYS,
  type AboutContent,
  type MilestonePhoto,
  type OrbitalDialStep,
  type SeasonMilestoneEntry,
} from '../data/siteContent';
import { RACE_EASE } from './MotionPrimitives';

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  fleetMachines: RaceMachine[];
  onUpdateFleet: (fleet: RaceMachine[]) => void;
  milestones: SeasonMilestoneEntry[];
  onUpdateMilestones: (milestones: SeasonMilestoneEntry[]) => void;
  dialSteps: OrbitalDialStep[];
  onUpdateDialSteps: (steps: OrbitalDialStep[]) => void;
  aboutContent: AboutContent;
  onUpdateAbout: (about: AboutContent) => void;
  onResetAll: () => void;
}

const INPUT_CLS =
  'w-full border border-white/15 bg-black px-3 py-2 font-mono text-xs text-white placeholder:text-zinc-600 focus:border-rose-500 focus:outline-none';

export function AdminDashboard({
  isOpen,
  onClose,
  fleetMachines,
  onUpdateFleet,
  milestones,
  onUpdateMilestones,
  dialSteps,
  onUpdateDialSteps,
  aboutContent,
  onUpdateAbout,
  onResetAll,
}: AdminDashboardProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<'fleet' | 'milestones' | 'dial' | 'about'>(
    'milestones'
  );
  const [toast, setToast] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const [editingFleet, setEditingFleet] = useState<RaceMachine | null>(null);
  const [editingMilestone, setEditingMilestone] = useState<SeasonMilestoneEntry | null>(null);
  const [editingDialStep, setEditingDialStep] = useState<OrbitalDialStep | null>(null);
  const [aboutDraft, setAboutDraft] = useState<AboutContent>(aboutContent);
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newPhotoCaption, setNewPhotoCaption] = useState('');

  useEffect(() => {
    setAboutDraft(aboutContent);
  }, [aboutContent, isOpen]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Verify any saved session token against the server when the modal opens
  useEffect(() => {
    if (!isOpen) return;
    const token = localStorage.getItem(STORAGE_KEYS.adminToken);
    if (!token) {
      setIsAuthenticated(false);
      return;
    }
    let cancelled = false;
    setCheckingSession(true);
    fetch('/api/admin/verify', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!cancelled) {
          if (res.ok) {
            setIsAuthenticated(true);
          } else {
            localStorage.removeItem(STORAGE_KEYS.adminToken);
            setIsAuthenticated(false);
          }
        }
      })
      .catch(() => {
        if (!cancelled) setIsAuthenticated(false);
      })
      .finally(() => {
        if (!cancelled) setCheckingSession(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const notify = (msg: string) => setToast(msg);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!passwordInput.trim()) {
      setAuthError('Enter the admin password.');
      return;
    }
    setAuthBusy(true);
    setAuthError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = (await res.json()) as { ok?: boolean; token?: string; error?: string };
      if (!res.ok || !data.ok || !data.token) {
        setAuthError(data.error || 'Incorrect password.');
        setPasswordInput('');
        return;
      }
      localStorage.setItem(STORAGE_KEYS.adminToken, data.token);
      setIsAuthenticated(true);
      setPasswordInput('');
      setAuthError('');
      notify('Admin session unlocked.');
    } catch {
      setAuthError('Unable to reach authentication server.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEYS.adminToken);
    setIsAuthenticated(false);
    setPasswordInput('');
    setEditingFleet(null);
    setEditingMilestone(null);
    setEditingDialStep(null);
    setConfirmReset(false);
  };

  const handleSaveFleet = () => {
    if (!editingFleet || !editingFleet.name.trim()) return;
    const exists = fleetMachines.some((f) => f.id === editingFleet.id);
    const updated = exists
      ? fleetMachines.map((f) => (f.id === editingFleet.id ? editingFleet : f))
      : [...fleetMachines, editingFleet];
    const reindexed = updated.map((m, i) => ({
      ...m,
      index: String(i + 1).padStart(2, '0'),
    }));
    onUpdateFleet(reindexed);
    setEditingFleet(null);
    notify(exists ? 'Fleet machine updated.' : 'New machine added to fleet.');
  };

  const handleDeleteFleet = (id: string) => {
    if (fleetMachines.length <= 1) {
      notify('At least one machine must remain in the fleet.');
      return;
    }
    const next = fleetMachines
      .filter((f) => f.id !== id)
      .map((m, i) => ({ ...m, index: String(i + 1).padStart(2, '0') }));
    onUpdateFleet(next);
    notify('Machine removed from fleet.');
  };

  const handleFleetImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingFleet) return;
    try {
      const dataUrl = await cropImageFileToLandscapeDataUrl(file);
      setEditingFleet({ ...editingFleet, image: dataUrl });
      notify('Photo cropped to 16:9 landscape.');
    } catch {
      notify('Could not process image file.');
    }
    e.target.value = '';
  };

  const handleSaveMilestone = () => {
    if (!editingMilestone || !editingMilestone.title.trim()) return;
    const exists = milestones.some((m) => m.id === editingMilestone.id);
    const next = exists
      ? milestones.map((m) => (m.id === editingMilestone.id ? editingMilestone : m))
      : [editingMilestone, ...milestones];
    onUpdateMilestones(next);
    setEditingMilestone(null);
    setNewPhotoUrl('');
    setNewPhotoCaption('');
    notify(exists ? 'Milestone updated.' : 'New milestone published.');
  };

  const handleDeleteMilestone = (id: string) => {
    onUpdateMilestones(milestones.filter((m) => m.id !== id));
    notify('Milestone deleted.');
  };

  const handleMilestonePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingMilestone) return;
    try {
      const dataUrl = await cropImageFileToLandscapeDataUrl(file);
      const photo: MilestonePhoto = {
        url: dataUrl,
        caption: newPhotoCaption.trim() || file.name.replace(/\.[^.]+$/, ''),
      };
      setEditingMilestone({
        ...editingMilestone,
        photos: [...editingMilestone.photos, photo],
      });
      setNewPhotoCaption('');
      notify('Photo cropped to 16:9 landscape and attached.');
    } catch {
      notify('Could not process image file.');
    }
    e.target.value = '';
  };

  const handleAddPhotoUrl = () => {
    if (!editingMilestone || !newPhotoUrl.trim()) return;
    setEditingMilestone({
      ...editingMilestone,
      photos: [
        ...editingMilestone.photos,
        { url: newPhotoUrl.trim(), caption: newPhotoCaption.trim() || editingMilestone.title },
      ],
    });
    setNewPhotoUrl('');
    setNewPhotoCaption('');
  };

  const handleSaveAbout = () => {
    onUpdateAbout(aboutDraft);
    notify('About Us section saved.');
  };

  const handleSaveDialStep = () => {
    if (!editingDialStep || !editingDialStep.title.trim()) return;
    const sanitized: OrbitalDialStep = {
      ...editingDialStep,
      metricNumber: Number.isFinite(editingDialStep.metricNumber)
        ? editingDialStep.metricNumber
        : 0,
      gaugePercent: Math.min(Math.max(Number(editingDialStep.gaugePercent) || 0, 0), 100),
    };
    const exists = dialSteps.some((d) => d.id === sanitized.id);
    const updated = exists
      ? dialSteps.map((d) => (d.id === sanitized.id ? sanitized : d))
      : [...dialSteps, sanitized];
    const reindexed = updated.map((d, i) => ({
      ...d,
      stepCode: String(i + 1).padStart(2, '0'),
    }));
    onUpdateDialSteps(reindexed);
    setEditingDialStep(null);
    notify(exists ? 'Championship highlight updated.' : 'New championship highlight added.');
  };

  const handleDeleteDialStep = (id: string) => {
    if (dialSteps.length <= 1) {
      notify('At least one championship highlight must remain.');
      return;
    }
    const reindexed = dialSteps
      .filter((d) => d.id !== id)
      .map((d, i) => ({
        ...d,
        stepCode: String(i + 1).padStart(2, '0'),
      }));
    onUpdateDialSteps(reindexed);
    notify('Championship highlight removed.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-md sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Admin Management Dashboard"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.24, ease: RACE_EASE }}
        className="relative flex h-[92vh] w-full max-w-5xl flex-col overflow-hidden border border-white/15 bg-[#0A0A10] shadow-[0_32px_90px_-20px_rgba(217,30,42,0.35)]"
      >
        <div className="h-[2px] w-full bg-gradient-racing-bar" />

        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/12 bg-black px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-rose-500/60 bg-gradient-to-br from-[#D91E2A]/25 to-amber-500/10 text-rose-400">
              <Settings className="h-4 w-4" />
            </div>
            <div>
              <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-gradient-racing uppercase">
                Trimoorty Racing Control
              </span>
              <h2 className="font-display text-xl font-extrabold text-white uppercase sm:text-2xl">
                Admin Dashboard
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex cursor-pointer items-center gap-1.5 border border-white/15 bg-white/5 px-3 py-2 font-mono text-[11px] font-semibold text-zinc-200 uppercase transition-colors hover:border-amber-400/60 hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5 text-amber-400" />
                <span className="hidden sm:inline">Lock</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin dashboard"
              className="flex h-9 w-9 cursor-pointer items-center justify-center border border-white/20 bg-white/5 text-white transition-colors hover:border-[#D91E2A] hover:bg-[#D91E2A]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Toast Notification */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="pointer-events-none absolute top-20 right-6 z-50 inline-flex items-center gap-2 border border-emerald-400/40 bg-emerald-950/95 px-4 py-2 font-mono text-xs text-emerald-200 shadow-lg"
            >
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span>{toast}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Auth Gate */}
        {checkingSession ? (
          <div className="flex flex-1 items-center justify-center font-mono text-xs text-zinc-400 uppercase">
            Verifying session...
          </div>
        ) : !isAuthenticated ? (
          <div className="flex flex-1 items-center justify-center p-6">
            <form
              onSubmit={handleLogin}
              className="w-full max-w-md border border-white/15 surface-gradient-card p-8 text-center shadow-2xl"
            >
              <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-rose-500/60 bg-gradient-to-br from-[#D91E2A]/25 to-amber-500/15 text-amber-400">
                <Lock className="h-5 w-5" />
              </div>
              <h3 className="font-display text-2xl font-extrabold text-white uppercase">
                Protected Admin Access
              </h3>
              <p className="mt-2 font-mono text-xs text-zinc-400">
                Sign in with the team password to manage milestones, fleet cars, and the About Us
                section.
              </p>

              <div className="mt-6 space-y-4">
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Admin password"
                    autoComplete="current-password"
                    className="w-full border border-white/20 bg-black py-3 pr-11 pl-4 font-mono text-sm text-white placeholder:text-zinc-600 focus:border-rose-500 focus:outline-none"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-zinc-500 hover:text-zinc-200"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                {authError && (
                  <p
                    role="alert"
                    className="border border-red-500/40 bg-red-950/50 px-3 py-2 font-mono text-xs text-red-300"
                  >
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full cursor-pointer rounded-sm bg-gradient-racing py-3 font-display text-base font-bold tracking-wider text-white uppercase transition-opacity hover:opacity-95 disabled:opacity-60"
                >
                  {authBusy ? 'Verifying...' : 'Unlock Dashboard'}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#07070B] px-5 sm:px-6">
              <div className="flex flex-wrap">
                {[
                  { id: 'milestones' as const, label: `Milestones (${milestones.length})`, icon: Trophy },
                  { id: 'fleet' as const, label: `Fleet (${fleetMachines.length})`, icon: Car },
                  { id: 'dial' as const, label: `Pedigree Stats (${dialSteps.length})`, icon: Gauge },
                  { id: 'about' as const, label: 'About Us', icon: Info },
                ].map(({ id, label, icon: Icon }) => {
                  const active = activeTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveTab(id)}
                      className={`relative flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold uppercase transition-colors sm:px-5 ${
                        active ? 'text-white' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      <Icon className={`h-3.5 w-3.5 ${active ? 'text-amber-400' : 'text-zinc-500'}`} />
                      <span>{label}</span>
                      {active && (
                        <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-gradient-racing-bar" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="py-2">
                {confirmReset ? (
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-amber-300">Reset all edits?</span>
                    <button
                      type="button"
                      onClick={() => {
                        onResetAll();
                        setConfirmReset(false);
                        notify('Default content restored.');
                      }}
                      className="cursor-pointer bg-[#D91E2A] px-2.5 py-1 font-mono text-[10px] font-bold text-white uppercase"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="cursor-pointer border border-white/20 px-2.5 py-1 font-mono text-[10px] text-zinc-300 uppercase"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[10px] text-zinc-500 uppercase transition-colors hover:text-amber-400"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Restore Defaults</span>
                  </button>
                )}
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {/* MILESTONES TAB */}
              {activeTab === 'milestones' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-xl font-bold text-white uppercase">
                        Race Milestones &amp; Photography
                      </h3>
                      <p className="font-mono text-xs text-zinc-400">
                        Uploaded photos are automatically cropped to fit the 16:9 landscape frame.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingMilestone({
                          id: `milestone-${Date.now()}`,
                          date: 'December 2026',
                          category: 'Race Weekend',
                          title: '',
                          venue: '',
                          driver: '',
                          result: '',
                          summary: '',
                          highlights: [],
                          sessionStats: [{ label: 'Result', value: 'P1' }],
                          photos: [],
                        })
                      }
                      className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-gradient-racing px-4 py-2 font-mono text-xs font-bold text-white uppercase transition-opacity hover:opacity-95"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Milestone</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {milestones.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col justify-between gap-4 border border-white/10 bg-black p-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex min-w-0 items-center gap-4">
                          {item.photos[0] ? (
                            <img
                              src={item.photos[0].url}
                              alt={item.title}
                              className="h-16 w-28 shrink-0 border border-white/15 object-cover object-center"
                            />
                          ) : (
                            <div className="flex h-16 w-28 shrink-0 items-center justify-center border border-white/10 bg-zinc-950 font-mono text-[10px] text-zinc-600 uppercase">
                              No Photo
                            </div>
                          )}
                          <div className="min-w-0">
                            <span className="font-mono text-[10px] text-amber-400 uppercase">
                              {item.date} · {item.photos.length} Photo
                              {item.photos.length === 1 ? '' : 's'}
                            </span>
                            <h4 className="truncate font-display text-lg font-bold text-white uppercase">
                              {item.title}
                            </h4>
                            <p className="truncate font-mono text-[11px] text-zinc-400">
                              {item.venue} · {item.result}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingMilestone(structuredClone(item))}
                            aria-label={`Edit ${item.title}`}
                            className="cursor-pointer border border-white/20 bg-white/5 p-2 text-white transition-colors hover:border-amber-400 hover:bg-amber-500/20"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMilestone(item.id)}
                            aria-label={`Delete ${item.title}`}
                            className="cursor-pointer border border-red-500/30 bg-red-500/10 p-2 text-red-400 transition-colors hover:bg-red-600 hover:text-white"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* FLEET TAB */}
              {activeTab === 'fleet' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-xl font-bold text-white uppercase">
                        Race Fleet Management
                      </h3>
                      <p className="font-mono text-xs text-zinc-400">
                        Add incoming builds or edit existing competition cars and booking labels.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingFleet({
                          id: `car-${Date.now()}`,
                          index: String(fleetMachines.length + 1).padStart(2, '0'),
                          filterLabel: 'New Build',
                          name: '',
                          subtitle: '',
                          categoryLine: '',
                          availability: 'Coming Soon',
                          image: FLEET_MACHINES[0].image,
                          summary: '',
                          highlights: {
                            classSpec: 'Competition Spec',
                            primaryDisciplines: 'Sprint & Autocross',
                            prepStandard: 'FMSCI Ready',
                          },
                          buildFocus: ['Sorted race suspension'],
                          includedSupport: ['Pre-event track testing', 'Dedicated pit crew'],
                          bookingOption: '',
                        })
                      }
                      className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-gradient-racing px-4 py-2 font-mono text-xs font-bold text-white uppercase transition-opacity hover:opacity-95"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Machine</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {fleetMachines.map((car) => (
                      <div
                        key={car.id}
                        className="flex flex-col justify-between gap-4 border border-white/10 bg-black p-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex min-w-0 items-center gap-4">
                          <img
                            src={car.image}
                            alt={car.name}
                            className="h-14 w-24 shrink-0 border border-white/15 bg-zinc-950 object-contain"
                          />
                          <div className="min-w-0">
                            <span className="font-mono text-[10px] text-amber-400 uppercase">
                              {car.index} · {car.availability}
                            </span>
                            <h4 className="truncate font-display text-lg font-bold text-white uppercase">
                              {car.name}
                            </h4>
                            <p className="truncate font-mono text-[11px] text-zinc-400">
                              {car.categoryLine}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingFleet(structuredClone(car))}
                            aria-label={`Edit ${car.name}`}
                            className="cursor-pointer border border-white/20 bg-white/5 p-2 text-white transition-colors hover:border-amber-400 hover:bg-amber-500/20"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteFleet(car.id)}
                            aria-label={`Delete ${car.name}`}
                            className="cursor-pointer border border-red-500/30 bg-red-500/10 p-2 text-red-400 transition-colors hover:bg-red-600 hover:text-white"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* PEDIGREE STATS TAB */}
              {activeTab === 'dial' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-xl font-bold text-white uppercase">
                        Championship Pedigree Stats
                      </h3>
                      <p className="font-mono text-xs text-zinc-400">
                        Add or update headline stats, championship titles, and race honors.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingDialStep({
                          id: `dial-${Date.now()}`,
                          stepCode: String(dialSteps.length + 1).padStart(2, '0'),
                          discipline: 'all',
                          metricNumber: 100,
                          metricPrefix: '',
                          metricSuffix: '+',
                          gaugePercent: 90,
                          gaugeUnit: 'FMSCI HONORS',
                          title: '',
                          subtitle: '',
                          detail: '',
                        })
                      }
                      className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-gradient-racing px-4 py-2 font-mono text-xs font-bold text-white uppercase transition-opacity hover:opacity-95"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Stat</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {dialSteps.map((step) => (
                      <div
                        key={step.id}
                        className="flex flex-col justify-between gap-4 border border-white/10 bg-black p-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex min-w-0 items-center gap-4">
                          <div className="flex h-14 w-24 shrink-0 items-center justify-center border border-rose-500/40 bg-zinc-950 px-2">
                            <span className="font-display text-xl leading-none font-extrabold text-gradient-racing italic tabular-nums">
                              {step.metricPrefix}
                              {step.metricNumber}
                              {step.metricSuffix}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <span className="font-mono text-[10px] text-amber-400 uppercase">
                              {step.stepCode} · {step.discipline}
                            </span>
                            <h4 className="truncate font-display text-lg font-bold text-white uppercase">
                              {step.title}
                            </h4>
                            <p className="truncate font-mono text-[11px] text-zinc-400">
                              {step.subtitle}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingDialStep(structuredClone(step))}
                            aria-label={`Edit ${step.title}`}
                            className="cursor-pointer border border-white/20 bg-white/5 p-2 text-white transition-colors hover:border-amber-400 hover:bg-amber-500/20"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteDialStep(step.id)}
                            aria-label={`Delete ${step.title}`}
                            className="cursor-pointer border border-red-500/30 bg-red-500/10 p-2 text-red-400 transition-colors hover:bg-red-600 hover:text-white"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ABOUT US TAB */}
              {activeTab === 'about' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-xl font-bold text-white uppercase">
                        Editable About Us Section
                      </h3>
                      <p className="font-mono text-xs text-zinc-400">
                        Add, edit, or remove every heading, paragraph, team fact row, and highlight
                        pillar. Use **text** for bold emphasis.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleSaveAbout}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-gradient-racing px-5 py-2.5 font-mono text-xs font-bold text-white uppercase transition-opacity hover:opacity-95"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Save About Us</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 border border-white/10 bg-black/70 p-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-mono text-[11px] text-zinc-400 uppercase">
                        Section Eyebrow
                      </label>
                      <input
                        value={aboutDraft.eyebrow}
                        onChange={(e) => setAboutDraft({ ...aboutDraft, eyebrow: e.target.value })}
                        className={INPUT_CLS}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[11px] text-zinc-400 uppercase">
                        Section Headline
                      </label>
                      <input
                        value={aboutDraft.headline}
                        onChange={(e) => setAboutDraft({ ...aboutDraft, headline: e.target.value })}
                        className={INPUT_CLS}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[11px] text-zinc-400 uppercase">
                        Location Badge
                      </label>
                      <input
                        value={aboutDraft.locationBadge}
                        onChange={(e) =>
                          setAboutDraft({ ...aboutDraft, locationBadge: e.target.value })
                        }
                        className={INPUT_CLS}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[11px] text-zinc-400 uppercase">
                        Sanction / Series Badge
                      </label>
                      <input
                        value={aboutDraft.sanctionBadge}
                        onChange={(e) =>
                          setAboutDraft({ ...aboutDraft, sanctionBadge: e.target.value })
                        }
                        className={INPUT_CLS}
                      />
                    </div>
                  </div>

                  {/* Lead + Body Paragraphs */}
                  <div className="space-y-3 border border-white/10 bg-black/70 p-4">
                    <div>
                      <label className="mb-1 block font-mono text-[11px] text-zinc-400 uppercase">
                        Lead Paragraph
                      </label>
                      <textarea
                        rows={3}
                        value={aboutDraft.leadParagraph}
                        onChange={(e) =>
                          setAboutDraft({ ...aboutDraft, leadParagraph: e.target.value })
                        }
                        className={INPUT_CLS}
                      />
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="font-mono text-[11px] text-zinc-400 uppercase">
                        Body Paragraphs ({aboutDraft.bodyParagraphs.length})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setAboutDraft({
                            ...aboutDraft,
                            bodyParagraphs: [...aboutDraft.bodyParagraphs, ''],
                          })
                        }
                        className="inline-flex cursor-pointer items-center gap-1 border border-white/20 px-2.5 py-1 font-mono text-[10px] text-zinc-200 uppercase hover:border-amber-400"
                      >
                        <Plus className="h-3 w-3" /> Add Paragraph
                      </button>
                    </div>

                    {aboutDraft.bodyParagraphs.map((para, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <textarea
                          rows={3}
                          value={para}
                          onChange={(e) => {
                            const next = [...aboutDraft.bodyParagraphs];
                            next[idx] = e.target.value;
                            setAboutDraft({ ...aboutDraft, bodyParagraphs: next });
                          }}
                          className={INPUT_CLS}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setAboutDraft({
                              ...aboutDraft,
                              bodyParagraphs: aboutDraft.bodyParagraphs.filter((_, i) => i !== idx),
                            })
                          }
                          aria-label="Remove paragraph"
                          className="cursor-pointer border border-red-500/30 bg-red-500/10 p-2 text-red-400 hover:bg-red-600 hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Emblem Fact Rows */}
                  <div className="space-y-3 border border-white/10 bg-black/70 p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] text-zinc-400 uppercase">
                        Team Fact Rows ({aboutDraft.metaRows.length})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setAboutDraft({
                            ...aboutDraft,
                            metaRows: [
                              ...aboutDraft.metaRows,
                              { id: `meta-${Date.now()}`, label: 'Label', value: 'Value' },
                            ],
                          })
                        }
                        className="inline-flex cursor-pointer items-center gap-1 border border-white/20 px-2.5 py-1 font-mono text-[10px] text-zinc-200 uppercase hover:border-amber-400"
                      >
                        <Plus className="h-3 w-3" /> Add Row
                      </button>
                    </div>
                    {aboutDraft.metaRows.map((row, idx) => (
                      <div key={row.id} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                        <input
                          value={row.label}
                          onChange={(e) => {
                            const next = [...aboutDraft.metaRows];
                            next[idx] = { ...row, label: e.target.value };
                            setAboutDraft({ ...aboutDraft, metaRows: next });
                          }}
                          className={`${INPUT_CLS} sm:col-span-4`}
                        />
                        <input
                          value={row.value}
                          onChange={(e) => {
                            const next = [...aboutDraft.metaRows];
                            next[idx] = { ...row, value: e.target.value };
                            setAboutDraft({ ...aboutDraft, metaRows: next });
                          }}
                          className={`${INPUT_CLS} sm:col-span-7`}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setAboutDraft({
                              ...aboutDraft,
                              metaRows: aboutDraft.metaRows.filter((_, i) => i !== idx),
                            })
                          }
                          aria-label="Remove row"
                          className="cursor-pointer border border-red-500/30 bg-red-500/10 p-2 text-red-400 hover:bg-red-600 hover:text-white sm:col-span-1 flex items-center justify-center"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Highlight Pillars */}
                  <div className="space-y-3 border border-white/10 bg-black/70 p-4">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] text-zinc-400 uppercase">
                        Highlight Pillars ({aboutDraft.pillars.length})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setAboutDraft({
                            ...aboutDraft,
                            pillars: [
                              ...aboutDraft.pillars,
                              {
                                id: `pillar-${Date.now()}`,
                                title: 'New Pillar',
                                subtitle: 'Subtitle',
                                accent: false,
                              },
                            ],
                          })
                        }
                        className="inline-flex cursor-pointer items-center gap-1 border border-white/20 px-2.5 py-1 font-mono text-[10px] text-zinc-200 uppercase hover:border-amber-400"
                      >
                        <Plus className="h-3 w-3" /> Add Pillar
                      </button>
                    </div>
                    {aboutDraft.pillars.map((pillar, idx) => (
                      <div key={pillar.id} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                        <input
                          value={pillar.title}
                          onChange={(e) => {
                            const next = [...aboutDraft.pillars];
                            next[idx] = { ...pillar, title: e.target.value };
                            setAboutDraft({ ...aboutDraft, pillars: next });
                          }}
                          className={`${INPUT_CLS} sm:col-span-4`}
                        />
                        <input
                          value={pillar.subtitle}
                          onChange={(e) => {
                            const next = [...aboutDraft.pillars];
                            next[idx] = { ...pillar, subtitle: e.target.value };
                            setAboutDraft({ ...aboutDraft, pillars: next });
                          }}
                          className={`${INPUT_CLS} sm:col-span-5`}
                        />
                        <label className="flex cursor-pointer items-center justify-center gap-1.5 border border-white/15 bg-black px-2 font-mono text-[10px] text-zinc-300 sm:col-span-2">
                          <input
                            type="checkbox"
                            checked={pillar.accent}
                            onChange={(e) => {
                              const next = [...aboutDraft.pillars];
                              next[idx] = { ...pillar, accent: e.target.checked };
                              setAboutDraft({ ...aboutDraft, pillars: next });
                            }}
                          />
                          Gradient
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setAboutDraft({
                              ...aboutDraft,
                              pillars: aboutDraft.pillars.filter((_, i) => i !== idx),
                            })
                          }
                          aria-label="Remove pillar"
                          className="cursor-pointer border border-red-500/30 bg-red-500/10 p-2 text-red-400 hover:bg-red-600 hover:text-white sm:col-span-1 flex items-center justify-center"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </motion.div>

      {/* Milestone Editor Sub-Modal */}
      {editingMilestone && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm">
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden border border-white/20 bg-[#0B0B10]">
            <div className="flex items-center justify-between border-b border-white/10 bg-black px-5 py-3.5">
              <h3 className="font-display text-xl font-bold text-white uppercase">
                Edit Race Milestone
              </h3>
              <button
                type="button"
                onClick={() => setEditingMilestone(null)}
                className="cursor-pointer text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-zinc-400 uppercase">
                    Title
                  </label>
                  <input
                    value={editingMilestone.title}
                    onChange={(e) =>
                      setEditingMilestone({ ...editingMilestone, title: e.target.value })
                    }
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-zinc-400 uppercase">
                    Category Tag
                  </label>
                  <input
                    value={editingMilestone.category}
                    onChange={(e) =>
                      setEditingMilestone({ ...editingMilestone, category: e.target.value })
                    }
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-zinc-400 uppercase">
                    Date
                  </label>
                  <input
                    value={editingMilestone.date}
                    onChange={(e) =>
                      setEditingMilestone({ ...editingMilestone, date: e.target.value })
                    }
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-zinc-400 uppercase">
                    Venue
                  </label>
                  <input
                    value={editingMilestone.venue}
                    onChange={(e) =>
                      setEditingMilestone({ ...editingMilestone, venue: e.target.value })
                    }
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-zinc-400 uppercase">
                    Driver / Unit
                  </label>
                  <input
                    value={editingMilestone.driver}
                    onChange={(e) =>
                      setEditingMilestone({ ...editingMilestone, driver: e.target.value })
                    }
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-zinc-400 uppercase">
                    Headline Result
                  </label>
                  <input
                    value={editingMilestone.result}
                    onChange={(e) =>
                      setEditingMilestone({ ...editingMilestone, result: e.target.value })
                    }
                    className={INPUT_CLS}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] text-zinc-400 uppercase">
                  Summary
                </label>
                <textarea
                  rows={3}
                  value={editingMilestone.summary}
                  onChange={(e) =>
                    setEditingMilestone({ ...editingMilestone, summary: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] text-zinc-400 uppercase">
                  Key Highlights (one per line)
                </label>
                <textarea
                  rows={3}
                  value={editingMilestone.highlights.join('\n')}
                  onChange={(e) =>
                    setEditingMilestone({
                      ...editingMilestone,
                      highlights: e.target.value.split('\n').filter((line) => line.trim() !== ''),
                    })
                  }
                  className={INPUT_CLS}
                />
              </div>

              {/* Photo Manager */}
              <div className="space-y-3 border border-white/10 bg-black/70 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-amber-400 uppercase">
                    Landscape 16:9 Photos ({editingMilestone.photos.length})
                  </span>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 bg-gradient-racing px-3 py-1.5 font-mono text-[10px] font-bold text-white uppercase">
                    <Upload className="h-3 w-3" />
                    <span>Upload &amp; Auto-Crop 16:9</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleMilestonePhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                  <input
                    value={newPhotoUrl}
                    onChange={(e) => setNewPhotoUrl(e.target.value)}
                    placeholder="Or paste image URL..."
                    className={`${INPUT_CLS} sm:col-span-5`}
                  />
                  <input
                    value={newPhotoCaption}
                    onChange={(e) => setNewPhotoCaption(e.target.value)}
                    placeholder="Photo caption..."
                    className={`${INPUT_CLS} sm:col-span-5`}
                  />
                  <button
                    type="button"
                    onClick={handleAddPhotoUrl}
                    className="cursor-pointer border border-white/25 bg-white/10 px-2 py-2 font-mono text-[10px] font-bold text-white uppercase hover:border-amber-400 sm:col-span-2"
                  >
                    Add URL
                  </button>
                </div>

                {editingMilestone.photos.length > 0 && (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {editingMilestone.photos.map((photo, pIdx) => (
                      <div key={pIdx} className="group relative border border-white/15 bg-black">
                        <img
                          src={photo.url}
                          alt={photo.caption}
                          className="aspect-video w-full object-cover object-center"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEditingMilestone({
                              ...editingMilestone,
                              photos: editingMilestone.photos.filter((_, i) => i !== pIdx),
                            })
                          }
                          aria-label="Remove photo"
                          className="absolute top-1.5 right-1.5 cursor-pointer bg-black/80 p-1 text-red-400 hover:bg-red-600 hover:text-white"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                        <p className="truncate px-2 py-1 font-mono text-[10px] text-zinc-400">
                          {photo.caption}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-white/10 bg-black px-5 py-3.5">
              <button
                type="button"
                onClick={() => setEditingMilestone(null)}
                className="cursor-pointer border border-white/20 px-4 py-2 font-mono text-xs text-zinc-300 uppercase"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveMilestone}
                className="cursor-pointer rounded-sm bg-gradient-racing px-5 py-2 font-mono text-xs font-bold text-white uppercase"
              >
                Save Milestone
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fleet Editor Sub-Modal */}
      {editingFleet && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm">
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden border border-white/20 bg-[#0B0B10]">
            <div className="flex items-center justify-between border-b border-white/10 bg-black px-5 py-3.5">
              <h3 className="font-display text-xl font-bold text-white uppercase">
                Edit Fleet Machine
              </h3>
              <button
                type="button"
                onClick={() => setEditingFleet(null)}
                className="cursor-pointer text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-zinc-400 uppercase">
                    Full Name
                  </label>
                  <input
                    value={editingFleet.name}
                    onChange={(e) =>
                      setEditingFleet({
                        ...editingFleet,
                        name: e.target.value,
                        bookingOption: editingFleet.bookingOption || e.target.value,
                      })
                    }
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-zinc-400 uppercase">
                    Short Label (Tab)
                  </label>
                  <input
                    value={editingFleet.filterLabel}
                    onChange={(e) =>
                      setEditingFleet({ ...editingFleet, filterLabel: e.target.value })
                    }
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-zinc-400 uppercase">
                    Subtitle
                  </label>
                  <input
                    value={editingFleet.subtitle}
                    onChange={(e) =>
                      setEditingFleet({ ...editingFleet, subtitle: e.target.value })
                    }
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-zinc-400 uppercase">
                    Availability Status
                  </label>
                  <input
                    value={editingFleet.availability}
                    onChange={(e) =>
                      setEditingFleet({ ...editingFleet, availability: e.target.value })
                    }
                    className={INPUT_CLS}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-mono text-[10px] text-zinc-400 uppercase">
                    Category Line
                  </label>
                  <input
                    value={editingFleet.categoryLine}
                    onChange={(e) =>
                      setEditingFleet({ ...editingFleet, categoryLine: e.target.value })
                    }
                    className={INPUT_CLS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-zinc-400 uppercase">
                    Class Spec
                  </label>
                  <input
                    value={editingFleet.highlights.classSpec}
                    onChange={(e) =>
                      setEditingFleet({
                        ...editingFleet,
                        highlights: { ...editingFleet.highlights, classSpec: e.target.value },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-zinc-400 uppercase">
                    Disciplines
                  </label>
                  <input
                    value={editingFleet.highlights.primaryDisciplines}
                    onChange={(e) =>
                      setEditingFleet({
                        ...editingFleet,
                        highlights: {
                          ...editingFleet.highlights,
                          primaryDisciplines: e.target.value,
                        },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-zinc-400 uppercase">
                    Prep Standard
                  </label>
                  <input
                    value={editingFleet.highlights.prepStandard}
                    onChange={(e) =>
                      setEditingFleet({
                        ...editingFleet,
                        highlights: { ...editingFleet.highlights, prepStandard: e.target.value },
                      })
                    }
                    className={INPUT_CLS}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] text-zinc-400 uppercase">
                  Summary
                </label>
                <textarea
                  rows={3}
                  value={editingFleet.summary}
                  onChange={(e) => setEditingFleet({ ...editingFleet, summary: e.target.value })}
                  className={INPUT_CLS}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-zinc-400 uppercase">
                    Build &amp; Prep (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={editingFleet.buildFocus.join('\n')}
                    onChange={(e) =>
                      setEditingFleet({
                        ...editingFleet,
                        buildFocus: e.target.value.split('\n').filter((l) => l.trim() !== ''),
                      })
                    }
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-zinc-400 uppercase">
                    Included Support (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={editingFleet.includedSupport.join('\n')}
                    onChange={(e) =>
                      setEditingFleet({
                        ...editingFleet,
                        includedSupport: e.target.value.split('\n').filter((l) => l.trim() !== ''),
                      })
                    }
                    className={INPUT_CLS}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 border border-white/10 bg-black/70 p-3">
                <img
                  src={editingFleet.image}
                  alt={editingFleet.name}
                  className="h-16 w-28 border border-white/15 bg-zinc-950 object-contain"
                />
                <div className="flex-1 space-y-2">
                  <input
                    value={editingFleet.image}
                    onChange={(e) => setEditingFleet({ ...editingFleet, image: e.target.value })}
                    placeholder="Image path or URL"
                    className={INPUT_CLS}
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 border border-white/25 bg-white/10 px-3 py-1.5 font-mono text-[10px] font-bold text-white uppercase hover:border-amber-400">
                    <Upload className="h-3 w-3" />
                    <span>Upload &amp; Crop Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFleetImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-white/10 bg-black px-5 py-3.5">
              <button
                type="button"
                onClick={() => setEditingFleet(null)}
                className="cursor-pointer border border-white/20 px-4 py-2 font-mono text-xs text-zinc-300 uppercase"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveFleet}
                className="cursor-pointer rounded-sm bg-gradient-racing px-5 py-2 font-mono text-xs font-bold text-white uppercase"
              >
                Save Machine
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Championship Highlight Editor Sub-Modal */}
      {editingDialStep && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm">
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden border border-white/20 bg-[#0B0B10]">
            <div className="flex items-center justify-between border-b border-white/10 bg-black px-5 py-3.5">
              <h3 className="font-display text-xl font-bold text-white uppercase">
                Edit Championship Highlight
              </h3>
              <button
                type="button"
                onClick={() => setEditingDialStep(null)}
                className="cursor-pointer text-zinc-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-zinc-400 uppercase">
                    Prefix (e.g. P)
                  </label>
                  <input
                    value={editingDialStep.metricPrefix}
                    onChange={(e) =>
                      setEditingDialStep({ ...editingDialStep, metricPrefix: e.target.value })
                    }
                    placeholder="Optional"
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-zinc-400 uppercase">
                    Main Number (e.g. 100 or 3)
                  </label>
                  <input
                    type="number"
                    value={editingDialStep.metricNumber}
                    onChange={(e) =>
                      setEditingDialStep({
                        ...editingDialStep,
                        metricNumber: Number(e.target.value),
                      })
                    }
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-zinc-400 uppercase">
                    Suffix (e.g. +, ×, × 2)
                  </label>
                  <input
                    value={editingDialStep.metricSuffix}
                    onChange={(e) =>
                      setEditingDialStep({ ...editingDialStep, metricSuffix: e.target.value })
                    }
                    placeholder="Optional"
                    className={INPUT_CLS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-zinc-400 uppercase">
                    Title
                  </label>
                  <input
                    value={editingDialStep.title}
                    onChange={(e) =>
                      setEditingDialStep({ ...editingDialStep, title: e.target.value })
                    }
                    className={INPUT_CLS}
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[10px] text-zinc-400 uppercase">
                    Discipline Filter
                  </label>
                  <select
                    value={editingDialStep.discipline}
                    onChange={(e) =>
                      setEditingDialStep({
                        ...editingDialStep,
                        discipline: e.target.value as OrbitalDialStep['discipline'],
                      })
                    }
                    className={INPUT_CLS}
                  >
                    <option value="all">All Honors</option>
                    <option value="rally">INRC Rally</option>
                    <option value="circuit">Formula Circuit</option>
                    <option value="tarmac">Precision Play &amp; Dirt Drag</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block font-mono text-[10px] text-zinc-400 uppercase">
                    Subtitle / Event &amp; Year
                  </label>
                  <input
                    value={editingDialStep.subtitle}
                    onChange={(e) =>
                      setEditingDialStep({ ...editingDialStep, subtitle: e.target.value })
                    }
                    className={INPUT_CLS}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10px] text-zinc-400 uppercase">
                  Description Detail
                </label>
                <textarea
                  rows={3}
                  value={editingDialStep.detail}
                  onChange={(e) =>
                    setEditingDialStep({ ...editingDialStep, detail: e.target.value })
                  }
                  className={INPUT_CLS}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-white/10 bg-black px-5 py-3.5">
              <button
                type="button"
                onClick={() => setEditingDialStep(null)}
                className="cursor-pointer border border-white/20 px-4 py-2 font-mono text-xs text-zinc-300 uppercase"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveDialStep}
                className="cursor-pointer rounded-sm bg-gradient-racing px-5 py-2 font-mono text-xs font-bold text-white uppercase"
              >
                Save Highlight
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
