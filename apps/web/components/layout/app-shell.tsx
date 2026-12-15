'use client';

import { useState } from 'react';
import { Menu } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import type { AuthUser } from '@/lib/auth-server';
import { BackgroundGlows } from './background-glows';
import { Sidebar } from './sidebar';

/**
 * Khung chung cho mọi trang sau đăng nhập: sidebar + header + vùng nội dung.
 * Nội dung luôn được canh giữa với cùng một độ rộng tối đa.
 */
export function AppShell({ user, children }: { user: AuthUser; children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="relative isolate h-screen flex overflow-hidden">
      <BackgroundGlows />

      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:w-60 shrink-0 flex-col bg-card/80 backdrop-blur-md border-r border-card-border">
        <Sidebar user={user} />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] bg-card border-r border-card-border flex flex-col shadow-2xl">
            <Sidebar user={user} onClose={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 shrink-0 flex items-center justify-between px-4 sm:px-6 bg-card/80 backdrop-blur-md border-b border-card-border">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="p-2 -ml-2 rounded-xl text-foreground hover:bg-muted md:hidden transition-colors"
              aria-label="Mở menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <p className="text-xs sm:text-sm text-muted-foreground">{formatDate(new Date())}</p>
          </div>
          <p className="text-xs sm:text-sm font-medium text-foreground truncate ml-2">
            Xin chào, {user.name.split(' ').pop()} 👋
          </p>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
