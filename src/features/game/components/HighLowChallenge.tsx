import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { HighLowChallenge as ChallengeType } from '../../../shared/types/game';

interface HighLowChallengeProps {
  currentChallenge?: ChallengeType;
  currentPlayerName: string;
  lastScore?: number;
  onSetChallenge: (direction: 'higher' | 'lower', targetScore: number) => void;
}

const HighLowChallenge: React.FC<HighLowChallengeProps> = ({
  currentChallenge,
  currentPlayerName,
  lastScore,
  onSetChallenge,
}) => {
  const { t } = useTranslation();
  const target = lastScore ?? 40;
  const canGoHigher = target < 180;
  const canGoLower = target > 0;

  useEffect(() => {
    if (currentChallenge) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const element = e.target as HTMLElement | null;
      if (
        element &&
        (element.tagName === 'INPUT' ||
          element.tagName === 'TEXTAREA' ||
          element.tagName === 'SELECT' ||
          element.isContentEditable)
      ) {
        return;
      }

      if (document.querySelector('[role="dialog"]')) {
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) {
        return;
      }

      if ((e.key === 'ArrowUp' || e.key === 'h' || e.key === 'H') && canGoHigher) {
        e.preventDefault();
        onSetChallenge('higher', target);
      } else if ((e.key === 'ArrowDown' || e.key === 'l' || e.key === 'L') && canGoLower) {
        e.preventDefault();
        onSetChallenge('lower', target);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentChallenge, onSetChallenge, target, canGoHigher, canGoLower]);

  if (currentChallenge) {
    const isHigher = currentChallenge.direction === 'higher';
    return (
      <div
        data-testid="active-challenge"
        className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 ${
          isHigher
            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
            : 'border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300'
        }`}
      >
        <div className="min-w-0">
          <div className="text-[11px] font-semibold uppercase tracking-wider opacity-80">
            {t('game.challenge.currentChallenge')}
          </div>
          <p className="text-sm font-bold sm:text-base">
            {currentPlayerName} {t('game.challenge.mustScore')}{' '}
            <span className="underline underline-offset-2">
              {t(`game.challenge.${currentChallenge.direction}`)}
            </span>{' '}
            {t('game.challenge.than')}{' '}
            <span className="text-lg font-extrabold tabular-nums">{currentChallenge.targetScore}</span>
          </p>
        </div>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/60 dark:bg-slate-900/60">
          {isHigher ? <ArrowUp className="h-5 w-5" /> : <ArrowDown className="h-5 w-5" />}
        </span>
      </div>
    );
  }

  return (
    <div
      data-testid="challenge-picker"
      className="space-y-2.5 rounded-3xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-900/5 dark:border-slate-800 dark:bg-slate-900/90"
    >
      <div className="text-center text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {t('game.challenge.pickDirection', { name: currentPlayerName })}
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          disabled={!canGoHigher}
          onClick={() => onSetChallenge('higher', target)}
          data-testid="challenge-higher-btn"
          className="flex h-14 items-center justify-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/15 px-3 text-sm font-extrabold text-emerald-700 transition hover:bg-emerald-500 hover:text-slate-950 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-emerald-500/15 disabled:hover:text-emerald-700 sm:text-base dark:text-emerald-300 dark:hover:text-slate-950 dark:disabled:hover:text-emerald-300"
        >
          <ArrowUp className="h-5 w-5 shrink-0" />
          <span className="tabular-nums">{t('game.challenge.higherThan', { score: target })}</span>
        </button>
        <button
          type="button"
          disabled={!canGoLower}
          onClick={() => onSetChallenge('lower', target)}
          data-testid="challenge-lower-btn"
          className="flex h-14 items-center justify-center gap-2 rounded-2xl border border-sky-500/40 bg-sky-500/15 px-3 text-sm font-extrabold text-sky-700 transition hover:bg-sky-500 hover:text-slate-950 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-sky-500/15 disabled:hover:text-sky-700 sm:text-base dark:text-sky-300 dark:hover:text-slate-950 dark:disabled:hover:text-sky-300"
        >
          <ArrowDown className="h-5 w-5 shrink-0" />
          <span className="tabular-nums">{t('game.challenge.lowerThan', { score: target })}</span>
        </button>
      </div>
      <p className="hidden text-center text-[11px] text-slate-400 lg:block dark:text-slate-500">
        {t('game.shortcuts.highLowHint')}
      </p>
    </div>
  );
};

export default HighLowChallenge;
