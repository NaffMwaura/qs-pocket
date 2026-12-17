import Decimal from 'decimal.js';

const CENTS_PER_UNIT = new Decimal(100);

/**
 * Converts a major currency amount (e.g. KES "1450.50" or 1450.5) into integer cents.
 * Rounds to nearest integer cent using standard half-up rounding.
 */
export function majorToCents(amount: string | number | Decimal): number {
  const raw = amount instanceof Decimal ? amount : new Decimal(String(amount).trim() || '0');
  if (!raw.isFinite()) {
    throw new Error('Invalid currency amount: must be finite');
  }

  return raw.mul(CENTS_PER_UNIT).toDecimalPlaces(0, Decimal.ROUND_HALF_UP).toNumber();
}

/**
 * Converts integer cents (e.g. 145050) into a Decimal major unit amount (e.g. Decimal("1450.50")).
 */
export function centsToMajor(cents: number | string | Decimal): Decimal {
  const raw = cents instanceof Decimal ? cents : new Decimal(String(cents).trim() || '0');
  if (!raw.isFinite()) {
    throw new Error('Invalid cents value: must be finite');
  }

  return raw.div(CENTS_PER_UNIT);
}

/**
 * Formats integer cents as a human-readable currency string (defaults to "KES 1,450.50").
 */
export function formatCents(
  cents: number | string | Decimal,
  currency = 'KES',
  options?: { showCurrency?: boolean }
): string {
  const major = centsToMajor(cents);
  const isNegative = major.isNegative();
  const absMajor = major.abs();

  const fixed = absMajor.toFixed(2);
  const [intPart, fracPart] = fixed.split('.');
  const groupedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const formattedNumber = `${groupedInt}.${fracPart}`;
  const signPrefix = isNegative ? '-' : '';

  if (options?.showCurrency === false) {
    return `${signPrefix}${formattedNumber}`;
  }

  return `${signPrefix}${currency} ${formattedNumber}`;
}

/**
 * Computes line total in integer cents from a quantity and unit rate in cents.
 * Uses Decimal arithmetic and rounds to the nearest integer cent.
 */
export function calculateLineTotalCents(
  quantity: string | number | Decimal,
  rateCents: number | string | Decimal
): number {
  const qty = quantity instanceof Decimal ? quantity : new Decimal(String(quantity).trim() || '0');
  const rate =
    rateCents instanceof Decimal ? rateCents : new Decimal(String(rateCents).trim() || '0');

  if (!qty.isFinite() || !rate.isFinite()) {
    throw new Error('Invalid quantity or rate for line total calculation');
  }

  return qty.mul(rate).toDecimalPlaces(0, Decimal.ROUND_HALF_UP).toNumber();
}
export const QUANTITY_DECIMALS = 4;