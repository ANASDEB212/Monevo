// Pure date helpers for recurring transactions (UTC based, so results are timezone independent)

const daysInMonthUTC = (year, month) => new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

/**
 * Advance a date by one period.
 * Monthly/yearly keep the *anchor* day when possible (Jan 31 -> Feb 28 -> Mar 31 if anchorDay=31).
 * @param {Date|string} date current occurrence
 * @param {'weekly'|'monthly'|'yearly'} frequency
 * @param {number} [anchorDay] original day of month (defaults to date's day)
 */
const advanceDate = (date, frequency, anchorDay) => {
  const d = new Date(date);
  if (isNaN(d)) throw new Error('Invalid date');
  const day = anchorDay || d.getUTCDate();
  const h = d.getUTCHours(), mi = d.getUTCMinutes(), s = d.getUTCSeconds(), ms = d.getUTCMilliseconds();

  if (frequency === 'weekly') {
    return new Date(d.getTime() + 7 * 24 * 60 * 60 * 1000);
  }
  let year = d.getUTCFullYear();
  let month = d.getUTCMonth();
  if (frequency === 'monthly') month += 1;
  else if (frequency === 'yearly') year += 1;
  else throw new Error(`Unknown frequency: ${frequency}`);

  year += Math.floor(month / 12);
  month = ((month % 12) + 12) % 12;
  const clamped = Math.min(day, daysInMonthUTC(year, month));
  return new Date(Date.UTC(year, month, clamped, h, mi, s, ms));
};

const MAX_CATCH_UP = 120;

/**
 * List all occurrences from `nextDate` up to `now` (inclusive), capped.
 * Returns { occurrences: Date[], nextDate: Date }.
 */
const dueOccurrences = ({ nextDate, frequency, startDate, endDate, now = new Date() }) => {
  const anchor = new Date(startDate || nextDate).getUTCDate();
  const occurrences = [];
  let cursor = new Date(nextDate);
  while (cursor <= now && occurrences.length < MAX_CATCH_UP) {
    if (endDate && cursor > new Date(endDate)) break;
    occurrences.push(cursor);
    cursor = advanceDate(cursor, frequency, anchor);
  }
  return { occurrences, nextDate: cursor };
};

module.exports = { advanceDate, dueOccurrences, MAX_CATCH_UP };
