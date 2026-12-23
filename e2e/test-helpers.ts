import { Page, expect } from '@playwright/test';

export interface GameSetupOptions {
  players?: string[];
  gameMode?: 'countdown' | 'high-low' | 'rounds';
  startingScore?: number;
  startingLives?: number;
  totalRounds?: number;
}

export class TestHelper {
  constructor(private page: Page) {}

  async navigateToApp() {
    await this.page.goto('/', { waitUntil: 'domcontentloaded' });
    await this.page.getByPlaceholder('Player 1 name').waitFor({ state: 'visible', timeout: 10000 });
  }

  async setupGame(options: GameSetupOptions = {}) {
    const {
      players = ['Alice', 'Bob'],
      gameMode = 'countdown',
      startingScore = 501,
      startingLives = 5,
      totalRounds = 10,
    } = options;

    if (gameMode === 'high-low') {
      await this.page.getByRole('button', { name: /High-Low/i }).click();
      if ([3, 5, 7].includes(startingLives)) {
        await this.page.getByRole('button', { name: String(startingLives), exact: true }).click();
      } else {
        await this.page.getByLabel('Starting Lives').fill(String(startingLives));
      }
    } else if (gameMode === 'rounds') {
      await this.page.getByRole('button', { name: /Rounds/i }).click();
      if ([5, 10, 15, 20].includes(totalRounds)) {
        await this.page.getByRole('button', { name: String(totalRounds), exact: true }).click();
      } else {
        await this.page.getByLabel('Total Rounds').fill(String(totalRounds));
      }
    } else {
      if ([301, 501, 701, 1001].includes(startingScore)) {
        await this.page.getByRole('button', { name: String(startingScore), exact: true }).click();
      } else {
        await this.page.getByLabel('Starting Score').fill(String(startingScore));
      }
    }

    for (let i = 0; i < players.length; i++) {
      if (i >= 2) {
        await this.page.getByRole('button', { name: /Add Player/i }).click();
      }
      await this.page.getByPlaceholder(`Player ${i + 1} name`).fill(players[i]);
    }

    await this.page.getByRole('button', { name: /Start Game/i }).click();
    await this.page.getByTestId('player-card').first().waitFor({ state: 'visible' });
  }

  async submitScore(score: number) {
    const scoreStr = String(score);
    for (const digit of scoreStr) {
      await this.page.getByTestId(`key-${digit}`).click();
    }
    await this.page.getByTestId('submit-score-btn').click();
  }

  async submitQuickScore(score: number) {
    await this.page.getByTestId(`quick-score-${score}`).click();
  }

  async submitDarts(darts: Array<{ mult?: 1 | 2 | 3; seg: number | 'miss' | '25' | 'bull' }>) {
    await this.page.getByTestId('tab-darts').click();
    for (const dart of darts) {
      if (dart.mult && dart.mult !== 1) {
        await this.page.getByTestId(`mult-${dart.mult}`).click();
      }
      if (dart.seg === 'miss') {
        await this.page.getByTestId('dart-miss').click();
      } else if (dart.seg === '25') {
        await this.page.getByTestId('dart-25').click();
      } else if (dart.seg === 'bull') {
        await this.page.getByTestId('dart-bull').click();
      } else {
        await this.page.getByTestId(`dart-seg-${dart.seg}`).click();
      }
    }
    await this.page.getByTestId('darts-submit-btn').click();
  }

  async setChallenge(direction: 'higher' | 'lower') {
    await this.page.getByTestId(`challenge-${direction}-btn`).click();
  }

  playerCard(name: string) {
    return this.page.locator(`[data-testid="player-card"][data-player-name="${name}"]`);
  }

  async expectPlayerScore(name: string, expected: number) {
    await expect(this.playerCard(name).getByTestId('player-score')).toHaveText(String(expected));
  }

  async expectPlayerLives(name: string, expected: number) {
    await expect(this.playerCard(name).getByTestId('player-lives')).toHaveText(String(expected));
  }

  async expectActivePlayer(name: string) {
    await expect(this.playerCard(name)).toHaveAttribute('data-active', 'true');
  }

  async openPlayerHistory(name: string) {
    await this.playerCard(name).getByRole('button', { name: `View ${name}'s history` }).click();
    await expect(this.page.getByTestId('history-modal')).toBeVisible();
  }

  async openAllHistory() {
    await this.page.getByRole('button', { name: 'History', exact: true }).click();
    await expect(this.page.getByTestId('history-modal')).toBeVisible();
  }
}

export function createTestHelper(page: Page): TestHelper {
  return new TestHelper(page);
}
