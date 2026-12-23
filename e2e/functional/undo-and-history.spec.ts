import { test, expect } from '@playwright/test';
import { createTestHelper } from '../test-helpers';

test.describe('Undo & History Modals', () => {
  test('opens player and all-history modals and undoes moves from TopBar and modal', async ({ page }) => {
    const helper = createTestHelper(page);
    await helper.navigateToApp();
    await helper.setupGame({ players: ['Alice', 'Bob'], gameMode: 'countdown', startingScore: 501 });

    await helper.submitQuickScore(100);
    await helper.submitQuickScore(60);
    await helper.expectPlayerScore('Alice', 401);
    await helper.expectPlayerScore('Bob', 441);

    // Player history modal
    await helper.openPlayerHistory('Alice');
    await expect(page.getByTestId('history-modal')).toContainText("Alice's History");
    await expect(page.getByTestId('history-modal')).toContainText('100');
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('history-modal')).not.toBeVisible();

    // All-history modal + undo last move (Bob's 60)
    await helper.openAllHistory();
    await expect(page.getByTestId('history-modal')).toContainText('Alice');
    await expect(page.getByTestId('history-modal')).toContainText('Bob');
    await page.getByTestId('modal-undo-btn').click();
    await page.keyboard.press('Escape');
    await helper.expectPlayerScore('Bob', 501);
    await helper.expectActivePlayer('Bob');

    // TopBar undo (Alice's 100)
    await page.getByRole('button', { name: 'Undo' }).click();
    await helper.expectPlayerScore('Alice', 501);
    await helper.expectActivePlayer('Alice');
  });
});
