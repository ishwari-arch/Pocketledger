import {CURRENCIES} from '../data/defaults';
import type {
  BadgeItem,
  Category,
  CurrencyCode,
  FinancialHealthBreakdown,
  FinancialPersonality,
  LedgerDataset,
  MoneyMood,
  NotificationItem,
  SavingsGoal,
  Transaction,
} from '../types/ledger';

export function formatMoney(
  amount: number,
  currency: CurrencyCode = 'INR',
  options?: {whole?: boolean; signed?: boolean},
): string {
  const cfg = CURRENCIES[currency] ?? CURRENCIES.INR;
  const safe = Number.isFinite(amount) ? amount : 0;
  const abs = Math.abs(safe);
  const formatter = new Intl.NumberFormat(cfg.locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: options?.whole ? 0 : 2,
  });
  const prefix = options?.signed ? (safe < 0 ? '-' : safe > 0 ? '+' : '') : safe < 0 ? '-' : '';
  return `${prefix}${cfg.symbol}${formatter.format(options?.whole ? Math.round(abs) : Math.round(abs * 100) / 100)}`;
}

export function getFirstName(fullName: string): string {
  const trimmed = fullName.trim();
  if (!trimmed) return 'Friend';
  return trimmed.split(/\s+/)[0];
}

export function getBudgetStatus(percentSpent: number): {
  label: 'On Track' | 'Budget Getting Nervous' | 'Wallet Emergency';
  color: string;
  softBg: string;
  textColor: string;
  border: string;
  gradient: string;
} {
  if (percentSpent < 70) {
    return {
      label: 'On Track',
      color: '#2F9E66',
      softBg: '#D8F5E2',
      textColor: '#1B5E3A',
      border: 'rgba(47, 158, 102, 0.35)',
      gradient: 'linear-gradient(90deg, #5B35A6 0%, #6D44BE 52%, #34D399 100%)',
    };
  }
  if (percentSpent <= 90) {
    return {
      label: 'Budget Getting Nervous',
      color: '#C88A12',
      softBg: '#FFE6C7',
      textColor: '#7A4B00',
      border: 'rgba(244, 201, 93, 0.7)',
      gradient: 'linear-gradient(90deg, #F4C95D 0%, #F4A259 100%)',
    };
  }
  return {
    label: 'Wallet Emergency',
    color: '#DC2626',
    softBg: '#FBE1E5',
    textColor: '#9F1239',
    border: 'rgba(225, 29, 72, 0.34)',
    gradient: 'linear-gradient(90deg, #F43F5E 0%, #DC2626 100%)',
  };
}

export function getMoneyMood(percentSpent: number): MoneyMood {
  if (percentSpent < 45) {
    return {
      mood: 'Thriving',
      emojiLabel: '😎',
      color: '#0D8A65',
      softBg: 'rgba(16, 185, 129, 0.14)',
      message: 'Your wallet is lounging in first class.',
    };
  }
  if (percentSpent < 70) {
    return {
      mood: 'Chill & Balanced',
      emojiLabel: '😌',
      color: '#10B981',
      softBg: 'rgba(16, 185, 129, 0.12)',
      message: 'Budget maintained. Adulting unlocked.',
    };
  }
  if (percentSpent <= 90) {
    return {
      mood: 'Side-Eyeing Coffee',
      emojiLabel: '😅',
      color: '#D97706',
      softBg: 'rgba(245, 158, 11, 0.14)',
      message: 'Your wallet is under mild academic pressure.',
    };
  }
  return {
    mood: 'Send Maggi',
    emojiLabel: '🥲',
    color: '#DC2626',
    softBg: 'rgba(239, 68, 68, 0.14)',
    message: 'Your wallet called. It desperately wants a break.',
  };
}

export function getDaysInfo(): {
  dayOfMonth: number;
  daysInMonth: number;
  daysRemaining: number;
  monthLabel: string;
} {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const dayOfMonth = now.getDate();
  const daysRemaining = Math.max(1, daysInMonth - dayOfMonth);
  const monthLabel = now.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
  return {dayOfMonth, daysInMonth, daysRemaining, monthLabel};
}

