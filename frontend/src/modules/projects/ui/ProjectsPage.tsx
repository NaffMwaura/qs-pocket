import { useState, type FormEvent } from 'react';
import { createProject, softDeleteProject } from '../data/projectRepo';
import { useProjects } from '../hooks/useProjects';

interface ProjectsPageProps {
  onSelectProject?: (projectId: string) => void;
}

export function ProjectsPage({ onSelectProject }: ProjectsPageProps) {
  const projects = useProjects();
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [retentionPercent, setRetentionPercent] = useState('10');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const parsedRetention = Number(retentionPercent);
    if (Number.isNaN(parsedRetention) || parsedRetention < 0 || parsedRetention > 50) {
      setError('Retention must be between 0% and 50%.');
      return;
    }

    setIsSaving(true);
    try {
      await createProject({
        name,
        location,
        currency: 'KES',
        retentionBps: Math.round(parsedRetention * 100),
        createdBy: 'local-user',
      });
      setName('');
      setLocation('');
      setRetentionPercent('10');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save project');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Projects</h1>
        <p className="text-sm text-zinc-600">
          Saved locally in IndexedDB first and queued for sync automatically.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-4 rounded-lg border p-4 sm:grid-cols-4">
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium uppercase tracking-wide">
            Project Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Nyeri Commercial Block"
            className="mt-1 w-full rounded border px-3 py-2 text-sm"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-medium uppercase tracking-wide">
            Location
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g., King'ong'o, Nyeri"
            className="mt-1 w-full rounded border px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium uppercase tracking-wide">
            Retention (%)
          </label>
          <input
            type="number"
            step="0.5"
            min="0"
            max="50"
            value={retentionPercent}
            onChange={(e) => setRetentionPercent(e.target.value)}
            className="mt-1 w-full rounded border px-3 py-2 text-sm"
          />
        </div>

        {error && <p className="text-sm text-red-600 sm:col-span-4">{error}</p>}

        <div className="sm:col-span-4">
          <button
            type="submit"
            disabled={isSaving}
            className="rounded bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {isSaving ? 'Saving...' : 'Create Project'}
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {projects.length === 0 ? (
          <p className="text-sm text-zinc-500">No projects yet. Create one above to get started.</p>
        ) : (
          projects.map((project) => (
            <div
              key={project.id}
              className="flex items-center justify-between rounded-lg border p-4"
            >
              <div>
                <button
                  type="button"
                  onClick={() => onSelectProject?.(project.id)}
                  className="text-left text-base font-semibold hover:underline"
                >
                  {project.name}
                </button>
                <p className="text-xs text-zinc-500">
                  {project.location ?? 'No location'} · {project.currency} · Retention:{' '}
                  {(project.retentionBps / 100).toFixed(2)}% · Queue: {project.syncStatus}
                </p>
              </div>

              <button
                type="button"
                onClick={() => softDeleteProject(project.id)}
                className="rounded border px-3 py-1 text-xs text-zinc-700 hover:bg-zinc-100"
              >
                Archive
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
}