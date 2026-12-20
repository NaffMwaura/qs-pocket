import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@platform/db';
import type { VariationRecord } from '../domain/variationRules';

export function useVariations(projectId: string | undefined): VariationRecord[] {
  return useLiveQuery(
    async () => {
      if (!projectId) return [];
      const table = (db as unknown as { variations?: typeof db.projects }).variations;
      if (!table) return [];

      const rows = (await table
        .where('projectId')
        .equals(projectId)
        .toArray()) as unknown as VariationRecord[];

      return rows
        .filter((v) => v.deletedAt === null)
        .sort(
          (a, b) =>
            b.instructionDate.localeCompare(a.instructionDate) ||
            b.createdAt.localeCompare(a.createdAt)
        );
    },
    [projectId],
    []
  );
}