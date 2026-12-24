import { FLEET_MACHINES, type RaceMachine } from './fleetData';

export interface MilestonePhoto {
  url: string;
  caption: string;
}

export interface SeasonMilestoneEntry {
  id: string;
  date: string;
  category: string;
  title: string;
  venue: string;
  driver: string;
  result: string;
  summary: string;
  highlights: string[];
  sessionStats: { label: string; value: string }[];
  photos: MilestonePhoto[];
}

export interface AboutMetaRow {
  id: string;
  label: string;
  value: string;
}

export interface OrbitalDialStep {
  id: string;
  stepCode: string;
  discipline: 'rally' | 'circuit' | 'tarmac' | 'all';
  metricNumber: number;
  metricPrefix: string;
  metricSuffix: string;
  gaugePercent: number;
  gaugeUnit: string;
  title: string;
  subtitle: string;
  detail: string;
}

export interface AboutPillar {
  id: string;
  title: string;
  subtitle: string;
  accent: boolean;
}

export interface AboutContent {
  eyebrow: string;
  headline: string;
  locationBadge: string;
  sanctionBadge: string;
  leadParagraph: string;
  bodyParagraphs: string[];
  metaRows: AboutMetaRow[];
  pillars: AboutPillar[];
}

export const INITIAL_MILESTONES: SeasonMilestoneEntry[] = [
  {
    id: 'dec-2026-season-finale',
    date: 'December 2026',
    category: 'INCRC · Season Finale',
    title: 'Engine Swap Resilience & P5 Season Finale Comeback',
    venue: 'Kari Motor Speedway, Coimbatore',
    driver: 'Vineet Mane · #24',
    result: 'P5 Finish · Q: P19 → R3: P5',
    summary:
      'A weekend that tested resilience, adaptability, and tactical decision-making. Starting on the back foot with a new engine lacking pace, the team made the decisive call after Race 1 on Saturday to switch back to the proven engine—unlocking instant speed and a clean comeback charge to P5.',
    highlights: [
      'After Race 1 on Saturday, switched back from the struggling new engine to the proven unit—restoring outright pace immediately.',
      'Stayed out of trouble, executed consistent lap times, and capitalized on every overtake opportunity across three races.',
      'Closed out the year on a high—proving racing is as much about smart decisions and adaptability as raw speed.',
    ],
    sessionStats: [
      { label: 'Qualifying', value: 'P19' },
      { label: 'Race 1', value: 'P19 → P13' },
      { label: 'Race 2', value: 'Pit → P10' },
      { label: 'Race 3', value: 'P13 → P5' },
    ],
    photos: [
      {
        url: '/assets/milestones/finale-portrait.jpg',
        caption: 'Vineet Mane (#24) — focused inside the garage before the season finale charge',
      },
      {
        url: '/assets/milestones/finale-finish.jpg',
        caption: 'Race 1 photo finish — #24 side-by-side with #28 under the checkered flag',
      },
      {
        url: '/assets/milestones/finale-lead.jpg',
        caption: 'Vineet Mane (#24) leading the pack through the corner ahead of #25',
      },
      {
        url: '/assets/milestones/finale-battle.jpg',
        caption: 'Wheel-to-wheel battle with #27 along the JK Tyre CTR curbs',
      },
      {
        url: '/assets/milestones/finale-speed.jpg',
        caption: 'High-speed run down the main straight at Kari Motor Speedway',
      },
    ],
  },
  {
    id: 'nov-2026-round2',
    date: 'November 28, 2026',
    category: 'INCRC · Round 2',
    title: 'Round 2 · CTR JK Tyre FMSCI Championship',
    venue: 'Kari Motor Speedway, Coimbatore',
    driver: 'Vineet Mane · #24',
    result: 'Q: P12 · R1: P11 · R2: DNF',
    summary:
      'Strong competitive pace for solid points contention at Round 2 alongside Trimoorty Racing Team Media × Delta Speeds. Mechanical hurdles in Race 1 and Turn 1 contact plus a safety-car restart brake failure in Race 2 ended the weekend early, building crucial data for the finale comeback.',
    highlights: [
      'Demonstrated midfield pace throughout qualifying to start P12.',
      'Straight-line speed issue in Race 1 limited overtaking opportunities, finishing P11.',
      'Turn 1 contact forced a wide run in Race 2, followed by brake failure on the safety-car restart.',
    ],
    sessionStats: [
      { label: 'Qualifying', value: 'P12' },
      { label: 'Race 1', value: 'P11' },
      { label: 'Race 2', value: 'DNF' },
    ],
    photos: [
      {
        url: '/assets/milestones/r2-kari.jpg',
        caption: 'Car #24 carving past the pit tower during Round 2 at Kari Motor Speedway',
      },
    ],
  },
  {
    id: 'oct-2026-round1',
    date: 'October 26–30, 2026',
    category: 'INCRC · Novice Cup 1300',
    title: 'Double Points Finish on Formula LGBF1300 Debut',
    venue: 'Kari Motor Speedway, Coimbatore',
    driver: 'Vineet Mane · #24 (Mentor: Ankur Mirkale)',
    result: 'Q: P14 → P6 & P6',
    summary:
      'Recovering from dengue just one week prior to lights out, **Vineet Mane** delivered a gritty single-seater debut with the 5-driver Delta Speeds squad (#24, #28, #71)—charging from P14 to consecutive P6 points-scoring finishes in both races.',
    highlights: [
      'Competed alongside the 5-driver Delta Speeds F1300 grid under mentor Ankur Mirkale.',
      'Gained 8 positions in Race 1 from P14 qualifying to P6 at the flag.',
      'Backed it up with a composed second P6 finish in Race 2 for double championship points.',
    ],
    sessionStats: [
      { label: 'Qualifying', value: 'P14' },
      { label: 'Race 1', value: 'P6' },
      { label: 'Race 2', value: 'P6' },
    ],
    photos: [
      {
        url: '/assets/milestones/r1-paddock.jpg',
        caption: 'Delta Speeds Formula LGBF1300 lineup (#28, #24, #71) in the Kari pit lane',
      },
      {
        url: '/assets/milestones/r1-crew.jpg',
        caption: 'Grid preparation on car #24 with pit crew moments before lights out',
      },
    ],
  },
  {
    id: 'oct-2026-dirt-drag',
    date: 'October 6–7, 2026',
    category: 'Official Event Partner',
    title: 'Dirt Drag 2026 — Aamby Valley Air Strip',
    venue: 'Aamby Valley Air Strip',
    driver: 'Trimoorty Racing Team',
    result: 'Powered By Partner · 4×4 & 2×4 Podiums',
    summary:
      'Official "Powered By" partner for Dirt Drag 2026 at Aamby Valley Air Strip—presented by Elite Octane Inc. and organized by Deccan Motorsports Club—celebrating podium winners across competitive 4×4 and 2×4 off-road drag classes.',
    highlights: [
      'Featured prominently as Official Powered By partner on the championship podium backdrop.',
      'Supported Maharashtra motorsport community growth alongside Elite Octane Inc. and Deccan Motorsports Club.',
      'Full 4×4 and 2×4 off-road drag shootout contested over two days at the airstrip.',
    ],
    sessionStats: [
      { label: 'Classes', value: '4×4 & 2×4' },
      { label: 'Role', value: 'Powered By' },
    ],
    photos: [
      {
        url: '/assets/milestones/dirt-drag-podium.jpg',
        caption: 'Dirt Drag 2026 podium presentation featuring Trimoorty Racing Team banner',
      },
    ],
  },
];

