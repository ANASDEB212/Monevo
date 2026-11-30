const CURRENCIES = [
  'USD', 'EUR', 'GBP', 'INR', 'JPY', 'CAD', 'MAD', 'DZD', 'TND', 'EGP', 'SAR', 'AED', 'QAR', 'KWD',
  'BHD', 'OMR', 'JOD', 'LBP', 'IQD', 'LYD', 'SDG', 'MRU', 'SOS', 'DJF', 'KMF', 'YER', 'JON', 'SYP',
];
const LANGUAGES = ['en', 'fr', 'ar'];

const isValidCurrency = (c) => typeof c === 'string' && CURRENCIES.includes(c);
const isValidLanguage = (l) => typeof l === 'string' && LANGUAGES.includes(l);

module.exports = { CURRENCIES, LANGUAGES, isValidCurrency, isValidLanguage };
