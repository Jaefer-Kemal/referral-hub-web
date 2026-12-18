"use client";

import { formatRef } from "@/lib/shortRef";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { Activity, ChevronRight, ClipboardList, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  useGetAuditLogsQuery,
  useGetReferralsLogQuery,
} from "@/features/hospitalAdmin/hospitalAdminApi";
import {
  auditLogCategory,
  parseAuditTimestamp,
} from "@/components/hospital-admin/activity-logs/auditLogDisplay";
import { AuditLogUserCell } from "@/components/hospital-admin/activity-logs/AuditLogUserCell";
import { statusLabel } from "@/lib/referralStatus";
import { describeAudit, isRoutineAudit } from "@/lib/auditText";
import { StatusBadge } from "@/components/StatusBadge";

const RECENT_LIMIT = 15;


function formatLogTimestamp(value: string) {
  if (!value) return "—";
  const normalized = value.includes("T") ? value : value.replace(" ", "T");
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return value;
  return formatDistanceToNow(date, { addSuffix: true });
}

function RecentActivityCard() {
  const { data, isLoading, isError } = useGetAuditLogsQuery({
    page: 1,
    page_size: 40,
  });
  const logs = (data?.data ?? []).filter((log) => !isRoutineAudit(log.resource)).slice(0, RECENT_LIMIT);

  return (
    <Card className="h-full border-none rounded-2xl bg-white shadow-sm dark:bg-slate-950/50 dark:border-slate-800">
      <CardHeader className="flex flex-row items-start justify-between gap-4 border-b border-slate-50 px-8 py-5 dark:border-slate-800">
        <div className="space-y-1">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
            <ClipboardList className="h-4 w-4" />
            Recent activity
          </CardTitle>
          <p className="text-sm font-normal normal-case tracking-normal text-slate-500 dark:text-slate-400">
            Latest audit events across your hospital.
          </p>
        </div>
        <Button variant="ghost" size="sm" className="shrink-0 text-xs" asChild>
          <Link href="/hospital-admin/activity-logs">
            View all
            <ChevronRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="p-8">
        <div className="max-h-[22rem] overflow-y-auto pr-1">
        {isLoading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="h-6 w-6 animate-spin text-slate-300" />
          </div>
        ) : isError ? (
          <p className="py-8 text-center text-sm text-destructive">
            Could not load recent activity.
          </p>
        ) : logs.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No recent activity yet.
          </p>
        ) : (
          <ul className="space-y-3">
            {logs.map((log) => {
              const category = auditLogCategory(log);
              return (
                <li
                  key={log.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/40"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {describeAudit(log.action_type, log.resource)}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-xs capitalize">
                      {category.toLowerCase()}
                    </Badge>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <AuditLogUserCell userId={log.user_id} />
                    <span className="whitespace-nowrap">
                      {formatDistanceToNow(parseAuditTimestamp(log.timestamp), {
                        addSuffix: true,
                      })}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        </div>
      </CardContent>
    </Card>
  );
}

function RecentReferralLogsCard() {
  const { data, isLoading, isError } = useGetReferralsLogQuery({
    page: 1,
    page_size: RECENT_LIMIT,
  });
  const logs = data?.data ?? [];

  return (
    <Card className="h-full border-none rounded-2xl bg-white shadow-sm dark:bg-slate-950/50 dark:border-slate-800">
      <CardHeader className="flex flex-row items-start justify-between gap-4 border-b border-slate-50 px-8 py-5 dark:border-slate-800">
        <div className="space-y-1">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
            <Activity className="h-4 w-4" />
            Referral changes
          </CardTitle>
          <p className="text-sm font-normal normal-case tracking-normal text-slate-500 dark:text-slate-400">
            Latest referral status changes at your hospital.
          </p>
        </div>
        <Button variant="ghost" size="sm" className="shrink-0 text-xs" asChild>
          <Link href="/hospital-admin/referrals">
            View all
            <ChevronRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="p-8">
        <div className="max-h-[22rem] overflow-y-auto pr-1">
        {isLoading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="h-6 w-6 animate-spin text-slate-300" />
          </div>
        ) : isError ? (
          <p className="py-8 text-center text-sm text-destructive">
            Could not load referral logs.
          </p>
        ) : logs.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No referral log entries yet.
          </p>
        ) : (
          <ul className="space-y-3">
            {logs.map((entry) => (
              <li
                key={entry.history_id}
                className="rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/40"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link
                    href={`/hospital-admin/referrals/${entry.referral_id}`}
                    className="text-sm font-semibold text-primary hover:underline"
                  >
                    {formatRef(entry.referral_id)}
                  </Link>
                  <span className="text-xs text-slate-500">
                    {formatLogTimestamp(entry.created_at)}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <StatusBadge status={entry.from_status} />
                  <span className="text-slate-500" aria-label="changed to">→</span>
                  <StatusBadge status={entry.to_status} />
                </div>
                {entry.role && (
                  <p className="mt-2 text-xs text-slate-500">By the {statusLabel(entry.role).toLowerCase()}</p>
                )}
              </li>
            ))}
          </ul>
        )}
        </div>
      </CardContent>
    </Card>
  );
}

/** Replaces the former audit & reports dashboard overview. */
export function HospitalAdminDashboardRecents() {
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
      <RecentActivityCard />
      <RecentReferralLogsCard />
    </div>
  );
}
