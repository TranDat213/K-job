'use client';

import { useState } from 'react';
import { templatesApi, JobTemplate, CreateTemplatePayload } from '@/lib/api';
import { JOB_TYPE_OPTIONS } from '@/constants';
import { Alert, Button, Dialog, Field, Input, Select, Textarea } from '@/components/ui';

/** Dialog tạo / sửa thông tin mẫu việc — dùng ở danh sách và trang chi tiết mẫu. */
export function TemplateFormDialog({
  editing,
  onClose,
  onSaved,
}: {
  editing?: JobTemplate | null;
  onClose: () => void;
  onSaved: (t: JobTemplate) => void;
}) {
  const [form, setForm] = useState<CreateTemplatePayload>({
    name: editing?.name ?? '',
    description: editing?.description ?? '',
    jobType: editing?.jobType ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    setError('');
    try {
      const payload: CreateTemplatePayload = {
        name: form.name.trim(),
        description: form.description?.trim() || undefined,
        jobType: form.jobType?.trim() || undefined,
      };
      const res = editing ? await templatesApi.update(editing.id, payload) : await templatesApi.create(payload);
      onSaved(res.data);
    } catch (ex: any) {
      setError(ex.message || 'Lỗi lưu mẫu việc');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      title={editing ? 'Sửa mẫu việc' : 'Tạo mẫu việc mới'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Huỷ
          </Button>
          <Button type="submit" form="template-form" disabled={saving || !form.name.trim()}>
            {saving ? 'Đang lưu...' : editing ? 'Cập nhật' : 'Tạo mẫu'}
          </Button>
        </>
      }
    >
      <form id="template-form" onSubmit={handleSubmit} className="space-y-4">
        {error && <Alert>{error}</Alert>}
        <Field label="Tên mẫu" htmlFor="tpl-name" required>
          <Input
            id="tpl-name"
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="VD: Review mỹ phẩm tiêu chuẩn"
          />
        </Field>
        <Field label="Loại job" htmlFor="tpl-type">
          <Select
            id="tpl-type"
            value={form.jobType ?? ''}
            onChange={(e) => setForm((f) => ({ ...f, jobType: e.target.value }))}
          >
            <option value="">— Không phân loại —</option>
            {JOB_TYPE_OPTIONS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Mô tả" htmlFor="tpl-desc">
          <Textarea
            id="tpl-desc"
            value={form.description ?? ''}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            placeholder="Mô tả các bước thực hiện của mẫu này..."
          />
        </Field>
      </form>
    </Dialog>
  );
}
