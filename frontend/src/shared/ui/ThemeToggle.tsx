import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@shared/lib';

interface ThemeToggleProps {
  /** Use compact icon-only mode when space is tight (e.g., mobile header). */
  iconOnly?: boolean;
}

export function ThemeToggle({ iconOnly = false }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const nextLabel = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={nextLabel}
      title={nextLabel}
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-fg transition hover:bg-bg"
    >
      {isDark ? (
        <Sun className="h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
      )}
      {!iconOnly && <span>{isDark ? 'Light' : 'Dark'}</span>}
    </button>
  );
}