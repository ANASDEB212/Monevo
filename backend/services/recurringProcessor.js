const Recurring = require('../models/Recurring');
const Transaction = require('../models/Transaction');
const { dueOccurrences } = require('../utils/recurrence');

// Generate transactions for all due recurring rules (optionally for one user).
// Idempotent: nextDate is advanced atomically on the *old* nextDate, so only one
// concurrent runner wins and creates the transactions.
const processRecurring = async (userId = null) => {
  const now = new Date();
  const filter = { active: true, nextDate: { $lte: now } };
  if (userId) filter.userId = userId;

  const rules = await Recurring.find(filter);
  let created = 0;

  for (const rule of rules) {
    const { occurrences, nextDate } = dueOccurrences({
      nextDate: rule.nextDate,
      frequency: rule.frequency,
      startDate: rule.startDate,
      endDate: rule.endDate,
      now,
    });
    if (!occurrences.length) {
      // only possible when past endDate: deactivate
      if (rule.endDate && rule.nextDate > rule.endDate) {
        await Recurring.updateOne({ _id: rule._id, nextDate: rule.nextDate }, { active: false });
      }
      continue;
    }

    const stillActive = !(rule.endDate && nextDate > rule.endDate);
    const won = await Recurring.findOneAndUpdate(
      { _id: rule._id, nextDate: rule.nextDate, active: true },
      { nextDate, active: stillActive },
      { new: true }
    );
    if (!won) continue; // another runner took it

    await Transaction.insertMany(
      occurrences.map((date) => ({
        userId: rule.userId,
        type: rule.type,
        amount: rule.amount,
        category: rule.category,
        description: rule.description,
        tags: rule.tags,
        account: rule.account || null,
        recurringId: rule._id,
        date,
      }))
    );
    created += occurrences.length;
  }
  return created;
};

const startRecurringScheduler = () => {
  const run = () => processRecurring().catch((e) => console.error('Recurring processor error:', e.message));
  run();
  const timer = setInterval(run, 60 * 60 * 1000);
  timer.unref();
  return timer;
};

module.exports = { processRecurring, startRecurringScheduler };
