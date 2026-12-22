"use client";

import { useState } from "react";
import { Seat, type SeatNumber } from "@/components/brand/seat";
import { TableSpinner } from "@/components/brand/table-spinner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { addressUrl, short, UNIT } from "@/lib/chain/config";
import type { Table } from "@/lib/chain/read";

export type Person = { name: string; seat: SeatNumber };

export const dollars = (units: bigint | string) =>
  (Number(BigInt(units)) / Number(UNIT)).toLocaleString("en-US", { style: "currency", currency: "USD" });

export function ScreenTitle({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <h1 className="text-title">{title}</h1>
      <p className="mt-4 text-lead text-muted">{children}</p>
    </>
  );
}

/** The one next action, its progress and its errors, always in the same place. */
export function Action({
  label,
  busy,
  error,
  disabled,
  onClick,
}: {
  label: string;
  busy?: string;
  error?: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <div className="mt-8">
      <Button id="next-action" onClick={onClick} disabled={disabled || !!busy} className="w-full sm:w-auto">
        {label}
      </Button>
      <p role="status" className="mt-3 flex min-h-10 items-center gap-3 font-semibold text-muted">
        {busy && <TableSpinner />}
        {busy && `${busy}…`}
      </p>
      {error && (
        <p role="alert" className="rounded-field bg-bad-soft px-4 py-3 text-bad">
          {error}
        </p>
      )}
    </div>
  );
}

export function People({
  people,
  done,
  doneLabel,
  waitingLabel,
}: {
  people: Person[];
  done: boolean[];
  doneLabel: string;
  waitingLabel: string;
}) {
  return (
    <ul className="mt-8 divide-y divide-line rounded-card bg-white px-5">
      {people.map((person, i) => (
        <li key={person.name} className="flex items-center gap-3 py-3">
          <Seat name={person.name} seat={person.seat} />
          <span className="flex-1 font-semibold">{person.name}</span>
          <Badge tone={done[i] ? "done" : "outline"}>{done[i] ? doneLabel : waitingLabel}</Badge>
        </li>
      ))}
    </ul>
  );
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="secondary"
      size="md"
      onClick={async () => {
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
    <details className="mt-10 text-muted">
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
