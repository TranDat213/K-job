'use client';

import { useState, useEffect } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { brandsApi, Brand } from '@/lib/api';
import { PageHeader } from '@/components/layout/page-header';
import { BrandFormDialog } from '@/components/brands/brand-form-dialog';
import { Button, Card, EmptyState, ErrorState, LoadingState } from '@/components/ui';

export default function BrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Brand | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const loadBrands = async () => {
    try {
      setError('');
      const res = await brandsApi.getAll();
      setBrands(res.data);
    } catch (err: any) {
      setError(err.message || 'Không thể tải danh sách nhãn hàng');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBrands();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };
  const openEdit = (b: Brand) => {
    setEditing(b);
    setDialogOpen(true);
  };
  const closeDialog = () => {
    setDialogOpen(false);
    setEditing(null);
  };

  const handleSaved = (brand: Brand) => {
    setBrands((prev) =>
      prev.some((b) => b.id === brand.id) ? prev.map((b) => (b.id === brand.id ? brand : b)) : [brand, ...prev],
    );
    closeDialog();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Xoá nhãn hàng này? Thao tác không thể hoàn tác.')) return;
    setDeleting(id);
    try {
      await brandsApi.remove(id);
      setBrands((prev) => prev.filter((b) => b.id !== id));
    } catch (err: any) {
      alert(err.message || 'Xoá thất bại');
    } finally {
      setDeleting(null);
    }
  };

  return (
    <>
      <PageHeader
        title="Nhãn hàng"
        description="Quản lý danh sách nhãn hàng hợp tác"
        actions={<Button onClick={openCreate}>+ Thêm nhãn hàng</Button>}
      />

      {loading ? (
        <Card padded={false}>
          <LoadingState />
        </Card>
      ) : error ? (
        <Card padded={false}>
          <ErrorState message={error} onRetry={loadBrands} />
        </Card>
      ) : brands.length === 0 ? (
        <Card padded={false}>
          <EmptyState
            icon="🏷️"
            title="Chưa có nhãn hàng nào"
            description="Thêm nhãn hàng đầu tiên để bắt đầu tạo jobs."
            action={<Button onClick={openCreate}>+ Thêm nhãn hàng đầu tiên</Button>}
          />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {brands.map((brand) => (
            <Card key={brand.id} className="flex flex-col gap-3 hover:border-primary/30 transition-colors">
              <div className="flex items-start justify-between gap-2">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-xl shrink-0">
                  🏷️
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" onClick={() => openEdit(brand)} title="Sửa">
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="danger"
                    size="icon"
                    onClick={() => handleDelete(brand.id)}
                    disabled={deleting === brand.id}
                    title="Xoá"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-foreground">{brand.name}</h3>
                {brand._count !== undefined && (
                  <p className="text-xs text-muted-foreground mt-0.5">{brand._count.jobs} jobs</p>
                )}
              </div>

              {(brand.contactName || brand.contactPhone || brand.contactEmail) && (
                <div className="border-t border-card-border pt-3 space-y-1 text-xs text-muted-foreground">
                  {brand.contactName && <p>👤 {brand.contactName}</p>}
                  {brand.contactPhone && <p>📞 {brand.contactPhone}</p>}
                  {brand.contactEmail && <p className="truncate">✉️ {brand.contactEmail}</p>}
                </div>
              )}

              {brand.note && (
                <p className="text-xs text-muted-foreground bg-muted rounded-lg px-2.5 py-1.5 line-clamp-2">
                  {brand.note}
                </p>
              )}
            </Card>
          ))}
        </div>
      )}

      {dialogOpen && <BrandFormDialog editing={editing} onClose={closeDialog} onSaved={handleSaved} />}
    </>
  );
}
