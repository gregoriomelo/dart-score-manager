import { test, expect } from '@playwright/test';
import { createTestHelper } from '../test-helpers';

test.describe('Darts Multiplier Pad', () => {
  test('calculates individual darts with multiplier auto-reset, 25, Bull, Miss, and 1-3 dart submit', async ({ page }) => {
    const helper = createTestHelper(page);
    await helper.navigateToApp();
    await helper.setupGame({ players: ['Alice', 'Bob'], gameMode: 'countdown', startingScore: 501 });

    // Switch to Darts tab
    await page.getByTestId('tab-darts').click();
    await expect(page.getByTestId('darts-pad')).toBeVisible();

    // T20 -> auto-resets to Single -> 20 -> D10 = 100
    await page.getByTestId('mult-3').click();
    await expect(page.getByTestId('dart-25')).toBeDisabled();
    await page.getByTestId('dart-seg-20').click();
    await expect(page.getByTestId('mult-1')).toHaveAttribute('aria-pressed', 'true');
    await page.getByTestId('dart-seg-20').click();
    await page.getByTestId('mult-2').click();
    await page.getByTestId('dart-seg-10').click();
    await expect(page.getByTestId('darts-total')).toContainText('100');
    await page.getByTestId('darts-submit-btn').click();
    await helper.expectPlayerScore('Alice', 401);

    // 1-dart Bull submit
    await helper.submitDarts([{ seg: 'bull' }]);
    await helper.expectPlayerScore('Bob', 451);

    // 25 + Miss = 25
    await helper.submitDarts([{ seg: '25' }, { seg: 'miss' }]);
    await helper.expectPlayerScore('Alice', 376);

    // Keyboard dart entry: t20 Space 20 Space d10 Enter = 100
    for (const key of ['t', '2', '0', ' ', '2', '0', ' ', 'd', '1', '0', 'Enter']) {
      await page.keyboard.press(key);
    }
    await helper.expectPlayerScore('Bob', 351);
  });
});
