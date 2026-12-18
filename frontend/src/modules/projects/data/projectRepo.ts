import { db, type OutboxRecord, type ProjectRecord } from '@platform/db';
import { generateId } from '@shared/lib';
import { normalizeProjectInput, type CreateProjectInput } from '../domain/projectRules';

export async function createProject(input: CreateProjectInput): Promise<ProjectRecord> {
  const normalized = normalizeProjectInput(input);
  const now = new Date().toISOString();
  const id = generateId();

  const record: ProjectRecord = {
    id,
    name: normalized.name,
    buildingName: normalized.buildingName,
    clientName: normalized.clientName,
    contractorName: normalized.contractorName,
    contractForm: normalized.contractForm,
    location: normalized.location,
    startDate: normalized.startDate,
    expectedEndDate: normalized.expectedEndDate,
    currency: normalized.currency,
    retentionBps: normalized.retentionBps,
    vatBps: normalized.vatBps,
    withholdingTaxBps: normalized.withholdingTaxBps,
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
    tableName: 'projects',
    recordId: record.id,
    projectId: record.id,
    operation: 'upsert',
    payload: { ...record },
    createdAt: now,
    retryCount: 0,
    nextRetryAt: null,
    lastError: null,
  };

  await db.transaction('rw', db.projects, db.outbox, async () => {
    await db.projects.put(record);
    await db.outbox.add(outboxEntry);
  });

  return record;
}

export async function softDeleteProject(id: string, actor = 'local-user'): Promise<void> {
  const existing = await db.projects.get(id);
  if (!existing || existing.deletedAt !== null) return;

  const now = new Date().toISOString();
  const updated: ProjectRecord = {
    ...existing,
    deletedAt: now,
    updatedAt: now,
    updatedBy: actor,
    version: existing.version + 1,
    syncStatus: 'pending',
  };

  const outboxEntry: OutboxRecord = {
    id: generateId(),
    tableName: 'projects',
    recordId: updated.id,
    projectId: updated.id,
    operation: 'upsert',
    payload: { ...updated },
    createdAt: now,
    retryCount: 0,
    nextRetryAt: null,
    lastError: null,
  };

  await db.transaction('rw', db.projects, db.outbox, async () => {
    await db.projects.put(updated);
    await db.outbox.add(outboxEntry);
  });
}