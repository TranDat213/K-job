import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

const VARIANTS = {
  error: { box: 'bg-destructive/15 border-destructive/30 text-destructive-foreground', Icon: AlertCircle },
  success: { box: 'bg-success border-soft-sage-foreground/15 text-success-foreground', Icon: CheckCircle2 },
  warning: { box: 'bg-warning/60 border-warning-foreground/15 text-warning-foreground', Icon: AlertCircle },
  info: { box: 'bg-primary/10 border-primary/20 text-foreground', Icon: Info },
} as const;

/** Hộp thông báo — theo kiểu banner lỗi của trang đăng nhập. */
export function Alert({
  variant = 'error',
  action,
  className,
  children,
}: {
  variant?: keyof typeof VARIANTS;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  const { box, Icon } = VARIANTS[variant];
  return (
    <div className={cn('border rounded-xl p-4 text-sm flex items-start gap-3', box, className)}>
      <Icon className="w-5 h-5 shrink-0" />
      <div className="flex-1 min-w-0">{children}</div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
