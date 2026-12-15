'use client';

import { AuthGate } from '@/components/layout/auth-gate';
import { AppShell } from '@/components/layout/app-shell';

/** Layout chung cho mọi trang cần đăng nhập. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <AuthGate>{(user) => <AppShell user={user}>{children}</AppShell>}</AuthGate>;
}