export function computeDashboardStats(dataset: LedgerDataset) {
  const {profile, categories, transactions, savingsGoals, settings} = dataset;
  const allowance = Math.max(0, profile.monthlyAllowance || 0);
  const {dayOfMonth, daysInMonth, daysRemaining, monthLabel} = getDaysInfo();

  const spendByCategory: Record<string, number> = {};
  const countByCategory: Record<string, number> = {};
  const spendByDay: Record<string, number> = {};

  for (const cat of categories) {
    spendByCategory[cat.id] = 0;
    countByCategory[cat.id] = 0;
  }

  let totalSpent = 0;
  let weeklySpent = 0;
  const now = new Date();
  const weekCutoff = new Date(now);
  weekCutoff.setDate(now.getDate() - 6);
  const weekCutoffStr = weekCutoff.toISOString().slice(0, 10);

  let biggestTx: Transaction | null = null;

  for (const tx of transactions) {
    totalSpent += tx.amount;
    spendByCategory[tx.categoryId] = (spendByCategory[tx.categoryId] ?? 0) + tx.amount;
    countByCategory[tx.categoryId] = (countByCategory[tx.categoryId] ?? 0) + 1;
    spendByDay[tx.date] = (spendByDay[tx.date] ?? 0) + tx.amount;
    if (tx.date >= weekCutoffStr) {
      weeklySpent += tx.amount;
    }
    if (!biggestTx || tx.amount > biggestTx.amount) {
      biggestTx = tx;
    }
  }

  totalSpent = Math.round(totalSpent * 100) / 100;
  weeklySpent = Math.round(weeklySpent * 100) / 100;
  const remaining = Math.round((allowance - totalSpent) * 100) / 100;
  const percentSpent = allowance > 0 ? (totalSpent / allowance) * 100 : 0;
  const savingsPercent = allowance > 0 ? Math.max(0, Math.round((remaining / allowance) * 100)) : 0;

  // Daily average based on distinct tracked days or day-of-month floor of 1
  const activeDayCount = Math.max(1, Object.keys(spendByDay).length);
  const dailyAverage = totalSpent / Math.max(1, Math.min(dayOfMonth, activeDayCount + 2));
  const recommendedDaily = remaining > 0 ? remaining / daysRemaining : 0;

  // End-of-month prediction
  const burnRate = totalSpent / Math.max(1, Math.min(dayOfMonth, 14));
  const projectedRemainingDays = Math.min(daysRemaining, 18);
  const projectedExtraSpend = transactions.length > 0 ? burnRate * (projectedRemainingDays * 0.45) : 0;
  const projectedTotalSpend = Math.round(totalSpent + projectedExtraSpend);
  const projectedEndBalance = Math.round(allowance - projectedTotalSpend);

  // Top spending category
  let topCategory: Category | null = null;
  let topCategoryAmount = 0;
  for (const cat of categories) {
    const val = spendByCategory[cat.id] ?? 0;
    if (val > topCategoryAmount) {
      topCategoryAmount = val;
      topCategory = cat;
    }
  }

  // Highest spending day
  let highestDay = '';
  let highestDayAmount = 0;
  for (const [day, amt] of Object.entries(spendByDay)) {
    if (amt > highestDayAmount) {
      highestDayAmount = amt;
      highestDay = day;
    }
  }

  // Savings goals aggregate
  const totalGoalTarget = savingsGoals.reduce((s, g) => s + g.targetAmount, 0);
  const totalGoalSaved = savingsGoals.reduce((s, g) => s + g.currentAmount, 0);
  const savingsGoalProgress =
    totalGoalTarget > 0 ? Math.min(100, Math.round((totalGoalSaved / totalGoalTarget) * 100)) : 0;

  // Financial Health Score (0-100) transparent breakdown
  const budgetAdherence =
    allowance <= 0
      ? 20
      : percentSpent <= 70
        ? 40
        : percentSpent <= 85
          ? 32
          : percentSpent <= 100
            ? 22
            : Math.max(4, Math.round(20 - (percentSpent - 100) * 0.5));

  const targetSavings = Math.max(1, settings.monthlySavingsTarget || profile.savingsGoalAmount || 1000);
  const savingsRatio = Math.max(0, remaining) / targetSavings;
  const savingsProgress = Math.min(30, Math.round(savingsRatio * 30));

  const overLimitCategories = categories.filter(
    (c) => c.budget > 0 && (spendByCategory[c.id] ?? 0) > c.budget,
  ).length;
  const spendingConsistency = Math.max(6, Math.min(30, 30 - overLimitCategories * 6 + (transactions.length >= 5 ? 0 : -4)));

  const healthTotal = Math.min(100, Math.max(0, budgetAdherence + savingsProgress + spendingConsistency));
  const healthBreakdown: FinancialHealthBreakdown = {
    total: healthTotal,
    budgetAdherence,
    savingsProgress,
    spendingConsistency,
    label:
      healthTotal >= 82
        ? 'Financial Genius Zone'
        : healthTotal >= 64
          ? 'Solid Student Pace'
          : healthTotal >= 45
            ? 'Needs a Gentle Reset'
            : 'Wallet Recovery Mode',
    summary: `Scored ${budgetAdherence}/40 on budget adherence, ${savingsProgress}/30 on savings cushion, and ${spendingConsistency}/30 on category consistency.`,
  };

  // Financial Personality
  const foodSpend = (spendByCategory.food ?? 0) + (spendByCategory.coffee ?? 0);
  const funSpend = (spendByCategory.movies ?? 0) + (spendByCategory.entertainment ?? 0) + (spendByCategory.shopping ?? 0);
  const studySpend = (spendByCategory.books ?? 0) + (spendByCategory.projects ?? 0) + (spendByCategory.lab ?? 0);

  let personality: FinancialPersonality;
  if (totalSpent === 0 || percentSpent < 42) {
    personality = {
      title: 'The Smart Saver',
      subtitle: 'Quietly building an empire while everyone else orders extra cheese.',
      tag: 'Low Burn Rate',
      color: '#0D8A65',
    };
  } else if (totalSpent > 0 && foodSpend / totalSpent >= 0.36) {
    personality = {
      title: 'The Canteen CEO',
      subtitle: 'Your cold coffee guy definitely knows your attendance record.',
      tag: 'Food & Coffee Lead',
      color: '#F97316',
    };
  } else if (totalSpent > 0 && studySpend / totalSpent >= 0.28) {
    personality = {
      title: 'The Academic Investor',
      subtitle: 'Turning pocket money directly into books, labs, and GPA points.',
      tag: 'Study-First Mindset',
      color: '#65A30D',
    };
  } else if (totalSpent > 0 && funSpend / totalSpent >= 0.32) {
    personality = {
      title: 'The Weekend Spender',
      subtitle: 'Living for main-character moments, movies, and thrift finds.',
      tag: 'Experience Seeker',
      color: '#EC4899',
    };
  } else {
    personality = {
      title: 'The Balanced Boss',
      subtitle: 'Juggling canteen runs, commutes, and savings like a pro.',
      tag: 'Well-Rounded Budget',
      color: '#0EA5E9',
    };
  }

  // Badges
  const completedGoals = savingsGoals.filter((g) => g.currentAmount >= g.targetAmount).length;
  const completedChallenges = dataset.challenges.filter((c) => c.completed).length;
  const badges: BadgeItem[] = [
    {
      id: 'budget-boss',
      name: 'Budget Boss',
      description: 'Keep monthly spending under 70% of your allowance.',
      icon: 'crown',
      unlocked: allowance > 0 && percentSpent < 70 && transactions.length > 0,
      progressLabel: `${Math.round(percentSpent)}% used`,
    },
    {
      id: 'savings-superstar',
      name: 'Savings Superstar',
      description: 'Save at least 25% of your total goal targets.',
      icon: 'star',
      unlocked: savingsGoalProgress >= 25,
      progressLabel: `${savingsGoalProgress}% toward goals`,
    },
    {
      id: 'no-spend-hero',
      name: 'No-Spend Hero',
      description: 'Complete at least 1 saving challenge.',
      icon: 'flame',
      unlocked: completedChallenges >= 1,
      progressLabel: `${completedChallenges}/${dataset.challenges.length} challenges`,
    },
    {
      id: 'campus-master',
      name: 'Campus Money Master',
      description: 'Log 10 or more transactions accurately.',
      icon: 'award',
      unlocked: transactions.length >= 10,
      progressLabel: `${transactions.length}/10 logged`,
    },
    {
      id: 'financial-genius',
      name: 'Financial Genius',
      description: 'Achieve a Financial Health Score of 80+.',
      icon: 'sparkles',
      unlocked: healthTotal >= 80,
      progressLabel: `${healthTotal}/100 score`,
    },
    {
      id: 'wallet-survivor',
      name: 'Wallet Survivor',
      description: 'Complete a savings goal or stay positive at month end.',
      icon: 'shield',
      unlocked: completedGoals >= 1 || (remaining > 0 && settings.savingsStreakDays >= 5),
      progressLabel: `${settings.savingsStreakDays}-day streak`,
    },
  ];

  // Live Derived Notifications
  const notifications: NotificationItem[] = [];
  if (percentSpent > 90) {
    notifications.push({
      id: 'notif-budget-crit',
      title: 'Wallet Emergency',
      message: `You've used ${Math.round(percentSpent)}% of your ${formatMoney(allowance, profile.currency, {whole: true})} pocket money.`,
      tone: 'danger',
      timestamp: 'Just now',
    });
  } else if (percentSpent >= 70) {
    notifications.push({
      id: 'notif-budget-warn',
      title: 'Budget Getting Nervous',
      message: `${formatMoney(remaining, profile.currency, {whole: true})} left for the rest of ${monthLabel}.`,
      tone: 'warning',
      timestamp: 'Today',
    });
  } else {
    notifications.push({
      id: 'notif-budget-ok',
      title: 'Adulting unlocked!',
      message: `You're on track with ${savingsPercent}% of your pocket money still safe.`,
      tone: 'success',
      timestamp: 'Today',
    });
  }

  for (const cat of categories) {
    const val = spendByCategory[cat.id] ?? 0;
    if (cat.budget > 0 && val > cat.budget) {
      notifications.push({
        id: `notif-cat-${cat.id}`,
        title: `${cat.name} over budget`,
        message: `Spent ${formatMoney(val, profile.currency)} vs ${formatMoney(cat.budget, profile.currency)} limit.`,
        tone: 'warning',
        timestamp: 'Live',
      });
    }
  }

  const unlockedCount = badges.filter((b) => b.unlocked).length;
  if (unlockedCount > 0) {
    notifications.push({
      id: `notif-badges-${unlockedCount}`,
      title: `${unlockedCount} badge${unlockedCount === 1 ? '' : 's'} unlocked`,
      message: 'Check Savings Goals to admire your achievement shelf.',
      tone: 'info',
      timestamp: 'This month',
    });
  }

  return {
    allowance,
    totalSpent,
    remaining,
    percentSpent,
    savingsPercent,
    weeklySpent,
    dailyAverage: Math.round(dailyAverage),
    recommendedDaily: Math.round(recommendedDaily),
    projectedTotalSpend,
    projectedEndBalance,
    spendByCategory,
    countByCategory,
    spendByDay,
    topCategory,
    topCategoryAmount,
    biggestTx,
    highestDay,
    highestDayAmount,
    totalGoalTarget,
    totalGoalSaved,
    savingsGoalProgress,
    healthBreakdown,
    personality,
    badges,
    notifications,
    dayOfMonth,
    daysInMonth,
    daysRemaining,
    monthLabel,
    status: getBudgetStatus(percentSpent),
    mood: getMoneyMood(percentSpent),
  };
}

