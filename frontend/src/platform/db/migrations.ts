import type Dexie from 'dexie';

export function applyMigrations(db: Dexie): void {
  // Version 1: Core offline-first QS tables + ordered outbox & sync cursors
  db.version(1).stores({
    projects: 'id, updatedAt, serverUpdatedAt, syncStatus, deletedAt',
    boqItems:
      'id, projectId, parentId, [projectId+sortOrder], code, syncStatus, deletedAt',
    measurements:
      'id, projectId, boqItemId, [projectId+measuredAt], supersedesId, syncStatus, deletedAt',
    aiSuggestions:
      'id, projectId, analysisStatus, status, [projectId+status], targetTable, syncStatus, deletedAt',
    outbox: '++seq, id, tableName, recordId, projectId, nextRetryAt, createdAt',
    syncCursors: 'tableName',
  });
}