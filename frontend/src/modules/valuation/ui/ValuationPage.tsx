import { useState } from 'react';
import { Calculator } from 'lucide-react';
import type { ProjectRecord } from '@platform/db';
import { useBoqItems } from '@modules/boq';
import { useMeasurements } from '@modules/measurement';
import { computeValuationSummary } from '../domain/valuationRules';

interface ValuationPageProps {
  project: ProjectRecord;
}

function formatCurrency(cents: number, currency: string): string {
  const amount = cents / 100;
  return `${currency} ${amount.toLocaleString('en-KE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
export function ValuationPage({ project }: ValuationPageProps) {
  const boqItems = useBoqItems(project.id);
  const measurements = useMeasurements(project.id);
  const [prevCertInput, setPrevCertInput] = useState('0');

  const parsedPrev = Number(prevCertInput);
  const previousCertifiedCents =
    Number.isFinite(parsedPrev) && parsedPrev > 0 ? Math.round(parsedPrev * 100) : 0;

  const summary = computeValuationSummary({
    project,
    boqItems,
    measurements,
    previousCertifiedCents,
  });

 const money = (cents: number) => formatCurrency(cents, project.currency);

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-surface p-5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Calculator className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Valuation & IPC Summary</h2>
            <p className="text-sm text-muted">
              Live rollup from BOQ rates and Measurement Book quantities
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Overall Progress
          </p>
          <p className="text-xl font-semibold tabular-nums text-fg">
            {summary.overallProgressPct.toFixed(1)}%
          </p>
        </div>
      </div>

      <div className="grid gap-4 rounded-xl border border-border bg-surface p-5 shadow-xs sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Contract Sum</p>
          <p className="mt-1 text-lg font-semibold tabular-nums text-fg">
            {money(summary.contractSumCents)}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Gross Valuation</p>
          <p className="mt-1 text-lg font-semibold tabular-nums text-fg">
            {money(summary.grossValuationCents)}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Retention ({(project.retentionBps / 100).toFixed(2)}%)
          </p>
          <p className="mt-1 text-lg font-semibold tabular-nums text-warning">
            -{money(summary.retentionCents)}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Net Payable (incl. VAT)
          </p>
          <p className="mt-1 text-lg font-semibold tabular-nums text-primary">
            {money(summary.netPayableCents)}
          </p>
        </div>
      </div>

      <div className="grid gap-4 rounded-xl border border-border bg-surface p-5 shadow-xs sm:grid-cols-3">
        <div>
          <label className="block text-sm font-medium text-muted">
            Previous Certified ({project.currency})
          </label>
          <input
            type="number"
            step="any"
            min="0"
            value={prevCertInput}
            onChange={(e) => setPrevCertInput(e.target.value)}
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base tabular-nums text-fg"
          />
        </div>

        <div className="flex flex-col justify-center">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Net Amount Before Tax
          </p>
          <p className="mt-1 text-base font-semibold tabular-nums text-fg">
            {money(summary.netBeforeTaxCents)}
          </p>
        </div>

        <div className="flex flex-col justify-center">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            VAT ({(project.vatBps / 100).toFixed(2)}%)
          </p>
          <p className="mt-1 text-base font-semibold tabular-nums text-fg">
            {money(summary.vatCents)}
          </p>
        </div>
      </div>

      {summary.lines.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
          No BOQ items yet. Add items in the BOQ tab to calculate a valuation.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-xs">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-bg/60 text-xs font-semibold uppercase tracking-wide text-muted">
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3 text-right">Contract Qty</th>
                <th className="px-4 py-3 text-right">Measured Qty</th>
                <th className="px-4 py-3 text-right">Progress</th>
                <th className="px-4 py-3 text-right">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {summary.lines.map((line) => (
                <tr key={line.boqItemId} className="hover:bg-bg/40">
                  <td className="px-4 py-3.5 font-medium tabular-nums text-fg">{line.code}</td>
                  <td className="px-4 py-3.5 text-fg">
                    {line.description}
                    <span className="ml-1.5 text-xs text-muted">({line.unit})</span>
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums text-muted">
                    {line.contractQty}
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums text-fg">
                    {line.measuredQty}
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums text-fg">
                    {line.progressPct.toFixed(1)}%
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-fg">
                    {money(line.measuredValueCents)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}