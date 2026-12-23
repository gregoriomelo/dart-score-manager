import React from 'react';
import { screen, fireEvent } from '@testing-library/react';
import { render } from './test-utils';
import App from './App';
import { saveGameState } from './shared/utils/localStorage';
import { createGameState, updatePlayerScore } from './features/game/utils/gameLogic/core';

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.add('dark');
  });

  it('starts on setup screen, plays a turn with the keypad, and toggles theme/language/sound', () => {
    render(<App />);

    // Toggle theme in TopBar
    fireEvent.click(screen.getByRole('button', { name: /Switch to light mode/i }));
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: /Switch to dark mode/i }));
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    // Toggle sound
    const soundBtn = screen.getByRole('button', { name: /Enable sounds/i });
    fireEvent.click(soundBtn);
    expect(screen.getByRole('button', { name: /Mute sounds/i })).toBeInTheDocument();

    // Start game
    fireEvent.change(screen.getByPlaceholderText('Player 1 name'), { target: { value: 'Alice' } });
    fireEvent.change(screen.getByPlaceholderText('Player 2 name'), { target: { value: 'Bob' } });
    fireEvent.click(screen.getByRole('button', { name: /Start Game/i }));

    expect(screen.getByTestId('mode-badge')).toHaveTextContent('501');

    // Submit score via quick-score chip
    fireEvent.click(screen.getByTestId('quick-score-100'));
    const cards = screen.getAllByTestId('player-card');
    expect(cards[0]).toHaveTextContent('401');
    expect(cards[1]).toHaveAttribute('data-active', 'true');

    // Undo via TopBar
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getAllByTestId('player-card')[0]).toHaveTextContent('501');
  });

  it('hydrates saved game synchronously without flashing setup screen', () => {
    let saved = createGameState(['Greg', 'Alex'], 301, 'countdown');
    saved = updatePlayerScore(saved, saved.players[0].id, 60);
    saveGameState(saved);

    render(<App />);

    expect(screen.queryByPlaceholderText('Player 1 name')).not.toBeInTheDocument();
    expect(screen.getByTestId('mode-badge')).toHaveTextContent('301');
    expect(screen.getAllByTestId('player-card')[0]).toHaveTextContent('241');
  });

  it('switches language between EN and PT-BR', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Switch language/i }));
    expect(screen.getByRole('button', { name: /Iniciar Jogo/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Mudar idioma/i }));
    expect(screen.getByRole('button', { name: /Start Game/i })).toBeInTheDocument();
  });

  it('supports Ctrl+Z / Cmd+Z undo and confirms before leaving an active game', () => {
    render(<App />);

    fireEvent.change(screen.getByPlaceholderText('Player 1 name'), { target: { value: 'Alice' } });
    fireEvent.change(screen.getByPlaceholderText('Player 2 name'), { target: { value: 'Bob' } });
    fireEvent.click(screen.getByRole('button', { name: /Start Game/i }));

    fireEvent.click(screen.getByTestId('quick-score-100'));
    expect(screen.getAllByTestId('player-card')[0]).toHaveTextContent('401');

    // Undo via Ctrl+Z
    fireEvent.keyDown(window, { key: 'z', ctrlKey: true });
    expect(screen.getAllByTestId('player-card')[0]).toHaveTextContent('501');

    // Re-score and test Meta+Z
    fireEvent.click(screen.getByTestId('quick-score-60'));
    expect(screen.getAllByTestId('player-card')[0]).toHaveTextContent('441');
    fireEvent.keyDown(window, { key: 'z', metaKey: true });
    expect(screen.getAllByTestId('player-card')[0]).toHaveTextContent('501');

    // Click Setup while game is in progress -> confirmation dialog appears
    fireEvent.click(screen.getAllByRole('button', { name: 'New Setup' })[0]);
    expect(screen.getByTestId('confirm-dialog')).toBeInTheDocument();

    // Cancel keeps the active game intact
    fireEvent.click(screen.getByTestId('confirm-dialog-cancel'));
    expect(screen.queryByTestId('confirm-dialog')).not.toBeInTheDocument();
    expect(screen.getByTestId('mode-badge')).toHaveTextContent('501');

    // Confirm leaves to setup screen
    fireEvent.click(screen.getAllByRole('button', { name: 'New Setup' })[0]);
    fireEvent.click(screen.getByTestId('confirm-dialog-confirm'));
    expect(screen.getByPlaceholderText('Player 1 name')).toBeInTheDocument();
  });

  it('returns straight to setup without confirmation when the game is already finished', () => {
    let saved = createGameState(['Alice', 'Bob'], 100, 'countdown');
    saved = updatePlayerScore(saved, saved.players[0].id, 100);
    saveGameState(saved);

    render(<App />);
    expect(screen.getByTestId('winner-announcement')).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: 'New Setup' })[0]);
    expect(screen.queryByTestId('confirm-dialog')).not.toBeInTheDocument();
    expect(screen.getByPlaceholderText('Player 1 name')).toBeInTheDocument();
  });
});
