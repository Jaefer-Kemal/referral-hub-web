"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { toast } from "sonner";
import { IS_DEMO } from "@/lib/demo";

/**
 * Read-only demo: switch off every control that changes data, so a visitor never
 * clicks something that only fails afterwards. The server refuses these requests too
 * (DEMO_READ_ONLY), so this is about clarity, not security.
 *
 * Only controls that say they change something are disabled (Accept, Decline, Save, Delete,
 * Schedule, Send ...). Navigation, tabs, filters, search, pagination, the theme switch, sign out
 * and dialog "Cancel" / "Close" keep working. Mark a button with data-demo-allow to exempt it.
 */
const WRITE_LABEL =
  /^(accept|reject|decline|redirect|release|change department|delete|remove|deactivate|activate|suspend|unsuspend|restore|revoke|save|update|submit|send|forward|approve|create|add|invite|assign|schedule|run batch|book|reschedule|mark|confirm|override|upload|change password|resend|archive|cancel referral|publish|enable|disable|import|register|record|release|reassign|transfer|admit|discharge|complete|close referral|re-?open|withdraw|manual severity override|score again|share|resubmit|force logout|link department|change head|unlink|change doctor|check[ -]?in|change profile picture|change photo|change picture|remove picture)\b/i;

// Things that only navigate or change the view, even if their label starts like a write.
const SAFE_LABEL = /^(add filter|new chat|send feedback)$/i;

const MESSAGE = "Read-only demo: changes are turned off";

function labelOf(el: Element): string {
  const aria = el.getAttribute("aria-label");
  const text = (el.textContent || "").replace(/\s+/g, " ").trim();
  return (aria || text || el.getAttribute("title") || "").trim();
}

function lock(root: ParentNode) {
  root
    .querySelectorAll<HTMLElement>('button, [role="button"], [role="menuitem"], input[type="submit"]')
    .forEach((el) => {
      if (el.dataset.demoLocked || el.hasAttribute("data-demo-allow")) return;
      if (el.getAttribute("role") === "tab" || el.getAttribute("role") === "combobox") return;
      const label = labelOf(el);
      if (!label || SAFE_LABEL.test(label) || !WRITE_LABEL.test(label)) return;
      el.dataset.demoLocked = "true";
      el.setAttribute("disabled", "");
      el.setAttribute("aria-disabled", "true");
      el.setAttribute("data-disabled", "");
      el.setAttribute("title", MESSAGE);
      el.style.opacity = "0.5";
      el.style.cursor = "not-allowed";
    });
}

export function DemoReadOnlyGuard() {
  const pathname = usePathname();

  useEffect(() => {
    if (!IS_DEMO) return;
    if (pathname.startsWith("/login") || pathname.startsWith("/forgot-password") || pathname === "/") return;

    lock(document);

    let queued = false;
    const observer = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        // React may have re-rendered a button and dropped our attribute; locking again is harmless.
        document.querySelectorAll<HTMLElement>("[data-demo-locked]").forEach((el) => {
          if (!el.hasAttribute("disabled")) el.setAttribute("disabled", "");
        });
        lock(document);
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });

    // Pressing Enter in a form would bypass a disabled Save button.
    const onSubmit = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
      toast.info("This is a read-only demo. Changes are turned off.");
    };
    document.addEventListener("submit", onSubmit, true);

    // Menu items and custom buttons cannot use the disabled attribute, so stop their clicks here.
    const onClick = (e: Event) => {
      const target = e.target as Element | null;
      if (target?.closest("[data-demo-locked]")) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    document.addEventListener("click", onClick, true);

    return () => {
      observer.disconnect();
      document.removeEventListener("submit", onSubmit, true);
      document.removeEventListener("click", onClick, true);
    };
  }, [pathname]);

  return null;
}
