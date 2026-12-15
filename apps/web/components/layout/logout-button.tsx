'use client';

import { LogOut } from 'lucide-react';
import { authApi } from '@/lib/api';

export function LogoutButton() {
  async function handleLogout() {
    try {
      await authApi.logout();
    } finally {
      window.location.href = '/login';
    }
  }

  return (
    <button
      type="button"
      title="Đăng xuất"
      aria-label="Đăng xuất"
      onClick={handleLogout}
      className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive-foreground hover:bg-destructive/20 transition-colors cursor-pointer"
    >
      <LogOut className="w-4 h-4" />
    </button>
  );
}
