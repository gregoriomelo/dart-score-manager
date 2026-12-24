import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Delete } from 'lucide-react';

type Multiplier = 1 | 2 | 3;

interface DartThrow {
  label: string;
  value: number;
}

interface DartMultiplierPadProps {
  isActive?: boolean;
  resetTrigger?: string | number;
  onSubmitScore: (score: number) => void;
}

const SEGMENTS = Array.from({ length: 20 }, (_, i) => i + 1);

const resolveDart = (raw: string, mult: Multiplier): DartThrow | null => {
  const n = parseInt(raw, 10);
  if (Number.isNaN(n)) return null;
  if (n === 0) return { label: '0', value: 0 };
  if (n >= 1 && n <= 20) {
    const prefix = mult === 3 ? 'T' : mult === 2 ? 'D' : '';
    return { label: `${prefix}${n}`, value: n * mult };
  }
  if (n === 25) {
    if (mult === 3) return null;
    if (mult === 2) return { label: 'Bull', value: 50 };
    return { label: '25', value: 25 };
  }
  if (n === 50) return { label: 'Bull', value: 50 };
  return null;
};

const isAllowedBuffer = (next: string): boolean => {
  if (!/^\d{1,2}$/.test(next)) return false;
  if (next === '0' || next === '25' || next === '50') return true;
  if (next.length === 2 && next.startsWith('0')) return false;
  const n = parseInt(next, 10);
  return n >= 1 && n <= 20;
};

