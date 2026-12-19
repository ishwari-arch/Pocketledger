import type {NavView} from '../types/ledger';

export interface SectionTheme {
  id: NavView;
  label: string;
  shortLabel: string;
  cardLabel: string;
  lastFour: string;
  /* Light mode page background gradient stops */
  bgA: string;
  bgB: string;
  /* Dark mode page background gradient stops */
  darkBgA: string;
  darkBgB: string;
  /* Smoke blob colors (shifted smoothly per section) */
  smoke1: string;
  smoke2: string;
  smoke3: string;
  /* Subtle smoke position shift (px) */
  smokeShiftX: number;
  smokeShiftY: number;
  /* Wallet card gradient matching the section */
  cardGradient: string;
  cardText: string;
  cardMuted: string;
  glowColor: string;
  accentHex: string;
}

export const SECTION_ORDER: NavView[] = [
  'overview',
  'categories',
  'transactions',
  'planner',
  'savings',
  'analytics',
  'tools',
  'profile',
];

export const SECTION_THEMES: Record<NavView, SectionTheme> = {
  overview: {
    id: 'overview',
    label: 'Overview',
    shortLabel: 'Overview',
    cardLabel: '•••• Overview',
    lastFour: '2026',
    bgA: '#F3EEFF',
    bgB: '#DCF7E8',
    darkBgA: '#17112A',
    darkBgB: '#0E2120',
    smoke1: '#7C3AED',
    smoke2: '#2DD4BF',
    smoke3: '#F9A8D4',
    smokeShiftX: 0,
    smokeShiftY: 0,
    cardGradient: 'linear-gradient(135deg, #5B35A6 0%, #7C3AED 56%, #2DD4BF 100%)',
    cardText: '#FFFFFF',
    cardMuted: 'rgba(255,255,255,0.78)',
    glowColor: 'rgba(124, 58, 237, 0.5)',
    accentHex: '#7C3AED',
  },
  categories: {
    id: 'categories',
    label: 'Categories',
    shortLabel: 'Categories',
    cardLabel: '•••• Categories',
    lastFour: '0412',
    bgA: '#FFEEE0',
    bgB: '#FCE0EC',
    darkBgA: '#24151B',
    darkBgB: '#281320',
    smoke1: '#FB923C',
    smoke2: '#F472B6',
    smoke3: '#C084FC',
    smokeShiftX: 28,
    smokeShiftY: 36,
    cardGradient: 'linear-gradient(135deg, #EA580C 0%, #FB7185 55%, #F9A8D4 100%)',
    cardText: '#FFFFFF',
    cardMuted: 'rgba(255,255,255,0.82)',
    glowColor: 'rgba(244, 114, 182, 0.5)',
    accentHex: '#EC4899',
  },
  transactions: {
    id: 'transactions',
    label: 'Transactions',
    shortLabel: 'History',
    cardLabel: '•••• History',
    lastFour: '0891',
    bgA: '#E0F2FE',
    bgB: '#ECE2FF',
    darkBgA: '#0E1C2D',
    darkBgB: '#1B1530',
    smoke1: '#38BDF8',
    smoke2: '#A78BFA',
    smoke3: '#2DD4BF',
    smokeShiftX: -20,
    smokeShiftY: 64,
    cardGradient: 'linear-gradient(135deg, #0284C7 0%, #6366F1 55%, #A78BFA 100%)',
    cardText: '#FFFFFF',
    cardMuted: 'rgba(255,255,255,0.82)',
    glowColor: 'rgba(56, 189, 248, 0.5)',
    accentHex: '#0EA5E9',
  },
  planner: {
    id: 'planner',
    label: 'Budget Planner',
    shortLabel: 'Planner',
    cardLabel: '•••• Planner',
    lastFour: '1504',
    bgA: '#FEF2D0',
    bgB: '#FFDFD6',
    darkBgA: '#251B10',
    darkBgB: '#2A1418',
    smoke1: '#F59E0B',
    smoke2: '#FB7185',
    smoke3: '#C084FC',
    smokeShiftX: 34,
    smokeShiftY: -18,
    cardGradient: 'linear-gradient(135deg, #D97706 0%, #F97316 52%, #FB7185 100%)',
    cardText: '#FFFFFF',
    cardMuted: 'rgba(255,255,255,0.84)',
    glowColor: 'rgba(249, 115, 22, 0.48)',
    accentHex: '#F59E0B',
  },
  savings: {
    id: 'savings',
    label: 'Savings Goals',
    shortLabel: 'Savings',
    cardLabel: '•••• Savings',
    lastFour: '3090',
    bgA: '#D9F6F3',
    bgB: '#D8F6E5',
    darkBgA: '#0C2122',
    darkBgB: '#0E231A',
    smoke1: '#14B8A6',
    smoke2: '#10B981',
    smoke3: '#7C3AED',
    smokeShiftX: -26,
    smokeShiftY: 22,
    cardGradient: 'linear-gradient(135deg, #0D9488 0%, #10B981 55%, #34D399 100%)',
    cardText: '#FFFFFF',
    cardMuted: 'rgba(255,255,255,0.82)',
    glowColor: 'rgba(20, 184, 166, 0.5)',
    accentHex: '#10B981',
  },
  analytics: {
    id: 'analytics',
    label: 'Analytics',
    shortLabel: 'Analytics',
    cardLabel: '•••• Analytics',
    lastFour: '7742',
    bgA: '#E0DEFF',
    bgB: '#EDE0FF',
    darkBgA: '#131030',
    darkBgB: '#211038',
    smoke1: '#4F46E5',
    smoke2: '#7C3AED',
    smoke3: '#38BDF8',
    smokeShiftX: 16,
    smokeShiftY: -34,
    cardGradient: 'linear-gradient(135deg, #312E81 0%, #4F46E5 50%, #7C3AED 100%)',
    cardText: '#FFFFFF',
    cardMuted: 'rgba(255,255,255,0.8)',
    glowColor: 'rgba(79, 70, 229, 0.54)',
    accentHex: '#6366F1',
  },
  tools: {
    id: 'tools',
    label: 'Smart Tools',
    shortLabel: 'Tools',
    cardLabel: '•••• Tools',
    lastFour: '5120',
    bgA: '#E5EDF5',
    bgB: '#D8F4FA',
    darkBgA: '#111A24',
    darkBgB: '#0E212B',
    smoke1: '#475569',
    smoke2: '#06B6D4',
    smoke3: '#8B5CF6',
    smokeShiftX: -14,
    smokeShiftY: 42,
    cardGradient: 'linear-gradient(135deg, #334155 0%, #0E7490 52%, #06B6D4 100%)',
    cardText: '#FFFFFF',
    cardMuted: 'rgba(255,255,255,0.82)',
    glowColor: 'rgba(6, 182, 212, 0.48)',
    accentHex: '#06B6D4',
  },
  profile: {
    id: 'profile',
    label: 'Profile',
    shortLabel: 'Profile',
    cardLabel: '•••• Profile',
    lastFour: '9918',
    bgA: '#DCEBFF',
    bgB: '#EFE6FF',
    darkBgA: '#111A2F',
    darkBgB: '#1C1330',
    smoke1: '#60A5FA',
    smoke2: '#8B5CF6',
    smoke3: '#F9A8D4',
    smokeShiftX: 22,
    smokeShiftY: -12,
    cardGradient: 'linear-gradient(135deg, #2563EB 0%, #7C3AED 55%, #C084FC 100%)',
    cardText: '#FFFFFF',
    cardMuted: 'rgba(255,255,255,0.82)',
    glowColor: 'rgba(139, 92, 246, 0.5)',
    accentHex: '#8B5CF6',
  },
};

export function getSectionCssVars(view: NavView, isDark: boolean): Record<string, string> {
  const t = SECTION_THEMES[view];
  return {
    '--section-bg-a': isDark ? t.darkBgA : t.bgA,
    '--section-bg-b': isDark ? t.darkBgB : t.bgB,
    '--smoke-c1': t.smoke1,
    '--smoke-c2': t.smoke2,
    '--smoke-c3': t.smoke3,
    '--smoke-shift-x': `${t.smokeShiftX}px`,
    '--smoke-shift-y': `${t.smokeShiftY}px`,
  };
}
