// Exchange rates from open.er-api.com with in-memory cache (6h) and stale fallback.
const TTL_MS = 6 * 60 * 60 * 1000;
const cache = new Map(); // base -> { rates, updatedAt (ms), fetchedAt (ms) }

// "JON" (Palestinian Junaieh) is not an ISO 4217 code. We treat it as the Israeli Shekel (ILS)
// for rate purposes: 1 JON = 1 ILS rate.
const ALIASES = { JON: 'ILS' };
const real = (c) => ALIASES[c] || c;

const fetchBase = async (base) => {
  const res = await fetch(`https://open.er-api.com/v6/latest/${encodeURIComponent(base)}`, {
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error(`Rates API responded ${res.status}`);
  const data = await res.json();
  if (data.result !== 'success' || !data.rates) throw new Error('Rates API returned no rates');
  return {
    rates: data.rates,
    updatedAt: data.time_last_update_unix ? data.time_last_update_unix * 1000 : Date.now(),
    fetchedAt: Date.now(),
  };
};

/** @returns {Promise<{base:string, rates:Object, updatedAt:Date}>} */
const getRates = async (base) => {
  const b = real(String(base || 'USD').toUpperCase());
  const hit = cache.get(b);
  if (hit && Date.now() - hit.fetchedAt < TTL_MS) {
    return { base: b, rates: hit.rates, updatedAt: new Date(hit.updatedAt) };
  }
  try {
    const fresh = await fetchBase(b);
    cache.set(b, fresh);
    return { base: b, rates: fresh.rates, updatedAt: new Date(fresh.updatedAt) };
  } catch (err) {
    if (hit) return { base: b, rates: hit.rates, updatedAt: new Date(hit.updatedAt), stale: true };
    const e = new Error('Exchange rates are currently unavailable. Please try again later.');
    e.status = 502;
    throw e;
  }
};

const getRate = async (from, to) => {
  const f = real(String(from).toUpperCase());
  const t = real(String(to).toUpperCase());
  if (f === t) return 1;
  const { rates } = await getRates(f);
  const rate = rates[t];
  if (typeof rate !== 'number') {
    const e = new Error(`No exchange rate available for ${from} -> ${to}.`);
    e.status = 502;
    throw e;
  }
  return rate;
};

const convert = async (from, to, amount) => {
  const rate = await getRate(from, to);
  return Math.round(Number(amount) * rate * 100) / 100;
};

const _clearCache = () => cache.clear();

module.exports = { getRates, getRate, convert, _clearCache };
