import React, { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Calculator, Target } from 'lucide-react';
import { Player } from '../../../shared/types/game';
import NumericKeypad from './NumericKeypad';
import DartMultiplierPad from './DartMultiplierPad';

export type EntryMode = 'keypad' | 'darts';

interface ScoreEntryPanelProps {
  currentPlayer: Player;
  showBustButton: boolean;
  resetTrigger?: string | number;
  onSubmitScore: (score: number) => void;
  onSubmitBust?: () => void;
}

const ScoreEntryPanel: React.FC<ScoreEntryPanelProps> = React.memo(
  ({ currentPlayer, showBustButton, resetTrigger, onSubmitScore, onSubmitBust }) => {
    const { t } = useTranslation();
    const [entryMode, setEntryMode] = useState<EntryMode>('keypad');

    const canBust = 'score' in currentPlayer ? currentPlayer.score < 180 : false;

    const handleTabKey = useCallback((mode: EntryMode) => {
      setEntryMode(mode);
    }, []);

    return (
      <section
        aria-label={t('game.entry.turnPrompt', { name: currentPlayer.name })}
        className="rounded-3xl border border-slate-200 bg-white p-3.5 shadow-xl shadow-slate-900/5 sm:p-4 dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-black/40"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="truncate text-sm font-bold text-slate-800 dark:text-slate-100">
            {t('game.entry.turnPrompt', { name: currentPlayer.name })}
          </h2>

          <div
            role="tablist"
            aria-label="Score entry mode"
            className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700/80 dark:bg-slate-950"
          >
            <button
              type="button"
              role="tab"
              aria-selected={entryMode === 'keypad'}
              onClick={() => handleTabKey('keypad')}
              data-testid="tab-keypad"
              className={`inline-flex h-9 items-center gap-1.5 rounded-[10px] px-3 text-xs font-bold transition ${
                entryMode === 'keypad'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-amber-300'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Calculator className="h-3.5 w-3.5" />
              <span>{t('game.entry.keypadTab')}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={entryMode === 'darts'}
              onClick={() => handleTabKey('darts')}
              data-testid="tab-darts"
              className={`inline-flex h-9 items-center gap-1.5 rounded-[10px] px-3 text-xs font-bold transition ${
                entryMode === 'darts'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-amber-300'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Target className="h-3.5 w-3.5" />
              <span>{t('game.entry.dartsTab')}</span>
            </button>
          </div>
        </div>

        {entryMode === 'keypad' ? (
          <NumericKeypad
            isActive={entryMode === 'keypad'}
            canBust={canBust}
            showBustButton={showBustButton}
            resetTrigger={resetTrigger}
            onSubmitScore={onSubmitScore}
            onSubmitBust={onSubmitBust}
          />
        ) : (
          <DartMultiplierPad
            isActive={entryMode === 'darts'}
            resetTrigger={resetTrigger}
            onSubmitScore={onSubmitScore}
          />
        )}
      </section>
    );
  }
);

ScoreEntryPanel.displayName = 'ScoreEntryPanel';

export default ScoreEntryPanel;