export const INITIAL_ABOUT_CONTENT: AboutContent = {
  eyebrow: 'About The Team',
  headline: 'Pune Motorsport Operations & Tuning',
  locationBadge: 'Pune, Maharashtra',
  sanctionBadge: 'FMSCI Motorsport',
  leadParagraph:
    'Trimoorty Racing Team operates out of Pune, Maharashtra—competing across FMSCI rallies, hill climbs, autocross, tarmac sprints, off-road dirt drags, and national open-wheel Formula LGBF1300 grids.',
  bodyParagraphs: [
    'Recognized as **3× INRC Champions** and winners of **The Late M.R. Rajkumar Memorial Tuner Trophy** at Precision Play II in Pune (with Aditya Mahale sweeping Fastest Overall 4W and Fastest Amateur), our garage pairs championship-caliber tuning with full race-weekend execution.',
    'On the national circuit, the team actively campaigns the CTR JK Tyre FMSCI INCRC Novice Cup 1300 at Kari Motor Speedway alongside Delta Speeds—fielding #24 Vineet Mane under mentor Ankur Mirkale, running Trimoorty Racing Team Media × Delta Speeds, and serving as the official "Powered By" partner for Dirt Drag 2026 at Aamby Valley Air Strip.',
  ],
  metaRows: [
    { id: 'drivers', label: 'Drivers', value: 'Aditya Mahale · Vineet Mane' },
    { id: 'disciplines', label: 'Disciplines', value: 'Rally · Sprint · Formula · Drag' },
    { id: 'trophy', label: 'Tuner Trophy', value: 'Late M.R. Rajkumar Memorial' },
  ],
  pillars: [
    {
      id: 'tuning',
      title: 'Performance Tuning',
      subtitle: 'INAC 3 · Stage 2 · Tuner Trophy',
      accent: false,
    },
    {
      id: 'formula',
      title: 'Delta Speeds · F1300',
      subtitle: 'INCRC Novice Cup 1300 & Media',
      accent: false,
    },
    {
      id: 'events',
      title: 'Dirt Drag & FMSCI',
      subtitle: 'Aamby Valley · Kari · Khadakwasla',
      accent: true,
    },
  ],
};

