import { describe, expect, it } from 'vitest';
import {
  normalizeVariationInput,
  sumVariationsByStatus,
  type VariationRecord,
} from './variationRules';

describe('variationRules domain logic', () => {
  it('computes positive cents for additions and negative cents for omissions', () => {
    const add = normalizeVariationInput({
      projectId: 'proj-1',
      referenceCode: 'VO-01',
      title: 'Extra foundation depth',
      variationType: 'addition',
      unit: 'm³',
      quantityDelta: '4',
      rateKes: '15000',
      instructionDate: '2026-12-19',
      createdBy: 'local-user',
    });

    const omit = normalizeVariationInput({
      projectId: 'proj-1',
      referenceCode: 'VO-02',
      title: 'Omit parapet coping',
      variationType: 'omission',
      unit: 'm',
      quantityDelta: '10',
      rateKes: '1200',
      instructionDate: '2026-12-19',
      createdBy: 'local-user',
    });

    expect(add.amountCents).toBe(6_000_000);
    expect(omit.amountCents).toBe(-1_200_000);
  });

  it('sums totals per status while ignoring soft-deleted rows', () => {
    const rows = [
      { status: 'approved', amountCents: 6_000_000, deletedAt: null },
      { status: 'approved', amountCents: -1_200_000, deletedAt: null },
      { status: 'submitted', amountCents: 500_000, deletedAt: null },
      { status: 'draft', amountCents: 250_000, deletedAt: null },
      { status: 'rejected', amountCents: 900_000, deletedAt: null },
      { status: 'approved', amountCents: 9_999_999, deletedAt: '2026-12-19T00:00:00.000Z' },
    ] as Array<Pick<VariationRecord, 'status' | 'amountCents' | 'deletedAt'>>;

    const totals = sumVariationsByStatus(rows);
    expect(totals.approved).toBe(4_800_000);
    expect(totals.submitted).toBe(500_000);
    expect(totals.draft).toBe(250_000);
    expect(totals.rejected).toBe(900_000);
  });
});