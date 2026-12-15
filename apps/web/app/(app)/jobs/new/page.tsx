'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { X } from 'lucide-react';
import { brandsApi, jobsApi, templatesApi, Brand, JobTemplate, CreateJobPayload } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { JOB_TYPE_OPTIONS, JOB_STATUS_OPTIONS, JOB_TYPE_LABELS } from '@/constants';
import { PageHeader } from '@/components/layout/page-header';
import { BrandFormDialog } from '@/components/brands/brand-form-dialog';
import { Alert, Badge, Button, buttonVariants, Card, CardHeader, Field, Input, LoadingState, Select, Textarea } from '@/components/ui';

type DraftTask = { title: string; daysBeforePost: number; description?: string };
type DraftAttachment = { fileName: string; fileUrl: string; fileType?: string; fileSize?: number };

function StepCard({
  step,
  title,
  action,
  children,
}: {
  step: number;
  title: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Card className="space-y-5">
      <CardHeader
        className="mb-0"
        icon={
          <span className="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xs font-bold">
            {step}
          </span>
        }
        title={title}
        action={action}
      />
      {children}
    </Card>
  );
}

function getCalculatedDueDate(postDateStr: string, daysBeforePost: number) {
  if (!postDateStr) return null;
  const d = new Date(postDateStr);
  if (isNaN(d.getTime())) return null;
  d.setDate(d.getDate() - daysBeforePost);
  return formatDate(d);
}

