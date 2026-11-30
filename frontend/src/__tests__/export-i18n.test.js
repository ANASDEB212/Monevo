import { describe, it, expect } from 'vitest';
import { toCSV } from '../utils/export';
import { translations, translate } from '../i18n/translations';

describe('toCSV', () => {
  it('escapes quotes/commas and neutralises formula injection', () => {
    const csv = toCSV([
      { date: '2026-01-05T00:00:00Z', type: 'expense', category: 'Food', description: 'a,"b"', amount: 10, tags: ['x', 'y'], notes: '=cmd()' },
    ]);
    const [, row] = csv.split('\r\n');
    expect(row).toContain('"a,""b"""');
    expect(row).toContain("'=cmd()");
    expect(row.startsWith('2026-01-05,expense,Food')).toBe(true);
    expect(row).toContain(',-10,');
    expect(row).toContain('x y');
  });
});

describe('i18n', () => {
  it('fr and ar define every key that en defines', () => {
    const keys = Object.keys(translations.en);
    for (const lang of ['fr', 'ar']) {
      const missing = keys.filter((k) => !(k in translations[lang]));
      expect(missing, `${lang} missing`).toEqual([]);
    }
  });

  it('interpolates variables and falls back to the key', () => {
    expect(translate('en', 'tx.total', { n: 3 })).toBe('3 total transactions');
    expect(translate('ar', 'does.not.exist')).toBe('does.not.exist');
  });
});
