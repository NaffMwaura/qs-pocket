import { db, type BoqItemRecord, type OutboxRecord } from '@platform/db';
import { generateId } from '@shared/lib';
import { normalizeBoqItemInput, type CreateBoqItemInput } from '../domain/boqRules';

export async function listBoqItemsByProject(projectId: string): Promise<BoqItemRecord[]> {
  const rows = await db.boqItems.where('projectId').equals(projectId).toArray();
  return rows
    .filter((item) => item.deletedAt === null)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.code.localeCompare(b.code, undefined, { numeric: true }));
}

export async function createBoqItem(input: CreateBoqItemInput): Promise<BoqItemRecord> {
  const normalized = normalizeBoqItemInput(input);
  const now = new Date().toISOString();

  // Assign next sortOrder within the project if not explicitly provided
  let nextSortOrder = normalized.sortOrder;
  if (input.sortOrder === undefined) {
    const existing = await db.boqItems.where('projectId').equals(normalized.projectId).toArray();
    const maxOrder = existing.reduce((max, item) => Math.max(max, item.sortOrder), 0);
    nextSortOrder = maxOrder + 10;
  }

  const record: BoqItemRecord = {
    id: generateId(),
    projectId: normalized.projectId,
    parentId: normalized.parentId,
    sortOrder: nextSortOrder,
    itemType: normalized.itemType,
    code: normalized.code,
    description: normalized.description,
    unit: normalized.unit,
    quantity: normalized.quantity,
    rateCents: normalized.rateCents,
    importBatchId: normalized.importBatchId,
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
    tableName: 'boqItems',
    recordId: record.id,
    projectId: record.projectId,
    operation: 'upsert',
    payload: { ...record },
    createdAt: now,
    retryCount: 0,
    nextRetryAt: null,
    lastError: null,
  };

  await db.transaction('rw', db.boqItems, db.outbox, async () => {
    await db.boqItems.put(record);
    await db.outbox.add(outboxEntry);
  });

  return record;
}

export async function softDeleteBoqItem(id: string, actor = 'local-user'): Promise<void> {
  const existing = await db.boqItems.get(id);
  if (!existing || existing.deletedAt !== null) return;

  const now = new Date().toISOString();
  const updated: BoqItemRecord = {
    ...existing,
    deletedAt: now,
    updatedAt: now,
    updatedBy: actor,
    version: existing.version + 1,
    syncStatus: 'pending',
  };

  const outboxEntry: OutboxRecord = {
    id: generateId(),
    tableName: 'boqItems',
    recordId: updated.id,
    projectId: updated.projectId,
    operation: 'upsert',
    payload: { ...updated },
    createdAt: now,
    retryCount: 0,
    nextRetryAt: null,
    lastError: null,
  };

  await db.transaction('rw', db.boqItems, db.outbox, async () => {
    await db.boqItems.put(updated);
    await db.outbox.add(outboxEntry);
  });
}