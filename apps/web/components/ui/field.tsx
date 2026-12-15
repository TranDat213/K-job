import { cn } from '@/lib/utils';

/** Label + control + hint, theo kiểu nhãn của trang đăng nhập. */
export function Field({
  label,
  htmlFor,
  required,
  hint,
  className,
  children,
}: {
  label: React.ReactNode;
  htmlFor?: string;
  required?: boolean;
  hint?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="block text-sm font-medium text-foreground">
        {label} {required && <span className="text-primary">*</span>}
      </label>
      <div className="mt-1.5">{children}</div>
      {hint && <p className={cn('mt-1.5 text-xs text-muted-foreground')}>{hint}</p>}
    </div>
  );
}
