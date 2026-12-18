import Decimal from 'decimal.js';
import type { MeasurementRecord, MeasurementSource } from '@platform/db';
import { QUANTITY_DECIMALS } from '@shared/lib';

export const MEASUREMENT_SOURCES: ReadonlyArray<{ value: MeasurementSource; label: string }> = [
  { value: 'manual', label: 'Manual' },
  { value: 'takeoff', label: 'Takeoff' },
  { value: 'voice', label: 'Voice' },
  { value: 'ai', label: 'AI' },
];

export interface CreateMeasurementInput {
  projectId: string;
  boqItemId: string;
  description?: string | null;
  location?: string | null;
  measuredAt: string; // 'YYYY-MM-DD'
  timesing?: string | number;
  length?: string | number | null;
  width?: string | number | null;
  height?: string | number | null;
  isDeduction?: boolean;
  source?: MeasurementSource;
  sourceRef?: string | null;
  supersedesId?: string | null;
  valuationId?: string | null;
  createdBy: string;
}

export interface NormalizedMeasurementInput {
  projectId: string;
  boqItemId: string;
  description: string | null;
  location: string | null;
  measuredAt: string;
  timesing: string;
  length: string | null;
  width: string | null;
  height: string | null;
  isDeduction: boolean;
  source: MeasurementSource;
  sourceRef: string | null;
  supersedesId: string | null;
  valuationId: string | null;
  createdBy: string;
}

function parseOptionalDimension(
  value: string | number | null | undefined,
  label: string
): string | null {
  if (value === null || value === undefined) return null;
  const trimmed = String(value).trim();
  if (!trimmed) return null;

  const d = new Decimal(trimmed);
  if (!d.isFinite() || d.lt(0)) {
    throw new Error(`${label} must be a valid non-negative number`);
  }
  return d.toFixed(QUANTITY_DECIMALS);
}

export function normalizeMeasurementInput(
  input: CreateMeasurementInput
): NormalizedMeasurementInput {
  const projectId = input.projectId.trim();
  if (!projectId) throw new Error('Project ID is required');

  const boqItemId = input.boqItemId.trim();
  if (!boqItemId) throw new Error('Please select a BOQ item');

  const measuredAt = input.measuredAt.trim();
  if (!measuredAt) throw new Error('Measured date is required');

  const rawTimesing =
    input.timesing === undefined || String(input.timesing).trim() === ''
      ? '1'
      : String(input.timesing).trim();
  const timesingDecimal = new Decimal(rawTimesing);
  if (!timesingDecimal.isFinite() || timesingDecimal.lte(0)) {
    throw new Error('Timesing must be greater than 0');
  }

  return {
    projectId,
    boqItemId,
    description: input.description?.trim() || null,
    location: input.location?.trim() || null,
    measuredAt,
    timesing: timesingDecimal.toFixed(QUANTITY_DECIMALS),
    length: parseOptionalDimension(input.length, 'Length'),
    width: parseOptionalDimension(input.width, 'Width'),
    height: parseOptionalDimension(input.height, 'Height'),
    isDeduction: Boolean(input.isDeduction),
    source: input.source ?? 'manual',
    sourceRef: input.sourceRef?.trim() || null,
    supersedesId: input.supersedesId?.trim() || null,
    valuationId: input.valuationId?.trim() || null,
    createdBy: input.createdBy.trim() || 'local-user',
  };
}

/**
 * Computes the signed quantity for a single dimension sheet row.
 * Null axes are treated as not applicable (ignored, not zero).
 */
export function calculateMeasurementQuantity(
  row: Pick<MeasurementRecord, 'timesing' | 'length' | 'width' | 'height' | 'isDeduction'>
): string {
  let result = new Decimal(row.timesing);
  if (row.length !== null) result = result.times(new Decimal(row.length));
  if (row.width !== null) result = result.times(new Decimal(row.width));
  if (row.height !== null) result = result.times(new Decimal(row.height));
  if (row.isDeduction) result = result.neg();
  return result.toFixed(QUANTITY_DECIMALS);
}

/**
 * Sums active measurements for a BOQ item, respecting deductions.
 */
export function sumMeasurementsQuantity(
  rows: ReadonlyArray<
    Pick<MeasurementRecord, 'timesing' | 'length' | 'width' | 'height' | 'isDeduction'>
  >
): string {
  return rows
    .reduce(
      (acc, row) => acc.plus(new Decimal(calculateMeasurementQuantity(row))),
      new Decimal(0)
    )
    .toFixed(QUANTITY_DECIMALS);
}