import esteemImg from '../assets/images/illus_stipple_esteem_match_1797822715575.jpg';
import zenImg from '../assets/images/illus_stipple_zen_match_1797822716989.jpg';
import lauraImg from '../assets/images/illus_stipple_laura_match_1797822717442.jpg';
import formulaImg from '../assets/images/illus_bw_formula_lgb1300_1797821907872.jpg';

export type FleetFilterKey = 'all' | 'esteem' | 'zen' | 'laura' | 'formula';

export interface RaceMachine {
  id: string;
  index: string;
  filterLabel: string;
  name: string;
  subtitle: string;
  categoryLine: string;
  availability: string;
  image: string;
  summary: string;
  highlights: {
    classSpec: string;
    primaryDisciplines: string;
    prepStandard: string;
  };
  includedSupport: string[];
  buildFocus: string[];
  bookingOption: string;
}

export const FLEET_MACHINES: RaceMachine[] = [
  {
    id: 'esteem',
    index: '01',
    filterLabel: 'INAC 3 Esteem',
    name: 'INAC 3 Spec Maruti Esteem',
    subtitle: 'The Dominant Force',
    categoryLine: 'INAC 3 Spec · Hill Climb · Autocross · Sprint',
    availability: 'Available to Rent',
    image: esteemImg,
    summary:
      'Lightweight, razor-sharp, and built to top the timing sheets at hill climbs, autocross, and sprint rounds.',
    highlights: {
      classSpec: 'INAC 3 Spec',
      primaryDisciplines: 'Hill Climb, Autocross & Sprint',
      prepStandard: 'FMSCI & INAC Competition Ready',
    },
    buildFocus: [
      'Sorted competition suspension calibrated for tarmac and hill climbs',
      'FMSCI-compliant safety cage and cockpit race hardware',
      'Race-calibrated powertrain tuned for sharp sprint acceleration',
    ],
    includedSupport: [
      'Pre-event track testing before hitting the stage',
      'Driver coaching covering theory and practical execution',
      'Dedicated team mechanics and full pit management',
    ],
    bookingOption: 'INAC 3 Spec Maruti Esteem',
  },
  {
    id: 'zen',
    index: '02',
    filterLabel: 'INAC 3 Zen',
    name: 'INAC 3 Spec Maruti Zen',
    subtitle: 'Short-Wheelbase Hairpin Agility',
    categoryLine: 'INAC 3 Spec · Technical Stages · Tight Hairpins',
    availability: 'Available to Rent',
    image: zenImg,
    summary:
      'Nimble short-wheelbase agility tuned for tight hairpins, quick transitions, and pure driver feedback on technical stages.',
    highlights: {
      classSpec: 'INAC 3 Spec',
      primaryDisciplines: 'Technical Stages & Autocross',
      prepStandard: 'FMSCI & INAC Competition Ready',
    },
    buildFocus: [
      'Short-wheelbase chassis balance tailored for rapid corner transitions',
      'Race-prepped suspension and tarmac-ready braking setup',
      'Full competition roll cage and driver safety equipment',
    ],
    includedSupport: [
      'Pre-event testing session to dial in braking points and lines',
      'Driver coaching (theory and practical) ahead of timed runs',
      'Full pit crew and driver management throughout the event',
    ],
    bookingOption: 'INAC 3 Spec Zen',
  },
  {
    id: 'laura',
    index: '03',
    filterLabel: 'Stage 2 Laura vRS',
    name: 'Stage 2 Skoda Laura vRS',
    subtitle: 'Turbocharged Torque & Chassis Poise',
    categoryLine: 'Stage 2 · Turbocharged Performance Sedan',
    availability: 'Available to Rent',
    image: lauraImg,
    summary:
      'Turbocharged torque meets sorted chassis dynamics—Stage 2 calibrated for blistering straight-line pull and corner exit speed.',
    highlights: {
      classSpec: 'Stage 2 Tuned vRS',
      primaryDisciplines: 'Fast Tarmac & Drag Strip Events',
      prepStandard: 'Stage 2 Championship Calibration',
    },
    buildFocus: [
      'Custom Stage 2 performance tuning by championship tuners',
      'Sorted chassis dynamics balanced for high-speed exit traction',
      'Pre-event mechanical inspection and track preparation',
    ],
    includedSupport: [
      'Pre-event testing and setup calibration before competing',
      'Driver coaching on launch, throttle modulation, and lines',
      'Full pit management and on-site mechanic support',
    ],
    bookingOption: 'Stage 2 Skoda Laura VRS',
  },
  {
    id: 'formula',
    index: '04',
    filterLabel: 'Formula LGBF1300',
    name: 'Formula LGBF1300 Single-Seater',
    subtitle: 'Open-Wheel National Circuit Racing · #24 Car',
    categoryLine: 'Formula LGBF1300 · CTR JK Tyre INCRC · Kari Motor Speedway',
    availability: 'Circuit & Team Inquiries',
    image: formulaImg,
    summary:
      'National circuit racing in the CTR JK Tyre FMSCI INCRC Novice Cup 1300 at Kari Motor Speedway alongside Delta Speeds—high grip, aero balance, and pure open-wheel racecraft.',
    highlights: {
      classSpec: 'Formula LGBF1300',
      primaryDisciplines: 'INCRC Novice Cup 1300',
      prepStandard: 'FMSCI Single-Seater Grid Spec',
    },
    buildFocus: [
      'Open-wheel single-seater setup campaigned with Delta Speeds at Kari Motor Speedway',
      'Aero balance and suspension geometry calibrated for high-speed circuit corners',
      'Full race-weekend scrutineering, driver mentoring, and pit-wall preparation',
    ],
    includedSupport: [
      'Pre-event circuit testing and seat preparation',
      'Theory and practical racecraft coaching with national grid mentorship',
      'Complete team, driver, and pit wall management',
    ],
    bookingOption: 'Formula LGBF1300',
  },
];

