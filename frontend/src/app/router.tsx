import { Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { ProjectsPage, useProject } from '../modules/projects';
import { PageLoader } from '../shared/ui';
import { AppShell } from './AppShell';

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

  if (project === undefined) {
    return <PageLoader label="Opening project workspace..." />;
  }

  return (
    <section className="space-y-4">
      <button
        type="button"
        onClick={() => navigate('/projects')}
        className="text-xs font-medium text-amber-600 hover:underline dark:text-amber-400"
      >
        ← Back to Projects
      </button>

      <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
        <h1 className="text-xl font-bold tracking-tight">{project.name}</h1>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          {project.location ?? 'No location'} · {project.currency} · Retention:{' '}
          {(project.retentionBps / 100).toFixed(2)}%
        </p>
        <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-300">
          BOQ & Measurement tabs coming right next in Sprint 1.
        </p>
      </div>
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