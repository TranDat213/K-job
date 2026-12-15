'use client';

import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Form controls — lấy theo ô nhập của trang đăng nhập làm chuẩn.
 * size: lg (trang auth) | md (mặc định) | sm (dòng chỉnh sửa inline)
 */
const SIZES = {
  sm: 'px-3 py-1.5 text-xs rounded-lg',
  md: 'px-3.5 py-2.5 text-sm rounded-xl',
  lg: 'px-4 py-3 sm:text-sm rounded-xl',
} as const;

type ControlSize = keyof typeof SIZES;

export function controlClass(size: ControlSize = 'md', className?: string) {
  return cn(
    'block w-full bg-input border border-input-border shadow-sm text-foreground placeholder-text-muted',
    'focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all',
    'disabled:opacity-60 disabled:cursor-not-allowed',
    SIZES[size],
    className,
  );
}

type WithSize<T> = Omit<T, 'size'> & { size?: ControlSize };

export function Input({ size, className, ...props }: WithSize<React.InputHTMLAttributes<HTMLInputElement>>) {
  return <input className={controlClass(size, className)} {...props} />;
}

export function Textarea({
  size,
  className,
  rows = 3,
  ...props
}: WithSize<React.TextareaHTMLAttributes<HTMLTextAreaElement>>) {
  return <textarea rows={rows} className={controlClass(size, cn('resize-none', className))} {...props} />;
}

export function Select({ size, className, ...props }: WithSize<React.SelectHTMLAttributes<HTMLSelectElement>>) {
  return <select className={controlClass(size, className)} {...props} />;
}

export function PasswordInput({
  size,
  className,
  ...props
}: WithSize<Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'>>) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        type={show ? 'text' : 'password'}
        className={controlClass(size, cn('pr-12', className))}
        {...props}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1 transition-colors cursor-pointer"
        aria-label={show ? 'Ẩn mật khẩu' : 'Hiển thị mật khẩu'}
      >
        {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
      </button>
    </div>
  );
}
