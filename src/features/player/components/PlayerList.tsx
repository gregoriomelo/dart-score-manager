import React from 'react';
import { useTranslation } from 'react-i18next';
import { History, Heart, Trophy } from 'lucide-react';
import {
  CountdownPlayer,
  GameState,
  Player,
  RoundsPlayer,
  isCountdownGameState,
  isHighLowPlayer,
  isRoundsGameState,
  isRoundsPlayer,
} from '../../../shared/types/game';
import { getPlayerColor } from '../../../shared/utils/playerColors';
import { getPlayerRank, getRoundsPlayerRank } from '../../../shared/utils/rankingUtils';
import { getCheckoutSuggestion } from '../../game/utils/checkout';
import { formatAverage, getLastTurnScore, getThreeDartAverage } from '../../game/utils/stats';

interface PlayerListProps {
  gameState: GameState;
  currentPlayer: Player | null;
  onHistoryClick: (player: Player) => void;
  showWinner?: boolean;
}

const rankBadgeClass = (rank: number): string => {
  if (rank === 1) return 'bg-amber-400/20 text-amber-700 border-amber-500/40 dark:text-amber-300';
  if (rank === 2) return 'bg-slate-200 text-slate-700 border-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600';
  if (rank === 3) return 'bg-orange-400/20 text-orange-700 border-orange-500/40 dark:text-orange-300';
  return 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700';
};

const PlayerList: React.FC<PlayerListProps> = React.memo(
  ({ gameState, currentPlayer, onHistoryClick, showWinner = false }) => {
    const { t } = useTranslation();

    return (
      <div className="space-y-2.5" data-testid="player-list">
        {gameState.players.map((player) => {
          const isActive = currentPlayer?.id === player.id && !showWinner;
          const isWinner = showWinner && player.isWinner;
          const isEliminated =
            gameState.gameMode === 'high-low' && isHighLowPlayer(player) && player.lives <= 0;

          const rank = isCountdownGameState(gameState)
            ? getPlayerRank(player as CountdownPlayer, gameState.players)
            : isRoundsGameState(gameState) && isRoundsPlayer(player)
              ? getRoundsPlayerRank(player, gameState.players)
              : null;

          const avg = formatAverage(getThreeDartAverage(player, gameState));
          const lastTurn = getLastTurnScore(player);
          const checkout =
            isCountdownGameState(gameState) && !gameState.gameFinished
              ? getCheckoutSuggestion((player as CountdownPlayer).score)
              : null;

          return (
            <div
              key={player.id}
              data-testid="player-card"
              data-active={isActive ? 'true' : 'false'}
              data-player-name={player.name}
              className={`relative overflow-hidden rounded-2xl border p-3.5 transition-all sm:p-4 ${
                isWinner
                  ? 'border-emerald-500/60 bg-emerald-500/10 ring-1 ring-emerald-500/30'
                  : isActive
                    ? 'border-amber-500 bg-amber-500/[0.07] shadow-lg shadow-amber-500/10 ring-1 ring-amber-500/30 dark:bg-slate-900'
                    : isEliminated
                      ? 'border-slate-200 bg-slate-100/70 opacity-55 dark:border-slate-800/60 dark:bg-slate-900/40'
                      : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/75'
              }`}
            >
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-1"
                style={{ backgroundColor: getPlayerColor(player.id) }}
              />

              <div className="flex items-center justify-between gap-3 pl-1.5">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 shrink-0 rounded-full bg-amber-400"
                      />
                    )}
                    {isWinner && (
                      <Trophy className="h-4 w-4 shrink-0 text-emerald-500 dark:text-emerald-400" />
                    )}
                    <span
                      className={`truncate text-base font-bold sm:text-lg ${
                        isEliminated
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {player.name}
                    </span>
                    {rank !== null && (
                      <span
                        className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${rankBadgeClass(rank)}`}
                      >
                        #{rank}
                      </span>
                    )}
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="tabular-nums" data-testid="player-avg">
                      {t('game.stats.avg')}: <strong className="font-semibold text-slate-700 dark:text-slate-200">{avg}</strong>
                    </span>
                    {lastTurn !== null && (
                      <span className="tabular-nums">
                        {t('game.stats.last')}: <strong className="font-semibold text-slate-700 dark:text-slate-200">{lastTurn}</strong>
                      </span>
                    )}
                  </div>

                  {checkout && (
                    <div
                      data-testid="checkout-hint"
                      className={`mt-2 inline-flex flex-wrap items-center gap-1.5 rounded-lg border px-2 py-1 text-xs font-semibold ${
                        isActive
                          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      <span className="text-[10px] uppercase tracking-wide opacity-75">
                        {t('game.stats.checkout')}
                      </span>
                      <span className="tabular-nums">{checkout.join(' · ')}</span>
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                  {isCountdownGameState(gameState) && (
                    <span
                      data-testid="player-score"
                      className={`text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl ${
                        isActive
                          ? 'text-amber-600 dark:text-amber-400'
                          : isWinner
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {(player as CountdownPlayer).score}
                    </span>
                  )}

                  {isRoundsGameState(gameState) && (
                    <span
                      data-testid="player-score"
                      className={`text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl ${
                        isActive
                          ? 'text-amber-600 dark:text-amber-400'
                          : isWinner
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {(player as RoundsPlayer).totalScore}
                    </span>
                  )}

                  {gameState.gameMode === 'high-low' && isHighLowPlayer(player) && (
                    <div className="text-right">
                      <div
                        data-testid="player-lives"
                        className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 text-sm font-bold tabular-nums ${
                          isEliminated
                            ? 'border-slate-300 bg-slate-200 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                            : 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300'
                        }`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${isEliminated ? '' : 'fill-current'}`} />
                        <span>{player.lives}</span>
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => onHistoryClick(player)}
                    aria-label={t('game.display.historyFor', { name: player.name })}
                    title={t('game.display.historyFor', { name: player.name })}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 active:scale-95 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
                  >
                    <History className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }
);

PlayerList.displayName = 'PlayerList';

export default PlayerList;
