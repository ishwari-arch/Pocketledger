import {useEffect, useRef, useState, type ChangeEvent, type FormEvent} from 'react';
import {Camera, CheckCircle2, Save, Trash2} from 'lucide-react';
import {CURRENCIES} from '../data/defaults';
import type {CurrencyCode, StudentProfile} from '../types/ledger';
import {formatMoney, getFirstName, type DashboardStats} from '../utils/analytics';

interface ProfileViewProps {
  profile: StudentProfile;
  stats: DashboardStats;
  onSaveProfile: (next: StudentProfile) => void;
}

/**
 * Resizes uploaded images to a compact square JPEG data URL so they persist cleanly in localStorage.
 */
function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable.'));
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function ProfileView({profile, stats, onSaveProfile}: ProfileViewProps) {
  const [form, setForm] = useState<StudentProfile>(profile);
  const [uploadError, setUploadError] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setForm(profile);
  }, [profile]);

  const handleAvatarChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a PNG, JPG, or WebP image file.');
      return;
    }
    try {
      setUploadError('');
      const dataUrl = await resizeImageToDataUrl(file);
      setForm((prev) => ({...prev, avatarDataUrl: dataUrl}));
    } catch {
      setUploadError('Could not process that image. Please try another photo.');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      ...form,
      fullName: form.fullName.trim() || 'Student',
      monthlyAllowance: Math.max(0, Number(form.monthlyAllowance) || 0),
      savingsGoalAmount: Math.max(0, Number(form.savingsGoalAmount) || 0),
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3000);
  };

  const firstName = getFirstName(form.fullName);
  const initials = firstName.slice(0, 2).toUpperCase();

  const timeline = [
    {label: 'Profile Personalized', detail: `${form.college || 'Your campus'} · ${form.academicYear || 'Student'}`, done: true},
    {label: 'Monthly Budget Armed', detail: formatMoney(form.monthlyAllowance, form.currency, {whole: true}), done: form.monthlyAllowance > 0},
    {label: 'Active Ledger Habit', detail: `${stats.badges.find((b) => b.id === 'campus-master')?.progressLabel ?? ''}`, done: stats.badges.some((b) => b.id === 'campus-master' && b.unlocked)},
    {label: 'Savings Superstar', detail: `${stats.savingsGoalProgress}% funded across goals`, done: stats.savingsGoalProgress >= 25},
  ];

  return (
    <div className="animate-view-enter space-y-7">
      {/* Welcome Banner */}
      <section className="pl-hero p-6 sm:p-8 flex flex-wrap items-center gap-6">
        <div className="relative group shrink-0">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-4 border-[#5B35A6]/35 bg-[#5B35A6] text-white font-display text-3xl font-extrabold flex items-center justify-center shadow-xl">
            {form.avatarDataUrl ? (
              <img src={form.avatarDataUrl} alt={form.fullName} className="w-full h-full object-cover" />
            ) : (
              initials
            )}
          </div>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            aria-label="Upload profile photo"
            className="absolute bottom-0 right-0 w-9 h-9 rounded-full bg-[var(--pl-ink)] text-[var(--pl-canvas)] flex items-center justify-center shadow-lg hover:scale-105 transition-transform cursor-pointer"
          >
            <Camera className="w-4 h-4" />
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleAvatarChange}
          />
        </div>

        <div className="space-y-1.5 flex-1 min-w-0">
          <span className="text-xs font-semibold text-[#5B35A6] dark:text-[#C4B5FD]">
            Student Profile &amp; Personalization
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--pl-ink)]">
            Hey, {firstName}! Ready to control your financial drama?
          </h1>
          <p className="text-sm text-[var(--pl-ink-muted)]">
            {form.college} · {form.department} · {form.academicYear}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              data-sparkle-cta="true"
              onClick={() => fileRef.current?.click()}
              className="text-xs font-semibold px-3.5 py-1.5 rounded-full bg-[#5B35A6] text-white hover:bg-[#4A288C] cursor-pointer"
            >
              Upload Photo
            </button>
            {form.avatarDataUrl && (
              <button
                type="button"
                onClick={() => setForm((p) => ({...p, avatarDataUrl: null}))}
                className="inline-flex items-center gap-1 text-xs font-semibold px-3.5 py-1.5 rounded-full bg-red-500/12 text-red-600 dark:text-red-400 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" /> Remove Photo
              </button>
            )}
          </div>
          {uploadError && <p className="text-xs text-red-500 font-medium">{uploadError}</p>}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Editable Profile Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-8 pl-card p-6 sm:p-7 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[var(--pl-ink)]">
              Personal Details
            </h2>
            {savedNotice && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-4 h-4" /> Saved locally!
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold">Full Name</label>
              <input
                type="text"
                value={form.fullName}
                onChange={(e) => setForm((p) => ({...p, fullName: e.target.value}))}
                className="pl-input w-full h-11 px-4 rounded-xl text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold">Age</label>
              <input
                type="number"
                min={14}
                max={99}
                value={form.age}
                onChange={(e) => setForm((p) => ({...p, age: e.target.value}))}
                className="pl-input w-full h-11 px-4 rounded-xl text-sm tabular-nums"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold">Mobile Number</label>
              <input
                type="tel"
                value={form.mobile}
                onChange={(e) => setForm((p) => ({...p, mobile: e.target.value}))}
                className="pl-input w-full h-11 px-4 rounded-xl text-sm tabular-nums"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold">Student ID (Optional)</label>
              <input
                type="text"
                value={form.studentId}
                onChange={(e) => setForm((p) => ({...p, studentId: e.target.value}))}
                placeholder="e.g., PIT-2024-CS108"
                className="pl-input w-full h-11 px-4 rounded-xl text-sm"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-semibold">College / University Name</label>
              <input
                type="text"
                value={form.college}
                onChange={(e) => setForm((p) => ({...p, college: e.target.value}))}
                className="pl-input w-full h-11 px-4 rounded-xl text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold">Department / Branch</label>
              <input
                type="text"
                value={form.department}
                onChange={(e) => setForm((p) => ({...p, department: e.target.value}))}
                className="pl-input w-full h-11 px-4 rounded-xl text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold">Academic Year</label>
              <select
                value={form.academicYear}
                onChange={(e) => setForm((p) => ({...p, academicYear: e.target.value}))}
                className="pl-input w-full h-11 px-3 rounded-xl text-sm"
              >
                {['1st Year (FE)', '2nd Year (SE)', '3rd Year (TE)', '4th Year (BE)', 'Postgraduate'].map((y) => (
                  <option key={y} value={y} className="text-black">{y}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold">Monthly Pocket Money</label>
              <input
                type="number"
                min={0}
                value={form.monthlyAllowance}
                onChange={(e) => setForm((p) => ({...p, monthlyAllowance: Math.max(0, Number(e.target.value) || 0)}))}
                className="pl-input w-full h-11 px-4 rounded-xl text-sm font-bold tabular-nums"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold">Personal Savings Goal</label>
              <input
                type="number"
                min={0}
                value={form.savingsGoalAmount}
                onChange={(e) => setForm((p) => ({...p, savingsGoalAmount: Math.max(0, Number(e.target.value) || 0)}))}
                className="pl-input w-full h-11 px-4 rounded-xl text-sm font-bold tabular-nums"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <label className="text-xs font-semibold">Preferred Currency</label>
              <select
                value={form.currency}
                onChange={(e) => setForm((p) => ({...p, currency: e.target.value as CurrencyCode}))}
                className="pl-input w-full h-11 px-3 rounded-xl text-sm"
              >
                {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                  <option key={code} value={code} className="text-black">
                    {CURRENCIES[code].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              data-sparkle-cta="true"
              className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#5B35A6] hover:bg-[#4A288C] text-white font-display text-sm font-semibold shadow-md shadow-[#5B35A6]/25 hover:shadow-[0_10px_24px_-6px_rgba(91,53,166,0.48)] cursor-pointer transition-all"
            >
              <Save className="w-4 h-4" />
              Save Profile
            </button>
          </div>
        </form>

        {/* Personality + Journey Timeline */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="pl-card p-6 space-y-2.5">
            <span className="text-xs font-semibold" style={{color: stats.personality.color}}>
              {stats.personality.tag}
            </span>
            <h3 className="font-display text-2xl font-extrabold text-[var(--pl-ink)]">
              {stats.personality.title}
            </h3>
            <p className="text-xs sm:text-sm text-[var(--pl-ink-muted)] leading-relaxed">
              {stats.personality.subtitle}
            </p>
          </div>

          <div className="pl-card p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[var(--pl-ink)]">
              Financial Journey Timeline
            </h3>
            <ol className="space-y-4">
              {timeline.map((step) => (
                <li key={step.label} className="flex items-start gap-3">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-[11px] font-bold ${
                      step.done
                        ? 'bg-[#5B35A6] text-white'
                        : 'bg-[var(--pl-surface-muted)] text-[var(--pl-ink-muted)]'
                    }`}
                  >
                    {step.done ? '✓' : '·'}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-[var(--pl-ink)]">{step.label}</p>
                    <p className="text-xs text-[var(--pl-ink-muted)] tabular-nums">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
