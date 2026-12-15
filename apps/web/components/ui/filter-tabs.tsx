import { cn } from '@/lib/utils';

/** Nhóm nút lọc dạng pill (lọc trạng thái, tab danh mục…). */
export function FilterTabs<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: { value: T; label: React.ReactNode }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div className={cn('flex gap-1.5 flex-wrap', className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cn(
            'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors border cursor-pointer',
            value === o.value
              ? 'bg-primary text-primary-foreground border-primary shadow-sm shadow-primary/20'
              : 'bg-muted text-muted-foreground border-transparent hover:bg-card-border hover:text-foreground',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
