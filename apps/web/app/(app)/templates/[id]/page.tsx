'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Pencil, Trash2 } from 'lucide-react';
import { templatesApi, JobTemplateDetail, TemplateTask, CreateTemplateTaskPayload } from '@/lib/api';
import { JOB_TYPE_LABELS } from '@/constants';
import { PageHeader } from '@/components/layout/page-header';
import { TemplateFormDialog } from '@/components/templates/template-form-dialog';
import {
  Alert,
  Badge,
  Button,
  buttonVariants,
  Card,
  CardHeader,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
} from '@/components/ui';

// ─────────────────────────────────────────────────────────────────
// Inline editable task row
// ─────────────────────────────────────────────────────────────────
function TaskRow({
  task,
  isReadOnly,
  onUpdate,
  onDelete,
}: {
  task: TemplateTask;
  isReadOnly?: boolean;
  onUpdate: (id: string, data: Partial<CreateTemplateTaskPayload>) => Promise<void>;
  onDelete: (id: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [days, setDays] = useState(task.daysBeforePost);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!title.trim()) return;
    setSaving(true);
    await onUpdate(task.id, { title: title.trim(), daysBeforePost: days });
    setSaving(false);
    setEditing(false);
  };

  const cancel = () => {
    setTitle(task.title);
    setDays(task.daysBeforePost);
    setEditing(false);
  };

  const order = (
    <span className="w-6 text-center text-xs text-muted-foreground font-mono shrink-0">{task.order + 1}</span>
  );

  if (editing && !isReadOnly) {
    return (
      <li className="flex flex-col sm:flex-row sm:items-center gap-2 p-3 bg-muted/40 rounded-xl border border-input-border">
        {order}
        <Input
          size="sm"
          autoFocus
          className="sm:flex-1"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && cancel()}
        />
        <div className="flex items-center gap-1.5 shrink-0">
          <Input
            size="sm"
            type="number"
            min="0"
            max="365"
            className="w-16 text-center"
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
          />
          <span className="text-xs text-muted-foreground whitespace-nowrap">ngày trước</span>
        </div>
        <div className="flex gap-1">
          <Button size="sm" onClick={save} disabled={saving}>
            {saving ? '...' : 'Lưu'}
          </Button>
          <Button size="sm" variant="secondary" onClick={cancel}>
            Huỷ
          </Button>
        </div>
      </li>
    );
  }

  return (
    <li className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/40 transition-colors group">
      {order}
      <p className="flex-1 text-sm text-foreground truncate">{task.title}</p>
      <div className="flex items-center gap-2 shrink-0">
        {task.daysBeforePost > 0 && (
          <Badge className="bg-warning/60 text-warning-foreground">{task.daysBeforePost}d trước</Badge>
        )}
        {task.isRequired && <Badge className="bg-pale-pink/50 text-pale-pink-foreground">Bắt buộc</Badge>}
      </div>
      {!isReadOnly && (
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button variant="ghost" size="icon" onClick={() => setEditing(true)} title="Sửa">
            <Pencil className="w-3.5 h-3.5" />
          </Button>
          <Button variant="danger" size="icon" onClick={() => onDelete(task.id)} title="Xoá">
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      )}
    </li>
  );
}

