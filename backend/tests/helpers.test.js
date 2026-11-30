const { CURRENCIES, isValidCurrency, isValidLanguage } = require('../utils/constants');
const { sanitizeTags, sanitizeNotes, validateReceipt, isValidAmount, MAX_RECEIPT_BYTES } = require('../utils/sanitize');
const { createToken, hashToken } = require('../utils/tokens');

describe('currency whitelist', () => {
  test('has the 28 supported codes', () => {
    expect(CURRENCIES).toHaveLength(28);
    ['MAD', 'DZD', 'TND', 'JON', 'SYP', 'USD'].forEach((c) => expect(isValidCurrency(c)).toBe(true));
  });
  test('rejects unknown / bad input', () => {
    ['XXX', 'usd', '', null, undefined, 5].forEach((c) => expect(isValidCurrency(c)).toBe(false));
  });
  test('languages', () => {
    expect(isValidLanguage('ar')).toBe(true);
    expect(isValidLanguage('es')).toBe(false);
  });
});

describe('sanitizeTags', () => {
  test('trims, lowercases, dedupes, drops empties', () => {
    expect(sanitizeTags([' Food ', 'FOOD', '', 'Trip'])).toEqual(['food', 'trip']);
  });
  test('accepts comma string', () => {
    expect(sanitizeTags('a, b ,c')).toEqual(['a', 'b', 'c']);
  });
  test('max 10 tags, 30 chars each', () => {
    const many = Array.from({ length: 20 }, (_, i) => 't' + i);
    expect(sanitizeTags(many)).toHaveLength(10);
    expect(sanitizeTags(['x'.repeat(50)])[0]).toHaveLength(30);
  });
  test('ignores non strings / undefined', () => {
    expect(sanitizeTags([1, null, 'ok'])).toEqual(['ok']);
    expect(sanitizeTags(undefined)).toEqual([]);
  });
});

describe('notes / amount', () => {
  test('notes capped at 500', () => expect(sanitizeNotes('a'.repeat(600))).toHaveLength(500));
  test('amount validation', () => {
    expect(isValidAmount('12.5')).toBe(true);
    [0, -1, 'abc', NaN, Infinity, undefined].forEach((a) => expect(isValidAmount(a)).toBe(false));
  });
});

describe('validateReceipt', () => {
  test('accepts image data URL', () => {
    expect(validateReceipt('data:image/png;base64,AAAA').ok).toBe(true);
  });
  test('rejects non-image / non-string', () => {
    expect(validateReceipt('data:text/html;base64,AAAA').ok).toBe(false);
    expect(validateReceipt('http://x/y.png').ok).toBe(false);
    expect(validateReceipt(null).ok).toBe(false);
  });
  test('rejects oversized', () => {
    const big = 'data:image/png;base64,' + 'A'.repeat(MAX_RECEIPT_BYTES);
    expect(validateReceipt(big).ok).toBe(false);
  });
});

describe('tokens', () => {
  test('hash is deterministic and differs from token', () => {
    const { token, hash } = createToken();
    expect(hash).toBe(hashToken(token));
    expect(hash).not.toBe(token);
    expect(hash).toHaveLength(64);
  });
});
