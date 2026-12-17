export type SyncStatus = 'pending' | 'synced' | 'conflict';

/**
 * Shared metadata for synced records.
 * Note: For ProjectRecord, `id` IS its own project identifier; for child records,
 * `projectId` points to the parent project (and outbox entries use that same projectId).
 */
export interface SyncMetadata {
  id: string; // Client-generated UUID
  projectId: string;
  createdAt: string; // ISO-8601 timestamp
  createdBy: string; // User ID or 'local-user' offline
  updatedAt: string; // Local edit timestamp (set by client on write)
  updatedBy: string; // Actor who made the latest local edit
  serverUpdatedAt: string | null; // Server timestamp, used as the pull cursor
  version: number; // Increments on each edit for conflict detection
  deletedAt: string | null; // Soft-delete ISO timestamp
  syncStatus: SyncStatus;
}

export interface ProjectRecord extends Omit<SyncMetadata, 'projectId'> {
  name: string;
  buildingName: string | null;
  clientName: string | null;
  contractorName: string | null;
  contractForm: string | null; // e.g., 'JBC', 'FIDIC', 'other'
  location: string | null;
  startDate: string | null; // ISO date 'YYYY-MM-DD'
  expectedEndDate: string | null; // ISO date 'YYYY-MM-DD'
  currency: string; // e.g., 'KES'
  retentionBps: number; // e.g., 1000 = 10.00%
  vatBps: number; // e.g., 1600 = 16.00%
  withholdingTaxBps: number | null;
}

export type BoqItemType =
  | 'measured'
  | 'provisional_sum'
  | 'prime_cost'
  | 'dayworks'
  | 'lump_sum';

export interface BoqItemRecord extends SyncMetadata {
  parentId: string | null; // Section/element grouping
  sortOrder: number;
  itemType: BoqItemType;
  code: string;
  description: string;
  unit: string;
  quantity: string; // Decimal string (4 decimal places standard, e.g., '125.5000')
  rateCents: number; // Integer cents (KES * 100)
  importBatchId: string | null;
}

export type MeasurementSource = 'manual' | 'takeoff' | 'voice' | 'ai';

export interface MeasurementRecord extends SyncMetadata {
  boqItemId: string;
  description: string | null;
  location: string | null;
  measuredAt: string; // Date/ISO string when measured on site
  timesing: string; // Decimal string (default '1')
  length: string | null; // null = not applicable (avoid '0' for non-applicable axes)
  width: string | null;
  height: string | null;
  isDeduction: boolean;
  source: MeasurementSource;
  sourceRef: string | null; // Takeoff shape ID, voice note ID, or AI suggestion ID
  supersedesId: string | null;
  valuationId: string | null;
}

export type AiSourceType = 'photo' | 'boq_file' | 'voice' | 'blueprint' | 'anomaly';
export type AiAnalysisStatus = 'queued' | 'processing' | 'ready' | 'failed';
export type AiSuggestionStatus = 'pending' | 'accepted' | 'edited' | 'rejected';

export interface AiSuggestionRecord extends SyncMetadata {
  sourceType: AiSourceType;
  sourceRecordId: string | null;
  analysisStatus: AiAnalysisStatus;
  targetTable: SyncTableName | null;
  targetId: string | null;
  payload: Record<string, unknown> | null;
  confidence: number | null;
  model: string | null;
  error: string | null;
  status: AiSuggestionStatus;
  reviewedBy: string | null;
  reviewedAt: string | null;
}

export const SYNC_TABLES = [
  'projects',
  'boqItems',
  'measurements',
  'aiSuggestions',
] as const;

export type SyncTableName = (typeof SYNC_TABLES)[number];

export type OutboxOperation = 'upsert' | 'delete';

export interface OutboxRecord {
  seq?: number; // Auto-incremented primary key (++seq in Dexie) for strict ordering
  id: string; // Client-generated UUID
  tableName: SyncTableName;
  recordId: string;
  projectId: string;
  operation: OutboxOperation;
  payload: Record<string, unknown>;
  createdAt: string;
  retryCount: number;
  nextRetryAt: string | null;
  lastError: string | null;
}

export interface SyncCursorRecord {
  tableName: SyncTableName;
  lastPulledAt: string; // Server updated_at / serverUpdatedAt cursor
}