'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Pencil, Trash2 } from 'lucide-react';
import {
  jobsApi,
  tasksApi,
  paymentsApi,
  JobDetail,
  JobTask,
  JobNote,
  JobAttachment,
  PaymentFull,
  CreatePaymentPayload,
} from '@/lib/api';
import { cn, formatCurrency, formatDate, isPast } from '@/lib/utils';
import {
  JOB_STATUS_OPTIONS,
  JOB_TYPE_OPTIONS,
  JOB_TYPE_LABELS,
  PAYMENT_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
} from '@/constants';
import { PageHeader } from '@/components/layout/page-header';
import {
  Alert,
  Button,
  buttonVariants,
  Card,
  CardHeader,
  Dialog,
  EmptyState,
  ErrorState,
  Field,
  Input,
  JobStatusBadge,
  LoadingState,
  Select,
  Table,
  TBody,
  Td,
  Th,
  THead,
  Textarea,
} from '@/components/ui';

// ─────────────────────────────────────────────────────────────────
// Payment Dialog
// ─────────────────────────────────────────────────────────────────
function PaymentDialog({
  jobId,
  initialExpectedDate,
  initialPayment,
  onClose,
  onSaved,
}: {
  jobId: string;
  initialExpectedDate?: string | null;
  initialPayment?: PaymentFull | null;
  onClose: () => void;
  onSaved: (p: PaymentFull) => void;
}) {
  const [form, setForm] = useState<CreatePaymentPayload>({
    amount: initialPayment ? Number(initialPayment.amount) : 0,
    currency: initialPayment?.currency || 'VND',
    status: initialPayment?.status || 'PENDING',
    paymentMethod: initialPayment?.paymentMethod || 'BANK_TRANSFER',
    expectedDate: (initialPayment?.expectedDate ?? initialExpectedDate)?.slice(0, 10) || undefined,
    paidDate: initialPayment?.paidDate ? initialPayment.paidDate.slice(0, 10) : undefined,
    note: initialPayment?.note ?? undefined,
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr('');
    try {
      const res = initialPayment
        ? await paymentsApi.update(initialPayment.id, form)
        : await paymentsApi.create(jobId, form);
      onSaved(res.data);
    } catch (ex: any) {
      setErr(ex.message || 'Lỗi lưu thông tin thanh toán');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      title={initialPayment ? 'Chỉnh sửa thanh toán' : 'Thêm khoản thanh toán'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Huỷ
          </Button>
          <Button type="submit" form="payment-form" disabled={saving}>
            {saving ? 'Đang lưu...' : initialPayment ? 'Cập nhật' : 'Thêm'}
          </Button>
        </>
      }
    >
      <form id="payment-form" onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
        {err && <Alert className="col-span-2">{err}</Alert>}
        <Field label="Số tiền (VND)" htmlFor="pay-amount" required className="col-span-2">
          <Input
            id="pay-amount"
            type="number"
            required
            min="1"
            step="1000"
            value={form.amount || ''}
            onChange={(e) => setForm((f) => ({ ...f, amount: Number(e.target.value) }))}
          />
        </Field>
        <Field label="Trạng thái" htmlFor="pay-status">
          <Select id="pay-status" value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
            {Object.entries(PAYMENT_STATUS_LABELS).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Hình thức" htmlFor="pay-method">
          <Select
            id="pay-method"
            value={form.paymentMethod}
            onChange={(e) => setForm((f) => ({ ...f, paymentMethod: e.target.value }))}
          >
            {Object.entries(PAYMENT_METHOD_LABELS).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Ngày nhận tiền dự kiến" htmlFor="pay-expected" className="col-span-2">
          <Input
            id="pay-expected"
            type="date"
            value={form.expectedDate ?? ''}
            onChange={(e) => setForm((f) => ({ ...f, expectedDate: e.target.value || undefined }))}
          />
        </Field>
        {form.status === 'PAID' && (
          <Field label="Ngày thực nhận" htmlFor="pay-paid" className="col-span-2">
            <Input
              id="pay-paid"
              type="date"
              value={form.paidDate ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, paidDate: e.target.value || undefined }))}
            />
          </Field>
        )}
        <Field label="Ghi chú" htmlFor="pay-note" className="col-span-2">
          <Input
            id="pay-note"
            value={form.note ?? ''}
            onChange={(e) => setForm((f) => ({ ...f, note: e.target.value || undefined }))}
          />
        </Field>
      </form>
    </Dialog>
  );
}

// ─────────────────────────────────────────────────────────────────
// Edit Job Dialog
// ─────────────────────────────────────────────────────────────────
function EditJobDialog({ job, onClose, onSaved }: { job: JobDetail; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({
    name: job.name,
    jobType: job.jobType || 'PRODUCT_REVIEW',
    status: job.status,
    quantity: job.quantity ? String(job.quantity) : '',
    receivedDate: job.receivedDate ? job.receivedDate.slice(0, 10) : '',
    demoDate: job.demoDate ? job.demoDate.slice(0, 10) : '',
    postDate: job.postDate ? job.postDate.slice(0, 10) : '',
    paymentExpectedDate: job.paymentExpectedDate ? job.paymentExpectedDate.slice(0, 10) : '',
    description: job.description ?? '',
    brief: job.brief ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const set =
    (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr('');
    try {
      await jobsApi.update(job.id, {
        name: form.name.trim(),
        jobType: form.jobType,
        status: form.status,
        quantity: form.quantity ? Number(form.quantity) : undefined,
        receivedDate: form.receivedDate || undefined,
        demoDate: form.demoDate || undefined,
        postDate: form.postDate || undefined,
        paymentExpectedDate: form.paymentExpectedDate || undefined,
        description: form.description.trim() || undefined,
        brief: form.brief.trim() || undefined,
      });
      onSaved();
      onClose();
    } catch (ex: any) {
      setErr(ex.message || 'Lỗi khi cập nhật công việc');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      width="xl"
      title="Chỉnh sửa công việc"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Huỷ
          </Button>
          <Button type="submit" form="edit-job-form" disabled={saving}>
            {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
          </Button>
        </>
      }
    >
      <form id="edit-job-form" onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {err && <Alert className="sm:col-span-2">{err}</Alert>}
        <Field label="Tên công việc" htmlFor="ej-name" required className="sm:col-span-2">
          <Input
            id="ej-name"
            required
            value={form.name}
            onChange={set('name')}
            placeholder="VD: Review kem chống nắng Anessa hè 2026"
          />
        </Field>
        <Field label="Loại công việc" htmlFor="ej-type">
          <Select id="ej-type" value={form.jobType} onChange={set('jobType')}>
            {JOB_TYPE_OPTIONS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Trạng thái" htmlFor="ej-status">
          <Select id="ej-status" value={form.status} onChange={set('status')}>
            {JOB_STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Số lượng video/bài" htmlFor="ej-qty">
          <Input id="ej-qty" type="number" min="1" value={form.quantity} onChange={set('quantity')} placeholder="VD: 1" />
        </Field>
        <Field label="Ngày nhận sản phẩm" htmlFor="ej-received">
          <Input id="ej-received" type="date" value={form.receivedDate} onChange={set('receivedDate')} />
        </Field>
        <Field label="Ngày gửi duyệt nháp" htmlFor="ej-demo">
          <Input id="ej-demo" type="date" value={form.demoDate} onChange={set('demoDate')} />
        </Field>
        <Field label="Ngày đăng bài" htmlFor="ej-post">
          <Input id="ej-post" type="date" value={form.postDate} onChange={set('postDate')} />
        </Field>
        <Field label="Ngày dự kiến nhận tiền" htmlFor="ej-pay" className="sm:col-span-2">
          <Input id="ej-pay" type="date" value={form.paymentExpectedDate} onChange={set('paymentExpectedDate')} />
        </Field>
        <Field label="Mô tả công việc" htmlFor="ej-desc" className="sm:col-span-2">
          <Textarea
            id="ej-desc"
            value={form.description}
            onChange={set('description')}
            placeholder="Ghi chú thêm về chiến dịch hoặc sản phẩm..."
          />
        </Field>
        <Field label="Brief / Yêu cầu chi tiết" htmlFor="ej-brief" className="sm:col-span-2">
          <Textarea
            id="ej-brief"
            value={form.brief}
            onChange={set('brief')}
            placeholder="Yêu cầu từ nhãn hàng, hashtag, kịch bản..."
          />
        </Field>
      </form>
    </Dialog>
  );
}

function InfoItem({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
      <div className="text-sm text-foreground">{children}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// Main page
// ─────────────────────────────────────────────────────────────────
export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [job, setJob] = useState<JobDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Tasks state
  const [tasks, setTasks] = useState<JobTask[]>([]);
  const [quickTitle, setQuickTitle] = useState('');
  const [quickDue, setQuickDue] = useState('');
  const [addingTask, setAddingTask] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTaskTitle, setEditTaskTitle] = useState('');
  const [editTaskDueDate, setEditTaskDueDate] = useState('');
  const [savingTaskId, setSavingTaskId] = useState<string | null>(null);

  // Payments state
  const [payments, setPayments] = useState<PaymentFull[]>([]);
  const [paymentDialog, setPaymentDialog] = useState(false);
  const [editingPayment, setEditingPayment] = useState<PaymentFull | null>(null);

  // Notes state
  const [notes, setNotes] = useState<JobNote[]>([]);
  const [newNoteContent, setNewNoteContent] = useState('');
  const [addingNote, setAddingNote] = useState(false);

  // Attachments state
  const [attachments, setAttachments] = useState<JobAttachment[]>([]);
  const [newAttFileName, setNewAttFileName] = useState('');
  const [newAttFileUrl, setNewAttFileUrl] = useState('');
  const [addingAttachment, setAddingAttachment] = useState(false);

  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      setError('');
      const res = await jobsApi.getOne(id);
      setJob(res.data);
      setTasks(res.data.tasks ?? []);
      setPayments(res.data.payments ?? []);
      setNotes(res.data.notes ?? []);
      setAttachments(res.data.attachments ?? []);
    } catch (e: any) {
      setError(e.message || 'Không thể tải job');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  // ── Status change ────────────────────────────────────────────────
  const handleStatusChange = async (newStatus: string) => {
    if (!job || updatingStatus) return;
    setUpdatingStatus(true);
    try {
      await jobsApi.update(id, { status: newStatus });
      setJob((j) => (j ? { ...j, status: newStatus } : j));
    } catch {
      /* ignore */
    } finally {
      setUpdatingStatus(false);
    }
  };

  // ── Tasks ────────────────────────────────────────────────────────
  const toggleTask = async (task: JobTask) => {
    const next = task.status === 'COMPLETED' ? 'TODO' : 'COMPLETED';
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: next } : t)));
    try {
      await tasksApi.update(task.id, { status: next });
    } catch {
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: task.status } : t)));
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    setAddingTask(true);
    try {
      const res = await tasksApi.create(id, {
        title: quickTitle.trim(),
        dueDate: quickDue || undefined,
        order: tasks.length,
      });
      setTasks((prev) => [...prev, res.data]);
      setQuickTitle('');
      setQuickDue('');
    } catch {
      /* ignore */
    } finally {
      setAddingTask(false);
    }
  };

  const startEditTask = (task: JobTask) => {
    setEditingTaskId(task.id);
    setEditTaskTitle(task.title);
    setEditTaskDueDate(task.dueDate ? task.dueDate.slice(0, 10) : '');
  };

  const handleSaveEditTask = async (taskId: string) => {
    if (!editTaskTitle.trim()) return;
    setSavingTaskId(taskId);
    try {
      const res = await tasksApi.update(taskId, {
        title: editTaskTitle.trim(),
        dueDate: editTaskDueDate || undefined,
      });
      setTasks((prev) => prev.map((t) => (t.id === taskId ? res.data : t)));
      setEditingTaskId(null);
    } catch {
      alert('Không thể cập nhật nhiệm vụ');
    } finally {
      setSavingTaskId(null);
    }
  };

  const removeTask = async (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    try {
      await tasksApi.remove(taskId);
    } catch {
      load(); // revert on error
    }
  };

  // ── Payments ─────────────────────────────────────────────────────
  const updatePaymentStatus = async (paymentId: string, newStatus: string) => {
    try {
      const res = await paymentsApi.update(paymentId, { status: newStatus });
      setPayments((prev) => prev.map((p) => (p.id === paymentId ? res.data : p)));
    } catch {
      /* ignore */
    }
  };

  const handleDeletePayment = async (paymentId: string) => {
    if (!confirm('Bạn có chắc muốn xoá khoản thanh toán này?')) return;
    try {
      await paymentsApi.remove(paymentId);
      setPayments((prev) => prev.filter((p) => p.id !== paymentId));
      load();
    } catch {
      alert('Không thể xoá khoản thanh toán');
    }
  };

  const openPaymentDialog = (p: PaymentFull | null) => {
    setEditingPayment(p);
    setPaymentDialog(true);
  };

  const closePaymentDialog = () => {
    setPaymentDialog(false);
    setEditingPayment(null);
  };

  // ── Delete job ───────────────────────────────────────────────────
  const handleDelete = async () => {
    if (!confirm('Xoá job này? Thao tác không thể hoàn tác.')) return;
    setDeleting(true);
    try {
      await jobsApi.remove(id);
      router.push('/jobs');
    } catch {
      setDeleting(false);
    }
  };

  // ── Notes ────────────────────────────────────────────────────────
  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteContent.trim()) return;
    setAddingNote(true);
    try {
      const res = await jobsApi.addNote(id, newNoteContent.trim());
      setNotes((prev) => [res.data, ...prev]);
      setNewNoteContent('');
    } catch {
      /* ignore */
    } finally {
      setAddingNote(false);
    }
  };

  const removeNote = async (noteId: string) => {
    if (!confirm('Xoá ghi chú này?')) return;
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
    try {
      await jobsApi.removeNote(id, noteId);
    } catch {
      load();
    }
  };

  // ── Attachments ──────────────────────────────────────────────────
  const handleAddAttachment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAttFileUrl.trim()) return;
    const fileName = newAttFileName.trim() || newAttFileUrl.trim().split('/').pop() || 'Tài liệu';
    setAddingAttachment(true);
    try {
      const res = await jobsApi.addAttachment(id, {
        fileName,
        fileUrl: newAttFileUrl.trim(),
        fileType: 'LINK',
      });
      setAttachments((prev) => [res.data, ...prev]);
      setNewAttFileName('');
      setNewAttFileUrl('');
    } catch {
      /* ignore */
    } finally {
      setAddingAttachment(false);
    }
  };

  const removeAttachment = async (attachmentId: string) => {
    if (!confirm('Xoá tệp đính kèm này?')) return;
    setAttachments((prev) => prev.filter((a) => a.id !== attachmentId));
    try {
      await jobsApi.removeAttachment(id, attachmentId);
    } catch {
      load();
    }
  };

  // ─── Render ───────────────────────────────────────────────────────

  if (loading) return <LoadingState className="py-24" />;

  if (error || !job)
    return (
      <ErrorState
        message={error || 'Không tìm thấy job'}
        action={
          <Link href="/jobs" className={buttonVariants({ variant: 'secondary' })}>
            ← Quay lại danh sách
          </Link>
        }
      />
    );

  const completedCount = tasks.filter((t) => t.status === 'COMPLETED').length;

  return (
    <>
      <PageHeader
        backHref="/jobs"
        backLabel="Quay lại danh sách"
        title={job.name}
        description={job.brand?.name}
        actions={
          <>
            <Select
              size="sm"
              className="w-auto"
              value={job.status}
              disabled={updatingStatus}
              onChange={(e) => handleStatusChange(e.target.value)}
            >
              {JOB_STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </Select>
            <Button variant="ghost" size="icon" onClick={() => setEditDialogOpen(true)} title="Chỉnh sửa công việc">
              <Pencil className="w-4 h-4" />
            </Button>
            <Button variant="danger" size="icon" onClick={handleDelete} disabled={deleting} title="Xoá job">
              <Trash2 className="w-4 h-4" />
            </Button>
          </>
        }
      />

      {/* ── Section A: Thông tin ── */}
      <Card>
        <CardHeader
          icon="📋"
          title="Thông tin job"
          action={
            <Button variant="ghost" size="sm" onClick={() => setEditDialogOpen(true)}>
              <Pencil className="w-3.5 h-3.5" /> Sửa
            </Button>
          }
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4">
          <InfoItem label="Loại job">{JOB_TYPE_LABELS[job.jobType] ?? job.jobType ?? '—'}</InfoItem>
          <InfoItem label="Trạng thái">
            <JobStatusBadge status={job.status} />
          </InfoItem>
          {job.template && (
            <InfoItem label="Mẫu việc">
              <Link href={`/templates/${job.template.id}`} className="text-primary hover:underline">
                {job.template.name}
              </Link>
            </InfoItem>
          )}
          {job.quantity && <InfoItem label="Số lượng">{job.quantity}</InfoItem>}
          <InfoItem label="Ngày đăng">{formatDate(job.postDate)}</InfoItem>
          <InfoItem label="Ngày nhận tiền DK">{formatDate(job.paymentExpectedDate)}</InfoItem>
          {job.receivedDate && <InfoItem label="Nhận sản phẩm">{formatDate(job.receivedDate)}</InfoItem>}
          {job.demoDate && <InfoItem label="Ngày demo">{formatDate(job.demoDate)}</InfoItem>}
        </div>

        {job.description && (
          <div className="mt-4 pt-4 border-t border-card-border">
            <InfoItem label="Mô tả">
              <p className="whitespace-pre-wrap">{job.description}</p>
            </InfoItem>
          </div>
        )}

        {job.brief && (
          <div className="mt-4 pt-4 border-t border-card-border">
            <InfoItem label="Brief">
              <p className="whitespace-pre-wrap">{job.brief}</p>
            </InfoItem>
          </div>
        )}
      </Card>

      {/* ── Section B: Tasks ── */}
      <Card>
        <CardHeader
          icon="✅"
          title="Tasks"
          meta={`${completedCount}/${tasks.length} hoàn thành`}
          action={
            tasks.length > 0 && (
              <div className="w-24 h-1.5 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${(completedCount / tasks.length) * 100}%` }}
                />
              </div>
            )
          }
        />

        <ul className="space-y-1.5">
          {tasks.map((task) => {
            const done = task.status === 'COMPLETED';
            const overdue = !done && isPast(task.dueDate);

            if (editingTaskId === task.id) {
              return (
                <li
                  key={task.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-2 p-3 bg-muted/40 rounded-xl border border-input-border"
                >
                  <Input
                    size="sm"
                    autoFocus
                    className="sm:flex-1"
                    value={editTaskTitle}
                    onChange={(e) => setEditTaskTitle(e.target.value)}
                    placeholder="Tiêu đề nhiệm vụ..."
                  />
                  <Input
                    size="sm"
                    type="date"
                    className="sm:w-auto"
                    value={editTaskDueDate}
                    onChange={(e) => setEditTaskDueDate(e.target.value)}
                  />
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button
                      size="sm"
                      disabled={savingTaskId === task.id || !editTaskTitle.trim()}
                      onClick={() => handleSaveEditTask(task.id)}
                    >
                      {savingTaskId === task.id ? '...' : 'Lưu'}
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => setEditingTaskId(null)}>
                      Huỷ
                    </Button>
                  </div>
                </li>
              );
            }

            return (
              <li key={task.id} className="flex items-start gap-3 p-3 rounded-xl hover:bg-muted/40 transition-colors group">
                <button
                  onClick={() => toggleTask(task)}
                  className={cn(
                    'mt-0.5 w-5 h-5 shrink-0 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer',
                    done ? 'bg-primary border-primary text-white' : 'border-card-border hover:border-primary',
                  )}
                >
                  {done && <span className="text-xs">✓</span>}
                </button>
                <div className="flex-1 min-w-0">
                  <p className={cn('text-sm', done ? 'line-through text-muted-foreground' : 'text-foreground')}>
                    {task.title}
                  </p>
                  {task.dueDate && (
                    <p
                      className={cn(
                        'text-xs mt-0.5',
                        overdue ? 'text-destructive-foreground font-medium' : 'text-muted-foreground',
                      )}
                    >
                      {overdue ? '⚠️ ' : '📅 '}
                      {formatDate(task.dueDate)}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="icon" onClick={() => startEditTask(task)} title="Chỉnh sửa task">
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <Button variant="danger" size="icon" onClick={() => removeTask(task.id)} title="Xoá task">
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>

        <form
          onSubmit={handleAddTask}
          className={cn('flex flex-col sm:flex-row gap-2', tasks.length > 0 && 'pt-4 mt-3 border-t border-card-border')}
        >
          <Input
            className="sm:flex-1"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder="Thêm task mới..."
          />
          <Input type="date" className="sm:w-auto" value={quickDue} onChange={(e) => setQuickDue(e.target.value)} />
          <Button type="submit" disabled={addingTask || !quickTitle.trim()}>
            {addingTask ? '...' : '+ Thêm'}
          </Button>
        </form>
      </Card>

      {/* ── Section C: Payments ── */}
      <Card>
        <CardHeader
          icon="💰"
          title="Thanh toán"
          action={
            <Button size="sm" onClick={() => openPaymentDialog(null)}>
              + Thêm
            </Button>
          }
        />

        {payments.length === 0 ? (
          <EmptyState compact title="Chưa có khoản thanh toán nào." />
        ) : (
          <div className="-mx-5 sm:-mx-6 border-t border-card-border">
            <Table>
              <THead>
                <Th>Số tiền</Th>
                <Th>Trạng thái</Th>
                <Th>Ngày DK</Th>
                <Th>Ngày TT</Th>
                <Th>Hình thức</Th>
                <Th className="text-right">Thao tác</Th>
              </THead>
              <TBody>
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-muted/30 transition-colors">
                    <Td className="py-3 font-medium text-foreground whitespace-nowrap">
                      {formatCurrency(p.amount, p.currency)}
                    </Td>
                    <Td className="py-3">
                      <Select
                        size="sm"
                        className="w-auto"
                        value={p.status}
                        onChange={(e) => updatePaymentStatus(p.id, e.target.value)}
                      >
                        {Object.entries(PAYMENT_STATUS_LABELS).map(([v, l]) => (
                          <option key={v} value={v}>
                            {l}
                          </option>
                        ))}
                      </Select>
                    </Td>
                    <Td className="py-3 text-muted-foreground text-xs">{formatDate(p.expectedDate)}</Td>
                    <Td className="py-3 text-muted-foreground text-xs">{formatDate(p.paidDate)}</Td>
                    <Td className="py-3 text-muted-foreground text-xs">
                      {PAYMENT_METHOD_LABELS[p.paymentMethod] ?? p.paymentMethod}
                    </Td>
                    <Td className="py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openPaymentDialog(p)} title="Chỉnh sửa thanh toán">
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="danger"
                          size="icon"
                          onClick={() => handleDeletePayment(p.id)}
                          title="Xóa thanh toán"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </Td>
                  </tr>
                ))}
              </TBody>
            </Table>
          </div>
        )}
      </Card>

      {/* ── Section D: Notes ── */}
      <Card>
        <CardHeader icon="📝" title="Ghi chú công việc" meta={`(${notes.length})`} />

        <form onSubmit={handleAddNote} className="space-y-2">
          <Textarea
            rows={2}
            value={newNoteContent}
            onChange={(e) => setNewNoteContent(e.target.value)}
            placeholder="Thêm ghi chú mới cho job này (lưu ý trao đổi với brand, feedback, v.v.)..."
          />
          <div className="flex justify-end">
            <Button type="submit" size="sm" disabled={addingNote || !newNoteContent.trim()}>
              {addingNote ? 'Đang lưu...' : '+ Thêm ghi chú'}
            </Button>
          </div>
        </form>

        {notes.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-4">Chưa có ghi chú nào.</p>
        ) : (
          <ul className="space-y-2.5 pt-4 mt-3 border-t border-card-border">
            {notes.map((n) => (
              <li key={n.id} className="p-3 bg-muted/40 border border-card-border rounded-xl space-y-1 group">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-foreground">{n.user?.name || 'Tôi'}</span>
                    <span>•</span>
                    <span>{new Date(n.createdAt).toLocaleString('vi-VN')}</span>
                  </div>
                  <Button
                    variant="danger"
                    size="sm"
                    className="opacity-0 group-hover:opacity-100 px-2 py-0.5"
                    onClick={() => removeNote(n.id)}
                  >
                    Xoá
                  </Button>
                </div>
                <p className="text-sm text-foreground whitespace-pre-wrap">{n.content}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* ── Section E: Attachments ── */}
      <Card>
        <CardHeader icon="📎" title="Tệp & Đường dẫn đính kèm" meta={`(${attachments.length})`} />

        <form onSubmit={handleAddAttachment} className="flex flex-col sm:flex-row gap-2">
          <Input
            className="sm:w-1/3"
            placeholder="Tên tệp / mô tả (VD: Video_cut_final)"
            value={newAttFileName}
            onChange={(e) => setNewAttFileName(e.target.value)}
          />
          <Input
            type="url"
            className="sm:flex-1"
            placeholder="https://drive.google.com/... hoặc link tệp"
            value={newAttFileUrl}
            onChange={(e) => setNewAttFileUrl(e.target.value)}
          />
          <Button type="submit" disabled={addingAttachment || !newAttFileUrl.trim()}>
            {addingAttachment ? '...' : '+ Đính kèm'}
          </Button>
        </form>

        {attachments.length === 0 ? (
          <p className="text-xs text-muted-foreground text-center py-4">Chưa có tệp đính kèm nào.</p>
        ) : (
          <ul className="space-y-2 pt-4 mt-3 border-t border-card-border">
            {attachments.map((att) => (
              <li
                key={att.id}
                className="flex items-center justify-between p-3 bg-muted/40 border border-card-border rounded-xl hover:bg-muted/60 transition-colors group"
              >
                <div className="flex items-center gap-3 truncate">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    📎
                  </div>
                  <div className="truncate">
                    <a
                      href={att.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-foreground hover:text-primary transition-colors truncate block"
                    >
                      {att.fileName} ↗
                    </a>
                    <span className="text-xs text-muted-foreground truncate block">{att.fileUrl}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <a
                    href={att.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({ variant: 'secondary', size: 'sm' })}
                  >
                    Mở link
                  </a>
                  <Button
                    variant="danger"
                    size="icon"
                    className="opacity-0 group-hover:opacity-100"
                    onClick={() => removeAttachment(att.id)}
                    title="Xoá tệp"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {paymentDialog && (
        <PaymentDialog
          jobId={id}
          initialExpectedDate={job.paymentExpectedDate}
          initialPayment={editingPayment}
          onClose={closePaymentDialog}
          onSaved={(p) => {
            setPayments((prev) => (editingPayment ? prev.map((item) => (item.id === p.id ? p : item)) : [p, ...prev]));
            closePaymentDialog();
            load();
          }}
        />
      )}

      {editDialogOpen && <EditJobDialog job={job} onClose={() => setEditDialogOpen(false)} onSaved={load} />}
    </>
  );
}
