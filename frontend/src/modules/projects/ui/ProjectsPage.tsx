import { useState, type FormEvent } from 'react';
import { Spinner } from '../../../shared/ui/Spinner';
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
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Saved locally in IndexedDB first and queued for sync automatically.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-xl border border-zinc-200 bg-white p-5 shadow-xs sm:grid-cols-4 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <div className="sm:col-span-2">
          <label className="block text-xs font-medium uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
            Project Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Nyeri Commercial Block"
            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-amber-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-medium uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
            Location
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g., King'ong'o, Nyeri"
            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-amber-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>

        <div>
          <label className="block text-xs font-medium uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
            Retention (%)
          </label>
          <input
            type="number"
            step="0.5"
            min="0"
            max="50"
            value={retentionPercent}
            onChange={(e) => setRetentionPercent(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-amber-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>

        {error && (
          <p className="text-sm text-red-600 sm:col-span-4 dark:text-red-400">{error}</p>
        )}

        <div className="sm:col-span-4">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-amber-700 disabled:opacity-50"
          >
            {isSaving && <Spinner size="sm" />}
            {isSaving ? 'Saving...' : 'Create Project'}
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {projects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            No projects yet. Create one above to get started.
          </div>
        ) : (
          projects.map((project) => (
            <div
              key={project.id}
              className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-4 shadow-xs transition hover:border-amber-400/60 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-amber-500/40"
            >
              <div>
                <button
                  type="button"
                  onClick={() => onSelectProject?.(project.id)}
                  className="text-left text-base font-semibold text-zinc-900 hover:text-amber-600 dark:text-zinc-100 dark:hover:text-amber-400"
                >
                  {project.name}
                </button>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  {project.location ?? 'No location'} · {project.currency} · Retention:{' '}
                  {(project.retentionBps / 100).toFixed(2)}% · Queue: {project.syncStatus}
                </p>
              </div>

              <button
                type="button"
                onClick={() => softDeleteProject(project.id)}
                className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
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