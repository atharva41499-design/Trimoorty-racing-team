import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import type { RaceMachine } from '../data/fleetData';
import type { AboutContent, OrbitalDialStep, SeasonMilestoneEntry } from '../data/siteContent';

export type InquiryStatus = 'new' | 'contacted' | 'booked' | 'archived';

export interface InquiryRecord {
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

export interface DailyVisitBucket {
  date: string;
  visits: number;
  unique: number;
}

export interface OverviewPayload {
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

export const BOOTSTRAPPED_ADMIN_EMAIL = 'atharva41499@gmail.com';
const ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const PHONE_REGEX = /^[0-9+()\-\s]{8,32}$/;

function sanitizeId(raw: string, fallbackPrefix = 'item'): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100);
  return cleaned && ID_REGEX.test(cleaned)
    ? cleaned
    : `${fallbackPrefix}-${Date.now().toString(36)}`;
}

function getDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function makeClientId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${rand}`.slice(0, 64);
}

function toIsoString(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return new Date().toISOString();
}

export async function checkIsAdminUser(): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL) return true;
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch (error) {
    // Non-admins reading their own missing doc may fail only if rules deny; safely return false
    console.warn('Admin check notice:', path, error);
    return false;
  }
}

// --- Public Site Content Loading ---
export async function fetchPublishedContent(): Promise<{
  milestones: SeasonMilestoneEntry[] | null;
  fleet: RaceMachine[] | null;
  records: OrbitalDialStep[] | null;
  about: AboutContent | null;
}> {
  let milestones: SeasonMilestoneEntry[] | null = null;
  let fleet: RaceMachine[] | null = null;
  let records: OrbitalDialStep[] | null = null;
  let about: AboutContent | null = null;

  try {
    const msQuery = query(collection(db, 'milestones'), orderBy('order', 'asc'), limit(40));
    const msSnap = await getDocs(msQuery);
    if (!msSnap.empty) {
      milestones = msSnap.docs.map((d) => {
        const data = d.data();
        return {
          id: String(data.id || d.id),
          date: String(data.date || ''),
          category: String(data.category || ''),
          title: String(data.title || ''),
          venue: String(data.venue || ''),
          driver: String(data.driver || ''),
          result: String(data.result || ''),
          summary: String(data.summary || ''),
          highlights: Array.isArray(data.highlights) ? data.highlights.map(String) : [],
          sessionStats: Array.isArray(data.sessionStats)
            ? data.sessionStats.map((s) => ({
                label: String(s?.label || ''),
                value: String(s?.value || ''),
              }))
            : [],
          photos: Array.isArray(data.photos)
            ? data.photos.map((p) => ({
                url: String(p?.url || ''),
                caption: String(p?.caption || ''),
              }))
            : [],
        };
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'milestones');
  }

  try {
    const [fleetSnap, recordsSnap, aboutSnap] = await Promise.all([
      getDoc(doc(db, 'siteContent', 'fleet')),
      getDoc(doc(db, 'siteContent', 'records')),
      getDoc(doc(db, 'siteContent', 'about')),
    ]);
    if (fleetSnap.exists() && Array.isArray(fleetSnap.data().items)) {
      fleet = fleetSnap.data().items as RaceMachine[];
    }
    if (recordsSnap.exists() && Array.isArray(recordsSnap.data().items)) {
      records = recordsSnap.data().items as OrbitalDialStep[];
    }
    if (aboutSnap.exists() && aboutSnap.data().about && typeof aboutSnap.data().about === 'object') {
      about = aboutSnap.data().about as AboutContent;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'siteContent');
  }

  return { milestones, fleet, records, about };
}

// --- Public Analytics Events (Create-Only) ---
export async function recordSiteVisit(visitorHash: string, isFirstVisit: boolean): Promise<void> {
  const safeHash = visitorHash.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  if (safeHash.length < 8) return;
  const visitId = makeClientId('vis');
  const path = `siteVisits/${visitId}`;
  try {
    await setDoc(doc(db, 'siteVisits', visitId), {
      visitorHash: safeHash,
      date: getDateKey(),
      isFirstVisit: Boolean(isFirstVisit),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function recordContactClick(channel: 'whatsapp' | 'email'): Promise<void> {
  const clickId = makeClientId('clk');
  const path = `contactClicks/${clickId}`;
  try {
    await setDoc(doc(db, 'contactClicks', clickId), {
      channel,
      date: getDateKey(),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// --- Public Inquiry Submission ---
export async function submitBookingInquiry(input: {
  name: string;
  phone: string;
  machine: string;
  program: string;
  eventTarget: string;
  notes: string;
  channel: 'form' | 'whatsapp' | 'email';
}): Promise<string> {
  const name = input.name.trim().slice(0, 100);
  const phone = input.phone.trim().slice(0, 32);
  if (name.length < 2) throw new Error('Please enter your full name.');
  if (!PHONE_REGEX.test(phone)) throw new Error('Please enter a valid phone or WhatsApp number.');

  const inquiryId = makeClientId('inq');
  const path = `inquiries/${inquiryId}`;
  try {
    await setDoc(doc(db, 'inquiries', inquiryId), {
      name,
      phone,
      machine: input.machine.trim().slice(0, 120) || 'General Inquiry',
      program: input.program.trim().slice(0, 120) || 'Arrive & Drive Seat',
      eventTarget: input.eventTarget.trim().slice(0, 120) || 'Upcoming Event',
      notes: input.notes.trim().slice(0, 1000),
      channel: input.channel,
      status: 'new',
      createdAt: serverTimestamp(),
    });
    return inquiryId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// --- Admin Overview & Inquiries ---
export async function fetchAdminOverview(): Promise<OverviewPayload> {
  const todayKey = getDateKey();
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  start.setUTCDate(start.getUTCDate() - 13);
  const startKey = getDateKey(start);

  const dayKeys: string[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setUTCHours(0, 0, 0, 0);
    d.setUTCDate(d.getUTCDate() - i);
    dayKeys.push(getDateKey(d));
  }

  let totalVisits = 0;
  let uniqueVisitors = 0;
  let whatsappClicks = 0;
  let emailClicks = 0;
  let lastVisitAt: string | null = null;
  const dailyMap = new Map<string, { visits: number; uniqueSet: Set<string> }>();
  dayKeys.forEach((k) => dailyMap.set(k, { visits: 0, uniqueSet: new Set() }));

  try {
    const [totalSnap, uniqueSnap, waSnap, emailSnap, recentVisitsSnap] = await Promise.all([
      getCountFromServer(collection(db, 'siteVisits')),
      getCountFromServer(query(collection(db, 'siteVisits'), where('isFirstVisit', '==', true))),
      getCountFromServer(query(collection(db, 'contactClicks'), where('channel', '==', 'whatsapp'))),
      getCountFromServer(query(collection(db, 'contactClicks'), where('channel', '==', 'email'))),
      getDocs(
        query(
          collection(db, 'siteVisits'),
          where('date', '>=', startKey),
          orderBy('date', 'desc'),
          limit(1000)
        )
      ),
    ]);

    totalVisits = totalSnap.data().count;
    uniqueVisitors = uniqueSnap.data().count;
    whatsappClicks = waSnap.data().count;
    emailClicks = emailSnap.data().count;

    let latestMs = 0;
    recentVisitsSnap.forEach((snap) => {
      const data = snap.data();
      const dateStr = typeof data.date === 'string' ? data.date : '';
      const bucket = dailyMap.get(dateStr);
      if (bucket) {
        bucket.visits += 1;
        if (typeof data.visitorHash === 'string') {
          bucket.uniqueSet.add(data.visitorHash);
        }
      }
      if (data.createdAt instanceof Timestamp) {
        const ms = data.createdAt.toMillis();
        if (ms > latestMs) {
          latestMs = ms;
          lastVisitAt = data.createdAt.toDate().toISOString();
        }
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'siteVisits');
  }

  let inquiries: InquiryRecord[] = [];
  try {
    const inqSnap = await getDocs(
      query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(200))
    );
    inquiries = inqSnap.docs.map((snap) => {
      const d = snap.data();
      const st = d.status;
      const status: InquiryStatus =
        st === 'contacted' || st === 'booked' || st === 'archived' ? st : 'new';
      const ch = d.channel;
      const channel: 'form' | 'whatsapp' | 'email' =
        ch === 'whatsapp' || ch === 'email' ? ch : 'form';
      return {
        id: snap.id,
        name: String(d.name || ''),
        phone: String(d.phone || ''),
        machine: String(d.machine || ''),
        program: String(d.program || ''),
        eventTarget: String(d.eventTarget || ''),
        notes: String(d.notes || ''),
        channel,
        status,
        createdAt: toIsoString(d.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'inquiries');
  }

  const dailyVisits: DailyVisitBucket[] = dayKeys.map((date) => {
    const bucket = dailyMap.get(date);
    return {
      date,
      visits: bucket?.visits ?? 0,
      unique: bucket?.uniqueSet.size ?? 0,
    };
  });
  const todayBucket = dailyMap.get(todayKey);

  return {
    analytics: {
      totalVisits,
      uniqueVisitors,
      todayVisits: todayBucket?.visits ?? 0,
      todayUnique: todayBucket?.uniqueSet.size ?? 0,
      totalInquiries: inquiries.length,
      newInquiries: inquiries.filter((i) => i.status === 'new').length,
      whatsappClicks,
      emailClicks,
      lastVisitAt,
      dailyVisits,
    },
    inquiries,
    contentStats: {
      milestones: null,
      photos: null,
      fleet: null,
      records: null,
    },
  };
}

export async function updateInquiryStatusDoc(id: string, status: InquiryStatus): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await updateDoc(doc(db, 'inquiries', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiryDoc(id: string): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await deleteDoc(doc(db, 'inquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Admin Content Publishing ---
export async function publishSiteContent(patch: {
  milestones?: SeasonMilestoneEntry[];
  fleet?: RaceMachine[];
  records?: OrbitalDialStep[];
  about?: AboutContent;
}): Promise<void> {
  if (patch.milestones) {
    try {
      const existingSnap = await getDocs(query(collection(db, 'milestones'), limit(40)));
      const nextIds = new Set(patch.milestones.slice(0, 40).map((m) => sanitizeId(m.id, 'ms')));
      const batch = writeBatch(db);

      // Delete removed milestone docs
      existingSnap.forEach((docSnap) => {
        if (!nextIds.has(docSnap.id)) {
          batch.delete(docSnap.ref);
        }
      });

      // Upsert each milestone as its own document (keeps every doc safely under Firestore 1MB cap)
      patch.milestones.slice(0, 40).forEach((m, index) => {
        const safeId = sanitizeId(m.id, 'ms');
        const payload = {
          id: safeId,
          order: index,
          date: String(m.date || '').slice(0, 80),
          category: String(m.category || '').slice(0, 100),
          title: String(m.title || 'Untitled Milestone').slice(0, 180),
          venue: String(m.venue || '').slice(0, 160),
          driver: String(m.driver || '').slice(0, 120),
          result: String(m.result || '').slice(0, 160),
          summary: String(m.summary || '').slice(0, 2000),
          highlights: (Array.isArray(m.highlights) ? m.highlights : [])
            .slice(0, 15)
            .map((h) => String(h).slice(0, 400)),
          sessionStats: (Array.isArray(m.sessionStats) ? m.sessionStats : [])
            .slice(0, 12)
            .map((s) => ({
              label: String(s.label || '').slice(0, 60),
              value: String(s.value || '').slice(0, 80),
            })),
          photos: (Array.isArray(m.photos) ? m.photos : [])
            .slice(0, 12)
            .map((p) => ({
              url: String(p.url || ''),
              caption: String(p.caption || '').slice(0, 240),
            })),
          updatedAt: serverTimestamp(),
        };

        const approxBytes = JSON.stringify(payload).length;
        if (approxBytes > 900_000) {
          throw new Error(
            `Milestone "${payload.title}" has too much embedded photo data for Firestore (max ~900KB per milestone). Remove a photo or paste an image URL instead.`
          );
        }

        batch.set(doc(db, 'milestones', safeId), payload);
      });

      await batch.commit();
    } catch (error) {
      if (error instanceof Error && error.message.includes('too much embedded photo data')) {
        throw error;
      }
      handleFirestoreError(error, OperationType.WRITE, 'milestones');
    }
  }

  if (patch.fleet) {
    try {
      await setDoc(doc(db, 'siteContent', 'fleet'), {
        items: patch.fleet.slice(0, 40),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'siteContent/fleet');
    }
  }

  if (patch.records) {
    try {
      await setDoc(doc(db, 'siteContent', 'records'), {
        items: patch.records.slice(0, 40),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'siteContent/records');
    }
  }

  if (patch.about) {
    try {
      await setDoc(doc(db, 'siteContent', 'about'), {
        about: patch.about,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'siteContent/about');
    }
  }
}
