"use client";

import { RefCode } from "@/components/ui/ref-code";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, ChevronRight, FileText } from "lucide-react";
import { useGetDepartmentByIdQuery } from "@/features/department/department";
import { ReferralListItem } from "@/types/referral-list";
import { StatusBadge, UrgencyBadge } from "@/components/StatusBadge";

// ── Department Resolver ────────────────────────────────────────────────────────
function DepartmentName({
  id,
  fallback,
}: {
  id?: string | null;
  fallback?: string | null;
}) {
  const { data: department, isLoading } = useGetDepartmentByIdQuery(id ?? "", {
    skip: !id,
  });

  if (!id) {
    return <span className="truncate">{fallback?.trim() || "—"}</span>;
  }
  if (isLoading) {
    return (
      <span className="truncate animate-pulse opacity-50">
        {fallback?.trim() || "Loading…"}
      </span>
    );
  }

  return (
    <span className="truncate">
      {department?.name?.trim() ||
        fallback?.trim() ||
        "Department"}
    </span>
  );
}

function ListDepartmentLabel({ referral }: { referral: ReferralListItem }) {
  // Always resolve via department_id so the table reflects the latest
  // department record (post-rename, post-reassignment, etc.). The
  // response's inline `department` string is only used as a placeholder
  // while the lookup is in flight, or as a fallback when the row has
  // no id at all.
  return (
    <DepartmentName
      id={referral.department_id}
      fallback={referral.department}
    />
  );
}

