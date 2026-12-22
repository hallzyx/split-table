import { cx } from "@/lib/cx";

/** Where the team is in the flow. `current` is zero-based. */
export function Steps({
  steps,
  current,
  className,
}: {
  steps: string[];
  current: number;
  className?: string;
}) {
  return (
    <nav aria-label="Progress" className={className}>
      <p className="font-semibold sm:hidden" aria-hidden="true">
        Step {current + 1} of {steps.length}: {steps[current]}
      </p>
      <ol className="mt-2 flex gap-1.5 sm:mt-0 sm:gap-2">
        {steps.map((step, i) => (
          <li key={step} aria-current={i === current ? "step" : undefined} className="flex-1">
            <span
              aria-hidden="true"
              className={cx(
                "block h-2 rounded-full",
                i < current && "bg-table",
                i === current && "bg-cloth",
                i > current && "bg-line",
              )}
            />
            <span
              className={cx(
                "mt-2 block text-sm max-sm:sr-only",
                i === current ? "font-semibold text-ink" : "text-muted",
              )}
            >
              {step}
              {i < current && <span className="sr-only"> (done)</span>}
            </span>
          </li>
        ))}
      </ol>
    </nav>
  );
}
