import type {
  Category,
  ChallengeItem,
  CurrencyCode,
  LedgerDataset,
  SavingsGoal,
  StudentProfile,
  Transaction,
} from '../types/ledger';

export const HERO_WALLET_IMAGE = '/src/assets/images/hero_lavender_upi_wallet_1797665554995.jpg';
export const STUDENT_DESK_IMAGE = '/src/assets/images/student_lavender_desk_1797665556600.jpg';
export const CLAY_FOOD_IMAGE = '/src/assets/images/cat_food_clay_1797661161364.jpg';
export const CLAY_TRAVEL_IMAGE = '/src/assets/images/cat_travel_clay_1797661159712.jpg';
export const CLAY_STUDY_IMAGE = '/src/assets/images/cat_study_clay_1797661162700.jpg';
export const CLAY_FUN_IMAGE = '/src/assets/images/cat_fun_clay_1797661161725.jpg';

export const STORAGE_KEYS = {
  user: 'pocketledger_user_v3',
  demo: 'pocketledger_demo_v3',
  mode: 'pocketledger_mode_v3',
  theme: 'pocketledger_theme_v3',
};

export const CURRENCIES: Record<CurrencyCode, {symbol: string; locale: string; label: string}> = {
  INR: {symbol: '₹', locale: 'en-IN', label: 'INR (₹) — Indian Rupee'},
  USD: {symbol: '$', locale: 'en-US', label: 'USD ($) — US Dollar'},
  EUR: {symbol: '€', locale: 'de-DE', label: 'EUR (€) — Euro'},
  GBP: {symbol: '£', locale: 'en-GB', label: 'GBP (£) — British Pound'},
};

export const HERO_ROTATING_LINES = [
  'Track your money before your money ghosts you.',
  'Your wallet called. It wants a break.',
  'Financial freedom starts with tracking that ₹50.',
  'Saving money is easy. Until your friends say let’s go out.',
  'Your expenses are more consistent than your attendance.',
];

export const FUNNY_STUDENT_QUOTES = [
  'Your money disappeared faster than your free lecture.',
  '₹50 here, ₹100 there. Bro, where did the money go?',
  'Your canteen is eating your budget.',
  'Saving money is easy. Until your friends say let’s go out.',
  'Your bank balance is giving struggling main character energy.',
  'Congratulations! You survived another financially dangerous week.',
  'Your pocket money is on a journey. Hopefully not to zero.',
  'Your wallet is currently under academic pressure.',
  'Your expenses are more consistent than your attendance.',
  'Budget maintained. Adulting unlocked.',
];

export const CATEGORY_COLOR_SWATCHES = [
  '#5B35A6',
  '#2F9E66',
  '#3B82F6',
  '#F4A259',
  '#E05780',
  '#F4C95D',
  '#0F766E',
  '#7C3AED',
  '#EC4899',
  '#64748B',
];

export const DEFAULT_CATEGORIES: Category[] = [
  {id: 'food', name: 'Food & Canteen', icon: 'utensils', color: '#F97316', budget: 1800, clayImage: CLAY_FOOD_IMAGE},
  {id: 'coffee', name: 'Coffee & Snacks', icon: 'coffee', color: '#D97706', budget: 700},
  {id: 'travel', name: 'Travel & Transport', icon: 'bus', color: '#0EA5E9', budget: 1000, clayImage: CLAY_TRAVEL_IMAGE},
  {id: 'books', name: 'Books & Stationery', icon: 'book-open', color: '#65A30D', budget: 900, clayImage: CLAY_STUDY_IMAGE},
  {id: 'projects', name: 'College Projects', icon: 'laptop', color: '#0D8A65', budget: 600},
  {id: 'lab', name: 'Lab Materials', icon: 'flask', color: '#0F766E', budget: 400},
  {id: 'hostel', name: 'Hostel & Accommodation', icon: 'home', color: '#334155', budget: 0},
  {id: 'shopping', name: 'Shopping', icon: 'shopping-bag', color: '#E11D48', budget: 500},
  {id: 'entertainment', name: 'Entertainment', icon: 'gamepad', color: '#EC4899', budget: 400},
  {id: 'movies', name: 'Movies & Outings', icon: 'film', color: '#BE185D', budget: 500, clayImage: CLAY_FUN_IMAGE},
  {id: 'recharge', name: 'Mobile Recharge', icon: 'smartphone', color: '#0284C7', budget: 300},
  {id: 'subscriptions', name: 'Subscriptions', icon: 'repeat', color: '#4F46E5', budget: 200},
  {id: 'personal', name: 'Personal Care', icon: 'sparkles', color: '#14B8A6', budget: 250},
  {id: 'emergency', name: 'Emergency Expenses', icon: 'shield-alert', color: '#DC2626', budget: 250},
  {id: 'savings', name: 'Savings', icon: 'piggy-bank', color: '#10B981', budget: 1000},
  {id: 'other', name: 'Other Expenses', icon: 'layers', color: '#64748B', budget: 200},
];

