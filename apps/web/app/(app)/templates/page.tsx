'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Pencil, Trash2 } from 'lucide-react';
import { templatesApi, JobTemplate } from '@/lib/api';
import { cn } from '@/lib/utils';
import { JOB_TYPE_LABELS } from '@/constants';
import { PageHeader } from '@/components/layout/page-header';
import { TemplateFormDialog } from '@/components/templates/template-form-dialog';
import {
  Badge,
  Button,
  buttonVariants,
  Card,
  EmptyState,
  ErrorState,
  FilterTabs,
  LoadingState,
} from '@/components/ui';

type Tab = 'ALL' | 'SYSTEM' | 'USER';

export default function TemplatesPage() {
  const router = useRouter();
  const [templates, setTemplates] = useState<JobTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<JobTemplate | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [copying, setCopying] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('ALL');

  const load = async () => {
    try {
      setError('');
      const res = await templatesApi.getAll();
      setTemplates(res.data);
    } catch (e: any) {
      setError(e.message || 'Không thể tải danh sách mẫu');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };
  const openEdit = (t: JobTemplate) => {
    setEditing(t);
    setDialogOpen(true);
  };
  const closeDialog = () => {
    setDialogOpen(false);
    setEditing(null);
  };

  const handleSaved = (t: JobTemplate) => {
    setTemplates((prev) => (prev.some((x) => x.id === t.id) ? prev.map((x) => (x.id === t.id ? t : x)) : [t, ...prev]));
    closeDialog();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Xoá mẫu việc này?')) return;
    setDeleting(id);
    try {
      await templatesApi.remove(id);
      setTemplates((prev) => prev.filter((t) => t.id !== id));
    } catch (e: any) {
      alert(e.message || 'Xoá thất bại');
    } finally {
      setDeleting(null);
    }
  };

  const handleCopy = async (id: string) => {
    setCopying(id);
    try {
      const res = await templatesApi.copy(id);
      setTemplates((prev) => [res.data, ...prev]);
      router.push(`/templates/${res.data.id}`);
    } catch (e: any) {
      alert(e.message || 'Sao chép thất bại');
    } finally {
      setCopying(null);
    }
  };

  const systemCount = templates.filter((t) => t.scope === 'SYSTEM').length;
  const userCount = templates.length - systemCount;
  const filteredTemplates = activeTab === 'ALL' ? templates : templates.filter((t) => t.scope === activeTab);

  const tabs: { value: Tab; label: string }[] = [
    { value: 'ALL', label: `Tất cả (${templates.length})` },
    { value: 'SYSTEM', label: `🏢 Mẫu hệ thống (${systemCount})` },
    { value: 'USER', label: `👤 Mẫu của tôi (${userCount})` },
  ];

  return (
    <>
      <PageHeader
        title="Mẫu công việc"
        description="Sử dụng các quy trình chuẩn hoặc tự tạo mẫu việc riêng để tự động hóa sinh tasks cho Job"
        actions={<Button onClick={openCreate}>+ Tạo mẫu việc riêng</Button>}
      />

      <FilterTabs options={tabs} value={activeTab} onChange={setActiveTab} />

      {loading ? (
        <Card padded={false}>
          <LoadingState />
        </Card>
      ) : error ? (
        <Card padded={false}>
          <ErrorState message={error} onRetry={load} />
        </Card>
      ) : filteredTemplates.length === 0 ? (
        <Card padded={false}>
          <EmptyState
            icon="📋"
            title="Không có mẫu việc nào"
            description={
              activeTab === 'USER'
                ? 'Bạn chưa tạo mẫu việc riêng nào. Bạn có thể tự tạo hoặc sao chép từ Mẫu hệ thống.'
                : 'Chưa có mẫu nào trong danh mục này.'
            }
            action={<Button onClick={openCreate}>+ Tạo mẫu mới</Button>}
          />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTemplates.map((t) => {
            const isSystem = t.scope === 'SYSTEM';
            const taskCount = t._count?.templateTasks ?? 0;
            return (
              <Card
                key={t.id}
                className={cn(
                  'flex flex-col gap-3 transition-all',
                  isSystem ? 'border-primary/20 hover:border-primary/50' : 'hover:border-primary/30',
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-xl shrink-0">
                      {isSystem ? '🏢' : '👤'}
                    </div>
                    <Badge className={isSystem ? 'bg-soft-sage/60 text-soft-sage-foreground' : undefined}>
                      {isSystem ? 'Hệ thống' : 'Mẫu của tôi'}
                    </Badge>
                  </div>

                  {!isSystem && (
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(t)} title="Sửa tên / mô tả">
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="danger"
                        size="icon"
                        onClick={() => handleDelete(t.id)}
                        disabled={deleting === t.id}
                        title="Xoá mẫu này"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="font-semibold text-foreground line-clamp-1">{t.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    {t.jobType && (
                      <Badge className="bg-pale-pink/50 text-pale-pink-foreground">
                        {JOB_TYPE_LABELS[t.jobType] ?? t.jobType}
                      </Badge>
                    )}
                    <span className="text-xs text-muted-foreground">{taskCount} tasks</span>
                  </div>
                </div>

                {t.description ? (
                  <p className="text-xs text-muted-foreground bg-muted/60 rounded-lg px-2.5 py-1.5 line-clamp-2">
                    {t.description}
                  </p>
                ) : (
                  <p className="text-xs text-text-muted italic">Chưa có mô tả</p>
                )}

                <div className="mt-auto pt-3 border-t border-card-border flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <Link href={`/jobs/new?templateId=${t.id}`} className={buttonVariants({ size: 'sm', className: 'flex-1' })}>
                      🚀 Dùng mẫu này
                    </Link>
                    {isSystem && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleCopy(t.id)}
                        disabled={copying === t.id}
                        title="Sao chép thành mẫu riêng để chỉnh sửa"
                      >
                        {copying === t.id ? 'Đang sao chép...' : 'Tùy chỉnh (Copy)'}
                      </Button>
                    )}
                  </div>
                  <Link
                    href={`/templates/${t.id}`}
                    className="self-end text-xs text-primary hover:underline font-medium"
                  >
                    {isSystem ? 'Xem danh sách tasks →' : 'Quản lý & sửa tasks →'}
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {dialogOpen && <TemplateFormDialog editing={editing} onClose={closeDialog} onSaved={handleSaved} />}
    </>
  );
}
