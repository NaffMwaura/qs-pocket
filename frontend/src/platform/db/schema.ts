//Table names, TypeScript record interfaces, and outbox types
export type SyncStatus = 'pending' | 'synced' | 'conflict';

export interface SyncMetadata {
  id: string; // Client-generated UUID
  projectId: string;
  createdAt: string; // ISO-8601 timestamp
  updatedAt: string; // ISO-8601 timestamp (updated by server on pull)
  createdBy: string; // Supabase auth.users UUID
  deletedAt: string | null;
  syncStatus: SyncStatus;
}

export interface ProjectRecord extends Omit<SyncMetadata, 'projectId'> {
  name: string;
  location: string | null;
  currency: string; // e.g., 'KES'
  retentionBps: number; // e.g., 1000 = 10.00%
}

export interface BoqItemRecord extends SyncMetadata {
  code: string;
  section: string | null;
  description: string;
  unit: string;
  quantity: string; // Decimal string for precision (e.g., '125.5000')
  rateCents: number; // Integer cents (KES * 100)
}

export interface MeasurementRecord extends SyncMetadata {
  boqItemId: string;
  location: string | null;
  timesing: string; // Decimal string (default '1')
  length: string; // Decimal string
  width: string; // Decimal string
  height: string; // Decimal string
  isDeduction: boolean;
  supersedesId: string | null;
}

export type AiSourceType = 'photo' | 'boq_file' | 'voice' | 'blueprint' | 'anomaly';
export type AiSuggestionStatus = 'pending' | 'accepted' | 'edited' | 'rejected';

export interface AiSuggestionRecord extends SyncMetadata {
  sourceType: AiSourceType;
  targetTable: string;
  targetId: string | null;
  payload: Record<string, unknown>;
  confidence: number | null;
  status: AiSuggestionStatus;
  reviewedBy: string | null;
  reviewedAt: string | null;
}

export type SyncTableName =
  | 'projects'
  | 'boqItems'
  | 'measurements'
  | 'aiSuggestions';

export type OutboxOperation = 'upsert' | 'delete';

export interface OutboxRecord {
  id: string; // Client-generated UUID
  tableName: SyncTableName;
  recordId: string;
  projectId: string;
  operation: OutboxOperation;
  payload: Record<string, unknown>;
  createdAt: string;
  retryCount: number;
  lastError: string | null;
}

export interface SyncCursorRecord {
  tableName: SyncTableName;
  lastPulledAt: string; // Server updated_at cursor
}