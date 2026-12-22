import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { cx } from "@/lib/cx";

export function SiteHeader({
  children,
  className,
}: {
  /** Right side: navigation, or the connected member. */
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={className}>
      <div className="wrap flex min-h-20 items-center justify-between gap-4">
        <Link href="/" aria-label="SplitTable home" className="rounded-field text-table">
          <Logo />
        </Link>
        {children}
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="on-dark bg-table-deep text-on-table">
      <div className="wrap flex flex-col gap-4 py-10 sm:flex-row sm:items-center sm:justify-between">
        <Logo className="text-rose" />
        <p className="text-base">Built on BNB Chain, with encryption by Zama.</p>
      </div>
    </footer>
  );
}

/** Frame for product screens: header, optional progress, one narrow column. */
export function PageShell({
  headerRight,
  progress,
  wide = false,
  children,
}: {
  headerRight?: React.ReactNode;
  progress?: React.ReactNode;
  /** Use for screens that show the table next to the task. */
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader>{headerRight}</SiteHeader>
      <main className={cx("wrap flex-1 pt-4 pb-20", !wide && "max-w-3xl")}>
        {progress && <div className="mb-10">{progress}</div>}
        {children}
      </main>
    </div>
  );
}
