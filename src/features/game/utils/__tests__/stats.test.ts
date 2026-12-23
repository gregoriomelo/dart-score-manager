import { createGameState, updatePlayerScore } from '../gameLogic/core';
import { processHighLowTurn, setHighLowChallenge } from '../gameLogic/highLow';
import { formatAverage, getLastTurnScore, getThreeDartAverage } from '../stats';

describe('stats utilities', () => {
  it('returns null average and "—" when player has no throws', () => {
    const state = createGameState(['Alice', 'Bob'], 501, 'countdown');
    expect(getThreeDartAverage(state.players[0], state)).toBeNull();
    expect(formatAverage(null)).toBe('—');
    expect(getLastTurnScore(state.players[0])).toBeNull();
  });

  it('calculates countdown 3-dart average counting bust visits as 0 scored', () => {
    let state = createGameState(['Alice', 'Bob'], 100, 'countdown');
    const aliceId = state.players[0].id;
    const bobId = state.players[1].id;

    state = updatePlayerScore(state, aliceId, 60); // Alice left 40 (1 visit, 60 scored)
    state = updatePlayerScore(state, bobId, 20);
    state = updatePlayerScore(state, aliceId, 50); // Bust! Still 40 (2 visits, 60 total scored)

    const alice = state.players[0];
    expect(getThreeDartAverage(alice, state)).toBeCloseTo(30, 5);
    expect(formatAverage(getThreeDartAverage(alice, state))).toBe('30.0');
    expect(getLastTurnScore(alice)).toBe(50);
  });

  it('calculates rounds 3-dart average from score history', () => {
    let state = createGameState(['Alice', 'Bob'], 501, 'rounds', 5, 5);
    state = updatePlayerScore(state, state.players[0].id, 100);
    state = updatePlayerScore(state, state.players[1].id, 60);
    state = updatePlayerScore(state, state.players[0].id, 80);

    expect(getThreeDartAverage(state.players[0], state)).toBeCloseTo(90, 5);
    expect(getThreeDartAverage(state.players[1], state)).toBeCloseTo(60, 5);
  });

  it('calculates high-low 3-dart average from score history', () => {
    let state = createGameState(['Alice', 'Bob'], 501, 'high-low', 3);
    const aliceId = state.players[0].id;
    state = setHighLowChallenge(state, aliceId, 'higher', 40);
    state = processHighLowTurn(state, aliceId, 75);

    expect(getThreeDartAverage(state.players[0], state)).toBeCloseTo(75, 5);
    expect(getLastTurnScore(state.players[0])).toBe(75);
  });
});
