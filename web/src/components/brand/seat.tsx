import { cx } from "@/lib/cx";

export type SeatNumber = 1 | 2 | 3 | 4 | 5 | 6;

export const seatBg: Record<SeatNumber, string> = {
  1: "bg-seat-1",
  2: "bg-seat-2",
  3: "bg-seat-3",
  4: "bg-seat-4",
  5: "bg-seat-5",
  6: "bg-seat-6",
};

export const seatVar = (seat: SeatNumber) => `var(--color-seat-${seat})`;

const sizes = { sm: "size-8 text-sm", md: "size-11 text-lg", lg: "size-14 text-2xl" };

/**
 * A person at the table. Keep one seat number per member on every screen.
 * Show the name next to it, or pass `label` when the name is not visible.
 */
export function Seat({
  name,
  seat,
  size = "md",
  label = false,
  className,
}: {
  name: string;
  seat: SeatNumber;
  size?: keyof typeof sizes;
  label?: boolean;
  className?: string;
}) {
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label ? name : undefined}
      aria-hidden={label ? undefined : true}
      className={cx(
        "inline-grid shrink-0 place-items-center rounded-full font-display font-extrabold leading-none text-ink",
        seatBg[seat],
        sizes[size],
        className,
      )}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
