'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { jobsApi, Job } from '@/lib/api';
import { cn, formatDate, isPast } from '@/lib/utils';
import { PageHeader } from '@/components/layout/page-header';
import {
  Alert,
  Card,
  EmptyState,
  ErrorState,
  FilterTabs,
  JobStatusBadge,
  LoadingState,
  Table,
  TBody,
  Td,
  Th,
  THead,
} from '@/components/ui';

// ponytail: no separate /payments API endpoint exists; filter jobs client-side
const PAYMENT_FILTER = [
  { value: '', label: 'Tất cả' },
  { value: 'WAITING_PAYMENT', label: 'Chờ thanh toán' },
  { value: 'PAID', label: 'Đã thanh toán' },
  { value: 'POSTED', label: 'Đã đăng bài' },
  { value: 'COMPLETED', label: 'Hoàn thành' },
];

const isPaymentOverdue = (job: Job) => job.status === 'WAITING_PAYMENT' && isPast(job.paymentExpectedDate);

export default function PaymentsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('WAITING_PAYMENT');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await jobsApi.getAll({ status: statusFilter || undefined, limit: 100 });
      const body = res as any;
      setJobs(body.data ?? []);
    } catch (e: any) {
      setError(e.message || 'Không thể tải dữ liệu');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const overdueCount = jobs.filter(isPaymentOverdue).length;

  return (
    <>
      <PageHeader title="Thanh toán" description="Theo dõi tình trạng thanh toán từ nhãn hàng" />

      {overdueCount > 0 && (
        <Alert variant="warning">
          <strong>{overdueCount}</strong> job quá hạn thanh toán
        </Alert>
      )}

      <FilterTabs options={PAYMENT_FILTER} value={statusFilter} onChange={setStatusFilter} />

      <Card padded={false} className="overflow-hidden">
        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : jobs.length === 0 ? (
          <EmptyState
            icon="💰"
            title="Không có job nào"
            description={
              statusFilter ? 'Không có job nào ở trạng thái này.' : 'Chưa có job nào có thông tin thanh toán.'
            }
          />
        ) : (
          <Table>
            <THead>
              <Th>Job</Th>
              <Th>Nhãn hàng</Th>
              <Th>Trạng thái</Th>
              <Th>Ngày đăng</Th>
              <Th>Hạn TT</Th>
              <Th />
            </THead>
            <TBody>
              {jobs.map((job) => {
                const overdue = isPaymentOverdue(job);
                return (
                  <tr
                    key={job.id}
                    className={cn('hover:bg-muted/40 transition-colors', overdue && 'bg-destructive/10')}
                  >
                    <Td className="font-medium text-foreground">{job.name}</Td>
                    <Td className="text-muted-foreground">{job.brand?.name ?? '—'}</Td>
                    <Td>
                      <JobStatusBadge status={job.status} />
                    </Td>
                    <Td className="text-muted-foreground">{formatDate(job.postDate)}</Td>
                    <Td>
                      <span
                        className={overdue ? 'text-destructive-foreground font-semibold' : 'text-muted-foreground'}
                      >
                        {overdue && '⚠️ '}
                        {formatDate(job.paymentExpectedDate)}
                      </span>
                    </Td>
                    <Td className="text-right">
                      <Link
                        href={`/jobs/${job.id}`}
                        className="text-primary hover:text-primary-hover text-xs font-semibold transition-colors"
                      >
                        Xem →
                      </Link>
                    </Td>
                  </tr>
                );
              })}
            </TBody>
          </Table>
        )}
      </Card>
    </>
  );
}