function getRecentDateStr(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayStr(): string {
  return getRecentDateStr(0);
}

export function createDemoTransactions(): Transaction[] {
  const now = Date.now();
  return [
    {
      id: 'demo-t1',
      title: 'Campus Canteen Lunch',
      amount: 180,
      categoryId: 'food',
      date: getRecentDateStr(0),
      time: '13:15',
      paymentMethod: 'PhonePe',
      description: 'Paneer rice bowl with friends between morning lectures.',
      createdAt: now - 1000 * 60 * 60 * 2,
    },
    {
      id: 'demo-t2',
      title: 'Evening Cold Coffee',
      amount: 140,
      categoryId: 'coffee',
      date: getRecentDateStr(1),
      time: '17:40',
      paymentMethod: 'Google Pay',
      description: 'Classic iced coffee after finishing lab viva prep.',
      createdAt: now - 1000 * 60 * 60 * 24,
    },
    {
      id: 'demo-t3',
      title: 'Metro Card Top-up',
      amount: 600,
      categoryId: 'travel',
      date: getRecentDateStr(2),
      time: '09:05',
      paymentMethod: 'UPI',
      description: 'Monthly commute pass recharge for college.',
      createdAt: now - 1000 * 60 * 60 * 48,
    },
    {
      id: 'demo-t4',
      title: 'DSA Reference Book',
      amount: 620,
      categoryId: 'books',
      date: getRecentDateStr(3),
      time: '15:25',
      paymentMethod: 'Debit Card',
      description: 'Second-hand copy in mint condition from campus store.',
      createdAt: now - 1000 * 60 * 60 * 72,
    },
    {
      id: 'demo-t5',
      title: 'Weekend Movie Ticket',
      amount: 380,
      categoryId: 'movies',
      date: getRecentDateStr(4),
      time: '19:10',
      paymentMethod: 'UPI',
      description: 'Matinee show with roommate + caramel popcorn.',
      createdAt: now - 1000 * 60 * 60 * 96,
    },
    {
      id: 'demo-t6',
      title: 'Circuit Board & Wires',
      amount: 310,
      categoryId: 'projects',
      date: getRecentDateStr(5),
      time: '16:00',
      paymentMethod: 'Cash',
      description: 'Mini-project hardware kit split with team.',
      createdAt: now - 1000 * 60 * 60 * 120,
    },
    {
      id: 'demo-t7',
      title: 'Jio Monthly Recharge',
      amount: 299,
      categoryId: 'recharge',
      date: getRecentDateStr(6),
      time: '10:30',
      paymentMethod: 'PhonePe',
      description: '28-day student data plan.',
      createdAt: now - 1000 * 60 * 60 * 144,
    },
    {
      id: 'demo-t8',
      title: 'Spotify Student Plan',
      amount: 59,
      categoryId: 'subscriptions',
      date: getRecentDateStr(7),
      time: '08:15',
      paymentMethod: 'Google Pay',
      description: 'Focus playlists for late-night coding sessions.',
      createdAt: now - 1000 * 60 * 60 * 168,
    },
    {
      id: 'demo-t9',
      title: 'Hostel Mess & Groceries',
      amount: 1120,
      categoryId: 'food',
      date: getRecentDateStr(8),
      time: '20:05',
      paymentMethod: 'Bank Transfer',
      description: 'Snacks, fruit, milk & hostel canteen coupons.',
      createdAt: now - 1000 * 60 * 60 * 192,
    },
    {
      id: 'demo-t10',
      title: 'Auto to Coaching',
      amount: 240,
      categoryId: 'travel',
      date: getRecentDateStr(9),
      time: '16:30',
      paymentMethod: 'Cash',
      description: 'Shared auto rides this week.',
      createdAt: now - 1000 * 60 * 60 * 216,
    },
    {
      id: 'demo-t11',
      title: 'Lab Record & Printouts',
      amount: 262,
      categoryId: 'lab',
      date: getRecentDateStr(10),
      time: '11:45',
      paymentMethod: 'Cash',
      description: 'Spiral binding and practical sheet copies.',
      createdAt: now - 1000 * 60 * 60 * 240,
    },
    {
      id: 'demo-t12',
      title: 'Hoodie Thrift Find',
      amount: 460,
      categoryId: 'shopping',
      date: getRecentDateStr(11),
      time: '18:20',
      paymentMethod: 'UPI',
      description: 'Sage oversized hoodie from weekend flea market.',
      createdAt: now - 1000 * 60 * 60 * 264,
    },
    {
      id: 'demo-t13',
      title: 'Board Game Cafe Night',
      amount: 180,
      categoryId: 'entertainment',
      date: getRecentDateStr(12),
      time: '19:45',
      paymentMethod: 'UPI',
      description: 'Entry fee + masala fries split among 4.',
      createdAt: now - 1000 * 60 * 60 * 288,
    },
  ];
}

// Sum of demo transactions: 180+140+600+620+380+310+299+59+1120+240+262+460+180 = 4,850!
// Out of 8,000 allowance -> 3,150 remaining (exact consistency!).

export const DEMO_PROFILE: StudentProfile = {
  fullName: 'Ishwari Patil',
  age: '20',
  mobile: '+91 98765 43210',
  college: 'Pune Institute of Technology',
  department: 'Computer Engineering',
  academicYear: '3rd Year (TE)',
  studentId: 'PIT-2024-CS108',
  monthlyAllowance: 8000,
  savingsGoalAmount: 1500,
  currency: 'INR',
  avatarDataUrl: null,
};

export const DEMO_SAVINGS_GOALS: SavingsGoal[] = [
  {
    id: 'goal-1',
    name: 'Emergency Cushion',
    targetAmount: 3000,
    currentAmount: 1850,
    targetDate: getRecentDateStr(-45),
    isEmergency: true,
  },
  {
    id: 'goal-2',
    name: 'Mechanical Keyboard',
    targetAmount: 2500,
    currentAmount: 1400,
    targetDate: getRecentDateStr(-60),
  },
  {
    id: 'goal-3',
    name: 'Goa Semester Break Trip',
    targetAmount: 6000,
    currentAmount: 2100,
    targetDate: getRecentDateStr(-120),
  },
];

export const DEFAULT_CHALLENGES: ChallengeItem[] = [
  {id: 'ch-1', title: 'Complete 2 No-Spend Days this week', reward: '₹200 bonus saved', completed: true},
  {id: 'ch-2', title: 'Brew coffee at hostel 3 mornings in a row', reward: '₹240 saved', completed: true},
  {id: 'ch-3', title: 'Keep Food & Snacks under ₹2,500 this month', reward: 'Canteen Master badge', completed: false},
  {id: 'ch-4', title: 'Log every purchase over ₹20 for 7 days', reward: 'Streak +7 days', completed: false},
];

export function createDemoDataset(): LedgerDataset {
  return {
    profile: {...DEMO_PROFILE},
    categories: DEFAULT_CATEGORIES.map((c) => ({...c})),
    transactions: createDemoTransactions(),
    savingsGoals: DEMO_SAVINGS_GOALS.map((g) => ({...g})),
    challenges: DEFAULT_CHALLENGES.map((ch) => ({...ch})),
    settings: {
      weeklyLimit: 2000,
      monthlySavingsTarget: 1500,
      savingsStreakDays: 6,
    },
    readNotificationIds: [],
  };
}

export function createInitialUserDataset(): LedgerDataset {
  return {
    profile: {
      fullName: 'Ishwari Patil',
      age: '20',
      mobile: '+91 98765 43210',
      college: 'Campus University',
      department: 'Computer Science',
      academicYear: '2nd Year',
      studentId: '',
      monthlyAllowance: 8000,
      savingsGoalAmount: 1500,
      currency: 'INR',
      avatarDataUrl: null,
    },
    categories: DEFAULT_CATEGORIES.map((c) => ({...c})),
    transactions: createDemoTransactions(),
    savingsGoals: DEMO_SAVINGS_GOALS.map((g) => ({...g})),
    challenges: DEFAULT_CHALLENGES.map((ch) => ({...ch})),
    settings: {
      weeklyLimit: 2000,
      monthlySavingsTarget: 1500,
      savingsStreakDays: 6,
    },
    readNotificationIds: [],
  };
}
