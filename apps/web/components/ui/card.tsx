import { cn } from '@/lib/utils';

/** Card — cùng style với khung form trang đăng nhập. */
export function Card({
  className,
  padded = true,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { padded?: boolean }) {
  return (
    <div
      className={cn(
        'bg-card border border-card-border rounded-2xl shadow-lg shadow-black/5',
        padded && 'p-5 sm:p-6',
        className,
      )}
      {...props}
    />
  );
}

/** Tiêu đề section bên trong Card: icon + title + count, action ở bên phải. */
export function CardHeader({
  title,
  icon,
  meta,
  action,
  className,
}: {
  title: React.ReactNode;
  icon?: React.ReactNode;
  meta?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex items-center justify-between gap-3 mb-4', className)}>
      <h2 className="text-base font-bold text-foreground flex items-center gap-2 min-w-0">
        {icon && <span className="shrink-0">{icon}</span>}
        <span className="truncate">{title}</span>
        {meta && <span className="text-xs font-normal text-muted-foreground shrink-0">{meta}</span>}
      </h2>
      {action && <div className="shrink-0 flex items-center gap-2">{action}</div>}
    </div>
  );
}
