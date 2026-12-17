// The mark: a patient's route from one hospital to another, drawn as three stops on a line.
export function RouteMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 16" className={className} fill="none" aria-hidden="true">
      <path d="M4 8h32" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="4" cy="8" r="3" fill="currentColor" />
      <circle cx="20" cy="8" r="3" fill="currentColor" />
      <circle cx="36" cy="8" r="3.5" fill="#fff1b8" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}
