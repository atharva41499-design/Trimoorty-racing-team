import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BarChart3,
  Car,
  Check,
  Edit3,
  Eye,
  EyeOff,
  Inbox,
  Info,
  KeyRound,
  Lock,
  LogOut,
  MessageSquare,
  MousePointerClick,
  Phone,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Trophy,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { FLEET_MACHINES, type RaceMachine } from '../data/fleetData';
import {
  cropImageFileToLandscapeDataUrl,
  INITIAL_ABOUT_CONTENT,
  INITIAL_DIAL_STEPS,
  INITIAL_MILESTONES,
  type AboutContent,
  type MilestonePhoto,
  type OrbitalDialStep,
  type SeasonMilestoneEntry,
} from '../data/siteContent';
import { RACE_EASE } from './MotionPrimitives';

type AdminTab = 'overview' | 'inquiries' | 'milestones' | 'records' | 'fleet' | 'about';
type AuthMode = 'env' | 'claimed' | 'setup';
type InquiryStatus = 'new' | 'contacted' | 'booked' | 'archived';

interface InquiryRecord {
  id: string;
  name: string;
  phone: string;
  machine: string;
  program: string;
  eventTarget: string;
  notes: string;
  channel: 'form' | 'whatsapp' | 'email';
  status: InquiryStatus;
  createdAt: string;
}

interface DailyVisitBucket {
  date: string;
  visits: number;
  unique: number;
}

interface OverviewPayload {
  analytics: {
    totalVisits: number;
    uniqueVisitors: number;
    todayVisits: number;
    todayUnique: number;
    totalInquiries: number;
    newInquiries: number;
    whatsappClicks: number;
    emailClicks: number;
    lastVisitAt: string | null;
    dailyVisits: DailyVisitBucket[];
  };
  inquiries: InquiryRecord[];
  contentStats: {
    milestones: number | null;
    photos: number | null;
    fleet: number | null;
    records: number | null;
  };
}

interface PersistPatch {
  milestones?: SeasonMilestoneEntry[];
  fleet?: RaceMachine[];
  records?: OrbitalDialStep[];
  about?: AboutContent;
}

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
  onPersistContent: (
    patch: PersistPatch,
    token: string | null
  ) => Promise<{ ok: boolean; error?: string }>;
}

const INPUT_CLS =
  'w-full border border-white/15 bg-black px-3 py-2 font-mono text-xs text-white placeholder:text-zinc-600 focus:border-[#D91E2A] focus:outline-none';

const STATUS_BADGE_CLS: Record<InquiryStatus, string> = {
  new: 'border-[#D91E2A]/60 bg-[#D91E2A]/15 text-red-200',
  contacted: 'border-white/25 bg-white/10 text-zinc-200',
  booked: 'border-emerald-500/50 bg-emerald-950/60 text-emerald-300',
  archived: 'border-white/10 bg-zinc-900 text-zinc-500',
};

