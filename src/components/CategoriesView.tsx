import {useState, type FormEvent} from 'react';
import {Edit3, Plus, Trash2, X} from 'lucide-react';
import {CATEGORY_COLOR_SWATCHES} from '../data/defaults';
import type {Category, CurrencyCode} from '../types/ledger';
import {formatMoney, type DashboardStats} from '../utils/analytics';
import {getTiltHandlers, staggerStyle} from '../utils/tilt';
import {CATEGORY_ICON_CHOICES, CategoryGlyph} from './CategoryGlyph';
import {IllustrationImage} from './IllustrationImage';
import {InteractiveProgressBar} from './InteractiveProgressBar';

interface CategoriesViewProps {
  categories: Category[];
  stats: DashboardStats;
  currency: CurrencyCode;
  onAddCategory: (cat: Omit<Category, 'id'>) => void;
  onUpdateCategory: (cat: Category) => void;
  onDeleteCategory: (cat: Category) => void;
  onFilterByCategory: (categoryId: string) => void;
}

export function CategoriesView({
  categories,
  stats,
  currency,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onFilterByCategory,
}: CategoriesViewProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [budget, setBudget] = useState('500');
  const [color, setColor] = useState(CATEGORY_COLOR_SWATCHES[0]);
  const [icon, setIcon] = useState('utensils');
  const [error, setError] = useState('');

  const cardTilt = getTiltHandlers(4, -5);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setBudget('500');
    setColor(CATEGORY_COLOR_SWATCHES[Math.floor(Math.random() * CATEGORY_COLOR_SWATCHES.length)]);
    setIcon('sparkles');
    setError('');
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setBudget(String(cat.budget));
    setColor(cat.color);
    setIcon(cat.icon);
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    const parsedBudget = Number(budget);
    if (!trimmed) {
      setError('Category name is required.');
      return;
    }
    if (!Number.isFinite(parsedBudget) || parsedBudget < 0) {
      setError('Budget must be 0 or greater.');
      return;
    }
    if (editing) {
      onUpdateCategory({...editing, name: trimmed, budget: Math.round(parsedBudget), color, icon});
    } else {
      onAddCategory({name: trimmed, budget: Math.round(parsedBudget), color, icon, isCustom: true});
    }
    setModalOpen(false);
  };

  return (
    <div className="animate-view-enter space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--pl-ink)]">
            Student Expense Categories
          </h1>
          <p className="text-sm text-[var(--pl-ink-muted)] mt-1">
            {categories.length} categories ready for campus life. Hover any bar for live details or tap a card to filter.
          </p>
        </div>

        <button
          type="button"
          data-sparkle-cta="true"
          onClick={openCreate}
          className="inline-flex items-center gap-2 h-11 px-5 rounded-full bg-[#5B35A6] hover:bg-[#4A288C] text-white font-display text-sm font-semibold shadow-md shadow-[#5B35A6]/25 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Category
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {categories.map((cat, idx) => {
          const spent = stats.spendByCategory[cat.id] ?? 0;
          const count = stats.countByCategory[cat.id] ?? 0;
          const remaining = cat.budget - spent;
          const pct = cat.budget > 0 ? Math.round((spent / cat.budget) * 100) : spent > 0 ? 100 : 0;
          const isOver = cat.budget > 0 && spent > cat.budget;

          return (
            <div
              key={cat.id}
              {...cardTilt}
              className="pl-card pl-card-hover tilt-card animate-card-in overflow-visible flex flex-col group"
              style={{
                ...staggerStyle(idx, 40),
                ['--card-glow' as string]: `${cat.color}40`,
              }}
            >
              {cat.clayImage ? (
                <button
                  type="button"
                  onClick={() => onFilterByCategory(cat.id)}
                  className="relative h-32 w-full overflow-hidden rounded-t-[24px] cursor-pointer block text-left"
                >
                  <IllustrationImage
                    src={cat.clayImage}
                    alt={cat.name}
                    className="w-full h-full"
                    imgClassName="transition-transform duration-500 group-hover:scale-105"
                    fallbackBg={`${cat.color}20`}
                    fallback={
                      <span style={{color: cat.color}}>
                        <CategoryGlyph icon={cat.icon} className="w-9 h-9" />
                      </span>
                    }
                  />
                  {cat.isCustom && (
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-black/60 text-white">
                      Custom
                    </span>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onFilterByCategory(cat.id)}
                  className="px-5 pt-5 pb-2 flex items-center justify-between rounded-t-[24px] cursor-pointer w-full text-left"
                  style={{background: `linear-gradient(135deg, ${cat.color}1C, transparent)`}}
                >
                  <span
                    className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-sm"
                    style={{backgroundColor: cat.color}}
                  >
                    <CategoryGlyph icon={cat.icon} className="w-5 h-5" />
                  </span>
                  {cat.isCustom && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[var(--pl-surface-muted)] text-[var(--pl-ink-muted)]">
                      Custom
                    </span>
                  )}
                </button>
              )}

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => onFilterByCategory(cat.id)}
                    className="w-full text-left space-y-2 cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-[var(--pl-ink)] leading-snug">
                        {cat.name}
                      </h3>
                      <span
                        className="font-display text-sm font-bold tabular-nums shrink-0"
                        style={{color: isOver ? '#EF4444' : cat.color}}
                      >
                        {cat.budget > 0 ? `${pct}%` : '—'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs text-[var(--pl-ink-muted)] tabular-nums">
                      <span>{count} {count === 1 ? 'expense' : 'expenses'}</span>
                      <span className={isOver ? 'text-red-500 font-semibold' : ''}>
                        {cat.budget > 0
                          ? isOver
                            ? `${formatMoney(Math.abs(remaining), currency)} over`
                            : `${formatMoney(remaining, currency)} left`
                          : 'No limit set'}
                      </span>
                    </div>

                    <p className="text-xs text-[var(--pl-ink-muted)] tabular-nums">
                      <strong className="font-display text-base text-[var(--pl-ink)]">
                        {formatMoney(spent, currency)}
                      </strong>{' '}
                      / {formatMoney(cat.budget, currency)}
                    </p>
                  </button>

                  <InteractiveProgressBar
                    value={spent}
                    max={cat.budget}
                    heightClass="h-2.5"
                    barBackground={isOver ? '#EF4444' : cat.color}
                    glowColor={isOver ? 'rgba(239,68,68,0.45)' : `${cat.color}66`}
                    label={cat.name}
                    spentText={`${formatMoney(spent, currency)} spent`}
                    limitText={cat.budget > 0 ? formatMoney(cat.budget, currency) : 'Flexible'}
                    remainingText={
                      cat.budget > 0
                        ? isOver
                          ? `${formatMoney(Math.abs(remaining), currency)} over limit`
                          : `${formatMoney(remaining, currency)} remaining`
                        : `${count} logged expenses`
                    }
                    tooltipAlign={idx % 4 === 0 ? 'left' : idx % 4 === 3 ? 'right' : 'center'}
                  />
                </div>

                <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-[var(--pl-border)]">
                  <button
                    type="button"
                    onClick={() => openEdit(cat)}
                    aria-label={`Edit ${cat.name}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-semibold text-[var(--pl-ink-muted)] hover:bg-[var(--pl-surface-muted)] hover:text-[var(--pl-ink)] cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                  {cat.isCustom && (
                    <button
                      type="button"
                      onClick={() => onDeleteCategory(cat)}
                      aria-label={`Delete ${cat.name}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-semibold text-red-600 dark:text-red-400 hover:bg-red-500/12 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Category Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div onClick={() => setModalOpen(false)} className="modal-backdrop-enter fixed inset-0 bg-black/45 backdrop-blur-[3px]" />
          <div className="modal-panel-enter relative z-10 w-full max-w-md rounded-3xl bg-[var(--pl-surface-solid)] border border-[var(--pl-border)] p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[var(--pl-ink)]">
                {editing ? 'Edit Category' : 'Create Custom Category'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[var(--pl-surface-muted)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--pl-ink)]">Category Name</label>
                <input
                  type="text"
                  value={name}
                  maxLength={32}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Gym & Protein"
                  className="pl-input w-full h-11 px-4 rounded-xl text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--pl-ink)]">Monthly Budget</label>
                <input
                  type="number"
                  min={0}
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="pl-input w-full h-11 px-4 rounded-xl text-sm tabular-nums"
                />
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-[var(--pl-ink)] block">Color</span>
                <div className="flex flex-wrap gap-2">
                  {CATEGORY_COLOR_SWATCHES.map((sw) => (
                    <button
                      key={sw}
                      type="button"
                      onClick={() => setColor(sw)}
                      className={`w-7 h-7 rounded-full cursor-pointer transition-transform ${
                        color === sw ? 'scale-115 ring-2 ring-offset-2 ring-emerald-500' : ''
                      }`}
                      style={{backgroundColor: sw}}
                      aria-label={`Select color ${sw}`}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-[var(--pl-ink)] block">Icon</span>
                <div className="grid grid-cols-6 gap-2">
                  {CATEGORY_ICON_CHOICES.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setIcon(ch.id)}
                      className={`h-10 rounded-xl flex items-center justify-center border cursor-pointer ${
                        icon === ch.id
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-[var(--pl-surface-muted)] text-[var(--pl-ink)] border-[var(--pl-border)]'
                      }`}
                      title={ch.label}
                    >
                      <CategoryGlyph icon={ch.id} className="w-4 h-4" />
                    </button>
                  ))}
                </div>
              </div>

              {error && <p className="text-xs font-medium text-red-500">{error}</p>}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-10 px-4 rounded-full text-xs font-semibold bg-[var(--pl-surface-muted)] text-[var(--pl-ink)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  data-sparkle-cta="true"
                  className="h-10 px-5 rounded-full text-xs font-semibold bg-[#5B35A6] text-white hover:bg-[#4A288C] cursor-pointer"
                >
                  {editing ? 'Save Changes' : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