export const FLEET_FILTERS: { key: FleetFilterKey; label: string; count: number }[] = [
  { key: 'all', label: 'All Fleet', count: 4 },
  { key: 'esteem', label: 'INAC 3 Esteem', count: 1 },
  { key: 'zen', label: 'INAC 3 Zen', count: 1 },
  { key: 'laura', label: 'Stage 2 Laura vRS', count: 1 },
  { key: 'formula', label: 'Formula LGBF1300', count: 1 },
];

export interface PedigreeHonor {
  id: string;
  discipline: 'all' | 'rally' | 'circuit' | 'tarmac';
  code: string;
  title: string;
  subtitle: string;
  detail: string;
}

export const PEDIGREE_HONORS: PedigreeHonor[] = [
  {
    id: 'inrc',
    discipline: 'rally',
    code: '3×',
    title: 'INRC National Champion',
    subtitle: 'Indian National Rally Championship',
    detail:
      'Three-time Indian National Rally Championship titles—proven pace and mechanical reliability under extreme stage conditions.',
  },
  {
    id: 'fmsci',
    discipline: 'all',
    code: '100+',
    title: 'FMSCI Podium Finishes',
    subtitle: 'Rally · Hill Climb · Autocross · Circuit',
    detail:
      'Over 100 official FMSCI podiums across rally, hill climb, autocross, sprint, and national circuit championships.',
  },
  {
    id: 'lgb1300-2026',
    discipline: 'circuit',
    code: 'P6 × 2',
    title: '2026 INCRC Novice Cup 1300',
    subtitle: 'Kari Motor Speedway · Oct–Nov 2026 · Delta Speeds',
    detail:
      'Competed in the 2026 CTR JK Tyre FMSCI INCRC with Delta Speeds—driver Vineet Mane (#24), mentored by Ankur Mirkale, charged from P14 to double P6 points finishes on debut and returned for Round 2 with Trimoorty Racing Team Media × Delta Speeds.',
  },
  {
    id: 'dirt-drag-2026',
    discipline: 'tarmac',
    code: '2026',
    title: 'Dirt Drag 2026 · Official Partner',
    subtitle: 'Oct 6–7, 2026 · Aamby Valley Air Strip',
    detail:
      'Official "Powered By" partner for Dirt Drag 2026 at Aamby Valley Air Strip—presented by Elite Octane Inc. and organized by Deccan Motorsports Club across 4×4 and 2×4 dirt drag classes.',
  },
  {
    id: 'precision-play',
    discipline: 'tarmac',
    code: '2025',
    title: 'Precision Play II — Overall & Tuner Sweep',
    subtitle: 'April 5, 2025 · Khadakwasla Hill, Pune',
    detail:
      'Won The Late M.R. Rajkumar Memorial Tuner Trophy (4W) while Aditya Mahale swept Fastest Overall (4W) and Fastest Amateur representing Trimoorty Racing, alongside ongoing campaigns at The Valley Run.',
  },
  {
    id: 'lgb1300-media',
    discipline: 'circuit',
    code: 'F1300',
    title: 'Trimoorty Media × Delta Speeds',
    subtitle: 'Nov 13–28, 2026 · Round 2 CTR JK Tyre Championship',
    detail:
      'Official paddock & media unit alongside the 5-driver Delta Speeds F1300 squad (#24, #28, #71) at Kari Motor Speedway, Coimbatore.',
  },
];

export interface SeasonMilestone {
  date: string;
  event: string;
  venue: string;
  highlight: string;
  result: string;
}

export const RECENT_MILESTONES: SeasonMilestone[] = [
  {
    date: 'Nov 13–28, 2026',
    event: 'Round 2 · CTR JK Tyre FMSCI INCRC',
    venue: 'Kari Motor Speedway, Coimbatore',
    highlight: 'Trimoorty Racing Team Media × Delta Speeds · Car #24 (Vineet Mane)',
    result: 'Qualifying P12 · Race 1 P11 · Race 2 DNF (brake failure after T1 contact)',
  },
  {
    date: 'Oct 26–30, 2026',
    event: 'Round 1 · INCRC Novice Cup 1300 Debut',
    venue: 'Kari Motor Speedway, Coimbatore',
    highlight: '5-Driver Delta Speeds Grid (#24, #28, #71) · Mentor Ankur Mirkale',
    result: 'P14 Qualifying → P6 Race 1 & P6 Race 2 (Double points finish)',
  },
  {
    date: 'Oct 6–7, 2026',
    event: 'Dirt Drag 2026 (Elite Octane × Deccan Motorsports Club)',
    venue: 'Aamby Valley Air Strip',
    highlight: 'Powered By Trimoorty Racing Team · Official Event Partner',
    result: '4×4 & 2×4 Off-Road Drag Podiums',
  },
  {
    date: 'Apr 5, 2025',
    event: 'Precision Play II Hill Climb & Time Trial',
    venue: 'Khadakwasla Hill, Pune',
    highlight: 'Aditya Mahale · Trimoorty Racing Tuner Setup',
    result: 'Fastest Overall (4W) · Fastest Amateur · M.R. Rajkumar Tuner Trophy',
  },
];
