import type { Domain, StepInfo } from '../types/stewardship'

export const DOMAINS: Domain[] = [
  {
    key: 'faith',
    name: 'Faith',
    color: '#232C63',
    tint: '#EEEFF7',
    strap: 'Internal Anchor & Spiritual Trust',
    short: 'Grounding your soul daily through prayer, Qur\'an, and submission to the One who holds ultimate control.',
    wheel: 'Moving from going through the motions to genuine presence. Grounding your soul daily through prayer, Qur\'an, and submission to the One who holds ultimate control.',
    habits: [
      'Read 1 page Quran + translation',
      'Morning & Evening Adhkar',
      'Night Prayer (Tahajjud) once or twice this week',
      '10m Silent Contemplation (tafakkur)',
      'Intentional Du\'a list after Fajr or Maghrib',
      'Weekly Jummah preparation (Surah Al-Kahf & early arrival)',
    ],
    base: [0, 1, 3],
  },
  {
    key: 'fitness',
    name: 'Fitness',
    color: '#17A08F',
    tint: '#E8F6F4',
    strap: 'Nervous System Regulation & Capacity',
    short: 'Building physical resilience to lead without burning equity or running on fatigue.',
    wheel: 'Building the physical resilience required to lead without burning equity. Restoring sleep, daily movement, and nutrition so your body supports your spirit.',
    habits: [
      '3–4 Resistance / Strength Training sessions',
      'Daily 10,000 steps or outdoor walk (Sunlight exposure)',
      'Mobility & stretching routine before bed (10 mins)',
      'Cold shower or Sauna session for nervous system reset',
      'Elimination of processed sugar / strict protein target',
      'Posture & breathing resets during work hours',
    ],
    base: [1, 2, 5],
  },
  {
    key: 'family',
    name: 'Family',
    color: '#1B6EA8',
    tint: '#E9F2F9',
    strap: 'Connection Without Emotional Burnout',
    short: 'Showing up as an intentional anchor at home without absorbing daily noise or reacting in anger.',
    wheel: 'Showing up as an intentional anchor at home. Leading with patience and relational presence without absorbing everyone else\'s stress or turning domestic life into a chore.',
    habits: [
      'Intentional weekly date night with spouse (No work talk)',
      '1-on-1 dedicated quality time with each child',
      'Call/visit parents or elders to check in on them',
      'Lead a brief family reflection or story time',
      'Serve actively at home (Taking a major task off your spouse\'s plate)',
      'Zero raised voices during conflict',
    ],
    base: [1, 4, 5],
  },
  {
    key: 'freedom',
    name: 'Freedom',
    color: '#7B4397',
    tint: '#F2ECF7',
    strap: 'Setting Boundaries & Honoring Your Word',
    short: 'Protecting personal margin, calendar integrity, and keeping the promises you make to yourself.',
    wheel: 'Creating internal and external margin to think, reflect, and recharge. Protecting your calendar from reactive noise and honoring the commitments you make to yourself.',
    habits: [
      'Digital Detox: Phone off 1 hour before sleep & 1 hour after waking',
      'Time in nature / quiet solitude without airpods',
      'Honor a personal promise (Hobby, reading)',
      'Set a firm work shutdown boundary (e.g., Laptop closed at 6 PM)',
      'Say “No” to a low-value commitment that drains equity',
      'Weekly personal review & calendar audit',
    ],
    base: [0, 2, 3],
  },
  {
    key: 'finances',
    name: 'Finances',
    color: '#D19A2E',
    tint: '#FBF3DE',
    strap: 'Stewardship, Provision & Financial Peace',
    short: 'Managing wealth as an Amanah (trust), eliminating reckless drain, and securing your family\'s future.',
    wheel: 'Wealth as an Amanah (trust), not just a measure of status. Aligning your resources with your true values, eliminating reckless drain, and securing your family\'s future.',
    habits: [
      'Sunday 15-minute business/personal cashflow audit',
      'Pay off / clear a specific debt target or recurring billing',
      'Allocate weekly Sadaqah / Charity intentionally',
      'Execute 1 high-priority business leverage project (Deep Work)',
      'Review investments & family emergency savings buffer',
      'Delegate or eliminate 1 inefficient administrative task',
    ],
    base: [0, 2, 3],
  },
]

export const DK = DOMAINS.map((d) => d.key)

export const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
export const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export const REASONS = [
  'Work overran',
  'Travel or a broken routine',
  'Poor sleep / low energy',
  'Reacted instead of responding',
  'Phone and distraction',
  'Illness at home',
  'Never got scheduled',
  'Said yes to too much',
  'Started strong, faded midweek',
]

export const GENERIC_COMMITMENTS = [
  'Put it in the calendar on Sunday',
  'Protect one 30-minute block for it',
  'Do it first thing, before the day starts',
  'Tell someone so I am accountable',
  'Halve it — make it small enough to keep',
]

export const STEPS: StepInfo[] = [
  { t: 'The Steward', d: 'Internalise the framework' },
  { t: 'Focus Engine', d: 'Select 1–2 habits per F' },
  { t: 'Steward Wheel', d: 'Track your 7 days' },
  { t: 'Sunday Audit', d: 'Review, reflect, commit' },
]