export type DashboardStats = ReturnType<typeof computeDashboardStats>;

export function generatePocketAIMessages(
  dataset: LedgerDataset,
  stats: DashboardStats,
  question?: string,
): string {
  const c = dataset.profile.currency;
  const firstName = getFirstName(dataset.profile.fullName);
  const foodAmt = (stats.spendByCategory.food ?? 0) + (stats.spendByCategory.coffee ?? 0);
  const travelAmt = stats.spendByCategory.travel ?? 0;
  const shoppingAmt = stats.spendByCategory.shopping ?? 0;
  const topName = stats.topCategory?.name ?? 'nothing yet';
  const q = (question ?? '').toLowerCase();

  if (q.includes('food') || q.includes('canteen') || q.includes('coffee')) {
    if (foodAmt === 0) return `Zero spent on food & coffee yet! Are you photosynthesizing, ${firstName}?`;
    return `You spent ${formatMoney(foodAmt, c)} on Food & Coffee so far. Your canteen is basically a business partner — trimming just 2 coffees a week saves around ${formatMoney(280, c)}!`;
  }

  if (q.includes('save') || q.includes('saving')) {
    if (stats.remaining > 0) {
      return `You still have ${formatMoney(stats.remaining, c)} left (${stats.savingsPercent}% cushion)! Moving ${formatMoney(Math.round(stats.remaining * 0.25), c)} into your Emergency Cushion today keeps you ahead of your goal.`;
    }
    return `Tough month, no guilt! Try one 48-hour No-Spend reset and log every ₹20+ purchase to bounce back fast.`;
  }

  if (q.includes('predict') || q.includes('month') || q.includes('end')) {
    return stats.projectedEndBalance >= 0
      ? `At your current pace (${formatMoney(stats.dailyAverage, c)}/day), I estimate you'll finish ${stats.monthLabel} with about ${formatMoney(stats.projectedEndBalance, c)} left. Solid trajectory!`
      : `Careful — at your current burn rate, you may end the month around ${formatMoney(Math.abs(stats.projectedEndBalance), c)} short. Aim for ${formatMoney(stats.recommendedDaily, c)}/day to land cleanly in the green.`;
  }

  if (q.includes('roast') || q.includes('funny') || q.includes('joke')) {
    if (shoppingAmt > 300) {
      return `Your Shopping category (${formatMoney(shoppingAmt, c)}) has serious main character energy. Meanwhile, your Travel budget (${formatMoney(travelAmt, c)}) is doing better than your attendance.`;
    }
    if (foodAmt > stats.allowance * 0.2) {
      return `${formatMoney(foodAmt, c)} on snacks and canteen food? ${firstName}, your stomach has a stronger startup funding round than most apps.`;
    }
    return `Honestly? ${formatMoney(stats.remaining, c)} still intact. Your wallet survived the week. Respect.`;
  }

  if (q.includes('budget') || q.includes('suggest')) {
    const foodSug = Math.round(stats.allowance * 0.3);
    const travelSug = Math.round(stats.allowance * 0.16);
    const studySug = Math.round(stats.allowance * 0.22);
    const funSug = Math.round(stats.allowance * 0.14);
    const saveSug = Math.max(0, stats.allowance - (foodSug + travelSug + studySug + funSug));
    return `Balanced split for ${formatMoney(stats.allowance, c)}: Food & Coffee ${formatMoney(foodSug, c)}, Study ${formatMoney(studySug, c)}, Travel ${formatMoney(travelSug, c)}, Fun ${formatMoney(funSug, c)}, and Savings ${formatMoney(saveSug, c)}.`;
  }

  // Default proactive insight
  if (dataset.transactions.length === 0) {
    return `Hey ${firstName}! Your ledger is fresh. Add your first expense and I'll start spotting patterns like a hawk with a spreadsheet.`;
  }
  if (stats.percentSpent > 90) {
    return `Wallet Emergency, ${firstName}! You're at ${Math.round(stats.percentSpent)}% used. Top culprit: ${topName} (${formatMoney(stats.topCategoryAmount, c)}). Let's switch to hostel chai mode for a few days.`;
  }
  if (stats.totalGoalSaved >= 1000) {
    return `${formatMoney(stats.totalGoalSaved, c)} parked in savings goals! Financial genius detected. Your top spend is ${topName} (${formatMoney(stats.topCategoryAmount, c)}), and your health score is ${stats.healthBreakdown.total}/100.`;
  }
  return `Hey ${firstName}! Budget maintained — ${stats.savingsPercent}% cushion left (${formatMoney(stats.remaining, c)}). Your biggest spend is ${topName} at ${formatMoney(stats.topCategoryAmount, c)}. Keep your daily spend under ${formatMoney(stats.recommendedDaily, c)} to cruise smoothly!`;
}

