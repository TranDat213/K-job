'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { authApi } from '@/lib/api';
import { AuthCard } from '@/components/layout/auth-card';
import { Alert, Button, Field, Input, PasswordInput } from '@/components/ui';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await authApi.register({ name, email, password, phone: phone || undefined });
      router.push('/login');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Đăng ký thất bại. Vui lòng kiểm tra lại thông tin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Tạo tài khoản mới"
      subtitle="Bắt đầu quản lý công việc KOC chuyên nghiệp ngay hôm nay"
      footer={
        <>
          <span className="text-muted-foreground">Đã có tài khoản? </span>
          <Link href="/login" className="font-semibold text-primary hover:text-primary-hover transition-colors">
            Đăng nhập tại đây
          </Link>
        </>
      }
    >
      {error && <Alert className="mb-6">{error}</Alert>}

      <form className="space-y-5" onSubmit={handleSubmit}>
        <Field label="Họ và tên" htmlFor="name">
          <Input
            id="name"
            name="name"
            size="lg"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nguyễn Văn A"
          />
        </Field>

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

        <Field label="Số điện thoại (Không bắt buộc)" htmlFor="phone">
          <Input
            id="phone"
            name="phone"
            type="tel"
            size="lg"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="0912345678"
          />
        </Field>

        <Field label="Mật khẩu" htmlFor="password">
          <PasswordInput
            id="password"
            name="password"
            size="lg"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Tối thiểu 8 ký tự, 1 chữ, 1 số"
          />
        </Field>

        <div className="pt-2">
          <Button type="submit" size="lg" disabled={loading} className="w-full">
            {loading ? 'Đang tạo tài khoản...' : 'Đăng ký ngay'}
          </Button>
        </div>
      </form>
    </AuthCard>
  );
}
