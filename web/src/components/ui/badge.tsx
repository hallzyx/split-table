import { cx } from "@/lib/cx";

const tones = {
  neutral: "bg-rose text-ink",
  outline: "text-muted inset-ring-2 inset-ring-line",
  done: "bg-ok-soft text-ok",
  problem: "bg-bad-soft text-bad",
};

export function Badge({
  tone = "neutral",
  className,
  ...props
}: { tone?: keyof typeof tones } & React.ComponentProps<"span">) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold leading-snug",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
