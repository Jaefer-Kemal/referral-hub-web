"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FilePlus2, Inbox } from "lucide-react";
import { useMemo, useState } from "react";
import { useGetReferralsQuery } from "@/features/referral/referralApi";
import { ReferralDashboardTable } from "./ReferralDashboardTable";
import { formatReferralPatientName, type ReferralListItem } from "@/types/referral-list";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatStrip } from "@/components/shared/StatStrip";
import { StatusBadge } from "@/components/StatusBadge";
import { ACCEPTED_FAMILY } from "@/lib/referralStatus";

const IN_PROGRESS = new Set([
  "SUBMITTED",
  "PENDING",
  "UNDER_LIAISON_REVIEW",
  "FORWARDED",
  "UNDER_SPECIALIST_REVIEW",
  "REDIRECTED",
]);
const NEEDS_DOCTOR = new Set(["NEED_REVISION", "DRAFT"]);

function upper(value?: string | null) {
  return (value ?? "").toUpperCase();
}

// ─── "Needs you" list row ───────────────────────────────────────────────────

function ActionRow({ referral }: { referral: ReferralListItem }) {
  return (
    <li>
      <Link
        href={`/referring-doctor/${referral.id}`}
        className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">
            {formatReferralPatientName(referral) || "Patient"}
          </p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {referral.created_at
              ? `Started ${formatDistanceToNow(new Date(referral.created_at), { addSuffix: true })}`
              : referral.diagnosis || ""}
          </p>
        </div>
        <StatusBadge status={referral.status} />
      </Link>
    </li>
  );
}

const ReferralDashboard = () => {
  const pageSize = 10;
  const [tablePage, setTablePage] = useState(0);

  const { data: statsResponse, isLoading: isStatsLoading } = useGetReferralsQuery({ page: 0, limit: 100 });

  const {
    data: tableResponse,
    isLoading: isTableLoading,
    isFetching: isTableFetching,
  } = useGetReferralsQuery({ page: tablePage, limit: pageSize });

  const allReferrals = useMemo(() => statsResponse?.data ?? [], [statsResponse]);
  const totalItems = statsResponse?.total ?? allReferrals.length;

  // Returned referrals first, then drafts; newest first within each.
  const needsYou = useMemo(
    () =>
      allReferrals
        .filter((r) => NEEDS_DOCTOR.has(upper(r.status)))
        .slice()
        .sort((a, b) => {
          const ra = upper(a.status) === "NEED_REVISION" ? 0 : 1;
          const rb = upper(b.status) === "NEED_REVISION" ? 0 : 1;
          if (ra !== rb) return ra - rb;
          return new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime();
        }),
    [allReferrals],
  );
  const inProgress = allReferrals.filter((r) => IN_PROGRESS.has(upper(r.status))).length;
  const accepted = allReferrals.filter((r) => ACCEPTED_FAMILY.has(upper(r.status))).length;
  const returned = allReferrals.filter((r) => upper(r.status) === "NEED_REVISION").length;

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <PageHeader
        title="Your referrals"
        description="Everything you have referred, and where each patient is now."
        actions={
          <Button asChild>
            <Link href="/referring-doctor/newReferral">
              <FilePlus2 className="h-4 w-4" />
              New referral
            </Link>
          </Button>
        }
      />

      <StatStrip
        loading={isStatsLoading}
        stats={[
          { label: "All referrals", value: totalItems, href: "/referring-doctor/myReferral" },
          { label: "In progress", value: inProgress, hint: "with the liaison or the hospital" },
          { label: "Accepted", value: accepted, hint: "including scheduled and completed" },
          { label: "Returned to you", value: returned, hint: "need changes before sending", attention: true },
        ]}
      />

      <div className="flex min-h-0 flex-1 flex-col gap-6 lg:flex-row">
        <div className="order-2 flex min-h-0 min-w-0 flex-1 flex-col lg:order-1">
          <h2 className="mb-3 text-base font-semibold text-foreground">All referrals</h2>
          <Card className="flex min-h-0 flex-1 flex-col gap-0 overflow-hidden border py-0 shadow-none">
            <ReferralDashboardTable
              data={tableResponse?.data}
              total={tableResponse?.total}
              isLoading={isTableLoading}
              isFetching={isTableFetching}
              page={tablePage}
              onPageChange={setTablePage}
              pageSize={pageSize}
            />
          </Card>
        </div>

        <aside className="order-1 flex w-full shrink-0 flex-col lg:order-2 lg:w-[320px]">
          <h2 className="mb-3 text-base font-semibold text-foreground">Needs you</h2>
          <Card className="overflow-hidden border py-0 shadow-none">
            <CardContent className="max-h-[560px] overflow-y-auto p-0">
              {isStatsLoading ? (
                <div className="flex flex-col gap-2 p-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-12 animate-pulse rounded-lg bg-muted" />
                  ))}
                </div>
              ) : needsYou.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center text-muted-foreground">
                  <Inbox className="h-7 w-7 opacity-40" />
                  <p className="text-sm font-medium text-foreground">Nothing waiting for you</p>
                  <p className="text-xs">Drafts and referrals returned for changes will show up here.</p>
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {needsYou.map((r) => (
                    <ActionRow key={r.id} referral={r} />
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
};

export default ReferralDashboard;
