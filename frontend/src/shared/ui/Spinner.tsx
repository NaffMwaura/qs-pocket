interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

const CONTAINER_SIZES = {
  sm: 'h-4 w-4',
  md: 'h-8 w-8',
  lg: 'h-12 w-12',
};

const DOT_SIZES = {
  sm: 'h-1 w-1',
  md: 'h-2 w-2',
  lg: 'h-2.5 w-2.5',
};

const DOT_POSITIONS = [
  'top-0 left-1/2 -translate-x-1/2 opacity-100',
  'right-0 top-1/2 -translate-y-1/2 opacity-75',
  'bottom-0 left-1/2 -translate-x-1/2 opacity-50',
  'left-0 top-1/2 -translate-y-1/2 opacity-25',
];

export function Spinner({ size = 'md', label }: SpinnerProps) {
  return (
    <div className="inline-flex flex-col items-center justify-center gap-2.5" role="status">
      <div className={`relative ${CONTAINER_SIZES[size]} animate-spin`}>
        {DOT_POSITIONS.map((positionClass, index) => (
          <span
            key={index}
            className={`absolute rounded-full bg-primary ${DOT_SIZES[size]} ${positionClass}`}
          />
        ))}
      </div>
      {label && <span className="text-sm font-medium text-muted">{label}</span>}
    </div>
  );
}

/**
 * Full-area route/page transition loader used during navigation and lazy route loads.
 */
export function PageLoader({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex min-h-[50vh] w-full items-center justify-center">
      <Spinner size="lg" label={label} />
    </div>
  );
}