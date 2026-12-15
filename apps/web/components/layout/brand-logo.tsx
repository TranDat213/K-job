import { cn } from '@/lib/utils';

const SIZES = {
  sm: { box: 'w-9 h-9 rounded-xl text-base shadow-sm', text: 'text-lg' },
  lg: { box: 'w-11 h-11 rounded-2xl text-xl shadow-md', text: 'text-2xl' },
} as const;

/** Logo "K" + tên ứng dụng — dùng chung cho sidebar và trang auth. */
export function BrandLogo({ size = 'sm', className }: { size?: keyof typeof SIZES; className?: string }) {
  const s = SIZES[size];
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <div
        className={cn(
          'bg-gradient-to-tr from-primary to-primary-soft flex items-center justify-center font-bold text-white shadow-primary/25',
          s.box,
        )}
      >
        K
      </div>
      <span className={cn('font-extrabold tracking-tight text-foreground', s.text)}>KOC Manager</span>
    </div>
  );
}
