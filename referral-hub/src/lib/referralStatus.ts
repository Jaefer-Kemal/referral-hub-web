// One place for how referral statuses are named and coloured on screen.
// Every screen uses these labels so a status reads the same for every role.

export type StatusTone = "neutral" | "info" | "progress" | "success" | "warning" | "danger";

const STATUS: Record<string, { label: string; tone: StatusTone }> = {
  DRAFT: { label: "Draft", tone: "neutral" },
  SUBMITTED: { label: "Submitted", tone: "info" },
  PENDING: { label: "Pending", tone: "info" },
  UNDER_LIAISON_REVIEW: { label: "Liaison review", tone: "progress" },
  NEED_REVISION: { label: "Returned for changes", tone: "warning" },
  FORWARDED: { label: "Sent to hospital", tone: "info" },
  APPROVED: { label: "Approved", tone: "info" },
  UNDER_SPECIALIST_REVIEW: { label: "Specialist review", tone: "progress" },
  ACCEPTED: { label: "Accepted", tone: "success" },
  SCHEDULED: { label: "Scheduled", tone: "success" },
  ARRIVED: { label: "Arrived", tone: "success" },
  ADMITTED: { label: "Admitted", tone: "success" },
  COMPLETED: { label: "Completed", tone: "neutral" },
  REDIRECTED: { label: "Redirected", tone: "warning" },
  REJECTED: { label: "Declined", tone: "danger" },
  REJECTED_BY_LIAISON: { label: "Declined by liaison", tone: "danger" },
  REJECTED_BY_SPECIALIST: { label: "Declined by specialist", tone: "danger" },
  REJECTED_AFTER_SEND: { label: "Declined after sending", tone: "danger" },
  CANCELLED: { label: "Cancelled", tone: "neutral" },
  DECEASED: { label: "Deceased", tone: "neutral" },
  MISSED: { label: "Missed", tone: "danger" },
  EXPECTED: { label: "Expected", tone: "info" },
  WAITING: { label: "Waiting", tone: "warning" },
};

export const TONE_CLASSES: Record<StatusTone, string> = {
  neutral: "bg-muted text-muted-foreground border-border",
  info: "bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/40 dark:text-sky-200 dark:border-sky-900",
  progress: "bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-900",
  success: "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-900",
  warning: "bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-950/40 dark:text-orange-200 dark:border-orange-900",
  danger: "bg-red-50 text-red-800 border-red-200 dark:bg-red-950/40 dark:text-red-200 dark:border-red-900",
};

function normalize(status?: string | null): string {
  return String(status || "").trim().toUpperCase().replace(/[\s-]+/g, "_");
}

/** Plain-language name for any referral or arrival status. */
export function statusLabel(status?: string | null): string {
  const key = normalize(status);
  if (!key) return "Unknown";
  if (STATUS[key]) return STATUS[key].label;
  const words = key.toLowerCase().replace(/_/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function statusTone(status?: string | null): StatusTone {
  return STATUS[normalize(status)]?.tone ?? "neutral";
}

export function statusClasses(status?: string | null): string {
  return TONE_CLASSES[statusTone(status)];
}

/** Statuses where the receiving hospital has said yes. */
export const ACCEPTED_FAMILY = new Set(["ACCEPTED", "SCHEDULED", "ARRIVED", "ADMITTED", "COMPLETED"]);

// ── Clinical urgency ("condition at referral") ──────────────────────────────

const URGENCY: Record<string, { label: string; className: string }> = {
  CRITICAL: { label: "Critical", className: "bg-red-600 text-white border-red-600" },
  EMERGENCY: { label: "Emergency", className: "bg-red-600 text-white border-red-600" },
  UNSTABLE: { label: "Unstable", className: "bg-orange-50 text-orange-800 border-orange-300 dark:bg-orange-950/40 dark:text-orange-200" },
  URGENT: { label: "Urgent", className: "bg-orange-50 text-orange-800 border-orange-300 dark:bg-orange-950/40 dark:text-orange-200" },
  HIGH: { label: "High", className: "bg-orange-50 text-orange-800 border-orange-300 dark:bg-orange-950/40 dark:text-orange-200" },
  STABLE: { label: "Stable", className: "bg-background text-foreground border-border" },
  ROUTINE: { label: "Routine", className: "bg-background text-foreground border-border" },
};

export function urgencyLabel(level?: string | null): string {
  const key = normalize(level);
  return URGENCY[key]?.label ?? (key ? statusLabel(key) : "Not set");
}

export function urgencyClasses(level?: string | null): string {
  return URGENCY[normalize(level)]?.className ?? "bg-background text-muted-foreground border-border";
}

// ── Small display helpers ────────────────────────────────────────────────────

/** Short reference shown instead of a database id, e.g. "#5CFD-C863". */
export function shortRef(id?: string | null): string {
  if (!id) return "";
  const clean = id.replace(/-/g, "").toUpperCase();
  return `#${clean.slice(0, 4)}-${clean.slice(4, 8)}`;
}

/** "17 Dec 2026"; drops the time when it is midnight (date-only scheduling). */
export function formatDay(value?: string | null): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function formatDayTime(value?: string | null): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const midnight = d.getHours() === 0 && d.getMinutes() === 0;
  return midnight
    ? formatDay(value)
    : d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

/** One sentence telling the referring doctor where the referral is now. */
export function statusExplanation(status?: string | null, hospital = "the receiving hospital"): string {
  switch (String(status || "").toUpperCase()) {
    case "DRAFT":
      return "Not sent yet. Finish the form and submit it when it is ready.";
    case "SUBMITTED":
    case "PENDING":
      return "Waiting for your hospital's liaison officer to check it.";
    case "UNDER_LIAISON_REVIEW":
      return "Your hospital's liaison officer is checking it.";
    case "NEED_REVISION":
      return "The liaison officer returned it. Read their note, make the changes and send it again.";
    case "REJECTED_BY_LIAISON":
      return "The liaison officer declined it. Their reason is in the history.";
    case "FORWARDED":
      return `Sent to ${hospital}. Waiting for a specialist to open it.`;
    case "UNDER_SPECIALIST_REVIEW":
      return `A specialist at ${hospital} is reviewing it.`;
    case "ACCEPTED":
      return `${hospital} accepted the patient. An appointment will be booked soon.`;
    case "SCHEDULED":
      return `${hospital} accepted the patient and booked an appointment.`;
    case "COMPLETED":
      return "The patient was seen and the outcome has been recorded.";
    case "REDIRECTED":
      return "The receiving hospital sent the referral on to another hospital that can take the patient sooner.";
    case "REJECTED_BY_SPECIALIST":
    case "REJECTED_AFTER_SEND":
      return `${hospital} declined it. The specialist's reason is in the history.`;
    case "CANCELLED":
      return "This referral was cancelled.";
    default:
      return "";
  }
}
