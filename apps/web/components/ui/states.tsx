import { cn } from '@/lib/utils';

export function Spinner({ className }: { className?: string }) {
  return (
    <div className={cn('w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin', className)} />
  );
}

export function LoadingState({ label = 'Đang tải...', className }: { label?: string; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-16 gap-3', className)}>
      <Spinner />
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
  action,
  className,
}: {
  message: string;
  onRetry?: () => void;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-16 text-center px-6', className)}>
      <div className="w-14 h-14 rounded-2xl bg-destructive/20 flex items-center justify-center text-2xl mb-3">⚠️</div>
      <p className="text-sm font-medium text-destructive-foreground">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="mt-3 text-xs font-semibold text-primary hover:underline cursor-pointer">
          Thử lại
        </button>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  compact,
  className,
}: {
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center px-6',
        compact ? 'py-8' : 'py-16',
        className,
      )}
    >
      {icon && (
        <div
          className={cn(
            'rounded-2xl bg-muted flex items-center justify-center',
            compact ? 'w-12 h-12 text-xl mb-3' : 'w-16 h-16 text-3xl mb-4',
          )}
        >
          {icon}
        </div>
      )}
      <p className={cn('font-semibold text-foreground', compact ? 'text-sm' : 'text-base')}>{title}</p>
      {description && <p className="text-sm text-muted-foreground mt-1.5 max-w-sm">{description}</p>}
      {action && <div className="mt-5 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}
