'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Download, Upload, Plus } from 'lucide-react';
import { jobsApi, Job, JobsListParams } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { JOB_FILTER_STATUSES } from '@/constants';
import { PageHeader } from '@/components/layout/page-header';
import {
  Badge,
  Button,
  buttonVariants,
  Card,
  EmptyState,
  ErrorState,
  FilterTabs,
  Input,
  JobStatusBadge,
  LoadingState,
  Table,
  TBody,
  Td,
  Th,
  THead,
} from '@/components/ui';
import { ImportJobDialog } from './import-job-dialog';

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [status, setStatus] = useState('');
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 20 });
  const [importOpen, setImportOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  const fetchJobs = useCallback(async (params: JobsListParams = {}) => {
    setLoading(true);
    setError('');
    try {
      const res = await jobsApi.getAll(params);
      // jobsApi.getAll returns paginated response shape
      const body = res as any;
      setJobs(body.data ?? []);
      if (body.meta) setMeta(body.meta);
    } catch (err: any) {
      setError(err.message || 'Không thể tải danh sách jobs');
    } finally {
      setLoading(false);
    }
  }, []);

  const filters = { status: status || undefined, search: search || undefined };
  const reload = (page?: number) => fetchJobs({ ...filters, page });

  useEffect(() => {
    fetchJobs({ status: status || undefined, search: search || undefined });
  }, [status, search, fetchJobs]);

  // Debounce search input
  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput), 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const handleExport = async () => {
    setExporting(true);
    try {
      await jobsApi.exportExcel(filters);
    } catch (err: any) {
      alert(err.message || 'Lỗi khi xuất file Excel');
    } finally {
      setExporting(false);
    }
  };

  const filtered = !!(search || status);

  return (
    <>
      <PageHeader
        title="Công việc"
        description="Quản lý tất cả các jobs KOC của bạn"
        badge={!loading && meta.total > 0 ? <Badge>{meta.total}</Badge> : undefined}
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              disabled={exporting}
              title="Xuất file Excel theo bộ lọc hiện tại"
            >
              <Download className="w-3.5 h-3.5 text-primary" />
              {exporting ? 'Đang xuất...' : 'Xuất Excel'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setImportOpen(true)}
              title="Nhập danh sách công việc từ file Excel"
            >
              <Upload className="w-3.5 h-3.5 text-primary" />
              Nhập Excel
            </Button>
            <Link href="/jobs/new" className={buttonVariants({ size: 'sm' })}>
              <Plus className="w-3.5 h-3.5" />
              Tạo job mới
            </Link>
          </>
        }
      />

      {importOpen && <ImportJobDialog onClose={() => setImportOpen(false)} onSuccess={() => reload()} />}

      {/* Filters */}
      <Card padded={false} className="p-4 flex flex-col sm:flex-row gap-3">
        <Input
          className="sm:flex-1"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Tìm kiếm theo tên job, nhãn hàng..."
        />
        <FilterTabs options={JOB_FILTER_STATUSES} value={status} onChange={setStatus} />
      </Card>

      {/* Content */}
      <Card padded={false} className="overflow-hidden">
        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={() => reload()} />
        ) : jobs.length === 0 ? (
          <EmptyState
            icon="💼"
            title={filtered ? 'Không tìm thấy job nào' : 'Chưa có job nào'}
            description={
              filtered
                ? 'Thử thay đổi bộ lọc hoặc từ khoá tìm kiếm.'
                : 'Bắt đầu bằng cách tạo nhãn hàng và job đầu tiên. Hệ thống sẽ tự động tạo danh sách nhiệm vụ và nhắc nhở cho bạn.'
            }
            action={
              !filtered && (
                <>
                  <Link href="/brands" className={buttonVariants({ variant: 'secondary' })}>
                    🏷️ Tạo nhãn hàng trước
                  </Link>
                  <Link href="/jobs/new" className={buttonVariants()}>
                    + Tạo job đầu tiên
                  </Link>
                </>
              )
            }
          />
        ) : (
          <Table>
            <THead>
              <Th>Tên job</Th>
              <Th>Nhãn hàng</Th>
              <Th>Trạng thái</Th>
              <Th>Ngày đăng</Th>
              <Th>Tasks</Th>
              <Th />
            </THead>
            <TBody>
              {jobs.map((job) => (
                <tr key={job.id} className="hover:bg-muted/40 transition-colors">
                  <Td className="font-medium text-foreground">{job.name}</Td>
                  <Td className="text-muted-foreground">{job.brand?.name ?? '—'}</Td>
                  <Td>
                    <JobStatusBadge status={job.status} />
                  </Td>
                  <Td className="text-muted-foreground">{formatDate(job.postDate)}</Td>
                  <Td className="text-muted-foreground text-xs">{job._count?.tasks ?? 0} tasks</Td>
                  <Td className="text-right">
                    <Link
                      href={`/jobs/${job.id}`}
                      className="text-primary hover:text-primary-hover text-xs font-semibold transition-colors"
                    >
                      Xem →
                    </Link>
                  </Td>
                </tr>
              ))}
            </TBody>
          </Table>
        )}
      </Card>

      {/* Pagination */}
      {!loading && !error && meta.total > meta.limit && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Hiển thị {jobs.length} / {meta.total} jobs
          </span>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" disabled={meta.page <= 1} onClick={() => reload(meta.page - 1)}>
              ← Trước
            </Button>
            <span className="px-2 text-xs">Trang {meta.page}</span>
            <Button
              variant="secondary"
              size="sm"
              disabled={meta.page * meta.limit >= meta.total}
              onClick={() => reload(meta.page + 1)}
            >
              Tiếp →
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
