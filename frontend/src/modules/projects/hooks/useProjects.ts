import { useLiveQuery } from 'dexie-react-hooks';
import { db, type ProjectRecord } from '@platform/db';

export function useProjects(): ProjectRecord[] {
  const projects = useLiveQuery(
    async () => {
      const all = await db.projects.toArray();
      return all
        .filter((p) => p.deletedAt === null)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    },
    [],
    []
  );

  return projects;
}

export function useProject(projectId: string | undefined): ProjectRecord | undefined {
  return useLiveQuery(
    async () => {
      if (!projectId) return undefined;
      const row = await db.projects.get(projectId);
      return row && row.deletedAt === null ? row : undefined;
    },
    [projectId],
    undefined
  );
}