const DartMultiplierPad: React.FC<DartMultiplierPadProps> = ({ isActive = true, resetTrigger, onSubmitScore }) => {
  const { t } = useTranslation();
  const [multiplier, setMultiplier] = useState<Multiplier>(1);
  const [darts, setDarts] = useState<DartThrow[]>([]);
  const [numBuffer, setNumBuffer] = useState<string>('');

  useEffect(() => {
    setDarts([]);
    setNumBuffer('');
    setMultiplier(1);
  }, [resetTrigger]);

  const total = useMemo(() => darts.reduce((sum, dart) => sum + dart.value, 0), [darts]);
  const isFull = darts.length >= 3;

  const pushDart = useCallback((label: string, value: number) => {
    setDarts((prev) => {
      if (prev.length >= 3) return prev;
      return [...prev, { label, value }];
    });
    setNumBuffer('');
    setMultiplier(1);
  }, []);

  const handleSegmentTap = useCallback(
    (segment: number) => {
      if (isFull) return;
      const prefix = multiplier === 3 ? 'T' : multiplier === 2 ? 'D' : '';
      pushDart(`${prefix}${segment}`, segment * multiplier);
    },
    [isFull, multiplier, pushDart]
  );

  const handleOuterBull = useCallback(() => {
    if (isFull || multiplier === 3) return;
    if (multiplier === 2) {
      pushDart('Bull', 50);
    } else {
      pushDart('25', 25);
    }
  }, [isFull, multiplier, pushDart]);

  const handleBull = useCallback(() => {
    if (isFull) return;
    pushDart('Bull', 50);
  }, [isFull, pushDart]);

  const handleMiss = useCallback(() => {
    if (isFull) return;
    pushDart('0', 0);
  }, [isFull, pushDart]);

  const handleBackspace = useCallback(() => {
    setNumBuffer('');
    setDarts((prev) => prev.slice(0, -1));
  }, []);

  const handleClear = useCallback(() => {
    setDarts([]);
    setNumBuffer('');
    setMultiplier(1);
  }, []);

  const handleRemoveSlot = useCallback((index: number) => {
    setNumBuffer('');
    setDarts((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleSubmit = useCallback(() => {
    if (darts.length === 0) return;
    onSubmitScore(total);
    setDarts([]);
    setNumBuffer('');
    setMultiplier(1);
  }, [darts.length, onSubmitScore, total]);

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

      const key = e.key;
      const lower = key.toLowerCase();

      if (lower === 's') {
        e.preventDefault();
        setMultiplier(1);
      } else if (lower === 'd') {
        e.preventDefault();
        setMultiplier(2);
      } else if (lower === 't') {
        e.preventDefault();
        setMultiplier(3);
      } else if (lower === 'm' && numBuffer === '' && !isFull) {
        e.preventDefault();
        pushDart('0', 0);
      } else if (lower === 'b' && numBuffer === '' && !isFull) {
        e.preventDefault();
        pushDart('Bull', 50);
      } else if (/^[0-9]$/.test(key) && !isFull) {
        e.preventDefault();
        const next = numBuffer === '' ? key : numBuffer + key;
        if (isAllowedBuffer(next)) {
          setNumBuffer(next);
        }
      } else if (key === ' ' || key === ',') {
        e.preventDefault();
        if (numBuffer !== '' && !isFull) {
          const resolved = resolveDart(numBuffer, multiplier);
          if (resolved) {
            pushDart(resolved.label, resolved.value);
          }
        }
      } else if (key === 'Enter') {
        e.preventDefault();
        let finalDarts = darts;
        if (numBuffer !== '' && !isFull) {
          const resolved = resolveDart(numBuffer, multiplier);
          if (resolved) {
            finalDarts = [...darts, resolved];
          }
        }
        if (finalDarts.length > 0) {
          const finalTotal = finalDarts.reduce((sum, dart) => sum + dart.value, 0);
          onSubmitScore(finalTotal);
          setDarts([]);
          setNumBuffer('');
          setMultiplier(1);
        }
      } else if (key === 'Backspace') {
        e.preventDefault();
        if (numBuffer !== '') {
          setNumBuffer((prev) => prev.slice(0, -1));
        } else {
          setDarts((prev) => prev.slice(0, -1));
        }
      } else if (key === 'Escape') {
        e.preventDefault();
        setNumBuffer('');
        setDarts([]);
        setMultiplier(1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActive, numBuffer, multiplier, darts, isFull, pushDart, onSubmitScore]);

  const multiplierOptions: Array<{ value: Multiplier; short: string; label: string }> = [
    { value: 1, short: t('game.entry.single'), label: t('game.entry.singleLabel') },
    { value: 2, short: t('game.entry.double'), label: t('game.entry.doubleLabel') },
    { value: 3, short: t('game.entry.treble'), label: t('game.entry.trebleLabel') },
  ];

  const previewPrefix = multiplier === 3 ? 'T' : multiplier === 2 ? 'D' : '';

  return (
    <div className="space-y-3" data-testid="darts-pad">
      {/* 3 dart slots + total */}
      <div className="flex items-center gap-2">
        <div className="grid flex-1 grid-cols-3 gap-1.5">
          {[0, 1, 2].map((idx) => {
            const dart = darts[idx];
            const isPreview = !dart && idx === darts.length && numBuffer !== '';

            if (isPreview) {
              return (
                <div
                  key={idx}
                  data-testid="dart-slot-preview"
                  className="flex h-12 items-center justify-center rounded-xl border border-amber-500 bg-amber-500/10 text-sm font-bold tabular-nums text-amber-600 ring-2 ring-amber-500/30 dark:text-amber-300"
                >
                  {`${previewPrefix}${numBuffer}`}
                </div>
              );
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={!dart}
                onClick={() => handleRemoveSlot(idx)}
                data-testid={`dart-slot-${idx}`}
                aria-label={
                  dart
                    ? `${t('game.entry.dartSlot', { number: idx + 1 })}: ${dart.label}`
                    : t('game.entry.dartSlot', { number: idx + 1 })
                }
                className={`flex h-12 items-center justify-center rounded-xl border text-sm font-bold tabular-nums transition ${
                  dart
                    ? 'border-amber-500/40 bg-amber-500/15 text-amber-700 hover:bg-rose-500/15 hover:text-rose-500 dark:text-amber-300'
                    : 'border-dashed border-slate-300 bg-slate-100/60 text-slate-400 dark:border-slate-700 dark:bg-slate-950/60'
                }`}
              >
                {dart ? dart.label : `—`}
              </button>
            );
          })}
        </div>
        <div
          data-testid="darts-total"
          className="flex h-12 min-w-16 flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-100 px-2.5 dark:border-slate-700 dark:bg-slate-950"
        >
          <span className="text-[10px] font-semibold uppercase leading-none text-slate-400">
            {t('game.entry.total')}
          </span>
          <span className="text-lg font-extrabold leading-tight tabular-nums text-slate-900 dark:text-white">
            {total}
          </span>
        </div>
      </div>

      {/* Multiplier selector */}
      <div className="grid grid-cols-3 gap-2" role="group" aria-label="Multiplier">
        {multiplierOptions.map(({ value, label }) => {
          const active = multiplier === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setMultiplier(value)}
              aria-pressed={active}
              data-testid={`mult-${value}`}
              className={`h-11 rounded-xl border text-sm font-bold transition active:scale-95 ${
                active
                  ? value === 3
                    ? 'border-rose-500 bg-rose-500 text-white'
                    : value === 2
                      ? 'border-emerald-500 bg-emerald-500 text-slate-950'
                      : 'border-amber-500 bg-amber-500 text-slate-950'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* 1-20 grid */}
      <div className="grid grid-cols-5 gap-1.5">
        {SEGMENTS.map((segment) => (
          <button
            key={segment}
            type="button"
            disabled={isFull}
            onClick={() => handleSegmentTap(segment)}
            data-testid={`dart-seg-${segment}`}
            className="flex h-11 min-h-[44px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold tabular-nums text-slate-900 transition hover:border-amber-500 hover:bg-amber-500/10 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 dark:border-slate-700/80 dark:bg-slate-800 dark:text-white dark:hover:border-amber-500"
          >
            {multiplier === 3 ? `T${segment}` : multiplier === 2 ? `D${segment}` : segment}
          </button>
        ))}
      </div>

      {/* Miss / 25 / Bull */}
      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          disabled={isFull}
          onClick={handleMiss}
          data-testid="dart-miss"
          className="h-11 rounded-xl border border-slate-200 bg-slate-100 text-sm font-bold text-slate-600 transition hover:bg-slate-200 active:scale-95 disabled:opacity-35 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          {t('game.entry.miss')} (0)
        </button>
        <button
          type="button"
          disabled={isFull || multiplier === 3}
          onClick={handleOuterBull}
          data-testid="dart-25"
          className="h-11 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-sm font-bold tabular-nums text-emerald-700 transition hover:bg-emerald-500/20 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 dark:text-emerald-300"
        >
          {multiplier === 2 ? `${t('game.entry.bull')} (50)` : t('game.entry.outerBull')}
        </button>
        <button
          type="button"
          disabled={isFull}
          onClick={handleBull}
          data-testid="dart-bull"
          className="h-11 rounded-xl border border-rose-500/30 bg-rose-500/15 text-sm font-bold tabular-nums text-rose-700 transition hover:bg-rose-500/25 active:scale-95 disabled:opacity-35 dark:text-rose-300"
        >
          {t('game.entry.bull')} (50)
        </button>
      </div>

      {/* Actions */}
      <div className="grid grid-cols-4 gap-2">
        <button
          type="button"
          disabled={darts.length === 0 && numBuffer === ''}
          onClick={handleClear}
          className="flex h-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-600 transition hover:bg-slate-100 active:scale-95 disabled:opacity-35 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
        >
          {t('game.actions.clear')}
        </button>
        <button
          type="button"
          disabled={darts.length === 0 && numBuffer === ''}
          onClick={handleBackspace}
          aria-label={t('game.actions.backspace')}
          className="flex h-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition hover:bg-slate-100 active:scale-95 disabled:opacity-35 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
        >
          <Delete className="h-5 w-5" />
        </button>
        <button
          type="button"
          disabled={darts.length === 0}
          onClick={handleSubmit}
          data-testid="darts-submit-btn"
          className="col-span-2 flex h-12 items-center justify-center gap-2 rounded-xl bg-amber-500 text-sm font-extrabold text-slate-950 shadow-md shadow-amber-500/20 transition hover:bg-amber-400 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35"
        >
          <Check className="h-5 w-5 stroke-[2.5]" />
          <span className="tabular-nums">
            {t('game.actions.submit')} ({total})
          </span>
        </button>
      </div>

      <div className="hidden items-center justify-center pt-1 text-center text-[11px] text-slate-400 lg:flex dark:text-slate-500">
        <span>{t('game.shortcuts.dartsHint')}</span>
      </div>
    </div>
  );
};

export default DartMultiplierPad;
