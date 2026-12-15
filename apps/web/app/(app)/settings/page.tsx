import { PageHeader } from '@/components/layout/page-header';
import { Badge, Card, CardHeader } from '@/components/ui';

const SECTIONS = ['Thông tin cá nhân', 'Bảo mật'];

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Cài đặt" description="Quản lý thông tin tài khoản" />
      {SECTIONS.map((title) => (
        <Card key={title}>
          <CardHeader title={title} className="mb-3" />
          <Badge>🚧 Tính năng đang phát triển</Badge>
        </Card>
      ))}
    </>
  );
}
