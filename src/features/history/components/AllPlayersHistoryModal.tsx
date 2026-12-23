import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowDownUp, Undo2 } from 'lucide-react';
import { GameState, ScoreHistoryEntry } from '../../../shared/types/game';
import { getPlayerColor } from '../../../shared/utils/playerColors';
import { formatTime } from '../../../shared/utils/timeUtils';
import { isBust } from '../../game/utils/gameLogic/core';
import HistoryModal from './HistoryModal';

interface AllPlayersHistoryModalProps {
  gameState: GameState;
  isOpen: boolean;
  onClose: () => void;
  onUndoLastMove: () => void;
  canUndo: boolean;
}

interface CombinedEntry {
  playerId: string;
  playerName: string;
  entry: ScoreHistoryEntry;
}

const AllPlayersHistoryModal: React.FC<AllPlayersHistoryModalProps> = ({
  gameState,
  isOpen,
  onClose,
  onUndoLastMove,
  canUndo,
}) => {
  const { t } = useTranslation();
  const [newestFirst, setNewestFirst] = useState(true);

  const entries = useMemo<CombinedEntry[]>(() => {
    const all: CombinedEntry[] = [];
    for (const player of gameState.players) {
      for (const entry of player.scoreHistory) {
        all.push({
          playerId: player.id,
          playerName: player.name,
          entry,
        });
      }
    }
    all.sort((a, b) => {
      const diff = new Date(a.entry.timestamp).getTime() - new Date(b.entry.timestamp).getTime();
      return newestFirst ? -diff : diff;
    });
    return all;
  }, [gameState.players, newestFirst]);

  return (
    <HistoryModal
      title={t('game.history.allTitle')}
      isOpen={isOpen}
      onClose={onClose}
      footer={
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onUndoLastMove}
            disabled={!canUndo}
            data-testid="modal-undo-btn"
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-100 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Undo2 className="h-4 w-4" />
            <span>{t('game.history.undoLast')}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-xl bg-amber-500 px-5 text-sm font-bold text-slate-950 transition hover:bg-amber-400 active:scale-95"
          >
            {t('game.history.close')}
          </button>
        </div>
      }
    >
      {entries.length === 0 ? (
        <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
          {t('game.history.empty')}
        </p>
      ) : (
        <div className="space-y-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setNewestFirst((prev) => !prev)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ArrowDownUp className="h-3.5 w-3.5" />
              <span>{newestFirst ? t('game.history.newest') : t('game.history.oldest')}</span>
            </button>
          </div>

          <ul className="space-y-2">
            {entries.map(({ playerId, playerName, entry }, idx) => {
              const bust =
                gameState.gameMode === 'countdown' && isBust(entry.previousScore, entry.score);
              const remaining = bust ? entry.previousScore : entry.previousScore - entry.score;

              return (
                <li
                  key={`${playerId}-${entry.turnNumber}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: getPlayerColor(playerId) }}
                    />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-slate-900 dark:text-white">
                        {playerName}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {gameState.gameMode === 'rounds'
                          ? `${t('game.history.round')} ${entry.roundNumber ?? entry.turnNumber}`
                          : `${t('game.history.turn')} ${entry.turnNumber}`}{' '}
                        · {formatTime(entry.timestamp)}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {bust && (
                        <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-bold uppercase text-rose-500">
                          {t('game.history.bust')}
                        </span>
                      )}
                      {gameState.gameMode === 'high-low' && (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                            entry.passedChallenge
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                              : 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                          }`}
                        >
                          {entry.passedChallenge ? t('game.history.pass') : t('game.history.fail')}
                        </span>
                      )}
                      <span className="text-lg font-extrabold tabular-nums text-slate-900 dark:text-white">
                        {entry.score}
                      </span>
                    </div>
                    {gameState.gameMode === 'countdown' && (
                      <div className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        → {remaining}
                      </div>
                    )}
                    {gameState.gameMode === 'high-low' && entry.challengeTarget !== undefined && (
                      <div className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        {entry.challengeDirection === 'higher' ? '↑' : '↓'} {entry.challengeTarget}
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </HistoryModal>
  );
};

export default AllPlayersHistoryModal;