// ─────────────────────────────────────────────────────────────────
// Main page
// ─────────────────────────────────────────────────────────────────
export default function TemplateDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [template, setTemplate] = useState<JobTemplateDetail | null>(null);
  const [tasks, setTasks] = useState<TemplateTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copying, setCopying] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deletingTemplate, setDeletingTemplate] = useState(false);

  // Quick add
  const [newTitle, setNewTitle] = useState('');
  const [newDays, setNewDays] = useState(0);
  const [adding, setAdding] = useState(false);

  const load = useCallback(async () => {
    try {
      setError('');
      const res = await templatesApi.getOne(id);
      setTemplate(res.data);
      setTasks(res.data.templateTasks ?? []);
    } catch (e: any) {
      setError(e.message || 'Không thể tải mẫu');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDeleteTemplate = async () => {
    if (!confirm('Bạn có chắc muốn xoá mẫu việc này? Thao tác không thể hoàn tác.')) return;
    setDeletingTemplate(true);
    try {
      await templatesApi.remove(id);
      router.push('/templates');
    } catch (e: any) {
      alert(e.message || 'Xoá mẫu việc thất bại');
      setDeletingTemplate(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setAdding(true);
    try {
      const res = await templatesApi.createTask(id, {
        title: newTitle.trim(),
        order: tasks.length,
        daysBeforePost: newDays,
        isRequired: true,
      });
      setTasks((prev) => [...prev, res.data]);
      setNewTitle('');
      setNewDays(0);
    } catch {
      /* ignore */
    } finally {
      setAdding(false);
    }
  };

  const handleUpdate = async (taskId: string, data: Partial<CreateTemplateTaskPayload>) => {
    try {
      const res = await templatesApi.updateTask(taskId, data);
      setTasks((prev) => prev.map((t) => (t.id === taskId ? res.data : t)));
    } catch {
      /* ignore */
    }
  };

  const handleDelete = async (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    try {
      await templatesApi.removeTask(taskId);
    } catch {
      load();
    }
  };

  const handleCopy = async () => {
    setCopying(true);
    try {
      const res = await templatesApi.copy(id);
      router.push(`/templates/${res.data.id}`);
    } catch (e: any) {
      alert(e.message || 'Sao chép thất bại');
    } finally {
      setCopying(false);
    }
  };

  if (loading) return <LoadingState className="py-24" />;

  if (error || !template)
    return (
      <ErrorState
        message={error || 'Không tìm thấy mẫu'}
        action={
          <Link href="/templates" className={buttonVariants({ variant: 'secondary' })}>
            ← Quay lại
          </Link>
        }
      />
    );

  const isReadOnly = template.scope === 'SYSTEM';

  return (
    <>
      <PageHeader
        backHref="/templates"
        backLabel="Mẫu việc"
        title={template.name}
        badge={
          <Badge className={isReadOnly ? 'bg-soft-sage/60 text-soft-sage-foreground' : undefined}>
            {isReadOnly ? '🏢 Mẫu hệ thống' : '👤 Mẫu của tôi'}
          </Badge>
        }
        description={[template.jobType && (JOB_TYPE_LABELS[template.jobType] ?? template.jobType), `${tasks.length} tasks`]
          .filter(Boolean)
          .join(' · ')}
        actions={
          <>
            <Link href={`/jobs/new?templateId=${template.id}`} className={buttonVariants({ size: 'sm' })}>
              🚀 Dùng tạo Job
            </Link>
            {isReadOnly ? (
              <Button variant="soft" size="sm" onClick={handleCopy} disabled={copying}>
                {copying ? 'Đang sao chép...' : 'Tùy chỉnh (Tạo bản sao)'}
              </Button>
            ) : (
              <>
                <Button variant="outline" size="sm" onClick={() => setEditDialogOpen(true)}>
                  <Pencil className="w-3.5 h-3.5" /> Sửa mẫu
                </Button>
                <Button
                  variant="danger"
                  size="icon"
                  disabled={deletingTemplate}
                  onClick={handleDeleteTemplate}
                  title="Xoá mẫu việc"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </>
            )}
          </>
        }
      />

      {isReadOnly && (
        <Alert
          variant="info"
          action={
            <button
              onClick={handleCopy}
              disabled={copying}
              className="text-primary hover:underline font-semibold whitespace-nowrap text-xs cursor-pointer"
            >
              Tạo bản sao ↗
            </button>
          }
        >
          Đây là mẫu chuẩn của hệ thống (chế độ chỉ xem). Để tùy biến danh sách task theo nhu cầu riêng, hãy tạo bản
          sao.
        </Alert>
      )}

      {template.description && (
        <p className="text-sm text-muted-foreground bg-muted px-4 py-3 rounded-xl">{template.description}</p>
      )}

      <Alert variant="success">
        <strong>Cách hoạt động:</strong> Khi tạo job với mẫu này, mỗi task sẽ có ngày hạn = Ngày đăng − số ngày trước.
        Ví dụ: &quot;3 ngày trước&quot; + ngày đăng 10/9 → hạn 7/9.
      </Alert>

      <Card>
        <CardHeader title="Danh sách tasks trong mẫu" />

        {tasks.length === 0 ? (
          <EmptyState
            compact
            title={isReadOnly ? 'Mẫu này chưa có task nào.' : 'Chưa có task nào. Thêm task đầu tiên bên dưới.'}
          />
        ) : (
          <ul className="space-y-1">
            {tasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                isReadOnly={isReadOnly}
                onUpdate={handleUpdate}
                onDelete={handleDelete}
              />
            ))}
          </ul>
        )}

        {!isReadOnly ? (
          <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-2 pt-4 mt-3 border-t border-card-border">
            <Input
              className="sm:flex-1"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Tên task mới..."
            />
            <div className="flex items-center gap-1.5 shrink-0">
              <Input
                type="number"
                min="0"
                max="365"
                className="w-20 text-center"
                value={newDays}
                onChange={(e) => setNewDays(Number(e.target.value))}
                title="Số ngày trước ngày đăng"
              />
              <span className="text-xs text-muted-foreground whitespace-nowrap">ngày trước</span>
            </div>
            <Button type="submit" disabled={adding || !newTitle.trim()}>
              {adding ? '...' : '+ Thêm'}
            </Button>
          </form>
        ) : (
          <p className="text-xs text-muted-foreground text-center pt-4 mt-3 border-t border-card-border italic">
            🔒 Mẫu hệ thống được khóa chỉnh sửa trực tiếp. Bấm &quot;Tùy chỉnh (Tạo bản sao)&quot; ở trên để sửa.
          </p>
        )}
      </Card>

      {editDialogOpen && (
        <TemplateFormDialog
          editing={template}
          onClose={() => setEditDialogOpen(false)}
          onSaved={(updated) => {
            setTemplate((prev) => (prev ? { ...prev, ...updated } : prev));
            setEditDialogOpen(false);
          }}
        />
      )}
    </>
  );
}
