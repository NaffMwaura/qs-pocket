// frontend/src/app/AppShell.tsx
import { useEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { PageLoader, ThemeToggle } from '@shared/ui';

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [isNavigating, setIsNavigating] = useState(false);

  // Brief route-transition spinner so page changes feel responsive and clear
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsNavigating(true);
    const timer = window.setTimeout(() => setIsNavigating(false), 1500);
    return () => window.clearTimeout(timer);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 transition-colors duration-150 dark:bg-zinc-950 dark:text-zinc-100">
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/90">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-amber-600 text-xs font-bold text-white">
              QS
            </span>
            <span className="text-sm font-semibold tracking-tight">QS Pocket</span>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {isNavigating ? <PageLoader /> : children}
      </main>
    </div>
  );
}