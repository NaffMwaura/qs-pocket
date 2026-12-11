//Versioned Dexie `.version(1).stores({...})` definitions
import type Dexie from 'dexie';

export function applyMigrations(db: Dexie): void {
  // Version 1: Core offline-first QS tables + sync outbox & cursors
  db.version(1).stores({
    projects: 'id, updatedAt, syncStatus, deletedAt',
    boqItems:
      'id, projectId, [projectId+updatedAt], [projectId+section], code, syncStatus, deletedAt',
    measurements:
      'id, projectId, boqItemId, [projectId+boqItemId], [projectId+updatedAt], supersedesId, syncStatus, deletedAt',
    aiSuggestions:
      'id, projectId, [projectId+status], [projectId+updatedAt], targetTable, syncStatus, deletedAt',
    outbox: 'id, tableName, recordId, projectId, createdAt',
    syncCursors: 'tableName',
  });
}