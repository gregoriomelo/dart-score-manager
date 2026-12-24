import React, { useState, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Delete } from 'lucide-react';

interface NumericKeypadProps {
  isActive: boolean;
  canBust: boolean;
  showBustButton: boolean;
  resetTrigger?: string | number;
  onSubmitScore: (score: number) => void;
  onSubmitBust?: () => void;
}

const QUICK_SCORES = [0, 26, 41, 45, 60, 100, 140, 180] as const;
const MAX_SCORE = 180;

const NumericKeypad: React.FC<NumericKeypadProps> = ({
  isActive,
  canBust,
  showBustButton,
  resetTrigger,
  onSubmitScore,
  onSubmitBust,
}) => {
  const { t } = useTranslation();
  const [buffer, setBuffer] = useState<string>('');
  const [invalidFlash, setInvalidFlash] = useState(false);

  useEffect(() => {
    setBuffer('');
  }, [resetTrigger]);

  const triggerInvalid = useCallback(() => {
    setInvalidFlash(true);
    setTimeout(() => setInvalidFlash(false), 300);
  }, []);

  const appendDigit = useCallback(
    (digit: string) => {
      setBuffer((prev) => {
        const next = prev === '0' ? digit : prev + digit;
        const parsed = parseInt(next, 10);
        if (Number.isNaN(parsed) || parsed > MAX_SCORE) {
          triggerInvalid();
          return prev;
        }
        return next;
      });
    },
    [triggerInvalid]
  );

  const deleteLast = useCallback(() => {
    setBuffer((prev) => prev.slice(0, -1));
  }, []);

  const clearBuffer = useCallback(() => {
    setBuffer('');
  }, []);

  const submitCurrent = useCallback(() => {
    if (buffer === '') return;
    const score = parseInt(buffer, 10);
    if (Number.isNaN(score) || score < 0 || score > MAX_SCORE) {
      triggerInvalid();
      return;
    }
    setBuffer('');
    onSubmitScore(score);
  }, [buffer, onSubmitScore, triggerInvalid]);

  const handleQuickScore = useCallback(
    (score: number) => {
      setBuffer('');
      onSubmitScore(score);
    },
    [onSubmitScore]
  );

  useEffect(() => {
    if (!isActive) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (document.querySelector('[role="dialog"]')) {
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) {
        return;
      }

      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        appendDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        deleteLast();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        clearBuffer();
      } else if (e.key === 'Enter' && buffer !== '') {
        e.preventDefault();
        submitCurrent();
      } else if ((e.key === 'b' || e.key === 'B') && showBustButton && canBust && onSubmitBust) {
        e.preventDefault();
        setBuffer('');
        onSubmitBust();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActive, appendDigit, deleteLast, clearBuffer, submitCurrent, buffer, showBustButton, canBust, onSubmitBust]);

  const keyClass =
    'flex h-12 min-h-[48px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-xl font-bold tabular-nums text-slate-900 transition hover:bg-slate-100 active:scale-95 dark:border-slate-700/80 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700';

  return (
    <div className="space-y-3" data-testid="numeric-keypad">
      {/* Read-only display (intentionally NOT an <input> so iOS keyboard stays hidden) */}
      <div
        data-testid="score-display"
        aria-live="polite"
        aria-label={t('game.entry.enterScore')}
        className={`flex h-16 items-center justify-between rounded-2xl border px-4 transition-colors ${
          invalidFlash
            ? 'animate-shake border-red-500 bg-red-500/10 text-red-500'
            : 'border-slate-200 bg-slate-100/80 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white'
        }`}
      >
        <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
          {buffer === '' ? t('game.entry.enterScore') : '0–180'}
        </span>
        <span className="text-4xl font-extrabold tabular-nums tracking-tight">
          {buffer === '' ? '—' : buffer}
        </span>
      </div>

      {/* Quick-score chips (1-tap submit) */}
      <div className="flex gap-1.5 overflow-x-auto pb-0.5 sm:grid sm:grid-cols-8 sm:overflow-visible">
        {QUICK_SCORES.map((quick) => (
          <button
            key={quick}
            type="button"
            onClick={() => handleQuickScore(quick)}
            data-testid={`quick-score-${quick}`}
            className="h-10 min-w-12 shrink-0 rounded-xl border border-slate-200 bg-white px-2 text-sm font-bold tabular-nums text-slate-700 transition hover:border-amber-500 hover:bg-amber-500/10 hover:text-amber-600 active:scale-95 sm:min-w-0 dark:border-slate-700/80 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-amber-500 dark:hover:text-amber-300"
          >
            {quick}
          </button>
        ))}
      </div>

      {/* 4-column keypad grid */}
      <div className="grid grid-cols-4 gap-2">
        {['1', '2', '3'].map((digit) => (
          <button
            key={digit}
            type="button"
            onClick={() => appendDigit(digit)}
            data-testid={`key-${digit}`}
            className={keyClass}
          >
            {digit}
          </button>
        ))}
        <button
          type="button"
          onClick={deleteLast}
          disabled={buffer === ''}
          aria-label={t('game.actions.backspace')}
          data-testid="key-backspace"
          className={`${keyClass} text-slate-500 disabled:opacity-35 dark:text-slate-300`}
        >
          <Delete className="h-5 w-5" />
        </button>

        {['4', '5', '6'].map((digit) => (
          <button
            key={digit}
            type="button"
            onClick={() => appendDigit(digit)}
            data-testid={`key-${digit}`}
            className={keyClass}
          >
            {digit}
          </button>
        ))}
        {showBustButton && onSubmitBust ? (
          <button
            type="button"
            onClick={() => {
              setBuffer('');
              onSubmitBust();
            }}
            disabled={!canBust}
            data-testid="bust-btn"
            className="flex h-12 min-h-[48px] items-center justify-center rounded-xl border border-rose-500/40 bg-rose-500/15 px-1 text-xs font-extrabold uppercase tracking-wide text-rose-600 transition hover:bg-rose-500 hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 dark:text-rose-300 dark:hover:text-white"
          >
            {t('game.actions.bust')}
          </button>
        ) : (
          <button
            type="button"
            onClick={clearBuffer}
            disabled={buffer === ''}
            data-testid="key-clear"
            className="flex h-12 min-h-[48px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-600 transition hover:bg-slate-100 active:scale-95 disabled:opacity-35 dark:border-slate-700/80 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            {t('game.actions.clear')}
          </button>
        )}

        {['7', '8', '9'].map((digit) => (
          <button
            key={digit}
            type="button"
            onClick={() => appendDigit(digit)}
            data-testid={`key-${digit}`}
            className={keyClass}
          >
            {digit}
          </button>
        ))}
        <button
          type="button"
          onClick={submitCurrent}
          disabled={buffer === ''}
          aria-label={t('game.actions.submit')}
          data-testid="submit-score-btn"
          className="row-span-2 flex min-h-[104px] flex-col items-center justify-center gap-1 rounded-xl bg-amber-500 text-sm font-extrabold uppercase tracking-wide text-slate-950 shadow-md shadow-amber-500/20 transition hover:bg-amber-400 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35"
        >
          <Check className="h-6 w-6 stroke-[2.75]" />
          <span>{t('game.actions.submit')}</span>
        </button>

        <button
          type="button"
          onClick={clearBuffer}
          disabled={buffer === ''}
          data-testid="key-clear-bottom"
          className="flex h-12 min-h-[48px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-600 transition hover:bg-slate-100 active:scale-95 disabled:opacity-35 dark:border-slate-700/80 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          {t('game.actions.clear')}
        </button>
        <button
          type="button"
          onClick={() => appendDigit('0')}
          data-testid="key-0"
          className={`${keyClass} col-span-2`}
        >
          0
        </button>
      </div>

      <div className="hidden items-center justify-center gap-2 pt-1 text-[11px] text-slate-400 lg:flex dark:text-slate-500">
        <span>{t('game.shortcuts.keypadHint')}</span>
        {showBustButton && (
          <>
            <span aria-hidden="true">·</span>
            <span>{t('game.shortcuts.keypadBustHint')}</span>
          </>
        )}
        <span aria-hidden="true">·</span>
        <span>{t('game.shortcuts.undoHint')}</span>
      </div>
    </div>
  );
};

export default NumericKeypad;
