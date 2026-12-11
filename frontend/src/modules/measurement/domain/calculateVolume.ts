import Decimal from 'decimal.js';

export interface DimensionInput {
  timesing: string;
  length: string;
  width: string;
  height: string;
  isDeduction: boolean;
}

/**
 * Pure domain calculation for measurement quantities/volumes.
 * Uses Decimal to avoid floating-point drift and negates deductions.
 */
export function calculateMeasurementQuantity(input: DimensionInput): Decimal {
  const timesing = new Decimal(input.timesing.trim() || '0');
  const length = new Decimal(input.length.trim() || '1');
  const width = new Decimal(input.width.trim() || '1');
  const height = new Decimal(input.height.trim() || '1');

  const rawTotal = timesing.mul(length).mul(width).mul(height);
  return input.isDeduction ? rawTotal.neg() : rawTotal;
}