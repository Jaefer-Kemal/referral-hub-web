"use client";
import { matchesRef } from "@/lib/shortRef";
import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Eye, Search } from "lucide-react";
import { ReferralTable } from "@/components/referral/ReferralTable";
import { useGetArchiveReferralsQuery, useGetReferralsQuery } from "@/features/specialist/specialistApi";
import Link from "next/link";
import { SpecialistDashboardSkeleton } from "@/components/skeletons/SpecialistDashboardSkeleton";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatStrip } from "@/components/shared/StatStrip";
import { statusLabel, urgencyLabel } from "@/lib/referralStatus";

const PAGE_SIZE = 8;
// The incoming queue is short in practice; load it whole so search and counts cover every case.
const QUEUE_LIMIT = 100;

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(0);

  const { data: response, isLoading, isError } = useGetReferralsQuery({ page: 1, limit: QUEUE_LIMIT });
  // Only the totals are needed from these.
  const { data: approved } = useGetArchiveReferralsQuery({ listType: "approved", page: 1, limit: 1 });
  const { data: rejected } = useGetArchiveReferralsQuery({ listType: "rejected", page: 1, limit: 1 });

  const referrals = useMemo(() => response?.data ?? [], [response]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return referrals;
    return referrals.filter((r) =>
      matchesRef(r.id, searchQuery) ||
      [r.patient_first_name, r.patient_middle_name, r.patient_last_name, r.diagnosis, r.department, statusLabel(r.status), urgencyLabel(r.condition_at_referral)]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [referrals, searchQuery]);

  const waiting = response?.total ?? referrals.length;
  const serious = referrals.filter((r) => ["CRITICAL", "UNSTABLE"].includes(String(r.condition_at_referral).toUpperCase())).length;
  const pageRows = filtered.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  if (isLoading) return <SpecialistDashboardSkeleton />;

  if (isError) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <p className="text-base font-medium text-destructive">The referral list could not be loaded. Refresh the page to try again.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto space-y-6">
      <PageHeader
        title="Incoming referrals"
        description="Referrals sent to your department. Open one to read the case and accept, decline or redirect it."
        actions={
          <Button asChild variant="outline">
            <Link href="/receiving-specialist/traige-queue">Open the triage queue</Link>
          </Button>
        }
      />

      <StatStrip
        stats={[
          { label: "Waiting for your decision", value: waiting },
          { label: "Critical or unstable", value: serious, attention: true, hint: "among those waiting" },
          { label: "Accepted", value: approved?.total ?? "–", href: "/receiving-specialist/archive" },
          { label: "Declined", value: rejected?.total ?? "–", href: "/receiving-specialist/archive" },
        ]}
      />

      <Card className="border bg-card shadow-none">
        <CardHeader className="flex flex-col items-start justify-between gap-4 border-b border-border px-6 py-4 sm:flex-row sm:items-center">
          <div>
            <CardTitle className="text-base font-semibold">Waiting for review</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">Newest first. Each case has an AI urgency score inside.</p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              aria-label="Search incoming referrals"
              placeholder="Search patient, diagnosis, status or Ref code"
              className="h-9 bg-background pl-8"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(0);
              }}
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <ReferralTable
            data={pageRows}
            total={filtered.length}
            page={page}
            onPageChange={setPage}
            pageSize={PAGE_SIZE}
            detailHrefPrefix="/receiving-specialist"
            actionSlot={(ref) => (
              <Button asChild type="button" size="icon" variant="ghost" className="text-foreground hover:bg-muted">
                <Link href={`/receiving-specialist/${ref.id}`} aria-label="Open referral">
                  <Eye className="h-5 w-5" />
                </Link>
              </Button>
            )}
          />
        </CardContent>
      </Card>
    </div>
  );
}
