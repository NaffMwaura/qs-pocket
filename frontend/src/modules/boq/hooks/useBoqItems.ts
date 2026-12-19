import { useLiveQuery } from 'dexie-react-hooks';
import { db, type BoqItemRecord } from '@platform/db';

export function useBoqItems(projectId: string | undefined): BoqItemRecord[] {
  return useLiveQuery(
    async () => {
      if (!projectId) return [];
      const rows = await db.boqItems.where('projectId').equals(projectId).toArray();
      return rows
        .filter((item) => item.deletedAt === null)
        .sort(
          (a, b) =>
            a.sortOrder - b.sortOrder ||
            a.code.localeCompare(b.code, undefined, { numeric: true })
        );
    },
    [projectId],
    []
  );
}