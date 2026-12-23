import { test, expect } from '@playwright/test';
import { createTestHelper } from '../test-helpers';

test.describe('High-Low Gameplay', () => {
  test('runs challenge flow, loses lives on failure, eliminates player, and declares winner', async ({ page }) => {
    const helper = createTestHelper(page);
    await helper.navigateToApp();
    await helper.setupGame({ players: ['Alice', 'Bob'], gameMode: 'high-low', startingLives: 2 });

    // Round 1: Alice fails "Higher than 40" with 20 -> 1 life left
    await helper.setChallenge('higher');
    await expect(page.getByTestId('active-challenge')).toBeVisible();
    await helper.submitScore(20);
    await helper.expectPlayerLives('Alice', 1);

    // Round 2: Bob beats "Higher than 20" with 60 -> still 2 lives
    await helper.setChallenge('higher');
    await helper.submitScore(60);
    await helper.expectPlayerLives('Bob', 2);

    // Round 3: Alice fails "Higher than 60" with 10 -> eliminated -> Bob wins
    await helper.setChallenge('higher');
    await helper.submitScore(10);
    await expect(page.getByTestId('winner-announcement')).toContainText('Bob wins!');
  });
});
