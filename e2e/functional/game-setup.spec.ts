import { test, expect } from '@playwright/test';
import { createTestHelper } from '../test-helpers';

test.describe('Game Setup & TopBar', () => {
  test('validates minimum players, supports 2-8 players, and starts countdown game', async ({ page }) => {
    const helper = createTestHelper(page);
    await helper.navigateToApp();

    const startBtn = page.getByRole('button', { name: /Start Game/i });
    await expect(startBtn).toBeDisabled();

    await helper.setupGame({
      players: ['Alice', 'Bob', 'Charlie'],
      gameMode: 'countdown',
      startingScore: 301,
    });

    await expect(page.getByTestId('mode-badge')).toHaveText('301');
    await helper.expectPlayerScore('Alice', 301);
    await helper.expectPlayerScore('Bob', 301);
    await helper.expectPlayerScore('Charlie', 301);
  });

  test('toggles theme and language persistently in the TopBar', async ({ page }) => {
    const helper = createTestHelper(page);
    await helper.navigateToApp();

    // Dark by default
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.getByRole('button', { name: /Switch to light mode/i }).click();
    await expect(page.locator('html')).not.toHaveClass(/dark/);

    // Switch language to PT-BR
    await page.getByRole('button', { name: /Switch language/i }).click();
    await expect(page.getByRole('button', { name: /Iniciar Jogo/i })).toBeVisible();

    // Reload preserves theme & language
    await page.reload();
    await expect(page.locator('html')).not.toHaveClass(/dark/);
    await expect(page.getByRole('button', { name: /Iniciar Jogo/i })).toBeVisible();
  });

  test('asks for confirmation before leaving an active game via Setup', async ({ page }) => {
    const helper = createTestHelper(page);
    await helper.navigateToApp();
    await helper.setupGame({ players: ['Alice', 'Bob'], gameMode: 'countdown', startingScore: 501 });

    const visibleSetupBtn = page.getByRole('button', { name: 'New Setup' }).locator('visible=true');
    await visibleSetupBtn.click();
    await expect(page.getByTestId('confirm-dialog')).toBeVisible();

    // Cancel keeps playing
    await page.getByTestId('confirm-dialog-cancel').click();
    await expect(page.getByTestId('confirm-dialog')).not.toBeVisible();
    await helper.expectPlayerScore('Alice', 501);

    // Confirm leaves to Setup
    await visibleSetupBtn.click();
    await page.getByTestId('confirm-dialog-confirm').click();
    await expect(page.getByPlaceholder('Player 1 name')).toBeVisible();
  });

  test('remembers recent players as 1-tap chips on Setup', async ({ page }) => {
    const helper = createTestHelper(page);
    await helper.navigateToApp();
    await helper.setupGame({ players: ['Greg', 'Alex'], gameMode: 'countdown', startingScore: 501 });

    // Return to Setup
    const visibleSetupBtn = page.getByRole('button', { name: 'New Setup' }).locator('visible=true');
    await visibleSetupBtn.click();
    await page.getByTestId('confirm-dialog-confirm').click();

    await expect(page.getByTestId('recent-players')).toBeVisible();
    await page.getByTestId('recent-player-Greg').click();
    await page.getByTestId('recent-player-Alex').click();
    await expect(page.getByPlaceholder('Player 1 name')).toHaveValue('Greg');
    await expect(page.getByPlaceholder('Player 2 name')).toHaveValue('Alex');
  });
});
