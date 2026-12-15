import { cn } from '@/lib/utils';

/**
 * Button styles — lấy theo nút "Đăng nhập" làm chuẩn.
 * Dùng `buttonVariants()` khi cần style cho <Link>.
 */
const VARIANTS = {
  primary:
    'bg-primary text-primary-foreground shadow-md shadow-primary/20 hover:bg-primary-hover active:bg-primary-active',
  secondary: 'bg-muted text-foreground hover:bg-card-border',
  outline: 'bg-card border border-card-border text-foreground shadow-sm hover:bg-muted',
  soft: 'bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20',
  ghost: 'text-muted-foreground hover:bg-muted hover:text-foreground',
  danger: 'text-muted-foreground hover:bg-destructive/20 hover:text-destructive-foreground',
} as const;

const SIZES = {
  sm: 'px-3 py-1.5 text-xs rounded-lg gap-1.5',
  md: 'px-4 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-4 py-3.5 text-sm rounded-xl gap-2',
  icon: 'p-2 text-sm rounded-xl',
} as const;

export type ButtonVariant = keyof typeof VARIANTS;
export type ButtonSize = keyof typeof SIZES;

export function buttonVariants({
  variant = 'primary',
  size = 'md',
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) {
  return cn(
    'inline-flex items-center justify-center font-semibold whitespace-nowrap transition-all cursor-pointer',
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

export function Button({
  variant,
  size,
  className,
  type = 'button',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  return <button type={type} className={buttonVariants({ variant, size, className })} {...props} />;
}
