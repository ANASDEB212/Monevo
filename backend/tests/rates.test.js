const rates = require('../utils/rates');

const okResponse = (base, r) => ({
  ok: true,
  json: async () => ({ result: 'success', base_code: base, rates: r, time_last_update_unix: 1700000000 }),
});

beforeEach(() => {
  rates._clearCache();
  global.fetch = jest.fn();
});

test('getRate / convert use fetched rates and round to 2 decimals', async () => {
  global.fetch.mockResolvedValue(okResponse('USD', { USD: 1, MAD: 10.123 }));
  expect(await rates.getRate('USD', 'MAD')).toBe(10.123);
  expect(await rates.convert('USD', 'MAD', 3)).toBe(30.37);
});

test('same currency is 1 and needs no network', async () => {
  expect(await rates.getRate('MAD', 'MAD')).toBe(1);
  expect(global.fetch).not.toHaveBeenCalled();
});

test('caches per base', async () => {
  global.fetch.mockResolvedValue(okResponse('USD', { USD: 1, EUR: 0.9 }));
  await rates.getRates('USD');
  await rates.getRates('USD');
  expect(global.fetch).toHaveBeenCalledTimes(1);
});

test('JON is aliased to ILS', async () => {
  global.fetch.mockResolvedValue(okResponse('ILS', { ILS: 1, USD: 0.27 }));
  expect(await rates.getRate('JON', 'USD')).toBe(0.27);
  expect(global.fetch.mock.calls[0][0]).toContain('/latest/ILS');
});

test('throws 502 when unavailable and nothing cached', async () => {
  global.fetch.mockRejectedValue(new Error('network'));
  await expect(rates.getRates('USD')).rejects.toMatchObject({ status: 502 });
});

test('falls back to stale cache when refresh fails', async () => {
  global.fetch.mockResolvedValueOnce(okResponse('USD', { USD: 1, EUR: 0.9 }));
  await rates.getRates('USD');
  const now = Date.now();
  const spy = jest.spyOn(Date, 'now').mockReturnValue(now + 7 * 3600 * 1000);
  global.fetch.mockRejectedValue(new Error('down'));
  const r = await rates.getRates('USD');
  expect(r.stale).toBe(true);
  expect(r.rates.EUR).toBe(0.9);
  spy.mockRestore();
});

test('missing target rate -> 502', async () => {
  global.fetch.mockResolvedValue(okResponse('USD', { USD: 1 }));
  await expect(rates.getRate('USD', 'MAD')).rejects.toMatchObject({ status: 502 });
});
