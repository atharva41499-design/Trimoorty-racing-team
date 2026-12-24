import crypto from 'crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours
const MAX_UNIQUE_HASHES = 50000;
const MAX_INQUIRIES = 1000;
const MAX_DAILY_DAYS = 30;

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

interface StoredAdminAuth {
  salt: string;
  hash: string;
  updatedAt: string;
}

interface PersistedContent {
  milestones?: unknown[];
  fleet?: unknown[];
  records?: unknown[];
  about?: Record<string, unknown>;
  updatedAt?: string;
}

interface StoreData {
  adminAuth: StoredAdminAuth | null;
  analytics: {
    totalVisits: number;
    uniqueVisitorHashes: string[];
    dailyUniqueHashes: Record<string, string[]>;
    dailyVisits: Record<string, DailyVisitBucket>;
    whatsappClicks: number;
    emailClicks: number;
    lastVisitAt: string | null;
  };
  inquiries: InquiryRecord[];
  content: PersistedContent;
}

function defaultStore(): StoreData {
  return {
    adminAuth: null,
    analytics: {
      totalVisits: 0,
      uniqueVisitorHashes: [],
      dailyUniqueHashes: {},
      dailyVisits: {},
      whatsappClicks: 0,
      emailClicks: 0,
      lastVisitAt: null,
    },
    inquiries: [],
    content: {},
  };
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadStore(): StoreData {
  ensureDataDir();
  if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid store path configuration.');
  }
  if (!fs.existsSync(STORE_PATH)) {
    return defaultStore();
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    const base = defaultStore();
    return {
      adminAuth:
        parsed.adminAuth &&
        typeof parsed.adminAuth.salt === 'string' &&
        typeof parsed.adminAuth.hash === 'string'
          ? parsed.adminAuth
          : null,
      analytics: {
        totalVisits:
          typeof parsed.analytics?.totalVisits === 'number' ? parsed.analytics.totalVisits : 0,
        uniqueVisitorHashes: Array.isArray(parsed.analytics?.uniqueVisitorHashes)
          ? parsed.analytics.uniqueVisitorHashes.filter((h): h is string => typeof h === 'string')
          : [],
        dailyUniqueHashes:
          parsed.analytics?.dailyUniqueHashes &&
          typeof parsed.analytics.dailyUniqueHashes === 'object'
            ? parsed.analytics.dailyUniqueHashes
            : {},
        dailyVisits:
          parsed.analytics?.dailyVisits && typeof parsed.analytics.dailyVisits === 'object'
            ? parsed.analytics.dailyVisits
            : {},
        whatsappClicks:
          typeof parsed.analytics?.whatsappClicks === 'number'
            ? parsed.analytics.whatsappClicks
            : 0,
        emailClicks:
          typeof parsed.analytics?.emailClicks === 'number' ? parsed.analytics.emailClicks : 0,
        lastVisitAt:
          typeof parsed.analytics?.lastVisitAt === 'string'
            ? parsed.analytics.lastVisitAt
            : null,
      },
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : base.inquiries,
      content:
        parsed.content && typeof parsed.content === 'object' ? parsed.content : base.content,
    };
  } catch {
    return defaultStore();
  }
}

let store: StoreData = loadStore();

function saveStore(): void {
  ensureDataDir();
  const tmpPath = path.resolve(DATA_DIR, `store.${process.pid}.${Date.now()}.tmp`);
  if (!tmpPath.startsWith(DATA_DIR + path.sep) || !STORE_PATH.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid store write path.');
  }
  fs.writeFileSync(tmpPath, JSON.stringify(store), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function pruneDailyBuckets(): void {
  const keys = Object.keys(store.analytics.dailyVisits).sort();
  if (keys.length > MAX_DAILY_DAYS) {
    const drop = keys.slice(0, keys.length - MAX_DAILY_DAYS);
    for (const k of drop) {
      delete store.analytics.dailyVisits[k];
      delete store.analytics.dailyUniqueHashes[k];
    }
  }
}

function getLastNDaysSeries(days = 14): DailyVisitBucket[] {
  const series: DailyVisitBucket[] = [];
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setUTCDate(today.getUTCDate() - i);
    const key = d.toISOString().slice(0, 10);
    const existing = store.analytics.dailyVisits[key];
    series.push({
      date: key,
      visits: existing?.visits ?? 0,
      unique: existing?.unique ?? 0,
    });
  }
  return series;
}

// Scrypt password hashing for server-stored admin password (used only when ADMIN_PASSWORD env var is unset).
function hashPasswordScrypt(password: string): Promise<{ salt: string; hash: string }> {
  const salt = crypto.randomBytes(16).toString('hex');
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, 64, (err, derived) => {
      if (err) return reject(err);
      resolve({ salt, hash: derived.toString('hex') });
    });
  });
}

