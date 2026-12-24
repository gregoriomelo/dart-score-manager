import { createGameState, undoLastScore, updatePlayerScore } from '../core';
import { RoundsGameState, isRoundsGameState } from '../../../../../shared/types/game';

describe('gameLogic/rounds', () => {
  it('reverts currentRound when undoing the first throw of a new round', () => {
    let state = createGameState(['Alice', 'Bob'], 501, 'rounds', 5, 3);
    const aliceId = state.players[0].id;
    const bobId = state.players[1].id;

    state = updatePlayerScore(state, aliceId, 60);
    state = updatePlayerScore(state, bobId, 40);
    expect(isRoundsGameState(state) && state.currentRound).toBe(2);

    state = undoLastScore(state);
    expect(isRoundsGameState(state)).toBe(true);
    if (isRoundsGameState(state)) {
      expect(state.currentRound).toBe(1);
      expect(state.currentPlayerIndex).toBe(1);
      expect(state.players[0].totalScore).toBe(60);
      expect(state.players[1].totalScore).toBe(0);
      expect(state.players[0].roundsCompleted).toBe(0);
      expect(state.players[1].roundsCompleted).toBe(0);
    }
  });

  it('keeps currentRound when undoing a partial round where another player still has a score', () => {
    let state = createGameState(['Alice', 'Bob', 'Charlie'], 501, 'rounds', 5, 3);
    const aliceId = state.players[0].id;
    const bobId = state.players[1].id;
    const charlieId = state.players[2].id;

    state = updatePlayerScore(state, aliceId, 60);
    state = updatePlayerScore(state, bobId, 40);
    state = updatePlayerScore(state, charlieId, 50); // advances to round 2
    state = updatePlayerScore(state, aliceId, 100); // round 2 throw 1
    state = updatePlayerScore(state, bobId, 80); // round 2 throw 2

    state = undoLastScore(state); // undo Bob's round 2 throw
    expect(isRoundsGameState(state)).toBe(true);
    if (isRoundsGameState(state)) {
      expect(state.currentRound).toBe(2);
      expect(state.currentPlayerIndex).toBe(1);
      expect(state.players[0].totalScore).toBe(160);
      expect(state.players[1].totalScore).toBe(40);
    }
  });

  it('marks winner immutably without mutating previous game state', () => {
    const state = createGameState(['Alice', 'Bob'], 501, 'rounds', 5, 1);
    const beforeFinal = updatePlayerScore(state, state.players[0].id, 100);
    const finalState = updatePlayerScore(beforeFinal, beforeFinal.players[1].id, 40);

    expect(finalState.gameFinished).toBe(true);
    expect(finalState.winner?.name).toBe('Alice');
    expect(beforeFinal.players[0].isWinner).toBe(false);
    expect(finalState.players[0].isWinner).toBe(true);
  });

  it('clears isWinner on all players when undoing a completed rounds game so a new winner can win cleanly', () => {
    let state = createGameState(['Alice', 'Bob'], 501, 'rounds', 5, 1) as RoundsGameState;
    state = updatePlayerScore(state, state.players[0].id, 100) as RoundsGameState;
    state = updatePlayerScore(state, state.players[1].id, 40) as RoundsGameState;
    expect(state.gameFinished).toBe(true);
    expect(state.players[0].isWinner).toBe(true);

    state = undoLastScore(state) as RoundsGameState;
    expect(state.gameFinished).toBe(false);
    expect(state.winner).toBeNull();
    expect(state.players[0].isWinner).toBe(false);
    expect(state.players[1].isWinner).toBe(false);

    // Bob now overtakes Alice and wins
    state = updatePlayerScore(state, state.players[1].id, 140) as RoundsGameState;
    expect(state.gameFinished).toBe(true);
    expect(state.winner?.name).toBe('Bob');
    expect(state.players[0].isWinner).toBe(false);
    expect(state.players[1].isWinner).toBe(true);
  });

  it('ignores score submissions after rounds game is finished', () => {
    let state = createGameState(['Alice', 'Bob'], 501, 'rounds', 5, 1) as RoundsGameState;
    state = updatePlayerScore(state, state.players[0].id, 100) as RoundsGameState;
    state = updatePlayerScore(state, state.players[1].id, 40) as RoundsGameState;

    const after = updatePlayerScore(state, state.players[0].id, 60);
    expect(after).toBe(state);
  });

  it('rejects negative, >180, NaN, and non-integer rounds scores', () => {
    const state = createGameState(['Alice', 'Bob'], 501, 'rounds', 5, 3);
    const id = state.players[0].id;

    expect(() => updatePlayerScore(state, id, -1)).toThrow('Invalid score');
    expect(() => updatePlayerScore(state, id, 181)).toThrow('Invalid score');
    expect(() => updatePlayerScore(state, id, Number.NaN)).toThrow('Invalid score');
    expect(() => updatePlayerScore(state, id, 60.5)).toThrow('Invalid score');
  });
});
