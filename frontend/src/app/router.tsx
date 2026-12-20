import { useState } from 'react';
import { Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calculator, FileDiff, FileSpreadsheet, Ruler } from 'lucide-react';
import { BoqPage } from '@modules/boq';
import { MeasurementPage } from '@modules/measurement';
import { ProjectsPage, useProject } from '@modules/projects';
import { ValuationPage } from '@modules/valuation';
import { VariationsPage } from '@modules/variations';
import { PageLoader } from '@shared/ui';
import { AppShell } from './AppShell';

type WorkspaceTab = 'boq' | 'measurements' | 'valuation' | 'variations';

function ProjectsRoute() {
  const navigate = useNavigate();

  return (
    <ProjectsPage
      onSelectProject={(projectId) => {
        navigate(`/projects/${projectId}`);
      }}
    />
  );
}

function ProjectWorkspacePlaceholder() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const project = useProject(projectId);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('boq');

  if (project === undefined) {
    return <PageLoader label="Opening project workspace..." />;
  }

  if (project === null) {
    return (
      <section className="space-y-4">
        <button
          type="button"
          onClick={() => navigate('/projects')}
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Projects
        </button>

        <div className="rounded-xl border border-border bg-surface p-5 shadow-xs">
          <h1 className="text-lg font-semibold text-fg">Project not found</h1>
          <p className="mt-1 text-sm text-muted">
            This project may have been archived or does not exist locally.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <button
        type="button"
        onClick={() => navigate('/projects')}
        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Projects
      </button>

      <div className="rounded-xl border border-border bg-surface p-5 shadow-xs">
        <h1 className="text-xl font-semibold tracking-tight text-fg">{project.name}</h1>
        <p className="mt-1 text-sm tabular-nums text-muted">
          {project.location ?? 'No location'} · {project.currency} · Retention:{' '}
          {(project.retentionBps / 100).toFixed(2)}% · VAT: {(project.vatBps / 100).toFixed(2)}%
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('boq')}
          className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
            activeTab === 'boq'
              ? 'bg-primary text-on-primary'
              : 'border border-border bg-surface text-fg hover:bg-bg'
          }`}
        >
          <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
          BOQ
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('measurements')}
          className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
            activeTab === 'measurements'
              ? 'bg-primary text-on-primary'
              : 'border border-border bg-surface text-fg hover:bg-bg'
          }`}
        >
          <Ruler className="h-4 w-4" aria-hidden="true" />
          Measurement Book
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('valuation')}
          className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
            activeTab === 'valuation'
              ? 'bg-primary text-on-primary'
              : 'border border-border bg-surface text-fg hover:bg-bg'
          }`}
        >
          <Calculator className="h-4 w-4" aria-hidden="true" />
          Valuation
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('variations')}
          className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
            activeTab === 'variations'
              ? 'bg-primary text-on-primary'
              : 'border border-border bg-surface text-fg hover:bg-bg'
          }`}
        >
          <FileDiff className="h-4 w-4" aria-hidden="true" />
          Variations
        </button>
      </div>

      {activeTab === 'boq' && <BoqPage projectId={project.id} currency={project.currency} />}
      {activeTab === 'measurements' && <MeasurementPage projectId={project.id} />}
      {activeTab === 'valuation' && <ValuationPage project={project} />}
      {activeTab === 'variations' && (
        <VariationsPage projectId={project.id} currency={project.currency} />
      )}
    </section>
  );
}

export function AppRoutes() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Navigate to="/projects" replace />} />
        <Route path="/projects" element={<ProjectsRoute />} />
        <Route path="/projects/:projectId" element={<ProjectWorkspacePlaceholder />} />
      </Routes>
    </AppShell>
  );
}