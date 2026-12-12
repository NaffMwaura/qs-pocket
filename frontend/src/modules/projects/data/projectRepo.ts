import { db, type OutboxRecord, type ProjectRecord } from '@platform/db';
import { generateId } from '@shared/lib';
import { normalizeProjectInput, type CreateProjectInput } from '../domain/projectRules';

export async function listActiveProjects(): Promise<ProjectRecord[]> {
  const rows = await db.projects.toArray();
  return rows
    .filter((p) => p.deletedAt === null)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getProjectById(id: string): Promise<ProjectRecord | undefined> {
  const project = await db.projects.get(id);
  if (!project || project.deletedAt !== null) {
    return undefined;
  }
  return project;
}

export async function createProject(input: CreateProjectInput): Promise<ProjectRecord> {
  const normalized = normalizeProjectInput(input);
  const now = new Date().toISOString();
  const id = generateId();

  const record: ProjectRecord = {
    id,
    name: normalized.name,
    location: normalized.location,
    currency: normalized.currency,
    retentionBps: normalized.retentionBps,
    createdBy: normalized.createdBy,
    createdAt: now,
    updatedAt: now,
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
    lastError: null,
  };

  await db.transaction('rw', db.projects, db.outbox, async () => {
    await db.projects.put(record);
    await db.outbox.put(outboxEntry);
  });

  return record;
}

export async function softDeleteProject(id: string): Promise<void> {
  const existing = await db.projects.get(id);
  if (!existing || existing.deletedAt !== null) {
    return;
  }

  const now = new Date().toISOString();
  const updated: ProjectRecord = {
    ...existing,
    deletedAt: now,
    updatedAt: now,
    syncStatus: 'pending',
  };

  const outboxEntry: OutboxRecord = {
    id: generateId(),
    tableName: 'projects',
    recordId: updated.id,
    projectId: updated.id,
    operation: 'delete',
    payload: { id: updated.id, deletedAt: updated.deletedAt, updatedAt: updated.updatedAt },
    createdAt: now,
    retryCount: 0,
    lastError: null,
  };

  await db.transaction('rw', db.projects, db.outbox, async () => {
    await db.projects.put(updated);
    await db.outbox.put(outboxEntry);
  });
}