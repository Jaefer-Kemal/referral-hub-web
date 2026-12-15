'use client';

import Link from 'next/link';
import { format } from 'date-fns';
import {
  Zap,
  ArrowRight,
  CheckCircle2,
  XCircle,
  BarChart3,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';

import {
  useGetDashboardStatsQuery,
  useGetDashboardTrendsQuery,
  useGetPriorityBucketsQuery,
} from '@/features/department-head/departmentHeadApi';
import type {
  DashboardStats,
  TrendEntry,
  TopWaiting,
} from '@/types/department-head';
import { statusLabel } from "@/lib/referralStatus";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatStrip } from "@/components/shared/StatStrip";

// ─── Status Breakdown Chart ───────────────────────────────────────────────────

function StatusBreakdownChart({ stats }: { stats: DashboardStats }) {
  const data = (stats.status_counts || [])
    .filter((s) => s.count > 0)
    .map((s) => ({
      name: statusLabel(s.status),
      count: s.count,
      fill: 'var(--primary)',
    }));

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
        <BarChart3 className="h-10 w-10 opacity-30 mb-2" />
        <p className="text-sm">No referral data</p>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ left: 0, right: 16, top: 0, bottom: 0 }}
      >
        <CartesianGrid horizontal={false} strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} />
        <YAxis
          type="category"
          dataKey="name"
          width={160}
          tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
        />
        <Tooltip
          contentStyle={{
            background: 'var(--popover)',
            border: '1px solid var(--border)',
            borderRadius: 8,
            fontSize: 12,
          }}
          cursor={{ fill: 'var(--muted)' }}
        />
        <Bar dataKey="count" radius={[0, 4, 4, 0]} fill="var(--primary)" />
      </BarChart>
    </ResponsiveContainer>
  );
}

// ─── Trends Chart ─────────────────────────────────────────────────────────────

function TrendsChart({ data }: { data: TrendEntry[] }) {
  const chartData = data.map((d) => ({
    date: format(new Date(d.date), 'd MMM'),
    booked: d.booked_slots,
    capacity: d.max_slots,
  }));
  const capacity = chartData.length ? chartData[chartData.length - 1].capacity : 0;

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={chartData} margin={{ top: 8, right: 16, bottom: 0, left: -16 }}>
        <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} interval="preserveStartEnd" />
        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} domain={[0, Math.max(capacity, 1)]} />
        <Tooltip
          formatter={(value, name) => [value, name === 'booked' ? 'Patients booked' : 'Daily capacity']}
          contentStyle={{
            background: 'var(--popover)',
            border: '1px solid var(--border)',
            borderRadius: 8,
            fontSize: 12,
          }}
          cursor={{ fill: 'var(--muted)' }}
        />
        {capacity > 0 && (
          <ReferenceLine y={capacity} stroke="var(--muted-foreground)" strokeDasharray="4 3" label={{ value: `Capacity ${capacity}`, position: 'insideTopRight', fontSize: 11, fill: 'var(--muted-foreground)' }} />
        )}
        <Bar dataKey="booked" fill="var(--primary)" radius={[3, 3, 0, 0]} maxBarSize={28} />
      </BarChart>
    </ResponsiveContainer>
  );
}

// ─── Highest priority list ────────────────────────────────────────────────────

function waitingText(days: number) {
  if (days <= 0) return 'Referred today';
  if (days === 1) return 'Referred yesterday';
  return `Referred ${days} days ago`;
}

