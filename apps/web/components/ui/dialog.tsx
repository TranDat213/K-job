'use client';

import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

const WIDTHS = {
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
} as const;

/**
 * Modal dùng chung (native <dialog>). Mount = mở, unmount = đóng.
 * Header (title/description/nút đóng) và footer cố định, body cuộn được.
 */
export function Dialog({
  title,
  description,
  icon,
  onClose,
  footer,
  width = 'md',
  children,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  onClose: () => void;
  footer?: React.ReactNode;
  width?: keyof typeof WIDTHS;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    el?.showModal();
    return () => el?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className={cn(
        'backdrop:bg-black/50 backdrop:backdrop-blur-sm m-auto p-0 w-[calc(100%-2rem)]',
        'bg-card border border-card-border rounded-2xl shadow-2xl',
        WIDTHS[width],
      )}
    >
      <div className="flex flex-col max-h-[90vh]">
        <div className="flex items-start justify-between gap-3 px-6 pt-6 pb-4 border-b border-card-border">
          <div className="flex items-center gap-3 min-w-0">
            {icon && (
              <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                {icon}
              </div>
            )}
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-foreground">{title}</h2>
              {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="px-6 py-5 overflow-y-auto flex-1 space-y-4">{children}</div>
        {footer && (
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-card-border bg-muted/40 rounded-b-2xl">
            {footer}
          </div>
        )}
      </div>
    </dialog>
  );
}