function verifyPasswordScrypt(password: string, auth: StoredAdminAuth): Promise<boolean> {
  return new Promise((resolve) => {
    crypto.scrypt(password, auth.salt, 64, (err, derived) => {
      if (err) return resolve(false);
      try {
        const expected = Buffer.from(auth.hash, 'hex');
        if (expected.length !== derived.length) return resolve(false);
        resolve(crypto.timingSafeEqual(expected, derived));
      } catch {
        resolve(false);
      }
    });
  });
}

function getAdminAuthMode(): 'env' | 'claimed' | 'setup' {
  const envPass = process.env.ADMIN_PASSWORD;
  if (envPass && envPass.length > 0) return 'env';
  if (store.adminAuth) return 'claimed';
  return 'setup';
}

async function verifyAdminPassword(candidate: string): Promise<boolean> {
  if (typeof candidate !== 'string' || !candidate) return false;
  const envPass = process.env.ADMIN_PASSWORD;
  if (envPass && envPass.length > 0) {
    const a = crypto.createHash('sha256').update(candidate).digest();
    const b = crypto.createHash('sha256').update(envPass).digest();
    return crypto.timingSafeEqual(a, b);
  }
  if (!store.adminAuth) return false;
  return verifyPasswordScrypt(candidate, store.adminAuth);
}

