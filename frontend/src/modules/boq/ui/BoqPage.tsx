import { useState, type FormEvent } from 'react';
import { Clock, FileSpreadsheet, Plus, Trash2 } from 'lucide-react';
import type { BoqItemType } from '@platform/db';
import { formatCents } from '@shared/lib';
import { Spinner } from '@shared/ui';
import { createBoqItem, softDeleteBoqItem } from '../data/boqRepo';
import {
  BOQ_ITEM_TYPES,
  getBoqLineTotalCents,
  sumBoqTotalCents,
} from '../domain/boqRules';
import { useBoqItems } from '../hooks/useBoqItems';

interface BoqPageProps {
  projectId: string;
  currency?: string;
}

const ITEM_TYPE_LABELS = new Map(BOQ_ITEM_TYPES.map((t) => [t.value, t.label]));

export function BoqPage({ projectId, currency = 'KES' }: BoqPageProps) {
  const items = useBoqItems(projectId);
  const [code, setCode] = useState('');
  const [itemType, setItemType] = useState<BoqItemType>('measured');
  const [description, setDescription] = useState('');
  const [unit, setUnit] = useState('m³');
  const [quantity, setQuantity] = useState('');
  const [rateKes, setRateKes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const grandTotalCents = sumBoqTotalCents(items);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSaving(true);

    try {
      await createBoqItem({
        projectId,
        code,
        itemType,
        description,
        unit,
        quantity,
        rateKes,
        createdBy: 'local-user',
      });
      setCode('');
      setDescription('');
      setQuantity('');
      setRateKes('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add BOQ item');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-surface p-5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Bill of Quantities</h2>
            <p className="text-sm text-muted">
              {items.length} {items.length === 1 ? 'item' : 'items'} stored offline in Dexie
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">BOQ Total</p>
          <p className="text-xl font-semibold tabular-nums text-fg">
            {formatCents(grandTotalCents, currency)}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-xl border border-border bg-surface p-5 shadow-xs sm:grid-cols-6"
      >
        <div>
          <label className="block text-sm font-medium text-muted">Code</label>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="e.g., B.10"
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base tabular-nums text-fg placeholder:text-muted"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-muted">Item Type</label>
          <select
            value={itemType}
            onChange={(e) => setItemType(e.target.value as BoqItemType)}
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3 py-2 text-base text-fg"
          >
            {BOQ_ITEM_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-4">
          <label className="block text-sm font-medium text-muted">Description</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g., Concrete (1:2:4) in strip foundation"
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base text-fg placeholder:text-muted"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-muted">Unit</label>
          <input
            type="text"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="m³, m², lm, nr"
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base text-fg placeholder:text-muted"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-muted">Quantity</label>
          <input
            type="number"
            step="any"
            min="0"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="0.0000"
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base tabular-nums text-fg placeholder:text-muted"
            required
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-muted">Rate ({currency})</label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={rateKes}
            onChange={(e) => setRateKes(e.target.value)}
            placeholder="0.00"
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base tabular-nums text-fg placeholder:text-muted"
            required
          />
        </div>

        <div className="flex items-end sm:col-span-2">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary transition hover:opacity-90 disabled:opacity-50"
          >
            {isSaving ? <Spinner size="sm" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
            {isSaving ? 'Adding...' : 'Add BOQ Item'}
          </button>
        </div>

        {error && <p className="text-sm font-medium text-danger sm:col-span-6">{error}</p>}
      </form>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
          No BOQ items yet for this project. Add your first item above.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-xs">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-bg/60 text-xs font-semibold uppercase tracking-wide text-muted">
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Description & Type</th>
                <th className="px-4 py-3">Unit</th>
                <th className="px-4 py-3 text-right">Qty</th>
                <th className="px-4 py-3 text-right">Rate</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-bg/40">
                  <td className="px-4 py-3.5 font-medium tabular-nums text-fg">{item.code}</td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-fg">{item.description}</p>
                    <p className="text-xs text-muted">
                      {ITEM_TYPE_LABELS.get(item.itemType) ?? item.itemType}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-muted">{item.unit}</td>
                  <td className="px-4 py-3.5 text-right tabular-nums text-fg">{item.quantity}</td>
                  <td className="px-4 py-3.5 text-right tabular-nums text-fg">
                    {formatCents(item.rateCents, currency, { showCurrency: false })}
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold tabular-nums text-fg">
                    {formatCents(getBoqLineTotalCents(item), currency)}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-warning">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {item.syncStatus === 'synced' ? 'Synced' : 'Pending'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => softDeleteBoqItem(item.id)}
                      aria-label={`Remove BOQ item ${item.code}`}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-bg text-muted transition hover:border-danger hover:text-danger"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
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