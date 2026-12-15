'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';
import type { AuthUser } from '@/lib/auth-server';
import { Spinner } from '@/components/ui/states';

/**
 * Kiểm tra đăng nhập phía client. Cookie nằm trên domain của API nên
 * server của Next không đọc được khi deploy — phải gọi /auth/me từ trình duyệt.
 */
export function AuthGate({ children }: { children: (user: AuthUser) => React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let cancelled = false;
    authApi
      .getMe()
      .then((res) => {
        if (!cancelled) setUser(res.data.user);
      })
      .catch(() => {
        if (!cancelled) router.replace('/login');
      })
      .finally(() => {
        if (!cancelled) setChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  if (checking) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3">
        <Spinner />
        <span className="text-sm text-muted-foreground">Đang tải...</span>
      </div>
    );
  }

  if (!user) return null;

  return <>{children(user)}</>;
}
