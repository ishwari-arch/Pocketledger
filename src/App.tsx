import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {AmbientBackground} from './components/AmbientBackground';
import {AnalyticsView} from './components/AnalyticsView';
import {BrandMark, ConfettiBurst} from './components/BrandVisuals';
import {CategoriesView} from './components/CategoriesView';
import {ClickEffects} from './components/ClickEffects';
import {CoinDropOverlay, type CoinDropEvent} from './components/CoinDropOverlay';
import {ConfirmModal} from './components/ConfirmModal';
import {CursorSmokeTrail} from './components/CursorSmokeTrail';
import {ScrollProgressBar, SectionPanel} from './components/MotionPrimitives';
import {OverviewView} from './components/OverviewView';
import {PlannerView} from './components/PlannerView';
import {PocketAIWidget} from './components/PocketAIWidget';
import {ProfileView} from './components/ProfileView';
import {SavingsView} from './components/SavingsView';
import {TopHeaderBar} from './components/SidebarAndTopBar';
import {SmartToolsView} from './components/SmartToolsView';
import {Toast, type ToastData} from './components/Toast';
import {TransactionDetailModal} from './components/TransactionDetailModal';
import {TransactionModal} from './components/TransactionModal';
import {TransactionsView} from './components/TransactionsView';
import {
  DesktopWalletSidebar,
  MobileWalletBar,
  type WalletStatMap,
} from './components/WalletCardStack';
import {
  CURRENCIES,
  STORAGE_KEYS,
  createDemoDataset,
  createInitialUserDataset,
  getTodayStr,
} from './data/defaults';
import {SECTION_ORDER, getSectionCssVars} from './data/sectionThemes';
import type {
  BudgetSettings,
  Category,
  LedgerDataset,
  NavView,
  SavingsGoal,
  StudentProfile,
  ThemeMode,
  Transaction,
} from './types/ledger';
import {
  computeDashboardStats,
  formatMoney,
  getFirstName,
  loadDataset,
  saveDataset,
} from './utils/analytics';

gsap.registerPlugin(ScrollTrigger);

