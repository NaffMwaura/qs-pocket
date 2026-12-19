import Decimal from 'decimal.js';
import type { BoqItemType } from '@platform/db';
import { calculateLineTotalCents, majorToCents, QUANTITY_DECIMALS } from '@shared/lib';

export const BOQ_ITEM_TYPES: ReadonlyArray<{ value: BoqItemType; label: string }> = [
  { value: 'measured', label: 'Measured' },
  { value: 'provisional_sum', label: 'Provisional Sum' },
  { value: 'prime_cost', label: 'Prime Cost' },
  { value: 'dayworks', label: 'Dayworks' },
  { value: 'lump_sum', label: 'Lump Sum' },
];

export interface CreateBoqItemInput {
  projectId: string;
  parentId?: string | null;
  sortOrder?: number;
  itemType?: BoqItemType;
  code: string;
  description: string;
  unit: string;
  quantity: string | number;
  rateKes: string | number;
  importBatchId?: string | null;
  createdBy: string;
}

export interface NormalizedBoqItemInput {
  projectId: string;
  parentId: string | null;
  sortOrder: number;
  itemType: BoqItemType;
  code: string;
  description: string;
  unit: string;
  quantity: string;
  rateCents: number;
  importBatchId: string | null;
  createdBy: string;
}

export function normalizeBoqItemInput(input: CreateBoqItemInput): NormalizedBoqItemInput {
  const projectId = input.projectId.trim();
  if (!projectId) throw new Error('Project ID is required for a BOQ item');

  const code = input.code.trim();
  if (!code) throw new Error('BOQ item code is required');

  const description = input.description.trim();
  if (!description) throw new Error('BOQ item description is required');

  const unit = input.unit.trim();
  if (!unit) throw new Error('Unit of measurement is required (e.g., m², m³, lm, nr, item)');

  const qtyDecimal = new Decimal(String(input.quantity).trim());
  if (!qtyDecimal.isFinite() || qtyDecimal.lt(0)) {
    throw new Error('Quantity must be a valid non-negative number');
  }

  const rateCents = majorToCents(input.rateKes);
  if (rateCents < 0) throw new Error('Rate cannot be negative');

  const actor = input.createdBy.trim() || 'local-user';

  return {
    projectId,
    parentId: input.parentId?.trim() || null,
    sortOrder: typeof input.sortOrder === 'number' ? input.sortOrder : 0,
    itemType: input.itemType ?? 'measured',
    code,
    description,
    unit,
    quantity: qtyDecimal.toFixed(QUANTITY_DECIMALS),
    rateCents,
    importBatchId: input.importBatchId?.trim() || null,
    createdBy: actor,
  };
}

export function getBoqLineTotalCents(item: { quantity: string; rateCents: number }): number {
  return calculateLineTotalCents(item.quantity, item.rateCents);
}

export function sumBoqTotalCents(
  items: ReadonlyArray<{ quantity: string; rateCents: number }>
): number {
  return items
    .reduce((acc, item) => acc.plus(new Decimal(getBoqLineTotalCents(item))), new Decimal(0))
    .toDecimalPlaces(0, Decimal.ROUND_HALF_UP)
    .toNumber();
}