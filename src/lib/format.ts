import { CountryCode, CurrencyCode } from '../types';

export function getCurrencyForCountry(country: CountryCode): CurrencyCode {
  return country === CountryCode.UK ? CurrencyCode.GBP : CurrencyCode.USD;
}

export function formatMoney(amount: number, currency: CurrencyCode): string {
  const locale = currency === CurrencyCode.GBP ? 'en-GB' : 'en-US';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatShortDate(isoString: string, country: CountryCode): string {
  const locale = country === CountryCode.UK ? 'en-GB' : 'en-US';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function getFreeShippingThreshold(currency: CurrencyCode): number {
  return currency === CurrencyCode.GBP ? 80 : 100;
}

export function getShippingRates(currency: CurrencyCode) {
  if (currency === CurrencyCode.GBP) {
    return { standard: 6.95, express: 14.95, freeThreshold: 80 };
  }
  return { standard: 9.95, express: 19.95, freeThreshold: 100 };
}
