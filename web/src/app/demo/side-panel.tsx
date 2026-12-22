"use client";

import { useState } from "react";
import { Seat } from "@/components/brand/seat";
import { dollars } from "@/components/app/parts";
import { short, txUrl } from "@/lib/chain/config";
import type { Table } from "@/lib/chain/read";
import { cx } from "@/lib/cx";
import { chat, people } from "./content";

export type Entry = { text: string; hash: string };

/** The two things around the task: what the team says, and what a stranger can see. */
export function SidePanel({ progress, table, log }: { progress: number; table?: Table; log: Entry[] }) {
  const [tab, setTab] = useState<"chat" | "public">("chat");
  const tabs = [
    ["chat", "Team chat"],
    ["public", "What the public sees"],
  ] as const;
  return (
    <aside className="self-start rounded-card bg-white p-5 lg:sticky lg:top-4">
      <div role="tablist" aria-label="Around the table" className="flex gap-2">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={cx("min-h-11 flex-1 rounded-full px-3 font-display font-bold", tab === id ? "bg-table text-white" : "inset-ring-2 inset-ring-line")}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "chat" ? (
        <ul className="mt-5 flex max-h-[60vh] flex-col-reverse gap-4 overflow-y-auto" aria-live="polite">
          {chat
            .filter((line) => line.from <= progress)
            .reverse()
            .map((line) => (
              <li key={line.text} className="flex gap-3">
                <Seat name={people[line.who].name} seat={people[line.who].seat} size="sm" />
                <p>
                  <span className="block text-sm font-semibold">{people[line.who].name}</span>
                  {line.text}
                </p>
              </li>
            ))}
        </ul>
      ) : (
        <div className="mt-5">
          {!table ? (
            <p className="text-muted">There is nothing to see until the table exists.</p>
          ) : (
            <>
              <dl className="space-y-3">
                <div>
                  <dt className="text-sm font-semibold text-muted">The rule</dt>
                  <dd>{table.equalPercent}% equal, {100 - table.equalPercent}% by vote</dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold text-muted">Prize split so far</dt>
                  <dd>{dollars(table.paid)}</dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold text-muted">Points anyone gave</dt>
                  <dd>Hidden. Only encrypted values are stored.</dd>
                </div>
                {table.paid > 0n &&
                  table.handles.map((handle, i) => (
                    <div key={people[i].name}>
                      <dt className="text-sm font-semibold text-muted">{people[i].name}&rsquo;s share, as stored</dt>
                      <dd className="break-all text-sm">{short(handle)} (unreadable)</dd>
                    </div>
                  ))}
              </dl>
              <h3 className="mt-5 text-sm font-semibold text-muted">Activity</h3>
              <ol className="mt-2 divide-y divide-line text-sm">
                {log.map((entry) => (
                  <li key={entry.hash} className="flex justify-between gap-3 py-2">
                    <span>{entry.text}</span>
                    {txUrl(entry.hash) ? (
                      <a className="shrink-0 underline" href={txUrl(entry.hash)} target="_blank" rel="noreferrer">See proof</a>
                    ) : (
                      <span className="shrink-0 text-muted">{short(entry.hash)}</span>
                    )}
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>
      )}
    </aside>
  );
}
