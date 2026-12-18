import { db, type MeasurementRecord, type OutboxRecord } from '@platform/db';
import { generateId } from '@shared/lib';
import {
  normalizeMeasurementInput,
  type CreateMeasurementInput,
} from '../domain/measurementRules';

export async function listMeasurementsByProject(
  projectId: string
): Promise<MeasurementRecord[]> {
  const rows = await db.measurements.where('projectId').equals(projectId).toArray();
  return rows
    .filter((m) => m.deletedAt === null)
    .sort(
      (a, b) =>
        b.measuredAt.localeCompare(a.measuredAt) || b.createdAt.localeCompare(a.createdAt)
    );
}

export async function createMeasurement(
  input: CreateMeasurementInput
): Promise<MeasurementRecord> {
  const normalized = normalizeMeasurementInput(input);
  const now = new Date().toISOString();

  const record: MeasurementRecord = {
    id: generateId(),
    projectId: normalized.projectId,
    boqItemId: normalized.boqItemId,
    description: normalized.description,
    location: normalized.location,
    measuredAt: normalized.measuredAt,
    timesing: normalized.timesing,
    length: normalized.length,
    width: normalized.width,
    height: normalized.height,
    isDeduction: normalized.isDeduction,
    source: normalized.source,
    sourceRef: normalized.sourceRef,
    supersedesId: normalized.supersedesId,
    valuationId: normalized.valuationId,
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
    tableName: 'measurements',
    recordId: record.id,
    projectId: record.projectId,
    operation: 'upsert',
    payload: { ...record },
    createdAt: now,
    retryCount: 0,
    nextRetryAt: null,
    lastError: null,
  };

  await db.transaction('rw', db.measurements, db.outbox, async () => {
    await db.measurements.put(record);
    await db.outbox.add(outboxEntry);
  });

  return record;
}

export async function softDeleteMeasurement(
  id: string,
  actor = 'local-user'
): Promise<void> {
  const existing = await db.measurements.get(id);
  if (!existing || existing.deletedAt !== null) return;

  const now = new Date().toISOString();
  const updated: MeasurementRecord = {
    ...existing,
    deletedAt: now,
    updatedAt: now,
    updatedBy: actor,
    version: existing.version + 1,
    syncStatus: 'pending',
  };

  const outboxEntry: OutboxRecord = {
    id: generateId(),
    tableName: 'measurements',
    recordId: updated.id,
    projectId: updated.projectId,
    operation: 'upsert',
    payload: { ...updated },
    createdAt: now,
    retryCount: 0,
    nextRetryAt: null,
    lastError: null,
  };

  await db.transaction('rw', db.measurements, db.outbox, async () => {
    await db.measurements.put(updated);
    await db.outbox.add(outboxEntry);
  });
}