export const INITIAL_DIAL_STEPS: OrbitalDialStep[] = [
  {
    id: 'dial-fmsci-podiums',
    stepCode: '01',
    discipline: 'all',
    metricNumber: 100,
    metricPrefix: '',
    metricSuffix: '+',
    gaugePercent: 100,
    gaugeUnit: 'FMSCI PODIUMS',
    title: 'FMSCI Podium Finishes',
    subtitle: 'Rally · Hill Climb · Autocross · Circuit',
    detail:
      'Over 100 official FMSCI podium finishes earned across national rallies, hill climbs, autocross, sprint rounds, and circuit championships.',
  },
  {
    id: 'dial-inrc-titles',
    stepCode: '02',
    discipline: 'rally',
    metricNumber: 3,
    metricPrefix: '',
    metricSuffix: '×',
    gaugePercent: 75,
    gaugeUnit: 'INRC TITLES (1 · 2 · 3)',
    title: 'INRC National Champion',
    subtitle: 'Indian National Rally Championship',
    detail:
      'Three-time Indian National Rally Championship titles—proven pace and mechanical reliability under extreme rally stage conditions.',
  },
  {
    id: 'dial-incrc-debut',
    stepCode: '03',
    discipline: 'circuit',
    metricNumber: 6,
    metricPrefix: 'P',
    metricSuffix: ' × 2',
    gaugePercent: 60,
    gaugeUnit: 'P14 GRID → DOUBLE P6',
    title: '2026 INCRC Novice Cup 1300',
    subtitle: 'Kari Motor Speedway · Delta Speeds #24',
    detail:
      'Competed in the 2026 CTR JK Tyre FMSCI INCRC with Delta Speeds—Vineet Mane (#24), mentored by Ankur Mirkale, charged from P14 to double P6 finishes on debut.',
  },
  {
    id: 'dial-finale-p5',
    stepCode: '04',
    discipline: 'circuit',
    metricNumber: 5,
    metricPrefix: 'P',
    metricSuffix: '',
    gaugePercent: 88,
    gaugeUnit: 'Q: P19 → R3: P5 COMEBACK',
    title: 'Season Finale Top-5 Surge',
    subtitle: 'Dec 2026 · Kari Motor Speedway',
    detail:
      'Switched back to the proven engine after Race 1 Saturday—Vineet Mane climbed from P19 qualifying through P13 and Pitlane-to-P10 to clinch a stellar P5 finish.',
  },
  {
    id: 'dial-precision-play',
    stepCode: '05',
    discipline: 'tarmac',
    metricNumber: 1,
    metricPrefix: 'P',
    metricSuffix: ' OVERALL',
    gaugePercent: 94,
    gaugeUnit: 'FASTEST 4W + TUNER TROPHY',
    title: 'Precision Play II — Overall Sweep',
    subtitle: 'April 5, 2025 · Khadakwasla Hill, Pune',
    detail:
      'Won The Late M.R. Rajkumar Memorial Tuner Trophy (4W) while Aditya Mahale swept Fastest Overall (4W) and Fastest Amateur representing Trimoorty Racing.',
  },
  {
    id: 'dial-dirt-drag',
    stepCode: '06',
    discipline: 'tarmac',
    metricNumber: 2026,
    metricPrefix: '',
    metricSuffix: '',
    gaugePercent: 48,
    gaugeUnit: '4×4 & 2×4 DIRT DRAG PARTNER',
    title: 'Dirt Drag 2026 · Official Partner',
    subtitle: 'Oct 6–7, 2026 · Aamby Valley Air Strip',
    detail:
      'Official Powered By partner for Dirt Drag 2026 at Aamby Valley Air Strip—presented by Elite Octane Inc. and organized by Deccan Motorsports Club.',
  },
];

