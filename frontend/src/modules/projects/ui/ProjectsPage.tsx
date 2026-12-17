import { useState, type FormEvent } from 'react';
import { Clock } from 'lucide-react';
import { Spinner } from '@shared/ui';
import { createProject, softDeleteProject } from '../data/projectRepo';
import { useProjects } from '../hooks/useProjects';

interface ProjectsPageProps {
  onSelectProject?: (projectId: string) => void;
}

export function ProjectsPage({ onSelectProject }: ProjectsPageProps) {
  const projects = useProjects();
  const [name, setName] = useState('');
  const [buildingName, setBuildingName] = useState('');
  const [clientName, setClientName] = useState('');
  const [contractorName, setContractorName] = useState('');
  const [contractForm, setContractForm] = useState('JBC');
  const [location, setLocation] = useState('');
  const [startDate, setStartDate] = useState('');
  const [expectedEndDate, setExpectedEndDate] = useState('');
  const [retentionPercent, setRetentionPercent] = useState('10');
  const [vatPercent, setVatPercent] = useState('16');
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

    const parsedVat = Number(vatPercent);
    if (Number.isNaN(parsedVat) || parsedVat < 0 || parsedVat > 50) {
      setError('VAT must be between 0% and 50%.');
      return;
    }

    setIsSaving(true);
    try {
      await createProject({
        name,
        buildingName,
        clientName,
        contractorName,
        contractForm,
        location,
        startDate,
        expectedEndDate,
        currency: 'KES',
        retentionBps: Math.round(parsedRetention * 100),
        vatBps: Math.round(parsedVat * 100),
        createdBy: 'local-user',
      });
      setName('');
      setBuildingName('');
      setClientName('');
      setContractorName('');
      setLocation('');
      setStartDate('');
      setExpectedEndDate('');
      setRetentionPercent('10');
      setVatPercent('16');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save project');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
        <p className="mt-1 text-sm text-muted">
          Saved locally in IndexedDB first and queued for sync automatically.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-xl border border-border bg-surface p-5 shadow-xs sm:grid-cols-4"
      >
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-muted">Project Name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Nyeri Commercial Block"
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base text-fg placeholder:text-muted"
            required
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-muted">Building / Structure</label>
          <input
            type="text"
            value={buildingName}
            onChange={(e) => setBuildingName(e.target.value)}
            placeholder="e.g., Block A — Main Wing"
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base text-fg placeholder:text-muted"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-muted">Client</label>
          <input
            type="text"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Client name"
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base text-fg placeholder:text-muted"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-muted">Contractor</label>
          <input
            type="text"
            value={contractorName}
            onChange={(e) => setContractorName(e.target.value)}
            placeholder="Contractor name"
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base text-fg placeholder:text-muted"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-muted">Location</label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g., King'ong'o, Nyeri"
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base text-fg placeholder:text-muted"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-muted">Contract Form</label>
          <select
            value={contractForm}
            onChange={(e) => setContractForm(e.target.value)}
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3 py-2 text-base text-fg"
          >
            <option value="JBC">JBC</option>
            <option value="FIDIC">FIDIC</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-muted">Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base tabular-nums text-fg"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-muted">Expected End</label>
          <input
            type="date"
            value={expectedEndDate}
            onChange={(e) => setExpectedEndDate(e.target.value)}
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base tabular-nums text-fg"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-muted">Retention (%)</label>
          <input
            type="number"
            step="0.5"
            min="0"
            max="50"
            value={retentionPercent}
            onChange={(e) => setRetentionPercent(e.target.value)}
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base tabular-nums text-fg"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-muted">VAT (%)</label>
          <input
            type="number"
            step="0.5"
            min="0"
            max="50"
            value={vatPercent}
            onChange={(e) => setVatPercent(e.target.value)}
            className="mt-1.5 min-h-11 w-full rounded-lg border border-border bg-bg px-3.5 py-2 text-base tabular-nums text-fg"
          />
        </div>

        {error && <p className="text-sm font-medium text-danger sm:col-span-4">{error}</p>}

        <div className="sm:col-span-4">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-on-primary transition hover:opacity-90 disabled:opacity-50"
          >
            {isSaving && <Spinner size="sm" />}
            {isSaving ? 'Saving...' : 'Create Project'}
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {projects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
            No projects yet. Create one above to get started.
          </div>
        ) : (
          projects.map((project) => (
            <div
              key={project.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4 shadow-xs"
            >
              <div>
                <button
                  type="button"
                  onClick={() => onSelectProject?.(project.id)}
                  className="text-left text-base font-semibold text-fg hover:text-primary"
                >
                  {project.name}
                </button>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-sm tabular-nums text-muted">
                  {project.buildingName && (
                    <>
                      <span>{project.buildingName}</span>
                      <span>·</span>
                    </>
                  )}
                  {project.clientName && (
                    <>
                      <span>Client: {project.clientName}</span>
                      <span>·</span>
                    </>
                  )}
                  <span>{project.location ?? 'No location'}</span>
                  <span>·</span>
                  <span>{project.currency}</span>
                  <span>·</span>
                  <span>Retention: {(project.retentionBps / 100).toFixed(2)}%</span>
                  <span>·</span>
                  <span>VAT: {(project.vatBps / 100).toFixed(2)}%</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-warning">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {project.syncStatus === 'synced' ? 'All synced' : 'Pending sync'}
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => softDeleteProject(project.id)}
                className="min-h-11 rounded-lg border border-border bg-bg px-4 py-2 text-sm font-medium text-fg transition hover:border-danger hover:text-danger"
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