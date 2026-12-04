export type FleetFilterKey = 'all' | 'esteem' | 'zen' | 'laura' | 'formula';

export interface RaceMachine {
  id: Exclude<FleetFilterKey, 'all'>;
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
    image: '/car-esteem.png',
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
    image: '/car-zen.png',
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
    name: 'Stage 2 Skoda Laura vRS (Blue Lagoon)',
    subtitle: 'Turbocharged Torque & Chassis Poise',
    categoryLine: 'Stage 2 · Blue Lagoon · Turbocharged Performance',
    availability: 'Available to Rent',
    image: '/car-laura.png',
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
    subtitle: 'Open-Wheel National Circuit Racing',
    categoryLine: 'Formula LGBF1300 · Open-Wheel Circuit · Kari Motor Speedway',
    availability: 'Circuit & Team Inquiries',
    image: '/car-formula.png',
    summary:
      'National circuit racing at tracks like Kari Motor Speedway—high grip, aero balance, and pure open-wheel racecraft.',
    highlights: {
      classSpec: 'Formula LGBF1300',
      primaryDisciplines: 'National Circuit Racing',
      prepStandard: 'FMSCI Single-Seater Grid Spec',
    },
    buildFocus: [
      'Open-wheel single-seater setup tuned for national circuit grip',
      'Aero balance and suspension geometry calibrated for high-speed corners',
      'Full race-weekend scrutineering and mechanical preparation',
    ],
    includedSupport: [
      'Pre-event circuit testing and seat preparation',
      'Theory and practical racecraft coaching',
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
    id: 'lgb1300',
    discipline: 'circuit',
    code: 'F1300',
    title: 'Formula LGBF1300',
    subtitle: 'Kari Motor Speedway · National Circuit',
    detail:
      'Active competitors in India’s premier open-wheel single-seater formula championship at circuits including Kari Motor Speedway.',
  },
  {
    id: 'precision-play',
    discipline: 'tarmac',
    code: 'Tuner',
    title: 'Precision Play & The Valley Run',
    subtitle: 'The Late M.R. Rajkumar Memorial Tuner Trophy',
    detail:
      'Winners of The Late M.R. Rajkumar Memorial Tuner Trophy at Precision Play (Pune) alongside competitive campaigns at The Valley Run.',
  },
];
