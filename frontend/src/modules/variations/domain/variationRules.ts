import Decimal from 'decimal.js';
import { QUANTITY_DECIMALS } from '@shared/lib';

export type VariationType = 'addition' | 'omission' | 'rate_change';
export type VariationStatus = 'draft' | 'submitted' | 'approved' | 'rejected';

export interface VariationRecord {
  id: string;
  projectId: string;
  boqItemId: string | null;
  referenceCode: string;
  title: string;
  reason: string | null;
  variationType: VariationType;
  status: VariationStatus;
  unit: string;
  quantityDelta: string; // signed-ready string formatted to QUANTITY_DECIMALS
  rateCents: number; // integer cents per unit
  amountCents: number; // signed integer cents (omissions are negative)
  instructionDate: string; // 'YYYY-MM-DD'
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
  serverUpdatedAt: string | null;
  version: number;
  deletedAt: string | null;
  syncStatus: 'pending' | 'synced' | 'conflict' | 'error';
}

export interface CreateVariationInput {
  projectId: string;
  boqItemId?: string | null;
  referenceCode: string;
  title: string;
  reason?: string | null;
  variationType: VariationType;
  unit: string;
  quantityDelta: string | number;
  rateKes: string | number;
  instructionDate: string;
  createdBy: string;
}

export interface NormalizedVariationInput {
  projectId: string;
  boqItemId: string | null;
  referenceCode: string;
  title: string;
  reason: string | null;
  variationType: VariationType;
  unit: string;
  quantityDelta: string;
  rateCents: number;
  amountCents: number;
  instructionDate: string;
  createdBy: string;
}

export function calculateVariationAmountCents(
  variationType: VariationType,
  quantityDelta: string,
  rateCents: number
): number {
  const qty = new Decimal(quantityDelta);
  const rawCents = qty.times(rateCents).toDecimalPlaces(0, Decimal.ROUND_HALF_UP);

  if (variationType === 'omission') {
    return rawCents.abs().neg().toNumber();
  }
  return rawCents.toNumber();
}

export function normalizeVariationInput(
  input: CreateVariationInput
): NormalizedVariationInput {
  const projectId = input.projectId.trim();
  if (!projectId) throw new Error('Project ID is required');

  const referenceCode = input.referenceCode.trim();
  if (!referenceCode) throw new Error('Variation reference code is required');

  const title = input.title.trim();
  if (!title) throw new Error('Variation title is required');

  const unit = input.unit.trim() || 'item';

  const instructionDate = input.instructionDate.trim();
  if (!instructionDate) throw new Error('Instruction date is required');

  const qtyDecimal = new Decimal(String(input.quantityDelta).trim());
  if (!qtyDecimal.isFinite() || qtyDecimal.eq(0)) {
    throw new Error('Quantity delta must be a non-zero number');
  }

  const rateKesDecimal = new Decimal(String(input.rateKes).trim());
  if (!rateKesDecimal.isFinite() || rateKesDecimal.lt(0)) {
    throw new Error('Rate must be a valid non-negative amount');
  }

  const rateCents = rateKesDecimal
    .times(100)
    .toDecimalPlaces(0, Decimal.ROUND_HALF_UP)
    .toNumber();

  const quantityDelta = qtyDecimal.abs().toFixed(QUANTITY_DECIMALS);
  const amountCents = calculateVariationAmountCents(
    input.variationType,
    quantityDelta,
    rateCents
  );

  return {
    projectId,
    boqItemId: input.boqItemId?.trim() || null,
    referenceCode,
    title,
    reason: input.reason?.trim() || null,
    variationType: input.variationType,
    unit,
    quantityDelta,
    rateCents,
    amountCents,
    instructionDate,
    createdBy: input.createdBy.trim() || 'local-user',
  };
}

export function sumVariationsByStatus(
  rows: ReadonlyArray<Pick<VariationRecord, 'status' | 'amountCents' | 'deletedAt'>>
): Record<VariationStatus, number> {
  const totals: Record<VariationStatus, number> = {
    draft: 0,
    submitted: 0,
    approved: 0,
    rejected: 0,
  };

  for (const row of rows) {
    if (row.deletedAt !== null) continue;
    totals[row.status] += row.amountCents;
  }

  return totals;
}