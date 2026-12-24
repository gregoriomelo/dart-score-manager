import React from 'react';
import { screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { render } from '../../../../test-utils';
import '../../../../i18n';
import GameBoard from '../GameBoard';
import { createGameState, updatePlayerScore } from '../../utils/gameLogic/core';

describe('GameBoard', () => {
  const noop = vi.fn();

  beforeEach(() => {
    noop.mockClear();
  });

  it('shows checkout hint and 3-dart average for countdown players', () => {
    let state = createGameState(['Alice', 'Bob'], 170, 'countdown');
    state = updatePlayerScore(state, state.players[0].id, 60); // Alice left 110

    render(
      <GameBoard
        gameState={state}
        currentPlayer={state.players[state.currentPlayerIndex]}
        canUndo={true}
        showAllHistory={false}
        onCloseAllHistory={noop}
        onOpenAllHistory={noop}
        onSubmitScore={noop}
        onSetChallenge={noop}
        onSubmitHighLowScore={noop}
        onUndoLastMove={noop}
        onResetGame={noop}
        onNewGame={noop}
      />
    );

    const hints = screen.getAllByTestId('checkout-hint');
    expect(hints[0]).toHaveTextContent('T20 · 18 · D16');
    expect(hints[1]).toHaveTextContent('T20 · T20 · Bull');
    const avgs = screen.getAllByTestId('player-avg');
    expect(avgs[0]).toHaveTextContent('60.0');
    expect(avgs[1]).toHaveTextContent('—');
  });

  it('renders High-Low challenge picker when no challenge is active', () => {
    const state = createGameState(['Alice', 'Bob'], 501, 'high-low', 3);
    const onSetChallenge = vi.fn();

    render(
      <GameBoard
        gameState={state}
        currentPlayer={state.players[0]}
        canUndo={false}
        showAllHistory={false}
        onCloseAllHistory={noop}
        onOpenAllHistory={noop}
        onSubmitScore={noop}
        onSetChallenge={onSetChallenge}
        onSubmitHighLowScore={noop}
        onUndoLastMove={noop}
        onResetGame={noop}
        onNewGame={noop}
      />
    );

    expect(screen.getByTestId('challenge-picker')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('challenge-higher-btn'));
    expect(onSetChallenge).toHaveBeenCalledWith('higher', 40);

    fireEvent.keyDown(window, { key: 'ArrowUp' });
    expect(onSetChallenge).toHaveBeenLastCalledWith('higher', 40);

    fireEvent.keyDown(window, { key: 'ArrowDown' });
    expect(onSetChallenge).toHaveBeenLastCalledWith('lower', 40);
  });

  it('disables impossible High-Low targets (Lower than 0, Higher than 180) and blocks their shortcuts', () => {
    const onSetChallenge = vi.fn();
    let stateAtZero = createGameState(['Alice', 'Bob'], 501, 'high-low', 3);
    stateAtZero = {
      ...stateAtZero,
      players: stateAtZero.players.map((p, i) =>
        i === 0
          ? {
              ...p,
              score: 0,
              scoreHistory: [
                { score: 0, previousScore: 40, timestamp: new Date(), turnNumber: 1 },
              ],
            }
          : p
      ),
    } as typeof stateAtZero;

    const { rerender } = render(
      <GameBoard
        gameState={stateAtZero}
        currentPlayer={stateAtZero.players[1]}
        canUndo={true}
        showAllHistory={false}
        onCloseAllHistory={noop}
        onOpenAllHistory={noop}
        onSubmitScore={noop}
        onSetChallenge={onSetChallenge}
        onSubmitHighLowScore={noop}
        onUndoLastMove={noop}
        onResetGame={noop}
        onNewGame={noop}
      />
    );

    expect(screen.getByTestId('challenge-lower-btn')).toBeDisabled();
    expect(screen.getByTestId('challenge-higher-btn')).not.toBeDisabled();
    fireEvent.keyDown(window, { key: 'ArrowDown' });
    expect(onSetChallenge).not.toHaveBeenCalled();

    const stateAtMax = {
      ...stateAtZero,
      players: stateAtZero.players.map((p, i) =>
        i === 0
          ? {
              ...p,
              score: 180,
              scoreHistory: [
                { score: 180, previousScore: 40, timestamp: new Date(), turnNumber: 1 },
              ],
            }
          : p
      ),
    } as typeof stateAtZero;

    rerender(
      <GameBoard
        gameState={stateAtMax}
        currentPlayer={stateAtMax.players[1]}
        canUndo={true}
        showAllHistory={false}
        onCloseAllHistory={noop}
        onOpenAllHistory={noop}
        onSubmitScore={noop}
        onSetChallenge={onSetChallenge}
        onSubmitHighLowScore={noop}
        onUndoLastMove={noop}
        onResetGame={noop}
        onNewGame={noop}
      />
    );

    expect(screen.getByTestId('challenge-higher-btn')).toBeDisabled();
    expect(screen.getByTestId('challenge-lower-btn')).not.toBeDisabled();
    fireEvent.keyDown(window, { key: 'ArrowUp' });
    expect(onSetChallenge).not.toHaveBeenCalled();
  });

  it('opens player history modal when clicking history button on a player card', () => {
    let state = createGameState(['Alice', 'Bob'], 501, 'countdown');
    state = updatePlayerScore(state, state.players[0].id, 100);

    render(
      <GameBoard
        gameState={state}
        currentPlayer={state.players[1]}
        canUndo={true}
        showAllHistory={false}
        onCloseAllHistory={noop}
        onOpenAllHistory={noop}
        onSubmitScore={noop}
        onSetChallenge={noop}
        onSubmitHighLowScore={noop}
        onUndoLastMove={noop}
        onResetGame={noop}
        onNewGame={noop}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: "View Alice's history" }));
    expect(screen.getByTestId('history-modal')).toHaveTextContent("Alice's History");
    expect(screen.getByTestId('history-modal')).toHaveTextContent('100');
  });

  it('shows winner announcement when gameFinished is true', () => {
    let state = createGameState(['Alice', 'Bob'], 100, 'countdown');
    state = updatePlayerScore(state, state.players[0].id, 100);

    render(
      <GameBoard
        gameState={state}
        currentPlayer={null}
        canUndo={true}
        showAllHistory={false}
        onCloseAllHistory={noop}
        onOpenAllHistory={noop}
        onSubmitScore={noop}
        onSetChallenge={noop}
        onSubmitHighLowScore={noop}
        onUndoLastMove={noop}
        onResetGame={noop}
        onNewGame={noop}
      />
    );

    expect(screen.getByTestId('winner-announcement')).toHaveTextContent('Alice wins!');
  });
});
