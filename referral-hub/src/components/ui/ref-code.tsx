"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";
import { formatRef } from "@/lib/shortRef";

/** A referral's short reference. The full ID is in the tooltip. */
export function RefCode({ id, className = "" }: { id?: string | null; className?: string }) {
  if (!id) return <span className={className}>—</span>;
  return (
    <span className={`font-mono tabular-nums ${className}`} title={`Full ID: ${id}`}>
      {formatRef(id)}
    </span>
  );
}

/**
 * For administrators who need the real ID (support, debugging): a small button that copies it,
 * instead of printing 36 characters on the screen.
 */
export function CopyIdButton({ id, label = "Copy ID", className = "" }: { id?: string | null; label?: string; className?: string }) {
  if (!id) return null;
  return (
    <button
      type="button"
      data-demo-allow
      onClick={async (e) => {
        e.preventDefault();
        e.stopPropagation();
        try {
          await navigator.clipboard.writeText(id);
          toast.success("ID copied");
        } catch {
          toast.error("Could not copy. Your browser blocked it.");
        }
      }}
      title={`Copy the full ID (${id})`}
      className={`inline-flex items-center gap-1 rounded text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline ${className}`}
    >
      <Copy className="h-3 w-3" aria-hidden="true" />
      {label}
    </button>
  );
}
