export interface CreateProjectInput {
  name: string;
  buildingName?: string | null;
  clientName?: string | null;
  contractorName?: string | null;
  contractForm?: string | null;
  location?: string | null;
  startDate?: string | null;
  expectedEndDate?: string | null;
  currency?: string;
  retentionBps?: number;
  vatBps?: number;
  withholdingTaxBps?: number | null;
  createdBy: string;
}

export interface NormalizedProjectInput {
  name: string;
  buildingName: string | null;
  clientName: string | null;
  contractorName: string | null;
  contractForm: string | null;
  location: string | null;
  startDate: string | null;
  expectedEndDate: string | null;
  currency: string;
  retentionBps: number;
  vatBps: number;
  withholdingTaxBps: number | null;
  createdBy: string;
}

function cleanOptional(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export function normalizeProjectInput(input: CreateProjectInput): NormalizedProjectInput {
  const name = input.name.trim();
  if (!name) {
    throw new Error('Project name is required');
  }

  const retentionBps = input.retentionBps ?? 1000;
  if (retentionBps < 0 || retentionBps > 5000) {
    throw new Error('Retention must be between 0% and 50%');
  }

  const vatBps = input.vatBps ?? 1600;
  if (vatBps < 0 || vatBps > 5000) {
    throw new Error('VAT must be between 0% and 50%');
  }

  const withholdingTaxBps =
    input.withholdingTaxBps === undefined || input.withholdingTaxBps === null
      ? null
      : input.withholdingTaxBps;
  if (withholdingTaxBps !== null && (withholdingTaxBps < 0 || withholdingTaxBps > 5000)) {
    throw new Error('Withholding tax must be between 0% and 50%');
  }

  const startDate = cleanOptional(input.startDate);
  const expectedEndDate = cleanOptional(input.expectedEndDate);
  if (startDate && expectedEndDate && expectedEndDate < startDate) {
    throw new Error('Expected end date cannot be earlier than start date');
  }

  return {
    name,
    buildingName: cleanOptional(input.buildingName),
    clientName: cleanOptional(input.clientName),
    contractorName: cleanOptional(input.contractorName),
    contractForm: cleanOptional(input.contractForm),
    location: cleanOptional(input.location),
    startDate,
    expectedEndDate,
    currency: (input.currency?.trim() || 'KES').toUpperCase(),
    retentionBps: Math.round(retentionBps),
    vatBps: Math.round(vatBps),
    withholdingTaxBps: withholdingTaxBps === null ? null : Math.round(withholdingTaxBps),
    createdBy: input.createdBy.trim() || 'local-user',
  };
}