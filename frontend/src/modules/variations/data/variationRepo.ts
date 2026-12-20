import { db, type OutboxRecord } from '@platform/db';
import { generateId } from '@shared/lib';
import {
  normalizeVariationInput,
  type CreateVariationInput,
  type VariationRecord,
  type VariationStatus,
} from '../domain/variationRules';

// Assumes `variations` table is registered on your Dexie DB instance.
function variationsTable() {
  return (db as unknown as { variations: typeof db.projects }).variations;
}

export async function createVariation(
  input: CreateVariationInput
): Promise<VariationRecord> {
  const normalized = normalizeVariationInput(input);
  const now = new Date().toISOString();

  const record: VariationRecord = {
    id: generateId(),
    projectId: normalized.projectId,
    boqItemId: normalized.boqItemId,
    referenceCode: normalized.referenceCode,
    title: normalized.title,
    reason: normalized.reason,
    variationType: normalized.variationType,
    status: 'draft',
    unit: normalized.unit,
    quantityDelta: normalized.quantityDelta,
    rateCents: normalized.rateCents,
    amountCents: normalized.amountCents,
    instructionDate: normalized.instructionDate,
    createdAt: now,
    createdBy: normalized.createdBy,
    updatedAt: now,
    updatedBy: normalized.createdBy,
    serverUpdatedAt: null,
    version: 1,
    deletedAt: null,
    syncStatus: 'pending',
  };

  const outboxEntry: OutboxRecord = {
    id: generateId(),
    tableName: 'variations',
    recordId: record.id,
    projectId: record.projectId,
    operation: 'upsert',
    payload: { ...record },
    createdAt: now,
    retryCount: 0,
    nextRetryAt: null,
    lastError: null,
  };

  await db.transaction('rw', variationsTable(), db.outbox, async () => {
    await variationsTable().put(record as never);
    await db.outbox.add(outboxEntry);
  });

  return record;
}

export async function updateVariationStatus(
  id: string,
  status: VariationStatus,
  actor = 'local-user'
): Promise<void> {
  const table = variationsTable();
  const existing = (await table.get(id)) as unknown as VariationRecord | undefined;
  if (!existing || existing.deletedAt !== null) return;

  const now = new Date().toISOString();
  const updated: VariationRecord = {
    ...existing,
    status,
    updatedAt: now,
    updatedBy: actor,
    version: existing.version + 1,
    syncStatus: 'pending',
  };

  const outboxEntry: OutboxRecord = {
    id: generateId(),
    tableName: 'variations',
    recordId: updated.id,
    projectId: updated.projectId,
    operation: 'upsert',
    payload: { ...updated },
    createdAt: now,
    retryCount: 0,
    nextRetryAt: null,
    lastError: null,
  };

  await db.transaction('rw', table, db.outbox, async () => {
    await table.put(updated as never);
    await db.outbox.add(outboxEntry);
  });
}

export async function softDeleteVariation(
  id: string,
  actor = 'local-user'
): Promise<void> {
  const table = variationsTable();
  const existing = (await table.get(id)) as unknown as VariationRecord | undefined;
  if (!existing || existing.deletedAt !== null) return;

  const now = new Date().toISOString();
  const updated: VariationRecord = {
    ...existing,
    deletedAt: now,
    updatedAt: now,
    updatedBy: actor,
    version: existing.version + 1,
    syncStatus: 'pending',
  };

  const outboxEntry: OutboxRecord = {
    id: generateId(),
    tableName: 'variations',
    recordId: updated.id,
    projectId: updated.projectId,
    operation: 'upsert',
    payload: { ...updated },
    createdAt: now,
    retryCount: 0,
    nextRetryAt: null,
    lastError: null,
  };

  await db.transaction('rw', table, db.outbox, async () => {
    await table.put(updated as never);
    await db.outbox.add(outboxEntry);
  });
}