function issueSessionToken(): string {
  const payload = JSON.stringify({ role: 'admin', exp: Date.now() + SESSION_TTL_MS });
  const encoded = Buffer.from(payload).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token: string | undefined): boolean {
  if (!token || !token.includes('.')) return false;
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return false;
  const expected = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function extractBearer(authHeader: string | undefined): string | undefined {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return undefined;
  return authHeader.slice(7).trim();
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearer(req.headers.authorization);
  if (!verifySessionToken(token)) {
    res.status(401).json({ ok: false, error: 'Unauthorized.' });
    return;
  }
  next();
}

// Lightweight per-IP sliding window rate limiter for public tracking / inquiry / login endpoints
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= maxRequests) return false;
  bucket.count += 1;
  return true;
}

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function isSafeMediaUrl(url: unknown): boolean {
  if (typeof url !== 'string' || !url.trim()) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  if (/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function sanitizeMilestonesInput(raw: unknown): unknown[] | null {
  if (!Array.isArray(raw)) return null;
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .slice(0, 100)
    .map((m) => ({
      id: cleanText(m.id, 80) || `milestone-${Date.now()}`,
      date: cleanText(m.date, 80),
      category: cleanText(m.category, 80) || 'Race Weekend',
      title: cleanText(m.title, 180),
      venue: cleanText(m.venue, 140),
      driver: cleanText(m.driver, 140),
      result: cleanText(m.result, 140),
      summary: cleanText(m.summary, 2000),
      highlights: Array.isArray(m.highlights)
        ? m.highlights.map((h) => cleanText(h, 400)).filter(Boolean).slice(0, 20)
        : [],
      sessionStats: Array.isArray(m.sessionStats)
        ? m.sessionStats
            .filter((s): s is Record<string, unknown> => Boolean(s) && typeof s === 'object')
            .slice(0, 12)
            .map((s) => ({
              label: cleanText(s.label, 60),
              value: cleanText(s.value, 60),
            }))
        : [],
      photos: Array.isArray(m.photos)
        ? m.photos
            .filter(
              (p): p is Record<string, unknown> =>
                Boolean(p) && typeof p === 'object' && isSafeMediaUrl(p.url)
            )
            .slice(0, 30)
            .map((p) => ({
              url: String(p.url).trim(),
              caption: cleanText(p.caption, 240),
            }))
        : [],
    }));
}

function sanitizeRecordsInput(raw: unknown): unknown[] | null {
  if (!Array.isArray(raw)) return null;
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .slice(0, 60)
    .map((d, idx) => ({
      id: cleanText(d.id, 80) || `record-${Date.now()}-${idx}`,
      stepCode: cleanText(d.stepCode, 10) || String(idx + 1).padStart(2, '0'),
      discipline:
        d.discipline === 'rally' || d.discipline === 'circuit' || d.discipline === 'tarmac'
          ? d.discipline
          : 'all',
      metricNumber: Number.isFinite(Number(d.metricNumber)) ? Number(d.metricNumber) : 0,
      metricPrefix: cleanText(d.metricPrefix, 24),
      metricSuffix: cleanText(d.metricSuffix, 24),
      gaugePercent: Math.min(Math.max(Number(d.gaugePercent) || 0, 0), 100),
      gaugeUnit: cleanText(d.gaugeUnit, 80),
      title: cleanText(d.title, 140),
      subtitle: cleanText(d.subtitle, 140),
      detail: cleanText(d.detail, 1200),
    }));
}

function sanitizeFleetInput(raw: unknown): unknown[] | null {
  if (!Array.isArray(raw)) return null;
  return raw
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) && typeof item === 'object' && isSafeMediaUrl(item.image)
    )
    .slice(0, 40)
    .map((f, idx) => {
      const hl =
        f.highlights && typeof f.highlights === 'object'
          ? (f.highlights as Record<string, unknown>)
          : {};
      return {
        id: cleanText(f.id, 80) || `car-${Date.now()}-${idx}`,
        index: cleanText(f.index, 10) || String(idx + 1).padStart(2, '0'),
        filterLabel: cleanText(f.filterLabel, 60),
        name: cleanText(f.name, 140),
        subtitle: cleanText(f.subtitle, 140),
        categoryLine: cleanText(f.categoryLine, 160),
        availability: cleanText(f.availability, 80),
        image: String(f.image).trim(),
        summary: cleanText(f.summary, 1000),
        highlights: {
          classSpec: cleanText(hl.classSpec, 80),
          primaryDisciplines: cleanText(hl.primaryDisciplines, 120),
          prepStandard: cleanText(hl.prepStandard, 120),
        },
        buildFocus: Array.isArray(f.buildFocus)
          ? f.buildFocus.map((x) => cleanText(x, 300)).filter(Boolean).slice(0, 12)
          : [],
        includedSupport: Array.isArray(f.includedSupport)
          ? f.includedSupport.map((x) => cleanText(x, 300)).filter(Boolean).slice(0, 12)
          : [],
        bookingOption: cleanText(f.bookingOption, 120) || cleanText(f.name, 120),
      };
    });
}

function sanitizeAboutInput(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== 'object') return null;
  const a = raw as Record<string, unknown>;
  return {
    eyebrow: cleanText(a.eyebrow, 80),
    headline: cleanText(a.headline, 160),
    locationBadge: cleanText(a.locationBadge, 80),
    sanctionBadge: cleanText(a.sanctionBadge, 80),
    leadParagraph: cleanText(a.leadParagraph, 1200),
    bodyParagraphs: Array.isArray(a.bodyParagraphs)
      ? a.bodyParagraphs.map((p) => cleanText(p, 1600)).filter(Boolean).slice(0, 10)
      : [],
    metaRows: Array.isArray(a.metaRows)
      ? a.metaRows
          .filter((r): r is Record<string, unknown> => Boolean(r) && typeof r === 'object')
          .slice(0, 12)
          .map((r, i) => ({
            id: cleanText(r.id, 60) || `meta-${i}`,
            label: cleanText(r.label, 60),
            value: cleanText(r.value, 140),
          }))
      : [],
    pillars: Array.isArray(a.pillars)
      ? a.pillars
          .filter((p): p is Record<string, unknown> => Boolean(p) && typeof p === 'object')
          .slice(0, 8)
          .map((p, i) => ({
            id: cleanText(p.id, 60) || `pillar-${i}`,
            title: cleanText(p.title, 80),
            subtitle: cleanText(p.subtitle, 120),
            accent: Boolean(p.accent),
          }))
      : [],
  };
}

