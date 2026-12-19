import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {
  BarChart3,
  Bell,
  Calculator,
  Grid2x2,
  LayoutDashboard,
  Menu,
  Moon,
  PiggyBank,
  Plus,
  ReceiptText,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Sun,
  User,
  X,
} from 'lucide-react';
import type {NavView, NotificationItem, StudentProfile, ThemeMode} from '../types/ledger';
import {getFirstName} from '../utils/analytics';
import {BrandMark} from './BrandVisuals';

interface SidebarAndTopBarProps {
  activeView: NavView;
  onSelectView: (view: NavView, origin?: {x: number; y: number}) => void;
  profile: StudentProfile;
  theme: ThemeMode;
  onToggleTheme: () => void;
  isDemoMode: boolean;
  onToggleDemoMode: () => void;
  onResetDemo: () => void;
  notifications: NotificationItem[];
  readNotificationIds: string[];
  onMarkAllRead: () => void;
  onOpenAddExpense: () => void;
}

const NAV_ITEMS: {id: NavView; label: string; shortLabel: string; icon: typeof LayoutDashboard}[] = [
  {id: 'overview', label: 'Overview', shortLabel: 'Overview', icon: LayoutDashboard},
  {id: 'categories', label: 'Categories', shortLabel: 'Categories', icon: Grid2x2},
  {id: 'transactions', label: 'Transactions', shortLabel: 'History', icon: ReceiptText},
  {id: 'planner', label: 'Budget Planner', shortLabel: 'Planner', icon: SlidersHorizontal},
  {id: 'savings', label: 'Savings Goals', shortLabel: 'Savings', icon: PiggyBank},
  {id: 'analytics', label: 'Analytics & Report', shortLabel: 'Analytics', icon: BarChart3},
  {id: 'tools', label: 'Smart Tools', shortLabel: 'Tools', icon: Calculator},
  {id: 'profile', label: 'Student Profile', shortLabel: 'Profile', icon: User},
];

const MOBILE_QUICK_TABS: NavView[] = ['overview', 'categories', 'transactions', 'analytics', 'profile'];

