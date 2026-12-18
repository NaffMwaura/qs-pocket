import { useLiveQuery } from 'dexie-react-hooks';
import { db, type MeasurementRecord } from '@platform/db';

export function useMeasurements(
  projectId: string | undefined,
  boqItemId?: string
): MeasurementRecord[] {
  return useLiveQuery(
    async () => {
      if (!projectId) return [];
      const rows = boqItemId
        ? await db.measurements.where('boqItemId').equals(boqItemId).toArray()
        : await db.measurements.where('projectId').equals(projectId).toArray();

      return rows
        .filter((m) => m.projectId === projectId && m.deletedAt === null)
        .sort(
          (a, b) =>
            b.measuredAt.localeCompare(a.measuredAt) ||
            b.createdAt.localeCompare(a.createdAt)
        );
    },
    [projectId, boqItemId],
    []
  );
}