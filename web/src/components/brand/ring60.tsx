import { type SeatNumber, seatVar } from "./seat";

const round = (n: number) => Math.round(n * 100) / 100;

/** Sixty marks around a table: one for each point a member hands out. */
export function Ring60({
  shares,
  children,
  label,
  className,
}: {
  shares: { seat: SeatNumber; points: number }[];
  /** Centre content, as SVG. The viewBox is 240 x 240. */
  children?: React.ReactNode;
  label: string;
  className?: string;
}) {
  const owners = shares.flatMap(({ seat, points }) => Array<SeatNumber>(points).fill(seat));
  return (
    <svg viewBox="0 0 240 240" role="img" aria-label={label} className={className}>
      <circle cx="120" cy="120" r="84" className="fill-table" />
      {Array.from({ length: 60 }, (_, i) => {
        const a = ((i * 6 + 3 - 90) * Math.PI) / 180;
        const owner = owners[i];
        return (
          <line
            key={i}
            x1={round(120 + Math.cos(a) * 95)}
            y1={round(120 + Math.sin(a) * 95)}
            x2={round(120 + Math.cos(a) * 112)}
            y2={round(120 + Math.sin(a) * 112)}
            stroke={owner ? seatVar(owner) : "var(--color-line)"}
            strokeWidth="7"
            strokeLinecap="round"
            className="in-tick"
            style={{ "--at": `calc(var(--start, 0ms) + ${250 + i * 18}ms)` } as React.CSSProperties}
          />
        );
      })}
      {children}
    </svg>
  );
}
