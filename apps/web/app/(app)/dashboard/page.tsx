'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { RefreshCw } from 'lucide-react';
import { jobsApi, tasksApi, paymentsApi, Job, JobStats, TodayTasksResponse, PaymentStats } from '@/lib/api';
import { cn, formatCurrency, formatDate } from '@/lib/utils';
import { PageHeader } from '@/components/layout/page-header';
import { Alert, Badge, Button, buttonVariants, Card, CardHeader, EmptyState, JobStatusBadge } from '@/components/ui';

const QUICK_ACTIONS = [
  { href: '/jobs/new', label: '+ Tạo job mới', primary: true },
  { href: '/brands', label: '🏷️ Quản lý nhãn hàng', primary: false },
  { href: '/templates', label: '📋 Mẫu việc', primary: false },
  { href: '/payments', label: '💰 Thanh toán', primary: false },
];

function Skeleton({ rows, className }: { rows: number; className: string }) {
  return (
    <div className="space-y-3 py-2">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className={cn('rounded-xl bg-muted animate-pulse', className)} />
      ))}
    </div>
  );
}

const viewAllLink = 'text-xs text-primary hover:text-primary-hover font-semibold transition-colors';

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [jobStats, setJobStats] = useState<JobStats | null>(null);
  const [todayTasks, setTodayTasks] = useState<TodayTasksResponse | null>(null);
  const [paymentStats, setPaymentStats] = useState<PaymentStats | null>(null);
  const [recentJobs, setRecentJobs] = useState<Job[]>([]);

  const [togglingTaskId, setTogglingTaskId] = useState<string | null>(null);

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [statsRes, tasksRes, payRes, jobsRes] = await Promise.all([
        jobsApi.getStats(),
        tasksApi.getToday(),
        paymentsApi.getStats(),
        jobsApi.getAll({ limit: 5 }),
      ]);

      setJobStats(statsRes.data ?? { total: 0, inProgress: 0, completed: 0 });
      setTodayTasks(tasksRes.data ?? { count: 0, tasks: [] });
      setPaymentStats(payRes.data ?? { monthRevenue: 0, pendingRevenue: 0 });

      const rawJobs = jobsRes as any;
      setRecentJobs(rawJobs.data ?? []);
    } catch (err: any) {
      setError(err.message || 'Không thể tải dữ liệu bảng điều khiển');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Quick toggle task completion directly from dashboard
  const handleToggleTask = async (taskId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'COMPLETED' ? 'TODO' : 'COMPLETED';
    setTogglingTaskId(taskId);
    try {
      await tasksApi.update(taskId, { status: nextStatus });
      setTodayTasks((prev) => {
        if (!prev) return null;
        const updatedTasks = prev.tasks.map((t) => (t.id === taskId ? { ...t, status: nextStatus } : t));
        const newCount = updatedTasks.filter((t) => t.status !== 'COMPLETED').length;
        return { count: newCount, tasks: updatedTasks };
      });
    } catch (err: any) {
      alert(err.message || 'Không thể cập nhật trạng thái nhiệm vụ');
    } finally {
      setTogglingTaskId(null);
    }
  };

  const todayCount = todayTasks?.count ?? 0;
  const pending = paymentStats?.pendingRevenue ?? 0;

  const statCards = [
    {
      label: 'Tổng jobs',
      value: loading ? '…' : (jobStats?.total ?? 0),
      icon: '💼',
      color: 'bg-primary/10 text-primary',
      note: loading ? 'Đang tải...' : `${jobStats?.completed ?? 0} đã hoàn thành`,
    },
    {
      label: 'Đang thực hiện',
      value: loading ? '…' : (jobStats?.inProgress ?? 0),
      icon: '🔄',
      color: 'bg-secondary/30 text-secondary-foreground',
      note: 'Jobs đang cần xử lý',
    },
    {
      label: 'Việc đến hạn hôm nay',
      value: loading ? '…' : todayCount,
      icon: '⏰',
      color: todayCount > 0 ? 'bg-destructive/30 text-destructive-foreground' : 'bg-warning/60 text-warning-foreground',
      note: todayCount > 0 ? 'Cần hoàn thành gấp' : 'Không có việc tồn đọng',
    },
    {
      label: 'Doanh thu tháng này',
      value: loading ? '…' : formatCurrency(paymentStats?.monthRevenue ?? 0),
      icon: '💰',
      color: 'bg-soft-sage/60 text-soft-sage-foreground',
      note: pending > 0 ? `+ ${formatCurrency(pending)} chờ thanh toán` : 'Đã hoàn tất thanh toán',
    },
  ];

  return (
    <>
      <PageHeader
        title="Tổng quan công việc"
        description="Theo dõi tất cả jobs, nhiệm vụ và doanh thu của bạn tại đây."
        actions={
          <>
            <Button variant="outline" onClick={loadDashboardData} disabled={loading} title="Làm mới dữ liệu">
              <RefreshCw className={cn('w-4 h-4', loading && 'animate-spin')} />
              {loading ? 'Đang tải...' : 'Làm mới'}
            </Button>
            <Link href="/jobs/new" className={buttonVariants()}>
              + Tạo job mới
            </Link>
          </>
        }
      />

      {error && (
        <Alert
          action={
            <button onClick={loadDashboardData} className="text-xs font-semibold underline hover:opacity-80 cursor-pointer">
              Thử lại
            </button>
          }
        >
          {error}
        </Alert>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s) => (
          <Card key={s.label} className="flex flex-col gap-3 hover:border-primary/40 transition-colors">
            <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center text-xl', s.color)}>{s.icon}</div>
            <div className="min-w-0">
              <p className="text-2xl font-bold text-foreground tracking-tight truncate">{s.value}</p>
              <p className="text-sm font-medium text-foreground mt-0.5">{s.label}</p>
              <p className="text-xs text-muted-foreground mt-0.5 truncate" title={s.note}>
                {s.note}
              </p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recent jobs */}
          <Card>
            <CardHeader
              title="Jobs gần đây"
              meta={!loading && `(${recentJobs.length})`}
              action={
                <Link href="/jobs" className={viewAllLink}>
                  Xem tất cả →
                </Link>
              }
            />

            {loading ? (
              <Skeleton rows={3} className="h-14" />
            ) : recentJobs.length === 0 ? (
              <EmptyState
                compact
                icon="📋"
                title="Chưa có job nào"
                description="Tạo nhãn hàng và job đầu tiên để bắt đầu theo dõi công việc KOC của bạn."
                action={
                  <Link href="/jobs/new" className={buttonVariants()}>
                    + Tạo job đầu tiên
                  </Link>
                }
              />
            ) : (
              <div className="divide-y divide-border">
                {recentJobs.map((j) => (
                  <Link
                    key={j.id}
                    href={`/jobs/${j.id}`}
                    className="py-3 px-2 flex items-center justify-between gap-3 hover:bg-muted/40 rounded-xl transition-colors group"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                          {j.name}
                        </p>
                        {j.brand?.name && <Badge className="py-0.5">{j.brand.name}</Badge>}
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                        {j.postDate && <span>Đăng bài: {formatDate(j.postDate)}</span>}
                        {j._count?.tasks !== undefined && <span>{j._count.tasks} công việc</span>}
                      </div>
                    </div>
                    <JobStatusBadge status={j.status} className="shrink-0" />
                  </Link>
                ))}
              </div>
            )}
          </Card>

          {/* Today's tasks */}
          <Card>
            <CardHeader
              title="Nhiệm vụ cần làm hôm nay"
              meta={
                !loading && (
                  <Badge
                    className={
                      todayCount > 0
                        ? 'bg-destructive/30 text-destructive-foreground'
                        : 'bg-soft-sage/60 text-soft-sage-foreground'
                    }
                  >
                    {todayCount} việc
                  </Badge>
                )
              }
            />

            {loading ? (
              <Skeleton rows={2} className="h-12" />
            ) : !todayTasks?.tasks?.length ? (
              <EmptyState compact icon="🎉" title="Bạn đã hoàn thành hết nhiệm vụ cần làm hôm nay!" />
            ) : (
              <div className="space-y-2">
                {todayTasks.tasks.map((task) => {
                  const done = task.status === 'COMPLETED';
                  return (
                    <div
                      key={task.id}
                      className={cn(
                        'p-3 rounded-xl border flex items-center justify-between gap-3 transition-colors',
                        done ? 'bg-muted/50 border-border opacity-60' : 'bg-card border-card-border hover:border-primary/30',
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => handleToggleTask(task.id, task.status)}
                          disabled={togglingTaskId === task.id}
                          className={cn(
                            'w-5 h-5 rounded-md border flex items-center justify-center transition-colors shrink-0 cursor-pointer',
                            done
                              ? 'bg-primary border-primary text-primary-foreground text-xs'
                              : 'border-card-border hover:border-primary bg-input',
                          )}
                        >
                          {done && '✓'}
                        </button>
                        <div className="min-w-0 flex-1">
                          <p
                            className={cn(
                              'text-sm font-medium truncate',
                              done ? 'line-through text-muted-foreground' : 'text-foreground',
                            )}
                          >
                            {task.title}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            Job: <span className="font-medium text-foreground">{task.job?.name}</span> (
                            {task.job?.brand?.name})
                          </p>
                        </div>
                      </div>
                      {task.dueDate && (
                        <span className="text-xs text-muted-foreground shrink-0">{formatDate(task.dueDate)}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <Card>
            <CardHeader title="Thao tác nhanh" className="mb-3" />
            <div className="flex flex-col gap-2">
              {QUICK_ACTIONS.map((a) => (
                <Link
                  key={a.href}
                  href={a.href}
                  className={buttonVariants({ variant: a.primary ? 'primary' : 'secondary', className: 'w-full' })}
                >
                  {a.label}
                </Link>
              ))}
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Dòng tiền tháng này"
              action={
                <Link href="/payments" className={viewAllLink}>
                  Chi tiết →
                </Link>
              }
            />
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-soft-sage/50 border border-soft-sage flex items-center justify-between">
                <div>
                  <p className="text-xs text-soft-sage-foreground font-medium">Đã thực nhận</p>
                  <p className="text-lg font-bold text-foreground mt-0.5">
                    {loading ? '…' : formatCurrency(paymentStats?.monthRevenue ?? 0)}
                  </p>
                </div>
                <div className="text-xl">✅</div>
              </div>
              <div className="p-3 rounded-xl bg-warning/40 border border-warning flex items-center justify-between">
                <div>
                  <p className="text-xs text-warning-foreground font-medium">Đang chờ thu</p>
                  <p className="text-lg font-bold text-foreground mt-0.5">{loading ? '…' : formatCurrency(pending)}</p>
                </div>
                <div className="text-xl">⏳</div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
