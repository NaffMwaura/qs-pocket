import { useState, type FormEvent } from 'react';
import { CheckCircle2, Clock, FileDiff, Plus, Trash2, XCircle } from 'lucide-react';
import { useBoqItems } from '@modules/boq';
import { Spinner } from '@shared/ui';
import {
  createVariation,
  softDeleteVariation,
  updateVariationStatus,
} from '../data/variationRepo';
import {
  sumVariationsByStatus,
  type VariationType,
} from '../domain/variationRules';
import { useVariations } from '../hooks/useVariations';

interface VariationsPageProps {
  projectId: string;
  currency: string;
}

function formatCurrency(cents: number, currency: string): string {
  const sign = cents < 0 ? '-' : '';
  const amount = Math.abs(cents) / 100;
  return `${sign}${currency} ${amount.toLocaleString('en-KE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function VariationsPage({ projectId, currency }: VariationsPageProps) {
  const boqItems = useBoqItems(projectId);
  const variations = useVariations(projectId);

  const [referenceCode, setReferenceCode] = useState('');
  const [title, setTitle] = useState('');
  const [boqItemId, setBoqItemId] = useState('');
  const [variationType, setVariationType] = useState<VariationType>('addition');
  const [unit, setUnit] = useState('m³');
  const [quantityDelta, setQuantityDelta] = useState('');
  const [rateKes, setRateKes] = useState('');
  const [instructionDate, setInstructionDate] = useState(todayIsoDate);
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const totals = sumVariationsByStatus(variations);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSaving(true);
    try {
      await createVariation({
        projectId,
        boqItemId: boqItemId || null,
        referenceCode,
        title,
        reason,
        variationType,
        unit,
        quantityDelta,
        rateKes,
        instructionDate,
        createdBy: 'local-user',
      });
      setReferenceCode('');
      setTitle('');
      setQuantityDelta('');
      setRateKes('');
      setReason('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save variation');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-surface p-5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <FileDiff className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Variation Orders</h2>
            <p className="text-sm text-muted">
              Additions, omissions, and rate adjustments queued offline
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            Approved Net
          </p>
          <p className="text-xl font-semibold tabular-nums text-primary">
            {formatCurrency(totals.approved, currency)}
          </p>
        </div>
      </div>

      <div className="grid gap-4 rounded-xl border border-border bg-surface p-5 shadow-xs sm:grid-cols-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Draft</p>
          <p className="mt-1 text-lg font-semibold tabular-nums text-fg">
            {formatCurrency(totals.draft, currency)}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Submitted</p>
          <p className="mt-1 text-lg font-semibold tabular-nums text-warning">
            {formatCurrency(totals.submitted, currency)}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Approved</p>
          <p className="mt-1 text-lg font-semibold tabular-nums text-primary">
            {formatCurrency(totals.approved, currency)}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-xl border border-border bg-surface p-5 shadow-xs sm:grid-cols-6"
      >
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-muted">Ref Code *</label>
          <input
            type="text"
            value={referenceCode}
            onChange={(e) => setReferenceCode(e.target.value)}
            placeholder="e.g., VO-01"
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base text-fg placeholder:text-muted"
            required
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-muted">Type</label>
          <select
            value={variationType}
            onChange={(e) => setVariationType(e.target.value as VariationType)}
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3 py-2 text-base text-fg"
          >
            <option value="addition">Addition</option>
            <option value="omission">Omission</option>
            <option value="rate_change">Rate Change</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-muted">Instruction Date *</label>
          <input
            type="date"
            value={instructionDate}
            onChange={(e) => setInstructionDate(e.target.value)}
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base tabular-nums text-fg"
            required
          />
        </div>

        <div className="sm:col-span-4">
          <label className="block text-sm font-medium text-muted">Title *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Extra strip footing excavation"
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base text-fg placeholder:text-muted"
            required
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-muted">Linked BOQ Item</label>
          <select
            value={boqItemId}
            onChange={(e) => setBoqItemId(e.target.value)}
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3 py-2 text-base text-fg"
          >
            <option value="">Standalone / General</option>
            {boqItems.map((item) => (
              <option key={item.id} value={item.id}>
                {item.code} — {item.description}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-muted">Unit</label>
          <input
            type="text"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="m³, m², item"
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base text-fg placeholder:text-muted"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-muted">Qty Delta *</label>
          <input
            type="number"
            step="any"
            value={quantityDelta}
            onChange={(e) => setQuantityDelta(e.target.value)}
            placeholder="e.g., 4"
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base tabular-nums text-fg placeholder:text-muted"
            required
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-muted">Rate ({currency}) *</label>
          <input
            type="number"
            step="any"
            min="0"
            value={rateKes}
            onChange={(e) => setRateKes(e.target.value)}
            placeholder="e.g., 15000"
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base tabular-nums text-fg placeholder:text-muted"
            required
          />
        </div>

        <div className="sm:col-span-6">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary transition hover:opacity-90 disabled:opacity-50 sm:w-auto"
          >
            {isSaving ? <Spinner size="sm" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
            {isSaving ? 'Saving...' : 'Add Variation'}
          </button>
        </div>

        {error && <p className="text-sm font-medium text-danger sm:col-span-6">{error}</p>}
      </form>

      {variations.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
          No variation orders recorded yet.
        </div>
      ) : (
        <div className="space-y-3">
          {variations.map((v) => (
            <div
              key={v.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-surface p-4 shadow-xs"
            >
              <div>
                <p className="font-semibold text-fg">
                  {v.referenceCode} · {v.title}
                </p>
                <p className="mt-0.5 text-sm tabular-nums text-muted">
                  {v.variationType.replace('_', ' ')} · {v.quantityDelta} {v.unit} · Status:{' '}
                  <span className="font-medium capitalize text-fg">{v.status}</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`mr-2 text-base font-semibold tabular-nums ${
                    v.amountCents < 0 ? 'text-danger' : 'text-fg'
                  }`}
                >
                  {formatCurrency(v.amountCents, currency)}
                </span>

                {v.status === 'draft' && (
                  <button
                    type="button"
                    onClick={() => updateVariationStatus(v.id, 'submitted')}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-bg px-3 text-xs font-medium text-fg hover:border-primary"
                  >
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    Submit
                  </button>
                )}

                {v.status !== 'approved' && (
                  <button
                    type="button"
                    onClick={() => updateVariationStatus(v.id, 'approved')}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-bg px-3 text-xs font-medium text-primary hover:border-primary"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Approve
                  </button>
                )}

                {v.status !== 'rejected' && (
                  <button
                    type="button"
                    onClick={() => updateVariationStatus(v.id, 'rejected')}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-bg px-3 text-xs font-medium text-danger hover:border-danger"
                  >
                    <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    Reject
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => softDeleteVariation(v.id)}
                  aria-label="Delete variation"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-bg text-muted hover:border-danger hover:text-danger"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}