import { useState, type FormEvent } from 'react';
import { Clock, MinusCircle, Plus, Ruler, Trash2 } from 'lucide-react';
import { useBoqItems } from '@modules/boq';
import { Spinner } from '@shared/ui';
import { createMeasurement, softDeleteMeasurement } from '../data/measurementRepo';
import {
  calculateMeasurementQuantity,
  sumMeasurementsQuantity,
} from '../domain/measurementRules';
import { useMeasurements } from '../hooks/useMeasurements';

interface MeasurementPageProps {
  projectId: string;
}

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function MeasurementPage({ projectId }: MeasurementPageProps) {
  const boqItems = useBoqItems(projectId);
  const [selectedBoqId, setSelectedBoqId] = useState('');
  const measurements = useMeasurements(projectId, selectedBoqId || undefined);

  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [measuredAt, setMeasuredAt] = useState(todayIsoDate);
  const [timesing, setTimesing] = useState('1');
  const [length, setLength] = useState('');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [isDeduction, setIsDeduction] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const boqMap = new Map(boqItems.map((item) => [item.id, item]));
  const netQuantity = sumMeasurementsQuantity(measurements);
  const selectedBoq = selectedBoqId ? boqMap.get(selectedBoqId) : undefined;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const targetBoqId = selectedBoqId || boqItems[0]?.id || '';
    if (!targetBoqId) {
      setError('Add a BOQ item first before recording measurements.');
      return;
    }

    setIsSaving(true);
    try {
      await createMeasurement({
        projectId,
        boqItemId: targetBoqId,
        description,
        location,
        measuredAt,
        timesing,
        length: length || null,
        width: width || null,
        height: height || null,
        isDeduction,
        source: 'manual',
        createdBy: 'local-user',
      });
      setDescription('');
      setLength('');
      setWidth('');
      setHeight('');
      setTimesing('1');
      setIsDeduction(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save measurement');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-surface p-5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Ruler className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Measurement Book</h2>
            <p className="text-sm text-muted">
              {measurements.length}{' '}
              {measurements.length === 1 ? 'dimension row' : 'dimension rows'} stored offline
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            {selectedBoq ? `Net Qty (${selectedBoq.unit})` : 'Net Sum'}
          </p>
          <p className="text-xl font-semibold tabular-nums text-fg">{netQuantity}</p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-xl border border-border bg-surface p-5 shadow-xs sm:grid-cols-6"
      >
        <div className="sm:col-span-3">
          <label className="block text-sm font-medium text-muted">BOQ Item *</label>
          <select
            value={selectedBoqId || boqItems[0]?.id || ''}
            onChange={(e) => setSelectedBoqId(e.target.value)}
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3 py-2 text-base text-fg"
            required
          >
            {boqItems.length === 0 ? (
              <option value="">No BOQ items yet</option>
            ) : (
              boqItems.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.code} — {item.description} ({item.unit})
                </option>
              ))
            )}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-muted">Site Location</label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g., Grid A–C, Substructure"
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base text-fg placeholder:text-muted"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-muted">Measured Date *</label>
          <input
            type="date"
            value={measuredAt}
            onChange={(e) => setMeasuredAt(e.target.value)}
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base tabular-nums text-fg"
            required
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-muted">Description</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g., Trench excavation / deduct window"
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base text-fg placeholder:text-muted"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-muted">Timesing</label>
          <input
            type="number"
            step="any"
            min="0.0001"
            value={timesing}
            onChange={(e) => setTimesing(e.target.value)}
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base tabular-nums text-fg"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-muted">Length (L)</label>
          <input
            type="number"
            step="any"
            min="0"
            value={length}
            onChange={(e) => setLength(e.target.value)}
            placeholder="N/A"
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base tabular-nums text-fg placeholder:text-muted"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-muted">Width (W)</label>
          <input
            type="number"
            step="any"
            min="0"
            value={width}
            onChange={(e) => setWidth(e.target.value)}
            placeholder="N/A"
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base tabular-nums text-fg placeholder:text-muted"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-muted">Height / Depth (H)</label>
          <input
            type="number"
            step="any"
            min="0"
            value={height}
            onChange={(e) => setHeight(e.target.value)}
            placeholder="N/A"
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base tabular-nums text-fg placeholder:text-muted"
          />
        </div>

        <div className="flex items-center sm:col-span-3">
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-medium text-fg">
            <input
              type="checkbox"
              checked={isDeduction}
              onChange={(e) => setIsDeduction(e.target.checked)}
              className="h-5 w-5 rounded border-border accent-danger"
            />
            <MinusCircle className="h-4 w-4 text-danger" aria-hidden="true" />
            Mark as deduction
          </label>
        </div>

        <div className="flex items-end sm:col-span-3">
          <button
            type="submit"
            disabled={isSaving || boqItems.length === 0}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary transition hover:opacity-90 disabled:opacity-50"
          >
            {isSaving ? <Spinner size="sm" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
            {isSaving ? 'Saving...' : 'Add Measurement'}
          </button>
        </div>

        {error && <p className="text-sm font-medium text-danger sm:col-span-6">{error}</p>}
      </form>

      {measurements.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
          No measurements recorded yet. Pick a BOQ item above to start measuring.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-xs">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-bg/60 text-xs font-semibold uppercase tracking-wide text-muted">
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">BOQ / Description</th>
                <th className="px-4 py-3 text-right">T</th>
                <th className="px-4 py-3 text-right">L</th>
                <th className="px-4 py-3 text-right">W</th>
                <th className="px-4 py-3 text-right">H</th>
                <th className="px-4 py-3 text-right">Qty</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {measurements.map((row) => {
                const boq = boqMap.get(row.boqItemId);
                const qty = calculateMeasurementQuantity(row);
                return (
                  <tr key={row.id} className="hover:bg-bg/40">
                    <td className="px-4 py-3.5 tabular-nums text-muted">{row.measuredAt}</td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-fg">
                        {boq ? `${boq.code} · ${row.description ?? boq.description}` : row.description ?? 'Measurement'}
                      </p>
                      <p className="text-xs text-muted">
                        {row.location ?? 'No location'} · {row.source}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-fg">{row.timesing}</td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-fg">
                      {row.length ?? '—'}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-fg">
                      {row.width ?? '—'}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-fg">
                      {row.height ?? '—'}
                    </td>
                    <td
                      className={`px-4 py-3.5 text-right font-semibold tabular-nums ${
                        row.isDeduction ? 'text-danger' : 'text-fg'
                      }`}
                    >
                      {qty}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-warning">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {row.syncStatus === 'synced' ? 'Synced' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => softDeleteMeasurement(row.id)}
                        aria-label="Remove measurement row"
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-bg text-muted transition hover:border-danger hover:text-danger"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}