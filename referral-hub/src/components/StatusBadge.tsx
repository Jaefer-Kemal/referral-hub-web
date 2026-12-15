import { cn } from "@/lib/utils";
import { statusClasses, statusLabel, urgencyClasses, urgencyLabel } from "@/lib/referralStatus";

/** The one status badge used on every screen. */
export function StatusBadge({ status, className }: { status?: string | null; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium",
        statusClasses(status),
        className,
      )}
    >
      {statusLabel(status)}
    </span>
  );
}

/** The patient's condition at referral: Critical, Unstable, Urgent, Stable… */
export function UrgencyBadge({ level, className }: { level?: string | null; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium",
        urgencyClasses(level),
        className,
      )}
    >
      {urgencyLabel(level)}
    </span>
  );
}
