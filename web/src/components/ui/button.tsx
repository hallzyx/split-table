import Link from "next/link";
import { cx } from "@/lib/cx";

const variants = {
  /** The one obvious next action. At most one per screen. */
  primary: "bg-table text-white hover:bg-table-deep",
  secondary: "bg-transparent text-table inset-ring-2 inset-ring-table hover:bg-table hover:text-white",
  /** Primary and secondary on an oxblood surface. */
  "primary-on-dark": "bg-rose text-ink hover:bg-white",
  "secondary-on-dark": "bg-transparent text-white inset-ring-2 inset-ring-rose hover:bg-rose hover:text-ink",
};

const sizes = {
  md: "min-h-11 px-5 text-base",
  lg: "min-h-14 px-7 text-lg",
};

type Look = { variant?: keyof typeof variants; size?: keyof typeof sizes; className?: string };

export const buttonClass = ({ variant = "primary", size = "lg", className }: Look = {}) =>
  cx(
    "inline-flex items-center justify-center gap-2 rounded-full font-display font-bold transition-colors duration-200",
    "disabled:bg-line disabled:text-muted disabled:inset-ring-0",
    variants[variant],
    sizes[size],
    className,
  );

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: Look & React.ComponentProps<"button">) {
  return <button type={type} className={buttonClass({ variant, size, className })} {...props} />;
}

export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: Look & React.ComponentProps<typeof Link>) {
  return <Link className={buttonClass({ variant, size, className })} {...props} />;
}
