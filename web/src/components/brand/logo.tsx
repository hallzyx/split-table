import { cx } from "@/lib/cx";

/** A round table, cut once, its halves slid along the seam: an S. Inherits text colour. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="11 5.5 42 53" className={className} fill="currentColor" aria-hidden="true">
      <path className="in-up" d="M30.5 6.5v37a18.5 18.5 0 0 1 0-37Z" />
      <path className="in-down" d="M33.5 20.5v37a18.5 18.5 0 0 0 0-37Z" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-2.5 font-display text-2xl font-extrabold tracking-tight",
        className,
      )}
    >
      <Mark className="h-9 w-auto" />
      SplitTable
    </span>
  );
}
