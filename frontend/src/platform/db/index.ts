 //Exports the `db` Dexie instance and helper types
 import Dexie, { type Table } from 'dexie';
import { applyMigrations } from './migrations';
import type {
  AiSuggestionRecord,
  BoqItemRecord,
  MeasurementRecord,
  OutboxRecord,
  ProjectRecord,
  SyncCursorRecord,
} from './schema';

export class QSPocketDatabase extends Dexie {
  projects!: Table<ProjectRecord, string>;
  boqItems!: Table<BoqItemRecord, string>;
  measurements!: Table<MeasurementRecord, string>;
  aiSuggestions!: Table<AiSuggestionRecord, string>;
  outbox!: Table<OutboxRecord, string>;
  syncCursors!: Table<SyncCursorRecord, string>;

  constructor() {
    super('QSPocketDB');
    applyMigrations(this);
  }
}

export const db = new QSPocketDatabase();

/**
 * Ask the browser for persistent storage so IndexedDB is protected
 * from automatic eviction on low-storage devices.
 */
export async function requestPersistentStorage(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
    return navigator.storage.persist();
  }
  return false;
}

export * from './schema';