import { CHECKOUT_BOGEY_NUMBERS, getCheckoutSuggestion } from '../checkout';

const parseDartValue = (dart: string): number => {
  if (dart === 'Bull') return 50;
  if (dart === '25') return 25;
  if (dart.startsWith('T')) return parseInt(dart.slice(1), 10) * 3;
  if (dart.startsWith('D')) return parseInt(dart.slice(1), 10) * 2;
  return parseInt(dart, 10);
};

const isDoubleFinish = (dart: string): boolean => {
  return dart === 'Bull' || /^D([1-9]|1[0-9]|20)$/.test(dart);
};

describe('getCheckoutSuggestion', () => {
  it('returns null for out-of-range and non-integer scores', () => {
    expect(getCheckoutSuggestion(171)).toBeNull();
    expect(getCheckoutSuggestion(501)).toBeNull();
    expect(getCheckoutSuggestion(1)).toBeNull();
    expect(getCheckoutSuggestion(0)).toBeNull();
    expect(getCheckoutSuggestion(-5)).toBeNull();
    expect(getCheckoutSuggestion(40.5)).toBeNull();
  });

  it('returns null for all bogey numbers', () => {
    for (const bogey of CHECKOUT_BOGEY_NUMBERS) {
      expect(getCheckoutSuggestion(bogey)).toBeNull();
    }
  });

  it('returns expected classic checkouts', () => {
    expect(getCheckoutSuggestion(170)).toEqual(['T20', 'T20', 'Bull']);
    expect(getCheckoutSuggestion(167)).toEqual(['T20', 'T19', 'Bull']);
    expect(getCheckoutSuggestion(164)).toEqual(['T20', 'T18', 'Bull']);
    expect(getCheckoutSuggestion(161)).toEqual(['T20', 'T17', 'Bull']);
    expect(getCheckoutSuggestion(160)).toEqual(['T20', 'T20', 'D20']);
    expect(getCheckoutSuggestion(121)).toEqual(['T20', 'T11', 'D14']);
    expect(getCheckoutSuggestion(100)).toEqual(['T20', 'D20']);
    expect(getCheckoutSuggestion(50)).toEqual(['Bull']);
    expect(getCheckoutSuggestion(40)).toEqual(['D20']);
    expect(getCheckoutSuggestion(32)).toEqual(['D16']);
    expect(getCheckoutSuggestion(2)).toEqual(['D1']);
  });

  it('mathematically validates every checkout from 2 to 170 sums exactly and ends on a double or Bull', () => {
    const bogeySet = new Set<number>(CHECKOUT_BOGEY_NUMBERS);

    for (let score = 2; score <= 170; score++) {
      const route = getCheckoutSuggestion(score);
      if (bogeySet.has(score)) {
        expect(route).toBeNull();
        continue;
      }

      expect(route, `expected checkout route for ${score}`).not.toBeNull();
      expect(route!.length).toBeGreaterThanOrEqual(1);
      expect(route!.length).toBeLessThanOrEqual(3);

      const sum = route!.reduce((acc, dart) => acc + parseDartValue(dart), 0);
      expect(sum, `route ${route!.join(' ')} should sum to ${score}`).toBe(score);

      const lastDart = route![route!.length - 1];
      expect(isDoubleFinish(lastDart), `route ${route!.join(' ')} should end on a double or Bull`).toBe(true);
    }
  });
});
