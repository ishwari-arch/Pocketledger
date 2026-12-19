import {useState, type FormEvent} from 'react';
import {Send, Sparkles, X} from 'lucide-react';
import type {LedgerDataset} from '../types/ledger';
import {generatePocketAIMessages, type DashboardStats} from '../utils/analytics';
import {PocketMascot} from './BrandVisuals';

interface PocketAIWidgetProps {
  dataset: LedgerDataset;
  stats: DashboardStats;
}

interface ChatMsg {
  id: number;
  sender: 'ai' | 'user';
  text: string;
}

const QUICK_PROMPTS = [
  "How's my food spend?",
  'How can I save more?',
  'Predict month end',
  'Roast my spending',
  'Suggest a budget',
];

export function PocketAIWidget({dataset, stats}: PocketAIWidgetProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>(() => [
    {id: 1, sender: 'ai', text: generatePocketAIMessages(dataset, stats)},
  ]);

  const mascotMood =
    stats.percentSpent > 90
      ? 'emergency'
      : stats.percentSpent >= 70
        ? 'nervous'
        : stats.healthBreakdown.total >= 80
          ? 'proud'
          : 'happy';

  const askQuestion = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const reply = generatePocketAIMessages(dataset, stats, trimmed);
    setMessages((prev) => [
      ...prev,
      {id: Date.now(), sender: 'user', text: trimmed},
      {id: Date.now() + 1, sender: 'ai', text: reply},
    ]);
    setInput('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    askQuestion(input);
  };

  const handleOpen = () => {
    setOpen((o) => {
      const next = !o;
      if (next && messages.length === 1) {
        setMessages([{id: Date.now(), sender: 'ai', text: generatePocketAIMessages(dataset, stats)}]);
      }
      return next;
    });
  };

  return (
    <div className="no-print fixed bottom-24 right-4 lg:bottom-5 lg:right-5 z-40 flex flex-col items-end gap-3">
      {open && (
        <div
          role="dialog"
          aria-label="Pocket AI — Your Money Bestie"
          className="modal-panel-enter w-[348px] max-w-[calc(100vw-2.5rem)] rounded-[28px] bg-[var(--pl-surface-solid)] border border-[#801F3F]/25 dark:border-[#C24C74]/35 shadow-2xl overflow-hidden flex flex-col max-h-[520px]"
        >
          {/* Maroon Chatbot Header */}
          <div className="px-4 py-3.5 bg-gradient-to-r from-[#5A142C] via-[#7A1E3E] to-[#91274B] text-white flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <PocketMascot mood={mascotMood} variant="maroon" className="w-11 h-11 shrink-0 drop-shadow" />
              <div className="min-w-0">
                <p className="font-display text-sm font-bold leading-tight truncate">
                  Pocket AI
                </p>
                <p className="text-[11px] text-[#FBE1E5] truncate">
                  Your Money Bestie · Local Insights
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Pocket AI"
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/15 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div data-lenis-prevent className="p-4 space-y-2.5 overflow-y-auto flex-1 max-h-60">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`text-xs leading-relaxed px-3.5 py-2.5 rounded-2xl max-w-[88%] ${
                  m.sender === 'ai'
                    ? 'bg-[#FBE1E5]/65 dark:bg-[#4A1228]/55 text-[#272333] dark:text-[#FCEAF0] rounded-tl-md'
                    : 'bg-[#7A1E3E] text-white ml-auto rounded-tr-md shadow-xs'
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>

          {/* Quick Chips */}
          <div className="px-4 pb-2 flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => askQuestion(q)}
                className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#FBE1E5] dark:bg-[#7A1E3E]/40 text-[#6E1D3B] dark:text-[#FBE1E5] hover:opacity-85 cursor-pointer transition-opacity"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="p-3 border-t border-[var(--pl-border)] flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about food, savings, budget..."
              className="pl-input flex-1 h-9 px-3 rounded-full text-xs focus:border-[#7A1E3E]"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="w-9 h-9 rounded-full bg-[#7A1E3E] hover:bg-[#5E1630] text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

          <p className="px-4 pb-2.5 text-[10px] text-center text-[var(--pl-ink-soft)]">
            Rule-based insights computed from your real local ledger.
          </p>
        </div>
      )}

      {/* Larger Floating Maroon Mascot Trigger */}
      <button
        type="button"
        data-sparkle-cta="true"
        onClick={handleOpen}
        aria-label="Open Pocket AI — Your Money Bestie"
        className="group relative flex items-center gap-3 pl-2.5 pr-5 py-2 rounded-full bg-gradient-to-r from-[#5A142C] via-[#7A1E3E] to-[#8E2448] text-white border border-[#F4C95D]/45 shadow-[0_16px_34px_-8px_rgba(122,30,62,0.58),0_0_0_1px_rgba(255,255,255,0.12)_inset] hover:scale-105 active:scale-95 transition-transform cursor-pointer"
      >
        <PocketMascot mood={mascotMood} variant="maroon" className="w-14 h-14 animate-mascot shrink-0 drop-shadow-md" />
        <div className="text-left hidden sm:block">
          <span className="flex items-center gap-1 font-display text-sm font-bold leading-none">
            <Sparkles className="w-3.5 h-3.5 text-[#F4C95D]" />
            Pocket AI
          </span>
          <span className="block text-[11px] text-[#FBE1E5] mt-1 leading-none">
            Money Bestie
          </span>
        </div>
      </button>
    </div>
  );
}
