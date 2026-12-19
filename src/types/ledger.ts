export type NavView =
  | 'overview'
  | 'categories'
  | 'transactions'
  | 'planner'
  | 'savings'
  | 'analytics'
  | 'tools'
  | 'profile';

export type ThemeMode = 'light' | 'dark';

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';

export type PaymentMethod =
  | 'UPI'
  | 'PhonePe'
  | 'Google Pay'
  | 'Cash'
  | 'Debit Card'
  | 'Credit Card'
  | 'Bank Transfer';

export const PAYMENT_METHODS: PaymentMethod[] = [
  'UPI',
  'PhonePe',
  'Google Pay',
  'Cash',
  'Debit Card',
  'Credit Card',
  'Bank Transfer',
];

export interface StudentProfile {
  fullName: string;
  age: string;
  mobile: string;
  college: string;
  department: string;
  academicYear: string;
  studentId: string;
  monthlyAllowance: number;
  savingsGoalAmount: number;
  currency: CurrencyCode;
  avatarDataUrl: string | null;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  budget: number;
  isCustom?: boolean;
  clayImage?: string;
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  categoryId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  paymentMethod: PaymentMethod;
  description: string;
  createdAt: number;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string; // YYYY-MM-DD
  isEmergency?: boolean;
  celebrated?: boolean;
}

export interface ChallengeItem {
  id: string;
  title: string;
  reward: string;
  completed: boolean;
}

export interface BudgetSettings {
  weeklyLimit: number;
  monthlySavingsTarget: number;
  savingsStreakDays: number;
}

export interface LedgerDataset {
  profile: StudentProfile;
  categories: Category[];
  transactions: Transaction[];
  savingsGoals: SavingsGoal[];
  challenges: ChallengeItem[];
  settings: BudgetSettings;
  readNotificationIds: string[];
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  tone: 'success' | 'warning' | 'danger' | 'info';
  timestamp: string;
}

export interface BadgeItem {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progressLabel: string;
}

export interface FinancialHealthBreakdown {
  total: number;
  budgetAdherence: number; // max 40
  savingsProgress: number; // max 30
  spendingConsistency: number; // max 30
  label: string;
  summary: string;
}

export interface MoneyMood {
  mood: string;
  emojiLabel: string;
  color: string;
  softBg: string;
  message: string;
}

export interface FinancialPersonality {
  title: string;
  subtitle: string;
  tag: string;
  color: string;
}
