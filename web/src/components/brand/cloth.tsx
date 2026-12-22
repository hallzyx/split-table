import { cx } from "@/lib/cx";

/**
 * The brand's sign for "private". Covers a value until its owner lifts it.
 * Never render the real value while covered: leave `children` empty until it is known.
 */
export function Cloth({
  lifted = false,
  label = "Private",
  children,
  className,
}: {
  lifted?: boolean;
  /** Read by screen readers while covered. */
  label?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cx(
        "relative inline-grid h-11 min-w-24 items-center overflow-hidden rounded-field",
        className,
      )}
    >
      {lifted ? (
        <span className="px-2 text-center font-display text-2xl font-extrabold tabular-nums">
          {children}
        </span>
      ) : (
        <span className="sr-only">{label}</span>
      )}
      <span
        aria-hidden="true"
        className={cx(
          "in-cloth gingham absolute inset-0 rounded-field transition-transform duration-700 ease-slide",
          lifted && "-translate-y-[135%] -rotate-6",
        )}
      />
    </span>
  );
}
