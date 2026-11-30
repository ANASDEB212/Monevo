import { describe, it, expect, beforeEach } from 'vitest';
import { CURRENCIES, getCurrency } from '../utils/currencies';
import { formatCurrency, setActiveCurrency, formatCurrencyShort, getExpenseCategories, setCustomCategories, getCategoryColor } from '../utils/helpers';

describe('currencies', () => {
  it('has all 22 Arab-world currencies plus the 6 originals', () => {
    expect(CURRENCIES).toHaveLength(28);
    for (const code of ['MAD', 'DZD', 'TND', 'EGP', 'SAR', 'AED', 'QAR', 'KWD', 'BHD', 'OMR', 'JOD', 'LBP', 'IQD', 'LYD', 'SDG', 'MRU', 'SOS', 'DJF', 'KMF', 'YER', 'JON', 'SYP']) {
      expect(getCurrency(code).code).toBe(code);
    }
  });

  it('falls back to USD for unknown codes', () => {
    expect(getCurrency('XXX').code).toBe('USD');
  });

  it('has unique codes', () => {
    expect(new Set(CURRENCIES.map((c) => c[0])).size).toBe(CURRENCIES.length);
  });
});

describe('formatCurrency', () => {
  beforeEach(() => setActiveCurrency('USD'));

  it('puts latin symbols before the number', () => {
    expect(formatCurrency(1234.5)).toBe('$1,234.50');
  });

  it('puts Arabic symbols after the number', () => {
    setActiveCurrency('MAD');
    expect(formatCurrency(100)).toBe('100.00 د.م.');
  });

  it('uses 3 decimals for dinars/rials and 0 for IQD/DJF', () => {
    setActiveCurrency('KWD');
    expect(formatCurrency(1.5)).toBe('1.500 د.ك');
    setActiveCurrency('IQD');
    expect(formatCurrency(1500)).toBe('1,500 د.ع');
  });

  it('handles negatives and empty values', () => {
    expect(formatCurrency(-5)).toBe('-$5.00');
    expect(formatCurrency(undefined)).toBe('$0.00');
  });

  it('short format', () => {
    setActiveCurrency('SAR');
    expect(formatCurrencyShort(2500)).toBe('2.5k ر.س');
  });
});

describe('custom categories', () => {
  it('are merged into the category lists and colors', () => {
    setCustomCategories([{ name: 'Pets', type: 'expense', color: '#123456' }]);
    expect(getExpenseCategories()).toContain('Pets');
    expect(getCategoryColor('Pets')).toBe('#123456');
    setCustomCategories([]);
    expect(getExpenseCategories()).not.toContain('Pets');
  });
});
