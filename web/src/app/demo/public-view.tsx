import { dollars, RuleBar } from "@/components/app/parts";
import { Seat } from "@/components/brand/seat";
import { short, txUrl } from "@/lib/chain/config";
import type { Table } from "@/lib/chain/read";
import { people } from "./content";

export type Entry = { text: string; hash: string };

const Yes = ({ label }: { label: string }) => (
  <svg viewBox="0 0 16 16" className="pop mx-auto size-5 text-ok" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={label}><path d="m2.5 8.5 3.5 3.5 7.5-8" /></svg>
);
const NotYet = () => <span className="mx-auto block h-0.5 w-3 rounded-full bg-control"><span className="sr-only">not yet</span></span>;
const Covered = ({ label }: { label: string }) => <span className="gingham pop mx-auto block h-7 w-12 rounded-full [--check:6px]"><span className="sr-only">{label}</span></span>;

/** The same table through a stranger's eyes. White is open to anyone; checked is stored but unreadable. */
export function PublicView({ table, log, converted }: { table?: Table; log: Entry[]; converted: (string | undefined)[] }) {
  if (!table) {
    return (
      <div className="grid flex-1 place-content-center gap-3 px-8 text-center text-muted">
        <span className="mx-auto size-20 rounded-full border-3 border-dashed border-control" aria-hidden="true" />
        <p>There is nothing to see until the table exists.</p>
      </div>
    );
  }
  return (
    <div tabIndex={0} role="region" aria-label="What the public sees" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-5">
      <p className="mt-1 text-sm text-muted">Anyone in the world can look this up.</p>
      <RuleBar equal={table.equalPercent} className="mt-3" />
      <p className="mt-3 flex items-baseline justify-between rounded-field bg-blush px-4 py-2.5">
        <span className="text-sm font-semibold text-muted">{table.paid > 0n ? "Prize split" : "Prize on the table"}</span>
        <span className="font-display text-2xl font-extrabold tabular-nums">{dollars(table.paid > 0n ? table.paid : table.waiting)}</span>
      </p>

      <table className="mt-3 w-full table-fixed text-sm">
        <thead className="text-muted">
          <tr>
            <th scope="col" className="w-[34%] py-1.5 text-left font-semibold">Seat</th>
            {["Agreed", "Voted", "Points", "Share"].map((h) => <th key={h} scope="col" className="font-semibold">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {people.map((person, i) => (
            <tr key={person.name} className="border-t-2 border-line text-center">
              <th scope="row" className="py-2 text-left font-normal">
                <span className="flex items-center gap-2">
                  <Seat name={person.name} seat={person.seat} size="sm" />
                  <span className="min-w-0 leading-tight"><span className="block font-semibold">{person.name}</span><span className="text-muted">{table.members[i].slice(0, 6)}…</span></span>
                </span>
              </th>
              <td>{table.agreed[i] ? <Yes label="Agreed" /> : <NotYet />}</td>
              <td>{table.voted[i] ? <Yes label="Voted" /> : <NotYet />}</td>
              <td>{table.voted[i] ? <Covered label="Stored, unreadable" /> : <NotYet />}</td>
              <td>
                {table.paid === 0n ? <NotYet /> : converted[i]
                  ? <span className="pop block font-display font-bold tabular-nums">{dollars(converted[i]).replace(/\.\d+$/, "")}</span>
                  : <Covered label="Stored, unreadable" />}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 flex items-center gap-2 text-sm text-muted"><span className="gingham h-4 w-7 shrink-0 rounded-full [--check:4px]" aria-hidden="true" /> is stored, but nobody can read it</p>
      {table.paid > 0n && (
        <dl className="mt-3 rounded-field bg-blush px-4 py-2.5 text-sm">
          {table.handles.map((handle, i) => (
            <div key={people[i].name} className="flex justify-between gap-3">
              <dt className="text-muted">{people[i].name}&rsquo;s share, as stored</dt>
              <dd className="tabular-nums">{short(handle)}</dd>
            </div>
          ))}
        </dl>
      )}

      <h3 className="mt-5 font-sans text-sm font-semibold text-muted">Activity</h3>
      <ol className="mt-1 divide-y divide-line text-sm">
        {log.map((entry) => (
          <li key={entry.hash} className="slide-in flex justify-between gap-3 py-2">
            <span>{entry.text}</span>
            {txUrl(entry.hash) ? (
              <a className="shrink-0 underline" href={txUrl(entry.hash)} target="_blank" rel="noreferrer">See proof</a>
            ) : (
              <span className="shrink-0 text-muted">{short(entry.hash)}</span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
