const MAX_TAGS = 10;
const MAX_TAG_LEN = 30;
const MAX_NOTES = 500;
const MAX_RECEIPT_BYTES = 1.5 * 1024 * 1024;

/** trim, lowercase, dedupe, drop empties, cap count/length. Accepts array or comma string. */
const sanitizeTags = (tags) => {
  if (tags === undefined || tags === null) return [];
  const arr = Array.isArray(tags) ? tags : String(tags).split(',');
  const out = [];
  for (const t of arr) {
    if (typeof t !== 'string') continue;
    const clean = t.trim().toLowerCase().slice(0, MAX_TAG_LEN);
    if (clean && !out.includes(clean)) out.push(clean);
    if (out.length >= MAX_TAGS) break;
  }
  return out;
};

const sanitizeNotes = (notes) => String(notes ?? '').trim().slice(0, MAX_NOTES);

/**
 * Validate a receipt data URL.
 * @returns {{ok:boolean, value?:string, error?:string}}
 */
const validateReceipt = (receipt) => {
  if (typeof receipt !== 'string' || !/^data:image\/[a-z0-9.+-]+;base64,/i.test(receipt)) {
    return { ok: false, error: 'Receipt must be an image data URL.' };
  }
  if (receipt.length > MAX_RECEIPT_BYTES) {
    return { ok: false, error: 'Receipt image is too large (max ~1.5MB).' };
  }
  return { ok: true, value: receipt };
};

const isValidAmount = (a) => {
  const n = typeof a === 'string' ? parseFloat(a) : a;
  return typeof n === 'number' && isFinite(n) && n > 0;
};

module.exports = { sanitizeTags, sanitizeNotes, validateReceipt, isValidAmount, MAX_TAGS, MAX_TAG_LEN, MAX_NOTES, MAX_RECEIPT_BYTES };
