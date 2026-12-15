export {
  createProject,
  getProjectById,
  listActiveProjects,
  softDeleteProject,
} from './data/projectRepo';
export {
  DEFAULT_CURRENCY,
  DEFAULT_RETENTION_BPS,
  normalizeProjectInput,
  type CreateProjectInput,
} from './domain/projectRules';
export { useProject, useProjects } from './hooks/useProjects';
export { ProjectsPage } from './ui/ProjectsPage';