// ── Row skeleton ──────────────────────────────────────────────────────────────
function RowSkeleton() {
  return (
    <TableRow>
      {[140, 160, 100, 80, 72, 90].map((w, i) => (
        <TableCell key={i} className="py-3 px-4">
          <Skeleton className="h-4 rounded" style={{ width: w }} />
        </TableCell>
      ))}
    </TableRow>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
interface ReferralTableProps {
  /** Referral data to display */
  data?: ReferralListItem[];
  /** Total count of records (for pagination) */
  total?: number;
  /** Initial loading state */
  isLoading?: boolean;
  /** Background re-fetching state */
  isFetching?: boolean;
  /** Current 0-based page index */
  page: number;
  /** Callback when page changes */
  onPageChange: (page: number) => void;
  /** Override the page size (default 8) */
  pageSize?: number;
  /** Extra action column rendered per row */
  actionSlot?: (row: ReferralListItem ) => React.ReactNode;
  /** Link structure for the detail page. Defaults to doctor dashboard path. */
  detailHrefPrefix?: string;
}

export function ReferralTable({ 
  data = [] as ReferralListItem[],
  total = 0,
  isLoading = false,
  isFetching = false,
  page,
  onPageChange,
  pageSize = 8, 
  actionSlot,
  detailHrefPrefix = "/referring-doctor"
}: ReferralTableProps) {
  const rows       = data;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const loading    = isLoading || isFetching;

  return (
    <div className="flex flex-col h-full">
      {/* ── Scrollable table area ─────────────────────────────────────── */}
      <div className="flex-1 overflow-x-auto overflow-y-auto min-h-0 min-w-0">
        <Table className="sm:min-w-[720px]">
          <TableHeader className="sticky top-0 z-10 bg-muted/60 backdrop-blur-sm">
            <TableRow className="hover:bg-transparent border-b border-border/60">

              <TableHead className="px-4 py-3 text-xs font-medium text-muted-foreground">
                Patient
              </TableHead>
              <TableHead className="hidden md:table-cell px-4 py-3 text-xs font-medium text-muted-foreground">
                Diagnosis
              </TableHead>
              <TableHead className="hidden sm:table-cell px-4 py-3 text-xs font-medium text-muted-foreground">
                Department
              </TableHead>
              <TableHead className="hidden md:table-cell px-4 py-3 text-xs font-medium text-muted-foreground">
                Condition
              </TableHead>
              <TableHead className="hidden sm:table-cell px-4 py-3 text-xs font-medium text-muted-foreground">
                Status
              </TableHead>
              <TableHead className="hidden lg:table-cell px-4 py-3 text-xs font-medium text-muted-foreground">
                Date
              </TableHead>
              {actionSlot && (
                <TableHead className="px-4 py-3 text-xs font-medium text-muted-foreground">
                  Actions
                </TableHead>
              )}
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading
              ? Array.from({ length: pageSize }).map((_, i) => <RowSkeleton key={i} />)
              : rows.length === 0
              ? (
                <TableRow>
                  <TableCell colSpan={actionSlot ? 7 : 6} className="py-16 text-center">
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <FileText className="h-8 w-8 opacity-30" />
                      <p className="text-sm">No referrals found</p>
                    </div>
                  </TableCell>
                </TableRow>
              )
              : rows.map((ref) => {
                  const fullName = [ref.patient_first_name, ref.patient_middle_name, ref.patient_last_name]
                    .filter(Boolean).join(" ");
                  const dateStr  = ref.created_at
                    ? formatDistanceToNow(new Date(ref.created_at), { addSuffix: true })
                    : "—";

                  return (
                    <TableRow
                      key={ref.id}
                      className="group border-b border-border/40 transition-colors hover:bg-muted/40"
                    >


                      <TableCell className="p-0">
                        <Link href={`${detailHrefPrefix}/${ref.id}`} className="flex flex-col px-4 py-3 h-full gap-0.5">
                          <span className="text-sm font-medium text-foreground leading-tight">
                            {fullName || "Unknown Patient"}
                          </span>
                          <RefCode id={ref.id} className="text-xs text-muted-foreground" />
                          {/* On phones the other columns are hidden, so the essentials sit under the name. */}
                          <span className="sm:hidden mt-1 text-xs text-muted-foreground line-clamp-2">
                            {ref.diagnosis || "—"}
                          </span>
                          <span className="sm:hidden mt-1.5 flex flex-wrap items-center gap-1.5">
                            <UrgencyBadge level={ref.condition_at_referral} />
                            <StatusBadge status={ref.status} />
                          </span>
                        </Link>
                      </TableCell>

                      <TableCell className="hidden md:table-cell p-0">
                        <Link href={`${detailHrefPrefix}/${ref.id}`} className="flex items-center px-4 py-3 h-full text-sm text-foreground/80 max-w-[22rem]">
                          <span className="line-clamp-2">{ref.diagnosis || "—"}</span>
                        </Link>
                      </TableCell>

                      <TableCell className="hidden sm:table-cell p-0">
                        <Link href={`${detailHrefPrefix}/${ref.id}`} className="flex items-center px-4 py-3 h-full text-sm text-foreground/80 max-w-[150px]">
                          <ListDepartmentLabel referral={ref} />
                        </Link>
                      </TableCell>

                      <TableCell className="hidden md:table-cell p-0">
                        <Link href={`${detailHrefPrefix}/${ref.id}`} className="flex items-center px-4 py-3 h-full">
                          <UrgencyBadge level={ref.condition_at_referral} />
                        </Link>
                      </TableCell>

                      <TableCell className="hidden sm:table-cell p-0">
                        <Link href={`${detailHrefPrefix}/${ref.id}`} className="flex items-center px-4 py-3 h-full">
                          <StatusBadge status={ref.status} />
                        </Link>
                      </TableCell>

                      <TableCell className="hidden lg:table-cell p-0">
                        <Link href={`${detailHrefPrefix}/${ref.id}`} className="flex items-center px-4 py-3 h-full text-xs text-muted-foreground whitespace-nowrap">
                          {dateStr}
                        </Link>
                      </TableCell>

                      {actionSlot && (
                        <TableCell className="px-4 py-3">
                          {actionSlot(ref)}
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })}
          </TableBody>
        </Table>
      </div>

      {/* ── Pagination footer ─────────────────────────────────────────── */}
      <div className="shrink-0 flex flex-col gap-2 border-t border-border/50 px-3 py-2.5 bg-background/80 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <span className="text-xs text-muted-foreground tabular-nums text-center sm:text-left order-2 sm:order-1">
          {total === 0
            ? "No records"
            : `${page * pageSize + 1}–${Math.min((page + 1) * pageSize, total)} of ${total}`}
        </span>

        <div className="flex items-center justify-center gap-1 order-1 sm:order-2 overflow-x-auto max-w-full pb-0.5 sm:pb-0">
          {/* Prev */}
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-30"
            onClick={() => onPageChange(Math.max(0, page - 1))}
            disabled={page === 0 || loading}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          {/* Page number buttons */}
          {Array.from({ length: totalPages }, (_, i) => {
            // Show first, last, and a window around the current page
            const near = Math.abs(i - page) <= 1;
            const isEdge = i === 0 || i === totalPages - 1;
            if (!near && !isEdge) {
              // Show a single ellipsis when skipping
              if (i === 1 || i === totalPages - 2) {
                return (
                  <span key={`ellipsis-${i}`} className="w-8 text-center text-xs text-muted-foreground select-none">
                    …
                  </span>
                );
              }
              return null;
            }
            return (
              <Button
                key={i}
                variant={i === page ? "default" : "ghost"}
                size="sm"
                className={`h-8 w-8 p-0 rounded-md text-xs font-medium tabular-nums transition-colors
                  ${i === page
                    ? "bg-primary text-primary-foreground shadow-sm pointer-events-none"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                onClick={() => onPageChange(i)}
                disabled={loading}
              >
                {i + 1}
              </Button>
            );
          })}

          {/* Next */}
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-30"
            onClick={() => onPageChange(page + 1)}
            disabled={page + 1 >= totalPages || loading}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

      </div>
    </div>
  );
}
