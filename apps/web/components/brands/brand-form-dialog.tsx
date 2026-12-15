'use client';

import { useState } from 'react';
import { brandsApi, Brand, CreateBrandPayload } from '@/lib/api';
import { Alert, Button, Dialog, Field, Input, Textarea } from '@/components/ui';

/** Dialog tạo / sửa nhãn hàng — dùng ở trang Nhãn hàng và form Tạo job. */
export function BrandFormDialog({
  editing,
  submitLabel,
  onClose,
  onSaved,
}: {
  editing?: Brand | null;
  submitLabel?: string;
  onClose: () => void;
  onSaved: (brand: Brand) => void;
}) {
  const [form, setForm] = useState<CreateBrandPayload>({
    name: editing?.name ?? '',
    contactName: editing?.contactName ?? '',
    contactPhone: editing?.contactPhone ?? '',
    contactEmail: editing?.contactEmail ?? '',
    note: editing?.note ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = (key: keyof CreateBrandPayload) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    setError('');
    try {
      const payload: CreateBrandPayload = {
        name: form.name.trim(),
        contactName: form.contactName?.trim() || undefined,
        contactPhone: form.contactPhone?.trim() || undefined,
        contactEmail: form.contactEmail?.trim() || undefined,
        note: form.note?.trim() || undefined,
      };
      const res = editing ? await brandsApi.update(editing.id, payload) : await brandsApi.create(payload);
      onSaved(res.data);
    } catch (err: any) {
      setError(err.message || 'Đã có lỗi xảy ra');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      width="lg"
      title={editing ? 'Sửa nhãn hàng' : 'Thêm nhãn hàng'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Huỷ
          </Button>
          <Button type="submit" form="brand-form" disabled={saving || !form.name.trim()}>
            {saving ? 'Đang lưu...' : (submitLabel ?? (editing ? 'Cập nhật' : 'Tạo nhãn hàng'))}
          </Button>
        </>
      }
    >
      <form id="brand-form" onSubmit={handleSubmit} className="space-y-4">
        {error && <Alert>{error}</Alert>}
        <Field label="Tên nhãn hàng" htmlFor="brand-name" required>
          <Input
            id="brand-name"
            required
            value={form.name}
            onChange={set('name')}
            placeholder="VD: Shopee, L'Oreal, Revive..."
          />
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Người liên hệ" htmlFor="brand-contact">
            <Input id="brand-contact" value={form.contactName ?? ''} onChange={set('contactName')} placeholder="VD: Ms. Linh" />
          </Field>
          <Field label="Số điện thoại / Zalo" htmlFor="brand-phone">
            <Input
              id="brand-phone"
              type="tel"
              value={form.contactPhone ?? ''}
              onChange={set('contactPhone')}
              placeholder="VD: 0912345678"
            />
          </Field>
        </div>
        <Field label="Email" htmlFor="brand-email">
          <Input
            id="brand-email"
            type="email"
            value={form.contactEmail ?? ''}
            onChange={set('contactEmail')}
            placeholder="contact@brand.com"
          />
        </Field>
        <Field label="Ghi chú" htmlFor="brand-note">
          <Textarea
            id="brand-note"
            value={form.note ?? ''}
            onChange={set('note')}
            placeholder="Ghi chú thêm về nhãn hàng này..."
          />
        </Field>
      </form>
    </Dialog>
  );
}
