import { cx } from "@/lib/cx";

const tones = {
  paper: "bg-white text-ink",
  rose: "bg-rose text-ink",
  table: "on-dark bg-table text-white",
  outline: "bg-transparent text-ink inset-ring-2 inset-ring-line",
};

/** A flat sheet laid on the table. No shadow, no border on the filled tones. */
export function Card({
  tone = "paper",
  className,
  ...props
}: { tone?: keyof typeof tones } & React.ComponentProps<"div">) {
  return <div className={cx("rounded-card p-6 sm:p-8", tones[tone], className)} {...props} />;
}