function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatShortDate(dateKey: string): string {
  const d = new Date(`${dateKey}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return dateKey.slice(5);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
}

function buildWaReplyHref(inq: InquiryRecord): string {
  const digits = inq.phone.replace(/\D/g, '');
  const cleanPhone = digits.length === 10 ? `91${digits}` : digits;
  const text = `Hi ${inq.name}, thanks for reaching out to Trimoorty Racing Team regarding ${inq.machine} (${inq.eventTarget}). How can we help you get on track?`;
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
}

function isSafeImageInput(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  if (/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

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
  onPersistContent,
}: AdminDashboardProps) {
  // Keep session Bearer token strictly in React memory (never persisted to localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(false);

  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [toast, setToast] = useState<{ text: string; tone: 'ok' | 'err' } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [savingContent, setSavingContent] = useState(false);

  const [overview, setOverview] = useState<OverviewPayload | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(false);
  const [overviewError, setOverviewError] = useState('');

  const [inquirySearch, setInquirySearch] = useState('');
  const [inquiryFilter, setInquiryFilter] = useState<'all' | InquiryStatus>('all');
  const [updatingInquiryId, setUpdatingInquiryId] = useState<string | null>(null);

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [nextPassword, setNextPassword] = useState('');
  const [confirmNextPassword, setConfirmNextPassword] = useState('');
  const [passwordChangeBusy, setPasswordChangeBusy] = useState(false);

  const [editingFleet, setEditingFleet] = useState<RaceMachine | null>(null);
  const [editingMilestone, setEditingMilestone] = useState<SeasonMilestoneEntry | null>(null);
  const [editingDialStep, setEditingDialStep] = useState<OrbitalDialStep | null>(null);
  const [aboutDraft, setAboutDraft] = useState<AboutContent>(aboutContent);
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newPhotoCaption, setNewPhotoCaption] = useState('');

  const isAuthenticated = Boolean(adminToken);

  const notify = useCallback((text: string, tone: 'ok' | 'err' = 'ok') => {
    setToast({ text, tone });
  }, []);

  useEffect(() => {
    setAboutDraft(aboutContent);
  }, [aboutContent, isOpen]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const fetchOverview = useCallback(
    async (token: string) => {
      setLoadingOverview(true);
      setOverviewError('');
      try {
        const res = await fetch('/api/admin/overview', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401) {
          setAdminToken(null);
          setOverview(null);
          setAuthError('Session expired. Please sign in again.');
          return;
        }
        const data = (await res.json()) as { ok?: boolean; error?: string } & Partial<OverviewPayload>;
        if (!res.ok || !data.ok || !data.analytics || !Array.isArray(data.inquiries)) {
          setOverviewError(data.error || 'Failed to load dashboard overview.');
          return;
        }
        setOverview({
          analytics: data.analytics,
          inquiries: data.inquiries,
          contentStats: data.contentStats ?? {
            milestones: null,
            photos: null,
            fleet: null,
            records: null,
          },
        });
      } catch {
        setOverviewError('Unable to reach server for analytics.');
      } finally {
        setLoadingOverview(false);
      }
    },
    []
  );

  // Check server auth mode (first-run setup vs sign-in) when modal opens
  useEffect(() => {
    if (!isOpen) return;
    if (adminToken) {
      void fetchOverview(adminToken);
      return;
    }
    let cancelled = false;
    setCheckingAuth(true);
    setAuthError('');
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data: { ok?: boolean; mode?: AuthMode }) => {
        if (!cancelled && data.ok && data.mode) {
          setAuthMode(data.mode);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAuthMode('claimed');
          setAuthError('Unable to reach server.');
        }
      })
      .finally(() => {
        if (!cancelled) setCheckingAuth(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, adminToken, fetchOverview]);

  const totalMilestonePhotos = useMemo(
    () => milestones.reduce((sum, m) => sum + (Array.isArray(m.photos) ? m.photos.length : 0), 0),
    [milestones]
  );

  const filteredInquiries = useMemo(() => {
    const list = overview?.inquiries ?? [];
    const q = inquirySearch.trim().toLowerCase();
    return list.filter((inq) => {
      if (inquiryFilter !== 'all' && inq.status !== inquiryFilter) return false;
      if (!q) return true;
      return (
        inq.name.toLowerCase().includes(q) ||
        inq.phone.toLowerCase().includes(q) ||
        inq.machine.toLowerCase().includes(q) ||
        inq.eventTarget.toLowerCase().includes(q) ||
        inq.program.toLowerCase().includes(q) ||
        inq.notes.toLowerCase().includes(q)
      );
    });
  }, [overview?.inquiries, inquirySearch, inquiryFilter]);

  const maxDailyVisits = useMemo(() => {
    const series = overview?.analytics.dailyVisits ?? [];
    return Math.max(1, ...series.map((d) => d.visits));
  }, [overview?.analytics.dailyVisits]);

  if (!isOpen) return null;

  const persist = async (patch: PersistPatch, successMsg: string) => {
    setSavingContent(true);
    const result = await onPersistContent(patch, adminToken);
    setSavingContent(false);
    if (result.ok) {
      notify(successMsg, 'ok');
      if (adminToken) void fetchOverview(adminToken);
    } else {
      notify(result.error || 'Saved locally, but server sync failed.', 'err');
    }
  };

  const handleSetupPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (passwordInput.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthBusy(true);
    setAuthError('');
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = (await res.json()) as { ok?: boolean; token?: string; error?: string };
      if (!res.ok || !data.ok || !data.token) {
        setAuthError(data.error || 'Could not create admin password.');
        return;
      }
      setAdminToken(data.token);
      setAuthMode('claimed');
      setActiveTab('overview');
      setPasswordInput('');
      setConfirmPasswordInput('');
      notify('Admin password saved and signed in.');
    } catch {
      setAuthError('Unable to reach server.');
    } finally {
      setAuthBusy(false);
    }
  };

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
      const data = (await res.json()) as {
        ok?: boolean;
        token?: string;
        error?: string;
        mode?: AuthMode;
      };
      if (data.mode === 'setup') {
        setAuthMode('setup');
        setAuthError('Create your admin password first.');
        return;
      }
      if (!res.ok || !data.ok || !data.token) {
        setAuthError(data.error || 'Incorrect password.');
        setPasswordInput('');
        return;
      }
      setAdminToken(data.token);
      setActiveTab('overview');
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
    setAdminToken(null);
    setOverview(null);
    setPasswordInput('');
    setConfirmPasswordInput('');
    setEditingFleet(null);
    setEditingMilestone(null);
    setEditingDialStep(null);
    setConfirmReset(false);
    setShowPasswordForm(false);
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    if (nextPassword.length < 6) {
      notify('New password must be at least 6 characters.', 'err');
      return;
    }
    if (nextPassword !== confirmNextPassword) {
      notify('New passwords do not match.', 'err');
      return;
    }
    setPasswordChangeBusy(true);
    try {
      const res = await fetch('/api/admin/password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ newPassword: nextPassword }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        notify(data.error || 'Could not update password.', 'err');
        return;
      }
      setNextPassword('');
      setConfirmNextPassword('');
      setShowPasswordForm(false);
      notify('Admin password updated.');
    } catch {
      notify('Unable to reach server.', 'err');
    } finally {
      setPasswordChangeBusy(false);
    }
  };

  const handleUpdateInquiryStatus = async (id: string, status: InquiryStatus) => {
    if (!adminToken) return;
    setUpdatingInquiryId(id);
    try {
      const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        notify('Failed to update inquiry status.', 'err');
        return;
      }
      setOverview((prev) => {
        if (!prev) return prev;
        const inquiries = prev.inquiries.map((inq) =>
          inq.id === id ? { ...inq, status } : inq
        );
        return {
          ...prev,
          inquiries,
          analytics: {
            ...prev.analytics,
            newInquiries: inquiries.filter((i) => i.status === 'new').length,
          },
        };
      });
      notify(`Marked inquiry as ${status}.`);
    } catch {
      notify('Unable to update inquiry.', 'err');
    } finally {
      setUpdatingInquiryId(null);
    }
  };

  const handleDeleteInquiry = async (id: string) => {
    if (!adminToken) return;
    setUpdatingInquiryId(id);
    try {
      const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (!res.ok) {
        notify('Failed to delete inquiry.', 'err');
        return;
      }
      setOverview((prev) => {
        if (!prev) return prev;
        const inquiries = prev.inquiries.filter((inq) => inq.id !== id);
        return {
          ...prev,
          inquiries,
          analytics: {
            ...prev.analytics,
            totalInquiries: inquiries.length,
            newInquiries: inquiries.filter((i) => i.status === 'new').length,
          },
        };
      });
      notify('Inquiry deleted.');
    } catch {
      notify('Unable to delete inquiry.', 'err');
    } finally {
      setUpdatingInquiryId(null);
    }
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
    void persist(
      { fleet: reindexed },
      exists ? 'Fleet machine published.' : 'New machine published to fleet.'
    );
  };

  const handleDeleteFleet = (id: string) => {
    if (fleetMachines.length <= 1) {
      notify('At least one machine must remain in the fleet.', 'err');
      return;
    }
    const next = fleetMachines
      .filter((f) => f.id !== id)
      .map((m, i) => ({ ...m, index: String(i + 1).padStart(2, '0') }));
    onUpdateFleet(next);
    void persist({ fleet: next }, 'Machine removed from fleet.');
  };

  const handleFleetImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingFleet) return;
    try {
      const dataUrl = await cropImageFileToLandscapeDataUrl(file);
      setEditingFleet({ ...editingFleet, image: dataUrl });
      notify('Photo cropped to 16:9 landscape.');
    } catch {
      notify('Could not process image file.', 'err');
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
    void persist(
      { milestones: next },
      exists ? 'Milestone published.' : 'New milestone published live.'
    );
  };

  const handleDeleteMilestone = (id: string) => {
    const next = milestones.filter((m) => m.id !== id);
    onUpdateMilestones(next);
    void persist({ milestones: next }, 'Milestone deleted.');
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
      notify('Could not process image file.', 'err');
    }
    e.target.value = '';
  };

  const handleAddPhotoUrl = () => {
    if (!editingMilestone || !newPhotoUrl.trim()) return;
    if (!isSafeImageInput(newPhotoUrl)) {
      notify('Use a valid https://, http://, or / image URL.', 'err');
      return;
    }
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
    void persist({ about: aboutDraft }, 'About Us section published.');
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
    void persist(
      { records: reindexed },
      exists ? 'Championship record published.' : 'New championship record added.'
    );
  };

  const handleDeleteDialStep = (id: string) => {
    if (dialSteps.length <= 1) {
      notify('At least one championship record must remain.', 'err');
      return;
    }
    const reindexed = dialSteps
      .filter((d) => d.id !== id)
      .map((d, i) => ({
        ...d,
        stepCode: String(i + 1).padStart(2, '0'),
      }));
    onUpdateDialSteps(reindexed);
    void persist({ records: reindexed }, 'Championship record removed.');
  };

  const handleRestoreDefaults = () => {
    onResetAll();
    setConfirmReset(false);
    void persist(
      {
        fleet: FLEET_MACHINES,
        milestones: INITIAL_MILESTONES,
        records: INITIAL_DIAL_STEPS,
        about: INITIAL_ABOUT_CONTENT,
      },
      'Default site content restored and published.'
    );
  };

  const newInquiryCount = overview?.analytics.newInquiries ?? 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Admin Management Dashboard"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97 }}
        transition={{ duration: 0.22, ease: RACE_EASE }}
        className="relative flex h-[92vh] w-full max-w-6xl flex-col overflow-hidden border border-white/15 bg-[#09090D] shadow-2xl"
      >
        <div className="h-[2px] w-full bg-[#D91E2A]" />

        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 bg-[#050507] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/20 bg-white p-1">
              <img
                src="/logo.png"
                alt="Trimoorty Racing Team"
                className="h-full w-full object-contain"
                referrerPolicy="no-referrer"
              />
            </span>
            <div>
              <span className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#D91E2A] uppercase">
                Trimoorty Racing Control
              </span>
              <h2 className="font-display text-xl font-extrabold text-white uppercase sm:text-2xl">
                Admin Dashboard
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAuthenticated && savingContent && (
              <span className="hidden font-mono text-[11px] text-zinc-400 uppercase sm:inline">
                Publishing...
              </span>
            )}
            {isAuthenticated && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex cursor-pointer items-center gap-1.5 border border-white/15 bg-white/[0.04] px-3 py-2 font-mono text-[11px] font-semibold text-zinc-200 uppercase transition-colors hover:border-[#D91E2A] hover:text-white"
              >
                <LogOut className="h-3.5 w-3.5 text-[#D91E2A]" />
                <span className="hidden sm:inline">Lock</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin dashboard"
              className="flex h-9 w-9 cursor-pointer items-center justify-center border border-white/20 bg-white/[0.04] text-white transition-colors hover:border-[#D91E2A] hover:bg-[#D91E2A]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Toast Notification */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`pointer-events-none absolute top-20 right-6 z-50 inline-flex items-center gap-2 border px-4 py-2 font-mono text-xs shadow-lg ${
                toast.tone === 'err'
                  ? 'border-[#D91E2A]/60 bg-[#1B090C] text-red-200'
                  : 'border-emerald-500/50 bg-emerald-950 text-emerald-200'
              }`}
            >
              {toast.tone === 'err' ? (
                <X className="h-3.5 w-3.5 text-[#D91E2A]" />
              ) : (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              )}
              <span>{toast.text}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Auth Gate */}
        {checkingAuth ? (
          <div className="flex flex-1 items-center justify-center font-mono text-xs text-zinc-400 uppercase">
            Checking admin access...
          </div>
        ) : !isAuthenticated ? (
          <div className="flex flex-1 items-center justify-center p-6">
            <form
              onSubmit={authMode === 'setup' ? handleSetupPassword : handleLogin}
              className="w-full max-w-md border border-white/15 bg-[#050507] p-8 text-center"
            >
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-white/25 bg-white p-1.5">
                <img
                  src="/logo.png"
                  alt="Trimoorty Racing Team"
                  className="h-full w-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="mb-1 inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#D91E2A] uppercase">
                <Lock className="h-3 w-3" />
                <span>{authMode === 'setup' ? 'First-Run Setup' : 'Protected Area'}</span>
              </div>

              <h3 className="font-display text-2xl font-extrabold text-white uppercase">
                {authMode === 'setup' ? 'Create Admin Password' : 'Team Admin Sign In'}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                {authMode === 'setup'
                  ? 'Set the password your team will use to view visitor stats, read inquiries, and publish milestones or photos.'
                  : 'Sign in to check website visitors, manage inquiries, and publish site updates.'}
              </p>

              <div className="mt-6 space-y-3.5 text-left">
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder={
                      authMode === 'setup' ? 'Create password (min 6 chars)' : 'Admin password'
                    }
                    autoComplete={authMode === 'setup' ? 'new-password' : 'current-password'}
                    className="w-full border border-white/20 bg-black py-3 pr-11 pl-4 font-mono text-sm text-white placeholder:text-zinc-600 focus:border-[#D91E2A] focus:outline-none"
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

                {authMode === 'setup' && (
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    placeholder="Confirm password"
                    autoComplete="new-password"
                    className="w-full border border-white/20 bg-black px-4 py-3 font-mono text-sm text-white placeholder:text-zinc-600 focus:border-[#D91E2A] focus:outline-none"
                  />
                )}

                {authError && (
                  <p
                    role="alert"
                    className="border border-[#D91E2A]/60 bg-[#D91E2A]/15 px-3 py-2 font-mono text-xs text-red-200"
                  >
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full cursor-pointer rounded-sm bg-[#D91E2A] py-3 font-display text-base font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#B81621] disabled:opacity-60"
                >
                  {authBusy
                    ? 'Please wait...'
                    : authMode === 'setup'
                      ? 'Save Password & Enter'
                      : 'Unlock Dashboard'}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#050507] px-5 sm:px-6">
              <div className="flex flex-wrap overflow-x-auto">
                {[
                  { id: 'overview' as const, label: 'Overview', icon: BarChart3 },
                  {
                    id: 'inquiries' as const,
                    label:
                      overview && overview.analytics.totalInquiries > 0
                        ? `Inquiries (${overview.analytics.totalInquiries})`
                        : 'Inquiries',
                    icon: Inbox,
                    badge: newInquiryCount,
                  },
                  {
                    id: 'milestones' as const,
                    label: `Milestones (${milestones.length})`,
                    icon: Trophy,
                  },
                  {
                    id: 'records' as const,
                    label: `Records (${dialSteps.length})`,
                    icon: BarChart3,
                  },
                  {
                    id: 'fleet' as const,
                    label: `Fleet (${fleetMachines.length})`,
                    icon: Car,
                  },
                  { id: 'about' as const, label: 'About Us', icon: Info },
                ].map(({ id, label, icon: Icon, badge }) => {
                  const active = activeTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveTab(id)}
                      className={`relative flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap px-3.5 py-3.5 font-mono text-xs font-semibold uppercase transition-colors sm:px-4 ${
                        active ? 'text-white' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#D91E2A]' : 'text-zinc-500'}`} />
                      <span>{label}</span>
                      {badge && badge > 0 ? (
                        <span className="bg-[#D91E2A] px-1.5 py-0.5 font-mono text-[10px] leading-none font-bold text-white tabular-nums">
                          {badge}
                        </span>
                      ) : null}
                      {active && (
                        <span className="absolute right-0 bottom-0 left-0 h-[2px] bg-[#D91E2A]" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="py-2">
                {confirmReset ? (
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-zinc-300">Reset all content?</span>
                    <button
                      type="button"
                      onClick={handleRestoreDefaults}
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
                    className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[10px] text-zinc-500 uppercase transition-colors hover:text-white"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Restore Defaults</span>
                  </button>
                )}
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6">
              {/* OVERVIEW TAB */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-2xl font-bold text-white uppercase">
                        Website Traffic &amp; Inquiries
                      </h3>
                      <p className="font-mono text-xs text-zinc-400">
                        Live summary of visitors, booking inquiries, and direct WhatsApp/Email clicks.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => adminToken && void fetchOverview(adminToken)}
                      disabled={loadingOverview}
                      className="inline-flex cursor-pointer items-center gap-2 border border-white/20 bg-black px-3.5 py-2 font-mono text-xs font-semibold text-zinc-200 uppercase transition-colors hover:border-[#D91E2A] hover:text-white disabled:opacity-60"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${loadingOverview ? 'animate-spin' : ''}`} />
                      <span>Refresh</span>
                    </button>
                  </div>

                  {overviewError && (
                    <div className="border border-[#D91E2A]/60 bg-[#D91E2A]/15 px-4 py-3 font-mono text-xs text-red-200">
                      {overviewError}
                    </div>
                  )}

                  {/* 4 KPI Cards */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="border border-white/10 bg-[#050507] p-5">
                      <div className="flex items-center justify-between text-zinc-400">
                        <span className="font-mono text-[11px] uppercase">Total Visits</span>
                        <Eye className="h-4 w-4 text-[#D91E2A]" />
                      </div>
                      <div className="mt-3 font-display text-4xl font-extrabold text-white tabular-nums">
                        {overview?.analytics.totalVisits ?? 0}
                      </div>
                      <div className="mt-1 font-mono text-[11px] text-zinc-500 tabular-nums">
                        {overview?.analytics.todayVisits ?? 0} today
                      </div>
                    </div>

                    <div className="border border-white/10 bg-[#050507] p-5">
                      <div className="flex items-center justify-between text-zinc-400">
                        <span className="font-mono text-[11px] uppercase">Unique Visitors</span>
                        <Users className="h-4 w-4 text-[#D91E2A]" />
                      </div>
                      <div className="mt-3 font-display text-4xl font-extrabold text-white tabular-nums">
                        {overview?.analytics.uniqueVisitors ?? 0}
                      </div>
                      <div className="mt-1 font-mono text-[11px] text-zinc-500 tabular-nums">
                        {overview?.analytics.todayUnique ?? 0} unique today
                      </div>
                    </div>

                    <div className="border border-white/10 bg-[#050507] p-5">
                      <div className="flex items-center justify-between text-zinc-400">
                        <span className="font-mono text-[11px] uppercase">Website Inquiries</span>
                        <Inbox className="h-4 w-4 text-[#D91E2A]" />
                      </div>
                      <div className="mt-3 font-display text-4xl font-extrabold text-white tabular-nums">
                        {overview?.analytics.totalInquiries ?? 0}
                      </div>
                      <div className="mt-1 font-mono text-[11px] text-zinc-400 tabular-nums">
                        <span className={newInquiryCount > 0 ? 'font-semibold text-[#D91E2A]' : ''}>
                          {newInquiryCount} new
                        </span>{' '}
                        awaiting reply
                      </div>
                    </div>

                    <div className="border border-white/10 bg-[#050507] p-5">
                      <div className="flex items-center justify-between text-zinc-400">
                        <span className="font-mono text-[11px] uppercase">Contact Clicks</span>
                        <MousePointerClick className="h-4 w-4 text-[#D91E2A]" />
                      </div>
                      <div className="mt-3 font-display text-4xl font-extrabold text-white tabular-nums">
                        {(overview?.analytics.whatsappClicks ?? 0) +
                          (overview?.analytics.emailClicks ?? 0)}
                      </div>
                      <div className="mt-1 font-mono text-[11px] text-zinc-500 tabular-nums">
                        {overview?.analytics.whatsappClicks ?? 0} WhatsApp ·{' '}
                        {overview?.analytics.emailClicks ?? 0} Email
                      </div>
                    </div>
                  </div>

                  {/* 14-Day Daily Visits Bar Chart */}
                  <div className="border border-white/10 bg-[#050507] p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-3">
                      <div>
                        <h4 className="font-display text-lg font-bold text-white uppercase">
                          Last 14 Days — Daily Visits
                        </h4>
                        <p className="font-mono text-[11px] text-zinc-500">
                          Hover any bar for exact total and unique visitor counts.
                        </p>
                      </div>
                      {overview?.analytics.lastVisitAt && (
                        <span className="font-mono text-[11px] text-zinc-500">
                          Last visit: {formatDateTime(overview.analytics.lastVisitAt)}
                        </span>
                      )}
                    </div>

                    <div className="mt-6 flex h-44 items-end gap-1.5 sm:gap-2">
                      {(overview?.analytics.dailyVisits ?? []).map((bucket) => {
                        const heightPct =
                          bucket.visits > 0
                            ? Math.max(8, Math.round((bucket.visits / maxDailyVisits) * 100))
                            : 3;
                        return (
                          <div
                            key={bucket.date}
                            className="group relative flex h-full flex-1 flex-col items-center justify-end"
                            title={`${formatShortDate(bucket.date)}: ${bucket.visits} visits (${bucket.unique} unique)`}
                          >
                            <span className="mb-1 font-mono text-[10px] text-zinc-400 tabular-nums opacity-80 group-hover:text-white group-hover:opacity-100">
                              {bucket.visits > 0 ? bucket.visits : ''}
                            </span>
                            <div
                              style={{ height: `${heightPct}%` }}
                              className={`w-full transition-colors ${
                                bucket.visits > 0
                                  ? 'bg-[#D91E2A] group-hover:bg-red-500'
                                  : 'bg-white/10'
                              }`}
                            />
                            <span className="mt-2 truncate font-mono text-[9px] text-zinc-500 tabular-nums">
                              {bucket.date.slice(8)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Bottom Split: Recent Inquiries + Quick Manage */}
                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                    <div className="border border-white/10 bg-[#050507] p-5 lg:col-span-7">
                      <div className="flex items-center justify-between border-b border-white/10 pb-3">
                        <h4 className="font-display text-lg font-bold text-white uppercase">
                          Recent Inquiries
                        </h4>
                        <button
                          type="button"
                          onClick={() => setActiveTab('inquiries')}
                          className="cursor-pointer font-mono text-[11px] font-semibold text-[#D91E2A] uppercase hover:text-white"
                        >
                          View All →
                        </button>
                      </div>

                      {overview && overview.inquiries.length > 0 ? (
                        <div className="mt-3 divide-y divide-white/10">
                          {overview.inquiries.slice(0, 4).map((inq) => (
                            <div
                              key={inq.id}
                              className="flex flex-wrap items-center justify-between gap-2 py-3"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="truncate font-semibold text-white">
                                    {inq.name}
                                  </span>
                                  <span
                                    className={`border px-1.5 py-0.5 font-mono text-[9px] uppercase ${STATUS_BADGE_CLS[inq.status]}`}
                                  >
                                    {inq.status}
                                  </span>
                                </div>
                                <div className="mt-0.5 truncate font-mono text-[11px] text-zinc-400">
                                  {inq.machine} · {inq.eventTarget}
                                </div>
                              </div>
                              <span className="font-mono text-[10px] text-zinc-500 tabular-nums">
                                {formatDateTime(inq.createdAt)}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="py-8 text-center font-mono text-xs text-zinc-500">
                          No website inquiries yet. New submissions from the booking form will
                          appear here automatically.
                        </p>
                      )}
                    </div>

                    <div className="space-y-4 lg:col-span-5">
                      <div className="border border-white/10 bg-[#050507] p-5">
                        <h4 className="border-b border-white/10 pb-3 font-display text-lg font-bold text-white uppercase">
                          Quick Manage
                        </h4>
                        <div className="mt-3 grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => setActiveTab('milestones')}
                            className="cursor-pointer border border-white/15 bg-black p-3 text-left transition-colors hover:border-[#D91E2A]"
                          >
                            <div className="font-mono text-[10px] text-zinc-500 uppercase">
                              Milestones
                            </div>
                            <div className="mt-1 font-display text-2xl font-bold text-white tabular-nums">
                              {milestones.length}
                            </div>
                            <div className="font-mono text-[10px] text-zinc-400 tabular-nums">
                              {totalMilestonePhotos} photos
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTab('records')}
                            className="cursor-pointer border border-white/15 bg-black p-3 text-left transition-colors hover:border-[#D91E2A]"
                          >
                            <div className="font-mono text-[10px] text-zinc-500 uppercase">
                              Records
                            </div>
                            <div className="mt-1 font-display text-2xl font-bold text-white tabular-nums">
                              {dialSteps.length}
                            </div>
                            <div className="font-mono text-[10px] text-zinc-400">
                              Honors &amp; titles
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTab('fleet')}
                            className="cursor-pointer border border-white/15 bg-black p-3 text-left transition-colors hover:border-[#D91E2A]"
                          >
                            <div className="font-mono text-[10px] text-zinc-500 uppercase">
                              Race Fleet
                            </div>
                            <div className="mt-1 font-display text-2xl font-bold text-white tabular-nums">
                              {fleetMachines.length}
                            </div>
                            <div className="font-mono text-[10px] text-zinc-400">
                              Active vehicles
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTab('about')}
                            className="cursor-pointer border border-white/15 bg-black p-3 text-left transition-colors hover:border-[#D91E2A]"
                          >
                            <div className="font-mono text-[10px] text-zinc-500 uppercase">
                              About Us
                            </div>
                            <div className="mt-1 font-display text-lg font-bold text-white uppercase">
                              Edit Copy
                            </div>
                            <div className="font-mono text-[10px] text-zinc-400">
                              Team details
                            </div>
                          </button>
                        </div>
                      </div>

                      {authMode === 'claimed' && (
                        <div className="border border-white/10 bg-[#050507] p-5">
                          <button
                            type="button"
                            onClick={() => setShowPasswordForm((p) => !p)}
                            className="flex w-full cursor-pointer items-center justify-between font-mono text-xs font-semibold text-zinc-200 uppercase hover:text-white"
                          >
                            <span className="inline-flex items-center gap-2">
                              <KeyRound className="h-3.5 w-3.5 text-[#D91E2A]" />
                              Change Admin Password
                            </span>
                            <span className="text-zinc-500">{showPasswordForm ? '−' : '+'}</span>
                          </button>

                          {showPasswordForm && (
                            <form onSubmit={handleChangePassword} className="mt-4 space-y-2.5">
                              <input
                                type="password"
                                value={nextPassword}
                                onChange={(e) => setNextPassword(e.target.value)}
                                placeholder="New password (min 6 chars)"
                                autoComplete="new-password"
                                className={INPUT_CLS}
                              />
                              <input
                                type="password"
                                value={confirmNextPassword}
                                onChange={(e) => setConfirmNextPassword(e.target.value)}
                                placeholder="Confirm new password"
                                autoComplete="new-password"
                                className={INPUT_CLS}
                              />
                              <button
                                type="submit"
                                disabled={passwordChangeBusy}
                                className="w-full cursor-pointer bg-[#D91E2A] py-2 font-mono text-xs font-bold text-white uppercase transition-colors hover:bg-[#B81621] disabled:opacity-60"
                              >
                                {passwordChangeBusy ? 'Updating...' : 'Update Password'}
                              </button>
                            </form>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* INQUIRIES TAB */}
              {activeTab === 'inquiries' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-2xl font-bold text-white uppercase">
                        Website Inquiries Inbox
                      </h3>
                      <p className="font-mono text-xs text-zinc-400">
                        Track leads from the booking form, update follow-up status, and reply via
                        phone or WhatsApp.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => adminToken && void fetchOverview(adminToken)}
                      disabled={loadingOverview}
                      className="inline-flex cursor-pointer items-center gap-2 border border-white/20 bg-black px-3.5 py-2 font-mono text-xs font-semibold text-zinc-200 uppercase transition-colors hover:border-[#D91E2A] hover:text-white"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${loadingOverview ? 'animate-spin' : ''}`} />
                      <span>Refresh</span>
                    </button>
                  </div>

                  {/* Search + Filter Bar */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative flex-1 max-w-md">
                      <Search className="absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                      <input
                        type="text"
                        value={inquirySearch}
                        onChange={(e) => setInquirySearch(e.target.value)}
                        placeholder="Search name, phone, car, event..."
                        className="w-full border border-white/15 bg-black py-2 pr-3 pl-9 font-mono text-xs text-white placeholder:text-zinc-600 focus:border-[#D91E2A] focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-wrap gap-1.5 border border-white/10 bg-[#050507] p-1">
                      {(['all', 'new', 'contacted', 'booked', 'archived'] as const).map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setInquiryFilter(status)}
                          className={`cursor-pointer px-3 py-1.5 font-mono text-[11px] font-semibold uppercase transition-colors ${
                            inquiryFilter === status
                              ? 'bg-[#D91E2A] text-white'
                              : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredInquiries.length === 0 ? (
                    <div className="border border-white/10 bg-[#050507] px-6 py-12 text-center font-mono text-xs text-zinc-500">
                      {overview && overview.inquiries.length > 0
                        ? 'No inquiries match your current search or filter.'
                        : 'No website inquiries yet. Once a visitor submits the booking form, it will appear here.'}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredInquiries.map((inq) => (
                        <div
                          key={inq.id}
                          className="border border-white/10 bg-[#050507] p-4 sm:p-5"
                        >
                          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                            <div className="min-w-0 space-y-1.5">
                              <div className="flex flex-wrap items-center gap-2.5">
                                <h4 className="font-display text-xl font-bold text-white uppercase">
                                  {inq.name}
                                </h4>
                                <span
                                  className={`border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${STATUS_BADGE_CLS[inq.status]}`}
                                >
                                  {inq.status}
                                </span>
                                <span className="font-mono text-[10px] text-zinc-500 tabular-nums">
                                  {formatDateTime(inq.createdAt)}
                                </span>
                              </div>

                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-zinc-300">
                                <span>
                                  <strong className="text-zinc-500">Car:</strong> {inq.machine}
                                </span>
                                <span>
                                  <strong className="text-zinc-500">Program:</strong> {inq.program}
                                </span>
                                <span>
                                  <strong className="text-zinc-500">Event:</strong>{' '}
                                  {inq.eventTarget}
                                </span>
                              </div>

                              {inq.notes && (
                                <p className="mt-2 border-l-2 border-[#D91E2A]/60 pl-3 text-sm text-zinc-300">
                                  {inq.notes}
                                </p>
                              )}
                            </div>

                            <div className="flex shrink-0 flex-wrap items-center gap-2">
                              <a
                                href={`tel:${inq.phone}`}
                                className="inline-flex items-center gap-1.5 border border-white/20 bg-black px-3 py-1.5 font-mono text-xs text-zinc-200 transition-colors hover:border-white/40 hover:text-white"
                              >
                                <Phone className="h-3.5 w-3.5 text-[#D91E2A]" />
                                <span className="tabular-nums">{inq.phone}</span>
                              </a>
                              <a
                                href={buildWaReplyHref(inq)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 bg-[#D91E2A] px-3 py-1.5 font-mono text-xs font-bold text-white uppercase transition-colors hover:bg-[#B81621]"
                              >
                                <MessageSquare className="h-3.5 w-3.5" />
                                <span>WhatsApp</span>
                              </a>
                              <select
                                aria-label={`Status for ${inq.name}`}
                                value={inq.status}
                                disabled={updatingInquiryId === inq.id}
                                onChange={(e) =>
                                  void handleUpdateInquiryStatus(
                                    inq.id,
                                    e.target.value as InquiryStatus
                                  )
                                }
                                className="border border-white/20 bg-black px-2.5 py-1.5 font-mono text-xs text-white uppercase focus:border-[#D91E2A] focus:outline-none"
                              >
                                <option value="new">New</option>
                                <option value="contacted">Contacted</option>
                                <option value="booked">Booked</option>
                                <option value="archived">Archived</option>
                              </select>
                              <button
                                type="button"
                                disabled={updatingInquiryId === inq.id}
                                onClick={() => void handleDeleteInquiry(inq.id)}
                                aria-label={`Delete inquiry from ${inq.name}`}
                                className="cursor-pointer border border-[#D91E2A]/40 bg-[#D91E2A]/10 p-1.5 text-red-300 transition-colors hover:bg-[#D91E2A] hover:text-white disabled:opacity-50"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* MILESTONES TAB */}
              {activeTab === 'milestones' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-2xl font-bold text-white uppercase">
                        Race Milestones &amp; Photography
                      </h3>
                      <p className="font-mono text-xs text-zinc-400">
                        Uploaded photos auto-crop to 16:9 landscape and publish live for all
                        visitors.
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
                      className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-[#D91E2A] px-4 py-2 font-mono text-xs font-bold text-white uppercase transition-colors hover:bg-[#B81621]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Milestone</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {milestones.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col justify-between gap-4 border border-white/10 bg-[#050507] p-4 sm:flex-row sm:items-center"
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
                            <span className="font-mono text-[10px] text-[#D91E2A] uppercase">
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
                            className="cursor-pointer border border-white/20 bg-white/[0.04] p-2 text-white transition-colors hover:border-white/40 hover:bg-white/10"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteMilestone(item.id)}
                            aria-label={`Delete ${item.title}`}
                            className="cursor-pointer border border-[#D91E2A]/40 bg-[#D91E2A]/10 p-2 text-red-300 transition-colors hover:bg-[#D91E2A] hover:text-white"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* RECORDS TAB */}
              {activeTab === 'records' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-2xl font-bold text-white uppercase">
                        Championship Records
                      </h3>
                      <p className="font-mono text-xs text-zinc-400">
                        Add or update headline stats, championship titles, and race honors.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingDialStep({
                          id: `record-${Date.now()}`,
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
                      className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-[#D91E2A] px-4 py-2 font-mono text-xs font-bold text-white uppercase transition-colors hover:bg-[#B81621]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Record</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {dialSteps.map((step) => (
                      <div
                        key={step.id}
                        className="flex flex-col justify-between gap-4 border border-white/10 bg-[#050507] p-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex min-w-0 items-center gap-4">
                          <div className="flex h-14 w-24 shrink-0 items-center justify-center border border-[#D91E2A]/40 bg-black px-2">
                            <span className="font-display text-xl leading-none font-extrabold text-[#D91E2A] italic tabular-nums">
                              {step.metricPrefix}
                              {step.metricNumber}
                              {step.metricSuffix}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <span className="font-mono text-[10px] text-zinc-400 uppercase">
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
                            className="cursor-pointer border border-white/20 bg-white/[0.04] p-2 text-white transition-colors hover:border-white/40 hover:bg-white/10"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteDialStep(step.id)}
                            aria-label={`Delete ${step.title}`}
                            className="cursor-pointer border border-[#D91E2A]/40 bg-[#D91E2A]/10 p-2 text-red-300 transition-colors hover:bg-[#D91E2A] hover:text-white"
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
                      <h3 className="font-display text-2xl font-bold text-white uppercase">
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
                      className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-[#D91E2A] px-4 py-2 font-mono text-xs font-bold text-white uppercase transition-colors hover:bg-[#B81621]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Machine</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {fleetMachines.map((car) => (
                      <div
                        key={car.id}
                        className="flex flex-col justify-between gap-4 border border-white/10 bg-[#050507] p-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex min-w-0 items-center gap-4">
                          <img
                            src={car.image}
                            alt={car.name}
                            className="h-14 w-24 shrink-0 border border-white/15 bg-black object-contain"
                          />
                          <div className="min-w-0">
                            <span className="font-mono text-[10px] text-[#D91E2A] uppercase">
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
                            className="cursor-pointer border border-white/20 bg-white/[0.04] p-2 text-white transition-colors hover:border-white/40 hover:bg-white/10"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteFleet(car.id)}
                            aria-label={`Delete ${car.name}`}
                            className="cursor-pointer border border-[#D91E2A]/40 bg-[#D91E2A]/10 p-2 text-red-300 transition-colors hover:bg-[#D91E2A] hover:text-white"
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
                      <h3 className="font-display text-2xl font-bold text-white uppercase">
                        Editable About Us Section
                      </h3>
                      <p className="font-mono text-xs text-zinc-400">
                        Update headings, paragraphs, team facts, and highlight pillars. Use **text**
                        for bold emphasis.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleSaveAbout}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-sm bg-[#D91E2A] px-5 py-2.5 font-mono text-xs font-bold text-white uppercase transition-colors hover:bg-[#B81621]"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Save About Us</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 border border-white/10 bg-[#050507] p-4 sm:grid-cols-2">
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

                  <div className="space-y-3 border border-white/10 bg-[#050507] p-4">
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
                        className="inline-flex cursor-pointer items-center gap-1 border border-white/20 px-2.5 py-1 font-mono text-[10px] text-zinc-200 uppercase hover:border-[#D91E2A]"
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
                          className="cursor-pointer border border-[#D91E2A]/40 bg-[#D91E2A]/10 p-2 text-red-300 hover:bg-[#D91E2A] hover:text-white"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3 border border-white/10 bg-[#050507] p-4">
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
                        className="inline-flex cursor-pointer items-center gap-1 border border-white/20 px-2.5 py-1 font-mono text-[10px] text-zinc-200 uppercase hover:border-[#D91E2A]"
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
                          className="flex cursor-pointer items-center justify-center border border-[#D91E2A]/40 bg-[#D91E2A]/10 p-2 text-red-300 hover:bg-[#D91E2A] hover:text-white sm:col-span-1"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3 border border-white/10 bg-[#050507] p-4">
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
                        className="inline-flex cursor-pointer items-center gap-1 border border-white/20 px-2.5 py-1 font-mono text-[10px] text-zinc-200 uppercase hover:border-[#D91E2A]"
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
                          Highlight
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
                          className="flex cursor-pointer items-center justify-center border border-[#D91E2A]/40 bg-[#D91E2A]/10 p-2 text-red-300 hover:bg-[#D91E2A] hover:text-white sm:col-span-1"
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
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden border border-white/20 bg-[#09090D]">
            <div className="flex items-center justify-between border-b border-white/10 bg-[#050507] px-5 py-3.5">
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

              <div className="space-y-3 border border-white/10 bg-[#050507] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] text-[#D91E2A] uppercase">
                    Landscape 16:9 Photos ({editingMilestone.photos.length})
                  </span>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 bg-[#D91E2A] px-3 py-1.5 font-mono text-[10px] font-bold text-white uppercase hover:bg-[#B81621]">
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
                    className="cursor-pointer border border-white/25 bg-white/10 px-2 py-2 font-mono text-[10px] font-bold text-white uppercase hover:border-[#D91E2A] sm:col-span-2"
                  >
                    Add URL
                  </button>
                </div>

                {editingMilestone.photos.length > 0 && (
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {editingMilestone.photos.map((photo, pIdx) => (
                      <div key={pIdx} className="relative border border-white/15 bg-black">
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
                          className="absolute top-1.5 right-1.5 cursor-pointer bg-black/80 p-1 text-red-300 hover:bg-[#D91E2A] hover:text-white"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                        <input
                          value={photo.caption}
                          onChange={(e) => {
                            const nextPhotos = editingMilestone.photos.map((item, i) =>
                              i === pIdx ? { ...item, caption: e.target.value } : item
                            );
                            setEditingMilestone({ ...editingMilestone, photos: nextPhotos });
                          }}
                          placeholder="Caption..."
                          className="w-full border-t border-white/10 bg-black px-2 py-1 font-mono text-[10px] text-zinc-300 placeholder:text-zinc-600 focus:border-[#D91E2A] focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-white/10 bg-[#050507] px-5 py-3.5">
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
                className="cursor-pointer rounded-sm bg-[#D91E2A] px-5 py-2 font-mono text-xs font-bold text-white uppercase hover:bg-[#B81621]"
              >
                Publish Milestone
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fleet Editor Sub-Modal */}
      {editingFleet && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm">
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden border border-white/20 bg-[#09090D]">
            <div className="flex items-center justify-between border-b border-white/10 bg-[#050507] px-5 py-3.5">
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

              <div className="flex flex-wrap items-center gap-3 border border-white/10 bg-[#050507] p-3">
                <img
                  src={editingFleet.image}
                  alt={editingFleet.name}
                  className="h-16 w-28 border border-white/15 bg-black object-contain"
                />
                <div className="flex-1 space-y-2">
                  <input
                    value={editingFleet.image}
                    onChange={(e) => setEditingFleet({ ...editingFleet, image: e.target.value })}
                    placeholder="Image path or URL"
                    className={INPUT_CLS}
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 border border-white/25 bg-white/10 px-3 py-1.5 font-mono text-[10px] font-bold text-white uppercase hover:border-[#D91E2A]">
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

            <div className="flex justify-end gap-3 border-t border-white/10 bg-[#050507] px-5 py-3.5">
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
                className="cursor-pointer rounded-sm bg-[#D91E2A] px-5 py-2 font-mono text-xs font-bold text-white uppercase hover:bg-[#B81621]"
              >
                Save Machine
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Championship Record Editor Sub-Modal */}
      {editingDialStep && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm">
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden border border-white/20 bg-[#09090D]">
            <div className="flex items-center justify-between border-b border-white/10 bg-[#050507] px-5 py-3.5">
              <h3 className="font-display text-xl font-bold text-white uppercase">
                Edit Championship Record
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

            <div className="flex justify-end gap-3 border-t border-white/10 bg-[#050507] px-5 py-3.5">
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
                className="cursor-pointer rounded-sm bg-[#D91E2A] px-5 py-2 font-mono text-xs font-bold text-white uppercase hover:bg-[#B81621]"
              >
                Save Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
