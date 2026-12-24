import { test, expect } from '@playwright/test';
import { createTestHelper } from '../test-helpers';

test.describe('Countdown Gameplay', () => {
  test('supports keypad, quick chips, bust, checkout hints, 3-dart avg, reload persistence, and winner', async ({ page }) => {
    const helper = createTestHelper(page);
    await helper.navigateToApp();
    await helper.setupGame({ players: ['Alice', 'Bob'], gameMode: 'countdown', startingScore: 170 });

    // Alice starts on 170 -> checkout hint visible immediately
    await expect(helper.playerCard('Alice').getByTestId('checkout-hint')).toContainText('T20 · T20 · Bull');

    // Score display is NOT an input element (prevents iOS virtual keyboard)
    await expect(page.getByTestId('numeric-keypad').locator('input')).toHaveCount(0);

    // Quick chip submits immediately
    await helper.submitQuickScore(60);
    await helper.expectPlayerScore('Alice', 110);
    await expect(helper.playerCard('Alice').getByTestId('player-avg')).toContainText('60.0');
    await helper.expectActivePlayer('Bob');

    // Bob submits via numeric keypad
    await helper.submitScore(100);
    await helper.expectPlayerScore('Bob', 70);
    await helper.expectActivePlayer('Alice');

    // Bust keeps score at 110, shows bust banner, and advances to Bob
    await page.getByTestId('bust-btn').click();
    await expect(page.getByTestId('bust-banner')).toBeVisible();
    await helper.expectPlayerScore('Alice', 110);
    await helper.expectActivePlayer('Bob');
    // Average drops to 110 remaining => 60 / 2 = 30.0
    await expect(helper.playerCard('Alice').getByTestId('player-avg')).toContainText('30.0');

    // Reload preserves exact state and active player synchronously
    await page.reload();
    await helper.expectPlayerScore('Alice', 110);
    await helper.expectPlayerScore('Bob', 70);
    await helper.expectActivePlayer('Bob');
    await expect(page.getByTestId('mode-badge')).toHaveText('170');

    // Bob takes a turn, then Alice finishes the game
    await helper.submitScore(20);
    await helper.expectPlayerScore('Bob', 50);
    await helper.expectActivePlayer('Alice');
    await helper.submitScore(110);
    await expect(page.getByTestId('winner-announcement')).toContainText('Alice wins!');
  });
});