export function exportReportCSV(dataset: LedgerDataset, stats: DashboardStats): void {
  const catMap = new Map(dataset.categories.map((c) => [c.id, c.name]));
  const rows: string[][] = [
    ['PocketLedger Monthly Financial Report', stats.monthLabel],
    ['Student Name', dataset.profile.fullName],
    ['College', dataset.profile.college],
    ['Currency', dataset.profile.currency],
    ['Monthly Allowance', String(stats.allowance)],
    ['Total Spent', String(stats.totalSpent)],
    ['Remaining Balance', String(stats.remaining)],
    ['Financial Health Score', `${stats.healthBreakdown.total}/100`],
    [],
    ['Date', 'Time', 'Title', 'Category', 'Amount', 'Payment Method', 'Description'],
    ...dataset.transactions.map((t) => [
      t.date,
      t.time,
      t.title,
      catMap.get(t.categoryId) ?? t.categoryId,
      String(t.amount),
      t.paymentMethod,
      t.description,
    ]),
  ];

  const escape = (val: string) => `"${String(val).replace(/"/g, '""')}"`;
  const csv = rows.map((r) => r.map(escape).join(',')).join('\n');
  const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `pocketledger-report-${stats.monthLabel.toLowerCase().replace(/\s+/g, '-')}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function loadDataset(key: string, fallbackFactory: () => LedgerDataset): LedgerDataset {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallbackFactory();
    const parsed = JSON.parse(raw) as Partial<LedgerDataset>;
    const fb = fallbackFactory();
    return {
      profile: {...fb.profile, ...(parsed.profile ?? {})},
      categories: Array.isArray(parsed.categories) && parsed.categories.length > 0 ? parsed.categories : fb.categories,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : fb.transactions,
      savingsGoals: Array.isArray(parsed.savingsGoals) ? parsed.savingsGoals : fb.savingsGoals,
      challenges: Array.isArray(parsed.challenges) && parsed.challenges.length > 0 ? parsed.challenges : fb.challenges,
      settings: {...fb.settings, ...(parsed.settings ?? {})},
      readNotificationIds: Array.isArray(parsed.readNotificationIds) ? parsed.readNotificationIds : [],
    };
  } catch {
    return fallbackFactory();
  }
}

export function saveDataset(key: string, data: LedgerDataset): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Handle storage quota gracefully (e.g., very large avatars).
  }
}
