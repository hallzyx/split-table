"use client";

import { useState } from "react";
import { EnvelopeIcon } from "@/components/brand/envelope";
import { Seat, type SeatNumber } from "@/components/brand/seat";
import { Button } from "@/components/ui/button";
import { addressUrl, short, UNIT } from "@/lib/chain/config";
import type { Table } from "@/lib/chain/read";
import { cx } from "@/lib/cx";

export type Person = { name: string; seat: SeatNumber };

export const dollars = (units: bigint | string) =>
  (Number(BigInt(units)) / Number(UNIT)).toLocaleString("en-US", { style: "currency", currency: "USD" });

export function ScreenTitle({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      {/* Takes the focus when a waiting scene opens onto this screen. */}
      <h1 tabIndex={-1} className="text-title outline-none">{title}</h1>
      <p className="mt-3 text-lead text-muted">{children}</p>
    </>
  );
}

/** The one next action and its errors, always in the same place. While it runs, `WorkArea` shows the scene. */
export function Action({
  label,
  busy,
  error,
  disabled,
  onClick,
  aside,
  children,
}: {
  label: string;
  busy?: string;
  error?: string;
  disabled?: boolean;
  onClick: () => void;
  /** Another way out, next to the button. */
  aside?: React.ReactNode;
  /** What to know before pressing it. */
  children?: React.ReactNode;
}) {
  return (
    <div className="mt-6">
      {children && <p className="mb-3 text-muted">{children}</p>}
      <div className="flex flex-wrap items-center gap-3">
        <Button id="next-action" onClick={onClick} disabled={disabled || !!busy} className="w-full sm:w-auto">
          {label}
        </Button>
        {aside}
      </div>
      {error && (
        <p role="alert" className="mt-4 rounded-field bg-bad-soft px-4 py-3 text-bad">
          {error}
        </p>
      )}
    </div>
  );
}

/** The same places as in every drawing of the table: Mia top left, Leo right, Ana bottom left. */
const places = ["left-[13%] top-[26%] sm:left-[19%]", "left-[87%] top-1/2 sm:left-[81%]", "left-[13%] top-[74%] sm:left-[19%]"];
const chairFace = ["rotate-24", "rotate-180", "-rotate-24"];

/**
 * The team around its table, seen from above. A person who has not acted yet is an empty chair, so progress can be
 * read from across the room. The words under each seat say the same.
 */
export function TableTop({ people, done, me, doneLabel, waitingLabel, doneMark, children }: {
  people: Person[];
  done: boolean[];
  /** Whose turn it is. */
  me?: number;
  doneLabel: string;
  waitingLabel: string;
  /** Laid on the table in front of everyone who is done. */
  doneMark?: "tick" | "envelope";
  /** The middle of the table. */
  children?: React.ReactNode;
}) {
  return (
    <div className="relative mt-5 h-72 overflow-hidden rounded-card bg-rose sm:h-62">
      <span className="absolute top-1/2 left-1/2 size-42 -translate-x-1/2 -translate-y-1/2 rounded-full bg-table sm:size-52" />
      <div className="absolute top-1/2 left-1/2 grid w-32 -translate-x-1/2 -translate-y-1/2 place-items-center text-center text-white">{children}</div>
      <ul>
        {people.map((person, i) => {
          const turn = i === me && !done[i];
          return (
            <li key={person.name} className={cx("absolute flex w-24 -translate-x-1/2 -translate-y-1/2 flex-col items-center sm:w-44 sm:gap-3", i === 1 ? "sm:flex-row" : "sm:flex-row-reverse", places[i])}>
              <span className="relative grid size-16 place-items-center">
                <svg viewBox="-34 -34 68 68" className={cx("absolute inset-0 text-table", chairFace[i])} aria-hidden="true">
                  <path d="M-16-26A31 31 0 0 0-16 26" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
                </svg>
                {done[i] ? (
                  <span className="pop"><Seat name={person.name} seat={person.seat} /></span>
                ) : (
                  <span aria-hidden="true" className={cx("grid size-11 place-items-center rounded-full border-2 border-dashed border-table font-display text-lg font-extrabold", turn && "loop-halo bg-white")}>
                    {person.name.charAt(0)}
                  </span>
                )}
                {done[i] && doneMark === "envelope" && (
                  <span className={cx("pop absolute w-11 sm:w-15", i === 1 ? "right-11 sm:right-14" : "left-11 sm:left-14")}><EnvelopeIcon /></span>
                )}
              </span>
              <span className={cx("text-center leading-tight sm:flex-1", i === 1 ? "sm:text-left" : "sm:text-right")}>
                <span className="block font-semibold">{person.name}{turn && person.name !== "You" && " (you)"}</span>
                <span className={cx("text-sm", done[i] ? "font-semibold text-ok" : "text-muted")}>{done[i] ? doneLabel : turn ? "Your turn" : waitingLabel}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** The rule as one bar: the solid part is the same for everyone, the checked part follows secret votes. */
export function RuleBar({ equal, className, compact = false, onDark = false }: { equal: number; className?: string; compact?: boolean; onDark?: boolean }) {
  return (
    <span className={cx("flex gap-1 font-display font-bold", compact ? "h-8 text-sm" : "h-11", className)}>
      <span className={cx("grid min-w-0 place-items-center rounded-l-full whitespace-nowrap transition-[width] duration-500 ease-slide", onDark ? "bg-rose text-ink" : "bg-table text-white")} style={{ width: `${equal}%` }}>
        {equal}% {!compact && "equal"}
      </span>
      <span className="gingham grid min-w-0 flex-1 place-items-center rounded-r-full [--check:7px]">
        <span className="rounded-full bg-white px-2.5 text-ink leading-snug whitespace-nowrap">{100 - equal}% {!compact && "by vote"}</span>
      </span>
    </span>
  );
}

export function CopyButton({ text, label, onCopy }: { text: string; label: string; onCopy?: () => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="secondary"
      size="md"
      onClick={async () => {
        onCopy?.();
        await navigator.clipboard.writeText(text).then(
          () => setCopied(true),
          () => setCopied(false),
        );
      }}
    >
      {copied ? "Copied" : label}
    </Button>
  );
}

export function Technical({ table }: { table: Table }) {
  const url = addressUrl(table.address);
  return (
    <details className="mt-8 text-muted">
      <summary className="cursor-pointer font-semibold">Technical details</summary>
      <dl className="mt-3 space-y-2 text-sm break-all">
        <div>
          <dt className="font-semibold">Table contract</dt>
          <dd>
            {url ? (
              <a className="underline" href={url} target="_blank" rel="noreferrer">
                {table.address}
              </a>
            ) : (
              table.address
            )}
          </dd>
        </div>
        {table.members.map((m, i) => (
          <div key={m}>
            <dt className="font-semibold">Seat {i + 1}</dt>
            <dd>{short(m)}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
