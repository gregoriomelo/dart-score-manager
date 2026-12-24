import React from 'react';
import { screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { render } from '../../../../test-utils';
import '../../../../i18n';
import PlayerSetup from '../PlayerSetup';

describe('PlayerSetup', () => {
  const mockOnStartGame = vi.fn();

  beforeEach(() => {
    mockOnStartGame.mockClear();
    localStorage.clear();
  });

  it('renders mode cards, countdown presets, two player inputs, and disabled start button', () => {
    render(<PlayerSetup onStartGame={mockOnStartGame} />);

    expect(screen.getByRole('button', { name: /Countdown/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /High-Low/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Rounds/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '301' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '501' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Player 1 name')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Player 2 name')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Start Game/i })).toBeDisabled();
  });

  it('starts a countdown game with selected preset and player names', () => {
    render(<PlayerSetup onStartGame={mockOnStartGame} />);

    fireEvent.click(screen.getByRole('button', { name: '301' }));
    fireEvent.change(screen.getByPlaceholderText('Player 1 name'), { target: { value: 'Alice' } });
    fireEvent.change(screen.getByPlaceholderText('Player 2 name'), { target: { value: 'Bob' } });
    fireEvent.click(screen.getByRole('button', { name: /Start Game/i }));

    expect(mockOnStartGame).toHaveBeenCalledWith(['Alice', 'Bob'], 'countdown', 301, 5, 10);
  });

  it('supports switching to High-Low and selecting lives preset', () => {
    render(<PlayerSetup onStartGame={mockOnStartGame} />);

    fireEvent.click(screen.getByRole('button', { name: /High-Low/i }));
    fireEvent.click(screen.getByRole('button', { name: '3' }));
    fireEvent.change(screen.getByPlaceholderText('Player 1 name'), { target: { value: 'Alice' } });
    fireEvent.change(screen.getByPlaceholderText('Player 2 name'), { target: { value: 'Bob' } });
    fireEvent.click(screen.getByRole('button', { name: /Start Game/i }));

    expect(mockOnStartGame).toHaveBeenCalledWith(['Alice', 'Bob'], 'high-low', 501, 3, 10);
  });

  it('supports switching to Rounds and selecting rounds preset', () => {
    render(<PlayerSetup onStartGame={mockOnStartGame} />);

    fireEvent.click(screen.getByRole('button', { name: /Rounds/i }));
    fireEvent.click(screen.getByRole('button', { name: '15' }));
    fireEvent.change(screen.getByPlaceholderText('Player 1 name'), { target: { value: 'Alice' } });
    fireEvent.change(screen.getByPlaceholderText('Player 2 name'), { target: { value: 'Bob' } });
    fireEvent.click(screen.getByRole('button', { name: /Start Game/i }));

    expect(mockOnStartGame).toHaveBeenCalledWith(['Alice', 'Bob'], 'rounds', 501, 5, 15);
  });

  it('adds and removes players between min (2) and max (8)', () => {
    render(<PlayerSetup onStartGame={mockOnStartGame} />);

    fireEvent.click(screen.getByRole('button', { name: /Add Player/i }));
    expect(screen.getByPlaceholderText('Player 3 name')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Remove player 3' }));
    expect(screen.queryByPlaceholderText('Player 3 name')).not.toBeInTheDocument();

    for (let i = 0; i < 6; i++) {
      fireEvent.click(screen.getByRole('button', { name: /Add Player/i }));
    }
    expect(screen.getByPlaceholderText('Player 8 name')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Add Player/i })).not.toBeInTheDocument();
  });

  it('renders recent player chips, fills empty slots / appends players, disables added chips, and allows dismissal', () => {
    localStorage.setItem('dart-recent-players', JSON.stringify(['Greg', 'Alex', 'Sam']));
    render(<PlayerSetup onStartGame={mockOnStartGame} />);

    expect(screen.getByTestId('recent-players')).toBeInTheDocument();

    // Tap Greg -> fills Player 1 and disables chip
    fireEvent.click(screen.getByTestId('recent-player-Greg'));
    expect(screen.getByPlaceholderText('Player 1 name')).toHaveValue('Greg');
    expect(screen.getByTestId('recent-player-Greg')).toBeDisabled();

    // Tap Alex -> fills Player 2
    fireEvent.click(screen.getByTestId('recent-player-Alex'));
    expect(screen.getByPlaceholderText('Player 2 name')).toHaveValue('Alex');

    // Tap Sam -> appends Player 3 slot
    fireEvent.click(screen.getByTestId('recent-player-Sam'));
    expect(screen.getByPlaceholderText('Player 3 name')).toHaveValue('Sam');

    // Dismiss Sam from recent players list
    fireEvent.click(screen.getByRole('button', { name: 'Remove Sam from recent players' }));
    expect(screen.queryByTestId('recent-player-Sam')).not.toBeInTheDocument();

    // Starting saves active players to recent players
    fireEvent.click(screen.getByRole('button', { name: /Start Game/i }));
    expect(JSON.parse(localStorage.getItem('dart-recent-players') || '[]')).toEqual([
      'Greg',
      'Alex',
      'Sam',
    ]);
  });
});