function TopWaitingRow({ item }: { item: TopWaiting }) {
  return (
    <Link
      href={`/department-head/triage-queue/${item.referral_id}`}
      className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-muted/40"
    >
      <span className="inline-flex min-w-[3.25rem] justify-center rounded-md border border-border bg-muted px-1.5 py-0.5 text-sm font-semibold tabular-nums text-foreground">
        {item.composite_score.toFixed(0)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-foreground">{item.patient_name || 'Patient'}</span>
        <span className="text-xs text-muted-foreground">{waitingText(item.waiting_days)}</span>
      </span>
      <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
    </Link>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────

export default function DeptHeadDashboard() {
  const {
    data: stats,
    isLoading: isStatsLoading,
    isError: isStatsError,
  } = useGetDashboardStatsQuery(undefined, { pollingInterval: 60_000 });

  const { data: trends = [], isLoading: isTrendsLoading } =
    useGetDashboardTrendsQuery(14, { pollingInterval: 60_000 });

  const { data: buckets } = useGetPriorityBucketsQuery(undefined, {
    pollingInterval: 90_000,
  });

  const today = format(new Date(), 'EEEE d MMMM yyyy');

  if (isStatsLoading) {
    return (
      <div className="mx-auto max-w-[1400px] space-y-4">
        <Skeleton className="h-12 w-72 rounded-lg" />
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  }

  if (isStatsError || !stats) {
    return (
      <div className="mx-auto max-w-[1400px]">
        <Card className="border-destructive/50 bg-destructive/5">
          <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
            <XCircle className="h-10 w-10 text-destructive" />
            <div>
              <p className="font-semibold text-foreground">The overview could not be loaded</p>
              <p className="mt-1 text-sm text-muted-foreground">Check your connection, then try again.</p>
            </div>
            <Button variant="outline" onClick={() => window.location.reload()}>
              Try again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const cap = stats.today_capacity;
  const waiting = stats.waiting_queue_size ?? 0;

  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      <PageHeader
        title="Department overview"
        description={today}
        actions={
          <Button asChild variant={waiting > 0 ? 'default' : 'outline'}>
            <Link href="/department-head/schedule/batch">
              <Zap className="h-4 w-4" />
              {waiting > 0 ? `Schedule ${waiting} waiting ${waiting === 1 ? 'patient' : 'patients'}` : 'Batch scheduling'}
            </Link>
          </Button>
        }
      />

      <StatStrip
        stats={[
          {
            label: 'Booked today',
            value: cap ? `${cap.booked_slots} of ${cap.max_slots}` : '–',
            hint: cap
              ? cap.is_full
                ? 'Full today'
                : stats.active_overrides > 0
                  ? `${stats.active_overrides} capacity ${stats.active_overrides === 1 ? 'change' : 'changes'} active`
                  : `${Math.max(cap.max_slots - cap.booked_slots, 0)} places left`
              : 'No capacity set for today',
            href: '/department-head/capacity',
          },
          { label: 'Waiting to be scheduled', value: waiting, href: '/department-head/triage-queue', attention: true },
          { label: 'Booked next 7 days', value: stats.scheduled_next_7_days, href: '/department-head/schedule' },
          { label: 'Missed in the last 7 days', value: stats.missed_last_7_days, href: '/department-head/schedule', attention: true },
        ]}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card className="border bg-card shadow-none lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border px-5 py-3">
            <div>
              <CardTitle className="text-sm font-semibold">Highest priority</CardTitle>
              <p className="mt-0.5 text-xs text-muted-foreground">Waiting or booked, by urgency score</p>
            </div>
            <Link href="/department-head/triage-queue" className="text-sm font-medium text-primary hover:underline">
              Triage queue
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {!buckets?.top_waiting || buckets.top_waiting.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
                <CheckCircle2 className="mb-2 h-8 w-8 opacity-40" />
                <p className="text-sm">No patients in the queue</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {buckets.top_waiting.slice(0, 5).map((item) => (
                  <TopWaitingRow key={item.referral_id} item={item} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border bg-card shadow-none lg:col-span-3">
          <CardHeader className="border-b border-border px-5 py-3">
            <CardTitle className="text-sm font-semibold">Referrals by status</CardTitle>
          </CardHeader>
          <CardContent className="p-5">
            <StatusBreakdownChart stats={stats} />
          </CardContent>
        </Card>
      </div>

      <Card className="border bg-card shadow-none">
        <CardHeader className="border-b border-border px-5 py-3">
          <CardTitle className="text-sm font-semibold">Patients booked per day, last 14 days</CardTitle>
        </CardHeader>
        <CardContent className="p-5">
          {isTrendsLoading ? (
            <Skeleton className="h-52 w-full" />
          ) : trends.length > 0 ? (
            <TrendsChart data={trends} />
          ) : (
            <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
              No bookings in the last 14 days
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
