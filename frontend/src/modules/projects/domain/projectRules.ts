export const DEFAULT_CURRENCY = 'KES';
export const DEFAULT_RETENTION_BPS = 1000; // 10.00%

export interface CreateProjectInput {
  name: string;
  location?: string | null;
  currency?: string;
  retentionBps?: number;
  createdBy: string;
}

export function normalizeProjectInput(input: CreateProjectInput): {
  name: string;
  location: string | null;
  currency: string;
  retentionBps: number;
  createdBy: string;
} {
  const trimmedName = input.name.trim();
  if (!trimmedName) {
    throw new Error('Project name is required');
  }

  const retentionBps = input.retentionBps ?? DEFAULT_RETENTION_BPS;
  if (!Number.isInteger(retentionBps) || retentionBps < 0 || retentionBps > 5000) {
    throw new Error('Retention basis points must be an integer between 0 and 5000');
  }

  const currency = (input.currency ?? DEFAULT_CURRENCY).trim().toUpperCase() || DEFAULT_CURRENCY;
  const trimmedLocation = input.location?.trim() ? input.location.trim() : null;

  return {
    name: trimmedName,
    location: trimmedLocation,
    currency,
    retentionBps,
    createdBy: input.createdBy.trim() || 'local-user',
  };
}