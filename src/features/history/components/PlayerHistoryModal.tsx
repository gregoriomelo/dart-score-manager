import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowDownUp } from 'lucide-react';
import {
  CountdownPlayer,
  GameState,
  HighLowPlayer,
  Player,
  RoundsPlayer,
  isCountdownGameState,
  isHighLowGameState,
} from '../../../shared/types/game';
import { isBust } from '../../game/utils/gameLogic/core';
import { formatAverage, getThreeDartAverage } from '../../game/utils/stats';
import HistoryModal from './HistoryModal';

interface PlayerHistoryModalProps {
  player: Player | null;
  gameState: GameState;
  isOpen: boolean;
  onClose: () => void;
}

const PlayerHistoryModal: React.FC<PlayerHistoryModalProps> = ({
  player,
  gameState,
  isOpen,
  onClose,
}) => {
  const { t } = useTranslation();
  const [newestFirst, setNewestFirst] = useState(true);

  const entries = useMemo(() => {
    if (!player) return [];
    const list = [...player.scoreHistory];
    return newestFirst ? list.reverse() : list;
  }, [player, newestFirst]);

  if (!player) return null;

  const avg = formatAverage(getThreeDartAverage(player, gameState));
  const summaryValue = isCountdownGameState(gameState)
    ? (player as CountdownPlayer).score
    : isHighLowGameState(gameState)
      ? (player as HighLowPlayer).lives
      : (player as RoundsPlayer).totalScore;

  return (
    <HistoryModal
      title={t('game.history.playerTitle', { name: player.name })}
      isOpen={isOpen}
      onClose={onClose}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-950/70">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              {isHighLowGameState(gameState) ? t('game.history.lives') : t('game.history.total')}
            </div>
            <div className="mt-0.5 text-xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {summaryValue}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-950/70">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              {t('game.stats.avg')}
            </div>
            <div className="mt-0.5 text-xl font-extrabold tabular-nums text-amber-600 dark:text-amber-400">
              {avg}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-950/70">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              {t('game.history.turns')}
            </div>
            <div className="mt-0.5 text-xl font-extrabold tabular-nums text-slate-900 dark:text-white">
              {player.scoreHistory.length}
            </div>
          </div>
        </div>

        {entries.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
            {t('game.history.empty')}
          </p>
        ) : (
          <div className="space-y-2">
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

            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-100 text-xs uppercase tracking-wider text-slate-500 dark:bg-slate-950 dark:text-slate-400">
                  <tr>
                    <th className="px-3 py-2.5">
                      {gameState.gameMode === 'rounds' ? t('game.history.round') : t('game.history.turn')}
                    </th>
                    {gameState.gameMode === 'high-low' && (
                      <th className="px-3 py-2.5">{t('game.history.challenge')}</th>
                    )}
                    <th className="px-3 py-2.5 text-right">{t('game.history.thrown')}</th>
                    {gameState.gameMode === 'countdown' && (
                      <th className="px-3 py-2.5 text-right">{t('game.history.remaining')}</th>
                    )}
                    {gameState.gameMode === 'high-low' && (
                      <>
                        <th className="px-3 py-2.5 text-center">{t('game.history.result')}</th>
                        <th className="px-3 py-2.5 text-right">{t('game.history.lives')}</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {entries.map((entry, idx) => {
                    const bust =
                      gameState.gameMode === 'countdown' && isBust(entry.previousScore, entry.score);
                    const remaining = bust
                      ? entry.previousScore
                      : entry.previousScore - entry.score;

                    return (
                      <tr key={`${entry.turnNumber}-${idx}`} className="bg-white dark:bg-slate-900">
                        <td className="px-3 py-2.5 font-medium tabular-nums text-slate-500 dark:text-slate-400">
                          {gameState.gameMode === 'rounds'
                            ? entry.roundNumber ?? entry.turnNumber
                            : entry.turnNumber}
                        </td>
                        {gameState.gameMode === 'high-low' && (
                          <td className="px-3 py-2.5 text-xs tabular-nums text-slate-600 dark:text-slate-300">
                            {entry.challengeDirection === 'higher' ? '↑' : '↓'} {entry.challengeTarget ?? '—'}
                          </td>
                        )}
                        <td className="px-3 py-2.5 text-right font-bold tabular-nums text-slate-900 dark:text-white">
                          {entry.score}
                          {bust && (
                            <span className="ml-1.5 rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-bold uppercase text-rose-500">
                              {t('game.history.bust')}
                            </span>
                          )}
                        </td>
                        {gameState.gameMode === 'countdown' && (
                          <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-slate-600 dark:text-slate-300">
                            {remaining}
                          </td>
                        )}
                        {gameState.gameMode === 'high-low' && (
                          <>
                            <td className="px-3 py-2.5 text-center">
                              <span
                                className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                                  entry.passedChallenge
                                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                                    : 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                                }`}
                              >
                                {entry.passedChallenge ? t('game.history.pass') : t('game.history.fail')}
                              </span>
                            </td>
                            <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-slate-600 dark:text-slate-300">
                              {entry.livesAfter ?? '—'}
                            </td>
                          </>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </HistoryModal>
  );
};

export default PlayerHistoryModal;
