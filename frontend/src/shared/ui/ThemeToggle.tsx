import { useTheme } from '@shared/lib';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-2 text-sm font-medium text-fg transition hover:bg-bg"
    >
      <span className="h-2.5 w-2.5 rounded-full bg-primary" />
      {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
    </button>
  );
}