function buildOverviewPayload() {
  const todayKey = getTodayKey();
  const todayBucket = store.analytics.dailyVisits[todayKey];
  const totalPhotos = Array.isArray(store.content.milestones)
    ? store.content.milestones.reduce<number>((sum, m) => {
        const photos = (m as { photos?: unknown[] }).photos;
        return sum + (Array.isArray(photos) ? photos.length : 0);
      }, 0)
    : null;

  return {
    analytics: {
      totalVisits: store.analytics.totalVisits,
      uniqueVisitors: store.analytics.uniqueVisitorHashes.length,
      todayVisits: todayBucket?.visits ?? 0,
      todayUnique: todayBucket?.unique ?? 0,
      totalInquiries: store.inquiries.length,
      newInquiries: store.inquiries.filter((i) => i.status === 'new').length,
      whatsappClicks: store.analytics.whatsappClicks,
      emailClicks: store.analytics.emailClicks,
      lastVisitAt: store.analytics.lastVisitAt,
      dailyVisits: getLastNDaysSeries(14),
    },
    inquiries: store.inquiries,
    contentStats: {
      milestones: Array.isArray(store.content.milestones)
        ? store.content.milestones.length
        : null,
      photos: totalPhotos,
      fleet: Array.isArray(store.content.fleet) ? store.content.fleet.length : null,
      records: Array.isArray(store.content.records) ? store.content.records.length : null,
    },
  };
}

function readCliArg(name: string): string | undefined {
  const idx = process.argv.indexOf(name);
  if (idx !== -1 && idx + 1 < process.argv.length) {
    return process.argv[idx + 1];
  }
  const prefix = `${name}=`;
  const inline = process.argv.find((arg) => arg.startsWith(prefix));
  return inline ? inline.slice(prefix.length) : undefined;
}

function resolvePort(): number {
  const cliPort = Number(readCliArg('--port'));
  if (Number.isInteger(cliPort) && cliPort > 0) return cliPort;

  const isProd = process.env.NODE_ENV === 'production';
  const envPort = Number(process.env.PORT);
  const nginxPort = Number(process.env.NGINX_PORT);
  const defaultAppPort = Number(process.env.DEFAULT_APP_PORT);

  if (isProd && Number.isInteger(envPort) && envPort > 0 && envPort !== nginxPort) {
    return envPort;
  }
  if (Number.isInteger(defaultAppPort) && defaultAppPort > 0) {
    return defaultAppPort;
  }
  if (Number.isInteger(envPort) && envPort > 0 && envPort !== nginxPort) {
    return envPort;
  }
  return 3000;
}

