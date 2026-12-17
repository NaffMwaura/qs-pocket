import type Dexie from 'dexie';

export function applyMigrations(db: Dexie): void {
  db.version(1).stores({
    projects: 'id, updatedAt, serverUpdatedAt, syncStatus, deletedAt',
    boqItems:
      'id, projectId, parentId, [projectId+sortOrder], code, syncStatus, deletedAt',
    measurements:
      'id, projectId, boqItemId, [projectId+measuredAt], supersedesId, syncStatus, deletedAt',
    aiSuggestions:
      'id, projectId, analysisStatus, status, [projectId+status], targetTable, syncStatus, deletedAt',
    outbox: 'id, tableName, recordId, projectId, createdAt',
    syncCursors: 'tableName',
  });

  db.version(2)
    .stores({
      outbox: '++seq, id, tableName, recordId, projectId, nextRetryAt, createdAt',
    })
    .upgrade(async (tx) => {
      const oldRows = await tx.table('outbox').toArray();
      await tx.table('outbox').clear();
      if (oldRows.length > 0) {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const cleaned = oldRows.map(({ seq: _ignored, ...rest }) => ({
          ...rest,
          nextRetryAt: (rest as { nextRetryAt?: string | null }).nextRetryAt ?? null,
        }));
        await tx.table('outbox').bulkAdd(cleaned);
      }
    });
}