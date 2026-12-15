'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authApi } from '@/lib/api';
import { AuthCard } from '@/components/layout/auth-card';
import { Alert, Button, Field, Input, PasswordInput } from '@/components/ui';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await authApi.login({ email, password });
      router.push('/dashboard');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Đăng nhập tài khoản"
      subtitle="Hệ thống quản lý công việc và doanh thu dành riêng cho KOC"
      footer={
        <>
          <span className="text-muted-foreground">Chưa có tài khoản? </span>
          <Link href="/register" className="font-semibold text-primary hover:text-primary-hover transition-colors">
            Đăng ký ngay
          </Link>
        </>
      }
    >
      {error && <Alert className="mb-6">{error}</Alert>}

      <form className="space-y-6" onSubmit={handleSubmit}>
        <Field label="Email" htmlFor="email">
          <Input
            id="email"
            name="email"
            type="email"
            size="lg"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
          />
        </Field>

        <Field label="Mật khẩu" htmlFor="password">
          <PasswordInput
            id="password"
            name="password"
            size="lg"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </Field>

        <Button type="submit" size="lg" disabled={loading} className="w-full">
          {loading ? 'Đang xử lý...' : 'Đăng nhập'}
        </Button>
      </form>
    </AuthCard>
  );
}
