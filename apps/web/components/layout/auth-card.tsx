import { Card } from '@/components/ui/card';

/** Tiêu đề + khung form của trang auth. */
export function AuthCard({
  title,
  subtitle,
  footer,
  children,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <>
      <h2 className="mt-6 text-center text-3xl font-extrabold tracking-tight text-foreground">{title}</h2>
      {subtitle && <p className="mt-2 text-center text-sm text-muted-foreground">{subtitle}</p>}
      <Card padded={false} className="mt-8 py-8 px-4 sm:px-10 rounded-none sm:rounded-2xl">
        {children}
        {footer && <div className="mt-6 text-center text-sm">{footer}</div>}
      </Card>
    </>
  );
}
