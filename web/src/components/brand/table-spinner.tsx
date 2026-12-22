import { cx } from "@/lib/cx";

const round = (n: number) => Math.round(n * 100) / 100;

/**
 * The brand's busy sign: the table closes and is cut again while points go round it.
 * Decorative, so always show words next to it that say what is happening.
 */
export function TableSpinner({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cx("size-10 shrink-0 text-table", className)} aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => {
        const a = ((i * 30 + 15 - 90) * Math.PI) / 180;
        return (
          <line
            key={i}
            x1={round(32 + Math.cos(a) * 26)}
            y1={round(32 + Math.sin(a) * 26)}
            x2={round(32 + Math.cos(a) * 30)}
            y2={round(32 + Math.sin(a) * 30)}
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            className="spin-point"
            style={{ animationDelay: `${i * 150 - 1800}ms` }}
          />
        );
      })}
      <g fill="currentColor">
        <path className="spin-half [--from:4.5px]" d="M31 13.5v28a14 14 0 0 1 0-28Z" />
        <path className="spin-half [--from:-4.5px]" d="M33 22.5v28a14 14 0 0 0 0-28Z" />
      </g>
    </svg>
  );
}
