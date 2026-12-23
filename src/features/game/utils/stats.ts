import { CountdownPlayer, GameState, Player, isCountdownGameState } from '../../../shared/types/game';

/**
 * Calculates a player's 3-dart average (points per visit).
 * - Countdown: (startingScore - currentScore) / visits (bust visits count as 0 scored).
 * - Rounds / High-Low: sum(scoreHistory.score) / visits.
 * Returns null if the player has not taken a turn yet.
 */
export const getThreeDartAverage = (player: Player, gameState: GameState): number | null => {
  const visits = player.scoreHistory.length;
  if (visits === 0) {
    return null;
  }

  if (isCountdownGameState(gameState)) {
    const countdownPlayer = player as CountdownPlayer;
    return (gameState.startingScore - countdownPlayer.score) / visits;
  }

  const totalScored = player.scoreHistory.reduce((sum, entry) => sum + entry.score, 0);
  return totalScored / visits;
};

/**
 * Formats a 3-dart average for display (e.g. "64.2" or "—" when unavailable).
 */
export const formatAverage = (avg: number | null): string => {
  if (avg === null || !Number.isFinite(avg)) {
    return '—';
  }
  return avg.toFixed(1);
};

/**
 * Returns the player's most recently recorded turn score, or null if none.
 */
export const getLastTurnScore = (player: Player): number | null => {
  if (player.scoreHistory.length === 0) {
    return null;
  }
  return player.scoreHistory[player.scoreHistory.length - 1].score;
};
