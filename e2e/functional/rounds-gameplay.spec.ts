import { test, expect } from '@playwright/test';
import { createTestHelper } from '../test-helpers';

test.describe('Rounds Gameplay', () => {
  test('advances rounds, preserves round number across reload, and finishes with winner', async ({ page }) => {
    const helper = createTestHelper(page);
    await helper.navigateToApp();
    await helper.setupGame({ players: ['Alice', 'Bob'], gameMode: 'rounds', totalRounds: 2 });

    await expect(page.getByTestId('mode-badge')).toContainText('1/2');
    await helper.submitQuickScore(60);
    await helper.submitQuickScore(100);

    // Now Round 2/2
    await expect(page.getByTestId('mode-badge')).toContainText('2/2');

    // Reload preserves round 2/2 and scores
    await page.reload();
    await expect(page.getByTestId('mode-badge')).toContainText('2/2');
    await helper.expectPlayerScore('Alice', 60);
    await helper.expectPlayerScore('Bob', 100);

    await helper.submitQuickScore(100);
    await helper.submitScore(40);

    await expect(page.getByTestId('winner-announcement')).toContainText('Alice wins!');
  });
});
