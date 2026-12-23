import { useId } from "react";
import { cx } from "@/lib/cx";
import { Gingham } from "./gingham";
import { type SeatNumber, seatVar } from "./seat";

const flap = "[transform-box:fill-box] transition-transform duration-300 ease-slide";

/**
 * The cloth, folded up to travel: something private on its way to one person. Part of an SVG, 120 x 80 around 0,0.
 * `children` are drawn inside, so whatever slides down into it disappears behind the front.
 */
export function Envelope({ open = false, arriving = false, owner, children }: {
  open?: boolean;
  /** Plays once: a covered amount slides in and the flap closes over it. */
  arriving?: boolean;
  /** Whose envelope it is. */
  owner?: { name: string; seat: SeatNumber };
  children?: React.ReactNode;
}) {
  const id = useId();
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <Gingham id={id} check={8} />
      </defs>
      <path
        d="M-57-37 0-80 57-37Z"
        fill={`url(#${id})`}
        className={cx(flap, "origin-bottom stroke-table", open ? "delay-200" : "scale-y-0", arriving && "fill-back")}
        strokeWidth="3"
      />
      <rect x="-60" y="-40" width="120" height="80" rx="12" className="fill-on-table-soft stroke-table" strokeWidth="3" />
      {arriving && (
        <g className="fill-note">
          <rect x="-42" y="-24" width="84" height="46" rx="9" fill={`url(#${id})`} className="stroke-table" strokeWidth="3" />
          <circle cy="-1" r="14" className="fill-white" />
          <text y="7" textAnchor="middle" fontSize="22" fontWeight="800" className="fill-ink font-display">$</text>
        </g>
      )}
      {children}
      <path d="M-60-30-4 8Q0 11 4 8L60-30V28A12 12 0 0 1 48 40H-48A12 12 0 0 1-60 28Z" className="fill-white stroke-table" strokeWidth="3" />
      <path d="M-55 36-14 2M55 36 14 2" className="stroke-line" strokeWidth="3" fill="none" />
      <g className={cx(flap, "origin-top", open ? "scale-y-0" : "delay-200", arriving && "fill-front")}>
        <path d="M-57-38H57L4 11Q0 14-4 11Z" fill={`url(#${id})`} className="stroke-table" strokeWidth="3" />
        <circle cy="7" r="14" className="fill-table" />
        <g transform="translate(-13.5 -6.5) scale(.42)" className="fill-rose">
          <path d="M30.5 6.5v37a18.5 18.5 0 0 1 0-37Z" />
          <path d="M33.5 20.5v37a18.5 18.5 0 0 0 0-37Z" />
        </g>
      </g>
      {owner && (
        <g>
          <circle cx="43" cy="24" r="17" fill={seatVar(owner.seat)} className="stroke-white" strokeWidth="4" />
          <text x="43" y="30.5" textAnchor="middle" fontSize="18" fontWeight="800" className="fill-ink font-display">
            {owner.name.charAt(0)}
          </text>
        </g>
      )}
    </g>
  );
}

/** One envelope on its own. */
export function EnvelopeIcon({ className, ...props }: { className?: string } & React.ComponentProps<typeof Envelope>) {
  return (
    <svg viewBox={props.open ? "-64 -84 128 128" : "-64 -44 128 88"} className={cx("overflow-visible", className)} aria-hidden="true">
      <Envelope {...props} />
    </svg>
  );
}
