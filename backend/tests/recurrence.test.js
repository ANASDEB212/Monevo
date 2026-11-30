const { advanceDate, dueOccurrences, MAX_CATCH_UP } = require('../utils/recurrence');

const d = (s) => new Date(s + 'T00:00:00Z');
const iso = (x) => x.toISOString().slice(0, 10);

describe('advanceDate', () => {
  test('weekly adds 7 days', () => {
    expect(iso(advanceDate(d('2024-01-29'), 'weekly'))).toBe('2024-02-05');
  });
  test('monthly clamps Jan 31 -> Feb 28 (non leap)', () => {
    expect(iso(advanceDate(d('2023-01-31'), 'monthly'))).toBe('2023-02-28');
  });
  test('monthly clamps Jan 31 -> Feb 29 (leap year)', () => {
    expect(iso(advanceDate(d('2024-01-31'), 'monthly'))).toBe('2024-02-29');
  });
  test('monthly keeps anchor day after clamp', () => {
    expect(iso(advanceDate(d('2023-02-28'), 'monthly', 31))).toBe('2023-03-31');
  });
  test('monthly rolls over the year', () => {
    expect(iso(advanceDate(d('2023-12-15'), 'monthly'))).toBe('2024-01-15');
  });
  test('yearly handles Feb 29 -> Feb 28', () => {
    expect(iso(advanceDate(d('2024-02-29'), 'yearly'))).toBe('2025-02-28');
  });
  test('yearly simple', () => {
    expect(iso(advanceDate(d('2024-06-10'), 'yearly'))).toBe('2025-06-10');
  });
  test('rejects bad input', () => {
    expect(() => advanceDate('nope', 'monthly')).toThrow();
    expect(() => advanceDate(d('2024-01-01'), 'daily')).toThrow();
  });
});

describe('dueOccurrences', () => {
  test('catches up missed monthly occurrences with anchor day', () => {
    const r = dueOccurrences({
      nextDate: d('2023-01-31'), startDate: d('2023-01-31'), frequency: 'monthly', now: d('2023-04-01'),
    });
    expect(r.occurrences.map(iso)).toEqual(['2023-01-31', '2023-02-28', '2023-03-31']);
    expect(iso(r.nextDate)).toBe('2023-04-30');
  });
  test('nothing due in the future', () => {
    const r = dueOccurrences({ nextDate: d('2030-01-01'), frequency: 'weekly', now: d('2024-01-01') });
    expect(r.occurrences).toHaveLength(0);
  });
  test('respects endDate', () => {
    const r = dueOccurrences({
      nextDate: d('2024-01-01'), frequency: 'weekly', endDate: d('2024-01-15'), now: d('2024-03-01'),
    });
    expect(r.occurrences.map(iso)).toEqual(['2024-01-01', '2024-01-08', '2024-01-15']);
  });
  test('caps catch-up', () => {
    const r = dueOccurrences({ nextDate: d('2000-01-01'), frequency: 'weekly', now: d('2024-01-01') });
    expect(r.occurrences).toHaveLength(MAX_CATCH_UP);
  });
});
