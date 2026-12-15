import Link from "next/link";
import { cn } from "@/lib/utils";

export interface Stat {
  label: string;
  value: number | string;
  /** Short plain note under the number, e.g. "needs a decision". */
  hint?: string;
  href?: string;
  /** Draws attention when the number needs action (e.g. critical cases waiting). */
  attention?: boolean;
}

/** One row of summary numbers. Real counts only; no trend arrows. */
export function StatStrip({ stats, loading }: { stats: Stat[]; loading?: boolean }) {
  const cols =
    stats.length >= 6
      ? "sm:grid-cols-3 xl:grid-cols-6"
      : stats.length >= 4
        ? "sm:grid-cols-2 lg:grid-cols-4"
        : stats.length === 3
          ? "sm:grid-cols-3"
          : "sm:grid-cols-2";
  return (
    <dl className={cn("grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-border bg-border", cols)}>
      {stats.map((s) => {
        const body = (
          <>
            <dt className="text-sm text-muted-foreground">{s.label}</dt>
            <dd
              className={cn(
                "mt-1 text-2xl font-semibold tabular-nums",
                s.attention && Number(s.value) > 0 ? "text-red-700 dark:text-red-400" : "text-foreground",
              )}
            >
              {loading ? "–" : s.value}
            </dd>
            {s.hint && <p className="mt-0.5 text-xs text-muted-foreground">{s.hint}</p>}
          </>
        );
        const cls = cn(
          "block bg-card px-5 py-4",
          s.href && "transition-colors hover:bg-muted",
        );
        return s.href ? (
          <Link key={s.label} href={s.href} className={cls}>
            {body}
          </Link>
        ) : (
          <div key={s.label} className={cls}>
            {body}
          </div>
        );
      })}
    </dl>
  );
}
