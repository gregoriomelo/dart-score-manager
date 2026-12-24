import React from 'react';
import { screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { render } from '../../../../test-utils';
import '../../../../i18n';
import ScoreEntryPanel from '../ScoreEntryPanel';
import { CountdownPlayer } from '../../../../shared/types/game';

const makePlayer = (score: number): CountdownPlayer => ({
  id: 'p1',
  name: 'Alice',
  score,
  turnStartScore: score,
  isWinner: false,
  scoreHistory: [],
});

describe('ScoreEntryPanel', () => {
  const onSubmitScore = vi.fn();
  const onSubmitBust = vi.fn();

  beforeEach(() => {
    onSubmitScore.mockClear();
    onSubmitBust.mockClear();
  });

  it('renders a read-only score display (no <input> element) on Keypad tab by default', () => {
    render(
      <ScoreEntryPanel
        currentPlayer={makePlayer(501)}
        showBustButton={true}
        onSubmitScore={onSubmitScore}
        onSubmitBust={onSubmitBust}
      />
    );

    expect(screen.getByTestId('score-display')).toBeInTheDocument();
    expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('enters digits via keypad, rejects values over 180, and submits score', () => {
    render(
      <ScoreEntryPanel
        currentPlayer={makePlayer(501)}
        showBustButton={true}
        onSubmitScore={onSubmitScore}
        onSubmitBust={onSubmitBust}
      />
    );

    fireEvent.click(screen.getByTestId('key-1'));
    fireEvent.click(screen.getByTestId('key-8'));
    fireEvent.click(screen.getByTestId('key-0'));
    expect(screen.getByTestId('score-display')).toHaveTextContent('180');

    // Trying to append another digit would exceed 180 and must be ignored
    fireEvent.click(screen.getByTestId('key-5'));
    expect(screen.getByTestId('score-display')).toHaveTextContent('180');

    fireEvent.click(screen.getByTestId('submit-score-btn'));
    expect(onSubmitScore).toHaveBeenCalledWith(180);
    expect(screen.getByTestId('score-display')).toHaveTextContent('—');
  });

  it('submits immediately when tapping a quick-score chip', () => {
    render(
      <ScoreEntryPanel
        currentPlayer={makePlayer(501)}
        showBustButton={true}
        onSubmitScore={onSubmitScore}
        onSubmitBust={onSubmitBust}
      />
    );

    fireEvent.click(screen.getByTestId('quick-score-100'));
    expect(onSubmitScore).toHaveBeenCalledWith(100);
  });

  it('disables Bust when score >= 180 and enables Bust when score < 180', () => {
    const { rerender } = render(
      <ScoreEntryPanel
        currentPlayer={makePlayer(501)}
        showBustButton={true}
        onSubmitScore={onSubmitScore}
        onSubmitBust={onSubmitBust}
      />
    );
    expect(screen.getByTestId('bust-btn')).toBeDisabled();

    rerender(
      <ScoreEntryPanel
        currentPlayer={makePlayer(120)}
        showBustButton={true}
        onSubmitScore={onSubmitScore}
        onSubmitBust={onSubmitBust}
      />
    );
    expect(screen.getByTestId('bust-btn')).not.toBeDisabled();
    fireEvent.click(screen.getByTestId('bust-btn'));
    expect(onSubmitBust).toHaveBeenCalledTimes(1);
  });

  it('supports physical keyboard input on the Keypad tab', () => {
    render(
      <ScoreEntryPanel
        currentPlayer={makePlayer(501)}
        showBustButton={true}
        onSubmitScore={onSubmitScore}
        onSubmitBust={onSubmitBust}
      />
    );

    fireEvent.keyDown(window, { key: '6' });
    fireEvent.keyDown(window, { key: '0' });
    expect(screen.getByTestId('score-display')).toHaveTextContent('60');

    fireEvent.keyDown(window, { key: 'Backspace' });
    expect(screen.getByTestId('score-display')).toHaveTextContent('6');

    fireEvent.keyDown(window, { key: '0' });
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(onSubmitScore).toHaveBeenCalledWith(60);
  });

  it('handles Darts multiplier pad with auto-reset to Single, disabled Treble on 25, Bull=50, Miss=0, and 1-3 dart submit', () => {
    render(
      <ScoreEntryPanel
        currentPlayer={makePlayer(501)}
        showBustButton={true}
        onSubmitScore={onSubmitScore}
        onSubmitBust={onSubmitBust}
      />
    );

    fireEvent.click(screen.getByTestId('tab-darts'));
    expect(screen.getByTestId('darts-pad')).toBeInTheDocument();

    // Select Treble -> 25 should be disabled -> tap 20 -> records T20 and resets multiplier to Single
    fireEvent.click(screen.getByTestId('mult-3'));
    expect(screen.getByTestId('dart-25')).toBeDisabled();
    fireEvent.click(screen.getByTestId('dart-seg-20'));
    expect(screen.getByTestId('dart-slot-0')).toHaveTextContent('T20');
    expect(screen.getByTestId('mult-1')).toHaveAttribute('aria-pressed', 'true');

    // Submit with 1 dart (e.g., checkout)
    fireEvent.click(screen.getByTestId('darts-submit-btn'));
    expect(onSubmitScore).toHaveBeenCalledWith(60);

    // 3-dart combination: D20 (40) + 25 + Miss (0) = 65
    fireEvent.click(screen.getByTestId('mult-2'));
    fireEvent.click(screen.getByTestId('dart-seg-20'));
    fireEvent.click(screen.getByTestId('dart-25'));
    fireEvent.click(screen.getByTestId('dart-miss'));
    expect(screen.getByTestId('darts-total')).toHaveTextContent('65');
    // 4th dart disabled once full
    expect(screen.getByTestId('dart-seg-1')).toBeDisabled();
    fireEvent.click(screen.getByTestId('darts-submit-btn'));
    expect(onSubmitScore).toHaveBeenCalledWith(65);

    // Bull always adds 50
    fireEvent.click(screen.getByTestId('dart-bull'));
    expect(screen.getByTestId('dart-slot-0')).toHaveTextContent('Bull');
    fireEvent.click(screen.getByTestId('darts-submit-btn'));
    expect(onSubmitScore).toHaveBeenCalledWith(50);
  });

  it('triggers Bust with B key on Keypad only when bust is available', () => {
    const { rerender } = render(
      <ScoreEntryPanel
        currentPlayer={makePlayer(501)}
        showBustButton={true}
        onSubmitScore={onSubmitScore}
        onSubmitBust={onSubmitBust}
      />
    );

    fireEvent.keyDown(window, { key: 'b' });
    expect(onSubmitBust).not.toHaveBeenCalled();

    rerender(
      <ScoreEntryPanel
        currentPlayer={makePlayer(120)}
        showBustButton={true}
        onSubmitScore={onSubmitScore}
        onSubmitBust={onSubmitBust}
      />
    );

    fireEvent.keyDown(window, { key: 'b' });
    expect(onSubmitBust).toHaveBeenCalledTimes(1);
  });

  it('supports keyboard dart entry on the Darts tab (t20 Space 20 Space d10 Enter, B/M, Backspace, Escape, 1-dart Enter)', () => {
    render(
      <ScoreEntryPanel
        currentPlayer={makePlayer(501)}
        showBustButton={true}
        onSubmitScore={onSubmitScore}
        onSubmitBust={onSubmitBust}
      />
    );

    fireEvent.click(screen.getByTestId('tab-darts'));

    // t20 Space 20 Space d10 Enter -> 100
    for (const key of ['t', '2', '0']) {
      fireEvent.keyDown(window, { key });
    }
    expect(screen.getByTestId('dart-slot-preview')).toHaveTextContent('T20');
    fireEvent.keyDown(window, { key: ' ' });
    expect(screen.getByTestId('dart-slot-0')).toHaveTextContent('T20');

    for (const key of ['2', '0', ' ', 'd', '1', '0', 'Enter']) {
      fireEvent.keyDown(window, { key });
    }
    expect(onSubmitScore).toHaveBeenCalledWith(100);

    // B (Bull = 50) + M (Miss = 0) + Enter -> 50
    fireEvent.keyDown(window, { key: 'b' });
    fireEvent.keyDown(window, { key: 'm' });
    fireEvent.keyDown(window, { key: 'Enter' });
    expect(onSubmitScore).toHaveBeenCalledWith(50);

    // Backspace edits buffer first, then pops dart; Escape clears all
    fireEvent.keyDown(window, { key: '1' });
    fireEvent.keyDown(window, { key: '8' });
    fireEvent.keyDown(window, { key: 'Backspace' });
    expect(screen.getByTestId('dart-slot-preview')).toHaveTextContent('1');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByTestId('dart-slot-preview')).not.toBeInTheDocument();

    // 1-dart pending checkout committed directly with Enter: t20 Enter -> 60
    for (const key of ['t', '2', '0', 'Enter']) {
      fireEvent.keyDown(window, { key });
    }
    expect(onSubmitScore).toHaveBeenCalledWith(60);
  });

  it('clears partial Keypad and Darts buffers when resetTrigger changes while keeping active tab', () => {
    const { rerender } = render(
      <ScoreEntryPanel
        currentPlayer={makePlayer(501)}
        showBustButton={true}
        resetTrigger="p1-0"
        onSubmitScore={onSubmitScore}
        onSubmitBust={onSubmitBust}
      />
    );

    // Partial Keypad entry cleared on trigger change
    fireEvent.click(screen.getByTestId('key-4'));
    expect(screen.getByTestId('score-display')).toHaveTextContent('4');

    rerender(
      <ScoreEntryPanel
        currentPlayer={makePlayer(401)}
        showBustButton={true}
        resetTrigger="p2-1"
        onSubmitScore={onSubmitScore}
        onSubmitBust={onSubmitBust}
      />
    );
    expect(screen.getByTestId('score-display')).toHaveTextContent('—');

    // Switch to Darts tab, enter a dart, trigger reset -> cleared while Darts tab stays active
    fireEvent.click(screen.getByTestId('tab-darts'));
    fireEvent.click(screen.getByTestId('mult-3'));
    fireEvent.click(screen.getByTestId('dart-seg-20'));
    expect(screen.getByTestId('dart-slot-0')).toHaveTextContent('T20');

    rerender(
      <ScoreEntryPanel
        currentPlayer={makePlayer(341)}
        showBustButton={true}
        resetTrigger="p1-2"
        onSubmitScore={onSubmitScore}
        onSubmitBust={onSubmitBust}
      />
    );
    expect(screen.getByTestId('darts-pad')).toBeInTheDocument();
    expect(screen.getByTestId('darts-total')).toHaveTextContent('0');
  });
});