async function startServer() {
  const app = express();
  const PORT = resolvePort();
  const HOST = readCliArg('--host') || '0.0.0.0';
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, team: 'Trimoorty Racing Team' });
  });

  // Public content read (returns saved overrides if admin published updates)
  app.get('/api/content', (_req, res) => {
    res.json({
      ok: true,
      content: {
        milestones: store.content.milestones ?? null,
        fleet: store.content.fleet ?? null,
        records: store.content.records ?? null,
        about: store.content.about ?? null,
        updatedAt: store.content.updatedAt ?? null,
      },
    });
  });

  // Anonymous website visit tracking
  app.post('/api/analytics/visit', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`visit:${ip}`, 30, 60_000)) {
      res.status(429).json({ ok: false });
      return;
    }
    const rawVisitorId = cleanText(req.body?.visitorId, 128);
    const visitorHash = rawVisitorId
      ? crypto.createHash('sha256').update(rawVisitorId).digest('hex').slice(0, 24)
      : crypto.createHash('sha256').update(`${ip}:${Date.now()}`).digest('hex').slice(0, 24);

    const today = getTodayKey();
    store.analytics.totalVisits += 1;
    store.analytics.lastVisitAt = new Date().toISOString();

    if (!store.analytics.uniqueVisitorHashes.includes(visitorHash)) {
      store.analytics.uniqueVisitorHashes.push(visitorHash);
      if (store.analytics.uniqueVisitorHashes.length > MAX_UNIQUE_HASHES) {
        store.analytics.uniqueVisitorHashes =
          store.analytics.uniqueVisitorHashes.slice(-MAX_UNIQUE_HASHES);
      }
    }

    if (!store.analytics.dailyVisits[today]) {
      store.analytics.dailyVisits[today] = { date: today, visits: 0, unique: 0 };
    }
    if (!store.analytics.dailyUniqueHashes[today]) {
      store.analytics.dailyUniqueHashes[today] = [];
    }
    store.analytics.dailyVisits[today].visits += 1;
    if (!store.analytics.dailyUniqueHashes[today].includes(visitorHash)) {
      store.analytics.dailyUniqueHashes[today].push(visitorHash);
      store.analytics.dailyVisits[today].unique = store.analytics.dailyUniqueHashes[today].length;
    }
    pruneDailyBuckets();
    saveStore();

    res.json({ ok: true });
  });

  // Track direct WhatsApp / Email button clicks
  app.post('/api/analytics/contact-click', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`click:${ip}`, 20, 60_000)) {
      res.status(429).json({ ok: false });
      return;
    }
    const channel = req.body?.channel;
    if (channel === 'whatsapp') {
      store.analytics.whatsappClicks += 1;
      saveStore();
    } else if (channel === 'email') {
      store.analytics.emailClicks += 1;
      saveStore();
    }
    res.json({ ok: true });
  });

  // Public inquiry submission endpoint
  app.post('/api/inquiries', (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`inquiry:${ip}`, 10, 60_000)) {
      res.status(429).json({ ok: false, error: 'Too many inquiries submitted. Please try shortly.' });
      return;
    }

    const name = cleanText(req.body?.name, 120);
    const phone = cleanText(req.body?.phone, 32);
    const machine = cleanText(req.body?.machine, 120) || 'General Inquiry';
    const program = cleanText(req.body?.program, 120) || 'Arrive & Drive Seat';
    const eventTarget = cleanText(req.body?.eventTarget, 120) || 'Unspecified Event';
    const notes = cleanText(req.body?.notes, 1000);
    const rawChannel = req.body?.channel;
    const channel: InquiryRecord['channel'] =
      rawChannel === 'whatsapp' || rawChannel === 'email' ? rawChannel : 'form';

    if (name.length < 2) {
      res.status(400).json({ ok: false, error: 'Please enter your full name.' });
      return;
    }
    if (phone.replace(/\D/g, '').length < 8) {
      res.status(400).json({ ok: false, error: 'Please enter a valid phone number.' });
      return;
    }

    const record: InquiryRecord = {
      id: `inq-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      name,
      phone,
      machine,
      program,
      eventTarget,
      notes,
      channel,
      status: 'new',
      createdAt: new Date().toISOString(),
    };

    store.inquiries.unshift(record);
    if (store.inquiries.length > MAX_INQUIRIES) {
      store.inquiries = store.inquiries.slice(0, MAX_INQUIRIES);
    }
    saveStore();

    res.status(201).json({ ok: true, id: record.id });
  });

  // Admin auth status (tells login UI whether first-run setup is needed)
  app.get('/api/admin/status', (_req, res) => {
    const mode = getAdminAuthMode();
    res.json({ ok: true, configured: mode !== 'setup', mode });
  });

  // One-time first-run admin password setup (locked permanently once claimed or when ADMIN_PASSWORD env var is set)
  app.post('/api/admin/setup', async (req, res) => {
    const mode = getAdminAuthMode();
    if (mode !== 'setup') {
      res.status(403).json({ ok: false, error: 'Admin password is already configured.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 6) {
      res.status(400).json({ ok: false, error: 'Password must be at least 6 characters.' });
      return;
    }
    const hashed = await hashPasswordScrypt(password);
    store.adminAuth = { ...hashed, updatedAt: new Date().toISOString() };
    saveStore();
    const token = issueSessionToken();
    res.status(201).json({ ok: true, token, expiresInMs: SESSION_TTL_MS });
  });

  app.post('/api/admin/login', async (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(`login:${ip}`, 15, 60_000)) {
      res.status(429).json({ ok: false, error: 'Too many login attempts. Wait a minute.' });
      return;
    }
    if (getAdminAuthMode() === 'setup') {
      res.status(409).json({ ok: false, error: 'Set up an admin password first.', mode: 'setup' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const valid = await verifyAdminPassword(password);
    if (!valid) {
      res.status(401).json({ ok: false, error: 'Invalid credentials.' });
      return;
    }
    const token = issueSessionToken();
    res.json({ ok: true, token, expiresInMs: SESSION_TTL_MS });
  });

  app.get('/api/admin/verify', (req, res) => {
    const token = extractBearer(req.headers.authorization);
    if (!verifySessionToken(token)) {
      res.status(401).json({ ok: false });
      return;
    }
    res.json({ ok: true, mode: getAdminAuthMode() });
  });

  app.post('/api/admin/password', requireAdmin, async (req, res) => {
    if (getAdminAuthMode() === 'env') {
      res.status(400).json({
        ok: false,
        error: 'Password is managed by the ADMIN_PASSWORD environment variable.',
      });
      return;
    }
    const nextPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (nextPassword.length < 6) {
      res.status(400).json({ ok: false, error: 'New password must be at least 6 characters.' });
      return;
    }
    const hashed = await hashPasswordScrypt(nextPassword);
    store.adminAuth = { ...hashed, updatedAt: new Date().toISOString() };
    saveStore();
    res.json({ ok: true });
  });

  // Protected Admin Overview (visits, daily chart, inquiry stats, inquiry list)
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    res.json({ ok: true, ...buildOverviewPayload() });
  });

  app.patch('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const status = req.body?.status;
    if (
      status !== 'new' &&
      status !== 'contacted' &&
      status !== 'booked' &&
      status !== 'archived'
    ) {
      res.status(400).json({ ok: false, error: 'Invalid status.' });
      return;
    }
    const target = store.inquiries.find((i) => i.id === id);
    if (!target) {
      res.status(404).json({ ok: false, error: 'Inquiry not found.' });
      return;
    }
    target.status = status;
    saveStore();
    res.json({ ok: true, inquiry: target });
  });

  app.delete('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const { id } = req.params;
    const prevLen = store.inquiries.length;
    store.inquiries = store.inquiries.filter((i) => i.id !== id);
    if (store.inquiries.length === prevLen) {
      res.status(404).json({ ok: false, error: 'Inquiry not found.' });
      return;
    }
    saveStore();
    res.json({ ok: true });
  });

  // Protected Admin Content Persistence (shared across all site visitors)
  app.put('/api/admin/content', requireAdmin, (req, res) => {
    const body = req.body ?? {};
    if ('milestones' in body) {
      const sanitized = sanitizeMilestonesInput(body.milestones);
      if (!sanitized) {
        res.status(400).json({ ok: false, error: 'Invalid milestones payload.' });
        return;
      }
      store.content.milestones = sanitized;
    }
    if ('fleet' in body) {
      const sanitized = sanitizeFleetInput(body.fleet);
      if (!sanitized) {
        res.status(400).json({ ok: false, error: 'Invalid fleet payload.' });
        return;
      }
      store.content.fleet = sanitized;
    }
    if ('records' in body) {
      const sanitized = sanitizeRecordsInput(body.records);
      if (!sanitized) {
        res.status(400).json({ ok: false, error: 'Invalid records payload.' });
        return;
      }
      store.content.records = sanitized;
    }
    if ('about' in body) {
      const sanitized = sanitizeAboutInput(body.about);
      if (!sanitized) {
        res.status(400).json({ ok: false, error: 'Invalid about payload.' });
        return;
      }
      store.content.about = sanitized;
    }
    store.content.updatedAt = new Date().toISOString();
    saveStore();
    res.json({ ok: true, updatedAt: store.content.updatedAt });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = app.listen(PORT, HOST, () => {
    console.log(`Trimoorty Racing Team server running at http://${HOST}:${PORT}`);
  });
  server.on('error', (err: NodeJS.ErrnoException) => {
    console.error(`Server failed to bind on ${HOST}:${PORT}:`, err.message);
    process.exit(1);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
