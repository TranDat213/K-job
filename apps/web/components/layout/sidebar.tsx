'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { AuthUser } from '@/lib/auth-server';
import { BrandLogo } from './brand-logo';
import { LogoutButton } from './logout-button';

export const NAV_ITEMS = [
  { href: '/dashboard', label: 'Tổng quan', icon: '🏠' },
  { href: '/jobs', label: 'Công việc', icon: '💼' },
  { href: '/brands', label: 'Nhãn hàng', icon: '🏷️' },
  { href: '/templates', label: 'Mẫu việc', icon: '📋' },
  { href: '/payments', label: 'Thanh toán', icon: '💰' },
  { href: '/settings', label: 'Cài đặt', icon: '⚙️' },
];

function initialsOf(name: string) {
  return name
    .split(' ')
    .map((w) => w[0])
    .slice(-2)
    .join('')
    .toUpperCase();
}

export function Sidebar({ user, onClose }: { user: AuthUser; onClose?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="h-full flex flex-col">
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-card-border shrink-0">
        <Link href="/dashboard" onClick={onClose}>
          <BrandLogo />
        </Link>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors md:hidden"
            aria-label="Đóng menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                active
                  ? 'bg-primary/10 text-primary font-semibold'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User block */}
      <div className="p-3 border-t border-card-border shrink-0">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-muted">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-primary-soft flex items-center justify-center text-white text-xs font-bold shrink-0">
            {initialsOf(user.name)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">{user.name}</p>
            <p className="text-xs text-muted-foreground truncate">{user.email}</p>
          </div>
          <LogoutButton />
        </div>
      </div>
    </div>
  );
}
