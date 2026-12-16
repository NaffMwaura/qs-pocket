interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

const SIZE_CLASSES = {
  sm: 'h-4 w-4 border-2',
  md: 'h-8 w-8 border-[3px]',
  lg: 'h-11 w-11 border-4',
};

export function Spinner({ size = 'md', label }: SpinnerProps) {
  return (
    <div className="inline-flex flex-col items-center justify-center gap-2" role="status">
      <span
        className={`${SIZE_CLASSES[size]} animate-spin rounded-full border-zinc-300 border-t-amber-600 dark:border-zinc-700 dark:border-t-amber-400`}
      />
      {label && (
        <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">{label}</span>
      )}
    </div>
  );
}

/**
 * Full-area route/page transition loader used during navigation and lazy route loads.
 */
export function PageLoader({ label = 'Loading workspace...' }: { label?: string }) {
  return (
    <div className="flex min-h-[50vh] w-full items-center justify-center">
      <Spinner size="lg" label={label} />
    </div>
  );
}