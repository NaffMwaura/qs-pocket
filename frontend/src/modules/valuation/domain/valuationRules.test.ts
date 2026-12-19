import { describe, expect, it } from 'vitest';
import type { BoqItemRecord, MeasurementRecord } from '@platform/db';
import { computeValuationSummary } from './valuationRules';

const baseMeta = {
  createdAt: '2026-12-18T10:00:00.000Z',
  createdBy: 'local-user',
  updatedAt: '2026-12-18T10:00:00.000Z',
  updatedBy: 'local-user',
  serverUpdatedAt: null,
  version: 1,
  deletedAt: null,
  syncStatus: 'pending' as const,
};

describe('computeValuationSummary', () => {
  it('calculates gross value, retention, previous certified, and VAT cleanly', () => {
    const boqItems: BoqItemRecord[] = [
      {
          id: 'boq-1',
          projectId: 'proj-1',
          parentId: null,
          sortOrder: 0,
          itemType: 'measured',
          code: 'A.1',
          description: 'Concrete Grade 25',
          unit: 'm³',
          quantity: '10.0000',
          rateCents: 1500000, // KES 15,000.00
          ...baseMeta,
          importBatchId: null
      },
    ];

    const measurements: MeasurementRecord[] = [
      {
        id: 'm-1',
        projectId: 'proj-1',
        boqItemId: 'boq-1',
        description: 'Ground floor slab',
        location: 'Block A',
        measuredAt: '2026-12-18',
        timesing: '1.0000',
        length: '5.0000',
        width: '1.0000',
        height: '1.0000',
        isDeduction: false,
        source: 'manual',
        sourceRef: null,
        supersedesId: null,
        valuationId: null,
        ...baseMeta,
      },
    ];

    const summary = computeValuationSummary({
      project: { retentionBps: 1000, vatBps: 1600, withholdingTaxBps: null },
      boqItems,
      measurements,
      previousCertifiedCents: 2_000_000, // KES 20,000.00
    });

    // Contract sum: 10 * 15,000 = KES 150,000.00
    expect(summary.contractSumCents).toBe(15_000_000);
    // Gross value: 5 * 15,000 = KES 75,000.00
    expect(summary.grossValuationCents).toBe(7_500_000);
    // Retention 10%: KES 7,500.00
    expect(summary.retentionCents).toBe(750_000);
    // After retention: KES 67,500.00
    expect(summary.afterRetentionCents).toBe(6_750_000);
    // Net before tax: 67,500 - 20,000 = KES 47,500.00
    expect(summary.netBeforeTaxCents).toBe(4_750_000);
    // VAT 16%: KES 7,600.00
    expect(summary.vatCents).toBe(760_000);
    // Net payable: 47,500 + 7,600 = KES 55,100.00
    expect(summary.netPayableCents).toBe(5_510_000);
    expect(summary.overallProgressPct).toBe(50);
  });
});