function DesktopSidebarNav({
  activeView,
  onSelectView,
}: {
  activeView: NavView;
  onSelectView: (view: NavView, origin?: {x: number; y: number}) => void;
}) {
  const navRef = useRef<HTMLElement>(null);
  const btnRefs = useRef<Partial<Record<NavView, HTMLButtonElement | null>>>({});
  const [indicator, setIndicator] = useState<{top: number; height: number; ready: boolean}>({
    top: 0,
    height: 44,
    ready: false,
  });

  useLayoutEffect(() => {
    const activeBtn = btnRefs.current[activeView];
    if (activeBtn) {
      setIndicator({
        top: activeBtn.offsetTop,
        height: activeBtn.offsetHeight,
        ready: true,
      });
    }
  }, [activeView]);

  return (
    <nav
      ref={navRef}
      aria-label="Dashboard sections"
      className="relative space-y-1 flex-1 overflow-y-auto pr-0.5"
    >
      {/* Smooth sliding primary purple active pill */}
      {indicator.ready && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 right-0.5 rounded-2xl bg-gradient-to-r from-[#5B35A6] via-[#6D44BE] to-[#7E57C2] shadow-[0_10px_24px_-6px_rgba(91,53,166,0.48),0_0_0_1px_rgba(255,255,255,0.22)_inset]"
          style={{
            transform: `translateY(${indicator.top}px)`,
            height: `${indicator.height}px`,
            transition: 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1), height 260ms ease',
          }}
        />
      )}

      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = activeView === item.id;
        return (
          <button
            key={item.id}
            ref={(el) => {
              btnRefs.current[item.id] = el;
            }}
            type="button"
            data-sparkle-cta="true"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              onSelectView(item.id, {x: rect.left + rect.width / 2, y: rect.top + rect.height / 2});
            }}
            aria-current={active ? 'page' : undefined}
            className={`relative z-10 w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
              active
                ? 'text-white scale-[1.015]'
                : 'text-[var(--pl-ink-muted)] hover:bg-[var(--pl-surface-muted)] hover:text-[var(--pl-ink)] hover:translate-x-0.5'
            }`}
          >
            <Icon className={`w-[18px] h-[18px] shrink-0 transition-transform duration-200 ${active ? 'scale-110' : ''}`} />
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function Sidebar({
  activeView,
  onSelectView,
  mobileOpen,
  onCloseMobile,
  isDemoMode,
  onToggleDemoMode,
  onResetDemo,
}: {
  activeView: NavView;
  onSelectView: (view: NavView, origin?: {x: number; y: number}) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  isDemoMode: boolean;
  onToggleDemoMode: () => void;
  onResetDemo: () => void;
}) {
  const renderBrandHeader = () => (
    <button
      type="button"
      onClick={() => {
        onSelectView('overview');
        onCloseMobile();
      }}
      className="flex items-center gap-3 px-2 py-1 mb-7 text-left cursor-pointer group"
    >
      <div className="logo-shimmer rounded-2xl shrink-0 shadow-md transition-transform duration-300 group-hover:scale-105">
        <BrandMark className="w-9 h-9" />
      </div>
      <div className="min-w-0">
        <span className="logo-shimmer inline-block rounded font-display text-xl font-extrabold tracking-tight text-[var(--pl-ink)] leading-none">
          PocketLedger
        </span>
        <span className="block text-[11px] font-medium text-[var(--pl-ink-muted)] mt-1">
          Student Finance Studio
        </span>
      </div>
    </button>
  );

  const renderDemoFooter = () => (
    <div className="mt-5 pt-4 border-t border-[var(--pl-border)] space-y-2">
      <div
        className={`p-3.5 rounded-2xl border text-xs space-y-2.5 ${
          isDemoMode
            ? 'bg-amber-500/12 border-amber-500/30 text-amber-800 dark:text-amber-200'
            : 'bg-[var(--pl-surface-muted)] border-[var(--pl-border)] text-[var(--pl-ink-muted)]'
        }`}
      >
        <div className="flex items-center gap-2 font-semibold text-[var(--pl-ink)]">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0 animate-sparkle" />
          <span>{isDemoMode ? 'Judge Demo Active' : 'Interactive Demo'}</span>
        </div>
        <p className="leading-relaxed text-[11px]">
          {isDemoMode
            ? 'Exploring sample data safely separate from your personal ledger.'
            : 'Load realistic student data to preview every chart & AI insight.'}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-sparkle-cta="true"
            onClick={onToggleDemoMode}
            className={`flex-1 h-8 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
              isDemoMode
                ? 'bg-amber-600 text-white hover:bg-amber-700'
                : 'bg-[var(--pl-ink)] text-[var(--pl-canvas)] hover:opacity-90'
            }`}
          >
            {isDemoMode ? 'Exit Demo' : 'Try Demo'}
          </button>
          {isDemoMode && (
            <button
              type="button"
              onClick={onResetDemo}
              title="Reset demo data"
              className="w-8 h-8 rounded-full flex items-center justify-center bg-black/10 dark:bg-white/10 hover:bg-black/20 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
      <p className="text-[10px] text-center text-[var(--pl-ink-soft)]">
        Stored locally in your browser
      </p>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar with Sliding Indicator */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-[260px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-[var(--pl-glass-nav)] backdrop-blur-xl border-r border-[var(--pl-border)]">
        <div className="flex flex-col h-full p-5">
          {renderBrandHeader()}
          <DesktopSidebarNav activeView={activeView} onSelectView={onSelectView} />
          {renderDemoFooter()}
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="no-print lg:hidden fixed inset-0 z-50 flex">
          <div
            onClick={onCloseMobile}
            className="modal-backdrop-enter fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[278px] max-w-[85vw] h-full bg-[var(--pl-surface-solid)] border-r border-[var(--pl-border)] shadow-2xl">
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-[var(--pl-ink-muted)] hover:bg-[var(--pl-surface-muted)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex flex-col h-full p-5">
              {renderBrandHeader()}
              <nav aria-label="Mobile dashboard sections" className="space-y-1 flex-1 overflow-y-auto">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-sparkle-cta="true"
                      onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        onSelectView(item.id, {x: rect.left + rect.width / 2, y: rect.top + rect.height / 2});
                        onCloseMobile();
                      }}
                      aria-current={active ? 'page' : undefined}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-all duration-200 cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-[#5B35A6] to-[#7E57C2] text-white shadow-[0_8px_20px_-6px_rgba(91,53,166,0.48)]'
                          : 'text-[var(--pl-ink-muted)] hover:bg-[var(--pl-surface-muted)] hover:text-[var(--pl-ink)]'
                      }`}
                    >
                      <Icon className="w-[18px] h-[18px] shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
              {renderDemoFooter()}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

function MobileQuickTabs({
  activeView,
  onSelectView,
}: {
  activeView: NavView;
  onSelectView: (view: NavView, origin?: {x: number; y: number}) => void;
}) {
  const tabRefs = useRef<Partial<Record<NavView, HTMLButtonElement | null>>>({});
  const [pill, setPill] = useState<{left: number; width: number; visible: boolean}>({
    left: 0,
    width: 0,
    visible: false,
  });

  useLayoutEffect(() => {
    const isInStrip = MOBILE_QUICK_TABS.includes(activeView);
    const el = tabRefs.current[activeView];
    if (isInStrip && el) {
      setPill({left: el.offsetLeft, width: el.offsetWidth, visible: true});
    } else {
      setPill((p) => ({...p, visible: false}));
    }
  }, [activeView]);

  return (
    <div className="no-print lg:hidden sticky top-[72px] z-20 px-4 py-2 bg-[var(--pl-glass-nav)] backdrop-blur-xl border-b border-[var(--pl-border)] overflow-x-auto">
      <div className="relative inline-flex items-center gap-1 min-w-max">
        {pill.visible && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-[#5B35A6] to-[#7E57C2] shadow-[0_6px_16px_-4px_rgba(91,53,166,0.5)]"
            style={{
              transform: `translateX(${pill.left}px)`,
              width: `${pill.width}px`,
              transition: 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1), width 260ms ease',
            }}
          />
        )}
        {MOBILE_QUICK_TABS.map((id) => {
          const item = NAV_ITEMS.find((n) => n.id === id)!;
          const Icon = item.icon;
          const active = activeView === id;
          return (
            <button
              key={id}
              ref={(el) => {
                tabRefs.current[id] = el;
              }}
              type="button"
              data-sparkle-cta="true"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                onSelectView(id, {x: rect.left + rect.width / 2, y: rect.top + rect.height / 2});
              }}
              aria-current={active ? 'page' : undefined}
              className={`relative z-10 inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-semibold whitespace-nowrap transition-colors duration-200 cursor-pointer ${
                active ? 'text-white' : 'text-[var(--pl-ink-muted)] hover:text-[var(--pl-ink)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function TopHeaderBar({
  activeView,
  onSelectView,
  profile,
  theme,
  onToggleTheme,
  isDemoMode,
  onToggleDemoMode,
  notifications,
  readNotificationIds,
  onMarkAllRead,
  onOpenAddExpense,
}: Omit<SidebarAndTopBarProps, 'onResetDemo'> & {onOpenMobileMenu?: () => void}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !readNotificationIds.includes(n.id)).length;
  const firstName = getFirstName(profile.fullName);
  const initials = firstName.slice(0, 2).toUpperCase();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const currentLabel = NAV_ITEMS.find((n) => n.id === activeView)?.label ?? 'Overview';

  return (
    <header className="no-print sticky top-0 z-30 h-[72px] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 bg-[var(--pl-glass-nav)] backdrop-blur-xl border-b border-[var(--pl-border)]">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="logo-shimmer rounded-lg lg:hidden shrink-0">
          <BrandMark className="w-7 h-7" />
        </div>
        <span className="font-display text-lg sm:text-xl font-bold text-[var(--pl-ink)] truncate">
          {currentLabel}
        </span>
        {isDemoMode && (
          <button
            type="button"
            data-sparkle-cta="true"
            onClick={onToggleDemoMode}
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3 h-3 animate-sparkle" />
            Demo Mode
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        <button
          type="button"
          data-sparkle-cta="true"
          onClick={onOpenAddExpense}
          className="inline-flex items-center gap-1.5 h-10 px-4 sm:px-5 rounded-full bg-[#5B35A6] hover:bg-[#4A288C] text-white font-display text-xs sm:text-sm font-semibold shadow-md shadow-[#5B35A6]/25 hover:shadow-[0_8px_22px_-4px_rgba(91,53,166,0.48)] transition-all cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Add Expense</span>
          <span className="sm:hidden">Add</span>
        </button>

        {/* Theme Switcher */}
        <button
          type="button"
          data-sparkle-cta="true"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          className="w-10 h-10 rounded-full flex items-center justify-center bg-[var(--pl-surface-muted)] text-[var(--pl-ink)] hover:opacity-85 transition-all cursor-pointer"
        >
          {theme === 'light' ? <Moon className="w-[18px] h-[18px]" /> : <Sun className="w-[18px] h-[18px]" />}
        </button>

        {/* Notification Center */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((o) => !o);
              setProfileOpen(false);
            }}
            aria-label="Notifications"
            className="relative w-10 h-10 rounded-full flex items-center justify-center bg-[var(--pl-surface-muted)] text-[var(--pl-ink)] hover:opacity-85 transition-all cursor-pointer"
          >
            <Bell className="w-[18px] h-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#5B35A6] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="modal-panel-enter absolute right-0 mt-2.5 w-80 max-w-[90vw] rounded-3xl bg-[var(--pl-surface-solid)] border border-[var(--pl-border)] shadow-2xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--pl-border)]">
                <span className="font-display text-sm font-bold text-[var(--pl-ink)]">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 cursor-pointer"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-[var(--pl-border)]">
                {notifications.map((n) => {
                  const isUnread = !readNotificationIds.includes(n.id);
                  const toneColor =
                    n.tone === 'danger'
                      ? 'bg-red-500'
                      : n.tone === 'warning'
                        ? 'bg-amber-500'
                        : n.tone === 'success'
                          ? 'bg-emerald-500'
                          : 'bg-sky-500';
                  return (
                    <div
                      key={n.id}
                      className={`p-3.5 text-xs space-y-1 ${isUnread ? 'bg-[var(--pl-accent-soft)]/50' : ''}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[var(--pl-ink)] flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full shrink-0 ${toneColor}`} />
                          {n.title}
                        </span>
                        <span className="text-[10px] text-[var(--pl-ink-soft)]">{n.timestamp}</span>
                      </div>
                      <p className="text-[var(--pl-ink-muted)] leading-relaxed pl-4">{n.message}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Profile Avatar Dropdown */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((o) => !o);
              setNotifOpen(false);
            }}
            aria-label="Open profile menu"
            className="w-10 h-10 rounded-full overflow-hidden border-2 border-[#5B35A6]/50 hover:border-[#5B35A6] transition-all cursor-pointer flex items-center justify-center bg-[#5B35A6] text-white font-display text-xs font-bold shrink-0"
          >
            {profile.avatarDataUrl ? (
              <img
                src={profile.avatarDataUrl}
                alt={profile.fullName}
                className="w-full h-full object-cover"
              />
            ) : (
              initials
            )}
          </button>

          {profileOpen && (
            <div className="modal-panel-enter absolute right-0 mt-2.5 w-60 rounded-3xl bg-[var(--pl-surface-solid)] border border-[var(--pl-border)] shadow-2xl overflow-hidden p-2">
              <div className="px-3 py-2.5 border-b border-[var(--pl-border)] mb-1">
                <p className="font-display text-sm font-bold text-[var(--pl-ink)] truncate">
                  {profile.fullName}
                </p>
                <p className="text-[11px] text-[var(--pl-ink-muted)] truncate">
                  {profile.college}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelectView('profile');
                  setProfileOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-[var(--pl-ink)] hover:bg-[var(--pl-surface-muted)] cursor-pointer"
              >
                Edit Student Profile
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectView('savings');
                  setProfileOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-[var(--pl-ink)] hover:bg-[var(--pl-surface-muted)] cursor-pointer"
              >
                Savings &amp; Badges
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleDemoMode();
                  setProfileOpen(false);
                }}
                className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-amber-600 dark:text-amber-400 hover:bg-[var(--pl-surface-muted)] cursor-pointer"
              >
                {isDemoMode ? 'Exit Demo Mode' : 'Try Demo Mode'}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