// ─────────────────────────────────────────────────────────────────
// Main Form Content
// ─────────────────────────────────────────────────────────────────
function NewJobForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedTemplateId = searchParams.get('templateId') || '';

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Brands
  const [brands, setBrands] = useState<Brand[]>([]);
  const [brandsLoading, setBrandsLoading] = useState(true);
  const [selectedBrandId, setSelectedBrandId] = useState('');
  const [showBrandModal, setShowBrandModal] = useState(false);

  // Templates & Tasks
  const [templates, setTemplates] = useState<JobTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState(preselectedTemplateId);
  const [loadingTemplateDetail, setLoadingTemplateDetail] = useState(false);
  const [jobTasks, setJobTasks] = useState<DraftTask[]>([]);

  const systemTemplates = templates.filter((t) => t.scope === 'SYSTEM');
  const customTemplates = templates.filter((t) => t.scope !== 'SYSTEM');

  // Form fields
  const [name, setName] = useState('');
  const [jobType, setJobType] = useState('PRODUCT_REVIEW');
  const [status, setStatus] = useState('NEW');
  const [quantity, setQuantity] = useState<number | ''>('');
  const [requirement, setRequirement] = useState('');
  const [brief, setBrief] = useState('');
  const [description, setDescription] = useState('');

  // Dates & Payment
  const [receivedDate, setReceivedDate] = useState('');
  const [demoDate, setDemoDate] = useState('');
  const [postDate, setPostDate] = useState('');
  const [paymentExpectedDate, setPaymentExpectedDate] = useState('');
  const [paymentAmount, setPaymentAmount] = useState<number | ''>('');

  // Initial Note & Attachments
  const [initialNote, setInitialNote] = useState('');
  const [attachments, setAttachments] = useState<DraftAttachment[]>([]);
  const [newAttName, setNewAttName] = useState('');
  const [newAttUrl, setNewAttUrl] = useState('');

  useEffect(() => {
    brandsApi
      .getAll()
      .then((r) => setBrands(r.data))
      .finally(() => setBrandsLoading(false));

    templatesApi
      .getAll()
      .then((r) => {
        setTemplates(r.data);
        if (preselectedTemplateId) setSelectedTemplateId(preselectedTemplateId);
      })
      .catch(() => {});
  }, [preselectedTemplateId]);

  // When template selection changes, fetch detail to load tasks into editable list
  useEffect(() => {
    if (!selectedTemplateId) {
      setJobTasks([]);
      return;
    }
    setLoadingTemplateDetail(true);
    templatesApi
      .getOne(selectedTemplateId)
      .then((r) => {
        setJobTasks(
          (r.data?.templateTasks ?? []).map((tt) => ({
            title: tt.title,
            daysBeforePost: tt.daysBeforePost ?? 0,
            description: tt.description ?? '',
          })),
        );
      })
      .catch(() => setJobTasks([]))
      .finally(() => setLoadingTemplateDetail(false));
  }, [selectedTemplateId]);

  const updateJobTask = (index: number, patch: Partial<DraftTask>) => {
    setJobTasks((prev) => prev.map((t, i) => (i === index ? { ...t, ...patch } : t)));
  };

  const removeJobTask = (index: number) => {
    setJobTasks((prev) => prev.filter((_, i) => i !== index));
  };

  const moveJobTask = (index: number, dir: -1 | 1) => {
    setJobTasks((prev) => {
      const nextIndex = index + dir;
      if (nextIndex < 0 || nextIndex >= prev.length) return prev;
      const copy = [...prev];
      [copy[index], copy[nextIndex]] = [copy[nextIndex], copy[index]];
      return copy;
    });
  };

  const addEmptyJobTask = () => {
    setJobTasks((prev) => [...prev, { title: '', daysBeforePost: 0 }]);
  };

  const handleBrandCreated = (newBrand: Brand) => {
    setBrands((prev) => [newBrand, ...prev]);
    setSelectedBrandId(newBrand.id);
    setShowBrandModal(false);
  };

  const addAttachmentItem = () => {
    if (!newAttUrl.trim()) return;
    const fileName = newAttName.trim() || newAttUrl.trim().split('/').pop() || 'Tài liệu';
    setAttachments((prev) => [...prev, { fileName, fileUrl: newAttUrl.trim(), fileType: 'LINK' }]);
    setNewAttName('');
    setNewAttUrl('');
  };

  const removeAttachmentItem = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedBrandId) {
      setError('Vui lòng chọn nhãn hàng');
      return;
    }
    if (!name.trim()) {
      setError('Vui lòng nhập tên công việc');
      return;
    }

    setError(null);
    setLoading(true);

    const payload: CreateJobPayload = {
      brandId: selectedBrandId,
      name: name.trim(),
      description: description.trim() || undefined,
      jobType,
      status,
      templateId: selectedTemplateId || undefined,
      quantity: quantity ? Number(quantity) : undefined,
      requirement: requirement.trim() || undefined,
      brief: brief.trim() || undefined,
      receivedDate: receivedDate || undefined,
      demoDate: demoDate || undefined,
      postDate: postDate || undefined,
      paymentExpectedDate: paymentExpectedDate || undefined,
      paymentAmount: paymentAmount ? Number(paymentAmount) : undefined,
      initialNote: initialNote.trim() || undefined,
      attachments: attachments.length > 0 ? attachments : undefined,
      tasks:
        jobTasks.length > 0
          ? jobTasks
              .filter((t) => t.title.trim())
              .map((t, idx) => ({
                title: t.title.trim(),
                description: t.description?.trim() || undefined,
                order: idx,
                daysBeforePost: t.daysBeforePost,
              }))
          : undefined,
    };

    try {
      const res = await jobsApi.create(payload);
      router.push(`/jobs/${res.data.id}`);
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Đã có lỗi xảy ra khi tạo job');
      setLoading(false);
    }
  }

  const templateLabel = (t: JobTemplate) =>
    `${t.name} ${t.jobType ? `(${JOB_TYPE_LABELS[t.jobType] ?? t.jobType})` : ''}`;

  return (
    <>
      <PageHeader
        backHref="/jobs"
        backLabel="Quay lại danh sách"
        title="Tạo job mới"
        description="Điền đầy đủ thông tin, mẫu việc và tài liệu cho chiến dịch KOC"
      />

      {error && <Alert>{error}</Alert>}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* ── BƯỚC 1: Chọn Nhãn hàng ── */}
        <StepCard
          step={1}
          title={
            <>
              Nhãn hàng đối tác <span className="text-primary">*</span>
            </>
          }
          action={
            <Button variant="soft" size="sm" onClick={() => setShowBrandModal(true)}>
              + Thêm nhãn hàng mới
            </Button>
          }
        >
          <div>
            <Select
              id="brandId"
              required
              disabled={brandsLoading}
              value={selectedBrandId}
              onChange={(e) => setSelectedBrandId(e.target.value)}
            >
              <option value="">
                {brandsLoading
                  ? 'Đang tải danh sách nhãn hàng...'
                  : brands.length === 0
                    ? '— Chưa có nhãn hàng (bấm nút bên trên để thêm) —'
                    : '— Chọn nhãn hàng hợp tác —'}
              </option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} {b.contactName ? `(${b.contactName})` : ''}
                </option>
              ))}
            </Select>
            {selectedBrandId && (
              <p className="text-xs text-soft-sage-foreground mt-1.5">
                ✓ Đã chọn nhãn hàng: {brands.find((b) => b.id === selectedBrandId)?.name}
              </p>
            )}
          </div>
        </StepCard>

        {/* ── BƯỚC 2: Chọn Mẫu công việc ── */}
        <StepCard
          step={2}
          title={
            <>
              Mẫu công việc <span className="text-xs font-normal text-muted-foreground">(tuỳ chọn)</span>
            </>
          }
          action={
            <Link href="/templates" target="_blank" className="text-xs font-semibold text-primary hover:underline">
              Quản lý mẫu việc ↗
            </Link>
          }
        >
          <Select id="templateId" value={selectedTemplateId} onChange={(e) => setSelectedTemplateId(e.target.value)}>
            <option value="">— Không dùng mẫu (tạo tasks thủ công) —</option>
            {systemTemplates.length > 0 && (
              <optgroup label="📋 Mẫu có sẵn của hệ thống">
                {systemTemplates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {templateLabel(t)}
                  </option>
                ))}
              </optgroup>
            )}
            {customTemplates.length > 0 && (
              <optgroup label="✨ Mẫu tùy chỉnh của bạn">
                {customTemplates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {templateLabel(t)}
                  </option>
                ))}
              </optgroup>
            )}
          </Select>

          {selectedTemplateId || jobTasks.length > 0 ? (
            <div className="bg-muted/40 border border-card-border rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-foreground">
                  ⚡ Danh sách nhiệm vụ sẽ tự động tạo ({jobTasks.length}):
                </span>
                <div className="flex items-center gap-2">
                  {loadingTemplateDetail && <span className="text-xs text-muted-foreground">Đang tải...</span>}
                  <Button variant="outline" size="sm" onClick={addEmptyJobTask}>
                    + Thêm nhiệm vụ
                  </Button>
                </div>
              </div>

              {jobTasks.length > 0 ? (
                <ul className="space-y-2">
                  {jobTasks.map((t, idx) => {
                    const calculatedDue = getCalculatedDueDate(postDate, t.daysBeforePost);
                    return (
                      <li
                        key={idx}
                        className="flex flex-col sm:flex-row sm:items-center gap-2 bg-card p-2.5 rounded-xl border border-card-border shadow-sm"
                      >
                        <div className="flex items-center gap-1 shrink-0">
                          <span className="w-5 text-center text-xs font-bold text-muted-foreground font-mono">
                            {idx + 1}
                          </span>
                          <div className="flex flex-col">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveJobTask(idx, -1)}
                              className="text-[10px] text-muted-foreground hover:text-foreground disabled:opacity-20 leading-none p-0.5"
                              title="Di chuyển lên"
                            >
                              ▲
                            </button>
                            <button
                              type="button"
                              disabled={idx === jobTasks.length - 1}
                              onClick={() => moveJobTask(idx, 1)}
                              className="text-[10px] text-muted-foreground hover:text-foreground disabled:opacity-20 leading-none p-0.5"
                              title="Di chuyển xuống"
                            >
                              ▼
                            </button>
                          </div>
                        </div>

                        <Input
                          size="sm"
                          required
                          className="sm:flex-1"
                          value={t.title}
                          onChange={(e) => updateJobTask(idx, { title: e.target.value })}
                          placeholder="Tiêu đề nhiệm vụ..."
                        />

                        <div className="flex items-center gap-1.5 shrink-0 text-xs text-muted-foreground">
                          <Input
                            size="sm"
                            type="number"
                            min="0"
                            max="365"
                            className="w-14 text-center"
                            value={t.daysBeforePost}
                            onChange={(e) => updateJobTask(idx, { daysBeforePost: Number(e.target.value) })}
                          />
                          <span className="whitespace-nowrap">ngày trước</span>
                        </div>

                        {calculatedDue && (
                          <Badge className="bg-soft-sage/60 text-soft-sage-foreground shrink-0">Hạn: {calculatedDue}</Badge>
                        )}

                        <Button
                          variant="danger"
                          size="icon"
                          className="shrink-0 self-end sm:self-auto"
                          onClick={() => removeJobTask(idx)}
                          title="Xóa nhiệm vụ này"
                        >
                          <X className="w-3.5 h-3.5" />
                        </Button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                !loadingTemplateDetail && (
                  <p className="text-xs text-muted-foreground py-2 text-center">
                    Chưa có nhiệm vụ nào. Nhấn &quot;+ Thêm nhiệm vụ&quot; để thêm vào job này.
                  </p>
                )
              )}

              <p className="text-xs text-muted-foreground">
                💡 Bạn có thể trực tiếp sửa tiêu đề, đổi số ngày trước hoặc thêm/xóa nhiệm vụ. Khi nhập{' '}
                <strong>Ngày đăng</strong> ở Bước 3, hệ thống sẽ tự tính hạn chót tương ứng cho từng task!
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={addEmptyJobTask}
              className="text-xs text-primary hover:underline font-medium cursor-pointer"
            >
              + Tự tạo danh sách nhiệm vụ ban đầu cho Job này (tùy chọn)
            </button>
          )}
        </StepCard>

        {/* ── BƯỚC 3: Thông tin chi tiết Job ── */}
        <StepCard step={3} title="Thông tin chi tiết công việc">
          <Field label="Tên chiến dịch / Job" htmlFor="name" required>
            <Input
              id="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="VD: Review bộ mỹ phẩm Revive Hè 2026 trên TikTok"
            />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Field label="Loại job" htmlFor="jobType">
              <Select id="jobType" value={jobType} onChange={(e) => setJobType(e.target.value)}>
                {JOB_TYPE_OPTIONS.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Trạng thái ban đầu" htmlFor="status">
              <Select id="status" value={status} onChange={(e) => setStatus(e.target.value)}>
                {JOB_STATUS_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Số lượng SP / Bài" htmlFor="quantity">
              <Input
                id="quantity"
                type="number"
                min="1"
                placeholder="VD: 1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value ? Number(e.target.value) : '')}
              />
            </Field>
          </div>

          <div className="pt-4 border-t border-card-border space-y-4">
            <h3 className="text-sm font-semibold text-foreground">📅 Kế hoạch thời gian & Thù lao</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Field label="Ngày nhận sản phẩm / việc" htmlFor="receivedDate">
                <Input id="receivedDate" type="date" value={receivedDate} onChange={(e) => setReceivedDate(e.target.value)} />
              </Field>
              <Field label="Hạn gửi duyệt demo" htmlFor="demoDate">
                <Input id="demoDate" type="date" value={demoDate} onChange={(e) => setDemoDate(e.target.value)} />
              </Field>
              <Field label={<span className="text-primary">Ngày đăng bài dự kiến ★</span>} htmlFor="postDate">
                <Input
                  id="postDate"
                  type="date"
                  className="border-primary/50"
                  value={postDate}
                  onChange={(e) => setPostDate(e.target.value)}
                />
              </Field>
              <Field label="Ngày nhận tiền dự kiến" htmlFor="paymentExpectedDate">
                <Input
                  id="paymentExpectedDate"
                  type="date"
                  value={paymentExpectedDate}
                  onChange={(e) => setPaymentExpectedDate(e.target.value)}
                />
              </Field>
              <Field label="Thù lao dự kiến (VND)" htmlFor="paymentAmount" className="sm:col-span-2">
                <Input
                  id="paymentAmount"
                  type="number"
                  step="1000"
                  min="0"
                  placeholder="VD: 5000000 (tự tạo bản ghi thanh toán)"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(e.target.value ? Number(e.target.value) : '')}
                />
              </Field>
            </div>
          </div>

          <div className="pt-4 border-t border-card-border space-y-4">
            <Field label="Brief / Tóm tắt kịch bản từ Brand" htmlFor="brief">
              <Textarea
                id="brief"
                rows={2}
                value={brief}
                onChange={(e) => setBrief(e.target.value)}
                placeholder="Dán link brief Google Docs/Drive hoặc tóm tắt thông điệp truyền thông..."
              />
            </Field>
            <Field label="Yêu cầu kỹ thuật & cam kết (KPIs, Hashtags, Âm thanh...)" htmlFor="requirement">
              <Textarea
                id="requirement"
                rows={2}
                value={requirement}
                onChange={(e) => setRequirement(e.target.value)}
                placeholder="Gắn link bio 7 ngày, kèm hashtag #review #beauty, thời lượng 45-60s..."
              />
            </Field>
            <Field label="Mô tả chi tiết nội dung job" htmlFor="description">
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Chi tiết công việc cần làm, phân cảnh quay hoặc lưu ý riêng..."
              />
            </Field>
          </div>
        </StepCard>

        {/* ── BƯỚC 4: Ghi chú & Tệp đính kèm ── */}
        <StepCard step={4} title="Ghi chú & Tệp đính kèm ban đầu">
          <Field label="Ghi chú nhanh (Job Note)" htmlFor="initialNote">
            <Textarea
              id="initialNote"
              rows={2}
              value={initialNote}
              onChange={(e) => setInitialNote(e.target.value)}
              placeholder="Nhập ghi chú quan trọng lúc nhận job (có thể thêm ghi chú mới bất kỳ lúc nào sau này)..."
            />
          </Field>

          <div className="pt-4 border-t border-card-border">
            <Field
              label="Tệp & Đường dẫn đính kèm"
              hint="Hỗ trợ link Google Drive, OneDrive, Figma, Canva, hợp đồng hoặc file online."
            >
              <div className="space-y-3">
                {attachments.length > 0 && (
                  <ul className="space-y-2">
                    {attachments.map((att, idx) => (
                      <li
                        key={idx}
                        className="flex items-center justify-between p-2.5 bg-muted/40 border border-card-border rounded-xl text-xs"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <span className="text-base">📎</span>
                          <span className="font-medium text-foreground truncate">{att.fileName}</span>
                          <span className="text-muted-foreground truncate max-w-xs">({att.fileUrl})</span>
                        </div>
                        <Button variant="danger" size="sm" className="ml-2" onClick={() => removeAttachmentItem(idx)}>
                          Xoá
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="flex flex-col sm:flex-row gap-2">
                  <Input
                    className="sm:w-1/3"
                    placeholder="Tên tệp (VD: Brief_PDF, Link Drive...)"
                    value={newAttName}
                    onChange={(e) => setNewAttName(e.target.value)}
                  />
                  <Input
                    type="url"
                    className="sm:flex-1"
                    placeholder="https://drive.google.com/... hoặc link file"
                    value={newAttUrl}
                    onChange={(e) => setNewAttUrl(e.target.value)}
                  />
                  <Button variant="soft" onClick={addAttachmentItem} disabled={!newAttUrl.trim()}>
                    + Thêm tệp
                  </Button>
                </div>
              </div>
            </Field>
          </div>
        </StepCard>

        {/* ── Submit actions ── */}
        <div className="flex gap-4">
          <Link href="/jobs" className={buttonVariants({ variant: 'secondary', size: 'lg', className: 'flex-1' })}>
            Huỷ bỏ
          </Link>
          <Button type="submit" size="lg" className="flex-1" disabled={loading || brandsLoading}>
            {loading ? 'Đang tạo job...' : '🚀 Tạo job ngay'}
          </Button>
        </div>
      </form>

      {showBrandModal && (
        <BrandFormDialog
          submitLabel="Tạo & Chọn ngay"
          onClose={() => setShowBrandModal(false)}
          onSaved={handleBrandCreated}
        />
      )}
    </>
  );
}

export default function NewJobPage() {
  return (
    <Suspense fallback={<LoadingState className="py-20" />}>
      <NewJobForm />
    </Suspense>
  );
}
