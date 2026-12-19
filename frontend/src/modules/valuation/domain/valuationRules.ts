import Decimal from 'decimal.js';
import type { BoqItemRecord, MeasurementRecord, ProjectRecord } from '@platform/db';
import { calculateMeasurementQuantity } from '@modules/measurement';

export interface ValuationLineItem {
  boqItemId: string;
  code: string;
  description: string;
  unit: string;
  contractQty: string;
  measuredQty: string;
  rateCents: number;
  contractAmountCents: number;
  measuredValueCents: number;
  progressPct: number;
}

export interface ValuationSummary {
  lines: ValuationLineItem[];
  contractSumCents: number;
  grossValuationCents: number;
  retentionCents: number;
  afterRetentionCents: number;
  previousCertifiedCents: number;
  netBeforeTaxCents: number;
  vatCents: number;
  withholdingTaxCents: number;
  netPayableCents: number;
  overallProgressPct: number;
}

function multiplyQtyByCents(qty: string, rateCents: number): number {
  return new Decimal(qty)
    .times(rateCents)
    .toDecimalPlaces(0, Decimal.ROUND_HALF_UP)
    .toNumber();
}

function applyBps(amountCents: number, bps: number): number {
  return new Decimal(amountCents)
    .times(bps)
    .div(10000)
    .toDecimalPlaces(0, Decimal.ROUND_HALF_UP)
    .toNumber();
}

export function computeValuationSummary(params: {
  project: Pick<ProjectRecord, 'retentionBps' | 'vatBps' | 'withholdingTaxBps'>;
  boqItems: ReadonlyArray<BoqItemRecord>;
  measurements: ReadonlyArray<MeasurementRecord>;
  previousCertifiedCents?: number;
}): ValuationSummary {
  const { project, boqItems, measurements, previousCertifiedCents = 0 } = params;

  // Group signed measured quantities by boqItemId
  const measuredByBoq = new Map<string, Decimal>();
  for (const row of measurements) {
    if (row.deletedAt !== null) continue;
    const qty = new Decimal(calculateMeasurementQuantity(row));
    const current = measuredByBoq.get(row.boqItemId) ?? new Decimal(0);
    measuredByBoq.set(row.boqItemId, current.plus(qty));
  }

  let contractSumCents = 0;
  let grossValuationCents = 0;

  const lines: ValuationLineItem[] = boqItems
    .filter((item) => item.deletedAt === null)
    .map((item) => {
      const measuredDecimal = measuredByBoq.get(item.id) ?? new Decimal(0);
      const measuredQty = measuredDecimal.toFixed(4);
      const contractAmountCents = multiplyQtyByCents(item.quantity, item.rateCents);
      const measuredValueCents = multiplyQtyByCents(measuredQty, item.rateCents);

      contractSumCents += contractAmountCents;
      grossValuationCents += measuredValueCents;

      const progressPct =
        contractAmountCents > 0
          ? new Decimal(measuredValueCents)
              .div(contractAmountCents)
              .times(100)
              .toDecimalPlaces(1)
              .toNumber()
          : 0;

      return {
        boqItemId: item.id,
        code: item.code,
        description: item.description,
        unit: item.unit,
        contractQty: item.quantity,
        measuredQty,
        rateCents: item.rateCents,
        contractAmountCents,
        measuredValueCents,
        progressPct,
      };
    });

  const retentionCents = applyBps(grossValuationCents, project.retentionBps);
  const afterRetentionCents = grossValuationCents - retentionCents;
  const netBeforeTaxCents = Math.max(0, afterRetentionCents - previousCertifiedCents);
  const vatCents = applyBps(netBeforeTaxCents, project.vatBps);
  const withholdingTaxCents = project.withholdingTaxBps
    ? applyBps(netBeforeTaxCents, project.withholdingTaxBps)
    : 0;
  const netPayableCents = netBeforeTaxCents + vatCents - withholdingTaxCents;

  const overallProgressPct =
    contractSumCents > 0
      ? new Decimal(grossValuationCents)
          .div(contractSumCents)
          .times(100)
          .toDecimalPlaces(1)
          .toNumber()
      : 0;

  return {
    lines,
    contractSumCents,
    grossValuationCents,
    retentionCents,
    afterRetentionCents,
    previousCertifiedCents,
    netBeforeTaxCents,
    vatCents,
    withholdingTaxCents,
    netPayableCents,
    overallProgressPct,
  };
}