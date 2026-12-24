import {
  calculateCountdownRankings,
  calculateRoundsRankings,
  getPlayerRank,
  getRoundsPlayerRank,
} from '../rankingUtils';
import { createGameState, updatePlayerScore } from '../../../features/game/utils/gameLogic/core';
import { CountdownGameState, RoundsGameState } from '../../types/game';

describe('rankingUtils', () => {
  it('returns null ranks for unplayed players and handles ties (1, 1, 3) in Countdown', () => {
    let state = createGameState(['Alice', 'Bob', 'Charlie'], 501, 'countdown') as CountdownGameState;
    expect(getPlayerRank(state.players[0], state.players)).toBeNull();
    expect(calculateCountdownRankings(state.players)).toEqual([]);

    state = updatePlayerScore(state, state.players[0].id, 100) as CountdownGameState; // 401
    state = updatePlayerScore(state, state.players[1].id, 100) as CountdownGameState; // 401 (tie)
    state = updatePlayerScore(state, state.players[2].id, 60) as CountdownGameState; // 441

    expect(getPlayerRank(state.players[0], state.players)).toBe(1);
    expect(getPlayerRank(state.players[1], state.players)).toBe(1);
    expect(getPlayerRank(state.players[2], state.players)).toBe(3);
  });

  it('counts busted Countdown players as ranked once they have thrown', () => {
    let state = createGameState(['Alice', 'Bob'], 50, 'countdown') as CountdownGameState;
    state = updatePlayerScore(state, state.players[0].id, 60) as CountdownGameState; // bust, still 50
    expect(getPlayerRank(state.players[0], state.players)).toBe(1);
    expect(getPlayerRank(state.players[1], state.players)).toBeNull();
  });

  it('returns null ranks for unplayed players and handles ties (1, 1, 3) in Rounds', () => {
    let state = createGameState(['Alice', 'Bob', 'Charlie'], 501, 'rounds', 5, 3) as RoundsGameState;
    expect(calculateRoundsRankings(state.players)).toEqual([]);
    expect(getRoundsPlayerRank(state.players[0], state.players)).toBeNull();

    state = updatePlayerScore(state, state.players[0].id, 100) as RoundsGameState;
    state = updatePlayerScore(state, state.players[1].id, 100) as RoundsGameState;
    state = updatePlayerScore(state, state.players[2].id, 40) as RoundsGameState;

    expect(getRoundsPlayerRank(state.players[0], state.players)).toBe(1);
    expect(getRoundsPlayerRank(state.players[1], state.players)).toBe(1);
    expect(getRoundsPlayerRank(state.players[2], state.players)).toBe(3);
  });
});