interface ConfirmRequest {
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean;
  action: () => void;
}

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export default function App() {
  const [activeView, setActiveView] = useState<NavView>('overview');
  const [scrollProgress, setScrollProgress] = useState(0);

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEYS.theme);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEYS.mode) === 'demo';
    } catch {
      return false;
    }
  });

  const [userDataset, setUserDataset] = useState<LedgerDataset>(() =>
    loadDataset(STORAGE_KEYS.user, createInitialUserDataset),
  );
  const [demoDataset, setDemoDataset] = useState<LedgerDataset>(() =>
    loadDataset(STORAGE_KEYS.demo, createDemoDataset),
  );

  const dataset = isDemoMode ? demoDataset : userDataset;
  const setDataset = useCallback(
    (updater: (prev: LedgerDataset) => LedgerDataset) => {
      if (isDemoMode) {
        setDemoDataset(updater);
      } else {
        setUserDataset(updater);
      }
    },
    [isDemoMode],
  );

  // Persist datasets, mode, and theme
  useEffect(() => {
    saveDataset(STORAGE_KEYS.user, userDataset);
  }, [userDataset]);

  useEffect(() => {
    saveDataset(STORAGE_KEYS.demo, demoDataset);
  }, [demoDataset]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.mode, isDemoMode ? 'demo' : 'user');
    } catch {
      // Ignore storage restrictions.
    }
  }, [isDemoMode]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch {
      // Ignore storage restrictions.
    }
  }, [theme]);

  // Smoothly transition page background & left smoke colors per active section (800ms)
  useEffect(() => {
    const vars = getSectionCssVars(activeView, theme === 'dark');
    const root = document.documentElement;
    Object.entries(vars).forEach(([key, val]) => {
      root.style.setProperty(key, val);
    });
  }, [activeView, theme]);

  // Derived analytics
  const stats = useMemo(() => computeDashboardStats(dataset), [dataset]);
  const currency = dataset.profile.currency;
  const symbol = CURRENCIES[currency]?.symbol ?? '₹';

  // Live mini stats displayed on each Wallet Card-Stack tab
  const walletStats: WalletStatMap = useMemo(
    () => ({
      overview:
        stats.remaining >= 0
          ? `${formatMoney(stats.remaining, currency, {whole: true})} left`
          : `${formatMoney(Math.abs(stats.remaining), currency, {whole: true})} over`,
      categories: `${dataset.categories.length} budgets`,
      transactions: `${dataset.transactions.length} entries`,
      planner: `${formatMoney(stats.allowance, currency, {whole: true})} cap`,
      savings: `${stats.savingsGoalProgress}% funded`,
      analytics: `Score ${stats.healthBreakdown.total}/100`,
      tools: `Afford Check`,
      profile: getFirstName(dataset.profile.fullName),
    }),
    [currency, dataset.categories.length, dataset.profile.fullName, dataset.transactions.length, stats],
  );

  // UI overlays & micro-interactions
  const [txFilterCat, setTxFilterCat] = useState<string>('all');
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [modalDefaultCat, setModalDefaultCat] = useState<string | undefined>(undefined);
  const [detailTx, setDetailTx] = useState<Transaction | null>(null);
  const [confirmReq, setConfirmReq] = useState<ConfirmRequest | null>(null);

  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [pulseKey, setPulseKey] = useState(0);
  const [confettiKey, setConfettiKey] = useState(0);
  const [coinDrop, setCoinDrop] = useState<CoinDropEvent>({key: 0});
  const [toast, setToast] = useState<ToastData | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const highlightTimerRef = useRef<number | null>(null);
  const toastSeqRef = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);
  const programmaticScrollRef = useRef(false);
  const programmaticTimerRef = useRef<number | null>(null);
  const rafScrollRef = useRef<number | null>(null);

  // Lenis-style smooth scrolling synced with GSAP ScrollTrigger
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const lenis = new Lenis({
      duration: 0.9,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.1,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', () => {
      ScrollTrigger.update();
    });

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Pause smooth scrolling while modals are open so inner scroll feels native
  useEffect(() => {
    const anyModal = txModalOpen || Boolean(detailTx) || Boolean(confirmReq);
    if (anyModal) {
      lenisRef.current?.stop();
    } else {
      lenisRef.current?.start();
    }
  }, [txModalOpen, detailTx, confirmReq]);

  // Scroll-spy: update active section + continuous progress for smoke hue/position shift
  useEffect(() => {
    let rafId = 0;
    const measure = () => {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / maxScroll)));

      if (programmaticScrollRef.current) return;

      const anchorY = window.innerHeight * 0.34;
      let current: NavView = 'overview';
      for (const id of SECTION_ORDER) {
        const el = document.getElementById(`section-${id}`);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= anchorY) {
          current = id;
        }
      }
      setActiveView((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', onScroll, {passive: true});
    window.addEventListener('resize', onScroll, {passive: true});
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const showToast = useCallback(
    (
      message: string,
      options?: {celebration?: boolean; actionLabel?: string; onAction?: () => void},
    ) => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      toastSeqRef.current += 1;
      const id = toastSeqRef.current;
      setToast({
        id,
        message,
        celebration: options?.celebration,
        actionLabel: options?.actionLabel,
        onAction: options?.onAction,
      });
      toastTimerRef.current = window.setTimeout(() => {
        setToast((curr) => (curr?.id === id ? null : curr));
      }, 4200);
    },
    [],
  );

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  const triggerHighlight = useCallback((id: string) => {
    if (highlightTimerRef.current !== null) window.clearTimeout(highlightTimerRef.current);
    setHighlightedId(id);
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedId((curr) => (curr === id ? null : curr));
    }, 1500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (highlightTimerRef.current !== null) window.clearTimeout(highlightTimerRef.current);
      if (programmaticTimerRef.current !== null) window.clearTimeout(programmaticTimerRef.current);
      if (rafScrollRef.current !== null) window.cancelAnimationFrame(rafScrollRef.current);
    };
  }, []);

  // Slide smoothly to a section (easeInOutCubic, 700ms)
  const slideToSection = useCallback((view: NavView) => {
    const el = document.getElementById(`section-${view}`);
    if (!el) return;

    const headerOffset = 72;
    const targetY = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerOffset);

    programmaticScrollRef.current = true;
    if (programmaticTimerRef.current !== null) {
      window.clearTimeout(programmaticTimerRef.current);
    }
    programmaticTimerRef.current = window.setTimeout(() => {
      programmaticScrollRef.current = false;
    }, 820);

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      window.scrollTo(0, targetY);
      return;
    }

    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, {
        duration: 0.7,
        easing: easeInOutCubic,
      });
      return;
    }

    // Fallback manual 700ms easeInOutCubic animation
    if (rafScrollRef.current !== null) window.cancelAnimationFrame(rafScrollRef.current);
    const startY = window.scrollY;
    const delta = targetY - startY;
    const start = performance.now();
    const duration = 700;

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = easeInOutCubic(progress);
      window.scrollTo(0, startY + delta * eased);
      if (progress < 1) {
        rafScrollRef.current = window.requestAnimationFrame(step);
      } else {
        rafScrollRef.current = null;
      }
    };
    rafScrollRef.current = window.requestAnimationFrame(step);
  }, []);

  // Navigation helpers
  const handleSelectView = useCallback(
    (view: NavView, origin?: {x: number; y: number}) => {
      setActiveView(view);
      setCoinDrop((prev) => ({key: prev.key + 1, originX: origin?.x, originY: origin?.y}));
      slideToSection(view);
    },
    [slideToSection],
  );

  const handleFilterByCategory = useCallback(
    (categoryId: string) => {
      setTxFilterCat(categoryId);
      setActiveView('transactions');
      slideToSection('transactions');
    },
    [slideToSection],
  );

  // Transaction CRUD
  const openAddExpense = useCallback((defaultCat?: string) => {
    setEditingTx(null);
    setModalDefaultCat(defaultCat);
    setTxModalOpen(true);
  }, []);

  const openEditExpense = useCallback((tx: Transaction) => {
    setEditingTx(tx);
    setModalDefaultCat(tx.categoryId);
    setTxModalOpen(true);
  }, []);

  const handleSaveTransaction = useCallback(
    (data: Omit<Transaction, 'id' | 'createdAt'>, existingId?: string) => {
      if (existingId) {
        setDataset((prev) => ({
          ...prev,
          transactions: prev.transactions.map((t) =>
            t.id === existingId ? {...t, ...data} : t,
          ),
        }));
        setPulseKey((k) => k + 1);
        triggerHighlight(existingId);
        showToast(`Updated "${data.title}" (${formatMoney(data.amount, currency)}).`);
      } else {
        const newId = `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const nextTx: Transaction = {id: newId, createdAt: Date.now(), ...data};
        setDataset((prev) => ({
          ...prev,
          transactions: [nextTx, ...prev.transactions],
        }));
        setPulseKey((k) => k + 1);
        triggerHighlight(newId);
        const catName =
          dataset.categories.find((c) => c.id === data.categoryId)?.name ?? 'Expenses';
        const nextRem = stats.remaining - data.amount;
        showToast(
          nextRem >= 0
            ? `Added ${formatMoney(data.amount, currency)} to ${catName} · ${formatMoney(nextRem, currency)} left`
            : `Wallet alert! Added ${formatMoney(data.amount, currency)} — now ${formatMoney(Math.abs(nextRem), currency)} over budget`,
        );
      }
    },
    [currency, dataset.categories, setDataset, showToast, stats.remaining, triggerHighlight],
  );

  const requestDeleteTransaction = useCallback(
    (tx: Transaction) => {
      setConfirmReq({
        title: 'Delete this expense?',
        message: `"${tx.title}" (${formatMoney(tx.amount, currency)}) will be removed and your balances will recalculate immediately.`,
        confirmLabel: 'Delete Expense',
        danger: true,
        action: () => {
          const snapshot = tx;
          setDataset((prev) => ({
            ...prev,
            transactions: prev.transactions.filter((t) => t.id !== tx.id),
          }));
          setPulseKey((k) => k + 1);
          setConfirmReq(null);
          showToast(`Removed "${tx.title}"`, {
            actionLabel: 'Undo',
            onAction: () => {
              setDataset((prev) => ({
                ...prev,
                transactions: [snapshot, ...prev.transactions],
              }));
              setPulseKey((k) => k + 1);
              triggerHighlight(snapshot.id);
              dismissToast();
            },
          });
        },
      });
    },
    [currency, dismissToast, setDataset, showToast, triggerHighlight],
  );

  // Quick log from "Can I Afford It?"
  const handleQuickLogPurchase = useCallback(
    (title: string, amount: number) => {
      const now = new Date();
      const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      handleSaveTransaction({
        title,
        amount,
        categoryId: 'shopping',
        date: getTodayStr(),
        time,
        paymentMethod: 'UPI',
        description: 'Logged from "Can I Afford It?" calculator.',
      });
    },
    [handleSaveTransaction],
  );

  // Categories CRUD
  const handleAddCategory = useCallback(
    (cat: Omit<Category, 'id'>) => {
      const id = `cat-${Date.now()}`;
      setDataset((prev) => ({...prev, categories: [...prev.categories, {id, ...cat}]}));
      showToast(`Created category "${cat.name}".`, {celebration: true});
    },
    [setDataset, showToast],
  );

  const handleUpdateCategory = useCallback(
    (updated: Category) => {
      setDataset((prev) => ({
        ...prev,
        categories: prev.categories.map((c) => (c.id === updated.id ? updated : c)),
      }));
      showToast(`Updated "${updated.name}".`);
    },
    [setDataset, showToast],
  );

  const requestDeleteCategory = useCallback(
    (cat: Category) => {
      setConfirmReq({
        title: `Delete "${cat.name}"?`,
        message: 'Transactions in this category will be moved to "Other Expenses" so nothing is lost.',
        confirmLabel: 'Delete Category',
        danger: true,
        action: () => {
          setDataset((prev) => ({
            ...prev,
            categories: prev.categories.filter((c) => c.id !== cat.id),
            transactions: prev.transactions.map((t) =>
              t.categoryId === cat.id ? {...t, categoryId: 'other'} : t,
            ),
          }));
          if (txFilterCat === cat.id) setTxFilterCat('all');
          setConfirmReq(null);
          showToast(`Deleted "${cat.name}".`);
        },
      });
    },
    [setDataset, showToast, txFilterCat],
  );

  // Budget Planner handlers
  const handleUpdateAllowance = useCallback(
    (val: number) => {
      setDataset((prev) => ({
        ...prev,
        profile: {...prev.profile, monthlyAllowance: val},
      }));
    },
    [setDataset],
  );

  const handleUpdateSettings = useCallback(
    (patch: Partial<BudgetSettings>) => {
      setDataset((prev) => ({
        ...prev,
        settings: {...prev.settings, ...patch},
      }));
    },
    [setDataset],
  );

  const handleUpdateCategoryBudget = useCallback(
    (categoryId: string, budget: number) => {
      setDataset((prev) => ({
        ...prev,
        categories: prev.categories.map((c) => (c.id === categoryId ? {...c, budget} : c)),
      }));
    },
    [setDataset],
  );

  const handleAutoBalance = useCallback(() => {
    const allowance = dataset.profile.monthlyAllowance || 8000;
    const weights: Record<string, number> = {
      food: 0.22,
      coffee: 0.08,
      travel: 0.14,
      books: 0.12,
      projects: 0.07,
      lab: 0.05,
      shopping: 0.06,
      entertainment: 0.05,
      movies: 0.06,
      recharge: 0.03,
      subscriptions: 0.02,
      personal: 0.03,
      emergency: 0.03,
      other: 0.04,
    };
    const savingsTarget = Math.round(allowance * 0.18);
    const spendable = allowance - savingsTarget;
    setDataset((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        monthlySavingsTarget: savingsTarget,
        weeklyLimit: Math.round(spendable / 4),
      },
      categories: prev.categories.map((c) => ({
        ...c,
        budget:
          c.id === 'savings'
            ? savingsTarget
            : c.id === 'hostel'
              ? 0
              : Math.round((spendable * (weights[c.id] ?? 0.03)) / 10) * 10,
      })),
    }));
    showToast('Smart budgets auto-balanced to your allowance!', {celebration: true});
  }, [dataset.profile.monthlyAllowance, setDataset, showToast]);

  // Savings Goals & Challenges
  const handleAddGoal = useCallback(
    (goal: Omit<SavingsGoal, 'id'>) => {
      const id = `goal-${Date.now()}`;
      setDataset((prev) => ({...prev, savingsGoals: [...prev.savingsGoals, {id, ...goal}]}));
      showToast(`Created goal "${goal.name}"!`, {celebration: true});
    },
    [setDataset, showToast],
  );

  const handleContributeGoal = useCallback(
    (goalId: string, amount: number) => {
      let achievedName = '';
      setDataset((prev) => ({
        ...prev,
        savingsGoals: prev.savingsGoals.map((g) => {
          if (g.id !== goalId) return g;
          const nextAmt = g.currentAmount + amount;
          if (g.currentAmount < g.targetAmount && nextAmt >= g.targetAmount) {
            achievedName = g.name;
          }
          return {...g, currentAmount: nextAmt};
        }),
      }));
      if (achievedName) {
        setConfettiKey((k) => k + 1);
        showToast(`Goal achieved: ${achievedName}! Financial genius detected.`, {celebration: true});
      } else {
        showToast(`Added ${formatMoney(amount, currency)} to your savings goal!`);
      }
    },
    [currency, setDataset, showToast],
  );

  const requestDeleteGoal = useCallback(
    (goal: SavingsGoal) => {
      setConfirmReq({
        title: `Delete "${goal.name}"?`,
        message: 'This savings goal will be removed from your tracker.',
        confirmLabel: 'Delete Goal',
        danger: true,
        action: () => {
          setDataset((prev) => ({
            ...prev,
            savingsGoals: prev.savingsGoals.filter((g) => g.id !== goal.id),
          }));
          setConfirmReq(null);
          showToast(`Removed goal "${goal.name}".`);
        },
      });
    },
    [setDataset, showToast],
  );

  const handleToggleChallenge = useCallback(
    (challengeId: string) => {
      let completedNow = false;
      setDataset((prev) => ({
        ...prev,
        challenges: prev.challenges.map((ch) => {
          if (ch.id !== challengeId) return ch;
          completedNow = !ch.completed;
          return {...ch, completed: !ch.completed};
        }),
        settings: {
          ...prev.settings,
          savingsStreakDays: completedNow
            ? prev.settings.savingsStreakDays + 1
            : Math.max(0, prev.settings.savingsStreakDays - 1),
        },
      }));
      if (completedNow) {
        setConfettiKey((k) => k + 1);
        showToast('Challenge crushed! Adulting unlocked.', {celebration: true});
      }
    },
    [setDataset, showToast],
  );

  // Profile
  const handleSaveProfile = useCallback(
    (next: StudentProfile) => {
      setDataset((prev) => ({
        ...prev,
        profile: next,
        settings: {
          ...prev.settings,
          monthlySavingsTarget: next.savingsGoalAmount || prev.settings.monthlySavingsTarget,
        },
      }));
      showToast('Student profile saved locally!', {celebration: true});
    },
    [setDataset, showToast],
  );

  // Notifications
  const handleMarkAllRead = useCallback(() => {
    setDataset((prev) => ({
      ...prev,
      readNotificationIds: stats.notifications.map((n) => n.id),
    }));
  }, [setDataset, stats.notifications]);

  // Demo mode controls
  const handleToggleDemoMode = useCallback(() => {
    setIsDemoMode((prev) => {
      const next = !prev;
      showToast(
        next
          ? 'Judge Demo Mode enabled! Your real data is safely separated.'
          : 'Exited Demo Mode — back to your personal ledger.',
        {celebration: next},
      );
      return next;
    });
    setPulseKey((k) => k + 1);
  }, [showToast]);

  const handleResetDemo = useCallback(() => {
    setConfirmReq({
      title: 'Reset Judge Demo Data?',
      message: 'This restores the sample student profile, transactions, goals, and budgets for Demo Mode.',
      confirmLabel: 'Reset Demo',
      danger: false,
      action: () => {
        setDemoDataset(createDemoDataset());
        setConfirmReq(null);
        setPulseKey((k) => k + 1);
        showToast('Demo data freshly reset!');
      },
    });
  }, [showToast]);

  return (
    <div className="relative min-h-screen flex text-[var(--pl-ink)] overflow-x-clip">
      {/* Top purple-to-teal scroll progress bar */}
      <ScrollProgressBar />

      {/* Fixed left-side smoky background + dynamic 800ms section color gradient */}
      <AmbientBackground currencySymbol={symbol} scrollProgress={scrollProgress} />

      {/* Desktop Overlapping Wallet Card-Stack Sidebar */}
      <DesktopWalletSidebar
        activeView={activeView}
        statsMap={walletStats}
        onSelectView={handleSelectView}
        isDemoMode={isDemoMode}
        onToggleDemoMode={handleToggleDemoMode}
        onResetDemo={handleResetDemo}
      />

      {/* Right Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        <TopHeaderBar
          activeView={activeView}
          onSelectView={handleSelectView}
          profile={dataset.profile}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
          isDemoMode={isDemoMode}
          onToggleDemoMode={handleToggleDemoMode}
          notifications={stats.notifications}
          readNotificationIds={dataset.readNotificationIds}
          onMarkAllRead={handleMarkAllRead}
          onOpenAddExpense={() => openAddExpense()}
        />

        {/* All 8 sections rendered as full-screen stacked sliding cards */}
        <main className="flex-1 w-full max-w-[1380px] mx-auto px-3 sm:px-5 lg:px-8 pt-2 pb-28 lg:pb-16 space-y-6">
          <SectionPanel id="overview" zIndex={10}>
            <OverviewView
              dataset={dataset}
              stats={stats}
              pulseKey={pulseKey}
              isDemoMode={isDemoMode}
              onToggleDemoMode={handleToggleDemoMode}
              onOpenAddExpense={openAddExpense}
              onSelectView={handleSelectView}
              onFilterByCategory={handleFilterByCategory}
              onViewTransaction={setDetailTx}
            />
          </SectionPanel>

          <SectionPanel id="categories" zIndex={11}>
            <CategoriesView
              categories={dataset.categories}
              stats={stats}
              currency={currency}
              onAddCategory={handleAddCategory}
              onUpdateCategory={handleUpdateCategory}
              onDeleteCategory={requestDeleteCategory}
              onFilterByCategory={handleFilterByCategory}
            />
          </SectionPanel>

          <SectionPanel id="transactions" zIndex={12}>
            <TransactionsView
              transactions={dataset.transactions}
              categories={dataset.categories}
              currency={currency}
              initialCategoryFilter={txFilterCat}
              highlightedId={highlightedId}
              onCategoryFilterChange={setTxFilterCat}
              onOpenAdd={openAddExpense}
              onEdit={openEditExpense}
              onDelete={requestDeleteTransaction}
              onViewDetails={setDetailTx}
            />
          </SectionPanel>

          <SectionPanel id="planner" zIndex={13}>
            <PlannerView
              allowance={dataset.profile.monthlyAllowance}
              settings={dataset.settings}
              categories={dataset.categories}
              currency={currency}
              stats={stats}
              onUpdateAllowance={handleUpdateAllowance}
              onUpdateSettings={handleUpdateSettings}
              onUpdateCategoryBudget={handleUpdateCategoryBudget}
              onAutoBalance={handleAutoBalance}
            />
          </SectionPanel>

          <SectionPanel id="savings" zIndex={14}>
            <SavingsView
              goals={dataset.savingsGoals}
              challenges={dataset.challenges}
              streakDays={dataset.settings.savingsStreakDays}
              currency={currency}
              stats={stats}
              onAddGoal={handleAddGoal}
              onContributeGoal={handleContributeGoal}
              onDeleteGoal={requestDeleteGoal}
              onToggleChallenge={handleToggleChallenge}
            />
          </SectionPanel>

          <SectionPanel id="analytics" zIndex={15}>
            <AnalyticsView dataset={dataset} stats={stats} />
          </SectionPanel>

          <SectionPanel id="tools" zIndex={16}>
            <SmartToolsView
              currency={currency}
              stats={stats}
              onQuickLogPurchase={handleQuickLogPurchase}
            />
          </SectionPanel>

          <SectionPanel id="profile" zIndex={17} isLast>
            <ProfileView
              profile={dataset.profile}
              stats={stats}
              onSaveProfile={handleSaveProfile}
            />

            <footer className="mt-12 pt-6 border-t border-[var(--pl-border)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--pl-ink-muted)]">
              <div className="flex items-center gap-2.5">
                <div className="logo-shimmer rounded-md shrink-0">
                  <BrandMark className="w-5 h-5" />
                </div>
                <span className="font-display font-bold text-[var(--pl-ink)]">PocketLedger</span>
                <span aria-hidden="true">·</span>
                <span>Local-only Student Finance Studio</span>
              </div>
              <p>Little expenses. Big plot twists. All data stays safely in your browser.</p>
            </footer>
          </SectionPanel>
        </main>
      </div>

      {/* Mobile Bottom Wallet Carousel */}
      <MobileWalletBar
        activeView={activeView}
        statsMap={walletStats}
        onSelectView={handleSelectView}
      />

      {/* Global Interactive Systems */}
      <PocketAIWidget dataset={dataset} stats={stats} />

      <TransactionModal
        isOpen={txModalOpen}
        editingTx={editingTx}
        defaultCategoryId={modalDefaultCat}
        categories={dataset.categories}
        currency={currency}
        monthlyAllowance={stats.allowance}
        totalSpent={stats.totalSpent}
        spendByCategory={stats.spendByCategory}
        onClose={() => setTxModalOpen(false)}
        onSave={handleSaveTransaction}
      />

      <TransactionDetailModal
        transaction={detailTx}
        category={dataset.categories.find((c) => c.id === detailTx?.categoryId)}
        currency={currency}
        onClose={() => setDetailTx(null)}
        onEdit={openEditExpense}
        onDelete={requestDeleteTransaction}
      />

      <ConfirmModal
        isOpen={Boolean(confirmReq)}
        title={confirmReq?.title ?? ''}
        message={confirmReq?.message ?? ''}
        confirmLabel={confirmReq?.confirmLabel}
        danger={confirmReq?.danger}
        onConfirm={() => confirmReq?.action()}
        onCancel={() => setConfirmReq(null)}
      />

      <CursorSmokeTrail />
      <ClickEffects />
      <CoinDropOverlay event={coinDrop} currencySymbol={symbol} />
      <ConfettiBurst triggerKey={confettiKey} />
      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
