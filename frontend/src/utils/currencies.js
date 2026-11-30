// Supported currencies: [code, symbol, English name, decimals]
export const CURRENCIES = [
  ['USD', '$', 'US Dollar', 2],
  ['EUR', '€', 'Euro', 2],
  ['GBP', '£', 'British Pound', 2],
  ['INR', '₹', 'Indian Rupee', 2],
  ['JPY', '¥', 'Japanese Yen', 0],
  ['CAD', '$', 'Canadian Dollar', 2],
  // Arab world
  ['MAD', 'د.م.', 'Moroccan Dirham', 2],
  ['DZD', 'د.ج', 'Algerian Dinar', 2],
  ['TND', 'د.ت', 'Tunisian Dinar', 3],
  ['EGP', 'E£', 'Egyptian Pound', 2],
  ['SAR', 'ر.س', 'Saudi Riyal', 2],
  ['AED', 'د.إ', 'UAE Dirham', 2],
  ['QAR', 'ر.ق', 'Qatari Riyal', 2],
  ['KWD', 'د.ك', 'Kuwaiti Dinar', 3],
  ['BHD', 'د.ب', 'Bahraini Dinar', 3],
  ['OMR', 'ر.ع.', 'Omani Rial', 3],
  ['JOD', 'د.أ', 'Jordanian Dinar', 3],
  ['LBP', 'ل.ل', 'Lebanese Pound', 2],
  ['IQD', 'د.ع', 'Iraqi Dinar', 0],
  ['LYD', 'د.ل', 'Libyan Dinar', 3],
  ['SDG', 'ج.س', 'Sudanese Pound', 2],
  ['MRU', 'أ.م', 'Mauritanian Ouguiya', 2],
  ['SOS', 'Sh.So.', 'Somali Shilling', 2],
  ['DJF', 'Fdj', 'Djiboutian Franc', 0],
  ['KMF', 'CF', 'Comorian Franc', 0],
  ['YER', 'ر.ي', 'Yemeni Rial', 2],
  ['JON', 'ج.ف', 'Palestinian Junaieh', 2],
  ['SYP', 'ل.س', 'Syrian Pound', 2],
];

const BY_CODE = Object.fromEntries(
  CURRENCIES.map(([code, symbol, name, decimals]) => [code, { code, symbol, name, decimals }])
);

export const getCurrency = (code) => BY_CODE[code] || BY_CODE.USD;