// Versioned storage keys prevent stale incompatible schemas from crashing the UI.
export const STORAGE_KEYS = {
  fleet: 'trimoorty_fleet_v5',
  milestones: 'trimoorty_milestones_v2',
  about: 'trimoorty_about_v4',
  dialSteps: 'trimoorty_dial_steps_v1',
  adminToken: 'trimoorty_admin_token',
};

const LEGACY_KEYS = [
  'trimoorty_fleet',
  'trimoorty_fleet_v2',
  'trimoorty_fleet_v3',
  'trimoorty_fleet_v4',
  'trimoorty_milestones',
  'trimoorty_about',
  'trimoorty_about_v2',
  'trimoorty_about_v3',
];

export function clearLegacyStorage(): void {
  try {
    for (const key of LEGACY_KEYS) {
      localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage access errors in restricted contexts
  }
}

export function loadFleetFromStorage(): RaceMachine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.fleet);
    if (!raw) return FLEET_MACHINES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return FLEET_MACHINES;
    const valid = parsed.filter(
      (m): m is RaceMachine =>
        Boolean(m) &&
        typeof m.id === 'string' &&
        typeof m.name === 'string' &&
        typeof m.summary === 'string' &&
        typeof m.image === 'string' &&
        Boolean(m.highlights) &&
        Array.isArray(m.buildFocus) &&
        Array.isArray(m.includedSupport)
    );
    return valid.length > 0 ? valid : FLEET_MACHINES;
  } catch {
    return FLEET_MACHINES;
  }
}

export function loadMilestonesFromStorage(): SeasonMilestoneEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.milestones);
    if (!raw) return INITIAL_MILESTONES;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_MILESTONES;
    const valid: SeasonMilestoneEntry[] = parsed
      .filter(
        (m) =>
          Boolean(m) &&
          typeof m.id === 'string' &&
          typeof m.title === 'string' &&
          typeof m.summary === 'string' &&
          !JSON.stringify(m.photos || []).includes('Screenshot_20261219-065656')
      )
      .map((m) => ({
        id: String(m.id),
        date: typeof m.date === 'string' ? m.date : '',
        category: typeof m.category === 'string' ? m.category : 'Race Milestone',
        title: String(m.title),
        venue: typeof m.venue === 'string' ? m.venue : '',
        driver: typeof m.driver === 'string' ? m.driver : '',
        result: typeof m.result === 'string' ? m.result : '',
        summary: String(m.summary),
        highlights: Array.isArray(m.highlights)
          ? m.highlights.filter((x: unknown): x is string => typeof x === 'string')
          : [],
        sessionStats: Array.isArray(m.sessionStats)
          ? m.sessionStats.filter(
              (s: unknown): s is { label: string; value: string } =>
                Boolean(s) &&
                typeof (s as { label?: unknown }).label === 'string' &&
                typeof (s as { value?: unknown }).value === 'string'
            )
          : [],
        photos: Array.isArray(m.photos)
          ? m.photos.filter(
              (p: unknown): p is MilestonePhoto =>
                Boolean(p) &&
                typeof (p as { url?: unknown }).url === 'string' &&
                typeof (p as { caption?: unknown }).caption === 'string'
            )
          : [],
      }));
    return valid.length > 0 ? valid : INITIAL_MILESTONES;
  } catch {
    return INITIAL_MILESTONES;
  }
}

