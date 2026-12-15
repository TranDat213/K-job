import { cn } from '@/lib/utils';
import { JOB_STATUS_STYLES } from '@/constants';

export function Badge({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap bg-muted text-muted-foreground',
        className,
      )}
      {...props}
    />
  );
}

export function JobStatusBadge({ status, className }: { status: string; className?: string }) {
  const st = JOB_STATUS_STYLES[status] ?? { label: status, className: '' };
  return <Badge className={cn(st.className, className)}>{st.label}</Badge>;
}