export function loadAboutFromStorage(): AboutContent {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.about);
    if (!raw) return INITIAL_ABOUT_CONTENT;
    const parsed = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof parsed.headline !== 'string' ||
      typeof parsed.leadParagraph !== 'string'
    ) {
      return INITIAL_ABOUT_CONTENT;
    }
    return {
      eyebrow: typeof parsed.eyebrow === 'string' ? parsed.eyebrow : INITIAL_ABOUT_CONTENT.eyebrow,
      headline: parsed.headline,
      locationBadge:
        typeof parsed.locationBadge === 'string'
          ? parsed.locationBadge
          : INITIAL_ABOUT_CONTENT.locationBadge,
      sanctionBadge:
        typeof parsed.sanctionBadge === 'string'
          ? parsed.sanctionBadge
          : INITIAL_ABOUT_CONTENT.sanctionBadge,
      leadParagraph: parsed.leadParagraph,
      bodyParagraphs: Array.isArray(parsed.bodyParagraphs)
        ? parsed.bodyParagraphs.filter((p: unknown): p is string => typeof p === 'string')
        : INITIAL_ABOUT_CONTENT.bodyParagraphs,
      metaRows: Array.isArray(parsed.metaRows)
        ? parsed.metaRows.filter(
            (r: unknown): r is AboutMetaRow =>
              Boolean(r) &&
              typeof (r as { label?: unknown }).label === 'string' &&
              typeof (r as { value?: unknown }).value === 'string'
          )
        : INITIAL_ABOUT_CONTENT.metaRows,
      pillars: Array.isArray(parsed.pillars)
        ? parsed.pillars.filter(
            (p: unknown): p is AboutPillar =>
              Boolean(p) &&
              typeof (p as { title?: unknown }).title === 'string' &&
              typeof (p as { subtitle?: unknown }).subtitle === 'string'
          )
        : INITIAL_ABOUT_CONTENT.pillars,
    };
  } catch {
    return INITIAL_ABOUT_CONTENT;
  }
}

export function loadDialStepsFromStorage(): OrbitalDialStep[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.dialSteps);
    if (!raw) return INITIAL_DIAL_STEPS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_DIAL_STEPS;
    const valid: OrbitalDialStep[] = parsed
      .filter(
        (d) =>
          Boolean(d) &&
          typeof d.id === 'string' &&
          typeof d.title === 'string' &&
          typeof d.metricNumber === 'number' &&
          !Number.isNaN(d.metricNumber)
      )
      .map((d, idx) => ({
        id: String(d.id),
        stepCode: typeof d.stepCode === 'string' ? d.stepCode : String(idx + 1).padStart(2, '0'),
        discipline:
          d.discipline === 'rally' || d.discipline === 'circuit' || d.discipline === 'tarmac'
            ? d.discipline
            : 'all',
        metricNumber: Number(d.metricNumber),
        metricPrefix: typeof d.metricPrefix === 'string' ? d.metricPrefix : '',
        metricSuffix: typeof d.metricSuffix === 'string' ? d.metricSuffix : '',
        gaugePercent: Math.min(Math.max(Number(d.gaugePercent) || 0, 0), 100),
        gaugeUnit: typeof d.gaugeUnit === 'string' ? d.gaugeUnit : 'TELEMETRY',
        title: String(d.title),
        subtitle: typeof d.subtitle === 'string' ? d.subtitle : '',
        detail: typeof d.detail === 'string' ? d.detail : '',
      }));
    return valid.length > 0 ? valid : INITIAL_DIAL_STEPS;
  } catch {
    return INITIAL_DIAL_STEPS;
  }
}

/**
 * Crops any uploaded image file directly to a clean 16:9 landscape JPEG data URL
 * so photos added via the Admin Dashboard always fit the website frame perfectly.
 */
export function cropImageFileToLandscapeDataUrl(
  file: File,
  targetWidth = 960,
  targetHeight = 540
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable.'));
          return;
        }
        const targetRatio = targetWidth / targetHeight;
        const srcRatio = img.width / img.height;
        let sx = 0;
        let sy = 0;
        let sw = img.width;
        let sh = img.height;
        if (srcRatio > targetRatio) {
          sw = img.height * targetRatio;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / targetRatio;
          sy = (img.height - sh) / 2;
        }
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
